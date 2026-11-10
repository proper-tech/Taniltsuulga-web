// Shared shell for the legal pages: same header/footer as the homepage, then a readable text column.
// Each section is [heading EN, heading MN, paragraphs EN[], paragraphs MN[]], shown through <T>.
import Link from "next/link";
import { T } from "./lang";
import { Logo, Footer } from "./parts";

export type Section = [string, string, string[], string[]];

export default function Legal({ title, updated, intro, sections }: {
  title: [string, string];
  updated: string; // ISO date, shown as-is
  intro: [string, string];
  sections: Section[];
}) {
  return (
    <>
      <header>
        <div className="wrap">
          <Logo />
          <div className="hd-r">
            <Link className="btn keep" href="/"><T en="← Home" mn="← Нүүр" /></Link>
          </div>
        </div>
      </header>

      <main className="wrap legal">
        <h1><T en={title[0]} mn={title[1]} /></h1>
        <p className="upd"><T en={`Last updated: ${updated}`} mn={`Сүүлд шинэчилсэн: ${updated}`} /></p>
        <p><T en={intro[0]} mn={intro[1]} /></p>
        {sections.map(([hEn, hMn, pEn, pMn], i) => (
          <section key={hEn}>
            <h2>{i + 1}. <T en={hEn} mn={hMn} /></h2>
            {pEn.map((p, j) => <p key={j}><T en={p} mn={pMn[j]} /></p>)}
          </section>
        ))}
      </main>

      <Footer />
    </>
  );
}
