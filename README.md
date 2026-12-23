# Abu Helal Rashid Reza

Personal site for a civil engineer and construction leader in Dhaka, with an admin panel for editing it.

Next.js 16, React 19, plain CSS and PostgreSQL (Neon). Fonts and photos are in the repository, so a build needs no outside service.

## Run it

```bash
npm install
npm run dev
```

The site opens with its built-in content. For the admin panel, copy `.env.example` to `.env.local`, fill in both values, then:

```bash
npm run admin:create     # asks for a username and password
```

Sign in at `/admin`. Tables are created on first use.

To use PostgreSQL on your own computer, point `DATABASE_URL` at `localhost` and keep `npm run db:local` running.

## Editing content

Every part of the page has its own screen in the admin panel. Typing saves a private draft, a live preview beside the form shows it in place, and **Publish** puts it on the site at once. Each published version is kept and can be restored. If the same part was changed in another window or by someone else, the panel asks before replacing it. The panel also has search (Ctrl K), a photo library, messages, backup, and accounts for other people.

Writing help is optional: set `ANTHROPIC_API_KEY` to turn it on. It uses Claude, is billed to that account and is limited to 40 requests an hour.

| To change | Go to |
|---|---|
| Text, photos, jobs, buildings | The matching screen under Top of the page, Work or Story |
| Section order, hidden sections, accent colour | Sections and colours |
| Google title and sharing image | Search and sharing |
| Contact form messages | Messages |

## Where things are

| Path | What it holds |
|---|---|
| `src/content/defaults.ts` | Built-in content |
| `src/content/schema.ts` | Every editable field and its limits. The admin forms and the save checks both come from it |
| `src/components/site` | The public page |
| `src/components/admin`, `src/app/admin` | The admin panel |
| `src/lib/cms/store.ts` | Drafts, publishing and history |
| `docs/CONTENT.md` | Where each fact came from, and what still needs confirming |
| `DESIGN.md` | Colours, type and layout rules |

## Checks

```bash
npm test             # content rules, sessions, sign-in limit
npm run lint
npm run build
npm run test:e2e     # admin panel in a browser; needs an empty local database and npm start
```

## Deploying

Set `DATABASE_URL` and `ADMIN_SESSION_SECRET` in Vercel, then deploy. New tables start with `cms_`. Tables from the previous version of the site are left as they are.

Accounts from the previous version still work, so set a new password for each before the first sign-in: `npm run admin:password`.

If the database is down, visitors keep seeing the last published page.
