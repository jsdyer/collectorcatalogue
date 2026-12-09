import test from "node:test";
import assert from "node:assert/strict";
import { validate, merge, totals } from "../web/model.mjs";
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
