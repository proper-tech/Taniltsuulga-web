// Privacy Policy. Written to match what the site actually does today: one form (the project survey, sent by
// email through Resend, 2026-12-05), no accounts or tracking cookies; cookieless visit counting through Vercel
// Web Analytics (added 2026-12-06, owner); one localStorage key for the
// language. The demos under public/demos/ (added 2026-12-04)
// load three.js from cdn.jsdelivr.net and fonts from fonts.googleapis.com, and the furniture demo keeps its cart
// in localStorage; the "Demo pages" section and the second "Stored in your browser" paragraph cover that.
// (The cart's key name is not quoted: it contains the client's name, and no client may be named yet.)
// Update it if any of that changes (e.g. Google Analytics, a chat widget, or storing survey answers in a database).
// DRAFT: not reviewed by a lawyer; the Mongolian needs a native proofread.
import type { Metadata } from "next";
import Legal, { type Section } from "../Legal";
import { EMAIL, PHONES } from "../parts";

export const metadata: Metadata = { title: "Нууцлалын бодлого | Тусгал XP", alternates: { canonical: "/privacy" } };

const CONTACT_EN = `Email ${EMAIL} or call ${PHONES.map(p => `+976 ${p}`).join(" / ")}.`;
const CONTACT_MN = `${EMAIL} хаягаар имэйл бичих эсвэл ${PHONES.map(p => `+976 ${p}`).join(" / ")} дугаарт залгана уу.`;

const SECTIONS: Section[] = [
  ["Who we are", "Бид хэн бэ",
    [`Tusgal XP is a studio in Ulaanbaatar, Mongolia, that builds interactive 3D websites and platforms for furniture stores, interior-material sellers and property developers. ${CONTACT_EN}`],
    [`Тусгал XP бол Монгол Улсын Улаанбаатар хотод байрладаг, тавилгын дэлгүүр, интерьерийн материалын борлуулагч, үл хөдлөх хөрөнгийн бүтээн байгуулагчдад интерактив 3D вэбсайт, платформ хийдэг студи юм. ${CONTACT_MN}`]],
  ["What we collect", "Бид ямар мэдээлэл цуглуулдаг вэ",
    ["This website has no sign-up, no advertising and no tracking cookies. Browsing it does not give us your name, email or phone number.",
     "We count visits with Vercel Web Analytics, a service of our hosting provider Vercel. It sets no cookies and does not identify you: it records the page opened, the site you came from, the country, and the kind of device and browser, plus two anonymous events (a demo was opened; a survey was sent). We use these totals only to see how the site is used.",
     "The one form is the project survey at the bottom of the homepage. If you send it, we receive your answers (your kind of business and what you need), your name and phone number, and your email, company and note if you give them. They reach us as an email sent through Resend (resend.com), an email delivery service, which processes them only to deliver that email.",
     "If you contact us by email, phone or Instagram, we receive what you choose to send: usually your name, contact details, company and information about your project."],
    ["Энэ вэбсайтад бүртгэл, зар сурталчилгаа, хянах күүки байхгүй. Сайтыг үзэхэд таны нэр, имэйл, утасны дугаар бидэнд ирэхгүй.",
     "Бид сайтын хандалтыг хостинг үйлчилгээ үзүүлэгч Vercel-ийн Vercel Web Analytics-ээр тоолдог. Энэ нь күүки ашигладаггүй бөгөөд таныг таньдаггүй: нээсэн хуудас, ирсэн сайт, улс, төхөөрөмж болон хөтчийн төрөл, мөн нэргүй хоёр үйлдлийг (демо нээсэн; асуулга илгээсэн) бүртгэнэ. Эдгээр нийт тоог бид зөвхөн сайтыг хэрхэн ашиглаж байгааг харахад хэрэглэнэ.",
     "Сайт дахь цорын ганц маягт бол нүүр хуудасны доод талын төслийн асуулга. Үүнийг илгээвэл таны хариулт (бизнесийн төрөл, танд хэрэгтэй зүйл), нэр, утасны дугаар, мөн бөглөсөн бол имэйл, байгууллага, нэмэлт тайлбар бидэнд ирнэ. Эдгээр нь имэйл илгээх үйлчилгээ Resend (resend.com)-ээр дамжин имэйлээр ирэх бөгөөд Resend үүнийг зөвхөн тэр имэйлийг хүргэхэд боловсруулна.",
     "Та бидэнтэй имэйл, утас эсвэл Instagram-аар холбогдвол таны илгээхээр сонгосон мэдээлэл бидэнд ирнэ: ихэвчлэн нэр, холбоо барих мэдээлэл, байгууллага болон төслийн тухай мэдээлэл."]],
  ["Stored in your browser", "Таны хөтөчид хадгалагдах зүйл",
    ["When you switch between English and Mongolian, the site saves that one choice in your browser (localStorage, key “pt-lang”) so it opens in the same language next time. It is never sent to us. You can remove it by clearing your browser’s site data.",
     "The furniture demo saves the items you add to its cart in your browser (localStorage), so the cart is still there when you come back. It stays on your device and is never sent to us. Clearing your browser’s site data removes it."],
    ["Та англи, монгол хэлний хооронд шилжихэд сайт тэр сонголтыг тань хөтөч дээр (localStorage, “pt-lang” түлхүүр) хадгалж, дараагийн удаа мөн тэр хэлээр нээгдэнэ. Энэ мэдээлэл бидэнд хэзээ ч илгээгдэхгүй. Хөтчийнхөө сайтын өгөгдлийг цэвэрлэж устгах боломжтой.",
     "Тавилгын демо нь таны сагсанд нэмсэн барааг хөтөч дээр тань (localStorage) хадгалдаг тул дахин ороход сагс хэвээр байна. Энэ мэдээлэл таны төхөөрөмж дээр л үлдэх бөгөөд бидэнд хэзээ ч илгээгдэхгүй. Хөтчийнхөө сайтын өгөгдлийг цэвэрлэвэл устна."]],
  ["Technical logs", "Техникийн бүртгэл",
    ["Like most websites, the servers that host this site may automatically record basic technical data (such as IP address, browser type and the pages requested) to keep the site secure and running. We do not use this data to identify you."],
    ["Ихэнх вэбсайтын нэгэн адил энэ сайтыг байршуулдаг сервер нь сайтыг аюулгүй, хэвийн ажиллуулах зорилгоор үндсэн техникийн мэдээллийг (IP хаяг, хөтчийн төрөл, хандсан хуудас гэх мэт) автоматаар бүртгэж болно. Бид энэ мэдээллийг таныг тодорхойлоход ашигладаггүй."]],
  ["3D content from other services", "Бусад үйлчилгээнээс ачаалах 3D",
    ["The live demos on this site (the interior decorator and the furniture showroom) load their 3D code from jsDelivr (cdn.jsdelivr.net) and their fonts from Google Fonts (fonts.googleapis.com). When you open a demo, your browser connects to those services, which receive technical data such as your IP address under their own privacy policies."],
    ["Энэ сайт дээрх демонууд (интерьер чимэглэгч, тавилгын шоурум) 3D кодоо jsDelivr-ээс (cdn.jsdelivr.net), фонтоо Google Fonts-оос (fonts.googleapis.com) ачаалдаг. Демо нээхэд таны хөтөч эдгээр үйлчилгээ рүү холбогдох бөгөөд тэд IP хаяг зэрэг техникийн мэдээллийг өөрсдийн нууцлалын бодлогын дагуу хүлээн авна."]],
  ["How we use your information", "Мэдээллийг хэрхэн ашигладаг вэ",
    ["We use what you send us only to reply to you, prepare a proposal and deliver the project you ask for. We do not sell it, and we do not share it with anyone except where needed to do that work or where the law requires it."],
    ["Таны илгээсэн мэдээллийг бид зөвхөн танд хариу өгөх, санал бэлтгэх болон таны хүссэн төслийг гүйцэтгэхэд ашиглана. Бид үүнийг худалдахгүй бөгөөд тэр ажлыг хийхэд шаардлагатай эсвэл хуулиар заасан тохиолдлоос бусад үед хэнтэй ч хуваалцахгүй."]],
  ["How long we keep it", "Хэр удаан хадгалах вэ",
    ["We keep correspondence for as long as needed for the purpose above and for our normal business records, then delete it."],
    ["Харилцсан мэдээллийг дээрх зорилго болон ердийн бизнесийн бүртгэлд шаардлагатай хугацаанд хадгалаад, дараа нь устгана."]],
  ["Your rights", "Таны эрх",
    [`You can ask us what information we hold about you, and ask us to correct or delete it. ${CONTACT_EN}`],
    [`Та бидэнд таны тухай ямар мэдээлэл байгааг асууж, түүнийг засах эсвэл устгахыг хүсэх эрхтэй. ${CONTACT_MN}`]],
  ["Other websites", "Бусад вэбсайт",
    ["Links from this site (for example to Instagram, to Facebook Messenger from the furniture demo’s cart, or to our other live demos) lead to pages with their own privacy rules. Please read those separately."],
    ["Энэ сайтаас орох холбоосууд (жишээ нь Instagram, тавилгын демоны сагснаас Facebook Messenger, эсвэл манай бусад демо) өөрийн нууцлалын дүрэмтэй хуудас руу хөтөлнө. Тэдгээрийг тусад нь уншина уу."]],
  ["Changes", "Өөрчлөлт",
    ["If we change this policy, we will update it on this page and change the date at the top."],
    ["Энэ бодлогыг өөрчилбөл энэ хуудсанд шинэчилж, дээрх огноог өөрчилнө."]],
];

export default function Privacy() {
  return (
    <Legal
      title={["Privacy Policy", "Нууцлалын бодлого"]}
      updated="2026-12-06"
      intro={["This policy explains what information Tusgal XP collects through this website and how we use it.",
               "Энэхүү бодлого нь Тусгал XP энэ вэбсайтаар дамжуулан ямар мэдээлэл цуглуулж, хэрхэн ашигладгийг тайлбарлана."]}
      sections={SECTIONS}
    />
  );
}
