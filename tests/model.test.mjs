import test from "node:test";
import assert from "node:assert/strict";
import { validate, merge, totals, entryCount, inventorySummary, shelfTypes, shelfView } from "../web/model.mjs";
const a = {
  id: "a",
  kind: "Bottle cap",
  item: "Ocean",
  year: "",
  qty: "2",
  cost: "1.20",
  currency: "CAD",
  note: "",
  link: "",
};
test("merge preserves changes and repeated imports", () => {
  let b = { ...a, cost: "", note: "new" };
  let m = merge([a], [b], () => "b");
  assert.equal(merge(m, [b], () => "c").length, 2);
  assert.deepEqual(totals([...m, { ...a, currency: "USD", cost: "0" }]), {
    n: 6,
    unknown: 1,
    by: { CAD: 120, USD: 0 },
  });
});
test("rejects unsafe links and malformed entries before replacing anything", () => {
  for (const patch of [
    { link: "javascript:alert(1)" },
    { qty: "-1" },
    { cost: "NaN" },
    { currency: "__proto__" },
  ])
    assert.throws(() =>
      validate({ version: 1, entries: [{ ...a, ...patch }] }),
    );
});
test("quantities, lots, zero costs and missing prices count independently", () => {
  const pennies = { ...a, qty: "3", cost: "" };
  assert.equal(entryCount(0), "0 entries");
  assert.equal(entryCount(1), "1 entry");
  assert.deepEqual(inventorySummary([pennies]), {
    summary: "3 items · 1 entry", totals: "1 entry without a price",
  });
  assert.deepEqual(inventorySummary([{ ...a, qty: "1", cost: "0.00" }]), {
    summary: "1 item · 1 entry", totals: "CAD 0.00",
  });
  assert.deepEqual(inventorySummary([a, pennies, { ...pennies, qty: "1" }]), {
    summary: "6 items · 3 entries", totals: "CAD 1.20 · 2 entries without a price",
  });
});

test("type, keyword and missing-price filters preserve known zeroes and custom types", () => {
  const free = { ...a, kind: "bottle cap", cost: "0.00" };
  const unknown = { ...a, note: "Halifax", cost: "" };
  const book = { ...a, item: "Album", kind: "Book", cost: "" };
  const rows = [a, free, unknown, book];
  assert.deepEqual(shelfTypes(rows).map(t => t.key), ["book", "bottle cap"]);
  assert.deepEqual(shelfView(rows, {type:"bottle cap", unpriced:true}), [unknown]);
  assert.deepEqual(shelfView(rows, {query:"  HALIFAX ", unpriced:true}), [unknown]);
  assert.deepEqual(shelfView(rows, {type:"book", query:"Ocean"}), []);
  assert.deepEqual(shelfView(rows, {unpriced:true}), [unknown, book]);
});

test("shelf sort is numeric, stable and leaves backup order untouched", () => {
  const first = { ...a, qty: "3", item: "Lot 10" };
  const second = { ...a, qty: "12", item: "Lot 2" };
  const rows = [first, second];
  for (const order of ["quantity", "name"]) {
    assert.deepEqual(shelfView(rows, {order}), [second, first]);
  }
  assert.deepEqual(rows, [first, second]);
});
