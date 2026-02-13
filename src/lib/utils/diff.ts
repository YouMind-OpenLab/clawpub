/**
 * diff.ts — Simple line-by-line diff algorithm
 * 
 * Implements a basic LCS (Longest Common Subsequence) diff
 * for comparing text files. No external dependencies.
 */

// ============================================================================
// Types
// ============================================================================

/** A single line in a diff result */
export interface DiffLine {
  /** The type of change */
  type: 'add' | 'remove' | 'context';
  /** The text content of the line */
  content: string;
  /** Line number in the old file (undefined for additions) */
  oldLineNumber?: number;
  /** Line number in the new file (undefined for removals) */
  newLineNumber?: number;
}

/** A contiguous group of changes */
export interface DiffHunk {
  /** Starting line in old file */
  oldStart: number;
  /** Number of lines from old file */
  oldCount: number;
  /** Starting line in new file */
  newStart: number;
  /** Number of lines from new file */
  newCount: number;
  /** Lines in this hunk */
  lines: DiffLine[];
}

/** Complete diff result between two files */
export interface DiffResult {
  /** The diff hunks */
  hunks: DiffHunk[];
  /** Total number of added lines */
  additions: number;
  /** Total number of removed lines */
  deletions: number;
  /** Whether the files are identical */
  isIdentical: boolean;
}

// ============================================================================
// LCS-Based Diff Algorithm
// ============================================================================

/**
 * Compute the longest common subsequence table.
 * Uses dynamic programming with O(n*m) time and space.
 */
function computeLCS(oldLines: string[], newLines: string[]): number[][] {
  const m = oldLines.length;
  const n = newLines.length;
  const table: number[][] = Array.from({ length: m + 1 }, () =>
    new Array(n + 1).fill(0)
  );

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        table[i][j] = table[i - 1][j - 1] + 1;
      } else {
        table[i][j] = Math.max(table[i - 1][j], table[i][j - 1]);
      }
    }
  }

  return table;
}

/**
 * Backtrack through the LCS table to produce diff lines.
 */
function backtrack(
  table: number[][],
  oldLines: string[],
  newLines: string[],
  i: number,
  j: number
): DiffLine[] {
  const result: DiffLine[] = [];

  // Iterative backtracking (avoids stack overflow for large diffs)
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldLines[i - 1] === newLines[j - 1]) {
      // Context line (unchanged)
      result.unshift({
        type: 'context',
        content: oldLines[i - 1],
        oldLineNumber: i,
        newLineNumber: j,
      });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || table[i][j - 1] >= table[i - 1][j])) {
      // Addition
      result.unshift({
        type: 'add',
        content: newLines[j - 1],
        newLineNumber: j,
      });
      j--;
    } else if (i > 0) {
      // Removal
      result.unshift({
        type: 'remove',
        content: oldLines[i - 1],
        oldLineNumber: i,
      });
      i--;
    }
  }

  return result;
}

// ============================================================================
// Public API
// ============================================================================

/**
 * Compute a line-by-line diff between two strings.
 * 
 * @param oldText - The original text
 * @param newText - The modified text
 * @param contextLines - Number of context lines around changes (default: 3)
 * @returns DiffResult with hunks, stats, and identity check
 * 
 * @example
 * const result = computeDiff(
 *   "line 1\nline 2\nline 3",
 *   "line 1\nmodified line 2\nline 3"
 * );
 * console.log(result.additions); // 1
 * console.log(result.deletions); // 1
 */
export function computeDiff(
  oldText: string,
  newText: string,
  contextLines: number = 3
): DiffResult {
  // Handle empty inputs
  if (oldText === newText) {
    return { hunks: [], additions: 0, deletions: 0, isIdentical: true };
  }

  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');

  // Compute LCS and backtrack
  const table = computeLCS(oldLines, newLines);
  const allLines = backtrack(table, oldLines, newLines, oldLines.length, newLines.length);

  // Count additions and deletions
  let additions = 0;
  let deletions = 0;
  for (const line of allLines) {
    if (line.type === 'add') additions++;
    if (line.type === 'remove') deletions++;
  }

  // Group into hunks with context
  const hunks = groupIntoHunks(allLines, contextLines);

  return { hunks, additions, deletions, isIdentical: false };
}

/**
 * Group diff lines into hunks with surrounding context lines.
 */
function groupIntoHunks(lines: DiffLine[], contextSize: number): DiffHunk[] {
  if (lines.length === 0) return [];

  // Find ranges of changes
  const changeRanges: { start: number; end: number }[] = [];
  let rangeStart = -1;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].type !== 'context') {
      if (rangeStart === -1) rangeStart = i;
    } else if (rangeStart !== -1) {
      changeRanges.push({ start: rangeStart, end: i - 1 });
      rangeStart = -1;
    }
  }
  if (rangeStart !== -1) {
    changeRanges.push({ start: rangeStart, end: lines.length - 1 });
  }

  if (changeRanges.length === 0) return [];

  // Merge nearby ranges and add context
  const hunks: DiffHunk[] = [];
  let currentRange = {
    start: Math.max(0, changeRanges[0].start - contextSize),
    end: Math.min(lines.length - 1, changeRanges[0].end + contextSize),
  };

  for (let r = 1; r < changeRanges.length; r++) {
    const nextStart = Math.max(0, changeRanges[r].start - contextSize);
    const nextEnd = Math.min(lines.length - 1, changeRanges[r].end + contextSize);

    if (nextStart <= currentRange.end + 1) {
      // Merge overlapping/adjacent ranges
      currentRange.end = nextEnd;
    } else {
      // Emit current hunk
      hunks.push(createHunk(lines, currentRange.start, currentRange.end));
      currentRange = { start: nextStart, end: nextEnd };
    }
  }
  hunks.push(createHunk(lines, currentRange.start, currentRange.end));

  return hunks;
}

function createHunk(lines: DiffLine[], start: number, end: number): DiffHunk {
  const hunkLines = lines.slice(start, end + 1);
  let oldStart = 0;
  let oldCount = 0;
  let newStart = 0;
  let newCount = 0;

  for (const line of hunkLines) {
    if (line.type === 'context') {
      if (oldStart === 0 && line.oldLineNumber) oldStart = line.oldLineNumber;
      if (newStart === 0 && line.newLineNumber) newStart = line.newLineNumber;
      oldCount++;
      newCount++;
    } else if (line.type === 'remove') {
      if (oldStart === 0 && line.oldLineNumber) oldStart = line.oldLineNumber;
      oldCount++;
    } else if (line.type === 'add') {
      if (newStart === 0 && line.newLineNumber) newStart = line.newLineNumber;
      newCount++;
    }
  }

  return {
    oldStart: oldStart || 1,
    oldCount,
    newStart: newStart || 1,
    newCount,
    lines: hunkLines,
  };
}

/**
 * Format a diff result as a unified diff string.
 * Useful for display or debugging.
 */
export function formatUnifiedDiff(
  result: DiffResult,
  oldFilename: string = 'a',
  newFilename: string = 'b'
): string {
  if (result.isIdentical) return '';

  const lines: string[] = [
    `--- ${oldFilename}`,
    `+++ ${newFilename}`,
  ];

  for (const hunk of result.hunks) {
    lines.push(`@@ -${hunk.oldStart},${hunk.oldCount} +${hunk.newStart},${hunk.newCount} @@`);
    for (const line of hunk.lines) {
      switch (line.type) {
        case 'add':
          lines.push(`+${line.content}`);
          break;
        case 'remove':
          lines.push(`-${line.content}`);
          break;
        case 'context':
          lines.push(` ${line.content}`);
          break;
      }
    }
  }

  return lines.join('\n');
}

/**
 * Get a simple summary of changes between two texts.
 */
export function diffSummary(oldText: string, newText: string): {
  additions: number;
  deletions: number;
  changes: number;
} {
  const result = computeDiff(oldText, newText);
  return {
    additions: result.additions,
    deletions: result.deletions,
    changes: result.additions + result.deletions,
  };
}
