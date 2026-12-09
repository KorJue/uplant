// Selbstlernpfad „Schätzen von Wahrscheinlichkeiten“ (MSS 13, Wahrscheinlichkeitsrechnung, Thema 7).
// Rein clientseitiges Vanilla-JS, ohne Build-Schritt.
//
// Didaktische Reihenfolge — jede Stufe benutzt nur, was davor steht:
//   1. σ-Umgebungen und Prognoseintervall für X           (σ-Regeln aus Thema 6, Laplace-Bedingung)
//   2. Relative Häufigkeit H = X : n: E(H) = p, σ/n,       (1 als Stauchen mit 1/n — wie Schritt 2 in Thema 6)
//      Prognoseintervall für H, 1/√n-Gesetz
//   3. Konfidenzintervall: alle p, deren Prognoseintervall (2) das beobachtete h enthält — abgelesen an der
//      Ellipse, dazu die Näherung h ± c · √(h · (1 − h) : n)
//   4. Deutung: viele Stichproben, Anteil der Intervalle, die p enthalten   (Näherung aus 3)
//   5. LK: die Grenzen genau aus der quadratischen Ungleichung              (Bedingung aus 3, pq-Formel)
//   6. LK: nötiger Stichprobenumfang                                         (Näherung aus 3, 1/√n aus 2)
// Kein Grundkurs-Abschnitt stützt sich auf 5 oder 6; beide stehen eingeklappt am Ende (assets/site.css,
// „Inhalte nur für den Leistungskurs“).
//
// Gerechnet wird mit den Reglerwerten und mit c = 1,64; 1,96; 2,58 (90, 95, 99 %) — denselben Zahlen, die
// Thema 6 einführt und die Übungsaufgaben verlangen. Die Zeichnungen sind Anzeige: Gitterlinien tragen
// ihren y-Wert (data-wert), Marken an der x-Achse ihren x-Wert (data-wert-x). Die Prüfung rechnet daraus
// den Maßstab zurück und liest Säulen, Kurven, Strecken und Punkte aus dem SVG.
//
// Farbcodierung wie in Thema 5 und 6: Säulen im Intervall und Konfidenzintervall grün, Kurven blau, μ und
// das wahre p violett, Grenzen rot gestrichelt, Prüfwert und Näherung orange.

import { mountUebungsaufgaben } from "../../../aufgaben.js?v=8";
import { AUFGABEN, parseZahl } from "./aufgaben-schaetzen.js?v=1";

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

// Grenzen des Konfidenzintervalls genau: (h − p)² = c² : n · p · (1 − p), mit der pq-Formel.
function kiGenau(h, n, c) {
  const a = 1 + (c * c) / n;
  const P = -(2 * h + (c * c) / n) / a, Q = (h * h) / a;
  const m = -P / 2, r = Math.sqrt(Math.max(0, m * m - Q));
  return { P, Q, m, r, pu: Math.max(0, m - r), po: Math.min(1, m + r) };
}
// Die Näherung: h für p unter der Wurzel.
function kiNaeherung(h, n, c) {
  const r = c * Math.sqrt((h * (1 - h)) / n);
  return { r, pu: h - r, po: h + r };
}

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
  const id = `sw-clip-${++clipZaehler}`;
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
  return s > 3 ? `<span class="wa">σ &gt; 3 ✓ — die σ-Regeln gelten näherungsweise</span>` : `<span class="wb">σ ≤ 3 — Laplace-Bedingung nicht erfüllt, die σ-Regeln sind unsicher</span>`;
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

// ================= 1. σ-Umgebungen =================

function renderUmgebung() {
  const n = reglerZahl("su-n"), p = reglerP("su-p"), c = cWahl("su-c");
  setzeAnzeige("su-n-anzeige", num(n));
  setzeAnzeige("su-p-anzeige", num(p, 2));
  const { mu, s, text } = kenn(n, p);
  const lo = mu - c * s, hi = mu + c * s;
  const a = Math.max(0, nachInnenUnten(lo)), b = Math.min(n, nachInnenOben(hi));
  // Ausschnitt μ ± 4,5σ, auf ganze Säulen gerundet: weiter draußen ist keine Säule höher als ihr Rand.
  const xmin = Math.max(-0.5, Math.floor(mu - 4.5 * s) - 0.5), xmax = Math.min(n + 0.5, Math.ceil(mu + 4.5 * s) + 0.5);
  let bmax = 0;
  for (let k = 0; k <= n; k++) bmax = Math.max(bmax, B(n, p, k));
  const ys = rundSchritt(bmax * 1.2, 5);
  const r = rahmen({ xmin, xmax, ymax: Math.ceil((bmax * 1.2) / ys - 1e-9) * ys, ySchritt: ys, xName: "k", yName: "P(X = k)" });
  band(r, lo, hi, { "data-rolle": "umgebung" });
  for (let k = Math.ceil(xmin); k <= Math.floor(xmax); k++) {
    saeule(r, k - 0.5, k + 0.5, B(n, p, k), { class: "bk-saeule" + (k >= a && k <= b ? " aktiv" : ""), "data-k": String(k) });
  }
  senkrechte(r, lo, "bk-schranke", { "data-rolle": "grenze-u", "data-wert-x": String(lo) });
  senkrechte(r, hi, "bk-schranke", { "data-rolle": "grenze-o", "data-wert-x": String(hi) });
  if (lo >= xmin) marke(r, lo, r.ymax * 0.9, "μ − " + cText(c) + "σ", "rot", false);
  if (hi <= xmax) marke(r, hi, r.ymax * 0.9, "μ + " + cText(c) + "σ", "rot", true);
  muLinie(r, mu);
  zeige("su-mount", r.svg);
  const genau = Pab(n, p, a, b), g = regel(c);
  const randText = lo < 0 ? " (kleiner als 0 kann X nicht sein)" : hi > n ? ` (größer als ${n} kann X nicht sein)` : "";
  setzeHtml("su-bilanz",
    `${text} — ${laplace(s)}<br>` +
    `${cText(c)} · σ ${zeichen(c * s)} <strong data-rolle="cs">${num(c * s)}</strong>: &nbsp; <span class="wg">μ − ${cText(c)}σ ${zeichen(lo)} <strong data-rolle="lo">${num(lo)}</strong>, &nbsp; μ + ${cText(c)}σ ${zeichen(hi)} <strong data-rolle="hi">${num(hi)}</strong></span><br>` +
    `<span class="wa">Nach innen gerundet: <strong data-rolle="a">${a}</strong> ≤ X ≤ <strong data-rolle="b">${b}</strong></span>${randText}<br>` +
    `Genau (Säulen addiert): P(${a} ≤ X ≤ ${b}) ≈ <strong data-rolle="genau">${num(genau)}</strong> &nbsp; — &nbsp; σ-Regel: Φ(${cText(c)}) − Φ(−${cText(c)}) ≈ <strong data-rolle="regel">${num(g)}</strong>`);
  const d = genau - g;
  setzeAnzeige("su-text", s > 3
    ? `Mit etwa ${num(g * 100, 1)} % Wahrscheinlichkeit liegt X zwischen ${a} und ${b}. Genau sind es ${num(genau * 100, 2)} % — ${Math.abs(d) < 0.005 ? "die σ-Regel liegt fast genau richtig." : `die σ-Regel liegt um ${num(Math.abs(d) * 100, 1)} Prozentpunkte daneben: Es zählen nur die ganzen Werte von X in der Umgebung, und die Säulen am Rand gehören ganz oder gar nicht dazu.`}`
    : `Bei σ ${zeichen(s, 2)} ${num(s, 2)} ist das Histogramm noch schief oder grob. Genau liegt X mit ${num(genau * 100, 2)} % zwischen ${a} und ${b}, die σ-Regel verspricht ${num(g * 100, 1)} %.`);
}

// ================= 2. Relative Häufigkeit =================

// Höhe der y-Achse links: die kleinste Stufe über der höchsten Säule. Die Säulen von H werden mit n
// gestreckt — bei n = 2500 und p = 0,05 ist die höchste fast 92 hoch.
const RH_STUFEN = [[2, 0.5], [5, 1], [10, 2], [20, 5], [50, 10], [100, 20]];
function renderRelativ() {
  const n = reglerZahl("rh-n"), p = reglerP("rh-p"), c = cWahl("rh-c");
  setzeAnzeige("rh-n-anzeige", num(n));
  setzeAnzeige("rh-p-anzeige", num(p, 2));
  const { s, text } = kenn(n, p);
  const sH = s / n, lo = p - c * sH, hi = p + c * sH;
  const a = Math.max(0, nachInnenUnten(n * lo)), b = Math.min(n, nachInnenOben(n * hi));
  let hmax = 0;
  for (let k = 0; k <= n; k++) hmax = Math.max(hmax, n * B(n, p, k));
  const [ymax, ySchritt] = RH_STUFEN.find(([m]) => m >= hmax * 1.08) || RH_STUFEN[RH_STUFEN.length - 1];
  // Die Achse reicht fest von −0,02 bis 1,02: Bei n = 25 ist eine Säule 0,04 breit, und die Säulen über 0 und 1
  // ragen zur Hälfte über 0 … 1 hinaus. Abgeschnitten hätten sie nur noch die halbe Fläche.
  const r = rahmen({ breite: 420, hoehe: 260, xmin: -0.02, xmax: 1.02, ymax, ySchritt, xSchritt: 0.2, xName: "h", yName: "n · P(X = k)" });
  band(r, lo, hi, { "data-rolle": "umgebung" });
  // Nur die Säulen, die sich vom Boden abheben: weiter als 6σ von μ entfernt ist n · B kleiner als 1e-6.
  const k0 = Math.max(0, Math.floor(n * p - 6 * s)), k1 = Math.min(n, Math.ceil(n * p + 6 * s));
  for (let k = k0; k <= k1; k++) {
    saeule(r, (k - 0.5) / n, (k + 0.5) / n, n * B(n, p, k), { class: "bk-saeule" + (k >= a && k <= b ? " aktiv" : ""), "data-k": String(k) });
  }
  muLinie(r, p, "p");
  zeige("rh-mount", r.svg);

  // Der Trichter: für jedes n die Grenzen p ± c · σ/n.
  const t = rahmen({ breite: 420, hoehe: 260, rechts: 24, xmin: 0, xmax: 2500, ymax: 1, ySchritt: 0.2, xSchritt: 500, xName: "n", yName: "h" });
  const oben = (m) => p + c * Math.sqrt((p * (1 - p)) / m), unten = (m) => p - c * Math.sqrt((p * (1 - p)) / m);
  const pts = [];
  for (let m = 25; m <= 2500; m += 5) pts.push([m, oben(m)]);
  for (let m = 2500; m >= 25; m -= 5) pts.push([m, unten(m)]);
  pfad(t, pts, { class: "sw-trichter", "data-rolle": "trichter" });
  kurve(t, oben, 25, 2500, { "data-rolle": "trichter-oben" });
  kurve(t, unten, 25, 2500, { "data-rolle": "trichter-unten" });
  strecke(t, 0, p, 2500, p, "sw-p-linie", { "data-rolle": "p" });
  strecke(t, n, lo, n, hi, "sw-jetzt", { "data-rolle": "jetzt" });
  zeige("rh-trichter", t.svg);

  const flaecheGruen = Pab(n, p, a, b);
  const viertel = n % 4 === 0 && n / 4 >= 25 ? n / 4 : null;
  setzeHtml("rh-bilanz",
    `Anzahl X: ${text}<br>` +
    `<span class="wr">Relative Häufigkeit H = X : n: E(H) = μ : n = <strong data-rolle="eh">${num(p, 2)}</strong></span>, &nbsp; ` +
    `σ<sub>H</sub> = σ : n ${zeichen(sH, 6)} ${num(s)} : ${n} ${zeichen(sH, 6)} <strong data-rolle="sh">${num(sH, 6)}</strong> = √(${num(p, 2)} · ${num(1 - p, 2)} : ${n})<br>` +
    `<span class="wg">Prognoseintervall für H: ${num(p, 2)} ± ${cText(c)} · ${num(sH, 6)}, also <strong data-rolle="lo">${num(lo)}</strong> ≤ H ≤ <strong data-rolle="hi">${num(hi)}</strong></span>, Breite <strong data-rolle="breite">${num(hi - lo)}</strong><br>` +
    `<span class="wa">Grüne Säulen: ${a} ≤ X ≤ ${b}, zusammen die Fläche P(${a} ≤ X ≤ ${b}) ≈ <strong data-rolle="flaeche">${num(flaecheGruen)}</strong></span>` +
    (viertel ? `<br>Bei n = ${viertel} (einem Viertel) war σ<sub>H</sub> ${zeichen(Math.sqrt((p * (1 - p)) / viertel), 6)} <strong data-rolle="sh-viertel">${num(Math.sqrt((p * (1 - p)) / viertel), 6)}</strong> — doppelt so groß.` : ""));
  setzeAnzeige("rh-text", `Bei n = ${n} liegt der Anteil mit etwa ${num(regel(c) * 100, 1)} % zwischen ${num(lo, 3)} und ${num(hi, 3)}. ${n < 2500 ? "Vergrößere n: Das Histogramm wird schmaler und höher, im Trichter rückt die rote Strecke nach rechts und wird kürzer." : "Viermal so viele Versuche wie bei n = 625 — und die Strecke ist halb so lang."}`);
}

// ================= 3. Konfidenzintervall =================

function kRegler(idN, idK) {
  const n = reglerZahl(idN);
  const k = document.getElementById(idK);
  k.max = String(n);
  return { n, k: begrenzt(idK, reglerZahl(idK), 0, n) };
}
function renderKonfidenz() {
  const { n, k } = kRegler("ki-n", "ki-k");
  const c = cWahl("ki-c"), pt = reglerP("ki-p"), lupe = document.getElementById("ki-lupe").checked;
  setzeAnzeige("ki-n-anzeige", num(n));
  setzeAnzeige("ki-k-anzeige", num(k));
  setzeAnzeige("ki-p-anzeige", num(pt, 2));
  const h = k / n;
  const g = kiGenau(h, n, c), na = kiNaeherung(h, n, c);
  // Ausschnitt: das ganze Quadrat oder 0,4 × 0,4 um h, ganz innerhalb von 0 … 1.
  const w0 = lupe ? Math.min(1 - 0.4, Math.max(0, h - 0.2)) : 0, w1 = lupe ? w0 + 0.4 : 1;
  const r = rahmen({ breite: 520, hoehe: lupe ? 400 : 420, xmin: w0, xmax: w1, ymin: w0, ymax: w1, xSchritt: lupe ? 0.05 : 0.1, ySchritt: lupe ? 0.05 : 0.1, xName: "p", yName: "h" });
  const oben = (p) => p + c * Math.sqrt((p * (1 - p)) / n), unten = (p) => p - c * Math.sqrt((p * (1 - p)) / n);
  const pts = [];
  for (let i = 0; i <= 400; i++) pts.push([i / 400, oben(i / 400)]);
  for (let i = 400; i >= 0; i--) pts.push([i / 400, unten(i / 400)]);
  pfad(r, pts, { class: "sw-ellipse", "data-rolle": "ellipse" });
  kurve(r, oben, 0, 1, { "data-rolle": "oben" }, 400);
  kurve(r, unten, 0, 1, { "data-rolle": "unten" }, 400);
  strecke(r, 0, h, 1, h, "sw-h", { "data-rolle": "h" });
  // Das Konfidenzintervall auf der Linie h, darunter (um 8 Bildpunkte versetzt, sonst lägen die beiden
  // Strecken aufeinander) die Näherung.
  strecke(r, g.pu, h, g.po, h, "sw-ki", { "data-rolle": "ki" });
  r.svg.appendChild(svgEl("line", { x1: r.X(Math.max(r.xmin, na.pu)).toFixed(2), x2: r.X(Math.min(r.xmax, na.po)).toFixed(2), y1: (r.Y(h) + 8).toFixed(2), y2: (r.Y(h) + 8).toFixed(2), class: "sw-nae", "data-rolle": "naeherung", "data-pu": String(na.pu), "data-po": String(na.po) }));
  punkt(r, g.pu, h, "nv-punkt", { "data-rolle": "pu" });
  punkt(r, g.po, h, "nv-punkt", { "data-rolle": "po" });
  const lo = unten(pt), hi = oben(pt), ok = lo <= h + 1e-12 && h <= hi + 1e-12;
  strecke(r, pt, lo, pt, hi, `sw-pruef ${ok ? "ok" : "nein"}`, { "data-rolle": "pruef" });
  punkt(r, pt, lo, `sw-pruefpunkt ${ok ? "ok" : "nein"}`, { "data-rolle": "pruef-u" });
  punkt(r, pt, hi, `sw-pruefpunkt ${ok ? "ok" : "nein"}`, { "data-rolle": "pruef-o" });
  if (h >= r.ymin && h <= r.ymax) marke(r, r.xmin, h + (r.ymax - r.ymin) * 0.025, `h = ${num(h, 4)}`, "gruen", true);
  zeige("ki-mount", r.svg);
  const sH = Math.sqrt((pt * (1 - pt)) / n), nhh = n * h * (1 - h);
  setzeHtml("ki-bilanz",
    `<span class="wa">h = k : n = ${k} : ${n} ${zeichen(h)} <strong data-rolle="h">${num(h)}</strong></span>, &nbsp; n · h · (1 − h) ${zeichen(nhh, 2)} <strong data-rolle="nhh">${num(nhh, 2)}</strong> ${nhh > 9 ? "&gt; 9 ✓" : "≤ 9 — die Näherung ist unsicher"}<br>` +
    `<span class="wb">Prüfwert p = ${num(pt, 2)}: σ<sub>H</sub> = √(${num(pt, 2)} · ${num(1 - pt, 2)} : ${n}) ${zeichen(sH, 6)} ${num(sH, 6)}, Prognoseintervall <strong data-rolle="pruef-lo">${num(lo)}</strong> ≤ H ≤ <strong data-rolle="pruef-hi">${num(hi)}</strong></span> — ` +
    (ok ? `h liegt darin: <strong data-rolle="vertraeglich">p = ${num(pt, 2)} ist verträglich</strong>.` : `h liegt nicht darin: <strong data-rolle="vertraeglich">p = ${num(pt, 2)} ist nicht verträglich</strong>.`) + "<br>" +
    `<span class="wa">Konfidenzintervall (Schnitt mit der Ellipse): [<strong data-rolle="ki-pu">${num(g.pu)}</strong>; <strong data-rolle="ki-po">${num(g.po)}</strong>]</span><br>` +
    `<span class="wb">Näherung: h ± ${cText(c)} · √(h · (1 − h) : n) = ${num(h)} ± ${num(na.r, 6)}, also [<strong data-rolle="nae-pu">${num(na.pu)}</strong>; <strong data-rolle="nae-po">${num(na.po)}</strong>]</span>`);
  setzeAnzeige("ki-text", ok
    ? `Die Strecke von p = ${num(pt, 2)} reicht über die Linie h — dieser Wert passt zum Ergebnis. Verträglich sind alle p von ${num(g.pu, 3)} bis ${num(g.po, 3)}.`
    : `Die Strecke von p = ${num(pt, 2)} ${hi < h ? "endet unter" : "beginnt über"} der Linie h — bei diesem p wäre h = ${num(h, 3)} ungewöhnlich. Schiebe den Prüfwert in Richtung ${hi < h ? "größerer" : "kleinerer"} Werte.`);
}

// ================= 4. Deutung: viele Stichproben =================

// Zufallszahlen mit festem Startwert (mulberry32): Dieselbe Serie zeigt immer dieselben Stichproben — sonst
// sprängen die Intervalle bei jeder Reglerbewegung, und man könnte nichts vergleichen.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Trefferzahlen einer Serie: je eine Zufallszahl u, k ist das kleinste k mit F(n; p; k) > u. Der Startwert
// hängt nicht von γ ab — so sieht man bei denselben Stichproben, wie das Niveau die Intervalle verbreitert.
const DE_ANZAHL = 100;
function stichproben(serie, n, p) {
  const zufall = mulberry32(serie * 1000003 + n * 101 + Math.round(p * 100) * 7);
  const F = [];
  let s = 0;
  for (let k = 0; k <= n; k++) { s += B(n, p, k); F.push(s); }
  const out = [];
  for (let i = 0; i < DE_ANZAHL; i++) {
    const u = zufall();
    let k = 0;
    while (k < n && F[k] <= u) k++;
    out.push(k);
  }
  return out;
}
function renderDeutung() {
  const p = reglerP("de-p"), n = reglerZahl("de-n"), c = cWahl("de-c"), serie = reglerZahl("de-serie"), m = reglerZahl("de-m");
  setzeAnzeige("de-p-anzeige", num(p, 2));
  setzeAnzeige("de-n-anzeige", num(n));
  setzeAnzeige("de-serie-anzeige", String(serie));
  setzeAnzeige("de-m-anzeige", String(m));
  const ks = stichproben(serie, n, p).slice(0, m);
  const xmin = Math.max(0, Math.min(p - 0.3, 0.4)), xmax = xmin + 0.6;
  // Oben 8 Zeilen Luft: Dort steht die Beschriftung „p“, die sonst auf dem obersten Intervall läge.
  const r = rahmen({ breite: 520, hoehe: 380, xmin, xmax, ymin: 0, ymax: DE_ANZAHL + 8, ySchritt: 20, xSchritt: 0.1, xName: "p", yName: "Stichprobe Nr." });
  let treffer = 0;
  ks.forEach((k, i) => {
    const h = k / n, iv = kiNaeherung(h, n, c), ok = iv.pu <= p && p <= iv.po;
    if (ok) treffer++;
    const y = i + 1;
    r.svg.appendChild(svgEl("line", { x1: r.X(Math.max(xmin, iv.pu)).toFixed(2), x2: r.X(Math.min(xmax, iv.po)).toFixed(2), y1: r.Y(y).toFixed(2), y2: r.Y(y).toFixed(2), class: `sw-iv ${ok ? "ok" : "daneben"}`, "data-k": String(k), "data-i": String(y), "data-pu": String(iv.pu), "data-po": String(iv.po) }));
  });
  muLinie(r, p, "p");
  zeige("de-mount", r.svg);
  const kl = ks[ks.length - 1], hl = kl / n, ivl = kiNaeherung(hl, n, c), okl = ivl.pu <= p && p <= ivl.po;
  setzeHtml("de-bilanz",
    `${m} Stichproben vom Umfang n = ${n}, wahres p = ${num(p, 2)}, Konfidenzniveau ${num(regel(c) * 100, 1)} % (c = ${cText(c)})<br>` +
    `<span class="wa">p liegt in <strong data-rolle="treffer">${treffer}</strong> von ${m} Intervallen</span> — Anteil <strong data-rolle="anteil">${num(treffer / m, 4)}</strong>; <span class="wg">daneben: <strong data-rolle="daneben">${m - treffer}</strong></span><br>` +
    `Stichprobe Nr. ${m}: k = <strong data-rolle="k-letzte">${kl}</strong>, h = ${num(hl)}, Intervall [${num(ivl.pu)}; ${num(ivl.po)}] — ${okl ? "enthält p" : "enthält p nicht"}.`);
  setzeAnzeige("de-text", m < 20
    ? "Lass mehr Stichproben erscheinen: Jede hat ihr eigenes Intervall, und keines weiß, wo p liegt."
    : `Von ${m} Intervallen verfehlen ${m - treffer} den Wert p. Auf lange Sicht sind es etwa ${num((1 - regel(c)) * 100, 0)} % — welche, sieht man einem Intervall nicht an, solange p unbekannt ist.`);
}

// ================= 5. Rechnerisch (LK) =================

function renderRechnerisch() {
  const { n, k } = kRegler("re-n", "re-k");
  const c = cWahl("re-c"), t = reglerZahl("re-t") / 100;
  setzeAnzeige("re-n-anzeige", num(n));
  setzeAnzeige("re-k-anzeige", num(k));
  const h = k / n, g = kiGenau(h, n, c), c2n = (c * c) / n;
  // Der Ausschnitt reicht über das Intervall hinaus, je 60 % seiner Breite: Der Regler stellt einen Anteil
  // des Ausschnitts ein und trifft so bei jeder Stichprobe beide Grenzen und das Außen.
  const w = g.po - g.pu;
  const xmin = Math.max(0, g.pu - 0.6 * w), xmax = Math.min(1, g.po + 0.6 * w);
  const p = xmin + t * (xmax - xmin);
  setzeAnzeige("re-t-anzeige", "p = " + num(p, 4));
  const links = (x) => (h - x) * (h - x), rechts = (x) => c2n * x * (1 - x);
  let fmax = 0;
  for (let i = 0; i <= 200; i++) { const x = xmin + ((xmax - xmin) * i) / 200; fmax = Math.max(fmax, links(x), rechts(x)); }
  const ys = rundSchritt(fmax * 1.1, 5);
  const r = rahmen({ breite: 560, hoehe: 300, links: 64, xmin, xmax, ymax: Math.ceil((fmax * 1.1) / ys - 1e-9) * ys, ySchritt: ys, xName: "p", yName: "Werte beider Seiten" });
  band(r, g.pu, g.po, { class: "sw-ki-band", "data-rolle": "ki-band" });
  kurve(r, links, xmin, xmax, { "data-rolle": "links" });
  kurve(r, rechts, xmin, xmax, { class: "sw-kurve2", "data-rolle": "rechts" });
  punkt(r, g.pu, links(g.pu), "nv-punkt", { "data-rolle": "pu" });
  punkt(r, g.po, links(g.po), "nv-punkt", { "data-rolle": "po" });
  senkrechte(r, p, "sw-wander", { "data-rolle": "p" });
  punkt(r, p, links(p), "sw-wanderpunkt blau", { "data-rolle": "p-links" });
  punkt(r, p, rechts(p), "sw-wanderpunkt orange", { "data-rolle": "p-rechts" });
  zeige("re-mount", r.svg);
  const L = links(p), R = rechts(p), drin = L <= R;
  const A = 1 + c2n, Bk = 2 * h + c2n;
  setzeHtml("re-bilanz",
    `h = ${k} : ${n} ${zeichen(h)} <strong data-rolle="h">${num(h)}</strong>, &nbsp; c² : n = ${cText(c)}² : ${n} ${zeichen(c2n, 7)} <strong data-rolle="c2n">${num(c2n, 7)}</strong><br>` +
    `Ungleichung: ${num(A, 7)} · p² − ${num(Bk, 7)} · p + ${num(h * h, 6)} ≤ 0 &nbsp; → &nbsp; P ${zeichen(g.P, 6)} <strong data-rolle="P">${num(g.P, 6)}</strong>, Q ${zeichen(g.Q, 6)} <strong data-rolle="Q">${num(g.Q, 6)}</strong><br>` +
    `<span class="wa">−P : 2 ${zeichen(g.m, 6)} ${num(g.m, 6)}, √((P : 2)² − Q) ${zeichen(g.r, 6)} ${num(g.r, 6)}: &nbsp; p<sub>u</sub> ≈ <strong data-rolle="pu">${num(g.pu)}</strong>, p<sub>o</sub> ≈ <strong data-rolle="po">${num(g.po)}</strong></span><br>` +
    `<span class="${drin ? "wa" : "wg"}">Bei p = ${num(p, 4)}: (h − p)² ≈ <strong data-rolle="L">${num(L, 7)}</strong> ${drin ? "≤" : "&gt;"} c² : n · p · (1 − p) ≈ <strong data-rolle="R">${num(R, 7)}</strong> — p ${drin ? "gehört" : "gehört nicht"} zum Konfidenzintervall.</span>`);
  setzeAnzeige("re-text", drin
    ? `Hier liegt die blaue Parabel unter der orangen: Der Abstand von h ist klein genug. Am Rand des grünen Streifens sind beide gleich — dort liegen p_u und p_o.`
    : `Hier liegt die blaue Parabel über der orangen: p ist zu weit von h entfernt. Schieb p in den grünen Streifen.`);
}

// ================= 6. Stichprobenumfang (LK) =================

// Genau gerechnet: n ≥ c² · h · (1 − h) : d² mit c = C : 100, h = H : 100, d = D : 1000 ist
// n ≥ C² · H · (100 − H) : (100 · D²) — ganzzahlig, damit 1,96² · 0,25 : 0,02² = 2401 nicht als
// 2401,0000000000005 auf 2402 aufgerundet wird.
function nMindest(c, h, d) {
  const C = Math.round(c * 100), H = Math.round(h * 100), D = Math.round(d * 1000);
  const zaehler = C * C * H * (100 - H), nenner = 100 * D * D;
  // Zähler und Nenner sind ganze Zahlen unter 2⁵³: Geht die Division auf, ist der Quotient exakt.
  return Math.ceil(zaehler / nenner);
}
const UM_STUFEN = [500, 1000, 2000, 5000, 10000, 20000, 50000];
function renderUmfang() {
  const d = reglerP("um-d", 3), h = reglerP("um-h"), c = cWahl("um-c");
  setzeAnzeige("um-d-anzeige", num(d, 3));
  setzeAnzeige("um-h-anzeige", num(h, 2));
  const grenze = (c * c * h * (1 - h)) / (d * d), nmin = nMindest(c, h, d);
  const grenze0 = (c * c) / (4 * d * d), n0 = nMindest(c, 0.5, d);
  const N = UM_STUFEN.find((s) => s >= 1.4 * n0) || UM_STUFEN[UM_STUFEN.length - 1];
  const ymax = d <= 0.03 ? 0.1 : 0.2;
  const r = rahmen({ breite: 560, hoehe: 300, rechts: 26, xmin: 0, xmax: N, ymax, ySchritt: ymax / 5, xName: "n", yName: "halbe Breite r" });
  const rn = (m) => c * Math.sqrt((h * (1 - h)) / m), r0 = (m) => c / (2 * Math.sqrt(m));
  kurve(r, r0, N / 400, N, { class: "sw-kurve-grau", "data-rolle": "schlimmst" }, 400);
  kurve(r, rn, N / 400, N, { "data-rolle": "r" }, 400);
  strecke(r, 0, d, N, d, "bk-schranke", { "data-rolle": "d" });
  strecke(r, nmin, 0, nmin, d, "sw-lot", { "data-rolle": "lot" });
  punkt(r, nmin, rn(nmin), "nv-punkt", { "data-rolle": "nmin" });
  if (Math.abs(h - 0.5) > 1e-9) punkt(r, n0, r0(n0), "sw-punkt-grau", { "data-rolle": "n0" });
  marke(r, N, d + ymax * 0.03, `d = ${num(d, 3)}`, "rot", false);
  zeige("um-mount", r.svg);
  const rMin = rn(nmin), rVor = nmin > 1 ? rn(nmin - 1) : Infinity;
  setzeHtml("um-bilanz",
    `n ≥ ${bruch(`${cText(c)}² · ${num(h, 2)} · ${num(1 - h, 2)}`, `${num(d, 3)}²`)} ${zeichen(grenze, 2)} <strong data-rolle="grenze">${num(grenze, 2)}</strong> &nbsp; → &nbsp; <span class="wa">mindestens <strong data-rolle="nmin">${num(nmin)}</strong></span><br>` +
    `Probe: ${cText(c)} · √(${num(h * (1 - h), 4)} : ${num(nmin)}) ≈ <strong data-rolle="r-nmin">${num(rMin, 6)}</strong> ≤ ${num(d, 3)}` +
    (nmin > 1 ? `, aber mit n = ${num(nmin - 1)}: ≈ <strong data-rolle="r-vor">${num(rVor, 6)}</strong> &gt; ${num(d, 3)}` : "") + "<br>" +
    `<span class="wr">Ohne Vorwissen (h · (1 − h) ≤ 0,25): n ≥ ${bruch(`${cText(c)}²`, `4 · ${num(d, 3)}²`)} ${zeichen(grenze0, 2)} <strong data-rolle="grenze0">${num(grenze0, 2)}</strong> → <strong data-rolle="n0">${num(n0)}</strong></span>`);
  setzeAnzeige("um-text", Math.abs(h - 0.5) < 1e-9
    ? `Bei h = 0,5 ist h · (1 − h) am größten: Das ist der sichere Wert, wenn man nichts über den Anteil weiß. Halbiere d — der Umfang vervierfacht sich.`
    : `Mit dem vermuteten Anteil ${num(h, 2)} reichen ${num(nmin)} statt ${num(n0)} Befragte. Die graue Kurve gehört zu h = 0,5, dem schlimmsten Fall.`);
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
  "quiz-umgebung": {
    q: "n = 100, p = 0,5, also μ = 50 und σ = 5. Welche Werte von X liegen im 95-%-Prognoseintervall, der 1,96σ-Umgebung von μ?",
    options: ["40 ≤ X ≤ 60", "41 ≤ X ≤ 59", "45 ≤ X ≤ 55", "49 ≤ X ≤ 51"],
    correct: 1,
    explain: "1,96 · 5 = 9,8, also reicht die Umgebung von 40,2 bis 59,8. Ganze Zahlen darin sind 41 bis 59 — nach innen gerundet. 40 bis 60 ist nach außen gerundet und damit die 2σ-Umgebung; 45 bis 55 ist nur μ ± σ, und 49 bis 51 entsteht, wenn man 1,96 statt 1,96 · σ abzieht.",
  },
  "quiz-relativ": {
    q: "Eine Umfrage mit 400 Befragten soll doppelt so genau werden: Ihr Prognoseintervall für den Anteil soll nur halb so breit sein. Wie viele müssen befragt werden?",
    options: ["800", "566", "1600", "200"],
    correct: 2,
    explain: "Die Breite ist proportional zu 1/√n. Halb so breit heißt √n doppelt so groß, also n viermal so groß: 4 · 400 = 1600. Mit 800 wird das Intervall nur um den Faktor √2 ≈ 1,41 schmaler; 566 ≈ 400 · √2 halbiert die Breite auch nicht, und 200 Befragte machen es breiter.",
  },
  "quiz-konfidenz": {
    q: "Von 400 Befragten sagen 100 „ja“, h = 0,25. Welches ist das 95-%-Konfidenzintervall nach der Näherung?",
    options: ["[0,2283; 0,2717]", "[0,2491; 0,2509]", "[0,1941; 0,3059]", "[0,2076; 0,2924]"],
    correct: 3,
    explain: "√(0,25 · 0,75 : 400) ≈ 0,021651, mal 1,96 ≈ 0,0424: [0,2076; 0,2924]. [0,2283; 0,2717] ist nur h ± σ<sub>H</sub> (etwa 68 %), [0,1941; 0,3059] gehört zu c = 2,58 (99 %), und [0,2491; 0,2509] entsteht, wenn man die Wurzel vergisst.",
  },
  "quiz-deutung": {
    q: "Eine Umfrage ergibt das 95-%-Konfidenzintervall [0,46; 0,54] für den Anteil p. Welche Aussage stimmt?",
    options: ["p liegt mit 95 % Wahrscheinlichkeit zwischen 0,46 und 0,54.", "Das Verfahren liefert bei etwa 95 % aller Stichproben ein Intervall, das p enthält.", "95 % aller Befragten haben einen Anteil zwischen 46 % und 54 %.", "Eine neue Umfrage ergibt mit 95 % Wahrscheinlichkeit ein h zwischen 0,46 und 0,54."],
    correct: 1,
    explain: "p ist eine feste Zahl, das Intervall ist zufällig: Die 95 % gehören zum Verfahren — bei vielen Stichproben enthalten etwa 95 % der Intervalle p. Für das eine berechnete Intervall gibt es keine Wahrscheinlichkeit mehr: p liegt darin oder nicht. Eine neue Umfrage streut um p, nicht um die Mitte 0,5 dieses Intervalls.",
  },
  "quiz-rechnerisch": {
    q: "50 von 100 Befragten sagen „ja“ (h = 0,5), γ = 95 %. Wo liegen die genauen Grenzen des Konfidenzintervalls, also die Lösungen von (0,5 − p)² = 1,96² : 100 · p · (1 − p)?",
    options: ["[0,4020; 0,5980]", "[0,4038; 0,5962]", "[0,4500; 0,5500]", "[0,3040; 0,6960]"],
    correct: 1,
    explain: "Mit c² : n = 0,038416 heißt die Gleichung 1,038416 · p² − 1,038416 · p + 0,25 = 0; die pq-Formel gibt p = 0,5 ± √(0,25 − 0,25 : 1,038416) ≈ 0,5 ± 0,0962. [0,4020; 0,5980] ist die Näherung 0,5 ± 1,96 · 0,05; [0,4500; 0,5500] nimmt nur σ<sub>H</sub> = 0,05, und [0,3040; 0,6960] verdoppelt die halbe Breite.",
  },
  "quiz-umfang": {
    q: "Wie viele Personen muss man mindestens befragen, damit das 95-%-Konfidenzintervall bei unbekanntem Anteil höchstens ± 0,03 um h reicht?",
    options: ["1067", "33", "4269", "1068"],
    correct: 3,
    explain: "n ≥ 1,96² : (4 · 0,03²) = 3,8416 : 0,0036 ≈ 1067,1 — aufgerundet 1068. Mit 1067 Befragten ist die halbe Breite eine Spur über 0,03. 4269 entsteht ohne die 4 im Nenner (also ohne h · (1 − h) ≤ 0,25), und 33 = 1,96 : (2 · 0,03) vergisst das Quadrat.",
  },
};

// ================= Start =================

const REGLER = [
  [["su-n", "su-p", "su-c"], renderUmgebung],
  [["rh-n", "rh-p", "rh-c"], renderRelativ],
  [["ki-n", "ki-k", "ki-c", "ki-p", "ki-lupe"], renderKonfidenz],
  [["de-p", "de-n", "de-c", "de-serie", "de-m"], renderDeutung],
  [["re-n", "re-k", "re-c", "re-t"], renderRechnerisch],
  [["um-d", "um-h", "um-c"], renderUmfang],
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
