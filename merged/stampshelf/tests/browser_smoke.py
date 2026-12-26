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
        p.click("#p1")
        assert "$0.90 left" in p.inner_text("#balance")
        p.click("#p2")
        p.click("#p16")
        p.click("#p6")
        p.click("#p20")
        p.click("#p9")
        assert "solved" in p.inner_text("#balance")
        p.click("#clear")
        p.fill("#filter", "Cuba")
        assert p.locator("#packets button").count() == 2
        p.fill("#filter", "")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        p.screenshot(path=shots / f"{width}.png")
    b.close()
server.shutdown()
