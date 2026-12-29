import type { MetadataRoute } from "next";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const db = readDb();

  const staticRoutes = [
    "",
    "/properties",
    "/agents",
    "/agencies",
    "/pricing",
    "/blog",
    "/about",
    "/services",
    "/faq",
    "/contact",
    "/privacy-policy",
    "/terms",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));

  const propertyRoutes = db.properties
    .filter((p) => p.status === "PUBLISHED")
    .map((p) => ({
      url: `${base}/properties/${p.slug}`,
      lastModified: new Date(p.updatedAt),
    }));

  const blogRoutes = db.blogPosts.map((b) => ({
    url: `${base}/blog/${b.slug}`,
    lastModified: new Date(b.publishedAt),
  }));

  return [...staticRoutes, ...propertyRoutes, ...blogRoutes];
}
