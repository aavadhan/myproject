"use strict";

// Out of the box: what ships with AI-DLC, grouped as Method, Machinery, Defaults, Checks and tools.
// Counts are read live from this install through /api/v1/explorer. Read-only.
// All text is set with textContent, never innerHTML.

const DOCS = "https://awslabs.github.io/aidlc-workflows/";
const HE_GUIDE = "https://awslabs.github.io/aidlc-workflows/harness-engineering/00-overview/";
const PRINCIPLES_FILE = ".kiro/knowledge/aidlc-shared/ai-dlc-principles.md";

// From the installed principles file: 1 design principle, 7 core principles, 1 self-learning rule.
const PRINCIPLES = [
  ["Small mob, broad agents", "A few broadly capable agents take part across many stages, like a small cross-functional team, instead of long hand-off chains."],
  ["User decides, AI executes", "Every material decision goes through an approval gate where you review, revise or override."],
  ["Adaptive depth", "Simple work skips heavyweight stages; complex work gets full coverage."],
  ["Traceable artifacts", "Every stage writes versioned Markdown into the intent's record, building a complete decision record."],
  ["Multi-role expertise", "Each stage is guided by domain-expert agent personas."],
  ["No emergent behaviour", "Agents follow prescribed protocols: approval menus, completion messages and state changes are standard."],
  ["Questions before assumptions", "Incomplete answers lead to poor designs, so the agent asks first."],
  ["Contradiction detection", "Answers are cross-checked for scope, risk and technology conflicts."],
  ["Self-learning guardrails", "A correction you make can become a standing rule for the project or team, so the mistake doesn't repeat."],
];

// The loop every gated stage follows in this install (this page's reading of the stage protocol).
const LOOP = [
  ["Next", "The engine reads the state and stage graph and says what runs next.", "aidlc engine orchestrate next"],
  ["Load", "It hands over the rules (org, team, project, phase) and the stage's instructions.", "aidlc engine orchestrate continue"],
  ["Ask", "The lead agent asks the stage's questions and records each one.", "aidlc engine log decision"],
  ["Confirm", "You confirm a summary of your answers before anything is written.", "--checkpoint summary-confirmation"],
  ["Produce", "The agent writes the stage's documents; sensors check them.", "aidlc engine sensor-traceability"],
  ["Review", "A separate reviewer agent checks the work and records a verdict.", "aidlc engine log review"],
  ["Gate", "You approve or ask for changes; the engine records it and moves on.", "aidlc engine orchestrate report"],
];

const ENGINE_COMMANDS = [
  ["next", "decide what runs next and emit one typed directive"],
  ["continue", "internal transport for loading rules and instructions"],
  ["report", "record a stage outcome: awaiting approval, approved, revised"],
  ["park", "pause the workflow"],
  ["team-board", "read-only view of Team Construction"],
  ["wait", "bounded read-only wait for dispatched work"],
];

const HOSTS = ["Claude Code", "Kiro IDE", "Kiro CLI", "Codex CLI", "Cursor", "opencode", "GitHub Copilot"];

// Five layers that compound on one base, so agents can do the work.
const LAYERS = [
  { id: "checks", name: "Checks", holds: "Enterprise checks, sensors, tests, review",
    saves: "Eyeballing", why: "Agents grade their own work high, so independent checks decide instead: sensors on every document, tests on code, a separate reviewer agent." },
  { id: "judgement", name: "Judgement", holds: "Decisions, reasons, rejected options",
    saves: "Waiting again", why: "Each decision is kept with its reason and the options turned down, so nobody has to be asked the same thing twice and people can let go." },
  { id: "process", name: "Process", holds: "Route by size, delivery, release, rollback",
    saves: "Lost intent", why: "The plan (scope) is sized to the work and the engine routes every step, so what you asked for carries through to delivery." },
  { id: "norms", name: "Norms", holds: "Coding, UI, testing, security, ways of working",
    saves: "Repeat corrections", why: "Rules written once in the memory layers load into every stage, so a correction made once isn't needed again." },
  { id: "map", name: "Map", holds: "Code, business, architecture: what is where",
    saves: "Rereading code", why: "Knowledge of the code and the design is written down once, so agents start from the map instead of reading everything again." },
];

// The flywheel: one human catch becomes one more machine check.
const FLYWHEEL = [
  { id: "catch", name: "Catch", who: "Person",
    what: "You spot something wrong: Request Changes at a gate, or a correction in your own words while a stage runs.",
    aidlc: "The gate and the chat. Only a correction that would hold next time is taken further; a one-off fix (a typo, one value) is not." },
  { id: "record", name: "Record", who: "AI-DLC",
    what: "The correction is written down with the stage it came from, in your own words.",
    aidlc: "The stage's diary (memory.md), the audit log, and a learnings question: 'Keep that for next time?'",
    cmd: "aidlc engine learnings surface" },
  { id: "promote", name: "Promote", who: "Person decides, tool writes",
    what: "You choose to keep it for this project, for the team, or not at all. A rule check can become a sensor.",
    aidlc: "A practice line in project.md or team.md (checked against org rules first), or a sensor bound to the stage.",
    cmd: "aidlc engine learnings persist" },
  { id: "release", name: "Release", who: "AI-DLC",
    what: "The next stage and every later workflow load the new rule or check automatically. Nobody edits the stage files.",
    aidlc: "The rule chain org > team > project > phase, and the stage's sensors list, compiled at the next run." },
  { id: "measure", name: "Measure", who: "Machine",
    what: "The check now runs every time and shows whether the mistake comes back, so the person doesn't have to look for it again.",
    aidlc: "Sensors fire at writes and gates; reviews and tests report; the audit counts what was learned and what fired." },
];

// Adaptive composer. Path 2 steps follow `/aidlc compose "<task>"` (see the aidlc-onboarding steering).
const COMPOSE_STEPS = [
  ["Describe", "Say the task in plain words."],
  ["Compose", "The composer proposes which stages to run and which to skip."],
  ["Approve", "You review the plan and approve, edit or reject it."],
  ["Run", "The workflow runs the approved plan, gate by gate."],
  ["Adjust", "If the requirements change, reshape the stages still to come."],
];
// Keyword sketch only: picks a starting scope for the preview. The real composer is an agent.
const SKETCH_HINTS = [
  [/\b(cve|vulnerab|security patch|exploit|security fix)/i, "security-patch"],
  [/\b(bug|fix|broken|crash|error|regression)/i, "bugfix"],
  [/\b(terraform|cdk|cloudformation|infra|infrastructure|vpc|cluster|pipeline)/i, "infra"],
  [/\b(prototype|proof of concept|poc|spike|try out|feasib)/i, "poc"],
  [/\b(refactor|clean ?up|restructure|tidy|rename)/i, "refactor"],
  [/\b(regulated|compliance|audit trail|hipaa|pci|sox|enterprise)/i, "enterprise"],
  [/\b(workshop|training|facilitat)/i, "workshop"],
  [/\b(mvp|minimum viable|first version|launch)/i, "mvp"],
  [/\b(small|quick|tiny|one[- ]line|simple)/i, "express"],
];

// Operating model scorecard. better: "lower" or "higher". auto: filled from this project when possible.
const MEASURES = [
  { id: "cycle", name: "Cycle time", what: "Request to production for a change.", unit: "days", better: "lower" },
  { id: "escape", name: "Defect escape rate", what: "Defects found after release.", unit: "defects per release", better: "lower" },
  { id: "regress", name: "Legacy regressions", what: "Breakages in existing modules per change.", unit: "per change", better: "lower" },
  { id: "review", name: "Review effort", what: "Reviewer hours per AI-generated change.", unit: "hours per change", better: "lower", auto: "review" },
  { id: "trace", name: "Traceability", what: "Share of commits linked to an approved spec.", unit: "%", better: "higher", auto: "trace" },
  { id: "sat", name: "Developer satisfaction", what: "Team survey score on the new way of working.", unit: "score out of 5", better: "higher" },
  { id: "dfreq", name: "Deployment frequency", what: "DORA: how often changes reach production.", unit: "per week", better: "higher", auto: "dora", key: "deploymentFrequencyPerWeek", group: "DORA" },
  { id: "lead", name: "Lead time for changes", what: "DORA: commit to production (median).", unit: "hours", better: "lower", auto: "dora", key: "leadTimeHoursMedian", group: "DORA" },
  { id: "cfr", name: "Change failure rate", what: "DORA: deployments that needed a hotfix, revert or rollback.", unit: "%", better: "lower", auto: "dora", key: "changeFailureRatePercent", group: "DORA" },
  { id: "mttr", name: "Time to restore service", what: "DORA: failed deployment to the fix in production (median).", unit: "hours", better: "lower", auto: "dora", key: "timeToRestoreHoursMedian", group: "DORA" },
  { id: "aishare", name: "AI share of code", what: "Committed lines written by AI (including AI lines people then edited).", unit: "%", better: "higher", auto: "ai", group: "AI" },
];
MEASURES.forEach((m) => { m.group = m.group || "PoC"; });
const SCORE_KEY = "aidlc-dashboard.operating-model.v2";

const TABS = [
  { id: "scorecard", label: "Operating model" },
  { id: "composer", label: "Adaptive composer" },
  { id: "layers", label: "Five layers" },
  { id: "flywheel", label: "The flywheel" },
  { id: "method", label: "Method" },
  { id: "machinery", label: "Machinery" },
  { id: "defaults", label: "Defaults" },
  { id: "checks", label: "Checks and tools" },
];

let data = null;
let lastFingerprint = "";
let current = TABS.some((t) => "#" + t.id === location.hash) ? location.hash.slice(1) : "scorecard";
const view = { path: "pick", pick: null, task: "", field: "greenfield", composeStep: 0, sketch: null, sketchBase: null,
  approved: false, layer: "map", wheel: 0, wheelTimer: null, step: 0, timer: null, agentFilter: "all", phase: "all", scope: null, principle: null };

// --- helpers -----------------------------------------------------------------------
function el(tag, text, className) {
  const n = document.createElement(tag);
  if (text !== undefined && text !== null) n.textContent = String(text);
  if (className) n.className = className;
  return n;
}
function h(tag, className, ...kids) {
  const n = el(tag, undefined, className);
  kids.flat().forEach((k) => n.append(k instanceof Node ? k : el("span", k)));
  return n;
}
function link(text, url) { const a = el("a", text); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; }
function short(a) { return (a || "").replace(/^aidlc-/, "").replace(/-agent$/, "").replace(/-/g, " "); }
function activeWorkflow() {
  const list = (data.workflows && data.workflows.data) || [];
  return list.find((w) => w.active) || list[0];
}
function stat(n, label, onClick) {
  const b = el(onClick ? "button" : "div", undefined, "stat" + (onClick ? " stat-button" : ""));
  if (onClick) { b.type = "button"; b.addEventListener("click", onClick); }
  b.append(el("span", n ?? "-", "num"), el("span", label, "label"));
  return b;
}
function chip(text, cls) { return el("span", text, "tag " + (cls || "")); }

function agentKinds() {
  const agents = (data.agents.data || []);
  const conductor = agents.filter((a) => a.name === "aidlc");
  const reviewers = agents.filter((a) => /reviewer|product-lead/.test(a.name || ""));
  const composer = agents.filter((a) => /composer/.test(a.name || ""));
  const experts = agents.filter((a) => !conductor.includes(a) && !reviewers.includes(a) && !composer.includes(a));
  return { conductor, reviewers, composer, experts, shipped: experts.length + reviewers.length + composer.length };
}

// --- overview strip -------------------------------------------------------------------
function renderOverview() {
  const strip = document.getElementById("overview");
  strip.replaceChildren();
  if (!data) return;
  const k = agentKinds();
  const w = activeWorkflow();
  const done = w ? (w.checklist || []).filter((c) => c.state === "done").length : 0;
  [
    [PRINCIPLES.length, "principles", "method"],
    [LOOP.length, "steps in the stage loop", "method"],
    [ENGINE_COMMANDS.length, "engine commands", "machinery"],
    [k.shipped, "agents", "defaults"],
    [(data.stages.data || []).length, "stages", "defaults"],
    [(data.scopes.data || []).length, "scopes", "defaults"],
    [(data.sensors.data || []).length, "sensors", "checks"],
    [HOSTS.length, "host tools", "checks"],
    [done, "stages done here", "machinery"],
  ].forEach(([n, label, tab]) => strip.append(stat(n, label, () => show(tab))));
}

// --- Five layers ------------------------------------------------------------------------
// What each layer holds in this project, read from the live install and workflow.
function layerEvidence(id) {
  const w = activeWorkflow();
  const files = (stage) => ((w && w.artifacts) || []).filter((a) => a.stage === stage).flatMap((a) => a.files.map((f) => a.phase + "/" + a.stage + "/" + f));
  const memory = data.memory.data || [];
  const items = [];
  if (id === "map") {
    items.push(...files("domain-design"), ...files("units-generation"), ...files("contract-design"));
    (data.knowledge.data || []).forEach((k) => items.push(".kiro/knowledge/" + k.folder + " (" + k.files.length + " files)"));
    const stages = data.stages.data || [];
    if (stages.some((s) => s.slug === "reverse-engineering")) items.push("Reverse Engineering stage: writes a code knowledge base for existing code (Brownfield only)");
    return { items, empty: "No map written yet." };
  }
  if (id === "norms") {
    memory.forEach((m) => {
      const text = m.text.replace(/<!--[\s\S]*?-->/g, ""); // comments are examples, not rules
      const rules = (text.match(/^- .+/gm) || []).length;
      items.push(m.file + ": " + rules + " rule line(s) under " + m.headings.length + " headings");
    });
    return { items, empty: "No rule files found." };
  }
  if (id === "process") {
    const scopes = data.scopes.data || [];
    items.push(scopes.length + " plans sized to the work: " + scopes.map((s) => s.name + " (" + s.execute.length + ")").join(", "));
    if (w) items.push("This workflow: plan " + w.fields.Scope + ", " + (w.checklist || []).filter((c) => c.state === "done").length + " stages done");
    items.push(...files("delivery-planning"));
    ["deployment-pipeline", "deployment-execution"].forEach((slug) => {
      const s = (data.stages.data || []).find((x) => x.slug === slug);
      if (s) items.push(s.name + (w && (w.checklist || []).find((c) => c.slug === slug && c.state === "skipped") ? " (release and rollback; not in this plan)" : " (release and rollback)"));
    });
    return { items, empty: "No process yet." };
  }
  if (id === "judgement") {
    ((w && w.artifacts) || []).forEach((a) => a.files.filter((f) => /questions|decisions|rationale/.test(f))
      .forEach((f) => items.push(a.phase + "/" + a.stage + "/" + f)));
    const reviews = (w && w.reviews) || [];
    if (reviews.length) items.push(reviews.length + " review verdicts with findings accepted, fixed or rejected at the gates");
    return { items, empty: "No decisions recorded yet." };
  }
  if (id === "checks") {
    (data.sensors.data || []).forEach((s) => items.push("Sensor " + (s.id || s.file) + (s.default_severity ? " (" + s.default_severity + ")" : "")));
    const reviews = (w && w.reviews) || [];
    const ready = reviews.filter((r) => /^READY/.test(r.verdict)).length;
    items.push(reviews.length + " independent reviews: " + ready + " READY, " + (reviews.length - ready) + " not ready");
    items.push("Verification command at every Unit: python -m unittest discover -s dashboard/tests");
    return { items, empty: "No checks found." };
  }
  return { items, empty: "" };
}

function renderLayers(panel) {
  panel.append(el("h2", "Five layers that compound on one base"));
  panel.append(el("p", "Each layer is written down once and reused by every stage after it, so agents can do the work and people check the decisions rather than redo them. Pick a layer to see what it holds in this project.", "muted"));

  const stack = el("ol", undefined, "layer-stack");
  stack.setAttribute("aria-label", "Layers, top to bottom");
  stack.append(h("li", "layer-cap", el("strong", "Agents can do the work")));
  LAYERS.forEach((l, i) => {
    const li = el("li");
    const b = el("button", undefined, "layer layer-" + l.id + (view.layer === l.id ? " selected" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", view.layer === l.id ? "true" : "false");
    const n = layerEvidence(l.id).items.length;
    b.append(el("span", String(LAYERS.length - i), "lane-num"), el("strong", l.name), el("span", l.holds, "layer-holds"),
      el("span", "Saves: " + l.saves, "layer-saves"), el("span", n + " item(s) here", "small muted"));
    b.addEventListener("click", () => { view.layer = l.id; show("layers"); });
    li.append(b);
    stack.append(li);
  });
  stack.append(h("li", "layer-base", el("strong", "One base: the AI-DLC engine, state and audit log")));
  panel.append(stack);

  const l = LAYERS.find((x) => x.id === view.layer);
  const ev = layerEvidence(l.id);
  const card = el("section", undefined, "card layer-detail layer-" + l.id);
  card.setAttribute("aria-live", "polite");
  card.append(el("h3", l.name + ": " + l.holds));
  card.append(h("p", null, el("strong", "Saves " + l.saves.toLowerCase() + ". "), l.why));
  card.append(el("h4", "In this project"));
  card.append(ev.items.length ? h("ul", "small", ev.items.map((x) => el("li", x))) : el("p", ev.empty, "muted"));
  panel.append(card);
  panel.append(el("p", "The five layers and what each saves are as you described them; the items under each are read live from this project.", "muted small"));
}

// --- Operating model scorecard ---------------------------------------------------------------
let metricsData = null;
async function loadMetrics() {
  try { const r = await (await fetch("/api/v1/metrics")).json(); metricsData = r.ok ? r.data : null; }
  catch { metricsData = null; }
}
function loadScores() {
  try { return JSON.parse(localStorage.getItem(SCORE_KEY)) || {}; } catch { return {}; }
}
function saveScores(s) { try { localStorage.setItem(SCORE_KEY, JSON.stringify(s)); } catch { /* storage off */ } }

function autoValue(kind) {
  if (!metricsData) return null;
  if (kind === "trace" && metricsData.traceability) {
    const t = metricsData.traceability;
    return t.percent == null ? null : { value: t.percent,
      note: t.counts.OK + " of " + t.applies + " requirement, story and criterion IDs covered across " + t.files.length +
        " traceability files (" + t.counts.Deferred + " deferred, " + t.counts.GAP + " gaps, " + t.counts["N/A"] + " not applicable)." };
  }
  if (kind === "review" && metricsData.reviewEffort) {
    const r = metricsData.reviewEffort;
    return r.hoursPerChange == null ? null : { value: r.hoursPerChange,
      note: r.reviewerMinutes + " reviewer-agent minutes over " + r.reviewRuns + " review runs for " + r.changesReviewed +
        " reviewed changes (" + r.verdicts.READY + " ready, " + r.verdicts["NOT-READY"] + " not ready)." };
  }
  return null;
}

function change(m, base, poc) {
  if (!Number.isFinite(base) || !Number.isFinite(poc)) return { text: "-", cls: "next" };
  const diff = poc - base;
  const pct = base !== 0 ? Math.round((diff / Math.abs(base)) * 100) : null;
  const improved = m.better === "lower" ? diff < 0 : diff > 0;
  const word = diff === 0 ? "No change" : improved ? "Better" : "Worse";
  const icon = diff === 0 ? "=" : improved ? "v" : "x";
  return { text: "[" + icon + " " + word + "] " + (diff > 0 ? "+" : "") + +diff.toFixed(2) + (pct !== null ? " (" + (pct > 0 ? "+" : "") + pct + "%)" : ""),
    cls: diff === 0 ? "next" : improved ? "pass" : "problem" };
}

// Per-project scorecard -------------------------------------------------------------------------
// Values are kept per project folder in this browser: { projects: { "<path>": { measureId: {base, poc} } }, current }
const opm = { data: {}, project: null };
function store() { try { return JSON.parse(localStorage.getItem(SCORE_KEY)) || { projects: {} }; } catch { return { projects: {} }; } }
function keep(s) { try { localStorage.setItem(SCORE_KEY, JSON.stringify(s)); } catch { /* storage off */ } }
function thisProject() { return ((data && data.install && data.install.data) || {}).project || ""; }

async function loadProject(path) {
  try {
    const r = await (await fetch("/api/v1/opmodel?path=" + encodeURIComponent(path))).json();
    opm.data[path] = r.ok ? r.data : { error: r.error };
  } catch { opm.data[path] = { error: { message: "The dashboard server isn't answering." } }; }
}

function projectAuto(m, path) {
  const d = opm.data[path];
  if (m.auto === "dora") {
    const v = d && d.dora && d.dora.found ? d.dora[m.key] : null;
    return v == null ? null : { value: v, note: "From git: " + d.dora.deployments + " tag deployments in " + d.dora.windowDays + " days (" + d.dora.computedAt + ")." };
  }
  if (m.auto === "ai") {
    const a = d && d.aiShare;
    return a && a.found && a.aiSharePercent != null ? { value: a.aiSharePercent,
      note: "From the coding metrics collector: " + a.commits + " commits, " + a.aiLines + " AI, " + a.mixedLines + " mixed, " + a.humanLines + " human lines." } : null;
  }
  if (path === thisProject()) return autoValue(m.auto);
  return null;
}

// Improvement in % (positive = better), for the chart.
function improvement(m, v) {
  if (!v || !Number.isFinite(v.base) || !Number.isFinite(v.poc) || v.base === 0) return null;
  const pct = ((v.poc - v.base) / Math.abs(v.base)) * 100;
  return m.better === "lower" ? -pct : pct;
}

function svg(tag, attrs, text) {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
  if (text != null) n.textContent = String(text);
  return n;
}

function improvementChart(values) {
  const rows = MEASURES.map((m) => ({ m, imp: improvement(m, values[m.id]) })).filter((r) => r.imp != null);
  if (!rows.length) return el("p", "Fill in both Baseline and PoC for at least one measure to see the chart.", "muted small");
  const W = 640, rowH = 28, left = 190, mid = left + (W - left) / 2, half = (W - left) / 2 - 50;
  const max = Math.max(10, ...rows.map((r) => Math.abs(r.imp)));
  const s = svg("svg", { viewBox: `0 0 ${W} ${rows.length * rowH + 30}`, class: "opm-chart", role: "img",
    "aria-label": "Improvement from Baseline to PoC: " + rows.map((r) => r.m.name + " " + Math.round(r.imp) + "%").join(", ") });
  s.append(svg("line", { x1: mid, x2: mid, y1: 0, y2: rows.length * rowH, class: "axis" }));
  rows.forEach((r, i) => {
    const y = i * rowH + 6, w = (Math.abs(r.imp) / max) * half;
    s.append(svg("text", { x: left - 8, y: y + 13, "text-anchor": "end", class: "lbl" }, r.m.name));
    s.append(svg("rect", { x: r.imp >= 0 ? mid : mid - w, y, width: Math.max(w, 1), height: 16, class: r.imp >= 0 ? "good" : "bad" }));
    s.append(svg("text", { x: r.imp >= 0 ? mid + w + 4 : mid - w - 4, y: y + 13, "text-anchor": r.imp >= 0 ? "start" : "end", class: "val" },
      (r.imp >= 0 ? "+" : "") + Math.round(r.imp) + "% " + (r.imp >= 0 ? "better" : "worse")));
  });
  s.append(svg("text", { x: mid, y: rows.length * rowH + 22, "text-anchor": "middle", class: "lbl" }, "worse  <  0  >  better"));
  return s;
}

function compareChart(st) {
  const names = Object.keys(st.projects);
  if (names.length < 2) return el("p", "Add a second project to compare projects.", "muted small");
  const t = el("table", undefined, "data");
  t.append(h("thead", null, h("tr", null, [el("th", "Measure"), ...names.map((p) => el("th", p.split(/[\\/]/).pop()))])));
  const body = el("tbody");
  MEASURES.forEach((m) => {
    const cells = names.map((p) => { const imp = improvement(m, st.projects[p][m.id]); return imp == null ? "-" : (imp >= 0 ? "+" : "") + Math.round(imp) + "%"; });
    if (cells.every((c) => c === "-")) return;
    body.append(h("tr", null, el("td", m.name), ...cells.map((c) => el("td", c, "mark " + (c === "-" ? "next" : c.startsWith("+") ? "pass" : "problem")))));
  });
  t.append(body);
  return t;
}

function renderScorecard(panel) {
  const st = store();
  const here = thisProject();
  if (here && !st.projects[here]) st.projects[here] = {};
  opm.project = opm.project || st.current || here;
  if (opm.project && !st.projects[opm.project]) st.projects[opm.project] = {};
  keep(st);
  const path = opm.project;

  panel.append(el("h2", "AI-DLC operating model: Baseline vs PoC, per project"));
  panel.append(el("p", "Pick a project folder, record each measure before the PoC (baseline) and during it, and compare. DORA figures come from git through metrics-tools\\dora.py; AI share of code comes from the Kiro coding metrics collector. Values are kept in this browser only.", "muted"));

  // project picker
  const bar = el("div", undefined, "row opm-bar");
  const sel = el("select"); sel.id = "opm-project";
  Object.keys(st.projects).forEach((p) => sel.append(new Option(p, p)));
  sel.value = path;
  sel.addEventListener("change", async () => { opm.project = sel.value; const s = store(); s.current = sel.value; keep(s); await loadProject(sel.value); show("scorecard"); });
  const lab = el("label", "Project", "inline"); lab.htmlFor = "opm-project";
  const add = el("input"); add.id = "opm-add"; add.placeholder = "C:\\Projects\\another-app"; add.className = "score-input wide";
  add.setAttribute("aria-label", "Add a project folder");
  const addBtn = el("button", "Add project", "secondary"); addBtn.type = "button";
  addBtn.addEventListener("click", async () => {
    const p = add.value.trim().replace(/[\\/]+$/, "");
    if (!p) return;
    await loadProject(p);
    if (opm.data[p] && opm.data[p].error) { msg.textContent = opm.data[p].error.message + " " + (opm.data[p].error.fix || ""); msg.className = "note problem"; return; }
    const s = store(); s.projects[p] = s.projects[p] || {}; s.current = p; keep(s); opm.project = p; show("scorecard");
  });
  const remove = el("button", "Remove project", "secondary"); remove.type = "button";
  remove.disabled = path === here;
  remove.addEventListener("click", () => { if (!confirm("Remove " + path + " and its values from this page?")) return; const s = store(); delete s.projects[path]; s.current = here; keep(s); opm.project = here; show("scorecard"); });
  const msg = el("p", "", "note"); msg.setAttribute("aria-live", "polite");
  bar.append(lab, sel, add, addBtn, remove);
  panel.append(bar, msg);

  const d = opm.data[path];
  if (!d) { loadProject(path).then(() => { if (current === "scorecard") show("scorecard"); }); }
  else {
    const src = el("p", undefined, "small");
    src.append(el("span", d.dora && d.dora.found ? "[v] DORA results found (" + d.dora.computedAt + "). " : "[!] No DORA results yet for this folder. ", d.dora && d.dora.found ? "mark pass" : "mark warning"));
    src.append(el("span", d.aiShare && d.aiShare.found ? "[v] Collector data for " + d.aiShare.repo + "." : "[!] No collector data for this folder yet.", d.aiShare && d.aiShare.found ? "mark pass" : "mark warning"));
    panel.append(src);
    if (!(d.dora && d.dora.found)) panel.append(h("p", "small", "To compute DORA metrics, run in a terminal: ", el("code", "python " + (here || ".") + "\\metrics-tools\\dora.py --repo \"" + path + "\" --days 90")));
  }

  // table
  const values = st.projects[path] || {};
  const t = el("table", undefined, "data scorecard");
  t.append(h("thead", null, h("tr", null, ["Measure", "Baseline", "PoC", "Change", "Better when"].map((x) => el("th", x)))));
  const body = el("tbody");
  let lastGroup = null;
  MEASURES.forEach((m) => {
    if (m.group !== lastGroup) {
      lastGroup = m.group;
      const g = el("tr", undefined, "group-row");
      g.append(Object.assign(el("th", { PoC: "PoC measures", DORA: "DORA metrics (from git)", AI: "AI contribution (from the collector)" }[m.group]), { colSpan: 5 }));
      body.append(g);
    }
    const v = values[m.id] || {};
    const auto = projectAuto(m, path);
    const name = h("td", null, el("strong", m.name), el("p", m.what, "muted small"), el("p", "Unit: " + m.unit, "small"));
    if (auto) name.append(el("p", "From this project: " + auto.value + " " + m.unit + ". " + auto.note, "small accent-text"));
    const tr = el("tr");
    tr.append(name);
    const chg = el("span");
    const paint = () => { const c = change(m, (store().projects[path] || {})[m.id]?.base, (store().projects[path] || {})[m.id]?.poc); chg.textContent = c.text; chg.className = "mark " + c.cls; };
    ["base", "poc"].forEach((key) => {
      const td = el("td");
      const inp = el("input"); inp.type = "number"; inp.step = "any"; inp.className = "score-input"; inp.id = "opm-" + m.id + "-" + key;
      inp.value = v[key] ?? "";
      inp.setAttribute("aria-label", m.name + " " + (key === "base" ? "baseline" : "PoC") + " (" + m.unit + ")");
      inp.addEventListener("input", () => {
        const s = store(); s.projects[path] = s.projects[path] || {};
        s.projects[path][m.id] = { ...(s.projects[path][m.id] || {}), [key]: inp.value === "" ? null : Number(inp.value) };
        keep(s); paint(); redrawCharts();
      });
      td.append(inp);
      if (auto) {
        const b = el("button", key === "base" ? "Use as baseline" : "Use as PoC", "secondary small"); b.type = "button";
        b.addEventListener("click", () => { inp.value = auto.value; inp.dispatchEvent(new Event("input")); });
        td.append(b);
      }
      tr.append(td);
    });
    paint();
    tr.append(h("td", null, chg), el("td", m.better === "lower" ? "Lower" : "Higher"));
    body.append(tr);
  });
  t.append(body);
  panel.append(t);

  // charts
  const chartBox = el("div");
  const compareBox = el("div");
  function redrawCharts() {
    const s = store();
    chartBox.replaceChildren(el("h3", "Improvement for " + path.split(/[\\/]/).pop()), improvementChart(s.projects[path] || {}));
    compareBox.replaceChildren(el("h3", "Compare projects (improvement, Baseline to PoC)"), compareChart(s));
  }
  redrawCharts();
  panel.append(chartBox, compareBox);

  const row = el("div", undefined, "row");
  const copy = el("button", "Copy as Markdown", "primary"); copy.type = "button";
  copy.addEventListener("click", async () => {
    const s = store().projects[path] || {};
    const lines = ["Project: " + path, "", "| Measure | Baseline | PoC | Change |", "|---|---|---|---|",
      ...MEASURES.map((m) => { const x = s[m.id] || {}; return "| " + m.name + " (" + m.unit + ") | " + (x.base ?? "") + " | " + (x.poc ?? "") + " | " + change(m, x.base, x.poc).text + " |"; })];
    try { await navigator.clipboard.writeText(lines.join("\n")); copy.textContent = "Copied"; } catch { copy.textContent = "Couldn't copy"; }
    setTimeout(() => { copy.textContent = "Copy as Markdown"; }, 2000);
  });
  const clear = el("button", "Clear this project's values", "secondary"); clear.type = "button";
  clear.addEventListener("click", () => { if (confirm("Clear every value for " + path + "?")) { const s = store(); s.projects[path] = {}; keep(s); show("scorecard"); } });
  row.append(copy, clear);
  panel.append(row);
}

function renderScorecardSingle(panel) {
  const scores = loadScores();
  panel.append(el("h2", "The operating model of AI-DLC: Baseline vs PoC"));
  panel.append(el("p", "Record each measure before the PoC (baseline, same team and codebase) and during it. Type the values; the change and whether it improved update as you type. Values are kept in this browser only.", "muted"));

  const t = el("table", undefined, "data scorecard");
  t.append(h("thead", null, h("tr", null, ["Measure", "Baseline", "PoC", "Change", "Better when"].map((x) => el("th", x)))));
  const body = el("tbody");
  let better = 0, worse = 0, filled = 0;
  MEASURES.forEach((m) => {
    const s = scores[m.id] || {};
    const auto = m.auto ? autoValue(m.auto) : null;
    const tr = el("tr");
    const name = h("td", null, el("strong", m.name), el("p", m.what, "muted small"), el("p", "Unit: " + m.unit, "small"));
    if (auto) name.append(el("p", "From this project: " + auto.value + " " + m.unit + ". " + auto.note, "small mark accent-text"));
    if (m.id === "trace") name.append(el("p", "Proxy: there is no git here, so this counts IDs linked to approved specs, not commits.", "small muted"));
    if (m.id === "review") name.append(el("p", "Proxy: time AI reviewer agents spent; add human review time yourself.", "small muted"));
    tr.append(name);

    const cell = (key, label) => {
      const td = el("td");
      const inp = el("input");
      inp.type = "number"; inp.step = "any"; inp.id = "score-" + m.id + "-" + key; inp.className = "score-input";
      inp.value = s[key] ?? "";
      inp.setAttribute("aria-label", m.name + " " + label + " (" + m.unit + ")");
      inp.addEventListener("input", () => {
        const all = loadScores();
        all[m.id] = { ...(all[m.id] || {}), [key]: inp.value === "" ? null : Number(inp.value) };
        saveScores(all);
        const c = change(m, all[m.id].base, all[m.id].poc);
        chg.textContent = c.text; chg.className = "mark " + c.cls;
        summary();
      });
      td.append(inp);
      if (key === "poc" && auto) {
        const b = el("button", "Use project value", "secondary small"); b.type = "button";
        b.addEventListener("click", () => { inp.value = auto.value; inp.dispatchEvent(new Event("input")); });
        td.append(b);
      }
      return td;
    };
    tr.append(cell("base", "baseline"), cell("poc", "PoC"));
    const c = change(m, s.base, s.poc);
    const chg = el("span", c.text, "mark " + c.cls);
    tr.append(h("td", null, chg), el("td", m.better === "lower" ? "Lower" : "Higher"));
    body.append(tr);
  });
  t.append(body);
  panel.append(t);

  const sum = el("p", "", "now-banner");
  sum.setAttribute("aria-live", "polite");
  function summary() {
    const all = loadScores();
    better = worse = filled = 0;
    MEASURES.forEach((m) => {
      const v = all[m.id] || {};
      if (!Number.isFinite(v.base) || !Number.isFinite(v.poc)) return;
      filled++;
      const d = v.poc - v.base;
      if ((m.better === "lower" && d < 0) || (m.better === "higher" && d > 0)) better++;
      else if (d !== 0) worse++;
    });
    sum.textContent = filled + " of " + MEASURES.length + " measures have both values: " + better + " better, " + worse + " worse, " + (filled - better - worse) + " unchanged.";
  }
  summary();
  panel.append(sum);

  const row = el("div", undefined, "row");
  const copy = el("button", "Copy as Markdown", "primary"); copy.type = "button";
  copy.addEventListener("click", async () => {
    const all = loadScores();
    const lines = ["| Measure | Baseline | PoC | Change |", "|---|---|---|---|",
      ...MEASURES.map((m) => { const v = all[m.id] || {}; return "| " + m.name + " (" + m.unit + ") | " + (v.base ?? "") + " | " + (v.poc ?? "") + " | " + change(m, v.base, v.poc).text + " |"; })];
    try { await navigator.clipboard.writeText(lines.join("\n")); copy.textContent = "Copied"; } catch { copy.textContent = "Couldn't copy"; }
    setTimeout(() => { copy.textContent = "Copy as Markdown"; }, 2000);
  });
  const clear = el("button", "Clear all values", "secondary"); clear.type = "button";
  clear.addEventListener("click", () => { if (confirm("Clear every Baseline and PoC value on this page?")) { saveScores({}); show("scorecard"); } });
  row.append(copy, clear);
  panel.append(row);
  if (!metricsData) panel.append(el("p", "Couldn't read this project's AI-DLC records, so nothing is filled automatically.", "note warning"));
  else panel.append(el("p", "Project values come from workflow " + metricsData.workflow + ": its traceability.json files and its audit log.", "muted small"));
}

// --- Adaptive composer --------------------------------------------------------------------
const SETUP_SLUGS = ["workspace-scaffold", "workspace-detection", "state-init"];

function quote(text) {
  const t = (text || "").split(/\s+/).filter(Boolean).join(" ").slice(0, 500).trimEnd();
  return '"' + t.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}
function scopeStages(name, field) {
  const s = (data.scopes.data || []).find((x) => x.name === name);
  if (!s) return new Set();
  return new Set(s.execute.filter((slug) => !SETUP_SLUGS.includes(slug) && !(field === "greenfield" && slug === "reverse-engineering")));
}
function sketchScope(task) {
  const hit = SKETCH_HINTS.find(([re]) => re.test(task || ""));
  return hit ? hit[1] : "feature";
}

// A stage grid by phase; with onToggle the cells can be switched between Run and Skip.
function stageGrid(runs, onToggle, base) {
  const stages = (data.stages.data || []).filter((s) => !SETUP_SLUGS.includes(s.slug));
  const phases = [...new Set(stages.map((s) => s.phase))];
  const grid = el("div", undefined, "plan-grid");
  phases.forEach((p) => {
    const col = el("div", undefined, "plan-phase");
    const list = stages.filter((s) => s.phase === p);
    col.append(el("h4", p + " (" + list.filter((s) => runs.has(s.slug)).length + "/" + list.length + ")"));
    list.forEach((s) => {
      const on = runs.has(s.slug);
      const changed = base && base.has(s.slug) !== on;
      const cell = el(onToggle ? "button" : "div", undefined, "plan-cell " + (on ? "run" : "skip") + (changed ? " changed" : ""));
      if (onToggle) {
        cell.type = "button";
        cell.setAttribute("aria-pressed", on ? "true" : "false");
        cell.addEventListener("click", () => onToggle(s.slug));
      }
      cell.append(el("span", s.name), el("span", on ? "Run" : "Skip", "small"));
      if (changed) cell.append(el("span", "changed", "small mark warning"));
      col.append(cell);
    });
    grid.append(col);
  });
  return grid;
}

function fieldPicker(id, onChange) {
  const wrap = el("div", undefined, "row");
  const s = el("select"); s.id = id;
  s.append(new Option("Greenfield (new project)", "greenfield"), new Option("Brownfield (existing code)", "brownfield"));
  s.value = view.field;
  s.addEventListener("change", () => { view.field = s.value; onChange(); });
  const l = el("label", "Project", "inline"); l.htmlFor = id;
  wrap.append(l, s);
  return wrap;
}

function commandBox(cmd, note) {
  const box = el("div", undefined, "card cmd-box");
  box.append(el("pre", cmd, "preview"));
  box.append(h("div", "row", copyButtonLocal(cmd, "Copy command")));
  if (note) box.append(el("p", note, "muted small"));
  return box;
}
function copyButtonLocal(text, label) {
  const b = el("button", label, "secondary"); b.type = "button";
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Select and copy the text"; }
    setTimeout(() => { b.textContent = label; }, 2000);
  });
  return b;
}

function renderComposer(panel) {
  panel.append(el("h2", "Adaptive composer: two ways to plan the work"));
  const composer = (data.agents.data || []).find((a) => /composer/.test(a.name || ""));
  if (composer) panel.append(el("p", composer.description, "muted small"));
  const rule = el("p", undefined, "now-banner boundary-rule");
  rule.setAttribute("role", "note");
  rule.append(el("strong", "Any change to the workflow's boundaries stays human-approved. "),
    "Picking a profile, a composed plan, and every later reshape of which stages run all stop at your approval before anything runs.");
  panel.append(rule);

  const seg = el("div", undefined, "seg");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", "Path");
  [["pick", "Path 1: Pick a scope"], ["adapt", "Path 2: Adapt to the task"]].forEach(([id, label]) => {
    const b = el("button", label, "secondary"); b.type = "button";
    b.setAttribute("aria-pressed", view.path === id ? "true" : "false");
    b.addEventListener("click", () => { view.path = id; show("composer"); });
    seg.append(b);
  });
  panel.append(seg);
  if (view.path === "pick") renderPick(panel); else renderAdapt(panel);
}

function renderPick(panel) {
  const scopes = data.scopes.data || [];
  const w = activeWorkflow();
  view.pick = view.pick || (w && w.fields.Scope) || "feature";
  panel.append(el("p", "Choose a ready-made profile for common work: Classic, Express, or a focused one for features, bug fixes, infrastructure, security, proofs of concept and enterprise delivery.", "muted"));
  panel.append(fieldPicker("pick-field", () => show("composer")));
  const tiles = el("div", undefined, "scope-list");
  tiles.setAttribute("role", "radiogroup");
  tiles.setAttribute("aria-label", "Profiles");
  scopes.forEach((s) => {
    const n = scopeStages(s.name, view.field).size;
    const b = el("button", undefined, "scope-tile" + (view.pick === s.name ? " selected" : "")); b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", view.pick === s.name ? "true" : "false");
    b.append(el("strong", s.name), el("span", n + " stages", "muted small"));
    if (w && w.fields.Scope === s.name) b.append(chip("This workflow", "accent"));
    b.addEventListener("click", () => { view.pick = s.name; show("composer"); });
    tiles.append(b);
  });
  panel.append(tiles);
  const sel = scopes.find((s) => s.name === view.pick);
  if (!sel) return;
  const runs = scopeStages(sel.name, view.field);
  panel.append(h("div", "card scope-detail", el("h3", sel.name + ": " + runs.size + " stages after setup"), el("p", sel.description, "muted")));
  panel.append(stageGrid(runs));
  panel.append(el("h3", "Start it"));
  const task = el("input"); task.id = "pick-task"; task.placeholder = "What do you want to build?"; task.value = view.task;
  const tl = el("label", "What do you want to build?"); tl.htmlFor = "pick-task";
  panel.append(tl, task);
  const box = el("div");
  const draw = () => { box.replaceChildren(commandBox("/aidlc --scope " + sel.name + (view.task.trim() ? " " + quote(view.task) : ""),
    "Paste into the Kiro chat with the aidlc agent. Each stage still stops at its approval gate.")); };
  task.addEventListener("input", () => { view.task = task.value; draw(); });
  draw();
  panel.append(box);
}

function renderAdapt(panel) {
  const steps = el("ol", undefined, "loop compose-steps");
  COMPOSE_STEPS.forEach(([name], i) => {
    const li = el("li");
    const b = el("button", undefined, "loop-step" + (i === view.composeStep ? " active" : "")); b.type = "button";
    b.setAttribute("aria-current", i === view.composeStep ? "step" : "false");
    b.append(el("span", String(i + 1), "lane-num"), el("strong", name));
    b.addEventListener("click", () => { view.composeStep = i; show("composer"); });
    li.append(b); steps.append(li);
  });
  panel.append(steps);
  const [stepName, stepText] = COMPOSE_STEPS[view.composeStep];
  const card = el("section", undefined, "card loop-detail");
  card.setAttribute("aria-live", "polite");
  card.append(el("h3", (view.composeStep + 1) + ". " + stepName), el("p", stepText));
  panel.append(card);

  const goTo = (i) => { view.composeStep = i; show("composer"); };
  const nav = (label, i, primary) => { const b = el("button", label, primary ? "primary" : "secondary"); b.type = "button"; b.addEventListener("click", () => goTo(i)); return b; };

  if (view.composeStep === 0) {
    const ta = el("textarea"); ta.id = "compose-task"; ta.rows = 3; ta.value = view.task;
    ta.placeholder = "For example: fix the crash when the folder path has spaces";
    const l = el("label", "Describe the task in plain words"); l.htmlFor = "compose-task";
    ta.addEventListener("input", () => { view.task = ta.value; });
    card.append(l, ta, fieldPicker("compose-field", () => {}), h("div", "row", nav("Compose", 1, true)));
  }

  if (view.composeStep === 1) {
    if (!view.task.trim()) { card.append(el("p", "Describe the task first.", "note warning"), nav("Back to Describe", 0)); return; }
    card.append(el("p", "Run this in the Kiro chat with the aidlc agent. The composer reads your task, estimates how uncertain and risky it is, and proposes which stages to run or skip:", "small"));
    card.append(commandBox("/aidlc compose " + quote(view.task), "The page cannot run the composer: it is an AI agent, and the dashboard doesn't run aidlc commands."));
    const base = sketchScope(view.task);
    if (!view.sketch || view.sketchBase !== base + view.field) { view.sketch = scopeStages(base, view.field); view.sketchBase = base + view.field; view.approved = false; }
    card.append(el("h4", "A rough sketch, while you wait"));
    card.append(el("p", "A keyword guess on this page, starting from the " + base + " profile. It is not the composer's proposal; use it to think about what you'd expect.", "note warning small"));
    card.append(stageGrid(view.sketch, null, null));
    card.append(h("div", "row", nav("Back", 0), nav("Review the plan", 2, true)));
  }

  if (view.composeStep === 2) {
    if (!view.sketch) { card.append(nav("Back to Compose", 1)); return; }
    card.append(el("p", "In the chat the composer's proposal stops at a gate with Approve, Edit or Reject. Nothing runs until you approve: the boundaries of the workflow are yours to set. Here you can try the same on the sketch: click a stage to switch it between Run and Skip.", "small"));
    const base = scopeStages(sketchScope(view.task), view.field);
    card.append(stageGrid(view.sketch, (slug) => { view.sketch.has(slug) ? view.sketch.delete(slug) : view.sketch.add(slug); view.approved = false; show("composer"); }, base));
    const approve = el("button", view.approved ? "Approved" : "Approve sketch", "primary"); approve.type = "button";
    approve.addEventListener("click", () => { view.approved = true; goTo(3); });
    const reset = el("button", "Reset to the profile", "secondary"); reset.type = "button";
    reset.addEventListener("click", () => { view.sketch = new Set(base); view.approved = false; show("composer"); });
    card.append(h("div", "row", nav("Back", 1), approve, reset));
  }

  if (view.composeStep === 3) {
    const w = activeWorkflow();
    card.append(el("p", "After you approve in the chat, the plan is saved as a scope and the workflow runs it stage by stage, each with its own approval gate.", "small"));
    if (view.sketch) card.append(el("p", "Your sketch: " + view.sketch.size + " stages" + (view.approved ? ", approved here" : ", not approved yet") + ".", "small"));
    if (w) card.append(el("p", "Running now in this project: " + w.id + ", plan " + w.fields.Scope + ", " +
      (w.checklist || []).filter((c) => c.state === "done").length + " stages done. See it live on the Core workflow page.", "small"));
    card.append(h("div", "row", nav("Back", 2), nav("Adjust", 4, true)));
  }

  if (view.composeStep === 4) {
    card.append(el("p", "When the requirements change mid-workflow, ask the composer to reshape only the stages still to come. Finished stages stay as they are, and the new proposal stops at the same approve, edit or reject gate.", "small"));
    card.append(el("p", "A reshape changes the workflow's boundaries, so it never takes effect until you approve it.", "note warning small"));
    const ta = el("textarea"); ta.id = "adjust-text"; ta.rows = 2; ta.placeholder = "What changed? For example: we now also need a deploy pipeline";
    const l = el("label", "What changed?"); l.htmlFor = "adjust-text";
    const box = el("div");
    const draw = () => box.replaceChildren(commandBox("/aidlc compose " + quote(ta.value || view.task), "Run mid-workflow to re-shape the pending stages."));
    ta.addEventListener("input", draw);
    draw();
    card.append(l, ta, box, h("div", "row", nav("Back", 3), nav("Start over", 0)));
  }
}

// --- The flywheel -----------------------------------------------------------------------
function flywheelEvidence(id) {
  const w = activeWorkflow();
  const memory = data.memory.data || [];
  const learned = memory.flatMap((m) => (m.text.replace(/<!--[\s\S]*?-->/g, "").match(/^- .*\(learned \d{4}-\d{2}-\d{2}\).*$/gm) || [])
    .map((line) => m.file + ": " + line.replace(/<!--.*?-->/g, "").replace(/^- /, "").trim()));
  const reviews = (w && w.reviews) || [];
  const notReady = reviews.filter((r) => !/^READY/.test(r.verdict));
  const diaries = ((w && w.artifacts) || []).filter((a) => a.files.includes("memory.md"));
  const sensors = data.sensors.data || [];
  const stages = data.stages.data || [];
  if (id === "catch") return [
    notReady.length + " review(s) came back not ready, each a catch before the gate",
    "Gates in this workflow: " + (w ? (w.checklist || []).filter((c) => c.state === "done").length + " stages approved" : "none yet"),
  ];
  if (id === "record") return [
    diaries.length + " stage diaries (memory.md) in this workflow",
    "Every gate, answer and review is in the audit log under " + (w ? w.id : "the intent") + "/audit",
  ];
  if (id === "promote") return learned.length
    ? learned.map((x) => "Kept: " + x)
    : ["Nothing promoted yet in this project: no lines marked (learned <date>) in the memory files"];
  if (id === "release") return memory.map((m) => m.file).map((f) => "Loaded into every stage: " + f);
  if (id === "measure") return sensors.map((s) => {
    const sid = s.id || s.file.replace(/^aidlc-/, "").replace(/\.md$/, "");
    return "Sensor " + sid + ": bound to " + stages.filter((st) => (st.sensors || []).includes(sid)).length + " stages";
  });
  return [];
}

function stopWheel() { clearInterval(view.wheelTimer); view.wheelTimer = null; }

function renderFlywheel(panel) {
  panel.append(el("h2", "The flywheel: one human catch, one more machine check"));
  panel.append(el("p", "Each time a person catches a mistake, it is recorded, promoted to a rule or check, released to every later stage, and measured by the machine from then on. The next time, the machine catches it.", "muted"));

  const bar = el("div", undefined, "row");
  const play = el("button", view.wheelTimer ? "Pause" : "Spin", "primary"); play.type = "button";
  play.addEventListener("click", () => {
    if (view.wheelTimer) stopWheel();
    else view.wheelTimer = setInterval(() => { view.wheel = (view.wheel + 1) % FLYWHEEL.length; show("flywheel"); }, 1500);
    show("flywheel");
  });
  const next = el("button", "Next step", "secondary"); next.type = "button";
  next.addEventListener("click", () => { stopWheel(); view.wheel = (view.wheel + 1) % FLYWHEEL.length; show("flywheel"); });
  bar.append(play, next);
  panel.append(bar);

  const wrap = el("div", undefined, "wheel-wrap");
  const wheel = el("ol", undefined, "wheel");
  wheel.setAttribute("aria-label", "Flywheel steps");
  FLYWHEEL.forEach((s, i) => {
    const li = el("li");
    li.style.setProperty("--i", String(i));
    li.style.setProperty("--n", String(FLYWHEEL.length));
    const b = el("button", undefined, "wheel-step" + (i === view.wheel ? " active" : "")); b.type = "button";
    b.setAttribute("aria-current", i === view.wheel ? "step" : "false");
    b.append(el("span", String(i + 1), "lane-num"), el("strong", s.name), el("span", s.who, "small muted"));
    b.addEventListener("click", () => { stopWheel(); view.wheel = i; show("flywheel"); });
    li.append(b);
    wheel.append(li);
  });
  wrap.append(wheel, h("div", "wheel-hub", el("strong", "1 catch"), el("span", "= 1 more check", "small")));
  panel.append(wrap);

  const s = FLYWHEEL[view.wheel];
  const card = el("section", undefined, "card loop-detail");
  card.setAttribute("aria-live", "polite");
  card.append(el("h3", (view.wheel + 1) + ". " + s.name + " (" + s.who + ")"), el("p", s.what));
  card.append(h("p", "small", el("strong", "In AI-DLC: "), s.aidlc));
  if (s.cmd) card.append(h("p", "small", "Command: ", el("code", s.cmd)));
  card.append(el("h4", "In this project"));
  card.append(h("ul", "small", flywheelEvidence(s.id).map((x) => el("li", x))));
  panel.append(card);
  panel.append(el("p", "The step names are yours; how each maps to AI-DLC follows the installed learnings protocol. The items under each are read live from this project.", "muted small"));
}

// --- Method ---------------------------------------------------------------------------
function renderMethod(panel) {
  panel.append(el("h2", "9 principles"));
  const src = el("p", "From this install's ", "muted small");
  src.append(el("code", PRINCIPLES_FILE), ": one design principle, seven core principles and the self-learning rule.");
  panel.append(src);
  const grid = el("div", undefined, "principle-grid");
  PRINCIPLES.forEach(([title, text], i) => {
    const b = el("button", undefined, "card principle" + (view.principle === i ? " open" : ""));
    b.type = "button";
    b.setAttribute("aria-expanded", view.principle === i ? "true" : "false");
    b.append(h("span", "principle-head", el("span", String(i + 1), "lane-num"), el("strong", title)));
    if (view.principle === i) b.append(el("p", text));
    b.addEventListener("click", () => { view.principle = view.principle === i ? null : i; show("method"); });
    grid.append(b);
  });
  panel.append(grid);

  panel.append(el("h2", "The seven-step stage loop"));
  panel.append(el("p", "Every gated stage runs this loop. This is the page's reading of the installed stage protocol; questions and review are skipped when a stage has none.", "muted small"));
  const bar = el("div", undefined, "row");
  const play = el("button", view.timer ? "Pause" : "Play", "primary");
  play.type = "button";
  play.addEventListener("click", () => {
    if (view.timer) { clearInterval(view.timer); view.timer = null; }
    else view.timer = setInterval(() => { view.step = (view.step + 1) % LOOP.length; show("method"); }, 1400);
    show("method");
  });
  const prev = el("button", "Previous", "secondary"); prev.type = "button";
  prev.addEventListener("click", () => { view.step = (view.step + LOOP.length - 1) % LOOP.length; show("method"); });
  const next = el("button", "Next", "secondary"); next.type = "button";
  next.addEventListener("click", () => { view.step = (view.step + 1) % LOOP.length; show("method"); });
  bar.append(play, prev, next);
  panel.append(bar);

  const ol = el("ol", undefined, "loop");
  LOOP.forEach(([name], i) => {
    const li = el("li");
    const b = el("button", undefined, "loop-step" + (i === view.step ? " active" : ""));
    b.type = "button";
    b.setAttribute("aria-current", i === view.step ? "step" : "false");
    b.append(el("span", String(i + 1), "lane-num"), el("strong", name));
    b.addEventListener("click", () => { view.step = i; show("method"); });
    li.append(b);
    ol.append(li);
  });
  panel.append(ol);
  const [name, text, cmd] = LOOP[view.step];
  const card = el("div", undefined, "card loop-detail");
  card.setAttribute("aria-live", "polite");
  card.append(el("h3", (view.step + 1) + ". " + name), el("p", text), h("p", "small", "Command: ", el("code", cmd)));
  panel.append(card);
}

// --- Machinery ------------------------------------------------------------------------
function renderMachinery(panel) {
  const w = activeWorkflow();
  const act = (data.activity && data.activity.data) || { calls: [] };

  panel.append(el("h2", "Deterministic engine"));
  panel.append(el("p", "The engine reads the workflow state and the compiled stage graph, decides what runs next and emits one typed directive. The agent carries it out; routing never lives in the chat.", "muted"));
  const t = el("table", undefined, "data");
  t.append(h("thead", null, h("tr", null, el("th", "Command"), el("th", "What it does"))));
  t.append(h("tbody", null, ENGINE_COMMANDS.map(([c, d]) => h("tr", null, h("td", null, el("code", "aidlc engine orchestrate " + c)), el("td", d)))));
  panel.append(t);

  panel.append(el("h2", "Gates"));
  if (!w) panel.append(el("p", "No workflow yet.", "muted"));
  else {
    const list = (w.checklist || []).filter((c) => c.plan === "EXECUTE" && !["workspace-scaffold", "workspace-detection", "state-init"].includes(c.slug));
    const done = list.filter((c) => c.state === "done").length;
    panel.append(el("p", done + " of " + list.length + " gated stages approved in " + w.id + ". Setup steps run without a gate.", "small"));
    const ol = el("ol", undefined, "gate-strip");
    list.forEach((c) => {
      const s = (data.stages.data || []).find((x) => x.slug === c.slug) || { name: c.slug };
      const li = el("li", undefined, "gate g-" + c.state);
      li.title = s.name + ": " + c.state;
      li.append(el("span", s.name), el("span", { done: "Approved", current: "Open", next: "Coming", skipped: "Skipped" }[c.state] || c.state, "small"));
      ol.append(li);
    });
    panel.append(ol);
  }

  panel.append(el("h2", "Audit"));
  panel.append(el("p", "Every step is written to an append-only audit log under the intent's record before the state changes, so the workflow can be replayed and checked.", "muted"));
  const reviews = w ? w.reviews.length : 0;
  const grid = el("div", undefined, "stat-grid");
  grid.append(stat(act.calls.length, "agent calls recorded"), stat(reviews, "reviewer verdicts"),
    stat(w ? (w.artifacts || []).length : 0, "stage folders written"), stat((data.sessions.data || {}).count, "sessions"));
  panel.append(grid);
  const recent = act.calls.slice(-6).reverse();
  if (recent.length) {
    panel.append(el("h3", "Latest entries"));
    panel.append(h("ol", "timeline", recent.map((c) => h("li", "role-" + c.role,
      el("time", c.time.replace("T", " ").replace("Z", " UTC")), el("p", short(c.agent) + " " + c.what + " in " + c.stage)))));
  }
}

// --- Defaults -------------------------------------------------------------------------
function renderDefaults(panel) {
  const k = agentKinds();
  panel.append(el("h2", k.shipped + " agents"));
  panel.append(el("p", k.experts.length + " domain experts, " + k.reviewers.length + " reviewers and " + k.composer.length +
    " composer, plus the AI-DLC conductor (" + k.conductor.length + ") that drives the workflow.", "muted"));
  const filter = el("div", undefined, "seg");
  [["all", "All"], ["experts", "Domain experts"], ["reviewers", "Reviewers"], ["composer", "Composer"], ["conductor", "Conductor"]].forEach(([id, label]) => {
    const b = el("button", label, "secondary"); b.type = "button";
    b.setAttribute("aria-pressed", view.agentFilter === id ? "true" : "false");
    b.addEventListener("click", () => { view.agentFilter = id; show("defaults"); });
    filter.append(b);
  });
  panel.append(filter);
  const shown = view.agentFilter === "all" ? [...k.experts, ...k.reviewers, ...k.composer, ...k.conductor] : k[view.agentFilter];
  const grid = el("div", undefined, "cards-grid");
  const stages = data.stages.data || [];
  shown.forEach((a) => {
    const leads = stages.filter((s) => s.lead_agent === a.name).length;
    const helps = stages.filter((s) => (s.support_agents || []).includes(a.name)).length;
    const reviews = stages.filter((s) => s.reviewer === a.name).length;
    const card = el("div", undefined, "card");
    card.append(el("h3", a.name === "aidlc" ? "AI-DLC conductor" : a.display_name || a.name));
    card.append(el("p", [leads && "leads " + leads, helps && "helps in " + helps, reviews && "reviews " + reviews].filter(Boolean).join(", ") || "runs the workflow", "small"));
    card.append(el("p", (a.description || "").slice(0, 180) + ((a.description || "").length > 180 ? "..." : ""), "muted small"));
    grid.append(card);
  });
  panel.append(grid);

  panel.append(el("h2", stages.length + " stages"));
  const phases = [...new Set(stages.map((s) => s.phase))];
  const pf = el("div", undefined, "seg");
  ["all", ...phases].forEach((p) => {
    const n = p === "all" ? stages.length : stages.filter((s) => s.phase === p).length;
    const b = el("button", (p === "all" ? "All" : p) + " (" + n + ")", "secondary"); b.type = "button";
    b.setAttribute("aria-pressed", view.phase === p ? "true" : "false");
    b.addEventListener("click", () => { view.phase = p; show("defaults"); });
    pf.append(b);
  });
  panel.append(pf);
  const st = el("table", undefined, "data");
  st.append(h("thead", null, h("tr", null, ["#", "Stage", "Phase", "Lead", "Reviewer"].map((x) => el("th", x)))));
  st.append(h("tbody", null, stages.filter((s) => view.phase === "all" || s.phase === view.phase).map((s) =>
    h("tr", null, el("td", s.number), el("td", s.name), el("td", s.phase), el("td", short(s.lead_agent)), el("td", short(s.reviewer) || "-")))));
  panel.append(st);

  const scopes = data.scopes.data || [];
  const w = activeWorkflow();
  view.scope = view.scope || (w && w.fields.Scope) || (scopes[0] && scopes[0].name);
  panel.append(el("h2", scopes.length + " scopes"));
  const sg = el("div", undefined, "scope-list");
  scopes.forEach((s) => {
    const b = el("button", undefined, "scope-tile" + (view.scope === s.name ? " selected" : "")); b.type = "button";
    b.setAttribute("aria-pressed", view.scope === s.name ? "true" : "false");
    b.append(el("strong", s.name), el("span", s.execute.length + " stages", "muted small"));
    if (w && w.fields.Scope === s.name) b.append(chip("This workflow", "accent"));
    b.addEventListener("click", () => { view.scope = s.name; show("defaults"); });
    sg.append(b);
  });
  panel.append(sg);
  const sel = scopes.find((s) => s.name === view.scope);
  if (sel) panel.append(h("div", "card scope-detail", el("h3", sel.name), el("p", sel.description, "muted"),
    el("p", "Runs: " + sel.execute.map((slug) => (stages.find((x) => x.slug === slug) || { name: slug }).name).join(", "), "small")));
}

// --- Checks and tools -----------------------------------------------------------------
function renderChecks(panel) {
  const sensors = data.sensors.data || [];
  const stages = data.stages.data || [];
  panel.append(el("h2", sensors.length + " sensors"));
  panel.append(el("p", "Deterministic checks bound to stages. They run on matching writes or at the approval gate; a binding can be advisory or blocking.", "muted"));
  const t = el("table", undefined, "data");
  t.append(h("thead", null, h("tr", null, ["Sensor", "Runs on", "Severity", "Bound to", "What it checks"].map((x) => el("th", x)))));
  t.append(h("tbody", null, sensors.map((s) => {
    const id = s.id || s.file.replace(/^aidlc-/, "").replace(/\.md$/, "");
    const bound = stages.filter((st) => (st.sensors || []).includes(id)).length;
    return h("tr", null, el("td", id), el("td", s.fire_on || "-"), el("td", s.default_severity || "-"), el("td", bound + " stages"), el("td", s.description || ""));
  })));
  panel.append(t);

  panel.append(el("h2", HOSTS.length + " host tools"));
  const p = el("p", "AI-DLC runs natively in these tools. The engine, state, audit log and checks are the same in each; only the shell around them differs. Listed in the ", "muted");
  p.append(link("AI-DLC documentation", DOCS), ".");
  panel.append(p);
  const install = (data.install.data || {});
  const grid = el("div", undefined, "host-grid");
  HOSTS.forEach((name) => {
    const dist = (install.distribution || install.harness || "").toLowerCase();
    const key = { "Claude Code": "claude", "Kiro IDE": "kiro-ide", "Kiro CLI": "kiro-cli", "Codex CLI": "codex",
      "Cursor": "cursor", "opencode": "opencode", "GitHub Copilot": "copilot" }[name];
    const here = dist === key || (key === "kiro-cli" && (dist === "kiro" || dist === "kiro-v2"));
    const c = el("div", undefined, "card host" + (here ? " here" : ""));
    c.append(el("strong", name));
    if (here) c.append(chip("This install", "accent"));
    grid.append(c);
  });
  panel.append(grid);

  panel.append(el("h2", "Hooks"));
  const hooks = data.hooks.data || [];
  panel.append(el("p", hooks.length + " hook registrations keep the log, state and checks correct as you work.", "muted small"));
  panel.append(h("ul", "small", hooks.map((x) => el("li", (x.name || x.file) + " - " + (x.trigger || "") + (x.matcher ? " (" + x.matcher + ")" : "")))));
}

// --- tabs, load ------------------------------------------------------------------------
const RENDER = { scorecard: renderScorecard, composer: renderComposer, layers: renderLayers, flywheel: renderFlywheel, method: renderMethod, machinery: renderMachinery, defaults: renderDefaults, checks: renderChecks };

function renderTabs() {
  const bar = document.getElementById("tabs");
  bar.replaceChildren();
  TABS.forEach((t, i) => {
    const b = el("button", t.label); b.type = "button"; b.id = "tab-" + t.id;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", t.id === current ? "true" : "false");
    b.setAttribute("aria-controls", "panel");
    b.tabIndex = t.id === current ? 0 : -1;
    b.addEventListener("click", () => show(t.id));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { show(TABS[(i + d + TABS.length) % TABS.length].id); document.getElementById("tab-" + current).focus(); }
    });
    bar.append(b);
  });
}

function show(id) {
  if (id !== current && view.timer) { clearInterval(view.timer); view.timer = null; }
  if (id !== current) stopWheel();
  current = RENDER[id] ? id : "scorecard";
  history.replaceState(null, "", "#" + current);
  renderTabs();
  renderOverview();
  const panel = document.getElementById("panel");
  panel.setAttribute("aria-labelledby", "tab-" + current);
  panel.replaceChildren();
  if (!data) return panel.append(el("p", "Loading...", "muted"));
  RENDER[current](panel);
  const src = el("p", "Counts are read live from this install. Background: ", "muted small");
  src.append(link("Harness Engineer Guide", HE_GUIDE), ".");
  panel.append(src);
}

async function load() {
  const updated = document.getElementById("updated");
  try {
    const reply = await (await fetch("/api/v1/explorer")).json();
    if (!reply.ok) throw new Error(reply.error ? reply.error.message : "unknown error");
    await loadMetrics();
    const { generatedAt, ...rest } = reply.data;
    const fp = JSON.stringify([rest, metricsData]);
    const changed = fp !== lastFingerprint;
    lastFingerprint = fp;
    data = reply.data;
    updated.textContent = "Updated " + generatedAt;
    const install = data.install.data || {};
    document.getElementById("install-line").textContent = "AI-DLC " + ((install.stamp || {}).frameworkVersion || "") + " - " + (install.project || "");
    const typing = document.activeElement && (["pick-task", "compose-task", "adjust-text"].includes(document.activeElement.id) ||
      document.activeElement.classList.contains("score-input"));
    if (changed && !view.timer && !view.wheelTimer && !typing) show(current);
  } catch (err) {
    updated.textContent = "Couldn't refresh: " + err.message;
    if (!data) show(current);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("refresh").addEventListener("click", load);
  show(current);
  load();
  setInterval(() => { if (document.visibilityState === "visible") load(); }, 5000);
});
