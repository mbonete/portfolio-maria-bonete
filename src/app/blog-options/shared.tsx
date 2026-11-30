import SiteClose from "@/app/_components/Close";
import type { Article } from "@/blog";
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

// The close every inner page ends on (src/app/_components/Close.tsx), a step smaller here: the heading at
// the size of the page's own "Blog".
export function Close() {
  return <SiteClose className="bo-close" onward={{ href: "/#work", label: "See the work" }} />;
}
