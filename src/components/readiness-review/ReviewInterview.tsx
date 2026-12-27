'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { RespondentView } from '@/lib/readiness-review/view-model';
import { ReviewQuestion } from './ReviewQuestion';
import { useReviewAction, type ReviewActionInput } from './useReviewAction';
import { overallProgress } from '@/lib/readiness-review/progress';
import { MkIcon, areaIcon } from '@/components/ui/MkIcon';
import { AreaBoard } from '@/components/assessment/instrument/AreaBoard';
import styles from '@/components/assessment/instrument/Instrument.module.css';

type HistoryItem = RespondentView['history'][number];

/**
 * The readiness interview: one person, one question at a time, from start to finish (owner direction, 15 November 2026).
 * On large screens the page uses its width: a left panel with overall progress and the areas, and the question with
 * numbered answers (keys 1 to 9 while focus is on the question). Choosing an answer saves it; the question leaves at once and the next one slides in as
 * soon as it arrives. No hand-offs, no optional detail, no free text.
 */
export function ReviewInterview({ token, initial, faultOnce = false }: { token: string; initial: RespondentView; faultOnce?: boolean }) {
  const { view, send, retry, discardPending } = useReviewAction<RespondentView>(token, initial, { faultOnce });
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [retryable, setRetryable] = useState(false);
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const best = useRef(0);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const messageRef = useRef<HTMLDivElement | null>(null);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  // Choose again starts the answers afresh, so a discarded answer is not left looking selected.
  const [round, setRound] = useState(0);

  // A failed save gives focus to its message, so Try again is the next stop. Focus elsewhere on the page is left alone.
  useEffect(() => {
    const at = document.activeElement;
    if (message && (!at || at === document.body || at.closest('[data-question-scope]'))) messageRef.current?.focus();
  }, [message]);

  const step = view.step;
  const reviewing: HistoryItem | null = reviewIndex !== null ? view.history[reviewIndex] ?? null : null;
  const changeable = view.history.map((h, i) => ({ h, i })).filter((x) => x.h.changeable);
  const shownQ = reviewing?.q ?? step?.q ?? null;

  // Each new question is focused for screen readers and starts at the top of the page.
  useEffect(() => {
    if (!shownQ) return;
    setLeaving(false);
    headingRef.current?.focus({ preventScroll: true });
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: window.scrollY + top, behavior: 'instant' as ScrollBehavior });
  }, [shownQ, reviewIndex]);

  async function run(action: ReviewActionInput, after?: () => void) {
    setSaving(true);
    setMessage(null);
    setRetryable(false);
    const outcome = await send(action);
    setSaving(false);
    if (outcome.ok) {
      after?.();
      return;
    }
    setLeaving(false);
    setRetryable(outcome.retryable);
    setMessage(outcome.message);
    if (!outcome.retryable) setReviewIndex(null);
  }

  const progress = overallProgress(view.status);
  best.current = Math.max(best.current, progress.pct);

  if (!step && !reviewing) {
    return (
      <section className="review-completion assessment-session-entry" aria-labelledby="done-title" data-review-complete>
        <div className="question-instrument mk-paper">
          <div className={`flex items-center gap-4 ${styles.opening}`}>
            <MkIcon name={view.canResume ? 'recorded' : 'snapshot'} className="!h-14 !w-14" />
            <p className="mk-label">Fraud Readiness Assessment</p>
          </div>
          <h1 id="done-title" tabIndex={-1} className="mk-heading mt-6 max-w-[18ch] outline-none">
            {view.canResume ? 'Your answers so far are saved' : 'Thank you. Your answers are complete'}
          </h1>
          <p className="mk-lede mt-5 max-w-[58ch]">
            {view.canResume
              ? 'You can continue where you stopped, or open your Snapshot on the answers so far.'
              : 'Your Fraud Readiness Snapshot is ready: your MK Fraud Readiness score, where your exposure sits, and which report suits your result.'}
          </p>
          <AreaBoard areas={view.areas.filter((a) => a.name).map((a) => ({ id: a.id, name: a.name, done: a.answered > 0 ? (view.canResume ? 0.5 : 1) : 0 }))} className="mx-auto mt-8 max-w-[34rem]" />
          {message && <p role="status" className="mt-5 text-base">{message}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={`/review/s/${token}/snapshot`} className="mk-action">View your Snapshot</Link>
            {view.canResume && (
              <button type="button" disabled={saving} onClick={() => run({ type: 'respondent.resume' })} className="mk-action" data-tone="secondary">
                Continue the assessment
              </button>
            )}
          </div>
        </div>
        {changeable.length > 0 && (
          <details className="review-answer-history mk-disclosure border-y border-mk-rule" data-review-answers>
            <summary className="text-base">Change an answer</summary>
            <ul className="pb-2">
              {changeable.map(({ h, i }) => (
                <li key={h.q} className="flex items-start justify-between gap-5 border-t border-mk-rule py-4 text-base">
                  <span className="min-w-0">
                    <span className="block leading-relaxed">{h.text}</span>
                    <span className="mt-1 block text-mk-muted">{h.label}</span>
                  </span>
                  <button type="button" data-review-change={h.q} onClick={() => { setMessage(null); setDirection('back'); setReviewIndex(i); }} className="mk-link shrink-0">
                    Change<span className="sr-only"> your answer to: {h.text}</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
    );
  }

  const shown = reviewing
    ? { q: reviewing.q, text: reviewing.text, areaName: reviewing.areaName, help: null as string | null, why: '', choices: reviewing.choices, format: reviewing.format }
    : { q: step!.q, text: step!.text, areaName: step!.areaName, help: step!.help, why: step!.why, choices: step!.choices, format: step!.format };
  const questionStep = { ...(step ?? {}), q: shown.q, text: shown.text, areaName: shown.areaName, format: shown.format, choices: shown.choices, detailFor: { reach: [], tested: [], ev: [] } } as any;
  const areas = view.areas.filter((a) => a.name);
  const currentArea = Math.max(0, areas.findIndex((a) => a.current));

  // How far each area has been reached, as the list beside it says. Nothing here comes from the answers.
  const board = areas.map((a, i) => ({ id: a.id, name: a.name, done: a.current ? 0.5 : a.answered > 0 && i < currentArea ? 1 : 0 }));

  function previousChangeable(from: number | null): number | null {
    const limit = from === null ? view.history.length : from;
    const prev = [...changeable].reverse().find((x) => x.i < limit);
    return prev ? prev.i : null;
  }
  function nextChangeable(from: number): number | null {
    const next = changeable.find((x) => x.i > from);
    return next ? next.i : null;
  }

  function submitAnswer(value: string | string[]) {
    setDirection('forward');
    if (reviewing) {
      if (JSON.stringify(value) === JSON.stringify(reviewing.value)) {
        setReviewIndex(nextChangeable(reviewIndex!));
        return;
      }
      setLeaving(true);
      void run({ type: 'respondent.correct', q: reviewing.q, value }, () => setReviewIndex(null));
      return;
    }
    // The question leaves the moment the answer is chosen; the next one enters when the server has recorded it.
    setLeaving(true);
    void run({ type: 'respondent.answer', q: step!.q, value });
  }

  const lastAnswer = reviewing ? null : changeable.at(-1) ?? null;
  const openEarlier = (index: number | null) => { setMessage(null); setDirection('back'); setReviewIndex(index); };
  const timeLeft = `About ${progress.minutesLeft} ${progress.minutesLeft === 1 ? 'minute' : 'minutes'} left`;

  return (
    <div className="assessment-session-entry review-spatial-entry">
      <div ref={topRef} data-adaptive-assessment="true" data-review-interview data-save-state={saving ? 'saving' : 'ready'}>
        <header className="instrument-progress">
          <p className="text-[0.9375rem]">
            <span className="font-medium">Assessment progress</span>{' '}
            <span className="tabular-nums text-mk-muted max-sm:block">{best.current}% complete. {timeLeft}.</span>
          </p>
          <p role="status" aria-live="polite" aria-atomic="true" className="instrument-save" data-save-state={message ? 'error' : saving ? 'saving' : 'ready'}>
            {saving ? 'Selected, saving…' : message ? 'Save needs attention' : <><MkIcon name="recorded" className="!h-5 !w-5 max-sm:hidden" />Your answers are saved as you go</>}
          </p>
          <div className="instrument-progress-track" role="progressbar" aria-label="Assessment progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={best.current} aria-valuetext={`About ${best.current}% complete, about ${progress.minutesLeft} minutes left`}>
            <i style={{ width: `${best.current}%` }} />
          </div>
        </header>
        <div className="instrument-layout">
          <aside className="review-areas" aria-label="Assessment areas" data-review-areas>
            <AreaBoard areas={board} current={areas[currentArea]?.id ?? null} />
            <p className="mk-label pb-3 max-md:sr-only md:mt-4">Assessment areas</p>
            {areas.length > 0 && (
              <ol aria-label="Areas">
                {areas.map((a, i) => {
                  const done = !a.current && a.answered > 0 && i < currentArea;
                  return (
                    <li key={a.id} data-reached={done || a.current ? '' : undefined} aria-current={a.current ? 'step' : undefined}>
                      <MkIcon name={areaIcon(a.name)} />
                      <span>{a.name}{done && <span className="sr-only">, answered</span>}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </aside>
          <section className="question-instrument" aria-label="Current question">
            <div key={reviewing ? 'earlier' : shown.areaName} className={`flex items-center gap-3 ${styles.opening}`}>
              <MkIcon name={areaIcon(shown.areaName)} className="!h-11 !w-11" />
              <p className="mk-label">{reviewing ? `Your earlier answer, ${shown.areaName}` : shown.areaName}</p>
            </div>
            <div
              className={leaving ? 'review-leave' : `review-enter ${styles.stage}`}
              data-direction={direction}
              key={`${shown.q}-${reviewIndex ?? 'now'}`}
              data-question-stage
              data-question-scope
              data-question-id={shown.q}
            >
              <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-xl !font-normal leading-snug outline-none md:text-2xl lg:text-[2rem] lg:leading-[1.28]">
                {shown.text}
              </h1>
              {shown.help && <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-mk-muted">{shown.help}</p>}
              <ReviewQuestion key={round} spatial step={questionStep} initialValue={reviewing ? reviewing.value : null} saving={saving} onSubmit={submitAnswer} />
            </div>

            {message && (
              <div ref={messageRef} tabIndex={-1} role="alert" className="instrument-recovery" data-review-message>
                <MkIcon name="attention" />
                <div className="min-w-0 flex-1">
                  <p>{message}</p>
                  {retryable && (
                    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <button
                        type="button"
                        className="mk-action"
                        onClick={async () => {
                          setSaving(true);
                          setMessage(null);
                          setRetryable(false);
                          const outcome = await retry();
                          setSaving(false);
                          if (outcome && !outcome.ok) {
                            setRetryable(outcome.retryable);
                            setMessage(outcome.message);
                          }
                          // As after any correction: once it is recorded, or can no longer be made, the open question returns.
                          if (outcome && (outcome.ok || !outcome.retryable)) setReviewIndex(null);
                        }}
                      >
                        Try again
                      </button>
                      <button type="button" className="mk-link" onClick={() => { discardPending(); setMessage(null); setRetryable(false); setRound((n) => n + 1); headingRef.current?.focus(); }}>
                        Choose again
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {shown.why && (
              <details className="review-inline-evidence mk-disclosure mt-6 border-y border-mk-rule">
                <summary className="text-base">Why we ask this</summary>
                <p className="max-w-[62ch] pb-5 text-base leading-relaxed text-mk-muted">{shown.why}</p>
              </details>
            )}

            <footer className="instrument-navigation">
              <button type="button" disabled={saving || retryable || previousChangeable(reviewIndex) === null} onClick={() => openEarlier(previousChangeable(reviewIndex))} className="mk-action" data-tone="secondary">
                Back
              </button>
              {reviewing ? (
                <button type="button" disabled={saving || retryable} onClick={() => { setDirection('forward'); setReviewIndex(nextChangeable(reviewIndex!)); }} className="mk-link">
                  Keep this answer
                </button>
              ) : (
                <p className="text-[0.9375rem] text-mk-muted">{shown.format === 'multi' ? 'Choose every answer that applies, then continue.' : 'Choosing an answer saves it and opens the next question.'}<span className="hidden lg:inline"> While you are on the question, number keys choose an answer.</span></p>
              )}
            </footer>
          </section>
          <aside className="review-context" aria-label="Assessment context" data-review-context>
            {lastAnswer && (
              <div key={lastAnswer.h.q} className={`review-last ${styles.complete}`}>
                <p className="mk-label">Last recorded answer</p>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-mk-muted">{lastAnswer.h.text}</p>
                <p className="mt-2 text-base font-medium">{lastAnswer.h.label}</p>
                <button type="button" disabled={saving || retryable} onClick={() => openEarlier(lastAnswer.i)} className="mk-link mt-2">Change<span className="sr-only"> the last recorded answer</span></button>
              </div>
            )}
            {shown.why && <div className="review-why"><p className="mk-label">Why we ask this</p><p className="mt-2 text-[0.9375rem] leading-relaxed text-mk-muted">{shown.why}</p></div>}
            <p className="review-return">You can close this page and return with the same link.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
