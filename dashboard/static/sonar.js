"use strict";

// SonarQube MCP panel: shows the entry's state and saves the non-secret values.
// The token is never typed here; Kiro reads it from SONARQUBE_TOKEN.

(() => {
  const $ = (id) => document.getElementById(id);
  const LABELS = {
    javaFound: "Java 21 or newer on PATH",
    jarPresent: "SonarQube MCP server program downloaded",
    entryPresent: "Entry in your Kiro MCP settings",
    tokenFromEnv: "Token read from SONARQUBE_TOKEN (not stored in the file)",
    tokenSet: "SONARQUBE_TOKEN is set for your account",
    valuesFilled: "Connection values filled in",
  };

  async function call(method, body) {
    const opts = { method, headers: {} };
    if (body) { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
    try { return await (await fetch("/api/v1/sonarqube", opts)).json(); }
    catch { return { ok: false, error: { message: "The dashboard server isn't answering.", fix: "Check the server window is still running." } }; }
  }

  function mode() { return document.querySelector('input[name="sonar-mode"]:checked').value; }
  function showFields() {
    $("sonar-cloud-fields").hidden = mode() !== "cloud";
    $("sonar-server-fields").hidden = mode() !== "server";
  }

  function render(s) {
    const state = $("sonar-state");
    const text = {
      Ready: "Ready: switched on. Kiro connects to it from the MCP Servers view; reconnect there if it doesn't start.",
      Off: "Filled in but switched off.",
      Incomplete: "Switched on, but something below is missing, so Kiro can't connect yet.",
      Placeholder: "Placeholder only: fill in your connection below.",
    }[s.state] || s.state;
    state.textContent = "[" + (s.state === "Ready" ? "v" : "!") + " " + s.state + "] " + text;
    state.className = "now-banner" + (s.state === "Ready" ? "" : " waiting");
    const list = $("sonar-checks");
    list.replaceChildren();
    Object.entries(LABELS).forEach(([k, label]) => {
      const li = document.createElement("li");
      const ok = s.checks[k];
      li.textContent = (ok ? "[v] " : "[x] ") + label;
      li.className = ok ? "mark pass" : "mark problem";
      list.append(li);
    });
    const file = document.createElement("li");
    file.textContent = "Settings file: " + s.settingsFile + " (server " + s.version + ")";
    file.className = "muted small";
    list.append(file);
    if (s.mode) {
      $(s.mode === "cloud" ? "sonar-cloud" : "sonar-server").checked = true;
      if (s.org) $("sonar-org").value = s.org;
      if (s.region) $("sonar-region").value = s.region;
      if (s.url) $("sonar-url").value = s.url;
      showFields();
    }
  }

  async function refresh() {
    const r = await call("GET");
    if (r.ok) render(r.data);
    else $("sonar-state").textContent = "Couldn't read the settings: " + r.error.message;
  }

  async function save(enable) {
    const body = mode() === "cloud"
      ? { mode: "cloud", org: $("sonar-org").value, region: $("sonar-region").value, enable }
      : { mode: "server", url: $("sonar-url").value, enable };
    const out = $("sonar-result");
    const r = await call("POST", body);
    out.replaceChildren();
    const p = document.createElement("p");
    if (r.ok) {
      p.textContent = enable ? "Saved and switched on. Kiro reloads MCP settings on its own." : "Saved.";
      p.className = "mark pass";
      render(r.data);
    } else {
      p.textContent = "Problem: " + r.error.message + " " + (r.error.fix || "");
      p.className = "mark problem";
    }
    out.append(p);
  }

  document.querySelectorAll('input[name="sonar-mode"]').forEach((i) => i.addEventListener("change", showFields));
  $("sonar-enable").addEventListener("click", () => save(true));
  $("sonar-save").addEventListener("click", () => save(false));
  $("sonar-off").addEventListener("click", async () => {
    const s = await call("GET");
    if (!s.ok || !s.data.mode) return refresh();
    save(false);
  });
  refresh();
})();
