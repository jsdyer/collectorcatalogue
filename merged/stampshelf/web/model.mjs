// Independent summaries of Staebler's printed offers, January 1892, scan page 2.
export const packets = [
  [1, 21, 10, "Canada", "Includes an early postcard."],
  [2, 20, 25, "Canadian revenues", "Law, bill and gas inspection stamps."],
  [
    3,
    50,
    250,
    "Canada and the provinces",
    "Pence and cents issues, including Newfoundland and Prince Edward Island.",
  ],
  [4, 25, 25, "US revenues", "Older tax stamps."],
  [5, 50, 50, "US revenues", "Includes perforated and unperforated examples."],
  [6, 30, 10, "US postage", "Issues from 1851 through 1890."],
  [7, 50, 50, "US departments", "Includes special delivery."],
  [8, 100, 100, "US assortment", "Postage, revenues and departmental issues."],
  [9, 10, 10, "Mexico", "Postage stamps."],
  [10, 25, 45, "Mexico", "Larger postage selection."],
  [11, 50, 100, "Mexico", "Includes issues dating back to 1856."],
  [12, 10, 12, "Mexican revenues", "Tax stamps."],
  [13, 100, 12, "World assortment", "Includes Mexico, Chile and Cuba."],
  [
    14,
    100,
    25,
    "Across continents",
    "Includes Peru, Jamaica and New South Wales.",
  ],
  [15, 150, 25, "Common issues", "Described as more common than packet 14."],
  [16, 200, 35, "World postage", "Two hundred varieties."],
  [17, 300, 75, "World assortment", "Offered to collectors and dealers."],
  [18, 400, 100, "Stamps and a catalogue", "The dealer included a catalogue."],
  [19, 100, 100, "A hundred countries", "One stamp per country as advertised."],
  [20, 10, 10, "Unused stamps", "Includes Cuba and Mozambique."],
  [21, 20, 50, "Portuguese colonies", "Includes Macao, Angola and Cape Verde."],
  [
    22,
    1000,
    1000,
    "The largest packet",
    "A worldwide selection with a promotional bonus offer.",
  ],
].map(([id, size, cost, title, note]) => ({ id, size, cost, title, note }));
export function choose(data, q, sort, limit) {
  const rank = {
    id: (p) => p.id,
    cost: (p) => p.cost,
    unit: (p) => p.cost / p.size,
    size: (p) => -p.size,
  }[sort];
  return data
    .filter(
      (p) =>
        p.cost <= limit &&
        [p.id, p.title, p.note]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => rank(a) - rank(b) || a.id - b.id);
}
export function bill(rows) {
  return rows.reduce((o, p) => ({ total: o.total + p.cost, n: o.n + p.size }), {
    total: 0,
    n: 0,
  });
}
