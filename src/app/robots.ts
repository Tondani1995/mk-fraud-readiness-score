import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/website/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/login", "/score", "/api", "/review", "/fi-demo/", "/risk-intelligence/workspace", "/fraud-intelligence/workspace"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
