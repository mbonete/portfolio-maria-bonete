import { experience } from "@/content";

// Every role on one time scale, from the first role's first month to the month the site is built: a
// bar per stretch worked, so the overlaps and the roles worked in two stretches show at a glance, and a
// hairline with its year at each January. Each row links to its role; ReadingMarker marks the row of
// the role being read.
const month = (ym: string, now: number) => {
  if (ym === "now") return now;
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + m - 1;
};

export default function CareerScale() {
  const built = new Date();
  const now = built.getFullYear() * 12 + built.getMonth();
  const start = Math.min(...experience.flatMap((x) => x.periods.map((p) => month(p.from, now))));
  const total = now - start + 1;
  const pct = (n: number) => `${(n / total) * 100}%`;
  const years: number[] = [];
  for (let y = Math.floor(start / 12) + 1; y <= Math.floor(now / 12); y++) years.push(y);

  return (
    <nav className="lf-exp-scale" aria-label="The roles on one time scale">
      <div className="lf-exp-years" aria-hidden>
        {years.map((y) => (
          <span key={y} style={{ "--at": pct(y * 12 - start) } as React.CSSProperties}>
            {y}
          </span>
        ))}
      </div>
      <ol>
        {experience.map((x) => (
          <li key={x.id}>
            <a href={`#role-${x.id}`} data-spy={`role-${x.id}`}>
              <span className="lf-exp-name">{x.company}</span>
              <span className="lf-exp-track" aria-hidden>
                {x.periods.map((p) => (
                  <span
                    key={p.from}
                    className="lf-exp-bar"
                    style={
                      {
                        "--l": pct(month(p.from, now) - start),
                        "--w": pct(month(p.to, now) - month(p.from, now) + 1),
                      } as React.CSSProperties
                    }
                  />
                ))}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
