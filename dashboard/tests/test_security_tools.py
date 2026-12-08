import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import security_tools  # noqa: E402


class StatusTests(unittest.TestCase):
    def make(self, tmp: Path, servers: dict) -> tuple[Path, Path]:
        root = tmp / "security-tools"
        (root / "gitleaks").mkdir(parents=True)
        (root / "gitleaks" / "gitleaks.exe").write_bytes(b"x")
        tools = [
            {"id": "gitleaks", "name": "Gitleaks", "category": "Secrets", "version": "8.30.1",
             "program": str(root / "gitleaks" / "gitleaks.exe"), "launcher": None, "mcp": None, "verified": "checksums"},
            {"id": "trivy", "name": "Trivy", "category": "IaC", "version": "0.77.0",
             "program": str(root / "trivy" / "trivy.exe"), "launcher": None, "mcp": "trivy", "verified": "checksums"},
            {"id": "semgrep", "name": "Semgrep CE", "category": "SAST", "version": "1.188.0",
             "program": str(root / "semgrep.exe"), "launcher": None, "mcp": "semgrep", "verified": "pip"},
        ]
        (root / "tools.json").write_text(json.dumps({"root": str(root), "tools": tools}), encoding="utf-8")
        settings = tmp / "mcp.json"
        settings.write_text(json.dumps({"mcpServers": servers}), encoding="utf-8")
        return root, settings

    def test_installed_and_mcp_states(self):
        with tempfile.TemporaryDirectory() as tmp:
            root, settings = self.make(Path(tmp), {"trivy": {"disabled": False}, "semgrep": {"disabled": True}})
            s = security_tools.status(root, settings)
        by = {t["id"]: t for t in s["tools"]}
        self.assertTrue(by["gitleaks"]["installed"])
        self.assertFalse(by["trivy"]["installed"])
        self.assertEqual(by["gitleaks"]["mcpState"], "No official MCP server")
        self.assertEqual(by["trivy"]["mcpState"], "On")
        self.assertTrue(by["semgrep"]["mcpState"].startswith("Configured, off"))

    def test_mcp_not_configured(self):
        with tempfile.TemporaryDirectory() as tmp:
            root, settings = self.make(Path(tmp), {})
            by = {t["id"]: t for t in security_tools.status(root, settings)["tools"]}
        self.assertEqual(by["trivy"]["mcpState"], "Not configured")

    def test_no_manifest(self):
        with tempfile.TemporaryDirectory() as tmp:
            s = security_tools.status(Path(tmp), Path(tmp) / "none.json")
        self.assertFalse(s["found"])
        self.assertEqual(s["tools"], [])


if __name__ == "__main__":
    unittest.main()
