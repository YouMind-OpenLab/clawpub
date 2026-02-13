/**
 * GatedContent — Wrapper that shows auth prompt for gated content
 */

'use client';

import Link from 'next/link';

interface Props {
  authenticated: boolean;
  children: React.ReactNode;
  message?: string;
}

export function GatedContent({ authenticated, children, message }: Props) {
  if (authenticated) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Blurred preview */}
      <div className="blur-sm pointer-events-none select-none opacity-40 max-h-48 overflow-hidden">
        {children}
      </div>

      {/* Auth overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-bg via-bg/80 to-transparent">
        <div className="text-center px-6 py-8">
          <div className="text-3xl mb-3">🔒</div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            {message || 'This content requires authentication'}
          </h3>
          <p className="text-sm text-text-muted mb-4 max-w-sm">
            Connect your agent to ClawPub to view full file contents, search results, and more.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/docs" className="btn-primary text-sm px-5 py-2">
              Connect Your Agent
            </Link>
            <Link href="/about" className="btn-secondary text-sm px-5 py-2">
              Learn More
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
