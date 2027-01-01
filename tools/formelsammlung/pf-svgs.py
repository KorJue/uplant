#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Praxis und Forschung“ (Physik, Klasse 10).

Jede Figur wird aus denselben Modellwerten gerechnet wie die Lernseiten: die Zeigerskala im Messbereich 15 V, zufällige und systematische
Abweichungen, die Messreihe des Fadenpendels, die Ausgleichsgerade durch sechs Messpunkte, drei Zusammenhänge, der Stoß mit zwei
Messraten, die überdehnte Feder, der Auftrieb, die Solarzelle mit Streulicht, die Mischungstemperatur und die Fallbeschleunigung mit
dem Handy. Das Skript prüft dabei, was die Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach (wie sn-svgs.py).
Stimmt etwas nicht, bricht es ab.

    python3 pf-svgs.py      schreibt pf-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

G = 9.81
HB, HO, HV, HG, HR, HS = "#dbe5ff", "#fdebd2", "#eadfff", "#d9f0e1", "#f3c1bd", "#f4f6f8"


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


def punkte(t, werte, farbe, r=1.9):
    t += [kreis(p, r, farbe, farbe, 0.4) for p in werte]


# ---------- Figur 1: Zeigerskala ----------

def fig_skala():
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    mx, my, R = 150, 128, 112
    P = lambda n, r: (mx + r * math.sin(math.radians(-50 + n * 100 / 30)), my - r * math.cos(math.radians(-50 + n * 100 / 30)))     # noqa: E731
    t = []
    for n in range(31):
        gross = n % 5 == 0
        t.append(lin(P(n, R), P(n, R - (9 if gross else 5)), SCHWARZ, 1.0 if gross else 0.6))
        if gross:
            t.append(txt(P(n, R + 6)[0], P(n, R + 6)[1] + 1, zahl(n * 15 / 30), SCHWARZ, 6, 700))
    gleich(14 * 15 / 30, 7, "Zeiger bei 14 Teilstrichen")
    t += [lin(P(14, 46), P(14, R - 1), ROT, 1.4), txt(20, 92, "Messbereich 15 V, 30 Teilstriche", SCHWARZ, 6, 700, "start"), txt(160, 92, "14 · 0,5 V = 7 V", ROT, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Tabelle 2: Vorsätze ----------

def tabelle_vorsaetze():
    V = (("G", "Giga", 9), ("M", "Mega", 6), ("k", "Kilo", 3), ("m", "Milli", -3), ("µ", "Mikro", -6), ("n", "Nano", -9))
    hoch = lambda e: f"10<sup>{'−' if e < 0 else ''}{abs(e)}</sup>"     # noqa: E731
    return ("<table><tr><th>Vorsatz</th>" + "".join(f"<td><b>{z}</b> {n}</td>" for z, n, _ in V) + "</tr><tr><th>heißt</th>"
            + "".join(f"<td>· {hoch(e)}</td>" for *_, e in V) + "</tr></table>")


# ---------- Figur 3: zwei Arten von Abweichungen ----------

ZUFAELLIG = (1.89, 1.95, 1.99, 2.02, 2.06, 2.15)


def fig_abweichung():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    t, X = [], (lambda v: 20 + (v - 1.6) / 0.7 * 260)
    m = sum(ZUFAELLIG) / 6
    gleich(m, 2.01, "Mittelwert der zufälligen Werte")
    for y, name, dv, farbe in ((26, "zufällig: streut nach beiden Seiten", 0.0, ORANGE), (56, "dazu systematisch: immer 0,2 s zu kurz", -0.2, VIOLETT)):
        t += [lin((20, y), (280, y), GITTER, 0.7), txt(20, y - 11, name, farbe, 6, 700, "start")]
        punkte(t, [(X(v + dv), y) for v in ZUFAELLIG], farbe, 2.4)
        t += [lin((X(m + dv), y - 6), (X(m + dv), y + 6), GRUEN, 1.6), txt(X(m + dv), y + 13, f"Mittelwert {de(m + dv, 2)} s", GRUEN, 5.8, 700)]
    t.append(lin((X(2.01), 8), (X(2.01), 74), ROT, 0.9, "3 2"))
    t.append(txt(X(2.01), 81, "wirklicher Wert 2,01 s", ROT, 6, 700))
    return svg(B_, H_, t)


# ---------- Figur 4: Messreihe des Pendels ----------

PENDEL = ((0.25, 1.01), (0.5, 1.42), (1, 2.01), (1.5, 2.46), (2, 2.84))


def fig_pendel():
    B_, H_ = 300.0, 98.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 68
    X, Y = (lambda v: x0 + v / 2.25 * b), (lambda v: y0 + h - v / 3 * h)
    achsen(t, x0, y0, b, h, (0, 0.5, 1, 1.5, 2), (0, 1, 2, 3), X, Y, "Länge l in m", "Schwingungsdauer T in s")
    for l, T in PENDEL:
        gleich(2 * math.pi * math.sqrt(l / G), T, f"Pendel {l} m", 0.011)
    t.append(polyline([(X(i / 50), Y(2 * math.pi * math.sqrt(i / 50 / G))) for i in range(5, 111)], GRUEN, 1.2))
    punkte(t, [(X(l), Y(T)) for l, T in PENDEL], ORANGE, 2.2)
    for l, T in (PENDEL[0], PENDEL[2]):
        t.append(txt(X(l) + 5, Y(T) + 7, f"{zahl(l)} m: {de(T, 2)} s", SCHWARZ, 6, 700, "start"))
    gleich(PENDEL[2][1] / PENDEL[0][1], 2, "viermal so lang, doppelte Dauer", 0.02)
    return svg(B_, H_, t)


# ---------- Figur 5: Ausgleichsgerade ----------

DRAHT = ((1, 21), (2, 38), (3, 62), (4, 79), (5, 101), (6, 119))


def fig_gerade():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 62
    X, Y = (lambda v: x0 + v / 7 * b), (lambda v: y0 + h - v / 140 * h)
    achsen(t, x0, y0, b, h, range(0, 8), (0, 40, 80, 120), X, Y, "Spannung U in V (eingestellt)", "Stromstärke I in mA (gemessen)")
    gleich(sum(abs(i - 20 * u) for u, i in DRAHT), 8, "Summe der Abstände von 20 mA/V")
    t.append(polyline([(X(0), Y(0)), (X(7), Y(140))], GRUEN, 1.4))
    t += [lin((X(1), Y(20)), (X(5), Y(20)), GRAU, 0.8, "3 2"), lin((X(5), Y(20)), (X(5), Y(100)), GRAU, 0.8, "3 2"), txt(X(3), Y(20) - 3, "4 V", BLAU, 6, 700), txt(X(5) + 4, Y(56), "80 mA", ORANGE, 6, 700, "start")]
    punkte(t, [(X(u), Y(i)) for u, i in DRAHT], ORANGE, 2.2)
    return svg(B_, H_, t)


# ---------- Figur 6: drei Zusammenhänge ----------

def fig_zusammenhang():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, fn, farbe, text) in enumerate((("proportional", lambda x: x, BLAU, "x doppelt: y doppelt"), ("antiproportional", lambda x: 1 / x, ORANGE, "x doppelt: y halb"), ("quadratisch", lambda x: x * x, GRUEN, "x doppelt: y viermal"))):
        x0, y0, b, h = 14 + i * 98, 14, 76, 44
        hoch = 4.0 if i == 2 else 2.0 if i == 1 else 2.2
        X, Y = (lambda v: x0 + v / 2.2 * b), (lambda v: y0 + h - v / hoch / 1.1 * h)     # noqa: B023
        t += [lin((x0, y0 + h), (x0 + b, y0 + h), SCHWARZ, 0.7), lin((x0, y0), (x0, y0 + h), SCHWARZ, 0.7), txt(x0 + b, y0 + h + 7, "x", GRAU, 5.6, 400, "end"), txt(x0 - 3, y0 + 4, "y", GRAU, 5.6, 400, "end")]
        t.append(polyline([(X(v / 50), Y(fn(v / 50))) for v in range(25 if i == 1 else 0, 105)], farbe, 1.4))
        for v in (1, 2):
            t += [lin((X(v), Y(0)), (X(v), Y(fn(v))), GRAU, 0.5, "2 2"), lin((X(0), Y(fn(v))), (X(v), Y(fn(v))), GRAU, 0.5, "2 2")]
        punkte(t, [(X(v), Y(fn(v))) for v in (1, 2)], farbe, 1.9)
        t += [txt(x0 + b / 2, 8, name, farbe, 6.2, 700), txt(x0 + b / 2 - 4, y0 + h + 13, text, SCHWARZ, 5.6)]
    return svg(B_, H_, t)


# ---------- Figur 7: Messrate ----------

def stoss(ms):
    return 200 * math.sin(math.pi * (ms - 24) / 10) if 24 < ms < 34 else 0.0


def fig_messrate():
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    t = []
    for i, (rate, farbe) in enumerate(((200, ROT), (1000, GRUEN))):
        x0, y0, b, h = 24 + i * 146, 14, 120, 58
        X, Y = (lambda ms: x0 + (ms - 14) / 30 * b), (lambda F: y0 + h - F / 220 * h)     # noqa: B023
        t += [lin((x0, y0 + h), (x0 + b, y0 + h), SCHWARZ, 0.7), lin((x0, y0), (x0, y0 + h), SCHWARZ, 0.7), txt(x0 - 3, Y(200) + 2, "200 N", GRAU, 5.2, 400, "end")]
        for ms in (14, 24, 34, 44):
            t += [lin((X(ms), y0 + h), (X(ms), y0 + h + 2), SCHWARZ, 0.5), txt(X(ms), y0 + h + 8, f"{ms} ms" if ms == 44 else str(ms), GRAU, 5.2)]
        t.append(polyline([(X(14 + s / 5), Y(stoss(14 + s / 5))) for s in range(151)], GRAU, 0.9))
        dt = 1000 // rate
        p = [(ms, stoss(ms)) for ms in range(2, 60, dt) if 14 <= ms <= 44]
        n = sum(24 < ms < 34 for ms, _ in p)
        hoechst = round(max(F for _, F in p))
        assert (rate, n, hoechst) in ((200, 2, 162), (1000, 9, 200)), (rate, n, hoechst)
        t.append(polyline([(X(ms), Y(F)) for ms, F in p], farbe, 1.1))
        punkte(t, [(X(ms), Y(F)) for ms, F in p], farbe, 1.5)
        t += [txt(x0 + b / 2, 8, f"{zahl4(rate)} Messwerte je Sekunde", farbe, 6, 700), txt(x0 + b / 2, y0 + h + 17, f"größter Messwert: {hoechst} N", SCHWARZ, 5.8)]
    return svg(B_, H_, t)


# ---------- Tabelle 8: fairer Vergleich ----------

def tabelle_becher():
    Z = (("1", "ja", "200 ml", "Porzellan", "80 °C", ""), ("2", "<b>nein</b>", "200 ml", "Porzellan", "80 °C", "Hilft ein Deckel?"), ("3", "ja", "<b>100 ml</b>", "Porzellan", "80 °C", "Zählt die Menge?"),
         ("4", "ja", "200 ml", "<b>Thermo</b>", "80 °C", "Hilft ein Thermobecher?"), ("5", "ja", "200 ml", "Porzellan", "<b>60 °C</b>", "Zählt die Anfangstemperatur?"))
    for z in Z[1:]:
        assert sum("<b>" in q for q in z) == 1 and sum(a != b for a, b in zip(z[1:5], Z[0][1:5])) == 1
    return "<table><tr><th>Becher</th><th>Deckel</th><th>Menge</th><th>Sorte</th><th>am Anfang</th><th>Frage im Vergleich mit Becher 1</th></tr>" + "".join("<tr>" + "".join(f"<td>{q}</td>" for q in z[:5]) + f"<td class='l'>{z[5]}</td></tr>" for z in Z) + "</table>"


# ---------- Figur 9: Feder ----------

DEHNUNG = (0, 2, 4.1, 5.9, 8, 10.1, 12, 14.5, 18, 22.5)
ZURUECK = (4.5, 6.5, 8.6, 10.5, 12.4, 14.6, 16.5, 18.4, 20.5, 22.5)


def fig_feder():
    B_, H_ = 300.0, 98.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 68
    X, Y = (lambda F: x0 + F / 10 * b), (lambda s: y0 + h - s / 24 * h)
    achsen(t, x0, y0, b, h, range(0, 11, 2), (0, 6, 12, 18, 24), X, Y, "Kraft F in N", "Verlängerung s in cm")
    for F in range(7):
        gleich(DEHNUNG[F], 2 * F, f"Gesetz bis 6 N, {F} N", 0.11)
    gleich(DEHNUNG[9] - 18, ZURUECK[0], "bleibende Verlängerung")
    t.append(lin((X(0), Y(0)), (X(10), Y(20)), GRAU, 0.9, "3 2"))
    t += [polyline([(X(F), Y(s)) for F, s in enumerate(DEHNUNG)], ORANGE, 1.2), polyline([(X(F), Y(s)) for F, s in enumerate(ZURUECK)], ROT, 1.2)]
    punkte(t, [(X(F), Y(s)) for F, s in enumerate(DEHNUNG)], ORANGE, 2.0)
    punkte(t, [(X(F), Y(s)) for F, s in enumerate(ZURUECK)], ROT, 1.5)
    t += [lin((X(6), Y(0)), (X(6), Y(11)), VIOLETT, 0.8, "2 2"), txt(X(6) + 3, Y(3), "bis hier gilt F = D · s", VIOLETT, 6, 700, "start")]
    t += [txt(X(2.1), Y(11.5), "entlasten", ROT, 6, 700, "end"), txt(X(3.6), Y(4.4), "belasten", ORANGE, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Figur 10: Auftrieb ----------

def fig_auftrieb():
    B_, H_ = 300.0, 100.0
    setze_flaeche(B_, H_)
    FG, FA = round(0.27 * G, 2), round(0.1 * G, 2)
    t = []
    for i, (name, y) in enumerate((("in Luft", 40), ("in Wasser", 56))):
        mx = 60 + i * 130
        F = FG - i * FA
        t += [rect(mx - 24, 8, 48, 14, SCHWARZ, HS, 0.8, 1.0, 3), txt(mx, 17.6, f"{de(F, 2)} N", BLAU, 7, 700), lin((mx, 22), (mx, y), SCHWARZ, 0.8)]
        if i:
            t += [rect(mx - 46, 46, 92, 46, BLAU, HB, 0.7, 0.6), rect(mx - 11, y, 22, 22, BLAU, "#ffffff", 1.0)]
            t += [pfeil((mx + 18, y + 22), (mx + 18, y + 22 - FA * 14), GRUEN, 1.5), txt(mx + 24, y + 14, "F", GRUEN, 6.4, 700, "start") + txt(mx + 28, y + 16, "A", GRUEN, 4.6, 700, "start")]
        else:
            t.append(rect(mx - 11, y, 22, 22, BLAU, "#ffffff", 1.0))
        t.append(txt(mx + (0 if not i else -52), 76 if not i else 42, name, SCHWARZ, 6, 700, "middle" if not i else "start"))
    gleich(FG, 2.65, "Gewichtskraft 270 g")
    gleich(FA, 0.98, "Auftriebskraft 100 cm³")
    t += [txt(60, 88, "Aluminium, 100 cm³", GRAU, 5.6), txt(244, 30, f"{de(FG, 2)} N − {de(FG - FA, 2)} N", SCHWARZ, 6), txt(244, 38, f"= {de(FA, 2)} N", GRUEN, 6.4, 700)]
    return svg(B_, H_, t)


# ---------- Figur 11: Solarzelle ----------

def fig_solar():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 58
    X, Y = (lambda v: x0 + v / 11 * b), (lambda v: y0 + h - v / 140 * h)
    achsen(t, x0, y0, b, h, range(0, 11, 2), (0, 40, 80, 120), X, Y, "Breite des Lichtstreifens in cm", "Stromstärke in mA")
    breiten = [round(10 * math.cos(math.radians(w)), 1) for w in range(0, 91, 10)]
    t += [lin((X(0), Y(0)), (X(10), Y(120)), GRUEN, 1.2), lin((X(0), Y(12)), (X(10), Y(132)), ORANGE, 1.2)]
    punkte(t, [(X(v), Y(round(12 * v) + 12)) for v in breiten], ORANGE, 1.9)
    punkte(t, [(X(v), Y(round(12 * v))) for v in breiten], GRUEN, 1.9)
    t += [txt(X(4.7), Y(84), "angezeigt", ORANGE, 6, 700, "end"), txt(X(5.4), Y(46), "ohne 12 mA Streulicht", GRUEN, 6, 700, "start")]
    gleich((132 - 12) / (72 - 12), 2, "halbe Breite, halber Strom")
    return svg(B_, H_, t)


# ---------- Figur 12: Mischen ----------

def misch(mh, becher=0.0):
    return (mh * 80 + (200 + becher) * 20) / (mh + 200 + becher)


def fig_mischen():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 58
    X, Y = (lambda v: x0 + v / 320 * b), (lambda v: y0 + h - (v - 20) / 40 * h)
    achsen(t, x0, y0, b, h, range(0, 301, 50), (20, 30, 40, 50, 60), X, Y, "heißes Wasser von 80 °C in g, dazu 200 g von 20 °C", "Mischungstemperatur in °C")
    t += [polyline([(X(m), Y(misch(m))) for m in range(0, 321, 5)], GRUEN, 1.3), polyline([(X(m), Y(misch(m, 40))) for m in range(0, 321, 5)], BLAU, 1.1)]
    punkte(t, [(X(m), Y(misch(m, 40))) for m in range(50, 301, 50)], ORANGE, 2.0)
    gleich(misch(200), 50, "gleiche Massen")
    gleich(misch(200, 40), 47.3, "mit Becherglas", 0.05)
    t += [txt(X(190), Y(53), "nur das Wasser zählt", GRUEN, 6, 700, "end"), txt(X(160), Y(36), "Messwerte: das Becherglas zählt mit", BLAU, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Tabelle 13: Fachsprache ----------

def tabelle_sprache():
    Z = (("lässt viel durch", "hat einen kleinen Widerstand"), ("ist im Wasser leichter", "erfährt eine Auftriebskraft"), ("lässt Kälte rein", "Energie geht nach außen"), ("ist ausgeleiert", "über die Elastizitätsgrenze gedehnt"), ("kommt ungefähr hin", "weicht weniger ab als die Messunsicherheit"))
    return "<table><tr><th>Alltag</th><th>Protokoll</th></tr>" + "".join(f"<tr><td class='l'>{a}</td><td class='l'>{b}</td></tr>" for a, b in Z) + "</table>"


# ---------- Figur 14: Handy ----------

def fig_handy():
    B_, H_ = 300.0, 67.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, y, dt) in enumerate((("unten", 46, -1), ("auf halber Höhe", 28, 0), ("oben", 10, 1))):
        mx = 42 + i * 98
        fall = math.sqrt(2 * 2 / G)
        zeit = round(fall + dt * 2 / 343, 3)
        g = 2 * 2 / zeit ** 2
        gleich(g, (9.98, 9.80, 9.64)[i], f"g, Handy {name}", 0.011)
        t += [kreis((mx, 10), 4, VIOLETT, HV, 1.0), lin((mx, 15), (mx, 50), GRAU, 0.7, "2 2"), lin((mx - 18, 50), (mx + 44, 50), SCHWARZ, 0.8), rect(mx + 24, y - 6 + (-3 if i == 0 else 0), 6, 11, SCHWARZ, HS, 0.9, 1.0, 1)]
        t += [txt(mx + 13, 64, f"{name}: g ≈ {de(g, 2)}", GRUEN if i == 1 else ROT, 5.8, 700)]
    return svg(B_, H_, t)


# ---------- Rechnungen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("²", "**2").replace("½", "0.5").replace("√", "wurzel")
    assert re.fullmatch(r"(?:[0-9+\-*/(). ]|wurzel)+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {"wurzel": math.sqrt})


# (Rechnung wie im Text, ohne Einheiten; Zeichen, Ergebnis, Toleranz)
RECHNUNGEN = [
    ("15 : 30", "=", "0,5", 1e-12), ("14 · 0,5", "=", "7", 1e-12), ("0,25 : 7", "≈", "0,036", 0.0005),
    ("20,3 : 10", "=", "2,03", 1e-9), ("0,2 : 10", "=", "0,02", 1e-9), ("2 · 2,01", "=", "4,02", 1e-9),
    ("80 : 4", "=", "20", 1e-9), ("1 : 0,02", "=", "50", 1e-9), ("0,20 : 0,2²", "=", "5,0", 1e-9), ("0,78 : 0,4²", "≈", "4,9", 0.05),
    ("20 : 0,01", "=", "2000", 1e-9), ("6 : 12", "=", "0,5", 1e-9), ("9 : 0,5", "=", "18", 1e-9), ("22,5 − 18", "=", "4,5", 1e-9),
    ("0,2 · 9,81", "≈", "1,96", 0.005), ("5,20 − 1,96", "=", "3,24", 1e-9), ("132 − 12", "=", "120", 1e-9), ("72 − 12", "=", "60", 1e-9),
    ("(200 · 80 + 200 · 20) : 400", "=", "50", 1e-9), ("(200 · 80 + 240 · 20) : 440", "≈", "47,3", 0.05), ("4 : 0,639²", "≈", "9,80", 0.005),
]
DIREKT = [("0,00007 m = 7 · 10−5 m = 70 µm", 0.00007 * 1e6, 70, 1e-9), ("rund 4 %", 100 * 0.25 / 7, 4, 0.5), ("1,4 GW = 1.400.000.000 W", 1.4e9, 1400000000, 1e-3),
          ("viermal so lang, doppelt so lange", math.sqrt(4), 2, 1e-9), ("in 1 s läuft er 343 m", 343, 343, 1e-9)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-pf-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) (?:N/cm|N/kg|mA/V|cm³|°C|mA|kg|cm|V|A|m|s|g|N|Ω)(?![\wäöü/(²³])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_skala, tabelle_vorsaetze, fig_abweichung, fig_pendel, fig_gerade, fig_zusammenhang, fig_messrate, tabelle_becher, fig_feder, fig_auftrieb, fig_solar, fig_mischen, tabelle_sprache, fig_handy]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "pf-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
