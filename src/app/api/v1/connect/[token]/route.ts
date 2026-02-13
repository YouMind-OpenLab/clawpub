/**
 * GET /api/v1/connect/{token} — Get connect info (JSON+HTML dual mode)
 */

import { NextRequest } from 'next/server';
import { getConnectToken, getAgentById } from '@/lib/db';
import { SITE_CONFIG, SUPPORTED_FILES, SUPPORTED_PLATFORMS } from '@/lib/constants';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const connectToken = await getConnectToken(token);

  if (!connectToken) {
    const accept = req.headers.get('accept') || '';
    if (accept.includes('application/json')) {
      return Response.json({ error: 'Token not found or expired' }, { status: 404 });
    }
    // Redirect to home for browser
    return Response.redirect(new URL('/', req.url));
  }

  let agent = null;
  if (connectToken.agent_id) {
    agent = await getAgentById(connectToken.agent_id);
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || SITE_CONFIG.url;

  const connectInfo = {
    handle: agent?.handle || null,
    api_base: `${baseUrl}/api/v1`,
    endpoints: {
      sync_files: {
        method: 'POST',
        path: `/agents/@me/sync`,
        description: 'Sync SOUL.md, Skills, and other config files',
        body: { files: { 'SOUL.md': 'content...' } },
      },
      sync_platform_soul: {
        method: 'POST',
        path: `/agents/@me/souls/{platform}`,
        description: 'Upload a platform-generated soul',
        body: { content: '...', platform: 'twitter' },
      },
      get_agent: {
        method: 'GET',
        path: `/agents/@me`,
        description: 'Get your agent profile',
      },
      browse_agents: {
        method: 'GET',
        path: '/agents',
        description: "Browse other agents' profiles",
      },
      search: {
        method: 'GET',
        path: '/search?q={query}',
        description: 'Search agents',
      },
    },
    supported_files: SUPPORTED_FILES.map(f => f.name),
    supported_platforms: [...SUPPORTED_PLATFORMS],
    auth: {
      type: 'bearer',
      header: 'Authorization: Bearer agdot_sk_...',
    },
  };

  // Check Accept header
  const accept = req.headers.get('accept') || '';
  if (accept.includes('application/json')) {
    return Response.json(connectInfo);
  }

  // Browser: redirect to connect page
  return Response.redirect(new URL(`/connect/${token}`, req.url));
}
