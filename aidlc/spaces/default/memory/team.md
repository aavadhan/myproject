# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

We use no git for now. This project folder is not a git repository, so there is no history, no remote, no undo and no branch-based Construction work until git is added. Until then we work directly in the folder. Once git is added, work merges into `main`.

- **Integration branch**: main

## Walking Skeleton

We do not build a thin end-to-end slice first. We build the features in backlog order.

## Testing Posture

- **Methodology**: tdd
- **Methodology evidence**: The person chose test-driven development in the interview (Q3), writing each test before the code it checks.
- **Ordering**: Each test is written and run (failing) before the code it checks, then the code is written to make it pass.
- Coverage floor: 80% line coverage.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

We start the dashboard from a single command in the project folder. There is no packaging or release process. It runs on the local Windows machine only.

## Code Style

We use a formatter only, with no linter. For Python we use Black; for any other language we use that language's standard formatter. Configuration lives in the project root.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
