"use server";
// The homepage survey (Survey.tsx) posts here. Checks run on the server as well as in the browser, since anyone
// can post to an action; then the answers go out as one plain-text email through Resend's HTTP API (a fetch, no
// SDK). RESEND_API_KEY comes from the Vercel Marketplace Resend integration (`vercel env pull`).
// ponytail: no domain is verified in Resend yet, so mail goes from onboarding@resend.dev, which Resend only
// delivers to the Resend account's own address. Set SURVEY_TO to that address until a domain is verified,
// then send from that domain and drop the override.
import { EMAIL } from "../parts";

// The option ids Survey.tsx sends. Not exported: a "use server" file may only export async functions.
const BUSINESSES = ["developer", "furniture", "materials", "other"] as const;
const NEEDS = ["showroom", "planner", "decorator", "twin", "tour", "advice"] as const;

export type SurveyState =
  | { status: "idle" }
  | { status: "error"; field: "business" | "needs" | "name" | "phone" | "email" | "send" }
  | { status: "done" };

// Labels for the email body; the form shows its own bilingual labels
const BUSINESS_MN: Record<string, string> = { developer: "Барилгын компани", furniture: "Тавилгын дэлгүүр", materials: "Интерьерийн материал", other: "Бусад" };
const NEED_MN: Record<string, string> = { showroom: "3D шоурум", planner: "Өрөө төлөвлөгч", decorator: "Интерьер чимэглэгч", twin: "Дижитал ихэр", tour: "360° аялал", advice: "Зөвлөгөө" };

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
    `Бизнес: ${BUSINESS_MN[business]}`,
    `Хэрэгтэй: ${needs.map(n => NEED_MN[n]).join(", ")}`,
    `Нэр: ${name}`,
    `Утас: ${phone}`,
    email && `Имэйл: ${email}`,
    company && `Байгууллага: ${company}`,
    note && `\nНэмэлт:\n${note}`,
  ].filter(Boolean).join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.SURVEY_FROM ?? "ProperTech <onboarding@resend.dev>",
        to: [process.env.SURVEY_TO ?? EMAIL],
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
