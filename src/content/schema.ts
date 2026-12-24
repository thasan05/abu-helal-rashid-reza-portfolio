import type { DocKey } from "./types.ts";

/**
 * One description of every editable field. The admin form is drawn from it and
 * every save is checked against it, so a field can't exist in one place only.
 */
export type Field =
  | { type: "text" | "long" | "link" | "site" | "image" | "email"; label: string; help?: string; max?: number; required?: boolean }
  | { type: "number"; label: string; min: number; max: number; help?: string }
  | { type: "toggle"; label: string; help?: string }
  | { type: "choice"; label: string; options: { value: string; label: string }[]; help?: string }
  | { type: "fixed"; label: string; options: { value: string; label: string }[] }
  | { type: "strings"; label: string; itemLabel: string; long?: boolean; max?: number; limit?: number }
  | { type: "list"; label: string; itemLabel: string; titleField: string; fields: Record<string, Field>; limit?: number; locked?: boolean };

export interface DocSchema { title: string; group: string; help: string; fields: Record<string, Field> }

const text = (label: string, max = 160, required = true, help?: string): Field => ({ type: "text", label, max, required, help });
const long = (label: string, max = 600, required = true, help?: string): Field => ({ type: "long", label, max, required, help });
const link = (label: string, required = true): Field => ({ type: "link", label, required, help: "A web address, an email link, or a section such as #contact." });
const image = (label: string): Field => ({ type: "image", label, required: true });
const alt = (): Field => text("Photo description", 200, true, "Read aloud to people who can't see the photo.");
const qualification: Record<string, Field> = { title: text("Title"), place: text("Awarded by"), years: text("Year or years", 40) };

export const SECTION_NAMES: Record<string, string> = {
  buildings: "Buildings skyline", about: "About", work: "What he does", career: "Career", register: "More projects",
  people: "Interview", community: "Mentoring", credentials: "Qualifications", beyond: "Outside work", contact: "Contact",
};

export const schema: Record<DocKey, DocSchema> = {
  identity: {
    title: "Name and links", group: "Top of the page", help: "Used in the header, the opening screen, the footer and search results.",
    fields: {
      firstLine: text("Name, first line", 16), secondLine: text("Name, second line", 16), role: text("Job title"), company: text("Company", 80),
      location: text("Location", 80), email: { type: "email", label: "Public email", required: false, help: "Leave empty to hide it." }, linkedin: link("LinkedIn address"),
    },
  },
  hero: {
    title: "Opening screen", group: "Top of the page", help: "The first thing visitors see.",
    fields: {
      statement: long("Main statement", 220), text: long("Supporting text", 320), portrait: { type: "image", label: "Portrait", required: true, help: "Works best as a cut-out with a transparent background." }, portraitAlt: alt(),
      primaryLabel: text("First button", 40), primaryLink: link("First button goes to"), secondaryLabel: text("Second button", 40), secondaryLink: link("Second button goes to"),
    },
  },
  buildings: {
    title: "Buildings skyline", group: "Work", help: "Each building is drawn from these numbers. Only add one if its height is certain.",
    fields: {
      heading: text("Heading"), text: long("Introduction", 320),
      items: {
        type: "list", label: "Buildings, left to right", itemLabel: "building", titleField: "name", limit: 14,
        fields: {
          name: text("Name", 80), place: text("Place", 100), client: text("Built for", 80, false),
          storeys: { type: "number", label: "Storeys above ground", min: 1, max: 40 }, basements: { type: "number", label: "Basements", min: 0, max: 5 },
          count: { type: "number", label: "Identical buildings", min: 1, max: 8 }, note: long("Note", 240, false), featured: { type: "toggle", label: "Show this one first" },
        },
      },
    },
  },
  work: {
    title: "What he does", group: "Work", help: "Three short blocks with a photo each.",
    fields: { heading: text("Heading"), items: { type: "list", label: "Blocks", itemLabel: "block", titleField: "title", limit: 6, fields: { title: text("Title", 40), text: long("Text", 280), photo: image("Photo"), photoAlt: alt() } } },
  },
  register: {
    title: "More projects", group: "Work", help: "A plain list, grouped by client.",
    fields: { heading: text("Heading"), text: long("Introduction", 240, false), groups: { type: "list", label: "Groups", itemLabel: "group", titleField: "client", limit: 8, fields: { client: text("Group name", 60), projects: { type: "strings", label: "Projects", itemLabel: "project", max: 120, limit: 20 } } } },
  },
  about: {
    title: "About", group: "Story", help: "His background in a few short paragraphs.",
    fields: { heading: text("Heading"), photo: image("Photo"), photoAlt: alt(), paragraphs: { type: "strings", label: "Paragraphs", itemLabel: "paragraph", long: true, max: 700, limit: 6 } },
  },
  career: {
    title: "Career", group: "Story", help: "Newest job first.",
    fields: { heading: text("Heading"), roles: { type: "list", label: "Jobs", itemLabel: "job", titleField: "company", limit: 14, fields: { years: text("Years", 30), title: text("Job title"), company: text("Company", 80), summary: long("Summary", 500) } } },
  },
  people: {
    title: "Interview", group: "Story", help: "A point from a published interview, with a link so readers can check it.",
    fields: { heading: text("Heading"), text: long("Text"), linkLabel: text("Link text", 60), link: link("Link") },
  },
  community: {
    title: "Mentoring", group: "Story", help: "Community roles and event photos.",
    fields: { heading: text("Heading"), text: long("Text"), photos: { type: "list", label: "Photos", itemLabel: "photo", titleField: "caption", limit: 14, fields: { photo: image("Photo"), alt: alt(), caption: text("Caption", 100) } } },
  },
  credentials: {
    title: "Qualifications", group: "Story", help: "Degrees, certificates, awards and memberships.",
    fields: {
      heading: text("Heading"), education: { type: "list", label: "Degrees and certificates", itemLabel: "qualification", titleField: "title", limit: 12, fields: qualification },
      awards: { type: "list", label: "Awards", itemLabel: "award", titleField: "title", limit: 12, fields: qualification }, memberships: { type: "strings", label: "Memberships", itemLabel: "membership", max: 100, limit: 16 },
    },
  },
  beyond: { title: "Outside work", group: "Story", help: "One personal note.", fields: { heading: text("Heading"), text: long("Text", 300), photo: image("Photo"), photoAlt: alt() } },
  contact: { title: "Contact", group: "Story", help: "Messages arrive under Messages in this panel.", fields: { heading: text("Heading"), text: long("Text", 300), thanks: long("Shown after sending", 240) } },
  seo: {
    title: "Search and sharing", group: "Settings", help: "What Google and social media show.",
    fields: { title: text("Page title", 70), description: long("Description", 170), image: image("Sharing image"), url: { type: "site", label: "Website address", required: false, help: "For example https://example.com. Leave empty to use the Vercel address." } },
  },
  layout: {
    title: "Sections and colours", group: "Settings", help: "Reorder or hide sections, and pick the accent colour.",
    fields: {
      sections: { type: "list", label: "Sections, top to bottom", itemLabel: "section", titleField: "key", locked: true, fields: { key: { type: "fixed", label: "Section", options: Object.entries(SECTION_NAMES).map(([value, label]) => ({ value, label })) }, visible: { type: "toggle", label: "Show on the site" } } },
      accent: { type: "choice", label: "Accent colour", options: [{ value: "chalk", label: "Chalk-line blue" }, { value: "oxide", label: "Red oxide primer" }, { value: "scaffold", label: "Scaffold-net green" }] },
      startIn: { type: "choice", label: "First visit opens in", options: [{ value: "day", label: "Day" }, { value: "night", label: "Night" }, { value: "device", label: "Whatever the device uses" }] },
    },
  },
};

export const docKeys = Object.keys(schema) as DocKey[];
export const isDocKey = (value: string): value is DocKey => Object.hasOwn(schema, value);

export class ContentError extends Error {}

const LINK = /^(https:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+|#[\w-]+|\/(?!\/)[^\s"'<>]*)$/;
const IMAGE = /^\/(images\/[\w.-]+|media\/[\w-]+)$/;
/** The address of a whole website, tidied up, or null. Page addresses and sharing links are built on it, so it has to be complete. */
export function webOrigin(value: string): string | null {
  const url = URL.canParse(value) ? new URL(value) : null;
  return url?.protocol === "https:" && url.hostname.includes(".") ? url.origin : null;
}

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

function cleanField(field: Field, value: unknown, path: string): unknown {
  const fail = (why: string): never => { throw new ContentError(`${path}: ${why}`); };
  switch (field.type) {
    case "number": {
      const n = Number(value);
      if (!Number.isInteger(n) || n < field.min || n > field.max) fail(`use a whole number from ${field.min} to ${field.max}.`);
      return n;
    }
    case "toggle": return value === true;
    case "choice":
    case "fixed":
      if (!field.options.some((o) => o.value === value)) fail("pick one of the options.");
      return value;
    case "strings": {
      if (!Array.isArray(value)) return fail("expected a list.");
      const out = value.map((v) => String(v ?? "").trim()).filter(Boolean);
      if (out.length > (field.limit ?? 50)) fail(`keep it to ${field.limit} entries.`);
      out.forEach((v, i) => { if (v.length > (field.max ?? 300)) fail(`${field.itemLabel} ${i + 1} is over ${field.max} characters.`); });
      return out;
    }
    case "list": {
      if (!Array.isArray(value)) return fail("expected a list.");
      if (value.length > (field.limit ?? 50)) fail(`keep it to ${field.limit} entries.`);
      return value.map((item, i) => cleanFields(field.fields, item, `${path}, ${field.itemLabel} ${i + 1}`));
    }
    default: {
      const s = typeof value === "string" ? value.trim() : "";
      if (!s) { if (field.required) fail("this can't be empty."); return ""; }
      if (s.length > (field.max ?? 400)) fail(`keep it under ${field.max ?? 400} characters.`);
      if (field.type === "link" && !LINK.test(s)) fail("start links with https://, mailto:, / or #.");
      if (field.type === "site") return webOrigin(s) ?? fail("enter the full address, for example https://example.com.");
      if (field.type === "image" && !IMAGE.test(s)) fail("choose a photo from the library.");
      if (field.type === "email" && !EMAIL.test(s)) fail("that doesn't look like an email address.");
      return s;
    }
  }
}

function cleanFields(fields: Record<string, Field>, value: unknown, path: string): Record<string, unknown> {
  const source = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, cleanField(f, source[k], path ? `${path}, ${f.label}` : f.label)]));
}

/** Returns only known, checked fields. Throws ContentError with a readable reason. */
export function cleanDoc(key: DocKey, value: unknown): Record<string, unknown> {
  const doc = cleanFields(schema[key].fields, value, "");
  if (key === "layout") {
    const keys = (doc.sections as { key: string }[]).map((s) => s.key);
    if (new Set(keys).size !== keys.length || keys.length !== Object.keys(SECTION_NAMES).length) throw new ContentError("Every section must appear exactly once.");
  }
  return doc;
}

/** A blank item for "Add" buttons in the editor. */
export function blank(fields: Record<string, Field>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([k, f]) => [k,
    f.type === "number" ? Math.max(f.min, 1) - (f.min === 0 ? 1 : 0) : f.type === "toggle" ? false : f.type === "strings" || f.type === "list" ? [] : f.type === "choice" || f.type === "fixed" ? f.options[0].value : ""]));
}
