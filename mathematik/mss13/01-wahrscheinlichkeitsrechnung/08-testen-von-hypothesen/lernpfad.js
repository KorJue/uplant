// Selbstlernpfad „Testen von Hypothesen“ (MSS 13, Wahrscheinlichkeitsrechnung, Thema 8).
// Rein clientseitiges Vanilla-JS, ohne Build-Schritt.
//
// Didaktische Reihenfolge — jede Stufe benutzt nur, was davor steht:
//   1. Alternativtest: H₀: p = p₀ gegen H₁: p = p₁, Regel „höchstens k → H₀“, α und β   (F aus Thema 5)
//   2. Fehler abwägen: α(k) und β(k) für alle k, Wirkung von n                          (α, β aus 1)
//   3. Signifikanztest einseitig: nur H₀, Niveau α, kleinstes bzw. größtes g            (α aus 1, ohne p₁)
//   4. Zweiseitig: α/2 auf jeder Seite                                                    (3 auf beiden Seiten)
//   5. LK: Fehler 2. Art und Güte für jedes wahre p                                      (β aus 1, Test aus 3)
//   6. LK: Grenzen bei großem n mit Φ und Stetigkeitskorrektur                           (Thema 6, Test aus 3 und 4)
// Kein Grundkurs-Abschnitt stützt sich auf 5 oder 6; beide stehen eingeklappt am Ende (assets/site.css,
// „Inhalte nur für den Leistungskurs“).
//
// Gerechnet wird mit den Reglerwerten; jede Wahrscheinlichkeit entsteht durch Addieren der Säulen. Die
// Zeichnungen sind Anzeige: Gitterlinien tragen ihren y-Wert (data-wert), Marken an der x-Achse ihren x-Wert
// (data-wert-x). Die Prüfung rechnet daraus den Maßstab zurück und liest Säulen, Kurven und Grenzen aus dem SVG.
//
// Farbcodierung wie in Thema 5 bis 7: H₀ und α blau/rot (Ablehnungsbereich rot), H₁ und β orange, Grenzen rot
// gestrichelt, p₀ violett, das wahre p orange.

import { mountUebungsaufgaben } from "../../../aufgaben.js?v=8";
import { AUFGABEN, parseZahl } from "./aufgaben-testen.js?v=1";

// ---------- Helfer ----------

const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function svgText(x, y, text, attrs = {}) {
  const t = svgEl("text", Object.assign({ x: Number(x).toFixed(2), y: Number(y).toFixed(2), "text-anchor": "middle" }, attrs));
  t.textContent = text;
  return t;
}
function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === "class") e.className = attrs[k];
    else if (k === "html") e.innerHTML = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  (Array.isArray(children) ? children : [children]).forEach((c) => {
    if (c == null) return;
    e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return e;
}
// Ein Zahlformat je Stellenzahl, einmal angelegt — toLocaleString() baut sonst bei jeder Reglerbewegung
// dutzendfach ein neues Intl.NumberFormat.
// Tausenderpunkt erst ab fünf Stellen (useGrouping "min2"): 1068 Befragte wie im Fließtext der Seiten, aber 10.000.
const ZAHLFORMATE = new Map();
function zahlformat(stellen) {
  let f = ZAHLFORMATE.get(stellen);
  if (!f) ZAHLFORMATE.set(stellen, (f = new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen, useGrouping: "min2" })));
  return f;
}
// Deutsche Schreibweise, echtes Minuszeichen. Gerundet wird VOR der Ausgabe, damit −0,00001 nicht als „−0“
// erscheint.
function num(x, stellen = 4) {
  const f = Math.pow(10, stellen);
  const g = Math.round(x * f) / f;
  return zahlformat(stellen).format(g === 0 ? 0 : g).replace("-", "−");
}
// „=“ oder „≈“: Entscheidend ist, ob die Anzeige mit dieser Stellenzahl den Wert genau trifft.
function zeichen(x, stellen = 4) {
  const f = Math.pow(10, stellen);
  return Math.abs(x - Math.round(x * f) / f) < 1e-12 ? "=" : "≈";
}
function bruch(z, n, klasse = "") {
  return `<span class="bruch ${klasse}"><span class="z">${z}</span><span class="n">${n}</span></span>`;
}
function reglerZahl(id) {
  return Number(document.getElementById(id).value);
}
// Reglerwerte wie 0,3 kommen als 0.30000000000000004 an — auf das Raster des Reglers runden.
function reglerP(id, stellen = 2) {
  const f = Math.pow(10, stellen);
  return Math.round(reglerZahl(id) * f) / f;
}
// Schreibt einen begrenzten Reglerwert in den Regler zurück: Ein Regler darf nie etwas anderes anzeigen als
// das, womit gerechnet wird.
function begrenzt(id, wert, min, max) {
  const v = Math.min(max, Math.max(min, wert));
  const e = document.getElementById(id);
  if (Number(e.value) !== v) e.value = String(v);
  return v;
}
function setzeAnzeige(id, text) {
  document.getElementById(id).textContent = text;
}
function setzeHtml(id, html) {
  document.getElementById(id).innerHTML = html;
}
function zeige(mountId, knoten) {
  const m = document.getElementById(mountId);
  m.innerHTML = "";
  m.appendChild(knoten);
}
function flaeche(breite, hoehe) {
  return svgEl("svg", { viewBox: `0 0 ${breite} ${hoehe}`, width: breite, height: hoehe, class: "geo-svg", preserveAspectRatio: "xMidYMid meet" });
}
// c als Text: 1,64 / 1,96 / 2,58 — und die ganzen Vielfachen 1, 2, 3 ohne Komma.
const cText = (c) => num(c, 2);

// ---------- Binomialverteilung und Φ ----------

// Über Logarithmen der Fakultäten: Bei n = 2500 und p = 0,05 wäre 0,95^2500 kleiner als die kleinste
// darstellbare Zahl, und jede Säule käme als 0 heraus.
const LNFAK = [0];
function lnFak(n) {
  while (LNFAK.length <= n) LNFAK.push(LNFAK[LNFAK.length - 1] + Math.log(LNFAK.length));
  return LNFAK[n];
}
function B(n, p, k) {
  if (k < 0 || k > n) return 0;
  // Am Rand p = 0 oder 1 wäre 0 · log 0 = NaN.
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(lnFak(n) - lnFak(k) - lnFak(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
// P(a ≤ X ≤ b), Säule für Säule addiert.
function Pab(n, p, a, b) {
  let s = 0;
  for (let k = Math.max(0, a); k <= Math.min(n, b); k++) s += B(n, p, k);
  return s;
}
const WURZEL_2PI = Math.sqrt(2 * Math.PI);
function phi(z) {
  return Math.exp(-z * z / 2) / WURZEL_2PI;
}
// Φ über die Reihe von Marsaglia (2004), auf etwa 15 Stellen genau für |z| < 8.
function Phi(z) {
  if (z <= -8) return 0;
  if (z >= 8) return 1;
  let s = z, t = 0, b = z;
  const q = z * z;
  for (let i = 1; s !== t; ) { t = s; i += 2; b *= q / i; s = t + b; }
  return 0.5 + s * phi(z);
}
// Ganzzahlige Grenzen einer Umgebung, nach innen gerundet. Der kleine Zuschlag fängt Rundungsfehler an
// Grenzen ab, die genau ganz sind: 200 − 2 · 10 ist 180, nicht 180,00000000000003.
const nachInnenUnten = (x) => Math.ceil(x - 1e-9);
const nachInnenOben = (x) => Math.floor(x + 1e-9);

// ---------- Zeichenrahmen ----------

// Ein „runder“ Abstand für Gitter und Marken (1, 2, 2,5 oder 5 mal einer Zehnerpotenz): höchstens etwa
// `ziel` Linien auf der Spanne — auch für die sehr kleinen Werte in Abschnitt 5.
function rundSchritt(spanne, ziel) {
  const roh = spanne / ziel;
  const e = Math.pow(10, Math.floor(Math.log10(roh)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * e >= roh * (1 - 1e-9)) return Number((m * e).toPrecision(6));
  return 10 * e;
}
function stellenVon(schritt) {
  let d = 0;
  while (d < 8 && Math.abs(schritt * Math.pow(10, d) - Math.round(schritt * Math.pow(10, d))) > 1e-9) d++;
  return d;
}
let clipZaehler = 0;
// Weltkoordinaten → Bildpunkte. Gitterlinien tragen data-wert (y), Marken an der x-Achse data-wert-x (x) —
// daraus liest die Prüfung den Maßstab zurück. Kurven werden über clipPath auf die Zeichenfläche beschnitten.
function rahmen(o) {
  const breite = o.breite || 560, hoehe = o.hoehe || 280;
  // rechts: Platz für die halbe Beschriftung der letzten Marke („2500“ ragt sonst über den Rand).
  const links = o.links || 52, rechts = o.rechts || 14, oben = 22, unten = 34;
  const { xmin, xmax, ymax } = o;
  const ymin = o.ymin || 0;
  const sx = (breite - links - rechts) / (xmax - xmin), sy = (hoehe - oben - unten) / (ymax - ymin);
  const X = (x) => links + (x - xmin) * sx;
  const Y = (y) => hoehe - unten - (y - ymin) * sy;
  const svg = flaeche(breite, hoehe);
  const id = `ht-clip-${++clipZaehler}`;
  const defs = svgEl("defs");
  const cp = svgEl("clipPath", { id });
  cp.appendChild(svgEl("rect", { x: links, y: Y(ymax).toFixed(2), width: (breite - links - rechts).toFixed(2), height: ((ymax - ymin) * sy).toFixed(2) }));
  defs.appendChild(cp);
  svg.appendChild(defs);
  const ys = o.ySchritt || rundSchritt(ymax - ymin, 5);
  const ysSt = stellenVon(ys);
  for (let i = Math.ceil(ymin / ys - 1e-9); i * ys <= ymax + 1e-9; i++) {
    const y = Number((i * ys).toPrecision(10));
    svg.appendChild(svgEl("line", { x1: links, x2: breite - rechts, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "bk-gitterlinie", "data-wert": String(y) }));
    svg.appendChild(svgText(links - 6, Y(y) + 4, num(y, ysSt), { class: "bk-achsentext", "text-anchor": "end" }));
  }
  const xs = o.xSchritt || rundSchritt(xmax - xmin, 8);
  const xsSt = stellenVon(xs);
  for (let i = Math.ceil(xmin / xs - 1e-9); i * xs <= xmax + 1e-9; i++) {
    const x = Number((i * xs).toPrecision(10));
    svg.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: Y(ymin).toFixed(2), y2: (Y(ymin) + 5).toFixed(2), class: "nv-xmarke", "data-wert-x": String(x) }));
    svg.appendChild(svgText(X(x), hoehe - unten + 17, num(x, xsSt), { class: "bk-achsentext" }));
  }
  svg.appendChild(svgEl("line", { x1: links, x2: breite - rechts, y1: Y(ymin).toFixed(2), y2: Y(ymin).toFixed(2), class: "bk-achse" }));
  svg.appendChild(svgEl("line", { x1: links, x2: links, y1: oben - 6, y2: Y(ymin).toFixed(2), class: "bk-achse" }));
  svg.appendChild(svgText(breite - rechts, hoehe - 3, o.xName || "", { class: "bk-achsentext", "text-anchor": "end" }));
  svg.appendChild(svgText(links + 4, oben - 8, o.yName || "", { class: "bk-achsentext", "text-anchor": "start" }));
  return { svg, X, Y, sx, sy, xmin, xmax, ymin, ymax, clip: `url(#${id})` };
}
// Eine Säule von x0 bis x1 mit der Höhe h — nur, wenn sie ganz im Rahmen liegt.
function saeule(r, x0, x1, h, attrs = {}) {
  if (x0 < r.xmin - 1e-9 || x1 > r.xmax + 1e-9) return null;
  const e = svgEl("rect", Object.assign({ x: r.X(x0).toFixed(3), y: r.Y(h).toFixed(3), width: ((x1 - x0) * r.sx).toFixed(3), height: ((h - r.ymin) * r.sy).toFixed(3) }, attrs));
  r.svg.appendChild(e);
  return e;
}
function pfad(r, pts, attrs = {}) {
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${r.X(x).toFixed(2)} ${r.Y(y).toFixed(2)}`).join(" ");
  r.svg.appendChild(svgEl("path", Object.assign({ d, "clip-path": r.clip }, attrs)));
}
function kurve(r, f, a, b, attrs = {}, schritte = 240) {
  const pts = [];
  for (let i = 0; i <= schritte; i++) { const x = a + ((b - a) * i) / schritte; pts.push([x, f(x)]); }
  pfad(r, pts, Object.assign({ class: "bk-kurve" }, attrs));
}
function strecke(r, x1, y1, x2, y2, klasse, attrs = {}) {
  r.svg.appendChild(svgEl("line", Object.assign({ x1: r.X(x1).toFixed(2), y1: r.Y(y1).toFixed(2), x2: r.X(x2).toFixed(2), y2: r.Y(y2).toFixed(2), class: klasse, "clip-path": r.clip }, attrs)));
}
function senkrechte(r, x, klasse, attrs = {}) {
  if (x < r.xmin - 1e-9 || x > r.xmax + 1e-9) return;
  r.svg.appendChild(svgEl("line", Object.assign({ x1: r.X(x).toFixed(2), x2: r.X(x).toFixed(2), y1: r.Y(r.ymax).toFixed(2), y2: r.Y(r.ymin).toFixed(2), class: klasse }, attrs)));
}
function punkt(r, x, y, klasse, attrs = {}) {
  if (x < r.xmin - 1e-9 || x > r.xmax + 1e-9 || y < r.ymin - 1e-9 || y > r.ymax + 1e-9) return;
  r.svg.appendChild(svgEl("circle", Object.assign({ cx: r.X(x).toFixed(2), cy: r.Y(y).toFixed(2), r: 4.5, class: klasse }, attrs)));
}
function band(r, a, b, attrs = {}) {
  const x0 = Math.max(a, r.xmin), x1 = Math.min(b, r.xmax);
  if (x1 <= x0) return;
  r.svg.appendChild(svgEl("rect", Object.assign({ x: r.X(x0).toFixed(3), y: r.Y(r.ymax).toFixed(2), width: ((x1 - x0) * r.sx).toFixed(3), height: ((r.ymax - r.ymin) * r.sy).toFixed(2), class: "bk-sigma" }, attrs)));
}
function muLinie(r, x, name = "μ") {
  senkrechte(r, x, "bk-mu", { "data-mu": String(x) });
  if (x >= r.xmin && x <= r.xmax) r.svg.appendChild(svgText(r.X(x) + 9, r.Y(r.ymax) + 12, name, { class: "bk-mu-text" }));
}
// Beschriftung an einer Stelle — zur Mitte hin versetzt, damit sie nicht über den Rand hinausragt.
function marke(r, x, y, text, klasse, links) {
  r.svg.appendChild(svgText(r.X(x) + (links ? 5 : -5), r.Y(y), text, { class: `nv-text ${klasse}`, "text-anchor": links ? "start" : "end" }));
}
function laplace(s) {
  return s > 3 ? `<span class="wa">σ &gt; 3 ✓ — die Näherung ist brauchbar</span>` : `<span class="wb">σ ≤ 3 — Laplace-Bedingung nicht erfüllt, die Näherung ist unsicher</span>`;
}
function kenn(n, p) {
  const mu = n * p, V = n * p * (1 - p), s = Math.sqrt(V);
  return { mu, s, text: `μ = n · p = ${n} · ${num(p, 2)} = <strong data-rolle="mu">${num(mu)}</strong>, &nbsp; σ = √(${n} · ${num(p, 2)} · ${num(1 - p, 2)}) = √${num(V)} ${zeichen(s)} <strong data-rolle="sigma">${num(s)}</strong>` };
}
// Die Sicherheitswahrscheinlichkeit einer c·σ-Umgebung nach den σ-Regeln: Φ(c) − Φ(−c).
const regel = (c) => 2 * Phi(c) - 1;
function cWahl(id) {
  return Number(document.getElementById(id).value);
}


// ---------- Testen: Grenzen und Fehler ----------

// Kumulierte Verteilung als Liste: F[k] = F(n; p; k). Einmal summiert, dann nachgeschlagen.
function Fliste(n, p) {
  const F = [];
  let s = 0;
  for (let k = 0; k <= n; k++) { s += B(n, p, k); F.push(Math.min(1, s)); }
  return F;
}
const Fv = (F, k) => (k < 0 ? 0 : k >= F.length ? 1 : F[k]);
// P(X ≥ g) = 1 − F(g − 1), P(X ≤ g) = F(g).
const abG = (F, g) => 1 - Fv(F, g - 1);
const bisG = (F, g) => Fv(F, g);
// Kleinstes g mit P(X ≥ g) ≤ α (rechtsseitig), größtes g mit P(X ≤ g) ≤ α (linksseitig; −1, wenn keins).
// Der Zuschlag 1e-12 fängt Rundungsfehler ab, wenn eine Säulensumme genau auf α fällt.
function grenzeRechts(F, alpha) {
  for (let g = 0; g <= F.length; g++) if (abG(F, g) <= alpha + 1e-12) return g;
  return F.length;
}
function grenzeLinks(F, alpha) {
  let g = -1;
  for (let k = 0; k < F.length; k++) if (bisG(F, k) <= alpha + 1e-12) g = k;
  return g;
}
const prozent = (a) => num(a * 100, 0) + " %";
// Ā kann leer sein: Bei kleinem n und p₀ nahe 0 oder 1 hat schon das äußerste Ergebnis (X = n oder X = 0) bei p₀
// eine größere Wahrscheinlichkeit als α. Dann gibt es keinen Ablehnungsbereich — die Seite sagt das, statt
// „{n + 1, …, n}“ zu schreiben. Die leere Menge heißt { }: ∅ sähe in der Seitenschrift aus wie ø.
const mengeRechts = (g, n) => (g > n ? "{ }" : `{${g}, …, ${n}}`);
const mengeLinks = (g) => (g < 0 ? "{ }" : `{0, …, ${g}}`);
function nieVerwerfen(n, p0, rechts, grenze) {
  const q = rechts ? p0 : 1 - p0, P = Math.pow(q, n);
  return `Selbst das äußerste Ergebnis X = ${rechts ? n : 0} hat bei p<sub>0</sub> die Wahrscheinlichkeit ${num(q, 2)}<sup>${n}</sup> ≈ <strong data-rolle="aeusserst-${rechts ? "r" : "l"}">${num(P, P < 0.01 ? 5 : 4)}</strong> &gt; ${grenze}`;
}
// Säulen der Verteilung von X im Ausschnitt; `klasse(k)` färbt sie.
function histogramm(r, n, p, klasse) {
  for (let k = Math.max(0, Math.ceil(r.xmin)); k <= Math.min(n, Math.floor(r.xmax)); k++) {
    saeule(r, k - 0.5, k + 0.5, B(n, p, k), { class: "bk-saeule " + klasse(k), "data-k": String(k) });
  }
}
function ymaxFuer(...hoehen) {
  const h = Math.max(...hoehen) * 1.18;
  const s = rundSchritt(h, 4);
  return { ymax: Math.ceil(h / s - 1e-9) * s, ySchritt: s };
}
// Ein Ausschnitt um beide Verteilungen: von μ − 4,5σ der einen bis μ + 4,5σ der anderen, ganze Säulen.
function ausschnitt(n, ps) {
  let lo = n, hi = 0;
  for (const p of ps) { const mu = n * p, s = Math.sqrt(n * p * (1 - p)); lo = Math.min(lo, mu - 4.5 * s); hi = Math.max(hi, mu + 4.5 * s); }
  return { xmin: Math.max(-0.5, Math.floor(lo) - 0.5), xmax: Math.min(n + 0.5, Math.ceil(hi) + 0.5) };
}
function zweiBilder(mountId, oben, unten) {
  const m = document.getElementById(mountId);
  m.innerHTML = "";
  const a = el("div", { id: mountId + "-h0", class: "ht-bild" }), b = el("div", { id: mountId + "-h1", class: "ht-bild" });
  a.appendChild(oben);
  b.appendChild(unten);
  m.appendChild(a);
  m.appendChild(b);
}
function pRegler(id) {
  return reglerP(id);
}
function kSetzen(id, n) {
  document.getElementById(id).max = String(n);
  return begrenzt(id, reglerZahl(id), 0, n);
}

// ================= 1. Alternativtest =================

function renderAlternativ() {
  const n = reglerZahl("at-n"), p0 = pRegler("at-p0");
  // p₁ > p₀: Die Regel „höchstens k → H₀“ setzt voraus, dass unter H₁ mehr Treffer zu erwarten sind.
  const p1 = Math.round(begrenzt("at-p1", pRegler("at-p1"), Math.round((p0 + 0.05) * 100) / 100, 0.9) * 100) / 100;
  const k = kSetzen("at-k", n);
  setzeAnzeige("at-n-anzeige", num(n));
  setzeAnzeige("at-p0-anzeige", num(p0, 2));
  setzeAnzeige("at-p1-anzeige", num(p1, 2));
  setzeAnzeige("at-k-anzeige", num(k));
  const F0 = Fliste(n, p0), F1 = Fliste(n, p1);
  const alpha = 1 - Fv(F0, k), beta = Fv(F1, k);
  const { xmin, xmax } = ausschnitt(n, [p0, p1]);
  let h0 = 0, h1 = 0;
  for (let i = 0; i <= n; i++) { h0 = Math.max(h0, B(n, p0, i)); h1 = Math.max(h1, B(n, p1, i)); }
  const y = ymaxFuer(h0, h1);
  const r0 = rahmen({ breite: 560, hoehe: 200, xmin, xmax, ...y, xName: "k", yName: `P(X = k), wenn H₀ stimmt (p = ${num(p0, 2)})` });
  histogramm(r0, n, p0, (i) => (i > k ? "ht-ablehnen" : ""));
  senkrechte(r0, k + 0.5, "bk-schranke", { "data-rolle": "grenze" });
  marke(r0, k + 0.5, r0.ymax * 0.82, `α ≈ ${num(alpha)}`, "rot", true);
  const r1 = rahmen({ breite: 560, hoehe: 200, xmin, xmax, ...y, xName: "k", yName: `P(X = k), wenn H₁ stimmt (p = ${num(p1, 2)})` });
  histogramm(r1, n, p1, (i) => (i <= k ? "ht-beta" : ""));
  senkrechte(r1, k + 0.5, "bk-schranke", { "data-rolle": "grenze" });
  marke(r1, k + 0.5, r1.ymax * 0.82, `β ≈ ${num(beta)}`, "orange", false);
  zweiBilder("at-mount", r0.svg, r1.svg);
  setzeHtml("at-bilanz",
    `Regel: höchstens ${k} Treffer → H<sub>0</sub>; ab ${k + 1} Treffern → H<sub>1</sub>. Annahmebereich A = {0, …, ${k}}, Ablehnungsbereich Ā = {${k + 1}, …, ${n}}<br>` +
    `<span class="wg">Fehler 1. Art: α = P<sub>${num(p0, 2)}</sub>(X ≥ ${k + 1}) = 1 − F(${n}; ${num(p0, 2)}; ${k}) ≈ <strong data-rolle="alpha">${num(alpha)}</strong></span><br>` +
    `<span class="wb">Fehler 2. Art: β = P<sub>${num(p1, 2)}</sub>(X ≤ ${k}) = F(${n}; ${num(p1, 2)}; ${k}) ≈ <strong data-rolle="beta">${num(beta)}</strong></span><br>` +
    `α + β ≈ <strong data-rolle="summe">${num(alpha + beta)}</strong> — keine Wahrscheinlichkeit eines Ereignisses, nur ein Maß für beide Fehler zusammen.`);
  setzeAnzeige("at-text", `Rot sind die Ergebnisse, bei denen man H₀ verwirft, obwohl H₀ stimmt (oben), orange die, bei denen man H₀ beibehält, obwohl H₁ stimmt (unten). Schieb k nach rechts: Die rote Fläche schrumpft, die orange wächst.`);
}

// ================= 2. Fehler abwägen =================

// Das kleinste n auf dem Raster des Reglers, bei dem es ein k mit α ≤ 5 % und β ≤ 5 % gibt.
function nBeideKlein(p0, p1) {
  for (let n = 10; n <= 300; n += 10) {
    const F0 = Fliste(n, p0), F1 = Fliste(n, p1);
    for (let k = 0; k <= n; k++) if (1 - Fv(F0, k) <= 0.05 && Fv(F1, k) <= 0.05) return { n, k };
  }
  return null;
}
function renderFehler() {
  const n = reglerZahl("fe-n"), p0 = pRegler("fe-p0");
  const p1 = Math.round(begrenzt("fe-p1", pRegler("fe-p1"), Math.round((p0 + 0.05) * 100) / 100, 0.9) * 100) / 100;
  const k = kSetzen("fe-k", n);
  setzeAnzeige("fe-n-anzeige", num(n));
  setzeAnzeige("fe-p0-anzeige", num(p0, 2));
  setzeAnzeige("fe-p1-anzeige", num(p1, 2));
  setzeAnzeige("fe-k-anzeige", num(k));
  const F0 = Fliste(n, p0), F1 = Fliste(n, p1);
  const al = (i) => 1 - Fv(F0, i), be = (i) => Fv(F1, i);
  const { xmin, xmax } = ausschnitt(n, [p0, p1]);
  const r = rahmen({ breite: 560, hoehe: 280, xmin, xmax, ymax: 1, ySchritt: 0.2, xName: "Grenze k", yName: "Wahrscheinlichkeit" });
  // 5-%-Linie zum Ablesen.
  r.svg.appendChild(svgEl("line", { x1: r.X(xmin).toFixed(2), x2: r.X(xmax).toFixed(2), y1: r.Y(0.05).toFixed(2), y2: r.Y(0.05).toFixed(2), class: "ht-fuenf", "data-rolle": "fuenf" }));
  const k0 = Math.max(0, Math.ceil(xmin)), k1 = Math.min(n, Math.floor(xmax));
  const ptsA = [], ptsB = [];
  for (let i = k0; i <= k1; i++) { ptsA.push([i, al(i)]); ptsB.push([i, be(i)]); }
  pfad(r, ptsA, { class: "ht-linie-a", "data-rolle": "alpha" });
  pfad(r, ptsB, { class: "ht-linie-b", "data-rolle": "beta" });
  for (let i = k0; i <= k1; i++) {
    punkt(r, i, al(i), "ht-punkt-a", { "data-k": String(i), "data-rolle": "alpha-punkt", r: 2.6 });
    punkt(r, i, be(i), "ht-punkt-b", { "data-k": String(i), "data-rolle": "beta-punkt", r: 2.6 });
  }
  senkrechte(r, k, "bk-schranke", { "data-rolle": "k" });
  // Namen der Kurven an ihren Enden, wo sie flach auslaufen — dort stört die Schrift keine Punkte.
  marke(r, k0, 0.9, "α", "blau", true);
  marke(r, k1, 0.9, "β", "orange", false);
  marke(r, k1, 0.09, "5 %", "", false);
  zeige("fe-mount", r.svg);
  let best = 0;
  for (let i = 0; i <= n; i++) if (al(i) + be(i) < al(best) + be(best) - 1e-15) best = i;
  let k5 = 0;
  while (k5 < n && al(k5) > 0.05 + 1e-12) k5++;
  const beide = [];
  for (let i = 0; i <= n; i++) if (al(i) <= 0.05 && be(i) <= 0.05) beide.push(i);
  const nb = nBeideKlein(p0, p1);
  setzeHtml("fe-bilanz",
    `Bei k = ${k}: <span class="wc">α ≈ <strong data-rolle="alpha">${num(al(k))}</strong></span>, <span class="wb">β ≈ <strong data-rolle="beta">${num(be(k))}</strong></span>, α + β ≈ ${num(al(k) + be(k))}<br>` +
    `Kleinste Summe α + β bei k = <strong data-rolle="best">${best}</strong> (≈ ${num(al(best) + be(best))}); α ≤ 5 % ab k = <strong data-rolle="k5">${k5}</strong>, dort β ≈ <strong data-rolle="beta-k5">${num(be(k5))}</strong><br>` +
    (beide.length
      ? `<span class="wa">Beide Fehler ≤ 5 % für k = <strong data-rolle="beide">${beide[0]}${beide.length > 1 ? " bis " + beide[beide.length - 1] : ""}</strong></span>`
      : `<span class="wg">Bei n = ${n} gibt es <strong data-rolle="beide">kein</strong> k mit α ≤ 5 % und β ≤ 5 %.</span>`) +
    (nb ? ` Das kleinste n (in Zehnerschritten), bei dem es eines gibt: <strong data-rolle="n-beide">${nb.n}</strong>.` : ` Auch bis n = 300 gibt es keines.`));
  setzeAnzeige("fe-text", beide.length
    ? `Bei n = ${n} liegen beide Kurven an einer Stelle unter der 5-%-Linie: Die Verteilungen sind weit genug auseinander.`
    : `Die blaue Kurve fällt, die orange steigt — wo die eine klein ist, ist die andere groß. Vergrößere n: Beide Kurven werden steiler, bis sie gemeinsam unter die 5-%-Linie passen.`);
}

// ================= 3. Signifikanztest einseitig =================

function renderSignifikanz() {
  const n = reglerZahl("si-n"), p0 = pRegler("si-p0"), alpha = Number(document.getElementById("si-alpha").value);
  const rechts = document.getElementById("si-richtung").value === "rechts";
  const g = kSetzen("si-g", n);
  setzeAnzeige("si-n-anzeige", num(n));
  setzeAnzeige("si-p0-anzeige", num(p0, 2));
  setzeAnzeige("si-g-anzeige", num(g));
  const F = Fliste(n, p0);
  const gOpt = rechts ? grenzeRechts(F, alpha) : grenzeLinks(F, alpha);
  const inA = (k) => (rechts ? k >= g : k <= g);
  const { xmin, xmax } = ausschnitt(n, [p0]);
  let h = 0;
  for (let i = 0; i <= n; i++) h = Math.max(h, B(n, p0, i));
  const r = rahmen({ breite: 560, hoehe: 260, xmin, xmax, ...ymaxFuer(h), xName: "k", yName: `P(X = k) bei p₀ = ${num(p0, 2)}` });
  histogramm(r, n, p0, (k) => (inA(k) ? "ht-ablehnen" : ""));
  senkrechte(r, rechts ? g - 0.5 : g + 0.5, "bk-schranke", { "data-rolle": "grenze" });
  senkrechte(r, rechts ? gOpt - 0.5 : gOpt + 0.5, "ht-optimal", { "data-rolle": "optimal" });
  muLinie(r, n * p0);
  zeige("si-mount", r.svg);
  const P = rechts ? abG(F, g) : bisG(F, g);
  const Pnachbar = rechts ? abG(F, g - 1) : bisG(F, g + 1);
  const ok = P <= alpha + 1e-12;
  const ereignis = rechts ? `X ≥ ${g}` : `X ≤ ${g}`, nachbar = rechts ? `X ≥ ${g - 1}` : `X ≤ ${g + 1}`;
  const formel = rechts ? `1 − F(${n}; ${num(p0, 2)}; ${g - 1})` : `F(${n}; ${num(p0, 2)}; ${g})`;
  const bereich = (x) => (rechts ? mengeRechts(x, n) : mengeLinks(x));
  const leer = rechts ? gOpt > n : gOpt < 0;
  setzeHtml("si-bilanz",
    `H<sub>0</sub>: p ${rechts ? "≤" : "≥"} ${num(p0, 2)}, H<sub>1</sub>: p ${rechts ? "&gt;" : "&lt;"} ${num(p0, 2)}, α = ${prozent(alpha)}; gerechnet mit p<sub>0</sub> = ${num(p0, 2)}<br>` +
    `<span class="${ok ? "wa" : "wg"}">Ā = ${bereich(g)}: P(${ereignis}) = ${formel} ≈ <strong data-rolle="P">${num(P)}</strong> ${ok ? "≤" : "&gt;"} ${num(alpha, 2)}</span>` +
    ` &nbsp; — einen Schritt ${rechts ? "weiter links" : "weiter rechts"}: P(${nachbar}) ≈ <strong data-rolle="P-nachbar">${num(Pnachbar)}</strong><br>` +
    `<span class="wr">Ablehnungsbereich zum Niveau ${prozent(alpha)}: <strong data-rolle="optimal">${bereich(gOpt)}</strong></span>` +
    (leer ? `<br>${nieVerwerfen(n, p0, rechts, num(alpha, 2))} — zu diesem Niveau gibt es keinen Ablehnungsbereich, der Test könnte H<sub>0</sub> nie verwerfen.` : ""));
  setzeAnzeige("si-text", leer
    ? `Kein g hält das Niveau ein: Schon X = ${rechts ? n : 0} allein ist bei p₀ wahrscheinlicher als α. Mit n = ${n} lässt sich H₀ zu diesem Niveau nicht verwerfen — schieb n nach rechts.`
    : g === gOpt
    ? `Genau richtig: Ā ist so groß wie möglich, und das Niveau ${prozent(alpha)} ist eingehalten. Ein Schritt weiter, und die Irrtumswahrscheinlichkeit läge über α.`
    : ok
      ? `Das Niveau ist eingehalten, aber Ā könnte größer sein — schieb g ${rechts ? "nach links" : "nach rechts"}, bis es nicht mehr geht.`
      : `Hier ist P(${ereignis}) größer als α: Man würde H₀ zu oft zu Unrecht verwerfen. Schieb g ${rechts ? "nach rechts" : "nach links"}.`);
}

// ================= 4. Zweiseitig =================

function renderZweiseitig() {
  const n = reglerZahl("zw-n"), p0 = pRegler("zw-p0"), alpha = Number(document.getElementById("zw-alpha").value);
  document.getElementById("zw-gl").max = String(n);
  document.getElementById("zw-gr").max = String(n);
  const gr = begrenzt("zw-gr", reglerZahl("zw-gr"), 1, n);
  // Links muss vor rechts liegen: Sonst überlappten die beiden Teile von Ā.
  const gl = begrenzt("zw-gl", reglerZahl("zw-gl"), 0, gr - 1);
  setzeAnzeige("zw-n-anzeige", num(n));
  setzeAnzeige("zw-p0-anzeige", num(p0, 2));
  setzeAnzeige("zw-gl-anzeige", num(gl));
  setzeAnzeige("zw-gr-anzeige", num(gr));
  const F = Fliste(n, p0), halb = alpha / 2;
  const glOpt = grenzeLinks(F, halb), grOpt = grenzeRechts(F, halb);
  const { xmin, xmax } = ausschnitt(n, [p0]);
  let h = 0;
  for (let i = 0; i <= n; i++) h = Math.max(h, B(n, p0, i));
  const r = rahmen({ breite: 560, hoehe: 260, xmin, xmax, ...ymaxFuer(h), xName: "k", yName: `P(X = k) bei p₀ = ${num(p0, 2)}` });
  histogramm(r, n, p0, (k) => (k <= gl || k >= gr ? "ht-ablehnen" : ""));
  senkrechte(r, gl + 0.5, "bk-schranke", { "data-rolle": "gl" });
  senkrechte(r, gr - 0.5, "bk-schranke", { "data-rolle": "gr" });
  senkrechte(r, glOpt + 0.5, "ht-optimal", { "data-rolle": "gl-opt" });
  senkrechte(r, grOpt - 0.5, "ht-optimal", { "data-rolle": "gr-opt" });
  muLinie(r, n * p0);
  zeige("zw-mount", r.svg);
  const PL = bisG(F, gl), PR = abG(F, gr), okL = PL <= halb + 1e-12, okR = PR <= halb + 1e-12;
  const leerL = glOpt < 0, leerR = grOpt > n;
  const teile = [leerL ? null : mengeLinks(glOpt), leerR ? null : mengeRechts(grOpt, n)].filter(Boolean);
  const leerText = [leerL ? `${nieVerwerfen(n, p0, false, num(halb, 3))} — links gehört nichts zu Ā.` : "", leerR ? `${nieVerwerfen(n, p0, true, num(halb, 3))} — rechts gehört nichts zu Ā.` : ""].filter(Boolean);
  setzeHtml("zw-bilanz",
    `H<sub>0</sub>: p = ${num(p0, 2)}, H<sub>1</sub>: p ≠ ${num(p0, 2)}, α = ${prozent(alpha)}, je Seite höchstens α : 2 = ${num(halb, 3)}<br>` +
    `<span class="${okL ? "wa" : "wg"}">links: P(X ≤ ${gl}) ≈ <strong data-rolle="PL">${num(PL)}</strong> ${okL ? "≤" : "&gt;"} ${num(halb, 3)}</span>, &nbsp; ` +
    `<span class="${okR ? "wa" : "wg"}">rechts: P(X ≥ ${gr}) ≈ <strong data-rolle="PR">${num(PR)}</strong> ${okR ? "≤" : "&gt;"} ${num(halb, 3)}</span>, &nbsp; zusammen ≈ <strong data-rolle="summe">${num(PL + PR)}</strong><br>` +
    `<span class="wr">Ablehnungsbereich zum Niveau ${prozent(alpha)}: <strong data-rolle="optimal">${teile.length ? teile.join(" ∪ ") : "{ }"}</strong></span>; Annahmebereich {${glOpt + 1}, …, ${grOpt - 1}}` +
    leerText.map((t) => `<br>${t}`).join(""));
  setzeAnzeige("zw-text", leerL || leerR
    ? `Auf ${leerL && leerR ? "beiden Seiten" : leerL ? "der linken Seite" : "der rechten Seite"} kann nichts zu Ā gehören: Schon das äußerste Ergebnis allein ist bei p₀ wahrscheinlicher als α : 2. Bei so kleinem n reicht die Verteilung dort nicht weit genug — schieb n nach rechts.`
    : gl === glOpt && gr === grOpt
    ? `Beide Grenzen stimmen: Auf jeder Seite liegt höchstens ${num(halb * 100, 1)} %, und keine Seite lässt sich noch vergrößern.`
    : `Gesucht sind auf beiden Seiten die Grenzen, bei denen der rote Teil gerade noch höchstens ${num(halb * 100, 1)} % trägt. Die gestrichelten Linien zeigen, wo sie liegen.`);
}

// ================= 5. Güte (LK) =================

function guete(n, p, g) {
  let s = 0;
  for (let k = g; k <= n; k++) s += B(n, p, k);
  return Math.min(1, s);
}
function renderGuete() {
  const n = reglerZahl("gu-n"), p0 = pRegler("gu-p0"), alpha = Number(document.getElementById("gu-alpha").value), p = pRegler("gu-p");
  setzeAnzeige("gu-n-anzeige", num(n));
  setzeAnzeige("gu-p0-anzeige", num(p0, 2));
  setzeAnzeige("gu-p-anzeige", num(p, 2));
  const g = grenzeRechts(Fliste(n, p0), alpha);
  const r = rahmen({ breite: 560, hoehe: 280, xmin: 0, xmax: 1, ymax: 1, ySchritt: 0.2, xSchritt: 0.1, xName: "wahres p", yName: "Wahrscheinlichkeit" });
  // β gibt es nur, wo H₀ falsch ist (p > p₀): Links von p₀ ist 1 − Güte die richtige Entscheidung für H₀,
  // kein Fehler. Deshalb beginnt die gestrichelte Kurve erst bei p₀ — mit eigenem Raster, damit sie auch bei
  // großem p₀ fein genug gezeichnet ist.
  const pts = [], ptsB = [];
  for (let i = 0; i <= 200; i++) { const q = i / 200; pts.push([q, guete(n, q, g)]); }
  for (let i = 0; i <= 200; i++) { const q = p0 + ((1 - p0) * i) / 200; ptsB.push([q, 1 - guete(n, q, g)]); }
  pfad(r, pts, { class: "bk-kurve", "data-rolle": "guete" });
  pfad(r, ptsB, { class: "ht-linie-b gestrichelt", "data-rolle": "beta" });
  r.svg.appendChild(svgEl("line", { x1: r.X(0).toFixed(2), x2: r.X(1).toFixed(2), y1: r.Y(alpha).toFixed(2), y2: r.Y(alpha).toFixed(2), class: "ht-fuenf", "data-rolle": "alpha" }));
  muLinie(r, p0, "p₀");
  const w = guete(n, p, g), w0 = guete(n, p0, g);
  punkt(r, p0, w0, "ht-punkt-a", { "data-rolle": "p0-punkt" });
  senkrechte(r, p, "ht-wahr", { "data-rolle": "p" });
  punkt(r, p, w, "ht-punkt-a", { "data-rolle": "guete-punkt" });
  const ueber = p > p0 + 1e-9;
  if (ueber) punkt(r, p, 1 - w, "ht-punkt-b", { "data-rolle": "beta-punkt" });
  const leer = g > n;
  // Beschriftungen weichen aus: „Güte“ steht rechts oben unter dem Ende ihrer Kurve, solange die Kurve dort schon
  // fast 1 ist; steigt sie erst spät (großes p₀, kleines n), stünde die Marke auf der Kurve und auf p₀ — dann links
  // oben, wo die Güte nahe 0 ist. „β“ steht rechts neben der β-Kurve in Höhe 0,75 (links von p₀ gibt es kein β).
  if (leer) {
    marke(r, 0, 0.12, "Güte 1 − β", "blau", true);
    marke(r, 1, 0.9, "β", "orange", false);
  } else {
    const q90 = pts.find(([, y]) => y >= 0.9), rechtsOben = !!q90 && q90[0] <= 0.8;
    marke(r, rechtsOben ? 1 : 0, 0.9, "Güte 1 − β", "blau", !rechtsOben);
    const b75 = ptsB.find(([, y]) => y <= 0.75);
    if (b75) marke(r, Math.min(b75[0] + 0.015, 0.985), 0.75, "β", "orange", true);
  }
  zeige("gu-mount", r.svg);
  const kopf = `Rechtsseitiger Test, n = ${n}, p<sub>0</sub> = ${num(p0, 2)}, α = ${prozent(alpha)}: Ā = <strong data-rolle="bereich">${mengeRechts(g, n)}</strong>`;
  setzeHtml("gu-bilanz", leer
    ? `${kopf} — ${nieVerwerfen(n, p0, true, num(alpha, 2))}<br>` +
      `<span class="wc">Güte bei p = ${num(p, 2)}: <strong data-rolle="guete">0</strong></span>, &nbsp; ` +
      (ueber ? `<span class="wb">β(${num(p, 2)}) = <strong data-rolle="beta">1</strong></span>` : `H<sub>0</sub> bleibt stehen: <strong data-rolle="annahme">1</strong>`) +
      `<br>Mit Ā = { } verwirft der Test H<sub>0</sub> nie — die Güte ist für jedes p gleich 0.`
    : `${kopf}; bei p<sub>0</sub> ist P(X ≥ ${g}) ≈ <strong data-rolle="alpha-tats">${num(w0)}</strong> ≤ ${num(alpha, 2)}<br>` +
      `<span class="wc">Güte bei p = ${num(p, 2)}: P<sub>${num(p, 2)}</sub>(X ≥ ${g}) ≈ <strong data-rolle="guete">${num(w)}</strong></span>, &nbsp; ` +
      (ueber
        ? `<span class="wb">β(${num(p, 2)}) = F(${n}; ${num(p, 2)}; ${g - 1}) ≈ <strong data-rolle="beta">${num(1 - w)}</strong></span>`
        : `H<sub>0</sub> bleibt stehen: F(${n}; ${num(p, 2)}; ${g - 1}) ≈ <strong data-rolle="annahme">${num(1 - w)}</strong><br>` +
          `Bei p ≤ p<sub>0</sub> stimmt H<sub>0</sub>: Beibehalten ist hier richtig, es gibt keinen Fehler 2. Art. Die Güte ist hier die Wahrscheinlichkeit eines Fehlers 1. Art — höchstens α.`));
  setzeAnzeige("gu-text", leer
    ? `Mit n = ${n} gibt es zum Niveau ${prozent(alpha)} keinen Ablehnungsbereich: Der Test erkennt keine Abweichung, wie groß sie auch ist. Schieb n nach rechts.`
    : ueber
      ? `Gilt in Wahrheit p = ${num(p, 2)}, erkennt der Test das mit ${num(w * 100, 1)} % Wahrscheinlichkeit; mit ${num((1 - w) * 100, 1)} % bleibt H₀ fälschlich stehen. Je weiter p von p₀ entfernt, desto besser.`
      : `Links von p₀ verwirft der Test H₀ fast nie — so soll es sein, denn dort stimmt H₀.`);
}

// ================= 6. Normalverteilung (LK) =================

const Z_EINSEITIG = { 0.01: 2.33, 0.05: 1.64, 0.1: 1.28 };
function dichte(mu, s) {
  return (x) => phi((x - mu) / s) / s;
}
function renderNormal() {
  const n = reglerZahl("nt-n"), p0 = pRegler("nt-p0"), alpha = Number(document.getElementById("nt-alpha").value);
  const rechts = document.getElementById("nt-richtung").value === "rechts";
  setzeAnzeige("nt-n-anzeige", num(n));
  setzeAnzeige("nt-p0-anzeige", num(p0, 2));
  const z = Z_EINSEITIG[alpha];
  const { mu, s, text } = kenn(n, p0);
  const F = Fliste(n, p0);
  const gGenau = rechts ? grenzeRechts(F, alpha) : grenzeLinks(F, alpha);
  const schwelle = rechts ? mu + z * s + 0.5 : mu - z * s - 0.5;
  const gNae = rechts ? Math.ceil(schwelle - 1e-9) : Math.floor(schwelle + 1e-9);
  const xmin = Math.max(-0.5, Math.floor(mu - 4.5 * s) - 0.5), xmax = Math.min(n + 0.5, Math.ceil(mu + 4.5 * s) + 0.5);
  let h = 0;
  for (let i = 0; i <= n; i++) h = Math.max(h, B(n, p0, i));
  const r = rahmen({ breite: 560, hoehe: 260, xmin, xmax, ...ymaxFuer(h), xName: "k", yName: `P(X = k) bei p₀ = ${num(p0, 2)}` });
  histogramm(r, n, p0, (k) => ((rechts ? k >= gGenau : k <= gGenau) ? "ht-ablehnen" : ""));
  kurve(r, dichte(mu, s), xmin, xmax, { "data-rolle": "glocke" });
  senkrechte(r, rechts ? gGenau - 0.5 : gGenau + 0.5, "bk-schranke", { "data-rolle": "genau" });
  senkrechte(r, rechts ? gNae - 0.5 : gNae + 0.5, "ht-optimal", { "data-rolle": "naeherung" });
  muLinie(r, mu);
  zeige("nt-mount", r.svg);
  const Pg = rechts ? abG(F, gGenau) : bisG(F, gGenau), Pn = rechts ? abG(F, gNae) : bisG(F, gNae);
  setzeHtml("nt-bilanz",
    `${text} — ${laplace(s)}<br>` +
    `<span class="wb">Näherung: μ ${rechts ? "+" : "−"} ${num(z, 2)} · σ ${rechts ? "+" : "−"} 0,5 ${zeichen(schwelle)} <strong data-rolle="schwelle">${num(schwelle)}</strong> → g = <strong data-rolle="g-nae">${gNae}</strong></span>, genau gerechnet P(X ${rechts ? "≥" : "≤"} ${gNae}) ≈ <strong data-rolle="P-nae">${num(Pn)}</strong><br>` +
    `<span class="wg">Genau (Säulen addiert): g = <strong data-rolle="g-genau">${gGenau}</strong>, P(X ${rechts ? "≥" : "≤"} ${gGenau}) ≈ <strong data-rolle="P-genau">${num(Pg)}</strong> ≤ ${num(alpha, 2)}</span> — ` +
    (gNae === gGenau ? `<strong data-rolle="vergleich">dieselbe Grenze</strong>.` : `<strong data-rolle="vergleich">die Näherung liegt um ${Math.abs(gNae - gGenau)} daneben</strong>.`));
  setzeAnzeige("nt-text", s > 3
    ? `Die rote Linie ist die genaue Grenze, die gestrichelte die genäherte. Bei σ ${zeichen(s, 2)} ${num(s, 2)} liegen sie ${gNae === gGenau ? "aufeinander" : "dicht beieinander"}.`
    : `Bei σ ≤ 3 ist die Näherung unsicher — hier lohnt sich die genaue Rechnung.`);
}

// ================= Kontrollfragen =================

function mountQuiz(container, { q, options, correct, explain }) {
  container.innerHTML = "";
  container.appendChild(el("p", { class: "quiz-q", html: "❓ " + q }));
  const optWrap = el("div", { class: "quiz-options" });
  const feedback = el("div", { class: "quiz-feedback", "aria-live": "polite" });
  options.forEach((optText, i) => {
    const btn = el("button", { type: "button", class: "quiz-opt", html: optText });
    btn.addEventListener("click", () => {
      [...optWrap.children].forEach((x) => x.classList.remove("correct", "wrong"));
      if (i === correct) {
        btn.classList.add("correct");
        feedback.className = "quiz-feedback ok";
        feedback.innerHTML = "✓ Richtig! " + explain;
      } else {
        btn.classList.add("wrong");
        [...optWrap.children][correct].classList.add("correct");
        feedback.className = "quiz-feedback err";
        feedback.innerHTML = "✗ Nicht ganz. " + explain;
      }
    });
    optWrap.appendChild(btn);
  });
  container.appendChild(optWrap);
  container.appendChild(feedback);
}

const QUIZZE = {
  "quiz-alternativtest": {
    q: "H<sub>0</sub>: p = 0,1 (Hersteller A), H<sub>1</sub>: p = 0,2 (Hersteller B). Was ist hier ein Fehler 1. Art?",
    options: ["Die Lieferung ist von B, man ordnet sie aber A zu.", "Es werden mehr als 7 defekte Teile gefunden.", "Die Lieferung ist von A, man ordnet sie aber B zu.", "Die Lieferung ist von A, und man ordnet sie A zu."],
    correct: 2,
    explain: "Ein Fehler 1. Art verwirft H<sub>0</sub>, obwohl H<sub>0</sub> stimmt: Die Lieferung kommt von A (p = 0,1), wird aber B zugeschrieben. Den umgekehrten Irrtum nennt man Fehler 2. Art. „Mehr als 7 defekte“ ist nur ein Ergebnis — ob es zu einem Fehler führt, hängt davon ab, woher die Lieferung wirklich kommt.",
  },
  "quiz-fehler": {
    q: "Bei festem n wird die Grenze k der Regel „höchstens k → H<sub>0</sub>“ nach rechts verschoben. Was geschieht mit α und β?",
    options: ["Beide werden kleiner.", "α wird kleiner, β wird größer.", "α wird größer, β wird kleiner.", "Beide werden größer."],
    correct: 1,
    explain: "Mit größerem k verwirft man H<sub>0</sub> seltener: Die Wahrscheinlichkeit, H<sub>0</sub> zu Unrecht zu verwerfen (α), sinkt; die, H<sub>0</sub> zu Unrecht beizubehalten (β), steigt. Beide zugleich verkleinert nur ein größeres n.",
  },
  "quiz-signifikanztest": {
    q: "n = 100, H<sub>0</sub>: p ≤ 0,6, H<sub>1</sub>: p &gt; 0,6, α = 5 %. Unter p = 0,6 ist P(X ≥ 68) ≈ 0,0615, P(X ≥ 69) ≈ 0,0398 und P(X ≥ 70) ≈ 0,0248. Wie heißt der Ablehnungsbereich?",
    options: ["{68, …, 100}", "{70, …, 100}", "{0, …, 68}", "{69, …, 100}"],
    correct: 3,
    explain: "Gesucht ist das kleinste g mit P(X ≥ g) ≤ 0,05. Bei 68 ist die Wahrscheinlichkeit 0,0615 zu groß, bei 69 mit 0,0398 klein genug: Ā = {69, …, 100}. {70, …, 100} hält das Niveau auch ein, ist aber unnötig klein; {0, …, 68} liegt auf der falschen Seite — verworfen wird H<sub>0</sub> bei vielen Heilungen.",
  },
  "quiz-zweiseitig": {
    q: "Zweiseitiger Test zum Niveau α = 5 %. Mit welcher Wahrscheinlichkeit darf X unter H<sub>0</sub> höchstens im linken Teil des Ablehnungsbereichs liegen?",
    options: ["5 %", "2,5 %", "10 %", "1,25 %"],
    correct: 1,
    explain: "Das Niveau wird auf beide Seiten aufgeteilt: links höchstens α : 2 = 2,5 %, rechts ebenso, zusammen höchstens 5 %. Mit 5 % auf jeder Seite wären es zusammen bis zu 10 %; 1,25 % halbiert ein zweites Mal.",
  },
  "quiz-guete": {
    q: "Der Test mit Ā = {69, …, 100} (n = 100, H<sub>0</sub>: p ≤ 0,6) prüft ein Medikament, das in Wahrheit 70 % heilt. Wie wahrscheinlich ist ein Fehler 2. Art?",
    options: ["≈ 0,3669", "≈ 0,6331", "≈ 0,0398", "≈ 0,05"],
    correct: 0,
    explain: "Ein Fehler 2. Art liegt vor, wenn das Ergebnis im Annahmebereich landet, obwohl p = 0,7: β = P<sub>0,7</sub>(X ≤ 68) = F(100; 0,7; 68) ≈ 0,3669. 0,6331 ist die Güte, die Wahrscheinlichkeit, das bessere Mittel zu erkennen; 0,0398 ist die Irrtumswahrscheinlichkeit bei p = 0,6, und 0,05 ist nur das Niveau.",
  },
  "quiz-normal": {
    q: "n = 1000, H<sub>0</sub>: p ≤ 0,5, α = 5 % (z = 1,64), also μ = 500 und σ ≈ 15,81. Wo beginnt der Ablehnungsbereich nach der Näherung?",
    options: ["bei 526", "bei 532", "bei 527", "bei 517"],
    correct: 2,
    explain: "g ≥ μ + 1,64 · σ + 0,5 ≈ 526,43, also g = 527. Ohne die Stetigkeitskorrektur + 0,5 käme 526 heraus — dort ist P(X ≥ 526) schon größer als 5 %. 532 gehört zu z = 1,96, dem zweiseitigen Wert, und 517 nimmt nur μ + σ.",
  },
};

// ================= Start =================

const REGLER = [
  [["at-n", "at-p0", "at-p1", "at-k"], renderAlternativ],
  [["fe-n", "fe-p0", "fe-p1", "fe-k"], renderFehler],
  [["si-n", "si-p0", "si-alpha", "si-richtung", "si-g"], renderSignifikanz],
  [["zw-n", "zw-p0", "zw-alpha", "zw-gl", "zw-gr"], renderZweiseitig],
  [["gu-n", "gu-p0", "gu-alpha", "gu-p"], renderGuete],
  [["nt-n", "nt-p0", "nt-alpha", "nt-richtung"], renderNormal],
];
for (const [ids, render] of REGLER) {
  ids.forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener(e.tagName === "SELECT" || e.type === "checkbox" ? "change" : "input", render);
    if (e.tagName === "SELECT") e.addEventListener("input", render);
  });
  render();
}
for (const [id, def] of Object.entries(QUIZZE)) mountQuiz(document.getElementById(id), def);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN, { parse: parseZahl });
