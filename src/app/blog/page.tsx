import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, getArticles } from "@/blog";
import { ScreenImage } from "@/app/_components/Figure";
import Close from "@/app/_components/Close";
import { desk } from "@/renders";
import { share } from "@/share";
import "./blog.css";

const title = "Blog";
const description = "Articles on how I handle problems, from a take-home test that was malware to pacing a game's difficulty.";

export const metadata: Metadata = {
  title,
  description,
  ...share({ title, description, path: "/blog", image: "site" }),
};

// The articles as bound reports lying on the studio's desk, seen from above, with the game on a phone
// beside them and the monstera's shadow across the desk. The desk, each report and its shadow, and the
// leaves' shadow are renders (tools/studio/blog_desk.py); the covers' text is HTML, printed onto the card
// with a blend, so a new article needs no new render, only a new cover colour does.

// Each cover card's render, by its colour.
const covers: Record<string, string> = { "#63bdea": "marine", "#17130f": "ink", "#f98f99": "coral" };

// Where each report lies and its turn in degrees. Wide screens: side by side, x and y in metres from the
// middle of the desk (y up). Narrow: one above the other, nx from the middle and ty from the desk's top.
const LAY = [
  { x: -0.298, y: 0.042, r: -2.2, nx: -0.004, ty: 0.19, nr: -1.6 },
  { x: -0.004, y: 0.026, r: 1.4, nx: 0.006, ty: 0.53, nr: 1.8 },
  { x: 0.292, y: 0.038, r: -1.1, nx: -0.002, ty: 0.87, nr: -1.2 },
];

export default function BlogPage() {
  const articles = getArticles();
  const lead = articles.find((a) => a.lead)?.lead;

  return (
    <div className="lf flex-1">
      <header className="lf-cs-top" style={{ "--band": "var(--paper)" } as React.CSSProperties}>
        <Link href="/">Back to the site</Link>
      </header>
      <div className="lf-blog-head">
        <h1>Blog</h1>
        <p className="lf-blog-lede">{description}</p>
      </div>

      <main
        className="lf-desk"
        style={{ "--desk-img": `url(${desk("desk.webp")})`, "--leaves-img": `url(${desk("leaves.webp")})` } as React.CSSProperties}
      >
        <ol className="lf-desk-list">
          {articles.map((a, i) => {
            const at = LAY[i % LAY.length];
            const card = covers[a.cover.ground] ?? "marine";
            return (
              <li
                key={a.slug}
                className="lf-desk-report"
                data-tone={a.cover.tone}
                style={
                  {
                    "--x": at.x,
                    "--y": at.y,
                    "--r": at.r,
                    "--nx": at.nx,
                    "--ty": at.ty,
                    "--nr": at.nr,
                  } as React.CSSProperties
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="lf-desk-shadow" src={desk(`shadow-${card}.webp`)} alt="" />
                <div className="lf-desk-lift">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="lf-desk-card" src={desk(`report-${card}.webp`)} alt="" />
                  <div className="lf-desk-cover">
                    <h2>
                      <Link href={`/blog/${a.slug}`}>{a.title}</Link>
                    </h2>
                    <ol className="lf-desk-rules" aria-label="The rules it covers">
                      {a.sections
                        .filter((s) => s.number)
                        .map((s) => (
                          <li key={s.id}>
                            <span className="lf-p-n">{s.number}</span>
                            {s.title}
                          </li>
                        ))}
                    </ol>
                    <p className="lf-desk-foot">
                      <span>
                        Maria Bonete<span aria-hidden> · </span>
                        <time dateTime={a.date}>{formatDate(a.date)}</time>
                      </span>
                      <br />
                      <span>
                        {a.project && (
                          <>
                            {a.project.name}
                            <span aria-hidden> · </span>
                          </>
                        )}
                        {a.minutes} min read
                      </span>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {lead && (
          <div className="lf-desk-phone lf-phone" aria-hidden>
            <div className="lf-phone-screen">
              <ScreenImage figure={lead} sizes="160px" />
            </div>
          </div>
        )}
        <div className="lf-desk-leaves" aria-hidden />
      </main>

      <Close className="lf-blog-close" onward={{ href: "/#work", label: "See the work" }} />
    </div>
  );
}
