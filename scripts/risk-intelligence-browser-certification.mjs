// Offline rendered acceptance; no production traffic or client data.
import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
import assert from "node:assert/strict";
import { productMarkup } from "../src/components/website/FraudIntelligence/markup.ts";
const root=resolve("public"),out=resolve("tmp/risk-intelligence-certification");
await mkdir(out,{recursive:true});
const css=await readFile("src/components/website/FraudIntelligence/product.css","utf8");
const product='<!doctype html><html lang="en-ZA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>@font-face{font-family:Poppins;src:url(/fonts/poppins-regular.ttf)}@font-face{font-family:Poppins;src:url(/fonts/poppins-medium.ttf);font-weight:500}@font-face{font-family:Poppins;src:url(/fonts/poppins-semibold.ttf);font-weight:600}body{margin:0;--font-poppins:Poppins}'+css+'</style></head><body><main class="mk-fi-product">'+productMarkup+'</main><script type="module">import {mountProduct} from "/fi-demo/assets/js/site-native.js";mountProduct(document.querySelector("main"));</script></body></html>';
const mime={".html":"text/html",".css":"text/css",".js":"text/javascript",".json":"application/json",".svg":"image/svg+xml",".ttf":"font/ttf",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,"http://localhost").pathname;if(path==="/risk-intelligence"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}).end(product);return;}if(path==="/favicon.ico"){res.writeHead(204).end();return;}const file=resolve(root,"."+decodeURIComponent(path));if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}res.writeHead(200,{"Content-Type":mime[extname(file)]||"application/octet-stream"}).end(await readFile(file));}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
let browser,checks=0;const errors=[],failures=[],runs=[];
const check=(v,m)=>{assert.ok(v,m);checks++;};
try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:"reduce"});
 await context.route("**/*",r=>r.request().url().startsWith(origin+"/")?r.continue():r.abort());
 const page=await context.newPage();
 page.on("pageerror",e=>errors.push(e.message));page.on("response",r=>{if(r.status()>=400&&r.url().startsWith(origin))errors.push(r.status()+" "+r.url());});
 const ready=async()=>{await page.locator("#view[aria-busy=false]").waitFor({timeout:15000});check(!(await page.locator("#view").innerText()).includes("Unable to open this view"),page.url());};
 const open=async(org,route)=>{await page.goto(origin+"/fi-demo/workspace.html?org="+org+"#/"+route);await ready();check(await page.locator("#orgSel").inputValue()===org,"organisation");runs.push(org+"/"+route);};
 const capture=async(name)=>{await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:out+"/"+name+".png",fullPage:true,animations:"disabled"});};
 const width=async()=>{
  const layout=await page.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll("body *")].filter(el=>{const b=el.getBoundingClientRect();return b.width>0&&b.right>innerWidth+2;}).slice(0,15).map(el=>({tag:el.tagName,id:el.id,classes:typeof el.className==="string"?el.className:"",right:Math.round(el.getBoundingClientRect().right)}))}));
  if(layout.width>layout.viewport+2)await capture("overflow-"+layout.viewport+"-"+(new URL(page.url()).pathname.split("/").pop()||"page").replace(/[^a-z0-9-]/gi,"-"));
  check(layout.width<=layout.viewport+2,"horizontal overflow "+page.url()+" "+JSON.stringify(layout));
 };
 const run=async(name,fn)=>{try{await fn();}catch(e){failures.push({name,error:e.message});console.error(name,e.message);}};
 for(const org of ["northvale","meridian","asterline"]){
  for(const route of ["overview","alerts","investigate","cases","strategy","library"])await run(org+"/"+route,async()=>{await open(org,route);await width();await capture(org+"-"+route);});
  await run(org+"/alert details",async()=>{await open(org,"alerts");const links=await page.locator('#view a[href^="#/alerts/"]').evaluateAll(els=>[...new Set(els.map(x=>x.getAttribute("href")))]);check(links.length==={northvale:11,meridian:18,asterline:42}[org],org+" alert population "+links.length);for(const link of links)await run(org+link,async()=>{await open(org,link.slice(2));check(await page.locator("#view h1").count()===1,"alert heading");if(link===links[0])await capture(org+"-alert-detail");});});
  await run(org+"/case details",async()=>{await open(org,"cases");const links=await page.locator('#view a[href^="#/cases/"]').evaluateAll(els=>[...new Set(els.map(x=>x.getAttribute("href")))]);check(links.length==={northvale:2,meridian:3,asterline:4}[org],org+" cases");for(const link of links)await run(org+link,async()=>{await open(org,link.slice(2));if(link===links[0])await capture(org+"-case-detail");});});
  if(org!=="northvale"){
   await run(org+"/quality",async()=>{await open(org,"alerts?route=DATA_QUALITY_REVIEW");check(await page.locator("#retStatus").isDisabled(),"quality status filter");check(await page.locator("#retCount").innerText()===(org==="meridian"?"4 event groups":"12 event groups"),"quality count");await page.locator("#retRule").selectOption(org==="meridian"?"payments":"coverage");check(await page.locator("#retCount").innerText()===(org==="meridian"?"1 event groups":"2 event groups"),"quality control count");});
   await run(org+"/invalid reference",async()=>{await open(org,"investigate?alert=invalid");check((await page.locator("#view").innerText()).includes("Investigation not found"),"invalid reference");});
   for(const lab of org==="meridian"?["refunds","loyalty"]:["claims","indemnity"])await run(org+"/"+lab,async()=>{await open(org,"industry?lab="+lab);await width();await capture(org+"-industry-"+lab);});
  }
 }

 await run("Northvale evidence and case-wide investigation",async()=>{
  await open("northvale","investigate");check(await page.locator("#networkEvidence .network-evidence-metrics > div").count()===4,"evidence metrics");
  const initial=await page.locator("#g .node").count();check(initial>1,"connected initial network");
  await page.locator("#networkContext").click();check(await page.locator("#g .node").count()>=initial,"bounded expansion");await width();await capture("northvale-expanded-network");
  await page.locator("#networkReset").click();check(await page.locator("#g .node").count()===initial,"reset network");
  await open("northvale","investigate?case=MKC-2026-0042");check((await page.locator("#view").innerText()).includes("9 linked candidate(s)"),"full case scope");check(await page.locator("#g .node").count()===23,"case entity coverage");await capture("northvale-case-network");
  await open("northvale","investigate?case=invalid");check((await page.locator("#view").innerText()).includes("Case not found"),"invalid case fails closed");
 });
 for(const org of ["meridian","asterline"])await run(org+"/evidence investigation",async()=>{
  await open(org,"investigate");check(await page.locator("#networkEvidence .network-evidence-metrics > div").count()===4,"source metrics");
  const n=await page.locator("#retGraph .node").count();check(n>1&&n<=36,"bounded default");
  const start=await page.locator("#retGraph .node[aria-pressed=true]").getAttribute("data-id");
  const target=await page.locator("#retGraph .node").evaluateAll((els,start)=>els.find(e=>e.dataset.id!==start).dataset.id,start);
  await page.locator("#retPathTo").selectOption(target);await page.locator("#retTrace").click();check(await page.locator("#retGraph .edge.path").count()>0,"highlighted evidence path");
  check((await page.locator("#retPathOut").innerText()).includes("relationships"),"path source details");await capture(org+"-evidence-path");
  await page.locator("#retContext").click();check(await page.locator("#retGraph .node").count()<=72,"bounded expanded network");await width();await capture(org+"-expanded-network");
  await page.locator("#retReset").click();check(await page.locator("#retGraph .node").count()===n,"reset restores network");
 });

 const interactionTimings=[];
 for(const org of ["northvale","meridian","asterline"])await run(org+"/investigation acceptance and timings",async()=>{
  const routeStart=performance.now();await open(org,"investigate");const readyMs=Math.round(performance.now()-routeStart);
  const svg=page.locator(org==="northvale"?"#g":"#retGraph"),wide=page.locator("#networkWide");
  const original=await svg.boundingBox();await wide.click();await page.locator(".investigate.network-wide").waitFor();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const expanded=await svg.boundingBox();check(expanded.width>original.width,"larger desktop canvas");check(await wide.getAttribute("aria-pressed")==="true","wide toggle state");const clipped=await svg.evaluate(el=>{const b=el.getBoundingClientRect();return [...el.querySelectorAll(".node")].filter(n=>{const r=n.getBoundingClientRect();return r.left<b.left-2||r.right>b.right+2||r.top<b.top-2||r.bottom>b.bottom+2;}).map(n=>n.dataset.id);});check(clipped.length===0,"expanded canvas nodes fit: "+clipped.join(", "));await width();await capture(org+"-wide-network");
  await wide.click();check(await wide.getAttribute("aria-pressed")==="false","standard canvas restored");
  const expand=page.locator(org==="northvale"?"#networkContext":"#retContext");
  const t=performance.now();await expand.click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const expandMs=Math.round(performance.now()-t);
  check(await svg.locator(".node").count()<=72,"canvas limit");check((await page.locator("#networkScopeStatus").innerText()).includes("of 72"),"scope visible");
  await page.locator(org==="northvale"?"#networkReset":"#retReset").click();
  if(org!=="northvale"){check(await page.locator(".network-records").count()===1,"record detail disclosure");check(!(await page.locator(".network-records").evaluate(e=>e.open)),"records collapsed initially");}
  interactionTimings.push({org,readyMs,expandMs});await width();
 });
 await run("Northvale case scope disclosure",async()=>{
  await open("northvale","investigate?case=MKC-2026-0042");check((await page.locator("#networkScopeStatus").innerText()).includes("Original case"),"case scope labelled");await page.locator("#networkContext").click();check((await page.locator("#networkScopeStatus").innerText()).includes("Broader organisation context"),"broader scope labelled");await page.locator("#networkReset").click();check((await page.locator("#networkScopeStatus").innerText()).includes("Original case"),"scope reset");
 });
 console.log("MK investigation timings "+JSON.stringify(interactionTimings));
 const ids=JSON.parse(await readFile("public/fi-demo/data/library/index.json","utf8")).scenarios.map(x=>x.id);
 for(const id of ids)await run("scenario/"+id,async()=>{await open("northvale","library/"+id);check(await page.locator("#detail h2").count()>0,"scenario "+id);if(["PRC-002","RTL-001","INS-001"].includes(id))await capture("scenario-"+id);});
 await run('replay, policy identity and invalid scenario',async()=>{
  await open('northvale','library/PRC-002?condition=missing_baseline&stage=3');
  check(await page.locator('#cond option:checked').innerText()==='Missing baseline','selected evidence condition');
  await page.locator('[data-stage="1"]').click();await page.reload();await ready();check(await page.locator('[data-stage="1"]').getAttribute('aria-pressed')==='true','stage survives reload');check(await page.locator('#cond option:checked').innerText()==='Missing baseline','condition survives reload');
  await page.locator('[data-stage="3"]').click();await page.locator('#sourceExercise').selectOption('corroborated');await page.reload();await ready();check(await page.locator('#sourceExercise').inputValue()==='corroborated','source exercise survives reload');
  const source=await page.locator('#src').innerText();check(source.includes('MKFI-PRC-002-v0.4')&&source.includes('primary 35')&&source.includes('recurrence 0'),'source policy identity');check(source.includes('Reference specification policy'),'separate reference identity');const revisions=new URLSearchParams(page.url().split('?').at(-1));check(revisions.get('dataset')?.length===64&&revisions.get('policy')?.length===64,'exact replay revisions encoded');check(revisions.get('policy')!==revisions.get('exercise_policy'),'different policy content has different identity despite shared policy ID');await open('northvale','library/PRC-002?policy='+('0'.repeat(64)));check((await page.locator('#view').innerText()).includes('Requested evidence revision unavailable'),'saved revision never silently substitutes');
  await open('northvale','library/UNKNOWN');check((await page.locator('#view').innerText()).includes('Scenario not found'),'invalid scenario no substitution');
 });
 await run('ambiguous entity choice, expansion focus and proposed mapping',async()=>{
  await open('northvale','investigate');await page.locator('#q').fill('Pieter');await page.getByRole('button',{name:'Open',exact:true}).click();check(await page.locator('[data-search-entity]').count()===14,'all 14 search matches offered');
  await page.locator('[data-search-entity]').first().click();await page.locator('#exp').press('Enter');check(await page.evaluate(()=>document.activeElement?.id)==='exp','expansion retains focus');check(await page.locator('.relationship-provenance').count()>0,'relationship source references inspectable');
  await page.locator('#er-SM-AMBIG').fill('Independent record review is needed before applying a revised identity mapping.');await page.getByRole('button',{name:'Record same-party review',exact:true}).click();const text=await page.locator('#erq').innerText();check(text.includes('Confirmed for mapping review')&&text.includes('Mapping application remains pending'),'review does not assert applied merge');
 });
 await run('standalone branded management evidence export',async()=>{
  await open('asterline','overview');const waiting=page.waitForEvent('download');await page.getByRole('button',{name:'Download management evidence pack',exact:true}).click();const download=await waiting,html=await readFile(await download.path(),'utf8');check(html.includes('@font-face')&&html.includes('data:image/svg+xml;base64,'),'embedded brand assets');check(html.includes('Accountable review')&&html.includes('not confirmed losses'),'pack accountability and limitations');
 });
 await run("role and organisation isolation",async()=>{await open("northvale","overview");await page.locator("#roleSel").selectOption("AN-02");await ready();await Promise.all([page.waitForURL("**org=meridian**"),page.locator("#orgSel").selectOption("meridian")]);await ready();check(await page.locator("#roleSel").inputValue()==="AN-03","isolated role");await Promise.all([page.waitForURL("**org=northvale**"),page.locator("#orgSel").selectOption("northvale")]);await ready();check(await page.locator("#roleSel").inputValue()==="AN-02","preserved role");});
 await run("direct workspace entry and optional organisation picker",async()=>{
  await page.goto(origin+"/risk-intelligence");await page.evaluate(()=>localStorage.removeItem('mkri.lastOrganisation'));
  const explore=page.getByRole('link',{name:'Explore Risk Intelligence',exact:true});check(await explore.getAttribute('href')==='/fi-demo/workspace.html','primary entry opens workspace directly');await explore.click();await ready();check(await page.locator('#view h1').innerText()==='Executive view','executive view first');check(await page.locator('#orgSel').inputValue()==='northvale','new visitor default');
  await open('meridian','overview');await page.goto(origin+'/risk-intelligence');await page.getByRole('link',{name:'Explore Risk Intelligence',exact:true}).click();await ready();check(await page.locator('#orgSel').inputValue()==='meridian','direct entry remembers organisation');
  for(const org of ['northvale','meridian','asterline']){
   await page.goto(origin+'/risk-intelligence');const trigger=page.getByRole('button',{name:'Choose a demonstration',exact:true});await trigger.click();const chooser=page.getByRole('dialog',{name:'Choose an industry',exact:true});check(await chooser.isVisible(),'organisation picker opens');check(await chooser.locator('[data-demo-org]').count()===3,'three industry choices');for(let i=0;i<4;i++)await page.keyboard.press('Tab');check(await page.evaluate(()=>document.querySelector('#demoChooser').contains(document.activeElement)),'keyboard focus stays in picker');await chooser.locator('[data-demo-org="'+org+'"]').click();await ready();check(await page.locator('#orgSel').inputValue()===org,'chosen organisation');check(await page.locator('#view h1').innerText()==='Executive view','picker opens actual workspace');check(await page.locator('#workspaceGuide').isVisible()===false,'guide never automatic');check(await page.locator('#railNav a[href="#/walkthrough"]').count()===0,'guided route removed from navigation');
   await page.getByRole('button',{name:'Quick guide',exact:true}).click();const guide=page.getByRole('dialog',{name:'Explore this workspace',exact:true});check(await guide.isVisible(),'optional guide opens');check((await guide.innerText()).includes({northvale:'Northvale Industrial Group',meridian:'Meridian Consumer Group',asterline:'Asterline Assurance'}[org]),'guide retains organisation');await page.keyboard.press('Escape');check(await guide.isVisible()===false,'Escape closes guide');check(await page.evaluate(()=>document.activeElement?.id)==='openWorkspaceGuide','guide restores focus');
  }
  await page.goto(origin+'/risk-intelligence');await page.getByRole('button',{name:'Choose a demonstration',exact:true}).click();await page.keyboard.press('Escape');check(await page.locator('#demoChooser').isVisible()===false,'Escape closes picker');check(await page.getByRole('button',{name:'Choose a demonstration',exact:true}).evaluate(e=>e===document.activeElement),'picker restores focus');
  await open('asterline','walkthrough?step=4');check(await page.locator('#view h1').innerText()==='Executive view','old guided links return to workspace');check(new URL(page.url()).hash==='#/overview','legacy guided URL canonicalised');
  await page.goto(origin+'/fi-demo/workspace.html#/investigate?seed=ACC-MULE1');await ready();check(await page.locator('#orgSel').inputValue()==='northvale','legacy investigation remains Northvale');
 });
 await run('review evidence, independent closure and reopen',async()=>{
  await open('meridian','alerts/refunds:R1');await page.locator('#roleSel').selectOption('AN-03');await ready();await page.locator('#reviewAction').selectOption('propose');await page.locator('#reviewDisposition').selectOption('Legitimate exception');await page.locator('#reviewEvidence').selectOption({index:0});await page.locator('#reviewDue').fill('2026-12-05');await page.locator('#reviewWhy').fill('Sale and approved exception reconciled using the selected source records.');await page.locator('#reviewForm').getByRole('button',{name:'Record decision'}).click();check((await page.locator('#view').innerText()).includes('Closure proposed by'),'proposal recorded');
  await page.locator('#roleSel').selectOption('SV-01');await ready();await page.locator('#reviewWhy').fill('Independent review confirms the documented legitimate exception and references.');await page.locator('#reviewForm').getByRole('button',{name:'Record decision'}).click();check((await page.locator('#view').innerText()).includes('Disposition: Legitimate exception'),'closure disposition');check(await page.locator('#reviewAction').inputValue()==='reopen','only reopening offered');
  await page.locator('#reviewWhy').fill('Further supporting records arrived and require a renewed independent review.');await page.locator('#reviewForm').getByRole('button',{name:'Record decision'}).click();check((await page.locator('#view').innerText()).includes('In review'),'reopened');
 });
 await run('quality review ownership and session reset',async()=>{
  await open('meridian','alerts?route=DATA_QUALITY_REVIEW');await page.locator('[data-quality]').first().click();await page.locator('#reviewOwner').selectOption('AN-01');await page.locator('#reviewDue').fill('2026-12-04');await page.locator('#reviewWhy').fill('Data owner will supply the missing baseline for this selected event group.');await page.locator('#reviewForm').getByRole('button',{name:'Record decision'}).click();check((await page.locator('#retTable').innerText()).includes('2026-12-04'),'quality deadline visible');
  await page.locator('details').filter({has:page.locator('#resetConfirm')}).locator('summary').click();await page.locator('#resetConfirm').check();await page.locator('#resetDemo').click();await ready();check(await page.locator('#orgSel').inputValue()==='northvale','reset default');check(await page.locator('#view h1').innerText()==='Executive view','reset returns to workspace');await open('meridian','alerts?route=DATA_QUALITY_REVIEW');check(!(await page.locator('#retTable').innerText()).includes('2026-12-04'),'quality reset');
 });
 for(const w of [375,768,1024,1440]){
  await page.setViewportSize({width:w,height:900});
  for(const org of ["northvale","meridian","asterline"])await run(org+"/responsive/"+w,async()=>{await open(org,"overview");await width();await capture(org+"-overview-"+w);await open(org,"investigate");await width();await capture(org+"-investigate-"+w);if(org!=="northvale"){const sizes=await page.locator("#retSearch input[type=checkbox]").evaluateAll(els=>els.map(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})));check(sizes.length===2&&sizes.every(x=>Math.abs(x.w-x.h)<1&&x.w>=20),"square accessible investigation checkboxes "+org+"/"+w);}if(w===375){const top=await page.locator(".topbar").boundingBox();check(top.height<=300,"mobile workspace context exceeds height budget "+org);}});
  await run("product/"+w,async()=>{await page.goto(origin+"/risk-intelligence");await page.locator("#libraryDisclosure").scrollIntoViewIfNeeded();await page.locator("#disciplineCards button").first().waitFor({timeout:15000});await width();await page.locator("#disciplineCards button").first().click();check(await page.locator("#libraryDisclosure").evaluate(el=>el.open),"discipline opens library");check(await page.locator("#disciplineCards button").first().getAttribute("aria-pressed")==="true","discipline selection active");await width();await capture("product-"+w);});
 }
 for(const widthPx of [375,1440])await run('dialogs/'+widthPx,async()=>{
  await page.setViewportSize({width:widthPx,height:900});await page.goto(origin+'/risk-intelligence');await page.getByRole('button',{name:'Choose a demonstration',exact:true}).click();await width();const box=await page.locator('#demoChooser').boundingBox();check(box.x>=0&&box.x+box.width<=widthPx,'picker fits viewport');check(box.y>=0&&box.y+box.height<=900,'picker fits height');await capture('organisation-picker-'+widthPx);
  await page.locator('#demoChooser').getByRole('button',{name:'Close organisation picker',exact:true}).click();check(await page.locator('#demoChooser').isVisible()===false,'explicit close works');await open('meridian','overview');if(widthPx===375)await page.getByRole('button',{name:'Menu',exact:true}).click();await page.getByRole('button',{name:'Quick guide',exact:true}).click();await width();await capture('workspace-guide-'+widthPx);await page.keyboard.press('Escape');
 });
 console.log(JSON.stringify({checks,routes:runs.length,errors,failures}));assert.equal(errors.length+failures.length,0,"See rendered certification failures above.");
}finally{await browser?.close();await new Promise(r=>server.close(r));}
