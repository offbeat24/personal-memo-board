import { MiniMarkdown } from "./mini-markdown";
import styles from "./mobile-layout-experiments.module.css";

const quickLinks = [
  { label: "Mail", mark: "M" },
  { label: "Calendar", mark: "31" },
  { label: "Notion", mark: "N" },
  { label: "GitHub", mark: "GH" },
  { label: "Drive", mark: "△" },
  { label: "YouTube", mark: "▶" },
];

const memoLines = ["운동하기", "프로젝트 기획", "독서 30분", "저녁 약속"];

const markdownSource = `## 오늘의 기록

- 아이디어 정리
- 모바일 카드 리듬 점검
- 사용자 흐름 확인`;

function PhoneFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.experiment}>
      <div className={styles.experimentHeader}>
        <div>
          <p className={styles.experimentEyebrow}>{title}</p>
          <h2>{subtitle}</h2>
        </div>
      </div>
      <div className={styles.phoneFrame}>{children}</div>
    </section>
  );
}

function MemoCard() {
  return (
    <article className={`${styles.card} ${styles.memoCard}`}>
      <div className={styles.cardHeader}>
        <strong>Today</strong>
      </div>
      <div className={styles.memoList}>
        {memoLines.map((line) => (
          <span key={line}>
            <span className={styles.checkBox} />
            {line}
          </span>
        ))}
      </div>
    </article>
  );
}

function CompactClockCard() {
  return (
    <article className={`${styles.card} ${styles.utilityCard}`}>
      <p className={styles.utilityLabel}>현재 위치</p>
      <strong className={styles.bigValue}>오후 01:23</strong>
      <p className={styles.utilityMeta}>5월 12일 화요일</p>
    </article>
  );
}

function CompactWeatherCard() {
  return (
    <article className={`${styles.card} ${styles.utilityCard}`}>
      <p className={styles.utilityLabel}>Seoul</p>
      <strong className={styles.bigValue}>24°C</strong>
      <p className={styles.utilityMeta}>구름 조금 · H25° L16°</p>
    </article>
  );
}

function LinksCard({ compact = false }: { compact?: boolean }) {
  return (
    <article className={`${styles.card} ${styles.linksCard} ${compact ? styles.linksCompact : ""}`}>
      <div className={styles.cardHeader}>
        <strong>Links</strong>
        <span>{quickLinks.length}개</span>
      </div>
      <div className={styles.linkGrid}>
        {quickLinks.map((link) => (
          <span className={styles.linkTile} key={link.label}>
            <span className={styles.linkBadge}>{link.mark}</span>
            <span>{link.label}</span>
          </span>
        ))}
      </div>
    </article>
  );
}

function MarkdownCard() {
  return (
    <article className={`${styles.card} ${styles.markdownCard}`}>
      <div className={styles.cardHeader}>
        <strong>Markdown</strong>
      </div>
      <MiniMarkdown source={markdownSource} />
    </article>
  );
}

export function MobileLayoutExperiments() {
  return (
    <main className={styles.page}>
      <header className={styles.pageHeader}>
        <p className={styles.pageEyebrow}>Mobile layout experiments</p>
        <h1>Personal Memo Board</h1>
        <p className={styles.pageCopy}>폰에서는 자유 배치를 줄이는 대신, 우선순위와 리듬을 어떻게 다시 설계할지 비교하는 4개 안.</p>
      </header>

      <PhoneFrame title="Option 1" subtitle="Summary Rail + Hero Cards">
        <div className={styles.topRail}>
          <span>오후 01:23</span>
          <span>24°C</span>
          <span>Links 8</span>
        </div>
        <MemoCard />
        <div className={styles.splitRow}>
          <CompactClockCard />
          <CompactWeatherCard />
        </div>
        <LinksCard compact />
      </PhoneFrame>

      <PhoneFrame title="Option 2" subtitle="Expanded Utility Drawer">
        <MemoCard />
        <CompactClockCard />
        <CompactWeatherCard />
        <LinksCard />
        <div className={styles.bottomDock}>
          <button type="button">Theme</button>
          <button type="button">Links</button>
          <button type="button">Add</button>
        </div>
      </PhoneFrame>

      <PhoneFrame title="Option 3" subtitle="Home-Screen Widget Grammar">
        <div className={styles.widgetBoard}>
          <article className={`${styles.card} ${styles.widgetHero}`}>
            <p className={styles.utilityLabel}>Morning board</p>
            <strong className={styles.bigValue}>오후 01:23</strong>
            <p className={styles.utilityMeta}>Seoul · 24°C · 메모 4개</p>
          </article>
          <div className={styles.widgetMiniGrid}>
            <CompactWeatherCard />
            <LinksCard compact />
          </div>
          <MemoCard />
        </div>
      </PhoneFrame>

      <PhoneFrame title="Option 4" subtitle="Reading Rhythm + Stacked Flow">
        <article className={`${styles.card} ${styles.focusCard}`}>
          <p className={styles.focusEyebrow}>오늘 가장 먼저 볼 것</p>
          <h3>Today</h3>
          <div className={styles.memoList}>
            {memoLines.slice(0, 3).map((line) => (
              <span key={line}>
                <span className={styles.checkBox} />
                {line}
              </span>
            ))}
          </div>
        </article>
        <div className={styles.readingStack}>
          <CompactClockCard />
          <CompactWeatherCard />
        </div>
        <MarkdownCard />
        <LinksCard compact />
      </PhoneFrame>
    </main>
  );
}
