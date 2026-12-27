#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Atombau und ionisierende Strahlung“ (Physik, Klasse 9).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: Streuversuch mit Trefferquote (r_K : r_A)², Isotope
mit A = Z + N, Abschirmung mit den Modellanteilen der Seite, die Uran-Radium-Reihe in der Nuklidkarte, Halbieren nach
jeder Halbwertszeit, die Dosisleiter mit Früh- und Spätschäden, Abstandsgesetz, Massendefekt der Spaltung und der
Fusion aus Atommassen, Kettenreaktion w^g, Abklingen des Abfalls und der Gewinnfaktor der Fusionsversuche. Das Skript
prüft dabei, was die Formelsammlung behauptet — Erhaltung von Massenzahl und Ladung, 8 α- und 6 β-Zerfälle, 1 : d²,
Δm = vorher − nachher, Q = heraus : hinein — und rechnet die Zahlen im Text der Quelle nach (wie dp-svgs.py). Stimmt
etwas nicht, bricht es ab.

    python3 as-svgs.py      schreibt as-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, pruefe_im_bild, setze_flaeche, svg, txt)

SYMBOL = {82: "Pb", 83: "Bi", 84: "Po", 86: "Rn", 88: "Ra", 90: "Th", 91: "Pa", 92: "U"}
# Die Uran-Radium-Reihe wie auf der Seite: (Z, A, Zerfallsart).
REIHE = [(92, 238, "a"), (90, 234, "b"), (91, 234, "b"), (92, 234, "a"), (90, 230, "a"), (88, 226, "a"), (86, 222, "a"), (84, 218, "a"),
         (82, 214, "b"), (83, 214, "b"), (84, 214, "a"), (82, 210, "b"), (83, 210, "b"), (84, 210, "a"), (82, 206, "s")]
MASSE = {"H1": 1.007825, "H2": 2.014102, "H3": 3.016049, "He4": 4.002602, "n": 1.008665}
# Spaltung auf vier Stellen wie auf der Seite.
M4 = {"U235": 235.0439, "n": 1.0087, "Ba141": 140.9144, "Kr92": 91.9262, "Xe140": 139.9216, "Sr94": 93.9154}
C = 3e8


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


class Rahmen:
    """Ein Diagramm mit Weltkoordinaten (wie in dp-svgs.py)."""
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


# ---------- Figur 1: Streuversuch ----------

def fig_streuung():
    B_, H_ = 300.0, 90.0
    setze_flaeche(B_, H_)
    t = []
    # Links das Atom von vorn mit dem Kern als Zehntel des Radius: (1 : 10)² = 1 % der Fläche.
    m, rA, q = (46, 46), 38, 0.1
    gleich((q * rA) ** 2 / rA ** 2, 0.01, "Trefferquote")
    t.append(kreis(m, rA, BLAU, "#dbe5ff", 0.8))
    t.append(kreis(m, rA * q, ROT, ROT, 0.6))
    t.append(txt(m[0], 88, "Kern: r<tspan font-size='4'>K</tspan> = r<tspan font-size='4'>A</tspan> : 10", GRAU, 5.4))
    # Rechts von der Seite: gerade Bahnen und eine, die am Kern abprallt.
    folie = 210
    t.append(rect(folie - 1.5, 10, 3, 70, GRAU, "#e6e9ed", 0.6))
    for y in (16, 26, 36, 56, 66, 76):
        t.append(lin((110, y), (292, y), ORANGE, 0.7))
    t.append(polyline([(110, 46), (folie, 46), (150, 20)], ROT, 1.2))
    t.append(polyline([(110, 49), (folie, 49), (262, 82)], ROT, 1.0))
    t.append(txt(150, 8, "α-Teilchen", ORANGE, 5.6, 700))
    t.append(txt(folie + 4, 8, "Goldfolie", GRAU, 5.4, 400, "start"))
    return svg(B_, H_, t)


# ---------- Tabelle 2: Isotope ----------

def tabelle_isotope():
    zeilen = [("Wasserstoff-1", 1, 1), ("Wasserstoff-2 (Deuterium)", 1, 2), ("Wasserstoff-3 (Tritium)", 1, 3),
              ("Kohlenstoff-12", 6, 12), ("Kohlenstoff-14", 6, 14), ("Uran-235", 92, 235), ("Uran-238", 92, 238)]
    kopf = "<tr><th>Nuklid</th><th>Z (Protonen)</th><th>N (Neutronen)</th><th>A = Z + N</th></tr>"
    reihen = []
    for name, z, a in zeilen:
        n = a - z
        gleich(z + n, a, name)
        reihen.append(f"<tr><td class='l'>{name}</td><td>{z}</td><td>{n}</td><td class='b'>{a}</td></tr>")
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 3: Abschirmung ----------

ANTEIL = {"α": [1, 0, 0, 0], "β": [1, 0.9, 0, 0], "γ": [1, 1, 0.97, 0.5]}


def fig_abschirmung():
    B_, H_ = 300.0, 78.0
    setze_flaeche(B_, H_)
    t = []
    xs = [70, 140, 210]          # Papier, 5 mm Aluminium, 1 cm Blei
    namen = ["Papier", "5 mm Al", "1 cm Blei"]
    for x, n, b, farbe in zip(xs, namen, [1.5, 4, 8], ["#fffdf5", "#d5dae0", "#9aa4b1"]):
        t.append(rect(x, 4, b, 60, GRAU, farbe, 0.6))
        t.append(txt(x + b / 2, 74, n, GRAU, 5.4))
    for i, (art, farbe) in enumerate([("α", ORANGE), ("β", BLAU), ("γ", VIOLETT)]):
        y = 14 + 20 * i
        a = ANTEIL[art]
        # Der Strahl endet am ersten Absorber, hinter dem nichts mehr ankommt; γ geht bis zum Ende, nur blasser.
        ende = next((xs[k - 1] for k in range(1, 4) if a[k] == 0), 292)
        if art == "α":
            gleich(a[1], 0, "α hinter Papier")
        if art == "β":
            gleich(a[2], 0, "β hinter Aluminium")
        if art == "γ":
            gleich(a[3], 0.5, "γ hinter 1 cm Blei")
        t.append(lin((22, y), (ende, y), farbe, 2.4))
        t.append(txt(12, y + 2, art, farbe, 6.4, 700))
    return svg(B_, H_, t)


# ---------- Figur 4: Zerfallsreihe in der Nuklidkarte ----------

def fig_nuklidkarte():
    B_, H_ = 300.0, 116.0
    setze_flaeche(B_, H_)
    z = 9.0
    X = lambda n: 26 + (n - 124) * z
    Y = lambda zz: 4 + (92 - zz) * z
    t = []
    na = nb = 0
    for i, (zz, a, art) in enumerate(REIHE):
        if i:
            z0, a0, art0 = REIHE[i - 1]
            if art0 == "a":
                na += 1
                gleich(a0 - a, 4, "α: A − 4")
                gleich(z0 - zz, 2, "α: Z − 2")
            else:
                nb += 1
                gleich(a0, a, "β: A gleich")
                gleich(zz - z0, 1, "β: Z + 1")
    gleich(na, 8, "Zahl der α-Zerfälle")
    gleich(nb, 6, "Zahl der β-Zerfälle")
    for zz in range(82, 93, 2):
        t.append(txt(22, Y(zz) + z / 2 + 2, f"{zz}", GRAU, 4.8, 400, "end"))
    for n in range(124, 147, 4):
        t.append(txt(X(n) + z / 2, Y(82) + z + 7, f"{n}", GRAU, 4.8))
    t.append(txt(X(146) + z, Y(82) + z + 14, "N", GRAU, 5.4, 400, "end"))
    t.append(txt(4, 6, "Z", GRAU, 5.4, 400, "start"))
    for i in range(len(REIHE) - 1):
        z0, a0, art0 = REIHE[i]
        z1, a1, _ = REIHE[i + 1]
        p0 = (X(a0 - z0) + z / 2, Y(z0) + z / 2)
        p1 = (X(a1 - z1) + z / 2, Y(z1) + z / 2)
        t.append(lin(p0, p1, ORANGE if art0 == "a" else BLAU, 0.9))
    for zz, a, art in REIHE:
        farbe = {"a": "#fdebd3", "b": "#dbe5ff", "s": "#59636e"}[art]
        t.append(rect(X(a - zz) + 0.5, Y(zz) + 0.5, z - 1, z - 1, GRAU, farbe, 0.4))
    t.append(txt(X(146) + z / 2, Y(92) - 0.5 + z + 6.5, "U-238", SCHWARZ, 4.6, 700))
    t.append(txt(X(124) + z / 2, Y(82) - 3, "Pb-206", SCHWARZ, 4.6, 700))
    t.append(txt(200, 70, "8 α-Zerfälle (orange)", ORANGE, 5.4, 700, "start"))
    t.append(txt(200, 79, "6 β-Zerfälle (blau)", BLAU, 5.4, 700, "start"))
    return svg(B_, H_, t)


# ---------- Figur 5: Halbwertszeit ----------

def fig_halbwertszeit():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    # Die Achse reicht bis 450: Bei 400 stünde die Zahl über dem ersten Balken in der Achsenbeschriftung.
    r = Rahmen(30, 8, 258, 64, 0, 6, 0, 450)
    t = r.achsen(range(0, 7), [0, 100, 200, 300, 400], "Zeit in Halbwertszeiten", "Kerne")
    for k in range(7):
        n = 400 / 2 ** k
        gleich(n * 2 ** k, 400, f"Halbieren {k}")
        t.append(rect(r.X(k) - 7, r.Y(n), 14, r.Y(0) - r.Y(n), BLAU, "#dbe5ff", 0.6))
        t.append(txt(r.X(k), r.Y(n) - 2, de(n, 2 if n % 1 else 0), BLAU, 5.0, 700))
    return svg(B_, H_, t)


# ---------- Figur 6: Abstandsgesetz ----------

def fig_abstand():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    r = Rahmen(30, 8, 258, 64, 0, 4, 0, 160)
    t = r.achsen([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4], [0, 40, 80, 120, 160], "Abstand d in m", "Dosisleistung in µSv/h", 1)
    t.append(r.kurve(lambda d: 40 / d ** 2, 0.5, 4, BLAU, 1.3))
    for d in (1, 2, 4):
        w = 40 / d ** 2
        gleich(w * d * d, 40, f"1 : d² bei {d} m")
        t.append(kreis((r.X(d), r.Y(w)), 2.2, GRUEN, GRUEN, 0.5))
        # Bei 4 m stünde die Beschriftung rechts über den Rand hinaus: dort links vom Punkt.
        t.append(txt(r.X(d) + (3 if d < 4 else -3), r.Y(w) - 3, f"{de(w, 1 if w % 1 else 0)} µSv/h", GRUEN, 5.2, 700, "start" if d < 4 else "end"))
    return svg(B_, H_, t)


# ---------- Tabelle 7: Massendefekt ----------

def tabelle_fusion():
    reaktionen = [("Sonne: 4 <sup>1</sup>H → <sup>4</sup>He", [MASSE["H1"]] * 4, [MASSE["He4"]]),
                  ("Reaktor: <sup>2</sup>H + <sup>3</sup>H → <sup>4</sup>He + n", [MASSE["H2"], MASSE["H3"]], [MASSE["He4"], MASSE["n"]])]
    kopf = "<tr><th>Fusion</th><th>vorher in u</th><th>nachher in u</th><th>Δm in u</th><th>Anteil</th></tr>"
    reihen = []
    for name, vor, nach in reaktionen:
        v, n = sum(vor), sum(nach)
        dm = v - n
        assert dm > 0, f"{name}: kein Massendefekt"
        reihen.append(f"<tr><td class='l'>{name}</td><td>{de(v, 6)}</td><td>{de(n, 6)}</td><td class='b'>{de(dm, 6)}</td><td>{de(100 * dm / v, 3)} %</td></tr>")
    gleich(round(100 * (4 * MASSE["H1"] - MASSE["He4"]) / (4 * MASSE["H1"]), 3), 0.712, "Sonne 0,712 %")
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 8: Kettenreaktion ----------

def fig_kette():
    B_, H_ = 300.0, 78.0
    setze_flaeche(B_, H_)
    t = []
    w, G = 2, 3
    pos = {}
    for g in range(G + 1):
        n = w ** g
        for j in range(n):
            pos[(g, j)] = (40 + (j + 0.5) * 240 / n, 8 + g * 20)
    for g in range(G):
        for j in range(w ** g):
            for q in range(w):
                t.append(lin(pos[(g, j)], pos[(g + 1, j * w + q)], GRAU, 0.6))
    for (g, j), p in pos.items():
        t.append(kreis(p, 3.6, ORANGE, "#fdebd3", 0.6))
    for g in range(G + 1):
        gleich(sum(1 for (gg, _) in pos if gg == g), w ** g, f"Generation {g}")
        t.append(txt(296, 8 + g * 20 + 2, f"{w ** g}", ORANGE, 5.6, 700, "end"))
        t.append(txt(6, 8 + g * 20 + 2, f"g = {g}", GRAU, 5.0, 400, "start"))
    return svg(B_, H_, t)


# ---------- Tabelle 9: Abklingen ----------

def tabelle_abklingen():
    zeilen = [("Iod-131", 8, "d"), ("Strontium-90", 28.8, "a"), ("Cäsium-137", 30, "a"), ("Plutonium-239", 24110, "a")]
    kopf = "<tr><th>Nuklid</th><th>T</th><th>3 · T: ⅛ übrig</th><th>10 · T: 1 : 1024 übrig</th></tr>"
    gleich(2 ** 10, 1024, "zehnmal halbieren")
    reihen = [f"<tr><td class='l'>{n}</td><td>{de(T, 1 if T % 1 else 0)} {e}</td><td>{de(3 * T, 1 if (3 * T) % 1 else 0)} {e}</td><td class='b'>{de(10 * T, 0)} {e}</td></tr>" for n, T, e in zeilen]
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 10: Dosisleiter mit Früh- und Spätschäden ----------

def fig_leiter():
    """Waagerecht von 0,01 mSv bis 10.000 mSv, jede Zehnerpotenz gleich weit (wie auf der Seite, dort senkrecht)."""
    B_, H_ = 300.0, 70.0
    setze_flaeche(B_, H_)
    x0, x1, ya = 14.0, 290.0, 30.0
    dek = (x1 - x0) / 6
    X = lambda h: x0 + (math.log10(h) + 2) * dek
    t = [lin((x0, ya), (x1, ya), SCHWARZ, 0.7)]
    for k in range(-2, 5):
        h = 10.0 ** k
        t.append(lin((X(h), ya), (X(h), ya + 2.5), SCHWARZ, 0.6))
        t.append(txt(X(h), ya + 8.5, de(h, 2 if h < 0.1 else (1 if h < 1 else 0)), GRAU, 5.0))
    gleich(X(10000) - X(1000), X(1) - X(0.1), "gleich weite Zehnerpotenzen")
    t.append(txt(x1, ya + 15, "Äquivalenzdosis H in mSv, jeder große Strich: zehnmal so viel", GRAU, 5.0, 400, "end"))
    # Über der Leiter die Beispiele in drei Zeilen: 2,1 mSv, 10 mSv und 20 mSv liegen so dicht, dass ihre Beschriftungen in
    # einer Zeile ineinanderliefen (geschätzte Breiten: 93–149, 137–167 und 142–190 Punkte).
    for h, name, yt in [(0.02, "Röntgen Lunge", 21), (0.1, "Flug New York", 7), (2.1, "natürlich im Jahr", 21), (10, "CT Bauch", 14), (20, "Grenzwert Beruf", 7)]:
        t.append(lin((X(h), ya), (X(h), yt + 1.5), GRAU, 0.4, "1.5 1.2"))
        t.append(txt(X(h), yt, f"{name} {de(h, 2 if h < 0.1 else (1 if h % 1 else 0))}", GRAU, 4.8))
    # Darunter die Bänder: Spätschäden über die ganze Leiter, Frühschäden ab 500 mSv.
    t.append(rect(x0, ya + 18, x1 - x0, 7, ORANGE, "#fdebd3", 0.5))
    t.append(txt((x0 + X(500)) / 2, ya + 23.5, "Spätschäden: bei jeder Dosis möglich, Risiko ≈ 5 % je Sv", ORANGE, 4.8, 700))
    t.append(rect(X(500), ya + 27, x1 - X(500), 7, ROT, "#f4c7c3", 0.5))
    t.append(txt(X(500) - 2, ya + 32.5, "Frühschäden ab etwa 500 mSv", ROT, 4.8, 700, "end"))
    gleich(round(X(500) - X(100), 3), round(dek * math.log10(5), 3), "500 mSv an ihrer Stelle")
    return svg(B_, H_, t)


# ---------- Tabelle 11: Massendefekt der Spaltung ----------

def tabelle_spaltung():
    spaltungen = [("Ba-141 + Kr-92 + 3 n", [M4["Ba141"], M4["Kr92"]] + [M4["n"]] * 3, (141, 92, 3), (56, 36)),
                  ("Xe-140 + Sr-94 + 2 n", [M4["Xe140"], M4["Sr94"]] + [M4["n"]] * 2, (140, 94, 2), (54, 38))]
    vor = round(M4["U235"] + M4["n"], 4)
    gleich(vor, 236.0526, "vorher")
    kopf = "<tr><th>U-235 + n →</th><th>vorher in u</th><th>nachher in u</th><th>Δm in u</th><th>Anteil am Urankern</th></tr>"
    reihen = []
    for name, nach_l, (a1, a2, k), (z1, z2) in spaltungen:
        assert a1 + a2 + k == 236 and z1 + z2 == 92, f"{name}: Massenzahl oder Ladung nicht erhalten"
        nach = round(sum(nach_l), 4)
        dm = round(vor - nach, 4)
        assert dm > 0, f"{name}: kein Massendefekt"
        reihen.append(f"<tr><td class='l'>{name}</td><td>{de(vor, 4)}</td><td>{de(nach, 4)}</td><td class='b'>{de(dm, 4)}</td><td>{de(100 * dm / M4['U235'], 4)} %</td></tr>")
    gleich(round(vor - round(M4["Ba141"] + M4["Kr92"] + 3 * M4["n"], 4), 4), 0.1859, "Δm Barium")
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Tabelle 12: Gewinnfaktor der Fusionsversuche ----------

def tabelle_gewinn():
    versuche = [("JET 1997 (Tokamak)", 16, 24, "MW"), ("NIF 2022 (Laser)", 3.15, 2.05, "MJ"), ("NIF 2025 (Laser)", 8.6, 2.08, "MJ"), ("ITER, Ziel (Tokamak)", 500, 50, "MW")]
    kopf = "<tr><th>Versuch</th><th>hinein</th><th>heraus</th><th>Q</th></tr>"
    reihen = []
    for name, heraus, hinein, e in versuche:
        q = heraus / hinein
        reihen.append(f"<tr><td class='l'>{name}</td><td>{de(hinein, 2 if hinein % 1 else 0)} {e}</td><td>{de(heraus, 2 if heraus % 1 else 0)} {e}</td><td class='b'>{'' if abs(q - round(q, 2)) < 1e-9 else '≈ '}{de(q, 2) if abs(q - round(q)) > 1e-9 else de(q, 0)}</td></tr>")
    gleich(500 / 50, 10, "ITER Q = 10")
    assert 16 / 24 < 1 < 3.15 / 2.05, "erst NIF gewinnt mehr, als hineingeht"
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Die Zahlen im Text der Quelle ----------

def wert(ausdruck):
    # Tausenderpunkte weg, dann Komma als Dezimalpunkt; „²“ als Quadrat.
    s = re.sub(r"\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("²", "**2")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


RECHNUNGEN = [
    # (Rechnung wie im Text der Quelle, Ergebnis, Toleranz der angegebenen Stellen)
    ("(1 : 10)²", "1 : 100", 1e-9),
    ("200 m : 100.000", "2 mm", None),
    ("238 − 92", "146", 1e-9),
    ("235 − 92", "143", 1e-9),
    ("900 : 3", "300", 1e-9),
    ("300 − 24", "276", 1e-9),
    ("624 − 24", "600", 1e-9),
    ("324 − 24", "300", 1e-9),
    ("2 · 5730", "11.460", 1e-9),
    ("40 : 2²", "10", 1e-9),
    ("10 · 0,5", "5", 1e-9),
    ("4 · 1,007825", "4,0313", 1e-9),
    ("4,0313 − 4,002602", "0,028698", 1e-9),
    ("1 + 2 + 4 + 8", "15", 1e-9),
    ("1.000.000 : 8", "125.000", 1e-9),
    ("10 · 24.110", "241.100", 1e-9),
    ("0,16 : 80", "0,002", 1e-9),
    ("20 · 2", "40", 1e-9),
    ("0,05 · 0,01", "0,0005", 1e-9),
    ("0,1859 : 235,0439", "0,000791", 2e-6),
    ("0,05 · 0,12", "0,006", 1e-9),
    ("10 · 8", "80", 1e-9),
    ("0,712 : 0,0791", "9", 0.05),
    ("34 : 5", "6,8", 1e-9),
    ("6,8 : 13,6", "0,5", 1e-9),
    ("60 : 5", "12", 1e-9),
]
# Gleichungen, deren beide Seiten Summen sind (Zerfalls- und Spaltgleichungen).
BILANZEN = ["226 = 222 + 4", "88 = 86 + 2", "14 = 14 + 0", "235 + 1 = 141 + 92 + 3", "92 + 0 = 56 + 36 + 0"]
# Rechnungen mit Zehnerpotenzen stehen als HTML in der Quelle: (Ausschnitt, Wert links, Ergebnis, Toleranz).
ZEHNER = [("7,12 · 10<sup>−6</sup> kg · 9 · 10<sup>16</sup> m²/s² ≈ 6,41 · 10<sup>11</sup> J", 7.12e-6 * 9e16, 6.41e11, 0.005e11),
          ("0,712 %", (4 * MASSE["H1"] - MASSE["He4"]) / (4 * MASSE["H1"]) * 100, 0.712, 0.0005),
          ("7,91 · 10<sup>−7</sup> kg · 9 · 10<sup>16</sup> m²/s² ≈ 7,12 · 10<sup>10</sup> J", 7.91e-7 * 9e16, 7.12e10, 0.005e10),
          ("7,12 · 10<sup>10</sup> J, so viel wie 1660 kg Benzin", 7.12e10 / 4.3e7, 1660, 5),
          ("6,9 · 10<sup>7</sup> J : (9 · 10<sup>16</sup> m²/s²) ≈ 7,67 · 10<sup>−10</sup> kg", 6.9e7 / 9e16, 7.67e-10, 0.005e-10),
          ("verschmolzen ≈ 0,2 mg", 6.9e7 / 9e16 / ((MASSE["H2"] + MASSE["H3"] - MASSE["He4"] - MASSE["n"]) / (MASSE["H2"] + MASSE["H3"])) * 1e6, 0.2, 0.01)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-as-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    for rechnung, ergebnis, tol in RECHNUNGEN:
        if tol is None:   # mit Einheiten: 200 m : 100.000 = 0,002 m = 2 mm
            zeile = f"{rechnung} = {ergebnis}"
            assert zeile in text, f"nicht wörtlich in der Quelle: {zeile}"
            gleich(wert("200 : 100.000") * 1000, 2, zeile)
            continue
        zeile = f"{rechnung} {'=' if tol < 1e-6 else '≈'} {ergebnis}"
        assert zeile in text, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-12)
    for b in BILANZEN:
        assert b in text, f"nicht wörtlich in der Quelle: {b}"
        links, rechts = b.split(" = ")
        gleich(wert(links), wert(rechts), b)
    for stueck, links, ergebnis, tol in ZEHNER:
        assert stueck in quelle, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(links, ergebnis, stueck, tol)
    return len(RECHNUNGEN) + len(BILANZEN) + len(ZEHNER)


def tabelle_radiokarbon():
    zeilen = []
    for k in range(5):
        p, t = 100 / 2 ** k, k * 5730
        gleich(p * 2 ** k, 100, f"Anteil nach {k} Halbwertszeiten")
        zeilen.append((f"{p:g}".replace(".", ","), f"{t:,}".replace(",", ".") if t >= 10000 else str(t)))
    return ('<table><tr><th class="l">Anteil p in %</th>' + "".join(f"<td>{a}</td>" for a, _ in zeilen) + '</tr><tr><th class="l">Alter in a</th>'
            + "".join(f"<td>{b}</td>" for _, b in zeilen) + "</tr></table>")


FIGUREN = [fig_streuung, tabelle_isotope, fig_abschirmung, fig_nuklidkarte, fig_halbwertszeit, fig_abstand, tabelle_fusion, fig_kette, tabelle_abklingen,
           fig_leiter, tabelle_spaltung, tabelle_gewinn, tabelle_radiokarbon]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    pfad = pathlib.Path(__file__).parent / "as-figuren.txt"
    pfad.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
