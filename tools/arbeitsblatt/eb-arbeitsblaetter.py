#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Energiebilanzen und Wirkungsgrade“ (Physik, Klasse 10, zwei Seiten).

Derselbe Bauplan wie bei „Gesetzmäßigkeiten im elektrischen Stromkreis“ (sk-arbeitsblaetter.py): Fachbegriffe zum Einsetzen, eine
nummerierte Aufgabe zu jedem Abschnitt der Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“
mit den typischen Fehlern aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad. Jedes Blatt hat zwei Seiten, jedes
Lösungsblatt eine. Die Aufgaben zu den optionalen Abschnitten (Stabhochsprung; Energie von der Sonne) stehen gestrichelt hinter allen
Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-eb-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen.

    python3 eb-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-eb<k>[-loesung].html und eb-blaetter.txt
    node blatt.js eb                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-10/energiebilanzen"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)

de, w, dokument, begriffe_kasten, aufgabe, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE, VIOLETT = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE, "#6d28d9"
f, gleich = TA.f, TA.gleich
G = 9.81
HB, HO, HR, HG, HV = "#dbe5ff", "#fdebd2", "#f3c1bd", "#d9f0e1", "#eadfff"


def punkt(x, stellen=0):
    """Wie de(), aber mit Tausenderpunkt ab fünf Stellen (43.200.000)."""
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


# ════════════════ Blatt 1: Speicherung und Umwandlung von Energie ════════════════

M_RAD, V_RAD = 80, (5, 10, 15)


def abb_bewegung(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 34, 0, 16, 0, 10)
    t = a.gitter(4, 2, "Geschwindigkeit v in m/s", "Bewegungsenergie in kJ", xfein=1, yfein=0.5)
    if loesung:
        E = lambda v: 0.5 * M_RAD * v * v / 1000     # noqa: E731
        t.append(a.zug([(i / 10, E(i / 10)) for i in range(159)], ORANGE, 0.45, data_kurve="bewegung"))
        t += [a.punkt(v, E(v), ORANGE, data_messpunkt=json.dumps([v, E(v)])) for v in (0, *V_RAD)]
    return svg(76, 47, t, skala, data_abb="bewegung")


M_SK, H_SK = 60, 4
STELLEN = (("A", 4, 0), ("B", 0, 200), ("C", 2, 300))     # Name, Höhe in m, bis dahin entstandene innere Energie in J


def konten(hoehe, innen):
    start = M_SK * G * H_SK
    lage = M_SK * G * hoehe
    return lage, start - lage - innen, innen, start


def abb_rampe(skala=1.0):
    """Halfpipe im Maßstab 1 m = 6 mm; A, B, C liegen in ihrer Höhe auf der Bahn."""
    x0, boden, k = 8, 32, 6
    t = [f'<path d="M {x0} {boden - 4 * k} C {x0 + 4} {boden - 1} {x0 + 14} {boden} {x0 + 22} {boden} L {x0 + 36} {boden} C {x0 + 46} {boden} {x0 + 54} {boden - 3} {x0 + 58} {boden - 4.4 * k}" fill="none" stroke="{SCHWARZ}" stroke-width="0.5"/>']
    # C: auf der rechten Bezierkurve die Stelle in 2 m Höhe suchen.
    P = ((x0 + 36, boden), (x0 + 46, boden), (x0 + 54, boden - 3), (x0 + 58, boden - 4.4 * k))
    bez = lambda s, j: (1 - s) ** 3 * P[0][j] + 3 * (1 - s) ** 2 * s * P[1][j] + 3 * (1 - s) * s * s * P[2][j] + s ** 3 * P[3][j]     # noqa: E731
    lo, hi = 0.0, 1.0
    for _ in range(60):
        mitte = (lo + hi) / 2
        lo, hi = (mitte, hi) if bez(mitte, 1) > boden - 2 * k else (lo, mitte)
    orte = {"A": (x0, boden - 4 * k), "B": (x0 + 29, boden), "C": (bez(lo, 0), bez(lo, 1))}
    for name, h, _ in STELLEN:
        x, y = orte[name]
        gleich(y, boden - h * k, name, 1e-6)
        t += [f'<circle cx="{f(x)}" cy="{f(y)}" r="1.1" fill="{BLAU}" data-stelle="{name}" data-hoehe="{h}"/>', text(x + (2.6 if name == "A" else -2.6), y - 1.8, name, 3.0, BLAU, fett=True)]
    for h in (0, 1, 2, 3, 4):
        t += [linie(72, boden - h * k, 73.4, boden - h * k, SCHWARZ, 0.25, data_wert_y=h), text(74.4, boden - h * k + 0.8, f"{h} m", 2.4, GRAU, "start")]
    t.append(linie(72.7, boden, 72.7, boden - 4 * k, SCHWARZ, 0.25))
    return svg(81, 34.5, t, skala, data_abb="rampe")


def abb_konten(loesung=False, skala=1.0):
    a = Achsen(13, 5, 54, 36, 0, 3, 0, 2.5)
    t = a.gitter(1, 0.5, "Stelle", "Energie in kJ", yfein=0.1, xmarken=[], ystellen=1)
    for i, (name, h, innen) in enumerate(STELLEN):
        t.append(text(a.X(i + 0.5), a.Y(0) + 3.4, name, 2.8, BLAU, fett=True))
        if loesung:
            y = 0.0
            lage, bew, inn, summe = konten(h, innen)
            for E, farbe, fuell, konto in ((lage, BLAU, HB, "lage"), (bew, ORANGE, HO, "bewegung"), (inn, ROT, HR, "innen")):
                if E < 1e-9:
                    continue
                t.append(kasten(a.X(i + 0.25), a.Y((y + E) / 1000), a.X(0.5) - a.X(0), a.Y(0) - a.Y(E / 1000), farbe, fuell, 0.3, 0, data_konto=konto, data_stelle=name))
                y += E
            gleich(y, summe, "Säule " + name)
    return svg(72, 49, t, skala, data_abb="konten")


D_F, S_F, M_B = 50, 12, 40                       # N/m, cm, g


def abb_feder(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 34, 0, 20, 0, 10)
    t = []
    if loesung:
        t.append(vieleck([(a.X(0), a.Y(0)), (a.X(S_F), a.Y(D_F * S_F / 100)), (a.X(S_F), a.Y(0))], VIOLETT, HV, data_flaeche="feder"))
    t += a.gitter(4, 2, "Spannweg s in cm", "Kraft F in N", xfein=1, yfein=0.5)
    t.append(a.zug([(0, 0), (20, D_F * 0.2)], VIOLETT, 0.55, data_kurve="feder"))
    return svg(76, 47, t, skala, data_abb="feder")


ROLLER = {"ein": 30, "abgas": 21, "getriebe": 3, "luft": 4, "reifen": 2}     # kWh je 100 km


def abb_fluss(loesung=False, skala=1.0):
    """Ein Kästchen Breite je kWh, jede fünfte Linie kräftiger; vorgegeben ist nur das Band im Tank."""
    R = ROLLER
    rad = R["ein"] - R["abgas"] - R["getriebe"]
    gleich(rad, R["luft"] + R["reifen"], "an den Rädern")
    t = ([linie(x, 5, x, 60, HELLGRAU if x % 5 == 0 else "#e3e8ee", 0.2 if x % 5 == 0 else 0.15) for x in range(5, 91)]
         + [linie(5, y, 90, y, HELLGRAU if y % 5 == 0 else "#e3e8ee", 0.2 if y % 5 == 0 else 0.15) for y in range(5, 61)])
    y = 10
    if loesung:
        t.append(vieleck([(10, y), (65, y), (65, y + rad), (45, y + rad), (45, y + rad + R["getriebe"]), (20, y + rad + R["getriebe"]), (20, y + R["ein"]), (10, y + R["ein"])], GRUEN, HG, data_band="nutz"))
        for x, b, yo, name, wort in ((20, R["abgas"], y + rad + R["getriebe"], "abgas", "Abgas, Kühler 21"), (45, R["getriebe"], y + rad, "getriebe", "Getriebe 3")):
            t.append(vieleck([(x, yo), (x + 2, yo), (x + 2 + b, yo + b), (x + 2 + b, 54), (x + 2, 54), (x + 2, yo + b), (x, yo + b)], ROT, HR, data_band=name))
            # Die Namen stünden unter den beiden Bändern übereinander; der schmale Verlust trägt seinen rechts daneben.
            t.append(text(x + 2 + b / 2, 57.6, wort, 2.8, ROT, fett=True) if name == "abgas" else text(x + b + 3.4, 40, wort, 2.8, ROT, "start", fett=True))
        ya = y
        for name, ziel, wort in (("luft", 9, "Luft 4"), ("reifen", 20, "Reifen 2")):
            b = R[name]
            t.append(vieleck([(65, ya), (70, ziel), (78, ziel), (78, ziel + b), (70, ziel + b), (65, ya + b)], ROT, HR, data_band=name))
            t.append(text(79, ziel + b / 2 + 0.9, wort, 2.8, ROT, "start", fett=True))
            ya += b
        t.append(text(56, y + rad / 2 + 0.9, "Räder 6", 2.8, GRUEN, fett=True))
    else:
        t.append(kasten(10, y, 10, R["ein"], GRUEN, HG, 0.3, 0, data_band="tank"))
    t += [text(15, y + 16, "30", 3.0, GRUEN, fett=True), text(5, 3.8, "Benzin im Tank", 2.6, GRUEN, "start", fett=True), text(90, 3.8, "1 Kästchen = 1 kWh", 2.6, GRAU, "end")]
    return svg(94, 61, t, skala, data_abb="fluss")


def blatt1():
    titel = "Speicherung und Umwandlung von Energie"
    begriffe = ["Lageenergie", "Bewegungsenergie", "Geschwindigkeit", "vernichtet", "innere Energie", "Summe", "Federkonstante", "Spannenergie", "Energieträger", "Kilowattstunden", "entwertet", "Umgebung"]
    l1 = Lueckentext(["Ein gehobener Körper hat ", (24, "Lageenergie"), ", ein bewegter ", (32, "Bewegungsenergie"), ". Verdoppelt sich die ", (28, "Geschwindigkeit"), ", wird die Energie viermal so groß."], begriffe)
    l2 = Lueckentext(["Energie wird weder erzeugt noch ", (20, "vernichtet"), ". Durch Reibung entsteht ", (26, "innere Energie"), ". Die ", (16, "Summe"), " aller Konten bleibt gleich."], begriffe)
    l3 = Lueckentext(["Je größer die ", (28, "Federkonstante"), ", desto steiler ist die Gerade. Die ", (26, "Spannenergie"), " ist die Fläche darunter."], begriffe)
    l4 = Lueckentext(["Beim Übertragen wechselt die Energie oft den ", (26, "Energieträger"), ". Große Mengen gibt man in ", (30, "Kilowattstunden"), " an."], begriffe)
    l5 = Lueckentext(["„Verbrauchte“ Energie ist nicht weg, sondern ", (20, "entwertet"), ": Sie verteilt sich in der ", (20, "Umgebung"), "."], begriffe)
    E_h = 4000
    akku, zelle, benzin = 48, 0.2, 12
    M_last = 4000
    v_sp = 9
    t1 = '<table data-tabelle="bewegung"><tr><th>v in m/s</th>' + "".join(f'<td class="mitte">{v}</td>' for v in (0, *V_RAD)) + "</tr>" + leerzeile("E in kJ", 4) + "</table>"
    t2 = ('<table data-tabelle="konten"><tr><th style="width: 40%">Stelle</th>' + "".join(f'<td class="mitte">{s[0]}</td>' for s in STELLEN) + "</tr><tr><th>innere Energie in J</th>" + "".join(f'<td class="mitte">{s[2]}</td>' for s in STELLEN) + "</tr>"
          + leerzeile("Lageenergie in J", 3) + leerzeile("Bewegungsenergie in J", 3) + leerzeile("Summe in J", 3) + "</table>")
    faelle = ("Ein Kran hebt eine Palette.", "Ein Wasserkocher läuft.", "Ein Sprinter startet.", "Ein Bogen wird gespannt.")
    t4 = '<table data-tabelle="messen"><tr><th style="width: 34%">Was geschieht?</th><th style="width: 36%">Was muss man messen?</th><th>Formel</th></tr>' + "".join(f'<tr><td>{x}</td><td class="leer"></td><td class="leer"></td></tr>' for x in faelle) + "</table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5])
          + aufgabe(1, "Lageenergie und Bewegungsenergie", "sec-mechanisch",
                    '<div class="neben"><div>' + teil("a", f"Michael wiegt mit seinem Rad {M_RAD} kg. Berechne seine Bewegungsenergie, trage sie in Abb. 1 ein und verbinde die Punkte zu einer Kurve.") + t1
                    + teil("b", f"Wie hoch müsste man ihn mit dem Rad heben, damit seine Lageenergie {E_h} J beträgt?") + linien(3)
                    + teil("c", l1.blatt())
                    + '</div><div style="flex: 0 0 72mm">' + figur(abb_bewegung(skala=0.94), "Abb. 1: Bewegungsenergie") + "</div></div>")
          + aufgabe(2, "Energieerhaltung mit Energiekonten", "sec-konten",
                    '<div class="neben"><div>'
                    + teil("a", f"Caroline ({M_SK} kg mit Skateboard) startet bei A aus dem Stand. Die Tabelle nennt, wie viel innere Energie bis zu jeder Stelle entstanden ist. Lies die Höhen in Abb. 2 ab und fülle die Tabelle aus.") + t2
                    + teil("b", "Zeichne die drei Konten in Abb. 3 als Säulen übereinander.")
                    + teil("c", "Wie schnell ist sie bei B?") + linien(1)
                    + teil("d", "Bis zum Umkehrpunkt entstehen 400 J innere Energie. Wie hoch liegt er?") + linien(2)
                    + '</div><div style="flex: 0 0 74mm">' + figur(abb_rampe(0.9), "Abb. 2: Halfpipe") + figur(abb_konten(skala=0.94), "Abb. 3: Energiekonten") + "</div></div>"
                    + teil("e", l2.blatt()))
          + aufgabe(3, "Spannenergie", "sec-spannenergie",
                  '<div class="neben"><div>' + teil("a", "Lies in Abb. 4 die Federkonstante ab (in N/m).") + linien(1)
                  + teil("b", f"Die Feder wird um {S_F} cm gespannt. Färbe die Fläche, die der Energie entspricht, und berechne sie.") + linien(2)
                  + teil("c", f"Sie schießt eine Kugel mit {M_B} g ab. Wie schnell wird die Kugel, wenn nichts verloren geht?") + linien(2)
                  + '</div><div style="flex: 0 0 70mm">' + figur(abb_feder(skala=0.92), "Abb. 4: Kraft beim Spannen") + "</div></div>"
                  + teil("d", l3.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> Lageenergie m · g · h, Bewegungsenergie ½ · m · v², Spannenergie ½ · D · s², g = 9,81 N/kg. 1 kWh = 3.600.000 J. '
             'Energie bleibt erhalten; „verbrauchen“ heißt entwerten.</p></div>')
    s2 = (aufgabe(4, "Energie speichern und übertragen", "sec-speicher",
                    spalten(teil("a", f"Ein E-Auto soll {akku} kWh mitnehmen. Wie schwer sind Akkuzellen mit {de(zelle)} kWh/kg? Wie viel Benzin ({benzin} kWh/kg) enthält gleich viel Energie?") + linien(2),
                            teil("b", f"Wie hoch könnte man mit der Energie aus 1 kg Benzin einen Elefanten ({M_last} kg) heben, wenn nichts verloren ginge?") + linien(2))
                    + teil("c", "Wie bestimmt man die übertragene Energie?") + t4
                    + teil("d", l4.blatt()))
          + aufgabe(5, "Was bedeutet „Energieverbrauch“?", "sec-verbrauch",
                    '<div class="neben"><div>' + teil("a", f"Ein Motorroller setzt auf 100 km {ROLLER['ein']} kWh um: {ROLLER['abgas']} kWh gehen mit Abgas und Kühler an die Umgebung, {ROLLER['getriebe']} kWh im Getriebe. An den Rädern teilen sich Luft ({ROLLER['luft']} kWh) und Reifen ({ROLLER['reifen']} kWh) den Rest. Vervollständige Abb. 5.")
                    + teil("b", "Welcher Anteil kommt an den Rädern an?") + linien(1)
                    + teil("c", "Wo ist die Energie, wenn der Roller wieder steht?") + linien(1)
                    + teil("d", "Ein E-Roller braucht an den Rädern gleich viel; dort kommen 75 % an. Wie viel muss man laden?") + linien(1)
                    + teil("e", l5.blatt())
                    + '</div><div style="flex: 0 0 78mm">' + figur(abb_fluss(skala=0.82), "Abb. 5: Energieflussdiagramm") + "</div></div>")
          + merke
          + aufgabe(6, "Finde den Fehler", "sec-mechanisch sec-konten sec-spannenergie sec-speicher sec-verbrauch",
                    spalten(teil("a", "Thomas: „Mit 100 km/h habe ich doppelt so viel Energie wie mit 50 km/h.“") + linien(1)
                            + teil("b", "Simone: „Das Pendel kommt nicht ganz so hoch zurück. Also ist Energie verschwunden.“") + linien(1)
                            + teil("c", "Johannes: „Am Ende ziehe ich mit 20 N, der Weg ist 0,1 m. Das sind 2 J.“") + linien(1),
                            teil("d", "Petra: „Wasserstoff hat 33 kWh/kg. Für 165 kWh muss das Auto also nur 5 kg Speicher mitnehmen.“") + linien(1)
                            + teil("e", "Michael: „Das Kraftwerk erzeugt Energie, und mein Föhn verbraucht sie.“") + linien(1)))
          + aufgabe(7, "Stabhochsprung", "sec-sport",
                    teil("a", f"Ein Springer läuft {v_sp} m/s schnell. Um wie viel steigt sein Schwerpunkt höchstens, wenn nichts verloren geht und die Arme nicht helfen? Wie hoch liegt er dann, wenn er beim Laufen 1 m hoch war?") + linien(2)
                    + teil("b", "Welche Energieformen kommen nacheinander vor?") + linien(1), optional=True)
          + nachschlagen([
              ("Lernpfad „Speicherung und Umwandlung von Energie“, Abschnitte 1 bis 3", "– Fläche unter der Kraft, Achterbahn mit Energiekonten, Feder", None),
              ("Abschnitte 4 bis 6", "– Zehnerleiter der Speicher, Energieflussdiagramm für zwei Autos; optional Stabhochsprung", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    E = lambda v: 0.5 * M_RAD * v * v     # noqa: E731
    opt = TA.OPTIONAL
    k = [konten(h, i) for _, h, i in STELLEN]
    k2 = ("<table><tr><th>Stelle</th>" + "".join(f"<th>{s[0]}, {s[1]} m</th>" for s in STELLEN) + "</tr>"
          + zeile("Lageenergie in J", [w(x[0], de(x[0], 1), "lage_stelle", m=M_SK, stelle=s[0]) for x, s in zip(k, STELLEN)])
          + zeile("Bewegungsenergie in J", [w(x[1], de(x[1], 1), "bewegung_konto", m=M_SK, stelle=s[0], innen=s[2]) for x, s in zip(k, STELLEN)])
          + zeile("Summe in J", [w(x[3], de(x[3], 1), "lage_stelle", m=M_SK, stelle="A") for x in k]) + "</table>")
    E_f = 0.5 * D_F * (S_F / 100) ** 2
    rad = ROLLER["luft"] + ROLLER["reifen"]
    v_b = math.sqrt(2 * k[1][1] / M_SK)
    h_d = (k[0][3] - 400) / (M_SK * G)
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> ½ · 80 kg · v²: 0 m/s: 0 kJ; ' + "; ".join(f"{v} m/s: " + w(E(v) / 1000, de(E(v) / 1000), "bewegung", m=M_RAD, v=v) + " kJ" for v in V_RAD)
               + f". <b>b)</b> h = E : (m · g) = 4000 J : (80 kg · 9,81 N/kg) ≈ " + w(E_h / (M_RAD * G), de(E_h / (M_RAD * G), 1), "hoehe", E=E_h, m=M_RAD) + f" m. <b>c)</b> {l1.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_bewegung(True, 0.6), "Doppelt so schnell, viermal so viel Energie") + "</div></div>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div>' + k2 + "<p><b>c)</b> v = √(2 · E : m) = √(2 · 2154,4 J : 60 kg) ≈ " + w(v_b, de(v_b, 1), "tempo_konto", m=M_SK, innen=200) + " m/s. <b>d)</b> Dort ist v = 0, alles andere ist Lageenergie: 2354,4 J − 400 J = 1954,4 J, h = 1954,4 J : (60 kg · 9,81 N/kg) ≈ "
               + w(h_d, de(h_d, 1), "umkehr", m=M_SK, innen=400) + f" m. <b>e)</b> {l2.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_konten(True, 0.62), "blau Lage, orange Bewegung, rot innere Energie") + "</div></div>"
               + '<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b> Bei 20 cm sind es 10 N, also D = 10 N : 0,2 m = ' + w(D_F, "50", "federkonstante") + " N/m. <b>b)</b> E = ½ · 50 N/m · (0,12 m)² = " + w(E_f, de(E_f), "spann", ("D",), D=D_F, s=S_F) + " J. <b>c)</b> v = √(2 · 0,36 J : 0,04 kg) ≈ "
               + w(math.sqrt(2 * E_f / (M_B / 1000)), de(math.sqrt(2 * E_f / (M_B / 1000)), 1), "abschuss", ("D",), D=D_F, s=S_F, g=M_B) + f" m/s. <b>d)</b> {l3.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_feder(True, 0.6), "Dreiecksfläche bis 12 cm") + "</div></div>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> Akku: 48 kWh : 0,2 kWh/kg = " + w(akku / zelle, de(akku / zelle, 0), "speicher", E=akku, e=zelle) + " kg. Benzin: 48 kWh : 12 kWh/kg = " + w(akku / benzin, de(akku / benzin, 0), "speicher", E=akku, e=benzin)
               + " kg. <b>b)</b> 12 kWh = 43.200.000 J; h = 43.200.000 J : (4000 kg · 9,81 N/kg) ≈ " + w(benzin * 3.6e6 / (M_last * G), de(benzin * 3.6e6 / (M_last * G), 0), "elefant", e=benzin, m=M_last)
               + f" m. <b>c)</b> Kran: Masse und Höhe, m · g · h. Wasserkocher: Spannung, Stromstärke und Zeit, U · I · t. Sprinter: Masse und Geschwindigkeit, ½ · m · v². Bogen: Federkonstante und Spannweg, ½ · D · s². <b>d)</b> {l4.loesung()}.</p>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> siehe rechts; an den Rädern 30 − 21 − 3 = ' + w(rad, "6", "rad") + " kWh. <b>b)</b> 6 kWh : 30 kWh = 0,2 = " + w(100 * rad / ROLLER["ein"], "20", "anteil") + " %. <b>c)</b> Vollständig in der Umgebung, als innere Energie von Luft, Reifen und Straße: 30 kWh. <b>d)</b> 6 kWh : 0,75 = "
               + w(rad / 0.75, "8", "laden", prozent=75) + f" kWh. <b>e)</b> {l5.loesung()}.</p></div>" + '<div style="flex: 0 0 60mm">' + figur(abb_fluss(True, 0.62), "Die Breiten ergeben zusammen immer 30 kWh.") + "</div></div>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Viermal so viel, denn v steht im Quadrat (Abschnitt 1). <b>b)</b> Sie ist nicht verschwunden, sondern innere Energie von Luft und Aufhängung (Abschnitt 2). <b>c)</b> Die Kraft wächst erst von 0 auf 20 N; ½ · 20 N · 0,1 m = "
               + w(1, "1", "dreieck", F=20, s=0.1) + " J (Abschnitt 3). <b>d)</b> Es sind 5 kg Gas, dazu kommt ein schwerer Tank für hohen Druck. Mit Tank bleibt gut 1 kWh/kg, also mehr als 100 kg (Abschnitt 4). <b>e)</b> Das Kraftwerk wandelt Energie um, der Föhn entwertet sie; die Menge bleibt gleich (Abschnitt 5).</p>"
               + f'<h2>Aufgabe 7 {opt}</h2><p><b>a)</b> h = v² : (2 · g) = (9 m/s)² : (2 · 9,81 m/s²) ≈ ' + w(v_sp ** 2 / (2 * G), de(v_sp ** 2 / (2 * G), 1), "sprung", v=v_sp) + " m, also liegt er etwa " + w(v_sp ** 2 / (2 * G) + 1, de(v_sp ** 2 / (2 * G) + 1, 1), "sprung_hoehe", v=v_sp, start=1) + " m hoch. <b>b)</b> Bewegungsenergie, Spannenergie des Stabs, Lageenergie.</p>")
    return {"seite": "energieformen", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Blatt 2: Effizienz ════════════════

LINIEN = (("A", 10, 3), ("B", 30, 3), ("C", 20, 1))        # Name, Zeit in s, Energie in kJ


def abb_leistung(skala=1.0):
    a = Achsen(12, 5, 60, 34, 0, 30, 0, 4)
    t = a.gitter(5, 1, "Zeit in s", "Energie in kJ", xfein=1, yfein=0.2)
    for (name, T, E), farbe in zip(LINIEN, (VIOLETT, BLAU, ORANGE)):
        t.append(a.zug([(0, 0), (T, E)], farbe, 0.55, data_kurve="leistung-" + name))
        t.append(text(a.X(T) + 1.6, a.Y(E) - 0.8, name, 3.0, farbe, "start" if T < 30 else "end", fett=True))
    return svg(78, 47, t, skala, data_abb="leistung")


L_FZ, H_FZ = 600, 0.5
MESS = ((2, 330), (4, 190), (6, 140))                       # n, gemessene Zugkraft in N


def abb_eta(loesung=False, skala=1.0):
    a = Achsen(12, 5, 54, 34, 0, 7, 0, 100)
    t = a.gitter(1, 20, "tragende Seilstücke n", "Wirkungsgrad in %", yfein=5)
    if loesung:
        t += [a.punkt(n, 100 * L_FZ / (n * F), GRUEN, data_messpunkt=json.dumps([n, 100 * L_FZ / (n * F)])).replace('r="0.7"', 'r="1.1"') for n, F in MESS]
    return svg(70, 47, t, skala, data_abb="eta")


# Zwei Motoren wie auf der Seite: Spannung, Widerstand der Wicklung, Strom ohne Last; je 10 N Last 1 A mehr.
MOTOREN = {"A": (6, 2, 0.1), "B": (24, 1, 0.5)}


def eta_motor(name, last):
    U, R, I0 = MOTOREN[name]
    i = I0 + last / 10
    v = (U - R * i) / 10
    gleich(U * i, last * v + 10 * v * I0 + R * i * i, "Bilanz des Motors")
    return last * v / (U * i)


def abb_motoren(skala=1.0):
    a = Achsen(12, 5, 60, 40, 0, 50, 0, 100)
    t = a.gitter(10, 20, "Last F in N", "Wirkungsgrad in %", xfein=2, yfein=5)
    for name, farbe, bis, ort in (("A", ORANGE, 29, (18, 7)), ("B", BLAU, 50, (44, 4))):
        t.append(a.zug([(i / 4, 100 * eta_motor(name, i / 4)) for i in range(0, bis * 4 + 1)], farbe, 0.55, data_kurve="motor-" + name))
        t.append(text(a.X(ort[0]) + 1, a.Y(100 * eta_motor(name, ort[0]) + ort[1]), name, 3.0, farbe, "start", fett=True))
    return svg(76, 53, t, skala, data_abb="motoren")


LAMPE = (("Solarmodul", 20), ("Akku", 80), ("LED", 40))


def abb_kette(loesung=False, skala=1.0):
    a = Achsen(12, 5, 60, 40, 0, 4, 0, 100)
    t = a.gitter(1, 20, "", "Energie in J", yfein=5, xmarken=[])
    E = 100.0
    for i, (name, eta) in enumerate((("Sonnenlicht", 100), *LAMPE)):
        E *= eta / 100
        t.append(text(a.X(i + 0.5), a.Y(0) + 3.6, name, 2.5, SCHWARZ))
        if loesung or i == 0:
            t.append(kasten(a.X(i + 0.25), a.Y(E), a.X(0.5) - a.X(0), a.Y(0) - a.Y(E), GRUEN, HG, 0.3, 0, data_saeule=i))
    return svg(76, 50, t, skala, data_abb="kette")


P_L, R_L, SPANNUNGEN = 50, 8, (100, 200, 400)               # MW, Ω, kV


def blatt2():
    titel = "Effizienz"
    begriffe = ["Leistung", "Watt", "Geschwindigkeit", "Wirkungsgrad", "aufgewendeten", "Reibung", "Wicklung", "multipliziert", "schwächste", "Hochspannung", "Stromstärke", "Quadrat"]
    l1 = Lueckentext(["Die ", (18, "Leistung"), " sagt, wie viel Energie je Sekunde übertragen wird. Ihre Einheit heißt ", (12, "Watt"), ". Man kann sie auch als Kraft mal ", (28, "Geschwindigkeit"), " berechnen."], begriffe)
    l2 = Lueckentext(["Der ", (24, "Wirkungsgrad"), " vergleicht die genutzte mit der ", (28, "aufgewendeten"), " Energie."], begriffe)
    l3 = Lueckentext(["Bei kleiner Last geht viel Energie in die ", (18, "Reibung"), ", bei großer in die heiße ", (20, "Wicklung"), " des Motors."], begriffe)
    l4 = Lueckentext(["In einer Kette werden Wirkungsgrade ", (24, "multipliziert"), ". Am meisten lohnt es sich, die ", (22, "schwächste"), " Stufe zu verbessern."], begriffe)
    l5 = Lueckentext(["Mit ", (26, "Hochspannung"), " ist die ", (24, "Stromstärke"), " klein. Der Verlust wächst mit ihrem ", (16, "Quadrat"), "."], begriffe)
    Ma, ha, ta = 55, 6, 12
    F_m, v_m = 75, 36
    U3, I3, t3, m3, h3 = 6, 0.8, 5, 1.2, 1
    km = 12000
    tfz = ('<table data-tabelle="flaschenzug"><tr><th style="width: 40%">n</th>' + "".join(f'<td class="mitte">{n}</td>' for n, _ in MESS) + "</tr><tr><th>Zugkraft in N</th>" + "".join(f'<td class="mitte">{F}</td>' for _, F in MESS) + "</tr>"
           + leerzeile("Seilweg in m", 3) + leerzeile("aufgewendet in J", 3) + leerzeile("η in %", 3) + "</table>")
    ttr = '<table data-tabelle="leitung"><tr><th style="width: 34%">Spannung in kV</th>' + "".join(f'<td class="mitte">{U}</td>' for U in SPANNUNGEN) + "</tr>" + leerzeile("Stromstärke in A", 3) + leerzeile("Verlust in MW", 3) + leerzeile("Verlust in %", 3) + "</table>"
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5])
          + aufgabe(1, "Leistung", "sec-leistung",
                    '<div class="neben"><div>' + teil("a", "Lies in Abb. 1 ab: Welche Leistung gehört zu A, B und C?") + linien(2)
                    + teil("b", f"Petra ({Ma} kg) steigt in {ta} s eine {ha} m hohe Treppe hinauf. Wie groß ist ihre Leistung beim Heben?") + linien(2)
                    + teil("c", f"Ein Moped fährt gleichmäßig {v_m} km/h. Luft und Reifen bremsen mit {F_m} N. Welche Leistung ist an den Rädern nötig?") + linien(2)
                    + '</div><div style="flex: 0 0 70mm">' + figur(abb_leistung(0.88), "Abb. 1: übertragene Energie") + "</div></div>"
                    + teil("d", l1.blatt()))
          + aufgabe(2, "Der Wirkungsgrad eines Flaschenzugs", "sec-wirkungsgrad",
                    '<div class="neben"><div>' + teil("a", f"Thomas hebt {L_FZ} N um {de(H_FZ)} m und misst die Zugkraft. Fülle die Tabelle aus und trage η in Abb. 2 ein.") + tfz
                    + '</div><div style="flex: 0 0 66mm">' + figur(abb_eta(skala=0.92), "Abb. 2: Wirkungsgrad und Zahl der Seilstücke") + "</div></div>"
                    + spalten(teil("b", "Welche Zugkraft wäre bei n = 4 ohne Reibung und mit Rollen ohne Gewicht nötig?") + linien(3),
                              teil("c", "Warum sinkt η mit jeder Rolle? Warum nimmt man trotzdem mehr Rollen?") + linien(3))
                    + teil("d", l2.blatt()))
          + aufgabe(3, "Der Wirkungsgrad eines Elektromotors", "sec-motor",
                    '<div class="neben"><div>' + teil("a", f"Ein Motor hebt {de(m3)} kg in {t3} s um {h3} m. Gemessen: {U3} V und {de(I3)} A. Berechne den Wirkungsgrad.") + linien(3)
                    + teil("b", "Abb. 3 zeigt zwei andere Motoren. Welchen nimmst du für eine Last von 4 N, welchen für 30 N? Lies die Wirkungsgrade ab.") + linien(3)
                    + teil("c", "Bei welcher Last sind beide gleich gut?") + linien(1)
                    + '</div><div style="flex: 0 0 72mm">' + figur(abb_motoren(0.94), "Abb. 3: Motor A und Motor B") + "</div></div>"
                    + teil("d", l3.blatt())))
    merke = ('<div class="merke"><p><b>Merke:</b> P = ΔE : Δt = F · v. η = E<sub>genutzt</sub> : E<sub>aufgewendet</sub>, immer kleiner als 1. Motor: η = F · h : (U · I · t). '
             'Kette: η = η<sub>1</sub> · η<sub>2</sub> · … Leitung: I = P : U, P<sub>V</sub> = R · I².</p></div>')
    s2 = (aufgabe(4, "Eine Kette verbessern", "sec-kette",
                  '<div class="neben"><div>' + teil("a", "Eine Gartenlampe lädt tagsüber einen Akku mit einem Solarmodul: " + ", ".join(f"{n} {e} %" for n, e in LAMPE) + ". Zeichne in Abb. 4, wie viel von 100 J Sonnenlicht nach jeder Stufe übrig ist. Wie groß ist der Gesamtwirkungsgrad?") + linien(1)
                  + teil("b", "Eine Stufe lässt sich um 10 Prozentpunkte verbessern. Berechne den neuen Gesamtwirkungsgrad für jede der drei Möglichkeiten. Welche lohnt sich am meisten?") + linien(3)
                  + '</div><div style="flex: 0 0 72mm">' + figur(abb_kette(skala=0.94), "Abb. 4: was von 100 J übrig bleibt") + "</div></div>"
                  + teil("c", l4.blatt()))
          + aufgabe(5, "Transport elektrischer Energie", "sec-transport",
                    teil("a", f"Ein Windpark liefert {P_L} MW. Die Leitung zur Stadt hat {R_L} Ω. Berechne Stromstärke und Verlust für drei Spannungen.") + ttr
                    + spalten(teil("b", "Was geschieht mit dem Verlust, wenn sich die Spannung verdoppelt? Begründe.") + linien(2),
                              teil("c", "Welches Gerät setzt die Spannung am Kraftwerk herauf und vor der Stadt herunter?") + linien(1))
                    + teil("d", l5.blatt()))
          + merke
          + aufgabe(6, "Finde den Fehler", "sec-leistung sec-wirkungsgrad sec-motor sec-kette sec-transport",
                    spalten(teil("a", "Thomas: „Ich bin 2 min mit 500 W gesprintet, du bist nur 1 h mit 100 W gefahren. Ich habe mehr Energie übertragen.“") + linien(2)
                            + teil("b", "Petra: „Mit dem Flaschenzug ziehe ich nur mit einem Viertel der Kraft. So spare ich Energie.“") + linien(1)
                            + teil("c", "Michael: „Wenn ein Motor am meisten leistet, ist auch sein Wirkungsgrad am besten.“") + linien(2),
                            teil("d", "Caroline: „Die neue Lampe hat 10 W statt 60 W. Dann darf sie 24 h brennen statt 3 h, ich spare trotzdem.“") + linien(2)
                            + teil("e", "Johannes: „P = U² : R. Mit Hochspannung wird die Leitung also besonders heiß.“") + linien(2)))
          + aufgabe(7, "Energie von der Sonne", "sec-sonne",
                    teil("a", f"Ein Auto fährt {punkt(km)} km im Jahr. Mit Biodiesel reicht 1 ha (10.000 m²) für 33.000 km, mit Solarstrom für 4.000.000 km. Wie viel Fläche braucht es jeweils?") + linien(2)
                    + teil("b", "Nenne einen Vorteil, den Biodiesel trotzdem hat.") + linien(1), optional=True)
          + nachschlagen([
              ("Lernpfad „Effizienz“, Abschnitte 1 bis 3", "– Treppe und Energie-Zeit-Diagramm, Flaschenzug mit Reibung, Elektromotor unter Last", None),
              ("Abschnitte 4 bis 6", "– drei Antriebe als Kette, Fernleitung; optional Energie von der Sonne", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    opt = TA.OPTIONAL
    p1 = "; ".join(f"{n}: {punkt(1000 * E)} J : {T} s = " + w(1000 * E / T, de(1000 * E / T, 0), "steigung", linie=n) + " W" for n, T, E in LINIEN)
    k2 = ("<table><tr><th>n</th>" + "".join(f"<th>{n}</th>" for n, _ in MESS) + "</tr>"
          + zeile("Seilweg in m", [w(n * H_FZ, de(n * H_FZ), "seilweg", n=n, h=H_FZ) for n, _ in MESS]) + zeile("aufgewendet in J", [w(F * n * H_FZ, de(F * n * H_FZ), "seilarbeit", n=n, h=H_FZ, F=F) for n, F in MESS])
          + zeile("η in %", [w(100 * L_FZ / (n * F), de(100 * L_FZ / (n * F), 1), "eta_zug", n=n, F=F, last=L_FZ) for n, F in MESS]) + "</table>")
    el, nutz = U3 * I3 * t3, m3 * G * h3
    ges = lambda i: math.prod((e + (10 if i == j else 0)) / 100 for j, (_, e) in enumerate(LAMPE)) * 100     # noqa: E731
    gleich(ges(-1), 6.4, "Lampe")
    besser = "; ".join(f"{n} {e + 10} %: " + w(ges(i), de(ges(i), 1), "kette", stufe=n) + " %" for i, (n, e) in enumerate(LAMPE))
    strom = {U: P_L * 1000 / U for U in SPANNUNGEN}
    k5 = ("<table><tr><th>Spannung in kV</th>" + "".join(f"<th>{U}</th>" for U in SPANNUNGEN) + "</tr>" + zeile("Stromstärke in A", [w(strom[U], de(strom[U], 0), "leitungsstrom", P=P_L, U=U) for U in SPANNUNGEN])
          + zeile("Verlust in MW", [w(R_L * strom[U] ** 2 / 1e6, de(R_L * strom[U] ** 2 / 1e6, 3), "verlust", P=P_L, U=U, R=R_L) for U in SPANNUNGEN]) + zeile("Verlust in %", [w(R_L * strom[U] ** 2 / 1e4 / P_L, de(R_L * strom[U] ** 2 / 1e4 / P_L), "verlust_anteil", P=P_L, U=U, R=R_L) for U in SPANNUNGEN]) + "</table>")
    a4, b4, b30 = (100 * eta_motor(n, x) for n, x in (("A", 4), ("B", 4), ("B", 30)))
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> {p1}. <b>b)</b> P = 55 kg · 9,81 N/kg · 6 m : 12 s ≈ " + w(Ma * G * ha / ta, de(Ma * G * ha / ta, 0), "treppe", m=Ma, h=ha, t=ta) + " W. <b>c)</b> 36 km/h = 10 m/s; P = 75 N · 10 m/s = " + w(F_m * v_m / 3.6, de(F_m * v_m / 3.6, 0), "fahren", F=F_m, kmh=v_m) + f" W. <b>d)</b> {l1.loesung()}.</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div>' + k2 + "<p>Genutzt sind immer 600 N · 0,5 m = " + w(L_FZ * H_FZ, "300", "genutzt", last=L_FZ, h=H_FZ) + " J. <b>b)</b> 600 N : 4 = " + w(L_FZ / 4, "150", "ideal", last=L_FZ, n=4)
               + f" N. <b>c)</b> Jede Rolle reibt, und die losen Rollen werden mitgehoben. Dafür braucht man weniger Kraft; ohne Flaschenzug könnte man schwere Lasten gar nicht heben. <b>d)</b> {l2.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_eta(True, 0.64), "Der Wirkungsgrad sinkt.") + "</div></div>"
               + "<h2>Aufgabe 3</h2><p><b>a)</b> Zugeführt: 6 V · 0,8 A · 5 s = " + w(el, de(el), "elektrisch", U=U3, I=I3, t=t3) + " J. Genutzt: 1,2 kg · 9,81 N/kg · 1 m ≈ " + w(nutz, de(nutz, 1), "last_motor", m=m3, h=h3) + " J. η = 11,8 J : 24 J ≈ " + w(100 * nutz / el, de(100 * nutz / el, 0), "eta_motor", U=U3, I=I3, t=t3, m=m3, h=h3)
               + " %. <b>b)</b> Für 4 N Motor A (etwa " + w(a4, de(a4, 0), "kurve", motor="A", F=4) + " %, B nur " + w(b4, de(b4, 0), "kurve", motor="B", F=4) + " %). Für 30 N Motor B (etwa " + w(b30, de(b30, 0), "kurve", motor="B", F=30) + " %); A kann so viel gar nicht heben. <b>c)</b> Bei etwa " + w(9, "9", "schnitt") + f" N. <b>d)</b> {l3.loesung()}.</p>"
               + '<h2>Aufgabe 4</h2><div class="neben"><div><p><b>a)</b> 20 J, 16 J, 6,4 J: 0,2 · 0,8 · 0,4 = 0,064 = ' + w(ges(-1), de(ges(-1), 1), "kette", stufe="") + f" %. <b>b)</b> {besser}. Am meisten bringt das Solarmodul, die schwächste Stufe: anderthalbmal so viel Licht. "
               + f"<b>c)</b> {l4.loesung()}.</p></div>" + '<div style="flex: 0 0 46mm">' + figur(abb_kette(True, 0.6), "Was von 100 J übrig bleibt") + "</div></div>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div style="flex: 0 0 84mm">' + k5 + f"</div><div><p><b>b)</b> Er sinkt auf ein Viertel: Die Stromstärke halbiert sich, und sie steht im Quadrat. <b>c)</b> Der Transformator. <b>d)</b> {l5.loesung()}.</p></div></div>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Thomas: 500 W · 120 s = " + w(60, "60", "energie_kj", P=500, min=2) + " kJ, der andere 100 W · 3600 s = " + w(360, "360", "energie_kj_h", P=100, h=1) + " kJ. Es kommt auch auf die Zeit an (Abschnitt 1). <b>b)</b> Der Seilweg ist viermal so lang, und durch Reibung braucht man sogar mehr Energie (Abschnitt 2). "
               + "<b>c)</b> Am besten ist er bei kleinerer Last; bei größter Leistung wird die Wicklung heiß (Abschnitt 3). <b>d)</b> Neu 10 W · 24 h = " + w(240, "240", "wh", P=10, h=24) + " Wh, alt 60 W · 3 h = " + w(180, "180", "wh", P=60, h=3) + " Wh am Tag. Sie braucht mehr als vorher (Abschnitt 4). "
               + "<b>e)</b> U müsste hier die Spannung sein, die an der Leitung selbst abfällt. Mit P<sub>V</sub> = R · I² sieht man: Hochspannung heißt kleiner Strom, wenig Wärme (Abschnitt 5).</p>"
               + f'<h2>Aufgabe 7 {opt}</h2><p><b>a)</b> Biodiesel: 12.000 : 33.000 · 10.000 m² ≈ ' + w(km / 33000 * 10000, de(km / 33000 * 10000, 0), "flaeche", km=km, ha=33000) + " m². Solarstrom: 12.000 : 4.000.000 · 10.000 m² = " + w(km / 4e6 * 10000, de(km / 4e6 * 10000, 0), "flaeche", km=km, ha=4000000) + " m². <b>b)</b> Er lässt sich lagern und schnell tanken; nebenbei entsteht Tierfutter.</p>")
    return {"seite": "effizienz", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-eb{k}.html", b["seiten"], False), (f"arbeitsblatt-eb{k}-loesung.html", [b["loesung"]], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "eb-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
