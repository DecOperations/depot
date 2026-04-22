import { getWorm } from './worm';
import { wormPaths } from './worm-paths';
import type { DeploymentManifest, IpfsRecord } from '@depot/shared';

export async function writeManifest(
  userId: string,
  projectSlug: string,
  deployId: string,
  manifest: DeploymentManifest,
): Promise<string> {
  const worm = getWorm();
  const key = wormPaths.deployManifest(userId, projectSlug, deployId);
  await worm.save(key, manifest);
  return key;
}

export async function readManifest(
  userId: string,
  projectSlug: string,
  deployId: string,
): Promise<DeploymentManifest> {
  const worm = getWorm();
  const key = wormPaths.deployManifest(userId, projectSlug, deployId);
  const data = await worm.read(key);
  return data as DeploymentManifest;
}

export async function writeIpfsRecord(
  userId: string,
  projectSlug: string,
  deployId: string,
  record: IpfsRecord,
): Promise<string> {
  const worm = getWorm();
  const key = wormPaths.deployIpfs(userId, projectSlug, deployId);
  await worm.save(key, record);
  return key;
}

export async function writeLogs(
  userId: string,
  projectSlug: string,
  deployId: string,
  logs: string,
): Promise<string> {
  const worm = getWorm();
  const key = wormPaths.deployLogs(userId, projectSlug, deployId);
  await worm.putBytes(key, new TextEncoder().encode(logs), 'text/plain');
  return key;
}

export async function readLogs(
  userId: string,
  projectSlug: string,
  deployId: string,
): Promise<string> {
  const worm = getWorm();
  const key = wormPaths.deployLogs(userId, projectSlug, deployId);
  try {
    await worm.headObject(key);
  } catch {
    return '';
  }
  const publicUrl = worm.getPublicUrl(key);
  if (publicUrl) {
    const res = await fetch(publicUrl);
    if (res.ok) return res.text();
  }
  return worm.getText(key);
}

export async function writeProjectMeta(
  userId: string,
  projectSlug: string,
  data: unknown,
): Promise<void> {
  const worm = getWorm();
  const key = wormPaths.projectMeta(userId, projectSlug);
  await worm.save(key, data);
}

export async function uploadArtifact(
  userId: string,
  projectSlug: string,
  deployId: string,
  filename: string,
  data: Uint8Array | ArrayBuffer | Blob,
  contentType: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const worm = getWorm();
  const key = wormPaths.artifact(userId, projectSlug, deployId, filename);
  await worm.putBytes(key, data, contentType, { onProgress });
  return key;
}

export async function listDeploymentArtifacts(
  userId: string,
  projectSlug: string,
  deployId: string,
) {
  const worm = getWorm();
  const prefix = wormPaths.deploymentPrefix(userId, projectSlug, deployId);
  return worm.listWithMetadata(prefix);
}
