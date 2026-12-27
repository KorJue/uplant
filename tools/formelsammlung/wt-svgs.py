#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Wärmetransporte und ihre Beeinflussung“ (Physik, Klasse 10).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: Energieströme durch vier Wandstoffe, die Strahlungskurve, die zwei
gleich großen Flächen beim Mischen, das Abkühlen von Kannen, der springende Ball, 2 hoch N, der Energiefluss eines Kraftwerks, die
Entropie beim Energiestrom von warm nach kalt, die Rechtecke aus T und S, die Tabelle der Maschinen, die Schleife des Stirlingmotors und
die Bänder der Wärmepumpe, der Prozessor mit und ohne Kühlung. Das Skript prüft dabei, was die Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach
(wie kf-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 wt-svgs.py      schreibt wt-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

G = 9.81
LAMBDA = {"Kupfer": 380, "Stahl": 50, "Beton": 2, "Glas": 1, "Ziegel": 0.8, "Holz": 0.13, "Mineralwolle": 0.035, "ruhende Luft": 0.025}
WKAP = {"Wasser": 4.19, "Eis": 2.1, "Speiseöl": 2, "Luft": 1, "Aluminium": 0.9, "Sand": 0.84, "Eisen": 0.45, "Kupfer": 0.39, "Blei": 0.13}
UWERT = {"Fenster, eine Scheibe": 5.8, "Fenster, drei Scheiben": 0.8, "alte Ziegelwand": 1.6, "gedämmte Wand": 0.2}
MASCHINEN = [("Dampfmaschine von Watt", 100, 40, 3), ("Dampflokomotive", 350, 100, 10), ("Kernkraftwerk", 325, 30, 35), ("Kohlekraftwerk", 600, 30, 45), ("Gas-und-Dampf-Kraftwerk", 1500, 30, 62)]
HEISS, KALT, WAND = "#fcd5b5", "#cfe0ff", "#d9d3cb"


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


# ---------- Figur 1: drei Wege ----------

def fig_wege():
    B_, H_ = 300.0, 70.0
    setze_flaeche(B_, H_)
    t = []
    # Leitung: Teilchen am Platz, links schwingen sie weiter aus.
    t += [rect(4, 18, 12, 28, ORANGE, HEISS, 0.7), rect(84, 18, 12, 28, BLAU, KALT, 0.7), rect(16, 25, 68, 14, GRAU, "#e6eaee", 0.6)]
    for i in range(6):
        t.append(kreis((22 + 11.2 * i, 32), 3.2 + 1.6 * (1 - i / 5), GRAU, "none", 0.4))
        t.append(kreis((22 + 11.2 * i, 32), 2.6, ORANGE if i < 2 else VIOLETT if i < 4 else BLAU, ORANGE if i < 2 else VIOLETT if i < 4 else BLAU, 0.4))
    t.append(pfeil((32, 17), (68, 17), ORANGE))
    t.append(txt(50, 60, "Leitung", SCHWARZ, 6.4, 700))
    # Konvektion: Rundlauf über einem Heizkörper.
    t += [rect(112, 8, 76, 40, GRAU, "#f6f8fa", 0.7), rect(116, 32, 8, 14, ORANGE, HEISS, 0.7)]
    t += [pfeil((130, 40), (130, 16), ROT), pfeil((134, 14), (174, 14), ORANGE), pfeil((178, 16), (178, 40), BLAU), pfeil((174, 43), (134, 43), BLAU)]
    t.append(txt(150, 60, "Konvektion", SCHWARZ, 6.4, 700))
    # Strahlung: durch leeren Raum.
    t.append(kreis((214, 28), 10, "#d9a514", "#fbd75b", 0.7))
    t.append(kreis((290, 28), 6, BLAU, KALT, 0.7))
    for y in (20, 28, 36):
        t.append(polyline([(230 + k, y + 2.2 * math.sin(k * 0.7)) for k in range(0, 45)], ORANGE, 0.9))
        t.append(f'<path d="M 280 {y} l -5 -2.4 l 0 4.8 Z" fill="{ORANGE}"/>')
    t.append(txt(250, 60, "Strahlung", SCHWARZ, 6.4, 700))
    return svg(B_, H_, t)


# ---------- Figur 2: vier Wandstoffe ----------

def fig_wand():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    t = []
    X, Y = (lambda x: 8 + x), (lambda T: 62 - 2.1 * T)
    t.append(rect(42, 10, 44, 62, GRAU, WAND, 0.6))
    t.append(polyline([(8, Y(20)), (42, Y(20)), (86, Y(0)), (122, Y(0))], ORANGE, 1.6))
    t += [txt(22, Y(20) - 4, "20 °C", ORANGE, 6, 700), txt(106, Y(0) - 4, "0 °C", BLAU, 6, 700), txt(64, 82, "20 cm", SCHWARZ, 6)]
    P = {s: LAMBDA[s] * 20 / 0.2 for s in ("Beton", "Ziegel", "Holz", "Mineralwolle")}
    gleich(P["Beton"], 200, "Beton")
    gleich(P["Mineralwolle"], 3.5, "Mineralwolle")
    t.append(txt(146, 10, "Energiestrom durch 1 m²", GRAU, 5.8, 400, "start"))
    for i, (s, p) in enumerate(P.items()):
        y = 18 + 16 * i
        t.append(txt(184, y + 8, s, SCHWARZ, 6, 400, "end"))
        t.append(rect(188, y, p * 0.4, 10, ORANGE, "#f2c48f", 0.5))
        t.append(txt(191 + p * 0.4, y + 8, f"{zahl(p)} W", ORANGE, 6, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 3: Strahlungskurve ----------

strahlt = lambda c: 5.670374e-8 * (c + 273.15) ** 4     # noqa: E731


def fig_strahlung():
    B_, H_ = 300.0, 76.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 264, 46
    X, Y = (lambda x: x0 + (x + 20) / 60 * b), (lambda y: y0 + h - y / 600 * h)
    achsen(t, x0, y0, b, h, range(-20, 41, 10), range(0, 601, 200), X, Y, "ϑ in °C", "Strahlung in W je m²")
    t.append(polyline([(X(c), Y(strahlt(c))) for c in range(-20, 41)], ORANGE, 1.6))
    for c, soll in ((0, 316), (25, 448)):
        gleich(strahlt(c), soll, f"Strahlung bei {c} °C", 0.5)
        t.append(kreis((X(c), Y(soll)), 2.2, SCHWARZ, SCHWARZ, 0.4))
        t.append(txt(X(c) + 3, Y(soll) + 9, f"{c} °C: {soll}", SCHWARZ, 6, 700, "start"))
    return svg(B_, H_, t)


# ---------- Tabelle 4: Stoffwerte ----------

def tabelle_stoffe():
    reihe = lambda name, w: f"<tr><td class='l'>{name}</td>" + "".join(f"<td>{zahl(x)}</td>" for x in w.values()) + "</tr>"     # noqa: E731
    kopf = lambda erste, w: f"<tr><th>{erste}</th>" + "".join(f"<th>{n}</th>" for n in w) + "</tr>"     # noqa: E731
    return ("<div class='zwei'><table>" + kopf("Stoff", LAMBDA) + reihe("λ in W/(m·K)", LAMBDA) + "</table><table>" + kopf("Stoff", WKAP) + reihe("c in kJ/(kg·K)", WKAP) + "</table></div>")


def tabelle_u():
    return "<table><tr><th>Bauteil</th><th>U in W/(m²·K)</th></tr>" + "".join(f"<tr><td class='l'>{n}</td><td class='b'>{zahl(u)}</td></tr>" for n, u in UWERT.items()) + "</table>"


# ---------- Figur 6: Mischen ----------

def fig_mischen():
    B_, H_ = 300.0, 82.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 24, 12, 262, 52
    X, Y = (lambda x: x0 + x / 6 * b), (lambda y: y0 + h - y / 100 * h)
    C1, C2, T1, T2 = 4.19 * 0.5, 4.19 * 0.8, 90, 15
    Tm = (C1 * T1 + C2 * T2) / (C1 + C2)
    gleich(C1 * (T1 - Tm), C2 * (Tm - T2), "gleiche Flächen", 1e-6)
    achsen(t, x0, y0, b, h, range(0, 7, 2), range(0, 101, 20), X, Y, "c · m in kJ/K", "ϑ in °C")
    t.append(rect(X(0), Y(Tm), X(C1) - X(0), Y(0) - Y(Tm), ORANGE, HEISS, 0.7))
    t.append(rect(X(C1), Y(Tm), X(C2) - X(0), Y(0) - Y(Tm), BLAU, KALT, 0.7))
    t.append(f'<rect x="{f(X(0))}" y="{f(Y(T1))}" width="{f(X(C1) - X(0))}" height="{f(Y(Tm) - Y(T1))}" fill="#fff4e8" stroke="{ORANGE}" stroke-width="0.8" stroke-dasharray="3 2"/>')
    t.append(f'<rect x="{f(X(C1))}" y="{f(Y(Tm))}" width="{f(X(C2) - X(0))}" height="{f(Y(T2) - Y(Tm))}" fill="#d9f0e1" stroke="{GRUEN}" stroke-width="0.8" stroke-dasharray="3 2"/>')
    t.append(txt(X(C1 / 2), Y(68), "abgegeben", ORANGE, 6, 700))
    t.append(txt(X(C1 + C2 / 2), Y(27), "aufgenommen", GRUEN, 6, 700))
    t.append(txt(X(C1 + C2 / 2), Y(Tm) - 3, f"{de(Tm, 1)} °C", SCHWARZ, 6, 700))
    return svg(B_, H_, t)


# ---------- Figur 7: Kannen ----------

def fig_kanne():
    B_, H_ = 300.0, 68.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 24, 10, 266, 40
    X, Y = (lambda x: x0 + x / 12 * b), (lambda y: y0 + h - y / 100 * h)
    achsen(t, x0, y0, b, h, range(0, 13, 3), range(0, 101, 20), X, Y, "Zeit t in h", "ϑ in °C")
    t.append(lin((X(0), Y(20)), (X(12), Y(20)), GRAU, 0.7, "3 2"))
    for k, farbe, name, ort in ((1.4, ROT, "ohne alles", (1.7, 40)), (0.045, GRUEN, "Deckel, Vakuum, Spiegel", (3.0, 88))):
        t.append(polyline([(X(i / 10), Y(20 + 70 * math.exp(-k * i * 360 / 4190))) for i in range(0, 121)], farbe, 1.6))
        t.append(txt(X(ort[0]), Y(ort[1]), name, farbe, 6, 700, "start"))
    t.append(txt(X(12), Y(20) + 7, "Zimmer", GRAU, 5.6, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 8: Ball ----------

def fig_ball():
    B_, H_ = 300.0, 82.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 22, 14, 268, 50
    X, Y = (lambda x: x0 + x / 4 * b), (lambda y: y0 + h - y / 2 * h)
    achsen(t, x0, y0, b, h, range(0, 5), (0, 1, 2), X, Y, "Zeit t in s", "Höhe h in m")
    p, zeit, hoch = [], 0.0, 2.0
    fall = math.sqrt(2 * hoch / G)
    p += [(X(i / 20 * fall), Y(2 - G / 2 * (i / 20 * fall) ** 2)) for i in range(21)]
    zeit = fall
    for _ in range(9):
        hoch *= 0.55
        halb = math.sqrt(2 * hoch / G)
        p += [(X(zeit + halb + u * halb), Y(max(0, hoch - G / 2 * (u * halb) ** 2))) for u in [-1 + i / 10 for i in range(21)] if zeit + halb + u * halb <= 4]
        zeit += 2 * halb
    t.append(polyline(p, BLAU, 1.4))
    for n in range(3):
        oben = sum(2 * math.sqrt(2 * 2 * 0.55 ** k / G) for k in range(1, n)) + fall + (math.sqrt(2 * 2 * 0.55 ** n / G) if n else -fall)     # Zeit des n-ten höchsten Punkts
        t.append(txt(X(oben) + (14 if n == 0 else 0), Y(2 * 0.55 ** n) + (5 if n == 0 else -4), f"{de(9.81 * 0.55 ** n, 1)} J", ORANGE, 6, 700, "start" if n == 0 else "middle"))
    gleich(2 * 0.55, 1.1, "zweite Höhe", 1e-9)
    return svg(B_, H_, t)


# ---------- Tabelle 9: 2 hoch N ----------

def tabelle_zufall():
    zeilen = "".join(f"<tr><td>{n}</td><td>{s}</td><td class='b'>{p}</td></tr>" for n, s, p in
                     [(1, "2", "50 %"), (3, "8", "12,5 %"), (10, "1024", "≈ 0,098 %"), (20, "1.048.576", "≈ 1 : 1 Million"), (100, "≈ 1,27 · 10<sup>30</sup>", "nie zu erleben")])
    gleich(2 ** 3, 8, "8")
    gleich(2 ** 10, 1024, "1024")
    gleich(100 / 2 ** 10, 0.098, "10 Teilchen", 0.0005)
    gleich(2 ** 20, 1048576, "2 hoch 20")
    gleich(2 ** 100 / 1e30, 1.27, "2 hoch 100", 0.005)
    return "<table><tr><th>N Teilchen</th><th>Verteilungen 2<sup>N</sup></th><th>alle links</th></tr>" + zeilen + "</table>"


# ---------- Figur 10: Energiefluss ----------

def fig_maschine():
    B_, H_ = 300.0, 70.0
    setze_flaeche(B_, H_)
    E, eta, k = 500, 0.45, 0.096
    W = E * eta
    y, h = 12.0, E * k
    gleich(W + (E - W), E, "Bilanz")
    t = [rect(10, y, 80, h, ORANGE, "#f2c48f", 0.6), rect(90, y - 2, 62, h + 4, GRAU, "#e6eaee", 0.8, 1.0, 4),
         rect(152, y, 86, W * k, GRUEN, "#b9dfc6", 0.6), rect(152, y + W * k, 66, h - W * k, ROT, "#f3c1bd", 0.6)]
    t += [txt(50, y + h / 2 + 2, "500 kJ", ORANGE, 6.6, 700), txt(121, y + h / 2 + 2, "Maschine", SCHWARZ, 6.6, 700), txt(195, y + 13, "Arbeit", GRUEN, 6.4, 700),
          txt(242, y + 13, f"{zahl(W)} kJ", GRUEN, 6.4, 700, "start"), txt(185, y + 37, "Abwärme", ROT, 6.4, 700), txt(222, y + 37, f"{zahl(E - W)} kJ", ROT, 6.4, 700, "start")]
    t += [txt(50, 8, "von der heißen Seite", ORANGE, 5.6), txt(185, y + h + 8, "an die kalte Seite", ROT, 5.6)]
    return svg(B_, H_, t)


# ---------- Figur 11: Entropie ----------

def fig_entropie():
    B_, H_ = 300.0, 66.0
    setze_flaeche(B_, H_)
    t = [rect(40, 3, 48, 18, ORANGE, HEISS, 0.7, 1.0, 3), rect(212, 3, 48, 18, BLAU, KALT, 0.7, 1.0, 3), txt(64, 14, "600 K", SCHWARZ, 6.6, 700), txt(236, 14, "300 K", SCHWARZ, 6.6, 700),
         pfeil((94, 14), (206, 14), ORANGE), txt(150, 9, "Energie 600 kJ", ORANGE, 6.2, 700)]
    Sh, Sk, m = 600000 / 600, 600000 / 300, 0.075
    gleich(Sk - Sh, 1000, "neue Entropie")
    for y, name, S in ((27, "vorher (heiß)", Sh), (41, "danach (kalt)", Sk)):
        t.append(txt(66, y + 8, name, SCHWARZ, 5.8, 400, "end"))
        t.append(rect(70, y, S * m, 11, VIOLETT, "#d8c8f8", 0.6))
        t.append(txt(73 + S * m, y + 8, f"{zahl(S).replace('.', '')} J/K", VIOLETT, 6, 700, "start"))
    t.append(txt(150, 62, "neu entstanden: 1000 J/K", VIOLETT, 6.2, 700))
    return svg(B_, H_, t)


# ---------- Figur 12: Rechtecke T · S ----------

def fig_ts():
    B_, H_ = 300.0, 90.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 30, 14, 258, 58
    X, Y = (lambda x: x0 + x / 2 * b), (lambda y: y0 + h - y / 1000 * h)
    achsen(t, x0, y0, b, h, (0, 0.5, 1, 1.5, 2), (0, 250, 500, 750, 1000), X, Y, "Entropie S in kJ/K", "T in K", yt=lambda y: zahl(y).replace(".", ""))
    Th, Tk = 800, 300
    S = 1000 / Th
    t.append(rect(X(0), Y(Tk), X(S) - X(0), Y(0) - Y(Tk), ROT, "#f3c1bd", 0.7))
    t.append(rect(X(0), Y(Th), X(S) - X(0), Y(Tk) - Y(Th), GRUEN, "#b9dfc6", 0.7))
    gleich(Tk * S, 375, "Abwärme")
    gleich((Th - Tk) * S, 625, "Arbeit")
    t += [txt(X(S / 2), Y(550) + 2, "Arbeit 625 kJ", GRUEN, 6.6, 700), txt(X(S / 2), Y(150) + 2, "Abwärme 375 kJ", ROT, 6.6, 700),
          txt(X(S) + 3, Y(Th) + 5, "T<tspan font-size='4.6' dy='1.4'>h</tspan>", GRUEN, 6.4, 700, "start"), txt(X(S) + 3, Y(Tk) + 2, "T<tspan font-size='4.6' dy='1.4'>k</tspan>", ROT, 6.4, 700, "start")]
    return svg(B_, H_, t)


# ---------- Tabelle 13: Maschinen ----------

def tabelle_maschinen():
    r = []
    for name, h, k, eta in MASCHINEN:
        m = 100 * (1 - (k + 273.15) / (h + 273.15))
        assert eta < m, name
        r.append(f"<tr><td class='l'>{name}</td><td>{zahl(h).replace('.', '')} °C</td><td>{k} °C</td><td>{de(m, 0)} %</td><td class='b'>{eta} %</td></tr>")
    return "<table><tr><th>Maschine</th><th>heiß</th><th>kalt</th><th>höchstens</th><th>erreicht</th></tr>" + "".join(r) + "</table>"


# ---------- Figur 14: Stirling (optional) ----------

def fig_stirling():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 20, 14, 270, 52
    X, Y = (lambda x: x0 + (x - 0.5) / 2 * b), (lambda y: y0 + h - y / 5 * h)
    achsen(t, x0, y0, b, h, (0.5, 1, 1.5, 2, 2.5), range(0, 6), X, Y, "V in l", "p in bar")
    p = lambda T, V: T / 300 * 2 / V     # noqa: E731
    vs = [1 + i / 40 for i in range(41)]
    oben, unten = [(X(v), Y(p(600, v))) for v in vs], [(X(v), Y(p(300, v))) for v in vs]
    t.append('<path d="M ' + " L ".join(f"{f(a)} {f(c)}" for a, c in oben + unten[::-1]) + f' Z" fill="#d9f0e1" stroke="{GRUEN}" stroke-width="1.3"/>')
    A = sum((p(600, 1 + (i + 0.5) / 1000) - p(300, 1 + (i + 0.5) / 1000)) / 1000 for i in range(1000))
    gleich(A, 2 * math.log(2), "Fläche der Schleife", 1e-5)
    gleich(A * 100, 139, "139 J", 0.5)
    t += [txt(X(1.55), Y(3.3), "heiß: ausdehnen", ORANGE, 5.8, 700, "start"), txt(X(1.0), Y(0.55), "kalt: zusammendrücken", BLAU, 5.8, 700, "start"), txt(X(1.36), Y(2.1), "139 J", GRUEN, 6.6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 15: Wärmepumpe ----------

def fig_pumpe():
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    m, y = 11.0, 6.0
    t = [rect(20, y + m, 95, 3 * m, BLAU, KALT, 0.6), rect(75, y, 40, m, GRUEN, "#b9dfc6", 0.6), rect(180, y, 95, 4 * m, ORANGE, "#f2c48f", 0.6), rect(115, y - 3, 65, 4 * m + 6, GRAU, "#e6eaee", 0.8, 1.0, 4)]
    t += [txt(147.5, y + 2 * m + 2, "Wärmepumpe", SCHWARZ, 6.4, 700), txt(95, y + 8, "1 kWh", GRUEN, 6.2, 700), txt(67, y + 2.5 * m + 2, "3 kWh", BLAU, 6.4, 700), txt(227, y + 2 * m + 2, "4 kWh", ORANGE, 6.4, 700),
          txt(67, 60, "kalte Umgebung", BLAU, 5.6), txt(227, 60, "warme Heizung", ORANGE, 5.6), txt(71, y + 8, "elektrisch", GRUEN, 5.6, 400, "end")]
    return svg(B_, H_, t)


# ---------- Figur 16: Kühlen ----------

def fig_kuehlen():
    B_, H_ = 300.0, 86.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 262, 56
    X, Y = (lambda x: x0 + x / 30 * b), (lambda y: y0 + h - y / 120 * h)
    achsen(t, x0, y0, b, h, range(0, 31, 5), range(0, 121, 20), X, Y, "t in min", "ϑ in °C")
    t.append(lin((X(0), Y(100)), (X(30), Y(100)), GRAU, 0.8, "4 3"))
    # Prozessor mit 65 W in Luft von 20 °C, Sekunde für Sekunde wie auf der Seite; an der Grenze drosselt er sich.
    for name, R, C, farbe, yt in (("ohne Kühlkörper", 8, 20, ROT, 106), ("Kühlkörper", 1, 400, ORANGE, 65), ("mit Lüfter", 0.4, 400, BLAU, 51)):
        T, p = 20.0, [(0, 20.0)]
        for s in range(1, 1801):
            T = min(100.0, T + (65 - (T - 20) / R) / C)
            if s <= 60 or s % 20 == 0:
                p.append((s / 60, T))
        gleich(T, min(100, 20 + R * 65), name, 0.8)
        t.append(polyline([(X(x), Y(y)) for x, y in p], farbe, 1.5))
        t.append(txt(X(29.5), Y(yt), name, farbe, 6.2, 700, "end"))
    return svg(B_, H_, t)


# ---------- Die Zahlen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("%", "*0.01").replace("⁴", "**4")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


# (Rechnung wie im Text, Zeichen, Ergebnis, Toleranz) — Einheiten stehen im Text dahinter oder werden vorher entfernt.
RECHNUNGEN = [
    ("1200 · 3600", "=", "4.320.000", 1e-6), ("1,6 · 12 · 25", "=", "480", 1e-6), ("0,2 · 12 · 25", "=", "60", 1e-6),
    ("(448 − 316) · 1,8", "≈", "238", 0.5), ("2 · 2 · 2 · 2", "=", "16", 1e-9), ("313 : 293", "≈", "1,068", 0.0005), ("1,068⁴", "≈", "1,30", 0.005),
    ("4,19 · 1,5 · 85", "≈", "534", 0.5), ("(60 · 70 + 90 · 15) : 150", "=", "37", 1e-9),
    ("0,045 · 70", "=", "3,15", 1e-9), ("1,4 · 70", "=", "98", 1e-9),
    ("20 + 1 · 65", "=", "85", 1e-9), ("20 + 0,4 · 65", "=", "46", 1e-9),
    ("26 · 9,81 · 32", "≈", "8162", 0.5), ("8,162 : (4,19 · 6)", "≈", "0,325", 0.0005),
    ("0,5 · 9,81 · 2", "=", "9,81", 1e-9), ("9,81 · 0,55", "≈", "5,40", 0.005),
    ("0,45 · 500", "=", "225", 1e-9), ("500 − 225", "=", "275", 1e-9),
    ("100.000 : 293", "≈", "341", 0.5), ("100.000 : 273", "≈", "366", 0.5), ("366 − 341", "=", "25", 1e-9),
    ("1 − 303 : 873", "≈", "0,653", 0.0005), ("1000 · 303 : 873", "≈", "347", 0.5),
    ("308 : 35", "=", "8,8", 1e-9), ("8000 : 4", "=", "2000", 1e-9),
]
DIREKT = [("4320 kJ", 1.2 * 3600, 4320, 1e-6), ("≈ 24 W", 0.18 * 132, 24, 0.5)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-wt-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle.replace("<sup>4</sup>", "⁴")).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) (?:kJ/\(kg·K\)|W/\(m²·K\)|W/m²|W/K|K/W|N/kg|kJ/K|J/K|J/s|kWh|°C|kJ|kg|m²|MJ|W|J|K|m|s)(?![\wäöü/(])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_wege, fig_wand, fig_strahlung, tabelle_stoffe, tabelle_u, fig_mischen, fig_kanne, fig_ball, tabelle_zufall, fig_maschine, fig_entropie, fig_ts, tabelle_maschinen, fig_stirling, fig_pumpe, fig_kuehlen]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "wt-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
