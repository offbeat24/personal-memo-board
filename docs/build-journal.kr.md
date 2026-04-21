# 빌드 저널

## 작업 로그

## Task INIT-000

- 2026-04-21: Harness HQ가 서비스 레포를 생성하고 기본 문서, Codex 설정, hook, CI 골격을 넣었다.

## Task BOOTSTRAP-001

- 2026-04-21: 첫 구현 루프를 시작하기 위한 초기 실행 계획을 로드했다.
- 2026-04-21: 첫 구현 범위와 evidence 정책을 현재 문서 기준으로 정리했다.
- 2026-04-21: art direction과 UI 원칙 문서를 기준으로 첫 디자인 가이드를 고정했다.
- 2026-04-21: 실제 앱 코드가 비어 있는 상태를 확인하고 Next.js 기반 첫 화면 스캐폴드 작업을 시작했다.
- 2026-04-21: 런타임 기준은 로컬 기본 Node 16이 아니라 Node 20 LTS로 고정하기로 결정하고 package.json engines와 의존성 버전을 다시 맞췄다.
- 2026-04-21: Next.js는 Active LTS인 16.x로, React는 공식 LTS 대신 안정 릴리스 라인인 19.x로 맞추기로 결정했다.
- 2026-04-21: 코르크 보드 기반 메모보드 프로토타입을 추가하고, 드래그/리사이즈, 테마 전환, 메모/링크/마크다운 카드 편집, localStorage 저장을 구현했다.
- 2026-04-21: Node 20.19.6 LTS에서 `npm run typecheck`와 `npm run build`를 통과시켰다.
- 2026-04-21: 브랜치 규칙을 `feature|bugfix|hotfix|experiment|wip/<TASK-ID>-slug` 계열로 조정하고, 메인 브랜치 이름은 `main` 기준으로 문서화했다.
- 2026-04-21: 커밋 메시지 규칙을 `<type>: <subject>` 형식으로 맞추기 위해 `.gitmessage.txt`와 `commit-msg` hook 기준을 추가했다.
