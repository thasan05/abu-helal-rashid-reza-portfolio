import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { defaults } from "../src/content/defaults.ts";
import { blank, cleanDoc, ContentError, docKeys, schema, webOrigin } from "../src/content/schema.ts";
import { imageKind } from "../src/lib/cms/image.ts";

test("the built-in content passes the same checks as saved content", () => {
  assert.deepEqual(Object.keys(defaults).sort(), [...docKeys].sort());
  for (const key of docKeys) assert.deepEqual(cleanDoc(key, defaults[key]), defaults[key], key);
});

test("every built-in photo exists", () => {
  for (const [, src] of JSON.stringify(defaults).matchAll(/"(\/images\/[^"]+)"/g)) assert.ok(fs.existsSync(`public${src}`), src);
});

test("unsafe links and photos are refused", () => {
  for (const link of ["javascript:alert(1)", "http://example.com", "//example.com", 'https://a.b/"onclick=x', "data:text/html,x"]) assert.throws(() => cleanDoc("people", { ...defaults.people, link }), ContentError, link);
  for (const photo of ["https://example.com/a.jpg", "/images/../secret", "/media/a/b", ""]) assert.throws(() => cleanDoc("beyond", { ...defaults.beyond, photo }), ContentError, photo);
});

test("the website address must be a complete one, because every page is built on it", () => {
  for (const url of ["#contact", "/", "mailto:a@b.co", "https://", "https://localhost", "http://example.com", "example.com"]) {
    assert.equal(webOrigin(url), null, url);
    assert.throws(() => cleanDoc("seo", { ...defaults.seo, url }), /full address/, url);
  }
  assert.equal(cleanDoc("seo", { ...defaults.seo, url: "https://example.com/about?x=1" }).url, "https://example.com");
  assert.equal(cleanDoc("seo", { ...defaults.seo, url: "" }).url, "");
});

test("unknown fields are dropped and lengths are limited", () => {
  assert.equal("extra" in cleanDoc("people", { ...defaults.people, extra: 1 }), false);
  assert.throws(() => cleanDoc("identity", { ...defaults.identity, firstLine: "x".repeat(17) }), /under 16/);
  assert.throws(() => cleanDoc("hero", null), ContentError);
});

test("building heights must be sensible whole numbers", () => {
  const withStoreys = (storeys) => ({ ...defaults.buildings, items: [{ ...defaults.buildings.items[0], storeys }] });
  for (const n of [0, 41, 2.5, "tall", null]) assert.throws(() => cleanDoc("buildings", withStoreys(n)), ContentError, String(n));
  assert.equal(cleanDoc("buildings", withStoreys("12")).items[0].storeys, 12);
});

test("the section list can't lose or repeat a section", () => {
  const { sections } = defaults.layout;
  assert.throws(() => cleanDoc("layout", { ...defaults.layout, sections: sections.slice(1) }), ContentError);
  assert.throws(() => cleanDoc("layout", { ...defaults.layout, sections: [...sections.slice(1), sections[1]] }), ContentError);
});

test("a new building starts with a valid height", () => {
  const b = blank(schema.buildings.fields.items.fields);
  assert.deepEqual([b.storeys, b.basements, b.count], [1, 0, 1]);
});

test("photo types are read from the file, not its name", () => {
  const bytes = (s) => Uint8Array.from(Buffer.from(s, "latin1"));
  assert.equal(imageKind(fs.readFileSync("public/images/share.jpg")), "image/jpeg");
  assert.equal(imageKind(fs.readFileSync("public/images/headshot.webp")), "image/webp");
  for (const s of ["<svg xmlns='http://www.w3.org/2000/svg'/>", "<script>alert(1)</script>", "", "GIF89a......"]) assert.equal(imageKind(bytes(s)), null);
});
