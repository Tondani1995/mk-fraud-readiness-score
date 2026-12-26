'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const DRAWN = '.mk-icon, .mk-rail';

/**
 * Draws each icon and reading the first time it comes into view. Only items still below the screen
 * are held back, so nothing visible flickers and everything is present without JavaScript.
 */
export function DrawOnArrival() {
  const pathname = usePathname();
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-draw', 'now');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    const items = [...document.querySelectorAll(DRAWN)].filter((item) => item.getBoundingClientRect().top > window.innerHeight);
    for (const item of items) {
      item.setAttribute('data-draw', 'wait');
      observer.observe(item);
    }
    return () => {
      observer.disconnect();
      for (const item of items) item.removeAttribute('data-draw');
    };
  }, [pathname]);
  return null;
}
