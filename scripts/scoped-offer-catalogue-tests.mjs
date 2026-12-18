import assert from 'node:assert/strict';
import { SCOPED_OFFERS, findScopedOffer, scopedOfferPath, scopedOfferDescription, displayScopedFee } from '../src/lib/commercial/scoped-offer-catalogue.ts';
assert.equal(SCOPED_OFFERS.length,48);
assert.equal(new Set(SCOPED_OFFERS.map(o=>o.itemId)).size,48);
assert.equal(new Set(SCOPED_OFFERS.map(scopedOfferPath)).size,48);
for (const id of ['r01','r02','r03','d03','d04','d05']) assert.equal(findScopedOffer(id),undefined);
for (const offer of SCOPED_OFFERS) {
  assert.ok(Number.isSafeInteger(offer.priceInclVat) && offer.priceInclVat>0);
  assert.ok(offer.scope && offer.unit);
  assert.ok(scopedOfferDescription(offer).includes(offer.scope));
  assert.ok(scopedOfferDescription(offer).includes(displayScopedFee(offer)));
  assert.equal(findScopedOffer(offer.id),offer);
}
assert.equal(findScopedOffer('r04').priceInclVat,172500);
console.log('48 scoped offerings: unique, positive, VAT inclusive, exact scope and restricted exclusions verified');
