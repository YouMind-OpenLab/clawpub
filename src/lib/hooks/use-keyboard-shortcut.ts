/**
 * useKeyboardShortcut — React hook for registering keyboard shortcuts
 * 
 * Supports modifier keys (Ctrl, Meta, Shift, Alt), multiple key combos,
 * and automatic cleanup. Ignores shortcuts when user is typing in inputs.
 */

import { useEffect, useCallback, useRef } from 'react';

// ============================================================================
// Types
// ============================================================================

export interface KeyCombo {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  alt?: boolean;
}

export type ShortcutHandler = (event: KeyboardEvent) => void;

export interface ShortcutOptions {
  /** Whether to prevent default browser behavior */
  preventDefault?: boolean;
  /** Whether to stop event propagation */
  stopPropagation?: boolean;
  /** Whether the shortcut works in input/textarea elements */
  allowInInput?: boolean;
  /** Whether the shortcut is currently enabled */
  enabled?: boolean;
  /** Description for help display */
  description?: string;
}

// ============================================================================
// Input element check
// ============================================================================

const INPUT_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isInputElement(element: EventTarget | null): boolean {
  if (!element || !(element instanceof HTMLElement)) return false;
  if (INPUT_TAGS.has(element.tagName)) return true;
  if (element.isContentEditable) return true;
  return false;
}

// ============================================================================
// Key matching
// ============================================================================

function matchesCombo(event: KeyboardEvent, combo: KeyCombo): boolean {
  const key = event.key.toLowerCase();
  const comboKey = combo.key.toLowerCase();

  // Handle special key names
  const keyMatches = key === comboKey
    || (comboKey === 'escape' && key === 'escape')
    || (comboKey === 'esc' && key === 'escape')
    || (comboKey === 'enter' && key === 'enter')
    || (comboKey === 'space' && key === ' ')
    || (comboKey === 'tab' && key === 'tab')
    || (comboKey === 'backspace' && key === 'backspace')
    || (comboKey === 'delete' && key === 'delete')
    || (comboKey === 'arrowup' && key === 'arrowup')
    || (comboKey === 'arrowdown' && key === 'arrowdown')
    || (comboKey === 'arrowleft' && key === 'arrowleft')
    || (comboKey === 'arrowright' && key === 'arrowright');

  if (!keyMatches) return false;

  const ctrlRequired = combo.ctrl ?? false;
  const metaRequired = combo.meta ?? false;
  const shiftRequired = combo.shift ?? false;
  const altRequired = combo.alt ?? false;

  if (ctrlRequired !== event.ctrlKey) return false;
  if (metaRequired !== event.metaKey) return false;
  if (shiftRequired !== event.shiftKey) return false;
  if (altRequired !== event.altKey) return false;

  return true;
}

// ============================================================================
// Parse shortcut string
// ============================================================================

/**
 * Parse a shortcut string like "ctrl+k" or "meta+shift+p" into a KeyCombo.
 */
export function parseShortcut(shortcut: string): KeyCombo {
  const parts = shortcut.toLowerCase().split('+').map(p => p.trim());
  const combo: KeyCombo = { key: '' };

  for (const part of parts) {
    switch (part) {
      case 'ctrl':
      case 'control':
        combo.ctrl = true;
        break;
      case 'meta':
      case 'cmd':
      case 'command':
      case '⌘':
        combo.meta = true;
        break;
      case 'shift':
      case '⇧':
        combo.shift = true;
        break;
      case 'alt':
      case 'option':
      case '⌥':
        combo.alt = true;
        break;
      default:
        combo.key = part;
    }
  }

  return combo;
}

/**
 * Format a KeyCombo into a human-readable string.
 */
export function formatShortcut(combo: KeyCombo): string {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.includes('Mac');
  const parts: string[] = [];

  if (combo.ctrl) parts.push(isMac ? '⌃' : 'Ctrl');
  if (combo.alt) parts.push(isMac ? '⌥' : 'Alt');
  if (combo.shift) parts.push(isMac ? '⇧' : 'Shift');
  if (combo.meta) parts.push(isMac ? '⌘' : 'Win');

  // Capitalize key name
  const keyName = combo.key.length === 1
    ? combo.key.toUpperCase()
    : combo.key.charAt(0).toUpperCase() + combo.key.slice(1);
  parts.push(keyName);

  return parts.join(isMac ? '' : '+');
}

// ============================================================================
// Main Hook
// ============================================================================

/**
 * Register a keyboard shortcut.
 * 
 * @example
 * // Single shortcut
 * useKeyboardShortcut({ key: 'k', meta: true }, () => openPalette());
 * 
 * // From string
 * useKeyboardShortcut('ctrl+k', () => openPalette());
 * 
 * // With options
 * useKeyboardShortcut('escape', () => close(), { allowInInput: true });
 */
export function useKeyboardShortcut(
  shortcut: KeyCombo | string,
  handler: ShortcutHandler,
  options: ShortcutOptions = {}
): void {
  const {
    preventDefault = true,
    stopPropagation = false,
    allowInInput = false,
    enabled = true,
  } = options;

  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  const combo = typeof shortcut === 'string' ? parseShortcut(shortcut) : shortcut;

  useEffect(() => {
    if (!enabled) return;

    const listener = (event: KeyboardEvent) => {
      // Skip if in input and not allowed
      if (!allowInInput && isInputElement(event.target)) return;

      if (matchesCombo(event, combo)) {
        if (preventDefault) event.preventDefault();
        if (stopPropagation) event.stopPropagation();
        handlerRef.current(event);
      }
    };

    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [combo.key, combo.ctrl, combo.meta, combo.shift, combo.alt, preventDefault, stopPropagation, allowInInput, enabled]);
}

// ============================================================================
// Multiple Shortcuts Hook
// ============================================================================

export interface ShortcutDefinition {
  combo: KeyCombo | string;
  handler: ShortcutHandler;
  options?: ShortcutOptions;
}

/**
 * Register multiple keyboard shortcuts at once.
 * 
 * @example
 * useKeyboardShortcuts([
 *   { combo: 'meta+k', handler: openPalette, options: { description: 'Open command palette' } },
 *   { combo: 'escape', handler: closeModal, options: { allowInInput: true } },
 *   { combo: 'meta+/', handler: toggleHelp },
 * ]);
 */
export function useKeyboardShortcuts(shortcuts: ShortcutDefinition[]): void {
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      for (const def of shortcutsRef.current) {
        const combo = typeof def.combo === 'string' ? parseShortcut(def.combo) : def.combo;
        const opts = def.options || {};

        if (!opts.allowInInput && isInputElement(event.target)) continue;
        if (opts.enabled === false) continue;

        if (matchesCombo(event, combo)) {
          if (opts.preventDefault !== false) event.preventDefault();
          if (opts.stopPropagation) event.stopPropagation();
          def.handler(event);
          return; // Only handle first match
        }
      }
    };

    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}

// ============================================================================
// Shortcut Registry (for help dialog)
// ============================================================================

export interface RegisteredShortcut {
  combo: KeyCombo;
  description: string;
  category: string;
}

const shortcutRegistry: RegisteredShortcut[] = [];

/**
 * Register a shortcut for display in the help dialog.
 */
export function registerShortcut(combo: KeyCombo | string, description: string, category = 'General'): void {
  const parsed = typeof combo === 'string' ? parseShortcut(combo) : combo;
  // Avoid duplicates
  const exists = shortcutRegistry.some(s =>
    s.combo.key === parsed.key &&
    s.combo.ctrl === parsed.ctrl &&
    s.combo.meta === parsed.meta &&
    s.combo.shift === parsed.shift &&
    s.combo.alt === parsed.alt
  );
  if (!exists) {
    shortcutRegistry.push({ combo: parsed, description, category });
  }
}

/**
 * Get all registered shortcuts, grouped by category.
 */
export function getRegisteredShortcuts(): Record<string, RegisteredShortcut[]> {
  const grouped: Record<string, RegisteredShortcut[]> = {};
  for (const shortcut of shortcutRegistry) {
    if (!grouped[shortcut.category]) {
      grouped[shortcut.category] = [];
    }
    grouped[shortcut.category].push(shortcut);
  }
  return grouped;
}

// Register default shortcuts
registerShortcut('meta+k', 'Open command palette', 'Navigation');
registerShortcut('meta+/', 'Toggle keyboard shortcuts help', 'Navigation');
registerShortcut('escape', 'Close dialog / panel', 'Navigation');
registerShortcut('meta+shift+s', 'Submit new agent', 'Actions');
registerShortcut('meta+shift+e', 'Open explore page', 'Navigation');
