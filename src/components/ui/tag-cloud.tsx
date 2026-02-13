/**
 * TagCloud — Cloud of tag badges
 */

import { TagBadge } from './tag-badge';
import type { Tag } from '@/lib/types';

interface Props {
  tags: Tag[];
  className?: string;
}

export function TagCloud({ tags, className }: Props) {
  return (
    <div className={`flex flex-wrap gap-2 ${className || ''}`}>
      {tags.map(tag => (
        <TagBadge key={tag.id} name={tag.name} slug={tag.slug} color={tag.color} count={tag.count} />
      ))}
    </div>
  );
}
