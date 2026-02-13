/**
 * useIntersectionObserver — Detect when elements enter/leave the viewport.
 * Useful for scroll animations, lazy loading, and infinite scroll.
 */

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface UseIntersectionObserverOptions {
  /** The root element for intersection (default: viewport) */
  root?: Element | null;
  /** Margin around root. Can be "10px" or "10px 20px 30px 40px" */
  rootMargin?: string;
  /** At what percentage of target visibility to trigger (0-1) */
  threshold?: number | number[];
  /** Only trigger once (for entrance animations) */
  triggerOnce?: boolean;
  /** Disable the observer */
  disabled?: boolean;
}

interface UseIntersectionObserverReturn {
  /** Ref to attach to the target element */
  ref: React.RefCallback<Element>;
  /** Whether the element is currently visible in the viewport */
  isIntersecting: boolean;
  /** The IntersectionObserverEntry for detailed info */
  entry: IntersectionObserverEntry | null;
}

/**
 * Hook that uses IntersectionObserver to detect element visibility.
 * 
 * @example
 * function AnimateOnScroll({ children }) {
 *   const { ref, isIntersecting } = useIntersectionObserver({
 *     threshold: 0.1,
 *     triggerOnce: true,
 *   });
 * 
 *   return (
 *     <div ref={ref} className={isIntersecting ? 'animate-fade-in' : 'opacity-0'}>
 *       {children}
 *     </div>
 *   );
 * }
 */
export function useIntersectionObserver(
  options: UseIntersectionObserverOptions = {}
): UseIntersectionObserverReturn {
  const {
    root = null,
    rootMargin = '0px',
    threshold = 0,
    triggerOnce = false,
    disabled = false,
  } = options;

  const [entry, setEntry] = useState<IntersectionObserverEntry | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const elementRef = useRef<Element | null>(null);
  const hasTriggeredRef = useRef(false);

  const cleanup = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
  }, []);

  const ref = useCallback(
    (node: Element | null) => {
      // Clean up previous observer
      cleanup();
      elementRef.current = node;

      if (disabled || !node || (triggerOnce && hasTriggeredRef.current)) {
        return;
      }

      // Check for IntersectionObserver support
      if (typeof IntersectionObserver === 'undefined') {
        setIsIntersecting(true);
        return;
      }

      const observer = new IntersectionObserver(
        ([observerEntry]) => {
          setEntry(observerEntry);
          setIsIntersecting(observerEntry.isIntersecting);

          if (observerEntry.isIntersecting && triggerOnce) {
            hasTriggeredRef.current = true;
            observer.unobserve(node);
          }
        },
        { root, rootMargin, threshold }
      );

      observer.observe(node);
      observerRef.current = observer;
    },
    [root, rootMargin, threshold, triggerOnce, disabled, cleanup]
  );

  // Clean up on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return { ref, isIntersecting, entry };
}

/**
 * Simple hook that returns true when element has scrolled into view.
 * Uses triggerOnce by default for entrance animations.
 * 
 * @example
 * const { ref, visible } = useScrollReveal();
 * return <div ref={ref} className={visible ? 'opacity-100' : 'opacity-0'}>...</div>;
 */
export function useScrollReveal(threshold = 0.1) {
  const { ref, isIntersecting } = useIntersectionObserver({
    threshold,
    triggerOnce: true,
    rootMargin: '0px 0px -50px 0px',
  });

  return { ref, visible: isIntersecting };
}

export default useIntersectionObserver;
