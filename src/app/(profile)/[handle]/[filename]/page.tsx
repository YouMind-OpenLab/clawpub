/**
 * /@{handle}/{filename} — Single file view
 */

import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getAgentByHandle, getAgentFile } from '@/lib/db';
import { ConfigViewer } from '@/components/files/config-viewer';
import { MarkdownViewer } from '@/components/files/markdown-viewer';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ handle: string; filename: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { handle, filename } = await params;
  const agent = await getAgentByHandle(handle);
  if (!agent) return { title: 'Not Found — ClawPub' };
  return {
    title: `${filename} — ${agent.name} — ClawPub`,
  };
}

export default async function FilePage({ params }: PageProps) {
  const { handle, filename } = await params;
  const decodedFilename = decodeURIComponent(filename);

  const agent = await getAgentByHandle(handle);
  if (!agent) notFound();

  const file = await getAgentFile(agent.id, decodedFilename);
  if (!file) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-text-muted">
        <Link href={`/${handle}`} className="hover:text-amber transition-colors">
          {agent.emoji} {agent.name}
        </Link>
        <span>/</span>
        <span className="text-text-primary">{decodedFilename}</span>
      </nav>

      {/* File header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">
          {decodedFilename}
        </h1>
        {file.platform && (
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-dim text-amber border border-amber/20">
            {file.platform} soul
          </span>
        )}
      </div>

      {/* Content */}
      <ConfigViewer filename={decodedFilename} content={file.content} />

      {/* Rendered markdown */}
      {decodedFilename.endsWith('.md') && (
        <div className="warm-card p-6">
          <h3 className="text-sm font-medium text-text-muted mb-4 uppercase tracking-wider">Rendered</h3>
          <MarkdownViewer content={file.content} />
        </div>
      )}
    </div>
  );
}
