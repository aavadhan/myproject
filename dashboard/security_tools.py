"""Security tools status for the Start page.

Reads the install list (%LOCALAPPDATA%\\security-tools\\tools.json) and the user's Kiro MCP settings,
and checks that each tool's files exist. It never runs a tool and never writes anything.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import sonar_mcp

TOKEN_ENV = {"semgrep": "SEMGREP_APP_TOKEN", "sonarqube": "SONARQUBE_TOKEN"}


def tools_root() -> Path:
    return Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local")) / "security-tools"


def _env_set(name: str) -> bool:
    if os.environ.get(name):
        return True
    try:
        import winreg

        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as key:
            return bool(winreg.QueryValueEx(key, name)[0])
    except (ImportError, OSError):
        return False


def status(root: Path | None = None, settings: Path | None = None) -> dict:
    root = root or tools_root()
    manifest = root / "tools.json"
    if not manifest.is_file():
        return {"root": str(root), "found": False, "tools": []}
    data = json.loads(manifest.read_text(encoding="utf-8"))
    settings = settings or sonar_mcp.settings_path()
    try:
        servers = json.loads(settings.read_text(encoding="utf-8")).get("mcpServers", {}) if settings.exists() else {}
    except ValueError:
        servers = {}
    tools = []
    for t in data.get("tools", []):
        program = Path(t.get("program") or "")
        launcher = Path(t["launcher"]) if t.get("launcher") else None
        mcp = t.get("mcp")
        entry = servers.get(mcp) if mcp else None
        token_env = TOKEN_ENV.get(mcp or "")
        if not mcp:
            mcp_state = "No official MCP server"
        elif entry is None:
            mcp_state = "Not configured"
        elif entry.get("disabled"):
            mcp_state = "Configured, off" + (f" (needs {token_env})" if token_env and not _env_set(token_env) else "")
        else:
            mcp_state = "On" + (f" - {token_env} not set" if token_env and not _env_set(token_env) else "")
        tools.append({
            "id": t.get("id"), "name": t.get("name"), "category": t.get("category"), "version": t.get("version"),
            "installed": program.exists(), "program": str(program),
            "launcher": str(launcher) if launcher and launcher.exists() else None,
            "mcp": mcp, "mcpState": mcp_state, "verified": t.get("verified"),
        })
    return {"root": str(root), "found": True, "settingsFile": str(settings), "tools": tools}
