# Design Brainstorm: Mobile Board Layout

Lazyweb MCP is not installed in this session, so this brainstorm used web research only.

## TL;DR
모바일에서도 데스크톱 보드의 감각을 유지하려면 `완전한 자유 배치 축소판`보다 `보드 요약 줄 + 펼쳐진 핵심 카드 + 작은 유틸 묶음` 구조가 더 강하다. 즉, 폰에서는 캔버스 자체를 줄이는 대신 `보드의 우선순위`를 재배치해야 한다.

## Current State
![Current State](references/current-state.png)
*현재 상태는 작은 링크 인벤토리 토큰이 남고, 큰 카드들이 단일 컬럼으로 늘어서면서 데스크톱의 보드 감각은 약해지고 조작성도 흐려진다.*

## Which Ideas to Prototype

| Idea | Novelty | Feasibility | Verdict |
|------|---------|-------------|---------|
| Sticky summary rail + stacked hero cards | Med | High | Prototype |
| Expanded utility drawer for links/widgets | Med | High | Prototype |
| Home-screen widget grammar on mobile board | High | Med | Prototype |
| Reading dashboard density rhythm | Med | High | Explore |
| Game HUD corner utility clusters | High | Med | Explore |

## The Obvious Approach

보통 이런 개인 보드 앱은 모바일에서 두 가지 중 하나로 간다.

- 데스크톱 자유 배치를 억지로 축소해서 작은 캔버스로 유지
- 전부 세로 리스트로 바꿔서 카드 의미만 남김

둘 다 문제는 있다. 첫 번째는 터치와 가독성이 깨지고, 두 번째는 보드 특유의 공간 기억이 사라진다.

## Cross-Pollination Ideas

### From iPhone Home Screen Widgets: Widgetsmith
*Reference:* [Widgetsmith](https://widgetsmith.app/) [Web]

**The Pattern:** 작은 위젯은 독립 오브젝트지만, 전체 홈 화면은 같은 배경과 리듬으로 하나의 장면처럼 느껴진다.  
**Applied Here:** 모바일 보드는 상단에 `오늘 / 시간 / 날씨 / 빠른 링크 수`를 담은 얇은 요약 줄을 두고, 그 아래는 크기 차이가 있는 카드 2~3개만 먼저 노출한다.  
**Why It's a Zag:** 일반 웹 대시보드보다 iPhone 홈 화면 문법에 가까워서 모바일에서 더 자연스럽다.  
**Sketch:**
```text
┌─────────────────────────────┐
│ 시현의 보드   5월 12일      │
│ [09:14] [24°C] [링크 8]     │
├─────────────────────────────┤
│ Today                       │
│ □ 운동하기                  │
│ □ 프로젝트 기획             │
├─────────────────────────────┤
│ Clock          Weather      │
│ 09:14          24°C         │
├─────────────────────────────┤
│ Links                        │
│ [Mail] [Calendar] [Notion]  │
└─────────────────────────────┘
```

### From Reading Tracker Apps: ReadBrew
*Reference:* [ReadBrew](https://www.readbrew.app/) [Web]

**The Pattern:** 핵심 진행 상태를 먼저 보여주고, 그 아래에 세부 컬렉션을 리듬 있게 배치한다.  
**Applied Here:** 모바일에서는 첫 화면에 `오늘의 메모`와 `현재 시간/날씨`만 크게 두고, 마크다운과 링크 인벤토리는 두 번째 스크롤 리듬으로 내린다.  
**Why It's a Zag:** 생산성 보드보다 `습관 트래커` 같은 읽기 리듬을 가져와서 첫 화면이 덜 무겁고 더 계속 보게 된다.  
**Sketch:**
```text
┌─────────────────────────────┐
│ Today                       │
│ 가장 중요한 체크리스트 3개   │
├─────────────────────────────┤
│ 현재 위치      오후 01:23    │
│ Seoul         24°C          │
├─────────────────────────────┤
│ Markdown                   ↓│
│ 오늘의 기록 미리보기         │
└─────────────────────────────┘
```

### From Game HUD Layouts
*Reference:* [Winamp dashboard widgets coverage](https://www.wired.com/2006/09/winamp-adds-rem/) [Web]

**The Pattern:** 자주 쓰는 작은 유틸리티는 메인 콘텐츠 밖에서 코너 클러스터로 관리한다.  
**Applied Here:** 모바일에서는 `Theme`, `Add`, `Saved`를 각각 흩뿌리지 말고 하단 한 덩어리 유틸 도크로 묶는다. 링크 인벤토리도 작은 토큰이 아니라 하단 확장 패널 방식이 더 맞다.  
**Why It's a Zag:** 일반 카드 리스트보다 HUD 문법을 가져오면 모바일에서 액션과 콘텐츠의 역할 분리가 더 선명해진다.  
**Sketch:**
```text
┌─────────────────────────────┐
│  주요 카드들                │
│  주요 카드들                │
│                             │
├─────────────────────────────┤
│ [Theme]   [Links 8]   [+]   │
└─────────────────────────────┘
```

### From Music Widget Layouts: WidgetPod
*Reference:* [WidgetPod](https://zipoapps.com/widgetpodios/) [Web]

**The Pattern:** 작은 공간에서도 `지금 중요한 한 상태`를 크게 보여주고 나머지는 보조 정보로 물린다.  
**Applied Here:** 모바일 시계와 날씨를 지금처럼 큰 전폭 카드로 둘 때, 둘 다 전체 높이를 많이 차지하기보다 `대표 숫자 하나 + 작은 보조 정보` 구조로 압축한 medium 카드가 더 좋다.  
**Why It's a Zag:** 일반 웹 카드보다 모바일 위젯 앱의 밀도 조절 방식이 더 적절하다.  
**Sketch:**
```text
┌──────────────┬──────────────┐
│ 오후 01:23   │ 24°C         │
│ 현재 위치    │ Seoul        │
└──────────────┴──────────────┘
```

## Wild Cards

### Mini-map Board
현재 보드 전체를 작은 미니맵 썸네일로 상단에 보여주고, 아래에서는 선택된 카드만 크게 편집하는 방식.  
장점은 공간 기억 유지, 단점은 구현비와 학습 비용이 높다.

### Horizontal Board Strips
메모 / 링크 / 유틸 / 기록을 세로 카드 대신 가로 스트립으로 나누는 방식.  
새롭지만 지금 제품의 `종이 카드` 메타포와는 조금 멀어진다.

## Recommendation

이번 구현에서는 아래 조합이 가장 현실적이다.

1. 모바일 전환 breakpoint를 더 좁혀 태블릿은 데스크톱 보드 감각 유지
2. 스마트폰 폭에서는 링크 인벤토리를 항상 펼친 카드로 노출
3. 시계와 날씨를 전폭 대형 카드 대신 medium 밀도의 상단 한 줄 조합으로 축소 검토
4. 하단 유틸 도크에 `Theme / Saved / Add`를 묶어 HUD처럼 정리
