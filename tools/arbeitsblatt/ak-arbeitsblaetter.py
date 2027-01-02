#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Akustische Phänomene“ (Physik, Klasse 7, drei Seiten).

Derselbe Bauplan wie bei „Praxis und Forschung“ (pf-arbeitsblaetter.py): Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem
Abschnitt der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern
aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad. Jedes Blatt hat zwei Seiten. Die Aufgabe zum optionalen Abschnitt
(Instrumente, Resonanz, Richtungshören) steht gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-ak-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen.

    python3 ak-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-ak<k>[-loesung].html und ak-blaetter.txt
    node blatt.js ak                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

from mischen import auswahl

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-7/akustische-phaenomene"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)

de, w, dokument, begriffe_kasten, aufgabe, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE, VIOLETT = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE, "#6d28d9"
f, gleich = TA.f, TA.gleich
HB, HO, HR, HG, HV = "#dbe5ff", "#fdebd2", "#f3c1bd", "#d9f0e1", "#eadfff"


def spalten(links, rechts):
    """Zwei gleich breite Spalten — „Finde den Fehler“ braucht so nur halb so viele Schreiblinien untereinander."""
    return f'<div class="neben"><div style="flex: 1 1 0">{links}</div><div style="flex: 1 1 0">{rechts}</div></div>'


def vieleck(p, rand, fuell, breite=0.3, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in p)}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"{a}/>'


def zeile(name, werte):
    return f"<tr><th>{name}</th>" + "".join(f"<td>{x}</td>" for x in werte) + "</tr>"


def leerzeile(name, n):
    return f"<tr><th>{name}</th>" + '<td class="leer"></td>' * n + "</tr>"


def gegeben(name, werte):
    return f"<tr><th>{name}</th>" + "".join(f'<td class="mitte">{x}</td>' for x in werte) + "</tr>"


def welle(x):
    return math.sin(2 * math.pi * x)


def zug(p, farbe, breite=0.5, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<polyline points="{" ".join(f"{f(x)},{f(y)}" for x, y in p)}" fill="none" stroke="{farbe}" stroke-width="{f(breite)}" stroke-linejoin="round"{a}/>'


# ════════════════ Blatt 1: Wie entsteht Schall? ════════════════

ZEITLUPE_MS, ZEITLUPE_N = 50, 2                   # so viele Millisekunden für so viele Schwingungen des Lineals
# Überstand in cm, heruntergedrückt in mm, gezählte Schwingungen je Sekunde (8000 : Überstand², wie auf der Seite)
VERSUCHE = (("A", 20, 10, 20), ("B", 10, 10, 80), ("C", 20, 20, 20), ("D", 10, 5, 80))
for _n, _l, _a, _fr in VERSUCHE:
    gleich(8000 / _l ** 2, _fr, f"Lineal {_n}")


def paare(spalte):
    """Alle Versuchspaare, die sich nur in dieser Spalte unterscheiden (1 Überstand, 2 heruntergedrückt)."""
    return [a[0] + " und " + b[0] for i, a in enumerate(VERSUCHE) for b in VERSUCHE[i + 1:] if [k for k in (1, 2) if a[k] != b[k]] == [spalte]]


# Protokoll „Gummiband“: die fünf Teile in ihrer Reihenfolge; auf dem Blatt stehen die Sätze gemischt (MISCHUNG).
PROTOKOLL = (("Frage und Vermutung", "Klingt ein Gummiband höher, wenn man es stärker spannt? Ich vermute: ja."), ("Material und Skizze", "Gummiband, Schuhkarton, Lineal"),
             ("Durchführung", "Ich spanne das Band über den Karton und zupfe. Dann ziehe ich es 3 cm weiter und zupfe wieder."),
             ("Beobachtung und Messwerte", "Nach dem Spannen war der Ton höher."), ("Auswertung", "Die Vermutung ist gestützt: Je stärker das Band gespannt ist, desto höher klingt es."))
MISCHUNG = (2, 0, 4, 1, 3)                        # Platz auf dem Blatt → Teil; aufeinanderfolgende Teile stehen nie nebeneinander

AMPL, T_BILD = 0.3, 4                             # Amplitude in mm, Dauer einer Schwingung in ms


def abb_bild(loesung=False, skala=1.0):
    """Schwingungsbild einer Stimmgabel: 250 Hz, Amplitude 0,3 mm."""
    a = Achsen(14, 5, 84, 42, 0, 20, -0.8, 0.8)
    t = a.gitter(4, 0.2, "Zeit in ms", "Auslenkung in mm", xfein=1, yfein=0.1, ystellen=1)
    p = lambda A: [(i / 10, A * welle(i / 10 / T_BILD)) for i in range(201)]     # noqa: E731
    t.append(a.zug(p(AMPL), BLAU, 0.55, data_kurve="ton", data_amplitude=AMPL, data_dauer=T_BILD))
    if loesung:
        t.append(a.zug(p(2 * AMPL), ORANGE, 0.5, data_kurve="lauter", data_amplitude=2 * AMPL, data_dauer=T_BILD))
    return svg(102, 56, t, skala, data_abb="bild")


TOENE = (("Gitarre, tiefe Saite", 165, 2), ("Mücke", 1800, 3), ("Hummel", 800, 4), ("Trillerpfeife", 7500, 2.5))      # Schwingungen in Sekunden
L_GANZ, F_GANZ = 48, 150                          # cm, Hz
L_TAB = (24, 16, 36, 12)
ARTEN = (("A", "Geräusch"), ("B", "Ton"), ("C", "Knall"), ("D", "Klang"))
T_KLANG = 4                                       # ms


def _zufall(a):
    """Derselbe Zufallsgenerator mit festem Startwert wie in gemeinsam.js."""
    while True:
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        yield ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296


_r = _zufall(23)
WIRR = [(0.13 + 1.9 * next(_r), next(_r)) for _ in range(14)]
LINIE = {
    "Ton": lambda x: 0.85 * welle(x / 2),
    "Klang": lambda x: 0.55 * welle(x / T_KLANG) + 0.35 * welle(2 * x / T_KLANG + 0.1) + 0.3 * welle(4 * x / T_KLANG),
    "Geräusch": lambda x: sum(welle(fr * x + p) for fr, p in WIRR) / 7,
    "Knall": lambda x: 0.0 if x < 3 else 1.2 * math.exp(-(x - 3) / 1.8) * math.cos(2 * math.pi * 0.6 * (x - 3)),
}


def abb_arten(skala=1.0):
    t = []
    for i, (bst, art) in enumerate(ARTEN):
        x0, b, my = 2 + i * 44, 40, 15
        t += [kasten(x0, 5, b, 20, GRAU, "#ffffff", 0.25, 0.8, data_bild=bst), linie(x0, my, x0 + b, my, HELLGRAU, 0.2), text(x0 + 2.5, 3.6, bst, 3.2, SCHWARZ, fett=True)]
        t.append(zug([(x0 + b * s / 200, my - 7.4 * LINIE[art](s / 12.5)) for s in range(201)], BLAU, 0.35, data_kurve=art))
        for ms in range(0, 17, 4):
            t += [linie(x0 + b * ms / 16, 25, x0 + b * ms / 16, 26, SCHWARZ, 0.2), text(x0 + b * ms / 16, 29, str(ms), 2.2, GRAU)]
    t.append(text(178, 32.5, "Zeit in ms", 2.3, GRAU, "end"))
    return svg(180, 34, t, skala, data_abb="arten")


def blatt1():
    titel = "Wie entsteht Schall?"
    begriffe = ["Schwingung", "Schallquelle", "Größe", "Protokoll", "Amplitude", "lauter", "Frequenz", "Hertz", "höher", "antiproportional", "Klang", "Geräusch"]
    l1 = Lueckentext(["Ein Körper, der Schall erzeugt, heißt ", (24, "Schallquelle"), ". Seine Bewegung hin und her heißt ", (22, "Schwingung"), "."], begriffe)
    l2 = Lueckentext(["Im ", (20, "Protokoll"), " steht, was man getan und beobachtet hat. Verändert wird immer nur eine ", (14, "Größe"), "."], begriffe)
    l3 = Lueckentext(["Die größte Auslenkung heißt ", (20, "Amplitude"), ". Ist sie größer, klingt der Ton ", (14, "lauter"), "."], begriffe)
    l4 = Lueckentext(["Die Zahl der Schwingungen in einer Sekunde heißt ", (20, "Frequenz"), ". Ihre Einheit ist das ", (14, "Hertz"), "."], begriffe)
    l5 = Lueckentext(["Eine kürzere Saite klingt ", (14, "höher"), ". Länge und Frequenz sind ", (30, "antiproportional"), "."], begriffe)
    l6 = Lueckentext(["Das Bild von einem ", (14, "Klang"), " wiederholt sich, das von einem ", (20, "Geräusch"), " nie."], begriffe)
    alle = [l1, l2, l3, l4, l5, l6]
    t2 = ('<table data-tabelle="versuche"><tr><th>Messung</th><th>Überstand</th><th>heruntergedrückt</th><th>in 1 s gezählt</th></tr>' + "".join(f'<tr><td class="mitte">{n}</td><td class="mitte">{l} cm</td><td class="mitte">{a} mm</td><td class="mitte">{fr}</td></tr>' for n, l, a, fr in VERSUCHE) + "</table>")
    t2p = '<table data-tabelle="protokoll"><tr><th style="width: 7%">Nr.</th><th>Satz</th><th style="width: 29%">Teil des Protokolls</th></tr>' + "".join(f'<tr><td class="mitte">{i + 1}</td><td>{PROTOKOLL[g][1]}</td><td class="leer"></td></tr>' for i, g in enumerate(MISCHUNG)) + "</table>"
    t4 = '<table data-tabelle="toene"><tr><th style="width: 34%">Schallquelle</th><th>Schwingungen</th><th>in der Zeit</th><th>Frequenz</th></tr>' + "".join(f'<tr><td>{n}</td><td class="mitte">{z}</td><td class="mitte">{de(s, 1)} s</td><td class="leer"></td></tr>' for n, z, s in TOENE) + "</table>"
    t5 = f'<table data-tabelle="saite">{gegeben("Länge in cm", [L_GANZ, *L_TAB])}<tr><th>Frequenz in Hz</th><td class="mitte">{F_GANZ}</td>' + '<td class="leer"></td>' * len(L_TAB) + "</tr></table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, alle)
          + aufgabe(1, "Was schwingt?", "sec-schwingung",
                    teil("a", "Was schwingt bei einer Gitarre, bei einem Lautsprecher und bei einer Trommel?") + linien(2)
                    + teil("b", f"In der Zeitlupe schwingt ein Lineal in {ZEITLUPE_MS} ms genau {ZEITLUPE_N}-mal hin und her. Wie lange dauert eine Schwingung? Wie viele Schwingungen sind es in 1 s (1000 ms)?") + linien(2) + teil("c", l1.blatt()))
          + aufgabe(2, "Ein Versuch mit dem Lineal", "sec-versuch",
                    '<div class="neben"><div style="flex: 1 1 0">' + t2 + '</div><div style="flex: 1 1 0">' + teil("a", "Michael vermutet: „Je weiter das Lineal übersteht, desto höher klingt es.“ Welche Messungen prüfen das? Ist die Vermutung gestützt oder widerlegt?") + linien(2)
                    + teil("b", "Simone vergleicht A mit D. Warum ist das kein fairer Versuch?") + linien(2) + "</div></div>"
                    + teil("c", "Petra vermutet: „Je weiter man es herunterdrückt, desto höher klingt es.“ Was sagen A und C dazu?") + linien(1)
                    + teil("d", "Die Sätze eines anderen Protokolls stehen durcheinander. Schreibe dahinter: " + auswahl([PROTOKOLL[g][0] for g in MISCHUNG]) + ".") + t2p + teil("e", l2.blatt()))
          + aufgabe(3, "Ein Schwingungsbild lesen", "sec-amplitude",
                    '<div class="neben"><div>' + teil("a", "Lies in Abb. 1 die Amplitude ab. Wie viele Millimeter liegen zwischen dem höchsten und dem tiefsten Punkt?") + linien(2)
                    + teil("b", "Zeichne dieselbe Stimmgabel ein, wenn sie doppelt so weit ausschlägt. Die Schwingungen dauern gleich lang.")
                    + teil("c", "Was hat sich am Ton verändert, was nicht?") + linien(2) + teil("d", l3.blatt()) + '</div><div style="flex: 0 0 98mm">' + figur(abb_bild(skala=0.96), "Abb. 1: Schwingungsbild einer Stimmgabel") + "</div></div>"))
    merke = ('<div class="merke"><p><b>Merke:</b> Frequenz = Anzahl der Schwingungen : Zeit in Sekunden. Große Amplitude: lauter Ton. Große Frequenz: hoher Ton. '
             "Halbe Saitenlänge, doppelte Frequenz.</p></div>")
    s2 = (aufgabe(4, "Frequenzen berechnen", "sec-frequenz",
                  '<div class="neben"><div style="flex: 1.25 1 0">' + teil("a", "Ergänze die Frequenzen mit ihrer Einheit.") + t4 + '</div><div style="flex: 1 1 0">' + teil("b", "Ordne die vier Töne vom tiefsten zum höchsten.") + linien(2)
                  + teil("c", "Wie lange dauert eine Schwingung in Abb. 1? Berechne daraus die Frequenz der Stimmgabel.") + linien(2) + "</div></div>" + teil("d", l4.blatt()))
          + aufgabe(5, "Töne auf einer Saite", "sec-saite",
                    teil("a", f"Eine Saite ist {L_GANZ} cm lang und schwingt mit {F_GANZ} Hz. Mit dem Steg wird sie verkürzt. Ergänze die Frequenzen.") + t5
                    + teil("b", "Wie lang muss die Saite für 400 Hz sein?") + linien(1)
                    + teil("c", "Höher oder tiefer? stärker spannen: ________ &nbsp; dickere Saite: ________ &nbsp; fester zupfen: ________") + teil("d", l5.blatt()))
          + aufgabe(6, "Ton, Klang, Geräusch oder Knall?", "sec-klang",
                    figur(abb_arten(0.86), "Abb. 2: vier Schwingungsbilder", True) + spalten(teil("a", "Ordne zu: " + auswahl([a for _, a in ARTEN]) + ".") + linien(2),
                    teil("b", "Nach wie vielen Millisekunden wiederholt sich Bild D? Welche Frequenz hört man?") + linien(1)) + teil("c", l6.blatt()))
          + merke
          + aufgabe(7, "Finde den Fehler", "sec-schwingung sec-versuch sec-amplitude sec-frequenz sec-saite sec-klang",
                    spalten(teil("a", "Simone: „Vom höchsten bis zum tiefsten Punkt, das ist eine Schwingung.“") + linien(1) + teil("b", "Petra: „Beobachtung: Das kurze Stück schwingt schneller, deshalb ist der Ton höher.“") + linien(1) + teil("c", "Thomas: „Die Stimmgabel wandert in Wellenlinien.“") + linien(1),
                            teil("d", "Michael: „Die Musik ist zu leise, ich drehe sie höher.“") + linien(1) + teil("e", "Caroline: „Ich zupfe fester, dann wird der Ton höher.“") + linien(1) + teil("f", "Johannes: „Im Klang der Geige kommen mehrere Töne nacheinander.“") + linien(1)))
          + aufgabe(8, "Eine Panflöte bauen", "sec-instrumente",
                    teil("a", "Ein Rohr von 17 cm Länge klingt mit 500 Hz. Wie lang muss ein Rohr für 340 Hz sein?") + linien(1) + teil("b", "Was schwingt in der Panflöte, was beim Xylofon?") + linien(1), optional=True)
          + nachschlagen([("Lernpfad „Wie entsteht Schall?“, Abschnitte 1 bis 4", "– Zeitlupe, Versuch mit dem Lineal, Stimmgabel auf der Glasplatte, Frequenz zählen", None), ("Abschnitte 5 bis 7", "– Monochord, vier Schallarten; optional Instrumente", None)], "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    produkt = L_GANZ * F_GANZ
    fr = {n: z / s for n, z, s in TOENE}
    reihe = sorted(fr, key=fr.get)
    t4l = "<table><tr>" + "".join(f"<th>{n}</th>" for n, _, _ in TOENE) + "</tr><tr>" + "".join(f"<td>{z} : {de(s, 1)} s = {w(z / s, de(z / s, 1), 'frequenz', n=z, s=s)} Hz</td>" for n, z, s in TOENE) + "</tr></table>"
    t5l = "<table>" + gegeben("Länge in cm", L_TAB) + zeile("Frequenz in Hz", [w(produkt / l, de(produkt / l, 1), "saite", l0=L_GANZ, f0=F_GANZ, l=l) for l in L_TAB]) + "</table>"
    l_ = (f"<h1>Lösungen – {titel}</h1>"
          + f"<h2>Aufgabe 1</h2><p><b>a)</b> Bei der Gitarre die Saite, beim Lautsprecher die Membran, bei der Trommel das Fell. <b>b)</b> {ZEITLUPE_MS} ms : {ZEITLUPE_N} = " + w(ZEITLUPE_MS / ZEITLUPE_N, de(ZEITLUPE_MS / ZEITLUPE_N), "dauer", ms=ZEITLUPE_MS, n=ZEITLUPE_N)
          + f" ms. In 1 s: 1000 : {de(ZEITLUPE_MS / ZEITLUPE_N)} = " + w(1000 * ZEITLUPE_N / ZEITLUPE_MS, de(1000 * ZEITLUPE_N / ZEITLUPE_MS), "je_sekunde", ms=ZEITLUPE_MS, n=ZEITLUPE_N) + f" Schwingungen. <b>c)</b> {l1.loesung()}.</p>"
          + "<h2>Aufgabe 2</h2><p><b>a)</b> " + f'<span data-paare="ueberstand">{"; ".join(paare(1))}</span>' + ": Nur der Überstand ist verschieden. Das kurze Stück schwingt viermal so oft und klingt höher. Michaels Vermutung ist widerlegt. <b>b)</b> Überstand und Herunterdrücken sind beide verschieden. Man wüsste nicht, woran es liegt. "
          + "<b>c)</b> Nur das Herunterdrücken ist verschieden, und beide Male sind es 20 Schwingungen in 1 s: widerlegt. Der Ton ist nur lauter (Abschnitt 2). <b>d)</b> " + ", ".join(f'Satz <span data-teil="{PROTOKOLL[g][0]}">{i + 1}</span>: {PROTOKOLL[g][0]}' for i, g in enumerate(MISCHUNG)) + f". <b>e)</b> {l2.loesung()}.</p>"
          + '<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b> ' + w(AMPL, de(AMPL, 1), "amplitude", bild="Abb. 1") + " mm; dazwischen 2 · 0,3 mm = " + w(2 * AMPL, de(2 * AMPL, 1), "spanne", bild="Abb. 1") + " mm. <b>b)</b> siehe rechts (orange): höchster Punkt bei 0,6 mm, an denselben Stellen durch null. "
          + f"<b>c)</b> Er ist lauter. Die Tonhöhe ist dieselbe, denn die Schwingungen dauern gleich lang. <b>d)</b> {l3.loesung()}.</p></div>" + '<div style="flex: 0 0 62mm">' + figur(abb_bild(True, 0.6), "orange: doppelte Amplitude") + "</div></div>"
          + f"<h2>Aufgabe 4</h2><p><b>a)</b></p>{t4l}<p><b>b)</b> " + '<span data-reihe="1">' + ", ".join(reihe) + "</span>. <b>c)</b> Eine Schwingung dauert " + w(T_BILD, str(T_BILD), "dauer_bild", bild="Abb. 1") + " ms, die Frequenz ist 1000 : 4 = " + w(1000 / T_BILD, de(1000 / T_BILD), "frequenz_bild", bild="Abb. 1") + f" Hz. <b>d)</b> {l4.loesung()}.</p>"
          + f"<h2>Aufgabe 5</h2><p><b>a)</b> Länge mal Frequenz ist immer 48 · 150 = {w(produkt, de(produkt), 'produkt', l0=L_GANZ, f0=F_GANZ)}.</p>{t5l}<p><b>b)</b> 7200 : 400 = 18, also " + w(produkt / 400, de(produkt / 400), "laenge", l0=L_GANZ, f0=F_GANZ, f=400) + " cm. <b>c)</b> stärker spannen: höher; dickere Saite: tiefer; fester zupfen: weder noch, nur lauter (Abschnitt 5). "
          + f"<b>d)</b> {l5.loesung()}.</p>"
          + "<h2>Aufgabe 6</h2><p><b>a)</b> " + "; ".join(f'{b}: <span data-art-von="{b}">{a}</span>' for b, a in ARTEN) + ". <b>b)</b> Nach " + w(T_KLANG, str(T_KLANG), "wiederholung", bild="Bild D") + " ms, also 1000 : 4 = " + w(1000 / T_KLANG, de(1000 / T_KLANG), "klang", bild="Bild D") + f" Hz. <b>c)</b> {l6.loesung()}.</p>"
          + "<h2>Aufgabe 7</h2><p><b>a)</b> Das ist erst die halbe Schwingung. Eine ganze ist es, wenn der Körper wieder am Anfang ist und sich in dieselbe Richtung bewegt (Abschnitt 1). <b>b)</b> Beobachtet wurde nur, dass der Ton höher ist. „Schwingt schneller, deshalb“ ist schon eine Erklärung und gehört in die Auswertung (Abschnitt 2). <b>c)</b> Sie schwingt an ihrem Platz hin und her. Die Wellenlinie entsteht erst, weil die Glasplatte weitergezogen wird (Abschnitt 3). "
          "<b>d)</b> Gemeint ist lauter. Hoch und tief ist die Tonhöhe, sie hängt von der Frequenz ab (Abschnitt 4). <b>e)</b> Fester zupfen vergrößert nur die Amplitude: lauter, nicht höher (Abschnitt 5). <b>f)</b> Sie erklingen gleichzeitig. Deshalb wiederholt sich das Bild (Abschnitt 6).</p>"
          + f"<h2>Aufgabe 8 {opt}</h2><p><b>a)</b> Länge mal Frequenz: 17 · 500 = 8500, und 8500 : 340 = 25, also " + w(17 * 500 / 340, de(17 * 500 / 340), "rohr", l0=17, f0=500, f=340) + " cm. <b>b)</b> In der Panflöte schwingt die Luftsäule im Rohr, beim Xylofon ein Stab.</p>")
    return {"seite": "schallentstehung", "titel": titel, "seiten": [s1, s2], "loesung": [l_]}


# ════════════════ Blatt 2: Wie breitet sich Schall aus? ════════════════

V_LUFT, V_WASSER, V_EISEN = 340, 1500, 5200       # m/s, wie auf der Seite
LAGEN = (("Michael ruft Petra über den Schulhof etwas zu.", "Michaels Stimme", "Luft", "Petras Ohr"), ("Ein Wal singt, ein Unterwassermikrofon nimmt es auf.", "Wal", "Wasser", "Mikrofon"),
         ("Caroline klopft an die Heizung. Thomas hört es im Stockwerk darüber am Rohr.", "Carolines Klopfen", "Heizungsrohr", "Thomas’ Ohr"))
BERGE = (140, 72, 4)                              # cm; alle 2 ms kommt eine neue Verdichtung dazu (500 Hz)
TAKT = 2


def abb_teilchen(skala=1.0):
    """Teilchen zwischen 0 und 160 cm; an den Verdichtungen rücken sie zusammen. Maßstab 1 mm je cm."""
    X = lambda cm: 10 + cm     # noqa: E731
    t = [kasten(5, 4, 3, 26, VIOLETT, HV, 0.3, 0.4), text(6.5, 2.8, "Membran", 2.3, VIOLETT, fett=True)]
    for z in range(6):
        for n in range(46):
            platz = 1.5 + n * 3.4 + (z % 2) * 1.7
            x = platz + 3.8 * math.sin(2 * math.pi * (BERGE[0] - platz) / 68)
            if 0.5 < x < 159.5:
                t.append(kreis(X(x), 5 + z * 4.8, 0.62, BLAU, BLAU, 0.1))
    for cm in range(0, 161, 20):
        t += [linie(X(cm), 32, X(cm), 33.4, SCHWARZ, 0.25, data_wert_x=cm), text(X(cm), 36.8, str(cm), 2.3, GRAU)]
    t += [linie(X(0), 32, X(160), 32, SCHWARZ, 0.25), text(X(160), 40.5, "Entfernung von der Membran in cm", 2.3, GRAU, "end")]
    return svg(173, 42, t, skala, data_abb="teilchen")


SCHLAG = 170                                      # m: Entfernung beim lauten und beim leisen Schlag, 0,5 s
GEWITTER = (3, 9, 1.5)                            # Sekunden zwischen Blitz und Donner


def abb_weg(loesung=False, skala=1.0):
    a = Achsen(14, 5, 66, 44, 0, 6, 0, 2000)
    t = a.gitter(1, 500, "Zeit in s", "Weg des Schalls in m", xfein=0.5, yfein=100)
    if loesung:
        t.append(a.zug([(0, 0), (2000 / V_LUFT, 2000)], GRUEN, 0.5, data_kurve="luft"))
        t.append(a.zug([(0, 1000), (1000 / V_LUFT, 1000), (1000 / V_LUFT, 0)], ROT, 0.35, data_kurve="ablesen"))
    return svg(84, 58, t, skala, data_abb="weg")


WEGE = (("unter Wasser", V_WASSER, 3000), ("in der Luft", V_LUFT, 680), ("in einer Eisenschiene", V_EISEN, 2600))
LOT = (1.2, 0.4)                                  # s: Echolot
FELS = 1.5                                        # s: Echo in der Luft
SCHLUCK = 57                                      # von 100 Teilen: Teppich mit Filz
REIHE = [100.0]
for _ in range(3):
    REIHE.append(round(REIHE[-1] * (100 - SCHLUCK) / 100, 1))


def blatt2():
    titel = "Wie breitet sich Schall aus?"
    begriffe = ["Träger", "Empfänger", "Verdichtung", "Platz", "Schallgeschwindigkeit", "340", "Eisen", "Luft", "Echo", "reflektiert", "absorbiert", "wärmer"]
    l1 = Lueckentext(["Schall braucht einen ", (18, "Träger"), ". Ohne ihn gelangt nichts vom Sender zum ", (20, "Empfänger"), "."], begriffe)
    l2 = Lueckentext(["Wo die Teilchen eng beieinander sind, ist eine ", (24, "Verdichtung"), ". Jedes Teilchen schwingt nur um seinen ", (14, "Platz"), "."], begriffe)
    l3 = Lueckentext(["Weg durch Zeit ergibt die ", (36, "Schallgeschwindigkeit"), ". In Luft sind es etwa ", (12, "340"), " m/s."], begriffe)
    l4 = Lueckentext(["Von den drei Stoffen leitet ", (14, "Eisen"), " den Schall am schnellsten und ", (12, "Luft"), " am langsamsten."], begriffe)
    l5 = Lueckentext(["Eine Felswand ", (20, "reflektiert"), " den Schall. Was man dann noch einmal hört, heißt ", (14, "Echo"), "."], begriffe)
    l6 = Lueckentext(["Weiche Stoffe mit Poren haben viel Schall ", (20, "absorbiert"), ". Sie werden dabei ein wenig ", (16, "wärmer"), "."], begriffe)
    alle = [l1, l2, l3, l4, l5, l6]
    t1 = '<table data-tabelle="lagen"><tr><th style="width: 46%">Situation</th><th>Sender</th><th>Träger</th><th>Empfänger</th></tr>' + "".join(f'<tr><td>{s}</td><td class="leer"></td><td class="leer"></td><td class="leer"></td></tr>' for s, *_ in LAGEN) + "</table>"
    t3 = f'<table data-tabelle="gewitter">{gegeben("Zeit in s", [de(x, 1) for x in GEWITTER])}{leerzeile("Entfernung in m", 3)}</table>'.replace("<th>Zeit", '<th style="width: 40%">Zeit')
    t4 = '<table data-tabelle="stoffe"><tr><th>Der Schall läuft …</th><th>Weg</th><th>Schallgeschwindigkeit</th><th style="width: 26%">Zeit</th></tr>' + "".join(f'<tr><td>{wo}</td><td class="mitte">{s} m</td><td class="mitte">{v} m/s</td><td class="leer"></td></tr>' for wo, v, s in WEGE) + "</table>"
    t6 = f'<table data-tabelle="reflexion">{gegeben("nach so vielen Reflexionen", [0, 1, 2, 3])}<tr><th>Teile Schall, die noch da sind</th><td class="mitte">100</td>' + '<td class="leer" style="width: 17%"></td>' * 3 + "</tr></table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, alle)
          + aufgabe(1, "Sender, Träger, Empfänger", "sec-traeger", teil("a", "Ergänze die Tabelle.") + t1 + teil("b", "Zwei Astronautinnen stehen auf dem Mond, dort gibt es keine Luft. Warum können sie sich nur über Funk unterhalten?") + linien(2) + teil("c", l1.blatt()))
          + aufgabe(2, "Teilchen geben den Schall weiter", "sec-teilchen",
                    figur(abb_teilchen(1.0), "Abb. 1: Luftteilchen vor einer Lautsprechermembran", True)
                    + teil("a", "Kreise in Abb. 1 die Verdichtungen ein. Bei wie vielen Zentimetern liegen die beiden, die von der Membran am weitesten entfernt sind?") + linien(1)
                    + teil("b", f"Alle {TAKT} ms schickt die Membran eine neue Verdichtung los. Wie viele Zentimeter rückt eine Verdichtung also in 1 ms vor?") + linien(3) + teil("c", l2.blatt()))
          + aufgabe(3, "Blitz und Donner", "sec-geschwindigkeit",
                    '<div class="neben"><div>' + teil("a", f"Zwischen Blitz und Donner vergeht die angegebene Zeit. Wie weit ist das Gewitter weg? (Schallgeschwindigkeit {V_LUFT} m/s)") + t3
                    + teil("b", "Zeichne in Abb. 2 ein, wie weit der Schall nach 0 s bis 6 s gekommen ist, höchstens bis 2000 m. Nach welcher Zeit hat er 1000 m geschafft?") + linien(1)
                    + teil("c", f"Caroline vermutet: „Einen lauten Schlag hört man früher als einen leisen.“ In {SCHLAG} m Entfernung stoppt sie beim lauten und beim leisen Schlag {de(SCHLAG / V_LUFT, 1)} s. Gestützt oder widerlegt? Begründe.") + linien(2) + teil("d", l3.blatt()) + '</div><div style="flex: 0 0 86mm">' + figur(abb_weg(skala=1.0), "Abb. 2: Schall in Luft") + "</div></div>"))
    merke = ('<div class="merke"><p><b>Merke:</b> Schallgeschwindigkeit = Weg : Zeit. Luft 340 m/s, Wasser 1500 m/s, Eisen 5200 m/s. Beim Echo ist die Entfernung nur der halbe Weg. '
             "</p></div>")
    s2 = (aufgabe(4, "Wie lange braucht der Schall?", "sec-stoffe",
                  teil("a", "Berechne die Zeiten.") + t4 + teil("b", "Jemand schlägt auf die 2600 m lange Eisenschiene. Am anderen Ende hört man den Schlag zweimal. Wie viele Sekunden liegen dazwischen?") + linien(2) + teil("c", l4.blatt()))
          + aufgabe(5, "Echo und Echolot", "sec-echo",
                    spalten(teil("a", f"Ein Schiff empfängt das Echo vom Meeresboden nach {de(LOT[0], 1)} s. Wie tief ist das Meer?") + linien(2) + teil("b", f"Plötzlich kommt schon nach {de(LOT[1], 1)} s ein Echo zurück: ein Fischschwarm. Wie tief schwimmt er?") + linien(2),
                            teil("c", f"Johannes ruft gegen eine Felswand und hört das Echo nach {de(FELS, 1)} s. Wie weit ist sie weg?") + linien(2) + teil("d", "Warum hört man in einem Klassenzimmer kein Echo?") + linien(2)) + teil("e", l5.blatt()))
          + aufgabe(6, "Ein ruhiger Musikraum", "sec-absorption",
                    teil("a", f"Dicker Teppich mit Filz verschluckt bei jeder Reflexion {SCHLUCK} von 100 Teilen Schall. Ergänze die Tabelle auf eine Stelle nach dem Komma.") + t6
                    + teil("b", "Simone sagt: „Nach zwei Reflexionen ist nichts mehr da, denn 57 + 57 ist mehr als 100.“ Was stimmt daran nicht?") + linien(2) + teil("c", l6.blatt()))
          + merke
          + aufgabe(7, "Finde den Fehler", "sec-traeger sec-teilchen sec-geschwindigkeit sec-stoffe sec-echo sec-absorption",
                    spalten(teil("a", "Thomas: „Im Film hört man die Raumschiffe explodieren. Das stimmt so.“") + linien(1) + teil("b", "Caroline: „Beim Sprechen fliegt die Luft aus meinem Mund bis in dein Ohr.“") + linien(1) + teil("c", "Michael: „5 Sekunden bis zum Donner: 340 m : 5 = 68 m.“") + linien(1),
                            teil("d", "Petra: „Blei ist schwerer als Eisen, also ist der Schall darin schneller.“") + linien(1) + teil("e", "Johannes: „Echo nach 2 s, also ist die Wand 680 m weg.“") + linien(1) + teil("f", "Simone: „Der verschluckte Schall ist einfach weg.“") + linien(1)))
          + aufgabe(8, "Mitschwingen", "sec-resonanz", teil("a", "Eine Schaukel schwingt in 15 s genau 6-mal hin und her. In welchem Takt muss man sie anschubsen? Warum gerade so?") + linien(1), optional=True)
          + nachschlagen([("Lernpfad „Wie breitet sich Schall aus?“, Abschnitte 1 bis 4", "– Wecker unter der Glocke, Teilchen in Zeitlupe, Startklappe, Wettlauf", None), ("Abschnitte 5 bis 7", "– Echolot, Wände verkleiden; optional Resonanz", None)], "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    gleich(BERGE[0] - BERGE[1], 68, "Abstand der Verdichtungen")
    t1l = "<table><tr><th>Sender</th><th>Träger</th><th>Empfänger</th></tr>" + "".join(f"<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>" for _, a, b, c in LAGEN) + "</table>"
    zeiten = [round(s / v, 2) for _, v, s in WEGE]
    luft = 2600 / V_LUFT
    reste = [w(REIHE[k], de(REIHE[k], 1), "rest", schluckt=SCHLUCK, n=k) for k in (1, 2, 3)]
    l_ = (f"<h1>Lösungen – {titel}</h1>"
          + f"<h2>Aufgabe 1</h2><p><b>a)</b></p>{t1l}<p><b>b)</b> Zwischen ihnen ist kein Stoff, der den Schall weitergeben könnte. Funk braucht wie das Licht keinen Träger. <b>c)</b> {l1.loesung()}.</p>"
          + "<h2>Aufgabe 2</h2><p><b>a)</b> Bei etwa " + w(BERGE[1], str(BERGE[1]), "berg", bild="Abb. 1", nr="2") + " cm und " + w(BERGE[0], str(BERGE[0]), "berg", bild="Abb. 1", nr="1") + " cm. Eine dritte verlässt gerade die Membran. <b>b)</b> In 2 ms rückt eine Verdichtung bis zur nächsten vor: 140 cm − 72 cm = 68 cm. In 1 ms sind es 68 cm : 2 = "
          + w(34, "34", "vorruecken", bild="Abb. 1", takt=TAKT) + f" cm (33 cm bis 35 cm sind auch richtig). <b>c)</b> {l2.loesung()}.</p>"
          + '<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b> ' + "; ".join(f"{de(x, 1)} s · 340 m/s = {w(x * V_LUFT, de(x * V_LUFT), 'gewitter', t=x, v=V_LUFT)} m" for x in GEWITTER) + ". <b>b)</b> siehe rechts. Nach etwa " + w(1000 / V_LUFT, de(1000 / V_LUFT, 1), "zeit", s=1000, v=V_LUFT)
          + f" s, denn 1000 : 340 ≈ 2,9. <b>c)</b> Widerlegt: Nur die Lautstärke ist verschieden, die Zeit ist gleich. 170 m : 340 m/s = " + w(SCHLAG / V_LUFT, de(SCHLAG / V_LUFT, 1), "zeit", s=SCHLAG, v=V_LUFT) + f" s gilt für jeden Schlag (Abschnitt 3). <b>d)</b> {l3.loesung()}.</p></div>" + '<div style="flex: 0 0 56mm">' + figur(abb_weg(True, 0.64), "Gerade durch den Ursprung") + "</div></div>"
          + "<h2>Aufgabe 4</h2><p><b>a)</b> " + "; ".join(f"{wo}: {s} : {v} = {w(s / v, de(s / v, 2), 'zeit', s=s, v=v)} s" for wo, v, s in WEGE) + f". <b>b)</b> Durch die Schiene 0,5 s, durch die Luft 2600 : 340 ≈ {w(luft, de(luft, 2), 'zeit', s=2600, v=V_LUFT)} s. Dazwischen liegen etwa 7,65 s − 0,5 s = "
          + w(7.15, "7,15", "pause", s=2600) + f" s. <b>c)</b> {l4.loesung()}.</p>"
          + "<h2>Aufgabe 5</h2><p><b>a)</b> 1500 m/s · 1,2 s = 1800 m hin und zurück, also " + w(900, "900", "echo", t=LOT[0], stoff="Wasser") + " m tief. <b>b)</b> 1500 m/s · 0,4 s = 600 m, also " + w(300, "300", "echo", t=LOT[1], stoff="Wasser") + " m tief. <b>c)</b> 340 m/s · 1,5 s = 510 m, also " + w(255, "255", "echo", t=FELS, stoff="Luft")
          + f" m. <b>d)</b> Die Wände sind näher als 17 m. Der reflektierte Schall kommt so früh zurück, dass er mit dem Ruf verschmilzt: Nachhall. <b>e)</b> {l5.loesung()}.</p>"
          + f"<h2>Aufgabe 6</h2><p><b>a)</b> 43 von 100 Teilen bleiben jedes Mal übrig: {reste[0]}; 43 · 0,43 ≈ {reste[1]}; 18,5 · 0,43 ≈ {reste[2]}. <b>b)</b> Beim zweiten Mal werden 57 von 100 Teilen von dem verschluckt, was noch da ist, also von 43 Teilen. Es bleibt immer etwas übrig, aber immer weniger. <b>c)</b> {l6.loesung()}.</p>"
          + "<h2>Aufgabe 7</h2><p><b>a)</b> Im Weltall ist fast nichts, was Schall tragen könnte. Man sähe die Explosion und hörte nichts (Abschnitt 1). <b>b)</b> Schall ist kein Wind: Die Teilchen schwingen um ihren Platz und stoßen ihre Nachbarn an (Abschnitt 2). <b>c)</b> In jeder Sekunde 340 m, also mal: 5 s · 340 m/s = "
          + w(5 * V_LUFT, de(5 * V_LUFT), "fehler_weg", t=5, v=340) + " m (Abschnitt 3). <b>d)</b> Im Blei ist der Schall langsamer. Es kommt vor allem darauf an, wie fest die Teilchen zusammenhalten (Abschnitt 4). <b>e)</b> Der Schall läuft hin und zurück: 680 m : 2 = " + w(340, "340", "fehler_echo", t=2, v2=680)
          + " m (Abschnitt 5). <b>f)</b> Er hat den Stoff ein ganz klein wenig erwärmt (Abschnitt 6).</p>"
          + f"<h2>Aufgabe 8 {opt}</h2><p>15 s : 6 = " + w(2.5, "2,5", "schaukel", s=15, n=6) + " s. Genau in diesem Takt schwingt sie von selbst. Jeder Schubs kommt dann im richtigen Augenblick und macht sie ein wenig schneller: Resonanz.</p>")
    return {"seite": "schallausbreitung", "titel": titel, "seiten": [s1, s2], "loesung": [l_]}


# ════════════════ Blatt 3: Wie wird Schall empfangen? ════════════════

STATIONEN = ("Ohrmuschel", "Gehörgang", "Trommelfell", "Gehörknöchelchen", "Hörschnecke", "Hörnerv")


def abb_ohr(skala=1.0):
    w_ = lambda d, farbe, breite, fuell="none", nr=0: f'<path{f" data-ohrteil={chr(34)}{nr}{chr(34)}" if nr else ""} d="{d}" fill="{fuell}" stroke="{farbe}" stroke-width="{breite}" stroke-linecap="round" stroke-linejoin="round"/>'     # noqa: E731
    bild = [w_("M 40 56 C 16 46 12 12 35 10 C 56 9 57 32 47 43 C 43 49 44 53 48 56 L 48 72 C 41 85 23 81 27 67 C 29 61 35 60 40 56 Z", ORANGE, 0.9, HO, 1), kasten(48, 53, 76, 17, ORANGE, HO, 0.9, 0, data_ohrteil=2),
            w_("M 124 49 Q 129 62 126 74", ROT, 2.4, nr=3), w_("M 127 61 L 138 49 L 147 55 L 143 60 M 147 55 L 160 61 M 160 56 L 160 66", GRAU, 2.2, nr=4), w_("M 163 61 C 172 39 208 36 211 61 C 213 83 180 85 180 64 C 180 50 200 50 200 63 C 200 72 189 72 189 64", VIOLETT, 4, nr=5),
            w_("M 208 49 C 225 36 242 40 262 28 M 210 53 C 227 42 244 46 264 35", BLAU, 1.3, nr=6)]
    t = [f'<g transform="scale(0.34)">{"".join(bild)}</g>', pfeil(1, 21, 6, 21, GRUEN, 0.5, data_schall=1)]
    for n, x, y in ((1, 12, 32.5), (2, 29, 15.5), (3, 42.5, 29), (4, 50, 13.5), (5, 66, 32.5), (6, 83, 19)):
        t += [kreis(x, y, 2, "#ffffff", SCHWARZ, 0.25), text(x, y + 0.95, str(n), 2.7, SCHWARZ, fett=True, data_station=n)]
    t.append(text(97.5, 8.2, "zum Gehirn", 2.4, GRAU))
    return svg(104, 36, t, skala, data_abb="ohr")


TIERE = (("Mensch", 20, 20000), ("Hund", 67, 45000), ("Katze", 45, 65000), ("Fledermaus", 2000, 110000), ("Delfin", 150, 150000))
FRAGEN = (5000, 50000, 80000, 50)                # Hz: Wer hört das?
SICHTBAR = {n: (a, b) for n, a, b in TIERE}


def abb_leiter(skala=1.0):
    X = lambda fr: 24 + (math.log10(fr) - 1) * 25     # noqa: E731
    t = []
    for k in range(1, 6):
        t += [linie(X(10 ** k), 3, X(10 ** k), 41, SCHWARZ if k == 1 else HELLGRAU, 0.3, data_dekade=10 ** k), text(X(10 ** k), 45, f"{10 ** k} Hz" if k < 3 else f"{10 ** (k - 3)} kHz", 2.4, GRAU)]
        for m in range(2, 10):
            if m * 10 ** k <= 200000:
                t.append(linie(X(m * 10 ** k), 3, X(m * 10 ** k), 41, "#e3e8ee", 0.15))
    for i, (n, a, b) in enumerate(TIERE):
        y = 5 + i * 7.2
        t += [text(22, y + 3, n, 2.7, SCHWARZ, "end", fett=True), kasten(X(a), y, X(b) - X(a), 4, BLAU, "#dbe5ff", 0.3, 0.6, data_tier=n, data_von=a, data_bis=b)]
    t += [linie(24, 41, X(200000), 41, SCHWARZ, 0.3), text(X(200000), 49, "jeder dicke Strich: zehnmal so viel", 2.3, GRAU, "end")]
    return svg(134, 51, t, skala, data_abb="leiter")


PEGEL_1M = 88                                     # dB in 1 m Abstand: Rasenmäher
HOEREN = (("Michael", 84, 30), ("Simone", 90, 60), ("Thomas", 78, 120))      # dB, Minuten am Tag
STRASSE, ZIEL_BETT, KLASSE = 72, 30, 35
MITTEL = (("Ohrstöpsel", "Empfänger", 20), ("Tempo 30", "Quelle", 3), ("Lärmschutzwand", "Weg", 10), ("Fenster schließen", "Weg", 30), ("leiser Straßenbelag", "Quelle", 3), ("Fenster kippen", "Weg", 15))


def hz(x):
    """Ab fünf Stellen mit Tausenderpunkt: 5000 Hz, aber 50.000 Hz."""
    return de(x) if x < 10000 else f"{x:,}".replace(",", ".")


def erlaubt(db):
    """Stunden in der Woche für Kinder und Jugendliche: 40 h bei 75 dB, für je 3 dB mehr die halbe Zeit."""
    return 40 / 2 ** ((db - 75) / 3)


def blatt3():
    titel = "Wie wird Schall empfangen?"
    begriffe = ["Haarzellen", "Trommelfell", "Ultraschall", "Infraschall", "Dezibel", "verdoppelt", "halbe", "nicht", "Quelle", "Empfänger"]
    l1 = Lueckentext(["Der Schall bringt das ", (22, "Trommelfell"), " zum Schwingen. In der Hörschnecke machen ", (20, "Haarzellen"), " daraus Signale."], begriffe)
    l2 = Lueckentext(["Schall über 20 kHz heißt ", (22, "Ultraschall"), ", Schall unter 20 Hz heißt ", (22, "Infraschall"), "."], begriffe)
    l3 = Lueckentext(["Die Einheit des Schallpegels heißt ", (16, "Dezibel"), ". Er sinkt um 6 dB, wenn man den Abstand ", (20, "verdoppelt"), "."], begriffe)
    l4 = Lueckentext(["Für je 3 dB mehr ist nur die ", (14, "halbe"), " Zeit erlaubt. Zerstörte Haarzellen wachsen ", (12, "nicht"), " nach."], begriffe)
    l5 = Lueckentext(["Am besten wirkt Lärmschutz an der ", (14, "Quelle"), ". Ohrstöpsel helfen nur dem ", (20, "Empfänger"), "."], begriffe)
    alle = [l1, l2, l3, l4, l5]
    t1 = '<table data-tabelle="ohr">' + "".join(f'<tr><th style="width: 12%">{n + 1}</th><td class="leer" style="height: 6.2mm"></td></tr>' for n in range(6)) + "</table>"
    t2 = '<table data-tabelle="hoeren"><tr><th style="width: 18%">Ton</th><th style="width: 18%">in kHz</th><th>Das hören …</th></tr>' + "".join(f'<tr><td class="mitte">{hz(x)} Hz</td><td class="leer"></td><td class="leer"></td></tr>' for x in FRAGEN) + "</table>"
    t3 = (f'<table data-tabelle="pegel">{gegeben("Abstand in m", [1, 2, 4, 8])}<tr><th>ein Rasenmäher</th><td class="mitte">{PEGEL_1M} dB</td>' + '<td class="leer"></td>' * 3 + "</tr></table>"
          f'<table data-tabelle="anzahl">{gegeben("Anzahl der Rasenmäher", [1, 2, 4, 8])}<tr><th>in 1 m Abstand</th><td class="mitte">{PEGEL_1M} dB</td>' + '<td class="leer"></td>' * 3 + "</tr></table>").replace("<th>", '<th style="width: 36%">')
    t4 = '<table data-tabelle="musik"><tr><th>Wer?</th><th>Schallpegel</th><th>jeden Tag</th><th>in der Woche</th><th>erlaubt in der Woche</th><th>zu viel?</th></tr>' + "".join(f'<tr><td>{n}</td><td class="mitte">{db} dB</td><td class="mitte">{m} min</td><td class="leer"></td><td class="leer"></td><td class="leer"></td></tr>' for n, db, m in HOEREN) + '<tr><td>du selbst</td><td class="leer"></td><td class="leer"></td><td class="leer"></td><td class="leer"></td><td class="leer"></td></tr></table>'
    t5 = '<table data-tabelle="laerm"><tr><th>Maßnahme</th><th>Wirkung</th><th style="width: 34%">Quelle, Weg oder Empfänger?</th></tr>' + "".join(f'<tr><td>{n}</td><td class="mitte">{db} dB weniger</td><td class="leer"></td></tr>' for n, _, db in MITTEL) + "</table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, alle)
          + aufgabe(1, "Der Weg durch das Ohr", "sec-ohr",
                    '<div class="neben"><div>' + figur(abb_ohr(1.0), "Abb. 1: Das Ohr, vereinfacht") + teil("a", "Wie heißen die Stationen? Schreibe daneben: " + auswahl(list(STATIONEN)) + ".") + '</div><div style="flex: 0 0 62mm">' + t1 + "</div></div>"
                    + teil("b", "Wo in der Hörschnecke werden hohe Töne empfangen, wo tiefe?") + linien(1) + teil("c", l1.blatt()))
          + aufgabe(2, "Wer hört was?", "sec-bereiche",
                    figur(abb_leiter(1.0), "Abb. 2: Hörbereiche", True) + teil("a", "Rechne in Kilohertz um und lies in Abb. 2 ab, wer den Ton hört.") + t2
                    + teil("b", "Petra will Katzen mit einem Ton aus dem Beet vertreiben, den Menschen nicht hören. Nenne eine Frequenz und begründe.") + linien(2) + teil("c", l2.blatt()))
          + aufgabe(3, "Der Rasenmäher", "sec-pegel", '<div class="neben"><div style="flex: 1.1 1 0">' + teil("a", "Ergänze die Schallpegel.") + t3 + '</div><div style="flex: 1 1 0">' + teil("b", "Zwei Rasenmäher laufen 4 m von dir entfernt. Wie groß ist der Schallpegel bei dir?") + linien(1)
                    + teil("c", "Johannes vermutet: „Doppelter Abstand, halber Schallpegel.“ Prüfe das mit deiner Tabelle. Gestützt oder widerlegt?") + linien(2) + "</div></div>" + teil("d", l3.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Doppelter Abstand: 6 dB weniger. Doppelt so viele gleiche Schallquellen: 3 dB mehr. Kinder und Jugendliche: höchstens 40 h in der Woche bei 75 dB, für je 3 dB mehr nur die halbe Zeit.</p></div>')
    s2 = (aufgabe(4, "Wie viel Musik ist zu viel?", "sec-schaeden", teil("a", "Ergänze die Tabelle. Trage in der letzten Zeile ein, wie laut und wie lange du selbst Musik hörst. Viele Handys zeigen den Schallpegel an.") + t4
                    + teil("b", "Was rätst du Simone: leiser oder kürzer? Rechne mit 81 dB nach.") + linien(3) + teil("c", l4.blatt()))
          + aufgabe(5, "Ruhe im Schlafzimmer", "sec-laerm", '<div class="neben"><div style="flex: 1.35 1 0">' + t5 + '</div><div style="flex: 1 1 0">' + teil("a", "Wo wirkt jede Maßnahme? Ergänze die Tabelle.")
                    + teil("b", f"Vor dem Haus misst man {STRASSE} dB. Am Bett sollen es höchstens {ZIEL_BETT} dB sein, ohne Ohrstöpsel. Wähle Maßnahmen und rechne.") + linien(5) + "</div></div>" + teil("c", l5.blatt()))
          + merke
          + aufgabe(6, "Finde den Fehler", "sec-ohr sec-bereiche sec-pegel sec-schaeden sec-laerm",
                    spalten(teil("a", "Michael: „Wenn ich die Ohren spitze, holen sie sich den Schall.“") + linien(2) + teil("b", "Caroline: „Die Hundepfeife ist zu leise. Ich blase fester, dann höre ich sie.“") + linien(2) + teil("c", "Thomas: „Ein Gespräch hat 60 dB, zwei haben 120 dB.“") + linien(1),
                            teil("d", "Petra: „Es tut nicht weh, also schadet es meinem Gehör nicht.“") + linien(2) + teil("e", "Johannes: „Von 70 dB auf 67 dB, das merkt man bei den Autos doch gar nicht.“") + linien(2)))
          + aufgabe(7, "Woher kommt der Schall?", "sec-richtung", teil("a", "Der Schall macht zum abgewandten Ohr einen Umweg von 17 cm. In 1 ms läuft er 34 cm. Um wie viele Millisekunden hört dieses Ohr ihn später?") + linien(2), optional=True)
          + nachschlagen([("Lernpfad „Wie wird Schall empfangen?“, Abschnitte 1 bis 3", "– Ohr mit Hörschnecke, Leiter der Hörbereiche, Schallpegelmesser", None), ("Abschnitte 4 bis 6", "– Hördauer einer Woche, Lärmschutz; optional Richtungshören", None)], "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    hoeren = lambda x: [n for n, a, b in TIERE if a <= x <= b]     # noqa: E731
    t2l = "<table><tr><th>Ton</th><th>in kHz</th><th>Das hören</th></tr>" + "".join(f'<tr><td>{hz(x)} Hz</td><td>{w(x / 1000, de(x / 1000, 2), "khz", f=x)}</td><td data-hoeren="{x}">{", ".join(hoeren(x))}</td></tr>' for x in FRAGEN) + "</table>"
    t3l = ("<table>" + zeile("Abstand 2 m, 4 m, 8 m", [w(PEGEL_1M - 6 * n, f"{PEGEL_1M - 6 * n}", "pegel", L=PEGEL_1M, d=2 ** n) + " dB" for n in (1, 2, 3)]) + zeile("2, 4, 8 Rasenmäher", [w(PEGEL_1M + 3 * n, f"{PEGEL_1M + 3 * n}", "pegel_n", L=PEGEL_1M, z=2 ** n) + " dB" for n in (1, 2, 3)]) + "</table>")
    woche = {n: 7 * m / 60 for n, _, m in HOEREN}
    t4l = "<table><tr><th>Wer?</th><th>in der Woche</th><th>erlaubt</th><th>zu viel?</th></tr>" + "".join(
        f'<tr><td>{n}</td><td>7 · {m} min = {w(woche[n], de(woche[n], 1), "woche", min=m)} h</td><td>{w(erlaubt(db), de(erlaubt(db)), "erlaubt", db=db)} h</td><td data-zuviel="{n}">{"ja" if woche[n] > erlaubt(db) else "nein"}</td></tr>' for n, db, m in HOEREN) + "</table>"
    assert [woche[n] > erlaubt(db) for n, db, _ in HOEREN] == [False, True, False]
    bett = STRASSE - 3 - 10 - 30
    l_ = (f"<h1>Lösungen – {titel}</h1>"
          + "<h2>Aufgabe 1</h2><p><b>a)</b> " + ", ".join(f'{i + 1} <span data-station="{i + 1}">{n}</span>' for i, n in enumerate(STATIONEN)) + f". <b>b)</b> Hohe Töne gleich am Eingang der Hörschnecke, tiefe weit innen. <b>c)</b> {l1.loesung()}.</p>"
          + f"<h2>Aufgabe 2</h2><p><b>a)</b></p>{t2l}<p><b>b)</b> Zum Beispiel 30 kHz: Das liegt über 20 kHz, dem oberen Ende des Menschen, und unter 65 kHz, dem oberen Ende der Katze. Richtig ist alles zwischen 20 kHz und 65 kHz. Auch Hunde hören es bis 45 kHz. <b>c)</b> {l2.loesung()}.</p>"
          + f"<h2>Aufgabe 3</h2><p><b>a)</b></p>{t3l}<p><b>b)</b> Abstand zweimal verdoppelt, Anzahl einmal: 88 dB − 2 · 6 dB + 3 dB = " + w(79, "79", "pegel_beides", L=PEGEL_1M, d=4, z="Zwei Rasenmäher") + f" dB. <b>c)</b> Widerlegt: Die Hälfte von 88 dB wären 44 dB, in 2 m Abstand sind es aber 82 dB. Bei jeder Verdopplung sind es 6 dB weniger (Abschnitt 3). <b>d)</b> {l3.loesung()}.</p>"
          + f"<h2>Aufgabe 4</h2><p><b>a)</b> 84 dB sind drei Schritte zu 3 dB über 75 dB: 40 h → 20 h → 10 h → 5 h. 90 dB sind fünf Schritte, 78 dB ist einer.</p>{t4l}<p>Bei dir selbst: Rechne genauso. Liegt deine Zeit unter der erlaubten, ist es in Ordnung. <b>b)</b> Leiser hilft am meisten: Bei 81 dB sind " + w(10, "10", "erlaubt", db=81)
          + f" h erlaubt, und ihre 7 h passen. Nur kürzer ginge auch, dann aber höchstens 75 min : 7 ≈ " + w(75 / 7, de(75 / 7, 1), "minuten", db=90) + f" min am Tag. <b>c)</b> {l4.loesung()}.</p>"
          + "<h2>Aufgabe 5</h2><p><b>a)</b> " + "; ".join(f'{n}: <span data-wo="{n}">{wo}</span>' for n, wo, _ in MITTEL) + f". <b>b)</b> Zum Beispiel Tempo 30, Lärmschutzwand und geschlossenes Fenster: 72 dB − 3 dB − 10 dB − 30 dB = {w(bett, de(bett), 'laerm', L=STRASSE, ab=[3, 10, 30])} dB. Ohne Wand reicht es nicht: 72 dB − 3 dB − 3 dB − 30 dB = "
          + w(36, "36", "laerm", L=STRASSE, ab=[3, 3, 30]) + f" dB. Mit gekipptem Fenster reicht es auch mit allen anderen Maßnahmen nicht: 72 dB − 3 dB − 3 dB − 10 dB − 15 dB = {w(41, '41', 'laerm', L=STRASSE, ab=[3, 3, 10, 15])} dB. <b>c)</b> {l5.loesung()}.</p>"
          + "<h2>Aufgabe 6</h2><p><b>a)</b> Das Ohr ist ein Empfänger. Es kann nur aufnehmen, was ankommt (Abschnitt 1). <b>b)</b> Sie ist nicht zu leise, sondern zu hoch: Über 20 kHz hören Menschen nichts, egal wie stark der Schall ist (Abschnitt 2). <b>c)</b> Doppelt so viele Quellen, 3 dB mehr: 60 dB + 3 dB = "
          + w(63, "63", "pegel_n", L=60, z="zwei") + " dB (Abschnitt 3). <b>d)</b> Schmerz kommt erst bei etwa 130 dB. Haarzellen gehen schon viel früher kaputt, langsam und unbemerkt (Abschnitt 4). <b>e)</b> 3 dB weniger sind so viel, als wäre nur noch die halbe Zahl gleich lauter Autos unterwegs (Abschnitt 5).</p>"
          + f"<h2>Aufgabe 7 {opt}</h2><p>17 cm : 34 cm je ms = " + w(0.5, "0,5", "richtung", cm=17, je=34) + " ms. Das Gehirn bemerkt diesen winzigen Unterschied.</p>")
    return {"seite": "schallwahrnehmung", "titel": titel, "seiten": [s1, s2], "loesung": [l_]}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-ak{k}.html", b["seiten"], False), (f"arbeitsblatt-ak{k}-loesung.html", b["loesung"], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "ak-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2, blatt3]

if __name__ == "__main__":
    main()
