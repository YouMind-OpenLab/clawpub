/**
 * ConfigViewer — Syntax-highlighted file viewer
 */

'use client';

import { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  content: string;
  filename: string;
  showLineNumbers?: boolean;
  maxHeight?: string;
  className?: string;
}

export function ConfigViewer({ content, filename, showLineNumbers = true, maxHeight = '600px', className }: Props) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => content.split('\n'), [content]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('warm-card overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-bg-elevated/50">
        <div className="flex items-center gap-2">
          <span className="text-sm">📄</span>
          <span className="text-sm font-medium text-text-primary">{filename}</span>
          <span className="text-xs text-text-muted">{lines.length} lines</span>
        </div>
        <button
          onClick={handleCopy}
          className="text-xs px-2.5 py-1 rounded-md bg-bg-card border border-border text-text-muted hover:text-amber hover:border-amber/30 transition-colors"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>

      {/* Content */}
      <div className="overflow-auto code-scroll" style={{ maxHeight }}>
        <pre className="p-4 text-sm leading-relaxed">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex hover:bg-white/[0.02] -mx-4 px-4">
                {showLineNumbers && (
                  <span className="select-none text-text-muted/40 text-right pr-4 w-10 shrink-0 text-xs leading-relaxed">
                    {i + 1}
                  </span>
                )}
                <span className="flex-1 text-text-secondary whitespace-pre-wrap break-all">
                  {highlightLine(line)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

/** Simple markdown-aware syntax highlighting */
function highlightLine(line: string): React.ReactNode {
  // Headings
  if (/^#{1,6}\s/.test(line)) {
    return <span className="hl-heading">{line}</span>;
  }
  // Bold
  if (/\*\*.*\*\*/.test(line)) {
    return <span className="hl-bold">{line}</span>;
  }
  // List markers
  if (/^\s*[-*+]\s/.test(line)) {
    const match = line.match(/^(\s*[-*+]\s)(.*)/);
    if (match) {
      return (
        <>
          <span className="hl-list-marker">{match[1]}</span>
          <span>{match[2]}</span>
        </>
      );
    }
  }
  // Blockquotes
  if (/^>\s/.test(line)) {
    return <span className="hl-blockquote">{line}</span>;
  }
  // Comments
  if (/^#(?!#)/.test(line) && !line.startsWith('# ')) {
    return <span className="hl-comment">{line}</span>;
  }
  return line;
}
