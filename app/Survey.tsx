"use client";
// The survey at the foot of the homepage: what kind of business, what they need, how to reach them. Sends through
// the sendSurvey server action (actions/survey.ts → Resend). Package cards link here as /?need=<id>#contact, which
// ticks that need. React empties an action form after each send, so after a failed send the form is re-keyed with
// the typed values (defaultValue) to put them back.
import { useActionState, useEffect, useState } from "react";
import { sendSurvey, type SurveyState } from "./actions/survey";
import { T } from "./lang";
import { PHONES } from "./parts";
import { track } from "@vercel/analytics";

type L = [string, string];
const BUSINESS: [string, L][] = [
  ["developer", ["Property developer", "Барилгын компани"]],
  ["furniture", ["Furniture store", "Тавилгын дэлгүүр"]],
  ["materials", ["Interior materials", "Интерьерийн материал"]],
  ["other", ["Something else", "Бусад"]],
];
const NEEDS: [string, L][] = [
  ["showroom", ["3D showroom", "3D шоурум"]],
  ["planner", ["Room planner", "Өрөө төлөвлөгч"]],
  ["decorator", ["Interior decorator", "Интерьер чимэглэгч"]],
  ["twin", ["Digital twin of a complex", "Цогцолборын дижитал ихэр"]],
  ["tour", ["360° tour", "360° аялал"]],
  ["advice", ["Not sure yet, advise me", "Мэдэхгүй байна, зөвлөгөө авъя"]],
];
const ERRORS: Record<string, L> = {
  business: ["Choose your kind of business.", "Бизнесийнхээ төрлийг сонгоно уу."],
  needs: ["Choose at least one thing you need.", "Хэрэгтэй зүйлсээс дор хаяж нэгийг сонгоно уу."],
  name: ["Enter your name.", "Нэрээ бичнэ үү."],
  phone: ["Enter a phone number we can call.", "Залгах боломжтой утасны дугаараа бичнэ үү."],
  email: ["That email address looks incomplete.", "Имэйл хаяг дутуу байна."],
  send: [`Sending failed. Please call +976 ${PHONES[0]}.`, `Илгээж чадсангүй. +976 ${PHONES[0]} дугаарт залгана уу.`],
};

type Values = { business: string; needs: string[]; name: string; phone: string; email: string; company: string; note: string };
const EMPTY: Values = { business: "", needs: [], name: "", phone: "", email: "", company: "", note: "" };

export default function Survey() {
  // keep what was typed: the action's answer only says which field failed, the form remembers the values
  const [values, setValues] = useState<Values>(EMPTY);
  const [state, action, pending] = useActionState(async (prev: SurveyState, fd: FormData) => {
    setValues({
      business: String(fd.get("business") ?? ""), needs: fd.getAll("needs").map(String),
      name: String(fd.get("name") ?? ""), phone: String(fd.get("phone") ?? ""), email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""), note: String(fd.get("note") ?? ""),
    });
    return sendSurvey(prev, fd);
  }, { status: "idle" } as SurveyState);

  // a package card's "Get a quote" link arrives as ?need=<id>: tick it (read in the browser; the page is prerendered)
  useEffect(() => {
    const need = new URLSearchParams(location.search).get("need");
    if (need && NEEDS.some(([id]) => id === need)) setValues(v => (v.needs.includes(need) ? v : { ...v, needs: [...v.needs, need] }));
    // /pricing's "Get a quote for this" also sends its estimate as ?note=, written into the note for the visitor to check
    const note = new URLSearchParams(location.search).get("note");
    if (note) setValues(v => ({ ...v, business: v.business || "developer", note: note.slice(0, 1500) }));
  }, []);

  // counted once per sent survey (Vercel Web Analytics, no personal data: only that one was sent)
  useEffect(() => { if (state.status === "done") track("survey_sent"); }, [state.status]);

  if (state.status === "done") {
    return (
      <div className="survey__done" role="status">
        <p className="survey__done-h"><T en="Thank you. We’ve got your answers." mn="Баярлалаа. Таны хариулт бидэнд ирлээ." /></p>
        <p><T en="We’ll call you on the number you left." mn="Таны үлдээсэн дугаар руу бид залгана." /></p>
      </div>
    );
  }

  const err = state.status === "error" ? state.field : null;
  return (
    <form key={JSON.stringify(values)} className="survey" action={action} noValidate>
      <fieldset className="survey__q" aria-invalid={err === "business"}>
        <legend><T en="What kind of business are you?" mn="Та ямар бизнес эрхэлдэг вэ?" /></legend>
        <div className="opts">
          {BUSINESS.map(([id, l]) => (
            <label key={id} className="opt">
              <input type="radio" name="business" value={id} defaultChecked={values.business === id} />
              <span><T en={l[0]} mn={l[1]} /></span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="survey__q" aria-invalid={err === "needs"}>
        <legend><T en="What do you need? Pick any." mn="Танд юу хэрэгтэй вэ? Хэд хэдийг сонгож болно." /></legend>
        <div className="opts">
          {NEEDS.map(([id, l]) => (
            <label key={id} className="opt">
              <input type="checkbox" name="needs" value={id} defaultChecked={values.needs.includes(id)} />
              <span><T en={l[0]} mn={l[1]} /></span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="survey__fields">
        <label className="field">
          <span><T en="Your name" mn="Таны нэр" /></span>
          <input name="name" autoComplete="name" required maxLength={80} defaultValue={values.name} aria-invalid={err === "name"} />
        </label>
        <label className="field">
          <span><T en="Phone" mn="Утас" /></span>
          <input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} defaultValue={values.phone} aria-invalid={err === "phone"} />
        </label>
        <label className="field">
          <span><T en="Email (optional)" mn="Имэйл (заавал биш)" /></span>
          <input name="email" type="email" autoComplete="email" maxLength={120} defaultValue={values.email} aria-invalid={err === "email"} />
        </label>
        <label className="field">
          <span><T en="Company (optional)" mn="Байгууллага (заавал биш)" /></span>
          <input name="company" autoComplete="organization" maxLength={120} defaultValue={values.company} />
        </label>
        <label className="field field--wide">
          <span><T en="Anything we should know? (optional)" mn="Нэмж хэлэх зүйл байна уу? (заавал биш)" /></span>
          <textarea name="note" rows={3} maxLength={1500} defaultValue={values.note} />
        </label>
        {/* honeypot: hidden from people and screen readers, bots fill it in */}
        <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>

      <p className="survey__err" aria-live="polite">{err && <T en={ERRORS[err][0]} mn={ERRORS[err][1]} />}</p>
      <div className="survey__send">
        <button className="btn btn--primary" type="submit" disabled={pending}>
          {pending ? <T en="Sending…" mn="Илгээж байна…" /> : <T en="Send" mn="Илгээх" />}
        </button>
        <p className="survey__fine">
          <T en="We use these details only to contact you about your project." mn="Эдгээр мэдээллийг зөвхөн төслийн тань талаар холбогдоход ашиглана." />{" "}
          <a href="/privacy"><T en="Privacy Policy" mn="Нууцлалын бодлого" /></a>
        </p>
      </div>
    </form>
  );
}
