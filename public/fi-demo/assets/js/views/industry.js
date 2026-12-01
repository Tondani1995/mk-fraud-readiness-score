// Guided industry labs (Meridian Consumer Group, Asterline Assurance). Four steps from ordinary business activity
// to a proportionate decision. Selection is calculate() over the raw tables; everything else here explains it in words.
import { esc, money, date } from "../lib/format.js";
import { LABS, LAB_TABLES, LAB_TEXT, TABLE_NAME, calculate, explain, connections, summarise } from "../lib/industry.js";

const STEPS = [
  ["What happened", "The ordinary activity and the records each system keeps."],
  ["Who is connected", "The people, accounts and assets behind the flagged events, and how common each link is."],
  ["Test the rule", "Change the tolerance and the calculation re-runs over the source records."],
  ["Decide", "The evidence for one event, the overall reading and a proportionate next step."],
];
const TABS = [["Meridian Consumer Group", [["refunds", "Refund exceptions"], ["loyalty", "Loyalty points"]]],
  ["Asterline Assurance", [["claims", "Claims and vehicles"], ["indemnity", "Indemnity payments"]]]];
const CONTEXT = {
  refunds: "Meridian's stores process thousands of returns a month. Each refund should match the original sale, plus any extra a manager has approved in the authorisation log. The card processor separately records where every refund was paid.",
  loyalty: "Members earn points on purchases and redeem them in store or in the app. The loyalty balance shows what each member was entitled to; the device registry shows which handset each member signed in with.",
  claims: "Asterline settles motor claims through a panel of repairers. The claims register records the vehicle claimed; the incident record and an independent incident report record the vehicle actually involved.",
  indemnity: "Larger claims are often settled in more than one payment. What matters is the total paid for an incident against the indemnity limit on the policy, confirmed against the bank's settlement records.",
};
const TYPE_ICON = {
  Customer: "M0-6a3 3 0 1 1 0 6a3 3 0 1 1 0-6 M-6 7c0-4 3-5.5 6-5.5s6 1.5 6 5.5", Member: "M0-6a3 3 0 1 1 0 6a3 3 0 1 1 0-6 M-6 7c0-4 3-5.5 6-5.5s6 1.5 6 5.5",
  Policyholder: "M0-6a3 3 0 1 1 0 6a3 3 0 1 1 0-6 M-6 7c0-4 3-5.5 6-5.5s6 1.5 6 5.5", Cashier: "M0-6a3 3 0 1 1 0 6a3 3 0 1 1 0-6 M-6 7c0-4 3-5.5 6-5.5s6 1.5 6 5.5",
  "Payment card": "M-7-4.5h14v9h-14z M-7-1h14", "Payout account": "M-7-4.5h14v9h-14z M-7-1h14", "Registered handset": "M-3.5-7h7v14h-7z M-1 4.5h2",
  Repairer: "M-6 6V-3l6-4 6 4v9z M-2 6V1h4v5", "Insured vehicle": "M-7 2h14v3h-14z M-5 2l2-5h6l2 5 M-4 6.5a1 1 0 1 0 .1 0 M4 6.5a1 1 0 1 0 .1 0",
};
const fmt = (v, unit) => (v === null || v === undefined ? "Not recorded" : unit === "ZAR" ? money(v) : unit === "points" ? `${v.toLocaleString("en-ZA")} points` : String(v));

export async function render(el, r, ctx) {
  const key = LABS[r.query.get("lab")] ? r.query.get("lab") : "refunds";
  const spec = LABS[key], text = LAB_TEXT[key];
  const dataset = await ctx.load(`industry/${spec.sector}.json`);
  const T = dataset.tables, labels = dataset.labels || {};
  const name = (k) => labels[k]?.name || k, type = (k) => labels[k]?.type || "";
  const st = { stage: Math.min(3, Math.max(0, +(r.query.get("step") || 1) - 1)), threshold: spec.threshold, external: true, active: null, table: LAB_TABLES[key][0] };

  function evidenceCard(res, row) {
    if (!row) return `<div class="panel lab-card"><h2>Evidence</h2><p class="muted small">Select an event to see its evidence.</p></div>`;
    const x = explain(key, T, row.id), conn = connections(key, T, res.rows, res.candidates);
    const flagged = res.candidates.some((c) => c.id === row.id);
    const calc = {
      refunds: () => `${money(x.observed)} refunded against a sale of ${money(x.base)}${x.extra ? ` and ${money(x.extra)} approved by a manager` : " with nothing extra approved"}.${x.sameCard === false ? " The refund went to a different card from the one used at purchase." : ""}`,
      loyalty: () => `${fmt(x.observed, "points")} redeemed; the member's balance allowed ${fmt(x.expected, "points")}.`,
      claims: () => `The claim is for a ${name(x.observed)}; the incident record shows ${x.expected === x.observed ? "the same vehicle" : `a ${name(x.expected)}`}. Claim value ${money(x.amount)}.`,
      indemnity: () => `${x.payments.length} payments of ${x.payments.map(money).join(" and ")} total ${money(x.observed)} against a policy limit of ${money(x.expected)}.`,
    }[key]();
    return `<div class="panel lab-card" aria-live="polite">
      <p class="eyebrow">${flagged ? "Flagged for review" : row.delta === null ? "Cannot assess: missing record" : "Within tolerance"}</p><h2>${esc(name(row.id))}</h2>
      <p>${esc(calc)}</p>
      <h3>Who is involved</h3><ul class="lab-ents">${x.entities.map((en) => {
        const m = conn.get(en.token), others = m ? m.all.size - 1 : 0;
        return `<li><span class="lab-role">${esc(en.role)}</span><b>${esc(name(en.token))}</b><span class="muted small">${others ? `also on ${others} other ${others === 1 ? text.one : text.noun}` : `on no other ${text.one}`} · from ${esc(TABLE_NAME[en.table] || en.table)}</span></li>`;
      }).join("")}</ul>
      <h3>Records relied on</h3><p class="small">${x.tables.map((t) => esc(TABLE_NAME[t] || t)).join(" · ")}</p>
      <h3>Separate source</h3><p class="small">${!st.external ? "Not included in this view." : !x.check ? "Separate-source record not available." : !flagged ? "Separate-source record available; no concern selected under this tolerance." : `${esc(TABLE_NAME[x.check.table])} ${x.check.agrees ? "back up the finding." : "do not back up the finding; reconcile before relying on it."}`}</p>
      ${flagged ? `<div class="callout" style="margin-top:12px"><b>Next step.</b> ${esc(text.next)} No action is taken automatically.</div>` : ""}
    </div>`;
  }

  function network(res, conn) {
    const flagged = res.candidates.slice(0, 8);
    const linked = new Set(flagged.flatMap((c) => explain(key, T, c.id).entities.map((e) => e.token)));
    // A few events within tolerance that share those entities: the context that stops a common link reading as a finding.
    const peers = res.rows.filter((r) => r.delta !== null && !res.candidates.some((f) => f.id === r.id) && explain(key, T, r.id)?.entities.some((e) => linked.has(e.token))).slice(0, 3);
    const events = [...flagged.map((e) => ({ e, flagged: true })), ...peers.map((e) => ({ e, flagged: false }))];
    const ents = [...linked].map((k) => conn.get(k)).filter(Boolean).sort((a, b) => type(a.token).localeCompare(type(b.token)) || b.flagged.size - a.flagged.size);
    const W = 820, rowE = 66, rowN = 52, H = Math.max(events.length * rowE, ents.length * rowN) + 40;
    const ey = (i) => 34 + i * rowE + (H - 40 - events.length * rowE) / 2, ny = (i) => 30 + i * rowN + (H - 40 - ents.length * rowN) / 2;
    const npos = new Map(ents.map((m, i) => [m.token, ny(i)]));
    let edges = "", evs = "", nodes = "";
    events.forEach(({ e, flagged: f }, i) => {
      const y = ey(i), sel = e.id === st.active;
      for (const en of explain(key, T, e.id).entities) {
        if (!npos.has(en.token)) continue;
        const y2 = npos.get(en.token), shared = conn.get(en.token).flagged.size > 1;
        edges += `<path class="lab-edge${sel ? " sel" : ""}${shared ? " shared" : ""}${f ? "" : " peer"}" d="M262 ${y} C360 ${y} 420 ${y2} 512 ${y2}"><title>${esc(name(e.id))}: ${esc(en.role.toLowerCase())} ${esc(name(en.token))} (from ${esc(TABLE_NAME[en.table])})</title></path>`;
      }
      const lines = name(e.id).split(" · ");
      evs += `<g class="lab-ev${f ? "" : " peer"}${sel ? " sel" : ""}" transform="translate(20 ${y})" tabindex="0" role="button" data-event="${esc(e.id)}" aria-pressed="${sel}" aria-label="${esc(name(e.id))}${f ? ", flagged" : ", within tolerance"}">
        <rect x="0" y="-24" width="242" height="48" rx="10"/><text x="14" y="-4" class="t">${esc(lines[0])}</text>
        <text x="14" y="13" class="s">${f ? esc(deltaText(e)) : "Within tolerance"}${lines[1] ? " · " + esc(lines[1]) : ""}</text></g>`;
    });
    ents.forEach((m) => {
      const y = npos.get(m.token), shared = m.flagged.size > 1, others = m.all.size - m.flagged.size;
      nodes += `<g class="lab-node${shared ? " shared" : ""}" transform="translate(530 ${y})"><circle r="17"/><path d="${TYPE_ICON[type(m.token)] || "M-4 0h8"}"/>
        <text x="28" y="-3" class="t">${esc(name(m.token))}</text><text x="28" y="13" class="s">${esc(type(m.token))} · ${m.flagged.size} flagged${others ? ` · ${others} other${others === 1 ? "" : "s"}` : ""}</text></g>`;
    });
    // On a phone the same connections read as a list; the drawing needs more width than a phone has.
    const list = `<ul class="lab-netlist">${ents.filter((m) => m.flagged.size).sort((a, b) => b.flagged.size - a.flagged.size).map((m) => { const others = m.all.size - m.flagged.size; return `<li class="${m.flagged.size > 1 ? "shared" : ""}"><b>${esc(name(m.token))}</b><span class="small muted">${esc(type(m.token))} · ${esc([...m.roles].join(", ").toLowerCase())}</span><span class="small">On ${m.flagged.size} flagged ${m.flagged.size === 1 ? text.one : text.noun}${others ? ` and ${others} other${others === 1 ? "" : "s"}` : ""}: ${[...m.flagged].map((id) => esc(name(id).split(" · ")[0])).join("; ")}</span></li>`; }).join("")}</ul>`;
    return list + `<div class="lab-net"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Flagged events on the left, the people, accounts and assets they share on the right">${edges}${evs}${nodes}</svg></div>
      <p class="lab-legend small"><span><i class="k-flag"></i>Flagged event</span><span><i class="k-peer"></i>Event within tolerance</span><span><i class="k-shared"></i>Linked to more than one flagged event</span></p>`;
  }
  const deltaText = (e) => (key === "claims" ? "Different vehicle" : `${fmt(e.delta, spec.unit === "points" ? "points" : "ZAR")} over`);

  function sourceTable() {
    const rows = T[st.table] || [];
    const cols = Object.keys(rows[0] || {}).filter((k) => !["ingested_at", "available_at"].includes(k));
    const head = (k) => ({ id: "Row", event_at: "Date" }[k] || k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()));
    const cell = (k, v) => (k.endsWith("_at") ? date(v) : typeof v === "number" ? v.toLocaleString("en-ZA") : labels[v] ? labels[v].name : typeof v === "boolean" ? (v ? "Yes" : "No") : v);
    return `<table><caption class="sr-only">${esc(TABLE_NAME[st.table] || st.table)}</caption><thead><tr>${cols.map((k) => `<th scope="col">${esc(head(k))}</th>`).join("")}</tr></thead><tbody>${rows.slice(0, 40).map((x) => `<tr>${cols.map((k) => `<td>${esc(cell(k, x[k]))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  function draw(focus = false) {
    const res = calculate(key, T, st.threshold, st.external), conn = connections(key, T, res.rows, res.candidates);
    if (!res.rows.some((x) => x.id === st.active)) st.active = res.candidates[0]?.id || res.rows[0]?.id;
    const row = res.rows.find((x) => x.id === st.active);
    const sum = summarise(key, T, res, labels);
    const corroborated = res.candidates.filter((x) => x.external === true).length;
    const stage = st.stage;
    el.innerHTML = `
    <div class="view-head"><div><h1>Industry investigations</h1><p>Two operating environments, four guided investigations, each worked from the source records. Northvale remains the full enterprise workspace.</p></div><a class="btn secondary small" href="#/overview">Northvale workspace</a></div>
    <nav class="lab-tabs" aria-label="Investigations">${TABS.map(([env, labs]) => `<div><span class="eyebrow">${esc(env)}</span><div>${labs.map(([k, t]) => `<a href="#/industry?lab=${k}" ${k === key ? 'aria-current="page"' : ""}>${esc(t)}</a>`).join("")}</div></div>`).join("")}</nav>
    <section class="lab-brief" aria-labelledby="labTitle">
      <div><p class="eyebrow">${esc(text.env)}</p><h2 id="labTitle">${esc(spec.title)}</h2><p class="lead">${esc(sum[0])}</p></div>
      <dl class="lab-kpis"><div><dt>Flagged for review</dt><dd>${res.candidates.length}<span> of ${res.rows.length}</span></dd></div>
        <div><dt>${key === "claims" ? "Value of flagged claims" : key === "loyalty" ? "Points in excess" : "Value in excess"}</dt><dd>${key === "loyalty" ? res.total.toLocaleString("en-ZA") : money(res.total)}</dd></div>
        <div><dt>Backed up by a separate source</dt><dd>${st.external ? `${corroborated}<span> of ${res.candidates.length}</span>` : "Off"}</dd></div></dl>
    </section>
    <ol class="lab-steps">${STEPS.map(([t], i) => `<li><button type="button" data-step="${i}" aria-current="${i === stage ? "step" : "false"}"><span>${i + 1}</span>${esc(t)}</button></li>`).join("")}</ol>
    <div class="lab-body${stage ? " with-card" : ""}">
      <section class="panel lab-stage" aria-labelledby="stageHead">
        <h2 id="stageHead" tabindex="-1">${stage + 1}. ${esc(STEPS[stage][0])}</h2><p class="sub">${esc(STEPS[stage][1])}</p>
        ${stage === 0 ? `<p>${esc(CONTEXT[key])}</p>
          <div class="lab-sources">${LAB_TABLES[key].map((k) => [k, T[k] || []]).map(([k, v]) => `<button type="button" class="lab-src" data-table="${esc(k)}" aria-pressed="${k === st.table}"><b>${esc(TABLE_NAME[k] || k)}</b><span>${v.length} records</span></button>`).join("")}</div>
          <details class="lab-raw"><summary>See the records in ${esc(TABLE_NAME[st.table] || st.table)}</summary><div class="tablewrap">${sourceTable()}</div></details>
          <p class="small muted" style="margin-top:12px">Common stores, panel repairers and shared household accounts are normal. They matter only when they line up with a measured difference.</p>` : ""}
        ${stage === 1 ? (res.candidates.length ? network(res, conn) : "<p>No events are flagged at this tolerance. Lower it in step 3.</p>") + `
          <details class="lab-raw"><summary>Connections as a table</summary><div class="tablewrap"><table><thead><tr><th scope="col">Who or what</th><th scope="col">Type</th><th scope="col">Role</th><th scope="col" class="num">Flagged</th><th scope="col" class="num">Within tolerance</th><th scope="col">Stated in</th></tr></thead><tbody>${[...conn.values()].filter((m) => m.flagged.size).sort((a, b) => b.flagged.size - a.flagged.size).map((m) => `<tr><td>${esc(name(m.token))}</td><td>${esc(type(m.token))}</td><td>${esc([...m.roles].join(", "))}</td><td class="num">${m.flagged.size}</td><td class="num">${m.all.size - m.flagged.size}</td><td>${esc([...m.tables].map((t) => TABLE_NAME[t]).join(", "))}</td></tr>`).join("")}</tbody></table></div></details>` : ""}
        ${stage === 2 ? `<div class="lab-controls"><div class="field"><label for="threshold">Tolerance before an event is flagged: <b>${esc(key === "claims" ? (st.threshold ? "no vehicle differences flagged" : "any vehicle difference") : fmt(st.threshold, spec.unit === "points" ? "points" : "ZAR"))}</b></label><input id="threshold" type="range" min="0" max="${spec.max}" step="${spec.step}" value="${st.threshold}"></div>
          <label class="check"><input type="checkbox" id="external" ${st.external ? "checked" : ""}> Include the separate source (${esc(TABLE_NAME[explain(key, T, res.rows[0].id)?.check?.table] || "independent records")})</label></div>
          <p class="small muted">Raising the tolerance flags fewer events and may miss genuine concerns. It is a choice to test, not a recommendation.</p>
          <div class="tablewrap" style="margin-top:12px"><table><thead><tr><th scope="col">Event</th><th scope="col">${key === "claims" ? "Vehicle claimed" : "Paid or used"}</th><th scope="col">${key === "claims" ? "Vehicle on record" : "Allowed"}</th><th scope="col">Difference</th><th scope="col">Result</th></tr></thead><tbody>
          ${[...res.candidates, ...res.rows.filter((x) => !res.candidates.includes(x))].map((x) => { const f = res.candidates.includes(x); return `<tr class="${x.id === st.active ? "sel" : ""}"><td><button class="linkish" data-event="${esc(x.id)}" aria-pressed="${x.id === st.active}">${esc(name(x.id).split(" · ")[0])}</button></td><td>${esc(key === "claims" ? name(x.observed) : fmt(x.observed, spec.unit === "points" ? "points" : "ZAR"))}</td><td>${esc(key === "claims" ? name(x.expected) : fmt(x.expected, spec.unit === "points" ? "points" : "ZAR"))}</td><td>${x.delta === null ? "Cannot assess" : key === "claims" ? (x.delta ? "Different" : "Same") : esc(fmt(x.delta, spec.unit === "points" ? "points" : "ZAR"))}</td><td>${f ? '<span class="chip p2">Flagged</span>' : x.delta === null ? '<span class="chip">Missing record</span>' : '<span class="chip">Within tolerance</span>'}</td></tr>`; }).join("")}
          </tbody></table></div>` : ""}
        ${stage === 3 ? `<div class="lab-summary"><h3>The reading for ${esc(text.env)}</h3>${sum.map((s, i) => `<p${i === sum.length - 1 ? ' class="next"' : ""}>${esc(s)}</p>`).join("")}</div>
          <p class="small muted">The flags show where the records disagree. They do not establish fraud or intent, and nothing is held, declined or recovered automatically.</p>` : ""}
        <div class="lab-nav">${stage ? `<button class="btn secondary small" data-step="${stage - 1}" type="button">Back</button>` : "<span></span>"}${stage < 3 ? `<button class="btn small" data-step="${stage + 1}" type="button">Next: ${esc(STEPS[stage + 1][0].toLowerCase())}</button>` : `<a class="btn small" href="#/industry?lab=${({ refunds: "loyalty", loyalty: "claims", claims: "indemnity", indemnity: "refunds" })[key]}">Next investigation</a>`}</div>
      </section>
      ${stage ? evidenceCard(res, row) : ""}
    </div>`;

    el.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => { st.stage = +b.dataset.step; draw(true); ctx.announce(`Step ${st.stage + 1}: ${STEPS[st.stage][0]}`); }));
    el.querySelectorAll("[data-event]").forEach((b) => {
      const pick = () => { st.active = b.dataset.event; draw(); el.querySelector(`[data-event="${CSS.escape(st.active)}"]`)?.focus(); };
      b.addEventListener("click", pick);
      if (b.tagName === "g") b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    });
    el.querySelectorAll("[data-table]").forEach((b) => b.addEventListener("click", () => { st.table = b.dataset.table; draw(); const d = el.querySelector(".lab-raw"); if (d) { d.open = true; d.querySelector("summary").focus(); } }));
    el.querySelector("#threshold")?.addEventListener("change", (e) => { st.threshold = +e.target.value; draw(); el.querySelector("#threshold").focus(); });
    el.querySelector("#external")?.addEventListener("change", (e) => { st.external = e.target.checked; draw(); el.querySelector("#external").focus(); });
    if (focus) el.querySelector("#stageHead").focus();
  }
  draw();
}
