import test from "node:test";
import assert from "node:assert/strict";
import { packets, choose, bill } from "../web/model.mjs";
test("original prices, arbitrary new packets and exact change", () => {
  assert.equal(new Set(packets.map((p) => p.id)).size, packets.length);
  assert.equal(
    bill(packets.filter((p) => [1, 2, 5, 6].includes(p.id))).total,
    95,
  );
  assert.equal(
    choose(
      [...packets, { id: 30, size: 1, cost: 1, title: "Extra", note: "" }],
      "EXTRA",
      "cost",
      1,
    )[0].id,
    30,
  );
  assert.equal(packets[2].cost, 250);
});
