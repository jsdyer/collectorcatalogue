import test from "node:test";
import assert from "node:assert/strict";
import { series, quiz, face, possibleMatch, compareYears } from "../web/model.mjs";
import { coins } from "../web/coins.mjs";
test("separate missing and zero, including new coins", () => {
  const a = series({ ...coins, 50: { years: {} } }, "25", "1997", true);
  assert.equal(a.find((x) => x.kind === "25").n, 0);
  assert.equal(a.find((x) => x.kind === "50").n, undefined);
  assert.equal(coins[25].years[1991], 459000);
  assert.deepEqual(quiz({ 1: 0, 2: 3, 3: 4, 4: 5 }), ["2", "3", "4"]);
});

test("distinguish face values, missing dates and catalogue ranges", () => {
  assert.equal(face("200"), "$2");
  assert.equal(face(25), "25¢");
  assert.equal(coins[200].years[1996], 375483000);
  assert.equal(coins[200].years[1991], undefined);
  const q = "Canada 2 dollars 1996";
  assert.ok(
    possibleMatch(q, "N#123 · Canada · 2 Dollars - example · 1996–2000"),
  );
  assert.ok(
    !possibleMatch(q, "N#123 · Canada · 2 Dollars - example · 2001–2004"),
  );
  assert.ok(!possibleMatch(q, "N#123 · Canada · 1 Dollar - example · 1996"));
});

test("published zero, missing year and year direction", () => {
  const sample = coins[25].years;
  assert.deepEqual(compareYears(sample,"1991","1997"),{reference:0, difference:459000});
  assert.equal(compareYears(sample,"1997","1991").difference,-459000);
  for (const v of ["1991","1888","toString"]) assert.equal(compareYears(sample,"1991",v),null);
});
