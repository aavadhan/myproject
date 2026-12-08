import json
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import opmodel  # noqa: E402


class OpModelTests(unittest.TestCase):
    def test_dora_file_read_and_missing(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            self.assertFalse(opmodel.dora(p)["found"])
            (p / ".aidlc-dashboard").mkdir()
            (p / ".aidlc-dashboard" / "dora.json").write_text(json.dumps({"deployments": 3, "leadTimeHoursMedian": 7.0}), encoding="utf-8")
            d = opmodel.dora(p)
        self.assertTrue(d["found"])
        self.assertEqual(d["leadTimeHoursMedian"], 7.0)

    def test_bad_dora_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            (p / ".aidlc-dashboard").mkdir()
            (p / ".aidlc-dashboard" / "dora.json").write_text("{bad", encoding="utf-8")
            self.assertIn("error", opmodel.dora(p))

    def test_ai_share_from_collector_database(self):
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp) / "stats.db"
            con = sqlite3.connect(db)
            con.execute("CREATE TABLE commits (repo_name TEXT, ai_additions INT, human_additions INT, mixed_additions INT,"
                        " ai_accepted INT, reported_at TEXT)")
            con.executemany("INSERT INTO commits VALUES (?,?,?,?,?,?)",
                            [("MyApp", 60, 30, 10, 50, "2026-12-01"), ("other", 5, 5, 0, 5, "2026-12-02")])
            con.commit()
            con.close()
            r = opmodel.ai_share(Path(tmp) / "myapp", db)
        self.assertTrue(r["found"])
        self.assertEqual(r["commits"], 1)
        self.assertEqual(r["aiSharePercent"], 70.0)

    def test_no_collector_database(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertFalse(opmodel.ai_share(Path(tmp), Path(tmp) / "none.db")["found"])


if __name__ == "__main__":
    unittest.main()
