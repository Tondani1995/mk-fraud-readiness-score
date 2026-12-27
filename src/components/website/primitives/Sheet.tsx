import type { ReactNode } from 'react';
import type { MkIconName } from '@/components/ui/MkIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';

type Props = {
  id?: string;
  labelledBy?: string;
  label: string;
  icon: MkIconName;
  tone?: 'paper' | 'field' | 'navy';
  sticky?: boolean;
  className?: string;
  children: ReactNode;
};

const tones = { paper: 'bg-white text-mk-navy', field: 'bg-mk-field text-mk-navy', navy: 'on-navy bg-mk-navy text-white' } as const;

/** One section of the working paper: the margin says where you are, the body makes the argument. */
export function Sheet({ id, labelledBy, label, icon, tone = 'paper', sticky = false, className = '', children }: Props) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} scroll-mt-20 ${className}`}>
      <div className="mk-frame mk-sheet">
        <div className="mk-sheet-margin" data-sticky={sticky}>
          <ObjectIcon name={icon} />
          <p className="mk-label">{label}</p>
        </div>
        <div className="mk-sheet-body">{children}</div>
      </div>
    </section>
  );
}
