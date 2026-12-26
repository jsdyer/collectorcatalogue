# Stamp Shelf

Part of [Collector Catalogue](../../README.md). [Open the integrated tool](https://coolcode.ca/collectorcatalogue/stampshelf/). [Original source revision](https://github.com/jsdyer/stampshelf/tree/926b652610711bf73dfbeead9e5970f79bcd4d6f). Use the parent build and workflow to deploy.

[Open Stamp Shelf](https://coolcode.ca/collectorcatalogue/stampshelf/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Try to spend exactly one 1892 dollar on at least three stamp packets. Sort by cost per variety, compare Canadian postage with revenue stamps and check the original London, Ontario advertisement.
<!-- /coolcode:guide -->

## Expand or customize

Edit the packets in web/model.mjs using the linked scan. Preserve dealer numbers, price in integer cents and advertised variety counts. For another edition use a separate list and cite the issue, currency and page. The game excludes shipping and promotional extras. It sums advertised quantities without assuming all stamps are distinct. No modern catalogue values or stamp artwork are used.

## Check and publish

Run `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs` and `python3 scripts/build.py`. Install the browser requirements and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push reviewed changes to main. GitHub Actions tests and publishes dist to Pages. No scheduled data import is needed. The shared CoolCode counter records page visits. Keep private inputs out of issue reports.
