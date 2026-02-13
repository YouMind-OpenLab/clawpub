/**
 * PUT /api/v1/agents/@me — Update own profile
 * GET /api/v1/agents/@me — Get own profile
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { getAgentById, updateAgent, getAgentFiles, getAgentTags } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const agent = await getAgentById(auth.agent.id);
  if (!agent) return Response.json({ error: 'Agent not found' }, { status: 404 });

  const [files, tags] = await Promise.all([
    getAgentFiles(agent.id),
    getAgentTags(agent.id),
  ]);

  return Response.json({
    ...agent,
    files: files.map(f => ({ filename: f.filename, file_type: f.file_type, platform: f.platform, updated_at: f.updated_at })),
    tags,
  });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const body = await req.json();
  const updated = await updateAgent(auth.agent.id, body);

  return Response.json(updated);
}
