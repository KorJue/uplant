# Arbeitsblätter zur Lernkontrolle

Zu einer Lernseite gehört hier ein **Arbeitsblatt** (DIN A4 hoch, genau eine Seite) und ein
**Lösungsblatt mit Auswertung**. Das Arbeitsblatt prüft, ob die Inhalte und Methoden der Seite bearbeitet
und verstanden wurden; angeboten wird es nur in den Hinweisen für Lehrkräfte der Seite (unter
„Diagnose und Rückmeldung“). Wie die Formelsammlungen wird es nicht gezeichnet, sondern gerechnet und
gesetzt — keine Figur und keine Lösung darf etwas anderes behaupten als die Rechnung.

| Präfix | Blätter | Ziel |
| --- | --- | --- |
| `tm` | die fünf Termseiten der Klasse 8 (`tm-arbeitsblaetter.py`) | `mathematik/klasse-8/terme/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `ta` | die drei Physikseiten „Thermische Ausdehnung“ der Klasse 8 (`ta-arbeitsblaetter.py`, eigener Bauplan, siehe unten) | `physik/klasse-8/thermische-ausdehnung/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `st` | die acht Themen der Wahrscheinlichkeitsrechnung, MSS 13 (`st-arbeitsblaetter.py`, zwei Seiten, siehe unten) | `mathematik/mss13/01-wahrscheinlichkeitsrechnung/<thema>/arbeitsblatt.pdf` und `arbeitsblatt-loesung.pdf` |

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

## Die Physik-Arbeitsblätter (`ta`)

Für die Einheit „Thermische Ausdehnung“ hat der Projektinhaber eine eigene Vorlage gegeben (Aggregatzustände); Blatt 1
setzt sie um, Blatt 2 und 3 folgen ihr für die Längenausdehnung und die Gasgesetze. Der Bauplan unterscheidet sich von den
Blättern zur Lernkontrolle der Terme:

* **Arbeitsblatt über zwei Seiten, Lösungen über eine**, DIN A4 hoch, ohne Kopfzeile mit Datum. Jede Seite ist ein eigenes
  `.blatt`; `blatt.js` misst jede Seite für sich.
* **Fachbegriffe zum Einsetzen** in einem Kasten oben. Lückentexte entstehen über `Lueckentext`: Die Antworten stehen mit dem
  Text zusammen, jede muss im Kasten stehen, und das Lösungsblatt nennt genau diese Wörter in dieser Reihenfolge.
* **Nummerierte Aufgaben** mit Abbildungen zum Beschriften, Tabellen zum Ausfüllen und Koordinatensystemen zum Einzeichnen;
  jede Aufgabe nennt in `data-abschnitt` den Abschnitt der Seite, den sie abfragt. Ein **Merke-Kasten** mit Abbildung, am
  Ende **Hinweise zum Nachschlagen** — Verweise nach außen nur, wenn sie geprüft sind (die Vorlage), sonst auf die Abschnitte
  des Lernpfads.
* **Jede Zahl wird gerechnet:** `w(wert, anzeige, art, **angaben)` setzt sie und hängt an, woraus sie entsteht; die Prüfung
  `tests/physik/test-arbeitsblaetter.js` rechnet jede Art mit eigener Formel nach. Tabellenwerte (Energie je Kilogramm, α, γ)
  liest das Skript aus dem HTML der Seiten — Blatt und Seite können nicht auseinanderlaufen. Lösungsgraphen entstehen aus
  denselben Zahlen.

```bash
cd tools/arbeitsblatt
python3 ta-arbeitsblaetter.py        # → arbeitsblatt-ta<k>[-loesung].html, ta-blaetter.txt
node blatt.js ta                     # jede Seite messen, dann die sechs PDFs schreiben
```


## Die Blätter zur Wahrscheinlichkeitsrechnung (`st`)

Für die acht Themen der MSS 13 (Vorgabe des Projektinhabers: Aufgabenblätter unter den didaktischen Hinweisen). Der
Bauplan ist der der Lernkontrolle — Aufgabe k gehört zu Abschnitt k, „Finde den Fehler“, Lösungsblatt mit Auswertung —,
mit drei Unterschieden:

* **Zwei Seiten DIN A4 hoch** für das Arbeitsblatt (je ein `.blatt`, jede Seite bis unten mit Kästchenfeldern gefüllt), ein
  oder zwei Seiten für das Lösungsblatt. Die Themen haben fünf bis zehn Abschnitte, und Baumdiagramme, Vierfeldertafeln und
  Histogramme brauchen Platz. Die Kopfzeile steht auf jeder Seite; das Datum nur auf der ersten.
* **Grund- und Leistungskurs auf einem Blatt**, wie auf der Seite: Die Aufgaben zu den Leistungskursabschnitten folgen auf die
  Grundkurs-Aufgaben, violett umrandet und mit der Marke „LK“; „Finde den Fehler“ steht am Schluss und fragt nur
  Grundkurs-Abschnitte ab.
* **Jede Zahl ist eine benannte Rechnung:** `w(art, …)` (Dezimalzahl, „=“ nur vor genauen Werten), `wb(art, …)` (gekürzter
  Bruch), `fw(art, richtig, …)` (Fehlerbeispiel, muss sich vom richtigen Wert sichtbar unterscheiden). Art und Angaben stehen
  als `data-art` und `data-gegeben` im Blatt; `zwischen` nennt Angaben, die Zwischenergebnisse der Lösung sind. Die Abschnitte,
  ihre Nummern und die Überschriften ihrer Achtung-Kästen liest das Skript aus der Seite (`Seite`); eine Auswertungszeile
  (`diagnose()`) nennt einen Achtung-Kasten nur, wenn er im genannten Abschnitt steht. Wo Φ aus der Tabelle kommt, rechnet das
  Skript auch mit den gerundeten Tabellenwerten und bricht ab, wenn Tabelle und Rechner verschieden ausgehen.

Die Prüfung `tests/mss13/test-arbeitsblaetter.js` erzeugt die Blätter neu und rechnet jede Art auf eigenem Weg nach (Bayes
Schritt für Schritt statt Chancen, Suchen statt Umformen, Simpson statt Stammfunktion, Varianz über E(X²) − μ²). Sie liest
Bäume, Vierfeldertafeln, Histogramme und aufgezählte Mengen zurück, verlangt jeden Achtung-Kasten der Seite in einer
Auswertung, wacht über Vorgriffe (Stoff späterer Themen, Leistungskurs-Stoff in Grundkurs-Aufgaben) und vergleicht die PDFs
mit dem neu erzeugten Stand.

```bash
cd tools/arbeitsblatt
python3 st-arbeitsblaetter.py        # → arbeitsblatt-st<k>[-loesung].html, st-blaetter.txt
node blatt.js st                     # jede Seite messen, dann die sechzehn PDFs schreiben
```
