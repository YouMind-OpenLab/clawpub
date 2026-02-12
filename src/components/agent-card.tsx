import Link from 'next/link';

interface AgentCardProps {
  slug: string;
  name: string;
  emoji: string | null;
  description: string | null;
  tags: string | null;
  stars: number;
  file_count: number;
  updated_at: string;
}

export default function AgentCard({ slug, name, emoji, description, tags, stars, file_count, updated_at }: AgentCardProps) {
  const parsedTags: string[] = tags ? JSON.parse(tags) : [];

  return (
    <Link
      href={`/agent/${slug}`}
      className="block border border-[#30363d] rounded-lg p-5 bg-[#161b22] hover:border-[#58a6ff] transition group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{emoji || '🤖'}</span>
          <h3 className="text-white font-semibold group-hover:text-[#58a6ff] transition">{name}</h3>
        </div>
        <div className="flex items-center gap-1 text-[#8b949e] text-sm">
          <span>⭐</span>
          <span>{stars}</span>
        </div>
      </div>
      {description && (
        <p className="text-[#8b949e] text-sm mb-3 line-clamp-2">{description}</p>
      )}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {parsedTags.slice(0, 3).map(tag => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-[#1f6feb]/20 text-[#58a6ff]">
              {tag}
            </span>
          ))}
        </div>
        <div className="text-xs text-[#484f58]">
          {file_count} files
        </div>
      </div>
    </Link>
  );
}
