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
    head: ["A showroom your customers can explore from anywhere.", "Хаанаас ч үзэх боломжтой виртуал шоурум."],
    lead: ["Showcase your products in true-to-scale 3D, so customers can explore and plan their own spaces.",
           "Бүтээгдэхүүнээ бодит хэмжээгээр нь 3D орчинд танилцуулж, хэрэглэгчдэд орон зайгаа төлөвлөх боломж олгоно."],
    img: "/demos/furniture/img/hero.webp", imgW: 1920, imgH: 1080,
    does: [
      ["Explore an interactive 3D showroom", "Интерактив 3D шоурумаар аялах"],
      ["Explore products in 3D with accurate dimensions", "Бүтээгдэхүүн бүрийг 3D дүрслэл, бодит хэмжээтэй нь үзэх"],
      ["Preview furniture in their own room using mobile AR", "AR технологиор тавилгыг өөрийн өрөөнд байрлуулж харах"],
      ["Enter room dimensions, arrange furniture and check fit and door clearance", "Өрөөний хэмжээг оруулан тавилга байрлуулж, багтаамж болон хаалга нээх зайг шалгах"],
      ["Send orders directly to your Messenger", "Захиалгаа Messenger-ээр шууд илгээх"],
    ],
    demo: { href: FURNITURE, label: ["Explore furniture demo", "Тавилгын демо үзэх"] } },
  { id: "interiors", tab: ["Interior materials", "Интерьерийн материал"],
    head: ["See how every finish transforms a space.", "Материалын сонголт орон зайг хэрхэн өөрчлөхийг бодитоор мэдрүүлнэ."],
    lead: ["Showcase wall panels and flooring in a realistic 3D room with cost estimates based on customer dimensions.",
           "Ханын хавтан, шалны материалыг бодит мэт 3D орчинд харуулж, хэрэглэгчийн талбайн хэмжээнд тохируулан үнийг тооцно."],
    img: "/demos/interior/ren/sage_oakf_eve.webp", imgW: 1920, imgH: 1080, compare: true,
    does: [
      ["Change wall panels, flooring and lighting in real time", "Ханын хавтан, шал, гэрэлтүүлгийг өөрчилж үр дүнг харах"],
      ["Compare the same materials in daylight and evening lighting", "Материалыг өдрийн болон оройн гэрэлтүүлэгт харьцуулах"],
      ["Explore photorealistic renders of each combination", "Хослол бүрийг бодит мэт дүрслэлээр үзэх"],
      ["Enter wall and floor dimensions to estimate quantities and costs", "Хана, шалны хэмжээнд үндэслэн материалын хэрэгцээ, үнийг тооцох"],
    ],
    demo: { href: INTERIOR, label: ["Explore interior demo", "Интерьерийн демо үзэх"] } },
  { id: "developers", tab: ["Property developers", "Барилгын компани"],
    head: ["Experience future developments before they are built.", "Ирээдүйн бүтээн байгуулалтыг өнөөдөр мэдрүүлнэ."],
    lead: ["We create a digital representation of every floor, apartment and room from architectural plans, allowing buyers to explore the development before completion.",
           "Архитектурын зураг төсөлд үндэслэн давхар, орон сууц, өрөө бүрийг дижитал орчинд бүтээж, барилга ашиглалтад орохоос өмнө танилцах боломж олгоно."],
    img: "/img/complex-aerial.webp", imgW: 1920, imgH: 1080,
    does: [
      ["Select floors directly on the 3D building model", "Барилгын 3D загвараас давхар сонгох"],
      ["Explore 2D and 3D apartment layouts", "Орон сууц бүрийн 2D болон 3D төлөвлөлтийг үзэх"],
      ["Preview the actual views from each window", "Цонхоор харагдах бодит орчны үзэмжтэй танилцах"],
      ["Explore each apartment through a 360° virtual tour", "Орон сууц бүрээр 360° виртуал аялал хийх"],
      ["Compare two apartments side by side", "Хоёр орон сууцны төлөвлөлтийг зэрэгцүүлэн харьцуулах"],
    ],
    demo: { href: COMPLEX, label: ["Explore development demo", "Барилгын төслийн демо үзэх"] } },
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

// One package per audience. Each card says what its setup builds; the fee model is stated once above them.
// `need` is the survey option the card's button ticks (/?need=<id>#contact, read by Survey.tsx).
const PACKAGES: { name: L; for: L; setup: L[]; need: string }[] = [
  { name: ["3D showroom", "3D шоурум"], for: ["For furniture retailers", "Тавилгын худалдаа эрхлэгчдэд"], need: "showroom",
    setup: [["True-to-scale 3D models of your products", "Бүтээгдэхүүний бодит хэмжээст 3D загвар"],
            ["Interactive showroom with room planning and AR", "Өрөө төлөвлөлт, AR технологи бүхий интерактив шоурум"],
            ["Direct order inquiries via Messenger", "Messenger-ээр шууд захиалга хүлээн авах"]] },
  { name: ["Interior visualizer", "Интерьер дүрслэлийн систем"], for: ["For interior material retailers", "Интерьерийн материал борлуулагчдад"], need: "decorator",
    setup: [["Realistic 3D textures of your wall and floor materials", "Хана, шалны материалын бодит мэт 3D дүрслэл"],
            ["Daylight and evening renders of each material combination", "Материалын хослол бүрийн өдөр, оройн гэрэлтүүлэгтэй дүрслэл"],
            ["Cost calculator based on your prices and package sizes", "Таны үнэ, савлагааны хэмжээнд тохируулсан тооцоолуур"]] },
  { name: ["Digital twin", "Дижитал ихэр"], for: ["For property developers", "Барилгын компаниудад"], need: "twin",
    setup: [["A 3D model based on architectural plans", "Архитектурын зураг төсөлд үндэслэсэн барилгын 3D загвар"],
            ["Interactive floor selection, 2D and 3D layouts, and window views", "Интерактив давхар сонголт, 2D ба 3D төлөвлөлт, цонхны үзэмж"],
            ["360° virtual tours for each apartment layout", "Орон сууцны төлөвлөлт бүрийн 360° виртуал аялал"]] },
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
      <SiteHeader />

      <main>
        {/* 1 · The opening: a black full-screen stage where dust in the dark falls together into the building,
            drawn in light; scrolling makes it solid and brings the camera in (three/Opening). */}
        <section className="opening">
          <div className="opening__track">
            <div className="opening__stage">
              <Opening />
              <div className="opening__head">
                <h1 data-lines><TL en="From imagination to real experience." mn="Төсөөллөөс бодит мэдрэмж рүү." /></h1>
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
              {/* three lines, one at a time, while the building becomes solid */}
              <p className="opening__line" data-l={1}><T en="Every vision begins with a drawing." mn="Бүтээн байгуулалт бүр зураг төслөөс эхэлнэ." /></p>
              <p className="opening__line" data-l={2}><T en="We bring every detail to life in 3D." mn="Бид деталь бүрийг 3D технологиор амилуулна." /></p>
              <p className="opening__line" data-l={3}><T en="Your buyers can step inside before construction is complete." mn="Худалдан авагчид барилга бэлэн болохоос өмнө дотор нь орж үзэх боломжтой." /></p>
            </div>
          </div>
        </section>

        {/* 2 · What we do, in one statement that lights up as it is read. Every clause is from "what do you need
            from us" (FAQ): drawings, dimensions, samples; modelled in-house. */}
        <section className="statement">
          <div className="container">
            <p className="eyebrow"><T en="What we create" mn="Бидний шийдэл" /></p>
            <Scrub   en="We bring *buildings* [[/img/complex-aerial.webp]] to life from architectural plans, recreate *furniture* [[/img/inline/bed.webp]] at its true dimensions, and visualize *materials* [[/img/inline/materials.webp]] from actual samples. Every detail is crafted by our team to create a lifelike digital experience."
                      mn="Бид *барилгыг* [[/img/complex-aerial.webp]] зураг төсөлд нь үндэслэн, *тавилгыг* [[/img/inline/bed.webp]] бодит хэмжээ, хийцээр нь, *материалыг* [[/img/inline/materials.webp]] өнгө, бүтэц, гадаргуугийн онцлогийг нь хадгалан 3D орчинд бүтээдэг. Ингэснээр хэрэглэгчид бүтээгдэхүүн, орон зайг бодитоор мэдрэх боломжтой."
                      />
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
            <h2 className="section-head" data-lines><TL en="3D solutions tailored to your business" mn="Таны бизнест тохирсон 3D шийдэл" /></h2>
            <Solutions items={SOLUTIONS} />
          </div>
        </section>

        {/* the demos' renders on a slowly turning drum; a card on the near side opens its demo (Reel) */}
        <section className="reel">
          <div className="container reel__head" data-reveal>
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
            <h2 className="section-head" data-lines><TL en="From concept to interactive experience" mn="Санаанаас интерактив шийдэл хүртэл" /></h2>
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
              <h2 className="section-head" data-lines><TL en="Service packages and pricing" mn="Үйлчилгээний багц ба үнэ" /></h2>
              <p className="packages__model">
                <T en="Each package includes a one-time development fee and a monthly fee for hosting and ongoing maintenance. Pricing is tailored to the scope and requirements of your project."
                   mn="Үйлчилгээний багц бүр нэг удаагийн хөгжүүлэлтийн төлбөр болон вэбсайтын хэвийн ажиллагаа, техникийн үйлчилгээний сарын төлбөрөөс бүрдэнэ. Үнийн саналыг төслийн цар хүрээ, шаардлагад тохируулан боловсруулна." />
             </p>
           </div>
            <div className="plans">
              {PACKAGES.map(p => (
                <article key={p.name[0]} className="plan" data-reveal>
                  <h3><T en={p.name[0]} mn={p.name[1]} /></h3>
                  <p className="plan__for"><T en={p.for[0]} mn={p.for[1]} /></p>
                  <p className="plan__label"><T en="What’s included" mn="Багцад багтах үйлчилгээ" /></p>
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
            <h2 className="section-head" data-lines><TL en="Frequently asked questions" mn="Түгээмэл асуултууд" /></h2>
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
              <h2 data-lines><TL en="Let’s bring your project to life" mn="Төслөө хамтдаа бодит болгоё" /></h2>
              <p className="contact__lead">
                <T en="Tell us a little about your project and our team will call you to discuss your needs. You can also reach us directly by phone or message."
                   mn="Төслийнхөө талаар товч мэдээлэл үлдээгээрэй. Манай баг тантай холбогдож, хэрэгцээнд тань тохирсон шийдлийг ярилцах болно. Мөн утас болон зурвасаар шууд холбогдох боломжтой." />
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
