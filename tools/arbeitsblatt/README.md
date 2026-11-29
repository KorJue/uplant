# Arbeitsblätter zur Lernkontrolle

Zu einer Lernseite gehört hier ein **Arbeitsblatt** (DIN A4 hoch, genau eine Seite) und ein
**Lösungsblatt mit Auswertung**. Das Arbeitsblatt prüft, ob die Inhalte und Methoden der Seite bearbeitet
und verstanden wurden; angeboten wird es nur in den Hinweisen für Lehrkräfte der Seite (unter
„Diagnose und Rückmeldung“). Wie die Formelsammlungen wird es nicht gezeichnet, sondern gerechnet und
gesetzt — keine Figur und keine Lösung darf etwas anderes behaupten als die Rechnung.

| Präfix | Blätter | Ziel |
| --- | --- | --- |
| `tm` | die fünf Termseiten der Klasse 8 (`tm-arbeitsblaetter.py`) | `mathematik/klasse-8/terme/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |

## Der Weg zum PDF

```bash
cd tools/arbeitsblatt
python3 tm-arbeitsblaetter.py        # Blätter rechnen und setzen → arbeitsblatt-tm<k>[-loesung].html, tm-blaetter.txt
node blatt.js tm                     # messen, dann PDFs schreiben (nur wenn alle passen)
node blatt.js tm --nur-messen        # nur messen
```

Node braucht Playwright: `NODE_PATH=/opt/node22/lib/node_modules /opt/node22/bin/node …`. Versioniert werden
`ab_kopf.py`, das Skript des Präfixes, `blatt.js` und die PDFs am Ziel; die HTML-Dateien und die Liste
entstehen bei jedem Lauf neu.

## Bauplan eines Blatts

* **Kopfzeile schmal und klein** (Vorgabe des Projektinhabers): links Einheit, Thema und Titel der Seite,
  rechts ein Platz für das Datum. Auf dem Lösungsblatt steht dort „Lösungen und Auswertung“.
* **Je Abschnitt der Seite eine Aufgabe**, in der Reihenfolge der Seite (Aufgabe k gehört zu Abschnitt k,
  `data-abschnitt`), mit den Darstellungen und Methoden, die der Abschnitt benutzt; dazu eine Aufgabe
  „Finde den Fehler“ mit den typischen Fehlern aus den Achtung-Kästen. Kein Blatt greift vor.
* **Der Platz der Seite wird ganz genutzt:** Das Blatt ist genau eine A4-Seite hoch. Jede Aufgabe endet in
  einem Kästchenfeld (5 mm) mit einer Mindesthöhe; was auf der Seite übrig bleibt, verteilen die Felder
  nach ihrem Gewicht (`aufgabe(…, feld_min, gewicht)`). `blatt.js` misst, dass der Inhalt mit den
  Mindesthöhen auf die Seite passt — das Blatt schneidet ab, statt umzubrechen.
* **Lösungsblatt:** dieselben Aufgaben, jede mit Lösung und einer Zeile „Typischer Fehler → Abschnitt,
  Achtung-Kasten“. Der genannte Kasten muss in diesem Abschnitt stehen.

## Rechnen statt abschreiben

`ab_kopf.py` liefert die Bausteine. Jede Gleichung auf einem Blatt geht durch `gl("A = B = C")` (muss an
mehreren krummen Stellen stimmen) oder `falsch("A = B")` (Fehlerbeispiel: darf nirgends stimmen) und landet
als `data-gl` bzw. `data-falsch` im Blatt. Tabellenwerte entstehen über `wert()`, Figuren aus denselben
Zahlen wie die Lösung — und das Skript zählt nach (Hölzchen, Kacheln, Teilflächen). Bricht es ab, entsteht
kein PDF.

Die Prüfung `tests/klasse-8/test-terme-arbeitsblaetter.js` erzeugt die Blätter neu und rechnet mit einem
eigenen Verfahren nach (`tests/lib/polynom.js`), liest die Figuren aus dem SVG zurück, misst das Layout im
Druckmodus und vergleicht die PDFs mit dem neu erzeugten Stand. Wer am Skript etwas ändert und das PDF nicht
neu baut, sieht das dort.

## Ein neues Blatt anlegen

Für eine Seite eines vorhandenen Präfixes: eine Funktion `blatt<k>()` nach dem Muster der vorhandenen
schreiben (sie liefert Titel, Aufgaben des Arbeitsblatts, Aufgaben des Lösungsblatts) und in `BLAETTER`
eintragen. Für einen neuen Präfix: ein eigenes Skript `<praefix>-arbeitsblaetter.py`, das wie
`tm-arbeitsblaetter.py` die Liste `<praefix>-blaetter.txt` schreibt, und eine eigene Prüfung.
