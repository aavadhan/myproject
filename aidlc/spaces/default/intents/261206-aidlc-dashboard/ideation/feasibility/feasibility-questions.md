# Feasibility & Constraints Questions

Built on the approved intent in `intent-statement.md` (Intent Capture & Framing).

## Q1. [Architect] Where should the dashboard run?

This sets the main platform constraint. The intent rules out network hosting and logins, so it runs on the user's own machine.

A. A local web page opened in a browser on my machine
B. A panel inside Kiro IDE (an extension view)
C. Either; whichever is simplest to build and run
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Architect] Which operating systems must it work on? (select all that apply)

This machine is Windows with PowerShell. AI-DLC itself also runs on macOS and Linux.

A. Windows
B. macOS
C. Linux
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q3. [Architect] What should the dashboard read its information from?

The dashboard must show agents, workflow state, harnesses and doctor results. AI-DLC exposes these both through the `aidlc` command and through files in the project (`.kiro/`, `aidlc/`).

A. Only the `aidlc` command's output, so it always matches what the terminal shows
B. The project's AI-DLC files directly, read-only
C. Both: the command where it offers the data, the files where it doesn't
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q4. [Architect] Approvals from the dashboard: how should we handle AI-DLC's human checks?

AI-DLC refuses an approval unless it can see a real person replied in the chat (its human-presence and human-turn checks). An approval clicked in a separate dashboard may be refused by those checks. This is the biggest technical risk in the intent.

A. Treat it as a risk to investigate early; if the checks refuse dashboard approvals, approvals stay in chat for the first version
B. The dashboard must approve gates even if that means switching AI-DLC's human checks off
C. Drop approvals from the dashboard now; it shows waiting gates and links to the chat
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q5. [Developer] What technology are you and your team comfortable with?

This affects how fast the first version can be built and who can maintain it.

A. TypeScript / JavaScript (Node.js, a web front end)
B. Python
C. No preference; pick what fits AI-DLC best
D. Not yet defined
X. Other (please specify)

[Answer]: B, C

## Q6. [Product owner] What timeline and budget limits apply?

The intent says this is for a demo, workshop or training, which usually means a date.

A. A working version within 1 to 2 weeks, no budget for paid tools or services
B. Within a month, no budget for paid tools or services
C. No fixed date; free tools and services only
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q7. [Product owner] Are there compliance, security or organizational blockers?

For example a company policy on running local web servers, security software that blocks programs (as happened with `aidlc.exe` earlier), or a change freeze.

A. None that I know of
B. Company security software or policy may block local servers or running programs
C. Data or compliance rules apply (please say which)
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q8. [Architect] Does the dashboard need any cloud or AWS services?

The intent keeps it local with no hosting. This confirms nothing in the first version depends on an AWS account.

A. No cloud or AWS services at all
B. Optional AWS use later (for example sharing status with a team), not in the first version
C. Yes, it needs AWS in the first version (please say which)
D. Not yet defined
X. Other (please specify)

[Answer]: D

## Consolidated Summary Confirmation

- Where it runs (Q1): a local web page opened in a browser on the user's own machine.
- Operating system (Q2): Windows only for the first version.
- Data sources (Q3): both the `aidlc` command's output, where it offers the data, and the project's AI-DLC files (`.kiro/`, `aidlc/`) where it doesn't.
- Dashboard approvals (Q4): the dashboard must approve gates even if that means switching AI-DLC's human checks off. Recorded as a high risk; no check is switched off at this stage.
- Technology (Q5): Python is preferred, and you are open to whatever fits AI-DLC best.
- Timeline and budget (Q6): no fixed date; free tools and services only.
- Blockers (Q7): no compliance, security or organizational blockers known.
- Cloud or AWS (Q8): not yet defined; the approved intent already rules out network hosting for the first version.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
