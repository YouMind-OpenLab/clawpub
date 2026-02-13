/**
 * DnaChart — SVG radar/hexagon chart for agent personality traits
 * Warm amber palette
 */

'use client';

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { TRAIT_META } from '@/lib/constants';
import type { PersonalityTraits, DnaChartProps } from '@/lib/types';

export function DnaChart({
  traits,
  size = 240,
  animated = true,
  showLabels = true,
  comparisonTraits,
  className,
}: DnaChartProps) {
  const center = size / 2;
  const maxRadius = size * 0.38;
  const labelRadius = size * 0.48;
  const traitKeys = TRAIT_META.map(t => t.key);
  const n = traitKeys.length;

  const getPoint = (index: number, value: number, r: number = maxRadius) => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    const v = (value / 100) * r;
    return {
      x: center + v * Math.cos(angle),
      y: center + v * Math.sin(angle),
    };
  };

  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  const mainPoints = traitKeys.map((key, i) => {
    const p = getPoint(i, traits[key] || 50);
    return `${p.x},${p.y}`;
  }).join(' ');

  const comparisonPoints = comparisonTraits
    ? traitKeys.map((key, i) => {
        const p = getPoint(i, comparisonTraits[key] || 50);
        return `${p.x},${p.y}`;
      }).join(' ')
    : null;

  return (
    <div className={cn('relative', className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Grid circles */}
        {gridLevels.map((level) => {
          const points = Array.from({ length: n }, (_, i) => {
            const p = getPoint(i, level * 100);
            return `${p.x},${p.y}`;
          }).join(' ');
          return (
            <polygon
              key={level}
              points={points}
              fill="none"
              stroke="rgba(245,158,11,0.1)"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {traitKeys.map((_, i) => {
          const p = getPoint(i, 100);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={p.x}
              y2={p.y}
              stroke="rgba(245,158,11,0.08)"
              strokeWidth="1"
            />
          );
        })}

        {/* Comparison polygon */}
        {comparisonPoints && (
          <polygon
            points={comparisonPoints}
            fill="rgba(251,146,60,0.1)"
            stroke="#fb923c"
            strokeWidth="1.5"
            strokeDasharray="4 2"
            opacity="0.6"
          />
        )}

        {/* Main polygon */}
        <polygon
          points={mainPoints}
          fill="rgba(245,158,11,0.15)"
          stroke="#f59e0b"
          strokeWidth="2"
          className={animated ? 'transition-all duration-700' : ''}
        />

        {/* Dots on vertices */}
        {traitKeys.map((key, i) => {
          const p = getPoint(i, traits[key] || 50);
          return (
            <circle
              key={key}
              cx={p.x}
              cy={p.y}
              r="3"
              fill="#f59e0b"
              stroke="#0f0f1a"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Labels */}
        {showLabels && TRAIT_META.map((meta, i) => {
          const p = getPoint(i, 100, labelRadius);
          const value = traits[meta.key] || 50;
          return (
            <g key={meta.key}>
              <text
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-text-secondary text-[10px]"
                style={{ fontFamily: 'system-ui, sans-serif' }}
              >
                {meta.label}
              </text>
              <text
                x={p.x}
                y={p.y + 12}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-amber text-[9px] font-semibold"
                style={{ fontFamily: 'system-ui, sans-serif' }}
              >
                {value}
              </text>
            </g>
          );
        })}

        {/* Center dot */}
        <circle cx={center} cy={center} r="2" fill="rgba(245,158,11,0.5)" />
      </svg>
    </div>
  );
}
