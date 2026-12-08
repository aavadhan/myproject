"use strict";

// Extensions: opt-in rule sets layered on the AI-DLC workflow (Security baseline, Property-Based
// Testing, and your own, such as Performance). Reference content is paraphrased from the AWS Builder
// Center article cited on the page. Read-only: nothing here writes files or runs commands.
// All text is set with textContent, never innerHTML.

const SOURCE = {
  name: "Beyond the Core Workflow: How Extensions Bring Security, Property-Based Testing, and Your Own Rules to AI-DLC (AWS Builder Center, 26 Mar 2026)",
  url: "https://builder.aws.com/content/360ZuRjakQoTEIeNqJ3gZrBrmqR/beyond-the-core-workflow-how-extensions-bring-security-property-based-testing-and-your-own-rules-to-ai-dlc",
};
const OWASP = { name: "OWASP Top 10:2025", url: "https://owasp.org/Top10/2025/" };

const OWASP_2025 = [
  ["A01", "Broken Access Control"], ["A02", "Security Misconfiguration"], ["A03", "Software Supply Chain Failures"],
  ["A04", "Cryptographic Failures"], ["A05", "Injection"], ["A06", "Insecure Design"], ["A07", "Authentication Failures"],
  ["A08", "Software or Data Integrity Failures"], ["A09", "Security Logging and Alerting Failures"],
  ["A10", "Mishandling of Exceptional Conditions"],
];

// stages: AI-DLC V2 stage slugs where the rule is checked. "source" = stated in the article;
// "suggested" = this page's own reading, shown as such.
const EXTENSIONS = [
  {
    id: "security", label: "Security baseline", category: "security/baseline",
    summary: "15 cross-cutting rules aligned with the OWASP Top 10 (2025). Shipped as a directional reference: each organisation is expected to adapt and test its own rules before relying on them.",
    question: "Should security extension rules be enforced for this project?",
    modes: [
      { id: "yes", label: "Yes", text: "enforce all SECURITY rules as blocking constraints" },
      { id: "no", label: "No", text: "skip all SECURITY rules" },
    ],
    partial: null,
    stageSource: "suggested",
    rules: [
      { id: "SECURITY-01", title: "Encryption at rest and in transit", owasp: ["A04"], stages: ["nfr-requirements", "nfr-design", "infrastructure-design"] },
      { id: "SECURITY-02", title: "Access logging on network intermediaries", owasp: ["A09"], stages: ["infrastructure-design", "observability-setup"] },
      { id: "SECURITY-03", title: "Application logging with PII protection", owasp: ["A09"], stages: ["nfr-design", "code-generation"] },
      { id: "SECURITY-04", title: "HTTP security headers for web applications", owasp: ["A02"], stages: ["nfr-design", "code-generation"] },
      { id: "SECURITY-05", title: "Input validation on all API parameters", owasp: ["A05"], stages: ["functional-design", "code-generation"] },
      { id: "SECURITY-06", title: "Least-privilege access policies", owasp: ["A01"], stages: ["infrastructure-design"],
        note: "Example criteria from the source: no wildcard actions or resources (unless documented as unavoidable), separate read and write statements, trust policies scoped to specific services." },
      { id: "SECURITY-07", title: "Restrictive network configuration", owasp: ["A02"], stages: ["infrastructure-design"] },
      { id: "SECURITY-08", title: "Application access control and IDOR prevention", owasp: ["A01"], stages: ["functional-design", "code-generation"] },
      { id: "SECURITY-09", title: "Hardening and misconfiguration prevention", owasp: ["A02"], stages: ["nfr-design", "infrastructure-design"] },
      { id: "SECURITY-10", title: "Software supply chain security", owasp: ["A03"], stages: ["nfr-requirements", "build-and-test", "ci-pipeline"] },
      { id: "SECURITY-11", title: "Secure design principles, including rate limiting", owasp: ["A06"], stages: ["nfr-design", "functional-design"] },
      { id: "SECURITY-12", title: "Authentication and credential management", owasp: ["A07"], stages: ["nfr-design", "code-generation"] },
      { id: "SECURITY-13", title: "Software and data integrity verification", owasp: ["A08"], stages: ["build-and-test", "ci-pipeline"] },
      { id: "SECURITY-14", title: "Alerting and monitoring", owasp: ["A09"], stages: ["observability-setup"] },
      { id: "SECURITY-15", title: "Exception handling and fail-safe defaults", owasp: ["A10"], stages: ["functional-design", "code-generation"] },
    ],
  },
  {
    id: "pbt", label: "Property-Based Testing", category: "testing/property-based",
    summary: "10 rules that make the AI define properties that must hold for all valid inputs, and let a framework search hundreds of generated inputs for a counterexample, shrinking it to the smallest failing case.",
    question: "Should property-based testing (PBT) rules be enforced for this project?",
    modes: [
      { id: "yes", label: "Yes", text: "enforce all PBT rules as blocking constraints" },
      { id: "partial", label: "Partial", text: "enforce PBT rules only for pure functions and serialization round-trips" },
      { id: "no", label: "No", text: "skip all PBT rules" },
    ],
    partial: ["PBT-02", "PBT-03", "PBT-07", "PBT-08", "PBT-09"],
    stageSource: "source",
    stageMap: [
      ["functional-design", "Property identification in design artifacts", ["PBT-01"]],
      ["nfr-requirements", "Framework selection in tech stack decisions", ["PBT-09"]],
      ["code-generation", "Planning: PBT test steps for identified properties; Generation: PBT tests alongside example-based tests", ["PBT-01", "PBT-02", "PBT-03", "PBT-04", "PBT-05", "PBT-06", "PBT-07", "PBT-08", "PBT-09", "PBT-10"]],
      ["build-and-test", "Seed logging and CI integration", ["PBT-08"]],
    ],
    patterns: [
      ["Round-trip", "f_inv(f(x)) == x", "Serialization, encoding, parsing"],
      ["Invariant", "measure(f(x)) == measure(x)", "Sort, map, filter, transform"],
      ["Idempotence", "f(f(x)) == f(x)", "Normalization, dedup, cache writes"],
      ["Commutativity", "f(g(x)) == g(f(x))", "Arithmetic, set operations"],
      ["Induction", "property on x implies property on x + element", "Recursive structures, trees"],
      ["Easy verification", "verify(solve(x)) == true", "Solvers, optimizers"],
      ["Oracle", "f(x) == oracle(x)", "Optimized vs brute-force"],
    ],
    rules: [
      { id: "PBT-01", title: "Property identification during design: every unit with business logic is analysed for testable properties" },
      { id: "PBT-02", title: "Round-trip properties for any operation with a logical inverse" },
      { id: "PBT-03", title: "Invariant verification for documented invariants" },
      { id: "PBT-04", title: "Idempotency proofs for operations that claim it" },
      { id: "PBT-05", title: "Oracle testing against reference implementations" },
      { id: "PBT-06", title: "Stateful property testing for components with mutable state" },
      { id: "PBT-07", title: "Generator quality: realistic, domain-specific, reusable generators that include edge cases" },
      { id: "PBT-08", title: "Shrinking and reproducibility: seeds logged, shrinking on, flaky failures investigated" },
      { id: "PBT-09", title: "Framework selection, for example Hypothesis for Python, fast-check for JavaScript/TypeScript" },
      { id: "PBT-10", title: "Complementary strategy: PBT adds to example-based tests; shrunk failures become regression tests" },
    ],
  },
  {
    id: "performance", label: "Performance (your own)", category: "performance/budgets", custom: true,
    summary: "A draft extension built on this page from the ideas the source suggests for custom extensions: latency budgets, bundle size limits and database query constraints. Not part of AI-DLC; edit it in Build your own.",
    question: "Should performance extension rules be enforced for this project?",
    modes: [
      { id: "yes", label: "Yes", text: "enforce all PERF rules as blocking constraints" },
      { id: "partial", label: "Partial", text: "enforce only the latency budget and query rules; the rest are advisory" },
      { id: "no", label: "No", text: "skip all PERF rules" },
    ],
    partial: ["PERF-01", "PERF-02", "PERF-04", "PERF-05"],
    stageSource: "suggested",
    rules: [
      { id: "PERF-01", title: "Latency budgets set", stages: ["nfr-requirements"],
        criteria: "Every user-facing action and API has a p95 latency budget in milliseconds, with the load it applies under." },
      { id: "PERF-02", title: "Latency budgets designed for", stages: ["nfr-design", "functional-design"],
        criteria: "The design names, per unit, what it spends of its budget on slow dependencies, retries and timeouts." },
      { id: "PERF-03", title: "Bundle size limit", stages: ["nfr-requirements", "build-and-test"],
        criteria: "Each web bundle has a size limit in kilobytes (compressed), and the build fails when it is exceeded." },
      { id: "PERF-04", title: "Database query constraints", stages: ["functional-design", "code-generation"],
        criteria: "No query without an index for its filter; no N+1 queries in loops; every list query is paginated with a maximum page size." },
      { id: "PERF-05", title: "Budgets tested", stages: ["build-and-test"],
        criteria: "Automated tests measure the latency budgets and query counts and fail when they are exceeded; results are logged." },
      { id: "PERF-06", title: "Budgets watched in production", stages: ["observability-setup", "performance-validation"],
        criteria: "Each budget has a metric and an alert set below the budget." },
    ],
  },
];

const ENFORCE = { blocking: { label: "Blocking", icon: "x", cls: "problem" }, advisory: { label: "Advisory", icon: "!", cls: "warning" },
  off: { label: "Off", icon: "-", cls: "next" } };
const STATE = { done: "Done", current: "In progress", waiting: "Waiting for you", next: "Coming up", skipped: "Not in this plan" };

let data = null;
let lastFingerprint = "";
const view = { ext: location.hash.slice(1) || "security", mode: {}, stage: null, owasp: null,
  draft: null };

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
function link(text, url) { const a = el("a", text); a.href = url; a.rel = "noopener noreferrer"; a.target = "_blank"; return a; }
function stageInfo(slug) { return ((data && data.stages.data) || []).find((s) => s.slug === slug) || { slug, name: slug, number: "" }; }
function extById(id) { return id === "performance" && view.draft ? view.draft : EXTENSIONS.find((e) => e.id === id); }
function copyButton(getText, label) {
  const b = el("button", label, "secondary");
  b.type = "button";
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(getText()); b.textContent = "Copied"; } catch { b.textContent = "Select and copy the text"; }
    setTimeout(() => { b.textContent = label; }, 2000);
  });
  return b;
}

function liveStates() {
  const list = (data && data.workflows && data.workflows.data) || [];
  const w = list.find((x) => x.active) || list[0];
  const states = {};
  if (!w) return { states, w: null };
  (w.checklist || []).forEach((c) => { states[c.slug] = c.state; });
  const act = data.activity && data.activity.data;
  if (act && act.currentState === "waiting" && states[act.currentStage] === "current") states[act.currentStage] = "waiting";
  return { states, w };
}

function enforcement(ext, ruleId) {
  const mode = view.mode[ext.id] || ext.modes[0].id;
  if (mode === "no") return "off";
  if (mode === "partial") return (ext.partial || []).includes(ruleId) ? "blocking" : "advisory";
  return "blocking";
}

// stage slug -> rule ids, from the stage map (PBT) or each rule's stages
function rulesByStage(ext) {
  const map = {};
  if (ext.stageMap) ext.stageMap.forEach(([slug, , ids]) => { map[slug] = [...new Set([...(map[slug] || []), ...ids])]; });
  ext.rules.forEach((r) => (r.stages || []).forEach((s) => { map[s] = [...new Set([...(map[s] || []), r.id])]; }));
  return map;
}

function badge(kind) { const e = ENFORCE[kind]; return el("span", "[" + e.icon + " " + e.label + "]", "mark " + e.cls); }

// --- page ----------------------------------------------------------------------------
function renderTabs() {
  const bar = document.getElementById("tabs");
  bar.replaceChildren();
  const tabs = [...EXTENSIONS.map((e) => ({ id: e.id, label: e.label })), { id: "build", label: "Build your own" }];
  tabs.forEach((t, i) => {
    const b = el("button", t.label);
    b.type = "button";
    b.id = "tab-" + t.id;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", t.id === view.ext ? "true" : "false");
    b.setAttribute("aria-controls", "panel");
    b.tabIndex = t.id === view.ext ? 0 : -1;
    b.addEventListener("click", () => show(t.id));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { show(tabs[(i + d + tabs.length) % tabs.length].id); document.getElementById("tab-" + view.ext).focus(); }
    });
    bar.append(b);
  });
}

function renderInstallNote(panel) {
  const p = el("p", undefined, "note warning");
  p.append("This AI-DLC install (" + (((data && data.install.data) || {}).stamp || {}).frameworkVersion + ") ships no extensions folder and no SECURITY or PBT rules. " +
    "The page shows the published extensions as a reference and maps them onto this workflow's stages; nothing here is enforced by AI-DLC yet. " +
    "In this version, project rules are kept in aidlc/spaces/default/memory/project.md (changed through AI-DLC's approval gates) and automatic checks in .kiro/sensors/.");
  panel.append(p);
}

function renderExtension(panel, ext) {
  panel.append(el("h2", ext.label + " extension"));
  panel.append(el("p", ext.summary));
  const src = el("p", "Source: ", "muted small");
  src.append(ext.custom ? "draft on this page, from the custom-extension ideas in " : "", link(SOURCE.name, SOURCE.url));
  if (ext.id === "security") src.append(" and ", link(OWASP.name, OWASP.url));
  src.append(". Content paraphrased.");
  panel.append(src);

  // opt-in question with enforcement mode
  const box = el("fieldset", undefined, "card optin");
  box.append(el("legend", "Opt-in question (asked during Requirements Analysis)"));
  box.append(el("p", ext.question));
  const mode = view.mode[ext.id] || ext.modes[0].id;
  ext.modes.forEach((m, i) => {
    const id = ext.id + "-mode-" + m.id;
    const lab = el("label", undefined, "radio-line");
    lab.htmlFor = id;
    const r = el("input");
    r.type = "radio"; r.name = ext.id + "-mode"; r.id = id; r.value = m.id; r.checked = mode === m.id;
    r.addEventListener("change", () => { view.mode[ext.id] = m.id; show(view.ext); document.getElementById(id)?.focus(); });
    lab.append(r, el("span", String.fromCharCode(65 + i) + ") " + m.label + " - " + m.text));
    box.append(lab);
  });
  box.append(el("p", "X) Other (please describe)", "muted small"));
  const counts = { blocking: 0, advisory: 0, off: 0 };
  ext.rules.forEach((r) => { counts[enforcement(ext, r.id)] += 1; });
  box.append(el("p", "With this choice: " + counts.blocking + " blocking, " + counts.advisory + " advisory, " + counts.off + " off." +
    " Blocking means a stage can't move on while a rule is not met; a rule that doesn't apply is marked N/A and doesn't block.", "small"));
  if (ext.partial) box.append(el("p", "Partial mode enforces " + ext.partial.join(", ") + "; the other rules become advisory.", "small"));
  panel.append(box);

  // stage map against this workflow
  renderStageMap(panel, ext);

  // rules table
  panel.append(el("h3", "Rules"));
  const t = el("table", undefined, "data");
  const head = ["ID", "Rule", ext.id === "security" ? "OWASP 2025" : "Checked at", "With your choice"];
  t.append(h("thead", null, h("tr", null, head.map((x) => el("th", x)))));
  const body = el("tbody");
  const byStage = rulesByStage(ext);
  ext.rules.forEach((r) => {
    const stages = Object.keys(byStage).filter((s) => byStage[s].includes(r.id));
    const tr = el("tr");
    if (view.owasp && !(r.owasp || []).includes(view.owasp)) tr.className = "dim";
    if (view.stage && !stages.includes(view.stage)) tr.className = "dim";
    const title = h("td", null, el("strong", r.title));
    if (r.criteria) title.append(el("p", "Criteria: " + r.criteria, "muted small"));
    if (r.note) title.append(el("p", r.note, "muted small"));
    tr.append(el("td", r.id), title,
      el("td", ext.id === "security" ? (r.owasp || []).join(", ") : stages.map((s) => stageInfo(s).name).join(", ")),
      h("td", null, badge(enforcement(ext, r.id))));
    body.append(tr);
  });
  t.append(body);
  panel.append(t);

  if (ext.id === "security") renderOwasp(panel, ext);
  if (ext.patterns) {
    panel.append(el("h3", "Property patterns (PBT-01)"));
    const pt = el("table", undefined, "data");
    pt.append(h("thead", null, h("tr", null, ["Pattern", "Test shape", "When to use"].map((x) => el("th", x)))));
    pt.append(h("tbody", null, ext.patterns.map(([a, b, c]) => h("tr", null, el("td", a), h("td", null, el("code", b)), el("td", c)))));
    panel.append(pt);
  }
}

function renderStageMap(panel, ext) {
  const { states, w } = liveStates();
  const byStage = rulesByStage(ext);
  const order = ((data && data.stages.data) || []).map((s) => s.slug).filter((s) => byStage[s]);
  panel.append(el("h3", "Where the rules apply" + (w ? " in " + w.id : "")));
  panel.append(el("p", ext.stageSource === "source"
    ? "Stage mapping as stated in the source, shown on AI-DLC V2's stage names."
    : "Suggested mapping onto AI-DLC V2 stages (this page's own reading; the source doesn't list stages per rule).", "muted small"));
  const ol = el("ol", undefined, "ext-stages");
  order.forEach((slug) => {
    const s = stageInfo(slug);
    const ids = byStage[slug];
    const blocking = ids.filter((id) => enforcement(ext, id) === "blocking").length;
    const state = states[slug];
    const li = el("li");
    const b = el("button", undefined, "ext-stage st-" + (state || "none") + (view.stage === slug ? " selected" : ""));
    b.type = "button";
    b.setAttribute("aria-pressed", view.stage === slug ? "true" : "false");
    b.append(h("span", "stage-title", el("span", s.number, "num"), el("strong", s.name)));
    b.append(el("span", w ? STATE[state] || "Not in this plan" : "No workflow", "small"));
    b.append(el("span", ids.length + " rule(s), " + blocking + " blocking", "small"));
    const mapRow = ext.stageMap && ext.stageMap.find((m) => m[0] === slug);
    if (mapRow) b.append(el("span", mapRow[1], "muted small"));
    if (state === "done" && blocking) b.append(el("span", "Already done: would need re-checking if this extension is turned on now", "mark warning small"));
    b.addEventListener("click", () => { view.stage = view.stage === slug ? null : slug; show(view.ext); });
    li.append(b);
    ol.append(li);
  });
  panel.append(ol);
  if (view.stage) panel.append(el("p", "Showing rules checked at " + stageInfo(view.stage).name + ". Click it again to show all.", "small"));
}

function renderOwasp(panel, ext) {
  panel.append(el("h3", "OWASP Top 10:2025 coverage"));
  const grid = el("div", undefined, "owasp-grid");
  OWASP_2025.forEach(([id, title]) => {
    const rules = ext.rules.filter((r) => (r.owasp || []).includes(id));
    const b = el("button", undefined, "card owasp" + (view.owasp === id ? " selected" : "") + (rules.length ? "" : " uncovered"));
    b.type = "button";
    b.setAttribute("aria-pressed", view.owasp === id ? "true" : "false");
    b.append(el("strong", id + ":2025 " + title));
    b.append(el("span", rules.length ? rules.map((r) => r.id).join(", ") : "No rule mapped", "small"));
    b.addEventListener("click", () => { view.owasp = view.owasp === id ? null : id; show(view.ext); });
    grid.append(b);
  });
  panel.append(grid);
  panel.append(el("p", "Rule-to-category mapping is this page's suggested reading from the rule titles; the source says the rules are aligned with OWASP 2025 but doesn't publish the mapping per rule.", "muted small"));
}

// --- build your own -------------------------------------------------------------------
function draftFrom(ext) {
  return JSON.parse(JSON.stringify({ ...ext, id: "performance" }));
}

function optInText(x) {
  return ["# " + x.label + " - opt-in", "", "**Question:** " + x.question, "",
    ...x.modes.map((m, i) => String.fromCharCode(65 + i) + ") " + m.label + " - " + m.text), "X) Other (please describe)", ""].join("\n");
}
function rulesText(x) {
  const lines = ["# " + x.label + " rules", "", x.summary, "", "Rules are blocking by default: a stage can't proceed while a rule's criteria aren't met.", ""];
  if (x.partial) lines.push("Partial mode enforces: " + x.partial.join(", ") + ". Other rules are advisory.", "");
  x.rules.forEach((r) => {
    lines.push("## " + r.id + ": " + r.title, "", "**Rule:** " + r.title + ".", "", "**Verification criteria:** " + (r.criteria || "(to be written)"),
      "", "**Applies at stages:** " + (r.stages || []).join(", "), "");
  });
  return lines.join("\n");
}

function renderBuild(panel) {
  if (!view.draft) view.draft = draftFrom(EXTENSIONS.find((e) => e.id === "performance"));
  const x = view.draft;
  panel.append(el("h2", "Build your own extension"));
  panel.append(el("p", "An extension is an opt-in question plus a rule file. Each rule has a unique ID, a clear statement, concrete verification criteria and the stages it applies to. Start from the Performance draft (latency budgets, bundle size limits, database query constraints) and change anything below; the files update as you type.", "muted"));

  const form = el("div", undefined, "card build-form");
  const field = (label, id, value, onInput, multi) => {
    const input = el(multi ? "textarea" : "input");
    input.id = id;
    if (multi) input.rows = 2;
    input.value = value;
    input.addEventListener("input", () => { onInput(input.value); refreshPreview(); });
    const lab = el("label", label);
    lab.htmlFor = id;
    form.append(lab, input);
  };
  field("Name", "b-label", x.label, (v) => { x.label = v; });
  field("Folder under extensions/", "b-cat", x.category, (v) => { x.category = v; });
  field("Opt-in question", "b-question", x.question, (v) => { x.question = v; });
  field("Summary", "b-summary", x.summary, (v) => { x.summary = v; }, true);
  panel.append(form);

  const stages = ((data && data.stages.data) || []).filter((s) => s.phase !== "initialization");
  x.rules.forEach((r, idx) => {
    const card = el("fieldset", undefined, "card rule-edit");
    card.append(el("legend", r.id));
    const t = el("input"); t.id = "r-title-" + idx; t.value = r.title;
    t.addEventListener("input", () => { r.title = t.value; refreshPreview(); });
    const tl = el("label", "Rule"); tl.htmlFor = t.id;
    const c = el("textarea"); c.id = "r-crit-" + idx; c.rows = 2; c.value = r.criteria || "";
    c.addEventListener("input", () => { r.criteria = c.value; refreshPreview(); });
    const cl = el("label", "Verification criteria"); cl.htmlFor = c.id;
    const blk = el("input"); blk.type = "checkbox"; blk.id = "r-partial-" + idx; blk.checked = (x.partial || []).includes(r.id);
    blk.addEventListener("change", () => {
      x.partial = blk.checked ? [...new Set([...(x.partial || []), r.id])] : (x.partial || []).filter((p) => p !== r.id);
      refreshPreview();
    });
    const bl = el("label", " Blocking in Partial mode", "inline"); bl.htmlFor = blk.id;
    const sel = el("select"); sel.id = "r-stages-" + idx; sel.multiple = true; sel.size = 5;
    stages.forEach((s) => { const o = new Option(s.number + " " + s.name, s.slug); o.selected = (r.stages || []).includes(s.slug); sel.append(o); });
    sel.addEventListener("change", () => { r.stages = [...sel.selectedOptions].map((o) => o.value); refreshPreview(); });
    const sl = el("label", "Applies at stages (Ctrl+click for several)"); sl.htmlFor = sel.id;
    const remove = el("button", "Remove rule", "secondary"); remove.type = "button";
    remove.addEventListener("click", () => { x.rules.splice(idx, 1); show("build"); });
    card.append(tl, t, cl, c, h("div", "row", blk, bl), sl, sel, remove);
    panel.append(card);
  });
  const add = el("button", "Add rule", "secondary"); add.type = "button";
  add.addEventListener("click", () => {
    const prefix = (x.rules[0] && x.rules[0].id.split("-")[0]) || "RULE";
    x.rules.push({ id: prefix + "-" + String(x.rules.length + 1).padStart(2, "0"), title: "New rule", criteria: "", stages: [] });
    show("build");
  });
  const reset = el("button", "Start again from the Performance draft", "secondary"); reset.type = "button";
  reset.addEventListener("click", () => { view.draft = null; show("build"); });
  panel.append(h("div", "row", add, reset));

  const folder = "extensions/" + (x.category || "your-category/your-rules");
  const base = (x.category || "your-rules").split("/").pop();
  const optPre = el("pre", "", "preview");
  const rulesPre = el("pre", "", "preview");
  function refreshPreview() {
    optPre.textContent = optInText(x);
    rulesPre.textContent = rulesText(x);
    const perfTab = document.getElementById("tab-performance");
    if (perfTab) perfTab.textContent = x.label;
  }
  refreshPreview();
  panel.append(el("h3", folder + "/" + base + ".opt-in.md"), optPre, copyButton(() => optInText(x), "Copy opt-in file"));
  panel.append(el("h3", folder + "/" + base + ".md"), rulesPre, copyButton(() => rulesText(x), "Copy rules file"));
  panel.append(el("p", "These files follow the published extension layout. This AI-DLC version has no extensions folder, so copying them in does nothing on its own; the Performance tab already shows your draft against this workflow's stages.", "muted small"));
}

// --- show, load ------------------------------------------------------------------------
function show(id) {
  const next = [...EXTENSIONS.map((e) => e.id), "build"].includes(id) ? id : "security";
  if (next !== view.ext) { view.stage = null; view.owasp = null; }
  view.ext = next;
  history.replaceState(null, "", "#" + view.ext);
  renderTabs();
  const panel = document.getElementById("panel");
  panel.setAttribute("aria-labelledby", "tab-" + view.ext);
  panel.replaceChildren();
  if (!data) return panel.append(el("p", "Loading...", "muted"));
  renderInstallNote(panel);
  if (view.ext === "build") renderBuild(panel);
  else renderExtension(panel, extById(view.ext));
}

async function load() {
  const updated = document.getElementById("updated");
  try {
    const reply = await (await fetch("/api/v1/explorer")).json();
    if (!reply.ok) throw new Error(reply.error ? reply.error.message : "unknown error");
    const { generatedAt, ...rest } = reply.data;
    const fp = JSON.stringify([rest.workflows, rest.activity, rest.stages]);
    const changed = fp !== lastFingerprint;
    lastFingerprint = fp;
    data = reply.data;
    updated.textContent = "Updated " + generatedAt;
    const install = (data.install && data.install.data) || {};
    document.getElementById("install-line").textContent = "AI-DLC " + ((install.stamp || {}).frameworkVersion || "") + " - " + (install.project || "");
    const typing = document.activeElement && /^(b-|r-)/.test(document.activeElement.id || "");
    if (changed && !typing) show(view.ext);
  } catch (err) {
    updated.textContent = "Couldn't refresh: " + err.message;
    if (!data) show(view.ext);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("refresh").addEventListener("click", load);
  show(view.ext);
  load();
  setInterval(() => { if (document.visibilityState === "visible") load(); }, 5000);
});
