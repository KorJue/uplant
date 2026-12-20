#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Atombau und ionisierende Strahlung“ (Physik, Klasse 9, zwei Seiten).

Derselbe Bauplan wie bei den Einheiten der Klasse 8 (ta-arbeitsblaetter.py, nach der Vorlage des Projektinhabers): ein
Arbeitsblatt über zwei Seiten DIN A4 hoch — Fachbegriffe zum Einsetzen, nummerierte Aufgaben zu jedem Abschnitt der
Seite mit Abbildungen, Tabellen und Koordinatensystemen, ein Merke-Kasten, „Finde den Fehler“ mit den typischen Fehlern
aus den Achtung-Kästen und Hinweise zum Nachschlagen im Lernpfad — und ein Lösungsblatt über eine Seite. Aufgaben zu
optionalen Abschnitten (Tschernobyl, Fusionsforschung) stehen gestrichelt hinter allen Pflichtaufgaben.

Setzen und Zeichnen übernimmt das Skript von ta-arbeitsblaetter.py (dieselben Helfer, dasselbe Aussehen). Jede Zahl
einer Lösung entsteht hier aus den Angaben der Aufgabe, trägt sie als data-Attribute (w()) und wird von
tests/physik/test-as-arbeitsblaetter.js auf eigenem Weg nachgerechnet; die Lösungsfiguren entstehen aus denselben Zahlen.
Die Halbwertszeit wird nur für ganze Vielfache von T gerechnet und gezeichnet — Punkte, keine Kurve: Die
Exponentialfunktion kommt in der Mathematik erst in Klasse 10.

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


def blatt1():
    titel = "Atome und ihre Strahlung – Streuversuch, Atomkern, Zählrohr, Strahlungsarten, Zerfall"
    begriffe = ["Atomkern", "Atomhülle", "Elektronen", "Protonen", "Neutronen", "Ordnungszahl", "Massenzahl", "Isotope", "Ion",
                "Nullrate", "Zählrate", "Halbwertszeit", "Mutterkern", "Tochterkern"]
    l1 = Lueckentext(["Ein Atom besteht aus einem winzigen, positiv geladenen ", (24, "Atomkern"), " und der ", (24, "Atomhülle"), " aus negativ geladenen ",
                      (22, "Elektronen"), "."], begriffe)
    l2 = Lueckentext(["Im Kern sitzen positiv geladene ", (20, "Protonen"), " und ungeladene ", (20, "Neutronen"), ". Die Zahl der Protonen heißt ",
                      (24, "Ordnungszahl"), ", die Zahl aller Kernbausteine ", (22, "Massenzahl"), ". Kerne mit gleicher Ordnungszahl und verschiedener Neutronenzahl sind ",
                      (18, "Isotope"), "; ein Atom mit zu vielen oder zu wenigen Elektronen ist ein ", (12, "Ion"), "."], begriffe)
    l3 = Lueckentext(["Ohne Präparat misst das Zählrohr die ", (20, "Nullrate"), ". Die Zahl der Impulse je Minute heißt ", (20, "Zählrate"), "."], begriffe)
    l5 = Lueckentext(["Beim Zerfall wird aus dem ", (24, "Mutterkern"), " ein ", (24, "Tochterkern"), "."], begriffe)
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
    tab6 = ('<table data-tabelle="halbieren"><tr><th>Zeit t in d</th>' + "".join(f'<td class="mitte">{k * T6}</td>' for k in ks) + "</tr>"
            '<tr><th>Halbwertszeiten k</th>' + "".join(f'<td class="mitte">{k}</td>' for k in ks) + "</tr>"
            '<tr><th>Kerne</th>' + '<td class="mitte">800</td>' + '<td class="leer"></td>' * (len(ks) - 1) + "</tr></table>")
    tab2 = ('<table data-tabelle="nuklide"><tr><th>Nuklid</th><th>Protonen Z</th><th>Neutronen N</th><th>Massenzahl A</th><th>Elektronen im neutralen Atom</th></tr>'
            + "".join(f'<tr><td>{n}</td><td class="mitte">{z}</td><td class="leer"></td><td class="mitte">{a}</td><td class="leer"></td></tr>' for n, z, a, _ in nuklide) + "</table>")
    tab4 = ('<table data-tabelle="absorber"><tr><th>Absorber</th>' + "".join(f'<td class="mitte">{n}</td>' for n, _ in mess4) + "</tr>"
            '<tr><th>Zählrate in Impulse/min</th>' + "".join(f'<td class="mitte">{z}</td>' for _, z in mess4) + "</tr>"
            '<tr><th>Nettozählrate</th>' + '<td class="leer"></td>' * len(mess4) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe)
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
                    + '</div><div style="flex: 0 0 82mm">' + figur(abb_halbieren(), "Abb. 3: Kerne nach k Halbwertszeiten") + "</div></div>")
          + aufgabe(7, "Finde den Fehler", "sec-atomkern sec-nachweis sec-strahlungsarten sec-nuklidkarte sec-halbwertszeit",
                    teil("a", "Caroline sagt: „Sauerstoff-17 hat 17 Protonen.“") + linien(1)
                    + teil("b", "Thomas misst mit Präparat 300 Impulse/min und schreibt: „Das Präparat liefert 300 Impulse/min.“ Die Nullrate ist 24 Impulse/min.") + linien(1)
                    + teil("c", "Michael meint: „Nach zwei Halbwertszeiten ist alles zerfallen.“") + linien(1)
                    + teil("d", "Simone sagt: „Ein Apfel, den man mit γ-Strahlung bestrahlt hat, ist danach radioaktiv.“") + linien(1)
                    + teil("e", "Johannes schreibt: „Beim β-Zerfall verlässt ein Elektron die Hülle.“") + linien(1))
          + nachschlagen([
              ("Lernpfad „Atome und ihre Strahlung“, Abschnitte 1 bis 3", "– Streuversuch mit verstellbarem Kern, Atom bauen, Zählrohr mit fünf Messungen", None),
              ("Abschnitte 4 bis 6", "– Absorber für α, β und γ, Zerfallsreihe von Uran-238, 400 Kerne beim Zerfall", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    p1 = 100 / q1 ** 2
    zeilen2 = "".join(f"<tr><td>{n}</td><td>{z}</td><td>{w(a - z, de(a - z, 0), 'neutronen', A=a, Z=z)}</td><td>{a}</td><td>{w(z, de(z, 0), 'elektronen', Z=z)}</td></tr>" for n, z, a, _ in nuklide)
    r0, r, netto = N0_3 / t3, N_3 / t3, N_3 / t3 - N0_3 / t3
    zeilen4 = "".join(f"<td>{w(zz - R0_4, de(zz - R0_4, 0), 'differenz', a=zz, b=R0_4)}</td>" for _, zz in mess4)
    pk = [(k, K6 / 2 ** k) for k in ks]
    zeilen6 = "".join(f"<td>{w(K6 / 2 ** k, de(K6 / 2 ** k, 0), 'rest', N0=K6, k=k)}</td>" for k in ks)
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
               + w(K6 - K6 / 16, de(K6 - K6 / 16, 0), "zerfallen", N0=K6, k=4) + " zerfallen.</p></div>"
               + '<div style="flex: 0 0 64mm">' + figur(abb_halbieren(pk, 0.78), "Jede Halbwertszeit halbiert den Rest") + "</div></div>"
               + "<h2>Aufgabe 7</h2><p><b>a)</b> 17 ist die Massenzahl; Sauerstoff hat Z = 8 Protonen und 17 − 8 = 9 Neutronen. "
               + "<b>b)</b> Die Nullrate gehört abgezogen: 300 − 24 = " + w(276, "276", "differenz", a=300, b=24) + " Impulse/min. "
               + "<b>c)</b> Nach zwei Halbwertszeiten ist noch ein Viertel da: Jede Halbwertszeit halbiert nur den Rest. "
               + "<b>d)</b> Bestrahlt heißt nicht radioaktiv: Radioaktiv ist nur ein Stoff, dessen Kerne zerfallen. "
               + "<b>e)</b> Das Elektron kommt aus dem Kern: Ein Neutron wird zum Proton, die Ordnungszahl steigt um 1.</p>")
    return {"seite": "atome-und-strahlung", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Blatt 2: Nutzen und Gefahren der Kernenergie ════════════════

def abb_abstand(punkte=None, skala=1.0):
    a = Achsen(13, 4.5, 64, 34, 0, 4, 0, 40)
    t = a.gitter(1, 10, "Abstand d in m", "Dosisleistung in µSv/h", xfein=0.5, yfein=5)
    for x, y in punkte or []:
        t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
    return svg(82, 47, t, skala, data_abb="abstand")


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
    titel = "Nutzen und Gefahren der Kernenergie – Dosis, Strahlenschäden, Kernspaltung, Kraftwerk, Kernfusion"
    begriffe = ["Energiedosis", "Gray", "Äquivalenzdosis", "Sievert", "Frühschäden", "Spätschäden", "Schwelle", "Abstand", "Abschirmung",
                "Aufenthaltsdauer", "Aktivität", "Kernspaltung", "Massendefekt", "Kettenreaktion", "Kernfusion"]
    l1 = Lueckentext(["Die aufgenommene Energie je Kilogramm ist die ", (22, "Energiedosis"), " in ", (12, "Gray"), "; die ", (24, "Äquivalenzdosis"),
                      " in ", (14, "Sievert"), " bewertet sie nach der Strahlungsart."], begriffe)
    l2 = Lueckentext([(18, "Frühschäden"), " gibt es erst oberhalb einer ", (14, "Schwelle"), "; für ", (18, "Spätschäden"), " gibt es keine."], begriffe)
    l3 = Lueckentext(["Die vier Regeln des Strahlenschutzes: ", (16, "Abstand"), ", ", (20, "Abschirmung"), ", ", (24, "Aufenthaltsdauer"), " und ", (16, "Aktivität"), "."], begriffe)
    l4 = Lueckentext(["Bei der ", (22, "Kernspaltung"), " sind die Teilchen nachher leichter; der ", (22, "Massendefekt"), " wird zu Energie."], begriffe)
    l5 = Lueckentext(["Freie Neutronen spalten weitere Kerne: eine ", (24, "Kettenreaktion"), "."], begriffe)
    l7 = Lueckentext(["Bei der ", (20, "Kernfusion"), " verschmelzen leichte Kerne."], begriffe)
    # 1: Äquivalenzdosis
    E1, m1 = 4, 20                # mJ, kg
    # 2: Früh- und Spätschäden
    dosen2 = [0.02, 10, 800, 5000]
    H2, N2 = 20, 10000
    # 3: Abstandsgesetz
    D1, ds, t1, d1t = 36, [1, 2, 3, 4], 30, 3
    tab1 = ('<table data-tabelle="abstand"><tr><th>Abstand d in m</th>' + "".join(f'<td class="mitte">{d}</td>' for d in ds) + "</tr>"
            '<tr><th>Dosisleistung in µSv/h</th>' + f'<td class="mitte">{D1}</td>' + '<td class="leer"></td>' * (len(ds) - 1) + "</tr></table>")
    # 4: Spaltung, Massen auf vier Stellen wie auf der Seite
    mU, mN4, mXe, mSr = 235.0439, 1.0087, 139.9216, 93.9154
    A1, k3 = 140, 2               # Xenon-140, zwei Neutronen
    # 6: Abfall
    T4, A4, k4 = 30, 800000, 4    # Cäsium-137
    # 7: Fusion D + T
    mD, mT, mHe, mn = 2.014102, 3.016049, 4.002602, 1.008665
    m2 = 2                        # g Brennstoff
    tab2 = ('<table data-tabelle="schaeden"><tr><th>Äquivalenzdosis, kurz hintereinander</th>' + "".join(f'<td class="mitte">{de(h, 2 if h < 1 else 0)} mSv</td>' for h in dosen2) + "</tr>"
            '<tr><th>Frühschäden? Wenn ja, welche?</th>' + '<td class="leer"></td>' * len(dosen2) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe)
          + aufgabe(1, "Energiedosis und Äquivalenzdosis", "sec-dosis",
                    f"<p>Strahlungs-Wichtungsfaktor w<sub>R</sub>: 20 für α-Strahlung, 1 für β- und γ-Strahlung.</p>"
                    + teil("a", f"Ein Körperteil mit {m1} kg nimmt durch α-Strahlung die Energie {E1} mJ auf. Berechne die Energiedosis D und die Äquivalenzdosis H.") + linien(2)
                    + teil("b", "Wie groß wäre H, wenn dieselbe Energie von γ-Strahlung käme? Warum zählt α-Strahlung stärker?") + linien(1)
                    + teil("c", l1.blatt()))
          + aufgabe(2, "Früh- und Spätschäden", "sec-schaeden",
                    teil("a", "Trage ein, ob und welche Frühschäden zu erwarten sind (Schwelle etwa 500 mSv).") + tab2
                    + teil("b", f"Simone bekommt bei einer Untersuchung zusätzlich {H2} mSv. Um wie viel Prozent steigt ihr Risiko, später an Krebs zu sterben (etwa 5 % je Sievert)? Wie viele von {tausend(N2)} Menschen mit dieser Dosis trifft es im Mittel?") + linien(2)
                    + teil("c", l2.blatt()))
          + aufgabe(3, "Abstand halten", "sec-strahlenschutz",
                    f"<p>Ein kleines γ-Präparat hat in 1 m Abstand die Dosisleistung {D1} µSv/h.</p>" + tab1
                    + '<div class="neben"><div>'
                    + teil("a", "Ergänze die Tabelle und trage die Werte als Punkte in Abb. 1 ein.") + linien(1)
                    + teil("b", f"Thomas arbeitet {t1} min lang in {d1t} m Abstand. Welche Dosis nimmt er auf?") + linien(2)
                    + teil("c", l3.blatt()) + '</div><div style="flex: 0 0 82mm">' + figur(abb_abstand(), "Abb. 1: Dosisleistung und Abstand") + "</div></div>")
          + aufgabe(4, "Kernspaltung und Massendefekt", "sec-spaltung",
                    teil("a", f"Ergänze die Spaltgleichung: {nk(235, 92, 'U')} + {nk(1, 0, 'n')} → {nk(A1, 54, 'Xe')} + {nk('?', '?', 'Sr')} + {k3} {nk(1, 0, 'n')}") + linien(1)
                    + teil("b", f"Massen: Uran-235 {de(mU, 4)} u, Neutron {de(mN4, 4)} u, Xenon-140 {de(mXe, 4)} u, Strontium-94 {de(mSr, 4)} u. Berechne den Massendefekt Δm.") + linien(2)
                    + teil("c", l4.blatt())))
    s2 = ('<div class="merke"><p><b>Merke:</b> D = E : m, H = w<sub>R</sub> · D. Frühschäden ab etwa 500 mSv, Spätschäden ohne Schwelle (etwa 5 % je Sv). '
          'Δm = vorher − nachher, E = Δm · c², c = 3 · 10<sup>8</sup> m/s. Generation g: w<sup>g</sup> Spaltungen.</p></div>'
          + aufgabe(5, "Kettenreaktion", "sec-kettenreaktion",
                    '<div class="neben"><div>'
                    + teil("a", "In Abb. 2 löst jede Spaltung 3 weitere aus. Zeichne Generation 2 fertig. Wie viele Spaltungen sind es in Generation 3, wie viele in den Generationen 0 bis 3 zusammen?") + linien(1)
                    + teil("b", l5.blatt() + " Wie viele Neutronen jeder Spaltung dürfen im Kraftwerk im Mittel eine neue Spaltung auslösen?") + linien(1)
                    + '</div><div style="flex: 0 0 64mm">' + figur(abb_kette(1, 0.8), "Abb. 2: Kettenreaktion") + "</div></div>")
          + aufgabe(6, "Kraftwerk und Abfall", "sec-kraftwerk",
                    teil("a", f"Eine Probe Cäsium-137 (Halbwertszeit {T4} a) hat die Aktivität {tausend(A4)} Bq. Welche Aktivität hat sie nach {k4 * T4} a?") + linien(1)
                    + teil("b", "Nach wie vielen Halbwertszeiten ist weniger als ein Tausendstel übrig? Wie viele Jahre sind das bei Plutonium-239 (24.110 a)?") + linien(1))
          + aufgabe(7, "Kernfusion", "sec-fusion",
                    teil("a", f"Deuterium ({de(mD, 6)} u) und Tritium ({de(mT, 6)} u) verschmelzen zu Helium-4 ({de(mHe, 6)} u) und einem Neutron ({de(mn, 6)} u). Berechne Δm in u und in Prozent der Masse vorher.") + linien(1)
                    + teil("b", f"Wie viel Energie wird frei, wenn {m2} g Brennstoff so verschmelzen? Rechne mit c = 3 · 10<sup>8</sup> m/s und gib das Ergebnis in Milliarden Joule an.") + linien(1)
                    + teil("c", l7.blatt() + " Wie viel mal so viel Energie liefert ein Gramm wie bei der Spaltung von Uran-235 (0,0791 %)? ______"))
          + aufgabe(8, "Finde den Fehler", "sec-dosis sec-schaeden sec-strahlenschutz sec-spaltung sec-kettenreaktion sec-kraftwerk sec-fusion",
                    teil("a", "Caroline sagt: „1 mGy α-Strahlung sind 1 mSv.“") + linien(1)
                    + teil("b", "Johannes meint: „Unter 500 mSv gibt es überhaupt kein Risiko.“") + linien(1)
                    + teil("c", "Michael sagt: „Wenn ich doppelt so weit weggehe, bekomme ich die halbe Dosis.“") + linien(1)
                    + teil("d", "Petra rechnet E = Δm · c mit Δm = 0,001 kg und c = 3 · 10<sup>8</sup> m/s.") + linien(1))
          + aufgabe(9, "Die Katastrophe von Tschernobyl", "sec-tschernobyl",
                    teil("a", "Dampf fängt weniger Neutronen ein als Wasser. Erkläre, warum die Leistung stieg, als immer mehr Kühlwasser verdampfte.") + linien(1)
                    + teil("b", "Aufräumarbeiter nahmen im Mittel 120 mSv auf. Um wie viel Prozent stieg ihr Risiko, später an Krebs zu sterben?") + linien(1), optional=True)
          + aufgabe(10, "ITER und die Fusionsforschung", "sec-fusionsforschung",
                    teil("a", "Berechne Q: NIF 2022 setzte 3,15 MJ frei, die Laser steckten 2,05 MJ hinein; ITER soll 500 MW aus 50 MW Heizleistung machen. Warum ist Q > 1 noch kein Kraftwerk, wenn die Laser von NIF rund 300 MJ aus dem Netz brauchten?") + linien(2), optional=True)
          + nachschlagen([
              ("Lernpfad „Nutzen und Gefahren der Kernenergie“, Abschnitte 1 bis 3", "– Zellen mit dichter und lockerer Spur, Dosisleiter, Abstand und Bleiplatten", None),
              ("Abschnitte 4 bis 9", "– Massen vor und nach der Spaltung, Kettenreaktion als Baum, Abklingen des Abfalls, Fusion; optional Tschernobyl und Fusionsforschung", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    D_1 = E1 / m1
    frueh = {0.02: "nein", 10: "nein", 800: "ja: verändertes Blutbild", 5000: "ja: Lebensgefahr"}
    zeilen2 = "".join(f"<td>{frueh[h]}</td>" for h in dosen2)
    pk = [(d, D1 / d ** 2) for d in ds]
    zeilen1 = "".join(f"<td>{w(D1 / d ** 2, de(D1 / d ** 2, 2), 'abstand', D1=D1, d=d)}</td>" for d in ds)
    dl = D1 / d1t ** 2
    vor4, nach4 = [mU, mN4], [mXe, mSr, mN4, mN4]
    dm4 = sum(vor4) - sum(nach4)
    gleich(round(dm4, 4), 0.1982, "Massendefekt Xenon und Strontium")
    vor, nach = mD + mT, mHe + mn
    dm = vor - nach
    gleich(round(dm, 6), 0.018884, "Massendefekt D + T")
    E = m2 / 1000 * (dm / vor) * 9e16
    proz = round(100 * dm / vor, 4)
    A2 = 236 - A1 - k3
    A4e = A4 / 2 ** k4
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + f"<h2>Aufgabe 1</h2><p><b>a)</b> D = {E1} mJ : {m1} kg = " + w(D_1, de(D_1, 1), "energiedosis", E=E1, m=m1) + " mGy; H = 20 · D = "
               + w(20 * D_1, de(20 * D_1, 0), "aequivalenz", wR=20, E=E1, m=m1) + " mSv. <b>b)</b> γ: H = 1 · D = " + w(D_1, de(D_1, 1), "aequivalenz", wR=1, E=E1, m=m1)
               + f" mSv; α-Teilchen ionisieren auf kurzem Weg sehr dicht. <b>c)</b> {l1.loesung()}.</p>"
               + "<h2>Aufgabe 2</h2><table><tr><th>Dosis</th>" + "".join(f"<td>{de(h, 2 if h < 1 else 0)} mSv</td>" for h in dosen2) + "</tr><tr><th>Frühschäden</th>" + zeilen2 + "</tr></table>"
               + f"<p><b>b)</b> 5 % · {de(H2 / 1000, 2)} = " + w(5 * H2 / 1000, de(5 * H2 / 1000, 1), "risiko", H=H2) + " %; von " + tausend(N2) + " Menschen im Mittel "
               + w(N2 * 0.05 * H2 / 1000, de(N2 * 0.05 * H2 / 1000, 0), "faelle", N=N2, H=H2) + f". <b>c)</b> {l2.loesung()}.</p>"
               + '<h2>Aufgabe 3</h2><div class="neben"><div><table><tr><th>d in m</th>' + "".join(f"<td>{d}</td>" for d in ds) + "</tr><tr><th>µSv/h</th>" + zeilen1 + "</tr></table>"
               + f"<p><b>b)</b> In {d1t} m: {D1} : {d1t}² = " + w(dl, de(dl, 0), "abstand", D1=D1, d=d1t) + f" µSv/h; Dosis in {t1} min: "
               + w(dl * t1 / 60, de(dl * t1 / 60, 0), "dosis", dl=dl, t=t1, zwischen=("dl",)) + " µSv. "
               + f"<b>c)</b> {l3.loesung()}.</p></div>" + '<div style="flex: 0 0 55mm">' + figur(abb_abstand(pk, 0.64), "Doppelter Abstand: ein Viertel") + "</div></div>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> oben: 235 + 1 = " + f"{A1} + A + {k3}, also A = " + w(A2, de(A2, 0), "spaltprodukt", A1=A1, k=k3)
               + "; unten: 92 + 0 = 54 + Z, also Z = " + w(38, "38", "differenz", a=92, b=54) + f": {nk(A2, 38, 'Sr')}. "
               + "<b>b)</b> vorher " + w(sum(vor4), de(sum(vor4), 4), "summe", werte=vor4) + " u, nachher " + w(sum(nach4), de(sum(nach4), 4), "summe", werte=nach4)
               + " u, Δm = " + w(dm4, de(dm4, 4), "massendefekt", vor=vor4, nach=nach4) + f" u. <b>c)</b> {l4.loesung()}.</p>"
               + '<h2>Aufgabe 5</h2><div class="neben"><div><p><b>a)</b> Generation 3: 3³ = ' + w(27, "27", "generation", w=3, g=3) + " Spaltungen; zusammen 1 + 3 + 9 + 27 = " + w(40, "40", "gesamt", w=3, g=3)
               + f". <b>b)</b> {l5.loesung()}; genau eines (w = 1).</p></div>" + '<div style="flex: 0 0 48mm">' + figur(abb_kette(2, 0.58), "Generation 2: 3 · 3 = 9") + "</div></div>"
               + f"<h2>Aufgabe 6</h2><p><b>a)</b> {k4 * T4} a sind {k4} Halbwertszeiten: {tausend(A4)} Bq · (½)<sup>{k4}</sup> = "
               + w(A4e, tausend(A4e), "rest", zwischen=("k",), N0=A4, k=k4) + " Bq. <b>b)</b> Nach 10 Halbwertszeiten: (½)<sup>10</sup> = 1 : 1024; bei Plutonium-239 10 · 24.110 a = "
               + w(241100, tausend(241100), "zeit", zwischen=("k",), k=10, T=24110) + " a.</p>"
               + "<h2>Aufgabe 7</h2><p><b>a)</b> vorher " + w(vor, de(vor, 6), "summe", werte=[mD, mT]) + " u, nachher " + w(nach, de(nach, 6), "summe", werte=[mHe, mn])
               + " u, Δm = " + w(dm, de(dm, 6), "massendefekt", vor=[mD, mT], nach=[mHe, mn]) + " u, das sind " + w(100 * dm / vor, de(100 * dm / vor, 4), "prozent", vor=[mD, mT], nach=[mHe, mn]) + " %. "
               + f"<b>b)</b> Δm = {m2} g · {de(proz, 4)} % ≈ {de(m2 * dm / vor, 6)} g; E = Δm · c² ≈ " + w(E / 1e9, de(E / 1e9, 1), "energie", m=m2, vor=[mD, mT], nach=[mHe, mn])
               + f" Milliarden J. <b>c)</b> {l7.loesung()}; {de(proz, 4)} : 0,0791 ≈ " + w(proz / 0.0791, de(proz / 0.0791, 1), "quotient", a=proz, b=0.0791) + "-mal so viel.</p>"
               + "<h2>Aufgabe 8</h2><p><b>a)</b> Bei α-Strahlung ist w<sub>R</sub> = 20: 1 mGy sind 20 mSv. "
               + "<b>b)</b> Unter etwa 500 mSv gibt es keine Frühschäden; Spätschäden haben keine Schwelle, ihr Risiko ist nur klein. "
               + "<b>c)</b> Doppelter Abstand: ein Viertel, nicht die Hälfte — die Strahlung verteilt sich auf eine doppelt so breite und doppelt so hohe Fläche. "
               + "<b>d)</b> c steht im Quadrat: E = 0,001 kg · (3 · 10<sup>8</sup> m/s)² = 9 · 10<sup>13</sup> J.</p>"
               + f"<h2>Aufgabe 9 {OPTIONAL}</h2><p><b>a)</b> Wird weniger eingefangen, löst jede Spaltung mehr als eine weitere aus: w &gt; 1, die Leistung wächst, macht mehr Dampf und wächst weiter. "
               + "<b>b)</b> 5 % · 0,12 = " + w(5 * 120 / 1000, de(5 * 120 / 1000, 1), "risiko", H=120) + " %.</p>"
               + f"<h2>Aufgabe 10 {OPTIONAL}</h2><p><b>a)</b> NIF: Q = 3,15 : 2,05 ≈ " + w(3.15 / 2.05, de(3.15 / 2.05, 2), "quotient", a=3.15, b=2.05) + "; ITER: Q = 500 : 50 = "
               + w(10, "10", "quotient", a=500, b=50) + ". Q vergleicht nur mit der Energie im Brennstoff; die Laser brauchten fast hundertmal so viel aus dem Netz, und ein Kraftwerk muss alle Verluste wieder hereinholen.</p>")
    return {"seite": "kernenergie", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-as{k}.html", b["seiten"], False), (f"arbeitsblatt-as{k}-loesung.html", [b["loesung"]], True)):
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
