import type { CSSProperties } from 'react';

/**
 * MK's small icons, for lists, navigation and status lines.
 *
 * Each is an ordinary business object with one part marked, seen from the same corner as the lit models
 * and built from a few solids. ObjectIcon shows the same objects larger. Brand tones only: the marked
 * part is what MK points out. No shields, padlocks or hoods.
 *
 * Icons support a visible label and are hidden from assistive technology. The drawing is worked out once
 * and served as plain SVG; the motion is CSS in foundation.css.
 */
type Tone = 'deep' | 'mid' | 'pale' | 'mark';
type P2 = readonly [number, number];
type P3 = readonly [number, number, number];
type Face = { d: readonly P2[]; tone: Tone; side: 'top' | 'left' | 'right' } | { d: readonly P2[]; line: Tone; closed?: boolean };
/** One part of an icon. Parts are set down in the order they are listed. */
type Piece = readonly Face[];

const at = ([x, y, z]: P3): P2 => [(x - y) * 0.707, (x + y) * 0.408 - z * 0.816];
const face = (tone: Tone, side: 'top' | 'left' | 'right', ...points: P3[]): Face => ({ d: points.map(at), tone, side });
const ringOf = (n: number, f: (cos: number, sin: number) => P3) => Array.from({ length: n }, (_, i) => f(Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)));

const box = (tone: Tone, x: number, y: number, z: number, w: number, d: number, h: number): Piece => [
  face(tone, 'left', [x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]),
  face(tone, 'right', [x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]),
  face(tone, 'top', [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]),
];
/** An upright drum. Its near side is lit in two halves, as a turned object is. */
const drum = (tone: Tone, x: number, y: number, z: number, r: number, h: number): Piece => {
  const arc = (from: number, to: number, height: number) => Array.from({ length: 9 }, (_, i) => { const a = ((from + ((to - from) * i) / 8) * Math.PI) / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r, height] as const; });
  return [
    face(tone, 'left', ...arc(45, 135, z), ...arc(135, 45, z + h)),
    face(tone, 'right', ...arc(-45, 45, z), ...arc(45, -45, z + h)),
    face(tone, 'top', ...ringOf(24, (c, s) => [x + c * r, y + s * r, z + h])),
  ];
};
const ball = (tone: Tone, x: number, y: number, z: number, r: number): Piece => {
  const [cx, cy] = at([x, y, z]);
  const disc = (dx: number, dy: number, f: number) => Array.from({ length: 24 }, (_, i): P2 => [cx + dx + Math.cos((i / 12) * Math.PI) * f, cy + dy + Math.sin((i / 12) * Math.PI) * f]);
  return [{ d: disc(0, 0, r), tone, side: 'left' }, { d: disc(r * 0.2, -r * 0.24, r * 0.7), tone, side: 'top' }];
};
/** A flat shape, given as x and z, standing with its front towards the reader. */
const plate = (tone: Tone, y: number, d: number, shape: readonly P2[]): Piece => [
  ...shape.flatMap(([x1, z1], i): Face[] => {
    const [x2, z2] = shape[(i + 1) % shape.length];
    // Listed anticlockwise from the front, an edge can be seen when it faces right or up.
    const right = z2 - z1; const up = x1 - x2;
    if (right + up <= 0.01) return [];
    return [face(tone, up > right ? 'top' : 'right', [x1, y, z1], [x2, y, z2], [x2, y + d, z2], [x1, y + d, z1])];
  }),
  { d: shape.map(([x, z]) => at([x, y + d, z])), tone, side: 'left' },
];
/** A line on the front of an object, or on top of it. */
const front = (on: Tone, y: number, ...points: P2[]): Piece => [{ d: points.map(([x, z]) => at([x, y, z])), line: on }];
const above = (on: Tone, z: number, ...points: P2[]): Piece => [{ d: points.map(([x, y]) => at([x, y, z])), line: on }];
const join = (...pieces: Piece[]): Piece => pieces.flat();
const round = (x: number, z: number, r: number) => Array.from({ length: 28 }, (_, i): P2 => [x + Math.cos((i / 14) * Math.PI) * r, z + Math.sin((i / 14) * Math.PI) * r]);
const someone = (tone: Tone, x: number, y: number, z = 0) => join(drum(tone, x, y, z, 2.7, 7), ball(tone, x, y, z + 10, 2.9));

const ICONS = {
  // Capabilities
  assess: () => [box('deep', 0, 0, 0, 15, 3, 20), join(box('pale', 1.6, 3, 1.6, 11.8, 0.8, 15), front('pale', 3.9, [3.6, 5], [11, 5]), front('pale', 3.9, [3.6, 13.4], [9.4, 13.4])), box('mark', 3.2, 3.8, 7.4, 8.6, 0.8, 3.6), box('mid', 4.6, -0.6, 18, 5.8, 4.6, 3.6)],
  build: () => [box('deep', 0, 0, 0, 17, 17, 3), box('mid', 2.4, 2.4, 3, 12.2, 12.2, 6.4), box('mark', 1.4, 1.4, 12.6, 14.2, 14.2, 4)],
  enable: () => [box('deep', 0, 0, 0, 18, 13, 4), box('pale', 1, 0.4, 4, 16, 12, 3.4), box('mid', 0.4, 0, 7.4, 17, 12.6, 3.8), box('mark', 2.4, 1.4, 11.2, 13, 10, 3)],
  monitor: () => [box('mid', 0, 0, 0, 4.6, 7, 7), box('mid', 6, 0, 0, 4.6, 7, 11), box('deep', 12, 0, 0, 4.6, 7, 15), box('mark', 12, 0, 15, 4.6, 7, 4.6)],
  // Assessment areas
  organisation: () => [box('deep', 0, 0, 0, 10, 10, 20), join(front('deep', 10, [2.2, 15.6], [7.8, 15.6]), front('deep', 10, [2.2, 11.4], [7.8, 11.4]), front('deep', 10, [2.2, 7.2], [7.8, 7.2])), box('mid', 10, 1, 0, 8.4, 9, 8.6), box('mark', 9.6, 0.4, 8.6, 9.4, 10.2, 2)],
  governance: () => [box('deep', 0, 0, 0, 18, 15, 2.6), box('mid', 2, 2, 2.6, 14, 6, 10), join(box('pale', 2.2, 10, 2.6, 2.4, 2.4, 10), box('pale', 7.8, 10, 2.6, 2.4, 2.4, 10), box('pale', 13.4, 10, 2.6, 2.4, 2.4, 10)), box('mark', 0.6, 0.6, 12.6, 16.8, 13.4, 3.6)],
  identification: () => [join(box('pale', 0, 0, 0, 19, 19, 2.6), above('pale', 2.6, [2, 14.6], [6.4, 14.6])), join(drum('deep', 15, 4, 2.6, 0.9, 5), ball('deep', 15, 4, 9, 2.6)), join(drum('mid', 3.6, 5, 2.6, 0.9, 5), ball('mid', 3.6, 5, 9, 2.6)), join(drum('deep', 11, 12, 2.6, 1.1, 9), ball('mark', 11, 12, 14, 4))],
  controls: () => [box('deep', 0, 0, 0, 17, 13, 18), plate('mid', 13, 1.6, round(8.5, 9, 6.6)), plate('mark', 14.6, 1.8, round(8.5, 9, 3.2))],
  detection: () => [box('mid', 3.6, -2, 0, 11, 7, 1.8), box('mid', 7.6, 0.6, 1.8, 3, 1.8, 3), box('deep', 0, 0, 4.6, 18.4, 2.6, 13.6), box('mark', 10, 2.6, 7.2, 5.8, 1, 5.6), front('deep', 2.7, [2.6, 13.4], [7.4, 13.4]), front('deep', 2.7, [2.6, 9], [7.4, 9])],
  response: () => [join(box('mid', 5, 2.6, 13, 1.6, 1.6, 3), box('mid', 11.4, 2.6, 13, 1.6, 1.6, 3), box('mid', 5, 2.6, 15.4, 8, 1.6, 1.6)), box('deep', 0, 0, 0, 18, 7, 13), front('deep', 7.1, [0.8, 7.2], [17.2, 7.2]), box('mark', 6.6, 7, 4.6, 4.8, 1.6, 5)],
  reporting: () => [box('deep', 0, 0, 0, 13, 11, 13), box('mark', 2.6, 4.4, 13, 8, 1.4, 6.4), join(box('mid', -0.6, 6, 13, 14.2, 5.6, 2.2), box('mid', -0.6, -0.6, 13, 14.2, 4.6, 2.2)), front('deep', 11.1, [3.4, 6.4], [9.6, 6.4])],
  thirdParty: () => [box('mid', 0, 0, 0, 20, 8.4, 8), join(box('deep', 0, 9.4, 0, 20, 8.4, 8), ...[4, 8, 12, 16].map((x) => front('deep', 17.9, [x, 1.8], [x, 6.2]))), box('mark', 3, 4.4, 8, 15, 8.4, 7)],
  digital: () => [...[0, 1, 2].map((i) => join(box('deep', i * 6.4, 0, 0, 5.6, 9, 17), front('deep', 9.1, [i * 6.4 + 1.5, 12.8], [i * 6.4 + 4.1, 12.8]), front('deep', 9.1, [i * 6.4 + 1.5, 8.6], [i * 6.4 + 4.1, 8.6]))), box('mark', 6.4, 0, 17, 5.6, 9, 2.6)],
  culture: () => [box('deep', 0, 0, 0, 18, 2, 13), box('mark', 2.4, 2, 3.4, 13.2, 0.8, 7.4), join(someone('mid', 2.6, 11), someone('mid', 9.4, 12.6), someone('mid', 16.2, 11))],
  people: () => [someone('mid', 0, 0), someone('deep', 8, -3), someone('mark', 7, 6)],
  improvement: () => [box('mid', 0, 0, 0, 6, 13, 5), box('mid', 6, 0, 0, 6, 13, 10), box('deep', 12, 0, 0, 6, 13, 13), box('mark', 12, 0, 13, 6, 13, 3)],
  // Objects and states
  document: () => [box('deep', 0, 0, 0, 16, 20, 2.6), join(box('pale', 0.8, 0.8, 2.6, 14.4, 18.4, 2.6), above('pale', 5.2, [3.4, 5], [12.4, 5]), above('pale', 5.2, [3.4, 9], [12.4, 9])), box('mark', 2.8, 12.4, 5.2, 10.4, 3.6, 1.2)],
  snapshot: () => [box('pale', 0, 0, 0, 19, 16, 2.4), box('mid', 2, 3, 2.4, 4, 8, 6), box('deep', 7.5, 3, 2.4, 4, 8, 10), box('deep', 13, 3, 2.4, 4, 8, 12), box('mark', 13, 3, 14.4, 4, 8, 3)],
  payment: () => [box('mid', 0, 0, 0, 20, 10, 3), box('deep', 0.4, 0, 3, 20, 10, 3), join(box('mid', 0, 0, 6, 20, 10, 3), above('mid', 9, [6.4, 1], [6.4, 9]), above('mid', 9, [13.6, 1], [13.6, 9])), drum('deep', 14, 15.4, 0, 4.2, 3.4), drum('mark', 14, 15.4, 3.4, 4.2, 3)],
  network: () => [drum('mid', 2, 2, 0, 3.8, 7), drum('mid', 17, 2, 0, 3.8, 7), drum('deep', 8, 15, 0, 3.8, 7), join(above('pale', 14, [9, 6], [9, 6]), [{ d: [[2, 2, 7], [9, 6, 14], [17, 2, 7]].map((q) => at(q as unknown as P3)), line: 'pale' }, { d: [[8, 15, 7], [9, 6, 14]].map((q) => at(q as unknown as P3)), line: 'pale' }]), ball('mark', 9, 6, 15, 3.8)],
  privateLink: () => [box('deep', 0, 0, 0, 22, 15, 1.6), join(box('pale', 0, 0, 1.6, 22, 15, 2.2), above('pale', 3.8, [0.8, 0.8], [11, 8.6], [21.2, 0.8])), drum('mark', 11, 8.4, 3.8, 3.2, 1.8)],
  clock: () => [plate('deep', 0, 4, round(10, 10, 10)), plate('pale', 4, 0.8, round(10, 10, 7.8)), front('pale', 4.9, [10, 15], [10, 10], [13.6, 8.4]), plate('mark', 4.9, 1, round(10, 10, 1.7))],
  unknown: () => [box('deep', 0, 0, 0, 15, 14, 15), front('deep', 14.1, [5, 10.4], [5.8, 12.2], [7.6, 12.8], [9.4, 12], [9.8, 10.2], [8.8, 8.8], [7.5, 7.8], [7.5, 6.2]), front('deep', 14.1, [7.5, 3.4], [7.5, 3.1]), box('mark', -0.8, -0.8, 17.4, 16.6, 15.6, 2.4)],
  attention: () => [box('mark', 1, -2.4, 0, 18, 9, 2.4), plate('deep', 0, 4, [[-0.5, 2.4], [20.5, 2.4], [11.2, 20.6], [8.8, 20.6]]), front('deep', 4.1, [10, 14.6], [10, 9]), front('deep', 4.1, [10, 5.8], [10, 5.6])],
  recorded: () => [box('deep', 0, 0, 0, 18, 18, 2.6), join(box('mark', 1.4, 1.4, 2.6, 15.2, 15.2, 3), above('mark', 5.6, [4.6, 9.6], [8, 13], [13.6, 5.6]))],
  industrial: () => [box('mid', 1, 0, 8, 3.4, 3.4, 12), box('mid', 7, 0, 8, 3.4, 3.4, 9), box('deep', 0, 0, 0, 20, 12, 8.6), box('mark', 11.4, 12, 0, 5.6, 1, 5.6), front('deep', 12.1, [2.4, 5], [8, 5])],
  retail: () => [box('deep', 0, 0, 0, 20, 9, 8), box('mid', -0.6, -0.6, 8, 21.2, 10.2, 1.8), box('deep', 11, 1.4, 9.8, 6.4, 5, 5), box('mark', 2.4, 1.8, 9.8, 5.4, 5, 5)],
  insurance: () => [box('deep', 0, 0, 0, 15, 3, 20), join(box('pale', 1.4, 3, 1.4, 12.2, 0.8, 17), front('pale', 3.9, [3.8, 15], [11, 15]), front('pale', 3.9, [3.8, 11.4], [9, 11.4])), plate('mark', 3.8, 1.2, round(9.4, 5.8, 3.4))],
} satisfies Record<string, () => readonly Piece[]>;

export type MkIconName = keyof typeof ICONS;

type Drawn = readonly { mark: boolean; faces: readonly { d: string; className: string }[] }[];
/** Sets an icon in the 24-unit grid, centred and as large as it will go. */
function setInGrid(pieces: readonly Piece[]): Drawn {
  const all = pieces.flat().flatMap((item) => item.d);
  const xs = all.map(([x]) => x); const ys = all.map(([, y]) => y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = 23 / Math.max(right - left, bottom - top);
  const place = ([x, y]: P2) => `${(12 + (x - (left + right) / 2) * scale).toFixed(2)} ${(12 + (y - (top + bottom) / 2) * scale).toFixed(2)}`;
  return pieces.map((piece) => ({
    mark: piece.some((item) => 'tone' in item && item.tone === 'mark'),
    faces: piece.map((item) => ({
      d: `M${item.d.map(place).join('L')}${'tone' in item ? 'Z' : ''}`,
      className: 'tone' in item ? `mk-${item.tone} mk-${item.side}` : `mk-line mk-on-${item.line}`,
    })),
  }));
}
const drawn: Partial<Record<MkIconName, Drawn>> = {};
/** Each icon is worked out the first time it is shown, so a page does no work for the ones it does not use. */
const draw = (name: MkIconName): Drawn => (drawn[name] ??= setInGrid(ICONS[name]()));

export function MkIcon({ name, className = '' }: { name: MkIconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-mk-icon={name} className={`mk-icon ${className}`}>
      {draw(name).map((piece, i) => (
        <g key={i} className={piece.mark ? 'mk-icon-part mk-icon-mark' : 'mk-icon-part'} style={{ '--i': i } as CSSProperties}>
          {piece.faces.map((item, n) => <path key={n} d={item.d} className={item.className} />)}
        </g>
      ))}
    </svg>
  );
}

/** Presentation lookup only: area names come from the methodology and are never changed here. */
const AREA_ICONS: readonly (readonly [RegExp, MkIconName])[] = [
  [/^profile/i, 'organisation'],
  [/about (the|your) organisation/i, 'organisation'],
  [/ethics|anti-corruption/i, 'culture'],
  [/finance|banking/i, 'payment'],
  [/customers|revenue/i, 'retail'],
  [/assets|inventory/i, 'industrial'],
  [/^detection/i, 'detection'],
  [/governance|leadership|oversight/i, 'governance'],
  [/third[- ]party|supply|supplier|procurement/i, 'thirdParty'],
  [/digital|identity|cyber/i, 'digital'],
  [/whistle|reporting culture|speak/i, 'reporting'],
  [/improve|learning/i, 'improvement'],
  [/detect|monitor/i, 'detection'],
  [/respon|incident|investigat/i, 'response'],
  [/identif|risk assessment/i, 'identification'],
  [/people|conduct|employee/i, 'people'],
  [/culture|awareness|training/i, 'culture'],
  [/control|operational/i, 'controls'],
  [/organisation/i, 'organisation'],
];

export function areaIcon(name: string): MkIconName {
  return AREA_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? 'document';
}
