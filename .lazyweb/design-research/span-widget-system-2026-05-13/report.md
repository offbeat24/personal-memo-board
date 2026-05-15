# Span Widget System Research

Date: 2026-05-13
Product: Personal Memo Board
Scope: Desktop free board and <=760px 3-column span grid widgets

## TL;DR

The current widget problem is not a padding problem. It is a component model problem: each widget needs a dedicated layout per span family. Small widgets should show one primary datum, medium widgets should show a balanced summary, and large widgets should add secondary context. Desktop should use the same visual grammar rather than a separate miniature icon/card style.

## Source Availability

Lazyweb MCP tools were not exposed in this session and the local browse helper returned `NO_BROWSE`, so this report uses web research only. No reference screenshots were downloaded.

## Research Findings

Apple's widget guidance emphasizes glanceable content, multiple widget sizes only when the size adds value, and balanced information density. Android's widget guidance is even closer to this product because it explicitly recommends responsive or exact widget layouts and small sets of layouts for size ranges instead of continuously scaling one layout.

Android's sizing guide also treats grid-cell widgets as adaptable units and recommends testing across dimensions. It calls out breakpoints as the place to include or exclude supplemental content. That maps directly to this board's 1x1 through 3x3 span presets.

## Design Direction

Use one shared shell system and five internal widget archetypes:

- `Micro`: 1x1, 1x2, 2x1. One primary idea only. No decorative title, no secondary paragraph, no full icon cluster.
- `Summary`: 2x2, 1x3, 3x1. Primary datum plus one supporting cluster.
- `Canvas`: 2x3, 3x2, 3x3. Full composition with tertiary context and more relaxed rhythm.
- `Wide`: horizontal information split. Time or temperature moves opposite supporting metadata.
- `Tall`: vertical stack. Primary data becomes centered or top-weighted, secondary data moves below.

## Widget-Specific Redefinition

- Note: Micro becomes a single checklist preview; Summary shows 3 items; Canvas shows up to 6 items with stronger row rhythm.
- Clock: Micro is digital only; Summary combines analog and digital; Canvas separates analog, location/time, and date into zones.
- Weather: Micro is temperature-first; Summary uses icon, condition, temperature, and H/L; Canvas adds note and stronger top/bottom grouping.
- Markdown: Micro shows the leading lines only; Summary shows a compact preview; Canvas shows a relaxed reading card.
- Links: Micro becomes a link hub preview; Summary uses a 2-3 column icon grid; Canvas shows the full inventory grid.

## Implementation Rules

- Do not solve clipping with `overflow: hidden` as the primary mechanism. Render less content for smaller spans.
- Use exact span classes for edge cases, especially 1x1, 1x2, 2x1, and 3x1.
- Keep desktop and mobile visually consistent through the same card shell, typography scale, icon container, and content-density rules.
- Treat link inventory as a real card on mobile, not as a collapsed desktop badge.

## Sources

- Apple Human Interface Guidelines, Widgets: https://developer.apple.com/design/human-interface-guidelines/widgets
- Android Developers, Flexible widget layouts: https://developer.android.com/develop/ui/views/appwidgets/layouts
- Android Developers, Widget sizing: https://developer.android.com/design/ui/mobile/guides/widgets/sizing
