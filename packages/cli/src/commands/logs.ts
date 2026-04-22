import { Command } from 'commander';
import { createDepotClient } from '@depot/sdk';
import { getApiUrl, requireAuth, readLink } from '../config.js';

export const logsCommand = new Command('logs')
  .description('View deployment logs')
  .argument('[deploymentId]', 'Deployment ID (defaults to latest)')
  .option('-f, --follow', 'Stream logs')
  .action(async (deploymentId?: string) => {
    const token = requireAuth();
    const client = createDepotClient({ baseUrl: getApiUrl(), token });

    let depId = deploymentId;
    if (!depId) {
      const link = readLink();
      const deployments = await client.deployments.list({
        projectId: link?.projectId,
        limit: 1,
      });
      if (!deployments.length) {
        console.log('  No deployments found.');
        return;
      }
      depId = deployments[0].id;
    }

    const logs = await client.deployments.getLogs(depId);
    console.log(logs);
  });
