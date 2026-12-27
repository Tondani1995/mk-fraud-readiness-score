import Image from 'next/image';
import { MkIcon } from '@/components/ui/MkIcon';

export default function SnapshotLoading() {
  return (
    <div className="mk-product min-h-[100dvh] overflow-x-clip !bg-white">
      <header className="border-b border-mk-rule bg-white">
        <div className="mk-frame flex h-16 items-center md:h-20">
          <Image src="/logo.png" alt="MK Fraud Insights" width={160} height={45} className="h-8 w-auto md:h-9" />
        </div>
      </header>
      <main id="main-content" className="mk-frame py-10 md:py-16" aria-busy="true">
        <section className="mk-paper max-w-[52rem] !p-6 sm:!p-10">
          <div className="flex items-center gap-4">
            <MkIcon name="clock" className="!h-14 !w-14" />
            <p className="mk-label">Private result</p>
          </div>
          <h1 className="mk-heading mt-6 max-w-[18ch]">Preparing your Fraud Readiness Snapshot</h1>
          <p className="mk-lede mt-5">Your assessment has been submitted. We are calculating your result and preparing your personalised Snapshot.</p>
          <div role="progressbar" aria-label="Preparing your Fraud Readiness Snapshot" aria-busy="true" className="mt-8 h-[3px] overflow-hidden bg-mk-rule">
            <div className="h-full w-1/3 animate-pulse bg-mk-navy" />
          </div>
          <p role="status" aria-live="polite" className="mt-4 text-[0.9375rem] text-mk-muted">Preparing your personalised Snapshot</p>
        </section>
      </main>
    </div>
  );
}
