# 아트 디렉션

## 디자인 목표

- 톤: personal, tactile, warm, and quietly useful
- 비주얼 방향: cork board inspired homepage with pinned notes, paper textures, subtle shadows, and optional cleaner themes for users who want a less literal interpretation
- 키워드:
- tactile
- personal
- flexible
- warm
- organized
- calm
- readable

## 참고 레퍼런스

- physical cork board with pinned sticky notes
- fridge memo board used as a daily household dashboard
- editorial desktop surfaces with gentle material contrast
- stationery desk setups where paper and tools feel arranged rather than cluttered

## 피해야 할 패턴

- generic SaaS dashboard chrome
- noisy widget overload with tiny cards
- overly playful scrapbook clutter that hurts usability
- dark glossy productivity UI that fights the tactile metaphor

## 컬러 토큰

- primary: #6B4F2A
- accent: #C95F3B
- background: #E8D6B5
- surface: #FFF8ED
- text: #2B2219
- support_green: #7B9B6A
- paper_yellow: #F6E7A7

## 타이포그래피 방향

- headings: Inter or Pretendard semibold by language
- body: Inter or Pretendard regular by language
- density: comfortable with strong readability over novelty
- usage_rule: decorative type should only accent the experience and never reduce scan speed

- korean: Pretendard
- english: Inter
- exception_rule: 테마상 다른 글꼴이 필요할 때만 예외를 허용하고 이유를 기록한다.
## 타이포그래피 정책

- 기본 구현 폰트는 국문 Pretendard, 영문 Inter로 고정한다.
- 브랜드나 콘텐츠 테마상 다른 글꼴이 더 적합한 경우에만 예외를 허용한다.
- 예외를 적용하면 이 문서에 이유, 적용 범위, 대체 폰트를 함께 기록한다.

## 비주얼 초안 생성 절차

- 웹 디자인 구현 전에 Codex가 이미지 기반 비주얼 초안을 먼저 만든다.
- 초안은 첫 화면, 핵심 상태, 모바일 대응 중 작업 범위에 필요한 장면을 포함한다.
- 생성 프롬프트와 산출 이미지 경로를 `artifacts/evidence/<task-id>/`에 기록한다.
- 구현 중 필요한 경우 생성 이미지를 배경, 일러스트, 텍스처 같은 실제 자산으로 활용한다.

## 이미지와 일러스트 방향

- direction: subtle paper, pin, cork, tape, and desk-material cues rather than heavy illustration
- illustration: minimal decorative accents only
- texture_rule: textures should enrich the surface but never lower text contrast
- generated_texture_rule: 보드 배경은 CSS 패턴보다 실제 재질에 가까운 생성 이미지 텍스처를 우선 사용하되, 위젯 가독성을 해치지 않도록 대비를 낮춘 오버레이와 함께 적용한다.
- theme_textures: refined cork board, clean desk surface, minimal focus surface, modular canvas surface
- full_surface_rule: 생성 이미지 텍스처는 보드 내부에만 갇히지 않고 페이지 전체 표면으로 확장해, 단색 페이지 배경과 분리된 액자형 보드처럼 보이지 않게 한다.
