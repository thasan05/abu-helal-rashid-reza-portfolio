import assert from "node:assert/strict";
import { test } from "node:test";
import { defaults } from "../src/content/defaults.ts";
import { searchEntries, siteChecks } from "../src/lib/cms/overview.ts";

test("search covers every screen and the entries inside lists", () => {
  const found = searchEntries(defaults);
  assert.ok(found.some((e) => e.href === "/admin/edit/hero"));
  assert.ok(found.some((e) => e.href === "/admin/edit/buildings?open=items.0" && e.title === defaults.buildings.items[0].name));
  assert.ok(found.every((e) => e.title));
});

test("site checks find hidden sections and deleted photos", () => {
  const site = structuredClone(defaults);
  site.layout.sections[0].visible = false;
  site.about.photo = "/media/gone";
  const keys = siteChecks(site, ["kept"]).map((c) => c.key);
  assert.ok(keys.includes("layout") && keys.includes("about"));
  site.about.photo = "/media/kept";
  assert.ok(!siteChecks(site, ["kept"]).some((c) => c.key === "about"));
});
