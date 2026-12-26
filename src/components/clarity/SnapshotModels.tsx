'use client';

import { areaIcon } from '@/components/ui/MkIcon';
import { kit, type Kit } from '@/components/website/scenes/iso';
import { model, modelFor } from '@/components/website/scenes/models';
import { Stage } from '@/components/website/scenes/Stage';

const STEP = 23;
const SIDE = 20;
const LAYER = 21;

/** A hundred blocks, one for each point. The recorded score is solid and the rest is glass. */
export function ScoreBlocks({ score, onDark = false, className = '' }: { score: number | null; onDark?: boolean; className?: string }) {
  const filled = Math.max(0, Math.min(100, score ?? 0));
  const draw = (k: Kit) => [
    k.box({ x: -10, y: -10, z: -6, w: 5 * STEP + 17, d: 5 * STEP + 17, h: 6, m: 'white', s: 'grid', b: 1.6 }),
    ...Array.from({ length: 100 }, (_, n) => {
      const share = Math.max(0, Math.min(1, filled - n));
      const spot = { x: (n % 5) * STEP, y: Math.floor((n % 25) / 5) * STEP, z: Math.floor(n / 25) * LAYER, w: SIDE, d: SIDE };
      return share > 0
        ? [k.box({ ...spot, h: 18 * share, m: onDark ? 'mark' : 'navy', b: 1.4, on: true }), share < 1 ? k.box({ ...spot, z: spot.z + 18 * share, h: 18 * (1 - share), m: 'glass', b: 0.8, dim: !k.solid }) : null]
        : k.box({ ...spot, h: 18, m: 'glass', b: 1.2, dim: !k.solid });
    }).flat(),
  ];
  return <Stage name="score-blocks" view={{ x: -104, y: -86, w: 208, h: 212 }} yaw={45} draw={draw} turn className={className} />;
}

/** One area: a level from 0 to 100, or an exact count of what was reported. */
export type AreaReading = { id: string; name: string; label: string; detail: string; level?: number | null; gaps: number; inPlace?: number; unknown?: number };

const WIDE = 62;
const ROW_YAW = 24;

/**
 * Every area side by side. A level fills its own column of glass; counted items are stacked as single
 * blocks. Red blocks are the reported gaps, one for each. The list beside it carries the same figures.
 */
export function AreaRow({ areas, selected = null, onPick, className = '' }: { areas: readonly AreaReading[]; selected?: string | null; onPick?: (id: string) => void; className?: string }) {
  const counted = areas.some((area) => area.level === undefined);
  const most = Math.max(1, ...areas.map((area) => area.gaps + (area.inPlace ?? 0) + (area.unknown ?? 0)));
  const unit = counted ? Math.min(15, 100 / most) : 0;
  const tall = counted ? most * unit : 100;
  const width = areas.length * WIDE + 4;
  const draw = (k: Kit) => [
    k.box({ x: 0, y: 0, z: -6, w: width, d: 118, h: 6, m: 'white', s: 'grid', b: 1.4 }),
    ...areas.map((area, i) => {
      const x = 8 + i * WIDE; const on = area.id === selected;
      return k.group(area.id, () => {
        const parts = [on ? k.box({ x: x - 5, y: 3, z: 0, w: WIDE - 6, d: 112, h: 1, m: 'mark', b: 0.3, on: true }) : null];
        if (counted) {
          const kinds = [...Array(area.inPlace ?? 0).fill('navy'), ...Array(area.unknown ?? 0).fill('glass'), ...Array(area.gaps).fill('danger')] as ('navy' | 'glass' | 'danger')[];
          kinds.forEach((m, n) => parts.push(k.box({ x: x + 8, y: 10, z: 1 + n * unit, w: 30, d: 30, h: unit - 1.6, m, b: 0.8 })));
        } else {
          const level = Math.max(0, Math.min(100, area.level ?? 0));
          if (level > 0) parts.push(k.box({ x: x + 9, y: 11, z: 1, w: 28, d: 28, h: level, m: on ? 'mark' : 'navy', b: 1, on }));
          if (k.solid) parts.push(k.box({ x: x + 7, y: 9, z: 1, w: 32, d: 32, h: 101, m: 'glass', b: 0.8 }));
          for (let n = 0; n < area.gaps; n += 1) parts.push(k.box({ x: x + 1 + (n % 4) * 11.5, y: 100 + (Math.floor(n / 4) % 1), z: 1 + Math.floor(n / 4) * 10, w: 9, d: 9, h: 8.6, m: 'danger', b: 0.8 }));
        }
        parts.push(<g key="m">{model(k, modelFor(areaIcon(area.name)), x + 23, 70, 1, { size: 0.52 })}</g>);
        return parts;
      });
    }),
  ];
  const flat = kit(ROW_YAW);
  const left = flat.at(0, 118)[0]; const right = flat.at(width, 0)[0];
  const top = flat.at(0, 0, tall + 34)[1]; const bottom = flat.at(width, 118, -6)[1];
  return (
    <Stage
      name="area-row"
      view={{ x: left, y: top, w: right - left, h: bottom - top }}
      yaw={ROW_YAW}
      lens={0}
      draw={draw}
      names={Object.fromEntries(areas.map((area) => [area.id, `${area.name}: ${area.detail}`]))}
      onPick={onPick}
      tags={areas.map((area, i) => ({ id: area.id, at: [8 + i * WIDE + 23, 25, (counted ? (area.gaps + (area.inPlace ?? 0) + (area.unknown ?? 0)) * unit : 102) + 20] as const, content: area.label, active: area.id === selected }))}
      className={className}
    />
  );
}
