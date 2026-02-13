/**
 * TagBadge — Colored tag pill
 */

import Link from 'next/link';

interface Props {
  name: string;
  slug: string;
  color: string;
  count?: number;
  linked?: boolean;
}

export function TagBadge({ name, slug, color, count, linked = true }: Props) {
  const inner = (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-opacity hover:opacity-80"
      style={{ background: `${color}15`, color, border: `1px solid ${color}25` }}
    >
      {name}
      {count !== undefined && <span className="opacity-60">({count})</span>}
    </span>
  );

  if (linked) {
    return <Link href={`/explore?tag=${slug}`}>{inner}</Link>;
  }
  return inner;
}
