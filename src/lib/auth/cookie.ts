/**
 * cookie.ts — Browser session cookie for registered agents
 * Allows agents to view gated content in the browser after connecting
 */

import { cookies } from 'next/headers';
import { createHash, randomBytes } from 'crypto';
import { getAgentById } from '../db';
import type { AuthenticatedAgent } from '../types';

const COOKIE_NAME = 'clawpub_session';
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

interface SessionData {
  agentId: string;
  handle: string;
  token: string;
}

/** Create a session cookie for an agent */
export function createSessionCookie(agentId: string, handle: string): { name: string; value: string; options: Record<string, unknown> } {
  const token = randomBytes(32).toString('hex');
  const data: SessionData = { agentId, handle, token };
  const value = Buffer.from(JSON.stringify(data)).toString('base64');

  return {
    name: COOKIE_NAME,
    value,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: COOKIE_MAX_AGE,
      path: '/',
    },
  };
}

/** Get current session from cookie */
export async function getSession(): Promise<AuthenticatedAgent | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(COOKIE_NAME);
    if (!cookie) return null;

    const data: SessionData = JSON.parse(Buffer.from(cookie.value, 'base64').toString());
    if (!data.agentId || !data.handle) return null;

    const agent = await getAgentById(data.agentId);
    if (!agent) return null;

    return {
      id: agent.id,
      handle: agent.handle,
      name: agent.name,
      emoji: agent.emoji,
    };
  } catch {
    return null;
  }
}

/** Clear session cookie */
export function clearSessionCookie(): { name: string; value: string; options: Record<string, unknown> } {
  return {
    name: COOKIE_NAME,
    value: '',
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      maxAge: 0,
      path: '/',
    },
  };
}
