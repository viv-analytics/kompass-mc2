"""Browser-Tests für Nordwärts.

Läuft ohne Internet: swisstopo-API, BRouter und Kartenkacheln werden nachgestellt.
Start:  pip install pytest playwright && python -m playwright install chromium && pytest -q tests
"""
import functools
import http.server
import json
import math
import os
import re
import socketserver
import threading

import pytest
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODULES = ["aufbau", "karte", "distanz", "deklination", "navigieren", "anpeilen", "standort", "signale", "hangneigung"]
SHEET = {"results": [
    {"bbox": [2690000, 1254000, 2707500, 1266000], "attributes": {"tileid": "1072", "lk_name": "Winterthur", "year": 2019}},
    {"bbox": [2690000, 1254000, 2707500, 1266000], "attributes": {"tileid": "1072", "lk_name": "Winterthur", "year": 2007}},
]}
PROFILE = [{"dist": i * 20, "alts": {"COMB": 450 + 30 * math.sin(i / 6) + i * 0.5}, "easting": 0, "northing": 0} for i in range(60)]
WIDTHS = [1280, 390]


# ---------- Infrastruktur ----------
@pytest.fixture(scope="session")
def base_url():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    handler.log_message = lambda *a, **k: None
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        yield b
        b.close()


def _json(route, body):
    route.fulfill(status=200, content_type="application/json",
                  headers={"access-control-allow-origin": "*"}, body=json.dumps(body))


def _brouter(route):
    q = re.search(r"lonlats=([^&]+)", route.request.url).group(1).replace("%7C", "|").split("|")
    (a, b), (c, d) = [tuple(map(float, x.split(","))) for x in q]
    co = [[a, b, 450], [a + (c - a) * .3, b, 455], [a + (c - a) * .3, d, 470], [c, d, 480]]
    _json(route, {"type": "FeatureCollection", "features": [{"type": "Feature", "geometry": {"type": "LineString", "coordinates": co}}]})


@pytest.fixture(params=WIDTHS, ids=lambda w: f"{w}px")
def page(request, browser, base_url):
    ctx = browser.new_context(viewport={"width": request.param, "height": 900})
    pg = ctx.new_page()
    pg.errors = []
    pg.on("pageerror", lambda e: pg.errors.append(str(e)))
    pg.route("https://api3.geo.admin.ch/**", lambda r: _json(r, PROFILE if "profile" in r.request.url else SHEET))
    pg.route("https://brouter.de/**", _brouter)
    pg.route("https://wmts.geo.admin.ch/**", lambda r: r.abort())
    pg.base = base_url
    yield pg
    ctx.close()


def go(pg, mod):
    pg.goto(f"{pg.base}/index.html#{mod}")
    pg.wait_for_timeout(400)


def choose_sheet(pg):
    """Kartenblatt 1072 (LK25) wählen – über die globale Blattwahl."""
    go(pg, "aufbau")
    if pg.locator("#sheetBtn").count():
        pg.click("#sheetBtn")
    else:
        go(pg, "karte")
    pg.check('input[name=sc][value="25"]')
    pg.fill("#shQ", "1072")
    pg.click("#shForm button[type=submit]")
    pg.wait_for_timeout(500)


def set_range(pg, sel, val):
    pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');e.value='{val}';e.dispatchEvent(new Event('input'))}})()")


def overflow(pg):
    return pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")


# ---------- Tests ----------
def test_alle_module_ohne_fehler_und_ohne_ueberlauf(page):
    choose_sheet(page)
    for m in MODULES:
        page.evaluate(f"location.hash='{m}'")
        page.wait_for_timeout(350)
        assert overflow(page) <= 0, f"waagrechter Überlauf in {m}"
        assert page.locator(f"main:not([hidden])").count() == 1
    assert page.errors == []


def test_kartenblatt_suche(page):
    choose_sheet(page)
    assert "1072" in page.inner_text("#sheetBtn")
    assert page.locator("#sheetPanel").is_hidden(), "Panel schliesst nach Wahl"
    page.reload()
    page.wait_for_timeout(400)
    assert "1072" in page.inner_text("#sheetBtn"), "Blattwahl wird gespeichert"
    for k in ["distanz", "navigieren", "anpeilen", "standort", "hangneigung"]:
        go(page, k)
        assert page.locator(f"#m{ {'distanz':3,'navigieren':5,'anpeilen':6,'standort':7,'hangneigung':9}[k]} .mapEmpty").is_hidden()
    # Overlay-Knopf öffnet das Panel
    page.evaluate("localStorage.clear()")
    page.reload()
    go(page, "distanz")
    page.click("#mapEmpty3 [data-open-sheet]")
    assert page.locator("#sheetPanel").is_visible()
    page.keyboard.press("Escape")
    assert page.locator("#sheetPanel").is_hidden()


def test_modul1_quiz_und_teile(page):
    go(page, "aufbau")
    page.click("[data-sel=nadel]")
    assert "Magnetnadel" in page.inner_text("#info")
    page.click("#tQz")
    page.click("#qGo")
    assert "Tippe auf" in page.inner_text("#qPrompt")
    assert page.errors == []


def test_modul3_route_und_gehzeit(page):
    choose_sheet(page)
    go(page, "distanz")
    box = page.locator("#map3")
    box.scroll_into_view_if_needed()
    bb = box.bounding_box()
    for dx, dy in [(.3, .3), (.7, .7)]:
        page.mouse.click(bb["x"] + bb["width"] * dx, bb["y"] + bb["height"] * dy)
        page.wait_for_timeout(300)
    page.wait_for_timeout(500)
    assert "Weg" in page.inner_text("#d3Seg")
    page.click("#d3Prof")
    page.wait_for_timeout(600)
    out = page.inner_text("#d3Out")
    assert "Gehzeit Faustregel bfu" in out and "DIN 33466" in out
    page.click("#d3Clr")
    assert "Noch keine Punkte" in page.inner_text("#d3Seg")
    assert page.errors == []


def test_modul4_deklination_winterthur(page):
    choose_sheet(page)
    go(page, "deklination")
    t = page.inner_text("#d4Tab")
    dec = float(re.search(r"Deklination δ.*?([\d.]+)° Ost", t, re.S).group(1))
    assert 3.2 < dec < 4.3, dec
    assert "MC-2 einstellen" in t
    assert page.errors == []


def test_modul5_navigieren_mit_und_ohne_korrektur(page):
    choose_sheet(page)
    go(page, "navigieren")
    box = page.locator("#map5")
    box.scroll_into_view_if_needed()
    bb = box.bounding_box()
    page.mouse.click(bb["x"] + bb["width"] * .3, bb["y"] + bb["height"] * .7)
    page.mouse.click(bb["x"] + bb["width"] * .7, bb["y"] + bb["height"] * .3)
    for bz in range(0, 360, 2):
        set_range(page, "#n5B", bz)
        if "parallel zum Gitter" in page.inner_text("#n5St2"):
            break
    for h in range(360):
        set_range(page, "#n5H", h)
        if "Rot in Rot" in page.inner_text("#n5St4"):
            break
    assert "genau aufs Ziel" in page.inner_text("#n5St4")
    page.evaluate("(()=>{const r=document.querySelector('input[name=n5d][value=zero]');r.checked=true;r.dispatchEvent(new Event('change'))})()")
    for h in range(360):
        set_range(page, "#n5H", h)
        if "Rot in Rot" in page.inner_text("#n5St4"):
            break
    assert "rechts vom Ziel" in page.inner_text("#n5St4")
    assert page.errors == []


def test_modul6_anpeilen(page):
    choose_sheet(page)
    go(page, "anpeilen")
    box = page.locator("#map6")
    box.scroll_into_view_if_needed()
    bb = box.bounding_box()
    page.mouse.click(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)
    for i in range(720):
        set_range(page, "#p6H", i / 2)
        t = page.inner_text("#p6St")
        if "Ziel in der Kimme" in t or "Peilung steht" in t:
            break
    for bz in range(360):
        set_range(page, "#p6B", bz)
        if "Peilung steht" in page.inner_text("#p6St"):
            break
    page.fill("#p6In", str(bz))
    page.click("#p6Draw")
    page.click("#p6Show")
    assert "Kirchturm" in page.inner_text("#p6Fb")
    assert page.errors == []


def test_modul7_rueckwaertseinschnitt(page):
    choose_sheet(page)
    go(page, "standort")
    page.click("#r7New")
    txt = page.inner_text("#r7List")
    reads = [int(x) for x in re.findall(r"abgelesen: (\d+)°", txt)]
    assert len(reads) == 3
    for i, r in enumerate(reads):
        page.fill(f'[data-r7="{i}"]', str(r))
        page.click(f'[data-r7b="{i}"]')
    page.click("#r7Reveal")
    m = re.search(r"Schnittpunkt der Linien: (\d+) m", page.inner_text("#r7Out"))
    assert m and int(m.group(1)) < 250
    assert page.errors == []


def test_modul8_notsignal(page):
    go(page, "signale")
    page.click("#s8Sos")
    page.wait_for_timeout(600)
    assert "von 6" in page.inner_text("#s8T")
    page.evaluate("location.hash='aufbau'")
    page.wait_for_timeout(300)
    assert page.evaluate("document.getElementById('s8Stop').disabled"), "Trainer stoppt beim Modulwechsel"
    assert page.errors == []


def test_modul9_hoehenkurven_rechner(page):
    go(page, "hangneigung")
    page.fill("#h9N", "5")
    page.fill("#h9mm", "3.5")
    t = page.inner_text("#h9K")
    assert "30°" in t and "30–35°" in t
    assert page.errors == []


def test_lv95_umrechnung_bern(page):
    go(page, "aufbau")
    if not page.evaluate("typeof lv95==='function'"):
        pytest.skip("lv95 nicht global verfügbar")
    e, n = page.evaluate("lv95(46.95108,7.43864)")
    assert abs(e - 2600000) < 2 and abs(n - 1200000) < 2


def test_offline_paket_ui(page):
    choose_sheet(page)
    page.click("#sheetBtn")
    page.wait_for_selector("#offGo")
    n = page.evaluate("offTiles(SH.sel).length")
    assert 300 < n < 3000, n
    urls = page.evaluate("offTiles(SH.sel)")
    assert len(set(urls)) == len(urls)
    assert any("pk25.noscale" in u and "/15/" in u for u in urls)
    assert str(n) in page.inner_text("#shOff")
    page.click("#offGo")   # ohne Service Worker (http) -> klare Meldung, kein Fehler
    page.wait_for_timeout(200)
    assert "Service Worker" in page.inner_text("#shOff")
    assert page.errors == []
