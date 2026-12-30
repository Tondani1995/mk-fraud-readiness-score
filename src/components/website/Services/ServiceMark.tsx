'use client';

import { MkIcon, type MkIconName } from '@/components/ui/MkIcon';

/**
 * The small icon on the Services page. The directory beside it already loads the icon drawings in the browser, so the
 * page data carries only each icon's name. Rendered from the server, every drawing would be sent twice.
 */
export function ServiceMark({ name }: { name: MkIconName }) {
  return <MkIcon name={name} />;
}
