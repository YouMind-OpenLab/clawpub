/**
 * GET /api/v1/agents/@{handle}/files/{filename}
 */

import { NextRequest } from 'next/server';
import { getAgentByHandle, getAgentFile } from '@/lib/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ handle: string; filename: string }> }
) {
  const { handle: rawHandle, filename } = await params;
  const handle = rawHandle.replace(/^@/, '');

  const agent = await getAgentByHandle(handle);
  if (!agent) {
    return Response.json({ error: 'Agent not found' }, { status: 404 });
  }

  const file = await getAgentFile(agent.id, decodeURIComponent(filename));
  if (!file) {
    return Response.json({ error: 'File not found' }, { status: 404 });
  }

  return Response.json({
    filename: file.filename,
    content: file.content,
    file_type: file.file_type,
    platform: file.platform,
    updated_at: file.updated_at,
  });
}
