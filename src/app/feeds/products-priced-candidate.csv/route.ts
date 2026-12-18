// Isolated candidate for schema validation, not a registered feed or checkout integration.
// Free Snapshot excluded because the stable schema requires a positive regular price.
// Not submitted: service eligibility must be verified separately.
import { GET as acceptedFeed } from '../products.csv/route';
import { SCOPED_OFFERS, scopedOfferDescription, scopedOfferPath } from '@/lib/commercial/scoped-offer-catalogue';
export const dynamic = 'force-static';
const origin = 'https://www.mkfraud.co.za';
const brand = 'MK Fraud Insights';
const csvCell = (value: string) => '"' + value.replace(/"/g,'""') + '"';

export async function GET() {
  const baseline = await acceptedFeed().text();
  const rows = SCOPED_OFFERS.map(offer => [
    offer.itemId, offer.title, scopedOfferDescription(offer), origin + scopedOfferPath(offer), brand, brand,
    origin+'/logo.png', 'unknown', offer.priceInclVat.toFixed(2)+' ZAR', '["ZA"]', 'ZA', origin,
    'true', 'false', 'false'
  ]);
  return new Response(baseline + rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n', {
    headers:{'Content-Type':'text/csv; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}
  });
}
