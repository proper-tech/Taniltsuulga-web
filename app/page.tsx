// Tusgal XP homepage (the studio was called ProperTech until 2026-12-08). Redesign 2026-12-07 (owner: "a hook like that site's black hole, and the things round it"):
// the page is chapters. 1 the opening, a black full-screen stage where dust falls together into a building of
// light and scrolling makes it solid (three/Opening); 2 one statement that lights up as it is read (Scrub);
// 3 a light chapter for the three kinds of business, pinned on wide screens, with a live picture per solution
// (Solutions; phones get the tabs, Showcase); 4 the room that builds itself beside the steps (three/RoomStage);
// 5 packages and questions on paper; 6 the survey. Still a static server component; the client parts are those,
// the scroll behaviours (Motion: section spy, reveals, line-by-line headings, smooth wheel scrolling), the phone
// menu and the EN/MN switch. The earlier dark product-site version (2026-12-05) is in git history.
// Every capability named here is one a demo below really has; no clients are named and no prices or numbers
// are given (PRODUCT.md, "Evidence on Hand").
import { type Solution } from "./Showcase";
import Solutions from "./Solutions";
import Scrub from "./Scrub";
import Reel from "./Reel";
import Wordmark from "./Wordmark";
import Depth from "./Depth";
import Opening from "./three/Opening";
import RoomStage from "./three/RoomStage";
import Survey from "./Survey";
import Motion from "./Motion";
import { T, TL } from "./lang";
import { EMAIL, PHONES, INSTAGRAM, SiteHeader, Footer } from "./parts";

// The digital-twin showcase is a separate Next.js app with its own public address (COMPLEX below, 2026-12-06,
// owner); the developers tab opens it in a new tab. The address and the site itself carry the client's name:
// the owner chose to link it all the same, and nothing on this site spells that name out.
// The decorator and furniture demos are static copies of github.com/proper-tech/Interior- and
// github.com/proper-tech/furniture (their site/ folders, 2026-12-04) under public/demos/, so they deploy with
// this app. Next does not serve a folder's index.html for "/demos/x/", hence the explicit index.html.
// ponytail: copied, not linked; re-copy site/ when either repo changes.
// The furniture copy is patched for showcasing (2026-12-05): its cart no longer opens the real store's Messenger,
// and the store's phone and branch address are gone (search "ProperTech showcase copy", the old name in its index.html).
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

// The moving line between the solutions and the steps: short names for things the demos above really do.
const CAPABILITIES: L[] = [
  ["3D showroom", "3D шоурум"], ["AR in your own room", "Өрөөндөө AR-аар"], ["Room planner", "Өрөө төлөвлөгч"],
  ["Wall and floor finishes", "Хана, шалны материал"], ["Day and evening light", "Өдөр, оройн гэрэл"], ["Price calculator", "Үнийн тооцоолуур"],
  ["Floor picker", "Давхар сонгогч"], ["2D and 3D plans", "2D, 3D төлөвлөгөө"], ["Window views", "Цонхны үзэмж"], ["360° tours", "360° аялал"],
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
        {/* 1 · The opening: a black full-screen stage where dust in the dark falls together into the building,
            drawn in light; scrolling makes it solid and brings the camera in (three/Opening). */}
        <section className="opening">
          <div className="opening__track">
            <div className="opening__stage">
              <Opening />
              <div className="opening__head">
                <h1 data-lines><TL en="Customers see it. Then they call you." mn="Бодитоор нь хараад, тантай холбогдоно." /></h1>
                <div className="opening__sub">
                  <p>
                    <T en="Interactive 3D websites for furniture stores, interior-material sellers and property developers."
                       mn="Тавилгын дэлгүүр, интерьерийн материалын борлуулагч, барилгын компанид зориулсан интерактив 3D вэбсайт." />
                  </p>
                  <div className="actions">
                    <a className="btn btn--primary" href={INTERIOR} target="_blank" rel="noopener"><T en="Try the live demo" mn="Демо туршиж үзэх" /></a>
                    <a className="btn" href="#contact"><T en="Start a project" mn="Төсөл эхлүүлэх" /></a>
                  </div>
                </div>
              </div>
              {/* three lines, one at a time, while the building becomes solid */}
              <p className="opening__line" data-l={1}><T en="It starts as a drawing." mn="Бүх зүйл зургаас эхэлнэ." /></p>
              <p className="opening__line" data-l={2}><T en="We build it in 3D, floor by floor." mn="Бид түүнийг давхар давхраар нь 3D болгоно." /></p>
              <p className="opening__line" data-l={3}><T en="Your buyers walk in before it is built." mn="Худалдан авагч тань баригдаж дуусаагүй байхад нь орж үзнэ." /></p>
            </div>
          </div>
        </section>

        {/* 2 · What we do, in one statement that lights up as it is read. Every clause is from "what do you need
            from us" (FAQ): drawings, dimensions, samples; modelled in-house. */}
        <section className="statement">
          <div className="container">
            <p className="eyebrow"><T en="What we do" mn="Бид юу хийдэг вэ" /></p>
            <Scrub en="*Buildings* [[/img/complex-aerial.webp]] from the architect’s drawings. *Furniture* [[/img/inline/bed.webp]] at its real size. *Materials* [[/img/inline/materials.webp]] from the actual sample. All made in-house, so your customers see exactly what they will get."
                   mn="*Барилга* [[/img/complex-aerial.webp]] архитекторын зургаас. *Тавилга* [[/img/inline/bed.webp]] бодит хэмжээгээрээ. *Материал* [[/img/inline/materials.webp]] жинхэнэ дээжээс. Бүгдийг өөрсдөө 3D-ээр бүтээдэг тул худалдан авагч тань авах гэж буй зүйлээ яг байгаагаар нь хардаг." />
          </div>
        </section>

        {/* the demos' renders hang in depth around one sentence and come toward the reader as the page scrolls */}
        <Depth />

        {/* 3 · The three kinds of business: a graphite chapter, pinned on wide screens (Solutions) */}
        <section className="solutions chapter" id="solutions">
          {/* a graphite chapter with a slow aurora and a glow that follows the mouse (globals.css "chapter", Motion.tsx 3b) */}
          <div className="chapter__fx" aria-hidden="true">
            <div className="chapter__sky"><i className="chapter__aurora" /><i className="chapter__glow" /></div>
          </div>
          <div className="container">
            <h2 className="section-head" data-lines><TL en="3D for your kind of business" mn="Таны бизнест тохирох 3D" /></h2>
            <Solutions items={SOLUTIONS} />
          </div>
        </section>

        {/* the demos' renders on a slowly turning drum; a card on the near side opens its demo (Reel) */}
        <section className="reel">
          <div className="container reel__head" data-reveal>
            <h2><T en="Three demos. All three are working sites." mn="Гурван демо. Гурвуулаа ажиллаж буй сайт." /></h2>
            <p><T en="Open them in your browser. There is nothing to install." mn="Хөтөч дээрээ нээгээд үзээрэй. Юу ч суулгах шаардлагагүй." /></p>
          </div>
          <Reel />
        </section>

        {/* what the three demos let a customer do, as one line that never stops moving: every item is in a demo */}
        <div className="marquee" aria-hidden="true">
          {[0, 1].map(k => (
            <p key={k}>
              {CAPABILITIES.map(([en, mn]) => <span key={en}><T en={en} mn={mn} /></span>)}
            </p>
          ))}
        </div>

        <section className="how" id="how">
          <div className="container">
            <h2 className="section-head" data-lines><TL en="From your drawings to a live 3D site" mn="Таны зургаас амьд 3D сайт хүртэл" /></h2>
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

        <section className="packages chapter" id="packages">
          <div className="chapter__fx" aria-hidden="true">
            <div className="chapter__sky"><i className="chapter__aurora" /><i className="chapter__glow" /></div>
          </div>
          <div className="container">
            <div className="packages__head" data-reveal>
              <h2 className="section-head" data-lines><TL en="Packages and pricing" mn="Багц ба үнэ" /></h2>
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
                  <ul className="checks" data-stagger>{p.setup.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
                  <a className="btn plan__cta" href={`/?need=${p.need}#contact`}><T en="Get a quote" mn="Үнийн санал авах" /></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="faq chapter" id="faq">
          <div className="chapter__fx" aria-hidden="true">
            <div className="chapter__sky"><i className="chapter__aurora" /><i className="chapter__glow" /></div>
          </div>
          <div className="container faq__grid">
            <h2 className="section-head" data-lines><TL en="Questions" mn="Түгээмэл асуулт" /></h2>
            <div className="faq__list" data-reveal data-stagger>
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
              <h2 data-lines><TL en="Tell us about your project" mn="Төслийнхөө тухай хэлээрэй" /></h2>
              <p className="contact__lead">
                <T en="Answer a few questions and we’ll call you. Prefer to talk now? Call or write to us directly."
                   mn="Хэдэн асуултад хариулбал бид тан руу залгана. Шууд ярих бол утсаар эсвэл зурвасаар холбогдоорой." />
              </p>
              <dl className="lines" data-stagger>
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

      {/* the name, as large as the page is wide, closing it */}
      {/* what the name means, just over the name and its reflection (2026-12-08, owner) */}
      <p className="wordmark__note">
        <T en="Tusgal is Mongolian for “reflection”: your project, reflected exactly, online."
           mn="Тусгал: таны төслийн яг тусгал, онлайнаар." />
      </p>
      <Wordmark />
      <Footer />
      {/* last, so its effect runs after the whole page has hydrated */}
      <Motion />
    </>
  );
}
