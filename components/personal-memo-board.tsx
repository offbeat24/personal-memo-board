"use client";

import {
  startTransition,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { DayPicker } from "@daypicker/react";
import { ko } from "@daypicker/react/locale/ko";
import ReactClock from "react-clock";
import { MiniMarkdown } from "./mini-markdown";
import styles from "./personal-memo-board.module.css";

type ThemeMode = "cork" | "desk" | "focus" | "canvas" | "sunrise" | "harbor";

type ActiveWidgetType = "note" | "link" | "linkGroup" | "markdown" | "clock" | "weather";
type StoredWidgetType = ActiveWidgetType | "links";

type BaseWidget<TType extends StoredWidgetType = ActiveWidgetType> = {
  id: string;
  type: TType;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type NoteWidget = BaseWidget<"note"> & {
  type: "note";
  body: string;
  noteTone: "paper" | "cream" | "sage";
};

type LinkItem = {
  id: string;
  label: string;
  url: string;
  mark: string;
  tone: "mail" | "calendar" | "notion" | "youtube" | "drive" | "github" | "blog" | "photos";
};

type LinkWidget = BaseWidget<"link"> &
  LinkItem & {
    type: "link";
  };

type LinkGroupWidget = BaseWidget<"linkGroup"> & {
  type: "linkGroup";
  links: LinkItem[];
  inventoryWidth?: number;
  inventoryHeight?: number;
};

type LegacyLinksWidget = BaseWidget<"links"> & {
  type: "links";
  links: LinkItem[];
  isCollapsed?: boolean;
  view?: "grid" | "list" | "compact";
};

type MarkdownWidget = BaseWidget<"markdown"> & {
  type: "markdown";
  source: string;
};

type ClockWidget = BaseWidget<"clock"> & {
  type: "clock";
  timezoneLabel: string;
  timezone?: string;
  caption: string;
  view?: "analog" | "digital" | "compact";
};

type WeatherWidget = BaseWidget<"weather"> & {
  type: "weather";
  location: string;
  condition: string;
  temperature: string;
  high: string;
  low: string;
  note: string;
  view?: "summary" | "detail" | "compact";
};

type Widget = NoteWidget | LinkWidget | LinkGroupWidget | MarkdownWidget | ClockWidget | WeatherWidget;
type StoredWidget = Widget | LegacyLinksWidget;

type StoredState = {
  theme: ThemeMode;
  widgets: StoredWidget[];
  stackedLayout?: Partial<StackedLayoutState>;
  stackedGrid?: StackedGridState;
  todoChecks?: Record<string, boolean>;
  todoListsByDate?: Record<string, Record<string, string[]>>;
  selectedTodoDate?: string;
};

type InteractionState = {
  widgetId: string;
  mode: "move" | "resize" | "inventoryResize";
  startPointerX: number;
  startPointerY: number;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
};

type PlacementPoint = {
  x: number;
  y: number;
};

type PopoverPlacement = {
  left: number;
  top: number;
};

type InventoryDragState = {
  groupId: string;
  link: LinkItem;
  pointerX: number;
  pointerY: number;
};

type IconName =
  | "theme"
  | "add"
  | "note"
  | "links"
  | "link"
  | "mail"
  | "calendar"
  | "music"
  | "markdown"
  | "clock"
  | "weather"
  | "open"
  | "palette"
  | "check"
  | "trash"
  | "sliders"
  | "edit"
  | "layout"
  | "settings"
  | "collapse"
  | "clip";

type StackedViewportMode = "phone" | "tablet";
type StackedLayoutDensity = "full" | "paired";

type StackedViewportLayout = {
  order: string[];
  densityById: Record<string, StackedLayoutDensity>;
};

type StackedLayoutState = Record<StackedViewportMode, StackedViewportLayout>;

type StackedBlock =
  | {
      type: "full";
      widget: Widget;
    }
  | {
      type: "paired";
      widgets: Widget[];
    };

type GridSpanValue = 1 | 2 | 3;

type StackedGridPlacement = {
  colStart: number;
  rowStart: number;
  colSpan: GridSpanValue;
  rowSpan: GridSpanValue;
};

type StackedGridState = {
  version: 1;
  placements: Record<string, StackedGridPlacement>;
};

type StackedVariantSize = "compact" | "medium" | "large";
type StackedVariantShape = "square" | "wide" | "tall";
type StackedContentTier = "glance" | "mini" | "summary" | "detail";
type ClockLayoutMode = "analog" | "analogOnly" | "digital" | "compact";

const STORAGE_KEY = "personal-memo-board/v13";
const BOARD_BASE_WIDTH = 1360;
const BOARD_STACK_BREAKPOINT = 760;
const BOARD_PHONE_BREAKPOINT = 560;
const BOARD_TOP_SAFE_ZONE = 92;
const LINK_ICON_WIDTH = 82;
const LINK_ICON_HEIGHT = 86;
const STACKED_GRID_COLUMNS = 3;
const STACKED_ROW_SIZE = 116;
const STACKED_GAP_SIZE = 12;

const STACKED_SPAN_PRESETS: Array<{ label: string; colSpan: GridSpanValue; rowSpan: GridSpanValue }> = [
  { label: "1x1", colSpan: 1, rowSpan: 1 },
  { label: "1x2", colSpan: 1, rowSpan: 2 },
  { label: "2x1", colSpan: 2, rowSpan: 1 },
  { label: "2x2", colSpan: 2, rowSpan: 2 },
  { label: "3x1", colSpan: 3, rowSpan: 1 },
  { label: "3x2", colSpan: 3, rowSpan: 2 },
];

const themeOptions: Array<{
  mode: ThemeMode;
  label: string;
  eyebrow: string;
  description: string;
  swatches: [string, string, string];
}> = [
  {
    mode: "cork",
    label: "Refined cork",
    eyebrow: "Warm default",
    description: "핀과 종이의 감각을 유지하면서 여백을 정리한 홈 베이스",
    swatches: ["#855424", "#f6dfa7", "#fff8ed"],
  },
  {
    mode: "desk",
    label: "Clean desk",
    eyebrow: "Editorial surface",
    description: "밝은 데스크 재질과 서늘한 보조색으로 작업면을 또렷하게 유지",
    swatches: ["#4d6873", "#f7f2e9", "#ffffff"],
  },
  {
    mode: "focus",
    label: "Minimal focus",
    eyebrow: "Quiet planning",
    description: "산뜻한 녹색 계열과 낮은 대비로 메모와 일정 읽기에 집중",
    swatches: ["#4d7664", "#dfe9dc", "#fbfff9"],
  },
  {
    mode: "canvas",
    label: "Modular canvas",
    eyebrow: "Soft gallery",
    description: "카드를 조금 더 정제된 캔버스 위에 올리는 스튜디오 보드",
    swatches: ["#73526d", "#ece7ef", "#fffefa"],
  },
  {
    mode: "sunrise",
    label: "Sunrise paper",
    eyebrow: "Day-start mood",
    description: "살구빛과 장밋빛 종이 층으로 아침용 스타트 보드를 강조",
    swatches: ["#cb6f58", "#ffe1cf", "#fff8f1"],
  },
  {
    mode: "harbor",
    label: "Harbor glass",
    eyebrow: "Calm utility",
    description: "해안빛 회청색과 유리 레이어로 링크와 정보 위젯의 구조를 강화",
    swatches: ["#3d6672", "#d8e7e8", "#f7fbfb"],
  },
];

const themeLabels = Object.fromEntries(themeOptions.map((option) => [option.mode, option.label])) as Record<ThemeMode, string>;
const themeModes = themeOptions.map((option) => option.mode);

const addableWidgetTypes: Array<{ type: Widget["type"]; label: string; tooltip: string }> = [
  { type: "note", label: "Add note", tooltip: "짧은 메모를 붙이는 위젯" },
  { type: "linkGroup", label: "Add link inventory", tooltip: "링크를 담아두고 꺼내는 클립 인벤토리" },
  { type: "markdown", label: "Add markdown", tooltip: "마크다운 글을 편집하고 미리보는 카드" },
  { type: "clock", label: "Add clock", tooltip: "현재 시간을 크게 보여주는 시계" },
  { type: "weather", label: "Add weather", tooltip: "날씨와 기온을 한눈에 보는 카드" },
];

const widgetTypeIcons: Record<Widget["type"], IconName> = {
  note: "note",
  link: "link",
  linkGroup: "clip",
  markdown: "markdown",
  clock: "clock",
  weather: "weather",
};

const dashboardOwnerName = "시현";

const clockZones = [
  { label: "현재 위치", value: "local" },
  { label: "Seoul", value: "Asia/Seoul" },
  { label: "Tokyo", value: "Asia/Tokyo" },
  { label: "New York", value: "America/New_York" },
  { label: "London", value: "Europe/London" },
  { label: "UTC", value: "UTC" },
];

const weatherProfiles = [
  {
    location: "Seoul",
    condition: "구름 조금",
    temperature: "24°C",
    high: "25°",
    low: "16°",
    note: "가벼운 산책하기 좋은 날",
  },
  {
    location: "Tokyo",
    condition: "맑음",
    temperature: "23°C",
    high: "26°",
    low: "18°",
    note: "습도는 낮고 오후 햇살이 강해요",
  },
  {
    location: "New York",
    condition: "비 예보",
    temperature: "16°C",
    high: "19°",
    low: "11°",
    note: "작은 우산을 챙기면 좋아요",
  },
  {
    location: "London",
    condition: "흐림",
    temperature: "13°C",
    high: "15°",
    low: "9°",
    note: "바람이 차서 겉옷이 필요해요",
  },
  {
    location: "Sydney",
    condition: "쾌청",
    temperature: "21°C",
    high: "24°",
    low: "17°",
    note: "저녁까지 온화한 날씨",
  },
];

const starterLinks: LinkItem[] = [
  { id: "mail", label: "Mail", url: "https://mail.google.com", mark: "M", tone: "mail" },
  { id: "calendar", label: "Calendar", url: "https://calendar.google.com", mark: "31", tone: "calendar" },
  { id: "notion", label: "Notion", url: "https://notion.so", mark: "N", tone: "notion" },
  { id: "youtube", label: "YouTube", url: "https://youtube.com", mark: "▶", tone: "youtube" },
  { id: "drive", label: "Drive", url: "https://drive.google.com", mark: "△", tone: "drive" },
  { id: "github", label: "GitHub", url: "https://github.com", mark: "GH", tone: "github" },
  { id: "blog", label: "Blog", url: "https://example.com", mark: "B", tone: "blog" },
  { id: "photos", label: "Photos", url: "https://photos.google.com", mark: "✦", tone: "photos" },
];

const initialWidgets: Widget[] = [
  {
    id: "note-welcome",
    type: "note",
    title: "Today",
    body: "운동하기\n프로젝트 기획\n독서 30분\n저녁 약속",
    noteTone: "paper",
    x: 64,
    y: BOARD_TOP_SAFE_ZONE + 12,
    width: 260,
    height: 244,
  },
  {
    id: "link-stack",
    type: "linkGroup",
    title: "Links",
    links: starterLinks,
    x: 360,
    y: BOARD_TOP_SAFE_ZONE + 4,
    width: LINK_ICON_WIDTH,
    height: LINK_ICON_HEIGHT,
    inventoryWidth: 360,
    inventoryHeight: 280,
  },
  {
    id: "clock-main",
    type: "clock",
    title: "Clock",
    timezoneLabel: "현재 위치",
    timezone: "local",
    caption: "현재 시간",
    view: "analog",
    x: 842,
    y: BOARD_TOP_SAFE_ZONE + 4,
    width: 252,
    height: 244,
  },
  {
    id: "weather-main",
    type: "weather",
    title: "Weather",
    location: "Seoul",
    condition: "구름 조금",
    temperature: "24°C",
    high: "25°",
    low: "16°",
    note: "가벼운 산책하기 좋은 날",
    view: "summary",
    x: 264,
    y: 384,
    width: 292,
    height: 214,
  },
  {
    id: "markdown-board",
    type: "markdown",
    title: "Markdown",
    source: "## 오늘의 기록\n\n- 아이디어 정리\n- 디자인 레퍼런스 조사\n- 사용자 흐름 점검",
    x: 590,
    y: 360,
    width: 390,
    height: 238,
  },
];

function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getMinimumSize(widget: Widget) {
  if (widget.type === "link" || widget.type === "linkGroup") {
    return { width: LINK_ICON_WIDTH, height: LINK_ICON_HEIGHT };
  }

  return getOptimalSize(widget);
}

function createEmptyStackedViewportLayout(): StackedViewportLayout {
  return {
    order: [],
    densityById: {},
  };
}

function createDefaultStackedLayoutState(): StackedLayoutState {
  return {
    phone: createEmptyStackedViewportLayout(),
    tablet: createEmptyStackedViewportLayout(),
  };
}

function getDefaultStackedSpan(widget: Widget): Pick<StackedGridPlacement, "colSpan" | "rowSpan"> {
  switch (widget.type) {
    case "note":
      return { colSpan: 3, rowSpan: 2 };
    case "clock":
      return { colSpan: 2, rowSpan: 2 };
    case "weather":
      return { colSpan: 2, rowSpan: 2 };
    case "markdown":
      return { colSpan: 3, rowSpan: 2 };
    case "linkGroup":
      return { colSpan: 1, rowSpan: 1 };
    case "link":
      return { colSpan: 1, rowSpan: 1 };
  }
}

function clampStackedRowSpan(rowSpan: GridSpanValue): GridSpanValue {
  return Math.min(rowSpan, 2) as GridSpanValue;
}

function createEmptyStackedGridState(): StackedGridState {
  return {
    version: 1,
    placements: {},
  };
}

function hashString(value: string) {
  return value.split("").reduce((result, character) => result + character.charCodeAt(0), 0);
}

function getPlainPreviewLines(source: string) {
  return source
    .split("\n")
    .map((line) =>
      line
        .replace(/^#{1,6}\s*/, "")
        .replace(/^[-*]\s+/, "")
        .replace(/\*\*/g, "")
        .trim(),
    )
    .filter(Boolean);
}

function isStackedAdjustableWidget(widget: Widget) {
  return widget.type !== "link";
}

function supportsStackedDensity(widget: Widget) {
  return widget.type === "clock" || widget.type === "weather";
}

function getDefaultStackedDensity(widget: Widget): StackedLayoutDensity {
  return supportsStackedDensity(widget) ? "paired" : "full";
}

function getStackedViewportMode(boardWidth: number): StackedViewportMode | null {
  if (boardWidth > BOARD_STACK_BREAKPOINT) {
    return null;
  }

  return boardWidth <= BOARD_PHONE_BREAKPOINT ? "phone" : "tablet";
}

function buildDefaultStackedOrder(widgets: Widget[]) {
  const priorityByType: Record<Widget["type"], number> = {
    note: 0,
    clock: 1,
    weather: 1,
    markdown: 2,
    linkGroup: 3,
    link: 4,
  };

  return widgets
    .filter(isStackedAdjustableWidget)
    .map((widget, index) => ({
      id: widget.id,
      priority: priorityByType[widget.type] ?? 9,
      index,
    }))
    .sort((left, right) => left.priority - right.priority || left.index - right.index)
    .map((item) => item.id);
}

function resolveStackedViewportLayout(widgets: Widget[], viewportLayout?: StackedViewportLayout | null) {
  const stackedWidgets = widgets.filter(isStackedAdjustableWidget);
  const stackedWidgetIds = new Set(stackedWidgets.map((widget) => widget.id));
  const defaultOrder = buildDefaultStackedOrder(widgets);
  const storedOrder = (viewportLayout?.order ?? []).filter((widgetId) => stackedWidgetIds.has(widgetId));
  const missingIds = defaultOrder.filter((widgetId) => !storedOrder.includes(widgetId));
  const order = [...storedOrder, ...missingIds];
  const densityById = stackedWidgets.reduce<Record<string, StackedLayoutDensity>>((result, widget) => {
    result[widget.id] = viewportLayout?.densityById?.[widget.id] ?? getDefaultStackedDensity(widget);
    return result;
  }, {});

  return {
    order,
    densityById,
  };
}

function normalizeStoredStackedLayout(input?: Partial<StackedLayoutState>) {
  const defaultState = createDefaultStackedLayoutState();

  if (!input) {
    return defaultState;
  }

  for (const viewportMode of ["phone", "tablet"] as const) {
    const entry = input[viewportMode];

    if (!entry || typeof entry !== "object") {
      continue;
    }

    defaultState[viewportMode] = {
      order: Array.isArray(entry.order) ? entry.order.filter((item): item is string => typeof item === "string") : [],
      densityById:
        entry.densityById && typeof entry.densityById === "object"
          ? Object.fromEntries(
              Object.entries(entry.densityById).filter(
                (entry): entry is [string, StackedLayoutDensity] =>
                  typeof entry[0] === "string" && (entry[1] === "full" || entry[1] === "paired"),
              ),
            )
          : {},
    };
  }

  return defaultState;
}

function buildStackedBlocks(orderedWidgets: Widget[], densityById: Record<string, StackedLayoutDensity>) {
  const blocks: StackedBlock[] = [];
  let pairedBuffer: Widget[] = [];

  const flushPairedBuffer = () => {
    if (pairedBuffer.length === 0) {
      return;
    }

    blocks.push({
      type: "paired",
      widgets: pairedBuffer,
    });
    pairedBuffer = [];
  };

  for (const widget of orderedWidgets) {
    if ((densityById[widget.id] ?? getDefaultStackedDensity(widget)) === "paired") {
      pairedBuffer.push(widget);

      if (pairedBuffer.length === 2) {
        flushPairedBuffer();
      }

      continue;
    }

    flushPairedBuffer();
    blocks.push({
      type: "full",
      widget,
    });
  }

  flushPairedBuffer();

  return blocks;
}

function getDefaultStackedOrder(widgets: Widget[]) {
  return buildDefaultStackedOrder(widgets);
}

function getOrderFromStackedGrid(widgets: Widget[], stackedGrid?: StackedGridState | null) {
  const defaultOrder = getDefaultStackedOrder(widgets);

  if (!stackedGrid) {
    return defaultOrder;
  }

  const sortedIds = Object.entries(stackedGrid.placements)
    .sort((left, right) => left[1].rowStart - right[1].rowStart || left[1].colStart - right[1].colStart)
    .map(([widgetId]) => widgetId)
    .filter((widgetId) => defaultOrder.includes(widgetId));

  const missingIds = defaultOrder.filter((widgetId) => !sortedIds.includes(widgetId));
  return [...sortedIds, ...missingIds];
}

function packStackedGridPlacements(
  widgets: Widget[],
  orderedIds: string[],
  sourcePlacements?: Record<string, StackedGridPlacement>,
): Record<string, StackedGridPlacement> {
  const placements: Record<string, StackedGridPlacement> = {};
  const occupancy = new Set<string>();

  const canPlace = (colStart: number, rowStart: number, colSpan: number, rowSpan: number) => {
    if (colStart + colSpan - 1 > STACKED_GRID_COLUMNS) {
      return false;
    }

    for (let rowOffset = 0; rowOffset < rowSpan; rowOffset += 1) {
      for (let colOffset = 0; colOffset < colSpan; colOffset += 1) {
        const key = `${rowStart + rowOffset}:${colStart + colOffset}`;

        if (occupancy.has(key)) {
          return false;
        }
      }
    }

    return true;
  };

  const occupy = (colStart: number, rowStart: number, colSpan: number, rowSpan: number) => {
    for (let rowOffset = 0; rowOffset < rowSpan; rowOffset += 1) {
      for (let colOffset = 0; colOffset < colSpan; colOffset += 1) {
        occupancy.add(`${rowStart + rowOffset}:${colStart + colOffset}`);
      }
    }
  };

  for (const widgetId of orderedIds) {
    const widget = widgets.find((item) => item.id === widgetId);

    if (!widget || widget.type === "link") {
      continue;
    }

    const defaultSpan = getDefaultStackedSpan(widget);
    const storedSpan = sourcePlacements?.[widgetId];
    const colSpan = widget.type === "linkGroup" ? defaultSpan.colSpan : storedSpan?.colSpan ?? defaultSpan.colSpan;
    const rowSpan =
      widget.type === "linkGroup" ? defaultSpan.rowSpan : clampStackedRowSpan(storedSpan?.rowSpan ?? defaultSpan.rowSpan);
    let rowStart = 1;
    let found = false;

    while (!found) {
      for (let colStart = 1; colStart <= STACKED_GRID_COLUMNS - colSpan + 1; colStart += 1) {
        if (!canPlace(colStart, rowStart, colSpan, rowSpan)) {
          continue;
        }

        placements[widgetId] = {
          colStart,
          rowStart,
          colSpan,
          rowSpan,
        };
        occupy(colStart, rowStart, colSpan, rowSpan);
        found = true;
        break;
      }

      rowStart += 1;
    }
  }

  return placements;
}

function migrateLegacyStackedOrder(widgets: Widget[], legacyLayout?: Partial<StackedLayoutState>) {
  const preferredOrder = legacyLayout?.phone?.order?.length ? legacyLayout.phone.order : legacyLayout?.tablet?.order ?? [];
  const defaultOrder = getDefaultStackedOrder(widgets);
  const filteredPreferred = preferredOrder.filter((widgetId) => defaultOrder.includes(widgetId));
  const missingIds = defaultOrder.filter((widgetId) => !filteredPreferred.includes(widgetId));
  return [...filteredPreferred, ...missingIds];
}

function normalizeStoredStackedGrid(widgets: Widget[], stackedGrid?: StackedGridState, legacyLayout?: Partial<StackedLayoutState>): StackedGridState {
  const orderedIds = stackedGrid
    ? getOrderFromStackedGrid(widgets, stackedGrid)
    : migrateLegacyStackedOrder(widgets, legacyLayout);

  return {
    version: 1,
    placements: packStackedGridPlacements(widgets, orderedIds, stackedGrid?.placements),
  } satisfies StackedGridState;
}

function reorderStackedGridState(
  widgets: Widget[],
  stackedGrid: StackedGridState,
  draggedWidgetId: string,
  targetWidgetId: string,
): StackedGridState {
  if (draggedWidgetId === targetWidgetId) {
    return stackedGrid;
  }

  const order = getOrderFromStackedGrid(widgets, stackedGrid);
  const fromIndex = order.indexOf(draggedWidgetId);
  const targetIndex = order.indexOf(targetWidgetId);

  if (fromIndex === -1 || targetIndex === -1) {
    return stackedGrid;
  }

  const nextOrder = [...order];
  const [movedId] = nextOrder.splice(fromIndex, 1);
  const insertionIndex = fromIndex < targetIndex ? targetIndex - 1 : targetIndex;

  if (nextOrder[insertionIndex] === movedId) {
    return stackedGrid;
  }

  nextOrder.splice(insertionIndex, 0, movedId);

  return {
    version: 1,
    placements: packStackedGridPlacements(widgets, nextOrder, stackedGrid.placements),
  };
}

function resizeStackedGridWidget(
  widgets: Widget[],
  stackedGrid: StackedGridState,
  widgetId: string,
  nextSpan: Pick<StackedGridPlacement, "colSpan" | "rowSpan">,
): StackedGridState {
  const order = getOrderFromStackedGrid(widgets, stackedGrid);

  return {
    version: 1,
    placements: packStackedGridPlacements(widgets, order, {
      ...stackedGrid.placements,
      [widgetId]: {
        ...(stackedGrid.placements[widgetId] ?? {
          colStart: 1,
          rowStart: 1,
        }),
        colSpan: nextSpan.colSpan,
        rowSpan: nextSpan.rowSpan,
      },
    }),
  };
}

function getStackedVariant(size: Pick<StackedGridPlacement, "colSpan" | "rowSpan">): { size: StackedVariantSize; shape: StackedVariantShape } {
  const area = size.colSpan * size.rowSpan;

  let variantSize: StackedVariantSize = "medium";

  if (area <= 2) {
    variantSize = "compact";
  } else if (area >= 6) {
    variantSize = "large";
  }

  let shape: StackedVariantShape = "square";

  if (size.colSpan > size.rowSpan) {
    shape = "wide";
  } else if (size.rowSpan > size.colSpan) {
    shape = "tall";
  }

  return {
    size: variantSize,
    shape,
  };
}

function getStackedContentTier(placement: Pick<StackedGridPlacement, "colSpan" | "rowSpan"> | null): StackedContentTier {
  if (!placement) {
    return "detail";
  }

  const area = placement.colSpan * placement.rowSpan;

  if (area === 1) {
    return "glance";
  }

  if (area === 2) {
    return "mini";
  }

  if (area <= 4) {
    return "summary";
  }

  return "detail";
}

function getVisibleItemCount(placement: Pick<StackedGridPlacement, "colSpan" | "rowSpan"> | null, tier: StackedContentTier) {
  if (!placement) {
    return 6;
  }

  if (tier === "glance") {
    return 1;
  }

  if (tier === "mini") {
    return placement.colSpan > placement.rowSpan ? 2 : 3;
  }

  if (tier === "summary") {
    return placement.rowSpan === 1 ? 3 : 4;
  }

  return 8;
}

function getClockLayoutMode(
  selectedView: ClockWidget["view"] | undefined,
  placement: Pick<StackedGridPlacement, "colSpan" | "rowSpan"> | null,
  isStackedLayout: boolean,
): ClockLayoutMode {
  const view = selectedView ?? "analog";

  if (view !== "analog") {
    return view;
  }

  if (isStackedLayout && placement && placement.colSpan === 1 && placement.rowSpan === 1) {
    return "analogOnly";
  }

  return "analog";
}

function getAnalogClockDate(baseDate: Date, clock: ReturnType<typeof formatClock>) {
  const clockDate = new Date(baseDate);
  clockDate.setHours(clock.hour, clock.minute, clock.second, 0);
  return clockDate;
}

function getResizeMinimumSize(widget: Widget, scale: number) {
  const minimumSize = getMinimumSize(widget);

  if (widget.type === "clock" || widget.type === "weather") {
    return {
      width: Math.ceil(minimumSize.width / Math.max(scale, 0.1)),
      height: Math.ceil(minimumSize.height / Math.max(scale, 0.1)),
    };
  }

  return minimumSize;
}

function getRenderedMinimumSize(widget: Widget, scale: number) {
  const minimumSize = getMinimumSize(widget);

  if (widget.type === "clock" || widget.type === "weather") {
    return minimumSize;
  }

  return {
    width: minimumSize.width * scale,
    height: minimumSize.height * scale,
  };
}

function getOptimalSize(widget: Widget) {
  if (widget.type === "clock") {
    const view = widget.view ?? "analog";

    if (view === "digital") {
      return { width: 320, height: 180 };
    }

    if (view === "compact") {
      return { width: 340, height: 170 };
    }

    return { width: 300, height: 260 };
  }

  if (widget.type === "weather") {
    const view = widget.view ?? "summary";

    if (view === "compact") {
      return { width: 280, height: 160 };
    }

    if (view === "detail") {
      return { width: 340, height: 244 };
    }

    return { width: 340, height: 216 };
  }

  if (widget.type === "markdown") {
    return { width: 320, height: 260 };
  }

  return { width: 240, height: 220 };
}

function withOptimalSize<TWidget extends Widget>(widget: TWidget): TWidget {
  const optimalSize = getOptimalSize(widget);

  return {
    ...widget,
    width: optimalSize.width,
    height: optimalSize.height,
  };
}

function getInventoryMinimumSize() {
  return { width: 320, height: 240 };
}

function withMinimumSize<TWidget extends Widget>(widget: TWidget): TWidget {
  const minimumSize = getMinimumSize(widget);

  return {
    ...widget,
    width: Math.max(widget.width, minimumSize.width),
    height: Math.max(widget.height, minimumSize.height),
  };
}

function normalizeTimezone(timezone?: string) {
  return timezone && timezone !== "local" ? timezone : undefined;
}

function formatClock(now: Date, timezone?: string) {
  const timeZone = normalizeTimezone(timezone);
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    ...(timeZone ? { timeZone } : {}),
  };
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(timeZone ? { timeZone } : {}),
  };
  const partsOptions: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
    ...(timeZone ? { timeZone } : {}),
  };

  try {
    const parts = new Intl.DateTimeFormat("en-US", partsOptions)
      .formatToParts(now)
      .reduce<Record<string, number>>((values, part) => {
        if (part.type === "hour" || part.type === "minute" || part.type === "second") {
          values[part.type] = Number(part.value);
        }

        return values;
      }, {});

    return {
      time: new Intl.DateTimeFormat("ko-KR", timeOptions).format(now),
      date: new Intl.DateTimeFormat("ko-KR", dateOptions).format(now),
      hour: parts.hour ?? now.getHours(),
      minute: parts.minute ?? now.getMinutes(),
      second: parts.second ?? now.getSeconds(),
    };
  } catch {
    return formatClock(now, "local");
  }
}

function getFaviconUrl(url: string) {
  try {
    return new URL("/favicon.ico", url).toString();
  } catch {
    return "";
  }
}

function getHostLabel(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "URL";
  }
}

function getClockZoneLabel(widget: ClockWidget) {
  if (widget.timezone === "local" || widget.timezoneLabel === "Local" || widget.timezoneLabel === "Local time") {
    return "현재 위치";
  }

  return widget.timezoneLabel;
}

function normalizeWidget(widget: Widget): Widget {
  if (widget.type === "link") {
    return {
      ...widget,
      title: widget.title || widget.label,
      label: widget.label || widget.title || getHostLabel(widget.url),
      mark: widget.mark || widget.label?.slice(0, 2).toUpperCase() || "L",
      tone: widget.tone ?? "blog",
      width: LINK_ICON_WIDTH,
      height: LINK_ICON_HEIGHT,
    };
  }

  if (widget.type === "linkGroup") {
    const inventoryMinimumSize = getInventoryMinimumSize();

    return {
      ...widget,
      links: widget.links ?? [],
      width: LINK_ICON_WIDTH,
      height: LINK_ICON_HEIGHT,
      inventoryWidth: Math.max(widget.inventoryWidth ?? 360, inventoryMinimumSize.width),
      inventoryHeight: Math.max(widget.inventoryHeight ?? 280, inventoryMinimumSize.height),
    };
  }

  if (widget.type === "clock") {
    const hasNewSettings = widget.view !== undefined || widget.timezone !== undefined;
    const timezone = widget.timezone ?? "local";
    const zoneLabel = clockZones.find((zone) => zone.value === timezone)?.label ?? widget.timezoneLabel;

    return withMinimumSize({
      ...widget,
      timezone,
      timezoneLabel: widget.timezoneLabel === "Local" || widget.timezoneLabel === "Local time" ? zoneLabel : widget.timezoneLabel,
      caption: hasNewSettings && widget.caption !== "Local time" ? widget.caption : "현재 시간",
      view: widget.view ?? "analog",
    });
  }

  if (widget.type === "weather") {
    return withMinimumSize({
      ...widget,
      view: widget.view ?? "summary",
    });
  }

  return withMinimumSize(widget);
}

function migrateLegacyLinksWidget(widget: LegacyLinksWidget): LinkGroupWidget {
  return normalizeWidget({
    id: widget.id,
    type: "linkGroup",
    title: widget.title || "Links",
    links: widget.links,
    x: widget.x,
    y: widget.y,
    width: LINK_ICON_WIDTH,
    height: LINK_ICON_HEIGHT,
    inventoryWidth: 360,
    inventoryHeight: 280,
  }) as LinkGroupWidget;
}

function normalizeStoredWidgets(storedWidgets: StoredWidget[]): Widget[] {
  const normalizedWidgets = storedWidgets.flatMap((widget) => {
    if (widget.type === "links") {
      return migrateLegacyLinksWidget(widget);
    }

    return normalizeWidget(widget);
  });

  const hasLinkGroup = normalizedWidgets.some((widget) => widget.type === "linkGroup");

  if (hasLinkGroup) {
    return normalizedWidgets;
  }

  const looseLinks = normalizedWidgets.filter((widget): widget is LinkWidget => widget.type === "link");

  if (looseLinks.length === 0) {
    return normalizedWidgets;
  }

  const firstLink = looseLinks[0];
  const looseLinkIds = new Set(looseLinks.map((widget) => widget.id));
  const collectedGroup = normalizeWidget({
    id: createId("link-group"),
    type: "linkGroup",
    title: "Links",
    links: looseLinks.map((link) => ({
      id: link.id,
      label: link.label,
      url: link.url,
      mark: link.mark,
      tone: link.tone,
    })),
    x: firstLink.x,
    y: firstLink.y,
    width: LINK_ICON_WIDTH,
    height: LINK_ICON_HEIGHT,
    inventoryWidth: 360,
    inventoryHeight: 280,
  });

  return [collectedGroup, ...normalizedWidgets.filter((widget) => !looseLinkIds.has(widget.id))];
}

function compactStatusLabel(status: string) {
  if (status.includes("Starter")) {
    return "Starter board";
  }

  if (status.includes("Loaded")) {
    return "Loaded";
  }

  if (status.includes("could not be read")) {
    return "Starter board";
  }

  if (status.includes("saved") || status.includes("Saved")) {
    return "Saved locally";
  }

  return "Saved locally";
}

function getWidgetStarterSize(type: Widget["type"]) {
  if (type === "note") {
    return { width: 280, height: 230 };
  }

  if (type === "link" || type === "linkGroup") {
    return { width: LINK_ICON_WIDTH, height: LINK_ICON_HEIGHT };
  }

  if (type === "markdown") {
    return { width: 360, height: 280 };
  }

  if (type === "clock") {
    return { width: 270, height: 244 };
  }

  return { width: 274, height: 190 };
}

function Icon({ name, className }: { name: IconName; className?: string }) {
  if (name === "theme") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M8 1.6a6.4 6.4 0 1 0 0 12.8c.7 0 1.2-.5 1.2-1.2 0-.3-.1-.7-.3-.9a1.6 1.6 0 0 1 1.4-2.4h1.4A2.7 2.7 0 0 0 14.4 7 5.4 5.4 0 0 0 8 1.6Zm-3 5A1.1 1.1 0 1 1 5 4.4a1.1 1.1 0 0 1 0 2.2Zm2.1-2.8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm3 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm2 2.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "add") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path d="M7.2 2.3h1.6v4.9h4.9v1.6H8.8v4.9H7.2V8.8H2.3V7.2h4.9V2.3Z" fill="currentColor" />
      </svg>
    );
  }

  if (name === "note") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M3.2 2.4h9.6v11.2H3.2V2.4Zm1.5 2v1.2h6.6V4.4H4.7Zm0 2.8v1.2h6.6V7.2H4.7Zm0 2.8v1.2h4.2V10H4.7Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "links") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M6.4 10.7 5.3 9.6l2.6-2.6 1.1 1.1-2.6 2.6Zm-2-1.4a2.4 2.4 0 0 1 0-3.4l1.8-1.8a2.4 2.4 0 0 1 3.4 3.4L8.9 8.2 7.8 7.1l.7-.7a.8.8 0 0 0-1.1-1.1L5.6 7.1a.8.8 0 1 0 1.1 1.1l.7-.7 1.1 1.1-.7.7a2.4 2.4 0 0 1-3.4 0Zm5.4 2.6a2.4 2.4 0 0 1 0-3.4l.7-.7 1.1 1.1-.7.7a.8.8 0 1 0 1.1 1.1l1.8-1.8a.8.8 0 0 0-1.1-1.1l-.7.7-1.1-1.1.7-.7a2.4 2.4 0 1 1 3.4 3.4l-1.8 1.8a2.4 2.4 0 0 1-3.4 0Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "link") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M8.8 2.6h4.6v4.6h-1.5V5.1L7 10l-1-1 4.9-4.9H8.8V2.6ZM3.4 4.2h4.1v1.5H4.9v5.4h5.4V8.5h1.5v4.1H3.4V4.2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "mail") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M2.4 4.1h11.2v7.8H2.4V4.1Zm1.5 1.5v.2L8 8.5l4.1-2.7v-.2H3.9Zm8.2 4L8 12.3 3.9 9.6v.8h8.2v-.8Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "calendar") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M4.3 2.2h1.4v1.3h4.6V2.2h1.4v1.3h1.5v10.3H2.8V3.5h1.5V2.2Zm-0.1 4.4v5.8h7.6V6.6H4.2Zm1.1 1h1.5V9H5.3V7.6Zm2.1 0h1.5V9H7.4V7.6Zm2.1 0H11V9H9.5V7.6Zm-4.2 2.2h1.5v1.4H5.3V9.8Zm2.1 0h1.5v1.4H7.4V9.8Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "music") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M11.6 2.4v8.2a2 2 0 1 1-1.5-1.9V5.4L6.2 6.2v5.3a2 2 0 1 1-1.5-1.9V4.8l6.9-1.4Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "markdown") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M2.2 3h11.6v10H2.2V3Zm1.4 1.4v7.2h1.8V7.2l1.5 2 1.5-2v4.4h1.8V4.4H8.4L6.9 6.5 5.4 4.4H3.6Zm7.7 4.2 2 2 2-2h-1.4V4.8h-1.3v3.8h-1.3Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "clock") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Zm0 1.5A4.5 4.5 0 1 1 8 12.5 4.5 4.5 0 0 1 8 3.5Zm-.8 1.8h1.6v3l2 1.2-.8 1.3L7.2 9V5.3Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "weather") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M5.2 12.6h6.1a2.3 2.3 0 0 0 .1-4.7A3.5 3.5 0 0 0 4.7 6.8a2.9 2.9 0 0 0 .5 5.8Zm-.5-4.1a2 2 0 0 1 1.9-1.9c.5 0 1 .2 1.4.5.3-1 1.2-1.7 2.3-1.7 1.3 0 2.3 1 2.3 2.3v.2h.2a1.2 1.2 0 0 1 0 2.4H5.2a1.7 1.7 0 0 1-.5-3.3Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "open") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M8.8 2.6h4.6v4.6h-1.5V5.1L7 10l-1-1 4.9-4.9H8.8V2.6ZM3.4 4.2h4.1v1.5H4.9v5.4h5.4V8.5h1.5v4.1H3.4V4.2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "palette") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M6.3 2.4h7.3v1.4H6.3V2.4Zm-3.9 0h2.1v1.4H2.4V2.4Zm7.5 4.9h3.7v1.4H9.9V7.3Zm-7.5 0h5.7v1.4H2.4V7.3Zm5 4.9h6.2v1.4H7.4v-1.4Zm-5 0h3.3v1.4H2.4v-1.4Z"
          fill="currentColor"
        />
        <circle cx="5.3" cy="3.1" fill="currentColor" r="1.4" />
        <circle cx="8.8" cy="8" fill="currentColor" r="1.4" />
        <circle cx="5.9" cy="12.9" fill="currentColor" r="1.4" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path d="m6.7 11.5-3-3 1.1-1.1 1.9 1.9 4.5-4.5 1.1 1.1-5.6 5.6Z" fill="currentColor" />
      </svg>
    );
  }

  if (name === "trash") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M5.7 2.6h4.6l.5 1.2h2.2v1.4H3.1V3.8h2.2l.4-1.2Zm-.6 3.6h1.3v5.3H5.1V6.2Zm2.5 0h1.3v5.3H7.6V6.2Zm2.5 0h1.3v5.3h-1.3V6.2Zm-4.1 7.2c-.8 0-1.4-.6-1.4-1.4V6.2h7.9V12c0 .8-.6 1.4-1.4 1.4H6Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "settings") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M7.1 1.8h1.8l.35 1.55c.4.12.78.28 1.13.48l1.35-.86 1.28 1.28-.86 1.35c.2.35.36.73.48 1.13l1.55.35v1.8l-1.55.35a5.4 5.4 0 0 1-.48 1.13l.86 1.35-1.28 1.28-1.35-.86c-.35.2-.73.36-1.13.48L8.9 14.2H7.1l-.35-1.55a5.4 5.4 0 0 1-1.13-.48l-1.35.86-1.28-1.28.86-1.35a5.4 5.4 0 0 1-.48-1.13L1.8 8.9V7.1l1.55-.35c.12-.4.28-.78.48-1.13l-.86-1.35 1.28-1.28 1.35.86c.35-.2.73-.36 1.13-.48L7.1 1.8ZM8 5.55a2.45 2.45 0 1 0 0 4.9 2.45 2.45 0 0 0 0-4.9Zm0 1.45a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "edit") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M10.8 2.4 13.6 5 6.3 12.4l-3.4.8.8-3.4 7.1-7.4Zm-.8 2.2-5 5.2-.3 1.2 1.2-.3 5-5.1-.9-1ZM3.1 13h9.8v1.4H3.1V13Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "layout") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M2.4 2.4h4.8v4.8H2.4V2.4Zm1.4 1.4v2h2v-2h-2Zm5 5h4.8v4.8H8.8V8.8Zm1.4 1.4v2h2v-2h-2Zm-7.8-1.4h4.8v4.8H2.4V8.8Zm1.4 1.4v2h2v-2h-2Zm5-7.8h4.8v4.8H8.8V2.4Zm1.4 1.4v2h2v-2h-2Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (name === "collapse") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path d="M3.2 5.3 8 10.1l4.8-4.8 1 1.1L8 12.2 2.2 6.4l1-1.1Z" fill="currentColor" />
      </svg>
    );
  }

  if (name === "clip") {
    return (
      <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
        <path
          d="M5.2 13.8a3.2 3.2 0 0 1-2.3-5.5l5.6-5.6a2.6 2.6 0 0 1 3.7 3.7l-5.5 5.5a1.8 1.8 0 0 1-2.6-2.6l5-5 1 1-5 5a.4.4 0 0 0 .6.6l5.5-5.5a1.2 1.2 0 0 0-1.7-1.7L3.9 9.3a1.8 1.8 0 0 0 2.6 2.6l5.9-5.9 1 1-5.9 5.9a3.2 3.2 0 0 1-2.3.9Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 16 16">
      <path
        d="M4.1 3.2h1.5v2h4.8v-2H12v2h1.8v1.5H12v2.5h-1.6V6.7H5.6v2.5H4.1V6.7H2.2V5.2h1.9v-2Zm0 7.1h1.5v2.5H4.1v-2.5Zm6.3 0H12v2.5h-1.6v-2.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function makeWidget(type: Widget["type"], index: number): Widget {
  const x = 60 + (index % 4) * 88;
  const y = 120 + index * 32;

  if (type === "note") {
    return {
      id: createId("note"),
      type: "note",
      title: "Fresh note",
      body: "New reminder",
      noteTone: "cream",
      x,
      y,
      width: 280,
      height: 230,
    };
  }

  if (type === "link") {
    const starterLink = starterLinks[index % starterLinks.length];

    return {
      id: createId("link"),
      type: "link",
      title: starterLink.label,
      label: starterLink.label,
      url: starterLink.url,
      mark: starterLink.mark,
      tone: starterLink.tone,
      x,
      y,
      width: LINK_ICON_WIDTH,
      height: LINK_ICON_HEIGHT,
    };
  }

  if (type === "linkGroup") {
    return {
      id: createId("link-group"),
      type: "linkGroup",
      title: "Link stack",
      links: starterLinks.slice(0, 4).map((link) => ({ ...link, id: createId(link.id) })),
      x,
      y,
      width: LINK_ICON_WIDTH,
      height: LINK_ICON_HEIGHT,
      inventoryWidth: 360,
      inventoryHeight: 280,
    };
  }

  if (type === "markdown") {
    return {
      id: createId("markdown"),
      type: "markdown",
      title: "Fresh markdown",
      source: "## New card\nWrite something worth seeing every morning.",
      x,
      y,
      width: 360,
      height: 280,
    };
  }

  if (type === "clock") {
    return {
      id: createId("clock"),
      type: "clock",
      title: "Desk clock",
      timezoneLabel: "현재 위치",
      timezone: "local",
      caption: "현재 시간",
      view: "analog",
      x,
      y,
      width: 270,
      height: 244,
    };
  }

  return {
    id: createId("weather"),
    type: "weather",
    title: "Weather",
    location: "Your city",
    condition: "Sunny",
    temperature: "22°",
    high: "24°",
    low: "17°",
    note: "Replace with live weather in the auth and API slice.",
    view: "summary",
    x,
    y,
    width: 274,
    height: 190,
  };
}

function themeClassName(theme: ThemeMode) {
  if (theme === "sunrise") {
    return styles.sunrise;
  }

  if (theme === "harbor") {
    return styles.harbor;
  }

  if (theme === "desk") {
    return styles.desk;
  }

  if (theme === "focus") {
    return styles.focus;
  }

  if (theme === "canvas") {
    return styles.canvas;
  }

  return styles.cork;
}

function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && themeModes.includes(value as ThemeMode);
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isDateKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function dateFromKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatMonthKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

function monthFromKey(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(year, month - 1, 1);
}

function formatTodoDateLabel(dateKey: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(dateFromKey(dateKey));
}

function splitTodoLines(body: string) {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function getTodoCheckKey(widgetId: string, dateKey: string, line: string, index: number) {
  return `${widgetId}:${dateKey}:${index}:${line}`;
}

export function PersonalMemoBoard() {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<InteractionState | null>(null);
  const hasHydratedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const widgetsRef = useRef<Widget[]>(initialWidgets);
  const openInventoryWidgetIdRef = useRef<string | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("cork");
  const [widgets, setWidgets] = useState<Widget[]>(initialWidgets);
  const [stackedGrid, setStackedGrid] = useState<StackedGridState>(createEmptyStackedGridState);
  const [activeWidgetId, setActiveWidgetId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState("Starter board loaded.");
  const [now, setNow] = useState<Date | null>(null);
  const [boardWidth, setBoardWidth] = useState(BOARD_BASE_WIDTH);
  const [openPanel, setOpenPanel] = useState<"theme" | "widgets" | null>(null);
  const [activeSettingsWidgetId, setActiveSettingsWidgetId] = useState<string | null>(null);
  const [stackedEditMode, setStackedEditMode] = useState(false);
  const [stackedDragWidgetId, setStackedDragWidgetId] = useState<string | null>(null);
  const [settingsPopoverPlacement, setSettingsPopoverPlacement] = useState<PopoverPlacement | null>(null);
  const [openInventoryWidgetId, setOpenInventoryWidgetId] = useState<string | null>(null);
  const [openContentModalWidgetId, setOpenContentModalWidgetId] = useState<string | null>(null);
  const [selectedTodoDate, setSelectedTodoDate] = useState(() => formatDateKey(new Date()));
  const [todoCalendarMonth, setTodoCalendarMonth] = useState(() => formatMonthKey(new Date()));
  const [todoCalendarOpen, setTodoCalendarOpen] = useState(false);
  const [todoChecks, setTodoChecks] = useState<Record<string, boolean>>({});
  const [todoListsByDate, setTodoListsByDate] = useState<Record<string, Record<string, string[]>>>({});
  const [newTodoText, setNewTodoText] = useState("");
  const [inventoryDrag, setInventoryDrag] = useState<InventoryDragState | null>(null);
  const [collectingLinkIds, setCollectingLinkIds] = useState<string[]>([]);
  const [placingWidgetType, setPlacingWidgetType] = useState<Widget["type"] | null>(null);
  const [placementPoint, setPlacementPoint] = useState<PlacementPoint | null>(null);
  const activeInventoryWidget = widgets.find((widget): widget is LinkGroupWidget => widget.id === openInventoryWidgetId && widget.type === "linkGroup") ?? null;
  const activeContentModalWidget = widgets.find((widget): widget is NoteWidget => widget.id === openContentModalWidgetId && widget.type === "note") ?? null;
  const primaryInventoryWidget = activeInventoryWidget ?? widgets.find((widget): widget is LinkGroupWidget => widget.type === "linkGroup") ?? null;

  useEffect(() => {
    widgetsRef.current = widgets;
  }, [widgets]);

  useEffect(() => {
    setStackedGrid((currentGrid) => normalizeStoredStackedGrid(widgets, currentGrid));
  }, [widgets]);

  useEffect(() => {
    openInventoryWidgetIdRef.current = openInventoryWidgetId;
  }, [openInventoryWidgetId]);

  useEffect(() => {
    const saved =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem("personal-memo-board/v11") ??
      window.localStorage.getItem("personal-memo-board/v7");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StoredState;
        if (isThemeMode(parsed.theme) && parsed.widgets) {
          startTransition(() => {
            setTheme(parsed.theme);
            const normalizedWidgets = normalizeStoredWidgets(parsed.widgets);
            setWidgets(normalizedWidgets);
            setStackedGrid(normalizeStoredStackedGrid(normalizedWidgets, parsed.stackedGrid, parsed.stackedLayout));
            setTodoChecks(parsed.todoChecks && typeof parsed.todoChecks === "object" ? parsed.todoChecks : {});
            setTodoListsByDate(parsed.todoListsByDate && typeof parsed.todoListsByDate === "object" ? parsed.todoListsByDate : {});
            if (isDateKey(parsed.selectedTodoDate)) {
              setSelectedTodoDate(parsed.selectedTodoDate);
              setTodoCalendarMonth(formatMonthKey(dateFromKey(parsed.selectedTodoDate)));
            }
            setSaveStatus("Loaded your saved board.");
          });
        }
      } catch {
        setSaveStatus("Using starter board because saved data could not be read.");
      }
    }

    hasHydratedRef.current = true;
  }, []);

  useEffect(() => {
    setNow(new Date());

    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const board = boardRef.current;

    if (!board) {
      return;
    }

    const syncBoardWidth = () => {
      setBoardWidth(board.clientWidth);
    };

    syncBoardWidth();

    const resizeObserver = new ResizeObserver(() => {
      syncBoardWidth();
    });

    resizeObserver.observe(board);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        theme,
        widgets,
        stackedGrid,
        todoChecks,
        todoListsByDate,
        selectedTodoDate,
      } satisfies StoredState),
    );
    setSaveStatus("Saved locally.");

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      setSaveStatus("All changes saved locally.");
    }, 1200);
  }, [selectedTodoDate, stackedGrid, theme, todoChecks, todoListsByDate, widgets]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (inventoryDrag) {
        setInventoryDrag((currentDrag) =>
          currentDrag
            ? {
                ...currentDrag,
                pointerX: event.clientX,
                pointerY: event.clientY,
              }
            : null,
        );
        return;
      }

      const interaction = interactionRef.current;
      const board = boardRef.current;

      if (!interaction || !board) {
        return;
      }

      const boardRect = board.getBoundingClientRect();
      const scale = boardWidth <= BOARD_STACK_BREAKPOINT ? 1 : Math.min(1, boardRect.width / BOARD_BASE_WIDTH);
      const deltaX = (event.clientX - interaction.startPointerX) / scale;
      const deltaY = (event.clientY - interaction.startPointerY) / scale;
      const usableBoardWidth = boardRect.width / scale;

      setWidgets((currentWidgets) =>
        currentWidgets.map((widget) => {
          if (widget.id !== interaction.widgetId) {
            return widget;
          }

          if (interaction.mode === "move") {
            const nextX = clamp(interaction.startX + deltaX, 0, Math.max(usableBoardWidth - widget.width, 0));
            const nextY = clamp(interaction.startY + deltaY, 0, 1600);
            return {
              ...widget,
              x: nextX,
              y: nextY,
            };
          }

          if (interaction.mode === "inventoryResize") {
            if (widget.type !== "linkGroup") {
              return widget;
            }

            const minimumSize = getInventoryMinimumSize();
            const nextWidth = clamp(interaction.startWidth + deltaX, minimumSize.width, 620);
            const nextHeight = clamp(interaction.startHeight + deltaY, minimumSize.height, 520);

            return {
              ...widget,
              inventoryWidth: nextWidth,
              inventoryHeight: nextHeight,
            };
          }

          const minimumSize = getResizeMinimumSize(widget, scale);
          const nextWidth = clamp(
            interaction.startWidth + deltaX,
            minimumSize.width,
            Math.max(usableBoardWidth - interaction.startX, minimumSize.width),
          );
          const nextHeight = clamp(interaction.startHeight + deltaY, minimumSize.height, 720);
          return {
            ...widget,
            width: nextWidth,
            height: nextHeight,
          };
        }),
      );
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (inventoryDrag) {
        const board = boardRef.current;

        if (board) {
          const boardRect = board.getBoundingClientRect();
          const scale = boardWidth <= BOARD_STACK_BREAKPOINT ? 1 : Math.min(1, boardRect.width / BOARD_BASE_WIDTH);
          const usableBoardWidth = boardRect.width / scale;
          const nextX = clamp((event.clientX - boardRect.left) / scale - LINK_ICON_WIDTH / 2, 0, Math.max(usableBoardWidth - LINK_ICON_WIDTH, 0));
          const nextY = clamp((event.clientY - boardRect.top) / scale - LINK_ICON_HEIGHT / 2, 0, 1600);
          const movedLink = inventoryDrag.link;

          setWidgets((currentWidgets) => [
            ...currentWidgets.map((widget) => {
              if (widget.id !== inventoryDrag.groupId || widget.type !== "linkGroup") {
                return widget;
              }

              return {
                ...widget,
                links: widget.links.filter((link) => link.id !== movedLink.id),
              };
            }),
            {
              id: createId("link"),
              type: "link",
              title: movedLink.label,
              label: movedLink.label,
              url: movedLink.url,
              mark: movedLink.mark,
              tone: movedLink.tone,
              x: nextX,
              y: nextY,
              width: LINK_ICON_WIDTH,
              height: LINK_ICON_HEIGHT,
            },
          ]);
        }

        setInventoryDrag(null);
        return;
      }

      const interaction = interactionRef.current;

      const targetInventoryWidget = getPrimaryInventoryWidgetFromSnapshot();

      if (interaction?.mode === "move" && targetInventoryWidget && isPointInsideInventoryPanel(event.clientX, event.clientY, targetInventoryWidget)) {
        let absorbedLinkLabel = "";

        setWidgets((currentWidgets) => {
          const movedWidget = currentWidgets.find((widget): widget is LinkWidget => widget.id === interaction.widgetId && widget.type === "link");

          if (!movedWidget) {
            return currentWidgets;
          }

          absorbedLinkLabel = movedWidget.label;

          return currentWidgets
            .filter((widget) => widget.id !== movedWidget.id)
            .map((widget) => {
              if (widget.id !== targetInventoryWidget.id || widget.type !== "linkGroup") {
                return widget;
              }

              const alreadyStored = widget.links.some((link) => link.id === movedWidget.id);
              const insertIndex = getInventoryInsertIndex(event.clientX, event.clientY, widget);
              const movedLink = {
                id: movedWidget.id,
                label: movedWidget.label,
                url: movedWidget.url,
                mark: movedWidget.mark,
                tone: movedWidget.tone,
              };
              const nextLinks = [...widget.links];

              if (!alreadyStored) {
                nextLinks.splice(insertIndex, 0, movedLink);
              }

              return {
                ...widget,
                links: nextLinks,
              };
            });
        });

        if (absorbedLinkLabel) {
          setSaveStatus(`${absorbedLinkLabel} collected.`);
          setOpenInventoryWidgetId(targetInventoryWidget.id);
        }
      }

      interactionRef.current = null;
      setActiveWidgetId(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [boardWidth, inventoryDrag]);

  function getPrimaryInventoryWidgetFromSnapshot() {
    const currentWidgets = widgetsRef.current;
    const openInventoryId = openInventoryWidgetIdRef.current;

    return (
      (openInventoryId
        ? currentWidgets.find((widget): widget is LinkGroupWidget => widget.id === openInventoryId && widget.type === "linkGroup")
        : null) ?? currentWidgets.find((widget): widget is LinkGroupWidget => widget.type === "linkGroup") ?? null
    );
  }

  function isPointInsideInventoryPanel(clientX: number, clientY: number, inventoryWidget: LinkGroupWidget) {
    const board = boardRef.current;

    if (!board || boardWidth <= BOARD_STACK_BREAKPOINT) {
      return false;
    }

    const boardRect = board.getBoundingClientRect();
    const scale = Math.min(1, boardRect.width / BOARD_BASE_WIDTH);
    const clipLeft = boardRect.left + inventoryWidget.x * scale;
    const clipTop = boardRect.top + inventoryWidget.y * scale;
    const isOnClip =
      clientX >= clipLeft &&
      clientX <= clipLeft + LINK_ICON_WIDTH * scale &&
      clientY >= clipTop &&
      clientY <= clipTop + LINK_ICON_HEIGHT * scale;

    const panelLeft = boardRect.left + (inventoryWidget.x + LINK_ICON_WIDTH + 14) * scale;
    const panelTop = boardRect.top + inventoryWidget.y * scale;
    const panelWidth = (inventoryWidget.inventoryWidth ?? 360) * scale;
    const panelHeight = (inventoryWidget.inventoryHeight ?? 280) * scale;
    const isOnPanel =
      openInventoryWidgetIdRef.current === inventoryWidget.id &&
      clientX >= panelLeft &&
      clientX <= panelLeft + panelWidth &&
      clientY >= panelTop &&
      clientY <= panelTop + panelHeight;

    return isOnClip || isOnPanel;
  }

  function getInventoryInsertIndex(clientX: number, clientY: number, inventoryWidget: LinkGroupWidget) {
    if (openInventoryWidgetIdRef.current !== inventoryWidget.id) {
      return inventoryWidget.links.length;
    }

    const grid = document.querySelector<HTMLElement>(`[data-inventory-grid="${inventoryWidget.id}"]`);

    if (!grid) {
      return inventoryWidget.links.length;
    }

    const itemRects = Array.from(grid.querySelectorAll<HTMLElement>("[data-inventory-link]")).map((element, index) => ({
      index,
      rect: element.getBoundingClientRect(),
    }));

    if (itemRects.length === 0) {
      return 0;
    }

    const rowTolerance = 8;
    const rows = itemRects.reduce<Array<typeof itemRects>>((nextRows, item) => {
      const row = nextRows.find((currentRow) => Math.abs(currentRow[0].rect.top - item.rect.top) <= rowTolerance);

      if (row) {
        row.push(item);
      } else {
        nextRows.push([item]);
      }

      return nextRows;
    }, []);

    const sortedRows = rows
      .map((row) => row.sort((left, right) => left.rect.left - right.rect.left))
      .sort((left, right) => left[0].rect.top - right[0].rect.top);
    const targetRow =
      sortedRows.find((row) => {
        const rowTop = Math.min(...row.map((item) => item.rect.top));
        const rowBottom = Math.max(...row.map((item) => item.rect.bottom));
        return clientY >= rowTop - rowTolerance && clientY <= rowBottom + rowTolerance;
      }) ??
      sortedRows.reduce((closestRow, row) => {
        const closestCenterY = (Math.min(...closestRow.map((item) => item.rect.top)) + Math.max(...closestRow.map((item) => item.rect.bottom))) / 2;
        const rowCenterY = (Math.min(...row.map((item) => item.rect.top)) + Math.max(...row.map((item) => item.rect.bottom))) / 2;

        return Math.abs(clientY - rowCenterY) < Math.abs(clientY - closestCenterY) ? row : closestRow;
      }, sortedRows[0]);

    if (clientY > Math.max(...sortedRows[sortedRows.length - 1].map((item) => item.rect.bottom)) + rowTolerance) {
      return inventoryWidget.links.length;
    }

    for (const item of targetRow) {
      const centerX = item.rect.left + item.rect.width / 2;

      if (clientX < centerX) {
        return item.index;
      }
    }

    return targetRow[targetRow.length - 1].index + 1;
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveSettingsWidgetId(null);
        setStackedEditMode(false);
        setStackedDragWidgetId(null);
        setOpenContentModalWidgetId(null);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      if (target.closest("[data-settings-popover='true']") || target.closest("[data-settings-trigger='true']")) {
        return;
      }

      setActiveSettingsWidgetId(null);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  function beginInteraction(widget: Widget, mode: InteractionState["mode"], event: ReactPointerEvent) {
    if (boardWidth <= BOARD_STACK_BREAKPOINT || event.button !== 0) {
      return;
    }

    event.preventDefault();
    setActiveSettingsWidgetId(null);
    const activeBoardScale = boardWidth <= BOARD_STACK_BREAKPOINT ? 1 : Math.min(1, boardWidth / BOARD_BASE_WIDTH);
    const minimumSize = mode === "resize" ? getResizeMinimumSize(widget, activeBoardScale) : getMinimumSize(widget);
    const startWidth = mode === "resize" ? Math.max(widget.width, minimumSize.width) : widget.width;
    const startHeight = mode === "resize" ? Math.max(widget.height, minimumSize.height) : widget.height;

    if (mode === "resize" && (widget.width < minimumSize.width || widget.height < minimumSize.height)) {
      updateWidget(widget.id, (currentWidget) => ({
        ...currentWidget,
        width: Math.max(currentWidget.width, minimumSize.width),
        height: Math.max(currentWidget.height, minimumSize.height),
      }));
    }

    interactionRef.current = {
      widgetId: widget.id,
      mode,
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      startX: widget.x,
      startY: widget.y,
      startWidth,
      startHeight,
    };
    setActiveWidgetId(widget.id);
  }

  function updateWidget(widgetId: string, mutate: (widget: Widget) => Widget) {
    setWidgets((currentWidgets) =>
      currentWidgets.map((widget) => (widget.id === widgetId ? mutate(widget) : widget)),
    );
  }

  function getTodoLines(widget: NoteWidget, dateKey = selectedTodoDate) {
    const storedLines = todoListsByDate[widget.id]?.[dateKey];

    if (storedLines) {
      return storedLines;
    }

    return dateKey === todoTodayKey ? splitTodoLines(widget.body) : [];
  }

  function replaceTodoLines(widget: NoteWidget, dateKey: string, nextLines: string[]) {
    setTodoListsByDate((currentLists) => ({
      ...currentLists,
      [widget.id]: {
        ...(currentLists[widget.id] ?? {}),
        [dateKey]: nextLines,
      },
    }));

    if (dateKey === todoTodayKey) {
      updateWidget(widget.id, (currentWidget) => {
        if (currentWidget.type !== "note") {
          return currentWidget;
        }

        return {
          ...currentWidget,
          body: nextLines.join("\n"),
        };
      });
    }
  }

  function addTodoItem(widget: NoteWidget) {
    const nextItem = newTodoText.trim();

    if (!nextItem) {
      return;
    }

    replaceTodoLines(widget, selectedTodoDate, [...getTodoLines(widget), nextItem]);
    setNewTodoText("");
  }

  function selectTodoDate(dateKey: string) {
    setSelectedTodoDate(dateKey);
    setTodoCalendarMonth(formatMonthKey(dateFromKey(dateKey)));
    setTodoCalendarOpen(false);
    setNewTodoText("");
  }

  function closeTodoModal() {
    setOpenContentModalWidgetId(null);
    setTodoCalendarOpen(false);
    setNewTodoText("");
  }

  function reorderStackedWidget(draggedWidgetId: string, targetWidgetId: string) {
    if (!isStackedLayout) {
      return;
    }

    setStackedGrid((currentGrid) => reorderStackedGridState(widgetsRef.current, currentGrid, draggedWidgetId, targetWidgetId));
  }

  function setStackedWidgetSpan(widgetId: string, colSpan: GridSpanValue, rowSpan: GridSpanValue) {
    if (!isStackedLayout) {
      return;
    }

    setStackedGrid((currentGrid) =>
      resizeStackedGridWidget(widgetsRef.current, currentGrid, widgetId, {
        colSpan,
        rowSpan: clampStackedRowSpan(rowSpan),
      }),
    );
  }

  function removeWidget(widgetId: string) {
    setWidgets((currentWidgets) => currentWidgets.filter((widget) => widget.id !== widgetId));
    setActiveSettingsWidgetId((currentWidgetId) => (currentWidgetId === widgetId ? null : currentWidgetId));
    setOpenContentModalWidgetId((currentWidgetId) => (currentWidgetId === widgetId ? null : currentWidgetId));
    setTodoListsByDate((currentLists) => {
      const { [widgetId]: _removed, ...remainingLists } = currentLists;
      return remainingLists;
    });
  }

  function addWidget(type: Widget["type"]) {
    setWidgets((currentWidgets) => [...currentWidgets, makeWidget(type, currentWidgets.length)]);
    setSaveStatus(`${type} widget added.`);
    setOpenPanel(null);
  }

  function beginPlacement(type: Widget["type"]) {
    if (isStackedLayout) {
      addWidget(type);
      return;
    }

    setOpenPanel(null);
    setActiveSettingsWidgetId(null);
    setPlacingWidgetType(type);
    setPlacementPoint(null);
  }

  function openSettingsForWidget(widgetId: string, event: ReactMouseEvent<HTMLButtonElement>) {
    event.stopPropagation();

    if (activeSettingsWidgetId === widgetId) {
      setActiveSettingsWidgetId(null);
      return;
    }

    const triggerRect = event.currentTarget.getBoundingClientRect();
    const popoverWidth = Math.min(360, Math.max(280, window.innerWidth - 32));
    const fitsRight = triggerRect.right + 10 + popoverWidth <= window.innerWidth - 16;
    const nextLeft = fitsRight ? triggerRect.right + 10 : triggerRect.left - popoverWidth - 10;
    const nextTop = triggerRect.top - 6;

    setSettingsPopoverPlacement({
      left: clamp(nextLeft, 16, Math.max(16, window.innerWidth - popoverWidth - 16)),
      top: clamp(nextTop, 16, Math.max(16, window.innerHeight - 420)),
    });
    setActiveSettingsWidgetId(widgetId);
    setOpenPanel(null);
  }

  function beginInventoryResize(widget: LinkGroupWidget, event: ReactPointerEvent) {
    if (boardWidth <= BOARD_STACK_BREAKPOINT || event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const minimumSize = getInventoryMinimumSize();

    interactionRef.current = {
      widgetId: widget.id,
      mode: "inventoryResize",
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      startX: widget.x,
      startY: widget.y,
      startWidth: Math.max(widget.inventoryWidth ?? 360, minimumSize.width),
      startHeight: Math.max(widget.inventoryHeight ?? 280, minimumSize.height),
    };
    setActiveWidgetId(widget.id);
  }

  function collectLinksIntoGroup(groupId: string) {
    const looseLinkIds = widgets.filter((widget): widget is LinkWidget => widget.type === "link").map((widget) => widget.id);

    if (looseLinkIds.length === 0) {
      return;
    }

    setCollectingLinkIds(looseLinkIds);

    window.setTimeout(() => {
      setWidgets((currentWidgets) => {
        const looseLinks = currentWidgets.filter((widget): widget is LinkWidget => widget.type === "link");

        if (looseLinks.length === 0) {
          return currentWidgets;
        }

        return currentWidgets
          .filter((widget) => widget.type !== "link")
          .map((widget) => {
            if (widget.id !== groupId || widget.type !== "linkGroup") {
              return widget;
            }

            const existingIds = new Set(widget.links.map((link) => link.id));
            const nextLinks = looseLinks
              .map((link) => ({
                id: link.id,
                label: link.label,
                url: link.url,
                mark: link.mark,
                tone: link.tone,
              }))
              .filter((link) => !existingIds.has(link.id));

            return {
              ...widget,
              links: [...widget.links, ...nextLinks],
            };
          });
      });
      setCollectingLinkIds([]);
    }, 260);
  }

  function updatePlacement(clientX: number, clientY: number) {
    if (!placingWidgetType || !boardRef.current || isStackedLayout) {
      return;
    }

    const boardRect = boardRef.current.getBoundingClientRect();
    const scale = Math.min(1, boardRect.width / BOARD_BASE_WIDTH);
    const starterSize = getWidgetStarterSize(placingWidgetType);
    const x = clamp((clientX - boardRect.left) / scale - starterSize.width / 2, 0, BOARD_BASE_WIDTH - starterSize.width);
    const y = clamp(
      (clientY - boardRect.top) / scale - starterSize.height / 2,
      BOARD_TOP_SAFE_ZONE,
      Math.max(1600 - starterSize.height, BOARD_TOP_SAFE_ZONE),
    );

    setPlacementPoint({ x, y });
  }

  function placeWidget() {
    if (!placingWidgetType) {
      return;
    }

    const starterSize = getWidgetStarterSize(placingWidgetType);
    const point = placementPoint ?? {
      x: 56,
      y: BOARD_TOP_SAFE_ZONE,
    };

    setWidgets((currentWidgets) => {
      const starterWidget = makeWidget(placingWidgetType, currentWidgets.length);

      return [
        ...currentWidgets,
        {
          ...starterWidget,
          x: point.x,
          y: point.y,
          width: starterSize.width,
          height: starterSize.height,
        },
      ];
    });
    setSaveStatus(`${placingWidgetType} widget placed.`);
    setPlacingWidgetType(null);
    setPlacementPoint(null);
  }

  function setNoteTone(widgetId: string, noteTone: NoteWidget["noteTone"]) {
    updateWidget(widgetId, (widget) => {
      if (widget.type !== "note") {
        return widget;
      }

      return {
        ...widget,
        noteTone,
      };
    });
  }

  function updateLink(widgetId: string, linkId: string, patch: Partial<Pick<LinkItem, "label" | "url">>) {
    updateWidget(widgetId, (widget) => {
      if (widget.type === "link") {
        return {
          ...widget,
          ...patch,
          title: patch.label ?? widget.title,
        };
      }

      if (widget.type !== "linkGroup") {
        return widget;
      }

      return {
        ...widget,
        links: widget.links.map((link) => (link.id === linkId ? { ...link, ...patch } : link)),
      };
    });
  }

  function addLink(widgetId: string) {
    updateWidget(widgetId, (widget) => {
      if (widget.type !== "linkGroup") {
        return widget;
      }

      return {
        ...widget,
        links: [
          ...widget.links,
          {
            id: createId("link"),
            label: "New link",
            url: "https://example.com",
            mark: "+",
            tone: "blog",
          },
        ],
      };
    });
  }

  function removeLink(widgetId: string, linkId: string) {
    updateWidget(widgetId, (widget) => {
      if (widget.type !== "linkGroup") {
        return widget;
      }

      return {
        ...widget,
        links: widget.links.filter((link) => link.id !== linkId),
      };
    });
  }

  function applyWeatherProfile(widgetId: string, location: string) {
    const profile = weatherProfiles.find((item) => item.location === location);

    if (!profile) {
      return;
    }

    updateWidget(widgetId, (widget) => {
      if (widget.type !== "weather") {
        return widget;
      }

      return {
        ...widget,
        ...profile,
      };
    });
  }

  function setClockView(widgetId: string, view: ClockWidget["view"]) {
    updateWidget(widgetId, (widget) => {
      if (widget.type !== "clock") {
        return widget;
      }

      return withOptimalSize({
        ...widget,
        view,
      });
    });
  }

  function setWeatherView(widgetId: string, view: WeatherWidget["view"]) {
    updateWidget(widgetId, (widget) => {
      if (widget.type !== "weather") {
        return widget;
      }

      return withOptimalSize({
        ...widget,
        view,
      });
    });
  }

  const isStackedLayout = boardWidth <= BOARD_STACK_BREAKPOINT;
  useEffect(() => {
    if (!isStackedLayout) {
      setStackedEditMode(false);
      setStackedDragWidgetId(null);
    }
  }, [isStackedLayout]);
  const boardScale = isStackedLayout ? 1 : Math.min(1, boardWidth / BOARD_BASE_WIDTH);
  const boardHeight = Math.max(720, ...widgets.map((widget) => widget.y + widget.height + 48)) * boardScale;
  const displayNow = now ?? new Date(0);
  const isClockLive = now !== null;
  const resolvedStackedGrid = isStackedLayout ? normalizeStoredStackedGrid(widgets, stackedGrid) : stackedGrid;
  const stackedGridOrder = isStackedLayout ? getOrderFromStackedGrid(widgets, resolvedStackedGrid) : [];
  const headerDate = new Intl.DateTimeFormat("ko-KR", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(displayNow);
  const todoTodayKey = formatDateKey(now ?? new Date());
  const selectedTodoDateLabel = formatTodoDateLabel(selectedTodoDate);
  const statusLabel = compactStatusLabel(saveStatus);
  const placementSize = placingWidgetType ? getWidgetStarterSize(placingWidgetType) : null;
  const activeSettingsWidget = widgets.find((widget) => widget.id === activeSettingsWidgetId) ?? null;
  const settingsPopoverStyle: CSSProperties | undefined = settingsPopoverPlacement
    ? {
        left: settingsPopoverPlacement.left,
        top: settingsPopoverPlacement.top,
      }
    : undefined;
  const inventoryPanelStyle: CSSProperties | undefined =
    activeInventoryWidget && !isStackedLayout
      ? {
          left: (activeInventoryWidget.x + LINK_ICON_WIDTH + 14) * boardScale,
          top: activeInventoryWidget.y * boardScale,
          width: (activeInventoryWidget.inventoryWidth ?? 360) * boardScale,
          height: (activeInventoryWidget.inventoryHeight ?? 280) * boardScale,
        }
      : undefined;
  const renderWidget = (widget: Widget, extraClassName?: string) => {
    const stackedPlacement = isStackedLayout ? resolvedStackedGrid.placements[widget.id] ?? null : null;
    const stackedOrderIndex = isStackedLayout ? stackedGridOrder.indexOf(widget.id) : -1;
    const canReorderInStack = stackedOrderIndex >= 0;
    const canDragInStack = canReorderInStack && stackedEditMode;
    const stackedVariant = stackedPlacement ? getStackedVariant(stackedPlacement) : null;
    const stackedSpanClass = stackedPlacement ? styles[`stackedSpan${stackedPlacement.colSpan}x${stackedPlacement.rowSpan}`] : "";
    const stackedContentTier = getStackedContentTier(stackedPlacement);
    const stackedTierClass = isStackedLayout ? styles[`stackedTier${stackedContentTier[0].toUpperCase()}${stackedContentTier.slice(1)}`] : "";
    const visibleItemCount = getVisibleItemCount(stackedPlacement, stackedContentTier);
    const isMicroSpan = stackedPlacement?.colSpan === 1 && stackedPlacement.rowSpan === 1;
    const isShortSpan = stackedPlacement?.rowSpan === 1;
    const isNarrowSpan = stackedPlacement?.colSpan === 1;
    const noteTodoLines = widget.type === "note" ? getTodoLines(widget) : [];
    const motionSeed = hashString(widget.id);
    const widgetClassName = [
      styles.widget,
      activeWidgetId === widget.id ? styles.widgetActive : "",
      widget.type === "note" ? styles[`noteTone${widget.noteTone[0].toUpperCase()}${widget.noteTone.slice(1)}`] : "",
      widget.type === "note" ? styles.widgetNote : "",
      widget.type === "markdown" ? styles.widgetMarkdown : "",
      widget.type === "clock" ? styles.widgetClockShell : "",
      widget.type === "weather" ? styles.widgetWeatherShell : "",
      widget.type === "linkGroup" ? styles.widgetLinkGroupShell : "",
      widget.type === "link" ? styles.widgetLinkShell : "",
      stackedEditMode && canReorderInStack ? styles.widgetEditableMode : "",
      stackedVariant ? styles[`stackedVariant${stackedVariant.size[0].toUpperCase()}${stackedVariant.size.slice(1)}`] : "",
      stackedVariant ? styles[`stackedShape${stackedVariant.shape[0].toUpperCase()}${stackedVariant.shape.slice(1)}`] : "",
      stackedTierClass,
      stackedSpanClass,
      stackedDragWidgetId === widget.id ? styles.widgetDragging : "",
      extraClassName ?? "",
    ]
      .filter(Boolean)
      .join(" ");
    const renderedMinimumSize = getRenderedMinimumSize(widget, boardScale);
    const widgetStyle: CSSProperties | undefined = isStackedLayout
      ? stackedPlacement
        ? {
            gridColumn: `${stackedPlacement.colStart} / span ${stackedPlacement.colSpan}`,
            gridRow: `${stackedPlacement.rowStart} / span ${stackedPlacement.rowSpan}`,
            ["--widget-bob-offset" as string]: `${3 + (motionSeed % 3)}px`,
            ["--widget-bob-duration" as string]: `${1.18 + (motionSeed % 5) * 0.08}s`,
            ["--widget-bob-delay" as string]: `${(motionSeed % 7) * 0.06}s`,
          }
        : undefined
      : {
          left: widget.x * boardScale,
          top: widget.y * boardScale,
          width: widget.width * boardScale,
          height: widget.height * boardScale,
          minWidth: renderedMinimumSize.width,
          minHeight: renderedMinimumSize.height,
        };
    if (widget.type === "link") {
      const faviconUrl = getFaviconUrl(widget.url);

      return (
        <article
          className={`${widgetClassName} ${styles.linkWidget} ${collectingLinkIds.includes(widget.id) ? styles.linkWidgetCollecting : ""}`}
          key={widget.id}
          onDoubleClick={() => window.open(widget.url, "_blank", "noopener,noreferrer")}
          onPointerDown={(event) => beginInteraction(widget, "move", event)}
          style={widgetStyle}
          title={`${widget.label} · ${getHostLabel(widget.url)}`}
        >
          <a
            aria-label={`Open ${widget.label}`}
            className={styles.singleLinkBody}
            href={widget.url}
            rel="noreferrer"
            target="_blank"
            title={`${widget.label} · ${getHostLabel(widget.url)}`}
          >
            <span className={`${styles.linkMark} ${styles.linkMarkLarge} ${styles[`linkTone${widget.tone[0].toUpperCase()}${widget.tone.slice(1)}`]}`}>
              <span className={styles.linkFallbackMark}>{widget.mark}</span>
              {faviconUrl ? (
                <img
                  alt=""
                  className={styles.linkFavicon}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                  src={faviconUrl}
                />
              ) : null}
            </span>
            <span className={styles.singleLinkLabel}>{widget.label}</span>
            <span className={styles.singleLinkHost}>{getHostLabel(widget.url)}</span>
          </a>
        </article>
      );
    }

    if (widget.type === "linkGroup") {
      if (isStackedLayout) {
        return (
          <article
            className={[
              styles.widget,
              styles.widgetLinkGroupShell,
              styles.linkGroupWidget,
              stackedEditMode && canReorderInStack ? styles.widgetEditableMode : "",
              stackedVariant ? styles[`stackedVariant${stackedVariant.size[0].toUpperCase()}${stackedVariant.size.slice(1)}`] : "",
              stackedVariant ? styles[`stackedShape${stackedVariant.shape[0].toUpperCase()}${stackedVariant.shape.slice(1)}`] : "",
              stackedTierClass,
              stackedSpanClass,
              stackedDragWidgetId === widget.id ? styles.widgetDragging : "",
              extraClassName ?? "",
            ]
              .filter(Boolean)
              .join(" ")}
            draggable={canDragInStack}
            key={widget.id}
            onDragOver={(event) => {
              if (!canDragInStack || !stackedDragWidgetId || stackedDragWidgetId === widget.id) {
                return;
              }

              event.preventDefault();
              reorderStackedWidget(stackedDragWidgetId, widget.id);
            }}
            onDrop={(event) => {
              if (!canDragInStack || !stackedDragWidgetId || stackedDragWidgetId === widget.id) {
                return;
              }

              event.preventDefault();
              setStackedDragWidgetId(null);
            }}
            onDragEnd={() => {
              setStackedDragWidgetId(null);
            }}
            onDragStart={(event) => {
              if (!canDragInStack) {
                event.preventDefault();
                return;
              }

              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", widget.id);
              setStackedDragWidgetId(widget.id);
            }}
            style={widgetStyle}
          >
            <button
              className={styles.linkGroupBody}
              data-settings-trigger="true"
              onClick={() => {
                setOpenContentModalWidgetId(null);
                setOpenInventoryWidgetId((currentWidgetId) => (currentWidgetId === widget.id ? null : widget.id));
              }}
              type="button"
            >
              <span className={styles.clipMark} aria-hidden="true">
                <Icon className={styles.clipIcon} name="clip" />
              </span>
            </button>
          </article>
        );
      }

      return (
        <article className={`${widgetClassName} ${styles.linkGroupWidget}`} key={widget.id} style={widgetStyle}>
          <button
            className={styles.linkGroupBody}
            data-settings-trigger="true"
            onClick={() => setOpenInventoryWidgetId((currentWidgetId) => (currentWidgetId === widget.id ? null : widget.id))}
            type="button"
          >
            <span className={styles.clipMark} aria-hidden="true">
              <Icon className={styles.clipIcon} name="clip" />
              <span className={styles.linkCountBadge}>{widget.links.length}</span>
            </span>
          </button>
        </article>
      );
    }

    return (
      <article
        className={widgetClassName}
        draggable={canDragInStack}
        key={widget.id}
        onPointerDown={(event) => {
          if (isStackedLayout) {
            return;
          }

          const target = event.target;

          if (target instanceof HTMLElement && target.closest("button, a, input, textarea, select, [data-settings-trigger='true']")) {
            return;
          }

          beginInteraction(widget, "move", event);
        }}
        onDragOver={(event) => {
          if (!canDragInStack || !stackedDragWidgetId || stackedDragWidgetId === widget.id) {
            return;
          }

          event.preventDefault();
          reorderStackedWidget(stackedDragWidgetId, widget.id);
        }}
        onDrop={(event) => {
          if (!canDragInStack || !stackedDragWidgetId || stackedDragWidgetId === widget.id) {
            return;
          }

          event.preventDefault();
          setStackedDragWidgetId(null);
        }}
        onDragEnd={() => {
          setStackedDragWidgetId(null);
        }}
        onDragStart={(event) => {
          if (!canDragInStack) {
            event.preventDefault();
            return;
          }

          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", widget.id);
          setStackedDragWidgetId(widget.id);
        }}
        style={widgetStyle}
      >
        <header
          className={`${styles.widgetHeader} ${styles.widgetHeaderBare} ${isStackedLayout ? styles.widgetHeaderStatic : ""} ${stackedEditMode && canReorderInStack ? styles.widgetHeaderEditable : ""}`}
          onPointerDown={(event) => {
            if (!isStackedLayout) {
              beginInteraction(widget, "move", event);
            }
          }}
        >
          <div className={styles.widgetActions} onPointerDown={(event) => event.stopPropagation()}>
            {widget.type === "note" ? (
              <button
                aria-label="Open note settings"
                className={activeSettingsWidgetId === widget.id ? styles.iconButtonActive : styles.iconButton}
                data-settings-trigger="true"
                onClick={(event) => openSettingsForWidget(widget.id, event)}
                type="button"
                >
                <Icon className={styles.iconSvg} name="settings" />
              </button>
            ) : null}

            {widget.type === "clock" || widget.type === "weather" ? (
              <button
                aria-label="Configure widget"
                className={activeSettingsWidgetId === widget.id ? styles.iconButtonActive : styles.iconButton}
                data-settings-trigger="true"
                onClick={(event) => openSettingsForWidget(widget.id, event)}
                type="button"
              >
                <Icon className={styles.iconSvg} name="settings" />
              </button>
            ) : null}

            {widget.type === "markdown" && isStackedLayout ? (
              <button
                aria-label="Configure widget"
                className={activeSettingsWidgetId === widget.id ? styles.iconButtonActive : styles.iconButton}
                data-settings-trigger="true"
                onClick={(event) => openSettingsForWidget(widget.id, event)}
                type="button"
                >
                <Icon className={styles.iconSvg} name="settings" />
              </button>
            ) : null}

          </div>
        </header>

        <div className={styles.widgetBody}>
          {widget.type === "note" ? (
            <div
              className={`${styles.noteBody} ${isStackedLayout ? styles.noteBodyInteractive : ""} ${stackedVariant?.size === "compact" ? styles.noteBodyCompact : ""} ${stackedVariant?.size === "large" ? styles.noteBodyLarge : ""}`}
              onClick={(event) => {
                if (!isStackedLayout) {
                  return;
                }

                const target = event.target;

                if (target instanceof HTMLElement && target.closest("button, input, textarea, select, a")) {
                  return;
                }

                setOpenInventoryWidgetId(null);
                setOpenContentModalWidgetId(widget.id);
                setTodoCalendarOpen(false);
              }}
            >
              <textarea
                className={styles.noteTextarea}
                onChange={(event) =>
                  replaceTodoLines(widget, selectedTodoDate, splitTodoLines(event.target.value))
                }
                value={noteTodoLines.join("\n")}
              />
              {isMicroSpan ? (
                <button
                  aria-label={`${widget.title} 전체 보기`}
                  className={styles.noteMicroButton}
                  onClick={(event) => {
                    event.stopPropagation();
                    setOpenInventoryWidgetId(null);
                    setOpenContentModalWidgetId(widget.id);
                    setTodoCalendarOpen(false);
                  }}
                  type="button"
                >
                  <span className={styles.noteMicroKicker}>{selectedTodoDateLabel}</span>
                  <span className={styles.noteMicroTitle}>ToDo 리스트</span>
                  <span className={styles.noteMicroHint}>탭해서 확인</span>
                </button>
              ) : (
                <div className={styles.notePreview}>
                  <button
                    className={styles.noteDateButton}
                    onClick={(event) => {
                      event.stopPropagation();
                      setOpenInventoryWidgetId(null);
                      setOpenContentModalWidgetId(widget.id);
                      setTodoCalendarOpen(true);
                    }}
                    type="button"
                  >
                    {selectedTodoDateLabel}
                  </button>
                  <div className={styles.noteChecklist} aria-hidden="true">
                    {noteTodoLines
                    .slice(0, visibleItemCount)
                    .map((line) => (
                    <span className={styles.noteCheckRow} key={line}>
                      <span className={styles.noteBox} />
                      <span>{line}</span>
                    </span>
                  ))}
                    {noteTodoLines.length === 0 ? <span className={styles.noteEmptyHint}>이 날짜의 ToDo가 없어요.</span> : null}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {widget.type === "markdown" ? (
            <div className={`${styles.markdownWidget} ${stackedVariant?.size === "compact" ? styles.markdownWidgetCompact : ""} ${stackedVariant?.size === "large" ? styles.markdownWidgetLarge : ""}`}>
              <textarea
                className={styles.markdownTextarea}
                onChange={(event) =>
                  updateWidget(widget.id, (currentWidget) => {
                    if (currentWidget.type !== "markdown") {
                      return currentWidget;
                    }

                    return {
                      ...currentWidget,
                      source: event.target.value,
                    };
                  })
                }
                value={widget.source}
              />
              {isMicroSpan ? (
                <p className={styles.markdownMicroText}>{getPlainPreviewLines(widget.source)[0]}</p>
              ) : (
                <div className={styles.markdownPreview}>
                  <MiniMarkdown
                    source={
                      isShortSpan
                        ? getPlainPreviewLines(widget.source).slice(0, visibleItemCount).join("\n")
                        : stackedVariant?.size === "compact"
                          ? getPlainPreviewLines(widget.source).slice(0, visibleItemCount).join("\n")
                          : stackedVariant?.size === "medium"
                            ? widget.source.split("\n").slice(0, visibleItemCount + 1).join("\n")
                            : widget.source
                    }
                  />
                </div>
              )}
            </div>
          ) : null}

          {widget.type === "clock" ? (
            (() => {
              const widgetClock = formatClock(displayNow, widget.timezone);
              const clockLayoutMode = getClockLayoutMode(widget.view, stackedPlacement, isStackedLayout);
              const clockClassSuffix = clockLayoutMode === "analogOnly" ? "AnalogOnly" : `${clockLayoutMode[0].toUpperCase()}${clockLayoutMode.slice(1)}`;
              const shouldRenderAnalogClock = clockLayoutMode === "analog" || clockLayoutMode === "analogOnly";
              const shouldRenderDigitalClock = clockLayoutMode !== "analogOnly";
              const analogClockDate = getAnalogClockDate(displayNow, widgetClock);

              return (
                <div
                  className={`${styles.clockCard} ${styles[`clockCard${clockClassSuffix}`]} ${
                    stackedVariant ? styles[`clockCard${stackedVariant.shape[0].toUpperCase()}${stackedVariant.shape.slice(1)}`] : ""
                  }`}
                >
                  {shouldRenderAnalogClock ? (
                    <div className={styles.analogClock} aria-hidden="true">
                      <ReactClock
                        className={styles.analogClockFace}
                        hourHandLength={44}
                        hourHandOppositeLength={8}
                        hourHandWidth={3}
                        hourMarksLength={7}
                        hourMarksWidth={2}
                        locale="ko-KR"
                        minuteHandLength={64}
                        minuteHandOppositeLength={10}
                        minuteHandWidth={2}
                        minuteMarksLength={3}
                        minuteMarksWidth={1}
                        renderNumbers={false}
                        renderSecondHand={isClockLive}
                        secondHandLength={72}
                        secondHandOppositeLength={12}
                        secondHandWidth={1}
                        size="100%"
                        value={isClockLive ? analogClockDate : null}
                      />
                    </div>
                  ) : null}
                  {shouldRenderDigitalClock ? (
                    <div className={styles.digitalClock}>
                      {stackedContentTier === "mini" || stackedContentTier === "detail" || clockLayoutMode === "analog" ? (
                        <p className={styles.clockLocation}>{getClockZoneLabel(widget)}</p>
                      ) : null}
                      <strong className={styles.clockTime}>{widgetClock.time}</strong>
                      {isStackedLayout && stackedContentTier === "detail" && clockLayoutMode === "analog" ? <p className={styles.clockCaption}>{widget.caption}</p> : null}
                    </div>
                  ) : null}
                  {shouldRenderDigitalClock && (stackedContentTier === "summary" || stackedContentTier === "detail") ? <p className={styles.clockDate}>{widgetClock.date}</p> : null}
                </div>
              );
            })()
          ) : null}

          {widget.type === "weather" ? (
            <div
              className={`${styles.weatherCard} ${styles[`weatherCard${(widget.view ?? "summary")[0].toUpperCase()}${(widget.view ?? "summary").slice(1)}`]} ${
                stackedVariant ? styles[`weatherCard${stackedVariant.shape[0].toUpperCase()}${stackedVariant.shape.slice(1)}`] : ""
              } ${stackedVariant?.size === "compact" ? styles.weatherCardCompactVariant : ""}`}
            >
              <div className={styles.weatherTopline}>
                {stackedContentTier !== "glance" ? (
                  <div className={styles.weatherIdentity}>
                    {(widget.view ?? "summary") !== "compact" && stackedContentTier !== "mini" && !isNarrowSpan ? (
                      <div className={styles.weatherIcon} aria-hidden="true">
                        <span className={styles.weatherSun} />
                        <span className={styles.weatherCloud} />
                      </div>
                    ) : null}
                    <div className={styles.weatherCopy}>
                      <p className={styles.weatherLocation}>{widget.location}</p>
                      {stackedContentTier === "summary" || stackedContentTier === "detail" ? <p className={styles.weatherCondition}>{widget.condition}</p> : null}
                    </div>
                  </div>
                ) : null}
                <div className={styles.weatherMetric}>
                  <strong className={styles.weatherTemp}>{widget.temperature}</strong>
                </div>
              </div>
              {(widget.view ?? "summary") !== "compact" && (stackedContentTier === "summary" || stackedContentTier === "detail") && !isShortSpan ? (
                <div className={styles.weatherMetaRow}>
                  <div className={styles.weatherRange}>
                    <span>H {widget.high}</span>
                    <span>L {widget.low}</span>
                  </div>
                  {stackedContentTier === "detail" ? <p className={styles.weatherNote}>{widget.note}</p> : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <button
          aria-label="Resize widget"
          className={`${styles.resizeHandle} ${isStackedLayout ? styles.resizeHandleHidden : ""}`}
          onPointerDown={(event) => {
            event.stopPropagation();
            beginInteraction(widget, "resize", event);
          }}
          type="button"
        />
      </article>
    );
  };
  const stackedGridWidgets = isStackedLayout
    ? stackedGridOrder
        .map((widgetId) => widgets.find((widget) => widget.id === widgetId) ?? null)
        .filter((widget): widget is Widget => widget !== null && widget.type !== "link")
    : [];
  const stackedLinkWidgets = isStackedLayout ? widgets.filter((widget): widget is LinkWidget => widget.type === "link") : [];

  return (
    <main className={`${styles.page} ${themeClassName(theme)}`}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.headerEyebrow}>Personal memo board</p>
          <div className={styles.headerTitleRow}>
            <h1 className={styles.headerTitle}>{dashboardOwnerName}의 보드</h1>
            <p className={styles.headerSubtitle}>{headerDate}</p>
          </div>
          <p className={styles.headerNarrative}>메모, 링크, 시간, 날씨를 한 장의 보드 위에 정리하는 개인 시작 화면</p>
          <div className={styles.headerReferenceRow} aria-label="Design direction">
            <span>Spatial canvas</span>
            <span>Warm paper</span>
            <span>Quiet utility</span>
          </div>
        </div>

        <div className={styles.themeDock}>
          {isStackedLayout ? (
            <button
              aria-pressed={stackedEditMode}
              className={stackedEditMode ? styles.themeButtonActive : styles.themeButton}
              onClick={() => {
                setStackedEditMode((currentValue) => !currentValue);
                setStackedDragWidgetId(null);
              }}
              type="button"
            >
              <Icon className={styles.controlIcon} name="layout" />
              <span className={styles.themeButtonLabel}>Edit</span>
            </button>
          ) : null}
          <button
            aria-expanded={openPanel === "theme"}
            aria-label="Open theme chooser"
            className={openPanel === "theme" ? styles.themeButtonActive : styles.themeButton}
            onClick={() => {
              setOpenPanel((currentPanel) => (currentPanel === "theme" ? null : "theme"));
              setPlacingWidgetType(null);
            }}
            type="button"
          >
            <Icon className={styles.controlIcon} name="theme" />
            <span className={styles.themeButtonLabel}>Theme</span>
          </button>

          {openPanel === "theme" ? (
            <section className={styles.themePanel}>
              <div className={styles.controlSection}>
                <div className={styles.themeGrid}>
                  {themeOptions.map((option) => (
                    <button
                      className={option.mode === theme ? styles.themeCardActive : styles.themeCard}
                      key={option.mode}
                      onClick={() => {
                        startTransition(() => {
                          setTheme(option.mode);
                        });
                        setOpenPanel(null);
                      }}
                      type="button"
                    >
                      <span className={styles.themePreview} aria-hidden="true">
                        {option.swatches.map((swatch) => (
                          <span className={styles.themeSwatch} key={swatch} style={{ background: swatch }} />
                        ))}
                      </span>
                      <span className={styles.themeCardCopy}>
                        <span className={styles.themeCardEyebrow}>{option.eyebrow}</span>
                        <span className={styles.themeCardTitle}>{option.label}</span>
                        <span>{option.description}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </header>

      <span className={styles.saveBadge}>
        <Icon className={styles.statusIcon} name="check" />
        <span>{statusLabel}</span>
      </span>

      <section className={styles.boardFrame}>
        <div
          className={`${styles.board} ${isStackedLayout ? styles.boardStacked : ""}`}
          onPointerDown={(event) => {
            if (isStackedLayout && stackedEditMode && event.target === event.currentTarget) {
              setStackedEditMode(false);
              setStackedDragWidgetId(null);
            }
          }}
          ref={boardRef}
          style={{
            minHeight: isStackedLayout ? undefined : `max(${Math.round(boardHeight)}px, 100dvh)`,
          }}
        >
          {placingWidgetType && !isStackedLayout ? (
            <div
              className={styles.placementLayer}
              onClick={() => placeWidget()}
              onPointerMove={(event) => updatePlacement(event.clientX, event.clientY)}
              onPointerLeave={() => setPlacementPoint(null)}
            >
              {placementPoint && placementSize ? (
                <div
                  className={styles.placementGhost}
                  style={{
                    left: placementPoint.x * boardScale,
                    top: placementPoint.y * boardScale,
                    width: placementSize.width * boardScale,
                    height: placementSize.height * boardScale,
                  }}
                >
                  <Icon className={styles.placementIcon} name={widgetTypeIcons[placingWidgetType]} />
                </div>
              ) : null}
            </div>
          ) : null}

          {isStackedLayout ? (
            <>
              {stackedGridWidgets.map((widget) => renderWidget(widget))}

              {stackedLinkWidgets.length > 0 ? (
                <div className={styles.stackedCompactRail}>
                  {stackedLinkWidgets.map((widget) => renderWidget(widget))}
                </div>
              ) : null}
            </>
          ) : (
            widgets.map((widget) => renderWidget(widget))
          )}

          {activeInventoryWidget ? (
            <section className={styles.linkInventoryPanel} style={inventoryPanelStyle}>
              <header className={styles.linkInventoryHeader}>
                <div>
                  <p className={styles.settingsEyebrow}>Link inventory</p>
                  <h2>{activeInventoryWidget.title}</h2>
                </div>
                <div className={styles.inventoryActions}>
                  <button
                    aria-label="Collect all links into inventory"
                    className={styles.miniIconButton}
                    onClick={() => collectLinksIntoGroup(activeInventoryWidget.id)}
                    type="button"
                  >
                    <Icon className={styles.iconSvg} name="collapse" />
                  </button>
                  <button
                    aria-label="Edit inventory links"
                    className={activeSettingsWidgetId === activeInventoryWidget.id ? styles.iconButtonActive : styles.miniIconButton}
                    data-settings-trigger="true"
                    onClick={(event) => openSettingsForWidget(activeInventoryWidget.id, event)}
                    type="button"
                  >
                    <Icon className={styles.iconSvg} name="settings" />
                  </button>
                  <button
                    aria-label="Close link inventory"
                    className={styles.miniIconButton}
                    onClick={() => setOpenInventoryWidgetId(null)}
                    type="button"
                  >
                    <Icon className={styles.iconSvg} name="check" />
                  </button>
                </div>
              </header>

              <div className={styles.inventoryGrid} data-inventory-grid={activeInventoryWidget.id}>
                {activeInventoryWidget.links.map((link) => {
                  const faviconUrl = getFaviconUrl(link.url);

                  return (
                    <button
                      aria-label={`Drag ${link.label} out of inventory`}
                      className={styles.inventoryLinkButton}
                      data-inventory-link="true"
                      key={link.id}
                      onPointerDown={(event) => {
                        event.preventDefault();
                        setInventoryDrag({
                          groupId: activeInventoryWidget.id,
                          link,
                          pointerX: event.clientX,
                          pointerY: event.clientY,
                        });
                      }}
                      title={link.label}
                      type="button"
                    >
                      <span className={`${styles.linkMark} ${styles.linkMarkLarge} ${styles[`linkTone${link.tone[0].toUpperCase()}${link.tone.slice(1)}`]}`}>
                        <span className={styles.linkFallbackMark}>{link.mark}</span>
                        {faviconUrl ? (
                          <img
                            alt=""
                            className={styles.linkFavicon}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                            src={faviconUrl}
                          />
                        ) : null}
                      </span>
                      <span>{link.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                aria-label="Resize link inventory"
                className={`${styles.resizeHandle} ${styles.inventoryResizeHandle} ${isStackedLayout ? styles.resizeHandleHidden : ""}`}
                onPointerDown={(event) => beginInventoryResize(activeInventoryWidget, event)}
                type="button"
              />
            </section>
          ) : null}

          {activeContentModalWidget ? (
            <div className={styles.contentModalBackdrop} onPointerDown={closeTodoModal}>
              <section
                aria-labelledby="todo-modal-title"
                aria-modal="true"
                className={`${styles.linkInventoryPanel} ${styles.contentModalPanel} ${todoCalendarOpen ? styles.contentModalPanelWithCalendar : ""}`}
                onPointerDown={(event) => event.stopPropagation()}
                role="dialog"
              >
                <header className={styles.linkInventoryHeader}>
                  <div>
                    <button
                      aria-expanded={todoCalendarOpen}
                      className={styles.contentModalDateButton}
                      onClick={() => setTodoCalendarOpen((isOpen) => !isOpen)}
                      type="button"
                    >
                      {selectedTodoDateLabel}
                    </button>
                    <h2 id="todo-modal-title">ToDo 리스트</h2>
                  </div>
                  <div className={styles.inventoryActions}>
                    <button
                      aria-label="Close todo details"
                      className={styles.miniIconButton}
                      onClick={closeTodoModal}
                      type="button"
                    >
                      <Icon className={styles.iconSvg} name="check" />
                    </button>
                  </div>
                </header>

                {todoCalendarOpen ? (
                  <section className={styles.contentModalCalendarExpansion} aria-label="ToDo 날짜 선택">
                    <button
                      aria-label="Collapse date picker"
                      className={styles.calendarCollapseButton}
                      onClick={() => setTodoCalendarOpen(false)}
                      type="button"
                    >
                      <Icon className={styles.iconSvg} name="collapse" />
                    </button>
                    <DayPicker
                      aria-label="ToDo 날짜 선택"
                      className={styles.todoDatePicker}
                      fixedWeeks
                      locale={ko}
                      mode="single"
                      modifiers={{
                        hasTodo: (date) => getTodoLines(activeContentModalWidget, formatDateKey(date)).length > 0,
                      }}
                      modifiersClassNames={{
                        hasTodo: styles.todoDateHasItems,
                      }}
                      month={monthFromKey(todoCalendarMonth)}
                      navLayout="around"
                      onMonthChange={(month) => setTodoCalendarMonth(formatMonthKey(month))}
                      onSelect={(date) => {
                        if (date) {
                          selectTodoDate(formatDateKey(date));
                        }
                      }}
                      selected={dateFromKey(selectedTodoDate)}
                      showOutsideDays
                      weekStartsOn={0}
                    />
                  </section>
                ) : null}

                <div className={styles.contentModalList}>
                  {getTodoLines(activeContentModalWidget)
                    .map((line, index) => {
                      const todoKey = getTodoCheckKey(activeContentModalWidget.id, selectedTodoDate, line, index);
                      const isChecked = todoChecks[todoKey] ?? false;

                      return (
                        <label className={styles.contentModalRow} key={todoKey}>
                          <input
                            checked={isChecked}
                            className={styles.contentModalCheckbox}
                            onChange={(event) =>
                              setTodoChecks((currentChecks) => ({
                                ...currentChecks,
                                [todoKey]: event.target.checked,
                              }))
                            }
                            type="checkbox"
                          />
                          <span className={styles.contentModalCheckmark} aria-hidden="true" />
                          <span className={isChecked ? styles.contentModalTextDone : styles.contentModalText}>{line}</span>
                        </label>
                      );
                    })}
                  {getTodoLines(activeContentModalWidget).length === 0 ? (
                    <p className={styles.contentModalEmpty}>이 날짜에는 아직 ToDo가 없어요.</p>
                  ) : null}
                </div>

                <form
                  className={styles.contentModalAddForm}
                  onSubmit={(event) => {
                    event.preventDefault();
                    addTodoItem(activeContentModalWidget);
                  }}
                >
                  <input
                    aria-label="새 ToDo 항목"
                    className={styles.contentModalAddInput}
                    onChange={(event) => setNewTodoText(event.target.value)}
                    value={newTodoText}
                  />
                  <button className={styles.contentModalAddButton} disabled={!newTodoText.trim()} type="submit">
                    추가
                  </button>
                </form>
              </section>
            </div>
          ) : null}

          {inventoryDrag ? (
            <div
              className={styles.inventoryDragGhost}
              style={{
                left: inventoryDrag.pointerX,
                top: inventoryDrag.pointerY,
              }}
            >
              <span>{inventoryDrag.link.mark}</span>
            </div>
          ) : null}
        </div>
      </section>

      {activeSettingsWidget ? (
        <section
          className={styles.settingsPopover}
          data-settings-popover="true"
          onPointerDown={(event) => event.stopPropagation()}
          style={settingsPopoverStyle}
        >
          <header className={styles.settingsPopoverHeader}>
            <div>
              <p className={styles.settingsEyebrow}>Widget settings</p>
              <h2>{activeSettingsWidget.title}</h2>
            </div>
            <button
              aria-label="Close settings"
              className={styles.miniIconButton}
              onClick={() => setActiveSettingsWidgetId(null)}
              type="button"
            >
              <Icon className={styles.iconSvg} name="check" />
            </button>
          </header>

          {activeSettingsWidget.type === "note" ? (
            <div className={styles.settingsSection}>
              <p className={styles.settingsLabel}>Tone</p>
              <div className={styles.noteTonePopoverInline}>
                {(["paper", "cream", "sage"] as const).map((tone) => (
                  <button
                    aria-label={`${tone} tone`}
                    className={activeSettingsWidget.noteTone === tone ? styles.noteToneActive : styles.noteToneButton}
                    key={tone}
                    onClick={() => setNoteTone(activeSettingsWidget.id, tone)}
                    type="button"
                  >
                    <span className={`${styles.toneDot} ${styles[`toneDot${tone[0].toUpperCase()}${tone.slice(1)}`]}`} />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeSettingsWidget.type === "link" ? (
            <div className={styles.settingsSection}>
              <label className={styles.settingsField}>
                <span>Label</span>
                <input
                  className={styles.linkInput}
                  onChange={(event) => updateLink(activeSettingsWidget.id, activeSettingsWidget.id, { label: event.target.value })}
                  value={activeSettingsWidget.label}
                />
              </label>
              <label className={styles.settingsField}>
                <span>URL</span>
                <input
                  className={styles.linkInput}
                  onChange={(event) => updateLink(activeSettingsWidget.id, activeSettingsWidget.id, { url: event.target.value })}
                  value={activeSettingsWidget.url}
                />
              </label>
              <a className={styles.settingsOpenLink} href={activeSettingsWidget.url} rel="noreferrer" target="_blank">
                <Icon className={styles.iconSvg} name="open" />
                Open link
              </a>
            </div>
          ) : null}

          {activeSettingsWidget.type === "linkGroup" ? (
            <div className={styles.settingsSection}>
              <div className={styles.linkEditorRows}>
                {activeSettingsWidget.links.map((link) => (
                  <div className={styles.linkEditorRow} key={link.id}>
                    <input
                      aria-label={`${link.label} label`}
                      className={styles.linkInput}
                      onChange={(event) => updateLink(activeSettingsWidget.id, link.id, { label: event.target.value })}
                      value={link.label}
                    />
                    <input
                      aria-label={`${link.label} URL`}
                      className={styles.linkInput}
                      onChange={(event) => updateLink(activeSettingsWidget.id, link.id, { url: event.target.value })}
                      value={link.url}
                    />
                    <button
                      aria-label={`Remove ${link.label}`}
                      className={styles.miniIconButton}
                      onClick={() => removeLink(activeSettingsWidget.id, link.id)}
                      type="button"
                    >
                      <Icon className={styles.iconSvg} name="trash" />
                    </button>
                  </div>
                ))}
              </div>
              <button className={styles.inlineButton} onClick={() => addLink(activeSettingsWidget.id)} type="button">
                <Icon className={styles.iconSvg} name="add" />
                Add link
              </button>
            </div>
          ) : null}

          {activeSettingsWidget.type === "clock" ? (
            <div className={styles.settingsSection}>
              <label className={styles.settingsField}>
                <span>Zone</span>
                <select
                  className={styles.selectInput}
                  onChange={(event) =>
                    updateWidget(activeSettingsWidget.id, (currentWidget) => {
                      if (currentWidget.type !== "clock") {
                        return currentWidget;
                      }

                      const selected = clockZones.find((zone) => zone.value === event.target.value);

                      return withMinimumSize({
                        ...currentWidget,
                        timezone: event.target.value,
                        timezoneLabel: selected?.label ?? currentWidget.timezoneLabel,
                      });
                    })
                  }
                  value={activeSettingsWidget.timezone ?? "local"}
                >
                  {clockZones.map((zone) => (
                    <option key={zone.value} value={zone.value}>
                      {zone.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className={styles.viewButtonGroup}>
                {(["analog", "digital", "compact"] as const).map((view) => (
                  <button
                    className={(activeSettingsWidget.view ?? "analog") === view ? styles.viewButtonActive : styles.viewButton}
                    key={view}
                    onClick={() => setClockView(activeSettingsWidget.id, view)}
                    type="button"
                  >
                    {view}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {activeSettingsWidget.type === "weather" ? (
            <div className={styles.settingsSection}>
              <label className={styles.settingsField}>
                <span>City</span>
                <select
                  className={styles.selectInput}
                  onChange={(event) => applyWeatherProfile(activeSettingsWidget.id, event.target.value)}
                  value={weatherProfiles.some((profile) => profile.location === activeSettingsWidget.location) ? activeSettingsWidget.location : ""}
                >
                  <option value="">Custom</option>
                  {weatherProfiles.map((profile) => (
                    <option key={profile.location} value={profile.location}>
                      {profile.location}
                    </option>
                  ))}
                </select>
              </label>
              <label className={styles.settingsField}>
                <span>Location</span>
                <input
                  className={styles.linkInput}
                  onChange={(event) =>
                    updateWidget(activeSettingsWidget.id, (currentWidget) => {
                      if (currentWidget.type !== "weather") {
                        return currentWidget;
                      }

                      return {
                        ...currentWidget,
                        location: event.target.value,
                      };
                    })
                  }
                  value={activeSettingsWidget.location}
                />
              </label>
              <div className={styles.weatherFieldGrid}>
                <label className={styles.settingsField}>
                  <span>Condition</span>
                  <input
                    className={styles.linkInput}
                    onChange={(event) =>
                      updateWidget(activeSettingsWidget.id, (currentWidget) => {
                        if (currentWidget.type !== "weather") {
                          return currentWidget;
                        }

                        return {
                          ...currentWidget,
                          condition: event.target.value,
                        };
                      })
                    }
                    value={activeSettingsWidget.condition}
                  />
                </label>
                <label className={styles.settingsField}>
                  <span>Temp</span>
                  <input
                    className={styles.linkInput}
                    onChange={(event) =>
                      updateWidget(activeSettingsWidget.id, (currentWidget) => {
                        if (currentWidget.type !== "weather") {
                          return currentWidget;
                        }

                        return {
                          ...currentWidget,
                          temperature: event.target.value,
                        };
                      })
                    }
                    value={activeSettingsWidget.temperature}
                  />
                </label>
              </div>
              <div className={styles.viewButtonGroup}>
                {(["summary", "detail", "compact"] as const).map((view) => (
                  <button
                    className={(activeSettingsWidget.view ?? "summary") === view ? styles.viewButtonActive : styles.viewButton}
                    key={view}
                    onClick={() => setWeatherView(activeSettingsWidget.id, view)}
                    type="button"
                  >
                    {view}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {isStackedLayout && activeSettingsWidget.type !== "link" && activeSettingsWidget.type !== "linkGroup" ? (
            <div className={styles.settingsSection}>
              <p className={styles.settingsLabel}>Size</p>
              <div className={styles.viewButtonGroup}>
                {STACKED_SPAN_PRESETS.map((preset) => {
                  const currentPlacement = resolvedStackedGrid.placements[activeSettingsWidget.id] ?? null;
                  const isActive =
                    currentPlacement?.colSpan === preset.colSpan &&
                    currentPlacement?.rowSpan === preset.rowSpan;

                  return (
                    <button
                      className={isActive ? styles.viewButtonActive : styles.viewButton}
                      key={preset.label}
                      onClick={() => setStackedWidgetSpan(activeSettingsWidget.id, preset.colSpan, preset.rowSpan)}
                      type="button"
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className={styles.settingsDangerRow}>
            <button
              aria-label="Delete widget"
              className={styles.settingsRemoveButton}
              onClick={() => {
                removeWidget(activeSettingsWidget.id);
                setActiveSettingsWidgetId(null);
              }}
              type="button"
            >
              <span aria-hidden="true">-</span>
            </button>
          </div>
        </section>
      ) : null}

      <div className={styles.floatingAddDock}>
        {openPanel === "widgets" ? (
          <div className={styles.floatingAddPanel}>
            <div className={styles.actionGrid}>
              {addableWidgetTypes.map((widgetType) => (
                <span className={styles.widgetPickerItem} key={widgetType.type}>
                  <button
                    aria-describedby={`widget-tooltip-${widgetType.type}`}
                    aria-label={widgetType.label}
                    className={styles.widgetPickerButton}
                    onClick={() => beginPlacement(widgetType.type)}
                    title={widgetType.tooltip}
                    type="button"
                  >
                    <Icon className={styles.widgetPickerIcon} name={widgetTypeIcons[widgetType.type]} />
                  </button>
                  <span className={styles.widgetTooltip} id={`widget-tooltip-${widgetType.type}`} role="tooltip">
                    {widgetType.tooltip}
                  </span>
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <button
          aria-expanded={openPanel === "widgets"}
          aria-label="Add widget"
          className={openPanel === "widgets" ? styles.floatingAddButtonActive : styles.floatingAddButton}
          onClick={() => {
            setOpenPanel((currentPanel) => (currentPanel === "widgets" ? null : "widgets"));
            setPlacingWidgetType(null);
          }}
          type="button"
        >
          <Icon className={styles.controlIcon} name="add" />
        </button>
      </div>
    </main>
  );
}
