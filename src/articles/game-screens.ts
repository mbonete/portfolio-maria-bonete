import type { StaticImageData } from "next/image";
import coinsAdded from "@/media/blog/screens/coins-added.webp";
import coinsPending from "@/media/blog/screens/coins-pending.webp";
import coinsUnreachable from "@/media/blog/screens/coins-unreachable.webp";
import level1Goal from "@/media/blog/screens/level-1-goal.webp";
import level42 from "@/media/blog/screens/level-42.webp";
import level46 from "@/media/blog/screens/level-46.webp";
import level61Lesson from "@/media/blog/screens/level-61-lesson.webp";
import mapSakuraWaters from "@/media/blog/screens/map-sakura-waters.webp";

// The game screens the articles show, by the name their Markdown gives them (![alt](/blog/screens/...)).
// The files are in src/media/blog/screens, each beside its provenance record, and are imported so the
// build serves each under a hashed name that browsers keep for a year, with a small blurred copy to show
// while it loads. A new screen in an article needs its line here.
export const gameScreens: Record<string, StaticImageData> = {
  "/blog/screens/coins-added.webp": coinsAdded,
  "/blog/screens/coins-pending.webp": coinsPending,
  "/blog/screens/coins-unreachable.webp": coinsUnreachable,
  "/blog/screens/level-1-goal.webp": level1Goal,
  "/blog/screens/level-42.webp": level42,
  "/blog/screens/level-46.webp": level46,
  "/blog/screens/level-61-lesson.webp": level61Lesson,
  "/blog/screens/map-sakura-waters.webp": mapSakuraWaters,
};
