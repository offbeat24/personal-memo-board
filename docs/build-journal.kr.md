# 빌드 저널

## 작업 로그

## Task INIT-000

- 2026-05-11: Harness HQ가 서비스 레포를 생성하고 기본 문서, Codex 설정, hook, CI 골격을 넣었다.

## Task BOOTSTRAP-001

- 2026-05-11: 첫 구현 루프를 시작하기 위한 초기 실행 계획을 로드했다.
- 2026-05-11: 첫 구현 범위와 evidence 정책을 현재 문서 기준으로 정리했다.
- 2026-05-11: art direction과 UI 원칙 문서를 기준으로 첫 디자인 가이드를 고정했다.
- 2026-05-12: board-home 리디자인을 위해 `lazyweb-design-improve` 리포트를 `.lazyweb/design-improve/board-home-2026-05-12/`에 기록했다.
- 2026-05-12: 상단 분위기판, 갤러리형 테마 chooser, 신규 `sunrise`/`harbor` 테마, 위젯 표면 재설계를 구현했다.
- 2026-05-15: 스택드 시계 위젯의 `1x1`, `1x2`, `2x1`, `2x2`, `3x1`, `3x2` 스팬을 위젯 컨테이너 비율 단위로 재조정하고 각 스팬별 브라우저 증거를 `artifacts/evidence/BOOTSTRAP-001/clock-span-*.png`에 기록했다.
- 2026-05-15: 위젯 카드 헤더의 직접 삭제 버튼을 제거하고, 설정 패널의 위젯 삭제 액션을 텍스트 없는 원형 `-` 버튼으로 정리했다.
- 2026-05-15: ToDo 상세 보기를 배경 blur가 있는 중앙 모달로 바꾸고, 체크 가능한 항목과 18개 항목 내부 스크롤 증거를 `artifacts/evidence/BOOTSTRAP-001/todo-modal-scroll-18-items.png`에 기록했다.
- 2026-05-15: ToDo를 날짜별 리스트로 확장하고, 위젯 본문 클릭 시 기본 상세/추가 모달이 열리며 날짜 버튼을 누르면 같은 모달 안에서 `@daypicker/react` 달력이 확장되도록 정리했다. 브라우저 DOM 증거는 `artifacts/evidence/BOOTSTRAP-001/todo-inline-calendar-dom.txt`에 기록했다.
- 2026-05-22: HQ의 프롬프트/구조 감사 `gpt-5.5` 승격 정책과 task id 없는 브랜치 규칙을 메모보드 하네스 문서, Codex 설정, `scripts/harness.py`에 반영했다.
- 2026-07-13: HQ의 DESIGN.md 레퍼런스 선택 방식을 메모보드에 전파하고, `oh-my-design heptabase`와 `getdesign.md Airbnb`를 primary/secondary 기준으로 고정했다.
- 2026-07-13: 첫 화면 헤더와 보드 표면을 공간적 캔버스, 따뜻한 종이 표면, 조용한 utility 방향으로 리워크했다.
- 2026-07-13: HQ의 새 모델 라우팅 기준을 메모보드에 전파하고, 기본 리드 `gpt-5.5`, 하위 worker 바닥 `gpt-5.4`, 고성능 승격 `gpt-5.6`으로 Codex 설정과 운영 문서를 동기화했다.
- 2026-07-14: 기존 board-home의 큰 소개 패널, 기준 없는 시작 좌표, 모바일 3열 미니어처 문제를 해결하기 위해 UI foundation을 다시 탐색했다.
- 2026-07-14: `Spatial Studio Board`와 `Daily Desk Rail` 컨셉을 이미지로 비교하고, 개인 보드의 공간 기억을 유지하는 `Spatial Studio Board`를 선택했다.
- 2026-07-14: command bar, 8px desktop snap, 980px tablet 전환, 2-column stacked layout, visible quick links, 공통 widget header/surface를 구현했다.
- 2026-07-14: `npm run typecheck`, `npm run build`, `git diff --check`를 통과했다. Codex in-app browser 자동 제어는 runtime의 `Cannot redefine property: process` 오류로 연결되지 않았으며, 앱은 `http://127.0.0.1:3000/`에서 계속 실행했다.
- 2026-07-14: 빠른 링크 위젯이 작은 크기에서 확장 UI를 유지해 겹치던 문제를 compact clip 상태 전환으로 수정하고, 불필요한 하단 관리 버튼을 제거했다. 설정 팝오버를 Spatial Studio 규칙으로 정리하고 명시적인 위젯 삭제 액션과 stacked size preset을 연결했으며, cork theme 배경을 기존 cover 사진 방식으로 복구했다.
- 2026-07-14: 전체 위젯 동작을 재감사해 일반 위젯 헤더에 desktop/mobile 공통 설정·삭제를 연결하고, 빠른 링크를 icon/condensed/expanded 3단계로 세분화했다. tablet CSS의 강제 grid span을 제거하고 stacked edit mode에 이동 grip과 너비·높이 토글을 추가했으며, 작은 화면 설정을 bottom sheet로 고정했다.
- 2026-07-14: stacked grid repack 과정에서 빠른 링크의 저장 span을 무시하고 기본 `2x2`로 되돌리던 예외 처리를 제거했다. 빠른 링크도 설정과 직접 크기 토글에서 선택한 `1x1`, `1x2`, `2x1`, `2x2`를 보존한다.
- 2026-07-14: 모바일 1-column span에서 버튼 공간을 만들기 위해 위젯 제목을 숨기던 규칙을 제거했다. 대신 header padding, icon, action button을 축소하고 제목에는 남은 폭과 말줄임을 적용해 제목과 조작 버튼을 함께 유지한다.
- 2026-07-14: 이전 tablet/mobile 규칙의 `themeDock` absolute 좌표가 새 command bar에서도 남아 우측 버튼을 상단에 붙이던 문제를 수정했다. 위치 속성을 초기화하고 560px 이하 command bar를 title/actions 2-column grid로 고정했다.
- 2026-07-14: 모바일 빠른 링크 `1x1`을 clip icon 전용 상태에서 제목과 3개 링크를 보여주는 condensed 상태로 변경했다. `1x1` 전용 3-column preview로 내용과 header action의 겹침을 막았다.
- 2026-07-14: 980px 전환 구간에서 레이아웃 결과에 따라 달라지는 `board.clientWidth`로 desktop/stacked 모드를 판정해 화면이 왕복할 수 있던 피드백 루프를 제거했다. 모드 판정은 `matchMedia(max-width: 980px)`로 분리하고 보드 측정 폭은 desktop scale에만 사용한다.
- 2026-07-14: breakpoint 통과 시 CSS media query와 React state가 서로 다른 frame에 적용되던 flash를 줄이기 위해 수동 effect 구독을 `useSyncExternalStore` 기반 viewport snapshot으로 교체했다. 외부 media 상태를 render snapshot과 동기화해 중간 layout frame을 만들지 않는다.
- 2026-07-14: 지속적인 window resize 중 큰 desktop/stacked DOM 전환이 반복되지 않도록 진입 `960px`, 이탈 `1000px` hysteresis와 100ms settle delay를 추가했다. `scrollbar-gutter: stable`로 세로 scrollbar 생성에 따른 수평 폭 이동도 차단했다.
- 2026-07-14: 앱 영역이 아닌 WebView 전체가 번쩍이는 resize repaint를 줄이기 위해 full-viewport `background-attachment: fixed`, page background transition, command bar backdrop blur를 제거했다. html/body에 cork fallback color를 지정하고 page paint layer를 격리했다.
- 2026-07-14: note/markdown textarea가 unfocused pointer-events 차단 상태에서 진입 수단이 없던 문제를 수정했다. header edit/done action으로 명시적 편집 모드를 제공하고 note preview를 실제 checkbox로 교체해 카드와 상세 모달의 완료 상태를 공유한다.
- 2026-07-14: desktop widget 겹침 순서를 마지막 상호작용 기준의 persistent layer order로 분리했다. move/resize를 시작한 위젯을 최상단 z-index로 올리고 local storage에 순서를 저장하며, stacked drag 중 위젯도 임시 최상단에 표시한다.
- 2026-07-14: widget header의 edit/settings/delete 병렬 버튼을 단일 overflow menu로 통합했다. desktop은 hover/focus에서, touch viewport는 항상 menu trigger를 표시하고 내용 편집, 링크 관리, 설정, 삭제를 한곳에 모았다. settings의 중복 delete를 제거하고 전용 확인 dialog를 추가했다.
- 2026-07-14: settings popover의 반복 header를 제거하고 320px contextual field sheet로 단순화했다. markdown desktop의 empty settings command를 숨기고, link editor를 3-column table에서 link별 name/URL 2-row 구조로 바꾸며 clock/weather labels와 view options를 한국어로 정리했다.
- 2026-07-14: widget library의 note/markdown 항목을 하나의 메모 진입점으로 통합하고 각 memo instance가 할 일, 마크다운, 일반 메모 유형을 설정에서 선택하도록 했다. 기존 저장 type은 호환하며 전환 시 id/배치/현재 내용을 유지한다.
- 2026-07-14: 새 메모를 누르면 추가 패널 안에서 할 일, 마크다운, 일반 메모를 먼저 선택하도록 변경했다. 데스크톱은 선택 후 포인터 배치를 시작하고 스택형 모바일은 선택한 유형을 즉시 추가하며, 취소 시 임시 선택 상태를 모두 정리한다.
- 2026-07-14: 전역 `scrollbar-gutter: stable`이 스크롤바가 없는 상태에서도 오른쪽에 루트 베이지 배경 폭을 예약하던 문제를 수정했다. viewport gutter 예약만 제거하고 내부 스크롤 패널의 안정화 규칙은 유지했다.
- 2026-07-14: 모바일 `1x1` 메모가 desktop과 다른 micro summary로 바뀌던 예외를 제거했다. 할 일은 모든 span에서 날짜와 실제 체크 행을, 마크다운은 동일한 markdown renderer를 사용하며 작은 크기는 표시 공간과 내부 overflow로 대응한다.
- 2026-07-14: desktop drag/resize/place/drop 좌표를 현재 viewport 기반의 공통 logical boundary로 통합했다. 고정 1360px placement 폭과 1600px 이동 높이, widget bottom 기반 board 확장을 제거하고 root horizontal overflow를 차단했다. 기존 화면 밖 저장 좌표는 desktop 진입 시 한 번 현재 경계 안으로 복구한다.
- 2026-07-15: desktop widget 위치를 available canvas의 0-1 `positionRatio`로 저장하도록 확장했다. viewport resize 시 widget/text size는 유지하고 위치만 투영하며, 기존 intentional overlap은 보존하고 resize가 새로 만든 collision만 가장 가까운 8px 빈자리로 임시 보정한다.
- 2026-07-15: theme card 선택의 low-priority transition을 제거해 직접 state update로 변경했다. theme panel을 desktop/tablet 2열, phone 1열로 정리하고 card, swatch, copy에 min/max width와 overflow wrapping을 적용해 패널 밖 노출을 차단했다.
- 2026-07-15: position anchor 초기화 후 `widgets` effect가 stacked grid를 매번 새 객체로 갱신하며 발생한 maximum update depth 오류를 수정했다. stacked grid는 구조가 같으면 기존 참조를 반환하고 anchor effect는 전체 widgets 배열 대신 unanchored 여부만 감시한다.
- 2026-07-15: 일부 저장 데이터에서 maximum update depth가 계속 재현되어 파생 state effect를 구조적으로 제거했다. position ratio는 initial/create/load 단계에서 부여하고, stacked grid는 render normalization과 명시적 edit handler에서만 계산하며 hydration의 transition batch도 제거했다.
- 2026-07-15: 왼쪽 하단의 상시 저장 배지를 실제 변경 시에만 나타나는 104x36px 토스트로 교체했다. 저장은 280ms 디바운스하고 `저장 중...`에서 `저장 완료` 또는 `저장 실패`로 전환한 뒤 자동으로 숨기며, 최초 hydration에는 알림을 표시하지 않는다.
