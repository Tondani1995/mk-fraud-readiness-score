'use client';

import { model, type ModelName } from './models';
import { Stage } from './Stage';

/** One object on its own ground, beside a heading that names it. */
export function ModelStage({ model: id, on = false, turn = false, className = '' }: { model: ModelName; on?: boolean; turn?: boolean; className?: string }) {
  return (
    <Stage
      name={`model-${id}`}
      view={{ x: -64, y: -78, w: 128, h: 128 }}
      yaw={45}
      turn={turn}
      className={`min-h-0 ${className}`}
      draw={(k) => k.group(id, () => model(k, id, 0, 0, 0, { on }))}
    />
  );
}
