import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import launcher  # noqa: E402
import scopes  # noqa: E402

STATE = """# AI-DLC State
- **Scope**: mvp
## Stages
- [x] workspace-scaffold — EXECUTE
- [x] state-init — EXECUTE
- [x] intent-capture — EXECUTE
- [ ] market-research — SKIP
- [x] feasibility — EXECUTE
- [-] scope-definition — EXECUTE
- [ ] rough-mockups — EXECUTE
"""


def make_workflow(root: Path, state_text: str, name: str = "261206-demo") -> None:
    record = root / "aidlc" / "spaces" / "default" / "intents" / name
    record.mkdir(parents=True)
    (record / "aidlc-state.md").write_text(state_text, encoding="utf-8")


class StageProgressTests(unittest.TestCase):
    def test_counts_leave_out_setup_and_skipped_stages(self):
        progress = scopes.stage_progress(STATE)
        self.assertEqual(progress["total"], 4)
        self.assertEqual(progress["completed"], 2)
        self.assertEqual(progress["current"], "scope-definition")
        self.assertFalse(progress["finished"])

    def test_all_done_is_finished(self):
        text = STATE.replace("[-]", "[x]").replace("[ ] rough", "[x] rough")
        self.assertTrue(scopes.stage_progress(text)["finished"])

    def test_empty_state_has_no_stages(self):
        self.assertEqual(scopes.stage_progress("")["total"], 0)


class ScopePlanTests(unittest.TestCase):
    def test_every_scope_is_listed_with_its_plan(self):
        data = scopes.scope_plans(None, "greenfield")
        names = [s["name"] for s in data["scopes"]]
        self.assertIn("mvp", names)
        self.assertEqual(data["suggested"], "mvp")
        mvp = next(s for s in data["scopes"] if s["name"] == "mvp")
        self.assertGreater(mvp["stageCount"], 0)
        self.assertTrue(mvp["agents"])
        self.assertNotIn("orchestrator", mvp["agents"])

    def test_reverse_engineering_runs_only_for_brownfield(self):
        def runs(mode):
            feature = next(s for s in scopes.scope_plans(None, mode)["scopes"] if s["name"] == "feature")
            return next(st for st in feature["stages"] if st["slug"] == "reverse-engineering")

        self.assertFalse(runs("greenfield")["runs"])
        self.assertEqual(runs("greenfield")["reason"], "only for existing code")
        self.assertTrue(runs("brownfield")["runs"])
        self.assertEqual(scopes.scope_plans(None, "brownfield")["suggested"], "feature")

    def test_status_reads_workflows_in_the_folder(self):
        with tempfile.TemporaryDirectory() as tmp:
            make_workflow(Path(tmp), STATE)
            data = scopes.scope_plans(Path(tmp), "greenfield")
        mvp = next(s for s in data["scopes"] if s["name"] == "mvp")
        self.assertEqual(mvp["status"]["state"], "In progress")
        self.assertIn("2 of 4", mvp["status"]["text"])
        poc = next(s for s in data["scopes"] if s["name"] == "poc")
        self.assertEqual(poc["status"]["state"], "Not started")

    def test_finished_workflow_is_done(self):
        status = scopes.scope_status("mvp", [{"scope": "mvp", "finished": True, "total": 4, "completed": 4,
                                               "current": "", "id": "x", "updated": "1"}])
        self.assertEqual(status["state"], "Done")

    def test_folder_without_aidlc_has_no_workflows(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(scopes.folder_workflows(Path(tmp)), [])
        self.assertEqual(scopes.folder_workflows(None), [])

    def test_known_scope_check(self):
        self.assertTrue(scopes.is_known_scope("mvp"))
        self.assertFalse(scopes.is_known_scope("not-a-scope"))
        self.assertFalse(scopes.is_known_scope("MVP; rm"))
        self.assertFalse(scopes.is_known_scope(""))


class StartCommandScopeTests(unittest.TestCase):
    def test_scope_goes_before_the_description(self):
        self.assertEqual(launcher.build_start_command("Build it", "mvp"), '/aidlc --scope mvp "Build it"')
        self.assertEqual(launcher.build_start_command("", "poc"), "/aidlc --scope poc")
        self.assertEqual(launcher.build_start_command("Build it"), '/aidlc "Build it"')

    def test_unknown_scope_is_refused(self):
        with self.assertRaises(launcher.LaunchError) as ctx:
            launcher.check_scope("bogus", Path(tempfile.gettempdir()))
        self.assertEqual(ctx.exception.code, "UNKNOWN_SCOPE")

    def test_no_scope_lets_aidlc_choose(self):
        self.assertIsNone(launcher.check_scope("", Path(tempfile.gettempdir())))
        self.assertIsNone(launcher.check_scope(None, Path(tempfile.gettempdir())))

    def test_run_with_scope_builds_scoped_command(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "new-app"
            started = []
            result = launcher.run_aidlc(str(target), "greenfield", "Build it", "mvp",
                                        popen=lambda args, **kw: started.append(args), which=lambda n: "kiro")
        self.assertEqual(result.start_command, '/aidlc --scope mvp "Build it"')
        self.assertIn("Plan chosen: mvp.", result.steps)
        self.assertEqual(started, [["kiro", str(target.resolve())]])


if __name__ == "__main__":
    unittest.main()
