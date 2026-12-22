"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ContentError, isDocKey, schema } from "@/content/schema";
import { allowLoginAttempt, clearLoginAttempts, clientIp, LOGIN_WINDOW_MINUTES } from "@/lib/auth/login-limit";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getAdminSession, removeAdminSession, setAdminSession } from "@/lib/auth/session";
import { adminRedirectPath, getSessionSecret, SessionSecretError } from "@/lib/auth/token";
import { discardDraft, getPublished, getDrafts, log, publishDraft, restoreRevision, saveDraft } from "@/lib/cms/store";
import { query, queryOne } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import { imageKind } from "@/lib/cms/image";

export interface Result { ok?: string; error?: string }

/** Every action below starts here, because actions can be called without opening a page. */
async function admin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

function problem(e: unknown): Result {
  if (e instanceof ContentError) return { error: e.message };
  console.error("[admin]", e);
  return { error: "That didn't save. Check the connection and try again." };
}

const refreshSite = () => revalidatePath("/", "layout");

export async function signIn(_: Result, form: FormData): Promise<Result> {
  const username = String(form.get("username") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!username || !password) return { error: "Enter your username and password." };
  try {
    getSessionSecret(); // refuse before looking at the password if a session can't be signed
    await ensureSchema();
    const ip = clientIp(await headers());
    if (!(await allowLoginAttempt(query as never, ip))) return { error: `Too many attempts. Try again in ${LOGIN_WINDOW_MINUTES} minutes.` };
    const user = await queryOne<{ id: string; username: string; password_hash: string; role: string }>(
      `SELECT id, username, password_hash, role FROM admin_users WHERE username = $1`, [username]);
    // Compare against something even when the user doesn't exist, so timing gives nothing away.
    const ok = await verifyPassword(password, user?.password_hash ?? "$2b$10$Ss3PenoAJa1zkHVzJEkMDe98q0nF0dX1ef.JXBm6TaHLRNNsryCpa");
    if (!user || !ok) return { error: "That username and password don't match." };
    await setAdminSession({ userId: user.id, username: user.username, role: user.role });
    await clearLoginAttempts(query as never, ip);
    await query(`UPDATE admin_users SET last_login_at = NOW() WHERE id = $1`, [user.id]);
    await log("SIGN_IN", "account", user.id, "Signed in", user.username);
  } catch (e) {
    console.error("[auth]", (e as Error).message);
    return { error: e instanceof SessionSecretError ? "Sign-in isn't set up yet. ADMIN_SESSION_SECRET is missing on the server." : "Sign-in isn't available right now. Try again shortly." };
  }
  redirect(adminRedirectPath(form.get("redirectTo")));
}

export async function signOut() {
  await removeAdminSession();
  redirect("/admin/login");
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const me = await admin();
  const next = String(form.get("next") ?? "");
  if (next.length < 12) return { error: "Use at least 12 characters." };
  if (next !== String(form.get("again") ?? "")) return { error: "The two new passwords don't match." };
  try {
    const ip = clientIp(await headers());
    if (!(await allowLoginAttempt(query as never, ip))) return { error: `Too many attempts. Try again in ${LOGIN_WINDOW_MINUTES} minutes.` };
    const user = await queryOne<{ password_hash: string }>(`SELECT password_hash FROM admin_users WHERE id = $1`, [me.userId]);
    if (!user || !(await verifyPassword(String(form.get("current") ?? ""), user.password_hash))) return { error: "Your current password isn't right." };
    await query(`UPDATE admin_users SET password_hash = $1 WHERE id = $2`, [await hashPassword(next), me.userId]);
    await clearLoginAttempts(query as never, ip);
    await log("PASSWORD", "account", me.userId, "Changed the password", me.username);
    return { ok: "Password changed." };
  } catch (e) { return problem(e); }
}

export async function saveDoc(key: string, value: unknown, publish: boolean): Promise<Result> {
  const me = await admin();
  if (!isDocKey(key)) return { error: "Unknown page." };
  try {
    await saveDraft(key, value, me.username);
    if (publish) { await publishDraft(key, me.username); refreshSite(); }
    await log(publish ? "PUBLISH" : "SAVE_DRAFT", "content", key, `${publish ? "Published" : "Saved a draft of"} ${schema[key].title}`, me.username);
    revalidatePath("/admin", "layout");
    return { ok: publish ? "Published. The site now shows this version." : "Draft saved. Visitors still see the published version." };
  } catch (e) { return problem(e); }
}

export async function dropDraft(key: string): Promise<Result> {
  const me = await admin();
  if (!isDocKey(key)) return { error: "Unknown page." };
  try {
    await discardDraft(key);
    await log("DISCARD_DRAFT", "content", key, `Discarded the draft of ${schema[key].title}`, me.username);
    revalidatePath("/admin", "layout");
    return { ok: "Draft discarded." };
  } catch (e) { return problem(e); }
}

export async function restore(key: string, id: string): Promise<Result> {
  const me = await admin();
  if (!isDocKey(key) || !/^\d+$/.test(id)) return { error: "Unknown version." };
  try {
    if (!(await restoreRevision(key, id, me.username))) return { error: "That version no longer exists." };
    await log("RESTORE", "content", key, `Restored an earlier version of ${schema[key].title} as a draft`, me.username);
    revalidatePath("/admin", "layout");
    return { ok: "Restored as a draft. Publish it to put it on the site." };
  } catch (e) { return problem(e); }
}

const MAX_PHOTO = 3 * 1024 * 1024;

export async function uploadPhoto(form: FormData): Promise<Result & { src?: string }> {
  const me = await admin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo first." };
  if (file.size > MAX_PHOTO) return { error: "That photo is still over 3 MB after resizing. Try a smaller one." };
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = imageKind(bytes); // decided by the file's contents, not its name
    if (!mime) return { error: "Use a JPEG, PNG or WebP photo." };
    await ensureSchema();
    const id = randomUUID();
    const size = (k: string) => { const n = Number(form.get(k)); return Number.isInteger(n) && n > 0 && n < 20000 ? n : null; };
    const filename = file.name.replace(/[^\w. -]/g, "_").slice(-100);
    await query(`INSERT INTO cms_media (id, filename, mime, width, height, size, bytes, uploaded_by) VALUES ($1,$2,$3,$4,$5,$6,decode($7,'base64'),$8)`,
      [id, filename, mime, size("width"), size("height"), bytes.length, bytes.toString("base64"), me.username]);
    await log("UPLOAD", "photo", id, `Uploaded ${filename}`, me.username);
    revalidatePath("/admin/photos");
    return { ok: "Uploaded.", src: `/media/${id}` };
  } catch (e) { return problem(e); }
}

export async function deletePhoto(id: string): Promise<Result> {
  const me = await admin();
  if (!/^[\w-]{36}$/.test(id)) return { error: "Unknown photo." };
  try {
    const src = `/media/${id}`;
    const [live, drafts] = await Promise.all([getPublished(), getDrafts()]);
    if (JSON.stringify([live, drafts]).includes(src)) return { error: "This photo is used on the site or in a draft. Replace it there first." };
    await query(`DELETE FROM cms_media WHERE id = $1`, [id]);
    await log("DELETE", "photo", id, "Deleted a photo", me.username);
    revalidatePath("/admin/photos");
    return { ok: "Photo deleted." };
  } catch (e) { return problem(e); }
}

export async function markMessage(form: FormData) {
  await admin();
  await query(`UPDATE contact_inquiries SET is_read = $1 WHERE id = $2::int`, [form.get("read") === "true", String(form.get("id"))]);
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(form: FormData) {
  const me = await admin();
  await query(`DELETE FROM contact_inquiries WHERE id = $1::int`, [String(form.get("id"))]);
  await log("DELETE", "message", String(form.get("id")), "Deleted a message", me.username);
  revalidatePath("/admin", "layout");
}
