// The three kinds of business, as three rows one after another (2026-12-15, owner: "larger demo, separate the 3
// features into a continuous row, keep only the feature name, layout left, right, left"; replaces the tabs).
// Each row is the name and a large picture of that demo, the name on the left, then the right, then the left.
// Both the name and the picture open the demo in a new tab. The interior row shows the before/after slider
// (Compare.tsx) instead of a still, with its demo link as a button under it, off the picture, so dragging
// the slider and opening the demo never get in each other's way. The unit picker row (first) is a picture card like the others; it
// opens the Residence 18 demo (2026-12-16, owner). The leads and checklists that the tabs carried are in git
// history before this date.
import { T } from "./lang";
import Compare from "./Compare";

type L = [string, string];
export type Solution = { id: string; name: L; href?: string; img: string; imgW: number; imgH: number; compare?: boolean };

const Arrow = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;

export default function Showcase({ items }: { items: Solution[] }) {
  return (
    <ol className="sols">
      {items.map((s, i) => (
        <li key={s.id} className={i % 2 ? "sol sol--flip" : "sol"}>
          <h3 className="sol__name">
            {/* a row with no demo to open would have a plain name */}
            {s.href ? <a href={s.href} target="_blank" rel="noopener"><T en={s.name[0]} mn={s.name[1]} /></a> : <T en={s.name[0]} mn={s.name[1]} />}
          </h3>
          <div className="sol__media">
            {s.compare ? <>
              <Compare />
              {/* below the slider, not on it: on the picture every click belongs to the drag (2026-12-18, owner) */}
              <a className="btn btn--primary sol__open" href={s.href} target="_blank" rel="noopener">
                <T en="Open the demo" mn="Демо нээх" /><Arrow />
              </a>
            </> : (
              // the picture is a second way into the same demo; the name above is the one in the tab order
              <a className="shot" href={s.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
                <img src={s.img} alt="" width={s.imgW} height={s.imgH} loading={i === 0 ? "eager" : "lazy"} />
                <span className="shot__cta"><T en="Open the demo" mn="Демо нээх" /><Arrow /></span>
              </a>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
