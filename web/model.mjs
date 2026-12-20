const requireValue = (ok, msg = "Invalid catalogue entry.") => {
  if (!ok) throw Error(msg);
};
export function validate(data) {
  requireValue(
    data?.version === 1 &&
      Array.isArray(data.entries) &&
      data.entries.length <= 20000,
    "Expected a version 1 catalogue backup with up to 20,000 entries.",
  );
  const ids = new Set();
  return data.entries.map((r) => {
    let out = {};
    for (const [k, max] of Object.entries({
      id: 80,
      item: 160,
      kind: 50,
      year: 50,
      qty: 7,
      cost: 15,
      currency: 3,
      note: 3000,
      link: 800,
    })) {
      requireValue(typeof r?.[k] === "string" && r[k].length <= max);
      out[k] = r[k].trim();
    }
    requireValue(
      out.id && !ids.has(out.id) && out.item,
      "Each entry needs a unique ID and a name.",
    );
    ids.add(out.id);
    requireValue(
      /^[A-Za-z]{3}$/.test(out.currency) &&
        /^[1-9]\d*$/.test(out.qty) &&
        +out.qty <= 1000000,
    );
    out.currency = out.currency.toUpperCase();
    if (out.cost !== "") {
      requireValue(
        /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(out.cost) &&
          +out.cost <= 100000000,
        "Use a non-negative cost with up to two decimal places.",
      );
      out.cost = (+out.cost).toFixed(2);
    }
    if (out.link) {
      const u = new URL(out.link);
      requireValue(
        ["http:", "https:"].includes(u.protocol) && !u.username && !u.password,
        "Use a public http or https reference.",
      );
    }
    return out;
  });
}
export function merge(old, extra, id) {
  const rows = [...old],
    ids = new Set(old.map((r) => r.id)),
    key = (r) =>
      JSON.stringify([
        r.item,
        r.kind,
        r.year,
        r.qty,
        r.cost,
        r.currency,
        r.note,
        r.link,
      ]),
    seen = new Set(old.map(key));
  for (const r of extra) {
    if (seen.has(key(r)) && ids.has(r.id)) continue;
    const x = ids.has(r.id) ? { ...r, id: id() } : r;
    rows.push(x);
    ids.add(x.id);
    seen.add(key(x));
  }
  return validate({ version: 1, entries: rows });
}
export function totals(rows) {
  let n = 0,
    unknown = 0,
    by = {};
  for (const r of rows) {
    n += +r.qty;
    if (r.cost === "") unknown++;
    else
      by[r.currency] = (by[r.currency] || 0) + Math.round(100 * Number(r.cost));
  }
  return { n, unknown, by };
}

export function entryCount(n) {
  return n + (n === 1 ? " entry" : " entries");
}

export function inventorySummary(rows) {
  const { n, by, unknown } = totals(rows);
  const costs = Object.entries(by).map(([k, v]) => k + " " + (v / 100).toFixed(2));
  if (unknown) costs.push(entryCount(unknown) + " without a price");
  return {
    summary: n + (n === 1 ? " item" : " items") + " · " + entryCount(rows.length),
    totals: costs.join(" · ") || "No purchase costs recorded.",
  };
}

// Group case variants without rewriting anyone's saved labels or backup.
export function shelfTypes(rows) {
  const types = new Map();
  for (const {kind} of rows) {
    const key = kind.toLowerCase();
    if (key && !types.has(key)) types.set(key,kind);
  }
  return Array.from(types, ([key,label]) => ({key,label}))
    .sort((a,b) => a.label.localeCompare(b.label, "en-CA"));
}

export function shelfView(rows, {query = "", type = "", unpriced = false, order = ""}) {
  const term = query.trim().toLowerCase();
  const matches = rows.filter((r) =>
    (!unpriced || r.cost === "") &&
    (!type || type === r.kind.toLowerCase()) &&
    (!term || [r.item, r.kind, r.year, r.note, r.link].join(" ").toLowerCase().includes(term)),
  );
  if (order === "name") {
    const collator = new Intl.Collator("en-CA", {numeric:true, sensitivity:"base"});
    matches.sort((a,b) => collator.compare(a.item,b.item));
  }
  if (order === "quantity") matches.sort((a,b) => Number(b.qty)-Number(a.qty));
  return matches;
}
