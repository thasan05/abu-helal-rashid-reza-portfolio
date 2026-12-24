import type { Metadata } from "next";
import { Site } from "@/components/site/Site";
import { requireAdminSession } from "@/lib/auth/session";
import { getDrafts } from "@/lib/cms/store";

export const metadata: Metadata = { title: "Preview", robots: { index: false } };

export default async function Preview() {
  await requireAdminSession();
  return <><p className="preview-note">Preview with drafts. Visitors don&apos;t see this page.</p><Site content={await getDrafts()} /></>;
}
