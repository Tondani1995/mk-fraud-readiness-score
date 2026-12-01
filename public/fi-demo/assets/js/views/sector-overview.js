import { esc,money } from "../lib/format.js";
import { LABS,calculate } from "../lib/industry.js";
import { workspaceHref } from "../lib/organisations.js";
const LABELS={refunds:["Refund reconciliation","Refunds above permitted entitlement"],loyalty:["Loyalty integrity","Redemptions above available balance"],claims:["Claimed asset integrity","Claims with a different vehicle"],indemnity:["Indemnity reconciliation","Payments above policy entitlement"]};
export async function render(el,r,ctx){
 const org=ctx.organisation;
 const dataset=await ctx.load("industry/"+(org.id==="meridian"?"retail":"insurance")+".json");
 const assessments=org.labs.map(key=>({key,spec:LABS[key],result:calculate(key,dataset.tables,LABS[key].threshold,true)}));
 const measure=({key,result})=>key==="loyalty"?result.total.toLocaleString("en-ZA")+" points":money(result.total);
 el.innerHTML=`<div class="view-head executive-head"><div><span class="eyebrow">${esc(org.sector)}</span><h1>${esc(org.name)}</h1><p>Review the operating evidence for this organisation. Each investigation runs its own detection rule on the underlying records.</p></div><a class="btn secondary small" href="#/library">Scenario library</a></div>
 <section class="panel sector-intro"><span class="eyebrow">Current demonstration scope</span><h2>Two source-driven investigations</h2><p>Explore the available sector-specific evidence, connected entities and detection tolerances. This environment does not yet have a full enterprise alert queue, case register or historical strategy backtest.</p></section>
 <div class="grid g2 sector-cards">${assessments.map(a=>`<article class="panel sector-card"><span class="eyebrow">${esc(LABELS[a.key][0])}</span><h2>${esc(LABELS[a.key][1])}</h2><div class="sector-metric"><strong>${a.result.candidates.length}</strong><span>events selected for review</span></div><p class="small muted">${a.result.rows.length} event groups examined · ${a.result.missing.length} cannot be assessed</p><dl class="kv"><dt>${a.key==="claims"?"Claim value under review":a.key==="loyalty"?"Excess points":"Amount above entitlement"}</dt><dd>${esc(measure(a))}</dd><dt>Default tolerance</dt><dd>${esc(String(a.spec.threshold))} ${esc(a.spec.unit)}</dd></dl><p class="small muted">A selected event is not a confirmed finding. Amounts and points are not combined across investigations.</p><a class="btn secondary small" href="${workspaceHref(org.id,"industry",a.key)}">Open investigation</a></article>`).join("")}</div>
 <div class="panel"><h2>Explore other organisations</h2><p class="small muted">Select an organisation from the header. Northvale currently provides the complete enterprise demonstration; sector-specific modules will be added independently.</p></div>`;
}
