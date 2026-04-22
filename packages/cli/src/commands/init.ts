import { Command } from 'commander';
import { existsSync, writeFileSync, readFileSync } from 'fs';
import { join, basename } from 'path';
import chalk from 'chalk';
import { select, input, confirm } from '@inquirer/prompts';
import type { Framework, DepotConfig } from '@depot/shared';
import { FRAMEWORK_PRESETS } from '@depot/config';

export const initCommand = new Command('init')
  .description('Initialize depot in current directory')
  .action(async () => {
    const cwd = process.cwd();
    const configPath = join(cwd, 'depot.json');

    if (existsSync(configPath)) {
      const overwrite = await confirm({
        message: 'depot.json already exists. Overwrite?',
        default: false,
      });
      if (!overwrite) return;
    }

    console.log(`\n  ${chalk.bold('Initialize depot project')}\n`);

    // Detect default name from directory or package.json
    let defaultName = basename(cwd);
    const pkgPath = join(cwd, 'package.json');
    if (existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8')) as { name?: string };
        if (pkg.name) defaultName = pkg.name;
      } catch {}
    }

    const name = await input({
      message: 'Project name:',
      default: defaultName,
    });

    const framework = (await select({
      message: 'Framework:',
      choices: Object.values(FRAMEWORK_PRESETS).map((p) => ({
        name: `${p.icon}  ${p.label}`,
        value: p.id,
      })),
    })) as Framework;

    const preset = FRAMEWORK_PRESETS[framework];

    const buildCommand = await input({
      message: 'Build command:',
      default: preset.buildCommand,
    });

    const outputDir = await input({
      message: 'Output directory:',
      default: preset.outputDir,
    });

    const config: DepotConfig = {
      name,
      framework,
      rootDir: '.',
      buildCommand,
      outputDir,
      installCommand: preset.installCommand,
    };

    writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');

    console.log(`\n  ${chalk.green('✔')} Created depot.json`);
    console.log(`\n  Next steps:`);
    console.log(`    ${chalk.cyan('depot link')}    — link to a remote project`);
    console.log(`    ${chalk.cyan('depot deploy')}  — deploy to depot\n`);
  });
