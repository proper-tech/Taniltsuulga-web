// Residence 18: a demo developer site (2026-12-15, owner: "add a demo site with a luxury building and unit
// picker"). A fictional luxury tower, built the way we build a developer's sales site. Since 2026-12-16 (owner) the
// page is only the building, and a floor once picked (Residence.tsx). Every picture was generated for it
// (public/img/residence/PROVENANCE.md, public/img/luxury/PROVENANCE.md) and every figure is sample data; the bar
// across the top says so on every visit. Linked from the homepage's unit picker and luxury rows.
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "../../lang";
import LangToggle from "../../LangToggle";
import Residence from "./Residence";

export const metadata: Metadata = {
  title: "Residence 18 · Demo | Тусгал XP",
  description: "Тусгал XP-ийн бүтээсэн жишээ сайт: тансаг зэрэглэлийн орон сууцны барилга, давхар болон орон сууц сонгогчтой.",
  alternates: { canonical: "/demos/residence" },
};

export default function ResidenceDemo() {
  return (
    <div className="res">
      <p className="res__demo">
        <span><T en="Demo site made by Tusgal XP. The building and every figure are samples." mn="Тусгал XP-ийн бүтээсэн жишээ сайт. Барилга болон бүх тоо баримт жишээ болно." /></span>
        <Link href="/"><T en="Back to Tusgal XP" mn="Тусгал XP руу буцах" /></Link>
      </p>

      <header className="res__top">
        <Link className="res__cta" href="/#contact"><T en="Want one for your building?" mn="Барилгадаа ийм сайт хүсэж байна уу?" /></Link>
        <LangToggle />
      </header>

      {/* the whole page is the building, then a floor (Residence.tsx) */}
      <main>
        <Residence />
      </main>
    </div>
  );
}
