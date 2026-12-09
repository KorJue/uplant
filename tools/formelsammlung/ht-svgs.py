#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Testen von Hypothesen“ (MSS 13, Thema 8).

Jede Säule kommt aus der Formel von Bernoulli, jede Fehlerwahrscheinlichkeit aus addierten Säulen, jede Grenze
eines Ablehnungsbereichs aus dem Durchsuchen aller Grenzen, jeder z-Wert wird mit
Φ(z) = (1 + erf(z / √2)) / 2 nachgeprüft. Das Skript rechnet auch die Zahlen nach, die im TEXT der Quelle stehen
(TEXT): Jede muss dort wörtlich vorkommen — wer eine Zahl ändert, ohne sie hier mitzuziehen, sieht das
Skript abbrechen.

    python3 ht-svgs.py      schreibt ht-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import random

from tf_kopf import (BLAU, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     f, lin, rect, polyline, pruefe_im_bild, setze_flaeche, svg, txt)


def de(x, stellen=0):
    """Deutsche Schreibweise wie auf der Seite: Tausenderpunkt erst ab fünf Stellen, echtes Minus."""
    s = f"{x:.{stellen}f}"
    neg = s.startswith("-")
    s = s.lstrip("-")
    ganz, _, rest = s.partition(".")
    if len(ganz) > 4:
        g = []
        while len(ganz) > 3:
            g.insert(0, ganz[-3:])
            ganz = ganz[:-3]
        ganz = ".".join([ganz] + g)
    return ("−" if neg else "") + ganz + ("," + rest if rest else "")


def B(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)


def P(n, p, a, b):
    return sum(B(n, p, k) for k in range(max(0, a), min(n, b) + 1))


def Phi(z):
    return (1 + math.erf(z / math.sqrt(2))) / 2


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


class Rahmen:
    """Ein Zeichenfeld mit Weltkoordinaten."""
    def __init__(self, x0, y0, b, h, xmin, xmax, ymin, ymax):
        self.x0, self.y0, self.b, self.h = x0, y0, b, h
        self.xmin, self.xmax, self.ymin, self.ymax = xmin, xmax, ymin, ymax

    def X(self, x):
        return self.x0 + (x - self.xmin) / (self.xmax - self.xmin) * self.b

    def Y(self, y):
        return self.y0 + self.h - (y - self.ymin) / (self.ymax - self.ymin) * self.h

    def achsen(self, xmarken, xname, yname=None, ymarken=(), xst=0, yst=1):
        t = [lin((self.x0, self.Y(self.ymin)), (self.x0 + self.b, self.Y(self.ymin)), SCHWARZ, 0.8),
             lin((self.x0, self.y0), (self.x0, self.Y(self.ymin)), SCHWARZ, 0.8)]
        for x in xmarken:
            t.append(lin((self.X(x), self.Y(self.ymin)), (self.X(x), self.Y(self.ymin) + 2), SCHWARZ, 0.6))
            t.append(txt(self.X(x), self.Y(self.ymin) + 8.5, de(x, xst), GRAU, 5.6))
        for y in ymarken:
            t.append(lin((self.x0, self.Y(y)), (self.x0 + self.b, self.Y(y)), "#d5dae0", 0.5))
            t.append(txt(self.x0 - 2, self.Y(y) + 2, de(y, yst), GRAU, 5.4, 400, "end"))
        t.append(txt(self.x0 + self.b, self.Y(self.ymin) + 15, xname, GRAU, 5.8, 400, "end"))
        if yname:
            t.append(txt(self.x0 + 2, self.y0 - 2, yname, GRAU, 5.8, 400, "start"))
        return t

    def saeule(self, a, b, h, rand, fuell, deckung):
        return rect(self.X(a), self.Y(h), self.X(b) - self.X(a), self.Y(self.ymin) - self.Y(h), rand, fuell, 0.4, deckung)

    def kurve(self, fn, a, b, farbe, breite=1.3, schritte=160, strich=None):
        pts = []
        for i in range(schritte + 1):
            x = a + (b - a) * i / schritte
            y = fn(x)
            if self.ymin - 1e-9 <= y <= self.ymax + 1e-9:
                pts.append((self.X(x), self.Y(y)))
        return polyline(pts, farbe, breite, strich)


def F(n, p, k):
    return sum(B(n, p, i) for i in range(0, min(k, n) + 1)) if k >= 0 else 0.0


def ab(n, p, g):
    return 1 - F(n, p, g - 1)


def grenze_rechts(n, p, a):
    return next(g for g in range(n + 2) if ab(n, p, g) <= a + 1e-12)


def grenze_links(n, p, a):
    return max((g for g in range(n + 1) if F(n, p, g) <= a + 1e-12), default=-1)


def d4(x):
    """Vier Nachkommastellen, immer ausgeschrieben (Tabellenwerte)."""
    return de(x, 4)


TEXT = []   # Zahlen, die im Text der Quelle wörtlich stehen müssen — hier gerechnet


def histo(r, n, p, farbe_von, k0, k1):
    t = []
    for k in range(k0, k1 + 1):
        farbe, deck = farbe_von(k)
        t.append(r.saeule(k - 0.5, k + 0.5, B(n, p, k), farbe, farbe, deck))
    return t


# ---------- Figur 1: Alternativtest (n = 50, p₀ = 0,1, p₁ = 0,2, k = 7) ----------

def fig_alternativ():
    n, p0, p1, k = 50, 0.1, 0.2, 7
    a, b = ab(n, p0, k + 1), F(n, p1, k)
    TEXT.extend([f"α = 1 − F(50; 0,1; 7) ≈ {d4(a)}", f"β = F(50; 0,2; 7) ≈ {d4(b)}"])
    B_, H_ = 300.0, 150.0
    setze_flaeche(B_, H_)
    t = []
    for i, (p, rot, name, wert, farbe) in enumerate(((p0, lambda j: j > k, "H₀: p = 0,1", f"α ≈ {d4(a)}", ROT), (p1, lambda j: j <= k, "H₁: p = 0,2", f"β ≈ {d4(b)}", ORANGE))):
        r = Rahmen(26.0, 8.0 + i * 72.0, 266.0, 52.0, -0.5, 22.5, 0.0, 0.2)
        t += r.achsen([0, 5, 10, 15, 20], "k", None, (0.1, 0.2), 0, 1)
        t += histo(r, n, p, lambda j, rot=rot, farbe=farbe: (farbe, 0.5) if rot(j) else (GRAU, 0.18), 0, 22)
        t.append(lin((r.X(k + 0.5), r.Y(0.2)), (r.X(k + 0.5), r.Y(0)), ROT, 0.9, "2 1.5"))
        t.append(txt(r.X(21.5), r.y0 + 8, name, SCHWARZ, 6.0, 700, "end"))
        t.append(txt(r.X(k + 0.5) + (3 if i == 0 else -3), r.y0 + 8, wert, farbe, 6.0, 700, "start" if i == 0 else "end"))
    gleich(sum(B(n, p0, j) for j in range(k + 1, n + 1)), a, "Alternativtest: α als Säulensumme")
    t.append(txt(150.0, 147.0, "Regel: höchstens 7 defekte → H₀ (Hersteller A), sonst H₁", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 2: α(k) und β(k) (n = 50) ----------

def fig_abwaegen():
    n, p0, p1 = 50, 0.1, 0.2
    al = lambda k: ab(n, p0, k + 1)
    be = lambda k: F(n, p1, k)
    best = min(range(n + 1), key=lambda k: al(k) + be(k))
    assert best == 7, "Abwägen: die kleinste Summe liegt nicht bei k = 7"
    assert not any(al(k) <= 0.05 and be(k) <= 0.05 for k in range(n + 1)), "Abwägen: bei n = 50 gibt es doch ein k mit beiden ≤ 5 %"
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    r = Rahmen(26.0, 8.0, 266.0, 64.0, 0.0, 16.0, 0.0, 1.0)
    t = r.achsen([0, 4, 8, 12, 16], "Grenze k", None, (0.2, 0.4, 0.6, 0.8, 1.0), 0, 1)
    t.append(lin((r.X(0), r.Y(0.05)), (r.X(16), r.Y(0.05)), GRAU, 0.6, "2 1.5"))
    t.append(polyline([(r.X(k), r.Y(al(k))) for k in range(17)], BLAU, 1.2))
    t.append(polyline([(r.X(k), r.Y(be(k))) for k in range(17)], ORANGE, 1.2))
    for k in range(17):
        t.append(f'<circle cx="{f(r.X(k))}" cy="{f(r.Y(al(k)))}" r="1.2" fill="{BLAU}"/>')
        t.append(f'<circle cx="{f(r.X(k))}" cy="{f(r.Y(be(k)))}" r="1.2" fill="{ORANGE}"/>')
    t.append(txt(r.X(0.4), r.Y(0.9), "α", BLAU, 6.4, 700, "start"))
    t.append(txt(r.X(15.6), r.Y(0.9), "β", ORANGE, 6.4, 700, "end"))
    t.append(txt(r.X(15.8), r.Y(0.05) - 2, "5 %", GRAU, 5.4, 400, "end"))
    t.append(txt(150.0, 89.0, "n = 50, p₀ = 0,1, p₁ = 0,2: α fällt, β steigt — beide klein erst bei größerem n", GRAU, 5.4))
    return svg(B_, H_, t)


def tabelle_abwaegen():
    n, p0, p1 = 50, 0.1, 0.2
    kopf = "".join(f"<th>{k}</th>" for k in range(5, 10))
    za = "".join(f"<td>{d4(ab(n, p0, k + 1))}</td>" for k in range(5, 10))
    zb = "".join(f"<td>{d4(F(n, p1, k))}</td>" for k in range(5, 10))
    return f'<table class="abwaegen"><tr><th>k</th>{kopf}</tr><tr><th>α</th>{za}</tr><tr><th>β</th>{zb}</tr></table>'


# ---------- Figur 3: rechtsseitiger Signifikanztest (Medikament) ----------

def fig_rechts():
    n, p0, a = 100, 0.6, 0.05
    g = grenze_rechts(n, p0, a)
    assert g == 69, "Signifikanztest: Ā beginnt nicht bei 69"
    TEXT.extend([f"P(X ≥ 68) ≈ {d4(ab(n, p0, 68))}", f"P(X ≥ 69) ≈ {d4(ab(n, p0, 69))}"])
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    r = Rahmen(26.0, 8.0, 266.0, 62.0, 44.5, 78.5, 0.0, 0.09)
    t = r.achsen([45, 50, 55, 60, 65, 70, 75], "k", None, (0.03, 0.06, 0.09), 0, 2)
    t += histo(r, n, p0, lambda k: (ROT, 0.5) if k >= g else (GRAU, 0.18), 45, 78)
    t.append(lin((r.X(g - 0.5), r.Y(0.09)), (r.X(g - 0.5), r.Y(0)), ROT, 0.9, "2 1.5"))
    t.append(txt(r.X(g - 0.5) + 3, r.Y(0.08), f"Ā = {{{g}, …, {n}}}", ROT, 6.0, 700, "start"))
    t.append(txt(r.X(g - 0.5) + 3, r.Y(0.068), f"P(X ≥ {g}) ≈ {d4(ab(n, p0, g))} ≤ 0,05", ROT, 5.6, 400, "start"))
    t.append(txt(150.0, 89.0, "n = 100, H₀: p ≤ 0,6, gerechnet mit p₀ = 0,6, α = 5 %", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 4: zweiseitiger Test (Münze) ----------

def fig_zweiseitig():
    n, p0, a = 200, 0.5, 0.05
    gl, gr = grenze_links(n, p0, a / 2), grenze_rechts(n, p0, a / 2)
    assert (gl, gr) == (85, 115), "zweiseitig: Grenzen nicht 85 und 115"
    TEXT.extend([f"F(200; 0,5; 85) ≈ {d4(F(n, p0, 85))}", f"zusammen ≈ {d4(F(n, p0, gl) + ab(n, p0, gr))}"])
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    r = Rahmen(26.0, 8.0, 266.0, 62.0, 74.5, 125.5, 0.0, 0.06)
    t = r.achsen([75, 85, 100, 115, 125], "k", None, (0.02, 0.04, 0.06), 0, 2)
    t += histo(r, n, p0, lambda k: (ROT, 0.5) if k <= gl or k >= gr else (GRAU, 0.18), 75, 125)
    for x in (gl + 0.5, gr - 0.5):
        t.append(lin((r.X(x), r.Y(0.06)), (r.X(x), r.Y(0)), ROT, 0.9, "2 1.5"))
    t.append(txt(r.X(gl + 0.5) - 2, r.Y(0.052), f"≤ {gl}: {d4(F(n, p0, gl))}", ROT, 5.6, 700, "end"))
    t.append(txt(r.X(gr - 0.5) + 2, r.Y(0.052), f"≥ {gr}: {d4(ab(n, p0, gr))}", ROT, 5.6, 700, "start"))
    t.append(txt(150.0, 89.0, "200 Münzwürfe, H₀: p = 0,5, α = 5 %: je Seite höchstens 2,5 %", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 5 (LK): Gütefunktion ----------

def fig_guete():
    n, p0, a = 100, 0.6, 0.05
    g = grenze_rechts(n, p0, a)
    G = lambda q: ab(n, q, g)
    TEXT.extend([f"β(0,7) = F(100; 0,7; 68) ≈ {d4(1 - G(0.7))}", f"Güte ≈ {d4(G(0.7))}"])
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    r = Rahmen(26.0, 8.0, 266.0, 64.0, 0.4, 0.9, 0.0, 1.0)
    t = r.achsen([0.4, 0.5, 0.6, 0.7, 0.8, 0.9], "wahres p", None, (0.2, 0.4, 0.6, 0.8, 1.0), 1, 1)
    t.append(r.kurve(G, 0.4, 0.9, BLAU, 1.3, 200))
    # β nur rechts von p₀: Links davon stimmt H₀, und es gibt keinen Fehler 2. Art (wie auf der Seite).
    t.append(r.kurve(lambda q: 1 - G(q), p0, 0.9, ORANGE, 1.1, 200, "2.5 1.5"))
    t.append(lin((r.X(0.6), r.Y(1.0)), (r.X(0.6), r.Y(0)), VIOLETT, 0.8))
    t.append(lin((r.X(0.7), r.Y(1.0)), (r.X(0.7), r.Y(0)), ORANGE, 0.7, "2 1.5"))
    for y, farbe in ((G(0.7), BLAU), (1 - G(0.7), ORANGE)):
        t.append(f'<circle cx="{f(r.X(0.7))}" cy="{f(r.Y(y))}" r="1.8" fill="{farbe}"/>')
    t.append(txt(r.X(0.6) - 2, r.Y(0.93), "p₀", VIOLETT, 6.0, 700, "end"))
    t.append(txt(r.X(0.7) + 3, r.Y(G(0.7)) + 2, f"Güte {d4(G(0.7))}", BLAU, 5.6, 700, "start"))
    t.append(txt(r.X(0.7) + 3, r.Y(1 - G(0.7)) + 6, f"β {d4(1 - G(0.7))}", ORANGE, 5.6, 700, "start"))
    t.append(txt(150.0, 93.0, "Ā = {69, …, 100}: Güte P(X ≥ 69) für jedes wahre p, β = 1 − Güte für p > p₀", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Zahlen der Musterrechnungen und der Normalnäherung ----------

def musterrechnungen():
    for z, a in ((1.28, 0.1), (1.64, 0.05), (2.33, 0.01), (1.96, 0.025), (2.58, 0.005)):
        gleich(Phi(z), 1 - a, f"z-Wert {z}", 0.0011)
    mu, s = 500, math.sqrt(250)
    x = mu + 1.64 * s + 0.5
    g = math.ceil(x)
    assert g == grenze_rechts(1000, 0.5, 0.05) == 527, "Näherung: nicht dieselbe Grenze wie genau"
    TEXT.extend([f"≈ {de(x, 2)}", f"P(X ≥ 527) ≈ {d4(ab(1000, 0.5, 527))}", f"P(X ≥ 526) ≈ {d4(ab(1000, 0.5, 526))}"])
    # Musterrechnung linksseitig: Saatgut, n = 100, p₀ = 0,9, α = 5 %.
    assert grenze_links(100, 0.9, 0.05) == 84, "linksseitig: Ā endet nicht bei 84"
    TEXT.extend([f"F(100; 0,9; 84) ≈ {d4(F(100, 0.9, 84))}", f"F(100; 0,9; 85) ≈ {d4(F(100, 0.9, 85))}"])


FIGUREN = [fig_alternativ, fig_abwaegen, tabelle_abwaegen, fig_rechts, fig_zweiseitig, fig_guete]

if __name__ == "__main__":
    zeilen = [fn() for fn in FIGUREN]
    musterrechnungen()
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-ht-quelle.html").read_text(encoding="utf-8")
    import re
    klar = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle.replace("&nbsp;", " ").replace("&gt;", ">").replace("&lt;", "<")))
    for t in TEXT:
        assert t in klar, f"Die Quelle nennt „{t}“ nicht — Text und Rechnung stimmen nicht überein"
    pfad = pathlib.Path(__file__).parent / "ht-figuren.txt"
    pfad.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben, {len(TEXT)} Zahlen im Text nachgerechnet")
