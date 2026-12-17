import { paidProductForTier, SELF_SERVICE_PAID_TIERS } from '@/lib/commercial/product-catalogue';

export const dynamic = 'force-static';

const ORIGIN = 'https://www.mkfraud.co.za';
const BRAND = 'MK Fraud Insights';
const HEADER = ['item_id','title','description','url','brand','seller_name','image_url','availability','price','target_countries','store_country','seller_url','is_eligible_search','is_eligible_checkout','is_ads_eligible'];

function csvCell(value: string): string {
  return '"' + value.replace(/"/g, '""') + '"';
}

export function GET() {
  const rows = SELF_SERVICE_PAID_TIERS.map(tier => {
    const item = paidProductForTier(tier);
    if (!item || !item.selfServiceOrderable || !item.vatInclusive || item.priceCents <= 0) {
      throw new Error('Invalid paid discovery item');
    }
    const description = [item.summary, ...item.includes, 'Price includes VAT. Start the free assessment first; ordering requires complete answers for at least half of applicable scenarios. Based on self-reported information, not independently validated evidence or assurance. Digital PDF delivery.'].join(' ');
    return [
      'mk-fraud-readiness-' + tier,
      'MK Fraud Readiness ' + item.label,
      description,
      ORIGIN + '/fraud-readiness#products',
      BRAND, BRAND,
      ORIGIN + '/feeds/images/' + tier,
      'in_stock',
      (item.priceCents / 100).toFixed(2) + ' ' + item.currency,
      '["ZA"]', 'ZA', ORIGIN,
      'true', 'false', 'false'
    ];
  });
  const body = [HEADER, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  return new Response(body, {headers: {'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=3600'}});
}
