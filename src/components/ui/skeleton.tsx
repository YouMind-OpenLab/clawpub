/**
 * Skeleton — Loading placeholder
 */

import { cn } from '@/lib/utils';

interface Props {
  className?: string;
  variant?: 'text' | 'card' | 'circle' | 'rect';
}

export function Skeleton({ className, variant = 'rect' }: Props) {
  const base = 'animate-shimmer bg-bg-elevated rounded';
  
  if (variant === 'card') {
    return <div className={cn(base, 'h-48 rounded-xl', className)} />;
  }
  if (variant === 'circle') {
    return <div className={cn(base, 'w-10 h-10 rounded-full', className)} />;
  }
  if (variant === 'text') {
    return <div className={cn(base, 'h-4 rounded-md', className)} />;
  }
  return <div className={cn(base, className)} />;
}

export function AgentCardSkeleton() {
  return (
    <div className="warm-card p-5 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton variant="circle" className="w-12 h-12" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-32" />
          <Skeleton variant="text" className="w-20 h-3" />
        </div>
      </div>
      <Skeleton variant="text" className="w-full" />
      <Skeleton variant="text" className="w-3/4" />
      <div className="flex gap-3 pt-2">
        <Skeleton variant="text" className="w-12 h-3" />
        <Skeleton variant="text" className="w-12 h-3" />
        <Skeleton variant="text" className="w-12 h-3" />
      </div>
    </div>
  );
}
