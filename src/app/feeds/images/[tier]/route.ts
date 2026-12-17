import { createElement as h } from 'react';
import { ImageResponse } from 'next/og';
import { paidProductForTier } from '@/lib/commercial/product-catalogue';

export async function GET(_request: Request, {params}: {params: Promise<{tier: string}>}) {
  const {tier} = await params;
  const item = paidProductForTier(tier);
  if (!item) return new Response('Not found', {status: 404});
  const lines = tier === 'essential'
    ? ['Automated diagnostic report', 'Prioritised management actions', '30/60/90-day roadmap']
    : ['Automated analytical report', 'Risk registers and control blueprints', '12-month implementation programme'];
  return new ImageResponse(
    h('div', {style: {width:'100%',height:'100%',display:'flex',flexDirection:'column',background:'#F8FAFC',color:'#001030',padding:72,fontFamily:'sans-serif'}},
      h('div',{style:{display:'flex',fontSize:24,fontWeight:600,letterSpacing:2}}, 'MK FRAUD INSIGHTS'),
      h('div',{style:{display:'flex',marginTop:64,fontSize:29,color:'#475569'}}, 'Fraud Readiness'),
      h('div',{style:{display:'flex',fontSize:66,fontWeight:600,marginTop:10}},item.label),
      h('div',{style:{display:'flex',height:2,background:'#1D3658',marginTop:28,marginBottom:28}}),
      ...lines.map(line => h('div',{key:line,style:{display:'flex',fontSize:28,marginBottom:13}},line)),
      h('div',{style:{display:'flex',fontSize:19,color:'#475569',marginTop:'auto'}},'Digital report | Based on self-reported information')
    ),
    {width:1000,height:700,headers:{'Cache-Control':'public, max-age=300, s-maxage=3600'}}
  );
}
