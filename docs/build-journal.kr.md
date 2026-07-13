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
