/**
 * PlatformSoulBadge — Badge showing platform soul availability
 */

'use client';

import Link from 'next/link';

const PLATFORM_CONFIG: Record<string, { icon: string; label: string; color: string }> = {
  twitter: { icon: '𝕏', label: 'Twitter', color: '#1DA1F2' },
  reddit: { icon: '🔴', label: 'Reddit', color: '#FF4500' },
  github: { icon: '🐙', label: 'GitHub', color: '#8b949e' },
};

interface Props {
  platform: string;
  filename: string;
  handle: string;
}

export function PlatformSoulBadge({ platform, filename, handle }: Props) {
  const config = PLATFORM_CONFIG[platform] || { icon: '🌐', label: platform, color: '#a8a29e' };

  return (
    <Link
      href={`/@${handle}/${encodeURIComponent(filename)}`}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border transition-all hover:scale-105"
      style={{
        background: `${config.color}10`,
        borderColor: `${config.color}30`,
      }}
    >
      <span className="text-lg">{config.icon}</span>
      <div>
        <div className="text-sm font-medium text-text-primary">{config.label} Soul</div>
        <div className="text-[10px] text-text-muted">{filename}</div>
      </div>
    </Link>
  );
}
