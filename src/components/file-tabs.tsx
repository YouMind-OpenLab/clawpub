'use client';
import { useState } from 'react';
import MarkdownViewer from './markdown-viewer';

interface FileData {
  filename: string;
  content: string;
  updated_at: string;
}

export default function FileTabs({ files }: { files: FileData[] }) {
  const [active, setActive] = useState(0);
  if (!files.length) return <p className="text-[#8b949e]">No files yet.</p>;

  return (
    <div>
      <div className="flex border-b border-[#30363d] overflow-x-auto">
        {files.map((file, i) => (
          <button
            key={file.filename}
            onClick={() => setActive(i)}
            className={`px-4 py-2 text-sm font-mono whitespace-nowrap transition border-b-2 ${
              i === active
                ? 'text-white border-[#58a6ff] bg-[#161b22]'
                : 'text-[#8b949e] border-transparent hover:text-[#c9d1d9] hover:border-[#30363d]'
            }`}
          >
            📄 {file.filename}
          </button>
        ))}
      </div>
      <div className="mt-4 bg-[#0d1117] border border-[#30363d] rounded-lg p-6 overflow-auto">
        <MarkdownViewer content={files[active].content} />
      </div>
    </div>
  );
}
