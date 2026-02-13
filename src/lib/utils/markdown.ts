/**
 * markdown.ts — Lightweight markdown parser and renderer utilities
 * 
 * Provides a simple markdown-to-HTML converter without external dependencies.
 * Supports common markdown syntax used in agent config files:
 * headers, bold, italic, code blocks, inline code, links, lists,
 * blockquotes, horizontal rules, and tables.
 */

// ============================================================================
// Types
// ============================================================================

export interface MarkdownToken {
  type: TokenType;
  content: string;
  level?: number;           // For headers (1-6)
  language?: string;        // For code blocks
  children?: MarkdownToken[];
  href?: string;            // For links
  alt?: string;             // For images
  ordered?: boolean;        // For lists
  rows?: string[][];        // For tables
  alignment?: ('left' | 'center' | 'right' | null)[];  // For tables
}

export type TokenType =
  | 'heading'
  | 'paragraph'
  | 'code_block'
  | 'inline_code'
  | 'bold'
  | 'italic'
  | 'bold_italic'
  | 'link'
  | 'image'
  | 'list'
  | 'list_item'
  | 'blockquote'
  | 'horizontal_rule'
  | 'table'
  | 'text'
  | 'line_break'
  | 'html';

export interface RenderOptions {
  sanitize?: boolean;
  linkTarget?: '_blank' | '_self';
  codeClassName?: string;
  headingPrefix?: string;
  maxDepth?: number;
}

// ============================================================================
// Tokenizer
// ============================================================================

/**
 * Tokenize a markdown string into an array of tokens.
 */
export function tokenize(markdown: string): MarkdownToken[] {
  const lines = markdown.split('\n');
  const tokens: MarkdownToken[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Empty line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|_{3,}|\*{3,})\s*$/.test(line)) {
      tokens.push({ type: 'horizontal_rule', content: '' });
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      tokens.push({
        type: 'heading',
        level: headingMatch[1].length,
        content: headingMatch[2],
      });
      i++;
      continue;
    }

    // Code block (fenced)
    if (line.startsWith('```')) {
      const language = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      tokens.push({
        type: 'code_block',
        content: codeLines.join('\n'),
        language: language || undefined,
      });
      i++; // Skip closing ```
      continue;
    }

    // Blockquote
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i].startsWith('>') || (lines[i].trim() !== '' && quoteLines.length > 0))) {
        if (lines[i].startsWith('>')) {
          quoteLines.push(lines[i].replace(/^>\s?/, ''));
        } else {
          quoteLines.push(lines[i]);
        }
        i++;
      }
      tokens.push({
        type: 'blockquote',
        content: quoteLines.join('\n'),
      });
      continue;
    }

    // Unordered list
    if (/^(\s*[-*+])\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^(\s*[-*+])\s+/.test(lines[i])) {
        listItems.push(lines[i].replace(/^\s*[-*+]\s+/, ''));
        i++;
      }
      tokens.push({
        type: 'list',
        content: '',
        ordered: false,
        children: listItems.map(item => ({
          type: 'list_item' as TokenType,
          content: item,
        })),
      });
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        listItems.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      tokens.push({
        type: 'list',
        content: '',
        ordered: true,
        children: listItems.map(item => ({
          type: 'list_item' as TokenType,
          content: item,
        })),
      });
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && /^\|?[\s-:|]+\|?$/.test(lines[i + 1])) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].includes('|')) {
        tableLines.push(lines[i]);
        i++;
      }

      if (tableLines.length >= 2) {
        const parseRow = (row: string) =>
          row.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length);

        const headerRow = parseRow(tableLines[0]);
        const separatorRow = parseRow(tableLines[1]);
        const alignment = separatorRow.map(cell => {
          const left = cell.startsWith(':');
          const right = cell.endsWith(':');
          if (left && right) return 'center' as const;
          if (right) return 'right' as const;
          if (left) return 'left' as const;
          return null;
        });

        const bodyRows = tableLines.slice(2).map(parseRow);

        tokens.push({
          type: 'table',
          content: '',
          rows: [headerRow, ...bodyRows],
          alignment,
        });
      }
      continue;
    }

    // Paragraph (default)
    const paraLines: string[] = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== '' && !lines[i].startsWith('#') && !lines[i].startsWith('```') && !lines[i].startsWith('>') && !/^(\s*[-*+])\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i]) && !/^(-{3,}|_{3,}|\*{3,})\s*$/.test(lines[i])) {
      paraLines.push(lines[i]);
      i++;
    }
    tokens.push({
      type: 'paragraph',
      content: paraLines.join('\n'),
    });
  }

  return tokens;
}

// ============================================================================
// Inline Parser
// ============================================================================

/**
 * Parse inline markdown syntax (bold, italic, code, links, images).
 * Returns HTML string.
 */
export function parseInline(text: string, options: RenderOptions = {}): string {
  const { sanitize = true, linkTarget = '_blank' } = options;

  if (sanitize) {
    text = escapeHtml(text);
  }

  // Inline code (must be before bold/italic to avoid conflicts)
  text = text.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');

  // Images
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="inline-image" />');

  // Links
  text = text.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    `<a href="$2" target="${linkTarget}" rel="noopener noreferrer" class="md-link">$1</a>`
  );

  // Bold + Italic
  text = text.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  text = text.replace(/___(.+?)___/g, '<strong><em>$1</em></strong>');

  // Bold
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__(.+?)__/g, '<strong>$1</strong>');

  // Italic
  text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');
  text = text.replace(/_(.+?)_/g, '<em>$1</em>');

  // Strikethrough
  text = text.replace(/~~(.+?)~~/g, '<del>$1</del>');

  // Line breaks (two trailing spaces)
  text = text.replace(/ {2,}\n/g, '<br />');

  return text;
}

// ============================================================================
// HTML Renderer
// ============================================================================

/**
 * Render markdown tokens to HTML string.
 */
export function renderToHtml(tokens: MarkdownToken[], options: RenderOptions = {}): string {
  const { codeClassName = 'code-block', headingPrefix = '' } = options;
  const parts: string[] = [];

  for (const token of tokens) {
    switch (token.type) {
      case 'heading': {
        const level = token.level || 1;
        const id = headingPrefix + slugify(token.content);
        const content = parseInline(token.content, options);
        parts.push(`<h${level} id="${id}" class="md-h${level}">${content}</h${level}>`);
        break;
      }

      case 'paragraph': {
        const content = parseInline(token.content, options);
        parts.push(`<p class="md-p">${content}</p>`);
        break;
      }

      case 'code_block': {
        const lang = token.language ? ` data-language="${escapeHtml(token.language)}"` : '';
        const langLabel = token.language ? `<span class="code-lang">${escapeHtml(token.language)}</span>` : '';
        parts.push(`<div class="${codeClassName}"${lang}>${langLabel}<pre><code>${escapeHtml(token.content)}</code></pre></div>`);
        break;
      }

      case 'blockquote': {
        const innerTokens = tokenize(token.content);
        const innerHtml = renderToHtml(innerTokens, options);
        parts.push(`<blockquote class="md-blockquote">${innerHtml}</blockquote>`);
        break;
      }

      case 'list': {
        const tag = token.ordered ? 'ol' : 'ul';
        const items = (token.children || [])
          .map(child => `<li class="md-li">${parseInline(child.content, options)}</li>`)
          .join('');
        parts.push(`<${tag} class="md-list">${items}</${tag}>`);
        break;
      }

      case 'horizontal_rule': {
        parts.push('<hr class="md-hr" />');
        break;
      }

      case 'table': {
        if (!token.rows || token.rows.length === 0) break;
        const alignment = token.alignment || [];

        const alignStyle = (idx: number) => {
          const align = alignment[idx];
          if (!align) return '';
          return ` style="text-align: ${align}"`;
        };

        const headerCells = token.rows[0]
          .map((cell, idx) => `<th${alignStyle(idx)}>${parseInline(cell, options)}</th>`)
          .join('');

        const bodyRows = token.rows.slice(1)
          .map(row => {
            const cells = row.map((cell, idx) => `<td${alignStyle(idx)}>${parseInline(cell, options)}</td>`).join('');
            return `<tr>${cells}</tr>`;
          })
          .join('');

        parts.push(`<table class="md-table"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table>`);
        break;
      }

      default:
        parts.push(`<p>${parseInline(token.content, options)}</p>`);
    }
  }

  return parts.join('\n');
}

/**
 * Convert markdown string to HTML.
 */
export const parseMarkdown = (markdown: string, options: RenderOptions = {}): string => markdownToHtml(markdown, options);

export function markdownToHtml(markdown: string, options: RenderOptions = {}): string {
  const tokens = tokenize(markdown);
  return renderToHtml(tokens, options);
}

// ============================================================================
// Plain Text Renderer
// ============================================================================

/**
 * Strip markdown formatting and return plain text.
 * Useful for search indexing and previews.
 */
export function markdownToPlainText(markdown: string): string {
  let text = markdown;

  // Remove code blocks
  text = text.replace(/```[\s\S]*?```/g, '');

  // Remove inline code
  text = text.replace(/`([^`]+)`/g, '$1');

  // Remove images
  text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1');

  // Remove links (keep text)
  text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // Remove headers
  text = text.replace(/^#{1,6}\s+/gm, '');

  // Remove bold/italic
  text = text.replace(/\*\*\*(.+?)\*\*\*/g, '$1');
  text = text.replace(/\*\*(.+?)\*\*/g, '$1');
  text = text.replace(/\*(.+?)\*/g, '$1');
  text = text.replace(/___(.+?)___/g, '$1');
  text = text.replace(/__(.+?)__/g, '$1');
  text = text.replace(/_(.+?)_/g, '$1');

  // Remove strikethrough
  text = text.replace(/~~(.+?)~~/g, '$1');

  // Remove blockquotes
  text = text.replace(/^>\s?/gm, '');

  // Remove horizontal rules
  text = text.replace(/^(-{3,}|_{3,}|\*{3,})\s*$/gm, '');

  // Remove list markers
  text = text.replace(/^\s*[-*+]\s+/gm, '');
  text = text.replace(/^\s*\d+\.\s+/gm, '');

  // Remove table formatting
  text = text.replace(/\|/g, ' ');
  text = text.replace(/^[\s-:|]+$/gm, '');

  // Collapse whitespace
  text = text.replace(/\n{3,}/g, '\n\n');
  text = text.trim();

  return text;
}

// ============================================================================
// Table of Contents
// ============================================================================

export interface TocEntry {
  level: number;
  text: string;
  id: string;
  children: TocEntry[];
}

/**
 * Extract a table of contents from markdown headings.
 */
export function extractToc(markdown: string, prefix = ''): TocEntry[] {
  const tokens = tokenize(markdown);
  const headings = tokens.filter(t => t.type === 'heading');

  const toc: TocEntry[] = [];
  const stack: TocEntry[] = [];

  for (const heading of headings) {
    const entry: TocEntry = {
      level: heading.level || 1,
      text: heading.content,
      id: prefix + slugify(heading.content),
      children: [],
    };

    // Find parent
    while (stack.length > 0 && stack[stack.length - 1].level >= entry.level) {
      stack.pop();
    }

    if (stack.length === 0) {
      toc.push(entry);
    } else {
      stack[stack.length - 1].children.push(entry);
    }

    stack.push(entry);
  }

  return toc;
}

// ============================================================================
// Utilities
// ============================================================================

/**
 * Escape HTML special characters.
 */
export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, c => map[c] || c);
}

/**
 * Convert a string to a URL-friendly slug.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Count words in markdown content (strips formatting first).
 */
export function countWords(markdown: string): number {
  const plainText = markdownToPlainText(markdown);
  return plainText.split(/\s+/).filter(w => w.length > 0).length;
}

/**
 * Estimate reading time in minutes.
 */
export function estimateReadingTime(markdown: string, wordsPerMinute = 200): number {
  const words = countWords(markdown);
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/**
 * Truncate markdown to a maximum length, preserving formatting.
 */
export function truncateMarkdown(markdown: string, maxLength: number): string {
  if (markdown.length <= maxLength) return markdown;

  // Try to break at a paragraph boundary
  const truncated = markdown.slice(0, maxLength);
  const lastParagraph = truncated.lastIndexOf('\n\n');
  if (lastParagraph > maxLength * 0.5) {
    return truncated.slice(0, lastParagraph) + '\n\n…';
  }

  // Break at last word boundary
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxLength * 0.7) {
    return truncated.slice(0, lastSpace) + '…';
  }

  return truncated + '…';
}

/**
 * Extract the first paragraph from markdown.
 */
export function extractFirstParagraph(markdown: string): string {
  const tokens = tokenize(markdown);
  const firstPara = tokens.find(t => t.type === 'paragraph');
  return firstPara ? markdownToPlainText(firstPara.content) : '';
}

/**
 * Validate markdown structure for agent config files.
 */
export function validateConfigMarkdown(content: string, filename: string): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  if (!content || content.trim().length === 0) {
    issues.push(`${filename} is empty`);
    return { valid: false, issues };
  }

  // Check for a top-level heading
  const tokens = tokenize(content);
  const hasH1 = tokens.some(t => t.type === 'heading' && t.level === 1);
  if (!hasH1) {
    issues.push(`${filename} should have a top-level heading (# Title)`);
  }

  // Check minimum length
  const wordCount = countWords(content);
  if (wordCount < 20) {
    issues.push(`${filename} is very short (${wordCount} words). Consider adding more detail.`);
  }

  // Check for common sections based on file type
  if (filename === 'SOUL.md') {
    const headings = tokens.filter(t => t.type === 'heading').map(t => t.content.toLowerCase());
    const hasIdentity = headings.some(h => h.includes('identity') || h.includes('personality') || h.includes('who'));
    if (!hasIdentity) {
      issues.push('SOUL.md should include an identity or personality section');
    }
  }

  if (filename === 'TOOLS.md') {
    const headings = tokens.filter(t => t.type === 'heading').map(t => t.content.toLowerCase());
    const hasTools = headings.some(h => h.includes('tool') || h.includes('function') || h.includes('capability'));
    if (!hasTools) {
      issues.push('TOOLS.md should describe available tools or capabilities');
    }
  }

  return { valid: issues.length === 0, issues };
}
