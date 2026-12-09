# Collector Catalogue

[Open Collector Catalogue](https://coolcode.ca/collectorcatalogue/) · By Jeffrey Dyer

<!-- coolcode:guide -->
Add any collectible with a quantity, optional purchase cost, notes and reference. Search your shelves, edit an entry or save a JSON backup. Different currencies stay separate. Nothing is uploaded to a collection server.
<!-- /coolcode:guide -->

## Expand or customize

Type any category or add suggestions to the kinds list in web/index.html. The version 1 schema and merge rules live in web/model.mjs. Keep old backups readable when adding fields. The browser keeps plain local storage shared by this origin. Download backups before clearing it. A matching ID with changed contents gets a new ID on merge. The tool never fetches reference links automatically. The optional incoming link from Mint Marks contains only a coin label. No remote price estimates are stored.

## Check and publish

Run `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs` and `python3 scripts/build.py`. Install the browser requirements and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push reviewed changes to main. GitHub Actions tests and publishes dist to Pages. No scheduled data import is needed. The shared CoolCode counter records page visits. Keep private inputs out of issue reports.
