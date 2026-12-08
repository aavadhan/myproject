# Delivery Planning Questions

Built on `unit-of-work.md`, `unit-of-work-dependency.md`, `unit-of-work-story-map.md`, `contract-summary.md`, `stories.md`, `requirements.md` and `team-practices.md`. This stage picks the order the 9 units are built in. A **Bolt** is one build pass over a piece of the work that ends in something that runs.

Already settled, so not asked:

- Bolts are built one after another, never at the same time: there is no git, so there is no separate copy of the project per Bolt (`team-practices.md` Way of Working, Units Generation UQ2).
- No walking skeleton (a thin end-to-end slice built first): the team chose not to (`team-practices.md`).
- Every Bolt is built by the AI developer agent: Team Formation does not run in the `mvp` plan.
- Scope Definition already chose value first, with dashboard approvals last but their go/no-go test early.
- The order must respect the unit dependencies: U1 first; U2 needs U4 and U7; U5, U8 and U9 need U3.

## Q1. [Delivery] What order should the units be built in?

A. Value first, as Scope Definition chose: U1 core, then what the Must Have Start page needs (U4 doctor, U7 harnesses, U2 start), then U3 status (the other Must Have), then U5 agents, U6 commands, U8 questions, and U9 approvals last (recommended)
B. Status first: U1, U3 status, then U4, U7, U2 start, then U5, U6, U8, U9
C. Riskiest first: U1, then U9 approvals and U6 commands (the parts that run `aidlc` commands that change the workflow), then the rest
D. Not yet defined
X. Other (please specify)

[Answer]: A
## Q2. [Delivery] When should the approval go/no-go test run?

The test decides whether the dashboard may approve stages at all (FR6). It lives in U9, but needs only the core's command runner (U1).

A. Early: build the test script right after U1 as its own small Bolt, so the go/no-go answer is known before the other tabs; the rest of U9 stays last (recommended: matches Scope Definition)
B. With the rest of U9, at the end
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q3. [Delivery] How big should one Bolt be?

A. One unit per Bolt (9 Bolts, plus the early approval test if Q2 is A): each ends with its own tests passing and a working tab (recommended: small steps, easy to check)
B. Group related units: core; Start bundle (U4, U7, U2); Status bundle (U3, U5, U8); actions (U6, U9). About 4 Bolts
C. Not yet defined
X. Other (please specify)

[Answer]: A
## Q4. [Delivery] What worries you most, so it is tackled early? (pick one or more)

A. AI-DLC refusing approvals sent from the dashboard (the go/no-go test)
B. The hand-written WebSocket connection (Contract Design Q1)
C. The rule that no command from the dashboard may switch an AI-DLC check off (accepted finding R-01)
D. The folder switch reaching every tab (accepted findings R-08, R-09)
E. Nothing in particular
X. Other (please specify)

[Answer]: A
## Consolidated Summary Confirmation

- Order (Q1): value first. B1 U1 core, then B3 U4 doctor, B4 U7 harnesses, B5 U2 start (the Must Have Start page), B6 U3 status (the other Must Have), B7 U5 agents, B8 U6 commands, B9 U8 questions, B10 U9 approvals last. This respects every unit dependency.
- Approval go/no-go test (Q2): early, as its own Bolt B2 right after the core. It uses only U1's command runner. The unit dependency file has the whole of U9 after U3, so this is a planned deviation recorded in the rationale; Construction builds by the unit dependencies, so the early test only happens if it is built ahead of the rest of U9 when Construction reaches it.
- Bolt size (Q3): one unit per Bolt, 10 Bolts in all, each ending with its tests passing (80% line coverage) and a working tab or script.
- Main worry (Q4): AI-DLC refusing approvals sent from the dashboard; the early test in B2 answers it before most tabs are built. If it says no-go, U9 builds only the chat instruction and no approval buttons.
- Already settled: one Bolt at a time (no git), no walking skeleton, every Bolt built by the AI developer agent, no outside teams or services beyond AI-DLC and Kiro on this computer.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
