// Pricing (2026-12-15, owner: "put a price tag on each feature we make: website, hosting, 3D model, interior
// model etc"). One list per kind of work; each line is one thing we make, how it is counted, and its price.
// Since 2026-12-16 the property developers' items are the calculator (Calculator.tsx, prices from the owner's sheet
// in estimate.ts), and the website and hosting lines carry that sheet's prices; every price is an estimate.
// THE PRICES: set `mnt` on each line below (whole tögrög, e.g. 1500000). A line whose price is null is left out of
// the price list and shown under "Not sure what you need?" instead, so the page never shows a number nobody agreed to.
// `from: true` shows "from ₮…" for a starting price.
import type { Metadata } from "next";
import { T } from "../lang";
import { SiteHeader, Footer } from "../parts";
import Motion from "../Motion";
import Calculator from "./Calculator";

export const metadata: Metadata = {
  title: "Үнэ | Тусгал XP",
  description: "Тусгал XP-ийн үнэ: вэбсайт хөгжүүлэлт, хостинг, бүтээгдэхүүний 3D загвар, интерьер, барилгын 3D загвар.",
  alternates: { canonical: "/pricing" },
};

type L = [string, string]; // [English, Mongolian]
type Line = { name: L; what: L; per: L; mnt: number | null; from?: boolean };

const ONCE: L = ["one-time", "нэг удаа"];
const PRICES: { group: L; lines: Line[] }[] = [
  { group: ["Website", "Вэбсайт"], lines: [
    { name: ["Interactive 3D website", "Интерактив 3D вэбсайт"], per: ONCE, mnt: 3_000_000, from: true,
      what: ["Design and development of your site, with your 3D models built in.", "Таны 3D загварууд багтсан вэбсайтын дизайн, хөгжүүлэлт."] },
    { name: ["Hosting and maintenance", "Хостинг ба техникийн үйлчилгээ"], per: ["per month", "сард"], mnt: 500_000, from: true,
      what: ["Keeping the site online and fast, updates and fixes.", "Вэбсайтын хэвийн, хурдан ажиллагаа, шинэчлэл, засвар."] },
  ] },
  { group: ["For furniture stores", "Тавилгын дэлгүүрт"], lines: [
    { name: ["3D product model", "Бүтээгдэхүүний 3D загвар"], per: ["per product", "бүтээгдэхүүн тутам"], mnt: null,
      what: ["One piece of furniture in true-to-scale 3D, from your photos and dimensions; also shown in AR on phones.",
             "Нэг тавилгыг таны зураг, хэмжээнд үндэслэн бодит хэмжээгээр нь 3D-ээр; утсан дээр AR-аар бас харагдана."] },
    { name: ["3D showroom", "3D шоурум"], per: ONCE, mnt: null,
      what: ["A showroom customers walk through, with your products in place.", "Таны бүтээгдэхүүн байрласан, хэрэглэгч дотуур нь алхаж үзэх шоурум."] },
    { name: ["Room planner", "Өрөө төлөвлөгч"], per: ONCE, mnt: null,
      what: ["Customers enter their room's size, place your furniture and check fit and door clearance.",
             "Хэрэглэгч өрөөнийхөө хэмжээг оруулж, тавилгаа байрлуулан багтаамж, хаалганы зайг шалгана."] },
  ] },
  { group: ["For interior-material sellers", "Интерьерийн материал борлуулагчдад"], lines: [
    { name: ["Material in 3D", "Материалын 3D дүрслэл"], per: ["per material", "материал тутам"], mnt: null,
      what: ["One wall panel or floor, made from your sample to look real in light.", "Нэг ханын хавтан эсвэл шалыг таны дээжээс гэрэлд бодит харагдахаар бүтээнэ."] },
    { name: ["Interior room model", "Интерьерийн өрөөний загвар"], per: ["per room", "өрөө тутам"], mnt: null,
      what: ["A furnished room your materials are shown in, by day and by evening.", "Таны материал харагдах, өдөр болон оройн гэрэлтэй тавилгатай өрөө."] },
    { name: ["Cost calculator", "Үнийн тооцоолуур"], per: ONCE, mnt: null,
      what: ["Works out quantities and cost from the customer's measurements, at your prices.", "Хэрэглэгчийн хэмжээгээр материалын хэрэгцээ, үнийг таны үнээр тооцно."] },
  ] },
  { group: ["Video", "Видео"], lines: [
    { name: ["Short film", "Богино хэмжээний кино"], per: ["per film", "кино тутам"], mnt: null,
      what: ["A cinematic film made from your 3D model: a flight round the building, through the rooms or past your products, for social media and ads.",
             "Таны 3D загвараас бүтээсэн кино маягийн бичлэг: барилгыг тойрон нисэх, өрөөгөөр аялах эсвэл бүтээгдэхүүнийг харуулах; сошиал медиа, сурталчилгаанд."] },
    { name: ["Introduction video", "Танилцуулга видео"], per: ["per video", "видео тутам"], mnt: null,
      what: ["A video that introduces your project, products or company, made from your 3D renders.",
             "Таны төсөл, бүтээгдэхүүн эсвэл компанийг танилцуулах, 3D дүрслэлээс бүтээсэн видео."] },
  ] },
];

const money = (n: number) => "₮" + n.toLocaleString("en-US");
// Priced lines stay in the price list; lines without a price (mnt: null) are listed under "Not sure what you need?"
// instead (2026-12-19, owner), so the list shows only real prices. A group with no priced line drops out of the list.
const split = (priced: boolean) => PRICES
  .map(g => ({ ...g, lines: g.lines.filter(l => (l.mnt !== null) === priced) }))
  .filter(g => g.lines.length > 0);
const PRICED = split(true);
const QUOTED = split(false);

export default function Pricing() {
  return (
    <>
      <SiteHeader />

      <main className="page container pricing">
        <header className="pricing__head">
          <h1 className="section-head"><T en="Pricing" mn="Үнэ" /></h1>
          <p className="pricing__lead">
            <T en="Pay once for what we build, then a monthly fee keeps your site online and looked after. Pick only what your business needs; we put it together into one quote."
               mn="Бүтээх зүйлдээ нэг удаа төлж, сарын төлбөрөөр вэбсайтаа хэвийн ажиллуулна. Бизнестээ хэрэгтэйгээ л сонгоно уу; бид нэг үнийн санал болгон нэгтгэнэ." />
          </p>
        </header>

        {/* property developers: the estimate, module by module (Calculator.tsx) */}
        <section className="pricing__group pricing__calc" aria-labelledby="calc-h">
          <h2 id="calc-h"><T en="Digital twin for property developers: estimate" mn="Барилгын компанийн дижитал ихэр: үнийн тооцоолол" /></h2>
          <p className="pricing__sub"><T en="Tick what you need and enter your project's size. The prices are estimates from our current rates."
                                         mn="Хэрэгтэйгээ сонгож, төслийнхөө хэмжээг оруулна уу. Үнэ нь одоогийн тарифт үндэслэсэн ойролцоо дүн." /></p>
          <Calculator />
        </section>

        {PRICED.map(g => (
          <section key={g.group[0]} className="pricing__group" aria-label={g.group[0]}>
            <h2><T en={g.group[0]} mn={g.group[1]} /></h2>
            <ul className="pricing__list">
              {g.lines.map(l => (
                <li key={l.name[0]} className="pricing__line">
                  <div>
                    <h3><T en={l.name[0]} mn={l.name[1]} /></h3>
                    <p><T en={l.what[0]} mn={l.what[1]} /></p>
                  </div>
                  <div className="pricing__price">
                    <strong>{l.from && <T en="from " mn="" />}{money(l.mnt!)}{l.from && <T en="" mn="-с эхлэн" />}</strong>
                    <em><T en="estimate" mn="ойролцоо үнэ" /></em>
                    <span><T en={l.per[0]} mn={l.per[1]} /></span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="page-cta">
          <h2><T en="Not sure what you need?" mn="Юу хэрэгтэйгээ мэдэхгүй байна уу?" /></h2>
          <p><T en="Tell us about your business and we will put together a quote." mn="Бизнесийнхээ талаар бидэнд хэлээрэй, бид үнийн санал боловсруулна." /></p>
          {QUOTED.map(g => (
            <div key={g.group[0]} className="page-cta__group">
              <h3><T en={g.group[0]} mn={g.group[1]} /></h3>
              <ul className="pricing__list">
                {g.lines.map(l => (
                  <li key={l.name[0]} className="pricing__line">
                    <div>
                      <h4><T en={l.name[0]} mn={l.name[1]} /></h4>
                      <p><T en={l.what[0]} mn={l.what[1]} /></p>
                    </div>
                    <div className="pricing__price"><span><T en={l.per[0]} mn={l.per[1]} /></span></div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="actions">
            <a className="btn btn--primary" href="/#contact"><T en="Get a quote" mn="Үнийн санал авах" /></a>
            <a className="btn" href="/about"><T en="How we work" mn="Бид хэрхэн ажилладаг" /></a>
          </div>
        </section>
      </main>

      <Footer />
      <Motion />
    </>
  );
}
