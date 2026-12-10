#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Schätzen von Wahrscheinlichkeiten“ (MSS 13, Thema 7).

Jede Säule kommt aus der Formel von Bernoulli, jede Kurve aus ihrer Formel, jede Grenze eines
Konfidenzintervalls aus der quadratischen Gleichung, jeder Wert der σ-Regeln aus
Φ(z) = (1 + erf(z / √2)) / 2. Das Skript rechnet auch die Zahlen nach, die im TEXT der Quelle stehen
(TEXT): Jede muss dort wörtlich vorkommen — wer eine Zahl ändert, ohne sie hier mitzuziehen, sieht das
Skript abbrechen.

    python3 sw-svgs.py      schreibt sw-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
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


def ki_genau(h, n, c):
    """Grenzen aus (1 + c²/n) p² − (2h + c²/n) p + h² = 0 (pq-Formel), samt Probe."""
    q = c * c / n
    a = 1 + q
    P_, Q_ = -(2 * h + q) / a, h * h / a
    m, r = -P_ / 2, math.sqrt(P_ * P_ / 4 - Q_)
    for x in (m - r, m + r):
        gleich((h - x) ** 2, q * x * (1 - x), "Konfidenzintervall: Probe der Grenze", 1e-12)
    return m - r, m + r, P_, Q_, m, r


def ki_naeherung(h, n, c):
    r = c * math.sqrt(h * (1 - h) / n)
    return h - r, h + r, r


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


TEXT = []   # Zahlen, die im Text der Quelle wörtlich stehen müssen — hier gerechnet


# ---------- Figur 1: σ-Umgebung, 400 Münzwürfe, 95 % ----------

def fig_umgebung():
    n, p, c = 400, 0.5, 1.96
    mu, s = n * p, math.sqrt(n * p * (1 - p))
    lo, hi = mu - c * s, mu + c * s
    a, b = math.ceil(lo), math.floor(hi)
    assert (a, b) == (181, 219), "Umgebung: nach innen gerundet nicht 181 … 219"
    genau, aussen = P(n, p, a, b), P(n, p, 180, 220)
    TEXT.extend([f"μ ± 1,96σ = {de(lo, 1)} … {de(hi, 1)}", f"P(181 ≤ X ≤ 219) ≈ {de(genau, 4)}", f"P(180 ≤ X ≤ 220) ≈ {de(aussen, 4)}"])
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    r = Rahmen(26.0, 12.0, 266.0, 62.0, 164.5, 235.5, 0.0, 0.045)
    t = r.achsen([170, 180, 190, 200, 210, 220, 230], "k", "P(X = k)", (0.01, 0.02, 0.03, 0.04), 0, 2)
    t.append(rect(r.X(lo), r.Y(0.045), r.X(hi) - r.X(lo), r.Y(0) - r.Y(0.045), ROT, ROT, 0.6, 0.06).replace("/>", ' stroke-dasharray="2 1.5"/>'))
    gruen = 0.0
    for k in range(165, 236):
        drin = a <= k <= b
        gruen += B(n, p, k) if drin else 0
        farbe = GRUEN if drin else GRAU
        t.append(r.saeule(k - 0.5, k + 0.5, B(n, p, k), farbe, farbe, 0.45 if drin else 0.2))
    gleich(gruen, genau, "Umgebung: grüne Säulen")
    t.append(lin((r.X(mu), r.Y(0.045)), (r.X(mu), r.Y(0)), VIOLETT, 1.0))
    t.append(txt(r.X(mu) + 3, r.Y(0.045) + 6, "μ", VIOLETT, 6.2, 700, "start"))
    t.append(txt(r.X(lo) - 2, r.Y(0.040), f"μ − 1,96σ = {de(lo, 1)}", ROT, 5.6, 700, "end"))
    t.append(txt(r.X(hi) + 2, r.Y(0.040), f"μ + 1,96σ = {de(hi, 1)}", ROT, 5.6, 700, "start"))
    t.append(txt(r.X(mu), 92.0, f"grün: 181 ≤ X ≤ 219, genau P ≈ {de(genau, 4)} — σ-Regel: 95 %", GRUEN, 6.0, 700))
    return svg(B_, H_, t)


# ---------- Tabelle: σ-Regeln ----------

def tabelle_regeln():
    zeilen = []
    # Aufsteigend nach c wie die Auswahl auf der Seite: Die Wahrscheinlichkeit wächst von links nach rechts.
    # Die ganzen c tragen ihren gerechneten Wert, 1,64 / 1,96 / 2,58 die runden Niveaus, für die sie stehen.
    reihe = (1, 1.64, 1.96, 2, 2.58, 3)
    NIVEAU = {1.64: 90, 1.96: 95, 2.58: 99}
    kopf = "".join(f"<th>μ ± {de(c, 0 if c == int(c) else 2)}σ</th>" for c in reihe)
    werte = []
    for c in reihe:
        if c in NIVEAU:
            gleich(2 * Phi(c) - 1, NIVEAU[c] / 100, f"σ-Regel {c}", 0.0011)
            werte.append(f"{NIVEAU[c]} %")
        else:
            werte.append(f"{de((2 * Phi(c) - 1) * 100, 1)} %")
    zahlen = [2 * Phi(c) - 1 for c in reihe]
    assert all(a < b for a, b in zip(zahlen, zahlen[1:])), "σ-Regeln: die Tabelle steigt nicht"
    zeilen.append(f"<tr><th>Umgebung</th>{kopf}</tr>")
    zeilen.append("<tr><th>P ≈</th>" + "".join(f"<td>{w}</td>" for w in werte) + "</tr>")
    return '<table class="regeln">' + "".join(zeilen) + "</table>"


# ---------- Figur 2: der Trichter (p = 0,5, 95 %) ----------

def fig_trichter():
    p, c = 0.5, 1.96
    B_, H_ = 300.0, 100.0
    setze_flaeche(B_, H_)
    r = Rahmen(26.0, 10.0, 264.0, 70.0, 0.0, 2000.0, 0.3, 0.7)
    t = r.achsen([0, 400, 800, 1200, 1600, 2000], "n", "h", (0.3, 0.4, 0.5, 0.6, 0.7), 0, 1)
    oben = lambda m: p + c * math.sqrt(p * (1 - p) / m)
    unten = lambda m: p - c * math.sqrt(p * (1 - p) / m)
    t.append(r.kurve(oben, 25, 2000, BLAU, 1.2, 240))
    t.append(r.kurve(unten, 25, 2000, BLAU, 1.2, 240))
    t.append(lin((r.X(0), r.Y(p)), (r.X(2000), r.Y(p)), VIOLETT, 0.7, "2 1.5"))
    halbe = []
    for m in (100, 400, 1600):
        w = c * math.sqrt(p * (1 - p) / m)
        halbe.append(w)
        t.append(lin((r.X(m), r.Y(p - w)), (r.X(m), r.Y(p + w)), ROT, 1.6))
        t.append(txt(r.X(m) + 3, r.Y(p + w) - 2, f"n = {m}: ± {de(w, 4 if m == 1600 else 3)}", ROT, 5.6, 700, "start"))
    gleich(halbe[1], halbe[0] / 2, "Trichter: vierfaches n, halbe Breite", 1e-12)
    gleich(halbe[2], halbe[1] / 2, "Trichter: vierfaches n, halbe Breite", 1e-12)
    TEXT.extend([f"0,5 ± {de(halbe[0], 3)}", f"0,5 ± {de(halbe[1], 3)}", f"0,5 ± {de(halbe[2], 4)}"])
    t.append(txt(r.X(1000), 97.0, "95-%-Prognoseintervall für H bei p = 0,5: viermal so viele Versuche, halb so breit", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 3: die Konfidenzellipse (n = 200, h = 0,3, 95 %) ----------

def fig_ellipse():
    n, k, c = 200, 60, 1.96
    h = k / n
    pu, po, *_ = ki_genau(h, n, c)
    nu, no, nr = ki_naeherung(h, n, c)
    TEXT.extend([f"[{de(pu, 4)}; {de(po, 4)}]", f"[{de(nu, 4)}; {de(no, 4)}]"])
    B_, H_ = 300.0, 150.0
    setze_flaeche(B_, H_)
    # Ausschnitt 0,1 … 0,5 in beiden Richtungen: So ist das Intervall um h = 0,3 breit genug zum Ablesen.
    r = Rahmen(28.0, 8.0, 262.0, 120.0, 0.1, 0.5, 0.1, 0.5)
    t = r.achsen([0.1, 0.2, 0.3, 0.4, 0.5], "p", "h", (0.2, 0.3, 0.4, 0.5), 1, 1)
    oben = lambda q: q + c * math.sqrt(q * (1 - q) / n)
    unten = lambda q: q - c * math.sqrt(q * (1 - q) / n)
    t.append(r.kurve(oben, 0.1, 0.5, BLAU, 1.2, 240))
    t.append(r.kurve(unten, 0.1, 0.5, BLAU, 1.2, 240))
    gleich(unten(po), h, "Ellipse: p_o liegt auf der unteren Kurve", 1e-12)
    gleich(oben(pu), h, "Ellipse: p_u liegt auf der oberen Kurve", 1e-12)
    t.append(lin((r.X(0.1), r.Y(h)), (r.X(0.5), r.Y(h)), GRUEN, 0.6, "2 1.5"))
    t.append(lin((r.X(pu), r.Y(h)), (r.X(po), r.Y(h)), GRUEN, 2.4))
    # Die Näherung 4 Punkte unter der Linie h — sonst lägen beide Strecken aufeinander.
    t.append(lin((r.X(nu), r.Y(h) + 4), (r.X(no), r.Y(h) + 4), ORANGE, 1.4, "2.5 1.5"))
    # Ein Prüfwert, der nicht passt: seine Strecke endet unter h.
    pt = 0.2
    t.append(lin((r.X(pt), r.Y(unten(pt))), (r.X(pt), r.Y(oben(pt))), ROT, 1.4))
    assert oben(pt) < h, "Ellipse: der Prüfwert 0,2 soll nicht verträglich sein"
    t.append(txt(r.X(pt) + 3, r.Y(unten(pt)) + 2, "p = 0,2: h liegt nicht darin", ROT, 5.4, 700, "start"))
    # Beschriftungen in den freien Ecken: oben links die Kurven, unten rechts die beiden Intervalle.
    t.append(txt(r.X(0.105), r.Y(0.47), "Kurven: h = p ± c · √(p(1 − p) : n)", BLAU, 5.4, 700, "start"))
    t.append(lin((r.X(0.33), r.Y(0.17)), (r.X(0.36), r.Y(0.17)), GRUEN, 2.4))
    t.append(txt(r.X(0.365), r.Y(0.17) + 2, f"[{de(pu, 4)}; {de(po, 4)}] genau", GRUEN, 5.4, 700, "start"))
    t.append(lin((r.X(0.33), r.Y(0.13)), (r.X(0.36), r.Y(0.13)), ORANGE, 1.4, "2.5 1.5"))
    t.append(txt(r.X(0.365), r.Y(0.13) + 2, f"[{de(nu, 4)}; {de(no, 4)}] Näherung", ORANGE, 5.4, 700, "start"))
    t.append(txt(r.X(0.3), 147.0, "n = 200, k = 60, h = 0,3, γ = 95 %", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 4: 25 Stichproben, 25 Intervalle ----------

def fig_deutung():
    n, p, c, m = 200, 0.4, 1.96, 25
    # Fester Startwert: dieselben Stichproben bei jedem Lauf. Gezogen wird k über die Verteilungsfunktion.
    zufall = random.Random(20261209)
    F, s = [], 0.0
    for k in range(n + 1):
        s += B(n, p, k)
        F.append(s)
    ks = []
    for _ in range(m):
        u = zufall.random()
        ks.append(next(k for k in range(n + 1) if F[k] > u))
    B_, H_ = 300.0, 112.0
    setze_flaeche(B_, H_)
    # Oben drei Zeilen Luft für die Beschriftung von p — sonst stünde sie auf dem obersten Intervall.
    r = Rahmen(22.0, 8.0, 270.0, 84.0, 0.2, 0.6, 0.0, m + 4)
    t = r.achsen([0.2, 0.3, 0.4, 0.5, 0.6], "p", None, (), 1)
    treffer = 0
    for i, k in enumerate(ks, start=1):
        lo, hi, _ = ki_naeherung(k / n, n, c)
        drin = lo <= p <= hi
        treffer += drin
        t.append(lin((r.X(max(lo, 0.2)), r.Y(i)), (r.X(min(hi, 0.6)), r.Y(i)), GRUEN if drin else ROT, 1.3 if drin else 1.7))
    t.append(lin((r.X(p), r.Y(m + 4)), (r.X(p), r.Y(0)), VIOLETT, 1.0))
    t.append(txt(r.X(p) + 2, r.Y(m + 2.2), "wahres p = 0,4", VIOLETT, 5.6, 700, "start"))
    assert 20 <= treffer < m, "Deutung: die Serie soll Treffer und Fehlschläge zeigen"
    t.append(txt(r.X(0.4), 109.0, f"{treffer} von {m} Intervallen enthalten p (grün) — auf lange Sicht etwa 95 %", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 5 (LK): zwei Parabeln, ihre Schnittstellen ----------

def fig_parabeln():
    n, k, c = 200, 60, 1.96
    h, q = k / n, c * c / n
    pu, po, *_ = ki_genau(h, n, c)
    B_, H_ = 300.0, 100.0
    setze_flaeche(B_, H_)
    r = Rahmen(32.0, 10.0, 258.0, 66.0, 0.2, 0.4, 0.0, 0.012)
    t = r.achsen([0.2, 0.25, 0.3, 0.35, 0.4], "p", None, (0.004, 0.008, 0.012), 2, 3)
    t.append(rect(r.X(pu), r.Y(0.012), r.X(po) - r.X(pu), r.Y(0) - r.Y(0.012), GRUEN, GRUEN, 0.5, 0.1))
    t.append(r.kurve(lambda x: (h - x) ** 2, 0.2, 0.4, BLAU, 1.3, 200))
    t.append(r.kurve(lambda x: q * x * (1 - x), 0.2, 0.4, ORANGE, 1.3, 200))
    for x in (pu, po):
        t.append(f'<circle cx="{f(r.X(x))}" cy="{f(r.Y((h - x) ** 2))}" r="1.8" fill="{GRUEN}"/>')
    t.append(txt(r.X(0.215), r.Y(0.0105), "(h − p)²", BLAU, 5.8, 700, "start"))
    t.append(txt(r.X(0.395), r.Y(0.0068), "c² : n · p(1 − p)", ORANGE, 5.8, 700, "end"))
    t.append(txt(r.X((pu + po) / 2), r.Y(0.0112), f"{de(pu, 4)} ≤ p ≤ {de(po, 4)}", GRUEN, 5.8, 700))
    t.append(txt(r.X(0.3), 97.0, "n = 200, h = 0,3, c = 1,96: blau unter orange ⇔ verträglich", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Figur 6 (LK): nötiger Stichprobenumfang ----------

def fig_umfang():
    c, d = 1.96, 0.03
    grenze = c * c / (4 * d * d)
    n = math.ceil(grenze)
    assert n == 1068, "Umfang: n ≠ 1068"
    r_ = lambda m: c * math.sqrt(0.25 / m)
    assert r_(n) <= d < r_(n - 1), "Umfang: 1068 ist nicht das kleinste n"
    TEXT.extend([f"≈ {de(grenze, 1)}", f"{de(r_(n), 6)} ≤ 0,03", f"{de(r_(n - 1), 6)}"])
    g2 = c * c * 0.2 * 0.8 / (d * d)
    TEXT.extend([f"≈ {de(g2, 2)}, also n = {math.ceil(g2)}"])
    B_, H_ = 300.0, 96.0
    setze_flaeche(B_, H_)
    r = Rahmen(30.0, 10.0, 262.0, 64.0, 0.0, 2000.0, 0.0, 0.1)
    t = r.achsen([0, 500, 1000, 1500, 2000], "n", "halbe Breite", (0.02, 0.04, 0.06, 0.08, 0.1), 0, 2)
    t.append(r.kurve(r_, 100, 2000, BLAU, 1.3, 240))
    t.append(lin((r.X(0), r.Y(d)), (r.X(2000), r.Y(d)), ROT, 0.9, "2.5 1.5"))
    t.append(lin((r.X(n), r.Y(0)), (r.X(n), r.Y(d)), GRUEN, 0.9, "2 1.4"))
    t.append(f'<circle cx="{f(r.X(n))}" cy="{f(r.Y(r_(n)))}" r="1.8" fill="{GRUEN}"/>')
    t.append(txt(r.X(2000) - 2, r.Y(d) - 3, "d = 0,03", ROT, 5.8, 700, "end"))
    t.append(txt(r.X(n) + 3, r.Y(0.012), f"n = {n}", GRUEN, 5.8, 700, "start"))
    t.append(txt(r.X(500), r.Y(0.075), "1,96 · √(0,25 : n)", BLAU, 5.8, 700, "start"))
    t.append(txt(r.X(1000), 93.0, "ohne Vorwissen, γ = 95 %, auf 3 Prozentpunkte genau", GRAU, 5.6))
    return svg(B_, H_, t)


# ---------- Zahlen der Musterrechnungen ----------

def musterrechnungen():
    h, n, c = 0.52, 1000, 1.96
    nu, no, nr = ki_naeherung(h, n, c)
    pu, po, P_, Q_, m, r = ki_genau(h, n, c)
    TEXT.extend([f"≈ {de(math.sqrt(h * (1 - h) / n), 6)}", f"≈ {de(nr, 6)}", f"[{de(nu, 4)}; {de(no, 4)}]",
                 f"P ≈ {de(P_, 6)}", f"Q ≈ {de(Q_, 6)}", f"p ≈ {de(m, 6)} ∓ {de(r, 6)}", f"[{de(pu, 4)}; {de(po, 4)}]"])
    assert pu < 0.5, "Umfrage: die untere Grenze soll unter 0,5 liegen"
    return ""


FIGUREN = [fig_umgebung, tabelle_regeln, fig_trichter, fig_ellipse, fig_deutung, fig_parabeln, fig_umfang]

if __name__ == "__main__":
    zeilen = [fn() for fn in FIGUREN]
    musterrechnungen()
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-sw-quelle.html").read_text(encoding="utf-8")
    klar = quelle.replace("&nbsp;", " ").replace("&gt;", ">").replace("&lt;", "<")
    import re
    klar = re.sub(r"<[^>]+>", "", klar)
    klar = re.sub(r"\s+", " ", klar)
    for t in TEXT:
        assert t in klar, f"Die Quelle nennt „{t}“ nicht — Text und Rechnung stimmen nicht überein"
    pfad = pathlib.Path(__file__).parent / "sw-figuren.txt"
    pfad.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben, {len(TEXT)} Zahlen im Text nachgerechnet")
