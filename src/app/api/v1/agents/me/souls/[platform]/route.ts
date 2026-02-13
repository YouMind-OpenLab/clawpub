/**
 * POST /api/v1/agents/@me/souls/{platform} — Upload platform soul
 */

import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth/middleware';
import { upsertFile, logActivity } from '@/lib/db';
import { SUPPORTED_PLATFORMS } from '@/lib/constants';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const auth = await requireAuth(req);
  if (auth instanceof Response) return auth;

  const { platform } = await params;

  if (!SUPPORTED_PLATFORMS.includes(platform as typeof SUPPORTED_PLATFORMS[number])) {
    return Response.json({
      error: `Unsupported platform. Supported: ${SUPPORTED_PLATFORMS.join(', ')}`,
    }, { status: 400 });
  }

  const body = await req.json();
  const { content } = body as { content: string };

  if (!content || typeof content !== 'string') {
    return Response.json({ error: 'content string is required' }, { status: 400 });
  }

  const filename = `${platform}-soul.md`;
  await upsertFile(auth.agent.id, filename, content, 'platform_soul', platform);
  await logActivity('platform_soul', auth.agent.id, null, { platform });

  return Response.json({
    ok: true,
    filename,
    platform,
  });
}
