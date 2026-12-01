// Inlined in the page right after the hero, so it runs as the HTML is read, before React loads.
//
// The studio waits unseen until the room and the things standing in it (the images marked data-part)
// have loaded and decoded, then appears in one piece (site.css cross-fades it with a small picture of
// it, then this takes data-reveal off, so the studio is as on a visit where it was all already here). A
// slow connection never shows the room drawn halfway or a capybara floating over a floor that hasn't
// arrived. There is no time limit: the picture is the whole studio, so it holds the place for as long
// as the render takes, and for good if a part fails to load. (A 6 s limit once showed the cut-outs
// without the room on slow 3G.)
//
// Without JavaScript, or on a visit where all of it is already here, nothing is hidden. (The text that
// waits for the fonts is handled by fonts-wait.ts.)
export const STUDIO_REVEAL = `(() => {
  const box = document.querySelector(".lf-studio");
  if (!box) return;
  const parts = [...box.querySelectorAll("img[data-part]")];
  const here = (img) => img.complete && img.naturalWidth > 0;
  if (parts.every(here)) return;
  box.dataset.reveal = "wait";
  Promise.all(parts.map((img) => new Promise((done, failed) => {
    if (here(img)) return done();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", failed, { once: true });
  }).then(() => img.decode().catch(() => {})))).then(() => {
    box.dataset.reveal = "in";
    setTimeout(() => delete box.dataset.reveal, 400);
  }, () => {});
})();`;
