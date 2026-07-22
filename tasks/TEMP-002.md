---
id: TEMP-002
title: 태블릿 저장 토스트 표시 규칙 명시화
status: DONE

type: fix
profile: web

risk:
  level: low
  reasons: []

human:
  owner: user
  reviewer_required: true
---

## Problem

`components/personal-memo-board.module.css`의 `max-width: 1024px` 규칙은
`.saveBadge`를 `display: none`으로 숨기지만, 768px 브라우저 기준 화면에서는 최종
computed display가 `flex`이고 저장 완료 토스트가 보인다. 디자인 명세와 실제 출력은
표시를 요구하는데 소스에는 반대 예외가 남아 있어 결과가 cascade와 빌드 출력에 의존한다.

## What we are shipping

기존 데스크톱·태블릿·휴대폰 저장 토스트의 구조와 실제 스타일을 유지하면서,
상충하는 태블릿 숨김 CSS 예외를 제거해 표시 의도를 소스에 명시한다. 변경 전후
desktop, tablet, mobile 화면과 실제 저장 상호작용을 브라우저 evidence로 기록한다.

## What we are not shipping

- 저장 로직, `SaveToastPhase`, localStorage 동작 변경
- 토스트 구조·카피·아이콘의 재디자인
- 보드 레이아웃, 위젯, 테마, command bar 변경
- 하드코딩 hex 색상 정리
- COL hooks·게이트·문서 변환 또는 BASS 마이그레이션 확대

## Facts

- CONFIRMED: `SaveToastPhase`는 `saving | saved | error`를 렌더링한다.
- CONFIRMED: `.saveBadge`는 기본적으로 fixed left-bottom 토스트로 스타일링되어 있다.
- CONFIRMED: `max-width: 1024px` media query에 `.saveBadge { display: none; }`이 남아 있다.
- CONFIRMED: 이후 `max-width: 760px` 규칙은 `.saveBadge`를 다시 `inline-flex`로 표시한다.
- CONFIRMED: 768px 실제 브라우저에서 저장 완료 토스트는 보이며 computed display는 `flex`다.
- CONFIRMED: 구현 전 evidence가 최초의 “태블릿에서 숨음” 가설을 반박했다.

## Decisions

- DECISION: 실제 화면을 바꾸지 않고 상충하는 숨김 예외만 제거해 표시 규칙을 명시화한다.
- DECISION: primary `oh-my-design heptabase`의 공간 방해 최소화와 secondary `getdesign.md Airbnb`의 명확한 생활형 피드백 축을 유지한다.
- DECISION: 현재 desktop/mobile 구현을 비주얼 기준으로 사용한다.

## Assumptions

none

## Relevant context

- `DESIGN.md` Interaction States
- `components/personal-memo-board.tsx`
- `components/personal-memo-board.module.css`
- `docs/design/design-reference-selection.kr.md`
- `docs/design/ui-principles.kr.md`
- `docs/design/browser-review.kr.md`

## Allowed scope

- `components/personal-memo-board.module.css`
- `records/TEMP-002-evidence/`

## Forbidden scope

- `components/personal-memo-board.tsx`, `app/`
- `scripts/harness.py`, `.codex/`, `.githooks/`, `docs-manifest.json`, `task-pack.json`
- 기존 COL 형식 문서와 `AGENTS.md`
- 저장 데이터 모델과 localStorage key

## Acceptance criteria

- `max-width: 1024px` 구간에 `.saveBadge`를 숨기는 예외가 남지 않는다.
- 768px에서 saving 또는 saved 토스트의 computed display가 숨김이 아니고 시각적으로 표시된다.
- 토스트가 태블릿의 floating add dock 또는 핵심 보드 콘텐츠와 겹치지 않는다.
- 기존 desktop과 560px 이하 mobile 표시가 유지된다.
- 저장 상태의 `aria-live`, 카피, 아이콘, phase 로직은 변경되지 않는다.
- desktop, tablet, mobile 변경 전후 evidence와 console 상태가 기록된다.
- 전후 시각 결과가 동일하고 `layout-stable`임이 기록된다.
- `bass evaluate --levels 1`과 `bass design check`가 작업 관련 실패 없이 끝난다.

## Human judgment

- 태블릿 토스트가 저장 결과를 충분히 알리면서 보드 작업을 방해하지 않는가
- 이 evidence 수준이 BASS material UI 완료 판단에 충분한가
- COL browser evidence 규칙 중 BASS로 이식할 최소 항목은 무엇인가

## Verification

- 브라우저에서 테마 변경으로 저장을 유발해 desktop, tablet, mobile 토스트 확인
- 동일 viewport의 변경 전후 스크린샷과 console 오류 확인
- `bass evaluate --levels 1`
- `bass design check`
- Design Critic 결과 작성 후 `bass critique validate`

## Rollback

태블릿 저장 토스트 표시를 복원한 CSS 변경만 되돌린다.
