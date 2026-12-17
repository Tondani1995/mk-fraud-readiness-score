// Separate self-service candidate following Business Hub's 54-row validation.
// Preserve the existing accepted two-product endpoint and full portfolio candidate.
import { GET as acceptedFeed } from '../products.csv/route';
import { COMMERCIAL_CATALOGUE } from '@/lib/commercial/product-catalogue';

export const dynamic = 'force-static';

export async function GET() {
  const baseline = await acceptedFeed().text();
  const free = COMMERCIAL_CATALOGUE.free;
  if (free.priceCents !== 0 || !free.selfServiceOrderable) {
    throw new Error('Free Snapshot catalogue mismatch');
  }
  const origin = 'https://www.mkfraud.co.za';
  const row = [
    'mk-fraud-readiness-snapshot', 'MK Fraud Readiness Snapshot',
    'Free, private, self-reported fraud readiness Snapshot with a score, unknowns and priority preview. No independent validation or maturity classification.',
    origin + '/fraud-readiness', 'MK Fraud Insights', 'MK Fraud Insights',
    origin + '/logo.png', 'in_stock',
    (free.priceCents / 100).toFixed(2) + ' ' + free.currency,
    '["ZA"]', 'ZA', origin, 'true', 'false', 'false'
  ];
  const body = baseline + row.map(value => '"' + value.replace(/"/g, '""') + '"').join(',') + '\r\n';
  return new Response(body, {headers: {'Content-Type':'text/csv; charset=utf-8','Cache-Control':'public, max-age=300, s-maxage=3600'}});
}
