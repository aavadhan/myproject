# Risk and Sequencing Rationale: AI-DLC V2 Dashboard

Upstream inputs: `bolt-plan.md`, `unit-of-work-dependency.md`, `stories.md`, `contract-summary.md`, `delivery-planning-questions.md` (DPQ1-DPQ4), Scope Definition's value-first choice.

A **Bolt** is one build pass over a piece of the work that ends in something that runs.

## Heuristic Used

Value first (Cohn's value-driven ordering), with one risk-first exception. No formal scoring model such as WSJF (Weighted Shortest Job First: value plus urgency plus risk reduction, divided by size) is used: with 10 Bolts, one builder and every Bolt one unit, a ranked list by value is enough and easier to check.

## Why This Order

1. **B1 core first** because every other unit depends on it (`unit-of-work-dependency.md`). It also carries two risks worth retiring at once: the hand-written WebSocket and the rule that no command may switch an AI-DLC check off (accepted finding R-01, written into B1's Definition of Done).
2. **B2 approval test early** is the risk-first exception (DPQ2, DPQ4). Dashboard approvals are the feature most likely to be impossible, since AI-DLC may refuse approvals that do not come from the chat. Knowing go or no-go before most tabs are built avoids building approval buttons that can never work.
3. **B3 doctor, B4 harnesses, B5 start** next because the Start page is Must Have (US1.1-US1.7) and needs the doctor result and the harness name (accepted finding R-06 from Units Generation: Must Have work pulls these two Should Have units forward).
4. **B6 status** because it is the other Must Have (US2.1-US2.5), and it unlocks agents, questions and approvals.
5. **B7 agents, B8 commands, B9 questions** are Should Have and independent of each other after B6; they follow the order of the tabs.
6. **B10 approvals last**, as Scope Definition chose: it depends on B2's result and on B6's "Waiting for you" section.

## Deviation From the Dependency Order

B2 builds part of U9 before U3, while `unit-of-work-dependency.md` puts all of U9 after U3. The ApprovalTest script needs only U1's command runner (C2) and writes a file (C8); nothing in it uses U3. This plan does not change the order Construction builds units in: Construction follows the unit dependencies. So when Construction reaches U9, the script is built first within that unit; if the test is wanted before U3, it can be run as a separate step from U1 once B1 is done. This is recorded here so it can be weighed at the gate.

## Risks Still Open

| Risk | Where it is handled | Bolt |
|---|---|---|
| AI-DLC refuses dashboard approvals | Go/no-go test; no-go keeps the chat instruction only | B2, B10 |
| Hand-written WebSocket is unreliable | Proven first with reconnect timings | B1 |
| A typed command switches a check off (R-01) | Refusal rule in CommandRunner | B1, B8 |
| Folder switch misses a tab or times out (R-08, R-09) | Switch timing and failed-unit reporting settled in U1 and U2 design | B1, B5 |
| Doctor and status output can't be read as JSON (C2 open question) | Checked against AI-DLC 2.11.5 | B3, B6 |
| Harness setup records not found (C6 open question) | Found during U7 design | B4 |
