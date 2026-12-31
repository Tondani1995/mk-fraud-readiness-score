'use client';

import { useRef } from 'react';
import { mix, part, type Kit } from '@/components/website/scenes/iso';
import { record } from '@/components/website/scenes/solidScenes';
import { Stage } from '@/components/website/scenes/Stage';
import { useSceneMotion } from '@/components/website/scenes/useSceneMotion';
import styles from './RelationshipScene.module.css';

/**
 * Three records held in three systems, and the one value they share. The records are a readable
 * list; the drawing lifts them apart and runs a single line through the value. Only the drawing follows
 * the scroll: the words are always fully legible, wherever the reader stops.
 */
const RECORDS = [
  { system: 'Supplier master', record: 'New bank account on an existing supplier', field: 'Account ending 0926' },
  { system: 'Payroll', record: 'Salary paid to an employee household', field: 'Account ending 0926' },
  { system: 'Tender register', record: 'Evaluator on six tenders for that supplier', field: 'Same employee' },
] as const;
const NAMES = Object.fromEntries(RECORDS.map((item, i) => [`record${2 - i}`, item.system]));
const SPREAD = 156;
const VIEW = { x: -118, y: -274, w: 266, h: 412 };
const level = (index: number) => ((190 * 0.408 - (2 - index) * SPREAD * 0.816 - VIEW.y) / VIEW.h) * 100;

export function RelationshipScene({ arrive = false }: { arrive?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { p, yaw } = useSceneMotion(ref, { arrive, to: 0.3 });
  const gap = mix(14, SPREAD, part(p, 0, 0.55));
  const draw = (k: Kit) => [0, 1, 2].map((i) => {
    const z = i * gap;
    const marked = part(p, 0.45 + (2 - i) * 0.08, 0.65 + (2 - i) * 0.08);
    return (
      <g key={i}>
        {k.group(`record${i}`, () => {
          if (k.solid) { record(k, z, marked); return null; }
          return [
            k.box({ x: 0, y: 0, z, w: 190, d: 150, h: 6 }),
            ...[22, 42, 106, 126].map((row, n) => k.rule(20, row, [150, 110, 130, 96][(n + i) % 4], row, z + 6)),
            k.mark(18, 62, 152, 24, z + 6, marked),
          ];
        })}
        {i > 0 ? k.route([[150, 74, z + 8], [150, 74, z - gap + 8]], part(p, 0.6 + (2 - i) * 0.18, 0.8 + (2 - i) * 0.18)) : null}
      </g>
    );
  });
  return (
    <figure className={styles.figure}>
      <div className={styles.stage}>
        <div ref={ref}>
          <Stage view={VIEW} yaw={yaw} lens={0} draw={draw} names={NAMES} turn />
        </div>
        <ol className={styles.records}>
          {RECORDS.map((item, index) => (
            <li key={item.system} style={{ '--level': `${level(index)}%` } as React.CSSProperties}>
              <p className="mk-label">{item.system}</p>
              <p>{item.record}</p>
              <p className="mt-1.5 text-mk-navy"><span className="mk-marked font-medium">{item.field}</span></p>
            </li>
          ))}
        </ol>
      </div>
      <figcaption>Fictional records. A shared value is a reason to ask a question, and it does not establish misconduct.</figcaption>
    </figure>
  );
}
