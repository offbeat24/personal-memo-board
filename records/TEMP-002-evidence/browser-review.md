# TEMP-002 Browser Review

## Scope

- Change: remove the conflicting `max-width: 1024px` rule that declared
  `.saveBadge { display: none; }`.
- Preserved: toast DOM, phase logic, copy, icon, fixed position, sizing, theme,
  board layout, and localStorage behavior.
- References retained: primary `oh-my-design heptabase` for unobtrusive spatial
  feedback; secondary `getdesign.md Airbnb` for clear everyday status feedback.

## Discovery correction

The source-level hypothesis was that the toast disappeared at tablet width. The
implementation-before screenshot and computed style at 768px disproved it: the
toast rendered with `display: flex`. The task was therefore narrowed from a visual
restoration to removing a contradictory hiding exception while preserving the
observed UI.

## Functional verification

The save flow was triggered by changing the theme in the browser. At each viewport,
the live status reached `저장 완료` and had a non-hidden computed display.

| Viewport | Before | After | After computed result |
|---|---|---|---|
| Desktop 1440×1000 | `before-desktop-1440x1000.jpg` | `after-desktop-1440x1000.jpg` | `display: flex`, rect 104×36 at (16, 948) |
| Tablet 768×1024 | `before-tablet-768x1024.jpg` | `after-tablet-768x1024.jpg` | `display: flex`, rect 104×36 at (16, 972) |
| Mobile 390×844 | `before-mobile-390x844.jpg` | `after-mobile-390x844.jpg` | `display: flex`, rect 104×36 at (12, 796) |

- Tablet add button rect: 52×52 at (685, 956).
- Tablet toast/add-button overlap: `false`.
- Browser console warnings/errors after the change: 0.
- The status keeps `role="status"`, `aria-live="polite"`, and `aria-atomic="true"`;
  the TSX was not modified.

## Visual fidelity

- Desktop: left-bottom toast placement and board hierarchy are unchanged.
- Tablet: the toast remains compact and separate from the right-bottom add action.
- Mobile: the existing safe-area-aware left-bottom placement is unchanged.
- Layout verdict: `layout-stable`.
- Visual thesis: preserved. The feedback remains a small warm surface rather than
  becoming a new dashboard element.
- Functional verdict: pass for the saving/saved path exercised through theme
  persistence.

## Known limitations

- The error phase was not forced because doing so would require changing or mocking
  persistence behavior outside this CSS-only scope.
- The Next.js development indicator partially occupies the lower-left screenshot
  area in dev mode. It is development chrome, not part of the product UI.
- This evidence validates a small CSS intent correction; it does not by itself prove
  that BASS should adopt every COL browser-evidence requirement.
