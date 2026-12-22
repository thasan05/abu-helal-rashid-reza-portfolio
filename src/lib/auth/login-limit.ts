/**
 * Sign-in throttling, counted in PostgreSQL so every serverless instance shares
 * the same numbers.
 */

export const MAX_LOGIN_ATTEMPTS = 10;
export const LOGIN_WINDOW_MINUTES = 15;

type Query = (sql: string, params?: string[]) => Promise<{ attempts?: number | string }[]>;

// Mirrors the table in src/lib/db/schema.sql.
const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
)`;

// One statement, so parallel requests cannot all read the same count.
const COUNT_ATTEMPT = `INSERT INTO login_attempts (ip, attempts, window_started_at)
VALUES ($1, 1, NOW())
ON CONFLICT (ip) DO UPDATE SET
  attempts = CASE
    WHEN login_attempts.window_started_at < NOW() - INTERVAL '${LOGIN_WINDOW_MINUTES} minutes' THEN 1
    ELSE login_attempts.attempts + 1
  END,
  window_started_at = CASE
    WHEN login_attempts.window_started_at < NOW() - INTERVAL '${LOGIN_WINDOW_MINUTES} minutes' THEN NOW()
    ELSE login_attempts.window_started_at
  END
RETURNING attempts`;

const UNDEFINED_TABLE = "42P01";

export function clientIp(headers: Pick<Headers, "get">): string {
  return (
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function countAttempt(query: Query, ip: string): Promise<number> {
  try {
    const rows = await query(COUNT_ATTEMPT, [ip]);
    return Number(rows[0]?.attempts);
  } catch (error) {
    if ((error as { code?: string })?.code !== UNDEFINED_TABLE) throw error;
    // Databases created before this table existed get it on first use.
    await query(CREATE_TABLE);
    const rows = await query(COUNT_ATTEMPT, [ip]);
    return Number(rows[0]?.attempts);
  }
}

/**
 * Count this attempt and report whether it may continue. Call it before the
 * password is checked. If counting itself fails the attempt goes ahead, so a
 * problem with this table cannot lock the owner out.
 */
export async function allowLoginAttempt(query: Query, ip: string): Promise<boolean> {
  try {
    return (await countAttempt(query, ip)) <= MAX_LOGIN_ATTEMPTS;
  } catch (error) {
    console.error("[auth] Could not count sign-in attempts:", error);
    return true;
  }
}

/** Forget the count after a successful sign-in, and drop stale rows. */
export async function clearLoginAttempts(query: Query, ip: string): Promise<void> {
  try {
    await query(
      "DELETE FROM login_attempts WHERE ip = $1 OR window_started_at < NOW() - INTERVAL '1 day'",
      [ip]
    );
  } catch (error) {
    console.error("[auth] Could not clear sign-in attempts:", error);
  }
}
