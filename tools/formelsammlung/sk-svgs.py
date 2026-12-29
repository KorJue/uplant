#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Gesetzmäßigkeiten im elektrischen Stromkreis“ (Physik, Klasse 10).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: ein Knoten mit drei Strömen, die Energie je Coulomb als Höhe, drei
Kennlinien, der spezifische Widerstand, Draht und Wand nebeneinander, die Leistung an zwei Heizdrähten, die Leiter der Körperströme,
Reihen- und Parallelschaltung als zusammengeschobene Drahtstücke, der Stromkreis in der Küche, eine gemischte Schaltung und der Widerstand
bei verschiedenen Temperaturen. Das Skript prüft dabei, was die Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach
(wie wt-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 sk-svgs.py      schreibt sk-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

RHO = {"Silber": 0.016, "Kupfer": 0.017, "Aluminium": 0.028, "Wolfram": 0.055, "Eisen": 0.1, "Konstantan": 0.5}
NETZ = 230
HB, HO, HV, HG, HR = "#dbe5ff", "#fdebd2", "#eadfff", "#d9f0e1", "#f3c1bd"


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


def zahl(x):
    """Kurz und deutsch: 0,035, 380, 4,19."""
    return de(x, 0) if x == int(x) else f"{x:g}".replace(".", ",")


def pfeil(p, q, farbe, breite=1.2, s=5.0):
    L = math.hypot(q[0] - p[0], q[1] - p[1])
    ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L
    fx, fy = q[0] - ux * s, q[1] - uy * s
    return lin(p, (fx, fy), farbe, breite) + f'<path d="M {f(q[0])} {f(q[1])} L {f(fx - uy * s * 0.45)} {f(fy + ux * s * 0.45)} L {f(fx + uy * s * 0.45)} {f(fy - ux * s * 0.45)} Z" fill="{farbe}"/>'


def achsen(t, x0, y0, b, h, xs, ys, X, Y, xname, yname, xt=zahl, yt=zahl):
    for y in ys:
        t.append(lin((x0, Y(y)), (x0 + b, Y(y)), GITTER, 0.5))
        t.append(txt(x0 - 3, Y(y) + 2, yt(y), GRAU, 5.4, 400, "end"))
    for x in xs:
        t.append(lin((X(x), y0 + h), (X(x), y0 + h + 2), SCHWARZ, 0.5))
        t.append(txt(X(x), y0 + h + 8, xt(x), GRAU, 5.4))
    t.append(lin((x0, y0 + h), (x0 + b, y0 + h), SCHWARZ, 0.7))
    t.append(lin((x0, y0), (x0, y0 + h), SCHWARZ, 0.7))
    t.append(txt(x0 + b, y0 + h + 15, xname, GRAU, 5.4, 400, "end"))
    t.append(txt(x0 + 2, y0 - 4, yname, GRAU, 5.4, 400, "start"))



# ---------- Schaltzeichen ----------

def zug(punkte, farbe=SCHWARZ, breite=0.9):
    return polyline(punkte, farbe, breite)


def bauteil(x, y, b, h, farbe, fuell, name=""):
    """Widerstand als Kästchen, Mitte (x|y); der Name steht darin."""
    return rect(x - b / 2, y - h / 2, b, h, farbe, fuell, 0.8) + (txt(x, y + 2.1, name, farbe, 6, 700) if name else "")


def batterie(x, y):
    """Quelle in einer senkrechten Leitung: langer Strich +, kurzer dicker Strich −."""
    return rect(x - 2, y - 2.2, 4, 4.4, "none", "#ffffff", 0) + lin((x - 7, y - 2.2), (x + 7, y - 2.2), SCHWARZ, 0.9) + lin((x - 4, y + 2.2), (x + 4, y + 2.2), SCHWARZ, 2.2) + txt(x + 11, y - 3, "+", SCHWARZ, 6, 700) + txt(x + 11, y + 7, "−", SCHWARZ, 6, 700)


def lampe(x, y, r=6):
    k = r * 0.7071
    return kreis((x, y), r, SCHWARZ, "#fff3c4", 0.8) + lin((x - k, y - k), (x + k, y + k), SCHWARZ, 0.7) + lin((x - k, y + k), (x + k, y - k), SCHWARZ, 0.7)


# ---------- Figur 1: Knoten ----------

def fig_knoten():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    I1, I2 = 0.3, 0.2
    I = I1 + I2
    gleich(I, 0.5, "Knotenregel")
    t = [zug([(24, 36), (24, 14), (90, 14)]), zug([(24, 46), (24, 70), (270, 70), (270, 42), (240, 42)]), batterie(24, 41)]
    t += [zug([(90, 14), (90, 42), (120, 42)]), zug([(120, 42), (120, 20), (240, 20), (240, 42)]), zug([(120, 42), (120, 60), (240, 60), (240, 42)])]
    t += [kreis((120, 42), 2.2, SCHWARZ, SCHWARZ, 0.4), kreis((240, 42), 2.2, SCHWARZ, SCHWARZ, 0.4), lampe(200, 20), lampe(200, 60)]
    # Pfeile in technischer Richtung; ihre Dicke gehört zur Stromstärke.
    for (p, q, i, name, ort) in (((44, 14), (74, 14), I, f"I = {zahl(I)} A", (59, 9)), ((136, 20), (166, 20), I1, f"I₁ = {zahl(I1)} A", (151, 14)), ((136, 60), (166, 60), I2, f"I₂ = {zahl(I2)} A", (151, 54)), ((236, 70), (206, 70), I, f"I = {zahl(I)} A", (221, 80))):
        t.append(pfeil(p, q, ORANGE, 0.8 + 4 * i, 7))
        t.append(txt(ort[0], ort[1], name, ORANGE, 6.2, 700))
    t.append(txt(116, 52, "Knoten", GRAU, 5.6, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 2: Spannung als Höhe ----------

def fig_hoehe():
    B_, H_ = 300.0, 78.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 262, 50
    U, U1, U2 = 9.0, 3.0, 6.0
    gleich(U1 + U2, U, "Maschenregel")
    X, Y = (lambda x: x0 + x / 10 * b), (lambda y: y0 + h - y / 9 * h)
    achsen(t, x0, y0, b, h, [], (0, 3, 6, 9), X, Y, "einmal um den Stromkreis", "Energie je Coulomb in J/C = V")
    t.append(polyline([(X(0), Y(0)), (X(0), Y(U)), (X(3), Y(U)), (X(3.6), Y(U2)), (X(6.2), Y(U2)), (X(7), Y(0)), (X(10), Y(0))], BLAU, 1.6))
    t += [pfeil((X(0.5), Y(0)), (X(0.5), Y(U)), GRUEN, 1.1), txt(X(0.7), Y(3.6), f"Quelle: U = {zahl(U)} V", GRUEN, 6, 700, "start")]
    t += [txt(X(3.55), Y(7.4), f"Bauteil 1: U₁ = {zahl(U1)} V", BLAU, 6, 700, "start"), txt(X(6.85), Y(3), f"Bauteil 2: U₂ = {zahl(U2)} V", BLAU, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Figur 3: Kennlinien ----------

def gluehlampe(U):
    return 0 if U == 0 else round(420 * (U / 12) ** 0.54)


def fig_kennlinie():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 236, 62
    X, Y = (lambda x: x0 + x / 12 * b), (lambda y: y0 + h - y / 600 * h)
    achsen(t, x0, y0, b, h, range(0, 13, 2), range(0, 601, 200), X, Y, "U in V", "I in mA")
    gleich(1000 * 12 / 20, 600, "20 Ω")
    gleich(1000 * 12 / 40, 300, "40 Ω")
    gleich(gluehlampe(12), 420, "Lampe 12 V")
    gleich(gluehlampe(1), 110, "Lampe 1 V", 0.5)
    t += [polyline([(X(0), Y(0)), (X(12), Y(600))], BLAU, 1.5), polyline([(X(0), Y(0)), (X(12), Y(300))], VIOLETT, 1.5)]
    t.append(polyline([(X(u / 10), Y(420 * (u / 120) ** 0.54)) for u in range(0, 121)], ORANGE, 1.5))
    t += [txt(X(12) + 3, Y(600) + 4, "Draht 20 Ω", BLAU, 6, 700, "start"), txt(X(12) + 3, Y(420) + 2, "Glühlampe", ORANGE, 6, 700, "start"), txt(X(12) + 3, Y(300) + 2, "Draht 40 Ω", VIOLETT, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Tabelle 4: spezifischer Widerstand ----------

def tabelle_rho():
    # zwei Paare nebeneinander: In der schmalen Spalte passen sechs Spalten nicht hinein.
    n = list(RHO.items())
    return "<table><tr>" + "<th>Material</th><th><span class='gr'>ρ</span> in Ω·mm²/m</th>" * 2 + "</tr>" + "".join("<tr>" + "".join(f"<td class='l'>{a}</td><td>{zahl(r)}</td>" for a, r in (n[i], n[i + 3])) + "</tr>" for i in range(3)) + "</table>"


# ---------- Figur 5: Draht und Wand ----------

def fig_draht_wand():
    B_, H_ = 300.0, 66.0
    setze_flaeche(B_, H_)
    t = [rect(20, 20, 96, 16, BLAU, HB, 0.8), pfeil((26, 28), (110, 28), ORANGE, 1.6, 7)]
    t += [lin((20, 42), (116, 42), GRAU, 0.6), txt(68, 50, "Länge l", GRAU, 6), txt(68, 14, "Querschnitt A, Material ρ", GRAU, 6), txt(68, 62, "I = U : R", ORANGE, 6.6, 700)]
    t += [rect(206, 8, 26, 44, GRAU, "#e7d9cc", 0.8), pfeil((190, 30), (248, 30), ORANGE, 1.6, 7)]
    t += [txt(184, 20, "20 °C", ROT, 6, 700, "end"), txt(254, 20, "0 °C", BLAU, 6, 700, "start"), txt(184, 44, "Fläche A, λ", GRAU, 6, 400, "end"), txt(238, 48, "Dicke d", GRAU, 6, 400, "start"), txt(219, 62, "P = ΔT : R", ORANGE, 6.6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 6: Leistung ----------

def fig_leistung():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 236, 58
    X, Y = (lambda x: x0 + x / 12 * b), (lambda y: y0 + h - y / 60 * h)
    achsen(t, x0, y0, b, h, range(0, 13, 2), range(0, 61, 20), X, Y, "U in V", "P in W")
    P = lambda u, r: u * u / r     # noqa: E731
    gleich(P(12, 2.4), 60, "2,4 Ω")
    gleich(P(12, 2.4) / P(6, 2.4), 4, "vierfach")
    for r, farbe in ((2.4, GRUEN), (4.8, VIOLETT)):
        t.append(polyline([(X(u / 10), Y(P(u / 10, r))) for u in range(0, 121)], farbe, 1.5))
        t.append(txt(X(12) + 3, Y(P(12, r)) + 3, f"R = {zahl(r)} Ω", farbe, 6, 700, "start"))
    for u in (6, 12):
        t.append(kreis((X(u), Y(P(u, 2.4))), 2.2, SCHWARZ, SCHWARZ, 0.4))
    t.append(txt(X(6) - 4, Y(P(6, 2.4)) - 4, f"6 V: {zahl(P(6, 2.4))} W", SCHWARZ, 6, 700, "end"))
    t.append(txt(X(12) + 4, Y(60) - 5, f"12 V: {zahl(P(12, 2.4))} W, das Vierfache", SCHWARZ, 6, 700, "end"))
    return svg(B_, H_, t)


# ---------- Figur 7: Körperstrom auf der Zehnerleiter ----------

def fig_koerper():
    B_, H_ = 300.0, 66.0
    setze_flaeche(B_, H_)
    x0, b = 12.0, 272.0
    X = lambda mA: x0 + b * (math.log10(mA) + 1) / 4     # noqa: E731
    t = []
    for a, e, farbe, name in ((0.1, 0.5, "#e8f5ec", "nicht spürbar"), (0.5, 10, "#fff2cf", "Kribbeln, Schmerz"), (10, 50, "#fbd9b5", "Krampf"), (50, 1000, "#f3b9b4", "Lebensgefahr")):
        t.append(rect(X(a), 24, X(e) - X(a), 14, GRAU, farbe, 0.5))
        t.append(txt((X(a) + X(e)) / 2, 33, name, SCHWARZ, 5.6, 700))
    for m, name in ((0.1, "0,1 mA"), (1, "1 mA"), (10, "10 mA"), (100, "100 mA"), (1000, "1 A")):
        t += [lin((X(m), 38), (X(m), 42), SCHWARZ, 0.7), txt(X(m), 49, name, GRAU, 5.6, 400, "start" if m == 0.1 else "end" if m == 1000 else "middle")]
    werte = {"24 V trocken": 24 / 6000, "24 V nass": 24 / 3000, "230 V trocken": 230 / 2000, "230 V nass": 230 / 1000}
    gleich(1000 * werte["24 V trocken"], 4, "4 mA")
    gleich(1000 * werte["230 V nass"], 230, "230 mA")
    # Die oberen Namen stehen über ihrem Strich, die unteren rücken nach außen: Sonst liefe der Strich des Nachbarn hindurch.
    for (name, i), y, anker in zip(werte.items(), (15, 6, 6, 15), ("end", "middle", "middle", "start")):
        m = 1000 * i
        t += [lin((X(m), y + 2), (X(m), 24), SCHWARZ, 0.7), txt(X(m) + {"end": 3, "start": -3}.get(anker, 0), y, f"{name}: {zahl(m)} mA", SCHWARZ, 5.8, 700, anker)]
    t.append(txt(150, 61, "Jeder Strich ist zehnmal so viel wie der links davon.", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figuren 8 und 9: Reihe und parallel als Drahtstücke ----------

def fig_reihe():
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    a, c, k = 30, 60, 1.0
    t = [zug([(10, 20), (290, 20)]), bauteil(70, 20, a * k, 12, BLAU, HB), bauteil(170, 20, c * k, 12, ORANGE, HO)]
    t += [txt(70, 10, f"R₁ = {a} Ω", BLAU, 6, 700), txt(170, 10, f"R₂ = {c} Ω", ORANGE, 6, 700), txt(262, 14, "I überall gleich", GRAU, 5.6)]
    x = 150 - (a + c) * k / 2
    t += [zug([(10, 48), (290, 48)]), rect(x, 42, a * k, 12, BLAU, HB, 0.8), rect(x + a * k, 42, c * k, 12, ORANGE, HO, 0.8)]
    t.append(txt(150, 38, f"R = {a + c} Ω: Die Längen addieren sich.", VIOLETT, 6, 700))
    return svg(B_, H_, t)


def fig_parallel():
    B_, H_ = 300.0, 76.0
    setze_flaeche(B_, H_)
    a, c, k = 30.0, 60.0, 360.0
    R = 1 / (1 / a + 1 / c)
    gleich(R, 20, "Gesamtwiderstand", 1e-9)
    ha, hc = k / a, k / c
    gleich(ha + hc, k / R, "Querschnitte addieren sich", 1e-9)
    t = [zug([(8, 38), (20, 38)]), zug([(20, 38), (20, 22), (44, 22)]), zug([(20, 38), (20, 56), (44, 56)]), zug([(112, 22), (136, 22), (136, 38)]), zug([(112, 56), (136, 56), (136, 38)]), zug([(136, 38), (148, 38)])]
    t += [rect(44, 22 - ha / 2, 68, ha, BLAU, HB, 0.8), rect(44, 56 - hc / 2, 68, hc, ORANGE, HO, 0.8), kreis((20, 38), 2, SCHWARZ, SCHWARZ, 0.3), kreis((136, 38), 2, SCHWARZ, SCHWARZ, 0.3)]
    t += [txt(78, 12, f"R₁ = {zahl(a)} Ω", BLAU, 6, 700), txt(78, 68, f"R₂ = {zahl(c)} Ω", ORANGE, 6, 700)]
    t += [zug([(172, 38), (196, 38)]), zug([(264, 38), (290, 38)]), rect(196, 38 - (ha + hc) / 2, 68, ha, BLAU, HB, 0.8), rect(196, 38 - (ha + hc) / 2 + ha, 68, hc, ORANGE, HO, 0.8)]
    t += [txt(230, 22, f"R = {zahl(round(R, 6))} Ω", VIOLETT, 6, 700), txt(230, 58, "Querschnitte addieren sich.", VIOLETT, 6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 10: Küche ----------

def fig_haushalt():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    GERAETE = (("Wasserkocher", 2300, HB, BLAU), ("Toaster", 920, HG, GRUEN), ("Heizlüfter", 1840, HO, ORANGE))
    t, x0, b = [], 12.0, 272.0
    X = lambda i: x0 + i / 24 * b     # noqa: E731
    x = 0.0
    for name, P, fuell, farbe in GERAETE:
        i = P / NETZ
        t += [rect(X(x), 26, X(i) - X(0), 22, farbe, fuell, 0.8), txt(X(x + i / 2), 35, name, farbe, 6, 700), txt(X(x + i / 2), 44, f"{zahl(i)} A", farbe, 6, 700)]
        x += i
    gleich(x, 22, "Summe der Ströme")
    for i in range(0, 25, 4):
        t += [lin((X(i), 48), (X(i), 51), SCHWARZ, 0.6), txt(X(i), 59, str(i), GRAU, 5.6)]
    t += [lin((X(0), 48), (X(24), 48), SCHWARZ, 0.7), lin((X(16), 16), (X(16), 52), ROT, 1.4, "3 2"), txt(X(16), 12, "Sicherung: 16 A", ROT, 6.2, 700)]
    t.append(txt(X(24), 68, "Stromstärke in der gemeinsamen Leitung in A", GRAU, 5.6, 400, "end"))
    t.append(txt(X(0), 79, f"zusammen {zahl(x)} A: Die Sicherung schaltet ab.", ROT, 6.2, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 11: gemischte Schaltung ----------

def fig_gemischt():
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    R1, R2, R3 = 8, 20, 30
    R23 = R2 * R3 / (R2 + R3)
    gleich(R23, 12, "R23")
    t = [zug([(4, 30), (74, 30)]), zug([(74, 30), (74, 14), (132, 14), (132, 30)]), zug([(74, 30), (74, 46), (132, 46), (132, 30)]), zug([(132, 30), (142, 30)])]
    t += [bauteil(38, 30, 34, 12, BLAU, HB, f"{R1} Ω"), bauteil(103, 14, 34, 12, ORANGE, HO, f"{R2} Ω"), bauteil(103, 46, 34, 12, GRUEN, HG, f"{R3} Ω"), kreis((74, 30), 1.8, SCHWARZ, SCHWARZ, 0.3), kreis((132, 30), 1.8, SCHWARZ, SCHWARZ, 0.3)]
    t += [pfeil((146, 30), (158, 30), GRAU, 1), zug([(162, 30), (240, 30)]), bauteil(182, 30, 30, 12, BLAU, HB, f"{R1} Ω"), bauteil(220, 30, 30, 12, VIOLETT, HV, f"{zahl(R23)} Ω")]
    t += [pfeil((244, 30), (256, 30), GRAU, 1), zug([(260, 30), (298, 30)]), bauteil(279, 30, 28, 12, VIOLETT, HV, f"{zahl(R1 + R23)} Ω")]
    t.append(txt(150, 59, "erst die parallele Gruppe ersetzen, dann die Reihe", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 12: Widerstand und Temperatur ----------

def fig_temperatur():
    B_, H_ = 300.0, 78.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 24, 12, 232, 48
    X, Y = (lambda x: x0 + (x + 200) / 300 * b), (lambda y: y0 + h - y / 1.6 * h)
    achsen(t, x0, y0, b, h, range(-200, 101, 100), (0, 0.5, 1, 1.5), X, Y, "ϑ in °C", "R im Vergleich zu 20 °C")
    kupfer = lambda c: 1 + 0.0039 * (c - 20)     # noqa: E731
    gleich(kupfer(30) - 1, 0.04, "4 % je 10 °C", 0.002)
    t.append(polyline([(X(-200), Y(kupfer(-200))), (X(100), Y(kupfer(100)))], ORANGE, 1.5))
    t.append(txt(X(100) + 3, Y(kupfer(100)) + 2, "Metall", ORANGE, 6, 700, "start"))
    heiss = [(c, math.exp(3950 * (1 / (c + 273.15) - 1 / 293.15))) for c in range(9, 101)]
    t.append(polyline([(X(c), Y(min(1.6, r))) for c, r in heiss], VIOLETT, 1.5))
    t.append(txt(X(100) + 3, Y(heiss[-1][1]) - 1, "Halbleiter", VIOLETT, 6, 700, "start"))
    supra = lambda c: (c + 273) / 293     # noqa: E731
    t.append(polyline([(X(-200), Y(0)), (X(-181), Y(0)), (X(-181), Y(supra(-181))), (X(100), Y(supra(100)))], GRUEN, 1.5))
    t.append(txt(X(-125), Y(0.1), "Supraleiter: ganz links ist er null", GRUEN, 5.8, 700, "start"))
    return svg(B_, H_, t)


# ---------- Rechnungen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("%", "*0.01").replace("⁴", "**4")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


# (Rechnung wie im Text, Zeichen, Ergebnis, Toleranz) — Einheiten stehen im Text dahinter oder werden vorher entfernt.
RECHNUNGEN = [
    ("6,2 − 0,4 − 0,1", "=", "5,7", 1e-9), ("6,2 · 60", "=", "372", 1e-9), ("12 − 5", "=", "7", 1e-9),
    ("1 : 0,11", "≈", "9,1", 0.05), ("12 : 0,42", "≈", "28,6", 0.05),
    ("0,017 · 50 : 1,5", "≈", "0,57", 0.005), ("0,57 · 10", "=", "5,7", 1e-9),
    ("2300 : 230", "=", "10", 1e-9), ("230 : 10", "=", "23", 1e-9), ("2300 · 180", "=", "414.000", 1e-6),
    ("230 : 1000", "=", "0,23", 1e-9), ("3000 − 2955", "=", "45", 1e-9),
    ("9 − 2", "=", "7", 1e-9), ("7 : 0,02", "=", "350", 1e-9),
    ("12 · 1,25", "=", "15", 1e-9), ("12 : 9,6", "=", "1,25", 1e-9), ("12 : 15", "=", "0,8", 1e-9),
    ("230 · 16", "=", "3680", 1e-9), ("0,017 · 30 : 1,5", "=", "0,34", 1e-9), ("230 : 0,34", "≈", "676", 0.5),
    ("8 + 12", "=", "20", 1e-9), ("12 : 20", "=", "0,6", 1e-9), ("12 − 4,8", "=", "7,2", 1e-9), ("8 · 0,6", "=", "4,8", 1e-9), ("7,2 : 20", "=", "0,36", 1e-9), ("7,2 : 30", "=", "0,24", 1e-9),
]
DIREKT = [("0,34 Ω · (16 A)² ≈ 87 W", 0.34 * 16 ** 2, 87, 0.5), ("414.000 J = 414 kJ", 414000 / 1000, 414, 1e-9), ("1,12 · 2 Ω = 2,24 Ω", 1.12 * 2, 2.24, 1e-9)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-sk-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) (?:Ω·mm²/m|mm²|mA|°C|kJ|kg|V|A|Ω|W|J|C|K|m|s)(?![\wäöü/(])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_knoten, fig_hoehe, fig_kennlinie, tabelle_rho, fig_draht_wand, fig_leistung, fig_koerper, fig_reihe, fig_parallel, fig_haushalt, fig_gemischt, fig_temperatur]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "sk-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
