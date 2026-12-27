import type { ReactNode } from 'react';
import { MkIcon, type MkIconName } from '@/components/ui/MkIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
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
  /** A document or diagram beside the statement. */
  aside?: ReactNode;
  /** The page's own drawing, used when there is no document to show. */
  scene?: SceneName;
};

/** Opening of an inner page: the same margin as every sheet, carrying one statement. */
export function PageOpening({ id, label, icon, title, intro, children, aside, scene }: Props) {
  const statement = (
    <>
      <h1 id={id} className="mk-display max-w-[17ch] data-[long=true]:max-w-[22ch]" data-long={typeof title === 'string' && title.length > 44}>{title}</h1>
      {intro ? <div className="mk-lede mt-7">{intro}</div> : null}
      {children}
    </>
  );
  if (scene && !aside) {
    // The model has half the opening, so it is met as a place rather than an illustration.
    return (
      <section aria-labelledby={id} className="on-navy overflow-x-clip bg-mk-navy text-white">
        <div className="mk-frame grid gap-8 py-12 md:py-16 lg:min-h-[38rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
          <div>
            <div className="mb-7 flex items-center gap-4">
              <MkIcon name={icon} className="!h-10 !w-10" />
              <p className="mk-label">{label}</p>
            </div>
            {statement}
          </div>
          <Scene name={scene} arrive className="mx-auto w-full max-w-[34rem] lg:max-w-none" />
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby={id} className="on-navy bg-mk-navy text-white">
      <div className="mk-frame mk-sheet">
        <div className="mk-sheet-margin">
          <ObjectIcon name={icon} />
          <p className="mk-label">{label}</p>
        </div>
        <div className={`mk-sheet-body ${aside ? 'grid gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] xl:gap-16' : ''}`}>
          <div>{statement}</div>
          {aside}
        </div>
      </div>
    </section>
  );
}
