"use strict";

// All text from the server is shown with textContent, never innerHTML.

async function api(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const response = await fetch(path, options);
    return await response.json();
  } catch (err) {
    return { ok: false, error: { code: "OFFLINE", message: "The dashboard server isn't answering.", fix: "Check the server window is still running, then try again." } };
  }
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function copyButton(text, label) {
  const button = el("button", label || "Copy", "secondary");
  button.type = "button";
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Select and copy the text above";
    }
    setTimeout(() => { button.textContent = label || "Copy"; }, 2000);
  });
  return button;
}

function showError(target, error) {
  target.replaceChildren();
  target.append(el("p", "Problem: " + error.message, "mark problem"));
  if (error.fix) target.append(el("p", error.fix));
}

// --- folder check as the person types ------------------------------------------
async function checkFolder(card) {
  const mode = card.dataset.mode;
  const input = card.querySelector(".path");
  const note = card.querySelector(".note");
  const runButton = card.querySelector(".run");
  const path = input.value.trim();
  note.className = "note";
  if (!path) {
    note.textContent = "";
    runButton.disabled = true;
    return;
  }
  const reply = await api("POST", "/api/v1/check", { path, mode });
  if (!reply.ok) {
    note.textContent = reply.error.message;
    note.classList.add("problem");
    runButton.disabled = true;
    return;
  }
  const info = reply.data;
  if (info.problem) {
    note.textContent = info.problem.message + " " + info.problem.fix;
    note.classList.add("problem");
    runButton.disabled = true;
    return;
  }
  runButton.disabled = false;
  if (!info.exists) {
    note.textContent = "New folder: it will be created.";
  } else if (info.setUp) {
    note.textContent = "AI-DLC is already set up here.";
    note.classList.add("pass");
  } else {
    note.textContent = "AI-DLC isn't set up here yet; you'll get the setup command.";
    note.classList.add("warning");
  }
}

// --- scope (plan) picker ---------------------------------------------------------
const AUTO = ""; // "Let AI-DLC choose": no --scope in the command
const STATE_CLASS = { "Not started": "next", "In progress": "warning", "Done": "pass" };
const PHASE_ORDER = ["initialization", "ideation", "inception", "construction", "operation"];

function agentShort(name) { return (name || "").replace(/^aidlc-/, "").replace(/-agent$/, "").replace(/-/g, " "); }

function stateMark(state) {
  const icon = { "Not started": "-", "In progress": ">", "Done": "v" }[state] || "-";
  return el("span", "[" + icon + " " + state + "]", "mark " + (STATE_CLASS[state] || ""));
}

// Same rules as the server: spaces collapse, 500-character cut, quotes escaped.
function previewCommand(description, scope) {
  const prefix = scope ? "/aidlc --scope " + scope : "/aidlc";
  let text = (description || "").split(/\s+/).filter(Boolean).join(" ");
  if (!text) return prefix;
  if (text.length > 500) text = text.slice(0, 500).trimEnd();
  return prefix + ' "' + text.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
}

function updatePreview(card) {
  card.querySelector(".preview").textContent = previewCommand(card.querySelector(".desc").value, card.scope);
}

async function loadScopes(card) {
  const reply = await api("POST", "/api/v1/scopes", { path: card.querySelector(".path").value.trim(), mode: card.dataset.mode });
  const list = card.querySelector(".scope-list");
  if (!reply.ok) {
    if (!card.scopeData) showError(list, reply.error);
    return;
  }
  const fingerprint = JSON.stringify(reply.data);
  if (fingerprint === card.scopeFingerprint) return; // nothing changed: keep focus and scroll
  card.scopeFingerprint = fingerprint;
  card.scopeData = reply.data;
  if (card.scope === undefined) card.scope = reply.data.suggested;
  if (card.scope && !reply.data.scopes.some((s) => s.name === card.scope)) card.scope = reply.data.suggested;
  renderScopes(card);
}

function renderScopes(card) {
  const data = card.scopeData;
  const list = card.querySelector(".scope-list");
  const hadFocus = list.contains(document.activeElement) ? document.activeElement.value : null;
  list.replaceChildren();
  const options = [{ name: AUTO, label: "Let AI-DLC choose", stageCount: null, status: null }, ...data.scopes];
  options.forEach((s) => {
    const id = card.dataset.mode + "-scope-" + (s.name || "auto");
    const tile = el("label", undefined, "scope-tile" + (card.scope === s.name ? " selected" : ""));
    tile.htmlFor = id;
    const radio = el("input");
    radio.type = "radio";
    radio.name = card.dataset.mode + "-scope";
    radio.id = id;
    radio.value = s.name;
    radio.checked = card.scope === s.name;
    radio.addEventListener("change", () => { card.scope = s.name; renderScopes(card); updatePreview(card); });
    const head = el("span", undefined, "scope-head");
    head.append(el("strong", s.label || s.name));
    if (s.name === data.suggested) head.append(el("span", "Suggested", "tag accent"));
    tile.append(radio, head);
    if (s.stageCount !== null) tile.append(el("span", s.stageCount + " stages", "muted small"));
    if (s.status) tile.append(stateMark(s.status.state));
    list.append(tile);
  });
  if (hadFocus !== null) list.querySelector('input[value="' + CSS.escape(hadFocus) + '"]')?.focus();
  renderScopeDetail(card);
}

function renderScopeDetail(card) {
  const detail = card.querySelector(".scope-detail");
  const data = card.scopeData;
  detail.replaceChildren();
  const s = data.scopes.find((x) => x.name === card.scope);
  if (!s) {
    detail.append(el("p", "AI-DLC reads what you describe and proposes a plan for you to approve before anything runs.", "muted"));
    const started = data.workflows.filter((w) => !w.finished);
    if (started.length) detail.append(el("p", "Already in this folder: " + started.map((w) => w.id + " (" + w.scope + ", " + w.completed + " of " + w.total + ")").join("; ")));
    return;
  }
  detail.append(el("h3", s.name + (s.description ? ": " + s.description : "")));
  const status = el("p");
  status.append(stateMark(s.status.state), " " + s.status.text);
  detail.append(status);
  if (s.status.state === "In progress") {
    detail.append(el("p", "Running Run AIDLC again with this plan opens Kiro on the folder; in the chat, /aidlc carries on that work rather than starting over.", "muted small"));
  }

  const phases = el("p", "Stages by phase: " + PHASE_ORDER.filter((p) => s.phases[p] && p !== "initialization")
    .map((p) => p + " " + s.phases[p]).join(", ") + " (plus 3 setup steps)", "small");
  detail.append(phases);

  const details = el("details");
  details.open = !!card.stagesOpen;
  details.addEventListener("toggle", () => { card.stagesOpen = details.open; });
  details.append(el("summary", "Stages in this plan"));
  const ol = el("ol", undefined, "stage-chips");
  s.stages.filter((st) => st.phase !== "initialization").forEach((st) => {
    const li = el("li", undefined, st.runs ? "runs" : "skipped");
    li.append(el("span", st.number + " " + st.name));
    li.append(el("span", st.runs ? (st.lead ? " - " + agentShort(st.lead) + (st.reviewer ? ", reviewed by " + agentShort(st.reviewer) : "") : "")
      : " - skipped" + (st.reason ? " (" + st.reason + ")" : ""), "muted"));
    ol.append(li);
  });
  details.append(ol);
  detail.append(details);

  const agents = el("p", undefined, "small");
  agents.append(el("span", "Agents in this plan (" + s.agents.length + "): "));
  agents.append(el("span", s.agents.map(agentShort).join(", ")));
  detail.append(agents);
}

// --- Run AIDLC -------------------------------------------------------------------
async function runAidlc(card) {
  const mode = card.dataset.mode;
  const path = card.querySelector(".path").value.trim();
  const description = card.querySelector(".desc").value;
  const scope = card.scope || "";
  const button = card.querySelector(".run");
  const result = card.querySelector(".result");

  button.disabled = true;
  button.textContent = "Running...";
  result.replaceChildren(el("p", "Opening Kiro IDE..."));

  const reply = await api("POST", "/api/v1/run", { path, mode, description, scope });
  button.disabled = false;
  button.textContent = "Run AIDLC";

  if (!reply.ok) {
    showError(result, reply.error);
    return;
  }
  const data = reply.data;
  result.replaceChildren();
  result.append(el("p", "Done: Kiro IDE is opening on " + data.path, "mark pass"));

  const steps = el("ol");
  data.steps.forEach((step) => steps.append(el("li", step)));
  result.append(steps);

  if (data.needsSetup) {
    result.append(el("p", "1. Set up AI-DLC (run once in a terminal in that folder):", "mark warning"));
    result.append(el("pre", data.setupCommand));
    result.append(copyButton(data.setupCommand, "Copy setup command"));
  }
  result.append(el("p", (data.needsSetup ? "2. " : "") + "Paste this into the Kiro chat:", "mark"));
  result.append(el("pre", data.startCommand));
  result.append(copyButton(data.startCommand, "Copy start command"));
}

// --- wire up ---------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".card").forEach((card) => {
    let timer = null;
    const input = card.querySelector(".path");
    card.querySelector(".run").disabled = true;
    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => { checkFolder(card); loadScopes(card); }, 300);
    });
    card.querySelector(".desc").addEventListener("input", () => updatePreview(card));
    card.querySelector(".run").addEventListener("click", () => runAidlc(card));
    loadScopes(card).then(() => updatePreview(card));
  });
  // Keep each plan's status current while the page is open.
  setInterval(() => {
    if (document.visibilityState === "visible") document.querySelectorAll(".card").forEach((card) => loadScopes(card));
  }, 5000);
});
