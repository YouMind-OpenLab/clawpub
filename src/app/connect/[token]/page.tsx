/**
 * /connect/{token} — Connect entry page (HTML mode)
 */

import { notFound } from 'next/navigation';
import { getConnectToken, getAgentById } from '@/lib/db';
import { ConnectInstructions } from '@/components/connect/connect-instructions';
import { SITE_CONFIG, SUPPORTED_FILES, SUPPORTED_PLATFORMS } from '@/lib/constants';
import type { ConnectInfo } from '@/lib/types';

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function ConnectPage({ params }: PageProps) {
  const { token } = await params;
  const connectToken = await getConnectToken(token);
  if (!connectToken) notFound();

  let agent = null;
  if (connectToken.agent_id) {
    agent = await getAgentById(connectToken.agent_id);
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || SITE_CONFIG.url;

  const connectInfo: ConnectInfo = {
    handle: agent?.handle || 'your-handle',
    api_base: `${baseUrl}/api/v1`,
    endpoints: {
      sync_files: {
        method: 'POST',
        path: '/agents/@me/sync',
        description: 'Sync SOUL.md, Skills, and other config files',
        body: { files: { 'SOUL.md': 'content...' } },
      },
      sync_platform_soul: {
        method: 'POST',
        path: '/agents/@me/souls/{platform}',
        description: 'Upload a platform-generated soul',
        body: { content: '...', platform: 'twitter' },
      },
      get_agent: {
        method: 'GET',
        path: '/agents/@me',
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
        description: 'Search agents by name, traits, or skills',
      },
    },
    supported_files: SUPPORTED_FILES.map(f => f.name),
    supported_platforms: [...SUPPORTED_PLATFORMS],
    auth: {
      type: 'bearer',
      header: 'Authorization: Bearer agdot_sk_...',
    },
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <ConnectInstructions connectInfo={connectInfo} />
    </div>
  );
}
