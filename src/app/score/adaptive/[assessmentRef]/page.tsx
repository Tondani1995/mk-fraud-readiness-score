import { PageHeader } from '@/components/ui/PageHeader';
import { AssessmentIntro } from '@/components/adaptive/AssessmentIntro';
import { SectionShell } from '@/components/ui/SectionShell';
import { Card, CardContent } from '@/components/ui/Card';
import { AdaptiveAssessmentExperience } from '@/components/adaptive/AdaptiveAssessmentExperience';
import { getAdaptiveAssessmentState } from '@/lib/adaptive/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdaptiveAssessmentPage(
  props: { params: Promise<{ assessmentRef: string }>; searchParams?: Promise<{ token?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  if (!searchParams?.token) return <SectionShell className="w-full py-12"><PageHeader eyebrow="Fraud Readiness Assessment" title="Private resume link required" description="Open the private link returned when this assessment was started." /></SectionShell>;
  try {
    const state = await getAdaptiveAssessmentState(params.assessmentRef, searchParams.token);
    return <SectionShell className="w-full pb-16 pt-6 md:pt-8"><AssessmentIntro /><AdaptiveAssessmentExperience assessmentReference={params.assessmentRef} token={searchParams.token} initialState={state.publicState} /></SectionShell>;
  } catch (error) {
    return <SectionShell className="w-full py-12"><PageHeader eyebrow="Fraud Readiness Assessment" title="Assessment cannot be opened" description="This private assessment link is invalid or unavailable."/><Card><CardContent className="pt-6 text-sm text-mk-muted">Use the original private resume link, or start a new assessment.</CardContent></Card></SectionShell>;
  }
}
