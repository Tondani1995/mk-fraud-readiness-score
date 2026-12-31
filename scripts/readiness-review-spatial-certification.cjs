// Customer-view regression test, isolated fictional store only.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const BASE = process.argv[2] || 'http://127.0.0.1:3200';
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(BASE)) throw Error('Only the isolated local customer preview is supported');
const OUT = 'tmp/readiness-spatial-certification'; fs.mkdirSync(OUT,{recursive:true});
const sizes=[[390,844],[768,1024],[1024,768],[1100,768],[1280,900],[1440,900],[1600,900],[1920,900],[1920,700],[320,568]];
const results=[],timings=[];
const profile={'PR-01':'50to250','PR-12':'50to250m','PR-02':'private','PR-13':'retail','PR-04':'board','PR-03':'no','PR-05':'no','PR-06':'no','PR-07':'no','PR-08':'yes','PR-09':'no','PR-10':'no','PR-11':'yes'};
async function main(){
 let browser;
 try {
 for(const [w,h] of sizes){
  // A fresh browser for each size. Without a graphics card the models are drawn slowly on the processor, and drawing still
  // queued from the full 1440 journey made the browser refuse the next size's first screenshot.
  browser=await chromium.launch({headless:true});
  const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));const assertLayout=async()=>{
    const m=await p.evaluate(()=>{const b=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,w:r.width,y:r.y,h:r.height,visible:r.width>0&&getComputedStyle(e).display!=='none'};};return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,entry:b('.assessment-session-entry'),instrument:b('.question-instrument'),rail:b('[data-review-areas]'),companion:b('[data-review-context]'),progress:b('.instrument-progress'),prompt:b('[data-question-stage] h1'),choices:b('.review-response-grid'),columns:getComputedStyle(document.querySelector('.review-response-grid')).gridTemplateColumns,wide:document.querySelector('.review-response-grid').dataset.wide};});
    if(m.scroll>w+1){
      const offenders=await p.evaluate(()=>[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className.slice(0,120):'',r:e.getBoundingClientRect(),pos:getComputedStyle(e).position})).filter(x=>x.r.right>innerWidth+1&&x.r.width>0).sort((a,b)=>b.r.right-a.r.right).slice(0,15).map(x=>({tag:x.tag,cls:x.cls,right:Math.round(x.r.right),width:Math.round(x.r.width),pos:x.pos})));
      await p.screenshot({path:OUT+'/overflow-'+w+'-'+h+'.png',fullPage:true});
      throw Error('horizontal overflow '+JSON.stringify({m,offenders}));
    }
    assert.ok(m.entry.w>=Math.min(w-2,1560),'entry width '+JSON.stringify(m));
    assert.ok(m.instrument.w>=(w>=1100?Math.min(560,(w-430)*.86):w>=768?(w-270)*.90:w-28),'question width '+JSON.stringify(m));
    assert.ok(m.choices.w>=m.instrument.w-65,'narrow response canvas '+JSON.stringify(m));
    assert.ok(m.rail?.visible,'area rail missing');
    assert.ok(m.prompt.y<h-50,'prompt below fold '+JSON.stringify(m));
    if(w>=1100)assert.ok(m.companion?.visible,'companion missing at '+w);
    if(m.choices.w>=540&&m.wide==='true')assert.equal(m.columns.split(' ').length,2,'wide answer grid');
    results.push({w,h,...m});
  };
  await p.goto(BASE+'/review',{waitUntil:'networkidle'});await p.locator('[data-review-start-form]').waitFor();
  const start=await p.locator('[data-review-start]').boundingBox();assert.ok(start.width>=Math.min(w-2,1560),'narrow start');
  await p.screenshot({path:OUT+'/start-'+w+'-'+h+'.png',fullPage:true});
  await p.fill('[name=fullName]','MK Fictional QA');await p.fill('[name=email]','qa-'+w+'-'+h+'@example.test');await p.fill('#review-org','Fictional QA '+w+' '+h);await p.check('[data-review-start-form] input[type=checkbox]');
  await p.click('[data-review-start-form] button[type=submit]');await p.locator('[data-question-stage]').waitFor({timeout:30000});await p.waitForLoadState('networkidle');const token=p.url().split('/').pop();
  await assertLayout();await p.screenshot({path:OUT+'/first-'+w+'-'+h+'.png',fullPage:true});
  const max=w===1440?250:18;
  let completed=false;
  for(let i=0;i<max;i++){
    const q=await p.locator('[data-question-stage]').getAttribute('data-question-id');const state=await (await fetch(BASE+'/review/api/s/'+token)).json();const step=state.view.step;
    if(!step||step.q!==q)throw Error('step mismatch');
    const labels=p.locator('[data-question-stage] label:has(input)');
    const t=Date.now();
    if(step.format==='multi'){await labels.first().click();await p.locator('[data-review-multi] button').click();}
    else {const choice=profile[q];const n=step.choices.findIndex(x=>x.value===choice);await labels.nth(n<0?0:n).click();}
    try {await p.waitForFunction(prev=>document.querySelector('[data-question-stage]')?.getAttribute('data-question-id')!==prev,q,{timeout:30000});}catch(e){await p.screenshot({path:OUT+'/transition-failure-'+w+'-'+h+'-'+i+'.png',fullPage:true});const current=await (await fetch(BASE+'/review/api/s/'+token)).json();console.error('Transition failed',JSON.stringify({w,h,i,q,serverQuestion:current.view?.step?.q,errors,body:(await p.locator('body').innerText()).slice(-1800)}));throw e;}
    timings.push({w,h,ms:Date.now()-t});
    if(await p.locator('[data-review-complete]').count()){completed=true;await p.screenshot({path:OUT+'/complete-'+w+'.png',fullPage:true});break;}
    await p.locator('[data-question-stage]').waitFor();await assertLayout();
    if(i===4||i===10||i===17||i%40===39)await p.screenshot({path:OUT+'/question-'+(i+1)+'-'+w+'-'+h+'.png',fullPage:true});
    if(i===7){const expected=await p.locator('[data-question-stage]').getAttribute('data-question-id');await p.reload({waitUntil:'networkidle'});await p.locator('[data-question-stage]').waitFor();assert.equal(await p.locator('[data-question-stage]').getAttribute('data-question-id'),expected,'resume changed current question');}
  }
  if(w===1440)assert.ok(completed,'Full journey did not reach completion');
  assert.equal(errors.length,0,'runtime errors: '+errors.join('; '));await ctx.close();await browser.close();console.log('PASS '+w+'x'+h+(completed?' completed':''));
 }
 }finally{await browser?.close();fs.writeFileSync(OUT+'/measurements.json',JSON.stringify({results,timings},null,2));}
 console.log('SPATIAL_CERTIFICATION '+JSON.stringify({viewports:sizes.length,layoutChecks:results.length,transitions:timings.length}));
}
main().catch(e=>{console.error(e);process.exitCode=1});
