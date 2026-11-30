# Changelog

Änderungen der Linksammlung aus Nutzersicht – neueste Version oben.
Technische Details stehen in den Commit-Nachrichten. Fehlende Versionsnummern
betrafen nur die Pflege des Repositorys, nicht die App.

## 4.0 — November 2026

- 4.0.1 — Den gerade offenen Tab in einen anderen zusammenführen funktioniert wieder (vorher erschien fälschlich „in einem anderen Fenster geändert“); wird ein Zusammenführen abgelehnt, zeigt und exportiert der Tab wieder seine eigenen Links (Ergebnis eines Security-Audits)
- 4.0.0 — Die neue Ansicht (Kopfzeile, Tabs als Seitenleiste, Suche in der Seite) ist jetzt Standard. Wer die Ansicht nie umgestellt hatte, startet automatisch in ihr und bekommt einmal einen Hinweis; die klassische Ansicht bleibt unter ⚙ → Klassische Ansicht erreichbar, eine schon getroffene Wahl bleibt erhalten. Nutzeranleitung beschreibt die neue Ansicht als Standard

## 3.10 — November 2026

- 3.10.6 — Neue Ansicht: Meldungen erscheinen unten rechts und verdecken nicht mehr ＋ und ⚙; der Willkommensdialog nennt den richtigen Ort des Menüs
- 3.10.5 — Link-Übersicht öffnet auch bei Tausenden fast gleicher Links zügig: die 🧩-Hinweise auf ähnliche Links werden ohne Mehraufwand je Zeile gezählt (Ergebnis eines Security-Audits)
- 3.10.4 — Backups bleiben immer einlesbar: Änderungen, die die Grenzen des JSON-Imports sprengen würden (über 2.000 Kategorien oder 50.000 Links je Tab, Titel über 500 Zeichen), werden mit Hinweis abgelehnt – auch bei Einzelimporten, Verschieben und Zusammenführen; Eingabefelder begrenzen die Länge schon beim Tippen (Ergebnis eines Security-Audits)
- 3.10.3 — Neue Ansicht: ＋ (Link, Kategorie, Tab) und ⚙ (Hauptmenü) oben in der Kopfzeile statt der runden Kugel unten rechts; unten Tastenkürzel und Nutzeranleitung statt Tipp-Box. In beiden Ansichten: Taste ? zeigt alle Tastenkürzel, das Menü hat einen Abschnitt Hilfe, „Auf Standard zurücksetzen …“ kündigt die Rückfrage an
- 3.10.2 — Neue Ansicht: Suche direkt in der Seite statt im Suchfenster – Strg+K springt ins Suchfeld, Treffer ersetzen beim Tippen die Kategorien, oben „Beste Treffer“, darunter je Tab eine Karte; ↑/↓ wählen, ←/→ springen zur Nachbarkarte, Enter öffnet, Esc leert. Die klassische Ansicht behält das Suchfenster
- 3.10.1 — Neue Ansicht: Links als ruhige Zeilen (Symbol, Titel, Beschreibung; bei breiten Kategorien mehrspaltig), Favoriten mit kleinem ★ statt goldenem Rahmen; neuer Menüeintrag 🎨 Look mit „Ausgewogen“ (Standard, Glas und Türkis wie gewohnt) und „Ruhig“ (flach und schlicht)
- 3.10.0 — Die kompakte Ansicht wird zur neuen Ansicht (Menü → Ansicht → „Neue Ansicht (Seitenleiste)“): Kopfzeile mit Titel, Suche und Beschreibungen-Knopf; angepinnte Links in einer Zeile, der Rest hinter „+N“; Tabs als Seitenleiste mit Linkanzahl (unter ca. 1000 px als Leiste); Kategorien weiter lückenlos in Spalten. Wer die kompakte Ansicht eingestellt hatte, landet automatisch in der neuen

## 3.9 — November 2026

- 3.9.3 — Suche: der beste Treffer ist sofort markiert, Enter öffnet ihn ohne Pfeiltaste; Treffer am Wortanfang im Titel rangieren höher, angepinnte Links leicht bevorzugt
- 3.9.2 — Tasten 1–9 wechseln zum Tab, 0 zu den Favoriten (in beiden Ansichten; der Tooltip am Tab nennt die Taste). Kompakte Ansicht: etwas größere Link-Schrift, das ✕ an Pins erscheint erst beim Darüberfahren, Tipps eingeklappt
- 3.9.1 — Kompakte Ansicht: Kategorien ohne Lücken in Spalten (Anzahl passt sich der Fensterbreite an, Reihenfolge bleibt zeilenweise), alle Links einer Kategorie ohne inneres Scrollen sichtbar, auf breiten Monitoren bis 2000 px Breite
- 3.9.0 — Neue kompakte Ansicht (Menü → Ansicht): Tabs ganz oben, angepinnte Links darunter, die Leiste bleibt beim Scrollen sichtbar; die klassische Ansicht bleibt Standard und ist jederzeit zurückholbar

## 3.8 — Oktober 2026

- 3.8.2 — Lesezeichen-Import lehnt zu große Sammlungen (über 2000 Kategorien oder 50.000 Links je Tab) verständlich ab, statt ein nicht wieder einlesbares Backup zu erzeugen; Tab-Auswahllisten gehärtet (Ergebnis eines Security-Audits)
- 3.8.1 — Link-Übersicht bleibt auch bei sehr großen oder ungewöhnlichen Sammlungen bedienbar: ähnliche Links werden im Hintergrund ermittelt (Ergebnis eines Security-Audits)
- 3.8.0 — Mittlere Maustaste (oder Strg+Klick) öffnet Links im Hintergrund-Tab, wie überall im Browser – auf Kacheln, Favoriten, angepinnten Links, Suchtreffern und in der Link-Übersicht

## 3.7 — Oktober 2026

- 3.7.6 — Schlankerer Willkommensdialog; beim normalen Start erscheint keine Meldung mehr
- 3.7.5 — Meldungen lassen sich per Klick sofort schließen; Nutzeranleitung auf aktuellem Stand
- 3.7.2 — Lesezeichen-Import überspringt überlange Adressen, damit jeder Export wieder importierbar bleibt
- 3.7.1 — Link-Übersicht filtert auch große Sammlungen flüssig; Emoji-Suche gehärtet
- 3.7.0 — Tastaturbedienung: Links, Kategorien und Menüs per Tastatur, Sortieren mit Alt+Pfeiltasten, Dialoge mit Fokusführung

## 3.6 — Oktober 2026

- 3.6.2 — Robustere Datenhaltung (Ergebnis eines Security-Audits):
  - Importe werden vor dem Übernehmen vollständig geprüft, fehlerhafte Dateien ändern nichts
  - Kein Datenverlust mehr bei vollem oder gesperrtem Browser-Speicher
  - Mehrere offene Fenster überschreiben sich nicht mehr gegenseitig
  - Duplikate nur noch bei exakt gleicher Adresse
  - Leere Kategorien bleiben sichtbar und nehmen Links per Drag & Drop auf
  - Favoriten und Pins treffen immer den richtigen Link, auch über Tabs hinweg
- 3.6.1 — Mehrfachauswahl in der Link-Übersicht: mehrere Links auf einmal favorisieren, verschieben oder löschen
- 3.6.0 — Neue Link-Übersicht: alle Links als alphabetische Tabelle mit Filtern und Erkennung ähnlicher Links

## 3.5 — Oktober 2026

- 3.5.1 — Geöffnete Webseiten haben keinen Zugriff mehr auf die Linksammlung; MIT-Lizenz ergänzt
- 3.5.0 — Länderflaggen im Emoji-Picker

## 3.4 — Oktober 2026

- 3.4.1 — Download-ZIP enthält nur noch die für die Nutzung nötigen Dateien
- 3.4.0 — Neue Tabs über `Config/tabs.js` statt Änderungen an der HTML-Datei; Umlaute in exportierten Dateinamen korrigiert

## 3.3 — Oktober 2026

- 3.3.2 — Kategorien mit Umlauten oder Sonderzeichen werden nicht mehr fälschlich als Duplikat abgelehnt
- 3.3.1 — Emoji-Picker passt sich der Bildschirmhöhe an
- 3.3.0 — Neu strukturierte Version mit Demo-Links statt persönlicher Daten und neuer Nutzeranleitung; erste Veröffentlichung auf GitHub

## Vor 3.3 — Juli 2025

Erste Versionen ohne Versionsnummern: Kategorien und Links, Favoriten,
Import/Export von Konfiguration und Kategorien, Standard-Konfiguration,
Emoji-Picker.
