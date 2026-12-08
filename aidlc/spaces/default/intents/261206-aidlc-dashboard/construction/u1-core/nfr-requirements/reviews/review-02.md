## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-07T02:14:06Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/observability-requirements.md > Logging, NFR7.13 and NFR3.4 | NFR7.13 logs "each aidlc run's arguments" and refused values (up to 200 characters). NFR3.4 says the text a person typed into a description field is never logged. These conflict. The Start page action `start.run` carries a free-text `description`, and the Commands tab sends typed `commandText`. Both can reach an aidlc run's argument list, so a developer cannot satisfy both lines. | Decide what a run's log line may hold. For example, log only the matched allow-list entry name and the argument count, never free-text or value-slot arguments. Then reword NFR7.13 and NFR3.4 so they agree, and add a test measure for it. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/performance-requirements.md > NFR6.4, NFR7.6; tech-stack-decisions.md > NFR5.8 | The WebSocket layer is hand-written, but no requirement covers a stalled or hostile page connection. NFR6.4 promises a push to all 10 pages within 500 ms. NFR7.7 says one failing part never stops the core. A tab whose socket buffer is full or has stopped reading can block a blocking send and delay every other tab's push. Nothing bounds inbound frame size, rejects unmasked client frames, sets an idle or ping-timeout, or limits HTTP request body size. A large frame or body therefore has no stated limit. | Add measurable requirements. They should cover: a per-connection send timeout after which that page is dropped without delaying the others; a maximum inbound frame and message size; rejection of unmasked or oversized client frames; an idle and ping timeout; and a maximum HTTP request body size. Add a test with one stalled stub page among 10 that still meets NFR6.4 for the other 9. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/traceability.json > coverage NFR9 (N/A) | NFR9 (WCAG 2.1 AA) is marked N/A because it is "set in U1 Functional Design BR7.3". BR7.3 covers only keyboard use, the tab pattern and dialog focus. It says nothing about results announced to screen readers, AA contrast, or status never shown by colour alone. U1 owns the page frame, the confirm dialog, the result card and the error card, and the feature units reuse those blocks. So part of NFR9 has no owner in this unit, and the N/A reason is wrong for it. | Either add NFR9.x requirements for the frame's shared parts (live-region announcement of results and errors, AA contrast in both themes, a text or icon cue beside every colour status, with a check method), or change the N/A to name the exact Functional Design rules that cover each NFR9 clause. Add the missing clauses to the Functional Design if they are not there. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/observability-requirements.md > NFR7.12, NFR7.13 | Refused Host values, refused commands and run arguments are written to log lines. A refused argument can contain a line break, since BLOCKED_CHARACTER fires on exactly that. A logged value could then forge a log line. No requirement says to escape or strip control characters in logged values. | Require that CR, LF and other control characters in any logged value are escaped, and test it with a refused argument that contains a line break. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/performance-requirements.md > NFR7.1 | A run is "stopped" at 120 seconds, and the test uses a stub that only sleeps. On Windows, stopping the aidlc process may leave child processes running, and nothing requires the whole process tree to end. | Require that a timeout ends the run's whole process tree. Test it with a stub that starts a child process. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/tech-stack-decisions.md > NFR12.2 | The 80% floor can be measured by either `coverage` or a `trace` script whose counts the document itself calls "rougher". It does not say which result decides pass or fail, or how the two figures compare. The `coverage` version is left to "chosen when it is installed". An unpinned version conflicts with the pinning the project asks for. | Name the tool whose figure decides the floor. State that the `trace` figure may not be used to lower the bar, for example by requiring a stated margin or the same line-counting basis. Record the exact `coverage` version in this document before Code Generation. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/traceability.json > coverage NFR6 and NFR14 (OK) | Both rows are marked fully OK, but only part of each requirement is covered here. NFR6's "status refresh completes within 1 second" has no target in this unit. It belongs to the Status unit (U3), which this unit's artifacts do not name. NFR14's rules (kiro started with no shell, only the folder path as argument, only from Run AIDLC) are carried out by the Start unit (U2). NFR14.1 states only that CommandRunner refuses other programs. | Say in the coverage target that the remaining part of NFR6 and NFR14 is handed to U3 and U2 respectively, or add those clauses as cross-unit expectations here. | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/scalability-requirements.md > NFR5.1 | The refusal of an 11th WebSocket handshake gives only a message. No HTTP status or handshake behaviour is stated, so the page frame's handling is open. | State the status code, for example 503, and what the frame shows when the handshake is refused. | Resolved (reviewer) |
| R-09 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/nfr-requirements/performance-requirements.md > Resource Constraints (NFR7.17 to NFR7.20) | The limits cover sending to pages, frame size, WebSocket idle and body size. Nothing limits how long the core waits to read request headers or a body from a stalled HTTP or WebSocket-handshake client. NFR5.2 gives each request its own thread, so a local client that connects and sends nothing holds a thread for good. | Add a read timeout for request line, headers and body (for example 10 seconds), and a header size cap. Add a stalled-client test that expects the connection to be closed. | New |

> R-01 Reviewer note: NFR7.13 now logs only the entry name, argument count, run key, outcome, exit code and duration for a run. NFR3.4 matches it, allows only a refused value cut to 200 characters, and has a marker-string test.

> R-02 Reviewer note: NFR7.17 sets a 2-second send timeout. NFR7.18 sets a 64 KB frame limit and closes unmasked or unknown-opcode frames. NFR7.19 sets a 30-second ping with a 10-second answer window. NFR7.20 sets a 1 MB body limit with 413. A stalled-page test sits among 10 pages. The remaining gap on the HTTP read side is a new Minor finding below.

> R-03 Reviewer note: NFR9.1 to NFR9.3 add the live region, AA contrast in both themes, and a text label beside every colour status, each with a test. NFR9 is now traced as OK, with keyboard and dialog focus left to BR7.3.

> R-04 Reviewer note: NFR7.16 escapes control characters in logged values. A refused argument with a line break must give exactly one log line (test).

> R-05 Reviewer note: NFR7.1 ends the whole process tree, using process-tree termination on Windows. It is tested with a stub that starts a child process.

> R-06 Reviewer note: NFR12.2 makes the `coverage` figure decide the 80% floor, and says the `trace` fallback may never lower the bar. The version must be pinned exactly and recorded at install time, which is acceptable.

> R-07 Reviewer note: The traceability targets for NFR6 and NFR14 now say the 1-second status refresh goes to U3 and starting Kiro IDE goes to U2.

> R-08 Reviewer note: NFR5.1 sets HTTP 503, the message text, and no automatic retry by the frame for a refused 11th handshake.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| traceability.json checked by hand | Every upstream NFR1 to NFR14 is covered. NFR10 and NFR11 are N/A with reasons (BR7.2, BR7.6). | Consistent with the artifacts. The NFR7.1 to NFR7.20 and NFR5.1 to NFR5.10 targets all exist. |

### Summary

All eight prior findings are fixed. One Minor gap is left: no read-side timeout for stalled HTTP clients. A developer can build the core from these requirements.
