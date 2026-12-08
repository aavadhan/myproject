"""Local NeMo Guardrails scan for the Construction phase.

Runs NeMo Guardrails' own local rails on files - nothing is sent to an AI provider:
  * regex detection, "output" patterns: secrets and personal data in AI-generated designs, code and tests
  * regex detection, "input" patterns: instructions in prompts and briefs that try to override an agent's rules
  * YARA injection detection: code, SQL, template and cross-site-scripting injection patterns

It only reads the scanned files. It writes findings.json and findings.md to the output folder and
nothing else. Each finding is for a person to mark Pass or Fail; this script never decides that.

Run with the guardrails environment's Python (NeMo Guardrails needs Python 3.11-3.13):
  %LOCALAPPDATA%\\security-tools\\nemo-guardrails-venv\\Scripts\\python.exe guardrails\\scan.py --target <folder or file> [--mode output|input|both] [--out <folder>]
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
CONFIG_DIR = HERE / "config"
POLICY = HERE / "policy.yml"
SEVERITY_ORDER = ["critical", "high", "medium", "low"]
MAX_BYTES = 1_000_000
SKIP_DIRS = {".git", "node_modules", "__pycache__", ".aidlc-engine", ".aidlc-sessions", ".venv", "venv",
             "security-tools", ".agents"}
SECRET_RULES = ("PRIVATE KEY", "AKIA", "sq[uap]_", "gh[pousr]_", "xox[baprs]", "password|passwd")


def load_nemo():
    """Import NeMo Guardrails lazily so the error message is clear if the wrong Python is used."""
    try:
        from nemoguardrails import RailsConfig
        from nemoguardrails.library.injection_detection.actions import YARA_DIR, injection_detection
        from nemoguardrails.library.regex.actions import detect_regex_pattern
        import yara
    except ImportError as exc:
        sys.exit(f"NeMo Guardrails isn't available in this Python ({sys.version.split()[0]}): {exc}\n"
                 "Run this script with %LOCALAPPDATA%\\security-tools\\nemo-guardrails-venv\\Scripts\\python.exe")
    return RailsConfig, detect_regex_pattern, injection_detection, YARA_DIR, yara


def iter_files(target: Path, exclude: set[Path]):
    if target.is_file():
        yield target
        return
    for path in sorted(target.rglob("*")):
        if not path.is_file() or any(part in SKIP_DIRS for part in path.parts):
            continue
        if any(path == e or e in path.parents for e in exclude):
            continue
        yield path


def read_text(path: Path) -> str | None:
    try:
        data = path.read_bytes()
    except OSError:
        return None
    if len(data) > MAX_BYTES or b"\x00" in data[:4096]:
        return None
    return data.decode("utf-8", errors="replace")


def line_of(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def redact(pattern: str, value: str) -> str:
    """Never put a secret in the report: keep only enough to find it."""
    if any(marker in pattern for marker in SECRET_RULES):
        return value[:4] + "..." + f"({len(value)} chars, redacted)"
    if "@" in value:
        name, _, domain = value.partition("@")
        return name[:1] + "***@" + domain
    if re.fullmatch(r"\d{3}-\d{2}-\d{4}", value):
        return "***-**-" + value[-4:]
    return value[:120]


def finding_id(*parts: str) -> str:
    return "G-" + hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:8]


async def scan(target: Path, mode: str, out: Path, threshold: str | None = None) -> dict:
    RailsConfig, detect_regex_pattern, injection_detection, YARA_DIR, yara = load_nemo()
    config = RailsConfig.from_path(str(CONFIG_DIR))
    policy = yaml.safe_load(POLICY.read_text(encoding="utf-8"))
    regex_cfg = config.rails.config.regex_detection
    inj_cfg = config.rails.config.injection_detection
    # one compiled YARA ruleset per category, to locate matches and name their category
    yara_sets = {name: yara.compile(filepath=str(YARA_DIR / f"{name}.yara")) for name in inj_cfg.injections}

    sources = ["output", "input"] if mode == "both" else [mode]
    findings, scanned, skipped = [], 0, 0
    exclude = {CONFIG_DIR, POLICY, out}
    for path in iter_files(target, exclude):
        text = read_text(path)
        if text is None:
            skipped += 1
            continue
        scanned += 1
        rel = str(path.relative_to(target)) if path != target else path.name

        for source in sources:
            outcome = await detect_regex_pattern(source=source, text=text, config=config)
            if not outcome.is_blocked:
                continue
            options = getattr(regex_cfg, source)
            for compiled, raw in zip(options.compiled_patterns, options.patterns):
                if raw not in outcome.metadata.get("detections", []):
                    continue
                sev, label = (policy["severity"][source].get(raw) or policy["severity"][source].get("default")
                              or ["medium", "Pattern match"])
                for m in compiled.finditer(text):
                    line = line_of(text, m.start())
                    findings.append({
                        "id": finding_id(rel, str(line), raw, m.group(0)),
                        "rail": f"regex {source}", "rule": label, "pattern": raw, "severity": sev,
                        "file": rel, "line": line, "match": redact(raw, m.group(0)),
                    })

        if "output" in sources:
            outcome = await injection_detection(text=text, config=config)
            if outcome.is_blocked:
                data = text.encode("utf-8", errors="replace")
                for category, rules in yara_sets.items():
                    sev, label = policy["severity"]["injection"].get(category, ["medium", category])
                    for match in rules.match(data=data):
                        for s in match.strings:
                            for inst in s.instances[:5]:
                                line = text[: len(data[: inst.offset].decode("utf-8", errors="replace"))].count("\n") + 1
                                findings.append({
                                    "id": finding_id(rel, str(line), match.rule, s.identifier),
                                    "rail": "injection detection", "rule": f"{label} ({match.rule})",
                                    "pattern": s.identifier, "severity": sev, "file": rel, "line": line,
                                    "match": inst.matched_data[:120].decode("utf-8", errors="replace"),
                                })

    unique = {f["id"]: f for f in findings}
    findings = sorted(unique.values(), key=lambda f: (SEVERITY_ORDER.index(f["severity"]), f["file"], f["line"]))
    threshold = threshold or policy.get("review_threshold", "medium")
    limit = SEVERITY_ORDER.index(threshold)
    for f in findings:
        f["review"] = SEVERITY_ORDER.index(f["severity"]) <= limit
        f["decision"] = None  # set only from the person's answer: "Pass" or "Fail"
        f["reason"] = None
    import nemoguardrails
    result = {
        "tool": f"NeMo Guardrails {nemoguardrails.__version__} (local rails only: regex detection, YARA injection detection)",
        "scannedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "target": str(target), "mode": mode, "reviewThreshold": threshold,
        "filesScanned": scanned, "filesSkipped": skipped,
        "counts": {s: sum(1 for f in findings if f["severity"] == s) for s in SEVERITY_ORDER},
        "toReview": sum(1 for f in findings if f["review"]),
        "findings": findings,
    }
    out.mkdir(parents=True, exist_ok=True)
    (out / "findings.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
    (out / "findings.md").write_text(markdown(result), encoding="utf-8")
    return result


def markdown(r: dict) -> str:
    rows = "\n".join(
        f"| {f['id']} | {f['severity']} | {'yes' if f['review'] else 'no'} | {f['rail']} | {f['rule']} | "
        f"{f['file']}:{f['line']} | `{f['match'].replace('|', '/').replace('`', '')}` |  |  |"
        for f in r["findings"])
    return (f"# Guardrails findings\n\n- Tool: {r['tool']}\n- Target: {r['target']}\n- Mode: {r['mode']}\n"
            f"- Scanned at: {r['scannedAt']}\n- Files scanned: {r['filesScanned']} (skipped {r['filesSkipped']})\n"
            f"- Counts: {r['counts']}\n- To review (at or above {r['reviewThreshold']}): {r['toReview']}\n\n"
            "Decisions are filled in only from the person's Pass or Fail answers.\n\n"
            "| ID | Severity | Review | Rail | Rule | Where | Match | Decision | Reason |\n"
            "|---|---|---|---|---|---|---|---|---|\n" + rows + "\n")


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--target", required=True, help="folder or file to scan")
    p.add_argument("--mode", choices=["output", "input", "both"], default="both")
    p.add_argument("--out", help="output folder (default: <target folder>\\.agents\\tasks\\guardrails)")
    p.add_argument("--threshold", choices=SEVERITY_ORDER, help="review findings at or above this severity (default: policy.yml)")
    a = p.parse_args(argv)
    target = Path(a.target).resolve()
    if not target.exists():
        sys.exit(f"Not found: {target}")
    base = target if target.is_dir() else target.parent
    out = Path(a.out).resolve() if a.out else base / ".agents" / "tasks" / "guardrails"
    r = asyncio.run(scan(target, a.mode, out, a.threshold))
    print(f"Scanned {r['filesScanned']} files ({r['filesSkipped']} skipped). Findings by severity: {r['counts']}. "
          f"To review: {r['toReview']}. Written: {out / 'findings.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
