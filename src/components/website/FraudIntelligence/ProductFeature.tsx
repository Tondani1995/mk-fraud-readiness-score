import Link from "next/link";
export default function ProductFeature({ compact = false }: { compact?: boolean }) {
  return <section aria-labelledby="fi-feature-title" className="border-t border-slate-200 bg-white">
    <div className="mk-frame grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
      <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-mk-navy">MK Fraud Intelligence</p>
        <h2 id="fi-feature-title" className="mt-3 text-2xl font-medium leading-tight text-mk-navy sm:text-3xl">Connect what your systems see separately.</h2></div>
      <div><p className="text-base leading-7 text-slate-600">{compact ? "Fraud Readiness establishes the management view. Fraud Intelligence is designed to connect operational evidence and support accountable detection and investigation decisions." : "Enterprise fraud intelligence, configured around the way your organisation operates. Explore connected investigations across industrial operations, consumer commerce and insurance."}</p>
        <Link href="/fraud-intelligence" className="mt-5 inline-flex min-h-11 items-center rounded-brand bg-mk-navy px-6 text-sm font-semibold text-white">Explore Fraud Intelligence</Link></div>
    </div>
  </section>;
}
