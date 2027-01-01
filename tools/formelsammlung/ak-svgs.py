#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Akustische Phänomene“ (Physik, Klasse 7).

Jede Figur wird aus denselben Werten gerechnet wie die Lernseiten: Schwingungsbilder mit Amplitude und Dauer einer Schwingung, die Saite mit
Länge mal Frequenz = 6000, die vier Arten von Schall, Verdichtungen mit 34 cm je Millisekunde, Schallgeschwindigkeiten, das Echolot, der
Anteil nach jeder Reflexion, die Leiter der Hörbereiche, der Schallpegel, die erlaubte Hördauer und der Lärmschutz. Das Skript prüft dabei,
was die Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach (wie pf-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 ak-svgs.py      schreibt ak-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

HB, HO, HV, HG, HR, HS = "#dbe5ff", "#fdebd2", "#eadfff", "#d9f0e1", "#f3c1bd", "#f4f6f8"
V = {"Luft": 340, "Wasser": 1500, "Eisen": 5200}


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


def zahl(x):
    return de(x, 0) if x == int(x) else f"{x:g}".replace(".", ",")


def pfeil(p, q, farbe, breite=1.2, s=5.0):
    L = math.hypot(q[0] - p[0], q[1] - p[1])
    ux, uy = (q[0] - p[0]) / L, (q[1] - p[1]) / L
    fx, fy = q[0] - ux * s, q[1] - uy * s
    return lin(p, (fx, fy), farbe, breite) + f'<path d="M {f(q[0])} {f(q[1])} L {f(fx - uy * s * 0.45)} {f(fy + ux * s * 0.45)} L {f(fx + uy * s * 0.45)} {f(fy - ux * s * 0.45)} Z" fill="{farbe}"/>'


def welle(x):
    return math.sin(2 * math.pi * x)


# ---------- Figur 1: Schwingungsbild ----------

def fig_schwingungsbild():
    """200 Hz: eine Schwingung dauert 5 ms; Amplitude 0,4 mm."""
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    x0, b, my = 30, 250, 40
    X, Y = (lambda ms: x0 + ms / 15 * b), (lambda mm: my - mm * 62.5)
    t = [lin((x0, my), (x0 + b, my), GRAU, 0.6), lin((x0, 12), (x0, 76), SCHWARZ, 0.7), txt(x0 + 3, 9, "Auslenkung in mm", GRAU, 5.4, 400, "start")]
    for mm in (-0.4, 0, 0.4):
        t += [lin((x0 - 2, Y(mm)), (x0, Y(mm)), SCHWARZ, 0.5), txt(x0 - 4, Y(mm) + 2, de(mm, 1) if mm else "0", GRAU, 5.4, 400, "end")]
    for ms in range(0, 16, 5):
        t += [lin((X(ms), 76), (X(ms), 78), SCHWARZ, 0.5), txt(X(ms), 84, str(ms), GRAU, 5.4)]
    t += [lin((x0, 76), (x0 + b, 76), SCHWARZ, 0.7), txt(x0 + b, 91, "Zeit in ms", GRAU, 5.4, 400, "end")]
    t.append(polyline([(X(i / 20), Y(0.4 * welle(i / 20 / 5))) for i in range(301)], BLAU, 1.4))
    t += [pfeil((X(6.25), my), (X(6.25), Y(0.4)), ORANGE, 1.3), txt(X(7.1), 22, "Amplitude 0,4 mm", ORANGE, 6, 700, "start")]
    t += [lin((X(0), 71), (X(5), 71), VIOLETT, 1.2), lin((X(0), 68), (X(0), 74), VIOLETT, 0.9), lin((X(5), 68), (X(5), 74), VIOLETT, 0.9), txt(X(5) + 5, 74, "eine Schwingung: 5 ms", VIOLETT, 6, 700, "start")]
    gleich(1000 / 5, 200, "Frequenz zu 5 ms")
    return svg(B_, H_, t)


# ---------- Figur 2: laut, leise, hoch, tief ----------

def fig_laut_hoch():
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, a, n, farbe) in enumerate((("leise", 0.35, 3, ORANGE), ("laut", 1.0, 3, ORANGE), ("tief", 0.7, 2, VIOLETT), ("hoch", 0.7, 5, VIOLETT))):
        x0, b, my = 6 + i * 74, 66, 34
        t += [rect(x0, 12, b, 44, GITTER, "#ffffff", 0.6), lin((x0, my), (x0 + b, my), GITTER, 0.6), txt(x0 + b / 2, 8, name, farbe, 6.4, 700)]
        t.append(polyline([(x0 + b * s / 100, my - 19 * a * welle(n * s / 100)) for s in range(101)], farbe, 1.2))
    return svg(B_, H_, t)


# ---------- Tabelle 3: Saite ----------

def tabelle_saite():
    Z = ((60, 100), (40, 150), (30, 200), (20, 300))
    for l, fr in Z:
        gleich(l * fr, 6000, f"Saite {l} cm")
    return ("<table><tr><th>Länge in cm</th>" + "".join(f"<td>{l}</td>" for l, _ in Z) + "</tr><tr><th>Frequenz in Hz</th>" + "".join(f"<td>{fr}</td>" for _, fr in Z)
            + "</tr><tr><th>Länge · Frequenz</th>" + "".join(f"<td>{l * fr}</td>" for l, fr in Z) + "</tr></table>")


# ---------- Figur 4: vier Arten von Schall ----------

# dieselben Linien wie auf der Seite (schallentstehung.js)
def zufall(a):
    """Derselbe Zufallsgenerator mit festem Startwert wie in gemeinsam.js."""
    while True:
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = ((a ^ (a >> 15)) * (1 | a)) & 0xFFFFFFFF
        t = ((t + (((t ^ (t >> 7)) * (61 | t)) & 0xFFFFFFFF)) & 0xFFFFFFFF) ^ t
        yield ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296


_r = zufall(23)
WIRR = [(0.13 + 1.9 * next(_r), next(_r)) for _ in range(14)]


def wirr(t):
    return sum(welle(fr * t + p) for fr, p in WIRR) / 6


def knall(t):
    return 0.0 if t < 2 else 1.25 * math.exp(-(t - 2) / 2.2) * math.cos(2 * math.pi * 0.55 * (t - 2)) + 0.3 * math.exp(-(t - 2) / 2.2) * wirr(t)


def klang(t):
    return 0.55 * welle(0.2 * t) + 0.35 * welle(0.4 * t + 0.1) + 0.3 * welle(0.8 * t)


def fig_schallarten():
    B_, H_ = 300.0, 66.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, fn, text) in enumerate((("Ton", lambda x: 0.85 * welle(x / 2.5), "Stimmgabel"), ("Klang", klang, "Geige"), ("Geräusch", wirr, "Rascheln"), ("Knall", knall, "Ballon"))):
        x0, b, my = 6 + i * 74, 66, 33
        t += [rect(x0, 11, b, 44, GITTER, "#ffffff", 0.6), lin((x0, my), (x0 + b, my), GITTER, 0.6), txt(x0 + b / 2, 7.5, name, BLAU, 6.4, 700), txt(x0 + b / 2, 63, text, GRAU, 5.8)]
        w = [(s / 12.5, fn(s / 12.5)) for s in range(251)]
        assert max(abs(y) for _, y in w) < 1.6, name                # bleibt im Kasten
        t.append(polyline([(x0 + b * x / 20, my - 13.5 * y) for x, y in w], BLAU, 0.9))
    for x in range(40):
        gleich(klang(x / 4), klang(x / 4 + 5), "Klang wiederholt sich nach 5 ms", 1e-9)
    return svg(B_, H_, t)


# ---------- Figur 5: Sender, Träger, Empfänger ----------

def fig_traeger():
    B_, H_ = 300.0, 46.0
    setze_flaeche(B_, H_)
    t = []
    for i, (oben, unten, farbe, hell) in enumerate((("Sender", "Wecker, Stimme", ORANGE, HO), ("Schallträger", "Luft, Wasser, Holz", BLAU, HB), ("Empfänger", "Ohr, Mikrofon", VIOLETT, HV))):
        x = 6 + i * 102
        t += [rect(x, 8, 84, 30, farbe, hell, 0.9, 1.0, 4), txt(x + 42, 21, oben, farbe, 7, 700), txt(x + 42, 31, unten, SCHWARZ, 5.8)]
        if i:
            t.append(pfeil((x - 17, 23), (x - 1, 23), GRUEN, 1.4))
    return svg(B_, H_, t)


# ---------- Figur 6: Verdichtungen ----------

def fig_teilchen():
    """500 Hz, 5 ms nach dem Start: Verdichtungen bei 170, 102 und 34 cm."""
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    X = lambda cm: 24 + cm * 1.32     # noqa: E731
    t = [rect(12, 14, 5, 40, VIOLETT, HV, 0.9)]
    berge = [34 * (5 - 2 * n) for n in range(3)]
    assert berge == [170, 102, 34]
    for b in berge:
        t.append(rect(X(b) - 13, 12, 26, 44, GRUEN, HG, 0.7, 0.8))
    for z in range(5):
        for n in range(42):
            platz = 2 + n * 4.8 + (z % 2) * 2.4
            if platz > 205:
                continue
            # Teilchen vor der Verdichtung sind nach vorn, dahinter nach hinten ausgelenkt: an der Verdichtung rücken sie zusammen.
            aus = 0.0 if platz > 204 else 5.2 * math.sin(2 * math.pi * (170 - platz) / 68)
            t.append(kreis((X(platz + aus), 18 + z * 8), 1.3, BLAU, BLAU, 0.2))
    t += [txt(X(170), 9, "Verdichtung", GRUEN, 6, 700), txt(X(68 + 68), 9, "Verdünnung", GRAU, 6, 700)]
    t += [pfeil((X(102), 64), (X(170), 64), GRUEN, 1.2), txt(X(98), 66, "34 cm in jeder ms", GRUEN, 6, 700, "end")]
    return svg(B_, H_, t)


# ---------- Tabelle 7: Stoffe ----------

def tabelle_stoffe():
    return ("<table><tr><th>Stoff</th>" + "".join(f"<td>{n}</td>" for n in V) + "</tr><tr><th>Schallgeschwindigkeit</th>" + "".join(f"<td>{v} m/s</td>" for v in V.values())
            + "</tr><tr><th>Zeit für 1000 m</th>" + "".join(f"<td>{de(1000 / v, 2)} s</td>" for v in V.values()) + "</tr></table>")


# ---------- Figur 8: Echolot ----------

def fig_echo():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t = [rect(4, 22, 292, 56, BLAU, HB, 0.6, 0.8), rect(4, 78, 292, 12, GRAU, "#d5dae0", 0.6, 1.0)]
    t.append(f'<path d="M 40 15 L 116 15 L 106 26 L 50 26 Z" fill="{HO}" stroke="{ORANGE}" stroke-width="0.9"/>')
    t += [rect(66, 6, 22, 9, SCHWARZ, HS, 0.7), pfeil((68, 28), (68, 76), GRUEN, 1.6), pfeil((88, 76), (88, 28), ORANGE, 1.6), txt(62, 54, "hin 600 m", GRUEN, 6, 700, "end"), txt(94, 54, "zurück 600 m", ORANGE, 6, 700, "start")]
    gleich(1500 * 0.8, 1200, "Echolot")
    t += [txt(160, 42, "Echo nach 0,8 s", SCHWARZ, 6.4, 700, "start"), txt(160, 54, "1500 m/s · 0,8 s = 1200 m", SCHWARZ, 6.2, 400, "start"), txt(160, 66, "Tiefe: 1200 m : 2 = 600 m", VIOLETT, 6.4, 700, "start")]
    return svg(B_, H_, t)


# ---------- Figur 9: Reflexionen ----------

def fig_absorption():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, a, farbe) in enumerate((("glatter Beton", 0.04, GRAU), ("dünner Teppich", 0.18, ORANGE), ("Schaumstoff", 0.95, GRUEN))):
        x0, b, y0, h = 8 + i * 98, 88, 14, 46
        rest = 100.0
        t += [lin((x0, y0 + h), (x0 + b, y0 + h), SCHWARZ, 0.7), txt(x0 + b / 2, 8, name, farbe, 6.2, 700)]
        for n in range(5):
            hoehe = h * rest / 100
            t += [rect(x0 + 3 + n * 17, y0 + h - hoehe, 13, max(hoehe, 0.01), farbe, farbe, 0.4, 0.55), txt(x0 + 9.5 + n * 17, 68, str(n), GRAU, 5.4)]
            if n in (0, 1, 4):
                t.append(txt(x0 + 9.5 + n * 17, max(y0 + h - hoehe - 2, 13), zahl(round(rest, 1)) if rest >= 1 else "0", SCHWARZ, 5.2, 700, "middle", True))
            rest = round(rest * (1 - a), 1)
    return svg(B_, H_, t)


# ---------- Figur 10: Ohr ----------

def fig_ohr():
    B_, H_ = 300.0, 108.0
    setze_flaeche(B_, H_)
    w = lambda d, farbe, breite, fuell="none": f'<path d="{d}" fill="{fuell}" stroke="{farbe}" stroke-width="{breite}" stroke-linecap="round" stroke-linejoin="round"/>'     # noqa: E731
    t = [w("M 40 56 C 16 46 12 12 35 10 C 56 9 57 32 47 43 C 43 49 44 53 48 56 L 48 72 C 41 85 23 81 27 67 C 29 61 35 60 40 56 Z", ORANGE, 0.9, HO), rect(48, 53, 76, 17, ORANGE, HO, 0.9),
         w("M 124 49 Q 129 62 126 74", ROT, 2.4), w("M 127 61 L 138 49 L 147 55 L 143 60 M 147 55 L 160 61 M 160 56 L 160 66", GRAU, 2.2), w("M 163 61 C 172 39 208 36 211 61 C 213 83 180 85 180 64 C 180 50 200 50 200 63 C 200 72 189 72 189 64", VIOLETT, 4),
         w("M 208 49 C 225 36 242 40 262 28 M 210 53 C 227 42 244 46 264 35", BLAU, 1.3)]
    for n, x, y in ((1, 36, 96), (2, 86, 48), (3, 125, 84), (4, 147, 42), (5, 194, 96), (6, 246, 56)):
        t += [kreis((x, y), 5.2, SCHWARZ, "#ffffff", 0.7), txt(x, y + 2.3, str(n), SCHWARZ, 6.4, 700)]
    t.append(txt(296, 22, "zum Gehirn", GRAU, 5.8, 400, "end"))
    t += [pfeil((2, 62), (18, 62), GRUEN, 1.3)]
    return svg(B_, H_, t)


# ---------- Figur 11: Leiter der Hörbereiche ----------

HOERER = (("Mensch, 12 Jahre", (20, 20000), (80, 1100)), ("Mensch, 65 Jahre", (20, 12000), (80, 1100)), ("Hund", (67, 45000), (450, 1100)), ("Katze", (45, 65000), (750, 1500)), ("Fledermaus", (2000, 110000), (10000, 110000)), ("Delfin", (150, 150000), (7000, 120000)))


def fig_hoerbereich():
    B_, H_ = 400.0, 128.0
    setze_flaeche(B_, H_)
    X = lambda fr: 74 + (math.log10(fr) - 1) * 74     # noqa: E731
    t = [txt(X(20) - 2, 7, "Infraschall", GRAU, 5.6, 700, "end"), txt((X(20) + X(20000)) / 2, 7, "hörbar für uns", SCHWARZ, 5.8, 700), txt((X(20000) + X(200000)) / 2, 7, "Ultraschall", GRAU, 5.6, 700)]
    for g in (20, 20000):
        t.append(lin((X(g), 10), (X(g), 110), GRAU, 0.6, "2 2"))
    for i, (name, h, s) in enumerate(HOERER):
        y = 13 + i * 16
        t += [txt(70, y + 6.5, name, SCHWARZ, 5.8, 700, "end"), rect(X(h[0]), y, X(h[1]) - X(h[0]), 7, BLAU, BLAU, 0.3, 0.65, 1.5), rect(X(s[0]), y + 8.2, X(s[1]) - X(s[0]), 3.6, ORANGE, ORANGE, 0.3, 0.75, 1)]
    t.append(lin((X(10), 110), (X(200000), 110), SCHWARZ, 0.7))
    for k in range(1, 6):
        t += [lin((X(10 ** k), 110), (X(10 ** k), 113), SCHWARZ, 0.6), txt(X(10 ** k), 120, f"{10 ** k} Hz" if k < 3 else f"{10 ** (k - 3)} kHz", GRAU, 5.6)]
    t += [txt(4, 126, "Hörbereich", BLAU, 5.8, 700, "start"), txt(44, 126, "Stimmbereich", ORANGE, 5.8, 700, "start"), txt(X(200000), 127, "jeder große Strich: zehnmal so viel", GRAU, 5.4, 400, "end")]
    return svg(B_, H_, t)


# ---------- Figur 12: Schallpegel ----------

MARKEN = ((0, "Hörschwelle"), (30, "Flüstern"), (60, "Gespräch"), (70, "Staubsauger"), (85, "Gehörschutz"), (110, "Motorsäge"), (130, "Schmerz"))


def fig_pegel():
    B_, H_ = 300.0, 56.0
    setze_flaeche(B_, H_)
    X = lambda db: 20 + db * 1.98     # noqa: E731
    t = [rect(X(0), 24, X(85) - X(0), 9, GRUEN, HG, 0.7), rect(X(85), 24, X(130) - X(85), 9, ROT, HR, 0.7)]
    for db in range(0, 131, 10):
        t += [lin((X(db), 33), (X(db), 36), SCHWARZ, 0.5)] + ([txt(X(db), 42, str(db), GRAU, 5.4)] if db % 20 == 0 or db == 130 else [])
    for i, (db, name) in enumerate(MARKEN):
        oben = i % 2 == 1
        t += [lin((X(db), 22 if oben else 16), (X(db), 24), SCHWARZ, 0.5), txt(X(db), 20 if oben else 12, name, SCHWARZ, 5.6, 700)]
    t.append(txt(X(130), 52, "Schallpegel in dB, in 1 m Abstand gemessen", GRAU, 5.4, 400, "end"))
    return svg(B_, H_, t)


# ---------- Tabelle 13: erlaubte Hördauer ----------

def tabelle_dauer():
    Z = [(75 + 3 * k, 40 / 2 ** k) for k in range(7)]
    t = lambda h: f"{zahl(h)} h" if h >= 1.25 and h * 4 == int(h * 4) else f"{de(60 * h, 0)} min"     # noqa: E731
    gleich(Z[4][1], 2.5, "87 dB")
    return "<table><tr><th>Schallpegel in dB</th>" + "".join(f"<td>{p}</td>" for p, _ in Z) + "</tr><tr><th>erlaubt je Woche</th>" + "".join(f"<td>{t(h)}</td>" for _, h in Z) + "</tr></table>"


# ---------- Figur 14: Lärmschutz ----------

def fig_laerm():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    x0, b, y0, h = 24, 262, 10, 62
    Y = lambda db: y0 + h - db / 80 * h     # noqa: E731
    t = []
    for db in (0, 20, 40, 60, 80):
        t += [lin((x0, Y(db)), (x0 + b, Y(db)), GITTER, 0.5), txt(x0 - 3, Y(db) + 2, str(db), GRAU, 5.4, 400, "end")]
    P, stufen = [70], (3, 10, 30)
    for s in stufen:
        P.append(P[-1] - s)
    assert P == [70, 67, 57, 27]
    for i, (p, name) in enumerate(zip(P, ("Straße", "Tempo 30", "Lärmschutzwand", "Fenster zu"))):
        x = x0 + 12 + i * 64
        t += [rect(x, Y(p), 44, Y(0) - Y(p), GRUEN if p <= 30 else ORANGE, HG if p <= 30 else HO, 0.8), txt(x + 22, Y(p) + 9, str(p), SCHWARZ, 7, 700), txt(x + 22, 81, name, SCHWARZ, 6, 700)]
        if i:
            t.append(txt(x + 22, 89, f"−{stufen[i - 1]} dB", BLAU, 5.8, 700))
    t += [lin((x0, Y(30)), (x0 + b, Y(30)), ROT, 0.9, "3 2"), txt(x0 + 86, Y(30) - 2, "Ziel: 30 dB", ROT, 5.8, 700, "middle", True), txt(x0 + 2, 6, "Schallpegel in dB", GRAU, 5.4, 400, "start")]
    return svg(B_, H_, t)


# ---------- Rechnungen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


# (Rechnung wie im Text, ohne Einheiten; Zeichen, Ergebnis, Toleranz)
RECHNUNGEN = [
    ("2200 : 5", "=", "440", 1e-9), ("1000 : 5", "=", "200", 1e-9), ("6000 : 150", "=", "40", 1e-9), ("34 · 250", "=", "8500", 1e-9), ("8500 : 500", "=", "17", 1e-9),
    ("6 · 340", "=", "2040", 1e-9), ("6 : 3", "=", "2", 1e-9), ("1040 : 5200", "=", "0,2", 1e-9), ("1040 : 340", "≈", "3,06", 0.005),
    ("82 · 0,82", "≈", "67,2", 0.05), ("110 − 3 · 6", "=", "92", 1e-9), ("60 + 3", "=", "63", 1e-9), ("7 : 2,5", "=", "2,8", 1e-9), ("21 : 34", "≈", "0,62", 0.005), ("25 · 1000", "=", "25.000", 1e-9),
]
DIREKT = [("vier Schritte zu 3 dB", (87 - 75) / 3, 4, 1e-9), ("40 h → 20 h → 10 h → 5 h → 2,5 h", 40 / 2 ** 4, 2.5, 1e-9), ("näher als 17 m", 340 * 0.1 / 2, 17, 1e-9), ("alle 5 ms", 1000 / 200, 5, 1e-9)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-ak-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) (?:m/s|ms|cm|Hz|dB|m|s|h|Teile)(?![\wäöü/(²³])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_schwingungsbild, fig_laut_hoch, tabelle_saite, fig_schallarten, fig_traeger, fig_teilchen, tabelle_stoffe, fig_echo, fig_absorption, fig_ohr, fig_hoerbereich, fig_pegel, tabelle_dauer, fig_laerm]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "ak-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
