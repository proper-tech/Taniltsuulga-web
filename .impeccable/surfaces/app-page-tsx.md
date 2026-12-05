---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Homepage (app/page.tsx)

Mode: Persuade. Audience: owners of furniture stores, interior-material sellers and property developers, mostly on phones from Instagram. Job: see what ProperTech builds for a business like theirs, try a working demo, get in touch. Proof on hand: the four real demos and their renders; no clients may be named; no prices, numbers or testimonials exist. Constraints: bilingual via <T>, static, no new dependencies, demos stay links (360° tour and the complex run on localhost for now). Callback form deferred (Resend not provisioned).

Inputs from the reviews (2026-12-05): virtual360.mn publishes ₮ pricing and shows one live demo, but its "book" buttons only scroll to a phone number; ProperTech must name its three audiences in the first screen, show demos doing something, put developers in the packages, and give a clear contact path. Drop the 10.7 MB building film.

## Direction contract

THESIS: The category standard, played straight at Matterport / Vercel / Linear craft: a dark, precise product page where the real renders are the product shots. It refuses decorative concepts and the old cream-editorial building site.

OWN-WORLD: Near-black ground (#08090b, alternate band #0c0e11) with lifted panels (#111318, #171a20) and 1px white-alpha hairlines; text #f3f4f6 / body #c5c9d0 / muted #9aa1ac; one action blue (#2563eb fill, #7fb0ff as text and focus on the dark ground, chosen for white-label contrast) and nothing else coloured except the renders themselves. Geist throughout, display at 600 with tight tracking; product frames with a thin border, 14px radius, soft offset shadow. Buttons: solid blue primary, hairline secondary.

STORY: The visitor learns in one screen that ProperTech builds interactive 3D sites for furniture stores, material sellers and developers; sees a real room change finish in the hero; finds their own audience's demo; understands the setup-plus-monthly model; contacts by phone, email or Instagram.

FIRST VIEWPORT: Sticky dark nav (logo left, Solutions / Try it / Packages / Questions, blue "Get in touch" right, which goes to the survey; no separate Contact link since the button covers it). Centred headline (two lines max) naming the owner's outcome ("Customers see it. Then they call you." / "Бодитоор нь хараад, тантай холбогдоно.", two lines on a 390px phone in both languages), one sub line naming the three audiences, one primary "Try the live demo" (2026-12-05 cleanup: the secondary button duplicated the nav CTA). Below the fold, in order: business tabs, try-it pair (rotatable 3D bed, before/after slider), how it works, packages ("Get a quote" opens the survey with that need ticked), FAQ, survey with contact lines. Below, rising into the fold: a wide window frame holding a before/after slider over two real interior renders of the same room (2026-12-06: replaced the swatch dock).

FORM: canon (the category standard), chosen by the user from the direction round; quality bar Matterport, Vercel, Linear. seed:6d6dd4544dd70751

Signature interaction: the hero's before/after slider (drag, click, touch or arrow keys across the room). The business tabs show photo-quality renders: the furniture showroom, the sage-wall evening room, the complex aerial. The try-it section holds the rotatable 3D bed alone. Everything else: a single restrained fade-up on scroll.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
