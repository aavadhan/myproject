## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-06T16:55:38Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261206-aidlc-dashboard/construction/u1-core/functional-design/rules.md > BR2.3, BR2.4; entities.md > AllowedCommand.pattern | An allow-list entry is a list of leading arguments, and BR2.3 lets a run through when its arguments "start with" an entry. BR2.4 checks only the patterns when they are registered, never the arguments of an actual run. So `aidlc status --bypass ...`, `aidlc doctor --guard-policy off` or `aidlc engine orchestrate report --review none` all match a listed entry, and the read-only entries run with no confirmation. This defeats the purpose of the allow-list answer (FQ1, NFR2): the typed text, and any argument a unit passes, can still weaken AI-DLC's checks. | State what comes after the matched entry. Either require an exact match for each entry, or list the extra arguments each entry allows (for example only `--json`). Also run the BR2.4 forbidden-argument check on every run's full argument list, so a refused run is refused whatever the entry. Say how the core's fixed read-only set "with or without --json" is expressed. | New |
| R-02 | Major | rules.md > BR2.7, functional-spec.md > W3 step 3 | W3 gives every unit call a 10-second limit, but the page actions `commands.run`, `doctor.run` and `harnesses.setup` are routed through W3 and wait for an aidlc run that may last up to 120 seconds (BR2.7). The core would answer with an error at 10 seconds while the run is still going. That breaks AC5.4.1 ("its card says it timed out") and leaves the run's outcome unreported to the page. The contract gives 120 s to the run call and 10 s only to "other internal calls". | Say in W3 which actions get the 120-second limit (every action that runs aidlc), what the page sees when a run ends after the page call timed out, and keep the 10-second limit for the others. | New |
| R-03 | Major | functional-spec.md > W6 steps 1-2; rules.md > BR3.3; entities.md > ProjectInfo.switchId | BR3.3 refuses a switch unless its switchId belongs to a LaunchRequest "the start unit reported as opened". Nothing says how U1 learns that: there is no entity or list of opened LaunchRequests in `entities.md`, no workflow step that records one, and the `/switch` call (the only call U2 makes to U1 here) carries just an id. The same id is called `requestId` in contract-summary.md C3 `/switch` and `switchId` here. A developer cannot build this check, and without it the UNKNOWN_SWITCH rule cannot be tested. | Define where U1 gets the opened ids (for example U1 records the id from a successful `start.run` reply as it passes through W3), add that data to the entities, put the step in W6, and use one field name (or note the rename). | New |
| R-04 | Minor | rules.md > BR2.10; entities.md > CommandRun.output, outputTrimmedBy | "The full output stays on the server until the next run with the same key" has no way to be read: no action, internal path or Show raw output step returns it. The same run's output is also held with no size limit while a 120-second run is going, and the size is given as "1 MB" in the rule but "characters" in `outputTrimmedBy`. | Either name how the full output is fetched or drop the promise, set a server-side cap during a run, and state one unit (bytes) for both the cut and the note. | New |
| R-05 | Minor | traceability.json > coverage AC5.3.4; functional-spec.md > Assumptions & Open Questions (FQ1) | AC5.3.4 says a typed aidlc command not on the read-only list opens the confirm dialog. The design refuses any command on no list (BR2.3) and the assumption admits it narrows that criterion, yet traceability marks AC5.3.4 `OK` with target BR2.3. | Record AC5.3.4 as partly met with the narrowing named, or `Deferred` to the person's sign-off, rather than `OK`. | New |
| R-06 | Minor | functional-spec.md > W4, State Transitions (Active project folder); entities.md > Registration | Three cases have no defined behaviour: a registration that fails one check halfway (whole or none), a unit registering again after a restart (`unit` is unique), and a second `/switch` arriving while the first is still `switching` (the diagram only moves from `switched` to `switching`). Registration `commands` and the `refreshNeeded` field are also not in contract-summary.md C9 and the `project.switched` push, but only UNKNOWN_SWITCH is listed as an additive change. | State that a rejected registration records nothing, how a repeat from the same unit is handled, and whether a switch during `switching` waits or is refused. Add `commands` and `refreshNeeded` to the additive-change assumption. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| sensor-traceability | Not run: the shell blocked the command with a permission rule for this reviewer | Not verified by the tool. I read traceability.json by hand: all 23 upstream IDs have a row, and the findings above are about content, not missing rows. |

### Summary

The design settles the five questions cleanly, but the allow-list matches only leading arguments and the weakening check runs only on registration, so the main safety goal (FQ1, NFR2) is not met. The 10-second routing limit also conflicts with 120-second runs, and the folder-switch check has no way to know which launches opened.
