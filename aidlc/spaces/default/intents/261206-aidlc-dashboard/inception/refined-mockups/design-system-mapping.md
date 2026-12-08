# Design System Mapping: AI-DLC V2 Dashboard

Upstream inputs: `mockups.md`, `requirements.md` (NFR9, NFR10, NFR11), `team-practices.md` (plain HTML, CSS and JavaScript; no framework). There is no existing design system, so this file defines a small set of tokens and components as CSS custom properties.

## Colour Tokens

Text pairs are chosen for WCAG AA 4.5:1 and interactive control borders (`--control-border`) for 3:1 in both themes; `--border` is for decorative edges only and is not relied on to identify a control. All values are measured with a contrast checker during build and adjusted if a pair fails.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #FFFFFF | #1E1E24 | Page background |
| `--surface` | #F4F4F6 | #2A2A32 | Cards, header, footer |
| `--border` | #C9C9D1 | #4A4A55 | Decorative card and divider edges only |
| `--control-border` | #767682 | #9A9AA8 | Input, select, button and radio borders (at least 3:1 against `--bg`) |
| `--text` | #1C1C22 | #EDEDF2 | Main text |
| `--text-muted` | #55555F | #B4B4BF | Secondary text |
| `--accent` | #6B3FD4 | #A98BFF | Primary buttons, selected tab, focus ring |
| `--accent-text` | #FFFFFF | #1E1E24 | Text on accent |
| `--pass` | #1D7A3A | #6FD18C | Pass mark (always with "v" icon and word) |
| `--warning` | #8A5A00 | #F2C14E | Warning mark (always with "!" icon and word) |
| `--problem` | #B3261E | #FF8A80 | Problem mark (always with "x" icon and word) |

Theme selection: `prefers-color-scheme` (NFR10); no manual switch in this release.

## Spacing, Type, Shape

| Token | Value |
|---|---|
| Spacing scale | 4, 8, 16, 24, 32, 48 px |
| Font | System UI font stack (Segoe UI on Windows) |
| Sizes | 14 px body, 16 px card titles, 20 px tab headings (h1), 13 px footer |
| Monospace | Cascadia Mono / Consolas for commands and raw output |
| Radius | 6 px cards and buttons, 8 px dialogs |
| Focus ring | 2 px `--accent`, 2 px offset |

## Components

| Component | HTML basis | Used in |
|---|---|---|
| TabBar | `div role=tablist` + `button role=tab` | Shared frame |
| ResultCard | `section` + `p role=status` + `pre` for raw output | Start, Doctor, Commands, Harnesses |
| StatusMark | `span` with icon + word | Status list, cards, harness rows |
| ConfirmDialog | native `dialog` element, modal | Commands, Harnesses, approvals |
| PrimaryButton | `button` with `--accent` | Run, Yes, Approve |
| SecondaryButton | `button` with border | Copy, Cancel, Request changes |
| CommandInput | `input type=text` + hint and error `p` | Commands |
| StartCard | `section` + labelled `input`, `textarea`, live-region `p`, PrimaryButton | Start page (Greenfield, Brownfield) |
| DoctorStrip | `section` with StatusMark and PrimaryButton | Start page |
| AgentCard | `li` in a `ul` | Agents |
| StageList | `ol` with StatusMark per item | Status |
| HarnessTable | `table` with header row | Harnesses |
| QuestionStep | `fieldset` + `legend` + radio inputs | Questions |

## Responsive Behaviour

| Width | Behaviour |
|---|---|
| >= 1280 px | Default layout: agent cards three per row, tables full width |
| 1024-1279 px | Agent cards two per row; everything else unchanged |
| < 1024 px | Agent cards one per row; tab bar and tables scroll horizontally (NFR11: usable, no dedicated narrow layout) |

## Assumptions & Open Questions

- [assumption] The hex values are starting points; the build stage adjusts any pair that fails a measured contrast check.
