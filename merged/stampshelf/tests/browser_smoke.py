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
    for width in (320, 780, 1240):
        p = b.new_page(viewport=dict(width=width, height=900))
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.route(
            "**/assets/*",
            lambda r: r.fulfill(body="", content_type="application/javascript"),
        )
        p.goto(base)
        p.locator("#low").press("Enter")
        assert "129 listed" in p.inner_text("#verdict")
        assert p.url.endswith("#post=100&view=answer")
        p.reload()
        p.wait_for_selector("#opened")
        assert "97¢ wins" in p.inner_text("#ask")
        assert p.eval_on_selector_all(".ruler i","bars => bars[0].offsetWidth > bars[1].offsetWidth && bars[1].offsetWidth > 0")
        p.click("#receipts")
        p.locator("#sides button").first.click()
        assert "550" in p.inner_text("#total")
        assert "165 for $1.85" in p.inner_text("#then")
        p.click("#undo")
        assert "0 packets" in p.inner_text("#total")
        p.select_option("#deal", "44")
        p.click("#pick-tie")
        assert "Right!" in p.inner_text("#ask")
        p.click("#try")
        assert p.input_value("#budget") == "0.44"
        p.click("#dime")
        assert p.is_disabled("#solve")
        p.fill("#budget","0.50")
        p.click("#solve")
        assert "280" in p.inner_text("#total")
        p.click("#undo")
        p.click("#dollar")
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
