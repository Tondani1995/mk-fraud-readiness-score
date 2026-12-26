import Image from 'next/image';
import './review.css';
import { ReviewAnalyticsGuard } from '@/components/readiness-review/ReviewAnalyticsGuard';
import type { Metadata } from 'next';
import { harnessNotice, reviewCustomerExperience, reviewHarnessStatus } from '@/lib/readiness-review/harness';

export const metadata: Metadata = {
  title: { default: 'Fraud Readiness review | MK Fraud Insights', template: '%s | MK Fraud Insights' },
  robots: { index: false, follow: false },
  referrer: 'no-referrer'
};

/** Chrome for the review track: MK identity, a constant fictional-harness notice and a single way out. */
export default function ReviewLayout({ children }: { children: React.ReactNode }) {
  const harness = reviewHarnessStatus();
  return (
    <div data-review-track className="mk-product min-h-[100dvh] overflow-x-clip !bg-white pb-[env(safe-area-inset-bottom)]">
      <ReviewAnalyticsGuard />
      <a href="#main-content" className="sr-only z-50 bg-white px-4 py-3 font-medium text-mk-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-mk-navy">
        Skip to content
      </a>
      <header className="border-b border-mk-rule bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-4 px-[clamp(0.875rem,4vw,4rem)]">
          {/* Full page loads out of the review track, so no review path stays in a document that later runs analytics. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load out of the review track is intended */}
          <a href="/" aria-label="MK Fraud Insights home">
            <Image src="/logo.png" alt="MK Fraud Insights" width={160} height={45} className="h-7 w-auto" priority />
          </a>
          <a href="/fraud-readiness" className="mk-link">
            Exit
          </a>
        </div>
        {/* The fictional-harness notice is for the test environments only; production shows none. */}
        {harness.enabled && !reviewCustomerExperience() && (
          <p className="border-t border-mk-rule bg-mk-field px-4 py-2 text-center text-sm leading-relaxed" data-harness-notice>
            {harnessNotice()}
          </p>
        )}
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
