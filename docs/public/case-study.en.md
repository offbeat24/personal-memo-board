# Personal Memo Board

## Overview

Personal Memo Board is a portfolio service generated from a reusable Codex-first harness. Its current concept is personal homepage web app that combines notes, links, time, weather, markdown cards, and layout personalization on a board the user can fully arrange.

## Audience

- segment: primary; description: people who want a browser home screen that feels like their own daily command board rather than a generic portal; jobs_to_be_done: open the browser and immediately see personal reminders, useful links, time, and lightweight context, keep information visible without needing to open multiple apps, shape the layout around individual habits instead of adapting to a fixed dashboard; pain_points: existing new-tab or homepage products feel too rigid or too sterile, sticky notes and bookmarks are scattered across browser, desktop, and physical space, current productivity dashboards are too business-like for personal daily use
- segment: secondary; description: users who already maintain memo boards on a fridge, desk, notebook, or wall and want a digital equivalent; jobs_to_be_done: replicate the glanceable nature of a real memo board, move between practical utility and emotional familiarity, preserve personal organization style across devices; pain_points: physical boards are not synced across devices, note apps lose the spatial memory that physical boards provide
- segment: aspirational; description: markdown-friendly users who want a lightweight personal board instead of a heavy workspace tool; jobs_to_be_done: drop markdown content into a card and keep it readable on the homepage, maintain a mix of rich text, quick notes, and pinned links in one place; pain_points: most markdown tools are document-first rather than dashboard-first

## System

- Canonical agent guide: `AGENTS.md`
- Product planning: `docs/product/product-spec.kr.md`
- Design direction: `docs/design/art-direction.kr.md` and `docs/design/ui-principles.kr.md`
- Evidence policy: task-bound run reports and artifacts
- Default stack direction: Next.js + TypeScript on vercel

## Evidence

The repository is prepared to collect screenshots, DOM snapshots, browser console output, network failures, and server log excerpts under `artifacts/evidence/<task-id>/`.
For UI and flow-heavy work, include both mobile and desktop first-view screenshots, flow captures, and notes on hierarchy, console, and network behavior.
Use the browser review checklist in `docs/design/browser-review.kr.md` to drive the review loop.

## Next Steps

- Implement the first production-facing flow.
- Attach a concrete evidence bundle for that flow.
- Expand this case study with real usage and deployment outcomes.
