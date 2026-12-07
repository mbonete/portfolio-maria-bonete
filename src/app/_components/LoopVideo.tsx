"use client";

import type { StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { loopVideo } from "@/renders";

// A short silent loop that plays only while it is on screen, and never under reduced motion (the
// poster stands in for it). Its poster and video load only once the phone comes within a screen of the
// view, so the loops further down the page don't take bandwidth from the hero on arrival. The phone's
// screen has a fixed shape, so nothing moves when they arrive.
export default function LoopVideo({ src, poster, label }: { src: string; poster: StaticImageData; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!near || !video || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), {
      threshold: 0.25,
    });
    io.observe(video);
    return () => io.disconnect();
  }, [near]);

  return (
    <video
      ref={ref}
      src={near ? loopVideo(src) : undefined}
      poster={near ? poster.src : undefined}
      muted
      loop
      playsInline
      preload={near ? "metadata" : "none"}
      aria-label={label}
    />
  );
}
