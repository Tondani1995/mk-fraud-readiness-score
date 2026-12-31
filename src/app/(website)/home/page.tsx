import { HomeStory } from '@/components/website/Home/HomeStory';
import Wrapper from '@/components/website/Wrapper';
import ProductFeature from '@/components/website/FraudIntelligence/ProductFeature';
import ProofSection from '@/components/website/Home/ProofSection';
import TriggersSection from '@/components/website/Home/TriggersSection';
import { loadPublishedInsights } from '@/lib/website/insights/repository';

export const revalidate = 3600;

/**
 * Homepage sequence: the decision MK helps with, shown on one supplier request; the free assessment
 * and what comes back from it; the four points of entry; what stands behind the advice; and when to
 * bring MK in. Service detail, product tiers and pricing live deeper.
 */
export default async function HomePg() {
  const insights = await loadPublishedInsights();

  return (
    <Wrapper>
      <main className="bg-white">
        <HomeStory />
        <ProofSection insights={insights} />
        <ProductFeature />
        <TriggersSection />
      </main>
    </Wrapper>
  );
}
