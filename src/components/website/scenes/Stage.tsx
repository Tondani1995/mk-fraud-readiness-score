'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { kit, type Kit } from './iso';
import { afterPaint } from './afterPaint';
import type { Camera, Instance, Vec3, View } from './engine';
import styles from './Scene.module.css';

const ELEVATION = 35.264;
let lit: typeof import('./lit') | null = null;
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type StageTag = { id: string; at: Vec3; content: ReactNode; active?: boolean };
export type StageProps = {
  /** The drawing's own frame: x, y, width, height. */
  view: View;
  yaw: number;
  draw: (k: Kit) => ReactNode;
  name?: string;
  className?: string;
  /** How strongly near things are larger than far ones. 0 keeps every level parallel to its label. */
  lens?: number;
  /** Shown beside the part under the pointer. */
  names?: Record<string, string>;
  onPick?: (group: string) => void;
  onHover?: (group: string | null) => void;
  tags?: readonly StageTag[];
  /** A part held up from outside the model, such as the one being read about. */
  raised?: string | null;
  /** Offers a button that turns the model, for a keyboard or a single press. */
  turn?: boolean;
  /** Lines and labels in the drawing's own units, laid over the model. */
  children?: ReactNode;
};

/**
 * One model on the page. It is served as a line drawing, and becomes a lit solid that can be turned
 * and handled where the device supports it. Everything it shows is also written beside it.
 */
export function Stage({ view, yaw, draw, name, className = '', lens = 0.00055, names, onPick, onHover, tags, raised = null, turn = false, children }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const tagRefs = useRef(new Map<string, HTMLSpanElement>());
  const [solid, setSolid] = useState(false);
  const live = useRef({
    turn: 0, tilt: 0, goalTurn: 0, goalTilt: 0, hover: null as string | null, held: null as null | { id: number; x: number; y: number; far: number; speed: number },
    lifts: new Map<string, number>(), size: null as null | { w: number; h: number; bx: number; by: number; ratio: number }, seen: false, ready: false, frame: 0, rest: 0,
    list: [] as Instance[], camera: null as Camera | null, dragged: false,
  });
  const latest = useRef({ view, yaw, draw, lens, tags, raised });
  latest.current = { view, yaw, draw, lens, tags, raised };

  const fit = () => {
    const { size } = live.current;
    const { view: v } = latest.current;
    if (!size) return null;
    const scale = Math.min(size.w / v.w, size.h / v.h);
    const w = (size.w + size.bx * 2) / scale;
    const h = (size.h + size.by * 2) / scale;
    return { scale, frame: { x: v.x + v.w / 2 - w / 2, y: v.y + v.h / 2 - h / 2, w, h } };
  };

  const paint = useCallback(() => {
    const state = live.current;
    if (!state.ready || !lit) return;
    const { project, solidKit } = lit;
    const engine = lit.getEngine();
    const node = canvas.current;
    const placed = fit();
    if (!engine || !node || !placed || !state.seen || !state.size) return;
    const now = latest.current;
    const flat = kit(now.yaw);
    const dark = Boolean(host.current?.closest('.on-navy'));
    const k = solidKit(flat.at, { dark, lift: (id) => (state.lifts.get(id) ?? 0) * 9 });
    now.draw(k);
    if (!k.list.length) return;
    const ground = k.list.find((item) => item.solid);
    const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity];
    if (!ground) for (const item of k.list) for (let i = 0; i < 3; i += 1) { lo[i] = Math.min(lo[i], item.c[i] - item.half[i]); hi[i] = Math.max(hi[i], item.c[i] + item.half[i]); }
    const pivot: Vec3 = ground ? [ground.c[0], ground.c[1], ground.c[2] + ground.half[2]] : [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]];
    const camera: Camera = { yaw: now.yaw + state.turn, elevation: ELEVATION + state.tilt, pivot, base: flat.at(...pivot), lens: now.lens };
    state.list = k.list;
    state.camera = camera;
    const { w, h, bx, by, ratio } = state.size;
    const pw = Math.round((w + bx * 2) * ratio); const ph = Math.round((h + by * 2) * ratio);
    if (node.width !== pw || node.height !== ph) { node.width = pw; node.height = ph; }
    const picture = engine.render(k.list, camera, placed.frame, pw, ph, dark);
    const context = node.getContext('2d');
    if (!picture || !context) return;
    context.clearRect(0, 0, pw, ph);
    context.drawImage(picture, 0, 0, pw, ph, 0, 0, pw, ph);

    const spot = (p: Vec3) => { const [x, y] = project(camera, p); return [(x - placed.frame.x) * placed.scale - bx, (y - placed.frame.y) * placed.scale - by]; };
    for (const tag of now.tags ?? []) {
      const [x, y] = spot(tag.at);
      const element = tagRefs.current.get(tag.id);
      if (element) element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }
    if (tip.current && state.hover) {
      let top = -Infinity; let cx = 0; let cy = 0; let n = 0;
      for (const item of k.list) if (item.group === state.hover) { top = Math.max(top, item.c[2] + item.half[2]); cx += item.c[0]; cy += item.c[1]; n += 1; }
      if (n) { const [x, y] = spot([cx / n, cy / n, top + 6]); tip.current.style.transform = `translate(${Math.min(w - 40, Math.max(40, x)).toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; }
    }
  }, []);

  const step = useCallback(() => {
    const state = live.current;
    state.frame = 0;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ease = calm ? 1 : 0.15;
    let moving = false;
    const towards = (value: number, goal: number, close: number) => {
      const next = value + (goal - value) * ease;
      if (Math.abs(goal - next) < close) return goal;
      moving = true;
      return next;
    };
    state.turn = towards(state.turn, state.goalTurn, 0.05);
    state.tilt = towards(state.tilt, state.goalTilt, 0.05);
    const up = state.hover ?? latest.current.raised;
    if (up && !state.lifts.has(up)) state.lifts.set(up, 0);
    for (const [id, value] of state.lifts) {
      const next = towards(value, id === up ? 1 : 0, 0.01);
      if (next === 0 && id !== up) state.lifts.delete(id); else state.lifts.set(id, next);
    }
    paint();
    if (moving) state.frame = requestAnimationFrame(step);
  }, [paint]);
  const wake = useCallback(() => { if (!live.current.frame) live.current.frame = requestAnimationFrame(step); }, [step]);

  // Measure, and notice when the model is near the screen. The renderer is only built when one is, after the first paint.
  useEffect(() => {
    const node = host.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const state = live.current;
    const measure = () => {
      const box = node.getBoundingClientRect();
      const page = document.documentElement.clientWidth;
      if (!box.width || !box.height) { state.size = null; return; }
      const bx = Math.max(0, Math.min(box.width * 0.16, box.left, page - box.right));
      const by = box.height * 0.16;
      state.size = { w: box.width, h: box.height, bx, by, ratio: Math.min(2, window.devicePixelRatio || 1) };
      if (canvas.current) Object.assign(canvas.current.style, { left: `${-bx}px`, top: `${-by}px`, width: `${box.width + bx * 2}px`, height: `${box.height + by * 2}px` });
      paint();
    };
    let withdraw = () => {};
    let gone = false;
    const light = () => {
      state.ready = true;
      if (lit?.getEngine()) setSolid(true);
      measure();
    };
    const seen = new IntersectionObserver(([entry]) => {
      state.seen = entry.isIntersecting;
      withdraw();
      if (!state.seen) return;
      if (state.ready) light();
      else withdraw = afterPaint(() => {
        if (lit) light();
        // If the renderer cannot be fetched the line drawing stays, and it is asked for again next time the model is near.
        else import('./lit').then((loaded) => {
          lit = loaded;
          if (!gone && state.seen) withdraw = afterPaint(light);
        }).catch(() => {});
      });
    }, { rootMargin: '25% 0px' });
    seen.observe(node);
    // Measuring moves the canvas, so it waits for the next frame rather than resizing inside the observer.
    let queued = 0;
    const resized = new ResizeObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(measure); });
    resized.observe(node);
    window.addEventListener('resize', measure);
    const forget = lit?.onEngineLost(() => setSolid(false));
    return () => { gone = true; withdraw(); seen.disconnect(); resized.disconnect(); cancelAnimationFrame(queued); window.removeEventListener('resize', measure); forget?.(); cancelAnimationFrame(state.frame); state.frame = 0; window.clearTimeout(state.rest); };
  }, [paint, solid]);
  useBrowserLayoutEffect(() => { if (solid && !live.current.frame) paint(); });

  useEffect(() => { if (solid) wake(); }, [raised, solid, wake]);

  const over = (event: ReactPointerEvent) => {
    const placed = fit();
    const state = live.current;
    if (!placed || !host.current || !state.size || !state.camera || !lit) return null;
    const box = host.current.getBoundingClientRect();
    return lit.groupAt(state.list, state.camera, (event.clientX - box.left + state.size.bx) / placed.scale + placed.frame.x, (event.clientY - box.top + state.size.by) / placed.scale + placed.frame.y);
  };
  const [named, setNamed] = useState<string | null>(null);
  const hold = (group: string | null) => {
    const state = live.current;
    if (state.hover === group) return;
    state.hover = group;
    setNamed(group);
    onHover?.(group);
    wake();
  };
  const move = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = live.current;
    if (!solid) return;
    if (state.held?.id === event.pointerId) {
      const dx = event.clientX - state.held.x; const dy = event.clientY - state.held.y;
      Object.assign(state.held, { x: event.clientX, y: event.clientY, far: state.held.far + Math.abs(dx) + Math.abs(dy), speed: dx });
      if (state.held.far < 5) return;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
      state.goalTurn += dx * 0.42;
      if (event.pointerType !== 'touch') state.goalTilt = Math.min(34, Math.max(-16, state.goalTilt + dy * 0.18));
      hold(null);
      wake();
    } else if (event.pointerType !== 'touch') hold(over(event));
  };
  const press = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!solid || event.button !== 0 || (event.target as Element).closest('button')) return;
    window.clearTimeout(live.current.rest);
    live.current.dragged = false;
    live.current.held = { id: event.pointerId, x: event.clientX, y: event.clientY, far: 0, speed: 0 };
  };
  const settle = (wait: number) => {
    const state = live.current;
    window.clearTimeout(state.rest);
    if (!state.goalTurn && !state.goalTilt) return;
    // The composed view comes back once the reader has finished with it, by the shorter way round.
    state.rest = window.setTimeout(() => {
      const whole = Math.round(state.goalTurn / 360) * 360;
      state.turn -= whole; state.goalTurn = 0; state.goalTilt = 0;
      wake();
    }, wait);
  };
  const release = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = live.current;
    const held = state.held;
    if (held?.id !== event.pointerId) return;
    state.held = null;
    if (event.type === 'pointerup' && held.far < 5) {
      const group = over(event);
      if (event.pointerType === 'touch') hold(group);
      if (group) onPick?.(group);
    } else { state.dragged = held.far >= 5; state.goalTurn += held.speed * 2.4; }
    if (event.pointerType === 'touch') settle(2600);
    wake();
  };

  const flat = solid ? null : kit(yaw);
  const label = named ? names?.[named] : undefined;
  return (
    <div
      ref={host}
      className={`${styles.stage} ${className}`}
      data-scene={name}
      data-solid={solid || undefined}
      data-over={named && (onPick || names) ? (onPick ? 'pick' : 'part') : undefined}
      onPointerMove={move}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={(event) => {
        // Turning a model that sits inside a link is not a request to follow the link.
        if (!live.current.dragged) return;
        live.current.dragged = false;
        event.preventDefault();
        event.stopPropagation();
      }}
      onPointerLeave={(event) => { if (!live.current.held && event.pointerType !== 'touch') { hold(null); settle(500); } }}
    >
      <canvas ref={canvas} aria-hidden="true" hidden={!solid} />
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} className={styles.scene} aria-hidden="true" focusable="false">
        {flat ? draw(flat) : null}
        {children}
      </svg>
      {tags?.map((tag) => {
        const [x, y] = kit(yaw).at(...tag.at);
        return (
          <span
            key={tag.id}
            ref={(node) => { if (node) tagRefs.current.set(tag.id, node); else tagRefs.current.delete(tag.id); }}
            className={styles.tag}
            data-active={tag.active || undefined}
            aria-hidden="true"
            style={solid ? undefined : ({ left: `${((x - view.x) / view.w) * 100}%`, top: `${((y - view.y) / view.h) * 100}%`, transform: 'translate(-50%, -100%)' } as CSSProperties)}
          >
            {tag.content}
          </span>
        );
      })}
      {names ? <span ref={tip} className={styles.tip} data-shown={label ? '' : undefined} aria-hidden="true">{label}</span> : null}
      {turn && solid ? (
        <button type="button" className={styles.turn} onClick={() => { live.current.goalTurn += 45; wake(); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 1 2.6 5.7M4.2 19.4l2.7-1.8 1.9 2.6" /></svg>
          <span className="sr-only">Turn the model</span>
        </button>
      ) : null}
    </div>
  );
}
