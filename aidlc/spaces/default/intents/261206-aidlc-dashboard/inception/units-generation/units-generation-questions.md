# Units Generation Questions

Built on `components.md` and `decisions.md` (Domain Design), `requirements.md`, `stories.md`, `mockups.md` and `interaction-spec.md`. Already settled, so not asked: everything ships as one program started with one command (NFR5, `team-practices.md` Deployment), and there is no walking skeleton (`team-practices.md`). This stage only groups the 12 components into units of work and says which depend on which; the build order is chosen later, in Delivery Planning.

## Q1. [Architect] How should the work be split into units?

A. Vertical slices: one core unit (command running, file reading, the local server and the page frame), then one unit per area that builds both its server part and its tab (Start, Status, Agents, Doctor, Commands, Harnesses, Questions, Approvals with the approval test). About 9 units, each testable end to end (recommended: each unit matches a group of stories)
B. By layer: one unit for the core, one for all server-side feature parts, one for the whole browser page. About 3 large units
C. By priority: one unit for the core plus the Must Have Start and Status tabs, one for the other must-build tabs, one for the nice-to-haves. About 3 units
D. Not yet defined
X. Other (please specify)

[Answer]: A

## Q2. [Architect] Can units with no dependency on each other be built at the same time?

Building at the same time needs a separate copy of the project for each unit, which AI-DLC makes with git. This project has no git for now (`team-practices.md` Way of Working).

A. No; build one unit at a time in the project folder, since there is no git
B. Yes; I will set up git before the build starts so independent units can be built at the same time
C. Not yet defined
X. Other (please specify)

[Answer]: A

## Consolidated Summary Confirmation

- Unit split (Q1): vertical slices. One core unit (command running, file reading, the local server and the page frame), then one unit per area building both its server part and its tab: Start, Status, Agents, Doctor, Commands, Harnesses, Questions, and Approvals with the approval test. Nine units in all.
- Start unit, updated after the revised Domain Design: it now owns ProjectLauncher and the revised Start page (Greenfield or Brownfield, folder path typed or pasted, folder check, Run AIDLC opens Kiro IDE and copies `/aidlc "..."`, the setup command shown for the person to run, every tab switching to the chosen folder).
- Explorer page: stays a prototype outside the units for now, as you chose.
- Building at the same time (Q2): no; one unit at a time in the project folder, since there is no git.
- Already settled: one program started with one command; no walking skeleton.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
