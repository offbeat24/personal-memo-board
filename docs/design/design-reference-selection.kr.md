# 디자인 레퍼런스 선택

## 목적

- Personal Memo Board의 UI 방향을 구현 전에 명확히 고른다.
- 초기 UI 설정과 이후 큰 디자인 변경은 같은 선택 절차를 따른다.
- 외부 DESIGN.md 제공 사이트는 참고 입력이며, 최종 source of truth는 루트 `DESIGN.md`와 이 레포의 design docs다.

## 제공처 확인

- `oh-my-design`: 실제 브랜드 DESIGN.md 카탈로그에서 공간적 보드와 개인 생산성에 맞는 후보를 확인한다.
- `getdesign.md`: AI coding agent가 읽는 DESIGN.md 분석 카탈로그에서 따뜻한 생활형 웹 UI와 모듈러 블록 후보를 확인한다.
- 두 제공처 중 하나를 확인하지 못하면 이유와 대체 근거를 이 문서에 남긴다.

## 후보 추림 기준

- 서비스 컨셉: 개인이 완전히 배치할 수 있는 notes, links, time, weather, markdown 기반 브라우저 홈 보드.
- 사용자는 generic portal이 아니라 자기 일상 보드처럼 느껴지는 시작 화면을 원한다.
- 후보는 브랜드 인지도보다 공간성, 개인적 온도, 정보 밀도, 글 읽기 편안함, 위젯 조작 가능성을 우선한다.

## 후보 목록

- `oh-my-design heptabase`: spatial knowledge boards, card clustering, calm personal organization이 user-owned memo board와 맞는다. board spatiality, card grouping, gentle hierarchy, room-to-grow canvas behavior에 사용한다. 너무 분석적인 지식관리 제품처럼 보이면 일상 홈 보드 감각이 약해진다.
- `oh-my-design notion`: editorial spacing과 lightweight content blocks가 markdown cards와 daily notes에 맞는다. typography rhythm, readable content blocks, calm utility copy에 사용한다. 너무 미니멀하면 tactile cork-board metaphor가 약해진다.
- `getdesign.md Airbnb`: warm lifestyle surfaces와 approachable personal utility가 익숙한 홈페이지 감각에 맞는다. warmth, lifestyle tone, softer surfaces, friendly onboarding voice에 사용한다. travel-marketplace pattern은 위젯형 생산성 플로우에 가져오지 않는다.
- `getdesign.md Notion`: content-first hierarchy와 modular blocks가 notes, links, markdown, clock, weather 위젯에 맞는다. modular component hierarchy, typography clarity, low-friction controls에 사용한다. flat document UI가 되면 보드의 공간성과 소유감이 줄어든다.

## 선택 결과

- primary: `oh-my-design heptabase`
- secondary: `getdesign.md Airbnb`
- rationale: Heptabase-like spatial ownership과 Airbnb-like warmth를 결합해 보드가 corporate dashboard가 아니라 개인적이고 유용한 홈페이지로 읽히게 한다.
- layout: spatial canvas hierarchy, clustered widgets, visible room for user arrangement.
- visual: cork, paper, pin, shadow, warm lifestyle surfaces, sharp text contrast.
- voice: calm personal homepage language that explains sync and customization without enterprise productivity jargon.

## 적용 축

- layout/density: starter board는 12-column/8px 체계로 정렬하되 서로 다른 위젯 비율과 사용자가 더 붙일 공간을 함께 남긴다.
- responsive: desktop spatial canvas를 tablet 6-column, phone 2-column 우선순위 흐름으로 재구성하며 단순 축소하지 않는다.
- visual language: 낮은 대비의 cork/paper texture, 짧은 shadow, 제한된 pin/tape cues를 쓰되 대비와 읽기 속도를 우선한다.
- voice/microcopy: 개인 홈 보드, 오늘의 맥락, 저장/동기화 안정감을 짧게 말한다.
- component states: hover/focus/active는 물리적 pickup과 placement를 암시하되 과장하지 않는다.
- widget commands: content-first hierarchy를 유지하기 위해 header command는 단일 overflow trigger로 축약하고 destructive action은 menu와 confirmation의 한 경로로 제한한다.
- memo model: Notion-like content mode clarity를 참고하되 library entry는 하나로 유지하고 Todo/Markdown/Plain을 배치 전 선택과 instance-level 설정 양쪽에서 제공한다.
- motion: theme switch, widget placement, resize feedback만 restrained tactile motion으로 둔다.

## 변경 절차

- `DESIGN.md`를 실질적으로 바꾸기 전에 이 문서에서 후보와 선택 결과를 다시 검토한다.
- `oh-my-design` 후보 1개 이상과 `getdesign.md` 후보 1개 이상을 비교한다.
- 작은 UI 수정이면 기존 선택 결과를 유지하는지, 특정 축만 바꾸는지 먼저 적는다.
- 선택 결과가 바뀌면 `service.yaml`의 `branding.design_reference_candidates`와 `branding.selected_design_reference`를 갱신한다.
- 그 다음 `DESIGN.md`, `docs/design/art-direction.kr.md`, `docs/design/ui-principles.kr.md`, prompt context를 갱신한다.

## 선택 로그

- BOOTSTRAP-001: 기존 tactile cork-board 방향을 유지하되, `oh-my-design heptabase`와 `getdesign.md Airbnb`를 primary/secondary reference로 고정했다.
- 2026-07-14 BOOTSTRAP-001: `Spatial Studio Board`와 `Daily Desk Rail`을 비교하고, 공간 기억을 보존하면서 정밀 그리드로 사용성을 높이는 `Spatial Studio Board`를 선택했다.
- 2026-07-14 BOOTSTRAP-001: 기존 Heptabase/Airbnb 선택을 유지하면서 widget command 축만 progressive disclosure 방식으로 좁혔다.
- 2026-07-14 BOOTSTRAP-001: 기존 reference 선택을 유지하고 memo widget taxonomy만 단일 entry와 mode selector로 통합했다.
- 2026-07-14 BOOTSTRAP-001: 기존 reference 선택을 유지하고 메모 추가 패널 안에서 유형을 먼저 선택한 뒤 배치하는 progressive disclosure 흐름을 추가했다.
- 2026-07-14 BOOTSTRAP-001: 모바일 메모의 별도 micro-card 표현을 제거하고 desktop과 동일한 content-first hierarchy를 모든 span에 적용했다.
- 2026-07-14 BOOTSTRAP-001: spatial ownership은 유지하되 canvas boundary를 현재 viewport로 고정해 drag가 문서 크기를 바꾸지 않는 predictable workspace 규칙을 적용했다.
- 2026-07-15 BOOTSTRAP-001: viewport resize에는 normalized position anchor와 non-destructive collision projection을 적용하고 widget/text size는 readability를 위해 고정했다.
