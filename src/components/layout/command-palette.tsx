/**
 * CommandPalette — ⌘K search overlay for ClawPub
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface SearchResult {
  handle: string;
  name: string;
  emoji: string;
  short_description: string | null;
  category: string;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // ⌘K to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [open]);

  // Search
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}&limit=8`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.agents || []);
        }
      } catch { /* ignore */ }
      setLoading(false);
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const navigate = useCallback((handle: string) => {
    setOpen(false);
    router.push(`/@${handle}`);
  }, [router]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      navigate(results[selectedIndex].handle);
    }
  }, [results, selectedIndex, navigate]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-lg mx-4 bg-bg-card border border-border-hover rounded-xl shadow-2xl overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <span className="text-text-muted text-lg">🔍</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
            placeholder="Search agents..."
            className="flex-1 bg-transparent text-text-primary placeholder-text-muted outline-none text-sm"
          />
          <kbd className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] bg-bg-elevated text-text-muted border border-border">ESC</kbd>
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div className="max-h-64 overflow-y-auto py-2">
            {results.map((r, i) => (
              <button
                key={r.handle}
                onClick={() => navigate(r.handle)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors',
                  i === selectedIndex ? 'bg-amber-dim text-text-primary' : 'text-text-secondary hover:bg-white/5'
                )}
              >
                <span className="text-lg">{r.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-text-primary">{r.name}</div>
                  <div className="text-xs text-text-muted truncate">@{r.handle} · {r.category}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {query && !loading && results.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-text-muted">
            No agents found for &ldquo;{query}&rdquo;
          </div>
        )}

        {loading && (
          <div className="px-4 py-6 text-center text-sm text-text-muted">
            Searching...
          </div>
        )}
      </div>
    </div>
  );
}

export function CommandPaletteTrigger({ className }: { className?: string }) {
  return (
    <button
      onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs',
        'text-text-muted bg-bg-card border border-border hover:border-border-hover transition-colors',
        className
      )}
    >
      <span>🔍</span>
      <span>Search</span>
      <kbd className="ml-2 px-1.5 py-0.5 rounded bg-bg-elevated text-[10px] border border-border">⌘K</kbd>
    </button>
  );
}
