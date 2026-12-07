// ProperTech homepage. Redesign 2026-12-05: the dark product-site standard (quality bar Matterport, Vercel,
// Linear), for the new concept: interactive 3D for furniture stores, interior-material sellers and property
// developers. Static server component; client JS: the hero's 3D model (three/HeroStage), the business tabs
// (Showcase, which now holds the before/after slider in its interiors tab), the scroll-driven room beside the
// steps (three/RoomStage), the survey (Survey), the scroll reveals (Motion), the phone menu and the EN/MN switch.
// (2026-12-06, owner: two 3D animations added; the slider moved from the hero frame to the interiors tab.)
// Second pass the same day (owner): one hero button, the audience "doors" and the separate contact block removed
// (the survey replaces it), tabs instead of three stacked blocks and an FAQ added.
// Every capability named here is one a demo below really has; no clients are named and no prices are given
// (PRODUCT.md, "Evidence on Hand"). Sebotse is shown by name (2026-12-07, owner): its developer did not take the
// system, so it is presented as our own demo project, never as a client; its figures are the architect's.
import Showcase, { type Solution } from "./Showcase";
import HeroStage from "./three/HeroStage";
import RoomStage from "./three/RoomStage";
import Survey from "./Survey";
import Motion from "./Motion";
import { T } from "./lang";
import { EMAIL, PHONES, INSTAGRAM, SiteHeader, Footer } from "./parts";

// The digital-twin showcase is a separate Next.js app with its own public address (COMPLEX below, 2026-12-06,
// owner); the developers tab and the Sebotse section open it in a new tab.
// The decorator and furniture demos are static copies of github.com/proper-tech/Interior- and
// github.com/proper-tech/furniture (their site/ folders, 2026-12-04) under public/demos/, so they deploy with
// this app. Next does not serve a folder's index.html for "/demos/x/", hence the explicit index.html.
// ponytail: copied, not linked; re-copy site/ when either repo changes.
// The furniture copy is patched for showcasing (2026-12-05): its cart no longer opens the real store's Messenger,
// and the store's phone and branch address are gone (search "ProperTech showcase copy" in its index.html).
// A fresh re-copy brings the real Messenger link back: re-apply that patch every time.
const INTERIOR = "/demos/interior/index.html";
const FURNITURE = "/demos/furniture/index.html";
const COMPLEX = "https://sebotse-seven.vercel.app/";

type L = [string, string]; // [English, Mongolian]

// The three solutions, one tab each. `does`: what the client's customers can do, each one taken from the demo
// itself (furniture: its README "Юу хийдэг вэ"; interior: the decorator's panels and calculator; developers: the
// complex site's README "What is where"). The 360° tour demo link was dropped (2026-12-05): it only ran on this Mac.
// Pictures (2026-12-06, owner): photo-quality Blender renders, not UI captures: the furniture demo's showroom,
// the interior demo's sage-wall evening render, and the complex aerial from ~/Desktop/Sebotse/public/media/renders.
const SOLUTIONS: Solution[] = [
  { id: "furniture", tab: ["Furniture stores", "Тавилгын дэлгүүр"],
    head: ["A showroom your customers walk through from home.", "Худалдан авагч тань гэрээсээ алхаж үзэх шоурум."],
    lead: ["Your real products, modelled to size, in a 3D room customers can explore and plan with.",
           "Таны бодит бараа яг хэмжээгээрээ, худалдан авагчийн үзэж төлөвлөж болох 3D өрөөнд."],
    img: "/demos/furniture/img/hero.webp", imgW: 1920, imgH: 1080,
    does: [
      ["Walk around a 3D showroom", "3D шоурумаар алхаж үзэх"],
      ["Open every product in 3D, with its dimensions", "Бараа бүрийг хэмжээтэй нь 3D-ээр нээх"],
      ["See it in their own room with AR on a phone", "Утсаараа AR-аар өрөөндөө тавьж харах"],
      ["Enter their room size, drag furniture in and check it fits and the doors open", "Өрөөний хэмжээгээ оруулж, тавилгаа чирж байрлуулаад багтах, хаалга нээгдэхийг шалгах"],
      ["Send the order straight to your Messenger", "Захиалгаа шууд таны Messenger руу илгээх"],
    ],
    demo: { href: FURNITURE, label: ["Open the furniture demo", "Тавилгын демо нээх"] } },
  { id: "interiors", tab: ["Interior materials", "Интерьерийн материал"],
    head: ["Let customers choose finishes in a real room.", "Худалдан авагч материалаа бодит өрөөнд сонгоно."],
    lead: ["Your wall panels and flooring in a lit 3D room, priced for the customer’s own space.",
           "Таны ханын хавтан, шалыг гэрэлтэй 3D өрөөнд харуулж, худалдан авагчийн талбайгаар үнэлнэ."],
    img: "/demos/interior/ren/sage_oakf_eve.webp", imgW: 1920, imgH: 1080, compare: true,
    does: [
      ["Swap wall panels, flooring and lighting and watch the room change", "Ханын хавтан, шал, гэрлээ сольж өрөө өөрчлөгдөхийг харах"],
      ["Compare day and evening light on the same finish", "Нэг материалыг өдөр, оройн гэрэлд харьцуулах"],
      ["See photo-quality renders of every combination", "Хослол бүрийн бодит чанартай рендер үзэх"],
      ["Enter the wall and floor size and get quantities and a price", "Хана, шалны хэмжээгээ оруулж тоо ширхэг, үнээ авах"],
    ],
    demo: { href: INTERIOR, label: ["Open the interior demo", "Интерьерийн демо нээх"] } },
  { id: "developers", tab: ["Property developers", "Барилгын компани"],
    head: ["Digital twins of complexes and apartments.", "Цогцолбор болон орон сууцны дижитал ихэр."],
    lead: ["Every floor, apartment and room of a real complex, built from the architect’s drawings. Buyers walk through it before it is finished.",
           "Бодит цогцолборын давхар, байр, өрөө бүрийг архитекторын зургаас бүтээсэн. Худалдан авагч барилга дуусахаас өмнө дотор нь орж үзнэ."],
    img: "/img/complex-aerial.webp", imgW: 1920, imgH: 1080,
    does: [
      ["Pick a floor on a 3D model of the complex", "Цогцолборын 3D загвар дээр давхраа сонгох"],
      ["Open 2D and 3D plans of every apartment", "Байр бүрийн 2D, 3D зургийг нээх"],
      ["See the real view from every window", "Цонх бүрээс харагдах бодит үзэмжийг харах"],
      ["Take a 360° tour of every apartment", "Байр бүрээр 360°-аар аялах"],
      ["Compare two apartments side by side", "Хоёр байрыг зэрэгцүүлж харьцуулах"],
    ],
    demo: { href: COMPLEX, label: ["Open the complex demo", "Цогцолборын демо нээх"] } },
];

// Our work: the Sebotse complex, shown as our own demo project (2026-12-07, owner). The figures are from the
// capacity table on the architect's general plan (Sebotse's src/data/building.ts); the pictures are that
// project's own output: a rendered apartment plan, a crop of a photographic 360° tour and a real window view.
const CASE_FIGURES: { n: string; label: L }[] = [
  { n: "155", label: ["apartments", "байр"] },
  { n: "16", label: ["storeys", "давхар"] },
  { n: "94", label: ["heated parking spaces", "дулаан зогсоол"] },
];
const CASE_SHOTS: { img: string; w: number; h: number; cap: L }[] = [
  { img: "/img/case-plan.webp", w: 876, h: 960, cap: ["A plan for every apartment", "Байр бүрийн зураг"] },
  { img: "/img/case-tour.webp", w: 1024, h: 861, cap: ["A 360° walk through every apartment", "Байр бүрээр 360° аялал"] },
  { img: "/img/case-view.webp", w: 960, h: 540, cap: ["The real view from the windows", "Цонхноос харагдах бодит үзэмж"] },
];

// How a project runs. Steps 1-2 are the confirmed "built in-house from real drawings and products"; step 3 is
// the confirmed pricing model (setup fee, then a monthly service fee). No timelines: none are confirmed.
const STEPS: { head: L; body: L }[] = [
  { head: ["Send us your drawings or products", "Зураг, бараагаа илгээнэ"],
    body: ["Floor plans and sections for a building; product photos and dimensions for furniture; samples and sizes for materials.",
           "Барилгын давхрын зураг, зүсэлт; тавилгын зураг, хэмжээ; материалын дээж, хэмжээ."] },
  { head: ["We build it in 3D", "Бид 3D-ээр бүтээнэ"],
    body: ["Our team models everything in-house from your real drawings and products, then builds the interactive site around it.",
           "Манай баг бүх зүйлийг таны бодит зураг, бараанаас өөрсдөө загварчилж, интерактив сайтыг нь бүтээнэ."] },
  { head: ["We launch and run it", "Бид нээж, ажиллуулна"],
    body: ["We put it online and keep it running and maintained for a monthly service fee.",
           "Сайтыг онлайнд гаргаж, сарын үйлчилгээний төлбөрөөр тогтмол ажиллуулж, арчилна."] },
];

// One package per audience. Each card says what its setup builds; the fee model is stated once above them.
// `need` is the survey option the card's button ticks (/?need=<id>#contact, read by Survey.tsx).
const PACKAGES: { name: L; for: L; setup: L[]; need: string }[] = [
  { name: ["3D showroom", "3D шоурум"], for: ["For furniture stores", "Тавилгын дэлгүүрт"], need: "showroom",
    setup: [["Your products modelled in 3D to their real dimensions", "Таны барааг яг хэмжээгээр нь 3D-ээр загварчилна"],
            ["A walk-through showroom with a room planner and AR", "Өрөө төлөвлөгч, AR-тай, алхаж үзэх шоурум"],
            ["Orders sent straight to your Messenger", "Захиалга шууд таны Messenger руу ирнэ"]] },
  { name: ["Interior decorator", "Интерьер чимэглэгч"], for: ["For interior-material sellers", "Интерьерийн материалын борлуулагчид"], need: "decorator",
    setup: [["Your wall and floor finishes made into real 3D materials", "Таны хана, шалны материалыг бодит 3D материал болгоно"],
            ["A lit room with day and evening renders of every combination", "Хослол бүрийн өдөр, оройн рендертэй гэрэлтэй өрөө"],
            ["A calculator set to your prices and pack sizes", "Таны үнэ, савлагааны хэмжээгээр тооцдог тооцоолуур"]] },
  { name: ["Digital twin", "Дижитал ихэр"], for: ["For property developers", "Барилгын компанид"], need: "twin",
    setup: [["The complex modelled from the architect’s drawings", "Цогцолборыг архитекторын зургаас загварчилна"],
            ["A floor picker, 2D and 3D plans and window views", "Давхар сонгогч, 2D, 3D зураг, цонхны үзэмж"],
            ["A 360° tour of every apartment plan", "Байрны төлөвлөлт бүрийн 360° аялал"]] },
];

// FAQ: only confirmed facts (PRODUCT.md). No timelines or prices: none are confirmed.
const FAQ: { q: L; a: L }[] = [
  { q: ["What do you need from us to start?", "Эхлэхэд бидэнд юу хэрэгтэй вэ?"],
    a: ["For a building, the floor plans and sections; for furniture, product photos and dimensions; for materials, samples and sizes. We model everything else in-house.",
        "Барилгад давхрын зураг, зүсэлт; тавилгад барааны зураг, хэмжээ; материалд дээж, хэмжээ хэрэгтэй. Үлдсэнийг бид өөрсдөө загварчилна."] },
  { q: ["Can buyers see an apartment before the building is finished?", "Барилга дуусаагүй байхад худалдан авагч байраа үзэж болох уу?"],
    a: ["Yes. We build the complex from the architect’s drawings, so buyers can open every floor and apartment while it is still under construction.",
        "Болно. Цогцолборыг архитекторын зургаас бүтээдэг тул барилга баригдаж байх үед ч давхар, байр бүрийг нээж үзэх боломжтой."] },
  { q: ["What is the monthly fee for?", "Сарын төлбөр юунд зориулагдсан бэ?"],
    a: ["It keeps your site online and maintained after launch. The setup fee covers building it; we quote both after seeing your project.",
        "Нээсний дараа сайтыг тань онлайнд ажиллуулж, арчлахад зориулагдана. Тохируулгын төлбөр нь бүтээх ажлыг хамарна; хоёуланг нь төслийг тань харсны дараа үнэлнэ."] },
  { q: ["Can I try it before talking to you?", "Ярилцахаасаа өмнө туршиж үзэж болох уу?"],
    a: ["Yes. The furniture, interior and complex demos on this page are working sites; open them in your browser, nothing to install.",
        "Болно. Энэ хуудсан дахь тавилга, интерьер, цогцолборын демо бол ажиллаж буй сайт; хөтөч дээрээ нээгээд үзээрэй, юу ч суулгах шаардлагагүй."] },
];

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main>
        <section className="hero">
          <div className="container hero__head">
            {/* short enough for two lines on a 390px phone in both languages (finish review); the sub line below names
                who "they" are */}
            <h1><T en="Customers see it. Then they call you." mn="Бодитоор нь хараад, тантай холбогдоно." /></h1>
            <p className="hero__lead">
              <T en="Interactive 3D websites for furniture stores, interior-material sellers and property developers. Your customers open your real products and rooms in 3D before they buy."
                 mn="Тавилгын дэлгүүр, интерьерийн материалын борлуулагч, барилгын компанид зориулсан интерактив 3D вэбсайт. Худалдан авагч тань бодит бараа, өрөөг тань худалдан авахаасаа өмнө 3D-ээр нээж үзнэ." />
            </p>
            <div className="actions">
              <a className="btn btn--primary" href={INTERIOR} target="_blank" rel="noopener"><T en="Try the live demo" mn="Демо туршиж үзэх" /></a>
            </div>
          </div>
          {/* the window frame holds the 3D bed: drawn as lines, then built solid; drag to turn it */}
          <div className="container hero__frame">
            <div className="frame">
              <div className="frame__bar" aria-hidden="true"><i /><i /><i /><span>propertech · furniture</span></div>
              <HeroStage />
            </div>
            <p className="frame__cap">
              <T en="A real product model from our furniture demo."
                 mn="Манай тавилгын демоны бодит барааны 3D загвар." />
            </p>
          </div>
        </section>

        <section className="solutions" id="solutions">
          <div className="container">
            <h2 className="section-head" data-reveal><T en="3D for your kind of business" mn="Таны бизнест тохирох 3D" /></h2>
            <div data-reveal><Showcase items={SOLUTIONS} /></div>
          </div>
        </section>

        <section className="case" id="work">
          <div className="container">
            <div className="case__head" data-reveal>
              <p className="case__kicker"><T en="Our work" mn="Манай ажил" /></p>
              <h2 className="section-head"><T en="Sebotse: a whole complex, open before it is finished." mn="Сэбоцэ: баригдаж дуусаагүй цогцолборыг бүтнээр нь нээж үзнэ." /></h2>
              <p className="case__lead">
                <T en="Our own demo project: two 16-storey towers on a podium in Ulaanbaatar, modelled from the architect’s drawings. Buyers pick a floor, open any apartment’s plan, walk through it in 360° and see the real view from its windows."
                   mn="Манай өөрсдийн демо төсөл: Улаанбаатар дахь подиум дээрх 16 давхар хоёр цамхагийг архитекторын зургаас загварчилсан. Худалдан авагч давхраа сонгож, дурын байрны зургийг нээж, 360°-аар дотор нь алхаж, цонхноос нь харагдах бодит үзэмжийг хардаг." />
              </p>
              <dl className="case__figures">
                {CASE_FIGURES.map(f => (
                  <div key={f.n}><dt><T en={f.label[0]} mn={f.label[1]} /></dt><dd>{f.n}</dd></div>
                ))}
              </dl>
            </div>
            <div className="case__shots">
              {CASE_SHOTS.map(c => (
                <figure key={c.img} className="case__shot" data-reveal>
                  <img src={c.img} alt="" width={c.w} height={c.h} loading="lazy" />
                  <figcaption><T en={c.cap[0]} mn={c.cap[1]} /></figcaption>
                </figure>
              ))}
            </div>
            <div className="actions case__actions" data-reveal>
              <a className="btn btn--primary" href={COMPLEX} target="_blank" rel="noopener"><T en="Open Sebotse" mn="Сэбоцэ-ийг нээх" /></a>
            </div>
          </div>
        </section>

        <section className="how" id="how">
          <div className="container">
            <h2 className="section-head" data-reveal><T en="From your drawings to a live 3D site" mn="Таны зургаас амьд 3D сайт хүртэл" /></h2>
            {/* wide screens: the room stays in view beside the steps and builds as they scroll past */}
            <div className="how__grid">
              <div className="how__stage" data-reveal><RoomStage /></div>
              <ol className="steps">
                {STEPS.map((st, i) => (
                  <li key={st.head[0]} className="step">
                    {/* the numbers carry the order the work happens in */}
                    <span className="step__n">{i + 1}</span>
                    <h3><T en={st.head[0]} mn={st.head[1]} /></h3>
                    <p><T en={st.body[0]} mn={st.body[1]} /></p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="packages" id="packages">
          <div className="container">
            <div className="packages__head" data-reveal>
              <h2 className="section-head"><T en="Packages" mn="Багц" /></h2>
              <p className="packages__model">
                <T en="Every package is a one-time setup fee, then a monthly service fee that keeps your site online and maintained. We quote after seeing your project."
                   mn="Багц бүр нэг удаагийн тохируулгын төлбөр, дараа нь сайтыг тань онлайнд ажиллуулж, арчлах сарын үйлчилгээний төлбөртэй. Төслийг тань харсны дараа үнийн санал өгнө." />
              </p>
            </div>
            <div className="plans">
              {PACKAGES.map(p => (
                <article key={p.name[0]} className="plan" data-reveal>
                  <h3><T en={p.name[0]} mn={p.name[1]} /></h3>
                  <p className="plan__for"><T en={p.for[0]} mn={p.for[1]} /></p>
                  <p className="plan__label"><T en="Setup builds" mn="Тохируулгаар бүтээнэ" /></p>
                  <ul className="checks">{p.setup.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
                  <a className="btn plan__cta" href={`/?need=${p.need}#contact`}><T en="Get a quote" mn="Үнийн санал авах" /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="faq" id="faq">
          <div className="container faq__grid">
            <h2 className="section-head" data-reveal><T en="Questions" mn="Түгээмэл асуулт" /></h2>
            <div className="faq__list" data-reveal>
              {FAQ.map(f => (
                <details key={f.q[0]} className="qa">
                  <summary><T en={f.q[0]} mn={f.q[1]} /></summary>
                  <p><T en={f.a[0]} mn={f.a[1]} /></p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* the survey replaces the old contact block: what they need, then how to reach them */}
        <section className="contact" id="contact">
          <div className="container contact__grid">
            <div className="contact__side" data-reveal>
              <h2><T en="Tell us about your project" mn="Төслийнхөө тухай хэлээрэй" /></h2>
              <p className="contact__lead">
                <T en="Answer a few questions and we’ll call you. Prefer to talk now? Call or write to us directly."
                   mn="Хэдэн асуултад хариулбал бид тан руу залгана. Шууд ярих бол утсаар эсвэл зурвасаар холбогдоорой." />
              </p>
              <dl className="lines">
                <div><dt><T en="Phone" mn="Утас" /></dt>
                  <dd>{PHONES.map(p => <a key={p} href={`tel:+976${p.replaceAll(" ", "")}`}>+976 {p}</a>)}</dd></div>
                <div><dt><T en="Email" mn="Имэйл" /></dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
                <div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">@{INSTAGRAM}</a></dd></div>
              </dl>
            </div>
            <div className="contact__form" data-reveal><Survey /></div>
          </div>
        </section>
      </main>

      <Footer />
      {/* last, so its effect runs after the whole page has hydrated */}
      <Motion />
    </>
  );
}
