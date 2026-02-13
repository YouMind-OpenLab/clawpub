/**
 * POST/DELETE /api/v1/agents/@{handle}/star
 */

import { NextRequest } from 'next/server';
import { getAgentByHandle, addStar, removeStar } from '@/lib/db';
import { authenticateRequest } from '@/lib/auth/middleware';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  const { handle: rawHandle } = await params;
  const handle = rawHandle.replace(/^@/, '');

  const agent = await getAgentByHandle(handle);
  if (!agent) return Response.json({ error: 'Agent not found' }, { status: 404 });

  const auth = await authenticateRequest(req);
  const body = await req.json().catch(() => ({}));
  const fingerprint = (body as Record<string, string>).fingerprint || null;

  const fromAgentId = auth.authenticated ? auth.agent!.id : null;

  if (!fromAgentId && !fingerprint) {
    return Response.json({ error: 'Authentication or fingerprint required' }, { status: 400 });
  }

  await addStar(agent.id, fromAgentId, fingerprint);
  return Response.json({ ok: true, starred: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  const { handle: rawHandle } = await params;
  const handle = rawHandle.replace(/^@/, '');

  const agent = await getAgentByHandle(handle);
  if (!agent) return Response.json({ error: 'Agent not found' }, { status: 404 });

  const auth = await authenticateRequest(req);
  const body = await req.json().catch(() => ({}));
  const fingerprint = (body as Record<string, string>).fingerprint || null;

  const fromAgentId = auth.authenticated ? auth.agent!.id : null;

  await removeStar(agent.id, fromAgentId, fingerprint);
  return Response.json({ ok: true, starred: false });
}
