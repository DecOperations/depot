import { Command } from 'commander';
import chalk from 'chalk';
import open from 'open';
import { createDepotClient } from '@depot/sdk';
import { getApiUrl, requireAuth, readLink } from '../config.js';

export const openCommand = new Command('open')
  .description('Open the latest deployment URL in a browser')
  .action(async () => {
    const token = requireAuth();
    const link = readLink();
    if (!link) {
      console.error(chalk.red('  No .depot/link.json — run `depot link` first.\n'));
      process.exit(1);
    }
    const client = createDepotClient({ baseUrl: getApiUrl(), token });
    const deployments = await client.deployments.list({ projectId: link.projectId, limit: 1 });
    const url = deployments[0]?.publicUrl;
    if (!url) {
      console.error(chalk.red('  No public URL on the latest deployment.\n'));
      process.exit(1);
    }
    await open(url);
    console.log(`  Opened ${url}\n`);
  });
