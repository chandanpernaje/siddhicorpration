import { useEffect, useRef, useState } from 'react';

/**
 * Scroll-triggered entrance reveal hook with SSR safety and fallback timer.
 * Immediately reveals elements rendered on the server or already above the fold.
 */
export default function useReveal(threshold = 0.06) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(() => typeof window === 'undefined');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setRevealed(true);
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setRevealed(true);
      return undefined;
    }

    let settled = false;
    const show = () => {
      if (settled) return;
      settled = true;
      setRevealed(true);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show();
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -20px 0px' }
    );

    observer.observe(el);
    const fallbackTimer = window.setTimeout(show, 1200);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [threshold]);

  return [ref, revealed];
}
