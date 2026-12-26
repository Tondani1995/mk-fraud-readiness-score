import { mix, part, type Kit, type Material, type Tools } from './iso';
import { chair, container, crate, desk, laptop, model, paper, tree, type ModelName } from './models';

/**
 * The same scenes as the line drawings, built with the detail a lit model can carry. Each follows the
 * frame and the progress of its drawing in scenes.tsx, so the two can stand in for one another.
 */
export type SolidDraw = (k: Kit, t: Tools, p: number) => void;
type P3 = readonly [number, number, number];

/** A frame of four posts and rails, for scaffolds and masts. */
function lattice(t: Tools, x: number, y: number, z: number, w: number, h: number, r = 0.9, m: Material = 'steel') {
  const corners = [[-w, -w], [w, -w], [w, w], [-w, w]] as const;
  corners.forEach(([a, b], i) => {
    const [c, d] = corners[(i + 1) % 4];
    t.rod([x + a, y + b, z], [x + a, y + b, z + h], r, { m });
    for (let n = 0; n * w * 2.4 < h - w; n += 1) {
      const from = z + n * w * 2.4;
      t.rod([x + a, y + b, from], [x + c, y + d, Math.min(z + h, from + w * 2.4)], r * 0.55, { m });
    }
  });
}
function lamp(t: Tools, x: number, y: number, z: number) {
  t.rod([x, y, z], [x, y, z + 2], 5, { m: 'ink' });
  t.rod([x, y, z + 2], [x, y, z + 24], 0.8, { m: 'steel' });
  t.rod([x, y, z + 24], [x - 9, y + 5, z + 29], 0.8, { m: 'steel' });
  t.ball(x - 10, y + 6, z + 27.6, 4, { m: 'ink' });
}

/** An organisation's record under examination: a reading head travels down the page and marks what it finds. */
const assess: SolidDraw = (k, t, p) => {
  const reach = mix(20, 122, part(p, 0.1, 0.85));
  k.box({ x: 0, y: 0, w: 200, d: 200, h: 6, m: 'timber', s: 'timber', b: 1.4 });
  paper(k, 100, 101, 6, 124, 158, 0, { sheets: 4 });
  k.mark(48, 83, 96, 12.5, 8.8, part(p, 0.45, 0.7));
  for (const x of [17.5, 183.5]) {
    k.box({ x: x - 5, y: 16, z: 6, w: 10, d: 170, h: 2, m: 'steel', b: 0.5 });
    k.box({ x: x - 6.5, y: reach - 6, z: 8, w: 13, d: 18, h: 9, m: 'ink', b: 1.6 });
    k.box({ x: x - 3.5, y: reach, z: 17, w: 7, d: 7, h: 48, m: 'steel', b: 1 });
  }
  k.group('reader', () => {
    k.box({ x: 10, y: reach - 4, z: 62, w: 181, d: 15, h: 15, m: 'navy', b: 3 });
    k.box({ x: 26, y: reach + 0.8, z: 60.6, w: 149, d: 5, h: 2.4, m: 'mark', b: 0.6 });
    k.box({ x: 150, y: reach + 10.6, z: 65, w: 24, d: 1.4, h: 9, m: 'dark', s: 'screen', b: 0.4 });
    return null;
  });
  k.box({ x: 30, y: reach + 3, z: 9.4, w: 141, d: 0.7, h: 51, m: 'glass', b: 0.1 });
  t.rod([172, 172, 7.6], [186, 126, 7.6], 1.7, { m: 'navy' });
};

/** A control environment under construction, set down by crane. */
const build: SolidDraw = (k, t, p) => {
  const slab = part(p, 0.34, 0.62);
  const upper = part(p, 0.6, 0.95);
  k.box({ x: 0, y: 0, w: 200, d: 200, h: 6 });
  k.box({ x: 18, y: 18, z: 6, w: 128, d: 148, h: 3, m: 'sand', b: 0.6 });
  const posts = [[24, 26], [80, 26], [128, 26], [24, 88], [128, 88], [24, 148], [80, 148], [128, 148]] as const;
  posts.forEach(([x, y], i) => k.box({ x, y, z: 9, w: 10, d: 10, h: 46 * part(p, i * 0.03, 0.2 + i * 0.03), m: 'white', b: 0.7 }));
  const wall = part(p, 0.24, 0.44);
  if (wall > 0.02) { k.box({ x: 40, y: 34, z: 9, w: 34, d: 40, h: 40 * wall, m: 'brick', s: 'masonry', b: 0.5 }); }
  if (slab > 0) k.box({ x: 18, y: 18, z: mix(130, 55, slab), w: 128, d: 148, h: 5, m: 'white', b: 0.7 });
  if (upper > 0) k.group('floor', () => {
    const z = mix(128, 60, upper);
    k.box({ x: 26, y: 26, z, w: 108, d: 92, h: 40, m: 'white', s: 'glazed', b: 0.8 });
    k.box({ x: 22, y: 22, z: z + 40, w: 116, d: 100, h: 5, m: 'mark', b: 0.8 });
    if (upper < 1) for (const [a, b] of [[26, 26], [134, 26], [26, 118], [134, 118]]) t.rod([a, b, z + 45], [80, 72, 172], 0.4, { m: 'dark' });
    return null;
  });
  for (let i = 0; i < 6; i += 1) if (slab > 0.9) { t.rod([22 + i * 24, 163, 60], [22 + i * 24, 163, 71], 0.6, { m: 'steel' }); if (i) t.rod([22 + (i - 1) * 24, 163, 70], [22 + i * 24, 163, 70], 0.5, { m: 'steel' }); }
  // The crane: mast, cab, jib and counterweight.
  k.box({ x: 158, y: 60, z: 6, w: 28, d: 28, h: 6, m: 'slate', b: 1 });
  lattice(t, 172, 74, 12, 5, 158, 0.9, 'safety');
  k.box({ x: 164, y: 80, z: 160, w: 14, d: 12, h: 13, m: 'safety', b: 1.2 });
  k.box({ x: 164.6, y: 91.4, z: 164, w: 12.8, d: 1, h: 7, m: 'dark', b: 0.3 });
  const jib = (a: number): P3 => [172 - a, 74, 172];
  t.rod(jib(-26), jib(120), 1.4, { m: 'safety' }); t.rod([172, 71, 180], [66, 74, 174], 0.7, { m: 'steel' }); t.rod([172, 77, 180], [146, 74, 174], 0.7, { m: 'steel' });
  for (let i = 0; i < 12; i += 1) t.rod([170 - i * 9.4, 74, i % 2 ? 180 - i * 0.5 : 172], [160.6 - i * 9.4, 74, i % 2 ? 172 : 179.5 - i * 0.5], 0.5, { m: 'safety' });
  k.box({ x: 188, y: 68, z: 162, w: 13, d: 12, h: 12, m: 'ink', b: 1 });
  k.person({ x: 162, y: 172, z: 6, size: 0.55, site: true, face: 200 });
  k.person({ x: 176, y: 160, z: 6, size: 0.55, site: true, face: 170 });
  crate(k, 168, 124, 6, 16); crate(k, 168, 124, 19.8, 12, { m: 'card' });
};

/** People learn to recognise the situation and take it to the right door. */
const enable: SolidDraw = (k, t, p) => {
  const go = part(p, 0.1, 0.8);
  const open = part(p, 0.55, 0.9);
  k.box({ x: 0, y: 0, w: 220, d: 200, h: 6 });
  k.box({ x: 6, y: 4, z: 6, w: 208, d: 7, h: 80, m: 'white', b: 0.8 });
  for (const x of [38, 138]) {
    k.box({ x: x - 3, y: 9, z: 6, w: 48, d: 3.6, h: 64, m: 'timber', b: 0.8 });
    k.box({ x, y: 11.6, z: 6, w: 42, d: 1.4, h: 60, m: x === 138 && open > 0.02 ? 'dark' : 'wood', b: 0.4 });
    k.box({ x: x + 10, y: 10.6, z: 73, w: 22, d: 1.6, h: 6, m: x === 138 ? 'mark' : 'mist', b: 0.3 });
  }
  t.ball(74, 14, 34, 1.8, { m: 'gold' });
  const r = (open * 100 * Math.PI) / 180;
  if (open > 0.02) k.box({ x: 180 - Math.cos(r) * 21 - 21, y: 14 + Math.sin(r) * 21 - 1.1, z: 6, w: 42, d: 2.2, h: 59, m: 'mark', b: 0.5, yaw: -open * 100 });
  else t.ball(144, 14, 34, 1.8, { m: 'steel' });
  k.route([[104, 172, 8], [104, 92, 8], [159, 92, 8], [159, 26, 8]], part(p, 0.05, 0.95));
  const at = go < 0.55 ? ([104, mix(172, 92, go / 0.55)] as const) : ([mix(104, 159, (go - 0.55) / 0.45), 92] as const);
  k.group('lead', () => k.person({ x: at[0], y: at[1], z: 6, size: 1.2, on: true, face: 285, who: 7 }));
  k.group('team', () => { k.person({ x: 34, y: 132, z: 6, size: 1.12, suit: 'slate', face: -20 }); k.person({ x: 62, y: 168, z: 6, size: 1.12, suit: 'mist', face: -40 }); return null; });
  k.group('desk', () => { t.sized(1.3, [42, 78, 6], () => { desk(k, 42, 78, 6, 44, 22, 22); laptop(k, 36, 77, 28); paper(k, 54, 79, 28, 10, 14, 6); }); return null; });
  t.sized(1.7, [200, 166, 6], () => tree(k, t, 200, 166, 6));
};

/** Readings held in glass against a set limit. The last one goes past it. */
const monitorScene: SolidDraw = (k, t, p) => {
  const heights = [30, 44, 36, 52, 46, 62];
  const LIMIT = 74;
  const last = mix(24, 118, part(p, 0.35, 0.95));
  k.box({ x: 0, y: 0, w: 240, d: 150, h: 6 });
  k.box({ x: 6, y: 40, z: 6, w: 228, d: 74, h: 4, m: 'navy', b: 1 });
  [...heights, last].forEach((h, i) => {
    const x = 24 + i * 32;
    const over = i === 6 && last > LIMIT;
    const level = i === 6 ? h : h * part(p, i * 0.05, 0.3 + i * 0.05);
    k.group(`g${i}`, () => {
      k.drum({ x, y: 77, z: 10, r: 12, h: 4, m: 'steel', b: 1 });
      k.drum({ x, y: 77, z: 14, r: 9, h: Math.max(1, level), m: over ? 'mark' : i % 2 ? 'slate' : 'navy', b: 0.8 });
      k.drum({ x, y: 77, z: 14, r: 11, h: 122, m: 'glass', b: 0.8 });
      k.drum({ x, y: 77, z: 136, r: 12, h: 3.4, m: 'steel', b: 1 });
      for (let n = 1; n < 6; n += 1) k.box({ x: x - 5, y: 88, z: 14 + n * 20, w: 10, d: 0.6, h: 0.8, m: 'mist', b: 0.1 });
      return null;
    });
  });
  k.box({ x: 4, y: 58, z: 14 + LIMIT, w: 232, d: 38, h: 1.1, m: 'glass', b: 0.3 });
  k.box({ x: 4, y: 95, z: 13.4 + LIMIT, w: 232, d: 1.6, h: 2.2, m: last > LIMIT ? 'danger' : 'ink', b: 0.4 });
  k.person({ x: 60, y: 130, z: 6, size: 0.9, face: 280 }); k.person({ x: 176, y: 132, z: 6, size: 0.9, suit: 'slate', face: 290 });
};

/** Recorded answers, fixed weights, a position on the scale, and a finding that can be traced back. */
const result: SolidDraw = (k, t, p) => {
  const position = mix(0, 80, part(p, 0.5, 0.78));
  k.box({ x: 0, y: 0, w: 480, d: 130, h: 5 });
  k.group('answers', () => {
    k.box({ x: 7, y: 10, z: 5, w: 112, d: 110, h: 3, m: 'timber', s: 'timber', b: 0.8 });
    for (let i = 0; i < 12; i += 1) {
      const x = 14 + (i % 4) * 26; const y = 18 + Math.floor(i / 4) * 34; const h = 1 + 5 * part(p, i * 0.02, 0.14 + i * 0.02);
      const on = [2, 5, 11].includes(i) && p > 0.2;
      k.box({ x, y, z: 8, w: 19, d: 24, h, m: on ? 'mark' : 'white', b: 1 });
      k.box({ x: x + 3, y: y + 5, z: 8 + h, w: 12, d: 2, h: 0.4, m: 'slate', b: 0.1 }); k.box({ x: x + 3, y: y + 10, z: 8 + h, w: 8, d: 2, h: 0.4, m: 'mist', b: 0.1 });
    }
    return null;
  });
  k.route([[122, 64, 8], [150, 64, 8]], part(p, 0.22, 0.34));
  k.group('weights', () => {
    k.box({ x: 156, y: 36, z: 5, w: 92, d: 56, h: 4, m: 'ink', b: 1 });
    [30, 50, 39].forEach((h, i) => { const g = part(p, 0.28 + i * 0.05, 0.46 + i * 0.05); const x = 174 + i * 28; if (g <= 0.05) return; k.drum({ x, y: 64, z: 9, r: 12, h: h * g, m: 'steel', b: 1.6 }); k.drum({ x, y: 64, z: 9 + h * g, r: 4, h: 5, m: 'steel', b: 0.8 }); k.drum({ x, y: 64, z: 14 + h * g, r: 7, h: 4, m: 'steel', b: 1.8 }); });
    return null;
  });
  k.route([[250, 64, 8], [274, 64, 8]], part(p, 0.46, 0.54));
  k.group('scale', () => {
    k.box({ x: 280, y: 42, z: 5, w: 116, d: 44, h: 7, m: 'white', b: 1.4 }); k.box({ x: 286, y: 59, z: 12, w: 104, d: 10, h: 1.4, m: 'dark', b: 0.5 });
    for (let i = 0; i <= 20; i += 1) k.box({ x: 288 + i * 5, y: i % 5 ? 49 : 46, z: 12, w: 0.8, d: i % 5 ? 6 : 9, h: 0.5, m: 'ink', b: 0.1 });
    k.box({ x: 286 + position * 0.8, y: 52, z: 13, w: 11, d: 24, h: 7, m: 'steel', b: 1.6 }); k.box({ x: 290 + position * 0.8, y: 60, z: 20, w: 3, d: 8, h: 16, m: 'mark', b: 0.8 });
    return null;
  });
  k.route([[396, 64, 8], [412, 64, 8]], part(p, 0.76, 0.84));
  k.group('finding', () => {
    paper(k, 444, 65, 5, 54, 92, 0, { sheets: 2 + Math.round(6 * part(p, 0.8, 0.95)) });
    k.mark(422, 60, 40, 8, 5 + 0.7 * (2 + Math.round(6 * part(p, 0.8, 0.95))), part(p, 0.86, 1));
    return null;
  });
};

/** Records held by three systems, one above the other, joined by the one value they share. */
const connect: SolidDraw = (k, t, p) => {
  const gap = mix(20, 96, part(p, 0, 0.5));
  for (let i = 0; i < 3; i += 1) k.group(`record${i}`, () => { record(k, i * gap, part(p, 0.35 + i * 0.1, 0.6 + i * 0.1), 64, 22); return null; });
  k.route([[150, 75, 2 * gap + 9], [150, 75, 9]], part(p, 0.6, 1));
};
/** One system's record: a tray, the page it holds and the value that matters. */
export function record(k: Kit, z: number, marked: number, at = 62, tall = 24) {
  k.box({ x: 0, y: 0, z, w: 190, d: 150, h: 4.4, m: 'navy', b: 1.6 });
  k.box({ x: 7, y: 7, z: z + 4.4, w: 176, d: 136, h: 1.8, m: 'paper', b: 0.3 });
  const top = z + 6.2;
  k.box({ x: 18, y: 18, z: top, w: 74, d: 6, h: 0.3, m: 'navy', b: 0.1 });
  [36, 47, 104, 115, 126].forEach((y, n) => { for (let c = 0; c < 4; c += 1) k.box({ x: 18 + c * 40, y, z: top, w: [30, 22, 34, 18][(c + n) % 4], d: 3.2, h: 0.25, m: c ? 'mist' : 'slate', b: 0.1 }); });
  k.mark(14, at, 162, tall, top, marked);
  for (let c = 0; c < 4; c += 1) k.box({ x: 20 + c * 40, y: at + tall / 2 - 2, z: top + (marked > 0.9 ? 0.7 : 0), w: [30, 24, 28, 22][c], d: 4, h: 0.3, m: 'ink', b: 0.1 });
}

const papers: SolidDraw = (k, t, p) => {
  const open = part(p, 0, 0.8);
  for (let i = 0; i < 4; i += 1) {
    const x = 82 + i * 16 * open; const y = 140 - i * 14 * open; const z = i * mix(5, 30, open);
    k.group(`page${i}`, () => { paper(k, x, y, z, 124, 160, mix(0, [-5, 3, -2, 0][i], open), { sheets: 4 }); if (i === 3) k.mark(x - 50, y - 6, 84, 9, z + 2.8, part(p, 0.55, 0.95)); return null; });
  }
  k.group('pen', () => { const e = part(p, 0.5, 0.9); if (e > 0.02) { const x = 170; const y = 96; const z = 95 + (1 - e) * 40; t.rod([x, y - 40, z], [x + 4, y + 14, z], 2.4, { m: 'navy' }); t.rod([x + 4, y + 14, z], [x + 4.8, y + 23, z - 1.2], 1.2, { m: 'steel' }); t.rod([x - 0.6, y - 42, z], [x - 0.2, y - 38, z], 2.5, { m: 'steel' }); } return null; });
};

/** Two people, one table and the paper between them. */
const meeting: SolidDraw = (k, t, p) => {
  const near = part(p, 0, 0.6);
  k.box({ x: 0, y: 0, w: 210, d: 210, h: 6 });
  k.drum({ x: 105, y: 104, z: 6, r: 92, h: 1, m: 'mist', b: 0.3 });
  k.drum({ x: 105, y: 104, z: 7, r: 22, h: 2, m: 'steel', b: 0.8 }); k.drum({ x: 105, y: 104, z: 9, r: 5, h: 34, m: 'steel', b: 0.6 }); k.drum({ x: 105, y: 104, z: 42, r: 50, h: 3.4, m: 'wood', b: 1.2 });
  k.group('paper', () => { paper(k, 98, 104, 45.4, 30, 40, 82, { sheets: 2 }); paper(k, 124, 116, 45.4, 22, 30, 70, { on: p > 0.6 }); return null; });
  k.group('laptop', () => { t.sized(1.5, [88, 76, 45.4], () => laptop(k, 88, 76, 45.4)); return null; });
  for (const [x, y] of [[72, 126], [140, 84]]) { k.drum({ x, y, z: 45.4, r: 4, h: 7, m: 'white', b: 0.8 }); k.drum({ x, y, z: 51.6, r: 3.3, h: 0.9, m: 'bark', b: 0.2 }); }
  k.group('client', () => k.person({ x: mix(14, 40, near), y: 104, z: 7, size: 1.7, face: 5, suit: 'slate', who: 5 }));
  k.group('adviser', () => k.person({ x: mix(200, 172, near), y: 104, z: 7, size: 1.7, on: true, face: 175, who: 8 }));
  for (const [x, y, back] of [[96, 24, -1], [112, 186, 1]] as const) t.sized(1.7, [x, y, 7], () => chair(k, x, y, 7, back));
};

const FAMILIES: readonly ModelName[] = ['controls', 'governance', 'detection', 'thirdParty', 'people', 'identification', 'digital', 'culture'];
/** The range of offerings: eight families, each a working model on its own plot. */
const catalogue: SolidDraw = (k, t, p) => {
  k.box({ x: 0, y: 0, w: 230, d: 124, h: 6 });
  FAMILIES.forEach((id, i) => {
    const x = 35 + (i % 4) * 53.4; const y = 35 + Math.floor(i / 4) * 54;
    k.group(id, () => model(k, id, x, y, 6, { size: 0.66, t: part(p, i * 0.07, 0.4 + i * 0.08), on: i === 5 }));
  });
};

/** A generated likeness gives the instruction. The check that cannot be satisfied by a likeness stops it. */
const likeness: SolidDraw = (k, t, p) => {
  const up = part(p, 0.3, 0.7);
  k.box({ x: 0, y: 0, w: 230, d: 190, h: 6 });
  k.group('real', () => k.person({ x: 40, y: 52, z: 6, size: 1.45, face: 10 }));
  k.group('copy', () => { k.ghost(40, 142, 6, part(p, 0, 0.3)); k.drum({ x: 40, y: 142, z: 6, r: 15, h: 1.6, m: 'steel', b: 0.6 }); return null; });
  k.route([[58, 142, 9], [114, 142, 9]], part(p, 0.1, 0.5));
  k.group('check', () => {
    for (const y of [20, 92, 164]) k.box({ x: 118, y, z: 6, w: 12, d: 6, h: 74, m: 'navy', b: 1.2 });
    k.box({ x: 117, y: 19, z: 80, w: 14, d: 152, h: 8, m: 'navy', b: 1.6 });
    for (const y of [26, 98]) k.box({ x: 122.6, y, z: 8, w: 2.4, d: 66, h: mix(4, 62, up), m: 'glass', b: 0.4 });
    k.box({ x: 121.6, y: 98, z: 6 + mix(2, 60, up), w: 4.4, d: 66, h: 3.4, m: 'mark', b: 0.8 }); k.box({ x: 121.6, y: 26, z: 6 + mix(2, 60, up), w: 4.4, d: 66, h: 3.4, m: 'mark', b: 0.8 });
    k.box({ x: 104, y: 86, z: 6, w: 9, d: 14, h: 34, m: 'steel', b: 1 }); k.box({ x: 104, y: 87, z: 40, w: 9, d: 12, h: 2.4, m: 'dark', b: 0.6 });
    return null;
  });
  k.group('payment', () => model(k, 'payment', 184, 96, 6));
};

const retail: SolidDraw = (k, t, p) => { k.box({ x: 0, y: 0, w: 170, d: 170, h: 5 }); k.group('shop', () => model(k, 'retail', 85, 85, 5, { size: 2.1, t: part(p, 0, 0.9), on: true })); };
const digital: SolidDraw = (k, t, p) => { k.box({ x: 0, y: 0, w: 180, d: 160, h: 5 }); k.group('room', () => model(k, 'digital', 88, 82, 5, { size: 2.05, t: part(p, 0, 0.9), on: true })); };

const logistics: SolidDraw = (k, t, p) => {
  const go = part(p, 0.2, 0.9);
  k.box({ x: 0, y: 0, w: 170, d: 170, h: 6 });
  const row = (y: number, z: number, m: Material) => k.group(`c${y}${z}`, () => { container(k, 62, y, z, m, {}, 92, 32, 33); return null; });
  row(24, 6, 'olive'); row(24, 39.4, 'denim'); row(60, 6, 'ochre'); if (go < 0.02) row(60, 39.4, 'white');
  if (go >= 0.02) k.group('moved', () => { const z = mix(39.4, 29, part(p, 0.5, 0.95)) + Math.sin(go * Math.PI) * 26; const y = mix(60, 128, go); container(k, 62, y, z, 'mark', {}, 92, 32, 33); if (go < 0.98) for (const a of [22, 102]) t.rod([a, y, z + 33], [a, y, 128], 0.6, { m: 'dark' }); return null; });
  // The trailer that receives it.
  k.box({ x: 12, y: 114, z: 21, w: 104, d: 28, h: 7, m: 'dark', b: 1 }); k.box({ x: 122, y: 111, z: 14, w: 30, d: 34, h: 40, m: 'denim', b: 4 }); k.box({ x: 137, y: 113, z: 33, w: 16, d: 30, h: 15, m: 'dark', b: 2 }); k.box({ x: 112, y: 114, z: 14, w: 16, d: 28, h: 7, m: 'dark', b: 1 });
  for (const x of [28, 47, 104, 138]) for (const y of [112, 142]) { k.drum({ x, y: y + 0.6, z: 11, r: 8, h: 7, m: 'tyre', pitch: 90, b: 1.4 }); k.drum({ x, y: y + 2.6, z: 11.5, r: 3.8, h: 6, m: 'steel', pitch: 90, b: 0.6 }); }
  k.person({ x: 140, y: 74, z: 6, size: 0.86, face: 130, site: true });
};

const publicSector: SolidDraw = (k, t, p) => {
  k.box({ x: 0, y: 0, w: 190, d: 150, h: 6 });
  k.group('hall', () => model(k, 'governance', 88, 72, 6, { size: 1.9, t: part(p, 0, 0.92), on: true }));
  t.sized(1.7, [168, 24, 6], () => tree(k, t, 168, 24, 6)); t.sized(1.5, [170, 132, 6], () => tree(k, t, 170, 132, 6));
  t.rod([176, 78, 6], [176, 78, 82], 1, { m: 'steel' }); k.box({ x: 176, y: 77.4, z: 64, w: 24, d: 1, h: 15, m: 'navy', b: 0.3, yaw: 0 });
};

const utilities: SolidDraw = (k, t, p) => {
  k.box({ x: 0, y: 0, w: 190, d: 160, h: 6 });
  k.group('tank', () => {
    k.drum({ x: 52, y: 50, z: 6, r: 36, h: 4, m: 'slate', b: 1 }); k.drum({ x: 52, y: 50, z: 10, r: 33, h: 66, m: 'white', b: 2 }); k.drum({ x: 52, y: 50, z: 76, r: 33, h: 10, m: 'mist', taper: 0.3, b: 1 });
    for (const z of [30, 52]) k.drum({ x: 52, y: 50, z, r: 33.7, h: 1.6, m: 'steel', b: 0.5 });
    for (const a of [34, 41]) t.rod([a + 30, 81 - (a - 34) * 0.6, 10], [a + 30, 81 - (a - 34) * 0.6, 80], 0.6, { m: 'ink' });
    for (let i = 0; i < 11; i += 1) t.rod([64, 81, 14 + i * 6], [71, 76.8, 14 + i * 6], 0.5, { m: 'ink' });
    return null;
  });
  k.group('small', () => { for (const [x, y] of [[126, 34], [160, 34]]) { k.drum({ x, y, z: 6, r: 15, h: 46, m: 'ochre', b: 1.4 }); t.ball(x, y, 52, 14.6, { m: 'ochre' }); k.drum({ x, y, z: 26, r: 15.6, h: 1.4, m: 'steel', b: 0.4 }); } return null; });
  const flow = part(p, 0.1, 0.7);
  for (const [a, b] of [[[52, 82, 18], [52, 126, 18]], [[52, 126, 18], [112, 126, 18]], [[126, 50, 18], [126, 70, 18]], [[126, 70, 18], [84, 70, 18]]] as readonly (readonly [P3, P3])[]) { t.rod(a, b, 4, { m: 'pipe' }); t.ball(...a, 5.2, { m: 'pipe' }); t.ball(...b, 5.2, { m: 'pipe' }); }
  for (const x of [66, 94]) k.box({ x: x - 2, y: 122, z: 6, w: 4, d: 8, h: 9, m: 'slate', b: 0.5 });
  k.route([[52, 88, 24], [52, 126, 24], [114, 126, 24]], flow);
  k.group('valve', () => { t.rod([80, 126, 22], [80, 126, 34], 1.4, { m: 'steel' }); for (let i = 0; i < 12; i += 1) { const a = (i / 12) * 6.283; const b = ((i + 1) / 12) * 6.283; t.rod([80 + Math.cos(a) * 8, 126 + Math.sin(a) * 8, 34], [80 + Math.cos(b) * 8, 126 + Math.sin(b) * 8, 34], 1.1, { m: 'safety' }); } t.rod([72, 126, 34], [88, 126, 34], 0.7, { m: 'safety' }); t.rod([80, 118, 34], [80, 134, 34], 0.7, { m: 'safety' }); return null; });
  k.group('house', () => { k.box({ x: 114, y: 102, z: 6, w: 54, d: 42, h: 38, m: 'brick', s: 'glazed', b: 0.8 }); k.box({ x: 111, y: 99, z: 44, w: 60, d: 48, h: 3.4, m: p > 0.65 ? 'mark' : 'white', b: 0.8 }); return null; });
  k.person({ x: 92, y: 146, z: 6, size: 0.74, face: 250, site: true });
};

const social: SolidDraw = (k, t, p) => {
  k.box({ x: 0, y: 0, w: 180, d: 160, h: 6 });
  // A records store: open shelving, files by the hundred, and one drawn out.
  k.box({ x: 12, y: 14, z: 6, w: 124, d: 4, h: 88, m: 'wood', b: 0.8 });
  for (const x of [12, 73, 133]) k.box({ x, y: 14, z: 6, w: 3, d: 34, h: 88, m: 'wood', b: 0.6 });
  const pull = 20 * part(p, 0.2, 0.8);
  for (let r = 0; r < 4; r += 1) {
    k.box({ x: 12, y: 16, z: 10 + r * 21, w: 124, d: 32, h: 1.8, m: 'timber', b: 0.4 });
    for (let i = 0; i < 18; i += 1) {
      if ((i * 5 + r * 3) % 11 === 4 || i === 9) continue;
      const on = r === 2 && i === 12; const h = 14 + ((i * 7 + r * 5) % 4);
      const file = () => k.box({ x: 16.5 + i * 6.5, y: 22 + (on ? pull : 0), z: 11.8 + r * 21, w: 5.2, d: 24, h, m: on ? 'mark' : (['card', 'white', 'denim', 'card', 'olive', 'white', 'clay'] as const)[(i * 3 + r * 2) % 7], b: 0.5 });
      if (on) k.group('file', file); else file();
    }
  }
  t.sized(1.35, [62, 116, 6], () => { desk(k, 62, 116, 6, 62, 28, 21); paper(k, 52, 117, 27, 15, 20, 6, { sheets: 2 }); paper(k, 72, 116, 27, 15, 20, -8); });
  k.group('person', () => k.person({ x: 112, y: 78, z: 6, size: 1.2, face: 262, suit: 'slate' })); k.group('clerk', () => k.person({ x: 60, y: 82, z: 6, size: 1.2, face: 85 }));
  t.sized(1.25, [152, 132, 6], () => { for (const h of [0, 10]) { k.box({ x: 144, y: 124, z: 6 + h, w: 17, d: 15, h: 9.6, m: 'card', b: 0.5 }); } });
};

/** Three records of the same party become one. */
const resolve: SolidDraw = (k, t, p) => {
  k.box({ x: 0, y: 0, w: 200, d: 150, h: 6 });
  const x = mix(8, 26, part(p, 0, 0.5));
  [16, 60, 104].forEach((y, i) => {
    k.route([[x + 60, y + 15, 9], [104, y + 15, 9], [104, 75, 9], [132, 75, 9]], part(p, 0.3 + i * 0.08, 0.7 + i * 0.08));
    k.group(`id${i}`, () => { k.box({ x, y, z: 6, w: 60, d: 32, h: 3, m: 'white', b: 1.2 }); k.box({ x: x + 5, y: y + 6, z: 9, w: 15, d: 20, h: 0.6, m: 'mist', b: 0.2 }); k.drum({ x: x + 12.5, y: y + 12, z: 9.4, r: 3.6, h: 0.7, m: 'slate', b: 0.2 }); k.box({ x: x + 7.5, y: y + 17.5, z: 9.4, w: 10, d: 7, h: 0.7, m: 'slate', b: 0.2 }); [7, 13, 19].forEach((r, n) => k.box({ x: x + 25, y: y + r, z: 9, w: [28, 20 + i * 4, 24][n], d: 2.6, h: 0.35, m: n ? 'mist' : 'ink', b: 0.1 })); return null; });
  });
  const g = part(p, 0.5, 0.95);
  k.group('one', () => { k.drum({ x: 159, y: 75, z: 6, r: 30, h: 4 + 4 * g, m: g > 0.4 ? 'mark' : 'mist', b: 1.4 }); if (g > 0.05) t.sized(Math.max(0.1, g), [159, 75, 14], () => k.person({ x: 159, y: 75, z: 6 + 4 + 4 * g, size: 1.25, face: 60 })); return null; });
};

/** One relationship at a time, each held by its own record. */
const hops: SolidDraw = (k, t, p) => {
  const stops = [[31, 103], [81, 37], [133, 103], [187, 37]] as const;
  const what: readonly ModelName[] = ['thirdParty', 'payment', 'people', 'organisation'];
  k.box({ x: 0, y: 0, w: 220, d: 134, h: 6 });
  stops.slice(1).forEach(([x, y], i) => k.route([[stops[i][0], stops[i][1], 8.6], [x, stops[i][1], 8.6], [x, y, 8.6]], part(p, 0.15 + i * 0.22, 0.4 + i * 0.22)));
  stops.forEach(([x, y], i) => k.group(what[i], () => model(k, what[i], x, y, 6, { size: 0.64, t: part(p, i * 0.2, 0.3 + i * 0.22), on: i === 3 && p > 0.7 })));
};

/** Two separate sources that agree, and a third that has not been supplied. */
const corroborate: SolidDraw = (k, t, p) => {
  const lift = 26 * part(p, 0.2, 0.7);
  k.box({ x: 0, y: 0, w: 230, d: 140, h: 6 });
  k.outline([[158, 24, 6], [216, 24, 6], [216, 116, 6], [158, 116, 6]]);
  k.box({ x: 161, y: 27, z: 6, w: 52, d: 86, h: 1, m: 'glass', b: 0.3 });
  [12, 84].forEach((x, i) => k.group(`source${i}`, () => {
    const h = 6 + lift * (i ? 0.7 : 1);
    k.box({ x, y: 20, z: 6, w: 62, d: 100, h, m: i ? 'slate' : 'navy', b: 1.6 });
    paper(k, x + 31, 70, 6 + h, 54, 90, 0, { sheets: 2 });
    k.mark(x + 7, 66, 46, 10, 7.4 + h, part(p, 0.45 + i * 0.15, 0.7 + i * 0.15));
    return null;
  }));
};

/** A named person takes the decision with the papers in front of them. */
const decide: SolidDraw = (k, t, p) => {
  k.box({ x: 0, y: 0, w: 210, d: 160, h: 6 });
  k.group('person', () => k.person({ x: 104, y: 34, z: 6, on: true, size: 1.75, face: 90 }));
  k.box({ x: 18, y: 62, z: 36, w: 174, d: 70, h: 4, m: 'wood', s: 'timber', b: 1.2 });
  for (const x of [26, 162]) k.box({ x, y: 68, z: 6, w: 22, d: 58, h: 30, m: 'wood', b: 0.8 });
  k.box({ x: 48, y: 72, z: 14, w: 114, d: 2, h: 22, m: 'wood', b: 0.4 });
  paper(k, 48, 98, 40, 32, 42, -5, { sheets: 3 }); paper(k, 160, 98, 40, 32, 42, 6, { sheets: 5 });
  k.group('decision', () => { paper(k, 104, 98, 40 + 12 * part(p, 0.3, 0.8), 36, 46, 0, { sheets: 2, on: p > 0.5 }); return null; });
  t.rod([128, 84, 41.6], [131, 110, 41.6], 1.4, { m: 'navy' });
  t.sized(1.2, [182, 74, 40], () => lamp(t, 180, 76, 40));
};

export const SOLID_SCENES: Record<string, SolidDraw> = {
  assess, build, enable, monitor: monitorScene, result, connect, papers, meeting, catalogue, likeness, retail, logistics, publicSector, utilities, social, digital, resolve, hops, corroborate, decide,
};
