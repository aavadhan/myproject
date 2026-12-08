"""DORA metrics from a git repository's history.

Reads git only (log, tags); writes one file, <repo>/.aidlc-dashboard/dora.json, which the dashboard reads.
The dashboard itself never runs git: it may start only aidlc and kiro (requirement NFR14).

How each measure is worked out (heuristics - the page labels them):
  * a deployment is a tag matching --tag-pattern (default: v*)
  * deployment frequency: deployments per week over the window
  * lead time for changes: for each commit first shipped in a deployment, tag time minus commit time (median)
  * change failure rate: share of deployments where the next deployment contains a failure-marker commit
    (subject matching --failure-pattern, default: hotfix|revert|rollback|incident)
  * time to restore: for those failed deployments, time until the deployment that carried the fix (median)

Usage: python metrics-tools/dora.py --repo <folder> [--days 90] [--tag-pattern "v*"] [--failure-pattern "..."]
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import statistics
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

DEFAULT_FAILURE = r"\b(hotfix|revert|rollback|incident)\b"


class GitError(Exception):
    pass


def git(repo: Path, *args: str) -> str:
    exe = shutil.which("git")
    if not exe:
        raise GitError("git isn't installed or isn't on PATH.")
    try:
        out = subprocess.run([exe, "-C", str(repo), *args], capture_output=True, text=True, encoding="utf-8",
                             errors="replace", timeout=60, check=False, stdin=subprocess.DEVNULL,
                             env={**__import__("os").environ, "GIT_TERMINAL_PROMPT": "0"})
    except subprocess.TimeoutExpired as exc:
        raise GitError(f"git {' '.join(args)} took longer than 60 seconds") from exc
    if out.returncode != 0:
        raise GitError(out.stderr.strip() or f"git {' '.join(args)} failed")
    return out.stdout


def _when(text: str) -> datetime:
    return datetime.fromtimestamp(int(text), tz=timezone.utc)


def deployments(repo: Path, pattern: str) -> list[dict]:
    raw = git(repo, "for-each-ref", "--sort=creatordate", f"refs/tags/{pattern}",
              "--format=%(refname:short)\t%(creatordate:unix)\t%(*objectname)%(objectname)")
    tags = []
    for line in raw.splitlines():
        name, when, obj = (line.split("\t") + ["", "", ""])[:3]
        if when:
            commit = git(repo, "rev-list", "-n", "1", name).strip()
            tags.append({"tag": name, "at": _when(when), "commit": commit})
    return tags


def commits_between(repo: Path, older: str | None, newer: str) -> list[dict]:
    rng = f"{older}..{newer}" if older else newer
    raw = git(repo, "log", "--no-merges", "--format=%H\t%ct\t%s", rng)
    out = []
    for line in raw.splitlines():
        sha, ct, subject = (line.split("\t", 2) + ["", ""])[:3]
        out.append({"sha": sha, "at": _when(ct), "subject": subject})
    return out


def _hours(delta: timedelta) -> float:
    return round(delta.total_seconds() / 3600, 2)


def compute(repo: Path, days: int, tag_pattern: str, failure_pattern: str, now: datetime | None = None) -> dict:
    now = now or datetime.now(timezone.utc)
    start = now - timedelta(days=days)
    failure = re.compile(failure_pattern, re.IGNORECASE)
    if git(repo, "rev-parse", "--is-inside-work-tree").strip() != "true":
        raise GitError(f"{repo} isn't a git working tree.")
    all_tags = deployments(repo, tag_pattern)
    windows, prev = [], None
    for t in all_tags:
        windows.append({**t, "commits": commits_between(repo, prev, t["commit"])})
        prev = t["commit"]
    in_window = [w for w in windows if w["at"] >= start]

    lead = [_hours(w["at"] - c["at"]) for w in in_window for c in w["commits"] if w["at"] >= c["at"]]
    failed, restore = 0, []
    for i, w in enumerate(in_window):
        nxt = windows[windows.index(w) + 1] if windows.index(w) + 1 < len(windows) else None
        if nxt and any(failure.search(c["subject"]) for c in nxt["commits"]):
            failed += 1
            restore.append(_hours(nxt["at"] - w["at"]))
    n = len(in_window)
    weeks = max(days / 7, 1e-9)
    return {
        "repo": str(repo), "computedAt": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "windowDays": days,
        "tagPattern": tag_pattern, "failurePattern": failure_pattern,
        "deployments": n,
        "deploymentFrequencyPerWeek": round(n / weeks, 2),
        "leadTimeHoursMedian": statistics.median(lead) if lead else None,
        "changeFailureRatePercent": round(100 * failed / n, 1) if n else None,
        "timeToRestoreHoursMedian": statistics.median(restore) if restore else None,
        "commitsShipped": len(lead),
        "deploymentList": [{"tag": w["tag"], "at": w["at"].strftime("%Y-%m-%dT%H:%M:%SZ"), "commits": len(w["commits"])}
                           for w in in_window][-50:],
        "notes": "Heuristic: deployments are tags; failures are next-deployment commits matching the failure pattern.",
    }


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="DORA metrics from git history")
    p.add_argument("--repo", required=True)
    p.add_argument("--days", type=int, default=90)
    p.add_argument("--tag-pattern", default="v*")
    p.add_argument("--failure-pattern", default=DEFAULT_FAILURE)
    a = p.parse_args(argv)
    repo = Path(a.repo).resolve()
    if not repo.is_dir():
        print(f"Not a folder: {repo}", file=sys.stderr)
        return 2
    try:
        result = compute(repo, a.days, a.tag_pattern, a.failure_pattern)
    except GitError as exc:
        print(f"Couldn't read git history: {exc}", file=sys.stderr)
        return 1
    out = repo / ".aidlc-dashboard" / "dora.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"{result['deployments']} deployments in {a.days} days. Written: {out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
