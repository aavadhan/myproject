import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import metrics  # noqa: E402

AUDIT = """## a
**Timestamp**: 2026-12-06T10:00:00Z
**Event**: STAGE_STARTED
**Stage**: domain-design
---
## b
**Timestamp**: 2026-12-06T10:00:00Z
**Event**: SUBAGENT_DISPATCHED
**Agent Type**: aidlc-architecture-reviewer-agent
---
## c
**Timestamp**: 2026-12-06T10:30:00Z
**Event**: SUBAGENT_COMPLETED
**Agent Type**: aidlc-architecture-reviewer-agent
---
## d
**Timestamp**: 2026-12-06T10:31:00Z
**Event**: REVIEW_COMPLETED
**Stage**: domain-design
**Verdict**: READY
---
## e
**Timestamp**: 2026-12-06T11:00:00Z
**Event**: SUBAGENT_DISPATCHED
**Agent Type**: aidlc-pipeline-deploy-agent
---
## f
**Timestamp**: 2026-12-06T11:10:00Z
**Event**: SUBAGENT_COMPLETED
**Agent Type**: aidlc-pipeline-deploy-agent
---
"""


class MetricsTests(unittest.TestCase):
    def record(self, tmp: str) -> Path:
        rec = Path(tmp)
        (rec / "audit").mkdir()
        (rec / "audit" / "shard.md").write_text(AUDIT, encoding="utf-8")
        (rec / "a").mkdir()
        (rec / "a" / "traceability.json").write_text(json.dumps({"stage": "x", "coverage": [
            {"id": "1", "status": "OK"}, {"id": "2", "status": "OK"}, {"id": "3", "status": "GAP"},
            {"id": "4", "status": "N/A"}]}), encoding="utf-8")
        (rec / "b").mkdir()
        (rec / "b" / "traceability.json").write_text(json.dumps({"stage": "y", "coverage": []}), encoding="utf-8")
        return rec

    def test_traceability_leaves_out_not_applicable(self):
        with tempfile.TemporaryDirectory() as tmp:
            t = metrics.traceability(self.record(tmp))
        self.assertEqual(t["applies"], 3)
        self.assertEqual(t["percent"], 66.7)
        self.assertEqual(len(t["files"]), 1)

    def test_review_effort_counts_reviewer_time_only(self):
        with tempfile.TemporaryDirectory() as tmp:
            r = metrics.review_effort(self.record(tmp))
        self.assertEqual(r["reviewRuns"], 1)
        self.assertEqual(r["reviewerMinutes"], 30.0)
        self.assertEqual(r["changesReviewed"], 1)
        self.assertEqual(r["hoursPerChange"], 0.5)
        self.assertEqual(r["verdicts"]["READY"], 1)

    def test_empty_record(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertIsNone(metrics.traceability(Path(tmp))["percent"])
            self.assertIsNone(metrics.review_effort(Path(tmp))["hoursPerChange"])

    def test_live_snapshot_reads_this_project(self):
        s = metrics.snapshot()
        self.assertIn("traceability", s)
        self.assertIn("reviewEffort", s)


if __name__ == "__main__":
    unittest.main()
