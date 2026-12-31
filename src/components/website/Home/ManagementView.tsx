'use client';

import { useId, useRef, useState } from 'react';
import { mix, part, type Kit } from '@/components/website/scenes/iso';
import { rail } from '@/components/website/scenes/models';
import { processObject, type ProcessId } from '@/components/website/scenes/scenes';
import { useEase, useSceneMotion } from '@/components/website/scenes/useSceneMotion';
import { Stage } from '@/components/website/scenes/Stage';
import styles from './ManagementView.module.css';

/**
 * One supplier change request, and the controls that could stop it.
 *
 * Four switches decide which controls operate. The model, the outcome and the three questions
 * leadership should be able to answer all follow from the same settings, so the reader changes a
 * control and sees what it does to the payment. The case is fictional, carries no organisation's
 * evidence and shows no score.
 */
type ControlId = 'reply' | 'call' | 'approval' | 'owner';
type Settings = Record<ControlId, boolean>;

const START: Settings = { reply: true, call: false, approval: true, owner: false };

const CONTROLS: readonly { id: ControlId; layer: ProcessId; where: string; label: string }[] = [
  { id: 'reply', layer: 'digital', where: 'Digital channels', label: 'Reply to the email to confirm the change' },
  { id: 'call', layer: 'procurement', where: 'Procurement', label: 'Call the supplier on a number already on record' },
  { id: 'approval', layer: 'people', where: 'People', label: 'Supervisor approves the new account' },
  { id: 'owner', layer: 'governance', where: 'Governance', label: 'One named person owns the check' },
];

const LAYERS: readonly { id: ProcessId; name: string; fact: (s: Settings) => string }[] = [
  { id: 'digital', name: 'Digital channels', fact: () => 'Request by email, Thursday 16:42' },
  { id: 'procurement', name: 'Procurement', fact: (s) => (s.call ? 'Supplier called on a known number' : 'New bank account, ending 0926') },
  { id: 'people', name: 'People', fact: (s) => (s.approval ? 'Approved by a supervisor' : 'No approval recorded') },
  { id: 'finance', name: 'Finance', fact: () => 'R486 200, Friday payment run' },
  { id: 'governance', name: 'Governance', fact: (s) => (s.owner ? 'Owner of the check is named' : 'No one owns the check') },
];

const TITLES = {
  lasting: 'The payment waits, and the next one will too.',
  once: 'The payment waits, for this request.',
  paid: 'R486 200 goes to the new account on Friday.',
};

function outcome(s: Settings) {
  if (s.call) {
    return s.owner
      ? {
          held: true,
          title: TITLES.lasting,
          text: 'The change is held until the supplier confirms it on a number already on record. One person answers for that call, so management can ask for the evidence that it took place.',
        }
      : {
          held: true,
          title: TITLES.once,
          text: 'The change is held until the supplier confirms it on a number already on record. Nobody owns the call, so the next request depends on whoever happens to handle it.',
        };
  }
  const checks = s.reply && s.approval
    ? 'Two controls operated and the record looks complete. Both relied on the same email, so the supplier was never contacted independently.'
    : s.reply
      ? 'The only check was a reply to the email that made the request, so whoever sent it also confirmed it.'
      : s.approval
        ? 'The supervisor approved what the email said. Nothing in that approval tests whether the supplier sent it.'
        : 'Nothing stands between the email and the payment run.';
  return {
    held: false,
    title: TITLES.paid,
    text: s.owner ? `${checks} A named owner can be asked about it afterwards, although the check still depends on the email.` : checks,
  };
}

/** The three questions, answered for the settings in front of the reader. */
function readings(s: Settings): readonly (readonly [string, string])[] {
  const operating = [s.reply, s.approval].filter(Boolean).length;
  return [
    ['Where does our fraud exposure actually sit?', 'In an ordinary record change, made a day before the payment run that would normally attract the attention.'],
    [
      'Do the controls we have genuinely cover it?',
      s.call
        ? s.owner
          ? 'On this route, yes. Other ways to change a supplier record still need the same question.'
          : 'They cover this request. Cover for the next one depends on who handles it.'
        : operating
          ? `No. ${operating === 2 ? 'Two checks operated' : 'One check operated'}, and the supplier was never contacted independently.`
          : 'No. There is no check between the request and the payment.',
    ],
    [
      'What should we fix first?',
      s.call
        ? s.owner
          ? 'Test that the call happens in practice, and keep evidence of each one.'
          : 'Name the person who owns the call, and keep evidence that it took place.'
        : `Confirm every bank detail change through a contact already on record${s.owner ? '.' : ', and name the person who owns that step.'}`,
    ],
  ];
}

const NAMES = Object.fromEntries(LAYERS.map((layer) => [layer.id, layer.name]));
const SIZE = 190;
const GAP = 80;
const VIEW = { x: -168, y: -304, w: 336, h: 478 };
/** Where each layer's right-hand corner falls, as a share of the drawing's height. */
const levelOf = (index: number) => ((SIZE * 0.707 * 0.577 - (LAYERS.length - 1 - index) * GAP * 0.816 - VIEW.y) / VIEW.h) * 100;
/** How far the corners of a glass floor are rounded. */
const BEND = 16;
/** The request passes digital, procurement and people on its way to the payment run. A call stops it at procurement. */
const STOPS = 3;

export function ManagementView() {
  const [settings, setSettings] = useState<Settings>(START);
  const [said, setSaid] = useState('');
  const base = useId();
  const drawing = useRef<HTMLDivElement>(null);
  const { p, yaw } = useSceneMotion(drawing, { arrive: true });

  const result = outcome(settings);
  const operating = LAYERS.map((layer) => CONTROLS.some((control) => control.layer === layer.id && settings[control.id]));
  const eased = useEase([...operating.map((on) => (on ? 1 : 0)), result.held ? 1 / STOPS : 1]);
  const reach = eased[LAYERS.length];
  const changed = CONTROLS.some((control) => settings[control.id] !== START[control.id]);

  const apply = (next: Settings) => {
    setSettings(next);
    setSaid(outcome(next).title);
  };
  const flip = (id: ControlId) => apply({ ...settings, [id]: !settings[id] });

  const gap = mix(9, GAP, part(p, 0, 0.6));
  const height = (index: number) => (LAYERS.length - 1 - index) * gap;
  const path = LAYERS.slice(0, STOPS + 1).map((_, index) => [166, 166, height(index) + 9] as const);

  const draw = (k: Kit) => [
    ...[...LAYERS].reverse().map((layer) => {
      const index = LAYERS.indexOf(layer);
      const z = height(index);
      const ready = p > 0.7;
      const on = operating[index] && ready;
      const lost = layer.id === 'finance' && !result.held && ready;
      const out = eased[index] * 22 * part(p, 0.6, 1);
      const dim = ready && !on && !lost;
      return (
        <g key={layer.id}>
          {k.group(layer.id, () => [
            k.box({ x: 0, y: out, z, w: SIZE, d: SIZE, h: k.solid ? 4 : 6, dim: dim && !k.solid, m: 'glass', r: BEND }),
            ...(k.solid ? [k.fine((t) => rail(t, [1, out + 1, SIZE - 2, SIZE - 2], z + 2, BEND - 1, 2, { m: lost ? 'danger' : on ? 'mark' : 'slate' }))] : []),
            ...processObject(k, layer.id, k.solid ? 92 : 84, (k.solid ? 92 : 80) + out, z + (k.solid ? 5 : 6), on, dim, 1.36),
          ])}
        </g>
      );
    }),
    <g key="route">{k.route(path, reach * part(p, 0.6, 1), result.held ? 'mark' : 'danger')}</g>,
  ];

  return (
    <figure className={styles.view} data-management-view data-held={result.held} aria-labelledby={`${base}-title`}>
      {/* Below a laptop width the model stays in view above the switches that change it. */}
      <div className={styles.play}>
        <div className={styles.cutaway}>
          <div ref={drawing} className={styles.model}>
            <Stage view={VIEW} yaw={yaw} lens={0} draw={draw} names={NAMES} turn onPick={(id) => {
              const control = CONTROLS.find((item) => item.layer === id);
              if (control) flip(control.id);
            }}>
              {LAYERS.map((layer, index) => {
                const y = 77.5 - height(index) * 0.816;
                return <line key={layer.id} className={styles.leader} x1={130} y1={y} x2={VIEW.x + VIEW.w} y2={y} data-on={operating[index] || undefined} opacity={part(p, 0.7, 1)} />;
              })}
            </Stage>
          </div>
          <dl className={styles.layers} style={{ opacity: part(p, 0.6, 1) }}>
            {LAYERS.map((layer, index) => (
              <div key={layer.id} className={styles.layer} style={{ '--level': `${levelOf(index)}%` } as React.CSSProperties}>
                <dt>{layer.name}</dt>
                <dd data-on={operating[index] || undefined} data-lost={(layer.id === 'finance' && !result.held) || undefined}>
                  <span>{layer.fact(settings)}</span>
                </dd>
              </div>
            ))}
          </dl>
          {/* The same words head the explanation below, where they are read out. Here they travel with the model. */}
          <p className={styles.carried} aria-hidden="true">
            {/* Each result keeps its place, so the strip has one height and the switches below it never move. */}
            {Object.values(TITLES).map((title) => (
              <span key={title} data-shown={title === result.title || undefined}>{title}</span>
            ))}
          </p>
        </div>

        <div className={styles.case}>
          <figcaption>
            <h2 id={`${base}-title`}>A supplier asks to change its bank details.</h2>
            <p>
              Fictional example. Method illustration using example processes and controls. This is not an assessment result.
            </p>
          </figcaption>

          <div id={`${base}-outcome`} className={styles.outcome}>
            <p className={styles.outcomeTitle}>{result.title}</p>
            <p className={styles.outcomeText}>{result.text}</p>
          </div>

          <fieldset className={styles.controls}>
            <legend>Switch a control on or off to see what changes</legend>
            {CONTROLS.map((control) => (
              <label key={control.id} className={styles.control}>
                <input type="checkbox" role="switch" checked={settings[control.id]} onChange={() => flip(control.id)} aria-describedby={`${base}-outcome`} />
                <span className={styles.controlText}>
                  <span className={styles.controlLabel}>{control.label}</span>
                  <span className={styles.where}>{control.where}</span>
                </span>
                <span className={styles.state} aria-hidden="true">{settings[control.id] ? 'On' : 'Off'}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" className={styles.reset} disabled={!changed} onClick={() => apply(START)}>
            Return to the original request
          </button>
          <p className="sr-only" role="status">{said}</p>
        </div>
      </div>

      <div className={styles.readings}>
        <h3>Three questions leadership should be able to answer</h3>
        <dl>
          {readings(settings).map(([question, answer]) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  );
}
