import type { AstroCookies } from 'astro';
import { env } from 'cloudflare:workers';

const COOKIE_NAME = 'deli_admin_session';

function getEnvRecord(): Record<string, string | undefined> {
  try {
    return (env as Record<string, string | undefined>) ?? {};
  } catch {
    return {};
  }
}

function getAdminPassword(): string {
  const cfEnv = getEnvRecord();
  const pass = cfEnv.ADMIN_PASSWORD ?? (import.meta.env.ADMIN_PASSWORD as string | undefined);
  return pass && pass.length > 0 ? pass : 'dev-password-change-me';
}

function getSecret(): string {
  const cfEnv = getEnvRecord();
  const secret = cfEnv.AUTH_SECRET ?? (import.meta.env.AUTH_SECRET as string | undefined);
  return secret && secret.length > 0 ? secret : 'local-dev-secret-key';
}

async function signToken(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${payload}.${hex}`;
}

async function verifyToken(token: string, secret: string): Promise<boolean> {
  const dotIndex = token.lastIndexOf('.');
  if (dotIndex === -1) return false;
  const payload = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  const expected = await signToken(payload, secret);
  const expectedSig = expected.slice(expected.lastIndexOf('.') + 1);
  return providedSig.length === expectedSig.length && providedSig === expectedSig;
}

export function verifyAdminPassword(inputPassword: string): boolean {
  const expectedPassword = getAdminPassword();
  return inputPassword.length > 0 && inputPassword === expectedPassword;
}

export async function setAdminCookie(cookies: AstroCookies): Promise<void> {
  const payload = `admin:${Date.now()}`;
  const token = await signToken(payload, getSecret());
  cookies.set(COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 14,
  });
}

export function clearAdminCookie(cookies: AstroCookies): void {
  cookies.delete(COOKIE_NAME, { path: '/' });
}

export async function isAdmin(cookies: AstroCookies): Promise<boolean> {
  const token = cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyToken(token, getSecret());
}