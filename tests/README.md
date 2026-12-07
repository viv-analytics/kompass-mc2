# Tests

Browser-Tests mit Playwright für alle Module, auf Desktop- (1280 px) und Handybreite (390 px).
swisstopo-API, BRouter und Kartenkacheln werden nachgestellt; es braucht kein Internet.

```bash
pip install pytest playwright
python -m playwright install chromium
pytest -q tests
```

Geprüft wird unter anderem: keine Skriptfehler, kein waagrechter Überlauf, Blattwahl, Route und Gehzeit,
Deklination für Winterthur, Navigieren mit und ohne Korrektur, Anpeilen, Rückwärtseinschnitt, Notsignal, Hangneigung.
Bei jedem Push auf `main` laufen die Tests automatisch (`.github/workflows/tests.yml`).
