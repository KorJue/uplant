# Arbeitsblätter zur Lernkontrolle

Zu einer Lernseite gehört hier ein **Arbeitsblatt** (DIN A4 hoch, genau eine Seite) und ein
**Lösungsblatt mit Auswertung**. Das Arbeitsblatt prüft, ob die Inhalte und Methoden der Seite bearbeitet
und verstanden wurden; angeboten wird es nur in den Hinweisen für Lehrkräfte der Seite (unter
„Diagnose und Rückmeldung“). Wie die Formelsammlungen wird es nicht gezeichnet, sondern gerechnet und
gesetzt — keine Figur und keine Lösung darf etwas anderes behaupten als die Rechnung.

| Präfix | Blätter | Ziel |
| --- | --- | --- |
| `tm` | die fünf Termseiten der Klasse 8 (`tm-arbeitsblaetter.py`) | `mathematik/klasse-8/terme/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `ak` | die drei Physikseiten „Akustische Phänomene“ der Klasse 7 (`ak-arbeitsblaetter.py`, Bauplan wie `pf`) | `physik/klasse-7/akustische-phaenomene/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `op` | die drei Physikseiten „Optische Phänomene an Grenzflächen“ der Klasse 7 (`op-arbeitsblaetter.py`, Bauplan wie `ak`) | `physik/klasse-7/optische-phaenomene/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `ta` | die drei Physikseiten „Thermische Ausdehnung“ der Klasse 8 (`ta-arbeitsblaetter.py`, eigener Bauplan, siehe unten) | `physik/klasse-8/thermische-ausdehnung/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `dp` | die drei Physikseiten „Dynamische Prozesse“ der Klasse 8 (`dp-arbeitsblaetter.py`, Bauplan wie `ta`, siehe unten) | `physik/klasse-8/dynamische-prozesse/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `si` | die drei Physikseiten „Spannung und Induktion“ der Klasse 9 (`si-arbeitsblaetter.py`, Bauplan wie `as`) | `physik/klasse-9/spannung-und-induktion/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `kf` | die zwei Physikseiten „Kosmos und Forschung“ der Klasse 9 (`kf-arbeitsblaetter.py`, Bauplan wie `as`) | `physik/klasse-9/kosmos-und-forschung/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `wt` | die zwei Physikseiten „Wärmetransporte und ihre Beeinflussung“ der Klasse 10 (`wt-arbeitsblaetter.py`, Bauplan wie `kf`) | `physik/klasse-10/waermetransporte/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `sk` | die zwei Physikseiten „Gesetzmäßigkeiten im elektrischen Stromkreis“ der Klasse 10 (`sk-arbeitsblaetter.py`, Bauplan wie `kf`) | `physik/klasse-10/stromkreis/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `eb` | die zwei Physikseiten „Energiebilanzen und Wirkungsgrade“ der Klasse 10 (`eb-arbeitsblaetter.py`, Bauplan wie `kf`) | `physik/klasse-10/energiebilanzen/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `sn` | die zwei Physikseiten „Sensoren im Alltag“ der Klasse 10 (`sn-arbeitsblaetter.py`, Bauplan wie `kf`) | `physik/klasse-10/sensoren/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `pf` | die zwei Physikseiten „Praxis und Forschung“ der Klasse 10 (`pf-arbeitsblaetter.py`, Bauplan wie `kf`) | `physik/klasse-10/praxis-und-forschung/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `as` | die zwei Physikseiten „Atombau und ionisierende Strahlung“ der Klasse 9 (`as-arbeitsblaetter.py`, Bauplan wie `ta`, siehe unten) | `physik/klasse-9/atombau-und-strahlung/<seite>-arbeitsblatt.pdf` und `<seite>-arbeitsblatt-loesung.pdf` |
| `st` | die acht Themen der Wahrscheinlichkeitsrechnung, MSS 13 (`st-arbeitsblaetter.py`, zwei Seiten, siehe unten) | `mathematik/mss13/01-wahrscheinlichkeitsrechnung/<thema>/arbeitsblatt.pdf` und `arbeitsblatt-loesung.pdf` |
| `an` | die acht Lernpfade der Analysis, MSS 11 (`an-arbeitsblaetter.py`, zwei oder drei Seiten, Terme statt Tabellen, siehe unten) | `mathematik/mss11/01-analysis/<thema>/arbeitsblatt.pdf` und `arbeitsblatt-loesung.pdf` |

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

* **Arbeitsblatt über zwei Seiten (Blatt 1 über drei), Lösungen über eine**, DIN A4 hoch, ohne Kopfzeile mit Datum. Jede Seite ist ein eigenes
  `.blatt`; `blatt.js` misst jede Seite für sich.
* **Fachbegriffe zum Einsetzen** in einem Kasten oben. Lückentexte entstehen über `Lueckentext`: Die Antworten stehen mit dem
  Text zusammen, jede muss im Kasten stehen, und das Lösungsblatt nennt genau diese Wörter in dieser Reihenfolge.
  **Der Kasten steht nie in der Reihenfolge der Lücken** (Vorgabe des Projektinhabers): `begriffe_kasten(begriffe, [l1, l2, …])`
  bekommt alle Lückentexte in der Reihenfolge des Blatts (und Begriffslisten von Abbildungen, die beschriftet werden) und mischt mit
  `mische_begriffe()` (aus `mischen.py`) so, dass kein Lückentext seine Lösungen der Reihe nach im Kasten findet — mit festem Startwert, jeder Bau
  ergibt also dasselbe Blatt. Listen im Aufgabentext, aus denen ausgewählt wird (Schritte einer Umformung), setzt `auswahl()` aus
  demselben Modul, auch auf den Mathematikblättern. Geprüft von `tests/test-wortspeicher.js`, auch im PDF.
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

Die Blätter zur Einheit **„Dynamische Prozesse“** (`dp-arbeitsblaetter.py`) folgen demselben Bauplan und laden dessen Setz-
und Zeichenhelfer (`dokument`, `aufgabe`, `Lueckentext`, `w`, `Achsen` …) per `importlib` aus `ta-arbeitsblaetter.py` — eine
Änderung dort wirkt auf beide Einheiten, danach gehören `node blatt.js ta` und `node blatt.js dp` und beide Prüfungen in den
Lauf. Dazu kommen Kästchenfelder zum Zeichnen von Pfeilen (`kaestchen()`, ein Kästchen 5 mm, Pfeile als `g[data-pfeil]` mit
Anfang und Ende in Kästchen). Die Ortsfaktoren liest das Skript aus der Seite „Wie Kräfte wirken“; jede Aufgabe „Finde den
Fehler“ nimmt die Fehler aus den Achtung-Kästen ihrer Abschnitte. Geprüft von `tests/physik/test-dp-arbeitsblaetter.js`.

```bash
python3 dp-arbeitsblaetter.py        # → arbeitsblatt-dp<k>[-loesung].html, dp-blaetter.txt
node blatt.js dp
```

Die Blätter zur Einheit **„Atombau und ionisierende Strahlung“** der Klasse 9 (`as-arbeitsblaetter.py`) laden dieselben Helfer
aus `ta-arbeitsblaetter.py`. Nuklide stehen mit Massenzahl über der Ordnungszahl (`nk()`), die Kerne nach k Halbwertszeiten
als Punkte ohne Kurve — die Exponentialfunktion kommt in der Mathematik erst in Klasse 10; nur bei der Radiokarbonmethode sind sie auf dem
Lösungsblatt zum Ablesen glatt verbunden (`polyline[data-kurve=anteil]`) —, die Nuklidkarte als Feld mit Marken
an den Feldmitten (`data-nuklid`, Pfeile als `g[data-von]`), die Kettenreaktion als Baum mit `data-gen`. Blatt 1 geht mit
seinen elf Abschnitten über vier Seiten (die letzte mit der Karte für den Rechercheauftrag, `table[data-tabelle=recherche]`), das Lösungsblatt dazu über zwei (`"loesung"` ist eine Liste von Seiten). Blatt 2 hat eine
Aufgabe zu jedem Abschnitt von Thema 2; die beiden optionalen (Tschernobyl, Fusionsforschung) stehen gestrichelt hinter allen Pflichtaufgaben,
obwohl Tschernobyl auf der Seite vor der Fusion kommt. Geprüft von `tests/physik/test-as-arbeitsblaetter.js`.

```bash
python3 as-arbeitsblaetter.py        # → arbeitsblatt-as<k>[-loesung].html, as-blaetter.txt
node blatt.js as
```

Die Blätter zur Einheit **„Spannung und Induktion“** der Klasse 9 (`si-arbeitsblaetter.py`) folgen demselben Bauplan: je Seite
eine Aufgabe zu jedem Abschnitt und „Finde den Fehler“; das dritte Blatt hat fünf Abschnitte und braucht drei Seiten (`UMFANG` in der Prüfung). Was die Prüfung zurückliest, tragen die Figuren als Attribute: Bänder des
Energieflussdiagramms und Monatsbalken als `rect[data-rechteck]` (JSON mit Art und Wert, `html.escape` — sonst bricht das
Attribut an den Anführungszeichen), die Stromrichtung auf der Spule und der Nordpol als `line[data-rolle]`, die Stromrichtungen im
Kreis als `g[data-von][data-nach]`. Die Kurven der Induktions- und der Wechselspannung heißen nirgends Sinus. Geprüft von
`tests/physik/test-si-arbeitsblaetter.js`.

```bash
python3 si-arbeitsblaetter.py        # → arbeitsblatt-si<k>[-loesung].html, si-blaetter.txt
node blatt.js si
```

Die Blätter zur Einheit **„Kosmos und Forschung“** der Klasse 9 (`kf-arbeitsblaetter.py`) folgen demselben Bauplan: Blatt 1 über zwei
Seiten mit einer Lösungsseite, Blatt 2 über drei mit zweien (Weg der Erkenntnis mit zwei Hypothesen an vier Messungen, Recherchekarte). Winkel, Lichtbündel, Mondphasen und Schattenkegel werden aus denselben Größen gezeichnet, mit denen die Aufgaben
rechnen; was zum Messen da ist (die Länge des beleuchteten Bodens), ist maßstäblich, und wo ein Bild zwei Maßstäbe braucht
(Schattenkegel), steht es daran. Geprüft von `tests/physik/test-kf-arbeitsblaetter.js`.

```bash
python3 kf-arbeitsblaetter.py        # → arbeitsblatt-kf<k>[-loesung].html, kf-blaetter.txt
node blatt.js kf
```

Die Blätter zur Einheit **„Wärmetransporte und ihre Beeinflussung“** der Klasse 10 (`wt-arbeitsblaetter.py`) folgen demselben Bauplan, je
drei Seiten mit einer Lösungsseite. Energie steht oft als Rechteck da (`rect[data-rechteck]`, darin die Rolle als `koerper`: beim Mischen Breite c · m und
Höhe Temperatur, beim höchstmöglichen Wirkungsgrad Breite S und Höhe T), Ablesewerte liegen auf dem feinen Gitter der Figur. Geprüft von
`tests/physik/test-wt-arbeitsblaetter.js`.

```bash
python3 wt-arbeitsblaetter.py        # → arbeitsblatt-wt<k>[-loesung].html, wt-blaetter.txt
node blatt.js wt
```

Die Blätter zur Einheit **„Gesetzmäßigkeiten im elektrischen Stromkreis“** der Klasse 10 (`sk-arbeitsblaetter.py`) folgen demselben
Bauplan: das erste über drei Seiten, das zweite über zwei, je eine Lösungsseite. Drahtstücke stehen als `rect[data-stueck]` da:
In Reihe ist die Länge der Widerstand, parallel die Höhe sein Kehrwert. Geprüft von `tests/physik/test-sk-arbeitsblaetter.js`.

```bash
python3 sk-arbeitsblaetter.py        # → arbeitsblatt-sk<k>[-loesung].html, sk-blaetter.txt
node blatt.js sk
```

Die Blätter zur Einheit **„Energiebilanzen und Wirkungsgrade“** der Klasse 10 (`eb-arbeitsblaetter.py`) folgen demselben Bauplan: je zwei
Seiten und eine Lösungsseite. Energiekonten und Energieflussbänder haben die Farben der Seiten; wo eine Figur Kästchen zum Ablesen hat,
steht daneben, was ein Kästchen bedeutet, denn die Figuren sind skaliert. Geprüft von `tests/physik/test-eb-arbeitsblaetter.js`.

```bash
python3 eb-arbeitsblaetter.py        # → arbeitsblatt-eb<k>[-loesung].html, eb-blaetter.txt
node blatt.js eb
```

Die Blätter zur Einheit **„Sensoren im Alltag“** der Klasse 10 (`sn-arbeitsblaetter.py`) folgen demselben Bauplan: das erste über zwei
Seiten mit einer Lösungsseite, das zweite (neun Abschnitte) über drei mit zwei. Was aus einer Kurve, einem Pixelbild oder einer Punktwolke
abgelesen wird, steht als Text in der Rechnung (`w(…, kurve="…")`), nicht als Zahl: Die Prüfung verlangt, dass jede Zahl dort auch im
Aufgabentext steht. Geprüft von `tests/physik/test-sn-arbeitsblaetter.js`.

```bash
python3 sn-arbeitsblaetter.py        # → arbeitsblatt-sn<k>[-loesung].html, sn-blaetter.txt
node blatt.js sn
```

Die Blätter zur Einheit **„Praxis und Forschung“** der Klasse 10 (`pf-arbeitsblaetter.py`) haben beide drei Seiten und eine Lösungsseite.
Messreihen stehen als Konstanten am Anfang des Abschnitts und speisen Tabelle, Figur und Lösung. Geprüft von
`tests/physik/test-pf-arbeitsblaetter.js`.

```bash
python3 pf-arbeitsblaetter.py        # → arbeitsblatt-pf<k>[-loesung].html, pf-blaetter.txt
node blatt.js pf
```

Die Blätter der **Klasse 7** (`ak-arbeitsblaetter.py` und `op-arbeitsblaetter.py`) folgen demselben Bauplan, je Seite ein Blatt: zwei Seiten
mit einer Lösungsseite, nur „Wie breitet Licht sich aus?“ (neun Abschnitte) drei mit zwei. Was zu beschriften oder zuzuordnen ist, steht
gemischt da (`auswahl()` bekommt die Liste in der Reihenfolge der Lösung — nur dann kann es sie vermeiden). Konstruktionen auf Kästchen sind so
gewählt, dass die Lösung auf Kästchenecken fällt. Geprüft von `tests/physik/test-ak-arbeitsblaetter.js` und `test-op-arbeitsblaetter.js`.

```bash
python3 ak-arbeitsblaetter.py        # → arbeitsblatt-ak<k>[-loesung].html, ak-blaetter.txt
node blatt.js ak
python3 op-arbeitsblaetter.py        # → arbeitsblatt-op<k>[-loesung].html, op-blaetter.txt
node blatt.js op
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


## Die Blätter zur Analysis (`an`)

Für die acht Lernpfade der MSS 11 (1.1 Folgen und Reihen bis 4.2 Integralrechnung mit e-, Winkelfunktionen und 1/x). Bauplan
wie bei der Wahrscheinlichkeitsrechnung, mit diesen Unterschieden:

* **Zwei Seiten**, für 2.1 und 2.2 (17 und 15 Abschnitte) **drei**. Damit das reicht, darf eine Aufgabe zwei oder drei
  **benachbarte** Abschnitte zusammenfassen; jeder Abschnitt gehört zu genau einer Aufgabe, und die Aufgaben folgen der Seite
  (`setze()` bricht sonst ab). Die Überschrift nennt die Abschnitte („Abschnitte 6, 7“).
* **Leistungskursabschnitte stehen in der MSS 11 zwischen den Grundkursabschnitten** (2.2, 3.2, 4.2). Ihre Aufgaben stehen
  deshalb an derselben Stelle, violett mit „LK“; eine Aufgabe mischt nie Grund- und Leistungskurs. „Finde den Fehler“ steht am
  Schluss und fragt nur Grundkurs-Stoff ab.
* **Terme statt Tabellenwerte.** Jede Funktion steht als `fn(term, anzeige)` da: der Term in Python-Schreibweise
  (`0.25*x**2-x`, `x*exp(-x)`, Folgen in n, mit `var` die Variable der Anzeige, etwa t), daneben die gesetzte Anzeige. Eine
  Anzeige darf eine Kette „A = B = C“ sein — jede Form muss dieselbe Funktion sein. Gleichungen entstehen über
  `gl(art, links, l_anz, rechts, r_anz, muster)` mit den Arten `gleich`, `abl`, `stamm`, `tangente`, `normale`; das Skript
  prüft sie an mehreren Stellen (Scharen mit a für zwei Parameterwerte), `falsch(…)` verlangt das Gegenteil.
* **Jede Zahl ist eine benannte Rechnung** (`w`, `fw` wie bei `st`): Ableitungen mit der angegebenen Ableitung, Integrale mit
  der angegebenen Stammfunktion, beide vorher gegen Differenzenquotient bzw. Simpsonregel geprüft; Nullstellen, Extrem- und
  Wendestellen durch Halbieren in einem Suchintervall (`lo`, `hi`). Ein Term, der nicht als Funktion auf dem Blatt steht
  (eine Differenz f − 2, eine Streifenformel), gehört in `zwischen`.
* **Koordinatensysteme** (`koordinaten()`) zeichnen Graphen aus denselben Termen (`data-term`), Punkte mit `data-x`/`data-y`
  (Beschriftung über `lage`: ro, lo, ru, lu, damit sie nicht auf einer Linie liegt), Geraden mit Steigung und Punkt, Folgen
  als Punkte (`stufen`) und eine Lücke als offenen Kreis. Gitterlinien tragen `data-wert`; die Prüfung rechnet daraus zurück.

Die Prüfung `tests/mss11/test-arbeitsblaetter.js` erzeugt die Blätter neu und rechnet ohne die angegebenen Ableitungen und
Stammfunktionen nach (fünf-Punkte- und sieben-Punkte-Formeln, adaptive Simpsonregel, Regula falsi, Partialsummen statt
a₁ : (1 − q)); jede Anzeige liest sie mit dem eigenen Termleser (`tests/lib/terme.js`). Dazu Abdeckung, Graphen aus dem SVG,
Auswertungen gegen die Achtung-Kästen, Vorgriff (Stoff späterer Themen; e-, ln- und Winkelfunktionen auf den Grundkurs-Seiten
und in Grundkurs-Aufgaben), Layout, PDFs und Verweise.

```bash
cd tools/arbeitsblatt
python3 an-arbeitsblaetter.py        # → arbeitsblatt-an<kk>[-loesung].html, an-blaetter.txt (--nur 2.1 für ein Thema)
node blatt.js an                     # jede Seite messen, dann die sechzehn PDFs schreiben
```
