import { NextResponse } from 'next/server';
import { z } from 'zod';
import { validateSnapshotToken } from '@/lib/respondent/tokens';
import { checkRateLimits, getClientIpHashKey } from '@/lib/security/rate-limit';
import { suggestAddresses, resolveAddress } from '@/lib/commercial/address-search';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const common = { snapshotToken: z.string().min(1).max(500), sessionToken: z.string().uuid() };
const schema = z.discriminatedUnion('action', [
  z.object({ ...common, action: z.literal('search'), query: z.string().trim().min(4).max(180) }).strict(),
  z.object({ ...common, action: z.literal('select'), placeId: z.string().regex(/^[A-Za-z0-9_-]{1,300}$/) }).strict()
]);
const reply = (body: object, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
export async function POST(request: Request, props: { params: Promise<{ assessmentRef: string }> }) {
  const key = process.env.GOOGLE_MAPS_PLACES_API_KEY?.trim();
  if (!key) return reply({ available: false }, 503);
  try {
    if (Number(request.headers.get('content-length') || 0) > 3000) return reply({ available: false }, 413);
    const raw = await request.text();
    if (raw.length > 3000) return reply({ available: false }, 413);
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) return reply({ available: false }, 400);
    const input = parsed.data;
    const ip = await checkRateLimits([{ key: getClientIpHashKey(request, 'billing-address'), maxHits: 60, windowSeconds: 60 }]);
    if (!ip.allowed) return reply({ available: false }, 429);
    const { assessmentRef } = await props.params;
    const validation = await validateSnapshotToken({ assessmentReference: assessmentRef, rawToken: input.snapshotToken, consume: false });
    if (!validation.ok) return reply({ available: false }, 403);
    const budget = await checkRateLimits([{ key: 'billing-address:assessment:' + validation.assessment.id, maxHits: 120, windowSeconds: 3600 }]);
    if (!budget.allowed) return reply({ available: false }, 429);
    return input.action === 'search'
      ? reply({ available: true, suggestions: await suggestAddresses(key, input.query, input.sessionToken) })
      : reply({ available: true, address: await resolveAddress(key, input.placeId, input.sessionToken) });
  } catch {
    // Do not log address text, provider response, private token or API key.
    return reply({ available: false }, 503);
  }
}
