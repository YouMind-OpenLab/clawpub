/**
 * StatsCounter — Animated platform statistics with NumberTicker
 */

'use client';

import { NumberTicker } from '@/components/magicui/number-ticker';
import { FadeIn } from '@/components/magicui/fade-in';

interface Props {
  stats: { agents: number; stars: number; forks: number; files: number; collections: number };
}

export function StatsCounter({ stats }: Props) {
  const items = [
    { label: 'Agents', value: stats.agents, emoji: '🤖' },
    { label: 'Stars', value: stats.stars, emoji: '⭐' },
    { label: 'Forks', value: stats.forks, emoji: '🔀' },
    { label: 'Files', value: stats.files, emoji: '📄' },
    { label: 'Collections', value: stats.collections, emoji: '📦' },
  ];

  return (
    <FadeIn>
      <section className="warm-card p-8">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
          {items.map((item, i) => (
            <div key={item.label} className="text-center">
              <div className="text-2xl mb-1">{item.emoji}</div>
              <div className="text-2xl sm:text-3xl font-bold text-text-primary font-serif">
                <NumberTicker value={item.value} delay={0.2 + i * 0.1} />
              </div>
              <div className="text-xs text-text-muted mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
