'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { MkIcon, areaIcon, type MkIconName } from '@/components/ui/MkIcon';
import { customerExplanationForNode } from '@/lib/adaptive/customer-explanations';
import { trackEventBeforeNavigation } from '@/lib/website/gtag';
import { trackMetaConversion } from '@/lib/website/meta/pixel';
import { META_EVENT_LEAD, LEAD_PARAMS } from '@/lib/website/meta/events';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { answerIndexFromKey } from '@/components/assessment/instrument/answer-keys';
import { AreaBoard, type BoardArea } from '@/components/assessment/instrument/AreaBoard';
import styles from '@/components/assessment/instrument/Instrument.module.css';

type AdaptiveState = any;

type PendingWrite = {
  nextGatewayAnswers: Record<string, string>;
  nextControlResponses: Record<string, any>;
  nextScreen: string;
  nextId: string | null;
  confirmGatewayChange: boolean;
};

function label(value: string) {
  return value.replace(/^\s*(?:G\d{2}|D\d{1,2}-Q\d{1,2}|OV-[^·:\u2014-]+)\s*(?:[·:\u2014-]\s*)?/i, '').trim();
}

/**
 * Reports authoritative progress without exposing a question denominator. The phrase
 * "applicable assessment questions completed" belongs to the internal test vocabulary only; the
 * customer sees a percentage and the current area instead.
 */
export function assessmentProgressLabel(completedApplicableCount: number, activePathCount: number, applicabilityResolved: boolean) {
  const completed = Math.max(0, Math.floor(Number.isFinite(completedApplicableCount) ? completedApplicableCount : 0));
  const applicable = Math.max(0, Math.floor(Number.isFinite(activePathCount) ? activePathCount : 0));
  if (!applicabilityResolved) {
    return 'Your assessment scope is being determined. Tailoring the assessment to your organisation.';
  }
  if (applicable <= 0) return 'Your assessment scope is being determined.';
  return `${Math.min(100, Math.max(0, Math.round((completed / applicable) * 100)))}% complete.`;
}

/** One state of the assessment that is not a question: a single document with one thing to do. */
/** The parts of a React key event the shared guard reads. */
function pickKey(event: ReactKeyboardEvent) {
  const { key, repeat, metaKey, ctrlKey, altKey, shiftKey } = event;
  return { key, repeat, metaKey, ctrlKey, altKey, shiftKey, defaultPrevented: event.defaultPrevented, isComposing: event.nativeEvent.isComposing, getModifierState: (name: string) => event.getModifierState(name as any) };
}

function StateSheet({ icon, status, children }: { icon: MkIconName; status: string; children: ReactNode }) {
  return (
    <section className="mk-paper max-w-[52rem] !p-6 sm:!p-10">
      <div className="flex items-center gap-4">
        <span className={styles.opening}><MkIcon name={icon} className="!h-14 !w-14" /></span>
        <p className="mk-label">{status}</p>
      </div>
      {children}
    </section>
  );
}

function SubmissionProcessingCard({ assessmentReference, board }: { assessmentReference: string; board: BoardArea[] }) {
  return (
    <div aria-busy="true">
      <StateSheet icon="clock" status="Submission received">
        <h1 tabIndex={-1} className="mk-heading mt-6 max-w-[18ch] focus:outline-none">Preparing your Fraud Readiness Snapshot</h1>
        <p className="mk-lede mt-5">Your assessment has been submitted. We are calculating your result and preparing your personalised Snapshot.</p>
        <AreaBoard areas={board} scanning className="mx-auto mt-8 max-w-[34rem]" />
        <div role="progressbar" aria-label="Preparing your Fraud Readiness Snapshot" aria-busy="true" className="mt-8 h-[3px] overflow-hidden bg-mk-rule">
          <div className="h-full w-1/3 animate-pulse bg-mk-navy" />
        </div>
        <div className="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-1 text-[0.9375rem] text-mk-muted">
          <p role="status" aria-live="polite">Preparing your personalised Snapshot</p>
          <p>Reference: <span className="text-mk-navy">{assessmentReference}</span></p>
        </div>
      </StateSheet>
    </div>
  );
}

function AreaComplete() {
  return <span className={styles.complete}><MkIcon name="recorded" className="!h-5 !w-5" /><span className="sr-only">, complete</span></span>;
}

function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-4 border border-mk-danger bg-white p-5 text-base leading-relaxed text-mk-danger">
      <MkIcon name="attention" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function AdaptiveAssessmentExperience({ assessmentReference, token, initialState, visualReview = false }: { assessmentReference: string; token: string; initialState: AdaptiveState; visualReview?: boolean }) {
  const [state, setState] = useState<AdaptiveState>(initialState);
  const [gatewayAnswers, setGatewayAnswers] = useState<Record<string, string>>(initialState.gatewayAnswers ?? {});
  const [controlResponses, setControlResponses] = useState<Record<string, any>>(initialState.controlResponses ?? {});
  const [screen, setScreen] = useState<string>(initialState.navigation?.current_screen ?? 'gateway');
  const [currentId, setCurrentId] = useState<string | null>(initialState.navigation?.current_question_id ?? initialState.path?.currentNextNode ?? null);
  const [visited, setVisited] = useState<string[]>(initialState.navigation?.visited_question_ids ?? []);
  const [saveState, setSaveState] = useState<'ready' | 'saving' | 'saved' | 'error'>('ready');
  const [message, setMessage] = useState<string | null>(null);
  const [invalidation, setInvalidation] = useState<any>(null);
  const [submitted, setSubmitted] = useState(false);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [submissionState, setSubmissionState] = useState<'idle' | 'processing' | 'error'>('idle');
  const savingRef = useRef(false);
  const pendingWriteRef = useRef<PendingWrite | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const completionHeadingRef = useRef<HTMLHeadingElement>(null);

  const nodes = state.path?.nodes ?? [];
  const activeNodes = state.path?.activeNodes ?? [];
  const currentNode = nodes.find((node: any) => node.nodeId === currentId)
    ?? activeNodes.find((node: any) => node.nodeId === state.path?.currentNextNode)
    ?? null;
  const activePathCount = Number(state.path?.activePathCount ?? 0);
  const completedApplicableCount = Number(state.path?.completedApplicableCount ?? 0);
  const progress = activePathCount > 0
    ? Math.min(100, Math.max(0, Math.round((completedApplicableCount / activePathCount) * 100)))
    : 0;
  const navigableNodes = nodes.filter((node: any) => node.state === 'active' || (node.kind === 'gateway' && node.state === 'profile-only'));
  const currentIndex = currentNode ? navigableNodes.findIndex((node: any) => node.nodeId === currentNode.nodeId) : -1;
  const previousNode = currentIndex > 0
    ? [...navigableNodes.slice(0, currentIndex)].reverse().find((node: any) =>
        node.kind === 'gateway' ? Boolean(gatewayAnswers[node.nodeId]) : Boolean(controlResponses[node.nodeId])
      ) ?? null
    : null;
  const domainNameByCode = useMemo(() => new Map(
    (state.path?.domainBoundaries ?? []).map((domain: any) => [domain.domainCode, domain.name])
  ), [state.path?.domainBoundaries]);
  const customerAreas = useMemo<string[]>(() => Array.from(new Set(
    (state.path?.domainBoundaries ?? [])
      .filter((domain: any) => domain.activeCount > 0 && domain.name)
      .map((domain: any) => String(domain.name))
  )), [state.path?.domainBoundaries]);
  const applicabilityResolved = !nodes.some((node: any) =>
    node.kind === 'gateway' && node.state === 'active' && !gatewayAnswers[node.nodeId]
  );
  const progressLabel = assessmentProgressLabel(completedApplicableCount, activePathCount, applicabilityResolved);

  const reload = useCallback(async () => {
    if (visualReview) {
      setMessage('This is a deterministic visual-review fixture. No assessment data is saved.');
      return;
    }
    try {
      const response = await fetch(`/score/api/adaptive/${encodeURIComponent(assessmentReference)}/state?token=${encodeURIComponent(token)}`);
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) throw new Error('reload_failed');
      setState(body.state);
      setGatewayAnswers(body.state.gatewayAnswers ?? {});
      setControlResponses(body.state.controlResponses ?? {});
      setScreen(body.state.navigation?.current_screen ?? 'gateway');
      setCurrentId(body.state.path?.currentNextNode ?? null);
      setVisited(body.state.navigation?.visited_question_ids ?? []);
      setSaveState('saved');
      setMessage(null);
    } catch {
      setSaveState('error');
      setMessage('The saved assessment could not be reloaded. Please try again.');
    }
  }, [assessmentReference, token, visualReview]);

  useEffect(() => { headingRef.current?.focus(); }, [currentId, screen]);

  useEffect(() => {
    if (!submitted && state.navigation?.current_screen !== 'complete') return;
    const frame = window.requestAnimationFrame(() => completionHeadingRef.current?.focus({ preventScroll: true }));
    return () => window.cancelAnimationFrame(frame);
  }, [state.navigation?.current_screen, submitted]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !invalidation) {
      root?.removeAttribute('inert');
      return;
    }

    root.setAttribute('inert', '');
    const dialog = dialogRef.current;
    if (!dialog) return;

    const getFocusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.getClientRects().length > 0);
    const focusFrame = window.requestAnimationFrame(() => getFocusable()[0]?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setInvalidation(null);
        pendingWriteRef.current = null;
        void reload();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      dialog.removeEventListener('keydown', onKeyDown);
      root.removeAttribute('inert');
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus();
    };
  }, [invalidation, reload]);

  async function persist(
    nextGatewayAnswers = gatewayAnswers,
    nextControlResponses = controlResponses,
    nextScreen = screen,
    nextId = currentId,
    confirmGatewayChange = false
  ) {
    if (savingRef.current) return false;
    if (visualReview) {
      setMessage('This is a deterministic visual-review fixture. No assessment data is saved.');
      return false;
    }

    const write: PendingWrite = {
      nextGatewayAnswers,
      nextControlResponses,
      nextScreen,
      nextId,
      confirmGatewayChange
    };
    pendingWriteRef.current = write;
    savingRef.current = true;
    setSaveState('saving');
    setMessage(null);

    try {
      const response = await fetch(`/score/api/adaptive/${encodeURIComponent(assessmentReference)}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          expectedSaveSequence: Number(state.navigation.save_sequence),
          currentScreen: nextScreen,
          currentQuestionId: nextId,
          visitedQuestionIds: visited.includes(nextId ?? '') ? visited : nextId ? [...visited, nextId] : visited,
          gatewayAnswers: nextGatewayAnswers,
          controlResponses: nextControlResponses,
          confirmGatewayChange
        })
      });
      const body = await response.json().catch(() => ({}));

      if (body.reason === 'gateway_change_confirmation_required') {
        previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setSaveState('ready');
        setInvalidation({ ...body, ...write });
        return false;
      }
      if (body.reason === 'save_conflict') {
        setSaveState('error');
        setMessage('This assessment was updated in another tab. Reloading the current saved state.');
        pendingWriteRef.current = null;
        await reload();
        return false;
      }
      if (!response.ok || !body.ok) {
        setSaveState('error');
        setMessage(Array.isArray(body.errors) && body.errors.length ? body.errors.join(' ') : 'Save failed. Please try again.');
        return false;
      }

      setState(body.state);
      setGatewayAnswers(body.state.gatewayAnswers ?? nextGatewayAnswers);
      setControlResponses(body.state.controlResponses ?? nextControlResponses);
      setScreen(body.state.navigation?.current_screen ?? nextScreen);
      setCurrentId(body.state.path?.currentNextNode ?? null);
      setVisited(body.state.navigation?.visited_question_ids ?? visited);
      setSaveState('saved');
      setMessage(null);
      pendingWriteRef.current = null;
      return true;
    } catch {
      setSaveState('error');
      setMessage('The answer could not be saved. Check your connection and try again.');
      return false;
    } finally {
      savingRef.current = false;
    }
  }

  async function retryLastSave() {
    const write = pendingWriteRef.current;
    if (!write || savingRef.current) return;
    await persist(
      write.nextGatewayAnswers,
      write.nextControlResponses,
      write.nextScreen,
      write.nextId,
      write.confirmGatewayChange
    );
  }

  async function chooseGateway(node: any, value: string) {
    if (savingRef.current) return;
    const next = { ...gatewayAnswers, [node.nodeId]: value };
    setGatewayAnswers(next);
    await persist(next, controlResponses, 'gateway', node.nodeId, false);
  }

  async function chooseControl(node: any, response: { responseState: 'maturity' | 'unknown'; responseValue: number | null }) {
    if (savingRef.current) return;
    const next = { ...controlResponses, [node.nodeId]: response };
    setControlResponses(next);
    await persist(gatewayAnswers, next, 'question', node.nodeId, false);
  }

  async function submit() {
    if (savingRef.current || submissionState === 'processing') return;
    if (visualReview) {
      setMessage('This is a deterministic visual-review fixture. No assessment is submitted.');
      return;
    }
    savingRef.current = true;
    setSubmissionState('processing');
    setSaveState('saving');
    setMessage(null);
    try {
      const response = await fetch(`/score/api/adaptive/${encodeURIComponent(assessmentReference)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, expectedSaveSequence: Number(state.navigation.save_sequence) })
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) {
        setSubmissionState('error');
        setSaveState('error');
        setMessage(Array.isArray(body.errors) && body.errors.length ? body.errors.join(' ') : 'Submission could not be completed.');
        return;
      }
      if (typeof body.snapshotUrl !== 'string' || !body.snapshotUrl) {
        setSubmissionState('error');
        setSaveState('error');
        setMessage('Your assessment was submitted, but the private result link could not be opened. Please try again.');
        return;
      }
      setState(body.state);
      setSnapshotUrl(body.snapshotUrl);
      setSubmitted(true);
      setSaveState('saved');
      setSubmissionState('idle');
      // A completed assessment is the primary Meta conversion. It fires only after the
      // server persisted the completion and returned the private result link. No score,
      // Snapshot ID, assessment ID or answer is included.
      trackMetaConversion(META_EVENT_LEAD, LEAD_PARAMS, { scope: assessmentReference });
      trackEventBeforeNavigation(
        'fraud_readiness_completed',
        { flow: 'adaptive' },
        () => window.location.replace(body.snapshotUrl)
      );
    } catch {
      setSubmissionState('error');
      setSaveState('error');
      setMessage('Submission could not be completed. Check your connection and try again.');
    } finally {
      savingRef.current = false;
    }
  }

  // Presentation only. A failed save gives focus to its message, so Try saving again is the next stop.
  useEffect(() => {
    const at = document.activeElement;
    if (message && saveState === 'error' && (!at || at === document.body || at.closest('[data-question-scope]'))) messageRef.current?.focus();
  }, [message, saveState]);

  // The board shows how much of each area has been answered, and nothing about the answers themselves.
  const activeDomains = (state.path?.domainBoundaries ?? []).filter((domain: any) => domain.activeCount > 0 && domain.name);
  const board: BoardArea[] = [
    { id: 'profile', name: 'About your organisation', done: applicabilityResolved ? 1 : 0 },
    ...(applicabilityResolved ? activeDomains.map((domain: any) => ({ id: String(domain.domainCode), name: String(domain.name), done: Math.min(1, domain.completedCount / domain.activeCount) })) : [])
  ];

  if (submissionState === 'processing') return <SubmissionProcessingCard assessmentReference={assessmentReference} board={board} />;

  if (submitted || state.navigation?.current_screen === 'complete') return (
    <StateSheet icon="recorded" status="Assessment submitted">
      <h1 ref={completionHeadingRef} tabIndex={-1} className="mk-heading mt-6 focus:outline-none">Your assessment is complete</h1>
      <p className="mk-lede mt-5">Your responses have been securely recorded. Your private result link is shown below when available.</p>
      <AreaBoard areas={board} className="mx-auto mt-8 max-w-[34rem]" />
      <p className="mt-6 border-y border-mk-rule py-4 text-base">Reference: {assessmentReference}</p>
      <div className="mt-8">
        {snapshotUrl ? <Button asChild><Link href={snapshotUrl}>View your Fraud Readiness Result</Link></Button> : <p className="text-base text-mk-muted">We are preparing your private result link. Refresh this page to check again.</p>}
      </div>
    </StateSheet>
  );

  if (screen === 'review' || !currentNode) return (
    <StateSheet icon="document" status="Ready to submit">
      <h1 ref={headingRef} tabIndex={-1} className="mk-heading mt-6 max-w-[18ch] focus:outline-none">Your assessment is ready to submit</h1>
      <p className="mk-lede mt-5">Your responses have been recorded. Review the areas included below, edit an answer if needed, and submit when you are ready.</p>
      {submissionState === 'error' && message ? (
        <div className="mt-6">
          <Alert>
            <p>{message}</p>
            <Button type="button" variant="secondary" className="mt-4" onClick={() => void submit()}>Try submission again</Button>
          </Alert>
        </div>
      ) : null}
      {customerAreas.length ? (
        <div className="mt-9">
          <h2 className="mk-label">Areas included in your review</h2>
          <AreaBoard areas={board} className="mx-auto my-6 max-w-[34rem]" />
          <ul className="mt-3 border-b border-mk-rule sm:columns-2 sm:gap-8">
            {customerAreas.map((area) => (
              <li key={area} className="flex min-h-14 break-inside-avoid items-center gap-4 border-t border-mk-rule py-3 text-base">
                <MkIcon name={areaIcon(area)} />
                {area}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {visualReview && message ? <p role="status" className="mt-6 text-sm text-mk-muted">{message}</p> : null}
      <div className="mt-9 flex flex-wrap gap-3">
        <Button type="button" disabled={saveState === 'saving'} onClick={() => void submit()}>Submit assessment</Button>
        <Button type="button" variant="secondary" onClick={() => { setScreen('question'); setCurrentId(state.path?.currentPreviousNode ?? state.path?.currentNextNode ?? null); }}>Edit answers</Button>
      </div>
    </StateSheet>
  );

  const gateway = currentNode.kind === 'gateway' ? state.gateways.find((item: any) => item.questionId === currentNode.nodeId) : null;
  const response = currentNode.kind !== 'gateway' ? controlResponses[currentNode.nodeId] : null;
  const areaName = currentNode.kind === 'gateway'
    ? 'About your organisation'
    : label(String(domainNameByCode.get(currentNode.domainCode) ?? 'Current assessment area'));
  const customerExplanation = customerExplanationForNode(String(currentNode.nodeId));
  const saving = saveState === 'saving';

  const areas = applicabilityResolved ? activeDomains : [];
  const currentArea = currentNode.kind === 'gateway' ? null : currentNode.domainCode;
  const questionText = label(currentNode.prompt);

  // Number keys call the same handlers as choosing an answer, and only from inside this question.
  function chooseByKey(event: ReactKeyboardEvent) {
    if (saving || invalidation || !currentNode) return;
    const options: any[] = gateway ? gateway.responseOptions : state.responseScale;
    const index = answerIndexFromKey({ ...pickKey(event), target: event.target }, options.length + (gateway ? 0 : 1));
    if (index === null) return;
    event.preventDefault();
    setDirection('forward');
    if (gateway) void chooseGateway(currentNode, options[index].value);
    else if (index === options.length) void chooseControl(currentNode, { responseState: 'unknown', responseValue: null });
    else void chooseControl(currentNode, { responseState: 'maturity', responseValue: options[index].responseValue });
  }
  const recording = (selected: boolean) => (saving && selected ? '' : undefined);
  const areaList = (
    <ul aria-labelledby="assessment-areas">
      <li aria-current={currentArea === null ? 'step' : undefined} data-complete={applicabilityResolved ? '' : undefined}>
        <MkIcon name="organisation" />
        <span>About your organisation</span>
        {applicabilityResolved ? <AreaComplete /> : null}
      </li>
      {areas.map((domain: any) => {
        const complete = domain.completedCount >= domain.activeCount;
        return (
          <li key={domain.name} aria-current={currentArea === domain.domainCode ? 'step' : undefined} data-complete={complete ? '' : undefined}>
            <MkIcon name={areaIcon(String(domain.name))} />
            <span>{domain.name}</span>
            {complete ? <AreaComplete /> : null}
          </li>
        );
      })}
    </ul>
  );

  return <>
    <div ref={rootRef} data-adaptive-assessment="true" data-visual-review={visualReview ? 'true' : undefined}>
      <div className={styles.progress}>
        <p className="text-[0.9375rem]">
          <span className="font-medium">Assessment progress</span>{' '}
          <span className="text-mk-muted max-sm:block">{progressLabel}</span>
        </p>
        <p role="status" aria-live="polite" aria-atomic="true" className="flex items-center gap-2 text-[0.9375rem] text-mk-muted">
          {saving ? 'Saving…' : saveState === 'saved' ? <><MkIcon name="recorded" className="!h-5 !w-5" />Saved</> : saveState === 'error' ? 'Save needs attention' : 'Ready'}
        </p>
        <div className="h-[3px] bg-mk-rule" role="progressbar" aria-label="Assessment completion" aria-valuetext={progressLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <div className="h-full bg-mk-navy transition-[width] duration-200" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className={styles.layout}>
        <div className={styles.areas}>
          <AreaBoard areas={board} current={currentArea === null ? 'profile' : String(currentArea)} />
          <div className={styles.areasList}>
            <p className="mk-label pb-3" id="assessment-areas">Assessment areas</p>
            {areaList}
            {applicabilityResolved ? null : <p className="mt-4 text-sm leading-relaxed text-mk-muted">The remaining areas appear once your organisation profile is complete.</p>}
          </div>
        </div>

        <div className={styles.question}>
          <details className={`mk-disclosure border-y border-mk-rule ${styles.areasCompact} mb-6`}>
            <summary className="text-base">Assessment areas</summary>
            <div className="pb-2">{areaList}</div>
          </details>
          {message ? (
            <div ref={messageRef} tabIndex={-1} className="mb-8 focus:outline-none">
              <Alert>
                <p>{message}</p>
                {saveState === 'error' && pendingWriteRef.current ? <Button type="button" variant="secondary" className="mt-4" onClick={() => void retryLastSave()}>Try saving again</Button> : null}
              </Alert>
            </div>
          ) : null}
          <div key={areaName} className={`flex items-center gap-3 ${styles.opening}`}>
            <MkIcon name={currentArea === null ? 'organisation' : areaIcon(areaName)} className="!h-11 !w-11" />
            <p className="mk-label">{areaName}</p>
          </div>
          <div key={currentNode.nodeId} className={styles.stage} data-direction={direction} data-question-scope onKeyDown={chooseByKey}>
          <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-xl !font-normal leading-snug focus:outline-none md:text-2xl lg:text-[2rem] lg:leading-[1.28]">{questionText}</h1>
          {customerExplanation ? <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-mk-muted">{customerExplanation}</p> : null}

          {gateway ? (
            <fieldset className="mt-8">
              <legend className="sr-only">Choose an answer for {questionText}</legend>
              <div className={`${styles.options} ${gateway.responseOptions.length > 4 ? styles.choices : ''}`}>
                {gateway.responseOptions.map((option: any, index: number) => {
                  const selected = gatewayAnswers[gateway.questionId] === option.value;
                  return (
                    <label key={option.value} className={styles.option} data-selected={selected ? '' : undefined} data-recording={recording(selected)}>
                      <input type="radio" name={gateway.questionId} value={option.value} checked={selected} onChange={() => { setDirection('forward'); void chooseGateway(currentNode, option.value); }} disabled={saving} />
                      <span className={styles.label}>{label(option.label)}</span>
                      {index < 9 ? <kbd className={styles.key} aria-hidden="true">{index + 1}</kbd> : null}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <fieldset className="mt-8">
              <legend className="sr-only">Choose a maturity response for {questionText}</legend>
              <div className={styles.options}>
                {state.responseScale.map((option: any, index: number) => {
                  const selected = response?.responseState === 'maturity' && response.responseValue === option.responseValue;
                  return (
                    <label key={option.responseValue} className={styles.option} data-selected={selected ? '' : undefined} data-recording={recording(selected)}>
                      <input type="radio" name={currentNode.nodeId} checked={selected} onChange={() => { setDirection('forward'); void chooseControl(currentNode, { responseState: 'maturity', responseValue: option.responseValue }); }} disabled={saving} />
                      <span>
                        <span className={styles.label}>{label(option.label)}</span>
                        <span className={styles.meaning}>{label(option.operationalMeaning ?? '')}</span>
                      </span>
                      <span className={styles.end} aria-hidden="true">
                        <span className={styles.level}>
                          {[1, 2, 3, 4, 5].map((step) => <i key={step} data-on={step <= option.responseValue ? '' : undefined} style={{ height: `${20 + step * 16}%` }} />)}
                        </span>
                        <kbd className={styles.key}>{index + 1}</kbd>
                      </span>
                    </label>
                  );
                })}
              </div>
              <label className={`${styles.option} ${styles.unknown}`} data-selected={response?.responseState === 'unknown' ? '' : undefined} data-recording={recording(response?.responseState === 'unknown')}>
                <input type="radio" name={currentNode.nodeId} checked={response?.responseState === 'unknown'} onChange={() => { setDirection('forward'); void chooseControl(currentNode, { responseState: 'unknown', responseValue: null }); }} disabled={saving} />
                <span>
                  <span className={styles.label}>I do not know</span>
                  <span className={styles.meaning}>This remains an applicable response and is recorded as uncertainty.</span>
                </span>
                <span className={styles.end} aria-hidden="true">
                  <MkIcon name="unknown" />
                  <kbd className={styles.key}>{state.responseScale.length + 1}</kbd>
                </span>
              </label>
            </fieldset>
          )}

          </div>

          {currentNode.guidance ? (
            <details className="mk-disclosure mt-6 border-y border-mk-rule">
              <summary className="text-base">Examples of evidence that may support your answer</summary>
              <div className="pb-5 text-base leading-relaxed text-mk-muted">
                <p className="max-w-[62ch]">{currentNode.guidance.goodEvidenceLooksLike}</p>
                <ul className="mt-4">
                  {currentNode.guidance.exampleArtifacts.map((item: string) => <li key={item} className="border-l border-mk-rule py-1 pl-4">{item}</li>)}
                </ul>
                {currentNode.guidance.likelyEvidenceOwner ? <p className="mt-4 text-[0.9375rem]">Who may hold this evidence: <span className="text-mk-navy">{currentNode.guidance.likelyEvidenceOwner}</span></p> : null}
              </div>
            </details>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button type="button" variant="secondary" disabled={!previousNode || saving} onClick={() => { setDirection('back'); if (previousNode) { setCurrentId(previousNode.nodeId); setScreen(previousNode.kind === 'gateway' ? 'gateway' : 'question'); setMessage(null); } }}>Back</Button>
            <p className="text-[0.9375rem] text-mk-muted">Choosing a response saves it and opens the next question.<span className="hidden lg:inline"> While you are on the question, number keys choose a response.</span></p>
          </div>
        </div>
      </div>
    </div>
    {invalidation && typeof document !== 'undefined' ? createPortal(
      <div className="mk-product fixed inset-0 z-50 overflow-y-auto !bg-mk-navy/75 p-4 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="adaptive-invalidation-title" aria-describedby="adaptive-invalidation-description" ref={dialogRef}>
        <div className="flex min-h-full items-start justify-center py-4 sm:items-center sm:py-0">
          <div className="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-panel bg-white p-6 sm:p-9">
            <h2 id="adaptive-invalidation-title" className="text-2xl leading-snug">This change affects saved answers</h2>
            <p id="adaptive-invalidation-description" className="mt-4 text-base leading-relaxed text-mk-muted">Some saved answers are outside the new assessment scope. Their history is retained. Do you want to continue with this change?</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={() => { setInvalidation(null); pendingWriteRef.current = null; void reload(); }}>Keep current answer</Button>
              <Button type="button" onClick={() => { const value = invalidation; setInvalidation(null); void persist(value.nextGatewayAnswers, value.nextControlResponses, value.nextScreen, value.nextId, true); }}>Change scope and continue</Button>
            </div>
          </div>
        </div>
      </div>,
      document.body
    ) : null}
  </>;
}
