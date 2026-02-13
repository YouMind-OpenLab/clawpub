/**
 * StarButton — Interactive star/unstar button
 */

'use client';

import { useState } from 'react';
import { cn, formatNumber } from '@/lib/utils';

interface Props {
  handle: string;
  initialStars: number;
  className?: string;
}

export function StarButton({ handle, initialStars, className }: Props) {
  const [stars, setStars] = useState(initialStars);
  const [starred, setStarred] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    setLoading(true);
    try {
      const method = starred ? 'DELETE' : 'POST';
      const res = await fetch(`/api/v1/agents/${encodeURIComponent(handle)}/star`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fingerprint: getFingerprint() }),
      });
      if (res.ok) {
        setStarred(!starred);
        setStars(s => starred ? s - 1 : s + 1);
      }
    } catch { /* ignore */ }
    setLoading(false);
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
        starred
          ? 'bg-amber/20 text-amber border border-amber/30'
          : 'bg-bg-card text-text-secondary border border-border hover:border-amber/30 hover:text-amber',
        loading && 'opacity-50',
        className
      )}
    >
      <span className={starred ? 'animate-bounce-in' : ''}>{starred ? '⭐' : '☆'}</span>
      <span>{formatNumber(stars)}</span>
    </button>
  );
}

function getFingerprint(): string {
  if (typeof window === 'undefined') return 'server';
  const stored = localStorage.getItem('clawpub_fp');
  if (stored) return stored;
  const fp = Math.random().toString(36).slice(2) + Date.now().toString(36);
  localStorage.setItem('clawpub_fp', fp);
  return fp;
}
