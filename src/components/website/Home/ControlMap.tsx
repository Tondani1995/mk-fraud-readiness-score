'use client';

import { useRef, useState } from 'react';
import type { MkIconName } from '@/components/ui/MkIcon';
import { part, type Kit } from '@/components/website/scenes/iso';
import { rail } from '@/components/website/scenes/models';
import { processObject, type ProcessId } from '@/components/website/scenes/scenes';
import { ObjectIcon } from '@/components/website/scenes/ObjectIcon';
import { useSceneMotion } from '@/components/website/scenes/useSceneMotion';
import { Stage } from '@/components/website/scenes/Stage';
import styles from './ControlMap.module.css';

/**
 * Ordinary processes, the decision inside each that matters for fraud, and the control around it.
 * Each control is drawn as a boundary around its own process. The marked ground between them is what
 * no single control covers, and the last step draws one boundary around all of it.
 */
type Row = { id: ProcessId; process: string; decision: string; control: string; icon: MkIconName; at: readonly [number, number] };
const REGISTER: readonly Row[] = [
  { id: 'finance', process: 'Finance', decision: 'Releasing a payment', control: 'Payment approvals', icon: 'payment', at: [12, 12] },
  { id: 'people', process: 'People', decision: 'Delegating authority', control: 'Access and authority', icon: 'people', at: [146, 12] },
  { id: 'procurement', process: 'Procurement', decision: 'Appointing a supplier', control: 'Supplier checks', icon: 'thirdParty', at: [280, 12] },
  { id: 'digital', process: 'Digital channels', decision: 'Onboarding a customer', control: 'Identity and onboarding', icon: 'digital', at: [213, 146] },
  { id: 'governance', process: 'Governance', decision: 'Permitting an exception', control: 'Ownership and oversight', icon: 'governance', at: [79, 146] },
];
const NAMES = Object.fromEntries(REGISTER.map((row) => [row.id, `${row.process}: ${row.control}`]));
const CELL = 92;
const GROUND = { w: 384, d: 250 };
/** The open ground between neighbouring controls: x, y, width, depth. */
const GAPS = [[104, 48, 42, 20], [238, 48, 42, 20], [276, 104, 20, 42], [171, 182, 42, 20]] as const;

function boundary(k: Kit, x: number, y: number, w: number, d: number, h: number, front: boolean, on = false) {
  const side = { z: 6, h, on, lit: on };
  if (k.solid) {
    if (front) return [];
    // A control is a glazed barrier with a rail along its top: it can be seen through, and it has edges.
    const colour = on ? ('mark' as const) : ('navy' as const);
    const tall = h * (on ? 1 : 1.5);
    const bend = Math.min(16, w / 5);
    const run = bend + 1;
    k.fine((t) => {
      rail(t, [x + 1, y + 1, w - 2, d - 2], 6 + tall + 1, bend, on ? 1.7 : 1.3, { m: colour });
      for (const [px, py] of [[x, y], [x + w, y], [x, y + d], [x + w, y + d]]) {
        const cut = bend * 0.293 + 1; const cx = px + (px === x ? cut : -cut); const cy = py + (py === y ? cut : -cut);
        t.rod([cx, cy, 7], [cx, cy, 6 + tall + 1], on ? 1.4 : 1.1, { m: colour });
      }
    });
    return [[x + run, y, w - 2 * run, 1.6], [x + run, y + d - 1.6, w - 2 * run, 1.6], [x, y + run, 1.6, d - 2 * run], [x + w - 1.6, y + run, 1.6, d - 2 * run]].map(([a, b, c, e]) =>
      k.box({ x: a, y: b, z: 6, w: c, d: e, h: tall, m: 'glass' }));
  }
  return front
    ? [k.box({ ...side, x, y: y + d - 3, w, d: 3 }), k.box({ ...side, x: x + w - 3, y, w: 3, d })]
    : [k.box({ ...side, x, y, w, d: 3 }), k.box({ ...side, x, y, w: 3, d })];
}

export function ControlMap() {
  const list = useRef<HTMLUListElement>(null);
  const { p, yaw } = useSceneMotion(list, { track: true });
  const [pointed, setPointed] = useState<number | null>(null);
  const reached = Math.min(REGISTER.length - 1, Math.floor(p / 0.17));
  const assembled = part(p, 0.86, 1);
  const current = pointed ?? (assembled > 0.5 ? null : reached);
  const draw = (k: Kit) => [
    k.box({ x: 0, y: 0, w: GROUND.w, d: GROUND.d, h: 6 }),
    ...GAPS.map(([x, y, w, d], i) => k.mark(x, y, w, d, 6, part(p, 0.12 + i * 0.17, 0.24 + i * 0.17))),
    assembled > 0 ? boundary(k, 0, 0, GROUND.w, GROUND.d, 26 * assembled, false, true) : null,
    ...REGISTER.map((row, index) => {
      const [x, y] = row.at;
      const on = current === null || current === index;
      const seen = pointed !== null || index <= reached;
      return (
        <g key={row.id}>
          {boundary(k, x, y, CELL, CELL, seen ? 13 : 5, false)}
          {processObject(k, row.id, x + 46, y + 46, 6, on, !on)}
          {boundary(k, x, y, CELL, CELL, seen ? 13 : 5, true)}
        </g>
      );
    }),
    assembled > 0 ? boundary(k, 0, 0, GROUND.w, GROUND.d, 26 * assembled, true, true) : null,
  ];

  return (
    <div className={styles.map}>
      <div className={styles.drawing}>
        <Stage
          name="control-map"
          view={{ x: -182, y: -44, w: 456, h: 316 }}
          yaw={yaw}
          draw={draw}
          names={NAMES}
          raised={current === null ? null : REGISTER[current].id}
          onHover={(id) => setPointed(id ? REGISTER.findIndex((row) => row.id === id) : null)}
        />
      </div>
      <ul ref={list} className={styles.rows} aria-label="Example processes, the fraud-relevant decision inside each and the control around it">
        {REGISTER.map((row, index) => (
          <li key={row.id} data-current={current === index || undefined} onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(index)} onPointerLeave={() => setPointed(null)}>
            <ObjectIcon name={row.icon} active={current === index} />
            <div>
              <h3>{row.process}</h3>
              <dl>
                <div><dt>Decision inside it</dt><dd>{row.decision}</dd></div>
                <div><dt>Control around it</dt><dd>{row.control}</dd></div>
              </dl>
            </div>
          </li>
        ))}
        <li className={styles.assembled} data-current={assembled > 0.5 || undefined}>
          <span>The assembled view</span>
          <strong>Is the organisation ready, across all of them?</strong>
        </li>
      </ul>
    </div>
  );
}
