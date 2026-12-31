'use client';

import { useState } from 'react';
import type { snapshotView, ControlItem } from '@/lib/readiness-review/view-model';
import { unknownItems, type SnapshotBrief } from '@/lib/readiness-review/snapshot-brief';
import type { SnapshotNarrative } from '@/lib/readiness-review/snapshot-narrative';
import { areaIcon } from '@/components/ui/MkIcon';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { AreaRow, ScoreBlocks } from '@/components/clarity/SnapshotModels';
import { Scene } from '@/components/website/scenes/Scene';

type Snapshot = ReturnType<typeof snapshotView>;
type Tier = 'essential' | 'comprehensive' | 'advisory';
type Card = { tier: Tier; label: string; price: string; summary: string; includes: readonly string[] };
const SECTIONS = [['result', 'Your result'], ['findings', 'Management findings'], ['exposure', 'Readiness by area'], ['next-step', 'Recommended next step'], ['reports', 'Working with MK'], ['detail', 'Full detail']] as const;
const OUTCOMES = { essential: 'Know where you stand.', comprehensive: 'Design what needs to change.', advisory: 'Work with MK to implement it.' };

/** Presentation of the existing Snapshot. Score, recommendation, eligibility and ordering are unchanged. */
export function RevisedSnapshot({ view, token, cards, ordering, brief, narrative }: { view: Snapshot; token: string; cards: Card[]; ordering: boolean; brief: SnapshotBrief; narrative: SnapshotNarrative }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const score = brief.score;
  const unknown = unknownItems(view);
  const maxTotal = Math.max(1, ...brief.areas.map((a) => a.gaps + a.inPlace + a.unknown));
  const rec = brief.recommendation;
  const recLabel = rec.tier === 'advisory' ? 'Speak to MK first' : `${rec.tier === 'comprehensive' ? 'Comprehensive' : 'Essential'} suits this result`;

  async function choose(tier: Tier) {
    if (busy) return;
    setBusy(tier);
    setError(null);
    try {
      const res = await fetch(`/review/api/s/${encodeURIComponent(token)}/commercial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useStoredContact: true })
      });
      const json = await res.json().catch(() => ({}));
      // Advisory does not depend on the coverage rule: where the answers cannot be bound yet, MK is reached through the
      // website's contact page instead.
      if ((!res.ok || !json.ok) && tier === 'advisory') {
        window.location.assign('/contact?topic=advisory');
        return;
      }
      if (!res.ok || !json.ok) throw new Error(json.message ?? 'Your report could not be started. Please try again.');
      const ref = encodeURIComponent(json.assessmentReference);
      const tok = encodeURIComponent(json.snapshotToken);
      // A full page load into the existing order journey (confirm, tax invoice and VAT, payment with banking details).
      window.location.assign(tier === 'advisory' ? `/score/advisory/${ref}?token=${tok}` : `/score/order/new?tier=${tier}&ref=${ref}&token=${tok}`);
    } catch (e) {
      setBusy(null);
      setError(e instanceof Error && e.name === 'Error' ? e.message : tier === 'advisory' ? 'The page for speaking to MK could not be opened. Check the connection and try again.' : 'Your report could not be started. Check the connection and try again.');
    }
  }

  return (
    <article data-review-snapshot data-snapshot-layout="live" data-narrative-source={narrative.source} className="review-document bg-white">
      <header id="result" tabIndex={-1} className="review-document-opening">
        <div>
          <p className="mk-label">Fraud Readiness Snapshot</p>
          <h1 className="mt-4 mk-heading">{brief.organisation}</h1>
          <p className="mt-5 text-xl font-medium leading-relaxed">{narrative.headline}</p>
          <p className="mk-lede mt-4">{narrative.diagnosis}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <a href="#next-step" className="mk-action">See your recommended next step <span aria-hidden>↓</span></a>
            <a href="#findings" className="mk-link">Read the findings</a>
          </div>
        </div>
        <div className="mk-paper">
          <ScoreBlocks score={score ? score.percent : null} className="mx-auto max-w-[18rem]" />
          <p className="mk-label mt-4">MK Fraud Readiness score</p>
          <p className={`mt-3 font-normal tabular-nums leading-tight ${score ? 'text-6xl' : 'text-[2rem]'}`}>{score ? `${score.percent}%` : 'Not available'}</p>
          <div className="mk-rail my-5" role="img" aria-label={score ? `Score ${score.percent} out of 100` : 'Score not yet available'}>
            {score ? <><i style={{ width: `${score.percent}%` }} /><b style={{ left: `${score.percent}%` }} /></> : null}
          </div>
          <p className="text-base leading-relaxed text-mk-muted">How far the controls you reported in place cover the fraud scenarios that apply. Your answers have not been tested or verified; the score is not a readiness label.</p>
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-mk-rule pt-4 text-base">
            <div><dt className="text-mk-muted">Counted</dt><dd className="mt-1 text-2xl tabular-nums">{score ? score.counted : '–'}</dd></div>
            <div><dt className="text-mk-muted">With a gap</dt><dd className="mt-1 text-2xl tabular-nums">{score ? score.gapScenarios : '–'}</dd></div>
            <div><dt className="text-mk-muted">Not known</dt><dd className="mt-1 text-2xl tabular-nums">{brief.unknown}</dd></div>
          </dl>
        </div>
      </header>

      <div className="review-document-layout">
        <nav aria-label="Snapshot sections" className="review-document-index">
          <ObjectIcon name="snapshot" />
          <p className="mk-label mt-3">In this Snapshot</p>
          <ol className="mt-4 divide-y divide-mk-rule border-y border-mk-rule">
            {SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`} className="block py-3 text-base text-mk-muted hover:text-mk-navy">{label}</a></li>)}
          </ol>
        </nav>
        <div className="min-w-0 space-y-16 sm:space-y-20">
          <section id="findings" tabIndex={-1} aria-labelledby="findings-h" className="review-document-section">
            <p className="mk-label">Management findings</p>
            <h2 id="findings-h" className="mk-heading mt-3">What your answers show</h2>
            <dl className="mt-8 grid gap-6 border-y border-mk-rule py-6 sm:grid-cols-3">
              <div><dt className="text-base text-mk-muted">Scenarios with a core-control gap</dt><dd className="mt-2 text-3xl tabular-nums">{score ? score.gapScenarios : '–'}<span className="ml-2 text-base text-mk-muted">of {score ? score.counted : '–'} counted</span></dd></div>
              <div><dt className="text-base text-mk-muted">Areas with a reported gap</dt><dd className="mt-2 text-3xl tabular-nums">{brief.areasWithGaps}<span className="ml-2 text-base text-mk-muted">of {brief.areas.length}</span></dd></div>
              <div><dt className="text-base text-mk-muted">Scenarios that apply</dt><dd className="mt-2 text-3xl tabular-nums">{score ? score.applicable : '–'}</dd></div>
            </dl>
            <div className="mt-2 divide-y divide-mk-rule">
              {narrative.signals.map((signal, i) => <div key={i} className="grid gap-4 py-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center"><ObjectIcon name={areaIcon(signal.title)} /><div><h3 className="text-lg font-medium">{signal.title}</h3><p className="mt-2 text-base leading-relaxed text-mk-muted">{signal.text}</p></div></div>)}
            </div>
            <div className="mt-4 border-l-[3px] border-mk-navy bg-mk-field p-6">
              <p className="font-medium">What is working</p><p className="mt-2 text-base leading-relaxed text-mk-muted">{narrative.strength}</p>
            </div>
            <div className="mt-6"><h3 className="font-medium">Why it matters now</h3><p className="mt-2 text-base leading-relaxed text-mk-muted">{narrative.implication}</p></div>
          </section>

          <section id="exposure" tabIndex={-1} aria-labelledby="exposure-h" className="review-document-section">
            <p className="mk-label">Readiness by area</p><h2 id="exposure-h" className="mk-heading mt-3">Where your exposure sits</h2>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-base text-mk-muted">
              <span className="inline-flex items-center gap-2"><i className="h-3 w-3 bg-mk-danger" aria-hidden />Reported gap</span>
              <span className="inline-flex items-center gap-2"><i className="h-3 w-3 bg-mk-accent" aria-hidden />Reported in place</span>
              <span className="inline-flex items-center gap-2"><i className="h-3 w-3 border border-dashed border-mk-muted" aria-hidden />Not known</span>
            </div>
            <AreaRow className="my-6" areas={brief.areas.map((area) => ({ id: area.name, name: area.name, label: String(area.gaps), detail: `${area.gaps} ${area.gaps === 1 ? 'gap' : 'gaps'}, ${area.inPlace} in place, ${area.unknown} not known`, gaps: area.gaps, inPlace: area.inPlace, unknown: area.unknown }))} />
            <p className="text-base leading-relaxed text-mk-muted">Each block is one control you reported on. The figure above a stack is its number of reported gaps.</p>
            <ul className="mt-4 divide-y divide-mk-rule border-y border-mk-rule">
              {brief.areas.map((area) => <li key={area.name} className="grid gap-3 py-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center"><ObjectIcon name={areaIcon(area.name)} className="!h-16 !w-16" /><div className="min-w-0"><div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><h3 className="text-base font-medium">{area.name}</h3><p className="text-base tabular-nums text-mk-muted">{area.gaps} {area.gaps === 1 ? 'gap' : 'gaps'} · {area.inPlace} in place · {area.unknown} not known</p></div><span className="mt-4 flex h-2 bg-mk-field" aria-hidden><i className="bg-mk-danger" style={{ width: `${area.gaps / maxTotal * 100}%` }} /><i className="bg-mk-accent" style={{ width: `${area.inPlace / maxTotal * 100}%` }} /><i className="border border-dashed border-mk-muted" style={{ width: `${area.unknown / maxTotal * 100}%` }} /></span>{area.gaps > 0 && <ul className="mt-3 space-y-1 text-base leading-relaxed text-mk-muted">{area.gapTitles.slice(0, 2).map(title => <li key={title}>{title}</li>)}{area.gaps > 2 && <li>{area.gaps - 2} further {area.gaps - 2 === 1 ? 'gap' : 'gaps'} in the full detail.</li>}</ul>}</div></li>)}
            </ul>
          </section>

          <section id="next-step" tabIndex={-1} aria-labelledby="next-h" className="review-document-section border-l-[3px] border-mk-navy bg-mk-field p-6 sm:p-8">
            <p className="mk-label">Recommended next step</p><h2 id="next-h" className="mt-3 text-2xl font-medium">{recLabel}</h2>
            <p className="mt-4 text-base leading-relaxed text-mk-muted">{rec.reason}</p>
            <a href="#reports" className="mk-link mt-4">Compare the options <span aria-hidden>↓</span></a>
            <p className="mt-3 text-base leading-relaxed text-mk-muted">The recommendation is based only on your answers. You can choose any option.</p>
          </section>

          <section id="reports" tabIndex={-1} aria-labelledby="reports-h" className="review-document-section">
            <p className="mk-label">After your Snapshot</p><h2 id="reports-h" className="mk-heading mt-3">What your organisation can do with its result</h2>
            <p className="mt-5 text-base leading-relaxed text-mk-muted">Each report is written from the answers you have already given, so you do not answer again, and carries your MK Fraud Readiness score. The contact details you gave at the start are used for the order.</p>
            {error && <p role="alert" className="mt-4 border-l-[3px] border-mk-danger bg-white p-4 text-base text-mk-danger">{error}</p>}
            <div className="mt-8 grid border-t border-mk-rule xl:grid-cols-3" data-review-report-cards>
              {cards.map(card => {
                const orderable = card.tier === 'advisory' || (ordering && Boolean(score?.coverageMet));
                return <div key={card.tier} data-report-card={card.tier} className="flex min-w-0 flex-col border-b border-mk-rule py-7 xl:border-b-0 xl:pr-6 xl:[&+div]:border-l xl:[&+div]:pl-6">
                  <Scene name={card.tier === 'essential' ? 'papers' : card.tier === 'comprehensive' ? 'build' : 'meeting'} className="aspect-[4/3] max-w-[22rem]" />
                  <h3 className="mt-4 text-xl font-medium">{card.label}</h3><p className="mt-2 text-base font-medium">{OUTCOMES[card.tier]}</p>
                  <p className="mt-3 text-base leading-relaxed text-mk-muted">{card.summary}</p>
                  <p className="mt-4 text-lg tabular-nums">{card.price}</p>
                  <ul className="mt-5 flex-1 space-y-3 border-t border-mk-rule pt-5 text-base leading-relaxed text-mk-muted">{card.includes.slice(0, 4).map(item => <li key={item}>{item}</li>)}{card.includes.length > 4 && <li>{card.includes.length - 4} further {card.includes.length === 5 ? 'deliverable' : 'deliverables'} included.</li>}</ul>
                  <button type="button" disabled={!orderable || busy !== null} onClick={() => choose(card.tier)} data-choose-report={card.tier} className="mk-action mt-7 w-full disabled:cursor-not-allowed disabled:opacity-50" data-tone="secondary">{busy === card.tier ? 'Opening…' : card.tier === 'advisory' ? 'Speak to MK' : `Order ${card.label}`}</button>
                  {!orderable && card.tier !== 'advisory' && <p className="mt-3 text-base leading-relaxed text-mk-muted">{score?.coverageMet ? 'Ordering is not open at present. Speak to MK about this report.' : 'Available once at least half of the scenarios that apply are covered by your answers.'}</p>}
                </div>;
              })}
            </div>
          </section>

          <section id="detail" tabIndex={-1} aria-labelledby="detail-h" className="review-document-section">
            <p className="mk-label">Full detail</p><h2 id="detail-h" className="mk-heading mt-3">Everything you reported</h2>
            <div className="mt-6 divide-y divide-mk-rule border-y border-mk-rule">
              {([
                ['Gaps you reported', view.reportedGaps, 'No gaps were reported among the controls that were asked.'],
                ['Answered “I don’t know”', unknown, 'You answered every question.'],
                ['Reported in place', view.reportedInPlace, 'None reported in place.']
              ] as [string, ControlItem[], string][]).map(([title, items, empty]) => <details key={title} className="mk-disclosure py-2"><summary>{title} ({items.length})</summary>{items.length ? <ul className="grid gap-x-8 gap-y-3 pb-5 pt-3 text-base leading-relaxed md:grid-cols-2">{items.map(control => <li key={control.id}>{control.title}<span className="block text-mk-muted">{control.area}</span></li>)}</ul> : <p className="pb-5 text-base text-mk-muted">{empty}</p>}</details>)}
              <details className="mk-disclosure py-2"><summary>Scenarios not yet established ({view.openScenarios.length})</summary><ul className="grid gap-x-8 gap-y-3 pb-5 pt-3 text-base leading-relaxed md:grid-cols-2">{view.openScenarios.map((scenario: { id: string; name: string }) => <li key={scenario.id}>{scenario.name}</li>)}</ul></details>
            </div>
          </section>
        </div>
      </div>
    </article>
  );
}
