// A list whose every point has a name (a case study's decisions, Switchboard's lanes): each name in the
// display face over its text, under a hairline, as in the home page's AI section, in one column so the
// section still reads top to bottom.
export default function NamedPoints({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  return (
    <ul className="lf-cs-named">
      {items.map((i) => (
        <li key={i.title}>
          <h3>{i.title}</h3>
          <p>{i.body}</p>
        </li>
      ))}
    </ul>
  );
}
