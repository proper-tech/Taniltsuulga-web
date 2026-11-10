// User Agreement (terms of use for this website). Covers browsing the site only; client projects are
// governed by their own written contracts, which this page says explicitly.
// DRAFT: not reviewed by a lawyer; the Mongolian needs a native proofread.
import type { Metadata } from "next";
import Legal, { type Section } from "../Legal";
import { EMAIL, PHONES } from "../parts";

export const metadata: Metadata = { title: "Үйлчилгээний нөхцөл | ProperTech" };

const SECTIONS: Section[] = [
  ["Accepting these terms", "Нөхцөлийг хүлээн зөвшөөрөх",
    ["By using this website you agree to this User Agreement. If you do not agree, please do not use the site."],
    ["Энэ вэбсайтыг ашигласнаар та энэхүү Үйлчилгээний нөхцөлийг зөвшөөрч байна. Хэрэв зөвшөөрөхгүй бол сайтыг ашиглахгүй байхыг хүсье."]],
  ["About this website", "Вэбсайтын тухай",
    ["This site introduces ProperTech’s services. Nothing on it is a binding offer. The scope, price and timeline of any project are agreed separately in a written contract, and that contract takes priority over this page."],
    ["Энэ сайт ProperTech-ийн үйлчилгээг танилцуулна. Сайт дээрх зүйлс заавал биелүүлэх санал биш. Аливаа төслийн хүрээ, үнэ, хугацааг тусдаа бичгээр байгуулсан гэрээгээр тохирох бөгөөд тэр гэрээ энэ хуудаснаас давуу хүчинтэй."]],
  ["Demos and images", "Демо болон зургууд",
    ["The demos and renders show what our websites can do. They are illustrations of example projects, not exact representations of any real property, and they are not an offer to sell any apartment or building."],
    ["Демо болон рендер зургууд нь манай вэбсайт юу хийж чадахыг харуулна. Эдгээр нь жишээ төслийн дүрслэл бөгөөд аливаа бодит үл хөдлөх хөрөнгийг яг таг харуулаагүй, ямар нэг байр, барилга худалдах санал биш."]],
  ["Ownership", "Өмчлөх эрх",
    ["The text, 3D renders, demos, code and logo on this site belong to ProperTech or are used with permission. Please don’t copy or reuse them without our written permission."],
    ["Энэ сайт дээрх текст, 3D рендер, демо, код болон лого нь ProperTech-ийн өмч эсвэл зөвшөөрөлтэйгөөр ашиглагдаж байна. Бидний бичгээр өгсөн зөвшөөрөлгүйгээр хуулбарлах, дахин ашиглахгүй байхыг хүсье."]],
  ["Acceptable use", "Зөв ашиглах",
    ["Don’t try to break, overload or gain unauthorised access to the site, and don’t use it for anything unlawful."],
    ["Сайтыг эвдэх, хэт ачаалал өгөх, зөвшөөрөлгүй нэвтрэхийг оролдохгүй байх, хууль бус зорилгоор ашиглахгүй байхыг хүсье."]],
  ["No guarantees", "Баталгаа",
    ["We work to keep this site accurate and available, but it is provided “as is”. To the extent the law allows, ProperTech is not liable for losses caused by using the site or by it being unavailable."],
    ["Бид сайтыг үнэн зөв, тасралтгүй ажиллуулахыг хичээдэг ч сайтыг «байгаа чигээр нь» санал болгож байна. Хуулиар зөвшөөрөгдсөн хэмжээнд сайтыг ашигласан эсвэл сайт ажиллахгүй байснаас үүдсэн хохирлыг ProperTech хариуцахгүй."]],
  ["Other websites", "Бусад вэбсайт",
    ["Links to other websites (such as Instagram) are for convenience. We are not responsible for their content."],
    ["Бусад вэбсайт (Instagram гэх мэт) руу орох холбоос нь зөвхөн тав тухыг бодсон. Тэдгээрийн агуулгыг бид хариуцахгүй."]],
  ["Governing law", "Хэрэглэх хууль",
    ["This agreement is governed by the laws of Mongolia."],
    ["Энэхүү нөхцөлд Монгол Улсын хууль тогтоомж үйлчилнэ."]],
  ["Changes and contact", "Өөрчлөлт ба холбоо барих",
    [`We may update this agreement; the date at the top shows the latest version. Questions: ${EMAIL}, +976 ${PHONES[0]} / +976 ${PHONES[1]}.`],
    [`Бид энэ нөхцөлийг шинэчилж болох бөгөөд дээрх огноо хамгийн сүүлийн хувилбарыг заана. Асуулт байвал: ${EMAIL}, +976 ${PHONES[0]} / +976 ${PHONES[1]}.`]],
];

export default function Terms() {
  return (
    <Legal
      title={["User Agreement", "Үйлчилгээний нөхцөл"]}
      updated="2026-11-09"
      intro={["These terms apply to everyone who visits the ProperTech website.",
               "Энэхүү нөхцөл нь ProperTech-ийн вэбсайтад зочилж буй бүх хүнд хамаарна."]}
      sections={SECTIONS}
    />
  );
}
