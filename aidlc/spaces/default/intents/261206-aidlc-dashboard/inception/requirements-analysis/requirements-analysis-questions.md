# Requirements Analysis Questions

Built on `intent-statement.md`, `scope-document.md` and `team-practices.md`. Most requirements are already settled by earlier stages; these questions cover only what I can't work out myself.

## Q1. [Product owner] Which project should the dashboard show?

A. Only the project folder it is started in
B. The folder it is started in, with a way to switch to another AI-DLC project folder
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] How should the status stay up to date?

A. Only when the user presses Refresh
B. Automatically every few seconds while the page is open, plus a Refresh button
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q3. [Product owner] Which commands should the command panel offer?

A. A fixed list of AI-DLC commands, each with an explanation
B. The fixed list, plus a box to type any other `aidlc` command
C. The fixed list, plus a box to type any command at all (not only `aidlc`)
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q4. [Product owner] How fast should a newcomer get started?

The intent review (R-04) asked for a measurable target for "a newcomer starts a first task from the dashboard alone".

A. Within 10 minutes of opening the dashboard, without help
B. Within 5 minutes of opening the dashboard, without help
C. No time target; success is that they manage it without help
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q5. [Developer] What should the dashboard be built with?

Feasibility recorded Python as preferred, with openness to what fits best. This also decides the test and formatter tools.

A. Python, using only its standard library for the local server, with a plain HTML, CSS and JavaScript page
B. Python with a small, free web framework (for example Flask), with a plain HTML, CSS and JavaScript page
C. TypeScript on Node.js
D. Not yet defined; let the design stages choose
X. Other (please specify)

[Answer]: A

## Q6. [Product owner] What happens when doctor reports a problem on the Start tab?

The mockup review (R-04) asked whether a problem should stop a newcomer from copying the start command.

A. A Problem blocks Step 3 until it is fixed; a Warning only shows a note
B. Neither blocks; both show a note with the fix
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Project shown (Q1, changed by Q10): the dashboard starts on the folder it is started in; after Run AIDLC, every tab switches to the chosen folder.
- Start page (your request, Q7-Q9): replaces the Start tab with Greenfield and Brownfield options, each with a box to type or paste a folder path (checked to exist before Run AIDLC is enabled), a "what to build" box and a Run AIDLC button. Greenfield is a new or empty folder the dashboard can create; Brownfield is a folder with existing code; either way the dashboard checks whether AI-DLC is set up there.
- Run AIDLC (Q9): opens Kiro IDE on the folder and copies `/aidlc "<what to build>"` to paste into the chat. When AI-DLC isn't set up there, the page shows AI-DLC's setup command for you to run once, because AI-DLC's protection doesn't let the dashboard run its setup for you. Opening Kiro IDE is a fixed launch action, an exception to the "only `aidlc` commands" rule; typed commands still can't launch anything else.
- Build order: the new Start page comes first in Delivery Planning.
- Refresh (Q2): automatic every few seconds while the page is open, plus a Refresh button.
- Command panel (Q3): a fixed list of AI-DLC commands with explanations, plus a box to type any other `aidlc` command; nothing that is not an `aidlc` command.
- Newcomer target (Q4): no time target; success is that a newcomer starts a first task without help.
- Technology (Q5): Python standard library for the local server, with a plain HTML, CSS and JavaScript page.
- Doctor on the Start page (Q6): a Problem blocks Run AIDLC and copying the start command until it is fixed; a Warning only shows a note.
- Carried from earlier stages: everything in the approved intent and scope, the confirm steps, light and dark themes, WCAG 2.1 AA, Windows only, reachable from this computer only, test-driven with an 80% line coverage floor, formatter only (Black).

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

## Q7. [Product owner] How should the user pick a folder?

You asked for a Start page with Greenfield and Brownfield options, each with a folder picker and a "Run AIDLC" button, replacing the current Start tab. A browser's own folder picker does not tell a web page the folder's full path, so the dashboard has to offer its own way.

A. A folder browser inside the dashboard: it lists folders on this computer, starting at the user's home folder, and the user clicks through to the one they want
B. A box to type or paste a folder path, checked to exist before Run AIDLC is enabled
C. Both: browse, or paste a path
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q8. [Product owner] What do Greenfield and Brownfield mean on this page?

A. Greenfield: a new or empty folder (the dashboard can create it); Brownfield: a folder that already has code. Either way the dashboard checks whether AI-DLC is set up there
B. Greenfield: a new or empty folder only; Brownfield: an existing code folder only, and the dashboard refuses a folder of the wrong kind
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q9. [Product owner] What should "Run AIDLC" do?

`/aidlc` is typed into the harness chat, so the dashboard cannot run it by itself. Today's rule (Q3) allows only `aidlc` commands; each option below needs a fixed launch action as an exception, never a typed command.

A. Set up AI-DLC in the folder if needed (AI-DLC's own setup command), open Kiro IDE on that folder, and copy `/aidlc "<what to build>"` to the clipboard to paste into the chat
B. Set up AI-DLC in the folder if needed, then open a new terminal window in that folder running `kiro-cli --v3` with the request ready to paste
C. Only set up AI-DLC in the folder and show the command to copy; the user opens the harness themselves
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q10. [Product owner] After Run AIDLC, which project should the other tabs show?

Q1 said the dashboard shows only the folder it was started in.

A. Switch every tab (Status, Agents, Doctor and the rest) to the chosen folder
B. Keep the other tabs on the folder the dashboard was started in; the Start page only launches work elsewhere
C. Not yet defined
X. Other (please specify)

[Answer]: A
