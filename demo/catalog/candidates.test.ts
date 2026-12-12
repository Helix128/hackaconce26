import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadCandidates } from "./candidates.ts";
import { dedupe, looksLikePersonalName, parseNasa, parseRss, plain } from "../scripts/import.ts";

const raw = JSON.parse(readFileSync(new URL("./candidates.json", import.meta.url), "utf8"));
const SOURCES = ["tkss-rss", "nasa-images"];

test("candidates.json tiene la forma de Candidate", () => {
  assert.ok(Array.isArray(raw));
  for (const c of raw) {
    assert.equal(c.reviewStatus, "Falta revisar");
    assert.ok(c.url.startsWith("https://"), c.url);
    assert.ok(SOURCES.includes(c.source), c.source);
    assert.equal(typeof c.sourceItemId, "string");
    assert.ok(c.title.length > 0 && !/[<>]/.test(c.title));
    assert.equal(c.isExample, false);
    assert.ok(!Number.isNaN(Date.parse(c.fetchedAt)));
    assert.deepEqual(Object.keys(c).sort(), ["fetchedAt", "isExample", "reviewStatus", "source", "sourceItemId", "title", "url"]);
  }
  for (const s of SOURCES) assert.ok(raw.filter((c: { source: string }) => c.source === s).length <= 5);
});

test("loadCandidates lee sin red y cae a ejemplos si está vacío", () => {
  const list = loadCandidates();
  assert.ok(list.length > 0);
  if (raw.length === 0) assert.ok(list.every((c) => c.isExample));
  for (const c of list) assert.equal(c.reviewStatus, "Falta revisar");
});

test("parseo RSS: texto plano, descarta nombres personales", () => {
  const xml = `<rss><channel>
    <item><title><![CDATA[Bees &amp; <b>honey</b>]]></title><link>https://x.test/a</link><guid>g1</guid><description>no</description></item>
    <item><title>Jane Doe</title><link>https://x.test/b</link><guid>g2</guid></item>
    <item><title>Old link</title><link>http://x.test/c</link><guid>g3</guid></item>
  </channel></rss>`;
  const out = parseRss(xml, "2026-12-12T00:00:00.000Z");
  assert.equal(out.length, 1);
  assert.equal(out[0].title, "Bees & honey");
  assert.equal(plain("a&#8217;s &lt;i&gt;x&lt;/i&gt;"), "a’s x");
  assert.ok(looksLikePersonalName("Mister Rogers visits B. Smith"));
  assert.ok(!looksLikePersonalName("How do bees make honey?"));
});

test("parseo NASA y deduplicado por fuente+id con tope de 5", () => {
  const items = Array.from({ length: 7 }, (_, i) => ({ data: [{ nasa_id: `id${i % 6}`, title: `T${i}` }] }));
  const out = dedupe(parseNasa(JSON.stringify({ collection: { items } }), "2026-12-12T00:00:00.000Z"));
  assert.equal(out.length, 5);
  assert.equal(out[0].url, "https://images.nasa.gov/details/id0");
});
