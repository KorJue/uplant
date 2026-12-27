#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Spannung und Induktion“ (Physik, Klasse 9, drei Seiten).

Derselbe Bauplan wie bei „Atombau und ionisierende Strahlung“ (as-arbeitsblaetter.py): ein Arbeitsblatt über zwei Seiten
DIN A4 hoch — Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem Abschnitt der Seite mit Abbildungen, Tabellen
und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern aus den Achtung-Kästen und
Hinweise zum Nachschlagen im Lernpfad — und ein Lösungsblatt über eine Seite.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben
der Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-si-arbeitsblaetter.js auf eigenem Weg
nachgerechnet; die Figuren entstehen aus denselben Zahlen. Die Kurven der Induktions- und der Wechselspannung heißen
nirgends Sinus (Klasse 10), Widerstand und Ohmsches Gesetz kommen nicht vor (Themenfeld Stromkreis).

    python3 si-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-si<k>[-loesung].html und si-blaetter.txt
    node blatt.js si                               misst jede Seite und schreibt die PDFs
"""
import html
import importlib.util
import json
import math
import pathlib
import sys

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-9/spannung-und-induktion"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)
de, w, dokument, begriffe_kasten, aufgabe, bruch, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.bruch, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE
VIOLETT = "#6d28d9"
f = TA.f
G = 9.81


def gleich(a, b, was, eps=1e-9):
    assert abs(a - b) < eps, f"{was}: {a} statt {b}"


def r(x, st):
    return round(x + 0.0, st)


# ════════════════ Blatt 1: Elektrostatik ════════════════

def abb_ladung():
    """Ballon und Pullover nach dem Reiben: so viele Minus auf dem Ballon wie Plus auf dem Pullover."""
    t = [kasten(3, 4, 22, 26, GRAU, "#eef1f4", 0.25, 3)]
    t.append(f'<ellipse cx="46" cy="17" rx="10" ry="13" fill="#fdebd3" stroke="{ORANGE}" stroke-width="0.3"/>')
    for i in range(6):
        t.append(text(8 + (i % 3) * 6, 13 + (i // 3) * 9, "+", 4.2, ROT, fett=True))
        t.append(text(41 + (i % 3) * 5, 14 + (i // 3) * 8, "−", 4.2, BLAU, fett=True))
    t.append(text(14, 35, "Pullover", 2.4, GRAU))
    t.append(text(46, 35, "Ballon", 2.4, GRAU))
    return svg(60, 38, t, 1.0, data_abb="ladung")


def abb_energie(geraden, skala=1.0):
    """W über Q für Spannungsquellen: Ursprungsgeraden mit der Steigung U."""
    a = Achsen(12, 4.5, 62, 34, 0, 5, 0, 60)
    t = a.gitter(1, 10, "Ladung Q in C", "Energie W in J", xfein=0.5, yfein=5)
    for U, farbe in geraden:
        qe = min(5, 60 / U)
        t.append(a.zug([(0, 0), (qe, U * qe)], farbe, 0.45, data_kurve=f"gerade-{de(U, 1)}"))
        t.append(text(a.X(qe) - 1, a.Y(U * qe) - 1.2, f"{de(U, 1)} V", 2.2, farbe, "end", fett=True))
    return svg(80, 47, t, skala, data_abb="energie")


def abb_kreis(loesung=False, skala=1.0):
    """Ein Stromkreis: Spannungsquelle unten (Pluspol links), Lämpchen oben. Auf dem Lösungsblatt die beiden Richtungen."""
    L, R, O, U = 10, 50, 6, 30
    t = [linie(L, U, L, O, GRAU, 0.35), linie(L, O, R, O, GRAU, 0.35), linie(R, O, R, U, GRAU, 0.35), linie(R, U, L, U, GRAU, 0.35)]
    t.append(kasten(24, U - 3, 12, 6, GRAU, "#e6e9ed", 0.3, 0.6))
    t.append(text(27, U + 1, "+", 2.8, ROT, fett=True))
    t.append(text(33, U + 1, "−", 2.8, BLAU, fett=True))
    t.append(kreis(30, O, 2.6, "#fdebd3", ORANGE, 0.3))
    t.append(text(30, U + 6, "Pluspol links", 2.1, GRAU))
    if loesung:
        # Technisch: vom Pluspol weg, links hinauf, rechts hinunter; Elektronen dagegen.
        t.append(f'<g data-von="plus" data-nach="minus">' + pfeil(L - 3, 24, L - 3, 12, ROT, 0.35, 1.3) + "</g>")
        t.append(f'<g data-von="minus" data-nach="plus">' + pfeil(L + 3, 12, L + 3, 24, BLAU, 0.35, 1.3) + "</g>")
    return svg(60, 38, t, skala, data_abb="kreis")


def blatt1():
    titel = "Elektrostatik – Ladung, Spannung und Strom"
    begriffe = ["Elektronen", "Protonen", "Ladungstrennung", "Coulomb", "Elementarladung", "anziehen", "abstoßen",
                "Spannungsquelle", "Spannung", "Volt", "Stromstärke", "Ampere", "technische Stromrichtung"]
    l1 = Lueckentext(["Beim Reiben wandern nur ", (20, "Elektronen"), "; die ", (18, "Protonen"), " sitzen fest im Kern. Das heißt ",
                      (24, "Ladungstrennung"), ". Ladung misst man in ", (18, "Coulomb"), "; ein Elektron trägt die ", (24, "Elementarladung"),
                      ". Ungleichnamige Ladungen ", (16, "anziehen"), " sich, gleichnamige ", (16, "abstoßen"), " sich."], begriffe)
    l2 = Lueckentext(["Eine ", (24, "Spannungsquelle"), " trennt Ladungen. Die Energie je Coulomb heißt ", (18, "Spannung"), ", ihre Einheit ist das ",
                      (12, "Volt"), "."], begriffe)
    l3 = Lueckentext(["Die Ladung je Sekunde ist die ", (20, "Stromstärke"), " in ", (14, "Ampere"), ". Vom Plus- zum Minuspol zeigt die ",
                      (34, "technische Stromrichtung"), "."], begriffe)
    # 1: Ladung
    k1 = 4                                  # 4 · 10¹⁰ Elektronen
    # 2: Spannung
    tab2 = [("Batterie", 1.5, 2), ("Flachbatterie", 4.5, 4), ("Autobatterie", 12, 5)]
    W2c, Q2c = 27, 3
    # 3: Strom
    I3, t3, U3 = 0.4, 5, 4.5
    tab2h = ('<table data-tabelle="spannung"><tr><th>Spannungsquelle</th><th>Spannung U in V</th><th>Ladung Q in C</th><th>Energie W in J</th></tr>'
             + "".join(f'<tr><td>{n}</td><td class="mitte">{de(u, 1)}</td><td class="mitte">{q}</td><td class="leer"></td></tr>' for n, u, q in tab2) + "</table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3])
          + aufgabe(1, "Die elektrische Ladung", "sec-ladung",
                    '<div class="neben"><div>'
                    + teil("a", l1.blatt()) + linien(1)
                    + teil("b", f"Caroline reibt einen Ballon am Pullover. Der Ballon bekommt {k1} · 10<sup>10</sup> Elektronen dazu. Wie groß ist seine Ladung in nC? (e = 1,6 · 10<sup>−19</sup> C, 1 nC = 10<sup>−9</sup> C)") + linien(3)
                    + teil("c", "Zeichne in Abb. 1 die Kräfte auf Ballon und Pullover als Pfeile ein. Wie viel Ladung haben beide zusammen?") + linien(2)
                    + '</div><div style="flex: 0 0 60mm">' + figur(abb_ladung(), "Abb. 1: Nach dem Reiben") + "</div></div>")
          + aufgabe(2, "Ladungstrennung führt zu Spannung", "sec-spannung",
                    tab2h + '<div class="neben"><div>'
                    + teil("a", "Ergänze die Energie W = Q · U in der Tabelle. Zeichne in Abb. 2 die Gerade für die Autobatterie ein.")
                    + teil("b", l2.blatt() + " Was entspricht in der Wasseranalogie der Spannung?") + linien(2)
                    + teil("c", f"Eine Batterie gibt {Q2c} C insgesamt {W2c} J Energie mit. Welche Spannung hat sie?") + linien(4)
                    + '</div><div style="flex: 0 0 80mm">' + figur(abb_energie([(1.5, GRUEN)]), "Abb. 2: Energie über der Ladung") + "</div></div>")
          + '<div class="merke"><p><b>Merke:</b> Ladung Q = N · e mit e = 1,6 · 10<sup>−19</sup> C; die Summe der Ladungen bleibt gleich. '
          'Spannung U = W : Q, 1 V = 1 J/C. Stromstärke I = Q : t, 1 A = 1 C/s. Energie W = U · I · t. Der Strom wird nicht verbraucht — umgewandelt wird die Energie.</p></div>')
    s2 = (aufgabe(3, "Ladung und Strom", "sec-strom",
                  '<div class="neben"><div>'
                  + f"<p>Eine Taschenlampe an {de(U3, 1)} V ist {t3} min lang eingeschaltet; es fließt ein Strom von {de(I3, 1)} A.</p>"
                  + teil("a", "Wie viel Ladung fließt in dieser Zeit durch das Lämpchen?") + linien(3)
                  + teil("b", "Wie viel Energie gibt die Batterie in dieser Zeit ab?") + linien(3)
                  + teil("c", l3.blatt() + " Zeichne in Abb. 3 links die technische Stromrichtung (rot) und die Richtung der Elektronen (blau) ein.") + linien(2)
                  + '</div><div style="flex: 0 0 60mm">' + figur(abb_kreis(), "Abb. 3: Ein Stromkreis") + "</div></div>")
          + aufgabe(4, "Finde den Fehler", "sec-ladung sec-spannung sec-strom",
                    teil("a", "Michael sagt: „Beim Reiben sind Protonen vom Pullover auf den Ballon gewandert.“") + linien(3)
                    + teil("b", "Petra meint: „Eine 12-V-Batterie enthält 12 J Energie.“") + linien(3)
                    + teil("c", "Johannes sagt: „Im Lämpchen wird der Strom verbraucht; zur Batterie fließt weniger zurück.“") + linien(3)
                    + teil("d", "Simone rechnet: „In 2 min bei 0,5 A fließen 0,5 · 2 = 1 C.“") + linien(3)
                    + teil("e", "Thomas schreibt: „Im Draht fließen die Elektronen vom Pluspol zum Minuspol.“") + linien(3))
          + nachschlagen([
              ("Lernpfad „Elektrostatik“, Abschnitte 1 und 2", "– Ballon und Pullover mit Kraftpfeilen; Energie je Coulomb mit der Wasseranalogie", None),
              ("Abschnitt 3", "– Stromkreis mit beiden Richtungen, Ladung über der Zeit", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    q1 = 1.6 * k1
    zeilen2 = "".join(f"<tr><td>{n}</td><td>{de(u, 1)}</td><td>{q}</td><td>{w(u * q, de(u * q, 1), 'energie_qu', Q=q, U=u)}</td></tr>" for n, u, q in tab2)
    Q3, W3 = I3 * t3 * 60, U3 * I3 * t3 * 60
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> {l1.loesung()}. <b>b)</b> Q = N · e = {k1} · 10<sup>10</sup> · 1,6 · 10<sup>−19</sup> C = "
               + w(q1, de(q1, 1), "ladung_nc", k=k1) + " · 10<sup>−9</sup> C, also −" + de(q1, 1) + " nC (negativ). "
               + "<b>c)</b> Ballon und Pullover ziehen sich an: zwei gleich lange Pfeile, aufeinander zu. Zusammen haben sie die Ladung 0 — wie vor dem Reiben.</p>"
               + "<h2>Aufgabe 2</h2><div class=\"neben\"><div><table><tr><th>Quelle</th><th>U in V</th><th>Q in C</th><th>W in J</th></tr>" + zeilen2 + "</table>"
               + f"<p><b>b)</b> {l2.loesung()}. Der Spannung entspricht der Höhenunterschied, den die Pumpe überwindet. "
               + f"<b>c)</b> U = W : Q = {W2c} J : {Q2c} C = " + w(W2c / Q2c, de(W2c / Q2c, 1), "spannung", W=W2c, Q=Q2c) + " V.</p></div>"
               + '<div style="flex: 0 0 62mm">' + figur(abb_energie([(1.5, GRUEN), (12, ORANGE)], 0.74), "Die Steigung ist die Spannung") + "</div></div>"
               + f"<h2>Aufgabe 3</h2><div class=\"neben\"><div><p><b>a)</b> t = {t3} min = {t3 * 60} s; Q = I · t = {de(I3, 1)} A · {t3 * 60} s = "
               + w(Q3, de(Q3, 0), "ladung", I=I3, tmin=t3) + " C. <b>b)</b> W = U · I · t = " + f"{de(U3, 1)} V · {de(I3, 1)} A · {t3 * 60} s = "
               + w(W3, de(W3, 0), "energie_uit", U=U3, I=I3, tmin=t3) + f" J. <b>c)</b> {l3.loesung()}: rot vom Pluspol weg, links hinauf; die Elektronen (blau) laufen vom Minuspol aus entgegen.</p></div>"
               + '<div style="flex: 0 0 52mm">' + figur(abb_kreis(True, 0.85), "rot: technisch, blau: Elektronen") + "</div></div>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> Nur Elektronen wandern; die Protonen sitzen fest in den Kernen. Der Ballon hat Elektronen dazubekommen. "
               + "<b>b)</b> 12 V heißt 12 J für jedes Coulomb, das durch den Kreis fließt — wie viel Energie die Batterie insgesamt hat, sagt die Spannung nicht. "
               + "<b>c)</b> Der Strom wird nicht verbraucht: Durch jeden Querschnitt fließt gleich viel Ladung; umgewandelt wird die Energie. "
               + "<b>d)</b> Die Zeit gehört in Sekunden: Q = 0,5 A · 120 s = " + w(60, "60", "ladung", I=0.5, tmin=2) + " C. "
               + "<b>e)</b> Die Elektronen fließen vom Minus- zum Pluspol; vom Plus- zum Minuspol zeigt nur die technische Stromrichtung.</p>")
    return {"seite": "elektrostatik", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Blatt 2: Induktion und Elektromagnetismus ════════════════

def abb_spule(loesung=False, skala=1.0):
    """Eine Spule von der Seite; auf den vorderen Windungen zeigt der Strom nach unten. Auf dem Lösungsblatt die Pole."""
    L, R, a, h = 16, 44, 16, 9
    t = []
    for i in range(6):
        x = L + (i + 0.5) * (R - L) / 6
        t.append(linie(x + 1.2, a + h, x + 3.5, a - h, ORANGE, 0.25, "0.8 0.8"))
        t.append(linie(x - 1.2, a - h, x + 1.2, a + h, ORANGE, 0.35))
    # Stromrichtung auf zwei vorderen Bögen: nach unten im Bild (data-wert = +1).
    for i in (0, 5):
        x = L + (i + 0.5) * (R - L) / 6
        t.append(pfeil(x - 0.6, a - 3, x + 0.6, a + 3, ROT, 0.3, 1.2, data_rolle=f"strom-{i}", data_wert="1"))
    t.append(linie((L + R) / 2, a + h + 1, (L + R) / 2, a + h + 2, GRAU, 0.2, data_rolle="mitte", data_wert="0"))
    t.append(text(L - 5, a + 1, "……", 2.6, GRAU) if not loesung else text(L - 5, a + 1, "S", 3.4, BLAU, fett=True))
    t.append(text(R + 5, a + 1, "……", 2.6, GRAU) if not loesung else text(R + 5, a + 1, "N", 3.4, ROT, fett=True))
    if loesung:
        t.append(linie(R + 5, a + 3, R + 5, a + 4, ROT, 0.2, data_rolle="nordpol", data_wert="1"))
        t.append(pfeil(26, a, 34, a, VIOLETT, 0.3, 1.2))
    t.append(text(30, 33, "Strom auf den vorderen Windungen: rot", 2.0, GRAU))
    return svg(60, 36, t, skala, data_abb="spule")


def u_ind(N, v, t_):
    u = (v * t_ - 0.3) / 0.05
    return 0.002 * N * v * -u * math.exp((1 - u * u) / 2)


def abb_induktion(skala=1.0):
    a = Achsen(13, 4.5, 64, 34, 0, 1.2, -0.8, 0.8)
    t = a.gitter(0.2, 0.4, "Zeit t in s", "Spannung U in V", xfein=0.1, yfein=0.1, xstellen=1, ystellen=1)
    pts = [(i / 480 * 1.2, u_ind(400, 0.5, i / 480 * 1.2)) for i in range(481)]
    gleich(max(p[1] for p in pts), 0.4, "Höchstwert 400 Windungen, 0,5 m/s", 1e-9)
    t.append(a.zug(pts, BLAU, 0.45, data_kurve="induktion"))
    return svg(82, 47, t, skala, data_abb="induktion")


def abb_wechsel(skala=1.0):
    a = Achsen(13, 4.5, 64, 34, 0, 100, -120, 120)
    t = a.gitter(20, 40, "Zeit t in ms", "Spannung U in V", xfein=10, yfein=20)
    fq, um = 25, 100
    gleich(0.04 * 100 * fq, um, "Scheitelwert 0,04 V · 100 · 25")
    pts = [(i / 4, um * math.sin(2 * math.pi * fq * i / 4000)) for i in range(401)]
    t.append(a.zug(pts, BLAU, 0.45, data_kurve="wechsel"))
    return svg(82, 47, t, skala, data_abb="wechsel")


def blatt2():
    titel = "Induktion und Elektromagnetismus – Elektromagnet, Induktion, Transformator, Generator"
    begriffe = ["Magnetfeld", "Feldlinien", "Windungen", "Eisenkern", "Elektromagnet", "Induktion", "Induktionsspannung", "Primärspule",
                "Sekundärspule", "Wechselspannung", "Generator", "Elektromotor", "Frequenz", "Periodendauer"]
    l1 = Lueckentext(["Um jeden Strom liegt ein ", (20, "Magnetfeld"), "; man zeichnet es mit ", (18, "Feldlinien"), ". Eine Spule mit vielen ",
                      (18, "Windungen"), " und einem ", (16, "Eisenkern"), " ist ein starker ", (22, "Elektromagnet"), "."], begriffe)
    l2 = Lueckentext(["Ändert sich das Feld in einer Spule, entsteht durch ", (16, "Induktion"), " eine ", (26, "Induktionsspannung"), "."], begriffe)
    l3 = Lueckentext(["An der ", (20, "Primärspule"), " liegt eine ", (24, "Wechselspannung"), "; die ", (22, "Sekundärspule"), " liefert die neue Spannung."], begriffe)
    l4 = Lueckentext(["Ein ", (18, "Generator"), " wandelt Bewegungsenergie in elektrische Energie, ein ", (18, "Elektromotor"), " umgekehrt. Die Zahl der Umdrehungen je Sekunde ist die ",
                      (16, "Frequenz"), ", die Dauer einer Umdrehung die ", (20, "Periodendauer"), "."], begriffe)
    spulen = [("A", 200, 1.5), ("B", 400, 0.5), ("C", 100, 3)]
    tab1 = ('<table data-tabelle="spulen"><tr><th>Spule</th><th>Windungen N</th><th>Stromstärke I in A</th><th>N · I in A</th></tr>'
            + "".join(f'<tr><td>{n}</td><td class="mitte">{nn}</td><td class="mitte">{de(i, 1)}</td><td class="leer"></td></tr>' for n, nn, i in spulen) + "</table>")
    trafo = [(1000, 50, 230, 2), (500, 2000, 12, 0.5), (2300, 50, 230, 2)]
    tab3 = ('<table data-tabelle="trafo"><tr><th>N<sub>1</sub></th><th>N<sub>2</sub></th><th>U<sub>1</sub> in V</th><th>U<sub>2</sub> in V</th><th>I<sub>2</sub> in A</th><th>I<sub>1</sub> in A</th></tr>'
            + "".join(f'<tr><td class="mitte">{a}</td><td class="mitte">{b}</td><td class="mitte">{u}</td><td class="leer"></td><td class="mitte">{de(i, 1)}</td><td class="leer"></td></tr>' for a, b, u, i in trafo) + "</table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4])
          + aufgabe(1, "Magnetfelder durch elektrischen Strom", "sec-magnetfeld",
                    '<div class="neben"><div>'
                    + teil("a", "Trage in Abb. 1 an den Enden der Spule Nordpol (N) und Südpol (S) ein. Wie ändert sich das Bild, wenn man den Strom umpolt?") + linien(2)
                    + tab1 + teil("b", "Ergänze N · I. Welche Spulen sind gleich stark (gleich lang, ohne Eisenkern)?") + linien(2)
                    + '</div><div style="flex: 0 0 60mm">' + figur(abb_spule(), "Abb. 1: Spule von der Seite") + "</div></div>"
                    + teil("c", l1.blatt()))
          + aufgabe(2, "Die elektromagnetische Induktion", "sec-induktion",
                    '<div class="neben"><div>'
                    + "<p>Abb. 2 zeigt die Spannung an einer Spule mit 400 Windungen, durch die ein Magnet mit 0,5 m/s läuft.</p>"
                    + teil("a", "Lies den Höchstwert ab und wie lange es vom Höchstwert bis zum Tiefstwert dauert.") + linien(2)
                    + teil("b", "Welchen Höchstwert zeigt das Messgerät mit 800 Windungen, wenn der Magnet mit 1 m/s läuft? Wie lange dauert es dann vom Höchst- bis zum Tiefstwert?") + linien(4)
                    + teil("c", l2.blatt() + " Was zeigt das Messgerät, wenn der Magnet ruhig in der Spule liegt?") + linien(2)
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_induktion(), "Abb. 2: Spannung beim Durchlaufen") + "</div></div>")
          + '<div class="merke"><p><b>Merke:</b> Stärke des Feldes ~ N · I. Induktion: Nur ein Feld, das sich ändert, induziert eine Spannung; U<sub>max</sub> ~ N · v. '
          'Transformator: U<sub>2</sub> : U<sub>1</sub> = N<sub>2</sub> : N<sub>1</sub>, I<sub>2</sub> : I<sub>1</sub> = N<sub>1</sub> : N<sub>2</sub>, U<sub>1</sub> · I<sub>1</sub> = U<sub>2</sub> · I<sub>2</sub>. '
          'Wechselspannung: T = 1 : f, f in Hertz (1 Hz = 1 je Sekunde).</p></div>')
    s2 = (aufgabe(3, "Der Transformator", "sec-transformator",
                  tab3 + teil("a", "Ergänze U<sub>2</sub> und I<sub>1</sub> (Transformator ohne Verluste).") + linien(2)
                  + teil("b", "Warum arbeitet ein Transformator nicht an einer Batterie?") + linien(2)
                  + teil("c", l3.blatt()) + linien(1))
          + aufgabe(4, "Elektromotor und Generator", "sec-generator",
                    '<div class="neben"><div>'
                    + "<p>Abb. 3 zeigt die Wechselspannung eines Generators mit 100 Windungen.</p>"
                    + teil("a", "Lies Periodendauer T und Scheitelwert ab. Berechne die Frequenz f.") + linien(2)
                    + teil("b", "Das Netz hat 50 Hz. Wie lange dauert eine Periode (in ms)? Wie oft wechselt die Spannung in einer Sekunde die Richtung?") + linien(2)
                    + teil("c", l4.blatt())
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_wechsel(), "Abb. 3: Wechselspannung") + "</div></div>")
          + aufgabe(5, "Finde den Fehler", "sec-magnetfeld sec-induktion sec-transformator sec-generator",
                    teil("a", "Thomas sagt: „Ein starker Magnet, der ruhig in der Spule liegt, erzeugt eine große Spannung.“") + linien(2)
                    + teil("b", "Caroline rechnet: „Ein Transformator mit 100 Windungen primär und 1000 sekundär macht aus 230 V genau 23 V.“") + linien(2)
                    + teil("c", "Michael meint: „Wenn der Transformator die Spannung erhöht, gibt er mehr Energie ab, als er bekommt.“") + linien(2)
                    + teil("d", "Petra sagt: „Bei 50 Hz dauert eine Periode 50 s.“") + linien(2))
          + nachschlagen([
              ("Lernpfad „Induktion und Elektromagnetismus“, Abschnitte 1 und 2", "– Spule mit Feldlinien und Kompass; Magnet mit zwei Geschwindigkeiten durch die Spule", None),
              ("Abschnitte 3 und 4", "– Transformator mit Windungen und Energiebilanz; drehende Spule und Wechselspannung", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    zeilen1 = "".join(f"<tr><td>{n}</td><td>{nn}</td><td>{de(i, 1)}</td><td>{w(nn * i, de(nn * i, 0), 'produkt', a=nn, b=i)}</td></tr>" for n, nn, i in spulen)
    zeilen3 = "".join(f"<tr><td>{a}</td><td>{b}</td><td>{u}</td><td>{w(u * b / a, de(u * b / a, 1), 'trafo_u', U1=u, N1=a, N2=b)}</td><td>{de(i, 1)}</td><td>{w(i * b / a, de(i * b / a, 3), 'trafo_i', I2=i, N1=a, N2=b)}</td></tr>" for a, b, u, i in trafo)
    gleich(trafo[0][2] * (trafo[0][3] * trafo[0][1] / trafo[0][0]), (trafo[0][2] * trafo[0][1] / trafo[0][0]) * trafo[0][3], "Energie am Transformator")
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> Strom auf den vorderen Windungen nach unten: Nordpol rechts, Südpol links (Abb.). Umpolen tauscht die Pole.</p>'
               + "<table><tr><th>Spule</th><th>N</th><th>I in A</th><th>N · I in A</th></tr>" + zeilen1 + "</table>"
               + f"<p><b>b)</b> A und C sind gleich stark (300 A), B ist schwächer. <b>c)</b> {l1.loesung()}.</p></div>"
               + '<div style="flex: 0 0 52mm">' + figur(abb_spule(True, 0.85), "Innen zeigt das Feld zum Nordpol") + "</div></div>"
               + "<h2>Aufgabe 2</h2><p><b>a)</b> Höchstwert 0,4 V; vom Höchst- zum Tiefstwert 0,2 s. <b>b)</b> Doppelte Windungszahl und doppelte Geschwindigkeit: 0,4 V · 2 · 2 = "
               + w(1.6, "1,6", "induktion", zwischen=("U",), U=0.4, N1=400, N2=800, v1=0.5, v2=1) + " V; doppelt so schnell heißt halb so lang: "
               + w(0.1, "0,1", "dauer", zwischen=("s",), s=0.2, v1=0.5, v2=1) + f" s. <b>c)</b> {l2.loesung()}. Ein ruhender Magnet ändert das Feld nicht: Das Messgerät zeigt 0 V.</p>"
               + "<h2>Aufgabe 3</h2><table><tr><th>N<sub>1</sub></th><th>N<sub>2</sub></th><th>U<sub>1</sub> in V</th><th>U<sub>2</sub> in V</th><th>I<sub>2</sub> in A</th><th>I<sub>1</sub> in A</th></tr>" + zeilen3 + "</table>"
               + "<p><b>b)</b> Der Strom einer Batterie ändert seine Richtung nicht; sein Magnetfeld ändert sich nicht, also wird in der Sekundärspule nichts induziert. "
               + f"<b>c)</b> {l3.loesung()}.</p>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> T = 40 ms, Scheitelwert 100 V; f = 1 : T = 1 : 0,04 s = " + w(25, "25", "frequenz", zwischen=("T",), T=40) + " Hz. "
               + "<b>b)</b> T = 1 : 50 Hz = 0,02 s = " + w(20, "20", "periode", f=50) + " ms; " + w(100, "100", "wechsel", f=50) + " Richtungswechsel je Sekunde. "
               + f"<b>c)</b> {l4.loesung()}.</p>"
               + "<h2>Aufgabe 5</h2><p><b>a)</b> Nur ein Feld, das sich ändert, induziert eine Spannung; der ruhende Magnet erzeugt keine. "
               + "<b>b)</b> Das Verhältnis ist vertauscht: U<sub>2</sub> = 230 V · 1000 : 100 = " + w(2300, "2300", "trafo_u", U1=230, N1=100, N2=1000) + " V. "
               + "<b>c)</b> Was an Spannung gewonnen wird, geht an Stromstärke verloren: U<sub>1</sub> · I<sub>1</sub> = U<sub>2</sub> · I<sub>2</sub>. "
               + "<b>d)</b> T = 1 : f = 1 : 50 Hz = " + w(0.02, "0,02", "periode_s", f=50) + " s.</p>")
    return {"seite": "induktion", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Blatt 3: Bereitstellung und Nutzung von Energie ════════════════

STEINKOHLE = (0.45, [("Abgas", 0.09), ("Kühlturm", 0.44), ("Generator", 0.02)])
PV = [2.5, 4.5, 8, 11.5, 13.5, 13.5, 13.5, 12, 9, 6, 3.5, 2.5]
VB = [9.5, 8.5, 8.5, 8, 7.5, 7, 7, 7.5, 8, 8.5, 9.5, 10.5]
CO2 = [(1960, 317), (1970, 326), (1980, 339), (1990, 354), (2000, 370), (2010, 390), (2020, 414)]


def abb_fluss(loesung=False, skala=1.0):
    """Energieflussdiagramm eines Steinkohlekraftwerks für 1000 MJ: 1 mm Bandhöhe = 40 MJ."""
    eta, verl = STEINKOHLE
    gleich(eta + sum(a for _, a in verl), 1, "Anteile Steinkohle")
    k, oben, stufen = 1 / 40, 6, [22, 42, 62]
    t = []
    rest, x = 1000, 2
    formen = ["chemisch", "thermisch", "Bewegung", "elektrisch"]
    farben = ["#d9c9b6", "#f2cf9f", "#c9d6f5", "#a9d6b9"]
    for i in range(4):
        ende = stufen[i] if i < 3 else 78
        t.append(kasten(x, oben, ende - x, rest * k, "none", farben[i], 0, 0, data_rechteck=html.escape(json.dumps({"art": "band", "wert": rest}))))
        if i < 3:
            n, a = verl[i]
            wv = a * 1000
            t.append(kasten(stufen[i], oben + (rest - wv) * k, wv * k, 40 - (rest - wv) * k, "none", "#efb8b3", 0, 0, data_rechteck=html.escape(json.dumps({"art": "abwaerme", "wert": wv}))))
            t.append(text(stufen[i] + wv * k / 2, 44, n, 2.0, ROT))
            rest -= wv
            x = stufen[i]
    gleich(rest, eta * 1000, "nutzbar")
    for i, s_ in enumerate(["Kessel", "Turbine", "Generator"]):
        t.append(text(stufen[i] - 0.8, oben + 30, s_, 2.0, SCHWARZ, "end"))
    t.append(text(12, oben + 12, "1000 MJ", 2.4, SCHWARZ, fett=True))
    t.append(text(70, oben + rest * k / 2 + 0.9, "450 MJ" if loesung else "…… MJ", 2.4, SCHWARZ, fett=True))
    if loesung:
        for i, n in enumerate(formen):
            t.append(text([12, 32, 52, 70][i], 4.2, n, 1.9, GRAU))
    return svg(80, 47, t, skala, data_abb="fluss")


def abb_monate(W, skala=1.0):
    a = Achsen(13, 4.5, 64, 30, 0.5, 12.5, 0, 600)
    t = a.gitter(1, 100, "Monat", "Energie in kWh", xmarken=[], yfein=50)
    for m in range(1, 13):
        e, v = W * PV[m - 1] / 100, 3500 * VB[m - 1] / 100
        for wert, x0, farbe, art in ((e, m - 0.38, GRUEN, "ertrag"), (v, m, ORANGE, "verbrauch")):
            t.append(kasten(a.X(x0), a.Y(wert), a.X(x0 + 0.38) - a.X(x0), a.Y(0) - a.Y(wert), "none", farbe, 0, 0, data_rechteck=html.escape(json.dumps({"art": art, "monat": m, "wert": wert}))))
        t.append(text(a.X(m), a.Y(0) + 3.0, "JFMAMJJASOND"[m - 1], 2.1, GRAU))
    t.append(kasten(56, 1, 2.4, 2.4, "none", GRUEN, 0, 0))
    t.append(text(59, 3.2, "Ertrag", 2.0, GRAU, "start"))
    t.append(kasten(67, 1, 2.4, 2.4, "none", ORANGE, 0, 0))
    t.append(text(70, 3.2, "Verbrauch", 2.0, GRAU, "start"))
    return svg(82, 44, t, skala, data_abb="monate")


def abb_co2(punkte=False, skala=1.0):
    a = Achsen(13, 4.5, 64, 34, 1960, 2020, 300, 420)
    t = a.gitter(10, 20, "Jahr", "CO₂-Anteil in ppm", yfein=10)
    if punkte:
        for j, c in CO2:
            t.append(a.punkt(j, c, BLAU, data_messpunkt=json.dumps([j, c])))
    return svg(82, 47, t, skala, data_abb="co2")


# Aufgabe „Energie im Haushalt“: Gerät, Leistung in W, Zeit am Tag („min“ oder „h“), so gewählt, dass die Kosten bei
# 0,35 € je kWh auf ganze Cent aufgehen.
PREIS = 0.35
HAUSHALT = [("Herdplatte", 2000, 30, "min"), ("Spielkonsole", 200, 3, "h"), ("WLAN-Router", 10, 24, "h"), ("LED-Lampe", 8, 5, "h")]


def tab_haushalt(loesung=False):
    kopf = ("<tr><th>Gerät</th><th>Leistung P</th><th>Zeit am Tag</th><th>Energie am Tag in kWh</th><th>Energie im Jahr in kWh</th><th>Kosten im Jahr in €</th></tr>")
    reihen = []
    for name, P, t, einheit in HAUSHALT:
        stunden = t / 60 if einheit == "min" else t
        tag = P / 1000 * stunden
        geg = {"P": P, ("tmin" if einheit == "min" else "h"): t}
        if loesung:
            zellen = [w(tag, de(tag, 3), "tag_" + einheit, **geg), w(tag * 365, de(tag * 365, 2), "jahr_" + einheit, **geg), w(tag * 365 * PREIS, f"{tag * 365 * PREIS:.2f}".replace(".", ","), "kosten_" + einheit, p=PREIS, **geg)]
        else:
            zellen = ["", "", ""]
        reihen.append(f'<tr><td>{name}</td><td class="mitte">{P} W</td><td class="mitte">{t} {einheit}</td>' + "".join(f'<td class="{"mitte" if loesung else "leer"}">{z}</td>' for z in zellen) + "</tr>")
    return '<table class="haushalt" data-tabelle="haushalt">' + kopf + "".join(reihen) + "</table>"


def abb_haushalt(balken=False, skala=1.0):
    """Balkendiagramm der Energie im Jahr zur Tabelle: auf dem Arbeitsblatt leer, auf dem Lösungsblatt gefüllt."""
    a = Achsen(13, 4.5, 64, 36, 0, 4, 0, 400)
    t = a.gitter(1, 100, "", "Energie im Jahr in kWh", xmarken=[], yfein=20)
    for i, (name, P, dauer, einheit) in enumerate(HAUSHALT):
        jahr = P / 1000 * (dauer / 60 if einheit == "min" else dauer) * 365
        if balken:
            t.append(kasten(a.X(i + 0.25), a.Y(jahr), a.X(i + 0.75) - a.X(i + 0.25), a.Y(0) - a.Y(jahr), "none", GRUEN, 0, 0, data_rechteck=html.escape(json.dumps({"art": "haushalt", "name": name, "wert": r(jahr, 6)}))))
        t.append(text(a.X(i + 0.5), a.Y(0) + 3.2, name, 2.1, GRAU))
    return svg(82, 46, t, skala, data_abb="haushalt")


def blatt3():
    titel = "Bereitstellung und Nutzung von Energie – Kraftwerk, Solaranlage, Speicher, Haushalt, Klima"
    begriffe = ["Energiekette", "Wirkungsgrad", "Abwärme", "Turbine", "Kühlturm", "Leistung", "Kilowattstunde", "regenerative",
                "Plusenergiehaus", "Pumpspeicherkraftwerk", "Speicher", "Energiestroms", "Träger", "Stromkosten", "nachhaltig", "Kohlenstoffdioxid", "Treibhauseffekt", "Energiewende"]
    l1 = Lueckentext(["Im Kraftwerk läuft eine ", (20, "Energiekette"), ": Der Dampf treibt eine ", (16, "Turbine"), ", die den Generator dreht. Der ",
                      (20, "Wirkungsgrad"), " ist der Anteil, der als elektrische Energie herauskommt; der Rest geht als ", (18, "Abwärme"), " vor allem über den ",
                      (16, "Kühlturm"), " in die Umgebung. Wie schnell Energie geliefert wird, sagt die ", (16, "Leistung"), "."], begriffe)
    l2 = Lueckentext(["Sonne, Wind und Wasser sind ", (20, "regenerative"), " Energiequellen. Energie im Haushalt misst man in der Einheit ", (24, "Kilowattstunde"),
                      " (kWh). Ein ", (24, "Plusenergiehaus"), " erzeugt im Jahr mehr Energie, als es braucht."], begriffe)
    l3 = Lueckentext(["Weil Sonne und Wind nicht immer liefern, braucht man ", (16, "Speicher"), ", zum Beispiel ein ", (30, "Pumpspeicherkraftwerk"), "."], begriffe)
    lh = Lueckentext(["Die Leistung eines Geräts ist die Stärke des ", (20, "Energiestroms"), ". Im Gerät wechselt die Energie ihren ", (14, "Träger"), ". Energie mal Preis je kWh ergibt die ",
                      (20, "Stromkosten"), ". Wer nur so viel verbraucht, dass auch spätere Generationen genug haben, handelt ", (18, "nachhaltig"), "."], begriffe)
    l4 = Lueckentext(["Beim Verbrennen entsteht ", (26, "Kohlenstoffdioxid"), "; es verstärkt den ", (24, "Treibhauseffekt"), ". Weniger zu verbrennen ist das Ziel der ",
                      (20, "Energiewende"), "."], begriffe)
    P2, t2 = 2000, 6
    A2, p2 = 25, 16
    V3, h3 = 3600, 200
    tab4 = ('<table data-tabelle="co2"><tr><th>Jahr</th>' + "".join(f'<td class="mitte">{j}</td>' for j, _ in CO2) + "</tr>"
            '<tr><th>CO₂ in ppm</th>' + "".join(f'<td class="mitte">{c}</td>' for _, c in CO2) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, lh, l4])
          + aufgabe(1, "Verbrennungskraftwerke", "sec-kraftwerk",
                    '<div class="neben"><div>'
                    + "<p>Abb. 1 zeigt den Energiefluss eines Steinkohlekraftwerks, das in jeder Sekunde 1000 MJ chemische Energie einsetzt.</p>"
                    + teil("a", "Schreibe über jedes Stück des Bandes die Energieform. Wie viel elektrische Energie kommt in jeder Sekunde heraus, wie viel Abwärme?") + linien(3)
                    + teil("b", "Ein Gaskraftwerk liefert von 1000 MJ eingesetzter Energie 600 MJ elektrische Energie. Berechne den Wirkungsgrad.") + linien(3)
                    + '</div><div style="flex: 0 0 80mm">' + figur(abb_fluss(), "Abb. 1: Energiefluss, 1 mm = 40 MJ") + "</div></div>"
                    + teil("c", l1.blatt()))
          + aufgabe(2, "Regenerative Energiequellen", "sec-regenerativ",
                    '<div class="neben"><div>'
                    + teil("a", f"Ein Wasserkocher mit {P2} W ist {t2} min eingeschaltet. Wie viele kWh setzt er um?") + linien(3)
                    + teil("b", f"Eine Solaranlage hat {A2} m² und den Wirkungsgrad {p2} %; auf jeden m² treffen im Jahr 1000 kWh. Berechne den Jahresertrag und vergleiche mit 3500 kWh Verbrauch.") + linien(4)
                    + teil("c", "In welchen Monaten reicht der Ertrag nicht (Abb. 2)? Was folgt daraus?") + linien(4)
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_monate(1000 * A2 * p2 / 100), f"Abb. 2: Ertrag der Anlage und Verbrauch") + "</div></div>"
                    + teil("d", l2.blatt() + " Warum heißen solche Energiequellen auch „erneuerbar“?") + linien(2)))
    s2 = ('<div class="merke"><p><b>Merke:</b> Wirkungsgrad η = W<sub>nutz</sub> : W<sub>ein</sub>; Energie wird umgewandelt, nicht verbraucht. Leistung P = W : t, 1 W = 1 J/s. '
          '1 kWh = 3.600.000 J. Solarertrag im Jahr: 1000 kWh/m² · A · η. Pumpspeicher: W = m · g · h, zurück etwa 75 %. Haushalt: W = P · t, Kosten = W · Preis je kWh. Mittlerer Anstieg = Zunahme : Zeitraum.</p></div>'
          + aufgabe(3, "Bereitstellung von Energie", "sec-speicher",
                    teil("a", f"Ein kleines Pumpspeicherwerk pumpt {V3} m³ Wasser {h3} m hoch (1 m³ Wasser hat 1000 kg, g = 9,81 N/kg). Wie viel Energie ist gespeichert (in kWh)? Wie viel kommt zurück, wenn 75 % zurückgewonnen werden?") + linien(4)
                    + teil("b", l3.blatt() + " Erzeugt ein Speicher Energie? Begründe.") + linien(2))
          + aufgabe(4, "Energie im Haushalt", "sec-haushalt",
                    teil("a", "Ergänze die Tabelle. Das Jahr hat 365 Tage, 1 kWh kostet 0,35 €.") + tab_haushalt()
                    + '<div class="neben"><div>' + teil("b", "Zeichne für jedes Gerät einen Balken in Abb. 3. Welches Gerät hat die kleinste Leistung, welches braucht am wenigsten Energie im Jahr? Und warum braucht der Router viel mehr als die Lampe?") + linien(5)
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_haushalt(), "Abb. 3: Energie der vier Geräte im Jahr") + "</div></div>"
                    + teil("c", "Eine Glühlampe mit 40 W ist so hell wie eine LED-Lampe mit 5 W. Im Treppenhaus leuchtet die Lampe 8 h am Tag. Wie viele kWh und wie viel € spart die LED-Lampe in einem Jahr?") + linien(3)
                    + teil("d", "Mit der Spielkonsole sollen im Monat höchstens 4,20 € Stromkosten entstehen. Wie viele Stunden darf sie laufen? Mache die Probe.") + linien(3)
                    + teil("e", "Die Elektrizität bringt die Energie ins Gerät. Was trägt sie weiter? Wasserkocher, Föhn und LED-Lampe:") + linien(1)
                    + teil("f", lh.blatt())))
    s3 = (aufgabe(5, "Der Einfluss des Menschen", "sec-klima",
                    tab4 + '<div class="neben"><div>'
                    + teil("a", "Trage die Messwerte vom Mauna Loa in Abb. 4 ein.")
                    + teil("b", "Berechne den mittleren Anstieg je Jahr von 1960 bis 1970 und von 2010 bis 2020. Was fällt auf?") + linien(4)
                    + teil("c", "Aus 12 g Kohlenstoff werden beim Verbrennen 44 g CO₂. Wie viel CO₂ entsteht aus 1 kg Kohlenstoff?") + linien(2)
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_co2(), "Abb. 4: CO₂ in der Luft") + "</div></div>"
                    + teil("d", l4.blatt())
                    + teil("e", "Nenne zwei Geräte bei dir zu Hause, mit denen du Energie sparen kannst. Schätze für eines mit W = P · t, wie viele kWh das in einem Jahr sind.") + linien(5))
          + aufgabe(6, "Finde den Fehler", "sec-kraftwerk sec-regenerativ sec-speicher sec-haushalt sec-klima",
                    teil("a", "Thomas sagt: „Das Kraftwerk verbraucht Energie — danach ist sie weg.“") + linien(3)
                    + teil("b", "Simone rechnet: „Ein Föhn mit 2 kW braucht in 30 min 2 kWh, weil er 2 kWh hat.“") + linien(3)
                    + teil("c", "Johannes meint: „Ein Pumpspeicherwerk erzeugt Energie, wenn das Wasser herunterfließt.“") + linien(3)
                    + teil("d", "Petra behauptet: „Ein Föhn mit 1500 W, der 6 min am Tag läuft, braucht mehr Energie als ein Router mit 10 W, der 24 h läuft — er hat ja die viel größere Leistung.“") + linien(3)
                    + teil("e", "Caroline schreibt: „Von 2010 bis 2020 stieg der Anteil um 24 ppm, also um 24 ppm je Jahr.“") + linien(3))
          + nachschlagen([
              ("Lernpfad „Bereitstellung und Nutzung von Energie“, Abschnitte 1 und 2", "– Energieflussdiagramm der Kraftwerke; Solaranlage Monat für Monat", None),
              ("Abschnitte 3 bis 5", "– Pumpspeicher mit Wassermenge und Höhe; acht Geräte im Haushalt vergleichen; CO₂-Messreihe mit Steigungsdreieck", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    eta = STEINKOHLE[0]
    W2 = 1000 * A2 * p2 / 100
    knapp = [m for m in range(1, 13) if W2 * PV[m - 1] / 100 < 3500 * VB[m - 1] / 100]
    gleich(len(knapp), 5, "Monate mit zu wenig Ertrag")
    Wg = V3 * 1000 * G * h3 / 3.6e6
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> chemische → thermische Energie (Kessel) → Bewegungsenergie (Turbine) → elektrische Energie (Generator). '
               + "Elektrisch: 0,45 · 1000 MJ = " + w(1000 * eta, de(1000 * eta, 0), "nutzbar", zwischen=("eta",), eta=0.45, ein=1000) + " MJ; Abwärme: 1000 MJ − 450 MJ = "
               + w(1000 * (1 - eta), de(1000 * (1 - eta), 0), "abwaerme", zwischen=("eta",), eta=0.45, ein=1000) + " MJ (90 + 440 + 20). "
               + "<b>b)</b> η = 600 MJ : 1000 MJ = " + w(60, "60", "wirkungsgrad", nutz=600, ein=1000) + f" %. <b>c)</b> {l1.loesung()}.</p></div>"
               + '<div style="flex: 0 0 62mm">' + figur(abb_fluss(True, 0.74), "Abwärme vor allem im Kühlturm") + "</div></div>"
               + f"<h2>Aufgabe 2</h2><p><b>a)</b> {P2} W = 2 kW, {t2} min = 0,1 h: W = 2 kW · 0,1 h = " + w(P2 * t2 / 60000, de(P2 * t2 / 60000, 1), "kwh", P=P2, tmin=t2) + " kWh. "
               + f"<b>b)</b> 1000 kWh/m² · {A2} m² · 0,16 = " + w(W2, de(W2, 0), "pv", A=A2, p=p2) + " kWh — mehr als 3500 kWh, ein Plusenergiehaus. "
               + "<b>c)</b> Januar, Februar, Oktober, November, Dezember: Im Winter reicht der Ertrag nicht, im Sommer gibt es zu viel — man braucht Speicher und das Netz. "
               + f"<b>d)</b> {l2.loesung()}; sie erneuern sich von selbst, kein Vorrat wird verbraucht.</p>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> m = {V3} m³ · 1000 kg/m³ = 3.600.000 kg; W = m · g · h = 3.600.000 kg · 9,81 N/kg · {h3} m = 7.063.200.000 J = "
               + w(Wg, de(Wg, 0), "lageenergie", V=V3, h=h3) + " kWh; zurück 0,75 · 1962 kWh = " + w(0.75 * Wg, de(0.75 * Wg, 1), "zurueck", V=V3, h=h3) + " kWh. "
               + f"<b>b)</b> {l3.loesung()}. Nein: Er gibt weniger zurück, als das Pumpen braucht; er verschiebt die Energie nur in der Zeit.</p>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> W = P · t mit P in kW und t in h; im Jahr mal 365; Kosten = W · 0,35 € je kWh:</p>" + tab_haushalt(True)
               + '<div class="neben"><div><p><b>b)</b> Balken rechts. Die kleinste Leistung und die kleinste Energie hat die LED-Lampe (8 W). Der Router hat fast dieselbe Leistung, läuft aber den ganzen Tag: 24 h statt 5 h. '
               + "<b>c)</b> 40 W − 5 W = 35 W = 0,035 kW; 0,035 kW · 8 h · 365 = " + w(102.2, "102,2", "spar_kwh", P1=40, P2=5, h=8) + " kWh; 102,2 · 0,35 € = "
               + w(102.2 * PREIS, "35,77", "spar_euro", P1=40, P2=5, h=8, p=PREIS) + " €. <b>d)</b> 4,20 € : 0,35 €/kWh = " + w(4.2 / PREIS, "12", "kwh_geld", k=4.2, p=PREIS) + " kWh; 12 kWh : 0,2 kW = "
               + w(4.2 / PREIS / 0.2, "60", "stunden", k=4.2, p=PREIS, P=200) + " h. Probe: 0,2 kW · 60 h · 0,35 €/kWh = 4,20 € ✓ "
               + f"<b>e)</b> heißes Wasser; warme Luft; Licht (und etwas warme Luft). <b>f)</b> {lh.loesung()}.</p></div>"
               + '<div style="flex: 0 0 62mm">' + figur(abb_haushalt(True, 0.74), "Herdplatte 365 kWh, LED-Lampe 14,6 kWh") + "</div></div>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>b)</b> 1960 bis 1970: (326 − 317) ppm : 10 a = ' + w(0.9, "0,9", "anstieg", c1=317, c2=326, j1=1960, j2=1970)
               + " ppm je Jahr; 2010 bis 2020: (414 − 390) ppm : 10 a = " + w(2.4, "2,4", "anstieg", c1=390, c2=414, j1=2010, j2=2020) + " ppm je Jahr — der Anstieg ist fast dreimal so schnell geworden. "
               + "<b>c)</b> 1 kg · 44 : 12 ≈ " + w(44 / 12, "3,67", "co2", m=1) + f" kg CO₂. <b>d)</b> {l4.loesung()}. <b>e)</b> eigene Beispiele, zum Beispiel ein Computer mit 150 W, der am Tag 2 h weniger läuft: 0,15 kW · 2 h · 365 = 109,5 kWh im Jahr.</p></div>"
               + '<div style="flex: 0 0 62mm">' + figur(abb_co2(True, 0.74), "Jahresmittel vom Mauna Loa") + "</div></div>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Energie wird nur umgewandelt: Elektrische Energie und Abwärme ergeben zusammen die eingesetzte Energie. "
               + "<b>b)</b> kW ist eine Leistung, kWh eine Energie: 2 kW · 0,5 h = " + w(1, "1", "kwh_kw", P=2, tmin=30) + " kWh. "
               + "<b>c)</b> Er gibt nur die Energie zurück, die beim Hochpumpen hineingesteckt wurde, und davon etwa 75 %. "
               + "<b>d)</b> Es zählt Leistung mal Zeit: Föhn 1,5 kW · 0,1 h = " + w(0.15, "0,15", "tag_min", P=1500, tmin=6) + " kWh, Router 0,01 kW · 24 h = " + w(0.24, "0,24", "tag_h", P=10, h=24) + " kWh — der Router braucht mehr. "
               + "<b>e)</b> Die Zunahme gehört durch den Zeitraum geteilt: 24 ppm : 10 a = " + w(2.4, "2,4", "anstieg_d", d=24, j1=2010, j2=2020) + " ppm je Jahr.</p>")
    return {"seite": "energie", "titel": titel, "seiten": [s1, s2, s3], "loesung": loesung}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-si{k}.html", b["seiten"], False), (f"arbeitsblatt-si{k}-loesung.html", [b["loesung"]], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "si-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2, blatt3]

if __name__ == "__main__":
    main()
