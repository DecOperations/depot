import PinataClient from '@pinata/sdk';
import { createMockIpfsProvider } from './mock.js';
import type { IpfsProvider } from './types.js';

export function createPinataIpfsProvider(): IpfsProvider {
  const jwt = process.env.PINATA_JWT?.trim();
  if (!jwt) {
    const inner = createMockIpfsProvider();
    return {
      id: 'pinata',
      async pinDirectory(absDir: string, log: (m: string) => void) {
        log('  PINATA_JWT is not set — using placeholder CID (Pinata mode)');
        return inner.pinDirectory(absDir, log);
      },
    };
  }

  const pinata = new PinataClient({ pinataJWTKey: jwt });

  return {
    id: 'pinata',
    async pinDirectory(absDir: string, log: (m: string) => void) {
      log('  Pinning build output with Pinata (pinFromFS)...');
      const res = await pinata.pinFromFS(absDir, {
        pinataOptions: { cidVersion: 1, wrapWithDirectory: true },
      });
      const cid = res.IpfsHash;
      const publicUrl = `https://gateway.pinata.cloud/ipfs/${cid}`;
      log(`  Pinata CID: ${cid}`);
      return { cid, publicUrl };
    },
  };
}
