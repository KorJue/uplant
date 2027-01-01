#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Praxis und Forschung“ (Physik, Klasse 10, zwei Seiten).

Derselbe Bauplan wie bei „Sensoren im Alltag“ (sn-arbeitsblaetter.py): Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem
Abschnitt der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern
aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad. Beide Blätter haben drei Seiten. Die Aufgabe zum optionalen
Abschnitt (Fallbeschleunigung mit dem Handy) steht gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-pf-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen.

    python3 pf-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-pf<k>[-loesung].html und pf-blaetter.txt
    node blatt.js pf                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

from mischen import auswahl

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-10/praxis-und-forschung"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)

de, w, dokument, begriffe_kasten, aufgabe, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE, VIOLETT = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE, "#6d28d9"
f, gleich = TA.f, TA.gleich
HB, HO, HR, HG, HV = "#dbe5ff", "#fdebd2", "#f3c1bd", "#d9f0e1", "#eadfff"


def punkt(x, stellen=0):
    """Wie de(), aber mit Tausenderpunkt ab fünf Stellen (160.000)."""
    s = de(x, stellen)
    ganz, komma, rest = s.partition(",")
    if len(ganz) > 4:
        ganz = f"{int(ganz):,}".replace(",", ".")
    return ganz + komma + rest


def spalten(links, rechts):
    """Zwei gleich breite Spalten — „Finde den Fehler“ braucht so nur halb so viele Schreiblinien untereinander."""
    return f'<div class="neben"><div style="flex: 1 1 0">{links}</div><div style="flex: 1 1 0">{rechts}</div></div>'


def vieleck(p, rand, fuell, breite=0.3, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in p)}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"{a}/>'


def zeile(name, werte):
    return f"<tr><th>{name}</th>" + "".join(f"<td>{x}</td>" for x in werte) + "</tr>"


def leerzeile(name, n):
    return f"<tr><th>{name}</th>" + '<td class="leer"></td>' * n + "</tr>"


def gegeben(name, werte):
    return f"<tr><th>{name}</th>" + "".join(f'<td class="mitte">{x}</td>' for x in werte) + "</tr>"


# ════════════════ Blatt 1: Theoretische Grundlagen ════════════════

BEREICH, STRICHE, ZEIGER = 3, 30, 23              # Messbereich in V, Teilstriche, Zeigerstellung


def abb_messgeraet(skala=1.0):
    """Zeigerinstrument mit 30 Teilstrichen von −50° bis +50°, wie auf der Seite."""
    mx, my, R = 40, 46, 36
    P = lambda n, r: (mx + r * math.sin(math.radians(-50 + n * 100 / STRICHE)), my - r * math.cos(math.radians(-50 + n * 100 / STRICHE)))     # noqa: E731
    t = [kasten(3, 2, 74, 47, SCHWARZ, "#f4f6f8", 0.35, 2)]
    for n in range(STRICHE + 1):
        gross = n % 5 == 0
        t.append(linie(*P(n, R), *P(n, R - (3.4 if gross else 2)), SCHWARZ, 0.4 if gross else 0.22, data_teil=n))
        if gross:
            t.append(text(*(P(n, R + 2.6)), de(n * BEREICH / STRICHE, 1), 2.6, SCHWARZ, fett=True, data_marke=n))
    t += [linie(*P(ZEIGER, 6), *P(ZEIGER, R - 0.5), ROT, 0.5, data_zeiger=1), kreis(mx, my, 1.2, SCHWARZ, SCHWARZ), text(mx - 10, 31, f"Messbereich {BEREICH} V", 2.8, SCHWARZ, fett=True)]
    return svg(80, 51, t, skala, data_abb="messgeraet")


# Größe, Wert ohne Vorsatz, Einheit, Exponent des Vorsatzes, was auf dem Blatt vorgegeben ist (voll | vorsatz)
GROESSEN = (("Dicke eines Blatts Papier", 0.00012, "m", -6, "voll"), ("Strom einer Armbanduhr", 0.000003, "A", -6, "voll"), ("Leistung eines Windrads", 3500000, "W", 6, "voll"), ("Wellenlänge von rotem Licht", 0.00000065, "m", -9, "voll"), ("Frequenz des WLANs", 2400000000, "Hz", 9, "vorsatz"))
VORSATZ = {-9: "n", -6: "µ", -3: "m", 3: "k", 6: "M", 9: "G"}


def voll(x):
    """Die Zahl ohne Vorsatz, mit allen Nullen: 0,00000065 oder 2.400.000.000."""
    return punkt(x) if x >= 1 else f"{x:.12f}".rstrip("0").replace(".", ",")


def potenz(x):
    n = math.floor(math.log10(x) + 1e-9)
    return x / 10 ** n, n


def hoch(a, n):
    return f"{de(a, 1)} · 10<sup>{'−' if n < 0 else ''}{abs(n)}</sup>"


STOPPEN = (14.2, 14.5, 14.1, 14.4, 14.3)          # s für je zehn Schwingungen
MASSEN = ((50, 1.42), (100, 1.43), (150, 1.41), (200, 1.42))
UNSICHER = 0.02
WASSER = ((10, 3.1), (20, 5.8), (30, 9.3), (40, 11.9), (50, 15.2))     # Sekunden, Wasserhöhe in cm


def abb_wasser(loesung=False, skala=1.0):
    a = Achsen(12, 5, 66, 48, 0, 60, 0, 20)
    t = a.gitter(10, 5, "Zeit t in s", "Wasserhöhe h in cm", xfein=2, yfein=1)
    if loesung:
        t.append(a.zug([(0, 0), (60, 18)], GRUEN, 0.5, data_kurve="ausgleich"))
        t += [a.punkt(x, y, ORANGE, data_messpunkt=json.dumps([x, y])).replace('r="0.7"', 'r="1"') for x, y in WASSER]
    return svg(82, 61, t, skala, data_abb="wasser")


REIHEN = (("A", "Zeit in s", (1, 2, 4), "Weg in m", (1.5, 3, 6), "prop"), ("B", "Länge des Hebelarms in cm", (10, 20, 40), "nötige Kraft in N", (6, 3, 1.5), "anti"), ("C", "Geschwindigkeit in m/s", (5, 10, 20), "Bremsweg in m", (1.6, 6.3, 25), "quad"))
STOSS_MAX, STOSS_MITTE, STOSS_BREIT, DT = 500, 25, 12.5, 10


def stoss(t):
    """Kraft beim Aufprall: eine glatte Kuppe von 12,5 ms bis 37,5 ms."""
    return max(0.0, STOSS_MAX * (1 - ((t - STOSS_MITTE) / STOSS_BREIT) ** 2))


def abb_stoss(loesung=False, skala=1.0):
    a = Achsen(12, 5, 66, 40, 0, 50, 0, 600)
    t = a.gitter(10, 100, "Zeit in ms", "Kraft in N", xfein=2, yfein=20)
    t.append(a.zug([(i / 4, stoss(i / 4)) for i in range(201)], SCHWARZ, 0.5, data_kurve="stoss"))
    if loesung:
        p = [(x, stoss(x)) for x in range(0, 51, DT)]
        t.append(a.zug(p, ROT, 0.4, data_kurve="gemessen"))
        t += [a.punkt(x, y, ROT, data_messpunkt=json.dumps([x, y])).replace('r="0.7"', 'r="1"') for x, y in p]
    return svg(82, 53, t, skala, data_abb="stoss")


# Protokoll vom springenden Ball: die sieben Teile in ihrer Reihenfolge; auf dem Blatt stehen die Sätze gemischt (MISCHUNG).
PROTOKOLL = (("Frage und Hypothese", "Auf Stein springt der Ball höher zurück als auf Teppich, vermuten wir."), ("Material und Aufbau", "Tennisball, Meterstab, Handy mit Zeitlupe, Steinboden, Teppich"),
             ("Durchführung", "Der Ball fällt aus 1,00 m Höhe, je Boden fünfmal. Wir filmen ihn."), ("Messwerte", "Stein: 55 cm; 56 cm; 54 cm; 55 cm; 55 cm"),
             ("Auswertung", "Mittelwerte: Stein 55 cm, Teppich 43 cm"), ("Fehlerbetrachtung", "Im Video lesen wir die Höhe auf 1 cm genau ab."), ("Ergebnis", "Auf Stein springt der Ball 12 cm höher. Die Vermutung stimmt."))
MISCHUNG = (3, 5, 0, 6, 2, 4, 1)                  # Platz auf dem Blatt → Teil; kein Satz an seiner Stelle, keine Nachbarn nebeneinander


def blatt1():
    titel = "Theoretische Grundlagen"
    begriffe = ["parallel", "Reihe", "Mikro", "Mega", "zufällige", "systematische", "Hypothese", "Naturgesetz", "Ausgleichsgerade", "Ausreißer", "proportional", "antiproportional", "Messrate", "Protokoll"]
    l1 = Lueckentext(["Ein Spannungsmesser wird ", (18, "parallel"), " geschaltet, ein Strommesser in ", (14, "Reihe"), "."], begriffe)
    l2 = Lueckentext(["Der Vorsatz für ein Millionstel heißt ", (14, "Mikro"), ", der für eine Million heißt ", (14, "Mega"), "."], begriffe)
    l3 = Lueckentext(["Gegen ", (22, "zufällige"), " Abweichungen hilft der Mittelwert, gegen ", (26, "systematische"), " nicht."], begriffe)
    l4 = Lueckentext(["Eine begründete Vermutung heißt ", (22, "Hypothese"), ". Bewährt sie sich immer wieder, wird sie zum ", (22, "Naturgesetz"), "."], begriffe)
    l5 = Lueckentext(["Zwischen den Messpunkten verläuft die ", (30, "Ausgleichsgerade"), ". Ein Punkt weit daneben heißt ", (20, "Ausreißer"), "."], begriffe)
    l6 = Lueckentext(["Bleibt y : x gleich, ist y ", (22, "proportional"), " zu x. Bleibt y · x gleich, ist y ", (28, "antiproportional"), " zu x."], begriffe)
    l7 = Lueckentext(["Die Zahl der Messwerte je Sekunde heißt ", (20, "Messrate"), "."], begriffe)
    l8 = Lueckentext(["Mit einem guten ", (20, "Protokoll"), " können andere den Versuch wiederholen."], begriffe)
    t2 = ('<table data-tabelle="vorsaetze"><tr><th style="width: 30%">Größe</th><th>ohne Vorsatz</th><th>mit Zehnerpotenz</th><th>mit passendem Vorsatz</th></tr>'
          + "".join(f'<tr><td>{n}</td>' + (f'<td class="mitte">{voll(x)} {e}</td><td class="leer"></td><td class="leer"></td>' if art == "voll" else f'<td class="leer"></td><td class="leer"></td><td class="mitte">{de(x / 10 ** v, 1)} {VORSATZ[v]}{e}</td>') + "</tr>" for n, x, e, v, art in GROESSEN) + "</table>")
    t3 = '<table data-tabelle="stoppen">' + gegeben("Messung", range(1, 6)) + gegeben("10 T in s", [TA.de_fest(x, 1) for x in STOPPEN]) + "</table>"
    t4 = '<table data-tabelle="massen">' + gegeben("Masse in g", [m for m, _ in MASSEN]) + gegeben("T in s", [TA.de_fest(T, 2) for _, T in MASSEN]) + "</table>"
    t5 = '<table data-tabelle="wasser">' + gegeben("t in s", [x for x, _ in WASSER]) + gegeben("h in cm", [TA.de_fest(y, 1) for _, y in WASSER]) + "</table>"
    reihe = lambda r: (f'<table data-reihe="{r[0]}"><tr><th colspan="4">Messreihe {r[0]}</th></tr>' + gegeben(r[1], [de(v) for v in r[2]]) + gegeben(r[3], [de(v) for v in r[4]])     # noqa: E731
                       + '<tr><th>gleich bleibt</th><td class="leer" colspan="3"></td></tr><tr><th>Zusammenhang</th><td class="leer" colspan="3"></td></tr></table>')
    t6 = '<div class="neben">' + "".join(f'<div style="flex: 1 1 0">{reihe(r)}</div>' for r in REIHEN) + "</div>"
    t8 = '<table data-tabelle="protokoll"><tr><th style="width: 7%">Nr.</th><th>Satz</th><th style="width: 30%">Teil des Protokolls</th></tr>' + "".join(f'<tr><td class="mitte">{i + 1}</td><td>{PROTOKOLL[g][1]}</td><td class="leer"></td></tr>' for i, g in enumerate(MISCHUNG)) + "</table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6, l7, l8])
          + aufgabe(1, "Ein Messgerät ablesen", "sec-messen",
                    '<div class="neben"><div>' + teil("a", "Wie viel Volt bedeutet ein Teilstrich in Abb. 1? Welche Spannung zeigt das Gerät an?") + linien(3)
                    + teil("b", "Du liest auf einen halben Teilstrich genau ab. Schreibe das Ergebnis mit ± und gib die Genauigkeit in Prozent an.") + linien(3)
                    + teil("c", "Wie viel Prozent wären es im Messbereich 30 V?") + linien(2)
                    + '</div><div style="flex: 0 0 74mm">' + figur(abb_messgeraet(0.92), "Abb. 1: Spannungsmesser") + "</div></div>" + teil("d", l1.blatt()))
          + aufgabe(2, "Große und kleine Zahlen", "sec-vorsaetze", teil("a", "Ergänze die Tabelle. Bei der Zehnerpotenz steht genau eine Ziffer vor dem Komma.") + t2 + teil("b", l2.blatt()))
          + aufgabe(3, "Fünfmal gestoppt", "sec-abweichung",
                    teil("a", "Caroline stoppt fünfmal je zehn Schwingungen eines Pendels. Berechne den Mittelwert und die größte Abweichung davon.") + t3 + linien(3)
                    + teil("b", "Gib die Schwingungsdauer T einer Schwingung mit ihrer Messunsicherheit an.") + linien(2)
                    + teil("c", "Carolines Stoppuhr geht nach: Sie zeigt immer 1 % zu wenig. Hilft es, 50-mal zu messen? Begründe.") + linien(3) + teil("d", l3.blatt())))
    s2 = (aufgabe(4, "Ist die Hypothese widerlegt?", "sec-hypothese",
                  teil("a", f"Simone vermutet: „Eine schwerere Kugel schwingt langsamer.“ Jeder Messwert ist auf ± {de(UNSICHER)} s genau. Was sagst du zu ihrer Hypothese?") + t4 + linien(3)
                  + teil("b", "Welche zwei Größen muss sie dabei gleich lassen?") + linien(1)
                  + teil("c", "Welcher Satz ist eine prüfbare Hypothese? Kreuze an.") + '<p class="teil">☐ „Pendel sind nützlich.“ &nbsp; ☐ „Irgendetwas beeinflusst das Pendel.“<br>☐ „Ein doppelt so langer Faden verdoppelt die Schwingungsdauer.“</p>' + teil("d", l4.blatt()))
          + aufgabe(5, "Die Ausgleichsgerade", "sec-diagramm",
                    '<div class="neben"><div>' + teil("a", "Ein Gefäß wird gleichmäßig gefüllt. Trage die Messwerte in Abb. 2 ein und zeichne die Ausgleichsgerade durch den Ursprung.") + t5
                    + teil("b", "Bestimme ihre Steigung mit einem weit entfernten Punkt der Geraden. Was bedeutet sie?") + linien(3)
                    + teil("c", "Wie hoch steht das Wasser nach 70 s, wenn es so weitergeht?") + linien(2)
                    + teil("d", l5.blatt()) + '</div><div style="flex: 0 0 89mm">' + figur(abb_wasser(skala=1.08), "Abb. 2: Wasserhöhe") + "</div></div>")
          + aufgabe(6, "Welcher Zusammenhang?", "sec-proportional",
                    teil("a", "Prüfe y : x, y · x und y : x² (x ist immer die obere Größe). Was bleibt ungefähr gleich, und wie hängen die Größen zusammen?") + t6 + linien(2)
                    + teil("b", "Sage mit Messreihe C voraus: Wie lang ist der Bremsweg bei 30 m/s?") + linien(3) + teil("c", l6.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Ergebnis = Mittelwert ± Messunsicherheit, mit Einheit. Steigung = Unterschied nach oben : Unterschied nach rechts. '
             'Abstand zweier Messwerte = 1 s : Messrate. Immer nur eine Größe ändern.</p></div>')
    s3 = (aufgabe(7, "Schnell genug gemessen?", "sec-computer",
                  '<div class="neben"><div>' + teil("a", f"Abb. 3 zeigt die Kraft bei einem Aufprall. Ein Computer misst alle {DT} ms, zum ersten Mal bei 0 ms. Zeichne seine Messpunkte ein und verbinde sie.") + teil("b", "Wie groß ist die Kraft wirklich höchstens, und welchen Wert meldet der Computer?") + linien(3)
                  + teil("c", "Ein Aufprall dauert 50 ms. Wie viele Messwerte liegen darin bei 400 Messwerten je Sekunde?") + linien(2)
                  + teil("d", l7.blatt()) + '</div><div style="flex: 0 0 76mm">' + figur(abb_stoss(skala=0.92), "Abb. 3: Aufprall") + "</div></div>")
          + aufgabe(8, "Ein Protokoll ordnen", "sec-protokoll",
                    teil("a", "Die Sätze stehen durcheinander. Schreibe dahinter: " + auswahl([n for n, _ in PROTOKOLL]) + ".") + t8 + teil("b", l8.blatt()))
          + merke
          + aufgabe(9, "Finde den Fehler", "sec-messen sec-vorsaetze sec-abweichung sec-hypothese sec-diagramm sec-proportional sec-computer sec-protokoll",
                    spalten(teil("a", "Petra: „Den Strommesser halte ich direkt an die Batterie.“") + linien(2) + teil("b", "Thomas: „Das Kraftwerk leistet 1400 mW.“") + linien(2)
                            + teil("c", "Michael: „T = 1,4333333 s. Genauer geht es nicht.“") + linien(2) + teil("d", "Simone: „Meine Hypothese war falsch, der Versuch war umsonst.“") + linien(2),
                            teil("e", "Johannes: „Der Punkt passt nicht zur Geraden. Ich radiere ihn weg.“") + linien(2) + teil("f", "Caroline: „Je schneller, desto länger der Bremsweg: Das ist proportional.“") + linien(2)
                            + teil("g", "Petra: „Der Computer misst immer richtig.“") + linien(2) + teil("h", "Thomas: „Beobachtet haben wir, dass die Luft die Kugel bremst.“") + linien(2)))
          + nachschlagen([
              ("Lernpfad „Theoretische Grundlagen“, Abschnitte 1 bis 4", "– Messgerät mit drei Bereichen, Vorsätze, Stoppen von Hand, Hypothesen am Pendel", None),
              ("Abschnitte 5 bis 8", "– Ausgleichsgerade, vier Messreihen, Messrate, Protokoll zum Zuordnen", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    U = ZEIGER * BEREICH / STRICHE
    teilstrich = BEREICH / STRICHE
    mittel = sum(STOPPEN) / 5
    u = max(abs(x - mittel) for x in STOPPEN)
    spanne = max(T for _, T in MASSEN) - min(T for _, T in MASSEN)
    gleich(mittel, 14.3, "Mittelwert")
    assert spanne < 2 * UNSICHER
    beste = sum(x * y for x, y in WASSER) / sum(x * x for x, _ in WASSER)
    gleich(beste, 0.3, "Steigung", 0.005)
    platz = {g: i + 1 for i, g in enumerate(MISCHUNG)}
    t2l = '<table><tr><th>Größe</th><th>ohne Vorsatz</th><th>mit Zehnerpotenz</th><th>mit Vorsatz</th></tr>' + "".join(
        f'<tr data-groesse="{n}"><td>{n}</td><td>{voll(x)} {e}</td><td>{hoch(*potenz(x))} {e}</td><td>{de(round(x / 10 ** v, 6), 1)} {VORSATZ[v]}{e}</td></tr>' for n, x, e, v, _ in GROESSEN) + "</table>"
    quad = [s / v ** 2 for v, s in zip(REIHEN[2][2], REIHEN[2][4])]
    gleich(max(quad) / min(quad), 1, "Messreihe C", 0.03)
    l1_ = (f"<h1>Lösungen – {titel}</h1>"
           + "<h2>Aufgabe 1</h2><p><b>a)</b> Ein Teilstrich: 3 V : 30 = " + w(teilstrich, de(teilstrich, 1), "teilstrich", U=BEREICH) + " V. Der Zeiger steht auf Strich 23, also " + w(U, de(U, 1), "ablesen", U=BEREICH, strich="23 Teilstriche") + " V. <b>b)</b> U = (2,3 ± " + w(teilstrich / 2, de(teilstrich / 2), "halber_strich", U=BEREICH, n=STRICHE)
           + ") V; 0,05 : 2,3 ≈ " + w(100 * teilstrich / 2 / U, de(100 * teilstrich / 2 / U, 1), "prozent", zeiger="23 Teilstriche", bereich=BEREICH) + " %. <b>c)</b> Ein halber Teilstrich ist dort 0,5 V: 0,5 : 2,3 ≈ " + w(100 * 0.5 / U, de(100 * 0.5 / U, 0), "prozent", zeiger="23 Teilstriche", bereich=30)
           + f" %. Der kleinste passende Bereich ist der genaueste. <b>d)</b> {l1.loesung()}.</p>"
           + "<h2>Aufgabe 2</h2>" + t2l + f"<p><b>b)</b> {l2.loesung()}.</p>"
           + "<h2>Aufgabe 3</h2><p><b>a)</b> Summe 71,5 s, geteilt durch 5: " + w(mittel, de(mittel, 1), "mittelwert", werte=list(STOPPEN)) + " s. Größte Abweichung (14,5 s und 14,1 s): " + w(u, de(u, 1), "abweichung", werte=list(STOPPEN))
           + " s. <b>b)</b> Beides durch 10: T = (" + w(mittel / 10, de(mittel / 10), "dauer", werte=list(STOPPEN)) + " ± " + w(u / 10, de(u / 10), "dauer_u", werte=list(STOPPEN))
           + f") s. <b>c)</b> Nein. Jeder Wert ist um denselben Anteil zu klein, das ist eine systematische Abweichung. Man muss die Uhr mit einer zweiten vergleichen. <b>d)</b> {l3.loesung()}.</p>"
           + "<h2>Aufgabe 4</h2><p><b>a)</b> Größter minus kleinster Wert: " + w(spanne, de(spanne), "spanne", werte=[T for _, T in MASSEN]) + f" s. Jeder Messwert kann um 0,02 s falsch sein, zwei können sich also um 0,04 s unterscheiden, ohne dass etwas dahintersteckt. Die Masse hat keinen messbaren Einfluss, die Hypothese ist widerlegt. <b>b)</b> Länge des Fadens und Auslenkung. <b>c)</b> Der letzte Satz. Er ist falsch (viermal so lang für doppelt so lange), aber prüfbar. <b>d)</b> {l4.loesung()}.</p>")
    l2_ = ('<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> siehe rechts. <b>b)</b> Zum Beispiel bei 60 s: 18 cm : 60 s = ' + w(beste, de(beste, 1), "steigung", punkte=[list(p) for p in WASSER]) + " cm/s (0,29 bis 0,31 sind auch richtig): Das Wasser steigt in jeder Sekunde um 0,3 cm. <b>c)</b> 0,3 cm/s · 70 s = " + w(0.3 * 70, de(0.3 * 70, 0), "vorhersage", t=70)
           + f" cm, falls das Gefäß überall gleich weit ist. <b>d)</b> {l5.loesung()}.</p></div>" + '<div style="flex: 0 0 52mm">' + figur(abb_wasser(True, 0.6), "Punkte und Ausgleichsgerade") + "</div></div>"
           + "<h2>Aufgabe 6</h2><p><b>a)</b> A: y : x = " + w(1.5, "1,5", "reihe", art_="prop", x=[1, 2, 4], y=[1.5, 3, 6]) + " m/s, proportional. B: y · x = " + w(60, "60", "reihe", art_="anti", x=[10, 20, 40], y=[6, 3, 1.5]) + " N · cm, antiproportional. C: y : x² ≈ "
           + w(quad[1], de(quad[1], 3), "reihe", art_="quad", x=[5, 10, 20], y=[1.6, 6.3, 25]) + ", proportional zum Quadrat. <b>b)</b> Dreimal so schnell wie 10 m/s, also neunmal so weit: 9 · 6,3 m ≈ " + w(9 * 6.3, de(9 * 6.3, 0), "bremsweg", v=30, v1=10, s1=6.3)
           + f" m. <b>c)</b> {l6.loesung()}.</p>"
           + '<h2>Aufgabe 7</h2><div class="neben"><div><p><b>a)</b> siehe rechts. <b>b)</b> Wirklich ' + w(STOSS_MAX, str(STOSS_MAX), "stoss_max", bild="Kurve") + " N, gemeldet " + w(stoss(20), de(stoss(20), 0), "stoss_messwert", dt=DT) + " N bei 20 ms und 30 ms: Der höchste Punkt liegt dazwischen. <b>c)</b> 400 · 0,05 s = "
           + w(400 * 0.05, de(400 * 0.05, 0), "anzahl", rate=400, ms=50) + f" Messwerte. <b>d)</b> {l7.loesung()}.</p></div>" + '<div style="flex: 0 0 52mm">' + figur(abb_stoss(True, 0.6), "rot: was der Computer sieht") + "</div></div>"
           + "<h2>Aufgabe 8</h2><p><b>a)</b> " + ", ".join(f'{name}: Satz <span data-teil="{name}">{platz[g]}</span>' for g, (name, _) in enumerate(PROTOKOLL)) + f". <b>b)</b> {l8.loesung()}.</p>"
           + "<h2>Aufgabe 9</h2><p><b>a)</b> Das ist ein Kurzschluss: Der Strommesser hat fast keinen Widerstand. Er gehört in Reihe mit dem Verbraucher (Abschnitt 1). <b>b)</b> Gemeint sind MW. 1400 mW sind nur 1,4 W (Abschnitt 2). <b>c)</b> Von Hand gestoppt ist T höchstens auf Hundertstel genau. Gerundet wird auf die Stelle der Messunsicherheit (Abschnitt 3). "
           "<b>d)</b> Auch eine widerlegte Hypothese ist ein Ergebnis: Man weiß jetzt mehr (Abschnitt 4). <b>e)</b> Nachmessen und beides ins Protokoll schreiben (Abschnitt 5). <b>f)</b> Doppelte Geschwindigkeit, vierfacher Bremsweg: nicht proportional (Abschnitt 6). <b>g)</b> Mit falschem Nullpunkt sind alle Werte falsch (Abschnitt 7). "
           "<b>h)</b> Das ist schon eine Erklärung. Beobachtet wurde nur, dass die Kugel immer weniger weit ausschlägt (Abschnitt 8).</p>")
    return {"seite": "grundlagen", "titel": titel, "seiten": [s1, s2, s3], "loesung": [l1_ + l2_]}


# ════════════════ Blatt 2: Selbstständig experimentieren ════════════════

ZUCKER = (("A", "20 °C", "Würfel", "nein", 240), ("B", "60 °C", "Würfel", "nein", 90), ("C", "60 °C", "Pulver", "nein", 40), ("D", "20 °C", "Würfel", "ja", 60), ("E", "60 °C", "Pulver", "ja", 10))


def paare(spalte):
    """Alle Versuchspaare, die sich nur in dieser Spalte unterscheiden (1 Temperatur, 2 Form, 3 Umrühren)."""
    return [a[0] + " und " + b[0] for i, a in enumerate(ZUCKER) for b in ZUCKER[i + 1:] if [k for k in (1, 2, 3) if a[k] != b[k]] == [spalte]]


FEDER = ((1, 2.5), (2, 5), (3, 7.5), (4, 10), (5, 14.5), (6, 21))


def abb_feder(loesung=False, skala=1.0):
    a = Achsen(12, 5, 62, 46, 0, 7, 0, 25)
    t = a.gitter(1, 5, "Kraft F in N", "Verlängerung s in cm", xfein=0.5, yfein=1)
    if loesung:
        t.append(a.zug([(0, 0), (7, 17.5)], GRUEN, 0.45, data_kurve="hooke"))
        t += [a.punkt(F, s, ORANGE, data_messpunkt=json.dumps([F, s])).replace('r="0.7"', 'r="1"') for F, s in FEDER]
    return svg(78, 59, t, skala, data_abb="feder")


F_LUFT, F_WASSER = 3.2, 1.9


def abb_kraftmesser(skala=1.0):
    t = []
    for i, (F, name) in enumerate(((F_LUFT, "in Luft"), (F_WASSER, "im Wasser"))):
        mx, y = 14 + i * 32, 18 + i * 7
        t += [kasten(mx - 9, 2, 18, 7, SCHWARZ, "#f4f6f8", 0.3), text(mx, 6.8, f"{de(F, 1)} N", 3.2, BLAU, fett=True, data_kraft=F), linie(mx, 9, mx, y, SCHWARZ, 0.25)]
        if i:
            t.append(kasten(mx - 13, 21, 26, 18, BLAU, HB, 0.3, 0.5))
        t += [vieleck([(mx - 4, y + 3), (mx - 1, y), (mx + 4, y + 1.5), (mx + 5, y + 6), (mx + 1, y + 8.5), (mx - 4, y + 7.5)], SCHWARZ, "#d9dee4"), text(mx, 43, name, 2.6)]
    return svg(62, 45, t, skala, data_abb="kraftmesser")


LICHT = tuple((b, 9 * b + 5) for b in (10, 8, 6, 4, 2, 0))


def abb_licht(loesung=False, skala=1.0):
    a = Achsen(12, 5, 62, 46, 0, 12, 0, 100)
    t = a.gitter(2, 20, "Breite des Lichtstreifens in cm", "Strom in mA", xfein=1, yfein=5)
    t += [a.punkt(b, i, ORANGE, data_messpunkt=json.dumps([b, i])).replace('r="0.7"', 'r="1"') for b, i in LICHT]
    if loesung:
        t += [a.zug([(0, 0), (11, 99)], GRUEN, 0.45, data_kurve="ohne")] + [a.punkt(b, i - 5, GRUEN, data_ohne=json.dumps([b, i - 5])) for b, i in LICHT]
    return svg(78, 59, t, skala, data_abb="licht")


M_H, T_H, M_K, T_K, GEMESSEN, GLAS = 150, 60, 100, 10, 38.2, 16
H_FALL, T_FALL = 1.5, 0.553


def misch(mh, th, mk, tk):
    return (mh * th + mk * tk) / (mh + mk)


def blatt2():
    titel = "Selbstständig experimentieren"
    begriffe = ["Vergleich", "Größe", "Federkonstante", "Elastizitätsgrenze", "Auftriebskraft", "verdrängten", "Nullmessung", "Streulicht", "Vorhersage", "Modell", "Hypothese", "Fachsprache"]
    l1 = Lueckentext(["Bei einem fairen ", (18, "Vergleich"), " ist nur eine ", (14, "Größe"), " verschieden."], begriffe)
    l2 = Lueckentext(["Der Quotient F : s heißt ", (28, "Federkonstante"), ". Er bleibt nur bis zur ", (32, "Elastizitätsgrenze"), " gleich."], begriffe)
    l3 = Lueckentext(["Die ", (26, "Auftriebskraft"), " ist so groß wie die Gewichtskraft der ", (22, "verdrängten"), " Flüssigkeit."], begriffe)
    l4 = Lueckentext(["Eine ", (24, "Nullmessung"), " zeigt, was das Gerät ohne Lampe anzeigt. Hier ist es ", (20, "Streulicht"), "."], begriffe)
    l5 = Lueckentext(["Weichen ", (20, "Vorhersage"), " und Messung ab, verbessert man den Aufbau oder das ", (14, "Modell"), "."], begriffe)
    l6 = Lueckentext(["Ein Projekt beginnt mit einer Frage und einer ", (20, "Hypothese"), ". Darüber berichtet man in ", (22, "Fachsprache"), "."], begriffe)
    t1 = ('<table data-tabelle="zucker"><tr><th>Versuch</th><th>Wasser</th><th>Zucker als</th><th>umrühren</th><th>gelöst nach</th></tr>' + "".join(f'<tr><td class="mitte">{n}</td><td class="mitte">{T}</td><td class="mitte">{art}</td><td class="mitte">{r}</td><td class="mitte">{z} s</td></tr>' for n, T, art, r, z in ZUCKER) + "</table>")
    t2 = '<table data-tabelle="feder">' + gegeben("F in N", [x for x, _ in FEDER]) + gegeben("s in cm", [TA.de_fest(y, 1) for _, y in FEDER]) + leerzeile("F : s in N/cm", 6) + "</table>"
    t4 = '<table data-tabelle="licht">' + gegeben("Breite in cm", [b for b, _ in LICHT]) + leerzeile("angezeigt in mA", 6) + leerzeile("ohne Streulicht in mA", 6) + "</table>"
    schritte = ("Frage", "Hypothese", "ändern, messen, gleich lassen", "Aufbau und Durchführung", "Auswertung", "Was könnte stören?")
    t6 = '<table data-tabelle="plan">' + "".join(f'<tr><th style="width: 30%; height: {16 if i in (2, 3) else 9.5}mm">{i + 1}. {n}</th><td class="leer"></td></tr>' for i, n in enumerate(schritte)) + "</table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6])
          + aufgabe(1, "Wie schnell löst sich Zucker?", "sec-frage",
                    t1 + teil("a", "Welche zwei Versuche vergleichst du, um zu erfahren, ob sich Zucker in heißem Wasser schneller löst?") + linien(2)
                    + teil("b", "Welche Paare zeigen, ob Umrühren hilft?") + linien(2)
                    + teil("c", "Thomas vergleicht A mit E und sagt: „Pulver löst sich 24-mal so schnell.“ Was ist daran falsch?") + linien(3) + teil("d", "Nenne zwei weitere Größen, die in allen fünf Versuchen gleich sein müssen.") + linien(2) + teil("e", l1.blatt()))
          + aufgabe(2, "Eine Feder wird belastet", "sec-hooke",
                    '<div class="neben"><div>' + teil("a", "Berechne F : s auf zwei Stellen nach dem Komma. Zeichne die Messwerte in Abb. 1 ein.") + t2
                    + teil("b", "Bis zu welcher Kraft gilt das Hookesche Gesetz? Woran siehst du das?") + linien(3)
                    + teil("c", "An der Feder hängt ein Körper, sie ist 8 cm länger als vorher. Welche Kraft wirkt?") + linien(2)
                    + teil("d", "Wie viel länger wäre die Feder bei 6 N, wenn das Gesetz noch gelten würde? Vergleiche mit der Messung.") + linien(2)
                    + teil("e", l2.blatt()) + '</div><div style="flex: 0 0 79mm">' + figur(abb_feder(skala=1.0), "Abb. 1: Messreihe der Feder") + "</div></div>"))
    s2 = (aufgabe(3, "Ein Stein im Wasser", "sec-auftrieb",
                  '<div class="neben"><div>' + teil("a", "Lies in Abb. 2 beide Kräfte ab. Wie groß ist die Auftriebskraft?") + linien(2)
                  + teil("b", "Wie viel Gramm Wasser verdrängt der Stein, und wie groß ist sein Volumen? (g = 9,81 N/kg)") + linien(3)
                  + teil("c", "Was macht die Auftriebskraft größer? Kreuze an.") + '<p class="teil">☐ mehr Volumen &nbsp; ☐ mehr Masse bei gleichem Volumen<br>☐ Salzwasser statt Wasser &nbsp; ☐ noch tiefer im Wasser</p>'
                  + '</div><div style="flex: 0 0 60mm">' + figur(abb_kraftmesser(0.95), "Abb. 2: Stein am Kraftmesser") + "</div></div>"
                  + teil("d", "Ein Ball mit 500 cm³ wiegt 50 g und wird ganz unter Wasser gedrückt. Vergleiche Auftriebskraft und Gewichtskraft. Was passiert beim Loslassen?") + linien(3) + teil("e", l3.blatt()))
          + aufgabe(4, "Die Solarzelle am Fenster", "sec-solar",
                    '<div class="neben"><div>' + teil("a", "Abb. 3 zeigt Messwerte einer Solarzelle. Welcher Strom fließt, wenn kein Licht der Lampe auf sie trifft?") + linien(1)
                    + teil("b", "Ergänze die Tabelle mit den Werten aus Abb. 3.") + t4
                    + teil("c", "Ist der Strom ohne Streulicht proportional zur Breite? Prüfe mit zwei Werten.") + linien(3)
                    + teil("d", l4.blatt()) + '</div><div style="flex: 0 0 76mm">' + figur(abb_licht(skala=0.95), "Abb. 3: Messwerte der Solarzelle") + "</div></div>")
          + aufgabe(5, "Vorhersagen und nachmessen", "sec-mischen",
                    teil("a", f"{M_H} g Wasser von {T_H} °C werden zu {M_K} g Wasser von {T_K} °C in ein Glas gegossen. Sage die Mischungstemperatur voraus.") + linien(3)
                    + teil("b", f"Gemessen werden {de(GEMESSEN, 1)} °C. Das Glas nimmt so viel Energie auf wie {GLAS} g Wasser. Rechne noch einmal mit {GLAS} g kaltem Wasser mehr. Passt es jetzt?") + linien(3)
                    + teil("c", "Nenne eine Verbesserung am Aufbau, mit der schon die erste Vorhersage besser passt.") + linien(1) + teil("d", l5.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Nur eine Größe ändern, eine messen, alle anderen gleich lassen. F = D · s. '
             'F<sub>A</sub> = Gewichtskraft der verdrängten Flüssigkeit. Abziehen darf man nur, was man gemessen hat.</p></div>')
    s3 = (aufgabe(6, "Dein eigenes Projekt", "sec-projekt",
                  teil("a", "Plane einen Versuch. Wähle eine Frage: Wie ändert sich der Widerstand eines Drahts mit seiner Länge? Wovon hängt ab, wie schnell ein Papierkegel fällt? Wie hoch springt ein Ball zurück? Oder eine eigene.") + t6
                  + teil("b", "Schreibe in Fachsprache: „Im Salzwasser wird das Ei leichter.“ und „Der Draht lässt viel durch.“") + linien(2) + teil("c", l6.blatt()))
          + merke
          + aufgabe(7, "Finde den Fehler", "sec-frage sec-hooke sec-auftrieb sec-solar sec-mischen sec-projekt",
                    spalten(teil("a", "Petra: „Ein Tee steht am offenen Fenster, der andere auf der Heizung. Gleiche Becher, also fair.“") + linien(2)
                            + teil("b", "Michael: „Bis 4 N stimmt das Gesetz. Dann stimmt es auch bei 40 N.“") + linien(2)
                            + teil("c", "Johannes: „Eisen ist schwerer als Aluminium. Es hat also mehr Auftrieb.“") + linien(2),
                            teil("d", "Simone: „Ich ziehe überall 7 ab, dann passt es genau.“") + linien(2)
                            + teil("e", "Thomas: „Die Temperatur ist niedriger als berechnet. Der Versuch ist misslungen.“") + linien(2)
                            + teil("f", "Caroline: „Meine Forschungsfrage: Wie funktioniert Strom?“") + linien(2)))
          + aufgabe(8, "Fallbeschleunigung mit dem Handy", "sec-handy",
                    teil("a", f"Eine Kugel fällt aus {de(H_FALL)} m Höhe. Das Handy liegt auf halber Höhe und stoppt {de(T_FALL, 3)} s. Berechne g = 2 · h : t².") + linien(2)
                    + teil("b", "Thomas legt das Handy neben die Kugel nach oben. Wird die gestoppte Zeit zu kurz oder zu lang? Um wie viele Millisekunden? (Der Schall läuft 343 m in jeder Sekunde.)") + linien(2), optional=True)
          + nachschlagen([
              ("Lernpfad „Selbstständig experimentieren“, Abschnitte 1 bis 3", "– zwei Becher Tee, die überdehnte Feder, Körper am Kraftmesser", None),
              ("Abschnitte 4 bis 7", "– Solarzelle im Lichtbündel, Mischen mit zwei Bechern, fünf Projekte; optional das Handy als Stoppuhr", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    gleich(len(paare(1)), 1, "Paare Temperatur")
    FA = F_LUFT - F_WASSER
    m = FA / 9.81
    k2 = "<table>" + "<tr><th>F in N</th>" + "".join(f"<th>{x}</th>" for x, _ in FEDER) + "</tr>" + zeile("F : s in N/cm", [w(F / s, TA.de_fest(F / s, 2), "quotient", F=F, s=s) for F, s in FEDER]) + "</table>"
    k4 = ("<table>" + "<tr><th>Breite in cm</th>" + "".join(f"<th>{b}</th>" for b, _ in LICHT) + "</tr>" + zeile("angezeigt in mA", [w(i, str(i), "anzeige", breite=b) for b, i in LICHT]) + zeile("ohne Streulicht in mA", [w(i - 5, str(i - 5), "ohne", breite=b) for b, i in LICHT]) + "</table>")
    einfach, glas = misch(M_H, T_H, M_K, T_K), misch(M_H, T_H, M_K + GLAS, T_K)
    gleich(glas, GEMESSEN, "mit Glas", 0.05)
    FA_ball, FG_ball = 0.5 * 9.81, 0.05 * 9.81
    l1_ = (f"<h1>Lösungen – {titel}</h1>"
           + "<h2>Aufgabe 1</h2><p><b>a)</b> " + f'<span data-paare="temperatur">{"; ".join(paare(1))}</span>' + ": Nur die Temperatur ist verschieden, 90 s statt 240 s. <b>b)</b> " + f'<span data-paare="umruehren">{"; ".join(paare(3))}</span>'
           + f". Beide Male geht es mit Umrühren viermal so schnell. <b>c)</b> Alle drei Größen sind verschieden: Wasser, Form und Umrühren. Woran es liegt, zeigt der Vergleich nicht. Für die Form vergleicht man " + f'<span data-paare="form">{"; ".join(paare(2))}</span>' + f". <b>d)</b> Zum Beispiel die Menge des Wassers und die Menge des Zuckers, auch das Gefäß. <b>e)</b> {l1.loesung()}.</p>"
           + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b></p>' + k2 + "<p><b>b)</b> Bis " + w(4, "4", "grenze", F=[x for x, _ in FEDER], s=[y for _, y in FEDER]) + " N: So lange ist F : s immer 0,40 N/cm, danach wird der Quotient kleiner. <b>c)</b> F = D · s = 0,4 N/cm · 8 cm = " + w(0.4 * 8, de(0.4 * 8, 1), "kraft", s=8, F1=4, s1=10)
           + f" N. <b>d)</b> 6 N : 0,4 N/cm = {w(6 / 0.4, de(6 / 0.4, 0), "laenge", F=6, F1=4, s1=10)} cm; gemessen sind es 21 cm, also 6 cm mehr. <b>e)</b> {l2.loesung()}.</p></div>" + '<div style="flex: 0 0 56mm">' + figur(abb_feder(True, 0.7), "ab 5 N über der Geraden") + "</div></div>"
           + "<h2>Aufgabe 3</h2><p><b>a)</b> 3,2 N − 1,9 N = " + w(FA, de(FA, 1), "auftrieb", bild="Kraftmesser") + " N. <b>b)</b> m = F : g = 1,3 N : 9,81 N/kg ≈ 0,133 kg = " + w(1000 * m, de(1000 * m, 0), "verdraengt", bild="Kraftmesser", g=9.81) + " g, das sind " + w(1000 * m, de(1000 * m, 0), "verdraengt", bild="Kraftmesser", g=9.81)
           + " cm³, so groß ist auch der Stein. <b>c)</b> Mehr Volumen und Salzwasser. Masse und Tiefe ändern nichts. <b>d)</b> Auftriebskraft 0,5 kg · 9,81 N/kg ≈ " + w(FA_ball, de(FA_ball, 1), "ball_auftrieb", V=500, g=9.81) + " N, Gewichtskraft 0,05 kg · 9,81 N/kg ≈ " + w(FG_ball, de(FG_ball, 1), "ball_gewicht", m=50, g=9.81)
           + f" N. Er schießt nach oben. <b>e)</b> {l3.loesung()}.</p>")
    l2_ = ('<h2>Aufgabe 4</h2><div class="neben"><div><p><b>a)</b> ' + w(5, "5", "null", bild="Breite 0 cm") + " mA. <b>b)</b></p>" + k4 + "<p><b>c)</b> Ja: 90 mA : 10 cm = " + w(9, "9", "je_cm", breite=10) + " mA/cm und 36 mA : 4 cm = " + w(9, "9", "je_cm", breite=4)
           + f" mA/cm. Halbe Breite, halber Strom. <b>d)</b> {l4.loesung()}.</p></div>" + '<div style="flex: 0 0 56mm">' + figur(abb_licht(True, 0.7), "grün: ohne Streulicht") + "</div></div>"
           + "<h2>Aufgabe 5</h2><p><b>a)</b> (150 · 60 + 100 · 10) : 250 = 10.000 : 250 = " + w(einfach, de(einfach, 0), "misch", m1=M_H, t1=T_H, m2=M_K, t2=T_K) + " °C. <b>b)</b> (150 · 60 + 116 · 10) : 266 = 10.160 : 266 ≈ " + w(glas, de(glas, 1), "misch_glas", m1=M_H, t1=T_H, m2=M_K, t2=T_K, mehr=GLAS)
           + f" °C. Ja, das passt genau. <b>c)</b> Styropor- statt Glasbecher, denn Styropor nimmt kaum Energie auf. Auch gut: das heiße Wasser erst kurz vor dem Umfüllen messen. <b>d)</b> {l5.loesung()}.</p>"
           + "<h2>Aufgabe 6</h2><p><b>a)</b> Ein Beispiel. Frage: Wie ändert sich der Widerstand eines Drahts mit seiner Länge? Hypothese: Doppelt so lang, doppelter Widerstand. Ändern: die Länge (20, 40, 60, 80, 100 cm). Messen: Spannung und Stromstärke. Gleich lassen: Material, Querschnitt, Temperatur. Aufbau: Draht einspannen, 0,5 V am Netzgerät, Strommesser in Reihe, Spannungsmesser parallel, kurz messen. "
           "Auswertung: R = U : I, gegen die Länge auftragen, Ursprungsgerade? Störungen: Der Draht wird warm, die Klemmen haben selbst Widerstand. <b>Gut ist ein Plan, wenn</b> sich nur eine Größe ändert, mindestens fünf Werte gemessen werden und die Hypothese widerlegt werden könnte. "
           f"<b>b)</b> „Im Salzwasser wirkt eine größere Auftriebskraft auf das Ei. Seine Masse bleibt gleich.“ „Der Draht hat einen kleinen Widerstand.“ <b>c)</b> {l6.loesung()}.</p>"
           + "<h2>Aufgabe 7</h2><p><b>a)</b> Auch die Umgebung muss gleich sein (Abschnitt 1). <b>b)</b> Jedes Gesetz gilt nur in dem Bereich, in dem es geprüft wurde; bei 40 N ist die Feder längst überdehnt (Abschnitt 2). <b>c)</b> Der Auftrieb hängt nicht von der Masse ab, sondern vom eingetauchten Volumen und von der Flüssigkeit (Abschnitt 3). "
           "<b>d)</b> Abziehen darf man nur, was man gemessen hat, zum Beispiel bei einer Nullmessung (Abschnitt 4). <b>e)</b> Die Abweichung hat einen Grund: Auch das Gefäß wird warm. Das ist ein Ergebnis (Abschnitt 5). <b>f)</b> Viel zu groß. Besser: Wie ändert sich der Widerstand, wenn der Draht doppelt so lang ist? (Abschnitt 6)</p>"
           + f"<h2>Aufgabe 8 {opt}</h2><p><b>a)</b> g = 2 · 1,5 m : (0,553 s)² = 3 m : 0,305809 s² ≈ " + w(2 * H_FALL / T_FALL ** 2, de(2 * H_FALL / T_FALL ** 2), "fall", h=H_FALL, t=T_FALL) + " m/s². <b>b)</b> Zu lang: Der Knall vom Start kommt sofort an, der vom Aufschlag erst nach 1,5 m : 343 m/s ≈ 0,0044 s = " + w(1000 * H_FALL / 343, de(1000 * H_FALL / 343, 1), "schall", h=H_FALL, v=343) + " ms.</p>")
    return {"seite": "experimentieren", "titel": titel, "seiten": [s1, s2, s3], "loesung": [l1_ + l2_]}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-pf{k}.html", b["seiten"], False), (f"arbeitsblatt-pf{k}-loesung.html", b["loesung"], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "pf-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
