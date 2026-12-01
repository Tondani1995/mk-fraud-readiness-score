// Progressive data loading with an in-memory cache. Each view loads only what it needs.
const cache = new Map();
export function load(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(new URL(`../../../data/${path}`, import.meta.url)).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${path} (${r.status})`);
      return r.json();
    }).catch(err=>{cache.delete(path);throw err;}));
  }
  return cache.get(path);
}
