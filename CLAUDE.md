# uplant — Arbeitsanweisung

Statische Lernseiten für Mathematik (HTML/CSS/Vanilla-JS, kein Build-Schritt,
Auslieferung über GitHub Pages). Jede Seite ist ein **Selbstlernpfad**: erarbeiten,
verstehen, üben — ohne Lehrkraft daneben.

Maßstab sind die zuletzt entstandenen Seiten. Wer etwas Neues baut, sieht dort
nach, bevor er etwas erfindet:

| Vorbild | Pfad |
| --- | --- |
| Grundwissen 5–10 (34 Themen, einheitlicher Bauplan) | `mathematik/grundwissen-5-10/` |
| Satz des Thales (Klasse 8, freier Aufbau, Konstruktion) | `mathematik/klasse-8/geometrie/satz-des-thales.*` |
| Flächeninhalte (Klasse 8, bewegliche Herleitungen) | `mathematik/klasse-8/geometrie/flaecheninhalte.*` |
| Terme (Klasse 8, fünf Seiten, Kachelmodell, Termeingabe) | `mathematik/klasse-8/terme/` |
| Körper (Klasse 8, fünf Seiten, Raumpunkte, Schrägbild, Netze, Zylinder) | `mathematik/klasse-8/koerper/` |
| Normalverteilung (MSS 13, nach Bigalke/Köhler, Standardisieren als durchgehende Bewegung, Φ-Tabelle, Anwendung Schritt für Schritt mit beiden Wegen der Flächenberechnung) | `mathematik/mss13/01-wahrscheinlichkeitsrechnung/06-normalverteilung/` |
| Schätzen von Wahrscheinlichkeiten und Testen von Hypothesen (MSS 13, Themen 7 und 8, beurteilende Statistik; Grund- und Leistungskurs auf einer Seite, Leistungskursabschnitte eingeklappt — ebenso je ein LK-Abschnitt in den Themen 1–6; σ-Umgebungen, σ : n, Konfidenzellipse, Simulation der Überdeckung; Alternativtest, Fehler abwägen, ein- und zweiseitiger Signifikanztest, Güte, Näherung mit Φ) | `mathematik/mss13/01-wahrscheinlichkeitsrechnung/07-schaetzen-von-wahrscheinlichkeiten/`, `08-testen-von-hypothesen/` |
| Akustische Phänomene (Physik, Klasse 7, TF 1, Vorbild für „Erst vermuten, dann messen“, drei Seiten: fünf Schallquellen in Zeitlupe, Lineal über der Tischkante mit fairem Vergleich und Protokoll, Stimmgabel, die ihr Schwingungsbild auf eine berußte Scheibe schreibt, Frequenz zum Abzählen, Saite mit Steg, vier Schwingungsbilder mit einer verschobenen Kopie, die sich deckt oder nicht; Wecker unter der Glasglocke, Luftteilchen mit wandernden Verdichtungen, Schallfront auf dem Schulhof, Wettlauf durch Luft, Wasser und Eisen, Echo, 100 Teile Schall an Wand, Teppich und Schaumstoff; Weg durch das Ohr mit dem Ort in der Hörschnecke, Hörbereiche auf einer Zehnerleiter, Schallpegel mit −6 dB und +3 dB, erlaubte Hördauer, Lärmschutz an Quelle, Weg und Empfänger mit 32 Kombinationen; optional Panflöte und Stimme, Resonanz und Richtungshören) | `physik/klasse-7/akustische-phaenomene/` |
| Optische Phänomene an Grenzflächen (Physik, Klasse 7, TF 2, drei Seiten: Lampe, Buch und Auge mit einer Pappe dazwischen, Randstrahlen hinter einer Blende, Kern- und Halbschatten zweier Lampen, Lichtblitz um die Erde, zum Mond und zur Sonne, 100 Teile Licht an fünf Flächen mit Thermometer, Reflektor aus zwei Spiegeln, Spiegelbild von oben, Brechung mit Messpunkten und Kurve, Glasfaser mit Totalreflexion; Lochkamera mit unscharfer Mattscheibe, Sammellinse und Brennpunkt, Bildkonstruktion Strahl für Strahl, Augenmodell in Millimetern, das scharf stellt, Brille, Lupe über das Bild auf der Netzhaut; Prisma mit Blende, zweitem Prisma und Sammellinse, Gegenstände, Filter und Scheinwerfer aus drei Lichtanteilen, Zapfensignale für reines und gemischtes Gelb; optional Fernrohr und Himmelsblau) | `physik/klasse-7/optische-phaenomene/` |
| Thermische Ausdehnung (Physik, Klasse 8, TF 3, drei Seiten: Längenausdehnung aus der Messreihe mit Fuge und Bimetall, Gasgesetze mit absolutem Nullpunkt und Kelvin-Skala aus der Geraden von Gay-Lussac bis zur allgemeinen Gasgleichung in zwei Schritten, Aggregatzustände mit Teilchenmodell, dem Nullpunkt als Stillstand der Teilchen, den Grenzen des Modells an Wasser und Gummi und optionaler Energiemulde) | `physik/klasse-8/thermische-ausdehnung/` |
| Dynamische Prozesse (Physik, Klasse 8, TF 4, Basiskonzept Wechselwirkung, drei Seiten: Körper in Bewegung mit Messreihe, Δt → 0 am Tacho, Pfeilen im Kästchenfeld und dem Weg als Dreiecksfläche; Wie Kräfte wirken mit dem Ball im Bus aus zwei Sichten, Federkraftmesser, F = m · a, Reibung, Gewichtskraft auf vier Himmelskörpern, Kräfteparallelogramm, zwei Skatern und einer Stahlscheibe, die im Magnetfeld abgelenkt wird; Werkzeuge erleichtern die Arbeit mit gleich großen Kraft-Weg-Rechtecken für Rampe, Hebel und Flaschenzug und einer Kiste, an der sich Kraft und Energie unterscheiden; optional Videoanalyse und Anhalteweg) | `physik/klasse-8/dynamische-prozesse/` |
| Atombau und ionisierende Strahlung (Physik, Klasse 9, TF 5, zwei Seiten: Streuversuch mit Trefferquote (r_K : r_A)², Atom aus Protonen, Neutronen und Elektronen bauen, Zählrohr mit Nullrate und fünf schwankenden Messungen, Absorber für α, β und γ, Uran-Radium-Reihe Schritt für Schritt in der Nuklidkarte, 400 Kerne beim Münzwurfzerfall, Energiedosis und Äquivalenzdosis an Zellen mit dichter und lockerer Spur, Früh- und Spätschäden auf der Dosisleiter, Strahlenschutz mit 1 : d², vier Funde mit der Radiokarbonmethode datieren, Strahlen, die sich nur im Tumor kreuzen, und ein Rechercheauftrag; Kernspaltung mit Massendefekt und E = Δm · c² vor der Fusion, Kettenreaktion als Baum, Abklingen des Abfalls; optional die Nacht von Tschernobyl Schritt für Schritt und der Gewinnfaktor Q von JET, NIF und ITER) | `physik/klasse-9/atombau-und-strahlung/` |
| Spannung und Induktion (Physik, Klasse 9, TF 6, drei Seiten: Elektrostatik mit Ballon und Pullover, Kraftpfeilen ~ Q₁ · Q₂, Spannung als Energie je Coulomb mit Wasseranalogie und Stromkreis mit beiden Richtungen; Induktion mit Spule als Stabmagnet und rechter Hand, Magnet mit zwei Geschwindigkeiten durch die Spule, Transformator mit Energiebilanz und Generator mit Wechselspannung ohne Sinus; Energie mit Energieflussdiagramm, Solaranlage Monat für Monat, Pumpspeicher, acht Haushaltsgeräten mit Stromkosten und CO₂-Messreihe) | `physik/klasse-9/spannung-und-induktion/` |
| Kosmos und Forschung (Physik, Klasse 9, TF 7, zwei Seiten: Erde auf ihrer Ellipse mit Uhrzeit in Mainz, Jahreszeiten durch die schräge Achse mit dem Breitenkreis im Licht, Lichtbündel von 1 m Breite auf dem Boden, Mondphasen aus zwei Sichten, Finsternisse mit maßstäblichen Schattenkegeln; Sonnensystem als Modell, Newtons Kanone mit gerechneter Flugbahn, Leiter der Entfernungen, Fernrohr aus kleinen Öffnungen mit wachsendem Sternhimmel, Lebenslauf der Sterne, Suche nach dem Neptun über die Störungen des Uranus als Weg der Erkenntnis, fünf Forschungsthemen für drei Arten Publikum; optional Urknall als rückwärts laufender Film und die Marsschleife in zwei Weltbildern) | `physik/klasse-9/kosmos-und-forschung/` |
| Wärmetransporte und ihre Beeinflussung (Physik, Klasse 10, TF 8, zwei Seiten: drei Wege der Energie als Bewegung in Stahlstab, Zimmerluft und Weltraum, Wand mit Temperaturverlauf und Dämmung, Strahlung mit Rettungsdecke, Erwärmungsgeraden, Mischen als gleich große Rechtecke, Thermoskanne, ein Prozessor, der mit und ohne Kühlkörper warm wird; springender Ball vor- und rückwärts, Teilchen im Kasten zum Abzählen, Energiefluss einer thermischen Maschine, Entropiebilanz, höchstmöglicher Wirkungsgrad als Rechtecke aus Temperatur und Entropie, Kühlschrank und Wärmepumpe als rückwärts laufende Maschine; optional der Versuch von Mayer und Joule und der Stirlingmotor) | `physik/klasse-10/waermetransporte/` |
| Gesetzmäßigkeiten im elektrischen Stromkreis (Physik, Klasse 10, TF 9, zwei Seiten: Ladungspunkte, die am Knoten auseinanderlaufen und wieder zusammenkommen, Spannung als Höhe über dem Stromkreis mit zwei Messspitzen, Kennlinien von Draht und Glühlampe, Draht und Wand mit demselben Muster, Leistung als Rechteck am Tauchsieder, Körperstrom auf einer Zehnerleiter mit Schutzleiter und FI-Schalter; Drahtstücke, die man in Reihe und parallel zusammenschiebt, Steckdosenleiste mit Sicherung und Kurzschluss; optional Supraleiter und Halbleiter und gemischte Schaltungen Schritt für Schritt) | `physik/klasse-10/stromkreis/` |
| Energiebilanzen und Wirkungsgrade (Physik, Klasse 10, TF 10, zwei Seiten: Wagen, dessen Bewegungsenergie als Rechteck F · s wächst, Achterbahn mit Energiekonten und Energielinie, Feder, die einen Ball hochschießt, Energiespeicher auf einer Zehnerleiter mit Lastwagen, Energiefluss einer Autofahrt bis alles entwertet ist; Leistung auf der Treppe als Steigung, realer Flaschenzug mit Reibung und schweren Rollen, Elektromotor, dessen Wirkungsgrad von der Last abhängt, Wirkungsgradketten, in denen man eine Stufe verbessert, Fernleitung mit vier Spannungen; optional Stabhochsprung und Flächen für Energie von der Sonne) | `physik/klasse-10/energiebilanzen/` |
| Sensoren im Alltag (Physik, Klasse 10, TF 11, zwei Seiten: Frequenzleiter mit den Hörbereichen von Tieren, Signalkette Station für Station neben dem eigenen Körper, Heißleiter mit Kennlinie, Spannungsteiler als geteilter Balken, Lampe, die in der Dämmerung mit zwei Schwellen schaltet, Signal, das abgetastet und in Stufen geteilt wird; Mikrofon mit Membran und Spule, fünf Erfindungen vom ersten Telefon bis zum Chip am selben Klang, Touchscreen mit gewichtetem Mittel, Kamera aus Pixeln, die wie Eimer voll werden, Masse an Federn als Lagesensor, Wetterstation an einem Tag mit Kaltfront, Einparkhilfe mit Echo, Rauchmelder mit Fehlalarmen und übersehenen Bränden, Steckbrief in fünf Fragen; optional der Dehnungsmessstreifen) | `physik/klasse-10/sensoren/` |
| Praxis und Forschung (Physik, Klasse 10, TF 12, zwei Seiten: Zeigermessgerät mit drei Messbereichen in Reihe und parallel, Komma, das mit dem Vorsatz wandert, während die Ziffern stehen bleiben, 30 gestoppte Schwingungen mit zufälliger und systematischer Abweichung, drei Hypothesen am Pendel, Ausgleichsgerade mit Ausreißer, Messwerte auf drei Arten aufgetragen, ein Stoß, den der Computer verpasst, acht Sätze für ein Protokoll; fairer Vergleich mit zwei Teebechern, Feder bis über die Elastizitätsgrenze, Auftrieb mit Überlaufgefäß, Solarzelle mit Streulicht und Nullmessung, Mischungstemperatur mit und ohne Becher, fünf Projekte in sechs Schritten; optional die Fallbeschleunigung mit dem Handy) | `physik/klasse-10/praxis-und-forschung/` |

## Arbeitsablauf für eine neue Seite

Die Reihenfolge ist nicht beliebig — jeder Schritt fängt Fehler, die der nächste
sonst teuer macht:

1. **Vorbild lesen.** Die nächstverwandte fertige Seite öffnen und ihren Aufbau
   übernehmen, statt einen eigenen zu erfinden.
2. **Didaktische Reihenfolge festlegen.** Was baut auf was auf? Keine Herleitung
   darf auf eine spätere vorgreifen (§ 1). Diese Entscheidung zuerst treffen —
   sie bestimmt den Rest.
3. **Seite bauen:** HTML-Gerüst, Zeichnungen, Bilanzen, Kontrollfragen,
   Vernetzung, Formelsammlung, Aufgaben.
4. **Im Browser ansehen** — hell **und** dunkel, jede Zeichnung an mehreren
   Reglerstellungen, mit Blick auf Beschriftungen (§ 2). Skriptfehler prüfen.
5. **Im Menü anmelden** (§ 4) und die fachliche Prüfung schreiben (§ 6).
6. **Streuungsschranken messen** und eintragen (§ 6).
7. **Die Prüfung selbst prüfen**: Mutation einbauen, nachsehen, ob sie anschlägt,
   zurücksetzen (§ 6).
8. **Gesamtlauf** — und währenddessen nichts anfassen.
9. **Commit und Push** (§ 8).

### Pflichtenheft: Was jede neue Lernseite mitbringt

Diese Liste fasst zusammen, was der Projektinhaber für die bisherigen Seiten verlangt hat — „wie bei
den letzten Seiten“ heißt: alles davon. Fehlt ein Punkt, ist die Seite nicht fertig.

* **Inhalt wie im Lehrbuch**, in einer Reihenfolge ohne Vorgriff (§ 1) und ohne Stoff aus späteren
  Jahrgängen. In der Physik der Klassen 7–10 ist der Lehrplan Rheinland-Pfalz verbindlich
  (`physik/lehrplan-7-10.md`, § 5). Für MSS 13 (Stochastik) gilt die Darstellung und Schreibweise von **Bigalke/Köhler**
  in erster Linie, die von **Fundamente der Mathematik** daneben, wo sie abweicht (Kasten
  `notation-box`, z. B. B(n; p; k) neben B<sub>n;p</sub>(k)). Die Seite **nennt Bigalke/Köhler
  nicht** im Text — kein „Bigalke/Köhler legen … hin“, auch nicht in der Formelsammlung (Vorgabe
  des Projektinhabers; in den Hinweisen für Lehrkräfte steht das Buch unter „Literatur“).
  **Ausgenommen ist der Kasten mit den Schreibweisen** (`notation-box`): Dort darf das Buch neben
  „Fundamente“ und „auch üblich“ stehen (Entscheidung des Projektinhabers). Die Themen 1–5 der
  Wahrscheinlichkeitsrechnung tun das mit dem Spaltenkopf „Bigalke/Köhler“, und ihre Prüfungen
  verlangen den Namen dort — diese Kästen sind kein Verstoß und werden nicht „aufgeräumt“. Überall
  sonst — Fließtext, Hinweise, Musterlösungen, Formelsammlung samt Überschrift — steht der Name nicht;
  `tests/mss13/test-buchname.js` liest dafür jede MSS-13-Seite ohne den Kasten, jedes Skript ohne
  Kommentare und jede MSS-13-Formelsammlung als Quelle und als PDF.
* **Regeln werden begründet, nicht gesetzt.** Eine Bedingung wie die Laplace-Bedingung σ > 3 bekommt
  ihren eigenen beweglichen Abschnitt, der zeigt, *warum* sie gilt (Normalverteilung, Abschnitt 4:
  μ ± 3σ muss zwischen 0 und n passen, umgeformt σ ≥ 3 · p und σ ≥ 3 · (1 − p)) — und die Prüfung
  rechnet die Begründung für alle Reglerwerte nach.
* **Jede Herleitung beweglich** und kleinschrittig (§ 2): Regler, die eine Bewegung Schritt für
  Schritt durchfahren, eine Bilanz, die jede Zwischenstellung nachrechnet, und ein Text, der sagt,
  was gerade geschieht. Zahlen in Bilanzen und Beschriftungen tragen **die Stellenzahl, mit der
  gerechnet wird** — „φ(−1,49) ≈ 0,1313“ war falsch, gerechnet war φ(−1,4907).
* **Anschaulich, beweglich, mit Beispielen** (Vorgabe des Projektinhabers): Wo es sinnvoll möglich ist, wird der Anteil an
  Anschaulichkeit, dynamischen Erarbeitungen und Beispielen erhöht — ein Graph, an dem man abliest, statt eines Satzes, der es
  behauptet; ein Regler, der die Sekante zur Tangente zieht, statt eines Standbilds. Das gilt auch beim Überarbeiten: Fehlt einem
  Erarbeitungsabschnitt das durchgerechnete Beispiel (`beispiel-box`, auf den x.2-Seiten der MSS 11 auch der Rechenweg in
  `.rechenweg-box`), kommt es dazu, und die Prüfung rechnet seine Zahlen nach (für die Analysis `tests/mss11/test-beispiele.js`,
  das auch verlangt, dass kein Abschnitt außer der Stolperstelle ohne Beispiel bleibt). Arbeitsblätter zeigen mindestens einen
  Graphen. Grenzen: Eine Stolperstelle ist selbst ein Beispiel, und Bewegung um ihrer selbst willen lenkt ab.
* **Je Abschnitt eine Kontrollfrage** (§ 4), Kästen für Merksatz, Beispiel und typischen Fehler.
* **Jede Größe und Einheit erklärt, bevor sie gebraucht wird** — auch in Reglerbeschriftungen, Bilanzen und
  Achsen: ϑ (Theta), m/s, Q, kJ … (Vorgabe des Projektinhabers). Die Bilanz eines Widgets steht im Quelltext
  vor dem Merkkasten darunter; wer die Größe erst dort erklärt, ist zu spät. Die Physikprüfungen verlangen das
  über `groessen` in `pruefeGeruest()`.
* **Erst vermuten, dann messen** (Vorgabe des Projektinhabers, vorerst nur Physik; gebaut in TF 1, die übrigen Einheiten folgen, wenn er es
  wünscht): An zwei bis drei Stellen je Seite, an denen eine echte Fehlvorstellung kippen kann, wählt man zuerst eine Vermutung und prüft sie
  dann im beweglichen Bild; der Merksatz steht im Aufklappteil darunter (§ 4, „Erst vermuten, dann messen“).
* **Optionale Inhalte** gestrichelt, Überschrift sichtbar, der Rest eingeklappt — auf der Seite, in der
  Formelsammlung und auf dem Arbeitsblatt gleich (§ 4, „Optionale Inhalte“).
* **Grund- und Leistungskurs auf einer Seite** (alle Themen der MSS 13, in der MSS 11 die Themen 2.2, 3.2 und 4.2): Was nur der Leistungskurs braucht, steht in
  eigenen, **eingeklappten** Abschnitten mit der Kursmarke „LK“, violett umrandet — auf der Seite, an den Übungsaufgaben
  und in der Formelsammlung gleich; kein Grundkurs-Abschnitt baut darauf auf (§ 4, „Inhalte nur für den Leistungskurs“).
* **Seitenende in fester Reihenfolge:** Vernetzung, Formelsammlung, Übungsaufgaben,
  Selbsteinschätzung (§ 4).
* **Übungsaufgaben auf vier Stufen**, gleich viele je Stufe (Grundwissen und Klasse 8: zwei,
  MSS: vier; MSS 13, Themen 1–6: fünf, davon eine LK), jede einem Abschnitt zugeordnet, mit Tipps, Fehlerhinweisen und Musterlösung, bei
  Umkehraufgaben mit Probe (§ 5). Wo Tabellenwerte im Spiel sind (Φ, Binomialverteilung), sind die
  Zahlen so gewählt, dass Tabelle und Rechner dasselbe liefern, und beide werden anerkannt.
* **Formelsammlung als zweiseitiges PDF** (A4 quer), deren Figuren und Tabellen ein Skript rechnet
  und dabei selbst prüft (`tools/formelsammlung/README.md`); Gleichungen im Text rechnet es ebenfalls
  nach (Vorbild `tm-svgs.py`). Griechische Buchstaben in Überschriften
  stehen in `<span class="gr">`: Die Überschriften sind in Großbuchstaben gesetzt, und aus φ würde
  Φ, aus μ ein Μ, aus π ein Π.
* **Hinweise für Lehrkräfte** in einer eigenen Datei nach dem festen Bauplan (§ 4).
* **Wortspeicher und Auswahllisten gemischt:** Auf Arbeitsblättern steht, was zum Einsetzen oder Zuordnen angeboten wird, nie in der
  Reihenfolge der Lösung (§ 4, „Wortspeicher zu Lückentexten“).
* **Menükarte** mit Titel (und Symbol), `hidden` und `data-section` (§ 4).
* **Eigene fachliche Prüfung**, die unabhängig nachrechnet und die Zeichnungen aus dem SVG
  zurückliest (§ 6); Streuungsschranken gemessen; **Gegenproben über alle Prüfteile** (Zeichnung,
  Bilanz, Reglergrenzen, Kontrollfragen, Aufgaben, Gerüst, Dunkelmodus), und jede, die nicht
  anschlägt, führt zu einer neuen Prüfung.
* **Screenshots** hell und dunkel an mehreren Reglerstellungen angesehen (§ 2).
* **CLAUDE.md und `tests/README.md` nachgezogen**, wenn neue gemeinsame Bausteine entstehen.
* **Gesamtlauf grün auf genau dem gepushten Stand, dann Pull Request und Merge** (§ 8).

---

## 1. Der oberste Grundsatz

**Eine Seite darf nie etwas behaupten, was sie nicht zeigt.**

Daraus folgt alles Weitere. Eine Zeichnung, die „A = g · h" schreibt und eine
Figur mit anderem Flächeninhalt zeichnet, ist schlimmer als gar keine Zeichnung:
Sie bringt jemandem etwas Falsches bei, der keine Möglichkeit hat, es zu merken.
Deshalb rechnet die Prüfung jede angezeigte Zahl unabhängig nach und liest jede
Zeichnung aus dem gezeichneten SVG zurück.

Zwei Folgerungen, die oft übersehen werden:

* **Kein Vorgriff.** Eine Herleitung darf nur benutzen, was vorher schon
  hergeleitet wurde. Auf der Flächeninhalte-Seite steht das Dreieck vor dem
  Parallelogramm, also wird es durch Ergänzen zum *Rechteck* hergeleitet — der
  sonst übliche Weg über das Parallelogramm wäre ein Zirkelschluss. Die Prüfung
  wacht darüber (`test-flaecheninhalte.js`, Abschnitt `geruest`).
* **Kein Stoff aus späteren Jahrgängen.** Wo eine schräge Länge als Zahl
  gebraucht wird, der Satz des Pythagoras aber noch nicht dran ist, steht
  „gemessen" daran — und die Prüfung verlangt dieses Wort.

## 2. Bewegung statt Standbild

Jede Herleitung bewegt wirklich etwas: Das abgeschnittene Dreieck wandert, die
Kopie dreht sich, die Reststücke klappen ein. Ein Standbild *behauptet*, die
Flächen seien gleich; eine Bewegung, bei der kein Stück verschwindet und keines
dazukommt, *zeigt* es.

Technisch heißt das: Die Bewegung muss **starr** sein. Jedes bewegte Teil behält
in jeder Zwischenstellung seinen Flächeninhalt, und die Prüfung misst das an
mehreren Reglerstellungen nach — nicht nur am Anfang und am Ende.

Die Bühne wird über `buehneAuto(breite, maxHoehe, punkte)` aufgespannt und
bekommt die **gesamte Bewegungsspur** mitgegeben (`drehSpur()`), sonst ragt ein
gedrehtes Teil auf halbem Weg aus dem Bild und sieht aus, als wäre es
zerschnitten. Die Breite steht fest, die Höhe ergibt sich aus dem Inhalt — sonst
springt die Zeichnung beim Ziehen am Regler seitlich weg.

**Beschriftungen kollidieren, und zwar zuverlässig.** Zwei Maße auf halber Höhe
liegen übereinander; ein Maß am linken Rand wird abgeschnitten, weil `mass()`
mittig ausrichtet. Beides fällt in keiner Prüfung auf — nur im Bild. Deshalb
gehört zu jeder neuen Zeichnung ein **Blick auf einen Screenshot**, und zwar an
mehreren Reglerstellungen (Anfang, Mitte, Ende der Bewegung; Regler an beiden
Anschlägen). Ausweichen durch Versatz in Bildpunkten, und der Grund gehört als
Kommentar daneben, sonst wird er später „aufgeräumt".

## 3. Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten

Aus Koordinaten käme `15.749999999999998` heraus, und die Bilanz behauptete dann
etwas anderes als die Formel. Die Zeichnung ist Anzeige, nicht Rechengrundlage.

Ausgabe immer über den `num()`-Helfer der Seite (deutsche Schreibweise,
`toLocaleString("de-DE")`), gerundet **vor** der Ausgabe, damit `−0,0001` nicht
als „−0" erscheint. Für „=" gegen „≈" gibt es `zeichen()`: Entscheidend ist, ob
die Anzeige den Wert mit der gewählten Stellenzahl genau trifft — nicht, ob er
ganzzahlig ist.

### Regler lügen nicht

Wo ein Reglerwert eingeschränkt werden muss, wird er über
`begrenzt(id, wert, min, max)` begrenzt — und das **schreibt den Wert in den
Regler zurück**. Ein Regler darf nie auf 5 stehen, während mit 4 gerechnet wird.

`test-alle-themen.js` prüft das für jeden Regler jeder Grundwissen-Seite: Springt
ein Regler über einen Wert hinweg, muss das Sprungziel selbst einstellbar sein
und **dasselbe Bild** ergeben, als hätte man es direkt gewählt. Und derselbe
Reglerwert muss zweimal dieselbe Anzeige liefern.

Solche Grenzen sind oft **geometrisch notwendig**, nicht kosmetisch: Beim
Mittellinien-Widget der Flächeninhalte klappt das Abtrennen unten nur, solange
beide Schenkel nach innen fallen (`0 ≤ Versatz ≤ a − c`); bei negativem Versatz
läge das überstehende Stück oben, und die Zeichnung zählte ein Stück doppelt.
Wo eine Grenze aus der Sache folgt, ist es oft besser, den Regler einen
**Anteil** einstellen zu lassen statt einer absoluten Länge — dann trifft er den
gültigen Bereich immer genau, bei jeder Figur.

## 4. Aufbau einer Seite

### Der Rahmen

Jede Lernseite trägt denselben Rahmen — Brotkrumenpfad, Kopf, `main`, Fußzeile:

```html
<nav class="breadcrumb">…<span class="sep">/</span>… aktueller Titel</nav>
<header class="page-header"><h1>…</h1><p>Ein Selbstlernpfad: …</p></header>
<main class="menu-main"> … die Abschnitte … </main>
<footer class="site-footer">
  <p><a href="../index.html">Zurück zu …</a></p>
  <p><a href="…/haftungsausschluss.html">Haftungsausschluss</a></p>
</footer>
```

Der Haftungsausschluss steht auf **jeder** Seite; die Brotkrumen enden ohne
Verweis beim eigenen Titel.

### Eine neue Seite anmelden

Eine Seite, die in keinem Menü steht, findet niemand. Sie gehört in die
`index.html` des übergeordneten Verzeichnisses als Karte:

```html
<a class="menu-card" data-section="klasse-8" href="neue-seite.html" hidden>
  <h2>7. Titel</h2>
</a>
```

Menükarten tragen **nur den Titel**, keinen Untertitel (Vorgabe des
Projektinhabers); `test-seiten-gesamt.js` lehnt `<br>`, `<small>` und weiteren
Text in einer Karte ab. Erlaubt sind das Symbol (`menu-icon`) und eine
Kursmarke im Titel.

`hidden` und `data-section` sind beide **nötig**: `assets/access-gate.js` blendet
nur die Karten ein, deren Bereich auf der Startseite freigeschaltet wurde. Fehlt
`data-section`, bleibt die Karte für immer unsichtbar; fehlt `hidden`, ist sie
schon vor der Freischaltung zu sehen. (Das ist eine Navigationshilfe, kein
Zugriffsschutz — jede Seite bleibt über ihre Adresse erreichbar.)

### Zugangscodes

Freigeschaltet wird auf der Startseite mit einem vierstelligen Code, der jeden Monat wechselt
(Vorgabe des Projektinhabers). Er enthält das **Fach** und die **Klasse**:

> **Code = letzte vier Ziffern von (Jahr + Klasse × Fach) × Monat**
>
> Beispiel: Physik Klasse 8 im November 2026 → (2026 + 8 × 2) × 11 = 22462, Code **2462**.

* **Fach** ist die Menü-Nummer auf der Startseite: Mathematik 1, Physik 2, NaWi 3, MINT 4.
  Für ein **ganzes Fach** fällt die Klasse weg: (Jahr + Fach) × Monat. Der Fach-Code schaltet
  alle Klassen des Fachs mit frei (`bundle`), ein Klassen-Code seine Klasse und die Fach-Karte
  der Startseite, damit es einen Klickweg gibt.
* **Klasse** ist die Jahrgangsstufe: 8, 10, MSS 11/12/13 als 11/12/13, Grundwissen 5–10 als 510.
  Mathematik hat die Fachnummer 1, ihre Klassen-Codes sind deshalb dieselben wie vor der
  Einführung des Fachs ((Jahr + 8 × 1) × Monat für Klasse 8).
* **Sonderzahlen:** 15 schaltet alles frei und als einziger Code die Hinweise für Lehrkräfte;
  0 sind die Office-Tools.
* **Eine neue Klasse eines Fachs** bekommt auf der Startseite einen Eintrag in `SECTIONS` mit
  `fach` und `klasse` (die Kennzahl Klasse × Fach rechnet die Seite daraus) und einen eigenen
  Bereich: `<fach>-klasse-<n>` (bisher `physik-klasse-7` mit 7 × 2 = 14, `physik-klasse-8`, `physik-klasse-9` mit 9 × 2 = 18 und `physik-klasse-10` mit 10 × 2 = 20; die Mathematik-Bereiche heißen aus
  Altbestand `klasse-8`, `mss11` …). Alle Menükarten **unterhalb** der Fach-Karte tragen dann
  diesen Bereich in `data-section`; die Fach-Karte auf der Startseite behält den Fach-Bereich.
* **Keine Kennzahl doppelt:** Zwei Bereiche mit derselben Kennzahl hätten jeden Monat denselben
  Code. Physik Klasse 6 ergäbe 6 × 2 = 12 wie MSS 12, NaWi Klasse 5 ergäbe 15 wie „alles“ — dann
  bekommt die neue Kombination eine andere, freie Kennzahl, und der Kommentar über `SECTIONS`
  sagt, warum. `tests/test-zugangscodes.js` rechnet die Codes unabhängig nach, lehnt doppelte
  Kennzahlen ab und prüft im Browser, dass jeder Code genau seine Bereiche freischaltet und der
  Weg bis zu den Seiten sichtbar wird.

### Hinweise für Lehrkräfte

Was nur Lehrkräfte sehen sollen — Konzept, Didaktik, Zeitbedarf, vor allem aber alles, was einen
Lösungsweg verrät („Der Brunnen: drei Mittelsenkrechte“, der Lösungssatz eines Rätsels) —, steht
**nie im Quelltext der Seite**, sondern in einer eigenen Datei daneben (`raetsel-lehrkraefte.html`,
`lehrkraefte.html`; ein Bruchstück ohne `<html>`, mit `<span class="lehrkraft-marke">` in der
Überschrift). Die Seite trägt nur einen leeren Platzhalter und bindet das Skript ein:

```html
<section class="card" data-lehrkraft="raetsel-lehrkraefte.html" hidden></section>
<script src="../../../assets/lehrkraft.js"></script>
```

`assets/lehrkraft.js` lädt die Datei nur, wenn auf der Startseite der Code für alle Bereiche (15)
eingegeben wurde — er setzt `"lehrkraft"` in `uplant-access`; kein anderer Code tut das. Versteckt
im Seitentext wäre der Inhalt über „Seitenquelltext anzeigen“ lesbar gewesen. Das bleibt trotzdem
ein Sichtschutz, kein Zugriffsschutz: Die Datei ist über ihre Adresse erreichbar, und das
Repository ist öffentlich. `test-lehrkraft.js` findet neue Platzhalter selbst und schlägt an,
sobald „Lehrkr…“ wieder im Text einer Seite steht.

**Jede Lernseite unter `mathematik/` hat solche Hinweise** (Seitenkopf, keine Menükarten — so
erkennt die Prüfung eine Lernseite; fehlt der Platzhalter, schlägt sie an). Die Bruchstücke heißen
`lehrkraefte.html` neben einer `index.html`, sonst `<name>-lehrkraefte.html`, und folgen einem
festen Bauplan in `<details class="lk-hinweise">`: **Einordnung** (Klassenstufe, Lehrplan
Rheinland-Pfalz, Bildungsstandards, mit Verweis auf beide Dokumente), **Didaktischer Kern der
Seite**, **Grundvorstellungen**, **Typische Fehlvorstellungen — und wo die Seite ansetzt**,
**Vorschlag für den Unterricht** (Phasen nach den Kernprozessen Anknüpfen, Erkunden, Ordnen,
Vertiefen), **Differenzierung**, **Diagnose und Rückmeldung**, **Literatur und Material**. Auch hier
gilt der oberste Grundsatz: Schreibt ein Bruchstück „Achtung-Kasten in Abschnitt 3“, „die
Stolperstelle“ oder „die Selbsteinschätzung“, prüft `test-lehrkraft.js`, dass die Seite genau das
hat. Wer eine Seite umbaut oder Abschnitte umnummeriert, zieht die Hinweise mit.

**Arbeitsblatt zur Lernkontrolle** (bisher die fünf Termseiten der Klasse 8, Vorgabe des
Projektinhabers): Unter „Diagnose und Rückmeldung“ bieten die Hinweise ein Arbeitsblatt
(`<seite>-arbeitsblatt.pdf`) und ein Lösungsblatt (`<seite>-arbeitsblatt-loesung.pdf`) zum
Herunterladen an. Das Arbeitsblatt prüft, ob die Inhalte und Methoden der Seite bearbeitet und verstanden
wurden:
* **Format:** DIN A4 hoch, genau eine Seite. Die Kopfzeile ist schmal und klein und nennt nur Thema und
  Titel der Seite und einen Platz für das Datum.
* **Platz:** Er ist ganz genutzt. Jede Aufgabe endet in einem Kästchenfeld, das den Rest der Seite nach
  Gewicht aufnimmt.
* **Aufgaben:** Aufgabe k gehört zu Abschnitt k und benutzt dessen Darstellung (Muster, Rechenbaum,
  Kacheln, Rechteck, Flächenmodell …). Dazu kommt „Finde den Fehler“ mit den typischen Fehlern aus den
  Achtung-Kästen.
* **Lösungsblatt:** Es nennt zu jeder Aufgabe den typischen Fehler und den Abschnitt (und Achtung-Kasten),
  der zu wiederholen ist.

Gebaut wird wie eine Formelsammlung, gerechnet und selbst geprüft (`tools/arbeitsblatt/README.md`);
`tests/klasse-8/test-terme-arbeitsblaetter.js` rechnet unabhängig nach, liest die Figuren zurück, misst
das Layout und verlangt, dass die PDFs auf dem Stand des Skripts sind.

**Wortspeicher zu Lückentexten** (Vorgabe des Projektinhabers, gilt für jedes Arbeitsblatt, auch für künftige): Die Reihenfolge der
Begriffe im Kasten entspricht **nicht** der Anordnung der Lücken — sonst schreibt man sie nur der Reihe nach ab. Das heißt genau: In
keinem Lückentext stehen die Lösungen im Kasten in der Reihenfolge der Lücken; Lösungen zweier aufeinanderfolgender Lücken stehen
nicht nebeneinander, auch nicht vertauscht; der Kasten beginnt nicht mit der ersten und endet nicht mit der letzten Lösung; und nur
etwa die Hälfte aller Wortpaare steht richtig herum, damit er auch rückwärts gelesen nicht hilft. Dasselbe gilt für Begriffe, mit
denen eine Abbildung beschriftet wird. `begriffe_kasten()` in `tools/arbeitsblatt/ta-arbeitsblaetter.py` mischt nach diesen Regeln
und bekommt dafür alle Lückentexte des Blatts in ihrer Reihenfolge; die Liste `begriffe` darf im Skript also geordnet stehen.
**Ebenso jede Liste im Aufgabentext, aus der ausgewählt oder zugeordnet wird** (Vorgabe des Projektinhabers): Die Schritte einer
Umformung („Terme vereinfachen“, Aufgabe 4) stehen gemischt da, und der Text sagt, dass sie durcheinander stehen. Dafür gibt es
`auswahl()` — sie bekommt die Einträge in der Reihenfolge, in der sie auf dem Blatt einzutragen sind, sonst mischt sie an der Lösung
vorbei; beides steht in `tools/arbeitsblatt/mischen.py`, wer einen Wortspeicher auf anderem Weg setzt, benutzt
`mische_begriffe()` von dort. `tests/test-wortspeicher.js` findet neue Blätter selbst, prüft die Reihenfolge auch im PDF und schlägt
an, wenn eine Aufzählung im Aufgabentext ohne `auswahl()` dieselbe Reihenfolge hat wie die Lösung.

**Arbeitsblätter mit Lösungen der Physik** (Einheit Thermische Ausdehnung, Vorgabe des Projektinhabers mit eigener Vorlage
für die Aggregatzustände): Arbeitsblatt über **zwei** Seiten A4 hoch (Aggregatzustände seit den Grenzen des Teilchenmodells drei), Lösungen über eine; Fachbegriffe zum Einsetzen, nummerierte
Aufgaben mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten und Hinweise zum Nachschlagen. Blatt 1 setzt die
Vorlage um (Zahlenwerte wie auf der Seite, Eisen mit 1538 °C und 2862 °C), Blatt 2 und 3 folgen ihr für Längenausdehnung und
Gasgesetze mit je einer Aufgabe zu jedem Abschnitt. Gebaut von `tools/arbeitsblatt/ta-arbeitsblaetter.py` (liest die Tabellenwerte
aus den Seiten, rechnet jede Zahl), geprüft von `tests/physik/test-arbeitsblaetter.js`. Verweise nach außen nur, wenn sie geprüft
sind (`GEPRUEFTE_LINKS`); sonst verweisen die Blätter auf die Abschnitte des Lernpfads.

**Arbeitsblätter der Wahrscheinlichkeitsrechnung** (MSS 13, alle acht Themen, Vorgabe des Projektinhabers: „Aufgabenblätter unter
den didaktischen Hinweisen“): der Bauplan der Lernkontrolle, aber das Arbeitsblatt über **zwei** Seiten A4 hoch (fünf bis zehn
Abschnitte, Bäume, Tafeln, Histogramme), das Lösungsblatt über eine oder zwei; die Dateien heißen `arbeitsblatt.pdf` und
`arbeitsblatt-loesung.pdf` neben der `index.html`. Grund- und Leistungskurs stehen wie auf der Seite auf einem Blatt: Die Aufgaben
zu den LK-Abschnitten folgen auf die Grundkurs-Aufgaben, violett mit der Marke „LK“; „Finde den Fehler“ steht am Schluss und fragt
nur Grundkurs-Stoff ab. Jede Zahl ist eine benannte Rechnung (`w`, `wb`, `fw` in `tools/arbeitsblatt/st-arbeitsblaetter.py`), jede
Auswertung nennt Abschnitt und — wo es ihn gibt — den Achtung-Kasten, und jeder Achtung-Kasten der Seite kommt in einer Auswertung
vor. Geprüft von `tests/mss13/test-arbeitsblaetter.js` (eigene Rechenwege, Figuren zurückgelesen, Vorgriff, PDFs aktuell). Wer eine
Seite der MSS 13 umbaut (Abschnitte, Achtung-Kästen), lässt diese Prüfung mitlaufen und baut die Blätter neu.

**Arbeitsblätter der Analysis** (MSS 11, alle acht Lernpfade, Vorgabe des Projektinhabers „Arbeitsblätter … prüfen“): derselbe
Bauplan, über **zwei** Seiten A4 hoch, für 2.1 und 2.2 (17 und 15 Abschnitte) über **drei**. Eine Aufgabe darf zwei oder drei
**benachbarte** Abschnitte zusammenfassen, jeder Abschnitt gehört zu genau einer Aufgabe, und die Überschrift nennt sie
(„Abschnitte 6, 7“). Die Leistungskursabschnitte stehen in der MSS 11 zwischen den Grundkursabschnitten; ihre Aufgaben stehen
deshalb an derselben Stelle, violett mit „LK“, und mischen nie Grund- und Leistungskurs. Funktionen stehen als Term der Rechnung
neben ihrer Anzeige (`fn()`), Gleichungen als geprüfte Beziehung (`gl()`: gleich, Ableitung, Stammfunktion, Tangente, Normale),
Graphen werden aus denselben Termen gezeichnet (`tools/arbeitsblatt/an-arbeitsblaetter.py`). Geprüft von
`tests/mss11/test-arbeitsblaetter.js`: Jede Anzeige wird mit dem eigenen Termleser gelesen, jede Zahl ohne die angegebene
Ableitung oder Stammfunktion nachgerechnet (numerisch ableiten, adaptive Simpsonregel, Regula falsi), jeder Graph aus dem SVG
zurückgelesen; die x.1-Blätter benutzen weder e- noch ln- noch Winkelfunktionen. Wer eine Seite der Analysis umbaut, lässt diese
Prüfung mitlaufen und baut die Blätter neu (`node tools/arbeitsblatt/blatt.js an`).

### Selbsteinschätzung

Als **letzter Abschnitt, nach den Übungsaufgaben,** steht auf jedem Lernpfad (Grundwissen,
Klasse 8, MSS — nicht auf den Rechnern für Dreiecke und Lagebeziehungen; Rätsel und Faktencheck
haben ihre eigene je Fall) ein Abschnitt `sec-selbsteinschaetzung`: dieselben Ziele wie in „Worum
geht es hier?“, als Ich-kann-Sätze, jeder mit dem Abschnitt, in dem er erarbeitet wird (die
MSS-Seiten: ein Satz je Abschnitt). Er steht hinter den Aufgaben, weil er sie auswertet:
`assets/selbsteinschaetzung.js` schreibt auf der ganzen Seite mit, ob jede Kontrollfrage **beim
ersten Versuch** stimmte (Klick-Lauscher auf `.quiz-opt`, danach `.quiz-feedback ok/err`) und wie die
Übungsaufgaben ausgingen (Ereignis `uplant:aufgabe`, siehe § 5). Neben jedem Satz steht das; ein
Abschnitt mit falscher Kontrollfrage oder ungelöster Aufgabe kommt auch ohne 🤔 auf die
Wiederholungsliste, ein 😀 dazu wird als Widerspruch benannt, und zu wiederholenden Abschnitten
folgen Voraussetzungen aus früheren Themen — die Verweise auf andere Seiten, die **in** diesen
Abschnitten stehen, ersatzweise die aus „Du brauchst …“. Kontrollfragen in einem `.optional-teil`
zählen nicht. Alle Seiten schreiben die Sätze ins HTML und binden das Skript ein:

```html
<section class="card" id="sec-selbsteinschaetzung">
  <h2>Wie sicher bist du? — Selbsteinschätzung</h2>
  <p>…</p>
  <ul class="se-liste">
    <li data-abschnitt="sec-satz">Ich kann den Satz des Pythagoras anwenden: a² + b² = c².</li>
  </ul>
  <div class="se-auswertung event-result" aria-live="polite"></div>
</section>
<script src="../../../../assets/selbsteinschaetzung.js"></script>
```

Kommt ein Ziel in „Worum geht es hier?“ dazu, gehört auch ein Ich-kann-Satz dazu —
`test-selbsteinschaetzung.js` vergleicht die Anzahl (außer auf den MSS-Seiten) und spielt Kontrollfrage,
Aufgabenergebnis, Widerspruch und Zurücksetzen auf jeder Seite durch.

### Die Abschnitte

```html
<section class="card" id="sec-…">      <!-- ein Erarbeitungsschritt -->
  <h2>…</h2>
  <p>…</p>
  <div class="widget">                  <!-- die bewegliche Zeichnung -->
    <div class="btn-row"><label>… <input type="range" id="xx-…"> <span id="xx-…-anzeige"></span></label></div>
    <div class="th-wrap" id="xx-mount"></div>
    <div class="th-bilanz" id="xx-bilanz"></div>   <!-- die nachgerechnete Bilanz -->
    <div id="xx-text" class="event-result"></div>  <!-- was gerade zu sehen ist -->
  </div>
  <div class="wissen-box">…</div>       <!-- Merksatz, rot -->
  <div class="beispiel-box">…</div>     <!-- durchgerechnet, grün -->
  <div class="achtung-box">…</div>      <!-- typischer Fehler -->
  <p class="hinweis-box">💡 …</p>       <!-- Vertiefung -->
  <div class="formula-block">…</div>    <!-- freistehende Formel -->
  <div class="quiz" id="quiz-…"></div>  <!-- Kontrollfrage zu DIESEM Abschnitt -->
</section>
```

Feste Reihenfolge am Seitenende: **Vernetzung** (`sec-vernetzung`,
`<ul class="vernetzung-liste">` mit „Baut auf" / „Führt weiter zu"), dann
**Formelsammlung** (`sec-formelsammlung`), dann **Übungsaufgaben**
(`sec-uebungen` mit einem leeren Mount-`div`), zuletzt die **Selbsteinschätzung**
(`sec-selbsteinschaetzung`).

### Optionale Inhalte

Was ein Zusatz für Neugierige ist, wird überall gleich gestaltet (Vorgabe des Projektinhabers, gemeinsam in
`assets/site.css`): **gestrichelt** umrandet, die **Überschrift** mit `<span class="optional-marke">optional</span>`
bleibt stehen, darunter ein kurzer Hinweis zum Überspringen, und **alles Weitere ist eingeklappt**:

```html
<section class="card optional-teil" id="sec-bindung">          <!-- ganzer Abschnitt; ein Teil: <div class="optional-teil"> -->
  <h2>4. Bindungsenergie <span class="optional-marke">optional</span></h2>
  <p class="optional-hinweis">… Du kannst ihn überspringen … — nichts Späteres baut darauf auf.</p>
  <details class="optional-inhalt">
    <summary><span class="auf">Abschnitt aufklappen</span><span class="zu">Abschnitt zuklappen</span></summary>
    … Text, Widget, Kästen, Kontrollfrage …
  </details>
</section>
```

* **Nichts Späteres baut darauf auf** — auch keine andere Seite. Wo Pflichtstellen (Vernetzung, „Du brauchst …“,
  Formelsammlungstext) Stoff eines optionalen Abschnitts nennen, sagt derselbe Satz „optional“; die
  Physikprüfungen suchen das über `nurOptional`. Eine Pflichtaufgabe gehört nie zu einem optionalen Abschnitt.
* Das **Ziel** in „Worum geht es hier?“ und der **Ich-kann-Satz** eines optionalen Abschnitts tragen die Marke am
  Ende; Kontrollfragen darin zählen in der Selbsteinschätzung nicht.
* **Übungsaufgaben** zu einem optionalen Abschnitt markiert `mathematik/aufgaben.js` selbst (gestrichelt, Marke,
  Hinweis — nicht eingeklappt, sie wurden ja über Thema und Stufe gewählt); der Sprung „Gleich üben“ steht im
  eingeklappten Rest.
* **Formelsammlung:** `<div class="box optional">` mit der Marke in der Überschrift (gestrichelt). **Arbeitsblatt:**
  `aufgabe(…, optional=True)`, gestrichelt mit Marke, hinter allen Pflichtaufgaben; das Lösungsblatt trägt die Marke
  ebenso.
* Geprüft über `pruefeOptionalerTeil()` aus `tests/lib/seite.js` (gestrichelt ringsum, Marke sichtbar, Rest beim Laden
  eingeklappt, ein echter Klick klappt auf); Prüfungen, die an den Inhalt müssen, öffnen ihn mit `oeffneOptionale()` —
  auch vor dem Kontrast im Dunkelmodus. `checkVisibility()` statt eines Rechtecks: Eingeklappter Inhalt wird in
  Chromium auf Nachfrage trotzdem vermessen.

### Inhalte nur für den Leistungskurs

Seiten für beide Kurse (Vorgabe des Projektinhabers, alle Themen der MSS 13 und die Themen 2.2, 3.2 und 4.2 der MSS 11) unterscheiden Grund- und
Leistungskurs **durch ausklappbare Inhalte**: Was beide Kurse brauchen, steht offen da; was nur der Leistungskurs
braucht, ist gebaut wie ein optionaler Teil, aber **violett und durchgezogen** umrandet (links breiter), damit „nur
Leistungskurs“ nicht wie „optional für alle“ aussieht. Gemeinsam in `assets/site.css`:

```html
<section class="card leistungskurs-teil" id="sec-guete">     <!-- ganzer Abschnitt; ein Teil: <div class="leistungskurs-teil"> -->
  <h2>5. Fehler 2. Art und Güte <span class="kurs-marke lk" title="nur Leistungskurs">LK</span></h2>
  <p class="leistungskurs-hinweis">Nur im Leistungskurs. … im Grundkurs kannst du ihn überspringen — nichts baut darauf auf.</p>
  <details class="leistungskurs-inhalt">
    <summary><span class="auf">Abschnitt aufklappen</span><span class="zu">Abschnitt zuklappen</span></summary>
    … Text, Widget, Kästen, Kontrollfrage …
  </details>
</section>
```

* **Die Leistungskursabschnitte stehen am Ende** der Erarbeitung, nach allen Grundkurs-Abschnitten (MSS 13; in der MSS 11 stehen sie
  an ihrer Stelle, siehe § 5). Kein
  Grundkurs-Abschnitt verweist auf sie (weder „Abschnitt 5“ noch ein Sprung zu ihrer `id`); umgekehrt dürfen sie auf
  alles davor bauen. Vernetzung und Kurshinweis sagen „nur Leistungskurs“, wo sie LK-Stoff nennen.
* In „Worum geht es hier?“ steht ein **Kurshinweis** (`<p class="kurs-hinweis">` mit `kurs-marke gk` „GK + LK“), der
  sagt, welche Abschnitte zu welchem Kurs gehören. **Ziele** und **Ich-kann-Sätze** der LK-Abschnitte tragen die Marke
  „LK“ am Ende; Kontrollfragen darin zählen in der Selbsteinschätzung wie alle anderen (wer sie nicht beantwortet,
  bekommt dafür keinen Vermerk).
* **Übungsaufgaben:** auf jeder Stufe gleich viele LK-Aufgaben — in Thema 7 und 8 eine von vier, in den Themen 1–6
  eine fünfte zu den bisherigen vier (die Grundkurs-Aufgaben blieben vollständig). `mathematik/aufgaben.js`
  erkennt sie am Abschnitt und markiert sie selbst (`leistungskurs-aufgabe`, violetter Rand, Marke, Hinweis); der Sprung
  „Gleich üben“ steht im eingeklappten Rest.
* **Formelsammlung:** `<div class="box lk">` mit `<span class="lk-marke">LK</span>` in der Überschrift, violett
  umrandet. Die Grundkurs-Kästen kommen ohne sie aus.
* Geprüft über `pruefeLeistungskursTeil()` aus `tests/lib/seite.js` (dieselbe Prüfung wie `pruefeOptionalerTeil()`,
  mit durchgezogenem Rand und der Marke „LK“) und `pruefeKurse()` aus `tests/lib/stochastik.js` (genau diese Abschnitte,
  Marken an den letzten Zielen — eines je LK-Abschnitt, auch wenn eine Seite mehr oder weniger Ziele als Abschnitte hat —,
  an Sätzen und Aufgaben, kein Vorgriff, eine LK-Aufgabe je Reiter). `oeffneOptionale()` klappt auch Leistungskurs-Teile
  auf.

### Erst vermuten, dann messen

Wo ein Abschnitt eine Frage hat, die man im beweglichen Bild durch Messen entscheiden kann, geht er den Weg über eine Vermutung
(Hypothese), Vorgabe des Projektinhabers **für die Physik**; die Mathematik folgt erst auf seinen Wunsch. Gebaut wird er mit
`mountVermutung()` aus `assets/vermutung.js` (Vertrag im Kopf der Datei, Aussehen in `assets/site.css`, petrol); Vorbild ist
`physik/klasse-7/akustische-phaenomene/`. Die Reihenfolge ist fest:

```html
<p>… Frage und Aufbau, ohne das Ergebnis …</p>
<div class="vermutung" id="vm-saite"></div>                         <!-- 1 Erst vermuten -->
<div class="widget"> … </div>                                       <!-- gesperrt, bis eine Vermutung gewählt ist -->
<div class="vermutung-protokoll" id="vm-saite-protokoll" hidden></div>   <!-- 2 Messen und notieren, 3 Auswerten -->
<details class="vermutung-ergebnis">
  <summary><span class="auf">Ergebnis ansehen</span><span class="zu">Ergebnis zuklappen</span></summary>
  … Merksatz, Beispiel, Achtung, „🔬 Prüfe es wirklich nach.“ …
</details>
<div class="quiz" id="quiz-…"></div>
```

* **Höchstens drei je Seite**, und nur, wo eine echte Fehlvorstellung kippen kann. Nicht bei Festlegungen (Einheiten, Begriffe),
  Sicherheitsregeln und reinem Rechnen — dort gibt es nichts zu vermuten.
* **Drei oder vier Vermutungen, jede durch eine Messung zu widerlegen**, darunter die typischen Fehlvorstellungen und mindestens eine, die sich
  stützen lässt. Zu jeder gehört eine Vorhersage („Wenn das stimmt, …“). Sätze wie „Es hängt davon ab“ taugen nicht.
* **Das Urteil kommt aus den notierten Messwerten**, nie aus einer Liste der richtigen Vermutungen (§ 1). Ausgewertet wird erst, wenn genug
  faire Messungen dastehen, in denen nur die Größe der Vermutung verschieden ist. Wo zwei Messwerte auch zufällig passen können (Flüstern in
  8 m und 16 m: 12 dB und 6 dB), verlangt `noetig: 3` eine dritte. Zuerst urteilt die Schülerin selbst, dann stellt die Seite Vorhersage und
  Messwerte nebeneinander. Gestützt ist nicht bewiesen; die Seite sagt das dazu.
* **Die Überschrift nennt die Sache, nicht die Methode** (Vorgabe des Projektinhabers): „Das Lineal: Was macht den Ton höher, was lauter?“ statt
  „Vermutung, Versuch und Protokoll“. Ziel und Ich-kann-Satz nennen die Sache ebenfalls.
* **Kein Verrat vorher:** Überschrift, Einleitung, Ziel und Bild nennen das Ergebnis nicht. Was das Bild sonst schon zeigt (Kurve, Schallgeschwindigkeit,
  Rechenregel), erscheint erst, wenn `frei()` gilt. Die Regler stehen am Anfang nicht schon auf dem Vergleich, der alles entscheidet. Lässt sich
  eine typische Vermutung im Bild nicht prüfen, bekommt das Bild die Einstellung dazu (Zupfstärke, Größe der Klappe) — auch wenn sie nichts
  ändert, denn genau das soll man messen.
* **Widerlegt ist kein Fehler:** kein Rot, kein ✗, keine Klassen der Kontrollfragen; die Selbsteinschätzung zählt Vermutungen nicht mit.
* **Nachschlagen geht immer:** „Ohne Vermutung weiter“ und „Ergebnis ansehen“ öffnen den Merksatz und geben das Bild frei. Kontrollfrage und
  Aufgaben verlangen keine Vermutung.
* **Hinweise für Lehrkräfte** nennen „Vermutungen in den Abschnitten …“, und was das Bild am Bildschirm nicht leistet: Es rechnet mit Modellwerten und
  ersetzt den Versuch nicht. Auf dem **Arbeitsblatt** prüft eine Teilaufgabe je Blatt eine Vermutung an Messwerten („gestützt oder widerlegt?“).
* Geprüft von `tests/test-vermutungen.js`: Es findet die Seiten selbst, verlangt aber für jede `id` einen Eintrag in `PLAN` mit eigenen Formeln.
  Fachliche Prüfungen klappen den Teil mit `oeffneOptionale()` auf.

Eingebunden werden `assets/theme.js` (vor allem anderen, gegen Aufblitzen im
Dunkelmodus), `assets/site.css`, `mathematik/aufgaben.css`, die eigene
`lernpfad.css` und am Ende `<script type="module" src="lernpfad.js?v=N">`.
Die Versionsnummer im Dateinamen wird bei inhaltlichen Änderungen erhöht.

Am Ende des Moduls werden alle Regler verdrahtet **und jede Zeichnefunktion
einmal von Hand aufgerufen** — sonst bleibt die Seite leer, bis jemand einen
Regler anfasst:

```js
["dr-g", "dr-h", "dr-t"].forEach((id) =>
  document.getElementById(id).addEventListener("input", renderDreieck));
renderDreieck();   // nicht vergessen
```

**Jeder Erarbeitungsabschnitt bekommt seine eigene Kontrollfrage.** Vier
Antworten, genau eine richtig, und eine Erklärung, die auch bei einer richtigen
Antwort noch etwas erklärt — nicht bloß „genau!". Die richtige Antwort darf
**nicht immer an derselben Stelle** stehen, sonst lässt sich die ganze Seite
durchklicken, ohne eine Frage zu lesen.

### Farbcodierung

Durchgehend auf allen Geometrieseiten: Grundseite **blau**, Höhe **violett**,
Flächeninhalt **grün**, zweites/umgelegtes Stück **orange**, Warnung **rot**,
Hilfslinie **grau**. Im JS als `FARBE`-Objekt, im CSS als `.th-name-a/-b/-c/-r/-g`
beziehungsweise `.wa/.wb/.wc/.wr/.wg`.

Jede Farbe braucht eine Entsprechung unter
`:root[data-theme="dark"]`. Dunkelgrün, Violett und Dunkelrot verschwinden auf
dunklem Grund sonst fast vollständig — `tests/lib/kontrast.js` misst den
Leuchtdichteabstand gegen den *wirklichen* Untergrund und verlangt mindestens 45.

## 5. Übungsaufgaben

Gebaut über die gemeinsame Werkbank `mathematik/aufgaben.js`:

```js
import { mountUebungsaufgaben } from "../../aufgaben.js?v=1";
mountUebungsaufgaben(container, AUFGABEN, { parse: eigeneZahlenerkennung });
```

Vier Stufen (`einfach`, `mittel`, `schwierig`, `komplex`). Jede Aufgabe ist
`{ schwierigkeit, titel, abschnitt, generate }`; `generate()` würfelt und liefert
`promptHtml`, `correct`+`tolerance` (oder `felder[]`, oder `check(roh)`),
`hinweis(roh, wert)`, `tipps[]` und `musterloesungHtml`. Der vollständige
Vertrag steht als Kommentar über `mountUebungsaufgaben()`.

**Jede Aufgabe gehört zu einem Abschnitt.** `abschnitt` nennt die `id` des Abschnitts, den sie
übt, oder eine Liste, wenn sie mehrere verbindet. Daraus baut `mountUebungsaufgaben()` selbst:
eine Themenleiste über den Reitern (wählbar nach Thema **und** Stufe, wie auf der Kreis-Seite),
in jeder Aufgabe eine Zeile mit ihrem Abschnitt, am Ende jedes Abschnitts mit Aufgaben einen
Sprung „Gleich üben“ zu genau diesen, und nach jedem Prüfen das Ereignis `uplant:aufgabe` für die
Selbsteinschätzung. Eine Aufgabe steht beim **letzten** ihrer Abschnitte (in der Reihenfolge der
Seite) — ein Sprung darf nicht zu einer Aufgabe führen, die Späteres verlangt. Neue Aufgaben ohne
`abschnitt` lehnt `test-aufgaben-abschnitte.js` ab; es findet die Seiten selbst.

**Der Grundwissen-Bestand:** acht Aufgaben je Seite, **zwei auf jeder Stufe**.
Die Klasse-8-Seiten sind freier gebaut; die Flächeninhalte haben zwölf, je eine
Figur pro Stufe. Wie viele es sind, liest die Prüfung aus der Seite selbst
(`aufgabenProReiter()`) — Hauptsache, alle Stufen sind gleich besetzt.

Verbindlich:

* **Konstruktiv würfeln, nie verwerfen.** Kandidatenlisten werden **vorher**
  gefiltert; `ohneKollision(kandidaten, werte)` wählt aus dem gesiebten Rest.
  Rejection Sampling in einer Schleife ist verboten — es kann hängen bleiben,
  und niemand merkt es, bis es passiert.
* **Fehlerwerte paarweise verschieden.** Fällt ein Fehlerwert mit der Lösung
  zusammen, bekäme eine falsche Rechnung ein ✓; fallen zwei Fehlerwerte
  zusammen, wäre die Diagnose mehrdeutig. Wo auf einem Wert kein Hinweis liegt,
  gehört dort `NaN` in die Liste, nicht der Wert selbst.
* **Exakt rechnen.** Vergleiche laufen über `trifft(val, soll)` mit Toleranz,
  nie über `===` — `0,1 + 0,2` ist nicht `0,3`.
* **Vorzeichen nicht unterwegs verlieren.** `num(Math.abs(a))` in der Angabe
  machte aus `−2 · (x − 3)²` ein `2 · (5 − 3)²` — die Aufgabe rechnete dann
  etwas anderes, als sie zeigte. Das Vorzeichen gehört in einen einzigen
  Helfer, nicht an jede Stelle einzeln.
* **Ergebnisse müssen glatt sein.** Eine Aufgabe, deren Lösung
  `7,333333…` lautet, ist keine gute Aufgabe. Kandidaten werden deshalb über
  `glatt(x, stellen)` gefiltert — und das rechnet **ganzzahlig**
  (`Math.round(x * f) - x * f`), damit `1,375 · 1000` nicht als `1374,9999…`
  durchfällt.

Die kleinen Helfer (`pick`, `trifft`, `glatt`, `ohneKollision`, `num`) stehen
**in jeder Seite noch einmal**; geteilt wird nur `mountUebungsaufgaben()` und
`parseFlexibleNumber()` aus `mathematik/aufgaben.js`. Wer sie sucht, findet sie
also in der Nachbarseite — und wer eine davon verbessert, sollte wissen, dass
die anderen davon nichts mitbekommen.

Für die fünf Termseiten der Klasse 8 (`mathematik/klasse-8/terme/`) gilt das anders: Sie teilen
`seite.js` (Zeichenfläche, Regler, `begrenzt()`, Kontrollfragen, `num()`, `ohneKollision()`) und
`termwerk.js`, den **Termprüfer**. `termwerk.js` liest eine getippte Eingabe ohne `eval` in ein
**exaktes** Polynom (Brüche statt Kommazahlen) samt ihrer Struktur und prüft damit zweierlei:
gleichwertig — Glied für Glied — und in der verlangten **Form** (`"normal"`: vereinfacht, keine
Klammer, keine zwei gleichartigen Glieder; `"produkt"`; `"ausgeklammert"`: Produkt, in der Klammer
kein gemeinsamer Faktor mehr). Eine gleichwertige, aber halb fertige Eingabe bekommt eine eigene
Rückmeldung; eine falsche den passenden vorgesehenen Fehler, sonst eine Probe mit konkreten Zahlen.
Aufgaben entstehen über `termAufgabe()` und `termFeld()`. Eine Änderung an `termwerk.js` wirkt auf
alle fünf Seiten — danach gehören alle fünf Prüfungen in den Lauf. Die Prüfungen rechnen mit einem
**eigenen**, absichtlich anders gebauten Auswerter nach (`tests/lib/polynom.js`: numerisch an zwölf
krummen Stellen, dazu `istVereinfacht()` und `istProdukt()`). Die Seiten bauen der Reihe nach
aufeinander auf; jede Prüfung wacht darüber, dass ihre Seite nicht vorgreift (vor Thema 3 kein
Faktor vor einer Klammer, vor Thema 4 kein Produkt zweier Summen, vor Thema 5 keine binomische
Formel). Gemeinsam ist auch die Formelsammlung (`formelsammlung.pdf`, Präfix `tm`); je Seite gibt es ein
Arbeitsblatt zur Lernkontrolle mit Lösungsblatt (`tools/arbeitsblatt/tm-arbeitsblaetter.py`, siehe „Hinweise
für Lehrkräfte“) — eine Änderung an einer Termseite zieht das Blatt mit.

Ebenso teilen die fünf **Körperseiten** der Klasse 8 (`mathematik/klasse-8/koerper/`: Prismen in
Netz und Schrägbild, Oberfläche und Volumen von Prismen, Oberfläche und Volumen von Zylindern)
eine `seite.js` (wie bei den Termen, dazu `parseZahl()` mit Einheiten und die π-Helfer `TOL_PI`,
`mitDreiVierzehn()`, `HINWEIS_314`) und `raum.js`, das **Raummodell**: Gerechnet wird in cm mit
Raumpunkten (x nach rechts, y nach oben, z nach hinten); abgebildet wird im Schrägbild (`kavalier()`,
45°, Tiefe halbiert) oder schräg von oben (`ansicht()`, für Zylinder). Verdeckte Flächen und Kanten
ergeben sich aus den Außennormalen (`zeichneKoerper()`, exakt für konvexe Körper), Netze klappen
über Scharniere auf (`prismaNetz()`), der Zylindermantel wird aufgebogen, nicht gedehnt
(`mantelStreifen()`), und `buehne()` spannt die Zeichenfläche über die ganze Bewegungsspur. Jede
Fläche und Linie trägt ihre Raumpunkte als `data-p3` — so liest die Prüfung die Zeichnung zurück
(`tests/lib/koerper.js`) und rechnet mit eigenen Verfahren nach. Eine Änderung an `raum.js` wirkt
auf alle fünf Seiten; danach gehören alle fünf Prüfungen in den Lauf. Kein Vorgriff: Schräge Längen
sind gegeben oder „gemessen“, Radien werden nie aus Flächen oder Volumen zurückgerechnet (das
bräuchte die Quadratwurzel). Gemeinsam ist auch die Formelsammlung (`formelsammlung.pdf`, Präfix
`kp`).

**Gliederung der Physik, Klassen 7–10** (Vorgabe des Projektinhabers): Das Inhaltsverzeichnis eines Physik-Schulbuchs für
Rheinland-Pfalz, dessen zwölf Kapitel die Themenfelder des Lehrplans tragen — Akustische Phänomene, Optische Phänomene an
Grenzflächen, Thermische Ausdehnung in Experiment und Modell, Dynamische Prozesse, Atombau und ionisierende Strahlung, Spannung
und Induktion, Kosmos und Forschung, Wärmetransporte und ihre Beeinflussung, Gesetzmäßigkeiten im elektrischen Stromkreis,
Energiebilanzen und Wirkungsgrade, Sensoren im Alltag, Praxis und Forschung —, steht mit allen Teilkapiteln, Methoden- und
Blickpunktseiten in `physik/themenfelder-7-10.md`. Eine neue Physikeinheit nimmt Titel, Teilkapitel und Reihenfolge von dort.
Der Projektinhaber kürzt die Themenfelder mit **„TF 1“ bis „TF 12“** ab; TF x ist Kapitel x des Verzeichnisses (Index mit den
Kurznamen des Projektinhabers am Anfang der Datei). Die Klassenstufen sagt das Verzeichnis nicht, sie legt der Projektinhaber fest:
**TF 1 und TF 2 in Klasse 7, TF 3 und TF 4 in Klasse 8, TF 5 bis TF 7 in Klasse 9, TF 8 bis TF 12 in Klasse 10** (also Akustische Phänomene und Optische Phänomene an
Grenzflächen unter `physik/klasse-7/`, Thermische Ausdehnung und Dynamische Prozesse unter `physik/klasse-8/`, Atombau und ionisierende Strahlung, Spannung und Induktion und Kosmos und Forschung
unter `physik/klasse-9/`, Wärmetransporte und ihre Beeinflussung, Gesetzmäßigkeiten im elektrischen
Stromkreis, Energiebilanzen und Wirkungsgrade, Sensoren im Alltag und Praxis und Forschung unter `physik/klasse-10/`, im Bereich
`physik-klasse-10`; damit sind alle zwölf Themenfelder gebaut). Weicht eine
Einheit vom Verzeichnis ab, steht der Grund dort (so die Gasgesetze, die über das Kapitel hinausgehen).

**Lehrplan Physik Rheinland-Pfalz, Klassenstufen 7 bis 9/10 (2014)** (Vorgabe des Projektinhabers: für die Arbeit verwenden): Er ist die
verbindliche Grundlage jeder Physikeinheit; das Schulbuch-Verzeichnis gibt die Gliederung. Der Auszug `physik/lehrplan-7-10.md` nennt je
Themenfeld Intention, Kompetenzen, Teilkonzepte und Fachbegriffe (**verbindlich**) und mögliche Vertiefungen (nicht verbindlich), mit
Seitenzahlen, dazu den Abgleich mit den gebauten Einheiten TF 1 bis TF 12. Für die Arbeit heißt das:
* **Eine neue Einheit beginnt mit ihrem Themenfeld im Auszug.** Jede verbindliche Kompetenz und jedes Teilkonzept bekommt einen Ort auf
  einer Seite, jeder Fachbegriff wird in einem Pflichtteil benutzt und erklärt; was Vertiefung ist, wird eher optional. Was eine Seite
  nicht leisten kann (Schülerversuche, Präsentationen), steht in den Hinweisen für Lehrkräfte unter „Vorschlag für den Unterricht“.
* **Nichts dem Lehrplan zuschreiben, was dort nicht steht** (§ 1). Der Lehrplan-Punkt in den Hinweisen nennt Themenfeld, Titel und Seiten,
  dann, was verbindlich ist und in welchem Abschnitt es steht, was Vertiefung ist, was darüber hinausgeht und was die Seite offenlässt.
* **Der Abgleich wird mitgezogen**, sobald eine Lücke geschlossen ist oder eine Einheit dazukommt (Zeile „Auf uplant“, „Abgleich“). Ein
  Fachbegriff, der auf den Pflichtteilen fehlt, steht unter „Begriffe offen“ (zurzeit keiner).
* Leitlinien, die jede Einheit betreffen (S. 92–95): Kraft als Maß einer Wechselwirkung; Strom – Antrieb – Widerstand in TF 6, 8 und 9
  als dasselbe Konzept; Zusammenhänge erst in Worten, dann als Formel.
`tests/physik/test-lehrplan.js` prüft Fachbegriffe, Zuordnung und die Lehrplan-Punkte der Hinweise.
`tests/physik/test-einheiten.js` verlangt auf jeder Physikseite, dass man die Einheit, die ein Antwortfeld zeigt, auch eintippen darf —
eine neue Einheit in einer Aufgabe gehört also in `EINHEIT` der `seite.js`.

Die **Physikseiten** (`physik/`, Klasse 7 bis 10; hier zuerst am Beispiel der Einheit Thermische Ausdehnung mit drei Seiten) sind Lernpfade nach demselben
Bauplan und derselben Arbeitsanweisung wie die Mathematikseiten: Kontrollfrage je Abschnitt, Vernetzung,
Formelsammlung als gerechnetes PDF, acht Übungsaufgaben über `mountUebungsaufgaben()` (zwölf auf Seiten mit Lehrplanabschnitten, die später dazukamen), Selbsteinschätzung,
Hinweise für Lehrkräfte (dort mit dem Lehrplan Physik und den Bildungsstandards Physik), Menükarten mit
`data-section="physik-klasse-8"` unterhalb der Fach-Karte (Code (Jahr + 8 × 2) × Monat, siehe „Zugangscodes“). Eine Einheit steht in einem eigenen Ordner mit Menü (`thermische-ausdehnung/index.html`)
und teilt sich `seite.js` (eine Kopie von `koerper/seite.js` mit Einheiten der Wärmelehre in `parseZahl()`:
°C, K, bar, l, mm³, kg, min, mm/(m·K) …), `gemeinsam.js` (Konstanten, Diagramme mit `data-wert`/`data-wert-x`,
Zylinder), `lernpfad.css` und die Formelsammlung (`formelsammlung.pdf`, Präfix `ta`). Die Seiten bauen der
Reihe nach aufeinander auf (Reihenfolge des Projektinhabers): 1 Längenausdehnung (Messreihe → ΔL ~ ΔT, Meterstücke →
ΔL ~ L₀, α, rückwärts, Dehnungsfuge, Bimetall, Thermometer), 2 Gasgesetze (Gay-Lussac mit absolutem Nullpunkt und
Kelvin-Skala, Boyle-Mariotte, Amontons, allgemeine Gasgleichung), 3 Aggregatzustände (Teilchenmodell, absoluter Nullpunkt
im Teilchenmodell, Übergänge, Grenzen des Teilchenmodells, Energiemulde). Die Dateinamen und `id`s sind geblieben; die Nummern stehen im Menü der
Einheit, in den Brotkrumen und in jedem „Thema N“. **Optional** sind Volumen und Thermometer (Thema 1, Abschnitt 7)
und die Energiemulde (Thema 3, Abschnitt 5) — Vorgabe des Projektinhabers; nichts Pflichtiges baut auf ihnen auf. Die
Erwärmungskurve (Thema 3, Abschnitt 3) beginnt bei −120 °C (Vorgabe des Projektinhabers): Von −20 °C aus wäre das
Erwärmen des Eises (42 kJ) neben dem Verdampfen (2256 kJ) nur ein Strich; ab −120 °C sind es 252 kJ, in der üblichen
Breite der Zeichnungen. Ihr Regler liegt genau unter der Energieachse (`.ta-kurvenfeld`), und die Seite sagt dazu,
dass die Kurve überall mit der Wärmekapazität von Eis bei 0 °C rechnet. Das Balkendiagramm in Thema 1, Abschnitt 3, hält seine Achse fest, solange
nur ΔT sich ändert, und springt bei L₀ nur auf den Stufen 2, 5, 10, 20, 50, 100, 200 mm — sonst ging das Wachsen
der Balken im Neuskalieren unter. `test-lehrkraft.js`, `test-aufgaben-abschnitte.js` und `test-selbsteinschaetzung.js` finden die
Physikseiten selbst; die fachlichen Prüfungen stehen in `tests/physik/` (eine je Seite) und teilen
`tests/lib/physik.js` (eigene Tabellenwerte, SVG lesen, Messuhr, Kontrollfragen, Gerüst, Ablauf). Dort gilt
besonders § 1: Modelle (Teilchenbewegung, Energiemulde) dürfen vereinfachen, aber was sie zeigen, muss stimmen
— die Teilchen bewegen sich im Verhältnis der wirklichen mittleren Geschwindigkeiten, und was übertrieben
gezeichnet ist (Verlängerung 100-fach, Bimetallkrümmung 5-fach), sagt die Zeichnung dazu; der Ausschnitt der
Dehnungsfuge ist maßstäblich. Der Bimetallkontakt sitzt auf einer Feder und folgt der Spitze bis zum
Anschlag — so zeigt das Bild „geschlossen“ nie mit einer Lücke. Die **Grenzen des Teilchenmodells** (Thema 3, Abschnitt 4, laut Lehrplan
Pflicht) stehen auf Messwerten: das Volumen von 1 kg Wasser in ganzen mm³ über 1000 ml (Tanaka u. a. 2001; Seite, Aufgaben, Formelsammlung
und Arbeitsblatt benutzen dieselbe Liste `WASSER_MM3`, die Prüfungen rechnen mit der Dichteformel von Kell dagegen). Im Bild des Eisgitters
berühren sich die Teilchenreihen in jeder Stellung, und der Rahmen schrumpft genau wie das Volumen; das Gummiband ist eine Modellrechnung für
ideales Gummi, und die Seite sagt das dazu. Zahlen mit vier Stellen stehen in der ganzen Einheit ohne Tausenderpunkt. Kelvin entsteht auf
jeder Seite auf ihrem Weg (Entscheidung des Projektinhabers): Thema 1 führt ϑ, ΔT und Kelvin nur als Einheit für
Temperaturunterschiede ein (1 K ist ein Unterschied von 1 °C) — nirgends „273“ oder „absolut“. Thema 2 verlängert die
Gerade von Gay-Lussac bis zum Volumen null, nennt dort den absoluten Nullpunkt (ein kälteres Gas hätte ein negatives
Volumen) und definiert die Kelvin-Skala T = ϑ + 273,15 K; stillstehende Teilchen kommen dort nicht vor. Thema 3 erklärt
denselben Nullpunkt mit dem Teilchenmodell — kälter heißt langsamer, bei −273,15 °C stehen die Teilchen still, die
Bewegungsenergie ist proportional zu T, ohne die Formel der Bewegungsenergie — und verweist für die Skala auf
`gasgesetze.html#sec-gay-lussac`. Der Regler erreicht den Nullpunkt genau (Stufen statt Zahlenwerte) und nie darunter.
**Kein Thema greift vor:** `pruefeGeruest()` liest die Reihenfolge aus dem Menü der Einheit und verlangt, dass Verweise
auf eine spätere Seite und jedes „Thema N“ eines späteren Themas nur unter „Führt weiter zu“ stehen und dass ein Titel
nach „Thema N“ der aus dem Menü ist; `test-arbeitsblaetter.js` sucht mit `SPAETER` nach Stoff späterer Themen. Wer die
Reihenfolge noch einmal ändert, stellt das Menü um und lässt diese Prüfungen zeigen, was nachzuziehen ist.

Die zweite Physikeinheit, **Dynamische Prozesse** (`physik/klasse-8/dynamische-prozesse/`, TF 4, Themenfeld „Dynamische
Phänomene — Bewegungsänderungen“ im Basiskonzept Wechselwirkung, Kapitel 4 des Verzeichnisses), folgt demselben Bauplan mit
eigenen Dateien: `seite.js` (Kopie mit den Einheiten der Mechanik in `parseZahl()` — m/s, km/h, m/s², N, N/cm, N/kg, J … — und
vierstelligen Zahlen ohne Tausenderpunkt), `gemeinsam.js` (Ortsfaktoren, Diagramme, Pfeile mit Rolle auf der Linie, Federn, Wagen,
Strecken mit `data-wert-x` und Skalen mit `data-wert`), `lernpfad.css` (Präfix `dp-`), Formelsammlung `dp`. Die drei Seiten sind
die drei Kapitel des Buchs: 1 Körper in Bewegung (gleichförmig, Messungenauigkeit, Durchschnitt und Momentangeschwindigkeit,
Vektoren, gleichmäßig beschleunigt; optional Videoanalyse), 2 Wie Kräfte wirken (Trägheit, Kräfte messen, F = m · a mit der
Festlegung des Newton, Reibung, Gewichtskraft, Kräfte zusammensetzen, Wechselwirkung, Felder), 3 Werkzeuge erleichtern die Arbeit
(schiefe Ebene, goldene Regel und Arbeit, Hebel, Flaschenzug, Kraft und Energie; optional Anhalteweg). Methode- und Blickpunktseiten sind in die
Abschnitte eingearbeitet (Messen in Abschnitt 1, Schwerelosigkeit als Hinweis), die Videoanalyse und das Autofahren sind die
optionalen Abschnitte. **Kein Vorgriff auf die Mathematik:** Die s-t-Kurve der beschleunigten Bewegung heißt nirgends Parabel,
schräge Pfeillängen und die Diagonale des Kräfteparallelogramms sind „gemessen“ (Pythagoras kommt in Klasse 9), und die Kraft an
der schiefen Ebene ist ein Messergebnis (F · l = F_G · h), keine Kräftezerlegung (ähnliche Dreiecke kommen ebenfalls in Klasse 9) —
die Prüfungen suchen nach Parabel, Pythagoras, Hangabtrieb, sin und cos. Das Newton wird in Abschnitt 2 von Thema 2 als Einheit
genannt und erst in Abschnitt 3 über F = m · a festgelegt; die Reibungswerte sind gemessen, weil die Gewichtskraft erst in
Abschnitt 5 kommt. Gemessene Werte (die Wege am gedrehten Hebel) stehen auf Millimeter gerundet da, und die Bilanz rechnet ihre
Produkte mit genau diesen Zahlen — sie sagt dazu, dass F₁ · Weg und F₂ · Weg nur bis auf das Runden gleich sind, statt mit
ungerundeten Werten eine Gleichheit vorzuführen, die die angezeigten Zahlen nicht zeigen. Wo eine Beschriftung zwangsläufig auf
Linien liegt (die Arbeit im Bild der gleich großen Rechtecke), stellt die Klasse `dp-frei` sie mit einem Rand in Hintergrundfarbe
frei. **Felder und „Kraft ist nicht Energie“** sind verbindlicher Lehrplanstoff, den das Buch hier nicht hat: Das Feld heißt „an jeder
Stelle steht fest, welche Kraft dort wirkte“ (keine Feldlinien, die kommen in Klasse 9), der Magnet ist ein Modell (0,3 N bei 5 cm, mit der
dritten Potenz fallend), und seine Bahn wird in kleinen Zeitschritten gerechnet; der Ortsfaktor aus Abschnitt 5 wird zur Stärke des
Gravitationsfelds. Die Bewegungsenergie kommt nur als Rest der Energiebilanz vor, (F − F<sub>R</sub>) · s — ½ · m · v² nennt keine Seite, die
Prüfung rechnet damit dagegen. `pruefeGeruest()` nimmt für die zweite Einheit `einheit`, `einheitKarte` und `praefix` (ohne Angabe: Thermische Ausdehnung).
Die Prüfungen stehen in `tests/physik/test-koerper-in-bewegung.js`, `test-kraefte.js`, `test-kraftwandler.js`; die
Arbeitsblätter baut `tools/arbeitsblatt/dp-arbeitsblaetter.py` mit den Setz- und Zeichenhelfern von `ta-arbeitsblaetter.py`
(per `importlib` geladen — wer dort einen Helfer ändert, baut beide Einheiten neu), geprüft von
`tests/physik/test-dp-arbeitsblaetter.js`.

Die erste Einheit der **Klasse 9**, **Atombau und ionisierende Strahlung** (`physik/klasse-9/atombau-und-strahlung/`, TF 5, Kapitel 5
des Verzeichnisses, Bereich `physik-klasse-9`), hat zwei Seiten nach den zwei Kapiteln des Buchs: 1 Atome und ihre Strahlung
(Streuversuch, Atomkern, Nachweis mit dem Zählrohr, Strahlungsarten, Zerfallsgleichungen und Nuklidkarte, Halbwertszeit, Energiedosis
und Äquivalenzdosis, Früh- und Spätschäden, Strahlenschutz, Radiokarbonmethode, Strahlung in der Medizin), 2 Nutzen und Gefahren der Kernenergie (Kernspaltung und Massendefekt,
Kettenreaktion, Kraftwerk und Abfall, optional Tschernobyl, Kernfusion, optional ITER und die Fusionsforschung). **Dosis und
Strahlenschutz stehen bei der Strahlung** (Vorgabe des Projektinhabers, im Buch eröffnen sie das zweite Kapitel): Sie bauen auf
Strahlungsarten und Aktivität auf, die Kernspaltung braucht sie nicht. **Radiokarbonmethode und Medizin** (Abschnitte 10 und 11) sind aus dem Lehrplan
dazugekommen (verbindlich: recherchieren, über Nutzen und Gefahren argumentieren): Die Anteile der Funde folgen aus ihren veröffentlichten
C-14-Altern (p = e^(−BP : 8033), so rechnet die Prüfung), das kalibrierte Alter steht als Text daneben; die Zahl der Richtungen ist immer
ungerade, weil sich sonst zwei Strahlen gegenüberlägen; der Rechercheauftrag nennt Fachstellen, aber keine Adressen nach außen. Die erste
Seite hat deshalb elf Abschnitte, sechzehn
Übungsaufgaben (vier je Stufe) und ein Arbeitsblatt über vier Seiten mit zweiseitigem Lösungsblatt; die Formelsammlung bleibt
zweiseitig, ihre zweite Seite beginnt mit „Thema 1, Fortsetzung“. **Spaltung vor Fusion**
(Vorgabe des Projektinhabers, anders als im Buch): Die Kernspaltung führt den Massendefekt und E = Δm · c² ein, das Kraftwerk schließt an,
die Fusion vergleicht je Gramm mit der Spaltung. Die Dosis wird zuerst als Energiedosis D = E : m in Gray eingeführt, dann als
Äquivalenzdosis H = w_R · D in Sievert (w_R = 20 für α, 1 für β und γ); die Früh- und Spätschäden stehen auf einer **Dosisleiter**, auf der
jede Zehnerpotenz gleich weit über der vorigen liegt (kein Logarithmus — „jeder große Strich ist zehnmal so viel“): Frühschäden ab etwa
500 mSv mit wachsender Schwere, Spätschäden ohne Schwelle mit etwa 5 % je Sievert. **Optional** sind Tschernobyl (Abschnitt 4 der zweiten Seite, mitten
darauf, die Nacht nach INSAG-7 Schritt für Schritt: Steuerstäbe, Dampf, w &gt; 1, dazu die Dosen der Betroffenen nach UNSCEAR auf der Dosisleiter aus Thema 1, mit
kurzer Erinnerung an Millisievert und Schwelle) und die Fusionsforschung (Abschnitt 6, Stand 2026: JET, NIF, ITER, Wendelstein 7-X); ihre Zahlen stehen mit Quelle in den Kommentaren und werden
von der Prüfung gegen eigene Angaben gehalten. Auf dem Arbeitsblatt stehen die optionalen Aufgaben hinter allen Pflichtaufgaben, auch
die zu Tschernobyl, das auf der Seite vor der Fusion kommt. Eigene Dateien wie
bei den Dynamischen Prozessen: `seite.js` (Einheiten der Kernphysik in `parseZahl()`: Bq, Gy, mGy, Sv, mSv, µSv, u, a, d, MW, MJ, Impulse/min …),
`gemeinsam.js` (Elemente, Nuklidschreibweise `nuklid()`, Zufall mit festem Startwert `zufall()`, Poisson-Impulse, `zehner()` für
die wissenschaftliche Schreibweise), `lernpfad.css` (Präfix `as-`), Formelsammlung `as`, Arbeitsblätter `as`. **Zufall mit festem
Startwert:** Streuversuch, Zählrohr und Zerfall würfeln, aber dieselbe Einstellung zeigt immer dasselbe Bild, mehr Teilchen sind
dieselben und neue dazu, und ein anderes Nuklid ändert beim Zerfall nur die Zeitachse; die Prüfungen verlangen dazu, dass die
Ergebnisse zur Verteilung passen (Trefferquote, Poisson, Halbierung im Mittel). **Kein Vorgriff auf die Mathematik:** Die
Halbwertszeit wird nur für ganze Vielfache von T gerechnet und als Punkte gezeichnet (die Exponentialfunktion kommt in Klasse 10; nur bei der
Radiokarbonmethode sind die Punkte zum Ablesen glatt verbunden),
das Abstandsgesetz über die doppelt so breite und doppelt so hohe Fläche begründet (nicht über die Kugeloberfläche). Zehnerpotenzen
(E = Δm · c²) und Kreisflächen sind Voraussetzung. Was Modell ist, sagt die Seite dazu: die Absorberanteile, die halbierende
Bleiplatte, der Kern höchstens 20-mal kleiner als das Atom. `pruefeGeruest()` nimmt dafür `klasse: 9`. Die Prüfungen stehen in
`tests/physik/test-atome-und-strahlung.js`, `test-kernenergie.js` und `test-as-arbeitsblaetter.js`.

Die zweite Einheit der Klasse 9, **Spannung und Induktion** (`physik/klasse-9/spannung-und-induktion/`, TF 6, Kapitel 6 des
Verzeichnisses), hat drei Seiten nach den drei Kapiteln des Buchs: 1 Elektrostatik (Ladung, Spannung, Ladung und Strom), 2 Induktion
und Elektromagnetismus (Magnetfeld, Induktion, Transformator, Elektromotor und Generator), 3 Bereitstellung und Nutzung von Energie
(Verbrennungskraftwerke, regenerative Energiequellen, Speicher, Energie im Haushalt, Einfluss des Menschen). **Energie im Haushalt**
(Abschnitt 4) steht nicht im Buch, ist aber laut Lehrplan verbindlich: W = P · t (auch ΔE = P · Δt), Stromkosten, die Leistung als Stärke des
Energiestroms, Trägerwechsel und Nachhaltigkeit an acht Geräten mit Modellwerten (`GERAETE` in `energie.js`; Formelsammlung und
Prüfung führen dieselben Werte, 0,35 € je kWh). Diese Seite hat deshalb zwölf Übungsaufgaben und ein dreiseitiges Arbeitsblatt. Eigene
Dateien wie bei Atombau und Strahlung:
`seite.js` (Einheiten der Elektrizitätslehre in `parseZahl()`: C, nC, V, A, J, W, kWh, Hz, ppm …), `gemeinsam.js` (Diagramme, Pfeile,
Balken, `zehner()`), `lernpfad.css` (Präfix `si-`, Feldlinien, Windungen, Magnetpole, Energieflussbänder `si-fluss`), Formelsammlung
`si`, Arbeitsblätter `si`. **Kein Vorgriff:** kein Widerstand, kein Ohmsches Gesetz und keine Schaltungen (TF 9) — die Prüfungen suchen
danach, außer unter „Führt weiter zu“; die Kurven der Induktions- und der Wechselspannung werden gezeichnet und abgelesen, aber nie
Sinus genannt (Klasse 10); Hertz und Periodendauer kommen erst im Abschnitt Generator, der Transformator nennt die Wechselspannung
vorher nur als „Spannung, die ständig die Richtung wechselt“. **Modelle mit festen Zahlen:** Induktion U_max = 0,002 V · N · v : (1 m/s)
mit Höchst- und Tiefstwert 0,1 m Weg auseinander, Generator U_max = 0,04 V · N · f : (1 Hz); die Seiten nennen beide als Modell, und die
Prüfung verlangt dazu, dass der Spannungsstoß bei doppelter Geschwindigkeit dieselbe Fläche hat. Die Anteile der Kraftwerke und der
Monate sind typische, gerundete Werte, die CO₂-Werte die Jahresmittel vom Mauna Loa auf ganze ppm — und die Seite sagt nur, was diese
Zahlen zeigen (von Jahrzehnt zu Jahrzehnt schneller, die letzten drei Jahre etwas langsamer). Die Prüfungen stehen in
`tests/physik/test-elektrostatik.js`, `test-induktion.js`, `test-energie.js` und `test-si-arbeitsblaetter.js`.

Die dritte Einheit der Klasse 9, **Kosmos und Forschung** (`physik/klasse-9/kosmos-und-forschung/`, TF 7, Kapitel 7 des
Verzeichnisses), hat zwei Seiten nach den zwei Kapiteln des Buchs: 1 Die Erde – ein Planet im Sonnensystem (Tag und Jahr, Jahreszeiten,
Einstrahlung, Mondphasen, Finsternisse), 2 Ein Blick ins Universum (Sonnensystem, Gravitation, Lichtjahr, Fernrohre, Leben der Sterne,
Weg der Erkenntnis, Recherchieren und Vorstellen; optional Urknall und Weltbilder). **Weg der Erkenntnis und Vorstellen** (Abschnitte 6 und
7) stehen nicht im Buch, sind aber die verbindlichen Kompetenzen des Lehrplans: Der Uranus wird mit einem vermuteten Planeten gerechnet
(ebene Kreisbahnen, heutige Massen, Zug an Uranus und Sonne; die Seite nennt es Modell), und unter 36 Stellungen passt genau eine, 330°, zu
den Messpunkten — das gibt es nur, wenn Schrittweite, Startjahr und die Grenze von 10″ zusammenpassen, die Prüfung rechnet es mit
linearen Störungsgleichungen nach. Daneben stehen drei widerlegte Hypothesen (Vulkan, Jahreszeiten durch Abstand, Schweben ohne Gravitation).
Der Rechercheauftrag nennt Stellen, aber keine Adressen; Sätze für die Grundschule enthalten keine Fachwörter und keine Zahl über zehn.
Diese Seite hat deshalb zwölf Übungsaufgaben und ein dreiseitiges Arbeitsblatt mit zweiseitigem Lösungsblatt. Eigene Dateien wie bei Spannung und Induktion: `seite.js` (AE, Lj, km/s, Mio. km … in `parseZahl()`),
`gemeinsam.js` (Planeten nach den Datenblättern der NASA, Sterne mit Masse und Leuchtkraft, Diagramme, Pfeile), `lernpfad.css` (Präfix
`kf-`; Zeichnungen im Weltall stehen auf dunklem Grund, hell wie dunkel), Formelsammlung `kf`, Arbeitsblätter `kf`. **Kein Vorgriff auf
die Mathematik:** Winkelfunktionen kommen in Klasse 10 — die Mittagshöhe ist eine Rechnung mit Winkeln (90° − (φ − δ)), der Anteil eines
Breitenkreises im Licht und die Länge des beleuchteten Bodens sind abgelesen („gemessen“); der Kernschatten kommt aus dem Strahlensatz
(Klasse 9). Die Gravitation hat keine Formel für die Kraft und keine Keplerschen Gesetze; die Flugbahnen rechnet die Seite in kleinen
Zeitschritten. **Zwei Maßstäbe sagt die Zeichnung dazu:** Größen und Abstände im Sonnensystem, Schattenkegel (Länge gestaucht, Höhe
maßstäblich), Zehnerleiter der Entfernungen (gebaut wie die Dosisleiter, ohne das Wort Logarithmus). Die Leuchtkräfte sind so gerundet,
dass 10 Milliarden Jahre · Masse : Leuchtkraft die Lebensdauern der Tabelle von OpenStax Astronomy trifft. Die Prüfungen stehen in
`tests/physik/test-erde.js`, `test-universum.js` und `test-kf-arbeitsblaetter.js`.

Die erste Einheit der **Klasse 10**, **Wärmetransporte und ihre Beeinflussung** (`physik/klasse-10/waermetransporte/`, TF 8, Kapitel 8 des
Verzeichnisses, Bereich `physik-klasse-10`), hat zwei Seiten nach den zwei Kapiteln des Buchs: 1 Energie wird übertragen (drei Wege,
Wärmeleitung und Dämmung, Wärmestrahlung, spezifische Wärmekapazität, Mischen, Thermoskanne, Kühlen; optional der Versuch von
Mayer und Joule), 2 Energieumwandlungen (unumkehrbare Vorgänge, Zufall, thermische Maschinen, Entropie, höchstmöglicher Wirkungsgrad, Kühlschrank
und Wärmepumpe; optional der Stirlingmotor). **Die Wärmepumpe ist Pflicht** (verbindlicher Fachbegriff des Lehrplans, Entscheidung des
Projektinhabers) **und steht am Ende der zweiten Seite**, anders als im Buch (dort ein Blickpunkt im ersten Kapitel): Ihre Leistungszahl braucht den höchstmöglichen Wirkungsgrad, auf der ersten Seite wäre sie nur
gesetzt. **Kühlen** (Lehrplan: dämmen und kühlen) rechnet mit dem thermischen Widerstand R = ΔT : P; die drei Kühlwege sind Modelle mit
festen Werten (8, 1 und 0,4 K/W), die Kurve entsteht in Sekundenschritten, und der Prozessor drosselt sich bei 100 °C — die Seite sagt
beides dazu. **Kein Vorgriff:** Seite 1 nennt weder Entropie noch Wirkungsgrad einer Maschine; auf keiner Seite kommen Exponentialfunktion,
Logarithmus oder Integral vor — die Abkühlkurven der Kannen werden schrittweise gerechnet und
abgelesen, die Wahrscheinlichkeit „alle links“ wird abgezählt (2<sup>N</sup> Verteilungen), und die Arbeit im p-V-Diagramm ist die
ausgezählte Fläche der Schleife (auf der Seite in schmalen Streifen, auf dem Arbeitsblatt in Kästchen). Der höchstmögliche Wirkungsgrad folgt aus der Entropiebilanz (S = E : T, sie nimmt nie ab) als Rechteck mit
der Breite S und der Höhe T. Eigene Dateien wie bei Kosmos und Forschung: `seite.js` (W/(m·K), kJ/(kg·K), kWh, J/K … in `parseZahl()`),
`gemeinsam.js` (Stoffwerte λ und c, Strahlung je m², Diagramme), `lernpfad.css` (Präfix `wt-`), Formelsammlung `wt`, Arbeitsblätter `wt`.
Die Prüfungen stehen in `tests/physik/test-energietransport.js`, `test-energieumwandlungen.js` und `test-wt-arbeitsblaetter.js`;
`pruefeGeruest()` nimmt dafür `klasse: 10`.

Die zweite Einheit der Klasse 10, **Gesetzmäßigkeiten im elektrischen Stromkreis** (`physik/klasse-10/stromkreis/`, TF 9, Kapitel 9 des
Verzeichnisses), hat zwei Seiten nach den zwei Kapiteln des Buchs: 1 Größen des elektrischen Stromkreises (Stromstärke mit Knotenregel,
Spannung mit Maschenregel, Widerstand mit Kennlinien, Draht und Wand, Leistung und Energie, Sicherheit; optional Supraleiter und
Halbleiter), 2 Arbeiten mit Schaltungen (Reihe, Parallel, Haushalt; optional gemischte Schaltungen). **Draht und Wand** (R = ρ · l : A
neben d : (λ · A)) ist die Analogie zu thermischen Strömen, die der Lehrplan verlangt; sie baut auf TF 8 auf. **Zwei Bilder tragen die
ganze Einheit:** Punkte zu je 0,1 C, die in allen Drähten gleich dicht liegen und im Zweig mit der größeren Stromstärke schneller laufen
— keiner geht verloren —, und die Energie je Coulomb als Höhe über dem Stromkreis, an der die Spannung der Höhenunterschied zwischen zwei
Messspitzen ist. Die Regeln für Reihe und Parallel entstehen aus denselben Drahtstücken: hintereinander addieren sich die Längen,
nebeneinander die Querschnitte. **Modelle mit festen Zahlen** (die Seite sagt es dazu): Körperwiderstand 2000 Ω trocken und 1000 Ω nass
an 230 V, 6000 und 3000 Ω an 24 V, Glühlampe I = 420 mA · (U : 12 V)<sup>0,54</sup> auf ganze mA. **Farben:** Spannung blau, Stromstärke
orange, Widerstand violett, Leistung und Energie grün, Gefahr rot. Eigene Dateien wie bei den Wärmetransporten: `seite.js` (mA, Ω, kΩ,
mAh, Ω·mm²/m … in `parseZahl()`), `gemeinsam.js` (Leitungen, Lampen, Messgeräte, Knoten, Wege für die Ladungspunkte), `lernpfad.css` (Präfix
`sk-`), Formelsammlung `sk`, Arbeitsblätter `sk`. **Fehlerwerte sehr verschiedener Größe** (350 Ω und 0,35 bei vergessenem Umrechnen)
vergleichen die Aufgaben relativ, nicht mit festem Abstand — `verschieden()` und `hinweisAus()` in den Aufgabendateien. Die Prüfungen
stehen in `tests/physik/test-groessen.js`, `test-schaltungen.js` und `test-sk-arbeitsblaetter.js`.

Die dritte Einheit der Klasse 10, **Energiebilanzen und Wirkungsgrade** (`physik/klasse-10/energiebilanzen/`, TF 10, Kapitel 10 des
Verzeichnisses), hat zwei Seiten nach den zwei Kapiteln des Buchs: 1 Speicherung und Umwandlung von Energie (Lage- und
Bewegungsenergie, Energiekonten, Spannenergie, Speichern und Übertragen, „Energieverbrauch“; optional Energie im Sport), 2 Effizienz
(Leistung, Wirkungsgrad, Elektromotor, Wirkungsgradketten, Transport elektrischer Energie; optional Energie von der Sonne). **½ · m · v² wird
hier hergeleitet** (F · s mit F = m · a und der Dreiecksfläche im v-t-Diagramm); in TF 4 war die Bewegungsenergie noch der Rest der
Bilanz. Die erste Seite benutzt weder Leistung noch Wirkungsgrad, die Prüfung sucht danach. **Flaschenzug und Motor sind reale
Maschinen** (der Lehrplan verlangt sie): Eine Rolle gibt 90 bis 98 % der Seilkraft weiter und wiegt lose 20 N; der Motor ist ein Modell mit
festen Werten (12 V, 2 Ω, 0,2 A im Leerlauf, 10 N je Ampere). **Abgelesen und gerechnet:** Die Bahn der Achterbahn wird auf 0,1 m und 1 m
genau abgelesen, und die Bilanz rechnet mit genau diesen Zahlen weiter, in kJ mit bis zu vier Stellen — so geben die angezeigten Beträge
zusammen genau die Energie vom Start (mit zwei Stellen kämen aus 24,53 + 10 + 63,58 schon 98,11 statt 98,1 kJ heraus). **Modelle und gerundete
Werte** nennt die Seite als solche: Energie je Kilogramm Speicher, Fahrt über 100 km, Ketten vom Windstrom bis zu den Rädern
(Größenordnung nach Agora Verkehrswende), 0,1 Ω je Kilometer Leitung, Fahrstrecke je Hektar (Thünen-Institut). **Farben:** Lageenergie
blau, Bewegungsenergie orange, Spannenergie violett, innere und entwertete Energie rot, genutzte Energie grün. Eigene Dateien wie beim
Stromkreis: `seite.js`, `gemeinsam.js` (`konten()`, `band()`, Modellwerte), `lernpfad.css` (Präfix `eb-`), Formelsammlung `eb`,
Arbeitsblätter `eb`. Die Prüfungen stehen in `tests/physik/test-energieformen.js`, `test-effizienz.js` und `test-eb-arbeitsblaetter.js`; ihre
Aufgaben laufen in zwei Teilen (`aufgaben-a`, `aufgaben-b`), damit man sie beim Entwickeln gleichzeitig starten kann.

Die vierte Einheit der Klasse 10, **Sensoren im Alltag** (`physik/klasse-10/sensoren/`, TF 11, Kapitel 11 des Verzeichnisses), hat zwei
Seiten nach den zwei Kapiteln des Buchs: 1 Erweiterung der menschlichen Sinne (Hörbereiche, Signalkette, Heißleiter, Spannungsteiler,
Schwelle, vom Signal zur Zahl; optional Dehnungsmessstreifen), 2 Sensoren und ihre Anwendungen (Mikrofon, vom ersten Telefon zum
Smartphone, Touchscreen, Kamera, Lagesensor, Wetterstation, Einparkhilfe, Rauchmelder, Sensoren vorstellen). **Die Signalkette ist der rote
Faden:** Umwelt, Sensor, Übertragung, Verarbeitung, Ausgabe — jeder spätere Sensor wird darin eingeordnet, der Steckbrief am Ende fragt sie ab.
Der Lehrplan verlangt eine klare Auswahl; die Hinweise sagen, welche Abschnitte man auf Gruppen verteilen kann. **Kein Vorgriff auf die
Mathematik:** Die Leiter der Frequenzen ist gebaut wie die Dosisleiter (kein Logarithmus), die Kurven der Töne heißen nirgends Sinus, die
Anteile der Gewichtskraft am Lagesensor sind „gemessen“. **Modelle mit festen Zahlen** nennt die Seite als solche: Heißleiter 10 kΩ bei 25 °C,
Fotowiderstand 20 kΩ bei 10 lx (zehnmal so viel Licht: ein Fünftel), Mikrofon 1 mV je mm/s, Tastschwelle 40, 10.000 Elektronen je Pixel, Masse
1 mg an Federn mit 1 µm je µN, Abend und Ereignisse mit festem Startwert. **Angezeigt ist gerechnet:** Heißleiter und Fotowiderstand gehen auf
10 Ω gerundet in den Spannungsteiler, damit das Nachrechnen dasselbe Signal ergibt. **Zwei Schwellen** (ein und aus) entstehen aus dem Flackern
bei einer; der Regler der unteren kommt nie über die obere. Eigene Dateien wie bei den Energiebilanzen: `seite.js`, `gemeinsam.js` (Kennlinien
`ntc()`, `platin()`, `ldr()`, `kasten()`, `zufall()`), `lernpfad.css` (Präfix `sn-`), Formelsammlung `sn`, Arbeitsblätter `sn`. Die Prüfungen
stehen in `tests/physik/test-sinne.js`, `test-anwendungen.js` und `test-sn-arbeitsblaetter.js`.

Die fünfte Einheit der Klasse 10, **Praxis und Forschung** (`physik/klasse-10/praxis-und-forschung/`, TF 12, Kapitel 12 des
Verzeichnisses), hat zwei Seiten: 1 Theoretische Grundlagen (das erste Kapitel des Buchs, der Methodenteil: Messgeräte, Vorsätze,
Messabweichungen, Hypothese, Ausgleichsgerade, Zusammenhänge, Messrate, Protokoll), 2 Selbstständig experimentieren (fairer Vergleich,
Hookesches Gesetz, Auftrieb, Solarzelle, Mischen, eigenes Projekt; optional Fallbeschleunigung mit dem Handy). **Die zweite Seite stammt
nicht aus dem Buch:** Im Verzeichnis ist das Kapitel nach dem Methodenteil abgeschnitten; Titel und Versuche kommen aus den Vorschlägen
des Lehrplans (S. 122/123), und die Hinweise für Lehrkräfte sagen das. Das Themenfeld schreibt keine Fachbegriffe vor, verbindlich sind vier
Kompetenzen — experimentieren muss die Klasse selbst, die Seite übt das Denken davor und danach. **Jeder Versuch geht an einer Stelle
schief, aus der man lernt:** ein Ausreißer, ein Stoß zwischen zwei Messwerten, eine überdehnte Feder, Streulicht, ein Becher, der mitwärmt,
ein Handy, das den Schall zu spät hört. **Messwerte sind Modellwerte** mit festen Abweichungen (die Seite sagt es dazu), nie gewürfelt; die
Schwingungsdauern passen zum Pendel auch bei großen Auslenkungen. **Kein Vorgriff:** keine Wurzel in T(l) (nur „viermal so lang, doppelt so
lange“), keine Parabel, keine Standardabweichung — die Messunsicherheit ist die größte Abweichung vom Mittelwert; die Breite des
Lichtstreifens an der Solarzelle ist abgemessen, nicht über den Kosinus gerechnet. **Realistische Angaben:** Dichten, Bremswege und
ρ-Werte der Aufgaben gibt es wirklich, die Prüfung hält sie gegen eigene Tabellen. Wo Sätze zu ordnen sind (Protokoll), stehen zwei
aufeinanderfolgende Teile nie nebeneinander. Eigene Dateien wie bei den Sensoren: `seite.js`, `gemeinsam.js` (`diagramm()`, `feder()`,
`auswertung()`, `bruch()`), `lernpfad.css` (Präfix `pf-`), Formelsammlung `pf`, Arbeitsblätter `pf`. Die Prüfungen stehen in
`tests/physik/test-grundlagen-messen.js`, `test-experimentieren.js` und `test-pf-arbeitsblaetter.js`.

Die erste Einheit der **Klasse 7**, **Akustische Phänomene** (`physik/klasse-7/akustische-phaenomene/`, TF 1, Kapitel 1 des Verzeichnisses,
Bereich `physik-klasse-7`), hat drei Seiten nach den drei Kapiteln des Buchs: 1 Wie entsteht Schall? (Schwingung, das Lineal mit Versuch und Protokoll,
Schwingungsbild und Amplitude, Frequenz, Saite, Ton – Klang – Geräusch – Knall; optional Stimme und Instrumente), 2 Wie breitet sich Schall
aus? (Träger, Teilchen, Schallgeschwindigkeit, drei Stoffe, Echo, Reflexion und Absorption; optional Resonanz), 3 Wie wird Schall empfangen?
(Ohr, Hörbereiche, Schallpegel, Hörschäden, Lärmschutz; optional Richtungshören). **Die Mathematik der Klasse 7 setzt die Grenze:** keine
Winkelfunktion (die Kurve heißt Schwingungsbild, nicht Sinus), kein Logarithmus (Schallpegel nur als Regeln „doppelter Abstand −6 dB“, „zwei
gleich laute Quellen +3 dB“, „je 3 dB mehr die halbe Zeit“; die Hörbereiche auf einer Zehnerleiter), keine Wurzel an der Saite (viermal so viel
Spannkraft, doppelte Frequenz), nicht „Wellenlänge“. Die Wertepaare sind deshalb glatt: Saite 6000 : Länge in cm, Lineal 8000 : Überstand². **Es ist
die erste Physikeinheit:** Protokoll und fairer Vergleich stehen im ersten Versuch und kehren in den Aufgaben wieder; jede Zeitlupe nennt
ihren Faktor. **Sieben Abschnitte gehen den Weg über eine Vermutung** (§ 4, „Erst vermuten, dann messen“; Thema 1: 2 und 5, Thema 2: 1, 3 und 4,
Thema 3: 3 und 5); Abschnitt 2 von Thema 1 führt Vermutung, fairen Vergleich und Protokoll ein. **Gerundete Richtwerte nach Quellen** (in den Kommentaren): Hörbereiche, Absorptionsgrade der ASR A3.7, erlaubte Hördauer nach
WHO und ITU (Kinder 75 dB für 40 h in der Woche); die Prüfung rechnet sie mit Greenwood-Formel, 20,05 · √T und Zehnerlogarithmus nach.
Eigene Dateien: `seite.js`, `gemeinsam.js` (`V`, `spiele()` für die Töne zum Anhören, `zufall()`), `lernpfad.css` (Präfix `ak-`), Formelsammlung `ak`,
Arbeitsblätter `ak`. Die Prüfungen stehen in `tests/physik/test-schallentstehung.js`, `test-schallausbreitung.js`, `test-schallwahrnehmung.js`
und `test-ak-arbeitsblaetter.js`.

Die zweite Einheit der Klasse 7, **Optische Phänomene an Grenzflächen** (`physik/klasse-7/optische-phaenomene/`, TF 2, Kapitel 2 des
Verzeichnisses), hat ebenfalls drei Seiten nach den Kapiteln des Buchs: 1 Wie breitet Licht sich aus? (Sehen, Strahlenmodell, Schatten,
Lichtgeschwindigkeit, Grenzflächen, Reflexionsgesetz, Spiegelbild, Brechung, Totalreflexion), 2 Bildentstehung durch Linsen (Lochkamera,
Sammellinse, Konstruktion, Auge, Brille, Lupe; optional Fernrohr), 3 Farben des Lichts (Spektrum, Gegenstände, Filter, Licht mischen, Zapfen;
optional Himmelsblau). Auf der ersten Seite stehen alle verbindlichen Fachbegriffe; was zu den Linsen und Farben über den Lehrplan
hinausgeht, sagen die Hinweise. Mondphasen und Finsternisse stehen im Buch hier, auf uplant aber in TF 7 (Querverweis). **Gemessen statt
berechnet:** Winkel bei der Brechung kommen aus Messpunkten und einer Kurve, auf halbe Grad abgelesen; kein Brechungsgesetz, keine Brechzahl,
keine Linsengleichung, kein Name für die Strahlensätze (Klasse 9) — Lichtfleck, Schatten und Bildgröße wachsen „gleichmäßig mit dem Abstand“. Die
Prüfungen suchen danach und rechnen selbst mit Snellius, Linsengleichung und der Datenblattformel von BK7 dagegen. **Drei Lichtanteile:**
Ab Abschnitt 2 der dritten Seite besteht weißes Licht im Modell aus Rot, Grün und Blau; Gegenstände, Filter, Scheinwerfer und Display rechnen
damit, und `erscheint()` nennt die Farbe (ab 60 % des stärksten Anteils zählt eine Farbe mit). **Übertrieben gezeichnet** ist der Fächer am Prisma
(zehnfach) und der Fleck auf der Netzhaut (zehnfach), und beides steht daneben. Ein fester Blendenspalt ließ neben Rot auch Orange durch —
das Loch reicht jetzt nur bis zur Mitte zwischen zwei Farben. Eigene Dateien: `seite.js`, `gemeinsam.js` (`strahl()`, `winkel()`, `linse()`,
`lichtfarbe()`, `BRECHUNG`, `MISCHUNG`), `lernpfad.css` (Präfix `op-`; Lichtversuche stehen auf dunklem Grund, hell wie dunkel), Formelsammlung
`op`, Arbeitsblätter `op`. Die Prüfungen stehen in `tests/physik/test-lichtausbreitung.js`, `test-linsen.js`, `test-farben.js` und
`test-op-arbeitsblaetter.js`.

Für alle Einheiten gibt es `tests/lib/gleichungen.js`: Es rechnet Zahlengleichungen im Fließtext samt Einheiten nach, damit eine
abgeschriebene Rechnung auffällt, wenn sich ein Messwert ändert.

Ebenfalls geteilt ist `mathematik/terme.js`: die **Termaufgaben** (Ableitung,
f′ und f″, Stammfunktion als Term eintippen) mit beliebig vielen Funktionen.
Eine Funktion wird aus Gliedern zusammengesetzt (`pot`, `trig`, `kette`,
`prod`, dazu `verkettung` und `trigPotenz` für nichtlineare innere Funktionen
wie (x² − 1)², √(x² + 1), sin²(x), `efunktion` für p(x) · e^(kx) und
e^(−x) · sin(2x), `lnGlied` für ln(x² + 1) oder x · ln x und `produkt` für zwei
Polynome), die ihre Ableitung und Stammfunktion
**exakt** kennen; daraus entstehen Angabe, Rechenweg und Eingabeform der
Musterlösung. Stammfunktionen gibt es dabei nur auf Wegen, die die
Integralrechnung-Seiten lehren: (x² − 1)² und Produkte zweier Polynome werden ausmultipliziert (4.1),
p(x) · e^(kx) über den Ansatz Q(x) · e^(kx), 1/x und 1/(mx + n) über ln — die Aufgabe nennt dann
„x > 0“ dazu (4.2) —, und für sin²(x)
nennt die Aufgabe die Umformung über den doppelten Winkel (§ 1, kein Vorgriff). Die Eingabe liest
`leseTerm()` — ohne `eval` — und `pruefeTerm()` vergleicht sie an vielen
Stellen numerisch und benennt den wahrscheinlichen Fehler (Faktor, Vorzeichen,
Konstante, Richtung, einmal zu oft …). Die Aufgabenbauer
`ableitungsAufgabe()` und `stammAufgabe()` liefern fertige Aufgaben für
`mountUebungsaufgaben()`; welche Glieder gewürfelt werden, steht in der
jeweiligen Seite. Benutzt wird das in der Differentialrechnung (2.1 und 2.2), der
Funktionsuntersuchung (3.1 und 3.2) und der Integralrechnung (4.1 und 4.2) — eine Änderung wirkt auf alle,
also gehören alle diese Prüfungen danach in den Lauf. Bei linearem Exponenten
nennt die Musterlösung (e^(kx))′ = k · e^(kx), nicht die Kettenregel — die hat
der Grundkurs nicht.

**Grund- und Leistungskurs (MSS 11, Analysis):** 1.1, 1.2 und die x.1-Seiten sind Stoff
für beide Kurse. Die x.2-Seiten haben **beides**: Abschnitte für beide Kurse (Funktionen mit
e) und Abschnitte nur für den Leistungskurs (rheinland-pfälzischer Lehrplan: Kettenregel,
sin/cos, Quotientenregel, ln-Funktion). **Was ein Abschnitt ist, sagt seine Überschrift, und
alles andere folgt daraus** (Vorgabe des Projektinhabers, vorher stand 2.2 im Menü unter „LK“,
obwohl neun von fünfzehn Abschnitten zu beiden Kursen gehören): Jede Abschnittsüberschrift
trägt `<span class="kurs-marke gk|lk" title="…">` mit „GK + LK“ oder „LK“; Menükarte und
Seitentitel tragen „GK + LK“ und dazu „LK“, wenn die Seite LK-Abschnitte hat; der Kurshinweis
steht direkt hinter den Zielen und zählt die Abschnitte jedes Kurses auf; LK-Ziele stehen
hinter den übrigen; die Formelsammlung nennt den Kurs im Kopf und zeichnet LK-Kästen violett.
Die LK-Abschnitte sind gebaut wie in der MSS 13 (`leistungskurs-teil`, violett, eingeklappt),
stehen aber an ihrer Stelle zwischen den übrigen, weil spätere Abschnitte nach dem Schema der
Funktionsuntersuchung geordnet sind. Menükarte, Seitentitel, Brotkrumen und Titelzeile nennen
denselben Titel. `tests/mss11/test-kursmarken.js` hält alles gegeneinander. Ein Abschnitt für
beide Kurse stützt sich nie auf einen LK-Abschnitt, und LK-Funktionen in seiner Auswahl tragen
„(LK)“ — beides prüfen `test-weitere-funktionen-ableiten.js`, `test-weitere-funktionen-untersuchen.js` und
`test-weitere-funktionen-integrieren.js`; `test-integralrechnung.js` wacht zusätzlich darüber, dass 4.1
weder in den Abschnitten noch in den Aufgaben Leistungskurs-Stoff (sin, cos, e-Funktion, ln, Verkettung) benutzt.
Die x.2-Seiten stellen jeden Abschnitt ausdrücklich neben die ganzrationalen
Funktionen (Kasten `.unterschied-box`) und sagen in `.rechenweg-box`, welcher
Rechenweg wo erklärt ist; ein Rechenweg mit LK-Mitteln in einem GK-Abschnitt trägt
die Klasse `lk`. LK-Aufgaben erkennt `mathematik/aufgaben.js` am Abschnitt (violett, Marke „LK“);
übt eine Aufgabe LK-Stoff in einem Abschnitt für beide Kurse (Sinusgleichung bei den Nullstellen),
trägt sie `kurs: "lk"`. Der Titel nennt den Kurs nie.

**Differentialrechnung (2.1) nach der Ich-kann-Liste des Leistungskurses** (Vorgabe des Projektinhabers, Kursarbeit zur
Ableitung): Die Seite hat 17 Abschnitte. Dazugekommen sind Änderungsraten im Sachzusammenhang (Änderung, mittlere und
momentane Rate mit Einheit, Abschnitt 4), „Regeln kombinieren — und Fehler finden“ (Abschnitt 9, mit Probe über den
Differenzenquotienten), Tangenten mit vorgegebener Steigung und der Schnittwinkel mit der x-Achse (Abschnitt 10), der
rechnerische Symmetrienachweis über f(−x) (Abschnitt 12), Verschieben, Strecken und Spiegeln (Abschnitt 13), geschicktes
Ausklammern (Abschnitt 14), Polynomdivision und Koeffizientenvergleich (Abschnitt 15) und die Begriffe Extremstelle,
Extremwert, Extrempunkt (Abschnitt 16). Verschieben und Polynomdivision stehen in 2.1, also im Grundkurs-Stoff: Beide brauchen
nur ganzrationale Funktionen, und die Integralrechnung (4.1) benutzt die Polynomdivision für Schnittstellen. Die Formelsammlung
der Seite hat deshalb **drei** Seiten statt zwei. 2.2 hat dazu im Leistungskurs „Regeln kombinieren — und Fehler finden“ mit
Ketten-, Produkt- und Quotientenregel (Abschnitt 14). Verweise anderer Seiten auf „2.1, Abschnitt N“ (Faktencheck, Vernetzung)
zieht `tests/mss11/test-zusammenhaenge.js` nach: Es prüft ohne Browser, dass jeder Verweistext „Thema X.Y“ und „Abschnitt N“
zum Ziel passt, dass „Baut auf“ nur zurück und „Führt weiter zu“ nur nach vorn zeigt (mit Gegenstück auf der anderen Seite),
dass Leistungskurs-Stoff auf Grundkurs-Seiten „Leistungskurs“ dazusagt und dass die Faktencheck-Fälle der Vernetzung
stimmen.

**Grund- und Leistungskurs (MSS 13, Wahrscheinlichkeitsrechnung):** Anders als in MSS 11 stehen beide Kurse auf
**einer** Seite (Vorgabe des Projektinhabers); die Leistungskursabschnitte sind eingeklappt (§ 4, „Inhalte nur für den
Leistungskurs“). Der Lehrplan Rheinland-Pfalz war beim Bau nicht abrufbar; die Aufteilung folgt den Bildungsstandards
(grundlegendes und erhöhtes Anforderungsniveau) und der Vorgabe des Projektinhabers für den Grundkurs. In den Themen 1–6
gehören alle bisherigen Abschnitte zu beiden Kursen, und je ein neuer Abschnitt am Ende vertieft für den Leistungskurs:
Thema 1 Abzählen mit der Produktregel und Geburtstagsproblem, Thema 2 Simpson-Paradoxon (Teilquoten und Gesamtquote),
Thema 3 die Regel von Bayes in Chancen-Form (Tests hintereinander), Thema 4 paarweise und gemeinsame Unabhängigkeit von
drei Ereignissen, Thema 5 hypergeometrische Verteilung (Faustregel n ≤ 0,05 · N), Thema 6 stetige Zufallsgrößen
(Dichte, Verteilungsfunktion als Integralfunktion, Erwartungswert als Integral). Thema 7 „Schätzen von Wahrscheinlichkeiten“: Grundkurs σ-Umgebungen und Prognoseintervall (nach innen
gerundet), relative Häufigkeit mit σ : n und 1/√n-Gesetz, Konfidenzintervall (abgelesen an der Ellipse und mit der
Näherung h ± c · √(h · (1 − h) : n)), Deutung des Niveaus durch Simulation; Leistungskurs die genauen Grenzen über die
quadratische Ungleichung und der Stichprobenumfang. Thema 8 „Testen von Hypothesen“: Grundkurs Alternativtest mit
Fehlern 1. und 2. Art, Abwägen von Grenze und n, ein- und zweiseitiger Signifikanztest; Leistungskurs Fehler 2. Art und
Güte beim Signifikanztest, Ablehnungsbereich mit Φ und Stetigkeitskorrektur. Gerechnet wird überall mit den gerundeten
Werten aus Thema 6: c = 1,64 / 1,96 / 2,58 für 90 / 95 / 99 % (zweiseitig), z = 1,28 / 1,64 / 2,33 für einseitige
10 / 5 / 1 %. Zahlen mit vier Stellen schreiben die Seiten ohne Tausenderpunkt (`useGrouping: "min2"`: 1068, aber
10.000). Die beiden Prüfungen teilen `tests/lib/stochastik.js` (eigene Binomialverteilung, Φ, genaue Grenzen durch
Halbieren, SVG lesen, Kontrollfragen, `pruefeKurse()`, Rahmen und Formelsammlung); Zufallsstichproben (Thema 7,
Abschnitt 4) haben einen festen Startwert je Serie, und die Prüfung verlangt dazu, dass sie über zwanzig Serien zur
Binomialverteilung passen. Die Formelsammlungen (`sw`, `ht`) rechnen auch die Zahlen in ihrem Text nach (`TEXT` in
`sw-svgs.py`, `ht-svgs.py`) — so fiel ein falsch gerundetes 0,0533 statt 0,0534 auf.
* **Hinweise erklären den Fehler**, sie stellen ihn nicht bloß fest. „Das
  Halbieren fehlt: … ist das umschließende Rechteck, nicht das Dreieck" statt
  „Falsch".
* **Musterlösung immer**, mit dem gerechneten Weg in Schritten — und bei
  Umkehraufgaben mit einer **Probe**.

**Anwendungsaufgaben (MSS 11, Kapitel 5 „Faktencheck“, `06-anwendungsaufgaben/`)** sind
anders gebaut als die Übungsaufgaben: zwanzig feste Fälle mit echten, belegten Daten statt
gewürfelter Zahlen, aufgebaut wie das Geometrie-Rätsel der Klasse 8 (Stufen, Buchstabe je Fall,
Pass). Jeder Fall ist ein Objekt in `faelle-*.js`: Behauptung, Hintergrund mit Quellen, Modell,
Zeichnung, Schritte mit Feldern (`soll`, `tol`, `falsch[]` mit Hinweis), Urteil mit vier
Antworten. **Alle Zahlen in den Texten werden dort aus dem Modell berechnet**, nie abgeschrieben.
Kernschritte (`kern: true`) sind der Beleg und lassen sich nicht aufdecken; Zwischenschritte schon
(Ersatzwerte). `test-anwendungsaufgaben.js` rechnet jeden Sollwert auf einem anderen Weg nach
(Simulation, Simpson, Abtasten) und verlangt für jedes Feld einen eigenen Wert in `SOLL`, für
jede Kurve eine eigene Funktion in `FIG` — ein neuer Fall ohne beides fällt durch. Grundkursfälle
dürfen weder Sinus, Kosinus noch Kettenregel enthalten noch auf LK-Abschnitte verweisen.
Eingetragen wird alles dort, wo es geprüft wird: Auch die Knobelfrage hat Felder
(`knobelFelder`, gleicher Vertrag wie die Schritte, Sollwerte in `KN` der Prüfung), die
Modellkritik und das Exit-Ticket sind Textfelder, der Lösungssatz steht unter der Buchstabenleiste.
Die Musterantwort der Modellkritik öffnet sich erst nach einem eigenen Satz. Hinweistexte werden
als HTML gesetzt (`<sup>` ist erlaubt); die Prüfung verlangt, dass kein rohes HTML zu sehen ist.

### Die Kollisionsprüfung — hier steckt der meiste Ärger

`ohneKollision()` **wirft**, wenn nichts übrig bleibt. Das ist kein rot
gewordener Test, sondern ein Absturz im Browser beim Würfeln — er trifft die
Schülerin, nicht die Entwicklung. Deshalb:

* **Die häufigste Ursache ist ein abgeleiteter Wert in der Liste, der mit einem
  gegebenen zusammenfällt.** Bei der Trapezaufgabe stand `(2 · A) / (a + c)` in
  der Liste — das *ist* die Höhe h, die schon drinstand. Also fiel jeder
  Kandidat durch, und der Generator warf bei jedem Aufruf. In die Liste gehören
  nur die **wirklich gegebenen** Größen und die **wirklich möglichen**
  Fehlerwerte, jeder genau einmal.
* Manche Fassungen haben deshalb eine **Frühwarnung**: Bleiben von mehr als 20
  Kandidaten weniger als 2 übrig, werfen sie mit „vermutlich steht ein Wert
  doppelt in der Liste". Diese Meldung ist fast immer wörtlich zu nehmen.
* Ein Fall, der *nie* vorkommt, ist derselbe Fehler mit umgekehrtem Vorzeichen:
  Bei 45° sind Sinus und Kosinus gleich, bei D = 0 fällt die Diskriminante mit
  einem Quadrat zusammen, bei positivem Sinus ist `180° − x₂ = x₁`. Dann
  kollidiert die Gruppe *immer* und der Sonderfall verschwindet lautlos aus dem
  Aufgabenvorrat. Abhilfe: an dieser Stelle `NaN` eintragen
  (`v.alpha === 45 ? NaN : …`), statt den Kandidaten zu opfern.
* Für mehrere Eingabefelder gibt es `ohneFeldKollision(kandidaten, gruppen, eps)`:
  Kollidieren müssen die Werte nur **innerhalb eines Feldes**, denn nur dort
  entscheidet die Zahl über den Hinweis. Zwischen zwei Feldern darf dieselbe
  Zahl stehen. `eps` darf eine Liste sein — ein auf ganze Grad gerundetes Feld
  braucht einen anderen Mindestabstand als eines mit drei Nachkommastellen.
* **Die Reihenfolge in der `falsch`-Liste ist bedeutsam.** Fallen zwei
  Fehlerwerte auf dieselbe Zahl, nennt die Seite den zuerst geprüften Hinweis;
  `pruefeAufgabe()` verlangt dann nur noch die Zurückweisung. Der aussagekräftigere
  Hinweis gehört also nach vorn.

### Figuren in der Aufgabenstellung

`promptHtml` wird über `innerHTML` gesetzt, **eingebettetes SVG funktioniert
also**. Die Flächeninhalte nutzen das für alle Aufgaben der Stufe *einfach*: Die
Maße stehen an der Figur statt im Text, genau wie im Buch.

Wo das geschieht, gilt der oberste Grundsatz doppelt — die Zeichnung muss die
Zahlen tragen, mit denen die Musterlösung rechnet. Die Prüfung liest sie deshalb
über `liesRoh` aus dem SVG zurück (statt aus dem Text) und rechnet damit nach;
Vorbild ist `figurMasse()` in `test-flaecheninhalte.js`. Eine Figur, die 5 cm
zeichnet und 6 cm meint, fiele sonst niemandem auf.

## 6. Prüfungen

`tests/README.md` beschreibt Aufbau und Werkzeuge im Einzelnen und ist beim
Schreiben einer neuen Prüfung die erste Anlaufstelle. Das Wichtigste:

```bash
bash tests/alle-tests.sh              # alles (mehrere Minuten)
bash tests/alle-tests.sh flaechen     # nur passende Dateinamen
```

`alle-tests.sh` bringt seine Umgebung selbst mit und startet bei Bedarf den
Prüfserver. **Wer eine Prüfdatei oder ein Werkzeug einzeln aufruft, muss beides
selbst setzen** — sonst kommt nur `Cannot find module 'playwright'`:

```bash
python3 tests/server.py &                       # falls noch keiner läuft
export NODE_PATH=/opt/node22/lib/node_modules
/opt/node22/bin/node tests/klasse-8/test-flaecheninhalte.js
```

Ein vollständiger Lauf dauert lange: im Hintergrund starten, Ausgabe **direkt in
eine Datei** schreiben (nicht durch eine Pipe — die puffert, und bei einem
Abbruch ist alles weg), und keine geprüfte Datei anfassen, solange er läuft.
Wird währenddessen doch etwas geändert, ist das Ergebnis wertlos und der Lauf
gehört wiederholt — ein grünes Ergebnis für einen Stand, den es nicht mehr gibt,
ist schlimmer als keines.

**Eine neue Seite ohne zugehörige `tests/…/test-*.js` gilt als unfertig.**

### Drei Ebenen

| Ebene | Datei | Gilt für |
| --- | --- | --- |
| Gesamt | `test-seiten-gesamt.js` | jede Seite: lädt hell und dunkel ohne Fehler, jeder Verweis und jede Sprungmarke lösen auf |
| Zusagen | `test-alle-themen.js` | jedes Grundwissen-Thema: Regler lügen nicht, ≥ 3 Kontrollfragen mit genau vier Antworten und genau einer richtigen, vier Reiter, alle Aufgaben mit Musterlösung und ausreichender Streuung |
| Fachlich | `themen/test-*.js`, `klasse-8/test-*.js` | der Inhalt einer einzelnen Seite |
| Vollbild | `klasse-8/test-vollbild.js` | die Geometrieseiten mit „Zeichenfläche vergrößern" |

**Was sich selbst findet und was nicht** — dieser Unterschied ist die häufigste
Quelle stillschweigend ungeprüfter Neuerungen:

* `test-seiten-gesamt.js` und `test-alle-themen.js` lesen das Dateisystem
  (`tests/lib/themen.js`). Ein neues Grundwissen-Thema wird dadurch
  **automatisch** mitgeprüft — es muss die Zusagen also von Anfang an erfüllen.
  Ebenso `test-aufgaben-abschnitte.js` (jede Seite mit `#exercises-mount` unter `mathematik/` und `physik/`) und
  `test-selbsteinschaetzung.js` (Grundwissen, MSS, die Term- und Körperseiten der Klasse 8, die Physikseiten der Klasse 8; die
  Geometrieseiten der Klasse 8 per Liste).
* `test-vollbild.js` dagegen führt seine Seiten in einer **fest verdrahteten
  Liste** `SEITEN` samt Knopf- und SVG-Kennung. Eine neue Geometrieseite mit
  Zeichenfläche muss dort von Hand eingetragen werden, sonst bleibt ihr Vollbild
  ungeprüft.
* Ebenso braucht jede neue Seite ihre eigene fachliche Prüfdatei — die entsteht
  nicht von selbst.

Das Vollbild hat drei Fehler, die nachweislich schon aufgetreten sind und
deshalb festgehalten sind: Der Knopf zum Beenden muss sichtbar **und** anklickbar
bleiben (sonst ließ sich das Vollbild auf dem iPad nicht mehr verlassen), die
Zeichenfläche muss wirklich größer werden (gemessen wird die **nutzbare** Fläche,
also der von der `viewBox` gefüllte Teil — nicht das Rechteck des Elements), und
ein Klick muss dort ankommen, wo er hinzeigt.

### Was eine fachliche Prüfung leisten muss

* **Unabhängig nachrechnen.** Die Prüfung darf die Formel der Seite nicht
  wiederverwenden, sondern muss sie zweitrechnen. Flächen aus dem SVG über die
  Gaußsche Trapezformel, Maßstab aus zwei bekannten Punkten zurückgerechnet.
* **Über viele Reglerstellungen laufen**, nicht nur über die Anfangsstellung.
* **Aufgaben von beiden Seiten prüfen** (`pruefeAufgabe()`): Die richtige
  Antwort muss anerkannt werden, und **jeder** vorgesehene Fehlerwert muss genau
  seinen Hinweis auslösen.
  Mit `loesung: true` liest sie auch die Musterlösung: Die fett gesetzten Ergebnisse müssen der Reihe nach die nachgerechneten Antworten
  zeigen. Neue Prüfungen schalten das ein — ohne es blieb eine Musterlösung mit falscher Spannung unbemerkt.
* **Auch im Dunkelmodus laufen** und dort `pruefeKontrast()` mitnehmen;
  `pruefeNotation()` in beiden Modi.
* **Skriptfehler sind Fehler**: `for (const s of page.stoerungen) pruefe(false, s)`.

Zwei Kleinigkeiten der Helfer, die man einmal wissen muss:

* `setzeRegler()` gibt den **wirklich gesetzten** Wert zurück, nicht den
  gewünschten. Weicht er ab, hat der Regler begrenzt oder auf sein Raster
  gerundet — und dann ist der Rückgabewert die Wahrheit, mit der weitergerechnet
  wird. Nie annehmen, der Wunschwert sei angekommen.
* `wuerfle()` liefert den Aufgabentext als **Klartext mit vereinheitlichten
  Leerzeichen** (`innerText`, dann `\s+` → ein Leerzeichen). Deshalb verschwinden
  Auszeichnungen, und deshalb dürfen die regulären Ausdrücke in `deute()` weder
  HTML noch doppelte Leerzeichen erwarten.

### Fallstricke, die mehrfach Zeit gekostet haben

* **In `muster`-Zeichenketten darf kein HTML stehen.** Die Rückmeldung wird über
  `innerText` gelesen, `<em>`/`<strong>` sind dort weg. Also `"halben Periode"`,
  nicht `"halbe</em> Periode"`.
* **Zahlen, die die Prüfung braucht, gehören in den Aufgabentext** — nicht nur
  in eine Feldbeschriftung. `wuerfle()` liest `.aufgabe-prompt`.
* **Gute Schreibweise lässt Teile weg — der reguläre Ausdruck muss das
  aushalten.** Eine Seite schreibt `x` statt `1x`, `−x` statt `−1x` und
  `h(x) = −5x` statt `−5x + 0`. Wer den Term starr als
  `(-?\d*)x ([+-]) (\d+)` liest, bekommt eine Prüfung, die nur **manchmal**
  fehlschlägt — nämlich wenn der Sonderfall gezogen wird. Solche Muster gehören
  gegen alle Randfälle einzeln geprüft, bevor man sie einbaut; ein
  Fünfzeiler mit `node -e` genügt dafür. (Gefunden in
  `test-lineare-funktionen.js`, A7: zwei von 3348 Prüfungen, nach vielen
  grünen Läufen.)
* **Streuungsschranken werden gemessen, nicht geschätzt.** `ohneKollision()`
  siebt einen guten Teil der Liste weg, und bei gemischten Zweigen (erst Fall
  wählen, dann Kandidat) liegt jede Rechnung auf dem Papier zu hoch. Der Wert
  für `mindestensVerschieden` kommt aus `werkzeug-streuung.js`, die Messung als
  Kommentar daneben. Eine zu hohe Schranke macht den Gesamtlauf **launisch**:
  Er schlägt hin und wieder an einer Stelle fehl, an der nichts kaputt ist —
  das ist schlimmer als eine etwas zu niedrige Schranke.
* **Die Schranke hängt an der Rundenzahl.** Das Werkzeug meldet sie für
  **30 Züge**. Prüft eine Aufgabe mit anderer `runden`-Zahl, gehört die Schranke
  dafür neu gerechnet — mehr Züge bedeuten mehr verschiedene Aufgaben und damit
  eine höhere Schranke:

  ```bash
  export NODE_PATH=/opt/node22/lib/node_modules
  N=/opt/node22/bin/node
  $N tests/werkzeug-streuung.js 07-quadratwurzeln          # Grundwissen: Namensteil
  UPLANT_ZUEGE=25 $N tests/werkzeug-streuung.js \
      /mathematik/klasse-8/geometrie/flaecheninhalte.html  # sonst: Seitenpfad
  ```

  Das Werkzeug würfelt jede Aufgabe 200-mal, rechnet daraus die Größe der
  gezogenen Menge zurück (Sammelbilderproblem) und simuliert das 10⁻⁴-Quantil
  für vorsichtshalber `0,8 · n`. Diese Zahl gehört in `mindestensVerschieden`,
  die Messung als Kommentar daneben.
* **Große Kandidatenlisten nicht beim Laden des Moduls bauen.** 40 000 Einträge
  beim Seitenaufbau sind spürbar; Faktoren getrennt ziehen.
* **`page.mouse.click` rollt die Seite nicht.** Vor jedem Klick
  `scrollIntoView`, sonst landet der Klick außerhalb des Fensters und geht
  stumm verloren. Und der Rahmen der Zeichenfläche gehört vor **jedem** Klick
  neu gemessen — sonst sind die späteren Klicks um die Rollhöhe versetzt, und
  die Prüfung meldet einen Fehler, den es gar nicht gibt.
  `tests/lib/konstruieren.js` nimmt einem das ab (`neueWerkbank()`).
* **Punktnamen über die Gruppe zuordnen** (`.th-punkt-gruppe[data-name]`), nicht
  über den nächstgelegenen Text — bei zwei dicht beieinanderliegenden Punkten
  vertauscht das die Zuordnung.
* **`nr` in `pruefeAufgabe()` ist die laufende Nummer in der `AUFGABEN`-Liste**,
  aus der die erwartete Stufe zurückgerechnet wird. Wird die Liste umsortiert,
  **muss die Prüfung mitgezogen werden** — sonst prüft sie stillschweigend die
  falsche Aufgabe. Beim Umstellen auf Dreieck/Parallelogramm/Trapez war genau
  das nötig.
* **Playwright behandelt in dieser Fassung eine Zeichenkette als `pageFunction`
  wie einen Ausdruck**, nicht wie eine Funktion. Messhelfer werden deshalb
  einmal über `eval` auf `window` gelegt und danach aus echten Pfeilfunktionen
  heraus aufgerufen. Einzelheiten in `tests/README.md`.

### Die Prüfung selbst prüfen

Eine Prüfung, die nicht fehlschlagen kann, ist wertlos. Bei jeder neuen Prüfung:
**eine gezielte Mutation in den Code einbauen und nachsehen, ob sie anschlägt** —
eine Ecke um 0,4 cm verschieben, einen Lösungswert um 2 % verstellen. Schlägt
sie nicht an, fehlt eine Prüfung. Danach zurücksetzen.

Die beiden Prüfungen, die jede Seite durchgehen (`test-aufgaben-abschnitte.js`,
`test-selbsteinschaetzung.js`), nehmen für Gegenproben `UPLANT_SEITEN=kreis,03-brueche` —
dann laden sie nur Seiten, deren Pfad einen der Teile enthält.

So wurde auf der Flächeninhalte-Seite gefunden, dass der Zusammenschau-Abschnitt
zwar die Ecken zählte, aber den gezeichneten Flächeninhalt nie gemessen hat.

## 7. Sprache und Schreibweise

Alle Inhalte auf Deutsch, auch Code-Kommentare, Commit-Nachrichten und
Prüfmeldungen. Typografisch sauber: echtes Minuszeichen `−`, Malpunkt `·`,
Anführungszeichen „…", Dezimalkomma, Tausenderpunkt.

**Personennamen** (Vorgabe des Projektinhabers): Ausgedachte Personen — in Aufgaben, Beispielen,
Kontrollfragen, Streitgesprächen, Hinweisen für Lehrkräfte, Formelsammlungen und Arbeitsblättern — heißen
nur **Michael, Thomas, Johannes** oder **Simone, Caroline, Petra**. Beim Ersetzen bleibt das Geschlecht
(sie/er, ihr/sein), und zwei Personen auf derselben Seite heißen verschieden. Genitiv: Thomas’, Johannes’,
Michaels. Echte Personen (Carl Friedrich Gauß) und Literaturangaben bleiben, wie sie sind.
`tests/test-namen.js` sucht in Seiten, Skripten, Quellen und PDFs nach gängigen anderen Vornamen; taucht
ein neuer auf, gehört er in die Liste `VERBOTEN`.

`tests/lib/notation.js` lehnt Schreibweisen ab, die beim Aufbereiten von Zahlen
entstehen: `−−`, `+ −`, `NaN`, `undefined`, `Infinity`, `= =`, `· ·`, `[object`,
und `−0`. Sie sind der zuverlässigste Anzeiger für einen Fehler in der
Zahlenaufbereitung — deshalb wird nicht das Symptom versteckt, sondern die
Ursache behoben.

Formelzeichen in Überschriften, die in Großbuchstaben gesetzt sind (`.box-label` der Kästen, `h2` der
Formelsammlungen), stehen in `<span class="gr">`: Sonst wird aus φ ein Φ — ein anderes Zeichen mit anderer Bedeutung —,
aus α ein A, aus β ein B, aus p ein P. Die Regel `.gr { text-transform: none; }` steht in `assets/site.css`.

Brüche werden als echte Brüche gesetzt, Zähler über Nenner:
`<span class="bruch"><span class="z">a + c</span><span class="n">2</span></span>`.

Kommentare erklären **warum**, nicht was. Eine Zeile, die festhält, warum ein
Regler auf `0 ≤ v ≤ a − c` begrenzt ist, verhindert, dass jemand die Grenze
später „aufräumt" und damit die Zeichnung falsch macht.

## 8. Git

Entwicklungszweig, Commit und Push wie in der jeweiligen Aufgabenstellung vorgegeben.
Pull Requests werden immer automatisch durchgeführt — so vom Projektinhaber festgelegt. Ist eine Aufgabe fertig und gepusht, gehört dazu: Pull Request gegen den Standardzweig anlegen (oder den schon bestehenden des Zweigs aktualisieren), Beschreibung mit dem Prüfergebnis füllen und mergen (Merge-Commit, wie bei den bisherigen). Voraussetzung für den Merge ist ein grüner Gesamtlauf auf genau dem gepushten Stand (§ 6) und ein konfliktfreier PR; ist eines davon nicht erfüllt, wird erst behoben und dann gemergt — nie umgekehrt. Nach dem Merge ist der Zweig erledigt: Neue Arbeit beginnt auf demselben Zweignamen, neu aufgesetzt auf den Standardzweig.

Commit-Nachrichten auf Deutsch: erste Zeile als Zusammenfassung, dann ein
Absatz, der das **Warum** erklärt — besonders bei fachlichen Entscheidungen
(„Die Dreiecksherleitung hat das Parallelogramm benutzt und hätte an erster
Stelle vorgegriffen"). Kein Modellname in Commits, PR-Texten oder Code.

## 9. Umgebung

* Kein Build-Schritt, keine Abhängigkeiten zur Laufzeit. Was im Browser läuft,
  steht als Quelltext im Repo.
* Node für die Prüfungen: `/opt/node22/bin/node`,
  `NODE_PATH=/opt/node22/lib/node_modules`.
* Chromium liegt vorinstalliert unter `/opt/pw-browsers/chromium`.
  **Kein `playwright install`** — weder nötig noch möglich.
* Prüfserver: `python3 tests/server.py`, Port 8936 (`UPLANT_PORT`).
