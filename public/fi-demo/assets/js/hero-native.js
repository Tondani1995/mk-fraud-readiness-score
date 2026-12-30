// Signature exhibit: progressive intelligence discovery, drawn entirely from the computed path and the
// engine's alerts in hero.json. Four stages: fragments -> resolve -> connect -> decide.
// Motion is purposeful and optional: with reduced motion the final state is shown and stages switch instantly.
import { esc, moneyShort, prioWord, recordWord, sentence } from "./lib/format.js";

const NS = "http://www.w3.org/2000/svg";
const TYPE = { organisation: "Organisation", bank_account: "Bank account", phone: "Contact number", person: "Person", address: "Address", tender: "Tender" };
const STAGES = [
  ["Fragments", (h) => `${h.path.length + 1} entities across ${h.systems.length} source systems. Each looks ordinary in the system that holds it.`],
  ["Resolve", (h) => `The records resolve to ${h.nodes.length} real-world entities: organisations, an account, a contact number, people and an address.`],
  ["Connect", (h) => `${h.hops} verified relationships, each traceable to a source record, connect a diverted supplier payment to the household of a tender evaluator.`],
  ["Decide", (h) => `${h.alerts.length} alerts route to named reviewers. ${moneyShort(h.exposure.deduplicated_zar)} at stake across ${h.exposure.transactions} transactions, each counted once. No automatic action.`],
];
const ICON = {
  organisation: "M-7 7V-4l7-4 7 4V7z M-3 7V2h6v5",
  bank_account: "M-8-5h16v10h-16z M-8-1h16",
  phone: "M-4-8h8v16h-8z M-1 5h2",
  person: "M0-7a3.2 3.2 0 1 1 0 6.4a3.2 3.2 0 1 1 0-6.4 M-6 7c0-4 3-6 6-6s6 2 6 6",
  address: "M-7 0l7-7 7 7 M-5-2v9h10v-9",
  tender: "M-6-8h9l3 3v13h-12z M-3-2h6 M-3 2h6",
};

function el(name, attrs = {}, text) {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text !== undefined) n.textContent = text;
  return n;
}

const monthYear = (d) => (d ? new Date(d + "T12:00:00+02:00").toLocaleDateString("en-ZA", { month: "short", year: "numeric" }) : "");
// A record fragment in plain words: what it is, which system holds it, and when.
function fragment(step) {
  const paren = /\(([^)]+)\)/.exec(step.source);
  return {
    what: paren ? sentence(paren[1]) : recordWord(step.records[0]),
    where: sentence(step.source.replace(/\s*\(.*\)/, "")),
    when: monthYear(step.valid_from),
  };
}

function wrap(label, max = 20, rows = 2) {
  const words = label.split(" "), lines = [""];
  for (const w of words) {
    if ((lines.at(-1) + " " + w).trim().length > max && lines.at(-1)) lines.push(w);
    else lines[lines.length - 1] = (lines.at(-1) + " " + w).trim();
  }
  return lines.slice(0, rows);
}

// Two compositions of the same exhibit. Wide: a serpentine, two rows of four. Narrow: one vertical path with the
// text beside it, drawn at the width it is shown at, so type keeps its stated size and nothing scrolls sideways.
const WIDE = 640;
function layout(width, n) {
  if (width < WIDE) {
    const W = Math.max(240, Math.round(width)), row = 84, top = 46;
    return {
      W, H: 0, narrow: true, row, chars: Math.floor((W - 84) / 7.9),
      pos: Array.from({ length: n }, (_, i) => ({ x: 34, y: top + i * row })),
      frag: Array.from({ length: n }, (_, i) => ({ x: 34 + (i % 2 ? 8 : 0), y: top + i * row })),
      dec: { x: 10, y: top + n * row - 34, w: W - 20 },
    };
  }
  const xs = [78, 238, 402, 562];
  return {
    W: WIDE, H: 0, narrow: false,
    pos: Array.from({ length: n }, (_, i) => (i < 4 ? { x: xs[i], y: 92 } : { x: xs[7 - i], y: 262 })),
    // Fragment positions: records scattered by source system before resolution.
    frag: Array.from({ length: n }, (_, i) => ({ x: 82 + (i % 4) * 159, y: 120 + Math.floor(i / 4) * 150 + (i % 3) * 14 })),
    dec: { x: 24, y: 384, w: 592 },
  };
}

function draw(h, L, reduce) {
  const { W, pos } = L;
  const svg = el("svg", { class: "disc-svg", "data-layout": L.narrow ? "narrow" : "wide", role: "img", "aria-labelledby": "exhibitTitle discCaption", focusable: "false" });
  const edgeLayer = el("g"), nodeLayer = el("g"), labelLayer = el("g");
  svg.append(edgeLayer, nodeLayer, labelLayer);
  const byId = Object.fromEntries(h.nodes.map((n, i) => [n.id, i]));

  const edges = h.path.map((s, i) => {
    let a = pos[byId[s.from]], b = pos[byId[s.to]];
    // A vertical connector starts below the upper node's name and type, so it never runs through text.
    if (L.narrow) {
      a = { x: a.x, y: a.y + 23 }; b = { x: b.x, y: b.y - 23 };
    } else if (Math.abs(a.x - b.x) < 2) {
      const [top, bottom] = a.y < b.y ? [a, b] : [b, a];
      a = { x: top.x, y: top.y + 76 }; b = { x: bottom.x, y: bottom.y - 24 };
    }
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const line = el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: "disc-edge", "stroke-dasharray": len, "stroke-dashoffset": len });
    line.style.transitionDelay = reduce ? "0s" : `${0.12 + i * 0.32}s`;
    edgeLayer.append(line);
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, vertical = Math.abs(a.x - b.x) < 2;
    // Vertical labels sit on the side of the line that faces the middle of the exhibit, so they never leave the frame.
    const inward = vertical && mx < W / 2;
    const at = L.narrow ? [68, my + 7] : [vertical ? mx + (inward ? 10 : -10) : mx, vertical ? my : my - 18];
    const g = el("g", { class: "disc-elabel", transform: `translate(${at[0]} ${at[1]})` });
    g.style.transitionDelay = reduce ? "0s" : `${0.3 + i * 0.32}s`;
    // The relationship reads on the line; its source record is in the tooltip, the fragment cards and the list.
    g.append(el("text", { "text-anchor": vertical ? (inward ? "start" : "end") : "middle", y: 4 }, s.type),
      el("title", {}, `${s.type}: ${fragment(s).what.toLowerCase()} in ${fragment(s).where.toLowerCase()}`));
    labelLayer.append(g);
    return line;
  });

  const nodes = h.nodes.map((n, i) => {
    const g = el("g", { class: `disc-node${i === 0 || i === h.nodes.length - 1 ? " disc-end" : ""}` });
    g.style.transitionDelay = reduce ? "0s" : `${i * 0.06}s`;
    const card = el("g", { class: "disc-card" });
    // Each entity first appears in one record: the step that leaves it, and for the last entity the record of what they did.
    const last = i === h.path.length;
    const f = last ? { what: "Tender evaluations", where: "Procurement", when: h.tenders ? `${h.tenders} tenders` : "" } : fragment(h.path[i]);
    if (L.narrow) {
      const refs = wrap([f.where, f.when].filter(Boolean).join(", "), Math.floor((W - 56) / 7), 2), up = refs.length > 1 ? 7 : 0;
      card.append(el("rect", { x: -24, y: -32 - up, width: W - 28, height: 64 + up * 2 }), el("text", { x: -8, y: -6 - up, class: "disc-sys" }, f.what));
      refs.forEach((l, k) => card.append(el("text", { x: -8, y: 15 - up + k * 17, class: "disc-ref" }, l)));
    }
    else card.append(el("rect", { x: -76, y: -28, width: 152, height: 56 }),
      el("text", { "text-anchor": "middle", y: -9, class: "disc-sys" }, f.what),
      el("text", { "text-anchor": "middle", y: 6, class: "disc-ref" }, f.where),
      el("text", { "text-anchor": "middle", y: 20, class: "disc-ref" }, f.when));
    const ent = el("g", { class: "disc-entity" });
    ent.append(el("circle", { r: 21, class: "disc-dot" }),
      el("path", { d: ICON[n.type] || "M-5 0h10", class: "disc-icon" }));
    const lines = wrap(n.label, L.narrow ? L.chars : 20, 3);
    const kind = n.role ? `${TYPE[n.type]} · ${n.role.replace("_", " ")}` : TYPE[n.type] || n.type;
    const [tx, ty, anchor] = L.narrow ? [34, [-2, -11, -19][lines.length - 1], "start"] : [0, 41, "middle"];
    lines.forEach((l, k) => ent.append(el("text", { "text-anchor": anchor, x: tx, y: ty + k * 17, class: "disc-name" }, l)));
    ent.append(el("text", { "text-anchor": anchor, x: tx, y: ty + lines.length * 17 + 1, class: "disc-type" }, kind));
    g.append(card, ent);
    nodeLayer.append(g);
    return g;
  });

  // Decision panel, drawn from the engine's alerts for entities on the path.
  // The outer group carries the position; the inner group animates (a CSS transform would replace the attribute).
  const D = L.dec;
  const decPos = el("g", { transform: `translate(${D.x} ${D.y})` });
  const dec = el("g", { class: "disc-decision" });
  decPos.append(dec);
  const panel = el("rect", { width: D.w });
  dec.append(panel);
  const cols = L.narrow ? Math.floor((D.w - 32) / 6.9) : 200;
  let y = 28;
  const put = (text, cls, step, max) => { for (const l of wrap(text, max, 6)) { dec.append(el("text", { x: 16, y, class: cls }, l)); y += step; } };
  put(`${h.alerts.length} alerts · ${moneyShort(h.exposure.deduplicated_zar)} at stake`, "disc-dtitle", 20, L.narrow ? Math.floor(cols * .72) : 80);
  put(`Adding the alerts up would show ${moneyShort(h.exposure.naive_zar)}; payments they share are counted once.`, "disc-dsub", 17, cols);
  let chipLines = 1;
  const chipsTop = y + (L.narrow ? 14 : 10);
  h.alerts.slice(0, 3).forEach((a, k) => {
    const chip = el("g", { transform: `translate(${L.narrow ? 16 : 16 + k * 190} ${L.narrow ? chipsTop + k * 44 : chipsTop})` });
    chip.append(el("rect", { width: 58, height: 20, y: -14, class: `disc-p ${a.priority.toLowerCase()}` }),
      el("text", { x: 29, y: 1, "text-anchor": "middle", class: "disc-ptext" }, prioWord(a.priority)));
    const lines = wrap(a.scenario, L.narrow ? Math.floor((D.w - 98) / 6.9) : 17, 3);
    chipLines = Math.max(chipLines, lines.length);
    lines.forEach((l, j) => chip.append(el("text", { x: 66, y: 1 + j * 16, class: "disc-atext" }, l)));
    dec.append(chip);
  });
  y = chipsTop + (L.narrow ? Math.min(3, h.alerts.length) * 44 + 4 : chipLines * 16 + 8);
  put("Each goes to a named reviewer; any consequential action needs a second person.", "disc-dsub", 17, cols);
  panel.setAttribute("height", y);
  L.H = D.y + y + 10;
  svg.setAttribute("viewBox", `0 0 ${W} ${L.H}`);
  svg.append(decPos);
  return { svg, nodes, edges, L };
}

export function mountHero(root, h) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = root.querySelector(".disc-stage");
  let drawnAt = host.clientWidth || WIDE;
  let view = draw(h, layout(drawnAt, h.nodes.length), reduce);
  host.replaceChildren(view.svg);
  const caption = root.querySelector("#discCaption");
  const buttons = [...root.querySelectorAll("button[data-stage]")];
  let stage = -1, timer = null, startTimer = null, io = null;
  const controller = new AbortController();
  const listenerOptions = { signal: controller.signal };

  function set(s, announce = true) {
    stage = s;
    view.svg.dataset.stage = String(s);
    // The space for the decision opens with the decision, so the earlier stages end where their records end.
    view.svg.setAttribute("viewBox", `0 0 ${view.L.W} ${s < 3 ? view.L.dec.y - 8 : view.L.H}`);
    view.nodes.forEach((g, i) => {
      const p = s === 0 ? view.L.frag[i] : view.L.pos[i];
      g.setAttribute("transform", `translate(${p.x} ${p.y})`);
      g.style.transform = `translate(${p.x}px, ${p.y}px)`;
    });
    view.edges.forEach((line) => line.setAttribute("stroke-dashoffset", s >= 2 ? 0 : line.getAttribute("stroke-dasharray")));
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.stage === s)));
    caption.textContent = STAGES[s][1](h);
    if (announce) root.querySelector("#discLive").textContent = `${STAGES[s][0]}: ${caption.textContent}`;
  }
  function play() {
    clearTimeout(timer);
    if (reduce) { set(3, false); return; }
    set(0, false);
    const next = (k) => { timer = setTimeout(() => { set(k, false); if (k < 3) next(k + 1); }, k === 1 ? 1500 : 2300); };
    next(1);
  }
  // Once the visitor takes control, the automatic sequence never resumes on its own.
  let userTook = false;
  buttons.forEach((b) => b.addEventListener("click", () => { userTook = true; clearTimeout(timer); set(+b.dataset.stage); }, listenerOptions));
  root.querySelector("#discReplay").addEventListener("click", () => {userTook=true;clearTimeout(startTimer);play();}, listenerOptions);
  set(reduce ? 3 : 0, false);
  // The discovery sequence runs only when a visitor requests Replay.
  // Redraw when the exhibit is opened, rotated or resized: always at the narrow size, and at the wide size only when
  // the composition changes, because the wide drawing scales up.
  let queued = 0;
  const redraw = () => {
    const width = host.clientWidth;
    if (!width || width === drawnAt || (width >= WIDE && drawnAt >= WIDE)) return;
    drawnAt = width;
    view = draw(h, layout(width, h.nodes.length), true);
    host.replaceChildren(view.svg);
    set(stage < 0 ? 3 : stage, false);
  };
  const resize = new ResizeObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(redraw); });
  resize.observe(host);
  return () => { controller.abort(); clearTimeout(timer); clearTimeout(startTimer); io?.disconnect(); resize.disconnect(); cancelAnimationFrame(queued); };
}

export function heroList(h) {
  const byId = Object.fromEntries(h.nodes.map((n) => [n.id, n]));
  return h.nodes.map((n, i) => {
    const s = h.path[i];
    const f = s && fragment(s);
    const edge = s ? `; <i>${esc(s.type)}</i> → <span class="muted">${esc(f.what)} in ${esc(f.where.toLowerCase())}, ${esc(f.when)}</span>` : "";
    void byId;
    return `<li><b>${esc(n.label)}</b> (${esc(TYPE[n.type] || n.type)}${n.role ? ", " + esc(n.role.replace("_", " ")) : ""})${edge}</li>`;
  }).join("");
}
