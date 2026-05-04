# 프롬프트 컨텍스트

## 문서 목적

- 이 문서는 `service.yaml`과 핵심 설계 문서를 프롬프트 친화적인 요약으로 압축한다.
- 상세한 판단 근거는 원문 문서를 우선으로 보고, 이 문서는 세션 시작과 검증 시점에 빠르게 맥락을 회복하는 용도로 사용한다.

## 서비스 핵심

- 서비스 이름: Personal Memo Board
- 서비스 ID: personal-memo-board
- 컨셉: personal homepage web app that combines notes, links, time, weather, markdown cards, and layout personalization on a board the user can fully arrange
- 문제 정의: Existing browser homepages and dashboard apps are either too rigid, too productivity-corporate, or too generic, which makes them poor replacements for the personal memo board people keep on a fridge, cork board, or door.
- 타깃 사용자:
- segment: primary; description: people who want a browser home screen that feels like their own daily command board rather than a generic portal; jobs_to_be_done: open the browser and immediately see personal reminders, useful links, time, and lightweight context, keep information visible without needing to open multiple apps, shape the layout around individual habits instead of adapting to a fixed dashboard; pain_points: existing new-tab or homepage products feel too rigid or too sterile, sticky notes and bookmarks are scattered across browser, desktop, and physical space, current productivity dashboards are too business-like for personal daily use
- segment: secondary; description: users who already maintain memo boards on a fridge, desk, notebook, or wall and want a digital equivalent; jobs_to_be_done: replicate the glanceable nature of a real memo board, move between practical utility and emotional familiarity, preserve personal organization style across devices; pain_points: physical boards are not synced across devices, note apps lose the spatial memory that physical boards provide
- segment: aspirational; description: markdown-friendly users who want a lightweight personal board instead of a heavy workspace tool; jobs_to_be_done: drop markdown content into a card and keep it readable on the homepage, maintain a mix of rich text, quick notes, and pinned links in one place; pain_points: most markdown tools are document-first rather than dashboard-first
- 핵심 페이지:
- id: sign-in; purpose: let users understand why signing in matters and enter the product with minimal friction; key_sections: value proposition summary, social login entry point, note about sync and persistence; primary_actions: continue with Google, continue as guest only if product strategy later allows local-only mode; notes: first release should optimize for fast Google sign-in over many auth choices
- id: board-home; purpose: act as the main homepage users return to daily and keep as their default browser start page; key_sections: board canvas, pinned quick actions, optional lightweight top bar for search, theme switch, and board actions; primary_actions: add widget, drag widget, resize widget, edit widget content inline, switch theme or board mode; notes: the board should open into a useful default layout before the user customizes anything
- id: widget-library; purpose: help users add new widgets without overwhelming them; key_sections: featured starter widgets, all widget types, widget previews and descriptions; primary_actions: add note widget, add link widget, add markdown card, add clock widget, add weather widget; notes: library should favor clarity over variety in the first version
- id: personalization-settings; purpose: centralize board appearance, density, texture, and theme controls; key_sections: board mode selection, color and texture controls, typography and spacing controls, layout preset management; primary_actions: change theme, save current layout as preset, reset current board arrangement; notes: personalization must feel powerful without becoming configuration-heavy
- id: account-and-sync; purpose: manage auth provider, sync behavior, location defaults, and account preferences; key_sections: profile summary, auth provider settings, location and weather defaults, sync status and device preferences; primary_actions: update account settings, manage preferred location, review last sync status; notes: account settings should stay lightweight and not distract from the board itself
- 핵심 플로우:
- id: first-visit-and-onboarding; trigger: new user opens the service for the first time; steps: understand the product from a short sign-in page, sign in with Google, land on a starter board with example widgets already placed, adjust one visible element such as note content or widget position; success_state: user reaches an immediately usable board without setup fatigue
- id: create-and-place-widget; trigger: user wants to add a new information block to the board; steps: open widget library, choose widget type, create initial content or settings, place the widget on the board, resize or move it until the layout feels right; success_state: user can add and position a widget in a few seconds
- id: maintain-daily-homepage; trigger: returning user opens the browser to start the day; steps: homepage loads saved board state, user scans weather, time, notes, and pinned links, user edits memo cards or opens links, board autosaves small changes without explicit save friction; success_state: product becomes a habit-forming browser homepage rather than a one-time setup toy
- id: theme-and-layout-personalization; trigger: user wants the board to match personal taste or task context; steps: open personalization settings, switch between cork board, clean desk, or minimal focus modes, adjust spacing, typography, and color choices, save a preferred preset; success_state: personalization feels expressive but controlled
- id: markdown-card-usage; trigger: user wants a richer note than a simple sticky memo; steps: add a markdown card widget, write or import markdown text, preview rendered result on the board, keep the card pinned among other quick-glance widgets; success_state: markdown content remains readable and useful inside a dashboard context
- 성공 지표:
- metric: homepage retention after 7 days; definition: percentage of users who keep the site as their browser homepage or daily start page after first setup
- metric: layout personalization rate; definition: percentage of users who move, resize, or restyle at least one widget in the first session
- metric: active widget depth; definition: average number of widgets that remain on the board after 7 days
- metric: weekly return rate; definition: percentage of users returning within a 7-day window
- metric: markdown adoption; definition: percentage of active users who create at least one markdown card

## 디자인/UX 기준

- 톤: personal, tactile, warm, and quietly useful
- 비주얼 방향: cork board inspired homepage with pinned notes, paper textures, subtle shadows, and optional cleaner themes for users who want a less literal interpretation
- 키워드:
- tactile
- personal
- flexible
- warm
- organized
- calm
- readable
- 타이포그래피:
- headings: Inter or Pretendard semibold by language
- body: Inter or Pretendard regular by language
- density: comfortable with strong readability over novelty
- usage_rule: decorative type should only accent the experience and never reduce scan speed
- korean: Pretendard
- english: Inter
- exception_rule: Use another font only when the theme clearly needs it, and document the reason in art direction.

## 디자인 구현 규칙

- 기본 구현 폰트는 국문 Pretendard, 영문 Inter로 고정한다.
- 테마상 다른 글꼴이 필요할 때만 예외를 허용하고 art direction에 이유와 적용 범위를 남긴다.
- 웹 디자인은 구현 전에 Codex가 이미지 기반 비주얼 초안을 먼저 생성한다.
- 필요한 경우 생성 이미지를 실제 UI 자산으로 활용하고, 브라우저 리뷰에서 초안과 구현 결과를 대조한다.

## Deck 문서 반영 메모

### product-spec

- `docs/product/product-spec.kr.md`를 서비스 범위의 기준 문서로 사용한다.

### design

- `docs/design/art-direction.kr.md`, `docs/design/ui-principles.kr.md`, `docs/design/browser-review.kr.md`를 함께 읽고 UI 판단에 반영한다.

### architecture

- 구조나 정책 관련 변경은 `docs/architecture/why.kr.md`와 `AGENTS.md` 기준을 따른다.

## 작업 컨텍스트

- 기본 task id: `BOOTSTRAP-001`
- 현재 작업은 브랜치와 active exec plan 기준으로 좁혀서 해석한다.
- 세부 실행 범위는 `docs/exec-plans/active/BOOTSTRAP-001.kr.md`와 `task-pack.json`을 함께 본다.

## 프롬프트 적용 규칙

- 최신 근거 순서: `AGENTS.md` -> `service.yaml` -> `docs/prompting/prompt-context.kr.md` -> 상세 설계 문서
- 디자인 추정이 필요하면 디자인 문서와 브라우저 리뷰 기준을 먼저 확인한다.
- UI 구현 전 Codex가 이미지 기반 비주얼 초안을 만들고, 기본 폰트는 국문 Pretendard와 영문 Inter를 사용한다.
- deck 내부 문서와 충돌하는 오래된 기억이나 일반론보다 현재 repo 문서를 우선한다.
