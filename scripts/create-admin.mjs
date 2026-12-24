// Create the first admin user: npm run admin:create
// Asks for a username and password. Reads DATABASE_URL from the environment or .env.local.
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import readline from "node:readline/promises";
import { neon, neonConfig } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set."); process.exit(1); }

if (/@(localhost|127\.0\.0\.1)[:/]/.test(process.env.DATABASE_URL)) neonConfig.fetchEndpoint = `http://127.0.0.1:${process.env.LOCAL_DB_PROXY_PORT ?? 4444}/sql`;
const sql = neon(process.env.DATABASE_URL);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const username = (await rl.question("Username: ")).trim();
const password = await rl.question("Password (at least 12 characters): ");
rl.close();
if (!username || password.length < 12) { console.error("Enter a username, and a password of at least 12 characters."); process.exit(1); }

await sql.query(`CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, email TEXT UNIQUE, password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'admin', created_at TIMESTAMPTZ DEFAULT NOW(), last_login_at TIMESTAMPTZ)`);
const rows = await sql.query(
  "INSERT INTO admin_users (id, username, password_hash) VALUES ($1, $2, $3) ON CONFLICT (username) DO NOTHING RETURNING id",
  [randomUUID(), username, await bcrypt.hash(password, 10)]);
console.log(rows.length ? "Admin user created. Sign in at /admin." : "That username already exists. Use npm run admin:password to change its password.");
