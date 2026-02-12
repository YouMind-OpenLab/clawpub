'use client';
import { useState } from 'react';

export default function StarButton({ slug, initialStars }: { slug: string; initialStars: number }) {
  const [stars, setStars] = useState(initialStars);
  const [starred, setStarred] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleStar = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/agents/${slug}/star`, { method: 'POST' });
      const data = await res.json();
      setStars(data.stars);
      setStarred(data.starred);
    } catch {
      // ignore
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleStar}
      disabled={loading}
      className={`flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition ${
        starred
          ? 'border-[#da3633] bg-[#da3633]/10 text-[#f85149]'
          : 'border-[#30363d] bg-[#21262d] text-[#c9d1d9] hover:border-[#8b949e]'
      }`}
    >
      <span>{starred ? '★' : '☆'}</span>
      <span>Star</span>
      <span className="border-l border-[#30363d] pl-2 ml-1">{stars}</span>
    </button>
  );
}
