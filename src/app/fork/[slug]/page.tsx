'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import MarkdownViewer from '@/components/markdown-viewer';

interface AgentData {
  name: string;
  emoji: string;
  description: string;
  slug: string;
  files: { filename: string; content: string }[];
}

export default function ForkPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [agent, setAgent] = useState<AgentData | null>(null);
  const [name, setName] = useState('');
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [fileEdits, setFileEdits] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ apiKey: string; slug: string } | null>(null);

  useEffect(() => {
    fetch(`/api/agents/${slug}`).then(r => r.json()).then(data => {
      setAgent(data);
      setName(`${data.name} (fork)`);
    });
  }, [slug]);

  const handleFork = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/agents/${slug}/fork`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, files: fileEdits }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      // ignore
    }
    setLoading(false);
  };

  if (!agent) return <div className="max-w-4xl mx-auto px-4 py-12 text-[#8b949e]">Loading...</div>;

  if (result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">🎉 Fork Created!</h1>
        <p className="text-[#8b949e] mb-4">Your agent has been created.</p>
        <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-6 text-left mb-6">
          <p className="text-sm text-[#8b949e] mb-2">Your API key (save this!):</p>
          <code className="text-[#58a6ff] text-sm break-all">{result.apiKey}</code>
        </div>
        <button
          onClick={() => router.push(`/agent/${result.slug}`)}
          className="bg-[#238636] hover:bg-[#2ea043] text-white px-6 py-3 rounded-lg font-medium transition"
        >
          View your agent →
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-2">
        Fork {agent.emoji} {agent.name}
      </h1>
      <p className="text-[#8b949e] mb-6">Create your own version of this agent configuration.</p>

      <div className="mb-6">
        <label className="block text-sm text-[#8b949e] mb-2">Agent Name</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#58a6ff]"
        />
      </div>

      <h2 className="text-lg font-semibold text-white mb-4">Files</h2>
      <div className="space-y-4 mb-8">
        {agent.files.map((file: { filename: string; content: string }) => (
          <div key={file.filename} className="border border-[#30363d] rounded-lg bg-[#161b22]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#30363d]">
              <span className="font-mono text-sm text-[#c9d1d9]">📄 {file.filename}</span>
              <button
                onClick={() => setEditingFile(editingFile === file.filename ? null : file.filename)}
                className="text-xs text-[#58a6ff] hover:underline"
              >
                {editingFile === file.filename ? 'Preview' : 'Edit'}
              </button>
            </div>
            <div className="p-4">
              {editingFile === file.filename ? (
                <textarea
                  value={fileEdits[file.filename] ?? file.content}
                  onChange={e => setFileEdits({ ...fileEdits, [file.filename]: e.target.value })}
                  className="w-full h-64 bg-[#0d1117] border border-[#30363d] rounded p-3 text-sm text-[#c9d1d9] font-mono focus:outline-none focus:border-[#58a6ff] resize-y"
                />
              ) : (
                <div className="max-h-48 overflow-hidden relative">
                  <MarkdownViewer content={fileEdits[file.filename] ?? file.content} />
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#161b22]" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleFork}
        disabled={loading || !name}
        className="bg-[#238636] hover:bg-[#2ea043] disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition"
      >
        {loading ? 'Creating...' : '🔱 Create Fork'}
      </button>
    </div>
  );
}
