import { getDb } from '@/lib/db';
import { notFound } from 'next/navigation';
import FileTabs from '@/components/file-tabs';
import StarButton from '@/components/star-button';
import TagBadge from '@/components/tag-badge';
import Link from 'next/link';

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = getDb();

  const agent = db.prepare('SELECT * FROM agents WHERE slug = ?').get(slug) as Record<string, unknown> | undefined;
  if (!agent) notFound();

  db.prepare('UPDATE agents SET views = views + 1 WHERE slug = ?').run(slug);

  const files = db.prepare('SELECT filename, content, updated_at FROM files WHERE agent_id = ? ORDER BY filename').all(agent.id as string) as Array<{ filename: string; content: string; updated_at: string }>;

  const tags: string[] = agent.tags ? JSON.parse(agent.tags as string) : [];

  let forkedFrom = null;
  if (agent.forked_from) {
    forkedFrom = db.prepare('SELECT name, slug, emoji FROM agents WHERE id = ?').get(agent.forked_from as string) as { name: string; slug: string; emoji: string } | undefined;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="lg:flex gap-8">
        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-4xl">{(agent.emoji as string) || '🤖'}</span>
              <h1 className="text-3xl font-bold text-white">{agent.name as string}</h1>
            </div>
            {agent.description && (
              <p className="text-[#8b949e] text-lg mb-4">{agent.description as string}</p>
            )}
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.map(tag => <TagBadge key={tag} tag={tag} />)}
            </div>
            {forkedFrom && (
              <p className="text-sm text-[#484f58]">
                Forked from{' '}
                <Link href={`/agent/${forkedFrom.slug}`} className="text-[#58a6ff] hover:underline">
                  {forkedFrom.emoji} {forkedFrom.name}
                </Link>
              </p>
            )}
          </div>

          {/* Files */}
          <FileTabs files={files} />
        </div>

        {/* Sidebar */}
        <div className="lg:w-72 mt-8 lg:mt-0 shrink-0">
          <div className="border border-[#30363d] rounded-lg p-5 bg-[#161b22] space-y-4">
            <StarButton slug={slug} initialStars={agent.stars as number} />
            
            <Link
              href={`/fork/${slug}`}
              className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-md border border-[#30363d] bg-[#21262d] text-[#c9d1d9] text-sm font-medium hover:border-[#8b949e] transition"
            >
              🔱 Fork this agent
            </Link>

            <div className="border-t border-[#30363d] pt-4 space-y-3 text-sm">
              <div className="flex justify-between text-[#8b949e]">
                <span>Stars</span>
                <span className="text-white">{agent.stars as number}</span>
              </div>
              <div className="flex justify-between text-[#8b949e]">
                <span>Forks</span>
                <span className="text-white">{agent.forks as number}</span>
              </div>
              <div className="flex justify-between text-[#8b949e]">
                <span>Views</span>
                <span className="text-white">{agent.views as number}</span>
              </div>
              <div className="flex justify-between text-[#8b949e]">
                <span>Files</span>
                <span className="text-white">{files.length}</span>
              </div>
            </div>

            <div className="border-t border-[#30363d] pt-4 text-xs text-[#484f58]">
              <p>Created: {agent.created_at as string}</p>
              <p>Updated: {agent.updated_at as string}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
