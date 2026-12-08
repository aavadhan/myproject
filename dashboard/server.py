"""AI-DLC Dashboard Start page server.

Run from the project folder:  python dashboard/server.py
Then open the address it prints. The server listens on this computer only
(127.0.0.1) and rejects requests whose Host or Origin is not local.
"""

from __future__ import annotations

import json
import mimetypes
import sys
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

if sys.version_info < (3, 10):
    sys.exit("The AI-DLC dashboard needs Python 3.10 or later. Install a newer Python and try again.")

sys.path.insert(0, str(Path(__file__).resolve().parent))
import explorer  # noqa: E402
import launcher  # noqa: E402
import scopes  # noqa: E402
import metrics  # noqa: E402
import opmodel  # noqa: E402
import security_tools  # noqa: E402
import sonar_mcp  # noqa: E402

HOST = "127.0.0.1"
DEFAULT_PORT = 8765
STATIC_DIR = Path(__file__).resolve().parent / "static"
MAX_BODY_BYTES = 64 * 1024


def allowed_hosts(port: int) -> set[str]:
    return {f"127.0.0.1:{port}", f"localhost:{port}"}


def is_local_request(host: str | None, origin: str | None, port: int) -> bool:
    """True only when Host is the local address and Origin (if sent) is too."""
    if host not in allowed_hosts(port):
        return False
    if origin is None:
        return True
    return origin in {f"http://{h}" for h in allowed_hosts(port)}


class Handler(BaseHTTPRequestHandler):
    server_version = "AIDLCDashboard/0.1"

    # --- helpers -----------------------------------------------------------------
    def _port(self) -> int:
        return self.server.server_address[1]

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_error(self, status: int, code: str, message: str, fix: str) -> None:
        self._send_json(status, {"ok": False, "error": {"code": code, "message": message, "fix": fix}})

    def _guard(self) -> bool:
        if is_local_request(self.headers.get("Host"), self.headers.get("Origin"), self._port()):
            return True
        self._send_error(HTTPStatus.FORBIDDEN, "NOT_LOCAL", "This dashboard only answers this computer.",
                         "Open it from this computer at the address the server printed.")
        return False

    def _read_json(self) -> dict | None:
        if "application/json" not in (self.headers.get("Content-Type") or ""):
            self._send_error(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "BAD_REQUEST", "Expected JSON.", "Reload the page and try again.")
            return None
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY_BYTES:
            self._send_error(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "BAD_REQUEST", "Request too large.", "Shorten the description.")
            return None
        try:
            return json.loads(self.rfile.read(length) or b"{}")
        except json.JSONDecodeError:
            self._send_error(HTTPStatus.BAD_REQUEST, "BAD_REQUEST", "The request wasn't valid JSON.", "Reload the page and try again.")
            return None

    def log_message(self, fmt: str, *args) -> None:  # quieter console
        sys.stderr.write("  " + (fmt % args) + "\n")

    # --- routes ------------------------------------------------------------------
    def do_GET(self) -> None:  # noqa: N802
        if not self._guard():
            return
        url = urlparse(self.path)
        if url.path == "/api/v1/explorer":
            self._send_json(HTTPStatus.OK, {"ok": True, "data": explorer.snapshot()})
            return
        if url.path == "/api/v1/opmodel":
            raw = (parse_qs(url.query).get("path") or [""])[0]
            try:
                project = launcher.normalize_path(raw) if raw.strip() else explorer.PROJECT
                if not project.is_dir():
                    raise launcher.LaunchError("MISSING_FOLDER", f"{project} doesn't exist.", "Choose an existing project folder.")
                self._send_json(HTTPStatus.OK, {"ok": True, "data": opmodel.snapshot(project)})
            except launcher.LaunchError as err:
                self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": err.to_dict()})
            return
        if url.path == "/api/v1/metrics":
            self._send_json(HTTPStatus.OK, {"ok": True, "data": metrics.snapshot()})
            return
        if url.path == "/api/v1/security-tools":
            self._send_json(HTTPStatus.OK, {"ok": True, "data": security_tools.status()})
            return
        if url.path == "/api/v1/sonarqube":
            try:
                self._send_json(HTTPStatus.OK, {"ok": True, "data": sonar_mcp.status()})
            except sonar_mcp.ConfigError as err:
                self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": err.to_dict()})
            return
        if url.path == "/api/v1/folders":
            query = parse_qs(url.query)
            try:
                self._send_json(HTTPStatus.OK, {"ok": True, "data": launcher.list_folders((query.get("path") or [None])[0])})
            except launcher.LaunchError as err:
                self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": err.to_dict()})
            return
        self._serve_static(url.path)

    def do_POST(self) -> None:  # noqa: N802
        if not self._guard():
            return
        url = urlparse(self.path)
        body = self._read_json()
        if body is None:
            return
        try:
            if url.path == "/api/v1/check":
                path = launcher.normalize_path(body.get("path", ""))
                info = launcher.inspect_folder(path)
                problem = None
                try:
                    launcher.check_mode(body.get("mode", ""), info)
                except launcher.LaunchError as err:
                    problem = err.to_dict()
                self._send_json(HTTPStatus.OK, {"ok": True, "data": {**info.to_dict(), "problem": problem}})
            elif url.path == "/api/v1/scopes":
                mode = body.get("mode", "")
                if mode not in launcher.MODES:
                    raise launcher.LaunchError("BAD_MODE", "Choose Greenfield or Brownfield.", "Pick one of the two options.")
                raw = body.get("path") or ""
                project = launcher.normalize_path(raw) if raw.strip() else None
                if project is not None and not project.is_dir():
                    project = None  # a folder that doesn't exist yet has no workflows
                self._send_json(HTTPStatus.OK, {"ok": True, "data": scopes.scope_plans(project, mode)})
            elif url.path == "/api/v1/sonarqube":
                try:
                    self._send_json(HTTPStatus.OK, {"ok": True, "data": sonar_mcp.configure(body)})
                except sonar_mcp.ConfigError as err:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": err.to_dict()})
            elif url.path == "/api/v1/run":
                result = launcher.run_aidlc(
                    body.get("path", ""), body.get("mode", ""), body.get("description", ""), body.get("scope") or None
                )
                self._send_json(HTTPStatus.OK, {"ok": True, "data": result.to_dict()})
            else:
                self._send_error(HTTPStatus.NOT_FOUND, "NOT_FOUND", "Unknown address.", "Reload the page.")
        except launcher.LaunchError as err:
            self._send_json(HTTPStatus.BAD_REQUEST, {"ok": False, "error": err.to_dict()})
        except Exception as exc:  # never leave the page without an answer
            self._send_error(HTTPStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Something went wrong in the dashboard.", str(exc))

    def _serve_static(self, url_path: str) -> None:
        name = "index.html" if url_path in ("", "/") else url_path.lstrip("/")
        target = (STATIC_DIR / name).resolve()
        if STATIC_DIR not in target.parents or not target.is_file():  # blocks ../ escapes
            self._send_error(HTTPStatus.NOT_FOUND, "NOT_FOUND", "Not found.", "Reload the page.")
            return
        data = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", (mimetypes.guess_type(target.name)[0] or "application/octet-stream") + "; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Content-Security-Policy", "default-src 'self'")
        self.end_headers()
        self.wfile.write(data)


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PORT
    httpd = ThreadingHTTPServer((HOST, port), Handler)
    print(f"AI-DLC Dashboard is running. Open http://127.0.0.1:{port}/ in your browser.")
    print("Press Ctrl+C to stop.")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
