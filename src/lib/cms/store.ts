import { defaults } from "@/content/defaults";
import { cleanDoc, docKeys } from "@/content/schema";
import type { DocKey, SiteContent } from "@/content/types";
import { cache } from "react";
import { hasDatabase, query, queryOne } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";

const NO_TABLE = "42P01";
const code = (e: unknown) => (e as { code?: string })?.code;

/** Stored content is checked again on the way out, so an old or damaged row falls back instead of breaking the page. */
function merge(rows: { key: string; content: unknown }[]): SiteContent {
  const site = structuredClone(defaults) as unknown as Record<string, unknown>;
  for (const row of rows) {
    if (!row.content || !(docKeys as string[]).includes(row.key)) continue;
    try { site[row.key] = cleanDoc(row.key as DocKey, row.content); }
    catch (e) { console.error(`[cms] Using the built-in "${row.key}" content:`, (e as Error).message); }
  }
  return site as unknown as SiteContent;
}

// One read per page view, so the layout and the page always agree.
const readPublished = cache(async (): Promise<{ site: SiteContent; failed?: Error }> => {
  if (!hasDatabase()) return { site: defaults };
  const read = () => query<{ key: string; content: unknown }>(`SELECT key, published AS content FROM cms_documents WHERE published IS NOT NULL`);
  try { return { site: merge(await read().catch((e) => { if (code(e) === NO_TABLE) throw e; return read(); })) }; } // a second try rides out a short break
  catch (e) {
    if (code(e) === NO_TABLE) return { site: defaults };
    console.error("[cms] Database unavailable:", (e as Error).message);
    return { site: defaults, failed: e as Error };
  }
});

export const getPublished = async (): Promise<SiteContent> => (await readPublished()).site;

/**
 * For the public page. The built-in content would undo every edit, so when the
 * database can't be reached this throws and Next keeps showing the last good copy.
 * A build has no earlier copy to show, so it does use the built-in content.
 */
export async function getPublishedForVisitors(): Promise<SiteContent> {
  const { site, failed } = await readPublished();
  if (failed && process.env.NEXT_PHASE !== "phase-production-build") throw failed;
  return site;
}

/** Admin only: what the site would look like if every draft were published. */
export async function getDrafts(): Promise<SiteContent> {
  await ensureSchema();
  return merge(await query(`SELECT key, COALESCE(draft, published) AS content FROM cms_documents`));
}

export interface DocState { key: DocKey; hasDraft: boolean; publishedAt: string | null; draftSavedAt: string | null; version: number }

export async function getStates(): Promise<DocState[]> {
  await ensureSchema();
  const rows = await query<{ key: string; has_draft: boolean; published_at: string | null; draft_saved_at: string | null; version: number | string }>(
    `SELECT key, draft IS NOT NULL AS has_draft, published_at, draft_saved_at, version FROM cms_documents`);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return docKeys.map((key) => {
    const r = byKey.get(key);
    return { key, hasDraft: r?.has_draft ?? false, publishedAt: r?.published_at ? String(r.published_at) : null, draftSavedAt: r?.draft_saved_at ? String(r.draft_saved_at) : null, version: Number(r?.version ?? 0) };
  });
}

/** What an open editor started from, and which browser window it is in. */
export interface Base { version: number; tab: string }

/** Someone saved this part after the editor was opened. */
export class ChangedError extends Error {
  constructor(readonly version: number, readonly by: string | null) { super("Changed since it was opened."); }
}

/** With a base, a save from an out-of-date editor is refused instead of undoing newer work. */
export async function saveDraft(key: DocKey, value: unknown, by: string, base?: Base): Promise<number> {
  const doc = cleanDoc(key, value);
  await ensureSchema();
  const saved = await queryOne<{ version: number | string }>(
    `INSERT INTO cms_documents (key, draft, draft_saved_at, updated_by, version, edited_in) VALUES ($1, $2::jsonb, NOW(), $3, 1, $5)
     ON CONFLICT (key) DO UPDATE SET draft = EXCLUDED.draft, draft_saved_at = NOW(), updated_by = EXCLUDED.updated_by,
       version = cms_documents.version + 1, edited_in = EXCLUDED.edited_in
     WHERE $4::int IS NULL OR cms_documents.version = $4::int OR cms_documents.edited_in = $5
     RETURNING version`,
    [key, JSON.stringify(doc), by, base?.version ?? null, base?.tab ?? null]);
  if (saved) return Number(saved.version);
  const now = await queryOne<{ version: number | string; updated_by: string | null }>(`SELECT version, updated_by FROM cms_documents WHERE key = $1`, [key]);
  throw new ChangedError(Number(now?.version ?? 0), now?.updated_by ?? null);
}

/** Publishes the saved draft and records it in the history, in one statement. Null when there was no draft. */
export async function publishDraft(key: DocKey, by: string): Promise<number | null> {
  await ensureSchema();
  const done = await queryOne<{ version: number | string }>(
    `WITH done AS (
       UPDATE cms_documents SET published = draft, draft = NULL, published_at = NOW(), updated_by = $2, version = version + 1
       WHERE key = $1 AND draft IS NOT NULL RETURNING key, published, version),
     kept AS (INSERT INTO cms_revisions (key, content, published_by) SELECT key, published, $2 FROM done)
     SELECT version FROM done`, [key, by]);
  return done && Number(done.version);
}

export async function discardDraft(key: DocKey) {
  await ensureSchema();
  await query(`UPDATE cms_documents SET draft = NULL, draft_saved_at = NULL, version = version + 1, edited_in = NULL WHERE key = $1`, [key]);
}

export async function getRevisions(key: DocKey) {
  await ensureSchema();
  return query<{ id: string; published_at: string; published_by: string | null }>(
    `SELECT id::text, published_at::text, published_by FROM cms_revisions WHERE key = $1 ORDER BY id DESC LIMIT 20`, [key]);
}

/** Puts an earlier version back as a draft, so it can be checked before it goes live. */
export async function restoreRevision(key: DocKey, id: string, by: string): Promise<boolean> {
  await ensureSchema();
  const row = await queryOne<{ content: unknown }>(`SELECT content FROM cms_revisions WHERE key = $1 AND id = $2::bigint`, [key, id]);
  if (!row) return false;
  await saveDraft(key, row.content, by);
  return true;
}

export async function log(action: string, type: string, id: string, details: string, by: string) {
  await query(`INSERT INTO activity_logs (action, entity_type, entity_id, details, performed_by) VALUES ($1,$2,$3,$4,$5)`, [action, type, id, details, by]);
}
