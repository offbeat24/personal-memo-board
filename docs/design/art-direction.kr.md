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

## DESIGN.md 레퍼런스 후보

- `oh-my-design heptabase`: spatial knowledge boards, card clustering, calm personal organization이 user-owned memo board와 맞는다. board spatiality, card grouping, gentle hierarchy에 사용한다.
- `oh-my-design notion`: editorial spacing과 lightweight content blocks가 markdown cards와 daily notes에 맞는다. typography rhythm, readable blocks, calm copy에 사용한다.
- `getdesign.md Airbnb`: warm lifestyle surfaces와 approachable personal utility가 익숙한 홈페이지 감각에 맞는다. warmth, softer surfaces, friendly onboarding voice에 사용한다.
- `getdesign.md Notion`: content-first hierarchy와 modular blocks가 notes, links, markdown, clock, weather 위젯에 맞는다. modular component hierarchy와 typography clarity에 사용한다.

## 선택한 DESIGN.md 레퍼런스

- primary: `oh-my-design heptabase`
- secondary: `getdesign.md Airbnb`
- rationale: Heptabase-like spatial ownership과 Airbnb-like warmth를 결합해 보드가 corporate dashboard가 아니라 개인적이고 유용한 홈페이지로 읽히게 한다.
- layout: spatial canvas hierarchy, clustered widgets, visible room for user arrangement.
- visual: cork, paper, pin, shadow, warm lifestyle surfaces, sharp text contrast.
- voice: calm personal homepage language that explains sync and customization without enterprise productivity jargon.

## 1차 테마 팩

- refined cork: 기본 메타포를 가장 직접적으로 보여주는 웜 코르크 보드
- clean desk: 종이와 책상 재질을 정리해 읽기 밀도를 높이는 데스크 모드
- minimal focus: 채도를 낮춰 메모와 일정 읽기에 집중하는 조용한 모드
- modular canvas: 조금 더 전시형으로 보드를 정돈하는 소프트 캔버스 모드
- sunrise paper: 하루 시작용으로 살구빛과 장밋빛 종이층을 쓰는 모드
- harbor glass: 링크와 정보 위젯 구조를 또렷하게 보여주는 회청색 유리 모드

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
- exception_rule: Use another font only when the theme clearly needs it, and document the reason in art direction.

## 타이포그래피 정책

- 기본 구현 폰트는 국문 Pretendard, 영문 Inter로 고정한다.
- 브랜드나 콘텐츠 테마상 다른 글꼴이 더 적합한 경우에만 예외를 허용한다.
- 예외를 적용하면 이 문서에 이유, 적용 범위, 대체 폰트를 함께 기록한다.

## 레이아웃 캐릭터

- 첫 화면은 사용자의 개인 보드라는 감각을 먼저 만들고, 그 다음에 utility가 자연스럽게 따라오게 한다.
- sign-in과 board-home 모두 하나의 primary action이 화면의 주도권을 가져야 한다.
- 개인적이고 따뜻한 인상을 살리되, 위젯을 촘촘한 비즈니스형 대시보드처럼 쌓아 올리지 않는다.

## 표면 전략

- 큰 보드 표면과 종이성 surface가 전체 장면을 만들고, 작은 card 반복은 보조 역할에 머문다.
- memo, markdown, link, weather 카드가 각각 다른 재질감을 가질 수 있어도, 읽기 대비는 하나의 체계로 통일한다.

## 비주얼 초안 생성 절차

- 웹 디자인 구현 전에 Codex가 이미지 기반 비주얼 초안을 먼저 만든다.
- 초안은 첫 화면, 핵심 상태, 모바일 대응 중 작업 범위에 필요한 장면을 포함한다.
- 생성 프롬프트와 산출 이미지 경로를 `artifacts/evidence/<task-id>/`에 기록한다.
- 구현 중 필요한 경우 생성 이미지를 배경, 일러스트, 텍스처 같은 실제 자산으로 활용한다.

## 이미지와 일러스트 방향

- direction: subtle paper, pin, cork, tape, and desk-material cues rather than heavy illustration
- illustration: minimal decorative accents only
- texture_rule: textures should enrich the surface but never lower text contrast

## 이미지 처리 전략

- 이미지나 텍스처는 tactile 분위기를 강화하되, 정보 계층을 대신하지 않는다.
- board-home의 시선 유도는 질감보다 layout thesis와 widget hierarchy가 맡아야 한다.

## 섹션 리듬

- sign-in은 짧고 설득력 있게, board-home은 여유롭고 자기 소유감 있게 시작한다.
- 첫 화면 이후에만 위젯 밀도와 설명 밀도를 올리고, first view는 숨 쉴 공간을 남긴다.

## 대비 전략

- contrast는 CTA, 중요한 메모, 현재 시간/날씨처럼 glanceable 정보에 우선 배정한다.
- 모든 widget을 동일 강도로 띄우지 않고, primary와 supporting surface의 단계 차를 분명히 둔다.

## 반복할 시그니처 모티프

- pinned paper, soft shadow, tape-like edge, cork or desk texture 같은 tactile 모티프를 제한적으로 반복한다.
- 모티프는 장식 자체보다 “내 보드”라는 기억성을 만드는 데 써야 한다.

## 기본값으로 굳어지면 안 되는 패턴

- generic SaaS dashboard chrome
- 의미 없는 3열 feature card grid
- noisy widget overload with tiny cards
- dark glossy productivity UI that tactile metaphor를 지워버리는 상태
