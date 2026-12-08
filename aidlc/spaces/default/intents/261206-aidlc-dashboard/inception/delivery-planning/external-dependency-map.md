# External Dependency Map: AI-DLC V2 Dashboard

Upstream inputs: `bolt-plan.md`, `contract-summary.md`, `requirements.md`.

A **Bolt** is one build pass over a piece of the work that ends in something that runs. The build is fully contained on this computer: no outside team, service, data feed or approval body is involved. The only things the dashboard relies on that it does not build are installed programs.

| Dependency | Owner | Lead time | Bolts that need it | If it slips or changes |
|---|---|---|---|---|
| `aidlc` 2.11.5 command-line program, on PATH | AI-DLC (installed) | None: installed | B1, B2, B3, B4, B6, B8, B10 | Every tab that runs `aidlc` shows "AI-DLC could not run on this computer" with fix steps (FR4.3). A new AI-DLC version re-runs the B2 test before approvals turn on (C8). |
| Kiro IDE launcher `kiro`, on PATH | Kiro (installed) | None: installed | B5 | Run AIDLC shows a Problem card with "Open Kiro IDE yourself" and the folder path. |
| Python 3 standard library (3.14.3 installed) | Python (installed) | None: installed | All | Start-up prints the Python version message (NFR4). |
| AI-DLC's file layout under `.kiro/` and `aidlc/` | AI-DLC | None | B1, B3, B4, B6, B7, B9 | Unreadable files are reported by name and the rest of the tab keeps working (FR3.5). |

No external approvals, data windows or hand-offs gate any Bolt.
