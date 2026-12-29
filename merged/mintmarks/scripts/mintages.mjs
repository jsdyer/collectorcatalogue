import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { coins } from "../web/coins.mjs";

export function mintagesCSV() {
  const rows = [];
  for (const [kind, coin] of Object.entries(coins)) {
    if (!["1", "5", "10", "25", "100", "200"].includes(kind) ||
        !/^https:\/\/www\.mint\.ca\/en\/discover\/canadian-circulation\/[a-z0-9-]+$/.test(coin.source))
      throw new Error("Review denomination or Mint source before publishing");
    for (const [year, count] of Object.entries(coin.years)) {
      if (!/^\d{4}$/.test(year) || !Number.isSafeInteger(count) || count < 0)
        throw new Error("Expected an explicit, non-negative circulation count");
      // Use integer cents through to formatting, including published zeros.
      const cents = BigInt(kind) * BigInt(count);
      const dollars = String(cents / 100n) + "." + String(cents % 100n).padStart(2, "0");
      rows.push([year, kind, count, dollars, coin.source]);
    }
  }
  rows.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const header = "year,denomination_cents,circulation_count,face_value_cad,source_url";
  return [header, ...rows.map(row => row.join(",")), ""].join("\n");
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  writeFileSync(new URL("../web/mintages.csv", import.meta.url), mintagesCSV());
}
