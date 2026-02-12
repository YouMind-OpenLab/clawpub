import { getDb } from '@/lib/db';
import AgentCard from '@/components/agent-card';
import SearchBar from '@/components/search-bar';
import Link from 'next/link';

export default function HomePage() {
  const db = getDb();
  const trending = db.prepare(
    'SELECT a.*, (SELECT COUNT(*) FROM files WHERE agent_id = a.id) as file_count FROM agents a ORDER BY a.stars DESC LIMIT 6'
  ).all() as Array<Record<string, unknown>>;

  const recent = db.prepare(
    'SELECT a.*, (SELECT COUNT(*) FROM files WHERE agent_id = a.id) as file_count FROM agents a ORDER BY a.updated_at DESC LIMIT 6'
  ).all() as Array<Record<string, unknown>>;

  // Collect all tags
  const allTags: string[] = [];
  const agents = db.prepare('SELECT tags FROM agents WHERE tags IS NOT NULL').all() as { tags: string }[];
  for (const a of agents) {
    try { allTags.push(...JSON.parse(a.tags)); } catch { /* skip */ }
  }
  const tagCounts = allTags.reduce((acc, t) => { acc[t] = (acc[t] || 0) + 1; return acc; }, {} as Record<string, number>);
  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 12);

  return (
    <div>
      {/* Hero */}
      <section className="py-20 px-4 text-center">
        <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4">
          <span className="text-[#58a6ff]">agent</span>.md
        </h1>
        <p className="text-xl text-[#8b949e] mb-2">dotfiles for AI agents</p>
        <p className="text-[#484f58] mb-8 max-w-lg mx-auto">
          Browse, share, and fork AI agent configuration files.<br />
          Like <code className="text-[#8b949e]">.bashrc</code> and <code className="text-[#8b949e]">.vimrc</code>, but for the AI age.
        </p>
        <SearchBar className="max-w-xl mx-auto mb-8" />
        <Link
          href="/sync"
          className="inline-block bg-[#238636] hover:bg-[#2ea043] text-white px-6 py-3 rounded-lg font-medium transition"
        >
          Sync your agent →
        </Link>
      </section>

      <div className="max-w-6xl mx-auto px-4">
        {/* Trending */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">⭐ Trending</h2>
            <Link href="/explore?sort=stars" className="text-sm text-[#58a6ff] hover:underline">View all →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trending.map((agent) => (
              <AgentCard key={agent.id as string} {...agent as any} />
            ))}
          </div>
        </section>

        {/* Recently Updated */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">🕐 Recently Updated</h2>
            <Link href="/explore?sort=updated" className="text-sm text-[#58a6ff] hover:underline">View all →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((agent) => (
              <AgentCard key={agent.id as string} {...agent as any} />
            ))}
          </div>
        </section>

        {/* Tags */}
        {topTags.length > 0 && (
          <section className="mb-16">
            <h2 className="text-xl font-semibold text-white mb-6">🏷️ Popular Tags</h2>
            <div className="flex flex-wrap gap-3">
              {topTags.map(([tag, count]) => (
                <Link
                  key={tag}
                  href={`/explore?tag=${encodeURIComponent(tag)}`}
                  className="px-3 py-1.5 rounded-full bg-[#1f6feb]/20 text-[#58a6ff] text-sm hover:bg-[#1f6feb]/30 transition"
                >
                  {tag} <span className="text-[#484f58] ml-1">{count}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
