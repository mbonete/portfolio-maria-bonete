import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// A hash of every file in a folder of public/, for the renders' URLs (src/renders.ts).
function version(dir: string) {
  const at = join(process.cwd(), "public", dir);
  const h = createHash("sha256");
  for (const f of readdirSync(at).filter((f) => !f.startsWith(".")).sort()) h.update(`${f}\0`).update(readFileSync(join(at, f)));
  return h.digest("hex").slice(0, 10);
}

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
  },
};

export default nextConfig;
