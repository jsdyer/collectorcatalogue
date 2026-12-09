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
        p.click("#submit")
        p.reload()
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
