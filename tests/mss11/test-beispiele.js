// Beispiele in der Analysis (MSS 11): Jeder Erarbeitungsabschnitt hat ein durchgerechnetes Beispiel — einen Kasten
// „Beispiel“ (beispiel-box) oder einen Rechenweg (rechenweg-box). Ausgenommen sind die Stolperstellen: Sie sind selbst ein
// Beispiel. Vorgabe des Projektinhabers: Anschaulichkeit, dynamische Erarbeitungen und Beispiele erhöhen, wo es sinnvoll
// möglich ist (CLAUDE.md, Pflichtenheft).
//
// Die Beispiele, die dafür nachgetragen wurden, rechnet die Prüfung mit eigenen Wegen nach (die übrigen prüfen die
// fachlichen Prüfungen der Seiten): jede Zahl im Text gegen die eigene Rechnung, auf die angezeigte Stellenzahl.
//
// Ohne Browser: liest die HTML-Dateien.

"use strict";

const fs = require("fs");
const path = require("path");
const { neuerBericht } = require("../lib/pruefen");
const { alsFunktion } = require("../lib/terme");

const bericht = neuerBericht();
const { pruefe } = bericht;
const EINHEIT = path.resolve(__dirname, "../../mathematik/mss11/01-analysis");
const ORDNER = ["01-folgen-und-reihen", "02-grenzwerte-und-stetigkeit", "03-differentialrechnung", "03b-weitere-funktionen-ableiten",
  "04-funktionsuntersuchung", "04b-weitere-funktionen-untersuchen", "05-integralrechnung", "05b-weitere-funktionen-integrieren"];

const klartext = (s) => s.replace(/<sub>([^<]*)<\/sub>/g, "_$1").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const zahl = (s) => Number(String(s).replace(/−/g, "-").replace(",", "."));
const stellen = (s) => (String(s).split(",")[1] || "").length;

function abschnitte(ordner) {
  const t = fs.readFileSync(path.join(EINHEIT, ordner, "index.html"), "utf8");
  const out = [];
  for (const m of t.matchAll(/<section class="card[^"]*" id="(sec-[^"]+)"([\s\S]*?)<\/section>/g)) {
    const h2 = (m[2].match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "";
    if (!/^\s*\d+\./.test(h2.replace(/<[^>]+>/g, ""))) continue;
    const beispiel = (m[2].match(/<div class="beispiel-box">([\s\S]*?)<\/div>/) || [])[1];
    out.push({ id: m[1], body: m[2], beispiel: beispiel ? klartext(beispiel) : null, rechenweg: /rechenweg-box/.test(m[2]) });
  }
  return out;
}

// Eine Behauptung „… = Zahl“ oder „… ≈ Zahl“: Muster mit einer Gruppe für die Zahl, dazu der eigene Wert.
function behauptung(text, was, muster, wert) {
  const m = text.match(muster);
  if (!m) { pruefe(false, `${was}: „${muster}“ steht nicht im Beispiel`); return; }
  const z = zahl(m[1]), eps = 0.5 * 10 ** -stellen(m[1]) + 1e-12;
  pruefe(Math.abs(z - wert) <= eps, `${was}: ${m[0]} — gerechnet ${wert}`);
  const zeichen = (m[0].match(/[=≈]\s*−?\d+(?:,\d+)?$/) || [""])[0][0];
  const genau = Math.abs(Math.round(wert * 10 ** stellen(m[1])) - wert * 10 ** stellen(m[1])) < 1e-6;
  if (zeichen) pruefe((zeichen === "=") === genau, `${was}: „${zeichen}“ vor ${m[1]}, gerechnet ${wert}`);
}

// ---------- Jeder Erarbeitungsabschnitt hat ein Beispiel ----------
const alle = Object.fromEntries(ORDNER.map((o) => [o, abschnitte(o)]));
for (const [o, secs] of Object.entries(alle)) {
  pruefe(secs.length >= 7, `${o}: nur ${secs.length} Abschnitte gelesen`);
  for (const s of secs) {
    if (s.id === "sec-stolperstelle") continue;
    pruefe(!!s.beispiel || s.rechenweg, `${o}, ${s.id}: weder ein Beispiel noch ein Rechenweg`);
  }
}
const bsp = (o, id) => (alle[o].find((s) => s.id === id) || {}).beispiel || "";

// ---------- 1.1, Abschnitt 1: explizit und rekursiv ----------
{
  const t = bsp("01-folgen-und-reihen", "sec-folge"), was = "1.1, Folge";
  const a = (n) => 3 * n - 1;
  behauptung(t, was, /a₁ = (−?\d+)/, a(1));
  behauptung(t, was, /a₂ = (−?\d+)/, a(2));
  behauptung(t, was, /a₁₀ = (−?\d+)/, a(10));
  // Rekursiv: Anfang und Schritt aus dem Text, dann neun Schritte.
  const rek = t.match(/a_n\+1 = a_n \+ (\d+)/);
  pruefe(!!rek, `${was}: rekursive Regel nicht gefunden`);
  const liste = (t.match(/neun Schritte: ([\d, ]+)\./) || [])[1];
  const soll = []; let v = 2;
  for (let i = 0; i < 10; i++) { soll.push(v); v += rek ? +rek[1] : NaN; }
  pruefe(!!liste && liste.split(",").map((x) => +x.trim()).join() === soll.join() && soll.join() === [...Array(10).keys()].map((i) => a(i + 1)).join(),
    `${was}: die rekursive Rechnung „${liste}“ ist nicht 3n − 1`);
  for (const p of t.matchAll(/\((\d+) \| (\d+)\)/g)) pruefe(a(+p[1]) === +p[2], `${was}: Punkt (${p[1]} | ${p[2]}) liegt nicht auf der Folge`);
}

// ---------- 1.2, Abschnitt 3: Grenzwert für x → ∞ ----------
{
  const t = bsp("02-grenzwerte-und-stetigkeit", "sec-rational"), was = "1.2, gebrochenrational";
  const f = (x) => (4 - x * x) / (x * x + 2), g = (x) => (2 * x + 3) / (x * x + 1);
  behauptung(t, was, /f\(100\) = −9996\/10002 ≈ (−?\d+(?:,\d+)?)/, f(100));
  const gw = (t.match(/→ \(0 − 1\)\/\(1 \+ 0\) = (−?\d+)/) || [])[1];
  pruefe(gw !== undefined && Math.abs(f(1e7) - zahl(gw)) < 1e-6 && Math.abs(f(-1e7) - zahl(gw)) < 1e-6, `${was}: Grenzwert ${gw} von f stimmt nicht`);
  pruefe(/y = −1/.test(t) && f(1e7) < -0.999, `${was}: Asymptote y = −1 fehlt oder stimmt nicht`);
  pruefe(/→ 0 : 1 = 0/.test(t) && Math.abs(g(1e7)) < 1e-6, `${was}: Grenzwert 0 von g fehlt oder stimmt nicht`);
  pruefe(Math.abs(-9996 / 10002 - f(100)) < 1e-15, `${was}: −9996/10002 ist nicht f(100)`);
}

// ---------- 1.2, Abschnitt 6: Intervallhalbierung ----------
{
  const t = bsp("02-grenzwerte-und-stetigkeit", "sec-zwischenwert"), was = "1.2, Intervallhalbierung";
  const f = (x) => x ** 3 - 2 * x - 5;
  behauptung(t, was, /f\(2\) = (−?\d+)/, f(2));
  behauptung(t, was, /f\(3\) = (−?\d+)/, f(3));
  behauptung(t, was, /f\(2,5\) = (−?\d+(?:,\d+)?)/, f(2.5));
  behauptung(t, was, /f\(2,25\) ≈ (−?\d+(?:,\d+)?)/, f(2.25));
  behauptung(t, was, /f\(2,125\) ≈ (−?\d+(?:,\d+)?)/, f(2.125));
  // Die Intervalle: selbst halbieren und vergleichen.
  let lo = 2, hi = 3;
  const iv = [];
  for (let i = 0; i < 3; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; iv.push(`[${String(lo).replace(".", ",")}; ${String(hi).replace(".", ",")}]`); }
  const gezeigt = [...t.matchAll(/⟹ (\[[\d,]+; [\d,]+\])/g)].map((m) => m[1]);
  pruefe(gezeigt.join(" ") === iv.join(" "), `${was}: Intervalle ${gezeigt.join(" ")} statt ${iv.join(" ")}`);
  // Nullstelle mit Newton statt Halbieren.
  let x = 2;
  for (let i = 0; i < 30; i++) x -= f(x) / (3 * x * x - 2);
  behauptung(t, was, /Nullstelle liegt bei ≈ (\d+(?:,\d+)?)/, x);
  behauptung(t, was, /1 : 2³ = (\d+(?:,\d+)?)/, 1 / 8);
}

// ---------- 3.1, Abschnitt 7: vom Graphen von f′ auf f ----------
{
  const t = bsp("04-funktionsuntersuchung", "sec-fstrich"), was = "3.1, f′ → f";
  const d = (x) => -0.5 * x * x + 2;
  pruefe(/f′\(x\) = −0,5x² \+ 2/.test(t), `${was}: f′ nicht wie im Widget`);
  pruefe(/x = −2 und x = 2/.test(t) && d(2) === 0 && d(-2) === 0, `${was}: Nullstellen von f′`);
  behauptung(t, was, /f′\(−3\) = (−?\d+(?:,\d+)?)/, d(-3));
  behauptung(t, was, /f′\(0\) = (−?\d+(?:,\d+)?)/, d(0));
  behauptung(t, was, /f′\(3\) = (−?\d+(?:,\d+)?)/, d(3));
  pruefe(d(-3) < 0 && d(-1) > 0 && /Bei −2 wechselt f′ von − nach \+/.test(t) && /Tiefpunkt/.test(t), `${was}: Vorzeichenwechsel bei −2`);
  pruefe(d(1) > 0 && d(3) < 0 && /Bei 2 wechselt f′ von \+ nach −/.test(t), `${was}: Vorzeichenwechsel bei 2`);
  // Hochpunkt von f′ bei 0: numerisch gesucht.
  let best = -9, bx = NaN;
  for (let x = -3; x <= 3; x += 0.001) if (d(x) > best) { best = d(x); bx = x; }
  pruefe(Math.abs(bx) < 1e-6 && /f′ hat bei 0 seinen Hochpunkt/.test(t), `${was}: Hochpunkt von f′ bei ${bx}`);
  // Beide Funktionen f, wie sie im Text stehen, haben die Ableitung f′ (gelesen mit dem eigenen Termleser, numerisch abgeleitet).
  const H = 1e-5;
  const fs2 = t.match(/f\(x\) = (.+?) und f\(x\) = (.+?) haben beide/);
  pruefe(!!fs2, `${was}: die beiden Funktionen f fehlen`);
  if (fs2) {
    const F = fs2.slice(1).map((s) => alsFunktion(s));
    for (const f of F) for (const x of [-2.3, -0.4, 1.7]) pruefe(Math.abs((f(x + H) - f(x - H)) / (2 * H) - d(x)) < 1e-6, `${was}: ${fs2[1]} bzw. ${fs2[2]} hat nicht die Ableitung f′`);
    pruefe(Math.abs(F[1](1) - F[0](1) - 5) < 1e-12, `${was}: die beiden f unterscheiden sich nicht um 5`);
  }
}

bericht.abschluss();
