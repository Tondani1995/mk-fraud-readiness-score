const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:3200';
if(!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base))throw Error('Local fictional fixtures only');
const out='tmp/mk-address-clock-discovery';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch();
 const results=[];
 try {
  for(const [width,height,tier] of [[390,844,'essential'],[1440,900,'comprehensive']]){
   const page=await browser.newPage({viewport:{width,height}});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   const calls=[];let fail=false;
   await page.route('**/billing-address',async route=>{
    const body=route.request().postDataJSON();calls.push(body);
    assert.equal(body.snapshotToken,'visual-review-token');
    if(fail)return route.fulfill({status:503,json:{available:false}});
    if(body.action==='search')return route.fulfill({json:{available:true,suggestions:[{id:'fictional_1',label:'1 Example Street, Cape Town, South Africa'},{id:'fictional_2',label:'2 Example Street, Cape Town, South Africa'}]}});
    return route.fulfill({json:{available:true,address:'1 Example Street, Cape Town, 8001, South Africa'}});
   });
   await page.goto(base+'/score/visual-review/order/'+tier+'/billing-invoice',{waitUntil:'networkidle'});
   const input=page.locator('#billingAddress');await input.waitFor();
   await input.fill('Example Street');await page.getByRole('option').first().waitFor();
   if(width===390) assert.equal(await page.locator('[data-order-mobile-action]').isVisible(),false,'mobile action overlaps focused address search');
   await page.screenshot({path:out+'/address-suggestions-'+width+'.png',fullPage:true});
   await input.press('ArrowDown');await input.press('Enter');
   await page.waitForFunction(()=>document.querySelector('#billingAddress').value==='1 Example Street, Cape Town, 8001, South Africa');
   assert.equal(calls[0].sessionToken,calls[1].sessionToken);
   await page.getByRole('button',{name:'Enter manually',exact:true}).click();
   const count=calls.length;await input.fill('Suite 2, 1 Example Street, Cape Town, 8001');await page.waitForTimeout(500);assert.equal(calls.length,count);
   await page.getByRole('button',{name:'Use address search',exact:true}).click();
   fail=true;await input.fill('Other Example Street');await page.getByText('Address search unavailable. Enter your address manually.').waitFor();
   assert.equal(await input.inputValue(),'Other Example Street');
   await input.blur();if(width===390)assert.equal(await page.locator('[data-order-mobile-action]').isVisible(),true,'mobile action did not return after editing');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.equal(errors.length,0);
   results.push({billing:tier,width,keyboard:true,manual:true,failureFallback:true});await page.close();
  }
  for(const org of ['northvale','meridian','asterline']) for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.goto(base+'/fi-demo/workspace.html?org='+org+'#/overview');
   const clock=page.locator('#asOf');await clock.waitFor();await page.waitForFunction(()=>/^Decision time .* SAST$/.test(document.querySelector('#asOf').textContent));
   const first=await clock.textContent();
   await page.waitForFunction(v=>document.querySelector('#asOf').textContent!==v,first,{timeout:5000});
   const current=await clock.textContent();
   const expected=await page.evaluate(async()=>{const {viewingDecisionTime}=await import('/fi-demo/assets/js/lib/decision-time.js');return [viewingDecisionTime(),viewingDecisionTime(new Date(Date.now()-1000)),viewingDecisionTime(new Date(Date.now()-2000))]});
   assert.ok(expected.includes(current),'clock not current: '+current);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'workspace horizontal overflow at '+org+' '+width);
   results.push({org,width,clock:current,advances:true});await page.close();
  }
  const sitemap=await (await fetch(base+'/sitemap.xml')).text();assert.match(sitemap,/<loc>https:\/\/www\.mkfraud\.co\.za\/risk-intelligence<\/loc>/);assert.doesNotMatch(sitemap,/risk-intelligence\/workspace/);
  const robots=await(await fetch(base+'/robots.txt')).text();for(const path of ['/review','/score','/fi-demo/','/risk-intelligence/workspace'])assert.ok(robots.includes('Disallow: '+path));
  const html=await(await fetch(base+'/risk-intelligence')).text();assert.match(html,/<meta name="robots" content="index, follow"/);assert.match(html,/<link rel="canonical" href="https:\/\/www\.mkfraud\.co\.za\/risk-intelligence"/);
  const redirect=await fetch(base+'/fraud-intelligence',{redirect:'manual'});assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),'/risk-intelligence');
  results.push({sitemap:true,robots:true,canonical:true,permanentRedirect:true});
  console.log('MK_ENHANCEMENT_CERTIFICATION '+JSON.stringify(results));
 } finally {await browser.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1});
