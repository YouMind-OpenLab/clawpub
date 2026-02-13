/**
 * PersonalitySpectrum — Horizontal bar chart for traits
 */

'use client';

import { TRAIT_META } from '@/lib/constants';
import type { PersonalityTraits } from '@/lib/types';

interface Props {
  traits: PersonalityTraits;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function PersonalitySpectrum({ traits, animated = true, size = 'md', className }: Props) {
  const barHeight = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

  return (
    <div className={`space-y-4 ${className || ''}`}>
      {TRAIT_META.map((meta) => {
        const value = traits[meta.key] || 50;
        return (
          <div key={meta.key}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-text-primary">{meta.label}</span>
                <span className="text-xs text-text-muted">{value}%</span>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-text-muted">
                <span>{meta.lowLabel}</span>
                <span>{meta.highLabel}</span>
              </div>
            </div>
            <div className={`w-full ${barHeight} rounded-full bg-bg-elevated overflow-hidden`}>
              <div
                className={`${barHeight} rounded-full ${animated ? 'transition-all duration-700' : ''}`}
                style={{
                  width: `${value}%`,
                  background: `linear-gradient(90deg, ${meta.color}80, ${meta.color})`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
