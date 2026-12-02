"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { preload } from "react-dom";

type Part = "fonts" | "studio" | "desk";

declare global {
  interface Window {
    lfArrival?: Record<Part, () => void>;
  }
}

// public/scripts/arrival.js. Its URL carries a hash of its folder, taken when the site is built
// (next.config.ts), so browsers keep it for a year (netlify.toml) and fetch it again when it changes.
const src = `/scripts/arrival.js?v=${process.env.SCRIPTS_V}`;

// True in the server's HTML and while React takes it over; false when React renders this itself.
const noop = () => () => {};
const useInHtml = () => useSyncExternalStore(noop, () => false, () => true);

// Runs one part of arrival.js here, as the HTML is read, before the first paint. The file is fetched from
// the head alongside the stylesheet, which the first paint waits for anyway. When a link inside the site
// brings this in, React wouldn't run a script tag it adds, so there is none: the part runs from here,
// before that page is painted. On a full load the script has already run it, and this changes nothing.
export default function Arrival({ run }: { run: Part }) {
  preload(src, { as: "script" });
  useLayoutEffect(() => {
    window.lfArrival?.[run]();
  }, [run]);
  // It has to run before the first paint, so it is neither async nor deferred.
  // eslint-disable-next-line @next/next/no-sync-scripts
  return useInHtml() ? <script src={src} data-run={run} /> : null;
}
