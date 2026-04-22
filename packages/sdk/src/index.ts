import type {
  User,
  Project,
  Deployment,
  CreditLedger,
  CreateProjectInput,
  UpdateProjectInput,
  CreateDeploymentInput,
  StorageNamespace,
} from '@depot/shared';

export interface DepotClientOptions {
  baseUrl: string;
  token?: string;
}

export class DepotApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string, readonly details?: unknown) {
    super(message);
    this.name = 'DepotApiError';
    this.status = status;
    this.code = code;
  }
}

type JsonRecord = Record<string, unknown>;

function joinUrl(base: string, path: string): string {
  const b = base.replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${b}${p}`;
}

/**
 * Typed HTTP client for the depot REST API (`/api/*` routes on the web app).
 */
export function createDepotClient(options: DepotClientOptions) {
  const { baseUrl, token } = options;

  const baseHeaders = (): HeadersInit => ({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  async function parseJson(res: Response): Promise<JsonRecord> {
    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text) as JsonRecord;
    } catch {
      return { raw: text } as JsonRecord;
    }
  }

  async function readData<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(joinUrl(baseUrl, `/api${path}`), {
      ...init,
      headers: { ...baseHeaders(), ...init?.headers },
    });
    const body = await parseJson(res);
    if (!res.ok) {
      const err = body.error as { message?: string; code?: string; details?: unknown } | undefined;
      throw new DepotApiError(
        res.status,
        err?.code ?? 'http_error',
        err?.message ?? res.statusText,
        err?.details,
      );
    }
    if (!body || typeof body !== 'object' || !('data' in body)) {
      throw new DepotApiError(500, 'invalid_response', 'Missing data envelope');
    }
    return (body as { data: T }).data;
  }

  async function textBody(path: string, init?: RequestInit): Promise<string> {
    const res = await fetch(joinUrl(baseUrl, `/api${path}`), {
      ...init,
      headers: { ...baseHeaders(), ...init?.headers },
    });
    if (!res.ok) {
      const body = await parseJson(res);
      const err = body.error as { message?: string; code?: string } | undefined;
      throw new DepotApiError(
        res.status,
        err?.code ?? 'http_error',
        err?.message ?? res.statusText,
      );
    }
    return res.text();
  }

  return {
    auth: {
      /** Current user from session or bearer token. */
      async me(): Promise<User> {
        const { user } = await readData<{ user: User }>('/auth/me');
        return user;
      },
      /** Clears server session cookie when using cookie auth. */
      async logout(): Promise<void> {
        await readData<{ ok: boolean }>('/auth/logout', { method: 'POST' });
      },
    },

    projects: {
      async list(): Promise<Project[]> {
        const { projects } = await readData<{ projects: Project[] }>('/projects');
        return projects;
      },
      async get(projectId: string): Promise<Project> {
        const { project } = await readData<{ project: Project }>(`/projects/${projectId}`);
        return project;
      },
      async create(data: CreateProjectInput): Promise<Project> {
        const { project } = await readData<{ project: Project }>('/projects', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        return project;
      },
      async delete(projectId: string): Promise<void> {
        await readData<{ ok: boolean }>(`/projects/${projectId}`, { method: 'DELETE' });
      },
      async update(projectId: string, data: UpdateProjectInput): Promise<Project> {
        const { project } = await readData<{ project: Project }>(`/projects/${projectId}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        });
        return project;
      },
    },

    deployments: {
      async list(opts?: { projectId?: string; limit?: number }): Promise<Deployment[]> {
        const q = new URLSearchParams();
        if (opts?.projectId) q.set('projectId', opts.projectId);
        if (opts?.limit) q.set('limit', String(opts.limit));
        const qs = q.toString();
        const { deployments } = await readData<{ deployments: Deployment[] }>(
          `/deployments${qs ? `?${qs}` : ''}`,
        );
        return deployments;
      },
      async get(deploymentId: string): Promise<Deployment> {
        const { deployment } = await readData<{ deployment: Deployment }>(
          `/deployments/${deploymentId}`,
        );
        return deployment;
      },
      async create(data: CreateDeploymentInput): Promise<Deployment> {
        const { deployment } = await readData<{ deployment: Deployment }>('/deployments', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        return deployment;
      },
      async getLogs(deploymentId: string): Promise<string> {
        return textBody(`/deployments/${deploymentId}/logs`);
      },
      async redeploy(deploymentId: string): Promise<Deployment> {
        const { deployment } = await readData<{ deployment: Deployment }>(
          `/deployments/${deploymentId}/redeploy`,
          { method: 'POST' },
        );
        return deployment;
      },
    },

    credits: {
      async getBalance(): Promise<number> {
        const { balance } = await readData<{ balance: number }>('/credits/balance');
        return balance;
      },
      async getHistory(limit = 20): Promise<CreditLedger[]> {
        const { entries } = await readData<{ entries: CreditLedger[] }>(
          `/credits/history?limit=${limit}`,
        );
        return entries;
      },
    },

    storage: {
      async getNamespace(projectSlug: string): Promise<StorageNamespace> {
        const { namespace } = await readData<{ namespace: StorageNamespace }>(
          `/storage/namespace?slug=${encodeURIComponent(projectSlug)}`,
        );
        return namespace;
      },
    },
  };
}
