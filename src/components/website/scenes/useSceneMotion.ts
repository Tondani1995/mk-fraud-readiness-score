'use client';

import { useEffect, useState, type RefObject } from 'react';

type Options = {
  /** Share of the viewport height at which the scene starts and is complete. */
  from?: number;
  to?: number;
  /** Plays once on arrival rather than following the scroll. For scenes at the top of a page. */
  arrive?: boolean;
  /** Follows the element past the middle of the screen, for a list read beside a scene. */
  track?: boolean;
  yaw?: number;
};

/**
 * Drives a scene from the reader's own scrolling and pointer. Nothing runs while the scene is off
 * screen or settled, scrolling is never captured, and with reduced motion the finished still is kept.
 */
export function useSceneMotion(ref: RefObject<Element | null>, { from = 0.98, to = 0.42, arrive = false, track = false, yaw = 45 }: Options = {}) {
  const [state, setState] = useState({ p: 1, yaw });

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const zone = node.closest('section') ?? node;
    let frame = 0;
    let visible = false;
    let started = 0;
    let pointer = 0;
    const now = { p: arrive ? 0 : 1, yaw };
    let primed = false;

    const step = (time: number) => {
      frame = 0;
      if (!visible || reduced.matches) return;
      const box = node.getBoundingClientRect();
      const vh = window.innerHeight;
      const through = (vh - box.top) / (vh + box.height);
      let goal = Math.min(1, Math.max(0, (from * vh - box.top) / ((from - to) * vh)));
      if (track) goal = Math.min(1, Math.max(0, (0.66 * vh - box.top) / Math.max(1, box.height)));
      if (arrive) {
        started ||= time;
        goal = Math.min(1, (time - started) / 1500);
      }
      const goalYaw = yaw + (arrive ? Math.max(0, through - 0.6) * 26 : (through - 0.5) * 18) + pointer * 9;
      if (!primed) {
        now.p = goal;
        primed = true;
      }
      now.p = arrive ? goal : now.p + (goal - now.p) * 0.16;
      now.yaw += (goalYaw - now.yaw) * 0.12;
      const settled = Math.abs(goal - now.p) < 0.002 && Math.abs(goalYaw - now.yaw) < 0.03 && (!arrive || goal === 1);
      setState(settled ? { p: goal, yaw: goalYaw } : { p: now.p, yaw: now.yaw });
      if (!settled) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!frame && visible) frame = requestAnimationFrame(step);
    };
    const move = (event: Event) => {
      const { clientX, pointerType } = event as PointerEvent;
      if (pointerType === 'touch') return;
      pointer = (clientX / window.innerWidth - 0.5) * 2;
      wake();
    };
    const still = () => {
      if (reduced.matches) setState({ p: 1, yaw });
      else wake();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible && arrive && started) {
        // Scrolled past before it was finished: it is left whole, never half built.
        started = -Infinity;
        now.p = 1;
        setState({ p: 1, yaw: now.yaw });
      }
      wake();
    }, { rootMargin: '10% 0px' });
    observer.observe(node);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    zone.addEventListener('pointermove', move);
    reduced.addEventListener('change', still);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      zone.removeEventListener('pointermove', move);
      reduced.removeEventListener('change', still);
    };
  }, [ref, from, to, arrive, track, yaw]);

  return state;
}

/** Moves a list of numbers towards their targets together, so one choice reads as one change. */
export function useEase(targets: readonly number[]) {
  const [values, setValues] = useState(targets);
  const signature = targets.join();
  useEffect(() => {
    const goal = signature.split(',').map(Number);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValues(goal);
      return;
    }
    let frame = 0;
    const step = () => {
      setValues((current) => {
        const next = current.map((value, i) => (Math.abs(goal[i] - value) < 0.01 ? goal[i] : value + (goal[i] - value) * 0.18));
        if (next.some((value, i) => value !== goal[i])) frame = requestAnimationFrame(step);
        return next;
      });
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [signature]);
  return values;
}
