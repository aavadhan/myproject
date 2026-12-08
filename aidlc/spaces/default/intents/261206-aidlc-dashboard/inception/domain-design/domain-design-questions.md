# Domain Design Questions

Built on `requirements.md`, `stories.md` and `team-practices.md`. This stage decides the dashboard's building blocks (the parts of code we write), not how they are deployed or which libraries they use.

## Q1. [Architect] How should the dashboard be split into building blocks?

A. A shared core (one part that runs `aidlc` safely, one that reads the project's AI-DLC files) with one feature part per area (status, agents, doctor, commands, harnesses, questions, approvals) and the browser page on top (recommended: one safe place to run commands, and features stay small)
B. One self-contained part per tab, each reading files and running commands itself
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Architect] How should the page get fresh status?

The page refreshes every 5 seconds (FR2.6).

A. The page asks the local server for the latest status every 5 seconds (simple, matches the refresh rule)
B. The local server pushes changes to the page as they happen (more moving parts)
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q3. [Architect] Where should the dashboard-approval test live?

The test must use a disposable project and never real work (FR6.2).

A. A separate test script a developer runs on purpose, outside the dashboard screens
B. A hidden developer panel inside the dashboard
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q4. [Architect] Where does the command panel's list of commands come from?

A. A fixed list written into the dashboard, each with its explanation and whether it is read-only
B. Read from AI-DLC's own help output each time the dashboard starts
C. The fixed list for explanations and read-only marks, checked against AI-DLC's help at start-up to hide commands this version doesn't have
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q5. [Architect] Command explanations and read-only marks

In Q4 you chose to read the command list from AI-DLC's help output. The command panel also has to show a one-line explanation for each command and sort it into "read-only" or "changes the workflow" (FR5.1, FR5.2). AI-DLC's help output does not say which commands are read-only, so it cannot decide the confirm step on its own.

A. Read the command names and AI-DLC's own descriptions from help; keep a small fixed list of the commands known to be read-only; every other command gets the confirm step
B. Change Q4 to a fixed list written into the dashboard
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- Building blocks (Q1): a shared core (one part that runs `aidlc` safely, one that reads the project's AI-DLC files read-only), one feature part per area (status, agents, doctor, commands, harnesses, questions, approvals), and the browser page on top.
- Fresh status (Q2): the local server pushes changes to the page as they happen; the page still shows the last update time and keeps a Refresh button.
- Approval test (Q3): a separate test script a developer runs on purpose, outside the dashboard screens, using a disposable project.
- Command list (Q4 as changed by Q5): a fixed list written into the dashboard, each command with its explanation and whether it is read-only.
- Revised Start page (from the updated requirements FR1.1-FR1.14, NFR14): a new feature part, ProjectLauncher, checks a typed folder for Greenfield or Brownfield, creates a new Greenfield folder, opens Kiro IDE on it (the one allowed non-`aidlc` launch) and builds the start and setup commands; the file-reading part gains the ability to switch every tab to the chosen folder.
- Fixes from the earlier review: the approvals part reads the approval test's result through a declared link; the question walkthrough is copy-only, with no saving.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
