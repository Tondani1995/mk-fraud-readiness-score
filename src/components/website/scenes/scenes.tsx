import type { ReactNode } from 'react';
import { mix, part, type Kit } from './iso';
import { model, type ModelName } from './models';
import { SOLID_SCENES } from './solidScenes';

/** `p` runs from 0 to 1 as the scene is read. At 1 every scene is complete and makes sense as a still. */
type Draw = (k: Kit, p: number) => ReactNode;
type Scene = { view: string; draw: Draw };

/** The five ordinary processes on MK's map of an organisation. */
export type ProcessId = 'finance' | 'people' | 'procurement' | 'digital' | 'governance';

const PROCESS_MODELS: Record<ProcessId, ModelName> = { finance: 'payment', people: 'people', procurement: 'thirdParty', digital: 'digital', governance: 'governance' };

export function processObject(k: Kit, id: ProcessId, x: number, y: number, z: number, on = false, dim = false, size = 1): ReactNode[] {
  if (k.solid) return [k.group(id, () => model(k, PROCESS_MODELS[id], x, y, z, { on, dim, size }))];
  switch (id) {
    case 'finance':
      return [0, 1, 2].map((i) => k.box({ x: x - 30 + i * 3, y: y - 18 - i * 2, z: z + i * 9, w: 60, d: 36, h: 5, on: on && i === 2, dim }));
    case 'people':
      return [
        k.person({ x: x - 20, y: y - 14, z, dim }),
        k.person({ x: x + 20, y: y - 12, z, on, dim }),
        k.person({ x: x - 2, y: y + 20, z, dim }),
      ];
    case 'procurement':
      return [
        k.box({ x: x - 36, y: y - 14, z, w: 28, d: 28, h: 24, dim }),
        k.box({ x: x - 8, y: y - 3, z: z + 8, w: 18, d: 6, h: 6, dim }),
        k.box({ x: x + 10, y: y - 14, z, w: 28, d: 28, h: 24, on, dim }),
      ];
    case 'digital':
      return [
        k.box({ x: x - 34, y: y - 16, z, w: 60, d: 6, h: 42, dim }),
        k.box({ x: x - 34, y: y + 4, z, w: 60, d: 26, h: 4, on, dim }),
      ];
    default:
      return [
        k.box({ x: x - 34, y: y - 30, z, w: 64, d: 60, h: 8, dim }),
        k.box({ x: x - 23, y: y - 20, z: z + 8, w: 42, d: 40, h: 10, dim }),
        k.box({ x: x - 12, y: y - 10, z: z + 18, w: 20, d: 20, h: 20, on, dim }),
      ];
  }
}

const assess: Draw = (k, p) => {
  const reach = mix(20, 122, part(p, 0.1, 0.85));
  const rows = [44, 66, 88, 110, 132, 154];
  const behind = reach;
  const gantry = [
    k.box({ x: 14, y: behind, z: 6, w: 7, d: 7, h: 62 }),
    k.box({ x: 180, y: behind, z: 6, w: 7, d: 7, h: 62 }),
    k.box({ x: 14, y: behind, z: 68, w: 173, d: 7, h: 8, on: true }),
  ];
  return [
    k.box({ x: 0, y: 0, w: 200, d: 200, h: 6, m: 'timber' }),
    k.box({ x: 38, y: 22, z: 6, w: 124, d: 158, h: 4 }),
    k.mark(50, 82, 92, 13, 10, part(p, 0.45, 0.7)),
    ...rows.map((y, i) => k.rule(52, y, [140, 122, 138, 110, 146, 118][i], y, 10, y > reach)),
    ...gantry,
  ];
};

const build: Draw = (k, p) => {
  const posts = [[34, 34], [150, 34], [34, 150], [150, 150]] as const;
  const slab = part(p, 0.4, 0.72);
  const upper = part(p, 0.68, 1);
  return [
    k.box({ x: 0, y: 0, w: 200, d: 200, h: 6 }),
    k.rule(20, 100, 180, 100, 6),
    k.rule(100, 20, 100, 180, 6),
    ...posts.map(([x, y], i) => k.box({ x, y, z: 6, w: 16, d: 16, h: 62 * part(p, i * 0.07, 0.24 + i * 0.07) })),
    slab > 0 ? k.box({ x: 24, y: 24, z: mix(150, 68, slab), w: 152, d: 152, h: 10, on: true }) : null,
    upper > 0 ? [
      k.box({ x: 58, y: 58, z: mix(190, 78, upper), w: 84, d: 84, h: 30, m: 'sand' }),
      k.box({ x: 80, y: 80, z: mix(240, 108, upper), w: 40, d: 40, h: 24 }),
    ] : null,
  ];
};

const enable: Draw = (k, p) => {
  const reached = part(p, 0.1, 0.55);
  return [
    k.box({ x: 0, y: 0, w: 220, d: 200, h: 6 }),
    k.box({ x: 172, y: 26, z: 6, w: 8, d: 44, h: 62, m: 'wood' }),
    k.box({ x: 172, y: 126, z: 6, w: 8, d: 44, h: 62, dim: true, m: 'wood' }),
    k.box({ x: 88, y: 82, z: 6, w: 38, d: 38, h: 4, on: reached > 0.95, m: 'timber' }),
    k.route([[34, 101, 8], [107, 101, 11], [140, 48, 8], [168, 48, 8]], mix(0, 1, part(p, 0.1, 0.95))),
    k.person({ x: 34, y: 48, z: 6 }),
    k.person({ x: 34, y: 101, z: 6, on: true, size: 1.25 }),
    k.person({ x: 34, y: 158, z: 6 }),
  ];
};

const monitor: Draw = (k, p) => {
  const heights = [30, 44, 36, 52, 46, 62];
  const LIMIT = 74;
  const last = mix(24, 124, part(p, 0.35, 0.95));
  return [
    k.box({ x: 0, y: 0, w: 240, d: 150, h: 6 }),
    ...[40, 80, 120, 160, 200].map((x) => k.rule(x, 12, x, 138, 6)),
    ...heights.map((h, i) => k.box({ x: 14 + i * 32, y: 60, z: 6, w: 18, d: 34, h: h * part(p, i * 0.05, 0.3 + i * 0.05), m: 'denim' })),
    k.box({ x: 206, y: 60, z: 6, w: 18, d: 34, h: Math.min(last, LIMIT), m: 'denim' }),
    k.outline([[6, 40, 6 + LIMIT], [234, 40, 6 + LIMIT], [234, 114, 6 + LIMIT], [6, 114, 6 + LIMIT]]),
    last > LIMIT ? k.box({ x: 206, y: 60, z: 6 + LIMIT, w: 18, d: 34, h: last - LIMIT, on: true }) : null,
  ];
};

/** Recorded answers, fixed weights, a position on the scale, and a finding that can be traced back. */
const result: Draw = (k, p) => {
  const answers = Array.from({ length: 12 }, (_, i) => i);
  const position = mix(0, 92, part(p, 0.5, 0.78));
  return [
    k.box({ x: 0, y: 0, w: 480, d: 130, h: 5 }),
    ...answers.map((i) => k.box({
      x: 14 + (i % 4) * 26, y: 18 + Math.floor(i / 4) * 34, z: 5, w: 18, d: 22,
      h: 5 + 8 * part(p, i * 0.02, 0.14 + i * 0.02), on: [2, 5, 11].includes(i) && p > 0.2,
    })),
    k.route([[122, 64, 7], [156, 64, 7]], part(p, 0.22, 0.34)),
    ...[34, 58, 44].map((h, i) => k.box({ x: 164 + i * 28, y: 46, z: 5, w: 20, d: 36, h: h * part(p, 0.28 + i * 0.05, 0.46 + i * 0.05) })),
    k.route([[250, 64, 7], [274, 64, 7]], part(p, 0.46, 0.54)),
    k.box({ x: 282, y: 44, z: 5, w: 112, d: 40, h: 6 }),
    ...[310, 338, 366].map((x) => k.rule(x, 46, x, 82, 11)),
    k.box({ x: 286 + position * 0.72, y: 38, z: 11, w: 7, d: 52, h: 30, on: true }),
    k.route([[396, 64, 7], [412, 64, 7]], part(p, 0.76, 0.84)),
    k.box({ x: 418, y: 22, z: 5, w: 50, d: 86, h: 4 + 5 * part(p, 0.8, 0.95) }),
    p > 0.85 ? k.mark(425, 56, 36, 10, 14, part(p, 0.86, 1)) : null,
    ...[34, 46, 76, 90].map((y) => k.rule(425, y, 458, y, 5 + 4 + 5 * part(p, 0.8, 0.95))),
  ];
};

/** Records held by three systems, one above the other, joined by the one value they share. */
const connect: Draw = (k, p) => {
  const gap = mix(20, 96, part(p, 0, 0.5));
  return [
    ...[0, 1, 2].flatMap((i) => {
      const z = i * gap;
      return [
        k.box({ x: 0, y: 0, z, w: 190, d: 150, h: 6 }),
        ...[24, 44, 104, 124].map((row, n) => k.rule(20, row, [150, 110, 130, 96][(n + i) % 4], row, z + 6)),
        k.mark(18, 64, 150, 22, z + 6, part(p, 0.35 + i * 0.1, 0.6 + i * 0.1)),
      ];
    }),
    k.route([[150, 75, 2 * gap + 8], [150, 75, 8]], part(p, 0.6, 1)),
  ];
};

/** A set of papers, squared up and read. */
const papers: Draw = (k, p) => [0, 1, 2, 3].flatMap((i) => {
  const open = part(p, 0, 0.8);
  const x = 20 + i * 16 * open;
  const y = 60 - i * 14 * open;
  const z = i * mix(5, 34, open);
  return [
    k.box({ x, y, z, w: 124, d: 160, h: 4 }),
    ...(i === 3 ? [
      k.mark(x + 14, y + 52, 88, 14, z + 4, part(p, 0.55, 0.95)),
      ...[24, 40, 60, 80, 96, 112, 132].map((row, n) => k.rule(x + 16, y + row, x + [96, 70, 98, 104, 88, 100, 58][n], y + row, z + 4)),
    ] : []),
  ];
});

/** Two people, one table and the paper between them. */
const meeting: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 210, d: 210, h: 6 }),
  k.person({ x: mix(10, 46, part(p, 0, 0.6)), y: 104, z: 6, size: 1.6 }),
  k.drum({ x: 108, y: 104, z: 6, r: 50, h: 34, m: 'wood' }),
  k.box({ x: 82, y: 86, z: 40, w: 52, d: 38, h: 3, on: p > 0.6 }),
  k.person({ x: mix(204, 172, part(p, 0, 0.6)), y: 104, z: 6, on: true, size: 1.6 }),
];

/** The range of offerings: eight families, drawn as a cabinet of blocks. */
const catalogue: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 230, d: 124, h: 6 }),
  ...Array.from({ length: 8 }, (_, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const rise = part(p, i * 0.08, 0.36 + i * 0.08);
    return k.box({ x: 14 + col * 53, y: 14 + row * 53, z: 6, w: 42, d: 42, h: [52, 70, 40, 60, 34, 48, 26, 40][i] * rise, on: i === 5 });
  }),
];

/** A generated likeness gives the instruction. The check that cannot be satisfied by a likeness stops it. */
const likeness: Draw = (k, p) => {
  const [x, y] = k.at(40, 142, 58);
  const [bx, by] = k.at(40, 142, 6);
  return [
    k.box({ x: 0, y: 0, w: 230, d: 190, h: 6 }),
    k.person({ x: 40, y: 52, z: 6, size: 1.45 }),
    k.box({ x: 120, y: 24, z: 6, w: 8, d: 142, h: mix(4, 66, part(p, 0.3, 0.7)), on: true }),
    ...processObject(k, 'finance', 184, 96, 6),
    <g key="copy" data-likeness opacity={0.35 + 0.65 * part(p, 0, 0.3)}>
      <path d={`M${bx - 16} ${by - 32}V${by}A16 9.2 0 0 0 ${bx + 16} ${by}V${by - 32}A16 9.2 0 0 0 ${bx - 16} ${by - 32}Z`} />
      <circle cx={x} cy={y} r={12.3} />
    </g>,
    k.route([[58, 142, 8], [114, 142, 8]], part(p, 0.1, 0.5)),
  ];
};

const retail: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 170, d: 170, h: 6 }),
  ...[0, 1, 2].map((i) => k.box({ x: 16, y: 18 + i * 48, z: 6, w: 22, d: 38, h: 78, m: 'timber' })),
  k.box({ x: 78, y: 46, z: 6, w: 66, d: 84, h: 34, m: 'wood' }),
  k.box({ x: 92, y: 60, z: 40, w: 34, d: 34, h: 16, m: 'timber' }),
  k.box({ x: 96, y: 98, z: 40, w: 28, d: 4, h: 44 * part(p, 0.2, 0.8), on: true, lit: true }),
];
const logistics: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 170, d: 170, h: 6 }),
  ...[[16, 16], [64, 16], [16, 64], [64, 64]].map(([x, y], i) => k.box({ x, y, z: 6, w: 44, d: 44, h: 38, m: (['ochre', 'olive', 'denim', 'ochre'] as const)[i % 4] })),
  k.box({ x: 16, y: 16, z: 44, w: 44, d: 44, h: 38, m: 'denim' }),
  k.box({ x: mix(64, 114, part(p, 0.2, 0.9)), y: mix(16, 112, part(p, 0.2, 0.9)), z: mix(44, 6, part(p, 0.5, 0.95)), w: 44, d: 44, h: 38, on: true }),
];
const publicSector: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 190, d: 150, h: 6 }),
  k.box({ x: 14, y: 14, z: 6, w: 162, d: 122, h: 8, m: 'sand' }),
  k.box({ x: 26, y: 24, z: 14, w: 138, d: 60, h: 56, m: 'sand' }),
  ...[0, 1, 2, 3].map((i) => k.box({ x: 30 + i * 38, y: 100, z: 14, w: 12, d: 12, h: 56, on: i === 2 && p > 0.6, lit: true })),
  k.box({ x: 20, y: 18, z: 70 + 40 * (1 - part(p, 0, 0.6)), w: 150, d: 104, h: 12 }),
  k.box({ x: 48, y: 36, z: 82 + 60 * (1 - part(p, 0.1, 0.75)), w: 94, d: 66, h: 12 }),
];
const utilities: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 190, d: 160, h: 6 }),
  k.drum({ x: 52, y: 50, z: 6, r: 34, h: 74 }),
  k.drum({ x: 132, y: 44, z: 6, r: 24, h: 50, m: 'ochre' }),
  k.route([[52, 88, 10], [52, 126, 10], [118, 126, 10]], part(p, 0.1, 0.7)),
  k.box({ x: 120, y: 104, z: 6, w: 44, d: 36, h: 40, on: p > 0.65, m: 'brick' }),
];
const social: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 180, d: 160, h: 6 }),
  k.box({ x: 16, y: 20, z: 6, w: 100, d: 114, h: 10, m: 'wood' }),
  ...[0, 1, 2, 3, 4].map((i) => k.box({ x: 24, y: 30 + i * 20, z: 16 + (i === 2 ? 26 * part(p, 0.2, 0.8) : 0), w: 84, d: 6, h: 54, on: i === 2, lit: true, m: 'card' })),
  k.person({ x: 148, y: 82, z: 6, size: 1.5 }),
];
const digital: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 180, d: 160, h: 6 }),
  k.box({ x: 20, y: 26, z: 6, w: 132, d: 8, h: 88 }),
  k.box({ x: 20, y: 56, z: 6, w: 132, d: 44, h: 5, m: 'timber' }),
  ...[0, 1, 2, 3].map((i) => k.box({ x: 24 + i * 32, y: 116, z: 6, w: 24, d: 24, h: 8 + [10, 26, 18, 34][i] * part(p, 0.1 + i * 0.1, 0.5 + i * 0.12), on: i === 3 })),
];

/** Three records of the same party become one. */
const resolve: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 200, d: 150, h: 6 }),
  ...[16, 60, 104].flatMap((y, i) => {
    const x = mix(8, 26, part(p, 0, 0.5));
    return [
      k.route([[x + 60, y + 15, 8], [104, y + 15, 8], [104, 75, 8], [132, 75, 8]], part(p, 0.3 + i * 0.08, 0.7 + i * 0.08)),
      k.box({ x, y, z: 6, w: 58, d: 30, h: 7 }),
      k.rule(x + 8, y + 11, x + 48, y + 11, 13),
      k.rule(x + 8, y + 20, x + 36, y + 20, 13),
    ];
  }),
  k.box({ x: 134, y: 50, z: 6, w: 50, d: 50, h: mix(4, 40, part(p, 0.5, 0.95)), on: p > 0.6 }),
];

/** One relationship at a time, each held by its own record. */
const hops: Draw = (k, p) => {
  const stops = [[16, 88], [66, 22], [118, 88], [172, 22]] as const;
  return [
    k.box({ x: 0, y: 0, w: 220, d: 134, h: 6 }),
    ...stops.slice(1).map(([x, y], i) => k.route([[stops[i][0] + 15, stops[i][1] + 15, 8], [x + 15, stops[i][1] + 15, 8], [x + 15, y + 15, 8]], part(p, 0.15 + i * 0.22, 0.4 + i * 0.22))),
    ...stops.map(([x, y], i) => k.box({ x, y, z: 6, w: 30, d: 30, h: mix(6, [20, 32, 24, 48][i], part(p, i * 0.2, 0.3 + i * 0.22)), on: i === 3 && p > 0.7 })),
  ];
};

/** Two separate sources that agree, and a third that has not been supplied. */
const corroborate: Draw = (k, p) => {
  const lift = 26 * part(p, 0.2, 0.7);
  return [
    k.box({ x: 0, y: 0, w: 230, d: 140, h: 6 }),
    k.outline([[158, 24, 8], [216, 24, 8], [216, 116, 8], [158, 116, 8]]),
    ...[12, 84].flatMap((x, i) => [
      k.box({ x, y: 20, z: 6, w: 60, d: 100, h: 6 + lift * (i ? 0.7 : 1) }),
      ...[36, 48, 94, 106].map((y, n) => k.rule(x + 8, y, x + [50, 40, 46, 32][n], y, 12 + lift * (i ? 0.7 : 1))),
      k.mark(x + 7, 62, 46, 16, 12 + lift * (i ? 0.7 : 1), part(p, 0.45 + i * 0.15, 0.7 + i * 0.15)),
    ]),
  ];
};

/** A named person takes the decision with the papers in front of them. */
const decide: Draw = (k, p) => [
  k.box({ x: 0, y: 0, w: 210, d: 160, h: 6 }),
  k.person({ x: 104, y: 28, z: 6, on: true, size: 1.7 }),
  k.box({ x: 18, y: 62, z: 6, w: 174, d: 70, h: 30, m: 'wood' }),
  ...[30, 84, 138].map((x, i) => k.box({ x, y: 78, z: 36 + (i === 1 ? 14 * part(p, 0.3, 0.8) : 0), w: 42, d: 42, h: 3, on: i === 1 && p > 0.5 })),
];

const DRAWN = {
  resolve: { view: '-134 -11 308 158', draw: resolve },
  hops: { view: '-120 -11 311 164', draw: hops },
  corroborate: { view: '-125 -25 324 185', draw: corroborate },
  decide: { view: '-143 -35 325 190', draw: decide },
  assess: { view: '-177 -55 351 223', draw: assess },
  build: { view: '-177 -124 351 292', draw: build },
  enable: { view: '-157 -76 330 252', draw: enable },
  monitor: { view: '-134 -57 341 224', draw: monitor },
  result: { view: '-117 -10 528 292', draw: result },
  connect: { view: '-134 -168 299 310', draw: connect },
  papers: { view: '-184 -63 342 219', draw: papers },
  meeting: { view: '-186 -42 368 217', draw: meeting },
  catalogue: { view: '-111 -42 311 197', draw: catalogue },
  likeness: { view: '-168 -36 368 211', draw: likeness },
  retail: { view: '-151 -61 299 204', draw: retail },
  logistics: { view: '-151 -60 299 203', draw: logistics },
  publicSector: { view: '-134 -99 299 242', draw: publicSector },
  utilities: { view: '-143 -51 308 197', draw: utilities },
  social: { view: '-143 -52 299 195', draw: social },
  digital: { view: '-143 -65 299 208', draw: digital },
} satisfies Record<string, Scene>;
export type SceneName = keyof typeof DRAWN;

/** Every scene, drawn in line or built as a lit model depending on the kit it is given. */
export const SCENES = Object.fromEntries(
  Object.entries(DRAWN).map(([name, scene]) => [name, {
    view: scene.view,
    draw: (k: Kit, p: number) => (k.solid ? k.fine((tools) => SOLID_SCENES[name](k, tools, p)) : scene.draw(k, p)),
  }]),
) as Record<SceneName, Scene>;
