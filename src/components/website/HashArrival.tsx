'use client';

import { useEffect } from 'react';

/**
 * Takes a visitor to the section named in the address when they arrive from another page. The router scrolls once,
 * while the shared loading screen is still showing and the section does not exist yet, so it would otherwise stop at
 * the top. A page that is already scrolled (a restored position, or the router having found the section) is left alone.
 */
export default function HashArrival() {
  useEffect(() => {
    if (window.scrollY > 0 || window.location.hash.length < 2) return;
    let id = '';
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, []);
  return null;
}
