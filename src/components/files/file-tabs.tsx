/**
 * FileTabs — Tab switcher for agent config files
 */

'use client';

import { cn } from '@/lib/utils';
import type { AgentFile } from '@/lib/types';

interface Props {
  files: AgentFile[];
  activeFile: string;
  onSelect: (filename: string) => void;
}

const FILE_ICONS: Record<string, string> = {
  'SOUL.md': '🧬',
  'AGENTS.md': '📋',
  'TOOLS.md': '🔧',
  'STYLE.md': '🎨',
  'RULES.md': '📏',
  'SYSTEM.md': '⚙️',
  'MEMORY.md': '🧠',
  'USER.md': '👤',
};

export function FileTabs({ files, activeFile, onSelect }: Props) {
  return (
    <div className="flex flex-wrap gap-1 p-1 bg-bg-elevated rounded-lg border border-border">
      {files.map(file => {
        const active = file.filename === activeFile;
        const icon = FILE_ICONS[file.filename] || '📄';
        return (
          <button
            key={file.filename}
            onClick={() => onSelect(file.filename)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-all',
              active
                ? 'bg-amber/15 text-amber font-medium border border-amber/20'
                : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
            )}
          >
            <span className="text-xs">{icon}</span>
            <span>{file.filename}</span>
          </button>
        );
      })}
    </div>
  );
}
