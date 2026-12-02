// Content identity for reproducible demonstration replays. Not an authenticity signature.
export const canonicalJSON=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
export async function contentRevision(value){
 const bytes=new TextEncoder().encode(canonicalJSON(value)),hash=await crypto.subtle.digest('SHA-256',bytes);
 return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
export function revisionMismatch(query,expected){return Object.entries(expected).find(([key,value])=>query.has(key)&&query.get(key)!==value)?.[0]||null;}
