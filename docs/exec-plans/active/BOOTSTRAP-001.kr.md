# BOOTSTRAP-001 실행 계획

## 목표

`Personal Memo Board`의 첫 구현 루프를 시작하기 전에 현재 스펙, 기본 스택, 문서 구조, 검증 구조를 정렬한다.

## 범위

- 서비스 레포 초기 구조 확인
- 디자인 입력과 art direction 문서 확인
- 첫 serious UI 작업을 위한 intent brief, layout exploration, visual concept 구조 확인
- 핵심 플로우 중 첫 구현 대상 선정
- evidence 수집 방식과 검증 명령 확인

## 제약

- 기본 provider는 `openai`다.
- AGENTS.md는 짧게 유지한다.
- 문서 없는 구현은 완료로 간주하지 않는다.
- 첫 시안 품질은 detail polish 전에 확보해야 한다.

## 수용 기준

- product spec과 architecture why가 현재 방향을 설명한다.
- art direction과 UI principles가 첫 화면 톤과 금지 패턴을 설명한다.
- intent brief, layout exploration, visual concepts가 code 전에 어떤 구조를 택할지 설명한다.
- browser review checklist가 디자인과 기능 점검 순서를 설명한다.
- 첫 구현 범위가 분명하다.
- evidence 저장 위치와 run-report 위치가 준비되어 있다.

## 읽을 문서

- `AGENTS.md`
- `docs/product/product-spec.kr.md`
- `docs/design/art-direction.kr.md`
- `docs/design/ui-intent-brief.kr.md`
- `docs/design/layout-exploration.kr.md`
- `docs/design/visual-concepts.kr.md`
- `docs/design/ui-principles.kr.md`
- `docs/design/browser-review.kr.md`
- `docs/prompting/ui-foundation-prompt-template.kr.md`
- `docs/architecture/why.kr.md`
- `docs/build-journal.kr.md`

## 예상 변경

- 앱 스캐폴드 또는 첫 핵심 기능 구현
- 첫 화면의 layout thesis와 visual thesis 고정
- concept image와 구현 번역 메모 준비
- 브라우저 기반 디자인/기능 리뷰 1회 이상 수행
- 검증 명령 보강
- task evidence 수집 규칙 고도화

## 검증 방법

- `python3 scripts/harness.py pre-task`
- `python3 scripts/harness.py ci`
- 브라우저로 핵심 플로우와 데스크톱/모바일 첫 화면을 검토한 뒤 evidence 기록

## 2026-07-14 UI foundation 개편

- 선택 방향: `Spatial Studio Board`
- layout thesis: 얇은 command bar 아래 하나의 반응형 작업 표면을 두고, 중요도가 다른 위젯을 같은 8px/12-column 체계 안에서 공간적으로 클러스터링한다.
- visual thesis: 낮은 대비의 코르크 작업면 위에 정밀하게 정렬된 아이보리 종이 위젯과 제한된 기능색을 올려, 따뜻하지만 빠르게 읽히는 개인 스튜디오를 만든다.
- 구현 범위: board-home header, starter layout, widget framing, quick-link visibility, desktop snapping, tablet/mobile reflow, theme and modal surface polish
- 기능 보존: add/move/resize/edit/theme/local persistence
- 자동 브라우저 증거 제한: in-app browser runtime 연결 오류로 실제 viewport screenshot 수집은 보류하고, 컨셉 이미지와 코드/빌드 검증을 먼저 기록한다.
