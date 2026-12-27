# Stamp Shelf

Part of [Collector Catalogue](../../README.md). [Open the integrated tool](https://coolcode.ca/collectorcatalogue/stampshelf/). [Original source revision](https://github.com/jsdyer/stampshelf/tree/926b652610711bf73dfbeead9e5970f79bcd4d6f). Use the parent build and workflow to deploy.

[Open Stamp Shelf](https://coolcode.ca/collectorcatalogue/stampshelf/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Guess which of two envelopes lists more varieties. Check the dealer numbers against the March list, then try to spend exactly one 1892 dollar on at least three stamp packets. Sort by cost per variety, compare Canadian postage with revenue stamps and check the original London, Ontario advertisement.
<!-- /coolcode:guide -->

## Compare the offers

[Play](https://coolcode.ca/collectorcatalogue/stampshelf/#post=100&view=play) · [Open both slips](https://coolcode.ca/collectorcatalogue/stampshelf/#post=100&view=answer) · [Why packet numbers change](https://coolcode.ca/field-notes/london-stamp-packet-2/)

L. M. Staebler, London, Ontario. Sources are scan page 2 of *The Canadian Philatelist*, [January 1892](https://www.rpsc.org/CP_scans/Canadian%20Philatelist%2C%20Vol.%201.%20No.%206%2C%20January%2C%201892.pdf#page=2) and [March 1892](https://www.rpsc.org/CP_scans/Canadian%20Philatelist%2C%20Vol.%201.%20No.%208%2C%20March%2C%201892.pdf#page=2), hosted by the Royal Philatelic Society of Canada. Compare dealer numbers, prices in cents and advertised counts to the tables on those pages. The postmarks and landscape stamps are new illustrations.

Using one of each packet at most and requiring at least three different packets, 45 combinations spend exactly $1. The best lists 421 varieties. The strongest cheaper order uses Nos. 13–16. Their January prices add to 97¢ and their counts add to 550. The same numbers in March list 165 for $1.85. Numbers refer to the offers in each issue. They can change products between issues.

The program adds each packet once to the existing possible totals in cents. For each total, track orders of zero, one, two and at least three packets separately, counting all combinations and remembering one with the largest sum of advertised varieties. Compare the exact budget with the best cheaper result, preferring the cheapest when sums tie. With a budget too low to play, individual packets remain available to explore. No orders are saved. Only the selected round and whether the answer is open are included in the shared link.

## Expand or customize

Set additional January round budgets in cents in `rounds` in `web/duel.mjs`. Only rounds with both an exact and a cheaper order appear. Edit the March rows in `web/march.mjs` against the linked scan and cross-check the [field note CSV](https://coolcode.ca/field-notes/london-stamp-packet-2/staebler-packets.csv). The March comparison needs a matching packet number for each selected January item. Check both editions when extending a number.


Edit the packets in web/model.mjs using the linked scan. Preserve dealer numbers, price in integer cents and advertised variety counts. For another edition use a separate list and cite the issue, currency and page. The game excludes shipping and promotional extras. It sums advertised quantities without assuming all stamps are distinct. No modern catalogue values or stamp artwork are used.

## Check and publish

Run `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs` and `python3 scripts/build.py`. Install the browser requirements and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push reviewed changes to main. GitHub Actions tests and publishes dist to Pages. No scheduled data import is needed. The shared CoolCode counter records page visits. Keep private inputs out of issue reports.
