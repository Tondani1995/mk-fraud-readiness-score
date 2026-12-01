'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { AddressSuggestion } from '@/lib/commercial/address-search';

export function BillingAddressField({ value, onChange, assessmentReference, snapshotToken, searchAvailable }: {
  value: string; onChange: (value: string) => void; assessmentReference: string; snapshotToken: string; searchAvailable: boolean;
}) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  const [searching, setSearching] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [enabled, setEnabled] = useState(searchAvailable);
  const [query, setQuery] = useState('');
  const session = useRef('');
  const generation = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const selection = useRef<AbortController | null>(null);
  const endpoint = '/score/api/assessments/' + encodeURIComponent(assessmentReference) + '/billing-address';
  function token() { if (!session.current) session.current = crypto.randomUUID(); return session.current; }
  function dismiss() { generation.current++; setSuggestions([]); setActive(-1); setSearching(false); setQuery(''); }
  function edit(text: string) {
    selection.current?.abort();
    generation.current++;
    onChange(text); setSuggestions([]); setActive(-1); setUnavailable(false);
    setQuery(text);
  }
  useEffect(() => {
    if (!enabled || !focused || query.trim().length < 4 || query.length > 180) { setSearching(false); return; }
    const request = new AbortController(), version = ++generation.current;
    setSearching(true);
    const delay = window.setTimeout(async () => {
      try {
        const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: request.signal,
          body: JSON.stringify({ action: 'search', query: query.trim(), snapshotToken, sessionToken: token() }) });
        const result = await response.json();
        if (request.signal.aborted || version !== generation.current) return;
        if (!response.ok || !result.available) { setUnavailable(true); setSuggestions([]); return; }
        setSuggestions(Array.isArray(result.suggestions) ? result.suggestions : []);
        setActive(-1);
      } catch { if (!request.signal.aborted && version === generation.current) setUnavailable(true); }
      finally { if (!request.signal.aborted && version === generation.current) setSearching(false); }
    }, 350);
    return () => { clearTimeout(delay); request.abort(); };
  }, [query, focused, enabled, endpoint, snapshotToken]);
  useEffect(() => () => selection.current?.abort(), []);
  async function choose(item: AddressSuggestion) {
    const currentSession = token();
    dismiss(); session.current = '';
    onChange(item.label); // Keep the chosen address editable even if details lookup fails.
    const version = generation.current;
    selection.current?.abort();
    const request = new AbortController(); selection.current = request;
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: request.signal,
        body: JSON.stringify({ action: 'select', placeId: item.id, snapshotToken, sessionToken: currentSession }) });
      const result = await response.json();
      if (!request.signal.aborted && generation.current === version && response.ok && typeof result.address === 'string') onChange(result.address);
    } catch { /* The user's editable selected address remains in the form. */ }
    inputRef.current?.focus();
  }
  const open = focused && enabled && suggestions.length > 0;
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') { dismiss(); return; }
    if (!open) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(i => (i + 1) % suggestions.length); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive(i => i <= 0 ? suggestions.length - 1 : i - 1); }
    if (event.key === 'Enter' && active >= 0) { event.preventDefault(); void choose(suggestions[active]); }
  }
  return (
    <div className="relative min-w-0 sm:col-span-2" data-billing-address-search>
      <label htmlFor="billingAddress" className="block text-sm font-medium text-mk-navy">Billing address</label>
      <p id="billingAddressHelp" className="mt-1 text-xs leading-5 text-mk-muted">
        {searchAvailable ? 'Search South African street addresses with Google Maps, or enter the full address manually. Only the address search is shared with Google.' : 'Enter your full billing address, including suburb, city and postal code.'}
      </p>
      <div className="relative mt-2">
        <input ref={inputRef} id="billingAddress" name="billingAddress" type="text" value={value} required maxLength={500}
          autoComplete={enabled ? 'off' : 'street-address'} placeholder="Street number, street, suburb, city, postal code"
          role="combobox" aria-expanded={open} aria-autocomplete={enabled ? 'list' : 'none'} aria-controls="billingAddressOptions"
          aria-activedescendant={open && active >= 0 ? 'billingAddressOption-' + active : undefined} aria-describedby="billingAddressHelp billingAddressStatus"
          onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); dismiss(); }}
          onChange={event => edit(event.target.value)} onKeyDown={onKeyDown}
          className="block min-h-12 w-full rounded-xl border border-mk-line bg-mk-paper px-3.5 py-2.5 text-base text-mk-navy outline-none transition-colors hover:border-mk-navy/40 focus:border-mk-navy focus:ring-2 focus:ring-mk-navy/15" />
        {open && <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-mk-line bg-white shadow-lg">
          <ul id="billingAddressOptions" role="listbox" aria-label="Suggested billing addresses">
            {suggestions.map((item, i) => <li key={item.id} id={'billingAddressOption-' + i} role="option" aria-selected={active === i}
              className={'cursor-pointer border-b border-mk-line px-4 py-3 text-sm leading-6 text-mk-navy last:border-0 ' + (active === i ? 'bg-[#e9f0ec]' : 'hover:bg-[#f2f6f4]')}
              onPointerDown={event => event.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => void choose(item)}>{item.label}</li>)}
          </ul>
          <div className="border-t border-mk-line px-4 py-2 text-xs font-medium text-mk-muted">Google Maps</div>
        </div>}
      </div>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-xs text-mk-muted">
        <span id="billingAddressStatus" role="status">{searching ? 'Searching addresses…' : unavailable ? 'Address search unavailable. Enter your address manually.' : 'Add unit, building or postal details if needed.'}</span>
        {searchAvailable && <button type="button" className="font-medium text-mk-navy underline underline-offset-2" onClick={() => { selection.current?.abort(); dismiss(); session.current = ''; setUnavailable(false); setEnabled(v => !v); inputRef.current?.focus(); }}>{enabled ? 'Enter manually' : 'Use address search'}</button>}
      </div>
      {enabled && <p className="mt-1 text-[11px] text-mk-muted"><a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noreferrer" className="underline">Google Maps terms</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="underline">Google privacy policy</a></p>}
    </div>
  );
}
