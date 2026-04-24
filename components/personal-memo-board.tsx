"use client";

import { startTransition, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { MiniMarkdown } from "./mini-markdown";
import styles from "./personal-memo-board.module.css";

type ThemeMode = "cork" | "desk" | "focus" | "canvas";

type BaseWidget = {
  id: string;
  type: "note" | "links" | "markdown" | "clock" | "weather";
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type NoteWidget = BaseWidget & {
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

type LinksWidget = BaseWidget & {
  type: "links";
  links: LinkItem[];
};

type MarkdownWidget = BaseWidget & {
  type: "markdown";
  source: string;
};

type ClockWidget = BaseWidget & {
  type: "clock";
  timezoneLabel: string;
  caption: string;
};

type WeatherWidget = BaseWidget & {
  type: "weather";
  location: string;
  condition: string;
  temperature: string;
  high: string;
  low: string;
  note: string;
};

type Widget = NoteWidget | LinksWidget | MarkdownWidget | ClockWidget | WeatherWidget;

type StoredState = {
  theme: ThemeMode;
  widgets: Widget[];
};

type InteractionState = {
  widgetId: string;
  mode: "move" | "resize";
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
  | "sliders";

const STORAGE_KEY = "personal-memo-board/v7";
const BOARD_BASE_WIDTH = 1360;
const BOARD_STACK_BREAKPOINT = 980;
const BOARD_TOP_SAFE_ZONE = 92;

const themeLabels: Record<ThemeMode, string> = {
  cork: "Refined cork",
  desk: "Clean desk",
  focus: "Minimal focus",
  canvas: "Modular canvas",
};

const themeModes = Object.keys(themeLabels) as ThemeMode[];

const addableWidgetTypes: Array<{ type: Widget["type"]; label: string; tooltip: string }> = [
  { type: "note", label: "Add note", tooltip: "짧은 메모를 붙이는 위젯" },
  { type: "links", label: "Add links", tooltip: "자주 여는 링크 바로가기 모음" },
  { type: "markdown", label: "Add markdown", tooltip: "마크다운 글을 편집하고 미리보는 카드" },
  { type: "clock", label: "Add clock", tooltip: "현재 시간을 크게 보여주는 시계" },
  { type: "weather", label: "Add weather", tooltip: "날씨와 기온을 한눈에 보는 카드" },
];

const widgetTypeIcons: Record<Widget["type"], IconName> = {
  note: "note",
  links: "links",
  markdown: "markdown",
  clock: "clock",
  weather: "weather",
};

const dashboardOwnerName = "시현";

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
    id: "links-core",
    type: "links",
    title: "Links",
    links: starterLinks,
    x: 368,
    y: BOARD_TOP_SAFE_ZONE + 4,
    width: 430,
    height: 244,
  },
  {
    id: "clock-main",
    type: "clock",
    title: "Clock",
    timezoneLabel: "Local",
    caption: "05.24    Fri",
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

function getMinimumSize(type: Widget["type"]) {
  switch (type) {
    case "clock":
    case "weather":
      return { width: 220, height: 180 };
    case "links":
      return { width: 330, height: 210 };
    case "markdown":
      return { width: 320, height: 260 };
    case "note":
    default:
      return { width: 240, height: 220 };
  }
}

function formatClock(now: Date) {
  return {
    time: new Intl.DateTimeFormat("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(now),
    date: new Intl.DateTimeFormat("ko-KR", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(now),
  };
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

  if (type === "links") {
    return { width: 430, height: 244 };
  }

  if (type === "markdown") {
    return { width: 360, height: 280 };
  }

  if (type === "clock") {
    return { width: 250, height: 190 };
  }

  return { width: 248, height: 190 };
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

  if (type === "links") {
    return {
      id: createId("links"),
      type: "links",
      title: "Links",
      links: starterLinks.map((link) => ({ ...link, id: createId(link.id) })),
      x,
      y,
      width: 430,
      height: 244,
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
      timezoneLabel: "Local time",
      caption: "A small ritual for starting the day.",
      x,
      y,
      width: 250,
      height: 190,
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
    x,
    y,
    width: 248,
    height: 190,
  };
}

function themeClassName(theme: ThemeMode) {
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

export function PersonalMemoBoard() {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<InteractionState | null>(null);
  const hasHydratedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);
  const [theme, setTheme] = useState<ThemeMode>("cork");
  const [widgets, setWidgets] = useState<Widget[]>(initialWidgets);
  const [activeWidgetId, setActiveWidgetId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState("Starter board loaded.");
  const [now, setNow] = useState<Date | null>(null);
  const [boardWidth, setBoardWidth] = useState(BOARD_BASE_WIDTH);
  const [openPanel, setOpenPanel] = useState<"theme" | "widgets" | null>(null);
  const [openNoteSettingsId, setOpenNoteSettingsId] = useState<string | null>(null);
  const [placingWidgetType, setPlacingWidgetType] = useState<Widget["type"] | null>(null);
  const [placementPoint, setPlacementPoint] = useState<PlacementPoint | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StoredState;
        if (isThemeMode(parsed.theme) && parsed.widgets) {
          startTransition(() => {
            setTheme(parsed.theme);
            setWidgets(parsed.widgets);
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
      } satisfies StoredState),
    );
    setSaveStatus("Saved locally.");

    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      setSaveStatus("All changes saved locally.");
    }, 1200);
  }, [theme, widgets]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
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

          const minimumSize = getMinimumSize(widget.type);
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

    const handlePointerUp = () => {
      interactionRef.current = null;
      setActiveWidgetId(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [boardWidth]);

  function beginInteraction(widget: Widget, mode: InteractionState["mode"], event: ReactPointerEvent) {
    if (boardWidth <= BOARD_STACK_BREAKPOINT || event.button !== 0) {
      return;
    }

    event.preventDefault();
    setOpenNoteSettingsId(null);
    interactionRef.current = {
      widgetId: widget.id,
      mode,
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      startX: widget.x,
      startY: widget.y,
      startWidth: widget.width,
      startHeight: widget.height,
    };
    setActiveWidgetId(widget.id);
  }

  function updateWidget(widgetId: string, mutate: (widget: Widget) => Widget) {
    setWidgets((currentWidgets) =>
      currentWidgets.map((widget) => (widget.id === widgetId ? mutate(widget) : widget)),
    );
  }

  function removeWidget(widgetId: string) {
    setWidgets((currentWidgets) => currentWidgets.filter((widget) => widget.id !== widgetId));
    setOpenNoteSettingsId((currentWidgetId) => (currentWidgetId === widgetId ? null : currentWidgetId));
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
    setOpenNoteSettingsId(null);
    setPlacingWidgetType(type);
    setPlacementPoint(null);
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
    setOpenNoteSettingsId(null);
  }

  const isStackedLayout = boardWidth <= BOARD_STACK_BREAKPOINT;
  const boardScale = isStackedLayout ? 1 : Math.min(1, boardWidth / BOARD_BASE_WIDTH);
  const boardHeight = Math.max(720, ...widgets.map((widget) => widget.y + widget.height + 48)) * boardScale;
  const displayNow = now ?? new Date(0);
  const isClockLive = now !== null;
  const clock = formatClock(displayNow);
  const hourAngle = isClockLive ? ((displayNow.getHours() % 12) + displayNow.getMinutes() / 60) * 30 : 0;
  const minuteAngle = isClockLive ? displayNow.getMinutes() * 6 : 0;
  const secondAngle = isClockLive ? displayNow.getSeconds() * 6 : 0;
  const statusLabel = compactStatusLabel(saveStatus);
  const placementSize = placingWidgetType ? getWidgetStarterSize(placingWidgetType) : null;

  return (
    <main className={`${styles.page} ${themeClassName(theme)}`}>
      <header className={styles.pageHeader}>
        <div className={styles.headerCopy}>
          <p className={styles.headerEyebrow}>Personal dashboard</p>
          <div className={styles.headerTitleRow}>
            <h1 className={styles.headerTitle}>{dashboardOwnerName} 님, 안녕하세요.</h1>
            <p className={styles.headerSubtitle}>Morning board</p>
          </div>
        </div>

        <div className={styles.themeDock}>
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
                <div className={styles.segmentedControl}>
                  {themeModes.map((mode) => (
                    <button
                      className={mode === theme ? styles.segmentActive : styles.segment}
                      key={mode}
                      onClick={() => {
                        startTransition(() => {
                          setTheme(mode);
                        });
                        setOpenPanel(null);
                      }}
                      type="button"
                    >
                      <Icon className={styles.pillIcon} name="theme" />
                      {themeLabels[mode]}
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

          {widgets.map((widget) => {
            const widgetClassName = `${styles.widget} ${activeWidgetId === widget.id ? styles.widgetActive : ""} ${
              widget.type === "note" ? styles[`noteTone${widget.noteTone[0].toUpperCase()}${widget.noteTone.slice(1)}`] : ""
            }`;
            const widgetStyle = isStackedLayout
              ? undefined
              : {
                  left: widget.x * boardScale,
                  top: widget.y * boardScale,
                  width: widget.width * boardScale,
                  height: widget.height * boardScale,
                };

            if (widget.type === "links") {
              return (
                <article className={widgetClassName} key={widget.id} style={widgetStyle}>
                  <header
                    className={`${styles.widgetHeader} ${styles.widgetHeaderCompact} ${isStackedLayout ? styles.widgetHeaderStatic : ""}`}
                    onPointerDown={(event) => beginInteraction(widget, "move", event)}
                  >
                    <input
                      aria-label="Widget title"
                      className={styles.widgetTitleInput}
                      onChange={(event) =>
                        updateWidget(widget.id, (currentWidget) => ({
                          ...currentWidget,
                          title: event.target.value,
                        }))
                      }
                      value={widget.title}
                    />
                    <button
                      aria-label="Remove widget"
                      className={styles.iconButton}
                      onClick={() => removeWidget(widget.id)}
                      onPointerDown={(event) => event.stopPropagation()}
                      type="button"
                    >
                      <Icon className={styles.iconSvg} name="trash" />
                    </button>
                  </header>
                  <div className={styles.linksGrid}>
                    {widget.links.map((link) => (
                      <a
                        aria-label={`Open ${link.label}`}
                        className={styles.linkTile}
                        href={link.url}
                        key={link.id}
                        rel="noreferrer"
                        target="_blank"
                        title={link.label}
                      >
                        <span className={`${styles.linkMark} ${styles[`linkTone${link.tone[0].toUpperCase()}${link.tone.slice(1)}`]}`}>
                          {link.mark}
                        </span>
                        <span className={styles.linkLabel}>{link.label}</span>
                      </a>
                    ))}
                  </div>
                </article>
              );
            }

            return (
              <article className={widgetClassName} key={widget.id} style={widgetStyle}>
              <header
                className={`${styles.widgetHeader} ${isStackedLayout ? styles.widgetHeaderStatic : ""}`}
                onPointerDown={(event) => beginInteraction(widget, "move", event)}
              >
                <input
                  aria-label="Widget title"
                  className={styles.widgetTitleInput}
                  onChange={(event) =>
                    updateWidget(widget.id, (currentWidget) => ({
                      ...currentWidget,
                      title: event.target.value,
                    }))
                  }
                  value={widget.title}
                />
                <div className={styles.widgetActions} onPointerDown={(event) => event.stopPropagation()}>
                  {widget.type === "note" ? (
                    <div className={styles.noteSettingsMenu}>
                      <button
                        aria-label="Open note settings"
                        className={styles.iconButton}
                        onClick={() => {
                          setOpenNoteSettingsId((currentWidgetId) => (currentWidgetId === widget.id ? null : widget.id));
                        }}
                        type="button"
                      >
                        <Icon className={styles.iconSvg} name="palette" />
                      </button>

                      {openNoteSettingsId === widget.id ? (
                        <div className={styles.noteTonePopover}>
                          {(["paper", "cream", "sage"] as const).map((tone) => (
                            <button
                              className={widget.noteTone === tone ? styles.noteToneActive : styles.noteToneButton}
                              key={tone}
                              onClick={() => setNoteTone(widget.id, tone)}
                              aria-label={`${tone} tone`}
                              type="button"
                            >
                              <span className={`${styles.toneDot} ${styles[`toneDot${tone[0].toUpperCase()}${tone.slice(1)}`]}`} />
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <button
                    aria-label="Remove widget"
                    className={styles.iconButton}
                    onClick={() => removeWidget(widget.id)}
                    type="button"
                  >
                    <Icon className={styles.iconSvg} name="trash" />
                  </button>
                </div>
              </header>

              <div className={styles.widgetBody}>
                {widget.type === "note" ? (
                  <div className={styles.noteBody}>
                    <textarea
                      className={styles.noteTextarea}
                      onChange={(event) =>
                        updateWidget(widget.id, (currentWidget) => {
                          if (currentWidget.type !== "note") {
                            return currentWidget;
                          }

                          return {
                            ...currentWidget,
                            body: event.target.value,
                          };
                        })
                      }
                      value={widget.body}
                    />
                    <div className={styles.noteChecklist} aria-hidden="true">
                      {widget.body.split("\n").filter(Boolean).map((line) => (
                        <span className={styles.noteCheckRow} key={line}>
                          <span className={styles.noteBox} />
                          <span>{line}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {widget.type === "markdown" ? (
                  <div className={styles.markdownWidget}>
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
                    <div className={styles.markdownPreview}>
                      <MiniMarkdown source={widget.source} />
                    </div>
                  </div>
                ) : null}

                {widget.type === "clock" ? (
                  <div className={styles.clockCard}>
                    <div className={styles.analogClock} aria-hidden="true">
                      {Array.from({ length: 12 }, (_, index) => (
                        <span
                          className={styles.clockTick}
                          key={index}
                          style={{ transform: `rotate(${index * 30}deg) translateY(-4.3rem)` }}
                        />
                      ))}
                      {isClockLive ? (
                        <>
                          <span className={styles.clockHandHour} style={{ transform: `rotate(${hourAngle}deg)` }} />
                          <span className={styles.clockHandMinute} style={{ transform: `rotate(${minuteAngle}deg)` }} />
                          <span className={styles.clockHandSecond} style={{ transform: `rotate(${secondAngle}deg)` }} />
                          <span className={styles.clockPin} />
                        </>
                      ) : null}
                    </div>
                    <div className={styles.digitalClock}>
                      <strong className={styles.clockTime}>{clock.time}</strong>
                      <p className={styles.clockCaption}>{widget.caption}</p>
                    </div>
                    <p className={styles.clockDate}>{clock.date}</p>
                  </div>
                ) : null}

                {widget.type === "weather" ? (
                  <div className={styles.weatherCard}>
                    <div className={styles.weatherHeader}>
                      <div className={styles.weatherIcon} aria-hidden="true">
                        <span className={styles.weatherSun} />
                        <span className={styles.weatherCloud} />
                      </div>
                      <div>
                        <p className={styles.weatherLocation}>{widget.location}</p>
                        <p className={styles.weatherCondition}>{widget.condition}</p>
                      </div>
                      <strong className={styles.weatherTemp}>{widget.temperature}</strong>
                    </div>
                    <div className={styles.weatherRange}>
                      <span>H {widget.high}</span>
                      <span>L {widget.low}</span>
                    </div>
                    <p className={styles.weatherNote}>{widget.note}</p>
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
          })}
        </div>
      </section>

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
