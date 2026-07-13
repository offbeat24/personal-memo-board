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
  sm: 10px
  md: 22px
spacing:
  sm: 10px
  md: 18px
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

- The board must feel open and user-owned rather than tightly templated.
- Keep one dominant visual anchor in the first view.
- Preserve empty space as usable board room, not leftover blankness.
- Mobile must preserve personalization without shrinking the full desktop board into an unusable miniature.

## Component Styling

- Widgets should feel movable and tactile with clear affordances.
- Memo cards may use paper, tape, pin, or shadow cues, but text must stay sharp.
- Weather and clock widgets should be glanceable before they are decorative.
- Markdown cards should keep typographic hierarchy without becoming a document editor.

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
- Do not overload the first view with tiny widget cards.
- Do not use dark glossy productivity styling.
- Do not copy Heptabase, Airbnb, or Notion directly.

## Agent Guidance

- Read order for UI work: `AGENTS.md` -> `DESIGN.md` -> `service.yaml` -> `docs/design/design-reference-selection.kr.md` -> `docs/prompting/prompt-context.kr.md` -> relevant design docs.
- Treat `DESIGN.md` as the compact design source of truth.
- Use `docs/design/design-reference-selection.kr.md` before initial UI setup or material visual changes.
- Use `docs/design/browser-review.kr.md` for desktop/mobile and fidelity checks.
