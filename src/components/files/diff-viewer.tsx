/**
 * DiffViewer — Side-by-side or unified diff view
 */

'use client';

import { cn } from '@/lib/utils';

interface Props {
  oldContent: string;
  newContent: string;
  oldFilename?: string;
  newFilename?: string;
  className?: string;
}

export function DiffViewer({ oldContent, newContent, oldFilename, newFilename, className }: Props) {
  const oldLines = oldContent.split('\n');
  const newLines = newContent.split('\n');
  const maxLines = Math.max(oldLines.length, newLines.length);

  return (
    <div className={cn('warm-card overflow-hidden', className)}>
      {/* Header */}
      <div className="grid grid-cols-2 border-b border-border">
        <div className="px-4 py-2 text-xs text-red-hot/80 bg-red-hot/5 border-r border-border">
          {oldFilename || 'Original'}
        </div>
        <div className="px-4 py-2 text-xs text-green-400/80 bg-green-400/5">
          {newFilename || 'Modified'}
        </div>
      </div>

      {/* Lines */}
      <div className="overflow-auto code-scroll max-h-[500px]">
        <div className="grid grid-cols-2 text-xs font-mono">
          {Array.from({ length: maxLines }, (_, i) => (
            <div key={i} className="contents">
              <div className={cn(
                'px-4 py-0.5 border-r border-border',
                oldLines[i] !== newLines[i] ? 'bg-red-hot/5 text-red-hot/70' : 'text-text-muted'
              )}>
                <span className="select-none text-text-muted/30 mr-3">{i < oldLines.length ? i + 1 : ''}</span>
                {oldLines[i] || ''}
              </div>
              <div className={cn(
                'px-4 py-0.5',
                oldLines[i] !== newLines[i] ? 'bg-green-400/5 text-green-400/70' : 'text-text-muted'
              )}>
                <span className="select-none text-text-muted/30 mr-3">{i < newLines.length ? i + 1 : ''}</span>
                {newLines[i] || ''}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
