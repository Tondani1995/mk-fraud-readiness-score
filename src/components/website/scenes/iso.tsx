import type { ReactNode } from 'react';
import styles from './Scene.module.css';

/**
 * The line-drawing kit. Every MK scene is described once, from the same few solids. This kit draws it
 * as vector lines for the served page and for any device without 3D. The kit in solid.ts builds the
 * same description as a lit model.
 */
export type Point = readonly [number, number];
/** What a solid is made of. The line drawing leaves every material white. */
export type Material = 'white' | 'stone' | 'paper' | 'navy' | 'ink' | 'slate' | 'mist' | 'steel' | 'glass' | 'mark' | 'timber' | 'danger' | 'leaf' | 'dark' | 'skinA' | 'skinB' | 'skinC'
  | 'wood' | 'bark' | 'leafB' | 'lawn' | 'card' | 'sand' | 'brick' | 'gold' | 'note' | 'ochre' | 'olive' | 'denim' | 'clay' | 'camel' | 'charcoal' | 'shirt' | 'hair' | 'safety' | 'pipe' | 'tyre';
/** What is printed on it or moulded into it. */
export type Surface = 'ribs' | 'glazed' | 'screen' | 'flutes' | 'coins' | 'timber' | 'crate' | 'page' | 'rack' | 'keys' | 'masonry' | 'grid';
/** `b` is how far edges roll and `r` how round corners are. Left out, both follow the size of the part. */
export type Finish = { m?: Material; s?: Surface; b?: number; r?: number; yaw?: number; pitch?: number; taper?: number };
type Solid = { x: number; y: number; z?: number; on?: boolean; dim?: boolean };
type BoxSpec = Solid & Finish & { w: number; d: number; h: number; lit?: boolean };
type DrumSpec = Solid & Finish & { r: number; h: number };
type PersonSpec = Solid & {
  size?: number; suit?: Material; face?: number;
  /** Dressed for a building site or a yard: a high-visibility vest and a hard hat. */
  site?: boolean;
  /** Which person this is. Needed only by someone who walks, so they stay the same person on the way. */
  who?: number;
};

/** Natural colours the line drawing washes in. Everything else is left as paper. */
const WASH: readonly Material[] = ['timber', 'wood', 'lawn', 'sand', 'brick', 'card', 'gold', 'denim', 'ochre', 'olive'];
const wash = (m?: Material) => (m && WASH.includes(m) ? m : undefined);

const TILT = 0.577;
const RISE = 0.816;

/** Shapes only a lit model has. Handed to `fine`. */
export type Tools = {
  ball: (x: number, y: number, z: number, r: number, look?: Finish & { dim?: boolean }) => void;
  rod: (a: readonly [number, number, number], b: readonly [number, number, number], r: number, look?: Finish & { dim?: boolean }) => void;
  /** Sets a part down in its place: absent at 0, resting at 1. */
  land: (t: number, draw: () => unknown) => void;
  /** Draws a part at another size, about a point on the ground. */
  sized: (f: number, about: readonly [number, number, number], draw: () => unknown) => void;
};

/** Progress of one part of a scene, eased, from the progress of the whole. */
export function part(p: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function kit(yaw: number) {
  const angle = (yaw * Math.PI) / 180;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const at = (x: number, y: number, z = 0): Point => [x * c - y * s, (x * s + y * c) * TILT - z * RISE];
  const path = (points: readonly Point[], close = true) =>
    `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;
  let count = 0;
  const key = () => `s${(count += 1)}`;

  /** A block. `on` lays the examiner's mark across its top face; `lit` also marks the front of a thin one. */
  const box = ({ x, y, z = 0, w, d, h, r, on, dim, lit, m }: BoxSpec): ReactNode => {
    if (h <= 0.05) return null;
    const t = z + h;
    // Corners are rounded as they are on the lit model, in proportion to the part.
    const middle = [w, d, h].sort((a, b) => a - b)[1];
    const bend = Math.min(r ?? (h <= 10 && w * d > 12000 ? 14 : Math.min(8, middle * 0.15)), w / 2, d / 2);
    const out = [x + w, y + d] as const;
    const p = (px: number, py: number, pz: number) => at(px, py, pz).map((v) => v.toFixed(1)).join(' ');
    /** The middle of a rounded corner, and the bend that leads from it to where the straight side begins. */
    const turn = (cx: number, cy: number, sx: number, sy: number, pz: number) => ({
      mid: p(cx + (sx * bend) / 4, cy + (sy * bend) / 4, pz),
      alongX: `Q${p(cx + (sx * bend) / 2, cy, pz)} ${p(cx + sx * bend, cy, pz)}`,
      alongY: `Q${p(cx, cy + (sy * bend) / 2, pz)} ${p(cx, cy + sy * bend, pz)}`,
      fromX: `L${p(cx + sx * bend, cy, pz)}Q${p(cx + (sx * bend) / 2, cy, pz)} ${p(cx + (sx * bend) / 4, cy + (sy * bend) / 4, pz)}`,
      fromY: `L${p(cx, cy + sy * bend, pz)}Q${p(cx, cy + (sy * bend) / 2, pz)} ${p(cx + (sx * bend) / 4, cy + (sy * bend) / 4, pz)}`,
    });
    const side = (pz: number) => ({ left: turn(x, out[1], 1, -1, pz), front: turn(out[0], out[1], -1, -1, pz), right: turn(out[0], y, -1, 1, pz) });
    const lower = side(z);
    const upper = side(t);
    const round = `M${p(x + bend, y, t)}L${p(out[0] - bend, y, t)}Q${p(out[0], y, t)} ${p(out[0], y + bend, t)}L${p(out[0], out[1] - bend, t)}Q${p(out[0], out[1], t)} ${p(out[0] - bend, out[1], t)}L${p(x + bend, out[1], t)}Q${p(x, out[1], t)} ${p(x, out[1] - bend, t)}L${p(x, y + bend, t)}Q${p(x, y, t)} ${p(x + bend, y, t)}Z`;
    return (
      <g key={key()} className={styles.solid} data-on={on || undefined} data-dim={dim || undefined} data-lit={(on && lit) || undefined} data-danger={m === 'danger' || undefined} data-wash={wash(m)}>
        <path className={styles.left} d={`M${lower.left.mid}${lower.left.alongX}${lower.front.fromX}L${upper.front.mid}${upper.front.alongX}${upper.left.fromX}Z`} />
        <path className={styles.right} d={`M${lower.front.mid}${lower.front.alongY}${lower.right.fromY}L${upper.right.mid}${upper.right.alongY}${upper.front.fromY}Z`} />
        <path className={styles.top} d={round} />
      </g>
    );
  };

  /** A drum: tanks, tables and the body of a person. */
  const drum = ({ x, y, z = 0, r, h, on, dim, m }: DrumSpec): ReactNode => {
    if (h <= 0.05) return null;
    const [cx, base] = at(x, y, z);
    const top = base - h * RISE;
    const ry = r * TILT;
    return (
      <g key={key()} className={styles.solid} data-on={on || undefined} data-dim={dim || undefined} data-wash={wash(m)}>
        <path className={styles.left} d={`M${cx - r} ${top}V${base}A${r} ${ry} 0 0 0 ${cx + r} ${base}V${top}`} />
        <ellipse className={styles.top} cx={cx} cy={top} rx={r} ry={ry} />
      </g>
    );
  };

  const person = ({ x, y, z = 0, on, dim, size = 1 }: PersonSpec): ReactNode => {
    const [cx, cy] = at(x, y, z + 40 * size);
    return (
      <g key={key()}>
        {drum({ x, y, z, r: 11 * size, h: 27 * size, dim })}
        <circle className={styles.head} data-on={on || undefined} data-dim={dim || undefined} cx={cx} cy={cy} r={8.5 * size} />
      </g>
    );
  };

  /** A ruled line lying on a surface. */
  const rule = (x1: number, y1: number, x2: number, y2: number, z: number, faint = true): ReactNode => (
    <path key={key()} className={faint ? styles.faint : styles.line} d={path([at(x1, y1, z), at(x2, y2, z)], false)} />
  );

  /** A marked area lying on a surface, laid down from one end as it is reached. */
  const mark = (x: number, y: number, w: number, d: number, z: number, t = 1): ReactNode =>
    t <= 0.01 ? null : (
      <path key={key()} className={styles.mark} d={path([at(x, y, z), at(x + w * t, y, z), at(x + w * t, y + d, z), at(x, y + d, z)])} />
    );

  const outline = (points: readonly (readonly [number, number, number])[], className = styles.dashed): ReactNode => (
    <path key={key()} className={className} d={path(points.map(([x, y, z]) => at(x, y, z)))} />
  );

  /** The route that something takes through the organisation. It is drawn as far as `t`, and in red where it is the breach itself. */
  const route = (points: readonly (readonly [number, number, number])[], t = 1, tone: 'mark' | 'danger' = 'mark'): ReactNode => {
    if (t <= 0.004) return null;
    const flat = points.map(([x, y, z]) => at(x, y, z));
    const lengths = points.slice(1).map((point, i) => Math.hypot(point[0] - points[i][0], point[1] - points[i][1], point[2] - points[i][2]));
    let left = lengths.reduce((sum, value) => sum + value, 0) * t;
    const drawn: Point[] = [flat[0]];
    for (let i = 0; i < lengths.length && left > 0; i += 1) {
      const share = Math.min(1, left / (lengths[i] || 1));
      drawn.push([mix(flat[i][0], flat[i + 1][0], share), mix(flat[i][1], flat[i + 1][1], share)]);
      left -= lengths[i];
    }
    const [hx, hy] = drawn[drawn.length - 1];
    return (
      <g key={key()} className={styles.route} data-tone={tone}>
        <path d={path(drawn, false)} />
        <circle cx={hx} cy={hy} r={4.5} />
      </g>
    );
  };

  /** The outline of a person who is not there. */
  const ghost = (x: number, y: number, z: number, t: number): ReactNode => {
    const [hx, hy] = at(x, y, z + 52);
    const [bx, by] = at(x, y, z);
    return (
      <g key={key()} data-likeness opacity={0.35 + 0.65 * t}>
        <path d={`M${bx - 16} ${by - 32}V${by}A16 9.2 0 0 0 ${bx + 16} ${by}V${by - 32}A16 9.2 0 0 0 ${bx - 16} ${by - 32}Z`} />
        <circle cx={hx} cy={hy} r={12.3} />
      </g>
    );
  };
  /** Detail that only a lit model can carry. The line drawing leaves it out. */
  const fine = (_draw: (tools: Tools) => unknown): ReactNode => null;
  /** One thing that can be picked up, turned to or named. */
  const group = (_id: string, draw: () => ReactNode): ReactNode => draw();

  return { solid: false as boolean, at, box, drum, person, rule, mark, outline, route, ghost, fine, group };
}
export type Kit = ReturnType<typeof kit>;
