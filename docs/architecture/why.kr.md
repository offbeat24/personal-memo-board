# 구조 이유

## 구조 원칙

- 서비스 레포는 제품 코드와 제품 문서를 담고, 하네스 HQ는 생성과 정책을 담당한다.
- 큰 프롬프트 하나 대신 짧은 AGENTS.md와 상세 docs를 같이 쓴다.
- 검증은 텍스트 설명보다 evidence bundle과 run-report를 우선한다.

## 기본 스택

- 웹 앱 기본 방향: Next.js 16.x LTS line + React 19.x stable line + TypeScript
- 기본 Node 런타임: Node 20.19.6 LTS
- 배포 기본 방향: vercel
- 데이터 기본 방향: Supabase/Postgres
- 인증 필요도: required for sync and persistence; start with Google login as the default mainstream provider and keep room for additional providers later
- 스토리지 필요도: moderate because each user stores layouts, widget settings, notes, markdown content, and personalization state

## 예외와 override

- default_auth_direction: Supabase Auth with Google OAuth enabled first
- secondary_auth_candidates: Apple sign in, email magic link
- auth_decision_rule: first release should optimize for least-friction sign in rather than provider breadth
- default_experience_priority: usability and personalization over maximal widget count
- board_interaction_model: placement=freeform layout with gentle snap assistance, resize=visible handles with minimum readable sizes by widget type, save_behavior=autosave on meaningful changes with lightweight feedback, reset_behavior=allow layout reset without deleting content
- starter_widgets: note, quick links, clock, weather
- widget_catalog: must_have=['note widget', 'link widget', 'markdown card', 'clock widget', 'weather widget'], future_candidates=['checklist widget', 'calendar summary widget', 'quote or mantra widget', 'image widget']
- markdown_support: create=users can create markdown-based cards directly, import=paste or upload markdown text into a widget flow, render=support headings, lists, emphasis, links, code blocks, and blockquotes in v1, editing_mode=edit and preview states should be simple and fast
- board_modes: cork board tactile default, clean desk mode, minimal focus mode
- personalization_controls: theme switching, board texture intensity, typography mode, spacing density, widget corner style, shadow strength
- homepage_behavior: load_priority=['cached board shell', 'core widgets', 'weather refresh'], glanceability_rule=key info should be visible without interacting with a settings panel
- privacy_defaults: personal boards are private by default, no public sharing in first release unless explicitly added later, weather location should be editable and never silently overexposed
- evidence_tooling: playwright when the actual app scaffold is created
- launch_positioning: your own memo board for the browser, not a team dashboard

## Task INIT-000

- 초기 생성 시점에는 기본 스택을 먼저 채택하고, override는 문서화 없이는 허용하지 않는다.

## Task BOOTSTRAP-001

- 첫 구현은 기본 스택 가정을 깨지 않는 범위에서 시작한다.
- 구조 변경이 필요하면 이 문서에 사유와 기대효과를 함께 남긴다.
- 2026-05-22: 브랜치명은 `feature/theme-refresh`처럼 작업 의도만 담고, task id는 active exec plan, `task-pack.json`, run report에 남기도록 정리했다. 이렇게 하면 브랜치명 변경 없이도 하네스 산출물이 작업 식별을 계속 담당한다.
- 2026-05-22: 프롬프트/구조 감사는 AGENTS, `.codex`, 계약, 스크립트, 정책 문서를 함께 판단하므로 고성능 승격 대상으로 명시했다.
- 2026-07-13: UI 품질 개선은 코드만 바꾸지 않고 `DESIGN.md`, `design-reference-selection`, `service.yaml` branding fields, `task-pack.json`, `docs-manifest.json`, `scripts/harness.py`를 함께 갱신해 다음 UI 작업에도 같은 기준이 적용되게 했다.
- 2026-07-13: 대화형 모델의 최하위 기준을 `gpt-5.4`로 올리고, 기본 리드는 `gpt-5.5`, 계획·감사·최종리뷰 같은 고성능 판단은 `gpt-5.6`으로 승격하도록 정리했다.
