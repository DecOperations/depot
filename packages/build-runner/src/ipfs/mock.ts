import type { IpfsProvider } from './types.js';

export function createMockIpfsProvider(): IpfsProvider {
  return {
    id: 'mock',
    async pinDirectory(_absDir: string, log: (m: string) => void) {
      log('  [mock IPFS] generating placeholder CID');
      const cid = `bafybeig${Math.random().toString(36).slice(2, 14)}`;
      return {
        cid,
        publicUrl: `https://ipfs.io/ipfs/${cid}`,
      };
    },
  };
}
