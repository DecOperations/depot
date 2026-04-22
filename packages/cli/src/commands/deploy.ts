import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { createDepotClient } from '@depot/sdk';
import { requireAuth, getApiUrl, readLink } from '../config.js';
import type { DepotConfig, Deployment } from '@depot/shared';

export const deployCommand = new Command('deploy')
  .description('Deploy current project')
  .option('-p, --prod', 'Deploy to production')
  .option('-m, --message <msg>', 'Deployment message')
  .action(async (opts: { prod?: boolean; message?: string }) => {
    const token = requireAuth();
    const link = readLink();
    if (!link) {
      console.error(
        chalk.red('\n  No linked project. Run ') + chalk.cyan('depot link') + chalk.red(' first.\n'),
      );
      process.exit(1);
    }

    const cwd = process.cwd();
    const configPath = join(cwd, 'depot.json');

    if (!existsSync(configPath)) {
      console.error(
        chalk.red('\n  No depot.json found. Run ') +
          chalk.cyan('depot init') +
          chalk.red(' first.\n'),
      );
      process.exit(1);
    }

    const config = JSON.parse(readFileSync(configPath, 'utf-8')) as DepotConfig;
    const projectName = config.name ?? 'unnamed';

    console.log(`\n  ${chalk.bold('Deploying')} ${chalk.cyan(projectName)}`);
    console.log('  ─────────────────────────────────────');

    const client = createDepotClient({ baseUrl: getApiUrl(), token });

    const createSpinner = ora('Creating deployment...').start();
    let deployment: Deployment;
    try {
      deployment = await client.deployments.create({
        projectId: link.projectId,
        config,
        message: opts.message,
        production: opts.prod ?? false,
      });
    } catch (err) {
      createSpinner.fail(`Failed: ${(err as Error).message}`);
      process.exit(1);
    }
    createSpinner.succeed(`Deployment created: ${chalk.dim(deployment.id)}`);

    const buildSpinner = ora('Building...').start();
    let finalDeployment = deployment;

    const deadline = Date.now() + 10 * 60 * 1000;
    while (Date.now() < deadline) {
      await sleep(3000);
      const updated = await client.deployments.get(deployment.id);
      finalDeployment = updated;

      const status = updated.status;

      if (status === 'building' || status === 'queued') {
        buildSpinner.text = status === 'queued' ? 'Queued…' : 'Building...';
      } else if (status === 'publishing') {
        buildSpinner.text = 'Publishing to IPFS...';
      } else if (status === 'ready') {
        buildSpinner.succeed(chalk.green('Deployed!'));
        break;
      } else if (status === 'failed') {
        buildSpinner.fail('Build failed. Run ' + chalk.cyan('depot logs') + ' for details.');
        process.exit(1);
      }
    }

    const { publicUrl, cid } = finalDeployment;
    console.log('\n  ' + chalk.bold('✅  Deployment ready'));
    console.log('  ─────────────────────────────────────');
    if (publicUrl) console.log(`  URL: ${chalk.cyan(publicUrl)}`);
    if (cid) console.log(`  CID: ${chalk.dim(cid)}`);
    console.log(`  ID:  ${chalk.dim(finalDeployment.id)}\n`);
  });

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
