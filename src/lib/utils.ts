/**
 * utils.ts — Utility functions for ClawPub
 */

import type { PersonalityTraits } from './types';
import { DEFAULT_TRAITS } from './constants';

/** Merge class names, filtering falsy values */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Format a number with K/M suffixes */
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/** Parse personality traits from JSON string */
export function parseTraits(traits: string | PersonalityTraits | null | undefined): PersonalityTraits {
  if (!traits) return { ...DEFAULT_TRAITS };
  if (typeof traits === 'object') return traits;
  try {
    const parsed = JSON.parse(traits);
    return { ...DEFAULT_TRAITS, ...parsed };
  } catch {
    return { ...DEFAULT_TRAITS };
  }
}

/** Truncate text to a max length */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/** Validate a handle: lowercase, alphanumeric, hyphens, 2-30 chars */
export function isValidHandle(handle: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,28}[a-z0-9]$/.test(handle) || /^[a-z0-9]{2}$/.test(handle);
}

/** Slugify a string */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30);
}

/** Time ago string */
export function timeAgo(date: string | Date): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
  return new Date(date).toLocaleDateString();
}

/** Check if a date is within N days */
export function isWithinDays(date: string | Date, days: number): boolean {
  const now = Date.now();
  const then = new Date(date).getTime();
  return now - then < days * 86400000;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  }
}
