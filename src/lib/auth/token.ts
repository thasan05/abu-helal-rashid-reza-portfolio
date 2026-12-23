import { SignJWT, jwtVerify } from "jose";

/**
 * Session tokens. Kept free of next/headers so middleware.ts can share it with
 * the server actions instead of carrying a second copy of the verification code.
 */

export const SESSION_COOKIE_NAME = "reza_admin_session";
export const MIN_SECRET_LENGTH = 32;

export interface AdminSessionPayload {
  userId: string;
  username: string;
  role: string;
}

export interface VerifiedSession extends AdminSessionPayload { issuedAt: number }

export class SessionSecretError extends Error {}

/**
 * Read the signing secret at request time, so a build never needs it and a
 * missing value only affects the admin area.
 */
export function getSessionSecret(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim() ?? "";
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new SessionSecretError(
      `ADMIN_SESSION_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters. Set it in the hosting environment and redeploy.`
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSessionSecret());
}

/**
 * Anything that cannot be verified, including when no usable secret is
 * configured, counts as signed out.
 */
export async function verifySessionToken(
  token: string | undefined
): Promise<VerifiedSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), { algorithms: ["HS256"] });
    if (!payload.userId || !payload.username) return null;
    return {
      userId: payload.userId as string,
      username: payload.username as string,
      role: payload.role as string,
      issuedAt: payload.iat ?? 0,
    };
  } catch {
    return null;
  }
}

/** Keep the page to open after sign-in inside the admin area. */
export function adminRedirectPath(value: unknown): string {
  return typeof value === "string" && /^\/admin(\/[\w-]+)*$/.test(value) ? value : "/admin";
}
