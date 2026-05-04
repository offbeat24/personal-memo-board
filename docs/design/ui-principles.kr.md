# UI 원칙

## 레이아웃 원칙

- the board should feel open and user-owned rather than tightly templated
- default layout should be calm enough to function as a browser homepage
- dense information should remain readable through spacing and hierarchy
- mobile should preserve personalization without forcing the desktop board into an unusable miniature
- empty space should feel intentional, like a real board with room to add more

## 컴포넌트 규칙

- widgets must be easy to move and resize with clear affordances
- all board widgets keep a resize affordance by default unless a task explicitly removes resizing for a specific widget type
- widget headers should stay visually quiet; destructive and configuration actions should use compact icon controls with clear accessible labels
- widget settings surfaces should render at board level rather than inside clipped widget bodies, so small widgets can still expose complete controls
- memo cards should feel tactile but still render text sharply
- personalization controls should stay understandable even when powerful
- theme controls should stay outside the board as a lightweight fixed affordance, while add-widget controls should belong to the board itself
- the page header should feel like a personal greeting, with the theme affordance attached to the header rather than floating as a separate control
- weather and clock widgets should support glanceable reading first
- clock and weather widgets should enforce mode-specific minimum screen sizes so resized cards keep all required information visible even when the board is scaled down
- link widgets should use a compact clip-style inventory launcher by default; individual link icons can be pulled out, moved on the board, and dropped back into the launcher or open inventory, but only the inventory panel itself should resize
- markdown cards should maintain typographic hierarchy without looking like a document editor

## 모션 원칙

- style: restrained tactile transitions
- emphasis: widget placement, card pickup, and theme switching should feel physical without slowing down daily use
- interaction_rule: animations should confirm movement and placement rather than call attention to themselves
- link_inventory_rule: collecting loose link icons should use a short return animation before the inventory count updates

## 반응형 규칙

- 모바일에서는 정보량보다 흐름 우선으로 배치한다.
- 데스크톱에서는 밀도를 올리기보다 여백과 계층을 확장한다.
- 첫 화면에는 가장 중요한 행동 하나만 우선 노출한다.
- 보드가 줄어들 때는 카드 위치와 크기도 함께 조정한 뒤, 한계 이하에서만 단일 컬럼으로 전환한다.
- 데스크톱에서 새 위젯 추가는 클릭 즉시 고정하지 말고, 마우스 위치를 따라오는 배치 프리뷰 뒤 최종 클릭으로 확정한다.
- 전역 추가 액션은 화면 우하단 플로팅 버튼으로 고정해 어느 스크롤 위치에서도 바로 접근 가능해야 한다.

## 디자인 구현 절차

- 웹 UI 작업은 먼저 Codex가 비주얼 초안 이미지를 만들고 그 결과를 기준으로 구현한다.
- 구현 결과가 초안과 달라져야 할 때는 사용자 가치, 접근성, 반응형 제약 중 무엇 때문인지 기록한다.
- 필요한 경우 생성 이미지를 실제 UI 자산으로 쓰되, 텍스트 가독성과 성능을 브라우저에서 확인한다.
- 폰트는 국문 Pretendard, 영문 Inter를 기본값으로 두고, 테마 예외가 있으면 `docs/design/art-direction.kr.md`의 타이포그래피 정책에 근거를 남긴다.

## 디자인 evidence 체크

- 모바일 첫 화면 스크린샷
- 데스크톱 첫 화면 스크린샷
- CTA 계층과 여백 일관성 메모
- 명확한 금지 패턴 회피 여부 확인
- 실제 브라우저 점검 루프는 `docs/design/browser-review.kr.md`를 따르며 기능 검토도 함께 수행한다.
- 비주얼 초안 이미지 또는 생성 프롬프트 경로
- 초안 대비 구현 차이 메모
- 국문 Pretendard, 영문 Inter 적용 또는 타이포그래피 예외 근거
