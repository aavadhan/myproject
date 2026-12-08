# Tech Stack Decisions: U1 u1-core

Upstream inputs: `requirements.md` (NFR4, NFR5, NFR12, NFR13), `contract-summary.md` (CQ1, CQ2), `team-practices.md`, `nfr-requirements-questions.md` (NQ1).

| ID | Area | Choice | Why |
|---|---|---|---|
| NFR5.6 | Language and run time | Python 3.10 or later, standard library only at run time (`http.server`, `socketserver`, `threading`, `subprocess`, `json`, `secrets`, `hmac`, `hashlib`, `base64`, `pathlib`, `logging`) | NFR4, NFR5; nothing to install to run it |
| NFR5.7 | Web server | `ThreadingHTTPServer` from the standard library | One thread per request (NFR5.2); already used by the prototype |
| NFR5.8 | WebSocket | Written by hand on the standard library: the RFC 6455 handshake (`hashlib`, `base64`), text frames, ping and pong | Contract Design CQ1; no WebSocket package in the standard library |
| NFR5.9 | Internal calls | Internal HTTP on a second loopback listener, with the token | Contract Design CQ2 |
| NFR5.10 | Page | Plain HTML, CSS and JavaScript; no framework, no build step | NFR5 |
| NFR12.1 | Tests | Standard library `unittest`; run with `python -m unittest discover -s dashboard/tests` (the approved verification command) | NFR12; already used |
| NFR12.2 | Coverage | `coverage` as a development-only tool, pinned to one exact version and never imported by the dashboard; the `coverage` figure is the one that decides the 80% floor; when it isn't installed, a standard-library `trace` script kept with the tests measures it instead, counting the same executable lines, and its figure may never be used to lower the bar (NQ1) | NFR12; accurate counts when available, still measurable without it |
| NFR13.1 | Formatting | Black, development-only | NFR13 |

## Notes

- `coverage` and Black are the only installs, both development-only; neither ships with or is needed by the running dashboard.
- The exact pinned `coverage` version is recorded in this document and beside the tests before Code Generation starts, at the moment it is installed.
- Alternatives considered: a third-party WebSocket package (rejected: NFR5 standard library only); the `trace` script alone (kept only as the fallback because its counts are rougher, NQ1).
