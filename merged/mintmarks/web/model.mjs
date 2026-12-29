export const face = (cents) =>
  Number(cents) >= 100 && Number(cents) % 100 === 0
    ? "$" + Number(cents) / 100
    : cents + "¢";
// Broad dollar searches may include unrelated designs. Check the issuer, face
// value and type date range shown by the gateway. A range can still have gaps.
export function possibleMatch(q, label) {
  const m = /^Canada ([12]) dollars? (\d{4})$/i.exec(q);
  if (!m) return true;
  const parts = label.split(" · ");
  if (
    parts[1] !== "Canada" ||
    !new RegExp("^" + m[1] + " dollars?\\b", "i").test(parts[2] || "")
  )
    return false;
  const years = /^(\d{4})(?:–(\d{4}))?$/.exec(parts.at(-1));
  return !years || (+years[1] <= +m[2] && +(years[2] || years[1]) >= +m[2]);
}
export function series(all, k, y, cross) {
  return cross
    ? Object.entries(all).map(([kind, c]) => ({
        kind,
        year: y,
        label: face(kind),
        n: c.years[y],
      }))
    : Object.entries(all[k].years).map(([year, n]) => ({
        kind: k,
        year,
        label: year,
        n,
      }));
}
export function compareYears(counts, year, other) {
  if (year === other || !Object.hasOwn(counts, other) || !Object.hasOwn(counts, year)) return null;
  const current = counts[year], reference = counts[other];
  if (![current, reference].every(Number.isFinite)) return null;
  return { reference, difference: current - reference };
}

export function quiz(years, random = Math.random) {
  let bag = Object.keys(years).filter((y) => years[y] > 0),
    a = [];
  while (bag.length && a.length < 3)
    a.push(bag.splice(Math.floor(random() * bag.length), 1)[0]);
  return a.sort();
}
