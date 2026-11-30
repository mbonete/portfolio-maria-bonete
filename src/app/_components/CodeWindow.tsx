import { codeScreens, type CodeLine, type Pane } from "@/articles/code-screens";

// A code screen beside an article (src/articles/code-screens.ts): one editor window, its title in the bar,
// then its panes. The code is text, so it stays sharp and can be selected and read by a screen reader.

const KEYWORDS = /^(const|let|var|return|if|else|function|require|new|try|catch|true|false|null)$/;
const TOKEN = /(\/\/[^\n]*|\/\*.*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b[A-Za-z_$][\w$]*\b)|(\b\d[\d.]*\b)/g;

function Highlight({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [tok, comment, string, word, num] = m;
    const kind = comment ? "cm" : string ? "st" : num ? "nu" : word && KEYWORDS.test(word) ? "kw" : null;
    out.push(kind ? <span key={m.index} className={`lf-code-${kind}`}>{tok}</span> : tok);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.length ? out : " ";
}

function Code({ start, lines, mark = [] }: { start: number | null; lines: CodeLine[]; mark?: number[] }) {
  // Each shown line's number: its number in the file, or with no numbers its position among the shown
  // lines. A gap jumps to the number it names.
  let next = start ?? 1;
  const numbers = lines.map((l) => {
    if (typeof l !== "string") {
      if (start !== null) next = l.skip;
      return 0;
    }
    return next++;
  });
  return (
    <ol className="lf-code-lines" data-numbered={start !== null || undefined}>
      {lines.map((l, i) => {
        if (typeof l !== "string") return <li key={i} className="lf-code-gap" aria-hidden />;
        const n = numbers[i];
        return (
          <li key={i} data-mark={mark.includes(n) || undefined}>
            {start !== null && <span className="lf-code-n" aria-hidden>{n}</span>}
            <code>
              <Highlight text={l} />
            </code>
          </li>
        );
      })}
    </ol>
  );
}

function PaneView({ pane }: { pane: Pane }) {
  if (pane.kind === "search")
    return (
      <div className="lf-code-search">
        <p className="lf-code-query">{pane.query}</p>
        <p className="lf-code-summary">{pane.summary}</p>
        {pane.results.map((r) => (
          <div key={`${r.file}:${r.line}`} className="lf-code-result">
            <p className="lf-code-file">{r.file}</p>
            <p data-mark>
              <span className="lf-code-n">{r.line}</span>
              <code>
                <Highlight text={r.text} />
              </code>
            </p>
          </div>
        ))}
      </div>
    );
  if (pane.kind === "tree")
    return (
      <ul className="lf-code-tree" aria-label={`Files in ${pane.root}`}>
        {pane.files.map((f) => (
          <li key={f} data-mark={pane.mark?.includes(f) || undefined}>
            <span className="lf-code-dir">{f.includes("/") ? f.slice(0, f.lastIndexOf("/") + 1) : ""}</span>
            {f.slice(f.lastIndexOf("/") + 1)}
          </li>
        ))}
        {pane.more && <li className="lf-code-more">{pane.more}</li>}
      </ul>
    );
  return <Code start={pane.start} lines={pane.lines} mark={pane.mark} />;
}

export default function CodeWindow({ name }: { name: string }) {
  const screen = codeScreens[name];
  if (!screen) throw new Error(`No code screen called ${name}`);
  return (
    <div className="lf-code">
      <p className="lf-code-bar">
        <span aria-hidden className="lf-code-dots" />
        {screen.title}
      </p>
      <div className="lf-code-body">
        {screen.panes.map((p, i) => (
          <PaneView key={i} pane={p} />
        ))}
      </div>
    </div>
  );
}
