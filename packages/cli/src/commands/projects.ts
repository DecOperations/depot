import { Command } from 'commander';
import chalk from 'chalk';
import { createDepotClient } from '@depot/sdk';
import { getApiUrl, requireAuth } from '../config.js';

export const projectsCommand = new Command('projects')
  .description('Manage projects')
  .addCommand(
    new Command('list').description('List all projects').action(async () => {
      const token = requireAuth();
      const client = createDepotClient({ baseUrl: getApiUrl(), token });
      const projects = await client.projects.list();
      if (!projects.length) {
        console.log('\n  No projects yet.\n');
        return;
      }
      console.log('\n  ' + chalk.bold('Your projects') + '\n');
      for (const p of projects) {
        console.log(`  ${chalk.cyan(p.name.padEnd(24))} ${chalk.dim(p.slug)}`);
      }
      console.log();
    }),
  );
