import { Command } from 'commander';
import chalk from 'chalk';
import { createXOpsClient } from '@xops/sdk';
import { getApiUrl, requireAuth, readLink } from '../config.js';

export const statusCommand = new Command('status')
  .description('Show latest deployment for the linked project')
  .action(async () => {
    const token = requireAuth();
    const link = readLink();
    if (!link) {
      console.error(chalk.red('  No .xops/link.json — run `xops link` first.\n'));
      process.exit(1);
    }
    const client = createXOpsClient({ baseUrl: getApiUrl(), token });
    const deployments = await client.deployments.list({ projectId: link.projectId, limit: 1 });
    if (!deployments.length) {
      console.log('  No deployments for this project yet.\n');
      return;
    }
    const d = deployments[0];
    console.log('\n  ' + chalk.bold('Latest deployment'));
    console.log(`  id:     ${chalk.cyan(d.id)}`);
    console.log(`  status: ${d.status}`);
    console.log(`  url:    ${d.publicUrl ?? '(none)'}\n`);
  });
