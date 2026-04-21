# BOOTSTRAP-001 Browser Review 2026-04-21

## Scope

- screen: board-home
- flow: initial board load, theme control visibility, widget action visibility, desktop-to-mobile responsive behavior
- environment: `http://127.0.0.1:3000`

## Captures

- desktop: `artifacts/evidence/BOOTSTRAP-001/personal-memo-board-desktop-2026-04-21.png`
- mobile: `artifacts/evidence/BOOTSTRAP-001/personal-memo-board-mobile-2026-04-21.png`

## Findings

- Removed the oversized hero copy so the first screen now leads with the board and a compact control dock.
- Replaced the large header block with collapsed `Theme` and `Add widget` toggles that expand only when the user asks for controls.
- Moved the theme affordance to a fixed icon outside the board, kept the add-widget affordance on the board's top-right edge, and relocated the save badge to the lower-left corner of the viewport.
- Reworked the top area into a personal greeting header and moved the theme affordance to the end of that header, while moving the add-widget affordance into a floating `+` button at the lower-right edge of the viewport.
- Confirmed that desktop keeps widgets on the board while medium widths scale card position and size with the board.
- Confirmed that narrow mobile width switches the board into a single-column flow instead of leaving cards stranded in desktop coordinates.
- Replaced text-based widget removal with icon buttons and moved memo tone selection into a header settings popover.
- Replaced additional repetitive UI text with icons where the action stayed obvious: top dock controls, saved-state badge, link open actions, and add-link-row control.
- Changed widget creation from random placement to an explicit placement mode where the user chooses a widget, sees a ghost follow the pointer on desktop, and clicks to place it.
- No console or network failures were observed during the local review loop after the final compile.

## Notes

- The local demo storage key was bumped to `personal-memo-board/v4` so the refreshed header layout and new placement behavior appear immediately instead of reusing the earlier saved board arrangement.
