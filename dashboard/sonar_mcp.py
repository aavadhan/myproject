"""SonarQube MCP server settings for the Start page.

Reads and updates only the `sonarqube` entry in the user's Kiro MCP settings
(~/.kiro/settings/mcp.json); every other server entry is kept exactly as it is.
The token is never accepted, stored or returned: the entry always reads it from
the SONARQUBE_TOKEN environment variable through Kiro's ${...} substitution.
"""

from __future__ import annotations

import json
import os
import re
import shutil
from pathlib import Path

SERVER = "sonarqube"
VERSION = "1.34.0.5518"
TOKEN_REF = "${SONARQUBE_TOKEN}"
CLOUD_URLS = {"eu": None, "us": "https://sonarqube.us", "au": "https://sonarqube.au"}
ORG_KEY = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$")
SERVER_URL = re.compile(r"^https?://[A-Za-z0-9.-]+(:\d{1,5})?(/[A-Za-z0-9._~/-]*)?$")


class ConfigError(Exception):
    def __init__(self, code: str, message: str, fix: str):
        super().__init__(message)
        self.code, self.message, self.fix = code, message, fix

    def to_dict(self) -> dict:
        return {"code": self.code, "message": self.message, "fix": self.fix}


def settings_path() -> Path:
    return Path.home() / ".kiro" / "settings" / "mcp.json"


def tools_dir() -> Path:
    return Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local")) / "security-tools" / "sonarqube-mcp-server"


def jar_path() -> Path:
    return tools_dir() / VERSION / f"sonarqube-mcp-server-{VERSION}.jar"


def _load(path: Path) -> dict:
    if not path.exists():
        return {"mcpServers": {}}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except ValueError as exc:
        raise ConfigError("SETTINGS_UNREADABLE", f"{path} isn't valid JSON.", f"Fix the file by hand first. Details: {exc}")


def token_set() -> bool:
    """Whether SONARQUBE_TOKEN exists for this process or in the user's saved environment. Never reads the value out."""
    if os.environ.get("SONARQUBE_TOKEN"):
        return True
    try:
        import winreg  # Windows only

        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as key:
            value, _ = winreg.QueryValueEx(key, "SONARQUBE_TOKEN")
            return bool(value)
    except (ImportError, OSError):
        return False


def status(path: Path | None = None) -> dict:
    path = path or settings_path()
    entry = _load(path).get("mcpServers", {}).get(SERVER)
    env = (entry or {}).get("env", {})
    url = env.get("SONARQUBE_URL")
    org = env.get("SONARQUBE_ORG", "")
    if not entry:
        mode = None
    elif "SONARQUBE_ORG" in env:
        mode = "cloud"
    else:
        mode = "server"
    placeholder = org.startswith("<") or (url or "").startswith("<")
    checks = {
        "javaFound": bool(shutil.which("java")),
        "jarPresent": jar_path().is_file(),
        "entryPresent": bool(entry),
        "tokenFromEnv": env.get("SONARQUBE_TOKEN") == TOKEN_REF,
        "tokenSet": token_set(),
        "valuesFilled": bool(entry) and not placeholder,
    }
    enabled = bool(entry) and not entry.get("disabled", False)
    ready = all(checks.values()) and enabled
    return {
        "settingsFile": str(path),
        "version": VERSION,
        "jar": str(jar_path()),
        "mode": mode,
        "region": next((k for k, v in CLOUD_URLS.items() if v == url), "eu") if mode == "cloud" else None,
        "url": url if mode == "server" else None,
        "org": "" if placeholder else org,
        "enabled": enabled,
        "checks": checks,
        "state": "Ready" if ready else ("Placeholder" if not checks["valuesFilled"] else ("Off" if not enabled else "Incomplete")),
    }


def configure(body: dict, path: Path | None = None) -> dict:
    """Fill in the non-secret values and switch the entry on or off. The token stays an environment reference."""
    path = path or settings_path()
    if any(k.lower().find("token") >= 0 for k in body):
        raise ConfigError("NO_TOKEN_HERE", "The dashboard never takes the token.",
                          "Set it as the SONARQUBE_TOKEN environment variable instead (see the steps on the page).")
    mode = body.get("mode")
    env = {"STORAGE_PATH": str(tools_dir() / "storage"), "SONARQUBE_TOKEN": TOKEN_REF}
    if mode == "cloud":
        org = (body.get("org") or "").strip()
        region = body.get("region") or "eu"
        if not ORG_KEY.match(org):
            raise ConfigError("BAD_ORG", "The organization key can only use letters, digits, '-', '_' and '.'.",
                              "Copy it from SonarQube Cloud: My Organizations.")
        if region not in CLOUD_URLS:
            raise ConfigError("BAD_REGION", "Choose EU, US or AU.", "Pick the region of your organization.")
        env["SONARQUBE_ORG"] = org
        if CLOUD_URLS[region]:
            env["SONARQUBE_URL"] = CLOUD_URLS[region]
    elif mode == "server":
        url = (body.get("url") or "").strip().rstrip("/")
        if not SERVER_URL.match(url):
            raise ConfigError("BAD_URL", "The server address must look like https://sonarqube.example.com or http://localhost:9000.",
                              "Type the address you open SonarQube at, without spaces.")
        env["SONARQUBE_URL"] = url
    else:
        raise ConfigError("BAD_MODE", "Choose SonarQube Cloud or SonarQube Server.", "Pick one of the two options.")

    data = _load(path)
    servers = data.setdefault("mcpServers", {})
    old = servers.get(SERVER, {})
    servers[SERVER] = {
        "command": "java",
        "args": ["-jar", str(jar_path())],
        "env": env,
        "disabled": not bool(body.get("enable")),
        "autoApprove": old.get("autoApprove", []),
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        backup = path.with_name(path.name + ".sonarqube-dashboard.bak")  # never overwrite the user's own .bak
        backup.write_bytes(path.read_bytes())
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)
    return status(path)
