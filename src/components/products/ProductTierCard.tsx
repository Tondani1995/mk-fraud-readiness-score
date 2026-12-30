import type { ReactNode } from 'react';
import { Scene } from '@/components/website/scenes/Scene';
import type { SceneName } from '@/components/website/scenes/scenes';

export type ProductTier = 'essential' | 'comprehensive' | 'advisory';
export type ProductTierCardProps = {
  id?: string;
  tier: ProductTier;
  label: string;
  phase: string;
  tagline: string;
  priceLabel?: string;
  description?: string;
  features: string[];
  action?: ReactNode;
  featuredLabel?: string;
  compact?: boolean;
  earlierSelected?: boolean;
};

const TIER_SCENE: Record<ProductTier, SceneName> = { essential: 'papers', comprehensive: 'build', advisory: 'meeting' };

/** Equal advisory-service presentations; the customer's earlier choice never becomes a recommendation. */
export function ProductTierCard({
  id,
  tier,
  label,
  phase,
  tagline,
  priceLabel,
  description,
  features,
  action,
  earlierSelected = false
}: ProductTierCardProps) {
  return (
    <article
      id={id}
      data-product-tier={tier}
      data-tier-visual={tier}
      data-earlier-selection={earlierSelected ? 'true' : undefined}
      aria-labelledby={`${tier}-product-title`}
      className="flex h-full flex-col rounded-panel border border-mk-rule bg-white p-6 text-mk-navy md:p-7"
    >
      <p className="mk-label">{phase}</p>
      <Scene name={TIER_SCENE[tier]} className="mt-2 aspect-[4/3] max-w-[26rem]" />
      <p className="mt-6 text-[1.0625rem] font-medium">{label}</p>
      <h3 id={`${tier}-product-title`} className="mt-1.5 text-[1.625rem] !font-normal leading-tight">
        {tagline}
      </h3>
      {priceLabel && <p className="mt-5 border-y border-mk-line py-3 text-base tabular-nums">{priceLabel}</p>}
      {earlierSelected && (
        <p className="mt-3 text-sm">
          <span className="mk-marked">You selected this option earlier.</span>
        </p>
      )}
      {description && description !== tagline && (
        <p className="mt-5 text-base leading-relaxed text-mk-muted">{description}</p>
      )}
      {features[0] && <p className="mt-4 text-[0.9375rem] leading-relaxed text-mk-muted">{features[0]}</p>}
      <details className="mk-disclosure mt-5 border-t border-mk-line text-[0.9375rem]">
        <summary>Included in {label}</summary>
        <ul className="space-y-3 pb-4 leading-relaxed text-mk-muted" aria-label={`${label} includes`}>
          {features.slice(1, 4).map((feature) => (
            <li key={feature} className="border-l border-mk-rule pl-4">{feature}</li>
          ))}
        </ul>
      </details>
      {action && <div className="mt-auto border-t border-mk-line pt-6">{action}</div>}
    </article>
  );
}
