# Design Improvement: Clock and Weather Balance

## TL;DR
가장 큰 문제는 시계와 날씨 카드가 카드 자체 폭이 아니라 화면 폭 기준으로만 반응한다는 점입니다. 카드 폭 기준으로 내부 레이아웃이 다시 짜이게 바꾸면, 중간 폭에서도 시계는 아날로그와 디지털 사이 간격이 안정되고, 날씨는 위치/상태/온도 우선순위가 자연스럽게 유지됩니다.

## Current State
![Current Design](references/current.png)
*보드 내 시계와 날씨 카드가 서로 다른 폭에서 열릴 때, 시계는 아날로그/디지털 간격이 급격히 좁아지고 날씨는 위치/온도가 세로로 밀리기 쉬운 상태*

## Improvement Ideas

### 1. Clock should switch by card width, not viewport ⭐
시계 카드는 기본을 `2열`로 두고, 카드 자체 폭이 충분할 때만 `아날로그 + 디지털`을 나란히 보여주고, 카드가 좁아질 때만 중앙 정렬 단일 열로 내려가게 바꾸는 편이 안정적입니다.

**Inspired by:**
- ArcGIS Dashboards layout guidance — dashboard elements should adapt inside row/column layouts rather than assuming one global screen width [Web]
- Emarsys widget guidelines — widget content should remain understandable on its own, independent of surrounding layout [Web]

**Why this works:** 카드가 대시보드 안에서 줄고 늘어나는 구조이기 때문에, viewport 기준보다 container 기준 전환이 더 일관됩니다. 시계판은 고정 비중을 갖고, 디지털 블록은 남는 공간을 먹도록 두는 편이 늘 균형이 맞습니다.

**Sketch:**
```text
wide card
┌──────────────────────────────┐
│   (analog)     current zone  │
│               03:54          │
│               Tue, May 12    │
└──────────────────────────────┘

narrow card
┌──────────────────────────────┐
│          (analog)            │
│         current zone         │
│           03:54              │
│         Tue, May 12          │
└──────────────────────────────┘
```

### 2. Weather should keep the temperature as a side anchor until the card is truly narrow
날씨 카드는 `아이콘 + 위치/상태 + 온도`의 3점 구성을 기본으로 유지하고, 정말 좁아졌을 때만 온도를 아래 줄로 내리는 편이 낫습니다.

**Inspired by:**
- Dashboard design guidance from DataCamp and Datapad — 핵심 수치는 시선이 먼저 닿는 지점에 고정되어야 하고, 반응형에서는 우선순위가 낮은 텍스트부터 재배치해야 함 [Web]
- Omnially weather widget docs — icon, description, temperature가 핵심 정보 축이라는 점 [Web]

**Why this works:** 지금 카드에서는 온도가 가장 중요한 읽기 단위인데 너무 빨리 줄바꿈되면서 위치/설명과 한 덩어리처럼 보여집니다. 온도를 오른쪽 앵커로 유지하면 카드가 더 또렷해집니다.

**Sketch:**
```text
wide card
┌──────────────────────────────┐
│ ☀ cloud   SEOUL      24°C    │
│          구름 조금            │
│ [H 25°] [L 16°]              │
│ 가벼운 산책하기 좋은 날      │
└──────────────────────────────┘

narrow card
┌──────────────────────────────┐
│ ☀ cloud   SEOUL              │
│          구름 조금           │
│ 24°C                         │
│ [H 25°] [L 16°]              │
└──────────────────────────────┘
```

### 3. Remove viewport-only overrides that fight the widget’s own structure
모바일 스택 구간에서 날씨 카드에 걸린 viewport 전용 덮어쓰기 규칙은 가장 좁은 구간으로만 미루고, 기본 균형은 카드 자체 규칙이 잡도록 두는 편이 좋습니다.

**Inspired by:**
- ArcGIS Dashboards desktop/mobile split guidance — 전체 레이아웃 전환과 요소 내부 구조 전환은 따로 관리해야 함 [Web]

**Why this works:** 전체 보드가 스택으로 바뀌더라도 각 카드 폭은 여전히 제각각일 수 있습니다. 그러므로 “스택이면 무조건 세로”보다 “스택이면서 카드도 충분히 좁을 때만 세로”가 더 자연스럽습니다.

## What's Working
- 시계와 날씨 모두 카드 표면 자체는 충분히 가볍고 정보 밀도가 과하지 않습니다.
- 시계의 시계판 그래픽과 날씨 아이콘은 시각적 진입점 역할을 잘 합니다.
- 모바일 스택 레이아웃에서 카드 순서는 이미 읽기 흐름 기준으로 정리되어 있습니다.

## All References
- ArcGIS Dashboards layout guidance [Web]
- Emarsys widget guidelines [Web]
- DataCamp dashboard design tutorial [Web]
- Datapad dashboard best practices [Web]
- Omnially weather widget configuration [Web]

## Sources
- https://doc.arcgis.com/en/dashboards/latest/get-started/dashboard-layout.htm
- https://designsystem.emarsys.net/components/layout/widget/guidelines
- https://www.datacamp.com/tutorial/dashboard-design-tutorial
- https://datapad.io/docs/guides/dashboard-best-practices
- https://www.omnially.com/knowledge/weather-widget-configuration-layouts
