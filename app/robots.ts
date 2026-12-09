import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// Served at /robots.txt. Everything is public; Next's build output (/_next/) is left crawlable on purpose,
// since Google needs the JS and CSS to render the page. The sitemap line lets crawlers find /sitemap.xml unaided.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
