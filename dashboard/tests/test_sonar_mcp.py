import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import sonar_mcp  # noqa: E402

OTHER = {"command": "uvx", "args": ["some-server"], "disabled": False}


def settings(tmp: str, sonar: dict | None = None) -> Path:
    path = Path(tmp) / "mcp.json"
    servers = {"other": OTHER}
    if sonar is not None:
        servers["sonarqube"] = sonar
    path.write_text(json.dumps({"mcpServers": servers}), encoding="utf-8")
    return path


PLACEHOLDER = {"command": "java", "args": ["-jar", "x.jar"], "disabled": True,
               "env": {"SONARQUBE_TOKEN": "${SONARQUBE_TOKEN}", "SONARQUBE_ORG": "<your-sonarqube-cloud-organization-key>"}}


class StatusTests(unittest.TestCase):
    def test_placeholder_is_reported_as_placeholder(self):
        with tempfile.TemporaryDirectory() as tmp:
            s = sonar_mcp.status(settings(tmp, PLACEHOLDER))
        self.assertEqual(s["state"], "Placeholder")
        self.assertFalse(s["checks"]["valuesFilled"])
        self.assertTrue(s["checks"]["tokenFromEnv"])
        self.assertEqual(s["org"], "")

    def test_missing_entry_and_missing_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertFalse(sonar_mcp.status(settings(tmp))["checks"]["entryPresent"])
            self.assertFalse(sonar_mcp.status(Path(tmp) / "none.json")["checks"]["entryPresent"])

    def test_bad_json_is_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "mcp.json"
            path.write_text("{not json", encoding="utf-8")
            with self.assertRaises(sonar_mcp.ConfigError) as ctx:
                sonar_mcp.status(path)
        self.assertEqual(ctx.exception.code, "SETTINGS_UNREADABLE")


class ConfigureTests(unittest.TestCase):
    def test_cloud_values_are_saved_and_others_kept(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = settings(tmp, PLACEHOLDER)
            s = sonar_mcp.configure({"mode": "cloud", "org": "my-org", "region": "us", "enable": True}, path)
            data = json.loads(path.read_text(encoding="utf-8"))
            backup_exists = path.with_name("mcp.json.sonarqube-dashboard.bak").exists()
        entry = data["mcpServers"]["sonarqube"]
        self.assertEqual(data["mcpServers"]["other"], OTHER)
        self.assertEqual(entry["env"]["SONARQUBE_ORG"], "my-org")
        self.assertEqual(entry["env"]["SONARQUBE_URL"], "https://sonarqube.us")
        self.assertEqual(entry["env"]["SONARQUBE_TOKEN"], "${SONARQUBE_TOKEN}")
        self.assertFalse(entry["disabled"])
        self.assertTrue(backup_exists)
        self.assertEqual(s["mode"], "cloud")
        self.assertEqual(s["region"], "us")

    def test_eu_cloud_sets_no_url(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = settings(tmp, PLACEHOLDER)
            sonar_mcp.configure({"mode": "cloud", "org": "my-org", "region": "eu"}, path)
            env = json.loads(path.read_text(encoding="utf-8"))["mcpServers"]["sonarqube"]["env"]
        self.assertNotIn("SONARQUBE_URL", env)

    def test_server_mode_saves_url_and_keeps_off(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = settings(tmp, PLACEHOLDER)
            s = sonar_mcp.configure({"mode": "server", "url": "http://localhost:9000/", "enable": False}, path)
            entry = json.loads(path.read_text(encoding="utf-8"))["mcpServers"]["sonarqube"]
        self.assertEqual(entry["env"]["SONARQUBE_URL"], "http://localhost:9000")
        self.assertNotIn("SONARQUBE_ORG", entry["env"])
        self.assertTrue(entry["disabled"])
        self.assertEqual(s["mode"], "server")

    def test_token_is_refused(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = settings(tmp, PLACEHOLDER)
            before = path.read_text(encoding="utf-8")
            with self.assertRaises(sonar_mcp.ConfigError) as ctx:
                sonar_mcp.configure({"mode": "cloud", "org": "x", "token": "secret"}, path)
            after = path.read_text(encoding="utf-8")
        self.assertEqual(ctx.exception.code, "NO_TOKEN_HERE")
        self.assertEqual(before, after)

    def test_bad_values_are_refused(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = settings(tmp, PLACEHOLDER)
            for body, code in (({"mode": "cloud", "org": "bad org!"}, "BAD_ORG"),
                               ({"mode": "cloud", "org": "ok", "region": "mars"}, "BAD_REGION"),
                               ({"mode": "server", "url": "ftp://x"}, "BAD_URL"),
                               ({"mode": "server", "url": "http://a b"}, "BAD_URL"),
                               ({"mode": "nope"}, "BAD_MODE")):
                with self.subTest(code=code), self.assertRaises(sonar_mcp.ConfigError) as ctx:
                    sonar_mcp.configure(body, path)
                self.assertEqual(ctx.exception.code, code)


if __name__ == "__main__":
    unittest.main()
