import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import open from 'open';
import { setToken } from '../config.js';
import { apiRequest } from '../api.js';

export const loginCommand = new Command('login')
  .description('Authenticate with depot')
  .action(async () => {
    const spinner = ora('Starting login...').start();

    try {
      // Request a device auth code
      const deviceRes = await apiRequest<{
        data: { code: string; verificationUrl: string; expiresIn: number };
      }>('/cli/login/device', { method: 'POST' });
      const { code, verificationUrl, expiresIn } = deviceRes.data;

      spinner.stop();

      console.log('\n' + chalk.bold('  Login to depot'));
      console.log('  ─────────────────────────────────────');
      console.log(`  1. Visit: ${chalk.cyan(verificationUrl)}`);
      console.log(`  2. Enter code: ${chalk.yellow.bold(code)}`);
      console.log(`  3. Expires in: ${Math.floor(expiresIn / 60)} minutes\n`);

      await open(verificationUrl);

      const polling = ora('Waiting for browser authentication...').start();

      // Poll for token
      const deadline = Date.now() + expiresIn * 1000;
      while (Date.now() < deadline) {
        await sleep(3000);
        try {
          const pollRes = await apiRequest<{ data: { token: string } }>(
            `/cli/login/poll?code=${encodeURIComponent(code)}`,
          );
          setToken(pollRes.data.token);
          polling.succeed(chalk.green('Authenticated!'));

          const me = await apiRequest<{
            data: { user: { name: string | null; email: string | null } };
          }>('/auth/me');
          const { user } = me.data;
          console.log(
            `\n  Logged in as ${chalk.cyan(user.name ?? 'user')} (${user.email ?? 'no email'})\n`,
          );
          return;
        } catch {
          // Not yet authenticated, keep polling
        }
      }

      polling.fail('Login timed out. Please try again.');
      process.exit(1);
    } catch (err) {
      spinner.fail(`Login failed: ${(err as Error).message}`);
      process.exit(1);
    }
  });

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
