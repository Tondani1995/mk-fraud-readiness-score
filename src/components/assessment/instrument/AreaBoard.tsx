'use client';

import { useEffect, useState } from 'react';
import { areaIcon } from '@/components/ui/MkIcon';
import { kit, type Kit } from '@/components/website/scenes/iso';
import { model, modelFor, settled } from '@/components/website/scenes/models';
import { Stage } from '@/components/website/scenes/Stage';
import { useEase } from '@/components/website/scenes/useSceneMotion';
import styles from './AreaBoard.module.css';

/** `done` is the share of an area that has been answered. It never carries an answer or a score. */
export type BoardArea = { id: string; name: string; done: number };

const PLOT = 84;
const PITCH = 98;
const YAW = 45;
/** Plots left empty by a board of this many columns. */
const spare = (count: number, columns: number) => (columns - (count % columns)) % columns;
/** What stands on a plot before it is worked on: a pale outline of what is to come. */
const START = 0.34;

/**
 * The areas of the assessment as plots on one board. An area is pale until it is reached, is built up
 * as its questions are answered, and stands complete once they are. With `current` the view stays on
 * that plot and travels when the area changes. The list beside it says the same in words.
 */
export function AreaBoard({ areas, current, scanning = false, className = '' }: { areas: readonly BoardArea[]; current?: string | null; scanning?: boolean; className?: string }) {
  const columns = areas.length < 4 ? Math.max(1, areas.length) : [4, 3, 5].reduce((best, n) => (spare(areas.length, n) < spare(areas.length, best) ? n : best));
  const rows = Math.max(1, Math.ceil(areas.length / columns));
  const at = Math.max(0, areas.findIndex((area) => area.id === current));
  const focus = current != null;
  const place = (index: number) => [(index % columns) * PITCH + PLOT / 2, Math.floor(index / columns) * PITCH + PLOT / 2] as const;
  const [fx, fy, ...built] = useEase([...place(at), ...areas.map((area) => settled(modelFor(areaIcon(area.name)), area.done > 0 || area.id === current ? START + (1 - START) * Math.min(1, area.done) : START))]);
  const sweep = useSweep(scanning);

  const flat = kit(YAW);
  const width = columns * PITCH - (PITCH - PLOT); const depth = rows * PITCH - (PITCH - PLOT);
  const [cx, cy] = flat.at(fx, fy, 20);
  const left = flat.at(-6, depth + 6)[0]; const right = flat.at(width + 6, -6)[0];
  const top = flat.at(-6, -6, 52)[1]; const bottom = flat.at(width + 6, depth + 6, -6)[1];
  const view = focus ? { x: cx - 98, y: cy - 66, w: 196, h: 132 } : { x: left, y: top, w: right - left, h: bottom - top };

  const draw = (k: Kit) => {
    const order = areas.map((_, index) => index);
    // The plot being read about is described first, so the board turns about it.
    if (k.solid && focus) order.sort((a, b) => Number(b === at) - Number(a === at));
    return [
      focus ? null : k.box({ x: -6, y: -6, z: -9, w: width + 12, d: depth + 12, h: 4, m: 'mist', s: 'grid', b: 1.2 }),
      ...order.map((index) => {
        const area = areas[index];
        const [x, y] = place(index);
        const here = focus && index === at;
        const reached = here || area.done > 0;
        const grown = built[index] ?? 0;
        return k.group(area.id, () => [
          k.box({ x: x - PLOT / 2, y: y - PLOT / 2, z: -5, w: PLOT, d: PLOT, h: 5, m: here ? 'mark' : 'white', b: 1.4, on: here }),
          model(k, modelFor(areaIcon(area.name)), x, y, 0, { size: 0.94, t: grown, dim: !reached }),
        ]);
      }),
      scanning ? k.box({ x: sweep * width - 1, y: -4, z: 0, w: 1.6, d: depth + 8, h: 62, m: 'glass', b: 0.2 }) : null,
      scanning ? k.box({ x: sweep * width - 2.4, y: -6, z: 62, w: 4.8, d: depth + 12, h: 4, m: 'mark', b: 0.8, on: true }) : null,
    ];
  };
  const names = Object.fromEntries(areas.map((area) => [area.id, `${area.name}: ${area.done >= 1 ? 'complete' : area.id === current || area.done > 0 ? 'in progress' : 'not started'}`]));
  if (!areas.length) return null;
  return (
    <div className={`${styles.board} ${className}`} data-focus={focus || undefined} data-area-board>
      <Stage name="area-board" view={view} yaw={YAW} draw={draw} names={names} />
    </div>
  );
}

/** A slow pass across the board while a result is prepared. Still, at the middle, with reduced motion. */
function useSweep(active: boolean) {
  const [at, setAt] = useState(0.5);
  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0; let from = 0;
    const step = (time: number) => {
      from ||= time;
      setAt(0.5 - Math.cos((time - from) / 1400) / 2);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return at;
}
