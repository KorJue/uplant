#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Atombau und ionisierende Strahlung“ (Physik, Klasse 9, zwei Seiten).

Derselbe Bauplan wie bei den Einheiten der Klasse 8 (ta-arbeitsblaetter.py, nach der Vorlage des Projektinhabers): ein
Arbeitsblatt über zwei Seiten DIN A4 hoch, für die erste Lernseite mit ihren elf Abschnitten über vier — Fachbegriffe zum Einsetzen, nummerierte Aufgaben zu jedem Abschnitt der
Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern
aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad — und ein Lösungsblatt über eine Seite, zu
den vier Seiten über zwei. Aufgaben zu
optionalen Abschnitten (Tschernobyl, Fusionsforschung) stehen gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py (dieselben Helfer, dasselbe Aussehen). Jede Zahl
einer Lösung entsteht hier aus den Angaben der Aufgabe, trägt sie als data-Attribute (w()) und wird von
tests/physik/test-as-arbeitsblaetter.js auf eigenem Weg nachgerechnet; die Lösungsfiguren entstehen aus denselben Zahlen.
Die Halbwertszeit wird nur für ganze Vielfache von T gerechnet und gezeichnet — Punkte, keine Kurve: Die
Exponentialfunktion kommt in der Mathematik erst in Klasse 10. Nur bei der Radiokarbonmethode verbindet man die Punkte
glatt, um ein Alter abzulesen, wie in Abschnitt 10 der Seite.

    python3 as-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-as<k>[-loesung].html und as-blaetter.txt
    node blatt.js as                               misst jede Seite und schreibt die PDFs
"""
import importlib.util
import json
import pathlib
import sys

HIER = pathlib.Path(__file__).resolve().parent
ZIEL = "physik/klasse-9/atombau-und-strahlung"

_spec = importlib.util.spec_from_file_location("ta_blaetter", HIER / "ta-arbeitsblaetter.py")
TA = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(TA)
de, w, dokument, begriffe_kasten, aufgabe, bruch, Lueckentext, linien, teil, figur = (
    TA.de, TA.w, TA.dokument, TA.begriffe_kasten, TA.aufgabe, TA.bruch, TA.Lueckentext, TA.linien, TA.teil, TA.figur)
svg, linie, kasten, kreis, text, pfeil, Achsen, nachschlagen = (TA.svg, TA.linie, TA.kasten, TA.kreis, TA.text, TA.pfeil, TA.Achsen, TA.nachschlagen)
SCHWARZ, GRAU, HELLGRAU, BLAU, ROT, GRUEN, ORANGE = TA.SCHWARZ, TA.GRAU, TA.HELLGRAU, TA.BLAU, TA.ROT, TA.GRUEN, TA.ORANGE
VIOLETT = "#6d28d9"
OPTIONAL = TA.OPTIONAL
f = TA.f


def tausend(x):
    """Eine ganze Zahl mit Tausenderpunkt ab fünf Stellen, wie auf den Lernseiten (800.000, aber 1024)."""
    s = str(int(round(x)))
    return s if len(s) <= 4 else f"{int(round(x)):,}".replace(",", ".")


def gleich(a, b, was, eps=1e-9):
    assert abs(a - b) < eps, f"{was}: {a} statt {b}"


def nk(A, Z, sym):
    """Ein Nuklid mit Massenzahl oben und Ordnungszahl unten."""
    return f'<span class="nkw"><span class="nk"><sup>{A}</sup><sub>{Z}</sub></span>{sym}</span>'


# ════════════════ Blatt 1: Atome und ihre Strahlung ════════════════

def abb_atom():
    t = [kreis(24, 22, 19, "#eef3fd", BLAU, 0.3), kreis(24, 22, 1.6, "#f4c7c3", ROT, 0.3)]
    for i in range(6):
        import math
        a = math.pi / 2 + i * math.pi / 3
        t.append(kreis(24 + 19 * math.cos(a), 22 - 19 * math.sin(a), 1.1, BLAU, BLAU, 0.2))
    t.append(linie(25.6, 22, 52, 12, GRAU, 0.2))
    t.append(text(54, 13, "①", 3.2, SCHWARZ, "start"))
    t.append(linie(38, 34, 52, 34, GRAU, 0.2))
    t.append(text(54, 35, "②", 3.2, SCHWARZ, "start"))
    t.append(linie(24 + 19 * math.cos(math.pi / 2 + math.pi / 3) + 1, 22 - 19 * math.sin(math.pi / 2 + math.pi / 3) - 1, 52, 4, GRAU, 0.2))
    t.append(text(54, 5, "③", 3.2, SCHWARZ, "start"))
    return svg(62, 44, t, 0.9, data_abb="atom")


def abb_halbieren(punkte=None, skala=1.0):
    a = Achsen(13, 4.5, 64, 34, 0, 5, 0, 800)
    t = a.gitter(1, 200, "Zeit in Halbwertszeiten k", "Kerne", yfein=100)
    for x, y in punkte or []:
        t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
    return svg(82, 47, t, skala, data_abb="halbieren")


def abb_nuklidkarte(loesung=False, skala=1.0):
    """Ein Ausschnitt der Nuklidkarte: Neutronenzahl 141 bis 147 nach rechts, Ordnungszahl 89 bis 93 nach oben. Uran-238 ist
    eingetragen; auf dem Lösungsblatt auch die drei folgenden Kerne der Reihe mit ihren Schritten."""
    c, x0, y0 = 7.0, 14.0, 3.0
    N0, Z1 = 141, 93
    X = lambda n: x0 + (n - N0) * c
    Y = lambda z: y0 + (Z1 - z) * c
    t = []
    for n in range(N0, 148):
        for z in range(89, 94):
            t.append(kasten(X(n), Y(z), c, c, HELLGRAU, "#ffffff", 0.15, 0))
    for n in range(N0, 148):
        t.append(linie(X(n) + c / 2, Y(89) + c, X(n) + c / 2, Y(89) + c + 1.2, SCHWARZ, 0.2, data_wert_x=str(n)))
        t.append(text(X(n) + c / 2, Y(89) + c + 3.8, str(n), 2.2, GRAU))
    for z in range(89, 94):
        t.append(linie(x0 - 1.2, Y(z) + c / 2, x0, Y(z) + c / 2, SCHWARZ, 0.2, data_wert_y=str(z)))
        t.append(text(x0 - 1.8, Y(z) + c / 2 + 0.8, str(z), 2.2, GRAU, "end"))
    t.append(text(X(147) + c, Y(89) + c + 7.2, "Neutronenzahl N", 2.3, GRAU, "end"))
    t.append(text(1, Y(93) - 0.6, "Z", 2.3, GRAU, "start"))
    reihe = [(92, 238, "U"), (90, 234, "Th"), (91, 234, "Pa"), (92, 234, "U")]
    for i, (z, a, s) in enumerate(reihe if loesung else reihe[:1]):
        n = a - z
        t.append(kasten(X(n) + 0.3, Y(z) + 0.3, c - 0.6, c - 0.6, ORANGE if i in (0, 3) else BLAU, "#fdebd3" if i in (0, 3) else "#dbe5ff", 0.25, 0.5,
                        data_nuklid=json.dumps([n, z, a])))
        t.append(text(X(n) + c / 2, Y(z) + 3.0, s, 2.1, SCHWARZ, fett=True))
        t.append(text(X(n) + c / 2, Y(z) + 5.6, str(a), 1.9, SCHWARZ))
    if loesung:
        for (z0, a0, _), (z1, a1, _) in zip(reihe, reihe[1:]):
            p0 = (X(a0 - z0) + c / 2, Y(z0) + c / 2)
            p1 = (X(a1 - z1) + c / 2, Y(z1) + c / 2)
            t.append(f'<g data-von="{a0 - z0},{z0}" data-nach="{a1 - z1},{z1}">' + pfeil(p0[0] + (p1[0] - p0[0]) * 0.3, p0[1] + (p1[1] - p0[1]) * 0.3, p0[0] + (p1[0] - p0[0]) * 0.75, p0[1] + (p1[1] - p0[1]) * 0.75, GRUEN, 0.35, 1.2) + "</g>")
    return svg(66, 47, t, skala, data_abb="nuklidkarte")


def abb_abstand(punkte=None, skala=1.0):
    a = Achsen(13, 4.5, 64, 34, 0, 4, 0, 40)
    t = a.gitter(1, 10, "Abstand d in m", "Dosisleistung in µSv/h", xfein=0.5, yfein=5)
    for x, y in punkte or []:
        t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
    return svg(82, 47, t, skala, data_abb="abstand")


T_C14 = 5730


def abb_radiokarbon(punkte=None, skala=1.0):
    """Anteil des Kohlenstoff-14 über dem Alter. Zum Ablesen verbindet das Lösungsblatt die Punkte glatt, wie die Seite."""
    a = Achsen(13, 4.5, 64, 34, 0, 3 * T_C14, 0, 100)
    t = a.gitter(T_C14, 20, "Alter t in a", "Anteil p in %", xfein=T_C14 / 5, yfein=10)
    if punkte:
        weg = [(3 * T_C14 * i / 60, 100 * 0.5 ** (3 * i / 60)) for i in range(61)]
        t.append('<polyline data-kurve="anteil" points="' + " ".join(f"{f(a.X(x))},{f(a.Y(y))}" for x, y in weg) + f'" fill="none" stroke="{GRAU}" stroke-width="0.3"/>')
    for x, y in punkte or []:
        t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
    # Ab fünf Stellen mit Tausenderpunkt wie im Text; die Achse beschriftet Achsen() ohne.
    t = [z.replace(">11460<", ">11.460<").replace(">17190<", ">17.190<") for z in t]
    return svg(82, 47, t, skala, data_abb="radiokarbon")


def abb_bestrahlung(n=1, skala=1.0):
    """Ein Körper von oben mit einem Tumor in der Mitte und n Strahlen, die sich in ihm kreuzen."""
    import math
    cx, cy, a, b, r = 30, 23, 24, 17, 3.2
    t = [f'<ellipse cx="{cx}" cy="{cy}" rx="{a}" ry="{b}" fill="#f3f5f7" stroke="{GRAU}" stroke-width="0.3" data-rolle="koerper"/>']
    for i in range(n):
        wi = -math.pi / 2 + 2 * math.pi * i / n
        ux, uy, L = math.cos(wi), math.sin(wi), 27 if n > 1 else 22
        t.append(f'<line x1="{f(cx + ux * L)}" y1="{f(cy + uy * L)}" x2="{f(cx - ux * L)}" y2="{f(cy - uy * L)}" stroke="{ORANGE}" stroke-width="{2 * r}" stroke-opacity="0.28" data-rolle="strahl"/>')
        t.append(pfeil(cx + ux * L, cy + uy * L, cx + ux * (L - 6), cy + uy * (L - 6), ORANGE, 0.4, 1.4))
    t.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="#f4c7c3" stroke="{ROT}" stroke-width="0.3" data-rolle="tumor"/>')
    return svg(60, 46, t, skala, data_abb="bestrahlung")


def blatt1():
    titel = "Atome und ihre Strahlung – Atombau, Zählrohr, Zerfall, Dosis, Strahlenschutz, Anwendungen"
    begriffe = ["Atomkern", "Atomhülle", "Elektronen", "Protonen", "Neutronen", "Ordnungszahl", "Massenzahl", "Isotope", "Ion",
                "Nullrate", "Zählrate", "Halbwertszeit", "Mutterkern", "Tochterkern", "Energiedosis", "Gray", "Äquivalenzdosis", "Sievert",
                "Frühschäden", "Spätschäden", "Schwelle", "Abstand", "Abschirmung", "Aufenthaltsdauer", "Aktivität",
                "Kohlenstoff-14", "Kalibrierung", "Szintigrafie", "Strahlentherapie"]
    l1 = Lueckentext(["Ein Atom besteht aus einem winzigen, positiv geladenen ", (24, "Atomkern"), " und der ", (24, "Atomhülle"), " aus negativ geladenen ",
                      (22, "Elektronen"), "."], begriffe)
    l2 = Lueckentext(["Im Kern sitzen positiv geladene ", (20, "Protonen"), " und ungeladene ", (20, "Neutronen"), ". Die Zahl der Protonen heißt ",
                      (24, "Ordnungszahl"), ", die Zahl aller Kernbausteine ", (22, "Massenzahl"), ". Kerne mit gleicher Ordnungszahl und verschiedener Neutronenzahl sind ",
                      (18, "Isotope"), "; ein Atom mit zu vielen oder zu wenigen Elektronen ist ein ", (12, "Ion"), "."], begriffe)
    l3 = Lueckentext(["Ohne Präparat misst das Zählrohr die ", (20, "Nullrate"), ". Die Zahl der Impulse je Minute heißt ", (20, "Zählrate"), "."], begriffe)
    l5 = Lueckentext(["Beim Zerfall wird aus dem ", (24, "Mutterkern"), " ein ", (24, "Tochterkern"), "."], begriffe)
    l6 = Lueckentext(["Die Zeit, in der die Hälfte der Kerne zerfällt, heißt ", (24, "Halbwertszeit"), "."], begriffe)
    l7 = Lueckentext(["Die aufgenommene Energie je Kilogramm ist die ", (22, "Energiedosis"), " in ", (12, "Gray"), "; die ", (24, "Äquivalenzdosis"),
                      " in ", (14, "Sievert"), " bewertet sie nach der Strahlungsart."], begriffe)
    l8 = Lueckentext([(18, "Frühschäden"), " gibt es erst oberhalb einer ", (14, "Schwelle"), "; für ", (18, "Spätschäden"), " gibt es keine."], begriffe)
    l9 = Lueckentext(["Die vier Regeln des Strahlenschutzes: ", (16, "Abstand"), ", ", (20, "Abschirmung"), ", ", (24, "Aufenthaltsdauer"), " und ", (16, "Aktivität"), "."], begriffe)
    l10 = Lueckentext(["Solange ein Baum lebt, nimmt er ständig ", (26, "Kohlenstoff-14"), " auf; danach zerfällt er nur noch. Die Korrektur über Jahresringe heißt ",
                       (24, "Kalibrierung"), "."], begriffe)
    l11 = Lueckentext(["Bei der ", (24, "Szintigrafie"), " zeigt ein γ-Strahler im Körper, wie ein Organ arbeitet; bei der ", (28, "Strahlentherapie"),
                       " zerstört Strahlung die Zellen eines Tumors."], begriffe)
    # 1: Streuversuch — Kern r_A : 5
    q1 = 5
    # 2: Nuklide
    nuklide = [("Kohlenstoff-14", 6, 14, None), ("Sauerstoff-16", 8, 16, None), ("Iod-131", 53, 131, None), ("Uran-235", 92, 235, None)]
    # 3: Zählrohr
    t3, N0_3, N_3 = 5, 90, 1350
    # 4: Strahlungsarten — Petras Messung bei 24 Impulse/min Nullrate
    R0_4 = 24
    mess4 = [("ohne Absorber", 524), ("Papier", 474), ("5 mm Aluminium", 24), ("1 cm Blei", 24)]
    # 5: Zerfallsgleichungen
    z5a, z5b = (84, 210, "Po"), (38, 90, "Sr")
    # 6: Halbwertszeit — 800 Kerne Iod-131, T = 8 d
    K6, T6 = 800, 8
    ks = [0, 1, 2, 3, 4, 5]
    # 7: Äquivalenzdosis
    E7, m7 = 4, 20                # mJ, kg
    # 8: Früh- und Spätschäden
    dosen8 = [0.02, 10, 800, 5000]
    H8, N8 = 20, 10000
    # 9: Abstandsgesetz
    D9, ds, t9, d9t = 36, [1, 2, 3, 4], 30, 3
    # 10: Radiokarbonmethode — Anteile nach k Halbwertszeiten, ein Lederschuh und gezählte Zerfälle
    ks10, p10, m10, Z10, LEBEND = [0, 1, 2, 3], 30, 8, 27.2, 13.6
    # 11: Medizin — Bestrahlungsplan und Technetium-99m
    D11, s11, n11, A11, T11, t11 = 54, 27, 5, 600, 6, 24
    tab10 = ('<table data-tabelle="radiokarbon"><tr><th>Alter t in a</th><td class="mitte">0</td>' + '<td class="leer"></td>' * (len(ks10) - 1) + "</tr>"
             '<tr><th>Anteil p in %</th>' + "".join(f'<td class="mitte">{de(100 / 2 ** k, 1)}</td>' for k in ks10) + "</tr></table>")
    tab11 = ('<table data-tabelle="recherche">' + "".join(f'<tr><th style="width:44mm;text-align:left">{z}</th><td class="leer"></td></tr>' for z in
             ("Thema und Leitfrage", "Quelle 1 (wer, wann?)", "Quelle 2 (wer, wann?)", "Eine Zahl mit Einheit", "Dafür spricht …, denn …", "Dagegen spricht …, denn …", "Mein Urteil")) + "</table>")
    tab8 = ('<table data-tabelle="schaeden"><tr><th>Äquivalenzdosis, kurz hintereinander</th>' + "".join(f'<td class="mitte">{de(h, 2 if h < 1 else 0)} mSv</td>' for h in dosen8) + "</tr>"
            '<tr><th>Frühschäden? Wenn ja, welche?</th>' + '<td class="leer"></td>' * len(dosen8) + "</tr></table>")
    tab9 = ('<table data-tabelle="abstand"><tr><th>Abstand d in m</th>' + "".join(f'<td class="mitte">{d}</td>' for d in ds) + "</tr>"
            '<tr><th>Dosisleistung in µSv/h</th>' + f'<td class="mitte">{D9}</td>' + '<td class="leer"></td>' * (len(ds) - 1) + "</tr></table>")
    tab6 = ('<table data-tabelle="halbieren"><tr><th>Zeit t in d</th>' + "".join(f'<td class="mitte">{k * T6}</td>' for k in ks) + "</tr>"
            '<tr><th>Halbwertszeiten k</th>' + "".join(f'<td class="mitte">{k}</td>' for k in ks) + "</tr>"
            '<tr><th>Kerne</th>' + '<td class="mitte">800</td>' + '<td class="leer"></td>' * (len(ks) - 1) + "</tr></table>")
    tab2 = ('<table data-tabelle="nuklide"><tr><th>Nuklid</th><th>Protonen Z</th><th>Neutronen N</th><th>Massenzahl A</th><th>Elektronen im neutralen Atom</th></tr>'
            + "".join(f'<tr><td>{n}</td><td class="mitte">{z}</td><td class="leer"></td><td class="mitte">{a}</td><td class="leer"></td></tr>' for n, z, a, _ in nuklide) + "</table>")
    tab4 = ('<table data-tabelle="absorber"><tr><th>Absorber</th>' + "".join(f'<td class="mitte">{n}</td>' for n, _ in mess4) + "</tr>"
            '<tr><th>Zählrate in Impulse/min</th>' + "".join(f'<td class="mitte">{z}</td>' for _, z in mess4) + "</tr>"
            '<tr><th>Nettozählrate</th>' + '<td class="leer"></td>' * len(mess4) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l5, l6, l7, l8, l9, l10, l11])
          + aufgabe(1, "Der Streuversuch", "sec-streuversuch",
                    '<div class="neben"><div>'
                    + teil("a", "Rutherford schoss α-Teilchen auf eine dünne Goldfolie. Fast alle flogen gerade hindurch, nur sehr wenige wurden stark abgelenkt. Was schloss er daraus?") + linien(2)
                    + teil("b", l1.blatt() + " Benenne ①, ② und ③ in Abb. 1.") + linien(1)
                    + teil("c", f"Im Modell ist der Kernradius ein {q1}-tel des Atomradius. Welcher Anteil der Teilchen trifft den Kern (in %)?") + linien(1)
                    + '</div><div style="flex: 0 0 58mm">' + figur(abb_atom(), "Abb. 1: Ein Atom (nicht maßstäblich)") + "</div></div>")
          + aufgabe(2, "Protonen, Neutronen, Elektronen", "sec-atomkern",
                    tab2 + teil("a", "Ergänze die Tabelle.") + teil("b", l2.blatt()) + linien(1))
          + aufgabe(3, "Messen mit dem Zählrohr", "sec-nachweis",
                    f"<p>Johannes zählt ohne Präparat {N0_3} Impulse in {t3} min, mit Präparat {N_3} Impulse in {t3} min.</p>"
                    + teil("a", "Berechne die Nullrate, die Zählrate mit Präparat und die Nettozählrate.") + linien(3)
                    + teil("b", l3.blatt() + " Warum misst man besser länger als nur eine Minute?") + linien(2))
          + '<div class="merke"><p><b>Merke:</b> Atom: Kern (Z Protonen, N Neutronen, A = Z + N) und Hülle (Elektronen). Nettozählrate = Zählrate − Nullrate. '
          'α: Heliumkern, durch Papier abgeschirmt; β: Elektron aus dem Kern, durch wenige mm Aluminium; γ: elektromagnetisch, nur geschwächt. '
          'α-Zerfall: A − 4, Z − 2; β-Zerfall: A gleich, Z + 1. Nach k Halbwertszeiten ist (½)<sup>k</sup> übrig.</p></div>')
    s2 = (aufgabe(4, "Welche Strahlung ist es?", "sec-strahlungsarten",
                    f"<p>Petra misst hinter verschiedenen Absorbern; die Nullrate beträgt {R0_4} Impulse/min.</p>" + tab4
                    + teil("a", "Ergänze die Nettozählraten. Welche Strahlung sendet das Präparat aus? Begründe.") + linien(1)
                    + teil("b", "Nenne für α-, β- und γ-Strahlung, woraus sie besteht und welche Ladung sie trägt.") + linien(1))
          + aufgabe(5, "Zerfallsgleichungen und Nuklidkarte", "sec-nuklidkarte",
                    '<div class="neben"><div>'
                    + teil("a", f"Polonium-{z5a[1]} (Z = {z5a[0]}) ist ein α-Strahler. Stelle die Zerfallsgleichung auf: {nk(z5a[1], z5a[0], 'Po')} → ……") + linien(1)
                    + teil("b", f"Strontium-{z5b[1]} (Z = {z5b[0]}) ist ein β-Strahler. Stelle die Zerfallsgleichung auf: {nk(z5b[1], z5b[0], 'Sr')} → ……") + linien(1)
                    + teil("c", l5.blatt() + " Uran-238 zerfällt durch α, dann zweimal durch β. Trage die drei Tochterkerne in Abb. 2 ein und verbinde sie mit Pfeilen.")
                    + '</div><div style="flex: 0 0 66mm">' + figur(abb_nuklidkarte(), "Abb. 2: Ausschnitt der Nuklidkarte") + "</div></div>")
          + aufgabe(6, "Halbwertszeit", "sec-halbwertszeit",
                    f"<p>Ein Präparat enthält {K6} Kerne Iod-131, die Halbwertszeit ist {T6} d.</p>" + tab6
                    + '<div class="neben"><div>'
                    + teil("a", "Ergänze die Tabelle und trage die Werte als Punkte in Abb. 3 ein.")
                    + teil("b", f"Wie viele Kerne sind nach {4 * T6} d noch nicht zerfallen? Wie viele sind zerfallen?") + linien(1)
                    + teil("c", l6.blatt())
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_halbieren(), "Abb. 3: Kerne nach k Halbwertszeiten") + "</div></div>")
          + aufgabe(7, "Energiedosis und Äquivalenzdosis", "sec-dosis",
                    "<p>Strahlungs-Wichtungsfaktor w<sub>R</sub>: 20 für α-Strahlung, 1 für β- und γ-Strahlung.</p>"
                    + teil("a", f"Ein Körperteil mit {m7} kg nimmt durch α-Strahlung die Energie {E7} mJ auf. Berechne die Energiedosis D und die Äquivalenzdosis H.") + linien(2)
                    + teil("b", "Wie groß wäre H, wenn dieselbe Energie von γ-Strahlung käme? Warum zählt α-Strahlung stärker?") + linien(1)
                    + teil("c", l7.blatt())))
    s3 = (aufgabe(8, "Früh- und Spätschäden", "sec-schaeden",
                    teil("a", "Trage ein, ob und welche Frühschäden zu erwarten sind (Schwelle etwa 500 mSv).") + tab8
                    + teil("b", f"Simone bekommt bei einer Untersuchung zusätzlich {H8} mSv. Um wie viel Prozent steigt ihr Risiko, später an Krebs zu sterben (etwa 5 % je Sievert)? Wie viele von {tausend(N8)} Menschen mit dieser Dosis trifft es im Mittel?") + linien(2)
                    + teil("c", l8.blatt()))
          + aufgabe(9, "Abstand halten", "sec-strahlenschutz",
                    f"<p>Ein kleines γ-Präparat hat in 1 m Abstand die Dosisleistung {D9} µSv/h.</p>" + tab9
                    + '<div class="neben"><div>'
                    + teil("a", "Ergänze die Tabelle und trage die Werte als Punkte in Abb. 4 ein.") + linien(1)
                    + teil("b", f"Thomas arbeitet {t9} min lang in {d9t} m Abstand. Welche Dosis nimmt er auf?") + linien(2)
                    + teil("c", l9.blatt()) + '</div><div style="flex: 0 0 82mm">' + figur(abb_abstand(), "Abb. 4: Dosisleistung und Abstand") + "</div></div>")
          + aufgabe(10, "Radiokarbonmethode", "sec-radiokarbon",
                    f"<p>Kohlenstoff-14 hat die Halbwertszeit {T_C14} a. In einem lebenden Körper ist der Anteil p = 100 %.</p>" + tab10
                    + '<div class="neben"><div>'
                    + teil("a", "Ergänze die Alter. Trage die Werte in Abb. 5 ein und verbinde die Punkte glatt.")
                    + teil("b", f"In einem Lederschuh aus einer Höhle misst man noch {p10} %. Zwischen welchen beiden Altern aus der Tabelle liegt er? Lies in Abb. 5 ab, wie alt er etwa ist.") + linien(2)
                    + teil("c", f"Aus einem Balken gewinnt Petra {m10} g Kohlenstoff und zählt {de(Z10, 1)} Zerfälle je Minute. 1 g Kohlenstoff aus lebendem Holz hat {de(LEBEND, 1)} Zerfälle je Minute. Wie alt ist der Balken?") + linien(3)
                    + teil("d", l10.blatt()) + '</div><div style="flex: 0 0 82mm">' + figur(abb_radiokarbon(), "Abb. 5: Anteil des Kohlenstoff-14 und Alter") + "</div></div>")
          + '<div class="merke"><p><b>Merke:</b> D = E : m, H = w<sub>R</sub> · D. Frühschäden ab etwa 500 mSv, Spätschäden ohne Schwelle (etwa 5 % je Sievert). '
          'Dosis = Dosisleistung · Zeit; doppelter Abstand: ein Viertel der Dosisleistung. Kohlenstoff-14: 50 % nach 5730 a, 25 % nach 2 · 5730 a.</p></div>')
    s4 = (aufgabe(11, "Strahlung in der Medizin: Nutzen und Gefahren abwägen", "sec-medizin",
                    '<div class="neben"><div>'
                    + teil("a", l11.blatt())
                    + teil("b", f"Ein Tumor soll {D11} Gy bekommen, verteilt auf {s11} Sitzungen mit je {n11} Richtungen. Wie viel bekommt er in einer Sitzung? Wie viel bringt davon ein Strahl mit? Wie viel bekommt das gesunde Gewebe auf dem Weg eines Strahls in allen Sitzungen zusammen?") + linien(2)
                    + teil("c", "Zeichne in Abb. 6 zwei weitere Strahlen so ein, dass sie sich nur im Tumor kreuzen und gleichmäßig verteilt sind.")
                    + teil("d", f"Für eine Aufnahme wird Technetium-99m mit {A11} MBq gespritzt (Halbwertszeit {T11} h). Wie viel MBq sind nach {t11} h übrig?") + linien(1)
                    + '</div><div style="flex: 0 0 60mm">' + figur(abb_bestrahlung(1), "Abb. 6: Körper von oben, in der Mitte der Tumor") + "</div></div>"
                    + teil("e", "Dein Rechercheauftrag: Wähle im Lernpfad (Abschnitt 11) ein Thema, suche zwei Quellen und fülle die Karte aus.") + tab11)
          + aufgabe(12, "Finde den Fehler", "sec-atomkern sec-nachweis sec-strahlungsarten sec-nuklidkarte sec-halbwertszeit sec-dosis sec-schaeden sec-strahlenschutz sec-radiokarbon sec-medizin",
                    teil("a", "Caroline sagt: „Sauerstoff-17 hat 17 Protonen.“") + linien(1)
                    + teil("b", "Thomas misst mit Präparat 300 Impulse/min und schreibt: „Das Präparat liefert 300 Impulse/min.“ Die Nullrate ist 24 Impulse/min.") + linien(1)
                    + teil("c", "Simone sagt: „Ein Apfel, den man mit γ-Strahlung bestrahlt hat, ist danach radioaktiv.“") + linien(1)
                    + teil("d", "Johannes schreibt: „Beim β-Zerfall verlässt ein Elektron die Hülle.“") + linien(1)
                    + teil("e", "Michael meint: „Nach zwei Halbwertszeiten ist alles zerfallen.“") + linien(1)
                    + teil("f", "Petra sagt: „1 mGy α-Strahlung sind 1 mSv.“") + linien(1)
                    + teil("g", "Johannes meint: „Unter 500 mSv gibt es überhaupt kein Risiko.“") + linien(1)
                    + teil("h", "Caroline sagt: „Wenn ich doppelt so weit weggehe, bekomme ich die halbe Dosis.“") + linien(1)
                    + teil("i", "Thomas sagt: „Mit der Radiokarbonmethode findet man heraus, wie alt ein Dinosaurierknochen ist.“") + linien(1)
                    + teil("j", "Simone wurde geröntgt und sagt: „Jetzt bin ich ein paar Stunden radioaktiv.“") + linien(1))
          + nachschlagen([
              ("Lernpfad „Atome und ihre Strahlung“, Abschnitte 1 bis 3", "– Streuversuch mit verstellbarem Kern, Atom bauen, Zählrohr mit fünf Messungen", None),
              ("Abschnitte 4 bis 6", "– Absorber für α, β und γ, Zerfallsreihe von Uran-238, 400 Kerne beim Zerfall", None),
              ("Abschnitte 7 bis 9", "– Zellen mit dichter und lockerer Spur, Dosisleiter, Abstand und Bleiplatten", None),
              ("Abschnitte 10 und 11", "– vier Funde datieren, Bestrahlung aus mehreren Richtungen, Themen für die Recherche", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    p1 = 100 / q1 ** 2
    zeilen2 = "".join(f"<tr><td>{n}</td><td>{z}</td><td>{w(a - z, de(a - z, 0), 'neutronen', A=a, Z=z)}</td><td>{a}</td><td>{w(z, de(z, 0), 'elektronen', Z=z)}</td></tr>" for n, z, a, _ in nuklide)
    r0, r, netto = N0_3 / t3, N_3 / t3, N_3 / t3 - N0_3 / t3
    zeilen4 = "".join(f"<td>{w(zz - R0_4, de(zz - R0_4, 0), 'differenz', a=zz, b=R0_4)}</td>" for _, zz in mess4)
    pk = [(k, K6 / 2 ** k) for k in ks]
    zeilen6 = "".join(f"<td>{w(K6 / 2 ** k, de(K6 / 2 ** k, 0), 'rest', N0=K6, k=k)}</td>" for k in ks)
    D_7 = E7 / m7
    frueh = {0.02: "nein", 10: "nein", 800: "ja: verändertes Blutbild", 5000: "ja: Lebensgefahr"}
    zeilen8 = "".join(f"<td>{frueh[h]}</td>" for h in dosen8)
    p9 = [(d, D9 / d ** 2) for d in ds]
    zeilen9 = "".join(f"<td>{w(D9 / d ** 2, de(D9 / d ** 2, 2), 'abstand', D1=D9, d=d)}</td>" for d in ds)
    dl = D9 / d9t ** 2
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + "<h2>Aufgabe 1</h2><p><b>a)</b> Das Atom ist fast leer; die positive Ladung und fast die ganze Masse sitzen in einem winzigen Kern, der die wenigen Teilchen, die ihn treffen, abstößt. "
               + f"<b>b)</b> {l1.loesung()}; ① Atomkern, ② Atomhülle, ③ Elektronen. <b>c)</b> (1 : {q1})² = 1 : {q1 * q1}, also " + w(p1, de(p1, 0), "treffer", q=q1) + " %.</p>"
               + "<h2>Aufgabe 2</h2><table><tr><th>Nuklid</th><th>Z</th><th>N</th><th>A</th><th>Elektronen</th></tr>" + zeilen2 + "</table>"
               + f"<p><b>b)</b> {l2.loesung()}.</p>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> Nullrate {N0_3} : {t3} min = " + w(r0, de(r0, 0), "zaehlrate", N=N0_3, t=t3) + " Impulse/min; Zählrate "
               + f"{N_3} : {t3} min = " + w(r, de(r, 0), "zaehlrate", N=N_3, t=t3) + " Impulse/min; Nettozählrate " + w(netto, de(netto, 0), "netto", N=N_3, N0=N0_3, t=t3) + " Impulse/min. "
               + f"<b>b)</b> {l3.loesung()}. Die Zahl der Impulse schwankt zufällig; bei langer Messung gleichen sich die Schwankungen aus (Gesetz der großen Zahlen).</p>"
               + "<h2>Aufgabe 4</h2><table><tr><th>Absorber</th>" + "".join(f"<td>{n}</td>" for n, _ in mess4) + "</tr><tr><th>Nettozählrate</th>" + zeilen4 + "</tr></table>"
               + "<p><b>a)</b> Papier hält nur wenig zurück, 5 mm Aluminium alles: β-Strahlung. <b>b)</b> α: Heliumkerne, zweifach positiv; β: Elektronen aus dem Kern, einfach negativ; γ: elektromagnetische Strahlung, ungeladen.</p>"
               + f"<h2>Aufgabe 5</h2><div class=\"neben\"><div><p><b>a)</b> {nk(z5a[1], z5a[0], 'Po')} → {nk(z5a[1] - 4, z5a[0] - 2, 'Pb')} + {nk(4, 2, 'He')}: A = "
               + w(z5a[1] - 4, de(z5a[1] - 4, 0), "alpha_a", A=z5a[1]) + ", Z = " + w(z5a[0] - 2, de(z5a[0] - 2, 0), "alpha_z", Z=z5a[0]) + " (Blei). "
               + f"<b>b)</b> {nk(z5b[1], z5b[0], 'Sr')} → {nk(z5b[1], z5b[0] + 1, 'Y')} + {nk(0, '−1', 'e')}: A = " + w(z5b[1], de(z5b[1], 0), "beta_a", A=z5b[1])
               + ", Z = " + w(z5b[0] + 1, de(z5b[0] + 1, 0), "beta_z", Z=z5b[0]) + " (Yttrium). "
               + f"<b>c)</b> {l5.loesung()}; Uran-238 → Thorium-234 → Protactinium-234 → Uran-234 (Abb.).</p></div>"
               + '<div style="flex: 0 0 60mm">' + figur(abb_nuklidkarte(True, 0.88), "α: zwei Felder nach links unten, β: eins nach links oben") + "</div></div>"
               + '<h2>Aufgabe 6</h2><div class="neben"><div><table><tr><th>k</th>' + "".join(f"<td>{k}</td>" for k in ks) + "</tr><tr><th>Kerne</th>" + zeilen6 + "</tr></table>"
               + f"<p><b>b)</b> {4 * T6} d sind 4 Halbwertszeiten: {K6} · (½)⁴ = " + w(K6 / 16, de(K6 / 16, 0), "rest", N0=K6, k=4) + " Kerne übrig, "
               + w(K6 - K6 / 16, de(K6 - K6 / 16, 0), "zerfallen", N0=K6, k=4) + f" zerfallen. <b>c)</b> {l6.loesung()}.</p></div>"
               + '<div style="flex: 0 0 64mm">' + figur(abb_halbieren(pk, 0.78), "Jede Halbwertszeit halbiert den Rest") + "</div></div>"
               )
    # Zwölf Aufgaben mit fünf Figuren: Das Lösungsblatt geht über zwei Seiten, die zweite mit Dosis und Strahlenschutz.
    loesung2 = (f"<h2>Aufgabe 7</h2><p><b>a)</b> D = {E7} mJ : {m7} kg = " + w(D_7, de(D_7, 1), "energiedosis", E=E7, m=m7) + " mGy; H = 20 · D = "
               + w(20 * D_7, de(20 * D_7, 0), "aequivalenz", wR=20, E=E7, m=m7) + " mSv. <b>b)</b> γ: H = 1 · D = " + w(D_7, de(D_7, 1), "aequivalenz", wR=1, E=E7, m=m7)
               + f" mSv; α-Teilchen ionisieren auf kurzem Weg sehr dicht. <b>c)</b> {l7.loesung()}.</p>"
               + "<h2>Aufgabe 8</h2><table><tr><th>Dosis</th>" + "".join(f"<td>{de(h, 2 if h < 1 else 0)} mSv</td>" for h in dosen8) + "</tr><tr><th>Frühschäden</th>" + zeilen8 + "</tr></table>"
               + f"<p><b>b)</b> 5 % · {de(H8 / 1000, 2)} = " + w(5 * H8 / 1000, de(5 * H8 / 1000, 1), "risiko", H=H8) + " %; von " + tausend(N8) + " Menschen im Mittel "
               + w(N8 * 0.05 * H8 / 1000, de(N8 * 0.05 * H8 / 1000, 0), "faelle", N=N8, H=H8) + f". <b>c)</b> {l8.loesung()}.</p>"
               + '<h2>Aufgabe 9</h2><div class="neben"><div><table><tr><th>d in m</th>' + "".join(f"<td>{d}</td>" for d in ds) + "</tr><tr><th>µSv/h</th>" + zeilen9 + "</tr></table>"
               + f"<p><b>b)</b> In {d9t} m: {D9} : {d9t}² = " + w(dl, de(dl, 0), "abstand", D1=D9, d=d9t) + f" µSv/h; Dosis in {t9} min: "
               + w(dl * t9 / 60, de(dl * t9 / 60, 0), "dosis", dl=dl, t=t9, zwischen=("dl",)) + " µSv. "
               + f"<b>c)</b> {l9.loesung()}.</p></div>" + '<div style="flex: 0 0 55mm">' + figur(abb_abstand(p9, 0.64), "Doppelter Abstand: ein Viertel") + "</div></div>"
               + '<h2>Aufgabe 10</h2><div class="neben"><div><table><tr><th>Halbwertszeiten</th>' + "".join(f"<td>{k}</td>" for k in ks10) + '</tr><tr><th>t in a</th>' + "".join(f"<td>{w(k * T_C14, str(k * T_C14) if k * T_C14 < 10000 else tausend(k * T_C14), 'vielfach', zwischen=('k',), k=k, T=T_C14) if k else '0'}</td>" for k in ks10)
               + "</tr><tr><th>p in %</th>" + "".join(f"<td>{de(100 / 2 ** k, 1)}</td>" for k in ks10) + "</tr></table>"
               + f"<p><b>b)</b> {p10} % liegt zwischen 50 % und 25 %, also zwischen {T_C14} a und {tausend(2 * T_C14)} a; abgelesen etwa 10.000 a. "
               + f"<b>c)</b> Je Gramm {de(Z10, 1)} : {m10} = " + w(Z10 / m10, de(Z10 / m10, 1), "je_gramm", Z=Z10, m=m10) + f" Zerfälle je Minute; {de(Z10 / m10, 1)} : {de(LEBEND, 1)} = ¼ = (½)², also 2 Halbwertszeiten: "
               + w(2 * T_C14, tausend(2 * T_C14), "vielfach", zwischen=("k",), k=2, T=T_C14) + f" a. <b>d)</b> {l10.loesung()}.</p></div>"
               + '<div style="flex: 0 0 55mm">' + figur(abb_radiokarbon([(k * T_C14, 100 / 2 ** k) for k in ks10], 0.64), "Jede Halbwertszeit halbiert den Anteil") + "</div></div>"
               + f'<h2>Aufgabe 11</h2><div class="neben"><div><p><b>a)</b> {l11.loesung()}. <b>b)</b> Je Sitzung {D11} Gy : {s11} = ' + w(D11 / s11, de(D11 / s11, 0), "teile", D=D11, s=s11)
               + f" Gy; ein Strahl {de(D11 / s11, 0)} Gy : {n11} = " + w(D11 / s11 / n11, de(D11 / s11 / n11, 1), "teile2", D=D11, s=s11, n=n11) + f" Gy; auf dem Weg eines Strahls {D11} Gy : {n11} = "
               + w(D11 / n11, de(D11 / n11, 1), "teile", D=D11, s=n11) + " Gy statt 54 Gy. <b>c)</b> Siehe Abbildung: drei Strahlen im Winkel von 120°. "
               + f"<b>d)</b> {t11} h : {T11} h = 4 Halbwertszeiten: {A11} MBq · (½)⁴ = " + w(A11 / 16, de(A11 / 16, 1), "rest", zwischen=("k",), N0=A11, k=4) + " MBq. "
               + "<b>e)</b> Eigene Lösung. Gut ist die Karte, wenn beide Quellen genannt sind, die Zahl eine Einheit hat, jedes Argument einen Beleg nennt und das Urteil die Leitfrage beantwortet.</p></div>"
               + '<div style="flex: 0 0 40mm">' + figur(abb_bestrahlung(3, 0.62), "Die Strahlen kreuzen sich nur im Tumor") + "</div></div>"
               + "<h2>Aufgabe 12</h2><p><b>a)</b> 17 ist die Massenzahl; Sauerstoff hat Z = 8 Protonen und 17 − 8 = 9 Neutronen. "
               + "<b>b)</b> Die Nullrate gehört abgezogen: 300 − 24 = " + w(276, "276", "differenz", a=300, b=24) + " Impulse/min. "
               + "<b>c)</b> Bestrahlt heißt nicht radioaktiv: Radioaktiv ist nur ein Stoff, dessen Kerne zerfallen. "
               + "<b>d)</b> Das Elektron kommt aus dem Kern: Ein Neutron wird zum Proton, die Ordnungszahl steigt um 1. "
               + "<b>e)</b> Nach zwei Halbwertszeiten ist noch ein Viertel da: Jede Halbwertszeit halbiert nur den Rest. "
               + "<b>f)</b> Bei α-Strahlung ist w<sub>R</sub> = 20: 1 mGy sind 20 mSv. "
               + "<b>g)</b> Unter etwa 500 mSv gibt es keine Frühschäden; Spätschäden haben keine Schwelle, ihr Risiko ist nur klein. "
               + "<b>h)</b> Doppelter Abstand: ein Viertel, nicht die Hälfte — die Strahlung verteilt sich auf eine doppelt so breite und doppelt so hohe Fläche. "
               + "<b>i)</b> Nach 50.000 Jahren ist fast kein Kohlenstoff-14 mehr da; Dinosaurier starben vor 66 Millionen Jahren aus. "
               + "<b>j)</b> Nach dem Röntgen strahlt nichts nach. Nur bei der Szintigrafie ist kurze Zeit ein radioaktiver Stoff im Körper.</p>")
    return {"seite": "atome-und-strahlung", "titel": titel, "seiten": [s1, s2, s3, s4], "loesung": [loesung, loesung2]}


# ════════════════ Blatt 2: Nutzen und Gefahren der Kernenergie ════════════════

def abb_kette(generationen, skala=1.0):
    """Kettenreaktion mit drei wirksamen Neutronen je Spaltung: Generation 0 bis `generationen`."""
    w_, t = 3, []
    pos = {}
    for g in range(generationen + 1):
        n = w_ ** g
        for j in range(n):
            pos[(g, j)] = (8 + (j + 0.5) * 68 / n, 4 + g * 9)
    for g in range(generationen):
        for j in range(w_ ** g):
            for q in range(w_):
                (x1, y1), (x2, y2) = pos[(g, j)], pos[(g + 1, j * w_ + q)]
                t.append(linie(x1, y1, x2, y2, GRAU, 0.2))
    for (g, j), (x, y) in pos.items():
        t.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(1.3 if g < 2 else 0.9)}" fill="#fdebd3" stroke="{ORANGE}" stroke-width="0.2" data-gen="{g}"/>')
    for g in range(4):
        t.append(text(1, 4 + g * 9 + 0.8, f"g = {g}", 2.0, GRAU, "start"))
    return svg(80, 34, t, skala, data_abb="kette")


def blatt2():
    titel = "Nutzen und Gefahren der Kernenergie – Kernspaltung, Kettenreaktion, Kraftwerk und Abfall, Kernfusion"
    begriffe = ["Kernspaltung", "Bruchstücke", "Neutronen", "Massendefekt", "Lichtgeschwindigkeit", "Kettenreaktion", "Generation", "Steuerstäbe", "Turbine",
                "Generator", "Endlager", "Kernfusion"]
    l1 = Lueckentext(["Bei der ", (22, "Kernspaltung"), " zerfällt ein Urankern in zwei ", (22, "Bruchstücke"), ", dabei werden ", (18, "Neutronen"),
                      " frei. Nachher sind alle Teilchen zusammen leichter: Der ", (22, "Massendefekt"), " wird zu Energie, E = Δm · c². Dabei ist c die ",
                      (32, "Lichtgeschwindigkeit"), "."], begriffe)
    l2 = Lueckentext(["Freie Neutronen spalten weitere Kerne: eine ", (24, "Kettenreaktion"), ". Jede Stufe heißt ", (20, "Generation"), "."], begriffe)
    l3 = Lueckentext(["Im Kernkraftwerk halten ", (20, "Steuerstäbe"), " die Kettenreaktion gleichmäßig. Die Energie erhitzt Wasser, der Dampf treibt eine ",
                      (16, "Turbine"), " an, und ein ", (18, "Generator"), " wandelt die Bewegung in elektrische Energie um. Der Abfall soll in ein ", (18, "Endlager"),
                      " tief im Gestein."], begriffe)
    l4 = Lueckentext(["Bei der ", (20, "Kernfusion"), " verschmelzen leichte Kerne, zum Beispiel in der Sonne."], begriffe)
    # 1: Spaltung, Massen auf vier Stellen wie auf der Seite
    mU, mN4, mXe, mSr = 235.0439, 1.0087, 139.9216, 93.9154
    A1, k1, m1 = 140, 2, 1        # Xenon-140, zwei Neutronen; 1 g Uran
    # 2: Kettenreaktion
    w2 = 3
    # 3: Abfall
    T3, A3, k3 = 30, 800000, 4    # Cäsium-137
    # 4: Fusion D + T
    mD, mT, mHe, mn = 2.014102, 3.016049, 4.002602, 1.008665
    m4 = 2                        # g Brennstoff

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l3, l4])
          + aufgabe(1, "Kernspaltung und Massendefekt", "sec-spaltung",
                    teil("a", l1.blatt())
                    + teil("b", f"Ergänze die Spaltgleichung: {nk(235, 92, 'U')} + {nk(1, 0, 'n')} → {nk(A1, 54, 'Xe')} + {nk('?', '?', 'Sr')} + {k1} {nk(1, 0, 'n')}. Schreibe die Rechnung für oben und unten auf.") + linien(2)
                    + teil("c", f"Massen: Uran-235 {de(mU, 4)} u, Neutron {de(mN4, 4)} u, Xenon-140 {de(mXe, 4)} u, Strontium-94 {de(mSr, 4)} u. Berechne den Massendefekt Δm.") + linien(2)
                    + teil("d", f"Wie viel Prozent der Masse des Urankerns sind das? Wie viel Energie wird frei, wenn {m1} g Uran-235 so gespalten wird? Rechne mit c = 3 · 10<sup>8</sup> m/s und gib das Ergebnis in Milliarden Joule an.") + linien(3)
                    + teil("e", "Benzin liefert beim Verbrennen etwa 4,3 · 10<sup>7</sup> J je Kilogramm. Wie viel Kilogramm Benzin liefern so viel Energie wie dieses Gramm Uran?") + linien(2))
          + aufgabe(2, "Kettenreaktion", "sec-kettenreaktion",
                    '<div class="neben"><div>'
                    + teil("a", l2.blatt())
                    + teil("b", f"In Abb. 1 löst jede Spaltung {w2} weitere aus. Zeichne Generation 2 fertig. Wie viele Spaltungen sind es in Generation 3, wie viele in den Generationen 0 bis 3 zusammen?") + linien(2)
                    + '</div><div style="flex: 0 0 80mm">' + figur(abb_kette(1), "Abb. 1: Kettenreaktion") + "</div></div>"
                    + teil("c", "In welcher Generation sind es zum ersten Mal mehr als 1000 Spaltungen?") + linien(1)
                    + teil("d", "Wie viele Neutronen jeder Spaltung dürfen im Kraftwerk im Mittel eine neue Spaltung auslösen? Was geschieht, wenn es mehr sind, was, wenn es weniger sind?") + linien(2))
          + '<div class="merke"><p><b>Merke:</b> Δm = vorher − nachher, E = Δm · c², c = 3 · 10<sup>8</sup> m/s, Δm in kg. Massenzahl und Ladung bleiben erhalten. '
          'Generation g: w<sup>g</sup> Spaltungen; im Kraftwerk ist w = 1. Nach 10 Halbwertszeiten ist weniger als ein Tausendstel übrig.</p></div>')
    s2 = (aufgabe(3, "Kraftwerk und Abfall", "sec-kraftwerk",
                    teil("a", l3.blatt())
                    + teil("b", f"Eine Probe Cäsium-137 (Halbwertszeit {T3} a) hat die Aktivität {tausend(A3)} Bq. Welche Aktivität hat sie nach {k3 * T3} a?") + linien(1)
                    + teil("c", "Nach wie vielen Halbwertszeiten ist weniger als ein Tausendstel übrig? Wie viele Jahre sind das bei Plutonium-239 (24.110 a)?") + linien(1))
          + aufgabe(4, "Kernfusion", "sec-fusion",
                    teil("a", l4.blatt() + f" Deuterium ({de(mD, 6)} u) und Tritium ({de(mT, 6)} u) verschmelzen zu Helium-4 ({de(mHe, 6)} u) und einem Neutron ({de(mn, 6)} u). Berechne Δm in u und in Prozent der Masse vorher.") + linien(2)
                    + teil("b", f"Wie viel Energie wird frei, wenn {m4} g Brennstoff so verschmelzen? Gib das Ergebnis in Milliarden Joule an.") + linien(1)
                    + teil("c", "Wie viel mal so viel Energie liefert ein Gramm wie bei der Spaltung von Uran-235 (0,0791 %)? ______"))
          + aufgabe(5, "Finde den Fehler", "sec-spaltung sec-kettenreaktion sec-kraftwerk sec-fusion",
                    teil("a", f"Johannes schreibt: {nk(235, 92, 'U')} → {nk(141, 56, 'Ba')} + {nk(92, 36, 'Kr')}") + linien(1)
                    + teil("b", "Petra rechnet E = Δm · c mit Δm = 0,001 kg und c = 3 · 10<sup>8</sup> m/s.") + linien(1)
                    + teil("c", "Caroline sagt: „Jede Spaltung setzt drei Neutronen frei, also ist im Kraftwerk w = 3.“") + linien(1)
                    + teil("d", "Michael meint: „Nach einer Halbwertszeit ist der Abfall harmlos.“") + linien(1)
                    + teil("e", "Thomas sagt: „Bei der Kernfusion gibt es überhaupt keine Radioaktivität.“") + linien(1))
          + aufgabe(6, "Die Katastrophe von Tschernobyl", "sec-tschernobyl",
                    teil("a", "Dampf fängt weniger Neutronen ein als Wasser. Erkläre, warum die Leistung stieg, als immer mehr Kühlwasser verdampfte.") + linien(1)
                    + teil("b", "Aufräumarbeiter nahmen im Mittel 120 mSv auf. Um wie viel Prozent stieg ihr Risiko, später an Krebs zu sterben (etwa 5 % je Sievert)?") + linien(1), optional=True)
          + aufgabe(7, "ITER und die Fusionsforschung", "sec-fusionsforschung",
                    teil("a", "Berechne Q: NIF 2022 setzte 3,15 MJ frei, die Laser steckten 2,05 MJ hinein; ITER soll 500 MW aus 50 MW Heizleistung machen.") + linien(1)
                    + teil("b", "Warum ist Q > 1 noch kein Kraftwerk? Die Laser von NIF brauchten rund 300 MJ aus dem Netz.") + linien(1), optional=True)
          + nachschlagen([
              ("Lernpfad „Nutzen und Gefahren der Kernenergie“, Abschnitte 1 bis 3", "– Massen vor und nach der Spaltung, Kettenreaktion als Baum, Abklingen des Abfalls", None),
              ("Abschnitte 4 bis 6", "– Kernfusion; optional Tschernobyl und Fusionsforschung", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    vor1, nach1 = [mU, mN4], [mXe, mSr, mN4, mN4]
    dm1 = sum(vor1) - sum(nach1)
    gleich(round(dm1, 4), 0.1982, "Massendefekt Xenon und Strontium")
    p1 = 100 * dm1 / mU
    E1 = m1 / 1000 * (dm1 / mU) * 9e16
    vor, nach = mD + mT, mHe + mn
    dm = vor - nach
    gleich(round(dm, 6), 0.018884, "Massendefekt D + T")
    E = m4 / 1000 * (dm / vor) * 9e16
    proz = round(100 * dm / vor, 4)
    A2 = 236 - A1 - k1
    A3e = A3 / 2 ** k3
    g1000 = next(g for g in range(20) if w2 ** g > 1000)
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> {l1.loesung()}. <b>b)</b> oben: 235 + 1 = " + f"{A1} + A + {k1}, also A = " + w(A2, de(A2, 0), "spaltprodukt", A1=A1, k=k1)
               + "; unten: 92 + 0 = 54 + Z, also Z = " + w(38, "38", "differenz", a=92, b=54) + f": {nk(A2, 38, 'Sr')}. "
               + "<b>c)</b> vorher " + w(sum(vor1), de(sum(vor1), 4), "summe", werte=vor1) + " u, nachher " + w(sum(nach1), de(sum(nach1), 4), "summe", werte=nach1)
               + " u, Δm = " + w(dm1, de(dm1, 4), "massendefekt", vor=vor1, nach=nach1) + " u. "
               + f"<b>d)</b> {de(dm1, 4)} u : {de(mU, 4)} u ≈ " + w(p1, de(p1, 4), "uranprozent", U=mU, vor=vor1, nach=nach1) + f" %; Δm = {m1} g · {de(p1, 4)} % ≈ {de(m1 * p1 / 100, 6)} g; "
               + "E = Δm · c² ≈ " + w(E1 / 1e9, de(E1 / 1e9, 1), "uranenergie", m=m1, U=mU, vor=vor1, nach=nach1) + " Milliarden J. "
               + "<b>e)</b> " + de(E1 / 1e9, 1) + " · 10<sup>9</sup> J : (4,3 · 10<sup>7</sup> J/kg) ≈ " + w(E1 / 4.3e7, de(E1 / 4.3e7, 0), "benzin", m=m1, U=mU, vor=vor1, nach=nach1) + " kg Benzin.</p>"
               + f'<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> {l2.loesung()}. <b>b)</b> Generation 3: 3³ = ' + w(27, "27", "generation", w=w2, g=3) + " Spaltungen; zusammen 1 + 3 + 9 + 27 = " + w(40, "40", "gesamt", w=w2, g=3)
               + ". <b>c)</b> 3<sup>6</sup> = " + w(w2 ** 6, de(w2 ** 6, 0), "generation", zwischen=("g",), w=w2, g=6) + ", 3<sup>7</sup> = " + w(w2 ** g1000, de(w2 ** g1000, 0), "generation", zwischen=("g",), w=w2, g=g1000)
               + f": in Generation {g1000}, nach Generation 6 mit noch weniger als 1000. "
               + "<b>d)</b> Genau eines (w = 1). Bei mehr wächst die Kettenreaktion lawinenartig, bei weniger bricht sie ab.</p></div>"
               + '<div style="flex: 0 0 56mm">' + figur(abb_kette(2, 0.68), "Generation 2: 3 · 3 = 9") + "</div></div>"
               + f"<h2>Aufgabe 3</h2><p><b>a)</b> {l3.loesung()}. <b>b)</b> {k3 * T3} a sind {k3} Halbwertszeiten: {tausend(A3)} Bq · (½)<sup>{k3}</sup> = "
               + w(A3e, tausend(A3e), "rest", zwischen=("k",), N0=A3, k=k3) + " Bq. <b>c)</b> Nach 10 Halbwertszeiten: (½)<sup>10</sup> = 1 : 1024; bei Plutonium-239 10 · 24.110 a = "
               + w(241100, tausend(241100), "zeit", zwischen=("k",), k=10, T=24110) + " a.</p>"
               + f"<h2>Aufgabe 4</h2><p><b>a)</b> {l4.loesung()}; vorher " + w(vor, de(vor, 6), "summe", werte=[mD, mT]) + " u, nachher " + w(nach, de(nach, 6), "summe", werte=[mHe, mn])
               + " u, Δm = " + w(dm, de(dm, 6), "massendefekt", vor=[mD, mT], nach=[mHe, mn]) + " u, das sind " + w(100 * dm / vor, de(100 * dm / vor, 4), "prozent", vor=[mD, mT], nach=[mHe, mn]) + " %. "
               + f"<b>b)</b> Δm = {m4} g · {de(proz, 4)} % ≈ {de(m4 * dm / vor, 6)} g; E = Δm · c² ≈ " + w(E / 1e9, de(E / 1e9, 1), "energie", m=m4, vor=[mD, mT], nach=[mHe, mn])
               + f" Milliarden J. <b>c)</b> {de(proz, 4)} : 0,0791 ≈ " + w(proz / 0.0791, de(proz / 0.0791, 1), "quotient", a=proz, b=0.0791) + "-mal so viel.</p>"
               + "<h2>Aufgabe 5</h2><p><b>a)</b> Die Neutronen fehlen: links das eingefangene, rechts drei freigesetzte. 235 ist nicht 141 + 92 = " + w(233, "233", "summe", werte=[141, 92]) + "; mit Neutronen 235 + 1 = 141 + 92 + 3. "
               + "<b>b)</b> c steht im Quadrat: E = 0,001 kg · (3 · 10<sup>8</sup> m/s)² = 9 · 10<sup>13</sup> J. "
               + "<b>c)</b> w zählt nur die Neutronen, die wieder einen Kern spalten. Im Kraftwerk werden von dreien im Mittel zwei eingefangen oder entweichen: w = 1. "
               + "<b>d)</b> Nach einer Halbwertszeit strahlt der Abfall noch halb so stark; erst nach 10 Halbwertszeiten ist weniger als ein Tausendstel übrig. "
               + "<b>e)</b> Tritium ist radioaktiv, und die schnellen Neutronen machen die Wände des Reaktors radioaktiv; dieser Abfall klingt aber in Jahrzehnten ab.</p>"
               + f"<h2>Aufgabe 6 {OPTIONAL}</h2><p><b>a)</b> Wird weniger eingefangen, löst jede Spaltung mehr als eine weitere aus: w &gt; 1, die Leistung wächst, macht mehr Dampf und wächst weiter. "
               + "<b>b)</b> 5 % · 0,12 = " + w(5 * 120 / 1000, de(5 * 120 / 1000, 1), "risiko", H=120) + " %.</p>"
               + f"<h2>Aufgabe 7 {OPTIONAL}</h2><p><b>a)</b> NIF: Q = 3,15 : 2,05 ≈ " + w(3.15 / 2.05, de(3.15 / 2.05, 2), "quotient", a=3.15, b=2.05) + "; ITER: Q = 500 : 50 = "
               + w(10, "10", "quotient", a=500, b=50) + ". <b>b)</b> Q vergleicht nur mit der Energie im Brennstoff; die Laser brauchten fast hundertmal so viel aus dem Netz, und ein Kraftwerk muss alle Verluste wieder hereinholen.</p>")
    return {"seite": "kernenergie", "titel": titel, "seiten": [s1, s2], "loesung": [loesung]}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-as{k}.html", b["seiten"], False), (f"arbeitsblatt-as{k}-loesung.html", b["loesung"], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung).replace("</style>", NK_CSS + "</style>"), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "as-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


# Massenzahl über der Ordnungszahl, rechtsbündig vor dem Kurzzeichen.
NK_CSS = (".nkw { white-space: nowrap; } .nk { display: inline-flex; flex-direction: column; align-items: flex-end; font-size: 0.7em; line-height: 1; vertical-align: -0.4em; margin-right: 0.05em; }"
          ".nk sup, .nk sub { font-size: 1em; line-height: 1; vertical-align: baseline; position: static; }")

BLAETTER = [blatt1, blatt2]

if __name__ == "__main__":
    main()
