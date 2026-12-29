#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Energiebilanzen und Wirkungsgrade“ (Physik, Klasse 10).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: Bewegungsenergie über der Geschwindigkeit, Konten eines Wagens, die
Dreiecksfläche der Feder, der Energiefluss eines Benzinautos, der Stabhochsprung, die Speicher je Kilogramm, drei Leistungen als Steigung,
der reale Flaschenzug, die Kurve des Elektromotors, die Kette des E-Autos, der Verlust einer Fernleitung und die Flächen für ein Auto.
Das Skript prüft dabei, was die Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach (wie sk-svgs.py). Stimmt etwas
nicht, bricht es ab.

    python3 eb-svgs.py      schreibt eb-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

G = 9.81
SPEICHER = {"Wasser, 300 m hoch": 0.0008, "Bleiakku": 0.035, "heißes Wasser": 0.09, "Lithium-Ionen-Akku": 0.2, "Holz": 4, "Steinkohle": 8, "Benzin": 12, "Wasserstoff": 33}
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


def polygon(p, farbe, fuell, breite=0.6):
    return f'<path d="M {" L ".join(f"{f(float(x))} {f(float(y))}" for x, y in p)} Z" fill="{fuell}" stroke="{farbe}" stroke-width="{breite}"/>'


# ---------- Figur 1: Bewegungsenergie ----------

def fig_bewegung():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 60
    X, Y = (lambda v: x0 + v / 30 * b), (lambda e: y0 + h - e / 500 * h)
    achsen(t, x0, y0, b, h, range(0, 31, 5), (0, 100, 200, 300, 400, 500), X, Y, "v in m/s", "Bewegungsenergie in kJ, Masse 1000 kg")
    E = lambda v: 0.5 * 1000 * v * v / 1000     # noqa: E731
    t.append(polyline([(X(v / 2), Y(E(v / 2))) for v in range(0, 61)], ORANGE, 1.6))
    gleich(E(20) / E(10), 4, "vierfach")
    for v, name in ((10, "10 m/s: 50 kJ"), (20, "20 m/s: 200 kJ, das Vierfache")):     # der erste Name rechts unter der Kurve, der zweite links darüber
        gleich(E(v), int(re.search(r": (\d+) kJ", name).group(1)), name)
        t += [kreis((X(v), Y(E(v))), 2.2, ORANGE, ORANGE, 0.4), txt(X(v) + (6 if v == 10 else -5), Y(E(v)) + (3.5 if v == 10 else -4), name, ORANGE, 6, 700, "start" if v == 10 else "end")]
    return svg(B_, H_, t)


# ---------- Figur 2: Energiekonten ----------

def fig_konten():
    B_, H_ = 300.0, 98.0
    setze_flaeche(B_, H_)
    m, FR, y0, h = 500, 100, 12, 62
    t = []
    Y = lambda e: y0 + h - e / 90 * h     # noqa: E731
    for e in (0, 30, 60, 90):
        t += [lin((26, Y(e)), (292, Y(e)), GITTER, 0.5), txt(23, Y(e) + 2, str(e), GRAU, 5.4, 400, "end")]
    t.append(txt(28, y0 - 4, "Energie in kJ", GRAU, 5.4, 400, "start"))
    start = m * G * 18 / 1000
    # Stelle, Höhe in m, Weg in m
    for i, (name, hoehe, s) in enumerate((("Start, 18 m", 18, 0), ("Tal, 0 m", 0, 50), ("Berg, 12 m", 12, 85))):
        lage, innen = m * G * hoehe / 1000, FR * s / 1000
        bew = start - lage - innen
        assert bew >= -1e-9
        x, y = 36 + i * 86, Y(0)
        for e, farbe, fuell, kurz in ((lage, BLAU, HB, "Lage"), (bew, ORANGE, HO, "Bewegung"), (innen, ROT, HR, "innere")):
            if e < 1e-9:
                continue
            hoch = e / 90 * h
            y -= hoch
            t.append(rect(x, y, 26, hoch, farbe, fuell, 0.7))
            # Die innere Energie ist ein schmaler Streifen oben: Ihr Name steht über der gestrichelten Summenlinie.
            t.append(txt(x + 29, y - 3 if kurz == "innere" else y + hoch / 2 + 2, f"{kurz} {de(e, 1)}", farbe, 5.8, 700, "start"))
        gleich((Y(0) - y) / h * 90, start, name, 1e-6)
        t.append(txt(x + 13, Y(0) + 9, name, SCHWARZ, 6, 700))
    t += [lin((26, Y(0)), (292, Y(0)), SCHWARZ, 0.7), lin((26, Y(start)), (292, Y(start)), GRUEN, 0.9, "3 2"), txt(150, 95, f"zusammen immer {de(start, 1)} kJ", GRUEN, 6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 3: Feder ----------

def fig_feder():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 180, 52
    X, Y = (lambda s: x0 + s / 12 * b), (lambda k: y0 + h - k / 25 * h)
    D, s = 200, 0.1
    F = D * s
    gleich(0.5 * D * s * s, 1, "Spannenergie")
    t.append(polygon([(X(0), Y(0)), (X(10), Y(F)), (X(10), Y(0))], VIOLETT, HV))
    achsen(t, x0, y0, b, h, range(0, 13, 2), (0, 5, 10, 15, 20, 25), X, Y, "Spannweg s in cm", "Kraft in N")
    t += [polyline([(X(0), Y(0)), (X(12), Y(24))], VIOLETT, 1.6), txt(X(6.9), Y(4), "E = 1 J", VIOLETT, 6.4, 700)]
    t += [txt(214, 30, "Fläche unter der", VIOLETT, 6, 700, "start"), txt(214, 39, "Geraden:", VIOLETT, 6, 700, "start"), txt(214, 48, "½ · 0,1 m · 20 N = 1 J", VIOLETT, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Figur 4: Energiefluss des Benzinautos ----------

def fig_fluss():
    B_, H_ = 300.0, 104.0
    setze_flaeche(B_, H_)
    ein, k = 60.0, 1.0     # kWh; 1 Einheit Breite je kWh
    rad, abgas, getriebe = ein * 0.25, ein * 0.7, ein * 0.05
    luft, reifen, bremsen = 8.0, 5.0, 2.0
    gleich(rad, luft + reifen + bremsen, "an den Rädern")
    gleich(rad + abgas + getriebe, ein, "Summe")
    y = 14.0
    t = [polygon([(8, y), (190, y), (190, y + rad), (120, y + rad), (120, y + rad + getriebe), (52, y + rad + getriebe), (52, y + ein), (8, y + ein)], GRUEN, HG)]
    yo = y + rad + getriebe
    t.append(polygon([(52, yo), (58, yo), (58 + abgas, yo + abgas), (58 + abgas, 82), (58 + abgas / 2, 88), (58, 82), (58, y + ein), (52, y + ein)], ROT, HR))
    yo = y + rad
    t.append(polygon([(120, yo), (124, yo), (124 + getriebe, yo + getriebe), (124 + getriebe, 82), (124 + getriebe / 2, 86), (124, 82), (124, yo + getriebe), (120, yo + getriebe)], ROT, HR))
    t += [txt(30, y + 33, f"{zahl(ein)} kWh", GRUEN, 6.6, 700), txt(8, 10, "Benzin im Tank", GRUEN, 6, 700, "start"), txt(186, 10, f"an den Rädern {zahl(rad)} kWh", GRUEN, 6, 700, "end")]
    t += [txt(58 + abgas / 2, 97, f"Abgas, Kühler {zahl(abgas)} kWh", ROT, 6, 700), txt(126, 97, f"Getriebe {zahl(getriebe)} kWh", ROT, 6, 700, "start")]
    yq, yz = y, (14.0, 36.0, 54.0)
    for (name, e), ziel in zip((("Luft", luft), ("Reifen", reifen), ("Bremsen", bremsen)), yz):
        t.append(polygon([(190, yq), (214, ziel), (240, ziel), (240, ziel + e * k), (214, ziel + e * k), (190, yq + e * k)], ROT, HR))
        t.append(txt(244, ziel + e * k / 2 + 2, f"{name} {zahl(e)} kWh", ROT, 6, 700, "start"))
        yq += e * k
    return svg(B_, H_, t)


# ---------- Figur 5: Stabhochsprung ----------

def fig_stab():
    B_, H_ = 300.0, 66.0
    setze_flaeche(B_, H_)
    boden, k = 58.0, 8.0
    H = 10 ** 2 / (2 * G)
    gleich(H, 5.1, "Sprunghöhe", 0.01)
    t = [lin((6, boden), (294, boden), SCHWARZ, 0.8)]
    t += [lin((30, boden - k), (62, boden - k - 10), VIOLETT, 1.2), kreis((30, boden - k), 3, ORANGE, HO, 0.9), pfeil((36, boden - k + 3), (62, boden - k + 3), ORANGE, 1.2), txt(40, 22, "Anlauf: Bewegung", ORANGE, 6, 700)]
    t += ['<path d="M 150 58 Q 158 28 136 38" fill="none" stroke="#6d28d9" stroke-width="1.2"/>', kreis((133, 40), 3, ORANGE, HO, 0.9), txt(140, 22, "Stab gebogen: Spannung", VIOLETT, 6, 700)]
    t += [kreis((236, boden - k * (H + 1)), 3, ORANGE, HO, 0.9), lin((236, boden - k * (H + 1) + 3), (236, boden), GRAU, 0.6, "2 2"), txt(242, boden - k * (H + 1) + 14, "über der Latte:", BLAU, 6, 700, "start"), txt(242, boden - k * (H + 1) + 22, "Lageenergie", BLAU, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Tabelle 6: Speicher ----------

def tabelle_speicher():
    gleich(9.81 * 300 / 3.6e6, 0.0008, "Wasser, 300 m hoch", 0.00005)
    gleich(4.19 * 80 / 3600, 0.09, "heißes Wasser", 0.005)
    n = list(SPEICHER.items())
    return "<table><tr>" + "<th>Speicher</th><th>kWh/kg</th>" * 2 + "</tr>" + "".join("<tr>" + "".join(f"<td class='l'>{a}</td><td>{de(e, 4) if e < 0.001 else zahl(e)}</td>" for a, e in (n[i], n[i + 4])) + "</tr>" for i in range(4)) + "</table>"


# ---------- Figur 7: Leistung ----------

def fig_leistung():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 220, 56
    X, Y = (lambda s: x0 + s / 40 * b), (lambda e: y0 + h - e / 6 * h)
    achsen(t, x0, y0, b, h, range(0, 41, 10), (0, 2, 4, 6), X, Y, "Zeit in s", "Lageenergie in kJ")
    E = 60 * G * 9 / 1000
    for T, farbe in ((10, VIOLETT), (20, GRUEN), (40, BLAU)):
        t += [polyline([(X(0), Y(0)), (X(T), Y(E))], farbe, 1.5), kreis((X(T), Y(E)), 1.8, farbe, farbe, 0.4), txt(X(T) + 4, Y(E) + 8, f"{T} s: {de(1000 * E / T, 0)} W", farbe, 6, 700, "start")]
    gleich(1000 * E / 20, 265, "Leistung", 0.5)
    return svg(B_, H_, t)


# ---------- Figur 8 und Tabelle 12: realer Flaschenzug ----------

def flaschenzug(n, last=400.0, e=0.95, rolle=20.0):
    F = (last + rolle * (n // 2)) / sum(e ** i for i in range(1, n + 1))
    return F, last / (n * F)


def fig_flaschenzug():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    X = lambda E: 62 + E / 560 * 226     # noqa: E731
    t = [txt(62, 9, "aufgewendete Energie für 400 N, 1 m hoch, in J", GRAU, 5.6, 400, "start")]
    for i, n in enumerate((2, 4, 6)):
        F, eta = flaschenzug(n)
        auf, rollen = F * n, 20.0 * (n // 2)
        y, x = 16 + i * 22, X(0)
        for E, farbe, fuell, name in ((400.0, GRUEN, HG, "Last 400"), (rollen, BLAU, HB, ""), (auf - 400 - rollen, ROT, HR, "")):
            t.append(rect(x, y, X(E) - X(0), 14, farbe, fuell, 0.7))
            if name:
                t.append(txt(x + (X(E) - X(0)) / 2, y + 9.2, f"{name}, η = {de(100 * eta, 0)} %", farbe, 6, 700))
            x += X(E) - X(0)
        gleich(x, X(auf), "Balken", 1e-6)
        t.append(txt(58, y + 9.2, f"n = {n}, {de(F, 0)} N", SCHWARZ, 6, 700, "end"))
    t.append(txt(62, 81, "blau: Rollen mitgehoben, rot: Reibung", GRAU, 5.6, 400, "start"))
    return svg(B_, H_, t)


def tabelle_flaschenzug():
    zeilen = "".join(f"<tr><td>{n}</td><td>{de(400 / n, 0)} N</td><td>{de(flaschenzug(n)[0], 0)} N</td><td>{de(100 * flaschenzug(n)[1], 0)} %</td></tr>" for n in (1, 2, 3, 4, 6))
    return f"<table><tr><th>n</th><th>F ideal</th><th>F real</th><th><span class='gr'>η</span></th></tr>{zeilen}</table>"


# ---------- Figur 9: Elektromotor ----------

def motor(F):
    i = 0.2 + F / 10
    v = (12 - 2 * i) / 10
    gleich(12 * i, F * v + 10 * v * 0.2 + 2 * i * i, "Bilanz des Motors", 1e-9)
    return F * v / (12 * i)


def fig_motor():
    B_, H_ = 300.0, 90.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 58
    X, Y = (lambda F: x0 + F / 50 * b), (lambda e: y0 + h - e / 80 * h)
    achsen(t, x0, y0, b, h, range(0, 51, 10), (0, 20, 40, 60, 80), X, Y, "Last F in N", "Wirkungsgrad in % (Motor der Seite, 12 V)")
    t.append(polyline([(X(F / 4), Y(100 * motor(F / 4))) for F in range(0, 201)], GRUEN, 1.6))
    best = max(range(0, 51), key=motor)
    gleich(best, 9, "günstigste Last")
    gleich(100 * motor(best), 67, "bester Wirkungsgrad", 0.5)
    t += [kreis((X(best), Y(100 * motor(best))), 2.2, GRUEN, GRUEN, 0.4), txt(X(best) + 6, Y(100 * motor(best)) - 2, "am besten: 9 N, 67 %", GRUEN, 6, 700, "start")]
    t += [txt(X(2.4), Y(12), "Reibung überwiegt", GRAU, 5.8, 700, "start"), txt(X(44), Y(42), "Wärme überwiegt", ROT, 5.8, 700)]
    return svg(B_, H_, t)


# ---------- Figur 10: Kette ----------

def fig_kette():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    boden, k = 74.0, 0.58
    t, E = [lin((8, boden), (292, boden), SCHWARZ, 0.7)], 100.0
    for i, (name, eta) in enumerate((("Windstrom", 100), ("Stromnetz", 95), ("Laden, Akku", 90), ("Elektromotor", 85), ("Getriebe", 95))):
        neu, x = E * eta / 100, 14 + i * 57
        t.append(rect(x, boden - neu * k, 34, neu * k, GRUEN, HG, 0.7))
        if i:
            t.append(rect(x, boden - E * k, 34, (E - neu) * k, ROT, HR, 0.7))
            t.append(txt(x - 11, boden - E * k + 9, f"· {eta} %", GRAU, 5.8, 700))
        t += [txt(x + 17, boden - 5, f"{de(neu, 0)} kWh", GRUEN, 6, 700), txt(x + 17, boden + 9, name, SCHWARZ, 5.8)]
        E = neu
    gleich(E, 69, "Batterieauto", 0.1)
    return svg(B_, H_, t)


# ---------- Figur 11: Transport ----------

def fig_transport():
    B_, H_ = 300.0, 86.0
    setze_flaeche(B_, H_)
    t, x0, y0, b, h = [], 26, 12, 250, 54
    X, Y = (lambda u: x0 + u / 400 * b), (lambda p: y0 + h - p / 30 * h)
    achsen(t, x0, y0, b, h, range(0, 401, 100), (0, 10, 20, 30), X, Y, "Spannung U in kV", "Verlust in % (100 MW, 10 Ω)")
    v = lambda u: 100 * 10 * (100e6 / (u * 1000)) ** 2 / 100e6     # noqa: E731
    gleich(v(110), 8.3, "110 kV", 0.05)
    gleich(v(380), 0.69, "380 kV", 0.01)
    gleich(v(110) / v(220), 4, "ein Viertel")
    t.append(polyline([(X(u), Y(v(u))) for u in range(58, 401, 3)], BLAU, 1.6))
    for u, name in ((110, "110 kV: 8,3 %"), (220, "220 kV: 2,1 %"), (380, "380 kV: 0,7 %")):
        gleich(v(u), float(name.split(": ")[1][:-2].replace(",", ".")), name, 0.05)
        t += [kreis((X(u), Y(v(u))), 2.2, BLAU, BLAU, 0.4), txt(X(u) + (4 if u < 300 else 6), Y(v(u)) - 5, name, BLAU, 6, 700, "start" if u < 300 else "end")]
    return svg(B_, H_, t)


# ---------- Figur 13: Flächen ----------

def fig_sonne():
    B_, H_ = 300.0, 106.0
    setze_flaeche(B_, H_)
    boden, k = 80.0, 1.05     # Einheiten je Meter
    t = []
    for (name, km, farbe, fuell), x in zip((("Biodiesel", 33000, ORANGE, HO), ("Biomethan", 66000, BLAU, HB), ("Solarstrom", 4000000, GRUEN, GRUEN)), (30, 135, 220)):
        A = 15000 / km * 10000
        s = math.sqrt(A) * k
        t += [rect(x, boden - s, s, s, farbe, fuell, 0.8), txt(x, boden + 11, name, SCHWARZ, 7.4, 700, "start"), txt(x, boden + 21, f"{zahl(A) if km > 1e6 else round(A)} m²", SCHWARZ, 7.4, 400, "start")]
    gleich(15000 / 4000000 * 10000, 37.5, "Solarfläche")
    return svg(B_, H_, t)


# ---------- Rechnungen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("²", "**2").replace("½", "0.5").replace("√", "wurzel")
    assert re.fullmatch(r"(?:[0-9+\-*/(). ]|wurzel)+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {"wurzel": math.sqrt})


# (Rechnung wie im Text, ohne Einheiten; Zeichen, Ergebnis, Toleranz)
RECHNUNGEN = [
    ("½ · 1000 · (20)²", "=", "200.000", 1e-6), ("200.000 : (1000 · 9,81)", "≈", "20,4", 0.05),
    ("88.290 − 58.860 − 8500", "=", "20.930", 1e-6), ("√(2 · 20.930 : 500)", "≈", "9,1", 0.06),
    ("200 · 0,1", "=", "20", 1e-9), ("½ · 200 · (0,1)²", "=", "1", 1e-9), ("1 : (0,02 · 9,81)", "≈", "5,1", 0.05),
    ("15 : 0,25", "=", "60", 1e-9), ("14,4 : 0,72", "=", "20", 1e-9), ("8 · 1,3²", "=", "13,52", 1e-9), ("(10)² : (2 · 9,81)", "≈", "5,1", 0.05),
    ("40 : 0,2", "=", "200", 1e-9), ("40 : 12", "≈", "3,3", 0.05), ("3.600.000 : (40.000 · 9,81)", "≈", "9,2", 0.05), ("√(2 · 3.600.000 : 40.000)", "≈", "13,4", 0.05), ("3600 : (4,19 · 80)", "≈", "10,7", 0.05),
    ("60 · 9,81 · 9 : 20", "≈", "265", 0.5), ("18 · 25 : 3,6", "=", "125", 1e-9), ("(400 · 1) : (140 · 4)", "≈", "0,71", 0.005),
    ("3 · 9,81 · 1,5", "≈", "44,1", 0.05), ("18 · 1,2 · 4", "=", "86,4", 1e-9), ("44,1 : 86,4", "≈", "0,51", 0.005),
    ("0,95 · 0,9 · 0,85 · 0,95", "≈", "0,69", 0.005), ("0,95 · 0,7 · 0,8 · 0,6 · 0,85 · 0,95", "≈", "0,26", 0.005), ("0,7 · 0,7 · 0,95 · 0,3 · 0,95", "≈", "0,13", 0.005),
    ("0,9 · 0,4", "=", "0,36", 1e-9), ("1 · 0,4", "=", "0,4", 1e-9), ("0,9 · 0,5", "=", "0,45", 1e-9),
]
DIREKT = [("500 kg, 18 m hoch", 500 * G * 18, 88290, 1e-6), ("auf dem Berg (12 m, nach s = 85 m)", 500 * G * 12 + 100 * 85, 58860 + 8500, 1e-6), ("8 kWh Luft + 5 kWh Reifen + 2 kWh Bremsen = 15 kWh", 8 + 5 + 2, 15, 1e-9),
          ("I ≈ 909 A", 100e6 / 110e3, 909, 0.5), ("I ≈ 263 A", 100e6 / 380e3, 263, 0.5), ("10 Ω · (909 A)² ≈ 8,3 MW", 10 * 909 ** 2 / 1e6, 8.3, 0.05), ("10 Ω · (263 A)² ≈ 0,69 MW", 10 * 263 ** 2 / 1e6, 0.69, 0.005)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-eb-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) (?:kJ/\(kg·K\)|kWh/kg|N/kg|N/m|m/s²|m/s|km/h|kWh|kJ|kg|MW|kV|V|A|Ω|W|J|K|N|m|s|g)(?![\wäöü/(²])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_bewegung, fig_konten, fig_feder, fig_fluss, fig_stab, tabelle_speicher, fig_leistung, fig_flaschenzug, fig_motor, fig_kette, fig_transport, tabelle_flaschenzug, fig_sonne]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "eb-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
