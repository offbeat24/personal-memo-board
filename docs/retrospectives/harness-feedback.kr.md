# 하네스 피드백

## 하네스 관찰

- 문서 hard gate가 활성화되어 있어 계획 없는 구현을 줄일 수 있다.
- task-bound evidence 구조가 있어 검증 결과를 축적하기 쉽다.

## 유지할 것

- AGENTS.md는 짧게 유지하고 상세 내용은 docs로 내리는 구조
- task_id 기반 문서와 run-report 연결
- art direction과 UI principles를 따로 두어 디자인 결정을 문서화하는 구조

## 바꿀 것

- 앱 코드가 생기면 evidence 수집 명령을 실제 스택에 맞게 더 구체화한다.

## Task INIT-000

- 초기 생성 단계에서는 문서와 검증 구조를 우선 깔아두는 방식이 유효했다.

## Task BOOTSTRAP-001

- 첫 구현 루프에서는 어떤 검증이 자동화로 승격될지 기록한다.
- 반복되는 실수는 문서가 아니라 hook, script, CI 규칙으로 승격한다.
- 2026-05-22: 브랜치명에 task id를 강제하지 않는 쪽이 실제 작업 브랜치(`feature/theme-refresh`)와 더 잘 맞았다. task id는 문서와 run report에서 관리하는 방식으로 유지한다.
- 2026-05-22: 프롬프트/구조 감사 모델 승격은 문서 문구뿐 아니라 `.codex` 에이전트와 prompt context 생성 로직에도 같이 전파해야 한다.
- 2026-07-13: 기존 deck 서비스에 새 UI 초기설정을 전파할 때는 문서 복사만으로 부족하다. `service.yaml`, task-pack, manifest, harness 검증, prompt context 생성 로직까지 같이 올려야 후속 작업에서 기준이 유지된다.
