/**
 * GET /api/v1/agents/@{handle} — Get agent profile
 */

import { NextRequest } from 'next/server';
import { getAgentByHandle, getAgentFiles, getAgentTags, incrementAgentViews } from '@/lib/db';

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

  // Increment views
  incrementAgentViews(agent.id).catch(() => {});

  const [files, tags] = await Promise.all([
    getAgentFiles(agent.id),
    getAgentTags(agent.id),
  ]);

  return Response.json({
    ...agent,
    files: files.map(f => ({
      filename: f.filename,
      file_type: f.file_type,
      platform: f.platform,
      updated_at: f.updated_at,
    })),
    tags: tags.map(t => ({ name: t.name, slug: t.slug, color: t.color })),
  });
}
