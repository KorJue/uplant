#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Optische Phänomene an Grenzflächen“ (Physik, Klasse 7, drei Seiten).

Derselbe Bauplan wie bei „Praxis und Forschung“ (pf-arbeitsblaetter.py): Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem
Abschnitt der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern
aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad. Das erste Blatt hat drei Seiten (neun Abschnitte), die anderen zwei.
Die Aufgabe zum optionalen Abschnitt (Fernrohr und Mikroskop, Himmelsfarben) steht gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-op-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen.

    python3 op-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-op<k>[-loesung].html und op-blaetter.txt
    node blatt.js op                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

from mischen import auswahl

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-7/optische-phaenomene"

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


def zug(p, farbe, breite=0.5, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<polyline points="{" ".join(f"{f(x)},{f(y)}" for x, y in p)}" fill="none" stroke="{farbe}" stroke-width="{f(breite)}" stroke-linejoin="round"{a}/>'


def raster(x0, y0, n, m, k=5):
    """Kästchengitter mit n mal m Kästchen zu k mm — zum Einzeichnen; jede Figur nennt ihren Maßstab."""
    return ([linie(x0 + i * k, y0, x0 + i * k, y0 + m * k, "#d3dae3", 0.15, data_gitter="x") for i in range(n + 1)]
            + [linie(x0, y0 + i * k, x0 + n * k, y0 + i * k, "#d3dae3", 0.15, data_gitter="y") for i in range(m + 1)])


def strahl(p, farbe=ORANGE, breite=0.45, strich=None, spitze=1.9, **attr):
    """Lichtstrahl als Linienzug mit einer Pfeilspitze in der Mitte jedes Stücks (gestrichelte ohne: dort läuft kein Licht)."""
    t = [zug(p, farbe, breite, **({"stroke_dasharray": strich} if strich else {}), **attr)]
    for (x1, y1), (x2, y2) in zip(p, p[1:]):
        lg = math.hypot(x2 - x1, y2 - y1)
        if lg < 7 or strich:
            continue
        ux, uy = (x2 - x1) / lg, (y2 - y1) / lg
        qx, qy = (x1 + x2) / 2 + ux * spitze / 2, (y1 + y2) / 2 + uy * spitze / 2
        bx, by = qx - ux * spitze, qy - uy * spitze
        t.append(vieleck([(qx, qy), (bx - uy * spitze * 0.42, by + ux * spitze * 0.42), (bx + uy * spitze * 0.42, by - ux * spitze * 0.42)], farbe, farbe, 0.05))
    return "".join(t)


def linse(x, y, h, dick=2.0):
    return (f'<path d="M {f(x)} {f(y - h)} Q {f(x + 2 * dick)} {f(y)} {f(x)} {f(y + h)} Q {f(x - 2 * dick)} {f(y)} {f(x)} {f(y - h)} Z" '
            f'fill="{HB}" fill-opacity="0.75" stroke="{VIOLETT}" stroke-width="0.35" data-linse="1"/>')


def punkt(x, y, farbe=ROT, r=0.9, **attr):
    a = "".join(f' data-{k}="{v}"' for k, v in attr.items())
    return kreis(x, y, r, farbe, farbe, 0.1).replace("<circle", "<circle" + a)


def tp(x):
    """Ganze Zahl ab fünf Stellen mit Tausenderpunkten, wie auf der Seite."""
    return f"{x:,}".replace(",", ".") if x >= 10000 else str(x)


def von(x, y, grad, laenge):
    """Endpunkt: Winkel vom Lot (senkrecht nach oben) aus, nach rechts positiv."""
    return x + laenge * math.sin(math.radians(grad)), y - laenge * math.cos(math.radians(grad))


def auge(x, y, farbe=SCHWARZ):
    """Ein Auge von der Seite, es schaut nach links."""
    return (f'<path d="M {f(x - 4)} {f(y)} Q {f(x)} {f(y - 4.4)} {f(x + 4)} {f(y)} Q {f(x)} {f(y + 4.4)} {f(x - 4)} {f(y)} Z" fill="#ffffff" stroke="{farbe}" stroke-width="0.35"/>'
            + kreis(x - 0.6, y, 1.3, farbe, farbe, 0.1))


# ════════════════ Blatt 1: Wie breitet Licht sich aus? ════════════════

QUELLEN = (("Sonne", True), ("Mond", False), ("Handy-Display", True), ("Fahrrad-Reflektor", False), ("Glühwürmchen", True), ("Schulheft", False))

# Blende und Schirm in cm: Öffnung, Abstand der Blende und des Schirms von der Lampe
FLECK = (3, 12, 48)
FLECK_BREIT = 9
# Schattentheater: Höhe der Figur, Abstand der Wand und der Figur von der Lampe in cm
FIGUR, WAND, FIGUR_BEI = 10, 120, (20, 30, 40, 60)
STRECKEN = (("zu einem Fernseh-Satelliten", 36000), ("zum Mond", 384000), ("zum Mars, wenn er nah ist", 60000000))     # km
C = 300000                                        # km/s
TEILE = (("Solarmodul", 5, None, 0), ("Sonnenbrille", 5, 80, None), ("weißes T-Shirt", None, 15, 25))     # reflektiert, absorbiert, durchgelassen
EINFALL = 35                                      # Grad, Abb. 4
WINKEL = (("A", "einfall", 25), ("B", "spiegel", 40), ("C", "zwischen", 60))
DIAMANT = ((0, 0), (10, 4), (20, 8), (30, 12), (40, 15.5), (50, 18.5), (60, 21), (70, 23), (80, 24))
for _a, _b in DIAMANT:
    gleich(math.degrees(math.asin(math.sin(math.radians(_a)) / 2.417)), _b, f"Diamant {_a}°", 0.3)
GRENZ = {"Wasser": 49, "Glas": 42}
TOTAL = (("Wasser", 30), ("Wasser", 60), ("Glas", 40), ("Glas", 45))


def abb_sehen(loesung=False, skala=1.0):
    t = [kasten(6, 3, 12, 5, SCHWARZ, "#ffe08a", 0.3, 1), linie(12, 0, 12, 3, SCHWARZ, 0.3), text(20, 6.5, "Lampe", 2.6, GRAU, "start")]
    t += [vieleck([(30, 30), (44, 30), (46, 33), (28, 33)], SCHWARZ, "#ffffff", 0.3), linie(37, 30, 37, 33, SCHWARZ, 0.3), text(37, 37, "Buch", 2.6, GRAU)]
    t += [auge(66, 10), text(66, 17, "Auge", 2.6, GRAU)]
    if loesung:
        for a, b, name in (((14, 9), (34, 29), "Lampe-Buch"), ((40, 29), (61, 12), "Buch-Auge")):
            t.append(pfeil(*a, *b, ORANGE, 0.6, 2.2, data_weg=name))
    return svg(76, 39, t, skala, data_abb="sehen")


def abb_fleck(loesung=False, skala=1.0):
    """1 Kästchen = 3 cm: Lampe bei 0, Blende bei 12 cm mit 3 cm Öffnung, Schirm bei 48 cm."""
    k, x0, y0, n, m = 5, 4, 2, 17, 6
    o, d, D = FLECK
    X, Y = (lambda c: x0 + c / 3 * k), (lambda c: y0 + m * k / 2 - c / 3 * k)
    t = raster(x0, y0, n, m, k)
    if loesung:
        for v in (-1, 1):
            t.append(strahl([(X(0), Y(0)), (X(D), Y(v * o / 2 * D / d))], ORANGE, 0.45, data_kurve="oben" if v > 0 else "unten"))
        t.append(linie(X(D) + 0.7, Y(o / 2 * D / d), X(D) + 0.7, Y(-o / 2 * D / d), ORANGE, 1.1, data_fleck="1"))
    t += [linie(X(d), y0, X(d), Y(o / 2), SCHWARZ, 0.9, data_blende="oben"), linie(X(d), Y(-o / 2), X(d), y0 + m * k, SCHWARZ, 0.9, data_blende="unten"), linie(X(D), y0, X(D), y0 + m * k, BLAU, 0.6, data_schirm="1")]
    t += [kreis(X(0), Y(0), 1.3, "#ffd24a", ORANGE, 0.3), text(X(0) - 0.5, y0 + m * k + 3.4, "Lampe", 2.5, GRAU, "start"), text(X(d), y0 + m * k + 3.4, "Blende", 2.5, GRAU), text(X(D), y0 + m * k + 3.4, "Schirm", 2.5, GRAU)]
    return svg(x0 + n * k + 2, y0 + m * k + 5, t, skala, data_abb="fleck", data_kasten=k)


SCHATTEN = (4, 6, 15, 30)                         # Abstand der Lampen, Höhe des Gegenstands, Abstand von Gegenstand und Schirm (cm, 1 Kästchen = 2 cm)


STELLEN = ((1, 6), (2, 0), (3, -6))              # Nummer, Höhe auf dem Schirm in cm


def licht_an(y):
    """Von welchen Lampen kommt Licht an die Stelle y? Der Strahl wird bis zum Gegenstand zurückverfolgt."""
    a, h, g, D = SCHATTEN
    frei = [name for name, l in (("von der oberen", a / 2), ("von der unteren", -a / 2)) if abs(l + (y - l) * g / D) > h / 2]
    return " und ".join(frei) or "von keiner"


def abb_schatten(loesung=False, skala=1.0):
    """Zwei Lampen; auf dem Schirm die Stellen 1 (Halbschatten), 2 (Kernschatten), 3 (Halbschatten)."""
    k, x0, y0, n, m = 5, 6, 2, 15, 10
    a, h, g, D = SCHATTEN
    X, Y = (lambda c: x0 + c / 2 * k), (lambda c: y0 + m * k / 2 - c / 2 * k)
    rand = lambda l, o: o + (o - l) * (D - g) / g     # noqa: E731
    t = raster(x0, y0, n, m, k)
    for name, l, farbe in (("oben", a / 2, ORANGE), ("unten", -a / 2, BLAU)):
        if loesung:
            for o in (h / 2, -h / 2):
                t.append(strahl([(X(0), Y(l)), (X(D), Y(rand(l, o)))], farbe, 0.3, data_kurve=f"{name}{'+' if o > 0 else '-'}"))
        t.append(kreis(X(0), Y(l), 1.5, "#ffd24a", farbe, 0.4))
    t += [kasten(X(g) - 0.8, Y(h / 2), 1.6, h / 2 * k, SCHWARZ, GRAU, 0.3, 0.2, data_gegenstand="1"), linie(X(D), y0, X(D), y0 + m * k, BLAU, 0.6, data_schirm="1")]
    gleich(rand(a / 2, h / 2), 4, "Kernschatten oben")
    gleich(rand(-a / 2, h / 2), 8, "Halbschatten oben")
    for nr, y in STELLEN:
        t += [punkt(X(D), Y(y), ROT, 0.8), text(X(D) + 3, Y(y) + 1, str(nr), 3, ROT, fett=True, data_stelle=nr)]
    t.append(text(X(0) - 0.5, y0 + m * k + 3.4, "zwei Lampen", 2.5, GRAU, "start"))
    t.append(text(X(g), y0 + m * k + 3.4, "Gegenstand", 2.5, GRAU))
    t.append(text(X(D), y0 + m * k + 3.4, "Schirm", 2.5, GRAU))
    return svg(x0 + n * k + 7, y0 + m * k + 5, t, skala, data_abb="schatten", data_kasten=k)


def abb_spiegel(loesung=False, skala=1.0):
    """Spiegel mit Winkelmesser vom Lot aus; der einfallende Strahl kommt unter EINFALL Grad."""
    x, y, r = 40, 36, 30
    t = [linie(x - 36, y, x + 36, y, BLAU, 0.9)] + [linie(x - 34 + 4 * i, y + 0.4, x - 36 + 4 * i, y + 2.8, GRAU, 0.2) for i in range(18)]
    t += [f'<path d="M {f(x - r)} {f(y)} A {r} {r} 0 0 1 {f(x + r)} {f(y)}" fill="none" stroke="{GRAU}" stroke-width="0.25"/>', linie(x, y, x, y - r - 1, GRAU, 0.3, "1.4 1")]
    for g in range(-90, 91, 5):
        a, b = von(x, y, g, r), von(x, y, g, r - (2.4 if g % 10 == 0 else 1.3))
        t.append(linie(*a, *b, GRAU, 0.2, data_teilung=g))
        if g % 30 == 0 and abs(g) < 90:
            p = von(x, y, g, r + 2.6)
            t.append(text(p[0], p[1] + 0.9, f"{abs(g)}°", 2.3, GRAU))
    t.append(strahl([von(x, y, -EINFALL, r - 1), (x, y)], ORANGE, 0.6, data_kurve="ein"))
    if loesung:
        t.append(strahl([(x, y), von(x, y, EINFALL, r - 1)], GRUEN, 0.6, data_kurve="aus"))
    t.append(text(x + 36, y + 6, "Spiegel", 2.5, BLAU, "end"))
    return svg(80, 43, t, skala, data_abb="spiegel")


# Aufsicht, 1 Kästchen = 0,5 m; der Spiegel steht bei x = 8 Kästchen, Kerze und Auge links davon.
KERZE, AUGE, SPIEGEL = (4, 1), (2, 7), 8


def ort(name, x, y, fuell, rand):
    return kreis(x, y, 1.2, fuell, rand, 0.35).replace("<circle", f'<circle data-ort="{name}"')


def abb_spiegelbild(loesung=False, skala=1.0):
    k, x0, y0, n, m = 5, 2, 2, 14, 8
    X, Y = (lambda c: x0 + c * k), (lambda c: y0 + c * k)
    t = raster(x0, y0, n, m, k)
    t.append(linie(X(SPIEGEL), Y(0), X(SPIEGEL), Y(m), BLAU, 0.9, data_spiegel="1"))
    if loesung:
        b = (2 * SPIEGEL - KERZE[0], KERZE[1])
        yp = b[1] + (AUGE[1] - b[1]) * (b[0] - SPIEGEL) / (b[0] - AUGE[0])
        gleich((yp - KERZE[1]) / (SPIEGEL - KERZE[0]), (AUGE[1] - yp) / (SPIEGEL - AUGE[0]), "Reflexionsgesetz am Spiegel", 1e-9)
        t += [strahl([(X(KERZE[0]), Y(KERZE[1])), (X(SPIEGEL), Y(yp)), (X(AUGE[0]), Y(AUGE[1]))], ORANGE, 0.45, data_kurve="weg"), strahl([(X(SPIEGEL), Y(yp)), (X(b[0]), Y(b[1]))], GRAU, 0.3, "1.2 0.9", data_kurve="verlaengert")]
        t += [ort("bild", X(b[0]), Y(b[1]), "#fff3cf", ORANGE), text(X(b[0]), Y(b[1]) - 2.2, "Spiegelbild", 2.5, ORANGE)]
    t += [ort("kerze", X(KERZE[0]), Y(KERZE[1]), "#ffd24a", ORANGE), text(X(KERZE[0]) - 2.4, Y(KERZE[1]) + 0.9, "Kerze", 2.5, SCHWARZ, "end")]
    t += [ort("auge", X(AUGE[0]), Y(AUGE[1]), SCHWARZ, SCHWARZ), text(X(AUGE[0]), Y(AUGE[1]) - 2.2, "Auge", 2.5, SCHWARZ), text(X(SPIEGEL) + 1.5, Y(m) - 1.5, "Spiegel", 2.5, BLAU, "start")]
    return svg(x0 + n * k + 2, y0 + m * k + 2, t, skala, data_abb="spiegelbild", data_kasten=k)


def abb_diamant(loesung=False, skala=1.0):
    a = Achsen(9, 6, 90, 50, 0, 90, 0, 25)
    t = a.gitter(10, 5, "Einfallswinkel α in Grad", "Brechungswinkel β in Grad", xfein=5, yfein=1)
    if loesung:
        t.append(a.zug([(g, math.degrees(math.asin(math.sin(math.radians(g)) / 2.417))) for g in range(0, 81, 2)], BLAU, 0.5, data_kurve="diamant"))
        t += [a.punkt(x, y, BLAU, data_messpunkt="1") for x, y in DIAMANT]
    return svg(102, 66, t, skala, data_abb="diamant")


FASER = 30                                        # Grad zwischen Strahl und Wand


def abb_faser(loesung=False, skala=1.0):
    x0, b, yo, h = 2, 160, 7, 10
    rueck = h / math.tan(math.radians(FASER))
    t = [kasten(x0, yo, b, h, BLAU, HB, 0.4, 0.3, data_faser="1")]
    p = [(x0, yo + 6), (x0 + 6 / math.tan(math.radians(FASER)), yo)]
    while loesung and p[-1][0] + rueck < x0 + b:
        p.append((p[-1][0] + rueck, yo + h if p[-1][1] == yo else yo))
    if loesung:
        rest = (x0 + b - p[-1][0]) * math.tan(math.radians(FASER))
        p.append((x0 + b, yo + rest if p[-1][1] == yo else yo + h - rest))
    t.append(strahl(p, ROT, 0.45, data_kurve="faser"))
    t += [text(x0 + b + 2, 4.6, "Luft", 2.5, GRAU, "start"), text(x0 + b + 2, yo + h / 2 + 1, "Glas", 2.5, BLAU, "start"), text(p[1][0] + 2.5, 4.6, f"hier {FASER}° zwischen Strahl und Wand", 2.5, ROT, "start")]
    return svg(174, 20, t, skala, data_abb="faser")


def blatt1():
    titel = "Wie breitet Licht sich aus?"
    begriffe = ["Lichtquelle", "gestreut", "geradlinig", "Randstrahlen", "Kernschatten", "Halbschatten", "300.000 Kilometer", "Weltraum", "reflektiert", "absorbiert", "Einfallswinkel", "Lot", "hinter", "gleich groß", "Lot hin", "geradeaus", "Totalreflexion", "Grenzwinkel"]
    l1 = Lueckentext(["Ein Körper, der selbst Licht aussendet, heißt ", (22, "Lichtquelle"), ". An allen anderen wird das Licht in viele Richtungen ", (20, "gestreut"), "."], begriffe)
    l2 = Lueckentext(["Licht breitet sich ", (20, "geradlinig"), " aus. Die äußersten Strahlen eines Bündels sind die ", (24, "Randstrahlen"), "."], begriffe)
    l3 = Lueckentext(["In den ", (24, "Kernschatten"), " kommt gar kein Licht, in den ", (24, "Halbschatten"), " nur Licht von einem Teil der Lampen."], begriffe)
    l4 = Lueckentext(["Licht legt in jeder Sekunde ", (30, "300.000 Kilometer"), " zurück, auch im leeren ", (18, "Weltraum"), "."], begriffe)
    l5 = Lueckentext(["Was nicht ", (20, "reflektiert"), " und nicht durchgelassen wird, wird ", (20, "absorbiert"), ". Der Körper wird dabei warm."], begriffe)
    l6 = Lueckentext(["Der Reflexionswinkel ist so groß wie der ", (26, "Einfallswinkel"), ". Beide misst man vom ", (12, "Lot"), " aus."], begriffe)
    l7 = Lueckentext(["Das Spiegelbild liegt ", (14, "hinter"), " dem Spiegel. Bild und Gegenstand sind ", (20, "gleich groß"), "."], begriffe)
    l8 = Lueckentext(["In Wasser oder Glas hinein wird Licht zum ", (16, "Lot hin"), " gebrochen. Senkrecht auftreffendes Licht läuft ", (20, "geradeaus"), " weiter."], begriffe)
    l9 = Lueckentext(["Ab dem ", (22, "Grenzwinkel"), " kommt kein Licht mehr aus dem Glas hinaus. Das heißt ", (26, "Totalreflexion"), "."], begriffe)
    alle = [l1, l2, l3, l4, l5, l6, l7, l8, l9]
    o, d, D = FLECK
    t1 = '<table data-tabelle="quellen"><tr><th>Körper</th>' + "".join(f'<td class="mitte">{n}</td>' for n, _ in QUELLEN) + "</tr>" + leerzeile("leuchtet selbst? ja / nein", len(QUELLEN)) + "</table>"
    t3 = f'<table data-tabelle="schatten">{gegeben("Lampe – Figur in cm", FIGUR_BEI)}{leerzeile("Höhe des Schattens in cm", len(FIGUR_BEI))}</table>'
    t4 = '<table data-tabelle="laufzeit"><tr><th style="width: 40%">Ein Funkspruch läuft so schnell wie Licht …</th><th>Strecke in km</th><th>Zeit in s</th></tr>' + "".join(f'<tr><td>{n}</td><td class="mitte">{tp(s)}</td><td class="leer"></td></tr>' for n, s in STRECKEN) + "</table>"
    zelle = lambda x: '<td class="leer"></td>' if x is None else f'<td class="mitte">{x}</td>'     # noqa: E731
    t5 = '<table data-tabelle="teile"><tr><th style="width: 31%">von 100 Teilen Licht</th><th>reflektiert</th><th>absorbiert</th><th>durchgelassen</th></tr>' + "".join(f"<tr><td>{n}</td>{zelle(r)}{zelle(a)}{zelle(g)}</tr>" for n, r, a, g in TEILE) + "</table>"
    spalte = {"einfall": 0, "spiegel": 1, "zwischen": 2}
    t6 = '<table data-tabelle="winkel"><tr><th></th><th>Einfallswinkel</th><th>zwischen Strahl und Spiegel</th><th>zwischen den beiden Strahlen</th></tr>' + "".join(f'<tr><td class="mitte">{n}</td>' + "".join(f'<td class="mitte">{g}°</td>' if i == spalte[art] else '<td class="leer"></td>' for i in range(3)) + "</tr>" for n, art, g in WINKEL) + "</table>"
    t8 = f'<table data-tabelle="diamant">{gegeben("Einfallswinkel α in Grad", [a for a, _ in DIAMANT])}{gegeben("Brechungswinkel β in Grad", [de(b, 1) for _, b in DIAMANT])}</table>'
    t9 = '<table data-tabelle="total"><tr><th>Licht läuft im …, Winkel zum Lot</th>' + "".join(f'<td class="mitte">{s}, {a}°</td>' for s, a in TOTAL) + "</tr>" + leerzeile("Kommt ein Teil hinaus?", len(TOTAL)) + "</table>"

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, alle)
          + aufgabe(1, "Warum sehen wir etwas?", "sec-sehen",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Petra liest in einem Buch. Zeichne in Abb. 1 mit Pfeilen ein, welchen Weg das Licht nimmt.") + teil("b", "Warum sieht sie im ganz dunklen Zimmer nichts?") + linien(3) + teil("c", l1.blatt()) + '</div><div style="flex: 0 0 77mm">' + figur(abb_sehen(skala=1), "Abb. 1: Lampe, Buch und Auge") + "</div></div>"
                    + teil("d", "Leuchtet der Körper selbst?") + t1)
          + aufgabe(2, "Ein Lichtfleck auf dem Schirm", "sec-strahlen",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Zeichne in Abb. 2 die beiden Randstrahlen ein und färbe den Lichtfleck.") + teil("b", f"Die Blende ist {o} cm offen und {d} cm von der Lampe entfernt, der Schirm {D} cm. Berechne die Breite des Flecks.") + linien(2)
                    + teil("c", f"Wo muss der Schirm stehen, damit der Fleck {FLECK_BREIT} cm breit ist?") + linien(2) + '</div><div style="flex: 0 0 91mm">' + figur(abb_fleck(), "Abb. 2: von der Seite, 1 Kästchen = 3 cm") + "</div></div>" + teil("d", l2.blatt()))
          + aufgabe(3, "Schattentheater", "sec-schatten",
                    teil("a", f"Eine Figur ist {FIGUR} cm hoch, die Wand {WAND} cm von der Lampe entfernt. Ergänze die Höhe des Schattens.") + t3
                    + '<div class="neben"><div style="flex: 1 1 0">' + teil("b", "Jetzt brennen zwei Lampen (Abb. 3). Zeichne von jeder Lampe die Strahlen, die den Gegenstand gerade streifen.") + teil("c", "Von welchen Lampen kommt Licht an die Stellen 1, 2 und 3: von der oberen, der unteren, von keiner?") + linien(4)
                    + teil("d", l3.blatt()) + '</div><div style="flex: 0 0 89mm">' + figur(abb_schatten(skala=1), "Abb. 3: zwei Lampen, 1 Kästchen = 2 cm") + "</div></div>"))
    s2 = (aufgabe(4, "Schneller geht es nicht", "sec-lichtgeschwindigkeit",
                  teil("a", "Ergänze die Laufzeiten.") + t4 + spalten(teil("b", "Eine Raumsonde auf dem Mars bekommt eine Frage von der Erde und antwortet sofort. Wie lange muss man auf die Antwort warten?") + linien(2),
                                                                      teil("c", "Bei einem Gewitter siehst du den Blitz sofort, den Donner hörst du erst Sekunden später. Erkläre.") + linien(2)) + teil("d", l4.blatt()))
          + aufgabe(5, "Licht trifft auf Gegenstände", "sec-grenzflaechen",
                    teil("a", "Ergänze die fehlenden Teile. Zusammen sind es immer 100.") + t5
                    + teil("b", "Welcher der drei Gegenstände wird in der Sonne am wärmsten? Begründe.") + linien(1)
                    + teil("c", "Plane einen Versuch: Wird schwarzes Papier unter einer Lampe wärmer als weißes? Schreibe auf, was du veränderst, was gleich bleibt und was du misst.") + linien(2) + teil("d", l5.blatt()))
          + aufgabe(6, "Licht am Spiegel", "sec-reflexion",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Lies in Abb. 4 den Einfallswinkel ab und zeichne den reflektierten Strahl ein.") + linien(1) + teil("b", l6.blatt()) + '</div><div style="flex: 0 0 66mm">' + figur(abb_spiegel(skala=0.77), "Abb. 4: Winkelmesser am Spiegel") + "</div></div>"
                    + teil("c", "Ergänze die Winkel für drei andere Strahlen.") + t6)
          + aufgabe(7, "Wo ist das Spiegelbild?", "sec-spiegelbild",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Zeichne in Abb. 5 das Spiegelbild der Kerze ein. Zeichne dann den Weg des Lichts von der Kerze über den Spiegel ins Auge.")
                    + teil("b", "Johannes steht 1,5 m vor einem Spiegel. Wie weit ist sein Spiegelbild von ihm entfernt? Er geht 0,4 m näher heran. Wie weit ist es jetzt?") + linien(2) + teil("c", l7.blatt()) + '</div><div style="flex: 0 0 68mm">' + figur(abb_spiegelbild(skala=0.84), "Abb. 5: von oben gesehen, 1 Kästchen = 0,5 m") + "</div></div>"))
    merke = ('<div class="merke"><p><b>Merke:</b> Winkel misst man immer vom Lot aus. Abstände beim Schatten zählt man ab der Lampe. Reflektierte, absorbierte und durchgelassene Teile ergeben zusammen das ganze Licht.</p></div>')
    s3 = (aufgabe(8, "Licht im Diamanten", "sec-brechung",
                  '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Ein Lichtstrahl trifft aus der Luft auf einen Diamanten. Trage die Messwerte in Abb. 6 ein und verbinde sie mit einer glatten Kurve.") + teil("b", "Lies ab: Welcher Brechungswinkel gehört zu α = 45°? Welcher Einfallswinkel gehört zu β = 10°?") + linien(2)
                  + teil("c", "In Glas gehört zu α = 30° der Winkel β = 19,5°. Was bricht stärker, Glas oder Diamant? Begründe.") + linien(2) + teil("d", l8.blatt()) + '</div><div style="flex: 0 0 89mm">' + figur(abb_diamant(skala=0.86), "Abb. 6: Brechung im Diamanten") + "</div></div>" + t8)
          + aufgabe(9, "Gefangenes Licht", "sec-totalreflexion",
                    teil("a", "Der Grenzwinkel ist 49° für Wasser und 42° für Glas. Kommt Licht hinaus in die Luft? Ergänze ja oder nein.") + t9
                    + teil("b", f"Zeichne in Abb. 7 den Weg des Lichts bis zum Ende der Glasfaser weiter. Zwischen Strahl und Wand liegen {FASER}°. Wie groß ist der Winkel zum Lot? Kommt Licht hinaus?") + figur(abb_faser(), "Abb. 7: Lichtleiter, von der Seite", True) + linien(1)
                    + teil("c", "In einer sehr dünnen Faser liegen zwei Reflexionen 0,5 mm auseinander. Wie viele Reflexionen sind es auf 2 m?") + linien(1) + teil("d", l9.blatt()))
          + merke
          + aufgabe(10, "Finde den Fehler", "sec-sehen sec-strahlen sec-schatten sec-lichtgeschwindigkeit sec-grenzflaechen sec-reflexion sec-spiegelbild sec-brechung sec-totalreflexion",
                    spalten(teil("a", "Simone: „Meine Augen schicken Strahlen zum Ball, deshalb sehe ich ihn.“") + linien(1) + teil("b", "Thomas: „Licht besteht aus vielen dünnen Fäden, den Strahlen.“") + linien(1) + teil("c", "Michael: „Figur 40 cm vor der Lampe, Wand 80 cm hinter der Figur: 80 : 40 = 2, also doppelt so hoch.“") + linien(1)
                            + teil("d", "Caroline: „Ich sehe die Sonne so, wie sie in diesem Augenblick ist.“") + linien(1),
                            teil("e", "Petra: „Schwarzer Asphalt schluckt das Licht, dann ist es einfach weg.“") + linien(1) + teil("f", "Johannes: „Das Licht fällt senkrecht auf den Spiegel, der Einfallswinkel ist 90°.“") + linien(1) + teil("g", "Simone: „Der Spiegel vertauscht links und rechts.“") + linien(1) + teil("h", "Thomas: „Im Wasser gehört zu 20° der Winkel 15°. Zu 80° gehören dann 60°.“") + linien(1)
                            + teil("i", "Michael: „Fällt Licht ganz flach aufs Wasser, gibt es Totalreflexion.“") + linien(1)))
          + nachschlagen([("Lernpfad „Wie breitet Licht sich aus?“, Abschnitte 1 bis 4", "– Lampe an und aus, Lichtfleck, Schatten mit zwei Lampen, Licht auf der Reise", None), ("Abschnitte 5 bis 9", "– 100 Teile Licht, Spiegel, Spiegelbild, Messreihe zur Brechung, Lichtleiter", None)], "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    hoehe = lambda g: w(FIGUR * WAND / g, de(FIGUR * WAND / g), "schatten", h=FIGUR, D=WAND, g=g)     # noqa: E731
    t3l = f'<table>{gegeben("Lampe – Figur in cm", FIGUR_BEI)}{zeile("Wand : Figur", [w(WAND / g, de(WAND / g), "vielfach", D=WAND, g=g) + "-mal" for g in FIGUR_BEI])}{zeile("Höhe des Schattens in cm", [hoehe(g) for g in FIGUR_BEI])}</table>'
    t4l = "<table><tr>" + "".join(f"<th>{n}</th>" for n, _ in STRECKEN) + "</tr><tr>" + "".join(f"<td>{tp(s)} : 300.000 = {w(s / C, de(s / C, 2), 'laufzeit', s=s)} s</td>" for _, s in STRECKEN) + "</tr></table>"
    def voll(r, a, g):
        z = [r, a, g]
        rest = 100 - sum(x for x in z if x is not None)
        return [w(rest, str(rest), "rest", **{k: v for k, v in zip(("r", "a", "g"), z) if v is not None}) if x is None else str(x) for x in z]
    t5l = '<table><tr><th>von 100 Teilen Licht</th><th>reflektiert</th><th>absorbiert</th><th>durchgelassen</th></tr>' + "".join(f"<tr><th>{n}</th>" + "".join(f"<td>{x}</td>" for x in voll(r, a, g)) + "</tr>" for n, r, a, g in TEILE) + "</table>"
    def winkelzeile(art, g):
        a = {"einfall": g, "spiegel": 90 - g, "zwischen": g / 2}[art]
        return [f"{g}°" if art == ziel else w(x, de(x) + "°", f"winkel_{ziel}", von=art, g=g) for ziel, x in (("einfall", a), ("spiegel", 90 - a), ("zwischen", 2 * a))]
    t6l = '<table><tr><th></th><th>Einfallswinkel</th><th>zwischen Strahl und Spiegel</th><th>zwischen den beiden Strahlen</th></tr>' + "".join(zeile(n, winkelzeile(art, g)) for n, art, g in WINKEL) + "</table>"
    beta = lambda a: math.degrees(math.asin(math.sin(math.radians(a)) / 2.417))     # noqa: E731
    alpha10 = math.degrees(math.asin(math.sin(math.radians(10)) * 2.417))
    gleich(beta(45), 17, "Ablesen bei 45°", 0.3)
    gleich(alpha10, 25, "Ablesen bei β = 10°", 0.5)
    l_ = (f"<h1>Lösungen – {titel}</h1>"
          + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> siehe rechts: von der Lampe zum Buch und vom Buch ins Auge. <b>b)</b> Das Buch ist keine Lichtquelle. Ohne Lampe kommt kein Licht von ihm ins Auge. <b>c)</b> ' + l1.loesung() + ". <b>d)</b> " + "; ".join(f'{n}: <span data-quelle="{n}">{"ja" if q else "nein"}</span>' for n, q in QUELLEN) + '.</p></div><div style="flex: 0 0 46mm">' + figur(abb_sehen(True, 0.6), "Weg des Lichts") + "</div></div>"
          + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> siehe rechts. <b>b)</b> Der Schirm ist ' + f"{D} : {d} = " + w(D / d, de(D / d), "vielfach", D=D, g=d) + f"-mal so weit entfernt wie die Blende. {de(D / d)} · {o} cm = " + w(o * D / d, de(o * D / d), "fleck", o=o, d=d, D=D) + f" cm. <b>c)</b> {FLECK_BREIT} : {o} = " + w(FLECK_BREIT / o, de(FLECK_BREIT / o), "verhaeltnis", a=FLECK_BREIT, b=o) + f", also {de(FLECK_BREIT / o)} · {d} cm = " + w(FLECK_BREIT / o * d, de(FLECK_BREIT / o * d), "schirm", breit=FLECK_BREIT, o=o, d=d)
          + " cm von der Lampe. <b>d)</b> " + l2.loesung() + '.</p></div><div style="flex: 0 0 62mm">' + figur(abb_fleck(True, 0.66), "Randstrahlen und Lichtfleck") + "</div></div>"
          + f'<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b></p>{t3l}<p><b>b)</b> siehe rechts. <b>c)</b> ' + "; ".join(f'Stelle {nr}: <span data-licht="{nr}">{licht_an(y)}</span>' for nr, y in STELLEN) + '. <b>d)</b> ' + l3.loesung() + '.</p></div><div style="flex: 0 0 58mm">' + figur(abb_schatten(True, 0.64), "orange: obere Lampe, blau: untere Lampe") + "</div></div>"
          + f"<h2>Aufgabe 4</h2><p><b>a)</b></p>{t4l}<p><b>b)</b> Hin und zurück: 2 · {de(STRECKEN[2][1] / C)} s = " + w(2 * STRECKEN[2][1] / C, de(2 * STRECKEN[2][1] / C), "hin_her", s=STRECKEN[2][1]) + " s, fast 7 Minuten. <b>c)</b> Licht ist nach wenigen Millionstel Sekunden da. Schall legt in jeder Sekunde nur 340 m zurück, er braucht für jeden Kilometer etwa 3 s. <b>d)</b> " + l4.loesung() + ".</p>")
    l2_ = (f"<h2>Aufgabe 5</h2><p><b>a)</b></p>{t5l}<p><b>b)</b> Das <span data-warm=\"1\">Solarmodul</span>, es absorbiert am meisten. <b>c)</b> Verändert wird nur die Farbe. Gleich bleiben Papiersorte, Größe, Lampe, Abstand und Zeit. Gemessen wird die Temperatur vorher und nachher, mit einem Thermometer unter jedem Blatt. <b>d)</b> " + l5.loesung() + ".</p>"
           + '<h2>Aufgabe 6</h2><div class="neben"><div><p><b>a)</b> ' + w(EINFALL, str(EINFALL), "einfall_bild", bild="Abb. 4") + "°. Der reflektierte Strahl liegt auf der anderen Seite des Lots, ebenfalls bei 35°. <b>b)</b> " + l6.loesung() + f'. <b>c)</b></p>{t6l}</div><div style="flex: 0 0 50mm">' + figur(abb_spiegel(True, 0.62), "grün: reflektiert") + "</div></div>"
           + '<h2>Aufgabe 7</h2><div class="neben"><div><p><b>a)</b> siehe rechts. Das Bild liegt 2 m hinter dem Spiegel, wie die Kerze davor. Der Weg des Lichts ergibt sich aus der geraden Linie vom Auge zum Spiegelbild. <b>b)</b> 2 · 1,5 m = ' + w(3, "3", "spiegelweg", a=1.5) + " m. Danach steht er 1,1 m davor: 2 · 1,1 m = " + w(2.2, "2,2", "spiegelweg_neu", a=1.5, naeher=0.4) + " m. <b>c)</b> " + l7.loesung() + '.</p></div><div style="flex: 0 0 50mm">' + figur(abb_spiegelbild(True, 0.66), "Spiegelbild und Lichtweg") + "</div></div>"
           + '<h2>Aufgabe 8</h2><div class="neben"><div><p><b>a)</b> siehe rechts. <b>b)</b> Zu α = 45° gehört β ≈ ' + w(17, "17", "beta_diamant", alpha=45) + "°, zu β = 10° gehört α ≈ " + w(25, "25", "alpha_diamant", beta=10) + "°. <b>c)</b> Diamant: Zu 30° gehören dort nur 12°. Der Strahl wird weiter zum Lot hin gebrochen als im Glas. <b>d)</b> " + l8.loesung() + '.</p></div><div style="flex: 0 0 64mm">' + figur(abb_diamant(True, 0.62), "Messwerte und Kurve") + "</div></div>"
           + "<h2>Aufgabe 9</h2><p><b>a)</b> " + "; ".join(f'{s}, {a}°: <span data-hinaus="{s} {a}">{"ja" if a < GRENZ[s] else "nein"}</span>' for s, a in TOTAL) + f". <b>b)</b> 90° − {FASER}° = " + w(90 - FASER, str(90 - FASER), "zum_lot", wand=FASER) + "°. Das ist mehr als 42°, es kommt kein Licht hinaus.</p>" + figur(abb_faser(True, 0.8), "Weg des Lichts in der Faser", True) + "<p><b>c)</b> 2 m = 2000 mm, und 2000 : 0,5 = " + w(2000 / 0.5, de(2000 / 0.5), "reflexionen", m=2, mm=0.5) + " Reflexionen. <b>d)</b> " + l9.loesung() + ".</p>"
           + "<h2>Aufgabe 10</h2><p><b>a)</b> Umgekehrt: Das Auge empfängt Licht, das vom Ball kommt (Abschnitt 1). <b>b)</b> Strahlen sind ein Modell: gedachte Linien, mit denen wir den Weg des Lichts zeichnen (Abschnitt 2). <b>c)</b> Gezählt wird ab der Lampe: 40 + 80 = 120, und 120 : 40 = 3. Der Schatten ist dreimal so hoch (Abschnitt 3). <b>d)</b> Das Licht ist 500 s unterwegs, sie sieht die Sonne von vor über acht Minuten (Abschnitt 4). "
           "<b>e)</b> Es gibt seine Energie an den Asphalt ab, der wird heiß (Abschnitt 5). <b>f)</b> Gemessen wird vom Lot aus: Der Einfallswinkel ist 0° (Abschnitt 6). <b>g)</b> Vertauscht sind vorn und hinten (Abschnitt 7). <b>h)</b> Der Zusammenhang ist nicht proportional. Gemessen sind 47,5° (Abschnitt 8). <b>i)</b> Nur auf dem Weg hinaus in die Luft. Aus der Luft geht immer ein Teil hinein (Abschnitt 9).</p>")
    return {"seite": "lichtausbreitung", "titel": titel, "seiten": [s1, s2, s3], "loesung": [l_, l2_]}


# ════════════════ Blatt 2: Bildentstehung durch Linsen ════════════════

LOCH = (6, 12, 6)                                 # Abb. 1 in Kästchen: Gegenstandsgröße, Abstand bis zum Loch, Tiefe der Kamera
TURM = (40, 100, 20)                              # Höhe in m, Entfernung in m, Tiefe der Kamera in cm
BUENDEL = (6, 12, (4, 8, 12, 18))                 # Breite und Brennweite in cm, Abstände des Schirms in cm
BILD = (4, 12, 4)                                 # f, g, G in cm, 1 Kästchen = 1 cm
BEAMER = (3, 9, 180)                              # Bildhöhe auf dem Chip in cm, Gegenstandsweite in cm, Bildweite in cm
AUGENTEILE = (("Hornhaut", 1), ("Augenlinse", 2), ("Netzhaut", 3), ("Sehnerv", 4))
DPT = (("Sammellinse", 0.5, None), ("Sammellinse", 0.4, None), ("Zerstreuungslinse", None, -4))
LUPEN = (12.5, 5, 2)


def abb_loch(loesung=False, skala=1.0):
    k, x0, y0, n, m = 5, 3, 2, 21, 8
    G, g, b = LOCH
    X, Y = (lambda c: x0 + c * k), (lambda c: y0 + m * k / 2 - c * k)
    B = G * b / g
    gleich(B, 3, "Bild der Lochkamera")
    t = raster(x0, y0, n, m, k)
    t += [linie(X(1), Y(-G / 2), X(1), Y(G / 2), SCHWARZ, 1, data_gegenstand="1"), vieleck([(X(1) - 1.6, Y(G / 2) + 2), (X(1), Y(G / 2) - 0.6), (X(1) + 1.6, Y(G / 2) + 2)], SCHWARZ, SCHWARZ, 0.1)]
    t += [linie(X(1 + g), Y(3.5), X(1 + g), Y(0) - 0.5, SCHWARZ, 0.6), linie(X(1 + g), Y(0) + 0.5, X(1 + g), Y(-3.5), SCHWARZ, 0.6), linie(X(1 + g), Y(3.5), X(1 + g + b), Y(3.5), SCHWARZ, 0.6), linie(X(1 + g), Y(-3.5), X(1 + g + b), Y(-3.5), SCHWARZ, 0.6), linie(X(1 + g + b), Y(3.5), X(1 + g + b), Y(-3.5), BLAU, 0.6, data_schirm="1")]
    if loesung:
        t += [strahl([(X(1), Y(v * G / 2)), (X(1 + g + b), Y(-v * B / 2))], farbe, 0.4, data_kurve=name) for v, farbe, name in ((1, ORANGE, "spitze"), (-1, VIOLETT, "fuss"))]
        t.append(linie(X(1 + g + b) + 1, Y(B / 2), X(1 + g + b) + 1, Y(-B / 2), GRUEN, 1, data_bild="1"))
    t += [text(X(1 + g), y0 + m * k + 3.4, "Loch", 2.5, GRAU), text(X(1 + g + b), y0 + m * k + 3.4, "Mattscheibe", 2.5, GRAU), text(X(1), y0 + m * k + 3.4, "Gegenstand", 2.5, GRAU, "start")]
    return svg(x0 + n * k + 2, y0 + m * k + 5, t, skala, data_abb="loch", data_kasten=k)


def abb_buendel(loesung=False, skala=1.0):
    """Paralleles Bündel auf eine Sammellinse: 1 Kästchen = 2 cm, 6 cm breit, f = 12 cm."""
    k, x0, y0, n, m, xl = 5, 3, 2, 17, 6, 5
    breit, f_, ab = BUENDEL
    X, Y = (lambda c: x0 + xl * k + c / 2 * k), (lambda c: y0 + m * k / 2 - c / 2 * k)
    t = raster(x0, y0, n, m, k) + [linie(x0, Y(0), x0 + n * k, Y(0), SCHWARZ, 0.25), linse(X(0), Y(0), 14, 1.6)]
    weit = ab[-1]
    for v in (-1, 0, 1):
        h = v * breit / 2
        t.append(strahl([(x0, Y(h)), (X(0), Y(h))], ORANGE, 0.45, data_kurve=f"ein{v}"))
        if loesung:
            t.append(strahl([(X(0), Y(h)), (X(f_), Y(0)), (X(weit), Y(-h * (weit - f_) / f_))], ORANGE, 0.45, data_kurve=f"aus{v}"))
    t += [punkt(X(f_), Y(0), ROT, 0.9, brennpunkt=1), text(X(f_), Y(0) - 2, "F", 3, ROT, fett=True)]
    return svg(x0 + n * k + 2, y0 + m * k + 2, t, skala, data_abb="buendel", data_kasten=k)


def abb_linse(loesung=False, skala=1.0):
    """Konstruktion: f = 4 cm, g = 12 cm, G = 4 cm, 1 Kästchen = 1 cm."""
    k, x0, y0, n, m, xl = 5, 3, 2, 22, 10, 13
    f_, g, G = BILD
    b = f_ * g / (g - f_)
    B = G * b / g
    gleich(b, 6, "Bildweite")
    gleich(B, 2, "Bildgröße")
    X, Y = (lambda c: x0 + (xl + c) * k), (lambda c: y0 + 5 * k - c * k)
    t = raster(x0, y0, n, m, k) + [linie(x0, Y(0), x0 + n * k, Y(0), SCHWARZ, 0.3, data_achse="1"), linse(X(0), Y(0), 23, 1.7)]
    if loesung:
        for name, h, farbe in (("parallel", G, ORANGE), ("mitte", 0, BLAU), ("brennpunkt", -B, VIOLETT)):
            t.append(strahl([(X(-g), Y(G)), (X(0), Y(h)), (X(b), Y(-B))], farbe, 0.4, data_kurve=name))
        t.append(pfeil(X(b), Y(0), X(b), Y(-B), GRUEN, 0.9, 2.2, data_bild="1"))
    t += [pfeil(X(-g), Y(0), X(-g), Y(G), SCHWARZ, 0.9, 2.4, data_gegenstand="1")]
    for v in (-1, 1):
        t += [punkt(X(v * f_), Y(0), ROT, 0.9, brennpunkt=v), text(X(v * f_), Y(0) + 4.2, "F", 3, ROT, fett=True)]
    return svg(x0 + n * k + 2, y0 + m * k + 2, t, skala, data_abb="linse", data_kasten=k)


def abb_auge(loesung=False, skala=1.0):
    """Schnitt durch das Auge; die Nummern stehen außen, eine Linie führt zum Teil."""
    mx, my, r = 34, 24, 17
    t = [kreis(mx, my, r, "#ffffff", SCHWARZ, 0.4).replace("<circle", '<circle data-augapfel="1"')]
    t.append(f'<path d="M {f(mx - r + 1.5)} {f(my - 7)} Q {f(mx - r - 5)} {f(my)} {f(mx - r + 1.5)} {f(my + 7)}" fill="#eef4ff" stroke="{BLAU}" stroke-width="0.6" data-augenteil="1"/>')
    t.append(f'<path d="M {f(mx - 12.5)} {f(my - 6)} Q {f(mx - 8.5)} {f(my)} {f(mx - 12.5)} {f(my + 6)} Q {f(mx - 16)} {f(my)} {f(mx - 12.5)} {f(my - 6)} Z" fill="{HB}" stroke="{VIOLETT}" stroke-width="0.4" data-augenteil="2"/>')
    ecke = lambda w_, rr: (mx + rr * math.cos(math.radians(w_)), my + rr * math.sin(math.radians(w_)))     # noqa: E731
    a, b = ecke(-65, r - 1), ecke(65, r - 1)
    t.append(f'<path d="M {f(a[0])} {f(a[1])} A {f(r - 1)} {f(r - 1)} 0 0 1 {f(b[0])} {f(b[1])}" fill="none" stroke="{ROT}" stroke-width="1" data-augenteil="3"/>')
    t.append(vieleck([ecke(14, r), ecke(26, r), (mx + r + 9, my + 12), (mx + r + 9, my + 8)], SCHWARZ, "#f6dfa0", 0.3, data_augenteil=4))
    for nr, (zx, zy), (x, y), anker in ((1, (mx - r - 0.9, my - 2), (8, 8), "middle"), (2, (mx - 12.4, my + 3), (10, 44), "middle"), (3, ecke(-40, r - 1), (60, 8), "middle"), (4, (mx + r + 6, my + 9.8), (64, 42), "middle")):
        t += [linie(zx, zy, x, y, GRAU, 0.2, data_zeiger=nr), kreis(x, y, 2.6, "#ffffff", SCHWARZ, 0.3), text(x, y + 1, str(nr), 2.8, SCHWARZ, fett=True, data_nummer=nr)]
    return svg(72, 48, t, skala, data_abb="auge")


def blatt2():
    titel = "Bildentstehung durch Linsen"
    begriffe = ["Kopf", "Lichtfleck", "Brennpunkt", "Brennweite", "Mittelpunktstrahl", "Parallelstrahl", "Netzhaut", "dicker", "Zerstreuungslinse", "Sammellinse", "Dioptrien", "25 cm"]
    l1 = Lueckentext(["Jeder Punkt des Gegenstands macht auf der Mattscheibe einen kleinen ", (20, "Lichtfleck"), ". Das Bild steht auf dem ", (12, "Kopf"), "."], begriffe)
    l2 = Lueckentext(["Paralleles Licht trifft sich im ", (20, "Brennpunkt"), ". Je stärker die Linse gewölbt ist, desto kürzer ist ihre ", (20, "Brennweite"), "."], begriffe)
    l3 = Lueckentext(["Der ", (26, "Parallelstrahl"), " läuft hinter der Linse durch F. Der ", (30, "Mittelpunktstrahl"), " geht geradeaus weiter."], begriffe)
    l4 = Lueckentext(["Das scharfe Bild liegt auf der ", (18, "Netzhaut"), ". Zum Sehen in der Nähe wird die Augenlinse ", (14, "dicker"), "."], begriffe)
    l5 = Lueckentext(["Bei Kurzsichtigkeit hilft eine ", (30, "Zerstreuungslinse"), ", bei Weitsichtigkeit eine ", (24, "Sammellinse"), ". Die Stärke steht in ", (20, "Dioptrien"), "."], begriffe)
    l6 = Lueckentext(["Die Vergrößerung einer Lupe ist ", (14, "25 cm"), " geteilt durch ihre Brennweite."], begriffe)
    alle = [l1, l2, l3, l4, l5, l6]
    breit, f_, ab = BUENDEL
    t1 = '<table data-tabelle="lochkamera"><tr><th>Was wird verändert?</th><th>größer oder kleiner?</th><th>heller oder dunkler?</th><th>schärfer oder unschärfer?</th></tr><tr><td>Loch größer</td><td class="mitte">gleich groß</td><td class="leer"></td><td class="leer"></td></tr><tr><td>Mattscheibe weiter weg vom Loch</td><td class="leer"></td><td class="leer"></td><td class="mitte">etwas unschärfer</td></tr></table>'
    t2 = f'<table data-tabelle="buendel">{gegeben("Abstand Linse – Schirm in cm", ab)}{leerzeile("Breite des Lichtflecks in cm", len(ab))}</table>'
    t4 = '<table data-tabelle="auge"><tr><th></th><th>Augenlinse: flach oder dick?</th><th>Brennweite: lang oder kurz?</th></tr><tr><td>Ein Buch lesen</td><td class="leer"></td><td class="leer"></td></tr><tr><td>Die Berge anschauen</td><td class="leer"></td><td class="leer"></td></tr></table>'
    t5 = '<table data-tabelle="dioptrien"><tr><th>Brillenglas</th><th>Brennweite</th><th>Stärke</th></tr>' + "".join(f'<tr><td>{n}</td>' + (f'<td class="mitte">{de(x * 100)} cm</td><td class="leer"></td>' if d is None else f'<td class="leer"></td><td class="mitte">{de(d)} dpt</td>'.replace("-", "−")) + "</tr>" for n, x, d in DPT) + "</table>"
    t6 = f'<table data-tabelle="lupe">{gegeben("Brennweite in cm", [de(x, 1) for x in LUPEN])}{leerzeile("Vergrößerung", len(LUPEN))}</table>'
    G, g, b = TURM
    cB, cg, cb = BEAMER
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, alle)
          + aufgabe(1, "Die Lochkamera", "sec-lochkamera",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Zeichne in Abb. 1 je einen Strahl von der Spitze und vom Fuß des Pfeils durch das Loch. Zeichne das Bild ein. Wie viele Kästchen ist es hoch?") + linien(1)
                    + teil("b", f"Ein Kirchturm ist {G} m hoch und {g} m entfernt. Die Kamera ist {b} cm tief. Wie hoch ist sein Bild?") + linien(2) + teil("c", l1.blatt()) + '</div><div style="flex: 0 0 89mm">' + figur(abb_loch(skala=0.78), "Abb. 1: Lochkamera von der Seite") + "</div></div>" + teil("d", "Ergänze, wie sich das Bild verändert.") + t1)
          + aufgabe(2, "Ein Bündel läuft durch die Linse", "sec-sammellinse",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", f"Ein {breit} cm breites Bündel aus parallelem Licht trifft auf eine Sammellinse mit {f_} cm Brennweite. Zeichne es in Abb. 2 bis zum Rand weiter. Hinter der Linse wird es auf je 1 cm Weg gleich viel schmaler. Wie viel?") + linien(2) + '</div><div style="flex: 0 0 86mm">' + figur(abb_buendel(skala=0.94), "Abb. 2: von der Seite, 1 Kästchen = 2 cm") + "</div></div>" + teil("b", "Ergänze. Hinter dem Brennpunkt wird das Bündel wieder breiter.") + t2 + teil("c", l2.blatt()))
          + aufgabe(3, "Ein Bild konstruieren", "sec-bilder",
                    '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Zeichne in Abb. 3 von der Pfeilspitze aus den Parallelstrahl, den Mittelpunktstrahl und den Brennpunktstrahl. Zeichne das Bild ein.")
                    + teil("b", "Lies die Bildweite und die Bildgröße ab.") + linien(1) + teil("c", "Prüfe: Ist Bildgröße : Gegenstandsgröße genauso groß wie Bildweite : Gegenstandsweite?") + linien(2) + '</div><div style="flex: 0 0 102mm">' + figur(abb_linse(skala=0.87), "Abb. 3: 1 Kästchen = 1 cm") + "</div></div>"
                    + teil("d", f"In einem Beamer ist das Bild auf dem Chip {cB} cm hoch und {cg} cm vor der Linse. Die Wand ist {de(cb / 100, 1)} m hinter der Linse. Wie hoch ist das Bild an der Wand?") + linien(1) + teil("e", l3.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Bildgröße : Gegenstandsgröße = Bildweite : Gegenstandsweite. Stärke in Dioptrien = 1 : Brennweite in Metern. Vergrößerung der Lupe = 25 cm : Brennweite.</p></div>')
    s2 = (aufgabe(4, "Das Auge", "sec-auge",
                  '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Beschrifte Abb. 4: " + auswahl([n for n, _ in AUGENTEILE]) + ".") + "<p>1: ________________ &nbsp; 2: ________________</p><p>3: ________________ &nbsp; 4: ________________</p>"
                  + teil("b", "Wohin schaut das Auge, in die Nähe oder in die Ferne?") + t4 + teil("c", l4.blatt()) + '</div><div style="flex: 0 0 66mm">' + figur(abb_auge(skala=0.9), "Abb. 4: Schnitt durch das Auge") + "</div></div>")
          + aufgabe(5, "Welche Brille hilft?", "sec-brille",
                    spalten(teil("a", "Petra liest ohne Mühe, aber die Schrift an der Tafel ist verschwommen. Welcher Sehfehler ist das? Wo trifft sich das Licht in ihrem Auge?") + linien(2), teil("b", "Ergänze. Zerstreuungslinsen bekommen ein Minus.") + t5) + teil("c", l5.blatt()))
          + aufgabe(6, "Mit der Lupe", "sec-lupe",
                    spalten(teil("a", "Wie stark vergrößern diese Lupen?") + t6 + teil("b", "Auf einer Lupe steht „4×“. Welche Brennweite hat sie?") + linien(1), teil("c", "Simone liest eine winzige Schrift und geht ganz nah heran. Warum wird sie ohne Lupe trotzdem nicht lesbar?") + linien(3)) + teil("d", l6.blatt()))
          + merke
          + aufgabe(7, "Finde den Fehler", "sec-lochkamera sec-sammellinse sec-bilder sec-auge sec-brille sec-lupe",
                    spalten(teil("a", "Thomas: „Ich mache das Loch größer, dann wird das Bild schärfer.“") + linien(1) + teil("b", "Caroline: „Im Brennpunkt hört das Licht auf.“") + linien(1) + teil("c", "Michael: „Ich klebe die halbe Linse zu, dann fehlt das halbe Bild.“") + linien(1),
                            teil("d", "Petra: „Auf der Netzhaut steht alles auf dem Kopf, also müsste ich die Welt verkehrt herum sehen.“") + linien(1) + teil("e", "Johannes: „Ich bin kurzsichtig, in der Nähe sehe ich schlecht.“") + linien(1) + teil("f", "Simone: „Unter der Lupe wird der Käfer größer.“") + linien(1)))
          + aufgabe(8, "Fernrohr und Mikroskop", "sec-fernrohr",
                    teil("a", "Das Objektiv eines Fernrohrs hat 1000 mm Brennweite, das Okular 25 mm. Wie stark vergrößert es?") + linien(1) + teil("b", "Ein Mikroskop vergrößert insgesamt 200-fach, auf dem Okular steht 10×. Was steht auf dem Objektiv?") + linien(1), optional=True)
          + nachschlagen([("Lernpfad „Bildentstehung durch Linsen“, Abschnitte 1 bis 3", "– Lochkamera, Brennpunkt, Bilder konstruieren", None), ("Abschnitte 4 bis 7", "– Auge, Brille, Lupe; optional Fernrohr und Mikroskop", None)], "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    je = breit / f_
    flecken = [w(abs(f_ - a) * je, de(abs(f_ - a) * je, 1), "buendel", d=breit, f=f_, a=a) for a in ab]
    t5l = "<table><tr>" + "".join(f"<th>{n}, {de(x * 100) + ' cm' if x else '−4 dpt'}</th>" for n, x, _ in DPT) + "</tr><tr>" + "".join(
        f"<td>1 : {de(x, 1)} = {w(1 / x, de(1 / x, 1), 'dioptrien', cm=x * 100)} dpt</td>" if x else f"<td>1 : {abs(d)} = {de(1 / abs(d))}, also {w(100 / abs(d), de(100 / abs(d)), 'brennweite', dpt=abs(d))} cm</td>" for _, x, d in DPT) + "</tr></table>"
    lf, lg, lG = BILD
    lb = lf * lg / (lg - lf)
    l_ = (f"<h1>Lösungen – {titel}</h1>"
          + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> siehe rechts: ' + w(LOCH[0] * LOCH[2] / LOCH[1], de(LOCH[0] * LOCH[2] / LOCH[1]), "lochbild", bild="Abb. 1") + f" Kästchen, es steht auf dem Kopf. <b>b)</b> {G} : {g} = " + w(G / g, de(G / g), "verhaeltnis", a=G, b=g) + f", also {de(G / g)} · {b} cm = " + w(G / g * b, de(G / g * b), "lochhoehe", G=G, g=g, b=b)
          + " cm. <b>c)</b> " + l1.loesung() + '. <b>d)</b> Loch größer: <span data-loch="hell">heller</span>, <span data-loch="scharf">unschärfer</span>. Mattscheibe weiter weg: <span data-loch="gross">größer</span>, <span data-loch="weit">dunkler</span>.</p></div><div style="flex: 0 0 62mm">' + figur(abb_loch(True, 0.55), "Strahlen von Spitze und Fuß") + "</div></div>"
          + f'<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> siehe rechts. {breit} cm : {f_} = ' + w(je, de(je), "je_cm", d=breit, f=f_) + " cm. <b>b)</b> Abstand vom Brennpunkt mal 0,5: " + "; ".join(f"{a} cm: {x} cm" for a, x in zip(ab, flecken)) + ". <b>c)</b> " + l2.loesung() + '.</p></div><div style="flex: 0 0 62mm">' + figur(abb_buendel(True, 0.66), "Bündel bis 18 cm hinter der Linse") + "</div></div>"
          + '<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b> siehe rechts. <b>b)</b> Bildweite ' + w(lb, de(lb), "bildweite", bild="Abb. 3") + " cm, Bildgröße " + w(lG * lb / lg, de(lG * lb / lg), "bildgroesse", bild="Abb. 3") + " cm. <b>c)</b> 2 : 4 = 0,5 und 6 : 12 = 0,5. Beides ist gleich. "
          + f"<b>d)</b> {de(cb / 100, 1)} m = {cb} cm, {cb} : {cg} = " + w(cb / cg, de(cb / cg), "beamer_mal", m=cb / 100, g=cg) + f". Das Bild ist 20-mal so hoch: 20 · {cB} cm = " + w(cb / cg * cB, de(cb / cg * cB), "beamer", G=cB, g=cg, m=cb / 100) + " cm. <b>e)</b> " + l3.loesung() + '.</p></div><div style="flex: 0 0 72mm">' + figur(abb_linse(True, 0.6), "drei Strahlen, ein Bildpunkt") + "</div></div>"
          + "<h2>Aufgabe 4</h2><p><b>a)</b> " + ", ".join(f'{nr}: <span data-teil="{nr}">{n}</span>' for n, nr in AUGENTEILE) + '. <b>b)</b> Buch: <span data-auge="buch">dick, kurz</span>. Berge: <span data-auge="berge">flach, lang</span>. <b>c)</b> ' + l4.loesung() + ".</p>"
          + "<h2>Aufgabe 5</h2><p><b>a)</b> Petra ist <span data-fehler=\"1\">kurzsichtig</span>. Ihr Augapfel ist zu lang, das Licht trifft sich <span data-treff=\"1\">vor</span> der Netzhaut. <b>b)</b></p>" + t5l + "<p><b>c)</b> " + l5.loesung() + ".</p>"
          + "<h2>Aufgabe 6</h2><p><b>a)</b> " + "; ".join(f"25 : {de(x, 1)} = {w(25 / x, de(25 / x, 1), 'lupe', f=x)}-fach" for x in LUPEN) + ". <b>b)</b> 25 : 4 = " + w(25 / 4, de(25 / 4), "lupe_f", v=4) + ", also 6,25 cm. <b>c)</b> Näher als etwa 10 cm kann das Auge nicht scharf stellen. Das Bild auf der Netzhaut wird größer, aber unscharf. <b>d)</b> " + l6.loesung() + ".</p>"
          + "<h2>Aufgabe 7</h2><p><b>a)</b> Ein größeres Loch macht größere Lichtflecke: Das Bild wird heller, aber unschärfer (Abschnitt 1). <b>b)</b> Es läuft geradeaus weiter, hinter dem Brennpunkt wieder auseinander (Abschnitt 2). <b>c)</b> Von jedem Punkt geht Licht durch alle Teile der Linse. Das Bild bleibt ganz, es wird nur dunkler (Abschnitt 3). "
          "<b>d)</b> Das Gehirn hat gelernt, welche Stelle der Netzhaut zu „oben“ gehört (Abschnitt 4). <b>e)</b> Kurzsichtige sehen in der Nähe gut und in der Ferne schlecht (Abschnitt 5). <b>f)</b> Der Käfer bleibt gleich groß. Größer wird sein Bild auf der Netzhaut (Abschnitt 6).</p>"
          + f"<h2>Aufgabe 8 {opt}</h2><p><b>a)</b> 1000 : 25 = " + w(40, "40", "fernrohr", ob=1000, ok=25) + ", also 40-fach. <b>b)</b> 200 : 10 = " + w(20, "20", "objektiv", gesamt=200, ok=10) + ", also 20×.</p>")
    return {"seite": "linsen", "titel": titel, "seiten": [s1, s2], "loesung": [l_]}


# ════════════════ Blatt 3: Farben des Lichts ════════════════

FARBNAMEN = ("Rot", "Orange", "Gelb", "Grün", "Blau", "Violett")
SPEKTRUM = (0.9, 30, 150)                         # Breite in cm beim ersten Abstand, beide Abstände in cm
# von je 10 Teilen Rot, Grün und Blau reflektiert
DINGE = (("Zitrone", (9, 8, 2)), ("Gurke", (1, 6, 1)), ("Kreide", (9, 9, 9)))
GRUND = {(0,): "rot", (1,): "grün", (2,): "blau", (0, 1): "gelb", (0, 2): "magenta", (1, 2): "cyan", (0, 1, 2): "weiß"}
FILTER = {"Gelb": (1, 1, 0), "Magenta": (1, 0, 1), "Cyan": (0, 1, 1), "Rot": (1, 0, 0), "Grün": (0, 1, 0), "Blau": (0, 0, 1)}
PAARE = (("Gelb", "Cyan"), ("Gelb", "Magenta"), ("Rot", "Grün"))
FOLIEN = (60, 50)                                 # Prozent
PIXEL = (("ein", "ein", "aus"), ("aus", "ein", "ein"), ("ein", "aus", "ein"), ("ein", "ein", "ein"), ("aus", "aus", "aus"))
LICHT = (("rotes Licht", (5, 1, 0)), ("grünes Licht", (5, 7, 0)), ("blaues Licht", (1, 1, 9)), ("reines Gelb", (10, 8, 0)))
REST = 0.8                                        # Anteil Blau, der nach einer Luftschicht übrig ist


def sieht(r, licht=(1, 1, 1)):
    """Farbname: was zurückkommt, bis 2 von 10 „fast schwarz“, sonst alle Farben mit mindestens 60 % der stärksten."""
    t = [a * b for a, b in zip(r, licht)]
    m = max(t)
    return "fast schwarz" if m <= 2 else GRUND[tuple(i for i, x in enumerate(t) if x >= 0.6 * m)]


def hinter(a, b):
    rest = tuple(i for i in range(3) if FILTER[a][i] and FILTER[b][i])
    return GRUND[rest].capitalize() if rest else "kein Licht"


def abb_prisma(loesung=False, skala=1.0):
    """Prisma mit sechs Strahlen; der Fächer ist etwa zehnmal so breit gezeichnet wie in Wirklichkeit."""
    farbe = ("#d6241b", "#e67e00", "#c9a800", "#1f9d3f", "#2563eb", "#7c2bc8")
    t = [vieleck([(38, 34), (52, 8), (66, 34)], BLAU, HB, 0.4, data_prisma="1"), strahl([(4, 32), (45, 21)], SCHWARZ, 0.9, data_kurve="weiss"), text(12, 24, "weißes Licht", 2.7, SCHWARZ)]
    for i, name in enumerate(FARBNAMEN):
        ziel = (112, 17 + 5.6 * i)
        t.append(zug([(45, 21), (59, 21), ziel], farbe[i] if loesung else GRAU, 0.5, data_kurve=f"s{i + 1}"))
        t += [linie(ziel[0] + 2, ziel[1] + 1, 146, ziel[1] + 1, SCHWARZ, 0.2)] if not loesung else [text(ziel[0] + 3, ziel[1] + 1, name, 2.8, farbe[i], "start", True, data_farbe=i + 1)]
    t.append(text(52, 39, "Prisma", 2.7, BLAU))
    return svg(150, 50, t, skala, data_abb="prisma")


def abb_kreise(loesung=False, skala=1.0):
    """Drei Scheinwerfer auf einer dunklen Wand, die sich überlappen; auf dem Arbeitsblatt stehen dort Nummern."""
    r, M = 15, ((32, 18), (23, 33), (41, 33))
    t = []
    for (x, y), n in zip(M, ("Rot", "Grün", "Blau")):
        t.append(kreis(x, y, r, "none", SCHWARZ, 0.4).replace("<circle", f'<circle data-scheinwerfer="{n}"'))
    t += [text(32, 9.5, "Rot", 3, SCHWARZ, fett=True), text(14, 39, "Grün", 3, SCHWARZ, fett=True), text(50, 39, "Blau", 3, SCHWARZ, fett=True)]
    for nr, (x, y) in ((1, (23.5, 24)), (2, (40.5, 24)), (3, (32, 39)), (4, (32, 28))):
        t.append(text(x, y + 1, str(nr), 3.2, ROT, fett=True, data_flaeche=nr))
    return svg(64, 50, t, skala, data_abb="kreise")


def blatt3():
    titel = "Farben des Lichts"
    begriffe = ["Gemisch", "Spektrum", "reflektiert", "absorbiert", "Cyan", "subtraktive", "additive", "heller", "Zapfen", "Signale"]
    l1 = Lueckentext(["Weißes Licht ist ein ", (18, "Gemisch"), " aus vielen Farben. Das bunte Band hinter dem Prisma heißt ", (18, "Spektrum"), "."], begriffe)
    l2 = Lueckentext(["Man sieht die Farben, die ein Gegenstand ", (20, "reflektiert"), ". Die übrigen werden ", (20, "absorbiert"), "."], begriffe)
    l3 = Lueckentext(["Ein Filter in ", (12, "Cyan"), " nimmt Rot weg. Mischen durch Wegnehmen heißt ", (22, "subtraktive"), " Farbmischung."], begriffe)
    l4 = Lueckentext(["Mit jedem Scheinwerfer wird es ", (14, "heller"), ". Mischen durch Dazugeben heißt ", (18, "additive"), " Farbmischung."], begriffe)
    l5 = Lueckentext(["Das Auge hat drei Arten von ", (16, "Zapfen"), ". Gleiche ", (16, "Signale"), " bedeuten gleiche Farbe."], begriffe)
    alle = [l1, l2, l3, l4, l5]
    b0, d0, d1 = SPEKTRUM
    p1, p2 = FOLIEN
    tripel = lambda s: "".join(f'<td class="mitte">{x}</td>' for x in s)     # noqa: E731
    t2 = '<table data-tabelle="dinge"><tr><th>von je 10 Teilen reflektiert</th><th>Rot</th><th>Grün</th><th>Blau</th><th>in weißem Licht</th><th>in rotem Licht</th><th>in grünem Licht</th></tr>' + "".join(f"<tr><td>{n}</td>{tripel(r)}" + '<td class="leer"></td>' * 3 + "</tr>" for n, r in DINGE) + "</table>"
    t3 = '<table data-tabelle="filter"><tr><th>zwei Filter hintereinander</th>' + "".join(f'<td class="mitte">{a} und {b}</td>' for a, b in PAARE) + "</tr>" + leerzeile("Welches Licht kommt durch?", len(PAARE)) + "</table>"
    t4 = '<table data-tabelle="pixel">' + "".join(gegeben(n, [p[i] for p in PIXEL]) for i, n in enumerate(("Rot", "Grün", "Blau"))) + leerzeile("Farbe des Punkts", len(PIXEL)) + "</table>"
    t5 = '<table data-tabelle="zapfen"><tr><th>Signal der …</th><th>Rotzapfen</th><th>Grünzapfen</th><th>Blauzapfen</th></tr>' + "".join(f"<tr><td>{n}</td>{tripel(s)}</tr>" for n, s in LICHT) + '<tr><td>rotes und grünes Licht zusammen</td>' + '<td class="leer"></td>' * 3 + '</tr><tr><td>grünes und blaues Licht zusammen</td>' + '<td class="leer"></td>' * 3 + "</tr></table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, alle)
          + aufgabe(1, "Hinter dem Prisma", "sec-spektrum",
                    teil("a", "Schreibe die Farben an die richtigen Strahlen: " + auswahl(list(FARBNAMEN)) + ". Male die Strahlen farbig nach.") + figur(abb_prisma(skala=1.15), "Abb. 1: Licht im Prisma (der Fächer ist übertrieben breit gezeichnet)", True)
                    + spalten(teil("b", f"In {d0} cm Abstand ist das bunte Band {de(b0, 1)} cm breit. Wie breit ist es in {de(d1 / 100, 1)} m Abstand?") + linien(3), teil("c", "Wie kann man zeigen, dass das Prisma das Licht nicht färbt?") + linien(3)) + teil("d", l1.blatt()))
          + aufgabe(2, "Gleiche Dinge, anderes Licht", "sec-koerperfarben",
                    teil("a", "Welche Farbe siehst du? Ergänze die Tabelle. Kommen höchstens 2 Teile zurück, sieht es fast schwarz aus.") + t2 + spalten(teil("b", "Wie viele von je 10 Teilen Blau absorbiert die Zitrone?") + linien(1), teil("c", "Welcher der drei Gegenstände wird in der Sonne am wenigsten warm? Begründe.") + linien(2)) + teil("d", l2.blatt()))
          + aufgabe(3, "Bunte Folien", "sec-filter",
                    teil("a", "Weißes Licht geht durch zwei Filter. Ergänze.") + t3 + teil("b", f"Eine rote Folie lässt {p1} % des roten Lichts durch, eine zweite {p2} %. Wie viele von 100 Teilen Rot kommen durch beide? Wie viele werden absorbiert?") + linien(3) + teil("c", l3.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Licht dazugeben macht heller, am Ende entsteht Weiß. Licht wegnehmen macht dunkler, am Ende bleibt Schwarz. Zurückwerfen kann ein Gegenstand nur, was im Licht enthalten ist.</p></div>')
    s2 = (aufgabe(4, "Auf der Bühne und im Display", "sec-mischung",
                  '<div class="neben"><div style="flex: 1 1 0">' + teil("a", "Drei Scheinwerfer leuchten auf eine weiße Wand (Abb. 2). Welche Farben sieht man an den Stellen 1 bis 4?") + linien(2) + teil("b", "Ein Bildpunkt im Display hat drei Leuchtpunkte. Ergänze seine Farbe.") + t4 + '</div><div style="flex: 0 0 62mm">' + figur(abb_kreise(skala=0.95), "Abb. 2: drei Scheinwerfer") + "</div></div>"
                  + teil("c", l4.blatt()))
          + aufgabe(5, "Signale der Zapfen", "sec-zapfen",
                    teil("a", "Die Zahlen sind Modellwerte. Ergänze die beiden unteren Zeilen.") + t5 + teil("b", "Welches Licht sieht genauso aus wie reines Gelb? Begründe mit den Signalen.") + linien(2)
                    + teil("c", "Johannes fehlen die Grünzapfen. Welche beiden Lichter aus den ersten vier Zeilen kann er nicht unterscheiden?") + linien(2) + teil("d", l5.blatt()))
          + merke
          + aufgabe(6, "Finde den Fehler", "sec-spektrum sec-koerperfarben sec-filter sec-mischung sec-zapfen",
                    spalten(teil("a", "Simone: „Das Prisma färbt das weiße Licht bunt.“") + linien(1) + teil("b", "Thomas: „Eine Tomate ist immer rot, auch unter einer grünen Lampe.“") + linien(1) + teil("c", "Michael: „Der rote Filter macht das Licht rot.“") + linien(1),
                            teil("d", "Caroline: „Gelb und Blau gibt Grün, also werden auch gelbes und blaues Scheinwerferlicht zusammen grün.“") + linien(1) + teil("e", "Petra: „Zwei Lichter sehen gleich aus, also stecken dieselben Farben darin.“") + linien(1)))
          + aufgabe(7, "Blauer Himmel, rote Abendsonne", "sec-himmel",
                    teil("a", "Von 100 Teilen Blau kommen durch eine Luftschicht 80, durch die nächste wieder 80 von 100 und so weiter. Wie viele sind nach drei Schichten übrig?") + linien(1) + teil("b", "Warum ist die Sonne am Abend rot und mittags fast weiß?") + linien(2), optional=True)
          + nachschlagen([("Lernpfad „Farben des Lichts“, Abschnitte 1 bis 3", "– Prisma, Farben von Gegenständen, Farbfilter", None), ("Abschnitte 4 bis 6", "– Scheinwerfer und Bildschirm, Zapfen; optional Himmelsfarben", None)], "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    licht = {"weiss": (1, 1, 1), "rot": (1, 0, 0), "gruen": (0, 1, 0)}
    t2l = '<table><tr><th></th><th>in weißem Licht</th><th>in rotem Licht</th><th>in grünem Licht</th></tr>' + "".join(zeile(n, [f'<span data-ding="{n} {k}">{sieht(r, v)}</span>' for k, v in licht.items()]) for n, r in DINGE) + "</table>"
    name = lambda p: GRUND.get(tuple(i for i, x in enumerate(p) if x == "ein"), "schwarz").capitalize()     # noqa: E731
    signale = dict(LICHT)
    summe = lambda a, b, was: ", ".join(w(x + y, str(x + y), "signal", x=x, y=y, zapfen=z) for x, y, z in zip(signale[a], signale[b], ("rot", "grün", "blau")))     # noqa: E731
    assert tuple(x + y for x, y in zip(signale["rotes Licht"], signale["grünes Licht"])) == signale["reines Gelb"]
    rest3 = 100 * REST ** 3
    l_ = (f"<h1>Lösungen – {titel}</h1>"
          + "<h2>Aufgabe 1</h2><p><b>a)</b> Von oben nach unten: " + ", ".join(f'<span data-farbreihe="{i + 1}">{n}</span>' for i, n in enumerate(FARBNAMEN)) + ". Rot wird am wenigsten abgelenkt, Violett am stärksten.</p>" + figur(abb_prisma(True, 0.72), "Spektrum hinter dem Prisma", True)
          + f"<p><b>b)</b> {de(d1 / 100, 1)} m = {d1} cm, {d1} : {d0} = " + w(d1 / d0, de(d1 / d0), "spektrum_mal", m=d1 / 100, d=d0) + f". Das Band ist 5-mal so breit: 5 · {de(b0, 1)} cm = " + w(d1 / d0 * b0, de(d1 / d0 * b0, 1), "spektrum", b=b0, d=d0, m=d1 / 100) + " cm. <b>c)</b> Man sammelt die Farben mit einer Linse wieder: Es entsteht Weiß. Oder man schickt nur das rote Licht durch ein zweites Prisma: Es bleibt rot. <b>d)</b> " + l1.loesung() + ".</p>"
          + f"<h2>Aufgabe 2</h2><p><b>a)</b></p>{t2l}<p><b>b)</b> 10 − {DINGE[0][1][2]} = " + w(10 - DINGE[0][1][2], str(10 - DINGE[0][1][2]), "absorbiert", je=10, r=DINGE[0][1][2]) + ' Teile. <b>c)</b> Die <span data-kuehl="1">Kreide</span>. Sie reflektiert fast alles und absorbiert am wenigsten. <b>d)</b> ' + l2.loesung() + ".</p>"
          + "<h2>Aufgabe 3</h2><p><b>a)</b> " + "; ".join(f'{a} und {b}: <span data-filter="{a} {b}">{hinter(a, b)}</span>' for a, b in PAARE) + f". <b>b)</b> Durch die erste kommen {p1} Teile, durch die zweite davon die Hälfte: 0,5 · {p1} = " + w(p1 * p2 / 100, de(p1 * p2 / 100), "folien", p=p1, q=p2) + " Teile. Absorbiert werden 100 − 30 = " + w(100 - p1 * p2 / 100, de(100 - p1 * p2 / 100), "folien_weg", p=p1, q=p2) + " Teile. <b>c)</b> " + l3.loesung() + ".</p>"
          + "<h2>Aufgabe 4</h2><p><b>a)</b> " + "; ".join(f'{nr}: <span data-mischung="{nr}">{n}</span>' for nr, n in ((1, "Gelb"), (2, "Magenta"), (3, "Cyan"), (4, "Weiß"))) + ". <b>b)</b> Von links nach rechts: " + ", ".join(f'<span data-pixel="{i + 1}">{name(p)}</span>' for i, p in enumerate(PIXEL)) + ". <b>c)</b> " + l4.loesung() + ".</p>"
          + "<h2>Aufgabe 5</h2><p><b>a)</b> Rot und Grün zusammen: " + summe("rotes Licht", "grünes Licht", "rg") + ". Grün und Blau zusammen: " + summe("grünes Licht", "blaues Licht", "gb") + ". <b>b)</b> Rotes und grünes Licht zusammen: Alle drei Signale sind dieselben, 10, 8 und 0. <b>c)</b> "
          '<span data-blind="1">rotes Licht und grünes Licht</span>: Die Rotzapfen melden beide Male 5, die Blauzapfen 0. <b>d)</b> ' + l5.loesung() + ".</p>"
          + "<h2>Aufgabe 6</h2><p><b>a)</b> Die Farben waren schon im weißen Licht, das Prisma sortiert sie nur (Abschnitt 1). <b>b)</b> Im grünen Licht ist kein Rot, das sie reflektieren könnte. Sie sieht fast schwarz aus (Abschnitt 2). <b>c)</b> Er fügt nichts hinzu, er absorbiert Grün und Blau (Abschnitt 3). "
          "<b>d)</b> Das gilt für den Malkasten. Gelbes und blaues Licht zusammen enthalten Rot, Grün und Blau, das gibt Weiß (Abschnitt 4). <b>e)</b> Gleich sind nur die Signale der Zapfen. Ein Prisma zeigt, was wirklich darin steckt (Abschnitt 5).</p>"
          + f"<h2>Aufgabe 7 {opt}</h2><p><b>a)</b> 100 · 0,8 = 80; 80 · 0,8 = 64; 64 · 0,8 = " + w(rest3, de(rest3, 1), "himmel", n="drei", von=100, je=80) + " Teile. <b>b)</b> Am Abend steht die Sonne tief, ihr Licht läuft einen viel längeren Weg durch die Luft. Blau und Grün werden unterwegs zur Seite gestreut, übrig bleibt Rot.</p>")
    return {"seite": "farben", "titel": titel, "seiten": [s1, s2], "loesung": [l_]}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-op{k}.html", b["seiten"], False), (f"arbeitsblatt-op{k}-loesung.html", b["loesung"], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "op-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2, blatt3]

if __name__ == "__main__":
    main()
