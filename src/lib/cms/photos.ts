import { query } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";

/** Photos shipped with the site. Uploaded ones are listed from the database. */
export const builtIn = ["reza-cutout", "portrait-window", "headshot", "at-his-desk", "site-briefing", "verona-team", "mentoring", "lcb-panel", "pmi-speaking", "lcb-award", "lcb-honour", "lcb-get-together", "family-run", "family-run-finish"].map((n) => ({ src: `/images/${n}.webp`, name: n.replaceAll("-", " ") }));

export interface Upload { id: string; filename: string; size: number; width: number | null; height: number | null; uploaded_at: string }

export async function getUploads(): Promise<Upload[]> {
  await ensureSchema();
  return query<Upload>(`SELECT id, filename, size, width, height, uploaded_at::text FROM cms_media ORDER BY uploaded_at DESC LIMIT 200`);
}
