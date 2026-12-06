import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// The pages a search engine should know: the homepage, the two hosted demos and the legal pages.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/demos/furniture/index.html`, priority: 0.7 },
    { url: `${SITE_URL}/demos/interior/index.html`, priority: 0.7 },
    { url: `${SITE_URL}/privacy`, priority: 0.2 },
    { url: `${SITE_URL}/terms`, priority: 0.2 },
  ];
}
