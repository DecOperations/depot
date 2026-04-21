export type IpfsProviderId = 'mock' | 'pinata' | 'w3up';

export interface IpfsPinDirectoryResult {
  cid: string;
  publicUrl: string;
}

export interface IpfsProvider {
  id: IpfsProviderId;
  pinDirectory(absDir: string, log: (m: string) => void): Promise<IpfsPinDirectoryResult>;
}
