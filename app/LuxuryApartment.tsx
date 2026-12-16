"use client";
// The clickable luxury apartment (2026-12-15, owner: "add a clickable luxury apartment"). A concept, not one of our
// projects: the plan and the five room pictures were generated for it (public/img/luxury/PROVENANCE.md), and the
// page says "Concept" on it. The chosen room fills the frame; the furnished plan sits in its corner as a map, and
// each room on it is a button: click, tap, or Tab then Enter. The room areas on the map are where those rooms are
// in plan.webp, as shares of its width and height (left, top, width, height, in %).
import { useState } from "react";
import { T } from "./lang";

type L = [string, string];
type Room = { id: string; name: L; box: [number, number, number, number] };
const ROOMS: Room[] = [
  { id: "living", name: ["Living room", "Зочны өрөө"], box: [20.5, 42, 35.5, 51] },
  { id: "kitchen", name: ["Kitchen and dining", "Гал тогоо, хоолны өрөө"], box: [62.5, 38, 32.5, 55] },
  { id: "bedroom", name: ["Master bedroom", "Унтлагын өрөө"], box: [20.5, 4, 30, 37] },
  { id: "bathroom", name: ["Bathroom", "Угаалгын өрөө"], box: [70.5, 4, 24.5, 33] },
  { id: "terrace", name: ["Terrace", "Дэнж"], box: [2, 3, 16, 94] },
];

export default function LuxuryApartment() {
  const [cur, setCur] = useState(ROOMS[0]);
  return (
    <div className="lux">
      <figure className="lux__view">
        <picture key={cur.id}>
          <source media="(max-width: 40rem)" srcSet={`/img/luxury/${cur.id}-m.webp`} />
          <img src={`/img/luxury/${cur.id}.webp`} width={1920} height={1086} alt="" />
        </picture>
        <figcaption className="lux__room" aria-live="polite"><T en={cur.name[0]} mn={cur.name[1]} /></figcaption>
        <span className="lux__tag"><T en="Concept" mn="Концепт" /></span>
      </figure>

      <div className="lux__map">
        <img src="/img/luxury/plan.webp" width={1600} height={1200} alt="" loading="lazy" />
        {ROOMS.map(r => (
          <button key={r.id} type="button" className="lux__spot" aria-pressed={r.id === cur.id} onClick={() => setCur(r)}
                  style={{ left: `${r.box[0]}%`, top: `${r.box[1]}%`, width: `${r.box[2]}%`, height: `${r.box[3]}%` }}>
            <span><T en={r.name[0]} mn={r.name[1]} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}
