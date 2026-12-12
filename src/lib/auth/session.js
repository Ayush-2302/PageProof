import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { connectDB } from '@/lib/db/connect.js';
import { Workspace } from '@/lib/db/models/Workspace.js';

export const SESSION_COOKIE_NAME = 'pageproof_ws';

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const fallback =
    process.env.STRIPE_SECRET_KEY ||
    process.env.MONGODB_URI ||
    'pageproof-dev-fallback-secret-change-me';
  return crypto.createHash('sha256').update(fallback).digest('hex');
}

function signWorkspaceId(workspaceId) {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(String(workspaceId))
    .digest('base64url');
}

export function createSessionToken(workspaceId) {
  const id = String(workspaceId);
  const sig = signWorkspaceId(id);
  return `${id}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const id = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!id || !sig || !/^[a-f0-9]{24}$/i.test(id)) return null;

  const expected = signWorkspaceId(id);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  return id;
}

export async function getSessionWorkspaceId() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function getActiveSessionWorkspace() {
  const workspaceId = await getSessionWorkspaceId();
  if (!workspaceId) return null;

  await connectDB();
  const workspace = await Workspace.findById(workspaceId).lean();
  return workspace || null;
}

export function buildSessionCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 30) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd && (process.env.NEXT_PUBLIC_APP_URL || '').startsWith('https://'),
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
