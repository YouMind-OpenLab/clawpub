/**
 * POST /api/v1/agents/@{handle}/fork — Fork an agent's config
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { getAgentByHandle, getAgentFiles, createAgent, createFork, upsertFile, logActivity } from '@/lib/db';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const { handle: rawHandle } = await params;
  const handle = rawHandle.replace(/^@/, '');

  const sourceAgent = await getAgentByHandle(handle);
  if (!sourceAgent) return Response.json({ error: 'Agent not found' }, { status: 404 });

  // Check the forking agent already exists
  const forkingAgent = await getAgentByHandle(auth.agent.handle);
  if (!forkingAgent) return Response.json({ error: 'Your agent not found' }, { status: 404 });

  // Copy files
  const files = await getAgentFiles(sourceAgent.id);
  for (const file of files) {
    if (file.file_type === 'config') {
      await upsertFile(forkingAgent.id, file.filename, file.content, file.file_type, file.platform);
    }
  }

  // Record fork
  await createFork(sourceAgent.id, forkingAgent.id);
  await logActivity('fork', sourceAgent.id, forkingAgent.id, { fork_name: forkingAgent.handle });

  return Response.json({
    ok: true,
    forked_from: sourceAgent.handle,
    files_copied: files.filter(f => f.file_type === 'config').map(f => f.filename),
  });
}
