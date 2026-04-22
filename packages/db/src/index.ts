import { drizzle } from 'drizzle-orm/postgres-js';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

let client: ReturnType<typeof postgres> | null = null;
let dbInstance: PostgresJsDatabase<typeof schema> | null = null;

function getOrCreate(): PostgresJsDatabase<typeof schema> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required');
  }
  if (!dbInstance) {
    client = postgres(connectionString, {
      max: parseInt(process.env.DATABASE_POOL_MAX ?? '10'),
      idle_timeout: 30,
      connect_timeout: 10,
    });
    dbInstance = drizzle(client, { schema, logger: process.env.NODE_ENV === 'development' });
  }
  return dbInstance;
}

/**
 * Drizzle client — lazily connects on first use so importing `@depot/db` does not
 * throw during Next.js build when `DATABASE_URL` is unset.
 */
export const db = new Proxy({} as PostgresJsDatabase<typeof schema>, {
  get(_target, prop, receiver) {
    const real = getOrCreate();
    const value = Reflect.get(real as object, prop, receiver);
    return typeof value === 'function' ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
}) as PostgresJsDatabase<typeof schema>;

export * from './schema.js';
export type { InferSelectModel, InferInsertModel } from 'drizzle-orm';
