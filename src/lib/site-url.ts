/** The address set in the admin panel, else the one Vercel assigned. */
export const siteUrl = (own: string) =>
  own.replace(/\/$/, "") || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
