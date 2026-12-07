// What a page does as it arrives, while the HTML is read: before the first paint, and before React has
// loaded. Each page includes this file where its part is (src/app/_components/Arrival.tsx), and the tag's
// data-run names the part:
//   fonts   at the top of every page's body
//   studio  after the home page's hero
//   desk    at the end of the blog's desk
// When a link inside the site brings in the studio or the desk, React adds the tag without running it, so
// Arrival.tsx runs the part through self.lfArrival instead, before that page is painted.
//
// Without JavaScript, or when everything is already here, nothing is hidden. Each part runs once for the
// element it handles, so running it again (as React does once it has loaded) changes nothing.

self.lfArrival ??= (() => {
  const started = new WeakSet();
  const first = (el) => !!el && !started.has(el) && !!started.add(el);

  // Images that have arrived are held for the tab's life: a browser drops an image from memory once
  // nothing shows it, and the next visit to its page, by a link inside the site, would find it not yet
  // loaded and wait for it again, even from the cache.
  const held = new Map();
  const hold = (parts) => {
    for (const { currentSrc: src, naturalWidth } of parts)
      if (naturalWidth && !held.has(src)) held.set(src, Object.assign(new Image(), { src }));
  };

  // Hides `key` on `box` (data-<key>="wait") until every image in `parts` has finished loading. If they
  // all came within QUICK ms, from the browser's cache, the box shows at once: a fade would only read
  // as loading. Otherwise they decode, then the box shows (data-<key>="in": the CSS fades it in, 280 ms)
  // and the attribute comes off once the fade is over. An image that fails to load counts as arrived, so
  // the rest still appear, unless `whole` then says the box can't be shown without it: then it stays
  // hidden.
  const QUICK = 150;
  const wait = (box, key, parts, whole = () => true) => {
    if (parts.every((img) => img.complete) && whole()) return hold(parts);
    box.dataset[key] = "wait";
    const hidden = performance.now();
    const loaded = (img) =>
      new Promise((done) => {
        if (img.complete) return done();
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });
    Promise.all(parts.map(loaded)).then(() => {
      if (!whole()) return;
      hold(parts);
      if (performance.now() - hidden < QUICK) return void delete box.dataset[key];
      return Promise.all(parts.map((img) => img.decode().catch(() => {}))).then(() => {
        box.dataset[key] = "in";
        setTimeout(() => delete box.dataset[key], 400);
      });
    });
  };

  // While the two faces are still on their way, the CSS can paint before them; the stand-ins are sized to
  // the same widths, but text whose place depends on the exact letters would still move when they arrive:
  // the facts tucked into the name, and a line or two re-wrapping in the blog's reading column. That text
  // waits unseen (site.css: html[data-fonts="wait"]) until both faces have loaded, at most 3 s.
  const fonts = () => {
    const root = document.documentElement;
    if (!first(root) || !document.fonts) return;
    const css = getComputedStyle(root);
    const faces = ["--font-f-display", "--font-f-text"]
      .map((v) => css.getPropertyValue(v).split(",")[0].trim())
      .filter(Boolean)
      .map((family) => `1em ${family}`);
    if (faces.every((f) => document.fonts.check(f))) return;
    root.dataset.fonts = "wait";
    const show = () => (root.dataset.fonts = "in");
    Promise.all(faces.map((f) => document.fonts.load(f))).then(show, show);
    setTimeout(show, 3000);
  };

  // The studio waits unseen until the room and the things standing in it (the images marked data-part)
  // have loaded, then appears in one piece: at once if they came from the cache, otherwise cross-faded
  // (site.css) with the small picture of it inlined in the page. A slow connection never shows the room drawn halfway or a capybara floating
  // over a floor that hasn't arrived. There is no time limit: the picture is the whole studio, so it holds
  // the place for as long as the render takes. (A 6 s limit once showed the cut-outs without the room on
  // slow 3G.) StudioScene loads the studio's other layers once data-reveal has gone.
  // If a cut-out fails to load, the studio appears without it. If the room itself fails, the picture
  // stays in its place for good and the other layers never load: the cut-outs alone would float on the
  // blue.
  const studio = () => {
    const box = document.querySelector(".lf-studio");
    if (!first(box)) return;
    const room = box.querySelector('img[data-part="room"]');
    wait(box, "reveal", [...box.querySelectorAll("img[data-part]")], () => !room || room.naturalWidth > 0);
  };

  // The leaves' sway (blog.css, 11 s each way) is set to where the clock says, so a reload finds their
  // shadow where it was instead of back at the first keyframe. Then, for what isn't here yet, the desk
  // holds its arrival state (blog.css: a small picture of the oak, and each cover's colour under its
  // title) in two parts: the things on the desk (the cards, their shadows and the leaves, about 26 KB)
  // appear together, and the oak (180 KB) sharpens under them when it has loaded. The phone isn't waited
  // for: its screen loads lazily.
  const desk = () => {
    const box = document.querySelector(".lf-desk");
    if (!first(box)) return;
    for (const a of box.querySelector(".lf-desk-leaves")?.getAnimations() ?? []) a.currentTime = Date.now() % 22000;
    const oak = box.querySelector(".lf-desk-oak");
    wait(box, "things", [...box.querySelectorAll("img[data-part]")].filter((img) => img !== oak));
    if (oak) wait(box, "oak", [oak]);
  };

  return { fonts, studio, desk };
})();

self.lfArrival[document.currentScript?.dataset.run]?.();
