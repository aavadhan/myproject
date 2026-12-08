# Contract Design Questions

Built on `unit-of-work.md`, `unit-of-work-dependency.md`, `components.md` and `requirements.md`. Every unit runs inside one program on this computer (NFR5), so there are two kinds of boundary: between the browser page and the local server, and between parts inside the program. Nothing is exposed outside this computer (NFR1).

## Q1. [Architect] How should the page and the local server talk?

The server pushes workflow changes to the page (ADR-003) and the page sends requests (run doctor, run a command, approve).

A. JSON over HTTP for requests, plus a one-way push stream from server to page (Server-Sent Events). Python's standard library handles both (recommended)
B. A two-way WebSocket connection for everything. Python's standard library has no WebSocket server, so it needs hand-written protocol code
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q2. [Architect] How should parts inside the program talk to each other?

For example the Status unit asking the core to run `aidlc status`.

A. Plain function calls with defined data shapes, inside the one program (recommended: no network between parts)
B. Internal HTTP calls between parts
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q3. [Architect] How should contracts be versioned?

All units ship together as one program.

A. No version numbers; page and server always ship together, so contracts change together, and each change updates both sides at once
B. Put a version in the page-server address (for example `/api/v1/...`) so old pages can keep working
C. Not yet defined
X. Other (please specify)

[Answer]: B

## Q4. [Architect] How should errors be reported across boundaries?

A. One error shape everywhere: a code, a plain-language message and a fix hint, with a matching HTTP status on the page-server boundary (recommended: every error card can show the fix)
B. Each part reports errors its own way
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q5. [Architect] Where should the approval test record its go or no-go result?

The dashboard never writes AI-DLC's own files (NFR3), so the result needs a place of its own.

A. A small JSON file in a dashboard-owned folder at the project root (for example `.aidlc-dashboard/approval-test-result.json`), written by the test script and read by the approvals part
B. Printed by the test script only; a developer turns approvals on by hand in a dashboard setting
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q6. [Architect] How do the feature units attach to the core's server?

Units Generation finding R-04: the core (U1) routes every page request, but every feature unit depends on the core, not the other way round. The contract needs one way for a feature unit to plug in without the core depending on it.

A. Registration: the core offers a registration point; at start-up each feature unit registers its WebSocket actions, internal path prefix and any push events with the core. The core knows no feature by name (recommended: keeps the dependencies one-way)
B. A fixed list: the core lists every feature unit's actions itself, so the core depends on all eight feature units
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Q7. [Architect] What happens in the other tabs when Run AIDLC switches the folder?

Units Generation finding R-05: Status, Questions and Approvals hold data from the old folder, and nothing says that commands run in the new one.

A. The core pushes one `project.switched` event after a successful Run AIDLC; every feature unit drops its old-folder data (Status drops its last good snapshot), commands run in the new folder from then on, and a run still going in the old folder finishes there. A failed Run AIDLC sends nothing, so every tab keeps the old folder (recommended)
B. The page reloads itself after a switch, and every part starts again from the new folder; runs still going are stopped
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Page and server (Q1): a two-way WebSocket connection for everything, including pushed workflow changes; the WebSocket protocol is written by hand on Python's standard library.
- Parts inside the program (Q2): internal HTTP calls between parts, each part listening on this computer's loopback address only.
- Versioning (Q3): a version in the page-server address (for example `/api/v1/...`), and in the WebSocket address.
- Errors (Q4): one error shape everywhere: a code, a plain-language message and a fix hint, with a matching HTTP status on HTTP boundaries.
- Approval test result (Q5): a small JSON file in a dashboard-owned folder at the project root (`.aidlc-dashboard/approval-test-result.json`), written by the test script and read by the approvals part.
- How feature units attach to the core (Q6): the core offers one registration point; at start-up each feature unit registers its page actions, internal path prefix and push events. The core names no feature, so every dependency points one way, to the core.
- Folder switch (Q7): after a successful Run AIDLC the core pushes one `project.switched` event; every part drops its old-folder data (Status drops its last good snapshot), commands run in the new folder from then on, and a run already going finishes in the old folder. A failed Run AIDLC sends nothing.
- Start page (from the revised Units Generation): its folder check, plan list and Run AIDLC become page actions on the same WebSocket, provided by U2's ProjectLauncher.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
