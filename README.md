# Nordwärts

**Karte und Kompass in der Schweiz, mit dem Suunto MC-2.**

Nordwärts ist eine interaktive Lern-App für den Spiegelkompass Suunto MC-2. Sie verbindet ein nachgebautes Kompassmodell mit der echten Landeskarte von swisstopo und den Sensoren des iPhones. Jede Übung lässt sich am Bildschirm üben und danach mit dem echten Kompass und der eigenen Papierkarte im Gelände bestätigen.

**Live:** https://viv-analytics.github.io/kompass-mc2/

---

## Inhalt

- [Module](#module)
- [Installation auf dem iPhone](#installation-auf-dem-iphone)
- [Datenquellen und Lizenzen](#datenquellen-und-lizenzen)
- [Methoden und Formeln](#methoden-und-formeln)
- [Genauigkeit und Grenzen](#genauigkeit-und-grenzen)
- [Architektur](#architektur)
- [Entwicklung](#entwicklung)
- [Roadmap](#roadmap)

---

## Module

| # | Modul | Status | Inhalt |
|---|---|---|---|
| 1 | Aufbau | ✅ | 15 Teile des MC-2 (Nummern 1–11 wie in der Suunto-Anleitung, 12–15 weitere Merkmale), drehbarer Ring und drehbares Gerät, Mini-Aufgabe «Rot in Rot», Quiz, Feldübung |
| 1 | Live mit iPhone | ✅ | iPhone-Kompass, Vergleichstabelle MC-2 gegen iPhone, Hangneigung über den Lagesensor, Standort in LV95 |
| 2 | Orientierung auf der Karte | ✅ | Eigenes Kartenblatt wählen (LK25 oder LK50, nach Nummer, Name oder Standort), Karte einnorden, drei Nordrichtungen mit berechneter Abweichung von Gitternord, Live-Einnorden mit dem iPhone |
| 3 | Distanz messen | ✅ | Strecken entlang Wegen oder als Luftlinie, Weglänge in km und cm auf der Papierkarte, Höhenprofil, Gehzeit nach bfu-Faustregel und DIN 33466, Distanzen schätzen, Schrittmassstab mit GPS-Hilfe |
| 4 | Deklination | ✅ | Deklination nach WMM2025 für Kartenblatt oder Standort, Meridiankonvergenz, Wert für den MC-2 (magnetisch gegenüber Gitternord), Abbildung der drei Nordrichtungen, Fehler ohne Korrektur, Umrechnungsübung, Auswertung der Vergleichsmessungen MC-2 gegen iPhone |
| 5 | Navigieren | ✅ | Start und Ziel auf dem eigenen Blatt setzen, virtuellen MC-2 anlegen, Ring an den Gitterlinien ausrichten, Marschrichtung ablesen; im Gelände drehen bis Rot in Rot (auch live mit dem iPhone), Weg auf der Karte mit Aufschlüsselung der Fehler (Ring, Deklination); Zwischenziele, Auffanglinie, Vorhalten |
| 6 | Anpeilen | ✅ | Standort auf dem eigenen Blatt, verstecktes Ziel im schematischen Gelände, durch die Kimme zielen, Ring im Spiegelbild auf Rot in Rot (auch live mit dem iPhone), Peilung auf die Karte übertragen und Ziel aufdecken, mit Hinweis bei vergessener Deklination |
| 7 | Standort bestimmen | ✅ | Rückwärtseinschnitt: Übung mit drei Punkten und realistischen Ablesefehlern, Linien durch die Punkte, Fehlerdreieck, Standort tippen und auflösen; Modus «Eigene Peilungen im Gelände» mit LV95-Koordinaten des Schnittpunkts und GPS-Kontrolle |
| 8 | Signale mit dem Spiegel | ✅ | Spiegelsignal nach Suunto (V-Finger), Draufsicht-Simulation mit Reflexionsgesetz und Blinken; Trainer für das alpine Notsignal (6×/min) und die Antwort (3×/min) mit Zeitachse, Ton und Bildschirm als Lampe; Helikopterzeichen Y/N; Notrufnummern Schweiz (SAC-Notfallblatt) |
| 9 | Hangneigung | ✅ | Klinometer nach Suunto (Index 270°, Kompass auf der Seite), Ableseübung; Hangneigungsklassen ab 30° auf dem eigenen Blatt; steilste Stelle (über 20 m) und Mittel aus dem Höhenmodell zwischen zwei Punkten; Rechner für Höhenkurven (Äquidistanz 10/20 m); Vergleich mit dem iPhone; SLF-Zahlen zu 30/35/40° |

Das gewählte Kartenblatt gilt für alle Kartenmodule und wird lokal auf dem Gerät gespeichert. Die App setzt kein Blatt voraus.

## Installation auf dem iPhone

1. https://viv-analytics.github.io/kompass-mc2/ in **Safari** öffnen.
2. **Teilen › Zum Home-Bildschirm.** Die App läuft dann im Vollbild und teilweise offline.
3. In Modul 1 › **Live mit iPhone** auf **Sensoren aktivieren** tippen und **Bewegung und Ausrichtung** erlauben.
4. Für die Standortfunktionen:
   - Einstellungen › Datenschutz & Sicherheit › Ortungsdienste › **Safari-Websites** auf «Beim Verwenden der App» stellen.
   - In Safari bei dieser Seite unter **Website-Einstellungen › Standort** «Fragen» oder «Erlauben» wählen.

Sensoren und Standort funktionieren nur über HTTPS. In der claude.ai-Vorschau sind sie gesperrt.

### Kartenblatt und Offline-Nutzung

- Das Kartenblatt wählst du einmal oben über **Kartenblatt wählen** (Massstab, dann Nummer, Name oder Standort). Es gilt für alle Module mit Karte (2, 3, 5, 6, 7, 9) und bleibt im Browser gespeichert.
- Im selben Panel lädt **Blatt offline speichern** die Kacheln des Blatts in einen eigenen Speicher: Landeskarte bis Zoomstufe 15 (LK25) bzw. 14 (LK50), dazu Wanderwege und Hangneigung über 30°. Das sind rund 2000 Kacheln. Abbrechen, Aktualisieren (lädt nur Fehlendes) und Löschen sind möglich.
- Offline gehen nur Kartenanzeige und alle Rechnungen. Blattsuche, Routen entlang Wegen (BRouter) und Höhenprofile brauchen Netz.
- Besuchte Kacheln landen zusätzlich in einem Laufzeit-Cache, der auf 2500 Kacheln begrenzt ist (älteste fliegen zuerst raus).

## Datenquellen und Lizenzen

| Daten | Quelle | Nutzung in der App | Bedingungen |
|---|---|---|---|
| Landeskarten 1:25 000 / 1:50 000 | swisstopo WMTS (`ch.swisstopo.pixelkarte-farbe-pk25.noscale`, `…-pk50.noscale`) | Kartenhintergrund in den Modulen 2, 3, 5, 6, 7, 9 | Open Government Data, Quellenangabe «© swisstopo» |
| Blatteinteilung LK25 / LK50 | swisstopo API (`ch.swisstopo.pixelkarte-pk25.metadata`, `…-pk50.metadata`) | Kartenblatt suchen nach Nummer, Name, Standort | wie oben |
| Wanderwege | swisstopo WMTS (`ch.swisstopo.swisstlm3d-wanderwege`) | Overlay in Modul 3 | wie oben |
| Hangneigungsklassen ab 30° | swisstopo WMTS (`ch.swisstopo.hangneigung-ueber_30`) | Overlay in Modul 9 | wie oben |
| Höhenprofil | swisstopo Profil-Dienst (`/rest/services/profile.json`) | Auf-/Abstieg und Profil in Modul 3 | wie oben |
| Routen entlang Wegen | [BRouter](https://brouter.de), Profil `hiking-mountain` | Weglänge in Modul 3 | Wegdaten © OpenStreetMap-Mitwirkende (ODbL); öffentlicher Server, faire Nutzung |
| Deklination | World Magnetic Model WMM2025 (NOAA NCEI / BGS), gültig bis November 2029; berechnet mit [geomagnetism](https://github.com/naturalatlas/geomagnetism) (`lib/wmm2025.min.js`) | Modul 4 | WMM: gemeinfrei (US-Regierung); Bibliothek Apache-2.0, Lizenztext in `lib/GEOMAGNETISM-LICENSE.txt` |
| Kartenbibliothek | [Leaflet](https://leafletjs.com) 1.9.4, selbst ausgeliefert (`lib/`) | Kartendarstellung | BSD-2-Clause, Lizenztext in `lib/LEAFLET-LICENSE.txt` |
| Schrift | Barlow / Barlow Condensed, selbst ausgeliefert (`fonts/`) | Typografie | SIL Open Font License, Lizenztext in `fonts/OFL.txt` |

swisstopo-Daten sind seit dem 1. März 2021 als Open Government Data frei nutzbar ([swisstopo OGD](https://www.swisstopo.admin.ch/en/free-geodata-ogd)).

Die Kompassgrafik ist eine eigene, schematische Darstellung nach Gerätefoto und Suunto-Anleitung (Abschnitt «Compass Anatomy»). Sie ist nicht massstäblich und kein offizielles Suunto-Material.

**Quellenangaben in der App:** «© swisstopo» steht direkt in beiden Karten. In Modul 3 steht zusätzlich der Hinweis auf BRouter und «© OpenStreetMap-Mitwirkende (ODbL)» mit Link zur OSM-Copyright-Seite.

**Faire Nutzung:** swisstopo-Dienste sind kostenlos, unterliegen aber einer Fair-Use-Regel; Web-Anwendungen mit durchschnittlich 20'000 Nutzerinnen und Nutzern pro Tag gelten noch als faire Nutzung. Der öffentliche BRouter-Server (finanziert vom FOSSGIS e.V.) nennt keine eigenen Nutzungsbedingungen. Bei breiter Nutzung der App sollte das Routing auf eine eigene BRouter-Instanz umgestellt werden.

## Rechtliches und Datenschutz

- Nordwärts ist ein unabhängiges Lernprojekt und nicht mit Suunto verbunden. «Suunto» und «MC-2» werden nur zur Bezeichnung des Geräts verwendet.
- Kein Backend, keine Konten, kein Tracking. Einstellungen und Messungen bleiben im `localStorage` des Browsers.
- Sensordaten (Ausrichtung, Neigung) und die GPS-Position für Standort und Schrittmassstab werden nur auf dem Gerät verarbeitet.
- Der Browser ruft direkt auf: **swisstopo** (Kartenkacheln, Blattsuche, Höhenprofil; bei «Blatt an meinem Standort» mit Koordinaten), **BRouter / brouter.de** (Routenpunkte bei «Entlang Wegen») und **GitHub Pages** (Website). Diese Dienste sehen dabei die IP-Adresse.
- Schrift und Kartenbibliothek werden von der Website selbst ausgeliefert, es gibt keine Anfragen an Google Fonts oder CDNs.
- Die gleichen Hinweise stehen in der App unter «Hinweise, Quellen und Datenschutz».

## Methoden und Formeln

### Koordinaten WGS84 ↔ LV95
Näherungsformeln von swisstopo, Genauigkeit etwa 1 m. Kontrollpunkt: Die alte Sternwarte Bern (46.95108° N, 7.43864° E) ergibt E 2'600'000 / N 1'200'000.

### Gitternord und Meridiankonvergenz
Die senkrechten Gitterlinien der Landeskarte (LV95) zeigen nicht genau nach geografisch Nord. Die App berechnet die Abweichung für den aktuellen Kartenausschnitt numerisch: Sie rechnet einen Punkt 2 km gitter-nördlich zurück nach WGS84 und bestimmt dessen Richtung. Beispiel Winterthur: +0,93°, also östlich.

### Deklination
WMM2025 wird im Browser ausgewertet (Ort und heutiges Datum). Kontrolle gegen den NOAA-Rechner: Winterthur (47.50° N, 8.724° E) am 06.12.2026 ergibt 3.708°; NOAA gibt 3.70821° ± 0.36° an. Für die Landeskarte zählt die Abweichung gegenüber Gitternord: δ − γ (Winterthur ≈ 2.8° Ost).

### Hangneigung mit dem iPhone
Aus den Lagewinkeln des Geräts (β nach vorne/hinten, γ seitlich) ergibt sich die Neigung der Geräteebene zur Horizontalen:

```
Neigung = arccos( cos β · cos γ )
```

### Gehzeit
| Regel | Annahmen | Kombination |
|---|---|---|
| **bfu / Schweizer Wanderwege** (Hauptregel) | je 15 min pro km Distanz, pro 100 m Aufstieg, pro 200 m Abstieg | alle drei Anteile addiert |
| **DIN 33466** (Vergleich) | 4 km/h horizontal, 300 m/h Aufstieg, 500 m/h Abstieg | je für Auf- und Abstiegsabschnitte: längere Zeit + halbe kürzere Zeit |

Bei langen Routen mit viel Höhendifferenz ergibt die bfu-Regel mehr Zeit, weil sie alle Anteile addiert. Die Zeiten auf den gelben Wegweisern stammen aus einer eigenen Schweizer Formel; diese ist nicht eingebaut. Alle Zeiten verstehen sich ohne Pausen.

Quellen: [bfu-Broschüre Bergwandern](https://www.srf.ch/static/radio/modules/data/attachments/3.010_PB_Bergwandern_de.pdf), DIN 33466.

### Massstab
Karten-cm × Massstabszahl / 100 = Meter im Gelände. Bei 1:25 000 entspricht 1 cm 250 m, bei 1:50 000 entspricht 1 cm 500 m.

## Genauigkeit und Grenzen

- **iPhone-Kompass:** Safari liefert über `webkitCompassHeading` nach den verfügbaren Quellen die Richtung zu **magnetisch** Nord. Apple dokumentiert das nicht mehr aktuell. Die Vergleichstabelle in Modul 1 dient dazu, das im Feld zu prüfen. Das Magnetometer ist im Feld oft um 5–15° ungenau und wird durch Hüllen und Magnete gestört. Es ersetzt den MC-2 nicht.
- **Routen entlang Wegen:** Sie folgen dem OpenStreetMap-Wegnetz, nicht dem offiziellen Wanderwegnetz. Zur Kontrolle lassen sich die swisstopo-Wanderwege einblenden.
- **Höhenprofil:** Es folgt der berechneten Route bzw. der Luftlinie. Kleine Höhenschwankungen summieren sich zum Auf- und Abstieg.
- **Schrittmassstab mit GPS:** Die Ungenauigkeit von Start und Ziel addiert sich (meist ±10–20 m). Darum mindestens 200 m messen.
- **Deklination:** Das globale Modell (± 0.4°) kennt keine örtlichen Störungen durch Gestein oder Bauten.

## Architektur

```mermaid
flowchart LR
  subgraph App["index.html + js/ (Vanilla JS, ohne Build)"]
    M1["Modul 1<br>Aufbau + Live"]
    M2["Modul 2<br>Einnorden"]
    M3["Modul 3<br>Distanz"]
    M4["Modul 4<br>Deklination<br>(WMM2025 lokal)"]
    M5["Modul 5<br>Navigieren"]
    M6["Modul 6<br>Anpeilen"]
    M7["Modul 7<br>Standort"]
    M8["Modul 8<br>Signale"]
    M9["Modul 9<br>Hangneigung"]
    LS[("localStorage<br>Kartenblatt, Fortschritt,<br>Messungen")]
  end
  SW["sw.js<br>App-Cache, Kachel-Cache (2500),<br>Offline-Blätter"] --- App
  S["iPhone-Sensoren<br>Ausrichtung, Lage, GPS"] --> M1 & M2 & M3
  W["swisstopo WMTS<br>Karten, Wanderwege"] --> M2 & M3 & M5 & M6 & M7 & M9
  A["swisstopo API<br>Blatteinteilung, Profil"] --> M2 & M3
  B["BRouter<br>Routing (OSM)"] --> M3
  M1 & M2 & M3 & M4 & M5 & M6 & M7 & M8 & M9 --- LS
```

| Datei | Zweck |
|---|---|
| `index.html` | Markup aller Module |
| `css/app.css` | Gestaltung |
| `js/core.js` | Gemeinsame Helfer: Koordinaten LV95 ↔ WGS84, Meridiankonvergenz, Formatierung |
| `js/sheet.js` | Globale Blattwahl (swisstopo-API) und gemeinsamer Kartenaufbau (Landeskarte, km-Gitter, Zoom/Home-Knöpfe) |
| `js/offline.js` | Offline-Paket pro Kartenblatt |
| `js/sensors.js` | iPhone-Sensoren: Ausrichtung, Neigung, GPS |
| `js/m1-aufbau.js` … `js/m9-hangneigung.js` | Je ein Modul |
| `js/app.js` | Navigation, Routing, Service-Worker-Registrierung |
| `tests/` | Browser-Tests (pytest + Playwright, swisstopo und BRouter gemockt) |
| `.github/workflows/tests.yml` | Führt die Tests bei jedem Push aus |
| `lib/` | Leaflet 1.9.4 und WMM2025-Bibliothek, mit Lizenzen |
| `fonts/` | Barlow-Schriften mit Lizenz |
| `sw.js` | Service Worker: eigene Dateien zuerst aus dem Netz, offline aus dem Cache; Kacheln aus Offline-Blatt oder begrenztem Laufzeit-Cache |
| `manifest.webmanifest` | Web-App-Manifest für den Home-Bildschirm |
| `icon-*.png` | App-Symbole |

Es gibt keinen Build-Schritt und kein Backend. Alle externen Dienste werden direkt aus dem Browser aufgerufen.

## Entwicklung

```bash
git clone https://github.com/viv-analytics/kompass-mc2
cd kompass-mc2
python3 -m http.server 8000
# http://localhost:8000
```

Kartenfunktionen brauchen Internetzugang. iPhone-Sensoren lassen sich nur über HTTPS testen, also auf GitHub Pages.

Die Skripte werden als klassische `<script>`-Dateien in fester Reihenfolge geladen (core, sheet, offline, sensors, m1…m9, app) und teilen sich den globalen Gültigkeitsbereich. Leaflet heisst intern `LF`.

**Tests:**

```bash
pip install pytest playwright && python -m playwright install chromium
cd tests && pytest -q
```

Geprüft wird jedes Modul bei 1280 px und 390 px Breite: keine JavaScript-Fehler, nichts ragt über den Rand, Kernrechnungen (Gehzeit, Deklination, Marschrichtung, Kreuzpeilung, Klinometer, LV95) stimmen.

**Deployment:** Jeder Push auf `main` wird über GitHub Pages veröffentlicht. Bei Änderungen die Cache-Version `V` in `sw.js` erhöhen, damit installierte Apps die neue Version laden.

## Roadmap

- Native iOS-App (SwiftUI, CoreLocation) mit magnetischer und geografischer Richtung, Offline-Karten

## Lizenz

| Bestandteil | Lizenz |
|---|---|
| Code | [MIT](LICENSE), © 2026 Vivian Steiger (viv-analytics) |
| Lerninhalte (Texte, Übungen, Quiz, Kompassgrafik) | [CC BY 4.0](LICENSE-CONTENT.md), © 2026 Vivian Steiger (viv-analytics) |
| Daten, Bibliotheken, Schrift, Marken | eigene Bedingungen der Anbieter, siehe [Datenquellen und Lizenzen](#datenquellen-und-lizenzen) und [LICENSE-CONTENT.md](LICENSE-CONTENT.md) |
