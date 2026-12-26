'use client';

import { useRef } from 'react';
import { SCENES, type SceneName } from './scenes';
import { Stage } from './Stage';
import { useSceneMotion } from './useSceneMotion';

/** A model that illustrates the text beside it. Drawing and canvas are hidden from assistive technology. */
export function Scene({ name, arrive = false, className = '' }: { name: SceneName; arrive?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { p, yaw } = useSceneMotion(ref, { arrive });
  const scene = SCENES[name];
  const [x, y, w, h] = scene.view.split(' ').map(Number);
  return (
    <div ref={ref} className={`min-h-0 ${className}`}>
      <Stage name={name} view={{ x, y, w, h }} yaw={yaw} draw={(k) => scene.draw(k, p)} turn={arrive} className="h-full" />
    </div>
  );
}
