// Inlined at the top of the body (layout.tsx), so it runs once the CSS has loaded and before the first
// paint. While the two faces are still on their way, the CSS can paint before them; the stand-ins are
// sized to the same widths, but text whose place depends on the exact letters would still move when
// they arrive: the facts tucked into the name, and a line or two re-wrapping in the blog's reading
// column. That text waits unseen (site.css: html[data-fonts="wait"]) until both faces have loaded, at
// most 3 s. Without JavaScript, or when the faces are already here, nothing waits.
export const FONTS_WAIT = `(() => {
  const root = document.documentElement;
  const css = getComputedStyle(root);
  const faces = ["--font-f-display", "--font-f-text"]
    .map((v) => css.getPropertyValue(v).split(",")[0].trim())
    .filter(Boolean)
    .map((family) => "1em " + family);
  if (!document.fonts || faces.every((f) => document.fonts.check(f))) return;
  root.dataset.fonts = "wait";
  const show = () => { delete root.dataset.fonts; };
  Promise.all(faces.map((f) => document.fonts.load(f))).then(show, show);
  setTimeout(show, 3000);
})();`;
