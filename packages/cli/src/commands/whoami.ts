import { Command } from 'commander';
import chalk from 'chalk';
import { createDepotClient } from '@depot/sdk';
import { getApiUrl, requireAuth } from '../config.js';

export const whoamiCommand = new Command('whoami')
  .description('Show current logged-in user')
  .action(async () => {
    const token = requireAuth();
    const client = createDepotClient({ baseUrl: getApiUrl(), token });
    try {
      const user = await client.auth.me();
      console.log(`\n  ${chalk.bold(user.name ?? 'User')}  ${chalk.dim(user.email ?? '')}\n`);
    } catch {
      console.log(chalk.red('  Not authenticated. Run: depot login\n'));
    }
  });
