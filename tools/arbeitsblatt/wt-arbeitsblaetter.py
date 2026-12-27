#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Wärmetransporte und ihre Beeinflussung“ (Physik, Klasse 10, zwei Seiten).

Derselbe Bauplan wie bei „Kosmos und Forschung“ (kf-arbeitsblaetter.py): ein Arbeitsblatt über drei Seiten DIN A4 hoch —
Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem Abschnitt der Seite mit Abbildungen, Tabellen und
Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern aus den Achtung-Kästen und Hinweise zum
Nachschlagen im Lernpfad — und ein Lösungsblatt über eine Seite. Die Aufgaben zu den optionalen Abschnitten (Versuch von Joule;
Stirlingmotor) stehen gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-wt-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen. Die Abkühlkurven werden nur abgelesen (keine Exponentialfunktion).

    python3 wt-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-wt<k>[-loesung].html und wt-blaetter.txt
    node blatt.js wt                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-10/waermetransporte"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)
de, w, dokument, begriffe_kasten, aufgabe, bruch, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.bruch, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE
HEISS, KALT, GELB = "#fcd5b5", "#cfe0ff", "#fbd75b"
f, gleich = TA.f, TA.gleich

G, C_W = 9.81, 4.19
strahlt = lambda c: 5.670374e-8 * (c + 273.15) ** 4     # noqa: E731 — W je m² eines matten Körpers


def gross(x, st=0):
    """Mit Tausenderpunkten ab fünf Stellen (9810, aber 12.000) — wie auf den Seiten."""
    s = f"{x:,.{st}f}".replace(",", " ").replace(".", ",").replace(" ", ".")
    return s if abs(x) >= 10000 else s.replace(".", "")


def pfad(d, fuell, rand="none", breite=0.2, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<path d="{d}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"{a}/>'


def rechteck(a, x1, x2, y1, y2, farbe, fuell, strich=None, deckung=1, **daten):
    """Ein Rechteck in Weltkoordinaten; data-rechteck nennt seine Rolle, die Größe liest die Prüfung aus x, y, Breite, Höhe."""
    s = f' stroke-dasharray="{strich}"' if strich else ""
    d = json.dumps(daten).replace('"', "&quot;")
    return (f'<rect x="{a.X(x1):.3f}" y="{a.Y(y2):.3f}" width="{a.X(x2) - a.X(x1):.3f}" height="{a.Y(y1) - a.Y(y2):.3f}" fill="{fuell}" fill-opacity="{deckung}" '
            f'stroke="{farbe}" stroke-width="0.3"{s} data-rechteck="{d}"/>')


def spalten(links, rechts):
    """Zwei gleich breite Spalten — „Finde den Fehler“ braucht so nur halb so viele Schreiblinien untereinander."""
    return f'<div class="neben"><div style="flex: 1 1 0">{links}</div><div style="flex: 1 1 0">{rechts}</div></div>'


# ════════════════ Blatt 1: Energie wird übertragen ════════════════

def abb_feuer(skala=1.0):
    """Ein Topf über dem Lagerfeuer: A im Metallstiel (Leitung), B aufsteigende heiße Luft (Konvektion), C zur Hand (Strahlung)."""
    t = [linie(2, 38, 72, 38, GRUEN, 0.4)]
    for x, h in ((17, 9), (21, 13), (25, 10)):
        t.append(pfad(f"M {x - 2.4} 37 Q {x - 2.6} {37 - h * 0.5} {x} {37 - h} Q {x + 2.6} {37 - h * 0.5} {x + 2.4} 37 Z", "#f6b26b", ORANGE, 0.2))
    t.append(linie(12, 37.4, 30, 37.4, "#7a5230", 1.4))
    t.append(kasten(14, 13, 14, 8, GRAU, "#d5dae0", 0.35, 1))
    t.append(kasten(28, 15, 26, 1.6, GRAU, "#aeb6c0", 0.25, 0.5))
    t.append(pfeil(31, 13, 50, 13, ROT, 0.45, 1.8, data_rolle="weg-A", data_wert="leitung"))
    t.append(pfeil(10.5, 30, 10.5, 8, ROT, 0.45, 1.8, data_rolle="weg-B", data_wert="konvektion"))
    t.append(pfeil(31, 31, 55, 31, ROT, 0.45, 1.8, data_rolle="weg-C", data_wert="strahlung"))
    t += [text(40, 11, "A", 3.2, BLAU, fett=True), text(7, 20, "B", 3.2, BLAU, fett=True), text(43, 29, "C", 3.2, BLAU, fett=True)]
    t += [text(21, 18, "Topf", 2.4), text(66, 17, "Metallstiel", 2.4), text(64, 32, "Hand", 2.4), text(21, 5, "heiße Luft", 2.4)]
    return svg(74, 40, t, skala, data_abb="feuer")


DICKEN = [0.1, 0.2, 0.3, 0.4, 0.5]


def abb_dicke(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 34, 0, 0.5, 0, 160)
    t = a.gitter(0.1, 40, "Dicke d in m", "Energiestrom P in W", xfein=0.05, yfein=10, xstellen=1)
    if loesung:
        t.append(a.zug([(0.1 + i * 0.005, 16 / (0.1 + i * 0.005)) for i in range(81)], BLAU, 0.35, data_kurve="dicke"))
        t += [a.punkt(d, 16 / d, ORANGE, data_messpunkt=json.dumps([d, round(16 / d, 2)])) for d in DICKEN]
    return svg(76, 47, t, skala, data_abb="dicke")


def abb_strahlung(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 34, -20, 40, 0, 600)
    t = a.gitter(10, 100, "Temperatur in °C", "Strahlung in W je m²", yfein=20)
    t.append(a.zug([(c, strahlt(c)) for c in range(-20, 41)], ORANGE, 0.45, data_kurve="strahlung"))
    if loesung:
        t += [a.punkt(c, strahlt(c), BLAU, data_messpunkt=json.dumps([c, round(strahlt(c))])) for c in (0, 30)]
    return svg(76, 47, t, skala, data_abb="strahlung")


def abb_erwaermen(skala=1.0):
    a = Achsen(12, 5, 60, 34, 0, 100, 0, 100)
    t = a.gitter(20, 20, "zugeführte Energie E in kJ", "Temperatur in °C", xfein=5, yfein=10)
    for name, c, farbe, xt in (("A", 2, BLAU, 88), ("B", 0.9, ORANGE, 48)):
        ende = min(100, c * 80)
        t.append(a.zug([(0, 20), (ende, 20 + ende / c)], farbe, 0.5, data_kurve="stoff-" + name))
        t.append(text(a.X(xt), a.Y(20 + xt / c) - 2.4, name, 3.0, farbe, fett=True))
    return svg(76, 47, t, skala, data_abb="erwaermen")


# Zwei Körper für das Rechteckbild: c · m in kJ/K und Temperatur in °C; gemeinsame Temperatur 50 °C.
KA, KB = (2, 80), (3, 30)


def abb_mischen(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 36, 0, 5, 0, 100)
    t = a.gitter(1, 20, "c · m in kJ/K", "Temperatur in °C", yfein=10)
    (ca, ta), (cb, tb) = KA, KB
    tm = (ca * ta + cb * tb) / (ca + cb)
    t.append(rechteck(a, 0, ca, 0, ta, ORANGE, HEISS, deckung=0.6, koerper="heiss"))
    t.append(rechteck(a, ca, ca + cb, 0, tb, BLAU, KALT, deckung=0.6, koerper="kalt"))
    if loesung:
        t.append(rechteck(a, 0, ca, tm, ta, ROT, "#f3c1bd", "1 0.7", koerper="abgegeben"))
        t.append(rechteck(a, ca, ca + cb, tb, tm, GRUEN, "#b9dfc6", "1 0.7", koerper="aufgenommen"))
        t.append(text(a.X(ca / 2), a.Y((tm + ta) / 2) + 0.8, "60 kJ", 2.4, ROT, fett=True))
        t.append(text(a.X(ca + cb / 2), a.Y((tm + tb) / 2) + 0.8, "60 kJ", 2.4, GRUEN, fett=True))
    return svg(76, 49, t, skala, data_abb="mischen")


# Halbierungszeit des Unterschieds zum Zimmer in Stunden: Kanne 1 (Becher), Kanne 2 (Thermoskanne).
HALB = {"1": 2, "2": 24}


def abb_kannen(skala=1.0):
    a = Achsen(12, 5, 60, 36, 0, 12, 0, 100)
    t = a.gitter(2, 20, "Zeit in h", "Temperatur in °C", xfein=1, yfein=5)
    for name, farbe, xt, dy in (("1", ROT, 4.4, -2), ("2", GRUEN, 9, -1.8)):
        T = lambda x: 20 + 70 * 0.5 ** (x / HALB[name])     # noqa: E731, B023
        t.append(a.zug([(i / 10, T(i / 10)) for i in range(121)], farbe, 0.5, data_kurve="kanne-" + name))
        t.append(text(a.X(xt), a.Y(T(xt)) + dy, name, 3.0, farbe, fett=True))
    return svg(76, 49, t, skala, data_abb="kannen")


# Zwei Kühler für denselben Prozessor: thermischer Widerstand R in K/W; Kühlkörper und Prozessor nehmen 400 J je Kelvin auf.
PK, LUFT, KUEHL = 60, 20, {"1": 1.0, "2": 0.4}


def abb_kuehlen(skala=1.0):
    """Prozessor mit 60 W in Luft von 20 °C, Sekunde für Sekunde: hinein 60 J, hinaus (T − 20) : R."""
    a = Achsen(12, 5, 60, 36, 0, 30, 0, 100)
    t = a.gitter(5, 20, "Zeit in min", "Temperatur in °C", xfein=5, yfein=4)
    for name, R in KUEHL.items():
        T, p = float(LUFT), [(0, LUFT)]
        for s in range(1, 1801):
            T += (PK - (T - LUFT) / R) / 400
            if s % 30 == 0:
                p.append((s / 60, T))
        gleich(T, LUFT + R * PK, f"Endtemperatur Kühler {name}", 1)
        t.append(a.zug(p, ROT if name == "1" else BLAU, 0.5, data_kurve="kuehler-" + name))
        t.append(text(a.X(27), a.Y(T) - 1.6, name, 3.0, ROT if name == "1" else BLAU, fett=True))
    return svg(76, 49, t, skala, data_abb="kuehlen")


def blatt1():
    titel = "Energie wird übertragen"
    begriffe = ["Wärmeleitung", "Konvektion", "Wärmestrahlung", "Energiestrom", "Wärmeleitfähigkeit", "U-Wert", "Luft", "Kelvin", "spezifische Wärmekapazität", "innere Energie", "Mischtemperatur", "Deckel", "Vakuum", "Spiegelschicht", "Widerstand", "Lüfter"]
    l1 = Lueckentext(["Stoßen Teilchen ihre Nachbarn an, heißt das ", (24, "Wärmeleitung"), ". Nimmt ein strömender Stoff die Energie mit, heißt es ", (20, "Konvektion"), ". Durch leeren Raum kommt nur die ", (26, "Wärmestrahlung"),
                      ". Die Energie je Sekunde heißt ", (22, "Energiestrom"), "."], begriffe)
    l2 = Lueckentext(["Wie gut ein Stoff leitet, sagt seine ", (30, "Wärmeleitfähigkeit"), ", für ein ganzes Bauteil gilt der ", (16, "U-Wert"), ". Dämmstoffe wirken, weil sie ruhende ", (12, "Luft"), " einschließen."], begriffe)
    l3 = Lueckentext(["Rechne die Temperatur bei der Strahlung immer in ", (16, "Kelvin"), " um."], begriffe)
    l4 = Lueckentext(["Wie viel Energie 1 kg für 1 K braucht, sagt die ", (44, "spezifische Wärmekapazität"), ". Die Energie, die in den Teilchen eines Körpers steckt, heißt ", (26, "innere Energie"), "."], begriffe)
    l5 = Lueckentext(["Die ", (28, "Mischtemperatur"), " liegt näher bei dem Körper mit dem größeren c · m."], begriffe)
    l6 = Lueckentext(["Bei der Thermoskanne verhindert der ", (14, "Deckel"), " Konvektion und Dampf, das ", (16, "Vakuum"), " die Leitung, und die ", (24, "Spiegelschicht"), " wirft Strahlung zurück."], begriffe)
    l7 = Lueckentext(["Zum Kühlen soll der thermische ", (22, "Widerstand"), " klein sein. Dabei helfen dünne Schichten aus gut leitendem Stoff, viele Rippen und ein ", (16, "Lüfter"), "."], begriffe)
    Ph, tmin = 1500, 20
    Af, dTf, U1, U2 = 4, 20, 5.8, 0.8
    Ap = 1.5
    mt, Tt0, Tt1, Pk = 0.3, 20, 95, 1.5
    me, Te, mw, Tw = 1, 200, 2, 20
    mg, n8, h8, m8 = 50, 10, 2, 5
    T7 = 90
    tab2 = ('<table data-tabelle="dicke"><tr><th>d in m</th>' + "".join(f'<td class="mitte">{de(d, 1)}</td>' for d in DICKEN) + "</tr><tr><th>P in W</th>" + '<td class="leer"></td>' * len(DICKEN) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6, l7])
          + aufgabe(1, "Drei Wege der Energie", "sec-wege",
                    '<div class="neben"><div>' + teil("a", l1.blatt())
                    + teil("b", "Abb. 1: Auf welchem Weg fließt die Energie bei A, B und C?") + linien(1)
                    + teil("c", f"Ein Heizlüfter gibt {Ph} W ab und läuft {tmin} Minuten. Wie viel Energie ist das in kJ, wie viel in kWh?") + linien(3)
                    + '</div><div style="flex: 0 0 70mm">' + figur(abb_feuer(0.94), "Abb. 1: Topf über dem Lagerfeuer") + "</div></div>")
          + aufgabe(2, "Wärmeleitung und Dämmung", "sec-leitung",
                    '<div class="neben"><div>'
                    + teil("a", "Durch 1 m² Ziegelwand (λ = 0,8 W/(m·K)) fließt Energie; der Temperaturunterschied zwischen ihren Oberflächen ist 20 K. Berechne <span style='white-space: nowrap'>P = λ · A · ΔT : d</span> für jede Dicke, trage die Punkte in Abb. 2 ein und verbinde sie glatt.")
                    + tab2 + teil("b", "Was geschieht mit P, wenn die Wand doppelt so dick ist?") + linien(1)
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_dicke(), "Abb. 2: Energiestrom und Wanddicke") + "</div></div>"
                    + teil("c", f"Ein {Af} m² großes Fenster mit einer Scheibe (U = {de(U1)} W/(m²·K)) wird gegen eines mit drei Scheiben (U = {de(U2)} W/(m²·K)) getauscht. Innen ist es {dTf} K wärmer. Wie groß ist der Energiestrom vorher und nachher? Wie viele kWh spart ein Tag?") + linien(4)
                    + teil("d", l2.blatt()))
          + aufgabe(3, "Wärmestrahlung", "sec-strahlung",
                    '<div class="neben"><div>'
                    + teil("a", f"Lies in Abb. 3 ab: Wie viel strahlt ein matter Körper bei 30 °C je m² ab, wie viel nimmt er aus einer Umgebung mit 0 °C auf? Wie groß ist der Unterschied bei {de(Ap)} m² Oberfläche?") + linien(3)
                    + teil("b", "Mit Rettungsdecke bleibt etwa ein Zehntel. Wie viel Watt sind das?") + linien(2)
                    + teil("c", "Eine Herdplatte wird von 20 °C auf 313 °C erhitzt. Auf das Wievielfache wächst ihre Strahlung? (0 °C ≈ 273 K)") + linien(2)
                    + teil("d", l3.blatt())
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_strahlung(), "Abb. 3: Strahlung eines matten Körpers") + "</div></div>"))
    merke = ('<div class="merke"><p><b>Merke:</b> E = P · t. Wand: P = λ · A · ΔT : d, Bauteil: P = U · A · ΔT. Strahlung: vierte Potenz der Kelvin-Temperatur. Erwärmen: <span style="white-space: nowrap">E = c · m · ΔT</span>. '
          'Mischen: ϑ = (c<sub>1</sub> · m<sub>1</sub> · ϑ<sub>1</sub> + c<sub>2</sub> · m<sub>2</sub> · ϑ<sub>2</sub>) : (c<sub>1</sub> · m<sub>1</sub> + c<sub>2</sub> · m<sub>2</sub>). Kühlen: ΔT = R · P mit dem thermischen Widerstand R in K/W.</p></div>')
    s2 = (aufgabe(4, "Spezifische Wärmekapazität", "sec-waermekapazitaet",
                    '<div class="neben"><div>'
                    + teil("a", "Abb. 4: Je 1 kg der Stoffe A und B wird erwärmt. Bestimme c für beide. Welche Stoffe sind es? (Wasser 4,19; Speiseöl 2; Aluminium 0,9; Eisen 0,45 kJ/(kg·K))") + linien(4)
                    + teil("b", f"{de(mt)} kg Teewasser sollen von {Tt0} °C auf {Tt1} °C. Wie viel Energie ist nötig? Wie lange braucht ein Wasserkocher mit {de(Pk)} kW mindestens?") + linien(3)
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_erwaermen(), "Abb. 4: 1 kg von zwei Stoffen") + "</div></div>"
                    + teil("c", l4.blatt()))
          + aufgabe(5, "Mischen", "sec-mischen",
                    '<div class="neben"><div>'
                    + teil("a", "Abb. 5: Ein heißer und ein kalter Körper berühren sich. Berechne die gemeinsame Temperatur. Zeichne ein, wie hoch beide Rechtecke dann sind, und schraffiere die abgegebene und die aufgenommene Energie. Wie viele kJ sind es?") + linien(4)
                    + teil("b", f"{me} kg Eisen mit {Te} °C kommt in {mw} kg Wasser mit {Tw} °C. Berechne die gemeinsame Temperatur.") + linien(3)
                    + teil("c", l5.blatt())
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_mischen(), "Abb. 5: Breite c · m, Höhe Temperatur") + "</div></div>")
          + aufgabe(6, "Die Thermoskanne", "sec-thermoskanne",
                    '<div class="neben"><div>'
                    + teil("a", "Abb. 6 zeigt, wie 1 kg Tee (c wie Wasser) in zwei Gefäßen abkühlt. Welche Kurve gehört zur Thermoskanne?") + linien(1)
                    + teil("b", "Lies die Temperatur in Kurve 1 nach 2 Stunden ab. Wie viel Energie hat der Tee bis dahin abgegeben? Wie viel Watt sind das im Mittel?") + linien(4)
                    + teil("c", "Warum wird Kurve 1 immer flacher?") + linien(2)
                    + teil("d", l6.blatt())
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_kannen(), "Abb. 6: Zimmertemperatur 20 °C") + "</div></div>")
          + merke)
    s3 = (aufgabe(7, "Kühlen", "sec-kuehlen",
                    '<div class="neben"><div>'
                    + teil("a", f"Ein Prozessor gibt {PK} W ab, die Luft hat {LUFT} °C. Abb. 7 zeigt seine Temperatur mit zwei verschiedenen Kühlern. Lies beide Endtemperaturen ab und berechne für jeden Kühler den thermischen Widerstand <span style='white-space: nowrap'>R = ΔT : P.</span>") + linien(4)
                    + teil("b", f"Der Prozessor gibt in jeder Sekunde weiter {PK} J ab. Warum steigt seine Temperatur am Ende trotzdem nicht mehr?") + linien(4)
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_kuehlen(), "Abb. 7: zwei Kühler, gleicher Prozessor") + "</div></div>"
                    + teil("c", f"Höchstens {T7} °C sind erlaubt. Wie viel Watt darf ein Prozessor mit Kühler 1 höchstens abgeben, wie viel mit Kühler 2?") + linien(4)
                    + teil("d", "Dämmt es oder kühlt es? Schreibe D oder K dahinter: viele dünne Rippen ___ · ruhende Luft ___ · Wärmeleitpaste statt Luftspalt ___ · dicke Mineralwolle ___ · Spiegelschicht im Vakuum ___ · Lüfter ___")
                    + teil("e", l7.blatt()))
          + aufgabe(8, "Finde den Fehler", "sec-wege sec-leitung sec-strahlung sec-waermekapazitaet sec-mischen sec-thermoskanne sec-kuehlen",
                    spalten(teil("a", "Thomas: „Fenster zu, die Kälte kommt herein!“") + linien(2)
                    + teil("b", "Petra wickelt einen Eisblock nicht in Wolle ein: „Wolle macht warm, dann schmilzt er schneller.“") + linien(2)
                    + teil("c", "Michael: „Ein Funke der Wunderkerze hat über 1000 °C, also mehr Energie als das Badewasser.“") + linien(2),
                    teil("d", "Caroline mischt 1 kg Wasser mit 80 °C und 3 kg Wasser mit 20 °C: „Das gibt 50 °C.“") + linien(2)
                    + teil("e", "Johannes: „Meine Kanne ist verspiegelt, da brauche ich keinen Deckel.“") + linien(2)
                    + teil("f", "Simone: „Ein Lüfter macht die Luft kälter. Darum kühlt er den Prozessor.“") + linien(2)))
          + aufgabe(9, "Der Versuch von Joule", "sec-joule",
                    teil("a", f"Gewichte mit {mg} kg sinken {n8}-mal um {h8} m und rühren dabei {m8} kg Wasser um (g = 9,81 N/kg). Um wie viel Kelvin wird das Wasser wärmer?") + linien(4), optional=True)
          + nachschlagen([
              ("Lernpfad „Energie wird übertragen“, Abschnitte 1 bis 3", "– Wege der Energie, Wand mit Dämmung, Strahlungskurve", None),
              ("Abschnitte 4 bis 8", "– Erwärmen, Mischen als Rechtecke, Thermoskanne, Kühlen; optional der Versuch von Joule", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    zeile = "".join(f"<td>{w(16 / d, de(16 / d, 1), 'wand', d=d, lam=0.8, dT=20)}</td>" for d in DICKEN)
    kopf = "".join(f"<th>{de(d, 1)}</th>" for d in DICKEN)
    p1, p2 = U1 * Af * dTf, U2 * Af * dTf
    q1, q0 = round(strahlt(30) / 20) * 20, round(strahlt(0) / 20) * 20
    gleich(q1, 480, "Ablesewert 30 °C")
    gleich(q0, 320, "Ablesewert 0 °C")
    netto = (q1 - q0) * Ap
    et = C_W * mt * (Tt1 - Tt0)
    tm = (0.45 * me * Te + C_W * mw * Tw) / (0.45 * me + C_W * mw)
    e6 = C_W * 35
    gleich(20 + 70 * 0.5 ** (2 / HALB["1"]), 55, "Kanne 1 nach 2 h")
    e8 = mg * G * n8 * h8
    opt = TA.OPTIONAL
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> {l1.loesung()}. <b>b)</b> A Wärmeleitung im Metall, B Konvektion mit der aufsteigenden Luft, C Wärmestrahlung. "
               + f"<b>c)</b> {Ph} J/s · 1200 s = 1.800.000 J = " + w(Ph * tmin * 60 / 1000, de(Ph * tmin * 60 / 1000, 0), "energie_kj", P=Ph, tmin=tmin) + " kJ, in kWh: 1,5 kW · " + f"{tmin}/60 h = " + w(Ph / 1000 * tmin / 60, de(Ph / 1000 * tmin / 60), "energie_kwh", P=Ph, tmin=tmin) + " kWh.</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><table><tr><th>d in m</th>' + kopf + "</tr><tr><th>P in W</th>" + zeile + "</tr></table>"
               + "<p><b>a)</b> P = 0,8 · 1 · 20 : d. <b>b)</b> P ist halb so groß. "
               + f"<b>c)</b> Vorher {de(U1)} · {Af} · {dTf} W = " + w(p1, de(p1, 0), "bauteil", U=U1, A=Af, dT=dTf) + f" W, nachher {de(U2)} · {Af} · {dTf} W = " + w(p2, de(p2, 0), "bauteil", U=U2, A=Af, dT=dTf)
               + " W. Gespart: 400 W · 24 h = " + w((p1 - p2) * 24 / 1000, de((p1 - p2) * 24 / 1000), "ersparnis", U1=U1, U2=U2, A=Af, dT=dTf) + f" kWh. <b>d)</b> {l2.loesung()}.</p></div>"
               + '<div style="flex: 0 0 54mm">' + figur(abb_dicke(True, 0.7), "Energiestrom und Wanddicke") + "</div></div>"
               + '<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b> Etwa ' + f"{q1} W ab und {q0} W auf, je m². Unterschied: {q1 - q0} W/m² · {de(Ap)} m² = " + w(netto, de(netto, 0), "strahlung", A=Ap) + " W. "
               + "<b>b)</b> Etwa " + w(netto / 10, de(netto / 10, 0), "decke", A=Ap) + " W. <b>c)</b> 293 K werden zu 586 K, also doppelt so viel Kelvin: 2 · 2 · 2 · 2 = " + w(16, "16", "vielfach", T1=20, T2=313)
               + f"-mal so viel Strahlung. <b>d)</b> {l3.loesung()}.</p></div>" + '<div style="flex: 0 0 54mm">' + figur(abb_strahlung(True, 0.7), "Ablesewerte bei 0 °C und 30 °C") + "</div></div>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> A: 100 kJ für 50 K, c = 100 kJ : (1 kg · 50 K) = " + w(2, "2", "kapazitaet", stoff="A") + " kJ/(kg·K): Speiseöl. B: zum Beispiel 45 kJ für 50 K, c = " + w(0.9, "0,9", "kapazitaet", stoff="B") + " kJ/(kg·K): Aluminium. "
               + f"<b>b)</b> 4,19 · {de(mt)} · 75 kJ ≈ " + w(et, de(et, 1), "erwaermen", masse=mt, T0=Tt0, T1=Tt1) + f" kJ; bei 1,5 kJ je Sekunde dauert das " + w(et / Pk, de(et / Pk, 0), "dauer", masse=mt, T0=Tt0, T1=Tt1, P=Pk) + f" s. <b>c)</b> {l4.loesung()}.</p>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> (2 · 80 + 3 · 30) : (2 + 3) °C = ' + w(50, "50", "rechtecke", rolle="temperatur") + " °C. Abgegeben 2 kJ/K · 30 K = " + w(60, "60", "rechtecke", rolle="heiss") + " kJ, aufgenommen 3 kJ/K · 20 K = " + w(60, "60", "rechtecke", rolle="kalt") + " kJ. "
               + f"<b>b)</b> (0,45 · {me} · {Te} + 4,19 · {mw} · {Tw}) : (0,45 · {me} + 4,19 · {mw}) °C ≈ " + w(tm, de(tm, 1), "mischen", m1=me, T1=Te, m2=mw, T2=Tw) + f" °C. <b>c)</b> {l5.loesung()}.</p></div>"
               + '<div style="flex: 0 0 54mm">' + figur(abb_mischen(True, 0.7), "rot: abgegeben, grün: aufgenommen") + "</div></div>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Kurve 2. <b>b)</b> 55 °C, also 35 K kälter: E = 4,19 · 1 · 35 kJ ≈ " + w(e6, de(e6, 0), "kanne_kj", stunden=2) + " kJ, im Mittel " + "146.650 J : 7200 s ≈ " + w(e6 * 1000 / 7200, de(e6 * 1000 / 7200, 0), "kanne_w", stunden=2)
               + f" W. <b>c)</b> Der Temperaturunterschied zum Zimmer wird kleiner und mit ihm der Energiestrom. <b>d)</b> {l6.loesung()}.</p>"
               + f"<h2>Aufgabe 7</h2><p><b>a)</b> Kühler 1: etwa {LUFT + 60} °C, R = 60 K : {PK} W = " + w(KUEHL["1"], de(KUEHL["1"], 0), "kuehler", nr="1", P=PK) + f" K/W. Kühler 2: etwa {LUFT + 24} °C, R = 24 K : {PK} W = " + w(KUEHL["2"], de(KUEHL["2"]), "kuehler", nr="2", P=PK)
               + f" K/W. <b>b)</b> Je wärmer er ist, desto mehr Energie fließt an die Luft. Bei der Endtemperatur sind es genau {PK} J je Sekunde. <b>c)</b> {T7} °C − {LUFT} °C = 70 K. Kühler 1: 70 K : 1 K/W = " + w(70, "70", "hoechstleistung", T=T7, luft=LUFT, nr="1") + " W, Kühler 2: 70 K : 0,4 K/W = " + w(175, "175", "hoechstleistung", T=T7, luft=LUFT, nr="2")
               + f" W. <b>d)</b> Es kühlen Rippen, Paste und Lüfter; es dämmen ruhende Luft, Mineralwolle und Spiegelschicht. <b>e)</b> {l7.loesung()}.</p>"
               + "<h2>Aufgabe 8</h2><p><b>a)</b> Energie fließt hinaus: Warme Luft geht, kalte kommt herein (Abschnitt 1). <b>b)</b> Wolle bremst den Energiestrom, hier den zum Eis: Es schmilzt langsamer (Abschnitt 2). "
               + "<b>c)</b> Der Funke hat fast keine Masse, E = c · m · ΔT ist winzig (Abschnitt 4). <b>d)</b> Nicht die Mitte: (1 · 80 + 3 · 20) : 4 °C = " + w(35, "35", "wasser", m1=1, T1=80, m2=3, T2=20) + " °C (Abschnitt 5). "
               + "<b>e)</b> Die Energie nimmt den Weg, der offen bleibt: Dampf und warme Luft steigen hinaus (Abschnitt 6). <b>f)</b> Er bringt nur ständig neue Luft mit Zimmertemperatur heran, der thermische Widerstand wird kleiner (Abschnitt 7).</p>"
               + f"<h2>Aufgabe 9 {opt}</h2><p><b>a)</b> E = {mg} · 9,81 · {n8 * h8} J = " + w(e8, gross(e8), "lage", masse=mg, n=n8, h=h8) + " J; ΔT = 9,81 kJ : (4,19 kJ/(kg·K) · " + f"{m8} kg) ≈ " + w(e8 / 1000 / (C_W * m8), de(e8 / 1000 / (C_W * m8)), "joule", masse=mg, n=n8, h=h8, wasser=m8) + " K.</p>")
    return {"seite": "energietransport", "titel": titel, "seiten": [s1, s2, s3], "loesung": loesung}


# ════════════════ Blatt 2: Energieumwandlungen ════════════════

H0, H1 = 1.5, 0.9          # Höhen vor und nach dem ersten Aufprall in m: 60 % der Energie bleiben


def abb_ball(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 32, 0, 2.5, 0, 1.6)
    t = a.gitter(0.5, 0.4, "Zeit in s", "Höhe in m", xfein=0.1, yfein=0.1, xstellen=1, ystellen=1)
    q = H1 / H0
    fall = math.sqrt(2 * H0 / G)
    halb1, halb2 = math.sqrt(2 * H1 / G), math.sqrt(2 * H1 * q / G)
    p = [(i / 30 * fall, H0 - G / 2 * (i / 30 * fall) ** 2) for i in range(31)]
    p += [(fall + halb1 + u * halb1, H1 - G / 2 * (u * halb1) ** 2) for u in [-1 + i / 20 for i in range(41)]]
    t.append(a.zug([(x, max(0, y)) for x, y in p], BLAU, 0.5, data_kurve="ball"))
    if loesung:
        m = fall + 2 * halb1 + halb2
        t.append(a.zug([(m + u * halb2, max(0, H1 * q - G / 2 * (u * halb2) ** 2)) for u in [-1 + i / 20 for i in range(41)]], ORANGE, 0.5, data_kurve="weiter"))
        t.append(text(a.X(m), a.Y(H1 * q) - 1.2, "0,54 m", 2.4, ORANGE, fett=True))
    return svg(76, 45, t, skala, data_abb="ball")


def abb_kaesten(loesung=False, skala=1.0):
    """Acht geteilte Kästen für die Verteilungen von drei Teilchen; im Lösungsblatt gefüllt."""
    t = []
    for k in range(8):
        x, y = 1 + (k % 8) * 21, 1
        t.append(kasten(x, y, 19, 12, SCHWARZ, "#ffffff", 0.3, 0.5))
        t.append(linie(x + 9.5, y, x + 9.5, y + 12, GRAU, 0.25, "1 0.8"))
        if loesung:
            for i in range(3):
                links = not (k >> i) & 1
                px, py = x + (4.75 if links else 14.25) + (i - 1) * 2.7, y + 6
                t.append(f'<circle cx="{f(px)}" cy="{f(py)}" r="1.25" fill="{[ORANGE, BLAU, GRUEN][i]}" data-teilchen="{k}-{i + 1}"/>')
                t.append(text(px, py + 3.6, str(i + 1), 2.0, GRAU))
    return svg(169, 14, t, skala, data_abb="kaesten")


E3, ETA3 = 800, 0.3


def abb_fluss(skala=1.0):
    """Energieflussbild, 1 mm Bandbreite sind 40 kJ."""
    k, y = 1 / 40, 7.0
    W = E3 * ETA3
    t = [kasten(3, y, 20, E3 * k, ORANGE, HEISS, 0.25, 0, data_band="zu"), kasten(23, y - 1.5, 18, E3 * k + 3, GRAU, "#e6eaee", 0.3, 1),
         kasten(41, y, 26, W * k, GRUEN, "#b9dfc6", 0.25, 0, data_band="W"), kasten(41, y + W * k, 20, (E3 - W) * k, ROT, "#f3c1bd", 0.25, 0, data_band="ab")]
    t += [text(13, y + 11, f"{E3} kJ", 2.8, ORANGE, fett=True), text(32, y + 11, "Maschine", 2.6), text(54, y + 4, f"Arbeit {de(W)} kJ", 2.4, GRUEN, fett=True), text(51, y + 14, "Abwärme", 2.4, ROT, fett=True)]
    return svg(70, 31, t, skala, data_abb="fluss")


ENTROPIE = [(900, 600, 300), (600, 400, 300), (600, 1000, 300)]
E5, TH5, TK5 = 1200, 800, 300


def abb_ts(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 36, 0, 2, 0, 1000)
    t = a.gitter(0.5, 200, "Entropie S in kJ/K", "Temperatur T in K", xfein=0.1, yfein=100, xstellen=1)
    if loesung:
        s = E5 / TH5
        t.append(rechteck(a, 0, s, TK5, TH5, GRUEN, "#b9dfc6", koerper="arbeit"))
        t.append(rechteck(a, 0, s, 0, TK5, ROT, "#f3c1bd", koerper="abwaerme"))
        t.append(text(a.X(s / 2), a.Y(550) + 0.8, "Arbeit 750 kJ", 2.6, GRUEN, fett=True))
        t.append(text(a.X(s / 2), a.Y(150) + 0.8, "Abwärme 450 kJ", 2.6, ROT, fett=True))
    return svg(76, 49, t, skala, data_abb="ts")


def abb_schleife(skala=1.0):
    a = Achsen(11, 5, 58, 25, 0.5, 2.5, 0, 5)
    t = a.gitter(0.5, 1, "Volumen V in l", "Druck p in bar", xfein=0.25, yfein=0.5, xstellen=1)
    vs = [1 + i / 50 for i in range(51)]
    p = [(v, 4 / v) for v in vs] + [(v, 2 / v) for v in vs[::-1]]
    t.append(a.zug(p + [p[0]], GRUEN, 0.5, data_kurve="schleife"))
    return svg(72, 38, t, skala, data_abb="schleife")


def abb_vergleich(loesung=False, skala=1.0):
    """Links die thermische Maschine, rechts die Wärmepumpe: dieselben Bänder (1 kWh = 4 mm), umgekehrte Richtung.

    Auf dem Arbeitsblatt fehlen je eine Zahl und alle Pfeile."""
    t, k = [], 4.0
    for x0, name, titel, fragt in ((0, "maschine", "Maschine", "unten"), (88, "pumpe", "Wärmepumpe", "oben")):
        rueck = name == "pumpe"
        t += [kasten(x0 + 2, 1, 50, 7, ORANGE, HEISS, 0.3, 1), kasten(x0 + 2, 47, 50, 7, BLAU, KALT, 0.3, 1),
              text(x0 + 27, 5.6, "heiße Seite" if not rueck else "warme Seite", 2.8, SCHWARZ), text(x0 + 27, 51.6, "kalte Seite", 2.8, SCHWARZ)]
        t += [kasten(x0 + 27 - 2 * k, 8, 4 * k, 13, ORANGE, "#f6d3b0", 0.25, 0, data_band=f"{name}-oben"), kasten(x0 + 27 - 1.5 * k, 34, 3 * k, 13, BLAU if rueck else ROT, "#dbe7ff" if rueck else "#f3c1bd", 0.25, 0, data_band=f"{name}-unten"),
              kasten(x0 + 41, 25.5, 24, k, GRUEN, "#b9dfc6", 0.25, 0, data_band=f"{name}-seite"), kasten(x0 + 13, 21, 28, 13, GRAU, "#e6eaee", 0.35, 1), text(x0 + 27, 28.5, titel, 2.8, SCHWARZ, fett=True)]
        zahl = lambda s, w_: f"{w_} kWh" if loesung or s != fragt else "? kWh"     # noqa: E731, B023
        t += [text(x0 + 37, 15.4, zahl("oben", 4), 2.8, ORANGE, fett=True, anker="start"), text(x0 + 35, 41.4, zahl("unten", 3), 2.8, BLAU if rueck else ROT, fett=True, anker="start"),
              text(x0 + 43, 23.8, "Strom 1 kWh" if rueck else "Arbeit 1 kWh", 2.8, GRUEN, fett=True, anker="start")]
        if loesung:
            hoch = ((x0 + 27, 19), (x0 + 27, 10)) if rueck else ((x0 + 27, 10), (x0 + 27, 19))
            tief = ((x0 + 27, 45), (x0 + 27, 36)) if rueck else ((x0 + 27, 36), (x0 + 27, 45))
            quer = ((x0 + 62, 27.5), (x0 + 44, 27.5)) if rueck else ((x0 + 44, 27.5), (x0 + 62, 27.5))
            for ort, (p, q) in (("oben", hoch), ("unten", tief), ("seite", quer)):
                t.append(pfeil(*p, *q, SCHWARZ, 0.6, data_weg=f"{name}-{ort}"))
    return svg(158, 55, t, skala, data_abb="vergleich")


def blatt2():
    titel = "Energieumwandlungen"
    begriffe = ["unumkehrbar", "innere Energie", "entwertet", "Zufall", "Verteilungen", "thermische Maschinen", "Arbeit", "Abwärme", "Entropie", "Kelvin", "heiße Seite", "kalte Seite", "Leistungszahl", "Umgebung"]
    l1 = Lueckentext(["Ein Vorgang, der von selbst nur in eine Richtung läuft, heißt ", (24, "unumkehrbar"), ". Dabei wird Energie zu ", (26, "innere Energie"), " der Umgebung. Sie ist nicht weg, aber ", (20, "entwertet"), "."], begriffe)
    l2 = Lueckentext(["Wo ein Teilchen gerade ist, bestimmt der ", (14, "Zufall"), ". Bei vielen Teilchen sind fast alle ", (24, "Verteilungen"), " ungefähr gleichmäßig."], begriffe)
    l3 = Lueckentext(["Dampfmaschine, Motor und Turbine sind ", (36, "thermische Maschinen"), ". Sie nehmen Energie auf, verrichten ", (14, "Arbeit"), " und geben den Rest als ", (18, "Abwärme"), " ab."], begriffe)
    l4 = Lueckentext(["Die Größe, die entstehen, aber nie verschwinden kann, heißt ", (18, "Entropie"), ". Man rechnet S = E : T mit T in ", (14, "Kelvin"), "."], begriffe)
    l5 = Lueckentext(["Der höchstmögliche Wirkungsgrad wächst, wenn die ", (22, "heiße Seite"), " heißer oder die ", (22, "kalte Seite"), " kälter wird."], begriffe)
    l6 = Lueckentext(["Wie viel Energie je kWh elektrischer Energie auf der warmen Seite ankommt, sagt die ", (24, "Leistungszahl"), ". Der größte Teil davon stammt aus der kalten ", (20, "Umgebung"), "."], begriffe)
    mb = 0.4
    n2 = 6
    eta3, el3 = 60, 3
    th5, tk5, tk5w = 150, 20, 5
    qh, lz, tw8, tk8 = 12000, 3.2, 40, 0
    tab4 = ('<table data-tabelle="entropie"><tr><th>E in kJ</th><th>heiß: T in K</th><th>kalt: T in K</th><th>S vorher in J/K</th><th>S nachher in J/K</th><th>neu in J/K</th></tr>'
            + "".join(f'<tr><td class="mitte">{e}</td><td class="mitte">{h}</td><td class="mitte">{k}</td><td class="leer"></td><td class="leer"></td><td class="leer"></td></tr>' for e, h, k in ENTROPIE) + "</table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6])
          + aufgabe(1, "Nur in eine Richtung", "sec-irreversibel",
                    teil("a", l1.blatt())
                    + '<div class="neben"><div>'
                    + teil("b", f"Abb. 1: Ein Ball mit {de(mb)} kg fällt aus {de(H0)} m Höhe und springt danach noch {de(H1)} m hoch. Berechne beide Lageenergien (g = 9,81 N/kg). Wie viel Prozent bleiben beim Aufprall? Wo ist der Rest?") + linien(4)
                    + teil("c", "Beim nächsten Aufprall bleibt derselbe Anteil. Wie hoch springt der Ball dann? Zeichne den Sprung ein.") + linien(2)
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_ball(), "Abb. 1: ein springender Ball") + "</div></div>"
                    + teil("d", "Welche Vorgänge sind unumkehrbar? Tinte verteilt sich in Wasser · ein Pendel schwingt fast ohne Reibung einmal hin und her · eine Kerze brennt ab · heiße Suppe kühlt ab. Begründe eine Antwort.") + linien(2))
          + aufgabe(2, "Der Zufall gibt die Richtung vor", "sec-zufall",
                    teil("a", "Drei Teilchen (1, 2, 3) sind in einem Kasten mit zwei Hälften. Zeichne in Abb. 2 alle möglichen Verteilungen. Wie wahrscheinlich ist „alle links“?") + figur(abb_kaesten(), "Abb. 2: ein Kasten für jede Verteilung") + linien(1)
                    + teil("b", f"Wie viele Verteilungen gibt es bei {n2} Teilchen? Wie wahrscheinlich ist dann „alle links“ (in Prozent)?") + linien(2)
                    + teil("c", l2.blatt()))
          + aufgabe(3, "Thermische Maschinen", "sec-maschinen",
                    '<div class="neben"><div>'
                    + teil("a", l3.blatt())
                    + teil("b", "Abb. 3: Wie groß ist die Abwärme? Berechne den Wirkungsgrad.") + linien(3)
                    + teil("c", f"Ein Gas-und-Dampf-Kraftwerk hat den Wirkungsgrad {eta3} %. Wie viel Energie muss man mit dem Gas zuführen, um {el3} kWh elektrische Energie zu bekommen? Wie viel Abwärme entsteht?") + linien(3)
                    + '</div><div style="flex: 0 0 70mm">' + figur(abb_fluss(), "Abb. 3: Energiefluss einer Maschine") + "</div></div>"))
    merke = ('<div class="merke"><p><b>Merke:</b> E<sub>zu</sub> = W + E<sub>ab</sub>, η = W : E<sub>zu</sub>. „Alle N Teilchen links“ ist eine von 2<sup>N</sup> gleich wahrscheinlichen Verteilungen. Entropie <span style="white-space: nowrap">S = E : T</span> mit T in Kelvin (0 °C ≈ 273 K); insgesamt nimmt sie nie ab. '
          'Höchstmöglicher Wirkungsgrad: η<sub>max</sub> = 1 − T<sub>k</sub> : T<sub>h</sub>. Wärmepumpe: Leistungszahl = Energie auf der warmen Seite : elektrische Energie, höchstens T<sub>h</sub> : (T<sub>h</sub> − T<sub>k</sub>).</p></div>')
    s2 = (aufgabe(4, "Entropie", "sec-entropie",
                    teil("a", "Energie fließt von heiß nach kalt. Berechne die Entropie S vorher und nachher und die neu entstandene Entropie.") + tab4
                    + teil("b", "Warum kann in der ersten Zeile die Energie nicht von selbst vom kalten in den heißen Körper zurückfließen?") + linien(4)
                    + teil("c", "Wann entsteht beim Energiefluss besonders wenig neue Entropie? Vergleiche die Zeilen 2 und 3.") + linien(3)
                    + teil("d", l4.blatt()))
          + aufgabe(5, "Der höchstmögliche Wirkungsgrad", "sec-grenze",
                    '<div class="neben"><div>'
                    + teil("a", f"Eine Maschine nimmt bei T<sub>h</sub> = {TH5} K die Energie E<sub>zu</sub> = {E5} kJ auf; die kalte Seite hat T<sub>k</sub> = {TK5} K. Berechne die zugeführte Entropie in kJ/K. Zeichne in Abb. 4 die Rechtecke für kleinste Abwärme und größte Arbeit. Wie viele kJ sind es?") + linien(4)
                    + teil("b", "Wie groß ist der höchstmögliche Wirkungsgrad dieser Maschine?") + linien(2)
                    + '</div><div style="flex: 0 0 76mm">' + figur(abb_ts(), "Abb. 4: Energie als Rechteck") + "</div></div>"
                    + teil("c", f"Ein Kraftwerk nutzt Dampf aus der Erde mit {th5} °C; gekühlt wird mit {tk5} °C. Berechne den höchstmöglichen Wirkungsgrad.") + linien(4)
                    + teil("d", f"Im Winter wird mit {tk5w} °C kaltem Flusswasser gekühlt. Wird der höchstmögliche Wirkungsgrad größer oder kleiner? Berechne ihn.") + linien(4)
                    + teil("e", l5.blatt()))
          + merke)
    s3 = (aufgabe(6, "Kühlschrank und Wärmepumpe", "sec-waermepumpe",
                    teil("a", "Abb. 5 zeigt eine thermische Maschine und eine Wärmepumpe. Zeichne in jedes Band einen Pfeil: Wohin fließt die Energie? Ergänze die beiden fehlenden Zahlen.") + figur(abb_vergleich(), "Abb. 5: Je breiter das Band, desto mehr Energie")
                    + teil("b", "Wie groß ist die Leistungszahl der Wärmepumpe in Abb. 5?") + linien(1)
                    + teil("c", f"Ein Haus braucht im Winter {gross(qh)} kWh, seine Wärmepumpe hat die Leistungszahl {de(lz)}. Wie viel elektrische Energie braucht sie, wie viel Energie kommt aus der Umgebung?") + linien(2)
                    + teil("d", f"Welche Leistungszahl ist bei {tw8} °C (Heizung) und {tk8} °C (draußen) höchstens möglich? Warum lohnt sich eine Heizung mit niedriger Temperatur?") + linien(3)
                    + teil("e", l6.blatt()))
          + aufgabe(7, "Finde den Fehler", "sec-irreversibel sec-zufall sec-maschinen sec-entropie sec-grenze sec-waermepumpe",
                    spalten(teil("a", "Simone: „Der Ball liegt still, seine Energie ist weg.“") + linien(2)
                    + teil("b", "Thomas: „Die Teilchen wollen sich verteilen.“") + linien(2)
                    + teil("c", "Petra: „Ein gut gedämmtes Kraftwerk hat keine Abwärme.“") + linien(2),
                    teil("d", "Michael: „Friert ein See zu, nimmt seine Entropie ab. Das ist verboten.“") + linien(2)
                    + teil("e", "Caroline rechnet für 400 °C und 20 °C: „η<sub>max</sub> = 1 − 20 : 400 = 95 %.“ Verbessere.") + linien(2)
                    + teil("f", "Johannes: „Aus 1 kWh Strom macht die Wärmepumpe 4 kWh. Sie erzeugt also Energie.“") + linien(2)))
          + aufgabe(8, "Der Stirlingmotor", "sec-stirling",
                    '<div class="neben"><div>' + teil("a", "Abb. 6 zeigt einen Umlauf im p-V-Diagramm. Ein Kästchen (0,25 l breit, 0,5 bar hoch) steht für 12,5 J. Zähle die Kästchen in der Schleife. Wie groß ist die Arbeit ungefähr?") + linien(2)
                    + '</div><div style="flex: 0 0 51mm">' + figur(abb_schleife(0.7), "Abb. 6: Schleife im p-V-Diagramm") + "</div></div>", optional=True)
          + nachschlagen([
              ("Lernpfad „Energieumwandlungen“, Abschnitte 1 bis 3", "– springender Ball, Teilchen im Kasten, Kreislauf der Maschine", None),
              ("Abschnitte 4 bis 7", "– Entropie, Rechtecke aus Temperatur und Entropie, Kühlschrank und Wärmepumpe; optional der Stirlingmotor", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    e0, e1 = mb * G * H0, mb * G * H1
    zeilen = "".join(f"<tr><td>{e} kJ, {h} K → {k} K</td><td>{w(e * 1000 / h, de(e * 1000 / h, 0), 's_vorher', E=e, T=h)}</td><td>{w(e * 1000 / k, de(e * 1000 / k, 0), 's_nachher', E=e, T=k)}</td>"
                     f"<td>{w(e * 1000 / k - e * 1000 / h, de(e * 1000 / k - e * 1000 / h, 0), 's_neu', E=e, Th=h, Tk=k)}</td></tr>" for e, h, k in ENTROPIE)
    S5 = E5 / TH5
    K = lambda c: c + 273     # noqa: E731 — wie auf der Seite gerundet
    e_c = 100 * (1 - K(tk5) / K(th5))
    e_w = 100 * (1 - K(tk5w) / K(th5))
    fehl = 100 * (1 - K(20) / K(400))
    opt = TA.OPTIONAL
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> ' + l1.loesung() + f". <b>b)</b> {de(mb)} · 9,81 · {de(H0)} J ≈ " + w(e0, de(e0), "lageenergie", masse=mb, h=H0) + f" J und {de(mb)} · 9,81 · {de(H1)} J ≈ " + w(e1, de(e1), "lageenergie", masse=mb, h=H1)
               + f" J. Es bleiben 0,9 : 1,5 = " + w(60, "60", "bleibt", h0=H0, h1=H1) + " %; der Rest ist innere Energie von Ball, Boden und Luft. "
               + "<b>c)</b> 0,9 m · 0,6 = " + w(H1 * H1 / H0, de(H1 * H1 / H0), "sprung", h0=H0, h1=H1) + " m. <b>d)</b> Alle außer dem Pendel. Zum Beispiel die Suppe: Von selbst fließt Energie nie aus der kühlen Luft zurück in die heiße Suppe.</p></div>"
               + '<div style="flex: 0 0 57mm">' + figur(abb_ball(True, 0.74), "orange: der nächste Sprung") + "</div></div>"
               + "<h2>Aufgabe 2</h2>" + figur(abb_kaesten(True, 0.95), "alle acht Verteilungen")
               + "<p><b>a)</b> Eine von 2 · 2 · 2 = " + w(8, "8", "verteilungen", N=3) + " Verteilungen: 1 : 8 = " + w(12.5, "12,5", "alle_links", N=3) + f" %. <b>b)</b> 2<sup>{n2}</sup> = " + w(2 ** n2, str(2 ** n2), "verteilungen", N=n2) + ", also 1 : 64 ≈ " + w(100 / 2 ** n2, de(100 / 2 ** n2, 1), "alle_links", N=n2)
               + f" %. <b>c)</b> {l2.loesung()}.</p>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> {l3.loesung()}. <b>b)</b> 800 kJ − 240 kJ = " + w(E3 * (1 - ETA3), de(E3 * (1 - ETA3), 0), "abwaerme", zu=E3, W=240) + " kJ; η = 240 : 800 = 0,3 = " + w(30, "30", "eta", zu=E3, W=240) + " %. "
               + f"<b>c)</b> {el3} kWh : 0,6 = " + w(el3 / (eta3 / 100), de(el3 / (eta3 / 100)), "zufuhr", el=el3, eta=eta3) + " kWh; Abwärme 5 kWh − 3 kWh = " + w(el3 / (eta3 / 100) - el3, de(el3 / (eta3 / 100) - el3), "zufuhr_ab", el=el3, eta=eta3) + " kWh.</p>"
               + '<h2>Aufgabe 4</h2><table><tr><th></th><th>vorher in J/K</th><th>nachher in J/K</th><th>neu in J/K</th></tr>' + zeilen + "</table>"
               + "<p><b>b)</b> Die Entropie müsste dabei von 3000 J/K auf 1500 J/K sinken. Entropie kann aber nicht verschwinden. <b>c)</b> Wenn beide Temperaturen nahe beieinander liegen: bei 400 K und 300 K nur 500 J/K, bei 1000 K und 300 K 1400 J/K. "
               + f"<b>d)</b> {l4.loesung()}.</p>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> S = 1200 kJ : 800 K = ' + w(S5, de(S5), "entropie", E=E5, T=TH5) + " kJ/K. Abwärme mindestens 300 K · 1,5 kJ/K = " + w(TK5 * S5, de(TK5 * S5, 0), "kleinste_abwaerme", E=E5, Th=TH5, Tk=TK5) + " kJ, Arbeit höchstens "
               + w(E5 - TK5 * S5, de(E5 - TK5 * S5, 0), "groesste_arbeit", E=E5, Th=TH5, Tk=TK5) + " kJ. <b>b)</b> 1 − 300 : 800 = 0,625 = " + w(100 * (1 - TK5 / TH5), de(100 * (1 - TK5 / TH5)), "eta_kelvin", Th=TH5, Tk=TK5) + " %. "
               + "<b>c)</b> 423 K und 293 K: 1 − 293 : 423 ≈ 0,307 = " + w(e_c, de(e_c, 1), "eta_celsius", th=th5, tk=tk5) + f" %. <b>d)</b> Größer: 1 − {K(tk5w)} : 423 ≈ 0,343 = " + w(e_w, de(e_w, 1), "eta_celsius", th=th5, tk=tk5w) + " %. "
               + f"<b>e)</b> {l5.loesung()}.</p></div>"
               + '<div style="flex: 0 0 54mm">' + figur(abb_ts(True, 0.7), "zusammen 1200 kJ") + "</div></div>"
               + '<h2>Aufgabe 6</h2><div class="neben"><div>'
               + "<p><b>a)</b> Maschine: von der heißen Seite hinein, " + w(3, "3", "rest_kalt", heiss=4, arbeit=1) + " kWh Abwärme zur kalten Seite. Wärmepumpe: alles umgekehrt, auf der warmen Seite kommen " + w(4, "4", "summe_warm", kalt=3, strom=1) + " kWh an. "
               + "<b>b)</b> 4 kWh : 1 kWh = " + w(4, "4", "leistungszahl", warm=4, strom=1, zwischen=("warm",)) + f". <b>c)</b> {gross(qh)} kWh : {de(lz)} = " + w(qh / lz, gross(qh / lz), "pumpe_el", Q=qh, lz=lz) + " kWh elektrisch, " + w(qh - qh / lz, gross(qh - qh / lz), "pumpe_um", Q=qh, lz=lz)
               + " kWh aus der Umgebung. <b>d)</b> 313 K : 40 K ≈ " + w(K(tw8) / (tw8 - tk8), de(K(tw8) / (tw8 - tk8), 1), "pumpe_max", th=tw8, tk=tk8) + f". Je kleiner der Temperaturunterschied, desto größer ist die mögliche Leistungszahl. <b>e)</b> {l6.loesung()}.</p></div>"
               + '<div style="flex: 0 0 82mm">' + figur(abb_vergleich(True, 0.51), "gleiche Bänder, umgekehrte Pfeile") + "</div></div>"
               + "<h2>Aufgabe 7</h2><p><b>a)</b> Sie steckt als innere Energie in Ball, Boden und Luft, ist aber entwertet (Abschnitt 1). <b>b)</b> Teilchen wollen nichts; fast alle Verteilungen sind ungefähr gleichmäßig (Abschnitt 2). "
               + "<b>c)</b> Die Entropie der zugeführten Energie muss mit der Abwärme hinaus, sonst läuft der Kreislauf nicht (Abschnitte 3 und 5). <b>d)</b> Ein einzelner Körper darf Entropie abgeben. Die kalte Luft nimmt mehr auf, die Summe wächst (Abschnitt 4). "
               + "<b>e)</b> Mit Kelvin: 1 − 293 : 673 ≈ 0,565 = " + w(fehl, de(fehl, 1), "eta_celsius", th=400, tk=20) + " % (Abschnitt 5). <b>f)</b> 3 der 4 kWh kommen aus der Umgebung, die Wärmepumpe holt sie nur ins Haus (Abschnitt 6).</p>"
               + f"<h2>Aufgabe 8 {opt}</h2><p><b>a)</b> Etwa 11 Kästchen, 11 · 12,5 J ≈ " + w(138, "138", "kaestchen", zwischen=("n",), n=11) + " J (genau gerechnet 139 J).</p>")
    return {"seite": "energieumwandlungen", "titel": titel, "seiten": [s1, s2, s3], "loesung": loesung}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-wt{k}.html", b["seiten"], False), (f"arbeitsblatt-wt{k}-loesung.html", [b["loesung"]], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "wt-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
