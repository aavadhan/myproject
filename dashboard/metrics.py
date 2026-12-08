"""Operating-model measures read from this project's AI-DLC records, for the scorecard.

Read-only. Two measures are derived:
  * traceability: share of upstream IDs (requirements, stories, acceptance criteria, NFRs) that the
    traceability.json files mark covered (OK), out of those that apply (N/A left out)
  * review effort: reviewer-agent time per reviewed change, from the audit log's subagent
    dispatch and completion times; one change = one stage (and Unit) that was reviewed
Both are proxies and are labelled as such on the page.
"""

from __future__ import annotations

import json
import re
from datetime import datetime
from pathlib import Path

import explorer


def _intent_dir() -> Path | None:
    intents = explorer.AIDLC / "spaces" / explorer._active_space() / "intents"
    marker = intents / "active-intent"
    if not marker.exists():
        return None
    record = intents / explorer._read(marker).strip()
    return record if record.is_dir() else None


def _ts(text: str) -> datetime | None:
    try:
        return datetime.strptime(text, "%Y-%m-%dT%H:%M:%SZ")
    except (TypeError, ValueError):
        return None


def traceability(record: Path) -> dict:
    files = []
    totals = {"OK": 0, "N/A": 0, "Deferred": 0, "GAP": 0, "other": 0}
    for path in sorted(record.rglob("traceability.json")):
        if ".aidlc-engine" in path.parts:
            continue
        try:
            data = json.loads(explorer._read(path))
        except ValueError:
            continue
        counts = {"OK": 0, "N/A": 0, "Deferred": 0, "GAP": 0, "other": 0}
        for row in data.get("coverage", []):
            status = row.get("status")
            counts[status if status in counts else "other"] += 1
        if not sum(counts.values()):
            continue
        for k, v in counts.items():
            totals[k] += v
        applies = sum(counts.values()) - counts["N/A"]
        files.append({"file": str(path.relative_to(record)).replace("\\", "/"), "stage": data.get("stage"),
                      "unit": data.get("unit"), "counts": counts,
                      "percent": round(100 * counts["OK"] / applies, 1) if applies else None})
    applies = sum(totals.values()) - totals["N/A"]
    return {"files": files, "counts": totals, "applies": applies,
            "percent": round(100 * totals["OK"] / applies, 1) if applies else None}


def review_effort(record: Path) -> dict:
    entries = []
    for shard in sorted((record / "audit").glob("*.md")) if (record / "audit").is_dir() else []:
        entries.extend(explorer.parse_audit(explorer._read(shard)))
    entries.sort(key=lambda e: e.get("Timestamp", ""))
    open_, runs, changes, verdicts = {}, [], set(), {"READY": 0, "NOT-READY": 0}
    stage = None
    for e in entries:
        ev = e["Event"]
        if ev == "STAGE_STARTED":
            stage = e.get("Stage") or stage
        agent = e.get("Agent Type", "")
        if ev == "SUBAGENT_DISPATCHED" and re.search(r"reviewer|lead-agent", agent):
            open_[agent] = (e.get("Timestamp"), stage)
        elif ev == "SUBAGENT_COMPLETED" and agent in open_:
            start, st = open_.pop(agent)
            a, b = _ts(start), _ts(e.get("Timestamp"))
            if a and b and b >= a:
                runs.append({"agent": agent, "stage": st, "minutes": round((b - a).total_seconds() / 60, 1)})
        elif ev == "REVIEW_COMPLETED":
            changes.add((e.get("Stage"), e.get("Unit", "")))
            v = e.get("Verdict", "")
            if v in verdicts:
                verdicts[v] += 1
    minutes = sum(r["minutes"] for r in runs)
    n = len(changes)
    return {"reviewRuns": len(runs), "reviewerMinutes": round(minutes, 1), "changesReviewed": n,
            "verdicts": verdicts, "hoursPerChange": round(minutes / 60 / n, 2) if n else None, "runs": runs[-50:]}


def snapshot() -> dict:
    record = _intent_dir()
    if not record:
        return {"workflow": None, "traceability": None, "reviewEffort": None}
    return {"workflow": record.name, "traceability": traceability(record), "reviewEffort": review_effort(record)}
