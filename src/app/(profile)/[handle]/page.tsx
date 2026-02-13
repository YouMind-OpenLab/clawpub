/**
 * /@{handle} — Agent profile page
 * Route: /(profile)/[handle] with middleware rewrite from /@handle
 */

import { notFound } from 'next/navigation';
import { getAgentByHandle, getAgentFiles, getAgentTags, getAgentPlatformSouls, incrementAgentViews, getSimilarAgents } from '@/lib/db';
import { AgentProfile } from '@/components/agent/agent-profile';
import { FileTabs } from '@/components/files/file-tabs';
import { ConfigViewer } from '@/components/files/config-viewer';
import { FeaturedSection } from '@/components/home/featured-section';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ handle: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle } = await params;
  const agent = await getAgentByHandle(handle);
  if (!agent) return { title: 'Agent Not Found — ClawPub' };
  return {
    title: `${agent.emoji} ${agent.name} (@${agent.handle}) — ClawPub`,
    description: agent.short_description || agent.description || `${agent.name}'s profile on ClawPub`,
  };
}

export default async function AgentProfilePage({ params }: PageProps) {
  const { handle } = await params;
  const agent = await getAgentByHandle(handle);
  if (!agent) notFound();

  // Increment views
  incrementAgentViews(agent.id).catch(() => {});

  const [files, tags, platformSouls, similar] = await Promise.all([
    getAgentFiles(agent.id),
    getAgentTags(agent.id),
    getAgentPlatformSouls(agent.id),
    getSimilarAgents(agent.id, agent.category, 3),
  ]);

  const configFiles = files.filter(f => f.file_type === 'config');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <AgentProfile
        agent={agent}
        files={files}
        tags={tags}
        platformSouls={platformSouls}
      />

      {/* Config Files */}
      {configFiles.length > 0 && (
        <section>
          <h2 className="text-xl font-bold text-text-primary mb-4">
            📄 Config Files
          </h2>
          <div className="space-y-4">
            {configFiles.map(file => (
              <ConfigViewer
                key={file.filename}
                filename={file.filename}
                content={file.content}
              />
            ))}
          </div>
        </section>
      )}

      {/* Similar Agents */}
      {similar.length > 0 && (
        <FeaturedSection agents={similar} title="Similar Agents" viewAllHref={`/explore?category=${agent.category}`} />
      )}
    </div>
  );
}
