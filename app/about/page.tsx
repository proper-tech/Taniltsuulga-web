// About us (2026-12-15, owner: "explain what we make and how we make it, step by step, with images"). Three parts:
// who we are (moved here from the homepage), what we make (the three products, each with its demo), and how we
// make it (four steps, each shown with a real picture from one project, the residential complex: the architect's
// massing drawing we were given, our model of it in points, the finished render, and an apartment in 3D as the
// website shows it). Only confirmed facts (PRODUCT.md): no team size, founding year, client names or numbers.
// The step pictures are in public/img/about; model-points.webp is rendered from public/models/complex-points.bin
// (the same points as the homepage opening).
import type { Metadata } from "next";
import { T } from "../lang";
import { SiteHeader, Footer } from "../parts";
import Motion from "../Motion";

export const metadata: Metadata = {
  title: "Бидний тухай | Тусгал XP",
  description: "Тусгал XP: тавилга, интерьерийн материал, барилгын компаниудад интерактив 3D вэбсайт бүтээдэг Улаанбаатарын студи. Бид юу хийдэг, хэрхэн хийдэг вэ.",
  alternates: { canonical: "/about" },
};

type L = [string, string]; // [English, Mongolian]

// Who we are: one row per plain fact, each already confirmed elsewhere on the site
const FACTS: [L, L][] = [
  [["Based in", "Байршил"], ["Ulaanbaatar, Mongolia", "Улаанбаатар, Монгол Улс"]],
  [["We work with", "Хэнтэй ажилладаг"], ["Furniture stores, interior-material sellers and property developers", "Тавилгын дэлгүүр, интерьерийн материал борлуулагч, барилгын компани"]],
  [["How we work", "Хэрхэн ажилладаг"], ["Our team builds every 3D model in-house from your real drawings, products and samples, then launches your website and looks after it.",
    "3D загвар бүрийг таны зураг төсөл, бүтээгдэхүүн, материалын дээжид үндэслэн манай баг өөрсдөө бүтээж, вэбсайтыг ашиглалтад оруулан техникийн үйлчилгээг хариуцна."]],
];

// What we make: the three products, worded as on the homepage's tabs
const MAKE: { name: L; for: L; line: L; img: string; href: string }[] = [
  { name: ["3D showroom", "3D шоурум"], for: ["For furniture stores", "Тавилгын дэлгүүрт"],
    line: ["Every product in true-to-scale 3D, a room planner and AR, so customers check that it fits before they buy.",
           "Бүтээгдэхүүн бүрийг бодит хэмжээгээр нь 3D-ээр, өрөө төлөвлөгч болон AR-тай нь: хэрэглэгч худалдан авахаасаа өмнө багтах эсэхийг шалгана."],
    img: "/demos/furniture/img/hero-m.webp", href: "/demos/furniture/index.html" },
  { name: ["Interior visualizer", "Интерьер дүрслэл"], for: ["For interior-material sellers", "Интерьерийн материал борлуулагчдад"],
    line: ["Your wall panels and flooring in a real room, by day and by evening, with a cost calculator.",
           "Таны ханын хавтан, шалны материалыг бодит өрөөнд, өдөр болон оройн гэрэлд, үнийн тооцоолууртай нь."],
    img: "/demos/interior/ren/sage_oakf_eve-m.webp", href: "/demos/interior/index.html" },
  { name: ["Digital twin", "Дижитал ихэр"], for: ["For property developers", "Барилгын компаниудад"],
    line: ["The whole complex in 3D: pick a floor, open an apartment in 2D and 3D, see the view from its windows.",
           "Цогцолборыг бүхэлд нь 3D-ээр: давхраа сонгож, орон сууцыг 2D, 3D-ээр нээж, цонхны үзэмжийг харна."],
    img: "/img/complex-aerial-m.webp", href: "https://sebotse.vercel.app/" },
];

// How we make it: the steps of one real project, a residential complex, in the order the work happens
const STEPS: { head: L; body: L; img: string; alt: L; w: number; h: number; dark?: boolean }[] = [
  { head: ["Your drawings", "Таны зураг төсөл"],
    body: ["You send what you already have: architectural plans and sections, product photos and dimensions, or material samples.",
           "Та өөрт байгаа материалаа илгээнэ: барилгын зураг төсөл, зүсэлт, бүтээгдэхүүний зураг ба хэмжээ, эсвэл материалын дээж."],
    img: "/img/about/drawings-massing.webp", w: 974, h: 668,
    alt: ["The architect's massing drawing of a residential complex: two towers on a podium and an annex",
          "Орон сууцны цогцолборын архитектурын эзэлхүүний зураг: подиум дээрх хоёр цамхаг, хажуугийн барилга"] },
  { head: ["Our 3D model", "Бидний 3D загвар"],
    body: ["Our team builds an accurate 3D model from them, at true scale, floor by floor.",
           "Манай баг тэдгээрт үндэслэн бодит хэмжээтэй, давхар бүрээр нь нарийвчилсан 3D загвар бүтээнэ."],
    img: "/img/about/model-points.webp", w: 1600, h: 1200, dark: true,
    alt: ["Our 3D model of the same complex, drawn in points of light", "Тухайн цогцолборын 3D загвар, гэрлийн цэгүүдээр"] },
  { head: ["Photo-real images", "Бодит мэт дүрслэл"],
    body: ["We add materials, light, streets and trees, and render pictures that read like photographs.",
           "Материал, гэрэлтүүлэг, гудамж, ногоон байгууламжийг нэмж, гэрэл зураг мэт дүрслэл гаргана."],
    img: "/img/complex-aerial-m.webp", w: 960, h: 540,
    alt: ["A golden-hour aerial render of the finished complex", "Бэлэн цогцолборын үдшийн нарны гэрэлтэй агаарын дүрслэл"] },
  { head: ["Your interactive website", "Таны интерактив вэбсайт"],
    body: ["Everything goes into a website your customers explore in the browser: every floor, apartment and finish. We launch it and look after it.",
           "Бүгдийг хэрэглэгчид тань хөтчөөсөө шууд үзэх вэбсайтад оруулна: давхар, орон сууц, материал бүрийг. Бид ашиглалтад оруулж, үйлчилгээг нь хариуцна."],
    img: "/img/about/apartment-3d-plan.webp", w: 1485, h: 1332,
    alt: ["One apartment of the complex in 3D, furnished, as the website shows it", "Цогцолборын нэг орон сууц, тавилгатай 3D төлөвлөлт, вэбсайт дээр харагдах байдлаар"] },
];

export default function About() {
  return (
    <>
      <SiteHeader />

      <main className="page">
        <section className="container about about--page">
          <div className="about__grid">
            <h1 className="section-head"><T en="Who we are" mn="Бид хэн бэ" /></h1>
            <div className="about__body">
              <p className="about__lead">
                <T en="Tusgal XP is a studio in Ulaanbaatar, Mongolia, that builds interactive 3D websites and platforms for furniture stores, interior-material sellers and property developers."
                   mn="Тусгал XP бол Монгол Улсын Улаанбаатар хотод байрладаг, тавилгын дэлгүүр, интерьерийн материалын борлуулагч, үл хөдлөх хөрөнгийн бүтээн байгуулагчдад интерактив 3D вэбсайт, платформ хийдэг студи юм." />
              </p>
              <dl className="lines">
                {FACTS.map(([dt, dd]) => (
                  <div key={dt[0]}><dt><T en={dt[0]} mn={dt[1]} /></dt><dd><T en={dd[0]} mn={dd[1]} /></dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="container make" aria-labelledby="make-h">
          <h2 className="section-head" id="make-h"><T en="What we make" mn="Бид юу хийдэг вэ" /></h2>
          <div className="make__grid">
            {MAKE.map(m => (
              <a key={m.name[0]} className="make__item" href={m.href} target="_blank" rel="noopener">
                <img src={m.img} alt="" width={960} height={540} loading="lazy" />
                <span className="make__for"><T en={m.for[0]} mn={m.for[1]} /></span>
                <h3><T en={m.name[0]} mn={m.name[1]} /></h3>
                <p><T en={m.line[0]} mn={m.line[1]} /></p>
                <span className="make__go"><T en="Open the demo" mn="Демо нээх" /></span>
              </a>
            ))}
          </div>
        </section>

        <section className="container how-made" aria-labelledby="how-h">
          <h2 className="section-head" id="how-h"><T en="How we make it" mn="Бид хэрхэн бүтээдэг вэ" /></h2>
          <p className="how-made__lead">
            <T en="One real project, a residential complex, from the drawings we were given to the website its buyers use."
               mn="Бодит нэг төсөл, орон сууцны цогцолбор: бидэнд ирсэн зураг төслөөс худалдан авагчдын ашигладаг вэбсайт хүртэл." />
          </p>
          <ol className="how-made__steps">
            {STEPS.map((s, i) => (
              <li key={s.head[0]} className="how-made__step">
                <figure className={s.dark ? "how-made__pic is-dark" : "how-made__pic"}>
                  {/* the description is the caption, in the page's language; the img itself needs no second one */}
                  <img src={s.img} width={s.w} height={s.h} loading="lazy" alt="" />
                  <figcaption className="sr-only"><T en={s.alt[0]} mn={s.alt[1]} /></figcaption>
                </figure>
                {/* the numbers carry the order the work happens in */}
                <span className="how-made__n">{String(i + 1).padStart(2, "0")}</span>
                <h3><T en={s.head[0]} mn={s.head[1]} /></h3>
                <p><T en={s.body[0]} mn={s.body[1]} /></p>
              </li>
            ))}
          </ol>
        </section>

        <section className="container page-cta">
          <h2><T en="Have a project in mind?" mn="Төсөл байна уу?" /></h2>
          <div className="actions">
            <a className="btn btn--primary" href="/#contact"><T en="Start a project" mn="Төсөл эхлүүлэх" /></a>
            <a className="btn" href="/pricing"><T en="See prices" mn="Үнэ харах" /></a>
          </div>
        </section>
      </main>

      <Footer />
      <Motion /> {/* last: runs after the page has hydrated */}
    </>
  );
}
