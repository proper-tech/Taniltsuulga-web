// ProperTech homepage (design A, "Night Gallery"). Static server component; the only client JS is
// the fade-in observer (Reveal), the EN/MN switch in the footer (LangToggle), the phone menu (MobileNav)
// and the frame player (Frames) behind the hero and the work cards.
import Reveal from "./Reveal";
import Frames from "./Frames";
import MobileNav from "./MobileNav";
import { T } from "./lang";
import { EMAIL, PHONES, INSTAGRAM, Logo, Footer } from "./parts";

// The live demos still run from ~/ProperTech/blender-demo (preview server on :8930), not from this app.
// ponytail: localhost links only work on this Mac; move the demos in (or host them) before any deploy.
const DEMOS = "http://localhost:8930";

// Hero: our own render, the Romana aerial orbit (72 frames from blender-demo/romana/aerial/orbit, 1280x720).
// It turns slowly by itself and further on scroll (Frames.tsx). Frame 1 doubles as the poster image.
// The same frames play in the "Location & aerial" card.
const ORBIT = { base: "/seq/orbit", count: 72 };

// What each work card plays on hover (or, on touch screens, when scrolled into view):
//   seq  = a frame sequence on a canvas (Frames.tsx)
//   pan  = the 360° panorama sliding sideways (pure CSS, .pano)
//   cuts = the four floor cutaways cross-fading (pure CSS, .cuts)
type Live = { seq: { base: string; count: number; hold?: number } } | { pan: string } | { cuts: string[] };
const WORK = [
  { n: "i.", img: "/img/picker.jpg", alt: "12-storey building with clickable units",
    live: { seq: { base: "/seq/build", count: 75, hold: 1.5 } } as Live, // the tower going up floor by floor href: `${DEMOS}/apartments.html?b=12`,
    en: ["Unit picker", "Scroll around the building, choose a floor, click a unit and see its layout in 3D."],
    mn: ["Байр сонгогч", "Барилгыг тойрон гүйлгэж, давхраа сонгоод, байр дээр дарж 3D зохион байгуулалтыг нь харна."] },
  { n: "ii.", img: "/img/tour-living.jpg", alt: "360 panorama of a living room",
    live: { pan: "/img/tour-living.jpg" } as Live, href: `${DEMOS}/tour.html`,
    en: ["360° virtual tour", "Stand inside every room before it exists. Hotspots move buyers from room to room."],
    mn: ["360° виртуал аялал", "Одоо байхгүй өрөө бүрийн дотор зогсож үз. Цэг дээр дарж өрөө хооронд шилжинэ."] },
  { n: "iii.", img: "/img/cutaway.jpg", alt: "Furnished cutaway of an apartment floor",
    live: { cuts: [1, 2, 3, 4].map(k => `/img/cut-${k}.jpg`) } as Live, href: `${DEMOS}/villa/`,
    en: ["Floor plans & walkthrough", "Clickable floor plans, a guided room-by-room route and a “you are here” map."],
    mn: ["Давхрын зураг ба аялал", "Дарж болох давхрын зураг, алхам алхмаар хөтлөх маршрут, «Та энд байна» тэмдэг."] },
  { n: "iv.", img: "/img/aerial.jpg", alt: "Aerial render of a district with a blue glass tower",
    live: { seq: ORBIT } as Live, href: `${DEMOS}/romana/aerial.html`,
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
  // Same four links in the desktop nav and in the phone menu
  const links = (
    <>
      <a href="#work"><T en="Work" mn="Бүтээл" /></a>
      <a href="#process"><T en="Process" mn="Үйл явц" /></a>
      <a href="#packages"><T en="Packages" mn="Багц" /></a>
      <a href="#contact"><T en="Contact" mn="Холбоо барих" /></a>
    </>
  );
  return (
    <>
      <header>
        <div className="wrap">
          <Logo />
          <nav>{links}</nav>
          <div className="hd-r">
            <a className="btn" href="#contact"><T en="Book a demo" mn="Демо захиалах" /></a>
            <MobileNav>
              {links}
              <a className="btn solid" href="#contact"><T en="Book a demo" mn="Демо захиалах" /></a>
            </MobileNav>
          </div>
        </div>
      </header>

      <section id="hero">
        {/* Decorative backdrop: hidden from screen readers, the headline carries the meaning */}
        <div className="turn" aria-hidden="true">
          <img src={`${ORBIT.base}/0001.jpg`} alt="" fetchPriority="high" />
          <Frames {...ORBIT} mode="hero" />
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
                <div className="img">
                  <img src={w.img} alt={w.alt} loading="lazy" />
                  {"seq" in w.live && <Frames {...w.live.seq} mode="card" />}
                  {"pan" in w.live && <div className="pano" style={{ backgroundImage: `url(${w.live.pan})` }} />}
                  {"cuts" in w.live && <div className="cuts">{w.live.cuts.map(c => <img key={c} src={c} alt="" loading="lazy" />)}</div>}
                </div>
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
            <div><T en="Email" mn="Имэйл" /><b><a href={`mailto:${EMAIL}`}>{EMAIL}</a></b></div>
            <div><T en="Phone" mn="Утас" />
              {PHONES.map(p => <b key={p}><a href={`tel:+976${p.replaceAll(" ", "")}`}>+976 {p}</a></b>)}
            </div>
            <div>Instagram<b><a href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener">@{INSTAGRAM}</a></b></div>
            <div><T en="Studio" mn="Байршил" /><b><T en="Ulaanbaatar" mn="Улаанбаатар" /></b></div>
          </div>
        </div>
      </section>

      <Footer />

      <Reveal />
    </>
  );
}
