import type { Metadata } from "next";
import Link from "next/link";
import { preload } from "react-dom";
import { formatDate, getArticles } from "@/blog";
import { ScreenImage } from "@/app/_components/Figure";
import Arrival from "@/app/_components/Arrival";
import Close from "@/app/_components/Close";
import { desk } from "@/renders";
import { share } from "@/share";
import { DESK_PREVIEW } from "./desk-preview";
import phoneFrame from "@public/phone-frame.webp";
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

// Each cover card's render, by its colour, and the card's mean colour in it (lit, so a little off the flat
// colour), which holds the card's place under the title until the render has loaded.
const covers: Record<string, { card: string; lit: string }> = {
  "#63bdea": { card: "marine", lit: "#6cc7f4" },
  "#17130f": { card: "ink", lit: "#1f1916" },
  "#f98f99": { card: "coral", lit: "#f7949d" },
};

// Where each report lies and its turn in degrees. Wide screens: side by side, x and y in metres from the
// middle of the desk (y up). Narrow: one above the other, nx from the middle and ty from the desk's top.
const LAY = [
  { x: -0.298, y: 0.042, r: -2.2, nx: -0.004, ty: 0.19, nr: -1.6 },
  { x: -0.004, y: 0.026, r: 1.4, nx: 0.006, ty: 0.53, nr: 1.8 },
  { x: 0.292, y: 0.038, r: -1.1, nx: -0.002, ty: 0.87, nr: -1.2 },
];

// A render as the page serves it: AVIF, with the WebP as the fallback (tools/studio/desk-encode.sh).
// `data-part`: waited for on arrival (public/scripts/arrival.js).
function Render({ name, className, priority }: { name: string; className: string; priority?: "high" | "low" }) {
  return (
    <picture>
      <source type="image/avif" srcSet={desk(`${name}.avif`)} />
      <img className={className} src={desk(`${name}.webp`)} alt="" fetchPriority={priority} data-part="" />
    </picture>
  );
}

export default function BlogPage() {
  const articles = getArticles();
  const lead = articles.find((a) => a.lead)?.lead;
  // The phone comes in with the reports, ahead of the oak: its frame (a CSS background, found late) and
  // its screen are fetched first.
  if (lead) preload(phoneFrame.src, { as: "image", fetchPriority: "high" });

  return (
    <div className="lf flex-1">
      <header className="lf-cs-top" style={{ "--band": "var(--paper)" } as React.CSSProperties}>
        <Link href="/">Back to the site</Link>
      </header>
      <div className="lf-blog-head">
        <h1>Blog</h1>
        <p className="lf-blog-lede">{description}</p>
      </div>

      {/* data-things and data-oak are set by the script at the desk's end, before React loads (public/scripts/arrival.js). */}
      <main className="lf-desk" style={{ "--desk-preview": DESK_PREVIEW } as React.CSSProperties} suppressHydrationWarning>
        <Render name="desk" className="lf-desk-oak" priority="low" />
        <ol className="lf-desk-list">
          {articles.map((a, i) => {
            const at = LAY[i % LAY.length];
            const { card, lit } = covers[a.cover.ground] ?? covers["#63bdea"];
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
                    "--lit": lit,
                  } as React.CSSProperties
                }
              >
                <Render name={`shadow-${card}`} className="lf-desk-shadow" />
                <div className="lf-desk-lift">
                  <Render name={`report-${card}`} className="lf-desk-card" />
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
              <ScreenImage figure={lead} sizes="160px" priority />
            </div>
          </div>
        )}
        <div className="lf-desk-leaves" aria-hidden>
          <Render name="leaves" className="lf-desk-leaves-img" priority="high" />
        </div>
        <Arrival run="desk" />
      </main>

      <Close className="lf-blog-close" onward={{ href: "/#work", label: "See the work" }} />
    </div>
  );
}
