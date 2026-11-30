import Link from "next/link";
import { formatDate, getArticles } from "@/blog";
import { ScreenImage } from "@/app/_components/Figure";
import { Close, lede } from "../shared";
import "./desk.css";

// Option D (preview): the articles as bound reports lying on the studio's desk, seen from above, with the
// game on a phone beside them and the monstera's shadow across the desk. The desk, each report and its
// shadow, and the leaves' shadow are renders (tools/studio/blog_desk.py); the covers' text is HTML,
// printed onto the card with a multiply blend, so a new article needs no new render.

// Each cover card's render, by its colour.
const covers: Record<string, string> = { "#63bdea": "marine", "#17130f": "ink", "#f98f99": "coral" };

// Where each report lies and its turn in degrees. Wide screens: side by side, x and y in metres from the
// middle of the desk (y up). Narrow: one above the other, nx from the middle and ty from the desk's top.
const LAY = [
  { x: -0.298, y: 0.042, r: -2.2, nx: -0.004, ty: 0.2, nr: -1.6 },
  { x: -0.004, y: 0.026, r: 1.4, nx: 0.006, ty: 0.556, nr: 1.8 },
  { x: 0.292, y: 0.038, r: -1.1, nx: -0.002, ty: 0.912, nr: -1.2 },
];

export default function OptionDesk() {
  const articles = getArticles();
  const lead = articles.find((a) => a.lead)?.lead;

  return (
    <div className="lf flex-1">
      <header className="lf-cs-top" style={{ "--band": "var(--paper)" } as React.CSSProperties}>
        <Link href="/">Back to the site</Link>
      </header>
      <div className="bo-d-head">
        <h1>Blog</h1>
        <p className="bo-lede">{lede}</p>
      </div>

      <main className="bo-d-desk">
        <ol className="bo-d-list">
          {articles.map((a, i) => {
            const at = LAY[i % LAY.length];
            const card = covers[a.cover.ground] ?? "marine";
            return (
              <li
                key={a.slug}
                className="bo-d-report"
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
                <img className="bo-d-shadow" src={`/blog-options/desk/shadow-${card}.webp`} alt="" />
                <div className="bo-d-lift">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="bo-d-card" src={`/blog-options/desk/report-${card}.webp`} alt="" />
                  <div className="bo-d-cover">
                    <h2>
                      <Link href={`/blog/${a.slug}`}>{a.title}</Link>
                    </h2>
                    <ol className="bo-d-rules" aria-label="The rules it covers">
                      {a.sections
                        .filter((s) => s.number)
                        .map((s) => (
                          <li key={s.id}>
                            <span className="lf-p-n">{s.number}</span>
                            {s.title}
                          </li>
                        ))}
                    </ol>
                    <p className="bo-d-foot">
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
          <div className="bo-d-phone lf-phone" aria-hidden>
            <div className="lf-phone-screen">
              <ScreenImage figure={lead} sizes="160px" />
            </div>
          </div>
        )}
        <div className="bo-d-leaves" aria-hidden />
      </main>

      <Close />
    </div>
  );
}
