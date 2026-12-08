"use strict";

// Core workflow and Recipes: Requirements -> Design -> Development -> Operations.
// Read-only. All text from files is set with textContent, never innerHTML.

const LANES = [
  { id: "requirements", label: "Requirements", blurb: "Understand the need: intent, research, scope, stories.",
    slugs: ["intent-capture", "market-research", "feasibility", "scope-definition", "team-formation", "rough-mockups",
      "approval-handoff", "reverse-engineering", "practices-discovery", "requirements-analysis", "user-stories"] },
  { id: "design", label: "Design", blurb: "Shape the solution: screens, components, units, contracts, plan.",
    slugs: ["refined-mockups", "domain-design", "units-generation", "contract-design", "delivery-planning",
      "functional-design", "nfr-requirements", "nfr-design", "infrastructure-design"] },
  { id: "development", label: "Development", blurb: "Build it: code, tests, CI.",
    slugs: ["code-generation", "build-and-test", "ci-pipeline"] },
  { id: "operations", label: "Operations", blurb: "Run it: deploy, observe, respond, improve.",
    slugs: ["deployment-pipeline", "environment-provisioning", "deployment-execution", "observability-setup",
      "incident-response", "performance-validation", "feedback-optimization"] },
];
const SETUP = ["workspace-scaffold", "workspace-detection", "state-init"];
const BROWNFIELD_ONLY = ["reverse-engineering"];
const STATE = {
  done: { label: "Done", icon: "v", cls: "done" },
  current: { label: "In progress", icon: ">", cls: "now" },
  waiting: { label: "Waiting for you", icon: "!", cls: "wait" },
  next: { label: "Next", icon: "-", cls: "next" },
  skipped: { label: "Skipped", icon: "~", cls: "skip" },
  runs: { label: "Runs", icon: "v", cls: "runs" },
};
const TABS = [{ id: "core", label: "Core workflow" }, { id: "recipes", label: "Recipes" }];
const REFRESH_MS = 5000;

let data = null;
let lastFingerprint = "";
let current = TABS.some((t) => "#" + t.id === location.hash) ? location.hash.slice(1) : "core";
const view = { source: "project", scope: null, mode: "greenfield", stage: null, recipe: null, recipeMode: "greenfield",
  description: "", walk: -1, timer: null };

// --- helpers -----------------------------------------------------------------------
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = String(text);
  if (className) node.className = className;
  return node;
}
function h(tag, className, ...children) {
  const node = el(tag, undefined, className);
  children.flat().forEach((c) => node.append(c instanceof Node ? c : el("span", c)));
  return node;
}
function labelled(text, control) {
  const label = el("label", text, "inline");
  label.htmlFor = control.id;
  return [label, control];
}
function select(id, options, value, onChange) {
  const s = el("select");
  s.id = id;
  options.forEach(([v, t]) => s.append(new Option(t, v)));
  s.value = value;
  s.addEventListener("change", () => onChange(s.value));
  return s;
}
function short(agent) { return (agent || "").replace(/^aidlc-/, "").replace(/-agent$/, "").replace(/-/g, " "); }
function stageInfo(slug) { return (data.stages.data || []).find((s) => s.slug === slug) || { slug, name: slug }; }
function laneOf(slug) { return LANES.find((l) => l.slugs.includes(slug)); }
function activeWorkflow() {
  const list = (data.workflows && data.workflows.data) || [];
  return list.find((w) => w.active) || list[0];
}
function scopeByName(name) { return (data.scopes.data || []).find((s) => s.name === name); }
function mark(state) {
  const s = STATE[state] || STATE.next;
  return el("span", "[" + s.icon + " " + s.label + "]", "mark " + s.cls);
}
function previewCommand(description, scope) {
  const prefix = scope ? "/aidlc --scope " + scope : "/aidlc";
  let text = (description || "").split(/\s+/).filter(Boolean).join(" ");
  if (!text) return prefix;
  if (text.length > 500) text = text.slice(0, 500).trimEnd();
  return prefix + ' "' + text.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}
function copyButton(getText, label) {
  const b = el("button", label, "secondary");
  b.type = "button";
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(getText()); b.textContent = "Copied"; } catch { b.textContent = "Select and copy the text"; }
    setTimeout(() => { b.textContent = label; }, 2000);
  });
  return b;
}

// --- stage states ---------------------------------------------------------------------
// Live: from the active workflow's checklist; the current stage turns "waiting" at a gate.
function liveStates() {
  const w = activeWorkflow();
  const states = {};
  if (!w) return states;
  (w.checklist || []).forEach((c) => { states[c.slug] = c.state; });
  const act = data.activity && data.activity.data;
  if (act && act.currentState === "waiting" && states[act.currentStage] === "current") states[act.currentStage] = "waiting";
  return states;
}
// Preview: which stages a plan runs for a new project.
function planStates(scopeName, mode) {
  const scope = scopeByName(scopeName);
  const states = {};
  (data.stages.data || []).forEach((s) => {
    const runs = scope && scope.execute.includes(s.slug) && !(mode === "greenfield" && BROWNFIELD_ONLY.includes(s.slug));
    states[s.slug] = runs ? "runs" : "skipped";
  });
  return states;
}
function laneCounts(lane, states) {
  const inPlan = lane.slugs.filter((s) => states[s] && states[s] !== "skipped");
  return { total: inPlan.length, done: inPlan.filter((s) => states[s] === "done").length, inPlan };
}

// --- Core workflow tab ------------------------------------------------------------------
function stopWalk() { clearInterval(view.timer); view.timer = null; }

function renderCore(panel) {
  const w = activeWorkflow();
  if (!view.scope) view.scope = (w && w.fields.Scope) || "mvp";
  const live = view.source === "project" && w;
  const states = live ? liveStates() : planStates(view.scope, view.mode);

  const controls = el("div", undefined, "row flow-controls");
  controls.append(...labelled("Show", select("core-source", [["project", "This project (live)"], ["preview", "Plan preview"]],
    live ? "project" : "preview", (v) => { view.source = v; stopWalk(); view.walk = -1; show(current); })));
  if (!live) {
    controls.append(...labelled("Plan", select("core-scope", (data.scopes.data || []).map((s) => [s.name, s.name]), view.scope,
      (v) => { view.scope = v; stopWalk(); view.walk = -1; show(current); })));
    controls.append(...labelled("Project", select("core-mode", [["greenfield", "Greenfield"], ["brownfield", "Brownfield"]], view.mode,
      (v) => { view.mode = v; stopWalk(); view.walk = -1; show(current); })));
  }
  panel.append(controls);

  // Summary line and overall progress
  const order = LANES.flatMap((l) => l.slugs).filter((s) => states[s] && states[s] !== "skipped");
  if (live) {
    const done = order.filter((s) => states[s] === "done").length;
    const now = order.find((s) => states[s] === "current" || states[s] === "waiting");
    const p = el("p", w.id + " - plan " + w.fields.Scope + " - " + done + " of " + order.length + " stages done" +
      (now ? " - now: " + stageInfo(now).name + (states[now] === "waiting" ? " (waiting for your answer in Kiro chat)" : "") : ""),
      "now-banner" + (now && states[now] === "waiting" ? " waiting" : ""));
    p.setAttribute("role", "status");
    panel.append(p);
  } else {
    const bar = el("div", undefined, "row");
    const play = el("button", view.timer ? "Pause" : "Walk through", "primary");
    play.type = "button";
    play.addEventListener("click", () => {
      if (view.timer) { stopWalk(); } else {
        if (view.walk >= order.length - 1) view.walk = -1;
        view.timer = setInterval(() => {
          view.walk += 1;
          if (view.walk >= order.length - 1) stopWalk();
          view.stage = order[view.walk];
          show(current);
        }, 1100);
      }
      show(current);
    });
    const reset = el("button", "Reset", "secondary");
    reset.type = "button";
    reset.addEventListener("click", () => { stopWalk(); view.walk = -1; view.stage = null; show(current); });
    bar.append(play, reset, el("span", "Preview of plan " + view.scope + " for a " + view.mode + " project: " + order.length +
      " stages. Nothing is run.", "muted"));
    panel.append(bar);
  }

  // The four lanes
  const board = el("ol", undefined, "lanes");
  board.setAttribute("aria-label", "Requirements, Design, Development, Operations");
  LANES.forEach((lane, i) => {
    const c = laneCounts(lane, states);
    const col = el("li", undefined, "lane lane-" + lane.id + (c.total ? "" : " lane-empty"));
    const head = el("div", undefined, "lane-head");
    head.append(el("span", String(i + 1), "lane-num"), el("h2", lane.label));
    col.append(head, el("p", lane.blurb, "muted small"));
    if (live) {
      const prog = el("div", undefined, "progress");
      prog.setAttribute("role", "progressbar");
      prog.setAttribute("aria-label", lane.label + " progress");
      prog.setAttribute("aria-valuemin", "0");
      prog.setAttribute("aria-valuemax", String(c.total));
      prog.setAttribute("aria-valuenow", String(c.done));
      const fill = el("span");
      fill.style.width = (c.total ? Math.round((c.done / c.total) * 100) : 0) + "%";
      prog.append(fill);
      col.append(prog, el("p", c.total ? c.done + " of " + c.total + " done" : "Not in this plan", "small"));
    } else {
      col.append(el("p", c.total ? c.total + " stage(s) in this plan" : "Not in this plan", "small"));
    }
    const list = el("ul", undefined, "lane-stages");
    lane.slugs.forEach((slug) => {
      const s = stageInfo(slug);
      const state = states[slug] || "skipped";
      const li = el("li");
      const b = el("button", undefined, "stage-card st-" + state + (view.stage === slug ? " selected" : "") +
        (!live && view.walk >= 0 && order[view.walk] === slug ? " walking" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", view.stage === slug ? "true" : "false");
      b.append(h("span", "stage-title", el("span", s.number || "", "num"), el("strong", s.name || slug)));
      b.append(mark(state));
      if (state !== "skipped" && s.lead_agent) b.append(el("span", "Lead: " + short(s.lead_agent) + (s.reviewer ? " - review: " + short(s.reviewer) : ""), "muted small"));
      b.addEventListener("click", () => { view.stage = view.stage === slug ? null : slug; show(current); });
      li.append(b);
      list.append(li);
    });
    col.append(list);
    board.append(col);
  });
  panel.append(board);

  const setupDone = SETUP.every((s) => states[s] === "done");
  panel.append(el("p", "Before these four steps AI-DLC runs 3 setup steps (workspace, detection, state)" +
    (live ? (setupDone ? ": all done." : ".") : "."), "muted small"));

  if (view.stage) panel.append(stageDetail(view.stage, states[view.stage] || "skipped", live));
}

function stageDetail(slug, state, live) {
  const s = stageInfo(slug);
  const lane = laneOf(slug);
  const card = el("section", undefined, "card stage-detail");
  card.setAttribute("aria-label", "Stage details");
  const close = el("button", "Close", "secondary");
  close.type = "button";
  close.addEventListener("click", () => { view.stage = null; show(current); });
  card.append(h("div", "row detail-head", el("h2", (s.number || "") + " " + (s.name || slug)), mark(state), close));
  card.append(el("p", (lane ? lane.label + " - " : "") + "phase " + (s.phase || "?") + " - " + (s.execution === "ALWAYS" ? "always runs when in the plan" : "runs when its condition holds"), "muted"));
  if (s.condition) card.append(el("p", s.condition));

  const agents = el("ul", undefined, "chips");
  if (s.lead_agent) agents.append(el("li", "Lead: " + short(s.lead_agent), "chip role-lead"));
  (s.support_agents || []).forEach((a) => agents.append(el("li", "Helper: " + short(a), "chip role-helper")));
  if (s.reviewer) agents.append(el("li", "Reviewer: " + short(s.reviewer), "chip role-reviewer"));
  if (lane) agents.append(el("li", "Your approval", "chip gate"));
  card.append(el("h3", "Who takes part"), agents);

  const io = el("div", undefined, "io-grid");
  io.append(h("div", null, el("h3", "Uses"), el("p", (s.consumes || []).map((c) => (typeof c === "string" ? c : c.artifact)).join(", ") || "Nothing earlier")));
  io.append(h("div", null, el("h3", "Produces"), el("p", (s.produces || []).join(", ") || "-")));
  card.append(io);

  if (live) {
    const w = activeWorkflow();
    const art = (w.artifacts || []).find((a) => a.stage === slug);
    card.append(el("h3", "Files in this workflow"));
    card.append(art ? el("p", art.files.join(", ") + " (updated " + art.updated + ")") : el("p", "None yet.", "muted"));
    const reviews = (w.reviews || []).filter((r) => r.stage === slug);
    if (reviews.length) card.append(el("h3", "Reviews"), el("p", reviews.map((r) => r.file + ": " + r.verdict).join("; ")));
    const calls = ((data.activity.data || {}).calls || []).filter((c) => c.stage === slug);
    card.append(el("h3", "Agent calls"));
    card.append(calls.length
      ? h("ol", "timeline", calls.map((c) => h("li", "role-" + c.role, el("time", c.time.replace("T", " ").replace("Z", " UTC")),
        el("p", short(c.agent) + " (" + c.role + ") " + c.what))))
      : el("p", "None recorded.", "muted"));
  }
  return card;
}

// --- Recipes tab --------------------------------------------------------------------------
function laneBar(states) {
  const bar = el("div", undefined, "lane-bar");
  bar.setAttribute("role", "img");
  const parts = LANES.map((l) => [l, laneCounts(l, states).total]);
  bar.setAttribute("aria-label", parts.map(([l, n]) => l.label + " " + n).join(", "));
  parts.forEach(([l, n]) => {
    if (!n) return;
    const seg = el("span", n, "seg-" + l.id);
    seg.style.flexGrow = String(n);
    seg.title = l.label + ": " + n;
    bar.append(seg);
  });
  return bar;
}

function recipeStatus(name) {
  const mine = ((data.workflows && data.workflows.data) || []).filter((w) => w.fields.Scope === name);
  if (!mine.length) return { state: "next", text: "Not started in this project" };
  const w = mine.find((x) => x.active) || mine[0];
  const list = (w.checklist || []).filter((c) => c.plan === "EXECUTE" && !SETUP.includes(c.slug));
  const done = list.filter((c) => c.state === "done").length;
  return done >= list.length && list.length
    ? { state: "done", text: "Done in " + w.id }
    : { state: "current", text: done + " of " + list.length + " done in " + w.id };
}

function renderRecipes(panel) {
  // Kiro workflow recipe files, when there are any
  const r = data.recipes && data.recipes.data;
  panel.append(el("h2", "Kiro workflow recipes"));
  if (!r) {
    panel.append(el("p", "Couldn't read recipe folders: " + (data.recipes ? data.recipes.error : "missing"), "note problem"));
  } else if (!r.recipes.length) {
    panel.append(el("p", "No Kiro workflow recipe files (*.workflow.json) were found. Kiro Workflows are switched off in this install, " +
      "so the recipes below are AI-DLC's own plans (scopes). Folders checked: " +
      r.searched.map((s) => s.source + " " + s.folder).join("; ") + ".", "muted"));
  } else {
    const grid = el("div", undefined, "cards-grid");
    r.recipes.forEach((x) => grid.append(h("div", "card", el("h3", x.name), el("span", x.source, "tag"),
      el("p", x.error || x.description || "", x.error ? "note problem" : "muted"),
      el("p", (x.steps || []).length ? "Steps: " + x.steps.join(" -> ") : "", "small"))));
    panel.append(grid);
  }

  // AI-DLC plans as recipes
  panel.append(el("h2", "AI-DLC recipes (plans)"));
  panel.append(el("p", "Each plan is a recipe: the stages it runs across Requirements, Design, Development and Operations. Pick one to see it, then copy its start command.", "muted"));
  const legend = el("p", undefined, "legend small");
  LANES.forEach((l) => legend.append(h("span", "key", el("span", "", "swatch seg-" + l.id), " " + l.label)));
  panel.append(legend);

  const w = activeWorkflow();
  if (!view.recipe) view.recipe = (w && w.fields.Scope) || "mvp";
  const split = el("div", undefined, "split recipes-split");
  const grid = el("div", undefined, "recipe-grid");
  grid.setAttribute("role", "radiogroup");
  grid.setAttribute("aria-label", "AI-DLC recipes");
  (data.scopes.data || []).forEach((s) => {
    const states = planStates(s.name, view.recipeMode);
    const total = LANES.reduce((n, l) => n + laneCounts(l, states).total, 0);
    const status = recipeStatus(s.name);
    const card = el("button", undefined, "card recipe-card" + (view.recipe === s.name ? " selected" : ""));
    card.type = "button";
    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", view.recipe === s.name ? "true" : "false");
    card.append(h("span", "recipe-head", el("strong", s.name), el("span", total + " stages", "muted small")));
    card.append(el("span", s.description || "", "muted small"));
    card.append(laneBar(states));
    card.append(mark(status.state));
    card.addEventListener("click", () => { view.recipe = s.name; show(current); });
    grid.append(card);
  });
  split.append(grid);
  split.append(recipeDetail(view.recipe));
  panel.append(split);
}

function recipeDetail(name) {
  const s = scopeByName(name);
  const card = el("section", undefined, "card recipe-detail");
  if (!s) return card;
  const states = planStates(name, view.recipeMode);
  const status = recipeStatus(name);
  card.append(el("h2", name));
  card.append(el("p", s.description || "", "muted"));
  card.append(h("p", null, mark(status.state), " " + status.text));
  card.append(h("div", "row", ...labelled("Project", select("recipe-mode", [["greenfield", "Greenfield"], ["brownfield", "Brownfield"]],
    view.recipeMode, (v) => { view.recipeMode = v; show(current); }))));
  LANES.forEach((l) => {
    const c = laneCounts(l, states);
    const sec = el("div", undefined, "recipe-lane lane-" + l.id);
    sec.append(el("h3", l.label + " (" + c.total + ")"));
    sec.append(c.total
      ? h("ol", "small", c.inPlan.map((slug) => el("li", stageInfo(slug).name + (stageInfo(slug).lead_agent ? " - " + short(stageInfo(slug).lead_agent) : ""))))
      : el("p", "Skipped in this plan", "muted small"));
    card.append(sec);
  });

  const descId = "recipe-desc";
  const desc = el("textarea");
  desc.id = descId;
  desc.rows = 2;
  desc.placeholder = "What do you want to build?";
  desc.value = view.description;
  const pre = el("pre", previewCommand(view.description, name), "preview");
  desc.addEventListener("input", () => { view.description = desc.value; pre.textContent = previewCommand(desc.value, name); });
  card.append(...labelled("What do you want to build?", desc), pre);
  const open = el("button", "See it in Core workflow", "secondary");
  open.type = "button";
  open.addEventListener("click", () => { view.source = "preview"; view.scope = name; view.mode = view.recipeMode; view.stage = null; show("core"); });
  card.append(h("div", "row", copyButton(() => previewCommand(view.description, name), "Copy start command"), open));
  card.append(el("p", "Paste the command into the Kiro chat with the aidlc agent, or use the Start page to open Kiro on a folder first.", "muted small"));
  return card;
}

// --- tabs, loading, refresh --------------------------------------------------------------
const RENDER = { core: renderCore, recipes: renderRecipes };

function renderTabs() {
  const bar = document.getElementById("tabs");
  bar.replaceChildren();
  TABS.forEach((t, i) => {
    const b = el("button", t.label);
    b.type = "button";
    b.id = "tab-" + t.id;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", t.id === current ? "true" : "false");
    b.setAttribute("aria-controls", "panel");
    b.tabIndex = t.id === current ? 0 : -1;
    b.addEventListener("click", () => show(t.id));
    b.addEventListener("keydown", (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (dir) { show(TABS[(i + dir + TABS.length) % TABS.length].id); document.getElementById("tab-" + current).focus(); }
    });
    bar.append(b);
  });
  document.getElementById("page-title").textContent = current === "core" ? "AI-DLC core workflow" : "AI-DLC workflow recipes";
  document.title = (current === "core" ? "Core workflow" : "Recipes") + " - AI-DLC Dashboard";
  ["core", "recipes"].forEach((id) => {
    const a = document.getElementById("nav-" + id);
    if (id === current) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

function show(id) {
  if (id !== current) stopWalk();
  current = RENDER[id] ? id : "core";
  history.replaceState(null, "", "#" + current);
  renderTabs();
  const panel = document.getElementById("panel");
  panel.setAttribute("aria-labelledby", "tab-" + current);
  const keepFocus = document.activeElement && document.activeElement.id;
  panel.replaceChildren();
  if (!data) return panel.append(el("p", "Loading...", "muted"));
  if (!data.stages.ok || !data.scopes.ok) return panel.append(el("p", "Couldn't read AI-DLC's stages or plans.", "note problem"));
  RENDER[current](panel);
  if (keepFocus) document.getElementById(keepFocus)?.focus();
}

async function load() {
  const updated = document.getElementById("updated");
  try {
    const reply = await (await fetch("/api/v1/explorer")).json();
    if (!reply.ok) throw new Error(reply.error ? reply.error.message : "unknown error");
    const { generatedAt, ...rest } = reply.data;
    const fingerprint = JSON.stringify(rest);
    const changed = fingerprint !== lastFingerprint;
    lastFingerprint = fingerprint;
    data = reply.data;
    updated.textContent = "Updated " + generatedAt;
    const install = (data.install && data.install.data) || {};
    document.getElementById("install-line").textContent = "AI-DLC " + ((install.stamp || {}).frameworkVersion || "") + " - " + (install.project || "");
    // Redraw only on change, and never mid-typing in the recipe box.
    if (changed && document.activeElement?.id !== "recipe-desc") show(current);
  } catch (err) {
    updated.textContent = "Couldn't refresh: " + err.message;
    if (!data) show(current);
  }
}

window.addEventListener("hashchange", () => show(location.hash.slice(1)));
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("refresh").addEventListener("click", load);
  show(current);
  load();
  setInterval(() => { if (document.visibilityState === "visible" && !view.timer) load(); }, REFRESH_MS);
});
