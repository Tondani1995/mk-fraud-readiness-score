import Link from "next/link";
export default function ProductFeature({ compact = false }: { compact?: boolean }) {
  return <section aria-labelledby="fi-feature-title" className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
    <div className="mk-frame grid gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
      <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-mk-navy">MK Risk Intelligence</p>
        <h2 id="fi-feature-title" className="mt-3 text-2xl font-medium leading-tight text-mk-navy sm:text-3xl">Connect what your systems see separately.</h2></div>
      <div><p className="text-base leading-7 text-slate-600">{compact ? "Fraud Readiness establishes the management view of preparedness. Risk Intelligence examines operational evidence to support detection and investigation. Either can be the starting point, depending on the decision you need to make." : "Risk intelligence for decisions that span systems, functions and counterparties. Start with a scoped paid proof of value for supplier, procurement or payment exceptions, with retail and insurance examples available to explore."}</p>
        <Link href="/fi-demo/workspace.html" className="mt-5 inline-flex min-h-11 items-center rounded-brand border border-[#CBD5E1] bg-white px-6 text-sm font-semibold text-mk-navy transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mk-navy">Explore Risk Intelligence</Link></div>
    </div>
  </section>;
}
