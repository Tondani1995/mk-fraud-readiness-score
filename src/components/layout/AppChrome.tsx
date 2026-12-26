'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const assessmentActive =
    pathname === '/design-review/benchmark' ||
    pathname === '/design-review/interaction' ||
    pathname === '/score/start' ||
    pathname.startsWith('/score/assessment/') ||
    pathname === '/score/adaptive' ||
    pathname.startsWith('/score/adaptive/') ||
    pathname.startsWith('/score/visual-review/adaptive/');

  // A completed result and its order journey carry their own chrome (ResultChrome), rendered
  // by those routes. They must never inherit the marketing header, whose dominant control is
  // "Assess Your Organisation" -- an invitation to redo the assessment just completed.
  const resultActive =
    pathname.startsWith('/score/snapshot/') ||
    pathname.startsWith('/score/order/') ||
    pathname.startsWith('/score/advisory/') ||
    pathname.startsWith('/score/visual-review/snapshot/') ||
    pathname.startsWith('/score/visual-review/calculated/') ||
    pathname.startsWith('/score/visual-review/order/');

  if (resultActive) return <div className="mk-product">{children}</div>;

  if (assessmentActive) {
    return (
      <div className="mk-product min-h-[100dvh] overflow-x-clip !bg-white pb-[env(safe-area-inset-bottom)]">
        <a
          href="#main-content"
          className="sr-only z-50 bg-white px-4 py-3 font-medium text-mk-navy focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <header className="border-b border-mk-rule bg-white pt-[env(safe-area-inset-top)]">
          <div className="mk-frame flex min-h-16 items-center justify-between gap-4 md:min-h-20">
            <Link
              href="/"
              aria-label="MK Fraud Insights home"
            >
              <Image src="/logo.png" alt="MK Fraud Insights" width={160} height={45} className="h-8 w-auto md:h-9" />
            </Link>
            <Link
              href="/fraud-readiness"
              className="mk-link"
            >
              Exit assessment
            </Link>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="!bg-white">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="mk-product">
      <a
        href="#main-content"
        className="sr-only z-50 bg-white px-4 py-3 font-medium text-mk-navy focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
