---
id: TEMP-001
title: DESIGN.md 에 Interaction States 섹션 추가
status: DONE

type: documentation
profile: web

risk:
  level: low
  reasons: []

human:
  owner: user
  reviewer_required: true
---

## Problem

`bass design check`의 web 프로파일 상태 완결성 검사가 `DESIGN.md`에
`active`, `disabled`, `loading`, `error`, `success` 상태가 명시되지 않았다고 경고한다.

## What we are shipping

`DESIGN.md`에 Interaction States 섹션 하나를 추가해, 코드에서 확인된
hover, focus-visible, active/selected, disabled, loading/saving, error, empty,
success 피드백을 `CONFIRMED` 규칙으로 기록한다.

## What we are not shipping

- `app/` 또는 `components/`의 코드·스타일 변경
- 코드에 없는 상호작용 상태나 제품 동작의 구현
- 기존 COL 문서·게이트·설정의 변환 또는 수정
- 하드코딩 hex 색상 정리

## Facts

- CONFIRMED: `components/personal-memo-board.module.css`에 hover와 focus-visible 스타일이 다수 존재한다.
- CONFIRMED: 같은 CSS에 active/selected 상태와 disabled 상태 스타일이 존재한다.
- CONFIRMED: `components/personal-memo-board.tsx`의 `SaveToastPhase`는 `saving | saved | error`를 사용하고 각 상태 카피를 렌더링한다.
- CONFIRMED: 같은 컴포넌트에 ToDo 빈 상태 카피가 존재한다.
- CONFIRMED: web 프로파일의 상태 체크리스트는 hover, focus, active, disabled, loading, error, empty, success를 요구한다.

## Decisions

- DECISION: 현재 코드에서 근거를 확인한 규칙만 `CONFIRMED`로 표시한다.
- DECISION: 코드에 없는 규칙을 추가할 필요가 생기면 `PROPOSED`로 표시하지만, 이번 작업에서 새 동작을 구현하지 않는다.
- DECISION: Interaction States 외의 `DESIGN.md` 내용은 변경하지 않는다.

## Assumptions

none

## Relevant context

- `DESIGN.md`
- `components/personal-memo-board.tsx`
- `components/personal-memo-board.module.css`
- `docs/design/design-reference-selection.kr.md`
- `docs/design/ui-principles.kr.md`
- `/Users/okestro/croquis/BASS/bass-platform/profiles/web.yaml`

## Allowed scope

`DESIGN.md`

## Forbidden scope

- `app/`, `components/`
- `scripts/harness.py`, `.codex/`, `.githooks/`, `docs-manifest.json`, `task-pack.json`
- 기존 COL 형식 문서의 변환 또는 일괄 수정
- `AGENTS.md` 재작성

## Acceptance criteria

- `DESIGN.md`에 Interaction States 섹션이 하나 추가된다.
- hover, focus, active, disabled, loading, error, empty, success가 명시된다.
- 코드에서 확인된 상태 규칙은 `CONFIRMED`로 표시된다.
- 코드에 없는 규칙이 포함될 경우에만 `PROPOSED`로 표시된다.
- `bass design check`에서 `state-completeness-spec`가 PASS한다.
- `DESIGN.md` 외 제품 코드와 기존 COL 자산은 변경되지 않는다.

## Human judgment

- Interaction States 규칙이 현재 제품 동작을 정확히 설명하는가
- 이 정도의 문서화가 BASS 파일럿의 Design Profile 검사에 적절한가
- 파일럿 결과를 근거로 COL과 BASS의 향후 공존·이식 범위를 어디까지로 할 것인가

## Verification

- `bass evaluate --levels 1`
- `bass design check`에서 `state-completeness-spec` PASS 확인
- Design Critic 결과를 `critiques/TEMP-001/design-1.yaml`로 작성하고 `bass critique validate` 실행
- 변경 파일 목록과 diff를 확인해 제품 코드 및 금지 파일 무변경 확인

## Rollback

`DESIGN.md`에 추가한 Interaction States 섹션만 제거한다.
