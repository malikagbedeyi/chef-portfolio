import { Fragment, type ReactNode } from "react";

/*
 * A tiny, safe markdown renderer for "Free text" sections.
 * Supports: ## / ### headings, **bold**, *italic*, [links](url), - bullet lists, 1. numbered lists, paragraphs.
 * It builds React elements directly and never uses raw HTML, so owners can't inject scripts.
 */

const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/|#)/i;

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyPrefix}-${i++}`;
    if (m[2]) out.push(<strong key={key}>{m[2]}</strong>);
    else if (m[4]) out.push(<em key={key}>{m[4]}</em>);
    else if (m[6] && m[7]) {
      const url = m[7];
      if (SAFE_URL.test(url)) {
        const external = /^https?:\/\//i.test(url);
        out.push(
          <a key={key} href={url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {m[6]}
          </a>,
        );
      } else out.push(m[6]);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source, className }: { source: string; className?: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let k = 0;

  const flushPara = () => {
    if (para.length) {
      blocks.push(<p key={`p${k++}`}>{inline(para.join(" "), `p${k}`)}</p>);
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((t, idx) => <li key={idx}>{inline(t, `li${k}-${idx}`)}</li>);
      blocks.push(list.ordered ? <ol key={`l${k++}`}>{items}</ol> : <ul key={`l${k++}`}>{items}</ul>);
      list = null;
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    const h = /^(#{2,3})\s+(.*)$/.exec(line) ?? /^(#)\s+(.*)$/.exec(line);
    if (h) {
      flushPara();
      flushList();
      const Tag = h[1].length === 1 ? "h2" : h[1].length === 2 ? "h2" : "h3";
      blocks.push(<Tag key={`h${k++}`}>{inline(h[2]!, `h${k}`)}</Tag>);
      continue;
    }
    const ul = /^\s*[-*]\s+(.*)$/.exec(line);
    const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (ul || ol) {
      flushPara();
      const ordered = !!ol;
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push((ul ?? ol)![1]!);
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara();
  flushList();
  return (
    <div className={className}>
      {blocks.map((b, i) => (
        <Fragment key={i}>{b}</Fragment>
      ))}
    </div>
  );
}
