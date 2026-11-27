import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./site.css";
import OverscrollColour from "./_components/OverscrollColour";
import { FONTS_WAIT } from "./_components/fonts-wait";
import { share, siteUrl } from "@/share";

// Hina Mincho for the big names, Instrument Sans for everything else.
// Hina Mincho is a Japanese font: from Google it comes in about 120 slices, and next/font/google wrote
// a @font-face rule for each into the CSS every page waits for (94 KB of its 104). The site's text is
// all within the Latin slice, so that slice alone is served from here (OFL: fonts/HinaMincho-OFL.txt).
const display = localFont({
  src: "./fonts/HinaMincho-Regular-latin.woff2",
  variable: "--font-f-display",
  weight: "400",
  style: "normal",
  // The name is the page's first word: rather than show it for a moment in Times and then swap, it
  // waits unseen for its own face (a few tenths of a second on a slow phone; Times after 3 s).
  display: "block",
  // Times sized to Hina Mincho's width (globals.css), so nothing moves when the face arrives.
  adjustFontFallback: false,
  fallback: ["Hina Mincho Fallback", "serif"],
});

const text = Instrument_Sans({
  variable: "--font-f-text",
  subsets: ["latin"],
  // Arial sized to Instrument Sans's width (globals.css), measured on the top bar's links.
  adjustFontFallback: false,
  fallback: ["Instrument Sans Fallback", "system-ui", "sans-serif"],
});

const title = "Maria Bonete: full-stack developer";
const description =
  "Full-stack developer working remotely from Madrid: web and mobile (React Native and native Android). Case studies, shipped projects, and how I work with coding agents.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: title, template: "%s · Maria Bonete" },
  description,
  ...share({ title, description, path: "/", image: "site" }),
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-fonts is set by the inline script below before React loads (fonts-wait.ts).
    <html lang="en" className={`${display.variable} ${text.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: FONTS_WAIT }} />
        <OverscrollColour />
        {children}
      </body>
    </html>
  );
}
