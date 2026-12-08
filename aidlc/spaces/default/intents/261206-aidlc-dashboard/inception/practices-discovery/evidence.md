# Evidence

Status: integrated after the confirmed interview. Collaborators were off; the lead worked alone.

## Inspected

- `aidlc/spaces/default/memory/org.md`: the five sections, used as suggested defaults only.
- `aidlc/spaces/default/memory/team.md` and `project.md`: template comments only, no affirmed content. This is not a re-run.
- Workspace: no git repository (no history, no branches), no CI or deployment configuration. Greenfield, no application code.
- Task context: workflow scope `mvp`; a local, Windows-only browser dashboard; Python preferred, open to alternatives; free tools only.

## Interview decisions (confirmed by the person)

- Q1 Way of Working: C. No git for now. Integration branch stays `main` for when git is added.
- Q2 Walking Skeleton: B. No; build the features in backlog order.
- Q3 Testing: B. Test-driven, with an 80% line coverage floor.
- Q4 Deployment: A. Start from a single command in the project folder; no packaging or release process; local Windows machine only.
- Q5 Code Style: B. A formatter only, no linter (Black for Python, otherwise the language's standard formatter).
- Q6 Hard rules: B only. ALWAYS make the dashboard reachable from this computer only. Human-check rule (option A) was not chosen and is not recorded.

## Unresolved uncertainty

- No git means no undo and no worktrees; branch-based Construction work cannot happen until git is added.
- The implementation language is not yet chosen, so the formatter (Black or other) and test runner are not final.
- With no git, the 80% coverage floor has no CI to enforce it before merge; it must be checked by running tests locally.
