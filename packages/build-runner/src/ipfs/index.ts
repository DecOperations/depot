import { createMockIpfsProvider } from './mock.js';
import { createPinataIpfsProvider } from './pinata.js';
import { createW3UpStubProvider } from './w3up.js';
import type { IpfsProvider } from './types.js';

export type { IpfsProvider, IpfsProviderId, IpfsPinDirectoryResult } from './types.js';

export function createIpfsProvider(): IpfsProvider {
  const raw = (process.env.IPFS_PROVIDER ?? 'mock').toLowerCase();
  if (raw === 'pinata') return createPinataIpfsProvider();
  if (raw === 'w3up' || raw === 'nft.storage') return createW3UpStubProvider();
  return createMockIpfsProvider();
}
