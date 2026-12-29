from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import threading, os, json

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root / "dist")
)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
shots = root / "browser-checks"
shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in (350, 1240):
        p = b.new_page(viewport=dict(width=width, height=900))
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.route(
            "**/assets/*",
            lambda r: r.fulfill(body="", content_type="application/javascript"),
        )
        p.goto(base)
        assert p.inner_text("#summary") == "0 items · 0 entries"
        p.locator('#tray [value="Coin"]').press("Enter")
        assert p.input_value("[name=kind]") == "Coin"
        assert p.locator("[name=item]").evaluate("n => n === document.activeElement")
        p.fill("[name=item]", "1967 penny")
        p.fill("[name=qty]", "3")
        p.click("#submit")
        p.reload()
        assert p.inner_text("#summary") == "3 items · 1 entry"
        assert p.inner_text("#totals") == "1 entry without a price"
        with p.expect_download() as unpriced:
            p.click("#backup")
        penny = json.loads(unpriced.value.path().read_text())["entries"]
        assert len(penny) == 1 and penny[0]["qty"] == "3" and penny[0]["cost"] == ""
        p.evaluate("localStorage.removeItem('coolcode.collectorcatalogue.v1')")
        p.goto(base + "?kind=Coin&item=Quarter")
        p.fill("[name=cost]", "1.25")

        requests = []

        def search(route):
            requests.append(route.request.post_data_json)
            route.fulfill(
                status=200 if len(requests) == 1 else 429,
                headers={
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Allow-Headers": "Content-Type",
                },
                body='<a data-ticket="temporary" data-n="351" href="https://example.org/">Temporary title</a><a data-n="bad">bad</a>',
            )

        p.route("**/api/mintmarks/search", search)
        p.fill("[name=note]", "Private shelf")
        p.click("#coin-search summary")
        p.fill("#lookup input", "Canada 25 cents 1991")
        assert not requests
        p.click("#lookup button")
        p.route("**/api/mintmarks/detail", lambda route:route.fulfill(headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type"},body='<p>Numista</p><p>Temporary weight</p><span data-photo="https://en.numista.com/test.jpg" data-credit="Artist" data-license="https://creativecommons.org/licenses/by/4.0/" data-label="CC BY" data-side="Front"></span>'))
        p.route("**/test.jpg",lambda route:route.fulfill(body='<svg xmlns="http://www.w3.org/2000/svg"/>',content_type="image/svg+xml"))
        p.get_by_text("Specifications & available photos").click()
        p.wait_for_selector("#matches figure")
        assert "Artist" in p.inner_text("#matches")
        p.click("#matches button")
        assert requests == [dict(q="Canada 25 cents 1991")]
        assert p.input_value("[name=link]") == "https://en.numista.com/351"
        p.click("#submit")
        p.reload()
        assert "Numista N#351" in p.inner_text("#list")
        assert "Temporary weight" not in p.evaluate("JSON.stringify(localStorage)")
        assert "Temporary title" not in p.evaluate("JSON.stringify(localStorage)")
        p.click("#coin-search summary")
        p.fill("#lookup input", "Canada")
        p.click("#lookup button")
        p.wait_for_function(
            "document.querySelector('#notice').textContent.includes('limit')"
        )
        assert not p.locator("#matches li").count()
        assert "CAD 1.25" in p.inner_text("#totals")
        p.click("#list button:first-of-type")
        p.fill("[name=item]", "Quarter <sample>")
        p.click("#submit")
        assert "Quarter <sample>" in p.inner_text("#list")
        with p.expect_download() as dl:
            p.click("#backup")
        quarter = json.loads(dl.value.path().read_text())["entries"]
        assert len(quarter) == 1 and quarter[0]["cost"] == "1.25"
        assert quarter[0]["currency"] == "CAD" and quarter[0]["qty"] == "1"
        assert p.inner_text("#summary") == "1 item · 1 entry"
        p.set_input_files("#file", unpriced.value.path())
        p.click("#merge")
        p.wait_for_function("document.querySelector('#transfer').textContent.includes('1 entry added')")
        assert p.inner_text("#summary") == "4 items · 2 entries"
        p.select_option("#order", "quantity")
        assert p.locator("#list h3").first.inner_text() == "1967 penny"
        p.select_option("#shelf-type", "coin")
        p.check("#unpriced")
        assert p.inner_text("#selection") == "Showing 3 items · 1 entry · 1 entry without a price"
        p.fill("#find", "quarter")
        assert p.is_visible("#empty")
        p.uncheck("#unpriced")
        assert "CAD 1.25" in p.inner_text("#selection")
        p.click("#clear-view")
        assert p.locator("#list h3").count() == 2
        assert p.input_value("#order") == "catalogue" and not p.input_value("#shelf-type")
        assert p.locator("#find").evaluate("n => n === document.activeElement")
        assert p.inner_text("#totals") == "CAD 1.25 · 1 entry without a price"
        p.set_input_files("#file", dl.value.path())
        p.click("#merge")
        p.wait_for_function(
            "document.querySelector('#transfer').textContent.includes('0 entries added')"
        )
        with p.expect_download() as combined:
            p.click("#backup")
        saved = json.loads(combined.value.path().read_text())["entries"]
        assert len(saved) == 2 and sum(int(r["qty"]) for r in saved) == 4
        assert sorted(r["cost"] for r in saved) == ["", "1.25"]
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        p.screenshot(path=shots / f"{width}.png")
        inventory = p.evaluate("JSON.stringify(localStorage)")
        p.locator("#brick-compare").press("Enter")
        p.wait_for_selector("#inspect")
        assert p.url == base + "bricktimeline/"
        assert p.locator("body").get_attribute("data-tool-id") == "bricktimeline"
        assert p.locator("#parent-tool").get_attribute("href") == "/collectorcatalogue/"
        assert p.inner_text("#difference") == "+1,944 pieces"
        p.click("#inspect")
        assert p.locator("#rows tr").count() == 2
        assert p.locator("#record-set").get_attribute("href") == "/collectorcatalogue/?kind=Building+set"
        assert p.evaluate("JSON.stringify(localStorage)") == inventory
        p.goto(base)
        p.locator("#coin-challenge").press("Enter")
        p.wait_for_selector("#choices button")
        assert p.url == base + "mintmarks/?tray=1997&coin=200&view=play"
        assert p.locator("body").get_attribute("data-tool-id") == "mintmarks"
        assert p.locator("#parent-tool").get_attribute("href") == "/collectorcatalogue/"
        p.get_by_role("button", name="$75.19").press("Enter")
        assert "Right!" in p.inner_text("#verdict")
        assert p.evaluate("JSON.stringify(localStorage)") == inventory
        p.goto(base)
        p.click("#coin-search summary")
        p.click("#coin-compare")
        p.wait_for_selector("#comparison")
        assert "152,541,000" in p.inner_text("#comparison")
        p.goto(base)
        p.click("#stamp-challenge")
        p.wait_for_selector("#packets button")
        assert p.url == base + "stampshelf/"
        assert p.locator("body").get_attribute("data-tool-id") == "stampshelf"
        assert p.locator("#packets button").count() == 22
        for month in ("January", "March"):
            scan = p.locator(f'a[href*="rpsc.org"][href*="{month}"]')
            assert scan.get_attribute('href').endswith('#page=2')
        for number in (1, 2, 16, 6, 20, 9):
            p.click("#p" + str(number))
        assert "solved" in p.inner_text("#balance")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert p.evaluate("JSON.stringify(localStorage)") == inventory
        p.click("#record-stamp")
        p.wait_for_function("document.querySelector('[name=kind]')?.value === 'Stamp'")
        assert not p.input_value("[name=item]") and not p.input_value("[name=cost]")
        assert p.evaluate("JSON.stringify(localStorage)") == inventory
        assert p.inner_text("#summary") == "4 items · 2 entries"
        p.fill("[name=item]", "Unsaved draft")
        with p.context.expect_page(timeout=5000) as game:
            p.click("#stamp-challenge")
        assert game.value.url == base + "stampshelf/"
        game.value.close()
        with p.context.expect_page(timeout=5000) as tray:
            p.click("#coin-challenge")
        assert tray.value.url.startswith(base + "mintmarks/?tray=1997")
        tray.value.close()
        with p.context.expect_page(timeout=5000) as blocks:
            p.click("#brick-compare")
        assert blocks.value.url == base + "bricktimeline/"
        blocks.value.close()
        assert p.input_value("[name=item]") == "Unsaved draft"
        assert not errors, errors
    b.close()
server.shutdown()
