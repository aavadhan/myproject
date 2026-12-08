# Functional Design Questions: U1 u1-core

Built on `unit-of-work.md` (U1), `unit-of-work-story-map.md`, `stories.md` (US1.1, US1.7, US4.3, US4.4, US5.3, US5.4, US10.1, US10.2), `requirements.md`, `components.md` (CommandRunner, ProjectReader, LocalServer, DashboardPage frame) and `contract-summary.md` (C1, C2, C3, C9). Already settled upstream and not asked again: loopback only with Host and Origin checks (NFR1), read-only on AI-DLC files (NFR3), argument list with no shell and the blocked characters (FR5.3), 120-second limit and one run per key (FR5.5, FR5.6), WebSocket for the page and internal HTTP with a token between parts (CQ1, CQ2), registration point (CQ6) and `project.switched` (CQ7).

These questions settle the points Contract Design left open and accepted as risks (R-01, R-07, R-08, R-09, R-14) plus two edge cases.

## Q1. [Architect] How does CommandRunner refuse commands that would weaken AI-DLC's checks? (NFR2, accepted finding R-01)

A. Allow-list: CommandRunner runs only `aidlc` sub-commands on a fixed list kept in the core (the read-only ones such as `status`, `doctor`, `version`, `--help`, plus the specific workflow commands the feature units register). Anything not on the list is refused with REJECTED_COMMAND, so a new AI-DLC option can never slip through (recommended: safe by default)
B. Deny-list: CommandRunner runs any `aidlc` command except those that set a bypass switch, lower Guard Policy, or turn a check, review or sensor off. Typed commands stay flexible, but each new AI-DLC option has to be added to the list
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q2. [Architect] Who drives the Status updates pushed to the page? (accepted findings R-02, R-07)

A. U3 watches the workflow itself and sends `status.changed` and `status.failed` through the registration point's push (C9 `/push`). The core only forwards pushes it is given and never calls a feature unit by name (recommended: keeps every dependency pointing to the core)
B. The core polls a "watch" path that any unit may declare at registration, without naming units
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q3. [Architect] How does a folder switch reach every part, and how long may it take? (accepted findings R-08, R-09)

A. The core calls every registered switch hook at the same time with a 5-second overall limit, then pushes `project.switched` naming any part that failed or ran out of time; those tabs show "Refresh needed". Run AIDLC reports success once the folder has switched, whatever the hooks did (recommended)
B. The core calls the hooks one after another, each up to 10 seconds, and Run AIDLC waits for all of them
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q4. [Architect] What does the page see when the server hits an unexpected error? (OWASP A02 Security Misconfiguration)

A. A fixed message ("Something went wrong in the dashboard") with a short error number; the full error text goes to the server window only (recommended: no internal details reach the page)
B. The fixed message, plus the full error text under "Show raw output"
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q5. [Architect] How much command output can one WebSocket message carry? (Contract Design open question C1)

A. Up to 1 MB per message; longer output is cut with a note saying how much was left out, and the full output stays on the server for that run until the next run with the same key (recommended)
B. No limit
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Consolidated Summary Confirmation

- Refusing commands that weaken AI-DLC's checks (Q1): allow-list. CommandRunner runs only `aidlc` sub-commands on a fixed list kept in the core (read-only `status`, `doctor`, `version`, `--help`, plus the specific workflow commands feature units register); anything else is refused with REJECTED_COMMAND.
- Status updates (Q2): U3 watches the workflow and sends `status.changed` and `status.failed` through C9 `/push`; the core only forwards pushes and never calls a feature unit by name.
- Folder switch (Q3): the core calls every registered switch hook at the same time with a 5-second overall limit, then pushes `project.switched` naming any part that failed or timed out; those tabs show "Refresh needed". Run AIDLC reports success once the folder has switched.
- Unexpected server errors (Q4): the page gets a fixed message ("Something went wrong in the dashboard") with a short error number; the full error text goes to the server window only.
- Command output size (Q5): up to 1 MB per WebSocket message; longer output is cut with a note saying how much was left out, and the full output stays on the server for that run until the next run with the same key.
- Already settled upstream: loopback only with Host and Origin checks; read-only on AI-DLC files; argument list, no shell, blocked characters; 120-second limit and one run per key; WebSocket page channel and token-protected internal HTTP; registration point and `project.switched`.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct