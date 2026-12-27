'use client';

import { useEffect, useRef, useState } from 'react';
import type { MkIconName } from '@/components/ui/MkIcon';
import { model, modelFor, type ModelName } from './models';
import { Stage } from './Stage';
import { useEase, useSceneMotion } from './useSceneMotion';

/** Objects that lie flat are shown closer, so every icon carries the same weight. */
const FLAT: readonly ModelName[] = ['document', 'privateLink', 'recorded', 'identification', 'payment'];
const ROW = 'a, li, article, dl > div, .mk-sheet-margin';

/**
 * The larger MK icon: the object itself, lit and solid, in the same materials as the models. It is put
 * together as it comes into view, follows the pointer with the scene beside it, and turns towards the
 * reader when its own row is pointed at, focused or current.
 */
export function ObjectIcon({ name, active = false, className = '' }: { name: MkIconName; active?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { p, yaw } = useSceneMotion(ref, { arrive: true });
  const [near, setNear] = useState(false);
  const [turn] = useEase([near || active ? 1 : 0]);
  useEffect(() => {
    const row = ref.current?.closest(ROW);
    if (!row) return;
    const on = (event: Event) => { if ((event as PointerEvent).pointerType !== 'touch') setNear(true); };
    const off = () => setNear(false);
    row.addEventListener('pointerenter', on);
    row.addEventListener('pointerleave', off);
    row.addEventListener('focusin', on);
    row.addEventListener('focusout', off);
    return () => {
      row.removeEventListener('pointerenter', on);
      row.removeEventListener('pointerleave', off);
      row.removeEventListener('focusin', on);
      row.removeEventListener('focusout', off);
    };
  }, []);
  const id = modelFor(name);
  const view = FLAT.includes(id) ? { x: -50, y: -60, w: 100, h: 100 } : { x: -58, y: -76, w: 116, h: 116 };
  return (
    <div ref={ref} aria-hidden="true" data-object-icon={name} className={`mk-object ${className}`}>
      <Stage
        name={`icon-${id}`}
        view={view}
        yaw={yaw - turn * 30}
        raised={near || active ? id : null}
        className="h-full"
        draw={(k) => k.group(id, () => model(k, id, 0, 0, 0, { on: true, t: p }))}
      />
    </div>
  );
}
