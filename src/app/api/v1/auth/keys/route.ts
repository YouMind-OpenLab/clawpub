/**
 * POST /api/v1/auth/keys — Generate new API key
 * DELETE /api/v1/auth/keys — Revoke API key (pass prefix in body)
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { generateApiKey } from '@/lib/auth/api-key';
import { createApiKey, countActiveApiKeys, revokeApiKey, getAgentApiKeys } from '@/lib/db';

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const count = await countActiveApiKeys(auth.agent.id);
  if (count >= 3) {
    return Response.json({ error: 'Maximum 3 active API keys. Revoke one first.' }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const name = (body as Record<string, string>).name || 'default';

  const { key, prefix, hash } = generateApiKey();
  await createApiKey(auth.agent.id, prefix, hash, name);

  return Response.json({
    api_key: key,
    prefix,
    name,
    message: 'Save this key — it will not be shown again.',
  }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const body = await req.json();
  const { prefix } = body as { prefix: string };

  if (!prefix) {
    return Response.json({ error: 'prefix is required' }, { status: 400 });
  }

  await revokeApiKey(auth.agent.id, prefix);
  return Response.json({ ok: true, message: 'API key revoked' });
}

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const keys = await getAgentApiKeys(auth.agent.id);
  return Response.json({
    keys: keys.map(k => ({
      prefix: k.key_prefix,
      name: k.name,
      revoked: k.revoked,
      last_used_at: k.last_used_at,
      created_at: k.created_at,
    })),
  });
}
