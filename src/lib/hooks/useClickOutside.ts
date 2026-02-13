/**
 * useClickOutside — Detect clicks outside of a referenced element.
 * Useful for closing dropdowns, modals, and popovers.
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';

/**
 * Hook that calls a handler when a click occurs outside the referenced element.
 * 
 * @example
 * function Dropdown({ onClose }) {
 *   const ref = useClickOutside<HTMLDivElement>(onClose);
 *   return <div ref={ref}>Dropdown content</div>;
 * }
 */
export function useClickOutside<T extends HTMLElement>(
  handler: (event: MouseEvent | TouchEvent) => void,
  enabled: boolean = true
): React.RefObject<T | null> {
  const ref = useRef<T>(null);

  const handleClick = useCallback(
    (event: MouseEvent | TouchEvent) => {
      if (!enabled) return;
      const el = ref.current;
      if (!el || el.contains(event.target as Node)) return;
      handler(event);
    },
    [handler, enabled]
  );

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('touchstart', handleClick);

    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };
  }, [handleClick, enabled]);

  return ref;
}

export default useClickOutside;
