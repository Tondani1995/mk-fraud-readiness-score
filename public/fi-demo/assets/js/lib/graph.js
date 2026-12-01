// Entity network: indexing, filtered expansion, path finding, layout and SVG rendering.
// Nodes are only real-world entities (organisations, people, accounts, addresses, contact numbers,
// tenders, sites). Measurements and findings are evidence about entities, shown in panels, never as nodes.
import { esc } from "./format.js";

export const CATEGORY = {
  "director of": "ownership", "account holder": "ownership",
  "paid into": "identity", "contact number": "identity", "registered at": "identity", "resides at": "identity", "salary paid to": "identity",
  "bid on": "process", "awarded": "process", "evaluated": "process", "signed completion for": "process",
  "changed bank details of": "process", "created employee record": "process", "works at": "process",
  "received payments into": "transaction", "raised orders with": "transaction", "approved orders for": "transaction", "processed refunds to": "transaction",
};
export const CATEGORY_LABEL = { ownership: "Ownership and control", identity: "Identity and contact details", process: "Process roles", transaction: "Transactions (aggregated)" };

export function indexGraph(g) {
  const nodes = new Map(g.nodes.map((n) => [n.id, n]));
  const adj = new Map();
  for (const e of g.edges) {
    e.category = CATEGORY[e.type] || "process";
    for (const k of [e.from, e.to]) { if (!adj.has(k)) adj.set(k, []); adj.get(k).push(e); }
  }
  return { nodes, adj, edges: g.edges };
}

export function edgeAllowed(e, f) {
  if (!f.categories.has(e.category)) return false;
  if (f.verifiedOnly && (!e.verified || e.method === "probabilistic")) return false;
  if (!f.showInfra && e.shared_infrastructure) return false;
  if (f.asOf) {
    const day = f.asOf.slice(0,10);
    for (const k of ["valid_from", "available_at", "ingested_at"]) if (e[k] && e[k].slice(0,10) > day) return false;
    for (const k of ["valid_to", "expires_at"]) if (e[k] && e[k].slice(0,10) <= day) return false;
  }
  return true;
}

export const other = (e, id) => (e.from === id ? e.to : e.from);

export function neighbours(ix, id, f) {
  return (ix.adj.get(id) || []).filter((e) => edgeAllowed(e, f) && ix.nodes.has(other(e, id))).flatMap(e => {
    if (!e.events || !f.asOf) return [e];
    const day = f.asOf.slice(0,10);
    // Compact fixture rows [ID, amount, event day, optional arrival day, optional ingest day].
    // Legacy Northvale fixtures assume event-day availability; no real source latency is asserted.
    const rows = e.events.filter(r => [r[2],r[3] || r[2],r[4] || r[2]].every(t=>t && t.slice(0,10)<=day));
    return rows.length ? [{...e,count:rows.length,value:rows.reduce((s,r)=>s+r[1],0),records:rows.map(r=>r[0]),record_count:rows.length}] : [];
  });
}

// Breadth-first shortest path over permitted relationships. Returns the edges in order, or null.
export function shortestPath(ix, a, b, f, maxHops = 8) {
  if (a === b) return [];
  const prev = new Map([[a, null]]);
  let frontier = [a];
  for (let hop = 0; hop < maxHops && frontier.length; hop++) {
    const next = [];
    for (const cur of frontier) {
      for (const e of neighbours(ix, cur, f)) {
        const n = other(e, cur);
        if (prev.has(n)) continue;
        prev.set(n, { from: cur, edge: e });
        if (n === b) {
          const path = [];
          let k = b;
          while (prev.get(k)) { path.unshift(prev.get(k).edge); k = prev.get(k).from; }
          return path;
        }
        next.push(n);
      }
    }
    frontier = next;
  }
  return null;
}

// Deterministic, incremental force layout. Existing positions are kept stable; new nodes start near their parent.
export function layout(state, ids, edges, anchor) {
  const pos = state.pos;
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  ids.forEach((id) => {
    if (pos.has(id)) return;
    const parent = state.parent.get(id);
    const hasParent = parent && pos.get(parent);
    const p = hasParent ? pos.get(parent) : { x: 0, y: 0 };
    const a = rnd() * Math.PI * 2, rad = hasParent ? 90 : 260;
    pos.set(id, { x: p.x + Math.cos(a) * rad, y: p.y + Math.sin(a) * rad, fresh: true });
  });
  const list = ids.map((id) => ({ id, p: pos.get(id) }));
  const idx = new Map(list.map((n, i) => [n.id, i]));
  for (let it = 0; it < 160; it++) {
    const t = 1 - it / 160;
    for (let i = 0; i < list.length; i++) {
      const a = list[i].p;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j].p;
        let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 0.01;
        if (d2 > 160000) continue;
        const f = Math.min(6, 2600 / d2) * t;
        const d = Math.sqrt(d2); dx /= d; dy /= d;
        const wa = a.fresh ? 1 : 0.35, wb = b.fresh ? 1 : 0.35;
        a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb;
      }
    }
    for (const e of edges) {
      const i = idx.get(e.from), j = idx.get(e.to);
      if (i === undefined || j === undefined) continue;
      const a = list[i].p, b = list[j].p;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - 110) * 0.03 * t;
      const wa = a.fresh ? 1 : 0.35, wb = b.fresh ? 1 : 0.35;
      a.x += (dx / d) * f * wa; a.y += (dy / d) * f * wa; b.x -= (dx / d) * f * wb; b.y -= (dy / d) * f * wb;
    }
    if (anchor && pos.get(anchor)) { const p = pos.get(anchor); p.x *= 0.9; p.y *= 0.9; }
  }
  list.forEach((n) => { n.p.fresh = false; });
}

const SHAPES = {
  organisation: (r) => `<rect x="${-r * 1.25}" y="${-r * 0.85}" width="${r * 2.5}" height="${r * 1.7}" rx="5"`,
  bank_account: (r) => `<rect x="${-r * 0.85}" y="${-r * 0.85}" width="${r * 1.7}" height="${r * 1.7}" rx="3" transform="rotate(45)"`,
  address: (r) => `<rect x="${-r * 0.9}" y="${-r * 0.9}" width="${r * 1.8}" height="${r * 1.8}" rx="2"`,
  tender: (r) => `<rect x="${-r * 1.1}" y="${-r * 0.75}" width="${r * 2.2}" height="${r * 1.5}" rx="1"`,
  site: (r) => `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="8"`,
};
export const TYPE_LABEL = { organisation: "Organisation", person: "Person", bank_account: "Bank account", address: "Address", phone: "Contact number", tender: "Tender", site: "Site" };

export function renderSVG(svg, state, ix) {
  const { visible, view, selected, pathEdges, focal } = state;
  const ids = [...visible];
  const vis = new Set(ids);
  const edges = state.visibleEdges;
  const pathSet = new Set((pathEdges || []).map((e) => e.id));
  const pathNodes = new Set((pathEdges || []).flatMap((e) => [e.from, e.to]));
  let html = `<g id="vp" transform="translate(${view.x} ${view.y}) scale(${view.k})">`;
  for (const e of edges) {
    if (!vis.has(e.from) || !vis.has(e.to)) continue;
    const a = state.pos.get(e.from), b = state.pos.get(e.to);
    const cls = ["edge"];
    let stroke = "#1D3658", dash = "", w = 1.4, op = 0.75;
    if (e.category === "transaction") { stroke = "#9AA8B8"; w = Math.min(4, 1 + Math.log10(1 + (e.count || 1))); op = 0.6; }
    if (e.method === "probabilistic" || !e.verified) dash = "5 4";
    if (e.shared_infrastructure) { stroke = "#C9D2DC"; dash = "2 4"; }
    if (pathSet.has(e.id)) cls.push("path");
    html += `<line class="${cls.join(" ")}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${stroke}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${op}"><title>${esc(e.type)} · ${esc(e.source)} · from ${esc(e.valid_from || "")}</title></line>`;
  }
  for (const id of ids) {
    const n = ix.nodes.get(id), p = state.pos.get(id);
    if (!n || !p) continue;
    const r = n.type === "phone" ? 7 : n.type === "person" ? 10 : 11;
    const alerted = n.alerts && n.alerts.length;
    const fill = id === focal ? "#001030" : n.shared_infrastructure ? "#F1F4F7" : n.employee ? "#EDF6F4" : "#FFFFFF";
    const stroke = n.shared_infrastructure ? "#B5C0CC" : alerted ? "#2F6B64" : "#1D3658";
    const shape = (SHAPES[n.type] || ((rr) => `<circle r="${rr}"`))(r);
    const cls = ["node"]; if (id === selected) cls.push("sel"); if (pathNodes.has(id)) cls.push("path");
    const label = n.label.length > 26 ? n.label.slice(0, 24) + "…" : n.label;
    html += `<g class="${cls.join(" ")}" data-id="${esc(id)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})" tabindex="0" role="button" aria-label="${esc(TYPE_LABEL[n.type] || n.type)}: ${esc(n.label)}${alerted ? `, linked to ${n.alerts.length} alert(s)` : ""}">`;
    if (alerted) html += `<circle r="${r + 6}" fill="none" stroke="#A9D4CE" stroke-width="3"/>`;
    html += `${shape} class="ring" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
    html += `<text class="node-label" y="${r + 16}" text-anchor="middle">${esc(label)}</text></g>`;
  }
  html += "</g>";
  svg.innerHTML = html;
}

export function fit(state, width, height) {
  const ps = [...state.visible].map((id) => state.pos.get(id)).filter(Boolean);
  if (!ps.length) return;
  const xs = ps.map((p) => p.x), ys = ps.map((p) => p.y);
  const minX = Math.min(...xs) - 80, maxX = Math.max(...xs) + 80, minY = Math.min(...ys) - 60, maxY = Math.max(...ys) + 60;
  const k = Math.max(0.25, Math.min(1.6, Math.min(width / (maxX - minX), height / (maxY - minY))));
  state.view = { k, x: width / 2 - ((minX + maxX) / 2) * k, y: height / 2 - ((minY + maxY) / 2) * k };
}
