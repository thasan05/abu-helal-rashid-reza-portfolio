import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { queryOne } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  verifySessionToken,
  type AdminSessionPayload,
} from "./token";

export async function setAdminSession(payload: AdminSessionPayload) {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * The signed cookie, checked against the account it belongs to, so removing a
 * person or changing a password ends their other sessions at once.
 */
export const getAdminSession = cache(async (): Promise<AdminSessionPayload | null> => {
  const cookieStore = await cookies();
  const session = await verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session) return null;
  await ensureSchema();
  const user = await queryOne<{ username: string; role: string | null; since: string | null }>(
    `SELECT username, role, EXTRACT(EPOCH FROM sessions_from)::text AS since FROM admin_users WHERE id = $1`, [session.userId]);
  // The token's time is in whole seconds, so round the account's time down as well.
  if (!user || session.issuedAt < Math.floor(Number(user.since ?? 0))) return null;
  return { userId: session.userId, username: user.username, role: user.role ?? "admin" };
});

/** For admin pages: check the session before reading any data. */
export async function requireAdminSession(): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/leave"); // clears a cookie that no longer counts
  return session;
}

export async function removeAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
