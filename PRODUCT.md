# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners and marketing/sales leads of Mongolian businesses that sell physical things or spaces, reached mostly through Instagram, Facebook and referrals, evaluating whether ProperTech should build their 3D site. Three equal audiences (confirmed 2026-12-05, none leads):

- **Furniture stores** that want customers to see products in 3D and check they fit at home before buying.
- **Interior-material sellers** (wall panels, flooring) that want customers to see a finish in a real room and price it.
- **Property developers** selling apartments in a residential complex, often before it is finished.

The visitor's job: understand what ProperTech builds for a business like theirs, try a working demo, and get in touch.

## Product Purpose

ProperTech builds interactive 3D websites and platforms that let a business's customers explore products and spaces as they really are, so they decide with confidence and contact the seller. Success for this marketing site: a qualified business owner opens a demo and then contacts ProperTech.

## Positioning

Interactive 3D built in-house from the client's real drawings and real products, covering three uses no single local vendor shows together: a furniture showroom with a room planner, a materials decorator with a cost calculator, and a full digital twin of a residential complex. It works before the thing exists: buyers walk through apartments before construction finishes. Local 360°-tour studios photograph rooms that already exist; this does not need them to exist.

## Operating Context

- The site is bilingual: Mongolian (default) and English, via the `<T en mn>` component in `app/lang.tsx`; every visible string needs both.
- Prospects arrive mostly on phones from social media; Instagram @tusgal_xp is an active channel.
- Contact today: email contact@tusgalxp.com, phone +976 6060 0212, Instagram. A callback form sending email through Resend is planned but not set up yet (Vercel project `mnk2/propertech-site` linked; Resend integration terms accepted, no resource provisioned).

## Capabilities and Constraints

- Working demos (real, clickable):
  - **Interior decorator**: `public/demos/interior/` (copy of github.com/proper-tech/Interior-): wall panels × floors × day/evening in a live, furnished three.js room, plus a material calculator. (The room was refurnished on 2026-12-06 and the demo no longer shows Cycles stills; `ren/` keeps only the three renders of the earlier empty room that the homepage still uses, the other 21 combinations were removed on 2026-12-07 and are in git history.)
  - **Furniture showroom & room planner**: `public/demos/furniture/` (copy of github.com/proper-tech/furniture): walk-through showroom, each product in 3D with dimensions, AR on phones, room planner with fit/collision/door-clearance checks, cart to Messenger.
  - **360° virtual tour**: runs only on this Mac (`http://localhost:8930/tour.html`).
  - **Residential-complex digital twin**: separate Next.js app (~/Desktop/Sebotse), 3D floor picker, 2D/3D plans, window views, 360° tour of every apartment, compare two apartments; public at https://sebotse.vercel.app/; the developers tab and the footer open it in a new tab (2026-12-06, owner).
- Pricing model: a setup fee plus a monthly service fee (confirmed 2026-12-05). /pricing publishes the owner's estimates: the digital-twin calculator with Basic / Plus / Premium packages (2026-12-16, owner; prices, m² steps and packages in `app/pricing/estimate.ts`, checked by `estimate.check.mjs`) and the website and hosting lines; everything else is "ask for a price".
- Stack: Next.js 16 App Router, plain CSS (no Tailwind), static/prerendered, no new dependencies without the owner's approval (approved 2026-12-06 for the two 3D animations: `three`, `@react-three/fiber`; and `@vercel/analytics` for cookieless visit counts).

## Brand Commitments

- Name: Тусгал XP (Tusgal XP in English text; renamed from ProperTech on 2026-12-08, owner). The email (contact@tusgalxp.com) and Instagram (@tusgal_xp) use the new name since 2026-12-09. Logo: the hexagon-shield mark with two towers, three arrows and five stars (`Mark` in `app/parts.tsx`), drawn in currentColor.
- Voice: plain, direct, concrete; Mongolian first.
- Visual direction (chosen 2026-12-05): the category standard, played straight: a dark, precise product-marketing site in the class of Matterport, Vercel and Linear. Their craft level is the quality bar.

## Evidence on Hand

- Real renders: interior variants `public/demos/interior/ren/*.webp` (three of the original 24 combinations kept: the homepage's interiors tab uses them), furniture showroom `public/demos/furniture/img/hero.webp` and studio shots `public/demos/furniture/img/studio_*.webp`.
- Demo UI captures on the homepage (2026-12-05, client branding cropped out): `public/img/ui-room-planner.jpg`, `public/img/ui-calculator.jpg`, `public/img/ui-floor-plan.jpg`.
- Removed in the 2026-12-05 redesign: the skyscraper hero film (`public/video/story-*.mp4`, in git history), the 360° living-room still `public/img/tour-living.jpg` (in git history) and the complex aerial `public/img/sebotse-aerial.webp` (never committed; its source is `~/Desktop/Sebotse/public/media/renders/aerial-gold.webp`).
- Confirmed true claims: models are built in-house from real drawings and real products; it works before the thing is built (off-plan).
- **No client may be named yet** (2026-12-05): not Silver тавилга, not Ширхэг, not Sebotse/Tenger Residence. Show the work anonymously. Exception (2026-12-06, owner): the complex demo link goes to the client's own branded site, so that link does show the name; this site's own text still does not.
- No testimonials, client logos, usage numbers or published prices exist. Do not invent any.

## Product Principles

1. Show, don't claim: every capability on the page is backed by a demo a visitor can open.
2. Speak to the business owner's outcome (customers decide and contact them), not to 3D technology.
3. Three audiences, one studio: each gets its own clear path without diluting the others.
4. Never fabricate proof: no invented clients, numbers or prices.
5. Mongolian first, phone first.

- **Homepage opening model (2026-12-07, owner):** the opening's 3D scene uses the real complex from the digital-twin demo project (`public/models/complex.glb`, copied from `~/Desktop/Proper-tech-demo-2/public/models/complex.glb`; its Draco decoder is in `public/draco/`, its sky in `public/img/ub-sphere-1k.jpg`). The points it is first drawn in are `public/models/complex-points.bin`, regenerated with `blender/complex_points.py` whenever the model is replaced. The page does not name the complex.
