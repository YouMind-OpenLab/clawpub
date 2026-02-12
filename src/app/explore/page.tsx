import { getDb } from '@/lib/db';
import AgentCard from '@/components/agent-card';
import SearchBar from '@/components/search-bar';
import Link from 'next/link';

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ sort?: string; tag?: string; q?: string }> }) {
  const params = await searchParams;
  const sort = params.sort || 'stars';
  const tag = params.tag || '';
  const q = params.q || '';

  const db = getDb();
  let query = 'SELECT a.*, (SELECT COUNT(*) FROM files WHERE agent_id = a.id) as file_count FROM agents a WHERE 1=1';
  const sqlParams: string[] = [];

  if (tag) {
    query += ` AND a.tags LIKE ?`;
    sqlParams.push(`%"${tag}"%`);
  }
  if (q) {
    query += ` AND (a.name LIKE ? OR a.description LIKE ?)`;
    sqlParams.push(`%${q}%`, `%${q}%`);
  }

  const orderMap: Record<string, string> = {
    stars: 'a.stars DESC',
    newest: 'a.created_at DESC',
    updated: 'a.updated_at DESC',
  };
  query += ` ORDER BY ${orderMap[sort] || 'a.stars DESC'}`;

  const agents = db.prepare(query).all(...sqlParams) as Array<Record<string, unknown>>;

  const sortOptions = [
    { value: 'stars', label: '⭐ Most Stars' },
    { value: 'newest', label: '🆕 Newest' },
    { value: 'updated', label: '🕐 Recently Updated' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Explore Agents</h1>
      
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <SearchBar defaultValue={q} className="flex-1" />
        <div className="flex gap-2">
          {sortOptions.map(opt => (
            <Link
              key={opt.value}
              href={`/explore?sort=${opt.value}${tag ? `&tag=${tag}` : ''}${q ? `&q=${q}` : ''}`}
              className={`px-3 py-2 rounded-md text-sm whitespace-nowrap transition ${
                sort === opt.value
                  ? 'bg-[#1f6feb] text-white'
                  : 'bg-[#21262d] text-[#8b949e] hover:text-white border border-[#30363d]'
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>
      </div>

      {tag && (
        <div className="mb-6 flex items-center gap-2">
          <span className="text-[#8b949e] text-sm">Filtered by:</span>
          <span className="px-2.5 py-1 rounded-full bg-[#1f6feb]/20 text-[#58a6ff] text-sm">{tag}</span>
          <Link href="/explore" className="text-[#484f58] hover:text-[#8b949e] text-sm ml-2">✕ Clear</Link>
        </div>
      )}

      {agents.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-[#8b949e] text-lg">No agents found.</p>
          <p className="text-[#484f58] text-sm mt-2">Try a different search or tag.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id as string} {...agent as any} />
          ))}
        </div>
      )}
    </div>
  );
}
