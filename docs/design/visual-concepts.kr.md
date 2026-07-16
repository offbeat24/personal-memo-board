# 비주얼 컨셉

## 목적

- 선택한 레이아웃 위에 typography, surface, color, material, motion을 하나의 구현 가능한 시각 논리로 묶는다.

## 사용 방법

- 두 컨셉 이미지를 비교하고 선택안의 데스크톱/모바일 번역 규칙을 실제 CSS와 browser review에 적용한다.

## 비주얼 컨셉 A: Refined Spatial Studio

- 연결 레이아웃: Spatial Studio Board
- typography: Pretendard/Inter의 선명한 산세리프 위계. 화면 제목은 22-28px, 위젯 본문은 14-16px로 제한한다.
- 색: ivory paper와 charcoal을 기본으로 tomato red, sage, cobalt, mustard를 기능별 소량 사용한다.
- surface: 코르크 입자는 낮은 대비로 줄이고 종이는 얇은 border와 짧은 그림자로 분리한다.
- material cue: 핀과 테이프는 주요 메모나 앵커 위젯에만 제한한다.
- motion: pickup, placement, panel open에만 140-220ms 전환을 사용한다.
- anti-generic: 페이지 hero, gradient, glass panel, pill tag 묶음을 사용하지 않는다.

## 비주얼 컨셉 B: Clean Daily Desk

- 연결 레이아웃: Daily Desk Rail
- typography: 더 조밀한 editorial sans와 수치 중심 hierarchy를 쓴다.
- 색: warm white/cool gray를 넓게 쓰고 red와 forest green으로 상태를 구분한다.
- surface: 거의 평평한 matte paper와 1px border로 카드 경계를 만든다.
- material cue: 테이프와 격자 종이를 소수 위젯에만 사용한다.
- motion: navigation state와 timer/status 피드백 중심으로 제한한다.
- anti-generic: 레일은 명확하지만 enterprise navigation chrome으로 과장하지 않는다.

## 선택 컨셉

- 선택: A `Refined Spatial Studio`
- 선택 이유: tactile identity와 공간 기억을 살리면서도 기존 코르크 질감의 시각 소음을 줄이고, 다색 기능 accent로 갈색 일변도를 피할 수 있다.
- B를 버린 이유: 정돈감은 강하지만 이 제품의 보드 소유감보다 데스크 앱의 구조가 먼저 보인다.

## 비주얼 테제

> 낮은 대비의 코르크 작업면 위에 정밀하게 정렬된 아이보리 종이 위젯과 제한된 기능색을 올려, 따뜻하지만 빠르게 읽히는 개인 스튜디오를 만든다.

## 컨셉 이미지 계획

- 방향 A desktop: `artifacts/evidence/BOOTSTRAP-001/2026-07-14-concept-spatial-studio.png`
- 방향 B desktop: `artifacts/evidence/BOOTSTRAP-001/2026-07-14-concept-daily-desk-rail.png`
- 선택안 mobile: `artifacts/evidence/BOOTSTRAP-001/2026-07-14-concept-spatial-studio-mobile.png`
- 생성 방식: built-in image generation, `ui-mockup` taxonomy
- 프롬프트 요약: 실제 보드 앱 화면, 8px spacing, 다양한 위젯 비율, refined cork/paper, no hero/no gradient/no generic SaaS grid

## 구현 번역 노트

- 상단은 소개 card가 아니라 64-72px command bar다.
- 기본 위젯의 좌표와 크기는 12-column 리듬에 맞추고, 보드 빈 공간은 새 위젯을 위한 실제 작업 공간으로 남긴다.
- 위젯 공통 radius는 8-12px, shadow는 짧고 선명하게, border는 따뜻한 회색 1px로 통일한다.
- 모바일에서 제목/메모/링크를 먼저 읽게 하고, 설정 컨트롤은 아이콘 단위로 축약한다.
- 주요 시각 앵커는 오늘 메모와 시간/날씨다. 헤더 소개문이나 장식 질감이 이를 앞서지 않는다.

## anti-generic 메모

- 텍스트로 디자인 방향을 설명하는 badge를 화면에 노출하지 않는다.
- 모든 위젯을 같은 카드 크기와 같은 색으로 만들지 않는다.
- 한 색조의 갈색 UI로 후퇴하지 않고 red, green, blue를 기능적으로 분산한다.
- 장식보다 정렬, 간격, 글자 크기, 터치 타깃으로 완성도를 만든다.
