"use client";

import { getImageProps, type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { loopVideo } from "@/renders";
import { onWarm } from "./Warm";

// A short silent loop that plays only while it is on screen, and never under reduced motion (the
// poster stands in for it). Its poster and video load once the phone comes within a screen of the view,
// or earlier, when the home page loads the rest of the site in the background (Warm.tsx): then the whole
// video loads ahead on a fast connection, unless motion is reduced. Until then the loops further down the
// page don't take bandwidth from the hero on arrival. The phone's screen has a fixed shape, so nothing
// moves when they arrive, and a blurred copy of the poster, inlined in the page, holds its place.
export default function LoopVideo({ src, poster, label }: { src: string; poster: StaticImageData; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [whole, setWhole] = useState(false);
  const { backgroundImage, backgroundSize, backgroundPosition, backgroundRepeat } =
    getImageProps({ src: poster, alt: "", placeholder: "blur" }).props.style ?? {};

  useEffect(
    () =>
      onWarm(({ videos }) => {
        setNear(true);
        setWhole(videos && !matchMedia("(prefers-reduced-motion: reduce)").matches);
      }),
    [],
  );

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
      preload={whole ? "auto" : near ? "metadata" : "none"}
      aria-label={label}
      style={{ backgroundImage, backgroundSize, backgroundPosition, backgroundRepeat }}
    />
  );
}
