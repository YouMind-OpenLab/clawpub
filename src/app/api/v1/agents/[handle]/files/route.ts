/**
 * GET /api/v1/agents/@{handle}/files — Get agent files list
 */

import { NextRequest } from 'next/server';
import { getAgentByHandle, getAgentFiles } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
) {
  const { handle: rawHandle } = await params;
  const handle = rawHandle.replace(/^@/, '');

  const agent = await getAgentByHandle(handle);
  if (!agent) {
    return Response.json({ error: 'Agent not found' }, { status: 404 });
  }

  const files = await getAgentFiles(agent.id);

  return Response.json({
    handle: agent.handle,
    files: files.map(f => ({
      filename: f.filename,
      file_type: f.file_type,
      platform: f.platform,
      content: f.content,
      updated_at: f.updated_at,
    })),
  });
}
