"use client";

// Marks what is being read: every element with data-spy="<id>" gets aria-current="location" once the
// section with that id has passed 40% of the window, the article stage's reading line.
import { useEffect } from "react";

export default function ReadingMarker({ ids }: { ids: string[] }) {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = innerHeight * 0.4;
      let on = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) on = id;
      }
      document.querySelectorAll<HTMLElement>("[data-spy]").forEach((el) => {
        if (el.dataset.spy === on) el.setAttribute("aria-current", "location");
        else el.removeAttribute("aria-current");
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ids]);
  return null;
}
