"""Tests for dora.py. They build a throwaway git repo in a temporary folder."""

import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import dora  # noqa: E402

GIT = shutil.which("git")
NOW = datetime(2026, 12, 7, 12, 0, tzinfo=timezone.utc)


def run(repo, *args, when=None):
    env = {**os.environ, "GIT_AUTHOR_NAME": "t", "GIT_AUTHOR_EMAIL": "t@example.com",
           "GIT_COMMITTER_NAME": "t", "GIT_COMMITTER_EMAIL": "t@example.com",
           "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull, "GIT_TERMINAL_PROMPT": "0",
           "GIT_EDITOR": "true"}
    if when:
        stamp = when.strftime("%Y-%m-%dT%H:%M:%S+0000")
        env["GIT_AUTHOR_DATE"] = env["GIT_COMMITTER_DATE"] = stamp
    subprocess.run([GIT, "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", "-c", "core.hooksPath=",
                    "-C", str(repo), *args], check=True, capture_output=True, env=env, timeout=30,
                   stdin=subprocess.DEVNULL)


def commit(repo, msg, when):
    (repo / "f.txt").write_text(msg, encoding="utf-8")
    run(repo, "add", "f.txt")
    run(repo, "commit", "-q", "-m", msg, when=when)


def tag(repo, name, when):
    run(repo, "tag", "-a", name, "-m", name, when=when)


@unittest.skipUnless(GIT, "git not installed")
class DoraTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        run(self.repo, "init", "-q")
        d = NOW - timedelta(days=30)
        commit(self.repo, "feat: a", d)
        commit(self.repo, "feat: b", d + timedelta(hours=10))
        tag(self.repo, "v1.0.0", d + timedelta(hours=20))           # lead times 20h and 10h
        commit(self.repo, "hotfix: crash in b", d + timedelta(hours=30))
        tag(self.repo, "v1.0.1", d + timedelta(hours=32))           # v1.0.0 failed; restored in 12h
        commit(self.repo, "feat: c", d + timedelta(days=5))
        tag(self.repo, "v1.1.0", d + timedelta(days=5, hours=4))

    def tearDown(self):
        self.tmp.cleanup()

    def test_four_measures(self):
        r = dora.compute(self.repo, 90, "v*", dora.DEFAULT_FAILURE, now=NOW)
        self.assertEqual(r["deployments"], 3)
        self.assertAlmostEqual(r["deploymentFrequencyPerWeek"], round(3 / (90 / 7), 2))
        self.assertEqual(r["commitsShipped"], 4)
        self.assertEqual(r["leadTimeHoursMedian"], 7.0)  # 20, 10, 2, 4 -> median 7
        self.assertEqual(r["changeFailureRatePercent"], round(100 / 3, 1))
        self.assertEqual(r["timeToRestoreHoursMedian"], 12.0)

    def test_window_leaves_out_old_deployments(self):
        r = dora.compute(self.repo, 7, "v*", dora.DEFAULT_FAILURE, now=NOW)
        self.assertEqual(r["deployments"], 0)
        self.assertIsNone(r["changeFailureRatePercent"])

    def test_main_writes_only_the_results_file(self):
        before = {p.name for p in self.repo.iterdir()}
        self.assertEqual(dora.main(["--repo", str(self.repo)]), 0)
        self.assertTrue((self.repo / ".aidlc-dashboard" / "dora.json").is_file())
        self.assertEqual({p.name for p in self.repo.iterdir()} - before, {".aidlc-dashboard"})

    def test_not_a_repo(self):
        with tempfile.TemporaryDirectory() as plain:
            self.assertEqual(dora.main(["--repo", plain]), 1)


if __name__ == "__main__":
    unittest.main()
