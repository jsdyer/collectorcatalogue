from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import threading, os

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
    for width in (320, 390, 1240):
        p = b.new_page(
            viewport=dict(width=width, height=900),
            reduced_motion="reduce" if width < 500 else "no-preference",
            extra_http_headers={"DNT": "1"},
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.route(
            "**/assets/*",
            lambda r: r.fulfill(body="", content_type="application/javascript"),
        )
        lookups = []
        p.route("**/api/mintmarks/search", lambda r: (lookups.append(r.request.url), r.abort()))
        p.goto(base)
        assert p.input_value("#mint-year") == "1997"
        with p.expect_download() as download:
            p.click("#mintages")
        assert download.value.suggested_filename == "mintages.csv"
        assert download.value.path().read_bytes() == (root / "web/mintages.csv").read_bytes()
        assert p.input_value("#mint-kind") == "200"
        assert p.locator("#dots > div").count() == 100
        assert "2.66%" in p.inner_text("#tray-summary")
        assert p.locator("#dots div span.spotlight:last-child").count() == 3
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.get_by_role("button", name="$75.19").press("Enter")
        assert p.url == base + "?tray=1997&coin=200&view=answer"
        assert "Right!" in p.inner_text("#verdict")
        assert "75.19%" == p.inner_text("#value-figure")
        assert p.locator("#dots div span.spotlight:last-child").count() == 75
        p.click("#count")
        assert p.url.endswith("&view=count")
        p.reload()
        assert p.locator("#count").get_attribute("aria-pressed") == "true"
        p.click("#value")
        assert p.locator("#value").get_attribute("aria-pressed") == "true"
        p.click("#math")
        assert p.is_visible("#figures")
        assert p.locator("#figures a").count() == 6
        assert p.inner_text("#total-count") == "637,290,000"
        assert p.inner_text("#total-value") == "$45,062,980"
        assert p.locator("#figures .picked a").get_attribute("href").endswith("/2-dollars")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.click("#next-tray")
        assert p.input_value("#mint-kind") == "1"
        p.click("#show-tray")
        assert "$12.20" in p.inner_text("#verdict")
        p.click("#retry")
        p.select_option("#mint-year", "2021")
        p.select_option("#mint-kind", "10")
        p.click("#choices button:last-child")
        assert "You picked" in p.inner_text("#verdict") and "$39.98" in p.inner_text("#verdict")
        assert "—" in p.locator("#figures tr").first.text_content()
        p.goto(base + "?tray=1997&coin=200&view=answer")
        assert "$75.19" in p.inner_text("#verdict")
        p.locator("#board").screenshot(path=shots / f"tray-{width}.png", animations="disabled")
        p.click("#math")
        p.click("#open-year")
        p.wait_for_url(base + "?coin=200&year=1997&view=year", wait_until="load")
        assert p.is_hidden("#game") and p.input_value("#year") == "1997"
        assert "16,942,000" in p.inner_text("#number")
        p.goto(base + "?coin=25&year=1991&vs=1992")
        assert "152,541,000" in p.inner_text("#comparison")
        assert not lookups
        p.unroute("**/api/mintmarks/search")
        p.goto(base)
        assert "459,000" in p.inner_text("#number")
        p.click("#answers button:nth-child(2)")
        assert "Right" in p.inner_text("#result")
        p.click("#switch")
        p.select_option("#year", "2020")
        assert p.locator("#bars button:disabled").count() == 1
        p.select_option("#kind", "200")
        p.select_option("#year", "1996")
        assert "375,483,000" in p.inner_text("#number")
        assert p.input_value("#q") == "Canada 2 dollars 1996"
        p.select_option("#kind", "25")
        p.select_option("#year", "2020")
        p.reload()
        assert p.input_value("#year") == "2020"
        p.route(
            "**/api/mintmarks/search",
            lambda r: r.fulfill(
                content_type="text/html",
                headers={"Access-Control-Allow-Origin": "*"},
                body='<a data-n="123">N#123 · Test</a>',
            ),
        )
        p.click("#lookup button")
        p.wait_for_selector("#results a")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        p.screenshot(path=shots / f"{width}.png")
    b.close()
server.shutdown()
