"""Génère les icônes de l'appli à partir du personnage (js/figure.js), rendu dans Chrome.

Usage : pip install playwright   puis   python tools/make_icons.py   (Google Chrome installé)
"""
import functools
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = """<!doctype html><meta charset="utf-8"><style>body{margin:0;width:512px;height:512px;overflow:hidden;background:#0f7a57}
.r{position:absolute;inset:0;background:repeating-conic-gradient(from 3deg at 50% 60%,#2a8f6c 0 9deg,#0f7a57 9deg 20deg)}svg{position:absolute;left:0;top:0;width:512px;height:512px}</style>
<div class="r"></div><svg id="s"></svg><script type="module">
import { prepare, dessiner } from '/js/figure.js';
const p = prepare({ v: 'face', sansSol: true, b: { bp: [-62, 52], bl: [-118, 128] } });
window.rendre = (marge) => { const t = 104 + marge, s = document.getElementById('s'); s.setAttribute('viewBox', `${160 - t / 2} ${9 - marge * 0.45} ${t} ${t}`); s.innerHTML = dessiner(p, 1, { ceinture: '#ffd23f' }); };
window.pret = true;
</script>"""


class Serveur(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def log_message(self, *a):
        pass

    def do_GET(self):
        if self.path == "/icone":
            corps = PAGE.encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(corps)))
            self.end_headers()
            self.wfile.write(corps)
        else:
            super().do_GET()


httpd = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Serveur, directory=str(ROOT)))
threading.Thread(target=httpd.serve_forever, daemon=True).start()
(ROOT / "icons").mkdir(exist_ok=True)
with sync_playwright() as p:
    nav = p.chromium.launch(channel="chrome", headless=True)
    for taille, nom, marge in [(180, "icon-180", 0), (192, "icon-192", 0), (512, "icon-512", 0), (512, "icon-maskable-512", 34)]:
        page = nav.new_page(viewport={"width": 512, "height": 512}, device_scale_factor=taille / 512)
        page.goto(f"http://127.0.0.1:{httpd.server_port}/icone")
        page.wait_for_function("window.pret")
        page.evaluate(f"rendre({marge})")
        page.screenshot(path=str(ROOT / "icons" / f"{nom}.png"))
        page.close()
    nav.close()
print("Icônes écrites dans", ROOT / "icons")
