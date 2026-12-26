'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { mix, part, type Kit } from '@/components/website/scenes/iso';
import { rail } from '@/components/website/scenes/models';
import { processObject, type ProcessId } from '@/components/website/scenes/scenes';
import { useEase, useSceneMotion } from '@/components/website/scenes/useSceneMotion';
import { Stage } from '@/components/website/scenes/Stage';
import styles from './ManagementView.module.css';

/**
 * The organisation in layers.
 *
 * One ordinary supplier change request passes through five parts of an organisation. Choosing one of
 * the three questions leadership should be able to answer draws out the layers that bear on it and
 * sets out the management reading. The case is fictional, carries no organisation's evidence and
 * shows no score.
 */
type Fact = { id: string; label: string; value: string };
const LAYERS: readonly { id: ProcessId; name: string; facts: readonly Fact[] }[] = [
  {
    id: 'digital',
    name: 'Digital channels',
    facts: [
      { id: 'received', label: 'Request received', value: 'By email, Thursday 16:42' },
      { id: 'confirmed', label: 'Change confirmed by', value: 'Reply to the same email' },
    ],
  },
  { id: 'procurement', name: 'Procurement', facts: [{ id: 'change', label: 'Change requested', value: 'New bank account, ending 0926' }] },
  { id: 'people', name: 'People', facts: [{ id: 'approved', label: 'Approved by', value: 'Accounts payable supervisor' }] },
  { id: 'finance', name: 'Finance', facts: [{ id: 'payment', label: 'Next payment due', value: 'R486 200, Friday payment run' }] },
  { id: 'governance', name: 'Governance', facts: [{ id: 'owner', label: 'Owner of the check', value: 'No one named' }] },
];

const READINGS: readonly { question: string; marks: readonly string[]; note: string }[] = [
  {
    question: 'Where does our fraud exposure actually sit?',
    marks: ['change', 'payment'],
    note: 'An ordinary record change decides where the next payment goes. The exposure sits here, a day before the payment run that would normally attract the attention.',
  },
  {
    question: 'Do the controls we have genuinely cover it?',
    marks: ['confirmed', 'approved'],
    note: 'Two controls operated, and the record looks complete. Both relied on the same email, so the supplier was never contacted independently.',
  },
  {
    question: 'What should we fix first?',
    marks: ['received', 'owner'],
    note: 'Confirm every bank detail change through a contact already on record, name the person who owns that step, and keep evidence that it took place.',
  },
];

/** The question each layer has most to say about, so choosing a layer opens it. */
const OPENS: Record<ProcessId, number> = { digital: 1, procurement: 0, people: 1, finance: 0, governance: 2 };
const NAMES = Object.fromEntries(LAYERS.map((layer) => [layer.id, layer.name]));
const SIZE = 190;
const GAP = 80;
const VIEW = { x: -168, y: -304, w: 336, h: 478 };
/** Where each layer's right-hand corner falls, as a share of the drawing's height. */
const levelOf = (index: number) => ((SIZE * 0.707 * 0.577 - (LAYERS.length - 1 - index) * GAP * 0.816 - VIEW.y) / VIEW.h) * 100;

/** How far the corners of a glass floor are rounded. */
const BEND = 16;
/** The rail round one glass floor. */
const floor = (k: Kit, z: number, out: number, on: boolean) => [
  k.fine((t) => rail(t, [1, out + 1, SIZE - 2, SIZE - 2], z + 2, BEND - 1, 2, { m: on ? 'mark' : 'slate' })),
];

export function ManagementView({ children }: { children?: ReactNode }) {
  const [active, setActive] = useState(0);
  const base = useId();
  const drawing = useRef<HTMLDivElement>(null);
  const { p, yaw } = useSceneMotion(drawing, { arrive: true });
  const marks = READINGS[active].marks;
  const marked = LAYERS.map((layer) => layer.facts.some((fact) => marks.includes(fact.id)));
  const drawnOut = useEase(marked.map((on) => (on ? 1 : 0)));

  const gap = mix(9, GAP, part(p, 0, 0.6));
  const height = (index: number) => (LAYERS.length - 1 - index) * gap;

  const draw = (k: Kit) => [...LAYERS].reverse().map((layer) => {
    const index = LAYERS.indexOf(layer);
    const z = height(index);
    const out = drawnOut[index] * 26 * part(p, 0.6, 1);
    const on = marked[index] && p > 0.7;
    const dim = p > 0.7 && !marked[index];
    return (
      <g key={layer.id}>
        {k.group(layer.id, () => [
          k.box({ x: 0, y: out, z, w: SIZE, d: SIZE, h: k.solid ? 4 : 6, dim: dim && !k.solid, m: 'glass', r: BEND }),
          ...(k.solid ? floor(k, z, out, marked[index] && p > 0.7) : []),
          ...processObject(k, layer.id, k.solid ? 92 : 84, (k.solid ? 92 : 80) + out, z + (k.solid ? 5 : 6), on, dim, 1.36),
        ])}
        {index < LAYERS.length - 1
          ? k.route([[160, 160, z + 8], [160, 160, height(index + 1) + 8]], index === LAYERS.length - 2 ? 0 : part(p, 0.55 + index * 0.12, 0.72 + index * 0.12))
          : null}
      </g>
    );
  });

  return (
    <figure className={styles.view} data-management-view data-state={active} aria-labelledby={`${base}-title`}>
      <div className={styles.statement}>{children}</div>

      <div className={styles.cutaway}>
        <div ref={drawing} className={styles.model}>
          <Stage view={VIEW} yaw={yaw} lens={0} draw={draw} names={NAMES} onPick={(id) => setActive(OPENS[id as ProcessId])} turn>
            {LAYERS.map((layer, index) => {
              const y = 77.5 - height(index) * 0.816;
              return <line key={layer.id} className={styles.leader} x1={130} y1={y} x2={VIEW.x + VIEW.w} y2={y} data-on={marked[index] || undefined} opacity={part(p, 0.7, 1)} />;
            })}
          </Stage>
        </div>
        <dl className={styles.layers} style={{ opacity: part(p, 0.6, 1) }}>
          {LAYERS.map((layer, index) => (
            <div key={layer.id} className={styles.layer} data-marked={marked[index]} style={{ '--level': `${levelOf(index)}%` } as React.CSSProperties}>
              <dt>{layer.name}</dt>
              {layer.facts.map((fact) => (
                <dd key={fact.id} data-marked={marks.includes(fact.id)}>
                  <span className={styles.factLabel}>{fact.label}: </span>
                  <span className={styles.factValue}>{fact.value}</span>
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.readings}>
        <h2 id={`${base}-title`} className={styles.readingsTitle}>Three questions leadership should be able to answer</h2>
        <div className={styles.questions}>
          {READINGS.map((reading, index) => {
            const open = active === index;
            return (
              <div key={reading.question} className={styles.reading} data-open={open}>
                <h3>
                  <button type="button" aria-expanded={open} aria-controls={`${base}-note-${index}`} onClick={() => setActive(index)}>
                    {reading.question}
                  </button>
                </h3>
                <div id={`${base}-note-${index}`} className={styles.note} hidden={!open}>
                  <p>{reading.note}</p>
                  <p className="sr-only">
                    Marked in the example: {LAYERS.filter((_, i) => reading.marks.some((id) => LAYERS[i].facts.some((fact) => fact.id === id))).map((layer) => layer.name).join(' and ')}.
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <figcaption className={styles.caption}>
        Fictional supplier change request. Method illustration using example processes and controls. This is not an assessment result.
      </figcaption>
    </figure>
  );
}
