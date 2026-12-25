#!/usr/bin/env python3
"""Arbeitsblätter zur Lernkontrolle für die acht Lernpfade der Analysis (MSS 11, Kapitel 01).

Bauplan wie bei der Wahrscheinlichkeitsrechnung (st): Arbeitsblatt über zwei Seiten DIN A4 hoch (die Differentialrechnung
und die Ableitung weiterer Funktionen über drei, sie haben 17 und 15 Abschnitte), ein Lösungsblatt mit Auswertung
„typischer Fehler → Abschnitt, Achtung-Kasten“. Die Aufgaben folgen den Abschnitten der Seite; weil die Seiten der
Analysis bis zu 17 Abschnitte haben, darf eine Aufgabe zwei oder drei benachbarte Abschnitte zusammenfassen — jeder
Abschnitt gehört zu genau einer Aufgabe. In den Themen 2.2, 3.2 und 4.2 stehen Leistungskursabschnitte zwischen den
Grundkursabschnitten; ihre Aufgaben stehen deshalb an derselben Stelle, violett und mit der Marke „LK“. „Finde den
Fehler“ steht am Schluss und fragt nur Grundkurs-Stoff ab. Jeder Achtung-Kasten der Seite kommt in einer Auswertung vor.

Nichts wird von Hand ausgerechnet. Funktionen stehen als Term in Python-Schreibweise neben ihrer Anzeige (fn()), jede
Zahl einer Lösung entsteht über w() aus einer benannten Rechenart und diesem Term: Ableitungen mit der angegebenen
Ableitung, Integrale mit der angegebenen Stammfunktion — beide prüft das Skript gegen einen Differenzenquotienten bzw.
die Simpsonregel, bevor es sie benutzt. tests/mss11/test-arbeitsblaetter.js rechnet jede Art auf eigenem Weg nach
(numerisch, ohne die angegebene Ableitung oder Stammfunktion), liest jeden angezeigten Term mit dem eigenen Termleser
und verlangt, dass er zum Term der Rechnung passt. Gleichungen auf dem Blatt (gl) müssen stimmen, Fehlerbeispiele
(falsch) dürfen nicht stimmen — beides prüft die Prüfung ebenfalls nach. Graphen werden aus denselben Termen gezeichnet.

    python3 an-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-an<k>[-loesung].html und an-blaetter.txt
    node blatt.js an                               misst jede Seite und schreibt die sechzehn PDFs
"""
import html
import json
import math
import pathlib
import re
import sys

HIER = pathlib.Path(__file__).resolve().parent
WURZEL = HIER.parent.parent
EINHEIT = WURZEL / "mathematik/mss11/01-analysis"
ZIEL = "mathematik/mss11/01-analysis"
ORDNER = {"1.1": "01-folgen-und-reihen", "2.1": "03-differentialrechnung", "1.2": "02-grenzwerte-und-stetigkeit",
          "2.2": "03b-weitere-funktionen-ableiten", "3.1": "04-funktionsuntersuchung", "3.2": "04b-weitere-funktionen-untersuchen",
          "4.1": "05-integralrechnung", "4.2": "05b-weitere-funktionen-integrieren"}


# ---------- Zahlen ----------

def de(x, stellen=4):
    """Deutsche Schreibweise wie auf den Seiten: Dezimalkomma, echtes Minus, ohne überflüssige Nullen, Tausenderpunkt
    erst ab fünf Stellen. Gerundet wird vor der Ausgabe, damit kein „−0“ entsteht."""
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


# ---------- Terme ----------
# Ein Term ist ein Python-Ausdruck in x (bei Folgen: n) mit exp, sin, cos, log, sqrt, pi, e. Dieselbe Schreibweise
# versteht JavaScript (** ist dort auch die Potenz) — die Prüfung wertet ihn mit Math aus.

NAMEN = {"exp": math.exp, "sin": math.sin, "cos": math.cos, "log": math.log, "sqrt": math.sqrt, "pi": math.pi, "e": math.e,
         "abs": abs}


def ev(term, x, a=1.0):
    """Wert des Terms an der Stelle x; a ist der Parameter einer Schar."""
    return eval(term, {"__builtins__": {}}, dict(NAMEN, x=x, n=x, a=a))


def num_abl(term, x, h=1e-5, a=1.0):
    return (ev(term, x - 2 * h, a) - 8 * ev(term, x - h, a) + 8 * ev(term, x + h, a) - ev(term, x + 2 * h, a)) / (12 * h)


# Scharen (Term mit a) werden für mehrere Parameterwerte geprüft — eine Gleichung, die nur für a = 1 stimmt, fiele sonst durch.
A_WERTE = [0.8, 1.9]


def simpson(term, a, b, schritte=4000):
    h = (b - a) / schritte
    s = ev(term, a) + ev(term, b)
    for i in range(1, schritte):
        s += (4 if i % 2 else 2) * ev(term, a + i * h)
    return s * h / 3


def gleich(u, v, tol=1e-6):
    return abs(u - v) <= tol * max(1.0, abs(u), abs(v))


STELLEN = [0.37, 0.81, 1.23, 1.94, 2.71]


def pruefe_abl(term, abl, stellen=STELLEN):
    for x in stellen:
        assert gleich(num_abl(term, x), ev(abl, x), 1e-5), f"({term})′ ist nicht {abl} (bei x = {x})"


def pruefe_stamm(term, stamm, stellen=STELLEN):
    for x in stellen:
        assert gleich(num_abl(stamm, x), ev(term, x), 1e-5), f"{stamm} ist keine Stammfunktion von {term} (bei x = {x})"


def bisektion(g, lo, hi):
    ga, gb = g(lo), g(hi)
    assert ga * gb <= 0, f"keine Nullstelle zwischen {lo} und {hi}"
    if ga == 0:
        return lo
    if gb == 0:
        return hi
    for _ in range(200):
        m = (lo + hi) / 2
        if g(m) * ga > 0:
            lo, ga = m, g(m)
        else:
            hi = m
    return (lo + hi) / 2


def nullstellen_in(term, a, b, raster=4000):
    """Alle Vorzeichenwechsel von term in [a; b] (für Flächen); Berührstellen wechseln nicht und stören nicht."""
    out = []
    xs = [a + (b - a) * i / raster for i in range(raster + 1)]
    for u, v in zip(xs, xs[1:]):
        fu, fv = ev(term, u), ev(term, v)
        if fu == 0 and u not in out and a < u < b:
            out.append(u)
        elif fu * fv < 0:
            out.append(bisektion(lambda t: ev(term, t), u, v))
    return out


def stueckweise(term, stamm, a, b):
    """∫ |term| von a bis b mit der Stammfunktion, geteilt an den Vorzeichenwechseln."""
    punkte = [a] + nullstellen_in(term, a, b) + [b]
    return sum(abs(ev(stamm, v) - ev(stamm, u)) for u, v in zip(punkte, punkte[1:]))


def _mit(term, abl=None, stamm=None):
    if abl:
        pruefe_abl(term, abl)
    if stamm:
        pruefe_stamm(term, stamm)


# ---------- Rechenarten ----------
# Jede Art rechnet aus benannten Angaben einen Wert. Die Prüfung hat für jede Art eine eigene Umsetzung.

def _grenz(term, x0, soll):
    if x0 in ("inf", "-inf"):
        s = 1 if x0 == "inf" else -1
        assert gleich(ev(term, s * 1e7), soll, 1e-4), f"lim {term} für x → {x0} ist nicht {soll}"
    else:
        assert gleich((ev(term, x0 - 1e-7) + ev(term, x0 + 1e-7)) / 2, soll, 1e-5), f"lim {term} für x → {x0} ist nicht {soll}"
    return soll


def _ab_n(term, g, eps):
    n = 1
    # „&lt; ε“ ist streng: Liegt ein Glied genau auf dem Rand (2/200 = 0,01), zählt es nicht. Ohne die Zugabe hielte
    # die Rundung 3,01 − 3 = 0,00999… für kleiner als 0,01.
    while abs(ev(term, n) - g) >= eps * (1 - 1e-9):
        n += 1
        assert n < 10 ** 7
    return n


def _rekursiv(start, schritt, n):
    a = start
    for _ in range(n - 1):
        a = ev(schritt, a)
    return a


def _summe(term, von, bis, formel):
    s = sum(ev(term, k) for k in range(von, bis + 1))
    assert formel is None or gleich(s, ev(formel, bis), 1e-9), f"Summenformel {formel} stimmt nicht"
    return s


def _reihe(a1, q):
    assert abs(q) < 1
    return a1 / (1 - q)


def _newton(term, abl, x0, schritte):
    pruefe_abl(term, abl, [x0])
    x = x0
    for _ in range(schritte):
        x = x - ev(term, x) / ev(abl, x)
    return x


ARTEN = {
    "wert": lambda term, x: ev(term, x),
    "abl": lambda term, abl, x: (_mit(term, abl), ev(abl, x))[1],
    "abl2": lambda term, abl, abl2, x: (_mit(term, abl), _mit(abl, abl2), ev(abl2, x))[2],
    "dq": lambda term, a, b: (ev(term, b) - ev(term, a)) / (b - a),
    "diff": lambda term, a, b: ev(term, b) - ev(term, a),
    "winkel": lambda term, abl, x: (_mit(term, abl), math.degrees(math.atan(ev(abl, x))))[1],
    "tangente_b": lambda term, abl, x: (_mit(term, abl), ev(term, x) - ev(abl, x) * x)[1],
    "normale_m": lambda term, abl, x: (_mit(term, abl), -1 / ev(abl, x))[1],
    "normale_b": lambda term, abl, x: (_mit(term, abl), ev(term, x) + x / ev(abl, x))[1],
    "nullstelle": lambda term, lo, hi: bisektion(lambda t: ev(term, t), lo, hi),
    "extremstelle": lambda term, abl, lo, hi: (_mit(term, abl), bisektion(lambda t: ev(abl, t), lo, hi))[1],
    "extremwert": lambda term, abl, lo, hi: (_mit(term, abl), ev(term, bisektion(lambda t: ev(abl, t), lo, hi)))[1],
    "wendestelle": lambda term, abl, abl2, lo, hi: (_mit(term, abl), _mit(abl, abl2), bisektion(lambda t: ev(abl2, t), lo, hi))[2],
    "wendewert": lambda term, abl, abl2, lo, hi: (_mit(term, abl), _mit(abl, abl2), ev(term, bisektion(lambda t: ev(abl2, t), lo, hi)))[2],
    "integral": lambda term, stamm, a, b: (_mit(term, stamm=stamm), ev(stamm, b) - ev(stamm, a))[1],
    "flaeche": lambda term, stamm, a, b: (_mit(term, stamm=stamm), stueckweise(term, stamm, a, b))[1],
    "mittelwert": lambda term, stamm, a, b: (_mit(term, stamm=stamm), (ev(stamm, b) - ev(stamm, a)) / (b - a))[1],
    "grenzwert": lambda term, x0, soll: _grenz(term, x0, soll),
    "glied": lambda term, n: ev(term, n),
    "rekursiv": lambda start, schritt, n: _rekursiv(start, schritt, n),
    "summe": lambda term, von, bis, formel=None: _summe(term, von, bis, formel),
    "reihe": lambda a1, q: _reihe(a1, q),
    "ab_n": lambda term, g, eps: _ab_n(term, g, eps),
    "newton": lambda term, abl, x0, schritte: _newton(term, abl, x0, schritte),
    "stelle_mit_steigung": lambda term, abl, m, lo, hi: (_mit(term, abl), bisektion(lambda t: ev(abl, t) - m, lo, hi))[1],
    # Eine Rechnung mit Zahlen aus der Aufgabe (etwa ein falscher Rechenweg in „Finde den Fehler“).
    "rechnung": lambda ausdruck: ev(ausdruck, 0),
    "mittel2": lambda term, a, b: (ev(term, a) + ev(term, b)) / 2,
}


def _json(g):
    return html.escape(json.dumps(g, ensure_ascii=False))


def wert(art, **g):
    return ARTEN[art](**g)


def w(art, stellen=4, zeichen=True, zwischen=(), anzeige=None, einheit="", **g):
    """Ein gerechneter Wert. Er trägt Art und Angaben; die Prüfung rechnet ihn nach. Das Zeichen davor ist „=“, wenn die
    Anzeige den Wert genau trifft, sonst „≈“. zwischen nennt Angaben, die selbst Zwischenergebnisse der Lösung sind."""
    x = float(wert(art, **g))
    genau = abs(round(x, stellen) - x) < 1e-9
    text = anzeige if anzeige is not None else de(x, stellen)
    z = ("= " if genau else "≈ ") if zeichen else ""
    zw = f' data-zwischen="{" ".join(zwischen)}"' if zwischen else ""
    return (f'<span class="w" data-art="{art}" data-stellen="{stellen}" data-gegeben="{_json(g)}"{zw}>{z}{text}</span>'
            + (f"&nbsp;{einheit}" if einheit else ""))


def fn(term, anzeige, name=None, var="x"):
    """Ein Funktionsterm, wie er auf dem Blatt steht, mit dem Term der Rechnung daneben; die Prüfung liest die Anzeige
    selbst und verlangt, dass beide übereinstimmen. var: die Variable der Anzeige (n bei Folgen, t bei Zeiten)."""
    vorn = f"{name} = " if name else ""
    v = f' data-var="{var}"' if var != "x" else ""
    return f'{vorn}<span class="fn" data-term="{html.escape(term)}"{v}>{anzeige}</span>'


def _gl_wahr(art, l, r, stellen):
    avs = A_WERTE if re.search(r"\ba\b", l + r) else [1.0]
    if art == "gleich":
        return all(gleich(ev(l, x, a), ev(r, x, a), 1e-9) for x in stellen for a in avs)
    if art == "abl":
        return all(gleich(num_abl(l, x, a=a), ev(r, x, a), 1e-6) for x in stellen for a in avs)
    if art == "stamm":
        return all(gleich(num_abl(r, x, a=a), ev(l, x, a), 1e-6) for x in stellen for a in avs)
    if art in ("tangente", "normale"):
        # rechts ist die Tangente bzw. Normale an den Graphen von links an der Stelle stellen[0].
        x0 = stellen[0]
        m = ev(r, x0 + 1) - ev(r, x0)
        soll = num_abl(l, x0) if art == "tangente" else -1 / num_abl(l, x0)
        return gleich(ev(r, x0), ev(l, x0), 1e-9) and gleich(m, soll, 1e-6) and gleich(ev(r, x0 + 2) - ev(r, x0 + 1), m, 1e-9)
    raise KeyError(art)


def _gl(klasse, art, links, l_anz, rechts, r_anz, muster, stellen, var):
    st = stellen or STELLEN
    inhalt = muster.format(l=fn(links, l_anz, var=var), r=fn(rechts, r_anz, var=var))
    return (f'<span class="{klasse}" data-art="{art}" data-links="{html.escape(links)}" data-rechts="{html.escape(rechts)}" '
            f'data-stellen="{_json(st)}">{inhalt}</span>')


def gl(art, links, l_anz, rechts, r_anz, muster="{l} = {r}", stellen=None, var="x"):
    """Eine Gleichung zwischen zwei Termen, die stimmen muss: gleich (dieselbe Funktion), abl (rechts ist die Ableitung
    von links), stamm (rechts ist eine Stammfunktion von links). Beide Seiten stehen als fn() da — so prüft die Prüfung
    die Anzeige mit und rechnet die Gleichung an den Stellen nach."""
    assert _gl_wahr(art, links, rechts, stellen or STELLEN), f"gl {art}: {links} / {rechts} stimmt nicht"
    return _gl("gl", art, links, l_anz, rechts, r_anz, muster, stellen, var)


def falsch(art, links, l_anz, rechts, r_anz, muster="{l} = {r}", stellen=None, var="x"):
    """Ein Fehlerbeispiel: dieselbe Art von Gleichung, die NICHT stimmen darf. Das Lösungsblatt stellt es mit gl() und
    derselben linken Seite richtig."""
    assert not _gl_wahr(art, links, rechts, stellen or STELLEN), f"Fehlerbeispiel {art}: {links} / {rechts} stimmt doch"
    return _gl("gl falsch", art, links, l_anz, rechts, r_anz, muster, stellen, var)


def fw(art, richtig, stellen=4, zeichen=True, **g):
    """Ein absichtlich falscher Wert für „Finde den Fehler“: richtig = (art, angaben) der richtigen Rechnung. Beide
    müssen sich in der angezeigten Stellenzahl unterscheiden, sonst wäre der Fehler keiner."""
    v = float(wert(art, **g))
    r_art, r_g = richtig
    r = float(wert(r_art, **r_g))
    assert round(v, stellen) != round(r, stellen), f"Fehlerbeispiel {art} {g} trifft den richtigen Wert {r}"
    genau = abs(round(v, stellen) - v) < 1e-9
    z = ("= " if genau else "≈ ") if zeichen else ""
    return (f'<span class="w fw" data-art="{art}" data-stellen="{stellen}" data-gegeben="{_json(g)}" '
            f'data-richtig-art="{r_art}" data-richtig-gegeben="{_json(r_g)}">{z}{de(v, stellen)}</span>')


# ---------- Zeichnungen ----------

SCHWARZ, GRAU, BLAU, GRUEN, ORANGE, ROT, VIOLETT, GITTER = "#1f2328", "#59636e", "#1d4ed8", "#157347", "#b3650a", "#b3261e", "#6d28d9", "#d3d9e0"


def f(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def text(x, y, inhalt, groesse=3.2, farbe=SCHWARZ, anker="middle", fett=False):
    gewicht = ' font-weight="700"' if fett else ""
    return (f'<text x="{f(x)}" y="{f(y)}" font-size="{groesse}" fill="{farbe}" text-anchor="{anker}"'
            f'{gewicht} font-family="Liberation Sans, Arial, sans-serif">{inhalt}</text>')


_CLIP = [0]


def koordinaten(xmin, xmax, ymin, ymax, terme=(), punkte=(), geraden=(), breite=70.0, hoehe=44.0, dx=1, dy=1,
                stufen=None, leer=False, beschriftung=()):
    """Ein Koordinatensystem in mm. terme: (term, farbe, rolle[, von, bis]); punkte: (x, y, farbe, name); geraden:
    (m, x0, y0, farbe, rolle); stufen: (Term in n, Indizes) einer Folge. Gitterlinien tragen data-wert, Graphen ihren Term —
    die Prüfung rechnet die Bildpunkte damit zurück. leer: nur das Gitter zum Einzeichnen."""
    l, r, o, u = 6.0, 2.0, 3.0, 5.0
    _CLIP[0] += 1
    kid = f"k{_CLIP[0]}"
    X = lambda x: l + (x - xmin) / (xmax - xmin) * (breite - l - r)
    Y = lambda y: hoehe - u - (y - ymin) / (ymax - ymin) * (hoehe - o - u)
    t = []
    x = math.ceil(xmin / dx - 1e-9) * dx
    while x <= xmax + 1e-9:
        t.append(f'<line x1="{f(X(x))}" y1="{f(Y(ymin))}" x2="{f(X(x))}" y2="{f(Y(ymax))}" stroke="{GITTER}" stroke-width="0.2" data-achse="x" data-wert="{round(x, 6)}"/>')
        t.append(text(X(x), Y(ymin) + 3.6, de(x, 2), 2.5, GRAU))
        x += dx
    y = math.ceil(ymin / dy - 1e-9) * dy
    while y <= ymax + 1e-9:
        t.append(f'<line x1="{f(X(xmin))}" y1="{f(Y(y))}" x2="{f(X(xmax))}" y2="{f(Y(y))}" stroke="{GITTER}" stroke-width="0.2" data-achse="y" data-wert="{round(y, 6)}"/>')
        t.append(text(X(xmin) - 1, Y(y) + 0.9, de(y, 2), 2.5, GRAU, "end"))
        y += dy
    ya = 0 if ymin <= 0 <= ymax else ymin
    xa = 0 if xmin <= 0 <= xmax else xmin
    t.append(f'<line x1="{f(X(xmin))}" y1="{f(Y(ya))}" x2="{f(X(xmax))}" y2="{f(Y(ya))}" stroke="{SCHWARZ}" stroke-width="0.35"/>')
    t.append(f'<line x1="{f(X(xa))}" y1="{f(Y(ymin))}" x2="{f(X(xa))}" y2="{f(Y(ymax))}" stroke="{SCHWARZ}" stroke-width="0.35"/>')
    if not leer:
        for eintrag in terme:
            term, farbe, rolle = eintrag[:3]
            von, bis = (eintrag[3], eintrag[4]) if len(eintrag) > 3 else (xmin, xmax)
            stuecke, akt = [], []
            for i in range(401):
                x = von + (bis - von) * i / 400
                try:
                    y = ev(term, x)
                except (ValueError, ZeroDivisionError):
                    y = float("nan")
                if not (ymin - 1e-9 <= y <= ymax + 1e-9):
                    if len(akt) > 1:
                        stuecke.append(akt)
                    akt = []
                    continue
                akt.append(f"{f(X(x))} {f(Y(y))}")
            if len(akt) > 1:
                stuecke.append(akt)
            for s in stuecke:
                t.append(f'<path d="M {" L ".join(s)}" fill="none" stroke="{farbe}" stroke-width="0.5" data-term="{html.escape(term)}" data-rolle="{rolle}"/>')
        for m, x0, y0, farbe, rolle in geraden:
            ya_, yb_ = y0 + m * (xmin - x0), y0 + m * (xmax - x0)
            t.append(f'<line x1="{f(X(xmin))}" y1="{f(Y(ya_))}" x2="{f(X(xmax))}" y2="{f(Y(yb_))}" stroke="{farbe}" stroke-width="0.4" '
                     f'data-rolle="{rolle}" data-m="{m}" data-x0="{x0}" data-y0="{y0}" clip-path="url(#{kid})"/>')
        if stufen:
            # Glieder einer Folge: (Term in n, Indizes). Jeder Punkt trägt den Term — die Prüfung rechnet ihn nach.
            folge, indizes = stufen
            for n_ in indizes:
                y = ev(folge, n_)
                t.append(f'<circle cx="{f(X(n_))}" cy="{f(Y(y))}" r="0.7" fill="{BLAU}" data-x="{n_}" data-y="{y}" data-term="{html.escape(folge)}" data-rolle="glied"/>')
        for x, y, farbe, name, *rest in punkte:
            offen = rest[0] if rest else False
            # Lage der Beschriftung: rechts oben (ro), links oben (lo), rechts unten (ru), links unten (lu) — je nachdem,
            # wo neben dem Punkt keine Linie verläuft.
            lage = rest[1] if len(rest) > 1 else "ro"
            if offen:
                # Eine Lücke im Graphen: offener Kreis, innen weiß, damit die Kurve darunter verschwindet.
                t.append(f'<circle cx="{f(X(x))}" cy="{f(Y(y))}" r="0.9" fill="#ffffff" stroke="{farbe}" stroke-width="0.35" data-x="{x}" data-y="{y}" data-rolle="luecke"/>')
            else:
                t.append(f'<circle cx="{f(X(x))}" cy="{f(Y(y))}" r="0.8" fill="{farbe}" data-x="{x}" data-y="{y}" data-rolle="punkt"/>')
            if name:
                ddx = 1.2 if lage[0] == "r" else -1.2
                ddy = -1.2 if lage[1] == "o" else 3.0
                t.append(text(X(x) + ddx, Y(y) + ddy, name, 2.8, farbe, "start" if lage[0] == "r" else "end", True))
    for x, y, inhalt, farbe, anker in beschriftung:
        t.append(text(X(x), Y(y), inhalt, 2.8, farbe, anker, True))
    clip = f'<defs><clipPath id="{kid}"><rect x="{f(l)}" y="{f(o)}" width="{f(breite - l - r)}" height="{f(hoehe - o - u)}"/></clipPath></defs>'
    return (f'<svg viewBox="0 0 {f(breite)} {f(hoehe)}" width="{f(breite)}mm" height="{f(hoehe)}mm" xmlns="http://www.w3.org/2000/svg" '
            f'data-xmin="{xmin}" data-xmax="{xmax}" data-ymin="{ymin}" data-ymax="{ymax}">{clip}{"".join(t)}</svg>')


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
  /* Die Kopfzeile ist schmal und klein: Kapitel, Thema und Titel links, Datum rechts (Vorgabe des Projektinhabers). */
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
  th, td { border: 0.6pt solid #9aa4af; padding: 0.3mm 1.6mm; text-align: center; height: 5.4mm; min-width: 11mm; }
  th { background: #eef2f6; font-weight: 700; font-size: 8.6pt; }
  td.leer { background: #ffffff; min-width: 15mm; }
  td.l, th.l { text-align: left; }
  sub { font-size: 72%; }
  sup { font-size: 72%; }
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
    # „Abschnitt 3“ bricht nicht um — nur im Text, nicht in Attributen (data-achtung gibt die Überschrift genau wieder).
    seiten = [re.sub(r"Abschnitt(e?) (\d)(?![^<]*>)", "Abschnitt\\1&nbsp;\\2", s_) for s_ in seiten]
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
    links = f'<div class="thema">Analysis · <b>Thema {k}</b> · {html.escape(titel)}{f" · Seite {seite}" if seite > 1 else ""}</div>'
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
    """Die Überschriften (box-label) aller Kästen einer Klasse; die Überschrift kann selbst Auszeichnungen enthalten."""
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
    """Was das Skript über die Lernseite wissen muss: Titel, Abschnitte (Nummer, LK) und ihre Achtung-Kästen — gelesen
    aus dem HTML der Seite, damit das Blatt keinen Abschnitt nennen kann, den es nicht gibt."""

    def __init__(self, k):
        self.k = k
        t = (EINHEIT / ORDNER[k] / "index.html").read_text(encoding="utf-8")
        # Ohne die Kursmarken hinter dem Titel (GK + LK, LK).
        self.titel = html.unescape(re.sub(r"<span.*?</span>", "", re.search(r"<h1>(.*?)</h1>", t).group(1)).strip())
        self.abschnitte = {}
        for m in re.finditer(r'<section class="card([^"]*)" id="(sec-[^"]+)"(.*?)</section>', t, re.S):
            kl, i, body = m.groups()
            h2 = re.search(r"<h2>(.*?)</h2>", body, re.S).group(1)
            nr = re.match(r"\s*(\d+)\.", re.sub(r"<[^>]+>", "", h2))
            if not nr:
                continue
            roh = [a.strip() for a in kasten_titel(body, "achtung-box")]
            achtung = [html.unescape(re.sub(r"<[^>]+>", "", a)) for a in roh]
            self.abschnitte[i] = {"nr": int(nr.group(1)), "lk": 'kurs-marke lk' in h2, "achtung": achtung, "achtung_html": roh}

    def nr(self, sec):
        return self.abschnitte[sec]["nr"]

    def achtung(self, sec, anfang):
        a = self.abschnitte[sec]
        treffer = [i for i, t in enumerate(a["achtung"]) if t.startswith(anfang)]
        assert len(treffer) == 1, f"Thema {self.k}, {sec}: kein Achtung-Kasten „{anfang}…“ (vorhanden: {a['achtung']})"
        return a["achtung"][treffer[0]], a["achtung_html"][treffer[0]]


def aufgabe(seite, nr, titel, abschnitte, inhalt, feld_min=None, gewicht=1, loesung=False):
    abschnitte = [abschnitte] if isinstance(abschnitte, str) else abschnitte
    lk = any(seite.abschnitte[a]["lk"] for a in abschnitte)
    assert not lk or all(seite.abschnitte[a]["lk"] for a in abschnitte), "Aufgabe mischt GK- und LK-Abschnitte"
    nummern = [seite.nr(a) for a in abschnitte]
    ab = ("Abschnitt " if len(nummern) == 1 else "Abschnitte ") + ", ".join(str(n_) for n_ in nummern)
    klasse = "aufgabe" + (" lk" if lk else "")
    feld = stil = ""
    if feld_min is not None and not loesung:
        feld = f'<div class="feld" style="--min: {feld_min}mm; --g: {gewicht}"></div>'
        klasse += " waechst"
        stil = f' style="--g: {gewicht}"'
    hinweis = '<p class="lk-hinweis">Nur Leistungskurs.</p>' if lk and not loesung else ""
    return (f'<section class="{klasse}" data-nr="{nr}" data-abschnitt="{" ".join(abschnitte)}"{stil}>'
            f'<h2><span class="nr">{nr}</span><span class="titel">{titel}</span>{" " + LK_MARKE if lk else ""}<span class="ab">{ab}</span></h2>'
            f"{hinweis}{inhalt}{feld}</section>")


def diagnose(seite, sec, fehler, achtung=None):
    """Auswertungszeile: typischer Fehler → Abschnitt (und Achtung-Kasten, wenn der Abschnitt einen dazu hat)."""
    nr = seite.nr(sec)
    kasten = attr = ""
    if achtung:
        voll, roh = seite.achtung(sec, achtung)
        kasten = f", Achtung-Kasten „{roh.removeprefix('Achtung — ').replace('„', '‚').replace('“', '‘')}“"
        attr = f' data-achtung="{html.escape(voll)}"'
    return f'<p class="diag" data-abschnitt="{sec}"{attr}><b>Typischer Fehler:</b> {fehler} → wiederholen: Abschnitt {nr}{kasten}.</p>'


def lsg(inhalt):
    return f'<div class="lsg">{inhalt}</div>'


class A:
    """Eine Aufgabe mit Arbeits- und Lösungsteil. sec: Abschnitt(e); frage/loesung: HTML; diag: Auswertungszeilen;
    feld_min/gewicht: Kästchenfeld; seite/lseite: Seite auf dem Arbeits- bzw. Lösungsblatt."""

    def __init__(self, nr, titel, sec, frage, loesung, diag, feld_min=14, gewicht=1, seite=1, lseite=None, fehler=False):
        self.nr, self.titel, self.sec, self.frage, self.loesung, self.diag = nr, titel, sec, frage, loesung, diag
        self.feld_min, self.gewicht, self.seite, self.lseite, self.fehler = feld_min, gewicht, seite, lseite or seite, fehler


def secs(a):
    return [a.sec] if isinstance(a.sec, str) else a.sec


def setze(k, seite, aufgaben):
    """Arbeits- und Lösungsblatt. Jeder Abschnitt gehört zu genau einer Aufgabe; die Aufgaben stehen in der Reihenfolge der
    Seite (eine Aufgabe darf benachbarte Abschnitte zusammenfassen), „Finde den Fehler“ zuletzt und nur zu Grundkurs-
    Abschnitten; jeder Achtung-Kasten der Seite kommt in einer Auswertung vor."""
    inhalt = [a for a in aufgaben if not a.fehler]
    reihe = [s_ for a in inhalt for s_ in secs(a)]
    assert reihe == sorted(seite.abschnitte, key=seite.nr), f"Thema {k}: Abschnitte nicht genau einmal und in der Reihenfolge: {reihe}"
    for a in inhalt:
        n_ = [seite.nr(s_) for s_ in secs(a)]
        assert n_ == list(range(n_[0], n_[0] + len(n_))), f"Thema {k}: Aufgabe {a.nr} fasst nicht benachbarte Abschnitte zusammen"
    fehler = [a for a in aufgaben if a.fehler]
    assert len(fehler) == 1 and aufgaben[-1] is fehler[0], f"Thema {k}: „Finde den Fehler“ fehlt oder steht nicht am Schluss"
    assert not any(seite.abschnitte[s_]["lk"] for s_ in secs(fehler[0])), f"Thema {k}: „Finde den Fehler“ fragt LK-Stoff ab"
    assert [a.nr for a in aufgaben] == list(range(1, len(aufgaben) + 1)), f"Thema {k}: Nummern nicht fortlaufend"
    # Paare (Abschnitt, Überschrift): Zwei Abschnitte können gleich überschriebene Kästen haben (2.2: „der Unterschied zu
    # ganzrationalen Funktionen“ in Abschnitt 4 und 12).
    genannt = set(re.findall(r'data-abschnitt="([^"]*)" data-achtung="([^"]*)"', "".join(d for a in aufgaben for d in a.diag)))
    for s_, info in seite.abschnitte.items():
        for titel in info["achtung"]:
            assert (s_, html.escape(titel)) in genannt, f"Thema {k}: Achtung-Kasten „{titel}“ ({s_}) kommt in keiner Auswertung vor"
    n_seiten = max(a.seite for a in aufgaben)
    n_lseiten = max(a.lseite for a in aufgaben)
    blaetter = {}
    for loesung, anzahl in ((False, n_seiten), (True, n_lseiten)):
        seiten = []
        for nr_seite in range(1, anzahl + 1):
            teile_ = [kopf(k, seite.titel, loesung, nr_seite)]
            for a in aufgaben:
                if (a.lseite if loesung else a.seite) != nr_seite:
                    continue
                inhalt_ = (a.loesung + "".join(a.diag)) if loesung else a.frage
                teile_.append(aufgabe(seite, a.nr, a.titel, a.sec, inhalt_, a.feld_min, a.gewicht, loesung))
            seiten.append("\n".join(teile_))
        blaetter[loesung] = seiten
    return blaetter


# ---------- Bausteine der Blätter ----------

def fehler_teile(eintraege):
    """„Finde den Fehler“: je ein Fehlerbeispiel mit rotem Rand."""
    return "".join(f'<div class="fehler"><b>{chr(97 + i)})</b> {e}</div>' for i, e in enumerate(eintraege))


def figur(svg, unter=""):
    return f"<figure>{svg}{f'<figcaption>{unter}</figcaption>' if unter else ''}</figure>"


def neben(links, rechts, fest_rechts=True):
    return f'<div class="neben"><div>{links}</div><div class="{"fest" if fest_rechts else ""}">{rechts}</div></div>'


def a_(i, name="a"):
    """aₙ, a₁₂, aₙ₊₁ — Index tiefgestellt (als sub: Die Zeichen ₙ, ₊ stehen nicht in jeder Schrift und erschienen fett)."""
    return f"{name}<sub>{str(i).replace('+', ' + ').replace('-', ' − ')}</sub>"


# ---------- Thema 1.1: Folgen und Reihen ----------

def blatt11():
    S = Seite("1.1")
    a = []
    # 1 Folgen explizit und rekursiv, Graph aus Punkten
    fa, fa_anz = "(2*n+1)/n", bruch("2n + 1", "n")
    gitter = lambda leer: koordinaten(0, 6.5, 0, 3.5, stufen=(fa, range(1, 7)), leer=leer, breite=64, hoehe=36, dx=1, dy=0.5)
    a.append(A(1, "Explizit, rekursiv — und der Graph", "sec-folge",
               neben("<p>Gegeben ist die Folge " + fn(fa, fa_anz, f"{a_('n')}", "n") + ".</p>"
                     + teile([f"Berechne {a_(1)}, {a_(2)}, {a_(3)} und {a_(10)}.",
                              f"Zeichne die ersten sechs Glieder in das Koordinatensystem.",
                              f"Eine zweite Folge ist rekursiv gegeben: {a_(1, 'b')} = 3, {a_('n+1', 'b')} = 2 · {a_('n', 'b')} − 1. "
                              f"Berechne {a_(2, 'b')} bis {a_(5, 'b')}. Warum ist {a_(100, 'b')} so mühsam?"]),
                     figur(gitter(True))),
               lsg(neben(teile([f"{a_(1)} {w('glied', term=fa, n=1)}, {a_(2)} {w('glied', term=fa, n=2)}, {a_(3)} {w('glied', term=fa, n=3)}, "
                                f"{a_(10)} {w('glied', term=fa, n=10)}",
                                f"Einzelne Punkte (n | {a_('n')}) — nicht verbinden: Zwischen zwei Indizes gibt es kein Glied.",
                                f"{a_(2, 'b')} {w('rekursiv', start=3, schritt='2*x-1', n=2)}, {a_(3, 'b')} {w('rekursiv', start=3, schritt='2*x-1', n=3)}, "
                                f"{a_(4, 'b')} {w('rekursiv', start=3, schritt='2*x-1', n=4)}, {a_(5, 'b')} {w('rekursiv', start=3, schritt='2*x-1', n=5)} — "
                                "rekursiv braucht man für {a_(100, 'b')} alle 99 Vorgänger."]),
                         figur(gitter(False)))),
               [diagnose(S, "sec-folge", "die Punkte zu einer Kurve verbunden", "Achtung — der Graph einer Folge")],
               feld_min=16))
    # 2 arithmetisch und geometrisch
    a.append(A(2, "Arithmetische und geometrische Folgen", "sec-arith-geo",
               teile(["Entscheide, ob die Folge arithmetisch oder geometrisch ist, gib den expliziten Term an und berechne "
                      f"jeweils das 20. bzw. 8. Glied: (I) 4, 7, 10, 13, … (II) 96, 48, 24, 12, …",
                      f"Eine arithmetische Folge hat {a_(4)} = 10 und {a_(9)} = 25. Bestimme d, {a_(1)} und den Term für {a_('n')}."]),
               lsg(teile([f"(I) arithmetisch, d = 3: {fn('4+3*(n-1)', '4 + (n − 1) · 3', a_('n'), 'n')}, {a_(20)} "
                          f"{w('glied', term='4+3*(n-1)', n=20)}. (II) geometrisch, q = 0,5: {fn('96*0.5**(n-1)', '96 · 0,5<sup>n − 1</sup>', a_('n'), 'n')}, "
                          f"{a_(8)} {w('glied', term='96*0.5**(n-1)', n=8)}",
                          f"Von {a_(4)} bis {a_(9)} sind es 5 Schritte: 5d = 15, d = 3; {a_(1)} = 10 − 3 · 3 = 1, "
                          f"{gl('gleich', '1+(n-1)*3', '1 + (n − 1) · 3', '3*n-2', '3n − 2', '{l} = {r}', var='n')}."])),
               [diagnose(S, "sec-arith-geo", "n statt n − 1 Schritte gezählt (a<sub>20</sub> = 4 + 20 · 3)")],
               feld_min=12))
    # 3 Monotonie und Beschränktheit
    fm = "(4*n+1)/(n+1)"
    bn = "12*n-n**2"
    a.append(A(3, "Monotonie und Beschränktheit", "sec-monotonie",
               teile([f"Zeige mit {a_('n+1')} − {a_('n')}, dass {fn(fm, bruch('4n + 1', 'n + 1'), a_('n'), 'n')} streng monoton steigt, und gib "
                      "eine untere und eine obere Schranke an.",
                      f"Die ersten Glieder von {fn(bn, '12n − n²', a_('n', 'b'), 'n')} sind 11, 20, 27, 32, 35. Thomas: „Die Folge steigt.“ "
                      "Hat er recht?"]),
               lsg(teile([f"{gl('gleich', '(4*(n+1)+1)/(n+2)-(4*n+1)/(n+1)', bruch('4n + 5', 'n + 2') + ' − ' + bruch('4n + 1', 'n + 1'), '3/((n+1)*(n+2))', bruch('3', '(n + 1)(n + 2)'), var='n')} "
                          f"&gt; 0 für alle n — streng monoton steigend. Untere Schranke {a_(1)} {w('glied', term=fm, n=1)}; wegen "
                          f"{a_('n')} = {gl('gleich', fm, bruch('4n + 1', 'n + 1'), '4-3/(n+1)', '4 − ' + bruch('3', 'n + 1'), var='n')} ist 4 eine obere Schranke.",
                          f"Nein: {a_(6, 'b')} {w('glied', term=bn, n=6)}, aber {a_(7, 'b')} {w('glied', term=bn, n=7)}. Ein paar Glieder sind eine "
                          f"Vermutung; die Rechnung {a_('n+1', 'b')} − {a_('n', 'b')} = {gl('gleich', '(12*(n+1)-(n+1)**2)-(12*n-n**2)', '12(n + 1) − (n + 1)² − (12n − n²)', '11-2*n', '11 − 2n', var='n')} "
                          "ist ab n = 6 negativ."])),
               [diagnose(S, "sec-monotonie", "aus den ersten Gliedern auf die ganze Folge geschlossen", "Achtung — ein paar Glieder")],
               feld_min=16))
    # 4 Grenzwert mit ε-Streifen
    fg = "(3*n+2)/n"
    eps = 0.25
    bild = lambda leer: koordinaten(0, 12.5, 2.5, 5.2, stufen=(fg, range(1, 13)), leer=leer, breite=78, hoehe=34, dx=1, dy=0.5,
                                    geraden=[(0, 0, 3 + eps, ROT, "eps-oben"), (0, 0, 3 - eps, ROT, "eps-unten"), (0, 0, 3, GRUEN, "grenzwert")])
    a.append(A(4, "Grenzwert und ε-Streifen", "sec-grenzwert",
               neben(teile([f"Die Zeichnung zeigt {fn(fg, bruch('3n + 2', 'n'), a_('n'), 'n')} mit dem ε-Streifen um 3 (ε = {de(eps)}). "
                            "Ab welchem Glied bleiben alle Punkte im Streifen? Rechne nach.",
                            f"Ab welchem n gilt |{a_('n')} − 3| &lt; 0,01?",
                            f"Bestimme mit den Grenzwertsätzen den Grenzwert von {fn('(2*n**2+n)/(4*n**2-3)', bruch('2n² + n', '4n² − 3'), a_('n', 'c'), 'n')}.",
                            "Caroline: „(1/n) kommt −1 immer näher, also ist −1 ein Grenzwert.“ Was sagst du dazu?"]),
                     figur(bild(False))),
               lsg(teile([f"|{a_('n')} − 3| = 2/n &lt; {de(eps)} ⟺ n &gt; 8: ab n {w('ab_n', zeichen=False, term=fg, g=3, eps=eps)} "
                          "(a<sub>8</sub> = 3,25 liegt genau auf dem Rand, nicht darin).",
                          f"2/n &lt; 0,01 ⟺ n &gt; 200, also ab n {w('ab_n', zeichen=False, term=fg, g=3, eps=0.01)}.",
                          f"Durch n² kürzen: {a_('n', 'c')} = {gl('gleich', '(2*n**2+n)/(4*n**2-3)', bruch('2n² + n', '4n² − 3'), '(2+1/n)/(4-3/n**2)', bruch('2 + 1/n', '4 − 3/n²'), var='n')} "
                          f"→ 2 : 4 {w('grenzwert', term='(2*x**2+x)/(4*x**2-3)', x0='inf', soll=0.5)}.",
                          "Falsch: Der Abstand zu −1 ist immer größer als 1. Ein Grenzwert verlangt „beliebig nah, und dann für immer“ — "
                          "das gilt nur für 0."])),
               [diagnose(S, "sec-grenzwert", "„kommt immer näher“ mit „beliebig nah“ verwechselt, oder bei n &gt; 200 die Grenze 200 selbst genommen",
                         "Achtung — „kommt immer näher“")],
               feld_min=18, gewicht=1.3))
    # 5+6 Summen
    a.append(A(5, "Summen arithmetischer und geometrischer Folgen", ["sec-arith-reihe", "sec-geo-reihe"],
               teile(["Berechne 5 + 8 + 11 + … + 62. Wie viele Summanden sind es?",
                      "Ein Kino hat 25 Reihen; die erste hat 30 Plätze, jede weitere 2 mehr. Wie viele Plätze sind es?",
                      "Berechne 3 + 6 + 12 + … (10 Summanden).",
                      "Johannes legt im ersten Monat 10 € zurück und jeden Monat 10 % mehr als im Vormonat. Wie viel hat er nach 12 Monaten?"],
                     spalten=2),
               lsg(teile([f"{fn('3*n+2', '5 + 3(n − 1) = 3n + 2', a_('n'), 'n')} = 62 ⟹ n = 20; s<sub>20</sub> = 20 · (5 + 62) : 2 {w('summe', term='3*n+2', von=1, bis=20, formel='n*(3*n+7)/2')}",
                          f"{fn('30+2*(n-1)', '30 + 2(n − 1)', a_('n'), 'n')}: s<sub>25</sub> = 25 · 30 + 25 · 24 : 2 · 2 {w('summe', term='30+2*(n-1)', von=1, bis=25, formel='30*n+n*(n-1)')}",
                          f"{fn('3*2**(n-1)', '3 · 2<sup>n − 1</sup>', a_('n'), 'n')}: s<sub>10</sub> = 3 · (2<sup>10</sup> − 1) : (2 − 1) {w('summe', term='3*2**(n-1)', von=1, bis=10, formel='3*(2**n-1)')}",
                          f"{fn('10*1.1**(n-1)', '10 · 1,1<sup>n − 1</sup>', a_('n'), 'n')}: s<sub>12</sub> = 10 · (1,1<sup>12</sup> − 1) : 0,1 {w('summe', term='10*1.1**(n-1)', von=1, bis=12, formel='10*(1.1**n-1)/0.1', stellen=2)} €"],
                         spalten=2)),
               [diagnose(S, "sec-arith-reihe", "die Anzahl der Summanden falsch bestimmt (62 − 5 = 57 Summanden)"),
                diagnose(S, "sec-geo-reihe", "q<sup>n − 1</sup> statt q<sup>n</sup> in der Summenformel, oder mit 1,1 statt 0,1 im Nenner")],
               feld_min=16, seite=2))
    # 7 unendliche geometrische Reihe
    a.append(A(6, "Die unendliche geometrische Reihe", "sec-unendlich",
               teile(["Berechne 8 + 4 + 2 + 1 + … und gib an, wie weit s<sub>6</sub> noch von der Summe entfernt ist.",
                      "Schreibe 0,4444… als Bruch.",
                      "Für welche q hat 2 + 2q + 2q² + … einen Wert?"]),
               lsg(teile([f"a₁ = 8, q = 0,5: s {w('reihe', a1=8, q=0.5)}; Abstand s − s<sub>6</sub> = 8 · 0,5<sup>6</sup> : 0,5 {w('rechnung', ausdruck='8*0.5**6/0.5')}",
                          f"0,4 + 0,04 + … mit q = 0,1: 0,4 : 0,9 = 4/9 ({w('reihe', a1=0.4, q=0.1)})",
                          "für |q| &lt; 1; dann ist der Wert 2/(1 − q)."])),
               [diagnose(S, "sec-unendlich", "auch für |q| ≥ 1 die Formel a<sub>1</sub>/(1 − q) benutzt")],
               feld_min=11, seite=2))
    # 8 Stolperstelle: harmonische Reihe
    a.append(A(7, "Kleine Summanden — trotzdem keine Summe", "sec-stolperstelle",
               "<p>Petra: „Die Summanden von 1 + 1/2 + 1/3 + 1/4 + … gehen gegen 0, also hat die Reihe einen Wert.“</p>"
               + teile(["Berechne 1/3 + 1/4 und 1/5 + 1/6 + 1/7 + 1/8. Was fällt dir auf?",
                        "Begründe, dass jeder weitere Block 1/(2<sup>k − 1</sup> + 1) + … + 1/2<sup>k</sup> mindestens 1/2 ist, und widerlege Petra."]),
               lsg(teile([f"Summanden {fn('1/n', bruch('1', 'n'), a_('n'), 'n')}: 1/3 + 1/4 {w('summe', term='1/n', von=3, bis=4)}, 1/5 + … + 1/8 {w('summe', term='1/n', von=5, bis=8)} — beide mindestens 1/2.",
                          "Der Block hat 2<sup>k − 1</sup> Summanden, jeder mindestens 1/2<sup>k</sup>: zusammen mindestens 1/2. Nach k Blöcken ist die Summe "
                          "mindestens 1 + k/2 und wächst über jede Grenze — die Reihe divergiert. Summanden gegen 0 sind nötig, aber nicht genug."])),
               [diagnose(S, "sec-stolperstelle", "aus „Summanden gehen gegen 0“ auf „die Reihe konvergiert“ geschlossen",
                         "Achtung — eine Nullfolge als Summanden")],
               feld_min=12, seite=2))
    # Finde den Fehler
    a.append(A(8, "Finde den Fehler", ["sec-arith-geo", "sec-arith-reihe", "sec-unendlich"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Finde ihn und rechne richtig.</p>"
               + fehler_teile([f"Geometrische Folge mit {a_(1)} = 2, q = 3: {a_(5)} = 2 · 3<sup>5</sup> "
                               f"{fw('glied', ('glied', {'term': '2*3**(n-1)', 'n': 5}), term='2*3**n', n=5)}",
                               f"1 + 2 + 3 + … + 50 = 50 · 50 : 2 {fw('rechnung', ('summe', {'term': 'n', 'von': 1, 'bis': 50}), ausdruck='50*50/2')}",
                               f"0,3333… = 0,3 + 0,03 + 0,003 + … = 0,3 : (1 − 0,3) {fw('reihe', ('reihe', {'a1': 0.3, 'q': 0.1}), a1=0.3, q=0.3)}",
                               "1 + 2 + 4 + 8 + … = 1 : (1 − 2) = −1"]),
               lsg(fehler_teile([f"Von {a_(1)} bis {a_(5)} sind es 4 Schritte: {fn('2*3**(n-1)', '2 · 3<sup>n − 1</sup>', a_('n'), 'n')}, {a_(5)} = 2 · 3<sup>4</sup> {w('glied', term='2*3**(n-1)', n=5)}",
                                 f"Die Summenformel braucht {a_(1)} + {a_('n')} mit {fn('n', 'n', a_('n'), 'n')}: 50 · (1 + 50) : 2 {w('summe', term='n', von=1, bis=50, formel='n*(n+1)/2')}",
                                 f"Der Quotient ist q = 0,1, nicht 0,3: 0,3 : 0,9 {w('reihe', a1=0.3, q=0.1)} = 1/3",
                                 "q = 2 ist nicht kleiner als 1: Die Reihe divergiert, sie hat keinen Wert — eine Summe positiver Zahlen "
                                 "kann ohnehin nicht negativ sein."])),
               [diagnose(S, "sec-arith-geo", "n statt n − 1 Schritte"),
                diagnose(S, "sec-arith-reihe", "n · a<sub>n</sub> : 2 statt n · (a<sub>1</sub> + a<sub>n</sub>) : 2"),
                diagnose(S, "sec-unendlich", "falscher Quotient oder die Formel für |q| ≥ 1 benutzt")],
               feld_min=14, seite=2, fehler=True))
    return S, a


# ---------- Thema 1.2: Grenzwerte und Stetigkeit ----------

def wertetabelle(kopf, zeilen):
    """Tabelle mit Kopfspalte: zeilen = [(Kopf, [Zellen …]), …]."""
    def zelle(z):
        return '<td class="leer"></td>' if z == "" else f"<td>{z}</td>"
    return "<table>" + "".join(f'<tr><th class="l">{k}</th>' + "".join(zelle(z) for z in zellen) + "</tr>"
                               for k, zellen in [(kopf[0], kopf[1])] + zeilen) + "</table>"


def blatt12():
    S = Seite("1.2")
    a = []
    # 1 Grenzwert für x → ∞ mit ε-Streifen; Asymptote darf geschnitten werden
    f1, eps = "(2*x+3)/x", 0.25
    g1 = "(2*x**2-6*x)/(x**2+1)"
    bild = koordinaten(0, 20, 1, 5, terme=[(f1, BLAU, "f", 0.6, 20)], breite=80, hoehe=36, dx=2, dy=1,
                       geraden=[(0, 0, 2 + eps, ROT, "eps-oben"), (0, 0, 2 - eps, ROT, "eps-unten"), (0, 0, 2, GRUEN, "asymptote")])
    a.append(A(1, "Grenzwert für x → ∞", "sec-unendlich",
               neben(teile([f"Die Zeichnung zeigt {fn(f1, bruch('2x + 3', 'x'), 'f(x)')} mit dem ε-Streifen um 2 (ε = {de(eps)}). Lies ab, ab "
                            "welchem x der Graph im Streifen bleibt, und rechne nach.",
                            "Ab welchem x₀ gilt |f(x) − 2| &lt; 0,01 für alle x &gt; x₀?",
                            f"{fn(g1, bruch('2x² − 6x', 'x² + 1'), 'g(x)')} hat für x → ±∞ den Grenzwert 2. Zeige, dass der Graph "
                            "die Asymptote y = 2 schneidet. Ist das ein Widerspruch?"]),
                     figur(bild)),
               lsg(teile([f"|f(x) − 2| = 3/x &lt; {de(eps)} ⟺ x &gt; {w('rechnung', zeichen=False, ausdruck='3/0.25')}: ab x₀ = 12.",
                          f"3/x &lt; 0,01 ⟺ x &gt; {w('rechnung', zeichen=False, ausdruck='3/0.01')}, also x₀ = 300.",
                          f"g(x) = 2 ⟺ 2x² − 6x = 2x² + 2 ⟺ −6x = 2 ⟺ x = −1/3 {w('nullstelle', zwischen=('term',), term=g1 + '-2', lo=-1, hi=0)}. "
                          "Kein Widerspruch: Der Grenzwert verlangt nur, dass der Graph den ε-Streifen irgendwann nicht mehr verlässt."])),
               [diagnose(S, "sec-unendlich", "„Asymptote“ als „wird nie berührt“ verstanden", "Achtung — eine Asymptote darf")],
               feld_min=16))
    # 2 Grenzwert an einer Stelle: Testfolgen und h-Methode
    f2 = "(x**2+x-2)/(x-1)"
    xs = [0.9, 0.99, 1.01, 1.1]
    a.append(A(2, "Grenzwert an einer Stelle", "sec-stelle",
               f"<p>{fn(f2, bruch('x² + x − 2', 'x − 1'), 'f(x)')} ist an der Stelle 1 nicht definiert.</p>"
               + teile(["Fülle die Tabelle aus (Testfolgen von links und rechts) und stelle eine Vermutung auf.",
                        "Beweise die Vermutung mit der h-Methode (x = 1 + h).",
                        f"Bei {fn('x+1', 'x + 1', 'g(x)')} für x &lt; 1 und {fn('x', 'x', 'g(x)')} für x ≥ 1 kommen die Testfolgen von links und rechts nicht beim "
                        "selben Wert an. Gib beide Werte an."])
               + wertetabelle(("x", [de(x) for x in xs]), [("f(x)", [""] * len(xs))]),
               lsg(wertetabelle(("x", [de(x) for x in xs]), [("f(x)", [w('wert', zeichen=False, term=f2, x=x) for x in xs])])
                   + teile([f"Vermutung: Grenzwert 3. h-Methode: {gl('gleich', '((1+x)**2+(1+x)-2)/x', bruch('(1 + h)² + (1 + h) − 2', 'h'), '3+x', '3 + h', var='h', stellen=[0.37, 0.81, 1.23])} "
                            f"→ {w('grenzwert', zeichen=False, term=f2, x0=1, soll=3)} für h → 0 (Kürzen erlaubt, weil h ≠ 0).",
                            f"von links {w('wert', term='x+1', x=1)}, von rechts {w('wert', term='x', x=1)} — kein Grenzwert an der Stelle 1."])),
               [diagnose(S, "sec-stelle", "aus einer einzigen Testfolge (oder nur aus der Tabelle) auf den Grenzwert geschlossen",
                         "Achtung — eine Testfolge reicht nicht")],
               feld_min=14))
    # 3 gebrochenrationale Funktionen für x → ±∞
    r1, r2, r3 = "(3*x**2-x)/(2*x**2+1)", "(4*x+1)/(x**2-2)", "(x**3-1)/(2*x+5)"
    a.append(A(3, "Gebrochenrationale Funktionen für x → ±∞", "sec-rational",
               "<p>Bestimme das Verhalten für x → ±∞ und gib, wo es eine gibt, die waagerechte Asymptote an.</p>"
               + teile([fn(r1, bruch("3x² − x", "2x² + 1"), "f(x)"), fn(r2, bruch("4x + 1", "x² − 2"), "g(x)"),
                        fn(r3, bruch("x³ − 1", "2x + 5"), "h(x)")], spalten=3),
               lsg(teile([f"Durch x² kürzen: {gl('gleich', r1, bruch('3x² − x', '2x² + 1'), '(3-1/x)/(2+1/x**2)', bruch('3 − 1/x', '2 + 1/x²'))} "
                          f"→ {w('grenzwert', zeichen=False, term=r1, x0='inf', soll=1.5)}; Asymptote y = 1,5",
                          f"Nennergrad größer: → {w('grenzwert', zeichen=False, term=r2, x0='inf', soll=0)}; Asymptote y = 0",
                          "Zählergrad größer: kein Grenzwert; h(x) → +∞ für x → ±∞ (x³ : 2x wächst wie x²/2)."], spalten=1)),
               [diagnose(S, "sec-rational", "den Quotientensatz auf „∞ : ∞“ angewandt, statt erst durch die höchste Potenz zu kürzen",
                         "Achtung — „∞ : ∞“")],
               feld_min=12))
    # 4 Stetigkeit
    a.append(A(4, "Stetigkeit", "sec-stetigkeit",
               teile([f"Für welches c ist f mit {fn('x**2-1', 'x² − 1', 'f(x)')} für x ≤ 2 und f(x) = 2x + c für x &gt; 2 stetig?",
                      "Begründe ohne Rechnung, dass k(x) = (x³ − 2x)/(x² + 1) auf ganz ℝ stetig ist."]),
               lsg(teile([f"links: x² − 1 → {w('wert', zeichen=False, term='x**2-1', x=2)}, rechts: 2 · 2 + c = 4 + c, f(2) = 3. Stetig für 4 + c = 3, "
                          f"also c {w('rechnung', ausdruck='3-4')}.",
                          "Zähler und Nenner sind Polynome, der Nenner x² + 1 ist nie 0 — ein Quotient stetiger Funktionen."])),
               [diagnose(S, "sec-stetigkeit", "nur den Funktionswert betrachtet und den Grenzwert von rechts nicht mit f(2) verglichen")],
               feld_min=12, seite=2))
    # 5 Definitionslücken
    f5 = "(x**2-1)/(x**2-x)"
    bild5 = lambda leer: koordinaten(-3, 3, -4, 6, terme=[("(x+1)/x", BLAU, "f", -3, -0.05), ("(x+1)/x", BLAU, "f", 0.05, 3)],
                                     punkte=[(1, 2, BLAU, "", True)], leer=leer, breite=56, hoehe=40, dx=1, dy=1)
    a.append(A(5, "Definitionslücken: hebbar oder Polstelle?", "sec-luecken",
               neben(f"<p>Gegeben ist {fn(f5, bruch('x² − 1', 'x² − x'), 'f(x)')}.</p>"
                     + teile(["Bestimme die Definitionslücken.",
                              "Entscheide für jede Lücke: hebbar oder Polstelle? Gib bei einer hebbaren Lücke den Wert der stetigen "
                              "Fortsetzung an.",
                              "Skizziere den Graphen."]),
                     figur(bild5(True))),
               lsg(neben(teile(["x² − x = x(x − 1) = 0: Lücken bei 0 und 1.",
                                f"Kürzen: {gl('gleich', f5, bruch('(x − 1)(x + 1)', 'x(x − 1)'), '(x+1)/x', bruch('x + 1', 'x'))} für x ≠ 1. "
                                f"Bei 1 hebbar, Fortsetzung {w('grenzwert', term=f5, x0=1, soll=2)}; bei 0 bleibt der Nenner 0, der Zähler nicht: Polstelle "
                                "(senkrechte Asymptote x = 0).",
                                "Graph von (x + 1)/x mit Loch bei (1 | 2)."]),
                         figur(bild5(False)))),
               [diagnose(S, "sec-luecken", "jede Nullstelle des Nenners für eine Polstelle gehalten, ohne zu kürzen")],
               feld_min=14, seite=2))
    # 6 Zwischenwertsatz und Intervallhalbierung
    f6 = "x**3+x-3"
    iv = [(1, 2)]
    for _ in range(3):
        lo, hi = iv[-1]
        m = (lo + hi) / 2
        iv.append((lo, m) if ev(f6, lo) * ev(f6, m) <= 0 else (m, hi))
    zeilen = [(f"[{de(lo)}; {de(hi)}]", de((lo + hi) / 2)) for lo, hi in iv[:3]]
    a.append(A(6, "Zwischenwertsatz und Intervallhalbierung", "sec-zwischenwert",
               teile([f"Begründe, dass {fn(f6, 'x³ + x − 3', 'f(x)')} zwischen 1 und 2 eine Nullstelle hat.",
                      "Halbiere das Intervall dreimal und gib das Intervall an, in dem die Nullstelle danach liegt.",
                      "g(x) = 1/(x − 1,5) hat g(1) = −2 und g(2) = 2. Hat g zwischen 1 und 2 eine Nullstelle?"]),
               lsg(teile([f"f ist stetig, f(1) {w('wert', term=f6, x=1)} &lt; 0 und f(2) {w('wert', term=f6, x=2)} &gt; 0 — Nullstellensatz.",
                          "Mitten " + ", ".join(f"f({m}) {w('wert', term=f6, x=float(m.replace(',', '.')), stellen=3)}" for _, m in zeilen)
                          + f"; Nullstelle in [{de(iv[3][0])}; {de(iv[3][1])}] (genau: x {w('nullstelle', term=f6, lo=1, hi=2)}).",
                          "Nein: g ist bei 1,5 nicht definiert (Polstelle), der Satz verlangt Stetigkeit auf [1; 2]. Der Vorzeichenwechsel "
                          "kommt vom Sprung über die Polstelle."])),
               [diagnose(S, "sec-zwischenwert", "den Nullstellensatz ohne Stetigkeit angewandt", "Achtung — ohne Stetigkeit")],
               feld_min=14, seite=2))
    # 7 Stolperstelle 1/x
    a.append(A(7, "Ist 1/x stetig?", "sec-stolperstelle",
               "<p>Simone: „1/x ist nicht stetig, weil man den Graphen nicht in einem Zug zeichnen kann.“ Nimm Stellung.</p>",
               lsg("<p>Stetigkeit wird nur an Stellen der Definitionsmenge geprüft. 0 gehört nicht dazu; an jeder Stelle x₀ ≠ 0 ist "
                   "lim 1/x = 1/x₀. Also ist 1/x stetig — „in einem Zug zeichnen“ gilt nur auf Intervallen ohne Lücke.</p>"),
               [diagnose(S, "sec-stolperstelle", "Stetigkeit an einer Stelle außerhalb der Definitionsmenge gefragt",
                         "Achtung — Stetigkeit fragt nur")],
               feld_min=10, seite=2))
    # Finde den Fehler
    a.append(A(8, "Finde den Fehler", ["sec-rational", "sec-luecken", "sec-zwischenwert"],
               "<p>Jede Aussage enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([f"lim<sub>x→∞</sub> {fn(r1, bruch('3x² − x', '2x² + 1'))} = ∞ : ∞ "
                               f"{fw('rechnung', ('grenzwert', {'term': r1, 'x0': 'inf', 'soll': 1.5}), ausdruck='1')}",
                               f"{fn('(x**2-4)/(x-2)', bruch('x² − 4', 'x − 2'), 'f(x)')} hat bei 2 eine Polstelle.",
                               "f(x) = 1/x hat f(−1) = −1 und f(1) = 1, also nach dem Nullstellensatz eine Nullstelle in [−1; 1]."]),
               lsg(fehler_teile([f"Erst durch x² kürzen: (3 − 1/x)/(2 + 1/x²) → {w('grenzwert', zeichen=False, term=r1, x0='inf', soll=1.5)}",
                                 f"Zähler und Nenner sind bei 2 null: kürzen, (x − 2)(x + 2)/(x − 2) = x + 2 — hebbare Lücke, "
                                 f"Fortsetzung {w('grenzwert', term='(x**2-4)/(x-2)', x0=2, soll=4)}.",
                                 "1/x ist auf [−1; 1] nicht stetig (bei 0 nicht definiert); der Satz gilt nicht, und 1/x hat keine Nullstelle."])),
               [diagnose(S, "sec-rational", "„∞ : ∞“ wie eine Zahl behandelt", "Achtung — „∞ : ∞“"),
                diagnose(S, "sec-luecken", "nicht gekürzt"),
                diagnose(S, "sec-zwischenwert", "Stetigkeit nicht geprüft")],
               feld_min=12, seite=2, fehler=True))
    return S, a


# ---------- Thema 2.1: Differentialrechnung ----------

def abl_gl(term, abl, anz, name="f"):
    """„f′(x) = …“ als geprüfte Ableitung des Terms term (der in der Aufgabe als fn steht)."""
    return gl("abl", term, "", abl, anz, f"{name}′(x) = {{r}}")


def blatt21():
    S = Seite("2.1")
    a = []
    # 1 Sekante und Tangente
    f1, f1a = "0.5*x**2", "0,5x²"
    bild1 = lambda loes: koordinaten(-0.5, 4, -1, 6, terme=[(f1, BLAU, "f")], breite=58, hoehe=40, dx=1, dy=1,
                                     punkte=[(1, 0.5, BLAU, "P", False, "lo"), (3, 4.5, BLAU, "Q", False, "ru")],
                                     geraden=[(2, 1, 0.5, ORANGE, "sekante")] + ([(1, 1, 0.5, GRUEN, "tangente")] if loes else []))
    a.append(A(1, "Von der Sekante zur Tangente", ["sec-mittlere", "sec-lokal"],
               neben(f"<p>Gegeben ist {fn(f1, f1a, 'f(x)')} mit P(1 | 0,5) und Q(3 | 4,5).</p>"
                     + teile(["Berechne die mittlere Änderungsrate auf [1; 3] (die Steigung der Sekante PQ).",
                              "Die Gerade s(x) = 2x − 1,5 hat auf [1; 3] dieselbe mittlere Änderungsrate. Was verrät die Zahl über "
                              "den Verlauf dazwischen?",
                              "Berechne den Differenzenquotienten auf [1; 1 + h] für h = 0,1 und h = 0,01.",
                              "Bestimme die lokale Änderungsrate an der Stelle 1 mit der h-Methode. Warum darf man h = 0 nicht "
                              "sofort einsetzen?"]),
                     figur(bild1(False))),
               lsg(neben(teile([f"m {w('dq', term=f1, a=1, b=3)}",
                                "Nichts: Ein Mittelwert verschweigt, was dazwischen passiert — Gerade und Parabel haben dieselbe Rate.",
                                f"(f(1,1) − f(1)) : 0,1 {w('dq', term=f1, a=1, b=1.1)}; (f(1,01) − f(1)) : 0,01 {w('dq', term=f1, a=1, b=1.01)}",
                                f"{gl('gleich', '(0.5*(1+x)**2-0.5)/x', bruch('0,5(1 + h)² − 0,5', 'h'), '1+0.5*x', '1 + 0,5h', var='h', stellen=[0.37, 0.81, 1.23])} "
                                f"→ {w('abl', zeichen=False, term=f1, abl='x', x=1)} für h → 0. Mit h = 0 stünde 0 : 0 da — erst kürzen, dann h gegen 0."]),
                         figur(bild1(True)))),
               [diagnose(S, "sec-mittlere", "aus der mittleren Änderungsrate auf den Verlauf geschlossen", "Achtung — ein Mittelwert"),
                diagnose(S, "sec-lokal", "h = 0 vor dem Kürzen eingesetzt", "Achtung — x = x₀")],
               feld_min=16))
    # 2 Ableitung an einer Stelle, Knick
    f2 = "x**2-2*x"
    hs = [0.1, 0.01, 0.001]
    a.append(A(2, "Die Ableitung an einer Stelle", "sec-ableitung",
               f"<p>Gegeben ist {fn(f2, 'x² − 2x', 'f(x)')}.</p>"
               + teile(["Fülle die Tabelle der Differenzenquotienten an der Stelle 3 aus und gib f′(3) an.",
                        "Unter dem Funktionenmikroskop sieht der Graph von f bei 3 wie eine Gerade aus. Der Graph von g(x) = |x − 1| "
                        "nicht: Berechne die Differenzenquotienten von g auf [0,99; 1] und [1; 1,01] und begründe, dass g an der "
                        "Stelle 1 keine Ableitung hat."])
               + wertetabelle(("h", [de(h) for h in hs]), [("(f(3 + h) − f(3)) : h", [""] * 3)]),
               lsg(wertetabelle(("h", [de(h) for h in hs]), [("(f(3 + h) − f(3)) : h", [w('dq', zeichen=False, zwischen=('b',), term=f2, a=3, b=3 + h) for h in hs])])
                   + teile([f"f′(3) {w('abl', term=f2, abl='2*x-2', x=3)}",
                            f"links {w('dq', zeichen=False, zwischen=('term',), term='abs(x-1)', a=0.99, b=1)}, rechts {w('dq', zeichen=False, zwischen=('term',), term='abs(x-1)', a=1, b=1.01)} — bei jeder Vergrößerung "
                            "bleibt der Knick; es gibt keinen gemeinsamen Grenzwert."])),
               [diagnose(S, "sec-ableitung", "beim Knick einen Mittelwert der beiden Steigungen als Ableitung genommen", "Achtung — ein Knick")],
               feld_min=12))
    # 3 Sachzusammenhang
    V = "-0.5*t**2+6*t+10"
    Vx = V.replace("t", "x")
    a.append(A(3, "Änderungsraten im Sachzusammenhang", "sec-sachzusammenhang",
               f"<p>Ein Becken enthält nach t Stunden {fn(Vx, '−0,5t² + 6t + 10', 'V(t)', 't')} Kubikmeter Wasser (0 ≤ t ≤ 6).</p>"
               + teile(["Um wie viel ändert sich die Wassermenge in den ersten 2 Stunden?",
                        "Wie groß ist die mittlere Änderungsrate in den ersten 2 Stunden (mit Einheit)?",
                        "Bestimme die momentane Änderungsrate nach 2 Stunden und deute sie.",
                        "Michael: „Nach 2 Stunden sind 4 m³ im Becken.“ Was hat er verwechselt?"], spalten=2),
               lsg(teile([f"V(2) − V(0) {w('diff', term=Vx, a=0, b=2, einheit='m³')}",
                          f"(V(2) − V(0)) : 2 {w('dq', term=Vx, a=0, b=2, einheit='m³/h')}",
                          f"V′(2) {w('abl', term=Vx, abl='-x+6', x=2, einheit='m³/h')}: In diesem Moment fließen 4 m³ pro Stunde zu.",
                          f"Rate und Menge: Im Becken sind V(2) {w('wert', term=Vx, x=2, einheit='m³')}."], spalten=2)),
               [diagnose(S, "sec-sachzusammenhang", "die momentane Änderungsrate als Menge gedeutet oder die Einheit m³/h vergessen",
                         "Achtung — eine Rate ist keine Menge")],
               feld_min=12))
    # 4 grafisch differenzieren
    f4 = "x**3/3-x"
    bild4 = lambda loes: koordinaten(-2.5, 2.5, -2, 3, terme=[("x**2-1", ROT, "fstrich")] if loes else [], leer=not loes,
                                     breite=60, hoehe=34, dx=1, dy=1)
    oben = koordinaten(-2.5, 2.5, -2, 2, terme=[(f4, BLAU, "f")], breite=60, hoehe=30, dx=1, dy=1)
    a.append(A(4, "Grafisches Differenzieren", "sec-grafisch",
               neben(f"<p>Oben ist der Graph von {fn(f4, bruch('1', '3') + 'x³ − x', 'f(x)')} gezeichnet.</p>"
                     + teile(["Wo hat f waagerechte Tangenten? Was gilt dort für f′?",
                              "Wo ist f′ negativ, wo positiv?",
                              "Lies die Steigung an der Stelle 0 ab (Steigungsdreieck).",
                              "Skizziere den Graphen von f′ in das untere Koordinatensystem."]),
                     figur(oben) + figur(bild4(False))),
               lsg(neben(teile([f"bei x = −1 und x = 1 (Hoch- und Tiefpunkt): f′(−1) {w('abl', term=f4, abl='x**2-1', x=-1)}, "
                                f"f′(1) {w('abl', term=f4, abl='x**2-1', x=1)}",
                                "f′ &lt; 0 zwischen −1 und 1 (f fällt), f′ &gt; 0 außerhalb (f steigt).",
                                f"f′(0) {w('abl', term=f4, abl='x**2-1', x=0)}",
                                "Eine nach oben geöffnete Parabel durch (−1 | 0), (0 | −1), (1 | 0)."]),
                         figur(bild4(True)))),
               [diagnose(S, "sec-grafisch", "den Graphen von f′ wie f gezeichnet (Hochpunkt von f als Hochpunkt von f′)", "Achtung — f′ ist nicht f")],
               feld_min=8, seite=2))
    # 5 Potenz-, Faktor- und Summenregel
    aufg5 = [("x**7", "x<sup>7</sup>", "7*x**6", "7x<sup>6</sup>", "f"),
             ("x**-3", bruch("1", "x³"), "-3*x**-4", "−3x<sup>−4</sup> = −" + bruch("3", "x<sup>4</sup>"), "g"),
             ("sqrt(x)", "√x", "0.5*x**-0.5", bruch("1", "2√x"), "h"),
             ("4*x**3-5*x**2+2*x-9", "4x³ − 5x² + 2x − 9", "12*x**2-10*x+2", "12x² − 10x + 2", "k")]
    a.append(A(5, "Potenzregel, Faktor- und Summenregel", ["sec-potenz", "sec-regeln"],
               "<p>Bilde die Ableitung. Schreibe Brüche und Wurzeln zuerst als Potenzen.</p>"
               + teile([fn(t_, anz, f"{n}(x)") for t_, anz, _, _, n in aufg5], spalten=4)
               + teile([f"Berechne k′(2)."], ab="e"),
               lsg(teile([abl_gl(t_, d, danz, n) for t_, _, d, danz, n in aufg5], spalten=2)
                   + teile([f"k′(2) {w('abl', term=aufg5[3][0], abl=aufg5[3][2], x=2)}"], ab="e")),
               [diagnose(S, "sec-potenz", "bei negativen Exponenten „minus 1“ falsch gerechnet (x<sup>−3</sup> → −3x<sup>−2</sup>)",
                         "Achtung — „Exponent nach vorn"),
                diagnose(S, "sec-regeln", "die Konstante −9 abgeleitet stehen gelassen oder den Faktor 4 weggelassen", "Achtung — Faktor bleibt")],
               feld_min=12, seite=2))
    # 6 Produktregel und Regeln kombinieren
    p1, p2, p3 = "(x**2+1)*(3*x-2)", "x**2*sqrt(x)", "(x**3-4*x)/x"
    a.append(A(6, "Produktregel und Regeln kombinieren", ["sec-produkt", "sec-kombinieren"],
               teile([f"Leite {fn(p1, '(x² + 1)(3x − 2)', 'f(x)')} mit der Produktregel ab und prüfe durch Ausmultiplizieren.",
                      f"Leite {fn(p2, 'x² · √x', 'g(x)')} ab.",
                      f"Johannes leitet {fn(p3, bruch('x³ − 4x', 'x'), 'h(x)')} „oben und unten“ ab und erhält 3x² − 4. "
                      "Was ist falsch? Gib h′(x) für x ≠ 0 richtig an."]),
               lsg(teile([f"{abl_gl(p1, '2*x*(3*x-2)+3*(x**2+1)', '2x(3x − 2) + 3(x² + 1)')} = 9x² − 4x + 3; ausmultipliziert "
                          f"{gl('abl', '3*x**3-2*x**2+3*x-2', '3x³ − 2x² + 3x − 2', '9*x**2-4*x+3', '9x² − 4x + 3', '({l})′ = {r}')} ✓",
                          f"{abl_gl(p2, '2*x*sqrt(x)+x**2/(2*sqrt(x))', '2x√x + ' + bruch('x²', '2√x'), 'g')} = 2,5x√x",
                          f"Ein Bruch ist kein Produkt — erst kürzen: {gl('gleich', p3, 'h(x)', 'x**2-4', 'x² − 4', 'h(x) = {r}')}, "
                          f"{abl_gl('x**2-4', '2*x', '2x', 'h')}."])),
               [diagnose(S, "sec-produkt", "faktorweise abgeleitet: (x² + 1)′ · (3x − 2)′ = 6x", "Achtung — nicht faktorweise"),
                diagnose(S, "sec-kombinieren", "einen Bruch „oben und unten“ abgeleitet", "Achtung — einen Bruch")],
               feld_min=12, seite=2))
    # 7 Tangente, Normale, Winkel
    f7, d7 = "0.25*x**2-x", "0.5*x-1"
    bild7 = lambda loes: koordinaten(-1, 7, -2, 5, terme=[(f7, BLAU, "f")], breite=56, hoehe=38, dx=1, dy=1,
                                     geraden=[(1, 4, 0, GRUEN, "tangente"), (-1, 4, 0, VIOLETT, "normale")] if loes else [])
    a.append(A(7, "Tangente, Normale und Winkel", "sec-tangente",
               neben(f"<p>Gegeben ist {fn(f7, '0,25x² − x', 'f(x)')}.</p>"
                     + teile(["Bestimme die Gleichungen der Tangente und der Normale im Punkt P(4 | 0).",
                              "Unter welchem Winkel schneidet der Graph die x-Achse bei 4?",
                              "In welchem Punkt hat der Graph die Steigung 2?"]),
                     figur(bild7(False))),
               lsg(neben(teile([f"{abl_gl(f7, d7, '0,5x − 1')}, m = f′(4) {w('abl', term=f7, abl=d7, x=4)}: "
                                f"{gl('tangente', f7, '', 'x-4', 'x − 4', 't(x) = {r}', stellen=[4])}; Normale mit m = −1 : 1: "
                                f"{gl('normale', f7, '', '-x+4', '−x + 4', 'n(x) = {r}', stellen=[4])}",
                                f"tan α = 1: α {w('winkel', term=f7, abl=d7, x=4, stellen=1)}°",
                                f"0,5x − 1 = 2 ⟹ x {w('stelle_mit_steigung', term=f7, abl=d7, m=2, lo=0, hi=10)}, P(6 | {w('wert', zeichen=False, term=f7, x=6)})"]),
                         figur(bild7(True)))),
               [diagnose(S, "sec-tangente", "für die Normale nur das Vorzeichen umgedreht (bei m = 2 also −2 statt −1 : 2)",
                         "Achtung — negativer Kehrwert")],
               feld_min=12, seite=2))
    # 8 Differenzierbarkeit und ganzrationale Funktionen
    a.append(A(8, "Differenzierbarkeit und ganzrationale Funktionen", ["sec-differenzierbar", "sec-ganzrational"],
               teile([f"{fn('x**2', 'x²', 'f(x)')} für x ≤ 1, f(x) = 2x − 1 für x &gt; 1; g(x) = x² für x ≤ 1, g(x) = 3x − 2 für x &gt; 1. "
                      "Beide sind stetig. Welche ist an der Stelle 1 differenzierbar?",
                      f"Gib Grad, Verhalten für x → ±∞ und Symmetrie an: {fn('-2*x**3+4*x', '−2x³ + 4x', 'p(x)')}, "
                      f"{fn('x**4-3*x**2+1', 'x⁴ − 3x² + 1', 'q(x)')}, {fn('x**3+x+1', 'x³ + x + 1', 'r(x)')}."]),
               lsg(teile([f"Von links hat x² bei 1 die Steigung {w('abl', zeichen=False, term='x**2', abl='2*x', x=1)}. f: rechts 2 — gleich, f ist "
                          "differenzierbar. g: rechts 3 ≠ 2 — ein Knick, nicht differenzierbar.",
                          f"p: Grad 3, p(x) → −∞ für x → ∞, → +∞ für x → −∞; {gl('gleich', '-2*(-x)**3+4*(-x)', '−2(−x)³ + 4(−x)', '-(-2*x**3+4*x)', '2x³ − 4x', 'p(−x) = {l} = {r} = −p(x)')}: "
                          "punktsymmetrisch zum Ursprung. q: Grad 4, → +∞ auf beiden Seiten; nur gerade Exponenten: achsensymmetrisch. "
                          "r: Grad 3; das Absolutglied 1 hat den Exponenten 0 (gerade) — gemischt, keine Symmetrie: "
                          f"{gl('gleich', '(-x)**3+(-x)+1', 'r(−x)', '-x**3-x+1', '−x³ − x + 1', 'r(−x) = {r}')}."])),
               [diagnose(S, "sec-differenzierbar", "aus der Stetigkeit auf die Differenzierbarkeit geschlossen"),
                diagnose(S, "sec-ganzrational", "das Absolutglied bei der Symmetrie übersehen", "Achtung — das Absolutglied")],
               feld_min=12, seite=3))
    # 9 Verschieben, strecken, spiegeln
    g9 = "-2*(x-3)**2+1"
    bild9 = lambda loes: koordinaten(-1, 6, -4, 5, terme=[("x**2", GRAU, "f")] + ([(g9, BLAU, "g")] if loes else []), breite=54, hoehe=36,
                                     dx=1, dy=1, punkte=[(3, 1, BLAU, "S")] if loes else [])
    a.append(A(9, "Graphen verschieben, strecken und spiegeln", "sec-verschieben",
               neben(teile([f"Wie entsteht der Graph von {fn(g9, '−2(x − 3)² + 1', 'g(x)')} aus der Normalparabel? Gib die Schritte in "
                            "einer passenden Reihenfolge an, den Scheitelpunkt, und zeichne g ein.",
                            "Wie entsteht h(x) = (x + 2)³ − 1 aus x³?"]),
                     figur(bild9(False))),
               lsg(neben(teile(["3 nach rechts (x − 3), mit 2 strecken und an der x-Achse spiegeln (−2), 1 nach oben (+ 1). "
                                f"Scheitelpunkt S(3 | {w('wert', zeichen=False, term=g9, x=3)}); g(4) {w('wert', term=g9, x=4)}.",
                                "2 nach links (in der Klammer + 2!), 1 nach unten."]),
                         figur(bild9(True)))),
               [diagnose(S, "sec-verschieben", "(x + 2) als Verschiebung nach rechts gelesen", "Achtung — in der Klammer")],
               feld_min=10, seite=3))
    # 10 Nullstellen und Polynomdivision
    n1 = "x**3-3*x**2-6*x+8"
    a.append(A(10, "Nullstellen und Polynomdivision", ["sec-nullstellen", "sec-polynomdivision"],
               teile([f"{fn(n1, 'x³ − 3x² − 6x + 8', 'f(x)')}: Rate eine Nullstelle, spalte sie mit der Polynomdivision ab und bestimme "
                      "alle Nullstellen.",
                      f"{fn('x**4-5*x**2+4', 'x⁴ − 5x² + 4', 'g(x)')}: Bestimme alle Nullstellen mit der Substitution z = x².",
                      f"{fn('x**3-7*x+6', 'x³ − 7x + 6', 'k(x)')} hat die Nullstelle 1. Dividiere durch (x − 1).",
                      f"Gib die Nullstellen von {fn('x*(x-2)**2', 'x(x − 2)²', 'p(x)')} mit Vielfachheit an. Wo berührt der Graph die x-Achse?"],
                     spalten=2),
               lsg(teile([f"f(1) {w('wert', term=n1, x=1)}; {gl('gleich', n1, 'f(x)', '(x-1)*(x**2-2*x-8)', '(x − 1)(x² − 2x − 8)', 'f(x) = {r}')}; "
                          f"Nullstellen {w('nullstelle', zeichen=False, term=n1, lo=-3, hi=0)}, 1 und {w('nullstelle', zeichen=False, term=n1, lo=3, hi=5)}",
                          "z² − 5z + 4 = 0: z = 1 oder z = 4; Rücksubstitution x² = 1, x² = 4: "
                          f"x = ±1, ±2 (g(2) {w('wert', term='x**4-5*x**2+4', x=2)})",
                          f"(x³ + 0x² − 7x + 6) : (x − 1) = x² + x − 6: {gl('gleich', 'x**3-7*x+6', 'k(x)', '(x-1)*(x+3)*(x-2)', '(x − 1)(x + 3)(x − 2)', 'k(x) = {r}')}",
                          "0 einfach (Vorzeichenwechsel), 2 doppelt: Dort berührt der Graph die x-Achse."], spalten=2)),
               [diagnose(S, "sec-nullstellen", "nach z = 1, z = 4 aufgehört", "Achtung — Rücksubstitution"),
                diagnose(S, "sec-polynomdivision", "das fehlende x² nicht als 0x² mitgeschrieben", "Achtung — fehlende Potenzen")],
               feld_min=14, seite=3))
    # 11 Monotonie und Extrempunkte, Stolperstelle
    f11 = "x**3-3*x**2"
    bild11 = koordinaten(-2.5, 2, -10, 4, terme=[("x**3", BLAU, "f")], geraden=[(3, 1, 1, GRUEN, "tangente")], breite=48, hoehe=34, dx=1, dy=2,
                         punkte=[(1, 1, GRUEN, "B", False, "ru"), (-2, -8, ROT, "S", False, "ru")])
    a.append(A(11, "Monotonie, Hoch- und Tiefpunkte", ["sec-monotonie", "sec-stolperstelle"],
               teile([f"Bestimme mit f′ die Monotonieintervalle und die Extrempunkte von {fn(f11, 'x³ − 3x²', 'f(x)')}. Nenne für den "
                      "Hochpunkt Extremstelle, Extremwert und Extrempunkt.",
                      "Bei g(x) = x³ + 1 ist g′(0) = 0. Hat g bei 0 einen Extrempunkt?",
                      "Die Tangente an y = x³ im Punkt B(1 | 1) — berührt sie den Graphen nur dort?"]),
               lsg(neben(teile([f"{abl_gl(f11, '3*x**2-6*x', '3x² − 6x = 3x(x − 2)')}: Vorzeichen + | − | + mit Wechseln bei 0 und 2. "
                                "f steigt auf ]−∞; 0], fällt auf [0; 2], steigt auf [2; ∞[. "
                                f"Hochpunkt: Extremstelle 0, Extremwert {w('extremwert', zeichen=False, term=f11, abl='3*x**2-6*x', lo=-1, hi=1)}, H(0 | 0); "
                                f"Tiefpunkt T(2 | {w('extremwert', zeichen=False, term=f11, abl='3*x**2-6*x', lo=1, hi=3)}).",
                                "Nein: g′(x) = 3x² ≥ 0 wechselt bei 0 das Vorzeichen nicht — ein Sattelpunkt.",
                                f"{gl('tangente', 'x**3', '', '3*x-2', '3x − 2', 't(x) = {r}', stellen=[1])}; x³ = 3x − 2 ⟺ (x − 1)²(x + 2) = 0: "
                                f"Sie schneidet den Graphen noch bei x {w('nullstelle', zwischen=('term',), term='x**3-3*x+2', lo=-3, hi=-1)}."]),
                         figur(bild11))),
               [diagnose(S, "sec-monotonie", "aus f′(x) = 0 allein auf einen Extrempunkt geschlossen", "Achtung — f′(x) = 0"),
                diagnose(S, "sec-stolperstelle", "„Tangente berührt nur in einem Punkt“ wie beim Kreis angenommen", "Achtung — die Kreistangente")],
               feld_min=12, seite=3))
    # Finde den Fehler
    a.append(A(12, "Finde den Fehler", ["sec-regeln", "sec-produkt", "sec-tangente", "sec-verschieben"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([falsch("abl", "3*x**4+5", "3x⁴ + 5", "12*x**3+5", "12x³ + 5", "({l})′ = {r}"),
                               falsch("abl", "x**2*x**3", "x² · x³", "6*x**3", "2x · 3x² = 6x³", "({l})′ = {r}"),
                               f"Die Tangente an f bei x₀ hat die Steigung 2, also hat die Normale die Steigung "
                               f"{fw('rechnung', ('rechnung', {'ausdruck': '-1/2'}), zeichen=False, ausdruck='-2')}.",
                               "g(x) = (x + 2)² entsteht aus x² durch Verschieben um 2 nach rechts."]),
               lsg(fehler_teile([gl("abl", "3*x**4+5", "3x⁴ + 5", "12*x**3", "12x³", "({l})′ = {r}") + " — der Summand 5 fällt weg.",
                                 gl("abl", "x**2*x**3", "x² · x³", "5*x**4", "2x · x³ + x² · 3x² = 5x⁴", "({l})′ = {r}") + " — Produktregel.",
                                 f"negativer Kehrwert: m<sub>n</sub> = −1 : 2 {w('rechnung', ausdruck='-1/2')}",
                                 "um 2 nach links: In der Klammer wirkt die Verschiebung umgekehrt."])),
               [diagnose(S, "sec-regeln", "Summand abgeleitet stehen gelassen"),
                diagnose(S, "sec-produkt", "faktorweise abgeleitet"),
                diagnose(S, "sec-tangente", "Kehrwert vergessen"),
                diagnose(S, "sec-verschieben", "Richtung der Verschiebung")],
               feld_min=12, seite=3, fehler=True))
    return S, a


# ---------- Thema 2.2: Ableitung weiterer Funktionen ----------

def e_(exp_):
    return f"e<sup>{exp_}</sup>"


def blatt22():
    S = Seite("2.2")
    a = []
    # 1 Exponentialfunktionen, e^(kx)
    abl1 = [("4*exp(-0.5*x)", "4" + e_("−0,5x"), "-2*exp(-0.5*x)", "−2" + e_("−0,5x"), "g"),
            ("exp(3*x)+x**3", e_("3x") + " + x³", "3*exp(3*x)+3*x**2", "3" + e_("3x") + " + 3x²", "h")]
    a.append(A(1, "Exponentialfunktionen ableiten", ["sec-e", "sec-ex"],
               teile([f"Für {fn('3**x', '3<sup>x</sup>', 'f(x)')} ist f′(x) = c₃ · 3<sup>x</sup> mit c₃ = f′(0). Nähere c₃ mit h = 0,001 an und "
                      "berechne damit die Steigung an der Stelle 2.",
                      "Simone schreibt (3<sup>x</sup>)′ = x · 3<sup>x − 1</sup>. Was ist falsch?",
                      "Leite ab: " + ", ".join(fn(t_, anz, f"{n}(x)") for t_, anz, _, _, n in abl1) + "."]),
               lsg(teile([f"c₃ ≈ (3<sup>0,001</sup> − 1) : 0,001 {w('rechnung', ausdruck='(3**0.001-1)/0.001')} (genau ln 3 {w('rechnung', ausdruck='log(3)')}); "
                          f"f′(2) {w('abl', term='3**x', abl='log(3)*3**x', x=2)}",
                          "Die Potenzregel gilt nur, wenn x die Basis ist. Bei 3<sup>x</sup> steht x im Exponenten.",
                          "; ".join(abl_gl(t_, d, danz, n) for t_, _, d, danz, n in abl1) + " — der Faktor k gehört dazu."])),
               [diagnose(S, "sec-e", "die Potenzregel auf b<sup>x</sup> angewandt", "Achtung — die Potenzregel"),
                diagnose(S, "sec-ex", "(e<sup>kx</sup>)′ = e<sup>kx</sup> ohne den Faktor k", "Achtung — der Faktor k")],
               feld_min=13))
    # 2 Gleichungen mit ln
    a.append(A(2, "Gleichungen mit e lösen", "sec-ln",
               teile(["Ein Bestand wächst nach N(t) = 50 · " + e_("0,2t") + ". Wann hat er sich verdreifacht?",
                      "Löse 2" + e_("3x") + " − 10 = 0.",
                      e_("x") + " = −1 und ln(2 + 3) = ln 2 + ln 3 — was stimmt hier nicht?",
                      "Schreibe f(x) = 4 · 1,5<sup>x</sup> in der Form a · " + e_("kx") + "."], spalten=2),
               lsg(teile([f"" + e_("0,2t") + f" = 3 ⟹ t = ln 3 : 0,2 {w('nullstelle', zwischen=('term',), term='50*exp(0.2*x)-150', lo=0, hi=10)}",
                          f"" + e_("3x") + f" = 5 ⟹ x = ln 5 : 3 {w('nullstelle', zwischen=('term',), term='2*exp(3*x)-10', lo=0, hi=2)}",
                          "e<sup>x</sup> ist immer positiv: keine Lösung. ln(2 + 3) = ln 5, aber ln 2 + ln 3 = ln 6.",
                          f"{gl('gleich', '4*1.5**x', '4 · 1,5<sup>x</sup>', '4*exp(x*log(1.5))', '4 · e<sup>x · ln(1,5)</sup>', '{l} = {r}')}, "
                          f"k = ln 1,5 {w('rechnung', ausdruck='log(1.5)')}"], spalten=2)),
               [diagnose(S, "sec-ln", "ln(a + b) = ln a + ln b gerechnet oder e<sup>x</sup> = −1 „gelöst“", "Achtung — drei typische Fehler")],
               feld_min=12))
    # 3 Produkte mit e-Funktionen
    f3, d3, dd3 = "x**2*exp(-2*x)", "(2*x-2*x**2)*exp(-2*x)", "(4*x**2-8*x+2)*exp(-2*x)"
    a.append(A(3, "Produkte mit e-Funktionen", "sec-produkt-e",
               teile([f"Bilde f′ und f″ für {fn(f3, 'x² · ' + e_('−2x'), 'f(x)')} und klammere den e-Faktor aus.",
                      "Wo hat f′ Nullstellen? Warum darf man dafür nur die Klammer betrachten?",
                      "Vergleiche den Grad der Polynome in f, f′ und f″. Was wäre bei einer ganzrationalen Funktion anders?"]),
               lsg(teile([f"{abl_gl(f3, d3, '(2x − 2x²) · ' + e_('−2x'))}, {gl('abl', d3, '', dd3, '(4x² − 8x + 2) · ' + e_('−2x'), 'f″(x) = {r}')}",
                          "2x(1 − x) = 0: x = 0 oder x = 1 — der e-Faktor ist nie 0.",
                          "Grad 2 in allen drei: Der Grad bleibt, der e-Faktor bleibt. Bei einem Polynom wird der Grad mit jeder Ableitung kleiner."])),
               [diagnose(S, "sec-produkt-e", "faktorweise abgeleitet oder beim Ableiten den e-Faktor verloren", "Achtung — der Unterschied")],
               feld_min=12))
    # 4 LK: Sinus, Kosinus, Kettenregel
    abl4 = [("3*sin(x)-2*cos(x)", "3 sin(x) − 2 cos(x)", "3*cos(x)+2*sin(x)", "3 cos(x) + 2 sin(x)", "f"),
            ("(2*x+1)**5", "(2x + 1)<sup>5</sup>", "10*(2*x+1)**4", "5(2x + 1)<sup>4</sup> · 2 = 10(2x + 1)<sup>4</sup>", "g"),
            ("exp(x**2)", e_("x²"), "2*x*exp(x**2)", "2x · " + e_("x²"), "h"),
            ("sin(3*x)", "sin(3x)", "3*cos(3*x)", "3 cos(3x)", "k")]
    a.append(A(4, "Sinus, Kosinus und die Kettenregel", ["sec-sinus", "sec-kette"],
               teile(["Leite ab: " + ", ".join(fn(t_, anz, f"{n}(x)") for t_, anz, _, _, n in abl4) + ".",
                      "Berechne f′(π/3). Worauf muss der Taschenrechner stehen?"]),
               lsg(teile(["; ".join(abl_gl(t_, d, danz, n) for t_, _, d, danz, n in abl4),
                          f"f′(π/3) = 3 · 0,5 + 2 · √3/2 {w('abl', term=abl4[0][0], abl=abl4[0][2], x=math.pi / 3)} — im Bogenmaß (RAD)."])),
               [diagnose(S, "sec-sinus", "im Gradmaß gerechnet", "Achtung — nur im Bogenmaß"),
                diagnose(S, "sec-kette", "die innere Ableitung (2, 2x, 3) vergessen", "Achtung — die innere Ableitung")],
               feld_min=12))
    # 5 LK: Quotientenregel, ln
    abl5 = [("(2*x-1)/(x+1)", bruch("2x − 1", "x + 1"), "3/(x+1)**2", bruch("2(x + 1) − (2x − 1) · 1", "(x + 1)²") + " = " + bruch("3", "(x + 1)²"), "f"),
            ("log(x**2+4)", "ln(x² + 4)", "2*x/(x**2+4)", bruch("2x", "x² + 4"), "g"),
            ("log(5*x)", "ln(5x)", "1/x", bruch("5", "5x") + " = " + bruch("1", "x"), "k")]
    a.append(A(5, "Quotientenregel und Logarithmusfunktion", ["sec-quotient", "sec-lnfunktion"],
               teile(["Leite ab: " + ", ".join(fn(t_, anz, f"{n}(x)") for t_, anz, _, _, n in abl5) + ".",
                      f"Gib den Definitionsbereich von {fn('log(x-3)', 'ln(x − 3)', 'h(x)')} und h′(x) an."]),
               lsg(teile(["; ".join(abl_gl(t_, d, danz, n) for t_, _, d, danz, n in abl5),
                          f"x − 3 &gt; 0, also x &gt; 3; {gl('abl', 'log(x-3)', '', '1/(x-3)', bruch('1', 'x − 3'), 'h′(x) = {r}', stellen=[3.4, 4.2, 5.9])}"])),
               [diagnose(S, "sec-quotient", "u · v′ − u′ · v im Zähler oder v statt v² im Nenner", "Achtung — Reihenfolge"),
                diagnose(S, "sec-lnfunktion", "den Definitionsbereich nicht bestimmt oder (ln 5x)′ = 1/(5x)", "Achtung — Definitionsbereich")],
               feld_min=11, seite=2))
    # 6 Verhalten für x → ±∞
    f6 = "x**3*exp(-x)"
    a.append(A(6, "Verhalten für x → ±∞", "sec-verhalten",
               teile([f"Untersuche {fn(f6, 'x³ · ' + e_('−x'), 'f(x)')} für x → ∞ und x → −∞. Berechne f(10) und f(20).",
                      f"Und {fn('(x**2-4)*exp(0.5*x)', '(x² − 4) · ' + e_('0,5x'), 'g(x)')}?"]),
               lsg(neben(teile([f"x → ∞: e<sup>−x</sup> → 0 setzt sich gegen x³ durch, f(x) → 0: f(10) {w('wert', term=f6, x=10)}, "
                                f"f(20) {w('wert', term=f6, x=20, stellen=7)}. x → −∞: x³ → −∞, e<sup>−x</sup> → ∞, f(x) → −∞.",
                                "x → −∞: g(x) → 0 (e-Faktor gegen 0); x → ∞: g(x) → ∞ — das Polynom bestimmt nur das Vorzeichen."]),
                         figur(koordinaten(-1, 12, -2, 2, terme=[(f6, BLAU, "f")], breite=56, hoehe=28, dx=1, dy=1)))),
               [diagnose(S, "sec-verhalten", "die höchste Potenz des Polynoms entscheiden lassen", "Achtung — anders als bei ganzrationalen")],
               feld_min=11, seite=2))
    # 7 LK: Symmetrie und Periode
    a.append(A(7, "Symmetrie und Periodizität", "sec-symmetrie",
               teile([f"Untersuche auf Symmetrie: {fn('x**2*cos(x)', 'x² · cos(x)', 'f(x)')}, {fn('x*exp(-x**2)', 'x · ' + e_('−x²'), 'g(x)')}, "
                      f"{fn('exp(2*x)', e_('2x'), 'h(x)')}.",
                      "Welche Periode hat k(x) = sin(2x)? Weise sie nach."]),
               lsg(teile([f"{gl('gleich', '(-x)**2*cos(-x)', '(−x)² · cos(−x)', 'x**2*cos(x)', 'x² · cos(x)', 'f(−x) = {l} = {r}')} = f(x): achsensymmetrisch; "
                          f"{gl('gleich', '(-x)*exp(-(-x)**2)', '(−x) · ' + e_('−(−x)²'), '-x*exp(-x**2)', '−x · ' + e_('−x²'), 'g(−x) = {l} = {r}')} = −g(x): punktsymmetrisch; "
                          "h(−x) = e<sup>−2x</sup> ist weder h(x) noch −h(x) — keine Symmetrie, obwohl 2 gerade ist.",
                          f"p = π: {gl('gleich', 'sin(2*(x+pi))', 'sin(2(x + π))', 'sin(2*x)', 'sin(2x)', '{l} = sin(2x + 2π) = {r}')}"])),
               [diagnose(S, "sec-symmetrie", "Symmetrie am Graphen „gesehen“ oder aus geraden Zahlen im Exponenten geschlossen",
                         "Achtung — Symmetrie wird")],
               feld_min=10, seite=2))
    # 8 Nullstellen
    a.append(A(8, "Nullstellen mit dem Satz vom Nullprodukt", "sec-nullstellen",
               teile([f"{fn('(x**2-2*x)*exp(0.5*x)', '(x² − 2x) · ' + e_('0,5x'))} = 0", "2" + e_("x") + " − 8 = 0",
                      "x · " + e_("x") + " = 3x"], spalten=3),
               lsg(teile(["x(x − 2) = 0, der e-Faktor ist nie 0: x = 0 oder x = 2",
                          f"" + e_("x") + f" = 4, x = ln 4 {w('nullstelle', zwischen=('term',), term='2*exp(x)-8', lo=0, hi=3)}",
                          f"x(" + e_("x") + f" − 3) = 0: x = 0 oder x = ln 3 {w('nullstelle', zwischen=('term',), term='x*exp(x)-3*x', lo=0.5, hi=2)} — nicht durch x teilen!"],
                         spalten=1)),
               [diagnose(S, "sec-nullstellen", "durch x geteilt und die Lösung 0 verloren", "Achtung — nicht durch etwas teilen")],
               feld_min=10, seite=2))
    # 9 Monotonie und Wachstum
    f9, d9 = "(x-2)*exp(x)", "(x-1)*exp(x)"
    N = "200*exp(0.25*x)"
    a.append(A(9, "Extrempunkte und Wachstum", ["sec-monotonie", "sec-wachstum"],
               teile([f"Bestimme Monotonie und Extrempunkt von {fn(f9, '(x − 2) · ' + e_('x'), 'f(x)')}. Wie viele Extrempunkte kann eine "
                      "Funktion p(x) · e<sup>x</sup> mit einem Polynom p vom Grad 2 höchstens haben?",
                      f"Eine Kultur wächst nach {fn(N, '200 · ' + e_('0,25t'), 'N(t)', 't')} (t in Stunden). Berechne N′(4) und den Zuwachs "
                      "N(5) − N(4). Warum sind beide verschieden? Bestimme die Verdopplungszeit."]),
               lsg(teile([f"{abl_gl(f9, d9, '(x − 1) · ' + e_('x'))}: Vorzeichenwechsel − → + bei 1: f fällt auf ]−∞; 1], steigt auf [1; ∞[; "
                          f"T(1 | {w('extremwert', zeichen=False, term=f9, abl=d9, lo=0, hi=2)}). Höchstens 2 — so viele, wie die Klammer Nullstellen hat.",
                          f"N′(4) {w('abl', term=N, abl='50*exp(0.25*x)', x=4)} pro Stunde, aber N(5) − N(4) {w('diff', term=N, a=4, b=5)}: Die Rate "
                          f"wächst während der Stunde weiter. Verdopplungszeit ln 2 : 0,25 {w('nullstelle', zwischen=('term',), term=N + '-400', lo=0, hi=10)} h."])),
               [diagnose(S, "sec-monotonie", "die Nullstellen von f′ im e-Faktor gesucht oder mehr Extrempunkte erwartet, als die Klammer hergibt",
                         "Achtung — der Unterschied"),
                diagnose(S, "sec-wachstum", "die momentane Rate als Zuwachs in der nächsten Stunde genommen", "Achtung — Rate ist nicht")],
               feld_min=12, seite=3))
    # 10 LK: Regeln kombinieren, Fehler finden
    a.append(A(10, "Regeln kombinieren — Fehler finden", "sec-kombinieren",
               "<p>Welche Regel kommt zuerst? Prüfe die Rechnungen und stelle richtig.</p>"
               + teile([falsch("abl", "cos(2*x)", "cos(2x)", "2*sin(2*x)", "2 sin(2x)", "({l})′ = {r}"),
                        falsch("abl", "x*exp(3*x)", "x · " + e_("3x"), "3*exp(3*x)", "3" + e_("3x"), "({l})′ = {r}"),
                        falsch("abl", "(x**2+1)**3", "(x² + 1)³", "3*(x**2+1)**2", "3(x² + 1)²", "({l})′ = {r}")]),
               lsg(teile([gl("abl", "cos(2*x)", "cos(2x)", "-2*sin(2*x)", "−sin(2x) · 2", "({l})′ = {r}") + " — Kettenregel, und (cos)′ = −sin.",
                          gl("abl", "x*exp(3*x)", "x · " + e_("3x"), "(1+3*x)*exp(3*x)", "(1 + 3x) · " + e_("3x"), "({l})′ = {r}") + " — zuerst die Produktregel.",
                          gl("abl", "(x**2+1)**3", "(x² + 1)³", "6*x*(x**2+1)**2", "3(x² + 1)² · 2x", "({l})′ = {r}") + " — die innere Ableitung 2x fehlte."])),
               [diagnose(S, "sec-kombinieren", "beim Kosinus das Minus vergessen", "Achtung — (sin x)′")],
               feld_min=10, seite=3))
    # 11 Stolperstelle
    a.append(A(11, "(e<sup>x</sup>)′ ist nicht x · e<sup>x − 1</sup>", "sec-stolperstelle",
               "<p>Thomas leitet e<sup>x</sup> mit der Potenzregel ab: (e<sup>x</sup>)′ = x · e<sup>x − 1</sup>.</p>"
               + teile(["Berechne den Differenzenquotienten von e<sup>x</sup> auf [1; 1,001] und vergleiche mit Thomas’ Wert an der Stelle 1.",
                        "Was behauptet Thomas’ Formel an der Stelle 0? Warum kann das nicht stimmen?"]),
               lsg(teile([f"(e<sup>1,001</sup> − e<sup>1</sup>) : 0,001 {w('dq', zwischen=('term',), term='exp(x)', a=1, b=1.001)} — das ist e ≈ 2,718; Thomas’ Formel gibt 1 · e<sup>0</sup> = 1.",
                          "Steigung 0 — eine waagerechte Tangente, obwohl e<sup>x</sup> streng monoton steigt. Richtig: (e<sup>x</sup>)′ = e<sup>x</sup>, an der Stelle 0 also 1."])),
               [diagnose(S, "sec-stolperstelle", "eine Ableitungsregel benutzt, ohne sie mit dem Differenzenquotienten zu prüfen",
                         "Achtung — der Gegencheck")],
               feld_min=10, seite=3))
    # Finde den Fehler (nur Grundkurs)
    a.append(A(12, "Finde den Fehler", ["sec-ex", "sec-ln", "sec-produkt-e", "sec-nullstellen"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([falsch("abl", "exp(4*x)", e_("4x"), "exp(4*x)", e_("4x"), "({l})′ = {r}"),
                               f"ln(2 + 3) = ln 2 + ln 3 {fw('rechnung', ('rechnung', {'ausdruck': 'log(5)'}), ausdruck='log(2)+log(3)')}",
                               falsch("abl", "x**2*exp(x)", "x² · " + e_("x"), "2*x*exp(x)", "2x · " + e_("x"), "({l})′ = {r}"),
                               "x · e<sup>x</sup> = 2x ⟹ e<sup>x</sup> = 2 ⟹ x = ln 2 — die einzige Lösung."]),
               lsg(fehler_teile([gl("abl", "exp(4*x)", e_("4x"), "4*exp(4*x)", "4" + e_("4x"), "({l})′ = {r}"),
                                 f"ln(2 + 3) = ln 5 {w('rechnung', ausdruck='log(5)')} — ln macht aus Produkten Summen, nicht aus Summen.",
                                 gl("abl", "x**2*exp(x)", "x² · " + e_("x"), "(2*x+x**2)*exp(x)", "(2x + x²) · " + e_("x"), "({l})′ = {r}"),
                                 "x(e<sup>x</sup> − 2) = 0: auch x = 0 ist Lösung."])),
               [diagnose(S, "sec-ex", "den Faktor k vergessen"),
                diagnose(S, "sec-ln", "ln auf eine Summe verteilt"),
                diagnose(S, "sec-produkt-e", "faktorweise abgeleitet"),
                diagnose(S, "sec-nullstellen", "durch x geteilt")],
               feld_min=12, seite=3, fehler=True))
    return S, a


# ---------- Thema 3.1: Funktionsuntersuchung ----------

def blatt31():
    S = Seite("3.1")
    a = []
    f, d1, d2, d3 = "-x**3+3*x**2", "-3*x**2+6*x", "-6*x+6", "-6"
    # 1 Höhere Ableitungen und Krümmung
    a.append(A(1, "Höhere Ableitungen und Krümmung", ["sec-hoehere", "sec-kruemmung"],
               f"<p>Gegeben ist {fn(f, '−x³ + 3x²', 'f(x)')}.</p>"
               + teile(["Bilde f′, f″ und f‴ und berechne f″(2).",
                        "Wo ist der Graph eine Linkskurve, wo eine Rechtskurve?",
                        "Caroline: „Auf ]−∞; 0] fällt f, also ist der Graph dort eine Rechtskurve.“ Was meinst du?"]),
               lsg(teile([f"{abl_gl(f, d1, '−3x² + 6x')}, {gl('abl', d1, '', d2, '−6x + 6', 'f″(x) = {r}')}, "
                          f"{gl('abl', d2, '', d3, '−6', 'f‴(x) = {r}')}; f″(2) {w('abl2', term=f, abl=d1, abl2=d2, x=2)} — nicht f′(2) · f′(2).",
                          "f″(x) &gt; 0 für x &lt; 1: Linkskurve; f″(x) &lt; 0 für x &gt; 1: Rechtskurve.",
                          "Falsch: Für x &lt; 0 fällt f, aber f″ &gt; 0 — die Steigung nimmt zu (von stark negativ zu 0): Linkskurve. "
                          "Krümmung und Monotonie sind verschiedene Fragen."])),
               [diagnose(S, "sec-hoehere", "f″(2) als f′(2) · f′(2) gerechnet", "Achtung — f″ ist nicht"),
                diagnose(S, "sec-kruemmung", "„fällt“ mit „Rechtskurve“ gleichgesetzt", "Achtung — „Linkskurve“")],
               feld_min=12))
    # 2 Extrem- und Wendepunkte
    bild2 = lambda loes: koordinaten(-1.5, 3.5, -2, 6, terme=[(f, BLAU, "f")], breite=52, hoehe=38, dx=1, dy=1, leer=not loes,
                                     punkte=[(0, 0, GRUEN, "T", False, "lu"), (2, 4, GRUEN, "H", False, "ro"), (1, 2, ROT, "W", False, "lo")],
                                     geraden=[(3, 1, 2, ROT, "wendetangente")])
    a.append(A(2, "Extrem- und Wendepunkte", ["sec-extrem2", "sec-wendepunkte"],
               neben(teile(["Bestimme die Extrempunkte von f mit der zweiten Ableitung.",
                            "Bestimme den Wendepunkt und die Gleichung der Wendetangente.",
                            "Zeichne den Graphen mit diesen Punkten.",
                            "Bei g(x) = x⁴ ist g′(0) = 0 und g″(0) = 0. Hat g bei 0 einen Extrempunkt?"]),
                     figur(bild2(False))),
               lsg(neben(teile([f"f′(x) = −3x(x − 2) = 0: x = 0, x = 2. f″(0) {w('abl2', term=f, abl=d1, abl2=d2, x=0)} &gt; 0: "
                                f"T(0 | {w('extremwert', zeichen=False, term=f, abl=d1, lo=-1, hi=1)}); f″(2) {w('abl2', term=f, abl=d1, abl2=d2, x=2)} &lt; 0: "
                                f"H(2 | {w('extremwert', zeichen=False, term=f, abl=d1, lo=1, hi=3)})",
                                f"f″(x) = 0 ⟺ x {w('wendestelle', term=f, abl=d1, abl2=d2, lo=0, hi=2)}, f‴(1) = −6 ≠ 0: "
                                f"W(1 | {w('wendewert', zeichen=False, term=f, abl=d1, abl2=d2, lo=0, hi=2)}); m = f′(1) {w('abl', term=f, abl=d1, x=1)}: "
                                f"{gl('tangente', f, '', '3*x-1', '3x − 1', 't(x) = {r}', stellen=[1])}",
                                "siehe Zeichnung",
                                "Ja, einen Tiefpunkt: g′(x) = 4x³ wechselt bei 0 von − nach +. f″ = 0 entscheidet nichts."]),
                         figur(bild2(True)))),
               [diagnose(S, "sec-extrem2", "aus f″(x<sub>E</sub>) = 0 auf „kein Extrempunkt“ geschlossen", "Achtung — f″(xE) = 0"),
                diagnose(S, "sec-wendepunkte", "f″(x) = 0 schon als Wendestelle genommen, ohne f‴ oder Vorzeichenwechsel", "Achtung — f″(x) = 0 ist nur")],
               feld_min=12))
    # 3 Vollständige Untersuchung
    g, g1, g2 = "0.25*x**4-2*x**2", "x**3-4*x", "3*x**2-4"
    bild3 = lambda loes: koordinaten(-3.5, 3.5, -5, 4, terme=[(g, BLAU, "f")], breite=60, hoehe=40, dx=1, dy=1, leer=not loes,
                                     punkte=[(0, 0, GRUEN, "H", False, "ro"), (-2, -4, GRUEN, "T₁", False, "lu"), (2, -4, GRUEN, "T₂", False, "ru")])
    a.append(A(3, "Die vollständige Funktionsuntersuchung", "sec-schema",
               neben(f"<p>Untersuche {fn(g, '0,25x⁴ − 2x²', 'f(x)')} vollständig: Symmetrie, Verhalten für x → ±∞, Nullstellen, "
                     "Extrem- und Wendepunkte. Zeichne den Graphen.</p>",
                     figur(bild3(False))),
               lsg(neben(teile(["Nur gerade Exponenten: achsensymmetrisch zur y-Achse; f(x) → ∞ für x → ±∞.",
                                f"x²(0,25x² − 2) = 0: x = 0 (doppelt), x = ±√8 {w('nullstelle', term=g, lo=2, hi=3.5, anzeige='±2,8284')}",
                                f"{abl_gl(g, g1, 'x³ − 4x')}, {gl('abl', g1, '', g2, '3x² − 4', 'f″(x) = {r}')}: H(0 | 0), "
                                f"T(±2 | {w('extremwert', zeichen=False, term=g, abl=g1, lo=1, hi=3)})",
                                f"3x² = 4: x {w('wendestelle', term=g, abl=g1, abl2=g2, lo=0.5, hi=1.5, anzeige='±1,1547')}, "
                                f"W(±1,1547 | {w('wendewert', zeichen=False, term=g, abl=g1, abl2=g2, lo=0.5, hi=1.5)})"]),
                         figur(bild3(True)))),
               [diagnose(S, "sec-schema", "Punkte nur vom Rechnerbild abgelesen, die doppelte Nullstelle 0 übersehen",
                         "Achtung — der Taschenrechner-Graph")],
               feld_min=16, gewicht=1.4))
    # 4 Globale Extrema
    h = "x**3-3*x"
    a.append(A(4, "Globale Extrema und Randextrema", "sec-global",
               f"<p>Bestimme den größten und den kleinsten Wert von {fn(h, 'x³ − 3x', 'f(x)')} auf dem Intervall [−2; 3].</p>",
               lsg(f"<p>Innen: f′(x) = 3x² − 3 = 0 ⟹ x = ±1, f(−1) {w('wert', term=h, x=-1)}, f(1) {w('wert', term=h, x=1)}. Ränder: "
                   f"f(−2) {w('wert', term=h, x=-2)}, f(3) {w('wert', term=h, x=3)}. Größter Wert 18 am Rand x = 3 — nicht der Hochpunkt; "
                   "kleinster Wert −2, angenommen bei x = 1 und am Rand x = −2.</p>"),
               [diagnose(S, "sec-global", "den Hochpunkt für das Maximum gehalten, ohne die Ränder zu prüfen", "Achtung — lokal ist nicht global")],
               feld_min=10))
    # 5 Vom Graphen von f′ auf f schließen
    fs = "x**2-2*x-3"
    bild5 = koordinaten(-2.5, 4.5, -5, 5, terme=[(fs, ROT, "fstrich")], breite=56, hoehe=36, dx=1, dy=1)
    a.append(A(5, "Vom Graphen von f′ auf f schließen", "sec-fstrich",
               neben(teile(["Die Zeichnung zeigt den Graphen von <b>f′</b> (nicht von f). Wo steigt f, wo fällt f?",
                            "Wo hat f Hoch- und Tiefpunkte?",
                            "Wo hat f einen Wendepunkt? Wo fällt f am stärksten?",
                            "Michael: „f′ ist bei −2 am größten, also hat f dort einen Hochpunkt.“ Stimmt das?"]),
                     figur(bild5)),
               lsg(teile(["f′ &gt; 0 für x &lt; −1 und x &gt; 3: f steigt; f′ &lt; 0 zwischen −1 und 3: f fällt.",
                          f"Wechsel + → − bei {w('nullstelle', zeichen=False, term=fs, lo=-2, hi=0)}: Hochstelle; − → + bei "
                          f"{w('nullstelle', zeichen=False, term=fs, lo=2, hi=4)}: Tiefstelle.",
                          f"f′ hat bei {w('extremstelle', zeichen=False, term=fs, abl='2*x-2', lo=0, hi=2)} ihren Tiefpunkt: Wendestelle von f; "
                          f"dort fällt f am stärksten (Steigung {w('extremwert', zeichen=False, term=fs, abl='2*x-2', lo=0, hi=2)}).",
                          "Nein: Wo f′ groß ist, steigt f stark. Einen Hochpunkt hat f dort, wo f′ die x-Achse von oben nach unten schneidet (bei −1)."])),
               [diagnose(S, "sec-fstrich", "Hochpunkt von f′ mit Hochpunkt von f verwechselt", "Achtung — den Hochpunkt von f′")],
               feld_min=10, seite=2))
    # 6 Funktionenscharen
    fa, fa1 = "x**3-3*a*x**2", "3*x**2-6*a*x"
    a.append(A(6, "Funktionenscharen und Ortskurven", "sec-scharen",
               f"<p>Gegeben ist die Schar {fn(fa, 'x³ − 3ax²', 'f<sub>a</sub>(x)')} mit a &gt; 0.</p>"
               + teile(["Bestimme die Extrempunkte in Abhängigkeit von a.", "Bestimme die Ortskurve der Tiefpunkte.",
                        "Zeige: Alle Wendepunkte liegen auf der Kurve y = −2x³."]),
               lsg(teile([f"{gl('abl', fa, '', fa1, '3x² − 6ax = 3x(x − 2a)', 'f<sub>a</sub>′(x) = {r}')}: H(0 | 0), T(2a | −4a³) "
                          f"(für a = 1 ist {fn('x**3-3*x**2', 'x³ − 3x²', 'f<sub>1</sub>(x)')}, T(2 | {w('extremwert', zeichen=False, term='x**3-3*x**2', abl='3*x**2-6*x', lo=1, hi=3)}))",
                          f"x = 2a ⟹ a = x/2, y = −4 · (x/2)³: {gl('gleich', '-4*(x/2)**3', '−4 · (x/2)³', '-0.5*x**3', '−0,5x³', 'y = {l} = {r}')} (x &gt; 0)",
                          f"f<sub>a</sub>″(x) = 6x − 6a = 0 ⟹ x = a, W(a | −2a³): {gl('gleich', 'x**3-3*x*x**2', 'x³ − 3x · x²', '-2*x**3', '−2x³', 'mit a = x: y = {l} = {r}')}"])),
               [diagnose(S, "sec-scharen", "beim Ableiten a wie x behandelt ((3ax²)′ = 6ax + 3x²)", "Achtung — beim Ableiten ist a")],
               feld_min=12, seite=2))
    # 7 Steckbrief
    a.append(A(7, "Funktionen aus Eigenschaften bestimmen", "sec-steckbrief",
               "<p>Der Graph einer ganzrationalen Funktion dritten Grades ist punktsymmetrisch zum Ursprung und hat den Tiefpunkt T(1 | −2). "
               "Bestimme die Funktion und mache die Probe.</p>",
               lsg(f"<p>Punktsymmetrisch: f(x) = ax³ + cx. f(1) = −2: a + c = −2; f′(1) = 0: 3a + c = 0 ⟹ a = 1, c = −3: "
                   f"{fn('x**3-3*x', 'x³ − 3x', 'f(x)')}. Probe: f″(1) {w('abl2', term='x**3-3*x', abl='3*x**2-3', abl2='6*x', x=1)} &gt; 0 — wirklich ein Tiefpunkt.</p>"),
               [diagnose(S, "sec-steckbrief", "ohne Probe aufgehört — f′(1) = 0 gilt auch für Hochpunkte", "Achtung — die Gleichungen sind nur")],
               feld_min=10, seite=2))
    # 8 Extremwertproblem
    V = "x*(16-2*x)*(10-2*x)"
    a.append(A(8, "Extremwertprobleme", "sec-optimierung",
               "<p>Aus einem Karton von 16 cm × 10 cm werden an den Ecken Quadrate der Seitenlänge x ausgeschnitten und die Ränder "
               "hochgeklappt. Für welches x ist das Volumen der Schachtel am größten?</p>",
               lsg(f"<p>{fn(V, 'x(16 − 2x)(10 − 2x) = 4x³ − 52x² + 160x', 'V(x)')}, Definitionsbereich 0 &lt; x &lt; 5. V′(x) = 12x² − 104x + 160 = 0 "
                   f"⟹ x = 2 oder x = 20/3 (außerhalb). V″(2) {w('abl2', term=V, abl='12*x**2-104*x+160', abl2='24*x-104', x=2)} &lt; 0: Maximum, "
                   f"V(2) {w('wert', term=V, x=2, einheit='cm³')}. An den Rändern ist V = 0.</p>"),
               [diagnose(S, "sec-optimierung", "x = 20/3 nicht ausgeschlossen oder die Ränder nicht geprüft", "Achtung — Definitionsbereich und Ränder")],
               feld_min=10, seite=2))
    # 9 Newton und Stolperstelle
    nt, nd = "x**3+x-1", "3*x**2+1"
    a.append(A(9, "Newton-Verfahren — und noch eine Stolperstelle", ["sec-newton", "sec-stolperstelle"],
               teile([f"Berechne mit dem Newton-Verfahren x₁, x₂, x₃ für {fn(nt, 'x³ + x − 1', 'f(x)')} mit dem Startwert x₀ = 1.",
                      "Warum scheitert das Verfahren für g(x) = x² − 2 mit dem Startwert 0?",
                      "Bei k(x) = x⁴ ist k″(0) = 0. Hat k bei 0 einen Wendepunkt?"]),
               lsg(teile([f"x₁ {w('newton', term=nt, abl=nd, x0=1, schritte=1)}, x₂ {w('newton', term=nt, abl=nd, x0=1, schritte=2, stellen=6)}, "
                          f"x₃ {w('newton', term=nt, abl=nd, x0=1, schritte=3, stellen=6)} (Nullstelle {w('nullstelle', term=nt, lo=0, hi=1, stellen=6)})",
                          "g′(0) = 0: Die Tangente ist waagerecht und hat keine Nullstelle — man teilte durch 0.",
                          "Nein: k″(x) = 12x² ≥ 0 wechselt das Vorzeichen nicht; f″ = 0 ist nur notwendig. Bei 0 liegt ein Tiefpunkt."])),
               [diagnose(S, "sec-newton", "einen Startwert mit waagerechter Tangente gewählt", "Achtung — Newton kann scheitern"),
                diagnose(S, "sec-stolperstelle", "f″(x) = 0 für hinreichend gehalten", "Achtung — notwendig ist nicht hinreichend")],
               feld_min=10, seite=2))
    # Finde den Fehler
    a.append(A(10, "Finde den Fehler", ["sec-hoehere", "sec-extrem2", "sec-global", "sec-scharen"],
               "<p>Jede Aussage enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([f"{fn('x**3', 'x³', 'f(x)')}: f″(2) = f′(2) · f′(2) {fw('rechnung', ('abl2', {'term': 'x**3', 'abl': '3*x**2', 'abl2': '6*x', 'x': 2}), ausdruck='12*12')}",
                               "f′(0) = 0 und f″(0) = 0, also hat f bei 0 keinen Extrempunkt.",
                               f"H(−1 | 2) ist das globale Maximum von {fn('x**3-3*x', 'x³ − 3x')} auf [−2; 3].",
                               falsch("abl", "3*a**2*x", "3a²x", "6*a*x", "6ax", "({l})′ = {r}")]),
               lsg(fehler_teile([f"f″(x) = 6x, f″(2) {w('abl2', term='x**3', abl='3*x**2', abl2='6*x', x=2)} — erst f′ ableiten, dann einsetzen.",
                                 "f″ = 0 entscheidet nichts (x⁴ hat bei 0 einen Tiefpunkt): Vorzeichenwechsel von f′ prüfen.",
                                 f"Am Rand ist f(3) {w('wert', term=h, x=3)} größer.",
                                 gl("abl", "3*a**2*x", "3a²x", "3*a**2", "3a²", "({l})′ = {r}") + " — a ist eine Zahl."])),
               [diagnose(S, "sec-hoehere", "f″ als Produkt"), diagnose(S, "sec-extrem2", "f″ = 0 als „kein Extrempunkt“"),
                diagnose(S, "sec-global", "Ränder vergessen"), diagnose(S, "sec-scharen", "nach a abgeleitet")],
               feld_min=12, seite=2, fehler=True))
    return S, a


# ---------- Thema 3.2: Funktionsuntersuchung mit e-, ln- und Winkelfunktionen ----------

def blatt32():
    S = Seite("3.2")
    a = []
    # 1 Derselbe Ablauf, zweite Ableitung
    f, d1, d2 = "x**2*exp(-x)", "(2*x-x**2)*exp(-x)", "(2-4*x+x**2)*exp(-x)"
    a.append(A(1, "Die Ableitungen von p(x) · e<sup>kx</sup>", ["sec-vergleich", "sec-zweite"],
               f"<p>Gegeben ist {fn(f, 'x² · ' + e_('−x'), 'f(x)')}.</p>"
               + teile(["Bilde f′ und f″ mit (p′ + k · p) · e<sup>kx</sup>.",
                        "Wie viele Wendestellen hat f? Gib sie an.",
                        "Nenne zwei Unterschiede zu einer ganzrationalen Funktion vierten Grades."]),
               lsg(teile([f"{abl_gl(f, d1, '(2x − x²) · ' + e_('−x'))}; {gl('abl', d1, '', d2, '(x² − 4x + 2) · ' + e_('−x'), 'f″(x) = (2 − 2x − (2x − x²)) · ' + e_('−x') + ' = {r}')}",
                          f"x² − 4x + 2 = 0: x = 2 ± √2, also x {w('wendestelle', term=f, abl=d1, abl2=d2, lo=0, hi=1)} und x "
                          f"{w('wendestelle', term=f, abl=d1, abl2=d2, lo=3, hi=4)}",
                          "Für x → ∞ geht f(x) → 0 (Asymptote statt ±∞); f′ und f″ haben wieder den e-Faktor, der Grad sinkt nicht."])),
               [diagnose(S, "sec-vergleich", "Gewohnheiten der Polynome übertragen (Verhalten am Rand, Anzahl der Extrempunkte)",
                         "Achtung — Gewohnheiten"),
                diagnose(S, "sec-zweite", "beim zweiten Glied das Minus nicht auf die ganze Klammer angewandt", "Achtung — das Minus")],
               feld_min=12))
    # 2 Vollständige Untersuchung
    g, g1, g2 = "(x+1)*exp(-x)", "-x*exp(-x)", "(x-1)*exp(-x)"
    bild2 = lambda loes: koordinaten(-1.5, 5, -1.5, 1.5, terme=[(g, BLAU, "f")], breite=60, hoehe=34, dx=1, dy=0.5, leer=not loes,
                                     punkte=[(0, 1, GRUEN, "H", False, "ro"), (1, ev(g, 1), ROT, "W", False, "ro"), (-1, 0, BLAU, "N", False, "lo")])
    a.append(A(2, "Vollständige Untersuchung einer Funktion mit e", "sec-schema",
               neben(teile([f"Untersuche {fn(g, '(x + 1) · ' + e_('−x'), 'f(x)')}: Verhalten für x → ±∞, Nullstelle, Extrem- und "
                            "Wendepunkt. Zeichne den Graphen.",
                            "Schneidet der Graph seine Asymptote?"]),
                     figur(bild2(False))),
               lsg(neben(teile([f"x → ∞: f(x) → 0, Asymptote y = 0; x → −∞: f(x) → −∞. Nullstelle −1. {abl_gl(g, g1, '−x · ' + e_('−x'))}: "
                                f"H(0 | {w('extremwert', zeichen=False, term=g, abl=g1, lo=-1, hi=1)}); {gl('abl', g1, '', g2, '(x − 1) · ' + e_('−x'), 'f″(x) = {r}')}: "
                                f"W(1 | {w('wendewert', zeichen=False, term=g, abl=g1, abl2=g2, lo=0.5, hi=2)})",
                                "Ja, bei x = −1 — eine Asymptote beschreibt nur das Verhalten weit draußen."]),
                         figur(bild2(True)))),
               [diagnose(S, "sec-schema", "geglaubt, der Graph dürfe die Asymptote nicht treffen", "Achtung — Asymptote heißt nicht")],
               feld_min=12))
    # 3 Scharen
    fa, fa1 = "(x-a)*exp(x)", "(x-a+1)*exp(x)"
    a.append(A(3, "Funktionenscharen mit e", "sec-scharen",
               f"<p>Gegeben ist {fn(fa, '(x − a) · ' + e_('x'), 'f<sub>a</sub>(x)')}.</p>"
               + teile(["Bestimme den Tiefpunkt in Abhängigkeit von a.", "Bestimme die Ortskurve der Tiefpunkte."]),
               lsg(teile([f"{gl('abl', fa, '', fa1, '(x − a + 1) · ' + e_('x'), 'f<sub>a</sub>′(x) = {r}')} = 0 ⟹ x = a − 1 (Vorzeichenwechsel − → +): "
                          f"T(a − 1 | −e<sup>a − 1</sup>); für a = 1: {fn('(x-1)*exp(x)', '(x − 1) · ' + e_('x'), 'f<sub>1</sub>(x)')}, "
                          f"T(0 | {w('extremwert', zeichen=False, term='(x-1)*exp(x)', abl='x*exp(x)', lo=-1, hi=1)})",
                          f"x = a − 1, y = −e<sup>a − 1</sup> = −e<sup>x</sup>: {gl('gleich', '(x-(x+1))*exp(x)', '(x − (x + 1)) · ' + e_('x'), '-exp(x)', '−' + e_('x'), 'mit a = x + 1: y = {l} = {r}')}"])),
               [diagnose(S, "sec-scharen", "a beim Ableiten wie x behandelt oder die Ortskurve mit a stehen gelassen", "Achtung — k ist beim Ableiten")],
               feld_min=10))
    # 4 Wachstum: Konzentration
    c, c1, c2 = "10*x*exp(-0.5*x)", "(10-5*x)*exp(-0.5*x)", "(2.5*x-10)*exp(-0.5*x)"
    a.append(A(4, "Wann ändert es sich am schnellsten?", "sec-wachstum",
               f"<p>Nach einer Tablette ist die Konzentration eines Wirkstoffs im Blut {fn(c, '10t · ' + e_('−0,5t'), 'c(t)', 't')} (t in Stunden, c in mg/l).</p>"
               + teile(["Wann ist die Konzentration am höchsten? Wie hoch ist sie dann?",
                        "Wann nimmt sie am schnellsten ab, und wie schnell?"]),
               lsg(teile([f"{gl('abl', c, '', c1, '(10 − 5t) · ' + e_('−0,5t'), 'c′(t) = {r}', var='t')} = 0 ⟹ t {w('extremstelle', term=c, abl=c1, lo=1, hi=3)} h, "
                          f"c(2) {w('extremwert', term=c, abl=c1, lo=1, hi=3)} mg/l",
                          f"Gesucht ist das Minimum von c′, nicht von c: {gl('abl', c1, '', c2, '(2,5t − 10) · ' + e_('−0,5t'), 'c″(t) = {r}', var='t')} = 0 ⟹ "
                          f"t {w('wendestelle', term=c, abl=c1, abl2=c2, lo=3, hi=5)} h, c′(4) {w('abl', term=c, abl=c1, x=4)} mg/l pro Stunde."])),
               [diagnose(S, "sec-wachstum", "das Maximum der Konzentration statt das Extremum der Rate gesucht", "Achtung — Bestand und Rate")],
               feld_min=10, seite=2))
    # 5 Optimierung, Gleichung ohne Lösungsformel
    h = "6*x*exp(-x/3)"
    a.append(A(5, "Extremwertprobleme und Gleichungen ohne Lösungsformel", "sec-optimierung",
               teile([f"Unter dem Graphen von {fn('6*exp(-x/3)', '6 · ' + e_('−x/3'), 'f(x)')} liegt ein Rechteck mit den Ecken (0 | 0), (u | 0), "
                      "(u | f(u)) und (0 | f(u)), u &gt; 0. Für welches u ist der Flächeninhalt am größten?",
                      "Die Gleichung e<sup>x</sup> = 3 − x hat keine Lösungsformel. Bestimme die Lösung auf vier Nachkommastellen."]),
               lsg(teile([f"{fn(h, '6u · ' + e_('−u/3'), 'A(u)', 'u')}, {gl('abl', h, '', '(6-2*x)*exp(-x/3)', '(6 − 2u) · ' + e_('−u/3'), 'A′(u) = {r}', var='u')} = 0 ⟹ u = 3, "
                          f"A(3) {w('extremwert', term=h, abl='(6-2*x)*exp(-x/3)', lo=2, hi=4)}; für u → 0 und u → ∞ geht A(u) gegen 0 — "
                          "das Maximum liegt nicht am Rand.",
                          f"e<sup>x</sup> + x − 3 = 0 mit dem Newton-Verfahren oder Intervallhalbierung: x {w('nullstelle', zwischen=('term',), term='exp(x)+x-3', lo=0, hi=1)}"])),
               [diagnose(S, "sec-optimierung", "das Verhalten für u → ∞ nicht untersucht", "Achtung — die Ränder")],
               feld_min=10, seite=2))
    # 6 LK: Sinus, Schwingung
    s, s1, s2 = "x+2*cos(x)", "1-2*sin(x)", "-2*cos(x)"
    q, q1 = "exp(-0.5*x)*sin(x)", "exp(-0.5*x)*(cos(x)-0.5*sin(x))"
    a.append(A(6, "Winkelfunktionen und gedämpfte Schwingungen", ["sec-trig", "sec-schwingung"],
               teile([f"Bestimme die Extrempunkte von {fn(s, 'x + 2 cos(x)', 'f(x)')} auf [0; 2π].",
                      f"Wo hat {fn(q, e_('−0,5x') + ' · sin(x)', 'g(x)')} seinen ersten Hochpunkt? Vergleiche mit der Stelle π/2, an der sin(x) = 1 ist."]),
               lsg(teile([f"sin(x) = 0,5: x = π/6 und x = 5π/6 (zweite Lösung!). f″(π/6) {w('abl2', term=s, abl=s1, abl2=s2, x=math.pi / 6)} &lt; 0: "
                          f"H(π/6 | {w('extremwert', zeichen=False, term=s, abl=s1, lo=0, hi=1)}); f″(5π/6) {w('abl2', term=s, abl=s1, abl2=s2, x=5 * math.pi / 6)} &gt; 0: "
                          f"T(5π/6 | {w('extremwert', zeichen=False, term=s, abl=s1, lo=2, hi=3)})",
                          f"{gl('abl', q, '', q1, e_('−0,5x') + ' · (cos(x) − 0,5 sin(x))', 'g′(x) = {r}')} = 0 ⟹ tan(x) = 2, x {w('extremstelle', term=q, abl=q1, lo=0.5, hi=1.5)}, "
                          f"g {w('extremwert', term=q, abl=q1, lo=0.5, hi=1.5)}; bei π/2 nur {w('wert', term=q, x=math.pi / 2)} — der Hochpunkt liegt vor π/2."])),
               [diagnose(S, "sec-trig", "nur die Lösung des Taschenrechners genommen oder im Gradmaß gerechnet", "Achtung — Bogenmaß"),
                diagnose(S, "sec-schwingung", "die Hochstelle über sin(x) = 1 bestimmt", "Achtung — „größte Auslenkung“")],
               feld_min=10, seite=2))
    # 7 LK: ln und Glockenkurve
    l, l1, l2 = "x*log(x)", "log(x)+1", "1/x"
    gk, gk1, gk2 = "exp(-x**2/18)", "-x/9*exp(-x**2/18)", "(x**2/81-1/9)*exp(-x**2/18)"
    a.append(A(7, "ln-Funktionen und die Glockenkurve", ["sec-ln", "sec-glocke"],
               teile([f"Gib die Definitionsmenge, die Nullstelle und den Tiefpunkt von {fn(l, 'x · ln(x)', 'f(x)')} an.",
                      f"Bestimme die Wendestellen von {fn(gk, e_('−x²/18'), 'g(x)')}. Welches σ gehört zu dieser Glockenkurve?"]),
               lsg(teile([f"D = ]0; ∞[; Nullstelle nur x = 1 (0 ∉ D). {abl_gl(l, l1, 'ln(x) + 1')} = 0 ⟹ x = e<sup>−1</sup> "
                          f"{w('extremstelle', term=l, abl=l1, lo=0.1, hi=1)}, T(e<sup>−1</sup> | {w('extremwert', zeichen=False, term=l, abl=l1, lo=0.1, hi=1)})",
                          f"18 = 2σ², also σ = 3; {gl('abl', gk, '', gk1, '−' + bruch('x', '9') + ' · ' + e_('−x²/18'), 'g′(x) = {r}')}, {gl('abl', gk1, '', gk2, '(' + bruch('x²', '81') + ' − ' + bruch('1', '9') + ') · ' + e_('−x²/18'), 'g″(x) = {r}')} = 0 ⟹ x = ±3 "
                          f"({w('wendestelle', term=gk, abl=gk1, abl2=gk2, lo=2, hi=4)})"])),
               [diagnose(S, "sec-ln", "x = 0 als Nullstelle angegeben", "Achtung — die Definitionsmenge"),
                diagnose(S, "sec-glocke", "18 für σ² oder σ = √18 genommen", "Achtung — σ²")],
               feld_min=10, seite=2))
    # 8 Stolperstelle
    k, k1 = "x**2*exp(-0.2*x)", "(2*x-0.2*x**2)*exp(-0.2*x)"
    bild8 = koordinaten(-2, 6, -1, 14, terme=[(k, BLAU, "f")], breite=44, hoehe=30, dx=1, dy=2)
    a.append(A(8, "Das Fenster verschweigt den Hochpunkt", "sec-stolperstelle",
               neben(f"<p>Der Rechner zeigt {fn(k, 'x² · ' + e_('−0,2x'), 'f(x)')} im Fenster [−2; 6]. Petra: „Eine Parabel — f wächst über "
                     "alle Grenzen.“ Prüfe das durch Rechnung.</p>", figur(bild8)),
               lsg(f"<p>{abl_gl(k, k1, '(2x − 0,2x²) · ' + e_('−0,2x'))} = 0 ⟹ x = 0 oder x = 10: H(10 | {w('extremwert', zeichen=False, term=k, abl=k1, lo=8, hi=12)}) "
                   "außerhalb des Fensters; für x → ∞ geht f(x) → 0. Erst rechnen, dann das Fenster passend wählen.</p>"),
               [diagnose(S, "sec-stolperstelle", "aus dem Fenster auf das Verhalten geschlossen", "Achtung — rechnen, dann zeichnen")],
               feld_min=8, seite=2))
    # Finde den Fehler
    a.append(A(9, "Finde den Fehler", ["sec-zweite", "sec-schema", "sec-scharen"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([falsch("abl", d1, '(2x − x²) · ' + e_('−x'), "(2-4*x-x**2)*exp(-x)", '(2 − 4x − x²) · ' + e_('−x'), "({l})′ = {r}"),
                               "Der Graph von x · e<sup>−x</sup> nähert sich der x-Achse, also hat er keine Nullstelle.",
                               falsch("abl", "exp(-a*x)", e_("−ax"), "-x*exp(-a*x)", "−x · " + e_("−ax"), "({l})′ = {r}")]),
               lsg(fehler_teile([gl("abl", d1, '(2x − x²) · ' + e_('−x'), d2, '(x² − 4x + 2) · ' + e_('−x'), "({l})′ = {r}") + " — das Minus gilt für die ganze Klammer.",
                                 "x · e<sup>−x</sup> = 0 bei x = 0: Er schneidet die x-Achse, nähert sich ihr erst danach.",
                                 gl("abl", "exp(-a*x)", e_("−ax"), "-a*exp(-a*x)", "−a · " + e_("−ax"), "({l})′ = {r}") + " — abgeleitet wird nach x."])),
               [diagnose(S, "sec-zweite", "Minus vor der Klammer"), diagnose(S, "sec-schema", "Asymptote als „nie berührt“"),
                diagnose(S, "sec-scharen", "nach dem Parameter abgeleitet")],
               feld_min=10, seite=2, fehler=True))
    return S, a


# ---------- Thema 4.1: Integralrechnung ----------

def blatt41():
    S = Seite("4.1")
    a = []
    # 1 Rekonstruktion
    stufen = [("3", 0, 2), ("-2", 2, 3), ("1", 3, 5)]
    bild1 = koordinaten(0, 5.5, -3, 4, terme=[(r_, BLAU, "rate", u, v) for r_, u, v in stufen], breite=56, hoehe=32, dx=1, dy=1)
    a.append(A(1, "Bestand aus der Änderungsrate", "sec-rekonstruktion",
               neben(teile(["Die Zeichnung zeigt die Zuflussrate r(t) eines Beckens in m³ pro Stunde. Zu Beginn sind 4 m³ im Becken. "
                            "Wie viel Wasser ist nach 5 Stunden darin?",
                            "Wie viel Wasser ist insgesamt hinein- und herausgeflossen?"]),
                     figur(bild1)),
               lsg(teile([f"B(5) = 4 + 3 · 2 − 2 · 1 + 1 · 2 {w('rechnung', ausdruck='4+3*2-2*1+1*2', einheit='m³')} — die Fläche unter der Achse zählt negativ.",
                          f"hinein 8 m³, heraus 2 m³: umgesetzt {w('rechnung', ausdruck='3*2+2*1+1*2', einheit='m³')}, gewachsen ist der Bestand nur um 6 m³."])),
               [diagnose(S, "sec-rekonstruktion", "die Fläche unter der Achse addiert", "Achtung — Bestand ist nicht")],
               feld_min=10))
    # 2 Unter- und Obersummen
    a.append(A(2, "Unter- und Obersummen", "sec-summen",
               teile([f"Berechne für {fn('x**2', 'x²', 'f(x)')} auf [0; 2] mit n = 4 Streifen die Untersumme U₄ und die Obersumme O₄.",
                      "Um wie viel unterscheiden sich O<sub>n</sub> und U<sub>n</sub> bei n Streifen? Warum folgt daraus die Fläche 8/3?"]),
               lsg(teile([f"Breite 0,5: U₄ = 0,5 · (0² + 0,5² + 1² + 1,5²) {w('summe', zwischen=('term',), term='0.5*(0.5*(n-1))**2', von=1, bis=4)}, "
                          f"O₄ = 0,5 · (0,5² + 1² + 1,5² + 2²) {w('summe', zwischen=('term',), term='0.5*(0.5*n)**2', von=1, bis=4)}",
                          "O<sub>n</sub> − U<sub>n</sub> = 2 · f(2) : n = 8/n → 0. Die Fläche liegt für jedes n zwischen beiden, also ist sie der "
                          f"gemeinsame Grenzwert {w('integral', term='x**2', stamm='x**3/3', a=0, b=2)} — mehr Streifen allein beweisen nichts."])),
               [diagnose(S, "sec-summen", "U<sub>n</sub> mit den rechten Rändern gerechnet oder aus „mehr Streifen“ auf die Fläche geschlossen",
                         "Achtung — „mehr Streifen“")],
               feld_min=10))
    # 3 Bestimmtes Integral und Integralfunktion
    bild3 = koordinaten(-1.5, 2.5, -1.5, 2.5, terme=[("x", BLAU, "f")], breite=40, hoehe=32, dx=0.5, dy=0.5)
    a.append(A(3, "Orientierter Flächeninhalt und Integralfunktion", ["sec-integral", "sec-integralfunktion"],
               neben(teile(["Berechne ∫<sub>−1</sub><sup>2</sup> x dx mit Dreiecken. Wie groß ist die Fläche zwischen Graph und x-Achse?",
                            f"Gib die Integralfunktion I<sub>0</sub>(x) = ∫<sub>0</sub><sup>x</sup> ({fn('x-1', 't − 1', var='t')}) dt an und berechne I<sub>0</sub>(1) und "
                            "I<sub>0</sub>(2). Warum kann I<sub>0</sub> negativ sein?"]),
                     figur(bild3)),
               lsg(teile([f"−0,5 + 2 {w('integral', term='x', stamm='x**2/2', a=-1, b=2)}; Fläche 0,5 + 2 {w('flaeche', term='x', stamm='x**2/2', a=-1, b=2)} — "
                          "das Integral zieht die Fläche unter der Achse ab.",
                          f"{gl('stamm', 'x-1', 'x − 1', 'x**2/2-x', bruch('x²', '2') + ' − x', 'I<sub>0</sub>(x) = {r}')}; I<sub>0</sub>(1) "
                          f"{w('integral', term='x-1', stamm='x**2/2-x', a=0, b=1)}, I<sub>0</sub>(2) {w('integral', term='x-1', stamm='x**2/2-x', a=0, b=2)} — "
                          "zwischen 0 und 1 liegt die Gerade unter der Achse."])),
               [diagnose(S, "sec-integral", "Integral und Flächeninhalt gleichgesetzt", "Achtung — Integral und Flächeninhalt"),
                diagnose(S, "sec-integralfunktion", "I<sub>0</sub>(x) für einen Flächeninhalt gehalten", "Achtung — Integralfunktion")],
               feld_min=12))
    # 4 Hauptsatz und Stammfunktionen
    a.append(A(4, "Hauptsatz und Stammfunktionen", ["sec-hauptsatz", "sec-stammfunktion"],
               "<p>Berechne mit einer Stammfunktion und mache bei jeder die Probe.</p>"
               + teile([f"∫<sub>1</sub><sup>3</sup> ({fn('3*x**2-4*x+1', '3x² − 4x + 1')}) dx", f"∫<sub>1</sub><sup>4</sup> {fn('sqrt(x)', '√x')} dx",
                        f"∫<sub>1</sub><sup>2</sup> {fn('x**-2', bruch('1', 'x²'))} dx",
                        "Warum findet die Potenzregel keine Stammfunktion von 1/x?"], spalten=2),
               lsg(teile([f"{gl('stamm', '3*x**2-4*x+1', '', 'x**3-2*x**2+x', 'x³ − 2x² + x', 'F(x) = {r}')}: "
                          f"{w('integral', term='3*x**2-4*x+1', stamm='x**3-2*x**2+x', a=1, b=3)}",
                          f"{gl('stamm', 'sqrt(x)', '', '2/3*x**1.5', bruch('2', '3') + 'x<sup>3/2</sup>', 'F(x) = {r}')}: "
                          f"{w('integral', term='sqrt(x)', stamm='2/3*x**1.5', a=1, b=4)} = 14/3",
                          f"{gl('stamm', 'x**-2', '', '-1/x', '−' + bruch('1', 'x'), 'F(x) = {r}')}: {w('integral', term='x**-2', stamm='-1/x', a=1, b=2)}",
                          "x<sup>−1</sup> → x<sup>0</sup>/0: Man müsste durch n + 1 = 0 teilen."], spalten=2)),
               [diagnose(S, "sec-hauptsatz", "F(a) − F(b) statt F(b) − F(a) gerechnet"),
                diagnose(S, "sec-stammfunktion", "keine Probe gemacht oder die Potenzregel auf 1/x angewandt", "Achtung — ein Ausnahmefall")],
               feld_min=12))
    # 5 Fläche zwischen Graph und x-Achse
    f5, F5 = "x**2-2*x", "x**3/3-x**2"
    bild5 = koordinaten(-0.5, 3.5, -1.5, 3.5, terme=[(f5, BLAU, "f")], breite=40, hoehe=34, dx=1, dy=1)
    a.append(A(5, "Fläche zwischen Graph und x-Achse", "sec-flaeche",
               neben(f"<p>Berechne den Flächeninhalt zwischen dem Graphen von {fn(f5, 'x² − 2x', 'f(x)')} und der x-Achse über [0; 3]. "
                     "Was ergibt ∫<sub>0</sub><sup>3</sup> f(x) dx, und warum ist das nicht der Flächeninhalt?</p>", figur(bild5)),
               lsg(f"<p>Nullstelle 2 im Inneren. ∫<sub>0</sub><sup>2</sup> {w('integral', term=f5, stamm=F5, a=0, b=2)}, ∫<sub>2</sub><sup>3</sup> "
                   f"{w('integral', term=f5, stamm=F5, a=2, b=3)}: A = 4/3 + 4/3 {w('flaeche', term=f5, stamm=F5, a=0, b=3)}. "
                   f"Das ganze Integral {w('integral', term=f5, stamm=F5, a=0, b=3)} — die Teilflächen heben sich auf.</p>"),
               [diagnose(S, "sec-flaeche", "den Betrag um das ganze Integral gesetzt", "Achtung — erst teilen")],
               feld_min=10, seite=2))
    # 6 Fläche zwischen zwei Graphen
    d6, D6 = "-x**2-x+2", "-x**3/3-x**2/2+2*x"
    bild6 = koordinaten(-3, 2.5, -1.5, 4.5, terme=[("-x**2+4", BLAU, "f"), ("x+2", ORANGE, "g")], breite=44, hoehe=34, dx=1, dy=1)
    a.append(A(6, "Fläche zwischen zwei Graphen", "sec-zwischen",
               neben(f"<p>Berechne den Inhalt der Fläche, die {fn('-x**2+4', '−x² + 4', 'f(x)')} und {fn('x+2', 'x + 2', 'g(x)')} einschließen.</p>",
                     figur(bild6)),
               lsg(f"<p>f(x) = g(x) ⟺ x² + x − 2 = 0: x {w('nullstelle', zeichen=False, term=d6, lo=-3, hi=0)} oder x {w('nullstelle', zeichen=False, term=d6, lo=0, hi=2)}. "
                   f"{gl('gleich', '(-x**2+4)-(x+2)', '(−x² + 4) − (x + 2)', d6, '−x² − x + 2', 'd(x) = {l} = {r}')}, "
                   f"A = ∫<sub>−2</sub><sup>1</sup> d(x) dx {w('flaeche', term=d6, stamm=D6, a=-2, b=1)}.</p>"),
               [diagnose(S, "sec-zwischen", "die Nullstellen von f (±2) als Grenzen genommen", "Achtung — Schnittstellen statt Nullstellen")],
               feld_min=10, seite=2))
    # 7 Mittelwert und Bilanz
    T, TS = "-0.25*x**2+2*x+12", "-x**3/12+x**2+12*x"
    a.append(A(7, "Mittelwert und Bilanz", "sec-mittelwert",
               teile([f"Die Temperatur an einem Tag ist {fn(T, '−0,25t² + 2t + 12', 'T(t)', 't')} (t in Stunden ab 8 Uhr, T in °C), 0 ≤ t ≤ 8. "
                      "Berechne die Durchschnittstemperatur. Warum ist (T(0) + T(8)) : 2 falsch?",
                      f"In ein Becken mit 5 m³ fließt Wasser mit der Rate {fn('8-2*x', '8 − 2t', 'r(t)', 't')} (m³ pro Stunde). Wie viel ist nach 6 Stunden darin?"]),
               lsg(teile([f"m = ∫<sub>0</sub><sup>8</sup> T(t) dt : 8 {w('mittelwert', term=T, stamm=TS, a=0, b=8, einheit='°C')}; (T(0) + T(8)) : 2 "
                          f"{w('mittel2', term=T, a=0, b=8)} °C — dazwischen war es wärmer.",
                          f"5 + ∫<sub>0</sub><sup>6</sup> (8 − 2t) dt = 5 + [8t − t²]<sub>0</sub><sup>6</sup> {w('rechnung', ausdruck='5+(8*6-6**2)', einheit='m³')} "
                          f"({w('integral', term='8-2*x', stamm='8*x-x**2', a=0, b=6)} kamen hinzu)"])),
               [diagnose(S, "sec-mittelwert", "den Mittelwert der Randwerte genommen", "Achtung — Mittelwert der Funktion")],
               feld_min=10, seite=2))
    # 8 Stolperstelle
    a.append(A(8, "Der Hauptsatz braucht Stetigkeit", "sec-stolperstelle",
               "<p>Simone rechnet: ∫<sub>−1</sub><sup>1</sup> " + fn("x**-2", bruch("1", "x²")) + " dx = [−1/x]<sub>−1</sub><sup>1</sup> = −1 − 1 = −2. "
               "Warum kann das nicht stimmen, und wo liegt der Fehler?</p>",
               lsg(f"<p>1/x² ist überall positiv — ein negatives Integral ist unmöglich. 1/x² hat bei 0 eine Polstelle; der Hauptsatz "
                   f"verlangt Stetigkeit auf [−1; 1] und ist nicht anwendbar. Schon über [0,01; 1] ist das Integral "
                   f"{w('integral', term='x**-2', stamm='-1/x', a=0.01, b=1)} und wächst für ε → 0 über jede Grenze.</p>"),
               [diagnose(S, "sec-stolperstelle", "den Hauptsatz über eine Polstelle hinweg angewandt", "Achtung — erst die Voraussetzungen")],
               feld_min=8, seite=2))
    # Finde den Fehler
    a.append(A(9, "Finde den Fehler", ["sec-integral", "sec-stammfunktion", "sec-flaeche"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([falsch("stamm", "x**3", "x³", "3*x**2", "3x²", "Eine Stammfunktion von {l} ist {r}."),
                               f"∫<sub>2</sub><sup>1</sup> {fn('2*x', '2x')} dx = [x²]<sub>2</sub><sup>1</sup> = 4 − 1 "
                               f"{fw('rechnung', ('integral', {'term': '2*x', 'stamm': 'x**2', 'a': 2, 'b': 1}), ausdruck='4-1')}",
                               f"Fläche zwischen {fn('x**2-1', 'x² − 1')} und der x-Achse über [0; 2]: |∫<sub>0</sub><sup>2</sup> (x² − 1) dx| "
                               f"{fw('rechnung', ('flaeche', {'term': 'x**2-1', 'stamm': 'x**3/3-x', 'a': 0, 'b': 2}), ausdruck='abs(8/3-2)')}"]),
               lsg(fehler_teile([gl("stamm", "x**3", "x³", "x**4/4", bruch("x⁴", "4"), "Eine Stammfunktion von {l} ist {r} — 3x² ist die Ableitung."),
                                 f"F(b) − F(a) = 1 − 4 {w('integral', term='2*x', stamm='x**2', a=2, b=1)}",
                                 f"Nullstelle 1 im Inneren: 2/3 + 4/3 {w('flaeche', term='x**2-1', stamm='x**3/3-x', a=0, b=2)}"])),
               [diagnose(S, "sec-integral", "Grenzen vertauscht"), diagnose(S, "sec-stammfunktion", "abgeleitet statt integriert"),
                diagnose(S, "sec-flaeche", "Betrag um das ganze Integral")],
               feld_min=10, seite=2, fehler=True))
    return S, a


# ---------- Thema 4.2: Integralrechnung mit e-Funktionen, Sinus, Kosinus und 1/x ----------

def blatt42():
    S = Seite("4.2")
    a = []
    # 1 Vergleich, e^(kx)
    a.append(A(1, "Stammfunktionen von e-Funktionen", ["sec-vergleich", "sec-ekx"],
               teile([f"Gib eine Stammfunktion an und mache die Probe: {fn('exp(2*x)', e_('2x'), 'f(x)')}, {fn('5*exp(-0.5*x)', '5' + e_('−0,5x'), 'g(x)')}.",
                      f"Berechne ∫<sub>0</sub><sup>1</sup> {fn('3*exp(-x)', '3' + e_('−x'))} dx.",
                      "Johannes schreibt ∫ e<sup>x</sup> dx = e<sup>x + 1</sup> : (x + 1). Zeige mit der Probe, dass das nicht stimmt."]),
               lsg(teile([f"{gl('stamm', 'exp(2*x)', '', '0.5*exp(2*x)', '0,5' + e_('2x'), 'F(x) = {r}')}, Probe 0,5 · 2" + e_("2x") + " ✓; "
                          f"{gl('stamm', '5*exp(-0.5*x)', '', '-10*exp(-0.5*x)', '−10' + e_('−0,5x'), 'G(x) = {r}')}, Probe −10 · (−0,5)" + e_("−0,5x") + " ✓",
                          f"[−3" + e_("−x") + f"]<sub>0</sub><sup>1</sup> = 3 − 3e<sup>−1</sup> {w('integral', term='3*exp(-x)', stamm='-3*exp(-x)', a=0, b=1)}",
                          "Die Ableitung von e<sup>x + 1</sup> : (x + 1) ist ein Quotient mit x im Nenner, nicht e<sup>x</sup> — e<sup>x</sup> ist keine "
                          "Potenz von x. Richtig: ∫ e<sup>x</sup> dx = e<sup>x</sup> + C."])),
               [diagnose(S, "sec-vergleich", "die Probe weggelassen", "Achtung — die Probe ist jetzt Pflicht"),
                diagnose(S, "sec-ekx", "mit k multipliziert statt durch k geteilt oder e<sup>x</sup> wie x<sup>n</sup> integriert", "Achtung — ex ist keine")],
               feld_min=12))
    # 2 Ansatz
    a.append(A(2, "Produkte p(x) · e<sup>kx</sup>: der Ansatz", "sec-ansatz",
               teile([f"Bestimme eine Stammfunktion von {fn('(2*x+1)*exp(x)', '(2x + 1) · ' + e_('x'), 'f(x)')} mit dem Ansatz F(x) = (Ax + B) · e<sup>x</sup>.",
                      "Thomas setzt für x · e<sup>x</sup> nur F(x) = A · x · e<sup>x</sup> an. Warum findet er kein A?",
                      f"Berechne ∫<sub>0</sub><sup>1</sup> f(x) dx."]),
               lsg(teile([f"F′(x) = (Ax + A + B) · e<sup>x</sup>: A = 2, A + B = 1, B = −1: {gl('stamm', '(2*x+1)*exp(x)', '', '(2*x-1)*exp(x)', '(2x − 1) · ' + e_('x'), 'F(x) = {r}')}",
                          "(A · x · e<sup>x</sup>)′ = (Ax + A) · e<sup>x</sup> — der Summand A · e<sup>x</sup> bleibt; es fehlt das Glied B.",
                          f"F(1) − F(0) = e + 1 {w('integral', term='(2*x+1)*exp(x)', stamm='(2*x-1)*exp(x)', a=0, b=1)}"])),
               [diagnose(S, "sec-ansatz", "den Ansatz ohne absolutes Glied B gewählt", "Achtung — den Grad nicht zu klein")],
               feld_min=11))
    # 3 Bestand
    B = "10+12*(1-exp(-0.5*x))"
    a.append(A(3, "Bestände aus e-Raten", "sec-bestand",
               neben(f"<p>In ein Becken mit 10 m³ fließt Wasser mit der Rate {fn('6*exp(-0.5*x)', '6 · ' + e_('−0,5t'), 'r(t)', 't')} (t in Stunden, r in m³ pro Stunde).</p>"
                     + teile(["Bestimme B(t) und den Bestand nach 4 Stunden.", "Welchem Wert nähert sich der Bestand? Simone: „Die Rate geht gegen 0, also bleibt "
                              "es bei 10 m³.“"]),
                     figur(koordinaten(0, 10, 0, 7, terme=[("6*exp(-0.5*x)", ORANGE, "rate")], breite=50, hoehe=30, dx=1, dy=1))),
               lsg(neben(teile([f"{gl('gleich', B, '10 + ' + bruch('6', '0,5') + ' · (1 − ' + e_('−0,5t') + ')', '22-12*exp(-0.5*x)', '22 − 12' + e_('−0,5t'), 'B(t) = {l} = {r}', var='t')}, "
                                f"B(4) {w('wert', term=B, x=4, einheit='m³')}",
                                f"B(t) → {w('grenzwert', zeichen=False, term=B, x0='inf', soll=22)} m³ — bis dahin kommen noch 12 m³ hinzu, obwohl die Rate gegen 0 geht."]),
                         figur(koordinaten(0, 10, 0, 24, terme=[(B, BLAU, "bestand")], geraden=[(0, 0, 22, GRAU, "asymptote")], breite=50, hoehe=30, dx=1, dy=4)))),
               [diagnose(S, "sec-bestand", "Rate und Bestand verwechselt (Endbestand B(0))", "Achtung — „die Rate geht")],
               feld_min=10))
    # 4 LK: Sinus, lineare Verkettung, ln
    a.append(A(4, "Sinus, Kosinus, lineare Verkettung und 1/x", ["sec-sinus", "sec-verkettung", "sec-ln"],
               teile([f"Berechne ∫<sub>0</sub><sup>π</sup> {fn('sin(x)', 'sin(x)')} dx. Michael erhält −2 — was hat er falsch gemacht?",
                      f"Berechne ∫<sub>0</sub><sup>1</sup> {fn('exp(2*x+1)', e_('2x + 1'))} dx und gib eine Stammfunktion von {fn('cos(3*x)', 'cos(3x)')} an. "
                      "Warum ist (x² + 1)³ : (3 · 2x) keine Stammfunktion von (x² + 1)²?",
                      f"Berechne ∫<sub>1</sub><sup>e</sup> {fn('2/x', bruch('2', 'x'))} dx und ∫<sub>1</sub><sup>2</sup> {fn('x**-2', bruch('1', 'x²'))} dx."]),
               lsg(teile([f"[−cos(x)]<sub>0</sub><sup>π</sup> = 1 + 1 {w('integral', term='sin(x)', stamm='-cos(x)', a=0, b=math.pi)}; Michael hat cos statt −cos "
                          "genommen — eine negative Fläche über der Achse.",
                          f"[½" + e_("2x + 1") + f"]<sub>0</sub><sup>1</sup> {w('integral', term='exp(2*x+1)', stamm='0.5*exp(2*x+1)', a=0, b=1)}; "
                          f"{gl('stamm', 'cos(3*x)', '', 'sin(3*x)/3', bruch('1', '3') + ' sin(3x)', 'F(x) = {r}')}. Die innere Ableitung 2x hängt von x ab — "
                          "die Regel gilt nur für lineare innere Funktionen; hier ausmultiplizieren.",
                          f"[2 ln(x)]<sub>1</sub><sup>e</sup> {w('integral', term='2/x', stamm='2*log(x)', a=1, b=math.e)}; 1/x² ist keine ln-Aufgabe: "
                          f"[−1/x]<sub>1</sub><sup>2</sup> {w('integral', term='x**-2', stamm='-1/x', a=1, b=2)}"])),
               [diagnose(S, "sec-sinus", "∫ sin = cos statt −cos", "Achtung — das Vorzeichen"),
                diagnose(S, "sec-verkettung", "durch eine nichtlineare innere Ableitung geteilt", "Achtung — nur für lineare"),
                diagnose(S, "sec-ln", "1/x² mit ln integriert oder über 0 hinweg integriert", "Achtung — zwei Verwechslungen")],
               feld_min=12, seite=2))
    # 5 LK: uneigentliche Integrale, Rotationskörper
    a.append(A(5, "Uneigentliche Integrale und Rotationskörper", ["sec-uneigentlich", "sec-rotation"],
               teile([f"Berechne ∫<sub>1</sub><sup>∞</sup> {fn('2/x**3', bruch('2', 'x³'))} dx. Hat auch ∫<sub>1</sub><sup>∞</sup> "
                      f"{fn('1/sqrt(x)', bruch('1', '√x'))} dx einen Wert?",
                      f"Der Graph von {fn('sqrt(x)', '√x', 'f(x)')} über [0; 4] rotiert um die x-Achse. Berechne das Volumen. Caroline rechnet "
                      "π · (∫<sub>0</sub><sup>4</sup> √x dx)². Was ist falsch?"]),
               lsg(teile([f"∫<sub>1</sub><sup>b</sup> 2x<sup>−3</sup> dx = 1 − 1/b² → {w('grenzwert', zeichen=False, zwischen=('term',), term='1-1/x**2', x0='inf', soll=1)} "
                          f"({w('integral', term='2/x**3', stamm='-1/x**2', a=1, b=100)} bis b = 100). ∫<sub>1</sub><sup>b</sup> 1/√x dx = 2√b − 2 → ∞: "
                          "kein Wert — gegen 0 gehen allein reicht nicht.",
                          f"V = π ∫<sub>0</sub><sup>4</sup> (√x)² dx = 8π {w('integral', zwischen=('term',), term='pi*x', stamm='pi*x**2/2', a=0, b=4)}; Caroline quadriert die Fläche "
                          f"statt jedes Radius: π · (16/3)² {w('rechnung', ausdruck='pi*(16/3)**2')}."])),
               [diagnose(S, "sec-uneigentlich", "aus „f → 0“ auf einen endlichen Wert geschlossen", "Achtung — gegen null gehen"),
                diagnose(S, "sec-rotation", "das Integral statt des Radius quadriert", "Achtung — das Quadrat")],
               feld_min=12, seite=2))
    # 6 Stolperstelle
    a.append(A(6, "∫ x · e<sup>x</sup> dx ist nicht x²/2 · e<sup>x</sup>", "sec-stolperstelle",
               f"<p>Petra integriert {fn('x*exp(x)', 'x · ' + e_('x'), 'f(x)')} Faktor für Faktor: F(x) = x²/2 · e<sup>x</sup>. Prüfe mit der Probe und "
               "bestimme eine richtige Stammfunktion.</p>",
               lsg(f"<p>{gl('abl', 'x**2/2*exp(x)', bruch('x²', '2') + ' · ' + e_('x'), '(x+x**2/2)*exp(x)', '(x + ' + bruch('x²', '2') + ') · ' + e_('x'), '({l})′ = {r}')} "
                   f"≠ x · e<sup>x</sup>. Ansatz (Ax + B) · e<sup>x</sup>: {gl('stamm', 'x*exp(x)', '', '(x-1)*exp(x)', '(x − 1) · ' + e_('x'), 'F(x) = {r}')}.</p>"),
               [diagnose(S, "sec-stolperstelle", "ein Produkt Faktor für Faktor integriert", "Achtung — Produkte nicht")],
               feld_min=10, seite=2))
    # Finde den Fehler
    a.append(A(7, "Finde den Fehler", ["sec-ekx", "sec-ansatz", "sec-bestand"],
               "<p>Jede Rechnung enthält einen typischen Fehler. Finde ihn und stelle richtig.</p>"
               + fehler_teile([falsch("stamm", "exp(3*x)", e_("3x"), "3*exp(3*x)", "3" + e_("3x"), "Eine Stammfunktion von {l} ist {r}."),
                               falsch("stamm", "x**2*exp(x)", "x² · " + e_("x"), "(x**2+2*x)*exp(x)", "(x² + 2x) · " + e_("x"), "Eine Stammfunktion von {l} ist {r}."),
                               f"Die Rate 4" + e_("−0,2t") + f" geht gegen 0, also bleibt ein Bestand von 5 m³ auf lange Sicht bei "
                               f"{fw('rechnung', ('grenzwert', {'term': '5+20*(1-exp(-0.2*x))', 'x0': 'inf', 'soll': 25}), zeichen=False, ausdruck='5')} m³."]),
               lsg(fehler_teile([gl("stamm", "exp(3*x)", e_("3x"), "exp(3*x)/3", bruch("1", "3") + e_("3x"), "Eine Stammfunktion von {l} ist {r} — durch k teilen."),
                                 gl("stamm", "x**2*exp(x)", "x² · " + e_("x"), "(x**2-2*x+2)*exp(x)", "(x² − 2x + 2) · " + e_("x"),
                                    "Ansatz vom Grad 2: Eine Stammfunktion von {l} ist {r}."),
                                 f"{fn('5+20*(1-exp(-0.2*x))', '5 + 20 · (1 − ' + e_('−0,2t') + ')', 'B(t)', 't')} → {w('grenzwert', zeichen=False, term='5+20*(1-exp(-0.2*x))', x0='inf', soll=25)} m³"])),
               [diagnose(S, "sec-ekx", "mit k multipliziert"), diagnose(S, "sec-ansatz", "Probe nicht gemacht"),
                diagnose(S, "sec-bestand", "Rate und Bestand verwechselt")],
               feld_min=10, seite=2, fehler=True))
    return S, a


# ---------- Ausgabe ----------

BLAETTER = {"1.1": blatt11, "1.2": blatt12, "2.1": blatt21, "2.2": blatt22, "3.1": blatt31, "3.2": blatt32, "4.1": blatt41, "4.2": blatt42}


def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    nur = sys.argv[sys.argv.index("--nur") + 1].split(",") if "--nur" in sys.argv else list(BLAETTER)
    liste = []
    for k, bau in BLAETTER.items():
        if k not in nur:
            continue
        seite, aufgaben = bau()
        bl = setze(k, seite, aufgaben)
        for loesung in (False, True):
            name = f"arbeitsblatt-an{k.replace('.', '')}{'-loesung' if loesung else ''}.html"
            titel = f"Thema {k}: {seite.titel} — {'Lösungen' if loesung else 'Arbeitsblatt'}"
            (aus / name).write_text(dokument(titel, bl[loesung], loesung), encoding="utf-8")
            liste.append(f"{name}|{ZIEL}/{ORDNER[k]}/arbeitsblatt{'-loesung' if loesung else ''}.pdf")
    (aus / "an-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben nach {aus}")


if __name__ == "__main__":
    main()
