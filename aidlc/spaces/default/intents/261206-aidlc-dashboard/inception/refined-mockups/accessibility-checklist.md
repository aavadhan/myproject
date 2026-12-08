# Accessibility Checklist: AI-DLC V2 Dashboard

Target: WCAG 2.1 AA (NFR9 in `requirements.md`, US10.1 in `stories.md`). Each item is a pass/fail check for the build and test stages. Full validation also needs manual testing with assistive technology (for example NVDA with Edge on Windows) and an accessibility review; this checklist does not replace that.

Upstream inputs: `mockups.md`, `interaction-spec.md`, `design-system-mapping.md`, `wireframes.md`.

## Keyboard (WCAG 2.1.1, 2.1.2, 2.4.3, 2.4.7)

- [ ] Every button, link, field, tab and card action can be reached with Tab and used with Enter or Space.
- [ ] Tab bar: Left/Right arrows move between tabs; Home/End jump to first/last.
- [ ] Confirm dialog: focus starts on Cancel, Tab stays inside, Escape cancels, focus returns to the opening button.
- [ ] No keyboard trap anywhere outside an open dialog.
- [ ] Focus order follows the visual order on every tab.
- [ ] Every focused element shows the 2 px purple focus ring.
- [ ] A "Skip to content" link is the first focusable element.

## Screen Reader (WCAG 1.3.1, 4.1.2, 4.1.3)

- [ ] Each tab panel has one h1; sections use h2; header, nav (tabs), main and footer are landmarks.
- [ ] Tabs use `tablist`/`tab`/`tabpanel`; the Status badge is read as "1 waiting".
- [ ] Result outcomes are announced through a `status` live region when a run ends.
- [ ] Field errors (Command input, request-changes reason) are announced and linked with `aria-describedby`.
- [ ] Dialogs have `aria-modal`, a title and a description.
- [ ] "Copied" confirmation is announced.

## Colour and Contrast (WCAG 1.4.1, 1.4.3, 1.4.11)

- [ ] Every Pass, Warning, Problem, Done, Waiting, Next, Skipped and In progress state shows a word and an icon, not colour alone.
- [ ] Text contrast is at least 4.5:1 in light and dark themes.
- [ ] Borders, focus ring and selected-tab underline are at least 3:1 against their background.

## Start Page

- [ ] Each folder box has its visible label and its check note linked with `aria-describedby`.
- [ ] A check result (ready or error) is announced without moving focus.
- [ ] An error note names the problem in words, not only by colour or icon.
- [ ] Run AIDLC, Copy setup command and Copy start command are reachable by Tab in that order.

## Text and Zoom (WCAG 1.4.4, 1.4.10, 1.4.12)

- [ ] At 200% browser zoom on a 1280 px window, no text is cut off and all functions still work (scrolling allowed).
- [ ] Reflow (1.4.10): at 400% zoom on a 1280 px window, the Start cards stack and text reflows without two-direction scrolling; the tab bar and wide tables may scroll horizontally, which is a known, accepted gap against AA for those two parts.
- [ ] Long agent descriptions and long command output wrap or scroll inside their box without overlapping other content.

## Motion and Timing (WCAG 2.2.1, 2.2.2)

- [ ] Automatic refresh does not move keyboard focus or reset what the user is typing.
- [ ] No content flashes or animates beyond a short fade.

## Forms (WCAG 3.3.1, 3.3.2)

- [ ] Every field has a visible label.
- [ ] Rejected input keeps the user's text and names the fix.

## Assumptions & Open Questions

None.
