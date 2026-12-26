'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { MkIcon, type MkIconName } from '@/components/ui/MkIcon';
import styles from './ReadingIndex.module.css';

export type IndexItem = { id: string; label: string; icon?: MkIconName };

/**
 * Contents for a long page. It stays beside the text on a wide screen and reports the part being
 * read; on a narrow one it is a closed list at the top. All the content is on the page either way.
 */
export function ReadingIndex({ label, items, children }: { label: string; items: readonly IndexItem[]; children: ReactNode }) {
  const [active, setActive] = useState(items[0]?.id);
  const signature = items.map((item) => item.id).join(' ');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) setActive(current.target.id);
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    for (const id of signature.split(' ')) {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [signature]);

  const list = (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} aria-current={active === item.id ? 'true' : undefined}>
            {item.icon ? <MkIcon name={item.icon} /> : null}
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className={`mk-frame ${styles.layout}`}>
      <nav aria-label={label} className={styles.wide}>
        <p className="mk-label">{label}</p>
        {list}
      </nav>
      <details className={`mk-disclosure ${styles.narrow}`}>
        <summary>{label}</summary>
        {list}
      </details>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
