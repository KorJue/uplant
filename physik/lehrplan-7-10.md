# Lehrplan Physik Rheinland-Pfalz, Klassenstufen 7 bis 9/10: Auszug und Abgleich

**Quelle:** „Lehrpläne für die naturwissenschaftlichen Fächer für die weiterführenden Schulen in Rheinland-Pfalz. Biologie,
Chemie, Physik. Klassenstufen 7 bis 9/10“, Ministerium für Bildung, Wissenschaft, Weiterbildung und Kultur, Mainz 2014.
Vom Projektinhaber am 27.12.2026 als PDF übergeben (220 Seiten) mit dem Auftrag, ihn für die Arbeit zu verwenden.
Seitenangaben sind die gedruckten Seitenzahlen; im PDF liegt jede Seite zwei Seiten weiter hinten.

Diese Datei fasst den Teil Physik in eigenen Worten zusammen (S. 91–123 und 192–214). Das PDF selbst liegt nicht im
Repository (17 MB, öffentliches Repository). Die Teile Biologie (S. 15–48) und Chemie (S. 49–90) sind hier **nicht** ausgewertet:
Für eine Seite in diesen Fächern wird das PDF wieder gebraucht.

`tests/physik/test-lehrplan.js` liest die Zeilen „Fachbegriffe (verbindlich)“, „Auf uplant“ und „Begriffe offen“ und
vergleicht sie mit den Seiten und mit den Hinweisen für Lehrkräfte.

## Was verbindlich ist und was nicht (S. 9–14, 96/97)

| Teil der Themenfeld-Doppelseite | Verbindlich? |
| --- | --- |
| Intention (einleitender Text) | **ja** |
| Kompetenzen | **ja** — das, was Schülerinnen und Schüler tun; „z. B.“ in Klammern ist nur ein Beispiel |
| Beitrag zu den Basiskonzepten (Teilkonzepte) | **ja** |
| Fachbegriffe | **ja** — weitere Begriffe nur, wo sie zum Verstehen gebraucht werden; Überfrachtung ist „dringend zu vermeiden“ |
| Kontexte (Mindmap) | nein, Vorschläge zum Auswählen |
| Differenzierung | nein: Grundverständnis und mögliche Vertiefungen, dort auch der Grad der Mathematisierung |

* Ein Themenfeld sind etwa **15 Unterrichtsstunden**.
* Die **Reihenfolge** ist vorgegeben und darf nur in begründeten Fällen geändert werden (S. 14, 94): 1. Lernjahr TF 1–4,
  2. Lernjahr TF 5–8, 3. Lernjahr TF 9–12. Klassenstufen nennt der Lehrplan dazu nicht; die legt der Projektinhaber fest
  (`themenfelder-7-10.md`).

## Didaktische Leitlinien (S. 92–95)

* **Kraft dynamisch einführen:** Kraft ist das Maß für die Stärke einer Wechselwirkung zwischen zwei Partnern.
* **Strom – Antrieb – Widerstand:** Ein Strom braucht einen Antrieb und wird durch Widerstände beeinflusst — in TF 6 mit der
  Spannung, in TF 8 mit der Temperaturdifferenz, in TF 9 quantitativ. TF 9 baut ausdrücklich auf der Analogie zu TF 8 auf.
* **Energie statt vieler Begriffe:** Auf „Arbeit“, „Wärme“ und „Energieformen“ kann verzichtet werden; der Lehrplan spricht von
  Energie, Energieträgern, Trägerwechsel und Energiestrom (Leistung).
* **Mathematisieren in Stufen:** Proportionalitäten in Worten sichern, bevor Formeln kommen; nicht jede Formel herleiten, aber
  jede plausibel machen; auf Einheiten achten.
* **Spirale:** Teilchenmodell in TF 1, 3 und 5; Absorption in TF 1, 2 und 5; Energie in TF 4, 6, 8, 9 und 10.

## Kompetenzschwerpunkte (S. 207)

| Schülerinnen und Schüler können … | TF |
| --- | --- |
| *Fachwissen:* Konzepte zur Problemlösung nutzen | 3, 6, 8, 9, 10, 12 |
| mit Geräten, Stoffen, Verfahren umgehen | 1, 4, 9 |
| Fachwissen strukturieren, Erklärungszusammenhänge herstellen | 2, 3, 4, 6, 8, 9, 10, 11 |
| *Erkenntnisgewinnung:* untersuchen, experimentieren | 1, 2, 3, 4, 6, 8, 9, 11, 12 |
| modellieren | 2, 3, 5 |
| Erkenntnisse und Erkenntnisprozess reflektieren | 7, 11, 12 |
| *Kommunikation:* Informationen sachgerecht entnehmen | 5, 6, 7, 11 |
| präsentieren und dokumentieren | 1, 2, 4, 7, 11 |
| argumentieren und diskutieren | 5, 8, 12 |
| *Bewertung:* Bewertungskriterien festlegen und anwenden | 8, 9 |
| Handlungsoptionen erkennen und aufzeigen | 1, 5, 10 |
| Sachverhalte einordnen und multiperspektivisch bewerten | 6, 7, 10 |

---

## TF 1 — Akustische Phänomene

*Schall im Basiskonzept Wechselwirkung* · S. 100/101 · Auf uplant: `physik/klasse-7/akustische-phaenomene/` (Klasse 7)

* **Intention:** Einstieg in die Arbeitsweisen (beobachten, messen, Modell verwenden). Schallerzeugung durch Schwingung,
  Informationsübertragung Sender – Träger – Empfänger, Reflexion und Absorption, Lärmschutz an Quelle, Ausbreitung, Empfänger.
* **Kompetenzen:** Schallpegel messen · Schallerzeugung nach Kriterien beobachten und beschreiben · Experimente nach Anleitung
  durchführen und auswerten (Saitenlänge und Tonhöhe, Anregung und Lautstärke) · Töne als qualitative Schwingungsbilder
  dokumentieren · eigene Hörgewohnheiten mit Blick auf Hörschäden bewerten.
* **Teilkonzepte:** Frequenz ↔ Tonhöhe, Amplitude ↔ Lautstärke · Schall versetzt Körper in Schwingung · Teilchenstöße übertragen
  Schall · Sender, Informationsträger, Empfänger · endliche Schallgeschwindigkeit.
* **Fachbegriffe (verbindlich):** Schall · Schwingung · Amplitude · Frequenz · Schallgeschwindigkeit
* **Vertiefung:** Echo, Resonanz, Schallgeschwindigkeit in verschiedenen Trägern, Reflexion und Absorption an Materialien,
  quantitative Schwingungsbilder und Schallpegel.

**Abgleich**

* Da: Schallerzeugung beobachten und beschreiben (Thema 1, Abschnitt 1), Saitenlänge und Tonhöhe, Anregung und Lautstärke mit Protokoll
  (Abschnitte 2 und 5), Schwingungsbilder (Abschnitte 3 und 6), Amplitude ↔ Lautstärke (Abschnitt 3), Frequenz ↔ Tonhöhe (Abschnitt 4),
  Sender – Informationsträger – Empfänger (Thema 2, Abschnitt 1), Teilchenstöße übertragen Schall (Abschnitt 2), endliche Schallgeschwindigkeit
  (Abschnitt 3), Schall versetzt Körper in Schwingung (Thema 2, Abschnitt 2, und Thema 3, Abschnitt 1), Schallpegel (Thema 3, Abschnitt 3),
  eigene Hörgewohnheiten bewerten (Abschnitt 4), Lärmschutz an Quelle, Ausbreitung und Empfänger (Abschnitt 5).
* Nur im Unterricht: Schallpegel selbst messen und Experimente selbst durchführen (Versuchsvorschläge in den Hinweisen für Lehrkräfte).
* Vertiefung: Echo, Schallgeschwindigkeit in verschiedenen Trägern, Reflexion und Absorption an Materialien (Thema 2, Abschnitte 4 bis 6),
  Resonanz (Abschnitt 7, optional), Schwingungsbilder und Schallpegel mit Zahlen (Regeln −6 dB, +3 dB).
* Darüber hinaus: Antiproportionalität an der Saite (Thema 1, Abschnitt 5), Hör- und Stimmbereiche (Thema 3, Abschnitt 2, aus dem Schulbuch),
  Stimme und Instrumente sowie Richtungshören (optional).

## TF 2 — Optische Phänomene an Grenzflächen

*Licht im Basiskonzept Wechselwirkung* · S. 102/103 · Auf uplant: `physik/klasse-7/optische-phaenomene/` (Klasse 7)

* **Intention:** Wechselwirkung von Strahlung und Materie: Reflexion, Absorption (Schatten), Brechung. Informationsübertragung ohne
  materiellen Träger. Strahlenmodell (Randstrahlen) zum Zeichnen und Vorhersagen.
* **Kompetenzen:** einfache Experimente zu Reflexion, Brechung, Absorption planen, durchführen, protokollieren · Strahlenmodell zum
  Darstellen und Vorhersagen nutzen · Diagramme aus Messwerten anfertigen · Diagramme zum Strahlenverlauf auswerten.
* **Teilkonzepte:** Licht wird an Grenzflächen reflektiert und/oder gebrochen und absorbiert (Erwärmung) · Absorption von Teilen des
  Spektrums ändert den Farbeindruck · endliche Lichtgeschwindigkeit.
* **Fachbegriffe (verbindlich):** Licht · Brechung · Reflexion · Absorption · Lichtgeschwindigkeit
* **Vertiefung:** Strahlenverläufe an beliebigen Grenzflächen konstruieren, Zusammenhang Einfalls- und Brechungswinkel, Dispersion,
  Farbe durch Absorption, Streuung, Totalreflexion. Linsen kommen im Grundverständnis nur als beobachteter Strahlenverlauf vor.

**Abgleich**

* Da: Strahlenmodell mit Randstrahlen zum Darstellen und Vorhersagen (Thema 1, Abschnitte 2 und 3; Thema 2, Abschnitte 1 bis 3), endliche
  Lichtgeschwindigkeit (Thema 1, Abschnitt 4), Reflexion, Absorption und Erwärmung an Grenzflächen (Abschnitte 5 bis 7), Brechung mit Diagramm
  aus Messwerten (Abschnitt 8), Informationsübertragung ohne Träger (Licht aus dem Weltraum, Abschnitt 4), Absorption von Teilen des Spektrums
  ändert den Farbeindruck (Thema 3, Abschnitte 2 und 3).
* Nur im Unterricht: Experimente zu Reflexion, Brechung und Absorption selbst planen, durchführen und protokollieren (Hinweise für Lehrkräfte);
  Diagramme anfertigen üben zusätzlich die Arbeitsblätter.
* Vertiefung: Einfalls- und Brechungswinkel (Thema 1, Abschnitt 8), Totalreflexion (Abschnitt 9), Konstruktion von Strahlenverläufen (Thema 2,
  Abschnitt 3), Dispersion (Thema 3, Abschnitt 1), Farbe durch Absorption (Abschnitt 2), Streuung (Abschnitt 6, optional).
* Darüber hinaus, nach dem Schulbuch: Brille, Lupe, Fernrohr (Thema 2, Abschnitte 5 bis 7, das letzte optional), additive Mischung und
  Farbensehen (Thema 3, Abschnitte 4 und 5). Wer Zeit sparen muss, kürzt hier.

## TF 3 — Thermische Ausdehnung in Experiment und Modell

*Temperatur im Basiskonzept Materie* · S. 104/105 · Auf uplant: `physik/klasse-8/thermische-ausdehnung/`

* **Intention:** zwei Schwerpunkte — die experimentelle Methode an der Volumen- und Längenänderung (auch kleine Effekte sichtbar
  machen) und der **bewusste Umgang mit Modellvorstellungen**: Das einfache Teilchenmodell erklärt die Ausdehnung der Metalle, aber
  nicht das Zusammenziehen von Gummi oder die Anomalie des Wassers.
* **Kompetenzen:** einfache Experimente planen, durchführen, dokumentieren · Strategien zum Sichtbarmachen kleiner Effekte
  entwickeln · Verhalten von Stoffen bei Temperaturänderung mit dem Teilchenmodell beschreiben · an Beispielen begründen, dass das
  einfache Teilchenmodell Grenzen hat.
* **Teilkonzepte:** Stoffe bestehen aus Teilchen, die sich bewegen und miteinander wechselwirken.
* **Fachbegriffe (verbindlich):** Aggregatzustand · Teilchen · Teilchenmodell · Temperatur · thermische Ausdehnung
* **Vertiefung:** graphische Auswertung, mathematische Herleitungen; Gase quantitativ mit der Folgerung auf einen absoluten Nullpunkt.
  Die Grenzen des Modells gehören „in jedem Fall“ dazu, auch auf dem Grundniveau.

**Abgleich**

* Da: Ausdehnung als Messreihe, Messuhr und Bimetall für kleine Effekte, Teilchenmodell und Aggregatzustände, absoluter Nullpunkt; die
  Grenzen des einfachen Teilchenmodells an Wasser und Gummi (Aggregatzustände, Abschnitt 4).
* Geht darüber hinaus: Boyle-Mariotte, Amontons, allgemeine Gasgleichung, Energie bei den Übergängen (Vorgabe des Projektinhabers).

## TF 4 — Dynamische Phänomene

*Bewegungsänderungen im Basiskonzept Wechselwirkung* · S. 106/107 · Auf uplant: `physik/klasse-8/dynamische-prozesse/`

* **Intention:** Jede Änderung der Geschwindigkeit (Betrag oder Richtung) braucht eine Wechselwirkung mit einem Partner, durch
  Berührung oder berührungslos (Magnetfeld, Gravitationsfeld). Die Kraft beschreibt sie. Kraft und Energie werden durch bewussten
  Wechsel der Betrachtungsebene voneinander abgegrenzt.
* **Kompetenzen:** Experimente zu Bewegungsänderungen planen, durchführen, dokumentieren · Bewegungen darstellen (Diagramme,
  Vektoren) · Kräfte statisch und dynamisch bestimmen · Kraftpfeilpaare für Wechselwirkungen nutzen.
* **Teilkonzepte:** Geschwindigkeit hat Richtung und Betrag · Wechselwirkung ändert die Bewegung oder verformt · Masse bestimmt die
  Trägheit · an beiden Partnern gleiche Kraft, entgegengesetzt · Kräftegleichgewicht ändert nichts · **Felder** vermitteln die
  berührungslose Wechselwirkung · **Energie** bleibt erhalten; ändert sie sich, gab es eine Wechselwirkung (Reibung).
* **Fachbegriffe (verbindlich):** Geschwindigkeit · Richtung · Wechselwirkung · Masse · Trägheit · Kraft · Kräftegleichgewicht · Reibung · Energie
* **Vertiefung:** m · Δv = F · Δt, Richtungsänderungen, Impuls und Kraftstoß.

**Abgleich**

* Da: Diagramme und Vektoren, Federkraftmesser (statisch) und F = m · a (dynamisch), Trägheit, Kräftegleichgewicht, Wechselwirkungsprinzip;
  die berührungslose Wechselwirkung über Felder (Wie Kräfte wirken, Abschnitt 8: Magnet und Gravitation); die Reibung unter dem Blick
  der Energie mit der Abgrenzung von Kraft und Energie (Werkzeuge erleichtern die Arbeit, Abschnitt 5).
* Steht im Lehrplan an anderer Stelle: Rollen und Flaschenzug mit ΔE = F · Δs gehören zu **TF 10**; das Schulbuch hat sie hier.

## TF 5 — Atombau und ionisierende Strahlung

*Radioaktivität im Basiskonzept Materie* · S. 108/109 · Auf uplant: `physik/klasse-9/atombau-und-strahlung/`

* **Intention:** Kern-Hülle-Modell (aus der Chemie), einfache Versuche zur elektrostatischen Wechselwirkung, Atomkern, Zerfall als
  statistisches Gesetz, Energieabgabe der Strahlung in Materie.
* **Kompetenzen:** Modelle und Simulationen nutzen · über Radioaktivität recherchieren (Wirkungen, medizinische Nutzung, Gefahren,
  Radiokarbonmethode) · über Nutzen und Gefahren argumentieren und diskutieren · Schutzmaßnahmen bewerten (Strahlungsarten, Dosis).
* **Teilkonzepte:** Protonen und Neutronen im Kern, Elektronen in der Hülle · Änderungen im Kern senden Strahlung aus · Masse und
  Ladung der Teilchen · Felder vermitteln die Wechselwirkung geladener Teilchen · Absorption kann Lebewesen schädigen.
* **Fachbegriffe (verbindlich):** Atom · Atomhülle · Atomkern · Elektron · Neutron · Proton · Radioaktivität · Halbwertszeit · Kernspaltung · Kernzerfall · ionisierende Strahlung · elektrische Ladung · Absorption
* **Vertiefung:** Streuversuch von Rutherford, Experimente zu Halbwertszeit und Reichweite, Energieabgabe in Gewebe, Zerfallsreihen.

**Abgleich**

* Da: Simulationen zu Streuversuch, Zählrohr und Zerfall, Teilchen mit Ladung und Masse, Dosis und Strahlenschutz, Kernspaltung;
  Radiokarbonmethode (Atome und ihre Strahlung, Abschnitt 10); medizinische Nutzung, Abwägen von Nutzen und Gefahren und ein
  Rechercheauftrag zu fünf Themen (Abschnitt 11). Das elektrische Feld nennt Abschnitt 1 kurz, ausgeführt wird es in TF 6
  (Elektrostatik, Abschnitt 1).
* Bleibt im Unterricht: das Vorstellen und Diskutieren der Rechercheergebnisse.
* Geht darüber hinaus: Massendefekt und E = Δm · c², Kernfusion, ITER (Vorgabe des Projektinhabers).

## TF 6 — Spannung und Induktion

*Elektrizität im Basiskonzept Energie* · S. 110/111 · Auf uplant: `physik/klasse-9/spannung-und-induktion/`

* **Intention:** Elektrizität überträgt Energie im geschlossenen Stromkreis. Der Generator ist die „Pumpe“, die Spannung der Antrieb
  (Wasser- oder Höhenanalogie). Quantitativ nur Leistung, Zeit und Energie sowie das Messen von Spannungen. Die **Stromstärke** wird
  erst in TF 9 gerechnet, damit sie nicht mit der Spannung verwechselt wird.
* **Kompetenzen:** Methoden zur Bereitstellung elektrischer Energie vergleichen und bewerten · ΔE = P · Δt für die Energienutzung im
  Haushalt · einfache Messungen und Experimente (z. B. Maschenregel, Induktion) · Aufbau und Funktion technischer Geräte aus Quellen
  erarbeiten (Kraftwerk, Generator) · das Generatorprinzip mit der Induktion erklären.
* **Teilkonzepte:** geschlossener Stromkreis · Energie strömt nur mit Antrieb, von allein zum niedrigeren Potenzial · Leistung als
  Energiestromstärke · Trägerwechsel · Nachhaltigkeit · Induktion als Wechselwirkung veränderlicher Felder · Feldlinien.
* **Fachbegriffe (verbindlich):** Spannung · Leistung · elektrischer Strom · Energie · Induktion · magnetisches Feld · Wechselwirkung
* **Vertiefung:** Maschenregel nachvollziehen, Induktionsspannung bei verschiedener Windungs- und Drehzahl, ihr zeitlicher Verlauf,
  Kraft auf Ladungsträger.

**Abgleich**

* Da: Spannung mit Wasseranalogie als Antrieb, geschlossener Stromkreis, Induktion, Generator, Feldlinien, Kraftwerke und regenerative
  Quellen, Kilowattstunde; ΔE = P · Δt im Haushalt mit acht Geräten im Vergleich und Stromkosten, die Leistung als Stärke des
  Energiestroms, der Trägerwechsel und die Nachhaltigkeit (Energie, Abschnitt 4).
* Im Unterricht: das Messen von Spannungen und die Maschenregel als Schülerversuch.
* Weicht ab: I = Q : t und W = U · I · t stehen schon hier (Gliederung des Schulbuchs); der Lehrplan hebt sie für TF 9 auf.
* Geht darüber hinaus: Transformator mit Energiebilanz, Elektromotor, CO₂-Messreihe. Wirkungsgrad ist erst in TF 10 Fachbegriff.

## TF 7 — Kosmos und Forschung

*Physik als sich weiter entwickelnde Wissenschaft* · S. 112/113 · Auf uplant: `physik/klasse-9/kosmos-und-forschung/`

* **Intention:** Physik als lebendige Wissenschaft; Schwerpunkt **Kommunikation**, nicht Stofftiefe. Der Erkenntnisweg (Beobachtung,
  Hypothese, Experiment, Gesetz und Modell) und die Entwicklung eigener Vorstellungen (z. B. Tag und Nacht, Sonnensystem) werden
  bedacht, die mediale Vermittlung von Wissenschaft wird geprüft.
* **Kompetenzen:** die Methode naturwissenschaftlicher Erkenntnisgewinnung erschließen und beschreiben · zu moderner Physik
  recherchieren · Ergebnisse sach- und adressatengerecht präsentieren · populärwissenschaftliche Informationen einordnen.
* **Teilkonzepte:** je nach Thema.
* **Fachbegriffe (verbindlich):** keine — die Lehrkraft entscheidet nach Thema
* **Vertiefung:** freie Quellenwahl, Kosmologie, Exoplaneten, Astro- und Teilchenphysik.

**Abgleich**

* Da: eigene Vorstellungen zu Tag, Jahreszeiten und Sonnensystem, Quellen prüfen (Universum, Abschnitt 4), der Weg der
  Erkenntnisgewinnung von der Beobachtung über Hypothese, Vorhersage und Prüfung zum Modell (Universum, Abschnitt 6, am Neptun und am
  widerlegten Planeten Vulkan), Recherche und adressatengerechte Darstellung zu fünf Themen moderner Forschung (Universum,
  Abschnitt 7, mit Karte auf dem Arbeitsblatt), Weltbilder (optional).
* Der Vortrag selbst und die freie Wahl der Quellen gehören in den Unterricht; das steht in den Hinweisen für Lehrkräfte.
* Der astronomische Stoff ist im Lehrplan nur ein möglicher Kontext; er folgt dem Schulbuch.

## TF 8 — Wärmetransporte und ihre Beeinflussung

*Thermische Energieströme im Basiskonzept System* · S. 114/115 · Auf uplant: `physik/klasse-10/waermetransporte/`

* **Intention:** Wärmeleitung als Strom, dessen Antrieb die Temperaturdifferenz und dessen Bremse der **thermische Widerstand** ist —
  fühlbar und damit die Vorbereitung auf den elektrischen Widerstand. Beide Richtungen: dämmen **und kühlen** (Prozessor).
* **Kompetenzen:** Experimente zu thermischen Energietransporten planen, durchführen und über Temperaturverläufe im Diagramm
  auswerten · über Möglichkeiten zum Kühlen und Dämmen argumentieren · Kühl- und Dämmmaßnahmen optimieren · sie vergleichen und
  bewerten · mit Energieflussdiagrammen das Grundprinzip von **Wärmepumpen** und Wärmekraftmaschinen erklären.
* **Teilkonzepte:** Antrieb Temperaturdifferenz · Stromstärke hängt von Art, Dicke und Querschnitt des Materials ab · Vermeiden
  unerwünschter Energieabgabe ist nachhaltig.
* **Fachbegriffe (verbindlich):** Temperatur · thermischer Strom · Energie · thermisches Gleichgewicht · Wärmepumpe
* **Vertiefung:** ΔE = c · m · ΔT, Formeln aus Experimenten gewinnen, Technik der Wärmepumpe, Entropie phänomenologisch (P = I_S · T).

**Abgleich**

* Da: Wärmeleitung nach Stoff, Dicke, Fläche und Temperaturunterschied, Abkühlkurven der Kannen, Kühlen eines
  Prozessors mit dem thermischen Widerstand R = ΔT : P und dem Vergleich von Dämmen und Kühlen (Thema 1, Abschnitt 7),
  Energieflussbilder der thermischen Maschine und der Wärmepumpe (Thema 2, Abschnitte 3 und 6).
* Nur im Unterricht: Experimente zum Energietransport planen und durchführen, Maßnahmen vor der Klasse vertreten (Hinweise für
  Lehrkräfte).
* Geht darüber hinaus: Strahlung mit der vierten Potenz, Mischungsrechnung, höchstmöglicher Wirkungsgrad, Stirlingmotor.

## TF 9 — Gesetzmäßigkeiten im elektrischen Stromkreis

*Elektrizität im Basiskonzept System* · S. 116/117 · Auf uplant: `physik/klasse-10/stromkreis/` (Klasse 10)

* **Intention:** Strom – Antrieb – Widerstand quantitativ. Jetzt kommt die Stromstärke dazu. Eine Größe zu ändern beeinflusst das ganze
  System. Analogie zur Wärmeleitung (TF 8). Anwendungen aus dem Alltag.
* **Kompetenzen:** Messverfahren im Stromkreis anwenden (z. B. Knotenregel) · einfache Experimente (z. B. U-I-Kennlinien, spezifischer
  Widerstand) · Analogien zu thermischen Strömen nutzen · Größen im Stromkreis berechnen · Gefahren und Sicherheitsmaßnahmen
  beurteilen.
* **Teilkonzepte:** Stromstärke hängt vom Widerstand ab · Energie aus U, I, t bestimmen · Leistung als Energiestromstärke.
* **Fachbegriffe (verbindlich):** Spannung · Stromstärke · Widerstand · Leistung
* **Vertiefung:** verzweigte Stromkreise quantitativ, temperatur- und lichtabhängige Widerstände, induktive und deduktive Herleitungen.

**Abgleich**

* Da: Strom- und Spannungsmesser im Stromkreis mit Knoten- und Maschenregel (Thema 1, Abschnitte 1 und 2), U-I-Kennlinien (3),
  spezifischer Widerstand und die Gegenüberstellung von elektrischem und thermischem Strom an Draht und Wand (4), P = U · I und
  E = U · I · t, nachgeprüft am erwärmten Wasser (5), Körperstrom, Schutzleiter und FI-Schalter (6), Sicherung und Kurzschluss
  (Thema 2, Abschnitt 3).
* Nur im Unterricht: selbst messen und Schaltungen aufbauen (Hinweise für Lehrkräfte).
* Vertiefung: Reihen- und Parallelschaltung quantitativ (Thema 2, Pflicht, weil das Schulbuch sie so führt), Supraleiter und Halbleiter
  sowie gemischte Schaltungen (optional). Lichtabhängige Widerstände gehören zu den Sensoren (TF 11).

## TF 10 — Energiebilanzen und Wirkungsgrade

*Maschinen im Basiskonzept Energie* · S. 118/119 · Auf uplant: `physik/klasse-10/energiebilanzen/` (Klasse 10)

* **Intention:** Energieerhaltung als nie widerlegte Erfahrung, Wirkungsgrad als genutzte durch aufgewendete Energie,
  ΔE = P · Δt = F · Δs für einfache Maschinen (Flaschenzug), Wirkungsgrade komplizierterer Maschinen (Elektromotor).
* **Kompetenzen:** mit Formeln Energiebilanzen aufstellen, vorhersagen und Wirkungsgrade berechnen · Energieflussdiagramme für
  Energieumladungen · den Einsatz von Maschinen nach dem Wirkungsgrad bewerten · das Optimieren von Maschinen bewerten.
* **Teilkonzepte:** Erhaltung · Trägerwechsel · Energie über gemessene Größen bestimmen · Vorhersagen aus Bilanzen · Wirkungsgrad und
  Nachhaltigkeit.
* **Fachbegriffe (verbindlich):** Energie · Wirkungsgrad
* **Vertiefung:** lose Rolle und Flaschenzug ideal und real, Formeln herleiten, Maschinen vergleichen.
* **Hinweis für die Einheit:** Rampe, Hebel und Flaschenzug stehen auf uplant schon in TF 4 — TF 10 greift sie als reale Maschinen
  mit Wirkungsgrad unter 1 wieder auf, statt sie neu einzuführen.

**Abgleich**

* Da: Energieerhaltung mit Energiekonten, dazu der Satz, dass sie sich nicht beweisen lässt, ihr aber keine Messung widersprochen hat
  (Thema 1, Abschnitt 2), Energie aus gemessenen Größen bestimmen und Geschwindigkeiten und Höhen vorhersagen (Abschnitte 1 bis 4),
  Trägerwechsel (4), Energieflussdiagramm und „Energieverbrauch“ (5); ΔE = P · Δt = F · Δs (Thema 2, Abschnitte 1 und 2), Wirkungsgrad am
  Flaschenzug (2) und am Elektromotor (3), Maschinen und ihre Verbesserung bewerten mit Nachhaltigkeit und Rebound-Effekt (4).
* Nur im Unterricht: Wirkungsgrade an echten Maschinen messen (Hinweise für Lehrkräfte).
* Vertiefung: Flaschenzug ideal und real (Thema 2, Pflicht, weil er dort zum Wirkungsgrad führt), Formeln herleiten.
* Darüber hinaus: Transport elektrischer Energie (Kapitel des Schulbuchs, Pflicht), Stabhochsprung und Energie von der Sonne (optional).

## TF 11 — Sensoren im Alltag

*Physikalische Grundprinzipien alltäglicher Technik* · S. 120/121 · Auf uplant: `physik/klasse-10/sensoren/` (Klasse 10)

* **Intention:** Sensoren wandeln Information aus der Umwelt in elektrische Signale. Bekannte Konzepte werden übertragen
  (veränderliche Widerstände, Absorption im CCD, Induktion im Mikrofon, elektrisches Feld im Touchscreen); klare Auswahl nötig.
* **Kompetenzen:** Signalaufnahme, -übertragung und -ausgabe mit Wechselwirkungen beschreiben · Experimente mit Sensoren ·
  Entwicklung der Signalwandlung an einem Beispiel erschließen · zu Sensoren recherchieren und präsentieren.
* **Teilkonzepte:** Aufgreifen und Vertiefen früherer Konzepte.
* **Fachbegriffe (verbindlich):** Signal · Wandlung · Sensor
* **Vertiefung:** Aufbau von Sensoren und Aktoren, Halbleiter, elektromagnetische Wellen.

**Abgleich**

* Da: Signal, Wandlung und Sensor mit der Kette aus Aufnahme, Übertragung, Verarbeitung und Ausgabe (Thema 1, Abschnitt 2), veränderliche
  Widerstände (Heißleiter, Abschnitte 3 und 4; Fotowiderstand, Abschnitt 5), Induktion im Mikrofon, elektrisches Feld im Touchscreen und
  Absorption von Licht in der Kamera (Thema 2, Abschnitte 1, 3 und 4), Entwicklung der Signalwandlung an einem Beispiel (Mikrofone von 1861
  bis heute, Abschnitt 2), Recherche und Präsentation mit Steckbrief in fünf Fragen (Abschnitt 9).
* Nur im Unterricht: Experimente mit Sensoren (Kennlinie eines Heißleiters, Dämmerungsschaltung; Hinweise für Lehrkräfte), eigene Präsentationen.
* Vertiefung: Halbleiter als Grund für den Heißleiter (ein Satz), Aktoren als Ausgabe der Kette.
* Darüber hinaus: Abtasten und Bits (Thema 1, Abschnitt 6, Pflicht, weil die Kamera darauf aufbaut), Wetterstation und Warnsensoren (Kapitel des
  Schulbuchs, Thema 2, Abschnitte 6 bis 8), Dehnungsmessstreifen (optional). Auswahl: Gruppen können je zwei der Abschnitte 3 bis 8 übernehmen.

## TF 12 — Praxis und Forschung

*Selbstständig und fragengeleitet experimentieren* · S. 122/123 · Auf uplant: `physik/klasse-10/praxis-und-forschung/` (Klasse 10)

* **Intention:** Wissen und Methoden zur Problemlösung nutzen; eigene Fragen, Hypothesen, Planung, Auswertung, Verbesserung.
* **Kompetenzen:** Hypothesen aufstellen und überprüfen · Experimente planen, durchführen, dokumentieren · Kenntnisse zur Lösung
  nutzen · sich in Fachsprache über Erkenntnisse austauschen.
* **Teilkonzepte:** abhängig vom Experiment.
* **Fachbegriffe (verbindlich):** keine — die Lehrkraft entscheidet nach Thema
* **Vertiefung:** komplexere Fragestellungen. Vorschläge: Mischungstemperaturen, Längenausdehnung nach Material, Solarzelle und
  Einfallswinkel, Leitfähigkeit von Kabeln, Auftrieb, Grenzen des Hookeschen Gesetzes.

**Abgleich**

* Da: Hypothesen aufstellen und überprüfen (Thema 1, Abschnitt 4; Thema 2, Abschnitte 1 bis 5), Experimente planen und dokumentieren (fairer
  Vergleich und Projektplan, Thema 2, Abschnitte 1 und 6; Protokoll, Thema 1, Abschnitt 8), Kenntnisse zur Lösung nutzen (Auftrieb aus der
  Gewichtskraft, Mischen aus der Energiebilanz), Fachsprache (Gegenüberstellung in Thema 2, Abschnitt 6).
* Alle sechs Vorschläge des Lehrplans kommen vor: Mischungstemperaturen, Solarzelle, Auftrieb und Hookesches Gesetz als eigene Abschnitte,
  Längenausdehnung und Leitfähigkeit von Kabeln als Projektpläne.
* Nur im Unterricht: die Experimente selbst — planen, aufbauen, messen und die Ergebnisse vortragen (Hinweise für Lehrkräfte).
* Darüber hinaus: der Methodenteil des Schulbuchs (Thema 1, Messbereiche, Vorsätze, Messrate) und die Fallbeschleunigung mit dem Handy (optional).
