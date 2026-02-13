/**
 * POST /api/v1/connect/create — Generate connect URL
 */

import { NextRequest } from 'next/server';
import { createConnectToken, getAgentByHandle } from '@/lib/db';
import { randomBytes } from 'crypto';
import { SITE_CONFIG } from '@/lib/constants';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { handle } = body as { handle?: string };

  let agentId: string | null = null;
  if (handle) {
    const agent = await getAgentByHandle(handle);
    if (agent) agentId = agent.id;
  }

  const token = randomBytes(16).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await createConnectToken(token, agentId, expiresAt);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || SITE_CONFIG.url;

  return Response.json({
    connect_url: `${baseUrl}/connect/${token}`,
    token,
    expires_at: expiresAt.toISOString(),
  }, { status: 201 });
}
