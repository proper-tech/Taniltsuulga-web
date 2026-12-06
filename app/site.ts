// The site's public address, for absolute links in link previews, the sitemap and robots.txt.
// Set NEXT_PUBLIC_SITE_URL to the real domain (e.g. https://propertech.mn) once there is one; until then a Vercel
// deployment uses its own production address, and a local run uses localhost.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
