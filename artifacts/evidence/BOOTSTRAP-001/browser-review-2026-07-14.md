# Browser Review - 2026-07-14

## 대상

- URL: `http://127.0.0.1:3000/`
- task id: `BOOTSTRAP-001`
- selected direction: `Spatial Studio Board`
- baseline evidence: `design-reference-desktop-first-view.png`, `design-reference-mobile-first-view.png`
- concept evidence: `2026-07-14-concept-spatial-studio.png`, `2026-07-14-concept-daily-desk-rail.png`, `2026-07-14-concept-spatial-studio-mobile.png`

## 구현 확인

- 큰 소개 hero card를 64px command bar로 교체했다.
- starter widgets를 8px 좌표와 크기로 다시 배치하고 move/resize 결과도 8px에 snap한다.
- quick-link inventory를 닫힌 clip 아이콘 대신 6개 링크가 보이는 위젯으로 바꿨다.
- 981px 이상은 spatial desktop, 561-980px은 paired tablet, 560px 이하는 2-column priority flow를 사용한다.
- mobile order는 clock/weather -> note -> quick links -> markdown 순서다.
- 모든 widget에 공통 44px header, 8-12px radius, warm border, short shadow를 적용했다.

## 기능 검증

- `npm run typecheck`: pass
- `npm run build`: pass
- `git diff --check`: pass
- dev server HMR compile: pass
- local URL HTTP response: pass

## 자동 브라우저 검증 제한

- Codex in-app browser 자동 연결이 `Cannot redefine property: process`로 실패했다.
- 같은 런타임에서 process descriptor 초기화와 재연결을 시도했지만 동일 오류가 재현됐다.
- 따라서 이 실행에서는 실제 desktop/mobile screenshot, console, network 자동 수집을 완료하지 못했다.
- 사용자가 보고 있는 in-app browser tab에는 dev server를 계속 열어 두었다.

## 현재 판정

- code/layout model: `layout-stable`
- visual fidelity evidence: `pending manual inspection`
- concept translation: command bar, varied widget scale, refined paper surface, restrained functional colors를 구현했다.
- generic avoidance: hero card, reference badges, decorative orbs, same-size dashboard grid를 제거했다.

## 빠른 링크 후속 수정

- icon state: desktop width `<176` only
- condensed state: desktop icon/expanded 사이, stacked `1x1`, `1x2`, `2x1`
- expanded state: desktop `240x190` 이상, stacked `2x2`
- icon 상태에서는 expanded header/link grid/footer DOM을 렌더하지 않고, condensed 상태는 label을 숨긴 auto-fit icon grid를 사용한다.
- 리사이즈 핸들 옆 `전체 N개 관리` footer를 제거했다.
- expanded header의 clip 버튼은 inventory, gear 버튼은 settings를 연다.
- compact icon은 inventory를 열고 inventory gear를 통해 settings/delete에 접근한다.
- settings popover는 360px 기준의 8px row gap, 명시적 field labels, rectangular controls, visible `위젯 삭제` action으로 정리했다.
- cork theme은 기존 `var(--board-bg)`와 `background-size: cover`를 다시 사용한다.
- 자동 browser 연결은 동일한 `Cannot redefine property: process` 오류로 실패했으며 HMR compile과 HTTP 200을 확인했다.

## 전체 위젯 기능 감사 후속

- 일반 widget header는 유형과 viewport에 관계없이 settings와 delete를 노출한다. `오늘의 기록`의 desktop settings 누락도 같은 공통 경로로 수정했다.
- stacked edit mode는 모든 grid widget에 이동 grip, width span toggle, height span toggle을 직접 표시한다.
- `561-980px` 구간의 강제 `grid-column`/`grid-row` 규칙을 제거해 inline placement와 size preset이 실제 레이아웃을 결정한다.
- layout edit command는 mobile/stacked에서 `배치`와 `완료` label을 표시한다.
- mobile settings popover는 trigger의 y 좌표를 따르지 않고 safe-area를 반영한 bottom sheet로 표시한다.
- 검증: `npm run typecheck`, `npm run build`, `git diff --check` pass.

## 빠른 링크 span 보존 수정

- 발견 원인: `packStackedGridPlacements`가 `linkGroup`의 저장된 span을 무시하고 매번 기본 `2x2`를 사용했다.
- 수정: 모든 grid widget이 `sourcePlacements`의 `colSpan`과 `rowSpan`을 우선 사용하고, 값이 없을 때만 유형별 기본 span을 사용한다.
- 결과: 빠른 링크의 설정 preset과 edit toolbar가 `1x1`, `1x2`, `2x1`, `2x2`를 실제 배치에 반영한다.

## 모바일 widget title 수정

- `1x1`, `1x2` span에서 `.widgetIdentity strong`을 숨기던 반응형 규칙을 제거했다.
- 560px 이하에서는 header padding과 gap, identity icon, settings/delete button 크기를 조정해 제목이 말줄임 상태로 항상 남도록 했다.
- condensed 빠른 링크는 모든 stacked span에서 header title을 유지한다.

## 모바일 command bar 정렬 수정

- 기존 `@media (max-width: 1024px)`의 `.themeDock { position: absolute; top: 0; right: 0; }`가 최종 디자인에서도 남아 세로 중앙 정렬을 무시했다.
- 최종 `.themeDock`에서 position offsets를 초기화하고, 560px 이하 `.pageHeader`를 `minmax(0, 1fr) auto` 2-column grid로 고정했다.
- 우측 배치/테마 버튼 묶음은 `align-self: center`, `justify-self: end`로 command bar 우측 중앙에 정렬된다.

## 모바일 빠른 링크 1x1 수정

- stacked `1x1`은 icon-only clip 대신 condensed widget surface를 사용한다.
- header title, inventory, settings를 유지하고 preview는 첫 3개 링크를 한 줄로 표시한다.
- desktop의 width `<176px` icon 상태는 유지한다.

## breakpoint resize 안정화

- 기존 판정은 `ResizeObserver`로 읽은 `board.clientWidth <= 980`이었고, layout 전환이 보드 폭과 scrollbar를 바꾸면 같은 경계에서 판정이 다시 바뀔 수 있었다.
- desktop/stacked 판정을 viewport `matchMedia(max-width: 980px)`로 분리해 콘텐츠 크기와 scrollbar 변화가 모드를 되돌리지 않게 했다.
- `board.clientWidth`는 desktop widget scale과 pointer 좌표 계산에만 사용한다.
- 최종 보정: resize가 진행되는 동안 mode를 바꾸지 않고 100ms 정지 후 한 번만 적용한다. stacked 진입은 `<=960px`, desktop 복귀는 `>=1000px`로 분리해 경계 왕복을 막는다.
- document scrollbar gutter를 stable로 예약해 모드별 콘텐츠 높이 차이가 측정 폭을 움직이지 않게 한다.
- WebView 전체 repaint 대응으로 theme background attachment를 `scroll`로 변경하고 command bar의 backdrop blur 및 page background transition을 제거했다.
- html/body에 cork fallback color를 지정해 viewport compositor가 재생성되는 순간에도 흰 root surface가 드러나지 않게 했다.
- note/markdown header에 edit/done action을 추가하고 active textarea만 pointer input을 받도록 했다.
- note preview row를 실제 controlled checkbox로 교체해 `todoChecks` 상태를 상세 모달과 공유한다.
- desktop widget move/resize start는 해당 widget ID를 persistent layer order의 마지막으로 이동시키고 inline z-index에 반영한다.
- stacked drag 중인 widget은 `z-index: 24`로 인접 widget보다 위에 표시된다.
- widget header action은 overflow trigger 하나로 축소하고 edit/manage/settings/delete를 anchored menu에 통합했다.
- delete는 settings에서 제거하고 overflow menu의 confirmation dialog 한 경로로만 제공한다.
- settings는 repeated header 없이 close control과 field groups만 남긴 320px contextual popover다.
- markdown desktop empty settings path를 제거하고 note tone, link CRUD, clock zone/view, weather profile/custom/view, stacked span의 update handlers를 유지한다.
- widget picker는 memo entry 하나만 제공하고 note/markdown settings에서 Todo, Markdown, Plain Memo mode를 선택한다.
- mode conversion은 widget id/geometry를 보존하며 Markdown/Plain에서 Todo로 전환할 때 selected date todo list를 현재 내용으로 갱신한다.

## 메모 배치 전 유형 선택

- 위젯 추가 메뉴의 메모 버튼은 위젯을 즉시 만들지 않고 같은 패널 안에서 `할 일`, `마크다운`, `일반 메모` 선택지를 펼친다.
- 데스크톱에서는 선택한 유형에 맞는 starter size로 placement layer를 시작하고, 클릭한 좌표에 해당 유형의 저장 모델을 생성한다.
- stacked layout에서는 유형 선택 직후 해당 유형을 grid에 추가한다.
- `Escape`, theme 전환, add dock 닫기에서 memo picker와 placement state를 함께 초기화한다.
- 검증: Node `20.19.6`, `npm run typecheck`, `npm run build`, HTTP 200 pass.
- in-app browser tab은 `http://127.0.0.1:3000/`에 유지했으나 DOM 검사 호출이 timeout되어 자동 클릭/스크린샷 증거는 수집하지 못했다.

## 오른쪽 viewport gutter 제거

- 전역 `html { scrollbar-gutter: stable; }`이 스크롤바 유무와 관계없이 오른쪽 폭을 예약해 루트의 베이지 배경을 노출했다.
- 전역 규칙을 제거해 앱 표면이 viewport 우측 끝까지 채워지게 했다.
- todo/content modal 내부의 `scrollbar-gutter: stable`은 패널 내부 폭 안정화를 위해 유지했다.

## 모바일 메모 UI 일관성

- 모바일 `1x1` 할 일의 `ToDo 리스트 / 탭해서 확인` 전용 micro markup을 제거했다.
- 모든 모바일 span에서 desktop과 같은 `notePreview`, 날짜 버튼, 실제 checkbox row를 렌더링한다.
- `1x1` 마크다운의 첫 줄 전용 markup을 제거하고 모든 span에서 `MiniMarkdown` preview를 사용한다.
- 작은 span은 별도 UI로 치환하지 않고 content tier의 표시 공간과 내부 overflow로 대응한다.
- `npm run typecheck`, `npm run build`, `git diff --check` pass.

## Maximum update depth 구조적 제거

- 후속 재현에서 equality guard만으로 충분하지 않아 `[widgets] -> setStackedGrid` effect를 제거했다.
- viewport를 읽은 뒤 `setWidgets`로 anchor를 쓰던 effect도 제거했다.
- 기존/저장 widget은 normalization 시 1360x720 canonical canvas 기준 position ratio를 한 번 부여한다.
- 신규 widget은 create/place 시 position ratio를 부여한다.
- hydration state는 transition queue 없이 한 번 직접 적용한다.
- 새 in-app browser tab에서 hydration과 1초 clock update를 포함해 5초간 error console log가 없음을 확인했다.
- in-app browser에서 390x844 viewport를 설정했으나 screenshot 호출이 timeout되어 자동 이미지 증거는 수집하지 못했다.

## 데스크톱 캔버스 경계

- 공통 metrics는 현재 board rect에서 scale, logical width, viewport 기반 logical height를 계산한다.
- widget move/resize, new widget placement, inventory link drop이 같은 width/height 경계를 사용한다.
- 1360px보다 넓은 화면에서는 실제 board width 전체가 logical width가 되며 placement도 오른쪽 영역을 사용할 수 있다.
- move의 1600px y clamp와 widget bottom 기반 board min-height를 제거해 drag가 document height를 늘리지 않는다.
- snap 결과를 최종 경계로 다시 clamp해 8px 반올림이 우측/하단을 넘지 않는다.
- html/body horizontal overflow를 hidden으로 고정하고 minimum supported viewport를 320px로 맞췄다.
- 기존 off-canvas 저장 좌표는 hydration 뒤 desktop에서 한 번만 현재 경계로 복귀한다.
- `npm run typecheck`, `npm run build`, `git diff --check` pass.

## 비율 위치와 collision projection

- 각 widget은 현재 available x/y 범위에 대한 `positionRatio`를 local storage state에 함께 저장한다.
- desktop render는 현재 logical canvas에 ratio를 투영하므로 viewport를 줄였다 키워도 원래 상대 위치가 복원된다.
- widget width/height, font, control hit area는 viewport 비율로 축소하지 않고 기존 container-based compact UI를 사용한다.
- canonical x/y에서 이미 겹친 pair는 intentional overlap으로 간주해 z-index 동작을 유지한다.
- resize projection이 새로 만든 collision만 원래 anchor와 가장 가까운 비어 있는 8px grid cell로 이동한다.
- collision 이동은 render-only이며 `positionRatio`를 갱신하지 않는다.

## 테마 선택과 패널 overflow

- theme option click은 `startTransition` 없이 `setTheme`을 직접 실행하고 panel을 닫는다.
- 최종 theme grid는 desktop/tablet 2열, 760px 이하 1열이다.
- panel은 viewport 높이 안에서 자체 스크롤하고 horizontal overflow는 숨긴다.
- card, preview, swatch, copy와 각 text span에 `min-width: 0`, max width, anywhere wrapping을 적용했다.
- `npm run typecheck`, `npm run build`, `git diff --check` pass.
- in-app browser visible DOM에서 theme trigger를 확인했지만 자동 click 시 제어 tab이 종료되어 card 선택 후 visual evidence는 수집하지 못했다.

## Maximum update depth 회귀 수정

- widgets normalization effect의 stacked grid update에 structural equality guard를 추가했다.
- placement key별 col/row start와 span이 모두 같으면 기존 `StackedGridState` 참조를 반환한다.
- desktop anchor effect dependency를 전체 widgets 배열에서 `hasUnanchoredWidgets` boolean으로 축소했다.
- 새 브라우저 tab에서 hydration 후 2.5초 동안 error console log가 없음을 확인했다.
- `npm run typecheck`, `npm run build`, `git diff --check` pass.

## 로컬 저장 토스트

- 상시 노출되던 `Saved locally` 배지를 제거했다.
- 사용자 변경 뒤 280ms 동안 `저장 중...`, 저장 직후 `저장 완료`를 같은 104x36px 표면에서 표시하고 1.4초 뒤 제거한다.
- 연속 변경은 이전 저장/숨김 타이머를 취소해 마지막 상태만 기록한다.
- 최초 local storage 복원은 저장 토스트를 만들지 않으며 mobile에서는 safe area를 반영한 왼쪽 하단 위치를 사용한다.
- in-app browser에서 앱 tab을 열었으나 DOM frame 조회가 반복해서 timeout되어 상태 전환 자동 검증은 완료하지 못했다. 앱 응답 `200 OK`, typecheck와 production build로 실행 상태를 확인했다.
