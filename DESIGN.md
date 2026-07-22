---
name: Personal Memo Board
colors:
  primary: "#6B4F2A"
  accent: "#C95F3B"
  background: "#E8D6B5"
  surface: "#FFF8ED"
  text: "#2B2219"
typography:
  korean:
    fontFamily: "Pretendard"
  english:
    fontFamily: "Inter"
rounded:
  sm: 8px
  md: 12px
spacing:
  sm: 8px
  md: 16px
motion:
  style: "restrained tactile transitions"
  emphasis: "widget placement, card pickup, theme switching"
---

# DESIGN.md

## Overview

- This file is the authoritative visual spec for `Personal Memo Board`.
- Agents should read this file before generating or changing UI, then use `docs/design/*.kr.md` for rationale and review.
- The product should feel personal, tactile, warm, quietly useful, and clearly user-owned.

## Brand Voice

- Keywords: tactile, personal, flexible, warm, organized, calm, readable.
- Selected DESIGN.md reference:
- primary: oh-my-design heptabase
- secondary: getdesign.md Airbnb
- rationale: combine Heptabase-like spatial ownership with Airbnb-like warmth so the board feels personal and useful rather than corporate or generic.
- layout: spatial canvas hierarchy, clustered widgets, and visible room for user arrangement.
- visual: cork, paper, pin, shadow, and warm lifestyle surfaces with sharp text contrast.
- voice: calm personal homepage language, not enterprise productivity jargon.

## Color Palette

- primary: `#6B4F2A`
- accent: `#C95F3B`
- background: `#E8D6B5`
- surface: `#FFF8ED`
- text: `#2B2219`
- support green: `#7B9B6A`
- paper yellow: `#F6E7A7`

## Typography

- Use Pretendard for Korean and Inter for English.
- Prefer semibold headings and regular body text.
- Keep density comfortable; decorative type is allowed only as a minor accent.
- Text clarity beats scrapbook novelty.

## Layout Principles

- The board surface begins immediately below a compact command bar; do not place an explanatory hero card above it.
- Use a 12-column desktop grid and an 8px spacing base so varied widget sizes still align precisely.
- Keep the note and time/weather cluster as the dominant first-view anchors.
- Preserve empty space as usable board room, not leftover blankness.
- Reflow to a 6-column tablet and 2-column phone priority layout instead of shrinking the desktop board.
- Preserve desktop widget positions as normalized canvas anchors; keep widget and text sizes readable, and resolve only resize-created collisions to nearby 8px grid positions without overwriting the saved anchors.

## Component Styling

- Widgets should feel movable and tactile with clear affordances.
- Use 8-12px radii, one warm border, and a short low-blur shadow as the shared widget frame.
- Memo cards may use paper, tape, pin, or shadow cues, but text must stay sharp.
- Weather and clock widgets should be glanceable before they are decorative.
- Markdown cards should keep typographic hierarchy without becoming a document editor.
- Expose one memo widget in the library; choose Todo, Markdown, or Plain Memo before creating or placing it, then keep the same spatial identity when its mode changes.
- Keep widget headers content-first: expose one overflow trigger, group edit/manage/settings/delete commands in its menu, and keep deletion out of settings so there is one destructive path.
- On pointer devices, reveal the overflow trigger on hover or focus; on touch devices, keep it visible.
- Settings should be compact contextual popovers without a repeated title header; retain one unobtrusive close control, short field groups, and immediate-save behavior.

## Interaction States

- **CONFIRMED — Hover:** On pointer devices, interactive controls provide visible hover feedback; the widget overflow trigger may reveal on hover.
- **CONFIRMED — Focus:** Keyboard-reachable controls use `focus-visible` feedback, and focus can reveal the same contextual actions as hover.
- **CONFIRMED — Active:** Pressed controls and selected options provide distinct active or selected feedback without changing their spatial identity.
- **CONFIRMED — Disabled:** Unavailable actions remain non-interactive and visually distinct from enabled actions.
- **CONFIRMED — Loading:** Persistence feedback uses the `saving` phase and the copy “저장 중...” while work is in progress.
- **CONFIRMED — Error:** Persistence failures use the `error` phase and the copy “저장 실패” so the outcome is explicit.
- **CONFIRMED — Empty:** Empty ToDo views explain that the selected date has no items yet instead of leaving an unexplained blank surface.
- **CONFIRMED — Success:** Successful persistence uses the `saved` phase and the copy “저장 완료” to confirm completion.

## Motion

- Use restrained tactile transitions.
- Motion should confirm placement, theme switching, and card pickup.
- Do not add decorative motion that slows daily homepage use.

## Imagery

- Use subtle paper, pin, cork, tape, and desk-material cues.
- Texture should enrich the surface but never reduce contrast.
- The board should still read well if texture assets fail.

## Do / Don't

### Do

- Make the starter board immediately useful before customization.
- Keep the primary action and key glanceable widgets visible.
- Use material cues to support hierarchy, not replace it.

### Don't

- Do not drift into generic SaaS dashboard chrome.
- Do not put design rationale, reference badges, or onboarding copy in the daily board header.
- Do not overload the first view with tiny widget cards.
- Do not use dark glossy productivity styling.
- Do not copy Heptabase, Airbnb, or Notion directly.

## Agent Guidance

- Read order for UI work: `AGENTS.md` -> `DESIGN.md` -> `service.yaml` -> `docs/design/design-reference-selection.kr.md` -> `docs/prompting/prompt-context.kr.md` -> relevant design docs.
- Treat `DESIGN.md` as the compact design source of truth.
- Use `docs/design/design-reference-selection.kr.md` before initial UI setup or material visual changes.
- Use `docs/design/browser-review.kr.md` for desktop/mobile and fidelity checks.
