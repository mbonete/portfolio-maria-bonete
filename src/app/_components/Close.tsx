import Link from "next/link";
import { person } from "@/content";

const ext = { target: "_blank", rel: "noreferrer" } as const;

// How an inner page ends, the way the home page does: on lacquer, "Contact" beside each way to reach
// her, a label and the address itself (so an email can be copied without a mail app), then the footer
// line with the page's way on: the next case study, or back to the work.
export default function Close({ onward, className }: { onward: { href: string; label: string }; className?: string }) {
  return (
    <footer className={`lf-close-block lf-close ${className ?? ""}`}>
      <section className="lf-contact" aria-labelledby="close-h">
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
      <div className="lf-end">
        <p>
          <span>Maria Bonete · Madrid</span>
          <Link href={onward.href}>{onward.label}</Link>
        </p>
      </div>
    </footer>
  );
}
