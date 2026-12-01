// Keep provider responses out of logs and storage. Only selected, editable street addresses reach the invoice.
export type AddressSuggestion = { id: string; label: string };
type Fetcher = typeof fetch;
const endpoint = 'https://places.googleapis.com/v1/places';
const baseHeaders = (key: string, mask: string) => ({
  'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': mask
});
export async function suggestAddresses(key: string, input: string, sessionToken: string, request: Fetcher = fetch): Promise<AddressSuggestion[]> {
  const response = await request(endpoint + ':autocomplete', {
    method: 'POST', headers: baseHeaders(key, 'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text'),
    body: JSON.stringify({ input, sessionToken, languageCode: 'en', regionCode: 'za', includedRegionCodes: ['za'], includedPrimaryTypes: ['street_address','premise','subpremise','route'] }),
    cache: 'no-store', signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw Error('address_search_unavailable');
  const result = await response.json();
  return (Array.isArray(result.suggestions) ? result.suggestions : []).flatMap((entry: any) => {
    const id = entry?.placePrediction?.placeId, label = entry?.placePrediction?.text?.text;
    return typeof id === 'string' && /^[A-Za-z0-9_-]{1,300}$/.test(id) && typeof label === 'string' && label.length <= 500 ? [{ id, label }] : [];
  }).slice(0, 5);
}
export async function resolveAddress(key: string, placeId: string, sessionToken: string, request: Fetcher = fetch): Promise<string> {
  if (!/^[A-Za-z0-9_-]{1,300}$/.test(placeId)) throw Error('invalid_place');
  const query = new URLSearchParams({ sessionToken, languageCode: 'en' });
  const response = await request(endpoint + '/' + encodeURIComponent(placeId) + '?' + query, {
    headers: baseHeaders(key, 'formattedAddress'), cache: 'no-store', signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw Error('address_search_unavailable');
  const data = await response.json();
  if (typeof data.formattedAddress !== 'string' || !data.formattedAddress.trim() || data.formattedAddress.length > 500) throw Error('invalid_address');
  return data.formattedAddress.trim();
}
