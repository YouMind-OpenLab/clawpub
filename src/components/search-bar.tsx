'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SearchBar({ defaultValue = '', className = '' }: { defaultValue?: string; className?: string }) {
  const [query, setQuery] = useState(defaultValue);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/explore?q=${encodeURIComponent(query)}`);
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search agents, tags, or file contents..."
          className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-4 py-3 text-[#c9d1d9] placeholder-[#484f58] focus:outline-none focus:border-[#58a6ff] transition text-sm"
        />
        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#484f58] hover:text-[#c9d1d9]">
          🔍
        </button>
      </div>
    </form>
  );
}
