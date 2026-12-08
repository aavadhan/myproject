"""Operating-model figures for one project folder, for the scorecard.

Read-only, and never runs a program:
  * DORA metrics from <project>/.aidlc-dashboard/dora.json, written by metrics-tools/dora.py
  * AI share of code from the Kiro coding metrics collector's SQLite database, opened read-only
"""

from __future__ import annotations

import json
import os
import sqlite3
from pathlib import Path

DORA_FILE = Path(".aidlc-dashboard") / "dora.json"


def collector_db() -> Path:
    base = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local"))
    return base / "security-tools" / "kiro-coding-metrics-collector" / "kiro-dashboard" / "data" / "stats.db"


def dora(project: Path) -> dict:
    path = project / DORA_FILE
    if not path.is_file():
        return {"found": False, "file": str(path)}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except ValueError as exc:
        return {"found": False, "file": str(path), "error": f"Couldn't read it: {exc}"}
    keep = ("computedAt", "windowDays", "tagPattern", "deployments", "deploymentFrequencyPerWeek",
            "leadTimeHoursMedian", "changeFailureRatePercent", "timeToRestoreHoursMedian", "commitsShipped",
            "deploymentList", "notes")
    return {"found": True, "file": str(path), **{k: data.get(k) for k in keep}}


def ai_share(project: Path, db: Path | None = None) -> dict:
    db = db or collector_db()
    if not db.is_file():
        return {"found": False, "db": str(db)}
    try:
        con = sqlite3.connect(f"file:{db.as_posix()}?mode=ro", uri=True, timeout=5)
        try:
            row = con.execute(
                "SELECT COUNT(*), COALESCE(SUM(ai_additions),0), COALESCE(SUM(human_additions),0),"
                " COALESCE(SUM(mixed_additions),0), COALESCE(SUM(ai_accepted),0), MAX(reported_at)"
                " FROM commits WHERE lower(repo_name) = lower(?)", (project.name,)).fetchone()
        finally:
            con.close()
    except sqlite3.Error as exc:
        return {"found": False, "db": str(db), "error": f"Couldn't read the collector's database: {exc}"}
    commits, ai, human, mixed, accepted, last = row
    total = ai + human + mixed
    return {"found": commits > 0, "db": str(db), "repo": project.name, "commits": commits,
            "aiLines": ai, "humanLines": human, "mixedLines": mixed, "aiAccepted": accepted,
            "aiSharePercent": round(100 * (ai + mixed) / total, 1) if total else None, "lastReport": last}


def snapshot(project: Path) -> dict:
    return {"project": str(project), "name": project.name, "dora": dora(project), "aiShare": ai_share(project)}
