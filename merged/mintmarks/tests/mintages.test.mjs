import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { mintagesCSV } from "../scripts/mintages.mjs";
import { coins } from "../web/coins.mjs";

test("public CSV is a reproducible, complete export of just the Mint observations", () => {
  const published = readFileSync(new URL("../web/mintages.csv", import.meta.url), "utf8");
  assert.equal(published, mintagesCSV(), "Run node scripts/mintages.mjs after changing the Mint sample");
  const [header, ...rows] = published.trimEnd().split("\n");
  assert.equal(header, "year,denomination_cents,circulation_count,face_value_cad,source_url");
  const expected = Object.values(coins).reduce((sum,c) => sum + Object.keys(c.years).length, 0);
  assert.equal(rows.length, expected);
  const seen = new Set();
  for (const row of rows) {
    const [year, kind, count, cad, url, extra] = row.split(",");
    const key = year + "/" + kind;
    assert.equal(extra, undefined);
    assert.ok(!seen.has(key));
    seen.add(key);
    assert.notEqual(kind, "50");
    assert.ok(Object.hasOwn(coins[kind].years, year));
    assert.equal(count, String(coins[kind].years[year]));
    assert.match(cad, /^\d+\.\d{2}$/);
    assert.equal(Number(cad.replace(".", "")), Number(count) * Number(kind));
    assert.equal(url, coins[kind].source);
    assert.equal(new URL(url).hostname, "www.mint.ca");
  }
  assert.ok(rows.some(row => row.startsWith("1997,25,0,0.00,")));
  assert.ok(rows.some(row => row.startsWith("1997,200,16942000,33884000.00,")));
  assert.ok(!seen.has("2024/1"));
});
