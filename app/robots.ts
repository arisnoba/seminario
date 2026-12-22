import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/** The prototype is kept out of search by `noindex` instead, which crawlers must be let in to read. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
