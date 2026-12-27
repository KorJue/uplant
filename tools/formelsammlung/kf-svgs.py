#!/usr/bin/env python3
"""Erzeugt die Figuren und Tabellen der Formelsammlung „Kosmos und Forschung“ (Physik, Klasse 9).

Jede Figur wird aus denselben Größen gerechnet wie die Lernseiten: der helle Teil eines Breitenkreises, Mittagshöhe und
beleuchteter Boden, die Mondphasen, der Kernschatten nach dem Strahlensatz, die Planeten im Modell, Newtons Kanone als
schrittweise gerechnete Bahn, die Leiter der Entfernungen und die Hauptzeit der Sterne. Das Skript prüft dabei, was die
Formelsammlung behauptet, und rechnet die Zahlen im Text der Quelle nach (wie as-svgs.py). Stimmt etwas nicht, bricht es ab.

    python3 kf-svgs.py      schreibt kf-figuren.txt (eine Zeichnung oder Tabelle je Zeile)
"""
import math
import pathlib
import re

from tf_kopf import (BLAU, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ,
                     de, f, lin, rect, kreis, polyline, setze_flaeche, svg, txt)

D_SONNE, D_ERDE, D_MOND, AE, JAHR, C = 1392700, 12742, 3474, 149.6, 365.25, 300000
LJ = C * JAHR * 86400
EPS = 23.4
# Name, Durchmesser am Äquator in km, Abstand in Millionen km, Umlaufzeit in Tagen, Bahngeschwindigkeit in km/s — wie auf der Seite.
PLANETEN = [("Merkur", 4879, 57.9, 88.0, 47.4), ("Venus", 12104, 108.2, 224.7, 35.0), ("Erde", 12756, 149.6, 365.2, 29.8), ("Mars", 6792, 228.0, 687.0, 24.1),
            ("Jupiter", 142984, 778.5, 4331, 13.1), ("Saturn", 120536, 1432.0, 10747, 9.7), ("Uranus", 51118, 2867.0, 30589, 6.8), ("Neptun", 49528, 4515.0, 59800, 5.4)]
NACHT, TAG = "#aab6c8", "#fdeeb8"
rad = math.radians


def gleich(x, soll, was, eps=1e-9):
    assert abs(x - soll) < eps, f"{was}: {x} statt {soll}"


def anteil(phi, d):
    """Anteil des Breitenkreises φ im Licht, wenn die Sonne über dem Breitenkreis δ senkrecht steht."""
    x = -math.tan(rad(phi)) * math.tan(rad(d))
    return 1.0 if x <= -1 else 0.0 if x >= 1 else math.acos(x) / math.pi


def de4(x, stellen=0):
    """Wie auf den Seiten: vierstellige Zahlen ohne Tausenderpunkt (3474, aber 12.742)."""
    s = de(x, stellen)
    return s.replace(".", "") if abs(x) < 10000 else s


def flaechen(d, fuell, rand="none", breite=0.6):
    return f'<path d="{d}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"/>'


# ---------- Figur 1: Juni und Dezember ----------

def fig_jahreszeiten():
    B_, H_ = 300.0, 98.0
    setze_flaeche(B_, H_)
    t = []
    R = 34
    for mx, d, name in ((78, EPS, "21. Juni"), (222, -EPS, "21. Dezember")):
        my = 50
        s, c = math.sin(rad(d)), math.cos(rad(d))
        welt = lambda l, q: (mx + R * (-s * l - c * q), my - R * (c * l - s * q))   # noqa: B023 — l entlang der Achse, q zur Sonne hin
        t.append(flaechen(f"M {mx} {my - R} A {R} {R} 0 0 0 {mx} {my + R} Z", TAG))
        t.append(flaechen(f"M {mx} {my - R} A {R} {R} 0 0 1 {mx} {my + R} Z", NACHT))
        t.append(kreis((mx, my), R, GRAU, "none", 0.7))
        for y in (-20, 0, 20):
            t.append(lin((mx - 66, my + y), (mx - 46, my + y), ORANGE, 1.1))
            t.append(flaechen(f"M {mx - 42} {my + y} l -5 -2.4 l 0 4.8 Z", ORANGE))
        t.append(lin(welt(-1.22, 0), welt(1.22, 0), VIOLETT, 1.2))
        t.append(lin(welt(0, -1), welt(0, 1), GRAU, 0.5, "2 2"))
        n = welt(1.4, 0)
        t.append(txt(n[0], n[1] + 2, "N", VIOLETT, 6.4, 700))
        l, q, a = math.sin(rad(50)), math.cos(rad(50)), anteil(50, d)
        q0 = math.cos(a * math.pi) * q
        # Der Übergang von Tag zu Nacht liegt auf der senkrechten Mittellinie: dort ist welt()[0] = mx.
        gleich(welt(l, q0)[0], mx, "Tag-Nacht-Grenze", 1e-6)
        t.append(lin(welt(l, q), welt(l, q0), ORANGE, 2.2))
        t.append(lin(welt(l, q0), welt(l, -q), "#39455a", 2.2))
        t.append(txt(mx, H_ - 4, name + f": 50° Nord {de(100 * a, 1)} % im Licht", SCHWARZ, 5.6))
    gleich(anteil(50, EPS) + anteil(50, -EPS), 1, "Juni und Dezember ergänzen sich")
    gleich(round(24 * 0.672, 1), 16.1, "Taglänge Juni")
    return svg(B_, H_, t)


# ---------- Tabelle 2: Taglänge und Mittagshöhe ----------

def tabelle_tage():
    orte = [("Äquator, 0°", 0), ("Mainz, 50° Nord", 50), ("Nordkap, 71° Nord", 71)]
    kopf = ("<tr><th rowspan='2'>Ort</th><th colspan='2'>21. Juni, δ = 23,4°</th><th colspan='2'>21. März und 23. September, δ = 0°</th><th colspan='2'>21. Dezember, δ = −23,4°</th></tr>"
            "<tr><th>Tag</th><th>Mittagshöhe</th><th>Tag</th><th>Mittagshöhe</th><th>Tag</th><th>Mittagshöhe</th></tr>")
    reihen = []
    for name, phi in orte:
        zellen = ""
        for d in (EPS, 0, -EPS):
            tag = 24 * round(100 * anteil(phi, d), 1) / 100
            h = 90 - abs(phi - d)
            zellen += f"<td>{de(tag, 0) if abs(tag - round(tag)) < 1e-9 else de(tag, 1)} h</td><td>{de(h, 1) + '°' if h > 0 else 'unter dem Horizont'}</td>"
        reihen.append(f"<tr><td class='l'>{name}</td>{zellen}</tr>")
    return "<table>" + kopf + "".join(reihen) + "</table>"


# ---------- Figur 3: steil und flach ----------

def fig_einstrahlung():
    B_, H_ = 300.0, 78.0
    setze_flaeche(B_, H_)
    t, m, yb = [], 26.0, 60.0
    for x0, h, name in ((52, 63.4, "Juni"), (170, 16.6, "Dezember")):
        L = 1 / math.sin(rad(h))
        ux, uy = -math.cos(rad(h)), -math.sin(rad(h))
        lang = min((yb - 6) / -uy, 78 if h < 30 else 99)
        p = [(x0, yb), (x0 + L * m, yb), (x0 + L * m + ux * lang, yb + uy * lang), (x0 + ux * lang, yb + uy * lang)]
        # Quer zum Licht gemessen ist das Bündel 1 m breit: Länge am Boden mal Sinus der Mittagshöhe.
        gleich(L * m * math.sin(rad(h)), m, "Breite des Bündels", 1e-9)
        t.append(flaechen("M " + " L ".join(f"{f(a)} {f(b)}" for a, b in p) + " Z", "#fdeeb8", "#d9a514", 0.5))
        t.append(lin((x0, yb), (x0 + L * m, yb), ORANGE, 2.4))
        t.append(txt(x0 + L * m / 2, yb + 13, f"{name}, {de(h, 1)}°: {de(L, 2)} m² Boden", SCHWARZ, 5.6))
    t.append(lin((6, yb), (294, yb), GRUEN, 0.9))
    gleich(round(1 / math.sin(rad(63.4)), 2), 1.12, "Boden Juni")
    gleich(round(1 / math.sin(rad(16.6)), 2), 3.50, "Boden Dezember")
    return svg(B_, H_, t)


# ---------- Figur 4: Mondphasen ----------

def fig_phasen():
    B_, H_ = 300.0, 46.0
    setze_flaeche(B_, H_)
    t = []
    namen = ["Neumond", "", "zunehmender Halbmond", "", "Vollmond", "", "abnehmender Halbmond", "", "Neumond"]
    for i in range(9):
        w, x, y, R = 45 * i, 20 + 32.5 * i, 15, 11
        t.append(kreis((x, y), R, GRAU, "#5a6475", 0.5))
        if w % 360:
            c, zu = math.cos(rad(w)), w < 180
            rx = abs(c) * R
            t.append(flaechen(f"M {f(x)} {y - R} A {R} {R} 0 0 {1 if zu else 0} {f(x)} {y + R} A {f(rx)} {R} 0 0 {0 if (c > 0) == zu else 1} {f(x)} {y - R} Z", "#fdf6d8"))
        if namen[i]:
            t.append(txt(x if 0 < i < 8 else (22 if i == 0 else 278), 34, namen[i], SCHWARZ, 5.0))
            t.append(txt(x, 42, f"{de(29.5 * i / 8, 1)} Tage", GRAU, 4.8))
    gleich(29.5 / 4, 7.375, "Viertel")
    return svg(B_, H_, t)


# ---------- Figur 5: Kernschatten ----------

def fig_kernschatten():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    # Schema: Sonne mit Radius 26, Körper mit Radius 7; die Spitze folgt aus dem Strahlensatz, nicht aus dem Augenmaß.
    sx, kx, y, RS, RK = 30.0, 170.0, 38.0, 26.0, 7.0
    a = kx - sx
    L = 2 * RK * a / (2 * RS - 2 * RK)
    spitze = kx + L
    gleich((RS - RK) / a, RK / L, "Strahlensatz am Kernschatten")
    t = [flaechen(f"M {kx} {y - RK} L {f(spitze)} {y} L {kx} {y + RK} Z", "#3a4354"),
         lin((sx, y - RS), (spitze, y), ORANGE, 0.7), lin((sx, y + RS), (spitze, y), ORANGE, 0.7),
         kreis((sx, y), RS, "#d9a514", "#fbd75b", 0.7), kreis((kx, y), RK, BLAU, "#7ea6ea", 0.7),
         lin((sx + RS, y), (spitze, y), GRAU, 0.5, "2 2"),
         txt(sx, y + 2, "Sonne", SCHWARZ, 5.6), txt(kx - 4, y - 12, "Mond oder Erde", SCHWARZ, 5.6), txt(spitze + 4, y + 2, "Spitze", SCHWARZ, 5.6, 400, "start"),
         lin((sx, 70), (kx, 70), VIOLETT, 0.8), txt((sx + kx) / 2 + 10, 67, "Abstand zur Sonne", VIOLETT, 5.4),
         lin((kx, 70), (spitze, 70), GRUEN, 0.8), txt((kx + spitze) / 2, 67, "Länge", GRUEN, 5.4)]
    for x in (sx, kx, spitze):
        t.append(lin((x, 68), (x, 72), GRAU, 0.6))
    return svg(B_, H_, t)


# ---------- Tabelle 6: Planeten ----------

def tabelle_planeten():
    zeilen = [["Planet"], ["Durchmesser am Äquator in km"], ["Abstand in Mio. km"], ["Umlaufzeit in Jahren"], ["Geschwindigkeit in km/s"], ["im Modell (Sonne 14 cm)"], ["Abstand im Modell"]]
    k = 14 / D_SONNE            # cm im Modell je km
    for name, d, r, T, v in PLANETEN:
        J = T / JAHR
        zeilen[0].append(name)
        zeilen[1].append(de4(d))
        zeilen[2].append(de4(r, 1))
        zeilen[3].append(de(J, 2 if J < 5 else 1))
        zeilen[4].append(de(v, 1))
        zeilen[5].append(de(d * k * 10, 1 if d * k * 10 >= 1 else 2) + " mm")
        zeilen[6].append(de(r * 1e6 * k / 100, 0) + " m")
        # Umfang : Umlaufzeit ergibt die Bahngeschwindigkeit der Tabelle (die Bahnen sind fast Kreise; Merkurs am wenigsten).
        gleich(2 * math.pi * r * 1e6 / (T * 86400), v, f"Bahngeschwindigkeit {name}", 0.55)
    vs = [p[4] for p in PLANETEN]
    assert vs == sorted(vs, reverse=True), "je weiter außen, desto langsamer"
    kopf = "<tr>" + "".join(f"<th>{x}</th>" for x in zeilen[0]) + "</tr>"
    return "<table>" + kopf + "".join("<tr>" + f"<td class='l'>{z[0]}</td>" + "".join(f"<td>{x}</td>" for x in z[1:]) + "</tr>" for z in zeilen[1:]) + "</table>"


# ---------- Figur 7: Newtons Kanone ----------

GM, R_ERDE, R0 = 398600, 6371, 6771


def bahn(v, dauer):
    x, y, vx, vy, h, p = 0.0, float(R0), v, 0.0, 2.0, [(0.0, float(R0))]
    a = lambda x, y: tuple(-GM * z / math.hypot(x, y) ** 3 for z in (x, y))
    for i in range(int(dauer / h)):
        ax, ay = a(x, y)
        x += vx * h + ax * h * h / 2
        y += vy * h + ay * h * h / 2
        bx, by = a(x, y)
        vx += (ax + bx) * h / 2
        vy += (ay + by) * h / 2
        if i % 15 == 0:
            p.append((x, y))
        if math.hypot(x, y) <= R_ERDE:
            p.append((x, y))
            return p, True
    return p, False


def fig_kanone():
    B_, H_ = 300.0, 106.0
    setze_flaeche(B_, H_)
    k, mx, my = 1 / 290, 120.0, 38.0
    t = [kreis((mx, my), R_ERDE * k, BLAU, "#dbe5ff", 0.8), txt(mx, my + 2, "Erde", BLAU, 6.4, 700)]
    for v, dauer, farbe, trifft_erde in ((7.0, 9000, GRAU, True), (7.67, 5560, GRUEN, False), (9.0, 12000, ORANGE, False)):
        p, unten = bahn(v, dauer)
        assert unten == trifft_erde, f"{v} km/s: {'landet' if unten else 'landet nicht'}"
        t.append(polyline([(mx + a * k, my - b * k) for a, b in p], farbe, 1.3))
    gleich(math.sqrt(GM / R0), 7.67, "Kreisbahn", 0.005)
    gleich(math.sqrt(2 * GM / R0), 10.9, "Entkommen", 0.06)
    p, _ = bahn(10.9, 5400)
    im = [(mx + a * k, my - b * k) for a, b in p if my - b * k < 103 and mx + a * k < 296]
    t.append(polyline(im, ROT, 1.3))
    t.append(kreis((mx, my - R0 * k), 1.8, SCHWARZ, SCHWARZ, 0.4))
    t.append(txt(186, 14, "10,9 km/s: entkommt", ROT, 5.6, 400, "start"))
    t.append(txt(164, 96, "9 km/s: Ellipse", ORANGE, 5.6, 400, "start"))
    t.append(txt(74, 40, "7,67 km/s: Kreis", GRUEN, 5.6, 400, "end"))
    t.append(txt(92, 14, "7 km/s: schlägt auf", GRAU, 5.6, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 8: Leiter der Entfernungen ----------

def fig_leiter():
    B_, H_ = 300.0, 62.0
    setze_flaeche(B_, H_)
    X = lambda km: 14 + (math.log10(km) - 5) * 18.4
    y = 34
    t = [lin((X(1e5), y), (X(1e20), y), SCHWARZ, 0.9)]
    for e in range(5, 21):
        t.append(lin((X(10 ** e), y - 2.4), (X(10 ** e), y + 2.4), SCHWARZ, 0.6))
        if e % 3 == 2:
            t.append(txt(X(10 ** e), y + 10, f"10<tspan font-size='3.8' dy='-2'>{e}</tspan>", GRAU, 5.2))
    ziele = [("Mond", 384400, 0), ("Sonne", AE * 1e6, 0), ("Neptun", 4515e6, 1), ("Proxima", 4.2 * LJ, 0), ("Sirius", 8.6 * LJ, 1), ("Plejaden", 440 * LJ, 0), ("Zentrum der Milchstraße", 27000 * LJ, 1), ("Andromeda", 2.5e6 * LJ, 0)]
    for name, km, hoch in ziele:
        x = X(km)
        t.append(lin((x, y), (x, y - (17 if hoch else 9)), BLAU, 0.5))
        t.append(kreis((x, y), 1.7, BLAU, BLAU, 0.4))
        t.append(txt(x, y - (19 if hoch else 11), name, BLAU, 5.2, 700))
    t.append(lin((X(LJ), y), (X(LJ), y + 14), ORANGE, 1.1))
    t.append(txt(X(LJ), y + 21, "1 Lichtjahr", ORANGE, 5.4, 700))
    t.append(txt(294, y + 24, "Entfernung in km, jeder Strich zehnmal so weit", GRAU, 5.0, 400, "end"))
    return svg(B_, H_, t)


# ---------- Figur 9: Öffnung ----------

def fig_oeffnung():
    B_, H_ = 300.0, 74.0
    setze_flaeche(B_, H_)
    t, a, y = [], 16.0, 52.0
    for k, x0 in ((1, 38), (2, 128), (3, 220)):
        for i in range(k):
            for j in range(k):
                t.append(rect(x0 + i * a, y - k * a + j * a, a, a, GRAU, "#eef4ff", 0.5))
        t.append(kreis((x0 + k * a / 2, y - k * a / 2), k * a / 2, ORANGE, "none", 1.3))
        t.append(txt(x0 + k * a / 2, 61, f"{k}-facher Durchmesser", SCHWARZ, 6.4))
        t.append(txt(x0 + k * a / 2, 70, f"{k * k}-mal so viel Licht", ORANGE, 6.4, 700))
    return svg(B_, H_, t)


# ---------- Tabelle 10: Sterne ----------

def tabelle_sterne():
    sterne = [(0.4, 0.02, "Weißer Zwerg"), (1, 1, "Weißer Zwerg"), (3, 60, "Weißer Zwerg"), (16, 16000, "Neutronenstern"), (40, 400000, "Schwarzes Loch")]
    reihen = []
    for m, l, ende in sterne:
        mrd = 10 * m / l
        dauer = f"{de(mrd, 0)} Milliarden Jahre" if mrd >= 1 else f"{de(mrd * 1000, 0)} {'Million' if round(mrd * 1000) == 1 else 'Millionen'} Jahre"
        name = " (Sonne)" if m == 1 else ""
        gleich(round(mrd * 1000, 6) % 1, 0, "glatte Hauptzeit", 1e-6)
        reihen.append(f"<tr><td>{de(m, 1 if m < 1 else 0)}{name}</td><td>{de(l, 2 if l < 1 else 0)}</td><td class='b'>{dauer}</td><td class='l'>{ende}</td></tr>")
    return "<table><tr><th>Masse</th><th>Leuchtkraft (Sonne = 1)</th><th>Hauptzeit</th><th>Ende</th></tr>" + "".join(reihen) + "</table>"


# ---------- Figur 11: Marsschleife (optional) ----------

def fig_schleife():
    B_, H_ = 230.0, 86.0
    setze_flaeche(B_, H_)
    t, k = [], 24.0
    ort = lambda T, r, tag: (r * math.cos(2 * math.pi * tag / T), r * math.sin(2 * math.pi * tag / T))
    m1, m2 = (40, 43), (165, 49)
    t += [kreis(m1, k, GRAU, "none", 0.6), kreis(m1, 1.524 * k, GRAU, "none", 0.6), kreis(m1, 4, "#d9a514", "#fbd75b", 0.5)]
    for tag in (-60, 0, 60):
        e, m = ort(365.25, 1, tag), ort(687, 1.524, tag)
        t.append(lin((m1[0] + k * e[0], m1[1] - k * e[1]), (m1[0] + k * m[0], m1[1] - k * m[1]), ORANGE, 0.7))
        t.append(kreis((m1[0] + k * e[0], m1[1] - k * e[1]), 2, BLAU, BLAU, 0.4))
        t.append(kreis((m1[0] + k * m[0], m1[1] - k * m[1]), 1.8, ROT, ROT, 0.4))
    k2 = 15.5
    p = []
    for tag in range(-390, 391, 5):
        e, m = ort(365.25, 1, tag), ort(687, 1.524, tag)
        p.append((m2[0] + k2 * (m[0] - e[0]), m2[1] - k2 * (m[1] - e[1])))
    t.append(polyline(p, ROT, 1.0))
    t.append(kreis(m2, 2.6, BLAU, BLAU, 0.4))
    for i, wort in enumerate(("in der", "Mitte")):
        t += [txt(80, 20 + 10 * i - 1, wort, SCHWARZ, 8, 400, "start"), txt(228, 20 + 10 * i - 1, wort, SCHWARZ, 8, 400, "end")]
    t += [txt(80, 9, "Sonne", SCHWARZ, 8, 400, "start"), txt(228, 9, "Erde", SCHWARZ, 8, 400, "end")]
    # Rückwärts läuft der Mars nur rund um den Überholtag 0.
    blick = lambda tag: math.atan2(ort(687, 1.524, tag)[1] - ort(365.25, 1, tag)[1], ort(687, 1.524, tag)[0] - ort(365.25, 1, tag)[0])
    assert blick(5) < blick(-5) and blick(105) > blick(95), "Schleife: falsche Drehrichtung"
    return svg(B_, H_, t)


# ---------- Die Zahlen im Text der Quelle ----------

def wert(ausdruck):
    s = re.sub(r"\.(?=\d{3})", "", ausdruck)
    s = s.replace("−", "-").replace("·", "*").replace(":", "/").replace(",", ".").replace("²", "**2").replace("π", "3.141592653589793").replace("°", "").replace("″", "").replace("%", "*0.01")
    assert re.fullmatch(r"[0-9+\-*/(). ]+", s), f"nicht lesbar: {ausdruck!r}"
    return eval(s, {"__builtins__": {}}, {})


# (Rechnung wie im Text, Zeichen, Ergebnis, Toleranz) — Einheiten stehen im Text dahinter oder werden vorher entfernt.
RECHNUNGEN = [
    ("149.600.000 : 300.000", "≈", "499", 0.5), ("24 · 67,2 %", "≈", "16,1", 0.05), ("24 · 32,8 %", "≈", "7,9", 0.05),
    ("90° − (50° − 23,4°)", "=", "63,4°", 1e-9), ("90° − (50° + 23,4°)", "=", "16,6°", 1e-9),
    ("1000 : 1,12", "≈", "893", 0.5), ("1000 : 3,50", "≈", "286", 0.5),
    ("29,5 : 4", "=", "7,375", 1e-9), ("1.392.700 : 3474", "≈", "401", 0.5), ("149.600.000 : 384.400", "≈", "389", 0.5),
    ("1.392.700 : 14", "≈", "99.479", 0.5), ("12.756 : 99.479", "≈", "0,128", 0.0005),
    ("2 · π · 6771", "≈", "42.543", 0.5), ("42.543 : 7,67", "≈", "5547", 0.5),
    ("4,2 · 9,47", "≈", "39,8", 0.05), ("300.000 : 17", "≈", "17.647", 0.5),
    ("(20 : 5)²", "=", "16", 1e-9), ("22 · 400", "=", "8800", 1e-9), ("360° : 0,4616°", "≈", "780", 0.5),
    ("574″ − 531″", "=", "43″", 1e-9),
]
DIREKT = [("499 s ≈ 8,3 min", 499 / 60, 8.3, 0.05), ("9,47 Billionen km", LJ / 1e12, 9.47, 0.005), ("5547 s ≈ 92 min", 5547 / 60, 92, 0.5),
          ("1381 Tausend km", D_ERDE * AE * 1000 / (D_SONNE - D_ERDE), 1381, 0.5),
          ("374 Tausend km", D_MOND * AE * 1000 / (D_SONNE - D_MOND), 374, 0.5), ("13,6 Milliarden Jahre", C / 22 / 1000, 13.6, 0.05)]


def pruefe_quelle():
    quelle = (pathlib.Path(__file__).parent / "formelsammlung-kf-quelle.html").read_text(encoding="utf-8")
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", quelle).replace("&nbsp;", " "))
    # Einheiten hinter Zahlen weglassen: „24 h · 67,2 % ≈ 16,1 h“ → „24 · 67,2 % ≈ 16,1“.
    ohne = re.sub(r"(?<=[\d)]) (?:km/s|Billionen km|Lj|km|cm|W je m²|W|m²|m|h|s)(?![\wäöü/])", "", text)
    for rechnung, zeichen, ergebnis, tol in RECHNUNGEN:
        zeile = f"{rechnung} {zeichen} {ergebnis}"
        assert zeile in ohne, f"nicht wörtlich in der Quelle: {zeile}"
        gleich(wert(rechnung), wert(ergebnis), zeile, tol + 1e-9)
    for stueck, ist, soll, tol in DIREKT:
        assert stueck in text, f"nicht wörtlich in der Quelle: {stueck}"
        gleich(ist, soll, stueck, tol + 1e-9)
    return len(RECHNUNGEN) + len(DIREKT)


FIGUREN = [fig_jahreszeiten, tabelle_tage, fig_einstrahlung, fig_phasen, fig_kernschatten, tabelle_planeten, fig_kanone, fig_leiter, fig_oeffnung, tabelle_sterne, fig_schleife]

if __name__ == "__main__":
    print(f"{pruefe_quelle()} Rechnungen der Quelle nachgerechnet")
    zeilen = [fn() for fn in FIGUREN]
    (pathlib.Path(__file__).parent / "kf-figuren.txt").write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print(f"{len(zeilen)} Figuren und Tabellen geschrieben")
