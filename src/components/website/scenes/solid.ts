import { mix, type Finish, type Kit, type Material, type Surface } from './iso';
import type { Instance, Vec3 } from './engine';

const SURFACES: Record<Surface, number> = { ribs: 1, glazed: 2, screen: 3, flutes: 4, coins: 5, timber: 6, crate: 7, page: 8, rack: 9, keys: 10, masonry: 11, grid: 12 };
const linear = (hex: string): Vec3 => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as unknown as Vec3;
type Stuff = { color: Vec3; rough: number; metal?: number; alpha?: number; glow?: number };
/**
 * What things are made of. Objects have the muted colours they have in life. Three colours are kept for
 * meaning and never used for an object: `mark` is what MK points out, `danger` is a gap or a breach, and
 * navy is a recorded reading.
 */
const STUFF: Record<Material, Stuff> = {
  // The model's own board, and plain painted surfaces.
  white: { color: linear('#f3f3f0'), rough: 0.5 },
  stone: { color: linear('#e2e4e3'), rough: 0.78 },
  paper: { color: linear('#fbfaf6'), rough: 0.92 },
  navy: { color: linear('#17335c'), rough: 0.32 },
  ink: { color: linear('#17202e'), rough: 0.38 },
  slate: { color: linear('#76828f'), rough: 0.5 },
  mist: { color: linear('#bcc6ce'), rough: 0.55 },
  dark: { color: linear('#161c26'), rough: 0.45 },
  // Meaning.
  mark: { color: linear('#98c9c2'), rough: 0.4 },
  danger: { color: linear('#a83232'), rough: 0.42 },
  // Metal and glass.
  steel: { color: linear('#c3c7ca'), rough: 0.26, metal: 0.92 },
  gold: { color: linear('#cfa75a'), rough: 0.3, metal: 0.85 },
  glass: { color: linear('#cfe0ea'), rough: 0.07, alpha: 0.16 },
  // Timber, planting and masonry.
  timber: { color: linear('#c2a47e'), rough: 0.58 },
  wood: { color: linear('#82634c'), rough: 0.5 },
  bark: { color: linear('#6b5142'), rough: 0.85 },
  leaf: { color: linear('#6c8c55'), rough: 0.9 },
  leafB: { color: linear('#86a068'), rough: 0.9 },
  lawn: { color: linear('#a3b482'), rough: 0.95 },
  sand: { color: linear('#dccdb2'), rough: 0.8 },
  brick: { color: linear('#b48a74'), rough: 0.85 },
  // Goods, vehicles and plant.
  card: { color: linear('#c6a983'), rough: 0.85 },
  note: { color: linear('#a8b08a'), rough: 0.85 },
  ochre: { color: linear('#c29a58'), rough: 0.5 },
  olive: { color: linear('#69775a'), rough: 0.6 },
  denim: { color: linear('#4d7296'), rough: 0.5 },
  clay: { color: linear('#ac816a'), rough: 0.6 },
  safety: { color: linear('#e0ab38'), rough: 0.45 },
  pipe: { color: linear('#4f86a8'), rough: 0.35 },
  tyre: { color: linear('#23262a'), rough: 0.85 },
  // People.
  camel: { color: linear('#a5835c'), rough: 0.8 },
  charcoal: { color: linear('#454b54'), rough: 0.8 },
  shirt: { color: linear('#b9cde0'), rough: 0.8 },
  hair: { color: linear('#3a2a22'), rough: 0.7 },
  skinA: { color: linear('#6e4630'), rough: 0.6 },
  skinB: { color: linear('#8f6042'), rough: 0.6 },
  skinC: { color: linear('#c79a78'), rough: 0.6 },
};
/** What people wear, by the kind of dress a scene asks for. */
const WARDROBE: Partial<Record<Material, readonly Material[]>> = {
  navy: ['navy', 'charcoal', 'denim', 'navy', 'charcoal'],
  slate: ['camel', 'olive', 'charcoal', 'denim', 'camel'],
  mist: ['shirt', 'white', 'shirt', 'white', 'shirt'],
};

type Options = { dark?: boolean; lift?: (group: string) => number };
/**
 * How round a block is. Everything is softened in proportion to its own size, as moulded things are:
 * a slab keeps generous corners and a thin rolled edge, a cube is rounded evenly, a pin stays a pin.
 */
function soften([x, y, z]: Vec3, roll?: number, corner?: number) {
  const [thin, mid] = [x, y, z].sort((a, b) => a - b);
  const panel = z > thin && thin < Math.max(x, y) * 0.4;
  const axis = !panel ? 2 : x < y ? 0 : 1;
  const bevel = Math.max(roll ?? 0, Math.min(3.2, mid * 0.3, thin * 0.5));
  return { axis, bevel, corner: Math.max(bevel, corner ?? Math.min(8, mid * 0.3)) };
}
export type SolidKit = Kit & { list: Instance[] };

/** Builds a scene as lit solids. It answers every call the line-drawing kit answers. */
export function solidKit(at: Kit['at'], { dark = false, lift }: Options = {}): SolidKit {
  const list: Instance[] = [];
  const away: Stuff = dark ? { color: linear('#33496c'), rough: 0.7 } : { color: linear('#e6e8e9'), rough: 0.8 };
  let group: string | null = null;
  let up = 0;

  const push = (round: boolean, c: Vec3, half: Vec3, { m = 'white', s, b, r, yaw = 0, pitch = 0, taper = 1, dim, base = false }: Finish & { dim?: boolean; base?: boolean }) => {
    if (half[0] <= 0 || half[1] <= 0 || half[2] <= 0.02) return;
    const stuff = STUFF[m];
    const fade = dim ? 0.48 : 0;
    const color = stuff.color.map((v, i) => mix(v, away.color[i], fade)) as unknown as Vec3;
    list.push({
      round, c: [c[0], c[1], c[2] + up], half, ...(round ? { bevel: b ?? Math.min(2, half[2] * 0.6), corner: 0, axis: 2 } : soften(half, b, r ?? (base ? 14 : undefined))), taper, yaw: (yaw * Math.PI) / 180, pitch: (pitch * Math.PI) / 180,
      surface: s ? SURFACES[s] : 0, color, alpha: stuff.alpha ? (dim ? stuff.alpha * 0.5 : stuff.alpha) : 1, rough: mix(stuff.rough, away.rough, fade), metal: (stuff.metal ?? 0) * (1 - fade), glow: stuff.glow ?? 0, group, solid: base,
    });
  };

  const box: Kit['box'] = ({ x, y, z = 0, w, d, h, on, dim, m, s, ...rest }) => {
    if (h <= 0.05) return null;
    // A wide, thin block is the ground a scene stands on.
    const base = h <= 10 && w * d > 12000 && !group;
    push(false, [x + w / 2, y + d / 2, z + h / 2], [w / 2, d / 2, h / 2], { m: on ? 'mark' : m ?? (base ? 'stone' : 'white'), s: s ?? (base ? 'grid' : undefined), dim: dim && !base, base, ...rest });
    return null;
  };
  const drum: Kit['drum'] = ({ x, y, z = 0, r, h, on, dim, m, ...rest }) => {
    if (h <= 0.05) return null;
    push(true, [x, y, z + h / 2], [r, r, h / 2], { m: on ? 'mark' : m, dim, ...rest, b: Math.max(rest.b ?? 0, Math.min(2.4, r * 0.3, h * 0.3)) });
    return null;
  };
  const ball = (x: number, y: number, z: number, r: number, look: Finish & { dim?: boolean } = {}) => push(true, [x, y, z], [r, r, r], { ...look, b: r });
  const rod = (a: Vec3, b: Vec3, r: number, look: Finish & { dim?: boolean } = {}) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...d);
    if (l < 0.01) return;
    push(true, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r, r, l / 2 + r], {
      b: r, ...look, pitch: (Math.acos(d[2] / l) * 180) / Math.PI, yaw: (Math.atan2(d[0], -d[1]) * 180) / Math.PI,
    });
  };

  /** A figure at the scale of an architect's model: dressed, standing, facing the way it is told. */
  const person: Kit['person'] = ({ x, y, z = 0, on, dim, size = 1, suit = 'navy', face = 45, site, who }) => {
    const k = size * 1.04;
    const a = (face * Math.PI) / 180;
    const f = [Math.cos(a), Math.sin(a)];
    const at3 = (side: number, front: number, height: number): Vec3 => [x + (-f[1] * side + f[0] * front) * k, y + (f[0] * side + f[1] * front) * k, z + height * k];
    const self = who ?? Math.abs(Math.round(x * 3 + y * 7 + face));
    // People differ. The choice follows where they stand, so it never changes between frames.
    const skin = { m: (['skinA', 'skinB', 'skinA', 'skinC', 'skinB'] as const)[self % 5], dim };
    const wear = WARDROBE[suit]?.[(self >> 1) % 5] ?? suit;
    const jacket = { m: on ? ('mark' as const) : site ? ('safety' as const) : wear, dim };
    const sleeve = site && !on ? { m: 'denim' as const, dim } : jacket;
    const trousers = { m: on || wear === 'camel' || wear === 'white' ? ('ink' as const) : wear === 'navy' ? ('charcoal' as const) : ('navy' as const), dim };
    const hair = { m: (['dark', 'hair', 'dark', 'dark', 'slate'] as const)[(self >> 2) % 5], dim };
    for (const side of [-1, 1]) {
      rod(at3(side * 2, 0, 2.6), at3(side * 1.9, 0, 23), 1.9 * k, trousers);
      const [sx, sy, sz] = at3(side * 2.1, 1.3, 1.1);
      push(false, [sx, sy, sz], [3.3 * k, 1.6 * k, 1.1 * k], { m: 'dark', dim, b: 0.9 * k, yaw: face });
      rod(at3(side * 5, -0.2, 37.4), at3(side * 5.9, 0.4, 29.6), 1.5 * k, sleeve);
      rod(at3(side * 5.9, 0.4, 29.6), at3(side * 5.2, 3, 23), 1.3 * k, sleeve);
      ball(...at3(side * 5.1, 3.5, 21.6), 1.3 * k, skin);
    }
    const [tx, ty, tz] = at3(0, 0, 30.6);
    push(true, [tx, ty, tz], [3.9 * k, 2.7 * k, 9.4 * k], { ...jacket, b: 2.5 * k, taper: 1.3, yaw: face + 90 });
    const [px, py, pz] = at3(0, 2.75, 36);
    push(false, [px, py, pz], [0.4 * k, 0.95 * k, 2.6 * k], { m: 'paper', dim, b: 0.3 * k, yaw: face });
    rod(at3(0, -0.1, 38.6), at3(0, 0.1, 42), 1.35 * k, skin);
    const [hx, hy, hz] = at3(0, 0.4, 45);
    push(true, [hx, hy, hz], [3.05 * k, 2.6 * k, 3.7 * k], { ...skin, b: 2.55 * k, yaw: face });
    const [cx, cy, cz] = at3(0, -0.55, 46.4);
    push(true, [cx, cy, cz], [2.95 * k, 2.8 * k, 2.9 * k], { ...hair, b: 2.7 * k, yaw: face });
    if (site) {
      const [vx, vy, vz] = at3(0, 0.15, 46.9);
      push(true, [vx, vy, vz], [4.1 * k, 4.4 * k, 0.45 * k], { m: 'white', dim, b: 0.4 * k, yaw: face });
      push(true, [vx, vy, vz + 1.4 * k], [3.4 * k, 3.4 * k, 2.4 * k], { m: 'white', dim, b: 2.3 * k, yaw: face });
    }
    return null;
  };

  const strip = (a: Vec3, b: Vec3, wide: number, tall: number, look: Finish) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.05) return;
    push(false, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + tall / 2], [l / 2, wide / 2, tall / 2], { b: 0.05, yaw: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, ...look });
  };
  const rule: Kit['rule'] = (x1, y1, x2, y2, z, faint = true) => {
    strip([x1, y1, z], [x2, y2, z], 1.7, 0.25, { m: faint ? 'mist' : 'navy' });
    return null;
  };
  const mark: Kit['mark'] = (x, y, w, d, z, t = 1) => {
    if (t > 0.01) push(false, [x + (w * t) / 2, y + d / 2, z + 0.35], [(w * t) / 2, d / 2, 0.35], { m: 'mark', b: 0.15 });
    return null;
  };
  const outline: Kit['outline'] = (points) => {
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let n = 0; n < Math.floor(l / 9); n += 1) {
        const f = (n * 9 + 1.5) / l; const t = Math.min(1, (n * 9 + 6.5) / l);
        strip([mix(a[0], b[0], f), mix(a[1], b[1], f), a[2]], [mix(a[0], b[0], t), mix(a[1], b[1], t), a[2]], 1.4, 0.8, { m: 'slate' });
      }
    });
    return null;
  };
  const route: Kit['route'] = (points, t = 1, tone = 'mark') => {
    if (t <= 0.004) return null;
    const lengths = points.slice(1).map((b, i) => Math.hypot(b[0] - points[i][0], b[1] - points[i][1], b[2] - points[i][2]));
    let left = lengths.reduce((sum, v) => sum + v, 0) * t;
    let from = points[0] as Vec3;
    const look: Finish = { m: tone };
    const thick = tone === 'danger' ? 2.6 : 1.7;
    for (let i = 0; i < lengths.length && left > 0; i += 1) {
      const share = Math.min(1, left / (lengths[i] || 1));
      const to = points[i + 1].map((v, n) => mix(points[i][n], v, share)) as unknown as Vec3;
      rod(from, to, thick, look);
      from = to;
      left -= lengths[i];
    }
    ball(...from, tone === 'danger' ? 6 : 4.4, look);
    return null;
  };
  /** A person made of glass: the look of someone, with nobody inside it. */
  const ghost: Kit['ghost'] = (x, y, z, t) => {
    const from = list.length;
    person({ x, y, z, size: 1.42 });
    for (const item of list.slice(from)) Object.assign(item, { color: STUFF.glass.color, alpha: 0.1 + 0.16 * t, rough: 0.08, metal: 0 });
    return null;
  };
  const land = (t: number, draw: () => unknown) => {
    const from = list.length;
    draw();
    if (t >= 1) return;
    const e = Math.max(0, t);
    const placed = list.splice(from);
    if (e < 0.02) return;
    for (const item of placed) list.push({ ...item, c: [item.c[0], item.c[1], item.c[2] + (1 - e) * 26], half: item.half.map((v) => v * e) as unknown as Vec3, bevel: item.bevel * e, corner: item.corner * e });
  };
  const sized = (f: number, about: Vec3, draw: () => unknown) => {
    const from = list.length;
    draw();
    if (f === 1) return;
    for (const item of list.splice(from)) list.push({ ...item, c: item.c.map((v, i) => about[i] + (v - about[i]) * f) as unknown as Vec3, half: item.half.map((v) => v * f) as unknown as Vec3, bevel: item.bevel * f, corner: item.corner * f });
  };
  const fine: Kit['fine'] = (draw) => { draw({ ball, rod, land, sized }); return null; };
  const inGroup: Kit['group'] = (id, draw) => {
    if (group === id) { draw(); return null; }
    const outer = group; const before = up;
    group = id;
    up = before + (lift?.(id) ?? 0);
    draw();
    group = outer; up = before;
    return null;
  };
  return { solid: true, at, box, drum, person, rule, mark, outline, route, ghost, fine, group: inGroup, list };
}
