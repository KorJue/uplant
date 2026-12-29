#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Gesetzmäßigkeiten im elektrischen Stromkreis“ (Physik, Klasse 10, zwei Seiten).

Derselbe Bauplan wie bei „Wärmetransporte“ (wt-arbeitsblaetter.py): Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem
Abschnitt der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern aus
den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad. Blatt 1 (sieben Abschnitte) hat drei Seiten, Blatt 2 (vier Abschnitte)
zwei; das Lösungsblatt hat je eine. Die Aufgaben zu den optionalen Abschnitten (Supraleiter und Halbleiter; gemischte Schaltungen) stehen
gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-sk-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen.

    python3 sk-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-sk<k>[-loesung].html und sk-blaetter.txt
    node blatt.js sk                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import pathlib
import sys

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-10/stromkreis"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)
sys.path.insert(0, str(HIER))
from mischen import auswahl     # noqa: E402

de, w, dokument, begriffe_kasten, aufgabe, bruch, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.bruch, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE
f, gleich = TA.f, TA.gleich
NETZ, C_W = 230, 4.19


def spalten(links, rechts):
    """Zwei gleich breite Spalten — „Finde den Fehler“ braucht so nur halb so viele Schreiblinien untereinander."""
    return f'<div class="neben"><div style="flex: 1 1 0">{links}</div><div style="flex: 1 1 0">{rechts}</div></div>'


def draht(*punkte):
    return "".join(linie(*p, *q, SCHWARZ, 0.35) for p, q in zip(punkte, punkte[1:]))


def batterie(x, y, senkrecht=True):
    if senkrecht:
        return kasten(x - 1.4, y - 0.8, 2.8, 1.6, "#ffffff", "#ffffff", 0, 0) + linie(x - 3, y - 0.8, x + 3, y - 0.8, SCHWARZ, 0.35) + linie(x - 1.6, y + 0.8, x + 1.6, y + 0.8, SCHWARZ, 1) + text(x + 4.6, y - 0.6, "+", 2.6) + text(x + 4.6, y + 2.6, "−", 2.6)
    return kasten(x - 0.8, y - 1.4, 1.6, 2.8, "#ffffff", "#ffffff", 0, 0) + linie(x - 0.8, y - 3, x - 0.8, y + 3, SCHWARZ, 0.35) + linie(x + 0.8, y - 1.6, x + 0.8, y + 1.6, SCHWARZ, 1) + text(x - 3, y - 1.4, "+", 2.6) + text(x + 3.2, y - 1.4, "−", 2.6)


def lampe(x, y, r=2.6):
    k = r * 0.7071
    return kreis(x, y, r, "#fff3c4", SCHWARZ, 0.3) + linie(x - k, y - k, x + k, y + k, SCHWARZ, 0.25) + linie(x - k, y + k, x + k, y - k, SCHWARZ, 0.25)


# ════════════════ Blatt 1: Größen des elektrischen Stromkreises ════════════════

I_GES, I_1, I_2 = 0.9, 0.4, 0.3


def messer(x, y, wert):
    return kreis(x, y, 2.8, "#ffffff", SCHWARZ, 0.35) + text(x, y + 1, "A", 2.8, fett=True) + text(x, y - 3.8, wert, 2.6, ORANGE, fett=True)


def abb_knoten(loesung=False, skala=1.0):
    """Drei Lämpchen nebeneinander; Strommesser vor dem Knoten, in jedem Zweig und in der Rückleitung."""
    t = [draht((8, 27), (8, 6), (30, 6), (30, 48)), draht((66, 6), (66, 48)), draht((8, 27), (8, 62), (66, 62), (66, 48)), batterie(8, 31)]
    for k, (y, wert, name) in enumerate(((6, f"{de(I_1)} A", "1"), (27, f"{de(I_2)} A", "2"), (48, f"{de(I_GES - I_1 - I_2)} A" if loesung else "? A", "3"))):
        t += [draht((30, y), (66, y)), messer(41, y, wert), lampe(56, y), text(56, y - 3.8, "L" + name, 2.6)]
    t += [kreis(30, 6, 0.8, SCHWARZ, SCHWARZ), kreis(30, 27, 0.8, SCHWARZ, SCHWARZ), kreis(66, 27, 0.8, SCHWARZ, SCHWARZ), kreis(66, 48, 0.8, SCHWARZ, SCHWARZ)]
    t += [messer(19, 6, f"{de(I_GES)} A"), messer(24, 62, f"{de(I_GES)} A" if loesung else "? A")]
    return svg(74, 67, t, skala, data_abb="knoten")


U_Q, U_1, U_2 = 12, 2, 6
PUNKTE = "ABCDEF"


def abb_hoehe(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 36, 0, 5, 0, 12)
    t = a.gitter(1, 2, "Punkt im Stromkreis", "Energie je Coulomb in V", yfein=1, xmarken=[])
    # Unter der Achse stehen die Punkte aus Abb. 2 statt Zahlen.
    t += [text(a.X(i), a.Y(0) + 3.4, p, 2.8, BLAU, fett=True) for i, p in enumerate(PUNKTE)]
    t += [linie(a.X(i), a.Y(0), a.X(i), a.Y(0) + 0.8, SCHWARZ, 0.2, data_wert_x=i) for i in range(6)]
    if loesung:
        t.append(a.zug([(0, U_Q), (1, U_Q), (2, U_Q - U_1), (3, U_Q - U_1 - U_2), (4, 0), (5, 0)], BLAU, 0.5, data_kurve="hoehe"))
    return svg(76, 49.5, t, skala, data_abb="hoehe")


def abb_kreis(skala=1.0):
    t = [draht((8, 13), (8, 6), (68, 6), (68, 26), (8, 26), (8, 19)), batterie(8, 16)]
    for x, n in ((24, "1"), (41, "2"), (58, "3")):
        t += [lampe(x, 6), text(x, 12.6, "L" + n, 2.6)]
    for x, y, p in ((14, 6, "A"), (17.5, 6, "B"), (32.5, 6, "C"), (49.5, 6, "D"), (68, 14, "E"), (38, 26, "F")):
        t += [kreis(x, y, 0.9, BLAU, BLAU), text(x + (3 if p == "E" else 0), y + (1 if p == "E" else -2.4), p, 2.8, BLAU, fett=True)]
    return svg(76, 29, t, skala, data_abb="kreis")


R_A = 25                                         # Ω
LAMPE = {0: 0, 4: 200, 8: 320, 12: 400}          # V → mA


def lampe_mA(U):
    s = U / 4
    return 200 * s - 40 * s * (s - 1) + 20 / 3 * s * (s - 1) * (s - 2)


def abb_kennlinie(skala=1.0):
    a = Achsen(13, 5, 59, 40, 0, 12, 0, 500)
    t = a.gitter(2, 100, "Spannung U in V", "Stromstärke I in mA", xfein=1, yfein=20)
    for u, i in LAMPE.items():
        gleich(lampe_mA(u), i, f"Lampe bei {u} V")
    for name, fn, farbe, xt, dy in (("A", lambda u: 1000 * u / R_A, BLAU, 10.6, -2.2), ("B", lampe_mA, ORANGE, 2.6, -2.6)):
        t.append(a.zug([(i / 10, fn(i / 10)) for i in range(121)], farbe, 0.5, data_kurve="bauteil-" + name))
        t.append(text(a.X(xt) - 1, a.Y(fn(xt)) + dy, name, 3.0, farbe, fett=True))
    return svg(76, 53.5, t, skala, data_abb="kennlinie")


R_P = 4


def abb_leistung(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 34, 0, 8, 0, 20)
    t = a.gitter(2, 5, "Spannung U in V", "Leistung P in W", xfein=1, yfein=1)
    if loesung:
        t.append(a.zug([(i / 10, (i / 10) ** 2 / R_P) for i in range(81)], GRUEN, 0.45, data_kurve="leistung"))
        t += [a.punkt(u, u * u / R_P, ORANGE, data_messpunkt=json.dumps([u, u * u / R_P])) for u in (0, 2, 4, 6, 8)]
    return svg(76, 47, t, skala, data_abb="leistung")


def abb_temperatur(skala=1.0):
    """Drei Stoffe im Vergleich zu 20 °C: A Metall (+0,4 % je °C), B Halbleiter (gezeichnet: je 25 °C auf die Hälfte), C Supraleiter (Sprung bei −180 °C)."""
    a = Achsen(12, 5, 60, 30, -200, 100, 0, 1.5)
    t = a.gitter(50, 0.5, "Temperatur in °C", "Widerstand im Vergleich zu 20 °C", ystellen=1)
    t.append(a.zug([(c, 1 + 0.004 * (c - 20)) for c in range(-200, 101, 10)], ORANGE, 0.5, data_kurve="stoff-A"))
    t.append(a.zug([(c, 0.5 ** ((c - 20) / 25)) for c in range(6, 101, 2)], BLAU, 0.5, data_kurve="stoff-B"))
    t.append(a.zug([(-200, 0), (-180, 0), (-180, 93 / 293), (100, 373 / 293)], GRUEN, 0.5, data_kurve="stoff-C"))
    t += [text(a.X(-120), a.Y(0.44) + 4.6, "A", 3.0, ORANGE, fett=True), text(a.X(60), a.Y(0.55), "B", 3.0, BLAU, fett=True), text(a.X(-120), a.Y(0.52) - 1.6, "C", 3.0, GRUEN, fett=True)]
    return svg(76, 43, t, skala, data_abb="temperatur")


def blatt1():
    titel = "Größen des elektrischen Stromkreises"
    begriffe = ["Ladung", "Ampere", "Knoten", "Energie", "Volt", "zwei", "Ohm", "Kennlinie", "proportional", "Länge", "Querschnitt", "Antrieb", "Leistung", "Watt", "Schutzleiter", "FI-Schalter"]
    l1 = Lueckentext(["Die Stromstärke sagt, wie viel ", (16, "Ladung"), " je Sekunde fließt. Ihre Einheit heißt ", (16, "Ampere"), ". Eine Verzweigung heißt ", (16, "Knoten"), "."], begriffe)
    l2 = Lueckentext(["Die Spannung sagt, wie viel ", (18, "Energie"), " jedes Coulomb abgibt oder bekommt, gemessen in ", (12, "Volt"), ". Man misst sie immer zwischen ", (12, "zwei"), " Punkten."], begriffe)
    l3 = Lueckentext(["Der Widerstand hat die Einheit ", (12, "Ohm"), ". Trägt man I über U auf, entsteht die ", (22, "Kennlinie"), ". Beim Ohmschen Gesetz ist I ", (24, "proportional"), " zu U."], begriffe)
    l4 = Lueckentext(["R wächst mit der ", (14, "Länge"), " des Drahts und sinkt mit seinem ", (24, "Querschnitt"), ". Der ", (16, "Antrieb"), " ist im Stromkreis die Spannung, bei der Wand der Temperaturunterschied."], begriffe)
    l5 = Lueckentext(["Die Energie je Sekunde heißt ", (18, "Leistung"), " und wird in ", (12, "Watt"), " gemessen."], begriffe)
    l6 = Lueckentext(["Der ", (24, "Schutzleiter"), " verbindet das Gehäuse mit der Erde. Der ", (22, "FI-Schalter"), " vergleicht den Strom hin und zurück."], begriffe)
    tQ = 120
    Rk, lk, Ak, Uk = 0.5, 4, 0.2, 5
    Rw, dTw = 0.02, 18
    Pk, mk, T0, T1 = 1840, 1.5, 20, 100
    Rn, Rt = 1000, 2000
    Pf, zur = 1150, 4960
    t3 = ('<table data-tabelle="kennlinie"><tr><th>U in V</th><td class="mitte">4</td><td class="mitte">8</td><td class="mitte">12</td></tr>'
          + "".join(f'<tr><th>{z}</th>' + '<td class="leer"></td>' * 3 + "</tr>" for z in ("I von A in mA", "R von A in Ω", "I von B in mA", "R von B in Ω")) + "</table>")
    t5 = '<table data-tabelle="leistung"><tr><th>U in V</th>' + "".join(f'<td class="mitte">{u}</td>' for u in (0, 2, 4, 6, 8)) + "</tr><tr><th>P in W</th>" + '<td class="leer"></td>' * 5 + "</tr></table>"
    t4 = ('<table data-tabelle="analogie"><tr><th style="width: 34%"></th><th style="width: 33%">Stromkreis</th><th>Hauswand</th></tr>' + "".join(f'<tr><th>{z}</th><td class="leer"></td><td class="leer"></td></tr>' for z in ("Was treibt an?", "Was fließt?", "Was vergrößert den Widerstand?")) + "</table>")
    Rz, Iz = 0.5, 8
    schutz = ["Schutzisolierung", "Schutzleiter und Sicherung", "FI-Schalter", "Kleinspannung"]     # in der Reihenfolge der Fälle (1) bis (4)

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6])
          + aufgabe(1, "Die elektrische Stromstärke", "sec-stromstaerke",
                    '<div class="neben"><div>' + teil("a", l1.blatt())
                    + teil("b", "Abb. 1: Zwei Strommesser haben noch keinen Wert. Welche Stromstärken zeigen sie? Begründe mit der Knotenregel.") + linien(3)
                    + teil("c", f"Wie viel Ladung fließt in {tQ} s durch die Batterie?") + linien(1)
                    + '</div><div style="flex: 0 0 66mm">' + figur(abb_knoten(skala=0.88), "Abb. 1: drei Lämpchen, fünf Strommesser") + "</div></div>")
          + aufgabe(2, "Die elektrische Spannung", "sec-spannung",
                    '<div class="neben"><div>'
                    + teil("a", l2.blatt())
                    + teil("b", f"Die Batterie in Abb. 2 liefert {U_Q} V. An L1 liegen {U_1} V, an L2 liegen {U_2} V. Welche Spannung liegt an L3?") + linien(1)
                    + teil("c", "Zeichne in Abb. 3 ein, wie viel Energie ein Coulomb an den Punkten A bis F noch abgeben kann. Verbinde die Punkte.")
                    + teil("d", "Welche Spannung misst man zwischen B und D, welche zwischen A und B?") + linien(2)
                    + '</div><div style="flex: 0 0 68mm">' + figur(abb_kreis(0.88), "Abb. 2: drei verschiedene Lämpchen") + figur(abb_hoehe(skala=0.88), "Abb. 3: Energie je Coulomb") + "</div></div>")
          + aufgabe(3, "Widerstand und Ohmsches Gesetz", "sec-widerstand",
                  '<div class="neben"><div>' + teil("a", "Lies in Abb. 4 die Stromstärken ab und berechne die Widerstände.") + t3
                  + teil("b", "Für welches Bauteil gilt das Ohmsche Gesetz? Woran erkennst du das?") + linien(2)
                  + teil("c", "Bei welcher Spannung haben beide denselben Widerstand?") + linien(1)
                  + '</div><div style="flex: 0 0 74mm">' + figur(abb_kennlinie(0.97), "Abb. 4: Kennlinien von A und B") + "</div></div>"
                  + teil("d", l3.blatt())))
    s2 = (aufgabe(4, "Draht und Wand", "sec-leiter",
                    teil("a", f"Ein Heizdraht aus Konstantan (ρ = {de(Rk)} Ω·mm²/m) ist {lk} m lang und hat {de(Ak)} mm² Querschnitt. Wie groß ist sein Widerstand? Welcher Strom fließt bei {Uk} V?") + linien(3)
                    + teil("b", "Wie groß wäre der Widerstand bei doppelter Länge, bei doppeltem Querschnitt und bei doppeltem Durchmesser?") + linien(3)
                    + teil("c", f"Eine Hauswand hat den thermischen Widerstand {de(Rw)} K/W. Innen ist es {dTw} K wärmer als außen. Berechne den Energiestrom so, wie du bei einem Draht die Stromstärke berechnest.") + linien(3)
                    + teil("d", "Dasselbe Muster zweimal. Fülle die Tabelle aus.") + t4
                    + teil("e", l4.blatt()))
          + aufgabe(5, "Leistung und Energie", "sec-leistung",
                    '<div class="neben"><div>'
                    + teil("a", f"Ein Wasserkocher ({NETZ} V, {Pk} W) erhitzt {de(mk)} kg Wasser von {T0} °C auf {T1} °C (c = 4,19 kJ/(kg·K)). Wie groß sind Stromstärke und Widerstand? Wie viel Energie braucht das Wasser, und wie lange dauert es mindestens?") + linien(6)
                    + teil("b", f"Ein Draht hat {R_P} Ω. Fülle die Tabelle aus und zeichne in Abb. 5.") + t5
                    + teil("c", "Was geschieht mit P, wenn sich U verdoppelt? Warum?") + linien(2)
                    + '</div><div style="flex: 0 0 70mm">' + figur(abb_leistung(skala=0.92), "Abb. 5: Leistung am Draht mit 4 Ω") + "</div></div>"
                    + teil("d", f"Die Zuleitung des Wasserkochers hat {de(Rz)} Ω, in ihr fließen {Iz} A. Mit welcher Leistung wird sie erwärmt? Wie viel wäre es bei der halben Stromstärke?") + linien(3)
                    + teil("e", l5.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> I = Q : t. Knoten: I = I<sub>1</sub> + I<sub>2</sub>. Masche: U = U<sub>1</sub> + U<sub>2</sub>. R = U : I. Draht: R = ρ · l : A. P = U · I = R · I², E = P · t. '
             'Ab etwa 10 mA kann man nicht mehr loslassen, ab etwa 50 mA ist ein Stromschlag lebensgefährlich.</p></div>')
    s3 = (aufgabe(6, "Sicher mit Strom umgehen", "sec-sicherheit",
                  teil("a", f"Petra fasst ein defektes Gerät an ({NETZ} V). Berechne die Stromstärke für {Rt} Ω (trockene Haut) und {Rn} Ω (nasse Haut). Wie gefährlich ist das?") + linien(3)
                  + teil("b", f"Durch einen FI-Schalter fließt der Strom für einen Heizlüfter mit {Pf} W an {NETZ} V. Wie viel Milliampere fließen hin? Zurück kommen {zur} mA. Schaltet er ab?") + linien(3)
                  + teil("c", "Was schützt hier? Ordne zu: " + auswahl(schutz) + ". (1) Der Föhn hat ein Gehäuse aus Kunststoff. (2) Im Herd berührt ein loser Draht das Metallgehäuse. (3) Thomas berührt einen blanken Draht, der Strom fließt durch ihn zur Erde. (4) Die Modelleisenbahn fährt mit 16 V.") + linien(3)
                  + teil("d", "Johannes hängt am Strom. Was tust du zuerst, was danach?") + linien(2)
                  + teil("e", l6.blatt()))
          + merke
          + aufgabe(7, "Finde den Fehler", "sec-stromstaerke sec-spannung sec-widerstand sec-leiter sec-leistung sec-sicherheit",
                    spalten(teil("a", "Michael hält den Strommesser direkt an beide Pole der Batterie.") + linien(2)
                            + teil("b", "Simone: „Durch das Lämpchen fließen 6 V.“") + linien(2)
                            + teil("c", "Thomas: „Ich kann R = U : I ausrechnen, also gilt das Ohmsche Gesetz.“") + linien(2),
                            teil("d", "Caroline: „Doppelt so dicker Draht, halber Widerstand.“") + linien(2)
                            + teil("e", f"Petra: „Mein Föhn hat an {NETZ} V 1200 W, an 115 V also 600 W.“") + linien(2)
                            + teil("f", "Johannes: „Wenn jemand am Strom hängt, ziehe ich ihn sofort weg.“") + linien(2)))
          + aufgabe(8, "Supraleiter und Halbleiter", "sec-temperatur",
                    '<div class="neben"><div>' + teil("a", "Abb. 6: Welche Kurve gehört zu Kupfer, welche zu einem Halbleiter, welche zu einem Supraleiter?") + linien(2)
                    + teil("b", "Eine Kupferleitung hat bei 20 °C den Widerstand 5 Ω. Er wächst um 4 % je 10 °C. Wie groß ist er bei 70 °C?") + linien(2)
                    + '</div><div style="flex: 0 0 62mm">' + figur(abb_temperatur(0.82), "Abb. 6: drei Stoffe") + "</div></div>", optional=True)
          + nachschlagen([
              ("Lernpfad „Größen des elektrischen Stromkreises“, Abschnitte 1 bis 4", "– Strommesser und Knoten, Energie je Coulomb als Höhe, Kennlinien, Draht und Wand", None),
              ("Abschnitte 5 bis 7", "– Leistung im Wasser gemessen, Strom durch den Körper mit drei Schutzmaßnahmen; optional Supraleiter und Halbleiter", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    I_3 = round(I_GES - I_1 - I_2, 9)
    U_3 = U_Q - U_1 - U_2
    R_k = Rk * lk / Ak
    E_k = C_W * mk * (T1 - T0)
    hin = 1000 * Pf / NETZ
    zeile = lambda name, werte: f"<tr><th>{name}</th>" + "".join(f"<td>{x}</td>" for x in werte) + "</tr>"     # noqa: E731
    k3 = ("<table><tr><th>U in V</th><th>4</th><th>8</th><th>12</th></tr>"
          + zeile("I von A in mA", [w(1000 * u / R_A, de(1000 * u / R_A, 0), "ablesen", bauteil="A", U=u) for u in (4, 8, 12)]) + zeile("R von A in Ω", [w(R_A, "25", "widerstand_kurve", bauteil="A", U=u) for u in (4, 8, 12)])
          + zeile("I von B in mA", [w(LAMPE[u], de(LAMPE[u], 0), "ablesen", bauteil="B", U=u) for u in (4, 8, 12)]) + zeile("R von B in Ω", [w(1000 * u / LAMPE[u], de(1000 * u / LAMPE[u], 0), "widerstand_kurve", bauteil="B", U=u) for u in (4, 8, 12)]) + "</table>")
    p5 = "; ".join(f"{u} V: " + w(u * u / R_P, de(u * u / R_P, 0), "leistung_draht", U=u, R=R_P) + " W" for u in (0, 2, 4, 6, 8))
    opt = TA.OPTIONAL
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> {l1.loesung()}. <b>b)</b> Zweig 3: 0,9 A − 0,4 A − 0,3 A = " + w(I_3, de(I_3), "knoten", rolle="zweig") + " A. Rückleitung: " + w(I_GES, de(I_GES), "knoten", rolle="zurueck")
               + f" A, denn so viel, wie wegfließt, kommt zurück. <b>c)</b> Q = 0,9 A · {tQ} s = " + w(I_GES * tQ, de(I_GES * tQ, 0), "ladung", t=tQ) + " C.</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div>' + f"<p><b>a)</b> {l2.loesung()}. <b>b)</b> 12 V − 2 V − 6 V = " + w(U_3, de(U_3, 0), "masche", U=U_Q, U1=U_1, U2=U_2) + " V. <b>c)</b> siehe rechts. <b>d)</b> Zwischen B und D: 2 V + 6 V = "
               + w(U_1 + U_2, "8", "zwischen", U1=U_1, U2=U_2) + " V. Zwischen A und B: 0 V, es ist derselbe Draht.</p></div>" + '<div style="flex: 0 0 50mm">' + figur(abb_hoehe(True, 0.65), "Energie je Coulomb an A bis F") + "</div></div>"
               + '<h2>Aufgabe 3</h2><div class="neben"><div style="flex: 0 0 74mm">' + k3 + f"</div><div><p><b>b)</b> Für A: Die Kennlinie ist eine Gerade durch den Ursprung, R ist immer gleich. Bei B wächst R. <b>c)</b> Bei 8 V, dort schneiden sich die Kennlinien. <b>d)</b> {l3.loesung()}.</p></div></div>"
               + f"<h2>Aufgabe 4</h2><p><b>a)</b> R = 0,5 · 4 : 0,2 Ω = " + w(R_k, de(R_k, 0), "draht", rho=Rk, l=lk, A=Ak) + " Ω; I = 5 V : 10 Ω = " + w(Uk / R_k, de(Uk / R_k), "draht_strom", rho=Rk, l=lk, A=Ak, U=Uk) + " A. <b>b)</b> Doppelte Länge: "
               + w(2 * R_k, "20", "draht", ("l",), rho=Rk, l=2 * lk, A=Ak) + " Ω (l = 8 m). Doppelter Querschnitt: " + w(R_k / 2, "5", "draht", ("A",), rho=Rk, l=lk, A=2 * Ak) + " Ω (A = 0,4 mm²). Doppelter Durchmesser, vierfacher Querschnitt: " + w(R_k / 4, "2,5", "draht", ("A",), rho=Rk, l=lk, A=4 * Ak)
               + " Ω (A = 0,8 mm²). <b>c)</b> P = ΔT : R = 18 K : 0,02 K/W = " + w(dTw / Rw, de(dTw / Rw, 0), "wand", dT=dTw, R=Rw) + f" W. <b>d)</b> Antrieb: Spannung, Temperaturunterschied. Es fließt: Ladung, Energie. Mehr Widerstand: langer, dünner Draht aus Konstantan; dicke, kleine Wand aus Dämmstoff. <b>e)</b> {l4.loesung()}.</p>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p>' + "<b>a)</b> I = 1840 W : 230 V = " + w(Pk / NETZ, "8", "strom", P=Pk, U=NETZ) + " A, R = 230 V : 8 A = " + w(NETZ * NETZ / Pk, de(NETZ * NETZ / Pk), "heizdraht", P=Pk, U=NETZ) + " Ω. E = 4,19 · 1,5 · 80 kJ = "
               + w(E_k, de(E_k), "wasser", m_w=mk, T0=T0, T1=T1) + " kJ; 502.800 J : 1840 W ≈ " + w(1000 * E_k / Pk, de(1000 * E_k / Pk, 0), "dauer", m_w=mk, T0=T0, T1=T1, P=Pk) + f" s, etwa viereinhalb Minuten. <b>b)</b> {p5}. <b>c)</b> P wird viermal so groß, denn mit U verdoppelt sich auch I. <b>d)</b> P = R · I² = 0,5 Ω · (8 A)² = " + w(Rz * Iz * Iz, "32", "leitung", R=Rz, I=Iz) + " W, bei 4 A ein Viertel, " + w(Rz * Iz * Iz / 4, "8", "leitung_halb", R=Rz, I=Iz) + f" W. <b>e)</b> {l5.loesung()}.</p></div>"
               + '<div style="flex: 0 0 50mm">' + figur(abb_leistung(True, 0.65), "Leistung am Draht mit 4 Ω") + "</div></div>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Trocken: 230 V : 2000 Ω = " + w(1000 * NETZ / Rt, de(1000 * NETZ / Rt, 0), "koerper", U=NETZ, R=Rt) + " mA. Nass: 230 V : 1000 Ω = " + w(1000 * NETZ / Rn, de(1000 * NETZ / Rn, 0), "koerper", U=NETZ, R=Rn)
               + " mA. Beides ist lebensgefährlich, denn es sind mehr als 50 mA. <b>b)</b> 1150 W : 230 V = 5 A = " + w(hin, de(hin, 0), "hinstrom", P=Pf, U=NETZ) + " mA. Es fehlen " + w(hin - zur, de(hin - zur, 0), "fehlstrom", P=Pf, U=NETZ, zurueck=zur)
               + f" mA, mehr als 30 mA: Er schaltet ab. <b>c)</b> (1) {schutz[0]}, (2) {schutz[1]}, (3) {schutz[2]}, (4) {schutz[3]}. <b>d)</b> Zuerst abschalten: Sicherung, Not-Aus oder Stecker. Dann 112 wählen und Erste Hilfe leisten. <b>e)</b> {l6.loesung()}.</p>"
               + "<h2>Aufgabe 7</h2><p><b>a)</b> Der Strommesser hemmt fast nicht, es fließt ein riesiger Strom. Er gehört in den Kreis (Abschnitt 1). <b>b)</b> Es fließt ein Strom; die Spannung von 6 V liegt am Lämpchen an (Abschnitt 2). "
               + "<b>c)</b> R lässt sich immer ausrechnen. Das Gesetz gilt nur, wenn bei jeder Spannung derselbe Wert herauskommt (Abschnitt 3). <b>d)</b> Doppelter Durchmesser heißt vierfacher Querschnitt, also ein Viertel (Abschnitt 4). "
               + "<b>e)</b> Auch die Stromstärke halbiert sich: etwa 1200 W : 4 = " + w(300, "300", "viertel", P=1200) + " W (Abschnitt 5). <b>f)</b> Dann fließt der Strom auch durch Johannes. Erst abschalten (Abschnitt 6).</p>"
               + f'<h2>Aufgabe 8 {opt}</h2><p><b>a)</b> A Kupfer, B Halbleiter, C Supraleiter. <b>b)</b> 50 °C wärmer: 5 · 4 % = 20 % mehr, 1,2 · 5 Ω = ' + w(6, "6", "warm", R=5, T=70) + " Ω.</p>")
    return {"seite": "groessen", "titel": titel, "seiten": [s1, s2, s3], "loesung": loesung}


# ════════════════ Blatt 2: Arbeiten mit Schaltungen ════════════════

RS1, RS2, US = 40, 80, 12


def abb_stufen(loesung=False, skala=1.0):
    """Zwei Drahtstücke mit Längen im Verhältnis der Widerstände (0,25 mm je Ohm), darunter das leere Höhenbild."""
    x0, k = 12, 0.25
    t = [linie(x0, 6, x0 + 60, 6, SCHWARZ, 0.35)]
    xa, xb = 10, 30
    for x, r, farbe, fuell, name in ((xa, RS1, BLAU, "#dbe5ff", "1"), (xb, RS2, ORANGE, "#fdebd2", "2")):
        t.append(kasten(x0 + x, 4, r * k, 4, farbe, fuell, 0.35, 0, data_stueck=name))
        t.append(text(x0 + x + r * k / 2, 2.6, f"{r} Ω", 2.6, farbe, fett=True))
    a = Achsen(12, 17, 60, 30, 0, 60, 0, 12)
    t += [x for x in a.gitter(10, 2, "Ort im Stromkreis", "Energie je Coulomb in V", xfein=5, yfein=1, xmarken=[], ystellen=0)]
    for x in (xa, xa + RS1 * k, xb, xb + RS2 * k):
        t.append(linie(x0 + x, 17, x0 + x, 47, GRAU, 0.18, "1 0.8"))
    if loesung:
        t.append(a.zug([(0, 12), (xa, 12), (xa + RS1 * k, 8), (xb, 8), (xb + RS2 * k, 0), (60, 0)], BLAU, 0.5, data_kurve="stufen"))
    return svg(76, 55, t, skala, data_abb="stufen")


RP1, RP2, UP = 30, 60, 12


def abb_dicke(loesung=False, skala=1.0):
    """Zwei gleich lange Drahtstücke; die Höhe ist 180 mm : R, auf dem Gitter mit 1 mm. Rechts ist Platz für das zusammengeschobene Stück."""
    t = [linie(x, 4, x, 24, HELLGRAU, 0.12) for x in range(2, 73)] + [linie(2, y, 72, y, HELLGRAU, 0.12) for y in range(4, 25)]
    for y, r, farbe, fuell in ((6, RP1, BLAU, "#dbe5ff"), (18, RP2, ORANGE, "#fdebd2")):
        h = 180 / r
        t.append(kasten(8, y, 24, h, farbe, fuell, 0.35, 0, data_stueck=str(r)))
        t.append(text(20, y + h / 2 + 0.9, f"{r} Ω", 2.6, farbe, fett=True))
    if loesung:
        t += [kasten(42, 9, 24, 180 / RP1, BLAU, "#dbe5ff", 0.35, 0, data_stueck="oben"), kasten(42, 9 + 180 / RP1, 24, 180 / RP2, ORANGE, "#fdebd2", 0.35, 0, data_stueck="unten")]
    else:
        t.append(text(54, 14.5, "zusammengeschoben", 2.4, GRAU))
    return svg(74, 26, t, skala, data_abb="dicke")


R1, R2, R3 = 4, 10, 15


def abb_gemischt(skala=1.0):
    t = [draht((8, 37), (8, 18), (36, 18), (36, 8), (66, 8), (66, 18), (70, 18), (70, 37), (8, 37)), draht((36, 18), (36, 28), (66, 28), (66, 18)), batterie(30, 37, False)]
    for x, y, r in ((22, 18, R1), (51, 8, R2), (51, 28, R3)):
        t += [kasten(x - 8, y - 2.4, 16, 4.8, SCHWARZ, "#ffffff", 0.35, 0), text(x, y + 1, f"{r} Ω", 2.8, fett=True)]
    t += [kreis(36, 18, 0.8, SCHWARZ, SCHWARZ), kreis(66, 18, 0.8, SCHWARZ, SCHWARZ), text(38, 41.4, "12 V", 2.6)]
    return svg(76, 43, t, skala, data_abb="gemischt")


GERAETE = [("Waschmaschine", 2070), ("Bügeleisen", 1610), ("Staubsauger", 690), ("Fernseher", 92)]


def blatt2():
    titel = "Arbeiten mit Schaltungen"
    begriffe = ["Reihenschaltung", "Stromstärke", "Teilspannungen", "Vorwiderstand", "Parallelschaltung", "Spannung", "Teilströme", "kleiner", "Sicherung", "Überlast", "Kurzschluss"]
    l1 = Lueckentext(["In der ", (30, "Reihenschaltung"), " gibt es nur einen Weg. Überall ist die ", (22, "Stromstärke"), " gleich, und die ", (28, "Teilspannungen"), " ergeben zusammen die Spannung der Quelle. Eine LED braucht deshalb einen ", (26, "Vorwiderstand"), "."], begriffe)
    l2 = Lueckentext(["In der ", (32, "Parallelschaltung"), " liegt an jedem Bauteil dieselbe ", (18, "Spannung"), ". Die ", (20, "Teilströme"), " addieren sich. Der Gesamtwiderstand ist ", (14, "kleiner"), " als jeder einzelne."], begriffe)
    l3 = Lueckentext(["Die ", (18, "Sicherung"), " schützt die Leitung. Sie schaltet ab, wenn zu viele Geräte laufen (", (18, "Überlast"), ") oder zwei blanke Drähte sich berühren (", (22, "Kurzschluss"), ")."], begriffe)
    UL, UQ, mA, I3r = 3, 9, 20, 60
    tv = ('<table data-tabelle="vergleich"><tr><th style="width: 30%"></th><th style="width: 35%">Reihe</th><th>parallel</th></tr>' + "".join(f'<tr><th>{z}</th><td class="leer"></td><td class="leer"></td></tr>' for z in ("Was ist überall gleich?", "Was teilt sich auf?", "Ein Bauteil fällt aus")) + "</table>")
    n, In = 5, 1.5
    Rl, Ia, Ib = 0.4, 10, 20
    tab = "<table><tr><th>Gerät</th>" + "".join(f"<th>{g}, {p} W</th>" for g, p in GERAETE) + "</tr><tr><th>I in A</th>" + '<td class="leer"></td>' * 4 + "</tr></table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3])
          + aufgabe(1, "Reihenschaltung", "sec-reihe",
                    '<div class="neben"><div>'
                    + teil("a", f"Zwei Widerstände mit {RS1} Ω und {RS2} Ω liegen in Reihe an {US} V. Berechne den Gesamtwiderstand, die Stromstärke und beide Teilspannungen.") + linien(4)
                    + teil("b", "Zeichne in Abb. 1 ein, wie die Energie je Coulomb längs des Stromkreises abnimmt.")
                    + teil("c", f"Eine blaue LED braucht {UL} V und {mA} mA. Welcher Vorwiderstand gehört an {UQ} V davor?") + linien(3)
                    + '</div><div style="flex: 0 0 72mm">' + figur(abb_stufen(skala=0.94), "Abb. 1: zwei gleich dicke Drahtstücke") + "</div></div>"
                    + teil("d", f"Zu den beiden Widerständen aus a) kommt ein dritter in Reihe. Jetzt fließen nur noch {I3r} mA. Wie groß ist er?") + linien(3)
                    + teil("e", l1.blatt()))
          + aufgabe(2, "Parallelschaltung", "sec-parallel",
                    '<div class="neben"><div>'
                    + teil("a", f"Zwei Widerstände mit {RP1} Ω und {RP2} Ω liegen parallel an {UP} V. Berechne beide Teilströme, den Gesamtstrom und den Gesamtwiderstand.") + linien(4)
                    + teil("b", "Zeichne in Abb. 2 das zusammengeschobene Stück. Warum ist sein Widerstand kleiner als 30 Ω?") + linien(2)
                    + '</div><div style="flex: 0 0 72mm">' + figur(abb_dicke(skala=0.94), "Abb. 2: zwei gleich lange Drahtstücke") + "</div></div>"
                    + teil("c", f"An einer Schiene hängen {n} gleiche Strahler parallel an {UP} V. Durch jeden fließen {de(In)} A. Wie groß sind der Gesamtstrom und der Gesamtwiderstand? Einer fällt aus: Was ändert sich?") + linien(4)
                    + teil("d", "Vergleiche die beiden Schaltungen.") + tv
                    + teil("e", l2.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Reihe: I gleich, U = U<sub>1</sub> + U<sub>2</sub>, R = R<sub>1</sub> + R<sub>2</sub>. Parallel: U gleich, I = I<sub>1</sub> + I<sub>2</sub>, 1 : R = 1 : R<sub>1</sub> + 1 : R<sub>2</sub>. '
             'Ein Stromkreis mit 16-A-Sicherung verträgt 230 V · 16 A = 3680 W.</p></div>')
    s2 = (aufgabe(3, "Stromkreise im Haushalt", "sec-haushalt",
                  teil("a", f"Alle Geräte laufen an {NETZ} V. Berechne die Stromstärken.") + tab
                  + teil("b", "Der Stromkreis hat eine Sicherung für 16 A. Dürfen alle vier Geräte zugleich laufen? Welche drei Geräte dürfen zusammen laufen?") + linien(3)
                  + teil("c", f"Die Leitung hat den Widerstand {de(Rl)} Ω. Mit welcher Leistung wird sie bei {Ia} A erwärmt, mit welcher bei {Ib} A?") + linien(3)
                  + teil("d", "Welche Stromstärke hätte ein Kurzschluss an dieser Leitung?") + linien(2)
                  + teil("e", l3.blatt()))
          + merke
          + aufgabe(4, "Finde den Fehler", "sec-reihe sec-parallel sec-haushalt",
                    spalten(teil("a", "Thomas: „In Reihe leuchtet das erste Lämpchen heller, das zweite bekommt nur noch den Rest.“") + linien(3)
                            + teil("b", "Petra: „20 Ω und 20 Ω parallel, das sind zusammen 40 Ω.“") + linien(3),
                            teil("c", "Michael: „Die Sicherung springt ständig heraus. Ich baue eine für 32 A ein.“") + linien(3)
                            + teil("d", "Simone rechnet für 20 Ω und 30 Ω parallel: „1 : 20 + 1 : 30 ≈ 0,083, also R ≈ 0,083 Ω.“") + linien(3)))
          + aufgabe(5, "Gemischte Schaltung", "sec-gemischt",
                    '<div class="neben"><div>' + teil("a", "Berechne in Abb. 3 zuerst den Ersatzwiderstand für die parallele Gruppe, dann den Gesamtwiderstand und den Gesamtstrom.") + linien(3)
                    + teil("b", "Welche Spannung liegt an der parallelen Gruppe? Wie groß sind die beiden Teilströme?") + linien(3)
                    + '</div><div style="flex: 0 0 66mm">' + figur(abb_gemischt(0.88), "Abb. 3: Reihe und parallel") + "</div></div>", optional=True)
          + nachschlagen([
              ("Lernpfad „Arbeiten mit Schaltungen“, Abschnitte 1 und 2", "– Drahtstücke zusammenschieben, Teilspannungen und Teilströme", None),
              ("Abschnitte 3 und 4", "– Geräte an der Steckdosenleiste ein- und ausschalten; optional gemischte Schaltungen Schritt für Schritt", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    Rr = RS1 + RS2
    Ir = US / Rr
    Rv = (UQ - UL) / (mA / 1000)
    Rp = 1 / (1 / RP1 + 1 / RP2)
    R23 = 1 / (1 / R2 + 1 / R3)
    Rg = R1 + R23
    Ig = 12 / Rg
    U23 = 12 - R1 * Ig
    opt = TA.OPTIONAL
    ig = ", ".join(f"{g} " + w(p / NETZ, de(p / NETZ, 1), "strom", P=p, U=NETZ) + " A" for g, p in GERAETE)
    summe = sum(p for _, p in GERAETE) / NETZ
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> R = 40 Ω + 80 Ω = ' + w(Rr, "120", "reihe", a=RS1, b=RS2) + " Ω, I = 12 V : 120 Ω = 0,1 A = " + w(1000 * Ir, de(1000 * Ir, 0), "reihe_strom", R1=RS1, R2=RS2, U=US) + " mA. U<sub>1</sub> = 40 Ω · 0,1 A = "
               + w(RS1 * Ir, "4", "teilspannung", R1=RS1, R2=RS2, U=US, welche="eins") + " V, U<sub>2</sub> = 80 Ω · 0,1 A = " + w(RS2 * Ir, "8", "teilspannung", R1=RS1, R2=RS2, U=US, welche="zwei") + " V. <b>b)</b> siehe rechts. <b>c)</b> Am Vorwiderstand liegen 9 V − 3 V = "
               + w(UQ - UL, "6", "led_u", U=UQ, L=UL) + " V. R = 6 V : 0,02 A = " + w(Rv, de(Rv, 0), "led_r", U=UQ, L=UL, mA=mA) + f" Ω. <b>d)</b> Zusammen 12 V : 0,06 A = " + w(US / (I3r / 1000), de(US / (I3r / 1000), 0), "gesamt", U=US, mA3=I3r) + " Ω, also 200 Ω − 120 Ω = " + w(US / (I3r / 1000) - Rr, de(US / (I3r / 1000) - Rr, 0), "dritter", U=US, mA3=I3r, R1=RS1, R2=RS2) + f" Ω. <b>e)</b> {l1.loesung()}.</p></div>" + '<div style="flex: 0 0 54mm">' + figur(abb_stufen(True, 0.7), "Energie je Coulomb: Stufen von 4 V und 8 V") + "</div></div>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> I<sub>1</sub> = 12 V : 30 Ω = ' + w(UP / RP1, "0,4", "teilstrom", U=UP, R=RP1) + " A, I<sub>2</sub> = 12 V : 60 Ω = " + w(UP / RP2, "0,2", "teilstrom", U=UP, R=RP2) + " A, zusammen " + w(UP / RP1 + UP / RP2, "0,6", "parallel_strom", U=UP, R1=RP1, R2=RP2)
               + " A. R = 12 V : 0,6 A = " + w(Rp, de(Rp, 0), "parallel", R1=RP1, R2=RP2) + " Ω. <b>b)</b> Es ist 9 mm hoch, 6 mm und 3 mm zusammen. Mehr Querschnitt hemmt weniger. "
               + "<b>c)</b> I = 5 · 1,5 A = " + w(n * In, de(n * In), "gleiche_strom", n=n, I=In) + " A, R = 12 V : 7,5 A = " + w(UP / (n * In), de(UP / (n * In)), "gleiche_r", U=UP, n=n, I=In) + " Ω. Fällt einer aus, leuchten die anderen unverändert, der Gesamtstrom sinkt auf " + w((n - 1) * In, de((n - 1) * In, 0), "gleiche_rest", n=n, I=In)
               + f" A. <b>d)</b> Reihe: Stromstärke gleich, Spannung teilt sich auf, alles fällt aus. Parallel: Spannung gleich, Stromstärke teilt sich auf, die anderen laufen weiter. <b>e)</b> {l2.loesung()}.</p></div>" + '<div style="flex: 0 0 54mm">' + figur(abb_dicke(True, 0.7), "Die Querschnitte addieren sich.") + "</div></div>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> {ig}. <b>b)</b> Zusammen wären es " + w(summe, de(summe, 1), "summe") + " A, das ist zu viel. Es dürfen zusammen laufen: Waschmaschine, Staubsauger und Fernseher (" + w(12.4, "12,4", "auswahl", geraete="Waschmaschine Staubsauger Fernseher")
               + " A) oder Bügeleisen, Staubsauger und Fernseher (" + w(10.4, "10,4", "auswahl", geraete="Bügeleisen Staubsauger Fernseher") + " A). Waschmaschine und Bügeleisen brauchen zu zweit schon 16 A, mit jedem dritten Gerät wird es zu viel. <b>c)</b> P = R · I²: 0,4 Ω · (10 A)² = " + w(Rl * Ia * Ia, "40", "leitung", R=Rl, I=Ia) + " W, 0,4 Ω · (20 A)² = " + w(Rl * Ib * Ib, "160", "leitung", R=Rl, I=Ib)
               + " W, viermal so viel. <b>d)</b> I = 230 V : 0,4 Ω = " + w(NETZ / Rl, de(NETZ / Rl, 0), "kurz", U=NETZ, R=Rl) + f" A. <b>e)</b> {l3.loesung()}.</p>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> Der Strom ist in Reihe überall gleich und wird nicht verbraucht; gleiche Lämpchen leuchten gleich hell (Abschnitt 1). <b>b)</b> Das gilt in Reihe. Parallel hemmen zwei gleiche Wege halb so stark: " + w(10, "10", "zwei_gleiche", R=20)
               + " Ω (Abschnitt 2). <b>c)</b> Die Leitung verträgt nur 16 A, mit der stärkeren Sicherung kann sie sich entzünden. Weniger Geräte anschließen (Abschnitt 3). <b>d)</b> 0,083 ist erst 1 : R. Der Kehrwert ergibt R = " + w(12, "12", "parallel", R1=20, R2=30) + " Ω (Abschnitt 2).</p>"
               + f"<h2>Aufgabe 5 {opt}</h2><p><b>a)</b> 1 : 10 Ω + 1 : 15 Ω = 1 : 6 Ω, also R<sub>23</sub> = " + w(R23, de(R23, 0), "gemischt", rolle="R23") + " Ω. R = 4 Ω + 6 Ω = " + w(Rg, de(Rg, 0), "gemischt", rolle="R") + " Ω, I = 12 V : 10 Ω = " + w(Ig, de(Ig), "gemischt", rolle="I")
               + " A. <b>b)</b> U<sub>1</sub> = 4 Ω · 1,2 A = 4,8 V, für die Gruppe bleiben 12 V − 4,8 V = " + w(U23, de(U23), "gemischt", rolle="U23") + " V. I<sub>2</sub> = 7,2 V : 10 Ω = " + w(U23 / R2, de(U23 / R2), "gemischt", rolle="I2") + " A, I<sub>3</sub> = 7,2 V : 15 Ω = " + w(U23 / R3, de(U23 / R3), "gemischt", rolle="I3") + " A, zusammen wieder 1,2 A.</p>")
    return {"seite": "schaltungen", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-sk{k}.html", b["seiten"], False), (f"arbeitsblatt-sk{k}-loesung.html", [b["loesung"]], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "sk-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
