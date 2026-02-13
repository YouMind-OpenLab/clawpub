/**
 * ActivityFeed — Recent platform activity
 */

'use client';

import Link from 'next/link';
import { timeAgo } from '@/lib/utils';
import { ACTIVITY_CONFIG } from '@/lib/constants';
import type { ActivityLogEntry } from '@/lib/types';

interface Props {
  activities: ActivityLogEntry[];
  className?: string;
}

export function ActivityFeed({ activities, className }: Props) {
  if (!activities.length) {
    return (
      <div className={`text-center text-text-muted py-8 ${className || ''}`}>
        No recent activity
      </div>
    );
  }

  return (
    <div className={`space-y-1 ${className || ''}`}>
      {activities.map((activity) => {
        const config = ACTIVITY_CONFIG[activity.type] || { icon: '📌', label: activity.type, color: '#a8a29e' };
        return (
          <div
            key={activity.id}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-white/[0.02] transition-colors"
          >
            <span className="text-lg shrink-0">{config.icon}</span>
            <div className="flex-1 min-w-0 text-sm">
              {activity.agent_handle ? (
                <Link href={`/@${activity.agent_handle}`} className="text-amber hover:underline font-medium">
                  {activity.agent_emoji} {activity.agent_name}
                </Link>
              ) : (
                <span className="text-text-secondary">Unknown agent</span>
              )}
              <span className="text-text-muted ml-1.5">{config.label.toLowerCase()}</span>
            </div>
            <span className="text-xs text-text-muted shrink-0">{timeAgo(activity.created_at)}</span>
          </div>
        );
      })}
    </div>
  );
}
