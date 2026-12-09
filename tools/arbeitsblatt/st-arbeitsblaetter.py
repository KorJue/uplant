#!/usr/bin/env python3
"""Arbeitsblätter zur Lernkontrolle für die acht Themen der Wahrscheinlichkeitsrechnung (MSS 13).

Bauplan wie bei den Termseiten der Klasse 8 (Aufgabe k gehört zu Abschnitt k, „Finde den Fehler“ mit den typischen
Fehlern, ein Lösungsblatt mit Auswertung „typischer Fehler → Abschnitt, Achtung-Kasten“), aber über ZWEI Seiten
DIN A4 hoch: Die Themen haben fünf bis zehn Abschnitte, und Baumdiagramme, Vierfeldertafeln und Histogramme brauchen
Platz. Grund- und Leistungskurs stehen wie auf der Seite auf einem Blatt: Die Aufgaben zu den Leistungskursabschnitten
folgen auf die Grundkurs-Aufgaben, violett umrandet und mit der Marke „LK“; „Finde den Fehler“ steht am Schluss und
fragt nur Grundkurs-Stoff ab.

Nichts wird von Hand ausgerechnet. Jede Zahl einer Lösung entsteht über w() aus einer benannten Rechenart (ARTEN) und
den Angaben der Aufgabe und trägt beides als data-Attribute; tests/mss13/test-arbeitsblaetter.js rechnet jede Art auf
eigenem Weg nach und verlangt, dass jede Angabe in der Aufgabe (oder als Zwischenergebnis in ihrer Lösung) steht.
Fehlerbeispiele („Finde den Fehler“) entstehen über fw() aus einer falschen und der richtigen Rechnung — die Prüfung
verlangt, dass sie sich sichtbar unterscheiden. Baumdiagramme, Vierfeldertafeln und Histogramme werden aus denselben
Zahlen gezeichnet und tragen sie als data-Attribute. Wo Φ im Spiel ist, rechnet das Skript zusätzlich mit den auf
vier Stellen gerundeten Tabellenwerten und bricht ab, wenn Tabelle und Rechner nicht dasselbe liefern.

    python3 st-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-st<k>[-loesung].html und st-blaetter.txt
    node blatt.js st                               misst jede Seite und schreibt die sechzehn PDFs
"""
import html
import itertools
import json
import math
import pathlib
import re
import sys
from fractions import Fraction as Fr

HIER = pathlib.Path(__file__).resolve().parent
WURZEL = HIER.parent.parent
EINHEIT = WURZEL / "mathematik/mss13/01-wahrscheinlichkeitsrechnung"
ZIEL = "mathematik/mss13/01-wahrscheinlichkeitsrechnung"
ORDNER = {1: "01-grundbegriffe-baumdiagramme-vierfeldertafel", 2: "02-bedingte-wahrscheinlichkeit", 3: "03-baumdiagramme-umdrehen",
          4: "04-stochastische-unabhaengigkeit", 5: "05-bernoulli-ketten-binomialverteilung", 6: "06-normalverteilung",
          7: "07-schaetzen-von-wahrscheinlichkeiten", 8: "08-testen-von-hypothesen"}


# ---------- Zahlen ----------

def de(x, stellen=4):
    """Deutsche Schreibweise wie auf den Seiten: Dezimalkomma, echtes Minus, ohne überflüssige Nullen, Tausenderpunkt
    erst ab fünf Stellen (1068, aber 10.000). Gerundet wird vor der Ausgabe, damit kein „−0“ entsteht."""
    g = round(float(x), stellen)
    if g == 0:
        g = 0.0
    s = f"{abs(g):.{stellen}f}" if stellen > 0 else f"{abs(g):.0f}"
    if "." in s:
        s = s.rstrip("0").rstrip(".")
    ganz, _, rest = s.partition(".")
    if len(ganz) >= 5:
        ganz = f"{int(ganz):,}".replace(",", ".")
    s = ganz + ("," + rest if rest else "")
    return ("−" if g < 0 else "") + s


def bruch(z, n):
    return f'<span class="bruch"><span class="z">{z}</span><span class="n">{n}</span></span>'


def frak(q):
    """Ein Bruch, gekürzt, als echter Bruch gesetzt (ganze Zahlen ohne Nenner)."""
    q = Fr(q)
    return str(q.numerator) if q.denominator == 1 else bruch(q.numerator, q.denominator)


# ---------- Rechenarten ----------
# Jede Art rechnet aus benannten Angaben einen Wert. Die Prüfung hat für jede Art eine eigene Umsetzung.

def nck(n, k):
    return math.comb(n, k)


def Bw(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)


def Fw(n, p, k):
    return sum(Bw(n, p, i) for i in range(0, k + 1)) if k >= 0 else 0.0


def phi_(z):
    return math.exp(-z * z / 2) / math.sqrt(2 * math.pi)


def Phi_(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def tab(z):
    """Φ wie aus der Tabelle: z auf zwei Stellen (muss es schon sein), Φ auf vier Stellen gerundet."""
    assert abs(z * 100 - round(z * 100)) < 1e-9, f"z = {z} steht so nicht in der Tabelle"
    return round(Phi_(z), 4)


def sig(n, p):
    return math.sqrt(n * p * (1 - p))


def kleinstes(bed, ab=1, bis=10 ** 6):
    """Das kleinste n ab „ab“, für das bed(n) gilt — durch Abzählen, ohne Formel."""
    for n in range(ab, bis):
        if bed(n):
            return n
    raise AssertionError("kein n gefunden")


def ki_genau(h, n, c):
    """Die genauen Grenzen des Konfidenzintervalls: Nullstellen von (1 + c²/n)p² − (2h + c²/n)p + h²."""
    a, b, cc = 1 + c * c / n, -(2 * h + c * c / n), h * h
    w_ = math.sqrt(b * b - 4 * a * cc)
    return (-b - w_) / (2 * a), (-b + w_) / (2 * a)


def wuerfelpaar(ereignisse):
    treffer = sum(1 for a in range(1, 7) for b in range(1, 7) if all(PRAEDIKAT2[e](a, b) for e in ereignisse))
    return Fr(treffer, 36)


PRAEDIKAT2 = {
    "w1_gerade": lambda a, b: a % 2 == 0, "w2_gerade": lambda a, b: b % 2 == 0,
    "summe_ungerade": lambda a, b: (a + b) % 2 == 1,
}

ARTEN = {
    "quotient": lambda a, b: Fr(a, b) if isinstance(a, int) and isinstance(b, int) else a / b,
    "produkt": lambda faktoren: math.prod(Fr(f) if isinstance(f, str) else f for f in faktoren),
    "summe": lambda summanden: sum(Fr(s) if isinstance(s, str) else s for s in summanden),
    "differenz": lambda a, b: a - b,
    "gegen": lambda p: 1 - (Fr(p) if isinstance(p, str) else p),
    "potenz": lambda b, e: b ** e,
    "absteigend": lambda n, k: math.prod(range(n - k + 1, n + 1)),
    "geburtstag": lambda k: math.prod(Fr(365 - i, 365) for i in range(k)),
    "geburtstag_gegen": lambda k: 1 - math.prod(Fr(365 - i, 365) for i in range(k)),
    "gewichtet": lambda gewichte, quoten: sum(g * q for g, q in zip(gewichte, quoten)),
    "chance": lambda p: p / (1 - p),
    "lq": lambda se, sp: se / (1 - sp),
    "chance_nach": lambda p, se, sp, t: p / (1 - p) * (se / (1 - sp)) ** t,
    "wkt_aus_chance": lambda p, se, sp, t: (lambda o: o / (1 + o))(p / (1 - p) * (se / (1 - sp)) ** t),
    "untere": lambda a, b: max(0.0, a + b - 1),
    "obere": lambda a, b: min(a, b),
    "wuerfelpaar": lambda ereignisse: wuerfelpaar(ereignisse),
    "binom_frak": lambda n, z, nn, k: nck(n, k) * Fr(z, nn) ** k * (1 - Fr(z, nn)) ** (n - k),
    "erwartung": lambda xs, ps: sum(x * p for x, p in zip(xs, ps)),
    "varianz": lambda xs, ps: (lambda m: sum((x - m) ** 2 * p for x, p in zip(xs, ps)))(sum(x * p for x, p in zip(xs, ps))),
    "sigma": lambda xs, ps: math.sqrt((lambda m: sum((x - m) ** 2 * p for x, p in zip(xs, ps)))(sum(x * p for x, p in zip(xs, ps)))),
    "nck": lambda n, k: nck(n, k),
    "B": Bw,
    "F": Fw,
    "F_ge": lambda n, p, k: 1 - Fw(n, p, k - 1),
    "F_zw": lambda n, p, a, b: Fw(n, p, b) - Fw(n, p, a - 1),
    "F_gegen": lambda n, p, k: 1 - Fw(n, p, k),
    "mu": lambda n, p: n * p,
    "sigma_bin": sig,
    "varianz_bin": lambda n, p: n * p * (1 - p),
    "n_mind": lambda p, alpha: kleinstes(lambda n: 1 - (1 - p) ** n >= alpha),
    "mind1": lambda p, n: 1 - (1 - p) ** n,
    "hyper": lambda N, K, n, k: Fr(nck(K, k) * nck(N - K, n - k), nck(N, n)),
    "zwert": lambda x, mu, s: (x - mu) / s,
    "phi": phi_,
    "Phi": Phi_,
    "hoehe_std": lambda n, p, k: sig(n, p) * Bw(n, p, k),
    "lokal": lambda n, p, k: phi_((k - n * p) / sig(n, p)) / sig(n, p),
    "global_le": lambda n, p, k: Phi_((k + 0.5 - n * p) / sig(n, p)),
    "global_ge": lambda n, p, k: 1 - Phi_((k - 0.5 - n * p) / sig(n, p)),
    "global_zw": lambda n, p, a, b: Phi_((b + 0.5 - n * p) / sig(n, p)) - Phi_((a - 0.5 - n * p) / sig(n, p)),
    "n_platz": lambda p: 9 * (1 - p) / p,
    # Exakt mit Brüchen: 100 · 0,1 · 0,9 ist in Gleitkomma 9,000000000000002 und gälte sonst schon als „> 9“.
    "n_laplace": lambda p: kleinstes(lambda n: n * Fr(str(p)) * (1 - Fr(str(p))) > 9),
    "Phi_gegen": lambda z: 1 - Phi_(z),
    "normal_le": lambda mu, s, c: Phi_((c - mu) / s),
    "normal_zw": lambda mu, s, a, b: Phi_((b - mu) / s) - Phi_((a - mu) / s),
    "grenze": lambda mu, s, z: mu + z * s,
    "mu_aus": lambda c, z, s: c - z * s,
    "dichte_c": lambda L: Fr(2, L * L),
    "stetig_P": lambda L, a, b: Fr(b * b - a * a, L * L),
    "stetig_E": lambda L: Fr(2 * L, 3),
    "umg_lo": lambda n, p, c: n * p - c * sig(n, p),
    "umg_hi": lambda n, p, c: n * p + c * sig(n, p),
    "innen_lo": lambda n, p, c: math.ceil(n * p - c * sig(n, p)),
    "innen_hi": lambda n, p, c: math.floor(n * p + c * sig(n, p)),
    "aussen_lo": lambda n, p, c: round(n * p - c * sig(n, p)),
    "aussen_hi": lambda n, p, c: round(n * p + c * sig(n, p)),
    "Pb": lambda n, p, a, b: Fw(n, p, b) - Fw(n, p, a - 1),
    "sigma_h": lambda n, p: math.sqrt(p * (1 - p) / n),
    "ph_lo": lambda n, p, c: p - c * math.sqrt(p * (1 - p) / n),
    "ph_hi": lambda n, p, c: p + c * math.sqrt(p * (1 - p) / n),
    "n_sigma_h": lambda p, s: p * (1 - p) / (s * s),
    "ki_halb": lambda h, n, c: c * math.sqrt(h * (1 - h) / n),
    "ki_halb_falsch": lambda h, n, c: c * math.sqrt(h * (1 - h) * n),
    "ki_lo": lambda h, n, c: h - c * math.sqrt(h * (1 - h) / n),
    "ki_hi": lambda h, n, c: h + c * math.sqrt(h * (1 - h) / n),
    "ki_genau_lo": lambda h, n, c: ki_genau(h, n, c)[0],
    "ki_genau_hi": lambda h, n, c: ki_genau(h, n, c)[1],
    "ki_a": lambda n, c: 1 + c * c / n,
    "ki_b": lambda h, n, c: 2 * h + c * c / n,
    "umfang_roh": lambda c, h, d: c * c * h * (1 - h) / (d * d),
    "umfang": lambda c, h, d: math.ceil(c * c * h * (1 - h) / (d * d) - 1e-9),
    "g_rechts": lambda n, p, alpha: kleinstes(lambda g: 1 - Fw(n, p, g - 1) <= alpha, 0, n + 2),
    "g_links": lambda n, p, alpha: max(g for g in range(-1, n + 1) if Fw(n, p, g) <= alpha),
    "g_normal": lambda n, p, z: math.ceil(n * p + z * sig(n, p) + 0.5),
}


class Blatt:
    """Sammelt, was auf einem Blatt steht, damit Fehlerbeispiele und Lösungen dieselben Zahlen benutzen."""


def _json(g):
    """Angaben als JSON; Brüche als „z/n“ (auch in Listen)."""
    def roh(v):
        if isinstance(v, Fr):
            return f"{v.numerator}/{v.denominator}" if v.denominator != 1 else v.numerator
        if isinstance(v, (list, tuple)):
            return [roh(x) for x in v]
        return v
    return html.escape(json.dumps({k: roh(v) for k, v in g.items()}, ensure_ascii=False))


def wert(art, **g):
    return ARTEN[art](**g)


def _zahl(v):
    if isinstance(v, str):
        return frak(Fr(v))
    if isinstance(v, Fr):
        return frak(v)
    return de(v, 6)


def operanden(art, g):
    """Die Rechnung vor dem Ergebnis („0,15 + 0,35 + 0,15“), aus denselben Angaben."""
    if art == "summe":
        return " + ".join(_zahl(v) for v in g["summanden"]) + " "
    if art == "produkt":
        return " · ".join(_zahl(v) for v in g["faktoren"]) + " "
    if art == "gegen":
        return f"1 − {_zahl(g['p'])} "
    if art == "quotient":
        return f"{_zahl(g['a'])} : {_zahl(g['b'])} "
    raise AssertionError(f"keine Rechnung für {art}")


def w(art, stellen=4, prozent=False, zeichen=True, zwischen=(), anzeige=None, zeige=False, **g):
    """Ein gerechneter Wert. Er trägt Art und Angaben; die Prüfung rechnet ihn nach. Das Zeichen davor ist „=“, wenn die
    Anzeige den Wert genau trifft, sonst „≈“ — nicht „=“ für gerundete Werte. zwischen nennt Angaben, die selbst
    Zwischenergebnisse der Lösung sind; die stehen dann in der Lösung derselben Aufgabe."""
    v = wert(art, **g)
    x = float(v) * (100 if prozent else 1)
    genau = abs(round(x, stellen) - x) < 1e-9
    text = anzeige if anzeige is not None else de(x, stellen) + (" %" if prozent else "")
    z = ("= " if genau else "≈ ") if zeichen else ""
    zw = f' data-zwischen="{" ".join(zwischen)}"' if zwischen else ""
    vorn = operanden(art, g) if zeige else ""
    return (f'{vorn}<span class="w" data-art="{art}" data-stellen="{stellen}" data-prozent="{int(prozent)}" '
            f'data-gegeben="{_json(g)}"{zw}>{z}{text}</span>')


def wb(art, roh=None, zwischen=(), zeige=False, **g):
    """Ein Wert als gekürzter Bruch (Laplace, Urnen, Würfel); roh=(z, n) setzt den ungekürzten Bruch davor."""
    v = Fr(wert(art, **g))
    if roh is not None:
        assert Fr(*roh) == v, f"{roh} ist nicht {v}"
    vorn = f"{bruch(*roh)} = " if roh is not None and Fr(*roh).denominator != roh[1] else ""
    zw = f' data-zwischen="{" ".join(zwischen)}"' if zwischen else ""
    return (f'{operanden(art, g) if zeige else ""}<span class="w wb" data-art="{art}" data-gegeben="{_json(g)}"{zw}>= {vorn}{frak(v)}</span>')


def fw(art, richtig, stellen=4, prozent=False, zeichen=True, als_bruch=False, **g):
    """Ein absichtlich falscher Wert für „Finde den Fehler“: richtig = (art, angaben) der richtigen Rechnung. Beide
    müssen sich in der angezeigten Stellenzahl unterscheiden, sonst wäre der Fehler keiner."""
    v = float(wert(art, **g))
    r_art, r_g = richtig
    r = float(wert(r_art, **r_g))
    f_ = 100 if prozent else 1
    assert round(v * f_, stellen) != round(r * f_, stellen), f"Fehlerbeispiel {art} {g} trifft den richtigen Wert {r}"
    x = v * f_
    genau = abs(round(x, stellen) - x) < 1e-9
    z = ("= " if genau else "≈ ") if zeichen else ""
    anz = de(x, stellen) + (chr(160) + "%" if prozent else "")
    if als_bruch:
        z, anz = ("= " if zeichen else ""), frak(Fr(wert(art, **g)))
    return (f'<span class="w fw{" wb" if als_bruch else ""}" data-art="{art}" data-stellen="{stellen}" data-prozent="{int(prozent)}" '
            f'data-gegeben="{_json(g)}" data-richtig-art="{r_art}" data-richtig-gegeben="{_json(r_g)}">{z}{anz}</span>')


def tabelle_gleich_rechner(werte_tab, wert_genau, was):
    """Wo Φ aus der Tabelle kommt: Mit den gerundeten Tabellenwerten muss dasselbe herauskommen wie mit dem Rechner."""
    assert round(werte_tab, 4) == round(wert_genau, 4), f"{was}: Tabelle {werte_tab:.4f}, Rechner {wert_genau:.6f}"


def menge(elemente, art, name=None):
    """Eine Menge, aufgezählt; art sagt der Prüfung, welche Menge gemeint ist (z. B. „muenze2“ oder „1-8:primzahl“), und
    sie zählt mit eigenem Verfahren nach. Mit name folgt die Anzahl der Elemente („|Ω| = 4“)."""
    m = f'<span class="menge" data-art="{art}">{{{", ".join(str(e) for e in elemente)}}}</span>'
    if name:
        m += f', |{name}| = <span class="anzahl">{len(elemente)}</span>'
    return m


# ---------- Zeichnungen ----------

SCHWARZ, GRAU, BLAU, GRUEN, ORANGE, ROT, VIOLETT = "#1f2328", "#59636e", "#1d4ed8", "#157347", "#b3650a", "#b3261e", "#6d28d9"


def f(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def svg(b, h, inhalt, breite_mm=None, **attr):
    a = "".join(f' data-{k.replace("_", "-")}="{html.escape(str(v))}"' for k, v in attr.items())
    return (f'<svg viewBox="0 0 {f(b)} {f(h)}" width="{f(breite_mm or b)}mm" height="{f((breite_mm or b) * h / b)}mm"'
            f' xmlns="http://www.w3.org/2000/svg"{a}>{"".join(inhalt)}</svg>')


FETT = ' font-weight="700"'
MARKIERT = ' data-markiert="1"'
LEER = ' class="leer"'


def text(x, y, inhalt, groesse=3.4, farbe=SCHWARZ, anker="middle", fett=False, **attr):
    a = "".join(f' data-{k.replace("_", "-")}="{html.escape(str(v))}"' for k, v in attr.items())
    return (f'<text x="{f(x)}" y="{f(y)}" font-size="{groesse}" fill="{farbe}" text-anchor="{anker}"'
            f'{FETT if fett else ""} font-family="Liberation Sans, Arial, sans-serif"{a}>{inhalt}</text>')


def linie(x1, y1, x2, y2, farbe=SCHWARZ, breite=0.3):
    return f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{farbe}" stroke-width="{breite}"/>'


def p_text(p):
    """Beschriftung eines Astes: Brüche als „3/8“, Dezimalzahlen mit Komma."""
    if isinstance(p, Fr):
        return f"{p.numerator}/{p.denominator}" if p.denominator != 1 else str(p.numerator)
    return de(p, 4)


def baum(stufe1, stufe2, leer=(), pfade=True, falsch=False, breite=96.0, zeile=7.0, pfad_leer=False, anzeige=None):
    """Zweistufiges Baumdiagramm von links nach rechts. stufe1 = [(name, p)], stufe2 = {name: [(name, p)]}; Brüche
    bleiben Brüche. leer nennt Äste ("A" oder "A/B"), deren Wahrscheinlichkeit die Lernenden eintragen — dort steht ein
    leeres Kästchen, aber data-p trägt trotzdem den Wert, damit die Prüfung Arbeits- und Lösungsblatt vergleichen kann.
    falsch=True zeichnet einen absichtlich falschen Baum: Dann muss ein Knoten NICHT 1 ergeben."""
    p_text_ = anzeige or p_text
    summen = [sum(p for _, p in stufe1)] + [sum(p for _, p in stufe2[n]) for n, _ in stufe1]
    if falsch:
        assert any(abs(float(s_) - 1) > 1e-9 for s_ in summen), "falscher Baum, aber jeder Knoten ergibt 1"
    else:
        assert all(abs(float(s_) - 1) < 1e-12 for s_ in summen), f"Baum: ein Knoten ergibt nicht 1 ({summen})"
    blaetter = sum(len(stufe2[n]) for n, _ in stufe1)
    h = blaetter * zeile + 4
    # Die Äste sind lang genug, dass ein Eintragekästchen auf dem Ast Platz hat, ohne an die Knoten zu stoßen.
    # Platz rechts für die Pfadrechnung „0,064 · 0,9375 = 0,06“: geschätzt 1,62 Einheiten je Zeichen bei Schriftgröße 3.
    laengste = max(len(f"{p_text_(p1)} · {p_text_(p2)} = {p_text_(p1 * p2)}") for n1, p1 in stufe1 for _, p2 in stufe2[n1])
    rechts = breite - ((max(22.0, 1.62 * laengste) + 4.0) if pfade and not pfad_leer else 26.0 if pfad_leer else 5.0)
    x0, x1, x2 = 3.0, 3.0 + 0.47 * (rechts - 3.0), rechts - 3.0
    t = []
    y_wurzel = h / 2
    i = 0

    def beschriftung(xm, ym, p, schluessel, oben):
        if schluessel in leer:
            return (f'<rect x="{f(xm - 6)}" y="{f(ym - 3.4 if oben else ym - 0.2)}" width="12" height="4.2" rx="0.6" fill="#ffffff" '
                    f'stroke="{GRAU}" stroke-width="0.25" data-ast="{schluessel}" data-p="{float(p)!r}" data-leer="1"/>')
        return text(xm, ym - 0.9 if oben else ym + 3.0, p_text_(p), 3.1, BLAU, ast=schluessel, p=repr(float(p)), anzeige=p_text_(p))

    for n1, p1 in stufe1:
        aeste = stufe2[n1]
        y1 = 2 + zeile * (i + len(aeste) / 2)
        t.append(linie(x0, y_wurzel, x1, y1, GRAU, 0.35))
        t.append(beschriftung((x0 + x1) / 2, (y_wurzel + y1) / 2, p1, n1, y1 < y_wurzel))
        t.append(text(x1 + 1.6, y1 + 1.2, n1, 3.4, SCHWARZ, "start", True))
        for n2, p2 in aeste:
            y2 = 2 + zeile * (i + 0.5)
            t.append(linie(x1 + 5.5, y1, x2, y2, GRAU, 0.35))
            t.append(beschriftung((x1 + 5.5 + x2) / 2, (y1 + y2) / 2, p2, f"{n1}/{n2}", y2 < y1))
            t.append(text(x2 + 1.2, y2 + 1.2, n2, 3.4, SCHWARZ, "start", True))
            if pfade:
                pp = p1 * p2
                if pfad_leer:
                    t.append(f'<rect x="{f(breite - 22)}" y="{f(y2 - 2.4)}" width="20" height="4.4" rx="0.6" fill="#ffffff" stroke="{GRAU}" '
                             f'stroke-width="0.25" data-pfad="{n1}/{n2}" data-p="{float(pp)!r}" data-leer="1"/>')
                else:
                    t.append(text(breite - 2, y2 + 1.2, f"{p_text_(p1)} · {p_text_(p2)} = {p_text_(pp)}", 3.0, GRUEN, "end",
                                  pfad=f"{n1}/{n2}", p=repr(float(pp)), anzeige=p_text_(pp)))
            i += 1
    t.append(f'<circle cx="{f(x0)}" cy="{f(y_wurzel)}" r="0.9" fill="{SCHWARZ}"/>')
    return svg(breite, h, t, baum="1", falsch=int(falsch))


def histogramm(n, p, ks, markiert=(), breite=96.0, hoehe=34.0, beschriftung_alle=1):
    """Histogramm von B(n; p; k) für die k in ks; die Säulen tragen data-k und ihre Höhe ist proportional zur
    Wahrscheinlichkeit. markiert färbt Säulen (Ereignis, Ablehnungsbereich)."""
    werte = {k: Bw(n, p, k) for k in ks}
    hmax = max(werte.values())
    oben = 1.2 * hmax
    links, unten_ = 9.0, hoehe - 6.0
    sb = (breite - links - 2) / len(ks)
    skala = (unten_ - 3) / oben
    t = [linie(links, unten_, breite - 1, unten_, SCHWARZ, 0.3), linie(links, unten_, links, 2, SCHWARZ, 0.3)]
    # Senkrechte Achse in glatten Schritten.
    schritt = next(s_ for s_ in (0.01, 0.02, 0.05, 0.1, 0.2) if oben / s_ <= 5)
    y = 0.0
    while y <= oben + 1e-12:
        yy = unten_ - y * skala
        t.append(linie(links - 0.8, yy, links, yy, SCHWARZ, 0.25))
        t.append(text(links - 1.2, yy + 1.0, de(y, 2), 2.6, GRAU, "end"))
        y += schritt
    for i, k in enumerate(ks):
        x = links + 1 + i * sb
        hh = werte[k] * skala
        farbe = ORANGE if k in markiert else BLAU
        t.append(f'<rect x="{f(x + 0.12 * sb)}" y="{unten_ - hh:.4f}" width="{f(0.76 * sb)}" height="{hh:.4f}" fill="{farbe}" '
                 f'fill-opacity="{0.75 if k in markiert else 0.45}" stroke="{farbe}" stroke-width="0.2" data-k="{k}"'
                 f'{MARKIERT if k in markiert else ""}/>')
        if (k - ks[0]) % beschriftung_alle == 0:
            t.append(text(x + sb / 2, unten_ + 3.4, str(k), 2.6, SCHWARZ))
    t.append(text(breite - 1, unten_ + 3.4 + 2.4, "k", 2.8, GRAU, "end"))
    return svg(breite, hoehe, t, histogramm="1", n=n, p=p, skala=repr(skala), unten=unten_)


# ---------- Vierfeldertafel ----------

def tafel(zeilen, spalten, zellen, anzeige, leer=(), summen_leer=False, klasse="vft"):
    """Vierfeldertafel als HTML-Tabelle. zellen = [[a, b], [c, d]] (Zahlen oder Brüche), anzeige formatiert eine Zahl;
    leer nennt Zellen ((i, j), auch Summen: (i, 2), (2, j), (2, 2)), die die Lernenden füllen. Jede Zelle trägt ihren Wert
    in data-wert — die Prüfung rechnet Zeilen- und Spaltensummen nach und vergleicht Arbeits- und Lösungsblatt."""
    m = [[zellen[0][0], zellen[0][1], zellen[0][0] + zellen[0][1]],
         [zellen[1][0], zellen[1][1], zellen[1][0] + zellen[1][1]]]
    m.append([m[0][j] + m[1][j] for j in range(3)])

    def td(i, j):
        v = m[i][j]
        ist_leer = (i, j) in leer or (summen_leer and (i == 2 or j == 2))
        inhalt = "" if ist_leer else anzeige(v)
        return f'<td data-zelle="{i},{j}" data-wert="{float(v)!r}"{LEER if ist_leer else ""}>{inhalt}</td>'
    kopf = "<tr><th></th>" + "".join(f"<th>{s_}</th>" for s_ in spalten) + "<th>gesamt</th></tr>"
    reihen = "".join(f"<tr><th>{z}</th>{td(i, 0)}{td(i, 1)}{td(i, 2)}</tr>" for i, z in enumerate(zeilen))
    fuss = f"<tr><th>gesamt</th>{td(2, 0)}{td(2, 1)}{td(2, 2)}</tr>"
    return f'<table class="{klasse}">{kopf}{reihen}{fuss}</table>'


# ---------- Setzen ----------

CSS = """
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Liberation Sans", Arial, Helvetica, sans-serif; color: #1f2328; font-size: 9.2pt; line-height: 1.28;
    -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .blatt { width: 210mm; height: 297mm; padding: 6.5mm 10mm 8mm; display: flex; flex-direction: column; overflow: hidden;
    break-after: page; page-break-after: always; }
  .blatt:last-child { break-after: auto; page-break-after: auto; }
  /* Die Kopfzeile ist schmal und klein: Einheit, Thema und Titel links, Datum rechts (Vorgabe des Projektinhabers). */
  .kopf { flex: 0 0 auto; display: flex; justify-content: space-between; align-items: flex-end; font-size: 7.4pt; line-height: 1.2;
    color: #59636e; border-bottom: 0.5pt solid #aeb6c0; padding-bottom: 0.7mm; margin-bottom: 2.2mm; }
  .kopf .thema b { color: #1d4ed8; }
  .kopf .datum { white-space: nowrap; }
  .kopf .datum span { display: inline-block; width: 30mm; border-bottom: 0.5pt solid #59636e; margin-left: 1mm; }
  .aufgabe { display: flex; flex-direction: column; margin-bottom: 2.3mm; flex: 0 0 auto; }
  .aufgabe:last-child { margin-bottom: 0; }
  .aufgabe h2 { font-size: 10pt; margin: 0 0 0.7mm; display: flex; align-items: baseline; gap: 2mm; }
  .aufgabe h2 .nr { color: #ffffff; background: #1d4ed8; border-radius: 1mm; padding: 0 1.4mm; font-size: 9.4pt; }
  .aufgabe h2 .ab { margin-left: auto; font-size: 7.2pt; font-weight: 400; color: #59636e; white-space: nowrap; }
  /* Aufgaben zu Leistungskursabschnitten: violett, durchgezogen, links breiter — wie auf der Seite. */
  .aufgabe.lk { border: 0.8pt solid #6d28d9; border-left-width: 2.2pt; border-radius: 2mm; padding: 1mm 2.2mm 1.4mm; }
  .aufgabe.lk h2 .nr { background: #6d28d9; }
  .lk-marke { display: inline-block; border: 0.7pt solid #6d28d9; color: #6d28d9; border-radius: 3mm; padding: 0 1.4mm; font-size: 6.8pt;
    font-weight: 700; letter-spacing: 0.04em; line-height: 1.35; }
  .lk-hinweis { font-size: 7.8pt; color: #6d28d9; margin: 0 0 0.7mm; }
  p { margin: 0 0 0.9mm; }
  .teile { display: grid; grid-template-columns: repeat(var(--sp, 1), 1fr); gap: 0.5mm 4mm; margin: 0 0 1mm; }
  .teile > div { display: flex; gap: 1.4mm; }
  .teile > div > b { flex: 0 0 3.6mm; color: #1d4ed8; }
  .lk .teile > div > b { color: #6d28d9; }
  .neben { display: flex; gap: 4mm; align-items: flex-start; }
  .neben > * { flex: 1 1 0; min-width: 0; }
  .neben > .fest { flex: 0 0 auto; }
  figure { margin: 0 0 1mm; }
  figure svg { display: block; }
  table { border-collapse: collapse; font-variant-numeric: tabular-nums; margin: 0 0 1mm; align-self: flex-start; }
  table.vft td { min-width: 21mm; }
  th, td { border: 0.6pt solid #9aa4af; padding: 0.3mm 1.6mm; text-align: center; height: 5.4mm; min-width: 11mm; }
  th { background: #eef2f6; font-weight: 700; font-size: 8.6pt; }
  td.leer { background: #ffffff; min-width: 15mm; }
  td.l, th.l { text-align: left; }
  sub { font-size: 72%; }
  .bruch { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 0.4mm; line-height: 1.05; font-size: 92%; }
  .bruch > .z { border-bottom: 0.6pt solid currentColor; padding: 0 0.5mm; }
  .bruch > .n { padding: 0 0.5mm; }
  .fehler { border-left: 1.6pt solid #b3261e; padding: 0 0 0 2mm; margin: 0 0 1mm; }
  .fehler > b { color: #b3261e; }
  .ankreuz { display: inline-block; width: 3.2mm; height: 3.2mm; border: 0.6pt solid #1f2328; vertical-align: -0.4mm; margin: 0 0.6mm; }
  /* Das Kästchenfeld: 5-mm-Kästchen wie im Heft. Es nimmt den Platz auf, der auf der Seite übrig ist. */
  .feld { flex: var(--g, 1) 1 var(--min, 20mm); min-height: var(--min, 20mm); border: 0.6pt solid #9aa4af; border-radius: 1mm;
    background-color: #ffffff;
    background-image: linear-gradient(#d3d9e0 0.25mm, transparent 0.25mm), linear-gradient(90deg, #d3d9e0 0.25mm, transparent 0.25mm);
    background-size: 5mm 5mm; background-position: -0.125mm -0.125mm; }
  .aufgabe.waechst { flex: var(--g, 1) 1 auto; }
  /* Lösungsblatt */
  .loesung .aufgabe h2 .nr { background: #157347; }
  .loesung .aufgabe.lk h2 .nr { background: #6d28d9; }
  .lsg { color: #0f5132; }
  .loesung .aufgabe { margin-bottom: 1.9mm; }
  .diag { font-size: 8.1pt; color: #59636e; margin: 0.3mm 0 0; }
  .diag b { color: #8a5b0a; }
"""


def dokument(titel, seiten, loesung=False):
    # Ein gerechneter Wert und das Prozentzeichen bleiben zusammen; „Abschnitt 3“ bricht nicht um.
    # Nur im Text, nicht in Attributen (data-achtung muss die Überschrift der Seite genau wiedergeben).
    seiten = [re.sub(r"Abschnitt (\d)(?![^<]*>)", "Abschnitt&nbsp;\\1", s_) for s_ in seiten]
    seiten = [re.sub(r"(\d) %(?![^<]*>)", "\\1&nbsp;%", s_) for s_ in seiten]
    blaetter = "\n".join(f'<div class="blatt{" loesung" if loesung else ""}">{s_}</div>' for s_ in seiten)
    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<title>{html.escape(titel)}</title>
<style>{CSS}</style>
</head>
<body>
{blaetter}
</body>
</html>
"""


def kopf(k, titel, loesung, seite):
    links = f'<div class="thema">Wahrscheinlichkeitsrechnung · <b>Thema {k}</b> · {html.escape(titel)}{" · Seite 2" if seite == 2 else ""}</div>'
    if loesung:
        rechts = '<div class="datum">Lösungen und Auswertung</div>'
    else:
        rechts = '<div class="datum">Datum:<span></span></div>' if seite == 1 else '<div class="datum"></div>'
    return f'<div class="kopf">{links}{rechts}</div>'


def teile(eintraege, spalten=1, ab="a"):
    zellen = "".join(f"<div><b>{chr(ord(ab) + i)})</b><span>{e}</span></div>" for i, e in enumerate(eintraege))
    return f'<div class="teile" style="--sp: {spalten}">{zellen}</div>'


LK_MARKE = '<span class="lk-marke" title="nur Leistungskurs">LK</span>'


def kasten_titel(body, klasse):
    """Die Überschriften (box-label) aller Kästen einer Klasse; die Überschrift kann selbst <span class="gr"> enthalten."""
    titel = []
    for m in re.finditer(r'class="' + klasse + r'"[^>]*>\s*<span class="box-label">', body):
        i, tiefe = m.end(), 1
        while tiefe:
            auf, zu = body.find("<span", i), body.find("</span>", i)
            if auf != -1 and auf < zu:
                tiefe, i = tiefe + 1, auf + 5
            else:
                tiefe, i = tiefe - 1, zu + 7
        titel.append(body[m.end():i - 7])
    return titel


class Seite:
    """Was das Skript über die Lernseite wissen muss: Titel, Abschnitte (Nummer, Titel, LK) und ihre Achtung-Kästen.
    Gelesen aus dem HTML der Seite — so kann das Blatt keinen Abschnitt nennen, den es nicht gibt."""

    def __init__(self, k):
        self.k = k
        t = (EINHEIT / ORDNER[k] / "index.html").read_text(encoding="utf-8")
        self.titel = html.unescape(re.search(r"<h1>(.*?)</h1>", t).group(1))
        self.abschnitte = {}
        for m in re.finditer(r'<section class="card([^"]*)" id="(sec-[^"]+)"(.*?)</section>', t, re.S):
            kl, i, body = m.groups()
            h2 = re.search(r"<h2>(.*?)</h2>", body, re.S).group(1)
            nr = re.match(r"\s*(\d+)\.", re.sub(r"<[^>]+>", "", h2))
            if not nr:
                continue
            roh = [a.strip() for a in kasten_titel(body, "achtung-box")]
            achtung = [html.unescape(re.sub(r"<[^>]+>", "", a)) for a in roh]
            self.abschnitte[i] = {"nr": int(nr.group(1)), "lk": "leistungskurs-teil" in kl, "achtung": achtung, "achtung_html": roh}

    def nr(self, sec):
        return self.abschnitte[sec]["nr"]

    def achtung(self, sec, anfang):
        """Der Achtung-Kasten in Abschnitt sec, dessen Überschrift mit anfang beginnt — es muss ihn geben."""
        a = self.abschnitte[sec]
        treffer = [i for i, t in enumerate(a["achtung"]) if t.startswith(anfang)]
        assert len(treffer) == 1, f"Thema {self.k}, {sec}: kein Achtung-Kasten „{anfang}…“ (vorhanden: {a['achtung']})"
        return a["achtung"][treffer[0]], a["achtung_html"][treffer[0]]


def aufgabe(seite, nr, titel, abschnitte, inhalt, feld_min=None, gewicht=1, loesung=False):
    """Eine Aufgabe. abschnitte: die id des Abschnitts (oder eine Liste). Eine Aufgabe zu einem LK-Abschnitt wird
    violett und bekommt die Marke; mit feld_min (mm) endet sie in einem Kästchenfeld, das mitwächst."""
    abschnitte = [abschnitte] if isinstance(abschnitte, str) else abschnitte
    lk = any(seite.abschnitte[a]["lk"] for a in abschnitte)
    assert not lk or all(seite.abschnitte[a]["lk"] for a in abschnitte), "Aufgabe mischt GK- und LK-Abschnitte"
    nummern = [seite.nr(a) for a in abschnitte]
    ab = "Abschnitt " + ", ".join(str(n_) for n_ in nummern) if len(nummern) == 1 else "Abschnitte " + ", ".join(str(n_) for n_ in nummern)
    klasse = "aufgabe" + (" lk" if lk else "")
    feld = stil = ""
    if feld_min is not None and not loesung:
        feld = f'<div class="feld" style="--min: {feld_min}mm; --g: {gewicht}"></div>'
        klasse += " waechst"
        stil = f' style="--g: {gewicht}"'
    hinweis = '<p class="lk-hinweis">Nur Leistungskurs.</p>' if lk and not loesung else ""
    return (f'<section class="{klasse}" data-nr="{nr}" data-abschnitt="{" ".join(abschnitte)}"{stil}>'
            f'<h2><span class="nr">{nr}</span>{titel}{" " + LK_MARKE if lk else ""}<span class="ab">{ab}</span></h2>'
            f"{hinweis}{inhalt}{feld}</section>")


def diagnose(seite, sec, fehler, achtung=None):
    """Auswertungszeile: typischer Fehler → Abschnitt (und Achtung-Kasten, wenn der Abschnitt einen dazu hat)."""
    nr = seite.nr(sec)
    kasten = ""
    attr = ""
    if achtung:
        voll, roh = seite.achtung(sec, achtung)
        # Anführungszeichen in der Überschrift werden halbe, damit „…“ nicht doppelt steht.
        kasten = f", Achtung-Kasten „{roh.removeprefix('Achtung — ').replace('„', '‚').replace('“', '‘')}“"
        attr = f' data-achtung="{html.escape(voll)}"'
    return f'<p class="diag" data-abschnitt="{sec}"{attr}><b>Typischer Fehler:</b> {fehler} → wiederholen: Abschnitt {nr}{kasten}.</p>'


def lsg(inhalt):
    return f'<div class="lsg">{inhalt}</div>'


class A:
    """Eine Aufgabe mit Arbeits- und Lösungsteil. sec: Abschnitt(e); frage: HTML des Arbeitsblatts; loesung: HTML des
    Lösungsblatts; diag: Auswertungszeilen; feld_min/gewicht: Kästchenfeld; seite: 1 oder 2 (Arbeitsblatt)."""

    def __init__(self, nr, titel, sec, frage, loesung, diag, feld_min=14, gewicht=1, seite=1, lseite=None):
        self.nr, self.titel, self.sec, self.frage, self.loesung, self.diag = nr, titel, sec, frage, loesung, diag
        self.feld_min, self.gewicht, self.seite, self.lseite = feld_min, gewicht, seite, lseite or seite


def setze(k, seite, aufgaben):
    """Arbeits- und Lösungsblatt aus den Aufgaben. Reihenfolge: Grundkurs-Abschnitte in der Reihenfolge der Seite, dann die
    Leistungskursabschnitte, zuletzt „Finde den Fehler“ — und jede Aufgabe k (bis auf diese) gehört zu Abschnitt k."""
    erarbeitung = [s_ for s_, a in seite.abschnitte.items()]
    for a in aufgaben:
        secs = [a.sec] if isinstance(a.sec, str) else a.sec
        if len(secs) == 1:
            assert seite.nr(secs[0]) == a.nr, f"Thema {k}: Aufgabe {a.nr} gehört zu Abschnitt {seite.nr(secs[0])}"
    abgedeckt = {s_ for a in aufgaben for s_ in ([a.sec] if isinstance(a.sec, str) else a.sec)}
    assert abgedeckt == set(erarbeitung), f"Thema {k}: Abschnitte ohne Aufgabe: {set(erarbeitung) - abgedeckt}"
    assert [a.nr for a in aufgaben] == list(range(1, len(aufgaben) + 1)), f"Thema {k}: Nummern nicht fortlaufend"
    blaetter = {}
    for loesung in (False, True):
        seiten = []
        for nr_seite in (1, 2):
            teile_ = [kopf(k, seite.titel, loesung, nr_seite)]
            for a in aufgaben:
                if (a.lseite if loesung else a.seite) != nr_seite:
                    continue
                inhalt = (a.loesung + "".join(a.diag)) if loesung else a.frage
                teile_.append(aufgabe(seite, a.nr, a.titel, a.sec, inhalt, a.feld_min, a.gewicht, loesung))
            seiten.append("\n".join(teile_))
        blaetter[loesung] = seiten
    return blaetter


# ---------- Thema 1: Grundbegriffe, Baumdiagramme und Vierfeldertafel ----------

def blatt1():
    S = Seite(1)
    a = []
    # 1 Ergebnismenge — die Mengen entstehen durch Aufzählen, nicht von Hand.
    m2 = ["".join(t) for t in itertools.product("WZ", repeat=2)]
    urne = ["".join(t) for t in itertools.permutations("rbg", 2)]
    a.append(A(1, "Zufallsexperiment und Ergebnismenge", "sec-ergebnis",
               "<p>Gib jeweils die Ergebnismenge Ω an und wie viele Ergebnisse sie hat.</p>" + teile([
                   "Eine Münze (Wappen W, Zahl Z) wird zweimal geworfen.",
                   "Aus einer Urne mit einer roten (r), einer blauen (b) und einer grünen (g) Kugel werden nacheinander zwei Kugeln "
                   "ohne Zurücklegen gezogen; notiert wird die Reihenfolge der Farben.",
                   "Ein Würfel wird geworfen; notiert wird nur, ob die Augenzahl gerade (g) oder ungerade (u) ist."]),
               lsg(teile([f"Ω = {menge(m2, 'muenze2', 'Ω')}",
                          f"Ω = {menge(urne, 'urne3_ohne', 'Ω')} — ohne Zurücklegen kommt keine Farbe doppelt vor.",
                          f"Ω = {menge(['g', 'u'], 'paritaet', 'Ω')} — dasselbe Experiment, aber ein anderes Merkmal: Die Ergebnismenge "
                          "hängt davon ab, was man notiert."])),
               [diagnose(S, "sec-ergebnis", "WZ und ZW als ein Ergebnis gezählt, bei b) rr, bb, gg mitgezählt")],
               feld_min=13))
    # 2 Häufigkeiten
    H = {"blau": 52, "grün": 47, "gelb": 38, "rot": 63}
    n = sum(H.values())
    assert n == 200
    kopfzeile = "".join(f"<th>{f_}</th>" for f_ in H)
    a.append(A(2, "Absolute und relative Häufigkeit", "sec-haeufigkeit",
               f"<p>Petra dreht ein Glücksrad {n}-mal. Sie notiert, wie oft jede Farbe kommt:</p>"
               f'<table><tr><th class="l">Farbe</th>{kopfzeile}</tr><tr><th class="l">absolute Häufigkeit H</th>'
               + "".join(f"<td>{v}</td>" for v in H.values()) + '</tr><tr><th class="l">relative Häufigkeit h</th>'
               + "".join('<td class="leer"></td>' for _ in H) + "</tr></table>"
               + teile(["Trage die relativen Häufigkeiten ein. Was ergibt ihre Summe?",
                        f"Petra sagt: „Die Wahrscheinlichkeit für Rot ist genau {de(Fr(H['rot'], n))}.“ Was kann sie nach {n} Drehungen "
                        "wirklich sagen, und wie könnte sie sicherer werden?"]),
               lsg(f'<table><tr><th class="l">Farbe</th>{kopfzeile}</tr><tr><th class="l">h = H : n</th>'
                   + "".join(f"<td>{w('quotient', zeichen=False, a=v, b=n)}</td>" for v in H.values()) + "</tr></table>"
                   + teile([f"Summe {w('summe', summanden=[Fr(v, n) for v in H.values()])} — die relativen Häufigkeiten aller Ergebnisse "
                            "ergeben immer 1, weil jede Drehung genau einmal gezählt wird.",
                            f"Die relative Häufigkeit {de(Fr(H['rot'], n))} ist nur ein Schätzwert für P(rot). Nach dem empirischen "
                            "Gesetz der großen Zahlen pendelt sich h bei vielen Drehungen um die Wahrscheinlichkeit ein — mehr Drehungen "
                            "machen die Schätzung sicherer, aber nie genau."])),
               [diagnose(S, "sec-haeufigkeit", "H und h verwechselt (h = 63 statt 63 : 200) oder die relative Häufigkeit als genaue "
                         "Wahrscheinlichkeit genommen")],
               feld_min=10))
    # 3 Ereignis, Gegenereignis, Summenregel
    P = {"blau": 0.3, "grün": 0.25, "gelb": 0.15, "rot": 0.3}
    assert abs(sum(P.values()) - 1) < 1e-12
    a.append(A(3, "Ereignis, Gegenereignis und Summenregel", "sec-ereignis",
               "<p>Ein anderes Glücksrad bleibt mit diesen Wahrscheinlichkeiten stehen: "
               + ", ".join(f"{f_} {de(v)}" for f_, v in P.items()) + ".</p>"
               + teile(["E: „Blau oder Rot“. Gib E als Menge an und berechne P(E).",
                        "Gib das Gegenereignis Ē an und berechne P(Ē) auf zwei Wegen.",
                        "Berechne P(F) für F: „nicht Gelb“."], spalten=1),
               lsg(teile([f"E = {{blau, rot}}, P(E) = {w('summe', zeige=True, summanden=[P['blau'], P['rot']])} (Summenregel)",
                          f"Ē = {{grün, gelb}}: P(Ē) = {w('gegen', zeige=True, p=P['blau'] + P['rot'], zwischen=['p'])} "
                          f"oder P(Ē) = {w('summe', zeige=True, summanden=[P['grün'], P['gelb']])}",
                          f"F ist das Gegenereignis zu „Gelb“: P(F) = {w('gegen', zeige=True, p=P['gelb'])}"])),
               [diagnose(S, "sec-ereignis", "beim Gegenereignis ein Ergebnis vergessen oder doppelt gezählt; P(Ē) nicht als 1 − P(E) erkannt")],
               feld_min=10))
    # 4 Laplace: Achtflächner wie auf der Seite
    om = list(range(1, 9))
    E1 = [z for z in om if z in (2, 3, 5, 7)]
    E2 = [z for z in om if z % 3 == 0]
    E3 = [z for z in om if z >= 6]
    a.append(A(4, "Das Laplace-Experiment", "sec-laplace",
               "<p>Ein Würfel mit acht gleich großen Seiten (Augenzahlen 1 bis 8) wird einmal geworfen.</p>"
               + teile(["Berechne P(E) für E₁: „Primzahl“, E₂: „durch 3 teilbar“, E₃: „mindestens 6“.",
                        "Ist das Glücksrad aus Aufgabe 3 ein Laplace-Experiment? Begründe."]),
               lsg(teile([f"E₁ = {menge(E1, '1-8:primzahl')}: P(E₁) {wb('quotient', roh=(len(E1), 8), a=len(E1), b=8)}; "
                          f"E₂ = {menge(E2, '1-8:teilbar3')}: P(E₂) {wb('quotient', roh=(len(E2), 8), a=len(E2), b=8)}; "
                          f"E₃ = {menge(E3, '1-8:mind6')}: P(E₃) {wb('quotient', roh=(len(E3), 8), a=len(E3), b=8)}",
                          "Nein — die vier Felder sind nicht gleich wahrscheinlich (Grün 0,25, Blau 0,3). Die Laplace-Formel gilt nur, "
                          "wenn alle Ergebnisse dieselbe Wahrscheinlichkeit haben."])),
               [diagnose(S, "sec-laplace", "1 als Primzahl gezählt, oder die Laplace-Formel auf ein Experiment mit verschieden "
                         "wahrscheinlichen Ergebnissen angewandt")],
               feld_min=10))
    # 5 Baum mit unabhängigen Stufen
    pr = 0.3
    st1 = [("W", 0.5), ("Z", 0.5)]
    st2 = {"W": [("R", pr), ("B", 1 - pr)], "Z": [("R", pr), ("B", 1 - pr)]}
    a.append(A(5, "Mehrstufig: das Baumdiagramm", "sec-baum1",
               '<div class="neben"><div>'
               f"<p>Erst wird eine Münze geworfen (W oder Z), dann ein Glücksrad gedreht, das mit der Wahrscheinlichkeit {de(pr)} "
               "auf Rot (R) und sonst auf Blau (B) stehen bleibt.</p>"
               + teile(["Vervollständige das Baumdiagramm mit allen Pfadwahrscheinlichkeiten.",
                        "Berechne P(„Z und R“) und P(R).",
                        "Berechne P(„W oder R“)."]) + "</div>"
               + f'<figure class="fest">{baum(st1, st2, leer={"W/R", "W/B", "Z/R", "Z/B"}, pfad_leer=True, breite=88)}</figure></div>',
               '<div class="neben"><div>' + lsg(teile([
                   "Zweite Stufe an jedem Knoten R 0,3 und B 0,7 — die Stufen sind unabhängig.",
                   f"P(„Z und R“) = {w('produkt', zeige=True, faktoren=[0.5, pr])} (Pfadmultiplikationsregel); "
                   f"P(R) = {w('summe', zeige=True, summanden=[0.15, 0.15])} (zwei Pfade)",
                   f"„W oder R“ sind die Pfade WR, WB, ZR: P = {w('summe', zeige=True, summanden=[0.15, 0.35, 0.15])} — der Pfad WR "
                   "wird nur einmal gezählt."])) + "</div>"
               + f'<figure class="fest">{baum(st1, st2, breite=88)}</figure></div>',
               [diagnose(S, "sec-baum1", "an den Pfaden addiert statt multipliziert, oder bei „W oder R“ den Pfad WR doppelt gezählt")],
               feld_min=10, seite=2, lseite=1))
    # 6 Abhängige Stufen: Urne ohne Zurücklegen, Baum und Vierfeldertafel
    r, b = 3, 5
    N = r + b
    u1 = [("r", Fr(r, N)), ("b", Fr(b, N))]
    u2 = {"r": [("r", Fr(r - 1, N - 1)), ("b", Fr(b, N - 1))], "b": [("r", Fr(r, N - 1)), ("b", Fr(b - 1, N - 1))]}
    zellen = [[Fr(r, N) * Fr(r - 1, N - 1), Fr(r, N) * Fr(b, N - 1)], [Fr(b, N) * Fr(r, N - 1), Fr(b, N) * Fr(b - 1, N - 1)]]
    a.append(A(6, "Abhängige Stufen: Baum und Vierfeldertafel", "sec-baum2",
               f"<p>In einer Urne liegen {r} rote und {b} blaue Kugeln. Es werden nacheinander zwei Kugeln <b>ohne Zurücklegen</b> "
               "gezogen.</p>"
               '<div class="neben"><div>' + teile([
                   "Vervollständige das Baumdiagramm.",
                   "Übertrage die Pfadwahrscheinlichkeiten in die Vierfeldertafel (Zeile: 1. Zug, Spalte: 2. Zug) und bilde die "
                   "Summen.",
                   "Wie wahrscheinlich ist es, dass die zweite Kugel rot ist?",
                   "Wie groß wäre P(„rot, rot“) mit Zurücklegen?"]) + "</div>"
               + f'<figure class="fest">{baum(u1, u2, leer={"r/r", "r/b", "b/r", "b/b"}, pfade=False, breite=62)}</figure></div>'
               + tafel(["1. Zug r", "1. Zug b"], ["2. Zug r", "2. Zug b"], zellen, frak, summen_leer=True,
                       leer={(0, 0), (0, 1), (1, 0), (1, 1)}),
               '<div class="neben"><div>' + lsg(teile([
                   f"Nach einer roten Kugel liegen noch {r - 1} rote unter {N - 1} Kugeln — die zweite Stufe hängt von der ersten ab.",
                   "Vierfeldertafel siehe unten; jede Zelle ist ein Pfad.",
                   f"P(„2. Kugel rot“) = {wb('summe', zeige=True, summanden=[str(zellen[0][0]), str(zellen[1][0])])} (Spaltensumme) — so groß "
                   "wie beim ersten Zug.",
                   f"Mit Zurücklegen: P(„rot, rot“) = {wb('produkt', zeige=True, faktoren=[f'{r}/{N}', f'{r}/{N}'])}"])) + "</div>"
               + f'<figure class="fest">{baum(u1, u2, breite=96)}</figure></div>'
               + tafel(["1. Zug r", "1. Zug b"], ["2. Zug r", "2. Zug b"], zellen, frak),
               [diagnose(S, "sec-baum2", f"die zweite Stufe wie mit Zurücklegen beschriftet ({bruch(3, 8)} statt {bruch(2, 7)})")],
               feld_min=10, seite=2))
    # 7 LK: Abzählen
    z, ringe = 6, 3
    a.append(A(7, "Abzählen mit der Produktregel", "sec-abzaehlen",
               teile([f"Ein Zahlenschloss hat {ringe} Ringe mit je {z} Zeichen (A bis F). Wie viele Einstellungen gibt es? Wie viele "
                      "davon haben lauter verschiedene Zeichen?",
                      "Mit welcher Wahrscheinlichkeit zeigt eine zufällige Einstellung lauter verschiedene Zeichen?",
                      "Wie wahrscheinlich ist es, dass von 4 Personen mindestens zwei am selben Tag Geburtstag haben (365 Tage, alle "
                      "gleich wahrscheinlich)?"]),
               lsg(teile([f"{z} · {z} · {z} {w('potenz', b=z, e=ringe)} Einstellungen; verschieden: {z} · {z - 1} · {z - 2} "
                          f"{w('absteigend', n=z, k=ringe)}",
                          f"Laplace: P {wb('quotient', roh=(120, 216), a=wert('absteigend', n=z, k=ringe), b=z ** ringe, zwischen=['a', 'b'])} "
                          f"{w('quotient', a=wert('absteigend', n=z, k=ringe), b=z ** ringe, zwischen=['a', 'b'])}",
                          f"Gegenereignis „alle verschieden“: 365 · 364 · 363 · 362 : 365⁴ {w('geburtstag', k=4)}, also "
                          f"P {w('geburtstag_gegen', k=4)}"])),
               [diagnose(S, "sec-abzaehlen", "mit und ohne Zurücklegen verwechselt (6 · 6 · 6 statt 6 · 5 · 4)", "Achtung — mit oder ohne")],
               feld_min=10, seite=2))
    # 8 Finde den Fehler
    a.append(A(8, "Finde den Fehler", ["sec-laplace", "sec-baum1", "sec-baum2"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Beschreibe ihn und rechne richtig.</p>"
               + teile([f"Thomas: „Beim Wurf zweier Münzen gibt es die Ergebnisse 0-, 1- oder 2-mal Wappen. Also ist P(1-mal Wappen) "
                        f"{fw('quotient', ('quotient', dict(a=2, b=4)), als_bruch=True, a=1, b=3)}.“",
                        f"Johannes (Aufgabe 5): „P(‚W oder R‘) = P(W) + P(R) = 0,5 + 0,3 "
                        f"{fw('summe', ('summe', dict(summanden=[0.15, 0.35, 0.15])), summanden=[0.5, 0.3])}.“",
                        f"Caroline (Aufgabe 6): „P(‚rot, rot‘) = {bruch(3, 8)} · {bruch(3, 8)} "
                        f"{fw('produkt', ('produkt', dict(faktoren=['3/8', '2/7'])), als_bruch=True, faktoren=['3/8', '3/8'])}.“"]),
               lsg(teile([f"Die drei Ergebnisse sind nicht gleich wahrscheinlich — Laplace gilt erst für WW, WZ, ZW, ZZ: "
                          f"P {wb('quotient', roh=(2, 4), a=2, b=4)}.",
                          f"WR ist in W und in R enthalten und wurde doppelt gezählt. Richtig: P = {w('summe', zeige=True, summanden=[0.15, 0.35, 0.15])}.",
                          f"Ohne Zurücklegen liegen beim zweiten Zug nur noch 2 rote unter 7 Kugeln: "
                          f"P = {wb('produkt', zeige=True, faktoren=['3/8', '2/7'])}."]))
               ,
               [diagnose(S, "sec-laplace", "Laplace ohne gleich wahrscheinliche Ergebnisse"),
                diagnose(S, "sec-baum1", "Pfade doppelt gezählt"),
                diagnose(S, "sec-baum2", "abhängige Stufe wie unabhängig gerechnet")],
               feld_min=10, seite=2))
    return S, a


def Pb(bed, ereignis):
    """Bedingte Wahrscheinlichkeit wie auf den Seiten: P mit tiefgestellter Bedingung."""
    return f"P<sub>{bed}</sub>({ereignis})"


def q(x):
    """Gegenereignis: Buchstabe mit Strich darüber (kombinierender Überstrich wie auf den Seiten)."""
    return x + "̄"


def dez(stellen=4):
    return lambda v: de(v, stellen)


# ---------- Thema 2: Bedingte Wahrscheinlichkeit ----------

def blatt2():
    S = Seite(2)
    a = []
    pb, ps_b, ps_nb = 0.4, 0.15, 0.05
    t1 = [("B", pb), (q("B"), 1 - pb)]
    t2 = {"B": [("S", ps_b), (q("S"), 1 - ps_b)], q("B"): [("S", ps_nb), (q("S"), 1 - ps_nb)]}
    a.append(A(1, "Bedingte Wahrscheinlichkeit am Baumdiagramm", "sec-baum-bedingt",
               '<div class="neben"><div>'
               f"<p>{de(100 * pb)} % der Lernenden einer Schule fahren mit dem Bus (B). Von ihnen kommen {de(100 * ps_b)} % zu spät (S), "
               f"von den übrigen {de(100 * ps_nb)} %.</p>"
               + teile(["Vervollständige das Baumdiagramm. Welche Äste tragen bedingte Wahrscheinlichkeiten?",
                        f"Berechne P(B ∩ S) und P(S).",
                        f"Was bedeutet {Pb('B', 'S')} = {de(ps_b)} in Worten?"]) + "</div>"
               + f'<figure class="fest">{baum(t1, t2, leer={"B/S", "B/" + q("S"), q("B") + "/S", q("B") + "/" + q("S")}, pfad_leer=True, breite=88)}</figure></div>',
               '<div class="neben"><div>' + lsg(teile([
                   f"Die Äste der zweiten Stufe: {Pb('B', 'S')} = {de(ps_b)}, {Pb(q('B'), 'S')} = {de(ps_nb)} — dort ist schon bekannt, ob "
                   "jemand Bus fährt.",
                   f"P(B ∩ S) = {w('produkt', zeige=True, faktoren=[pb, ps_b])}; P(S) = {w('summe', zeige=True, summanden=[0.06, 0.03])}",
                   f"„Wenn jemand mit dem Bus fährt, kommt er oder sie mit der Wahrscheinlichkeit {de(ps_b)} zu spät“ — nicht: "
                   f"„{de(100 * ps_b)} % aller Lernenden sind Busfahrer, die zu spät kommen“ (das ist P(B ∩ S))."])) + "</div>"
               + f'<figure class="fest">{baum(t1, t2, breite=88, anzeige=dez())}</figure></div>',
               [diagnose(S, "sec-baum-bedingt", "die Werte der zweiten Stufe für Anteile an allen gehalten (P(B ∩ S) = 0,15)")],
               feld_min=11))
    # 2 Reduzierte Ergebnismenge: der Achtflächner aus Thema 1
    om = range(1, 9)
    A_ = [z for z in om if z % 2 == 0]
    B_ = [z for z in om if z >= 6]
    AB = [z for z in A_ if z in B_]
    a.append(A(2, "Die reduzierte Ergebnismenge", "sec-reduziert",
               "<p>Ein Würfel mit den Augenzahlen 1 bis 8 (Laplace) wird geworfen. A: „gerade Augenzahl“, B: „mindestens 6“.</p>"
               + teile([f"Jemand verrät: Die Zahl ist gerade. Gib die reduzierte Ergebnismenge an und berechne {Pb('A', 'B')}.",
                        f"Berechne ebenso {Pb('B', 'A')}.",
                        "Vergleiche mit P(B). Was bewirkt die Information „gerade“?"], spalten=1),
               lsg(teile([f"Ω<sub>A</sub> = A = {menge(A_, '1-8:gerade')}, A ∩ B = {menge(AB, '1-8:gerade&mind6')}: "
                          f"{Pb('A', 'B')} = |A ∩ B| : |A| {wb('quotient', roh=(len(AB), len(A_)), a=len(AB), b=len(A_))}",
                          f"Ω<sub>B</sub> = B = {menge(B_, '1-8:mind6')}: {Pb('B', 'A')} {wb('quotient', roh=(len(AB), len(B_)), a=len(AB), b=len(B_))}",
                          f"P(B) {wb('quotient', roh=(len(B_), 8), a=len(B_), b=8)} — mit dem Wissen „gerade“ steigt die Wahrscheinlichkeit für "
                          f"B auf {frak(Fr(len(AB), len(A_)))}."])),
               [diagnose(S, "sec-reduziert", "durch |Ω| = 8 statt durch |A| geteilt — die Bedingung verkleinert die Ergebnismenge")],
               feld_min=11))
    # 3 Vierfeldertafel mit absoluten Häufigkeiten
    n, s_, sz, z = 500, 180, 120, 290
    zellen = [[sz, s_ - sz], [z - sz, n - s_ - (z - sz)]]
    a.append(A(3, "Bedingte Wahrscheinlichkeit aus der Vierfeldertafel", "sec-vft-bedingt",
               f"<p>Von {n} Befragten treiben {s_} regelmäßig Sport (S). Von ihnen sind {sz} mit ihrer Gesundheit zufrieden (Z); insgesamt "
               f"sind es {z}.</p>"
               '<div class="neben"><div class="fest">'
               + tafel(["S", q("S")], ["Z", q("Z")], zellen, str, leer={(0, 1), (1, 0), (1, 1), (1, 2), (2, 1)})
               + "</div><div>" + teile(["Vervollständige die Vierfeldertafel.",
                                         f"Berechne {Pb('S', 'Z')} und {Pb(q('S'), 'Z')}.",
                                         f"Berechne {Pb('Z', 'S')}: Welcher Anteil der Zufriedenen treibt Sport?"]) + "</div></div>",
               '<div class="neben"><div class="fest">' + tafel(["S", q("S")], ["Z", q("Z")], zellen, str) + "</div><div>"
               + lsg(teile(["siehe Tafel",
                            f"{Pb('S', 'Z')} = {w('quotient', zeige=True, a=sz, b=s_)}; {Pb(q('S'), 'Z')} = "
                            f"{w('quotient', zeige=True, a=z - sz, b=n - s_, zwischen=['a', 'b'])}",
                            f"{Pb('Z', 'S')} = {w('quotient', zeige=True, a=sz, b=z)} — Nenner ist jetzt die Spalte Z."])) + "</div></div>",
               [diagnose(S, "sec-vft-bedingt", "durch die Gesamtzahl 500 statt durch die Zeile (oder Spalte) der Bedingung geteilt")],
               feld_min=11))
    # 4 Die Formel
    pa, pbb, pab = 0.4, 0.5, 0.12
    pa2, pa_b = 0.25, 0.6
    a.append(A(4, "Die Formel für die bedingte Wahrscheinlichkeit", "sec-formel",
               teile([f"Es ist P(A) = {de(pa)}, P(B) = {de(pbb)} und P(A ∩ B) = {de(pab)}. Berechne {Pb('A', 'B')} und {Pb('B', 'A')}.",
                      f"Es ist P(A) = {de(pa2)} und {Pb('A', 'B')} = {de(pa_b)}. Berechne P(A ∩ B)."]),
               lsg(teile([f"{Pb('A', 'B')} = P(A ∩ B) : P(A) = {w('quotient', zeige=True, a=pab, b=pa)}; "
                          f"{Pb('B', 'A')} = P(A ∩ B) : P(B) = {w('quotient', zeige=True, a=pab, b=pbb)} — gleicher Zähler, anderer Nenner.",
                          f"Umgestellt: P(A ∩ B) = P(A) · {Pb('A', 'B')} = {w('produkt', zeige=True, faktoren=[pa2, pa_b])}"])),
               [diagnose(S, "sec-formel", f"{Pb('A', 'B')} und {Pb('B', 'A')} verwechselt (falscher Nenner)", "Achtung — P")],
               feld_min=11, seite=2, lseite=1))
    # 5 Stolperstelle: Baum aus einer Vierfeldertafel
    zt = [[0.12, 0.48], [0.18, 0.22]]
    pB = zt[0][0] + zt[0][1]
    falsch_t2 = {"B": [("K", zt[0][0]), (q("K"), zt[0][1])], q("B"): [("K", zt[1][0]), (q("K"), zt[1][1])]}
    t1 = [("B", pB), (q("B"), 1 - pB)]
    richtig_t2 = {"B": [("K", wert("quotient", a=zt[0][0], b=pB)), (q("K"), wert("quotient", a=zt[0][1], b=pB))],
                  q("B"): [("K", wert("quotient", a=zt[1][0], b=1 - pB)), (q("K"), wert("quotient", a=zt[1][1], b=1 - pB))]}
    a.append(A(5, "Stolperstelle: Baumdiagramm aus einer Vierfeldertafel", "sec-stolperstelle",
               '<div class="neben"><div>'
               "<p>In einer Bäckerei kaufen Kunden Brötchen (B) und Kuchen (K) wie in der Tafel. Michael zeichnet daraus den Baum "
               "rechts.</p>"
               + tafel(["B", q("B")], ["K", q("K")], zt, dez())
               + teile(["Was hat Michael falsch gemacht? Woran sieht man es am Baum sofort?",
                        "Zeichne den richtigen Baum.",
                        "Welcher Anteil der Brötchenkäufer kauft auch Kuchen?"]) + "</div>"
               + f'<figure class="fest">{baum(t1, falsch_t2, falsch=True, pfade=False, breite=60, anzeige=dez())}'
               + "</figure></div>",
               '<div class="neben"><div>' + lsg(teile([
                   "Michael hat die Zellen der Tafel (Anteile an allen) an die zweite Stufe geschrieben. Dort stehen aber bedingte "
                   f"Wahrscheinlichkeiten — an seinem Knoten B ergeben die Äste nur {de(zt[0][0] + zt[0][1])} statt 1.",
                   f"Zweite Stufe = Zelle : Zeilensumme, z. B. {Pb('B', 'K')} = {w('quotient', zeige=True, a=zt[0][0], b=pB)} und "
                   f"{Pb(q('B'), 'K')} = {w('quotient', zeige=True, a=zt[1][0], b=1 - pB, zwischen=['b'])}.",
                   f"{Pb('B', 'K')} {w('quotient', a=zt[0][0], b=pB)}, also 20 % der Brötchenkäufer."])) + "</div>"
               + f'<figure class="fest">{baum(t1, richtig_t2, breite=86, anzeige=dez())}</figure></div>',
               [diagnose(S, "sec-stolperstelle", "Zellen der Vierfeldertafel als Astwahrscheinlichkeiten der zweiten Stufe eingetragen")],
               feld_min=10, seite=2))
    # 6 LK: Simpson
    d = {"Frauen": {"X": (80, 60), "Y": (120, 30)}, "Männer": {"X": (160, 112), "Y": (40, 8)}}
    zeilen = "".join(f'<tr><th class="l">{g}</th>' + "".join(f"<td>{d[g][f_][0]}</td><td>{d[g][f_][1]}</td>" for f_ in "XY") + "</tr>"
                     for g in d)
    tab_ = ('<table><tr><th></th><th colspan="2">Fach X</th><th colspan="2">Fach Y</th></tr>'
            '<tr><th></th><th>Bewerbungen</th><th>Zusagen</th><th>Bewerbungen</th><th>Zusagen</th></tr>' + zeilen + "</table>")
    for g in d:   # Simpson: in jedem Fach liegen die Frauen vorn, insgesamt die Männer
        assert all(Fr(d["Frauen"][f_][1], d["Frauen"][f_][0]) > Fr(d["Männer"][f_][1], d["Männer"][f_][0]) for f_ in "XY")
    ges = {g: (sum(d[g][f_][0] for f_ in "XY"), sum(d[g][f_][1] for f_ in "XY")) for g in d}
    assert Fr(ges["Männer"][1], ges["Männer"][0]) > Fr(ges["Frauen"][1], ges["Frauen"][0])

    def teil_lsg(g):
        return (f"{g}: X {w('quotient', zeige=True, a=d[g]['X'][1], b=d[g]['X'][0])}, Y {w('quotient', zeige=True, a=d[g]['Y'][1], b=d[g]['Y'][0])}, "
                f"gesamt {w('quotient', zeige=True, a=ges[g][1], b=ges[g][0], zwischen=['a', 'b'])}")

    def mittel(g):
        gew = [Fr(d[g][f_][0], ges[g][0]) for f_ in "XY"]
        quo = [Fr(d[g][f_][1], d[g][f_][0]) for f_ in "XY"]
        return (f"{g}: {' + '.join(f'{de(x)} · {de(y)}' for x, y in zip(gew, quo))} "
                f"{w('gewichtet', gewichte=gew, quoten=quo, zwischen=['gewichte', 'quoten'])}")
    a.append(A(6, "Teilquoten und Gesamtquote: das Simpson-Paradoxon", "sec-simpson",
               "<p>Bewerbungen für zwei Studienfächer:</p>" + tab_
               + teile(["Berechne die Zusagequoten in jedem Fach und insgesamt, getrennt für Frauen und Männer.",
                        "Schreibe beide Gesamtquoten als gewichtetes Mittel der Teilquoten.",
                        "Werden Frauen benachteiligt? Erkläre den Widerspruch."]),
               lsg(teile(["; ".join(teil_lsg(g) for g in d),
                          "Gewichte = Anteil der Bewerbungen je Fach: " + "; ".join(mittel(g) for g in d),
                          "In jedem Fach haben Frauen die höhere Quote. Sie bewerben sich aber überwiegend im schwierigen Fach Y — die "
                          "Gesamtquoten vergleichen verschieden zusammengesetzte Gruppen."])),
               [diagnose(S, "sec-simpson", "nur die Gesamtquoten verglichen", "Achtung — Gesamtquoten")],
               feld_min=10, seite=2))
    # 7 Finde den Fehler
    a.append(A(7, "Finde den Fehler", ["sec-reduziert", "sec-formel"],
               "<p>Beschreibe den Fehler und rechne richtig.</p>"
               + teile([f"Simone (Aufgabe 2): „{Pb('A', 'B')} = |A ∩ B| : |Ω| = 2 : 8 "
                        f"{fw('quotient', ('quotient', dict(a=2, b=4)), als_bruch=True, a=2, b=8)}.“",
                        f"Petra (Aufgabe 4a): „{Pb('A', 'B')} = P(A ∩ B) · P(A) = {de(pab)} · {de(pa)} "
                        f"{fw('produkt', ('quotient', dict(a=pab, b=pa)), faktoren=[pab, pa])}.“",
                        f"Johannes (Aufgabe 3): „Der Anteil der Sportler unter den Zufriedenen ist {sz} : {s_} "
                        f"{fw('quotient', ('quotient', dict(a=sz, b=z)), a=sz, b=s_)}.“"]),
               lsg(teile([f"Unter der Bedingung A zählt nur noch Ω<sub>A</sub> = A mit 4 Ergebnissen: {Pb('A', 'B')} "
                          f"{wb('quotient', roh=(2, 4), a=2, b=4)}.",
                          f"Geteilt wird, nicht multipliziert: {Pb('A', 'B')} = {w('quotient', zeige=True, a=pab, b=pa)}.",
                          f"{sz} : {s_} ist {Pb('S', 'Z')}. Gefragt ist {Pb('Z', 'S')} = {w('quotient', zeige=True, a=sz, b=z)}."])),
               [diagnose(S, "sec-reduziert", "durch |Ω| statt durch |A| geteilt"),
                diagnose(S, "sec-formel", "mit P(A) multipliziert statt geteilt"),
                diagnose(S, "sec-formel", "Bedingung verwechselt", "Achtung — P")],
               feld_min=10, seite=2))
    return S, a


# ---------- Thema 3: Baumdiagramme umdrehen ----------

def blatt3():
    S = Seite(3)
    a = []
    N, prae, se, sp = 10000, 0.02, 0.95, 0.9
    krank = wert("produkt", faktoren=[N, prae])
    kp = wert("produkt", faktoren=[krank, se])
    gp = wert("produkt", faktoren=[N - krank, 1 - sp])
    zellen = [[kp, krank - kp], [gp, N - krank - gp]]
    ganz = lambda v: de(v, 0)
    a.append(A(1, "Warum umdrehen? Ein Test auf eine Krankheit", "sec-bayes-rechner",
               f"<p>Ein Test erkennt {de(100 * se)} % der Kranken (Sensitivität) und zeigt bei {de(100 * sp)} % der Gesunden „negativ“ "
               f"(Spezifität). Von den Getesteten sind {de(100 * prae)} % krank (Prävalenz). Stell dir {de(N, 0)} Getestete vor.</p>"
               '<div class="neben"><div class="fest">'
               + tafel(["krank", "gesund"], ["positiv", "negativ"], zellen, ganz, leer={(0, 0), (0, 1), (1, 0), (1, 1), (0, 2), (1, 2), (2, 0), (2, 1)})
               + "</div><div>" + teile(["Fülle die Tafel aus.",
                                         f"Wie viel Prozent der positiv Getesteten sind wirklich krank? ({Pb('positiv', 'krank')})",
                                         "Warum ist der Wert so viel kleiner als 95 %?"]) + "</div></div>",
               '<div class="neben"><div class="fest">' + tafel(["krank", "gesund"], ["positiv", "negativ"], zellen, ganz) + "</div><div>"
               + lsg(teile([f"krank: {w('produkt', zeige=True, faktoren=[N, prae])}, davon positiv {w('produkt', zeige=True, faktoren=[krank, se], zwischen=['faktoren'])}; "
                            f"gesund positiv: {w('produkt', zeige=True, faktoren=[N - krank, 1 - sp], zwischen=['faktoren'])}",
                            f"{Pb('positiv', 'krank')} = {w('quotient', zeige=True, a=kp, b=kp + gp, zwischen=['a', 'b'])} "
                            f"{w('quotient', prozent=True, stellen=2, a=kp, b=kp + gp, zwischen=['a', 'b'])}",
                            f"Es gibt viel mehr Gesunde: Schon {de(100 * (1 - sp))} % von {de(N - krank, 0)} Gesunden sind {de(gp, 0)} falsch Positive — "
                            f"mehr als die {de(kp, 0)} richtig Positiven."])) + "</div></div>",
               [diagnose(S, "sec-bayes-rechner", "die Sensitivität (95 %) als Wahrscheinlichkeit „krank, wenn positiv“ genommen", "Achtung — die Sensitivität")],
               feld_min=12))
    # 2 Von der Vierfeldertafel zum umgedrehten Baum
    n2, pos, pos_inf, neg_inf = 1000, 80, 60, 4
    z2 = [[pos_inf, neg_inf], [pos - pos_inf, n2 - pos - neg_inf]]   # Zeilen I, Ī; Spalten N̄ (positiv), N (negativ)
    inf = pos_inf + neg_inf
    t1 = [("I", Fr(inf, n2)), (q("I"), Fr(n2 - inf, n2))]
    t2 = {"I": [(q("N"), Fr(pos_inf, inf)), ("N", Fr(neg_inf, inf))],
          q("I"): [(q("N"), Fr(pos - pos_inf, n2 - inf)), ("N", Fr(n2 - pos - neg_inf, n2 - inf))]}
    a.append(A(2, "Von der Vierfeldertafel zum umgedrehten Baum", "sec-tafel-umkehr",
               f"<p>Von {n2} Getesteten haben {pos} ein positives Ergebnis ({q('N')}), davon sind {pos_inf} infiziert (I). Unter den "
               f"{n2 - pos} negativ Getesteten (N) sind {neg_inf} infiziert.</p>"
               '<div class="neben"><div class="fest">'
               + tafel(["I", q("I")], [q("N") + " (positiv)", "N (negativ)"], z2, str, leer={(0, 2), (1, 0), (1, 1), (1, 2), (2, 1)})
               + "</div><div>" + teile(["Fülle die Vierfeldertafel aus.",
                                         "Zeichne den umgedrehten Baum: erst Infektion, dann Testergebnis.",
                                         f"Wie zuverlässig erkennt der Test die Infizierten ({Pb('I', q('N'))})?"]) + "</div></div>",
               '<div class="neben"><div class="fest">' + tafel(["I", q("I")], [q("N") + " (positiv)", "N (negativ)"], z2, str) + "</div><div>"
               + lsg(teile(["siehe Tafel",
                            f"Erste Stufe = Zeilensumme : {n2}, z. B. P(I) = {w('quotient', zeige=True, a=inf, b=n2, zwischen=['a'])}; zweite "
                            f"Stufe = Zelle : Zeilensumme, z. B. {Pb(q('I'), q('N'))} = {w('quotient', zeige=True, a=pos - pos_inf, b=n2 - inf, zwischen=['a', 'b'])}",
                            f"{Pb('I', q('N'))} = {w('quotient', zeige=True, a=pos_inf, b=inf, zwischen=['b'])}"])) + "</div></div>"
               + f'<figure>{baum(t1, t2, breite=110, anzeige=dez())}</figure>',
               [diagnose(S, "sec-tafel-umkehr", "die zweite Stufe durch die Gesamtzahl statt durch die Zeilensumme geteilt")],
               feld_min=14))
    # 3 Die allgemeinen Formeln
    a_, a1, b1 = 0.3, 0.8, 0.4
    b_ = 1 - a_
    c = wert("summe", summanden=[a_ * a1, b_ * b1])
    d = 1 - c
    a.append(A(3, "Die allgemeinen Formeln", "sec-formeln",
               f"<p>Im Baum ① ist a = P(A) = {de(a_)}, a₁ = {Pb('A', '1')} = {de(a1)} und b₁ = {Pb('B', '1')} = {de(b1)} (B ist das "
               "Gegenereignis zu A, 2 das zu 1).</p>"
               + teile(["Berechne c = P(1) und d = P(2).",
                        "Berechne die zweite Stufe des umgedrehten Baums ②: c<sub>A</sub>, c<sub>B</sub>, d<sub>A</sub>, d<sub>B</sub>.",
                        "Prüfe: Was muss c<sub>A</sub> + c<sub>B</sub> ergeben?"]),
               lsg(teile([f"c = a · a₁ + b · b₁ = {w('produkt', zeichen=False, zeige=True, faktoren=[a_, a1])} + "
                          f"{w('produkt', zeichen=False, zeige=True, faktoren=[b_, b1], zwischen=['faktoren'])} {w('summe', summanden=[a_ * a1, b_ * b1])}; "
                          f"d = 1 − c {w('gegen', p=c, zwischen=['p'])}",
                          f"c<sub>A</sub> = a · a₁ : c = {w('quotient', zeige=True, a=a_ * a1, b=c, zwischen=['a', 'b'])}, "
                          f"c<sub>B</sub> = {w('quotient', zeige=True, a=b_ * b1, b=c, zwischen=['a', 'b'])}, "
                          f"d<sub>A</sub> = a · a₂ : d = {w('quotient', zeige=True, a=a_ * (1 - a1), b=d, zwischen=['a', 'b'])}, "
                          f"d<sub>B</sub> = {w('quotient', zeige=True, a=b_ * (1 - b1), b=d, zwischen=['a', 'b'])}",
                          "c<sub>A</sub> + c<sub>B</sub> = 1 — die Äste an einem Knoten ergeben immer 1."])),
               [diagnose(S, "sec-formeln", "c<sub>A</sub> = a · a₁ ohne Teilen durch c — das ist der Pfad, nicht der Ast")],
               feld_min=11, seite=1, lseite=1))
    # 4 Stolperstelle: falsch umgedreht
    m1, d1, d2 = 0.4, 0.03, 0.01
    pd = wert("summe", summanden=[m1 * d1, (1 - m1) * d2])
    t1 = [("D", pd), (q("D"), 1 - pd)]
    t2 = {"D": [("M1", m1 * d1 / pd), ("M2", (1 - m1) * d2 / pd)],
          q("D"): [("M1", m1 * (1 - d1) / (1 - pd)), ("M2", (1 - m1) * (1 - d2) / (1 - pd))]}
    a.append(A(4, "Stolperstelle: Baumdiagramm falsch umgedreht", "sec-stolperstelle",
               f"<p>Maschine M1 stellt {de(100 * m1)} % der Teile her, M2 den Rest. Von M1 sind {de(100 * d1)} % defekt (D), von M2 "
               f"{de(100 * d2)} %. Thomas dreht den Baum um, indem er nur die Reihenfolge tauscht: Er schreibt P(D) = {de(d1)} und "
               f"{Pb('D', 'M1')} = {de(m1)}.</p>"
               + teile(["Was ist an Thomas’ Werten falsch?",
                        "Zeichne den richtigen umgedrehten Baum (erst D oder " + q("D") + ", dann M1 oder M2).",
                        "Ein Teil ist defekt. Aus welcher Maschine stammt es wahrscheinlich?"]),
               lsg(f'<div class="neben"><div>' + teile([
                   f"P(D) ist kein Ast des alten Baums, sondern die Summe zweier Pfade; und {Pb('D', 'M1')} ist nicht P(M1).",
                   f"P(D) = {w('produkt', zeichen=False, zeige=True, faktoren=[m1, d1])} + "
                   f"{w('produkt', zeichen=False, zeige=True, faktoren=[1 - m1, d2], zwischen=['faktoren'])} {w('summe', summanden=[m1 * d1, (1 - m1) * d2])}; "
                   f"{Pb('D', 'M1')} = "
                   f"{w('quotient', zeige=True, a=m1 * d1, b=pd, zwischen=['a', 'b'])}",
                   f"Aus M1 ({Pb('D', 'M1')} {w('quotient', a=m1 * d1, b=pd, zwischen=['a', 'b'])}), obwohl M1 weniger herstellt — "
                   "dort ist der Ausschuss dreimal so hoch."]) + "</div>"
                   + f'<figure class="fest">{baum(t1, t2, breite=84, pfade=False, anzeige=dez())}</figure></div>'),
               [diagnose(S, "sec-stolperstelle", "beim Umdrehen nur die Reihenfolge getauscht, die Werte nicht neu berechnet")],
               feld_min=12, seite=2))
    # 5 LK: Chancen-Form
    a.append(A(5, "Tests hintereinander: die Regel von Bayes in Chancen-Form", "sec-chancen",
               f"<p>Derselbe Test wie in Aufgabe 1: Prävalenz {de(100 * prae)} %, Sensitivität {de(100 * se)} %, Spezifität {de(100 * sp)} %.</p>"
               + teile(["Berechne die Chance vorher, den Likelihood-Quotienten LQ und die Chance nach einem positiven Test. Rechne in eine "
                        "Wahrscheinlichkeit um und vergleiche mit Aufgabe 1.",
                        "Ein zweiter, unabhängig irrender Test ist ebenfalls positiv. Wie wahrscheinlich ist die Krankheit jetzt?"]),
               lsg(teile([f"Chance vorher = {de(prae)} : {de(1 - prae)} {w('chance', p=prae)}; LQ = {de(se)} : {de(1 - sp)} "
                          f"{w('lq', se=se, sp=sp)}; Chance nachher {w('chance_nach', p=prae, se=se, sp=sp, t=1)}; "
                          f"P = O : (1 + O) {w('wkt_aus_chance', p=prae, se=se, sp=sp, t=1)} — wie in Aufgabe 1.",
                          f"Chance {w('chance_nach', p=prae, se=se, sp=sp, t=2)} (zweimal mit LQ multipliziert), "
                          f"P {w('wkt_aus_chance', p=prae, se=se, sp=sp, t=2)}"])),
               [diagnose(S, "sec-chancen", "Chance und Wahrscheinlichkeit verwechselt (die Chance 1 : 49 heißt P = 1/50, nicht 1/49)", "Achtung — Chance")],
               feld_min=10, seite=2))
    # 6 Finde den Fehler
    a.append(A(6, "Finde den Fehler", ["sec-bayes-rechner", "sec-formeln", "sec-stolperstelle"],
               teile([f"Caroline (Aufgabe 1): „Der Test erkennt {de(100 * se)} % der Kranken. Wer positiv ist, ist also mit {de(100 * se)} % "
                      "Wahrscheinlichkeit krank.“",
                      f"Michael (Aufgabe 3): „c<sub>A</sub> = a · a₁ {fw('produkt', ('quotient', dict(a=a_ * a1, b=c)), faktoren=[a_, a1])}.“",
                      f"Petra (Aufgabe 4): „P(D) = {de(d1)} + {de(d2)} {fw('summe', ('summe', dict(summanden=[m1 * d1, (1 - m1) * d2])), summanden=[d1, d2])}.“"]),
               lsg(teile([f"Die Sensitivität ist {Pb('krank', 'positiv')}, gefragt ist {Pb('positiv', 'krank')} "
                          f"{w('quotient', prozent=True, stellen=2, a=kp, b=kp + gp, zwischen=['a', 'b'])}.",
                          f"Das ist der Pfad, nicht der Ast: c<sub>A</sub> = {w('quotient', zeige=True, a=a_ * a1, b=c, zwischen=['a', 'b'])}.",
                          f"Die Ausschussquoten müssen mit den Anteilen der Maschinen gewichtet werden: P(D) = "
                          f"{w('summe', zeige=True, summanden=[m1 * d1, (1 - m1) * d2])}."])),
               [diagnose(S, "sec-bayes-rechner", "Sensitivität mit Aussagekraft verwechselt", "Achtung — die Sensitivität"),
                diagnose(S, "sec-formeln", "nicht durch c geteilt"),
                diagnose(S, "sec-stolperstelle", "bedingte Wahrscheinlichkeiten ungewichtet addiert")],
               feld_min=10, seite=2))
    return S, a


# ---------- Thema 4: Stochastische Unabhängigkeit ----------

def blatt4():
    S = Seite(4)
    a = []
    g, r = 2, 3
    n = g + r
    G_ = q("G")
    t1 = [("G", Fr(g, n)), (G_, Fr(r, n))]
    t2 = {"G": [("G", Fr(g - 1, n - 1)), ("R", Fr(r, n - 1))], G_: [("G", Fr(g, n - 1)), ("R", Fr(r - 1, n - 1))]}
    a.append(A(1, "Wann sind zwei Ereignisse unabhängig?", "sec-urne-unabhaengig",
               '<div class="neben"><div>'
               f"<p>In einer Urne liegen {g} grüne und {r} rote Kugeln; es wird zweimal gezogen. G: „grün beim 1. Zug“, R: „rot beim "
               f"2. Zug“ ({G_}: „rot beim 1. Zug“).</p>"
               + teile([f"Mit Zurücklegen: Berechne {Pb('G', 'R')} und P(R). Sind G und R unabhängig?",
                        f"Ohne Zurücklegen: Vervollständige den Baum und berechne {Pb('G', 'R')}, {Pb(G_, 'R')} und P(R).",
                        "Sind G und R ohne Zurücklegen unabhängig?"]) + "</div>"
               + f'<figure class="fest">{baum(t1, t2, leer={"G/G", "G/R", G_ + "/G", G_ + "/R"}, pfade=False, breite=60)}</figure></div>',
               '<div class="neben"><div>' + lsg(teile([
                   f"{Pb('G', 'R')} = P(R) {wb('quotient', a=r, b=n)} — der erste Zug ändert nichts: unabhängig.",
                   f"{Pb('G', 'R')} {wb('quotient', a=r, b=n - 1)}, {Pb(G_, 'R')} {wb('quotient', roh=(r - 1, n - 1), a=r - 1, b=n - 1)}, "
                   f"P(R) = {wb('summe', zeige=True, summanden=[str(Fr(g, n) * Fr(r, n - 1)), str(Fr(r, n) * Fr(r - 1, n - 1))])}",
                   f"Nein: {Pb('G', 'R')} = {frak(Fr(r, n - 1))} ≠ P(R) = {frak(Fr(3, 5))} — das Wissen „grün zuerst“ ändert die "
                   "Wahrscheinlichkeit für R."])) + "</div>"
               + f'<figure class="fest">{baum(t1, t2, breite=90)}</figure></div>',
               [diagnose(S, "sec-urne-unabhaengig", f"aus „P(R) ist in beiden Fällen {frak(Fr(3, 5))}“ auf Unabhängigkeit geschlossen — "
                         f"entscheidend ist {Pb('G', 'R')}")],
               feld_min=11))
    # 2 Multiplikationsregel an zwei Vierfeldertafeln
    t_i = [[30, 90], [70, 210]]
    t_ii = [[60, 60], [20, 60]]
    ni, nii = sum(map(sum, t_i)), sum(map(sum, t_ii))
    a.append(A(2, "Die Multiplikationsregel als Unabhängigkeitstest", "sec-multiplikationsregel",
               f"<p>Zwei Umfragen. (i) {ni} Befragte: A „spielt ein Instrument“, B „singt im Chor“. (ii) {nii} Befragte: D „trinkt "
               "täglich Kaffee“, M „ist oft müde“.</p>"
               '<div class="neben"><div class="fest">' + tafel(["A", q("A")], ["B", q("B")], t_i, str) + "</div>"
               '<div class="fest">' + tafel(["D", q("D")], ["M", q("M")], t_ii, str) + "</div></div>"
               + teile(["Prüfe in beiden Tafeln mit der Multiplikationsregel, ob die Ereignisse unabhängig sind."]),
               lsg(teile([f"(i) P(A ∩ B) = {w('quotient', zeige=True, a=t_i[0][0], b=ni)}, P(A) · P(B) = "
                          f"{w('produkt', zeige=True, faktoren=[Fr(120, ni), Fr(100, ni)], zwischen=['faktoren'])} — gleich: unabhängig. "
                          f"(ii) P(D ∩ M) = {w('quotient', zeige=True, a=t_ii[0][0], b=nii)}, P(D) · P(M) = "
                          f"{w('produkt', zeige=True, faktoren=[Fr(120, nii), Fr(80, nii)], zwischen=['faktoren'])} — verschieden: abhängig."])),
               [diagnose(S, "sec-multiplikationsregel", "P(A ∩ B) mit P(A) · P(B) aus anderen Zeilen verglichen oder absolute Zahlen multipliziert")],
               feld_min=11))
    # 3 Korrelation und Kausalität
    a.append(A(3, "Korrelation und Kausalität", "sec-korrelation-kausalitaet",
               teile([f"Berechne für Tafel (ii) aus Aufgabe 2 {Pb('D', 'M')} und {Pb(q('D'), 'M')}.",
                      "Eine Zeitung titelt: „Kaffee macht müde!“ Ist das durch die Umfrage belegt? Nenne zwei andere Erklärungen."]),
               lsg(teile([f"{Pb('D', 'M')} = {w('quotient', zeige=True, a=60, b=120)}, {Pb(q('D'), 'M')} = {w('quotient', zeige=True, a=20, b=80)} "
                          "— Kaffeetrinker sind häufiger müde (Korrelation).",
                          "Nein — eine Abhängigkeit zeigt keine Ursache. Umgekehrte Richtung: Wer müde ist, trinkt mehr Kaffee. Dritte "
                          "Größe: Schichtarbeit oder wenig Schlaf führen zu beidem."])),
               [diagnose(S, "sec-korrelation-kausalitaet", "aus einer stochastischen Abhängigkeit eine Ursache gemacht")],
               feld_min=11, seite=2, lseite=1))
    # 4 Stolperstelle
    pm, pbr, echt = 0.55, 0.4, 0.3
    a.append(A(4, "Stolperstelle: Multiplizieren ohne Unabhängigkeit", "sec-stolperstelle",
               f"<p>In einer Klasse sind {de(100 * pm)} % Mädchen, {de(100 * pbr)} % tragen eine Brille. Johannes rechnet: „Jungen ohne "
               f"Brille: {de(1 - pm)} · {de(1 - pbr)} {w('produkt', faktoren=[1 - pm, 1 - pbr])}.“</p>"
               + teile(["Was setzt Johannes stillschweigend voraus?",
                        "Zwischen welchen Grenzen kann der Anteil der Jungen ohne Brille liegen?",
                        f"Tatsächlich sind es {de(100 * echt)} %. Was folgt daraus?"]),
               lsg(teile(["Die Multiplikationsregel gilt nur für unabhängige Ereignisse — das wurde nirgends gezeigt.",
                          f"Mindestens {de(1 - pm)} + {de(1 - pbr)} − 1 {w('untere', a=1 - pm, b=1 - pbr)}, höchstens das kleinere "
                          f"{w('obere', a=1 - pm, b=1 - pbr)}",
                          f"{de(echt)} ≠ {de((1 - pm) * (1 - pbr))}: Geschlecht und Brille sind in dieser Klasse abhängig."])),
               [diagnose(S, "sec-stolperstelle", "die Multiplikationsregel ohne Unabhängigkeit benutzt")],
               feld_min=11, seite=2))
    # 5 LK: drei Ereignisse
    ev = {"A": "w1_gerade", "B": "w2_gerade", "C": "summe_ungerade"}
    paare = [("A", "B"), ("A", "C"), ("B", "C")]
    lampen = [0.9, 0.8, 0.95]
    a.append(A(5, "Mehr als zwei Ereignisse", "sec-drei-ereignisse",
               "<p>Zwei Würfel werden geworfen. A: „1. Würfel gerade“, B: „2. Würfel gerade“, C: „Augensumme ungerade“.</p>"
               + teile(["Prüfe die drei Paare auf Unabhängigkeit.",
                        "Sind A, B, C gemeinsam unabhängig?",
                        "Drei Lampen leuchten mit " + ", ".join(de(x) for x in lampen) + ". Unter welcher Annahme leuchten alle drei mit "
                        "dem Produkt dieser Zahlen? Berechne es."]),
               lsg(teile(["P(A) = P(B) = P(C) " + wb("wuerfelpaar", ereignisse=[ev["C"]]) + "; "
                          + "; ".join(f"P({x} ∩ {y}) {wb('wuerfelpaar', ereignisse=[ev[x], ev[y]])}" for x, y in paare)
                          + f" = {frak(Fr(1, 2))} · {frak(Fr(1, 2))} — je zwei sind unabhängig.",
                          f"Nein: P(A ∩ B ∩ C) {wb('wuerfelpaar', ereignisse=list(ev.values()))} (gerade + gerade ist gerade), aber "
                          f"P(A) · P(B) · P(C) = {frak(Fr(1, 8))}.",
                          f"Gemeinsam unabhängig: {w('produkt', zeige=True, faktoren=lampen)}"])),
               [diagnose(S, "sec-drei-ereignisse", "aus „je zwei unabhängig“ auf das Produkt aus dreien geschlossen", "Achtung — „je zwei")],
               feld_min=10, seite=2))
    # 6 Finde den Fehler
    a.append(A(6, "Finde den Fehler", ["sec-urne-unabhaengig", "sec-multiplikationsregel", "sec-stolperstelle"],
               teile([f"Thomas (Aufgabe 1b): „P(R) ist ohne Zurücklegen {frak(Fr(3, 5))}, genau wie beim ersten Zug. Also sind G und R unabhängig.“",
                      "Petra: „Beim Würfel haben E: ‚1 oder 2‘ und F: ‚5 oder 6‘ nichts miteinander zu tun. Also sind E und F unabhängig.“",
                      f"Michael (Tafel ii): „P(D ∩ M) = P(D) · P(M) = 0,6 · 0,4 "
                      f"{fw('produkt', ('quotient', dict(a=60, b=200)), faktoren=[0.6, 0.4])}.“"]),
               lsg(teile([f"Unabhängig heißt {Pb('G', 'R')} = P(R); hier ist {Pb('G', 'R')} = {frak(Fr(3, 4))} ≠ {frak(Fr(3, 5))}.",
                          f"E und F schließen sich aus: P(E ∩ F) = 0, aber P(E) · P(F) = {wb('produkt', zeige=True, faktoren=['1/3', '1/3'])} "
                          "— sie sind abhängig: Tritt E ein, ist F unmöglich.",
                          f"Die Multiplikationsregel setzt Unabhängigkeit voraus. Aus der Tafel: P(D ∩ M) = {w('quotient', zeige=True, a=60, b=200)}."])),
               [diagnose(S, "sec-urne-unabhaengig", "nur P(R) verglichen statt mit der Bedingung"),
                diagnose(S, "sec-multiplikationsregel", "„unvereinbar“ mit „unabhängig“ verwechselt"),
                diagnose(S, "sec-stolperstelle", "Multiplikationsregel ohne Unabhängigkeit")],
               feld_min=10, seite=2))
    return S, a


def Bn(n, p, k):
    return f"B({n}; {de(p)}; {k})"


def Fn(n, p, k):
    return f"F({n}; {de(p)}; {k})"


# ---------- Thema 5: Bernoulli-Ketten und Binomialverteilung ----------

def blatt5():
    S = Seite(5)
    a = []
    leer3 = "".join('<td class="leer"></td>' for _ in range(3))
    a.append(A(1, "Zufallsgröße und Wahrscheinlichkeitsverteilung", "sec-zufallsgroesse",
               "<p>Ein Würfel wird zweimal geworfen; X ist die Anzahl der Würfe mit der Augenzahl 6.</p>"
               f'<table><tr><th class="l">k</th><th>0</th><th>1</th><th>2</th></tr><tr><th class="l">P(X = k)</th>{leer3}</tr></table>'
               + teile(["Fülle die Tabelle aus (Baumdiagramm) und prüfe die Summe."]),
               lsg('<table><tr><th class="l">k</th><th>0</th><th>1</th><th>2</th></tr><tr><th class="l">P(X = k)</th>'
                   + "".join(f"<td>{wb('binom_frak', n=2, z=1, nn=6, k=k)}</td>" for k in range(3)) + "</tr></table>"
                   + "<p>Die Summe ist 1. X = 1 hat zwei Pfade (6, keine 6) und (keine 6, 6).</p>"),
               [diagnose(S, "sec-zufallsgroesse", "bei X = 1 nur einen der beiden Pfade gezählt")],
               feld_min=9))
    xs, ps = [-1, 0, 2], [0.5, 0.3, 0.2]
    a.append(A(2, "Erwartungswert, Varianz und Standardabweichung", "sec-erwartungswert",
               "<p>Ein Spiel kostet 1 € Einsatz. Mit der Wahrscheinlichkeit 0,5 gewinnt man nichts, mit 0,3 bekommt man den Einsatz "
               "zurück, mit 0,2 werden 3 € ausgezahlt. X ist der Gewinn (Auszahlung minus Einsatz).</p>"
               + teile(["Gib die Verteilung von X an und berechne E(X). Ist das Spiel fair?",
                        "Berechne Varianz und Standardabweichung von X."]),
               lsg(teile([f"X: −1 (0,5), 0 (0,3), 2 (0,2); E(X) = −1 · 0,5 + 0 · 0,3 + 2 · 0,2 {w('erwartung', xs=xs, ps=ps, zwischen=['xs'])} € — "
                          "nicht fair. Auf lange Sicht verliert man 10 Cent je Spiel; in keinem einzelnen Spiel sind es genau 10 Cent.",
                          f"V(X) = (−0,9)² · 0,5 + 0,1² · 0,3 + 2,1² · 0,2 {w('varianz', xs=xs, ps=ps, zwischen=['xs'])}, σ {w('sigma', xs=xs, ps=ps, zwischen=['xs'])} €"])),
               [diagnose(S, "sec-erwartungswert", "den Einsatz nicht abgezogen oder E(X) als Ergebnis eines einzelnen Spiels gedeutet",
                         "Achtung — der Erwartungswert")],
               feld_min=9))
    a.append(A(3, "Bernoulli-Experiment und Bernoulli-Kette", "sec-bernoulli",
               "<p>Liegt eine Bernoulli-Kette vor? Wenn ja, gib n und p an.</p>"
               + teile(["Ein Würfel wird 10-mal geworfen; Treffer ist die 6.",
                        "Aus einer Urne mit 5 roten und 5 blauen Kugeln werden 3 ohne Zurücklegen gezogen; Treffer ist Rot.",
                        "Eine Spielerin mit der Trefferquote 0,7 wirft 8 Freiwürfe. Wie wahrscheinlich trifft sie alle?"], spalten=1),
               lsg(teile(["Ja: n = 10, p = 1/6.",
                          "Nein — ohne Zurücklegen ändert sich p von Zug zu Zug (nach Rot sind nur noch 4 von 9 rot).",
                          f"Ja, wenn die Würfe unabhängig sind (Modellannahme): n = 8, p = 0,7; P(X = 8) = 0,7⁸ {w('potenz', b=0.7, e=8)}"])),
               [diagnose(S, "sec-bernoulli", "Ziehen ohne Zurücklegen als Bernoulli-Kette behandelt", "Achtung — Ziehen ohne")],
               feld_min=9))
    a.append(A(4, "Wie viele Pfade? Der Binomialkoeffizient", "sec-binomialkoeffizient",
               teile(["Wie viele Pfade mit genau 2 Treffern hat eine Bernoulli-Kette der Länge 5? Schreibe sie auf (T = Treffer, "
                      "N = Niete).",
                      "Berechne (10 über 3) und (10 über 7). Warum sind beide gleich?"]),
               lsg(teile([f"(5 über 2) {w('nck', n=5, k=2)}: " + ", ".join("".join("T" if i in c else "N" for i in range(5))
                                                                       for c in itertools.combinations(range(5), 2)),
                          f"(10 über 3) = 10 · 9 · 8 : 3! {w('nck', n=10, k=3)} = (10 über 7): 3 Treffer auswählen heißt 7 Nieten "
                          "auswählen."])),
               [diagnose(S, "sec-binomialkoeffizient", "Pfade mit gleichen Buchstaben in anderer Reihenfolge vergessen")],
               feld_min=9))
    a.append(A(5, "Die Formel von Bernoulli", "sec-formel",
               teile([f"n = 10, p = 0,3: Berechne P(X = 3) mit der Formel.",
                      "n = 10, p = 0,8: Die Tabelle reicht nur bis p = 0,5. Wie bestimmst du P(X = 8) daraus?"]),
               lsg(teile([f"P(X = 3) = (10 über 3) · 0,3³ · 0,7⁷ {w('B', n=10, p=0.3, k=3)}",
                          f"8 Treffer sind 2 Nieten mit der Wahrscheinlichkeit 0,2: {Bn(10, 0.8, 8)} = {Bn(10, 0.2, 2)} {w('B', n=10, p=0.2, k=2, zwischen=['p', 'k'])}"])),
               [diagnose(S, "sec-formel", "für p > 0,5 einfach p durch 1 − p ersetzt, k aber nicht durch n − k", "Achtung — p")],
               feld_min=9))
    ks = list(range(0, 9))
    a.append(A(6, "Die Binomialverteilung und ihr Histogramm", "sec-binomialverteilung",
               '<div class="neben"><div>'
               "<p>Das Histogramm zeigt die Binomialverteilung mit n = 8 und p = 0,25.</p>"
               + teile(["Welcher Wert ist am wahrscheinlichsten? Ist die Verteilung links- oder rechtslastig?",
                        "Wie sieht das Histogramm für p = 0,75 aus?"]) + "</div>"
               + f'<figure class="fest">{histogramm(8, 0.25, ks, breite=74, hoehe=30)}</figure></div>',
               lsg(teile([f"k = 2 mit P(X = 2) {w('B', n=8, p=0.25, k=2)}; linkslastig (p < 0,5).",
                          f"Gespiegelt an k = 4: {Bn(8, 0.75, 6)} = {Bn(8, 0.25, 2)} — die höchste Säule steht bei 6."])),
               [diagnose(S, "sec-binomialverteilung", "links- und rechtslastig verwechselt (benannt wird die Seite der hohen Säulen)")],
               feld_min=9, seite=2))
    n7, p7 = 20, 0.3
    a.append(A(7, "Höchstens, mindestens, zwischen", "sec-kumuliert",
               f"<p>X ist binomialverteilt mit n = {n7} und p = {de(p7)}. Berechne mit der kumulierten Verteilung F:</p>"
               + teile(["P(X ≤ 5)", "P(X < 5)", "P(X ≥ 8)", "P(4 ≤ X ≤ 8)"], spalten=4),
               lsg(teile([f"{Fn(n7, p7, 5)} {w('F', n=n7, p=p7, k=5)}", f"{Fn(n7, p7, 4)} {w('F', n=n7, p=p7, k=4)}",
                          f"1 − {Fn(n7, p7, 7)} {w('F_ge', n=n7, p=p7, k=8)}",
                          f"{Fn(n7, p7, 8)} − {Fn(n7, p7, 3)} {w('F_zw', n=n7, p=p7, a=4, b=8)}"], spalten=2)),
               [diagnose(S, "sec-kumuliert", "beim Gegenereignis die Grenze nicht verschoben (1 − F(20; 0,3; 8))", "Achtung — die Grenze")],
               feld_min=9, seite=2))
    a.append(A(8, "Erwartungswert und Standardabweichung der Binomialverteilung", "sec-kenngroessen",
               teile(["Berechne μ und σ für n = 50 und p = 0,2.", "Für welches p ist σ bei n = 50 am größten? Wie groß ist es dann?"]),
               lsg(teile([f"μ = 50 · 0,2 {w('mu', n=50, p=0.2)}, σ = √(50 · 0,2 · 0,8) {w('sigma_bin', n=50, p=0.2)}",
                          f"Für p = 0,5, denn p · (1 − p) ist dort am größten: σ = √12,5 {w('sigma_bin', n=50, p=0.5)}"])),
               [diagnose(S, "sec-kenngroessen", "σ ohne Wurzel (n · p · (1 − p) ist die Varianz)")],
               feld_min=9, seite=2))
    pp, al = 0.15, 0.9
    nn = wert("n_mind", p=pp, alpha=al)
    a.append(A(9, "Gesucht ist n", "sec-parameter",
               f"<p>Ein Glücksrad zeigt mit der Wahrscheinlichkeit {de(pp)} einen Gewinn. Wie oft muss man mindestens drehen, um mit "
               f"mindestens {de(100 * al)} % Wahrscheinlichkeit mindestens einen Gewinn zu haben?</p>",
               lsg(f"<p>1 − 0,85<sup>n</sup> ≥ 0,9 ⟺ 0,85<sup>n</sup> ≤ 0,1 ⟺ n ≥ ln 0,1 : ln 0,85 ≈ 14,17, also n {w('n_mind', p=pp, alpha=al)}. "
                   f"Probe: n = {nn - 1}: {w('mind1', p=pp, n=nn - 1, zwischen=['n'])}; n = {nn}: {w('mind1', p=pp, n=nn, zwischen=['n'])}.</p>"),
               [diagnose(S, "sec-parameter", "beim Teilen durch ln 0,85 &lt; 0 das Ungleichheitszeichen nicht umgedreht oder abgerundet")],
               feld_min=9, seite=2))
    N_, K_, n_ = 50, 5, 4
    a.append(A(10, "Ziehen ohne Zurücklegen: die hypergeometrische Verteilung", "sec-hypergeometrisch",
               f"<p>Aus einer Lieferung von {N_} Teilen, von denen {K_} defekt sind, werden {n_} ohne Zurücklegen geprüft.</p>"
               + teile(["Berechne P(kein Teil defekt) und P(genau ein Teil defekt).",
                        "Vergleiche mit der Binomialverteilung. Ist die Faustregel n ≤ 0,05 · N erfüllt?"]),
               lsg(teile([f"P(X = 0) = (45 über 4) : (50 über 4) {w('hyper', N=N_, K=K_, n=n_, k=0, zwischen=['k'])}; "
                          f"P(X = 1) = 5 · (45 über 3) : (50 über 4) {w('hyper', N=N_, K=K_, n=n_, k=1, zwischen=['k'])}",
                          f"Mit Zurücklegen wäre P(X = 0) = 0,9⁴ {w('B', n=n_, p=0.1, k=0, zwischen=['p', 'k'])}. 0,05 · 50 = 2,5 &lt; 4: "
                          "Die Faustregel ist nicht erfüllt, die Näherung zu grob."])),
               [diagnose(S, "sec-hypergeometrisch", "mit Zurücklegen gerechnet, obwohl die Stichprobe groß gegen die Lieferung ist",
                         "Achtung — nicht einfach")],
               feld_min=9, seite=2))
    a.append(A(11, "Finde den Fehler", ["sec-erwartungswert", "sec-bernoulli", "sec-formel", "sec-kumuliert"],
               teile([f"Thomas (Aufgabe 7): „P(X ≥ 8) = 1 − {Fn(n7, p7, 8)} {fw('F_gegen', ('F_ge', dict(n=n7, p=p7, k=8)), n=n7, p=p7, k=8)}.“",
                      f"Simone (Aufgabe 5): „{Bn(10, 0.8, 8)} = {Bn(10, 0.2, 8)} {fw('B', ('B', dict(n=10, p=0.2, k=2)), n=10, p=0.2, k=8)}.“",
                      "Michael (Aufgabe 2): „E(X) = −0,1 €. Also verliere ich in jedem Spiel 10 Cent.“",
                      f"Caroline (Aufgabe 3b): „P(genau 2 rot) = {Bn(3, 0.5, 2)} "
                      f"{fw('B', ('produkt', dict(faktoren=[3, '5/10', '4/9', '5/8'])), n=3, p=0.5, k=2)}.“"], spalten=1),
               lsg(teile([f"„Mindestens 8“ ist das Gegenereignis zu „höchstens 7“: 1 − {Fn(n7, p7, 7)} {w('F_ge', n=n7, p=p7, k=8)}.",
                          f"Auch k muss getauscht werden: {Bn(10, 0.2, 2)} {w('B', n=10, p=0.2, k=2)}.",
                          "E(X) ist ein Durchschnitt auf lange Sicht; im einzelnen Spiel verliert man 1 €, 0 € oder gewinnt 2 €.",
                          f"Ohne Zurücklegen keine Bernoulli-Kette; drei Pfade: {wb('produkt', zeige=True, faktoren=[3, '5/10', '4/9', '5/8'], zwischen=['faktoren'])}"])),
               [diagnose(S, "sec-kumuliert", "Grenze beim Gegenereignis", "Achtung — die Grenze"),
                diagnose(S, "sec-formel", "Tabelle für p > 0,5", "Achtung — p"),
                diagnose(S, "sec-erwartungswert", "E(X) als sicheres Ergebnis", "Achtung — der Erwartungswert"),
                diagnose(S, "sec-bernoulli", "ohne Zurücklegen als Bernoulli-Kette", "Achtung — Ziehen ohne")],
               feld_min=9, seite=2))
    return S, a


# ---------- Thema 6: Normalverteilung ----------

def blatt6():
    S = Seite(6)
    a = []
    a.append(A(1, "Große Bernoulli-Ketten: Das Histogramm wandert", "sec-wachsen",
               teile(["Berechne μ und σ für p = 0,2 und n = 100 sowie n = 400.",
                      "Wie ändern sich Lage, Breite und Höhe des Histogramms, wenn n vervierfacht wird?"]),
               lsg(teile([f"n = 100: μ {w('mu', n=100, p=0.2)}, σ {w('sigma_bin', n=100, p=0.2)}; n = 400: μ {w('mu', n=400, p=0.2)}, "
                          f"σ {w('sigma_bin', n=400, p=0.2)}",
                          "Lage: μ wird viermal so groß. Breite: σ wächst nur mit √n, also doppelt so breit. Höhe: etwa halb so hoch, denn "
                          "die Säulen ergeben zusammen immer 1."])),
               [diagnose(S, "sec-wachsen", "σ wie μ mit n vervierfacht statt mit √n verdoppelt")],
               feld_min=9))
    n2, p2, k2 = 100, 0.2, 26
    a.append(A(2, "Standardisieren in drei Schritten", "sec-standardisieren",
               f"<p>X ist binomialverteilt mit n = {n2} und p = {de(p2)}; P(X = {k2}) {w('B', n=n2, p=p2, k=k2)}.</p>"
               + teile([f"Wohin kommt die Säule über k = {k2} beim Standardisieren (z-Wert)? Wie breit ist sie danach?",
                        "Wie hoch ist sie nach Schritt 3? Warum ist dieser Schritt nötig?"]),
               lsg(teile([f"z = ({k2} − 20) : 4 {w('zwert', x=k2, mu=20, s=4, zwischen=['mu', 's'])}; Breite 1 : σ {w('quotient', a=1, b=4, zwischen=['b'])}",
                          f"Höhe σ · P(X = {k2}) {w('hoehe_std', n=n2, p=p2, k=k2)}. Erst mit dem Strecken um σ hat jede Säule wieder den "
                          "Flächeninhalt ihrer Wahrscheinlichkeit."])),
               [diagnose(S, "sec-standardisieren", "nur gestaucht, nicht gestreckt — die Säulen hätten zusammen nur noch die Fläche 1/σ",
                         "Achtung — warum")],
               feld_min=9))
    a.append(A(3, "Die Gaußsche Glockenfunktion", "sec-glockenkurve",
               teile(["Berechne φ(0) und φ(1,5). Vergleiche φ(1,5) mit der Säulenhöhe aus Aufgabe 2.",
                      "Warum ist φ(−1,5) = φ(1,5)?"]),
               lsg(teile([f"φ(0) {w('phi', z=0)}, φ(1,5) {w('phi', z=1.5)} — fast so hoch wie die standardisierte Säule "
                          f"({w('hoehe_std', zeichen=False, n=n2, p=p2, k=k2)}).",
                          "Im Exponenten steht z², und (−1,5)² = 1,5²: Die Glocke ist symmetrisch zur senkrechten Achse."])),
               [diagnose(S, "sec-glockenkurve", "den Faktor 1 : √(2π) oder das Minus im Exponenten vergessen")],
               feld_min=9))
    a.append(A(4, "Wann passt die Glocke? Die Laplace-Bedingung", "sec-laplace",
               teile(["Ist die Laplace-Bedingung erfüllt für n = 100, p = 0,5; n = 100, p = 0,05; n = 200, p = 0,05?",
                      "Für p = 0,1: Ab welchem n passt die Glocke links in den Bereich ab 0? Ab welchem n ist σ > 3?"]),
               lsg(teile([f"σ {w('sigma_bin', n=100, p=0.5)} ✓; σ {w('sigma_bin', n=100, p=0.05)} ✗; σ {w('sigma_bin', n=200, p=0.05)} ✓",
                          f"n ≥ 9 · (1 − p) : p {w('n_platz', p=0.1)}; σ > 3 heißt n · 0,09 > 9, also n {w('n_laplace', p=0.1)} "
                          "(bei n = 100 ist σ genau 3)."])),
               [diagnose(S, "sec-laplace", "nur auf n geschaut statt auf σ", "Achtung — nicht n")],
               feld_min=9))
    n5, p5 = 100, 0.5
    tabelle_gleich_rechner(round(phi_(1), 4) / 5, wert("lokal", n=n5, p=p5, k=55), "lokale Näherung")
    tabelle_gleich_rechner(tab(1.5), wert("global_le", n=n5, p=p5, k=57), "P(X ≤ 57)")
    tabelle_gleich_rechner(1 - tab(-1.1), wert("global_ge", n=n5, p=p5, k=45), "P(X ≥ 45)")
    a.append(A(5, "Die Näherungsformeln von de Moivre und Laplace", "sec-global",
               f"<p>X ist binomialverteilt mit n = {n5} und p = {de(p5)} (μ = 50, σ = 5). Berechne näherungsweise und vergleiche mit dem "
               "genauen Wert:</p>" + teile(["P(X = 55)", "P(X ≤ 57)", "P(X ≥ 45)"], spalten=3),
               lsg(teile([f"φ(1) : 5 {w('lokal', n=n5, p=p5, k=55)} (mit der Binomialverteilung {w('B', n=n5, p=p5, k=55)})",
                          f"Φ((57,5 − 50) : 5) = Φ(1,5) {w('global_le', n=n5, p=p5, k=57)} (mit der Binomialverteilung {w('F', n=n5, p=p5, k=57)})",
                          f"1 − Φ((44,5 − 50) : 5) = 1 − Φ(−1,1) {w('global_ge', n=n5, p=p5, k=45)} (mit der Binomialverteilung "
                          f"{w('F_ge', n=n5, p=p5, k=45)})"],
                         spalten=1)),
               [diagnose(S, "sec-global", "bei „mindestens“ die Korrektur nach rechts statt nach links gelegt", "Achtung — „mindestens“")],
               feld_min=9))
    n6, p6, a6, b6 = 400, 0.5, 192, 212
    za, zb = (a6 - 0.5 - 200) / 10, (b6 + 0.5 - 200) / 10
    tabelle_gleich_rechner(tab(zb) - tab(za), wert("global_zw", n=n6, p=p6, a=a6, b=b6), "Anwendung")
    a.append(A(6, "Eine Anwendung Schritt für Schritt", "sec-anwendung",
               f"<p>Eine Münze wird {n6}-mal geworfen (p = {de(p6)} für Wappen). Wie wahrscheinlich ist es, dass zwischen {a6} und {b6} "
               "Wappen fallen?</p>"
               + teile(["Modell und Kennzahlen; Laplace-Bedingung prüfen.", "Ränder mit Stetigkeitskorrektur, standardisieren.",
                        f"Wahrscheinlichkeit als Fläche unter der Glocke. Die Säulen addiert ergeben {w('Pb', zeichen=False, n=n6, p=p6, a=a6, b=b6)} — vergleiche."]),
               lsg(teile([f"X binomialverteilt, n = {n6}, p = {de(p6)}: μ {w('mu', n=n6, p=p6)}, σ {w('sigma_bin', n=n6, p=p6)} > 3 ✓",
                          f"Ränder {de(a6 - 0.5)} und {de(b6 + 0.5)}; z<sub>a</sub> {w('zwert', x=a6 - 0.5, mu=200, s=10, zwischen=['x', 'mu', 's'])}, "
                          f"z<sub>b</sub> {w('zwert', x=b6 + 0.5, mu=200, s=10, zwischen=['x', 'mu', 's'])}",
                          f"Φ(1,25) − Φ(−0,85) {w('global_zw', n=n6, p=p6, a=a6, b=b6)}; genau {w('Pb', n=n6, p=p6, a=a6, b=b6)} — gleich auf vier Stellen."])),
               [diagnose(S, "sec-anwendung", "eine Randsäule nur halb oder gar nicht mitgenommen", "Achtung — beide")],
               feld_min=9, seite=2))
    mu7, s7 = 175, 8
    tabelle_gleich_rechner(tab(1) - tab(-0.5), wert("normal_zw", mu=mu7, s=s7, a=171, b=183), "Normalverteilung")
    a.append(A(7, "Die Normalverteilung", "sec-normalverteilung",
               f"<p>Die Körpergröße X (in cm) ist normalverteilt mit μ = {mu7} und σ = {s7}.</p>"
               + teile(["Berechne P(X ≤ 187) und P(171 ≤ X ≤ 183).",
                        "In welchem Bereich um μ liegen etwa 95,4 % der Werte? Wie groß ist P(X = 180)?"]),
               lsg(teile([f"P(X ≤ 187) = Φ(1,5) {w('normal_le', mu=mu7, s=s7, c=187)}; P(171 ≤ X ≤ 183) = Φ(1) − Φ(−0,5) "
                          f"{w('normal_zw', mu=mu7, s=s7, a=171, b=183)} — ohne ± 0,5",
                          f"μ ± 2σ: von {w('grenze', mu=mu7, s=s7, z=-2, zwischen=['z'])} cm bis {w('grenze', mu=mu7, s=s7, z=2, zwischen=['z'])} cm. P(X = 180) = 0 — "
                          "ein einzelner Wert hat keine Fläche."])),
               [diagnose(S, "sec-normalverteilung", "eine Stetigkeitskorrektur angebracht, obwohl X keine Säulen hat", "Achtung — bei der")],
               feld_min=9, seite=2))
    a.append(A(8, "Rückwärts: Gesucht ist eine Grenze", "sec-umkehr",
               "<p>Die Füllmenge einer Packung ist normalverteilt mit μ = 500 g und σ = 4 g.</p>"
               + teile(["Unter welcher Grenze c liegen nur 5 % der Packungen?",
                        "Auf welches μ muss die Maschine eingestellt werden, damit nur 2,5 % weniger als 490 g enthalten?"]),
               lsg(teile([f"Φ(z) = 0,05 ⟹ z = −1,64; c = 500 − 1,64 · 4 {w('grenze', mu=500, s=4, z=-1.64, zwischen=['z'])} g",
                          f"Φ(z) = 0,025 ⟹ z = −1,96; μ = 490 + 1,96 · 4 {w('mu_aus', c=490, z=-1.96, s=4, zwischen=['z'])} g"])),
               [diagnose(S, "sec-umkehr", "z positiv genommen, obwohl γ unter 0,5 liegt", "Achtung — z")],
               feld_min=9, seite=2))
    L = 4
    a.append(A(9, "Stetige Zufallsgrößen", "sec-stetig",
               f"<p>Eine Zufallsgröße X hat die Dichte f(x) = c · x für 0 ≤ x ≤ {L} und f(x) = 0 sonst.</p>"
               + teile(["Bestimme c.", "Berechne P(1 ≤ X ≤ 3) und die Verteilungsfunktion F(x) für 0 ≤ x ≤ 4.",
                        f"Berechne E(X). Ist f({L}) = 0,5 die Wahrscheinlichkeit für X = {L}?"]),
               lsg(teile([f"∫ c · x dx von 0 bis 4 = 8c = 1, also c {wb('dichte_c', L=L)}",
                          f"P(1 ≤ X ≤ 3) = (9 − 1) : 16 {wb('stetig_P', L=L, a=1, b=3)}; F(x) = x² : 16",
                          f"E(X) = ∫ x · x : 8 dx = 64 : 24 {wb('stetig_E', L=L)} {w('stetig_E', L=L)}. Nein: P(X = 4) = 0; f(4) ist eine "
                          "Dichte, keine Wahrscheinlichkeit."])),
               [diagnose(S, "sec-stetig", "den Wert der Dichte als Wahrscheinlichkeit gelesen", "Achtung — der Wert")],
               feld_min=9, seite=2))
    a.append(A(10, "Finde den Fehler", ["sec-laplace", "sec-global", "sec-umkehr"],
               teile([f"Thomas (Aufgabe 5): „P(X = 55) ≈ φ(1) {fw('phi', ('lokal', dict(n=n5, p=p5, k=55)), z=1)}.“",
                      f"Petra (Aufgabe 5): „P(X ≥ 45) ≈ 1 − Φ((45 − 50) : 5) = 1 − Φ(−1) {fw('Phi_gegen', ('global_ge', dict(n=n5, p=p5, k=45)), z=-1)}.“",
                      "Johannes: „n = 200 ist groß, also passt die Glocke auch bei p = 0,02.“",
                      f"Caroline (Aufgabe 8a): „c = 500 + 1,64 · 4 {fw('grenze', ('grenze', dict(mu=500, s=4, z=-1.64)), mu=500, s=4, z=1.64)} g.“"],
                     spalten=1),
               lsg(teile([f"Der Faktor 1 : σ fehlt: φ(1) : 5 {w('lokal', n=n5, p=p5, k=55)}.",
                          f"Die Säule über 45 gehört dazu, die Fläche beginnt bei 44,5: {w('global_ge', n=n5, p=p5, k=45)}.",
                          f"Nicht n entscheidet, sondern σ {w('sigma_bin', n=200, p=0.02)} &lt; 3 — links fehlt Platz.",
                          f"„Nur 5 % darunter“ liegt links von μ: z = −1,64, c {w('grenze', mu=500, s=4, z=-1.64, zwischen=['z'])} g."])),
               [diagnose(S, "sec-global", "Faktor 1/σ vergessen", "Achtung — den Faktor"),
                diagnose(S, "sec-global", "Korrektur bei „mindestens“", "Achtung — „mindestens“"),
                diagnose(S, "sec-laplace", "n statt σ", "Achtung — nicht n"),
                diagnose(S, "sec-umkehr", "Vorzeichen von z", "Achtung — z")],
               feld_min=9, seite=2))
    return S, a


# ---------- Thema 7: Schätzen von Wahrscheinlichkeiten ----------

def blatt7():
    S = Seite(7)
    a = []
    n1, p1, c = 400, 0.1, 1.96
    a.append(A(1, "σ-Umgebungen und Prognoseintervall", "sec-umgebung",
               f"<p>Ein Glücksrad zeigt mit p = {de(p1)} einen Gewinn; es wird {n1}-mal gedreht, X ist die Anzahl der Gewinne.</p>"
               + teile(["Bestimme das 95-%-Prognoseintervall (c = 1,96) für X.",
                        "Jemand hat 55 Gewinne. Was folgt daraus?"]),
               lsg(teile([f"μ {w('mu', n=n1, p=p1)}, σ {w('sigma_bin', n=n1, p=p1)}; μ ± 1,96σ: {w('umg_lo', zeichen=False, n=n1, p=p1, c=c)} bis "
                          f"{w('umg_hi', zeichen=False, n=n1, p=p1, c=c)}, nach innen gerundet {{{w('innen_lo', zeichen=False, n=n1, p=p1, c=c)}, …, "
                          f"{w('innen_hi', zeichen=False, n=n1, p=p1, c=c)}}}",
                          "55 liegt außerhalb: So ein Ergebnis ist bei p = 0,1 ungewöhnlich — es spricht gegen p = 0,1, beweist aber nichts."])),
               [diagnose(S, "sec-umgebung", "die Grenzen nach außen gerundet (28 und 52)", "Achtung — die Grenzen")],
               feld_min=12))
    a.append(A(2, "Die relative Häufigkeit: Streuung σ : n und das 1/√n-Gesetz", "sec-relativ",
               teile([f"Berechne für p = {de(p1)} und n = {n1} die Standardabweichung der relativen Häufigkeit und ihr 95-%-Prognoseintervall "
                      "(c = 1,96).",
                      "Wie ändert sich die Streuung bei n = 1600?",
                      "Wie groß muss n sein, damit σ<sub>H</sub> höchstens 0,005 ist?"]),
               lsg(teile([f"σ<sub>H</sub> = σ : n {w('sigma_h', n=n1, p=p1)}; {de(p1)} ± 1,96 · 0,015: {w('ph_lo', zeichen=False, n=n1, p=p1, c=c)} bis "
                          f"{w('ph_hi', zeichen=False, n=n1, p=p1, c=c)}",
                          f"σ<sub>H</sub> {w('sigma_h', n=1600, p=p1)} — viermal so viele Versuche, halb so große Streuung.",
                          f"√(0,09 : n) ≤ 0,005 ⟺ n ≥ 0,09 : 0,005² {w('n_sigma_h', p=p1, s=0.005)}"])),
               [diagnose(S, "sec-relativ", "Streuung der Anzahl (wächst mit n) und des Anteils (sinkt mit n) verwechselt", "Achtung — Anzahl")],
               feld_min=12))
    h3, n3 = 0.35, 800
    a.append(A(3, "Vom Ergebnis zurück auf p: das Konfidenzintervall", "sec-konfidenz",
               f"<p>Bei einer Umfrage unter {n3} Personen sagen {de(h3 * n3, 0)} „ja“.</p>"
               + teile(["Berechne das 95-%-Konfidenzintervall (c = 1,96) mit der Näherung.",
                        "Wie würde sich die Breite ändern, wenn man viermal so viele Personen befragt?"]),
               lsg(teile([f"h = {de(h3)}; 1,96 · √(0,35 · 0,65 : 800) {w('ki_halb', h=h3, n=n3, c=c, zwischen=['h'])}; Intervall "
                          f"{w('ki_lo', zeichen=False, h=h3, n=n3, c=c, zwischen=['h'])} bis {w('ki_hi', zeichen=False, h=h3, n=n3, c=c, zwischen=['h'])}",
                          "Halb so breit (n steht unter der Wurzel im Nenner)."])),
               [diagnose(S, "sec-konfidenz", "unter der Wurzel mit n multipliziert statt geteilt", "Achtung — unter")],
               feld_min=12))
    a.append(A(4, "Was „95 %“ bedeutet", "sec-deutung",
               "<p>Kreuze an, was über das Intervall aus Aufgabe 3 stimmt.</p>"
               + teile(['<span class="ankreuz"></span> p liegt mit 95 % Wahrscheinlichkeit in diesem Intervall.',
                        '<span class="ankreuz"></span> Das Verfahren liefert bei etwa 95 % aller Stichproben ein Intervall, das p enthält.',
                        '<span class="ankreuz"></span> Von 40 solchen Umfragen erwartet man etwa 38 Intervalle, die p enthalten.',
                        '<span class="ankreuz"></span> 95 % der Befragten liegen im Intervall.']),
               lsg(teile(["falsch — p ist fest, das berechnete Intervall enthält es oder nicht.",
                          "richtig — zufällig ist das Intervall, nicht p.",
                          f"richtig: 40 · 0,95 {w('produkt', faktoren=[40, 0.95])}.",
                          "falsch — das Intervall ist eine Aussage über p, nicht über Personen."])),
               [diagnose(S, "sec-deutung", "die 95 % dem festen p statt dem Verfahren zugeschrieben", "Achtung — p")],
               feld_min=10, seite=2))
    h5, n5 = 0.1, 50
    a.append(A(5, "Das Konfidenzintervall rechnerisch", "sec-rechnerisch",
               f"<p>In {n5} Versuchen gab es {de(h5 * n5, 0)} Treffer (c = 1,96).</p>"
               + teile(["Stelle die quadratische Ungleichung für p auf und bestimme die genauen Grenzen.",
                        "Vergleiche mit der Näherung h ± c · √(h · (1 − h) : n)."]),
               lsg(teile([f"(1 + c² : n) p² − (2h + c² : n) p + h² ≤ 0 mit 1 + c² : n {w('ki_a', n=n5, c=c, stellen=6)}, "
                          f"2h + c² : n {w('ki_b', h=h5, n=n5, c=c, stellen=6, zwischen=['h'])} (h = 0,1), h² = 0,01: p von {w('ki_genau_lo', zeichen=False, h=h5, n=n5, c=c, zwischen=['h'])} "
                          f"bis {w('ki_genau_hi', zeichen=False, h=h5, n=n5, c=c, zwischen=['h'])}",
                          f"Näherung {w('ki_lo', zeichen=False, h=h5, n=n5, c=c, zwischen=['h'])} bis {w('ki_hi', zeichen=False, h=h5, n=n5, c=c, zwischen=['h'])} — symmetrisch um h, "
                          "die genauen Grenzen nicht; bei so wenigen Treffern liegt die Näherung deutlich daneben."])),
               [diagnose(S, "sec-rechnerisch", "die Näherung für genau gehalten", "Achtung — das genaue")],
               feld_min=10, seite=2))
    d6 = 0.025
    a.append(A(6, "Wie groß muss die Stichprobe sein?", "sec-umfang",
               teile([f"Wie viele Personen muss man befragen, damit das 95-%-Konfidenzintervall (c = 1,96) höchstens ± {de(d6)} breit ist "
                      "(ohne Vorwissen)?",
                      "Wie viele genügen, wenn man aus früheren Umfragen h ≈ 0,3 erwartet?"]),
               lsg(teile([f"Ohne Vorwissen h = 0,5, denn h · (1 − h) ist höchstens 0,25: n ≥ 1,96² · 0,25 : 0,025² "
                          f"{w('umfang_roh', c=c, h=0.5, d=d6, zwischen=['h'])}, also n {w('umfang', c=c, h=0.5, d=d6, zwischen=['h'])}",
                          f"n ≥ 1,96² · 0,21 : 0,025² {w('umfang_roh', c=c, h=0.3, d=d6)}, also n {w('umfang', c=c, h=0.3, d=d6)}"])),
               [diagnose(S, "sec-umfang", "abgerundet", "Achtung — aufrunden")],
               feld_min=10, seite=2))
    a.append(A(7, "Finde den Fehler", ["sec-umgebung", "sec-relativ", "sec-konfidenz"],
               teile([f"Thomas (Aufgabe 1): „{w('umg_lo', zeichen=False, n=n1, p=p1, c=c)} bis {w('umg_hi', zeichen=False, n=n1, p=p1, c=c)}, gerundet "
                      f"{{{fw('aussen_lo', ('innen_lo', dict(n=n1, p=p1, c=c)), zeichen=False, stellen=0, n=n1, p=p1, c=c)}, …, "
                      f"{fw('aussen_hi', ('innen_hi', dict(n=n1, p=p1, c=c)), zeichen=False, stellen=0, n=n1, p=p1, c=c)}}}.“",
                      f"Petra (Aufgabe 3): „1,96 · √(0,35 · 0,65 · 800) {fw('ki_halb_falsch', ('ki_halb', dict(h=h3, n=n3, c=c)), h=h3, n=n3, c=c)}.“",
                      f"Michael: „Bei n = 1600 streut die Anzahl mehr (σ {w('sigma_bin', n=1600, p=p1)} statt 6), also schätzt man p schlechter.“"],
                     spalten=1),
               lsg(teile([f"Nach innen runden: {{{w('innen_lo', zeichen=False, n=n1, p=p1, c=c)}, …, {w('innen_hi', zeichen=False, n=n1, p=p1, c=c)}}} — "
                          "28 und 52 liegen außerhalb der Umgebung.",
                          f"Für den Anteil steht n im Nenner: {w('ki_halb', h=h3, n=n3, c=c)}; 26,44 wären Personen.",
                          f"Für den Anteil zählt σ : n {w('sigma_h', n=1600, p=p1)} — kleiner als bei n = 400."])),
               [diagnose(S, "sec-umgebung", "nach außen gerundet", "Achtung — die Grenzen"),
                diagnose(S, "sec-konfidenz", "mal n statt durch n", "Achtung — unter"),
                diagnose(S, "sec-relativ", "Anzahl und Anteil verwechselt", "Achtung — Anzahl")],
               feld_min=10, seite=2))
    return S, a


# ---------- Thema 8: Testen von Hypothesen ----------

def P0(p):
    return f"P<sub>{de(p)}</sub>"


def blatt8():
    S = Seite(8)
    a = []
    n1, p0, p1, k1 = 20, 0.2, 0.4, 5
    a.append(A(1, "Der Alternativtest", "sec-alternativtest",
               f"<p>Eine Lieferung stammt entweder von Hersteller A (Ausschussanteil p₀ = {de(p0)}, H₀) oder von B (p₁ = {de(p1)}, H₁). "
               f"{n1} Teile werden geprüft; bei höchstens {k1} defekten entscheidet man sich für A.</p>"
               + teile(["Berechne die Wahrscheinlichkeiten für den Fehler 1. Art (α) und 2. Art (β).",
                        "Beschreibe beide Fehler im Sachzusammenhang."]),
               lsg(teile([f"α = {P0(p0)}(X ≥ {k1 + 1}) = 1 − {Fn(n1, p0, k1)} {w('F_gegen', n=n1, p=p0, k=k1)}; "
                          f"β = {P0(p1)}(X ≤ {k1}) = {Fn(n1, p1, k1)} {w('F', n=n1, p=p1, k=k1)}",
                          "1. Art: Die Lieferung ist von A, man hält sie für B. 2. Art: Sie ist von B, man hält sie für A."])),
               [diagnose(S, "sec-alternativtest", "β mit p₀ statt mit p₁ gerechnet", "Achtung — jeder")],
               feld_min=11))
    a.append(A(2, "Fehler abwägen", "sec-fehler",
               teile([f"Wie ändern sich α und β beim Test aus Aufgabe 1, wenn man erst ab {k1 + 2} defekten Teilen auf B schließt?",
                      "Mit n = 50 und der Grenze „höchstens 14 → A“: Berechne α und β und vergleiche mit n = 20."]),
               lsg(teile([f"α = 1 − {Fn(n1, p0, k1 + 1)} {w('F_gegen', n=n1, p=p0, k=k1 + 1, zwischen=['k'])} (kleiner), "
                          f"β = {Fn(n1, p1, k1 + 1)} {w('F', n=n1, p=p1, k=k1 + 1, zwischen=['k'])} (größer) — bei festem n "
                          "wird der eine Fehler nur auf Kosten des anderen kleiner.",
                          f"α = 1 − {Fn(50, p0, 14)} {w('F_gegen', n=50, p=p0, k=14)}, β = {Fn(50, p1, 14)} {w('F', n=50, p=p1, k=14)} — "
                          "beide kleiner als bei n = 20 mit jeder Grenze."])),
               [diagnose(S, "sec-fehler", "geglaubt, eine geschickte Grenze mache beide Fehler klein", "Achtung — beide")],
               feld_min=11))
    n3, p3, al = 50, 0.3, 0.05
    g3 = wert("g_rechts", n=n3, p=p3, alpha=al)
    ks = list(range(5, 31))
    a.append(A(3, "Der Signifikanztest", "sec-signifikanztest",
               '<div class="neben"><div>'
               f"<p>Ein Medikament heilt bisher {de(100 * p3)} % der Fälle. Ein neues soll besser sein. Es wird an {n3} Personen erprobt: "
               f"H₀: p ≤ {de(p3)}, α = {de(100 * al)} %.</p>"
               + teile(["Bestimme den Ablehnungsbereich.", "19 Personen werden geheilt. Ist damit bewiesen, dass das neue Medikament nicht "
                        "besser ist?"]) + "</div>"
               + f'<figure class="fest">{histogramm(n3, p3, ks, breite=86, hoehe=30, beschriftung_alle=5)}</figure></div>',
               '<div class="neben"><div>' + lsg(teile([
                   f"Kleinstes g mit {P0(p3)}(X ≥ g) ≤ 0,05: g {w('g_rechts', n=n3, p=p3, alpha=al)}, denn {P0(p3)}(X ≥ {g3}) "
                   f"{w('F_ge', n=n3, p=p3, k=g3)}, aber {P0(p3)}(X ≥ {g3 - 1}) {w('F_ge', n=n3, p=p3, k=g3 - 1)}. Ā = {{{g3}, …, {n3}}}",
                   "Nein — 19 liegt nicht in Ā, H₀ wird nicht verworfen. Die Daten reichen nur nicht aus; bewiesen ist nichts."])) + "</div>"
               + f'<figure class="fest">{histogramm(n3, p3, ks, markiert=set(range(g3, 31)), breite=86, hoehe=30, beschriftung_alle=5)}</figure></div>',
               [diagnose(S, "sec-signifikanztest", "„nicht verworfen“ als Beweis für H₀ gelesen", "Achtung — „nicht")],
               feld_min=11))
    n4, p4 = 50, 0.5
    a.append(A(4, "Zweiseitig testen", "sec-zweiseitig",
               f"<p>Ist eine Münze fair? H₀: p = 0,5, n = {n4}, α = 5 %.</p>"
               + teile(["Bestimme den Ablehnungsbereich.", "Bei 34 Wappen: Wie entscheidest du?"]),
               lsg(teile([f"Jede Seite bekommt 2,5 %: g<sub>l</sub> {w('g_links', n=n4, p=p4, alpha=0.025, zwischen=['alpha'])} "
                          f"({Fn(n4, p4, 17)} {w('F', n=n4, p=p4, k=17)}, {Fn(n4, p4, 18)} {w('F', n=n4, p=p4, k=18, zwischen=['k'])}), "
                          f"g<sub>r</sub> {w('g_rechts', n=n4, p=p4, alpha=0.025, zwischen=['alpha'])}; "
                          "Ā = {0, …, 17} ∪ {33, …, 50}",
                          "34 liegt in Ā: H₀ wird auf dem Niveau 5 % verworfen."])),
               [diagnose(S, "sec-zweiseitig", "auf jeder Seite das ganze α genommen", "Achtung — α")],
               feld_min=10, seite=2))
    a.append(A(5, "Fehler 2. Art und Güte", "sec-guete",
               f"<p>Der Test aus Aufgabe 3 (Ā = {{{g3}, …, {n3}}}).</p>"
               + teile(["Berechne β und die Güte, wenn das neue Medikament in Wahrheit 40 % bzw. 50 % heilt. Deute."]),
               lsg(teile([f"p = 0,4: β = {Fn(n3, 0.4, g3 - 1)} {w('F', n=n3, p=0.4, k=g3 - 1)}, Güte {w('F_ge', n=n3, p=0.4, k=g3)}; "
                          f"p = 0,5: β {w('F', n=n3, p=0.5, k=g3 - 1)}, Güte {w('F_ge', n=n3, p=0.5, k=g3)}. Eine Verbesserung auf 40 % "
                          "erkennt der Test nicht einmal in der Hälfte der Fälle."])),
               [diagnose(S, "sec-guete", "β für klein gehalten, obwohl das wahre p dicht an p₀ liegt", "Achtung — klein")],
               feld_min=10, seite=2))
    n6, p6 = 400, 0.5
    g6 = wert("g_normal", n=n6, p=p6, z=1.64)
    a.append(A(6, "Große Stichproben: Ablehnungsbereich mit der Normalverteilung", "sec-normal",
               f"<p>H₀: p ≤ 0,5, n = {n6}, α = 5 % (einseitig, z = 1,64).</p>"
               + teile(["Bestimme den Ablehnungsbereich mit der Normalverteilung und prüfe ihn mit der Binomialverteilung."]),
               lsg(teile([f"μ {w('mu', n=n6, p=p6)}, σ {w('sigma_bin', n=n6, p=p6)}; g ≥ 200 + 1,64 · 10 + 0,5 = 216,9, also g "
                          f"{w('g_normal', n=n6, p=p6, z=1.64)}. Probe: P(X ≥ {g6}) {w('F_ge', n=n6, p=p6, k=g6)} ≤ 0,05, "
                          f"P(X ≥ {g6 - 1}) {w('F_ge', n=n6, p=p6, k=g6 - 1, zwischen=['k'])}."])),
               [diagnose(S, "sec-normal", "die Stetigkeitskorrektur + 0,5 vergessen", "Achtung — die Stetigkeitskorrektur")],
               feld_min=10, seite=2))
    a.append(A(7, "Finde den Fehler", ["sec-alternativtest", "sec-signifikanztest", "sec-zweiseitig"],
               teile([f"Simone (Aufgabe 1): „β = {P0(p0)}(X ≤ {k1}) {fw('F', ('F', dict(n=n1, p=p1, k=k1)), n=n1, p=p0, k=k1)}.“",
                      f"Johannes (Aufgabe 4): „g<sub>l</sub> ist das größte g mit {Fn(n4, p4, 'g')} ≤ 0,05, also g<sub>l</sub> "
                      f"{fw('g_links', ('g_links', dict(n=n4, p=p4, alpha=0.025)), stellen=0, n=n4, p=p4, alpha=0.05)}.“",
                      "Caroline (Aufgabe 3): „19 Geheilte liegen nicht im Ablehnungsbereich. Also ist bewiesen, dass p ≤ 0,3 ist.“"],
                     spalten=1),
               lsg(teile([f"β gehört zur Wirklichkeit H₁, also mit p₁ = {de(p1)}: {w('F', n=n1, p=p1, k=k1)}.",
                          f"Zweiseitig bekommt jede Seite α : 2 = 2,5 %: g<sub>l</sub> {w('g_links', n=n4, p=p4, alpha=0.025, zwischen=['alpha'])}.",
                          "Nicht verwerfen heißt nicht bestätigen: 19 Geheilte passen auch zu p = 0,35."])),
               [diagnose(S, "sec-alternativtest", "β mit p₀", "Achtung — jeder"),
                diagnose(S, "sec-zweiseitig", "α nicht halbiert", "Achtung — α"),
                diagnose(S, "sec-signifikanztest", "„nicht verworfen“ als „bewiesen“", "Achtung — „nicht")],
               feld_min=10, seite=2))
    return S, a


# ---------- Ausgabe ----------

BLAETTER = {1: blatt1, 2: blatt2, 3: blatt3, 4: blatt4, 5: blatt5, 6: blatt6, 7: blatt7, 8: blatt8}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in BLAETTER.items():
        seite, aufgaben = bau()
        bl = setze(k, seite, aufgaben)
        for loesung in (False, True):
            name = f"arbeitsblatt-st{k}{'-loesung' if loesung else ''}.html"
            titel = f"Thema {k}: {seite.titel} — {'Lösungen' if loesung else 'Arbeitsblatt'}"
            (aus / name).write_text(dokument(titel, bl[loesung], loesung), encoding="utf-8")
            liste.append(f"{name}|{ZIEL}/{ORDNER[k]}/arbeitsblatt{'-loesung' if loesung else ''}.pdf")
    (aus / "st-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben nach {aus}")


if __name__ == "__main__":
    main()
