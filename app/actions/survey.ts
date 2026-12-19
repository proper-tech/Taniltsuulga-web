"use server";
// The homepage survey (Survey.tsx) posts here. Checks run on the server as well as in the browser, since anyone
// can post to an action; then the answers go out as one plain-text email through Resend's HTTP API (a fetch, no
// SDK). RESEND_API_KEY comes from the Vercel Marketplace Resend integration (`vercel env pull`).
// Mail always goes to EMAIL (contact@tusgalxp.com, owner 2026-12-19); the SURVEY_TO override is gone. It is sent
// from the domain the Resend integration set up (RESEND_EMAIL_DOMAIN), because onboarding@resend.dev only
// delivers to the Resend account's own address. SURVEY_FROM still overrides the sender.
import { EMAIL } from "../parts";

// The option ids Survey.tsx sends. Not exported: a "use server" file may only export async functions.
const BUSINESSES = ["developer", "furniture", "materials", "other"] as const;
const NEEDS = ["showroom", "planner", "decorator", "twin", "tour", "advice"] as const;

export type SurveyState =
  | { status: "idle" }
  | { status: "error"; field: "business" | "needs" | "name" | "phone" | "email" | "send" }
  | { status: "done" };

// Labels for the email body, worded exactly as the form's options (Survey.tsx), Mongolian then English, so the
// email reads the same whichever language the visitor used.
const BUSINESS_MN: Record<string, string> = { developer: "Барилгын компани (Property developer)", furniture: "Тавилгын дэлгүүр (Furniture store)", materials: "Интерьерийн материал (Interior materials)", other: "Бусад (Something else)" };
const NEED_MN: Record<string, string> = { showroom: "3D шоурум (3D showroom)", planner: "Өрөө төлөвлөгч (Room planner)", decorator: "Интерьер чимэглэгч (Interior decorator)", twin: "Цогцолборын дижитал ихэр (Digital twin of a complex)", tour: "360° аялал (360° tour)", advice: "Мэдэхгүй байна, зөвлөгөө авъя (Not sure yet, advise me)" };

export async function sendSurvey(_prev: SurveyState, form: FormData): Promise<SurveyState> {
  if (String(form.get("website") ?? "")) return { status: "done" }; // honeypot: bots fill every field; pretend it worked
  const business = String(form.get("business") ?? "");
  const needs = form.getAll("needs").map(String).filter(n => (NEEDS as readonly string[]).includes(n));
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  const phone = String(form.get("phone") ?? "").trim().slice(0, 30);
  const email = String(form.get("email") ?? "").trim().slice(0, 120);
  const company = String(form.get("company") ?? "").trim().slice(0, 120);
  const note = String(form.get("note") ?? "").trim().slice(0, 1500);

  if (!(BUSINESSES as readonly string[]).includes(business)) return { status: "error", field: "business" };
  if (!needs.length) return { status: "error", field: "needs" };
  if (!name) return { status: "error", field: "name" };
  // a phone as people type it ("9911 2233", "+976-99112233"): 8 digits is Mongolian, up to 15 covers foreign ones
  if (!/^\+?\d{8,15}$/.test(phone.replace(/[\s().-]/g, ""))) return { status: "error", field: "phone" };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", field: "email" };

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.error("[survey] RESEND_API_KEY is not set; nothing was sent"); return { status: "error", field: "send" }; }

  const text = [
    "Та ямар бизнес эрхэлдэг вэ? / What kind of business are you?",
    `  → ${BUSINESS_MN[business]}`,
    "",
    "Танд юу хэрэгтэй вэ? / What do you need?",
    ...needs.map(n => `  → ${NEED_MN[n]}`),
    "",
    `Нэр: ${name}`,
    `Утас: ${phone}`,
    email ? `Имэйл: ${email}` : null,
    company ? `Байгууллага: ${company}` : null,
    note ? `\nНэмэлт:\n${note}` : null,
  ].filter((l): l is string => l !== null).join("\n"); // null = an optional answer left empty; "" spacers stay

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.SURVEY_FROM
          ?? (process.env.RESEND_EMAIL_DOMAIN ? `Tusgal XP <survey@${process.env.RESEND_EMAIL_DOMAIN}>` : "Tusgal XP <onboarding@resend.dev>"),
        to: [EMAIL],
        reply_to: email || undefined,
        subject: `Шинэ хүсэлт: ${BUSINESS_MN[business]}, ${name}`,
        text,
      }),
    });
    if (!res.ok) { console.error("[survey] Resend", res.status, await res.text()); return { status: "error", field: "send" }; }
  } catch (e) {
    console.error("[survey] Resend request failed", e);
    return { status: "error", field: "send" };
  }
  return { status: "done" };
}
