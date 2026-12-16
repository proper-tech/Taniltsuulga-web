// Tusgal XP homepage (the studio was called ProperTech until 2026-12-08). Redesign 2026-12-07 (owner: "a hook like that site's black hole, and the things round it"):
// the page is chapters. 1 the opening, a black full-screen stage where dust falls together into a building of
// light and scrolling makes it solid (three/Opening); 3 a light chapter for the three kinds of business, pinned on wide screens, with a live picture per solution
// (Showcase: one row per business); 4 the room that builds itself beside the steps (three/RoomStage);
// 5 questions (the package cards were taken off on 2026-12-15: prices are on /pricing); 6 the survey. Still a static server component; the client parts are those,
// the scroll behaviours (Motion: section spy, reveals, line-by-line headings, smooth wheel scrolling), the phone
// menu and the EN/MN switch. The earlier dark product-site version (2026-12-05) is in git history.
// Every capability named here is one a demo below really has; no clients are named and no prices or numbers
// are given (PRODUCT.md, "Evidence on Hand").
import Showcase, { type Solution } from "./Showcase";
import Reel from "./Reel";
import Wordmark from "./Wordmark";
import Opening from "./three/Opening";
import RoomStage from "./three/RoomStage";
import Survey from "./Survey";
import Motion from "./Motion";
import Intro from "./Intro";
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
const COMPLEX = "https://sebotse.vercel.app/";

type L = [string, string]; // [English, Mongolian]

// The three solutions, one row each (Showcase.tsx). Pictures (2026-12-06, owner): photo-quality Blender renders,
// not UI captures: the complex aerial from ~/Desktop/Sebotse/public/media/renders, the furniture demo's
// showroom, and the interior demo's before/after slider.
const SOLUTIONS: Solution[] = [
  // the unit picker first: a card like the others that opens the Residence 18 demo (2026-12-16, owner); its picture
  // is the demo's tower alone (public/img/residence/card.webp)
  { id: "units", name: ["Unit picker", "Орон сууц сонгогч"], href: "/demos/residence", img: "/img/residence/card.webp", imgW: 1920, imgH: 1080 },
  { id: "developers", name: ["Property developers", "Барилгын компани"], href: COMPLEX, img: "/img/complex-aerial.webp", imgW: 1920, imgH: 1080 },
  { id: "furniture", name: ["Furniture stores", "Тавилгын дэлгүүр"], href: FURNITURE, img: "/demos/furniture/img/hero.webp", imgW: 1920, imgH: 1080 },
  { id: "interiors", name: ["Interior materials", "Интерьерийн материал"], href: INTERIOR, img: "/demos/interior/ren/sage_oakf_eve.webp", imgW: 1920, imgH: 1080, compare: true },
];

// The moving line between the solutions and the steps: short names for things the demos above really do.
const CAPABILITIES: L[] = [
  ["3D showroom", "3D шоурум"], ["AR room preview", "AR орчны дүрслэл"], ["Room planner", "Өрөөний төлөвлөлт"],
  ["Wall and floor finishes", "Хана, шалны материал"], ["Day and evening lighting", "Өдөр, оройн гэрэлтүүлэг"], ["Price calculator", "Үнийн тооцоолуур"],
  ["Interactive floor selection", "Интерактив давхар сонголт"], ["2D and 3D floor plans", "2D, 3D төлөвлөлт"], ["Window views", "Цонхны үзэмж"], ["360° tours", "360° аялал"],
];

// How a project runs. Steps 1-2 are the confirmed "built in-house from real drawings and products"; step 3 is
// the confirmed pricing model (setup fee, then a monthly service fee). No timelines: none are confirmed.
const STEPS: { head: L; body: L }[] = [
  { head: ["Share your project materials", "Төслийн мэдээллээ илгээх"],
    body: ["Send architectural floor plans and sections, furniture photographs and dimensions, or material samples and measurements, depending on your project.",
           "Төслийн төрлөөс хамааран барилгын давхрын болон зүсэлтийн зураг, тавилгын зураг ба хэмжээ, эсвэл материалын дээж, хэмжээсийг илгээнэ."] },
  { head: ["We create your 3D experience", "3D шийдлийг боловсруулах"],
    body: ["Our team creates accurate 3D models from your project materials and develops an interactive website around them.",
           "Манай баг таны өгсөн мэдээлэлд үндэслэн 3D загвар боловсруулж, түүнд тохирсон интерактив вэбсайтыг хөгжүүлнэ."] },
  { head: ["Launch and ongoing support", "Нэвтрүүлэлт ба үйлчилгээ"],
    body: ["We launch your website and provide ongoing hosting and maintenance through a monthly service fee.",
           "Вэбсайтыг ашиглалтад оруулж, сарын үйлчилгээний төлбөрөөр хэвийн ажиллагаа болон техникийн үйлчилгээг хариуцна."] },
];

// FAQ: only confirmed facts (PRODUCT.md). No timelines or prices: none are confirmed.
const FAQ: { q: L; a: L }[] = [
  { q: ["What information is needed to get started?", "Төсөл эхлүүлэхэд ямар мэдээлэл шаардлагатай вэ?"],
    a: ["Depending on the project, we need architectural plans and sections, product photographs and dimensions, or material samples and measurements. Our team handles the 3D modelling.",
        "Төслийн төрлөөс хамааран барилгын зураг төсөл, зүсэлт, бүтээгдэхүүний зураг, хэмжээ эсвэл материалын дээж, хэмжээс шаардлагатай. 3D загварчлалыг манай баг хариуцна."] },
  { q: ["Can buyers explore apartments before construction is complete?", "Барилга ашиглалтад орохоос өмнө орон сууцтай танилцах боломжтой юу?"],
    a: ["Yes. Our 3D models are based on architectural plans, allowing buyers to explore floors and apartments even during construction.",
        "Тийм. Архитектурын зураг төсөлд үндэслэн 3D загвар бүтээдэг тул барилгын явцад ч давхар болон орон сууц бүртэй танилцах боломжтой."] },
  { q: ["What does the monthly service fee cover?", "Сарын үйлчилгээний төлбөрт юу багтдаг вэ?"],
    a: ["The monthly fee covers hosting and ongoing website maintenance. The one-time development fee covers building your solution. Both are quoted based on your project requirements.",
        "Сарын төлбөрт вэбсайтын хэвийн ажиллагаа, хостинг болон техникийн үйлчилгээ багтана. Нэг удаагийн хөгжүүлэлтийн төлбөр нь систем бүтээх зардлыг хамарна. Үнийн саналыг төслийн шаардлагад үндэслэн боловсруулна."] },
  { q: ["Can I explore the solution before a consultation?", "Үйлчилгээг урьдчилан туршиж үзэх боломжтой юу?"],
    a: ["Yes. Explore our live furniture, interior and property demos directly in your browser without installing anything.",
        "Тийм. Тавилга, интерьер, барилгын төслийн интерактив демог нэмэлт программ суулгахгүйгээр хөтчөөсөө шууд туршиж үзэх боломжтой."] },
];

export default function Home() {
  return (
    <>
      <Intro />
      <SiteHeader />

      <main>
        {/* 1 · The opening: a black full-screen stage where dust in the dark falls together into the building,
            drawn in points of light (three/Opening). */}
        <section className="opening">
          <div className="opening__track">
            <div className="opening__stage">
              <Opening />
              <div className="opening__head">
                <h1><TL en="From imagination to real experience." mn="Төсөөллөөс бодит мэдрэмж рүү." /></h1>
                <div className="opening__sub">
                  <p>
                    <T en="Interactive 3D websites that bring products, interiors and future developments to life."
                       mn="Бүтээгдэхүүн, интерьер, ирээдүйн бүтээн байгуулалтыг бодитоор мэдрүүлэх интерактив 3D вэб шийдэл." />
                  </p>
                  <div className="actions">
                    <a className="btn btn--primary" href={INTERIOR} target="_blank" rel="noopener"><T en="Explore live demo" mn="Демо туршиж үзэх" /></a>
                    <a className="btn" href="#contact"><T en="Start a project" mn="Төсөл эхлүүлэх" /></a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 · The three kinds of business: a graphite chapter, one row per business, name and demo (Showcase) */}
        <section className="solutions chapter" id="solutions">
          {/* a graphite chapter with a slow aurora and a glow that follows the mouse (globals.css "chapter", Motion.tsx 3b) */}
          <div className="chapter__fx" aria-hidden="true">
            <div className="chapter__sky"><i className="chapter__aurora" /><i className="chapter__glow" /></div>
          </div>
          <div className="container">
            <h2 className="section-head"><TL en="3D solutions tailored to your business" mn="Таны бизнест тохирсон 3D шийдэл" /></h2>
            <Showcase items={SOLUTIONS} />
          </div>
        </section>

        {/* the demos' renders on a slowly turning drum; a card on the near side opens its demo (Reel) */}
        <section className="reel">
          <div className="container reel__head">
            <h2><T en="Explore our live interactive solutions" mn="Бидний бүтээсэн интерактив шийдлүүд" /></h2>
            <p><T en="Explore each demo directly in your browser, with no installation required." mn="Нэмэлт программ суулгахгүйгээр демо бүрийг шууд туршиж үзээрэй." /></p>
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
            <h2 className="section-head"><TL en="From concept to interactive experience" mn="Санаанаас интерактив шийдэл хүртэл" /></h2>
            {/* the finished room beside the steps (it can be dragged to look round it) */}
            <div className="how__grid">
              <div className="how__stage"><RoomStage /></div>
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

        <section className="faq chapter" id="faq">
          <div className="chapter__fx" aria-hidden="true">
            <div className="chapter__sky"><i className="chapter__aurora" /><i className="chapter__glow" /></div>
          </div>
          <div className="container faq__grid">
            <h2 className="section-head"><TL en="Frequently asked questions" mn="Түгээмэл асуултууд" /></h2>
            <div className="faq__list">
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
            <div className="contact__side">
              <h2><TL en="Let’s bring your project to life" mn="Төслөө хамтдаа бодит болгоё" /></h2>
              <p className="contact__lead">
                <T en="Tell us a little about your project and our team will call you to discuss your needs. You can also reach us directly by phone or message."
                   mn="Төслийнхөө талаар товч мэдээлэл үлдээгээрэй. Манай баг тантай холбогдож, хэрэгцээнд тань тохирсон шийдлийг ярилцах болно. Мөн утас болон зурвасаар шууд холбогдох боломжтой." />
              </p>
              <dl className="lines">
                <div><dt><T en="Phone" mn="Утас" /></dt>
                  <dd>{PHONES.map(p => <a key={p} href={`tel:+976${p.replaceAll(" ", "")}`}>+976 {p}</a>)}</dd></div>
                <div><dt><T en="Email" mn="Имэйл" /></dt><dd><a href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
                <div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">@{INSTAGRAM}</a></dd></div>
              </dl>
            </div>
            <div className="contact__form"><Survey /></div>
          </div>
        </section>
      </main>

      {/* the name, as large as the page is wide, closing it */}
      {/* what the name means, just over the name and its reflection (2026-12-08, owner) */}
      <p className="wordmark__note">
        <T en="Tusgal means reflection in Mongolian — bringing your vision to life in the digital world."
           mn="Тусгал — таны төсөөллийг дижитал ертөнцөд бүтээнэ." />
      </p>
      <Wordmark />
      <Footer />
      {/* last, so its effect runs after the whole page has hydrated */}
      <Motion />
    </>
  );
}
