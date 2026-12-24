// Change an existing admin user's password: npm run admin:password
// Reads DATABASE_URL from the environment or .env.local.
import fs from "node:fs";
import readline from "node:readline/promises";
import { neon, neonConfig } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const MIN_PASSWORD_LENGTH = 12;

if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");
  if (/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL)) neonConfig.fetchEndpoint = `http://127.0.0.1:${process.env.LOCAL_DB_PROXY_PORT ?? 4444}/sql`;
  const sql = neon(process.env.DATABASE_URL);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (question) => {
    process.stdout.write(question);
    return (await lines.next()).value ?? "";
  };
  const username = (await ask("Admin username: ")).trim();
  const password = await ask(`New password (at least ${MIN_PASSWORD_LENGTH} characters): `);
  rl.close();

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  await sql.query("ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS sessions_from TIMESTAMPTZ");
  const updated = await sql.query(
    "UPDATE admin_users SET password_hash = $1, sessions_from = NOW() WHERE username = $2 RETURNING id",
    [await bcrypt.hash(password, 10), username]
  );
  if (updated.length === 0) throw new Error("No admin user has that username.");
  console.log("Password updated. Existing sessions are signed out.");
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
