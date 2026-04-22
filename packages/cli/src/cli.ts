#!/usr/bin/env node
import { program } from 'commander';
import { loginCommand } from './commands/login.js';
import { initCommand } from './commands/init.js';
import { deployCommand } from './commands/deploy.js';
import { logsCommand } from './commands/logs.js';
import { projectsCommand } from './commands/projects.js';
import { linkCommand } from './commands/link.js';
import { whoamiCommand } from './commands/whoami.js';
import { statusCommand } from './commands/status.js';
import { openCommand } from './commands/open.js';

program
  .name('depot')
  .description('Deploy modern apps with wallet-native ownership')
  .version('0.1.0');

program.addCommand(loginCommand);
program.addCommand(initCommand);
program.addCommand(linkCommand);
program.addCommand(deployCommand);
program.addCommand(logsCommand);
program.addCommand(projectsCommand);
program.addCommand(whoamiCommand);
program.addCommand(statusCommand);
program.addCommand(openCommand);

program.parse();
