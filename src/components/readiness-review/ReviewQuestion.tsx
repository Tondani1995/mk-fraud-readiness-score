'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { StepView } from '@/lib/readiness-review/view-model';
import { MkIcon } from '@/components/ui/MkIcon';
import { answerIndexFromKey } from '@/components/assessment/instrument/answer-keys';
import styles from '@/components/assessment/instrument/Instrument.module.css';

/** Kept for callers that still pass it; the interview no longer asks for optional detail. */
export type AnswerDetail = { reach?: string; note?: string; tested?: string; ev?: string };

/** "I don't know" is an honest answer: the question stays open and is not counted in the score. */
const UNKNOWN_MEANING = 'The question stays open in your Snapshot and is not counted in the score.';

/**
 * One question, answered in one step (owner direction, 15 November 2026): choosing an answer saves it and the next
 * question follows. Answers are numbered and the keys 1 to 9 choose them; on wide screens four or more answers sit two to
 * a row, with "I don't know" across the full width. A question that allows several answers is the only one with a button
 * (or Enter), because the respondent says when the selection is complete. No optional detail, no free text.
 */
export function ReviewQuestion({
  step,
  initialValue = null,
  saving,
  spatial = false,
  onSubmit
}: {
  step: StepView;
  initialValue?: string | string[] | null;
  saving: boolean;
  spatial?: boolean;
  /** Accepted for compatibility; motion is handled by the interview. */
  collapsing?: boolean;
  confirmed?: boolean;
  onSubmit: (value: string | string[], detail?: AnswerDetail) => void;
}) {
  const ids = useId();
  const [chosen, setChosen] = useState<string | null>(typeof initialValue === 'string' ? initialValue : null);
  const [multi, setMulti] = useState<string[]>(Array.isArray(initialValue) ? initialValue : []);
  useEffect(() => {
    setChosen(typeof initialValue === 'string' ? initialValue : null);
    setMulti(Array.isArray(initialValue) ? initialValue : []);
  }, [step.q, initialValue]);

  const isMulti = step.format === 'multi';
  const exclusive = new Set(step.choices.filter((c) => c.exclusive).map((c) => c.value));
  const toggle = (value: string) =>
    setMulti((current) => {
      if (current.includes(value)) return current.filter((v) => v !== value);
      if (exclusive.has(value)) return [value];
      return current.filter((v) => !exclusive.has(v)).concat(value);
    });
  const pick = (value: string) => {
    if (saving) return;
    setChosen(value);
    onSubmit(value);
  };

  // Keys 1 to 9 choose an answer (toggle on a multi-select question); Enter continues a multi-select question. They are
  // heard only inside the question: the nearest [data-question-scope] (its heading and answers), or the answers alone.
  const fieldsetRef = useRef<HTMLFieldSetElement | null>(null);
  useEffect(() => {
    const scope = fieldsetRef.current?.closest<HTMLElement>('[data-question-scope]') ?? fieldsetRef.current;
    if (!scope) return;
    const onKey = (e: KeyboardEvent) => {
      if (saving) return;
      const index = answerIndexFromKey(e, step.choices.length);
      if (index !== null) {
        e.preventDefault();
        const value = step.choices[index].value;
        if (isMulti) toggle(value);
        else pick(value);
      } else if (e.key === 'Enter' && isMulti && multi.length && !e.defaultPrevented && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !(e.target as HTMLElement).closest('button, a, summary, textarea')) {
        e.preventDefault();
        onSubmit(multi);
      }
    };
    scope.addEventListener('keydown', onKey);
    return () => scope.removeEventListener('keydown', onKey);
  });

  const legend = `Choose an answer for: ${step.text}`;
  const wide = step.choices.filter((c) => !c.uncertain).length >= (spatial ? 2 : 4);
  const grid = `review-response-grid ${styles.options}`;
  const row = (on: boolean) => ({ 'data-selected': on ? '' : undefined, 'data-recording': saving && on ? '' : undefined });
  const body = (c: StepView['choices'][number], i: number) => {
    const meaning = c.uncertain ? UNKNOWN_MEANING : c.meaning;
    return (
      <>
        <span className="min-w-0">
          <span className={styles.label}>{c.label}</span>
          {meaning && <span className={styles.meaning}>{meaning}</span>}
        </span>
        <span className={styles.end} aria-hidden>
          {c.uncertain && <MkIcon name="unknown" />}
          {i < 9 && <kbd className={styles.key}>{i + 1}</kbd>}
        </span>
      </>
    );
  };

  if (isMulti) {
    return (
      <fieldset ref={fieldsetRef} className="mt-8 min-w-0" disabled={saving} data-review-multi>
        <legend className="sr-only">{legend}</legend>
        <p className="mb-3 text-base text-mk-muted">Select every option that applies.</p>
        <div className={grid} data-wide={wide ? 'true' : 'false'}>
          {step.choices.map((c, i) => (
            <label key={c.value} className={`review-option ${styles.option} ${c.uncertain ? `review-uncertain ${styles.unknown}` : ''}`} {...row(multi.includes(c.value))}>
              <input type="checkbox" checked={multi.includes(c.value)} onChange={() => toggle(c.value)} />
              {body(c, i)}
            </label>
          ))}
        </div>
        <div className="mt-7">
          <button type="button" disabled={!multi.length || saving} onClick={() => onSubmit(multi)} className="mk-action max-sm:w-full disabled:opacity-60">
            Continue
          </button>
        </div>
      </fieldset>
    );
  }

  return (
    <fieldset ref={fieldsetRef} className="mt-8 min-w-0" disabled={saving}>
      <legend className="sr-only">{legend}</legend>
      <div className={grid} data-wide={wide ? 'true' : 'false'} role="radiogroup" aria-label={legend}>
        {step.choices.map((c, i) => (
          <label key={c.value} className={`review-option ${styles.option} ${c.uncertain ? `review-uncertain ${styles.unknown}` : ''}`} {...row(chosen === c.value)}>
            <input
              type="radio"
              name={`${ids}-${step.q}`}
              value={c.value}
              checked={chosen === c.value}
              // A tap always counts, including on the answer already selected (keeping an earlier answer): a radio
              // reports no change when it is already checked, so the tap is taken from the click, not the change.
              onChange={() => undefined}
              onClick={() => pick(c.value)}
            />
            {body(c, i)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
