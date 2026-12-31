import type { ReactNode } from 'react';
import { MkIcon, type MkIconName } from '@/components/ui/MkIcon';
import { Scene } from '@/components/website/scenes/Scene';
import type { SceneName } from '@/components/website/scenes/scenes';

type Props = {
  id: string;
  label: string;
  icon: MkIconName;
  title: ReactNode;
  intro?: ReactNode;
  /** Actions and notes that follow the introduction. */
  children?: ReactNode;
  /** What this page is for, shown beside the statement: a choice, a register, a form or a document. */
  aside?: ReactNode;
  /** The page's own drawing, for pages that have nothing of their own to put beside the statement. */
  scene?: SceneName;
};

/**
 * Opening of an inner page. It is a white document page, so the navy opening belongs to the homepage
 * alone, and the space beside the statement carries the page's own work.
 */
export function PageOpening({ id, label, icon, title, intro, children, aside, scene }: Props) {
  const beside = aside ?? (scene ? <Scene name={scene} arrive className="mx-auto w-full max-w-[22rem] max-lg:hidden lg:max-w-[28rem]" /> : null);
  return (
    <section aria-labelledby={id} className="mk-opening">
      <div className="mk-frame">
        <div className="mk-opening-label">
          <MkIcon name={icon} />
          <p>{label}</p>
        </div>
        <div className="mk-opening-body" data-beside={Boolean(beside)} data-aside={Boolean(aside)}>
          <div>
            <h1 id={id} className="mk-display" data-long={typeof title === 'string' && title.length > 44}>{title}</h1>
            {intro ? <div className="mk-lede mt-5">{intro}</div> : null}
            {children}
          </div>
          {beside}
        </div>
      </div>
    </section>
  );
}
