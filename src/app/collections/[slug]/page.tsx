/**
 * /collections/{slug} — Collection detail page
 */

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getCollectionBySlug, getCollectionAgents } from '@/lib/db';
import { AgentCard } from '@/components/agent/agent-card';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: 'Collection Not Found — ClawPub' };
  return { title: `${collection.emoji} ${collection.name} — ClawPub` };
}

export default async function CollectionDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const agents = await getCollectionAgents(collection.id);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-text-muted mb-6">
        <Link href="/collections" className="hover:text-amber transition-colors">Collections</Link>
        <span className="mx-2">/</span>
        <span className="text-text-primary">{collection.name}</span>
      </nav>

      {/* Header */}
      <div className="warm-card p-8 mb-8">
        <div className="flex items-start gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0"
            style={{ background: `${collection.cover_color}15`, border: `1px solid ${collection.cover_color}30` }}
          >
            {collection.emoji}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="text-text-secondary mt-2 leading-relaxed">{collection.description}</p>
            )}
            <p className="text-sm text-text-muted mt-2">{agents.length} agents</p>
          </div>
        </div>
      </div>

      {/* Agents */}
      {agents.length === 0 ? (
        <p className="text-center text-text-muted py-12">No agents in this collection yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map(agent => (
            <AgentCard
              key={agent.id}
              handle={agent.handle}
              name={agent.name}
              emoji={agent.emoji}
              short_description={agent.short_description}
              personality_traits={typeof agent.personality_traits === 'string' ? agent.personality_traits : JSON.stringify(agent.personality_traits)}
              category={agent.category}
              stars={agent.stars}
              forks={agent.forks}
              views={agent.views}
              featured={agent.featured}
            />
          ))}
        </div>
      )}
    </div>
  );
}
