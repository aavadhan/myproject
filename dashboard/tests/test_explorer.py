import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import explorer  # noqa: E402

AUDIT = """# AI-DLC Audit Log
## Stage Start
**Timestamp**: 2026-12-06T10:00:00Z
**Event**: STAGE_STARTED
**Stage**: domain-design
**Agent**: aidlc-architect-agent
---
## Subagent Dispatched
**Timestamp**: 2026-12-06T10:05:00Z
**Event**: SUBAGENT_DISPATCHED
**Agent Type**: aidlc-architecture-reviewer-agent
---
## Subagent Completed
**Timestamp**: 2026-12-06T10:06:00Z
**Event**: SUBAGENT_COMPLETED
**Agent Type**: aidlc-architecture-reviewer-agent
**Message**: done
---
## Review Completed
**Timestamp**: 2026-12-06T10:07:00Z
**Event**: REVIEW_COMPLETED
**Stage**: domain-design
**Reviewer**: aidlc-architecture-reviewer-agent
**Verdict**: READY
---
## Stage Awaiting Approval
**Timestamp**: 2026-12-06T10:08:00Z
**Event**: STAGE_AWAITING_APPROVAL
**Stage**: domain-design
---
"""


class ParseAuditTests(unittest.TestCase):
    def test_entries_are_parsed_in_time_order(self):
        entries = explorer.parse_audit(AUDIT)
        self.assertEqual([e["Event"] for e in entries][:2], ["STAGE_STARTED", "SUBAGENT_DISPATCHED"])
        self.assertEqual(entries[0]["Agent"], "aidlc-architect-agent")

    def test_text_without_events_gives_nothing(self):
        self.assertEqual(explorer.parse_audit("# empty\n---\nno fields here"), [])


class AgentCallsTests(unittest.TestCase):
    def test_lead_helper_and_reviewer_calls_are_found(self):
        result = explorer.agent_calls(explorer.parse_audit(AUDIT))
        roles = [(c["agent"], c["role"]) for c in result["calls"]]
        self.assertIn(("aidlc-architect-agent", "lead"), roles)
        self.assertIn(("aidlc-architecture-reviewer-agent", "reviewer"), roles)
        # the subagent call is filed under the stage that was running
        self.assertTrue(all(c["stage"] == "domain-design" for c in result["calls"]))

    def test_stage_waiting_for_the_person_is_reported(self):
        result = explorer.agent_calls(explorer.parse_audit(AUDIT))
        self.assertEqual(result["currentStage"], "domain-design")
        self.assertEqual(result["currentState"], "waiting")
        self.assertEqual(result["running"], [])

    def test_approval_marks_stage_done(self):
        text = AUDIT + "## Gate\n**Timestamp**: 2026-12-06T10:09:00Z\n**Event**: GATE_APPROVED\n**Stage**: domain-design\n---\n"
        self.assertEqual(explorer.agent_calls(explorer.parse_audit(text))["currentState"], "done")

    def test_unfinished_subagent_is_running(self):
        text = AUDIT.split("## Subagent Completed")[0]
        result = explorer.agent_calls(explorer.parse_audit(text))
        self.assertEqual(result["running"], ["aidlc-architecture-reviewer-agent"])
        self.assertEqual(result["calls"][-1]["status"], "running")

    def test_helper_role_for_non_reviewer_subagent(self):
        text = AUDIT.replace("**Agent Type**: aidlc-architecture-reviewer-agent", "**Agent Type**: aidlc-quality-agent")
        calls = explorer.agent_calls(explorer.parse_audit(text))["calls"]
        self.assertIn(("aidlc-quality-agent", "helper"), [(c["agent"], c["role"]) for c in calls])


class ChecklistTests(unittest.TestCase):
    def test_states_follow_the_marks(self):
        text = "- [x] intent-capture — EXECUTE\n- [ ] market-research — SKIP\n- [-] feasibility — EXECUTE\n- [ ] user-stories — EXECUTE\n"
        self.assertEqual([(c["slug"], c["state"]) for c in explorer.read_checklist(text)],
                         [("intent-capture", "done"), ("market-research", "skipped"),
                          ("feasibility", "current"), ("user-stories", "next")])

    def test_no_checklist_gives_nothing(self):
        self.assertEqual(explorer.read_checklist("# nothing"), [])


class RecipeTests(unittest.TestCase):
    def test_recipe_files_are_read_and_bad_ones_reported(self):
        import tempfile
        from unittest import mock

        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / "good.workflow.json").write_text(
                '{"name": "Investigate", "description": "Find out", "steps": [{"name": "read"}, {"id": "report"}]}',
                encoding="utf-8")
            (folder / "bad.workflow.json").write_text("{not json", encoding="utf-8")
            (folder / "ignored.json").write_text("{}", encoding="utf-8")
            with mock.patch.object(explorer, "recipe_folders",
                                   return_value=[("workspace", folder), ("user", folder / "missing")]):
                result = explorer.read_recipes()
        names = {r["file"]: r for r in result["recipes"]}
        self.assertEqual(set(names), {"good.workflow.json", "bad.workflow.json"})
        self.assertEqual(names["good.workflow.json"]["steps"], ["read", "report"])
        self.assertIn("error", names["bad.workflow.json"])
        self.assertEqual([s["exists"] for s in result["searched"]], [True, False])


class LaneCoverageTests(unittest.TestCase):
    def test_every_stage_is_in_exactly_one_lane_or_setup(self):
        import re

        js = (Path(__file__).resolve().parent.parent / "static" / "workflow.js").read_text(encoding="utf-8")
        lanes = js.split("const LANES = [", 1)[1].split("];", 1)[0]
        setup = js.split("const SETUP = [", 1)[1].split("];", 1)[0]
        placed = []
        for block in lanes.split("slugs:")[1:]:
            placed += re.findall(r'"([a-z0-9-]+)"', block.split("]", 1)[0])
        placed += re.findall(r'"([a-z0-9-]+)"', setup)
        slugs = [s["slug"] for s in explorer.read_stages()]
        self.assertEqual(sorted(placed), sorted(slugs))


class LiveProjectTests(unittest.TestCase):
    def test_activity_reads_this_project(self):
        result = explorer.read_agent_activity()
        for key in ("workflow", "calls", "currentStage", "currentState", "running"):
            self.assertIn(key, result)

    def test_stages_carry_reviewer(self):
        stages = explorer.read_stages()
        self.assertTrue(all("reviewer" in s for s in stages))


if __name__ == "__main__":
    unittest.main()
