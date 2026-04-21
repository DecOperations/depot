import type { IpfsProvider } from './types.js';

/**
 * web3.storage / w3up integration is not wired in this workspace build.
 * Set IPFS_PROVIDER=pinata or mock for real uploads until w3up credentials flow exists.
 */
export function createW3UpStubProvider(): IpfsProvider {
  return {
    id: 'w3up',
    async pinDirectory(_absDir: string, log: (m: string) => void) {
      log('  [w3up stub] no uploader configured — using placeholder CID');
      const cid = `bafybeig${Math.random().toString(36).slice(2, 14)}`;
      return {
        cid,
        publicUrl: `https://ipfs.io/ipfs/${cid}`,
      };
    },
  };
}
