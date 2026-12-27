#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Spannung und Induktion“ (Physik, Klasse 9).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: Ladung als Vielfaches von e, W = Q · U als
Ursprungsgeraden, Stromrichtungen im Kreis, die Spule als Stabmagnet, die Induktionsspannung des Modells für zwei
Geschwindigkeiten, Transformator mit U₂ : U₁ = N₂ : N₁, die Wechselspannung mit T = 1 : f, das Energieflussdiagramm eines
Braunkohlekraftwerks, der Solarertrag über die Monate, der Pumpspeicher und die CO₂-Messreihe. Das Skript prüft dabei,
was die Formelsammlung behauptet — Ladungssumme null, gleiche Energie auf beiden Seiten des Transformators, Bänder, die
sich zur eingesetzten Energie addieren, Anteile, die zusammen 100 % ergeben — und rechnet die Zahlen im Text der Quelle
nach (wie as-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 si-svgs.py      schreibt si-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     f, lin, rect, kreis, polyline, pruefe_im_bild, setze_flaeche, svg, txt)

E = 1.6e-19
# Wie auf den Seiten (induktion.js, energie.js).
IND_A, IND_K, IND_START = 0.05, 0.002, 0.3
GEN_K = 0.04
KRAFTWERK = {"Braunkohle": (0.40, [0.10, 0.48, 0.02]), "Steinkohle": (0.45, [0.09, 0.44, 0.02]),
             "Gas und Dampf": (0.60, [0.06, 0.32, 0.02]), "Kernkraftwerk": (0.33, [0.02, 0.63, 0.02])}
PV_ANTEIL = [2.5, 4.5, 8, 11.5, 13.5, 13.5, 13.5, 12, 9, 6, 3.5, 2.5]
VERBRAUCH_ANTEIL = [9.5, 8.5, 8.5, 8, 7.5, 7, 7, 7.5, 8, 8.5, 9.5, 10.5]
CO2 = [(1960, 317), (1970, 326), (1980, 339), (1990, 354), (2000, 370), (2010, 390), (2020, 414), (2023, 421)]
G = 9.81


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


def de(x, stellen=0):
    """Deutsche Schreibweise wie auf den Seiten: vierstellige Zahlen ohne Tausenderpunkt, ab fünf Stellen mit."""
    s = f"{abs(x):.{stellen}f}"
    ganz, _, rest = s.partition(".")
    if len(ganz) > 4:
        g = []
        while len(ganz) > 3:
            g.insert(0, ganz[-3:])
            ganz = ganz[:-3]
        ganz = ".".join([ganz] + g)
    if rest:
        rest = rest.rstrip("0")
    return ("−" if x < 0 and float(s) != 0 else "") + ganz + ("," + rest if rest else "")


class Rahmen:
    """Ein Diagramm mit Weltkoordinaten (wie in as-svgs.py)."""
    def __init__(self, x0, y0, b, h, xmin, xmax, ymin, ymax):
        self.x0, self.y0, self.b, self.h = x0, y0, b, h
        self.xmin, self.xmax, self.ymin, self.ymax = xmin, xmax, ymin, ymax

    def X(self, x):
        return self.x0 + (x - self.xmin) / (self.xmax - self.xmin) * self.b

    def Y(self, y):
        return self.y0 + self.h - (y - self.ymin) / (self.ymax - self.ymin) * self.h

    def achsen(self, xmarken, ymarken, xname, yname, xst=0, yst=0, xtext=None):
        t = []
        null = self.Y(max(self.ymin, 0)) if self.ymin < 0 else self.Y(self.ymin)
        for y in ymarken:
            t.append(lin((self.x0, self.Y(y)), (self.x0 + self.b, self.Y(y)), "#d5dae0", 0.5))
            t.append(txt(self.x0 - 2, self.Y(y) + 2, de(y, yst), GRAU, 5.4, 400, "end"))
        for x in xmarken:
            t.append(lin((self.X(x), self.Y(self.ymin)), (self.X(x), self.Y(self.ymin) + 2), SCHWARZ, 0.6))
            t.append(txt(self.X(x), self.Y(self.ymin) + 8, xtext(x) if xtext else de(x, xst), GRAU, 5.4))
        t.append(lin((self.x0, self.Y(self.ymin)), (self.x0 + self.b, self.Y(self.ymin)), SCHWARZ, 0.8))
        if self.ymin < 0:
            t.append(lin((self.x0, null), (self.x0 + self.b, null), SCHWARZ, 0.6))
        t.append(lin((self.x0, self.y0), (self.x0, self.Y(self.ymin)), SCHWARZ, 0.8))
        t.append(txt(self.x0 + self.b, self.Y(self.ymin) + 15, xname, GRAU, 5.6, 400, "end"))
        t.append(txt(self.x0 + 2, self.y0 - 2, yname, GRAU, 5.6, 400, "start"))
        return t

    def kurve(self, fn, a, b, farbe, breite=1.3, n=200, strich=None):
        return polyline([(self.X(a + (b - a) * i / n), self.Y(fn(a + (b - a) * i / n))) for i in range(n + 1)], farbe, breite, strich)


def pfeil(p1, p2, farbe, breite=1.2):
    """Ein Pfeil von p1 nach p2 mit eigenem Dreieck als Spitze."""
    L = math.dist(p1, p2)
    ux, uy = (p2[0] - p1[0]) / L, (p2[1] - p1[1]) / L
    s = min(3.6, L * 0.5)
    fx, fy = p2[0] - ux * s, p2[1] - uy * s
    nx, ny = -uy, ux
    spitze = [p2, (fx + nx * s * 0.45, fy + ny * s * 0.45), (fx - nx * s * 0.45, fy - ny * s * 0.45)]
    for q in spitze:
        pruefe_im_bild(q[0], q[1], "Pfeilspitze")
    d = " ".join(f"{f(a)},{f(b)}" for a, b in spitze)
    return lin(p1, (fx, fy), farbe, breite) + f'<polygon points="{d}" fill="{farbe}"/>'


# ---------- Figur 1: Ladungstrennung ----------

def fig_ladung():
    B_, H_ = 200.0, 62.0
    setze_flaeche(B_, H_)
    t = []
    n = 6
    # Was der Ballon an Elektronen bekommt, fehlt dem Pullover: Die Summe der Ladungen bleibt null.
    gleich(n * (-1) + n * (+1), 0, "Ladungssumme")
    t.append(rect(14, 6, 60, 44, GRAU, "#e6e9ed", 0.6, 1, 6))
    t.append(txt(44, 58, "Pullover", GRAU, 5.4))
    t.append(f'<ellipse cx="130" cy="28" rx="24" ry="22" fill="#fdebd3" stroke="{ORANGE}" stroke-width="0.8"/>')
    t.append(txt(130, 58, "Ballon", GRAU, 5.4))
    for i in range(n):
        x, y = 30 + (i % 3) * 14, 20 + (i // 3) * 16
        t.append(txt(x, y + 2.5, "+", ROT, 8, 700))
        x, y = 118 + (i % 3) * 12, 22 + (i // 3) * 13
        t.append(txt(x, y + 2.5, "−", BLAU, 8, 700))
    t.append(pfeil((78, 28), (96, 28), ROT, 0.9))
    t.append(pfeil((102, 28), (84, 28), ROT, 0.9))
    t.append(txt(178, 20, "zieht sich an", GRAU, 5.0))
    t.append(txt(178, 28, "(+ und −)", GRAU, 5.0))
    return svg(B_, H_, t)


# ---------- Figur 2: W = Q · U ----------

def fig_spannung():
    B_, H_ = 200.0, 78.0
    setze_flaeche(B_, H_)
    r = Rahmen(26, 8, 150, 50, 0, 5, 0, 60)
    t = r.achsen(range(0, 6), [0, 20, 40, 60], "Ladung Q in C", "Energie W in J")
    for U, farbe in [(1.5, GRUEN), (4.5, BLAU), (12, ORANGE)]:
        q_end = min(5, 60 / U)
        gleich(q_end * U, min(5 * U, 60), f"Gerade {U} V")
        t.append(r.kurve(lambda q, U=U: q * U, 0, q_end, farbe, 1.2, 2))
        t.append(txt(r.X(q_end) + 2, r.Y(q_end * U) + 2, f"{de(U, 1)} V", farbe, 5.2, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 3: Stromkreis ----------

def fig_strom():
    B_, H_ = 200.0, 70.0
    setze_flaeche(B_, H_)
    t = []
    L, R, O, U = 30, 130, 10, 56
    t.append(polyline([(L, U), (L, O), (R, O), (R, U), (L, U)], GRAU, 0.9))
    t.append(rect(66, U - 6, 28, 12, GRAU, "#e6e9ed", 0.7))
    t.append(txt(72, U + 2, "+", ROT, 6, 700))
    t.append(txt(88, U + 2, "−", BLAU, 6, 700))
    t.append(kreis((80, O), 6, ORANGE, "#fdebd3", 0.7))
    # Technische Stromrichtung außen vom Pluspol (links) im Uhrzeigersinn, Elektronen innen dagegen.
    t.append(pfeil((L - 6, 44), (L - 6, 22), ROT, 0.9))
    t.append(pfeil((R + 6, 22), (R + 6, 44), ROT, 0.9))
    t.append(pfeil((L + 6, 22), (L + 6, 44), BLAU, 0.9))
    t.append(pfeil((R - 6, 44), (R - 6, 22), BLAU, 0.9))
    t.append(txt(140, 26, "technisch: + → −", ROT, 5.2, 700, "start"))
    t.append(txt(140, 36, "Elektronen: − → +", BLAU, 5.2, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 4: Spule als Stabmagnet ----------

def fig_spule():
    B_, H_ = 200.0, 70.0
    setze_flaeche(B_, H_)
    t = []
    L, R, a, h = 70, 130, 35, 14
    for k, d in enumerate([-9, -3, 3, 9]):
        y = a + d
        aussen = 18 + (h - abs(d)) * 1.3
        ya = a - aussen if d < 0 else a + aussen
        w = 12 + (h - abs(d)) * 1.6
        t.append(f'<path d="M {L} {f(y)} L {R} {f(y)} C {f(R + w)} {f(y)}, {f(R + w)} {f(ya)}, {(L + R) / 2} {f(ya)} C {f(L - w)} {f(ya)}, {f(L - w)} {f(y)}, {L} {f(y)} Z" fill="none" stroke="{VIOLETT}" stroke-width="0.6"/>')
        pruefe_im_bild(R + w, ya, "Feldlinie")
    for i in range(8):
        x = L + (i + 0.5) * (R - L) / 8
        t.append(lin((x - 2, a - h), (x + 2, a + h), ORANGE, 0.9))
    t.append(pfeil((100, a), (112, a), VIOLETT, 0.8))
    t.append(txt(R + 7, a - h - 2, "N", ROT, 7, 800))
    t.append(txt(L - 7, a - h - 2, "S", BLAU, 7, 800))
    return svg(B_, H_, t)


# ---------- Figur 5: Induktionsspannung ----------

def u_ind(N, v, t):
    u = (v * t - IND_START) / IND_A
    return IND_K * N * v * -u * math.exp((1 - u * u) / 2)


def fig_induktion():
    B_, H_ = 200.0, 80.0
    setze_flaeche(B_, H_)
    r = Rahmen(26, 8, 160, 54, 0, 1.2, -0.8, 0.8)
    t = r.achsen([0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], [-0.8, -0.4, 0, 0.4, 0.8], "Zeit t in s", "U in V", 1, 1)
    # Höchstwert 0,002 V · N · v : (1 m/s), Höchst- und Tiefstwert 0,1 m Weg auseinander.
    for v, farbe in [(0.5, BLAU), (1, ORANGE)]:
        tmax = (IND_START - IND_A) / v
        gleich(u_ind(400, v, tmax), IND_K * 400 * v, f"Höchstwert bei v = {v}", 1e-12)
        gleich((IND_START + IND_A) / v - tmax, 0.1 / v, f"Abstand bei v = {v}")
        t.append(r.kurve(lambda s, v=v: u_ind(400, v, s), 0, 1.2, farbe, 1.1, 300))
    t.append(txt(r.X(0.62), r.Y(0.4) - 1, "0,5 m/s", BLAU, 5.2, 700, "start"))
    t.append(txt(r.X(0.36), r.Y(0.8) + 4, "1 m/s", ORANGE, 5.2, 700, "start"))
    return svg(B_, H_, t)


# ---------- Tabelle 6: Transformator ----------

def tabelle_trafo():
    zeilen = [(1200, 60, 230, 2), (2300, 50, 230, 2), (500, 250, 230, 1), (100, 2000, 230, 0.1)]
    kopf = "<tr><th>N<sub>1</sub></th><th>N<sub>2</sub></th><th>U<sub>1</sub></th><th>U<sub>2</sub></th><th>I<sub>2</sub></th><th>I<sub>1</sub></th></tr>"
    reihen = []
    for n1, n2, u1, i2 in zeilen:
        u2, i1 = u1 * n2 / n1, i2 * n2 / n1
        gleich(u1 * i1, u2 * i2, f"Energie {n1}:{n2}", 1e-9)
        st = lambda x: 3 if x < 0.1 else 2 if x < 10 else 1 if x < 100 else 0
        rund = lambda x: round(x, st(x))
        z = "≈ " if abs(rund(i1) - i1) > 1e-9 else ""
        reihen.append(f"<tr><td>{n1}</td><td>{n2}</td><td>{u1} V</td><td class='b'>{de(u2, st(u2))} V</td><td>{de(i2, 1)} A</td><td class='b'>{z}{de(rund(i1), st(i1))} A</td></tr>")
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 7: Wechselspannung ----------

def fig_wechsel():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    r = Rahmen(30, 8, 250, 48, 0, 60, -250, 250)
    t = r.achsen(range(0, 61, 10), [-200, -100, 0, 100, 200], "Zeit t in ms", "U in V")
    N, fq = 100, 50
    umax = GEN_K * N * fq
    gleich(umax, 200, "Scheitelwert 0,04 V · 100 · 50")
    T = 1000 / fq
    gleich(T, 20, "Periodendauer 1 : 50 Hz")
    t.append(r.kurve(lambda s: umax * math.sin(2 * math.pi * fq * s / 1000), 0, 60, BLAU, 1.2, 300))
    # Eine Periode als Maß unter der Kurve.
    y = r.Y(-230)
    t.append(lin((r.X(0), y), (r.X(T), y), VIOLETT, 0.8))
    t.append(lin((r.X(0), y - 2), (r.X(0), y + 2), VIOLETT, 0.8))
    t.append(lin((r.X(T), y - 2), (r.X(T), y + 2), VIOLETT, 0.8))
    t.append(txt(r.X(T) + 3, y + 2, "T = 20 ms", VIOLETT, 5.4, 700, "start"))
    t.append(txt(r.X(5) + 3, r.Y(umax) + 2, "U<tspan font-size='4' baseline-shift='sub'>max</tspan> = 200 V", BLAU, 5.4, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 8: Energieflussdiagramm ----------

def fig_fluss():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    eta, verl = KRAFTWERK["Braunkohle"]
    ein = 2500
    gleich(eta + sum(verl), 1, "Anteile Braunkohle")
    k = 40 / 2500                    # 2500 MJ sind 40 Einheiten hoch
    oben, stufen = 14, [80, 150, 220]
    farben = ["#b39b82", "#e8b77a", "#93abef", "#6fb08a"]
    namen = ["chemisch", "thermisch", "Bewegung", "elektrisch"]
    stelle = ["Kessel", "Turbine", "Generator"]
    wo = ["Abgas", "Kühlturm", "Generator"]
    t = []
    rest, x = ein, 10
    summe = 0
    for i in range(4):
        ende = stufen[i] if i < 3 else 290
        t.append(rect(x, oben, ende - x, rest * k, "none", farben[i], 0))
        t.append(txt((x + ende) / 2, oben - 3, namen[i], GRAU, 5.0))
        if i < 3:
            w = verl[i] * ein
            summe += w
            t.append(rect(stufen[i], oben + (rest - w) * k, w * k, 78 - oben - (rest - w) * k, "none", "#e8a3a0", 0))
            t.append(txt(stufen[i] + w * k / 2, 85, f"{wo[i]} {de(w)} MJ", ROT, 5.0, 700))
            rest -= w
            x = stufen[i]
    gleich(rest, eta * ein, "nutzbar")
    gleich(rest + summe, ein, "Summe der Bänder")
    t.append(txt(45, oben + 22, f"{ein} MJ", SCHWARZ, 5.6, 700))
    t.append(txt(255, oben + rest * k / 2 + 2, f"{de(rest)} MJ", "#ffffff", 5.6, 700))
    for i in range(3):
        t.append(txt(stufen[i] - 2, 64, stelle[i], SCHWARZ, 5.2, 700, "end"))
    return svg(B_, H_, t)


# ---------- Tabelle 9: Kraftwerkstypen ----------

def tabelle_kraftwerke():
    kopf = "<tr><th>Kraftwerk</th><th>η</th><th>von 1000 MJ elektrisch</th><th>Abwärme</th></tr>"
    reihen = []
    for name, (eta, verl) in KRAFTWERK.items():
        gleich(eta + sum(verl), 1, name)
        reihen.append(f"<tr><td class='l'>{name}</td><td>{de(100 * eta)} %</td><td class='b'>{de(1000 * eta)} MJ</td><td>{de(1000 * (1 - eta))} MJ</td></tr>")
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 10: Solarertrag über die Monate ----------

def fig_solar():
    B_, H_ = 200.0, 68.0
    setze_flaeche(B_, H_)
    gleich(sum(PV_ANTEIL), 100, "Anteile Ertrag")
    gleich(sum(VERBRAUCH_ANTEIL), 100, "Anteile Verbrauch")
    W = 1000 * 30 * 0.16
    gleich(W, 4800, "Jahresertrag")
    r = Rahmen(26, 8, 166, 42, 0.5, 12.5, 0, 700)
    t = r.achsen([], [0, 200, 400, 600], "", "Energie in kWh")
    knapp = 0
    for m in range(1, 13):
        e, v = W * PV_ANTEIL[m - 1] / 100, 3500 * VERBRAUCH_ANTEIL[m - 1] / 100
        knapp += e < v
        t.append(rect(r.X(m - 0.36), r.Y(e), r.X(m) - r.X(m - 0.36), r.Y(0) - r.Y(e), "none", GRUEN, 0, 0.85))
        t.append(rect(r.X(m), r.Y(v), r.X(m + 0.36) - r.X(m), r.Y(0) - r.Y(v), "none", ORANGE, 0, 0.8))
        t.append(txt(r.X(m), r.Y(0) + 7, "JFMAMJJASOND"[m - 1], GRAU, 5.0))
    gleich(knapp, 5, "Monate mit zu wenig Ertrag")
    t.append(rect(130, 4, 5, 5, "none", GRUEN, 0, 0.85))
    t.append(txt(137, 8.5, "Ertrag", GRAU, 5.0, 400, "start"))
    t.append(rect(160, 4, 5, 5, "none", ORANGE, 0, 0.8))
    t.append(txt(167, 8.5, "Verbrauch", GRAU, 5.0, 400, "start"))
    return svg(B_, H_, t)


# ---------- Tabelle 12: Geräte im Haushalt ----------

# Dieselben Modellwerte wie auf der Seite (GERAETE in energie.js): Leistung in W, typische Zeit am Tag in min.
GERAETE = [("Herdplatte", 2000, 30), ("Wasserkocher", 2000, 6), ("Spielkonsole", 200, 120), ("Fernseher", 100, 180), ("WLAN-Router", 10, 1440), ("Glühlampe", 60, 300), ("LED-Lampe", 8, 300)]
PREIS = 0.35


def tabelle_geraete():
    kopf = "<tr><th>Gerät</th><th>P</th><th>t am Tag</th><th>W im Jahr</th><th>bei 0,35 €/kWh</th></tr>"
    reihen = []
    for name, P, minuten in GERAETE:
        w = P / 1000 * minuten / 60 * 365
        zeit = f"{minuten} min" if minuten < 60 else f"{minuten // 60} h"
        euro = math.floor(w * PREIS * 100 + 0.5 + 1e-6) / 100
        reihen.append(f"<tr><td class='l'>{name}</td><td>{P} W</td><td>{zeit}</td><td class='b'>{de(w, 1)} kWh</td><td>{euro:.2f} €</td></tr>".replace(f"{euro:.2f}", f"{euro:.2f}".replace(".", ",")))
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 11: CO₂-Messreihe ----------

def fig_co2():
    B_, H_ = 200.0, 70.0
    setze_flaeche(B_, H_)
    r = Rahmen(26, 8, 160, 42, 1955, 2025, 300, 440)
    t = r.achsen([1960, 1980, 2000, 2020], [300, 340, 380, 420], "Jahr", "CO₂ in ppm", xtext=lambda x: str(x))
    anstiege = [(b[1] - a[1]) / (b[0] - a[0]) for a, b in zip(CO2[:-2], CO2[1:-1])]
    assert all(x < y for x, y in zip(anstiege, anstiege[1:])), "Der Anstieg wächst nicht von Jahrzehnt zu Jahrzehnt"
    t.append(polyline([(r.X(2000), r.Y(370)), (r.X(2010), r.Y(370)), (r.X(2010), r.Y(390))], GRAU, 0.6, "2 1.5"))
    t.append(polyline([(r.X(2000), r.Y(370)), (r.X(2010), r.Y(390))], ORANGE, 1.0))
    for j, c in CO2:
        t.append(kreis((r.X(j), r.Y(c)), 1.6, BLAU, BLAU, 0.4))
    t.append(txt(r.X(2010) + 2, r.Y(380) + 2, "20 ppm in 10 a", ORANGE, 5.0, 700, "start"))
    return svg(B_, H_, t)


# ---------- Die Zahlen im Text der Quelle ----------

def wert(ausdruck):
    # Tausenderpunkte weg, dann Komma als Dezimalpunkt.
    s = re.sub(r"\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


RECHNUNGEN = [
    # (Rechnung wie im Text der Quelle, Ergebnis, Toleranz der angegebenen Stellen)
    ("5 · 1,6", "8", 1e-9),
    ("2 · 4,5", "9", 1e-9),
    ("10 · 100.000.000", "1.000.000.000", 1e-9),
    ("0,5 · 60", "30", 1e-9),
    ("12 · 2 · 60", "1440", 1e-9),
    ("200 · 1,5", "300", 1e-9),
    ("600 · 0,5", "300", 1e-9),
    ("0,002 · 400 · 0,5", "0,4", 1e-9),
    ("0,1 : 0,5", "0,2", 1e-9),
    ("230 · 60 : 1200", "11,5", 1e-9),
    ("2 : 46", "0,043", 0.0005),
    ("1 : 50", "0,02", 1e-9),
    ("0,04 · 100 · 50", "200", 1e-9),
    ("0,40 · 2500", "1000", 1e-9),
    ("250 + 1200 + 50", "1500", 1e-9),
    ("1000 · 3600", "3.600.000", 1e-9),
    ("1000 · 30 · 0,16", "4800", 1e-9),
    ("0,75 · 9810", "7357,5", 1e-9),
    ("(390 − 370) : 10", "2", 1e-9),
    ("44 : 12", "3,67", 0.005),
    ("0,052 · 5 · 365", "94,9", 1e-9),
    ("94,9 · 0,35", "33,22", 0.0051),
]
# Rechnungen mit Zehnerpotenzen stehen als HTML in der Quelle: (Ausschnitt, Wert links, Ergebnis, Toleranz).
ZEHNER = [("1,2 · 10<sup>10</sup> kg · 9,81 N/kg · 300 m ≈ 3,53 · 10<sup>13</sup> J", 1.2e10 * G * 300, 3.53e13, 0.005e13),
          ("= 9810 MWh", 1.2e10 * G * 300 / 3.6e9, 9810, 1e-6),
          ("5 · 10<sup>10</sup> · 1,6 · 10<sup>−19</sup> C = 8 · 10<sup>−9</sup> C", 5e10 * E, 8e-9, 1e-21)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-si-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    for rechnung, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {'=' if tol < 1e-6 else '≈'} {ergebnis}"
        assert zeile in text, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-12)
    for stueck, links, ergebnis, tol in ZEHNER:
        assert stueck in quelle, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(links, ergebnis, stueck, tol)
    return len(RECHNUNGEN) + len(ZEHNER)


FIGUREN = [fig_ladung, fig_spannung, fig_strom, fig_spule, fig_induktion, tabelle_trafo, fig_wechsel,
           fig_fluss, tabelle_kraftwerke, fig_solar, fig_co2, tabelle_geraete]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    pfad = pathlib.Path(__file__).parent / "si-figuren.txt"
    pfad.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
