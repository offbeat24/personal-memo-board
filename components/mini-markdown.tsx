import styles from "./mini-markdown.module.css";

type MiniMarkdownProps = {
  source: string;
};

function renderInline(text: string): React.ReactNode[] {
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const tokens = text.split(pattern).filter(Boolean);

  return tokens.map((token, index) => {
    if (token.startsWith("[") && token.includes("](") && token.endsWith(")")) {
      const splitIndex = token.indexOf("](");
      const label = token.slice(1, splitIndex);
      const href = token.slice(splitIndex + 2, -1);
      return (
        <a className={styles.link} href={href} key={`${token}-${index}`} rel="noreferrer" target="_blank">
          {label}
        </a>
      );
    }

    if (token.startsWith("**") && token.endsWith("**")) {
      return <strong key={`${token}-${index}`}>{token.slice(2, -2)}</strong>;
    }

    if (token.startsWith("*") && token.endsWith("*")) {
      return <em key={`${token}-${index}`}>{token.slice(1, -1)}</em>;
    }

    if (token.startsWith("`") && token.endsWith("`")) {
      return <code className={styles.inlineCode} key={`${token}-${index}`}>{token.slice(1, -1)}</code>;
    }

    return <span key={`${token}-${index}`}>{token}</span>;
  });
}

export function MiniMarkdown({ source }: MiniMarkdownProps) {
  const lines = source.split("\n");
  const blocks: React.ReactNode[] = [];
  let cursor = 0;

  while (cursor < lines.length) {
    const line = lines[cursor];

    if (!line.trim()) {
      cursor += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      cursor += 1;
      while (cursor < lines.length && !lines[cursor].startsWith("```")) {
        codeLines.push(lines[cursor]);
        cursor += 1;
      }
      cursor += 1;
      blocks.push(
        <pre className={styles.codeBlock} key={`code-${blocks.length}`}>
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h3 className={styles.headingThree} key={`h3-${blocks.length}`}>
          {renderInline(line.slice(3))}
        </h3>,
      );
      cursor += 1;
      continue;
    }

    if (line.startsWith("# ")) {
      blocks.push(
        <h2 className={styles.headingTwo} key={`h2-${blocks.length}`}>
          {renderInline(line.slice(2))}
        </h2>,
      );
      cursor += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (cursor < lines.length && lines[cursor].startsWith("> ")) {
        quoteLines.push(lines[cursor].slice(2));
        cursor += 1;
      }
      blocks.push(
        <blockquote className={styles.blockquote} key={`quote-${blocks.length}`}>
          {quoteLines.map((quoteLine, index) => (
            <p className={styles.paragraph} key={`${quoteLine}-${index}`}>
              {renderInline(quoteLine)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (cursor < lines.length && lines[cursor].startsWith("- ")) {
        items.push(lines[cursor].slice(2));
        cursor += 1;
      }
      blocks.push(
        <ul className={styles.list} key={`list-${blocks.length}`}>
          {items.map((item, index) => (
            <li key={`${item}-${index}`}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      cursor < lines.length &&
      lines[cursor].trim() &&
      !lines[cursor].startsWith("# ") &&
      !lines[cursor].startsWith("## ") &&
      !lines[cursor].startsWith("- ") &&
      !lines[cursor].startsWith("> ") &&
      !lines[cursor].startsWith("```")
    ) {
      paragraphLines.push(lines[cursor]);
      cursor += 1;
    }

    blocks.push(
      <p className={styles.paragraph} key={`p-${blocks.length}`}>
        {renderInline(paragraphLines.join(" "))}
      </p>,
    );
  }

  return <div className={styles.root}>{blocks}</div>;
}
