# Security Requirements: U1 u1-core

Upstream inputs: `requirements.md` (NFR1, NFR2, NFR3, NFR8, NFR14), `rules.md` and `functional-spec.md` (U1 Functional Design), `contract-summary.md`, `nfr-requirements-questions.md` (NQ1-NQ4). Threats are named against OWASP Top 10:2025.

## Requirements

| ID | Requirement | Measure | Threat (OWASP 2025) | Rules |
|---|---|---|---|---|
| NFR1.1 | Both listeners bind to 127.0.0.1 only. | A connection to the machine's network address on the dashboard port is refused (test). | A01 Broken Access Control | BR1.1 |
| NFR1.2 | Every page request and WebSocket handshake is refused unless Host is `127.0.0.1:<port>` or `localhost:<port>`, and any Origin is `http://127.0.0.1:<port>` or `http://localhost:<port>`. | Refused with 403 NOT_LOCAL in 100% of tests with a foreign Host or Origin, including the handshake. | A01, cross-site request forgery and DNS rebinding | BR1.2, BR1.3 |
| NFR1.3 | Every internal call carries the internal token: at least 128 random bits made fresh at each start with the standard library's secure random source, compared in constant time, never sent to the page or written to the log. | 401 BAD_INTERNAL_TOKEN for a missing or wrong token; the token appears in no page response or log line (test). | A07 Authentication Failures | BR1.4 |
| NFR2.1 | Only a run whose whole argument list matches one allow-list entry starts. | Every unlisted command, and every listed command with an extra argument, is refused (test). | A06 Insecure Design | BR2.3 |
| NFR2.2 | No run, and no allow-list entry, may contain anything that weakens AI-DLC's checks, in either `--option value` or `--option=value` form. | A test list of weakening arguments, in both forms, is refused at run, registration and start-up (closes Functional Design finding R-07). | A06 | BR2.4 |
| NFR2.3 | Arguments containing `& \| < > ^ % ! \` "` or a line break are refused, naming the character. | Refused with BLOCKED_CHARACTER (test). | A05 Injection | BR2.2 |
| NFR3.1 | aidlc is started from an argument list with no shell. | No call in the core passes a command line string or asks for a shell (code review and test). | A05 | BR2.5 |
| NFR3.2 | File reads resolve links and stay under `<project>/.kiro` and `<project>/aidlc`; static files stay under the static folder. | `..`, absolute paths and link escapes are refused (test). | A01 | BR3.1 |
| NFR3.3 | The core never writes under `.kiro/` or `aidlc/`. Its only writes are its own log in `.aidlc-dashboard/logs/` (NQ2). | No write call targets those folders (code review and test). | A08 Software or Data Integrity Failures | BR3.2 |
| NFR8.1 | All command output and file text reaches the page as plain text. | The page frame inserts no server text as HTML (code review). | A05 (cross-site scripting) | BR7.5 |
| NFR8.2 | Unexpected errors show only a fixed message and an error number; details go to the log. | No exception text in any page response (test). | A02 Security Misconfiguration | BR6.2 |
| NFR14.1 | The core never starts any program except aidlc; starting Kiro IDE belongs to U2 and is outside CommandRunner. | CommandRunner refuses any first argument other than aidlc (test). | A06 | BR2.1 |

## Accessibility of the Shared Page Frame (NFR9)

The frame, the confirm dialog, the result card and the error card are U1's; feature units reuse them. Keyboard use, the tab pattern and dialog focus are set in BR7.3.

| ID | Requirement | Measure |
|---|---|---|
| NFR9.1 | Results, errors and connection notices appear in a live region so a screen reader announces them. | Test finds a live region on the result card, error card and connection notice; manual check with a screen reader. |
| NFR9.2 | Text and controls meet WCAG 2.1 AA contrast (4.5:1 text, 3:1 large text and controls) in both themes. | Contrast of the frame's colour pairs is calculated in a test for light and dark. |
| NFR9.3 | No status is shown by colour alone: every colour status has a text label or icon beside it. | Test finds a text label on each status class the frame defines. |

## Data Protection

The core holds no personal data, passwords or keys. The log records commands and outcomes but never command output or file contents (NQ2). The internal token lives only in memory.

## Threat Considerations

| Threat | Covered by |
|---|---|
| Another machine on the network drives the dashboard | NFR1.1 |
| A web page in the same browser sends requests to the dashboard | NFR1.2 |
| Another local program calls the internal parts | NFR1.3 |
| A typed command, or a feature unit, weakens AI-DLC's checks | NFR2.1, NFR2.2 |
| Shell injection through a path or argument | NFR2.3, NFR3.1 |
| Reading files outside the project | NFR3.2 |
| Script in command output runs in the page | NFR8.1 |
| Error details reveal internals | NFR8.2 |

## Compliance

No regulatory regime applies: a local developer tool with no personal data. The project rule "ALWAYS make the dashboard reachable from this computer only" (`project.md`) is met by NFR1.1 and NFR1.2.
