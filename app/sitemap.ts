import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// Served at /sitemap.xml; submit that address in Google Search Console (Sitemaps → Add a new sitemap).
// The pages a search engine should know: the homepage, the two hosted demos and the legal pages.
// lastModified: the build time for the homepage (it changes with nearly every deploy); a fixed date for pages
// that rarely change, so Google isn't told they changed when they didn't. Bump those dates when you edit them.
const BUILT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: BUILT,
      changeFrequency: "weekly",
      priority: 1,
      // image sitemap: lets the link-preview picture and the hero aerial show up in Google Images
      images: [`${SITE_URL}/opengraph-image.png`, `${SITE_URL}/img/complex-aerial.webp`],
    },
    { url: `${SITE_URL}/about`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/pricing`, lastModified: "2026-12-15", changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/demos/residence`, lastModified: "2026-12-16", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/demos/furniture/index.html`, lastModified: "2026-12-08", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/demos/interior/index.html`, lastModified: "2026-12-08", changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/privacy`, lastModified: "2026-12-08", changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, lastModified: "2026-12-08", changeFrequency: "yearly", priority: 0.2 },
  ];
}
