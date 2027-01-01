#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Optische Phänomene an Grenzflächen“ (Physik, Klasse 7).

Jede Figur wird aus denselben Werten gerechnet wie die Lernseiten: Lichtfleck und Schatten aus dem Verhältnis der Abstände, Laufzeiten mit
300 000 km/s, 100 Teile Licht, Reflexion, Spiegelbild, die Messreihe zur Brechung, Totalreflexion, Lochkamera, Sammellinse und Bildkonstruktion,
das Auge mit Brille, Lupe, Spektrum, Farben von Gegenständen, beide Farbmischungen und die Zapfen. Das Skript prüft dabei, was die
Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach (wie ak-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 op-svgs.py      schreibt op-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GITTER, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     bogen, de, f, lin, rect, kreis, polyline, pruefe_im_bild, setze_flaeche, svg, txt)

HB, HO, HV, HG, HR, HS = "#dbe5ff", "#fdebd2", "#eadfff", "#d9f0e1", "#f3c1bd", "#f4f6f8"
GELB = "#ffd24a"
WINKEL = (0, 10, 20, 30, 40, 50, 60, 70, 80)
WASSER = (0, 7.5, 15, 22, 29, 35, 40.5, 45, 47.5)
GLAS = (0, 6.5, 13, 19.5, 25.5, 30.5, 35.5, 39, 41)


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


def zahl(x):
    return de(x, 0) if x == int(x) else f"{x:g}".replace(".", ",")


def vieleck(punkte, rand, fuell, breite=1.0, deckung=1.0):
    for p in punkte:
        pruefe_im_bild(p[0], p[1], "Vieleck")
    return f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in punkte)}" fill="{fuell}" fill-opacity="{f(deckung)}" stroke="{rand}" stroke-width="{f(breite)}" stroke-linejoin="round"/>'


def strahl(punkte, farbe=ORANGE, breite=1.1, s=4.5, strich=None):
    """Linienzug mit einer Pfeilspitze in der Mitte jedes Stücks, das lang genug ist."""
    t = [polyline(punkte, farbe, breite, strich)]
    for (x1, y1), (x2, y2) in zip(punkte, punkte[1:]):
        L = math.hypot(x2 - x1, y2 - y1)
        if L < 16:
            continue
        ux, uy = (x2 - x1) / L, (y2 - y1) / L
        qx, qy = (x1 + x2) / 2 + ux * s / 2, (y1 + y2) / 2 + uy * s / 2
        fx, fy = qx - ux * s, qy - uy * s
        t.append(f'<path d="M {f(qx)} {f(qy)} L {f(fx - uy * s * 0.45)} {f(fy + ux * s * 0.45)} L {f(fx + uy * s * 0.45)} {f(fy - ux * s * 0.45)} Z" fill="{farbe}"/>')
    return "".join(t)


def linse(x, y, h, dick, farbe=VIOLETT):
    """Sammellinse (dick > 0) oder Zerstreuungslinse (dick < 0) um (x | y), Gesamthöhe 2h."""
    for v in (-1, 1):
        pruefe_im_bild(x, y + v * h, "Linse")
    if dick > 0:
        return f'<path d="M {f(x)} {f(y - h)} Q {f(x + 2 * dick)} {f(y)} {f(x)} {f(y + h)} Q {f(x - 2 * dick)} {f(y)} {f(x)} {f(y - h)} Z" fill="{HB}" fill-opacity="0.7" stroke="{farbe}" stroke-width="1"/>'
    d = -dick
    return f'<path d="M {f(x - 1.6 * d)} {f(y - h)} L {f(x + 1.6 * d)} {f(y - h)} Q {f(x - 0.4 * d)} {f(y)} {f(x + 1.6 * d)} {f(y + h)} L {f(x - 1.6 * d)} {f(y + h)} Q {f(x + 0.4 * d)} {f(y)} {f(x - 1.6 * d)} {f(y - h)} Z" fill="{HB}" fill-opacity="0.7" stroke="{farbe}" stroke-width="1"/>'


def von(p, grad, laenge):
    return (p[0] + laenge * math.cos(math.radians(grad)), p[1] - laenge * math.sin(math.radians(grad)))


# ---------- Figur 1: Lichtfleck ----------

def fig_fleck():
    """Blende 2 cm breit, 10 cm von der Lampe; Schirm 40 cm."""
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    x0, my, px = 20, 28, 5.6
    hoch = 5.0
    gleich(40 / 10 * 2, 8, "Lichtfleck")
    xb, xs = x0 + 10 * px, x0 + 40 * px
    t = [vieleck([(x0, my), (xs, my - 4 * hoch), (xs, my + 4 * hoch)], "none", HO, 0)]
    for v in (-1, 1):
        t += [strahl([(x0, my), (xs, my + v * 4 * hoch)]), lin((xb, my + v * hoch), (xb, my + v * 26), SCHWARZ, 2)]
    t += [kreis((x0, my), 4, ORANGE, GELB, 1), lin((xs, 4), (xs, 52), GRAU, 1.6), lin((xs + 2.4, my - 4 * hoch), (xs + 2.4, my + 4 * hoch), ORANGE, 3)]
    t += [txt(xb, 61, "Blende: 10 cm", SCHWARZ, 6, 700), txt(xs, 61, "Schirm: 40 cm", SCHWARZ, 6, 700), txt(xb + 5, my + 2, "2 cm", BLAU, 6, 700, "start"), txt(xs + 7, my + 2, "8 cm", ORANGE, 6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Figur 2: Kernschatten und Halbschatten ----------

def fig_schatten():
    """Zwei Lampen im Abstand 6 cm, Gegenstand 8 cm hoch bei 40 cm, Schirm bei 120 cm."""
    B_, H_ = 300.0, 84.0
    setze_flaeche(B_, H_)
    x0, my, px, py = 18, 40, 1.9, 1.9
    X, Y = (lambda c: x0 + c * px), (lambda c: my - c * py)
    a, h, g, D = 6, 8, 40, 120
    rand = lambda l, o: o + (o - l) * (D - g) / g     # noqa: E731
    oben1, unten1 = rand(a / 2, h / 2), rand(a / 2, -h / 2)
    oben2, unten2 = rand(-a / 2, h / 2), rand(-a / 2, -h / 2)
    gleich(oben1 - unten1, 24, "Schatten einer Lampe")
    gleich(oben1 - unten2, 12, "Kernschatten")
    xs = X(D)
    t = [vieleck([(X(g), Y(4)), (xs, Y(oben2)), (xs, Y(unten1)), (X(g), Y(-4))], "none", "#c9ced6", 0, 0.6), vieleck([(X(g), Y(4)), (xs, Y(oben1)), (xs, Y(unten2)), (X(g), Y(-4))], "none", "#7d8590", 0, 0.6)]
    for l, farbe, paar in ((a / 2, ORANGE, (oben1, unten1)), (-a / 2, BLAU, (oben2, unten2))):
        for o, e in zip((4, -4), paar):
            t.append(strahl([(x0, Y(l)), (xs, Y(e))], farbe, 0.9))
        t.append(kreis((x0, Y(l)), 3.6, farbe, GELB, 1))
    t += [rect(X(g) - 1.5, Y(4), 3, 8 * py, VIOLETT, HV, 0.9), lin((xs, 2), (xs, 78), GRAU, 1.4)]
    t += [rect(xs, Y(oben2), 9, Y(oben1) - Y(oben2), "none", "#9aa4b1", 0), rect(xs, Y(oben1), 9, Y(unten2) - Y(oben1), "none", "#1f2328", 0), rect(xs, Y(unten2), 9, Y(unten1) - Y(unten2), "none", "#9aa4b1", 0)]
    t += [txt(xs + 12, my + 2, "Kern-", SCHWARZ, 5.6, 700, "start"), txt(xs + 12, my + 8, "schatten", SCHWARZ, 5.6, 700, "start"), txt(xs + 12, Y(oben2) + 8, "Halbsch.", GRAU, 5.6, 700, "start"), txt(xs + 12, Y(unten1) - 4, "Halbsch.", GRAU, 5.6, 700, "start")]
    return svg(B_, H_, t)


# ---------- Tabelle 3: Laufzeit des Lichts, Tabelle 4: 100 Teile Licht ----------

def tabelle_laufzeit():
    Z = (("einmal um die Erde", 40000, "0,13 s"), ("Erde – Mond", 384000, "1,28 s"), ("Sonne – Erde", 150000000, "500 s"))
    for name, weg, t in Z:
        gleich(weg / 300000, float(t[:-2].replace(",", ".")), name, 0.005)
    return "<table><tr><th>Strecke</th><th>Länge</th><th>Zeit</th></tr>" + "".join(f"<tr><td class='l'>{n}</td><td>{de(w, 0)} km</td><td class='b'>{t}</td></tr>" for n, w, t in Z) + "</table>"


def tabelle_teile():
    Z = (("Spiegel", 90, 10, 0), ("weiße Wand", 85, 15, 0), ("schwarzer Karton", 5, 95, 0), ("Fensterscheibe", 8, 2, 90), ("Milchglas", 40, 10, 50))
    for name, r, a, d in Z:
        gleich(r + a + d, 100, name)
    return "<table><tr><th>von 100 Teilen</th><th>reflektiert</th><th>absorbiert</th><th>durchgel.</th></tr>" + "".join(f"<tr><td class='l'>{n}</td><td>{r}</td><td>{a}</td><td>{d}</td></tr>" for n, r, a, d in Z) + "</table>"


# ---------- Figur 5: Reflexion ----------

def fig_reflexion():
    B_, H_ = 200.0, 84.0
    setze_flaeche(B_, H_)
    P, a, L = (100, 68), 40, 74
    t = [lin((30, P[1]), (170, P[1]), BLAU, 2)] + [lin((36 + 9 * i, P[1] + 1), (31 + 9 * i, P[1] + 7), GRAU, 0.6) for i in range(15)]
    t += [lin(P, (P[0], 4), GRAU, 0.8, "3 2"), txt(P[0] + 3, 9, "Lot", GRAU, 6, 700, "start")]
    t += [strahl([von(P, 90 + a, L), P], ORANGE, 1.4), strahl([P, von(P, 90 - a, L)], GRUEN, 1.4)]
    for v, farbe, text in ((1, ORANGE, "40°"), (-1, GRUEN, "40°")):
        t.append(bogen(P, 26, 90 if v > 0 else 90 - a, 90 + a if v > 0 else 90, farbe, 1))
        q = von(P, 90 + v * a / 2, 34)
        t.append(txt(q[0], q[1] + 2, text, farbe, 6.2, 700))
    t += [txt(28, 20, "einfallend", ORANGE, 6, 700), txt(172, 20, "reflektiert", GRUEN, 6, 700), txt(100, 82, "Spiegel", BLAU, 6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 6: Spiegelbild ----------

def fig_spiegelbild():
    B_, H_ = 200.0, 84.0
    setze_flaeche(B_, H_)
    xs, px = 100, 30
    K, S, A = (xs - 2 * px, 20), (xs + 2 * px, 20), (xs - 2 * px, 20 + 1.5 * px)
    yp = S[1] + (A[1] - S[1]) * (S[0] - xs) / (S[0] - A[0])           # die Gerade vom Auge zum Bild schneidet hier den Spiegel
    gleich(math.hypot(xs - K[0], yp - K[1]) + math.hypot(A[0] - xs, A[1] - yp), math.hypot(S[0] - A[0], S[1] - A[1]), "Weg über den Spiegel", 1e-9)
    t = [rect(xs, 4, 92, 72, "none", HS, 0), lin((xs, 4), (xs, 76), BLAU, 2.2), lin(K, S, GITTER, 0.8, "3 2")]
    t += [strahl([K, (xs, yp)], ORANGE), strahl([(xs, yp), A], ORANGE), lin((xs, yp), S, GRAU, 0.8, "3 2")]
    t += [kreis(K, 4, ORANGE, GELB, 1), kreis(S, 4, ORANGE, "#fff3cf", 0.8), kreis(A, 2.6, BLAU, BLAU, 1)]
    t += [txt(K[0], 11, "Gegenstand", ORANGE, 6, 700), txt(S[0], 11, "Spiegelbild", ORANGE, 6, 700), txt(A[0] - 6, A[1] + 2, "Auge", SCHWARZ, 6, 700, "end"), txt(xs, 83, "Spiegel", BLAU, 6, 700)]
    t += [txt(xs - px, 18, "a", VIOLETT, 6.4, 700), txt(xs + px, 18, "a", VIOLETT, 6.4, 700)]
    return svg(B_, H_, t)


# ---------- Figur 7: Diagramm zur Brechung, Tabelle 8 ----------

def brechwinkel(alpha, zahl_):
    return math.degrees(math.asin(math.sin(math.radians(alpha)) / zahl_))


def fig_brechung():
    B_, H_ = 200.0, 108.0
    setze_flaeche(B_, H_)
    x0, y0, px, py = 26, 92, 1.9, 1.6
    X, Y = (lambda a: x0 + a * px), (lambda b: y0 - b * py)
    t = []
    for a in range(0, 91, 10):
        t += [lin((X(a), Y(0)), (X(a), Y(50)), GITTER, 0.5)] + ([txt(X(a), y0 + 7, str(a), GRAU, 5.4)] if a % 20 == 0 else [])
    for b in range(0, 51, 10):
        t += [lin((X(0), Y(b)), (X(90), Y(b)), GITTER, 0.5), txt(x0 - 3, Y(b) + 2, str(b), GRAU, 5.4, 400, "end")]
    for werte, n, farbe, name in ((WASSER, 1.333, BLAU, "Wasser"), (GLAS, 1.5, VIOLETT, "Glas")):
        for a, b in zip(WINKEL, werte):
            gleich(brechwinkel(a, n), b, f"{name} {a}°", 0.55)
            t.append(kreis((X(a), Y(b)), 1.5, farbe, farbe, 0.5))
        t += [polyline([(X(a), Y(brechwinkel(a, n))) for a in range(0, 91, 3)], farbe, 1.2), txt(X(80), Y(brechwinkel(80, n)) + (-4 if n < 1.4 else 9), name, farbe, 6, 700)]
    t += [txt(X(90), 106, "Einfallswinkel α in Grad", GRAU, 5.4, 400, "end"), txt(x0 + 2, 9, "Brechungswinkel β in Grad", GRAU, 5.4, 400, "start")]
    return svg(B_, H_, t)


def tabelle_brechung():
    z = lambda w: "".join(f"<td>{zahl(x)}</td>" for x in w[1:])     # noqa: E731
    return f"<table><tr><th>α in Grad</th>{z(WINKEL)}</tr><tr><th>β in Wasser</th>{z(WASSER)}</tr><tr><th>β in Glas</th>{z(GLAS)}</tr></table>"


# ---------- Figur 9: Totalreflexion und Lichtleiter ----------

def fig_total():
    B_, H_ = 300.0, 64.0
    setze_flaeche(B_, H_)
    t = []
    for i, innen in enumerate((30, 42, 55)):
        x, y = 52 + i * 62, 25
        t += [rect(x - 29, y, 58, 29, "none", HB, 0), lin((x - 29, y), (x + 29, y), BLAU, 1), lin((x, 3), (x, 53), GRAU, 0.6, "2 2")]
        t.append(strahl([von((x, y), 270 - innen, 28 if innen < 50 else 30), (x, y)], ORANGE, 1.3))
        s = 1.5 * math.sin(math.radians(innen))
        if s < 0.999:
            aussen = math.degrees(math.asin(s))
            t.append(strahl([(x, y), von((x, y), 90 - aussen, 24)], ORANGE, 1.1))
            gleich(s, 0.75, "30° im Glas", 1e-9)
        elif innen == 42:
            t.append(strahl([(x, y), (x + 28, y - 1)], ORANGE, 1.1))
            gleich(s, 1, "Grenzwinkel", 0.005)
        t.append(strahl([(x, y), von((x, y), 270 + innen, 28 if innen < 50 else 30)], ROT if innen > 50 else ORANGE, 1.3 if innen > 50 else 0.5))
        t.append(txt(x, 62, f"{innen}°" + (" Grenzwinkel" if innen == 42 else ""), SCHWARZ, 6, 700))
    # Lichtleiter: Zickzack mit 65° zum Lot
    x0, x1, yo, yu = 220, 296, 20, 36
    schritt = (yu - yo) * math.tan(math.radians(65))
    t.append(rect(x0, yo, x1 - x0, yu - yo, BLAU, HB, 0.9))
    punkte, x, oben = [(x0, yo + 6 / math.tan(math.radians(65)))], x0 + 6, True
    while x < x1:
        punkte.append((x, yo if oben else yu))
        x, oben = x + schritt, not oben
    t += [polyline(punkte, ROT, 1.1), txt((x0 + x1) / 2, yo - 5, "Lichtleiter", SCHWARZ, 6, 700), txt((x0 + x1) / 2, yu + 9, "alles bleibt drin", ROT, 6, 700)]
    t.append(txt(19, 18, "Luft", GRAU, 5.6, 700, "end"))
    t.append(txt(19, 42, "Glas", BLAU, 5.6, 700, "end"))
    return svg(B_, H_, t)


# ---------- Figur 10: Lochkamera ----------

def fig_lochkamera():
    B_, H_ = 200.0, 74.0
    setze_flaeche(B_, H_)
    x0, my, px = 20, 33, 2.2
    loch, schirm, G_ = x0 + 40 * px, x0 + 60 * px, 20
    b = G_ * 20 / 40
    gleich(b, 10, "halb so groß")
    t = [strahl([(x0, my - G_), (loch, my), (schirm, my + b)], ORANGE), strahl([(x0, my + G_), (loch, my), (schirm, my - b)], BLAU)]
    t += [lin((x0, my + G_), (x0, my - G_), BLAU, 2.6), kreis((x0, my - G_), 2.6, ORANGE, GELB, 0.9)]
    t += [lin((loch, 8), (loch, my - 1.4), SCHWARZ, 1.4), lin((loch, my + 1.4), (loch, 58), SCHWARZ, 1.4), lin((loch, 8), (schirm, 8), SCHWARZ, 1.4), lin((loch, 58), (schirm, 58), SCHWARZ, 1.4), lin((schirm, 8), (schirm, 58), ROT, 1.2, "3 2")]
    t += [lin((schirm + 3, my + b), (schirm + 3, my - b), BLAU, 2.6), kreis((schirm + 3, my + b), 2, ORANGE, GELB, 0.9), txt(schirm + 8, my + 2, "Bild", GRUEN, 6.2, 700, "start")]
    t += [txt((x0 + loch) / 2, 71, "40 cm", BLAU, 6, 700), txt((loch + schirm) / 2, 71, "20 cm", ROT, 6, 700), lin((x0, 64), (loch, 64), GRAU, 0.6), lin((loch, 64), (schirm, 64), GRAU, 0.6)]
    for x in (x0, loch, schirm):
        t.append(lin((x, 62), (x, 66), GRAU, 0.6))
    return svg(B_, H_, t)


# ---------- Figur 11: Brennpunkt ----------

def fig_brennpunkt():
    B_, H_ = 200.0, 62.0
    setze_flaeche(B_, H_)
    x, my, fx = 56, 27, 62
    t = [lin((6, my), (196, my), GRAU, 0.5, "3 2"), linse(x, my, 24, 4.5)]
    for h in (-18, -9, 9, 18):
        weit = 190
        t.append(strahl([(8, my - h), (x, my - h), (x + fx, my), (weit, my + h * (weit - x - fx) / fx)], ORANGE))
    t += [kreis((x + fx, my), 2.4, ROT, ROT, 0.5), txt(x + fx, my - 7, "F", ROT, 7, 700), lin((x, 56), (x + fx, 56), GRAU, 0.7), lin((x, 54), (x, 58), GRAU, 0.7), lin((x + fx, 54), (x + fx, 58), GRAU, 0.7), txt(x + fx / 2, 53.5, "Brennweite f", ROT, 6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 12: Bildkonstruktion ----------

def fig_konstruktion():
    """f = 5 cm, g = 15 cm, G = 3 cm: b = 7,5 cm, B = 1,5 cm."""
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    f_, g, G_, px, x, my = 5, 15, 3, 9.4, 172, 34
    b = f_ * g / (g - f_)
    B2 = G_ * b / g
    gleich(b, 7.5, "Bildweite")
    gleich(B2, 1.5, "Bildgröße")
    py = 8.4
    S, T = (x - g * px, my - G_ * py), (x + b * px, my + B2 * py)
    t = [lin((6, my), (292, my), GRAU, 0.7), linse(x, my, 32, 3)]
    t += [strahl([S, (x, S[1]), T], ORANGE), strahl([S, (x, my), T], BLAU), strahl([S, (x, T[1]), T], VIOLETT)]
    gleich(S[1] + (T[1] - S[1]) * g / (g + b), my, "Mittelpunktstrahl geht durch die Mitte")
    t += [lin((S[0], my), S, SCHWARZ, 2.2), lin((T[0], my), T, GRUEN, 2.2), txt(S[0], S[1] - 3, "Gegenstand", SCHWARZ, 6, 700), txt(T[0] + 4, T[1] + 3, "Bild", GRUEN, 6, 700, "start")]
    for v in (-1, 1):
        t += [kreis((x + v * f_ * px, my), 2, ROT, ROT, 0.5), txt(x + v * f_ * px + v * 6, my + (8 if v < 0 else -3), "F", ROT, 6.4, 700)]
    for a, e, name, farbe in ((S[0], x, "Gegenstandsweite g", BLAU), (x, T[0], "Bildweite b", GRUEN)):
        t += [lin((a, 64), (e, 64), GRAU, 0.6), lin((a, 62), (a, 66), GRAU, 0.6), lin((e, 62), (e, 66), GRAU, 0.6), txt((a + e) / 2, 72, name, farbe, 6, 700)]
    return svg(B_, H_, t)


# ---------- Figur 13: Auge und Brille ----------

def fig_augen():
    B_, H_ = 400.0, 64.0
    setze_flaeche(B_, H_)
    t = []
    for i, (name, L, brille) in enumerate((("normalsichtig", 17, 0), ("kurzsichtig", 19.5, 0), ("mit Zerstreuungslinse", 19.5, -1), ("weitsichtig", 14.5, 0), ("mit Sammellinse", 14.5, 1))):
        x0, my, k = 4 + i * 80, 23, 2.0
        xl = x0 + 30
        treff = L if brille else 17
        t.append(f'<ellipse cx="{f(xl - 4 + (L * k + 4) / 2)}" cy="{f(my)}" rx="{f((L * k + 4) / 2)}" ry="21" fill="#ffffff" stroke="{SCHWARZ}" stroke-width="0.9"/>')
        t.append(linse(xl, my, 10, 2.2))
        t.append(bogen((xl - 4 + (L * k + 4) / 2, my), (L * k + 4) / 2, -30, 30, ROT, 0.1))
        for v in (-1, 1):
            h = 6
            weg = [(x0 + 2, my - v * h), (xl, my - v * h)]
            if brille:
                h0 = h * (0.86 if brille < 0 else 1.14)
                weg = [(x0 + 2, my - v * h0), (x0 + 14, my - v * h0), (xl, my - v * h)]
            ende = xl + treff * k
            t.append(polyline(weg + [(ende, my)], ORANGE, 0.9))
            if treff < L:
                t.append(polyline([(ende, my), (xl + L * k, my + v * h * (L - treff) / treff)], ORANGE, 0.9))
        t.append(kreis((xl + treff * k, my), 1.5, ROT, ROT, 0.4))
        if brille:
            t.append(linse(x0 + 14, my, 14, 2.6 if brille > 0 else -1.4))
        t.append(txt(x0 + 40, 52, name, SCHWARZ if not brille else VIOLETT, 6, 700))
        t.append(txt(x0 + 40, 61, {17: "Treffpunkt auf der Netzhaut"}.get(L, "scharf" if brille else ("Treffpunkt davor" if L > 17 else "Treffpunkt dahinter")) if L != 17 else "scharf", GRUEN if brille or L == 17 else ROT, 6, 700))
    return svg(B_, H_, t)


# ---------- Tabelle 14: Lupe ----------

def tabelle_lupe():
    Z = ((12.5, 2), (10, 2.5), (5, 5), (2.5, 10))
    for fb, v in Z:
        gleich(25 / fb, v, f"Lupe {fb} cm")
    return "<table><tr><th>Brennweite in cm</th>" + "".join(f"<td>{zahl(a)}</td>" for a, _ in Z) + "</tr><tr><th>Vergrößerung</th>" + "".join(f"<td>{zahl(v)}-fach</td>" for _, v in Z) + "</tr></table>"


# ---------- Figur 15: Spektrum ----------

SPEKTRUM = (("Rot", "#e0261c", 1.465), ("Orange", "#f08300", 1.479), ("Gelb", "#e5c100", 1.491), ("Grün", "#1f9d3f", 1.516), ("Blau", "#2563eb", 1.556), ("Violett", "#8b2fd6", 1.616))


def ablenkung(n, ein=49.2):
    r = math.asin(math.sin(math.radians(ein)) / n)
    return ein + math.degrees(math.asin(n * math.sin(math.radians(60) - r))) - 60


def fig_spektrum():
    B_, H_ = 300.0, 88.0
    setze_flaeche(B_, H_)
    A = (92, 34)
    t = [vieleck([(70, 52), (92, 14), (114, 52)], BLAU, HB, 1), strahl([(6, 62), (81, 34)], GRAU, 2)]
    w = [ablenkung(n) for _, _, n in SPEKTRUM]
    assert w == sorted(w), "Violett muss am stärksten abgelenkt werden"
    x1, y = 232, None
    for (name, farbe, n), d in zip(SPEKTRUM, w):
        richt = math.radians(d - 19.2)
        P, Q = (103, 34), (x1, 34 + (x1 - 103) * math.tan(richt) * 0.55)
        y = Q[1] - 8 if y is None else max(y + 6.8, Q[1])
        t += [polyline([(81, 34), P, Q], farbe, 1.1), lin(Q, (x1 + 9, y), farbe, 0.4), txt(x1 + 12, y + 2, name, farbe, 6, 700, "start")]
    t += [txt(30, 44, "weißes Licht", SCHWARZ, 6, 700), txt(A[0], 61, "Prisma", BLAU, 6, 700)]
    return svg(B_, H_, t)


# ---------- Tabelle 16: Farben von Gegenständen ----------

def tabelle_dinge():
    Z = (("Tomate", (9, 1, 1)), ("grünes Blatt", (2, 6, 1)), ("Banane", (9, 8, 1)), ("weißes Papier", (9, 9, 9)), ("schwarzes T-Shirt", (1, 1, 1)))
    name = {(0,): "rot", (1,): "grün", (2,): "blau", (0, 1): "gelb", (0, 1, 2): "weiß"}

    def sieht(t):
        m = max(t)
        return "fast schwarz" if m <= 2 else name[tuple(i for i, x in enumerate(t) if x >= 0.6 * m)]
    zeilen = ""
    for n, r in Z:
        weiss, rot = sieht(r), sieht((r[0], 0, 0))
        zeilen += f"<tr><td class='l'>{n}</td><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td><td class='b'>{weiss}</td><td>{rot}</td></tr>"
    return "<table><tr><th>reflektiert von je 10</th><th>Rot</th><th>Grün</th><th>Blau</th><th>in Weiß</th><th>in Rot</th></tr>" + zeilen + "</table>"


# ---------- Figur 17: die beiden Farbmischungen ----------

def fig_mischung():
    B_, H_ = 300.0, 92.0
    setze_flaeche(B_, H_)
    M = ((0, -13), (-15, 12), (15, 12))
    t = ['<defs><clipPath id="opm1"><circle cx="75" cy="33" r="25"/></clipPath><clipPath id="opm2"><circle cx="60" cy="58" r="25"/></clipPath><clipPath id="opm3"><circle cx="225" cy="33" r="25"/></clipPath><clipPath id="opm4"><circle cx="210" cy="58" r="25"/></clipPath></defs>']
    t.append(rect(18, 1, 114, 84, "none", "#10141a", 0, 1, 3))
    for (cx, farben, clip, schrift) in ((75, ("#ff2a1f", "#1fd04a", "#2f5bff", "#ffe600", "#ff3ad6", "#25e0e6", "#ffffff"), (1, 2), (("Rot", "Grün", "Blau"), ("Gelb", "Magenta", "Cyan"), "Weiß")),
                                        (225, ("#ffe600", "#ff3ad6", "#25d3dc", "#ff2a1f", "#1fb046", "#2f5bff", "#15181d"), (3, 4), (("Gelb", "Magenta", "Cyan"), ("Rot", "Grün", "Blau"), "Schwarz"))):
        P = [(cx + a, 46 + b) for a, b in M]
        assert P[0] == (cx, 33) and P[1] == (cx - 15, 58)
        c = lambda p, farbe, k=None: f'<circle cx="{f(p[0])}" cy="{f(p[1])}" r="25" fill="{farbe}"' + (f' clip-path="url(#opm{k})"' if k else "") + "/>"     # noqa: E731
        t += [c(P[0], farben[0]), c(P[1], farben[1]), c(P[2], farben[2]), c(P[1], farben[3], clip[0]), c(P[2], farben[4], clip[0]), c(P[2], farben[5], clip[1])]
        t.append(f'<g clip-path="url(#opm{clip[0]})">' + c(P[2], farben[6], clip[1]) + "</g>")
        dunkel = "#15181d"
        for p, name in zip(((cx, 21), (cx - 25, 70), (cx + 25, 70)), schrift[0]):
            t.append(txt(p[0], p[1], name, "#ffffff" if name in ("Rot", "Blau") else dunkel, 5.6, 700))
        for p, name in zip(((cx - 15, 42), (cx + 15, 42), (cx, 68)), schrift[1]):
            t.append(txt(p[0], p[1], name, "#ffffff" if name in ("Rot", "Blau") else dunkel, 5, 700))
        t.append(txt(cx, 53, schrift[2], "#ffffff" if schrift[2] == "Schwarz" else dunkel, 5.4, 700))
    t += [txt(75, 91, "additiv: Licht kommt dazu", SCHWARZ, 6, 700), txt(225, 91, "subtraktiv: Licht wird weggenommen", SCHWARZ, 6, 700)]
    return svg(B_, H_, t)


# ---------- Tabelle 18: Zapfen ----------

def tabelle_zapfen():
    rot, gruen, gelb = (5, 1, 0), (5, 7, 0), (10, 8, 0)
    misch = tuple(a + b for a, b in zip(rot, gruen))
    assert misch == gelb, "Gelb und Rot + Grün müssen dieselben Signale geben"
    Z = (("rotes Licht", rot), ("grünes Licht", gruen), ("beide zusammen", misch), ("reines Gelb", gelb))
    return "<table><tr><th>Signal der</th><th>Rotzapfen</th><th>Grünzapfen</th><th>Blauzapfen</th></tr>" + "".join(f"<tr><td class='l'>{n}</td>" + "".join(f"<td>{x}</td>" for x in s) + "</tr>" for n, s in Z) + "</table>"


# ---------- Rechnungen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"(?<=\d)\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


# (Rechnung wie im Text, ohne Einheiten; Zeichen, Ergebnis, Toleranz)
RECHNUNGEN = [
    ("40 : 10", "=", "4", 1e-9), ("4 · 2", "=", "8", 1e-9), ("120 : 40", "=", "3", 1e-9), ("3 · 15", "=", "45", 1e-9), ("384.000 : 300.000", "=", "1,28", 1e-9),
    ("100 − 45 − 30", "=", "25", 1e-9), ("90° − 35°".replace("°", ""), "=", "55", 1e-9), ("2 · 1,2", "=", "2,4", 1e-9), ("90 − 20", "=", "70", 1e-9),
    ("15 · 6 : 20", "=", "4,5", 1e-9), ("7,5 : 15 · 3", "=", "1,5", 1e-9), ("1 : 0,5", "=", "2", 1e-9), ("25 : 5", "=", "5", 1e-9), ("900 : 30", "=", "30", 1e-9), ("40 · 10", "=", "400", 1e-9),
    ("200 : 50", "=", "4", 1e-9), ("4 · 1,2", "=", "4,8", 1e-9), ("0,5 · 80", "=", "40", 1e-9), ("0,8 · 80", "=", "64", 1e-9),
]
DIREKT = [("500 s, also 8 min 20 s", 8 * 60 + 20, 500, 1e-9), ("Grenzwinkel: Wasser 49°, Glas 42°", math.degrees(math.asin(1 / 1.333)) + math.degrees(math.asin(1 / 1.5)), 49 + 42, 0.6)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-op-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    ohne = re.sub(r"(?<=[\d)]) ?(?:km/s|km|cm|mm|m|s|°|Teile)(?![\wäöü/(²³])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_fleck, fig_schatten, tabelle_laufzeit, tabelle_teile, fig_reflexion, fig_spiegelbild, fig_brechung, tabelle_brechung, fig_total, fig_lochkamera, fig_brennpunkt, fig_konstruktion, fig_augen, tabelle_lupe, fig_spektrum,
           tabelle_dinge, fig_mischung, tabelle_zapfen]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "op-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
