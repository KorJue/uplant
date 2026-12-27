#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Dynamische Prozesse“ (Physik, Klasse 8).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: gleichförmige und beschleunigte
Bewegung, Michaels Fahrt (anfahren, gleichförmig, bremsen), Pfeile im Fluss, Federn, Reibung, Ortsfaktoren,
Kräfteparallelogramm, Kraft-Weg-Rechtecke, Hebel, Flaschenzug, Anhalteweg, Gravitationsfeld und die Energie einer Kiste. Das Skript prüft dabei, was die
Formelsammlung behauptet — Steigungen, Flächen, gleiche Arbeit, Gleichgewicht am Hebel — und rechnet die
Zahlen im Text der Quelle nach (wie ta-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 dp-svgs.py      schreibt dp-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, pruefe_im_bild, setze_flaeche, svg, txt)

G = {"Erde": 9.81, "Mond": 1.62, "Mars": 3.71, "Jupiter": 24.79}


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


class Rahmen:
    """Ein Diagramm mit Weltkoordinaten (wie in ta-svgs.py)."""
    def __init__(self, x0, y0, b, h, xmin, xmax, ymin, ymax):
        self.x0, self.y0, self.b, self.h = x0, y0, b, h
        self.xmin, self.xmax, self.ymin, self.ymax = xmin, xmax, ymin, ymax

    def X(self, x):
        return self.x0 + (x - self.xmin) / (self.xmax - self.xmin) * self.b

    def Y(self, y):
        return self.y0 + self.h - (y - self.ymin) / (self.ymax - self.ymin) * self.h

    def achsen(self, xmarken, ymarken, xname, yname, xst=0, yst=0):
        t = []
        for y in ymarken:
            t.append(lin((self.x0, self.Y(y)), (self.x0 + self.b, self.Y(y)), "#d5dae0", 0.5))
            t.append(txt(self.x0 - 2, self.Y(y) + 2, de(y, yst), GRAU, 5.4, 400, "end"))
        for x in xmarken:
            t.append(lin((self.X(x), self.Y(self.ymin)), (self.X(x), self.Y(self.ymin) + 2), SCHWARZ, 0.6))
            t.append(txt(self.X(x), self.Y(self.ymin) + 8, de(x, xst), GRAU, 5.4))
        t.append(lin((self.x0, self.Y(self.ymin)), (self.x0 + self.b, self.Y(self.ymin)), SCHWARZ, 0.8))
        t.append(lin((self.x0, self.y0), (self.x0, self.Y(self.ymin)), SCHWARZ, 0.8))
        t.append(txt(self.x0 + self.b, self.Y(self.ymin) + 15, xname, GRAU, 5.6, 400, "end"))
        t.append(txt(self.x0 + 2, self.y0 - 2, yname, GRAU, 5.6, 400, "start"))
        return t

    def kurve(self, fn, a, b, farbe, breite=1.3, n=160, strich=None):
        return polyline([(self.X(a + (b - a) * i / n), self.Y(fn(a + (b - a) * i / n))) for i in range(n + 1)], farbe, breite, strich)

    def zug(self, pts, farbe, breite=1.3, strich=None):
        return polyline([(self.X(x), self.Y(y)) for x, y in pts], farbe, breite, strich)

    def flaeche(self, pts, farbe):
        p = [(self.X(x), self.Y(y)) for x, y in pts]
        for q in p:
            pruefe_im_bild(q[0], q[1], "Fläche")
        d = " ".join(f"{f(a)},{f(b)}" for a, b in p)
        return f'<polygon points="{d}" fill="{farbe}" fill-opacity="0.18" stroke="{farbe}" stroke-width="0.8"/>'


def pfeil(p1, p2, farbe, breite=1.4):
    """Ein Pfeil von p1 nach p2 mit eigenem Dreieck als Spitze."""
    L = math.dist(p1, p2)
    ux, uy = (p2[0] - p1[0]) / L, (p2[1] - p1[1]) / L
    s = min(4.2, L * 0.5)
    fx, fy = p2[0] - ux * s, p2[1] - uy * s
    nx, ny = -uy, ux
    spitze = [p2, (fx + nx * s * 0.45, fy + ny * s * 0.45), (fx - nx * s * 0.45, fy - ny * s * 0.45)]
    for q in spitze:
        pruefe_im_bild(q[0], q[1], "Pfeilspitze")
    d = " ".join(f"{f(a)},{f(b)}" for a, b in spitze)
    return lin(p1, (fx, fy), farbe, breite) + f'<polygon points="{d}" fill="{farbe}"/>'


def s_fahrt(t):
    if t <= 5:
        return 1.5 * t * t
    if t <= 15:
        return 37.5 + 15 * (t - 5)
    u = t - 15
    return 187.5 + 15 * u - 1.5 * u * u


# ---------- Figur 1: gleichförmige Bewegung ----------

def fig_gleichfoermig():
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    r = Rahmen(24, 8, 266, 68, 0, 10, 0, 80)
    t = r.achsen(range(0, 11, 2), [0, 20, 40, 60, 80], "t in s", "s in m")
    for v, farbe, name in [(4, BLAU, "v = 4 m/s"), (8, ORANGE, "v = 8 m/s")]:
        gleich(v * 10 / 10, v, "Steigung")
        t.append(r.zug([(0, 0), (min(10, 80 / v), min(80, 10 * v))], farbe, 1.5))
        # Namen neben die Linienmitte: am Ende lägen sie auf dem Steigungsdreieck.
        t.append(txt(r.X(6) - 2, r.Y(48) - 4, name, farbe, 5.6, 700, "end") if v == 8 else txt(r.X(3) + 2, r.Y(12) + 9, name, farbe, 5.6, 700, "start"))
    # Steigungsdreieck an v = 4 m/s von 5 s bis 10 s: 20 m in 5 s.
    gleich(4 * 10 - 4 * 5, 20, "Steigungsdreieck")
    t.append(r.zug([(5, 20), (10, 20), (10, 40)], GRAU, 0.8, "2 1.5"))
    t.append(txt(r.X(7.5), r.Y(20) + 6, "5 s", GRAU, 5.2))
    t.append(txt(r.X(10) - 2, r.Y(30) + 2, "20 m", GRAU, 5.2, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 2: Durchschnitts- und Momentangeschwindigkeit ----------

def fig_momentan():
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    r = Rahmen(24, 8, 266, 68, 0, 20, 0, 240)
    t = r.achsen(range(0, 21, 4), [0, 80, 160, 240], "t in s", "s in m")
    gleich(s_fahrt(20), 225, "Weg der ganzen Fahrt")
    t.append(r.kurve(s_fahrt, 0, 20, BLAU, 1.5, 200))
    # Durchschnitt zwischen 2 s und 7 s (orange) und Tacho bei 2 s (grün, Steigung 6 m/s).
    vd = (s_fahrt(7) - s_fahrt(2)) / 5
    gleich(vd, 12.3, "Durchschnitt 2 s bis 7 s")
    t.append(r.zug([(2, s_fahrt(2)), (7, s_fahrt(7))], ORANGE, 1.4))
    t.append(kreis((r.X(2), r.Y(s_fahrt(2))), 1.6, ORANGE, ORANGE, 0.6))
    t.append(kreis((r.X(7), r.Y(s_fahrt(7))), 1.6, ORANGE, ORANGE, 0.6))
    t.append(r.zug([(0.5, s_fahrt(2) - 6 * 1.5), (5, s_fahrt(2) + 6 * 3)], GRUEN, 1.0, "2 1.5"))
    t.append(txt(r.X(7) + 4, r.Y(s_fahrt(7)) + 9, "orange: Durchschnitt Δs : Δt von 2 s bis 7 s", ORANGE, 5.4, 700, "start"))
    t.append(txt(r.X(7) + 4, r.Y(s_fahrt(7)) + 17, "grün: Tacho bei 2 s — so steil wie die Kurve", GRUEN, 5.4, 700, "start"))
    t.append(txt(r.X(20) - 1, r.Y(225) + 8, "225 m in 20 s", GRAU, 5.2, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 3: Vektoren — drei Fälle am Boot ----------

def fig_vektoren():
    B_, H_ = 300.0, 72.0
    setze_flaeche(B_, H_)
    k = 12.0                        # 12 Einheiten je m/s
    vb, vf = 3.0, 1.5
    t = []
    # gleiche Richtung
    x0, y0 = 8, 22
    t += [pfeil((x0, y0), (x0 + vf * k, y0), ORANGE), pfeil((x0 + vf * k, y0), (x0 + (vf + vb) * k, y0), BLAU),
          pfeil((x0, y0 + 9), (x0 + (vf + vb) * k, y0 + 9), GRUEN)]
    t.append(txt(x0, y0 + 22, "gleiche Richtung:", SCHWARZ, 5.6, 700, "start"))
    t.append(txt(x0, y0 + 30, "v = 3 + 1,5 = 4,5 m/s", GRUEN, 5.6, 700, "start"))
    # entgegengesetzt
    x0 = 92
    t += [pfeil((x0, y0), (x0 + vf * k, y0), ORANGE), pfeil((x0 + vf * k, y0 - 5), (x0 + (vf - vb) * k + 18, y0 - 5), BLAU),
          pfeil((x0 + 18, y0 + 9), (x0 + 18 + (vf - vb) * k, y0 + 9), GRUEN)]
    t.append(txt(x0 - 8, y0 + 22, "entgegengesetzt:", SCHWARZ, 5.6, 700, "start"))
    t.append(txt(x0 - 8, y0 + 30, "v = 3 − 1,5 = 1,5 m/s", GRUEN, 5.6, 700, "start"))
    # quer: gemessen
    x0, y0 = 196, 58
    gleich(math.hypot(vf, vb), 3.354, "quer", 1e-3)
    t += [pfeil((x0, y0), (x0 + vf * k, y0), ORANGE), pfeil((x0 + vf * k, y0), (x0 + vf * k, y0 - vb * k), BLAU),
          pfeil((x0, y0), (x0 + vf * k, y0 - vb * k), GRUEN)]
    t.append(txt(x0 + 26, y0 - 26, "quer:", SCHWARZ, 5.6, 700, "start"))
    t.append(txt(x0 + 26, y0 - 18, "gemessen v ≈ 3,4 m/s", GRUEN, 5.6, 700, "start"))
    t.append(txt(x0 + 26, y0 - 10, "(nicht 4,5 m/s)", GRAU, 5.2, 400, "start"))
    t.append(txt(8, 6, "orange: Fluss 1,5 m/s · blau: Boot 3 m/s · grün: zusammen", GRAU, 5.2, 400, "start"))
    return svg(B_, H_, t)


# ---------- Figur 4: gleichmäßig beschleunigte Bewegung ----------

def fig_beschleunigung():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    a, t1 = 2.0, 4.0
    links = Rahmen(22, 8, 118, 64, 0, 6, 0, 12)
    rechts = Rahmen(172, 8, 118, 64, 0, 6, 0, 36)
    t = links.achsen(range(0, 7), [0, 4, 8, 12], "t in s", "v in m/s") + rechts.achsen(range(0, 7), [0, 12, 24, 36], "t in s", "s in m")
    gleich(0.5 * (a * t1) * t1, 16, "Dreiecksfläche")
    t.append(links.flaeche([(0, 0), (t1, a * t1), (t1, 0)], GRUEN))
    t.append(links.zug([(0, 0), (6, 12)], BLAU, 1.5))
    t.append(txt(links.X(2.8), links.Y(1.6), "s = 16 m", GRUEN, 5.6, 700))
    t.append(txt(links.X(4.1), links.Y(8) - 3, "v = 8 m/s", BLAU, 5.4, 700, "end"))
    t.append(rechts.kurve(lambda x: 0.5 * a * x * x, 0, 6, BLAU, 1.5))
    t.append(kreis((rechts.X(t1), rechts.Y(16)), 1.6, GRUEN, GRUEN, 0.6))
    t.append(txt(rechts.X(t1) - 3, rechts.Y(16) - 3, "16 m nach 4 s", GRUEN, 5.4, 700, "end"))
    return svg(B_, H_, t)


# ---------- Figur 5: Videoanalyse (optional) ----------

def fig_video():
    B_, H_ = 300.0, 40.0
    setze_flaeche(B_, H_)
    X = lambda cm: 10 + cm * 4.6
    t = [lin((X(0), 22), (X(60), 22), SCHWARZ, 0.8)]
    for cm in range(0, 61, 10):
        t.append(lin((X(cm), 22), (X(cm), 25), SCHWARZ, 0.6))
        t.append(txt(X(cm), 32, f"{cm} cm", GRAU, 5.2))
    for k in range(0, 11):
        s = 0.6 * k * k
        t.append(kreis((X(s), 16), 1.9, BLAU, "#dbe5ff", 0.7))
        if k not in (1,):
            t.append(txt(X(s), 9, str(k), BLAU, 5.0, 700))
    gleich(0.6 * 4 * 4 - 0.6 * 3 * 3, 4.2, "Bildabstand 3 → 4")
    gleich(0.6 * 5 * 5 - 0.6 * 4 * 4, 5.4, "Bildabstand 4 → 5")
    t.append(txt(X(60), 39, "alle 0,1 s ein Bild", GRAU, 5.0, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 6: Hookesches Gesetz ----------

def fig_hooke():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    r = Rahmen(24, 8, 266, 60, 0, 10, 0, 5)
    t = r.achsen(range(0, 11, 2), range(0, 6), "Verlängerung s in cm", "F in N")
    for D, farbe, name in [(0.5, BLAU, "weich: D = 0,5 N/cm"), (2.0, ORANGE, "hart: D = 2 N/cm")]:
        t.append(r.zug([(0, 0), (5 / D, 5)], farbe, 1.5))
        for F in (1, 2, 3, 4):
            gleich(D * (F / D), F, "F = D · s")
            t.append(kreis((r.X(F / D), r.Y(F)), 1.5, farbe, farbe, 0.6))
        t.append(txt(r.X(5 / D) + (3 if D > 1 else -3), r.Y(5) + 8, name, farbe, 5.4, 700, "start" if D > 1 else "end"))
    return svg(B_, H_, t)


# ---------- Figur 7: Reibung ----------

def fig_reibung():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    r = Rahmen(24, 8, 266, 56, 0, 24, 0, 20)
    t = r.achsen(range(0, 25, 4), [0, 4, 8, 12, 16, 20], "Zugkraft F in N", "Reibungskraft in N")
    t.append(r.zug([(0, 0), (16, 16)], BLAU, 1.5))
    t.append(r.zug([(16, 16), (16, 10)], GRAU, 0.8, "2 1.5"))
    t.append(r.zug([(16, 10), (24, 10)], BLAU, 1.5))
    t.append(txt(r.X(8), r.Y(8) - 4, "Haftreibung = Zugkraft", BLAU, 5.4, 700, "end"))
    t.append(txt(r.X(16) + 2, r.Y(16) + 2, "höchstens 16 N", GRAU, 5.2, 400, "start"))
    t.append(txt(r.X(20), r.Y(10) + 8, "Gleitreibung 10 N", BLAU, 5.4, 700))
    return svg(B_, H_, t)


# ---------- Tabelle 8: Ortsfaktoren ----------

def tabelle_ortsfaktor():
    kopf = "<tr><th>Ort</th>" + "".join(f"<th>{o}</th>" for o in G) + "</tr>"
    z1 = "<tr><td class='l b'>g in N/kg</td>" + "".join(f"<td>{de(g, 2)}</td>" for g in G.values()) + "</tr>"
    z2 = "<tr><td class='l b'>F<sub>G</sub> von 50 kg</td>" + "".join(f"<td>{de(50 * g, 1).replace('.', '')} N</td>" for g in G.values()) + "</tr>"
    gleich(50 * G["Erde"], 490.5, "50 kg auf der Erde")
    return "<table>" + kopf + z1 + z2 + "</table>"


# ---------- Figur 9: Kräfteparallelogramm ----------

def fig_parallelogramm():
    B_, H_ = 300.0, 70.0
    setze_flaeche(B_, H_)
    F1, F2, w = 80.0, 60.0, math.radians(60)
    k = 0.6
    P = (60.0, 60.0)
    E1 = (P[0] + F1 * k, P[1])
    E2 = (P[0] + F2 * k * math.cos(w), P[1] - F2 * k * math.sin(w))
    ER = (E1[0] + E2[0] - P[0], E1[1] + E2[1] - P[1])
    Fres = math.hypot(F1 + F2 * math.cos(w), F2 * math.sin(w))
    gleich(Fres, 121.66, "resultierende Kraft", 0.01)
    gleich(math.dist(P, ER) / k, Fres, "Diagonale", 1e-6)
    t = [lin(E1, ER, GRAU, 0.6, "2 1.5"), lin(E2, ER, GRAU, 0.6, "2 1.5"),
         pfeil(P, E1, ROT), pfeil(P, E2, ORANGE), pfeil(P, ER, GRUEN)]
    t.append(txt(E1[0] + 2, E1[1] + 2, "F<tspan dy='1.5' font-size='4'>1</tspan> = 80 N", ROT, 5.4, 700, "start"))
    t.append(txt(E2[0] - 3, E2[1] + 1, "F<tspan dy='1.5' font-size='4'>2</tspan> = 60 N", ORANGE, 5.4, 700, "end"))
    t.append(txt(ER[0] + 3, ER[1] + 2, "F<tspan dy='1.5' font-size='4'>res</tspan> ≈ 122 N (gemessen)", GRUEN, 5.4, 700, "start"))
    t.append(txt(P[0] + 14, P[1] - 4, "60°", GRAU, 5.0))
    return svg(B_, H_, t)


# ---------- Figur 10: Arbeit — gleiche Kraft-Weg-Rechtecke ----------

def fig_arbeit():
    B_, H_ = 300.0, 90.0
    setze_flaeche(B_, H_)
    r = Rahmen(26, 8, 264, 62, 0, 4.5, 0, 600)
    t = r.achsen([0, 1, 2, 3, 4], [0, 150, 300, 450, 600], "Weg s in m", "Kraft F in N")
    FG, h = 600.0, 1.0
    for l, farbe in [(1, GRAU), (2, BLAU), (4, GRUEN)]:
        F = FG * h / l
        gleich(F * l, FG * h, "Arbeit gleich")
        t.append(rect(r.X(0), r.Y(F), r.X(l) - r.X(0), r.Y(0) - r.Y(F), farbe, farbe, 0.8, 0.12))
        # Im Rechteck unter seiner Oberkante: darüber lägen Achsenname und Hyperbel.
        t.append(txt(r.X(l) - 2, r.Y(F) + 7, f"{de(F)} N · {de(l)} m", farbe, 5.2, 700, "end"))
    t.append(r.kurve(lambda s: FG * h / s, 1, 4.5, GRAU, 0.8, strich="2 1.5"))
    t.append(txt(r.X(3.2), r.Y(330), "immer W = 600 J", GRUEN, 5.6, 700))
    return svg(B_, H_, t)


# ---------- Figur 11: Hebel ----------

def fig_hebel():
    B_, H_ = 300.0, 60.0
    setze_flaeche(B_, H_)
    F2, a2, a1 = 300.0, 0.5, 1.5
    F1 = F2 * a2 / a1
    gleich(F1, 100, "Hebelgesetz")
    gleich(F1 * a1, F2 * a2, "Gleichgewicht")
    D = (120.0, 30.0)
    k = 80.0
    t = [lin((D[0] - a2 * k - 8, D[1]), (D[0] + a1 * k + 8, D[1]), SCHWARZ, 2.0),
         f'<polygon points="{f(D[0])},{f(D[1])} {f(D[0] - 6)},{f(D[1] + 14)} {f(D[0] + 6)},{f(D[1] + 14)}" fill="#e6e9ed" stroke="{GRAU}" stroke-width="0.6"/>']
    t.append(rect(D[0] - a2 * k - 7, D[1] + 4, 14, 10, ORANGE, "#fdebd3", 0.7))
    t.append(lin((D[0] - a2 * k, D[1]), (D[0] - a2 * k, D[1] + 4), GRAU, 0.6))
    t.append(pfeil((D[0] - a2 * k, D[1] + 14), (D[0] - a2 * k, D[1] + 26), ORANGE))
    t.append(pfeil((D[0] + a1 * k, D[1] - 14), (D[0] + a1 * k, D[1] - 2), ROT))
    t.append(lin((D[0] - a2 * k, D[1] - 8), (D[0], D[1] - 8), GRAU, 0.6, "2 1.5"))
    t.append(lin((D[0], D[1] - 8), (D[0] + a1 * k, D[1] - 8), GRAU, 0.6, "2 1.5"))
    t.append(txt(D[0] - a2 * k / 2, D[1] - 10, "a₂ = 0,5 m", ORANGE, 5.2, 700))
    t.append(txt(D[0] + a1 * k / 2, D[1] - 10, "a₁ = 1,5 m", ROT, 5.2, 700))
    t.append(txt(D[0] - a2 * k - 9, D[1] + 22, "F₂ = 300 N", ORANGE, 5.2, 700, "end"))
    t.append(txt(D[0] + a1 * k + 4, D[1] - 8, "F₁ = 100 N", ROT, 5.2, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 12: Flaschenzug mit vier tragenden Seilstücken ----------

def fig_flaschenzug():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    n, d, oben, unten, x0 = 4, 10.0, 12.0, 46.0, 30.0
    xs = [x0 + i * d for i in range(n + 1)]
    r = d / 2
    t = [rect(18, 2, 66, 4, GRAU, "#e6e9ed", 0.6), lin((xs[0], 6), (xs[0], oben), GRAU, 0.8)]
    for i in range(n):
        t.append(lin((xs[i], oben), (xs[i], unten), SCHWARZ, 0.8))
    tragend = n
    for i in range(n - 1):
        cy = unten if i % 2 == 0 else oben
        t.append(kreis((xs[i] + r, cy), r - 0.6, BLAU if cy == unten else GRAU, "#dbe5ff" if cy == unten else "#e6e9ed", 0.6))
    t.append(kreis((xs[n - 1] + r, oben), r - 0.6, GRAU, "#e6e9ed", 0.6))
    t.append(lin((xs[n - 1] + r, oben - r), (150, oben - r), SCHWARZ, 0.8))
    t.append(pfeil((150, oben - r), (162, oben - r), ROT))
    t.append(lin((xs[0], unten), (xs[n - 1], unten), SCHWARZ, 1.2))
    t.append(lin(((xs[0] + xs[n - 1]) / 2, unten + r), ((xs[0] + xs[n - 1]) / 2, unten + 10), GRAU, 0.6))
    t.append(rect((xs[0] + xs[n - 1]) / 2 - 10, unten + 10, 20, 12, ORANGE, "#fdebd3", 0.7))
    gleich(tragend, 4, "tragende Seilstücke")
    t.append(txt(166, oben - r + 2, "F = F<tspan dy='1.5' font-size='4'>G</tspan> : 4", ROT, 5.6, 700, "start"))
    t.append(txt(98, 34, "4 tragende Seilstücke:", SCHWARZ, 5.6, 700, "start"))
    t.append(txt(98, 42, "Last 1 m höher → 4 m Seil ziehen", GRAU, 5.4, 400, "start"))
    t.append(txt(98, 50, "F · s = F<tspan dy='1.5' font-size='4'>G</tspan> · h", GRUEN, 5.6, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 13: Anhalteweg (optional) ----------

def fig_anhalten():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    v, a, tr = 50 / 3.6, 8.0, 1.0
    tb = v / a
    sr, sb = v * tr, 0.5 * v * tb
    gleich(round(sr, 2), 13.89, "Reaktionsweg")
    gleich(round(sb, 2), 12.06, "Bremsweg")
    r = Rahmen(24, 8, 266, 56, 0, 3, 0, 16)
    t = r.achsen([0, 0.5, 1, 1.5, 2, 2.5, 3], [0, 4, 8, 12, 16], "t in s", "v in m/s", 1)
    t.append(r.flaeche([(0, 0), (0, v), (tr, v), (tr, 0)], ORANGE))
    t.append(r.flaeche([(tr, 0), (tr, v), (tr + tb, 0)], GRUEN))
    t.append(r.zug([(0, v), (tr, v), (tr + tb, 0)], BLAU, 1.5))
    t.append(txt(r.X(0.5), r.Y(v / 2) + 2, "Reaktionsweg", ORANGE, 5.4, 700))
    t.append(txt(r.X(0.5), r.Y(v / 2) + 9, "≈ 13,89 m", ORANGE, 5.4, 700))
    t.append(txt(r.X(tr + tb / 2), r.Y(2), "Bremsweg ≈ 12,06 m", GRUEN, 5.4, 700))
    t.append(txt(r.X(3), r.Y(15), "50 km/h, trocken (8 m/s²)", GRAU, 5.2, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 14: Gravitationsfeld der Erde über der Höhe ----------

def fig_gravitationsfeld():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    r = Rahmen(24, 8, 266, 56, 0, 36, 0, 10)
    t = r.achsen(range(0, 37, 6), [0, 2, 4, 6, 8, 10], "Höhe über dem Boden in 1000 km", "g in N/kg")
    feld = lambda h: 9.81 * (6.371 / (6.371 + h)) ** 2
    gleich(round(feld(0.4), 2), 8.69, "Feld in 400 km Höhe")
    gleich(feld(6.371), 9.81 / 4, "doppelter Abstand, ein Viertel")
    t.append(r.kurve(feld, 0, 36, BLAU, 1.5))
    for h, name, dy in [(0.4, "Raumstation: 8,69", 2), (6.371, "doppelter Abstand vom Erdmittelpunkt: ein Viertel", -3)]:
        t.append(kreis((r.X(h), r.Y(feld(h))), 1.6, GRUEN, GRUEN, 0.6))
        t.append(txt(r.X(h) + 5, r.Y(feld(h)) + dy, name, GRUEN, 5.4, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 15: Kiste ziehen und loslassen, zwei gleich große Rechtecke ----------

def fig_energie():
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    r = Rahmen(24, 8, 266, 56, 0, 9, 0, 40)
    t = r.achsen(range(0, 10), [0, 10, 20, 30, 40], "Weg s in m", "Kraft in N")
    F, FR, zug = 40.0, 10.0, 2.0
    halt = F * zug / FR
    gleich(halt, 8, "Weg bis zum Stillstand")
    for l, h, farbe in [(zug, F, ROT), (halt, FR, ORANGE)]:
        gleich(l * h, 80, "übertragene Energie")
        t.append(rect(r.X(0), r.Y(h), r.X(l) - r.X(0), r.Y(0) - r.Y(h), farbe, farbe, 0.8, 0.14))
    t.append(txt(r.X(1), r.Y(26), "Zugkraft: 80 J", ROT, 5.2, 700))
    t.append(txt(r.X(5), r.Y(5) + 2, "Reibung: 80 J in innere Energie", ORANGE, 5.4, 700))
    t.append(txt(r.X(2) + 4, r.Y(36), "losgelassen bei 2 m", GRAU, 5.2, 400, "start"))
    t.append(txt(r.X(8), r.Y(10) - 3, "Stillstand", GRAU, 5.2, 400, "end"))
    return svg(B_, H_, t)


# ---------- Die Zahlen im Text der Quelle ----------

def wert(ausdruck):
    s = ausdruck.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


RECHNUNGEN = [
    # (Rechnung wie in der Quelle, Ergebnis, Toleranz der angegebenen Stellen)
    ("300 : 3,6", "83,33", 0.005),
    ("(1,4 + 1,6 + 1,5 + 1,3 + 1,7) : 5", "1,5", 1e-9),
    ("2,0 : 1,5", "1,33", 0.005),
    ("225 : 20", "11,25", 1e-9),
    ("120 : 2,5", "48", 1e-9),
    ("250 − 50", "200", 1e-9),
    ("100 : 3,6", "27,78", 0.005),
    ("27,78 : 10", "2,78", 0.005),
    ("0,5 · 27,78 · 10", "138,9", 1e-9),
    ("4,2 : 0,1", "42", 1e-9),
    ("3 : 6", "0,5", 1e-9),
    ("30 : 20", "1,5", 1e-9),
    ("(18 − 10) : 4", "2", 1e-9),
    ("150 · 9,81", "1471,5", 1e-9),
    ("150 · 1,62", "243", 1e-9),
    ("480 − 450", "30", 1e-9),
    ("150 : 50", "3", 1e-9),
    ("150 : 75", "2", 1e-9),
    ("900 · 0,5 : 6", "75", 1e-9),
    ("490,5 · 3", "1471,5", 1e-9),
    ("1200 · 10 : 120", "100", 1e-9),
    ("2400 : 6", "400", 1e-9),
    ("6 · 5", "30", 1e-9),
    ("50 : 3,6", "13,89", 0.005),
    ("13,89 : 8", "1,74", 0.005),
    ("80 · 8,69", "695,2", 1e-9),
    ("(40 − 10) · 2", "60", 1e-9),
    ("60 : 10", "6", 1e-9),
]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-dp-quelle.html").read_text(encoding="utf-8")
    for rechnung, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {'=' if tol < 1e-6 else '≈'} {ergebnis}"
        assert zeile in quelle, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-12)
    return len(RECHNUNGEN)


FIGUREN = [fig_gleichfoermig, fig_momentan, fig_vektoren, fig_beschleunigung, fig_video, fig_hooke, fig_reibung,
           tabelle_ortsfaktor, fig_parallelogramm, fig_arbeit, fig_hebel, fig_flaschenzug, fig_anhalten,
           fig_gravitationsfeld, fig_energie]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    pfad = pathlib.Path(__file__).parent / "dp-figuren.txt"
    pfad.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
