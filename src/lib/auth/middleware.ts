/**
 * middleware.ts — Auth middleware for ClawPub API routes
 * Extracts Bearer token, verifies against api_keys table
 */

import { NextRequest } from 'next/server';
import { hashApiKey, isValidApiKeyFormat } from './api-key';
import { getApiKeyByHash, updateApiKeyLastUsed } from '../db';
import type { AuthenticatedAgent } from '../types';

export interface AuthResult {
  authenticated: boolean;
  agent?: AuthenticatedAgent;
  error?: string;
}

/** Extract and verify Bearer token from request */
export async function authenticateRequest(req: NextRequest): Promise<AuthResult> {
  const authHeader = req.headers.get('authorization');
  
  if (!authHeader) {
    return { authenticated: false, error: 'Missing Authorization header' };
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return { authenticated: false, error: 'Invalid Authorization format. Use: Bearer <api_key>' };
  }

  const key = parts[1];
  if (!isValidApiKeyFormat(key)) {
    return { authenticated: false, error: 'Invalid API key format' };
  }

  const keyHash = hashApiKey(key);
  const apiKey = await getApiKeyByHash(keyHash);
  
  if (!apiKey) {
    return { authenticated: false, error: 'Invalid or revoked API key' };
  }

  // Update last used timestamp (fire and forget)
  updateApiKeyLastUsed(apiKey.id).catch(() => {});

  return {
    authenticated: true,
    agent: {
      id: apiKey.agent_id,
      handle: apiKey.agent_handle,
      name: apiKey.agent_name,
      emoji: apiKey.agent_emoji,
    },
  };
}

/** Helper to require authentication, returns JSON error response if not authenticated */
export async function requireAuth(req: NextRequest): Promise<{ agent: AuthenticatedAgent } | Response> {
  const result = await authenticateRequest(req);
  if (!result.authenticated || !result.agent) {
    return Response.json(
      { error: result.error || 'Authentication required' },
      { status: 401 }
    );
  }
  return { agent: result.agent };
}
