# Convierte los SVG de keys.json en PNG para el render
import json, os
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f"{D}/icons", exist_ok=True)
with sync_playwright() as p:
    pg = p.chromium.launch().new_page(viewport={"width": 800, "height": 400})
    for i, k in enumerate(json.load(open(f"{D}/keys.json"))):
        pg.set_content(f'<body style="margin:0;background:transparent">{k["svg"]}')
        pg.locator("svg").first.screenshot(path=f"{D}/icons/{i}.png", omit_background=True)
