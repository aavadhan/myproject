# Practices Discovery Questions

This is a new project with no code and no git repository yet. The suggested answers come from AI-DLC's defaults and the drafts in `team-practices.md`.

## Q1. [Release engineer] How should changes be tracked and merged?

The project folder is not a git repository yet, so there is no undo for changes made to your files.

A. Set up git; commit straight to `main`, with short-lived branches only when useful (the default)
B. Set up git; every change on a feature branch, merged into `main` after review
C. No git for now
D. Not yet defined
X. Other (please specify)

[Answer]: C

## Q2. [Release engineer] Build a thin end-to-end slice first?

A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in. Here it would be a dashboard page that opens in the browser and shows one real value read from AI-DLC.

A. Yes, build the walking skeleton first
B. No, build the features in backlog order
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q3. [Quality engineer] How should tests be written?

The `mvp` plan requires at least 80% line coverage.

A. Write each part first, then its tests, with an 80% coverage floor (the default)
B. Write each test before the code it checks (test-driven), with an 80% coverage floor
C. Describe each feature as plain-language scenarios before building it, then add unit tests after, with an 80% coverage floor
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q4. [Release engineer] How will people get and run the dashboard?

It runs only on the user's own Windows machine, with no hosting.

A. Start it from a single command in the project folder; no packaging or release process
B. Package it as a single Windows program people can download and run
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Developer] Which code style tools should we use?

A. The standard formatter and linter for the language we choose (for Python: Black and Ruff), run before each merge
B. Formatter only, no linter
C. No style tools
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Q6. [Security engineer] Any hard rules the work must always or never break? (select all that apply)

These become fixed rules for this project. Both suggestions come from the feasibility constraints.

A. NEVER let the dashboard switch AI-DLC's human checks off by itself
B. ALWAYS make the dashboard reachable from this computer only
C. None
D. Not yet defined
X. Other (please specify)

[Answer]: B

## Consolidated Summary Confirmation

- Way of working (Q1): no git for now; changes cannot be undone, and the build stage works in the project folder directly. The integration branch stays `main` for when git is added.
- Walking skeleton (Q2): no; build the features in backlog order.
- Testing (Q3): test-driven: write each test before the code it checks, with an 80% line coverage floor.
- Deployment (Q4): start it from a single command in the project folder; no packaging or release process.
- Code style (Q5): a formatter only (for Python, Black), no linter.
- Hard rules (Q6): ALWAYS make the dashboard reachable from this computer only.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
