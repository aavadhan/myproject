# NFR Requirements Questions: U1 u1-core

Built on `functional-spec.md` and `rules.md` (U1 Functional Design), `requirements.md` (NFR1-NFR14) and `contract-summary.md` (timeouts and retries). Already settled and not asked again: local only and the internal token (NFR1, BR1.1-BR1.4), the allow-list and the forbidden-argument check (NFR2, BR2.3-BR2.4), read-only files (NFR3), Windows 10/11 with Python 3.10+ and current Edge and Chrome (NFR4), standard library only (NFR5), 2-second first view, 1-second refresh and at most 1 second added per command (NFR6), 120-second run limit (NFR7), plain-text display (NFR8), WCAG 2.1 AA (NFR9), TDD with 80% line coverage (NFR12), Black (NFR13), the 1 MB page copy and 10 MB kept output (BR2.10).

## Q1. [Quality] How is the 80% line-coverage floor measured? (NFR12)

The coverage package isn't installed, and the program itself uses only the standard library. A coverage tool is only needed while testing, not to run the dashboard.

A. Install `coverage` as a development-only tool, pinned to one exact version, and run the tests under it; the dashboard itself still uses only the standard library (recommended: the usual tool, accurate line counts)
B. Measure with the standard library's `trace` module through a small script kept with the tests; nothing to install, but the counts are rougher
C. Not yet defined
X. Other (please specify)

[Answer]: X. Other: both, with a fallback - measure with coverage (development-only, pinned to one exact version); when coverage isn't installed, use the standard-library trace script
## Q2. [DevSecOps] Where does the dashboard write its log?

The log records start-up, refused requests (not local, bad token, refused commands), unexpected errors with their error numbers (BR6.2) and each aidlc run's command and outcome. It never records command output or file contents.

A. To the server window only; nothing is kept after it closes (recommended: nothing to clean up, nothing sensitive left on disk)
B. To the server window and a log file in a dashboard-owned folder (`.aidlc-dashboard/logs/`), kept for 7 days
C. Not yet defined
X. Other (please specify)

[Answer]: B
## Q3. [Architect] How many pages may be connected at once?

Each open dashboard tab in the browser holds one WebSocket connection (PageConnection).

A. Up to 10; an 11th is refused with a message to close another dashboard tab (recommended: plenty for one person, and bounds the work done on each push)
B. No limit
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q4. [Architect] What happens if the dashboard server stops unexpectedly?

A. The person starts it again with the same one command; the page shows "The dashboard isn't answering" and reconnects on its own once it is back (C1 reconnect timings). Nothing is lost, because the dashboard keeps no state of its own beyond the run in progress (recommended)
B. The dashboard restarts itself automatically after a crash
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Consolidated Summary Confirmation

- Coverage (Q1): measure the 80% line floor with `coverage`, installed as a development-only tool pinned to one exact version; when it isn't installed, a standard-library `trace` script kept with the tests measures it instead. The dashboard itself still uses only the standard library.
- Log (Q2): the server window plus a log file in the dashboard-owned folder `.aidlc-dashboard/logs/`, kept for 7 days. It records start-up, refused requests, unexpected errors with their error numbers, and each aidlc run's command and outcome; never command output or file contents.
- Page connections (Q3): up to 10 at once; an 11th is refused with a message to close another dashboard tab.
- Server stops unexpectedly (Q4): the person starts it again with the same command; the page shows "The dashboard isn't answering" and reconnects on its own. Nothing is lost.
- Already settled upstream: local only and the internal token, the allow-list and forbidden-argument check, read-only files, Windows 10/11 with Python 3.10+, standard library only, 2-second first view and 1-second refresh, 120-second run limit, plain-text display, WCAG 2.1 AA, TDD with 80% coverage, Black, the 1 MB page copy and 10 MB kept output.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct