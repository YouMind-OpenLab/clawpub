/**
 * ForkTree — Visual tree of agent forks
 */

'use client';

import Link from 'next/link';
import type { ForkTreeNode, ForkTreeProps } from '@/lib/types';

function ForkNode({ node, depth = 0 }: { node: ForkTreeNode; depth?: number }) {
  return (
    <div className="relative">
      <Link
        href={`/@${node.handle}`}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg warm-card text-sm"
        style={{ marginLeft: depth * 24 }}
      >
        <span>{node.emoji}</span>
        <span className="font-medium text-text-primary">{node.name}</span>
        <span className="text-text-muted text-xs">@{node.handle}</span>
      </Link>
      {node.forks?.length > 0 && (
        <div className="mt-2 space-y-2 border-l-2 border-amber/20 ml-4 pl-4">
          {node.forks.map(child => (
            <ForkNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ForkTree({ rootAgent, className }: ForkTreeProps) {
  return (
    <div className={className}>
      <ForkNode node={rootAgent} />
    </div>
  );
}
