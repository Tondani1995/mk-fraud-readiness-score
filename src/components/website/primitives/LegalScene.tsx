import { Scene } from '@/components/website/scenes/Scene';

/** The drawing on the legal pages. It takes no wording, so the approved text there stays as it is. */
export function LegalScene() {
  return <Scene name="papers" arrive className="mx-auto max-w-[24rem] lg:max-w-none" />;
}
