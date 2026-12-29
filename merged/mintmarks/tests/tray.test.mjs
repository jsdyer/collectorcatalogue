import test from "node:test";
import assert from "node:assert/strict";
import { coins } from "../web/coins.mjs";
import { address, guesses, mintYear, pick, rounds, slots } from "../web/tray-model.mjs";

const deck = rounds(coins);

test("1997 tray reconciles to Mint circulation rows in integer cents", () => {
  const first = deck[0];
  assert.equal(first.year, "1997");
  assert.equal(first.target.kind, "200");
  assert.deepEqual(first.rows.map(r => r.pieces), [549868000, 27354000, 43126000, 0, 0, 16942000]);
  assert.equal(first.pieces, 637290000);
  assert.equal(first.cents, 4506298000);
  assert.equal(first.target.cents, 3388400000);
  assert.equal(first.target.countShare.toFixed(2), "2.66");
  assert.equal(first.target.valueShare.toFixed(2), "75.19");
  assert.equal(guesses(first).correct, 7519);
  assert.equal(slots(first, false).filter(k => k === "200").length, 3);
  assert.equal(slots(first, true).filter(k => k === "200").length, 75);
  assert.equal(guesses(deck[1]).correct, 1220);
});

test("all positive coin-year pairs have exact totals, answer choices and 100 spots", () => {
  const keys = new Set();
  const expected = [];
  for (const [kind, coin] of Object.entries(coins)) {
    for (const [y, count] of Object.entries(coin.years)) {
      if (count > 0) expected.push(y + "/" + kind);
    }
  }
  for (const round of deck) {
    const {year, target} = round;
    const key = year + "/" + target.kind;
    assert.ok(!keys.has(key));
    keys.add(key);
    let count = 0, cents = 0;
    for (const [kind, coin] of Object.entries(coins)) {
      count += coin.years[year] ?? 0;
      cents += (coin.years[year] ?? 0) * Number(kind);
    }
    assert.equal(round.pieces, count);
    assert.equal(round.cents, cents);
    const {correct, choices} = guesses(round);
    const exact = coins[target.kind].years[year] * Number(target.kind) * 10000;
    assert.equal(correct, Math.round(exact / cents));
    assert.equal(new Set(choices).size, 3);
    assert.ok(choices.includes(correct));
    assert.ok(choices.every(n => Number.isInteger(n) && n >= 0 && n <= 10000));
    for (const side of [false, true]) {
      const shown = slots(round, side);
      assert.equal(shown.length, 100);
      for (const row of round.rows) {
        const n = shown.filter(k => k === row.kind).length;
        assert.ok(Math.abs(n - (side ? row.valueShare : row.countShare)) < 1);
        if (!row.pieces) assert.equal(n, 0);
      }
      const state = {round, answered: true, byValue: side};
      assert.deepEqual(pick(deck, new URLSearchParams(address(state))), state);
    }
  }
  assert.deepEqual([...keys].sort(), expected.sort());
});

test("zero is distinct from unknown and too small to draw", () => {
  assert.equal(mintYear(coins, "1999").rows.find(r => r.kind === "100").pieces, 0);
  assert.deepEqual(mintYear(coins, "2021").missing, ["1"]);
  const quarter = deck.find(r => r.year === "1991" && r.target.kind === "25");
  assert.equal(slots(quarter, false).filter(k => k === "25").length, 0);
  assert.equal(guesses(quarter).correct, 31);
  assert.equal(mintYear(coins, "never"), null);
});

test("malformed links do not reveal unrelated answers", () => {
  for (const q of ["tray=2002&coin=200&view=answer", "tray=1997&coin=100&view=count",
    "tray=2021&coin=1&view=answer", "tray=toString&coin=__proto__"]) {
    assert.deepEqual(pick(deck, new URLSearchParams(q)),
      {round: deck[0], answered: false, byValue: false});
  }
});

test("new years become playable without a preset and unsafe counts fail closed", () => {
  const extended = structuredClone(coins);
  extended[5].years[2099] = 9;
  assert.equal(mintYear(extended, "2099"), null);
  extended[25].years[2099] = 2;
  const extra = rounds(extended, [["2099", "25"]]);
  assert.equal(extra.length, deck.length + 2);
  assert.equal(extra[0].cents, 95);
  for (const bad of [-1, 1.5, Number.MAX_SAFE_INTEGER]) {
    extended[5].years[2099] = bad;
    assert.throws(() => mintYear(extended, "2099"), RangeError);
  }
});
