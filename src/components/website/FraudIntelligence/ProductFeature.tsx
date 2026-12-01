import Link from "next/link";
export default function ProductFeature({ compact = false }: { compact?: boolean }) {
  return <section aria-labelledby="fi-feature-title" className="border-y border-[#D7E2DE] bg-[#F3F6F4]">
    <div className="mk-frame grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
      <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-mk-navy">MK Risk Intelligence</p>
        <h2 id="fi-feature-title" className="mt-3 text-2xl font-medium leading-tight text-mk-navy sm:text-3xl">Connect what your systems see separately.</h2></div>
      <div><p className="text-base leading-7 text-slate-600">{compact ? "Fraud Readiness establishes the management view of preparedness. Risk Intelligence examines operational evidence to support detection and investigation. Either can be the starting point, depending on the decision you need to make." : "Risk intelligence for decisions that span systems, functions and counterparties. Explore three enterprise demonstration organisations and see how exceptions, connected evidence and human review come together."}</p>
        <Link href="/risk-intelligence" className="mt-5 inline-flex min-h-11 items-center rounded-brand border border-[#BACDC6] bg-white px-6 text-sm font-semibold text-mk-navy transition-colors hover:bg-[#EAF3EF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mk-navy">Explore Risk Intelligence</Link></div>
    </div>
  </section>;
}
