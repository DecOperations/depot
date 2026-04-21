import { S3Worm } from '@decoperations/s3worm';

let _worm: S3Worm | null = null;

function required(name: string): string {
  const v = process.env[name];
  if (v === undefined || v.trim() === '') {
    throw new Error(`Missing required environment variable for storage: ${name}`);
  }
  return v;
}

export function getWorm(): S3Worm {
  if (_worm) return _worm;
  _worm = new S3Worm({
    bucket: required('S3_BUCKET'),
    region: process.env.S3_REGION ?? 'us-east-1',
    credentials: {
      accessKeyId: required('S3_ACCESS_KEY_ID'),
      secretAccessKey: required('S3_SECRET_ACCESS_KEY'),
    },
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
  });
  const instanceId = process.env.BUILDER_INSTANCE_ID ?? 'build-runner';
  _worm.enableSync({ strategy: 'lww', actor: instanceId });
  return _worm;
}

export { wormPaths } from './worm-paths.js';
