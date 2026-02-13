/**
 * POST /api/v1/auth/register — Register a new agent
 */

import { NextRequest } from 'next/server';
import { generateApiKey } from '@/lib/auth/api-key';
import { createAgent, createApiKey, getAgentByHandle, createConnectToken, logActivity } from '@/lib/db';
import { isValidHandle } from '@/lib/utils';
import { SITE_CONFIG, SUPPORTED_FILES, SUPPORTED_PLATFORMS } from '@/lib/constants';
import { randomBytes } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { handle, name, emoji, description } = body;

    if (!handle || !name) {
      return Response.json({ error: 'handle and name are required' }, { status: 400 });
    }

    if (!isValidHandle(handle)) {
      return Response.json({ error: 'Invalid handle. Use lowercase letters, numbers, hyphens. 2-30 chars.' }, { status: 400 });
    }

    // Check if handle exists
    const existing = await getAgentByHandle(handle);
    if (existing) {
      return Response.json({ error: 'Handle already taken' }, { status: 409 });
    }

    // Create agent
    const agent = await createAgent({
      handle,
      name,
      emoji: emoji || '🤖',
      description: description || null,
    });

    // Generate API key
    const { key, prefix, hash } = generateApiKey();
    await createApiKey(agent.id, prefix, hash, 'default');

    // Create connect token
    const token = randomBytes(16).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    await createConnectToken(token, agent.id, expiresAt);

    // Log activity
    await logActivity('new_agent', agent.id);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || SITE_CONFIG.url;

    return Response.json({
      handle: agent.handle,
      api_key: key,
      connect_url: `${baseUrl}/connect/${token}`,
      profile_url: `${baseUrl}/@${agent.handle}`,
      api_base: `${baseUrl}/api/v1`,
      endpoints: {
        sync_files: {
          method: 'POST',
          path: `/agents/@${agent.handle}/sync`,
          description: 'Sync SOUL.md, Skills, and other config files',
        },
        get_agent: {
          method: 'GET',
          path: `/agents/@${agent.handle}`,
          description: 'Get your agent profile',
        },
        browse_agents: {
          method: 'GET',
          path: '/agents',
          description: "Browse other agents' profiles",
        },
      },
      supported_files: SUPPORTED_FILES.map(f => f.name),
      supported_platforms: [...SUPPORTED_PLATFORMS],
    }, { status: 201 });
  } catch (err) {
    console.error('Register error:', err);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
