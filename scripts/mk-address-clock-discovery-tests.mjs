import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { suggestAddresses, resolveAddress } from '../src/lib/commercial/address-search.ts';
import { viewingDecisionTime } from '../public/fi-demo/assets/js/lib/decision-time.js';
const source=p=>readFileSync(p,'utf8');
const placesSessionId='e13c4f06-9bbd-4d84-bfd1-5c706ffbd311';
test('Places suggestions are bounded, SA-specific, and receive only a query and session token',async()=>{
 let calls=0;
 const rows=await suggestAddresses('test-key','Example Street',placesSessionId,async(url,options)=>{
  calls++;assert.equal(url,'https://places.googleapis.com/v1/places:autocomplete');
  assert.equal(options.method,'POST');assert.equal(options.cache,'no-store');
  assert.equal(options.headers['X-Goog-Api-Key'],'test-key');
  const body=JSON.parse(options.body);assert.equal(body.input,'Example Street');assert.equal(body.sessionToken,placesSessionId);assert.deepEqual(body.includedRegionCodes,['za']);
  assert.deepEqual(Object.keys(body).sort(),['includedPrimaryTypes','includedRegionCodes','input','languageCode','regionCode','sessionToken'].sort());
  return Response.json({suggestions:[{placePrediction:{placeId:'fake_1',text:{text:'1 Example Street, Cape Town'}}},{queryPrediction:{text:{text:'Not an address'}}},...Array.from({length:8},(_,i)=>({placePrediction:{placeId:'fake_'+(i+2),text:{text:'Fictional street '+i}}}))]});
 });
 assert.equal(calls,1);assert.equal(rows.length,5);assert.equal(rows[0].label,'1 Example Street, Cape Town');
});
test('address selection resolves only a formatted address with the original session token',async()=>{
 const address=await resolveAddress('test-key','fake_1',placesSessionId,async(url,options)=>{
  const u=new URL(url);assert.equal(u.origin,'https://places.googleapis.com');assert.equal(u.pathname,'/v1/places/fake_1');assert.equal(u.searchParams.get('sessionToken'),placesSessionId);
  assert.equal(options.headers['X-Goog-FieldMask'],'formattedAddress');
  return Response.json({formattedAddress:'1 Example Street, Cape Town, 8001, South Africa',other:'ignored'});
 });
 assert.equal(address,'1 Example Street, Cape Town, 8001, South Africa');
});
test('provider errors and invalid identifiers fail without fabricated results',async()=>{
 await assert.rejects(suggestAddresses('test-key','Example Street',placesSessionId,async()=>new Response('',{status:429})),/unavailable/);
 await assert.rejects(resolveAddress('test-key','../other',placesSessionId,async()=>{throw Error('unexpected network')}),/invalid_place/);
 await assert.rejects(resolveAddress('test-key','fake_1',placesSessionId,async()=>Response.json({formattedAddress:''})),/invalid_address/);
});
test('live viewing timestamp uses SAST, including day rollover, not the fixture snapshot date',()=>{
 assert.equal(viewingDecisionTime(new Date('2026-12-01T22:59:59Z')),'Viewing time 02 Dec 2026, 00:59:59 SAST');
 assert.equal(viewingDecisionTime(new Date('2027-01-01T12:00:00Z')),'Viewing time 01 Jan 2027, 14:00:00 SAST');
 const app=source('public/fi-demo/assets/js/app.js');assert.match(app,/setInterval\(updateDecisionTime,1000\)/);assert.doesNotMatch(app,/Decision time.*g\.as_of/);
});
test('public product discoverable; private workspace and customer journeys excluded',()=>{
 const page=source('src/app/(website)/risk-intelligence/page.tsx');const sitemap=source('src/app/sitemap.ts');const robots=source('src/app/robots.ts');
 assert.match(page,/index: true, follow: true/);assert.match(page,/path: "\/risk-intelligence"/);assert.match(sitemap,/absoluteUrl\("\/risk-intelligence"\)/);
 assert.doesNotMatch(sitemap,/absoluteUrl\("\/risk-intelligence\/workspace"\)/);for(const path of ['/review','/score','/fi-demo/','/risk-intelligence/workspace'])assert.ok(robots.includes('"'+path+'"'));
 assert.match(source('public/fi-demo/workspace.html'),/name="robots" content="noindex"/);
 assert.match(source('src/app/(website)/fraud-intelligence/page.tsx'),/permanentRedirect\("\/risk-intelligence"\)/);
});
test('lookup is optional, authenticated, rate limited and never adds invoice fields',()=>{
 const route=source('src/app/score/api/assessments/[assessmentRef]/billing-address/route.ts');
 assert.match(route,/process\.env\.GOOGLE_MAPS_PLACES_API_KEY/);assert.match(route,/validateSnapshotToken\(\{[\s\S]*consume: false/);assert.match(route,/checkRateLimits/);
 assert.ok(route.indexOf('if (!validation.ok)')<route.indexOf('await suggestAddresses'));
 const field=source('src/components/commercial/BillingAddressField.tsx');assert.match(field,/maxLength=\{500\}/);assert.match(field,/Enter manually/);assert.match(field,/350\)/);assert.match(field,/AbortController/);
 assert.match(source('src/app/score/order/new/page.tsx'),/addressSearchAvailable=\{Boolean\(process\.env\.GOOGLE_MAPS_PLACES_API_KEY/);
});
