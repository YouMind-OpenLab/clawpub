/**
 * FeaturedSection — Showcases featured agents with ShineBorder
 */

import Link from 'next/link';
import { AgentCard } from '../agent/agent-card';
import { ShineBorder } from '@/components/magicui/shine-border';
import { FadeIn } from '@/components/magicui/fade-in';
import type { Agent } from '@/lib/types';

interface Props {
  agents: Agent[];
  title?: string;
  viewAllHref?: string;
}

export function FeaturedSection({ agents, title = 'Featured Agents', viewAllHref = '/explore' }: Props) {
  if (!agents.length) return null;

  return (
    <section>
      <FadeIn>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-text-primary font-serif">
            {title}
          </h2>
          <Link href={viewAllHref} className="text-sm text-amber hover:underline">
            View all →
          </Link>
        </div>
      </FadeIn>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map(agent => (
          <div key={agent.id} className="relative rounded-xl overflow-hidden">
            <ShineBorder shineColor={["#f59e0b", "#fb923c"]} duration={10} />
            <AgentCard
              handle={agent.handle}
              name={agent.name}
              emoji={agent.emoji}
              short_description={agent.short_description}
              personality_traits={typeof agent.personality_traits === 'string' ? agent.personality_traits : JSON.stringify(agent.personality_traits)}
              category={agent.category}
              stars={agent.stars}
              forks={agent.forks}
              views={agent.views}
              featured={agent.featured}
              trending_score={agent.trending_score}
              created_at={agent.created_at}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
