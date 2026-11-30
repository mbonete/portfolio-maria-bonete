import { readFileSync } from "node:fs";
import path from "node:path";

// The blog's articles, newest first. Each one's text is a Markdown file in src/articles, written in a
// small subset: one "# " title, "## " sections, paragraphs, "- " lists, [links](url), **bold**, `code`
// and figures, ![alt](src "caption") on a line of their own. A src of "figure:<name>" is a chart or
// diagram drawn by the site (see Figure.tsx). A figure from /blog/screens/ is a game screen and one of
// "code:<name>" a code screen (src/articles/code-screens.ts): the first in a section becomes its screen,
// shown beside the text in the phone or in an editor window. The title and
// sections come from the file; the date and summary live here, and the project the article is about, if
// it is about one (an article about no project names its own cover colour).
type Cover = { ground: string; tone: "light" | "dark" };
// An article names its project, its own cover colour, or both: a cover colour of its own keeps two
// articles about one project from repeating that project's colour.
type Entry = { slug: string; date: string; summary: string; project?: keyof typeof projects; cover?: Cover };

const index: Entry[] = [
  {
    slug: "malware-take-home",
    date: "2026-11-30",
    summary:
      "A recruiter's one-hour take-home test carried a malware chain, likely North Korean. What gave it away before anything ran.",
    cover: { ground: "#17130f", tone: "dark" },
  },
  {
    slug: "marine-wobbles-difficulty",
    date: "2026-11-20",
    summary: "The six rules that pace the difficulty of Marine Wobbles' 80 levels, and the research each one follows.",
    project: "marine-wobbles",
  },
  {
    slug: "google-play-purchases",
    date: "2026-11-20",
    summary: "The five rules Marine Wobbles follows so a Google Play purchase is never lost or granted twice, with no server.",
    project: "marine-wobbles",
    // The coral of the game's own pink, sampled from its coin screens; the difficulty article keeps the
    // project's blue.
    cover: { ground: "#f98f99", tone: "light" },
  },
];

// The project an article is about: its name, its case study, and its colour from the home page, which
// the article's head carries.
const projects = {
  "marine-wobbles": { name: "Marine Wobbles", href: "/work/marine-wobbles", ground: "#63bdea", tone: "light" },
} as const satisfies Record<string, { name: string; href: string } & Cover>;

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "strong"; text: string }
  | { kind: "code"; text: string }
  | { kind: "link"; text: string; href: string };

export type Figure = { kind: "figure"; src: string; alt: string; caption?: string };

export type Block = { kind: "p"; parts: Inline[] } | { kind: "ul"; items: Inline[][] } | Figure;

export type Section = {
  id: string;
  number?: string; // "1" for a rule; none for the sections after the rules
  title: string; // without its number
  screen?: Figure;
  blocks: Block[];
};

export type Article = {
  slug: string;
  date: string;
  summary: string;
  title: string;
  project?: (typeof projects)[keyof typeof projects];
  cover: Cover; // the project's colour, or the article's own
  minutes: number; // reading time, at 220 words a minute
  lead?: Figure; // the first game screen, for the list of articles
  device: "phone" | "window"; // what the screens beside the text are shown in: a phone, or a code window
  intro: Block[];
  sections: Section[];
};

export const slugs = index.map((a) => a.slug);

export function getArticle(slug: string): Article | undefined {
  const entry = index.find((a) => a.slug === slug);
  if (!entry) return undefined;
  const source = readFileSync(path.join(process.cwd(), "src/articles", `${slug}.md`), "utf8");
  const { title, intro, sections } = parse(source);
  const words = source.replace(/\]\([^)]*\)/g, "]").split(/\s+/).filter(Boolean).length;
  const project = entry.project ? projects[entry.project] : undefined;
  const cover = entry.cover ?? (project && { ground: project.ground, tone: project.tone });
  if (!cover) throw new Error(`${slug} needs a project or a cover colour.`);
  return {
    slug: entry.slug,
    date: entry.date,
    summary: entry.summary,
    project,
    cover,
    minutes: Math.max(1, Math.round(words / 220)),
    title,
    lead: sections.find((s) => s.screen?.src.startsWith("/"))?.screen,
    device: sections.some((s) => s.screen?.src.startsWith("code:")) ? "window" : "phone",
    intro,
    sections,
  };
}

export function getArticles(): Article[] {
  return index.map((a) => getArticle(a.slug)!);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(date),
  );
}

function parse(source: string) {
  let title = "";
  const intro: Block[] = [];
  const sections: Section[] = [];
  // Paragraphs and lists are runs of lines between blank lines.
  let run: string[] = [];
  const flush = () => {
    if (!run.length) return;
    const blocks = sections.length ? sections[sections.length - 1].blocks : intro;
    const figure = run.length === 1 ? run[0].match(/^!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)$/) : null;
    const section = sections[sections.length - 1];
    const isScreen = figure && (figure[2].startsWith("/blog/screens/") || figure[2].startsWith("code:"));
    if (figure && isScreen && section && !section.screen) {
      section.screen = { kind: "figure", alt: figure[1], src: figure[2], caption: figure[3] };
    } else {
      blocks.push(
        figure
          ? { kind: "figure", alt: figure[1], src: figure[2], caption: figure[3] }
          : run.every((l) => l.startsWith("- "))
            ? { kind: "ul", items: run.map((l) => inline(l.slice(2))) }
            : { kind: "p", parts: inline(run.join(" ")) },
      );
    }
    run = [];
  };
  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("# ")) {
      flush();
      title = line.slice(2);
    } else if (line.startsWith("## ")) {
      flush();
      const heading = line.slice(3);
      const numbered = heading.match(/^(\d+)\.\s+(.*)$/);
      sections.push({
        id: headingId(heading),
        number: numbered?.[1],
        title: numbered ? numbered[2] : heading,
        blocks: [],
      });
    } else if (line === "") {
      flush();
    } else {
      run.push(line);
    }
  }
  flush();
  if (!title) throw new Error("An article needs a '# ' title.");
  return { title, intro, sections };
}

// "1. Grant coins only for paid purchases" -> "grant-coins-only-for-paid-purchases"
function headingId(heading: string) {
  return heading
    .replace(/^\d+\.\s*/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Links are scanned by hand, because addresses such as DOIs can hold their own brackets.
function inline(text: string): Inline[] {
  const parts: Inline[] = [];
  let plain = "";
  const push = (part: Inline) => {
    if (plain) parts.push({ kind: "text", text: plain });
    plain = "";
    parts.push(part);
  };
  let i = 0;
  while (i < text.length) {
    if (text[i] === "[") {
      const close = text.indexOf("](", i);
      if (close > i) {
        let depth = 1;
        let j = close + 2;
        for (; j < text.length && depth > 0; j++) {
          if (text[j] === "(") depth++;
          else if (text[j] === ")") depth--;
        }
        if (depth === 0) {
          push({ kind: "link", text: text.slice(i + 1, close), href: text.slice(close + 2, j - 1) });
          i = j;
          continue;
        }
      }
    }
    if (text.startsWith("**", i)) {
      const end = text.indexOf("**", i + 2);
      if (end > i) {
        push({ kind: "strong", text: text.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    if (text[i] === "`") {
      const end = text.indexOf("`", i + 1);
      if (end > i) {
        push({ kind: "code", text: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    plain += text[i];
    i++;
  }
  if (plain) parts.push({ kind: "text", text: plain });
  return parts;
}
