---
id: TEMP-004
title: 신규 작업 게이트를 BASS로 정식 전환
status: DONE

type: migration
profile: common

risk:
  level: medium
  reasons:
    - changes-project-workflow-contract

human:
  owner: user
  reviewer_required: true
---

## Problem

BASS 병행 파일럿은 세 작업과 인간 승인까지 통과했지만 `AGENTS.md`에는 파일럿
표현과 기존 COL 실행 명령이 함께 남아 있어 신규 작업의 게이트 단일 원천이
모호하다.

## What we are shipping

이 프로젝트의 신규 작업 명세·평가·critic·인간 승인 게이트를 BASS 형식으로
정식 전환한다. 기존 COL 하네스와 문서는 삭제하거나 변환하지 않고 이력·참고
자료로 유지한다.

## What we are not shipping

- `scripts/harness.py`, `.codex/`, `.githooks/`, `docs-manifest.json`, `task-pack.json` 변경 또는 삭제
- 기존 COL exec plan, run report, prompting, design 문서의 일괄 변환
- BASS 코어 기능, evaluator, hook, CI 구현 변경
- 프로젝트 공식 작업 ID 네이밍 규칙 결정

## Facts

- CONFIRMED: TEMP-001, TEMP-002, TEMP-003의 BASS pre-complete 게이트가 인간 승인 후 통과했다.
- CONFIRMED: 현재 `AGENTS.md` 상단은 BASS를 게이트 SoT로 선언하지만 하단 Setup Commands와 Task Flow에는 COL 게이트 명령이 남아 있다.
- CONFIRMED: `bass.yaml`, `CLAUDE.md`, `.cursor/rules/bass.mdc` 얇은 shim이 존재한다.
- CONFIRMED: 기존 COL 하네스와 문서는 파일럿 동안 수정하지 않고 공존했다.

## Decisions

- DECISION: 신규 작업의 게이트 SoT는 BASS로 한다.
- DECISION: 기존 COL 하네스와 문서는 legacy history/reference로 보존한다.
- DECISION: 프로젝트 지침에서 신규 작업에 COL 게이트를 실행하라는 상충 명령만 제거한다.
- DECISION: hooks, CI, COL 문서 변환은 별도 결정 전까지 보류한다.

## Assumptions

none

## Relevant context

- `AGENTS.md`
- `bass.yaml`
- `CLAUDE.md`
- `.cursor/rules/bass.mdc`
- `/Users/okestro/croquis/BASS/bass-platform/docs/decisions/0002-pilot-personal-memo-board.md`
- `/Users/okestro/croquis/BASS/bass-platform/docs/migration-from-COL.md`

## Allowed scope

- `AGENTS.md`
- `bass.yaml`
- `CLAUDE.md`
- `.cursor/rules/bass.mdc`
- `tasks/TEMP-001.md`, `tasks/TEMP-002.md`, `tasks/TEMP-003.md`, `tasks/TEMP-004.md`
- `records/TEMP-004.json`
- `critiques/TEMP-004/policy-1.yaml`

## Forbidden scope

- `scripts/harness.py`, `.codex/`, `.githooks/`, `docs-manifest.json`, `task-pack.json`
- 기존 COL 형식 문서와 제품 코드

## Acceptance criteria

- TEMP-001~003은 승인과 pre-complete 통과 후 `DONE` 상태다.
- `AGENTS.md`가 신규 작업의 BASS 명세, pre-task, route, evaluate, critic, pre-complete, 승인, DONE 흐름을 일관되게 안내한다.
- 신규 작업에 COL `harness.py` 게이트를 실행하라는 상충 명령이 없다.
- 기존 COL 파일은 legacy history/reference로 명시되고 수정·삭제되지 않는다.
- `bass doctor`와 BASS task/run-record 검증이 통과한다.
- hooks, CI, 공식 작업 ID와 브라우저 evidence 계약의 미결정 사항을 인간 판단 항목으로 남긴다.

## Human judgment

- 신규 작업 게이트만 BASS로 전환하고 COL 자산을 보존하는 범위가 적절한가
- 공식 작업 ID, hooks, CI, Level 3 evidence 계약을 후속으로 어떻게 정의할 것인가

## Verification

- `bass gate pre-task TEMP-004`
- `bass route TEMP-004 --role worker`
- `bass doctor`
- `bass evaluate --levels 1`
- policy critic 작성 및 `bass critique validate`
- `bass gate pre-complete TEMP-004`
- 금지 파일의 diff가 없는지 확인

## Rollback

TEMP-004에서 변경한 `AGENTS.md`와 `bass.yaml` 문구를 파일럿 표현으로 되돌리고,
TEMP-001~003 상태를 `HUMAN_REVIEW`로 복원한다. 기존 COL 파일은 계속 보존되므로
별도 복구가 필요 없다.
