# Personal Memo Board 제품 스펙

## 서비스 개요

`Personal Memo Board`는 personal homepage web app that combines notes, links, time, weather, markdown cards, and layout personalization on a board the user can fully arrange를 위한 웹서비스다.

## 타깃 사용자

- segment: primary; description: people who want a browser home screen that feels like their own daily command board rather than a generic portal; jobs_to_be_done: open the browser and immediately see personal reminders, useful links, time, and lightweight context, keep information visible without needing to open multiple apps, shape the layout around individual habits instead of adapting to a fixed dashboard; pain_points: existing new-tab or homepage products feel too rigid or too sterile, sticky notes and bookmarks are scattered across browser, desktop, and physical space, current productivity dashboards are too business-like for personal daily use
- segment: secondary; description: users who already maintain memo boards on a fridge, desk, notebook, or wall and want a digital equivalent; jobs_to_be_done: replicate the glanceable nature of a real memo board, move between practical utility and emotional familiarity, preserve personal organization style across devices; pain_points: physical boards are not synced across devices, note apps lose the spatial memory that physical boards provide
- segment: aspirational; description: markdown-friendly users who want a lightweight personal board instead of a heavy workspace tool; jobs_to_be_done: drop markdown content into a card and keep it readable on the homepage, maintain a mix of rich text, quick notes, and pinned links in one place; pain_points: most markdown tools are document-first rather than dashboard-first

## 문제 정의

Existing browser homepages and dashboard apps are either too rigid, too productivity-corporate, or too generic, which makes them poor replacements for the personal memo board people keep on a fridge, cork board, or door.

## 핵심 페이지

- id: sign-in; purpose: let users understand why signing in matters and enter the product with minimal friction; key_sections: value proposition summary, social login entry point, note about sync and persistence; primary_actions: continue with Google, continue as guest only if product strategy later allows local-only mode; notes: first release should optimize for fast Google sign-in over many auth choices
- id: board-home; purpose: act as the main homepage users return to daily and keep as their default browser start page; key_sections: board canvas, pinned quick actions, optional lightweight top bar for search, theme switch, and board actions; primary_actions: add widget, drag widget, resize widget, edit widget content inline, switch theme or board mode; notes: the board should open into a useful default layout before the user customizes anything
- id: widget-library; purpose: help users add new widgets without overwhelming them; key_sections: featured starter widgets, all widget types, widget previews and descriptions; primary_actions: add note widget, add link widget, add markdown card, add clock widget, add weather widget; notes: library should favor clarity over variety in the first version
- id: personalization-settings; purpose: centralize board appearance, density, texture, and theme controls; key_sections: board mode selection, color and texture controls, typography and spacing controls, layout preset management; primary_actions: change theme, save current layout as preset, reset current board arrangement; notes: personalization must feel powerful without becoming configuration-heavy
- id: account-and-sync; purpose: manage auth provider, sync behavior, location defaults, and account preferences; key_sections: profile summary, auth provider settings, location and weather defaults, sync status and device preferences; primary_actions: update account settings, manage preferred location, review last sync status; notes: account settings should stay lightweight and not distract from the board itself

## 핵심 플로우

- id: first-visit-and-onboarding; trigger: new user opens the service for the first time; steps: understand the product from a short sign-in page, sign in with Google, land on a starter board with example widgets already placed, adjust one visible element such as note content or widget position; success_state: user reaches an immediately usable board without setup fatigue
- id: create-and-place-widget; trigger: user wants to add a new information block to the board; steps: open widget library, choose widget type, create initial content or settings, place the widget on the board, resize or move it until the layout feels right; success_state: user can add and position a widget in a few seconds
- id: maintain-daily-homepage; trigger: returning user opens the browser to start the day; steps: homepage loads saved board state, user scans weather, time, notes, and pinned links, user edits memo cards or opens links, board autosaves small changes without explicit save friction; success_state: product becomes a habit-forming browser homepage rather than a one-time setup toy
- id: theme-and-layout-personalization; trigger: user wants the board to match personal taste or task context; steps: open personalization settings, switch between cork board, clean desk, or minimal focus modes, adjust spacing, typography, and color choices, save a preferred preset; success_state: personalization feels expressive but controlled
- id: markdown-card-usage; trigger: user wants a richer note than a simple sticky memo; steps: add a markdown card widget, write or import markdown text, preview rendered result on the board, keep the card pinned among other quick-glance widgets; success_state: markdown content remains readable and useful inside a dashboard context

## 데이터 엔터티

- name: user_profile; purpose: store identity and baseline preferences; key_fields: user_id, display_name, avatar_url, auth_provider, default_location, last_active_at
- name: board; purpose: represent one personal homepage canvas; key_fields: board_id, owner_user_id, title, active_theme_id, board_mode, background_style, created_at, updated_at
- name: widget; purpose: generic board element that can render different content types; key_fields: widget_id, board_id, widget_type, position_x, position_y, width, height, z_index, is_pinned, config_json
- name: memo_note; purpose: simple quick-capture sticky style content; key_fields: note_id, widget_id, title, body, color_variant, updated_at
- name: saved_link; purpose: fast access bookmark content shown on the board; key_fields: link_id, widget_id, label, url, icon_url, open_mode
- name: markdown_card; purpose: render structured markdown content inside a board widget; key_fields: markdown_id, widget_id, source_text, rendered_version, preview_mode, updated_at
- name: weather_preference; purpose: remember how the user wants weather shown; key_fields: preference_id, user_id, location_name, latitude, longitude, temperature_unit, last_refresh_at
- name: theme_preset; purpose: store reusable visual combinations for the board; key_fields: theme_id, user_id, name, palette_json, texture_mode, typography_mode, spacing_mode
- name: layout_snapshot; purpose: preserve and restore board arrangements; key_fields: snapshot_id, board_id, name, layout_json, created_at

## 브랜드 방향

- tone: personal, tactile, warm, and quietly useful
- visual_direction: cork board inspired homepage with pinned notes, paper textures, subtle shadows, and optional cleaner themes for users who want a less literal interpretation
- keywords: tactile, personal, flexible, warm, organized, calm, readable

디자인 세부 기준은 `docs/design/art-direction.kr.md`와 `docs/design/ui-principles.kr.md`를 따른다.
첫 serious UI 작업은 `docs/design/ui-intent-brief.kr.md`, `docs/design/layout-exploration.kr.md`, `docs/design/visual-concepts.kr.md`를 먼저 채운 뒤 구현으로 넘어간다.

## 수익화 가정

- freemium with a strong free tier and optional premium for multi-board setups, advanced theme packs, richer sync history, and sharing features

## 성공 지표

- metric: homepage retention after 7 days; definition: percentage of users who keep the site as their browser homepage or daily start page after first setup
- metric: layout personalization rate; definition: percentage of users who move, resize, or restyle at least one widget in the first session
- metric: active widget depth; definition: average number of widgets that remain on the board after 7 days
- metric: weekly return rate; definition: percentage of users returning within a 7-day window
- metric: markdown adoption; definition: percentage of active users who create at least one markdown card
