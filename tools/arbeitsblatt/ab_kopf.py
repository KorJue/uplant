"""Gemeinsamer Baukasten für die Arbeitsblätter zur Lernkontrolle (DIN A4 hoch, eine Seite).

Ein Arbeitsblatt gehört zu einer Lernseite und prüft, ob ihre Inhalte und Methoden bearbeitet und
verstanden wurden: je Abschnitt der Seite mindestens eine Aufgabe, dazu ein Blatt mit den Lösungen und
einer Auswertung (typischer Fehler → Abschnitt). Wie bei den Formelsammlungen wird nichts von Hand
ausgerechnet: Jede Gleichung, die auf einem Blatt steht, geht durch gl() oder falsch() und wird hier an
mehreren krummen Stellen mit Pythons eigener Klammer- und Vorzeichenrechnung ausgewertet. Stimmt eine
nicht, bricht das Skript ab, bevor ein PDF entsteht.

Gesetzt wird so, dass der Platz der Seite ganz genutzt wird: Das Blatt ist genau eine A4-Seite hoch,
die Aufgaben stehen untereinander, und jede Aufgabe endet in einem Kästchenfeld, das den übrigen Platz
nach ihrem Gewicht aufnimmt. blatt.js misst, dass der Inhalt ohne diese Zugabe auf die Seite passt.
"""
import html
import re

# ---------- Nachrechnen ----------

STELLEN = [{"a": 1.7, "b": -2.3, "n": 3.1, "x": 2.6, "y": -1.4, "z": 0.45},
           {"a": -0.8, "b": 3.9, "n": -1.3, "x": -3.7, "y": 0.6, "z": -2.15},
           {"a": 5.3, "b": 0.4, "n": 0.7, "x": 1.15, "y": 2.9, "z": 1.35}]
GEPRUEFT = {"gleich": 0, "falsch": 0}


def wert(term, belegung):
    """Wertet einen Term in der Schreibweise der Blätter aus (−, ·, :, ², ³, 3x, xy, Klammern)."""
    s = term.replace("−", "-").replace("·", "*").replace(":", "/").replace("²", "**2").replace("³", "**3")
    s = s.replace(",", ".")
    s = re.sub(r"(?<=[0-9a-z)])(?=[a-z(])", "*", s)          # 3x → 3*x, xy → x*y, 2(… → 2*(…
    assert re.fullmatch(r"[0-9abnxyz+\-*/(). ]+", s), f"Term nicht lesbar: {term!r}"
    return eval(s, {"__builtins__": {}}, dict(belegung))


def _gleich(u, v):
    return abs(u - v) <= 1e-9 * max(1.0, abs(u), abs(v))


def ist_gleichwertig(a, b):
    return all(_gleich(wert(a, st), wert(b, st)) for st in STELLEN)


def gl(text, anzeige=None):
    """Eine Gleichungskette „A = B = C“, die an jeder Stelle stimmen muss. Liefert sie als HTML, mit
    der Kette in data-gl — so rechnet die Prüfung sie mit einem eigenen Verfahren nach."""
    seiten = text.split(" = ")
    assert len(seiten) >= 2, f"keine Gleichung: {text!r}"
    for st in STELLEN:
        w = [wert(s, st) for s in seiten]
        assert all(_gleich(v, w[0]) for v in w), f"falsch: {text} — Werte {w} bei {st}"
    GEPRUEFT["gleich"] += 1
    return f'<span class="f gl" data-gl="{html.escape(text)}">{anzeige or html.escape(text)}</span>'


def falsch(text):
    """Eine absichtlich falsche Gleichung („Finde den Fehler“): Sie darf an keiner Stelle aufgehen,
    sonst wäre der „Fehler“ gar keiner."""
    links, rechts = text.split(" = ")
    assert not any(_gleich(wert(links, st), wert(rechts, st)) for st in STELLEN), \
        f"als Fehler gezeigt, stimmt aber: {text}"
    GEPRUEFT["falsch"] += 1
    return f'<span class="f falsch" data-falsch="{html.escape(text)}">{html.escape(text)}</span>'


def verschieden(a, b):
    """Zwei Terme, die die Aufgabe als verschieden behandelt (z. B. zwei Lesarten eines Satzes)."""
    assert not ist_gleichwertig(a, b), f"{a} und {b} sind gleichwertig"


def zahl(x):
    """Ganze Zahl mit echtem Minuszeichen."""
    assert abs(x - round(x)) < 1e-9, f"keine ganze Zahl: {x}"
    n = int(round(x))
    return ("−" if n < 0 else "") + str(abs(n))


def term(t):
    return f'<span class="f">{html.escape(t)}</span>'


# ---------- Setzen ----------

CSS = """
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "Segoe UI", system-ui, -apple-system, Helvetica, Arial, sans-serif;
    color: #1f2328; font-size: 9.2pt; line-height: 1.28;
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  .blatt { width: 210mm; height: 297mm; padding: 6.5mm 9mm 8mm; display: flex; flex-direction: column; overflow: hidden; }
  /* Die Kopfzeile ist schmal und klein: Thema links, Datum rechts (Vorgabe des Projektinhabers). */
  .kopf { flex: 0 0 auto; display: flex; justify-content: space-between; align-items: flex-end;
    font-size: 7.4pt; line-height: 1.2; color: #5b6570; border-bottom: 0.5pt solid #aeb6c0;
    padding-bottom: 0.7mm; margin-bottom: 2.2mm; }
  .kopf .thema b { color: #1d4ed8; }
  .kopf .datum { white-space: nowrap; }
  .kopf .datum span { display: inline-block; width: 30mm; border-bottom: 0.5pt solid #5b6570; margin-left: 1mm; }
  .aufgabe { display: flex; flex-direction: column; margin-bottom: 2.4mm; flex: 0 0 auto; }
  .aufgabe:last-child { margin-bottom: 0; }
  .aufgabe h2 { font-size: 10pt; margin: 0 0 0.7mm; display: flex; align-items: baseline; gap: 2mm; }
  .aufgabe h2 .nr { color: #ffffff; background: #1d4ed8; border-radius: 1mm; padding: 0 1.4mm; font-size: 9.4pt; }
  .aufgabe h2 .ab { margin-left: auto; font-size: 7.2pt; font-weight: 400; color: #5b6570; }
  p { margin: 0 0 0.9mm; }
  .f { font-family: "Cambria Math", Cambria, Georgia, "Times New Roman", serif; font-size: 10pt; white-space: nowrap; }
  .teile { display: grid; grid-template-columns: repeat(var(--sp, 2), 1fr); gap: 0.6mm 4mm; margin: 0 0 1mm; }
  .teile > div { display: flex; gap: 1.4mm; }
  .teile > div > b { flex: 0 0 4mm; color: #1d4ed8; }
  .neben { display: flex; gap: 4mm; align-items: flex-start; }
  .neben > * { flex: 1 1 0; min-width: 0; }
  figure { margin: 0; }
  figure svg { display: block; width: 100%; height: auto; }
  table { border-collapse: collapse; font-variant-numeric: tabular-nums; margin: 0 0 1mm; }
  th, td { border: 0.6pt solid #9aa4af; padding: 0.3mm 1.4mm; text-align: center; height: 5.6mm; }
  th { background: #eef2f6; font-weight: 700; font-size: 8.6pt; }
  th .f { font-weight: 400; }
  td.l, th.l { text-align: left; }
  table.breit { width: 100%; }
  /* Das Kästchenfeld: 5-mm-Kästchen wie im Heft. Es nimmt den Platz auf, der auf der Seite übrig ist. */
  .feld { flex: var(--g, 1) 1 var(--min, 20mm); min-height: var(--min, 20mm); border: 0.6pt solid #9aa4af; border-radius: 1mm;
    background-color: #ffffff;
    background-image: linear-gradient(#d3d9e0 0.25mm, transparent 0.25mm), linear-gradient(90deg, #d3d9e0 0.25mm, transparent 0.25mm);
    background-size: 5mm 5mm; background-position: -0.125mm -0.125mm; }
  .aufgabe.waechst { flex: var(--g, 1) 1 auto; }
  .ankreuz { display: inline-block; width: 3.2mm; height: 3.2mm; border: 0.6pt solid #1f2328; vertical-align: -0.4mm; }
  .zeile { display: inline-block; min-width: 26mm; border-bottom: 0.6pt solid #5b6570; }
  /* Lösungsblatt */
  .loesung .aufgabe h2 .nr { background: #157347; }
  .lsg { color: #0f5132; }
  .diag { font-size: 8.4pt; color: #5b6570; margin-top: 0.4mm; }
  .diag b { color: #8a5b0a; }
  td.lsg { font-weight: 700; }
  td.lsg.l { font-weight: 400; }
"""


def dokument(titel, kopf_thema, inhalt, loesung=False):
    """Ein ganzes Blatt. Die Kopfzeile nennt das Thema und hat einen Platz für das Datum."""
    rechts = '<div class="datum">Datum:<span></span></div>' if not loesung else '<div class="datum">Lösungen und Auswertung</div>'
    return f"""<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<title>{html.escape(titel)}</title>
<style>{CSS}</style>
</head>
<body>
<div class="blatt{' loesung' if loesung else ''}">
<div class="kopf"><div class="thema">{kopf_thema}</div>{rechts}</div>
{inhalt}
</div>
</body>
</html>
"""


def aufgabe(nr, titel, abschnitt, abschnitt_text, inhalt, feld_min=None, gewicht=1):
    """Eine Aufgabe; mit feld_min (in mm) endet sie in einem Kästchenfeld, das mitwächst."""
    feld = ""
    klasse = "aufgabe"
    stil = ""
    if feld_min is not None:
        feld = f'<div class="feld" style="--min: {feld_min}mm; --g: {gewicht}"></div>'
        klasse += " waechst"
        stil = f' style="--g: {gewicht}"'
    return (f'<section class="{klasse}" data-nr="{nr}" data-abschnitt="{abschnitt}"{stil}>'
            f'<h2><span class="nr">{nr}</span>{titel}<span class="ab">{abschnitt_text}</span></h2>'
            f"{inhalt}{feld}</section>")


def teile(eintraege, spalten=2, ab="a"):
    """Teilaufgaben a), b), … in Spalten; ab="b" fängt bei b) an."""
    zellen = "".join(f"<div><b>{chr(ord(ab) + i)})</b><span>{e}</span></div>" for i, e in enumerate(eintraege))
    return f'<div class="teile" style="--sp: {spalten}">{zellen}</div>'


def diagnose(text):
    return f'<p class="diag">{text}</p>'
