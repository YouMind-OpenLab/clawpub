'use client';

/**
 * ShareDialog — Agent sharing and embedding dialog
 * 
 * Provides multiple sharing options: copy link, social media share buttons,
 * embed code generation, markdown badge, and QR code display.
 */

import { useState, useCallback, useEffect, useRef, useMemo } from 'react';

// ============================================================================
// Types
// ============================================================================

interface ShareableAgent {
  slug: string;
  name: string;
  emoji: string;
  description: string;
  stars: number;
  category: string;
}

interface ShareDialogProps {
  agent: ShareableAgent;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

type ShareTab = 'link' | 'social' | 'embed' | 'badge';

// ============================================================================
// Constants
// ============================================================================

const SOCIAL_PLATFORMS = [
  {
    name: 'Twitter / X',
    icon: '𝕏',
    color: '#000000',
    getUrl: (url: string, text: string) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  },
  {
    name: 'Reddit',
    icon: '🟠',
    color: '#FF4500',
    getUrl: (url: string, text: string) =>
      `https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`,
  },
  {
    name: 'LinkedIn',
    icon: '🔗',
    color: '#0A66C2',
    getUrl: (url: string, text: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    name: 'Hacker News',
    icon: '🟧',
    color: '#FF6600',
    getUrl: (url: string, text: string) =>
      `https://news.ycombinator.com/submitlink?u=${encodeURIComponent(url)}&t=${encodeURIComponent(text)}`,
  },
  {
    name: 'Telegram',
    icon: '✈️',
    color: '#0088CC',
    getUrl: (url: string, text: string) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
  },
  {
    name: 'Email',
    icon: '📧',
    color: '#666666',
    getUrl: (url: string, text: string) =>
      `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(`Check out this agent: ${url}`)}`,
  },
];

// ============================================================================
// Sub-components
// ============================================================================

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        copied
          ? 'bg-emerald text-black'
          : 'bg-emerald/10 text-emerald hover:bg-emerald/20'
      }`}
    >
      {copied ? '✓ Copied!' : label}
    </button>
  );
}

function LinkShareTab({ agent, url }: { agent: ShareableAgent; url: string }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Direct Link</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={url}
            readOnly
            className="flex-1 px-3 py-2 rounded-lg bg-bg-elevated border border-border text-sm text-text-primary font-mono"
            onClick={(e) => (e.target as HTMLInputElement).select()}
          />
          <CopyButton text={url} label="Copy" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-text-muted mb-1.5">Short Description</label>
        <div className="p-3 rounded-lg bg-bg-elevated border border-border">
          <p className="text-sm text-text-secondary">
            {agent.emoji} <strong>{agent.name}</strong> — {agent.description}
          </p>
          <p className="text-xs text-text-muted mt-1">
            ⭐ {agent.stars} stars · {agent.category}
          </p>
        </div>
      </div>

      {/* Preview card mockup */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Link Preview</label>
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-emerald/20 to-purple-500/20 flex items-center justify-center">
            <span className="text-5xl">{agent.emoji}</span>
          </div>
          <div className="p-3 bg-bg-card">
            <p className="text-xs text-text-muted">agentdot.md</p>
            <p className="text-sm font-medium text-text-primary mt-0.5">{agent.name}</p>
            <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{agent.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SocialShareTab({ agent, url }: { agent: ShareableAgent; url: string }) {
  const shareText = `Check out ${agent.emoji} ${agent.name} on agentdot.md — ${agent.description}`;

  return (
    <div className="space-y-4">
      <p className="text-xs text-text-muted">Share this agent on social media:</p>

      <div className="grid grid-cols-2 gap-2">
        {SOCIAL_PLATFORMS.map(platform => (
          <a
            key={platform.name}
            href={platform.getUrl(url, shareText)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 p-3 rounded-xl border border-border bg-bg-card hover:border-border-hover hover:shadow-sm transition-all group"
          >
            <span className="text-xl">{platform.icon}</span>
            <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
              {platform.name}
            </span>
          </a>
        ))}
      </div>

      {/* Custom message */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Custom Share Text</label>
        <textarea
          defaultValue={shareText}
          rows={3}
          className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-emerald/30"
        />
        <CopyButton text={shareText} label="Copy Text" />
      </div>
    </div>
  );
}

function EmbedTab({ agent, url }: { agent: ShareableAgent; url: string }) {
  const [embedSize, setEmbedSize] = useState<'sm' | 'md' | 'lg'>('md');

  const sizes = {
    sm: { width: 280, height: 120 },
    md: { width: 400, height: 180 },
    lg: { width: 560, height: 240 },
  };

  const iframeCode = `<iframe src="${url}/embed" width="${sizes[embedSize].width}" height="${sizes[embedSize].height}" frameborder="0" style="border-radius: 12px; border: 1px solid #2a2a4a;"></iframe>`;

  const htmlCardCode = `<a href="${url}" target="_blank" rel="noopener noreferrer" style="display:inline-block;max-width:${sizes[embedSize].width}px;padding:16px 20px;background:#1a1a2e;border:1px solid #2a2a4a;border-radius:12px;color:#e5e5e5;text-decoration:none;font-family:system-ui,-apple-system,sans-serif;">
  <div style="display:flex;align-items:center;gap:12px;">
    <span style="font-size:2em;">${agent.emoji}</span>
    <div>
      <div style="font-weight:700;font-size:1.1em;">${agent.name}</div>
      <div style="color:#a0a0a0;font-size:0.85em;margin-top:2px;">${agent.description.slice(0, 80)}${agent.description.length > 80 ? '...' : ''}</div>
    </div>
  </div>
  <div style="margin-top:12px;display:flex;align-items:center;gap:12px;font-size:0.8em;color:#a0a0a0;">
    <span>⭐ ${agent.stars}</span>
    <span>${agent.category}</span>
    <span style="color:#10b981;margin-left:auto;">agentdot.md →</span>
  </div>
</a>`;

  return (
    <div className="space-y-4">
      {/* Size selector */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Size</label>
        <div className="flex gap-1">
          {(['sm', 'md', 'lg'] as const).map(size => (
            <button
              key={size}
              onClick={() => setEmbedSize(size)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                embedSize === size
                  ? 'bg-emerald/10 text-emerald border border-emerald/30'
                  : 'bg-bg-elevated text-text-muted border border-transparent'
              }`}
            >
              {size.toUpperCase()} ({sizes[size].width}×{sizes[size].height})
            </button>
          ))}
        </div>
      </div>

      {/* iframe embed */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Iframe Embed</label>
        <div className="relative">
          <pre className="p-3 rounded-lg bg-bg-elevated border border-border text-xs text-text-secondary font-mono overflow-x-auto whitespace-pre-wrap break-all">
            {iframeCode}
          </pre>
          <div className="mt-2">
            <CopyButton text={iframeCode} label="Copy Iframe" />
          </div>
        </div>
      </div>

      {/* HTML card embed */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">HTML Card</label>
        <div className="relative">
          <pre className="p-3 rounded-lg bg-bg-elevated border border-border text-xs text-text-secondary font-mono overflow-x-auto max-h-32 whitespace-pre-wrap break-all">
            {htmlCardCode}
          </pre>
          <div className="mt-2">
            <CopyButton text={htmlCardCode} label="Copy HTML" />
          </div>
        </div>
      </div>

      {/* Preview */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Preview</label>
        <div
          className="inline-block p-4 rounded-xl border border-border bg-bg-card"
          style={{ maxWidth: sizes[embedSize].width }}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl">{agent.emoji}</span>
            <div>
              <p className="text-sm font-bold text-text-primary">{agent.name}</p>
              <p className="text-xs text-text-muted mt-0.5 line-clamp-2">{agent.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-3 text-xs text-text-muted">
            <span>⭐ {agent.stars}</span>
            <span>{agent.category}</span>
            <span className="ml-auto text-emerald">agentdot.md →</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BadgeTab({ agent, url }: { agent: ShareableAgent; url: string }) {
  const markdownBadge = `[![${agent.name} on agentdot.md](https://img.shields.io/badge/agentdot.md-${encodeURIComponent(agent.name)}-10b981?labelColor=1a1a2e)](${url})`;

  const htmlBadge = `<a href="${url}"><img src="https://img.shields.io/badge/agentdot.md-${encodeURIComponent(agent.name)}-10b981?labelColor=1a1a2e" alt="${agent.name} on agentdot.md" /></a>`;

  const asciiCard = `┌─────────────────────────────────┐
│ ${agent.emoji} ${agent.name.padEnd(29)}│
│ ${agent.description.slice(0, 30).padEnd(31)}│
│ ⭐ ${String(agent.stars).padEnd(5)} 📦 ${agent.category.padEnd(19)}│
│ ${url.padEnd(31)}│
└─────────────────────────────────┘`;

  return (
    <div className="space-y-5">
      {/* Markdown badge */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">Markdown Badge (for README.md)</label>
        <pre className="p-3 rounded-lg bg-bg-elevated border border-border text-xs text-text-secondary font-mono overflow-x-auto whitespace-pre-wrap break-all">
          {markdownBadge}
        </pre>
        <div className="mt-2 flex items-center gap-3">
          <CopyButton text={markdownBadge} label="Copy Markdown" />
          {/* Badge preview */}
          <div className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px]">
            <span className="bg-[#1a1a2e] text-white px-1.5 py-0.5 rounded-l text-[10px]">agentdot.md</span>
            <span className="bg-emerald text-black px-1.5 py-0.5 rounded-r text-[10px]">{agent.name}</span>
          </div>
        </div>
      </div>

      {/* HTML badge */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">HTML Badge</label>
        <pre className="p-3 rounded-lg bg-bg-elevated border border-border text-xs text-text-secondary font-mono overflow-x-auto whitespace-pre-wrap break-all">
          {htmlBadge}
        </pre>
        <div className="mt-2">
          <CopyButton text={htmlBadge} label="Copy HTML" />
        </div>
      </div>

      {/* ASCII card */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">ASCII Art Card</label>
        <pre className="p-3 rounded-lg bg-bg-elevated border border-border text-xs text-text-secondary font-mono overflow-x-auto">
          {asciiCard}
        </pre>
        <div className="mt-2">
          <CopyButton text={asciiCard} label="Copy ASCII" />
        </div>
      </div>

      {/* JSON-LD structured data */}
      <div>
        <label className="block text-xs text-text-muted mb-1.5">JSON-LD (for SEO)</label>
        <pre className="p-3 rounded-lg bg-bg-elevated border border-border text-xs text-text-secondary font-mono overflow-x-auto whitespace-pre-wrap">
{`<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "${agent.name}",
  "description": "${agent.description}",
  "applicationCategory": "AI Agent Configuration",
  "url": "${url}",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingCount": ${agent.stars}
  }
}
</script>`}
        </pre>
      </div>
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function ShareDialog({ agent, isOpen, onClose, className = '' }: ShareDialogProps) {
  const [activeTab, setActiveTab] = useState<ShareTab>('link');
  const dialogRef = useRef<HTMLDivElement>(null);

  const url = `https://agentdot.md/agent/${agent.slug}`;

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Close on backdrop click
  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  }, [onClose]);

  if (!isOpen) return null;

  const tabs: { key: ShareTab; label: string; icon: string }[] = [
    { key: 'link', label: 'Link', icon: '🔗' },
    { key: 'social', label: 'Social', icon: '📱' },
    { key: 'embed', label: 'Embed', icon: '📋' },
    { key: 'badge', label: 'Badge', icon: '🏷️' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        className={`w-full max-w-lg max-h-[85vh] rounded-2xl border border-border bg-bg-card shadow-2xl overflow-hidden flex flex-col ${className}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-lg">{agent.emoji}</span>
            <div>
              <h2 className="text-sm font-bold text-text-primary">Share {agent.name}</h2>
              <p className="text-[11px] text-text-muted">Choose how to share this agent</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-0.5 px-5 pt-3">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-bg-elevated text-text-primary'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 bg-bg-elevated/30">
          {activeTab === 'link' && <LinkShareTab agent={agent} url={url} />}
          {activeTab === 'social' && <SocialShareTab agent={agent} url={url} />}
          {activeTab === 'embed' && <EmbedTab agent={agent} url={url} />}
          {activeTab === 'badge' && <BadgeTab agent={agent} url={url} />}
        </div>
      </div>
    </div>
  );
}
