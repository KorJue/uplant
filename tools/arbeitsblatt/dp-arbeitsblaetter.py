#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Dynamische Prozesse“ (Physik, Klasse 8, drei Seiten).

Derselbe Bauplan wie bei der Thermischen Ausdehnung (ta-arbeitsblaetter.py, nach der Vorlage des Projektinhabers):
ein Arbeitsblatt über zwei Seiten DIN A4 hoch — Fachbegriffe zum Einsetzen, nummerierte Aufgaben zu jedem Abschnitt
der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen
Fehlern aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad — und ein Lösungsblatt über eine Seite.
Aufgaben zu optionalen Abschnitten (Videoanalyse, Anhalteweg) sind gestrichelt und stehen am Schluss.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py (dieselben Helfer, dasselbe Aussehen). Jede Zahl
einer Lösung entsteht hier aus den Angaben der Aufgabe, trägt sie als data-Attribute (w()) und wird von
tests/physik/test-dp-arbeitsblaetter.js auf eigenem Weg nachgerechnet; die Lösungsfiguren entstehen aus denselben
Zahlen. Die Ortsfaktoren liest das Skript aus der Seite „Wie Kräfte wirken“.

    python3 dp-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-dp<k>[-loesung].html und dp-blaetter.txt
    node blatt.js dp                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import re
import sys

HIER = pathlib.Path(__file__).resolve().parent
WURZEL = HIER.parent.parent
EINHEIT = WURZEL / "physik/klasse-8/dynamische-prozesse"
ZIEL = "physik/klasse-8/dynamische-prozesse"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)
de, w, dokument, begriffe_kasten, aufgabe, bruch, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.bruch, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen, OPTIONAL = (
    TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen, TA.OPTIONAL)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE
VIOLETT = "#6d28d9"


def gleich(a, b, was, eps=1e-9):
    assert abs(a - b) < eps, f"{was}: {a} statt {b}"


def ortsfaktoren():
    """Die Ortsfaktoren der Seite „Wie Kräfte wirken“ — aus ihrem Merkkasten und dem Text gelesen."""
    s = (EINHEIT / "kraefte.html").read_text(encoding="utf-8")
    erde = re.search(r"auf der Erde (\d+,\d+) N/kg", s)
    mond = re.search(r"auf dem Mond nur (\d+,\d+) N/kg", s)
    assert erde and mond, "Ortsfaktoren auf der Seite nicht gefunden"
    return {"Erde": float(erde.group(1).replace(",", ".")), "Mond": float(mond.group(1).replace(",", "."))}


def kaestchen(b, h, n_x, n_y, abb, inhalt=()):
    """Ein Kästchenfeld zum Zeichnen von Pfeilen: n_x × n_y Kästchen zu je 5 mm; Gitterlinien tragen ihre Nummer."""
    t = []
    for i in range(n_x + 1):
        t.append(linie(2 + 5 * i, 2, 2 + 5 * i, 2 + 5 * n_y, HELLGRAU, 0.18, data_wert_x=str(i)))
    for j in range(n_y + 1):
        t.append(linie(2, 2 + 5 * j, 2 + 5 * n_x, 2 + 5 * j, HELLGRAU, 0.18, data_wert_y=str(n_y - j)))
    return svg(b, h, t + list(inhalt), data_abb=abb)


def kpfeil(x1, y1, x2, y2, farbe, rolle):
    """Ein Pfeil im Kästchenfeld, Koordinaten in Kästchen (y nach oben)."""
    return f'<g data-pfeil="{rolle}" data-von="{x1},{y1}" data-nach="{x2},{y2}">' + pfeil(2 + 5 * x1, 2 + 5 * (NY - y1), 2 + 5 * x2, 2 + 5 * (NY - y2), farbe, 0.45, 1.6) + "</g>"


NY = 6   # Höhe der Kästchenfelder (in Kästchen) — für kpfeil


# ════════════════ Blatt 1: Körper in Bewegung ════════════════

def abb_zeit_weg(punkte=None, v=None, skala=1.0):
    a = Achsen(11, 4.5, 64, 34, 0, 8, 0, 40)
    t = a.gitter(2, 10, "Zeit t in s", "Weg s in m", xfein=1, yfein=5)
    if punkte:
        for x, y in punkte:
            t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
        t.append(a.zug([(0, 0), (8, 8 * v)], BLAU, 0.45, data_kurve="gerade", data_punkte=json.dumps([[0, 0], [8, 8 * v]])))
    return svg(80, 47, t, skala, data_abb="zeit-weg")


def abb_v_t(v_end, t_end, loesung=False, skala=1.0):
    a = Achsen(11, 4.5, 64, 32, 0, 8, 0, 16)
    t = a.gitter(1, 4, "Zeit t in s", "Geschwindigkeit v in m/s", yfein=2)
    if loesung:
        p = [(0, 0), (t_end, v_end), (t_end, 0)]
        pts = " ".join(f"{TA.f(a.X(x))},{TA.f(a.Y(y))}" for x, y in p)
        t.append(f'<polygon points="{pts}" fill="#cfe9d8" stroke="{GRUEN}" stroke-width="0.25" data-flaeche="dreieck" data-ecken="{json.dumps(p)}"/>')
    t.append(a.zug([(0, 0), (t_end, v_end), (8, v_end)], ROT, 0.55, data_kurve="gegeben", data_punkte=json.dumps([[0, 0], [t_end, v_end], [8, v_end]])))
    return svg(80, 45, t, skala, data_abb="zeit-geschwindigkeit")


def blatt1():
    titel = "Körper in Bewegung – Geschwindigkeit, Messen, Vektoren und Beschleunigung"
    begriffe = ["gleichförmig", "Geschwindigkeit", "Ursprungsgerade", "Steigung", "Mittelwert", "Messunsicherheit",
                "Durchschnittsgeschwindigkeit", "Momentangeschwindigkeit", "Vektor", "Richtung", "Beschleunigung", "Flächeninhalt"]
    l1 = Lueckentext(["Kommt in jeder Sekunde gleich viel Weg dazu, bewegt sich ein Körper ", (24, "gleichförmig"), ". Die ",
                      (28, "Geschwindigkeit"), " v = s : t gibt an, wie viel Weg in einer Sekunde dazukommt. Im Zeit-Weg-Diagramm liegen die Punkte auf einer ",
                      (28, "Ursprungsgerade"), "; ihre ", (20, "Steigung"), " ist v."], begriffe)
    l2 = Lueckentext(["Aus mehreren Messungen bildet man den ", (24, "Mittelwert"), "; die größte Abweichung davon ist die ", (28, "Messunsicherheit"), " u."], begriffe)
    l3 = Lueckentext(["Gesamtweg durch Gesamtzeit ergibt die ", (40, "Durchschnittsgeschwindigkeit"), ". Der Tacho zeigt die ",
                      (40, "Momentangeschwindigkeit"), " — die Geschwindigkeit in einem Augenblick."], begriffe)
    l4 = Lueckentext(["Eine Geschwindigkeit hat einen Betrag und eine ", (20, "Richtung"), " — sie ist ein ", (16, "Vektor"), "."], begriffe)
    l5 = Lueckentext(["Die ", (28, "Beschleunigung"), " a = Δv : Δt gibt an, um wie viel die Geschwindigkeit je Sekunde zunimmt. Der Weg ist der ",
                      (26, "Flächeninhalt"), " unter der Linie im Zeit-Geschwindigkeit-Diagramm."], begriffe)

    # 1: Radfahrerin
    ts = [0, 2, 4, 6, 8]
    v1 = 4.5
    mess1 = [(t_, v1 * t_) for t_ in ts]
    tab1 = ('<table data-tabelle="radfahrt"><tr><th>t in s</th>' + "".join(f'<td class="mitte">{t_}</td>' for t_ in ts) + "</tr>"
            '<tr><th>s in m</th>' + "".join(f'<td class="mitte">{de(s_, 1)}</td>' for _, s_ in mess1) + "</tr></table>")
    # 2: Messreihe, 40 m
    zeiten = [7.8, 8.1, 8.0, 7.7, 8.4]
    summe = round(sum(zeiten), 1)
    mittel = summe / 5
    u = max(abs(z - mittel) for z in zeiten)
    gleich(mittel, 8.0, "Mittelwert")
    gleich(u, 0.4, "Messunsicherheit")
    # 3: Durchschnitt
    d3 = dict(s1=6, t1=20, s2=9, t2=15)
    v3 = (d3["s1"] + d3["s2"]) / ((d3["t1"] + d3["t2"]) / 60)
    # 4: Boot
    vb, vf = 4.0, 1.5
    v_quer = math.hypot(vb, vf)
    # 5: v-t-Diagramm
    v5, t5 = 12, 6
    # 6: Finde den Fehler
    f6a = 54
    f6b = dict(v=20, t=10)
    f6c = dict(s1=60, t1=60, s2=60, t2=90)
    # 7: Videoanalyse (optional)
    abst = [1.0, 3.0, 5.0, 7.0]

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5])
          + aufgabe(1, "Simone fährt Rad", "sec-gleichfoermig",
                    "<p>Simone fährt mit dem Rad auf einer geraden Straße; ihre Freundin misst, wie weit sie nach jeweils 2 s gekommen ist.</p>"
                    + '<div class="neben"><div>' + tab1
                    + teil("a", "Zeichne die Messpunkte in Abb. 1 ein und verbinde sie.")
                    + teil("b", "Berechne Simones Geschwindigkeit in m/s und in km/h.") + linien(3)
                    + teil("c", l1.blatt()) + '</div><div style="flex: 0 0 80mm">'
                    + figur(abb_zeit_weg(), "Abb. 1: Zeit-Weg-Diagramm") + "</div></div>")
          + aufgabe(2, "Zeiten stoppen", "sec-messfehler",
                    "<p>Fünf Stoppuhren messen die Zeit für eine 40 m lange Laufstrecke: " + "; ".join(f"{de(z, 1)} s" for z in zeiten) + ".</p>"
                    + teil("a", "Berechne den Mittelwert t̄ und die Messunsicherheit u. Gib das Ergebnis als t = t̄ ± u an.") + linien(3)
                    + teil("b", "Berechne die mittlere Geschwindigkeit. Zwischen welchen Werten liegt sie?") + linien(2)
                    + teil("c", l2.blatt()))
          + aufgabe(3, "Durchschnitt und Tacho", "sec-momentan",
                    f"<p>Thomas fährt mit dem Rad {d3['s1']} km in {d3['t1']} min und danach {d3['s2']} km in {d3['t2']} min.</p>"
                    + teil("a", "Berechne seine Durchschnittsgeschwindigkeit für die ganze Strecke in km/h.") + linien(2)
                    + teil("b", l3.blatt()))
          + aufgabe(4, "Ein Boot auf dem Fluss", "sec-vektoren",
                    '<div class="neben"><div>'
                    + f"<p>Johannes rudert mit {de(vb, 0)} m/s gegenüber dem Wasser, der Fluss fließt mit {de(vf, 1)} m/s.</p>"
                    + teil("a", "Wie schnell ist das Boot gegenüber dem Ufer, wenn Johannes mit der Strömung rudert, und wie schnell gegen sie?") + linien(2)
                    + teil("b", "Johannes rudert quer zur Strömung. Zeichne beide Pfeile in Abb. 2 aneinander (1 Kästchen ≙ 1 m/s), zeichne den Ergebnispfeil und miss seine Länge.") + linien(1)
                    + teil("c", l4.blatt()) + '</div><div style="flex: 0 0 52mm">'
                    + figur(kaestchen(50, 34, 9, NY, "vektoren"), "Abb. 2: Kästchenfeld") + "</div></div>"))

    s2 = ('<div class="merke"><p><b>Merke:</b> Gleichförmige Bewegung: v = s : t (1 m/s = 3,6 km/h). Durchschnittsgeschwindigkeit v = Δs : Δt. '
          'Gleichmäßig beschleunigte Bewegung aus dem Stand: a = Δv : Δt, v = a · t, s = ½ · v · t — der Weg ist die Dreiecksfläche unter der Geraden. '
          'Geschwindigkeiten setzt man zusammen, indem man ihre Pfeile aneinanderhängt.</p></div>'
          + aufgabe(5, "Ein Auto fährt an", "sec-beschleunigung",
                    '<div class="neben"><div style="flex: 0 0 80mm">' + figur(abb_v_t(v5, t5), "Abb. 3: Zeit-Geschwindigkeit-Diagramm eines Autos") + "</div><div>"
                    + teil("a", "Lies ab: In welcher Zeit erreicht das Auto welche Geschwindigkeit? Berechne die Beschleunigung.") + linien(2)
                    + teil("b", "Wie schnell ist es nach 3 s?") + linien(1)
                    + teil("c", "Schraffiere in Abb. 3 die Fläche, die den Weg in den ersten 6 s angibt, und berechne ihn.") + linien(2)
                    + teil("d", l5.blatt()) + "</div></div>")
          + aufgabe(6, "Finde den Fehler", "sec-gleichfoermig sec-momentan sec-beschleunigung",
                    teil("a", f"Caroline rechnet {f6a} km/h in m/s um: {f6a} · 3,6 = {de(f6a * 3.6, 1)} m/s. Was ist falsch? Rechne richtig.") + linien(2)
                    + teil("b", f"Ein Auto beschleunigt gleichmäßig in {f6b['t']} s aus dem Stand auf {f6b['v']} m/s. Michael rechnet den Weg: s = v · t = {f6b['v']} · {f6b['t']} m = {f6b['v'] * f6b['t']} m. Was ist falsch? Rechne richtig.") + linien(2)
                    + teil("c", f"Caroline fährt {f6c['s1']} km mit 60 km/h hin und dieselben {f6c['s2']} km mit 40 km/h zurück. Sie sagt: „Im Durchschnitt bin ich (60 + 40) : 2 = 50 km/h gefahren.“ Was ist falsch? Rechne richtig.") + linien(2))
          + aufgabe(7, "Videoanalyse einer Kugel", "sec-videoanalyse",
                    "<p>Eine Videoanalyse (ein Bild alle 0,1 s) zeigt die Abstände einer rollenden Kugel von Bild zu Bild: " + "; ".join(f"{de(x, 0)} cm" for x in abst) + ".</p>"
                    + teil("a", "Berechne zu jedem Abstand die Geschwindigkeit v ≈ Δs : 0,1 s in m/s.") + linien(2)
                    + teil("b", "Wie bewegt sich die Kugel? Berechne die Beschleunigung.") + linien(2), optional=True)
          + nachschlagen([
              ("Lernpfad „Körper in Bewegung“, Abschnitte 1 und 2", "– Radfahrerin mit Zeit-Weg-Diagramm, Messreihe mit zehn Stoppuhren", None),
              ("Abschnitte 3 und 4", "– Zeitspanne verkleinern bis zum Tachowert, Boot im Fluss mit Kästchen", None),
              ("Abschnitte 5 und 6", "– Auto an der Ampel mit Zeit-Geschwindigkeit-Diagramm, Videoanalyse (optional)", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    v_lsg = w(v1, de(v1, 2), "v", s=mess1[-1][1], t=ts[-1])
    kmh = w(v1 * 3.6, de(v1 * 3.6, 2), "kmh", zwischen=("v",), v=v1)
    vm = 40
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> Siehe Abbildung: Die Punkte liegen auf einer Geraden durch den Ursprung. '
               + f"<b>b)</b> v = s : t = {de(mess1[-1][1], 1)} m : {ts[-1]} s = " + v_lsg + " m/s = " + de(v1, 2) + " · 3,6 km/h = " + kmh + " km/h. "
               + "<b>c)</b> " + l1.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 66mm">' + figur(abb_zeit_weg(mess1, v1, 0.82), "Messpunkte und Ursprungsgerade") + "</div></div>"
               + "<h2>Aufgabe 2</h2><p><b>a)</b> t̄ = (" + " + ".join(de(z, 1) for z in zeiten) + f") s : 5 = {de(summe, 1)} s : 5 = "
               + w(mittel, de(mittel, 2), "mittelwert", werte=zeiten) + " s; größte Abweichung u = "
               + w(u, de(u, 2), "abweichung", werte=zeiten) + " s (bei " + de(max(zeiten, key=lambda z: abs(z - mittel)), 1) + " s), also t = (8,0 ± 0,4) s. "
               + f"<b>b)</b> v = {vm} m : 8,0 s = " + w(vm / mittel, de(vm / mittel, 2), "v", s=vm, t=mittel) + " m/s, zwischen "
               + f"{vm} m : 8,4 s ≈ " + w(vm / 8.4, de(vm / 8.4, 2), "v", s=vm, t=8.4) + f" m/s und {vm} m : 7,6 s ≈ " + w(vm / 7.6, de(vm / 7.6, 2), "v", zwischen=("t",), s=vm, t=7.6) + " m/s. "
               + "<b>c)</b> " + l2.loesung() + ".</p>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> {d3['s1'] + d3['s2']} km in {d3['t1'] + d3['t2']} min = {d3['t1'] + d3['t2']} : 60 h: v = "
               + w(v3, de(v3, 2), "durchschnitt", **d3) + " km/h — nicht der Mittelwert der beiden Geschwindigkeiten. <b>b)</b> " + l3.loesung() + ".</p>"
               + '<h2>Aufgabe 4</h2><div class="neben"><div><p><b>a)</b> Mit der Strömung: ' + f"{de(vb, 0)} m/s + {de(vf, 1)} m/s = "
               + w(vb + vf, de(vb + vf, 1), "summe", werte=[vb, vf]) + " m/s; gegen sie: " + f"{de(vb, 0)} m/s − {de(vf, 1)} m/s = "
               + w(vb - vf, de(vb - vf, 1), "differenz", a=vb, b=vf) + " m/s. <b>b)</b> Der Ergebnispfeil ist gemessen etwa "
               + w(v_quer, de(v_quer, 1), "quer", a=vb, b=vf) + " Kästchen lang: v ≈ " + de(v_quer, 1) + " m/s, schräg flussabwärts. <b>c)</b> " + l4.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 52mm">' + figur(kaestchen(50, 34, 9, NY, "vektoren", [kpfeil(1, 1, 1 + vf, 1, ORANGE, "vf"), kpfeil(1 + vf, 1, 1 + vf, 1 + vb, BLAU, "vb"), kpfeil(1, 1, 1 + vf, 1 + vb, GRUEN, "v")]), "Fluss, Boot, Ergebnis") + "</div></div>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> In ' + f"{t5} s auf {v5} m/s: a = {v5} m/s : {t5} s = "
               + w(v5 / t5, de(v5 / t5, 2), "beschleunigung", dv=v5, dt=t5) + " m/s². <b>b)</b> v = a · t = " + de(v5 / t5, 0) + " m/s² · 3 s = "
               + w(v5 / t5 * 3, de(v5 / t5 * 3, 2), "v_at", a=v5 / t5, t=3) + " m/s. <b>c)</b> Dreieck unter der Geraden: s = ½ · " + f"{v5} m/s · {t5} s = "
               + w(0.5 * v5 * t5, de(0.5 * v5 * t5, 1), "dreieck", v=v5, t=t5) + " m. <b>d)</b> " + l5.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 66mm">' + figur(abb_v_t(v5, t5, True, 0.82), "Der Weg als Dreiecksfläche") + "</div></div>"
               + f"<h2>Aufgabe 6</h2><p><b>a)</b> Von km/h nach m/s wird durch 3,6 geteilt: {f6a} : 3,6 = " + w(f6a / 3.6, de(f6a / 3.6, 2), "ms", kmh=f6a)
               + " m/s. <b>b)</b> Das Auto war nicht die ganze Zeit " + f"{f6b['v']} m/s schnell. Der Weg ist das Dreieck, nicht das Rechteck: s = ½ · {f6b['v']} · {f6b['t']} m = "
               + w(0.5 * f6b["v"] * f6b["t"], de(0.5 * f6b["v"] * f6b["t"], 1), "dreieck", **f6b) + " m. "
               + f"<b>c)</b> Der Durchschnitt ist ganzer Weg durch ganze Zeit: hin {f6c['t1']} min, zurück {f6c['t2']} min, zusammen 150 min = 2,5 h, also v = 120 km : 2,5 h = "
               + w((f6c["s1"] + f6c["s2"]) / ((f6c["t1"] + f6c["t2"]) / 60), "48", "durchschnitt", zwischen=("t1", "t2"), **f6c) + " km/h. Caroline ist länger langsam gefahren als schnell.</p>"
               + "<h2>Aufgabe 7 " + OPTIONAL + "</h2><p><b>a)</b> " + ", ".join(w(x / 10, de(x / 10, 2), "v_bild", ds=x) + " m/s" for x in abst)
               + ". <b>b)</b> Jeder Abstand ist 2 cm länger als der vorige: gleichmäßig beschleunigt. In 0,1 s nimmt v um 0,2 m/s zu: a = 0,2 m/s : 0,1 s = "
               + w(0.2 / 0.1, de(0.2 / 0.1, 1), "beschleunigung", zwischen=("dv",), dv=0.2, dt=0.1) + " m/s².</p>")
    return {"seite": "koerper-in-bewegung", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Blatt 2: Wie Kräfte wirken ════════════════

def abb_hooke(punkte=None, D=None, skala=1.0):
    a = Achsen(11, 4.5, 64, 34, 0, 12, 0, 3)
    t = a.gitter(2, 0.5, "Verlängerung s in cm", "Kraft F in N", xfein=1, yfein=0.25, ystellen=1)
    if punkte:
        for x, y in punkte:
            t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
        t.append(a.zug([(0, 0), (12, 12 * D)], BLAU, 0.45, data_kurve="gerade", data_punkte=json.dumps([[0, 0], [12, 12 * D]])))
    return svg(80, 47, t, skala, data_abb="hooke")


def blatt2():
    g = ortsfaktoren()
    titel = "Wie Kräfte wirken – Trägheit, Kraft, Reibung, Gewichtskraft, Wechselwirkung und Felder"
    begriffe = ["Trägheit", "Masse", "Newton", "Federkonstante", "proportional", "Haftreibung", "Gleitreibung", "Rollreibung",
                "Gewichtskraft", "Ortsfaktor", "resultierende Kraft", "Kräftegleichgewicht", "Wechselwirkungsprinzip", "Magnetfeld", "Gravitationsfeld"]
    l1 = Lueckentext(["Ein Körper bleibt in Ruhe oder bewegt sich gleichförmig geradeaus weiter, solange keine Kraft auf ihn wirkt. Diese Eigenschaft heißt ",
                      (22, "Trägheit"), ". Wie träge ein Körper ist, gibt seine ", (18, "Masse"), " in kg an."], begriffe)
    l2 = Lueckentext(["Die Verlängerung einer Feder ist ", (24, "proportional"), " zur Kraft; der Quotient F : s heißt ", (28, "Federkonstante"), "."], begriffe)
    l3 = Lueckentext(["1 ", (18, "Newton"), " ist die Kraft, die 1 kg mit 1 m/s² beschleunigt."], begriffe)
    l4 = Lueckentext(["Eine ruhende Kiste hält die ", (24, "Haftreibung"), " fest; rutscht sie, bremst die kleinere ", (24, "Gleitreibung"), "; auf Rädern wirkt nur die noch kleinere ", (24, "Rollreibung"), "."], begriffe)
    l5 = Lueckentext(["Die Erde zieht jeden Körper mit seiner ", (26, "Gewichtskraft"), " F = m · g an; g heißt ", (22, "Ortsfaktor"), "."], begriffe)
    l6 = Lueckentext(["Mehrere Kräfte ersetzt man durch die ", (32, "resultierende Kraft"), ". Ist sie null, herrscht ", (32, "Kräftegleichgewicht"), "."], begriffe)
    l7 = Lueckentext(["Nach dem ", (40, "Wechselwirkungsprinzip"), " sind die Kräfte zweier Körper aufeinander gleich groß und entgegengesetzt."], begriffe)
    l8 = Lueckentext(["Ohne Berührung wirken Felder: Um einen Magneten besteht ein ", (20, "Magnetfeld"), ", um jeden Körper mit Masse ein ", (26, "Gravitationsfeld"), "."], begriffe)

    # 2: Messreihe Feder
    D2 = 0.25
    Fs = [0.5, 1.0, 1.5, 2.0]
    mess2 = [(F / D2, F) for F in Fs]
    tab2 = ('<table data-tabelle="feder"><tr><th>F in N</th>' + "".join(f'<td class="mitte">{de(F, 1)}</td>' for F in Fs) + "</tr>"
            '<tr><th>s in cm</th>' + "".join(f'<td class="mitte">{de(s_, 0)}</td>' for s_, _ in mess2) + "</tr>"
            '<tr><th>F : s in N/cm</th>' + '<td class="leer"></td>' * len(Fs) + "</tr></table>")
    # 3: F = m · a
    a3 = dict(F=12, m=4)
    b3 = dict(m=1200, a=2.5)
    # 4: Reibung
    r4 = dict(m=5, haft=20, gleit=12)
    # 5: Gewichtskraft
    m5 = 60
    # 6: Kräfte zusammensetzen
    k6 = (300, 200)
    # 7: Wechselwirkung
    w7 = dict(m1=80, m2=40, F=160, dt=0.5)
    # 8: Felder
    w8 = dict(m1=0.4, a1=0.9, m2=0.3)
    g8 = dict(m=80, gh=8.69)
    # 9: Finde den Fehler
    f8 = dict(L0=10, L=14, F=2)
    m8 = 50

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6, l7, l8])
          + aufgabe(1, "Im bremsenden Bus", "sec-traegheit",
                    "<p>Ein Bus bremst kräftig. Ein Ball, der auf dem glatten Boden liegt, rollt nach vorn.</p>"
                    + teil("a", l1.blatt())
                    + teil("b", "Erkläre, warum der Ball nach vorn rollt, obwohl keine Kraft ihn nach vorn zieht. Was hat das mit dem Sicherheitsgurt zu tun?") + linien(3))
          + aufgabe(2, "Eine Feder wird gedehnt", "sec-kraft-messen",
                    '<div class="neben"><div>' + "<p>An einer Schraubenfeder werden Kräfte gemessen und ihre Verlängerung abgelesen.</p>" + tab2
                    + teil("a", "Berechne die Quotienten F : s und trage sie ein.")
                    + teil("b", "Zeichne die Messpunkte in Abb. 1 ein und verbinde sie.")
                    + teil("c", "Wie weit dehnt sich die Feder mit 3 N?") + linien(1)
                    + teil("d", l2.blatt()) + '</div><div style="flex: 0 0 80mm">'
                    + figur(abb_hooke(), "Abb. 1: Kraft und Verlängerung") + "</div></div>")
          + aufgabe(3, "Kraft und Beschleunigung", "sec-kraft-bewegung",
                    teil("a", f"Ein Wagen ({a3['m']} kg) wird ohne Reibung mit {a3['F']} N gezogen. Wie groß ist seine Beschleunigung?") + linien(2)
                    + teil("b", f"Welche Kraft braucht ein Auto ({b3['m']} kg), um mit {de(b3['a'], 1)} m/s² zu beschleunigen?") + linien(2)
                    + teil("c", l3.blatt()))
          + aufgabe(4, "Reibung an einer Kiste", "sec-reibung",
                    f"<p>Eine Kiste ({r4['m']} kg) haftet bis zu einer Zugkraft von {r4['haft']} N; rutscht sie, bremst die Gleitreibung mit {r4['gleit']} N.</p>"
                    + teil("a", "Petra zieht mit 15 N. Was geschieht? Wie groß ist die Reibungskraft?") + linien(2)
                    + teil("b", "Petra zieht mit 25 N. Berechne die resultierende Kraft und die Beschleunigung.") + linien(2)
                    + teil("c", l4.blatt()))
          + '<div class="merke"><p><b>Merke:</b> Kraft F in Newton (N), dargestellt als Pfeil. Hookesches Gesetz F = D · s. Grundgleichung F = m · a, also 1 N = 1 kg · m/s². '
            'Gewichtskraft F<sub>G</sub> = m · g (Erde: 9,81 N/kg). Reibung: Haftreibung &gt; Gleitreibung &gt; Rollreibung. '
            'Wechselwirkung: Die Kräfte zweier Körper aufeinander sind gleich groß und entgegengesetzt — sie greifen an verschiedenen Körpern an, auch wenn ein Feld sie überträgt.</p></div>')

    tab5 = ('<table data-tabelle="ortsfaktor"><tr><th>Ort</th>' + "".join(f'<td class="mitte">{o}</td>' for o in g) + "</tr>"
            '<tr><th>g in N/kg</th>' + "".join(f'<td class="mitte">{de(x, 2)}</td>' for x in g.values()) + "</tr>"
            '<tr><th>F<sub>G</sub> von 60 kg in N</th>' + '<td class="leer"></td>' * len(g) + "</tr>"
            '<tr><th>Masse in kg</th>' + '<td class="leer"></td>' * len(g) + "</tr></table>")
    s2 = (aufgabe(5, "Gewichtskraft und Masse", "sec-gewichtskraft",
                  f"<p>Ein Astronaut hat mit Ausrüstung die Masse {m5} kg.</p>" + tab5
                  + teil("a", "Ergänze die Tabelle.") + teil("b", l5.blatt()))
          + aufgabe(6, "Kräfte zusammensetzen", "sec-kraefte-addieren",
                    '<div class="neben"><div>'
                    + teil("a", f"Zwei Kräfte von {k6[0]} N und {k6[1]} N greifen am selben Punkt an. Wie groß ist die resultierende Kraft bei gleicher, wie groß bei entgegengesetzter Richtung?") + linien(1)
                    + teil("b", "Eine Kraft von 300 N zieht nach rechts, eine von 400 N nach oben. Zeichne das Kräfteparallelogramm in Abb. 2 (1 Kästchen ≙ 100 N) und miss die resultierende Kraft.") + linien(1)
                    + teil("c", l6.blatt()) + '</div><div style="flex: 0 0 52mm">'
                    + figur(kaestchen(50, 34, 9, NY, "parallelogramm"), "Abb. 2: Kästchenfeld") + "</div></div>")
          + aufgabe(7, "Abstoßen auf Skateboards", "sec-wechselwirkung",
                    f"<p>Michael ({w7['m1']} kg) und Petra ({w7['m2']} kg) stehen auf Skateboards und stoßen sich {de(w7['dt'], 1)} s lang mit {w7['F']} N voneinander ab.</p>"
                    + teil("a", "Mit welcher Kraft drückt Petra auf Michael?") + linien(1)
                    + teil("b", "Berechne für beide die Beschleunigung und die Geschwindigkeit nach dem Abstoßen.") + linien(3)
                    + teil("c", l7.blatt()))
          + aufgabe(8, "Kräfte ohne Berührung", "sec-felder",
                    teil("a", f"Zwei Wagen tragen Magnete, die sich anziehen. Nach dem Loslassen wird Wagen 1 ({de(w8['m1'], 1)} kg) anfangs mit {de(w8['a1'], 1)} m/s² beschleunigt. Welche Kraft wirkt auf Wagen 2 ({de(w8['m2'], 1)} kg), und wie groß ist seine Beschleunigung?") + linien(2)
                    + teil("b", f"In 400 km Höhe ist das Gravitationsfeld der Erde noch {de(g8['gh'], 2)} N/kg stark. Welche Gewichtskraft hat dort ein Astronaut ({g8['m']} kg)? Vergleiche mit dem Erdboden.") + linien(1)
                    + teil("c", l8.blatt()))
          + aufgabe(9, "Finde den Fehler", "sec-kraft-messen sec-gewichtskraft sec-wechselwirkung sec-felder",
                    teil("a", f"Eine {f8['L0']} cm lange Feder ist mit {f8['F']} N {f8['L']} cm lang. Caroline rechnet D = {f8['F']} N : {f8['L']} cm ≈ {de(f8['F'] / f8['L'], 2)} N/cm.") + linien(1)
                    + teil("b", f"Thomas sagt: „Ich wiege {m8} kg, also ist meine Gewichtskraft {m8} kg.“") + linien(1)
                    + teil("c", "Johannes meint: „Beim Zusammenstoß übt der schwere Lkw die größere Kraft auf das kleine Auto aus.“") + linien(1)
                    + teil("d", "Simone sagt: „In der Raumstation schwebt alles, also reicht die Schwerkraft der Erde nicht bis dorthin.“") + linien(2))
          + nachschlagen([
              ("Lernpfad „Wie Kräfte wirken“, Abschnitte 1 bis 3", "– Ball im Bus aus zwei Sichten, Federkraftmesser, Wagen auf der Fahrbahn", None),
              ("Abschnitte 4 und 5", "– Reibungskraft über der Zugkraft, Balkenwaage und Federkraftmesser auf vier Himmelskörpern", None),
              ("Abschnitte 6 bis 8", "– Kräfteparallelogramm, zwei Skater stoßen sich ab, Stahlscheibe am Magneten", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    q = [w(F / s_, de(F / s_, 2), "federkonstante", F=F, s=s_) for s_, F in mess2]
    a_a = a3["F"] / a3["m"]
    F_b = b3["m"] * b3["a"]
    Fres = 25 - r4["gleit"]
    F8 = w8["m1"] * w8["a1"]
    a1_, a2_ = w7["F"] / w7["m1"], w7["F"] / w7["m2"]
    v1_, v2_ = a1_ * w7["dt"], a2_ * w7["dt"]
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + "<h2>Aufgabe 1</h2><p><b>a)</b> " + l1.loesung() + ". <b>b)</b> Wegen seiner Trägheit bewegt sich der Ball mit der alten Geschwindigkeit weiter; gebremst wird der Bus unter ihm. "
               + "Ebenso Fahrgäste: Erst der Gurt übt die Kraft aus, die sie mit dem Auto abbremst.</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> Alle Quotienten sind gleich: ' + " · ".join(q) + " N/cm. <b>b)</b> Siehe Abbildung. "
               + "<b>c)</b> s = F : D = 3 N : " + de(D2, 2) + " N/cm = " + w(3 / D2, de(3 / D2, 1), "verlaengerung", zwischen=("D",), F=3, D=D2) + " cm. <b>d)</b> " + l2.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 66mm">' + figur(abb_hooke([(s_, F) for s_, F in mess2], D2, 0.82), "Messpunkte und Ursprungsgerade") + "</div></div>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> a = F : m = {a3['F']} N : {a3['m']} kg = " + w(a_a, de(a_a, 2), "a_kraft", **a3) + " m/s². "
               + f"<b>b)</b> F = m · a = {b3['m']} kg · {de(b3['a'], 1)} m/s² = " + w(F_b, de(F_b, 0), "kraft", **b3) + " N. <b>c)</b> " + l3.loesung() + ".</p>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> 15 N ist weniger als die größte Haftreibung (20 N): Die Kiste bleibt liegen, die Haftreibung ist so groß wie die Zugkraft, also "
               + w(15, "15", "haftreibung", F=15, haft=r4["haft"]) + " N. <b>b)</b> 25 N &gt; 20 N: Die Kiste rutscht. F<sub>res</sub> = 25 N − " + f"{r4['gleit']} N = "
               + w(Fres, de(Fres, 0), "differenz", a=25, b=r4["gleit"]) + " N, a = " + f"{de(Fres, 0)} N : {r4['m']} kg = " + w(Fres / r4["m"], de(Fres / r4["m"], 2), "a_kraft", zwischen=("F",), F=Fres, m=r4["m"]) + " m/s². "
               + "<b>c)</b> " + l4.loesung() + ".</p>"
               + "<h2>Aufgabe 5</h2><table><tr><th>Ort</th>" + "".join(f"<td>{o}</td>" for o in g) + "</tr><tr><th>F<sub>G</sub> von 60 kg</th>"
               + "".join(f"<td>{w(m5 * x, de(m5 * x, 2), 'gewicht', m=m5, g=x)} N</td>" for x in g.values()) + "</tr><tr><th>Masse</th>"
               + "".join(f"<td>{m5} kg</td>" for _ in g) + "</tr></table><p><b>b)</b> " + l5.loesung() + ". Die Masse ist überall gleich.</p>"
               + '<h2>Aufgabe 6</h2><div class="neben"><div><p><b>a)</b> Gleiche Richtung: ' + f"{k6[0]} N + {k6[1]} N = " + w(sum(k6), de(sum(k6), 0), "summe", werte=list(k6))
               + f" N; entgegengesetzt: {k6[0]} N − {k6[1]} N = " + w(k6[0] - k6[1], de(k6[0] - k6[1], 0), "differenz", a=k6[0], b=k6[1]) + " N. "
               + "<b>b)</b> Die Diagonale ist gemessen " + w(5, "5", "quer", a=3, b=4) + " Kästchen lang: F<sub>res</sub> = 500 N. <b>c)</b> " + l6.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 52mm">' + figur(kaestchen(50, 34, 9, NY, "parallelogramm", [kpfeil(1, 1, 4, 1, ROT, "f1"), kpfeil(1, 1, 1, 5, ORANGE, "f2"), kpfeil(1, 1, 4, 5, GRUEN, "fres")]), "Kräfteparallelogramm") + "</div></div>"
               + f"<h2>Aufgabe 7</h2><p><b>a)</b> Ebenfalls mit {w7['F']} N, in die Gegenrichtung (Wechselwirkungsprinzip). "
               + f"<b>b)</b> Michael: a = {w7['F']} N : {w7['m1']} kg = " + w(a1_, de(a1_, 2), "a_kraft", F=w7["F"], m=w7["m1"]) + " m/s², v = a · 0,5 s = " + w(v1_, de(v1_, 2), "v_at", a=a1_, t=w7["dt"])
               + f" m/s. Petra: a = {w7['F']} N : {w7['m2']} kg = " + w(a2_, de(a2_, 2), "a_kraft", F=w7["F"], m=w7["m2"]) + " m/s², v = " + w(v2_, de(v2_, 2), "v_at", a=a2_, t=w7["dt"])
               + " m/s — die Leichtere wird stärker beschleunigt. <b>c)</b> " + l7.loesung() + ".</p>"
               + f"<h2>Aufgabe 8</h2><p><b>a)</b> Kraft auf Wagen 1: F = m · a = {de(w8['m1'], 1)} kg · {de(w8['a1'], 1)} m/s² = " + w(F8, de(F8, 2), "kraft", m=w8["m1"], a=w8["a1"])
               + f" N. Auf Wagen 2 wirkt dieselbe Kraft in Gegenrichtung: a = {de(F8, 2)} N : {de(w8['m2'], 1)} kg = " + w(F8 / w8["m2"], de(F8 / w8["m2"], 1), "gegenwagen", **w8) + " m/s². "
               + f"<b>b)</b> F<sub>G</sub> = {g8['m']} kg · {de(g8['gh'], 2)} N/kg = " + w(g8["m"] * g8["gh"], de(g8["m"] * g8["gh"], 1), "gewicht_hoehe", **g8)
               + f" N, am Boden {g8['m']} kg · {de(g['Erde'], 2)} N/kg = " + w(g8["m"] * g["Erde"], de(g8["m"] * g["Erde"], 1), "gewicht", m=g8["m"], g=g["Erde"])
               + " N: Das Feld ist oben nur wenig schwächer. <b>c)</b> " + l8.loesung() + ".</p>"
               + f"<h2>Aufgabe 9</h2><p><b>a)</b> Proportional zur Kraft ist die Verlängerung, nicht die Länge: s = {f8['L']} cm − {f8['L0']} cm = {f8['L'] - f8['L0']} cm, D = {f8['F']} N : {f8['L'] - f8['L0']} cm = "
               + w(f8["F"] / (f8["L"] - f8["L0"]), de(f8["F"] / (f8["L"] - f8["L0"]), 2), "federkonstante", zwischen=("s",), F=f8["F"], s=f8["L"] - f8["L0"]) + " N/cm. "
               + f"<b>b)</b> {m8} kg ist die Masse. Die Gewichtskraft ist F<sub>G</sub> = {m8} kg · {de(g['Erde'], 2)} N/kg = " + w(m8 * g["Erde"], de(m8 * g["Erde"], 2), "gewicht", zwischen=("g",), m=m8, g=g["Erde"]) + " N. "
               + "<b>c)</b> Nach dem Wechselwirkungsprinzip sind beide Kräfte gleich groß. Das Auto wird stärker abgebremst, weil es die kleinere Masse hat (a = F : m). "
               + "<b>d)</b> Das Gravitationsfeld ist in 400 km Höhe noch 8,69 N/kg stark (Aufgabe 8). Ohne diese Kraft flöge die Station nach dem Trägheitsgesetz geradeaus davon.</p>")
    return {"seite": "kraefte", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Blatt 3: Werkzeuge erleichtern die Arbeit ════════════════

def abb_kraft_weg(rechtecke=None, skala=1.0):
    a = Achsen(13, 4.5, 62, 34, 0, 5, 0, 800)
    t = a.gitter(1, 200, "Weg s in m", "Kraft F in N", xfein=0.5, yfein=100)
    for (l, F, farbe) in rechtecke or []:
        t.append(f'<rect x="{TA.f(a.X(0))}" y="{TA.f(a.Y(F))}" width="{TA.f(a.X(l) - a.X(0))}" height="{TA.f(a.Y(0) - a.Y(F))}" fill="{farbe}" fill-opacity="0.18" stroke="{farbe}" stroke-width="0.3" data-rechteck="{json.dumps([l, F])}"/>')
    return svg(80, 47, t, skala, data_abb="kraft-weg")


def abb_hebel(loesung=False):
    """Eine Wippe mit Drehpunkt, Last links und Kraft rechts; die Namen stehen im Lösungsbild."""
    t = [linie(6, 14, 106, 14, SCHWARZ, 1.0), f'<polygon points="46,14 42,22 50,22" fill="#e6e9ed" stroke="{GRAU}" stroke-width="0.25"/>',
         kasten(16, 15, 8, 6, ORANGE, "#fdebd3", 0.3, 0.3), pfeil(20, 21, 20, 27, ORANGE, 0.35, 1.3), pfeil(96, 4, 96, 13.5, ROT, 0.35, 1.3),
         linie(20, 9, 46, 9, GRAU, 0.2, "1 0.8"), linie(46, 9, 96, 9, GRAU, 0.2, "1 0.8")]
    if loesung:
        t += [text(33, 8, "Lastarm", 2.3, ORANGE, fett=True), text(71, 8, "Kraftarm", 2.3, ROT, fett=True), text(46, 26, "Drehpunkt", 2.3, GRAU, fett=True)]
    else:
        t += [text(33, 8, "①", 2.6), text(71, 8, "②", 2.6), text(46, 26, "③", 2.6)]
    return svg(112, 29, t, data_abb="hebel")


def abb_flaschenzug():
    """Ein Flaschenzug mit vier tragenden Seilstücken, gezeichnet wie auf der Seite."""
    t = [kasten(6, 2, 34, 2.5, GRAU, "#e6e9ed", 0.25, 0)]
    xs = [12 + 5 * i for i in range(5)]
    oben, unten = 8, 26
    t.append(linie(xs[0], 4.5, xs[0], oben, SCHWARZ, 0.3))
    for i in range(4):
        t.append(linie(xs[i], oben, xs[i], unten, SCHWARZ, 0.3, data_rolle="tragend"))
    for i, cy in enumerate([unten, oben, unten]):
        t.append(kreis(xs[i] + 2.5, cy, 2.2, "#dbe5ff" if cy == unten else "#e6e9ed", BLAU if cy == unten else GRAU, 0.25))
    t.append(kreis(xs[3] + 2.5, oben, 2.2, "#e6e9ed", GRAU, 0.25))
    t.append(linie(xs[3] + 2.5, oben - 2.5, 46, oben - 2.5, SCHWARZ, 0.3))
    t.append(pfeil(46, oben - 2.5, 53, oben - 2.5, ROT, 0.35, 1.3))
    t.append(text(54.5, oben - 1.6, "F", 2.6, ROT, "start", fett=True))
    t.append(linie(xs[0], unten, xs[3], unten, SCHWARZ, 0.5))
    t.append(linie(19.5, unten + 2.2, 19.5, unten + 5, GRAU, 0.25))
    t.append(kasten(14.5, unten + 5, 10, 6, ORANGE, "#fdebd3", 0.3, 0.3))
    t.append(text(30, unten + 9, 'Last F<tspan font-size="1.8" dy="0.6">G</tspan><tspan dy="-0.6"> = 1000 N</tspan>', 2.3, SCHWARZ, "start"))
    return svg(58, 38, t, data_abb="flaschenzug")


def blatt3():
    g = ortsfaktoren()
    titel = "Werkzeuge erleichtern die Arbeit – schiefe Ebene, Arbeit, Hebel, Flaschenzug, Kraft und Energie"
    begriffe = ["Kraftwandler", "goldene Regel der Mechanik", "Arbeit", "Joule", "Hubarbeit", "Drehpunkt", "Kraftarm", "Lastarm",
                "feste Rolle", "lose Rolle", "Flaschenzug", "tragende Seilstücke",
                "Bewegungsenergie", "innere Energie", "Energieerhaltung"]
    l2 = Lueckentext(["Ein Werkzeug, das eine Kraft verkleinert oder umlenkt, heißt ", (26, "Kraftwandler"), ". Nach der ", (44, "goldene Regel der Mechanik"),
                      " muss man an Weg zusetzen, was man an Kraft spart. Das Produkt aus Kraft und Weg heißt ", (18, "Arbeit"), " und wird in ",
                      (16, "Joule"), " gemessen; beim Heben heißt es ", (20, "Hubarbeit"), "."], begriffe)
    l4 = Lueckentext(["Eine ", (22, "feste Rolle"), " lenkt das Seil nur um; an einer ", (22, "lose Rolle"), " tragen zwei Seilstücke die Last. Ein ",
                      (22, "Flaschenzug"), " verbindet mehrere Rollen: Die Kraft ist F<sub>G</sub> geteilt durch die Zahl der ", (34, "tragende Seilstücke"), "."], begriffe)
    l5 = Lueckentext(["Beim Rutschen macht die Reibung aus der ", (32, "Bewegungsenergie"), " der Kiste ", (28, "innere Energie"), ": Kiste und Boden werden etwas wärmer. Keine Energie geht verloren; das heißt ",
                      (32, "Energieerhaltung"), "."], begriffe)
    # 1: schiefe Ebene
    FG1, h1 = 800, 1
    ls = [1, 2, 4, 5]
    tab1 = ('<table data-tabelle="rampe"><tr><th>Rampe l in m</th>' + "".join(f'<td class="mitte">{l}</td>' for l in ls) + "</tr>"
            '<tr><th>Kraft F in N</th>' + '<td class="leer"></td>' * len(ls) + "</tr>"
            '<tr><th>F · l in N · m</th>' + '<td class="leer"></td>' * len(ls) + "</tr></table>")
    # 2: Arbeit
    m2, h2 = 40, 3
    # 3: Hebel
    h3a = dict(F2=450, a2=2, F1=300)
    h3b = dict(F2=1500, a2=0.1, a1=1.5)
    # 4: Flaschenzug
    FG4, n4, hub4 = 1000, 4, 2
    # 5: Kraft und Energie
    e5 = dict(F=50, FR=20, s=2)
    # 6: Finde den Fehler
    f5 = dict(FG=600, h=1, l=4)
    # 7: Anhalteweg (optional)
    v6, a6 = 72, 8

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l2, l4, l5])
          + aufgabe(1, "Ein Fass auf die Ladefläche", "sec-schiefe-ebene",
                    f"<p>Michael bringt ein Fass mit der Gewichtskraft {FG1} N auf eine {h1} m hohe Ladefläche — über verschieden lange Rampen, ohne Reibung.</p>"
                    + tab1 + teil("a", "Berechne die nötige Kraft F = F<sub>G</sub> · h : l und das Produkt F · l. Was fällt auf?") + linien(2))
          + aufgabe(2, "Kraft mal Weg: die Arbeit", "sec-arbeit",
                    '<div class="neben"><div>'
                    + teil("a", "Zeichne für die Rampen mit 2 m und 4 m aus Aufgabe 1 die Rechtecke Kraft · Weg in Abb. 1. Vergleiche ihre Flächen.") + linien(2)
                    + teil("b", f"Petra trägt einen Karton ({m2} kg) {h2} m die Treppe hinauf. Berechne die Hubarbeit (g = {de(g['Erde'], 2)} N/kg).") + linien(2)
                    + teil("c", l2.blatt()) + '</div><div style="flex: 0 0 80mm">'
                    + figur(abb_kraft_weg(), "Abb. 1: Kraft-Weg-Diagramm") + "</div></div>")
          + aufgabe(3, "Hebel", "sec-hebel",
                    figur(abb_hebel(), "Abb. 2: Ein Hebel", True)
                    + teil("a", "Benenne ①, ② und ③ in Abb. 2.") + linien(1)
                    + teil("b", f"Auf einer Wippe sitzt Thomas ({h3a['F2']} N) {h3a['a2']} m vom Drehpunkt. Wie weit vom Drehpunkt muss Simone ({h3a['F1']} N) sitzen?") + linien(2)
                    + teil("c", f"Mit einer Brechstange wird eine Last von {h3b['F2']} N gehoben: Lastarm {de(h3b['a2'], 1)} m, Kraftarm {de(h3b['a1'], 1)} m. Welche Kraft ist nötig?") + linien(2))
          + '<div class="merke"><p><b>Merke:</b> Schiefe Ebene: F · l = F<sub>G</sub> · h. Arbeit W = F · s in Joule (1 J = 1 N · m), Hubarbeit W = F<sub>G</sub> · h. '
          'Hebelgesetz: F₁ · a₁ = F₂ · a₂. Flaschenzug mit n tragenden Seilstücken: F = F<sub>G</sub> : n, Seilweg s = n · h. '
          'Goldene Regel: Was man an Kraft spart, muss man an Weg zusetzen — die Arbeit bleibt gleich. '
          'Eine Kraft F überträgt auf dem Weg s die Energie ΔE = F · s; Reibung macht daraus innere Energie.</p></div>')
    s2 = (aufgabe(4, "Ein Flaschenzug", "sec-flaschenzug",
                    f"<p>Die Last hat die Gewichtskraft {FG4} N.</p>"
                    + '<div class="neben"><div style="flex: 0 0 60mm">' + figur(abb_flaschenzug(), "Abb. 3: Flaschenzug") + "</div><div>"
                    + teil("a", f"Wie viele Seilstücke tragen die Last? Mit welcher Kraft muss man ziehen, und wie viel Seil muss man ziehen, damit die Last {hub4} m steigt?") + linien(3)
                    + teil("b", l4.blatt()) + "</div></div>")
          + aufgabe(5, "Eine Kiste ziehen und loslassen", "sec-energie",
                    f"<p>Thomas zieht eine Kiste aus der Ruhe {e5['s']} m weit mit {e5['F']} N und lässt los. Die Gleitreibung beträgt die ganze Zeit {e5['FR']} N.</p>"
                    + teil("a", "Wie viel Energie überträgt Thomas, wie viel davon wird bis zum Loslassen zu innerer Energie, wie viel zu Bewegungsenergie?") + linien(2)
                    + teil("b", "Wie weit rutscht die Kiste nach dem Loslassen noch?") + linien(1)
                    + teil("c", l5.blatt()))
          + aufgabe(6, "Finde den Fehler", "sec-schiefe-ebene sec-arbeit sec-hebel sec-flaschenzug sec-energie",
                    teil("a", f"Caroline rechnet für eine {f5['l']} m lange Rampe auf {f5['h']} m Höhe (F<sub>G</sub> = {f5['FG']} N): F = {f5['FG']} · {f5['l']} N = {f5['FG'] * f5['l']} N.") + linien(2)
                    + teil("b", "Johannes sagt: „Mit einem Flaschenzug spart man Arbeit.“") + linien(2)
                    + teil("c", "Michael zählt am Flaschenzug aus Abb. 3 auch das Seilstück zur Hand mit und rechnet F = 1000 N : 5 = 200 N.") + linien(2)
                    + teil("d", "Simone misst an einer 2 m langen Brechstange den Kraftarm als ganze Länge der Stange, 2 m — obwohl der Drehpunkt 10 cm vom Ende liegt, an dem die Last angreift.") + linien(2)
                    + teil("e", "Petra sagt über die Kiste aus Aufgabe 5: „Nach dem Loslassen steckt noch Kraft in ihr. Erst wenn die Kraft verbraucht ist, bleibt sie liegen.“") + linien(2))
          + aufgabe(7, "Der Anhalteweg", "sec-autofahren",
                    f"<p>Ein Auto fährt {v6} km/h. Die Reaktionszeit ist 1 s, danach bremst es mit {a6} m/s².</p>"
                    + teil("a", "Berechne Reaktionsweg, Bremszeit, Bremsweg und Anhalteweg.") + linien(4), optional=True)
          + nachschlagen([
              ("Lernpfad „Werkzeuge erleichtern die Arbeit“, Abschnitte 1 und 2", "– Rampe mit Kraft-Weg-Rechteck, goldene Regel mit n = 1 bis 6", None),
              ("Abschnitte 3 und 4", "– Hebel zum Drehen, Flaschenzug mit 1 bis 6 Seilstücken", None),
              ("Abschnitt 5", "– Kiste ziehen und loslassen, mit Energiebalken", None),
              ("Abschnitt 6", "– Reaktionsweg und Bremsweg im Zeit-Geschwindigkeit-Diagramm (optional)", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    zeilen_F = "".join(f"<td>{w(FG1 * h1 / l, de(FG1 * h1 / l, 0), 'rampe', FG=FG1, h=h1, l=l)} N</td>" for l in ls)
    zeilen_P = "".join(f"<td>{w(FG1 * h1, de(FG1 * h1, 0), 'produkt', a=FG1 * h1 / l, b=l)}</td>" for l in ls)
    W2 = m2 * g["Erde"] * h2
    a3 = h3a["F2"] * h3a["a2"] / h3a["F1"]
    F3 = h3b["F2"] * h3b["a2"] / h3b["a1"]
    v6ms = v6 / 3.6
    tB, sB = v6ms / a6, 0.5 * v6ms * (v6ms / a6)
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + "<h2>Aufgabe 1</h2><table><tr><th>l in m</th>" + "".join(f"<td>{l}</td>" for l in ls) + "</tr><tr><th>F</th>" + zeilen_F + "</tr><tr><th>F · l in N · m</th>" + zeilen_P + "</tr></table>"
               + "<p>F · l ist bei jeder Rampe gleich F<sub>G</sub> · h = 800 N · m: doppelt so lange Rampe, halbe Kraft.</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> Beide Rechtecke (400 N · 2 m und 200 N · 4 m) haben die Fläche 800 N · m = 800 J. '
               + f"<b>b)</b> F<sub>G</sub> = {m2} kg · {de(g['Erde'], 2)} N/kg = " + w(m2 * g["Erde"], de(m2 * g["Erde"], 1), "gewicht", m=m2, g=g["Erde"]) + " N, W = F<sub>G</sub> · h = "
               + w(W2, de(W2, 1), "hubarbeit", m=m2, g=g["Erde"], h=h2) + " J. <b>c)</b> " + l2.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 66mm">' + figur(abb_kraft_weg([(2, 400, TA.BLAU), (4, 200, GRUEN)], 0.82), "Gleiche Flächen: gleiche Arbeit") + "</div></div>"
               + "<h2>Aufgabe 3</h2><p><b>a)</b> ① Lastarm, ② Kraftarm, ③ Drehpunkt. "
               + f"<b>b)</b> {h3a['F2']} N · {h3a['a2']} m = {h3a['F1']} N · a, also a = " + w(a3, de(a3, 2), "arm", **h3a) + " m. "
               + f"<b>c)</b> F₁ = {h3b['F2']} N · {de(h3b['a2'], 1)} m : {de(h3b['a1'], 1)} m = " + w(F3, de(F3, 0), "hebel", **h3b) + " N.</p>"
               + f"<h2>Aufgabe 4</h2><p><b>a)</b> {n4} tragende Seilstücke: F = {FG4} N : {n4} = " + w(FG4 / n4, de(FG4 / n4, 0), "flaschenzug", zwischen=("n",), FG=FG4, n=n4)
               + f" N; Seilweg s = {n4} · {hub4} m = " + w(n4 * hub4, de(n4 * hub4, 0), "seilweg", zwischen=("n",), n=n4, h=hub4) + " m. <b>b)</b> " + l4.loesung() + ".</p>"
               + f"<h2>Aufgabe 5</h2><p><b>a)</b> Übertragen: {e5['F']} N · {e5['s']} m = " + w(e5["F"] * e5["s"], de(e5["F"] * e5["s"], 0), "energie", F=e5["F"], s=e5["s"])
               + f" J; innere Energie: {e5['FR']} N · {e5['s']} m = " + w(e5["FR"] * e5["s"], de(e5["FR"] * e5["s"], 0), "energie", F=e5["FR"], s=e5["s"])
               + " J; Bewegungsenergie: 100 J − 40 J = " + w((e5["F"] - e5["FR"]) * e5["s"], de((e5["F"] - e5["FR"]) * e5["s"], 0), "bewegungsenergie", **e5)
               + f" J. <b>b)</b> Die Reibung wandelt auch diesen Rest um: s = 60 J : {e5['FR']} N = " + w((e5["F"] - e5["FR"]) * e5["s"] / e5["FR"], de((e5["F"] - e5["FR"]) * e5["s"] / e5["FR"], 0), "rutschweg", **e5)
               + " m. Probe: 20 N · 5 m = 100 J. <b>c)</b> " + l5.loesung() + ".</p>"
               + f"<h2>Aufgabe 6</h2><p><b>a)</b> Malgenommen statt geteilt: F = {f5['FG']} N · {f5['h']} m : {f5['l']} m = " + w(f5["FG"] * f5["h"] / f5["l"], de(f5["FG"] * f5["h"] / f5["l"], 0), "rampe", **f5)
               + " N — eine Rampe macht die Kraft kleiner, nicht größer. <b>b)</b> Falsch: Nach der goldenen Regel spart man Kraft, muss aber entsprechend mehr Seil ziehen; die Arbeit bleibt gleich. "
               + "<b>c)</b> Das Zugseil trägt nicht mit. Es sind 4 tragende Seilstücke: F = 1000 N : 4 = " + w(FG4 / n4, de(FG4 / n4, 0), "flaschenzug", FG=FG4, n=n4) + " N. "
               + "<b>d)</b> Der Kraftarm wird vom Drehpunkt aus gemessen: 2 m − 0,1 m = 1,9 m, nicht die ganze Stange. "
               + "<b>e)</b> In der Kiste steckt keine Kraft, sondern Bewegungsenergie. Nach dem Loslassen wirkt in Bewegungsrichtung keine Kraft mehr, nur die Reibung bremst; sie macht aus der Bewegungsenergie innere Energie.</p>"
               + "<h2>Aufgabe 7 " + OPTIONAL + f"</h2><p>v = {v6} : 3,6 m/s = " + w(v6ms, de(v6ms, 0), "ms", kmh=v6) + " m/s. Reaktionsweg: 20 m/s · 1 s = "
               + w(v6ms * 1, de(v6ms, 0), "weg", zwischen=("v",), v=v6ms, t=1) + " m. Bremszeit: 20 m/s : " + f"{a6} m/s² = " + w(tB, de(tB, 1), "bremszeit", zwischen=("v",), v=v6ms, a=a6)
               + " s. Bremsweg: ½ · 20 m/s · 2,5 s = " + w(sB, de(sB, 0), "dreieck", zwischen=("v", "t"), v=v6ms, t=tB) + " m. Anhalteweg: 20 m + 25 m = " + w(v6ms + sB, de(v6ms + sB, 0), "summe", werte=[v6ms, sB]) + " m.</p>")
    return {"seite": "kraftwandler", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-dp{k}.html", b["seiten"], False), (f"arbeitsblatt-dp{k}-loesung.html", [b["loesung"]], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "dp-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2, blatt3]

if __name__ == "__main__":
    main()
