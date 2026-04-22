import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  type PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';

export interface S3WormCredentials {
  accessKeyId: string;
  secretAccessKey: string;
}

export interface S3WormConstructorOptions {
  bucket: string;
  region: string;
  credentials: S3WormCredentials;
  endpoint?: string;
  forcePathStyle?: boolean;
}

export interface PutBytesOptions {
  onProgress?: (pct: number) => void;
}

export interface ListEntryMeta {
  key: string;
  size: number;
  contentType: string;
  lastModifiedIso: string;
}

export interface HeadObjectResult {
  contentLength: number;
  contentType: string | undefined;
}

/**
 * S3-compatible storage client with JSON helpers and listing.
 * API aligned with the depot platform contract (GPR package or workspace).
 */
export class S3Worm {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly endpoint?: string;
  private readonly forcePathStyle: boolean;

  constructor(options: S3WormConstructorOptions) {
    this.bucket = options.bucket;
    this.endpoint = options.endpoint;
    this.forcePathStyle = options.forcePathStyle ?? false;
    this.client = new S3Client({
      region: options.region,
      endpoint: options.endpoint,
      forcePathStyle: this.forcePathStyle,
      credentials: options.credentials,
    });
  }

  enableSync(_options: { strategy: 'lww' | string; actor: string }): void {
    // Oplog / sync is a no-op in the workspace implementation; real GPR build hooks here.
  }

  async save(key: string, data: unknown): Promise<void> {
    const body = JSON.stringify(data, null, 2);
    const isManifestKey = key.endsWith('/manifest.json') || key.endsWith('manifest.json');
    const input: PutObjectCommandInput = {
      Bucket: this.bucket,
      Key: key,
      Body: body,
      ContentType: 'application/json',
      ...(isManifestKey ? { IfNoneMatch: '*' } : {}),
    };
    await this.client.send(new PutObjectCommand(input));
  }

  async read(key: string): Promise<unknown> {
    const res = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    const body = res.Body;
    if (!body) {
      throw new Error(`Empty body for key: ${key}`);
    }
    const text = await body.transformToString();
    return JSON.parse(text) as unknown;
  }

  async putBytes(
    key: string,
    data: Uint8Array | ArrayBuffer | Blob,
    contentType: string,
    opts?: PutBytesOptions,
  ): Promise<void> {
    const buffer = await toBuffer(data);
    const upload = new Upload({
      client: this.client,
      params: {
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      },
    });
    if (opts?.onProgress) {
      upload.on('httpUploadProgress', (p) => {
        const total = p.total;
        const loaded = p.loaded ?? 0;
        if (total && total > 0) {
          opts.onProgress?.(Math.min(100, Math.round((100 * loaded) / total)));
        }
      });
    }
    await upload.done();
  }

  async headObject(key: string): Promise<HeadObjectResult> {
    const res = await this.client.send(
      new HeadObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    const len = res.ContentLength ?? 0;
    return {
      contentLength: len,
      contentType: res.ContentType,
    };
  }

  async listWithMetadata(prefix: string): Promise<ListEntryMeta[]> {
    const out: ListEntryMeta[] = [];
    let token: string | undefined;
    do {
      const res = await this.client.send(
        new ListObjectsV2Command({
          Bucket: this.bucket,
          Prefix: prefix,
          ContinuationToken: token,
        }),
      );
      for (const obj of res.Contents ?? []) {
        if (!obj.Key) continue;
        let contentType = 'application/octet-stream';
        try {
          const head = await this.client.send(
            new HeadObjectCommand({ Bucket: this.bucket, Key: obj.Key }),
          );
          contentType = head.ContentType ?? contentType;
        } catch {
          // ignore per-object head failures
        }
        out.push({
          key: obj.Key,
          size: obj.Size ?? 0,
          contentType,
          lastModifiedIso: obj.LastModified?.toISOString() ?? new Date(0).toISOString(),
        });
      }
      token = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (token);
    return out;
  }

  /**
   * Path-style object URL for S3-compatible endpoints (e.g. local MinIO). Returns null without endpoint.
   */
  getPublicUrl(key: string): string | null {
    if (!this.endpoint) return null;
    const base = this.endpoint.replace(/\/$/, '');
    const path = key.split('/').map(encodeURIComponent).join('/');
    if (this.forcePathStyle) {
      return `${base}/${this.bucket}/${path}`;
    }
    return `${base}/${this.bucket}/${path}`;
  }

  async getText(key: string): Promise<string> {
    const res = await this.client.send(
      new GetObjectCommand({ Bucket: this.bucket, Key: key }),
    );
    const body = res.Body;
    if (!body) return '';
    return body.transformToString();
  }
}

async function toBuffer(data: Uint8Array | ArrayBuffer | Blob): Promise<Buffer> {
  if (data instanceof Blob) {
    const ab = await data.arrayBuffer();
    return Buffer.from(ab);
  }
  if (data instanceof ArrayBuffer) {
    return Buffer.from(data);
  }
  return Buffer.from(data);
}
