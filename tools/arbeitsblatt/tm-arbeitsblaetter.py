#!/usr/bin/env python3
"""Arbeitsblätter zur Lernkontrolle für die fünf Termseiten der Klasse 8 (Präfix tm).

Je Seite ein Arbeitsblatt (DIN A4 hoch, eine Seite) und ein Lösungsblatt mit Auswertung. Jede Aufgabe
gehört zu einem Abschnitt ihrer Seite (data-abschnitt) und prüft dessen Inhalt und Methode — Muster und
Zählweise, Rechenbaum, Wertetabelle, Gegenbeispiel, Kacheln, Rechteck, Flächenmodell —, dazu eine Aufgabe
„Finde den Fehler“ mit den Stolperstellen aus den Achtung-Kästen. Kein Blatt greift vor: Es benutzt nur,
was seine Seite und die Seiten davor erarbeitet haben.

Jede Gleichung geht durch gl()/falsch() (ab_kopf.py), jede Figur wird aus denselben Zahlen gezeichnet,
mit denen die Lösung rechnet, und das Skript zählt nach (Hölzchen, Kacheln, Teilflächen).

    python3 tm-arbeitsblaetter.py [--aus <ordner>]

schreibt arbeitsblatt-tm<k>.html und arbeitsblatt-tm<k>-loesung.html und die Liste tm-blaetter.txt
(HTML-Datei | Ziel-PDF, eine Zeile je Blatt) für blatt.js.
"""
import html
import math
import pathlib
import sys

HIER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent / "formelsammlung"))
from tf_kopf import BLAU, GRUEN, ORANGE, ROT, VIOLETT, GRAU, SCHWARZ, kreis, lin, rect, setze_flaeche, svg, txt  # noqa: E402
from ab_kopf import (GEPRUEFT, aufgabe, diagnose, dokument, falsch, gl, ist_gleichwertig, teile, term,  # noqa: E402
                     verschieden, wert, zahl)
from mischen import auswahl  # noqa: E402

ZIEL = "mathematik/klasse-8/terme"
EINHEIT = "Terme"
HOLZ = "#9a5b1e"


def ab(nr, titel):
    return f"Abschnitt {nr} · {titel}"


def kopf(thema_nr, titel):
    return f"{EINHEIT} · Thema {thema_nr} · <b>{html.escape(titel)}</b>"


def gleich(x, soll, was):
    assert abs(x - soll) < 1e-9, f"{was}: {x} statt {soll}"


# ======================================================================================================
# Blatt 1: Terme aufstellen und Termwerte berechnen
# ======================================================================================================

def haus_hoelzer(n):
    """Die Hölzchen einer Reihe aus n Häusern (Quadrat mit Dach, Nachbarn teilen die Wand) als
    Strecken in Hölzchenlängen: erst die linke Wand, dann je Haus Boden, Decke, rechte Wand, zwei Dachhölzer."""
    h = math.sqrt(3) / 2
    st = [((0, 0), (0, 1))]
    for i in range(n):
        st += [((i, 0), (i + 1, 0)), ((i, 1), (i + 1, 1)), ((i + 1, 0), (i + 1, 1)),
               ((i, 1), (i + 0.5, 1 + h)), ((i + 0.5, 1 + h), (i + 1, 1))]
    # Kein Hölzchen doppelt, und jedes ist genau eine Hölzchenlänge lang (das Dach ist gleichseitig).
    schluessel = {tuple(sorted((tuple(round(c, 6) for c in p), tuple(round(c, 6) for c in q)))) for p, q in st}
    gleich(len(schluessel), len(st), f"Häuser n = {n}: ein Hölzchen doppelt")
    for p, q in st:
        gleich(math.dist(p, q), 1.0, "Hölzchenlänge")
    return st


def fig_haeuser():
    s, rand, luecke = 15.0, 6.0, 16.0
    reihen = [1, 2, 3]
    B = 2 * rand + s * sum(reihen) + luecke * (len(reihen) - 1)
    H = 46.0
    setze_flaeche(B, H)
    t = []
    x0 = rand
    for n in reihen:
        st = haus_hoelzer(n)
        gleich(len(st), 5 * n + 1, f"Häuser n = {n}, Hölzchen")
        teile_ = []
        for (p, q) in st:
            # Ein Hölzchen ist etwas kürzer als die Kante, damit man die einzelnen Hölzer sieht.
            k = 0.09
            a = (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)
            b = (p[0] + (q[0] - p[0]) * (1 - k), p[1] + (q[1] - p[1]) * (1 - k))
            P = (x0 + a[0] * s, 34 - a[1] * s)
            Q = (x0 + b[0] * s, 34 - b[1] * s)
            teile_.append(f'<g data-holz="1">{lin(P, Q, HOLZ, 1.9)}{kreis(Q, 1.15, ROT, ROT, 0.5)}</g>')
        t.append(f'<g data-n="{n}">' + "".join(teile_) + "</g>")
        t.append(txt(x0 + n * s / 2, 44, f"n = {n}", SCHWARZ, 6.4, 700))
        x0 += n * s + luecke
    return svg(B, H, t)


def fig_baum_loesung():
    """Rechenbaum zu 3 · (x + 2) für x = 5 — unten zuerst, oben der letzte Schritt."""
    x = 5
    B, H = 96.0, 62.0
    setze_flaeche(B, H)
    k = {"x": (14, 52), "2": (50, 52), "+": (32, 32), "3": (68, 32), "·": (50, 11)}
    w = {"x": x, "2": 2, "+": x + 2, "3": 3, "·": 3 * (x + 2)}
    gleich(w["·"], wert("3 · (x + 2)", {"x": x}), "Rechenbaum, Wurzel")
    t = [lin(k["x"], k["+"], GRAU, 0.8), lin(k["2"], k["+"], GRAU, 0.8), lin(k["+"], k["·"], GRAU, 0.8), lin(k["3"], k["·"], GRAU, 0.8)]
    for name, (px, py) in k.items():
        farbe = VIOLETT if name == "x" else GRUEN if name == "·" else SCHWARZ
        t.append(kreis((px, py), 7.0, farbe, "#ffffff", 1.1))
        t.append(txt(px, py + 2.8, name, farbe, 8.4, 700))
        t.append(f'<g data-knoten="{html.escape(name)}" data-wert="{w[name]}">' + txt(px + 9, py + 2.8, f"= {w[name]}", GRUEN, 7.6, 700, "start") + "</g>")
    return svg(B, H, t)


def blatt1():
    titel = "Terme aufstellen und Termwerte berechnen"
    A, L = [], []

    # --- 1 Muster ---
    tab_n = [1, 2, 3, 4, 10, 100]
    zellen = "".join(f"<th>{n}</th>" for n in tab_n)
    leer = "".join("<td></td>" for _ in tab_n)
    lsg = "".join(f'<td class="lsg" data-term="5n + 1" data-n="{n}">{zahl(wert("5n + 1", {"n": n}))}</td>' for n in tab_n)
    fig = f'<figure style="width: 62mm">{fig_haeuser()}</figure>'
    aufg = (f'<div class="neben" style="align-items: center"><div style="flex: 0 0 62mm">{fig}</div><div>'
            "<p>Häuser aus Streichhölzern; Nachbarn teilen sich eine Wand.</p>"
            f'<table class="breit"><tr><th class="l">Häuser n</th>{zellen}</tr><tr><th class="l">Hölzchen</th>{{}}</tr></table></div></div>'
            + teile(["Ergänze die Tabelle — die letzte Spalte mit deinem Term aus b).",
                     "Stelle einen Term für die Anzahl der Hölzchen bei n Häusern auf. Beschreibe, wie du gezählt hast.",
                     "Petra zählt: erst ein ganzes Haus, dann für jedes weitere Haus fünf Hölzchen. Schreibe ihren Term auf.",
                     "Thomas rechnet 6 · n. Warum stimmt das nicht? Gib ein n an, bei dem man es sieht."], spalten=1))
    A.append(aufgabe(1, "Ein Muster beschreiben", "sec-muster", ab(1, "Variable und Term"), aufg.format(leer), 14, 2))
    verschieden("6n", "5n + 1")
    L.append(aufgabe(1, "Ein Muster beschreiben", "sec-muster", ab(1, "Variable und Term"),
        f'<table><tr><th class="l">Häuser n</th>{zellen}</tr><tr><th class="l">Hölzchen</th>{lsg}</tr></table>'
        + teile([f"siehe Tabelle: je Haus 5 Hölzchen mehr; für 100 Häuser {gl('5 · 100 + 1 = 501')}.",
                 f"{gl('1 + 5 · n = 5n + 1')} — erst die linke Wand, dann je Haus Boden, Decke, rechte Wand und zwei Dachhölzer.",
                 f"{gl('6 + 5 · (n − 1) = 5n + 1')} — gleichwertig zu b).",
                 f"6 · n zählt jede gemeinsame Wand doppelt: für n = 2 ergibt es {gl('6 · 2 = 12')}, gelegt sind {gl('5 · 2 + 1 = 11')}."], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> 6n (gemeinsame Hölzchen doppelt gezählt) → Abschnitt 1, Zählweisen vergleichen.")))

    # --- 2 Worte und Rechenbaum ---
    saetze = [("das Dreifache einer Zahl, vermehrt um 2", "3x + 2", "Summe"),
              ("das Dreifache der um 2 vermehrten Zahl", "3 · (x + 2)", "Produkt"),
              ("das Quadrat der um 4 verminderten Zahl", "(x − 4)²", "Quadrat"),
              ("die Differenz aus dem Quadrat einer Zahl und 4", "x² − 4", "Differenz")]
    verschieden("3x + 2", "3 · (x + 2)")
    verschieden("(x − 4)²", "x² − 4")
    kopfz = '<tr><th class="l">Worte</th><th>Term</th><th>Der Term ist ein/e …</th></tr>'
    leer = "".join(f'<tr><td class="l">„{w}“</td><td style="width: 40mm"></td><td style="width: 34mm"></td></tr>' for w, _, _ in saetze)
    lsg = "".join(f'<tr><td class="l">„{w}“</td><td class="lsg" data-term="{html.escape(t_)}">{term(t_)}</td><td class="lsg">{art}</td></tr>' for w, t_, art in saetze)
    A.append(aufgabe(2, "Von Worten zum Term", "sec-rechenbaum", ab(2, "Rechenbaum"),
        "<p>Übersetze in einen Term mit der Variablen x. Wie heißt der Term nach seinem letzten Rechenschritt?</p>"
        f'<table class="breit">{kopfz}{leer}</table>'
        "<p><b>b)</b> Zeichne den Rechenbaum zu " + term("3 · (x + 2)") + " und rechne ihn für x = 5 aus.</p>", 20, 2))
    L.append(aufgabe(2, "Von Worten zum Term", "sec-rechenbaum", ab(2, "Rechenbaum"),
        f'<div class="neben"><div><table class="breit">{kopfz}{lsg}</table></div>'
        f'<figure style="flex: 0 0 52mm">{fig_baum_loesung()}</figure></div>'
        f"<p><b>b)</b> Erst x + 2, dann mal 3: {gl('3 · (5 + 2) = 3 · 7 = 21')}.</p>"
        + diagnose("<b>Typischer Fehler:</b> 3x + 2 statt 3 · (x + 2) — erst vermehren, dann verdreifachen, also Klammer → Abschnitt 2, Achtung-Kasten „die Klammer“.")))

    # --- 3 Termwerte ---
    xs = [-2, -1, 0, 1, 2, 3]
    terme = ["4x − 5", "x² − 3x"]
    kopfz = '<tr><th class="l">x</th>' + "".join(f"<th>{zahl(x)}</th>" for x in xs) + "</tr>"
    leer = "".join(f'<tr><th class="l">{term(t_)}</th>' + "<td></td>" * len(xs) + "</tr>" for t_ in terme)
    lsg = "".join(f'<tr><th class="l">{term(t_)}</th>' + "".join(
        f'<td class="lsg" data-term="{html.escape(t_)}" data-x="{x}">{zahl(wert(t_, {"x": x}))}</td>' for x in xs) + "</tr>" for t_ in terme)
    A.append(aufgabe(3, "Termwerte und Wertetabelle", "sec-termwert", ab(3, "Termwerte und Wertetabellen"),
        f'<p><b>a)</b> Ergänze die Wertetabelle.</p><table class="breit">{kopfz}{leer}</table>'
        "<p><b>b)</b> Schreibe die Rechnung für x = −2 beim Term " + term("x² − 3x") + " vollständig auf — mit Klammern.</p>", 10, 1))
    L.append(aufgabe(3, "Termwerte und Wertetabelle", "sec-termwert", ab(3, "Termwerte und Wertetabellen"),
        f'<table class="breit">{kopfz}{lsg}</table>'
        f"<p><b>b)</b> {gl('(−2)² − 3 · (−2) = 4 + 6 = 10')}</p>"
        + diagnose(f"<b>Typische Fehler:</b> (−2)² = −4 gerechnet (ergibt {zahl(-4 + 6)}) oder −3 · (−2) = −6 (ergibt {zahl(4 - 6)}) — "
                   "die Klammer beim Einsetzen fehlt → Abschnitt 3, Achtung-Kasten „x² für negative Zahlen“.")))

    # --- 4 Gleichwertig ---
    paare = [("2 · (x + 4)", "2x + 8", None), ("2x + 1", "2 · (x + 1)", 0), ("(x + 3)²", "x² + 9", 1)]
    zeilen_a, zeilen_l = [], []
    for i, (p, q, gegen) in enumerate(paare):
        p = p.strip()
        if gegen is None:
            assert ist_gleichwertig(p, q), f"{p} und {q} sollten gleichwertig sein"
            urteil = "gleichwertig — die Werte stimmen überein; begründen lässt es sich mit den Rechengesetzen (Thema 2)"
        else:
            verschieden(p, q)
            wp, wq = wert(p, {"x": gegen}), wert(q, {"x": gegen})
            assert wp != wq
            urteil = f'nicht gleichwertig, z. B. x = {gegen}: <span data-gegen="{gegen}">{zahl(wp)} und {zahl(wq)}</span>'
        zeilen_a.append(f'<tr><td class="l">{term(p)} und {term(q)}</td><td><span class="ankreuz"></span></td><td><span class="ankreuz"></span></td><td style="width: 46mm"></td></tr>')
        zeilen_l.append(f'<tr data-paar="{html.escape(p)}|{html.escape(q)}"><td class="l">{term(p)} und {term(q)}</td><td class="l lsg">{urteil}</td></tr>')
    kopfz = '<tr><th class="l">Terme</th><th>gleichwertig</th><th>nicht gleichwertig</th><th>Gegenbeispiel</th></tr>'
    A.append(aufgabe(4, "Gleichwertig oder nicht?", "sec-gleichwertig", ab(4, "Gleichwertige Terme"),
        f'<p><b>a)</b> Kreuze an. Gib bei „nicht gleichwertig“ ein Gegenbeispiel an.</p><table class="breit">{kopfz}{"".join(zeilen_a)}</table>'
        + teile(["Johannes sagt: „x² und 4x sind gleichwertig, denn für x = 0 und x = 4 kommt bei beiden dasselbe heraus.“ Hat Johannes recht? "
                 "Begründe — und erkläre, warum auch eine lange Tabelle mit lauter gleichen Werten kein Beweis ist."],
                spalten=1, ab="b"), 12, 2))
    gleich(wert("x²", {"x": 0}), wert("4x", {"x": 0}), "Johannes, x = 0")
    gleich(wert("x²", {"x": 4}), wert("4x", {"x": 4}), "Johannes, x = 4")
    L.append(aufgabe(4, "Gleichwertig oder nicht?", "sec-gleichwertig", ab(4, "Gleichwertige Terme"),
        f'<table class="breit">{"".join(zeilen_l)}</table>'
        + f"<p><b>b)</b> Nein. Schon x = 1 widerlegt es: {gl('1² = 1')}, aber {gl('4 · 1 = 4')} — ein Gegenbeispiel genügt. "
        "Eine Tabelle hat nur endlich viele Zeilen; dazwischen und dahinter könnte ein Wert abweichen. Gleichwertigkeit begründet man mit den Rechengesetzen (Thema 2).</p>"
        + diagnose("<b>Typischer Fehler:</b> „für zwei Zahlen gleich, also gleichwertig“ → Abschnitt 4, Achtung-Kasten „zufällig gleich“.")))

    # --- 5 Fehler finden ---
    fehler = [
        ("„Das Doppelte der um 5 verminderten Zahl“ heißt 2x − 5.", "2 · (x − 5)", 2),
        (f"Für x = −3 ist x² = −9, denn {falsch('(−3)² = −9')}.", None, 3),
        (f"Für x = −2 ist −x² = 4, denn {falsch('−(−2)² = 4')}.", None, 3),
        (f"Für n = 4 ist 3n = 34, denn {falsch('3 · 4 = 34')}.", None, 1),
    ]
    verschieden("2x − 5", "2 · (x − 5)")
    A.append(aufgabe(5, "Finde den Fehler", "sec-muster sec-rechenbaum sec-termwert", "Abschnitte 1 bis 3 · Achtung-Kästen",
        "<p>Jede Aussage enthält einen Fehler. Beschreibe ihn und verbessere.</p>" + teile([f for f, _, _ in fehler], spalten=2), 12, 1))
    L.append(aufgabe(5, "Finde den Fehler", "sec-muster sec-rechenbaum sec-termwert", "Abschnitte 1 bis 3 · Achtung-Kästen",
        teile([f"Erst vermindern, dann verdoppeln: {term('2 · (x − 5)')} (Abschnitt 2).",
               f"Die Klammer gehört dazu: {gl('(−3)² = (−3) · (−3) = 9')} (Abschnitt 3).",
               f"−x² heißt −(x²): {gl('−(−2)² = −4')} (Abschnitt 3).",
               f"Der Malpunkt fehlt nur zwischen Zahl und Variable: {gl('3 · 4 = 12')} (Abschnitt 1)."], spalten=2)))
    return titel, A, L


# ======================================================================================================
# Bausteine für die Blätter 2 bis 5: Kacheln, Rechtecke aus Kacheln, Flächenmodell
# ======================================================================================================

# Kacheln wie auf den Lernseiten: x : 1 ≈ 3,7. Eine Minus-Kachel ist rot gestrichelt und trägt ein Minus.
U, LX = 5.0, 18.5
KACHEL = {"x²": (LX, LX, BLAU), "x": (U, LX, VIOLETT), "1": (U, U, GRUEN)}


def kachel(x, y_unten, sorte, vz, liegend=False):
    b, h, farbe = KACHEL[sorte]
    if liegend:
        b, h = h, b
    y = y_unten - h
    if vz < 0:
        t = rect(x, y, b, h, ROT, ROT, 0.8, 0.12).replace("/>", ' stroke-dasharray="1.6 1"/>')
        m = min(b, h) / 3
        t += lin((x + b / 2 - m, y + h / 2), (x + b / 2 + m, y + h / 2), ROT, 0.8)
    else:
        t = rect(x, y, b, h, farbe, farbe, 0.8, 0.16)
    return f'<g data-sorte="{sorte}" data-vz="{vz}">{t}</g>', b


def glied_text(sorte, k, erstes):
    kern = (str(abs(k)) if abs(k) != 1 or sorte == "1" else "") + ("" if sorte == "1" else sorte)
    if erstes:
        return ("−" if k < 0 else "") + kern
    return (" − " if k < 0 else " + ") + kern


def term_text(glieder):
    return "".join(glied_text(s, k, i == 0) for i, (s, k) in enumerate(glieder))


def kachel_wert(sorte, belegung):
    return {"x²": belegung["x"] ** 2, "x": belegung["x"], "1": 1.0}[sorte]


def fig_kacheln(glieder):
    """Die Kacheln eines Terms, Glied für Glied in der Reihenfolge des Terms."""
    luecke, abstand, rand = 1.4, 6.0, 4.0
    breite = rand * 2 + sum(abs(k) * KACHEL[s][0] + (abs(k) - 1) * luecke for s, k in glieder) + abstand * (len(glieder) - 1)
    H = LX + 2 * rand
    setze_flaeche(breite, H)
    t, x = [], rand
    for s, k in glieder:
        for j in range(abs(k)):
            g, b = kachel(x, rand + LX, s, 1 if k > 0 else -1)
            t.append(g)
            x += b + (luecke if j < abs(k) - 1 else 0)
        x += abstand
    # Die gezeichneten Kacheln zählen, was der Term ausrechnet — an mehreren Stellen.
    for st in ({"x": 2.6}, {"x": -1.7}, {"x": 0.4}):
        gleich(sum(k * kachel_wert(s, st) for s, k in glieder), wert(term_text(glieder), st), "Kachelbild")
    return svg(breite, H, t)


def fig_zeilen(zeilen, streifen, einer):
    """zeilen · (streifen·x + einer) als Rechteck: in jeder Zeile liegende x-Streifen, dann Einer."""
    spalt, rand = 5.0, 4.0
    B = 2 * rand + streifen * LX + spalt + einer * U
    H = 2 * rand + zeilen * U + 9
    setze_flaeche(B, H)
    t = []
    for r in range(zeilen):
        x = rand
        for _ in range(streifen):
            g, b = kachel(x, rand + 9 + (r + 1) * U, "x", 1, liegend=True)
            t.append(g.replace("<g ", f'<g data-zeile="{r}" ', 1))
            x += b
        x += spalt
        for _ in range(einer):
            g, b = kachel(x, rand + 9 + (r + 1) * U, "1", 1)
            t.append(g.replace("<g ", f'<g data-zeile="{r}" ', 1))
            x += b
    t.append(txt(rand + streifen * LX / 2, rand + 6, f"{streifen}x" if streifen > 1 else "x", VIOLETT, 4.6, 700))
    t.append(txt(rand + streifen * LX + spalt + einer * U / 2, rand + 6, str(einer), GRUEN, 4.6, 700))
    gleich(zeilen * streifen, sum(1 for e in t if 'data-sorte="x"' in e), "Rechteck, x-Streifen")
    gleich(zeilen * einer, sum(1 for e in t if 'data-sorte="1"' in e), "Rechteck, Einer")
    return svg(B, H, t)


def produkt_text(a, b):
    """Produkt zweier Seitenstücke („x“ oder eine Zahl) als fertiges Glied."""
    if a == "x" and b == "x":
        return "x²"
    if a == "x" or b == "x":
        return f"{b if a == 'x' else a}x"
    return str(int(a) * int(b))


def fig_flaeche(oben, links, beschriften, laenge_x=32.0, einheit=4.0):
    """Rechteck aus Teilrechtecken: Breite = Summe der Stücke oben, Höhe = Summe der Stücke links.
    Mit beschriften=True steht in jedem Teil sein Flächeninhalt (Lösung), sonst bleibt es leer."""
    laenge = lambda s: laenge_x if s == "x" else int(s) * einheit
    rand_l, rand_o = 10.0, 9.0
    B = rand_l + sum(laenge(s) for s in oben) + 4
    H = rand_o + sum(laenge(s) for s in links) + 4
    setze_flaeche(B, H)
    t = [rect(rand_l, rand_o, B - rand_l - 4, H - rand_o - 4, SCHWARZ, "none", 1.0)]
    x = rand_l
    for s in oben:
        t.append(f'<g data-seite="oben" data-stueck="{s}">' + txt(x + laenge(s) / 2, rand_o - 2.5, s, BLAU, 5.0, 700) + "</g>")
        x += laenge(s)
        if x < B - 4 - 0.1:
            t.append(lin((x, rand_o), (x, H - 4), GRAU, 0.7, "2 1.2"))
    y = rand_o
    for s in links:
        t.append(f'<g data-seite="links" data-stueck="{s}">' + txt(rand_l - 3, y + laenge(s) / 2 + 1.8, s, BLAU, 5.0, 700, "end") + "</g>")
        y += laenge(s)
        if y < H - 4 - 0.1:
            t.append(lin((rand_l, y), (B - 4, y), GRAU, 0.7, "2 1.2"))
    teile_ = []
    y = rand_o
    for sl in links:
        x = rand_l
        for so in oben:
            p = produkt_text(sl, so)
            for st in ({"x": 2.6}, {"x": -1.3}):
                gleich(wert(p, st), wert(sl, st) * wert(so, st), f"Teilfläche {sl} · {so}")
            teile_.append(p)
            if beschriften:
                t.append(f'<g data-teil="{p}">' + txt(x + laenge(so) / 2, y + laenge(sl) / 2 + 1.8, p, GRUEN, 5.0, 700) + "</g>")
            x += laenge(so)
        y += laenge(sl)
    # Die Teile füllen das Rechteck: ihre Summe ist das Produkt der Seiten.
    summe = " + ".join(teile_)
    produkt = f"({' + '.join(oben)}) · ({' + '.join(links)})" if len(links) > 1 else ""
    if produkt:
        for st in ({"x": 2.6}, {"x": -1.3}, {"x": 0.7}):
            gleich(wert(summe, st), wert(produkt, st), "Flächenmodell")
    return svg(B, H, t)


def gleichartig(a, b):
    """Gleichartig heißt: der Quotient ist an jeder Stelle dieselbe Zahl."""
    st = [{"a": 1.3, "x": 2.6, "y": -1.4}, {"a": -0.7, "x": 0.9, "y": 2.2}, {"a": 2.1, "x": -1.8, "y": 0.5}]
    q = [wert(a, s) / wert(b, s) for s in st]
    return all(abs(v - q[0]) < 1e-9 for v in q)


# ======================================================================================================
# Blatt 2: Terme vereinfachen
# ======================================================================================================

def fig_rechteck_xy(breit, hoch):
    """breit·x mal hoch·y als Rechteck aus Kacheln xy (Lösung zu 2x · 3y)."""
    X, Y, rand = 20.0, 9.0, 8.0
    B, H = rand + breit * X + 3, rand + hoch * Y + 3
    setze_flaeche(B, H)
    t = []
    for r in range(hoch):
        for i in range(breit):
            t.append(f'<g data-kachel="xy">{rect(rand + i * X, rand + r * Y, X, Y, ORANGE, ORANGE, 0.8, 0.16)}'
                     f'{txt(rand + i * X + X / 2, rand + r * Y + Y / 2 + 2, "xy", ORANGE, 5.2, 700)}</g>')
    for i in range(breit):
        t.append(txt(rand + i * X + X / 2, rand - 2, "x", VIOLETT, 5.8, 700))
    for r in range(hoch):
        t.append(txt(rand - 2.5, rand + r * Y + Y / 2 + 2, "y", VIOLETT, 5.8, 700, "end"))
    gleich(sum(1 for e in t if "data-kachel" in e), breit * hoch, "Rechteck xy")
    return svg(B, H, t)


def blatt2():
    titel = "Terme vereinfachen"
    A, L = [], []

    # --- 1 Gleichartige Glieder ---
    glieder = [("x²", 1), ("x", 3), ("1", -2), ("x²", 2), ("x", -1), ("1", 5)]
    t_kacheln = term_text(glieder)
    zus = "3x² + 2x + 3"
    paare = [("4x", "4x²", False), ("3xy", "5yx", True), ("7", "7x", False), ("−2a²", "a²", True)]
    for p, q, soll in paare:
        assert gleichartig(p, q) == soll, f"gleichartig({p}, {q}) ist nicht {soll}"
    kreuze_a = " &nbsp; ".join(f'{term(p)} und {term(q)} <span class="ankreuz"></span>' for p, q, _ in paare)
    kreuze_l = " &nbsp; ".join(f'{term(p)} und {term(q)}: <b class="lsg" data-gleichartig="{"ja" if s else "nein"}">{"ja" if s else "nein"}</b>' for p, q, s in paare)
    fig = f'<figure style="width: 118mm">{fig_kacheln(glieder)}</figure>'
    legende = '<p style="font-size: 8pt; color: #5b6570">Großes Quadrat: x², Streifen: x, kleines Quadrat: 1; rot gestrichelt: mit Minus.</p>'
    A.append(aufgabe(1, "Gleichartige Glieder zusammenfassen", "sec-gleichartig", ab(1, "Gleichartige Glieder"),
        f'<div class="neben" style="align-items: center; margin-bottom: 1mm"><div style="flex: 0 0 118mm">{fig}</div>{legende}</div><div>'
        + teile(["Schreibe den Term zum Kachelbild und fasse ihn zusammen.",
                 "Fasse zusammen: " + term("6a + 2b − 4a + 3b − 1") + " &nbsp; " + term("3x² + x − x² + 4x") + " &nbsp; " + term("8y − 3 + 2y + 3"),
                 "Kreuze an, welche Glieder gleichartig sind: " + kreuze_a], spalten=1)
        + "</div>", 14, 2))
    L.append(aufgabe(1, "Gleichartige Glieder zusammenfassen", "sec-gleichartig", ab(1, "Gleichartige Glieder"),
        teile([f'<span data-kachelterm="{html.escape(t_kacheln)}">{gl(f"{t_kacheln} = x² + 2x² + 3x − x − 2 + 5 = {zus}")}</span>',
               f"{gl('6a + 2b − 4a + 3b − 1 = 2a + 5b − 1')} &nbsp; {gl('3x² + x − x² + 4x = 2x² + 5x')} &nbsp; {gl('8y − 3 + 2y + 3 = 10y')}",
               kreuze_l], spalten=1)
        + diagnose("<b>Typische Fehler:</b> x und x² zusammengefasst, 3x + 2 = 5x, Vorzeichen beim Umsortieren verloren → Abschnitt 1, Achtung-Kasten „Summe ist nicht Quadrat“.")))

    # --- 2 Produkte ---
    A.append(aufgabe(2, "Produkte vereinfachen", "sec-produkte", ab(2, "Produkte vereinfachen"),
        teile(["Vereinfache: " + " &nbsp; ".join(term(t_) for t_ in ["4x · 5y", "3a · 6a", "7x · 2", "2xy · 3x"]),
               "Zeichne das Rechteck zu " + term("2x · 3y") + ". Aus wie vielen Kacheln xy besteht es?",
               "Vergleiche " + term("3x + 5x") + " und " + term("3x · 5x") + ". Erkläre den Unterschied."], spalten=1), 16, 2))
    L.append(aufgabe(2, "Produkte vereinfachen", "sec-produkte", ab(2, "Produkte vereinfachen"),
        f'<div class="neben"><div>'
        + teile([f"{gl('4x · 5y = 4 · 5 · x · y = 20xy')} &nbsp; {gl('3a · 6a = 3 · 6 · a · a = 18a²')}<br>{gl('7x · 2 = 14x')} &nbsp; {gl('2xy · 3x = 6x²y')}",
                 f"2 x-Längen breit, 3 y-Längen hoch: 2 · 3 = 6 Kacheln, also {gl('2x · 3y = 6xy')}.",
                 f"{gl('3x + 5x = 8x')} (gleichartige Glieder addiert), aber {gl('3x · 5x = 15x²')} (Zahlen mal Zahlen, x · x = x²)."], spalten=1)
        + f'</div><figure style="flex: 0 0 30mm">{fig_rechteck_xy(2, 3)}</figure></div>'
        + diagnose("<b>Typische Fehler:</b> 4x · 5y = 9xy (addiert statt multipliziert), x · x = 2x → Abschnitt 2, Achtung-Kasten „malnehmen, nicht addieren“.")))

    # --- 3 Klammern ---
    klammern = [("7x + (3x − 4)", "7x + 3x − 4", "10x − 4"), ("9 − (x + 5)", "9 − x − 5", "4 − x"),
                ("6x − (2x − 7)", "6x − 2x + 7", "4x + 7"), ("3a − (−a + 4)", "3a + a − 4", "4a − 4")]
    A.append(aufgabe(3, "Plus- und Minusklammern", "sec-klammern", ab(3, "Plus- und Minusklammern"),
        "<p>Löse die Klammer auf und fasse zusammen. Markiere jedes Vorzeichen, das sich umdreht.</p>"
        + teile([term(k) for k, _, _ in klammern], spalten=4), 12, 2))
    L.append(aufgabe(3, "Plus- und Minusklammern", "sec-klammern", ab(3, "Plus- und Minusklammern"),
        teile([gl(f"{k} = {o} = {e}") for k, o, e in klammern], spalten=2)
        + diagnose("<b>Typischer Fehler:</b> bei einer Minusklammer nur das erste Vorzeichen umgedreht (6x − 2x − 7) → Abschnitt 3, Achtung-Kasten „nicht nur das erste Vorzeichen“.")))

    # --- 4 Schritt für Schritt ---
    start = "5x + 2y − (x − 3y) + 2 · x"
    schritte = [("Produkt vereinfachen", "5x + 2y − (x − 3y) + 2x"), ("Klammer auflösen", "5x + 2y − x + 3y + 2x"),
                ("ordnen", "5x − x + 2x + 2y + 3y"), ("zusammenfassen", "6x + 5y")]
    gl(" = ".join([start] + [s for _, s in schritte]))
    probe = {"x": 2, "y": 1}
    gleich(wert(start, probe), 17, "Probe Anfang")
    gleich(wert("6x + 5y", probe), 17, "Probe Ergebnis")
    A.append(aufgabe(4, "Schritt für Schritt", "sec-schritte", ab(4, "Schritt für Schritt vereinfachen"),
        "<p>Vereinfache " + term(start) + ". Schreibe zu jedem Schritt, was du tust. "
        "Die vier Schritte stehen hier durcheinander: " + auswahl([was for was, _ in schritte])
        + ". Mache dann die Probe mit x = 2 und y = 1.</p>", 22, 3))
    weg = "".join(f'<div><b>{i + 1}.</b><span>{was}: {gl(f"{(start if i == 0 else schritte[i - 1][1])} = {s}")}</span></div>'
                  for i, (was, s) in enumerate(schritte))
    L.append(aufgabe(4, "Schritt für Schritt", "sec-schritte", ab(4, "Schritt für Schritt vereinfachen"),
        f'<div class="teile" style="--sp: 2">{weg}</div>'
        + f"<p>Probe mit x = 2, y = 1: {gl('5 · 2 + 2 · 1 − (2 − 3 · 1) + 2 · 2 = 17')} und {gl('6 · 2 + 5 · 1 = 17')} — gleich.</p>"
        + diagnose("<b>Typische Fehler:</b> 2 · x nicht zuerst vereinfacht (Punkt vor Strich), Minusklammer halb umgedreht, Probe fehlt → Abschnitt 4, Achtung-Kasten „Punkt vor Strich“.")))

    # --- 5 Fehler ---
    A.append(aufgabe(5, "Finde den Fehler", "sec-gleichartig sec-produkte sec-klammern", "Abschnitte 1 bis 3 · Achtung-Kästen",
        "<p>Jede Rechnung enthält einen Fehler. Beschreibe ihn und verbessere.</p>"
        + teile([falsch("x + x = x²"), falsch("3x + 2 = 5x"), falsch("3x · 4y = 7xy"), falsch("5x − (2x − 3) = 3x − 3")], spalten=4), 12, 1))
    assert not gleichartig("3x", "2")
    L.append(aufgabe(5, "Finde den Fehler", "sec-gleichartig sec-produkte sec-klammern", "Abschnitte 1 bis 3 · Achtung-Kästen",
        teile([f"Summe, nicht Produkt: {gl('x + x = 2x')} (Abschnitt 1).",
               f"3x und 2 sind nicht gleichartig: {term('3x + 2')} ist schon fertig (Abschnitt 1).",
               f"Zahlen werden multipliziert: {gl('3x · 4y = 12xy')} (Abschnitt 2).",
               f"Jedes Vorzeichen dreht sich: {gl('5x − (2x − 3) = 5x − 2x + 3 = 3x + 3')} (Abschnitt 3)."], spalten=2)))
    return titel, A, L


# ======================================================================================================
# Blatt 3: Ausmultiplizieren und Ausklammern
# ======================================================================================================

def ggt_glieder(glieder):
    """ggT der Zahlen und gemeinsame Variablen einer Summe einfacher Glieder wie „3x“, „−2“, „5ab²“."""
    import re
    zahlen, variablen = [], None
    for g in glieder:
        m = re.fullmatch(r"−?(\d*)((?:[a-z][²³]?)*)", g.replace(" ", ""))
        assert m, g
        zahlen.append(int(m.group(1) or 1))
        v = {}
        for name, hoch in re.findall(r"([a-z])([²³]?)", m.group(2)):
            v[name] = v.get(name, 0) + {"": 1, "²": 2, "³": 3}[hoch]
        variablen = v if variablen is None else {k: min(variablen[k], v[k]) for k in variablen if k in v}
    return math.gcd(*zahlen), variablen


def vollstaendig(innen):
    """In der Klammer kein gemeinsamer Faktor mehr: ggT 1 und keine Variable in allen Gliedern."""
    g, v = ggt_glieder(innen)
    return g == 1 and not v


def blatt3():
    titel = "Ausmultiplizieren und Ausklammern"
    A, L = [], []

    # --- 1 Rechteck ---
    A.append(aufgabe(1, "Das Distributivgesetz am Rechteck", "sec-distributiv", ab(1, "Distributivgesetz"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 62mm">{fig_zeilen(4, 3, 2)}</figure><div>'
        + teile(["Schreibe zum Rechteck das Produkt und die Summe. Erkläre am Bild, warum beides gleich ist.",
                 "Zeichne das Rechteck zu " + term("3 · (x + 4)") + " und lies die Summe ab."], spalten=1)
        + "</div></div>", 16, 2))
    L.append(aufgabe(1, "Das Distributivgesetz am Rechteck", "sec-distributiv", ab(1, "Distributivgesetz"),
        f'<div class="neben" style="align-items: center"><div>'
        + teile([f"{gl('4 · (3x + 2) = 4 · 3x + 4 · 2 = 12x + 8')} — 4 Zeilen mit je 3 Streifen und 2 Einern: links 12 Streifen, rechts 8 Einer.",
                 f"3 Zeilen mit je 1 Streifen und 4 Einern: {gl('3 · (x + 4) = 3x + 12')}."], spalten=1)
        + f'</div><figure style="flex: 0 0 34mm">{fig_zeilen(3, 1, 4)}</figure></div>'
        + diagnose("<b>Typischer Fehler:</b> 3 · (x + 4) = 3x + 4 — der Faktor nur mit dem ersten Glied → Abschnitt 1, Achtung-Kasten „jedes Glied“.")))

    # --- 2 Ausmultiplizieren ---
    aus = [("5 · (3x − 2)", "15x − 10"), ("−4 · (2x − 3)", "−8x + 12"), ("3a · (2a − b)", "6a² − 3ab"),
           ("−x · (x − 6)", "−x² + 6x"), ("−2y · (y + 3z − 1)", "−2y² − 6yz + 2y"), ("−(4x − 7)", "−4x + 7")]
    A.append(aufgabe(2, "Ausmultiplizieren", "sec-ausmultiplizieren", ab(2, "Ausmultiplizieren mit Vorzeichen"),
        "<p>Multipliziere aus. Achte bei jedem Produkt auf das Vorzeichen.</p>" + teile([term(t_) for t_, _ in aus], spalten=3), 14, 2))
    L.append(aufgabe(2, "Ausmultiplizieren", "sec-ausmultiplizieren", ab(2, "Ausmultiplizieren mit Vorzeichen"),
        teile([gl(f"{t_} = {e}") for t_, e in aus], spalten=3)
        + f"<p>Zum Beispiel {gl('−4 · (2x − 3) = (−4) · 2x + (−4) · (−3) = −8x + 12')}.</p>"
        + diagnose("<b>Typischer Fehler:</b> (−4) · (−3) = −12 — Minus mal Minus gibt Plus → Abschnitt 2, Achtung-Kasten „Minus mal Minus“.")))

    # --- 3 Ausklammern ---
    zeilen_ok = [z for z in range(2, 16) if 6 % z == 0 and 15 % z == 0]
    assert zeilen_ok == [3], zeilen_ok
    ausk = [("8x + 12", "4 · (2x + 3)", ["2x", "3"]), ("15x − 10", "5 · (3x − 2)", ["3x", "−2"]), ("7x + 7", "7 · (x + 1)", ["x", "1"])]
    for _, _, innen in ausk:
        assert vollstaendig(innen), innen
    A.append(aufgabe(3, "Ausklammern", "sec-ausklammern", ab(3, "Ausklammern"),
        teile(["6 x-Streifen und 15 Einer sollen in gleich viele, gleich lange Zeilen gelegt werden. Mit wie vielen Zeilen (mehr als eine) geht das? "
               "Schreibe " + term("6x + 15") + " als Produkt.",
               "Klammere aus und mache die Probe: " + " &nbsp; ".join(term(t_) for t_, _, _ in ausk)], spalten=1), 14, 2))
    L.append(aufgabe(3, "Ausklammern", "sec-ausklammern", ab(3, "Ausklammern"),
        teile([f"Nur mit 3 Zeilen (3 teilt 6 und 15): je Zeile 2 Streifen und 5 Einer, also {gl('6x + 15 = 3 · (2x + 5)')}.",
               " &nbsp; ".join(gl(f"{t_} = {p}") for t_, p, _ in ausk) + " — Probe: Ausmultiplizieren ergibt wieder den Anfang."], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> 7x + 7 = 7 · x — die 1 in der Klammer fehlt; die Probe zeigt es → Abschnitt 3, Achtung-Kasten „die 1 bleibt stehen“.")))

    # --- 4 Vollständig ---
    voll = [("18x² − 12x", "6x · (3x − 2)", ["3x", "−2"]), ("10a²b + 15ab²", "5ab · (2a + 3b)", ["2a", "3b"]),
            ("14xy − 7x", "7x · (2y − 1)", ["2y", "−1"])]
    for _, _, innen in voll:
        assert vollstaendig(innen), innen
    assert not vollstaendig(["6x", "−4"])
    A.append(aufgabe(4, "Vollständig ausklammern", "sec-vollstaendig", ab(4, "Vollständig ausklammern"),
        teile(["Klammere vollständig aus: " + " &nbsp; ".join(term(t_) for t_, _, _ in voll),
               "Simone schreibt " + term("12x² − 8x = 2x · (6x − 4)") + ". Ist das richtig? Ist es vollständig? Begründe und verbessere."], spalten=1), 12, 2))
    L.append(aufgabe(4, "Vollständig ausklammern", "sec-vollstaendig", ab(4, "Vollständig ausklammern"),
        teile([" &nbsp; ".join(gl(f"{t_} = {p}") for t_, p, _ in voll),
               f"Richtig ({gl('12x² − 8x = 2x · (6x − 4)')}), aber nicht vollständig: 6 und 4 haben noch den Teiler 2. "
               f"Vollständig: {gl('12x² − 8x = 4x · (3x − 2)')}."], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> nur die Zahl oder nur die Variable ausgeklammert → Abschnitt 4, Achtung-Kasten „halb fertig“.")))

    # --- 5 Fehler ---
    A.append(aufgabe(5, "Finde den Fehler", "sec-distributiv sec-ausmultiplizieren sec-ausklammern", "Abschnitte 1 bis 3 · Achtung-Kästen",
        "<p>Jede Rechnung enthält einen Fehler. Beschreibe ihn und verbessere.</p>"
        + teile([falsch("3 · (2x + 4) = 6x + 4"), falsch("−3 · (2x − 5) = −6x − 15"), falsch("5x + 5 = 5 · x"),
                 falsch("4x² + 6x = 2x · (2x + 6)")], spalten=2), 12, 1))
    L.append(aufgabe(5, "Finde den Fehler", "sec-distributiv sec-ausmultiplizieren sec-ausklammern", "Abschnitte 1 bis 3 · Achtung-Kästen",
        teile([f"Jedes Glied: {gl('3 · (2x + 4) = 6x + 12')} (Abschnitt 1).",
               f"Minus mal Minus: {gl('−3 · (2x − 5) = −6x + 15')} (Abschnitt 2).",
               f"Die 1 bleibt stehen: {gl('5x + 5 = 5 · (x + 1)')} (Abschnitt 3).",
               f"Jedes Glied durch 2x teilen: {gl('4x² + 6x = 2x · (2x + 3)')} (Abschnitt 3)."], spalten=2)))
    return titel, A, L


# ======================================================================================================
# Blatt 4: Terme mit Klammern multiplizieren
# ======================================================================================================

def blatt4():
    titel = "Terme mit Klammern multiplizieren"
    A, L = [], []

    # --- 1 Rechteck ---
    oben, links = ["x", "4"], ["x", "3"]
    A.append(aufgabe(1, "Summe mal Summe am Rechteck", "sec-rechteck", ab(1, "Summe mal Summe"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 46mm">{fig_flaeche(oben, links, False)}</figure><div>'
        + teile(["Das Rechteck ist x + 4 breit und x + 3 hoch. Trage in jedes Teilrechteck seinen Flächeninhalt ein.",
                 "Schreibe " + term("(x + 4) · (x + 3)") + " als Summe der vier Teile und fasse zusammen."], spalten=1)
        + "</div></div>", 12, 2))
    L.append(aufgabe(1, "Summe mal Summe am Rechteck", "sec-rechteck", ab(1, "Summe mal Summe"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 34mm">{fig_flaeche(oben, links, True)}</figure><div>'
        + teile(["Die Teile: x², 4x, 3x und 12 (siehe Bild).",
                 gl("(x + 4) · (x + 3) = x · x + x · 3 + 4 · x + 4 · 3 = x² + 3x + 4x + 12 = x² + 7x + 12")], spalten=1)
        + "</div></div>"
        + diagnose("<b>Typischer Fehler:</b> (x + 4) · (x + 3) = x² + 12 — die beiden Streifenblöcke fehlen → Abschnitt 1, Achtung-Kasten „die gemischten Produkte“.")))

    # --- 2 Jedes Glied mit jedem ---
    jeder = [("(x + 5) · (x − 2)", "x² − 2x + 5x − 10", "x² + 3x − 10"),
             ("(2a − b) · (a + 3b)", "2a² + 6ab − ab − 3b²", "2a² + 5ab − 3b²"),
             ("(4 − y) · (3y + 2)", "12y + 8 − 3y² − 2y", "−3y² + 10y + 8"),
             ("(x − 1) · (x² + 2x − 3)", "x³ + 2x² − 3x − x² − 2x + 3", "x³ + x² − 5x + 3")]
    A.append(aufgabe(2, "Jedes Glied mit jedem", "sec-jeder", ab(2, "Jedes Glied mit jedem"),
        "<p>Multipliziere aus und fasse zusammen. Zähle bei d) zuerst, wie viele Produkte entstehen müssen.</p>"
        + teile([term(t_) for t_, _, _ in jeder], spalten=4), 18, 3))
    L.append(aufgabe(2, "Jedes Glied mit jedem", "sec-jeder", ab(2, "Jedes Glied mit jedem"),
        teile([gl(f"{t_} = {z} = {e}") for t_, z, e in jeder], spalten=2)
        + "<p>Bei d) 2 · 3 = 6 Produkte: jedes der 2 Glieder der ersten Klammer mit jedem der 3 Glieder der zweiten.</p>"
        + diagnose("<b>Typischer Fehler:</b> das Vorzeichen vom Glied getrennt: (x + 5) · (x − 2) mit +2 gerechnet → Abschnitt 2, Achtung-Kasten „das Vorzeichen gehört zum Glied“.")))

    # --- 3 Mehr Faktoren ---
    mehr = [("3 · (x + 2) · (x − 1)", "3 · (x² + x − 2)", "3x² + 3x − 6"),
            ("−(x − 3) · (x + 2)", "−(x² − x − 6)", "−x² + x + 6"),
            ("(x + 1) · (x + 3) − (x + 2) · (x − 1)", "(x² + 4x + 3) − (x² + x − 2)", "3x + 5")]
    A.append(aufgabe(3, "Mehr als zwei Faktoren", "sec-mehrere", ab(3, "Mehr als zwei Faktoren"),
        "<p>Multipliziere schrittweise aus: erst zwei Klammern, das Ergebnis in Klammern stehen lassen, dann weiter.</p>"
        + teile([term(t_) for t_, _, _ in mehr], spalten=3), 16, 3))
    L.append(aufgabe(3, "Mehr als zwei Faktoren", "sec-mehrere", ab(3, "Mehr als zwei Faktoren"),
        teile([gl(f"{t_} = {z} = {e}") for t_, z, e in mehr], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> 3 · (x + 2) · (x − 1) = (3x + 6) · (3x − 3) — der Faktor in beide Klammern → Abschnitt 3, Achtung-Kasten „der Faktor gilt nur einmal“.")))

    # --- 4 Anwenden ---
    aenderung = "2x − 8"
    gl(f"(x + 4) · (x − 2) − x² = {aenderung}")
    gleich(wert(aenderung, {"x": 4}), 0, "Flächenänderung, Grenze")
    A.append(aufgabe(4, "Wie ändert sich der Flächeninhalt?", "sec-anwenden", ab(4, "Flächenänderungen"),
        "<p>Ein Quadrat hat die Seitenlänge x cm (x &gt; 2). Eine Seite wird um 4 cm verlängert, die andere um 2 cm verkürzt.</p>"
        + teile(["Stelle einen Term für den Flächeninhalt des Rechtecks auf und multipliziere aus.",
                 "Um wie viel ändert sich der Flächeninhalt gegenüber dem Quadrat? Für welche x wird das Rechteck größer, wann bleibt er gleich?",
                 "Prüfe deinen Term für x = 10 mit den Seitenlängen."], spalten=1), 16, 2))
    L.append(aufgabe(4, "Wie ändert sich der Flächeninhalt?", "sec-anwenden", ab(4, "Flächenänderungen"),
        teile([gl("(x + 4) · (x − 2) = x² − 2x + 4x − 8 = x² + 2x − 8"),
               f"Änderung {gl('x² + 2x − 8 − x² = 2x − 8')}: größer für x &gt; 4, gleich bei x = 4 ({gl('2 · 4 − 8 = 0')}), kleiner für 2 &lt; x &lt; 4.",
               f"Seiten 14 cm und 8 cm: {gl('14 · 8 = 112')}; Term: {gl('10² + 2 · 10 − 8 = 112')}; um {gl('112 − 100 = 12')} mehr, und {gl('2 · 10 − 8 = 12')}."], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> (x + 4) · (x − 2) = x² − 8, also „immer kleiner“ → Abschnitt 4 und Abschnitt 1.")))

    # --- 5 Fehler ---
    A.append(aufgabe(5, "Finde den Fehler", "sec-rechteck sec-jeder sec-mehrere", "Abschnitte 1 bis 3 · Achtung-Kästen",
        "<p>Jede Rechnung enthält einen Fehler. Beschreibe ihn und verbessere.</p>"
        + teile([falsch("(x + 3) · (x + 2) = x² + 6"), falsch("(x − 3) · (x + 5) = x² + 2x + 15"),
                 falsch("2 · (x + 1) · (x − 3) = (2x + 2) · (2x − 6)"), falsch("−(x − 2) · (x + 4) = (−x + 2) · (−x − 4)")], spalten=2), 12, 1))
    L.append(aufgabe(5, "Finde den Fehler", "sec-rechteck sec-jeder sec-mehrere", "Abschnitte 1 bis 3 · Achtung-Kästen",
        teile([f"Die gemischten Produkte fehlen: {gl('(x + 3) · (x + 2) = x² + 5x + 6')} (Abschnitt 1).",
               f"(−3) · 5 = −15: {gl('(x − 3) · (x + 5) = x² + 2x − 15')} (Abschnitt 2).",
               f"Die 2 nur einmal: {gl('2 · (x + 1) · (x − 3) = 2 · (x² − 2x − 3) = 2x² − 4x − 6')} (Abschnitt 3).",
               f"Erst ausrechnen, dann das Minus: {gl('−(x − 2) · (x + 4) = −(x² + 2x − 8) = −x² − 2x + 8')} (Abschnitt 3)."], spalten=2)))
    return titel, A, L


# ======================================================================================================
# Blatt 5: Binomische Formeln anwenden
# ======================================================================================================

def fig_zweite(beschriften):
    """(a − b)² im Quadrat a²: zwei Streifen der Breite b, die sich im Eckquadrat b² überdecken."""
    a, b, s = 5.0, 1.6, 8.0
    gleich((a - b) ** 2, a * a - 2 * a * b + b * b, "zweite binomische Formel, Flächen")
    B, H = a * s + 22, a * s + 20
    setze_flaeche(B, H)
    x0, y0 = 12.0, 10.0
    t = [rect(x0, y0, a * s, a * s, GRAU, "none", 0.8),
         rect(x0, y0, (a - b) * s, (a - b) * s, BLAU, BLAU, 0.9, 0.16),
         rect(x0 + (a - b) * s, y0, b * s, a * s, ORANGE, ORANGE, 0.9, 0.16),
         rect(x0, y0 + (a - b) * s, a * s, b * s, ORANGE, ORANGE, 0.9, 0.16),
         rect(x0 + (a - b) * s, y0 + (a - b) * s, b * s, b * s, GRUEN, GRUEN, 1.0, 0.35),
         txt(x0 + (a - b) * s / 2, y0 + (a - b) * s / 2 + 2.0, "(a − b)²", BLAU, 5.4, 700),
         txt(x0 + (a - b / 2) * s, y0 + (a - b / 2) * s + 2.2, "b²", GRUEN, 5.6, 700),
         txt(x0 + a * s / 2, y0 - 3, "a", SCHWARZ, 6.4, 700),
         txt(x0 + (a - b / 2) * s, y0 + a * s + 7, "b", ORANGE, 6.0, 700),
         txt(x0 + a * s + 4, y0 + (a - b / 2) * s + 2.2, "b", ORANGE, 6.0, 700, "start")]
    if beschriften:
        t += [txt(x0 + (a - b / 2) * s, y0 + (a - b) * s / 2 + 2.2, "ab", ORANGE, 5.6, 700),
              txt(x0 + (a - b) * s / 2, y0 + (a - b / 2) * s + 2.2, "ab", ORANGE, 5.6, 700)]
    return svg(B, H, t)


def blatt5():
    titel = "Binomische Formeln anwenden"
    A, L = [], []

    # --- 1 Erste Formel ---
    oben = links = ["x", "5"]
    erste = [("(x + 6)²", "x² + 12x + 36"), ("(2a + 3)²", "4a² + 12a + 9"), ("(3x + y)²", "9x² + 6xy + y²")]
    A.append(aufgabe(1, "Die erste binomische Formel", "sec-erste", ab(1, "(a + b)²"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 40mm">{fig_flaeche(oben, links, False)}</figure><div>'
        + teile(["Das Quadrat hat die Seitenlänge x + 5. Trage die Flächeninhalte der vier Teile ein und lies ab: " + term("(x + 5)²") + " = …",
                 "Wende die erste binomische Formel an: " + " &nbsp; ".join(term(t_) for t_, _ in erste)], spalten=1)
        + "</div></div>", 12, 2))
    L.append(aufgabe(1, "Die erste binomische Formel", "sec-erste", ab(1, "(a + b)²"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 30mm">{fig_flaeche(oben, links, True)}</figure><div>'
        + teile([gl("(x + 5)² = x² + 5x + 5x + 25 = x² + 10x + 25") + " — zwei gleiche Rechtecke 5x.",
                 " &nbsp; ".join(gl(f"{t_} = {e}") for t_, e in erste)], spalten=1)
        + "</div></div>"
        + diagnose("<b>Typischer Fehler:</b> (x + 6)² = x² + 36 — das gemischte Glied 2 · x · 6 fehlt → Abschnitt 1, Achtung-Kasten „das gemischte Glied“.")))

    # --- 2 Zweite Formel ---
    zweite = [("(x − 5)²", "x² − 10x + 25"), ("(4 − y)²", "16 − 8y + y²"), ("(2x − 3y)²", "4x² − 12xy + 9y²")]
    A.append(aufgabe(2, "Die zweite binomische Formel", "sec-zweite", ab(2, "(a − b)²"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 36mm">{fig_zweite(False)}</figure><div>'
        + teile(["Vom Quadrat a² werden zwei Streifen der Breite b weggenommen. Erkläre mit dem Bild, warum in "
                 + term("(a − b)² = a² − 2ab + b²") + " am Ende + b² steht.",
                 "Wende die zweite binomische Formel an: " + " &nbsp; ".join(term(t_) for t_, _ in zweite)], spalten=1)
        + "</div></div>", 12, 2))
    L.append(aufgabe(2, "Die zweite binomische Formel", "sec-zweite", ab(2, "(a − b)²"),
        f'<div class="neben" style="align-items: center"><figure style="flex: 0 0 28mm">{fig_zweite(True)}</figure><div>'
        + teile(["Jeder Streifen hat den Flächeninhalt ab; das Eckquadrat b² steckt in beiden und wird so zweimal weggenommen — einmal kommt es wieder dazu: "
                 + gl("(a − b)² = a² − 2ab + b²"),
                 " &nbsp; ".join(gl(f"{t_} = {e}") for t_, e in zweite)], spalten=1)
        + "</div></div>"
        + diagnose("<b>Typischer Fehler:</b> (x − 5)² = x² − 10x − 25 — (−5) · (−5) ist +25 → Abschnitt 2, Achtung-Kasten „b² ist immer positiv“.")))

    # --- 3 Dritte Formel ---
    dritte = [("(x + 7) · (x − 7)", "x² − 49"), ("(3a − 2) · (3a + 2)", "9a² − 4"), ("(5 + 2y) · (5 − 2y)", "25 − 4y²")]
    A.append(aufgabe(3, "Die dritte binomische Formel", "sec-dritte", ab(3, "(a + b) · (a − b)"),
        teile(["Wende die dritte binomische Formel an: " + " &nbsp; ".join(term(t_) for t_, _ in dritte),
               "Warum gibt es bei der dritten binomischen Formel kein gemischtes Glied? Rechne " + term("(a + b) · (a − b)") + " Glied für Glied."], spalten=1), 12, 2))
    L.append(aufgabe(3, "Die dritte binomische Formel", "sec-dritte", ab(3, "(a + b) · (a − b)"),
        teile([" &nbsp; ".join(gl(f"{t_} = {e}") for t_, e in dritte),
               gl("(a + b) · (a − b) = a² − ab + ba − b² = a² − b²") + " — −ab und +ba heben sich auf."], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> (x + 7) · (x − 7) = x² − 14x − 49 oder x² + 49 → Abschnitt 3, Achtung-Kasten „hier gibt es kein gemischtes Glied“.")))

    # --- 4 Rückwärts und im Kopf ---
    rueck = [("x² + 10x + 25", "(x + 5)²"), ("x² − 14x + 49", "(x − 7)²"), ("16a² − 9", "(4a + 3) · (4a − 3)"), ("4x² + 12x + 9", "(2x + 3)²")]
    kopf_ = [("61²", "(60 + 1)²", "3600 + 120 + 1", "3721"), ("39²", "(40 − 1)²", "1600 − 80 + 1", "1521"),
             ("47 · 53", "(50 − 3) · (50 + 3)", "2500 − 9", "2491")]
    A.append(aufgabe(4, "Rückwärts und im Kopf", "sec-anwenden", ab(4, "Rückwärts und im Kopf"),
        teile(["Schreibe als Produkt: " + " &nbsp; ".join(term(t_) for t_, _ in rueck),
               "Ergänze: " + term("x² + ▢ + 36 = (x + 6)²") + " &nbsp; " + term("9a² − 30a + ▢ = (3a − ▢)²"),
               "Rechne im Kopf mit einer binomischen Formel: " + " &nbsp; ".join(term(t_) for t_, _, _, _ in kopf_)], spalten=1), 16, 2))
    L.append(aufgabe(4, "Rückwärts und im Kopf", "sec-anwenden", ab(4, "Rückwärts und im Kopf"),
        teile([" &nbsp; ".join(gl(f"{t_} = {p}") for t_, p in rueck),
               f"{gl('x² + 12x + 36 = (x + 6)²')} (denn 2 · x · 6 = 12x) &nbsp; {gl('9a² − 30a + 25 = (3a − 5)²')} (denn 2 · 3a · 5 = 30a)",
               " &nbsp; ".join(gl(f"{a} = {b} = {c} = {d}") for a, b, c, d in kopf_)], spalten=1)
        + diagnose("<b>Typischer Fehler:</b> x² + 10x + 25 = (x + 25)² oder 61² = 3600 + 1 → Abschnitt 4 und Abschnitt 1.")))

    # --- 5 Fehler ---
    A.append(aufgabe(5, "Finde den Fehler", "sec-erste sec-zweite sec-dritte", "Abschnitte 1 bis 3 · Achtung-Kästen",
        "<p>Jede Rechnung enthält einen Fehler. Beschreibe ihn und verbessere.</p>"
        + teile([falsch("(a + b)² = a² + b²"), falsch("(x − 4)² = x² − 8x − 16"), falsch("(x + 5) · (x − 5) = x² − 10x − 25"),
                 falsch("(2x + 3)² = 4x² + 6x + 9")], spalten=2), 12, 1))
    L.append(aufgabe(5, "Finde den Fehler", "sec-erste sec-zweite sec-dritte", "Abschnitte 1 bis 3 · Achtung-Kästen",
        teile([f"Das gemischte Glied fehlt: {gl('(a + b)² = a² + 2ab + b²')} (Abschnitt 1).",
               f"b² ist positiv: {gl('(x − 4)² = x² − 8x + 16')} (Abschnitt 2).",
               f"Kein gemischtes Glied: {gl('(x + 5) · (x − 5) = x² − 25')} (Abschnitt 3).",
               f"Doppeltes Produkt 2 · 2x · 3: {gl('(2x + 3)² = 4x² + 12x + 9')} (Abschnitt 1)."], spalten=2)))
    return titel, A, L


BLAETTER = [("terme-aufstellen", 1, blatt1), ("terme-vereinfachen", 2, blatt2), ("ausmultiplizieren-ausklammern", 3, blatt3),
            ("klammern-multiplizieren", 4, blatt4), ("binomische-formeln", 5, blatt5)]


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1]).resolve()
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for seite, nr, bau in BLAETTER:
        titel, A, L = bau()
        for art, teile_, loesung in (("", A, False), ("-loesung", L, True)):
            name = f"arbeitsblatt-tm{nr}{art}.html"
            doc = dokument(f"{'Lösungen — ' if loesung else ''}Arbeitsblatt {EINHEIT} {nr}: {titel}", kopf(nr, titel), "\n".join(teile_), loesung)
            (aus / name).write_text(doc, encoding="utf-8")
            liste.append(f"{name}|{ZIEL}/{seite}-arbeitsblatt{art}.pdf")
    (aus / "tm-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben, {GEPRUEFT['gleich']} Gleichungen und {GEPRUEFT['falsch']} Fehlerbeispiele nachgerechnet")


if __name__ == "__main__":
    main()
