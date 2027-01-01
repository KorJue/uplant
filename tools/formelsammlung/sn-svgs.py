#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Sensoren im Alltag“ (Physik, Klasse 10).

Jede Figur wird aus denselben Modellwerten gerechnet wie die Lernseiten: Hörbereiche auf der Zehnerleiter, die Signalkette, die Kennlinie
des Heißleiters (10 kΩ bei 25 °C), der Spannungsteiler mit drei festen Widerständen, zwei Schwellen an einer schwankenden Spannung, ein
abgetasteter Ton, Auslenkung und Spannung am Mikrofon, die Bahnen eines Touchscreens, die Zahl eines Pixels über der Belichtungszeit, der
Lagesensor in drei Stellungen, das Echo und die zwei Fehler eines Rauchmelders. Das Skript prüft dabei, was die Formelsammlung behauptet,
und rechnet die Zahlen im Text der Quelle nach (wie eb-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 sn-svgs.py      schreibt sn-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

U0 = 5.0
HB, HO, HV, HG, HR, HS = "#dbe5ff", "#fdebd2", "#eadfff", "#d9f0e1", "#f3c1bd", "#f4f6f8"


def ntc(t):
    """Heißleiter der Seite in kΩ: 10 kΩ bei 25 °C, B = 3950 K."""
    return 10 * math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15))


def zufall(startwert):
    """Derselbe Zufall wie auf der Seite (mulberry32): So stehen hier dieselben 70 Ereignisse."""
    a, m = startwert, 0xFFFFFFFF

    def mal(x, y):
        return (x * y) & m

    while True:
        a = (a + 0x6D2B79F5) & m
        t = mal(a ^ (a >> 15), a | 1)
        t = (t ^ (t + mal(t ^ (t >> 7), t | 61))) & m
        yield (t ^ (t >> 14)) / 4294967296


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


def zahl(x):
    """Kurz und deutsch: 0,035, 380, 4,19."""
    return de(x, 0) if x == int(x) else f"{x:g}".replace(".", ",")


def zahl4(x):
    """Vierstellig ohne Tausenderpunkt wie auf der Seite: 1024, aber 65.536."""
    return str(x) if x < 10000 else de(x)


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


def polygon(p, farbe, fuell, breite=0.6):
    return f'<path d="M {" L ".join(f"{f(float(x))} {f(float(y))}" for x, y in p)} Z" fill="{fuell}" stroke="{farbe}" stroke-width="{breite}"/>'


# ---------- Figur 1: Hörbereiche ----------

HOERER = (("Elefant", 16, 12000), ("Mensch", 20, 20000), ("Hund", 67, 45000), ("Fledermaus", 2000, 110000), ("Ultraschallsensor", 40000, 60000))


def fig_hoeren():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    x0, px = 62, 38.0
    X = lambda v: x0 + math.log10(v) * px     # noqa: E731
    t = []
    for k in range(7):
        t += [lin((X(10 ** k), 14), (X(10 ** k), 74), GITTER, 0.5), txt(X(10 ** k), 82, ("1 Hz", "10 Hz", "100 Hz", "1 kHz", "10 kHz", "100 kHz", "1 MHz")[k], GRAU, 5.4)]
    for g in (20, 20000):
        t.append(lin((X(g), 10), (X(g), 74), ROT, 0.8, "3 2"))
    for name, a, b in (("Infraschall", 1, 20), ("hörbar", 20, 20000), ("Ultraschall", 20000, 1e6)):
        t.append(txt((X(a) + X(b)) / 2, 8, name, SCHWARZ, 6, 700))
    for i, (name, a, b) in enumerate(HOERER):
        y = 17 + i * 11.4
        t += [rect(X(a), y, X(b) - X(a), 7.5, BLAU if "sensor" in name else ORANGE, HB if "sensor" in name else HO, 0.7), txt(x0 - 3, y + 6, name, SCHWARZ, 5.8, 400, "end")]
    return svg(B_, H_, t)


# ---------- Figur 2: Signalkette ----------

def fig_kette():
    B_, H_ = 300.0, 54.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, bsp, farbe, fuell) in enumerate((("Umwelt", "es wird wärmer", ORANGE, HO), ("Sensor", "Heißleiter", VIOLETT, HV), ("Übertragung", "Kabel", BLAU, HB), ("Verarbeitung", "Chip vergleicht", VIOLETT, HV), ("Ausgabe", "Heizung aus", GRUEN, HG))):
        x = 4 + i * 60.0
        t += [rect(x, 8, 48, 20, farbe, fuell, 0.9, 1.0, 3), txt(x + 24, 20.4, name, SCHWARZ, 6, 700), txt(x + 24, 38, bsp, farbe, 5.8, 700)]
        if i < 4:
            t.append(pfeil((x + 49, 18), (x + 59, 18), SCHWARZ, 0.9, 4))
    t.append(txt(150, 49, "Wandlung zum elektrischen Signal: Sensor. Wandlung zurück: Aktor.", GRAU, 5.8))
    return svg(B_, H_, t)


# ---------- Figur 3: Kennlinie des Heißleiters ----------

def fig_heissleiter():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 60
    X, Y = (lambda v: x0 + v / 100 * b), (lambda r: y0 + h - r / 35 * h)
    achsen(t, x0, y0, b, h, range(0, 101, 20), (0, 10, 20, 30), X, Y, "Temperatur ϑ in °C", "Widerstand R in kΩ")
    t.append(polyline([(X(v), Y(ntc(v))) for v in range(0, 101, 2)], VIOLETT, 1.6))
    gleich(ntc(30), 8.0, "30 °C", 0.05)
    t += [lin((X(0), Y(8)), (X(30), Y(8)), ROT, 0.8, "3 2"), lin((X(30), Y(8)), (X(30), Y(0)), ROT, 0.8, "3 2"), kreis((X(30), Y(ntc(30))), 2.0, ROT, ROT, 0.4), txt(X(30) + 5, Y(8) - 5, "8 kΩ → 30 °C", ROT, 6, 700, "start")]
    gleich(1 + 0.00385 * 100, 1.385, "Platin", 1e-9)
    t += [polyline([(X(0), Y(1)), (X(100), Y(1.385))], GRAU, 1.1), txt(X(99), Y(1.4) - 4, "Platindraht", GRAU, 5.6, 400, "end")]
    return svg(B_, H_, t)


def tabelle_heissleiter():
    W = (0, 10, 20, 30, 40, 50, 60, 80, 100)
    return "<table><tr><th>ϑ in °C</th>" + "".join(f"<td>{w}</td>" for w in W) + "</tr><tr><th><span class='gr'>R in kΩ</span></th>" + "".join(f"<td>{de(ntc(w), 1)}</td>" for w in W) + "</tr></table>"


# ---------- Figur 5: Spannungsteiler ----------

def teiler(rs, rf):
    return U0 * rf / (rs + rf)


def fig_teiler():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t = []
    # Schaltung links: R_S oben, R_F unten, Spannung U_A am festen Widerstand
    t += [lin((26, 10), (26, 18), SCHWARZ, 0.9), rect(20, 18, 12, 20, VIOLETT, HV, 0.9), lin((26, 38), (26, 50), SCHWARZ, 0.9), rect(20, 50, 12, 20, SCHWARZ, HS, 0.9), lin((26, 70), (26, 80), SCHWARZ, 0.9)]
    t += [txt(17, 30, "R<tspan font-size='4.4' dy='1.5'>S</tspan>", VIOLETT, 6.4, 700, "end"), txt(17, 62, "R<tspan font-size='4.4' dy='1.5'>F</tspan>", SCHWARZ, 6.4, 700, "end"), txt(26, 7, "5 V", ROT, 6, 700), txt(26, 88, "0 V", BLAU, 6, 700)]
    t += [lin((26, 44), (48, 44), SCHWARZ, 0.9), pfeil((48, 46), (48, 78), GRUEN, 1.1), txt(51, 63, "U<tspan font-size='4.4' dy='1.5'>A</tspan>", GRUEN, 6.4, 700, "start")]
    x0, y0, b, h = 92, 12, 190, 60
    X, Y = (lambda v: x0 + v / 100 * b), (lambda u: y0 + h - u / 5 * h)
    achsen(t, x0, y0, b, h, range(0, 101, 20), (0, 1, 2, 3, 4, 5), X, Y, "Temperatur ϑ in °C", "Ausgangssignal in V")
    for rf, farbe, w, dx, dy in ((1, GRAU, 62, 4, 10), (10, GRUEN, 27, 6, 9), (50, BLAU, 33, 4, 9)):
        t += [polyline([(X(v), Y(teiler(ntc(v), rf))) for v in range(0, 101, 2)], farbe, 1.5), txt(X(w) + dx, Y(teiler(ntc(w), rf)) + dy, f"{rf} kΩ", farbe, 6, 700, "start")]
    spanne = {rf: teiler(ntc(40), rf) - teiler(ntc(20), rf) for rf in (1, 2, 5, 10, 20, 50)}
    assert max(spanne, key=spanne.get) in (5, 10) and spanne[10] > 2 * spanne[1] and spanne[10] > 1.8 * spanne[50], spanne
    return svg(B_, H_, t)


# ---------- Figur 6: zwei Schwellen ----------

def fig_schwelle():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    x0, b = 24.0, 268.0
    X, Y = (lambda s: x0 + s / 100 * b), (lambda u: 60 - (u - 2) / 2.5 * 48)
    U = lambda s: 2.3 + 1.7 * s / 100 + 0.28 * math.sin(s / 4.2) + 0.12 * math.sin(s / 1.9)     # noqa: E731
    EIN, AUS = 3.3, 2.7
    t = [lin((x0, 60), (x0 + b, 60), SCHWARZ, 0.7), lin((x0, 10), (x0, 60), SCHWARZ, 0.7), txt(x0 + 2, 8, "Spannung", GRAU, 5.4, 400, "start"), txt(x0 + b, 81, "Zeit", GRAU, 5.4, 400, "end")]
    for u, name, farbe in ((EIN, "ein", ROT), (AUS, "aus", BLAU)):
        t += [lin((x0, Y(u)), (x0 + b, Y(u)), farbe, 0.8, "3 2"), txt(x0 - 3, Y(u) + 2, name, farbe, 5.8, 700, "end")]
    t.append(polyline([(X(s), Y(U(s))) for s in range(0, 101)], SCHWARZ, 1.2))

    def wechsel(ein, aus):
        z, n, seit = False, [], None
        for s in range(0, 1001):
            neu = U(s / 10) >= ein if not z else U(s / 10) >= aus
            if neu != z:
                n.append(s / 10)
            z = neu
        return n
    zwei, eine = wechsel(EIN, AUS), wechsel(EIN, EIN)
    assert len(zwei) == 1 and len(eine) >= 3, (zwei, eine)
    t += [rect(X(zwei[0]), 63, x0 + b - X(zwei[0]), 7, GRUEN, HG, 0.7), txt(x0, 69, "Lampe aus", GRAU, 5.8, 400, "start"), txt((X(zwei[0]) + x0 + b) / 2, 68.8, "Lampe an", GRUEN, 5.8, 700)]
    return svg(B_, H_, t)


# ---------- Figur 7: Abtasten ----------

def ton(t):
    return 2 + 1.1 * math.sin(2 * math.pi * 0.25 * t) + 0.7 * math.sin(2 * math.pi * 0.6 * t + 1)


def fig_abtasten():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 60
    X, Y = (lambda v: x0 + v / 10 * b), (lambda u: y0 + h - u / 4 * h)
    achsen(t, x0, y0, b, h, range(0, 11, 2), (0, 1, 2, 3, 4), X, Y, "Zeit in ms", "Spannung in V: 3 Bit, also 8 Stufen zu 0,5 V, 20 Messungen")
    gleich(4 / 2 ** 3, 0.5, "Stufenbreite")
    t.append(polyline([(X(v / 20), Y(ton(v / 20))) for v in range(0, 201)], GRAU, 1.0))
    p = []
    for i in range(20):
        z = math.floor(ton(i / 2) / 0.5)
        assert 0 <= z <= 7
        p += [(X(i / 2), Y((z + 0.5) * 0.5)), (X((i + 1) / 2), Y((z + 0.5) * 0.5))]
        t.append(kreis((X(i / 2), Y(ton(i / 2))), 1.2, ORANGE, ORANGE, 0.3))
    t.append(polyline(p, BLAU, 1.3))
    return svg(B_, H_, t)


def tabelle_bits():
    z = "".join(f"<tr><td>{n}</td><td>{zahl4(2 ** n)}</td><td>{stufe}</td></tr>" for n, stufe in ((3, "0,625 V"), (8, "19,5 mV"), (10, "4,88 mV"), (16, "0,076 mV")))
    for n, mv, tol in ((3, 625, 1e-9), (8, 19.5, 0.05), (10, 4.88, 0.005), (16, 0.076, 0.0005)):
        gleich(5000 / 2 ** n, mv, f"{n} Bit", tol)
    return f"<table><tr><th>Bit n</th><th>Stufen 2<sup>n</sup></th><th>Breite bei 0–5 V</th></tr>{z}</table>"


# ---------- Figur 9: Dehnungsmessstreifen ----------

def fig_dehnung():
    B_, H_ = 300.0, 46.0
    setze_flaeche(B_, H_)
    k = 1.2
    t = [rect(20, 10, 200, 12, VIOLETT, HV, 0.9), txt(120, 18.4, "R", VIOLETT, 6.4, 700), rect(20, 30, 200 * k, 12 / k, VIOLETT, HV, 0.9), txt(20 + 100 * k, 37.4, "1,2 · 1,2 · R = 1,44 · R", VIOLETT, 6.2, 700)]
    gleich(200 * k * 12 / k, 200 * 12, "gleiche Fläche im Bild")
    gleich(k * k, 1.44, "k²")
    t.append(txt(20, 7, "übertrieben: 1,2-mal so lang", GRAU, 5.6, 400, "start"))
    return svg(B_, H_, t)


# ---------- Figur 10: Mikrofon ----------

def fig_mikrofon():
    B_, H_ = 300.0, 80.0
    setze_flaeche(B_, H_)
    w, a = 2 * math.pi * 0.2, 3.0          # 200 Hz, 3 µm
    t, X = [], (lambda s: 26 + s / 10 * 250)
    Yx, Yu = (lambda x: 21 - x / 3 * 10), (lambda u: 54 - u / 4 * 11)
    hoch = a * w                            # µm/ms = mm/s → mV
    gleich(hoch, 3.77, "höchste Spannung", 0.005)
    for y in (21, 54):
        t += [lin((26, y), (276, y), SCHWARZ, 0.7)]
    for s in range(0, 11, 2):
        t += [lin((X(s), 69), (X(s), 71), SCHWARZ, 0.5), txt(X(s), 77, str(s), GRAU, 5.4)]
    t += [lin((26, 69), (276, 69), SCHWARZ, 0.5), txt(296, 77, "ms", GRAU, 5.4, 400, "end"), txt(28, 8, "Auslenkung x der Membran in µm (200 Hz)", ORANGE, 5.6, 700, "start"), txt(28, 39, "Spannung U in mV", BLAU, 5.6, 700, "start")]
    for y, v in ((Yx(3), "3"), (Yx(-3), "−3"), (Yu(hoch), "3,8"), (Yu(-hoch), "−3,8")):
        t.append(txt(23, y + 2, v, GRAU, 5.4, 400, "end"))
    t += [polyline([(X(s / 20), Yx(a * math.sin(w * s / 20))) for s in range(0, 201)], ORANGE, 1.4), polyline([(X(s / 20), Yu(hoch * math.cos(w * s / 20))) for s in range(0, 201)], BLAU, 1.4)]
    for s in (1.25, 3.75):
        gleich(hoch * math.cos(w * s), 0, "am Umkehrpunkt", 1e-9)
        t.append(lin((X(s), 10), (X(s), 69), ROT, 0.7, "3 2"))
    t.append(txt(X(3.75) + 4, 66, "Umkehrpunkt: U = 0", ROT, 5.8, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 11: Touchscreen ----------

def fig_touch():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 44
    X, Y = (lambda v: x0 + v / 50 * b), (lambda s: y0 + h - s / 100 * h)
    achsen(t, x0, y0, b, h, range(0, 51, 10), (0, 50, 100), X, Y, "Ort x in mm, eine Bahn alle 5 mm", "Signal der Bahnen, Finger bei 23 mm")
    L = [(o, round(100 * max(0, 1 - abs(o - 23) / 10))) for o in range(0, 51, 5)]
    L = [q for q in L if q[1] > 0]
    assert L == [(15, 20), (20, 70), (25, 80), (30, 30)], L
    gleich(sum(o * s for o, s in L) / sum(s for _, s in L), 23, "Ort")
    for o, s in L:
        t += [rect(X(o) - 7, Y(s), 14, Y(0) - Y(s), BLAU, HB, 0.8), txt(X(o), Y(s) - 2 if s < 25 else Y(s) + 7, str(s), BLAU, 6, 700)]
    t += [lin((X(23), 10), (X(23), Y(0)), ROT, 1.0), lin((X(0), Y(40)), (X(50), Y(40)), ORANGE, 0.8, "3 2"), txt(X(50), Y(40) - 3, "Schwelle 40", ORANGE, 5.8, 700, "end"), txt(X(23) + 4, 15, "x = 23 mm", ROT, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Figur 12: Kamera ----------

def fig_kamera():
    B_, H_ = 300.0, 71.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 41
    X, Y = (lambda v: x0 + v / 64 * b), (lambda z: y0 + h - z / 255 * h)
    achsen(t, x0, y0, b, h, (0, 16, 32, 48, 64), (0, 100, 200, 255), X, Y, "Belichtungszeit in ms", "Zahl des Pixels; Elektronen je ms: Sonne 6000, Himmel 470, Haus 150")
    Z = lambda r, v: min(10000, r * v) / 10000 * 255     # noqa: E731
    for name, r, farbe, v, dx, dy, anker in (("Sonne", 6000, ORANGE, 2.8, 0, 9, "start"), ("Himmel", 470, BLAU, 16, 6, 3, "start"), ("Haus", 150, GRUEN, 45, 2, 8, "start")):
        t.append(polyline([(X(v_ / 10), Y(Z(r, v_ / 10))) for v_ in range(0, 641, 2)], farbe, 1.5))
        t.append(txt(X(v) + dx, Y(Z(r, v)) + dy, name, farbe, 5.8, 700, anker))
    gleich(10000 / 470, 21.3, "Himmel voll", 0.05)
    assert Z(6000, 16) == 255 and Z(470, 16) < 255 and Z(470, 32) == 255
    return svg(B_, H_, t)


# ---------- Figur 13: Lagesensor ----------

def fig_lage():
    B_, H_ = 300.0, 76.0
    setze_flaeche(B_, H_)
    t = []
    for i, (w, name) in enumerate(((0, "hochkant"), (30, "30° gedreht"), (90, "quer"))):
        mx, my, c, s = 52 + i * 98, 30, math.cos(math.radians(w)), math.sin(math.radians(w))
        P = lambda x, y: (mx + x * c - y * s, my + x * s + y * c)     # noqa: E731,B023
        t.append(polygon([P(-13, -21), P(13, -21), P(13, 21), P(-13, 21)], SCHWARZ, HS, 1.0))
        kurz, lang = 9.81 * s, 9.81 * c
        q = P(kurz * 0.9, lang * 0.9)
        t += [kreis(P(0, 0), 5, GRAU, "none", 0.6), kreis(q, 5, VIOLETT, HV, 1.1), pfeil(q, (q[0], q[1] + 13), ROT, 1.1, 4.5)]
        t += [txt(mx, 64, name, SCHWARZ, 6, 700), txt(mx, 72, f"lang {de(lang, 1)}, kurz {de(kurz, 1)} µm", GRAU, 5.4)]
    gleich(9.81 * math.sin(math.radians(30)), 4.9, "30°", 0.01)
    gleich(9.81 * math.cos(math.radians(30)), 8.5, "30°", 0.01)
    return svg(B_, H_, t)


# ---------- Tabelle 14: Wetter ----------

def tabelle_wetter():
    T = ((12, 24, 1003, 0), (13, 25, 1002, 0.3), (14, 18, 1003, 5.8), (15, 15, 1005, 2.7), (16, 14, 1007, 0.8))
    return "<table><tr><th>Uhrzeit</th>" + "".join(f"<td>{h}</td>" for h, *_ in T) + "</tr><tr><th><span class='gr'>ϑ</span> in °C</th>" + "".join(f"<td>{x}</td>" for _, x, _, _ in T) + "</tr><tr><th><span class='gr'>p in hPa</span></th>" + "".join(f"<td>{p}</td>" for _, _, p, _ in T) + "</tr><tr><th>Regen in mm</th>" + "".join(f"<td>{zahl(r)}</td>" for *_, r in T) + "</tr></table>"


# ---------- Figur 15: Echo ----------

def fig_echo():
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    t = [rect(14, 16, 22, 24, SCHWARZ, HS, 1.0, 1.0, 3), txt(25, 12, "Sensor", SCHWARZ, 6, 700), rect(262, 8, 8, 42, SCHWARZ, "#c9d0d8", 0.8), txt(274, 32, "Wand", SCHWARZ, 6, 700, "start")]
    t += [pfeil((40, 20), (258, 20), ORANGE, 1.3), pfeil((258, 36), (40, 36), BLAU, 1.3), txt(150, 16, "Ruf: Weg s", ORANGE, 6, 700), txt(150, 32, "Echo: noch einmal der Weg s", BLAU, 6, 700)]
    gleich(343 * 0.01 / 2, 1.715, "10 ms")
    t.append(txt(150, 54, f"10 ms hin und zurück: s = 343 m/s · 0,01 s : 2 ≈ {de(343 * 0.01 / 2, 2)} m", SCHWARZ, 6, 700))
    return svg(B_, H_, t)


# ---------- Figur 16: zwei Fehler ----------

def ereignisse():
    r = zufall(2029)
    glocke = lambda: (sum(next(r) for _ in range(6)) - 3) / math.sqrt(0.5)     # noqa: E731
    lage = lambda m, s, z: math.floor(min(97, max(3, m + s * z)) + 0.5)     # noqa: E731
    h, b = [glocke() for _ in range(50)], [glocke() for _ in range(20)]
    return [lage(30, 13, z) for z in h], [lage(60, 15, z) for z in b]


def fig_alarm():
    B_, H_ = 300.0, 71.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 41
    X, Y = (lambda s: x0 + s / 100 * b), (lambda p: y0 + h - p / 100 * h)
    achsen(t, x0, y0, b, h, range(0, 101, 20), (0, 50, 100), X, Y, "Schwelle (Signal von 0 bis 100)", "Anteil der Fehler in %")
    H, B = ereignisse()
    fehl, ueber = (lambda s: 100 * sum(x >= s for x in H) / 50), (lambda s: 100 * sum(x < s for x in B) / 20)
    t += [polyline([(X(s), Y(fehl(s))) for s in range(5, 96)], ORANGE, 1.5), polyline([(X(s), Y(ueber(s))) for s in range(5, 96)], ROT, 1.5)]
    t += [txt(X(25), Y(80), "Fehlalarme", ORANGE, 6, 700, "start"), txt(X(66), Y(22), "übersehene Brände", ROT, 6, 700, "start")]
    assert not any(fehl(s) == 0 and ueber(s) == 0 for s in range(0, 101)), "Die Schwelle trennt fehlerfrei"
    return svg(B_, H_, t)


# ---------- Tabelle 17: Steckbrief ----------

def tabelle_wege():
    Z = (("1861", "Kontakt (Reis)", "Strom an oder aus"), ("1876", "Spule, Magnet (Bell)", "Magnetfeld, Spannung"), ("1878", "Kohlemikrofon", "Widerstand"), ("1916", "Kondensatormikrofon", "Abstand zweier Platten"), ("heute", "Mikrofon auf dem Chip", "wie 1916, dazu Wandler"))
    return "<table><tr><th>Jahr</th><th>Erfindung</th><th>ändert sich</th></tr>" + "".join(f"<tr><td>{a}</td><td class='l'>{b}</td><td class='l'>{c}</td></tr>" for a, b, c in Z) + "</table>"


# ---------- Rechnungen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("²", "**2").replace("½", "0.5").replace("√", "wurzel")
    assert re.fullmatch(r"(?:[0-9+\-*/(). ]|wurzel)+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {"wurzel": math.sqrt})


# (Rechnung wie im Text, ohne Einheiten; Zeichen, Ergebnis, Toleranz)
RECHNUNGEN = [
    ("1 : 25.000", "=", "0,00004", 1e-12), ("2 : 0,00025", "=", "8000", 1e-6),
    ("5 · 10 : 22,5", "≈", "2,22", 0.005), ("5 · 10 : 18", "≈", "2,78", 0.005), ("20 : 5 : 5", "=", "0,8", 1e-9), ("5 · 0,8 : 10,8", "≈", "0,37", 0.005), ("5 · 20 : 30", "≈", "3,33", 0.005),
    ("5 : 1024", "≈", "0,00488", 0.000005), ("2,22 : 5 · 1024", "≈", "454,7", 0.05), ("44.100 · 16", "=", "705.600", 1e-6), ("705.600 : 8", "=", "88.200", 1e-6), ("120 · 1,0005²", "≈", "120,12", 0.005),
    ("1 : 0,0025", "=", "400", 1e-9), ("15 · 20 + 20 · 70 + 25 · 80 + 30 · 30", "=", "4600", 1e-9), ("4600 : 200", "=", "23", 1e-9),
    ("470 · 16", "=", "7520", 1e-9), ("7520 : 10.000 · 255", "≈", "191,8", 0.05), ("4000 · 3000 · 3", "=", "36.000.000", 1e-6),
    ("300 : 10", "=", "30", 1e-9), ("58 · 0,1", "=", "5,8", 1e-9), ("5,8 · 120", "=", "696", 1e-9), ("(1011 − 1002) · 8", "=", "72", 1e-9),
    ("343 · 0,005 : 2", "≈", "0,86", 0.005), ("2 · 1,2 : 343", "≈", "0,007", 0.00005),
]
DIREKT = [("1 mg · 300 m/s² = 300 µN", 1e-6 * 300 * 1e6, 300, 1e-9), ("zwei Zehnerschritte heller als 10 lx", 10 * 10 * 10, 1000, 1e-9), ("um 0,1 % gedehnt: 0,2 % mehr Widerstand", 100 * (1.001 ** 2 - 1), 0.2, 0.001), ("1 Hz ist eine Schwingung je Sekunde", 1, 1, 0)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-sn-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) (?:µN/µm|hPa|kHz|Hz|kΩ|Ω|mm|mA|mV|m/s|ms|µm|µN|Bit|Byte|V|A|m|s|l)(?![\wäöü/(²])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_hoeren, fig_kette, fig_heissleiter, tabelle_heissleiter, fig_teiler, fig_schwelle, fig_abtasten, tabelle_bits, fig_dehnung, fig_mikrofon, fig_touch, fig_kamera, fig_lage, tabelle_wetter, fig_echo, fig_alarm, tabelle_wege]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "sn-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
