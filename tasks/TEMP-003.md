---
id: TEMP-003
title: 위젯 이동과 크기 변경 프리뷰 부드럽게 개선
status: DONE

type: fix
profile: web

risk:
  level: medium
  reasons:
    - touches-pointer-interaction

human:
  owner: user
  reviewer_required: true
---

## Problem

사용자가 데스크톱 위젯의 이동과 크기 변경이 낮은 프레임처럼 끊겨 보인다고
보고했다. 현재 전역 `pointermove`마다 React 위젯 상태 전체를 갱신하고,
조작 중에도 매 이벤트마다 8px 보드 그리드에 즉시 스냅한다.

## What we are shipping

데스크톱 위젯 이동·리사이즈 갱신을 animation frame당 최대 한 번으로 묶고,
포인터를 잡고 있는 동안에는 연속 좌표로 프리뷰한다. 포인터를 놓을 때 기존처럼
보드 그리드에 스냅하고 최종 상태를 한 번 저장한다.

## What we are not shipping

- 위젯 배치 모델, 그리드 크기, 저장 데이터, localStorage key 변경
- 모바일 stacked drag-and-drop·span control 변경
- 위젯 컴포넌트 분리나 전체 렌더링 아키텍처 리팩터링
- 새로운 모션·애니메이션 또는 시각 리브랜딩
- COL hooks·문서·게이트 변경이나 BASS 마이그레이션 확대

## Facts

- CONFIRMED: `pointermove` 이벤트마다 `setWidgets`가 호출된다.
- CONFIRMED: 이동 x/y와 리사이즈 width/height를 포인터 이동 중 매번 `snapToBoardGrid`로 양자화한다.
- CONFIRMED: `widgets` 변경마다 desktop layout projection과 전체 board render 경로가 다시 계산된다.
- CONFIRMED: `widgets` 변경을 구독하는 persistence effect가 조작 중에도 직렬화와 저장 토스트 타이머를 다시 설정한다.
- CONFIRMED: stacked layout은 별도 HTML drag/span 경로를 사용하며 desktop pointer interaction을 시작하지 않는다.

## Decisions

- DECISION: `requestAnimationFrame`으로 desktop pointer update를 프레임당 한 번으로 제한한다.
- DECISION: interaction 중에는 clamp만 적용하고 grid snap은 pointerup 최종 commit에만 적용한다.
- DECISION: interaction 중 persistence effect는 건너뛰고 pointerup 최종 state render에서 한 번 실행한다.
- DECISION: primary `oh-my-design heptabase`의 공간 조작감과 secondary `getdesign.md Airbnb`의 즉각적인 피드백 축을 유지한다.
- DECISION: 실제 state commit 구조는 유지해 저장·레이어·위젯 렌더링 계약을 바꾸지 않는다.

## Assumptions

none

## Relevant context

- `DESIGN.md` Motion, Interaction States, Layout Principles
- `components/personal-memo-board.tsx`
- `components/personal-memo-board.module.css`
- `docs/design/design-reference-selection.kr.md`
- `docs/design/ui-principles.kr.md`
- `docs/design/browser-review.kr.md`

## Allowed scope

- `components/personal-memo-board.tsx`
- `records/TEMP-003-evidence/`

## Forbidden scope

- `components/personal-memo-board.module.css`, `app/`, 데이터 모델
- `scripts/harness.py`, `.codex/`, `.githooks/`, `docs-manifest.json`, `task-pack.json`
- 기존 COL 형식 문서와 `AGENTS.md`

## Acceptance criteria

- desktop pointermove는 animation frame당 최대 한 번만 위젯 상태를 갱신한다.
- 이동·리사이즈 중 프리뷰는 8px 단위로 끊기지 않고 연속적으로 움직인다.
- pointerup 후 위치·크기는 최소·최대 경계가 우선이며, 그 외 값은 기존 8px 보드 그리드에 정렬된다.
- 저장 직렬화와 토스트는 조작 중 반복되지 않고 pointerup 최종 상태에서 실행된다.
- 기존 보드 경계, 최소 크기, positionRatio, layer order가 유지된다.
- 링크 inventory 흡수와 mobile/tablet stacked interaction 경로를 변경하지 않는다.
- 브라우저에서 desktop 이동·리사이즈를 직접 재생하고 console 오류가 없다.
- typecheck와 production build가 통과한다.

## Human judgment

- 이동과 크기 변경이 이전보다 충분히 부드럽게 느껴지는가
- 놓을 때의 grid snap이 예측 가능하고 과도하게 튀지 않는가
- 이 정도 최적화로 충분한가, DOM transform 기반 프리뷰가 추가로 필요한가

## Verification

- desktop 브라우저에서 같은 위젯의 이동과 리사이즈를 전후 비교
- pointerup 후 inline position/size가 8px 그리드에 정렬되는지 확인
- mobile viewport에서 stacked layout 회귀가 없는지 확인
- console warning/error 확인
- `bass evaluate --levels 1`, Level 2 build, `bass design check`
- Design Critic 결과 작성 후 `bass critique validate`

## Rollback

TEMP-003에서 추가한 animation-frame queue와 pointerup snap 분리를 제거하고 기존 pointermove 직접 snap 갱신으로 복원한다.
