# Widget Content System Brainstorm

Date: 2026-05-14
Product: Personal Memo Board
Scope: Span-sized dashboard widgets

## TL;DR

The board should not scale one widget design across every size. Each span needs a content contract:

- `glance`: `1x1`. One primary signal only.
- `mini`: `1x2`, `2x1`. Two or three small signals, no prose.
- `summary`: `2x2`, `3x1`. Primary signal plus compact support.
- `detail`: `3x2`. Full content with internal scrolling where needed. Vertical spans stop at 2 rows.

## Content Matrix

| Widget | Glance | Mini | Summary | Detail |
| --- | --- | --- | --- | --- |
| Links | Launcher icon | Launcher icon | Launcher icon | Launcher icon + modal |
| Note | First line | 2-3 checklist rows | 3-4 rows | Up to 8 rows + scroll |
| Markdown | First plain line | 2-3 plain lines | Short markdown preview | Full preview + scroll |
| Clock | Digital time | Time + location | Time + date | Analog + time + date/caption |
| Weather | Temperature | Temperature + city | Temperature + H/L + condition | Temperature + H/L + note |

## Direction

Use a single card shell and a tier-driven content system. The link widget should behave like a folder/launcher, not like a resizable inventory card. The inventory belongs in a modal because icon grids become visually noisy inside small dashboard cells.

## Implementation Notes

- Add a tier helper derived from `colSpan * rowSpan`.
- Drive item counts from the tier, not ad-hoc CSS.
- Keep `n x n` spans square by making grid row height equal to column width.
- Let note and markdown scroll internally once the content cannot fit the selected span.
- Clamp stored stacked row spans to 2 and keep the link launcher fixed at a true `1x1`.
- Avoid prose in glance/mini spans.
