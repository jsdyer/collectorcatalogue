# Collector Catalogue

[Open Collector Catalogue](https://coolcode.ca/collectorcatalogue/) · By Jeffrey Dyer

<!-- coolcode:guide -->
In Mint Marks, guess how much of the face value of the 1997 coin tray came from toonies. Flip the tray to compare their share by count and by value. For a coin you own, try comparing 1991 and 1992 quarters under Find a coin on Numista. Both comparisons use saved Mint figures and keep your entries private.

Guess which 1892 envelope lists more stamp varieties. Load an order slip, change the budget or see what the same packet numbers bought in March. The imaginary order never enters your catalogue.

Add any collectible with a quantity, optional purchase cost, notes and reference. Search your shelves, edit an entry or save a JSON backup. A lot of three coins counts as three items in one entry. Enter the price for the whole lot, or leave it blank for an unknown price. Totals are recomputed from the entries when you restore a backup. Different currencies stay separate. An optional Numista search sends your separate search terms. Open a result for measurements, materials, mints and eligible credited photos. Each preview uses one additional request. Only the selected reference goes into a saved entry. Check the design and choose a reference number. Your inventory, purchase costs and notes stay local.
Compare Café Corner with Assembly Square in Brick Timeline. See the difference in piece counts, then choose Record a set to start an entry for a set you own. Only the item type is filled in.
<!-- /coolcode:guide -->

## The 1892 dollar challenge

[Play the envelope game](https://coolcode.ca/collectorcatalogue/stampshelf/#post=100&view=play) or [check the January slips](https://coolcode.ca/collectorcatalogue/stampshelf/#post=100&view=answer). Compare the January and March offers for any chosen packet numbers. Each edition links to its original scan. Packet numbers could be reassigned to different products. The dealer charged postage separately for these example orders.

[Open Stamp Shelf](https://coolcode.ca/collectorcatalogue/stampshelf/). Use **Record a stamp you own** to open a blank form with the Stamp type selected. No packet details or game prices are copied. Keep the dealer’s numbers, advertised quantities and integer cents in the nested model in sync with the January 1892 scan. Follow the nested instructions to update March, the rounds and the order comparisons.

The source, tests and edition notes are in [merged/stampshelf](merged/stampshelf/). [Original revision 926b652610](https://github.com/jsdyer/stampshelf/tree/926b652610711bf73dfbeead9e5970f79bcd4d6f). The parent build publishes the nested app under `/collectorcatalogue/stampshelf/` with the original `stampshelf` visit counter. Run `node --test tests/*.test.mjs` in each directory and `python3 -m unittest discover -s tests` in the nested directory. After the parent build, run `python3 tests/browser_smoke.py` from the root and `python3 tests/browser_smoke.py` from the nested directory.

## Using the album

Pick an illustrated object to fill the type on the current entry, or type your own. You can still add, edit and search any item. Under My shelves, combine a type with a search term or select Missing price only. A purchase cost of zero counts as a known price. The top totals cover the entire collection. Filtered totals below the controls cover only matching lots, with each currency shown separately.

Name and quantity sorting change the view for this visit. Reset view restores catalogue order. Every JSON backup includes the full collection regardless of filters and keeps the existing version 1 format.

## Expand or customize

Type any category or add suggestions to the kinds list in web/index.html. The version 1 schema and merge rules live in web/model.mjs. Keep old backups readable when adding fields. The browser keeps plain local storage shared by this origin. Download backups before clearing it. A matching ID with changed contents gets a new ID on merge. The tool never fetches reference links automatically. The optional incoming link from Mint Marks contains only a coin label. The optional lookup uses the same uncached Worker endpoint, NUMISTA_API_KEY secret and shared quota as Mint Marks. No additional secret belongs here. Only the chosen N# URL enters the form. No returned descriptions, images or prices enter storage or backups. Search manually on Numista if the allowance runs out.

## Check and publish

Run `python3 -m unittest discover -s tests`, `node --test tests/*.test.mjs` and `python3 scripts/build.py`. Install the browser requirements and Playwright Chromium, then run `python3 tests/browser_smoke.py`. Push reviewed changes to main. GitHub Actions tests and publishes dist to Pages. No scheduled data import is needed. The shared CoolCode counter records page visits. Keep private inputs out of issue reports.

## Mint Marks section

[Open Mint Marks](https://coolcode.ca/collectorcatalogue/mintmarks/) · [Source, inputs and refresh instructions](merged/mintmarks/README.md) · [Original revision](https://github.com/jsdyer/mintmarks/tree/396ff52fb6d9b458aa1ddf07ec1a98a3b2e26346)

Maintain this section in `merged/mintmarks/`. The host build runs its offline build before publishing both tools together. Existing URLs under `/mintmarks/` redirect to the same relative paths in the section. Keep its original counter ID, saved settings and data filenames so Collector Catalogue can report the two sections separately and together. The archived repository holds earlier commits. This section has no scheduled collector.

```sh
(cd merged/mintmarks && node --test tests/*.test.mjs && python3 -m unittest discover -s tests && python3 scripts/build.py && python3 tests/browser_smoke.py)
python3 scripts/build.py
```

## Brick Timeline section

[Open Brick Timeline](https://coolcode.ca/collectorcatalogue/bricktimeline/) · [Source, inputs and refresh instructions](merged/bricktimeline/README.md) · [Original revision](https://github.com/jsdyer/bricktimeline/tree/14354a91c1c4bb0f1fc8a3f9d0f1a18b73b23a7c)

Maintain this section in `merged/bricktimeline/`. The host publishes this section alongside its other pages. Existing URLs under `/bricktimeline/` redirect to the same relative paths in the section. Keep its original counter ID, saved settings and data filenames so Collector Catalogue can report sections separately and together. The archived repository holds earlier commits. This section has no scheduled collector.

```sh
(cd merged/bricktimeline && node --test tests/*.test.mjs && python3 -m unittest discover -s tests && python3 scripts/build.py && python3 tests/browser_smoke.py)
python3 scripts/build.py
```
