// Each cover card's render, by its colour, and the card's mean colour in it (lit, so a little off the flat
// colour), which holds the card's place under the title until the render has loaded.
export const covers: Record<string, { card: string; lit: string }> = {
  "#63bdea": { card: "marine", lit: "#6cc7f4" },
  "#17130f": { card: "ink", lit: "#1f1916" },
  "#f98f99": { card: "coral", lit: "#f7949d" },
};

// Every render on the desk, by name: the oak, the leaves' shadow, and each card with its shadow. The home
// page loads them in the background (Warm.tsx), so the blog's desk arrives whole.
export const DESK_RENDERS = [
  "desk",
  "leaves",
  ...Object.values(covers).flatMap(({ card }) => [`report-${card}`, `shadow-${card}`]),
];
