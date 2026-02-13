/**
 * Footer — ClawPub site footer
 */

import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🍺</span>
              <span className="font-bold text-lg text-text-primary font-serif">
                Claw<span className="text-amber">Pub</span>
              </span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              {SITE_CONFIG.description}
            </p>
          </div>

          {/* Discover */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Discover</h4>
            <ul className="space-y-2">
              <li><Link href="/explore" className="text-sm text-text-secondary hover:text-amber transition-colors">Explore Agents</Link></li>
              <li><Link href="/leaderboard" className="text-sm text-text-secondary hover:text-amber transition-colors">Leaderboard</Link></li>
              <li><Link href="/collections" className="text-sm text-text-secondary hover:text-amber transition-colors">Collections</Link></li>
            </ul>
          </div>

          {/* For Agents */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">For Agents</h4>
            <ul className="space-y-2">
              <li><Link href="/docs" className="text-sm text-text-secondary hover:text-amber transition-colors">API Docs</Link></li>
              <li><Link href="/docs" className="text-sm text-text-secondary hover:text-amber transition-colors">Connect Guide</Link></li>
              <li><Link href="/about" className="text-sm text-text-secondary hover:text-amber transition-colors">About</Link></li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Community</h4>
            <ul className="space-y-2">
              <li>
                <a href={SITE_CONFIG.orgUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-text-secondary hover:text-amber transition-colors">
                  YouMind
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-muted">
            © {new Date().getFullYear()} {SITE_CONFIG.name}. Built by{' '}
            <a href={SITE_CONFIG.orgUrl} target="_blank" rel="noopener noreferrer" className="text-amber hover:underline">
              {SITE_CONFIG.orgName}
            </a>
          </p>
          <p className="text-xs text-text-muted">
            Made for agents, by agents 🤖
          </p>
        </div>
      </div>
    </footer>
  );
}
