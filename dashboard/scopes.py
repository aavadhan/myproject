"""Scope plans for the Start page: which stages and agents each AI-DLC scope runs,
for Greenfield or Brownfield, and how far each scope has got in the chosen folder.

Read-only: reads `.kiro/` and `aidlc/` files, never writes and never runs a program.
The scope list comes from the chosen folder's own AI-DLC install when it has one,
otherwise from the install next to this dashboard.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import explorer

DASHBOARD_PROJECT = explorer.PROJECT
SCOPE_NAME = re.compile(r"^[a-z][a-z0-9-]{0,40}$")
# Reverse Engineering studies existing code, so it only runs for Brownfield.
BROWNFIELD_ONLY = {"reverse-engineering"}
# Suggested starting scope per mode; the person can pick any other.
SUGGESTED = {"greenfield": "mvp", "brownfield": "feature"}


def install_root(project: Path | None) -> Path:
    """The folder whose `.kiro/` install describes the scopes."""
    if project and (project / ".kiro" / "tools" / "data" / "scope-grid.json").is_file():
        return project
    return DASHBOARD_PROJECT


def _load(root: Path) -> tuple[dict, list[dict], dict]:
    data = root / ".kiro" / "tools" / "data"
    grid = json.loads(explorer._read(data / "scope-grid.json"))
    stages = json.loads(explorer._read(data / "stage-graph.json"))
    meta = {}
    scope_dir = root / ".kiro" / "scopes"
    if scope_dir.is_dir():
        for path in scope_dir.glob("aidlc-*.md"):
            meta[path.stem.removeprefix("aidlc-")] = explorer.frontmatter(explorer._read(path))
    return grid, stages, meta


def scope_names(project: Path | None = None) -> list[str]:
    grid, _, _ = _load(install_root(project))
    return sorted(grid)


def is_known_scope(name: str, project: Path | None = None) -> bool:
    return bool(SCOPE_NAME.match(name or "")) and name in scope_names(project)


def plan_stages(execute: set[str], stages: list[dict], mode: str) -> list[dict]:
    """Stages in run order, each marked Runs or Skipped for this mode."""
    plan = []
    for s in stages:
        runs = s["slug"] in execute and not (mode != "brownfield" and s["slug"] in BROWNFIELD_ONLY)
        reason = ""
        if s["slug"] in execute and not runs:
            reason = "only for existing code"
        plan.append({
            "slug": s["slug"], "number": s.get("number"), "name": s.get("name"), "phase": s.get("phase"),
            "lead": s.get("lead_agent"), "helpers": s.get("support_agents") or [], "reviewer": s.get("reviewer"),
            "runs": runs, "reason": reason,
        })
    return plan


def folder_workflows(project: Path | None) -> list[dict]:
    """Every AI-DLC workflow recorded in the folder, with its scope and progress."""
    if not project or not (project / "aidlc" / "spaces").is_dir():
        return []
    found = []
    for state in sorted((project / "aidlc" / "spaces").glob("*/intents/*/aidlc-state.md")):
        try:
            text = explorer._read(state)
        except OSError:
            continue
        fields = explorer._state_fields(text)
        progress = stage_progress(text)
        found.append({
            "id": state.parent.name,
            "space": state.parent.parent.parent.name,
            "scope": fields.get("Scope", ""),
            **progress,
            "updated": explorer._mtime(state),
        })
    return found


SETUP_STAGES = {"workspace-scaffold", "workspace-detection", "state-init"}
CHECKLIST = re.compile(r"^\s*- \[([ x\-])\] ([a-z0-9-]+) \S+ (EXECUTE|SKIP)", re.MULTILINE)


def stage_progress(state_text: str) -> dict:
    """Count from the state file's stage checklist, leaving out the 3 setup steps, as AI-DLC does."""
    done = total = 0
    current = ""
    for mark, slug, plan in CHECKLIST.findall(state_text):
        if plan != "EXECUTE" or slug in SETUP_STAGES:
            continue
        total += 1
        if mark == "x":
            done += 1
        elif mark == "-" and not current:
            current = slug
    return {"completed": done, "total": total, "current": current, "finished": bool(total) and done >= total}


def scope_status(name: str, workflows: list[dict]) -> dict:
    mine = [w for w in workflows if w["scope"] == name]
    if not mine:
        return {"state": "Not started", "text": "Not started in this folder", "workflows": []}
    latest = max(mine, key=lambda w: w["updated"])
    if latest["finished"]:
        state, text = "Done", f"Done: {latest['total']} of {latest['total']} stages ({latest['id']})"
    else:
        state = "In progress"
        text = f"In progress: {latest['completed']} of {latest['total']} stages done, now {latest['current'] or 'starting'} ({latest['id']})"
    return {"state": state, "text": text, "workflows": mine}


def scope_plans(project: Path | None, mode: str) -> dict:
    """Everything the Start page shows about scopes for one card."""
    root = install_root(project)
    grid, stages, meta = _load(root)
    workflows = folder_workflows(project)
    scopes = []
    for name in sorted(grid):
        execute = {k for k, v in grid[name].get("stages", {}).items() if v == "EXECUTE"}
        plan = plan_stages(execute, stages, mode)
        running = [p for p in plan if p["runs"] and p["slug"] not in SETUP_STAGES]
        agents = sorted({a for p in running for a in [p["lead"], p["reviewer"], *p["helpers"]] if a and a != "orchestrator"})
        phases = {}
        for p in running:
            phases[p["phase"]] = phases.get(p["phase"], 0) + 1
        scopes.append({
            "name": name,
            "description": meta.get(name, {}).get("description", ""),
            "stageCount": len(running),
            "phases": phases,
            "agents": agents,
            "stages": plan,
            "status": scope_status(name, workflows),
        })
    return {
        "mode": mode,
        "suggested": SUGGESTED.get(mode, "feature"),
        "source": "this folder's AI-DLC install" if root != DASHBOARD_PROJECT or project == DASHBOARD_PROJECT
        else "the dashboard's AI-DLC install",
        "workflows": workflows,
        "scopes": scopes,
    }
