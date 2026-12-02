// The studio's renders (public/studio) and the blog desk's (public/blog/desk) are kept by browsers for a
// year (netlify.toml), so a refresh needs no request. Their URLs carry a hash of their folder, taken when
// the site is built (next.config.ts): a new render gets new URLs, and returning visitors fetch it.
export const studio = (file: string) => `/studio/${file}?v=${process.env.STUDIO_V}`;
export const desk = (file: string) => `/blog/desk/${file}?v=${process.env.DESK_V}`;
