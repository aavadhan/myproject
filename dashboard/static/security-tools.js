"use strict";

// Security tools panel: read-only status of the installed scanners and their MCP servers.

(() => {
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = String(text); if (cls) n.className = cls; return n; };

  async function load() {
    const box = document.getElementById("sec-tools-table");
    let r;
    try { r = await (await fetch("/api/v1/security-tools")).json(); }
    catch { box.replaceChildren(el("p", "The dashboard server isn't answering.", "note problem")); return; }
    const d = r.data;
    document.getElementById("sec-tools-root").textContent = d.root;
    if (!d.found) { box.replaceChildren(el("p", "No tools list found (tools.json). Nothing is installed yet.", "note warning")); return; }
    const t = el("table", undefined, "data");
    const head = el("tr");
    ["Type", "Tool", "Version", "Installed", "MCP server", "Run it with", "Verified by"].forEach((h) => head.append(el("th", h)));
    t.append(el("thead")); t.tHead.append(head);
    const body = el("tbody");
    d.tools.forEach((x) => {
      const tr = el("tr");
      tr.append(el("td", x.category), el("td", x.name), el("td", x.version));
      tr.append(el("td", x.installed ? "[v] Yes" : "[x] Missing", "mark " + (x.installed ? "pass" : "problem")));
      tr.append(el("td", x.mcpState, "mark " + (/^On/.test(x.mcpState) ? "pass" : /No official/.test(x.mcpState) ? "next" : "warning")));
      const run = el("td"); run.append(el("code", x.launcher || x.program)); tr.append(run);
      tr.append(el("td", x.verified, "small muted"));
      body.append(tr);
    });
    t.append(body);
    const ok = d.tools.filter((x) => x.installed).length;
    box.replaceChildren(el("p", ok + " of " + d.tools.length + " installed. MCP servers are read from " + d.settingsFile + ".", "small"), t);
  }

  load();
})();
