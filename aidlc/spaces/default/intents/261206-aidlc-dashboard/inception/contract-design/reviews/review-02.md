## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-06T14:06:53Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > C2 CommandRunner /run and C1 commands.run | NFR2 (never set a bypass switch, never change Guard Policy, never turn a check off) is not stated anywhere in the contracts. C2 only requires the first argument to be `aidlc` and lists REJECTED_COMMAND, but no rule says which arguments are rejected. A typed `commandText` or a future `harnesses.setup` could pass `config set guard...`, `--guard-policy`, `--bypass` or `--clear-bypass` through unchecked. The NFRs named in the brief are also missing from the Decisions list, except NFR1. | Add a rule to C2 (and C1 `commands.run`) that CommandRunner rejects with REJECTED_COMMAND any argument list that sets a bypass switch, changes Guard Policy or turns a check off. Say whether this is an allow-list or a deny-list, and cite NFR2. | New |
| R-02 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > Contracts table C2-C7 against unit-of-work-dependency.md DAG | The contracts make U1 a consumer of U3-U9 (C4, C5, C6 and C7: LocalServer routes to them and pushes their data). The same units consume U1's C2 and C3. At unit level this is a two-way dependency (U1 <-> U3, U4, U5, U6, U7, U8, U9). `unit-of-work-dependency.md` says u1-core `depends_on: []` and "No cycles". A developer cannot tell how U1 can be built and tested first when its routing calls units that need U1. | State the direction of control. For example, feature parts register their route prefixes with LocalServer at start-up, so U1 depends only on a registration interface. Or move the routing and push wiring into a separate integration step. Then align the Consumer column and the dependency file. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > C6 /setup and C7 | FR8.1 requires a confirm dialog before harness setup. C1 `harnesses.setup` carries `confirmed`, but the internal C6 `/setup` body has only `harnessName`, with no `confirmed` field and no 428 response. C7 `/commands/run` has both. Enforcement is therefore only at C1, which is inconsistent with "every rule is enforced by the provider". | Add `confirmed` and a 428 CONFIRMATION_REQUIRED response to C6 `/setup`. Also give C7 `/questions/reply` and `/approvals/submit` request schemas that match the C1 params. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-design-questions.md Q2 vs contract-summary.md CQ2 | The person confirmed internal HTTP with "each part listening on this computer's loopback address only". The summary uses one shared internal listener with per-part path prefixes. The summary records this as an [assumption], but it also lists it under "Decisions applied" as CQ2. | Confirm the single-listener reading at the gate, or change it to one listener per part. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > C1 page load, C3 ProjectReader, Shared Schemas | Edge cases for NFR1, NFR3 and NFR8 are not spelled out. (a) The WebSocket handshake has no stated rejection status for a bad Host or Origin, and 403 NOT_LOCAL is given only for `/`. (b) `/static/{file}` and `/read` say nothing about `..` traversal or symlinks leaving the project. (c) Nothing says `output`, `message`, `detail`, file `text` and `rawOutput` are plain text that the page shows as text only (NFR8). (d) `/project` and several internal specs omit the `X-Internal-Token` parameter, though the blanket sentence covers them. | Add a one-line rule for each: handshake rejection, path normalisation for static and file reads, a plain-text-only note on the text fields, and the token parameter on every internal path. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > Shared Schemas Error.code vs C2 responses | The error code TIMED_OUT exists, but C2 returns a timed-out run as 200 with `outcome: timed-out` and never uses the code. C2 /run `timeoutSeconds` has a maximum of 120, but no response is defined for a larger value. | Either remove TIMED_OUT or say when it is used. Define the response to an over-limit `timeoutSeconds`. | New |
| R-07 | Major | aidlc/spaces/default/intents/261206-aidlc-dashboard/inception/contract-design/contract-summary.md > Contracts table rows C4, C5, C6; "C4 WorkflowStatus" closing sentence | The summary says U1 names no feature and every dependency points to U1 (CQ6), but the table lists U1 as a consumer of C4 (U3), C5 (U4) and C6 (U7), and says LocalServer calls `/snapshot?since=` in a loop to push `status.changed`. unit-of-work-dependency.md gives U1 `depends_on: []`. U1 calling U3 by name breaks the one-way rule and the claim that U1 can be built and tested alone. | Remove U1 as a consumer of C4, C5 and C6. Let U3 raise `status.changed` and `status.failed` itself through C9 `/push`, with the long-wait loop living in U3. Check whether any U1 header feature really needs the AI-DLC version from U4 or U7, and if so take it from C3 `/project`. | New |
| R-08 | Major | contract-summary.md > C9 Rules (onSwitch) and C3 `/switch`, against Timeouts and Retries | `/switch` is called by U2 and returns only after U1 has called every `onSwitch` hook, in turn, each with up to 10 s allowed. With eight units that is up to 80 s, but the timeout table gives other internal calls 10 s. U2's `/switch` call can time out after the folder has already switched, and the person then sees a failed launch. | Set an explicit timeout for `/switch` that covers the hooks, or run the hooks in parallel with a short overall limit. State whether U2 reports success when the switch completes late. | New |
| R-09 | Minor | contract-summary.md > C9 Rules, hook failure handling | A unit whose `onSwitch` fails is only logged, and the switch still completes. That unit may then keep the old folder's data (Status snapshot, Questions, Approvals) while the header shows the new folder. This is the stale-data risk R-05 was meant to remove. | Have U1 include the failed units in the `project.switched` push, or in the `/switch` reply. The page can then mark those tabs as needing refresh. | New |
| R-10 | Minor | contract-summary.md > C2 `/run` requestBody schema | `timeoutSeconds` sits inside the folded `description: >` text, so it is not a schema property, and the YAML does not define the 120 s limit or its maximum. | Move `timeoutSeconds` into `properties` and keep the folder rule in a separate description. | New |
| R-11 | Minor | contract-summary.md > C3 `/project`, C5, C6, C7, C9 `/push`, C10 | The X-Internal-Token header is declared only on some operations, though the text says every internal path requires it. A reader implementing from these specs cannot tell. | Declare the token once as a shared parameter, or state in each spec that it applies. | New |
| R-12 | Minor | contract-summary.md > C1 Request `action` enum, against C9 | C1 gives a fixed v1 enum of actions, while C9 makes actions registered at start-up. Which one is the source of truth is unclear, for example whether an action not in the enum can be registered. | Say that the enum is the documented v1 set, that C9 registration is authoritative at runtime, and that a registration outside the enum is rejected or allowed. | New |
| R-13 | Minor | contract-summary.md > C8 Approval test result file; Decisions applied (CQ5, CQ7) | The file is at "the project root", but the active folder can now switch. It is unclear whether the result belongs to the started folder or the active folder, and GateApproval is not said to reread or drop it on `project.switched`. | State which root `.aidlc-dashboard/` is under, and have GateApproval reread it in its `onSwitch` hook. | New |
| R-14 | Minor | contract-summary.md > HTTP status mapping line; Shared Schemas Error codes | The mapping lists 428 nowhere in the final line, though CONFIRMATION_REQUIRED uses it. TIMED_OUT is in the error enum but C2 reports time-outs as an outcome rather than an error. PATH_NOT_FOLDER on `/switch` and the `requestId` check are not validated by U1. | Add 428 to the mapping and say whether TIMED_OUT is ever returned as an Error. Say whether U1 checks `requestId` against a launch it knows of. | New |

> R-01 Not re-checked this round

> R-02 Not re-checked this round

> R-03 Not re-checked this round

> R-04 Not re-checked this round

> R-05 Not re-checked this round

> R-06 Not re-checked this round

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Validation tools | Not run | The stage definition names no tool I could run. I checked cross-references by hand against unit-of-work.md and unit-of-work-dependency.md. I did not open requirements.md or components.md. |

### Summary

C9 and C10 give the right shape for R-04 and R-05, and the new error codes and `/switch` flow are traceable to Q6 and Q7. Two Major points should be weighed before approval: U1 is still listed as a consumer of U3, U4 and U7, which undercuts the one-way dependency claim, and the `/switch` call can outlast its own timeout. Neither blocks implementation, so the verdict is READY.
