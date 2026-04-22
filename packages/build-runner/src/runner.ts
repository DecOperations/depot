import { execa } from 'execa';
import { glob } from 'glob';
import { existsSync, readFileSync } from 'fs';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { LIMITS } from '@depot/config';
import type { Framework, BuildJob, BuildResult, DepotConfig } from '@depot/shared';
import { createIpfsProvider } from './ipfs/index.js';
import { getWorm } from './worm.js';
import { wormPaths } from './worm-paths.js';

interface FrameworkPreset {
  name: Framework;
  detect: (dir: string) => boolean;
  buildCommand: string;
  outputDir: string;
  installCommand: string;
}

const PRESETS: FrameworkPreset[] = [
  {
    name: 'nextjs',
    detect: (dir) => hasDepInPackageJson(dir, 'next'),
    buildCommand: 'next build',
    outputDir: 'out',
    installCommand: 'pnpm install',
  },
  {
    name: 'vite',
    detect: (dir) => hasDepInPackageJson(dir, 'vite') || existsSync(join(dir, 'vite.config.ts')),
    buildCommand: 'vite build',
    outputDir: 'dist',
    installCommand: 'pnpm install',
  },
  {
    name: 'astro',
    detect: (dir) => hasDepInPackageJson(dir, 'astro'),
    buildCommand: 'astro build',
    outputDir: 'dist',
    installCommand: 'pnpm install',
  },
  {
    name: 'react-spa',
    detect: (dir) => hasDepInPackageJson(dir, 'react-scripts'),
    buildCommand: 'react-scripts build',
    outputDir: 'build',
    installCommand: 'npm install',
  },
  {
    name: 'nuxt',
    detect: (dir) => hasDepInPackageJson(dir, 'nuxt'),
    buildCommand: 'nuxt generate',
    outputDir: 'dist',
    installCommand: 'pnpm install',
  },
  {
    name: 'sveltekit',
    detect: (dir) => hasDepInPackageJson(dir, '@sveltejs/kit'),
    buildCommand: 'vite build',
    outputDir: 'build',
    installCommand: 'pnpm install',
  },
  {
    name: 'html',
    detect: (dir) => existsSync(join(dir, 'index.html')) && !existsSync(join(dir, 'package.json')),
    buildCommand: '',
    outputDir: '.',
    installCommand: '',
  },
];

function hasDepInPackageJson(dir: string, dep: string): boolean {
  const pkgPath = join(dir, 'package.json');
  if (!existsSync(pkgPath)) return false;
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
    return dep in (pkg.dependencies ?? {}) || dep in (pkg.devDependencies ?? {});
  } catch {
    return false;
  }
}

export function detectFramework(dir: string): FrameworkPreset {
  for (const preset of PRESETS) {
    if (preset.detect(dir)) return preset;
  }
  return {
    name: 'unknown',
    detect: () => true,
    buildCommand: 'npm run build',
    outputDir: 'dist',
    installCommand: 'npm install',
  };
}

const execTimeoutMs = LIMITS.BUILD_TIMEOUT_SECONDS * 1000;

export class BuildRunner {
  async run(job: BuildJob): Promise<BuildResult> {
    const startedAt = Date.now();
    const logs: string[] = [];
    const log = (msg: string) => {
      logs.push(msg);
      process.stdout.write(msg + '\n');
    };

    try {
      const workDir = await this.resolveSource(job, log);

      const preset = detectFramework(workDir);
      const config: DepotConfig = {
        framework: preset.name,
        buildCommand: job.config.buildCommand ?? preset.buildCommand,
        outputDir: job.config.outputDir ?? preset.outputDir,
        installCommand: job.config.installCommand ?? preset.installCommand,
        rootDir: job.config.rootDir ?? '.',
        ...job.config,
      };

      log(`\n▶ Framework: ${config.framework}`);
      log(`▶ Build command: ${config.buildCommand || '(none)'}`);
      log(`▶ Output dir: ${config.outputDir}`);

      if (config.installCommand) {
        log(`\n⬇ Installing dependencies...`);
        await this.exec(config.installCommand, workDir, log);
      }

      if (config.buildCommand) {
        log(`\n🔨 Building...`);
        await this.exec(config.buildCommand, workDir, log);
      }

      const outputDir = join(workDir, config.outputDir ?? 'dist');
      if (!existsSync(outputDir)) {
        throw new Error(`Build output directory not found: ${outputDir}`);
      }

      const files = await glob('**/*', { cwd: outputDir, nodir: true });
      log(`\n✅ Build complete — ${files.length} files`);

      log(`\n📡 Publishing to IPFS...`);
      const { cid, publicUrl } = await this.publishToIpfs(outputDir, log);
      log(`✅ Published: ${publicUrl}`);

      const slug = job.projectSlug ?? job.projectId;
      const worm = getWorm();
      log(`\n📦 Uploading artifacts to object storage...`);
      for (const file of files) {
        const fullPath = join(outputDir, file);
        const buffer = await readFile(fullPath);
        await worm.putBytes(
          wormPaths.artifact(job.userId, slug, job.deploymentId, file),
          buffer,
          inferContentType(file),
        );
      }
      log(`  Uploaded ${files.length} artifact(s)`);

      return {
        success: true,
        outputDir,
        cid,
        publicUrl,
        logs: logs.join('\n'),
        duration: Date.now() - startedAt,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err.message : String(err);
      log(`\n❌ Build failed: ${error}`);
      return {
        success: false,
        outputDir: null,
        cid: null,
        publicUrl: null,
        logs: logs.join('\n'),
        duration: Date.now() - startedAt,
        error,
      };
    }
  }

  private async resolveSource(job: BuildJob, log: (m: string) => void): Promise<string> {
    if (job.repoUrl) {
      const tmpDir = `/tmp/depot-build-${job.deploymentId}`;
      log(`\n📥 Cloning ${job.repoUrl}...`);
      const cloneCmd = job.commitSha
        ? `git clone --depth 1 ${job.repoUrl} ${tmpDir} && cd ${tmpDir} && git checkout ${job.commitSha}`
        : `git clone --depth 1 ${job.repoUrl} ${tmpDir}`;
      await this.exec(cloneCmd, '/tmp', log);
      const rootDir =
        job.config.rootDir && job.config.rootDir !== '.'
          ? join(tmpDir, job.config.rootDir)
          : tmpDir;
      return rootDir;
    }
    throw new Error('No source provided — repoUrl or uploadDir required');
  }

  private async exec(cmd: string, cwd: string, log: (m: string) => void): Promise<void> {
    const proc = execa(cmd, {
      cwd,
      shell: true,
      all: true,
      timeout: execTimeoutMs,
      killSignal: 'SIGKILL',
    });
    proc.all?.on('data', (chunk: Buffer) => log(chunk.toString()));
    await proc;
  }

  private async publishToIpfs(
    outputDir: string,
    log: (m: string) => void,
  ): Promise<{ cid: string; publicUrl: string }> {
    const provider = createIpfsProvider();
    log(`  Provider: ${provider.id}`);
    return provider.pinDirectory(outputDir, log);
  }
}

function inferContentType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  const map: Record<string, string> = {
    html: 'text/html',
    css: 'text/css',
    js: 'application/javascript',
    json: 'application/json',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    ico: 'image/x-icon',
    woff: 'font/woff',
    woff2: 'font/woff2',
    txt: 'text/plain',
    xml: 'application/xml',
    pdf: 'application/pdf',
  };
  return map[ext ?? ''] ?? 'application/octet-stream';
}

export type { BuildJob, BuildResult } from '@depot/shared';
