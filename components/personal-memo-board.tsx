"use client";

import { startTransition, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { MiniMarkdown } from "./mini-markdown";
import styles from "./personal-memo-board.module.css";

type ThemeMode = "cork" | "desk" | "focus";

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

type LinksWidget = BaseWidget & {
  type: "links";
  links: Array<{
    id: string;
    label: string;
    url: string;
  }>;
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

const STORAGE_KEY = "personal-memo-board/v1";

const themeLabels: Record<ThemeMode, string> = {
  cork: "Cork board",
  desk: "Clean desk",
  focus: "Minimal focus",
};

const addableWidgetTypes: Array<{ type: Widget["type"]; label: string }> = [
  { type: "note", label: "Add note" },
  { type: "links", label: "Add links" },
  { type: "markdown", label: "Add markdown" },
  { type: "clock", label: "Add clock" },
  { type: "weather", label: "Add weather" },
];

const initialWidgets: Widget[] = [
  {
    id: "note-welcome",
    type: "note",
    title: "Today",
    body: "Pay electricity bill\nSketch a cleaner mobile layout\nPin three links you actually use every morning",
    noteTone: "paper",
    x: 40,
    y: 56,
    width: 290,
    height: 238,
  },
  {
    id: "links-core",
    type: "links",
    title: "Quick links",
    links: [
      { id: "mail", label: "Mail", url: "https://mail.google.com" },
      { id: "calendar", label: "Calendar", url: "https://calendar.google.com" },
      { id: "music", label: "Focus playlist", url: "https://music.youtube.com" },
    ],
    x: 370,
    y: 56,
    width: 310,
    height: 232,
  },
  {
    id: "clock-main",
    type: "clock",
    title: "Clock",
    timezoneLabel: "Seoul",
    caption: "Open calm. Pick one thing. Start.",
    x: 726,
    y: 48,
    width: 270,
    height: 210,
  },
  {
    id: "weather-main",
    type: "weather",
    title: "Weather",
    location: "Seoul",
    condition: "Partly cloudy",
    temperature: "18°",
    high: "21°",
    low: "12°",
    note: "Light jacket morning, bright afternoon.",
    x: 1018,
    y: 78,
    width: 258,
    height: 210,
  },
  {
    id: "markdown-board",
    type: "markdown",
    title: "Pinned markdown",
    source: "# Start page\nKeep the first screen quiet.\n\n- One strong action\n- Notes you will actually read\n- Links you open every day\n\n> Personal boards should feel owned, not administered.\n\nVisit [OpenAI](https://openai.com) later.",
    x: 228,
    y: 336,
    width: 544,
    height: 322,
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
      return { width: 250, height: 210 };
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
      title: "Fresh links",
      links: [
        { id: createId("link"), label: "Favorite place", url: "https://example.com" },
        { id: createId("link"), label: "Another shortcut", url: "https://example.org" },
      ],
      x,
      y,
      width: 290,
      height: 240,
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

  return styles.cork;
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
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StoredState;
        if (parsed.theme && parsed.widgets) {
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
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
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
      const deltaX = event.clientX - interaction.startPointerX;
      const deltaY = event.clientY - interaction.startPointerY;

      setWidgets((currentWidgets) =>
        currentWidgets.map((widget) => {
          if (widget.id !== interaction.widgetId) {
            return widget;
          }

          if (interaction.mode === "move") {
            const nextX = clamp(interaction.startX + deltaX, 0, Math.max(boardRect.width - widget.width, 0));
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
            Math.max(boardRect.width - interaction.startX, minimumSize.width),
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
  }, []);

  function beginInteraction(widget: Widget, mode: InteractionState["mode"], event: ReactPointerEvent) {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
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
  }

  function addWidget(type: Widget["type"]) {
    setWidgets((currentWidgets) => [...currentWidgets, makeWidget(type, currentWidgets.length)]);
    setSaveStatus(`${type} widget added.`);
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

  const boardHeight = Math.max(
    880,
    ...widgets.map((widget) => widget.y + widget.height + 64),
  );
  const clock = formatClock(now);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Personal homepage prototype</p>
          <h1 className={styles.heroTitle}>Your memo board should feel lived in, not administered.</h1>
          <p className={styles.heroBody}>
            This first slice focuses on the board itself: movable widgets, tactile themes, inline note editing,
            markdown cards, and local persistence.
          </p>
        </div>

        <div className={styles.heroPanel}>
          <div className={styles.heroRow}>
            <span className={styles.heroLabel}>Theme</span>
            <div className={styles.segmentedControl}>
              {Object.entries(themeLabels).map(([mode, label]) => (
                <button
                  className={mode === theme ? styles.segmentActive : styles.segment}
                  key={mode}
                  onClick={() => {
                    startTransition(() => {
                      setTheme(mode as ThemeMode);
                    });
                  }}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.heroRow}>
            <span className={styles.heroLabel}>Add widget</span>
            <div className={styles.actionRow}>
              {addableWidgetTypes.map((widgetType) => (
                <button
                  className={styles.actionButton}
                  key={widgetType.type}
                  onClick={() => addWidget(widgetType.type)}
                  type="button"
                >
                  {widgetType.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.metaStrip}>
            <div>
              <span className={styles.metaLabel}>Status</span>
              <strong>{saveStatus}</strong>
            </div>
            <div>
              <span className={styles.metaLabel}>Next slice</span>
              <strong>Google auth, live weather, cloud sync</strong>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.boardFrame}>
        <div className={`${styles.board} ${themeClassName(theme)}`} ref={boardRef} style={{ minHeight: boardHeight }}>
          <div className={styles.boardToprail}>
            <div>
              <p className={styles.boardKicker}>Board view</p>
              <h2 className={styles.boardTitle}>Morning board</h2>
            </div>
            <p className={styles.boardNote}>Drag cards by the header, resize them from the corner, and edits save locally.</p>
          </div>

          {widgets.map((widget) => (
            <article
              className={`${styles.widget} ${activeWidgetId === widget.id ? styles.widgetActive : ""} ${
                widget.type === "note" ? styles[`noteTone${widget.noteTone[0].toUpperCase()}${widget.noteTone.slice(1)}`] : ""
              }`}
              key={widget.id}
              style={{
                left: widget.x,
                top: widget.y,
                width: widget.width,
                height: widget.height,
              }}
            >
              <header
                className={styles.widgetHeader}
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
                  className={styles.removeButton}
                  onClick={() => removeWidget(widget.id)}
                  type="button"
                >
                  Remove
                </button>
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
                    <div className={styles.noteToneRow}>
                      {(["paper", "cream", "sage"] as const).map((tone) => (
                        <button
                          className={widget.noteTone === tone ? styles.noteToneActive : styles.noteToneButton}
                          key={tone}
                          onClick={() => setNoteTone(widget.id, tone)}
                          type="button"
                        >
                          {tone}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {widget.type === "links" ? (
                  <div className={styles.linksBody}>
                    {widget.links.map((link) => (
                      <div className={styles.linkEditor} key={link.id}>
                        <input
                          className={styles.linkInput}
                          onChange={(event) =>
                            updateWidget(widget.id, (currentWidget) => {
                              if (currentWidget.type !== "links") {
                                return currentWidget;
                              }

                              return {
                                ...currentWidget,
                                links: currentWidget.links.map((currentLink) =>
                                  currentLink.id === link.id
                                    ? { ...currentLink, label: event.target.value }
                                    : currentLink,
                                ),
                              };
                            })
                          }
                          value={link.label}
                        />
                        <input
                          className={styles.linkInput}
                          onChange={(event) =>
                            updateWidget(widget.id, (currentWidget) => {
                              if (currentWidget.type !== "links") {
                                return currentWidget;
                              }

                              return {
                                ...currentWidget,
                                links: currentWidget.links.map((currentLink) =>
                                  currentLink.id === link.id
                                    ? { ...currentLink, url: event.target.value }
                                    : currentLink,
                                ),
                              };
                            })
                          }
                          value={link.url}
                        />
                        <a className={styles.linkPreview} href={link.url} rel="noreferrer" target="_blank">
                          Open
                        </a>
                      </div>
                    ))}
                    <button
                      className={styles.inlineButton}
                      onClick={() =>
                        updateWidget(widget.id, (currentWidget) => {
                          if (currentWidget.type !== "links") {
                            return currentWidget;
                          }

                          return {
                            ...currentWidget,
                            links: [
                              ...currentWidget.links,
                              {
                                id: createId("link"),
                                label: "New shortcut",
                                url: "https://example.com",
                              },
                            ],
                          };
                        })
                      }
                      type="button"
                    >
                      Add link row
                    </button>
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
                    <p className={styles.clockLocation}>{widget.timezoneLabel}</p>
                    <strong className={styles.clockTime}>{clock.time}</strong>
                    <p className={styles.clockDate}>{clock.date}</p>
                    <p className={styles.clockCaption}>{widget.caption}</p>
                  </div>
                ) : null}

                {widget.type === "weather" ? (
                  <div className={styles.weatherCard}>
                    <div className={styles.weatherHeader}>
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
                className={styles.resizeHandle}
                onPointerDown={(event) => {
                  event.stopPropagation();
                  beginInteraction(widget, "resize", event);
                }}
                type="button"
              />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
