import { Command } from 'commander';
import chalk from 'chalk';
import { select } from '@inquirer/prompts';
import { createDepotClient } from '@depot/sdk';
import { getApiUrl, requireAuth, writeLink } from '../config.js';

export const linkCommand = new Command('link')
  .description('Link current directory to an existing project')
  .action(async () => {
    const token = requireAuth();
    const client = createDepotClient({ baseUrl: getApiUrl(), token });
    const projects = await client.projects.list();
    if (!projects.length) {
      console.log(chalk.yellow('  No projects found. Create one in the dashboard first.\n'));
      return;
    }

    const projectId = await select({
      message: 'Choose a project',
      choices: projects.map((p) => ({
        name: `${p.name} (${p.slug})`,
        value: p.id,
      })),
    });

    const proj = projects.find((p) => p.id === projectId);
    if (!proj) return;

    writeLink({ projectId: proj.id, slug: proj.slug });
    console.log(chalk.green(`\n  Linked to ${proj.name} (${proj.slug})\n`));
  });
