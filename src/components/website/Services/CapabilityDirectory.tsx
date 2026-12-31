'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MkIcon } from '@/components/ui/MkIcon';
import { CAPABILITIES } from '@/lib/website/capabilities';
import styles from './Services.module.css';

/**
 * The service directory. Every service is named without interaction and described when it is opened;
 * the index stays in view and reports which capability is being read. It is a set of entry points, so it carries no numbers.
 */
export function CapabilityDirectory({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>(CAPABILITIES[0].id);

  // Indexed pages and older insights link to individual services; open any disclosure that holds one.
  useEffect(() => {
    const reveal = () => {
      let id = '';
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return;
      }
      const disclosure = document.getElementById(id)?.closest<HTMLDetailsElement>('details');
      if (disclosure && root.current?.contains(disclosure)) disclosure.open = true;
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(current.target.id);
      },
      { rootMargin: '-30% 0px -65% 0px' },
    );
    CAPABILITIES.forEach((capability) => {
      const node = document.getElementById(capability.id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className={`mk-frame ${styles.directory}`}>
      <nav id="services" aria-label="Capabilities" className={styles.index}>
        <ul>
          {CAPABILITIES.map((capability) => (
            <li key={capability.id}>
              <a href={`#${capability.id}`} aria-current={active === capability.id ? 'true' : undefined}>
                <MkIcon name={capability.id} />
                {capability.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
