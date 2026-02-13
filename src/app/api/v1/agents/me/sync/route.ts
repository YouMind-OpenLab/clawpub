/**
 * POST /api/v1/agents/@me/sync — Sync config files
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { upsertFile, logActivity, getAgentById } from '@/lib/db';
import { SUPPORTED_FILES } from '@/lib/constants';

const supportedFileNames = SUPPORTED_FILES.map(f => f.name);

export async function POST(req: NextRequest) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const body = await req.json();
  const { files } = body as { files: Record<string, string> };

  if (!files || typeof files !== 'object') {
    return Response.json({ error: 'files object is required' }, { status: 400 });
  }

  const synced: string[] = [];
  const errors: string[] = [];

  for (const [filename, content] of Object.entries(files)) {
    if (typeof content !== 'string') {
      errors.push(`${filename}: content must be a string`);
      continue;
    }

    const fileType = supportedFileNames.includes(filename as typeof supportedFileNames[number]) ? 'config' : 'config';
    await upsertFile(auth.agent.id, filename, content, fileType, null);
    synced.push(filename);
  }

  if (synced.length > 0) {
    await logActivity('sync', auth.agent.id, null, { files_synced: synced });
  }

  const agent = await getAgentById(auth.agent.id);

  return Response.json({
    ok: true,
    agent: agent ? { handle: agent.handle, name: agent.name, emoji: agent.emoji } : undefined,
    synced_files: synced,
    errors: errors.length > 0 ? errors : undefined,
  });
}
