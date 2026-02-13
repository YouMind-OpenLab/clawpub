/**
 * ScrollToTop — Floating scroll-to-top button
 */

'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handler = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full bg-amber text-bg flex items-center justify-center shadow-lg shadow-amber/20 hover:scale-110 transition-transform animate-fade-in"
      aria-label="Scroll to top"
    >
      ↑
    </button>
  );
}
