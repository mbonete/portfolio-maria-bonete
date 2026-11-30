import Close from "@/app/_components/Close";
import { caseStudies, marineWobbles, switchboard } from "@/content";

// The case studies in the order the home page shows them; the last leads back to the first.
const order = [
  { slug: "marine-wobbles", title: marineWobbles.title },
  ...caseStudies.map((c) => ({ slug: c.slug, title: c.title })),
  { slug: switchboard.slug, title: switchboard.title },
];

// Every case study ends the same way: the contact, then the next case study in the footer line.
export default function CaseEnd({ slug }: { slug: string }) {
  const next = order[(order.findIndex((c) => c.slug === slug) + 1) % order.length];
  return <Close onward={{ href: `/work/${next.slug}`, label: `Next: ${next.title}` }} />;
}
