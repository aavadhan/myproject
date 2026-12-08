# Unit Story Map: AI-DLC V2 Dashboard

Upstream inputs: `stories.md` (story IDs), `unit-of-work.md` (Unit IDs and directories), `mockups.md` (screens).

| Story | Units | Directories | Notes |
|---|---|---|---|
| US1.1 | U1; U2 | u1-core; u2-start | U1 starts the server, prints the address and draws the tabs and header; U2 the Start page and "Go to status" |
| US1.2 | U2 | u2-start | Greenfield card, typed path, ProjectLauncher folder check and folder creation |
| US1.3 | U2; U4 | u2-start; u4-doctor | U4 runs doctor; U2 shows the result and disables Run AIDLC and Copy on a Problem |
| US1.4 | U2 | u2-start | Command preview and Copy |
| US1.5 | U2 | u2-start | Brownfield card and ProjectLauncher folder check |
| US1.6 | U2; U7 | u2-start; u7-harnesses | U7 supplies the current harness; U2's ProjectLauncher opens Kiro IDE, copies the start command and shows the setup command |
| US1.7 | U1; U2 | u1-core; u2-start | U2 asks for the switch after Run AIDLC; U1's ProjectReader switches the active folder and the header shows it |
| US2.1 | U3 | u3-status | |
| US2.2 | U3 | u3-status | |
| US2.3 | U3 | u3-status | |
| US2.4 | U3 | u3-status | |
| US2.5 | U3 | u3-status | Push and Refresh; uses U1's push channel |
| US3.1 | U5 | u5-agents | |
| US3.2 | U5 | u5-agents | Reads the lead agent from U3 |
| US3.3 | U5 | u5-agents | |
| US3.4 | U5 | u5-agents | |
| US4.1 | U4 | u4-doctor | |
| US4.2 | U4 | u4-doctor | |
| US4.3 | U1; U4 | u1-core; u4-doctor | U1 detects the blocked or missing program; U4 shows the fix steps |
| US4.4 | U1; U4 | u1-core; u4-doctor | U1 blocks duplicate runs; U4 shows "Running..." |
| US5.1 | U6 | u6-commands | |
| US5.2 | U6 | u6-commands | Uses U1's confirm dialog |
| US5.3 | U1; U6 | u1-core; u6-commands | U1 enforces the command rules; U6 shows the messages |
| US5.4 | U1; U6 | u1-core; u6-commands | U1 time limit and duplicate block; U6 shows the result |
| US6.1 | U9 | u9-approvals | Separate test script |
| US7.1 | U7 | u7-harnesses | |
| US7.2 | U7 | u7-harnesses | |
| US8.1 | U8 | u8-questions | |
| US8.2 | U8 | u8-questions | |
| US9.1 | U9 | u9-approvals | Buttons sit in U3's "Waiting for you" section |
| US9.2 | U9 | u9-approvals | |
| US10.1 | U1 | u1-core | Frame, themes, keyboard, loading, empty and error views |
| US10.2 | U1 | u1-core | Local-only server |

## Cross-Cutting Rows

US1.1, US1.3, US1.6, US1.7, US4.3, US4.4, US5.3 and US5.4 span two units: the core enforces the rule or provides the data, and the feature unit shows it.

## Screens and Controls from the Mockups

| Screen or control (`mockups.md`) | Unit |
|---|---|
| Shared frame: header, tab bar, footer, badge slot | U1 |
| Confirm dialog, result card, Show raw output | U1 |
| Start page: Greenfield and Brownfield cards, folder path field, Run AIDLC, Copy command, setup command note | U2 |
| Header active project folder | U1 |
| Status tab, waiting badge and browser title | U3 |
| Approve and Request changes buttons and dialogs | U9 |
| Agents tab | U5 |
| Doctor tab | U4 |
| Commands tab, typed-command box | U6 |
| Harnesses tab | U7 |
| Questions tab and end screen | U8 |

## Implementation Order Within Each Unit

Within every unit: write each acceptance criterion's test first, see it fail, then write the code to pass it (`team-practices.md` Testing Posture: tdd). Server-side behaviour before the tab that shows it.

## Coverage Check

- Every story US1.1 to US10.2 (33 stories) has at least one unit.
- Every unit has at least one row: U1 (US1.1, US1.7, US4.3, US4.4, US5.3, US5.4, US10.1, US10.2), U2 (US1.1-US1.7), U3 (US2.1-US2.5), U4 (US1.3, US4.1-US4.4), U5 (US3.1-US3.4), U6 (US5.1-US5.4), U7 (US1.6, US7.1, US7.2), U8 (US8.1, US8.2), U9 (US6.1, US9.1, US9.2).
- No story is handled outside Construction.
