// Privacy Policy. Written to match what the site actually does today: no forms, accounts, analytics or
// tracking cookies; one localStorage key for the language. Update it if any of that changes
// (e.g. adding a contact form, Google Analytics, or a chat widget).
// DRAFT: not reviewed by a lawyer; the Mongolian needs a native proofread.
import type { Metadata } from "next";
import Legal, { type Section } from "../Legal";
import { EMAIL, PHONES } from "../parts";

export const metadata: Metadata = { title: "Нууцлалын бодлого | ProperTech" };

const CONTACT_EN = `Email ${EMAIL} or call +976 ${PHONES[0]} / +976 ${PHONES[1]}.`;
const CONTACT_MN = `${EMAIL} хаягаар имэйл бичих эсвэл +976 ${PHONES[0]} / +976 ${PHONES[1]} дугаарт залгана уу.`;

const SECTIONS: Section[] = [
  ["Who we are", "Бид хэн бэ",
    [`ProperTech is a studio in Ulaanbaatar, Mongolia, that builds 3D sales websites for property developers. ${CONTACT_EN}`],
    [`ProperTech бол Монгол Улсын Улаанбаатар хотод байрладаг, үл хөдлөх хөрөнгийн бүтээн байгуулагчдад 3D борлуулалтын вэбсайт хийдэг студи юм. ${CONTACT_MN}`]],
  ["What we collect", "Бид ямар мэдээлэл цуглуулдаг вэ",
    ["This website has no sign-up, no forms, no advertising and no analytics or tracking cookies. Browsing it does not give us your name, email or phone number.",
     "If you contact us by email, phone or Instagram, we receive what you choose to send: usually your name, contact details, company and information about your project."],
    ["Энэ вэбсайтад бүртгэл, маягт, зар сурталчилгаа, аналитик болон хянах күүки байхгүй. Сайтыг үзэхэд таны нэр, имэйл, утасны дугаар бидэнд ирэхгүй.",
     "Та бидэнтэй имэйл, утас эсвэл Instagram-аар холбогдвол таны илгээхээр сонгосон мэдээлэл бидэнд ирнэ: ихэвчлэн нэр, холбоо барих мэдээлэл, байгууллага болон төслийн тухай мэдээлэл."]],
  ["Stored in your browser", "Таны хөтөчид хадгалагдах зүйл",
    ["When you switch between English and Mongolian, the site saves that one choice in your browser (localStorage, key “pt-lang”) so it opens in the same language next time. It is never sent to us. You can remove it by clearing your browser’s site data."],
    ["Та англи, монгол хэлний хооронд шилжихэд сайт тэр сонголтыг тань хөтөч дээр (localStorage, “pt-lang” түлхүүр) хадгалж, дараагийн удаа мөн тэр хэлээр нээгдэнэ. Энэ мэдээлэл бидэнд хэзээ ч илгээгдэхгүй. Хөтчийнхөө сайтын өгөгдлийг цэвэрлэж устгах боломжтой."]],
  ["Technical logs", "Техникийн бүртгэл",
    ["Like most websites, the servers that host this site may automatically record basic technical data (such as IP address, browser type and the pages requested) to keep the site secure and running. We do not use this data to identify you."],
    ["Ихэнх вэбсайтын нэгэн адил энэ сайтыг байршуулдаг сервер нь сайтыг аюулгүй, хэвийн ажиллуулах зорилгоор үндсэн техникийн мэдээллийг (IP хаяг, хөтчийн төрөл, хандсан хуудас гэх мэт) автоматаар бүртгэж болно. Бид энэ мэдээллийг таныг тодорхойлоход ашигладаггүй."]],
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
    ["Links from this site (for example to Instagram or to our live demos) lead to pages with their own privacy rules. Please read those separately."],
    ["Энэ сайтаас орох холбоосууд (жишээ нь Instagram эсвэл манай демо) өөрийн нууцлалын дүрэмтэй хуудас руу хөтөлнө. Тэдгээрийг тусад нь уншина уу."]],
  ["Changes", "Өөрчлөлт",
    ["If we change this policy, we will update it on this page and change the date at the top."],
    ["Энэ бодлогыг өөрчилбөл энэ хуудсанд шинэчилж, дээрх огноог өөрчилнө."]],
];

export default function Privacy() {
  return (
    <Legal
      title={["Privacy Policy", "Нууцлалын бодлого"]}
      updated="2026-11-09"
      intro={["This policy explains what information ProperTech collects through this website and how we use it.",
               "Энэхүү бодлого нь ProperTech энэ вэбсайтаар дамжуулан ямар мэдээлэл цуглуулж, хэрхэн ашигладгийг тайлбарлана."]}
      sections={SECTIONS}
    />
  );
}
