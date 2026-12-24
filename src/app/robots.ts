import type { MetadataRoute } from "next";
import { getPublishedForVisitors } from "@/lib/cms/store";
import { siteUrl } from "@/lib/site-url";

export const revalidate = 600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getPublishedForVisitors();
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: `${siteUrl(seo.url)}/sitemap.xml` };
}
