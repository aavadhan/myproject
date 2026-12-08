"""Read-only view of this project's AI-DLC install and workflow, for the Explorer page.

Only reads files under .kiro/ and aidlc/ in the project folder. Never writes, never runs
any program. Each section is read on its own, so one unreadable file never blanks the rest.
"""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path

PROJECT = Path(__file__).resolve().parent.parent
KIRO = PROJECT / ".kiro"
AIDLC = PROJECT / "aidlc"
MAX_TEXT = 20000


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def _mtime(path: Path) -> str:
    return datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def frontmatter(text: str) -> dict:
    """Parse simple `key: value` front matter, including folded `key: >` blocks."""
    if not text.startswith("---"):
        return {}
    end = text.find("\n---", 3)
    if end == -1:
        return {}
    data, key = {}, None
    for line in text[3:end].splitlines():
        if not line.strip():
            continue
        if line.startswith((" ", "\t")) and key:
            data[key] = (data[key] + " " + line.strip().lstrip("- ")).strip()
            continue
        match = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", line)
        if match:
            key, value = match.group(1), match.group(2).strip()
            data[key] = "" if value in (">", "|", ">-", "|-") else value.strip('"').strip("'")
    return data


def _section(fn):
    """Run one section reader; turn any failure into an error entry instead of crashing."""
    try:
        return {"ok": True, "data": fn()}
    except Exception as exc:  # each section degrades on its own (NFR7)
        return {"ok": False, "error": f"{type(exc).__name__}: {exc}"}


def _md_items(folder: Path, pattern: str = "*.md") -> list[dict]:
    items = []
    for path in sorted(folder.glob(pattern)):
        meta = frontmatter(_read(path))
        items.append({"file": path.name, **meta})
    return items


def read_install() -> dict:
    harness = json.loads(_read(KIRO / "tools" / "data" / "harness.json"))
    stamp_path = KIRO / "tools" / "data" / "aidlc-stamp.json"
    stamp = json.loads(_read(stamp_path)) if stamp_path.exists() else {}
    return {
        "project": str(PROJECT),
        "harness": harness.get("productName") or harness.get("name"),
        "distribution": harness.get("distribution"),
        "stamp": {k: v for k, v in stamp.items() if isinstance(v, (str, int, float))},
    }


def read_stages() -> list[dict]:
    stages = json.loads(_read(KIRO / "tools" / "data" / "stage-graph.json"))
    keep = ("slug", "number", "name", "phase", "execution", "condition", "lead_agent", "support_agents",
            "reviewer", "mode", "produces", "consumes", "sensors", "scopes")
    return [{k: s.get(k) for k in keep} for s in stages]


def read_scopes() -> list[dict]:
    grid = json.loads(_read(KIRO / "tools" / "data" / "scope-grid.json"))
    meta = {item["file"].removeprefix("aidlc-").removesuffix(".md"): item for item in _md_items(KIRO / "scopes")}
    scopes = []
    for name, entry in grid.items():
        plan = entry.get("stages", {})
        scopes.append({
            "name": name,
            "description": meta.get(name, {}).get("description", ""),
            "execute": sorted(k for k, v in plan.items() if v == "EXECUTE"),
            "skip": sorted(k for k, v in plan.items() if v != "EXECUTE"),
        })
    return scopes


def read_plugins(stages: list[dict]) -> dict:
    """Plugins contribute stages; the stage graph is the live view of what is enabled."""
    bootstrap = [s["slug"] for s in stages if s.get("phase") == "initialization"]
    plugin_dir = PROJECT / "plugins"
    installed = sorted(p.name for p in plugin_dir.iterdir() if p.is_dir()) if plugin_dir.is_dir() else []
    return {
        "enabled": [
            {"name": "aidlc", "stages": len(stages) - len(bootstrap), "note": "core framework stages"},
            {"name": "bootstrap", "stages": len(bootstrap), "note": "initialization stages"},
        ] + [{"name": p, "stages": None, "note": "project plugin"} for p in installed],
        "installedInProject": installed,
    }


def read_agents() -> list[dict]:
    return _md_items(KIRO / "agents")


def read_skills() -> list[dict]:
    skills = []
    for folder in sorted(p for p in (KIRO / "skills").iterdir() if p.is_dir()):
        skill_file = folder / "SKILL.md"
        meta = frontmatter(_read(skill_file)) if skill_file.exists() else {}
        skills.append({"name": folder.name, "description": meta.get("description", "")})
    return skills


def read_sensors() -> list[dict]:
    return _md_items(KIRO / "sensors")


def read_hooks() -> list[dict]:
    hooks = []
    for path in sorted((KIRO / "hooks").glob("*.json")):
        data = json.loads(_read(path))
        for hook in data.get("hooks", []):
            hooks.append({"file": path.name, "name": hook.get("name"), "trigger": hook.get("trigger"),
                          "matcher": hook.get("matcher", "")})
    return hooks


def _active_space() -> str:
    marker = AIDLC / "active-space"
    return _read(marker).strip() if marker.exists() else "default"


def read_memory() -> list[dict]:
    base = AIDLC / "spaces" / _active_space() / "memory"
    files = []
    for path in sorted(base.rglob("*.md")):
        text = _read(path)
        files.append({
            "file": str(path.relative_to(base)).replace("\\", "/"),
            "headings": re.findall(r"^## (.+)$", text, flags=re.MULTILINE),
            "text": text[:MAX_TEXT],
        })
    return files


def _state_fields(text: str) -> dict:
    return {m.group(1): m.group(2).strip() for m in re.finditer(r"^- \*\*(.+?)\*\*:\s*(.*)$", text, flags=re.MULTILINE)}


CHECKLIST_LINE = re.compile(r"^\s*- \[([ x\-])\] ([a-z0-9-]+) \S+ (EXECUTE|SKIP)", re.MULTILINE)
CHECK_STATE = {"x": "done", "-": "current", " ": "next"}


def read_checklist(state_text: str) -> list[dict]:
    """The state file's stage checklist: `- [x] slug — EXECUTE` lines, in order."""
    return [{"slug": slug, "state": CHECK_STATE[mark] if plan == "EXECUTE" else "skipped", "plan": plan}
            for mark, slug, plan in CHECKLIST_LINE.findall(state_text)]


def read_workflows() -> list[dict]:
    intents_dir = AIDLC / "spaces" / _active_space() / "intents"
    active_marker = intents_dir / "active-intent"
    active = _read(active_marker).strip() if active_marker.exists() else ""
    workflows = []
    for record in sorted(p for p in intents_dir.iterdir() if p.is_dir() and not p.name.startswith(".")):
        state_file = record / "aidlc-state.md"
        if not state_file.exists():
            continue
        fields = _state_fields(_read(state_file))
        artifacts, reviews = [], []
        for phase_dir in sorted(p for p in record.iterdir() if p.is_dir() and not p.name.startswith(".")):
            for stage_dir in sorted(p for p in phase_dir.iterdir() if p.is_dir()):
                files = sorted(f.name for f in stage_dir.iterdir() if f.is_file())
                artifacts.append({"phase": phase_dir.name, "stage": stage_dir.name, "files": files,
                                  "updated": _mtime(stage_dir)})
                for review in sorted((stage_dir / "reviews").glob("review-*.md")) if (stage_dir / "reviews").is_dir() else []:
                    text = _read(review)
                    verdict = re.search(r"\*\*Verdict:\*\*\s*(\S+)", text)
                    reviews.append({"stage": stage_dir.name, "file": review.name,
                                    "verdict": verdict.group(1) if verdict else "unknown",
                                    "text": text[:MAX_TEXT]})
        workflows.append({
            "id": record.name,
            "active": record.name == active,
            "fields": {k: fields.get(k, "") for k in (
                "Scope", "Project Type", "Start Date", "Active Agent", "Depth", "Test Strategy",
                "Guard Policy", "Sensors", "Learnings", "Total Stages", "Completed", "In Progress",
                "Stages to Execute", "Stages to Skip")},
            "project": fields.get("Project", ""),
            "checklist": read_checklist(_read(state_file)),
            "artifacts": artifacts,
            "reviews": reviews,
        })
    return workflows


def read_sessions() -> dict:
    """Counts and times only: session records belong to AI-DLC's hooks and are not shown in full."""
    folder = AIDLC / ".aidlc-sessions"
    if not folder.is_dir():
        return {"count": 0, "latest": None}
    bindings = sorted(folder.glob("*.binding.json"), key=lambda p: p.stat().st_mtime)
    return {"count": len(bindings), "latest": _mtime(bindings[-1]) if bindings else None,
            "ids": [p.name.split(".")[0] for p in bindings][-10:]}


def read_knowledge() -> list[dict]:
    base = KIRO / "knowledge"
    return [{"folder": p.name, "files": sorted(f.name for f in p.glob("*.md"))}
            for p in sorted(base.iterdir()) if p.is_dir()]


MAX_CALLS = 400
WAITING_EVENTS = {"STAGE_AWAITING_APPROVAL", "DECISION_RECORDED", "QUESTION_ASKED"}
ANSWER_EVENTS = {"QUESTION_ANSWERED", "SUMMARY_CONFIRMATION_RECORDED", "GATE_APPROVED", "GATE_REJECTED",
                 "STAGE_COMPLETED"}


def parse_audit(text: str) -> list[dict]:
    """Split an audit shard into entries of `**Key**: value` fields (first line of each value only)."""
    entries = []
    for block in re.split(r"\r?\n---\r?\n", text):
        fields = {m.group(1): m.group(2).strip() for m in re.finditer(r"^\*\*(.+?)\*\*:\s*(.*)$", block, flags=re.MULTILINE)}
        if "Event" in fields:
            entries.append(fields)
    entries.sort(key=lambda e: e.get("Timestamp", ""))
    return entries


def agent_calls(entries: list[dict]) -> dict:
    """Turn audit entries into agent calls plus what is happening now.

    Subagent entries carry no stage, so they belong to the stage most recently started.
    """
    calls, open_calls, stage_state = [], {}, {}
    stage = None
    for e in entries:
        event, when = e["Event"], e.get("Timestamp", "")
        if event == "STAGE_STARTED":
            stage = e.get("Stage") or stage
            stage_state[stage] = "working"
            calls.append({"time": when, "stage": stage, "agent": e.get("Agent", "orchestrator"), "role": "lead",
                          "what": "started the stage", "status": "done"})
        elif event == "SUBAGENT_DISPATCHED":
            agent = e.get("Agent Type", "unknown")
            role = "reviewer" if re.search(r"reviewer|lead-agent", agent) else "helper"
            call = {"time": when, "stage": stage, "agent": agent, "role": role, "what": "was called", "status": "running"}
            calls.append(call)
            open_calls[agent] = call
        elif event == "SUBAGENT_COMPLETED":
            call = open_calls.pop(e.get("Agent Type", "unknown"), None)
            if call:
                call["status"] = "done"
                call["finished"] = when
        elif event == "REVIEW_COMPLETED":
            calls.append({"time": when, "stage": e.get("Stage", stage), "agent": e.get("Reviewer", "unknown"),
                          "role": "reviewer", "what": "review verdict " + e.get("Verdict", "?"), "status": "done",
                          "verdict": e.get("Verdict")})
        elif event in WAITING_EVENTS and stage:
            stage_state[e.get("Stage", stage)] = "waiting"
        elif event in ANSWER_EVENTS and e.get("Stage", stage) in stage_state:
            done = event in ("GATE_APPROVED", "STAGE_COMPLETED")
            stage_state[e.get("Stage", stage)] = "done" if done else "working"
    return {"calls": calls[-MAX_CALLS:], "currentStage": stage,
            "currentState": stage_state.get(stage), "running": sorted(open_calls)}


def read_agent_activity() -> dict:
    intents_dir = AIDLC / "spaces" / _active_space() / "intents"
    marker = intents_dir / "active-intent"
    active = _read(marker).strip() if marker.exists() else ""
    audit_dir = intents_dir / active / "audit" if active else None
    if not audit_dir or not audit_dir.is_dir():
        return {"workflow": active or None, "calls": [], "currentStage": None, "currentState": None, "running": []}
    entries = []
    for shard in sorted(audit_dir.glob("*.md")):
        entries.extend(parse_audit(_read(shard)))
    entries.sort(key=lambda e: e.get("Timestamp", ""))
    return {"workflow": active, **agent_calls(entries)}


def recipe_folders() -> list[tuple[str, Path]]:
    """Where Kiro keeps workflow recipes: this workspace, then the user's own."""
    home = Path.home() / ".kiro"
    return [
        ("workspace", KIRO / "workflows"),
        ("user", home / "workflows"),
        ("cloud", home / "cloud-cache" / "resolved" / "config" / "user" / "workflows"),
    ]


def read_recipes() -> dict:
    """Kiro workflow recipe files (`*.workflow.json`): name, description and step names only."""
    recipes, searched = [], []
    for source, folder in recipe_folders():
        searched.append({"source": source, "folder": str(folder), "exists": folder.is_dir()})
        if not folder.is_dir():
            continue
        for path in sorted(folder.glob("*.workflow.json")):
            entry = {"source": source, "file": path.name, "updated": _mtime(path)}
            try:
                data = json.loads(_read(path))
                steps = data.get("steps") or data.get("nodes") or []
                entry.update({
                    "name": str(data.get("name") or path.name.removesuffix(".workflow.json")),
                    "description": str(data.get("description") or ""),
                    "steps": [str(s.get("name") or s.get("id") or "step") for s in steps if isinstance(s, dict)][:50],
                })
            except (ValueError, AttributeError) as exc:
                entry.update({"name": path.name, "error": f"Couldn't read this recipe: {exc}"})
            recipes.append(entry)
    return {"recipes": recipes, "searched": searched}


def snapshot() -> dict:
    stages = _section(read_stages)
    return {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "install": _section(read_install),
        "plugins": _section(lambda: read_plugins(stages["data"] if stages["ok"] else [])),
        "stages": stages,
        "scopes": _section(read_scopes),
        "agents": _section(read_agents),
        "activity": _section(read_agent_activity),
        "skills": _section(read_skills),
        "sensors": _section(read_sensors),
        "hooks": _section(read_hooks),
        "memory": _section(read_memory),
        "knowledge": _section(read_knowledge),
        "workflows": _section(read_workflows),
        "sessions": _section(read_sessions),
        "recipes": _section(read_recipes),
    }
