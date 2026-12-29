// Lead with the clearest contrasts, then play every available year and coin.
export const features = [
  ["1997", "200"], ["1997", "1"], ["1996", "200"],
  ["2021", "10"], ["2000", "25"], ["2012", "100"], ["1991", "25"],
];

function sum(rows, field) {
  const n = rows.reduce((total, row) => total + row[field], 0);
  if (!Number.isSafeInteger(n)) throw new RangeError("Unsafe mintage total");
  return n;
}

export function mintYear(coins, year) {
  const rows = [], missing = [];
  for (const [kind, coin] of Object.entries(coins)) {
    const pieces = coin.years[year];
    if (pieces == null) {
      missing.push(kind);
      continue;
    }
    if (!Number.isSafeInteger(pieces) || pieces < 0 ||
        !Number.isSafeInteger(+kind) || +kind <= 0)
      throw new RangeError("Invalid circulation count or face amount");
    rows.push({ kind, pieces, cents: pieces * Number(kind) });
  }
  const pieces = sum(rows, "pieces"), cents = sum(rows, "cents");
  if (rows.filter(r => r.pieces > 0).length < 2) return null;
  for (const row of rows) {
    row.countShare = row.pieces / pieces * 100;
    row.valueShare = row.cents / cents * 100;
  }
  return { year, rows, pieces, cents, missing };
}

export function rounds(coins, favourites = features) {
  const years = [...new Set(Object.values(coins).flatMap(c => Object.keys(c.years)))].sort();
  const available = new Map();
  for (const year of years) {
    const totals = mintYear(coins, year);
    if (!totals) continue;
    for (const target of totals.rows) {
      if (!target.pieces) continue;
      available.set(year + "/" + target.kind, { ...totals, target });
    }
  }
  const first = favourites.map(([y, k]) => available.get(y + "/" + k)).filter(Boolean);
  return [...new Set([...first, ...available.values()])];
}

// Allocate the 100 display slots by largest remainders. A tiny positive share
// can get no whole slots. Percentages and answer keys always use the raw totals.
export function slots(round, byValue) {
  const field = byValue ? "valueShare" : "countShare";
  const list = round.rows.map(row => ({
    kind: row.kind, whole: Math.floor(row[field]), fraction: row[field] % 1,
  }));
  const spare = 100 - sum(list, "whole");
  const ranked = [...list].sort((a, b) => b.fraction - a.fraction);
  for (const r of ranked.slice(0, spare)) r.whole++;
  // Keep the chosen denomination first on both sides of the flip.
  const selected = list.find(r => r.kind === round.target.kind);
  return [selected, ...list.filter(r => r !== selected)]
    .flatMap(r => Array(r.whole).fill(r.kind));
}

export function guesses(round) {
  const correct = Math.round(round.target.valueShare * 100);
  const count = Math.round(round.target.countShare * 100);
  const values = new Set([correct]);
  // Alternate between likely confusion with count and other plausible
  // amounts. Keep the same choices when someone shares a question.
  const gap = Math.max(6, Math.min(220, Math.round(correct / 3)));
  // Mix the plausible range by year so the answer is not always an extreme.
  const ratio = [1.42, .63, 2.4, 1.28][(Number(round.year) + +round.target.kind) % 4];
  const middle = Math.round((count + correct) / 2);
  const candidates = [count, Math.round(correct * ratio), middle, ...round.rows.map(r => Math.round(r.valueShare * 100)),
    ...[.36, 2.1, .65, 1.46].map(f => Math.round(correct * f)), 250, 1930, 7150, 9600];
  for (const n of candidates) {
    if (values.size === 3) break;
    if (n > 0 && n < 10000 && [...values].every(v => Math.abs(v - n) >= gap)) values.add(n);
  }
  return { correct, choices: [...values].sort((a, b) => a - b) };
}

export function pick(deck, params) {
  const round = deck.find(r => r.year === params.get("tray") && r.target.kind === params.get("coin"));
  const state = params.get("view");
  return {
    round: round ?? deck[0],
    answered: !!round && ["answer", "count"].includes(state),
    byValue: !!round && state === "answer",
  };
}

export function address({round, answered, byValue}) {
  return "?" + new URLSearchParams({
    tray: round.year, coin: round.target.kind, view: answered ? (byValue ? "answer" : "count") : "play",
  });
}
