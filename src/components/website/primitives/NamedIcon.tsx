'use client';

import { MkIcon, type MkIconName } from '@/components/ui/MkIcon';

/**
 * A small icon on a page with many of them. The browser already holds the drawings, so the page data carries only each
 * icon's name. Rendered from the server, every drawing would be sent twice: once as the picture and once as data.
 */
export function NamedIcon({ name, className }: { name: MkIconName; className?: string }) {
  return <MkIcon name={name} className={className} />;
}
