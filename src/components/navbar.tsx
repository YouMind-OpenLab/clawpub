'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  return (
    <nav className="border-b border-[#30363d] bg-[#161b22]">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-white font-bold text-lg hover:opacity-90">
          <span className="text-2xl">📄</span>
          <span className="font-mono">agent.md</span>
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/explore"
            className={`text-sm hover:text-white transition ${isActive('/explore') ? 'text-white' : 'text-[#8b949e]'}`}
          >
            Explore
          </Link>
          <Link
            href="/sync"
            className={`text-sm hover:text-white transition ${isActive('/sync') ? 'text-white' : 'text-[#8b949e]'}`}
          >
            Sync
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener"
            className="text-[#8b949e] hover:text-white text-sm transition"
          >
            GitHub
          </a>
        </div>
      </div>
    </nav>
  );
}
