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

// The close, as the home page ends: on lacquer, "Contact" beside each way to reach her, a label and the
// address itself (so an email can be copied without a mail app), then the footer line with the way back
// to the work.
const ext = { target: "_blank", rel: "noreferrer" } as const;

export function Close() {
  return (
    <footer className="lf-close-block bo-close">
      <section className="lf-contact bo-contact" aria-labelledby="close-h">
        <h2 id="close-h">Contact</h2>
        <ul className="lf-contact-list">
          <li>
            <a href={`mailto:${person.email}`}>
              <span className="lf-contact-label">Email</span>
              <span className="lf-contact-name">{person.email}</span>
            </a>
          </li>
          <li>
            <a href={person.links.linkedin} {...ext}>
              <span className="lf-contact-label">LinkedIn</span>
              <span className="lf-contact-name">in/maria-bonete</span>
            </a>
          </li>
          <li>
            <a href={person.links.github} {...ext}>
              <span className="lf-contact-label">GitHub</span>
              <span className="lf-contact-name">github.com/mbonete</span>
            </a>
          </li>
          <li>
            <a href={person.links.cv} {...ext}>
              <span className="lf-contact-label">CV</span>
              <span className="lf-contact-name">PDF</span>
            </a>
          </li>
        </ul>
      </section>
      <div className="lf-end bo-end">
        <p>
          <span>Maria Bonete · Madrid</span>
          <Link href="/#work">See the work</Link>
        </p>
      </div>
    </footer>
  );
}
