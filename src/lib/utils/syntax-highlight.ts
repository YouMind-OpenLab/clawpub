/**
 * syntax-highlight.ts — Regex-based syntax highlighter
 * 
 * Lightweight syntax highlighting for Markdown, YAML, TOML, and JSON.
 * No external dependencies. Returns HTML strings with span classes.
 * 
 * Colors are applied via CSS classes (hl-*) defined in globals.css.
 */

// ============================================================================
// Types
// ============================================================================

/** Supported languages for syntax highlighting */
export type HighlightLanguage = 'markdown' | 'yaml' | 'toml' | 'json' | 'text';

/** A highlighted token */
interface Token {
  type: TokenType;
  value: string;
}

type TokenType =
  | 'heading'
  | 'bold'
  | 'italic'
  | 'code'
  | 'code-block'
  | 'link'
  | 'list-marker'
  | 'blockquote'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'key'
  | 'value'
  | 'boolean'
  | 'null'
  | 'bracket'
  | 'operator'
  | 'frontmatter'
  | 'text';

// ============================================================================
// Color Mapping (CSS classes)
// ============================================================================

const TOKEN_CLASSES: Record<TokenType, string> = {
  heading: 'hl-heading',
  bold: 'hl-bold',
  italic: 'hl-italic',
  code: 'hl-code',
  'code-block': 'hl-code-block',
  link: 'hl-link',
  'list-marker': 'hl-list-marker',
  blockquote: 'hl-blockquote',
  comment: 'hl-comment',
  string: 'hl-string',
  number: 'hl-number',
  keyword: 'hl-keyword',
  key: 'hl-key',
  value: 'hl-value',
  boolean: 'hl-boolean',
  null: 'hl-null',
  bracket: 'hl-bracket',
  operator: 'hl-operator',
  frontmatter: 'hl-frontmatter',
  text: '',
};

// ============================================================================
// HTML Escaping
// ============================================================================

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function wrapToken(type: TokenType, content: string): string {
  const className = TOKEN_CLASSES[type];
  if (!className) return escapeHtml(content);
  return `<span class="${className}">${escapeHtml(content)}</span>`;
}

// ============================================================================
// Markdown Highlighter
// ============================================================================

function highlightMarkdownLine(line: string): string {
  // Frontmatter delimiter
  if (line === '---') {
    return wrapToken('frontmatter', line);
  }

  // Headings
  const headingMatch = line.match(/^(#{1,6})\s(.*)$/);
  if (headingMatch) {
    return wrapToken('heading', headingMatch[1]) + ' ' + wrapToken('heading', headingMatch[2]);
  }

  // Blockquote
  if (line.startsWith('> ')) {
    return wrapToken('blockquote', '> ') + highlightMarkdownInline(line.slice(2));
  }

  // Unordered list
  const ulMatch = line.match(/^(\s*)([-*+])\s(.*)$/);
  if (ulMatch) {
    return ulMatch[1] + wrapToken('list-marker', ulMatch[2]) + ' ' + highlightMarkdownInline(ulMatch[3]);
  }

  // Ordered list
  const olMatch = line.match(/^(\s*)(\d+\.)\s(.*)$/);
  if (olMatch) {
    return olMatch[1] + wrapToken('list-marker', olMatch[2]) + ' ' + highlightMarkdownInline(olMatch[3]);
  }

  // Code block fence
  if (line.match(/^```/)) {
    return wrapToken('code-block', line);
  }

  // Regular text with inline formatting
  return highlightMarkdownInline(line);
}

function highlightMarkdownInline(text: string): string {
  let result = '';
  let i = 0;

  while (i < text.length) {
    // Inline code
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end !== -1) {
        result += wrapToken('code', text.slice(i, end + 1));
        i = end + 1;
        continue;
      }
    }

    // Bold
    if (text.slice(i, i + 2) === '**') {
      const end = text.indexOf('**', i + 2);
      if (end !== -1) {
        result += wrapToken('bold', text.slice(i, end + 2));
        i = end + 2;
        continue;
      }
    }

    // Italic
    if (text[i] === '*' && text[i + 1] !== '*') {
      const end = text.indexOf('*', i + 1);
      if (end !== -1 && text[end - 1] !== '*') {
        result += wrapToken('italic', text.slice(i, end + 1));
        i = end + 1;
        continue;
      }
    }

    // Links [text](url)
    if (text[i] === '[') {
      const closeBracket = text.indexOf(']', i);
      if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
        const closeParen = text.indexOf(')', closeBracket + 2);
        if (closeParen !== -1) {
          result += wrapToken('link', text.slice(i, closeParen + 1));
          i = closeParen + 1;
          continue;
        }
      }
    }

    result += escapeHtml(text[i]);
    i++;
  }

  return result;
}

// ============================================================================
// YAML Highlighter
// ============================================================================

function highlightYamlLine(line: string): string {
  // Comments
  const commentIdx = line.indexOf('#');
  if (commentIdx === 0) {
    return wrapToken('comment', line);
  }

  // Key-value pairs
  const kvMatch = line.match(/^(\s*)([\w.-]+)(\s*:\s*)(.*)$/);
  if (kvMatch) {
    const [, indent, key, colon, value] = kvMatch;
    let highlightedValue = highlightYamlValue(value);

    // Inline comment
    if (commentIdx > 0) {
      const beforeComment = value.slice(0, commentIdx - (line.length - value.length));
      const comment = line.slice(commentIdx);
      highlightedValue = highlightYamlValue(beforeComment) + ' ' + wrapToken('comment', comment);
    }

    return indent + wrapToken('key', key) + wrapToken('operator', colon) + highlightedValue;
  }

  // List items
  const listMatch = line.match(/^(\s*)(- )(.*)$/);
  if (listMatch) {
    return listMatch[1] + wrapToken('list-marker', listMatch[2]) + highlightYamlValue(listMatch[3]);
  }

  return escapeHtml(line);
}

function highlightYamlValue(value: string): string {
  const trimmed = value.trim();

  // Boolean
  if (/^(true|false|yes|no|on|off)$/i.test(trimmed)) {
    return wrapToken('boolean', trimmed);
  }

  // Null
  if (/^(null|~)$/i.test(trimmed)) {
    return wrapToken('null', trimmed);
  }

  // Number
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(trimmed)) {
    return wrapToken('number', trimmed);
  }

  // Quoted string
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return wrapToken('string', trimmed);
  }

  // Unquoted string
  if (trimmed.length > 0) {
    return wrapToken('string', trimmed);
  }

  return escapeHtml(value);
}

// ============================================================================
// TOML Highlighter
// ============================================================================

function highlightTomlLine(line: string): string {
  const trimmed = line.trimStart();

  // Comments
  if (trimmed.startsWith('#')) {
    return line.slice(0, line.length - trimmed.length) + wrapToken('comment', trimmed);
  }

  // Section headers
  if (trimmed.startsWith('[')) {
    return wrapToken('heading', line);
  }

  // Key-value pairs
  const kvMatch = line.match(/^(\s*)([\w.-]+)(\s*=\s*)(.*)$/);
  if (kvMatch) {
    const [, indent, key, eq, value] = kvMatch;
    return indent + wrapToken('key', key) + wrapToken('operator', eq) + highlightTomlValue(value);
  }

  return escapeHtml(line);
}

function highlightTomlValue(value: string): string {
  const trimmed = value.trim();

  if (/^(true|false)$/.test(trimmed)) return wrapToken('boolean', trimmed);
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return wrapToken('number', trimmed);
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) return wrapToken('string', trimmed);
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) return wrapToken('bracket', trimmed);

  return escapeHtml(value);
}

// ============================================================================
// JSON Highlighter
// ============================================================================

function highlightJsonLine(line: string): string {
  let result = '';
  let i = 0;
  const chars = line;

  while (i < chars.length) {
    const ch = chars[i];

    // Whitespace
    if (ch === ' ' || ch === '\t') {
      result += ch;
      i++;
      continue;
    }

    // String (key or value)
    if (ch === '"') {
      const end = findStringEnd(chars, i);
      const str = chars.slice(i, end + 1);

      // Check if this is a key (followed by colon)
      const afterStr = chars.slice(end + 1).trimStart();
      if (afterStr.startsWith(':')) {
        result += wrapToken('key', str);
      } else {
        result += wrapToken('string', str);
      }
      i = end + 1;
      continue;
    }

    // Number
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      let numEnd = i;
      while (numEnd < chars.length && /[\d.eE+-]/.test(chars[numEnd])) numEnd++;
      result += wrapToken('number', chars.slice(i, numEnd));
      i = numEnd;
      continue;
    }

    // Boolean / null
    if (chars.slice(i, i + 4) === 'true') {
      result += wrapToken('boolean', 'true');
      i += 4;
      continue;
    }
    if (chars.slice(i, i + 5) === 'false') {
      result += wrapToken('boolean', 'false');
      i += 5;
      continue;
    }
    if (chars.slice(i, i + 4) === 'null') {
      result += wrapToken('null', 'null');
      i += 4;
      continue;
    }

    // Brackets and operators
    if ('{[]}'.includes(ch)) {
      result += wrapToken('bracket', ch);
      i++;
      continue;
    }

    if (ch === ':' || ch === ',') {
      result += wrapToken('operator', ch);
      i++;
      continue;
    }

    result += escapeHtml(ch);
    i++;
  }

  return result;
}

function findStringEnd(str: string, start: number): number {
  let i = start + 1;
  while (i < str.length) {
    if (str[i] === '\\') { i += 2; continue; }
    if (str[i] === '"') return i;
    i++;
  }
  return str.length - 1;
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Highlight a single line of code.
 * Returns an HTML string with syntax highlighting spans.
 */
export function highlightLine(line: string, language: HighlightLanguage): string {
  switch (language) {
    case 'markdown': return highlightMarkdownLine(line);
    case 'yaml': return highlightYamlLine(line);
    case 'toml': return highlightTomlLine(line);
    case 'json': return highlightJsonLine(line);
    default: return escapeHtml(line);
  }
}

/**
 * Highlight a complete code block.
 * Returns an array of highlighted line HTML strings.
 */
export function highlightCode(code: string, language: HighlightLanguage): string[] {
  const lines = code.split('\n');
  let inCodeBlock = false;

  return lines.map(line => {
    if (language === 'markdown') {
      if (line.match(/^```/)) {
        inCodeBlock = !inCodeBlock;
        return wrapToken('code-block', line);
      }
      if (inCodeBlock) {
        return wrapToken('code', line);
      }
    }
    return highlightLine(line, language);
  });
}

/**
 * Detect the likely language from a filename.
 */
export function detectLanguage(filename: string): HighlightLanguage {
  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  const name = filename.toLowerCase();

  if (name.endsWith('.md') || name.endsWith('.mdx')) return 'markdown';
  if (ext === 'yml' || ext === 'yaml') return 'yaml';
  if (ext === 'toml') return 'toml';
  if (ext === 'json') return 'json';

  // Common agent config files are markdown
  if (['soul.md', 'agents.md', 'tools.md', 'memory.md', 'user.md', 'heartbeat.md',
       'style.md', 'rules.md', 'system.md', 'bootstrap.md'].includes(name)) {
    return 'markdown';
  }

  return 'text';
}
