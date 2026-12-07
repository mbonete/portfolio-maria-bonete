"use client";

import { useEffect } from "react";
import { desk } from "@/renders";
import { DESK_RENDERS } from "@/app/blog/desk-renders";

// The rest of the site, loaded in the background on the home page so a visitor who scrolls or follows a
// link finds it ready. It starts once the studio has appeared, its own layers have loaded and the page is
// idle, so the hero keeps the connection to itself on arrival:
//   - the screenshots below the hero, until then lazy, top to bottom;
//   - the blog desk's renders (about 210 KB), kept for the tab's life, so the desk arrives whole
//     (public/scripts/arrival.js);
//   - the loops' posters and, on a fast connection without Data Saver, their videos (about 4.5 MB in
//     all), through LoopVideo, which waits for this with onWarm.
// Each file is kept by the browser for a year (netlify.toml), so this happens once.

type Warmth = { videos: boolean };

let warmth: Warmth | null = null;
const waiting = new Set<(w: Warmth) => void>();
// Desk renders stay loaded while something holds them; without this a visit to the blog could find
// them dropped from memory and wait for them again.
const kept: HTMLImageElement[] = [];

// Calls `f` once the site is warming (at once, if it already is). Returns a function that stops waiting.
export function onWarm(f: (w: Warmth) => void) {
  if (warmth) f(warmth);
  else waiting.add(f);
  return () => void waiting.delete(f);
}

function warm() {
  for (const img of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) img.loading = "eager";
  for (const name of DESK_RENDERS) {
    const img = new Image();
    img.src = desk(`${name}.avif`);
    kept.push(img);
  }
  const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  warmth = { videos: !net?.saveData && (net?.effectiveType ?? "4g") === "4g" };
  for (const f of waiting) f(warmth);
  waiting.clear();
}

// Resolves once every image in `box` has loaded or failed.
const loaded = (box: Element) =>
  Promise.all(
    [...box.querySelectorAll("img")].map(
      (img) =>
        img.complete ||
        new Promise((done) => {
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        }),
    ),
  );

export default function Warm() {
  useEffect(() => {
    if (warmth) return;
    let gone = false;
    let mo: MutationObserver | undefined;
    const idle = (f: () => void) =>
      window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 3000 }) : window.setTimeout(f, 1200);
    // The studio's hidden layers are added once it has appeared (StudioScene.tsx), by the time the page
    // is idle; they load first.
    const go = () =>
      idle(() => {
        const box = document.querySelector(".lf-studio");
        void (box ? loaded(box) : Promise.resolve()).then(() => !gone && !warmth && warm());
      });
    const afterStudio = () => {
      const box = document.querySelector<HTMLElement>(".lf-studio");
      if (box?.dataset.reveal !== "wait") return go();
      mo = new MutationObserver(() => {
        if (box.dataset.reveal === "wait") return;
        mo?.disconnect();
        go();
      });
      mo.observe(box, { attributes: true, attributeFilter: ["data-reveal"] });
    };
    if (document.readyState === "complete") afterStudio();
    else addEventListener("load", afterStudio, { once: true });
    return () => {
      gone = true;
      mo?.disconnect();
      removeEventListener("load", afterStudio);
    };
  }, []);
  return null;
}
