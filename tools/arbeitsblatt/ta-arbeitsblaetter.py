#!/usr/bin/env python3
"""Arbeitsblätter mit Lösungen zur Einheit „Thermische Ausdehnung“ (Physik, Klasse 8, drei Seiten).

Bauplan nach dem Muster, das der Projektinhaber für die Aggregatzustände vorgegeben hat: ein Arbeitsblatt über
zwei Seiten DIN A4 hoch — Fachbegriffe zum Einsetzen, nummerierte Aufgaben mit Abbildungen zum Beschriften,
Tabellen zum Ausfüllen und Koordinatensystemen zum Einzeichnen, ein Merke-Kasten und am Ende Hinweise zum
Nachschlagen — und ein Lösungsblatt über eine Seite. Blatt 1 setzt die Vorlage um, Blatt 2 und 3 folgen ihr für
die Längenausdehnung und die Gasgesetze.

Wie bei den Formelsammlungen wird nichts von Hand ausgerechnet: Jede Zahl einer Lösung entsteht hier aus den
Angaben der Aufgabe und den Tabellenwerten der Seite (die das Skript aus dem HTML der Seite liest), trägt ihre
Angaben als data-Attribute und wird von tests/physik/test-arbeitsblaetter.js auf eigenem Weg nachgerechnet.
Die Lösungsgraphen entstehen aus denselben Zahlen, die Lückenwörter müssen im Kasten der Fachbegriffe stehen.

    python3 ta-arbeitsblaetter.py [--aus ORDNER]   schreibt arbeitsblatt-ta<k>[-loesung].html und ta-blaetter.txt
    node blatt.js ta                               misst jede Seite und schreibt die PDFs
"""
import html
import json
import math
import pathlib
import re
import sys

from mischen import mische_begriffe

HIER = pathlib.Path(__file__).resolve().parent
WURZEL = HIER.parent.parent
EINHEIT = WURZEL / "physik/klasse-8/thermische-ausdehnung"
ZIEL = "physik/klasse-8/thermische-ausdehnung"
NULLPUNKT = 273.15


# ---------- Zahlen ----------

def de(x, stellen=2):
    """Deutsche Schreibweise: Dezimalkomma, echtes Minus, ohne überflüssige Nullen. Gerundet wird vor der
    Ausgabe, damit aus −0,0001 kein „−0“ wird."""
    g = round(x, stellen)
    if g == 0:
        g = 0.0
    s = f"{g:.{stellen}f}".rstrip("0").rstrip(".") if stellen > 0 else f"{g:.0f}"
    return s.replace("-", "−").replace(".", ",")


def de_fest(x, stellen):
    """Mit fester Stellenzahl (3,00 l bleibt 3,00 l)."""
    return f"{round(x, stellen):.{stellen}f}".replace("-", "−").replace(".", ",")


def zahl(s):
    return float(s.replace("−", "-").replace(",", "."))


def w(wert, anzeige, art, zwischen=(), **gegeben):
    """Ein gerechneter Wert der Lösung. Er trägt, woraus er entsteht — die Prüfung rechnet ihn danach nach und
    verlangt, dass jede Angabe im Aufgabentext steht. zwischen nennt Angaben, die selbst ein Zwischenergebnis der
    Lösung sind (V* in der Gasgleichung); die stehen im Lösungsteil derselben Aufgabe."""
    z = f' data-zwischen="{" ".join(zwischen)}"' if zwischen else ""
    return (f'<span class="w" data-art="{art}" data-gegeben="{html.escape(json.dumps(gegeben))}"{z} '
            f'data-wert="{wert!r}">{anzeige}</span>')


def gleich(a, b, was, eps=1e-9):
    assert abs(a - b) <= eps * max(1.0, abs(a), abs(b)), f"{was}: {a} statt {b}"


# ---------- Werte der Seiten (aus dem HTML gelesen, damit Blatt und Seite dasselbe sagen) ----------

def _seite(name):
    return (EINHEIT / f"{name}.html").read_text(encoding="utf-8")


def energie_je_kilogramm():
    """Die Tabelle „Energie je Kilogramm“ der Seite Aggregatzustände (Abschnitt 3)."""
    s = _seite("aggregatzustaende")
    tab = s[s.index("Energie je Kilogramm"):]
    tab = tab[:tab.index("</table>")]
    zellen = [re.sub(r"<[^>]+>", "", z).strip() for z in re.findall(r"<td>(.*?)</td>", tab)]
    assert zellen[0] == "Energie", zellen
    werte = [zahl(z.split(" ")[0]) for z in zellen[1:]]
    assert len(werte) == 5, werte
    eis, schmelzen, wasser, verdampfen, dampf = werte
    return {"eis": eis, "schmelzen": schmelzen, "wasser": wasser, "verdampfen": verdampfen, "dampf": dampf}


def wasser_mm3():
    """Volumen von 1 kg Wasser über 1000 ml, in mm³, bei 0, 1, 2 … °C — aus dem Skript der Seite „Aggregatzustände“."""
    m = re.search(r"const WASSER_MM3 = \[([\d, ]+)\];", (EINHEIT / "aggregatzustaende.js").read_text(encoding="utf-8"))
    werte = [int(x) for x in m.group(1).split(",")]
    assert min(werte) == werte[4] and werte[:5] == sorted(werte[:5], reverse=True) and werte[4:] == sorted(werte[4:]), "Wasser: kleinstes Volumen nicht bei 4 °C"
    return werte


def koeffizienten(zeichen):
    """α- oder γ-Tabelle der Seite Längenausdehnung: {Stoff: Wert}."""
    s = _seite("laengenausdehnung")
    zeilen = re.findall(r"<tr><th>Stoff</th>(.*?)</tr>\s*<tr><td>" + zeichen + r" in .*?</td>(.*?)</tr>", s)
    assert len(zeilen) == 1, f"{zeichen}-Tabelle nicht eindeutig"
    stoffe = re.findall(r"<th>(.*?)</th>", zeilen[0][0])
    werte = [zahl(z) for z in re.findall(r"<td>(.*?)</td>", zeilen[0][1])]
    assert len(stoffe) == len(werte) == 5
    return dict(zip(stoffe, werte))


# ---------- Setzen ----------

CSS = """
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Liberation Sans", Arial, Helvetica, sans-serif; color: #1f2328; font-size: 9pt; line-height: 1.27;
    -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .blatt { width: 210mm; height: 297mm; padding: 10mm 13mm 8mm; display: flex; flex-direction: column; overflow: hidden;
    break-after: page; page-break-after: always; }
  .blatt:last-child { break-after: auto; page-break-after: auto; }
  h1 { font-size: 15pt; line-height: 1.2; margin: 0 0 2.6mm; }
  .begriffe { border: 0.7pt solid #1f2328; border-radius: 2mm; padding: 1.2mm 2.4mm 1.4mm; margin: 0 0 2.8mm; }
  .begriffe > b { display: block; font-size: 9pt; margin-bottom: 0.6mm; }
  .begriff { display: inline-block; border: 0.6pt solid #1f2328; border-radius: 1.2mm; padding: 0 1.3mm; margin: 0.3mm 0.4mm 0.3mm 0; line-height: 1.25; }
  .aufgabe { margin: 0 0 2.3mm; }
  .aufgabe:last-child { margin-bottom: 0; }
  .aufgabe > h2 { font-size: 10.4pt; margin: 0 0 0.9mm; display: flex; align-items: center; gap: 2mm; }
  .aufgabe > h2 .nr { background: #1f2328; color: #ffffff; border-radius: 1mm; padding: 0 1.5mm; font-size: 9.6pt; line-height: 1.35; }
  /* Aufgaben zu optionalen Abschnitten der Seite: gestrichelt umrandet und mit der Marke „optional“, wie dort. */
  .aufgabe.optional { border: 0.8pt dashed #59636e; border-radius: 2mm; padding: 1.1mm 2.2mm 1.4mm; }
  .optional-marke { display: inline-block; border: 0.6pt dashed #59636e; border-radius: 3mm; padding: 0 1.4mm; color: #59636e;
    font-size: 6.8pt; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; line-height: 1.35; vertical-align: 0.5pt; }
  p { margin: 0 0 1mm; }
  .luecke { display: inline-block; width: var(--b, 26mm); border-bottom: 0.7pt solid #1f2328; height: 0.95em; }
  .linie { border-bottom: 0.6pt solid #8a939d; height: 6.3mm; }
  table { border-collapse: collapse; width: 100%; margin: 0 0 1.2mm; font-variant-numeric: tabular-nums; }
  th, td { border: 0.6pt solid #59636e; padding: 0.4mm 1.6mm; text-align: left; vertical-align: middle; }
  th { background: #e8ecf1; font-weight: 700; }
  td.leer { height: 7.4mm; }
  td.mitte, th.mitte { text-align: center; }
  figure { margin: 0 0 1mm; }
  figure svg { display: block; }
  figcaption { font-size: 7.8pt; color: #59636e; margin-top: 0.4mm; }
  .zentriert { display: flex; flex-direction: column; align-items: center; }
  .neben { display: flex; gap: 5mm; align-items: flex-start; }
  .neben > * { flex: 1 1 0; min-width: 0; }
  .merke { border: 0.8pt solid #2f6fd0; border-radius: 2mm; background: #f3f7fd; padding: 1.5mm 2.6mm 1.2mm; margin: 0 0 2.5mm; }
  .formel { font-family: "Liberation Serif", "Times New Roman", serif; font-size: 11pt; }
  .nachschlagen { border: 0.7pt solid #1f2328; border-radius: 2mm; padding: 1.2mm 2.4mm 1.4mm; font-size: 7.6pt; line-height: 1.2; margin-top: auto; }
  .nachschlagen > b { display: block; margin-bottom: 0.4mm; }
  .nachschlagen ul { margin: 0; padding-left: 4mm; }
  .nachschlagen a { color: #1d4ed8; text-decoration: none; }
  .teil { margin: 0 0 0.8mm; }
  .teil > b:first-child { margin-right: 0.8mm; }
  sub { font-size: 70%; }
  .bruch { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 0.6mm; line-height: 1.1; }
  .bruch > .z { border-bottom: 0.6pt solid currentColor; padding: 0 0.6mm; }
  .bruch > .n { padding: 0 0.6mm; }
  /* Lösungsblatt: dichter gesetzt, eine Seite. */
  .loesung h1 { font-size: 14pt; margin-bottom: 2mm; }
  .loesung h2 { font-size: 10.2pt; margin: 2mm 0 0.6mm; }
  .loesung p { margin: 0 0 0.6mm; }
  .loesung table { margin-bottom: 0.8mm; }
  .loesung th, .loesung td { padding: 0.35mm 1.6mm; }
  .quelle { font-size: 8pt; color: #59636e; margin-top: 2mm; }
"""


def dokument(titel, seiten, loesung=False):
    # „Abb. 3“ bricht nie zwischen Kürzel und Nummer um.
    seiten = [re.sub(r"Abb\. (\d)", "Abb.&nbsp;\\1", s_) for s_ in seiten]
    # Ein gerechneter Wert und seine Einheit bleiben in einer Zeile („≈ 1,07 bar“, nicht „1,07“ | „bar“).
    seiten = [re.sub(r'(<span class="w"[^>]*>[^<]*</span>) (bar|kJ|mm³|mm|cm³|l|K|°C)(?=[\s.,;:)<])', "\\1&nbsp;\\2", s_) for s_ in seiten]
    blaetter = "\n".join(f'<div class="blatt{" loesung" if loesung else ""}">{s}</div>' for s in seiten)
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


def begriffe_kasten(begriffe, lueckentexte, abbildungen=()):
    """Der Kasten mit den Fachbegriffen. lueckentexte: alle Lückentexte in der Reihenfolge des Blatts; abbildungen: Listen von
    Begriffen, mit denen eine Abbildung beschriftet wird, in deren Reihenfolge."""
    begriffe = mische_begriffe(begriffe, [l.antworten for l in lueckentexte] + [list(a) for a in abbildungen])
    chips = "".join(f'<span class="begriff">{html.escape(b)}</span>' for b in begriffe)
    return f'<div class="begriffe" data-begriffe="{html.escape(json.dumps(begriffe))}"><b>Fachbegriffe zum Einsetzen:</b>{chips}</div>'


OPTIONAL = '<span class="optional-marke">optional</span>'


def aufgabe(nr, titel, abschnitt, inhalt, optional=False):
    """Eine Aufgabe des Arbeitsblatts. data-abschnitt nennt den Abschnitt der Seite, den sie abfragt. Fragt sie einen
    optionalen Abschnitt ab, ist sie selbst optional: gestrichelt und mit Marke, und sie steht am Ende des Blatts."""
    klasse = "aufgabe optional" if optional else "aufgabe"
    return (f'<section class="{klasse}" data-nr="{nr}" data-abschnitt="{abschnitt}">'
            f'<h2><span class="nr">{nr}</span>{titel}{" " + OPTIONAL if optional else ""}</h2>{inhalt}</section>')


def bruch(z, n):
    return f'<span class="bruch"><span class="z">{z}</span><span class="n">{n}</span></span>'


def luecke(breite=26):
    return f'<span class="luecke" style="--b: {breite}mm"></span>'


class Lueckentext:
    """Ein Text mit Lücken. Die Antworten stehen mit dem Text zusammen — so kann das Lösungsblatt keine anderen
    Wörter nennen, als die Lücken verlangen, und jede Antwort muss ein Fachbegriff aus dem Kasten sein."""
    def __init__(self, teile, begriffe):
        self.teile = teile
        self.antworten = [t[1] for t in teile if isinstance(t, tuple)]
        for a in self.antworten:
            assert a in begriffe, f"Lückenwort „{a}“ steht nicht bei den Fachbegriffen"

    def blatt(self):
        aus = []
        for t in self.teile:
            aus.append(luecke(t[0]) if isinstance(t, tuple) else t)
        return f'<span class="lueckentext" data-luecken="{len(self.antworten)}">{"".join(aus)}</span>'

    def loesung(self, anzeige=None):
        """Die Antworten in der Reihenfolge der Lücken; anzeige ersetzt die schlichte Aufzählung (sie muss die
        Antworten in derselben Reihenfolge nennen — das prüft das Skript)."""
        text_ = anzeige or " · ".join(self.antworten)
        pos = 0
        for a in self.antworten:
            pos = text_.find(a, pos)
            assert pos >= 0, f"Lösung nennt „{a}“ nicht in der Reihenfolge der Lücken: {text_}"
        return f'<span class="antworten" data-antworten="{html.escape(json.dumps(self.antworten))}">{text_}</span>'


def linien(n):
    return "".join('<div class="linie"></div>' for _ in range(n))


def teil(b, text):
    return f'<p class="teil"><b>{b})</b> {text}</p>'


def figur(svg, unterschrift, zentriert=False):
    klasse = ' class="zentriert"' if zentriert else ""
    return f'<figure{klasse}>{svg}<figcaption>{unterschrift}</figcaption></figure>'


# ---------- SVG ----------
# Gezeichnet wird in Millimetern (viewBox = Breite × Höhe in mm), damit Schrift und Linien auf allen Blättern
# gleich groß werden. Die Prüfung liest Achsen über data-wert-x / data-wert-y zurück.

SCHWARZ, GRAU, HELLGRAU, BLAU, HELLBLAU, ROT, GRUEN, ORANGE = "#1f2328", "#59636e", "#c9d1d9", "#2f6fd0", "#dbe7f8", "#c0392b", "#157347", "#b3650a"
TEILCHEN = "#b8cdf2"


def f(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def svg(b, h, inhalt, skala=1.0, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return (f'<svg viewBox="0 0 {f(b)} {f(h)}" width="{f(b * skala)}mm" height="{f(h * skala)}mm" xmlns="http://www.w3.org/2000/svg"'
            f' font-family="Liberation Sans, Arial, sans-serif"{a}>{"".join(inhalt)}</svg>')


def linie(x1, y1, x2, y2, farbe=SCHWARZ, breite=0.25, strich=None, **attr):
    s = f' stroke-dasharray="{strich}"' if strich else ""
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{farbe}" stroke-width="{f(breite)}"{s}{a}/>'


def kasten(x, y, b, h, rand=SCHWARZ, fuell="#ffffff", breite=0.25, radius=1.2, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(b)}" height="{f(h)}" rx="{f(radius)}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"{a}/>'


def kreis(x, y, r=1.6, fuell=TEILCHEN, rand=BLAU, breite=0.22):
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fuell}" stroke="{rand}" stroke-width="{f(breite)}"/>'


def text(x, y, inhalt, groesse=2.6, farbe=SCHWARZ, anker="middle", fett=False, **attr):
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    gewicht = ' font-weight="700"' if fett else ""
    return (f'<text x="{f(x)}" y="{f(y)}" font-size="{f(groesse)}" fill="{farbe}" text-anchor="{anker}"'
            f'{gewicht}{a}>{inhalt}</text>')


def pfeil(x1, y1, x2, y2, farbe=SCHWARZ, breite=0.3, spitze=1.4, **attr):
    """Linie mit Spitze am Ende (x2, y2)."""
    lg = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / lg, (y2 - y1) / lg
    bx, by = x2 - ux * spitze, y2 - uy * spitze
    nx, ny = -uy * spitze * 0.45, ux * spitze * 0.45
    return (linie(x1, y1, bx, by, farbe, breite, **attr) +
            f'<polygon points="{f(x2)},{f(y2)} {f(bx + nx)},{f(by + ny)} {f(bx - nx)},{f(by - ny)}" fill="{farbe}"/>')


def bogenpfeil(x1, y1, x2, y2, hoehe, farbe=SCHWARZ, breite=0.3, **attr):
    """Ein Bogen von (x1, y1) nach (x2, y2) über eine quadratische Kurve; hoehe < 0 nach oben."""
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + hoehe
    a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
    # Richtung der Spitze: Tangente am Ende der Kurve.
    tx, ty = x2 - mx, y2 - my
    lg = math.hypot(tx, ty)
    ux, uy = tx / lg, ty / lg
    s = 1.4
    bx, by = x2 - ux * s, y2 - uy * s
    nx, ny = -uy * s * 0.45, ux * s * 0.45
    return (f'<path d="M {f(x1)} {f(y1)} Q {f(mx)} {f(my)} {f(bx)} {f(by)}" fill="none" stroke="{farbe}" stroke-width="{f(breite)}"{a}/>'
            f'<polygon points="{f(x2)},{f(y2)} {f(bx + nx)},{f(by + ny)} {f(bx - nx)},{f(by - ny)}" fill="{farbe}"/>')


class Achsen:
    """Ein Koordinatensystem mit Kästchengitter. Werte → Millimeter; die Gitterlinien tragen ihre Werte."""
    def __init__(self, x0, y0, b, h, xmin, xmax, ymin, ymax):
        self.x0, self.y0, self.b, self.h = x0, y0, b, h
        self.xmin, self.xmax, self.ymin, self.ymax = xmin, xmax, ymin, ymax

    def X(self, x):
        return self.x0 + (x - self.xmin) / (self.xmax - self.xmin) * self.b

    def Y(self, y):
        return self.y0 + self.h - (y - self.ymin) / (self.ymax - self.ymin) * self.h

    def gitter(self, xschritt, yschritt, xname, yname, xfein=None, yfein=None, xmarken=None, ymarken=None, xstellen=0, ystellen=0):
        t = []
        # Feines Gitter zum Einzeichnen, darüber die beschrifteten Linien.
        for schritt, achse in ((xfein, "x"), (yfein, "y")):
            if not schritt:
                continue
            lo, hi = (self.xmin, self.xmax) if achse == "x" else (self.ymin, self.ymax)
            k = math.ceil(lo / schritt - 1e-9)
            while k * schritt <= hi + 1e-9:
                v = k * schritt
                if achse == "x":
                    t.append(linie(self.X(v), self.y0, self.X(v), self.y0 + self.h, "#e3e8ee", 0.15))
                else:
                    t.append(linie(self.x0, self.Y(v), self.x0 + self.b, self.Y(v), "#e3e8ee", 0.15))
                k += 1
        xs = xmarken if xmarken is not None else [self.xmin + i * xschritt for i in range(int(round((self.xmax - self.xmin) / xschritt)) + 1)]
        ys = ymarken if ymarken is not None else [self.ymin + i * yschritt for i in range(int(round((self.ymax - self.ymin) / yschritt)) + 1)]
        for v in xs:
            t.append(linie(self.X(v), self.y0, self.X(v), self.y0 + self.h, HELLGRAU, 0.2, data_wert_x=f"{v:g}"))
            t.append(text(self.X(v), self.y0 + self.h + 3.2, de(v, xstellen), 2.3, GRAU))
        for v in ys:
            t.append(linie(self.x0, self.Y(v), self.x0 + self.b, self.Y(v), HELLGRAU, 0.2, data_wert_y=f"{v:g}"))
            t.append(text(self.x0 - 1.2, self.Y(v) + 0.8, de(v, ystellen), 2.3, GRAU, "end"))
        # Achsen: die x-Achse bei y = 0, falls sie im Bild liegt.
        ya = self.Y(0) if self.ymin <= 0 <= self.ymax else self.y0 + self.h
        t.append(linie(self.x0, ya, self.x0 + self.b, ya, SCHWARZ, 0.3))
        xa = self.X(0) if self.xmin <= 0 <= self.xmax else self.x0
        t.append(linie(xa, self.y0 - 1.5, xa, self.y0 + self.h, SCHWARZ, 0.3))
        t.append(text(self.x0 + self.b / 2, self.y0 + self.h + 6.6, xname, 2.4, GRAU))
        t.append(text(self.x0 + 1.5, self.y0 - 2.2, yname, 2.4, GRAU, "start"))
        return t

    def zug(self, punkte, farbe=BLAU, breite=0.55, **attr):
        a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
        p = " ".join(f"{f(self.X(x))},{f(self.Y(y))}" for x, y in punkte)
        return f'<polyline points="{p}" fill="none" stroke="{farbe}" stroke-width="{f(breite)}" stroke-linejoin="round"{a}/>'

    def punkt(self, x, y, farbe=SCHWARZ, **attr):
        a = "".join(f' {k.replace("_", "-")}="{v}"' for k, v in attr.items())
        return f'<circle cx="{f(self.X(x))}" cy="{f(self.Y(y))}" r="0.7" fill="{farbe}"{a}/>'


def gitter_daten(achsen):
    """Die Lage des Koordinatensystems als Attribute — die Prüfung rechnet daraus Werte zurück."""
    return {"data_achsen": "1"}


# ---------- Teilchenbilder ----------

FEST = [(x, y) for y in (0, 1, 2, 3) for x in (0, 1, 2, 3)]
# Flüssig: dicht, aber ohne Ordnung — die Lagen sind fest gewählt, damit jedes Blatt gleich aussieht.
FLUESSIG = [(0.1, 0.25), (1.05, 0.1), (2.0, 0.3), (2.95, 0.2), (0.55, 1.15), (1.5, 1.05), (2.45, 1.2), (3.3, 1.1),
            (0.0, 2.1), (0.95, 2.05), (1.9, 2.15), (2.85, 2.05), (3.6, 2.2)]
GAS = [(0.4, 0.4), (4.5, 0.2), (2.7, 1.6), (0.9, 3.0), (3.0, 3.4), (5.0, 2.5)]


def teilchenbild(art, x, y, b, h, r=1.7, abstand=3.6):
    """Kasten mit Teilchen. fest: regelmäßiges Gitter, flüssig: dicht ungeordnet, gasförmig: weit verteilt."""
    t = [kasten(x, y, b, h, GRAU, "#ffffff", 0.25, 1.2, data_zustand=art)]
    if art == "fest":
        lagen, sx, sy = FEST, abstand, abstand
        bx, by = 3 * sx, 3 * sy
    elif art == "fluessig":
        lagen, sx, sy = FLUESSIG, abstand, abstand * 0.95
        bx, by = 3.6 * sx, 2.2 * sy
    else:
        lagen, sx, sy = GAS, b / 6.4, h / 4.4
        bx, by = 5.0 * sx, 3.4 * sy
    ox, oy = x + (b - bx) / 2, y + (h - by) / 2
    for (u, v) in lagen:
        t.append(kreis(ox + u * sx, oy + v * sy, r))
    return t


# ════════════════ Blatt 1: Aggregatzustände (nach der Vorlage des Projektinhabers) ════════════════

# Schmelz- und Siedetemperaturen bei normalem Luftdruck (gerundet). Eisen: 1538 °C und 2862 °C — die Vorlage hatte
# 1535 °C und 3070 °C aus älteren Tabellen; am Ergebnis der Aufgabe ändert das nichts.
STOFFE_TEMP = [("Wasser", 0, 100), ("Quecksilber", -39, 357), ("Stickstoff", -210, -196), ("Eisen", 1538, 2862)]
PRUEF_TEMP = [-100, 20, 1600]


def zustand(schmelz, siede, temp):
    return "f" if temp < schmelz else "fl" if temp < siede else "g"


def abb_teilchen_abc():
    zellen = []
    for art in ("fest", "fluessig", "gas"):
        zellen.append(svg(32, 21, teilchenbild(art, 1, 1, 30, 19, 1.55, 3.3)))
    return zellen


def abb_temperaturen():
    """Wasser bei verschiedenen Temperaturen: Skala −20 … 120 °C, gestrichelt die Schmelz- und Siedetemperatur."""
    a = Achsen(12, 0, 150, 1, -20, 120, 0, 1)
    t = []
    oben, bh = 18.5, 5.0          # Balken
    # Teilchenbilder über den Bereichen, mit einem Stiel zum Balken.
    for art, mitte, b in (("fest", -10, 18), ("fluessig", 50, 34), ("gas", 110, 18)):
        x = a.X(mitte) - b / 2
        t += teilchenbild(art, x, 1, b, 12, 1.05, 2.4 if art == "fest" else 2.4)
        t.append(linie(a.X(mitte), 13, a.X(mitte), oben, GRAU, 0.2))
    for von, bis, name, farbe in ((-20, 0, "fest", "#c5d8f5"), (0, 100, "flüssig", "#e6eefb"), (100, 120, "gasförmig", "#f4f7fc")):
        t.append(kasten(a.X(von), oben, a.X(bis) - a.X(von), bh, GRAU, farbe, 0.2, 0, data_bereich=name))
        t.append(text((a.X(von) + a.X(bis)) / 2, oben + 3.6, name, 2.4, SCHWARZ, fett=True))
    for v in range(-20, 121, 20):
        t.append(linie(a.X(v), oben + bh, a.X(v), oben + bh + 1.2, SCHWARZ, 0.2, data_wert_x=str(v)))
        t.append(text(a.X(v), oben + bh + 4.2, de(v, 0), 2.3, GRAU))
    for v, rolle in ((0, "schmelz"), (100, "siede")):
        t.append(linie(a.X(v), 11, a.X(v), oben + bh + 1.2, BLAU, 0.3, "1 0.8", data_rolle=rolle, data_wert=str(v)))
    t.append(text(a.X(50), oben + bh + 8.3, "Temperatur in °C", 2.3, GRAU))
    return svg(174, 34, t, data_abb="temperaturen")


def abb_energie_wirkungen():
    t = []
    def zweizeilig(x, y, b, h, z1, z2, fett=False, fuell="#ffffff", rand=GRAU):
        return [kasten(x, y, b, h, rand, fuell, 0.25, 1.2), text(x + b / 2, y + h / 2 - 0.4, z1, 2.4, SCHWARZ, fett=fett), text(x + b / 2, y + h / 2 + 2.6, z2, 2.4, SCHWARZ, fett=fett)]
    t += zweizeilig(2, 9, 28, 10, "Energie wird", "zugeführt")
    t += zweizeilig(46, 1, 50, 10, "Bewegungsenergie der", "Teilchen nimmt zu")
    t += zweizeilig(46, 17, 50, 10, "Bindungen zwischen den", "Teilchen werden gelöst", True, HELLBLAU, BLAU)
    t += zweizeilig(112, 1, 50, 10, "Temperatur steigt,", "Zustand bleibt gleich")
    t += zweizeilig(112, 17, 50, 10, "Temperatur konstant,", "Zustand ändert sich", False, HELLBLAU, BLAU)
    t.append(linie(30, 14, 38, 14, SCHWARZ, 0.25))
    t.append(linie(38, 6, 38, 22, SCHWARZ, 0.25))
    t.append(pfeil(38, 6, 46, 6))
    t.append(pfeil(38, 22, 46, 22))
    t.append(pfeil(96, 6, 112, 6))
    t.append(pfeil(96, 22, 112, 22))
    return svg(164, 28, t)


UEBERGAENGE = [  # (von, nach, Fachbegriff, Vorzeichen der Energie)
    ("fest", "flüssig", "Schmelzen", "+"), ("flüssig", "fest", "Erstarren", "−"),
    ("flüssig", "gasförmig", "Verdampfen", "+"), ("gasförmig", "flüssig", "Kondensieren", "−"),
    ("fest", "gasförmig", "Sublimieren", "+"), ("gasförmig", "fest", "Resublimieren", "−")]


def abb_uebergaenge():
    t = []
    kx = {"fest": 8, "flüssig": 58, "gasförmig": 108}
    bb, by, bh = 26, 13, 8
    for name, x in kx.items():
        t.append(kasten(x, by, bb, bh, SCHWARZ, "#ffffff", 0.3, 1.4, data_zustand=name))
        t.append(text(x + bb / 2, by + 6.1, name, 2.6, SCHWARZ, fett=True))

    def schild(x, y):
        return [linie(x - 7.5, y, x + 3, y, SCHWARZ, 0.2), kasten(x + 4, y - 2.4, 2.6, 2.6, SCHWARZ, "#ffffff", 0.2, 0.2)]
    paare = [("fest", "flüssig"), ("flüssig", "gasförmig")]
    for a_, b_ in paare:
        x1, x2 = kx[a_] + bb + 1, kx[b_] - 1
        m = (x1 + x2) / 2
        t.append(f'<g data-von="{a_}" data-nach="{b_}">' + pfeil(x1, by + 3.2, x2, by + 3.2) + "".join(schild(m, by - 1.2)) + "</g>")
        t.append(f'<g data-von="{b_}" data-nach="{a_}">' + pfeil(x2, by + 6.8, x1, by + 6.8) + "".join(schild(m, by + bh + 4.6)) + "</g>")
    # Außen: direkt von fest nach gasförmig (oben) und zurück (unten).
    xa, xg = kx["fest"] + bb / 2, kx["gasförmig"] + bb / 2
    t.append('<g data-von="fest" data-nach="gasförmig">' + bogenpfeil(xa, by, xg, by, -22) + "".join(schild((xa + xg) / 2, 5.6)) + "</g>")
    t.append('<g data-von="gasförmig" data-nach="fest">' + bogenpfeil(xg, by + bh, xa, by + bh, 22) + "".join(schild((xa + xg) / 2, by + bh + 9.0)) + "</g>")
    return svg(142, 34, t, data_abb="uebergaenge")


def erwaermung(E):
    """100 g Eis von −10 °C bis alles verdampft ist: die vier Abschnitte und ihre Energien in kJ."""
    m = 0.1
    teile = [("A", "Eis erwärmen (−10 °C → 0 °C)", m * E["eis"] * 10, "erwaermen", {"m": m, "c": E["eis"], "dT": 10}),
             ("B", "Eis schmelzen bei 0 °C", m * E["schmelzen"], "umwandeln", {"m": m, "q": E["schmelzen"]}),
             ("C", "Wasser erwärmen (0 °C → 100 °C)", m * E["wasser"] * 100, "erwaermen", {"m": m, "c": E["wasser"], "dT": 100}),
             ("D", "Wasser verdampfen bei 100 °C", m * E["verdampfen"], "umwandeln", {"m": m, "q": E["verdampfen"]})]
    summen, s = [], 0.0
    for teil_ in teile:
        s += teil_[2]
        summen.append(s)
    gleich(summen[-1], m * (E["eis"] * 10 + E["schmelzen"] + E["wasser"] * 100 + E["verdampfen"]), "Erwärmung: Summe")
    return teile, summen


def abb_erwaermung(E=None, loesung=False, skala=1.0):
    a = Achsen(11, 4.5, 76, 37, 0, 320, -20, 120)
    t = a.gitter(40, 20, "zugeführte Energie in kJ", "Temperatur in °C", xfein=20, yfein=10)
    if loesung:
        teile, summen = erwaermung(E)
        punkte = [(0, -10), (summen[0], 0), (summen[1], 0), (summen[2], 100), (summen[3], 100)]
        t.append(a.zug(punkte, BLAU, 0.6, data_kurve="erwaermung", data_punkte=json.dumps(punkte)))
        lagen = [((punkte[0][0] + punkte[1][0]) / 2 + 9, -12), ((punkte[1][0] + punkte[2][0]) / 2, 6), ((punkte[2][0] + punkte[3][0]) / 2 - 9, 55), ((punkte[3][0] + punkte[4][0]) / 2, 106)]
        for (bx, by_), (name, *_rest) in zip(lagen, teile):
            t.append(text(a.X(bx), a.Y(by_), name, 2.8, SCHWARZ, fett=True, data_abschnitt_kurve=name))
    return svg(91, 50, t, skala, data_abb="erwaermung")


def abb_bindungen():
    t = []
    def bild(x, art):
        t.append(kasten(x, 1, 30, 19, GRAU, "#ffffff", 0.25, 1.2))
        if art == "fest":
            pts = [(x + 8 + 7 * i, 4.8 + 5.4 * j) for j in range(3) for i in range(3)]
            for (px, py) in pts:
                if px + 7 <= x + 23: t.append(linie(px, py, px + 7, py, GRAU, 0.35))
                if py + 5.4 <= 16: t.append(linie(px, py, px, py + 5.4, GRAU, 0.35))
        elif art == "fluessig":
            pts = [(x + 7, 5.5), (x + 14, 4.2), (x + 21.5, 7), (x + 10, 11.5), (x + 18, 12.5), (x + 25, 11), (x + 6, 16), (x + 14, 16.8), (x + 23, 16.6)]
            for i, j in ((0, 3), (3, 4), (4, 5), (6, 7), (1, 2), (7, 8)):
                t.append(linie(*pts[i], *pts[j], GRAU, 0.3, "0.8 0.7"))
        else:
            pts = [(x + 6, 4.5), (x + 25, 4.2), (x + 15.5, 10), (x + 6.5, 16.5), (x + 25, 15.8)]
        for (px, py) in pts:
            t.append(kreis(px, py, 1.7))
    bild(2, "fest"); bild(62, "fluessig"); bild(122, "gas")
    for x, wort in ((35, "Schmelzen"), (95, "Verdampfen")):
        t.append(text(x + 12, 8.2, wort, 2.4, SCHWARZ, fett=True))
        t.append(pfeil(x, 10.5, x + 24, 10.5))
        t.append(text(x + 12, 14.6, "+ Energie", 2.2, GRAU))
    for x, z1, z2 in ((17, "viele feste Bindungen,", "Teilchen schwingen nur"), (77, "Bindungen gelockert,", "Teilchen verschiebbar"), (137, "keine Bindungen,", "Teilchen frei beweglich")):
        t.append(text(x, 23.4, z1, 2.2, GRAU)); t.append(text(x, 26.1, z2, 2.2, GRAU))
    return svg(154, 27, t)


WASSER_TEMP = [0, 2, 4, 6, 8, 10]          # Messwerte zum Einzeichnen


def abb_wasser(werte=None, skala=1.0):
    a = Achsen(11, 4.5, 72, 36, 0, 10, 0, 300)
    t = a.gitter(2, 50, "Temperatur ϑ in °C", "Volumen von 1 kg Wasser: 1000 ml und … mm³", xfein=1, yfein=25)
    if werte:
        t.append(a.zug([(x, werte[x]) for x in range(11)], BLAU, 0.45, data_kurve="wasser"))
        for x in WASSER_TEMP:
            t.append(a.punkt(x, werte[x], BLAU, data_messpunkt=json.dumps([x, werte[x]])))
    return svg(87, 49, t, skala, data_abb="wasser")


def abb_verdunsten():
    t = [kasten(1, 21, 66, 5, GRAU, "#e5e7ea", 0.25, 0), text(34, 24.6, "Haut", 2.3, SCHWARZ)]
    t.append(kasten(1, 13.2, 66, 7.8, "#9db7e3", "#eef4fc", 0.2, 0))
    for j, y in enumerate((15.4, 19.0)):
        for i in range(11):
            t.append(kreis(4 + 5.6 * i + (2.8 if j else 0), y, 1.35))
    for x, y in ((22, 7.5), (41, 4.8)):
        t.append(kreis(x, y, 1.35))
        t.append(pfeil(x, y - 1.8, x, y - 4.6, SCHWARZ, 0.22, 1.0))
    t.append(text(2, 4, "Luft", 2.3, GRAU, "start"))
    t.append(text(69, 15.8, "Wasser-", 2.2, GRAU, "start")); t.append(text(69, 18.6, "film", 2.2, GRAU, "start"))
    return svg(80, 27, t, 0.84)


def blatt1():
    E = energie_je_kilogramm()
    titel = "Aggregatzustände, Temperatur und Übergänge – Teilchenmodell"
    begriffe = ["Teilchenmodell", "Aggregatzustände", "Bewegungsenergie", "Bindungen", "Bindungsenergie", "schwingen",
                "verschiebbar", "Schmelztemperatur", "Siedetemperatur", "Schmelzen", "Erstarren", "Verdampfen",
                "Kondensieren", "Sublimieren", "Resublimieren", "Verdunsten", "absolute Nullpunkt", "Kelvin-Skala",
                "kleinstes Volumen", "Anomalie des Wassers"]
    W_ = wasser_mm3()
    l1 = Lueckentext(["Mit dem ", (26, "Teilchenmodell"), " erklärt man die drei ", (34, "Aggregatzustände"),
                      " fest, flüssig und gasförmig. Je höher die Temperatur ist, desto größer ist die ", (30, "Bewegungsenergie"),
                      " der Teilchen. Zwischen den Teilchen wirken Anziehungskräfte, die ", (20, "Bindungen"),
                      ". Im Festkörper können die Teilchen nur ", (20, "schwingen"), ", in einer Flüssigkeit sind sie ",
                      (20, "verschiebbar"), ", im Gas bewegen sie sich frei."], begriffe)
    l3 = Lueckentext(["Trage in Abb. 1 die ", (22, "Schmelztemperatur"), " und die ", (22, "Siedetemperatur"),
                      " von Wasser (in °C) an den gestrichelten Linien ein."], begriffe)
    l6 = Lueckentext(["Beim Schmelzen und Verdampfen wird die zugeführte Energie nicht für eine höhere ", (34, "Bewegungsenergie"),
                      " gebraucht, sondern zum Lösen der ", (22, "Bindungen"), " zwischen den Teilchen. Diese Energie heißt ",
                      (34, "Bindungsenergie"), "."], begriffe)
    l7 = Lueckentext(["Wer nass aus dem Wasser kommt, friert, auch bei warmer Luft. Erkläre das mit dem ", (22, "Verdunsten"),
                      " des Wassers und der dafür nötigen Energie (Abb. 5)."], begriffe)
    # Aufgabe 4 (Abschnitt 2) und Aufgabe 8 (Abschnitt 4)
    lk = Lueckentext(["Je kälter ein Stoff wird, desto langsamer bewegen sich seine Teilchen. Bei −273,15 °C stehen sie still: Das ist der ",
                      (34, "absolute Nullpunkt"), ". Dort beginnt die ", (26, "Kelvin-Skala"), "."], begriffe)
    lg1 = Lueckentext(["Bei 4 °C hat Wasser sein ", (32, "kleinstes Volumen"), ". Dieses ungewöhnliche Verhalten heißt ",
                       (38, "Anomalie des Wassers"), "."], begriffe)
    umrechnen = [("Wasser gefriert", 0, None), ("Körpertemperatur", 37, None), ("Gefrierschrank", -18, None), ("Stickstoff siedet", None, 77), ("Raumtemperatur", None, 293.15)]
    voll, fass = 750, 800          # ml Wasser, ml Fassungsvermögen
    assert voll * 1.09 > fass, "Die Flasche soll platzen"
    teile_, summen = erwaermung(E)
    verh = E["verdampfen"] / E["schmelzen"]

    # ---- Seite 1 ----
    bilder = abb_teilchen_abc()
    zeilen2 = ["Aggregatzustand", "Abstand der Teilchen", "Bewegung der Teilchen", "Bindung zwischen den Teilchen"]
    tab2 = ('<table data-tabelle="teilchenbilder"><tr><th style="width:23%"></th><th class="mitte">A</th><th class="mitte">B</th><th class="mitte">C</th></tr>'
            + "<tr><td></td>" + "".join(f'<td class="mitte">{b}</td>' for b in bilder) + "</tr>"
            + "".join(f'<tr><th>{z}</th><td class="leer"></td><td class="leer"></td><td class="leer"></td></tr>' for z in zeilen2) + "</table>")
    tab3 = ('<table data-tabelle="zustaende"><tr><th>Stoff</th><th>Schmelztemperatur</th><th>Siedetemperatur</th>'
            + "".join(f'<th class="mitte">bei {de(t_, 0)} °C</th>' for t_ in PRUEF_TEMP) + "</tr>"
            + "".join(f'<tr data-stoff="{s}" data-schmelz="{a}" data-siede="{b}"><td>{s}</td><td>{de(a, 0)} °C</td><td>{de(b, 0)} °C</td>' + '<td></td>' * len(PRUEF_TEMP) + "</tr>"
                      for s, a, b in STOFFE_TEMP) + "</table>")
    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l3, lk, l7, lg1, l6], [[u[2] for u in UEBERGAENGE]])
          + aufgabe(1, "Teilchenmodell wiederholen", "sec-teilchen", f"<p>{l1.blatt()}</p>")
          + aufgabe(2, "Aggregatzustände im Teilchenmodell", "sec-teilchen",
                    "<p>Die Teilchenbilder A bis C zeigen jeweils einen Aggregatzustand. Ergänze die Tabelle in Stichworten.</p>" + tab2)
          + aufgabe(3, "Aggregatzustände bei verschiedenen Temperaturen", "sec-teilchen sec-uebergaenge",
                    teil("a", l3.blatt()) + figur(abb_temperaturen(), "Abb. 1: Wasser bei verschiedenen Temperaturen (Teilchenbilder schematisch)")
                    + teil("b", "Trage ein, ob der Stoff bei der angegebenen Temperatur fest (f), flüssig (fl) oder gasförmig (g) ist.") + tab3
                    + teil("c", "Eisen ist bei 20 °C fest, Stickstoff dagegen gasförmig. Erkläre das mit den Bindungen zwischen den Teilchen.") + linien(2))
          + '<div class="merke"><p><b>Merke:</b> Zugeführte Energie erhöht entweder die Bewegung der Teilchen (die Temperatur steigt) oder sie '
            'löst Bindungen zwischen den Teilchen (der Aggregatzustand ändert sich, die Temperatur bleibt gleich).</p>'
          + figur(abb_energie_wirkungen(), "Abb. 2: Zwei Wirkungen zugeführter Energie") + "</div>")

    # ---- Seite 2 ----
    tab5 = ('<table data-tabelle="erwaermung"><tr><th colspan="2">Abschnitt</th><th>Energie</th></tr>'
            + "".join(f'<tr><th>{n}</th><td>{txt}</td><td>{w(e, de(e, 1) + " kJ", "energie_" + art, **geg)}</td></tr>' for n, txt, e, art, geg in teile_)
            + "</table>")
    tab4 = ('<table data-tabelle="kelvin"><tr><th></th>' + "".join(f"<th>{n}</th>" for n, *_ in umrechnen) + "</tr>"
            + "<tr><th>ϑ in °C</th>" + "".join(f'<td class="leer">{de(t_, 2) if t_ is not None else ""}</td>' for _, t_, _k in umrechnen) + "</tr>"
            + "<tr><th>T in K</th>" + "".join(f'<td class="leer">{de(k_, 2) if k_ is not None else ""}</td>' for _, _t, k_ in umrechnen) + "</tr></table>")
    tab8 = ('<table data-tabelle="wasser"><tr><th>ϑ in °C</th>' + "".join(f'<th class="mitte">{t_}</th>' for t_ in WASSER_TEMP) + "</tr>"
            + "<tr><th>1000 ml und … mm³</th>" + "".join(f'<td class="mitte">{W_[t_]}</td>' for t_ in WASSER_TEMP) + "</tr></table>")
    s2 = (aufgabe(4, "Der absolute Nullpunkt und die Kelvin-Skala", "sec-kelvin",
                  teil("a", lk.blatt()) + teil("b", "Rechne um und ergänze die Tabelle.") + tab4
                  + teil("c", "Jemand sagt: „40 °C ist doppelt so warm wie 20 °C.“ Prüfe das mit den Temperaturen in Kelvin.") + linien(3))
          + aufgabe(5, "Übergänge zwischen den Aggregatzuständen", "sec-uebergaenge",
                  "<p>Beschrifte die sechs Pfeile in Abb. 3 mit den Fachbegriffen. Die beiden äußeren Pfeile führen direkt von fest nach gasförmig "
                  "und zurück. Schreibe in das Kästchen daneben „+“, wenn Energie aufgenommen wird, und „−“, wenn sie abgegeben wird.</p>"
                  + figur(abb_uebergaenge(), "Abb. 3: Übergänge zwischen fest, flüssig und gasförmig", True))
          + aufgabe(6, "Erwärmen von Eis bis zum Verdampfen", "sec-uebergaenge",
                    "<p>100 g Eis (−10 °C) werden mit konstanter Heizleistung erhitzt, bis alles Wasser verdampft ist. Die Dauer jedes Abschnitts "
                    "ist proportional zur nötigen Energie.</p>"
                    + '<div class="neben"><div style="flex: 0 0 92mm">' + figur(abb_erwaermung(), "Abb. 4: Koordinatensystem zum Einzeichnen") + "</div><div>"
                    + tab5 + teil("a", "Zeichne den Temperaturverlauf in Abb. 4 ein und beschrifte die Abschnitte A bis D.")
                    + teil("b", "Beschreibe die Temperatur in B und D, obwohl Energie zugeführt wird.") + linien(3) + "</div></div>")
          + aufgabe(7, "Verdunsten", "sec-uebergaenge",
                    '<div class="neben"><div style="flex: 0 0 72mm">' + figur(abb_verdunsten(), "Abb. 5: Wasserfilm auf der Haut") + "</div><div>"
                    + f"<p>{l7.blatt()}</p>" + linien(4) + "</div></div>"))

    # ---- Seite 3 ----
    s3 = (aufgabe(8, "Grenzen des Teilchenmodells", "sec-grenzen",
                  "<p>Das einfache Teilchenmodell sagt: Wärmer heißt mehr Bewegung, also mehr Abstand und mehr Platz. Prüfe es an 1 kg Wasser:</p>" + tab8
                  + '<div class="neben"><div style="flex: 0 0 90mm">' + figur(abb_wasser(), "Abb. 6: Koordinatensystem zum Einzeichnen") + "</div><div>"
                  + teil("a", "Trage die Messwerte in Abb. 6 ein und verbinde sie.") + teil("b", lg1.blatt())
                  + teil("c", "In welchem Temperaturbereich widerspricht die Messung dem Modell? Erkläre es mit dem Gitter der Teilchen im Eis.") + linien(3) + "</div></div>"
                  + teil("d", f"In eine Flasche passen {fass} ml. Darf man sie mit {voll} ml Wasser ins Gefrierfach legen? Wasser braucht nach dem Gefrieren 1,09-mal so viel Platz. Rechne.") + linien(3)
                  + teil("e", "Ein Gummiband, an dem ein Gewicht hängt, zieht sich beim Erwärmen zusammen. Seine Teilchen sind keine Kugeln, sondern lange Ketten. "
                              "Erkläre damit, warum das Gewicht angehoben wird.") + linien(3)
                  + teil("f", "Ist das einfache Teilchenmodell deshalb falsch? Nenne einen Vorgang, den es richtig beschreibt.") + linien(2))
          + aufgabe(9, "Bindungsenergie", "sec-bindung",
                    figur(abb_bindungen(), "Abb. 7: Bindungen zwischen den Teilchen im festen, flüssigen und gasförmigen Zustand", True)
                    + teil("a", l6.blatt())
                    + teil("b", f"Zum Schmelzen von 1 kg Eis braucht man {de(E['schmelzen'], 0)} kJ, zum Verdampfen von 1 kg Wasser "
                                f"{de(E['verdampfen'], 0)} kJ. Berechne, wievielmal so viel Energie das Verdampfen braucht, und erkläre den Unterschied mit Abb. 7.")
                    + linien(2) + teil("c", "Dampf von 100 °C verbrüht stärker als Wasser von 100 °C. Begründe mit der Bindungsenergie.") + linien(1), optional=True)
          + nachschlagen([
              ("LEIFIphysik – Teilchenmodell", "(mit Animation)", "https://www.leifiphysik.de/waermelehre/temperatur-und-teilchenmodell/grundwissen/teilchenmodell"),
              ("LEIFIphysik – Phasenübergänge", "(Erwärmungskurve, Bindungen)", "https://www.leifiphysik.de/waermelehre/innere-energie-waermekapazitaet/grundwissen/phasenuebergaenge"),
              ("LEIFIphysik – Spezifische Schmelz- und Verdampfungswärme", "", "https://www.leifiphysik.de/waermelehre/innere-energie-waermekapazitaet/grundwissen/spezifische-schmelz-und-verdampfungswaerme"),
              ("PhET-Simulation „Aggregatzustände: Grundbegriffe“", "(Teilchen erhitzen und abkühlen)", "https://phet.colorado.edu/de/simulations/states-of-matter-basics")]))

    # ---- Lösungsblatt ----
    lsg2 = ('<table data-tabelle="teilchenbilder-loesung"><tr><th style="width:20%"></th><th>A</th><th>B</th><th>C</th></tr>'
            '<tr><th>Aggregatzustand</th><td>fest</td><td>flüssig</td><td>gasförmig</td></tr>'
            '<tr><th>Abstand</th><td>klein, regelmäßig angeordnet</td><td>klein, unregelmäßig</td><td>sehr groß</td></tr>'
            '<tr><th>Bewegung</th><td>schwingen um feste Plätze</td><td>gegeneinander verschiebbar</td><td>schnell und frei</td></tr>'
            '<tr><th>Bindung</th><td>stark</td><td>vorhanden, aber lösbar</td><td>praktisch keine</td></tr></table>')
    lsg3 = ('<table data-tabelle="zustaende-loesung"><tr><th>Stoff</th>' + "".join(f"<th>{de(t_, 0)} °C</th>" for t_ in PRUEF_TEMP) + "</tr>"
            + "".join(f"<tr><td>{s}</td>" + "".join(f'<td>{w(zustand(a, b, t_), zustand(a, b, t_), "zustand", schmelz=a, siede=b, temp=t_)}</td>' for t_ in PRUEF_TEMP) + "</tr>"
                      for s, a, b in STOFFE_TEMP) + "</table>")
    lsg4 = " · ".join(f'<span data-uebergang="{v}|{n}" data-begriff="{b}" data-vz="{z}">{"außen: " if {v, n} == {"fest", "gasförmig"} and v == "fest" else ""}{v} → {n}: {b} ({z})</span>'
                      for v, n, b, z in UEBERGAENGE)
    lsg_k = " · ".join(f"{n}: " + (w(K(t_), de(K(t_), 2) + " K", "kelvin", t=t_) if t_ is not None else w(k_ - NULLPUNKT, de(k_ - NULLPUNKT, 2) + " °C", "celsius", T=k_))
                       for n, t_, k_ in umrechnen)
    # Aufzählung „a, b, c und d“ — aus der Liste gebaut, nicht durch Zerlegen des Textes (die Werte tragen JSON).
    summen_w = [w(s_, de(s_, 1) + " kJ", "summe", werte=[t_[2] for t_ in teile_[:i + 1]]) for i, s_ in enumerate(summen)]
    summen_txt = ", ".join(summen_w[:-1]) + " und " + summen_w[-1]
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + "<h2>Aufgabe 1</h2><p>" + l1.loesung() + "</p>"
               + "<h2>Aufgabe 2</h2>" + lsg2
               + "<h2>Aufgabe 3</h2><p><b>a)</b> " + l3.loesung(f"Schmelztemperatur {de(STOFFE_TEMP[0][1], 0)} °C, Siedetemperatur {de(STOFFE_TEMP[0][2], 0)} °C") + ". <b>b)</b></p>" + lsg3
               + "<p><b>c)</b> Zwischen den Eisenteilchen wirken so starke Bindungen, dass die Bewegungsenergie bei 20 °C nicht zum Lösen reicht. "
                 "Stickstoffteilchen sind nur sehr schwach gebunden. Je stärker die Bindungen, desto höher liegen Schmelz- und Siedetemperatur.</p>"
               + "<h2>Aufgabe 4</h2><p><b>a)</b> " + lk.loesung() + ". <b>b)</b> " + lsg_k + ". <b>c)</b> Nein: "
               + w(K(20), de(K(20), 2) + " K", "kelvin", t=20) + " und " + w(K(40), de(K(40), 2) + " K", "kelvin", t=40)
               + ", das ist nur das " + w(K(40) / K(20), de(K(40) / K(20), 2), "verhaeltnis_kelvin", t1=20, t2=40) + "-Fache.</p>"
               + "<h2>Aufgabe 5</h2><p>" + lsg4 + ".</p>"
               + '<h2>Aufgabe 6</h2><div class="neben"><div style="flex: 0 0 66mm">' + figur(abb_erwaermung(E, True, 0.7), "Temperaturverlauf") + "</div><div>"
               + "<p><b>a)</b> Kurve mit zwei waagerechten Stücken (B bei 0 °C, D bei 100 °C). Die Abschnitte sind "
               + " : ".join(de(t_[2], 1) for t_ in teile_) + f" lang. Die Energien addieren sich zu {summen_txt}.</p>"
               + "<p><b>b)</b> In B und D bleibt die Temperatur konstant: Die Energie wird gebraucht, um die Bindungen zwischen den Teilchen zu lösen (Schmelzen, Verdampfen).</p></div></div>"
               + "<h2>Aufgabe 7</h2><p>Lücke: " + l7.loesung() + ". Beim Verdunsten verlassen die schnellsten Wasserteilchen die Flüssigkeit und lösen dabei ihre Bindungen. "
                 "Die nötige Energie wird der Haut entzogen, die Haut kühlt ab.</p>"
               + '<h2>Aufgabe 8</h2><div class="neben"><div style="flex: 0 0 62mm">' + figur(abb_wasser(W_, 0.69), "Volumen von 1 kg Wasser") + "</div><div>"
               + "<p><b>a)</b> Kurve mit dem tiefsten Punkt bei 4 °C. <b>b)</b> " + lg1.loesung() + ". <b>c)</b> Zwischen 0 °C und 4 °C: "
                 "Das Volumen wird kleiner, obwohl das Wasser wärmer wird. Im Eis bilden die Teilchen ein weites Gitter mit Löchern. Reste davon lösen sich "
                 "zwischen 0 °C und 4 °C auf, die Teilchen rücken dichter zusammen. <b>d)</b> Nein: "
               + f"{voll} ml · 1,09 = " + w(voll * 1.09, de(voll * 1.09, 1) + " ml", "eis", V=voll) + f", mehr als {fass} ml. Die Flasche platzt.</p></div></div>"
               + "<p><b>e)</b> Das Gewicht zieht die Ketten auseinander. Beim Erwärmen zappeln sie heftiger, knäueln sich stärker und ziehen ihre Enden zueinander. "
                 "<b>f)</b> Nein, es hat nur Grenzen. Richtig sagt es voraus, dass Schienen länger werden und Luft sich ausdehnt.</p>"
               + "<h2>Aufgabe 9 " + OPTIONAL + "</h2><p><b>a)</b> " + l6.loesung() + ". <b>b)</b> "
               + f"{de(E['verdampfen'], 0)} : {de(E['schmelzen'], 0)} ≈ " + w(verh, de(verh, 1), "verhaeltnis", a=E["verdampfen"], b=E["schmelzen"], stellen=1)
               + ". Beim Schmelzen werden die Bindungen nur gelockert, beim Verdampfen ganz gelöst und die Teilchen weit voneinander entfernt. "
                 "<b>c)</b> Beim Kondensieren auf der Haut wird die gesamte Bindungsenergie wieder frei, zusätzlich zur Wärme des 100 °C heißen Wassers.</p>"
               + f'<p class="quelle">Zahlenwerte wie auf der Seite „Aggregatzustände“ (Abschnitt 3, Tabelle „Energie je Kilogramm“): Schmelzen {de(E["schmelzen"], 0)} kJ, '
                 f'Verdampfen {de(E["verdampfen"], 0)} kJ, Eis erwärmen {de(E["eis"], 1)} kJ je Kelvin, Wasser erwärmen {de(E["wasser"], 2)} kJ je Kelvin, jeweils für 1 kg. '
                 "Schmelz- und Siedetemperaturen bei normalem Luftdruck.</p>")
    return {"seite": "aggregatzustaende", "titel": titel, "seiten": [s1, s2, s3], "loesung": loesung}


def nachschlagen(eintraege, titel="Nachschlagen und Animationen (online):"):
    """Hinweise zum Nachschlagen. Ein Eintrag ohne Adresse verweist auf einen Abschnitt des Lernpfads."""
    zeilen = []
    for name, zusatz, ziel in eintraege:
        z = f" {zusatz}" if zusatz else ""
        if ziel:
            anzeige = ziel.replace("https://", "").replace("www.", "")
            zeilen.append(f'<li><b>{name}</b>{z}: <a href="{ziel}">{anzeige}</a></li>')
        else:
            zeilen.append(f"<li><b>{name}</b>{z}</li>")
    return f'<div class="nachschlagen"><b>{titel}</b><ul>{"".join(zeilen)}</ul></div>'



# ════════════════ Blatt 2: Längenausdehnung ════════════════

def abb_messreihe(punkte=None, alpha=None, skala=1.0):
    a = Achsen(11, 4.5, 64, 34, 0, 60, 0, 1.2)
    t = a.gitter(10, 0.2, "Temperaturänderung ΔT in K", "Längenänderung ΔL in mm", xfein=5, yfein=0.1, ystellen=1)
    if punkte:
        for x, y in punkte:
            t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
        t.append(a.zug([(0, 0), (60, alpha * 60)], BLAU, 0.45, data_kurve="gerade", data_punkte=json.dumps([[0, 0], [60, alpha * 60]])))
    return svg(80, 47, t, skala, data_abb="messreihe")


def abb_meterstuecke(je_meter):
    t = []
    x0, y0, lg, h = 4, 9, 34, 5
    for i in range(3):
        x = x0 + i * lg
        t.append(kasten(x, y0, lg, h, ORANGE, "#f6dfc4", 0.3, 0.3, data_stueck=str(i + 1)))
        t.append(text(x + lg / 2, y0 + 3.6, "1 m", 2.3, SCHWARZ))
        t.append(pfeil(x + lg - 6, y0 - 2.2, x + lg + 1.5, y0 - 2.2, ROT, 0.25, 1.0))
        t.append(text(x + lg - 2, y0 - 3.6, f"+{de(je_meter, 2)} mm", 2.1, ROT))
    t.append(text(x0 + 1.5 * lg, y0 + h + 4.2, "Kupferstab aus drei Meterstücken, um 50 K erwärmt", 2.2, GRAU))
    return svg(112, 20, t, data_abb="meterstuecke")


def abb_bruecke():
    """Brücke auf zwei Widerlagern. Rechts liegt sie auf einem Absatz auf; zwischen ihrem Ende und der Wand des
    Widerlagers bleibt die Fuge."""
    t = [kasten(2, 9, 12, 10, GRAU, "#d6d9de", 0.25, 0),
         f'<polygon points="94,9 108,9 108,5 122,5 122,19 94,19" fill="#d6d9de" stroke="{GRAU}" stroke-width="0.25"/>']
    t.append(kasten(8, 5, 92, 4, GRAU, "#c9ccd1", 0.3, 0, data_teil="bruecke"))
    t.append(linie(100, 1.8, 100, 4.6, ROT, 0.3)); t.append(linie(108, 1.8, 108, 4.6, ROT, 0.3))
    t.append(pfeil(104, 3.2, 100.2, 3.2, ROT, 0.2, 0.9)); t.append(pfeil(104, 3.2, 107.8, 3.2, ROT, 0.2, 0.9))
    t.append(text(110, 2.6, "Fuge s", 2.3, ROT, "start"))
    t.append(pfeil(54, 22.5, 8.4, 22.5, SCHWARZ, 0.22, 1.0)); t.append(pfeil(54, 22.5, 99.6, 22.5, SCHWARZ, 0.22, 1.0))
    t.append(text(54, 21.6, "L₀ = 80 m", 2.3, SCHWARZ))
    t.append(text(54, 8.2, "Betonbrücke", 2.2, SCHWARZ))
    return svg(124, 25, t, data_abb="bruecke")


def bimetall_streifen(t, x0, y0, laenge, dicke, krumm, oben, unten):
    """Zwei aufeinanderliegende Streifen. krumm = Krümmung 1/R (> 0: nach unten gebogen, Mittelpunkt unter dem
    Streifen). Die Grenzfläche ist der Kreisbogen mit dem Radius R; oben liegt außen."""
    def bahn(abstand):          # abstand > 0: oberhalb der Grenzfläche
        pts = []
        for i in range(41):
            s_ = laenge * i / 40
            if krumm == 0:
                pts.append((x0 + s_, y0 - abstand))
            else:
                R = 1 / krumm
                phi = s_ / R
                pts.append((x0 + (R + abstand) * math.sin(phi), y0 + R - (R + abstand) * math.cos(phi)))
        return pts
    for name, farbe, rand, a1, a2 in ((oben, "#e8b48a", ORANGE, 0, dicke), (unten, "#c7cdd4", GRAU, -dicke, 0)):
        pts = bahn(a2) + list(reversed(bahn(a1)))
        t.append(f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in pts)}" fill="{farbe}" stroke="{rand}" stroke-width="0.25" data-metall="{name.lower()}"/>')
    return bahn(dicke)[-1], bahn(-dicke)[-1]


def abb_bimetall(loesung=False):
    """Bimetallschalter wie im Lernpfad: Kupfer oben, Stahl unten, links eingespannt; der Kontakt sitzt über dem
    freien Ende. Im Lösungsbild ist der Streifen nach unten gebogen (Krümmung stark übertrieben)."""
    t = [kasten(2, 4, 8, 16, GRAU, "#d6d9de", 0.25, 0)]
    for i in range(4):
        t.append(linie(2, 8 + 4 * i, 6 + 4 * min(i, 1), 4 + 4 * i, GRAU, 0.15))
    # Der Kontakt liegt im kalten Zustand auf dem Kupfer auf (Oberkante des Streifens bei y = 10,4).
    t.append(kasten(63, 8.2, 7, 2.2, SCHWARZ, "#7d858f", 0.2, 0.3, data_rolle="kontakt"))
    t.append(text(72, 9.9, "Kontakt", 2.1, GRAU, "start"))
    if loesung:
        bimetall_streifen(t, 10, 12, 60, 1.6, 1 / 120, "Kupfer", "Stahl")
        t.append(bimetall_streifen_geist(10, 12, 60, 1.6))
        t.append(text(30, 7.6, "Kupfer (außen)", 2.3, ORANGE, fett=True)); t.append(text(30, 22.5, "Stahl (innen)", 2.3, GRAU, fett=True))
    else:
        bimetall_streifen(t, 10, 12, 60, 1.6, 0, "Kupfer", "Stahl")
        t.append(text(36, 9.2, "Kupfer", 2.3, ORANGE, fett=True)); t.append(text(36, 17.6, "Stahl", 2.3, GRAU, fett=True))
    return svg(86, 30 if loesung else 21, t, 0.72 if loesung else 1.0, data_abb="bimetall")


def bimetall_streifen_geist(x0, y0, laenge, dicke):
    return kasten(x0, y0 - dicke, laenge, 2 * dicke, GRAU, "none", 0.2, 0, stroke_dasharray="1 0.8", data_rolle="vorher")


def abb_thermometer():
    t = [kreis(10, 22, 4.2, "#f3c7c7", ROT, 0.3), kasten(8.6, 2, 2.8, 17, GRAU, "#ffffff", 0.25, 1.2),
         kasten(9.5, 9, 1, 13, ROT, "#e08b8b", 0.1, 0.3)]
    t.append(linie(12.5, 9, 18, 9, GRAU, 0.2)); t.append(linie(12.5, 15, 18, 15, GRAU, 0.2))
    t.append(pfeil(16.5, 15, 16.5, 9.2, SCHWARZ, 0.22, 1.0)); t.append(text(18, 12.8, "h", 2.4, SCHWARZ, "start"))
    t.append(text(16, 24, "V₀ (Ethanol)", 2.2, GRAU, "start")); t.append(text(13, 4.5, "Kapillare, Querschnitt A", 2.2, GRAU, "start"))
    return svg(48, 28, t, data_abb="thermometer")


def blatt2():
    A = koeffizienten("α")
    G = koeffizienten("γ")
    titel = "Längenausdehnung – Messreihe, Formel, Dehnungsfuge, Bimetall und Thermometer"
    begriffe = ["mittlere Abstand", "Längenänderung", "Temperaturänderung", "Ausgangslänge", "Kelvin",
                "proportional", "Ursprungsgerade", "Längenausdehnungskoeffizient", "Dehnungsfuge", "Bimetallstreifen",
                "Volumenausdehnungskoeffizient", "Kapillare", "Anomalie des Wassers"]
    # Ohne Energiemulde: Die steht im optionalen Abschnitt 4 von Thema 3, und keine Pflichtaufgabe darf sie verlangen.
    l1 = Lueckentext(["Beim Erwärmen bewegen sich die Teilchen eines Körpers heftiger und brauchen mehr Platz: Der ", (26, "mittlere Abstand"),
                      " der Teilchen wächst, der Körper dehnt sich aus. Die ", (28, "Längenänderung"), " ΔL ist proportional zur ",
                      (30, "Temperaturänderung"), " ΔT und zur ", (26, "Ausgangslänge"), " L₀. Temperaturänderungen gibt man in ",
                      (16, "Kelvin"), " an."], begriffe)
    l2 = Lueckentext(["Die Messpunkte liegen auf einer ", (26, "Ursprungsgerade"), "; ΔL ist ", (22, "proportional"), " zu ΔT."], begriffe)
    l8 = Lueckentext(["Wasser ist als Thermometerflüssigkeit ungeeignet. Begründe mit der ", (34, "Anomalie des Wassers"), "."], begriffe)
    acu = A["Kupfer"]

    # 2: Messreihe am 1 m langen Kupferrohr
    dTs = [10, 20, 30, 40, 50]
    mess = [(dt, acu * 1 * dt) for dt in dTs]
    tab2 = ('<table data-tabelle="messreihe"><tr><th>ΔT in K</th>' + "".join(f'<td class="mitte">{dt}</td>' for dt in dTs) + "</tr>"
            '<tr><th>ΔL in mm</th>' + "".join(f'<td class="mitte">{w(dl, de(dl, 2), "dL", alpha=acu, L0=1, dT=dt)}</td>' for dt, dl in mess) + "</tr>"
            '<tr><th>ΔL : ΔT in mm/K</th>' + '<td class="leer"></td>' * len(dTs) + "</tr></table>")
    # 3: Meterstücke
    je_meter = acu * 50
    L0s = [1, 2, 3, 4.5]
    tab3 = ('<table data-tabelle="meterstuecke"><tr><th style="width:24%">L₀ in m</th>' + "".join(f'<td class="mitte">{de(L, 1)}</td>' for L in L0s) + "</tr>"
            '<tr><th>ΔL in mm</th>' + '<td class="leer"></td>' * len(L0s) + "</tr></table>")
    # 4: mit der Formel
    # Mit Anfangs- und Endtemperatur: ΔT rechnet die Prüfung selbst (der typische Fehler setzt die Endtemperatur ein).
    a4 = dict(alpha=A["Aluminium"], L0=12, t1=-10, t2=30)
    b4 = dict(alpha=A["Glas"], L0=0.8, t1=20, t2=70)
    c4 = dict(alpha=A["Stahl"], L0=30, t1=10, t2=40)
    c4_falsch = c4["alpha"] * c4["L0"] * c4["t2"]
    # 5: rückwärts
    a5 = dict(dL=2.76, L0=2, dT=60)
    a5_alpha = a5["dL"] / (a5["L0"] * a5["dT"])
    a5_stoff = [k for k, v in A.items() if abs(v - a5_alpha) < 1e-9]
    assert a5_stoff == ["Aluminium"], a5_stoff
    b5 = dict(dL=7.5, alpha=A["Stahl"], L0=25)
    b5_dT = b5["dL"] / (b5["alpha"] * b5["L0"])
    # 6: Dehnungsfuge, Betonbrücke 80 m
    f6 = dict(alpha=A["Beton"], L0=80, bau=10, max=40, min=-20)
    s0 = f6["alpha"] * f6["L0"] * (f6["max"] - f6["bau"])
    s_winter = s0 - f6["alpha"] * f6["L0"] * (f6["min"] - f6["bau"])
    # 8: Thermometer
    t8 = dict(gamma=G["Ethanol"], V0=0.4, dT=20, A=0.2)
    dV = t8["gamma"] * t8["V0"] * t8["dT"]
    h8 = dV / t8["A"]

    alpha_tab = ('<table data-tabelle="alpha" style="width:auto"><tr><th>Stoff</th>' + "".join(f"<td>{k}</td>" for k in A) + "</tr>"
                 '<tr><th>α in mm/(m · K)</th>' + "".join(f'<td class="mitte">{de(v, 3)}</td>' for v in A.values()) + "</tr></table>")
    gamma_tab = ('<table data-tabelle="gamma" style="width:auto"><tr><th>Stoff</th>' + "".join(f"<td>{k}</td>" for k in G) + "</tr>"
                 '<tr><th>γ in ml/(l · K)</th>' + "".join(f'<td class="mitte">{de(v, 2)}</td>' for v in G.values()) + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l2, l8])
          + aufgabe(1, "Warum dehnt sich ein Körper aus?", "sec-messung sec-laenge", f"<p>{l1.blatt()}</p>")
          + aufgabe(2, "Ein Kupferrohr wird warm – die Messreihe", "sec-messung",
                    "<p>Ein 1 m langes Kupferrohr wird erwärmt; eine Messuhr zeigt, um wie viel es länger wird.</p>"
                    + '<div class="neben"><div>' + tab2
                    + teil("a", "Berechne die Quotienten ΔL : ΔT und trage sie in die Tabelle ein.")
                    + teil("b", "Zeichne die Messpunkte in Abb. 1 ein und verbinde sie.")
                    + teil("c", l2.blatt()) + '</div><div style="flex: 0 0 80mm">'
                    + figur(abb_messreihe(), "Abb. 1: Längenänderung des Kupferrohrs") + "</div></div>")
          + aufgabe(3, "Doppelte Länge – doppelte Verlängerung", "sec-laenge",
                    f"<p>1 m Kupfer wird bei Erwärmung um 50 K um {de(je_meter, 2)} mm länger. Ein längerer Stab besteht aus mehreren solchen Meterstücken (Abb. 2).</p>"
                    + figur(abb_meterstuecke(je_meter), "Abb. 2: Jedes Meterstück wird gleich viel länger", True)
                    + teil("a", "Ergänze die Tabelle für eine Erwärmung um 50 K.") + tab3
                    + teil("b", "Begründe mit Abb. 2, warum ΔL proportional zur Ausgangslänge L₀ ist.") + linien(1))
          + '<div class="merke"><p><b>Merke:</b> Die Längenänderung ist proportional zur Ausgangslänge und zur Temperaturänderung. '
            'Der Faktor hängt nur vom Stoff ab, der Längenausdehnungskoeffizient α: Um so viele Millimeter verlängert sich ein 1 m langer Stab bei Erwärmung um 1 K.</p>'
            '<p class="formel" style="text-align:center; margin: 1mm 0">ΔL = α · L₀ · ΔT &nbsp;&nbsp; <span style="font-family: inherit; font-size: 9pt">(α in mm/(m · K), L₀ in m, ΔT in K → ΔL in mm)</span></p>'
            + alpha_tab + "</div>"
          + aufgabe(4, "Rechnen mit der Formel", "sec-alpha",
                    teil("a", f"Eine Regenrinne aus Aluminium ist bei {de(a4['t1'], 0)} °C genau {de(a4['L0'], 0)} m lang. Um wie viel ist sie bei {de(a4['t2'], 0)} °C länger?") + linien(1)
                    + teil("b", f"Ein Glasrohr von {de(b4['L0'], 1)} m Länge wird von {de(b4['t1'], 0)} °C auf {de(b4['t2'], 0)} °C erwärmt. Berechne die Längenänderung.") + linien(1)
                    + teil("c", f"<b>Finde den Fehler:</b> Michael rechnet für eine {de(c4['L0'], 0)} m lange Stahlschiene, die sich von {de(c4['t1'], 0)} °C auf {de(c4['t2'], 0)} °C erwärmt: "
                                f"ΔL = {de(c4['alpha'], 3)} · {de(c4['L0'], 0)} · {de(c4['t2'], 0)} mm = {de(c4_falsch, 1)} mm. Was hat er falsch gemacht? Rechne richtig.") + linien(1)))

    s2 = (aufgabe(5, "Rückwärts rechnen", "sec-rueckwaerts",
                  teil("a", f"Ein {de(a5['L0'], 0)} m langer Stab wird um {a5['dT']} K erwärmt und dabei {de(a5['dL'], 2)} mm länger. Berechne α und bestimme mit der Tabelle im Merke-Kasten den Stoff. Mache die Probe.") + linien(2)
                  + teil("b", f"Ein {de(b5['L0'], 0)} m langer Stahlträger ist {de(b5['dL'], 1)} mm länger geworden. Um wie viel Kelvin wurde er erwärmt? Mache die Probe.") + linien(2))
          + aufgabe(6, "Dehnungsfugen", "sec-fuge",
                    figur(abb_bruecke(), "Abb. 3: Brücke mit Dehnungsfuge", True)
                    + f"<p>Eine {f6['L0']} m lange Betonbrücke wird bei {f6['bau']} °C gebaut. Im Sommer wird sie bis {f6['max']} °C warm, im Winter kühlt sie bis {de(f6['min'], 0)} °C ab.</p>"
                    + teil("a", "Wie breit muss die Fuge beim Bau mindestens sein, damit sie sich im Sommer gerade schließt?") + linien(1)
                    + teil("b", "Wie breit ist die Fuge im Winter bei der tiefsten Temperatur?") + linien(1)
                    + teil("c", "Was geschieht mit Schienen oder Straßen, die keine Fugen haben?") + linien(1))
          + aufgabe(7, "Bimetall", "sec-bimetall",
                    '<div class="neben"><div style="flex: 0 0 86mm">' + figur(abb_bimetall(), "Abb. 4: Bimetallstreifen aus Kupfer und Stahl, links eingespannt") + "</div><div>"
                    + teil("a", "Der Streifen wird erwärmt. Krümmt er sich nach oben oder nach unten? Begründe mit α.") + linien(2)
                    + teil("b", "Solange der Streifen den Kontakt berührt, fließt Strom durch die Heizung eines Bügeleisens. Was geschieht beim Erwärmen, was beim Abkühlen?") + linien(1) + "</div></div>")
          + aufgabe(8, "Flüssigkeiten und Thermometer", "sec-volumen",
                    '<div class="neben"><div style="flex: 0 0 50mm">' + figur(abb_thermometer(), "Abb. 5: Flüssigkeitsthermometer") + "</div><div>"
                    + "<p>Flüssigkeiten dehnen sich viel stärker aus: ΔV = γ · V₀ · ΔT. Mit V₀ in ml kommt ΔV in mm³ heraus.</p>" + gamma_tab
                    + teil("a", f"Ein Thermometer enthält {de(t8['V0'], 1)} ml Ethanol, die Kapillare hat den Querschnitt {de(t8['A'], 1)} mm². "
                                f"Berechne ΔV und die Höhe h, um die die Säule bei Erwärmung um {t8['dT']} K steigt (h = ΔV : A).") + linien(1)
                    + teil("b", "Wie hoch stiege die Säule, wenn die Kapillare nur den halben Querschnitt hätte?") + linien(1)
                    + teil("c", l8.blatt()) + linien(1) + "</div></div>", optional=True)
          + nachschlagen([
              ("Lernpfad „Längenausdehnung“, Abschnitte 1 und 2", "– Messreihe mit der Messuhr, Meterstücke", None),
              ("Abschnitte 3 und 4", "– fünf Stäbe im Vergleich, den Stoff eines Stabes bestimmen", None),
              ("Abschnitte 5 bis 7", "– Brücke mit Dehnungsfuge, Bimetallschalter, Flüssigkeitsthermometer zum Ausprobieren", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    q = [w(dl / dt, de(dl / dt, 3), "quotient", dL=dl, dT=dt) for dt, dl in mess]
    lsg3 = ('<table><tr><th>L₀ in m</th>' + "".join(f"<td>{de(L, 1)}</td>" for L in L0s) + "</tr><tr><th>ΔL in mm</th>"
            + "".join(f'<td>{w(acu * L * 50, de(acu * L * 50, 3), "dL", alpha=acu, L0=L, dT=50)}</td>' for L in L0s) + "</tr></table>")
    v_dl = lambda g: w(g["alpha"] * g["L0"] * (g["t2"] - g["t1"]), de(g["alpha"] * g["L0"] * (g["t2"] - g["t1"]), 2), "dL_temp", **g)
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + "<h2>Aufgabe 1</h2><p>" + l1.loesung() + "</p>"
               + '<h2>Aufgabe 2</h2><div class="neben"><div><p><b>a)</b> Alle Quotienten sind gleich: ' + " · ".join(q) + " mm/K. "
               + "Je Kelvin wird das Rohr um " + de(acu, 3) + " mm länger.</p><p><b>b)</b> Siehe Abbildung. <b>c)</b> " + l2.loesung() + ".</p></div>"
               + '<div style="flex: 0 0 72mm">' + figur(abb_messreihe(mess, acu, 0.88), "Messpunkte und Ursprungsgerade") + "</div></div>"
               + "<h2>Aufgabe 3</h2>" + lsg3
               + "<p><b>b)</b> Jedes Meterstück wird um gleich viel länger; ein Stab aus L₀ Meterstücken also um L₀-mal so viel.</p>"
               + f"<h2>Aufgabe 4</h2><p><b>a)</b> ΔT = {de(a4['t2'] - a4['t1'], 0)} K: ΔL = {de(a4['alpha'], 3)} · {de(a4['L0'], 0)} · {de(a4['t2'] - a4['t1'], 0)} mm = " + v_dl(a4) + " mm. "
               + f"<b>b)</b> ΔT = {de(b4['t2'] - b4['t1'], 0)} K: ΔL = {de(b4['alpha'], 3)} · {de(b4['L0'], 1)} · {de(b4['t2'] - b4['t1'], 0)} mm = " + v_dl(b4) + " mm. "
               + f"<b>c)</b> Michael hat die Endtemperatur statt der Temperaturänderung eingesetzt. Richtig ist ΔT = {de(c4['t2'] - c4['t1'], 0)} K: "
               + f"ΔL = {de(c4['alpha'], 3)} · {de(c4['L0'], 0)} · {de(c4['t2'] - c4['t1'], 0)} mm = " + v_dl(c4) + " mm.</p>"
               + "<h2>Aufgabe 5</h2><p><b>a)</b> α = " + f"{de(a5['dL'], 2)} : ({de(a5['L0'], 0)} · {a5['dT']}) = " + w(a5_alpha, de(a5_alpha, 3), "alpha", **a5)
               + f" mm/(m · K): <b>{a5_stoff[0]}</b>. Probe: {de(a5_alpha, 3)} · {de(a5['L0'], 0)} · {a5['dT']} = {de(a5_alpha * a5['L0'] * a5['dT'], 2)} mm ✓ "
               + "<b>b)</b> ΔT = " + f"{de(b5['dL'], 1)} : ({de(b5['alpha'], 3)} · {de(b5['L0'], 0)}) K = " + w(b5_dT, de(b5_dT, 1), "dT", **b5)
               + f" K. Probe: {de(b5['alpha'], 3)} · {de(b5['L0'], 0)} · {de(b5_dT, 1)} = {de(b5['alpha'] * b5['L0'] * b5_dT, 1)} mm ✓</p>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> s₀ = " + f"{de(f6['alpha'], 3)} · {f6['L0']} · {f6['max'] - f6['bau']} mm = " + w(s0, de(s0, 1), "fuge", **f6, temp=f6["bau"])
               + " mm. <b>b)</b> Bei −20 °C hat sich die Brücke um " + f"{de(f6['alpha'], 3)} · {f6['L0']} · {f6['bau'] - f6['min']} mm = {de(s0, 1)} mm verkürzt: s = {de(s0, 1)} mm + {de(s0, 1)} mm = "
               + w(s_winter, de(s_winter, 1), "fuge", **f6, temp=f6["min"]) + " mm. <b>c)</b> Ohne Dehnungsfuge drücken sie mit großer Kraft gegeneinander: Schienen verbiegen sich, Straßen platzen auf.</p>"
               + '<h2>Aufgabe 7</h2><div class="neben"><div><p><b>a)</b> Nach unten: Kupfer hat den größeren Längenausdehnungskoeffizienten α '
               + f"({de(A['Kupfer'], 3)} gegenüber {de(A['Stahl'], 3)} mm/(m · K)), wird also länger als der Stahl und liegt außen auf dem längeren Bogen. "
               + "Der Bimetallstreifen krümmt sich zur Seite des Stahls. <b>b)</b> Beim Erwärmen biegt sich das Ende vom Kontakt weg: Der Stromkreis ist unterbrochen, die Heizung schaltet ab. "
               + "Beim Abkühlen biegt es sich zurück, berührt den Kontakt wieder, und die Heizung schaltet ein.</p></div>"
               + '<div style="flex: 0 0 62mm">' + figur(abb_bimetall(True), "Beim Erwärmen (Krümmung stark übertrieben)") + "</div></div>"
               + "<h2>Aufgabe 8 " + OPTIONAL + "</h2><p><b>a)</b> Volumenausdehnungskoeffizient von Ethanol γ = " + de(t8['gamma'], 1) + " ml/(l · K): ΔV = " + f"{de(t8['gamma'], 1)} · {de(t8['V0'], 1)} · {t8['dT']} mm³ = " + w(dV, de(dV, 1), "dV", **t8)
               + " mm³; h = " + f"{de(dV, 1)} mm³ : {de(t8['A'], 1)} mm² = " + w(h8, de(h8, 1), "hoehe", **t8) + " mm. "
               + "<b>b)</b> Doppelt so hoch: " + w(2 * h8, de(2 * h8, 1), "hoehe_halber_querschnitt", **t8) + " mm – ΔV bleibt gleich, verteilt sich aber in der Kapillare auf den halben Querschnitt. "
               + "<b>c)</b> " + l8.loesung() + ": Zwischen 0 °C und 4 °C zieht sich Wasser beim Erwärmen zusammen; die Säule stünde bei zwei verschiedenen Temperaturen gleich hoch.</p>"
               + f'<p class="quelle">α- und γ-Werte wie auf der Seite „Längenausdehnung“ (Abschnitte 3 und 7).</p>')
    return {"seite": "laengenausdehnung", "titel": titel, "seiten": [s1, s2], "loesung": loesung}



# ════════════════ Blatt 3: Gasgesetze ════════════════

def K(celsius):
    return celsius + NULLPUNKT


def abb_gay_lussac(punkte=None, skala=1.0):
    a = Achsen(11, 4.5, 84, 34, -300, 100, 0, 1.5)
    t = a.gitter(50, 0.25, "Temperatur ϑ in °C", "Volumen V in l", xfein=25, yfein=0.125, ystellen=2)
    if punkte:
        for x, y in punkte:
            t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
        ende = (100, K(100) / K(0))
        t.append(a.zug([(-NULLPUNKT, 0), ende], BLAU, 0.45, data_kurve="gay-lussac", data_punkte=json.dumps([[-NULLPUNKT, 0], list(ende)])))
        # Beschriftung rechts über dem Anfang der Geraden, mit einer kurzen Hinweislinie — links davon stehen die
        # Werte der V-Achse, auf der Geraden selbst wäre sie schlecht zu lesen.
        t.append(linie(a.X(-NULLPUNKT), a.Y(0), a.X(-255), a.Y(0.22), ROT, 0.2))
        t.append(text(a.X(-253), a.Y(0.25), "−273,15 °C", 2.2, ROT, "start"))
    return svg(100, 47, t, skala, data_abb="gay-lussac")


def abb_boyle(produkt=None, punkte=None, skala=1.0):
    a = Achsen(10, 4.5, 64, 36, 0, 4.5, 0, 9)
    t = a.gitter(0.5, 1, "Volumen V in l", "Druck p in bar", xfein=0.25, yfein=0.5, xstellen=1)
    if produkt:
        kurve = [(v, produkt / v) for v in [produkt / 9 + i * (4.5 - produkt / 9) / 60 for i in range(61)]]
        t.append(a.zug(kurve, BLAU, 0.45, data_kurve="hyperbel", data_produkt=f"{produkt:g}"))
        for x, y in punkte:
            t.append(a.punkt(x, y, BLAU, data_messpunkt=json.dumps([x, y])))
    return svg(80, 49, t, skala, data_abb="boyle")


def abb_drei_gesetze():
    """Drei kleine Diagramme: V über T (p fest), p über V (T fest), p über T (V fest). T beginnt bei 0 K."""
    t = []
    def klein(x0, xname, yname, titel, art):
        a = Achsen(x0 + 5, 4, 32, 18, 0, 1, 0, 1)
        t.append(linie(a.x0, a.Y(0), a.x0 + a.b, a.Y(0), SCHWARZ, 0.3)); t.append(linie(a.x0, a.y0 - 1, a.x0, a.Y(0), SCHWARZ, 0.3))
        t.append(text(a.x0 + a.b, a.Y(0) + 3, xname, 2.3, GRAU, "end")); t.append(text(a.x0 + 1, a.y0 - 1.4, yname, 2.3, GRAU, "start"))
        if art == "gerade":
            t.append(a.zug([(0, 0), (1, 0.9)], BLAU, 0.45, data_kurve="ursprungsgerade", data_klein=titel))
        else:
            t.append(a.zug([(0.12 + i * 0.88 / 40, 0.11 / (0.12 + i * 0.88 / 40)) for i in range(41)], BLAU, 0.45, data_kurve="hyperbel", data_klein=titel))
        t.append(text(a.x0 + a.b / 2, a.Y(0) + 6.6, titel, 2.3, SCHWARZ, fett=True))
    klein(2, "T in K", "V", "p fest: Gay-Lussac", "gerade")
    klein(58, "V", "p", "T fest: Boyle-Mariotte", "hyperbel")
    klein(114, "T in K", "p", "V fest: Amontons", "gerade")
    return svg(156, 30, t, data_abb="drei-gesetze")


def blatt3():
    titel = "Gasgesetze – Gay-Lussac, Boyle-Mariotte, Amontons und die allgemeine Gasgleichung"
    begriffe = ["Teilchen", "Wände", "Druck", "absolute Temperatur", "Kelvin", "absolute Nullpunkt", "proportional",
                "umgekehrt proportional", "Ursprungsgerade", "Hyperbel", "Gay-Lussac", "Boyle-Mariotte", "Amontons",
                "allgemeine Gasgleichung"]
    l1 = Lueckentext(["Ein Gas besteht aus ", (20, "Teilchen"), ", die sich frei und schnell bewegen. Treffen sie auf die ", (18, "Wände"),
                      " des Gefäßes, entsteht der ", (18, "Druck"), ". Je höher die Temperatur, desto schneller bewegen sie sich. In allen "
                      "Gasgesetzen steht die ", (32, "absolute Temperatur"), " T\u00a0=\u00a0ϑ\u00a0+\u00a0273,15\u00a0K, gemessen in ", (18, "Kelvin"),
                      ". Bei −273,15 °C liegt der ", (32, "absolute Nullpunkt"), ": Dort wäre das Volumen eines Gases null."], begriffe)
    l3 = Lueckentext(["Bei gleichem Druck ist das Volumen ", (24, "proportional"), " zur absoluten Temperatur (Gesetz von ", (22, "Gay-Lussac"), ")."], begriffe)
    l4 = Lueckentext(["Die Punkte liegen auf einer ", (20, "Hyperbel"), ": Bei gleicher Temperatur ist der Druck ", (36, "umgekehrt proportional"),
                      " zum Volumen (Gesetz von ", (26, "Boyle-Mariotte"), ")."], begriffe)

    # 2: Celsius und Kelvin
    gegeben_c = [-273.15, 0, 20, 100]
    gegeben_k = [300, 77]
    # 3: Gay-Lussac, 1 l bei 0 °C
    gl_temp = [0, 50, 100]
    gl_mess = [(c, K(c) / K(0)) for c in gl_temp]
    ballon = dict(V1=3.0, t1=20, t2=5)
    V_ballon = ballon["V1"] * K(ballon["t2"]) / K(ballon["t1"])
    # 4: Boyle-Mariotte, 4,0 l bei 1,0 bar
    bm = dict(V1=4.0, p1=1.0)
    bm_V = [4.0, 2.0, 1.0, 0.5]
    bm_p = [bm["p1"] * bm["V1"] / v for v in bm_V]
    pumpe = dict(V1=0.6, p1=1.0, V2=0.2)
    p_pumpe = pumpe["p1"] * pumpe["V1"] / pumpe["V2"]
    # 5: Amontons, Autoreifen
    reifen = dict(p1=2.4, t1=15, t2=45)
    p_reifen = reifen["p1"] * K(reifen["t2"]) / K(reifen["t1"])
    # 6: Fehler
    dose = dict(p1=1.0, t1=20, t2=40)
    p_dose = dose["p1"] * K(dose["t2"]) / K(dose["t1"])
    luft = dict(V1=2.0, p1=1.0, V2=0.5)
    p_luft_falsch = luft["p1"] * luft["V2"] / luft["V1"]
    p_luft = luft["p1"] * luft["V1"] / luft["V2"]
    # 7: Luftblase
    blase = dict(p1=2.0, V1=3.0, t1=8, p2=1.0, t2=20)
    V_zw = blase["V1"] * blase["p1"] / blase["p2"]
    V_blase = V_zw * K(blase["t2"]) / K(blase["t1"])
    gleich(V_blase, blase["V1"] * blase["p1"] / blase["p2"] * K(blase["t2"]) / K(blase["t1"]), "Luftblase: zwei Schritte = allgemeine Gasgleichung")

    tab2 = ('<table data-tabelle="kelvin" style="table-layout: fixed"><tr><th style="width:18%">ϑ in °C</th>' + "".join(f'<td class="mitte">{de(c, 2)}</td>' for c in gegeben_c) + '<td class="leer"></td>' * 2 + "</tr>"
            '<tr><th>T in K</th>' + '<td class="leer"></td>' * len(gegeben_c) + "".join(f'<td class="mitte">{k}</td>' for k in gegeben_k) + "</tr></table>")
    tab3 = ('<table data-tabelle="gay-lussac"><tr><th>ϑ in °C</th>' + "".join(f'<td class="mitte">{c}</td>' for c in gl_temp) + "</tr>"
            '<tr><th>V in l</th>' + "".join(f'<td class="mitte">{w(v, de_fest(v, 3), "gay_lussac", V1=1.0, t1=0, t2=c)}</td>' for c, v in gl_mess) + "</tr></table>")
    tab4 = ('<table data-tabelle="boyle"><tr><th style="width:26%">V in l</th>' + "".join(f'<td class="mitte">{de_fest(v, 1)}</td>' for v in bm_V) + "</tr>"
            f'<tr><th>p in bar</th><td class="mitte">{de_fest(bm["p1"], 1)}</td>' + '<td class="leer"></td>' * 3 + "</tr>"
            '<tr><th>p · V in bar · l</th>' + '<td class="leer"></td>' * 4 + "</tr></table>")

    s1 = (f"<h1>{titel}</h1>" + begriffe_kasten(begriffe, [l1, l3, l4])
          + aufgabe(1, "Gase im Teilchenmodell", "sec-gay-lussac sec-amontons", f"<p>{l1.blatt()}</p>")
          + aufgabe(2, "Celsius und Kelvin", "sec-gay-lussac",
                    "<p>Ergänze die Tabelle mit T = ϑ + 273,15 K.</p>" + tab2)
          + aufgabe(3, "Gase bei gleichem Druck: Gesetz von Gay-Lussac", "sec-gay-lussac",
                    "<p>Ein Gas wird bei gleichem Druck erwärmt. Bei 0 °C nimmt es 1 Liter ein.</p>"
                    + '<div class="neben"><div>' + tab3
                    + teil("a", "Zeichne die Messpunkte in Abb. 1 ein, lege eine Gerade hindurch und verlängere sie nach links bis V = 0. Bei welcher Temperatur wäre das Volumen null?")
                    + linien(1) + teil("b", l3.blatt()) + '</div><div style="flex: 0 0 100mm">'
                    + figur(abb_gay_lussac(), "Abb. 1: Volumen bei gleichem Druck") + "</div></div>"
                    + teil("c", f"Ein Ballon enthält bei {ballon['t1']} °C {de_fest(ballon['V1'], 1)} l Luft und kommt in einen {ballon['t2']} °C kalten Kühlschrank; "
                                "der Druck bleibt gleich. Berechne sein Volumen mit V₁ : T₁ = V₂ : T₂.") + linien(2))
          + aufgabe(4, "Gase bei gleicher Temperatur: Gesetz von Boyle-Mariotte", "sec-boyle",
                    f"<p>In einem Zylinder sind {de_fest(bm['V1'], 1)} l Luft bei {de_fest(bm['p1'], 1)} bar eingeschlossen. Der Kolben wird langsam hineingedrückt, die Temperatur bleibt gleich.</p>"
                    + '<div class="neben"><div>' + tab4
                    + teil("a", "Ergänze die Tabelle. Was fällt bei p · V auf?")
                    + teil("b", "Zeichne die Punkte in Abb. 2 ein und verbinde sie zu einer Kurve.")
                    + teil("c", l4.blatt()) + '</div><div style="flex: 0 0 80mm">'
                    + figur(abb_boyle(), "Abb. 2: Druck bei gleicher Temperatur") + "</div></div>"
                    + teil("d", f"Bei einer Luftpumpe mit zugehaltener Öffnung werden {de_fest(pumpe['V1'], 1)} l Luft bei {de_fest(pumpe['p1'], 1)} bar auf {de_fest(pumpe['V2'], 1)} l zusammengedrückt. Berechne den Druck.") + linien(1)))

    s2 = (aufgabe(5, "Gase bei gleichem Volumen: Gesetz von Amontons", "sec-amontons",
                  teil("a", f"Ein Autoreifen hat bei {reifen['t1']} °C einen Druck von {de_fest(reifen['p1'], 1)} bar. Nach einer schnellen Fahrt ist die Luft im Reifen {reifen['t2']} °C warm; "
                            "das Volumen bleibt gleich. Berechne den Druck mit p₁ : T₁ = p₂ : T₂.") + linien(2)
                  + teil("b", "Erkläre im Teilchenmodell, warum der Druck in einer verschlossenen Dose beim Erwärmen steigt.") + linien(2))
          + aufgabe(6, "Finde den Fehler", "sec-amontons sec-boyle",
                    teil("a", f"Petra: „Die Dose wird von {dose['t1']} °C auf {dose['t2']} °C erwärmt. Die Temperatur verdoppelt sich, also verdoppelt sich auch der Druck von "
                              f"{de_fest(dose['p1'], 1)} bar auf {de_fest(2 * dose['p1'], 1)} bar.“ Was ist falsch? Rechne richtig.") + linien(2)
                    + teil("b", f"Johannes: „{de_fest(luft['V1'], 1)} l Luft bei {de_fest(luft['p1'], 1)} bar werden auf {de_fest(luft['V2'], 1)} l zusammengedrückt: "
                                f"p₂ = {de_fest(luft['p1'], 1)} bar · {de_fest(luft['V2'], 1)} l : {de_fest(luft['V1'], 1)} l = {de(p_luft_falsch, 2)} bar.“ Was ist falsch? Rechne richtig.") + linien(2))
          + '<div class="merke"><p><b>Merke:</b> Bleibt eine Größe gleich, hängen die anderen beiden einfach zusammen. Die Temperatur steht immer in Kelvin.</p>'
          + figur(abb_drei_gesetze(), "Abb. 3: Die drei Gasgesetze – zwei Ursprungsgeraden und eine Hyperbel", True)
          + '<p class="formel" style="text-align:center; margin: 0.6mm 0 0">' + bruch("p · V", "T") + " = konstant, &nbsp; also &nbsp; " + bruch("p₁ · V₁", "T₁") + " = " + bruch("p₂ · V₂", "T₂")
          + ' &nbsp;&nbsp; <span style="font-family: inherit; font-size: 9pt">(allgemeine Gasgleichung)</span></p></div>'
          + aufgabe(7, "Die allgemeine Gasgleichung in zwei Schritten", "sec-gasgleichung",
                    f"<p>Eine Luftblase hat in 10 m Wassertiefe bei {de_fest(blase['p1'], 1)} bar und {blase['t1']} °C das Volumen {de_fest(blase['V1'], 1)} cm³. "
                    f"Sie steigt an die Oberfläche, wo {de_fest(blase['p2'], 1)} bar und {blase['t2']} °C herrschen.</p>"
                    + teil("a", f"Schritt 1: Die Temperatur bleibt {blase['t1']} °C, der Druck sinkt auf {de_fest(blase['p2'], 1)} bar. Berechne das Volumen V* mit Boyle-Mariotte.") + linien(1)
                    + teil("b", f"Schritt 2: Der Druck bleibt {de_fest(blase['p2'], 1)} bar, die Temperatur steigt auf {blase['t2']} °C. Berechne V₂ mit Gay-Lussac.") + linien(1)
                    + teil("c", "Rechne mit der allgemeinen Gasgleichung in einem Schritt nach.") + linien(2))
          + nachschlagen([
              ("Lernpfad „Gasgesetze“, Abschnitt 1", "– Kolben bei gleichem Druck, die Gerade zum absoluten Nullpunkt", None),
              ("Abschnitte 2 und 3", "– Luftpumpe mit p-V-Diagramm, verschlossene Dose beim Erwärmen", None),
              ("Abschnitt 4", "– Zustandsänderung in zwei Schritten mit dem Regler „Weg“", None)],
              "Nachschlagen und Ausprobieren im Lernpfad:"))

    # ---- Lösungsblatt ----
    lsg2 = ('<table><tr><th style="width:18%">ϑ in °C</th>' + "".join(f"<td>{de(c, 2)}</td>" for c in gegeben_c)
            + "".join(f'<td>{w(k - NULLPUNKT, de(k - NULLPUNKT, 2), "celsius", T=k)}</td>' for k in gegeben_k) + "</tr>"
            '<tr><th>T in K</th>' + "".join(f'<td>{w(K(c), de(K(c), 2), "kelvin", t=c)}</td>' for c in gegeben_c) + "".join(f"<td>{k}</td>" for k in gegeben_k) + "</tr></table>")
    lsg4 = ('<table><tr><th style="width:30%">V in l</th>' + "".join(f"<td>{de_fest(v, 1)}</td>" for v in bm_V) + "</tr><tr><th>p in bar</th>"
            + "".join(f'<td>{w(p_, de_fest(p_, 1), "boyle", **bm, V2=v)}</td>' for v, p_ in zip(bm_V, bm_p)) + "</tr><tr><th>p · V in bar · l</th>"
            + "".join(f'<td>{de_fest(v * p_, 1)}</td>' for v, p_ in zip(bm_V, bm_p)) + "</tr></table>")
    loesung = (f"<h1>Lösungen – {titel}</h1>"
               + "<h2>Aufgabe 1</h2><p>" + l1.loesung() + "</p>"
               + "<h2>Aufgabe 2</h2>" + lsg2
               + '<h2>Aufgabe 3</h2><div class="neben"><div><p><b>a)</b> Die Gerade trifft die Achse V = 0 bei ' + w(-NULLPUNKT, "−273,15 °C", "nullpunkt")
               + " – am absoluten Nullpunkt. Über der Temperatur in Kelvin aufgetragen wäre es eine Ursprungsgerade. <b>b)</b> " + l3.loesung() + ".</p><p><b>c)</b> T₁ = " + de(K(ballon["t1"]), 2) + " K, T₂ = " + de(K(ballon["t2"]), 2)
               + f" K: V₂ = {de_fest(ballon['V1'], 1)} l · {de(K(ballon['t2']), 2)} K : {de(K(ballon['t1']), 2)} K ≈ " + w(V_ballon, de(V_ballon, 2), "gay_lussac", **ballon) + " l.</p></div>"
               + '<div style="flex: 0 0 84mm">' + figur(abb_gay_lussac(gl_mess, 0.84), "Gerade bis zum absoluten Nullpunkt") + "</div></div>"
               + '<h2>Aufgabe 4</h2><div class="neben"><div>' + lsg4
               + "<p><b>a)</b> p · V ist immer gleich: 4,0 bar · l. <b>b)</b> Siehe Abbildung. <b>c)</b> " + l4.loesung() + ". "
               + f"<b>d)</b> p₂ = {de_fest(pumpe['p1'], 1)} bar · {de_fest(pumpe['V1'], 1)} l : {de_fest(pumpe['V2'], 1)} l = " + w(p_pumpe, de_fest(p_pumpe, 1), "boyle", **pumpe) + " bar.</p></div>"
               + '<div style="flex: 0 0 66mm">' + figur(abb_boyle(bm["p1"] * bm["V1"], list(zip(bm_V, bm_p)), 0.82), "Hyperbel: p · V = 4,0 bar · l") + "</div></div>"
               + "<h2>Aufgabe 5</h2><p><b>a)</b> Gesetz von Amontons: " + f"p₂ = {de_fest(reifen['p1'], 1)} bar · {de(K(reifen['t2']), 2)} K : {de(K(reifen['t1']), 2)} K ≈ " + w(p_reifen, de(p_reifen, 2), "amontons", **reifen)
               + " bar. <b>b)</b> Die Teilchen werden schneller; sie prallen häufiger und heftiger gegen die Wände, der Druck steigt.</p>"
               + "<h2>Aufgabe 6</h2><p><b>a)</b> Petra rechnet mit Grad Celsius. Proportional ist der Druck zur Temperatur in Kelvin: "
               + f"p₂ = {de_fest(dose['p1'], 1)} bar · {de(K(dose['t2']), 2)} K : {de(K(dose['t1']), 2)} K ≈ " + w(p_dose, de(p_dose, 2), "amontons", **dose) + " bar. "
               + "<b>b)</b> Johannes hat die Volumina vertauscht – beim Zusammendrücken muss der Druck steigen: "
               + f"p₂ = {de_fest(luft['p1'], 1)} bar · {de_fest(luft['V1'], 1)} l : {de_fest(luft['V2'], 1)} l = " + w(p_luft, de_fest(p_luft, 1), "boyle", **luft) + " bar.</p>"
               + f"<h2>Aufgabe 7</h2><p><b>a)</b> V* = {de_fest(blase['V1'], 1)} cm³ · {de_fest(blase['p1'], 1)} bar : {de_fest(blase['p2'], 1)} bar = "
               + w(V_zw, de_fest(V_zw, 1), "boyle_volumen", V1=blase["V1"], p1=blase["p1"], p2=blase["p2"]) + " cm³. "
               + f"<b>b)</b> V₂ = {de_fest(V_zw, 1)} cm³ · {de(K(blase['t2']), 2)} K : {de(K(blase['t1']), 2)} K ≈ " + w(V_blase, de(V_blase, 2), "gay_lussac", zwischen=["V1"], V1=V_zw, t1=blase["t1"], t2=blase["t2"]) + " cm³. "
               + f"<b>c)</b> Mit der Gleichung p₁ · V₁ : T₁ = p₂ · V₂ : T₂ (allgemeine Gasgleichung): V₂ = V₁ · p₁ : p₂ · T₂ : T₁ = {de_fest(blase['V1'], 1)} · {de_fest(blase['p1'], 1)} : {de_fest(blase['p2'], 1)} · {de(K(blase['t2']), 2)} : {de(K(blase['t1']), 2)} cm³ ≈ "
               + w(V_blase, de(V_blase, 2), "gasgleichung", **blase) + " cm³ – dasselbe Ergebnis.</p>"
               + '<p class="quelle">Alle Temperaturen in Kelvin: T = ϑ + 273,15 K (Seite „Gasgesetze“, Abschnitt 1).</p>')
    return {"seite": "gasgesetze", "titel": titel, "seiten": [s1, s2], "loesung": loesung}


# ════════════════ Ausgabe ════════════════

def main():
    aus = HIER
    if "--aus" in sys.argv:
        aus = pathlib.Path(sys.argv[sys.argv.index("--aus") + 1])
        aus.mkdir(parents=True, exist_ok=True)
    liste = []
    for k, bau in enumerate(BLAETTER, start=1):
        b = bau()
        for name, seiten, loesung in ((f"arbeitsblatt-ta{k}.html", b["seiten"], False), (f"arbeitsblatt-ta{k}-loesung.html", [b["loesung"]], True)):
            (aus / name).write_text(dokument(("Lösungen – " if loesung else "") + b["titel"], seiten, loesung), encoding="utf-8")
            ziel = f'{ZIEL}/{b["seite"]}-arbeitsblatt{"-loesung" if loesung else ""}.pdf'
            liste.append(f"{name}|{ziel}")
    (aus / "ta-blaetter.txt").write_text("\n".join(liste) + "\n", encoding="utf-8")
    print(f"{len(liste)} Blätter geschrieben")


BLAETTER = [blatt1, blatt2, blatt3]

if __name__ == "__main__":
    main()
