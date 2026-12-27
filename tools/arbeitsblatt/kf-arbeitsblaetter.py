#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Kosmos und Forschung“ (Physik, Klasse 9, zwei Seiten).

Derselbe Bauplan wie bei „Spannung und Induktion“ (si-arbeitsblaetter.py): ein Arbeitsblatt über zwei Seiten DIN A4 hoch, zu
„Ein Blick ins Universum“ über drei (Weg der Erkenntnis, Recherchieren und Vorstellen), mit zweiseitigem Lösungsblatt —
Fachbegriffe zum Einsetzen, eine nummerierte Aufgabe zu jedem Abschnitt der Seite mit Abbildungen, Tabellen und
Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern aus den Achtung-Kästen und Hinweise zum
Nachschlagen im Lernpfad — und ein Lösungsblatt. Die Aufgaben zu den optionalen Abschnitten der zweiten Seite
(Urknall, Weltbilder) stehen gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py. Jede Zahl einer Lösung entsteht hier aus den Angaben der
Aufgabe, trägt sie als data-Attribute (w()) und wird von tests/physik/test-kf-arbeitsblaetter.js auf eigenem Weg nachgerechnet;
die Figuren entstehen aus denselben Zahlen. Sinus und Kosinus (Klasse 10) kommen nicht vor: Der helle Anteil eines
Breitenkreises und der beleuchtete Boden sind angegeben.

    python3 kf-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-kf<k>[-loesung].html und kf-blaetter.txt
    node blatt.js kf                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import math
import pathlib
import sys

from mischen import auswahl

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-9/kosmos-und-forschung"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)
de, w, dokument, begriffe_kasten, aufgabe, bruch, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.bruch, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE
VIOLETT, GELB, DUNKEL = "#6d28d9", "#fdeeb8", "#6b7688"
f = TA.f

D_SONNE, D_MOND, AE, C, LJ_BIO = 1392700, 3474, 149.6, 300000, 9.47
rad = math.radians


def gleich(a, b, was, eps=1e-9):
    assert abs(a - b) < eps, f"{was}: {a} statt {b}"


def gross(x, st=0):
    """Mit Tausenderpunkten ab fünf Stellen (3474, aber 12.104) — wie auf den Seiten."""
    s = f"{x:,.{st}f}".replace(",", " ").replace(".", ",").replace(" ", ".")
    return s if abs(x) >= 10000 else s.replace(".", "")


def pfad(d, fuell, rand="none", breite=0.2, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<path d="{d}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"{a}/>'


def vieleck(punkte, fuell, rand="none", breite=0.2, deckung=1, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<polygon points="{" ".join(f"{x:.3f},{y:.3f}" for x, y in punkte)}" fill="{fuell}" fill-opacity="{deckung}" stroke="{rand}" stroke-width="{f(breite)}"{a}/>'


# ════════════════ Blatt 1: Die Erde ════════════════

def anteil(phi, d):
    """Anteil des Breitenkreises φ im Licht in Prozent, auf eine Stelle wie auf der Seite."""
    return round(100 * math.acos(-math.tan(rad(phi)) * math.tan(rad(d))) / math.pi, 1)


# Monatszahl der Tage auf der Achse (21. Juni = 6,7 …) und δ wie auf der Seite.
TAGE = [("20. Januar", 1.65, -20.1), ("21. März", 3.68, 0), ("21. Mai", 5.68, 20.1), ("21. Juni", 6.7, 23.4), ("23. Juli", 7.74, 20.1), ("23. September", 9.77, 0), ("22. November", 11.73, -20.1), ("21. Dezember", 12.68, -23.4)]


def kurz(tag):
    """„20. Januar“ → „20. 1.“: Mit Buchstaben abgekürzt läse sich der Januar wie ein Vorname (tests/test-namen.js)."""
    t, m = tag.split()
    return f"{t} {['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'].index(m) + 1}."


def abb_taglaenge(punkte=False, skala=1.0):
    a = Achsen(12, 4.5, 66, 36, 1, 13, 0, 24)
    t = a.gitter(1, 4, "Monat (1 = Anfang Januar)", "Taglänge in h", yfein=1, xmarken=list(range(1, 14)))
    if punkte:
        for _, m, d in TAGE:
            h = 24 * anteil(50, d) / 100
            t.append(a.punkt(m, h, ORANGE, data_messpunkt=json.dumps([m, round(h, 2)])))
    return svg(82, 49, t, skala, data_abb="taglaenge")


def abb_boden(skala=1.0):
    """Dasselbe Lichtbündel am 21. Juni und am 21. Dezember bei 54° Nord; 1 m sind 8 mm."""
    m, yb = 8.0, 30.0
    t = [linie(2, yb, 83.5, yb, GRUEN, 0.3)]
    for x0, h, name in ((34, 12.6, "21. Dezember"), (73.5, 59.4, "21. Juni")):      # Juni rechts: sonst kreuzen sich die Bündel
        L = 1 / math.sin(rad(h))
        ux, uy = -math.cos(rad(h)), -math.sin(rad(h))
        lang = 28 if h > 30 else 33
        p = [(x0, yb), (x0 + L * m, yb), (x0 + L * m + ux * lang, yb + uy * lang), (x0 + ux * lang, yb + uy * lang)]
        t.append(vieleck(p, GELB, "#d9a514", 0.2, data_flaeche=name))
        t.append(linie(x0, yb, x0 + L * m, yb, ORANGE, 0.8, data_rolle="boden-" + name.split()[1], data_wert=f"{round(L, 2)}"))
        t.append(text(x0 + L * m / 2, yb + 4.4, name, 2.4, SCHWARZ))
    return svg(84, 37, t, skala, data_abb="boden")


def scheibe(x, y, r, winkel, leer=False):
    """Der Mond, wie man ihn von Deutschland aus sieht; winkel = 0 ist Neumond."""
    if leer:
        return kreis(x, y, r, "#ffffff", GRAU, 0.25)
    t = kreis(x, y, r, DUNKEL, GRAU, 0.25)
    if winkel % 360:
        c, zu = math.cos(rad(winkel)), winkel < 180
        t += pfad(f"M {f(x)} {f(y - r)} A {f(r)} {f(r)} 0 0 {1 if zu else 0} {f(x)} {f(y + r)} A {f(abs(c) * r)} {f(r)} 0 0 {0 if (c > 0) == zu else 1} {f(x)} {f(y - r)} Z", GELB)
    return t


def abb_mond(loesung=False, skala=1.0):
    """Oben die Umlaufbahn von oben mit den Stellungen A bis D, darunter vier Scheiben zum Ausmalen."""
    mx, my, B = 32, 21, 15
    t = [pfeil(2, my + y, 9, my + y, ORANGE, 0.35, 1.6) for y in (-10, 0, 10)]
    t.append(text(2, 4, "Sonnenlicht", 2.3, ORANGE, "start"))
    t.append(f'<circle cx="{mx}" cy="{my}" r="{B}" fill="none" stroke="{HELLGRAU}" stroke-width="0.25" stroke-dasharray="1 1"/>')
    t.append(pfad(f"M {mx} {my - 3} A 3 3 0 0 0 {mx} {my + 3} Z", GELB, GRAU, 0.15))
    t.append(pfad(f"M {mx} {my - 3} A 3 3 0 0 1 {mx} {my + 3} Z", DUNKEL, GRAU, 0.15))
    t.append(text(mx, my + 6.2, "Erde", 2.2, GRAU))
    for k, name in enumerate("ABCD"):
        a = rad(180 + 90 * k)            # Neumond links, Umlauf gegen den Uhrzeigersinn
        x, y = mx + B * math.cos(a), my - B * math.sin(a)
        t.append(pfad(f"M {f(x)} {f(y - 1.9)} A 1.9 1.9 0 0 0 {f(x)} {f(y + 1.9)} Z", GELB, GRAU, 0.15))
        t.append(pfad(f"M {f(x)} {f(y - 1.9)} A 1.9 1.9 0 0 1 {f(x)} {f(y + 1.9)} Z", DUNKEL, GRAU, 0.15))
        t.append(linie(x, y - 0.1, x, y + 0.1, GRAU, 0.1, data_rolle=f"stellung-{name}", data_wert=str(90 * k)))
        t.append(text(x + (4 if k in (1, 2, 3) else -0.2), y + (0.8 if k else -3), name, 2.8, BLAU, fett=True))
    for k, name in enumerate("ABCD"):
        x = 9 + 15.3 * k
        t.append(scheibe(x, 48, 4.6, 90 * k, not loesung))
        t.append(text(x, 56.2, name, 2.6, BLAU, fett=True))
    return svg(64, 58, t, skala, data_abb="mond")


def abb_schatten(loesung=False, skala=1.0):
    """Sonne, Mond und Erde als Kreise (nicht maßstäblich). Auf dem Lösungsblatt die Randstrahlen: Tangenten an beide Kreise."""
    S, R, M, r, xe, y = 12.0, 9.0, 53.0, 3.0, 67.0, 13.0
    D = M - S
    t = []
    for art, summe, farbe, deck in (("halb", R + r, "#9aa4b1", 0.55), ("kern", R - r, "#2b3444", 1)):
        a = math.asin(summe / D)          # Winkel des Randstrahls gegen die Achse
        # Berührpunkt am oberen Rand des Mondes und Lauf bis zur Erde.
        vz = 1 if art == "halb" else -1
        bx, by = M - vz * r * math.sin(a) * 1.0, r * math.cos(a)
        ende = by + vz * math.tan(a) * (xe - bx)
        if art == "kern":
            spitze = bx + by / math.tan(a)
            assert spitze > xe, "Kernschatten reicht nicht bis zur Erde"
        if loesung:
            t.append(vieleck([(bx, y - by), (xe, y - ende), (xe, y + ende), (bx, y + by)], farbe, "none", 0, deck, data_flaeche=art))
            vx = S + R * math.sin(a)          # Berührpunkt an der Sonne: für den Halbschatten auf der anderen Seite
            vy = R * math.cos(a)
            for s_ in (1, -1):
                t.append(linie(vx, y - s_ * (vy if art == "kern" else -vy), xe, y - s_ * ende, ORANGE, 0.18))
    t.append(kreis(S, y, R, "#fbd75b", "#d9a514", 0.25))
    t.append(kreis(M, y, r, "#cfd6df", GRAU, 0.25))
    t.append(f'<path d="M {xe + 26 - math.sqrt(26 ** 2 - 11.5 ** 2):.2f} 1.5 A 26 26 0 0 0 {xe + 26 - math.sqrt(26 ** 2 - 11.5 ** 2):.2f} {2 * y - 1.5:.2f}" fill="none" stroke="{BLAU}" stroke-width="0.6"/>')
    t.append(text(S, y + 0.9, "Sonne", 2.4, SCHWARZ))
    t.append(text(M, y + 6.4, "Mond", 2.4, SCHWARZ))
    t.append(text(xe + 3, y + 0.9, "Erde", 2.4, BLAU, "start"))
    return svg(78, 26, t, skala, data_abb="schatten")


def blatt1():
    titel = "Die Erde – ein Planet im Sonnensystem"
    begriffe = ["Achse", "Jahr", "Astronomische Einheit", "Breitenkreis", "Nordhalbkugel", "Mittagshöhe", "Fläche", "Neumond", "Vollmond", "Kernschatten", "Halbschatten", "Mondbahn"]
    l1 = Lueckentext(["Die Erde dreht sich in 24 Stunden einmal um ihre ", (14, "Achse"), " und läuft in einem ", (12, "Jahr"), " um die Sonne. Ihr mittlerer Abstand zur Sonne heißt ",
                      (34, "Astronomische Einheit"), "."], begriffe)
    l2 = Lueckentext(["Im Juni ist die ", (24, "Nordhalbkugel"), " zur Sonne geneigt. Von jedem ", (22, "Breitenkreis"), " im Norden liegt dann der größere Teil im Licht."], begriffe)
    l3 = Lueckentext(["Wie hoch die Sonne mittags steht, sagt die ", (22, "Mittagshöhe"), ". Je tiefer sie steht, desto größer ist die ", (14, "Fläche"), ", auf die sich ihr Licht verteilt."], begriffe)
    l4 = Lueckentext(["Bei ", (18, "Neumond"), " steht der Mond zwischen Sonne und Erde, bei ", (18, "Vollmond"), " der Sonne gegenüber."], begriffe)
    l5 = Lueckentext(["Im ", (22, "Kernschatten"), " ist die Sonne ganz verdeckt, im ", (22, "Halbschatten"), " nur teilweise. Finsternisse sind selten, weil die ", (18, "Mondbahn"), " geneigt ist."], begriffe)
    e1, t1 = 78, 25
    phi3 = 54
    h_j, h_d = 90 - (phi3 - 23.4), 90 - (phi3 + 23.4)
    b_j, b_d = round(1 / math.sin(rad(h_j)), 2), round(1 / math.sin(rad(h_d)), 2)
    a5, xa, xb = 149.2, 360, 395
    tab2 = ('<table data-tabelle="taglaenge"><tr><th>Tag</th>' + "".join(f'<td class="mitte">{kurz(n)}</td>' for n, _, _ in TAGE) + "</tr>"
            '<tr><th>Anteil im Licht</th>' + "".join(f'<td class="mitte">{de(anteil(50, d), 1)} %</td>' for _, _, d in TAGE) + "</tr>"
            '<tr><th>Taglänge in h</th>' + '<td class="leer"></td>' * len(TAGE) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5])
          + aufgabe(1, "Tag und Jahr", "sec-umlauf",
                    teil("a", l1.blatt())
                    + teil("b", f"Der Mars ist heute {e1} Millionen km von der Erde entfernt. Wie viele Sekunden braucht ein Funkspruch (300.000 km/s) bis zu ihm? Wie viele Minuten sind das?") + linien(2)
                    + teil("c", f"Das Signal einer Sonde ist {t1} Minuten unterwegs. Wie weit ist sie entfernt (in Millionen km)?") + linien(2))
          + aufgabe(2, "Jahreszeiten", "sec-jahreszeiten",
                    "<p>Die Tabelle zeigt, welcher Teil des 50. Breitenkreises (Mainz) im Licht liegt.</p>" + tab2
                    + '<div class="neben"><div>'
                    + teil("a", "Berechne die Taglängen und trage sie in Abb. 1 ein. Verbinde die Punkte zu einer glatten Kurve.")
                    + teil("b", "Wann ist der längste Tag, wann sind Tag und Nacht gleich lang?") + linien(2)
                    + teil("c", "Wie sieht die Kurve für einen Ort bei 50° Süd aus? Begründe.") + linien(2)
                    + teil("d", l2.blatt())
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_taglaenge(), "Abb. 1: Taglänge in Mainz") + "</div></div>")
          + aufgabe(3, "Flach oder steil", "sec-einstrahlung",
                    '<div class="neben"><div>'
                    + f"<p>Kiel liegt bei {phi3}° Nord. Am 21. Juni ist δ = 23,4°, am 21. Dezember δ = −23,4°. Abb. 2 zeigt ein Lichtbündel mit 1000 W und 1 m² Querschnitt an beiden Tagen mittags.</p>"
                    + teil("a", "Berechne beide Mittagshöhen.") + linien(2)
                    + '</div><div style="flex: 0 0 84mm">' + figur(abb_boden(), "Abb. 2: 1 m sind 8 mm") + "</div></div>"
                    + teil("b", f"Das Bündel beleuchtet im Juni {de(b_j)} m² Boden, im Dezember {de(b_d)} m². Wie viele Watt kommen auf jeden Quadratmeter? Wievielmal so viel ist es im Juni?") + linien(2)
                    + teil("c", l3.blatt()))
          + '<div class="merke"><p><b>Merke:</b> Lichtlaufzeit = Entfernung : 300.000 km/s. Taglänge = 24 h · Anteil des Breitenkreises im Licht. Mittagshöhe = 90° − (φ&nbsp;−&nbsp;δ) mit der Breite φ (Nord) und dem Winkel δ, um den die Nordhalbkugel zur Sonne geneigt ist. '
          'Leistung je m² = 1000 W : beleuchtete Bodenfläche. Von Neumond zu Neumond: 29,5 Tage. Kernschatten: Länge = Durchmesser des Körpers · Abstand zur Sonne : (Durchmesser der Sonne − Durchmesser des Körpers).</p></div>')
    s2 = (aufgabe(4, "Mondphasen", "sec-mondphasen",
                    '<div class="neben"><div>'
                    + teil("a", "Abb. 3 zeigt den Mond von oben in vier Stellungen. Male unten aus, was man in Deutschland jeweils vom Mond sieht (dunkle Teile schraffieren), und schreibe die Namen der Phasen dazu.") + linien(2)
                    + teil("b", "Von Neumond zu Neumond vergehen 29,5 Tage. Wie viele Tage nach Neumond ist abnehmender Halbmond? Wie viele Tage vergehen von einem Vollmond bis zum übernächsten?") + linien(3)
                    + teil("c", "Warum ist der Halbmond nicht der Schatten der Erde?") + linien(2)
                    + teil("d", l4.blatt())
                    + '</div><div style="flex: 0 0 64mm">' + figur(abb_mond(), "Abb. 3: oben die Bahn, unten der Blick von uns") + "</div></div>")
          + aufgabe(5, "Sonnen- und Mondfinsternis", "sec-finsternisse",
                    '<div class="neben"><div>'
                    + teil("a", "Zeichne in Abb. 4 mit dem Lineal die Randstrahlen der Sonne am Mond vorbei bis zur Erde. Male den Kernschatten dunkel und den Halbschatten hell aus.")
                    + teil("b", l5.blatt())
                    + '</div><div style="flex: 0 0 78mm">' + figur(abb_schatten(), "Abb. 4: Sonnenfinsternis, nicht maßstäblich") + "</div></div>"
                    + teil("c", f"Der Mond (Durchmesser 3474 km) ist {de(a5, 1)} Millionen km von der Sonne (Durchmesser 1.392.700 km) entfernt. Wie lang ist sein Kernschatten (in Tausend km)?") + linien(3)
                    + teil("d", f"Einmal ist die Erdoberfläche {xa} Tausend km vom Mond entfernt, einmal {xb} Tausend km. Welche Finsternis ist total, welche ringförmig? Begründe.") + linien(2))
          + aufgabe(6, "Finde den Fehler", "sec-umlauf sec-jahreszeiten sec-einstrahlung sec-mondphasen sec-finsternisse",
                    teil("a", "Thomas sagt: „Im Sommer ist es warm, weil die Erde dann näher an der Sonne ist.“") + linien(2)
                    + teil("b", "Petra rechnet für 50° Nord am 21. Dezember: „Mittagshöhe = 90° − (50° − 23,4°) = 63,4°.“") + linien(2)
                    + teil("c", "Michael meint: „Bei jedem Neumond gibt es eine Sonnenfinsternis, denn der Mond steht zwischen Sonne und Erde.“") + linien(2)
                    + teil("d", "Caroline sagt: „Wird es Abend, ist die Erde auf ihrer Bahn um die Sonne weitergelaufen.“") + linien(2))
          + nachschlagen([
              ("Lernpfad „Die Erde – ein Planet im Sonnensystem“, Abschnitte 1 bis 3", "– Bahn und Drehung, Taglänge am Breitenkreis, Lichtbündel am Boden", None),
              ("Abschnitte 4 und 5", "– Mondphasen von oben und von uns aus; Schattenkegel mit Abstand und Höhe des Mondes", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    sek = e1 * 1e6 / C
    zeile = "".join(f"<td>{w(24 * anteil(50, d) / 100, de(24 * anteil(50, d) / 100, 1), 'taglaenge', p=anteil(50, d))}</td>" for _, _, d in TAGE)
    kopf = "".join(f"<th>{kurz(n)}</th>" for n, _, _ in TAGE)
    L5 = D_MOND * a5 * 1000 / (D_SONNE - D_MOND)
    assert xa < L5 < xb, "eine totale und eine ringförmige Finsternis"
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> {l1.loesung()}. <b>b)</b> 78.000.000 km : 300.000 km/s = " + w(sek, de(sek, 0), "laufzeit", e=e1) + " s = " + w(sek / 60, de(sek / 60, 1), "laufzeit_min", e=e1) + " min. "
               + f"<b>c)</b> 300.000 km/s · 1500 s = 450.000.000 km = " + w(C * t1 * 60 / 1e6, de(C * t1 * 60 / 1e6, 0), "weg_licht", tmin=t1) + " Millionen km.</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><table><tr><th>Tag</th>' + kopf + "</tr><tr><th>≈ h</th>" + zeile + "</tr></table>"
               + "<p><b>b)</b> Am 21. Juni; am 21. März und am 23. September. <b>c)</b> Sie ist an der Linie für 12 h gespiegelt: Ist die Nordhalbkugel zur Sonne geneigt, ist die Südhalbkugel von ihr weg geneigt. "
               + f"<b>d)</b> {l2.loesung()}.</p></div>" + '<div style="flex: 0 0 60mm">' + figur(abb_taglaenge(True, 0.72), "Taglänge in Mainz") + "</div></div>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> Juni: 90° − ({phi3}° − 23,4°) = " + w(h_j, de(h_j, 1), "mittag", phi=phi3, d=23.4) + f"°; Dezember: 90° − ({phi3}° + 23,4°) = " + w(h_d, de(h_d, 1), "mittag", phi=phi3, d=-23.4) + "°. "
               + f"<b>b)</b> 1000 W : {de(b_j)} m² ≈ " + w(1000 / b_j, de(1000 / b_j, 0), "leistung", A=b_j) + f" W und 1000 W : {de(b_d)} m² ≈ " + w(1000 / b_d, de(1000 / b_d, 0), "leistung", A=b_d)
               + " W je m²; im Juni etwa " + w(b_d / b_j, de(b_d / b_j, 1), "verhaeltnis", A1=b_d, A2=b_j) + f"-mal so viel. <b>c)</b> {l3.loesung()}.</p>"
               + '<h2>Aufgabe 4</h2><div class="neben"><div><p><b>a)</b> A Neumond, B zunehmender Halbmond (rechte Seite hell), C Vollmond, D abnehmender Halbmond (linke Seite hell). '
               + "<b>b)</b> Drei Viertel von 29,5 Tagen: 0,75 · 29,5 = " + w(22.125, "22,125", "phase", T=29.5, m=3) + " ≈ 22 Tage; bis zum übernächsten Vollmond 2 · 29,5 = " + w(59, "59", "phase", T=29.5, m=8)
               + " Tage. <b>c)</b> Die dunkle Hälfte ist die Seite des Mondes, die nicht von der Sonne beleuchtet wird. In den Erdschatten kommt er nur bei Vollmond. "
               + f"<b>d)</b> {l4.loesung()}.</p></div>" + '<div style="flex: 0 0 42mm">' + figur(abb_mond(True, 0.64), "So sehen wir den Mond") + "</div></div>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>b)</b> ' + l5.loesung() + ". <b>c)</b> 3474 km · 149.200.000 km : (1.392.700 km − 3474 km) ≈ "
               + w(L5, de(L5, 0), "kernschatten", a=a5) + f" Tausend km. <b>d)</b> {xa} Tausend km: total, der Kernschatten reicht bis zur Erde. {xb} Tausend km: ringförmig, er endet vorher, und der Mond wirkt kleiner als die Sonne.</p></div>"
               + '<div style="flex: 0 0 57mm">' + figur(abb_schatten(True, 0.72), "dunkel: Kern-, hell: Halbschatten") + "</div></div>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Anfang Januar ist die Erde der Sonne am nächsten. Im Sommer sind die Tage lang, und das Licht trifft steil auf (Abschnitte 2 und 3). "
               + "<b>b)</b> Im Dezember ist δ = −23,4°: 90° − (50° + 23,4°) = " + w(16.6, "16,6", "mittag_c", m=50, q=-23.4) + "° (Abschnitt 3). "
               + "<b>c)</b> Der Mond steht meist über oder unter der Ebene der Erdbahn, sein Schatten geht an der Erde vorbei (Abschnitt 5). "
               + "<b>d)</b> Abend wird es, weil sich die Erde dreht. Der Umlauf dauert ein ganzes Jahr (Abschnitt 1).</p>")
    return {"seite": "erde", "titel": titel, "seiten": [s1, s2], "loesung": [loesung]}


# ════════════════ Blatt 2: Ein Blick ins Universum ════════════════

PLANETEN = [("Merkur", 57.9, 47.4), ("Venus", 108.2, 35.0), ("Erde", 149.6, 29.8), ("Mars", 228.0, 24.1), ("Jupiter", 778.5, 13.1)]


def abb_tempo(loesung=False, skala=1.0):
    """Bahngeschwindigkeit über dem Abstand von der Sonne; auf dem Lösungsblatt die fünf Planeten und Ceres."""
    a = Achsen(12, 4.5, 64, 36, 0, 800, 0, 50)
    t = a.gitter(100, 10, "Abstand von der Sonne in Millionen km", "Geschwindigkeit in km/s", xfein=50, yfein=2)
    if loesung:
        kurve = [(r, 29.8 * math.sqrt(149.6 / r)) for r in [55 + 7.45 * i for i in range(101)]]
        t.append(a.zug([(x, y) for x, y in kurve if x <= 800], BLAU, 0.35, data_kurve="tempo"))
        for n, r, v in PLANETEN:
            t.append(a.punkt(r, v, ROT, data_messpunkt=json.dumps([r, v])))
            t.append(text(a.X(r) + (1.4 if n != "Jupiter" else 1), a.Y(v) - (0.1 if n != "Jupiter" else 1.4), n, 2.1, ROT, "start" if n != "Jupiter" else "end"))
        t.append(linie(a.X(414), a.Y(0), a.X(414), a.Y(17.9), ORANGE, 0.3, "0.9 0.7", data_rolle="ceres", data_wert="414"))
    return svg(82, 49, t, skala, data_abb="tempo")


def abb_bahn(skala=1.0):
    """Drei Schüsse von Newtons Kanone, schrittweise gerechnet wie auf der Seite: 1 zu langsam, 2 Kreis, 3 entkommt."""
    GM, RE, R0 = 398600, 6371, 8871          # 2500 km hoch: So sind die drei Bahnen gut zu unterscheiden
    k, mx, my = 1 / 620, 24.0, 16.5
    t = [kreis(mx, my, RE * k, "#dbe7f8", BLAU, 0.25), text(mx, my + 0.9, "Erde", 2.4, BLAU), linie(mx, my - RE * k, mx, my - R0 * k, GRAU, 0.7)]
    for nr, v, dauer, farbe in ((1, 4.9, 9000, GRAU), (2, 6.7032, 8330, GRUEN), (3, 9.6, 9000, ROT)):
        x, y, vx, vy, h = 0.0, float(R0), v, 0.0, 2.0
        p, unten = [(x, y)], False
        for i in range(int(dauer / h)):
            r3 = math.hypot(x, y) ** 3
            ax, ay = -GM * x / r3, -GM * y / r3
            x += vx * h + ax * h * h / 2
            y += vy * h + ay * h * h / 2
            r3 = math.hypot(x, y) ** 3
            vx += (ax - GM * x / r3) * h / 2
            vy += (ay - GM * y / r3) * h / 2
            if i % 20 == 0:
                p.append((x, y))
            if math.hypot(x, y) <= RE:
                p.append((x, y))
                unten = True
                break
        assert unten == (nr == 1), f"Schuss {nr}"
        im = [(mx + a * k, my - b * k) for a, b in p if mx + a * k < 59 and my - b * k < 31]
        t.append(f'<polyline points="{" ".join(f"{f(a)},{f(b)}" for a, b in im)}" fill="none" stroke="{farbe}" stroke-width="0.4" data-kurve="schuss-{nr}"/>')
        q = im[-1] if nr != 2 else (mx - R0 * k, my)
        t.append(text(q[0] + (1.8 if nr != 2 else -2), q[1] + (0.6 if nr != 1 else 2.6), str(nr), 2.8, farbe, fett=True))
    return svg(62, 33, t, skala, data_abb="bahn")


# Weg einer Kugel in einer schrägen Rinne (Aufgabe 6): gemessen, also nicht ganz genau 10 · t².
ROLLEN = [(1, 10), (2, 41), (3, 89), (4, 161)]


def abb_hypothesen(loesung=False, skala=1.0):
    """Vier Messungen; auf dem Lösungsblatt dazu die Vorhersagen beider Hypothesen aus der ersten Messung."""
    a = Achsen(12, 4.5, 56, 40, 0, 5, 0, 180)
    t = a.gitter(1, 20, "Zeit in s", "Weg in cm", xfein=0.5, yfein=10)
    if loesung:
        y1 = ROLLEN[0][1]
        t.append(a.zug([(x / 20, y1 * x / 20) for x in range(0, 101)], ORANGE, 0.35, data_kurve="proportional"))
        t.append(a.zug([(x / 20, y1 * (x / 20) ** 2) for x in range(0, 85)], BLAU, 0.35, data_kurve="quadrat"))
        t.append(text(a.X(4.95), a.Y(56), "Thomas", 2.6, ORANGE, "end"))
        t.append(text(a.X(3.55), a.Y(150), "Petra", 2.6, BLAU, "end"))
    for x, y in ROLLEN:
        t.append(a.punkt(x, y, ROT, data_messpunkt=json.dumps([x, y])))
    return svg(74, 53, t, skala, data_abb="hypothesen")


def blatt2():
    titel = "Ein Blick ins Universum"
    begriffe = ["Hypothese", "widerlegt", "Theorie", "sachgerecht", "adressatengerecht", "Gesteinsplaneten", "Gasplaneten", "Eisriesen", "Gravitation", "Trägheit", "Lichtjahr", "Milchstraße", "Öffnung", "Weltraumteleskope", "Hauptzeit", "Supernova", "Weißer Zwerg"]
    l1 = Lueckentext(["Merkur, Venus, Erde und Mars sind ", (28, "Gesteinsplaneten"), ", Jupiter und Saturn ", (22, "Gasplaneten"), ", Uranus und Neptun ", (18, "Eisriesen"), "."], begriffe)
    l2 = Lueckentext(["Ein Satellit flöge wegen seiner ", (16, "Trägheit"), " geradeaus; die ", (20, "Gravitation"), " lenkt ihn zur Erde."], begriffe)
    l3 = Lueckentext(["Ein ", (18, "Lichtjahr"), " ist der Weg, den Licht in einem Jahr zurücklegt. Unsere Galaxie heißt ", (22, "Milchstraße"), "."], begriffe)
    l4 = Lueckentext(["Wie viel Licht ein Fernrohr sammelt, bestimmt seine ", (16, "Öffnung"), ". Strahlung, die die Lufthülle zurückhält, messen ", (32, "Weltraumteleskope"), "."], begriffe)
    l5 = Lueckentext(["Den größten Teil seines Lebens verbringt ein Stern in der ", (18, "Hauptzeit"), ". Bei der Sonne bleibt am Ende ein ", (22, "Weißer Zwerg"), "; schwere Sterne explodieren als ", (18, "Supernova"), "."], begriffe)
    l6 = Lueckentext(["Eine Vermutung, die man prüfen kann, heißt ", (20, "Hypothese"), ". Trifft ihre Vorhersage nicht ein, ist sie ", (18, "widerlegt"), ". Ein Modell, das viele Prüfungen bestanden hat, nennt man in der Physik ", (16, "Theorie"), "."], begriffe)
    l7 = Lueckentext(["Ein Vortrag ist ", (22, "sachgerecht"), ", wenn alles stimmt und belegt ist, und ", (32, "adressatengerecht"), ", wenn das Publikum ihn versteht."], begriffe)
    # Merkur und der vermutete Planet Vulkan: die Sätze stehen durcheinander, zugeordnet wird der Schritt.
    vulkan = [("Hypothese", "Ein unbekannter Planet innerhalb der Merkurbahn zieht am Merkur."), ("Ergebnis", "Niemand findet ihn. Man braucht eine andere Erklärung."),
              ("Beobachtung", "Die Bahn des Merkur dreht sich etwas schneller als berechnet."), ("Prüfung", "Jahrzehntelang sucht man bei Sonnenfinsternissen nach ihm."),
              ("Vorhersage", "Man müsste ihn manchmal vor der Sonne vorbeiziehen sehen.")]
    tab6a = '<table data-tabelle="vulkan">' + "".join(f'<tr><td style="text-align:left">{s}</td><td class="leer" style="width:42mm"></td></tr>' for _, s in vulkan) + "</table>"
    tab6b = ('<table data-tabelle="rollen"><tr><th>Zeit in s</th>' + "".join(f'<td class="mitte">{x}</td>' for x, _ in ROLLEN) + '</tr><tr><th>gemessen in cm</th>' + "".join(f'<td class="mitte">{y}</td>' for _, y in ROLLEN)
             + "</tr>" + "".join(f'<tr><th>{n}</th><td class="mitte">{ROLLEN[0][1]}</td><td class="leer"></td><td class="leer"></td><td class="leer"></td></tr>' for n in ("Thomas", "Petra")) + "</table>")
    tab7 = ('<table data-tabelle="recherche">' + "".join(f'<tr><th style="width:52mm;text-align:left">{z}</th><td class="leer"></td></tr>' for z in
            ["Thema und Leitfrage", "Quelle 1: Wer? Von wann?", "Quelle 2: Wer? Von wann?", "Der wichtigste Satz", "Eine Zahl und ein Vergleich dazu", "Woher weiß man das?", "Publikum und Form"]) + "</table>")
    v9, s9 = 900, 149600000
    cm = 10
    eins = D_SONNE / cm
    mod = [("Erde", 12756, 149.6), ("Mars", 6792, 228.0), ("Jupiter", 142984, 778.5)]
    tab1 = ('<table data-tabelle="modell"><tr><th>Planet</th><th>Durchmesser in km</th><th>Abstand in Mio. km</th><th>im Modell: Durchmesser in mm</th><th>im Modell: Abstand in m</th></tr>'
            + "".join(f'<tr><td>{n}</td><td class="mitte">{gross(d)}</td><td class="mitte">{de(r, 1)}</td><td class="leer"></td><td class="leer"></td></tr>' for n, d, r in mod) + "</table>")
    tab2 = ('<table data-tabelle="tempo"><tr><th>Planet</th>' + "".join(f'<td class="mitte">{n}</td>' for n, _, _ in PLANETEN) + "</tr>"
            '<tr><th>Mio. km</th>' + "".join(f'<td class="mitte">{de(r, 1)}</td>' for _, r, _ in PLANETEN) + "</tr>"
            '<tr><th>km/s</th>' + "".join(f'<td class="mitte">{de(v, 1)}</td>' for _, _, v in PLANETEN) + "</tr></table>")
    lj3, v3 = 25, 15
    rohr = [("Fernglas", 35), ("Schulteleskop", 140)]
    d4, a4 = 12104, 40
    sterne = [("A", 0.5, 0.05), ("B", 2, 20), ("C", 10, 5000)]
    tab5 = ('<table data-tabelle="sterne"><tr><th>Stern</th><th>Masse (Sonne = 1)</th><th>Leuchtkraft (Sonne = 1)</th><th>Hauptzeit</th><th>was am Ende bleibt</th></tr>'
            + "".join(f'<tr><td>{n}</td><td class="mitte">{de(m, 1)}</td><td class="mitte">{de(l)}</td><td class="leer"></td><td class="leer"></td></tr>' for n, m, l in sterne) + "</table>")
    g7, v7 = 300, 3300

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4, l5, l6, l7])
          + aufgabe(1, "Unser Sonnensystem im Maßstab", "sec-sonnensystem",
                    f"<p>In einem Modell ist die Sonne (Durchmesser 1.392.700 km) ein Ball mit {cm} cm Durchmesser.</p>"
                    + teil("a", "Für wie viele Kilometer steht 1 cm im Modell? Ergänze danach die Tabelle.") + linien(1) + tab1
                    + teil("b", l1.blatt()))
          + aufgabe(2, "Gravitation und Umlauf", "sec-gravitation",
                    '<div class="neben"><div>'
                    + teil("a", "Abb. 1 zeigt drei waagerechte Schüsse von einem sehr hohen Berg. Beschreibe, was mit den Kugeln 1, 2 und 3 geschieht. Welche war am schnellsten?") + linien(3)
                    + '</div><div style="flex: 0 0 62mm">' + figur(abb_bahn(), "Abb. 1: drei Schüsse ohne Luft") + "</div></div>"
                    + teil("b", l2.blatt()) + tab2
                    + '<div class="neben"><div>'
                    + teil("c", "Trage die fünf Planeten in Abb. 2 ein und verbinde sie zu einer glatten Kurve. Was fällt auf?") + linien(2)
                    + teil("d", "Der Zwergplanet Ceres ist 414 Millionen km von der Sonne entfernt. Lies ab, wie schnell er ungefähr ist.") + linien(1)
                    + teil("e", "Der Mond läuft in 27,3 Tagen auf einem Kreis mit dem Radius 384.400 km um die Erde. Wie schnell ist er (in km/s)?") + linien(2)
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_tempo(), "Abb. 2: Abstand und Geschwindigkeit") + "</div></div>")
          + aufgabe(3, "Lichtjahre", "sec-lichtjahr",
                    teil("a", l3.blatt())
                    + teil("b", f"Der Stern Wega ist {lj3} Lichtjahre entfernt, 1 Lj ≈ 9,47 Billionen km. Wie viele Billionen km sind das? Wie viele Jahre bräuchte eine Raumsonde mit {v3} km/s (Licht: 300.000 km/s)?") + linien(2))
          + '<div class="merke"><p><b>Merke:</b> Im Modell werden alle Längen durch dieselbe Zahl geteilt. Bahngeschwindigkeit v = 2 · π · r : Umlaufzeit. 1 Lj ≈ 9,47 Billionen km ist eine Länge. '
          'Doppelter Durchmesser der Öffnung: viermal so viel Licht. Hauptzeit = 10 Milliarden Jahre · Masse : Leuchtkraft (Sonne = 1).</p></div>')
    s2 = (aufgabe(4, "Fernrohre und gute Quellen", "sec-teleskope",
                    teil("a", f"Die Pupille ist im Dunkeln 7 mm weit, ein Fernglas hat {rohr[0][1]} mm Öffnung, ein Schulteleskop {rohr[1][1]} mm. Wievielmal so viel Licht wie das Auge sammeln sie?") + linien(2)
                    + teil("b", f"Im Netz steht: „Die Venus ist heute so groß wie der Vollmond!“ Die Venus hat {gross(d4)} km Durchmesser und ist mindestens {a4} Millionen km entfernt, der Mond hat 3474 km und ist 384.400 km entfernt. Wievielmal so groß wirkt der Mond? Stimmt die Meldung?") + linien(3)
                    + teil("c", "Nenne zwei Fragen, mit denen du eine solche Meldung prüfst, ohne zu rechnen.") + linien(1)
                    + teil("d", l4.blatt()))
          + aufgabe(5, "Das Leben der Sterne", "sec-sterne",
                    teil("a", "Bei der Sonne dauert die Hauptzeit 10 Milliarden Jahre. Ergänze die Tabelle.") + tab5
                    + teil("b", "Warum lebt Stern C am kürzesten, obwohl er am meisten Brennstoff hat?") + linien(2)
                    + teil("c", l5.blatt()))
          + aufgabe(6, "Wie Physik zu Wissen kommt", "sec-erkenntnis",
                    teil("a", l6.blatt())
                    + teil("b", "Merkur und der Planet Vulkan: Schreibe zu jedem Satz, welcher Schritt das ist. Zur Auswahl stehen: " + auswahl([s for s, _ in vulkan]) + ".") + tab6a
                    + '<div class="neben"><div>'
                    + teil("c", f"Eine Kugel rollt aus der Ruhe eine Rinne hinunter, nach 1 s ist sie {ROLLEN[0][1]} cm weit. Thomas vermutet: Der Weg ist proportional zur Zeit. Petra vermutet: Der Weg wächst mit dem Quadrat der Zeit. Berechne aus der ersten Messung beide Vorhersagen und trage sie in Abb. 3 ein.") + tab6b
                    + teil("d", "Welche Hypothese ist widerlegt? Was sagt die andere für 5 s voraus?") + linien(2)
                    + '</div><div style="flex: 0 0 74mm">' + figur(abb_hypothesen(), "Abb. 3: vier Messungen") + "</div></div>"))
    s3 = (aufgabe(7, "Recherchieren und vorstellen", "sec-vorstellen",
                    teil("a", l7.blatt())
                    + teil("b", f"Für einen Vortrag vor Großeltern: Wie viele Jahre würde ein Flug zur Sonne (149,6 Millionen km) ohne Pause dauern, wenn das Flugzeug {v9} km/h schnell ist? Schreibe den Satz auf, den du sagen würdest.") + linien(3)
                    + teil("c", "Schreibe für eine Grundschulklasse um: „Beim Transit eines Exoplaneten sinkt der gemessene Lichtstrom des Sterns um etwa 1 %.“") + linien(2)
                    + teil("d", "Dein Rechercheauftrag: Wähle im Lernpfad (Abschnitt 7) ein Thema und ein Publikum, suche zwei Quellen, die nicht voneinander abgeschrieben haben, und fülle die Karte aus.") + tab7)
          + aufgabe(8, "Finde den Fehler", "sec-sonnensystem sec-gravitation sec-lichtjahr sec-teleskope sec-sterne sec-erkenntnis sec-vorstellen",
                    teil("a", "Johannes sagt: „In der Raumstation schwebt man, weil es dort keine Gravitation gibt.“") + linien(1)
                    + teil("b", "Simone meint: „Ein Lichtjahr ist die Zeit, die das Licht bis zu einem Stern braucht.“") + linien(1)
                    + teil("c", "Thomas rechnet: „20 cm Öffnung statt 10 cm, also doppelt so viel Licht.“") + linien(1)
                    + teil("d", "Petra sagt: „Am Ende explodiert die Sonne und wird ein Schwarzes Loch.“") + linien(1)
                    + teil("e", "Caroline sagt: „Newtons Theorie der Gravitation ist nur eine Theorie, also bloß eine Vermutung.“") + linien(1)
                    + teil("f", "Michael schreibt für ein Plakat: „Schwarze Löcher saugen wie ein Staubsauger alles im Weltall auf.“") + linien(1))
          + aufgabe(9, "Der Urknall", "sec-urknall",
                    teil("a", f"Je Million Lichtjahre Abstand entfernt sich eine Galaxie um 22 km/s schneller. Wie schnell entfernt sich eine in {g7} Millionen Lj Entfernung? Wie weit ist eine mit {v7} km/s entfernt?") + linien(2), optional=True)
          + aufgabe(10, "Weltbilder", "sec-weltbilder",
                    teil("a", "Warum wandert der Mars von uns aus gesehen manchmal rückwärts? Antworte wie Kopernikus.") + linien(2), optional=True)
          + nachschlagen([
              ("Lernpfad „Ein Blick ins Universum“, Abschnitte 1 bis 3", "– Modell des Sonnensystems, Newtons Kanone, Leiter der Entfernungen", None),
              ("Abschnitte 4 bis 7", "– Fernrohre, Leben der Sterne, Suche nach dem Neptun, Themen und Publikum für den Vortrag", None),
              ("Abschnitte 8 und 9 (optional)", "– Urknall und Weltbilder", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    mm = lambda d: d / eins * 10
    mt = lambda r: r * 1e6 / eins / 100
    zeilen1 = "".join(f"<tr><td>{n}</td><td>{w(mm(d), de(mm(d), 1) if mm(d) >= 1 else de(mm(d), 2), 'modell_mm', D=d, cm=cm)}</td><td>{w(mt(r), de(mt(r), 1), 'modell_m', r=r, cm=cm)}</td></tr>" for n, d, r in mod)
    vm = 2 * math.pi * 384400 / (27.3 * 86400)

    def dauer(m, l):
        mrd = 10 * m / l
        return (w(mrd, de(mrd, 1), "hauptzeit", M=m, L=l) + (" Milliarde Jahre" if mrd == 1 else " Milliarden Jahre")) if mrd >= 1 else (w(mrd * 1000, de(mrd * 1000, 1), "hauptzeit_mio", M=m, L=l) + " Millionen Jahre")

    enden = ["Weißer Zwerg", "Weißer Zwerg", "Neutronenstern"]
    zeilen5 = "".join(f"<tr><td>{n}</td><td>{dauer(m, l)}</td><td>{e}</td></tr>" for (n, m, l), e in zip(sterne, enden))
    fach = (D_MOND / 384400) / (d4 / (a4 * 1e6))
    gleich(fach, 29.86, "Venus-Meldung", 0.02)
    opt = TA.OPTIONAL
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + '<h2>Aufgabe 1</h2><div class="neben"><div><p><b>a)</b> 1.392.700 km : 10 = ' + w(eins, gross(eins), "masstab", cm=cm) + " km. Durchmesser und Abstände durch diese Zahl teilen, zum Beispiel die Erde: 12.756 km : 139.270 km ≈ 0,092 cm. "
               + f"<b>b)</b> {l1.loesung()}.</p></div>" + '<div style="flex: 0 0 70mm"><table><tr><th>Planet</th><th>Durchmesser in mm</th><th>Abstand in m</th></tr>' + zeilen1 + "</table></div></div>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> 1 ist zu langsam und schlägt auf der Erde auf; 2 fällt ständig um die Erde herum (Umlaufbahn); 3 war am schnellsten und kommt nicht zurück. '
               + f"<b>b)</b> {l2.loesung()}. <b>c)</b> Je weiter außen, desto langsamer; die Kurve fällt erst steil, dann flach. <b>d)</b> Etwa 18 km/s. "
               + "<b>e)</b> v = 2 · π · 384.400 km : (27,3 · 86.400 s) ≈ 2.415.000 km : 2.359.000 s ≈ " + w(vm, de(vm, 2), "bahn", r=384400, T=27.3) + " km/s.</p></div>"
               + '<div style="flex: 0 0 60mm">' + figur(abb_tempo(True, 0.72), "gestrichelt: Ceres") + "</div></div>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> {l3.loesung()}. <b>b)</b> {lj3} · 9,47 Billionen km ≈ " + w(lj3 * LJ_BIO, de(lj3 * LJ_BIO, 0), "lj_km", lj=lj3)
               + f" Billionen km. Licht ist 300.000 : {v3} = " + w(C / v3, gross(C / v3), "faktor", v=v3) + f"-mal so schnell: {lj3} Jahre · 20.000 = " + w(lj3 * C / v3, gross(lj3 * C / v3), "flugzeit", lj=lj3, v=v3) + " Jahre.</p>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> Fernglas: 35 : 7 = 5, 5 · 5 = " + w(25, "25", "licht", D1=35, D2=7) + "-mal; Schulteleskop: 140 : 7 = 20, 20 · 20 = " + w(400, "400", "licht", D1=140, D2=7) + "-mal so viel. "
               + "<b>b)</b> Durchmesser : Abstand — Mond 3474 : 384.400 ≈ 0,00904, Venus 12.104 : 40.000.000 ≈ 0,000303. Der Mond wirkt etwa " + w(fach, de(fach, 0), "wirkt", d=d4, mio=a4)
               + f"-mal so groß; die Meldung ist falsch. <b>c)</b> Zum Beispiel: Wer sagt es? Welche Messung oder Quelle ist genannt? Wie alt ist die Meldung? <b>d)</b> {l4.loesung()}.</p>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>b)</b> Er hat 10-mal so viel Brennstoff wie die Sonne, verbraucht ihn aber 5000-mal so schnell. '
               + f"<b>c)</b> {l5.loesung()}.</p></div>" + '<div style="flex: 0 0 92mm"><table><tr><th>Stern</th><th>Hauptzeit</th><th>am Ende</th></tr>' + zeilen5 + "</table></div></div>"
               )
    sonne_a = s9 / v9 / 24 / 365.25
    y1 = ROLLEN[0][1]
    zeile6 = lambda n, art, hoch: f"<tr><th>{n}</th><td>{y1}</td>" + "".join(f"<td>{w(y1 * x ** hoch, de(y1 * x ** hoch, 0), art, y=y1, f=x)}</td>" for x, _ in ROLLEN[1:]) + "</tr>"
    loesung2 = (f'<h2>Aufgabe 6</h2><div class="neben"><div><p><b>a)</b> {l6.loesung()}. <b>b)</b> ' + ", ".join(s for s, _ in vulkan)
               + ". Danach beginnt der Weg von vorn: 1915 erklärt Einsteins neue Theorie die Drehung ohne zusätzlichen Planeten. "
               + "<b>c)</b> Thomas: 1 s → 10 cm, also 2-mal, 3-mal, 4-mal so viel. Petra: 2 · 2, 3 · 3, 4 · 4-mal so viel.</p>"
               + '<table data-tabelle="rollen"><tr><th>Zeit in s</th>' + "".join(f"<td>{x}</td>" for x, _ in ROLLEN) + "</tr>" + zeile6("Thomas", "proportional", 1) + zeile6("Petra", "quadrat", 2) + "</table>"
               + f"<p><b>d)</b> Thomas’ Hypothese ist widerlegt: Nach 4 s misst man {ROLLEN[3][1]} cm, nicht 40 cm. Petras Vorhersagen treffen bis auf die Messungenauigkeit ein. Für 5 s sagt sie {y1} cm · 5 · 5 = " + w(y1 * 25, de(y1 * 25, 0), "quadrat", y=y1, f=5)
               + ' cm voraus.</p></div><div style="flex: 0 0 74mm">' + figur(abb_hypothesen(True), "orange proportional, blau Quadrat der Zeit") + "</div></div>"
               + f"<h2>Aufgabe 7</h2><p><b>a)</b> {l7.loesung()}. <b>b)</b> {gross(s9)} km : {v9} km/h ≈ {gross(s9 / v9)} h ≈ {gross(s9 / v9 / 24)} Tage ≈ " + w(sonne_a, de(sonne_a, 0), "flug_a", v=v9, mio=149.6)
               + " Jahre. Zum Beispiel: „Wer am Tag der Geburt eurer Enkelin losfliegt, kommt erst zu ihrem 19. Geburtstag an.“ "
               + "<b>c)</b> Zum Beispiel: „Manchmal fliegt ein Planet vor seinem Stern vorbei. Dann ist der Stern ein kleines bisschen dunkler. So findet man Planeten, die man gar nicht sehen kann.“ Fachwörter und Prozente fallen weg, falsch wird nichts. "
               + "<b>d)</b> Gut ist die Karte, wenn die Leitfrage eine Frage ist, beide Quellen mit Namen und Datum genannt sind, sie in der wichtigsten Zahl übereinstimmen und jemand aus dem Publikum den Satz versteht (Abschnitt 7).</p>"
               + "<h2>Aufgabe 8</h2><p><b>a)</b> In 400 km Höhe ist die Gewichtskraft noch fast 90 % so groß wie am Boden. Man schwebt, weil Station und Menschen gemeinsam fallen (Abschnitt 2). "
               + "<b>b)</b> Ein Lichtjahr ist eine Länge: der Weg des Lichts in einem Jahr (Abschnitt 3). <b>c)</b> Es kommt auf die Fläche an: 20 : 10 = 2, also 2 · 2 = " + w(4, "4", "licht", D1=20, D2=10)
               + "-mal so viel (Abschnitt 4). <b>d)</b> Dafür ist die Sonne zu leicht. Sie wird ein Roter Riese und endet als Weißer Zwerg (Abschnitt 5). "
               + "<b>e)</b> In der Physik ist eine Theorie ein Modell, das viele Prüfungen bestanden hat; mit Newtons Theorie wurde der Neptun gefunden. Die bloße Vermutung heißt Hypothese (Abschnitt 6, Achtung-Kasten). "
               + "<b>f)</b> Falsch vereinfacht: Aus der Ferne zieht ein Schwarzes Loch nicht stärker als ein Stern mit derselben Masse. Nur wer ihm sehr nahe kommt, entkommt nicht mehr (Abschnitt 7, Achtung-Kasten).</p>"
               + f"<h2>Aufgabe 9 {opt}</h2><p><b>a)</b> 22 km/s · {g7} = " + w(22 * g7, de(22 * g7, 0), "hubble", mio=g7) + f" km/s; {v7} km/s : 22 km/s = " + w(v7 / 22, de(v7 / 22, 0), "hubble_d", v=v7) + ", also 150 Millionen Lj.</p>"
               + f"<h2>Aufgabe 10 {opt}</h2><p><b>a)</b> Die Erde läuft innen und schneller. Alle gut zwei Jahre überholt sie den Mars; dabei dreht sich unsere Blickrichtung einige Wochen lang zurück, obwohl er gleichmäßig weiterläuft.</p>")
    return {"seite": "universum", "titel": titel, "seiten": [s1, s2, s3], "loesung": [loesung, loesung2]}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-kf{k}.html", b["seiten"], False), (f"arbeitsblatt-kf{k}-loesung.html", b["loesung"], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "kf-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
