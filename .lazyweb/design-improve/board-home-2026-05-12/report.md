# Design Improvement: Board Home

## TL;DR
가장 큰 개선 포인트는 `코르크판 위에 카드가 흩어져 있는 데모`에서 `상태와 분위기를 먼저 보여주는 개인용 시작 보드`로 무게중심을 옮기는 것이다. 이번 방향은 헤더를 분위기판으로 강화하고, 테마 선택을 텍스트 버튼에서 갤러리형 프리셋으로 바꾸고, 각 위젯 표면을 역할별로 다르게 느껴지게 만드는 데 집중한다.

## Current State
![Current Design](references/current-desktop.png)

현재 보드는 코르크 질감과 카드 배치는 이미 제품 방향과 맞지만, 다음 문제가 남아 있었다.

- 테마 전환이 단순 라벨 선택이라 시각적 차이를 상상해야 했다.
- 위젯이 모두 비슷한 종이 카드처럼 보여서 메모, 링크, 시계, 날씨의 역할 차이가 약했다.
- 첫 화면 상단이 인사말과 버튼만 남아 있어 `오늘 무엇을 보면 되는지`를 바로 전달하지 못했다.

## Improvement Ideas

### 1. 분위기판을 먼저 보여주는 헤더로 바꾸기 ⭐
상단을 단순 제목 행에서 `현재 테마 성격 + 저장 상태 + 주요 위젯 요약`을 담는 분위기판으로 바꾼다. 개인 홈페이지는 대시보드보다 더 감정적이어야 하고, 첫 시선에서 오늘의 맥락을 줘야 한다.

**Inspired by:**

- [Milanote](https://milanote.com/) [Web]
  자유 배치 보드 위에서도 상단 메시지와 보드 컨텍스트를 분리해 보여준다.
- [Notion dashboard guide](https://www.notion.com/help/guides/turn-a-page-into-a-dashboard-with-notion) [Web]
  카드형 요약 정보가 페이지 시작점에서 현재 상태를 압축해 준다.

**Why this works:** 보드 자체는 자유로워도, 시작점은 안내 역할을 해야 한다. 헤더에 테마 설명, 저장 상태, 시계/날씨/메모 요약을 넣으면 첫 인지 부하가 줄고 제품이 `내 홈`처럼 느껴진다.

**Sketch:**
```text
┌────────────────────────────────────────────────────────────┐
│ 시현의 보드            5월 12일 화요일         [Theme]     │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ Quiet planning                                         │ │
│ │ 메모 5개 | 현재 위치 09:14 | Seoul 24°C | Saved locally │ │
│ │ [운동하기] [프로젝트 기획]                              │ │
│ └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

### 2. 테마 선택기를 텍스트 버튼에서 갤러리형 프리셋으로 바꾸기
테마는 이름만 고르는 것이 아니라 `재질, 빛, 감정`을 함께 고르는 행위여야 한다. 테마 패널 안에서 바로 미리보기를 느낄 수 있게 스와치 3개와 설명을 가진 카드 목록으로 바꾼다.

**Inspired by:**

- [TabNook](https://www.tabnook.com/) [Web]
  새 탭 제품에서 테마 자체를 제품 경험의 핵심 가치로 전면에 둔다.
- [PanelFlow](https://www.panelflow.io/) [Web]
  대시보드 위젯 구성보다 `workspace mood`를 먼저 설계하게 하는 접근이 강하다.

**Why this works:** 사용자는 `Refined cork` 같은 라벨보다 `Sunrise paper`, `Harbor glass` 같은 무드와 색감을 먼저 이해한다. 프리셋 카드형 선택은 새 테마 추가에도 확장성이 높다.

**Sketch:**
```text
┌──────────────────────── Theme ────────────────────────┐
│ ┌────────────┐ ┌────────────┐                         │
│ │■■■         │ │■■■         │                         │
│ │Warm default│ │Editorial   │                         │
│ │Refined cork│ │Clean desk  │                         │
│ └────────────┘ └────────────┘                         │
│ ┌────────────┐ ┌────────────┐                         │
│ │■■■         │ │■■■         │                         │
│ │Day-start   │ │Calm utility│                         │
│ │Sunrise     │ │Harbor glass│                         │
│ └────────────┘ └────────────┘                         │
└───────────────────────────────────────────────────────┘
```

### 3. 위젯마다 다른 표면과 정보 밀도를 주기
모든 위젯이 같은 카드로 보이면 보드는 금방 플랫해진다. 메모는 줄 노트처럼, 마크다운은 저널 카드처럼, 시계는 계기판처럼, 날씨는 예보 태그가 있는 정보 카드처럼 분화한다.

**Inspired by:**

- [Milanote](https://milanote.com/) [Web]
  보드 안에서도 노트, 이미지, 컬럼이 각각 다른 재질과 계층으로 느껴진다.
- [Notion dashboard guide](https://www.notion.com/help/guides/turn-a-page-into-a-dashboard-with-notion) [Web]
  카드 간 역할 차이를 시각적으로 드러내 정보 스캔 속도를 높인다.

**Why this works:** 개인 보드는 기능보다 `금방 읽히는 감각`이 중요하다. 카드 표면만 바꿔도 위젯의 역할과 우선순위가 빨라진다.

**Sketch:**
```text
┌─────────────┐   ┌──────────────┐   ┌──────────────┐
│ Today       │   │ Clock        │   │ Weather      │
│ ─────────── │   │   ○ analog   │   │ Seoul 24°C   │
│ □ 운동하기  │   │  09:14       │   │ [H25] [L16]  │
│ □ 독서 30분 │   │  현재 시간    │   │ 산책하기 좋은 날 │
└─────────────┘   └──────────────┘   └──────────────┘
```

### 4. 링크 묶음 위젯을 아이콘만 있는 클립에서 작은 도구함으로 키우기
링크 인벤토리는 현재 너무 축약돼서 존재 의미를 설명하지 못한다. 카드 안에서 제목과 개수, 성격을 같이 보여주는 작은 도구함처럼 표현해야 한다.

**Inspired by:**

- [Milanote](https://milanote.com/) [Web]
  작은 보드 아이템도 이름과 역할을 같이 보여줘서 구조를 이해하기 쉽다.

**Why this works:** 링크 묶음은 단순 `+` 버튼보다 더 자주 쓰이는 핵심 위젯이다. 이름과 설명을 노출하면 드래그/꺼내기 개념을 더 빨리 학습시킬 수 있다.

**Sketch:**
```text
┌──────────────┐
│   [clip 8]   │
│   Links      │
│  8개의 바로가기│
└──────────────┘
```

## What's Working

- 코르크/종이 메타포 자체는 제품 스펙과 잘 맞는다.
- 위젯 이동, 리사이즈, 인벤토리 드래그 같은 상호작용 범위는 이미 충분히 풍부하다.
- 모바일에서 단일 컬럼으로 무너뜨리는 전략은 안전하다.
- 저장 상태를 가볍게 보여주는 배지는 개인용 보드의 신뢰감에 도움이 된다.

## All References

- Current board desktop: `references/current-desktop.png`
- Current board mobile: `references/current-mobile.png`
- Milanote official home: [https://milanote.com/](https://milanote.com/) [Web]
- Notion dashboard guide: [https://www.notion.com/help/guides/turn-a-page-into-a-dashboard-with-notion](https://www.notion.com/help/guides/turn-a-page-into-a-dashboard-with-notion) [Web]
- TabNook product page: [https://www.tabnook.com/](https://www.tabnook.com/) [Web]
- PanelFlow product page: [https://www.panelflow.io/](https://www.panelflow.io/) [Web]

외부 레퍼런스 이미지는 현재 세션의 네트워크 제한 때문에 로컬 다운로드하지 못했고, 대신 공식 페이지 링크를 남겼다.
