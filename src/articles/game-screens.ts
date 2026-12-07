import type { StaticImageData } from "next/image";
import coinsAdded from "@public/blog/screens/coins-added.webp";
import coinsPending from "@public/blog/screens/coins-pending.webp";
import coinsUnreachable from "@public/blog/screens/coins-unreachable.webp";
import level1Goal from "@public/blog/screens/level-1-goal.webp";
import level42 from "@public/blog/screens/level-42.webp";
import level46 from "@public/blog/screens/level-46.webp";
import level61Lesson from "@public/blog/screens/level-61-lesson.webp";
import mapSakuraWaters from "@public/blog/screens/map-sakura-waters.webp";

// The game screens the articles show, by the path their Markdown names (![alt](/blog/screens/...)).
// Each is imported so the build serves it under a hashed name that browsers keep for a year, with a small
// blurred copy to show while it loads. A new screen in an article needs its line here.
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
