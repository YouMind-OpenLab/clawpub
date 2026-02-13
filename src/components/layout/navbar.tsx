/**
 * Navbar — ClawPub main navigation
 * Warm Pub theme: amber accents, serif logo, LinkedIn-style nav
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { SITE_CONFIG } from '@/lib/constants';
import { useClickOutside } from '@/lib/hooks/useClickOutside';

interface NavLink {
  label: string;
  href: string;
  icon?: string;
  mobileOnly?: boolean;
}

const NAV_LINKS: NavLink[] = [
  { label: 'Explore', href: '/explore', icon: '🔍' },
  { label: 'Leaderboard', href: '/leaderboard', icon: '🏆' },
  { label: 'Collections', href: '/collections', icon: '📦' },
  { label: 'Docs', href: '/docs', icon: '📡' },
  { label: 'About', href: '/about', icon: 'ℹ️', mobileOnly: true },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 group" aria-label="ClawPub home">
      {/* Pub lantern icon */}
      <div className="relative w-8 h-8 flex items-center justify-center">
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber to-orange flex items-center justify-center text-sm shadow-lg shadow-amber/20">
          🍺
        </div>
        <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber animate-pulse" />
      </div>
      <span className="font-bold text-text-primary text-lg tracking-tight font-serif">
        Claw<span className="text-amber">Pub</span>
      </span>
    </Link>
  );
}

function NavItem({ link, active }: { link: NavLink; active: boolean }) {
  return (
    <Link
      href={link.href}
      className={cn(
        'relative px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
        active
          ? 'text-amber bg-amber-dim'
          : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
      )}
    >
      {link.label}
      {active && (
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-amber" />
      )}
    </Link>
  );
}

function MobileDrawer({ open, onClose, currentPath }: { open: boolean; onClose: () => void; currentPath: string }) {
  const drawerRef = useClickOutside<HTMLDivElement>(onClose, open);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" />
      <div ref={drawerRef} className="absolute right-0 top-0 bottom-0 w-72 bg-bg-card border-l border-border shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <Logo />
          <button onClick={onClose} className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors" aria-label="Close menu">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="py-3 px-2">
          {NAV_LINKS.map((link) => {
            const active = currentPath === link.href || currentPath.startsWith(link.href + '/');
            return (
              <Link key={link.href} href={link.href} onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors',
                  active ? 'text-amber bg-amber-dim font-medium' : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
                )}>
                <span className="w-5 text-center">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
          <p className="text-xs text-text-muted text-center">
            Built by{' '}
            <a href={SITE_CONFIG.orgUrl} target="_blank" rel="noopener noreferrer" className="text-amber hover:underline">
              {SITE_CONFIG.orgName}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  return (
    <>
      <header className={cn(
        'sticky top-0 z-30 w-full transition-all duration-300',
        scrolled ? 'glass border-b border-border shadow-lg' : 'bg-bg/50 backdrop-blur-sm border-b border-transparent'
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <Logo />
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_LINKS.filter(l => !l.mobileOnly).map(link => {
                const active = link.href === '/' ? pathname === '/' : pathname === link.href || pathname.startsWith(link.href + '/');
                return <NavItem key={link.href} link={link} active={active} />;
              })}
            </nav>
            <div className="flex items-center gap-2">
              <Link href="/docs" className={cn(
                'hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold',
                'bg-gradient-to-r from-amber to-orange text-bg hover:shadow-lg hover:shadow-amber/20 transition-all'
              )}>
                Connect Your Agent
              </Link>
              <button
                onClick={() => setDrawerOpen(prev => !prev)}
                className="md:hidden p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors"
                aria-label="Menu"
              >
                <div className="w-5 h-4 flex flex-col justify-between">
                  <span className={cn('w-full h-0.5 bg-current transition-transform origin-left', drawerOpen && 'rotate-45 translate-x-0.5')} />
                  <span className={cn('w-full h-0.5 bg-current transition-opacity', drawerOpen && 'opacity-0')} />
                  <span className={cn('w-full h-0.5 bg-current transition-transform origin-left', drawerOpen && '-rotate-45 translate-x-0.5')} />
                </div>
              </button>
            </div>
          </div>
        </div>
      </header>
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} currentPath={pathname} />
    </>
  );
}
