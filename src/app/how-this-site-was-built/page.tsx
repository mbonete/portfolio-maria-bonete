import type { Metadata } from "next";
import Link from "next/link";
import Close from "@/app/_components/Close";
import { person } from "@/content";
import { studio } from "@/renders";
import { share } from "@/share";

const title = "How this site was built";
const description =
  "The portfolio as a worked example of building with coding agents: decisions, prototypes, a rendered hero, real product screens and checks.";

export const metadata: Metadata = {
  title,
  description,
  ...share({ title, description, path: "/how-this-site-was-built", image: "site" }),
};

// Every step here is on the record: the decision log in docs/revamp, the code, and the commits.
const steps = [
  {
    id: "grilling",
    title: "Decided in grilling rounds",
    body: "An agent interviewed me in rounds, recommending an answer to every question, and I made the calls, from who the site is for to constraints such as free fonts only.",
  },
  {
    id: "prototypes",
    title: "Six prototypes, judged at real size",
    body: "Each direction was built as an unlinked page with real content and checked on a laptop and a phone. The sixth, one crafted object on one flat colour per project, became this site; the other five were deleted.",
  },
  {
    id: "hero",
    title: "A hero rendered in Blender",
    body: "The studio under my name introduces me through the things I like: Japanese art in the gold folding screen, photography and reading in the camera and the books, music in the conga and maracas, painting in the easel, and my own projects on the monitors. Nine things in it answer a click. I modelled the room in Blender with Python, and its textures and sounds are public domain.",
  },
  {
    id: "screens",
    title: "Real products on every project",
    body: "Each project shows its actual product. The short loops in the phones were recorded from the live sites by a script that plays them in a phone-sized browser, or cut from my game's trailer, and the phone itself is a frame I rendered rather than a downloaded mockup. Demo videos play in place and load nothing from YouTube until you press play.",
  },
  {
    id: "checks",
    title: "Checked like any other change",
    body: "Every change was looked at in a real browser at desktop and phone sizes, with lint and type checks, and layout shift was measured on the page.",
  },
];

// The studio's blockout (tools/studio/blockout.py, encode.sh), from the hero's camera: the same frame as
// the studio on the home page, so a visitor coming from there knows it.
const sizes = [1200, 1800, 2400];
const srcSet = (ext: string) => sizes.map((w) => `${studio(`blockout-${w}.${ext}`)} ${w}w`).join(", ");
const SIZES = "(min-width: 761px) min(72vw, 1400px), 96vw";

export default function BuiltPage() {
  return (
    <div className="lf lf-cs-page flex-1" style={{ "--band": "#6581df" } as React.CSSProperties}>
      <header className="lf-cs-top">
        <Link href="/#ai">Back to the site</Link>
        <span>Case study</span>
      </header>

      <main>
        {/* The home page's hero frame: the title centred and resting on the studio, two facts tucked into
            the space above its small letters, the intro and the way in on one baseline in the bottom
            corners. The hero's own classes, sized from this page's unit (site.css: .lf-built-hero). */}
        <section className="lf-built-hero" aria-labelledby="cs-h">
          <div className="lf-stage">
            <h1 id="cs-h" className="lf-name">
              How this site was built
            </h1>
            <p className="lf-name lf-name-ghost" aria-hidden>
              H
              <span className="lf-tuck">
                ow<span className="lf-tag">The studio<br />in stand-ins</span>
              </span>{" "}
              this site{" "}
              <span className="lf-tuck">
                was<span className="lf-tag">Before anything<br />was modelled</span>
              </span>{" "}
              built
            </p>
            <figure className="lf-object lf-blockout">
              <picture>
                <source type="image/avif" srcSet={srcSet("avif")} sizes={SIZES} />
                <img
                  src={studio("blockout-1800.webp")}
                  srcSet={srcSet("webp")}
                  sizes={SIZES}
                  width={2400}
                  height={1164}
                  alt="The studio from the home page as plain shapes: the folding screen, the plant, the desk and its three monitors, the capybara, the books and the easel."
                />
              </picture>
              {/* Said by the facts in the title on wide screens; shown under the studio on phones. */}
              <figcaption className="lf-sr lf-blockout-caption">
                The studio&apos;s blockout: every object as a stand-in at its real size and place, under the final camera
                and lights. I rendered it to judge the composition before modelling anything.
              </figcaption>
            </figure>
          </div>
          <div className="lf-foot">
            <div className="lf-intro">
              <p className="lf-role lf-built-lede">
                This site is a small case study in how I work with coding agents: decisions made in grilling rounds,
                prototypes judged on real screens, and nothing accepted until it was checked.
              </p>
              <a className="lf-primary" href={person.links.siteRepo} target="_blank" rel="noreferrer">
                The code on GitHub
              </a>
            </div>
          </div>
        </section>

        {/* The steps are short, so they sit in a grid, each title right above its text, rather than one
            full-width band each with the title far from the text. The code closes it, in the sixth place, so
            the grid comes out even at two and three columns. */}
        <div className="lf-steps">
          {steps.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id}>{s.title}</h2>
              <p>{s.body}</p>
            </section>
          ))}
          <section aria-labelledby="code" className="lf-steps-code">
            <h2 id="code">
              <a href={person.links.siteRepo} target="_blank" rel="noreferrer">
                This site&apos;s code on GitHub
              </a>
            </h2>
            <p>It holds the decision log, the instructions the agents follow, and the commits they co-authored.</p>
          </section>
        </div>
      </main>
      <Close onward={{ href: "/#work", label: "See the work" }} />
    </div>
  );
}
