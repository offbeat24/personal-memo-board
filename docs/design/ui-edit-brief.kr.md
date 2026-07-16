# UI 수정 브리프

## 목적

- 이 문서는 UI 수정 요청을 자유형 대화에서 구조화된 작업 기준으로 올리기 위한 기본 양식이다.
- 부분 수정일수록 변경 범위와 금지 범위를 먼저 고정해 사용성 악화를 줄인다.

## 사용 방법

- 한 브리프는 한 화면 또는 한 플로우를 기준으로 작성한다.
- 요청이 커지면 브리프를 나누고, 각 브리프마다 별도 evidence를 남긴다.
- 이 문서는 source-of-truth가 아니라 현재 수정 의도를 고정하는 작업 문서다. 제품 기준은 `service.yaml`과 설계 문서를 우선한다.
- `ui-foundation`이나 `ui-new-screen` 같은 큰 작업에는 이 문서 대신 `ui-intent-brief`, `layout-exploration`, `visual-concepts`를 먼저 사용한다.

## 브리프 템플릿

### 대상 화면 또는 플로우

- 예: 랜딩 첫 화면 hero, 가격 페이지 CTA 영역, 회원가입 2단계

### 목표

- 예: CTA 우선순위를 더 선명하게 만든다.

### 유지할 것

- 예: 현재 레이아웃 구조, 핵심 카피, 주요 색상 체계

### 바꿀 것

- 예: 버튼 강조도, 여백, 보조 텍스트 위치

### 금지할 것

- 예: 전체 섹션 재배치, 새로운 카드 유형 추가, 모바일 내비게이션 구조 변경

### 참고 레퍼런스

- 예: 참고할 화면, 컴포넌트, 스크린샷 경로

### 안티 패턴

- 예: 과한 장식, 흐린 CTA, 과밀한 카드 배열

### acceptance criteria

- 예: CTA가 첫 시선에 보인다.
- 예: 클릭 경로는 늘어나지 않는다.
- 예: 모바일에서 줄바꿈이나 오버플로가 생기지 않는다.

### evidence 계획

- 수정 전 기준 스크린샷
- 수정 후 동일 화면 비교 스크린샷
- 요청 반영 여부 메모
- 사용성 부작용 여부 메모

## BOOTSTRAP-001 빠른 링크 축소 동작 수정

### 대상 화면 또는 플로우

- `board-home`의 빠른 링크 위젯과 해당 설정/삭제 흐름

### 목표

- 어떤 허용 크기에서도 내부 UI가 겹치지 않고, 작은 크기에서는 기존 clip 아이콘 상태로 자연스럽게 전환한다.

### 유지할 것

- 링크 보관함, 개별 링크 열기, 링크 꺼내기/회수, desktop drag/resize, stacked layout 동작
- 현재 Spatial Studio Board의 command bar와 다른 위젯 배치
- 기존 `public/textures/refined-cork-board.png` 코르크 배경 사진

### 바꿀 것

- 확장 UI를 표시할 수 없는 크기에서는 링크 목록과 헤더를 숨기고 단일 clip 아이콘과 링크 개수만 표시한다.
- 리사이즈 핸들 옆의 `전체 N개 관리` 바로가기 footer를 제거한다.
- 빠른 링크를 포함한 widget header는 단일 overflow trigger만 표시하고 링크 관리, 내용 편집, 설정, 삭제를 menu에서 제공한다.
- 설정 팝오버는 반복 title header 없이 close control과 짧은 field group만 사용하고 위젯 삭제는 포함하지 않는다.
- stacked layout에서도 빠른 링크 위젯의 size preset을 선택할 수 있게 한다.
- cork theme은 이전과 같은 `var(--board-bg)` cover 배경을 사용한다.
- desktop에서는 overflow trigger를 hover/focus에 표시하고 mobile에서는 항상 표시한다.
- 위젯 삭제는 overflow menu에서만 시작하고 confirmation dialog를 거친다.
- 빠른 링크는 `icon`, `condensed`, `expanded` 3단계로 전환해 넓고 낮은 크기를 빈 icon area로 만들지 않는다.
- stacked edit mode에는 grip affordance와 너비/높이 span 토글을 직접 노출한다.
- tablet 구간에서 inline span을 덮는 강제 CSS를 제거해 size control이 실제 레이아웃에 반영되게 한다.
- 작은 화면의 settings popover는 trigger 위치를 따라 화면 상단으로 튀지 않는 bottom sheet로 표시한다.

### 금지할 것

- 다른 위젯의 최소 크기, 콘텐츠 계층, 배치 로직 변경
- 빠른 링크 데이터 모델이나 저장 키 변경
- 새 테마 또는 새로운 링크 관리 플로우 추가

### 참고 레퍼런스

- current branch `HEAD`의 compact linkGroup clip UI
- `public/textures/refined-cork-board.png`

### 안티 패턴

- 고정 콘텐츠를 작은 컨테이너에 억지로 축소
- resize affordance와 unrelated command를 같은 모서리에 배치
- 삭제를 header와 settings 두 곳에 중복 노출

### acceptance criteria

- desktop에서 너비 `176px` 미만은 icon, `240x190` 이상은 expanded, 그 사이는 condensed로 렌더링된다.
- stacked `1x1`, `1x2`, `2x1`은 condensed, `2x2`는 expanded로 렌더링된다. `1x1`은 최대 3개 링크만 표시한다.
- icon/condensed/expanded 어느 상태에서도 overflow와 UI overlap이 없다.
- overflow menu에서 모든 header widget을 삭제할 수 있고 settings panel에는 중복 삭제가 없다.
- settings popover의 입력 행과 액션이 360px 폭과 mobile 폭에서 겹치지 않는다.
- settings command는 실제 조정 가능한 항목이 있을 때만 보이고 모든 input/select/preset은 즉시 저장된다.
- markdown widget의 edit/settings/delete가 desktop/mobile overflow menu에서 접근 가능하다.
- mobile edit mode에서 drag 가능 상태와 width/height resize control이 시각적으로 드러난다.
- 561-980px 구간에서도 size preset 변경이 grid span에 반영된다.
- cork theme 배경이 이전 cover 방식으로 렌더링된다.

### evidence 계획

- typecheck/build/Harness gate
- compact/expanded 조건에 대한 코드 경로 점검
- in-app browser 연결이 가능하면 동일 화면 resize 비교

## BOOTSTRAP-001 메모 위젯 통합

### 목표

- 위젯 라이브러리의 note/markdown 중복을 하나의 `메모`로 통합하고 각 인스턴스에서 `할 일`, `마크다운`, `일반 메모`를 선택한다.

### 유지할 것

- 기존 note/markdown 저장 데이터, widget id, 위치, 크기, 편집과 local persistence
- 할 일 날짜별 목록과 완료 상태, markdown preview, note tone

### 바꿀 것

- 위젯 추가 메뉴에는 메모를 한 번만 표시한다.
- 메모를 누르면 추가 패널 안에서 할 일, 마크다운, 일반 메모를 먼저 선택한다.
- 데스크톱은 유형 선택 후 포인터 배치를 시작하고, 스택형 모바일은 유형 선택 후 즉시 그리드에 추가한다.
- 메모 설정 첫 항목에 유형 segmented control을 둔다.
- 유형 변경 시 현재 내용을 새 유형으로 전달하고 같은 widget id와 배치를 유지한다.
- 일반 메모는 날짜나 checkbox 없이 줄바꿈을 보존한 plain text로 표시한다.

### acceptance criteria

- 기존 note는 할 일, 기존 markdown은 마크다운으로 그대로 열린다.
- 새 메모는 유형을 선택하기 전에는 생성되지 않으며, 선택한 유형으로 생성된 뒤에도 세 유형을 전환할 수 있다.
- 마크다운/일반 메모에서 할 일로 전환하면 현재 내용이 선택 날짜 목록으로 반영된다.
- 유형 전환과 편집 결과가 local storage에 저장된다.

## BOOTSTRAP-001 모바일 메모 시각 일관성

### 목표

- 모바일의 할 일, 마크다운, 일반 메모가 데스크톱과 같은 위젯 표면과 콘텐츠 구조로 인식되게 한다.

### 유지할 것

- stacked 2-column grid, span 변경, 모바일 상세 모달, 체크와 편집 기능
- 작은 span에서의 표시 개수 제한과 내부 overflow

### 바꿀 것

- `1x1` 할 일의 별도 `ToDo 리스트 / 탭해서 확인` 요약 UI를 제거한다.
- `1x1` 마크다운의 첫 줄 전용 텍스트 UI를 제거한다.
- 모든 span에서 데스크톱과 같은 날짜 버튼, 체크 행, markdown preview 구조를 렌더링한다.

### acceptance criteria

- 같은 메모 유형은 desktop/mobile에서 동일한 header, accent, 본문 hierarchy를 사용한다.
- `1x1`에서도 제목과 실제 메모 내용이 보이며 조작 UI와 겹치지 않는다.
- checkbox, 날짜 상세, 편집, 설정, 삭제 기능이 유지된다.

## BOOTSTRAP-001 데스크톱 캔버스 경계

### 목표

- 큰 화면의 전체 너비에서 위젯을 이동할 수 있고, 드래그만으로 문서나 viewport가 확장되지 않게 한다.

### 유지할 것

- 8px snap, widget geometry persistence, 마지막 상호작용 z-index, viewport resize 반응
- 작은 desktop에서의 board scale과 stacked breakpoint

### 바꿀 것

- 이동, 리사이즈, 새 위젯 배치, inventory link drop이 같은 viewport 기반 논리 경계를 사용한다.
- 고정 `1360px` placement 우측 경계와 `1600px` 이동 하단 경계를 제거한다.
- widget bottom으로 desktop board min-height를 늘리지 않는다.
- document horizontal overflow를 drag 결과로 생성하지 않는다.

### acceptance criteria

- 1360px보다 넓은 viewport의 오른쪽 끝까지 위젯을 이동하고 배치할 수 있다.
- pointer를 viewport 밖으로 이동해도 위젯은 마지막 유효 경계에 머문다.
- drag와 resize는 document width/height를 늘리지 않는다.
- 브라우저 viewport를 실제로 resize하면 새 경계가 다음 interaction에 반영된다.
- 위치는 available canvas 범위의 0-1 비율로 저장하고 widget/text/control size는 자동 비율 축소하지 않는다.
- 기존에 겹친 위젯은 의도한 overlap으로 유지하고 resize 때문에 새로 생긴 overlap만 가장 가까운 빈 8px grid로 임시 보정한다.
- 임시 collision 보정은 저장 anchor를 바꾸지 않으므로 viewport를 다시 키우면 원래 상대 위치로 돌아간다.

## BOOTSTRAP-001 테마 선택 패널

### 목표

- 테마 선택이 즉시 반영되고 모든 카드, swatch, 텍스트가 패널 경계 안에 머물게 한다.

### 바꿀 것

- 테마 선택을 transition queue가 아닌 직접 state update로 처리한다.
- desktop/tablet theme grid는 2열, phone은 1열로 제한한다.
- theme panel과 card 내부 grid item에 `min-width: 0`, max-width, overflow wrapping을 명시한다.
- 작은 높이에서는 panel 내부만 스크롤하고 viewport 밖으로 확장하지 않는다.

### acceptance criteria

- 각 theme card 클릭 직후 page theme class와 active card가 변경된다.
- swatch 3개와 설명 문구가 card 밖으로 나오지 않는다.
- 320px viewport에서도 가로 스크롤 없이 모든 theme option에 접근할 수 있다.

## BOOTSTRAP-001 로컬 저장 피드백

### 목표

- 저장 상태를 상시 장식이 아니라 실제 변경에 대한 짧고 명확한 피드백으로 제공한다.

### 바꿀 것

- 왼쪽 하단의 상시 `Saved locally` 배지를 제거한다.
- 내용이나 배치가 변경되면 같은 크기의 작은 토스트에서 `저장 중...`을 먼저 표시하고 로컬 저장 뒤 `저장 완료`로 전환한다.
- 저장 완료 또는 실패 상태는 1.4초 뒤 사라지며 최초 보드 복원에는 토스트를 표시하지 않는다.
- desktop/mobile 모두 104x36px 크기와 고정된 indicator slot을 사용해 상태 전환 중 흔들리지 않게 한다.

### acceptance criteria

- 변경이 없을 때 저장 UI가 화면을 계속 점유하지 않는다.
- 연속 변경 중에는 이전 완료 타이머가 취소되고 마지막 변경 내용만 저장된다.
- 저장 상태는 `aria-live=polite`로 전달되며 모바일 safe area와 겹치지 않는다.
