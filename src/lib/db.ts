import { env } from 'cloudflare:workers';

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

export function getDB(): D1DatabaseLike | null {
  try {
    const cfEnv = env as { DB?: D1DatabaseLike };
    return cfEnv.DB ?? null;
  } catch {
    return null;
  }
}