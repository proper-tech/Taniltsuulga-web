// ProperTech homepage (design A, "Night Gallery"). Static server component; the only client JS is
// the fade-in observer (Reveal). The hero drift is pure CSS. Language is fixed in lang.tsx.
import Reveal from "./Reveal";
import { T } from "./lang";

// The live demos still run from ~/Projects/blender-demo (preview server on :8930), not from this app.
// ponytail: localhost links only work on this Mac; move the demos in (or host them) before any deploy.
const DEMOS = "http://localhost:8930";

// Placeholders: replace with the real contact details before going public
const EMAIL = "hello@propertech.mn";
const PHONE = "+976 0000 0000";

// Hero strip: 3 building images, rendered twice so the CSS drift loops seamlessly (see .strip in globals.css)
// Unsplash licence (free commercial use, no attribution required), downloaded 2026-11-07 at 2400px:
//   hero-1  Tobias Wilden       https://unsplash.com/photos/apartment-building-reflecting-pink-sky-4453DIQWtsQ
//   hero-2  Ricardo Gomez Angel https://unsplash.com/photos/low-angle-photography-of-condominium-iYQT6PNToYo
//   hero-3  Marija Zaric        https://unsplash.com/photos/white-and-black-concrete-building-cz75BNrAzOs
const HERO = ["/img/hero-1.jpg", "/img/hero-2.jpg", "/img/hero-3.jpg"];

const WORK = [
  { n: "i.", img: "/img/picker.jpg", alt: "12-storey building with clickable units", href: `${DEMOS}/apartments.html?b=12`,
    en: ["Unit picker", "Scroll around the building, choose a floor, click a unit and see its layout in 3D."],
    mn: ["Байр сонгогч", "Барилгыг тойрон гүйлгэж, давхраа сонгоод, байр дээр дарж 3D зохион байгуулалтыг нь харна."] },
  { n: "ii.", img: "/img/tour-living.jpg", alt: "360 panorama of a living room", href: `${DEMOS}/tour.html`,
    en: ["360° virtual tour", "Stand inside every room before it exists. Hotspots move buyers from room to room."],
    mn: ["360° виртуал аялал", "Одоо байхгүй өрөө бүрийн дотор зогсож үз. Цэг дээр дарж өрөө хооронд шилжинэ."] },
  { n: "iii.", img: "/img/cutaway.jpg", alt: "Furnished cutaway of an apartment floor", href: `${DEMOS}/villa/`,
    en: ["Floor plans & walkthrough", "Clickable floor plans, a guided room-by-room route and a “you are here” map."],
    mn: ["Давхрын зураг ба аялал", "Дарж болох давхрын зураг, алхам алхмаар хөтлөх маршрут, «Та энд байна» тэмдэг."] },
  { n: "iv.", img: "/img/aerial.jpg", alt: "Aerial render of a district with a blue glass tower", href: `${DEMOS}/romana/aerial.html`,
    en: ["Location & aerial", "Fly around the real neighbourhood, built from map data, and show buyers what’s nearby."],
    mn: ["Байршил, агаараас", "Газрын зургийн мэдээллээс бүтээсэн бодит хорооллыг тойрон нисэж, ойр орчинд юу байгааг харуулна."] },
];

const STEPS = [
  ["Model", "Загварчлах", "We build the building, every floor and every room in 3D, straight from your plans.", "Таны зураг төслөөс барилга, давхар, өрөө бүрийг Blender дээр 3D-ээр бүтээнэ."],
  ["Render", "Рендерлэх", "Every angle, floor and room is pre-rendered at photo quality.", "Өнцөг, давхар, өрөө бүрийг зургийн чанартайгаар урьдчилан рендерлэнэ."],
  ["Launch", "Нээх", "A fast, lightweight site that works on any phone. No app, no plug-in.", "Ямар ч утсан дээр шууд ажилладаг хурдан, хөнгөн вэбсайт. Апп татах шаардлагагүй."],
];

const PACKAGES = [
  { hi: false, tag: null, name: ["Showcase", "Танилцуулга"],
    items: [["Scroll-animated building reveal", "Скроллоор хөдөлдөг барилгын танилцуулга"], ["Location page with map", "Байршлын хуудас, газрын зураг"], ["Enquiry section", "Холбоо барих хэсэг"]] },
  { hi: true, tag: ["Most requested", "Хамгийн их сонгогддог"], name: ["Sales Suite", "Борлуулалт"],
    items: [["Everything in Showcase", "Танилцуулгын бүх зүйл"], ["Interactive unit picker", "Интерактив байр сонгогч"], ["3D layout for every unit", "Байр бүрийн 3D зохион байгуулалт"], ["360° tour of the show unit", "Загвар байрны 360° аялал"]] },
  { hi: false, tag: null, name: ["Flagship", "Онцгой"],
    items: [["Everything in Sales Suite", "Борлуулалтын багцын бүх зүйл"], ["3D aerial fly-around", "Хорооллыг тойрон нисэх 3D"], ["360° tours of every layout", "Бүх өрөөний 360° аялал"], ["English and Mongolian", "Англи, монгол хэл"]] },
];

export default function Home() {
  return (
    <>
      <header>
        <div className="wrap">
          <a className="logo" href="#" aria-label="ProperTech">
            {/* Demo mark: a "P" built like a tower. The stem is the building's core; the bowl is a
                facade attached to it, with two window openings cut out (evenodd), so the floors read
                as the P's counter. Placeholder until a real logo is designed. */}
            <svg className="mark" viewBox="0 0 32 32" aria-hidden="true">
              <rect x="5" y="3" width="6.5" height="26" fill="currentColor" />
              <path fill="var(--brass)" fillRule="evenodd"
                    d="M11 3h16v16H11z M14.2 6.2h9.6v3.6h-9.6z M14.2 12.2h9.6v3.6h-9.6z" />
            </svg>
            <span>Proper<i>Tech</i></span>
          </a>
          <nav>
            <a href="#work"><T en="Work" mn="Бүтээл" /></a>
            <a href="#process"><T en="Process" mn="Үйл явц" /></a>
            <a href="#packages"><T en="Packages" mn="Багц" /></a>
            <a href="#contact"><T en="Contact" mn="Холбоо барих" /></a>
          </nav>
          <a className="btn" href="#contact"><T en="Book a demo" mn="Демо захиалах" /></a>
        </div>
      </header>

      <section id="hero">
        {/* Decorative backdrop: hidden from screen readers, the headline carries the meaning */}
        <div className="strip" aria-hidden="true">
          {[...HERO, ...HERO].map((src, i) => (
            <img key={i} src={src} alt="" fetchPriority={i === 0 ? "high" : "auto"} />
          ))}
        </div>
        <div className="shade" />
        <div className="intro">
          <div className="wrap">
            <div className="eyebrow"><T en="3D sales websites for property developers" mn="Үл хөдлөхийн 3D борлуулалтын вэбсайт" /></div>
            <h1>
              <T en="Sell the view" mn="Барилгаа" /> <em><T en="before the concrete" mn="баригдахаас өмнө" /></em>{" "}
              <T en="is poured." mn="борлуул." />
            </h1>
            <p><T en="Buyers pick a floor, open a unit and walk through it, on their own phone, before a single wall goes up."
                  mn="Худалдан авагч давхраа сонгож, байраа нээж, дотор нь аялна. Нэг ч хана босохоос өмнө, өөрийн утсаар." /></p>
            <div className="ctas">
              <a className="btn solid" href="#contact"><T en="Book a demo" mn="Демо захиалах" /></a>
              <a className="btn" href="#work"><T en="See the work" mn="Бүтээл үзэх" /></a>
            </div>
          </div>
        </div>
      </section>

      <section className="pad">
        <div className="wrap problem rv">
          <blockquote>
            <span><T en="Every buyer asks the same thing:" mn="Худалдан авагч бүр нэг л зүйл асуудаг:" /></span>{" "}
            <span className="gold"><T en="“Which window is mine?”" mn="«Аль цонх минийх вэ?»" /></span>
          </blockquote>
          <div>
            <div className="eyebrow" style={{ marginBottom: 18 }}><T en="The problem" mn="Асуудал" /></div>
            <p><T en="Off-plan buyers are asked to commit their savings to a floor plan and one glossy rendering. Most people can’t read a plan."
                  mn="Баригдаж буй байрыг зарахад худалдан авагч хуримтлалаа ганц зураг төсөл, нэг гоё зураг дээр үндэслэн шийдэх ёстой болдог. Ихэнх хүн зураг төсөл уншиж чаддаггүй." /></p>
            <p><T en="We build your project in full 3D and turn it into a website buyers explore themselves: around the building, onto their floor, into every room."
                  mn="Бид таны барилгыг бүрэн 3D-ээр бүтээж, худалдан авагч өөрөө тойрон үзэж, давхар, байраа сонгож, өрөө бүрт орж үзэх вэбсайт болгон хүргэдэг." /></p>
          </div>
        </div>
      </section>

      <section className="pad" id="work">
        <div className="wrap">
          <div className="head rv">
            <div><div className="eyebrow"><T en="Work" mn="Бүтээл" /></div><h2><T en="Four tools, one goal." mn="Дөрвөн хэрэгсэл, нэг зорилго." /></h2></div>
            <p><T en="Everything below is a working demo. Click through and try it yourself." mn="Доорх бүх зүйл ажиллаж байгаа демо. Дарж, өөрөө туршаад үзээрэй." /></p>
          </div>
          <div className="work">
            {WORK.map(w => (
              <a key={w.n} className="card rv" href={w.href} target="_blank" rel="noopener">
                {/* plain <img>: these are already-sized JPG renders, next/image would add nothing here */}
                <div className="img"><img src={w.img} alt={w.alt} loading="lazy" /></div>
                <div className="txt">
                  <span className="n">{w.n}</span>
                  <h3><T en={w.en[0]} mn={w.mn[0]} /></h3>
                  <p><T en={w.en[1]} mn={w.mn[1]} /></p>
                  <span className="go"><T en="OPEN LIVE DEMO ↗" mn="ДЕМО НЭЭХ ↗" /></span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="pad" id="process">
        <div className="wrap">
          <div className="head rv">
            <div><div className="eyebrow"><T en="Process" mn="Үйл явц" /></div><h2><T en="From drawings to website." mn="Зургаас вэбсайт хүртэл." /></h2></div>
            <p><T en="You send the architectural drawings. We handle the rest." mn="Та архитектурын зургаа илгээнэ. Үлдсэнийг бид хийнэ." /></p>
          </div>
          <div className="steps rv">
            {STEPS.map(([en, mn, enP, mnP], i) => (
              <div className="step" key={en}>
                <div className="n">{i + 1}</div>
                <h3><T en={en} mn={mn} /></h3>
                <p><T en={enP} mn={mnP} /></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pad" id="packages">
        <div className="wrap">
          <div className="head rv">
            <div><div className="eyebrow"><T en="Packages" mn="Багц" /></div><h2><T en="Pick the scope that fits." mn="Төсөлдөө тохирсныг сонго." /></h2></div>
          </div>
          <div className="pk">
            {PACKAGES.map(p => (
              <div key={p.name[0]} className={`pkg rv${p.hi ? " hi" : ""}`}>
                <div className="tag">{p.tag && <T en={p.tag[0]} mn={p.tag[1]} />}</div>
                <h3><T en={p.name[0]} mn={p.name[1]} /></h3>
                <ul>{p.items.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
                <div className="price"><T en="Pricing on request" mn="Үнийг тохиролцоно" /></div>
                {p.hi
                  ? <a className="btn solid" href="#contact"><T en="Book a demo" mn="Демо захиалах" /></a>
                  : <a className="btn" href="#contact"><T en="Ask about it" mn="Асуух" /></a>}
              </div>
            ))}
          </div>
          <p className="note rv"><T en="Typical delivery: 3–6 weeks, depending on project size." mn="Ердийн хугацаа: 3–6 долоо хоног, төслийн хэмжээнээс хамаарна." /></p>
        </div>
      </section>

      <section className="pad contact" id="contact">
        <div className="wrap rv">
          <div className="eyebrow"><T en="Contact" mn="Холбоо барих" /></div>
          <h2><T en="Let’s put your building" mn="Барилгаа" /> <em><T en="online." mn="онлайнд гаргая." /></em></h2>
          <a className="btn solid" href={`mailto:${EMAIL}`}><T en="Book a demo" mn="Демо захиалах" /></a>
          <div className="lines">
            <div><T en="Email" mn="Имэйл" /><b>{EMAIL}</b></div>
            <div><T en="Phone" mn="Утас" /><b>{PHONE}</b></div>
            <div><T en="Studio" mn="Байршил" /><b><T en="Ulaanbaatar" mn="Улаанбаатар" /></b></div>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          <span>© 2026 ProperTech</span>
          <span><T en="Hero photos: Unsplash. Demo imagery rendered in-house." mn="Нүүрний зураг: Unsplash. Демо зургууд манай студийн рендер." /></span>
        </div>
      </footer>

      <Reveal />
    </>
  );
}
