import IORedis from 'ioredis';

let client: IORedis | null = null;

export function getRedis(): IORedis {
  if (!client) {
    const url = process.env.REDIS_URL;
    if (!url) {
      throw new Error('REDIS_URL is required for CLI device login and SIWE nonces');
    }
    client = new IORedis(url, { maxRetriesPerRequest: null });
  }
  return client;
}
