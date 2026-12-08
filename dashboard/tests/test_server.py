import http.client
import json
import sys
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import server  # noqa: E402


class LocalOnlyRuleTests(unittest.TestCase):
    def test_local_host_without_origin_is_allowed(self):
        self.assertTrue(server.is_local_request("127.0.0.1:8765", None, 8765))
        self.assertTrue(server.is_local_request("localhost:8765", None, 8765))

    def test_other_host_is_refused(self):
        self.assertFalse(server.is_local_request("192.168.1.5:8765", None, 8765))
        self.assertFalse(server.is_local_request("evil.example:8765", None, 8765))
        self.assertFalse(server.is_local_request(None, None, 8765))

    def test_foreign_origin_is_refused(self):
        self.assertFalse(server.is_local_request("127.0.0.1:8765", "http://evil.example", 8765))

    def test_local_origin_is_allowed(self):
        self.assertTrue(server.is_local_request("127.0.0.1:8765", "http://127.0.0.1:8765", 8765))


class ServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()

    def request(self, method, path, body=None, headers=None):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        all_headers = {"Host": f"127.0.0.1:{self.port}"}
        all_headers.update(headers or {})
        data = None
        if body is not None:
            data = json.dumps(body)
            all_headers["Content-Type"] = "application/json"
        conn.request(method, path, body=data, headers=all_headers)
        response = conn.getresponse()
        payload = response.read()
        conn.close()
        return response.status, payload

    def test_page_loads(self):
        status, payload = self.request("GET", "/")
        self.assertEqual(status, 200)
        self.assertIn(b"Greenfield", payload)
        self.assertIn(b"Brownfield", payload)
        self.assertIn(b"Run AIDLC", payload)

    def test_design_page_and_scripts_load(self):
        for path, marker in (("/design.html", b"Dashboard design"), ("/design.js", b"function select"),
                             ("/design-data.js", b"ProjectLauncher"), ("/design.css", b".design-layout")):
            with self.subTest(path=path):
                status, payload = self.request("GET", path)
                self.assertEqual(status, 200)
                self.assertIn(marker, payload)

    def test_design_data_lists_every_component_once(self):
        _, payload = self.request("GET", "/design-data.js")
        text = payload.decode("utf-8")
        names = ["CommandRunner", "ProjectReader", "ProjectLauncher", "WorkflowStatus", "AgentCatalog",
                 "DoctorCheck", "CommandPanel", "HarnessManager", "QuestionWalkthrough", "GateApproval",
                 "ApprovalTest", "LocalServer", "DashboardPage"]
        for name in names:
            with self.subTest(name=name):
                self.assertEqual(text.count(f'name: "{name}", group'), 1)

    def test_static_escape_is_blocked(self):
        status, _ = self.request("GET", "/../server.py")
        self.assertEqual(status, 404)

    def test_foreign_host_is_refused(self):
        status, payload = self.request("GET", "/", headers={"Host": "evil.example"})
        self.assertEqual(status, 403)
        self.assertEqual(json.loads(payload)["error"]["code"], "NOT_LOCAL")

    def test_foreign_origin_post_is_refused(self):
        status, _ = self.request("POST", "/api/v1/check", {"path": "C:\\", "mode": "brownfield"},
                                 headers={"Origin": "http://evil.example"})
        self.assertEqual(status, 403)

    def test_check_reports_mode_problem(self):
        status, payload = self.request("POST", "/api/v1/check", {"path": str(Path(__file__).resolve().parent), "mode": "greenfield"})
        self.assertEqual(status, 200)
        data = json.loads(payload)["data"]
        self.assertTrue(data["exists"])
        self.assertEqual(data["problem"]["code"], "NOT_EMPTY")

    def test_run_with_bad_path_is_refused(self):
        status, payload = self.request("POST", "/api/v1/run", {"path": "C:\\a&b", "mode": "greenfield", "description": "x"})
        self.assertEqual(status, 400)
        self.assertEqual(json.loads(payload)["error"]["code"], "UNSAFE_PATH")

    def test_non_json_post_is_refused(self):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        conn.request("POST", "/api/v1/run", body="path=x", headers={"Host": f"127.0.0.1:{self.port}", "Content-Type": "application/x-www-form-urlencoded"})
        response = conn.getresponse()
        response.read()
        conn.close()
        self.assertEqual(response.status, 415)

    def test_explorer_endpoint_returns_every_section(self):
        status, payload = self.request("GET", "/api/v1/explorer")
        self.assertEqual(status, 200)
        data = json.loads(payload)["data"]
        self.assertIn("generatedAt", data)
        for section in ("install", "plugins", "stages", "scopes", "agents", "activity", "skills", "sensors",
                        "hooks", "memory", "knowledge", "workflows", "sessions", "recipes"):
            with self.subTest(section=section):
                self.assertIn(section, data)
                self.assertIn("ok", data[section])

    def test_explorer_section_failure_is_contained(self):
        import explorer

        def boom():
            raise ValueError("bad file")

        result = explorer._section(boom)
        self.assertFalse(result["ok"])
        self.assertIn("bad file", result["error"])

    def test_explorer_page_and_assets_load(self):
        for path in ("/explorer.html", "/explorer.js", "/explorer.css", "/workflow.html", "/workflow.js", "/workflow.css",
                     "/extension-rules.html", "/extension-rules.js", "/extension-rules.css",
                     "/outofbox.html", "/outofbox.js", "/outofbox.css"):
            with self.subTest(path=path):
                status, _ = self.request("GET", path)
                self.assertEqual(status, 200)

    def test_explorer_endpoint_refuses_foreign_host(self):
        status, _ = self.request("GET", "/api/v1/explorer", headers={"Host": "evil.example"})
        self.assertEqual(status, 403)

    def test_scopes_endpoint_lists_plans(self):
        status, payload = self.request("POST", "/api/v1/scopes", {"path": "", "mode": "brownfield"})
        self.assertEqual(status, 200)
        data = json.loads(payload)["data"]
        self.assertEqual(data["mode"], "brownfield")
        self.assertTrue(any(s["name"] == "feature" for s in data["scopes"]))

    def test_scopes_endpoint_refuses_bad_mode(self):
        status, payload = self.request("POST", "/api/v1/scopes", {"path": "", "mode": "sideways"})
        self.assertEqual(status, 400)
        self.assertEqual(json.loads(payload)["error"]["code"], "BAD_MODE")

    def test_run_with_unknown_scope_is_refused(self):
        status, payload = self.request("POST", "/api/v1/run", {"path": str(Path(__file__).resolve().parent),
                                                               "mode": "brownfield", "description": "x", "scope": "bogus"})
        self.assertEqual(status, 400)
        self.assertEqual(json.loads(payload)["error"]["code"], "UNKNOWN_SCOPE")

    def test_start_page_has_browse_and_recipes(self):
        _, payload = self.request("GET", "/")
        self.assertEqual(payload.count(b'class="secondary browse"'), 2)
        self.assertIn(b'id="folder-dialog"', payload)
        self.assertIn(b"/recipes.js", payload)
        status, script = self.request("GET", "/recipes.js")
        self.assertEqual(status, 200)
        for marker in (b"bundled://investigate", b"bundled://feature-pipeline", b"/api/v1/folders",
                       b"Semgrep", b"Dependency-Check", b"Pass or Fail?", b"scan-report.md",
                       b"NeMo Guardrails", b"guardrails\\\\scan.py", b"guardrails-report.md"):
            with self.subTest(marker=marker):
                self.assertIn(marker, script)
        self.assertNotIn(b"innerHTML", script)

    def test_folder_listing_of_a_drive_and_home(self):
        status, payload = self.request("GET", "/api/v1/folders")
        self.assertEqual(status, 200)
        data = json.loads(payload)["data"]
        self.assertTrue(data["drives"])
        status, _ = self.request("GET", "/api/v1/folders?path=" + data["drives"][0])
        self.assertEqual(status, 200)

    def test_folder_listing_refuses_unsafe_path(self):
        status, payload = self.request("GET", "/api/v1/folders?path=C:%5Ca%26b")
        self.assertEqual(status, 400)
        self.assertEqual(json.loads(payload)["error"]["code"], "UNSAFE_PATH")

    def test_sonarqube_status_endpoint_and_panel(self):
        status, payload = self.request("GET", "/api/v1/sonarqube")
        self.assertEqual(status, 200)
        self.assertIn("checks", json.loads(payload)["data"])
        _, page = self.request("GET", "/")
        self.assertIn(b'id="sonar-title"', page)
        self.assertIn(b"/sonar.js", page)

    def test_sonarqube_configure_refuses_a_token_over_http(self):
        status, payload = self.request("POST", "/api/v1/sonarqube", {"mode": "cloud", "org": "x", "token": "secret"})
        self.assertEqual(status, 400)
        self.assertEqual(json.loads(payload)["error"]["code"], "NO_TOKEN_HERE")

    def test_security_tools_endpoint_and_panel(self):
        status, payload = self.request("GET", "/api/v1/security-tools")
        self.assertEqual(status, 200)
        self.assertIn("tools", json.loads(payload)["data"])
        _, page = self.request("GET", "/")
        self.assertIn(b'id="sec-tools-title"', page)
        status, _ = self.request("GET", "/security-tools.js")
        self.assertEqual(status, 200)

    def test_folder_listing(self):
        status, payload = self.request("GET", "/api/v1/folders?path=" + str(Path(__file__).resolve().parent.parent))
        self.assertEqual(status, 200)
        self.assertIn("tests", json.loads(payload)["data"]["folders"])


if __name__ == "__main__":
    unittest.main()
