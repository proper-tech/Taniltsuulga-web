"use client";
// The Residence 18 demo (page.tsx), one screen at a time (2026-12-16, owner: "only show the building; when a floor
// is picked, transition smoothly to the floor and show its plan").
//   the building   the tower at dusk fills the screen; every floor is a button laid over its band of the picture
//                  (FLOORS: measured from public/img/residence/tower-dusk.webp, each band from one slab's top edge to
//                  the next, as a share of the picture's height; the setback box on top is the penthouse).
//   the glide      choosing a floor zooms the picture onto that floor (one CSS transform on the picture's wrapper,
//                  worked out from the band's place), then the floor view fades in. "Building" glides back out.
//                  Under reduced motion it simply switches.
//   the floor      floors 2-17: the typical plan with its four residences as buttons, coloured by status, and the
//                  chosen one's card; floor 18: the penthouse, the clickable luxury apartment. Up / down step floors.
// All of it is sample data for a fictional building, and the page says so.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { T } from "../../lang";
import LuxuryApartment from "../../LuxuryApartment";

type L = [string, string];
const H = 3072; // the dusk picture's height in the measurements below
const EDGES = [255, 436, 574, 710, 848, 984, 1120, 1256, 1394, 1530, 1664, 1798, 1934, 2068, 2204, 2340, 2484]; // slab tops, top down
const pct = (px: number) => (px / H) * 100;
// the penthouse (18) in its setback box, then floors 17 down to 2
const FLOORS: { n: number; top: number; height: number; left: number; width: number }[] = [
  { n: 18, top: pct(80), height: pct(255 - 80), left: 23, width: 54 },
  ...EDGES.slice(0, -1).map((y, i) => ({ n: 17 - i, top: pct(y), height: pct(EDGES[i + 1] - y), left: 21.3, width: 57.4 })),
];
const GLIDE = 900; // ms: keep in step with .rs__zoom's transition in globals.css

type Status = "available" | "reserved" | "sold";
const STATUS: Record<Status, L> = { available: ["Available", "Чөлөөтэй"], reserved: ["Reserved", "Захиалсан"], sold: ["Sold", "Зарагдсан"] };
const FACING: Record<string, L> = { NW: ["north-west", "баруун хойд"], NE: ["north-east", "зүүн хойд"], SW: ["south-west", "баруун урд"], SE: ["south-east", "зүүн урд"], all: ["all four sides", "дөрвөн тал"] };
// the four residences of a typical floor: sample sizes; their outline on floor.webp, in % of its side
const UNITS = [
  { id: "A", area: 168, bedrooms: 3, bathrooms: 3, terrace: 12, facing: "NW", pts: "2,1 49.7,1 49.7,28.7 31.8,28.7 31.8,47.6 2,47.6" },
  { id: "B", area: 172, bedrooms: 3, bathrooms: 3, terrace: 12, facing: "NE", pts: "50.3,1 98,1 98,47.6 67.5,47.6 67.5,28.7 50.3,28.7" },
  { id: "C", area: 165, bedrooms: 3, bathrooms: 2, terrace: 14, facing: "SW", pts: "2,48.2 31.8,48.2 31.8,60.8 49.7,60.8 49.7,99 2,99" },
  { id: "D", area: 176, bedrooms: 3, bathrooms: 3, terrace: 14, facing: "SE", pts: "67.5,48.2 98,48.2 98,99 50.3,99 50.3,60.8 67.5,60.8" },
];
// sample availability: the same every visit, a mix down the tower
const status = (floor: number, i: number): Status => { const k = (floor * 7 + i * 3) % 10; return k < 3 ? "sold" : k === 3 ? "reserved" : "available"; };

export default function Residence() {
  const [view, setView] = useState<"building" | "floor">("building");
  const [floor, setFloor] = useState(12);
  const [unit, setUnit] = useState("B");
  const [zoom, setZoom] = useState<CSSProperties | undefined>(undefined); // the glide's transform, while it shows
  const stage = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // where the picture must move so the chosen floor's band sits in the middle of the stage, large
  const target = (n: number): CSSProperties | undefined => {
    const st = stage.current, w = wrap.current, f = FLOORS.find(x => x.n === n);
    if (!st || !w || !f) return undefined;
    const W = w.offsetWidth, Hh = w.offsetHeight;
    const bw = (f.width / 100) * W, bh = (f.height / 100) * Hh;
    const cx = ((f.left + f.width / 2) / 100) * W, cy = ((f.top + f.height / 2) / 100) * Hh;
    const k = Math.min((st.clientWidth * 0.92) / bw, (st.clientHeight * 0.6) / bh, 6);
    const tx = st.clientWidth / 2 - w.offsetLeft - k * cx, ty = st.clientHeight / 2 - w.offsetTop - k * cy;
    return { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(3)})` };
  };

  const pick = (n: number) => {
    setFloor(n);
    if (still()) { setView("floor"); return; }
    setZoom(target(n));
    timer.current = window.setTimeout(() => { setView("floor"); scrollTo({ top: 0, behavior: "instant" }); }, GLIDE);
  };
  const back = () => {
    if (still()) { setZoom(undefined); setView("building"); return; }
    setZoom(target(floor)); // come back in on the floor being left, then glide out to the whole tower
    setView("building");
    requestAnimationFrame(() => requestAnimationFrame(() => setZoom(undefined)));
  };
  const go = (n: number) => setFloor(Math.min(18, Math.max(2, n)));
  const u = UNITS.find(x => x.id === unit)!;
  const st = status(floor, UNITS.indexOf(u));

  if (view === "building") return (
    <div ref={stage} className="rs" data-gliding={zoom ? "" : undefined}>
      <div className="rs__title">
        <h1>Residence 18</h1>
        <p><T en="Choose a floor on the building. The top floor is the penthouse." mn="Барилга дээрээс давхраа сонгоно уу. Хамгийн дээд давхар нь пентхаус." /></p>
      </div>
      <div ref={wrap} className="rs__zoom" style={zoom}>
        <img src="/img/residence/tower-dusk.webp" width={1200} height={1800} alt="" />
        {FLOORS.map(f => (
          // while gliding, the floor being entered (or left) stays lit
          <button key={f.n} type="button" className="rp__floor" onClick={() => pick(f.n)} disabled={!!zoom} aria-pressed={!!zoom && f.n === floor}
                  style={{ top: `${f.top}%`, height: `${f.height}%`, left: `${f.left}%`, width: `${f.width}%` }}>
            <span>{f.n === 18 ? <T en="Penthouse" mn="Пентхаус" /> : <T en={`Floor ${f.n}`} mn={`${f.n} давхар`} />}</span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="rf">
      <div className="rp__floorbar">
        <button type="button" className="btn rf__back" onClick={back}><span aria-hidden="true">←</span> <T en="Building" mn="Барилга" /></button>
        <h2 aria-live="polite">{floor === 18 ? <T en="Floor 18 · Penthouse" mn="18 давхар · Пентхаус" /> : <T en={`Floor ${floor}`} mn={`${floor} давхар`} />}</h2>
        <button type="button" className="rp__step" onClick={() => go(floor - 1)} disabled={floor === 2} aria-label="Floor down / Доош">↓</button>
        <button type="button" className="rp__step" onClick={() => go(floor + 1)} disabled={floor === 18} aria-label="Floor up / Дээш">↑</button>
      </div>

      {floor === 18 ? (
        <div className="rf__body">
          <dl className="rp__facts rp__facts--4">
            <div><dt><T en="Area" mn="Талбай" /></dt><dd>245 m²</dd></div>
            <div><dt><T en="Terrace" mn="Дэнж" /></dt><dd>60 m²</dd></div>
            <div><dt><T en="Bedrooms" mn="Унтлагын өрөө" /></dt><dd>1</dd></div>
            <div><dt><T en="Faces" mn="Чиглэл" /></dt><dd><T en={FACING.all[0]} mn={FACING.all[1]} /></dd></div>
          </dl>
          <p className="rp__hint"><T en="Choose a room on the plan." mn="Төлөвлөлт дээрээс өрөөгөө сонгоно уу." /></p>
          <LuxuryApartment />
        </div>
      ) : (
        <div className="rf__grid">
          <div className="rf__planbox">
            <div className="rp__plan">
              <img src="/img/residence/floor.webp" width={1600} height={1600} alt="" />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="group" aria-label="Residences on this floor / Энэ давхрын орон сууц">
                {UNITS.map((x, i) => (
                  <polygon key={x.id} points={x.pts} className={`rp__unit is-${status(floor, i)}`} data-on={x.id === unit || undefined}
                           role="button" tabIndex={0} aria-pressed={x.id === unit} aria-label={`${floor}${x.id}`}
                           onClick={() => setUnit(x.id)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setUnit(x.id); } }} />
                ))}
              </svg>
              <div className="rp__tags" aria-hidden="true">
                {UNITS.map((x, i) => <span key={x.id} className={`is-${status(floor, i)}`} style={{ left: x.id === "A" || x.id === "C" ? "16%" : "84%", top: x.id < "C" ? "20%" : "80%" }}>{floor}{x.id}</span>)}
              </div>
            </div>
            <ul className="rp__legend">
              {(Object.keys(STATUS) as Status[]).map(k => <li key={k} className={`is-${k}`}><T en={STATUS[k][0]} mn={STATUS[k][1]} /></li>)}
            </ul>
          </div>

          <article className="rp__unitcard">
            <header>
              <h3><T en={`Residence ${floor}${u.id}`} mn={`${floor}${u.id} орон сууц`} /></h3>
              <span className={`rp__status is-${st}`}><T en={STATUS[st][0]} mn={STATUS[st][1]} /></span>
            </header>
            <dl className="rp__facts">
              <div><dt><T en="Area" mn="Талбай" /></dt><dd>{u.area} m²</dd></div>
              <div><dt><T en="Bedrooms" mn="Унтлагын өрөө" /></dt><dd>{u.bedrooms}</dd></div>
              <div><dt><T en="Bathrooms" mn="Угаалгын өрөө" /></dt><dd>{u.bathrooms}</dd></div>
              <div><dt><T en="Terrace" mn="Дэнж" /></dt><dd>{u.terrace} m²</dd></div>
              <div><dt><T en="Faces" mn="Чиглэл" /></dt><dd><T en={FACING[u.facing][0]} mn={FACING[u.facing][1]} /></dd></div>
              <div><dt><T en="Ceiling" mn="Таазны өндөр" /></dt><dd>3.1 m</dd></div>
            </dl>
            <div className="rp__pics">
              <img key={u.id} src={`/img/residence/unit-${u.id}.webp`} width={900} height={u.id < "C" ? 874 : 938} alt="" loading="lazy" />
              <picture>
                <source media="(max-width: 40rem)" srcSet="/img/residence/interior-m.webp" />
                <img src="/img/residence/interior.webp" width={1920} height={1086} alt="" loading="lazy" />
              </picture>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
