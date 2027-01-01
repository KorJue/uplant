#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Sensoren im Alltag“ (Physik, Klasse 10, zwei Seiten).

Derselbe Bauplan wie bei „Energiebilanzen und Wirkungsgrade“ (eb-arbeitsblaetter.py): Fachbegriffe zum Einsetzen, eine nummerierte
Aufgabe zu jedem Abschnitt der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den
typischen Fehlern aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad. Blatt 1 hat zwei Seiten, Blatt 2 wegen seiner neun
Abschnitte drei. Die Aufgabe zum optionalen Abschnitt (Waage) steht gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-sn-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen.

    python3 sn-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-sn<k>[-loesung].html und sn-blaetter.txt
    node blatt.js sn                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

from mischen import auswahl

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-10/sensoren"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)

de, w, dokument, begriffe_kasten, aufgabe, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE, VIOLETT = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE, "#6d28d9"
f, gleich = TA.f, TA.gleich
HB, HO, HR, HG, HV = "#dbe5ff", "#fdebd2", "#f3c1bd", "#d9f0e1", "#eadfff"


def punkt(x, stellen=0):
    """Wie de(), aber mit Tausenderpunkt ab fünf Stellen (160.000)."""
    s = de(x, stellen)
    ganz, komma, rest = s.partition(",")
    if len(ganz) > 4:
        ganz = f"{int(ganz):,}".replace(",", ".")
    return ganz + komma + rest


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


# ════════════════ Blatt 1: Erweiterung der menschlichen Sinne ════════════════

HOERER = (("Mensch", 20, 20000), ("Hund", 67, 45000), ("Fledermaus", 2000, 110000))
MAUS = (1000, 90000)
F_MARDER = 25000


def abb_hoeren(loesung=False, skala=1.0):
    """Zehnerleiter: 12 mm je Zehnerschritt, feine Striche beim Zwei- und Fünffachen."""
    x0, px, unten = 20, 12.0, 32
    X = lambda v: x0 + math.log10(v) * px     # noqa: E731
    t = []
    for k in range(7):
        for m in (2, 5):
            if k < 6:
                t.append(linie(X(m * 10 ** k), 5, X(m * 10 ** k), unten, "#e3e8ee", 0.15))
        t += [linie(X(10 ** k), 5, X(10 ** k), unten, HELLGRAU, 0.25, data_wert_x=10 ** k), text(X(10 ** k), unten + 3.2, punkt(10 ** k), 2.2, GRAU)]
    t.append(text(x0 + 36, unten + 6.6, "Frequenz in Hz (jeder Strich zehnmal so viel)", 2.4, GRAU))
    for i, (name, a, b) in enumerate((*HOERER, ("Maus", *MAUS))):
        y = 6.5 + i * 6.3
        t.append(text(x0 - 1.5, y + 3, name, 2.5, SCHWARZ, "end"))
        if loesung or name != "Maus":
            t.append(kasten(X(a), y, X(b) - X(a), 4, ORANGE, HO, 0.3, 0, data_hoerer=name))
    return svg(99, 39.5, t, skala, data_abb="hoeren")


# Der automatische Wasserhahn: die Glieder in der Reihenfolge der Kette; auf dem Blatt stehen sie gemischt (MISCHUNG).
HAHN = (("Umwelt", "Eine Hand kommt unter den Hahn und wirft Licht zurück."), ("Sensor", "Ein Halbleiter macht aus dem Licht eine Spannung."), ("Übertragung", "Ein Kabel führt die Spannung zur Steuerung."),
        ("Verarbeitung", "Ein Chip vergleicht die Spannung mit einem festen Wert."), ("Ausgabe", "Ein Ventil öffnet sich, Wasser läuft."))
MISCHUNG = (1, 3, 0, 4, 2)                       # Platz auf dem Blatt → Glied; kein Satz an seiner Stelle, keine Nachbarn nebeneinander


def ntc(t):
    """Heißleiter der Seite in kΩ: 10 kΩ bei 25 °C, B = 3950 K."""
    return 10 * math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15))


def ntc_rueck(r):
    """Kennlinie rückwärts: die Temperatur zu einem Widerstand in kΩ, durch Halbieren gesucht."""
    lo, hi = 0.0, 100.0
    for _ in range(60):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if ntc(m) > r else (lo, m)
    return lo


def abb_kennlinie(skala=1.0):
    a = Achsen(12, 5, 62, 40, 0, 60, 0, 35)
    t = a.gitter(10, 5, "Temperatur ϑ in °C", "Widerstand R in kΩ", xfein=2, yfein=1)
    t.append(a.zug([(i / 2, ntc(i / 2)) for i in range(121)], VIOLETT, 0.55, data_kurve="kennlinie"))
    return svg(78, 53, t, skala, data_abb="kennlinie")


U0, R_F = 5, 5
TEILER = ((0, 33.6), (20, 12.5), (40, 5.3))     # °C, kΩ aus der Tabelle der Seite


def teiler(rs, rf=R_F):
    return U0 * rf / (rs + rf)


def abb_teiler(loesung=False, skala=1.0):
    a = Achsen(12, 5, 52, 34, 0, 50, 0, 5)
    t = a.gitter(10, 1, "Temperatur ϑ in °C", "Ausgangssignal in V", xfein=2, yfein=0.2)
    if loesung:
        t.append(a.zug([(i, teiler(ntc(i))) for i in range(0, 41)], GRUEN, 0.45, data_kurve="signal"))
        t += [a.punkt(v, teiler(r), GRUEN, data_messpunkt=json.dumps([v, r])).replace('r="0.7"', 'r="1"') for v, r in TEILER]
    return svg(68, 47, t, skala, data_abb="teiler")


# Spannung am Fotowiderstand eines Abends, gerade Stücke zwischen Gitterpunkten: So lassen sich die Schaltzeiten ablesen.
ABEND = ((0, 2.0), (10, 2.6), (15, 2.4), (25, 3.4), (30, 3.0), (35, 3.5), (40, 3.1), (50, 3.9), (60, 4.2))
U_EIN, U_AUS = 3.2, 2.8


def abend(t):
    for (a, u), (b, v) in zip(ABEND, ABEND[1:]):
        if a <= t <= b:
            return u + (v - u) * (t - a) / (b - a)
    raise ValueError(t)


def schaltzeiten(ein, aus):
    an, zeiten = False, []
    for i in range(0, 6001):
        u = abend(i / 100)
        neu = u >= ein - 1e-9 if not an else u >= aus - 1e-9
        if neu != an:
            zeiten.append(i / 100)
        an = neu
    return zeiten


def abb_abend(loesung=False, skala=1.0):
    a = Achsen(12, 5, 72, 36, 0, 60, 1.5, 4.5)
    t = []
    if loesung:
        t.append(kasten(a.X(schaltzeiten(U_EIN, U_AUS)[0]), a.y0, a.X(60) - a.X(schaltzeiten(U_EIN, U_AUS)[0]), a.h, "none", HG, 0, 0, data_an="1"))
    t += a.gitter(10, 0.5, "Minuten nach 20 Uhr", "Spannung am Fotowiderstand in V", xfein=1, yfein=0.1, ymarken=[1.5, 2, 2.5, 3, 3.5, 4, 4.5], ystellen=1)
    if loesung:
        for u, farbe, name in ((U_EIN, ROT, "ein"), (U_AUS, BLAU, "aus")):
            t += [linie(a.X(0), a.Y(u), a.X(60), a.Y(u), farbe, 0.4, "1.4 0.9", data_schwelle=u), text(a.X(1), a.Y(u) - 0.7, name, 2.6, farbe, "start", fett=True)]
    t.append(a.zug(ABEND, SCHWARZ, 0.55, data_kurve="abend"))
    return svg(88, 49, t, skala, data_abb="abend")


# Ton am Wandler: Die Stützpunkte liegen in der Mitte ihrer Stufen, damit sie eindeutig abzulesen sind.
MESSUNGEN = ((1, 1.3), (3, 3.3), (5, 2.2), (7, 0.8), (9, 2.7))
RAND = ((0, 0.6), *MESSUNGEN, (10, 3.1))
BITS, BEREICH = 3, 4


def signal(t):
    """Glatte Kurve durch die Stützpunkte (kubisch, Steigung aus den Nachbarn)."""
    p = RAND
    s = [(p[min(i + 1, len(p) - 1)][1] - p[max(i - 1, 0)][1]) / (p[min(i + 1, len(p) - 1)][0] - p[max(i - 1, 0)][0]) for i in range(len(p))]
    for i in range(len(p) - 1):
        (a, u), (b, v) = p[i], p[i + 1]
        if a <= t <= b:
            h, q = b - a, (t - a) / (b - a)
            return (2 * q ** 3 - 3 * q ** 2 + 1) * u + (q ** 3 - 2 * q ** 2 + q) * h * s[i] + (3 * q ** 2 - 2 * q ** 3) * v + (q ** 3 - q ** 2) * h * s[i + 1]
    raise ValueError(t)


def nummer(u):
    return math.floor(u / (BEREICH / 2 ** BITS))


def abb_wandler(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 36, 0, 10, 0, 4)
    t = a.gitter(1, 0.5, "Zeit t in ms", "Spannung U in V", yfein=0.1, ystellen=1)
    t.append(a.zug([(i / 20, signal(i / 20)) for i in range(201)], SCHWARZ, 0.5, data_kurve="signal"))
    for z in range(8):
        t.append(text(a.X(10) + 1.4, a.Y((z + 0.5) * 0.5) + 0.9, str(z), 2.5, VIOLETT, "start", fett=True, data_stufe=z))
    t.append(text(a.X(10) + 6, 2.8, "Nummer", 2.3, VIOLETT, "end"))
    if loesung:
        t += [a.punkt(x, u, ORANGE, data_messpunkt=json.dumps([x, u])).replace('r="0.7"', 'r="1"') for x, u in MESSUNGEN]
    return svg(78, 49, t, skala, data_abb="wandler")


def blatt1():
    titel = "Erweiterung der menschlichen Sinne"
    begriffe = ["Hertz", "Ultraschall", "Signal", "Wandlung", "Aktor", "Halbleiter", "Kennlinie", "Spannungsteiler", "Strom", "Schwelle", "Schwankung", "abgetastet", "Bit"]
    l1 = Lueckentext(["Die Frequenz misst man in ", (16, "Hertz"), ". Töne, die für Menschen zu hoch sind, heißen ", (22, "Ultraschall"), "."], begriffe)
    l2 = Lueckentext(["Ein ", (16, "Signal"), " trägt eine Information. Beim Übergang von einer Größe in eine andere spricht man von ", (20, "Wandlung"), ". Was am Ende etwas bewirkt, heißt ", (14, "Aktor"), "."], begriffe)
    l3 = Lueckentext(["Ein Heißleiter ist ein ", (22, "Halbleiter"), ". Seine ", (20, "Kennlinie"), " zeigt zu jeder Temperatur den Widerstand."], begriffe)
    l4 = Lueckentext(["Zwei Widerstände in Reihe bilden einen ", (28, "Spannungsteiler"), ". Durch beide fließt derselbe ", (14, "Strom"), "."], begriffe)
    l5 = Lueckentext(["Eine ", (18, "Schwelle"), " macht aus vielen Werten zwei. Eine zweite verhindert, dass jede ", (22, "Schwankung"), " schaltet."], begriffe)
    l6 = Lueckentext(["Beim Wandler wird das Signal in festen Abständen ", (22, "abgetastet"), ". Jedes weitere ", (10, "Bit"), " verdoppelt die Zahl der Stufen."], begriffe)
    U_h, I_h = 1.5, 0.12
    lux, R_l = 100, 4
    rate, tiefe, dauer = 8000, 16, 10
    t2 = '<table data-tabelle="kette"><tr><th style="width: 8%">Nr.</th><th>Was geschieht?</th><th style="width: 30%">Glied der Kette</th></tr>' + "".join(f'<tr><td class="mitte">{i + 1}</td><td>{HAHN[g][1]}</td><td class="leer"></td></tr>' for i, g in enumerate(MISCHUNG)) + "</table>"
    t4 = '<table data-tabelle="teiler">' + gegeben("ϑ in °C", [v for v, _ in TEILER]) + gegeben("R<sub>S</sub> in kΩ", [de(r) for _, r in TEILER]) + leerzeile("R<sub>S</sub> + R<sub>F</sub> in kΩ", 3) + leerzeile("U<sub>A</sub> in V", 3) + "</table>"
    t6 = '<table data-tabelle="wandler">' + gegeben("t in ms", [x for x, _ in MESSUNGEN]) + leerzeile("Nummer", 5) + leerzeile("Bits", 5) + "</table>"
    a4 = (aufgabe(4, "Aus Widerstand wird Spannung", "sec-teiler",
                  '<div class="neben"><div>' + teil("a", f"Derselbe Heißleiter liegt in Reihe mit R<sub>F</sub> = {R_F} kΩ an U<sub>0</sub> = {U0} V. Berechne das Ausgangssignal U<sub>A</sub> am festen Widerstand und zeichne es in Abb. 3 ein.") + t4
                  + teil("b", "Mit R<sub>F</sub> = 50 kΩ ist U<sub>A</sub> bei 20 °C 4 V und bei 40 °C 4,52 V. Welcher feste Widerstand ist für diesen Bereich besser? Begründe.") + linien(1)
                  + '</div><div style="flex: 0 0 62mm">' + figur(abb_teiler(skala=0.84), "Abb. 3: Signal und Temperatur") + "</div></div>" + teil("c", l4.blatt())))
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6])
          + aufgabe(1, "Was Sinne und Sensoren wahrnehmen", "sec-sinne",
                    '<div class="neben"><div>' + teil("a", f"Mäuse hören von {MAUS[0]} Hz bis etwa {punkt(MAUS[1])} Hz. Zeichne ihren Balken in Abb. 1.")
                    + teil("b", f"Ein Marderschreck im Auto pfeift mit {punkt(F_MARDER)} Hz. Wer aus Abb. 1 hört ihn?") + linien(1)
                    + teil("c", "Wie lange dauert eine Schwingung dieses Tons in Millisekunden?") + linien(1)
                    + '</div><div style="flex: 0 0 79mm">' + figur(abb_hoeren(skala=0.78), "Abb. 1: Hörbereiche") + "</div></div>" + teil("d", l1.blatt()))
          + aufgabe(2, "Die Signalkette", "sec-kette",
                    teil("a", "Ein Wasserhahn öffnet sich ohne Berührung. Die fünf Sätze stehen durcheinander. Schreibe dahinter, welches Glied der Kette es ist. Unterstreiche das Bauteil, das hier der Aktor ist.") + t2
                    + teil("b", l2.blatt()))
          + aufgabe(3, "Ein Widerstand, der Wärme fühlt", "sec-heissleiter",
                    '<div class="neben"><div>' + teil("a", "Lies in Abb. 2 ab: Welcher Widerstand gehört zu 10 °C, welche Temperatur zu 5 kΩ?") + linien(1)
                    + teil("b", f"An diesem Heißleiter liegen {de(U_h)} V, und es fließen {de(I_h)} mA. Berechne den Widerstand und lies die Temperatur ab.") + linien(2)
                    + teil("c", "Warum sinkt der Widerstand, wenn es wärmer wird?") + linien(2)
                    + '</div><div style="flex: 0 0 70mm">' + figur(abb_kennlinie(0.79), "Abb. 2: Kennlinie des Heißleiters") + "</div></div>" + teil("d", l3.blatt()))
          + a4)
    merke = ('<div class="merke"><p><b>Merke:</b> f = 1 : T. Spannungsteiler: U<sub>A</sub> = U<sub>0</sub> · R<sub>F</sub> : (R<sub>S</sub> + R<sub>F</sub>). '
             'Mit n Bit gibt es 2<sup>n</sup> Stufen, jede so breit wie der Messbereich geteilt durch 2<sup>n</sup>. 8 Bit = 1 Byte.</p></div>')
    s2 = (aufgabe(5, "Im richtigen Moment schalten", "sec-schwelle",
                    '<div class="neben"><div>' + teil("a", f"Eine Lampe geht an, wenn die Spannung in Abb. 4 auf {de(U_EIN)} V steigt, und aus, wenn sie unter {de(U_AUS)} V sinkt. Zeichne beide Schwellen ein. Ab wann leuchtet sie?") + linien(1)
                    + teil("b", f"Wie oft schaltet sie in dieser Stunde mit nur einer Schwelle bei {de(U_EIN)} V?") + linien(1)
                    + teil("c", f"Bei {lux} lx hat der Fotowiderstand {R_l} kΩ. Er liegt in Reihe mit 10 kΩ an 5 V. Welche Spannung liegt an ihm?") + linien(2)
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_abend(skala=0.92), "Abb. 4: Abend mit Wolken") + "</div></div>" + teil("d", l5.blatt()))
          + aufgabe(6, "Vom Signal zur Zahl", "sec-digital",
                    '<div class="neben"><div>' + teil("a", f"Ein Wandler hat {BITS} Bit für 0 bis {BEREICH} V. Wie viele Stufen hat er, und wie breit ist eine?") + linien(1)
                    + teil("b", "Lies das Signal in Abb. 5 ab. Schreibe die Nummer der Stufe und die drei Bits auf.") + t6
                    + teil("c", f"Ein Diktiergerät misst {rate}-mal in der Sekunde mit {tiefe} Bit. Wie viele Byte sind das in {dauer} s?") + linien(2)
                    + '</div><div style="flex: 0 0 74mm">' + figur(abb_wandler(skala=0.92), "Abb. 5: ein Signal und acht Stufen") + "</div></div>" + teil("d", l6.blatt()))
          + merke
          + aufgabe(7, "Finde den Fehler", "sec-sinne sec-kette sec-heissleiter sec-teiler sec-schwelle sec-digital",
                    spalten(teil("a", "Petra: „Ultraschall ist so laut, dass man ihn nicht aushält.“") + linien(1)
                            + teil("b", "Thomas: „Der Sensor hat den Wasserhahn aufgedreht.“") + linien(1)
                            + teil("c", "Michael: „Kaum war das Thermometer im Wasser, zeigte es 24 °C. Also hat das Wasser 24 °C.“") + linien(1),
                            teil("d", "Simone: „Ich nehme R<sub>F</sub> so groß wie möglich, dann wird die Spannung groß.“") + linien(1)
                            + teil("e", "Johannes: „Den Lichtsensor hänge ich direkt unter die Lampe.“") + linien(1)
                            + teil("f", "Caroline: „Es zeigt 21,37 °C. Es ist also auf ein Hundertstel genau.“") + linien(1)))
          + aufgabe(8, "Wie eine Waage wiegt", "sec-dehnung",
                    teil("a", "Ein Dehnungsmessstreifen mit 350 Ω wird auf das 1,002-Fache gedehnt. Welchen Widerstand hat er dann, und um wie viel Prozent ist er gewachsen?") + linien(2)
                    + teil("b", "Warum klebt man einen zweiten Streifen daneben, der nicht gedehnt wird?") + linien(1), optional=True)
          + nachschlagen([
              ("Lernpfad „Erweiterung der menschlichen Sinne“, Abschnitte 1 bis 3", "– Zehnerleiter der Frequenzen, Signalkette, Sensor im Wasserbad", None),
              ("Abschnitte 4 bis 7", "– Spannungsteiler, Straßenlampe mit zwei Schwellen, Wandler; optional die Waage", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    zeiten, eine = schaltzeiten(U_EIN, U_AUS), schaltzeiten(U_EIN, U_EIN)
    gleich(len(zeiten), 1, "mit zwei Schwellen")
    platz = {g: i + 1 for i, g in enumerate(MISCHUNG)}
    k4 = ("<table>" + "<tr><th>ϑ in °C</th>" + "".join(f"<th>{v}</th>" for v, _ in TEILER) + "</tr>" + zeile("R<sub>S</sub> + R<sub>F</sub> in kΩ", [w(r + R_F, de(r + R_F), "reihe", RS=r, RF=R_F) for _, r in TEILER])
          + zeile("U<sub>A</sub> in V", [w(teiler(r), de(teiler(r)), "teiler", RS=r, RF=R_F, U0=U0) for _, r in TEILER]) + "</table>")
    k6 = ("<table>" + "<tr><th>t in ms</th>" + "".join(f"<th>{x}</th>" for x, _ in MESSUNGEN) + "</tr>" + zeile("Nummer", [w(nummer(u), str(nummer(u)), "stufe", t=x) for x, u in MESSUNGEN])
          + zeile("Bits", [f'<span data-bits="{x}">{nummer(u):03b}</span>' for x, u in MESSUNGEN]) + "</table>")
    R_h = U_h / I_h
    d20 = teiler(5.3) - teiler(12.5)
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> siehe rechts. <b>b)</b> Hund, Fledermaus und Maus; Menschen hören nur bis 20.000 Hz. <b>c)</b> T = 1 : 25.000 Hz = 0,00004 s = ' + w(1000 / F_MARDER, de(1000 / F_MARDER, 3), "dauer", f=F_MARDER)
               + f" ms. <b>d)</b> {l1.loesung()}.</p></div>" + '<div style="flex: 0 0 74mm">' + figur(abb_hoeren(True, 0.74), "unten der Balken der Maus") + "</div></div>"
               + "<h2>Aufgabe 2</h2><p><b>a)</b> " + ", ".join(f'{name}: Satz <span data-glied="{name}">{platz[g]}</span>' for g, (name, _) in enumerate(HAHN)) + f". Der Aktor ist das Ventil: Es bewirkt etwas in der Umwelt. <b>b)</b> {l2.loesung()}.</p>"
               + "<h2>Aufgabe 3</h2><p><b>a)</b> 10 °C: etwa " + w(ntc(10), de(ntc(10), 0), "kennlinie", bei="10 °C") + " kΩ; 5 kΩ: etwa " + w(ntc_rueck(5), de(ntc_rueck(5), 0), "kennlinie_rueck", bei="5 kΩ") + " °C. <b>b)</b> R = U : I = 1,5 V : 0,00012 A = 12.500 Ω = " + w(R_h, de(R_h), "widerstand", U=U_h, I=I_h)
               + " kΩ, das sind " + w(ntc_rueck(R_h), de(ntc_rueck(R_h), 0), "messung", U=U_h, I=I_h) + f" °C. <b>c)</b> Er ist ein Halbleiter: Wärme löst Elektronen, die vorher fest saßen. Mehr bewegliche Elektronen, kleinerer Widerstand. <b>d)</b> {l3.loesung()}.</p>"
               + '<h2>Aufgabe 4</h2><div class="neben"><div>' + k4 + "<p><b>b)</b> 5 kΩ: Von 20 °C bis 40 °C ändert sich das Signal um " + w(d20, TA.de_fest(d20, 2), "spanne", R1=12.5, R2=5.3, RF=R_F) + " V, mit 50 kΩ nur um " + w(0.52, "0,52", "differenz", a=4.52, b=4)
               + f" V. <b>c)</b> {l4.loesung()}.</p></div>" + '<div style="flex: 0 0 48mm">' + figur(abb_teiler(True, 0.68), "Je wärmer, desto mehr Spannung") + "</div></div>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> Ab ' + w(zeiten[0], de(zeiten[0], 0), "einschalten") + " Minuten nach 20 Uhr; danach sinkt die Spannung nie unter 2,8 V. <b>b)</b> " + w(len(eine), str(len(eine)), "schaltungen") + "-mal: an, aus, an, aus, an. <b>c)</b> U = 5 V · 4 : (4 + 10) ≈ "
               + w(U0 * R_l / (R_l + 10), de(U0 * R_l / (R_l + 10)), "foto", R=R_l, fest=10, U0=5) + f" V. <b>d)</b> {l5.loesung()}.</p></div>" + '<div style="flex: 0 0 54mm">' + figur(abb_abend(True, 0.58), "grün: Die Lampe leuchtet.") + "</div></div>"
               + '<h2>Aufgabe 6</h2><div class="neben"><div><p><b>a)</b> 2³ = ' + w(2 ** BITS, "8", "stufen", n=BITS) + " Stufen zu 4 V : 8 = " + w(BEREICH / 2 ** BITS, de(BEREICH / 2 ** BITS), "stufenbreite", n=BITS, U=BEREICH) + " V. <b>b)</b></p>" + k6 + "<p><b>c)</b> 8000 · 16 Bit · 10 = 1.280.000 Bit, geteilt durch 8: "
               + w(rate * tiefe * dauer / 8, punkt(rate * tiefe * dauer / 8), "bytes", r=rate, n=tiefe, t=dauer) + f" Byte. <b>d)</b> {l6.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_wandler(True, 0.58), "die fünf Messwerte") + "</div></div>"
               + "<h2>Aufgabe 7</h2><p><b>a)</b> Ultraschall ist zu hoch für uns, nicht zu laut (Abschnitt 1). <b>b)</b> Der Sensor liefert nur ein Signal; entschieden hat der Chip, geöffnet das Ventil (Abschnitt 2). <b>c)</b> Es zeigt seine eigene Temperatur. Man muss warten, bis sich die Anzeige nicht mehr ändert (Abschnitt 3). "
               + "<b>d)</b> Dann liegt das Signal immer nahe 5 V und ändert sich kaum. Gut ist R<sub>F</sub> etwa wie R<sub>S</sub> in der Mitte des Bereichs (Abschnitt 4). <b>e)</b> Die Lampe blendet ihren eigenen Sensor und flackert (Abschnitt 5). <b>f)</b> Viele Stellen heißen nicht, dass der Sensor richtig misst (Abschnitt 6).</p>"
               + f"<h2>Aufgabe 8 {opt}</h2><p><b>a)</b> 350 Ω · 1,002² ≈ " + w(350 * 1.002 ** 2, de(350 * 1.002 ** 2, 1), "streifen", R=350, k=1.002) + " Ω, das sind etwa " + w(100 * (1.002 ** 2 - 1), de(100 * (1.002 ** 2 - 1), 1), "streifen_prozent", k=1.002) + " % mehr. <b>b)</b> Auch Wärme ändert den Widerstand. Der zweite Streifen wird genauso warm; der Vergleich zeigt, was von der Dehnung kommt.</p>")
    return {"seite": "sinne", "titel": titel, "seiten": [s1, s2], "loesung": [loesung]}


# ════════════════ Blatt 2: Sensoren und ihre Anwendungen ════════════════

A_M, F_M = 2, 200                                 # µm, Hz


def abb_membran(skala=1.0):
    a = Achsen(12, 5, 74, 24, 0, 10, -2, 2)
    t = a.gitter(1, 1, "Zeit t in ms", "Auslenkung x in µm", xfein=0.25, yfein=0.5)
    t.append(a.zug([(i / 20, A_M * math.sin(2 * math.pi * F_M * i / 20000)) for i in range(201)], ORANGE, 0.55, data_kurve="membran"))
    return svg(90, 37, t, skala, data_abb="membran")


def abb_spannung(loesung=False, skala=1.0):
    a = Achsen(12, 5, 74, 24, 0, 10, -3, 3)
    t = a.gitter(1, 1, "Zeit t in ms", "Spannung U in mV", xfein=0.25, yfein=0.5)
    if loesung:
        hoch = A_M * 2 * math.pi * F_M / 1000
        gleich(hoch, 2.5, "höchste Spannung", 0.01)
        t.append(a.zug([(i / 20, hoch * math.cos(2 * math.pi * F_M * i / 20000)) for i in range(201)], BLAU, 0.55, data_kurve="spannung"))
    return svg(90, 37, t, skala, data_abb="spannung")


def schall(t):
    return 0.6 * math.sin(2 * math.pi * 0.2 * t) + 0.4 * math.sin(2 * math.pi * 0.4 * t + 0.5)


# Drei Signale zu demselben Schall, auf dem Blatt in anderer Reihenfolge als in der Zeit.
SIGNALE = (("A", "heute"), ("B", "1861"), ("C", "1916"))


def abb_signale(skala=1.0):
    t = []
    for i, name in enumerate(("Schall", "A", "B", "C")):
        x0, mitte = 3 + i * 45, 14
        t += [kasten(x0, 4, 40, 20, HELLGRAU, "#ffffff", 0.2, 0, data_feld=name), linie(x0, mitte, x0 + 40, mitte, HELLGRAU, 0.2)]
        X, Y = (lambda s, x0=x0: x0 + s * 4), (lambda v: mitte - v * 9)
        if name == "Schall":
            p = [(s / 20, schall(s / 20)) for s in range(201)]
        elif name == "A":
            p = [q for k in range(25) for v in [(math.floor(0.9 * schall(0.4 * k) * 6) + 0.5) / 6] for q in ((0.4 * k, v), (0.4 * k + 0.4, v))]
        elif name == "B":
            p = []
            for s in range(400):
                v = 0.8 if schall(s / 40) > 0 else 0.0
                if p and p[-1][1] != v:
                    p.append((s / 40, p[-1][1]))
                p.append((s / 40, v))
        else:
            p = [(s / 20, 0.9 * schall(s / 20)) for s in range(201)]
        t.append(f'<polyline points="{" ".join(f"{f(X(a))},{f(Y(b))}" for a, b in p)}" fill="none" stroke="{ORANGE if name == "Schall" else BLAU}" stroke-width="0.45" stroke-linejoin="round" data-kurve="{name}"/>')
        t.append(text(x0 + 1, 3, name if name == "Schall" else f"Signal {name}", 2.6, ORANGE if name == "Schall" else BLAU, "start", fett=True))
    return svg(182, 25, t, skala, data_abb="signale")


X_F = 32
BAHNEN = tuple((o, round(100 * max(0, 1 - abs(o - X_F) / 10))) for o in range(0, 51, 5))


def abb_bahnen(skala=1.0):
    a = Achsen(12, 5, 56, 30, 0, 50, 0, 100)
    t = a.gitter(5, 20, "Ort x der Bahnen in mm", "Signal", yfein=10)
    for o, s in BAHNEN:
        if s:
            t.append(kasten(a.X(o - 1.4), a.Y(s), a.X(2.8) - a.X(0), a.Y(0) - a.Y(s), BLAU, HB, 0.3, 0, data_bahn=o))
    return svg(72, 43, t, skala, data_abb="bahnen")


PIXEL = (("Sonne", 5000), ("Wolke", 900), ("Wiese", 120), ("Schatten", 15))       # Elektronen je ms
T_BEL = 10
BILD = ("..#..", ".###.", "#.#.#", "..#..", "..#..")     # ein Pfeil nach oben


def abb_zahlen(loesung=False, skala=1.0):
    """25 Pixel mit Zahlen: unter 100 dunkel. Die hellen und dunklen Werte schwanken, damit man wirklich lesen muss."""
    t = []
    for j, z in enumerate(BILD):
        for i, c in enumerate(z):
            v = (12 + (17 * i + 29 * j) % 71) if c == "#" else (148 + (31 * i + 23 * j) % 97)
            t.append(kasten(1 + i * 7, 1 + j * 6, 7, 6, GRAU, "#8b95a0" if loesung and v < 100 else "#ffffff", 0.2, 0, data_pixel=f"{i} {j}", data_zahl=v, data_dunkel=1 if loesung and v < 100 else 0))
            t.append(text(4.5 + i * 7, 5 + j * 6, str(v), 2.5, SCHWARZ))
    return svg(37, 32, t, skala, data_abb="pixel")


LAGEN = (("A", 1, 0), ("B", 0, 0), ("C", 0, 1))     # Name, Verschiebung nach rechts, nach unten (im Bild des Geräts)


def abb_lagen(skala=1.0):
    """Immer das Gerät so gezeichnet, als stünde es hochkant; nur die Masse verrät, wie es wirklich gehalten wird."""
    t = []
    for i, (name, dx, dy) in enumerate(LAGEN):
        x = 11 + i * 21
        t += [kasten(x - 7, 3, 14, 25, SCHWARZ, "#f4f6f8", 0.35, 1.6), linie(x - 1.5, 5, x + 1.5, 5, GRAU, 0.3), f'<circle cx="{f(x)}" cy="15.5" r="2" fill="none" stroke="{GRAU}" stroke-width="0.25" stroke-dasharray="0.6 0.5" data-ruhe="{name}"/>',
              f'<circle cx="{f(x + 3.5 * dx)}" cy="{f(15.5 + 3.5 * dy)}" r="2" fill="{HV}" stroke="{VIOLETT}" stroke-width="0.4" data-masse="{name}"/>', text(x, 32, name, 3, BLAU, fett=True)]
    return svg(64, 33, t, skala, data_abb="lagen")


TEMP = (11, 10, 10, 9, 9, 10, 12, 14, 16, 18, 20, 21, 22, 23, 23, 24, 24, 19, 15, 14, 13, 12, 11, 10, 10)
DRUCK = (1012, 1012, 1011, 1011, 1010, 1010, 1009, 1009, 1008, 1008, 1007, 1006, 1006, 1005, 1004, 1004, 1003, 1005, 1007, 1008, 1009, 1010, 1011, 1012, 1012)


def abb_wetter(skala=1.0):
    a, b = Achsen(12, 5, 72, 26, 0, 24, 5, 25), Achsen(12, 41, 72, 22, 0, 24, 1000, 1015)
    t = a.gitter(4, 5, "", "Temperatur ϑ in °C", xfein=1, yfein=1, xmarken=[]) + [a.zug(list(enumerate(TEMP)), ORANGE, 0.55, data_kurve="temperatur")]
    # Die untere Hälfte hat eine eigene Gruppe: Ihre Linien tragen eigene Werte.
    u = b.gitter(4, 5, "Uhrzeit", "Luftdruck p in hPa", xfein=1, yfein=1) + [b.zug(list(enumerate(DRUCK)), BLAU, 0.55, data_kurve="druck")]
    return svg(88, 33, t, skala, data_abb="temperatur") + svg(88, 36, ['<g transform="translate(0 -36)">', *u, "</g>"], skala, data_abb="druck", data_hoch=36)


V = 343
LAUF = (2, 4, 6, 8)


def abb_echo(loesung=False, skala=1.0):
    a = Achsen(12, 5, 56, 32, 0, 10, 0, 2)
    t = a.gitter(2, 0.5, "Laufzeit t in ms", "Abstand s in m", xfein=0.5, yfein=0.1, ystellen=1)
    if loesung:
        t.append(a.zug([(0, 0), (10, V * 0.01 / 2)], BLAU, 0.5, data_kurve="echo"))
        t += [a.punkt(x, V * x / 2000, BLAU, data_messpunkt=json.dumps([x, V * x / 2000])).replace('r="0.7"', 'r="1"') for x in LAUF]
    return svg(72, 45, t, skala, data_abb="echo")


HARMLOS = (5, 8, 12, 15, 18, 20, 22, 24, 26, 28, 32, 34, 36, 38, 41, 44, 47, 52, 56, 63)
BRAND = (42, 53, 58, 64, 67, 73, 78, 84, 89, 95)
SCHWELLEN = (30, 50, 70)


def abb_alarm(loesung=False, skala=1.0):
    a = Achsen(22, 4, 100, 16, 0, 100, 0, 2)
    t = a.gitter(10, 1, "höchstes Signal des Ereignisses", "", xfein=2, ymarken=[])
    for liste, y, farbe, fuell, name in ((HARMLOS, 1.5, ORANGE, HO, "harmlos"), (BRAND, 0.5, ROT, HR, "Brand")):
        t += [f'<circle cx="{f(a.X(s))}" cy="{f(a.Y(y))}" r="0.95" fill="{fuell}" stroke="{farbe}" stroke-width="0.35" data-ereignis="{name}"/>' for s in liste]
        t.append(text(20, a.Y(y) + 0.9, name, 2.6, farbe, "end", fett=True))
    if loesung:
        t += [linie(a.X(s), 2.5, a.X(s), a.Y(0), BLAU, 0.5, data_schwelle=s) for s in SCHWELLEN]
    return svg(126, 28, t, skala, data_abb="alarm")


WEGE = (("1861", "Kontakt von Reis", "Strom an oder aus"), ("1876", "Spule von Bell", "Magnetfeld in einer Spule"), ("1878", "Kohlemikrofon", "Widerstand von Kohlestücken"), ("1916", "Kondensatormikrofon", "Abstand geladener Platten"), ("heute", "Mikrofon auf dem Chip", "Abstand geladener Platten"))


def blatt2():
    titel = "Sensoren und ihre Anwendungen"
    begriffe = ["Induktion", "Geschwindigkeit", "Lautsprecher", "elektrisches Feld", "leitet", "Silizium", "Elektronen", "überbelichtet", "Federn", "freien Fall", "Kaltfront", "Laufzeit", "Echo", "Fehlalarme", "übersehen"]
    l1 = Lueckentext(["Im Mikrofon entsteht durch ", (20, "Induktion"), " eine Spannung. Sie folgt der ", (28, "Geschwindigkeit"), " der Membran. Umgekehrt betrieben ist es ein ", (24, "Lautsprecher"), "."], begriffe)
    l3 = Lueckentext(["Zwischen den Bahnen eines Touchscreens besteht ein ", (30, "elektrisches Feld"), ". Der Finger ändert es, weil er ", (12, "leitet"), "."], begriffe)
    l4 = Lueckentext(["Licht löst im ", (16, "Silizium"), " des Kamerachips ", (20, "Elektronen"), ". Ist ein Pixel voll, ist das Bild dort ", (26, "überbelichtet"), "."], begriffe)
    l5 = Lueckentext(["Im Lagesensor hängt eine Masse zwischen ", (14, "Federn"), ". Im ", (20, "freien Fall"), " werden sie nicht gedehnt."], begriffe)
    l7 = Lueckentext(["Die Einparkhilfe misst die ", (18, "Laufzeit"), " bis zum ", (12, "Echo"), ". Auch beim Wetter zählt die Zeit: Stürzt die Temperatur in zwei Stunden, zieht eine ", (20, "Kaltfront"), " durch."], begriffe)
    l8 = Lueckentext(["Eine tiefe Schwelle gibt mehr ", (22, "Fehlalarme"), ", dafür werden weniger Brände ", (20, "übersehen"), "."], begriffe)
    t2 = ('<table data-tabelle="wege"><tr><th style="width: 12%">Jahr</th><th style="width: 32%">Erfindung</th><th>Was ändert sich im Takt des Schalls?</th></tr>' + "".join(f'<tr><td class="mitte">{j}</td><td>{e}</td><td class="leer"></td></tr>' for j, e, _ in WEGE) + "</table>")
    t3 = '<table data-tabelle="bahnen">' + gegeben("Ort in mm", [o for o, s in BAHNEN if s]) + leerzeile("Signal", 4) + leerzeile("Ort · Signal", 4) + "</table>"
    t4 = ('<table data-tabelle="pixel"><tr><th style="width: 34%">Stelle im Bild</th>' + "".join(f'<td class="mitte">{n}</td>' for n, _ in PIXEL) + "</tr>" + gegeben("Elektronen je ms", [r for _, r in PIXEL]) + leerzeile(f"Elektronen in {T_BEL} ms", 4) + leerzeile("Zahl", 4) + "</table>")
    t7 = '<table data-tabelle="echo">' + gegeben("t in ms", LAUF) + leerzeile("s in m", 4) + "</table>"
    t8 = '<table data-tabelle="alarm">' + gegeben("Schwelle", SCHWELLEN) + leerzeile("Fehlalarme", 3) + leerzeile("übersehene Brände", 3) + "</table>"
    fragen = ("Welche Größe wird gemessen?", "Welcher Sensor wandelt sie?", "Was für ein Signal entsteht?", "Was rechnet das Gerät?", "Was wird ausgegeben?", "Was kann den Sensor täuschen?")
    t9 = '<table data-tabelle="steckbrief">' + "".join(f'<tr><th style="width: 34%">{q}</th><td class="leer"></td></tr>' for q in fragen) + "</table>"
    quellen = ("die Werbung des Herstellers", "ein Schulbuch", "ein Forum ohne Namen", "die Seite einer Universitätsklinik")
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l3, l4, l5, l7, l8])
          + aufgabe(1, "Das Mikrofon", "sec-mikrofon",
                    '<div class="neben"><div>' + teil("a", "Abb. 1 zeigt, wie sich die Membran bewegt. Wie lange dauert eine Schwingung, und welche Frequenz hat der Ton?") + linien(1)
                    + teil("b", "Zu welchen Zeiten ist die Spannung null? Markiere sie.") + linien(1)
                    + teil("c", "Mitten durch die Ruhelage bewegt sich die Membran in 0,2 ms um 0,5 µm. Wie schnell ist sie in mm/s? Welche Spannung entsteht, wenn 1 mm/s genau 1 mV gibt?") + linien(2)
                    + teil("d", "Zeichne die Spannung in Abb. 2 ein.")
                    + '</div><div style="flex: 0 0 74mm">' + figur(abb_membran(0.77), "Abb. 1: Auslenkung der Membran") + figur(abb_spannung(skala=0.77), "Abb. 2: Spannung der Spule") + "</div></div>" + teil("e", l1.blatt()))
          + aufgabe(2, "Vom ersten Telefon zum Smartphone", "sec-telefon",
                    teil("a", "Ergänze. Zur Auswahl stehen: " + auswahl([x for _, _, x in WEGE[:4]]) + ". Eine Antwort passt zweimal.") + t2
                    + figur(abb_signale(0.96), "Abb. 3: derselbe Schall, drei Wandlungen", True)
                    + spalten(teil("b", "Abb. 3 zeigt einen Schall und drei Signale. Welches stammt von 1861, welches von 1916, welches von heute?") + linien(1), teil("c", "Welche Eigenschaften des Schalls gingen 1861 auf dem Weg durch das Kabel verloren?") + linien(1)))
          + aufgabe(3, "Der Touchscreen", "sec-touch",
                    '<div class="neben"><div>' + teil("a", "Lies in Abb. 4 die vier Signale ab und berechne, wo der Finger ist.") + t3 + linien(1)
                    + teil("b", "Mit Handschuh sind alle Signale nur ein Fünftel so groß. Eine Berührung zählt ab Signal 40. Wird der Finger erkannt?") + linien(1)
                    + '</div><div style="flex: 0 0 62mm">' + figur(abb_bahnen(0.82), "Abb. 4: Signale der Bahnen") + "</div></div>" + teil("c", l3.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Touchscreen: x = Summe aus Ort · Signal, geteilt durch die Summe der Signale. Kamera: Elektronen = Elektronen je ms · Belichtungszeit; voll heißt 255. '
             'Lagesensor: s = F : D. Echo: s = v · t : 2. 1 mm Regen = 1 l auf jeden Quadratmeter.</p></div>')
    s2 = (aufgabe(4, "Die Kamera", "sec-kamera",
                  '<div class="neben"><div>' + teil("a", f"Es wird {T_BEL} ms belichtet. Ein Pixel ist bei 10.000 Elektronen voll und bekommt dann die Zahl 255. Fülle die Tabelle aus (Zahlen abrunden).") + t4
                  + teil("b", "Welche Stelle ist überbelichtet? Was hilft dagegen?") + linien(1)
                  + teil("c", "Ein Foto hat 3000 · 2000 Pixel, jedes braucht 3 Byte. Wie viele Megabyte sind das?") + linien(1)
                  + '</div><div style="flex: 0 0 52mm">' + figur(abb_zahlen(skala=1.3), "Abb. 5: ein Bild aus 25 Zahlen") + "</div></div>"
                  + teil("d", "Male in Abb. 5 alle Pixel mit einer Zahl unter 100 dunkel aus. Was zeigt das Bild?") + linien(1) + teil("e", l4.blatt()))
          + aufgabe(5, "Der Lagesensor", "sec-beschleunigung",
                    '<div class="neben"><div>' + teil("a", "Abb. 6 zeigt die Masse im Sensor dreimal, das Gerät immer gleich gezeichnet. Der gestrichelte Kreis ist ihre Ruhelage. Welches Smartphone steht hochkant, welches wird quer gehalten, welches fällt gerade?") + linien(1)
                    + teil("b", "Ein Auto bremst mit 8 m/s². Im Sensor hängt eine Masse von 0,5 mg, die Federn brauchen 2 µN je Mikrometer. Wie groß ist die Kraft, wie weit verschiebt sich die Masse? (1 mg · 1 m/s² = 1 µN)") + linien(2)
                    + '</div><div style="flex: 0 0 64mm">' + figur(abb_lagen(0.96), "Abb. 6: Masse im Lagesensor") + "</div></div>" + teil("c", l5.blatt()))
          + aufgabe(6, "Das Wetter im Blick", "sec-wetter",
                    '<div class="neben"><div>' + teil("a", "Wann zieht in Abb. 7 die Kaltfront durch? Woran erkennst du es?") + linien(2)
                    + teil("b", "Zwischen 17 und 18 Uhr kippt die Wippe im Regenmesser 34-mal, jedes Mal für 0,1 mm. Wie viel Regen ist das? Wie viele Liter fallen auf ein Flachdach mit 250 m²?") + linien(2)
                    + teil("c", "Ein Höhenmesser liegt auf dem Tisch. Er rechnet 8 m je Hektopascal. Um wie viel steigt seine Anzeige von Mitternacht bis 16 Uhr? Stimmt das?") + linien(1)
                    + '</div><div style="flex: 0 0 77mm">' + figur(abb_wetter(0.84), "Abb. 7: Messwerte eines Tages") + "</div></div>")
          + aufgabe(7, "Auf das Echo warten", "sec-abstand",
                  '<div class="neben"><div>' + teil("a", "Schall läuft mit 343 m/s. Berechne die Abstände, trage sie in Abb. 8 ein und verbinde sie.") + t7
                  + teil("b", "Lies ab: Nach welcher Zeit kommt das Echo einer 1 m entfernten Wand?") + linien(1)
                  + teil("c", "Ein Echolot (im Wasser 1500 m/s) hört das Echo nach 0,12 s. Wie tief ist das Wasser?") + linien(1)
                  + '</div><div style="flex: 0 0 64mm">' + figur(abb_echo(skala=0.86), "Abb. 8: Abstand und Laufzeit") + "</div></div>" + teil("d", l7.blatt())))
    s3 = (aufgabe(8, "Der Rauchmelder", "sec-alarm",
                    teil("a", "Abb. 9 zeigt 20 harmlose Ereignisse und 10 Brände. Zeichne die Schwellen ein und zähle.") + figur(abb_alarm(skala=1.0), "Abb. 9: Alarm gibt es, wenn das Signal die Schwelle erreicht", True)
                    + spalten(t8, teil("b", "Welche Schwelle würdest du wählen? Begründe.") + linien(3)) + teil("c", l8.blatt()))
          + merke
          + aufgabe(9, "Einen Sensor vorstellen", "sec-vorstellen",
                    teil("a", "Wähle einen Sensor, der auf dem Lernpfad nicht erklärt ist, und fülle den Steckbrief aus.") + t9
                    + teil("b", "Michael berichtet über einen Blutzuckersensor und hat vier Quellen: " + "; ".join(f"({i + 1}) {q}" for i, q in enumerate(quellen)) + ". Welche zwei sind am besten? Warum?") + linien(2))
          + aufgabe(10, "Finde den Fehler", "sec-mikrofon sec-telefon sec-touch sec-kamera sec-beschleunigung sec-wetter sec-abstand sec-alarm sec-vorstellen",
                    spalten(teil("a", "„Ist die Membran weit draußen, ist die Spannung am größten.“") + linien(1)
                            + teil("b", "„Der Kontakt von 1861 gab ein starkes Signal, also war die Übertragung gut.“") + linien(1)
                            + teil("c", "„Der Stift reagiert nicht? Dann drück fester!“") + linien(1)
                            + teil("d", "„Das überbelichtete Bild rette ich später am Computer.“") + linien(1)
                            + teil("e", "„Beim Fallen zeigt der Lagesensor 9,81 m/s².“") + linien(1),
                            teil("f", "„Der Luftdruck sinkt, also gehe ich bergauf.“") + linien(1)
                            + teil("g", "„Die Einparkhilfe schweigt, also ist hinten frei.“") + linien(1)
                            + teil("h", "„Kein Alarm: Die Luft ist ungefährlich.“") + linien(1)
                            + teil("i", "„Die Taschenlampen-App will ans Mikrofon. Das ist normal.“") + linien(1)))
          + nachschlagen([
              ("Lernpfad „Sensoren und ihre Anwendungen“, Abschnitte 1 bis 5", "– Mikrofon, Telefon, Touchscreen, Kamera, Lagesensor", None),
              ("Abschnitte 6 bis 9", "– Wetterstation, Einparkhilfe, Rauchmelder, Steckbriefe", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblätter ----
    akt = [(o, s) for o, s in BAHNEN if s]
    S, P = sum(s for _, s in akt), sum(o * s for o, s in akt)
    gleich(P / S, X_F, "Ort des Fingers")
    el = {n: min(10000, r * T_BEL) for n, r in PIXEL}
    zahl = {n: math.floor(el[n] * 255 / 10000) for n in el}
    null = [1.25 + 2.5 * i for i in range(4)]
    k3 = "<table><tr><th>Ort in mm</th>" + "".join(f"<th>{o}</th>" for o, _ in akt) + "</tr>" + zeile("Signal", [w(s, str(s), "bahn", ort=str(o)) for o, s in akt]) + zeile("Ort · Signal", [w(o * s, str(o * s), "ort_signal", ort=str(o)) for o, s in akt]) + "</table>"
    k4 = ("<table><tr><th>Stelle</th>" + "".join(f"<th>{n}</th>" for n, _ in PIXEL) + "</tr>" + zeile("Elektronen", [w(r * T_BEL, punkt(r * T_BEL), "elektronen", r=r, t=T_BEL) + (" (voll)" if r * T_BEL >= 10000 else "") for _, r in PIXEL])
          + zeile("Zahl", [w(zahl[n], str(zahl[n]), "pixelzahl", r=r, t=T_BEL) for n, r in PIXEL]) + "</table>")
    k7 = "<table><tr><th>t in ms</th>" + "".join(f"<th>{x}</th>" for x in LAUF) + "</tr>" + zeile("s in m", [w(V * x / 2000, de(V * x / 2000, 3), "echo", t=x, v=V) for x in LAUF]) + "</table>"
    k8 = ("<table><tr><th>Schwelle</th>" + "".join(f"<th>{s}</th>" for s in SCHWELLEN) + "</tr>" + zeile("Fehlalarme", [w(sum(x >= s for x in HARMLOS), str(sum(x >= s for x in HARMLOS)), "fehlalarme", s=s) for s in SCHWELLEN])
          + zeile("übersehen", [w(sum(x < s for x in BRAND), str(sum(x < s for x in BRAND)), "uebersehen", s=s) for s in SCHWELLEN]) + "</table>")
    dp = DRUCK[0] - DRUCK[16]
    gleich(DRUCK.index(min(DRUCK)), 16, "tiefster Druck")
    sl1 = (f"<h1>Lösungen – {titel}</h1>"
           + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> T = ' + w(5, "5", "periode") + " ms, f = 1 : 0,005 s = " + w(200, "200", "ton") + " Hz. <b>b)</b> An den Umkehrpunkten: " + "; ".join(w(x, de(x), "umkehr", nr=str(i)) for i, x in enumerate(null)) + " ms. <b>c)</b> v = 0,5 µm : 0,2 ms = " + w(0.5 / 0.2, de(0.5 / 0.2), "membran_v", s=0.5, t=0.2)
           + " mm/s, also " + w(0.5 / 0.2, de(0.5 / 0.2), "membran_v", s=0.5, t=0.2) + f" mV. <b>d)</b> siehe rechts: null an den Umkehrpunkten, am größten in der Mitte. <b>e)</b> {l1.loesung()}.</p></div>" + '<div style="flex: 0 0 79mm">' + figur(abb_spannung(True, 0.86), "Die Spannung folgt der Geschwindigkeit.") + "</div></div>"
           + "<h2>Aufgabe 2</h2><p><b>a)</b> " + "; ".join(f"{j}: {x}" for j, _, x in WEGE) + ". Der Chip wandelt das Signal dazu gleich in Zahlen. <b>b)</b> " + ", ".join(f'{j}: Signal <span data-signal="{j}">{n}</span>' for j in ("1861", "1916", "heute") for n, q in SIGNALE if q == j) + ". <b>c)</b> Lautstärke und Klang: Das Signal kennt nur an und aus. Die Tonhöhe kam an.</p>"
           + '<h2>Aufgabe 3</h2><div class="neben"><div>' + k3 + "</div><div><p><b>a)</b> x = (750 + 2400 + 2450 + 800) : (30 + 80 + 70 + 20) = 6400 : 200 = " + w(P / S, de(P / S), "finger") + " mm. <b>b)</b> Nein: Das stärkste Signal ist nur noch 80 : 5 = " + w(16, "16", "handschuh") + f", weniger als 40. <b>c)</b> {l3.loesung()}.</p></div></div>"
           + '<h2>Aufgabe 4</h2><div class="neben"><div>' + k4 + "<p><b>b)</b> Die Sonne. Kürzer belichten; mehr Pixel helfen nicht. <b>c)</b> 3000 · 2000 · 3 Byte = 18.000.000 Byte = " + w(18, "18", "megabyte", b=3000, h=2000, n=3) + f" MB. <b>d)</b> Einen Pfeil nach oben. <b>e)</b> {l4.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_zahlen(True, 1.2), "dunkel: unter 100") + "</div></div>"
           + "<h2>Aufgabe 5</h2><p><b>a)</b> " + ", ".join(f'{wort}: <span data-lage="{wort}">{n}</span>' for wort, n in (("hochkant", "C"), ("quer", "A"), ("fällt", "B"))) + ". Die Masse hängt dorthin, wo unten ist; im freien Fall bleibt sie in der Mitte. <b>b)</b> F = 0,5 mg · 8 m/s² = " + w(4, "4", "bremskraft", m=0.5, a=8) + " µN, s = 4 µN : 2 µN/µm = " + w(2, "2", "bremsweg", m=0.5, a=8, D=2) + f" µm. <b>c)</b> {l5.loesung()}.</p>")
    sl2 = (f"<h1>Lösungen – {titel}</h1>"
           + "<h2>Aufgabe 6</h2><p><b>a)</b> Zwischen 16 und 18 Uhr: Die Temperatur fällt in zwei Stunden von " + w(TEMP[16], str(TEMP[16]), "temperatur", uhr="16") + " °C auf " + w(TEMP[18], str(TEMP[18]), "temperatur", uhr="18") + " °C, und der Druck steigt wieder. Abends kühlt es langsam ab, hier plötzlich. <b>b)</b> 34 · 0,1 mm = " + w(3.4, "3,4", "regen", n=34) + " mm; 3,4 l/m² · 250 m² = " + w(850, "850", "dach", n=34, A=250)
           + " l. <b>c)</b> Der Druck sinkt von " + w(DRUCK[0], str(DRUCK[0]), "druck", uhr="0") + " auf " + w(DRUCK[16], str(DRUCK[16]), "druck", uhr="16") + " hPa, das sind 9 hPa · 8 m = " + w(8 * dp, str(8 * dp), "hoehe", k=8) + " m. Das stimmt nicht: Nur das Wetter hat sich geändert.</p>"
           + '<h2>Aufgabe 7</h2><div class="neben"><div>' + k7 + "<p><b>b)</b> Nach etwa " + w(2000 / V, de(2000 / V, 1), "laufzeit", s=1, v=V) + " ms. <b>c)</b> s = 1500 m/s · 0,12 s : 2 = " + w(90, "90", "tiefe", v=1500, t=0.12) + f" m. <b>d)</b> {l7.loesung()}.</p></div>" + '<div style="flex: 0 0 58mm">' + figur(abb_echo(True, 0.8), "proportional: eine Ursprungsgerade") + "</div></div>"
           + '<h2>Aufgabe 8</h2><div class="neben"><div>' + k8 + "</div><div><p><b>b)</b> Eher die tiefe: Ein übersehener Brand kann Menschen töten, ein Fehlalarm kostet nur Nerven. Bei 30 ist es aber jedes zweite harmlose Ereignis; dann nimmt bald jemand die Batterie heraus. Ein guter Kompromiss liegt bei etwa 40: Dort wird kein Brand übersehen, und es gibt " + w(sum(x >= 40 for x in HARMLOS), str(sum(x >= 40 for x in HARMLOS)), "kompromiss") + f" Fehlalarme. <b>c)</b> {l8.loesung()}.</p></div></div>"
           + figur(abb_alarm(True, 1.1), "die drei Schwellen", True)
           + "<h2>Aufgabe 9</h2><p><b>a)</b> Beispiel GPS-Empfänger. Gemessen wird, wie lange Funksignale von Satelliten unterwegs sind. Der Sensor ist eine Antenne: Funkwellen schieben in ihr Elektronen hin und her. Das Signal ist eine winzige Wechselspannung. Das Gerät rechnet aus den Laufzeiten zu mindestens vier Satelliten den Ort aus. Ausgegeben wird ein Punkt auf der Karte. Täuschen können hohe Häuser: Sie werfen die Signale zurück, der Weg wird länger. "
           + "<b>b)</b> (2) und (4): Beide sind unabhängig vom Verkauf, und man weiß, wer schreibt.</p>"
           + "<h2>Aufgabe 10</h2><p><b>a)</b> Draußen kehrt die Membran um und steht still: Die Spannung ist null (Abschnitt 1). <b>b)</b> Stark heißt nicht gut: Nur an und aus kamen an, die Form der Kurve ging verloren (Abschnitt 2). <b>c)</b> Der Druck zählt nicht; der Stift muss leiten (Abschnitt 3). <b>d)</b> Was voll ist, ist 255, überall gleich. Die Unterschiede sind verloren (Abschnitt 4). "
           + "<b>e)</b> Er zeigt null, denn Masse und Gehäuse fallen gleich schnell (Abschnitt 5). <b>f)</b> Auch ein Tief lässt den Druck sinken (Abschnitt 6). <b>g)</b> Ein dünner Pfahl oder eine schräge Fläche gibt kaum ein Echo (Abschnitt 7). <b>h)</b> Kohlenmonoxid bemerkt ein Rauchmelder nicht (Abschnitt 8). <b>i)</b> Eine Taschenlampe braucht kein Mikrofon: Recht entziehen (Abschnitt 9).</p>")
    return {"seite": "anwendungen", "titel": titel, "seiten": [s1, s2, s3], "loesung": [sl1, sl2]}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-sn{k}.html", b["seiten"], False), (f"arbeitsblatt-sn{k}-loesung.html", b["loesung"], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "sn-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
