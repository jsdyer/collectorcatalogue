// All sums in period cents. One selection per dealer number.
// Bucket 3 collects orders with at least three packets, including larger ones.
export const minimum = 3;
export function makeBook(packets) {
  const sums = [0, 1, 2, 3].map(() => new Map());
  sums[0].set(0, { total: 0, n: 0, ids: [], ways: 1 });
  for (const p of packets) {
    for (let k = minimum; k >= 0; k--) {
      const out = sums[Math.min(k + 1, minimum)];
      // Snapshot first, since the final bucket also contributes to itself.
      for (const row of Array.from(sums[k].values())) {
        const total = row.total + p.cost, n = row.n + p.size;
        const prev = out.get(total), ways = row.ways + (prev?.ways ?? 0);
        out.set(total, !prev || prev.n < n ?
          { total, n, ids: row.ids.concat(p.id), ways } : { ...prev, ways });
      }
    }
  }
  return new Map([...sums[minimum]].sort(([a],[b])=>a-b));
}

export function compare(book, cents) {
  let less = null;
  for (const [price, row] of book) {
    if (price >= cents) break;
    if (!less || row.n > less.n) less = row;
  }
  const exact = book.get(cents) ?? null;
  const best = less && (!exact || less.n >= exact.n) ? less : exact;
  return { less, exact, best };
}

export function duel(book, cents) {
  const { less, exact } = compare(book, cents);
  return less && exact ? { less, exact, answer: Math.sign(exact.n-less.n) } : null;
}
