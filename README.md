# Vokabeltrainer Englisch (Access Baden-Württemberg 1)

Web-App ohne Server und ohne Build-Schritt: vier Dateien, die GitHub Pages direkt ausliefert.

| Datei | Inhalt |
|---|---|
| `index.html` | die komplette App (HTML, CSS, JavaScript) |
| `words.js` | alle Vokabeln (`BOOK`) und die Kapitel-Zuordnung (`SECTS`, `SECT_STARTS`) |
| `games.js` | vier Minispiele (Belohnung nach Problemwörter-Runden) |
| `audio.json` | Aufnahmen als MP3 (Base64), Schlüssel = englischer Text aus `words.js` |
| `tools/gen_audio.py` | erzeugt Aufnahmen für neue Vokabeln (Piper, Stimme „Jenny“) |

## Lokal testen
Nicht per Doppelklick öffnen (`file://`), sonst lädt `audio.json` nicht.
In VS Code die Erweiterung **Live Server** nutzen (Rechtsklick auf `index.html` → „Open with Live Server“)
oder im Ordner: `python -m http.server 8000` → http://localhost:8000

## Veröffentlichen
`git add . && git commit -m "…" && git push` – GitHub Pages ist nach 1–2 Minuten aktuell.
Auf dem iPhone die App danach einmal ganz schließen und neu öffnen.

## Wichtig, damit kein Lernstand verloren geht
- Der Lernstand liegt im `localStorage` des iPhones unter Schlüsseln mit `vok1:`. Diese Schlüssel nicht umbenennen.
- Die ID eines Wortes ist `<Seiten-ID>|<englischer Text>`, z. B. `aw225|pencil`.
  Wer den englischen Text oder die `id` einer Seite in `words.js` ändert, setzt den Lernstand dieses Wortes zurück.
  Tippfehler im Deutschen dürfen jederzeit korrigiert werden.
- Die Seiten-Adresse (Domain) nicht wechseln – ein anderer Ort hat einen eigenen, leeren Speicher.
  Vorher in der App unter „Stimme und Sicherung“ den Sicherungscode kopieren.

## Neue Unit hinzufügen
1. In `words.js` einen neuen Block in `BOOK` anlegen (eine Vokabelseite des Buchs = ein Block mit eindeutiger `id`):
   `["englisch", "deutsch", "akzeptierte deutsche Antworten mit | (optional)", "akzeptierte englische Antworten (optional)"]`
2. Kapitel ergänzen: in `SECTS` die Abschnitte (Schülerbuch-Seite, Part …), in `SECT_STARTS` das erste Wort jedes Abschnitts.
3. `python tools/gen_audio.py` – erzeugt nur die fehlenden Aufnahmen.
4. Testen, committen, pushen.

## Hinweise
- Die Funktionen `claude.use('tts'|'dictation')` greifen nur, wenn die App in Claude läuft; auf GitHub Pages werden sie einfach übersprungen.
- Wörter ohne Aufnahme spricht die Gerätestimme.
