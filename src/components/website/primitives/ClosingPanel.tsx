import type { ReactNode } from 'react';
import { CtaLink } from './CtaLink';

type Props = { id: string; title: string; body: string; placement: string; /** Replaces the standard pair of actions. */ children?: ReactNode };

/** Closing statement. It sits directly on the footer, so together they read as one navy surface. */
export function ClosingPanel({ id, title, body, placement, children }: Props) {
  return (
    <section aria-labelledby={id} className="on-navy bg-mk-navy text-white">
      <div className="mk-frame grid gap-10 pb-4 pt-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16 lg:pt-28">
        <h2 id={id} className="mk-display max-w-[16ch]">{title}</h2>
        <div>
          <p className="mk-lede">{body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {children ?? (
              <>
                <CtaLink href="/score/start" variant="primaryOnDark" arrow ctaName="assess_your_organisation" placement={placement}>
                  Assess your organisation
                </CtaLink>
                <CtaLink href="/contact" variant="secondaryOnDark" ctaName="speak_to_mk" placement={placement}>
                  Speak to MK
                </CtaLink>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
