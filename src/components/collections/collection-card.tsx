/**
 * CollectionCard — Card for curated agent collections
 */

import Link from 'next/link';
import type { Collection } from '@/lib/types';

export function CollectionCard({ collection }: { collection: Collection }) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className="block warm-card p-5 group"
    >
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
          style={{ background: `${collection.cover_color}15`, border: `1px solid ${collection.cover_color}30` }}
        >
          {collection.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-text-primary group-hover:text-amber transition-colors">
            {collection.name}
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            {collection.agent_count} agents
          </p>
        </div>
      </div>
      {collection.description && (
        <p className="text-sm text-text-secondary line-clamp-2 leading-relaxed">
          {collection.description}
        </p>
      )}
    </Link>
  );
}
