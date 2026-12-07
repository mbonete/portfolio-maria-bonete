import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// A hash of every file in some folders of public/ (only those ending in `ext`, if given), for the URLs of
// the renders and the loops' videos (src/renders.ts) and of the page's script (Arrival.tsx).
function version(dirs: string | string[], ext = "") {
  const h = createHash("sha256");
  for (const dir of [dirs].flat()) {
    const at = join(process.cwd(), "public", dir);
    for (const f of readdirSync(at).filter((f) => !f.startsWith(".") && f.endsWith(ext)).sort()) h.update(`${f}\0`).update(readFileSync(join(at, f)));
  }
  return h.digest("hex").slice(0, 10);
}

// The pages' security headers, on the built site (the dev server runs scripts these would block).
// Scripts come from the site itself, plus the small inline ones Next writes into each page to hand React
// its data: allowing those by a per-request nonce instead of 'unsafe-inline' would mean rendering every
// page on request. Images may also be the small pictures inlined in the pages (data:), and the only frame
// is YouTube's player, once a video is played. No other site may frame these pages.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Dev only: lets a phone on the local network load the dev scripts, so the page hydrates there.
  allowedDevOrigins: ["10.1.5.124", "10.1.1.4"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 70, 75, 90],
  },
  env: {
    STUDIO_V: version("studio"),
    DESK_V: version("blog/desk"),
    LOOPS_V: version(["screens", "marine-wobbles"], ".mp4"),
    SCRIPTS_V: version("scripts"),
  },
  async headers() {
    if (process.env.NODE_ENV !== "production") return [];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
