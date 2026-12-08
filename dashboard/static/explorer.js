"use strict";

// AI-DLC Explorer: read-only, interactive view of this project's AI-DLC install and workflow.
// All text from files is set with textContent, never innerHTML.

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "workflow", label: "Workflow" },
  { id: "stages", label: "Stages", count: (d) => d.stages.data?.length },
  { id: "scopes", label: "Scopes", count: (d) => d.scopes.data?.length },
  { id: "agents", label: "Agents", count: (d) => d.agents.data?.length },
  { id: "skills", label: "Skills", count: (d) => d.skills.data?.length },
  { id: "checks", label: "Checks and hooks", count: (d) => (d.sensors.data?.length || 0) + (d.hooks.data?.length || 0) },
  { id: "memory", label: "Memory", count: (d) => d.memory.data?.length },
  { id: "reviews", label: "Reviews", count: (d) => activeWorkflow(d)?.reviews.length },
  { id: "knowledge", label: "Knowledge" },
];

const REFRESH_MS = 5000;
let data = null;
let lastFingerprint = "";
let current = location.hash.slice(1) || "overview";
const selection = {};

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

function activeWorkflow(d) {
  const list = d.workflows.data || [];
  return list.find((w) => w.active) || list[0];
}

function sectionError(section, name) {
  if (section && section.ok) return null;
  return h("p", "note problem", "[x Problem] Couldn't read " + name + ": " + (section ? section.error : "missing"));
}

function table(headers, rows, onClick) {
  const t = el("table", undefined, "data");
  const head = el("tr");
  headers.forEach((x) => head.append(el("th", x)));
  t.append(h("thead", null, head));
  const body = el("tbody");
  rows.forEach((row) => {
    const tr = el("tr");
    row.cells.forEach((c) => tr.append(c instanceof Node ? h("td", null, c) : el("td", c)));
    if (onClick) {
      tr.className = "clickable";
      tr.tabIndex = 0;
      tr.addEventListener("click", () => onClick(row.key));
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(row.key); } });
    }
    body.append(tr);
  });
  t.append(body);
  return t;
}

function filterBox(id, placeholder, onInput) {
  const wrap = el("div", undefined, "filter-line");
  const label = el("label", "Filter", "inline");
  label.htmlFor = id;
  const input = el("input");
  input.id = id;
  input.type = "search";
  input.placeholder = placeholder;
  input.value = selection[id] || "";
  input.addEventListener("input", () => { selection[id] = input.value; onInput(input.value.toLowerCase()); });
  wrap.append(label, input);
  return wrap;
}

function listPicker(items, key, onPick) {
  const ul = el("ul", undefined, "list-buttons");
  items.forEach((item) => {
    const li = el("li");
    const b = el("button", item.label, "secondary");
    b.type = "button";
    b.setAttribute("aria-current", selection[key] === item.id ? "true" : "false");
    b.addEventListener("click", () => { selection[key] = item.id; onPick(); });
    li.append(b);
    ul.append(li);
  });
  return ul;
}

// --- workflow stage status (derived from the state file) -----------------------------
function workflowStages(w) {
  const list = (w.fields["Stages to Execute"] || "").split(/,\s*/).filter(Boolean).map((s) => {
    const m = s.match(/^([\d.]+)\s*\(([^)]+)\)/);
    return m ? { number: m[1], slug: m[2] } : { number: "", slug: s };
  });
  const completed = parseInt(w.fields["Completed"], 10) || 0;
  const now = w.fields["In Progress"];
  return list.map((s, i) => ({
    ...s,
    state: s.slug === now ? "In progress" : i < completed ? "Done" : "Next",
  }));
}

function stageName(slug) {
  const s = (data.stages.data || []).find((x) => x.slug === slug);
  return s ? s.name : slug;
}

function mark(state) {
  const cls = { "Done": "done", "In progress": "now", "Next": "next", "Skipped": "skip" }[state];
  const icon = { "Done": "v", "In progress": ">", "Next": "-", "Skipped": "~" }[state];
  return el("span", "[" + icon + " " + state + "]", "mark " + cls);
}

// --- tab renderers ---------------------------------------------------------------------
function renderOverview(panel) {
  const install = data.install.data || {};
  const w = activeWorkflow(data);
  const stats = [
    ["Stages", data.stages.data?.length], ["Scopes", data.scopes.data?.length],
    ["Agents", data.agents.data?.length], ["Skills", data.skills.data?.length],
    ["Checks (sensors)", data.sensors.data?.length], ["Hooks", data.hooks.data?.length],
    ["Memory files", data.memory.data?.length], ["Sessions", data.sessions.data?.count],
  ];
  const grid = el("div", undefined, "stat-grid");
  stats.forEach(([label, n]) => grid.append(h("div", "stat", el("span", n ?? "-", "num"), el("span", label, "label"))));
  panel.append(el("h2", "Install"));
  panel.append(el("p", "AI-DLC " + (install.stamp?.frameworkVersion || "?") + " on " + (install.harness || "?") +
    " (" + (install.distribution || "?") + "), project " + (install.project || "?")));
  panel.append(grid);

  panel.append(el("h2", "Plugins enabled"));
  const plugins = data.plugins.data;
  if (plugins) {
    panel.append(table(["Plugin", "Stages", "Note"], plugins.enabled.map((p) => ({ cells: [p.name, p.stages ?? "-", p.note] }))));
    if (!plugins.installedInProject.length) panel.append(el("p", "No extra project plugins are installed; the core and bootstrap plugins are enabled.", "muted"));
  } else panel.append(sectionError(data.plugins, "plugins"));

  if (w) {
    panel.append(el("h2", "Active workflow"));
    const total = parseInt(w.fields["Total Stages"], 10) || 0;
    const done = parseInt(w.fields["Completed"], 10) || 0;
    panel.append(el("p", w.id + " - plan " + w.fields["Scope"] + " - " + done + " of " + total + " stages done - now: " + stageName(w.fields["In Progress"])));
    const bar = el("div", undefined, "progress");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(total));
    bar.setAttribute("aria-valuenow", String(done));
    bar.setAttribute("aria-label", "Workflow progress");
    const fill = el("span");
    fill.style.width = (total ? Math.round((done / total) * 100) : 0) + "%";
    bar.append(fill);
    panel.append(bar);
  }

  const s = data.sessions.data;
  if (s) panel.append(el("p", "Sessions recorded: " + s.count + (s.latest ? " (latest " + s.latest + ")" : ""), "muted"));
}

function renderWorkflow(panel) {
  const err = sectionError(data.workflows, "workflows");
  if (err) return panel.append(err);
  const w = activeWorkflow(data);
  if (!w) return panel.append(el("p", "Nothing started yet. Start a task from the Start page.", "muted"));
  panel.append(el("h2", w.id));
  panel.append(el("p", w.project));
  const keys = ["Scope", "Project Type", "Start Date", "Active Agent", "Depth", "Test Strategy", "Guard Policy", "Sensors", "Learnings"];
  panel.append(table(["Setting", "Value"], keys.map((k) => ({ cells: [k, w.fields[k] || "-"] }))));

  panel.append(el("h2", "Stages in this plan"));
  const stages = workflowStages(w);
  panel.append(table(["#", "Stage", "State", "Files"], stages.map((s) => {
    const art = w.artifacts.find((a) => a.stage === s.slug);
    return { cells: [s.number, stageName(s.slug), mark(s.state), art ? art.files.join(", ") : ""] };
  })));
  panel.append(el("p", "Done and Next are worked out from the state file's completed count and its In Progress stage.", "muted"));
}

function renderStages(panel) {
  const err = sectionError(data.stages, "stages");
  if (err) return panel.append(err);
  const holder = el("div");
  const draw = (q) => {
    holder.replaceChildren();
    const rows = data.stages.data.filter((s) => !q || [s.slug, s.name, s.phase, s.lead_agent].join(" ").toLowerCase().includes(q));
    holder.append(table(["#", "Stage", "Phase", "Lead", "Mode", "Runs"],
      rows.map((s) => ({ key: s.slug, cells: [s.number, s.name, s.phase, (s.lead_agent || "").replace("aidlc-", ""), s.mode, s.execution] })),
      (slug) => { selection.stage = slug; draw(q); }));
    const s = data.stages.data.find((x) => x.slug === selection.stage);
    if (s) {
      const card = el("div", undefined, "card");
      card.append(el("h3", s.number + " " + s.name));
      card.append(el("p", s.condition || ""));
      card.append(el("p", "Produces: " + (s.produces || []).join(", ")));
      card.append(el("p", "Uses: " + (s.consumes || []).map((c) => (typeof c === "string" ? c : c.artifact)).join(", ")));
      card.append(el("p", "Checks: " + (s.sensors || []).join(", ")));
      card.append(el("p", "In plans: " + (s.scopes || []).join(", ")));
      holder.prepend(card);
    }
  };
  panel.append(filterBox("stage-filter", "Name, phase or agent", draw));
  panel.append(holder);
  draw((selection["stage-filter"] || "").toLowerCase());
}

function renderScopes(panel) {
  const err = sectionError(data.scopes, "scopes");
  if (err) return panel.append(err);
  const w = activeWorkflow(data);
  selection.scope = selection.scope || (w && w.fields.Scope) || data.scopes.data[0].name;
  const split = el("div", undefined, "split");
  const draw = () => {
    split.replaceChildren();
    split.append(listPicker(data.scopes.data.map((s) => ({ id: s.name, label: s.name + " (" + s.execute.length + " stages)" })), "scope", draw));
    const s = data.scopes.data.find((x) => x.name === selection.scope);
    const detail = el("div", undefined, "card");
    detail.append(el("h2", s.name + (w && w.fields.Scope === s.name ? " (this workflow's plan)" : "")));
    detail.append(el("p", s.description, "muted"));
    const order = (data.stages.data || []).map((x) => x.slug);
    const rows = order.map((slug) => ({ cells: [stageName(slug), mark(s.execute.includes(slug) ? "Done" : "Skipped")] }));
    rows.forEach((r) => { r.cells[1].textContent = r.cells[1].textContent.includes("Done") ? "[v Runs]" : "[~ Skipped]"; });
    detail.append(table(["Stage", "In this plan"], rows));
    split.append(detail);
  };
  panel.append(split);
  draw();
}

// --- agents: status, calls in this project, stage-by-stage flow ------------------------
const STATUS_ORDER = ["Running now", "Waiting for you", "Working now", "Called", "Coming up", "Not in this plan"];
const STATUS_CLASS = {
  "Running now": "st-run", "Waiting for you": "st-wait", "Working now": "st-work",
  "Called": "st-called", "Coming up": "st-next", "Not in this plan": "st-idle",
};
const ROLE_LABEL = { lead: "Lead", helper: "Helper", reviewer: "Reviewer" };
const seenCalls = new Set();
const player = { index: -1, timer: null, scope: null, field: "greenfield", view: "status", agent: "", steps: [] };

// The audit log names the conductor "orchestrator"; its agent file is "aidlc".
function agentId(name) { return name === "orchestrator" ? "aidlc" : name; }

function agentLabel(name) {
  const a = (data.agents.data || []).find((x) => x.name === agentId(name));
  return a ? (a.display_name === "aidlc" ? "AI-DLC conductor" : a.display_name || a.name) : name;
}

function stageInfo(slug) { return (data.stages.data || []).find((s) => s.slug === slug) || { slug, name: slug }; }

// Who a stage calls: its lead, its helpers (support agents) and its reviewer.
function stageRoles(stage) {
  const roles = [];
  if (stage.lead_agent) roles.push({ agent: agentId(stage.lead_agent), role: "lead" });
  (stage.support_agents || []).forEach((a) => roles.push({ agent: a, role: "helper" }));
  if (stage.reviewer) roles.push({ agent: stage.reviewer, role: "reviewer" });
  return roles;
}

// Stages a new project would run for a plan. Reverse Engineering only runs on existing code.
function planStages(scopeName, field) {
  const scope = (data.scopes.data || []).find((s) => s.name === scopeName);
  if (!scope) return [];
  return (data.stages.data || []).filter((s) => scope.execute.includes(s.slug) &&
    !(s.slug === "reverse-engineering" && field === "greenfield"));
}

function agentStatuses() {
  const w = activeWorkflow(data);
  const act = data.activity.data || { calls: [], running: [] };
  const plan = w ? workflowStages(w) : [];
  const now = act.currentStage;
  const result = {};
  (data.agents.data || []).forEach((a) => {
    const calls = act.calls.filter((c) => agentId(c.agent) === a.name);
    const roles = { lead: [], helper: [], reviewer: [] };
    plan.forEach((p) => stageRoles(stageInfo(p.slug)).forEach((r) => { if (r.agent === a.name) roles[r.role].push(p); }));
    const leadsNow = roles.lead.some((p) => p.slug === now);
    const pending = [...roles.lead, ...roles.helper, ...roles.reviewer].some((p) => p.state !== "Done");
    let status = "Not in this plan";
    if (act.running.map(agentId).includes(a.name)) status = "Running now";
    else if (leadsNow && act.currentState === "waiting") status = "Waiting for you";
    else if (leadsNow) status = "Working now";
    else if (calls.length) status = "Called";
    else if (pending) status = "Coming up";
    result[a.name] = { agent: a, calls, roles, status, last: calls[calls.length - 1] };
  });
  return result;
}

function statusTag(status) { return el("span", status, "tag " + STATUS_CLASS[status]); }

function chip(agent, role, extraClass) {
  const c = el("button", agentLabel(agent) + " - " + ROLE_LABEL[role], "chip role-" + role + (extraClass ? " " + extraClass : ""));
  c.type = "button";
  c.addEventListener("click", () => { player.view = "status"; selection.agent = agent; show("agents"); });
  return c;
}

function viewSwitcher(panel) {
  const views = [["status", "Agent status"], ["calls", "Calls in this project"], ["flow", "Stage by stage"]];
  const bar = el("div", undefined, "seg");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Agents view");
  views.forEach(([id, label]) => {
    const b = el("button", label, "secondary");
    b.type = "button";
    b.setAttribute("aria-pressed", player.view === id ? "true" : "false");
    b.addEventListener("click", () => { player.view = id; show("agents"); });
    bar.append(b);
  });
  panel.append(bar);
}

function nowBanner(panel) {
  const act = data.activity.data;
  if (!act || !act.currentStage) return;
  const s = stageInfo(act.currentStage);
  const lead = s.lead_agent ? agentLabel(s.lead_agent) : "AI-DLC";
  const text = act.running.length
    ? "Now: " + act.running.map(agentLabel).join(", ") + " running in " + s.name
    : act.currentState === "waiting"
      ? "Now: " + s.name + " (" + lead + ") is waiting for your answer in Kiro chat"
      : "Now: " + lead + " is working on " + s.name;
  const p = el("p", text, "now-banner" + (act.currentState === "waiting" ? " waiting" : ""));
  p.setAttribute("role", "status");
  panel.append(p);
}

function renderAgentStatus(panel) {
  const all = agentStatuses();
  const list = Object.values(all).sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
  const counts = el("div", undefined, "stat-grid");
  STATUS_ORDER.forEach((s) => {
    const n = list.filter((x) => x.status === s).length;
    counts.append(h("div", "stat " + STATUS_CLASS[s], el("span", n, "num"), el("span", s, "label")));
  });
  panel.append(counts);

  const split = el("div", undefined, "split agents-split");
  const grid = el("div", undefined, "cards-grid");
  list.forEach((x) => {
    const card = el("button", undefined, "card agent-card " + STATUS_CLASS[x.status]);
    card.type = "button";
    card.setAttribute("aria-pressed", selection.agent === x.agent.name ? "true" : "false");
    card.append(el("h3", agentLabel(x.agent.name)));
    card.append(statusTag(x.status));
    const plan = ["lead", "helper", "reviewer"].filter((r) => x.roles[r].length)
      .map((r) => ROLE_LABEL[r] + " in " + x.roles[r].length).join(", ");
    card.append(el("p", plan ? "This plan: " + plan + " stage(s)" : "No part in this plan", "muted"));
    card.append(el("p", x.calls.length ? x.calls.length + " call(s), last in " + stageInfo(x.last.stage).name + " at " + x.last.time.replace("T", " ").replace("Z", " UTC") : "Not called yet"));
    card.addEventListener("click", () => { selection.agent = x.agent.name; show("agents"); });
    grid.append(card);
  });
  split.append(grid);

  const pick = all[selection.agent];
  const detail = el("div", undefined, "card agent-detail");
  if (!pick) {
    detail.append(el("p", "Pick an agent to see what it does, where it takes part in this plan, and every call so far.", "muted"));
  } else {
    detail.append(el("h2", agentLabel(pick.agent.name)));
    detail.append(statusTag(pick.status));
    detail.append(el("p", pick.agent.description || "", "muted"));
    detail.append(el("h3", "Where it takes part in this plan"));
    const rows = [];
    ["lead", "helper", "reviewer"].forEach((r) => pick.roles[r].forEach((p) =>
      rows.push({ cells: [p.number, stageName(p.slug), ROLE_LABEL[r], mark(p.state)] })));
    detail.append(rows.length ? table(["#", "Stage", "Role", "State"], rows) : el("p", "None.", "muted"));
    if (pick.roles.helper.length) detail.append(el("p", "Helpers are only called when the stage asks for collaborators.", "muted"));
    detail.append(el("h3", "Calls so far"));
    detail.append(pick.calls.length
      ? table(["When", "Stage", "Role", "What happened", "Status"], pick.calls.slice().reverse().map((c) => ({
        cells: [c.time.replace("T", " ").replace("Z", ""), stageName(c.stage), ROLE_LABEL[c.role], c.what, c.status],
      })))
      : el("p", "Not called yet in this project.", "muted"));
  }
  split.append(detail);
  panel.append(split);
}

function renderAgentCalls(panel) {
  const act = data.activity.data;
  if (!act || !act.calls.length) return panel.append(el("p", "No agent calls recorded yet.", "muted"));
  const wrap = el("div", undefined, "filter-line");
  const label = el("label", "Agent", "inline");
  label.htmlFor = "call-agent";
  const select = el("select");
  select.id = "call-agent";
  select.append(new Option("All agents", ""));
  [...new Set(act.calls.map((c) => agentId(c.agent)))].sort().forEach((a) => select.append(new Option(agentLabel(a), a)));
  select.value = player.agent;
  select.addEventListener("change", () => { player.agent = select.value; show("agents"); });
  wrap.append(label, select);
  panel.append(wrap);

  const firstRender = seenCalls.size === 0;
  const ol = el("ol", undefined, "timeline");
  act.calls.slice().reverse().filter((c) => !player.agent || agentId(c.agent) === player.agent).forEach((c) => {
    const key = c.time + c.agent + c.what;
    const li = el("li", undefined, "role-" + c.role + (c.status === "running" ? " running" : "") + (!firstRender && !seenCalls.has(key) ? " new" : ""));
    li.append(el("time", c.time.replace("T", " ").replace("Z", " UTC")));
    li.append(h("p", null, el("strong", agentLabel(c.agent)), " (" + ROLE_LABEL[c.role] + ") " + c.what + " in " + stageName(c.stage)));
    if (c.status === "running") li.append(el("span", "Running", "tag st-run"));
    ol.append(li);
  });
  act.calls.forEach((c) => seenCalls.add(c.time + c.agent + c.what));
  panel.append(ol);
  panel.append(el("p", "Read from this workflow's audit log. Helper and reviewer calls are filed under the stage that was running when they were made.", "muted"));
}

// Build the call sequence a stage makes: lead starts, helpers, reviewer, then the approval gate.
function flowSteps(stages) {
  const steps = [];
  stages.forEach((s) => {
    stageRoles(s).forEach((r) => steps.push({ stage: s.slug, agent: r.agent, role: r.role }));
    if (s.phase !== "initialization") steps.push({ stage: s.slug, gate: true });
  });
  return steps;
}

function stopPlayer() { clearInterval(player.timer); player.timer = null; }

function renderAgentFlow(panel) {
  const w = activeWorkflow(data);
  player.scope = player.scope || (w && w.fields.Scope) || "mvp";
  const controls = el("div", undefined, "row flow-controls");
  const mode = el("select");
  mode.id = "flow-source";
  mode.append(new Option("This project (live)", "project"), new Option("New project preview", "preview"));
  mode.value = player.source || "project";
  const modeLabel = el("label", "Show", "inline");
  modeLabel.htmlFor = "flow-source";
  mode.addEventListener("change", () => { player.source = mode.value; player.index = -1; stopPlayer(); show("agents"); });
  controls.append(modeLabel, mode);

  const preview = mode.value === "preview";
  if (preview) {
    const scope = el("select");
    scope.id = "flow-scope";
    (data.scopes.data || []).forEach((s) => scope.append(new Option(s.name, s.name)));
    scope.value = player.scope;
    scope.addEventListener("change", () => { player.scope = scope.value; player.index = -1; stopPlayer(); show("agents"); });
    const scopeLabel = el("label", "Plan", "inline");
    scopeLabel.htmlFor = "flow-scope";
    const field = el("select");
    field.id = "flow-field";
    field.append(new Option("Greenfield (new folder)", "greenfield"), new Option("Brownfield (existing code)", "brownfield"));
    field.value = player.field;
    field.addEventListener("change", () => { player.field = field.value; player.index = -1; stopPlayer(); show("agents"); });
    const fieldLabel = el("label", "Project", "inline");
    fieldLabel.htmlFor = "flow-field";
    controls.append(scopeLabel, scope, fieldLabel, field);
  }
  panel.append(controls);

  const stages = preview ? planStages(player.scope, player.field)
    : (w ? workflowStages(w).map((p) => ({ ...stageInfo(p.slug), state: p.state })) : []);
  if (!stages.length) return panel.append(el("p", "No stages to show.", "muted"));
  player.steps = flowSteps(stages);

  const act = data.activity.data || { calls: [], running: [] };
  const live = el("p", "", "now-banner");
  live.setAttribute("aria-live", "polite");

  if (preview) {
    const bar = el("div", undefined, "row");
    const play = el("button", player.timer ? "Pause" : "Play", "primary");
    play.type = "button";
    const step = el("button", "Step", "secondary");
    step.type = "button";
    const reset = el("button", "Reset", "secondary");
    reset.type = "button";
    const advance = () => {
      player.index = Math.min(player.index + 1, player.steps.length - 1);
      if (player.index >= player.steps.length - 1) stopPlayer();
      player.paint(); // the latest drawing, even after an auto-refresh redrew the panel
    };
    play.addEventListener("click", () => {
      if (player.timer) stopPlayer();
      else { if (player.index >= player.steps.length - 1) player.index = -1; player.timer = setInterval(advance, 900); }
      play.textContent = player.timer ? "Pause" : "Play";
    });
    step.addEventListener("click", () => { stopPlayer(); play.textContent = "Play"; advance(); });
    reset.addEventListener("click", () => { stopPlayer(); play.textContent = "Play"; player.index = -1; paint(); });
    player.playBtn = play;
    bar.append(play, step, reset, el("span", stages.length + " stages, " + player.steps.filter((s) => !s.gate).length + " agent calls", "muted"));
    panel.append(bar);
    panel.append(el("p", "Preview of what AI-DLC would call for a new project with this plan. Nothing is run.", "muted"));
  } else {
    nowBanner(panel);
  }
  panel.append(live);

  const ol = el("ol", undefined, "flow");
  const rowsBySlug = {};
  stages.forEach((s) => {
    const li = el("li", undefined, "flow-stage");
    li.dataset.slug = s.slug;
    const head = h("div", "flow-head", el("span", s.number, "num"), el("strong", s.name), el("span", s.phase, "muted"));
    if (!preview) head.append(mark(s.state));
    li.append(head);
    const chips = el("div", undefined, "chips");
    stageRoles(s).forEach((r) => {
      const calledHere = act.calls.some((c) => c.stage === s.slug && agentId(c.agent) === r.agent);
      const running = act.running.map(agentId).includes(r.agent) && act.currentStage === s.slug;
      const extra = preview ? "" : running ? "is-running" : calledHere ? "is-called" : "";
      const c = chip(r.agent, r.role, extra);
      c.dataset.agent = r.agent;
      c.dataset.role = r.role;
      chips.append(c);
    });
    if (s.phase !== "initialization") chips.append(el("span", "Your approval", "chip gate"));
    li.append(chips);
    if (!preview && s.slug === act.currentStage) li.classList.add(act.currentState === "waiting" ? "is-waiting" : "is-current");
    rowsBySlug[s.slug] = li;
    ol.append(li);
  });
  panel.append(ol);

  function paint() {
    if (player.playBtn) player.playBtn.textContent = player.timer ? "Pause" : "Play";
    ol.querySelectorAll(".is-active, .is-past").forEach((n) => n.classList.remove("is-active", "is-past"));
    if (player.index < 0) { live.textContent = "Press Play or Step to walk through the stages."; return; }
    const cur = player.steps[player.index];
    player.steps.slice(0, player.index).forEach((st) => rowsBySlug[st.stage]?.classList.add("is-past"));
    const row = rowsBySlug[cur.stage];
    row.classList.remove("is-past");
    row.classList.add("is-active");
    const target = cur.gate ? row.querySelector(".gate") : row.querySelector('[data-agent="' + cur.agent + '"][data-role="' + cur.role + '"]');
    if (target) target.classList.add("is-active");
    live.textContent = "Step " + (player.index + 1) + " of " + player.steps.length + ": " + stageName(cur.stage) + " - " +
      (cur.gate ? "waits for your approval" : "calls " + agentLabel(cur.agent) + " as " + ROLE_LABEL[cur.role].toLowerCase());
    row.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  player.paint = paint;
  if (preview) paint();
}

function renderAgents(panel) {
  const err = sectionError(data.agents, "agents") || sectionError(data.activity, "agent calls");
  if (err) panel.append(err);
  if (!data.agents.ok) return;
  viewSwitcher(panel);
  if (player.view !== "flow") stopPlayer();
  ({ status: renderAgentStatus, calls: renderAgentCalls, flow: renderAgentFlow })[player.view](panel);
}

function renderSkills(panel) {
  const err = sectionError(data.skills, "skills");
  if (err) return panel.append(err);
  const holder = el("div");
  const draw = (q) => {
    holder.replaceChildren();
    const rows = data.skills.data.filter((s) => !q || (s.name + " " + s.description).toLowerCase().includes(q));
    holder.append(table(["Command", "What it does"], rows.map((s) => ({ cells: [el("code", "/" + s.name), s.description] }))));
  };
  panel.append(filterBox("skill-filter", "Skill name or purpose", draw));
  panel.append(holder);
  draw((selection["skill-filter"] || "").toLowerCase());
}

function renderChecks(panel) {
  panel.append(el("h2", "Checks (sensors)"));
  const e1 = sectionError(data.sensors, "sensors");
  panel.append(e1 || table(["Check", "When", "Severity", "What it checks"],
    data.sensors.data.map((s) => ({ cells: [s.id || s.file, s.fire_on || "", s.default_severity || "", s.description || ""] }))));
  panel.append(el("h2", "Hooks"));
  const e2 = sectionError(data.hooks, "hooks");
  panel.append(e2 || table(["Hook", "Runs on", "Matches"],
    data.hooks.data.map((x) => ({ cells: [x.name || x.file, x.trigger || "", x.matcher || "any"] }))));
}

function docBrowser(panel, items, key, labelOf, textOf) {
  selection[key] = selection[key] || (items[0] && labelOf(items[0]));
  const split = el("div", undefined, "split");
  const draw = () => {
    split.replaceChildren();
    split.append(listPicker(items.map((i) => ({ id: labelOf(i), label: labelOf(i) })), key, draw));
    const item = items.find((i) => labelOf(i) === selection[key]);
    split.append(item ? el("pre", textOf(item), "doc") : el("p", "Nothing to show.", "muted"));
  };
  panel.append(split);
  draw();
}

function renderMemory(panel) {
  const err = sectionError(data.memory, "memory");
  if (err) return panel.append(err);
  panel.append(el("p", "The rule layers every stage follows: org, team and project, then the phase files. Read-only here; they change at approval gates.", "muted"));
  docBrowser(panel, data.memory.data, "memory", (m) => m.file, (m) => m.text);
}

function renderReviews(panel) {
  const w = activeWorkflow(data);
  if (!w || !w.reviews.length) return panel.append(el("p", "No reviews yet.", "muted"));
  docBrowser(panel, w.reviews, "review", (r) => r.stage + " / " + r.file + " (" + r.verdict + ")", (r) => r.text);
}

function renderKnowledge(panel) {
  const err = sectionError(data.knowledge, "knowledge");
  if (err) return panel.append(err);
  panel.append(table(["Folder", "Files"], data.knowledge.data.map((k) => ({ cells: [k.folder, k.files.join(", ")] }))));
}

const RENDER = {
  overview: renderOverview, workflow: renderWorkflow, stages: renderStages, scopes: renderScopes,
  agents: renderAgents, skills: renderSkills, checks: renderChecks, memory: renderMemory,
  reviews: renderReviews, knowledge: renderKnowledge,
};

// --- tabs, loading, refresh -----------------------------------------------------------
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
    const n = data && t.count ? t.count(data) : null;
    if (n !== null && n !== undefined) b.append(el("span", n, "badge"));
    b.addEventListener("click", () => show(t.id));
    b.addEventListener("keydown", (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (dir) { show(TABS[(i + dir + TABS.length) % TABS.length].id); document.getElementById("tab-" + current).focus(); }
      if (e.key === "Home") { show(TABS[0].id); document.getElementById("tab-" + current).focus(); }
      if (e.key === "End") { show(TABS[TABS.length - 1].id); document.getElementById("tab-" + current).focus(); }
    });
    bar.append(b);
  });
}

function show(id) {
  current = RENDER[id] ? id : "overview";
  history.replaceState(null, "", "#" + current);
  renderTabs();
  const panel = document.getElementById("panel");
  panel.setAttribute("aria-labelledby", "tab-" + current);
  panel.replaceChildren();
  if (!data) return panel.append(el("p", "Loading...", "muted"));
  RENDER[current](panel);
}

async function load() {
  const updated = document.getElementById("updated");
  try {
    const response = await fetch("/api/v1/explorer");
    const reply = await response.json();
    if (!reply.ok) throw new Error(reply.error ? reply.error.message : "unknown error");
    const { generatedAt, ...rest } = reply.data;
    const fingerprint = JSON.stringify(rest);
    const changed = fingerprint !== lastFingerprint;
    lastFingerprint = fingerprint;
    data = reply.data;
    updated.textContent = "Updated " + generatedAt;
    if (!changed) return; // nothing new: keep the panel (and any typing or focus) as it is
    const install = data.install.data || {};
    document.getElementById("install-line").textContent = "AI-DLC " + (install.stamp?.frameworkVersion || "") + " - " + (install.project || "");
    show(current);
  } catch (err) {
    updated.textContent = "Couldn't refresh: " + err.message + (data ? " (showing data from " + data.generatedAt + ")" : "");
    if (!data) show(current);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("refresh").addEventListener("click", load);
  show(current);
  load();
  setInterval(() => { if (document.visibilityState === "visible") load(); }, REFRESH_MS);
});
