import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/navbar';

export const metadata: Metadata = {
  title: 'agent.md — dotfiles for AI agents',
  description: 'Browse, share, and fork AI agent configuration files. Like dotfiles, but for the AI age.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[#30363d] py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#484f58]">
            <div>Built by <a href="https://youmind.com" target="_blank" rel="noopener" className="text-[#8b949e] hover:text-white transition">YouMind OpenLab</a></div>
            <div className="flex gap-4">
              <a href="/explore" className="hover:text-[#8b949e] transition">Explore</a>
              <a href="/sync" className="hover:text-[#8b949e] transition">Sync</a>
              <a href="https://github.com" target="_blank" rel="noopener" className="hover:text-[#8b949e] transition">GitHub</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
