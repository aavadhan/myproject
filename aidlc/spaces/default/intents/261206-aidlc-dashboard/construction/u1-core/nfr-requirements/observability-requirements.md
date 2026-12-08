# Observability Requirements: U1 u1-core

Upstream inputs: `requirements.md` (NFR3, NFR7, NFR8), `rules.md` (BR6.2), `nfr-requirements-questions.md` (NQ2).

## Logging

| ID | Requirement |
|---|---|
| NFR7.11 | The core logs to the server window and to `.aidlc-dashboard/logs/dashboard-<date>.log` in the started folder (NQ2). |
| NFR7.12 | Each line has a UTC time, a level (INFO, WARN, ERROR) and a short event name, for example `2026-12-06T10:00:00Z WARN NOT_LOCAL host=evil.example`. |
| NFR7.13 | Logged: start-up and its address; refused requests (NOT_LOCAL, BAD_INTERNAL_TOKEN, REJECTED_COMMAND, BLOCKED_CHARACTER) with the refused value cut to 200 characters; for each aidlc run, only the matched allow-list entry name, the argument count, the run key, outcome, exit code and duration (never the argument values, so free text such as a description or typed command text is never logged); registrations accepted and refused; folder switches with refreshNeeded; unexpected errors with their error number and full details. |
| NFR3.4 | Never logged: command output, file contents, the internal token, the argument values of any aidlc run, or the text a person typed into a description field or the Commands tab. The only value text logged is a refused value, cut to 200 characters (NFR7.13), and it is logged only because it was refused and so never ran. Measure: a test run with a description and typed command text containing a marker string finds the marker in no log line. |
| NFR7.16 | CR, LF and other control characters in any logged value are escaped (for example as `\n`) before the line is written, so a value can't forge a log line. Measure: a refused argument containing a line break produces exactly one log line (test). |
| NFR7.14 | Log files older than 7 days are deleted at start-up. A day's file stops growing at 10 MB, with one line saying so. |
| NFR7.15 | If the log folder can't be written, the core keeps logging to the server window and says so once; it never stops for a logging failure. |

## Monitoring and Alerting

No monitoring or alerts: a local tool watched by the person running it. Refused requests are visible in the log.

## Tracing

Every page request carries its `id` from C1; the core writes it on log lines for that request, so one request can be followed through the log.

## SLIs and SLOs

None: no service level is promised (see `reliability-requirements.md`). The performance targets in `performance-requirements.md` are checked by tests instead.
