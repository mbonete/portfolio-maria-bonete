import Link from "next/link";
import type { Article } from "@/blog";
import { person } from "@/content";
import "./options.css";

// Temporary: three options for the list of articles, compared on localhost. Not for the live site.

export const lede =
  "Articles on how I handle problems, from a take-home test that was malware to pacing a game's difficulty.";

// An article's rules, each a link straight to its section in the article.
export function Rules({ a, className }: { a: Article; className: string }) {
  return (
    <ol className={className} aria-label="The rules it covers">
      {a.sections
        .filter((s) => s.number)
        .map((s) => (
          <li key={s.id}>
            <a href={`/blog/${a.slug}#${s.id}`}>
              <span className="lf-p-n">{s.number}</span>
              <span className="bo-rule">{s.title}</span>
            </a>
          </li>
        ))}
    </ol>
  );
}

// The close every inner page ends on: lacquer, with the display links.
export function Close() {
  return (
    <nav className="lf-cs-end bo-close" aria-label="More">
      <Link href="/#work">See the work</Link>
      <a href={`mailto:${person.email}`}>Email me</a>
      <a href={person.links.linkedin} target="_blank" rel="noreferrer">
        Talk to me on LinkedIn
      </a>
    </nav>
  );
}
