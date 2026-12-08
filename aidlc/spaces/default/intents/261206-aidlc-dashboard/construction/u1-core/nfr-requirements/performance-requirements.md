# Performance Requirements: U1 u1-core

Upstream inputs: `requirements.md` (NFR6, NFR7), `functional-spec.md` and `rules.md` (U1), `contract-summary.md` (timeouts).

| ID | Requirement | Target | How measured |
|---|---|---|---|
| NFR6.1 | Page frame first view | Within 2 seconds of opening, on the user's machine | Test timing from request to the frame's first full response, plus a manual check in Edge and Chrome |
| NFR6.2 | Core's own time on a page request | At most 50 ms per request, excluding the unit's and aidlc's own time | Test with a stub unit that answers at once |
| NFR6.3 | Time the core adds to an aidlc run | At most 1 second over the run's own time | Test against a stub aidlc that exits at once |
| NFR6.4 | Push delivery | A push reaches every connected page within 500 ms of the unit's /push call | Test with 10 connected test pages |
| NFR7.1 | aidlc run limit | Stopped at 120 seconds; outcome timed-out; the run's whole process tree is ended, children included (on Windows, by process-tree termination) | Test with a stub that sleeps, and a stub that starts a child process: neither is still running afterwards |
| NFR7.2 | Page action wait | 10 seconds by default, up to 130 seconds for actions that run aidlc | Test |
| NFR7.3 | Folder switch | All switch hooks answered or given up within 5 seconds | Test with a slow stub hook |

## Resource Constraints

| ID | Constraint | Limit |
|---|---|---|
| NFR7.4 | Output sent to the page per message | 1 MB, with a note of what was left out |
| NFR7.5 | Output kept on the server per run | 10 MB; the rest is dropped and counted |
| NFR7.6 | Connected pages | 10 (NQ3) |
| NFR7.17 | Send to one page | Each push send has a 2-second timeout; a page that exceeds it is dropped and closed without delaying the push to the other pages |
| NFR7.18 | Inbound WebSocket frames | Largest accepted client message 64 KB; unmasked client frames, oversized frames and unknown opcodes close that connection |
| NFR7.19 | WebSocket idle | The core pings every 30 seconds; a page that doesn't answer within 10 seconds is dropped |
| NFR7.20 | HTTP request body | Largest accepted body 1 MB; a larger one is refused with 413 and not read further |

Checks: with one stalled stub page among 10 connected pages, the other 9 still receive a push within 500 ms (NFR6.4); an oversized frame, an unmasked frame and an oversized body are each refused (tests).

## Benchmarks

No load benchmark: one person on one computer. Timing tests above run in the normal test suite.
