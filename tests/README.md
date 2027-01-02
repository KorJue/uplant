# Prüfungen

Alle Prüfungen laufen in einem echten Browser gegen die ausgelieferten Seiten.
Sie prüfen nicht, ob eine Seite lädt, sondern ob sie die Wahrheit sagt: Jede
angezeigte Zahl wird unabhängig nachgerechnet, jede Zeichnung aus dem
gezeichneten SVG zurückgelesen, und jede Übungsaufgabe wird mit der richtigen
und mit jeder vorgesehenen falschen Antwort durchgespielt.

## Ausführen

```bash
bash tests/alle-tests.sh              # alles
bash tests/alle-tests.sh trigono      # nur Dateien, deren Name das enthält
```

Das Skript startet bei Bedarf einen Prüfserver auf Port 8936 (änderbar über
`UPLANT_PORT`) und beendet ihn am Ende wieder. Ein vollständiger Lauf dauert
mehrere Minuten; er lässt sich im Hintergrund starten und später einsammeln.

Voraussetzungen: `python3`, ein Node mit Playwright (`UPLANT_NODE`,
Vorgabe `/opt/node22/bin/node`, `NODE_PATH=/opt/node22/lib/node_modules`) und
das vorinstallierte Chromium unter `/opt/pw-browsers/chromium`
(`UPLANT_CHROMIUM`). Ein Nachladen von Browsern ist weder nötig noch möglich.

## Aufbau

| Datei | Prüft |
| --- | --- |
| `test-seiten-gesamt.js` | Jede Seite des Bereichs lädt in hellem und dunklem Modus ohne Skript- oder Konsolenfehler; jeder interne Verweis und jede Sprungmarke lösen auf. |
| `test-lehrkraft.js` | Hinweise für Lehrkräfte stehen in keinem Seitenquelltext, sondern in eigenen Dateien hinter einem leeren, versteckten Platzhalter (`data-lehrkraft`); sie werden nur nach Eingabe des Codes für alle Bereiche (15) geladen und angezeigt — sonst nicht einmal angefragt. Jede Lernseite hat sie; jedes Bruchstück folgt dem Bauplan, und was es über die Seite sagt („Achtung-Kasten in Abschnitt 3“), zeigt die Seite auch. Auf dem Telefon ragt nichts heraus. |
| `mss13/test-buchname.js` | Die MSS-13-Seiten nennen Bigalke/Köhler nur im Kasten mit den Schreibweisen (`notation-box`): jede Seite im Browser ohne den Kasten, jedes Skript ohne Kommentare (also auch Musterlösungen und Hinweise, die gerade nicht gewürfelt sind), jede MSS-13-Formelsammlung aus `tools/formelsammlung/README.md` als Quelle und als PDF (`pdftotext`). Findet neue Seiten und Formelsammlungen selbst. |
| `test-namen.js` | Ausgedachte Personen heißen nur Michael, Thomas, Johannes, Simone, Caroline oder Petra (Vorgabe des Projektinhabers): sucht in allen Seiten, Skripten und Hinweisen für Lehrkräfte unter `mathematik/` und `physik/`, in den Quellen unter `tools/` und in allen PDFs (`pdftotext`) nach gängigen anderen Vornamen, auch im Genitiv. Echte Personen und Literaturangaben sind ausgenommen. Ein neuer Name gehört in `VERBOTEN`. |
| `test-wortspeicher.js` | Arbeitsblätter mit Lückentext: Die Fachbegriffe im Kasten stehen nicht in der Reihenfolge der Lücken (Vorgabe des Projektinhabers). Erzeugt jedes Skript für Arbeitsblätter neu, liest Lücken, Kasten und Lösungen zurück, verlangt für jeden Lückentext eine andere Reihenfolge, keine Nachbarn, etwa die Hälfte der Wortpaare richtig herum und dieselbe Folge im PDF. Listen zum Auswählen im Aufgabentext (`auswahl()`) vergleicht sie ebenso mit der Reihenfolge des Lösungsblatts und meldet Aufzählungen, die ohne den Baustein in der Reihenfolge der Lösung stehen. Neue Blätter findet sie selbst — auch über die PDFs, in denen ein Wortspeicher steht. |
| `test-zugangscodes.js` | Die Zugangscodes der Startseite: Code = letzte vier Ziffern von (Jahr + Klasse × Fach) × Monat, für ein ganzes Fach (Jahr + Fach) × Monat (Mathematik 1, Physik 2, NaWi 3, MINT 4). Unabhängig nachgerechnet: keine Kennzahl doppelt (auch nicht mit der 15), das Beispiel aus CLAUDE.md (Physik Klasse 8 im November 2026 → 2462); im Browser schaltet jeder Code genau seine Bereiche frei, und der Code für Physik Klasse 8 macht den Weg bis zu den Themen sichtbar, ohne Mathematik. |
| `test-selbsteinschaetzung.js` | Jede Grundwissen-, Klasse-8-, MSS- und Physik-Lernseite hat als letzten Abschnitt, nach den Übungsaufgaben, eine Selbsteinschätzung mit genau so vielen Ich-kann-Sätzen, wie „Worum geht es hier?“ Ziele nennt; 🤔, 😐 und 😀 führen zur passenden Rückmeldung mit Verweis auf den Abschnitt, die Auswahl übersteht das Neuladen und gilt nur für die eigene Seite. |
| `test-vermutungen.js` | Abschnitte, die über eine Vermutung gehen (`assets/vermutung.js`, zurzeit die Einheit „Akustische Phänomene“); findet die Seiten selbst und verlangt für jede `id` einen Eintrag in `PLAN` mit eigenen Formeln. Aufbau in fester Reihenfolge, höchstens drei je Seite, Überschrift nach der Sache statt nach der Methode, das Ergebnis vorher nirgends verraten, das Bild gesperrt, bis man gewählt hat; jede Vermutung wird durchgemessen, und „gestützt“ oder „widerlegt“ muss aus den Messwerten der Tabelle folgen, auch bei zufälligen Einstellungen; unfairer Vergleich, doppelte Messung, volles Protokoll, falsches eigenes Urteil, Nachschlagen ohne Vermutung, Tastatur, Farben und Kontrast, Telefon; die Selbsteinschätzung zählt nichts davon mit, und die Hinweise für Lehrkräfte nennen dieselben Abschnitte. Teile einzeln: `UPLANT_NUR=vm-saite,…`. |
| `test-alle-themen.js` | Die Zusagen, die für **jedes** Thema gelten: Regler lügen nicht, keine verbotene Schreibweise an keiner Reglerstellung, Quizze mit genau einer richtigen Antwort, vier gestaffelte Aufgaben mit ausreichender Streuung und Musterlösung, gefüllte Zeichenflächen, vorhandene Formelsammlung. |
| `themen/test-*.js` | Der Fachinhalt eines einzelnen Grundwissen-Themas — für jedes der 34 Themen eine Datei, benannt nach seinem Verzeichnis. |
| `klasse-8/test-terme-arbeitsblaetter.js` | Die Arbeitsblätter zur Lernkontrolle der fünf Termseiten (`tools/arbeitsblatt/`): erzeugt sie neu und prüft Verweise in den Hinweisen für Lehrkräfte, PDF (eine Seite A4 hoch, schmale kleine Kopfzeile mit Thema und Datum, auf dem Stand des Skripts — Zeichenbestand über `pdftotext`), Layout im Druckmodus (nichts abgeschnitten, Seite bis unten genutzt, Felder ≥ 10 mm), Abdeckung (Aufgabe k ↔ Abschnitt k), jede Gleichung und jedes Fehlerbeispiel mit `tests/lib/polynom.js`, die Figuren aus dem SVG, die Auswertungszeilen gegen die Achtung-Kästen der Seite und den Vorgriff. Teile einzeln über `UPLANT_NUR`. |
| `physik/test-lehrplan.js` | Die Physikeinheiten gegen den Lehrplan Rheinland-Pfalz (Vorgabe des Projektinhabers), ohne Browser: Der Auszug `physik/lehrplan-7-10.md` hat alle zwölf Themenfelder mit ihrer Doppelseite, Kompetenzen, Teilkonzepten und Fachbegriffen; jede Einheit unter `physik/klasse-*` gehört zu genau einem Themenfeld und hat einen Abgleich (eine neue Einheit ohne ihn fällt durch) und liegt in der Klasse, die der Index in `physik/themenfelder-7-10.md` nennt; jeder verbindliche Fachbegriff steht in einem Pflichtteil der Einheit oder unter „Begriffe offen“, und dort nur, solange er wirklich fehlt; der Lehrplan-Punkt jeder Hinweis-Datei nennt Themenfeld, Titel, Untertitel und Seiten wie der Auszug und sagt, was verbindlich ist. Ob ein Abschnitt eine Kompetenz *erfüllt*, kann keine Prüfung entscheiden — das steht im Abgleich. |
| `physik/test-einheiten.js` | Alle Physikseiten mit Übungsaufgaben (findet sie selbst): Die Einheit, die ein Antwortfeld als Platzhalter zeigt, darf man mit eintippen — `parseZahl()` aus der `seite.js` der Einheit muss „2,5 Ω·mm²/m“ als 2,5 lesen. Platzhalter, die eine Größe benennen (`Z`, `U₂`), stehen in der Liste `GROESSEN`. Die fachlichen Prüfungen tippen nur Zahlen und merken das nicht. |
| `physik/test-schallentstehung.js`, `physik/test-schallausbreitung.js`, `physik/test-schallwahrnehmung.js` | Die drei Seiten der Einheit „Akustische Phänomene“ der Klasse 7. Entstehung: Ausschlag an der gezeichneten Skala, Amplitude und Dauer aus der Kurve, Schwingungen gezählt, Frequenz der Saite aus Länge, Spannkraft und Querschnitt, ob sich die verschobene Kopie eines Schwingungsbilds deckt. Ausbreitung: jedes Teilchen macht die Bewegung der Membran um die Laufzeit verspätet nach, Schallfronten aus Weg und Geschwindigkeit (gegen 20,05 · √T), das Echo in kleinen Schritten, Absorption gegen die Technische Regel ASR A3.7. Empfang: der Ort in der Hörschnecke aus der Formel von Greenwood, Hörbereiche von der Zehnerleiter abgelesen, −6 dB und +3 dB mit dem Logarithmus, gleiche Schallmenge bei jeder erlaubten Hördauer, alle 32 Kombinationen des Lärmschutzes. |
| `physik/test-ak-arbeitsblaetter.js` | Dieselben Teile für die drei Arbeitsblätter dieser Einheit (`tools/arbeitsblatt/ak-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel, die Figuren aus dem SVG zurückgelesen (Schwingungsbild, vier Arten von Schall, Teilchen, Zeit-Weg-Diagramm, Ohr, Hörbereiche), jeder Achtung-Kasten in „Finde den Fehler“, optionale Aufgaben am Schluss, kein Vorgriff. |
| `physik/test-lichtausbreitung.js`, `physik/test-linsen.js`, `physik/test-farben.js` | Die drei Seiten der Einheit „Optische Phänomene an Grenzflächen“ der Klasse 7. Ausbreitung: Schatten und Lichtflecke aus den Randstrahlen, Kern- und Halbschatten durch Abtasten des Schirms, Winkel aus den gezeichneten Strahlen gegen Snellius, das Spiegelbild als Schnittpunkt der Verlängerungen, der Zickzackweg in der Faser. Linsen: jeder Strahl bis zu seinem Schnittpunkt verfolgt und gegen die Linsengleichung gehalten, Flecken auf Mattscheibe und Netzhaut aus dem gezeichneten Bündel. Farben: aus jedem Knick am Prisma wird die Brechzahl zurückgerechnet (an allen Flächen dieselbe, von Rot bis Violett wachsend), die Blende lässt genau eine Farbe durch, Gegenstände, Filter und Mischungen gegen eigene Tabellen bis zur gezeichneten Farbe, Himmelsblau aus Luftmasse und Streuung. |
| `physik/test-op-arbeitsblaetter.js` | Dieselben Teile für die drei Arbeitsblätter dieser Einheit (`tools/arbeitsblatt/op-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel, die Figuren aus dem SVG zurückgelesen (Lichtfleck, Schatten, Spiegel, Spiegelbild, Messkurve, Faser, Lochkamera, Linsenstrahlen, Auge, Prisma, drei Scheinwerfer), jeder Achtung-Kasten in „Finde den Fehler“, optionale Aufgaben am Schluss, kein Vorgriff. |
| `physik/test-arbeitsblaetter.js` | Die Arbeitsblätter mit Lösungen der drei Physikseiten zur thermischen Ausdehnung (`tools/arbeitsblatt/ta-arbeitsblaetter.py`, nach der Vorlage des Projektinhabers): erzeugt sie neu und prüft Verweise in den Hinweisen für Lehrkräfte, PDFs (Arbeitsblatt zwei Seiten, Lösungen eine, A4 hoch, auf dem Stand des Skripts, Verweise anklickbar), das Layout jeder Seite, Aufbau und Abdeckung der Abschnitte, Lücken gegen die Fachbegriffe, jede gerechnete Zahl mit eigenen Formeln und den Tabellenwerten der Seiten, die Figuren aus dem SVG (Erwärmungskurve, Übergänge, Messreihe, Bimetall, Gay-Lussac-Gerade, Hyperbel) und den Vorgriff. Nur geprüfte Verweise nach außen (`GEPRUEFTE_LINKS`). |
| `physik/test-si-arbeitsblaetter.js` | Dieselben Teile für die drei Arbeitsblätter der Einheit „Spannung und Induktion“ der Klasse 9 (`tools/arbeitsblatt/si-arbeitsblaetter.py`, Prüfung aus der von `as` abgeleitet): jede gerechnete Zahl mit eigener Formel (Ladung in nC, W = Q · U, Q = I · t, W = U · I · t, N · I, Induktion ~ N · v, Transformator, T = 1 : f, Wirkungsgrad, kWh, Solarertrag, m · g · h, Energie und Stromkosten am Tag und im Jahr, mittlerer Anstieg, CO₂ aus Kohlenstoff), die Figuren aus dem SVG (gleich viele Plus- wie Minuszeichen, Ursprungsgeraden W = U · Q, Stromrichtungen im Kreis, Nordpol aus der Stromrichtung, Induktionskurve des Modells, Wechselspannung 25 Hz, Energieflussbänder, die sich zu 1000 MJ addieren, Monatsbalken, die vier Haushaltsgeräte als Balken nur auf dem Lösungsblatt, CO₂-Messpunkte) und kein Vorgriff (kein Sinus, kein Widerstand; Thema 1 ohne Magnetfeld und Kraftwerk). |
| `physik/test-wt-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter der Einheit „Wärmetransporte und ihre Beeinflussung“ der Klasse 10 (`tools/arbeitsblatt/wt-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel (Energie aus Leistung und Zeit, Wand, U-Wert und Ersparnis, Strahlung aus den Ablesewerten, Erwärmen, Mischtemperatur durch Halbieren, Thermoskanne, Lageenergie und Sprunghöhe, Verteilungen abgezählt, Wirkungsgrad, Entropiebilanz, höchstmöglicher Wirkungsgrad, Leistungszahl, thermischer Widerstand zweier Kühler), die Figuren aus dem SVG (P · d überall gleich, Strahlungskurve, Steigung der Erwärmungsgeraden, gleich große Rechtecke beim Mischen, Abkühlkurven in kleinen Schritten, freier Fall des Balls, acht verschiedene Verteilungen, Energieflussbild, Rechtecke aus Temperatur und Entropie, Prozessor mit zwei Kühlern, Maschine und Wärmepumpe mit gleichen Bändern und umgekehrten Pfeilen, Fläche der Stirling-Schleife), die zwei optionalen Aufgaben hinter allen Pflichtaufgaben und kein Vorgriff (Thema 1 ohne Entropie und Wirkungsgrad). |
| `physik/test-groessen.js`, `physik/test-schaltungen.js` | Die zwei Seiten der Einheit „Gesetzmäßigkeiten im elektrischen Stromkreis“ der Klasse 10. Größen: die Punkte im Stromkreis zu zwei Zeiten verglichen (gleich dicht in allen Drähten, Vorrücken nach der Stromstärke, keiner geht am Knoten verloren), Spannungsmesser an allen 36 Paaren von Messpunkten, Kennlinien und ihre Tabelle, Draht und Wand maßstäblich mit gleich langen Balken, Leistung als Fläche, Körperstrom auf der Zehnerleiter mit Schutzleiter und FI-Schalter, optional Kupfer gegen die Formel von Bloch und Grüneisen, Heißleiter und Supraleiter. Schaltungen: Drahtstücke behalten beim Zusammenschieben Länge und Querschnitt, Höhenlinie und Balken der Stromstärken, alle 32 Schalterstellungen der Steckdosenleiste, optional jeder Schritt der gemischten Schaltung gegen die Knotengleichung. Dazu Beispiele, Kontrollfragen, alle Aufgaben samt Musterlösung (`loesung: true`), Gerüst und Dunkelmodus. |
| `physik/test-sk-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter dieser Einheit (`tools/arbeitsblatt/sk-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel, die Figuren aus dem SVG (Stromkreis mit Knoten, Höhenlinie der Spannung, Kennlinien, Draht und Wand, Leistung als Rechteck, Zehnerleiter, Drahtstücke in Reihe und parallel, Teilströme an der Sicherung), die optionalen Aufgaben hinter allen Pflichtaufgaben und kein Vorgriff (Thema 1 ohne Reihen- und Parallelschaltung). |
| `physik/test-energieformen.js`, `physik/test-effizienz.js` | Die zwei Seiten der Einheit „Energiebilanzen und Wirkungsgrade“ der Klasse 10. Speicherung und Umwandlung von Energie: Weg und Energie als Flächen der beiden Diagramme gegen eine Bewegung in kleinen Zeitschritten, die Achterbahn aus dem Bild ausgemessen (Höhe, Länge der Schiene, Energielinie, Umkehrpunkt) mit einer Bilanz, deren angezeigte Beträge genau aufgehen, Feder und Ball, jede Stelle der Zehnerleiter gegen eine eigene Tabelle, Energieflussbänder nach Breite und lückenlos an jeder Verzweigung, optional Stabhochsprung. Effizienz: Leistung als Steigung, Flaschenzug Rolle für Rolle aus dem Gleichgewicht, Motorkurve an 200 Stellen und die Aussagen des Achtung-Kastens, Ketten mit jeder verbesserten Stufe, Band und Verlustkurve der Fernleitung, optional Flächen als Quadrate. Dazu Beispiele, Kontrollfragen, alle Aufgaben samt Musterlösung (Teile `aufgaben-a` und `aufgaben-b`), Gerüst und Dunkelmodus. |
| `physik/test-eb-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter dieser Einheit (`tools/arbeitsblatt/eb-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel, die Figuren aus dem SVG zurückgelesen, jeder Achtung-Kasten in „Finde den Fehler“, die optionalen Aufgaben hinter allen Pflichtaufgaben und kein Vorgriff (Thema 1 ohne Leistung und Wirkungsgrad). |
| `physik/test-sinne.js`, `physik/test-anwendungen.js` | Die zwei Seiten der Einheit „Sensoren im Alltag“ der Klasse 10. Erweiterung der menschlichen Sinne: jeder Hörbereich von der Leiter zurückgelesen, alle Geräte der Signalkette Station für Station, Kennlinien gegen die Formel für Halbleiter, der Spannungsteiler als geteilter Balken und die beste Wahl des festen Widerstands, der ganze Abend Minute für Minute mit zwei Schwellen (gezeichnete Brennzeiten gegen eine eigene Schaltlogik), Abtasten mit Stufennummer und Bitmuster, optional der Dehnungsmessstreifen mit gleich bleibendem Volumen. Sensoren und ihre Anwendungen: die Spannung des Mikrofons als Steigung der Auslenkung, die fünf Signale vom ersten Telefon bis zum Chip, der Ort auf dem Touchscreen, jedes Pixel der Kamera aus der Farbe zurückgerechnet, Federn und gedrehte Anzeige des Lagesensors, Wettertag mit Regensumme, Echo an jeder Stelle des Wegs, jeder Punkt des Rauchmelders gezählt, Steckbriefe. Dazu Beispiele, Kontrollfragen, alle Aufgaben samt Musterlösung (`aufgaben-a`, `aufgaben-b`), Gerüst und Dunkelmodus. |
| `physik/test-sn-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter dieser Einheit (`tools/arbeitsblatt/sn-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel, die Figuren aus dem SVG zurückgelesen (Hörbereiche, gemischte Signalkette, Kennlinie, Abend mit zwei Schwellen, Stufen und Bitmuster, Mikrofonkurve, drei Signale zum Zuordnen, Bahnen des Touchscreens, Pixelbild, Lagen, Wetterkurven, Echo, Rauchmelder), jeder Achtung-Kasten in „Finde den Fehler“, die optionale Aufgabe hinter allen Pflichtaufgaben und kein Vorgriff. |
| `physik/test-grundlagen-messen.js`, `physik/test-experimentieren.js` | Die zwei Seiten der Einheit „Praxis und Forschung“ der Klasse 10. Theoretische Grundlagen: der Zeiger als gemessener Winkel zwischen den Teilstrichen, Reihe und Parallel aus dem Netz der gezeichneten Leitungen, die Zahl aus ihren Ziffernkästen, Mittelwert und Unsicherheit aus den Punkten, Schwingungsdauern über das arithmetisch-geometrische Mittel, eigene Suche nach der besten Geraden, Messwerte gegen die Gesetze, jeder Messwert des Computers auf der wirklichen Kurve, das Protokoll am Inhalt der Sätze. Selbstständig experimentieren: Abkühlung mit der Lösung der Gleichung statt in Schritten, „verschieden“ und „gleich“ aus den zwei gezeichneten Bechern, Länge der Feder, Auftrieb aus dem Druckunterschied und das verdrängte Volumen aus dem Bild, Breite des Lichtstreifens aus der gedrehten Zelle, Mischungstemperatur durch Halbieren, Projektpläne gegen Tabellenwerte, Ankunft der beiden Geräusche am gezeichneten Handy. Dazu Beispiele, Kontrollfragen, alle Aufgaben samt Musterlösung (`aufgaben-a`, `aufgaben-b`), Gerüst und Dunkelmodus. |
| `physik/test-pf-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter dieser Einheit (`tools/arbeitsblatt/pf-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel, die Figuren aus dem SVG zurückgelesen (Zeigermessgerät, Wasserhöhe mit Ausgleichsgerade, Stoß und Messpunkte, gemischtes Protokoll, Feder, Kraftmesser, Solarzelle), jeder Achtung-Kasten in „Finde den Fehler“, die optionale Aufgabe hinter allen Pflichtaufgaben und kein Vorgriff. Jede Zahlengleichung im Text der Lösungsblätter und der beiden Seiten rechnet `lib/gleichungen.js` samt Einheiten nach — `pruefeGleichungen(text)` findet Ketten wie „1,3 N : 9,81 N/kg ≈ 0,133 kg = 133 g“, bei ≈ zählt die angezeigte Stellenzahl. |
| `physik/test-kf-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter der Einheit „Kosmos und Forschung“ der Klasse 9 (`tools/arbeitsblatt/kf-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel (Lichtlaufzeit, Taglänge, Mittagshöhe, Leistung je Quadratmeter, Mondphasen, Kernschatten, Modell im Maßstab, Umlauf, Lichtjahr, Fernrohr, Hauptzeit, zwei Hypothesen, Flugdauer, Alter des Weltalls), die Figuren aus dem SVG (Taglängen, Lichtbündel mit 1 m Querbreite, helle Fläche der Mondscheibe, Schattenkegel, Newtons Kanone, Messungen und Vorhersagen), die beiden optionalen Aufgaben hinter allen Pflichtaufgaben und kein Vorgriff (Thema 1 ohne Gravitation und Lichtjahr). |
| `physik/test-as-arbeitsblaetter.js` | Dieselben Teile für die zwei Arbeitsblätter der Einheit „Atombau und ionisierende Strahlung“ der Klasse 9 (`tools/arbeitsblatt/as-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel (Trefferquote, Neutronen, Zählrate und Nullrate, Zerfallsgleichungen, Halbieren, Energiedosis und Äquivalenzdosis, Krebsrisiko und Fälle, Abstandsgesetz, Dosis, Massendefekt, E = Δm · c², Spaltprodukt, Kettenreaktion, Gewinnfaktor), die Figuren aus dem SVG (Kerne nach k Halbwertszeiten als Punkte ohne Kurve, Nuklidkarte mit Uran-238 und seinen drei Töchtern an ihrem Platz, Dosisleistung über dem Abstand, Anteil des Kohlenstoff-14 über dem Alter mit dem abgelesenen Wert, Strahlen durch den Tumor, Kette in Generationen), die optionalen Aufgaben (Tschernobyl, Fusionsforschung) gestrichelt hinter allen Pflichtaufgaben — die Pflichtaufgaben folgen den Pflichtabschnitten, die optionalen den optionalen, auch wenn ein optionaler Abschnitt mitten auf der Seite steht — und kein Vorgriff (Thema 1 ohne Spaltung, Fusion und Kraftwerk). Blatt 1 hat vier Seiten mit zwei Lösungsseiten, Blatt 2 zwei mit einer (`UMFANG`). |
| `physik/test-dp-arbeitsblaetter.js` | Dieselben Teile für die drei Arbeitsblätter der Einheit „Dynamische Prozesse“ (`tools/arbeitsblatt/dp-arbeitsblaetter.py`): jede gerechnete Zahl mit eigener Formel (Geschwindigkeit, Mittelwert, Durchschnitt, Beschleunigung, Dreiecksfläche, Federkonstante, F = m · a, Gewichtskraft mit den Ortsfaktoren der Seite, Rampe, Arbeit, Hebel, Flaschenzug), die Figuren aus dem SVG (Zeit-Weg-Gerade, Dreiecksfläche, Pfeile im Kästchenfeld als Summe, Federgerade, gleich große Kraft-Weg-Rechtecke, Flaschenzug mit vier Seilstücken) und kein Vorgriff (Thema 1 ohne Kräfte, Thema 2 ohne Arbeit und Kraftwandler). |
| `mss13/test-arbeitsblaetter.js` | Die Arbeitsblätter der acht Themen der Wahrscheinlichkeitsrechnung (`tools/arbeitsblatt/st-arbeitsblaetter.py`): erzeugt sie neu und prüft Verweise in den Hinweisen für Lehrkräfte (mit dem Code für alle Bereiche), PDFs (so viele Seiten wie das Blatt, A4 hoch, auf dem Stand des Skripts), das Layout jeder Seite (Arbeitsblatt zwei Seiten bis unten genutzt, Felder ≥ 8 mm), die Abdeckung (Aufgabe k ↔ Abschnitt k, LK-Aufgaben violett mit Marke hinter den Grundkurs-Aufgaben, „Finde den Fehler“ zuletzt und nur Grundkurs), jede gerechnete Zahl (`data-art`) mit eigenem Rechenweg samt „=“/„≈“, jedes Fehlerbeispiel, dass jede Angabe in der Aufgabe steht (oder ein geprüftes Zwischenergebnis ist), Bäume, Vierfeldertafeln, Histogramme und Mengen aus dem Blatt, die Auswertungszeilen gegen die Achtung-Kästen (jeder Kasten kommt vor) und den Vorgriff. Teile über `UPLANT_NUR`, Themen über `UPLANT_THEMEN=5,6`. |
| `mss11/test-arbeitsblaetter.js` | Die Arbeitsblätter der acht Lernpfade der Analysis (`tools/arbeitsblatt/an-arbeitsblaetter.py`): erzeugt sie neu und prüft Verweise, PDFs (zwei Seiten, für 2.1 und 2.2 drei), Layout, die Abdeckung (jeder Abschnitt genau einmal, höchstens drei benachbarte je Aufgabe, LK-Aufgaben an ihrer Stelle violett mit Marke, „Finde den Fehler“ zuletzt und nur Grundkurs), jede angezeigte Funktion gegen ihren Term (auch jede Form einer Kette „A = B“), jede Gleichung und jedes Fehlerbeispiel, jede Zahl auf eigenem Weg (numerisch ableiten, adaptive Simpsonregel, Regula falsi — nie mit der angegebenen Ableitung oder Stammfunktion), die Graphen aus dem SVG, die Auswertungen gegen die Achtung-Kästen und den Vorgriff. Teile über `UPLANT_NUR`, Themen über `UPLANT_THEMEN=2.1,3.2`. |
| `mss11/test-beispiele.js` | Jeder Erarbeitungsabschnitt der acht Analysis-Seiten hat ein Beispiel (`beispiel-box`) oder einen Rechenweg (`rechenweg-box`), nur die Stolperstellen nicht (ohne Browser); die nachgetragenen Beispiele (1.1 Abschnitt 1, 1.2 Abschnitte 3 und 6, 3.1 Abschnitt 7) rechnet es mit eigenen Wegen nach, Zahl für Zahl samt „=“/„≈“. |
| `mss11/test-kursmarken.js` | Grund- und Leistungskurs in der Analysis (ohne Browser): Aus den Marken der Abschnittsüberschriften folgt alles andere — Menükarte und Seitentitel („GK + LK“, dazu „LK“ bei LK-Abschnitten), derselbe Titel an allen vier Stellen, der Kurshinweis mit genau diesen Abschnittsnummern, Marken an Zielen und Ich-kann-Sätzen, Aufgaben ohne Kurs im Titel und auf jeder Stufe eine für den Grundkurs, violette Kästen der Formelsammlung; kein Text nennt ein Thema mit Abschnitten für beide Kurse schlicht „Leistungskurs“. |
| `mss11/test-zusammenhaenge.js` | Die Zusammenhänge der Analysis (ohne Browser): Vernetzung in beide Richtungen („Baut auf“ nur auf frühere, „Führt weiter zu“ nur auf spätere Themen, jeweils mit Gegenstück), „Du brauchst …“ nur früherer Stoff, jeder Verweistext „Thema X.Y“ und „Abschnitt N“ passt zum Ziel (auch auf die Faktencheck-Fälle), Leistungskurs-Stoff auf Grundkurs-Seiten nennt „Leistungskurs“, und die Faktencheck-Fälle der Vernetzung stimmen mit den Fall-Dateien überein. |
| `klasse-8/test-*.js` | Der Fachinhalt einer Klasse-8-Seite. Diese Seiten haben keinen gemeinsamen Bauplan, deshalb bringt jede Datei ihr eigenes Gerüst mit — bis hin zur Konstruktion mit echten Mausklicks auf die Zeichenfläche. |

`lib/` enthält die geteilten Bausteine:

* `pruefen.js` — Zählwerk und Bericht
* `seite.js` — Browser, Störungsmelder, Reglerbedienung; `pruefeOptionalerTeil()` prüft einen optionalen
  Teil (gestrichelt, Überschrift mit Marke sichtbar, Rest eingeklappt, ein Klick klappt auf),
  `pruefeLeistungskursTeil()` dasselbe für einen Teil nur für den Leistungskurs (violett durchgezogen, links breiter,
  Marke „LK“, `details.leistungskurs-inhalt`), `oeffneOptionale()` klappt beide Arten auf, bevor eine Prüfung an ihren
  Inhalt muss (Kontrast, Zeichnungen), ebenso das Ergebnis eines Abschnitts mit Vermutung — damit ist auch dessen Zeichnung frei
* `stochastik.js` — für die beurteilende Statistik (MSS 13, Themen 7 und 8): eigene Binomialverteilung über die
  Gammafunktion, Φ über die Simpsonregel, die genauen Grenzen eines Konfidenzintervalls durch Halbieren, ganze Grenzen
  nach innen; dazu SVG lesen (Säulen, Pfade, Punkte, Linien mit ihren `data-*`), Bilanzzahlen, `pruefeQuizze()`,
  `pruefeKurse()` (Leistungskurs-Abschnitte, Marken an Zielen, Ich-kann-Sätzen und Aufgaben, kein Vorgriff aus dem
  Grundkurs), `pruefeRahmen()` (Verweise, Menükarte, Bigalke/Köhler) und `pruefeFormelsammlung()` (zwei Seiten quer,
  Formeln in der Quelle, LK-Kästen markiert, PDF auf dem Stand)
* `notation.js` — verbotene Schreibweisen (`−−`, `+ −`, `NaN`, `−0`, …)
* `kontrast.js` — Leuchtdichteabstand von Text zu seinem wirklichen Untergrund
  (`pruefeKontrast()`); dazu `pruefeStrichKontrast()` für farbige Linien und Ränder einer
  Zeichnung (Hölzchen, Kacheln) und `pruefeTextAufFlaeche()` für Beschriftungen, die auf einer
  farbigen Fläche stehen — gemessen gegen die Fläche darunter, halb durchsichtige mit dem Grund
  gemischt. Beide fanden Farben, die im Dunkelmodus verschwanden, obwohl jeder Text gegen den
  Bildhintergrund bestand.
* `themen.js` — findet alle Themen im Dateisystem, damit kein neues Thema
  stillschweigend ungeprüft bleibt
* `terme.js` — für die Termaufgaben aus `mathematik/terme.js`: ein **eigener**
  Termleser (`alsFunktion()`, über Tokenliste statt rekursivem Abstieg, damit
  ein Denkfehler nicht in beiden Lesern steckt), `liesTermAufgabe()` als
  `liesRoh` (Angabe und Musterlösung aus der Seite) und `termDeuter()` als
  `deute`: Er leitet die angezeigte Funktion numerisch ab, verlangt, dass
  Eingabeform und gesetzte Lösung dazu passen, und gibt typische Fehler
  (Faktor 2, Vorzeichen, Konstante, f selbst, f″ statt f′) als Fehlerwerte vor.
  `pruefeTermleser()` füttert den Leser der Seite mit Schreibweisen, die in
  keiner Musterlösung vorkommen, prüft feste Fälle der Fehlerdiagnose und
  rechnet für jede Gliedform einmal fest die Musterlösung nach — die
  gewürfelten Aufgaben treffen seltene Formen nicht in jedem Lauf.
* `polynom.js` — für die Termseiten der Klasse 8: ein eigener Termauswerter (`gleichwertig()` an
  zwölf krummen Stellen, `wert()`), dazu die Formprüfungen `istVereinfacht()` und `istProdukt()`.
  Die Seiten rechnen exakt mit `termwerk.js`; die Prüfung bewusst anders.
* `koerper.js` — für die Körperseiten der Klasse 8 (Prismen, Zylinder). Jede Fläche und Linie
  der Zeichnungen trägt neben ihren Bildpunkten die Raumpunkte (`data-p3`); `lies()` holt beides.
  Daraus rechnet die Prüfung mit eigenen Mitteln nach: `kavalierBild()` und `ansichtBild()` passen
  Maßstab und Ursprung an und verlangen dann, dass **jeder** Bildpunkt die Abbildung seines
  Raumpunkts ist (Schrägbild 45° mit halber Tiefe bzw. Ansicht schräg von oben); `pruefeVerdeckt()`
  bestimmt Sichtbarkeit über Sehstrahlen zum Betrachter, nicht über Normalen wie die Seite;
  `starrGleich()` vergleicht paarweise Abstände (eine Bewegung ist starr, wenn kein Abstand sich
  ändert); Volumen über Tetraeder vom Schwerpunkt, Flächen über `inhalt3()`, Überlappung im Netz
  über getrennte Achsen. Weil `data-p3` auf vier Stellen gerundet ist, brauchen Vergleiche von
  Raumpunkten eine Toleranz um 10⁻⁴ — nicht 10⁻⁶.

Die Prüfungen der Termseiten (`klasse-8/test-terme-*.js`, `test-ausmultiplizieren-ausklammern.js`,
`test-klammern-multiplizieren.js`, `test-binomische-formeln.js`) halten außerdem fest, **welche
Fassungen** einer Aufgabe gezogen wurden, wo zwei gleich häufig sind: Fällt der Sollwert einer
Fassung mit einem ihrer Fehlerwerte zusammen, siebt `ohneKollision()` sie jedes Mal aus — und die
übrigen Fassungen bestehen weiter. Jeder Prüfteil läuft in `teil()`: Bricht er ab, weil die Seite
eine Aufgabe nicht erzeugen konnte, wird das gemeldet, und die übrigen Teile laufen weiter.

Die Physikseiten haben ihre fachlichen Prüfungen in `physik/`, eine je Seite (für die Klasse 7 mit `klasse: 7` `test-schallentstehung.js`,
`test-schallausbreitung.js`, `test-schallwahrnehmung.js`, `test-lichtausbreitung.js`, `test-linsen.js` und `test-farben.js`; in der Reihenfolge der Einheit
`test-laengenausdehnung.js`, `test-gasgesetze.js`, `test-aggregatzustaende.js`; für die Dynamischen Prozesse
`test-koerper-in-bewegung.js`, `test-kraefte.js`, `test-kraftwandler.js` — sie lesen Straßen, Fahrbahnen und Rinnen über ihre
eigenen Marken `g[data-strecke] line[data-wert-x]`, Lineal und Kraftmesser über `g[data-skala] line[data-wert]`, Pfeile über
die Linie mit `data-rolle`, und `pruefeGeruest()` bekommt `einheit`, `einheitKarte` und `praefix`; für die Klasse 9 dazu `klasse: 9` —
bisher `test-atome-und-strahlung.js` und `test-kernenergie.js`, die Streuversuch, Zählrohr und Zerfall mit festem Startwert
zufällig zeichnen und deshalb neben der Bilanz auch die Verteilung prüfen: Treffer gleichmäßig über die Fläche und passend zu
(r_K : r_A)², Impulse passend zur Poisson-Verteilung, jede Halbwertszeit eine Halbierung im Mittel; dieselbe Prüfung liest
die Dosisleiter zurück (jede Zehnerpotenz gleich weit, 2 und 5 an ihrer Stelle, Marke, Beispiele und Frühschäden bei ihrem Wert) und
verlangt, dass Dosis und Strahlenschäden nicht vor Abschnitt 7 vorkommen, rechnet den Anteil jedes Funds aus seinem veröffentlichten
C-14-Alter nach (jede Reglerstellung: älter, jünger oder passt) und prüft, dass sich keine zwei Strahlen gegenüberliegen; `test-kernenergie.js` hält die Nacht von Tschernobyl
Schritt für Schritt gegen eine eigene Fassung (Steuerstäbe, Dampf, Generationen passend zu w) und rechnet
Gewinnfaktor und verschmolzenen Brennstoff der Fusionsversuche mit eigenen Atommassen nach; dazu `test-elektrostatik.js`,
`test-induktion.js` und `test-energie.js` der Einheit „Spannung und Induktion“, die Kraftpfeile ~ Q₁ · Q₂, die Pole einer Spule über
das Kreuzprodukt der rechten Hand, die Fläche des Spannungsstoßes (gleich bei beiden Geschwindigkeiten) numerisch über die
gezeichnete Kurve und das Energieflussdiagramm Stufe für Stufe nachrechnen und die acht Haushaltsgeräte an je fünf Stellungen lesen
(Balken, Marke der typischen Zeit, Kosten auf den Cent, Trägerwechsel); dazu `test-erde.js` und `test-universum.js` der
Einheit „Kosmos und Forschung“, die mit anderen Verfahren rechnen als die Seite — Kepler-Gleichung statt Mittelpunktsgleichung und
statt kleiner Zeitschritte, Taglängen durch Abzählen von Punkten auf der Kugel, Mondphasen als Fläche des gezeichneten Umrisses,
Finsternisse über Randstrahlen und Sehwinkel, die Marsschleife über die Drehgeschwindigkeit der Blickrichtung, die Störung des
Uranus mit linearen Störungsgleichungen im mitlaufenden Bezugssystem; dazu
`test-energietransport.js` und `test-energieumwandlungen.js` der Einheit „Wärmetransporte und ihre Beeinflussung“ der Klasse 10, die
die Mischtemperatur durch Halbieren suchen, Abkühlen, Kühlen und Springen in kleinen Zeitschritten nachrechnen, Verteilungen abzählen und
Energie- und Entropiebänder nach Breite und Fläche messen). Gemeinsam ist `lib/physik.js`: eigene Konstanten und
Tabellenwerte (α, γ), `lies()` für Linien, Pfade, Punkte, Rechtecke und Texte mit `data-rolle`, `welt()` und
`weltY()` für den Maßstab, `rollen()` für alles mit `data-rolle` samt Radien, Halbachsen und dem gezeichneten Umriss jedes Pfads
(auch Bögen), `umrissFlaeche()`, `messuhr()` (Zähler plus Zeigerwinkel), `pruefeQuizze()`, `pruefeGeruest()`
(Abschnitte, Nummern, Ziele, Rahmen, Verweise, Menükarten bis zur Einheit, Formelsammlung; dazu `optional` —
die optionalen Abschnitte samt Marken bei Ziel und Ich-kann-Satz —, `optionalKaesten` in der Formelsammlung,
`nurOptional` — Stoff optionaler Abschnitte nur in Sätzen mit „optional“ — und `groessen`: Das erste Vorkommen
jeder Größe und Einheit auf der Seite, ohne „Worum geht es hier?“ und Überschriften, steht nicht vor dem Satz, der
sie erklärt; dazu immer die Reihenfolge aus dem Menü der Einheit: kein Verweis und kein „Thema N“ auf ein späteres
Thema außer unter „Führt weiter zu“) und `fuehreAus()` (hell alle Teile,
dunkel der Kontrast; `UPLANT_NUR=teil1,teil2` für Gegenproben; vor jedem Teil außer dem Gerüst werden die
optionalen Abschnitte aufgeklappt). Sie lesen die Diagramme wie
die Mathematikseiten über `data-wert`/`data-wert-x` zurück und rechnen die Physik mit eigenen Verfahren nach
(Boltzmann-Konstante, Molekülmasse, eigene Energiebilanz, Umkehrpunkte der Energiemulde durch Bisektion, Hub
der Bimetallspitze durch numerische Integration).

Die beiden Seiten zur beurteilenden Statistik (MSS 13, Themen 7 und 8) haben `mss13/test-schaetzen.js` und
`mss13/test-testen.js`; gemeinsam ist `lib/stochastik.js`. Sie lesen jede Zeichnung zurück — Säulen, die Konfidenz-
ellipse, den Trichter, hundert Intervalle der Simulation, die Fehlerkurven α(k) und β(k), die Gütefunktion — und rechnen
alle Grenzen durch eigenes Durchsuchen nach. Die Simulation (Thema 7, Abschnitt 4) hat einen festen Startwert je Serie;
geprüft wird, dass dieselbe Serie dieselben Stichproben liefert, auch bei anderem Niveau, und dass zwanzig Serien in
Mittelwert, Varianz und Trefferquote zur Binomialverteilung passen. Kurven in steilen Bereichen werden mit einer
Toleranz in x verglichen (die Punkte stehen auf 0,01 Bildpunkte gerundet im SVG). Die Leistungskurs-Teile prüft
`pruefeKurse()`; `test-aufgaben-abschnitte.js` und `test-selbsteinschaetzung.js` kennen sie ebenfalls (Marke an
Aufgaben und Ich-kann-Sätzen, Sprung im eingeklappten Rest).

Die Prüfungen der Themen 1–6 (`test-grundbegriffe.js` … `test-normalverteilung.js`) prüfen ihren Leistungskursabschnitt
ebenso über `pruefeKurse()` und `pruefeFormelsammlung()` und rechnen ihn mit eigenen Verfahren nach: Thema 1 zählt die
Plätze der Produktregel und liest die Geburtstagskurven zurück (Beschriftung frei von den Kurven), Thema 2 misst die
Flächen der zwei Flächenmodelle des Simpson-Paradoxons und vergleicht ganzzahlig, Thema 3 wendet die Regel von Bayes Test
für Test an und rechnet die Chance mit `BigInt` exakt, Thema 4 bildet die drei Ereignisse aus dem Text der Auswahl und
zählt die 36 Felder selbst, Thema 5 rechnet die hypergeometrische Verteilung mit ganzzahligen Binomialkoeffizienten und
die Faustregel für alle Reglerstellungen nach, Thema 6 integriert die Dichten mit der Simpsonregel und misst Fläche und
Tangente im SVG. Alle sechs haben `UPLANT_NUR` für einzelne Teile; ihre Aufgabennummern zählen fünf je Stufe (die
LK-Aufgabe ist jeweils die fünfte). Die älteren Prüfungen der Themen 1–4 messen die Streuungsschranken mit 25 Zügen, die
der Themen 5 und 6 mit 30; wo zweimal gemessen wurde, steht die kleinere Schranke.

## Eine fachliche Prüfung schreiben

Vorbild ist `themen/test-trigonometrische-funktionen.js`. Bewährt haben sich:

* **Werte unabhängig nachrechnen.** Die Prüfung darf die Formel der Seite nicht
  wiederverwenden, sondern muss sie zweitrechnen.
* **Zeichnungen zurücklesen.** Den Maßstab aus zwei Achsenbeschriftungen holen,
  den Ursprung aber aus den Achsenlinien — die Beschriftungen tragen einen
  Grundlinienversatz von wenigen Pixeln.
* **Aufgaben von beiden Seiten prüfen.** Die richtige Antwort muss anerkannt
  werden, und jeder vorgesehene Fehlerwert muss genau seinen Hinweis auslösen.
* **Streuungsschranken messen, nicht rechnen.** Wie viele verschiedene Aufgaben
  ein Generator hergibt, lässt sich am Papier fast nie richtig abschätzen:
  `ohneKollision()` siebt einen guten Teil der Kandidatenliste weg, und wo
  hierarchisch gezogen wird — erst der Nenner, dann der Zähler —, sind die
  Kandidaten nicht gleich wahrscheinlich. Schranken aus der Länge der
  Kandidatenliste liegen deshalb regelmäßig zu hoch; der Gesamtlauf schlägt
  dann hin und wieder an einer Stelle fehl, an der nichts kaputt ist.

  ```bash
  export NODE_PATH=/opt/node22/lib/node_modules     # sonst: Cannot find module 'playwright'
  /opt/node22/bin/node tests/werkzeug-streuung.js [Namensfilter|Seitenpfad]
  ```

  Das Werkzeug würfelt jede Aufgabe 200-mal, rechnet aus der Zahl der
  verschiedenen Aufgaben die Größe `n` der wirklich gezogenen Menge zurück
  (Sammelbilderproblem: `E = n · (1 − (1 − 1/n)^z)`) und simuliert daraus das
  **10⁻⁴-Quantil** — vorsichtshalber für `0,8 · n`, weil die Schätzung selbst
  streut. Dieser Wert gehört in `mindestensVerschieden`, die Messung als
  Kommentar daneben.

  Ein **Namensfilter** wählt unter den Grundwissen-Themen, die sich selbst
  finden. Jede andere Seite — etwa eine der Klasse 8 — wird über ihren **Pfad ab
  der Wurzel** gewählt, weil sie kein Thema im Sinne von `alleThemen()` ist:

  ```bash
  /opt/node22/bin/node tests/werkzeug-streuung.js /mathematik/klasse-8/geometrie/flaecheninhalte.html
  ```
* **Die Zusagen des Generators mitprüfen.** Wo eine Aufgabe ihre Parameter so
  wählt, dass Lösung und Fehlerwerte paarweise verschieden bleiben, gehört
  genau das in jede Runde geprüft: Fällt ein Fehlerwert mit der Lösung
  zusammen, bekäme eine falsche Rechnung ein ✓; fallen zwei Fehlerwerte
  zusammen, wäre die Diagnose mehrdeutig. Und wo die Hinweise mit einer
  Toleranz vergleichen, muss die Kollisionsprüfung dieselbe Toleranz benutzen.
* **Konstruktionen wirklich konstruieren.** Wo eine Seite Zirkel und Lineal
  anbietet, wird die Konstruktion mit `page.mouse.click` durchgeführt und
  anschließend aus dem SVG zurückgelesen — mitsamt einer falschen Zirkelweite
  und einem Rückgängig-Schritt, damit auch die Ablehnung geprüft ist.
  `page.mouse.click` rollt die Seite **nicht** von selbst zum Ziel; die
  Zeichenfläche gehört vor jedem Klick über `scrollIntoView` ins Bild, sonst
  landet der Klick außerhalb des Fensters und geht stumm verloren.
* **Figuren mit Lücken von beiden Seiten prüfen.** Wo eine Aufgabe die gesuchten
  Größen als ①②③ in die Zeichnung schreibt, gehören drei Dinge geprüft: dass die
  richtigen Werte anerkannt werden, dass ein einzelner falscher Wert auffällt —
  und dass die **Zeichnung wirklich zeigt, wovon die Aufgabe spricht**. Dafür
  werden die Linien aus dem SVG zurückgelesen und die Winkel daraus gemessen;
  eine Figur, die 25° behauptet und 30° zeichnet, fällt sonst niemandem auf.
* **Beschriftungen über ihre Gruppe zuordnen.** Den Namen eines Punktes nicht
  über den nächstgelegenen Text raten — liegen zwei Punkte dicht beieinander,
  vertauscht das die Zuordnung. Die Seite umschließt jeden Punkt samt
  Beschriftung mit einer Gruppe, die den Namen als Attribut trägt.
* **Playwright in dieser Fassung** behandelt eine Zeichenkette als
  `pageFunction` wie einen *Ausdruck*, nicht wie eine Funktion. Messhelfer
  werden deshalb einmal über `eval` auf `window` gelegt und danach aus echten
  Pfeilfunktionen heraus aufgerufen.
