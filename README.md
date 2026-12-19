# Тусгал XP site (formerly ProperTech)

The marketing site for Тусгал XP (Tusgal XP): interactive 3D websites for furniture stores, interior-material sellers and
property developers. Mongolian first, English second.

- **Stack:** Next.js 16 (App Router), React 19, plain CSS in `app/globals.css`, three.js through
  `@react-three/fiber` for the two 3D stages in `app/three/`.
- **Read first:** `PRODUCT.md` (who it is for, what may and may not be claimed) and `DESIGN.md` (colours, type,
  components, motion rules). `AGENTS.md` has a note about this Next.js version.
- **Demos:** `public/demos/furniture` and `public/demos/interior` are static copies of their own repositories;
  changes made here are lost on a re-copy unless they go into those repositories too.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Settings (environment variables)

| Name | What it is for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The public address (e.g. `https://example.mn`), used in link previews, the sitemap and robots.txt. |
| `RESEND_API_KEY` | Sends the contact survey by email. Without it the form tells visitors to call instead. |
| `RESEND_EMAIL_DOMAIN` | Set by the Resend integration; survey emails are sent from `survey@` this domain. They always go to contact@tusgalxp.com (`EMAIL` in `app/parts.tsx`). |
| `SURVEY_FROM` | Optional: overrides who survey emails are from. |

Visit counting uses Vercel Web Analytics; switch it on in the Vercel project for it to record anything.
