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
    for width in (350, 1240):
        p = b.new_page(viewport=dict(width=width, height=900))
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.route(
            "**/assets/*",
            lambda r: r.fulfill(body="", content_type="application/javascript"),
        )
        p.goto(base)
        p.goto(base + "?kind=Coin&item=Quarter")
        p.fill("[name=cost]", "1.25")
        import json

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
        p.set_input_files("#file", dl.value.path())
        p.click("#merge")
        p.wait_for_function(
            "document.querySelector('#transfer').textContent.includes('0 entries added')"
        )
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        p.screenshot(path=shots / f"{width}.png")
    b.close()
server.shutdown()
