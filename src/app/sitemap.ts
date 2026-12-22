import type { MetadataRoute } from "next";
import { getPublished } from "@/lib/cms/store";
import { siteUrl } from "@/lib/site-url";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { seo } = await getPublished();
  return [{ url: siteUrl(seo.url) }];
}
