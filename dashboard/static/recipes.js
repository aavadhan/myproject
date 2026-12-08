"use strict";

// Start page: in-page folder browser, and two Kiro IDE workflow recipes for AI-DLC V2
// (Investigate and explain; Deliver a feature) built from fixed multiple-choice questions.
// Read-only: the browser only lists folders; nothing here runs a program.
// All text is set with textContent; no HTML is ever parsed from strings.

(() => {
  const $ = (id) => document.getElementById(id);
  function el(tag, text, className) {
    const n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = String(text);
    if (className) n.className = className;
    return n;
  }
  async function getJson(url) {
    try { return await (await fetch(url)).json(); }
    catch { return { ok: false, error: { message: "The dashboard server isn't answering.", fix: "Check the server window is still running." } }; }
  }

  // --- folder browser -------------------------------------------------------------
  const dlg = $("folder-dialog");
  let target = null, opener = null, here = null;

  async function openFolder(path) {
    const reply = await getJson("/api/v1/folders" + (path ? "?path=" + encodeURIComponent(path) : ""));
    const note = $("folder-note");
    if (!reply.ok) { note.textContent = reply.error.message + " " + (reply.error.fix || ""); note.className = "note problem"; return; }
    note.textContent = ""; note.className = "note";
    here = reply.data;
    $("folder-current").textContent = here.path;
    const drive = $("folder-drive");
    drive.replaceChildren(...here.drives.map((d) => new Option(d, d)));
    drive.value = here.drives.find((d) => here.path.toUpperCase().startsWith(d.toUpperCase())) || here.drives[0];
    $("folder-up").disabled = !here.parent;
    const list = $("folder-list");
    list.replaceChildren();
    if (!here.folders.length) list.append(el("li", "No folders here.", "muted"));
    here.folders.forEach((name) => {
      const li = el("li");
      const b = el("button", name, "folder-item"); b.type = "button";
      const full = here.path.replace(/[\\/]+$/, "") + "\\" + name;
      b.addEventListener("click", () => openFolder(full));
      li.append(b); list.append(li);
    });
    list.querySelector("button")?.focus();
  }

  function showBrowser(card) {
    target = card.querySelector(".path");
    opener = card.querySelector(".browse");
    dlg.showModal();
    openFolder(target.value.trim() || "");
  }
  function closeBrowser(choose) {
    if (choose && here) {
      target.value = here.path;
      target.dispatchEvent(new Event("input", { bubbles: true })); // runs the folder check and plan status
    }
    dlg.close();
    opener?.focus();
  }

  $("folder-up").addEventListener("click", () => here && here.parent && openFolder(here.parent));
  $("folder-drive").addEventListener("change", (e) => openFolder(e.target.value));
  $("folder-choose").addEventListener("click", () => closeBrowser(true));
  $("folder-cancel").addEventListener("click", () => closeBrowser(false));
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeBrowser(false); });
  document.querySelectorAll(".card[data-mode]").forEach((card) => {
    card.querySelector(".browse").addEventListener("click", () => showBrowser(card));
  });

  // --- recipes ---------------------------------------------------------------------
  // Every question has fixed options so answers are always given in the same words.
  const RECIPES = [
    {
      id: "investigate",
      label: "Investigate and explain",
      recipe: "bundled://investigate",
      summary: "A read-only look at the code that answers your questions and writes a findings report. Nothing in the code is changed.",
      questions: [
        { id: "goal", q: "What do you want to find out?", options: [
          "How the code is organised (architecture and main parts)",
          "How one feature or flow works, end to end",
          "Why a bug happens (find the cause, no fix)",
          "Where the risks and technical debt are",
          "What a planned change would touch",
        ] },
        { id: "depth", q: "How deep should it go?", options: [
          "Quick overview (main folders and entry points)",
          "Standard (each main part and how they connect)",
          "Deep (down to functions, data shapes and edge cases)",
        ] },
        { id: "areas", q: "Which areas should it cover?", multi: true, options: [
          "Code structure", "Data flow and state", "Dependencies and versions", "Tests and coverage",
          "Security", "Performance", "Build and deployment",
        ] },
        { id: "output", q: "How should the answer come back?", options: [
          "A written report with file references",
          "A report plus a diagram (Mermaid with a text version)",
          "Short answers to my question list",
        ] },
      ],
      text: [{ id: "question", label: "Your specific questions (optional)", placeholder: "For example: where is the session timeout set, and what uses it?" }],
      build: (a, folder) => [
        "Run the investigate recipe (" + "bundled://investigate) on this codebase. This is read-only: change no files.",
        "",
        "## Target",
        "- Folder: " + folder,
        "",
        "## What to find out",
        "- Goal: " + a.goal,
        "- Depth: " + a.depth,
        "- Areas: " + a.areas.join("; "),
        a.question ? "- Specific questions: " + a.question : null,
        "",
        "## Output",
        "- Format: " + a.output,
        "- Write the report to " + folder.replace(/[\\/]+$/, "") + "\\.agents\\tasks\\investigate-report.md",
        "- For every claim, name the file (and line where useful) it comes from; mark anything you could not confirm as unverified.",
      ],
    },
    {
      id: "feature",
      label: "Deliver a feature",
      recipe: "bundled://feature-pipeline",
      summary: "Requirements, a reviewed design, a plan, then build and review in a loop, ending with a check that must pass. Each answer below becomes part of the requirements, so the workflow starts from the same shape every time.",
      questions: [
        { id: "kind", q: "What kind of change is it?", options: [
          "A new feature", "A change to an existing feature", "An integration with another system", "A user-interface change only",
        ] },
        { id: "users", q: "Who is it for?", options: [
          "End users of the product", "Administrators or operators", "Developers (an API or library)", "Another system",
        ] },
        { id: "size", q: "How big is it?", options: [
          "Small (a few files, one part)", "Medium (several files across two or three parts)", "Large (many files, new architecture or several subsystems)",
        ] },
        { id: "inputs", q: "How should requirements be settled?", options: [
          "Ask me multiple-choice questions first and wait for my answers",
          "Use the description below and list any assumptions for me to confirm",
        ] },
        { id: "testing", q: "How should it be tested?", options: [
          "Test-first (write each test before the code)", "Tests after each part is built", "Keep the existing tests passing and add tests for the new behaviour",
        ] },
        { id: "quality", q: "Which checks matter most?", multi: true, options: [
          "Security (OWASP Top 10)", "Accessibility (WCAG 2.1 AA)", "Performance targets", "Backwards compatibility", "Documentation updated",
        ] },
        { id: "worktree", q: "Where should the work happen?", options: [
          "In a separate git worktree, merged back at the end", "Directly in the project folder (no git)",
        ] },
      ],
      text: [
        { id: "description", label: "Describe the feature", required: true, placeholder: "For example: let users export their order history as CSV" },
        { id: "done", label: "The check that proves it is done", required: true, placeholder: "For example: python -m unittest discover -s tests" },
      ],
      build: (a, folder) => [
        "Run the feature-pipeline recipe (bundled://feature-pipeline) with workdir " + folder + ".",
        "",
        "## Task",
        a.description,
        "",
        "## Requirements answers (fixed choices)",
        "- Kind of change: " + a.kind,
        "- For: " + a.users,
        "- Size: " + a.size + (/Large/.test(a.size) ? " - this is heavy: plan carefully before building" : ""),
        "- Requirements: " + a.inputs,
        "- Testing: " + a.testing,
        "- Checks that matter most: " + (a.quality.length ? a.quality.join("; ") : "none beyond the defaults"),
        "- Where: " + a.worktree,
        "",
        "## Done when",
        "- This check passes: " + a.done,
        "- Every requirement above is met or listed as not met with the reason.",
        "",
        "## Ground rules",
        "- Ask before changing anything outside this task.",
        "- Keep questions multiple-choice with an Other option, and record each answer.",
      ],
    },
    {
      id: "scan",
      label: "Code scan (SAST + SCA)",
      recipe: "a Kiro workflow (described in the prompt)",
      summary: "Semgrep Community Edition finds insecure coding patterns and application security flaws (SAST). OWASP Dependency-Check finds known vulnerabilities in third-party Maven dependencies, including transitive ones (SCA). The workflow stops at each finding for you to mark Pass or Fail, then writes a report. It changes no code.",
      questions: [
        { id: "tools", q: "Which scans should run?", multi: true, options: [
          "Semgrep CE (SAST: insecure code patterns)",
          "OWASP Dependency-Check (SCA: known vulnerabilities in Maven dependencies)",
        ] },
        { id: "rules", q: "Which Semgrep rules?", options: [
          "OWASP Top 10 (p/owasp-top-ten)",
          "Broad security audit (p/security-audit)",
          "Semgrep's default set (p/default)",
          "Not running Semgrep",
        ] },
        { id: "build", q: "Where are the Maven dependencies?", options: [
          "pom.xml files in the folder (resolve transitive dependencies with Maven)",
          "Already-built JARs in target/ or lib/ folders",
          "Not running Dependency-Check",
        ] },
        { id: "threshold", q: "Which findings go to you for review?", options: [
          "High and Critical only (Semgrep ERROR; CVSS 7.0 and above)",
          "Medium and above (Semgrep WARNING and ERROR; CVSS 4.0 and above)",
          "Every finding",
        ] },
        { id: "batch", q: "How should findings come to you?", options: [
          "One finding at a time",
          "Grouped by rule or by vulnerable library (one decision per group)",
        ] },
        { id: "install", q: "If a scanner isn't installed?", options: [
          "Stop and tell me what to install; install nothing",
          "Ask me before installing it, pinned to one exact version",
        ] },
      ],
      text: [{ id: "exclude", label: "Folders to leave out (optional)", placeholder: "For example: node_modules, test-data, .aidlc-engine" }],
      build: (a, folder) => {
        const base = folder.replace(/[\\/]+$/, "");
        const semgrep = a.tools.some((t) => /Semgrep/.test(t)) && !/Not running/.test(a.rules);
        const depcheck = a.tools.some((t) => /Dependency-Check/.test(t)) && !/Not running/.test(a.build);
        const ruleset = (a.rules.match(/\((p\/[a-z-]+)\)/) || [])[1] || "p/owasp-top-ten";
        return [
          "Run a code scan workflow on " + folder + ". This is a scan and review only: change no source, build or configuration file.",
          "",
          "## Scans",
          semgrep ? "- SAST: Semgrep Community Edition, rules " + ruleset + ". Example: semgrep scan --config " + ruleset + " --json --output " + base + "\\.agents\\tasks\\scan\\semgrep.json" + (a.exclude ? " (exclude: " + a.exclude + ")" : "") : "- SAST: not run",
          depcheck ? "- SCA: OWASP Dependency-Check on " + (/pom/.test(a.build) ? "the Maven pom.xml files, including transitive dependencies" : "the built JARs") + ". Example: dependency-check --scan " + folder + " --format JSON --out " + base + "\\.agents\\tasks\\scan" : "- SCA: not run",
          "- Write all scanner output under " + base + "\\.agents\\tasks\\scan\\ and nowhere else.",
          "- If a scanner is missing: " + a.install + ". Dependency-Check downloads vulnerability data from the internet on first run; ask me before that download.",
          "",
          "## Human review (required)",
          "- Send me for review: " + a.threshold + ".",
          "- Review unit: " + a.batch + ".",
          "- For each one, show: ID, tool, rule or CVE, severity, file and line (or library and version), a short explanation, and a suggested fix. Then ask exactly:",
          "  Pass or Fail?",
          "  A. Pass - accepted risk or false positive (ask me for the reason)",
          "  B. Fail - must be fixed",
          "  X. Other (please specify)",
          "- Pause and wait for my answer each time. Never decide Pass or Fail for me. Record my answer and reason in my own words.",
          "- Findings below the threshold are listed in the report without review.",
          "",
          "## Final report",
          "- Write " + base + "\\.agents\\tasks\\scan\\scan-report.md with:",
          "  - scanners, versions, rules and the exact commands run",
          "  - totals by tool and severity, and Pass / Fail / not reviewed counts",
          "  - a table of every reviewed finding with my decision and reason",
          "  - the Fail list as fix work, highest severity first",
          "  - an overall result: FAIL if any finding is marked Fail, otherwise PASS",
          "- Then summarize the result here.",
        ];
      },
    },
    {
      id: "guardrails",
      label: "Guardrails scan (NeMo)",
      recipe: "a Kiro workflow (described in the prompt)",
      summary: "NVIDIA NeMo Guardrails, local rails only, checks what AI agents produce in the Construction phase (secrets and personal data, injection patterns) and the prompts sent to agents (instructions that try to override their rules). Nothing is sent to an AI provider. Each finding stops for you to mark Pass or Fail, then a report is written.",
      questions: [
        { id: "what", q: "What should be scanned?", options: [
          "One Unit's Construction output (its design documents and the code it produced)",
          "The project's code folder",
          "Prompts and briefs sent to agents",
          "Everything above",
        ] },
        { id: "rails", q: "Which checks?", multi: true, options: [
          "Secrets and personal data in AI-generated files",
          "Instructions that try to override an agent's rules (in prompts and briefs)",
          "Injection patterns: code, SQL, template, cross-site scripting",
        ] },
        { id: "threshold", q: "Which findings go to you for Pass or Fail?", options: [
          "Critical only (keys and tokens)",
          "High and above",
          "Medium and above (the policy default)",
          "Every finding",
        ] },
        { id: "batch", q: "How should findings come to you?", options: [
          "One finding at a time",
          "Grouped by rule (one decision per rule)",
        ] },
        { id: "when", q: "When should it run?", options: [
          "After each Construction stage of each Unit",
          "After Code Generation of each Unit",
          "Once, now",
        ] },
      ],
      text: [{ id: "unit", label: "Unit or paths to scan (optional)", placeholder: "For example: u1-core, or dashboard\\ and .agents\\tasks\\" }],
      build: (a, folder) => {
        const base = folder.replace(/[\\/]+$/, "");
        const py = "%LOCALAPPDATA%\\security-tools\\nemo-guardrails-venv\\Scripts\\python.exe";
        const out = /prompt/i.test(a.rails.join(" ")) ? "input" : "output";
        const mode = a.rails.some((r) => /override/.test(r)) && a.rails.some((r) => /Secrets|Injection/.test(r)) ? "both" : out;
        const thr = { "Critical only (keys and tokens)": "critical", "High and above": "high", "Medium and above (the policy default)": "medium", "Every finding": "low" }[a.threshold] || "medium";
        return [
          "Run a NeMo Guardrails scan workflow on " + folder + ". This is a scan and review only: change no source, design or configuration file.",
          "",
          "## What to scan",
          "- Target: " + a.what + (a.unit ? " - " + a.unit : ""),
          "- Checks: " + a.rails.join("; "),
          "- When: " + a.when + ". At each of those points, run the scan, then pause for my review before the AI-DLC stage gate is answered.",
          "",
          "## How to run it (local only)",
          "- Command for each target path: " + py + " " + base + "\\guardrails\\scan.py --target <path> --mode " + mode + " --threshold " + thr + " --out " + base + "\\.agents\\tasks\\guardrails\\<unit-or-run-name>",
          "- Use only that command. It runs NeMo Guardrails' local rails and writes findings.json and findings.md; it sends nothing out.",
          "- Never print a secret value: the findings already show them redacted.",
          "",
          "## Human review (required)",
          "- Review every finding marked review: true. Review unit: " + a.batch + ".",
          "- For each one, show: ID, severity, rail, rule, file and line, and the redacted match. Then ask exactly:",
          "  Pass or Fail?",
          "  A. Pass - accepted risk or false positive (ask me for the reason)",
          "  B. Fail - must be fixed",
          "  X. Other (please specify)",
          "- Pause and wait for my answer each time. Never decide Pass or Fail for me. Record my decision and reason in my own words.",
          "- Do not fix anything during the review. Do not answer, approve or skip any AI-DLC gate on my behalf.",
          "",
          "## Final report",
          "- Write " + base + "\\.agents\\tasks\\guardrails\\guardrails-report.md with: the tool version and exact commands, totals by severity, a table of every reviewed finding with my decision and reason, the Fail list as fix work (highest severity first), and the findings below the threshold listed without review.",
          "- Overall result: FAIL if any finding is marked Fail, otherwise PASS. Then summarize it here.",
        ];
      },
    },
  ];
  const state = { current: "investigate", answers: { investigate: {}, feature: {}, scan: {}, guardrails: {} } };

  function folderForRecipe() {
    const typed = [...document.querySelectorAll(".card[data-mode] .path")].map((i) => i.value.trim()).filter(Boolean);
    return state.answers[state.current].__folder || typed[0] || "";
  }

  function complete(r, a) {
    return r.questions.every((q) => q.multi ? (a[q.id] || []).length : a[q.id]) &&
      r.text.every((t) => !t.required || (a[t.id] || "").trim());
  }

  function render() {
    const tabs = $("recipe-tabs");
    tabs.replaceChildren();
    RECIPES.forEach((r, i) => {
      const b = el("button", r.label); b.type = "button"; b.id = "recipe-tab-" + r.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", r.id === state.current ? "true" : "false");
      b.setAttribute("aria-controls", "recipe-panel");
      b.tabIndex = r.id === state.current ? 0 : -1;
      b.addEventListener("click", () => { state.current = r.id; render(); });
      b.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { state.current = RECIPES[(i + d + RECIPES.length) % RECIPES.length].id; render(); $("recipe-tab-" + state.current).focus(); }
      });
      tabs.append(b);
    });

    const r = RECIPES.find((x) => x.id === state.current);
    const a = state.answers[r.id];
    const panel = $("recipe-panel");
    panel.setAttribute("aria-labelledby", "recipe-tab-" + r.id);
    panel.replaceChildren();
    panel.append(el("h3", r.label), el("p", r.summary, "muted"));

    // folder
    const fl = el("label", "Project folder"); fl.htmlFor = "recipe-folder";
    const fi = el("input"); fi.id = "recipe-folder"; fi.className = "path"; fi.value = folderForRecipe();
    fi.placeholder = "Uses the Greenfield or Brownfield folder above, or type one";
    fi.addEventListener("input", () => { a.__folder = fi.value; refresh(); });
    panel.append(fl, fi);

    // multiple-choice questions
    r.questions.forEach((q, qi) => {
      const fs = el("fieldset", undefined, "mcq");
      fs.append(el("legend", "Q" + (qi + 1) + ". " + q.q + (q.multi ? " (pick one or more)" : "")));
      q.options.forEach((opt, oi) => {
        const id = r.id + "-" + q.id + "-" + oi;
        const lab = el("label", undefined, "radio-line"); lab.htmlFor = id;
        const inp = el("input"); inp.id = id; inp.type = q.multi ? "checkbox" : "radio"; inp.name = r.id + "-" + q.id; inp.value = opt;
        inp.checked = q.multi ? (a[q.id] || []).includes(opt) : a[q.id] === opt;
        inp.addEventListener("change", () => {
          if (q.multi) a[q.id] = [...fs.querySelectorAll("input:checked")].map((x) => x.value);
          else a[q.id] = opt;
          refresh();
        });
        lab.append(inp, el("span", String.fromCharCode(65 + oi) + ". " + opt));
        fs.append(lab);
      });
      panel.append(fs);
    });

    // free text
    r.text.forEach((t) => {
      const l = el("label", t.label + (t.required ? "" : "")); l.htmlFor = r.id + "-" + t.id;
      const ta = el("textarea"); ta.id = r.id + "-" + t.id; ta.rows = 2; ta.placeholder = t.placeholder; ta.value = a[t.id] || "";
      ta.addEventListener("input", () => { a[t.id] = ta.value; refresh(); });
      panel.append(l, ta);
    });

    const status = el("p", "", "note"); status.setAttribute("aria-live", "polite");
    const pre = el("pre", "", "preview");
    const copy = el("button", "Copy prompt", "primary"); copy.type = "button";
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(pre.textContent); copy.textContent = "Copied"; } catch { copy.textContent = "Select and copy the text"; }
      setTimeout(() => { copy.textContent = "Copy prompt"; }, 2000);
    });
    panel.append(el("h4", "Structured prompt"), status, pre, copy);

    const steps = el("ol", undefined, "small steps");
    (r.id === "guardrails" ? [
      "NeMo Guardrails 0.25.0 is installed with its own Python 3.13 under %LOCALAPPDATA%\\security-tools\\; the rules are in guardrails\\config\\config.yml and the severity policy in guardrails\\policy.yml.",
      "Open Kiro IDE on the project folder and open the chat panel.",
      "Paste the prompt and press Enter. Kiro runs the scan as a workflow at the points you chose.",
      "For each finding it pauses and asks Pass or Fail. Answer A or B, with a reason for every Pass. It never decides for you and never answers an AI-DLC gate.",
      "At the end it writes .agents\\tasks\\guardrails\\guardrails-report.md: FAIL if anything was marked Fail, otherwise PASS.",
    ] : r.id === "scan" ? [
      "Make sure the scanners are installed: Semgrep CE (for example pip install semgrep, pinned) and OWASP Dependency-Check (needs Java; its first run downloads vulnerability data).",
      "Open Kiro IDE on the project folder and open the chat panel.",
      "Paste the prompt and press Enter. Kiro runs the scans as a workflow.",
      "For each finding it pauses and asks Pass or Fail. Answer A or B, with a reason for every Pass. It never decides for you.",
      "At the end it writes .agents\\tasks\\scan\\scan-report.md: FAIL if anything was marked Fail, otherwise PASS.",
    ] : [
      "Open Kiro IDE on the project folder (Run AIDLC above does this for you).",
      "Open the chat panel. Any agent can start a workflow; you don't need the aidlc agent for these recipes.",
      "Paste the prompt and press Enter. Kiro starts the " + r.recipe + " workflow and shows its steps as they run.",
      "Answer its questions in the chat. Progress and the final summary arrive as messages; the report or code lands in the folder.",
      "For the full AI-DLC lifecycle with approval gates at every stage, use /aidlc instead (Start a new project above).",
    ]).forEach((s) => steps.append(el("li", s)));
    panel.append(el("h4", "Steps in Kiro IDE"), steps);

    function refresh() {
      const folder = (fi.value || "").trim() || "<project folder>";
      const ready = complete(r, a) && fi.value.trim();
      pre.textContent = r.build({ ...Object.fromEntries(r.questions.map((q) => [q.id, q.multi ? (a[q.id] || []) : (a[q.id] || "<not answered>")])),
        ...Object.fromEntries(r.text.map((t) => [t.id, (a[t.id] || "").trim()])) }, folder).filter((x) => x !== null).join("\n");
      copy.disabled = !ready;
      status.textContent = ready ? "Every question is answered." : "Answer every question" + (r.text.some((t) => t.required) ? " and fill in the required boxes" : "") + ", and give a folder, to copy the prompt.";
      status.className = "note" + (ready ? " pass" : " warning");
    }
    refresh();
  }

  // Keep the recipe folder in step with the cards when it hasn't been typed separately.
  document.querySelectorAll(".card[data-mode] .path").forEach((i) => i.addEventListener("input", () => {
    if (!state.answers[state.current].__folder && !$("recipe-panel").contains(document.activeElement)) render();
  }));
  render();
})();
