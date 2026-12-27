import type { ReactNode } from 'react';
import { kit, part, type Finish, type Kit, type Tools } from './iso';

/**
 * The things MK's models are made of. Each stands about eighty units square, faces the reader and is
 * built from a few parts, so it can be shown whole or set down a part at a time.
 */
export type ModelName =
  | 'organisation' | 'governance' | 'identification' | 'controls' | 'detection' | 'response' | 'reporting' | 'thirdParty'
  | 'digital' | 'people' | 'payment' | 'retail' | 'industrial' | 'culture' | 'improvement' | 'document'
  | 'assess' | 'build' | 'enable' | 'monitor' | 'snapshot' | 'network' | 'privateLink' | 'clock' | 'unknown' | 'attention' | 'recorded';
type Look = { on?: boolean; dim?: boolean };
type Part = () => unknown;
type Parts = (k: Kit, t: Tools, x: number, y: number, z: number, look: Look) => readonly Part[];

/** A sheet of paper, or a bound set of them, with its text on it. */
export function paper(k: Kit, x: number, y: number, z: number, w = 34, d = 46, yaw = 0, look: Look & { sheets?: number } = {}) {
  const { sheets = 1, on, dim } = look;
  return k.box({ x: x - w / 2, y: y - d / 2, z, w, d, h: 0.7 * sheets, m: 'paper', s: 'page', b: 0.15, yaw, on, dim });
}
/** A rail that runs round an area in one piece, turning each corner as a bent tube does. */
export function rail(t: Tools, [x, y, w, d]: readonly [number, number, number, number], z: number, bend: number, thick: number, look: Finish) {
  const STEPS = 6;
  const points = [[x + w - bend, y + d - bend], [x + bend, y + d - bend], [x + bend, y + bend], [x + w - bend, y + bend]].flatMap(([cx, cy], corner) =>
    Array.from({ length: STEPS + 1 }, (_, i) => { const a = ((corner + i / STEPS) * Math.PI) / 2; return [cx + Math.cos(a) * bend, cy + Math.sin(a) * bend, z] as const; }));
  points.forEach((from, i) => t.rod(from, points[(i + 1) % points.length], thick, look));
}
export function desk(k: Kit, x: number, y: number, z: number, w: number, d: number, h = 22, dim?: boolean) {
  k.box({ x: x - w / 2, y: y - d / 2, z: z + h - 2.4, w, d, h: 2.4, m: 'timber', s: 'timber', b: 0.8, dim });
  for (const side of [-1, 1]) k.box({ x: x + side * (w / 2 - 4) - 1.2, y: y - d / 2 + 2, z, w: 2.4, d: d - 4, h: h - 2.4, m: 'slate', b: 0.4, dim });
}
export function monitor(k: Kit, x: number, y: number, z: number, w = 26, h = 16, yaw = 0, dim?: boolean) {
  k.drum({ x, y, z, r: 5, h: 0.9, m: 'steel', dim });
  k.box({ x: x - 0.9, y: y - 0.9, z, w: 1.8, d: 1.8, h: 7, m: 'steel', b: 0.3, dim });
  k.box({ x: x - w / 2, y: y - 0.9, z: z + 5, w, d: 1.8, h, m: 'dark', s: 'screen', b: 0.5, yaw, dim });
}
export function laptop(k: Kit, x: number, y: number, z: number, dim?: boolean) {
  k.box({ x: x - 9, y: y - 6, z, w: 18, d: 12, h: 0.9, m: 'steel', s: 'keys', b: 0.3, dim });
  k.box({ x: x - 9, y: y - 9.6, z: z + 0.6, w: 18, d: 0.8, h: 12, m: 'dark', s: 'screen', b: 0.3, pitch: 14, dim });
}
export function chair(k: Kit, x: number, y: number, z: number, back: 1 | -1 = -1, dim?: boolean) {
  k.box({ x: x - 5.5, y: y - 5.5, z: z + 12, w: 11, d: 11, h: 1.8, m: 'clay', b: 0.8, dim });
  k.box({ x: x - 5.5, y: y + back * 5.5 - 0.7, z: z + 15, w: 11, d: 1.4, h: 13, m: 'clay', b: 0.6, dim });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box({ x: x + a * 4.6 - 0.5, y: y + b * 4.6 - 0.5, z, w: 1, d: 1, h: 12, m: 'steel', b: 0.2, dim });
}
export function tree(k: Kit, t: Tools, x: number, y: number, z: number, size = 1, dim?: boolean) {
  t.rod([x, y, z], [x, y, z + 13 * size], 0.9 * size, { m: 'bark', dim });
  t.ball(x, y, z + 18 * size, 6.4 * size, { m: 'leaf', dim });
  t.ball(x + 2.6 * size, y + 1.6 * size, z + 13.6 * size, 4.4 * size, { m: 'leafB', dim });
  t.ball(x - 2.8 * size, y - 0.6 * size, z + 14.4 * size, 4.2 * size, { m: 'leaf', dim });
}
/** A shipping container with its doors to the right. */
export function container(k: Kit, x: number, y: number, z: number, m: Finish['m'], look: Look = {}, w = 44, d = 19, h = 20) {
  k.box({ x: x - w / 2, y: y - d / 2, z, w, d, h, m, s: 'ribs', b: 0.7, ...look });
  k.box({ x: x + w / 2 - 0.4, y: y - d / 2 + 1, z: z + 1, w: 0.9, d: d - 2, h: h - 2, m, b: 0.3, ...look });
  for (const n of [-0.28, -0.1, 0.1, 0.28]) k.box({ x: x + w / 2 + 0.5, y: y + n * d - 0.3, z: z + 1.4, w: 0.7, d: 0.6, h: h - 2.8, m: 'steel', b: 0.2, dim: look.dim });
}
export function crate(k: Kit, x: number, y: number, z: number, size = 14, look: Look & { m?: Finish['m'] } = {}) {
  k.box({ x: x - size / 2, y: y - size / 2, z, w: size, d: size, h: size * 0.86, m: 'timber', s: 'crate', b: 0.5, ...look });
}
export function coins(k: Kit, x: number, y: number, z: number, h: number, look: Look & { m?: Finish['m'] } = {}) {
  k.drum({ x, y, z, r: 8, h, m: 'gold', s: 'coins', b: 0.5, ...look });
}
export function truck(k: Kit, t: Tools, x: number, y: number, z: number, look: Look = {}) {
  const { dim } = look;
  k.box({ x: x - 34, y: y - 8, z: z + 5, w: 66, d: 16, h: 2, m: 'dark', b: 0.4, dim });
  k.box({ x: x - 35, y: y - 10, z: z + 7, w: 46, d: 20, h: 23, m: 'white', s: 'ribs', b: 0.7, ...look });
  k.box({ x: x + 14, y: y - 9.5, z: z + 6, w: 17, d: 19, h: 20, m: 'denim', b: 2.6, dim });
  k.box({ x: x + 22, y: y - 8.4, z: z + 15, w: 9.6, d: 16.8, h: 8, m: 'dark', b: 1.2, dim });
  for (const [a, b] of [[-26, 1], [-15, 1], [22, 1], [-26, -1], [-15, -1], [22, -1]]) {
    k.drum({ x: x + a, y: y + b * 8.4, z: z + 3, r: 4.6, h: 3.4, m: 'tyre', pitch: 90, b: 0.8, dim });
    k.drum({ x: x + a, y: y + b * 9.4, z: z + 3.2, r: 2.2, h: 3, m: 'steel', pitch: 90, b: 0.4, dim });
  }
}
function bench(k: Kit, x: number, y: number, z: number, w: number, dim?: boolean) {
  k.box({ x: x - w / 2, y: y - 3, z: z + 6, w, d: 6, h: 1.6, m: 'timber', s: 'timber', b: 0.5, dim });
  for (const s of [-1, 1]) k.box({ x: x + s * (w / 2 - 3) - 0.8, y: y - 2.4, z, w: 1.6, d: 4.8, h: 6, m: 'slate', b: 0.3, dim });
}

const PARTS: Record<ModelName, Parts> = {
  organisation: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 34, z, w: 72, d: 66, h: 2, m: 'lawn', b: 0.5, dim }); k.box({ x: x - 12, y: y + 5, z: z + 0.2, w: 16, d: 26.8, h: 2, m: 'sand', b: 0.3, r: 1.5, dim }); },
    () => { k.box({ x: x - 30, y: y - 28, z: z + 2, w: 36, d: 34, h: 26, m: 'white', s: 'glazed', b: 0.6, dim }); },
    () => { k.box({ x: x - 26, y: y - 24, z: z + 28, w: 28, d: 26, h: 28, m: 'white', s: 'glazed', b: 0.6, dim }); },
    () => { k.box({ x: x + 8, y: y - 22, z: z + 2, w: 24, d: 26, h: 17, m: 'brick', s: 'glazed', b: 0.6, dim }); k.box({ x: x + 6, y: y - 24, z: z + 19, w: 28, d: 30, h: 1.8, m: 'white', on, b: 0.5, dim }); },
    () => { k.box({ x: x - 22, y: y - 19, z: z + 56, w: 14, d: 12, h: 5, m: 'slate', b: 0.6, dim }); k.box({ x: x - 17, y: y + 6, z: z + 11, w: 18, d: 9, h: 1.4, m: 'steel', b: 0.4, dim }); for (const a of [-14, -2]) t.rod([x + a, y + 13, z + 2], [x + a, y + 13, z + 11], 0.7, { m: 'steel', dim }); },
    () => { tree(k, t, x + 22, y + 20, z + 2, 0.9, dim); tree(k, t, x - 28, y + 22, z + 2, 0.75, dim); k.person({ x: x - 6, y: y + 25, z: z + 2, size: 0.32, dim }); k.person({ x: x + 6, y: y + 22, z: z + 2, size: 0.32, suit: 'slate', dim }); },
  ],
  governance: (k, t, x, y, z, { on, dim }) => [
    () => { [0, 1, 2].forEach((i) => k.box({ x: x - 36 + i * 3, y: y - 30 + i * 1.5, z: z + i * 2.6, w: 72 - i * 6, d: 62 - i * 7, h: 2.6, m: 'sand', b: 0.5, dim })); },
    () => { k.box({ x: x - 24, y: y - 23, z: z + 7.8, w: 48, d: 26, h: 31, m: 'sand', s: 'masonry', b: 0.5, dim }); k.box({ x: x - 5, y: y + 2.6, z: z + 7.8, w: 10, d: 1, h: 20, m: 'wood', b: 0.3, dim }); },
    () => { for (let i = 0; i < 5; i += 1) { const cx = x - 25 + i * 12.5; k.box({ x: cx - 3.6, y: y + 10.4, z: z + 7.8, w: 7.2, d: 7.2, h: 2, m: 'white', b: 0.4, dim }); k.drum({ x: cx, y: y + 14, z: z + 9.8, r: 2.7, h: 27, m: 'white', s: 'flutes', taper: 0.86, b: 0.3, dim }); k.box({ x: cx - 3.4, y: y + 10.6, z: z + 36.8, w: 6.8, d: 6.8, h: 2, m: 'white', b: 0.4, dim }); } },
    () => { k.box({ x: x - 31, y: y - 26, z: z + 38.8, w: 62, d: 46, h: 5, m: 'white', on, b: 0.5, dim }); },
    () => { k.box({ x: x - 29, y: y - 24, z: z + 43.8, w: 58, d: 42, h: 11, m: 'white', taper: 0.18, b: 0.4, dim }); },
    () => { k.person({ x: x - 12, y: y + 24, z: z + 5.2, size: 0.4, dim }); k.person({ x: x - 2, y: y + 25, z: z + 5.2, size: 0.4, suit: 'slate', face: 160, dim }); },
  ],
  identification: (k, t, x, y, z, { on, dim }) => [
    () => { desk(k, x, y, z, 76, 60, 14, dim); },
    () => { k.box({ x: x - 32, y: y - 24, z: z + 14, w: 58, d: 46, h: 0.7, m: 'paper', s: 'grid', b: 0.1, dim }); for (const [a, b, w, d, m] of [[-26, -18, 18, 13, 'lawn'], [-4, -18, 22, 9, 'sand'], [-26, 0, 12, 15, 'pipe'], [-8, -3, 28, 18, 'lawn']] as const) k.box({ x: x + a, y: y + b, z: z + 14.7, w, d, h: 2.2, m, b: 0.3, dim }); },
    () => { for (const [a, b, h, m] of [[-16, -12, 15, 'navy'], [12, -14, 11, 'navy']] as const) { t.rod([x + a, y + b, z + 16.5], [x + a, y + b, z + 16.5 + h], 0.5, { m: 'steel', dim }); t.ball(x + a, y + b, z + 18 + h, 2.7, { m, dim }); } },
    () => { t.rod([x + 4, y + 5, z + 16.5], [x + 4, y + 5, z + 33], 0.6, { m: 'steel', dim }); t.ball(x + 4, y + 5, z + 35.5, 3.6, { m: on ? 'mark' : 'danger', dim }); },
    () => { const lx = x + 10; const ly = y + 12; for (let i = 0; i < 28; i += 1) { const a = (i / 28) * Math.PI * 2; const b = ((i + 1) / 28) * Math.PI * 2; t.rod([lx + Math.cos(a) * 12, ly + Math.sin(a) * 12, z + 20], [lx + Math.cos(b) * 12, ly + Math.sin(b) * 12, z + 20], 1.2, { m: 'steel', dim }); } k.drum({ x: lx, y: ly, z: z + 19.4, r: 11.5, h: 1.4, m: 'glass', b: 0.6, dim }); t.rod([lx + 9.4, ly + 9.4, z + 19.5], [lx + 22, ly + 22, z + 16.4], 1.9, { m: 'wood', dim }); },
  ],
  controls: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 34, y: y - 28, z, w: 68, d: 56, h: 3, m: 'stone', b: 0.6, dim }); },
    () => { k.box({ x: x - 26, y: y - 24, z: z + 3, w: 52, d: 32, h: 48, m: 'navy', b: 2.2, dim }); k.box({ x: x - 22.5, y: y + 7, z: z + 7, w: 45, d: 1.8, h: 40, m: 'ink', b: 0.6, dim }); },
    () => { k.drum({ x, y: y + 10.6, z: z + 24.6, r: 17, h: 5, m: 'steel', pitch: 90, b: 1.4, dim }); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * Math.PI * 2; t.ball(x + Math.cos(a) * 13.8, y + 13.2, z + 27 + Math.sin(a) * 13.8, 1.2, { m: 'slate', dim }); } },
    () => { k.drum({ x, y: y + 13.8, z: z + 25, r: 4.4, h: 4.4, m: 'gold', on, pitch: 90, b: 1, dim }); for (let i = 0; i < 5; i += 1) { const a = (i / 5) * Math.PI * 2 + 0.3; t.rod([x, y + 16.5, z + 27], [x + Math.cos(a) * 10, y + 16.5, z + 27 + Math.sin(a) * 10], 0.9, { m: 'steel', dim }); t.ball(x + Math.cos(a) * 10, y + 16.5, z + 27 + Math.sin(a) * 10, 1.6, { m: 'ink', dim }); } },
    () => { for (const h of [14, 40]) k.box({ x: x - 23, y: y + 7.6, z: z + h, w: 6, d: 5, h: 5, m: 'steel', b: 0.8, dim }); k.box({ x: x + 17, y: y + 8, z: z + 36, w: 6.5, d: 2.2, h: 9, m: 'dark', s: 'screen', b: 0.4, dim }); k.person({ x: x + 26, y: y + 21, z: z + 3, size: 0.62, face: 235, suit: 'slate', dim }); },
  ],
  detection: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 32, z, w: 72, d: 62, h: 2.4, m: 'stone', b: 0.5, dim }); k.box({ x: x - 34, y: y - 31, z: z + 2.4, w: 68, d: 3, h: 50, m: 'navy', b: 0.6, dim }); },
    () => { for (const [a, h] of [[-22, 33], [0, 33], [22, 33]]) k.box({ x: x + a - 10, y: y - 28, z: z + h, w: 20, d: 1.8, h: 14, m: 'dark', s: 'screen', b: 0.4, dim }); },
    () => { k.box({ x: x - 32, y: y - 28, z: z + 15, w: 42, d: 1.8, h: 16, m: 'dark', s: 'screen', b: 0.4, dim }); k.box({ x: x + 12, y: y - 28, z: z + 15, w: 20, d: 1.8, h: 16, m: on ? 'mark' : 'dark', s: 'screen', b: 0.4, dim }); },
    () => { desk(k, x, y + 1, z + 2.4, 60, 17, 15, dim); monitor(k, x - 16, y - 2, z + 17.4, 16, 9, 0, dim); monitor(k, x + 14, y - 2, z + 17.4, 16, 9, 0, dim); },
    () => { k.person({ x: x - 8, y: y + 18, z: z + 2.4, size: 0.72, face: 270, suit: 'mist', dim }); k.person({ x: x + 20, y: y + 20, z: z + 2.4, size: 0.72, face: 240, dim }); },
  ],
  response: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 32, z, w: 72, d: 62, h: 2.4, m: 'stone', b: 0.5, dim }); desk(k, x, y + 2, z + 2.4, 56, 30, 17, dim); },
    () => { paper(k, x - 14, y + 4, z + 19.4, 13, 18, 8, { dim }); paper(k, x + 1, y + 5, z + 19.4, 13, 18, -6, { sheets: 3, dim }); },
    () => { k.box({ x: x + 11, y: y - 7, z: z + 19.4, w: 14, d: 19, h: 5, m: 'wood', b: 0.5, on, dim }); k.box({ x: x + 13, y: y - 5, z: z + 24.4, w: 10, d: 9, h: 0.4, m: 'paper', s: 'page', b: 0.1, dim }); },
    () => { k.person({ x: x - 14, y: y - 22, z: z + 2.4, size: 0.86, face: 80, dim }); k.person({ x: x + 12, y: y - 22, z: z + 2.4, size: 0.86, face: 110, suit: 'slate', dim }); },
    () => { for (const [a, h] of [[0, 0], [0, 10], [13, 0]]) { k.box({ x: x - 34 + a, y: y + 18, z: z + 2.4 + h, w: 12, d: 11, h: 9.4, m: 'card', b: 0.5, dim }); k.box({ x: x - 34.4 + a, y: y + 17.6, z: z + 9.4 + h, w: 12.8, d: 11.8, h: 2.6, m: 'camel', b: 0.4, dim }); } },
  ],
  reporting: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 30, y: y - 28, z, w: 60, d: 56, h: 2.4, m: 'stone', b: 0.5, dim }); },
    () => { k.box({ x: x - 13, y: y - 17, z: z + 2.4, w: 26, d: 20, h: 6, m: 'ink', b: 0.8, dim }); k.box({ x: x - 15, y: y - 19, z: z + 8, w: 30, d: 24, h: 36, m: 'denim', b: 3, dim }); },
    () => { k.box({ x: x - 16, y: y - 20, z: z + 43, w: 32, d: 26, h: 5, m: 'denim', b: 2.2, dim }); k.box({ x: x - 11, y: y + 4, z: z + 34, w: 22, d: 2.4, h: 4.4, m: 'dark', b: 0.6, dim }); },
    () => { k.box({ x: x - 9, y: y + 4.4, z: z + 14, w: 18, d: 1, h: 13, m: 'paper', b: 0.2, pitch: 0, dim }); k.box({ x: x - 6, y: y + 5, z: z + 17, w: 12, d: 0.7, h: 1.2, m: 'slate', b: 0.1, dim }); k.box({ x: x - 6, y: y + 5, z: z + 21, w: 12, d: 0.7, h: 1.2, m: 'slate', b: 0.1, dim }); },
    () => { k.box({ x: x - 8.5, y: y + 4, z: z + 35.4, w: 17, d: 13, h: 0.8, m: 'paper', on, b: 0.2, pitch: -12, dim }); },
    () => { k.person({ x: x + 3, y: y + 24, z: z + 2.4, size: 0.82, face: 268, suit: 'slate', dim }); },
  ],
  thirdParty: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 37, y: y - 34, z, w: 74, d: 68, h: 2, m: 'stone', b: 0.5, dim }); },
    () => { container(k, x - 6, y - 21, z + 2, 'olive', { dim }, 54); },
    () => { container(k, x - 8, y - 21, z + 22.4, 'denim', { dim }, 50); container(k, x - 10, y - 0.5, z + 2, 'ochre', { on, dim }, 46, 18); },
    () => { truck(k, t, x + 1, y + 21, z + 2, { dim }); },
    () => { k.person({ x: x + 22, y: y + 3, z: z + 2, size: 0.5, face: 170, site: true, dim }); },
  ],
  digital: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 32, z, w: 72, d: 62, h: 2.4, m: 'stone', b: 0.5, dim }); },
    ...[0, 1, 2].map((i) => () => { k.box({ x: x - 31 + i * 21, y: y - 26, z: z + 2.4, w: 19.5, d: 22, h: 52, m: 'ink', s: 'rack', b: 0.7, dim }); if (i === 1) k.box({ x: x - 31 + i * 21, y: y - 26, z: z + 54.4, w: 19.5, d: 22, h: 1.8, on, m: 'slate', b: 0.4, dim }); }),
    () => { desk(k, x - 2, y + 14, z + 2.4, 46, 17, 15, dim); laptop(k, x - 10, y + 15, z + 17.4, dim); paper(k, x + 9, y + 15, z + 17.4, 9, 12, 6, { dim }); },
    () => { k.person({ x: x + 28, y: y + 14, z: z + 2.4, size: 0.76, face: 180, dim }); },
  ],
  people: (k, t, x, y, z, { on, dim }) => [
    () => { k.drum({ x, y, z, r: 37, h: 2.4, m: 'stone', b: 0.6, dim }); },
    () => { k.person({ x: x - 20, y: y - 8, z: z + 2.4, size: 0.98, face: 30, suit: 'slate', dim }); },
    () => { k.person({ x: x + 1, y: y - 20, z: z + 2.4, size: 1.04, face: 80, dim }); },
    () => { k.person({ x: x + 21, y: y - 4, z: z + 2.4, size: 0.98, face: 130, suit: 'mist', dim }); },
    () => { k.person({ x: x - 2, y: y + 17, z: z + 2.4, size: 0.98, face: 60, on, dim }); },
  ],
  payment: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 30, z, w: 72, d: 60, h: 3, m: 'timber', s: 'timber', b: 0.8, dim }); },
    () => { [0, 1, 2, 3].forEach((i) => k.box({ x: x - 31 + (i % 2) * 0.8, y: y - 25 + (i % 3) * 0.6, z: z + 3 + i * 4.4, w: 34, d: 17, h: 4.2, m: 'note', b: 0.5, dim })); [0, 1, 2, 3].forEach((i) => k.box({ x: x - 18 + (i % 2) * 0.8, y: y - 25.4 + (i % 3) * 0.6, z: z + 3 + i * 4.4, w: 7, d: 17.8, h: 4.4, m: 'paper', b: 0.4, dim })); },
    () => { coins(k, x + 14, y - 18, z + 3, 26, { dim }); coins(k, x + 27, y - 9, z + 3, 16, { dim, m: 'steel' }); },
    () => { coins(k, x + 11, y - 1, z + 3, 10, { on, dim }); },
    () => { k.box({ x: x - 24, y: y + 3, z: z + 3, w: 17, d: 25, h: 5, m: 'ink', b: 1.6, dim }); k.box({ x: x - 21.5, y: y + 5, z: z + 8, w: 12, d: 7, h: 0.6, m: 'mist', b: 0.2, dim }); for (let i = 0; i < 9; i += 1) k.box({ x: x - 21.5 + (i % 3) * 4.2, y: y + 14 + Math.floor(i / 3) * 4, z: z + 8, w: 3.4, d: 3, h: 0.8, m: i === 8 ? 'mark' : 'steel', b: 0.3, dim }); k.box({ x: x - 22.5, y: y + 25, z: z + 5, w: 14, d: 9, h: 0.7, m: 'slate', b: 0.2, dim }); },
    () => { paper(k, x + 18, y + 17, z + 3, 22, 20, -10, { dim }); },
  ],
  retail: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 34, z, w: 72, d: 66, h: 2.4, m: 'stone', b: 0.5, dim }); },
    () => { k.box({ x: x - 33, y: y - 32, z: z + 2.4, w: 66, d: 3, h: 46, m: 'white', b: 0.5, dim }); for (const h of [14, 26, 38]) k.box({ x: x - 31, y: y - 29, z: z + h, w: 62, d: 9, h: 1.4, m: 'timber', s: 'timber', b: 0.3, dim }); },
    () => { [15.4, 27.4, 39.4].forEach((h, r) => { for (let i = 0; i < 9; i += 1) if ((i + r) % 5 !== 3) k.box({ x: x - 29 + i * 6.8, y: y - 27, z: z + h, w: 5, d: 5.5, h: [8, 6.4, 7.4][(i * 2 + r) % 3], m: (['ochre', 'denim', 'white', 'olive', 'clay'] as const)[(i + r * 2) % 5], b: 0.6, dim }); }); },
    () => { k.box({ x: x - 26, y: y + 2, z: z + 2.4, w: 52, d: 16, h: 17, m: 'wood', b: 0.6, dim }); k.box({ x: x - 28, y: y, z: z + 19.4, w: 56, d: 20, h: 2, m: 'timber', s: 'timber', b: 0.5, dim }); },
    () => { k.box({ x: x + 6, y: y + 5, z: z + 21.4, w: 13, d: 10, h: 3.6, m: 'ink', b: 0.8, dim }); k.box({ x: x + 6, y: y + 6, z: z + 25, w: 13, d: 1.4, h: 9, m: 'dark', s: 'screen', b: 0.4, pitch: 12, dim }); k.box({ x: x - 18, y: y + 6, z: z + 21.4, w: 9, d: 8, h: 8, m: 'card', on, b: 0.5, dim }); },
    () => { k.person({ x: x + 11, y: y - 9, z: z + 2.4, size: 0.86, face: 90, suit: 'slate', dim }); k.person({ x: x - 8, y: y + 26, z: z + 2.4, size: 0.86, face: 280, dim }); },
  ],
  industrial: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 34, z, w: 72, d: 68, h: 2, m: 'stone', b: 0.5, dim }); },
    ...[0, 1].map((r) => () => {
      const ry = y - 26 + r * 26;
      for (const a of [-32, 0, 31]) for (const b of [0, 13]) k.box({ x: x + a, y: ry + b, z: z + 2, w: 1.6, d: 1.6, h: 46 - r * 14, m: 'denim', b: 0.2, dim });
      for (const h of r ? [6, 20] : [6, 20, 34]) { k.box({ x: x - 32, y: ry, z: z + h, w: 64.6, d: 14.6, h: 1.4, m: 'ochre', b: 0.2, dim }); for (let i = 0; i < 4; i += 1) if ((i + h + r) % 5 !== 2) crate(k, x - 24 + i * 15.8, ry + 7.3, z + h + 1.4, 11.5, { dim, on: on && r === 1 && h === 20 && i === 2, m: (['timber', 'card', 'white'] as const)[(i + h) % 3] }); }
    }),
    () => { k.person({ x: x - 12, y: y + 25, z: z + 2, size: 0.72, face: 100, site: true, dim }); crate(k, x + 14, y + 25, z + 2, 13, { dim }); crate(k, x + 26, y + 24, z + 2, 10, { dim }); },
  ],
  culture: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 32, z, w: 72, d: 64, h: 2.4, m: 'stone', b: 0.5, dim }); },
    () => { k.box({ x: x - 30, y: y - 29, z: z + 2.4, w: 60, d: 16, h: 4, m: 'timber', s: 'timber', b: 0.6, dim }); k.box({ x: x - 24, y: y - 29, z: z + 14, w: 34, d: 1.6, h: 25, m: 'white', b: 0.4, on, dim }); },
    () => { k.box({ x: x + 13, y: y - 21, z: z + 6.4, w: 10, d: 7, h: 15, m: 'wood', b: 0.8, dim }); k.person({ x: x + 18, y: y - 25, z: z + 6.4, size: 0.76, face: 100, dim }); },
    ...[0, 1, 2].map((r) => () => { const by = y - 5 + r * 13; bench(k, x, by, z + 2.4, 58, dim); for (let i = 0; i < 4; i += 1) if ((i + r) % 4 !== 3) { const px = x - 21 + i * 14; k.drum({ x: px, y: by, z: z + 10, r: 3.9, h: 13, m: (['camel', 'navy', 'shirt', 'olive', 'charcoal'] as const)[(i * 2 + r) % 5], b: 2.6, taper: 1.1, dim }); t.ball(px, by - 0.5, z + 26.4, 2.5, { m: (['skinA', 'skinB', 'skinC'] as const)[(i * 2 + r) % 3], dim }); t.ball(px, by + 0.3, z + 27, 2.6, { m: (['dark', 'hair', 'dark', 'slate'] as const)[(i + r) % 4], dim }); } }),
  ],
  improvement: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 26, z, w: 72, d: 52, h: 2.4, m: 'stone', b: 0.5, dim }); },
    ...[0, 1, 2, 3].map((i) => () => { k.box({ x: x - 32 + i * 16, y: y - 20, z: z + 2.4, w: 15.6, d: 38, h: 9 + i * 10, m: i % 2 ? 'sand' : 'brick', on: on && i === 3, s: 'masonry', b: 0.6, dim }); }),
    () => { k.person({ x: x + 24, y: y - 2, z: z + 41.4, size: 0.62, face: 60, dim }); k.person({ x: x - 8, y: y + 4, z: z + 21.4, size: 0.62, face: 0, suit: 'slate', dim }); },
  ],
  document: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 34, z, w: 72, d: 68, h: 3, m: 'timber', s: 'timber', b: 0.8, dim }); },
    () => { paper(k, x - 11, y - 5, z + 3, 36, 48, -7, { sheets: 5, dim }); },
    () => { paper(k, x + 8, y + 2, z + 6.5, 36, 48, 6, { sheets: 2, dim }); k.box({ x: x - 4, y: y + 4, z: z + 7.9, w: 24, d: 6, h: 0.4, m: 'mark', b: 0.1, yaw: 6, dim: dim || !on }); },
    () => { t.rod([x + 28, y - 20, z + 5], [x + 31, y + 14, z + 5], 1.5, { m: 'navy', dim }); t.rod([x + 31, y + 14, z + 5], [x + 31.4, y + 18, z + 4.4], 0.7, { m: 'steel', dim }); },
  ],
  // The objects MK's icons need beyond the areas of an organisation. They are plainer, to be read small.
  assess: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 20, z, w: 72, d: 44, h: 3, m: 'stone', b: 0.6, dim }); },
    () => { k.box({ x: x - 26, y: y - 9, z: z + 3, w: 52, d: 4, h: 68, m: 'wood', b: 1.4, dim }); k.box({ x: x - 22, y: y - 4.8, z: z + 7, w: 44, d: 1, h: 56, m: 'paper', b: 0.3, dim }); },
    () => { k.box({ x: x - 11, y: y - 8, z: z + 63, w: 22, d: 7, h: 9, m: 'steel', b: 1.6, dim }); },
    ...[0, 1, 2, 3].map((i) => () => { const h = z + 50 - i * 12.5; k.box({ x: x - 18, y: y - 3.8, z: h, w: 8, d: 1.4, h: 8, m: 'navy', on: on && i === 1, b: 0.4, dim }); k.box({ x: x - 6, y: y - 3.8, z: h + 2.4, w: [23, 18, 24, 15][i], d: 0.7, h: 3.2, m: 'slate', b: 0.2, dim }); }),
    () => { t.rod([x + 32, y + 14, z + 5], [x + 27, y - 2, z + 50], 2.2, { m: 'ochre', dim }); t.rod([x + 32, y + 14, z + 5], [x + 32.3, y + 15, z + 3.6], 1, { m: 'ink', dim }); },
  ],
  build: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 36, y: y - 32, z, w: 72, d: 64, h: 3, m: 'stone', b: 0.6, dim }); },
    () => { k.box({ x: x - 28, y: y - 14, z: z + 3, w: 42, d: 38, h: 17, m: 'brick', s: 'glazed', b: 0.8, dim }); },
    () => { k.box({ x: x - 30, y: y - 16, z: z + 20, w: 46, d: 42, h: 2.6, m: 'white', b: 0.6, dim }); k.box({ x: x - 26, y: y - 12, z: z + 22.6, w: 38, d: 34, h: 13, m: 'white', s: 'glazed', b: 0.8, dim }); },
    () => { for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) t.rod([x + 26 + a, y - 22 + b, z + 3], [x + 26 + a, y - 22 + b, z + 78], 0.9, { m: 'safety', dim }); for (let i = 0; i < 9; i += 1) t.rod([x + 24, y - 20, z + 5 + i * 8], [x + 28, y - 20, z + 11 + i * 8], 0.7, { m: 'safety', dim }); },
    () => { t.rod([x + 36, y - 25, z + 78], [x - 14, y + 7, z + 78], 1.7, { m: 'safety', dim }); k.box({ x: x + 31, y: y - 30, z: z + 71, w: 8, d: 8, h: 7, m: 'ink', b: 0.8, dim }); },
    () => { t.rod([x - 8, y + 4, z + 78], [x - 8, y + 4, z + 57], 0.5, { m: 'steel', dim }); k.box({ x: x - 24, y: y - 9, z: z + 47, w: 33, d: 28, h: 9, m: 'white', on, b: 1, dim }); },
  ],
  enable: (k, _t, x, y, z, { on, dim }) => {
    const book = (bx: number, by: number, bz: number, w: number, d: number, h: number, m: Finish['m'], yaw: number) => {
      k.box({ x: bx - w / 2 + 1, y: by - d / 2 + 1, z: bz + 1, w: w - 2.4, d: d - 2.4, h: h - 2, m: 'paper', b: 0.3, yaw, dim });
      for (const at of [0, h - 1.6]) k.box({ x: bx - w / 2, y: by - d / 2, z: bz + at, w, d, h: 1.6, m, b: 0.5, yaw, dim });
    };
    return [
      () => book(x, y, z, 72, 54, 12, 'navy', 0),
      () => book(x + 1, y - 1, z + 12, 64, 50, 10, 'camel', 6),
      () => book(x - 1, y, z + 22, 62, 46, 10, 'olive', -5),
      () => { for (const side of [-1, 1]) for (const [n, w] of [[0, 27], [1, 24.5], [2, 21]]) k.box({ x: side < 0 ? x - 0.6 - w : x + 0.6, y: y - 20, z: z + 32 + n * 1.3, w, d: 40, h: 1.4, m: 'paper', s: n === 2 ? 'page' : undefined, b: 0.5, dim }); },
      () => { k.box({ x: x + 5, y: y - 21, z: z + 36, w: 6, d: 44, h: 0.9, m: 'camel', on, b: 0.3, dim }); },
    ];
  },
  monitor: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 38, y: y - 22, z, w: 76, d: 46, h: 3, m: 'stone', b: 0.6, dim }); },
    ...[20, 32, 26, 38].map((h, i) => () => { k.box({ x: x - 33 + i * 13.4, y: y - 9, z: z + 3, w: 10, d: 20, h, m: 'navy', b: 1.2, dim }); }),
    () => { for (const a of [-36, 36]) t.rod([x + a, y + 17, z + 3], [x + a, y + 17, z + 47], 1.1, { m: 'steel', dim }); t.rod([x - 36, y + 17, z + 47], [x + 36, y + 17, z + 47], 1.3, { m: 'steel', dim }); },
    () => { k.box({ x: x + 20.6, y: y - 9, z: z + 3, w: 10, d: 20, h: 44, m: 'navy', b: 1.2, dim }); k.box({ x: x + 20.6, y: y - 9, z: z + 47, w: 10, d: 20, h: 18, m: 'navy', on, b: 1.2, dim }); },
  ],
  snapshot: (k, _t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 37, y: y - 34, z, w: 74, d: 68, h: 3.4, m: 'timber', s: 'timber', b: 0.9, dim }); },
    () => { paper(k, x, y, z + 3.4, 64, 58, 0, { sheets: 4, dim }); k.box({ x: x - 26, y: y + 17, z: z + 6.2, w: 34, d: 3.4, h: 0.6, m: 'slate', b: 0.2, dim }); k.box({ x: x - 26, y: y + 23, z: z + 6.2, w: 24, d: 2.4, h: 0.6, m: 'mist', b: 0.2, dim }); },
    ...[18, 34, 25, 46].map((h, i) => () => { k.box({ x: x - 27 + i * 14, y: y - 18, z: z + 6.2, w: 10.4, d: 24, h, m: 'navy', b: 1.2, dim }); }),
    () => { k.box({ x: x + 13.6, y: y - 19.4, z: z + 52.2, w: 13.2, d: 26.8, h: 6, m: 'navy', on, b: 1.2, dim }); },
  ],
  network: (k, t, x, y, z, { on, dim }) => {
    const store = (sx: number, sy: number, m: Finish['m'], h: number) => { for (let i = 0; i < 3; i += 1) k.drum({ x: sx, y: sy, z: z + 3 + (i * h) / 3, r: 12, h: h / 3 - 1, m, b: 1.4, dim }); };
    const hub = [x, y, z + 50] as const;
    return [
      () => { k.drum({ x, y, z, r: 38, h: 3, m: 'stone', b: 0.8, dim }); },
      () => store(x - 20, y - 12, 'denim', 30),
      () => store(x + 18, y - 15, 'ochre', 22),
      () => store(x + 2, y + 22, 'olive', 16),
      () => { for (const [a, b, h] of [[-20, -12, 32], [18, -15, 24], [2, 22, 18]]) t.rod([x + a, y + b, z + h], hub, 1.5, { m: 'steel', dim }); },
      () => { t.ball(...hub, 9.5, { m: on ? 'mark' : 'white', dim }); },
    ];
  },
  privateLink: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 38, y: y - 30, z, w: 76, d: 62, h: 3.4, m: 'wood', b: 1, dim }); },
    () => { k.box({ x: x - 32, y: y - 25, z: z + 3.4, w: 62, d: 42, h: 5, m: 'paper', b: 0.8, dim }); },
    () => { for (const side of [-1, 1]) { t.rod([x - 1 + side * 30, y - 24, z + 8.4], [x - 1, y - 1, z + 8.8], 0.8, { m: 'slate', dim }); t.rod([x - 1 + side * 30, y + 16, z + 8.2], [x - 1 + side * 12, y - 8, z + 8.4], 0.5, { m: 'mist', dim }); } },
    () => { k.drum({ x: x - 1, y: y - 1, z: z + 8, r: 8.5, h: 3.4, m: 'clay', on, b: 1.2, dim }); },
    () => { const kx = x - 18; const ky = y + 25; for (let i = 0; i < 16; i += 1) { const a = (i / 8) * Math.PI; const b = ((i + 1) / 8) * Math.PI; t.rod([kx + Math.cos(a) * 5, ky + Math.sin(a) * 4.4, z + 5], [kx + Math.cos(b) * 5, ky + Math.sin(b) * 4.4, z + 5], 1.4, { m: 'gold', dim }); } t.rod([kx + 5, ky, z + 5], [kx + 32, ky, z + 5], 1.5, { m: 'gold', dim }); for (const a of [24, 30]) k.box({ x: kx + a, y: ky, z: z + 4, w: 2.6, d: 5.4, h: 2, m: 'gold', b: 0.4, dim }); },
  ],
  clock: (k, t, x, y, z, { on, dim }) => {
    const cz = z + 38;
    const hand = (a: number, l: number, r: number, m: Finish['m']) => t.rod([x, y + 10.5, cz], [x + Math.sin(a) * l, y + 10.5, cz + Math.cos(a) * l], r, { m, dim });
    return [
      () => { k.box({ x: x - 34, y: y - 16, z, w: 68, d: 34, h: 5, m: 'wood', b: 1.2, dim }); },
      () => { k.drum({ x, y, z: cz - 7, r: 33, h: 14, m: 'navy', pitch: 90, b: 2.4, dim }); },
      () => { k.drum({ x, y: y + 7.4, z: cz - 1, r: 28.5, h: 2, m: 'paper', pitch: 90, b: 0.6, dim }); for (let i = 0; i < 12; i += 1) { const a = (i / 6) * Math.PI; t.ball(x + Math.sin(a) * 23.5, y + 8.6, cz + Math.cos(a) * 23.5, i % 3 ? 1.1 : 2, { m: 'slate', dim }); } },
      () => { hand(0, 19, 1.6, 'ink'); hand(Math.PI / 2.6, 14, 2, 'ink'); },
      () => { k.drum({ x, y: y + 11.5, z: cz - 1.6, r: 5.4, h: 3.2, m: 'gold', on, pitch: 90, b: 1, dim }); },
    ];
  },
  unknown: (k, _t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 34, y: y - 30, z, w: 68, d: 62, h: 3, m: 'stone', b: 0.6, dim }); },
    () => { k.box({ x: x - 21, y: y - 24, z: z + 3, w: 42, d: 30, h: 68, m: 'denim', b: 1.6, dim }); },
    ...[0, 2].map((i) => () => { k.box({ x: x - 18.5, y: y + 5, z: z + 6 + i * 21.6, w: 37, d: 2.6, h: 19, m: 'denim', b: 1, dim }); k.box({ x: x - 7, y: y + 7.4, z: z + 14 + i * 21.6, w: 14, d: 2, h: 3, m: 'steel', b: 0.6, dim }); }),
    // The middle drawer has been opened, and there is nothing in it.
    () => { const h = z + 27.6; k.box({ x: x - 17.5, y: y + 5, z: h, w: 35, d: 20, h: 2, m: 'ink', b: 0.4, dim }); for (const side of [-1, 1]) k.box({ x: x + side * 17 - 1, y: y + 5, z: h, w: 2, d: 20, h: 13, m: 'slate', b: 0.4, dim }); k.box({ x: x - 18.5, y: y + 24, z: h, w: 37, d: 2.6, h: 18, m: 'denim', on, b: 1, dim }); k.box({ x: x - 7, y: y + 26.4, z: h + 7.4, w: 14, d: 2, h: 3, m: 'steel', b: 0.6, dim }); },
  ],
  attention: (k, t, x, y, z, { on, dim }) => {
    const corners = [[-31, 17], [31, 17], [0, 71]] as const;
    return [
      () => { k.box({ x: x - 26, y: y - 16, z, w: 52, d: 34, h: 4, m: 'stone', on, b: 1.2, dim }); for (const a of [-14, 14]) t.rod([x + a, y, z + 4], [x + a, y, z + 17], 1.8, { m: 'steel', dim }); },
      () => { for (let i = 0; i < 13; i += 1) { const w = 60 * (1 - (i + 0.4) / 13); k.box({ x: x - w / 2, y: y - 2, z: z + 17 + i * 4.1, w, d: 4, h: 4.6, m: 'paper', b: 0.1, r: 0.1, dim }); } },
      () => { corners.forEach(([a, h], i) => { const [b, g] = corners[(i + 1) % 3]; t.rod([x + a, y, z + h], [x + b, y, z + g], 4, { m: 'ochre', dim }); }); },
      () => { t.rod([x, y + 3, z + 51], [x, y + 3, z + 36], 3, { m: 'ink', dim }); t.ball(x, y + 3, z + 27, 3.4, { m: 'ink', dim }); },
    ];
  },
  recorded: (k, t, x, y, z, { on, dim }) => [
    () => { k.box({ x: x - 37, y: y - 34, z, w: 74, d: 68, h: 3.4, m: 'timber', s: 'timber', b: 0.9, dim }); },
    () => { paper(k, x - 3, y, z + 3.4, 58, 60, 0, { sheets: 5, dim }); for (const [n, w] of [[0, 40], [1, 46], [2, 32]]) k.box({ x: x - 27, y: y - 25 + n * 6, z: z + 6.9, w, d: 2.4, h: 0.5, m: 'mist', b: 0.2, dim }); },
    () => { k.box({ x: x - 26, y: y - 5, z: z + 6.9, w: 32, d: 30, h: 2.4, m: 'mist', on, b: 0.9, dim }); },
    () => { t.rod([x - 19, y + 9, z + 10.6], [x - 12, y + 16, z + 10.6], 2.2, { m: 'navy', dim }); t.rod([x - 12, y + 16, z + 10.6], [x + 0.5, y + 1.5, z + 10.6], 2.2, { m: 'navy', dim }); },
    () => { k.box({ x: x + 14, y: y - 20, z: z + 7, w: 20, d: 20, h: 7, m: 'ink', b: 1.4, dim }); k.drum({ x: x + 24, y: y - 10, z: z + 14, r: 4.4, h: 17, m: 'wood', b: 1.4, taper: 0.8, dim }); t.ball(x + 24, y - 10, z + 36, 7.6, { m: 'wood', dim }); },
  ],
};

/** The plain solids each model stands for, used by the line drawing. */
function plain(k: Kit, id: ModelName, x: number, y: number, z: number, t: number, { on, dim }: Look): ReactNode {
  const blocks: Partial<Record<ModelName, readonly (readonly [number, number, number, number, number, number])[]>> = {
    organisation: [[-30, -28, 0, 36, 34, 56], [8, -20, 0, 24, 26, 20]],
    governance: [[-34, -30, 0, 64, 60, 8], [-23, -20, 8, 42, 40, 10], [-12, -10, 18, 20, 20, 20]],
    controls: [[-34, -28, 0, 68, 56, 3], [-26, -24, 3, 52, 32, 48], [-14, 8, 13, 28, 5, 28]],
    thirdParty: [[-32, -26, 0, 58, 22, 24], [-32, 4, 0, 58, 22, 24]],
    digital: [[-31, -26, 0, 58, 22, 50], [-24, 6, 0, 46, 18, 16]],
    assess: [[-36, -20, 0, 72, 44, 3], [-26, -9, 3, 52, 6, 68]],
    build: [[-36, -32, 0, 72, 64, 3], [-28, -14, 3, 42, 38, 17], [-26, -12, 20, 38, 34, 15], [-24, -9, 47, 33, 28, 9]],
    enable: [[-36, -27, 0, 72, 54, 12], [-32, -25, 12, 64, 50, 10], [-31, -23, 22, 62, 46, 10]],
    monitor: [[-38, -22, 0, 76, 46, 3], [-33, -9, 3, 10, 20, 20], [-19, -9, 3, 10, 20, 32], [-6, -9, 3, 10, 20, 26], [7, -9, 3, 10, 20, 38], [20, -9, 3, 10, 20, 62]],
    snapshot: [[-37, -34, 0, 74, 68, 5], [-27, -18, 5, 10, 24, 18], [-13, -18, 5, 10, 24, 34], [1, -18, 5, 10, 24, 25], [15, -18, 5, 10, 24, 50]],
    privateLink: [[-38, -30, 0, 76, 62, 3], [-32, -25, 3, 62, 42, 5]],
    clock: [[-34, -16, 0, 68, 34, 5], [-28, -7, 5, 56, 14, 60]],
    unknown: [[-34, -30, 0, 68, 62, 3], [-21, -24, 3, 42, 30, 68], [-18, 6, 27, 37, 20, 18]],
    attention: [[-26, -16, 0, 52, 34, 4], [-28, -2, 17, 56, 5, 18], [-19, -2, 35, 38, 5, 18], [-9, -2, 53, 18, 5, 16]],
    improvement: [[-32, -20, 0, 16, 38, 10], [-16, -20, 0, 16, 38, 20], [0, -20, 0, 16, 38, 30], [16, -20, 0, 16, 38, 40]],
  };
  const made: Partial<Record<ModelName, readonly Finish['m'][]>> = {
    organisation: ['white', 'brick'], governance: ['sand'], thirdParty: ['denim', 'ochre'], digital: ['white', 'timber'], improvement: ['brick', 'sand'],
    identification: ['timber', 'lawn'], payment: ['timber', 'gold'], industrial: ['ochre', 'timber'], retail: ['wood', 'timber'], response: ['timber'], document: ['timber', 'white'], culture: ['timber'], reporting: ['denim'],
  };
  const list = blocks[id] ?? [[-30, -26, 0, 58, 50, 5], [-24, -20, 5, 46, 38, 5], [-18, -14, 10, 34, 26, 5]];
  if (id === 'people') return [k.person({ x: x - 20, y: y - 14, z, dim }), k.person({ x: x + 20, y: y - 12, z, on, dim }), k.person({ x: x - 2, y: y + 20, z, dim })];
  if (id === 'network') return [k.drum({ x, y, z, r: 38, h: 3, dim }), k.drum({ x: x - 20, y: y - 12, z: z + 3, r: 12, h: 30 * t, m: 'denim', dim }), k.drum({ x: x + 18, y: y - 15, z: z + 3, r: 12, h: 22 * t, m: 'ochre', dim }), k.drum({ x: x + 2, y: y + 22, z: z + 3, r: 12, h: 16 * t, m: 'olive', on, dim })];
  return list.map(([a, b, c, w, d, h], i) => k.box({ x: x + a, y: y + b, z: z + c * t, w, d, h: h * t, m: made[id]?.[i % made[id].length], on: on && i === list.length - 1, dim }));
}

/** One object, whole at 1 and set down part by part below that. */
export function model(k: Kit, id: ModelName, x: number, y: number, z: number, look: Look & { t?: number; size?: number } = {}): ReactNode {
  const { t = 1, size = 1, ...rest } = look;
  if (!k.solid) return t > 0.02 ? plain(k, id, x, y, z, t, rest) : null;
  return k.fine((tools) => {
    const parts = PARTS[id](k, tools, x, y, z, rest);
    const share = 1 / parts.length;
    tools.sized(size, [x, y, z], () => parts.forEach((draw, i) => tools.land(t >= 1 ? 1 : part(t, i * share, (i + 1) * share), draw)));
  });
}
/** The nearest progress at which every part of a model is either set down or still to come. */
export function settled(id: ModelName, t: number): number {
  const count = PARTS[id](kit(45), {} as Tools, 0, 0, 0, {}).length;
  return Math.max(1, Math.round(t * count)) / count;
}
export const MODEL_NAMES = Object.keys(PARTS) as ModelName[];
/** The model that stands for an assessment area, looked up from the icon already assigned to it. */
export function modelFor(icon: string): ModelName {
  return (MODEL_NAMES as string[]).includes(icon) ? (icon as ModelName) : 'document';
}
