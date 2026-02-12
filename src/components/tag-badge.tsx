import Link from 'next/link';

export default function TagBadge({ tag }: { tag: string }) {
  return (
    <Link
      href={`/explore?tag=${encodeURIComponent(tag)}`}
      className="text-xs px-2.5 py-1 rounded-full bg-[#1f6feb]/20 text-[#58a6ff] hover:bg-[#1f6feb]/30 transition"
    >
      {tag}
    </Link>
  );
}
