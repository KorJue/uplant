// Selbstlernpfad „Normalverteilung“ (MSS 13, Wahrscheinlichkeitsrechnung, Thema 6).
// Rein clientseitiges Vanilla-JS, ohne Build-Schritt.
//
// Didaktische Reihenfolge — jede Stufe benutzt nur, was davor steht:
//   1. Histogramme großer Ketten: wandern, breiter, flacher   (Binomialverteilung aus Thema 5)
//   2. Standardisieren in drei Schritten                     (braucht nur μ und σ aus 1)
//   3. Die Glockenkurve φ als gemeinsame Grenzkurve           (vergleicht die Ergebnisse von 2)
//   4. Laplace-Bedingung: Platz für μ ± 3σ, schmale Säulen    (Enden k = 0, k = n aus 2; φ aus 3)
//   5. Näherungsformeln: erst lokal (eine Säule; macht Schritt 3 aus 2 rückgängig), dann global
//      mit Φ (viele Säulen; Säulenflächen aus 2 als Integral) — ein Abschnitt, zwei Teile
//   6. Anwendung Schritt für Schritt: eine Aufgabe mit den Bildern aus 2, 3 und 5, die
//      Wahrscheinlichkeit auf zwei Wegen — Säulen addieren und Fläche unter der Glocke
//   7. Normalverteilung, σ-Regeln                             (2 rückwärts auf eine stetige Größe)
//   8. Φ rückwärts: Grenze, μ oder σ gesucht                  (Umkehrung von 7)
//
// Abschnitt 4 begründet σ > 3 ohne die σ-Regeln (die kommen erst in 7): Er braucht nur, dass φ
// außerhalb von −3 … 3 fast 0 ist — ein Funktionswert, keine Fläche.
//
// Schreibweise: B(n; p; k) und F(n; p; k) wie in Thema 5, φ und Φ für die
// Glockenfunktion und ihre Integralfunktion. Die Übungsaufgaben stehen in aufgaben-normal.js.
//
// Gerechnet wird mit den Reglerwerten, nie mit Bildschirmkoordinaten. Die Zeichnungen sind Anzeige:
// Gitterlinien tragen ihren y-Wert (data-wert), Marken an der x-Achse ihren x-Wert (data-wert-x).
// Die Prüfung rechnet daraus den Maßstab zurück und liest Säulen, Kurven und Flächen aus dem SVG.
//
// Farbcodierung wie in Thema 5: gesuchte Fläche und beobachtete Säule grün, Glockenkurve blau,
// μ violett, σ und Grenzen rot, Ausgangslage grau gestrichelt.

import { mountUebungsaufgaben } from "../../../aufgaben.js?v=8";
import { AUFGABEN, parseZahl } from "./aufgaben-normal.js?v=4";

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
// Ein Zahlformat je Stellenzahl, einmal angelegt — toLocaleString() baut sonst bei jeder
// Reglerbewegung dutzendfach ein neues Intl.NumberFormat.
const ZAHLFORMATE = new Map();
function zahlformat(stellen) {
  let f = ZAHLFORMATE.get(stellen);
  if (!f) ZAHLFORMATE.set(stellen, (f = new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen })));
  return f;
}
// Deutsche Schreibweise, echtes Minuszeichen. Gerundet wird VOR der Ausgabe, damit −0,00001 nicht
// als „−0“ erscheint.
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
function reglerP(id) {
  return Math.round(reglerZahl(id) * 100) / 100;
}
// Schreibt einen begrenzten Reglerwert in den Regler zurück: Ein Regler darf nie etwas anderes
// anzeigen als das, womit gerechnet wird.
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
const klemme = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- Binomialverteilung, φ und Φ ----------

// Über Logarithmen der Fakultäten: Bei n = 500 und p = 0,9 wäre (0,1)^500 kleiner als die
// kleinste darstellbare Zahl, und jede Säule käme als 0 heraus.
const LNFAK = [0];
function lnFak(n) {
  while (LNFAK.length <= n) LNFAK.push(LNFAK[LNFAK.length - 1] + Math.log(LNFAK.length));
  return LNFAK[n];
}
function B(n, p, k) {
  if (k < 0 || k > n) return 0;
  return Math.exp(lnFak(n) - lnFak(k) - lnFak(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
const WURZEL_2PI = Math.sqrt(2 * Math.PI);
function phi(z) {
  return Math.exp(-z * z / 2) / WURZEL_2PI;
}
// Φ über die Reihe von Marsaglia (2004): Φ(z) = 0,5 + φ(z) · (z + z³/3 + z⁵/(3 · 5) + …), auf
// etwa 15 Stellen genau für |z| < 8.
function Phi(z) {
  if (z === -Infinity || z <= -8) return 0;
  if (z === Infinity || z >= 8) return 1;
  let s = z, t = 0, b = z;
  const q = z * z;
  for (let i = 1; s !== t; ) { t = s; i += 2; b *= q / i; s = t + b; }
  return 0.5 + s * phi(z);
}
function PhiInv(g) {
  let a = -8, b = 8;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (Phi(m) < g) a = m; else b = m; }
  return (a + b) / 2;
}

// ---------- Zeichenrahmen ----------

// Ein „runder“ Abstand für Gitter und Marken: höchstens etwa `ziel` Linien auf der Spanne.
function rundSchritt(spanne, ziel) {
  const liste = [0.01, 0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100];
  return liste.find((s) => spanne / s <= ziel) || 100;
}
function stellenVon(schritt) {
  return schritt >= 1 ? 0 : schritt >= 0.1 && Math.abs(schritt * 10 - Math.round(schritt * 10)) < 1e-9 ? 1 : 2;
}
// Glatte Obergrenze der y-Achse über `wert`.
function yOben(wert) {
  const s = rundSchritt(wert * 1.15, 5);
  return { ymax: Math.ceil((wert * 1.15) / s - 1e-9) * s, ySchritt: s };
}
// Weltkoordinaten → Bildpunkte. Gitterlinien tragen data-wert (y), Marken an der x-Achse
// data-wert-x (x) — daraus liest die Prüfung den Maßstab zurück.
function rahmen(o) {
  const breite = o.breite || 560, hoehe = o.hoehe || 280;
  const links = 48, rechts = 14, oben = 22, unten = 34;
  const { xmin, xmax, ymax } = o;
  const sx = (breite - links - rechts) / (xmax - xmin), sy = (hoehe - oben - unten) / ymax;
  const X = (x) => links + (x - xmin) * sx;
  const Y = (y) => hoehe - unten - y * sy;
  const svg = flaeche(breite, hoehe);
  const ys = o.ySchritt || rundSchritt(ymax, 5);
  const ysSt = stellenVon(ys);
  for (let i = 0; i * ys <= ymax + 1e-9; i++) {
    const y = Math.round(i * ys * 1e6) / 1e6;
    svg.appendChild(svgEl("line", { x1: links, x2: breite - rechts, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "bk-gitterlinie", "data-wert": String(y) }));
    svg.appendChild(svgText(links - 6, Y(y) + 4, num(y, ysSt), { class: "bk-achsentext", "text-anchor": "end" }));
  }
  const xs = o.xSchritt || rundSchritt(xmax - xmin, 9);
  const xsSt = stellenVon(xs);
  for (let i = Math.ceil(xmin / xs - 1e-9); i * xs <= xmax + 1e-9; i++) {
    const x = Math.round(i * xs * 1e6) / 1e6;
    svg.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: Y(0).toFixed(2), y2: (Y(0) + 5).toFixed(2), class: "nv-xmarke", "data-wert-x": String(x) }));
    svg.appendChild(svgText(X(x), hoehe - unten + 17, num(x, xsSt), { class: "bk-achsentext" }));
  }
  if (o.nullachse && xmin < 0 && xmax > 0) svg.appendChild(svgEl("line", { x1: X(0).toFixed(2), x2: X(0).toFixed(2), y1: oben - 6, y2: Y(0).toFixed(2), class: "nv-nullachse" }));
  svg.appendChild(svgEl("line", { x1: links, x2: breite - rechts, y1: Y(0).toFixed(2), y2: Y(0).toFixed(2), class: "bk-achse" }));
  svg.appendChild(svgEl("line", { x1: links, x2: links, y1: oben - 6, y2: Y(0).toFixed(2), class: "bk-achse" }));
  svg.appendChild(svgText(breite - rechts, hoehe - 3, o.xName || "", { class: "bk-achsentext", "text-anchor": "end" }));
  svg.appendChild(svgText(links + 4, oben - 8, o.yName || "", { class: "bk-achsentext", "text-anchor": "start" }));
  return { svg, X, Y, sx, sy, xmin, xmax, ymax };
}
// Eine Säule von x0 bis x1 mit der Höhe h — nur, wenn sie ganz im Rahmen liegt.
function saeule(r, x0, x1, h, attrs = {}) {
  if (x0 < r.xmin - 1e-9 || x1 > r.xmax + 1e-9) return null;
  const e = svgEl("rect", Object.assign({ x: r.X(x0).toFixed(3), y: r.Y(h).toFixed(3), width: ((x1 - x0) * r.sx).toFixed(3), height: (h * r.sy).toFixed(3) }, attrs));
  r.svg.appendChild(e);
  return e;
}
function kurvenPunkte(r, f, a, b, schritte = 240) {
  const pts = [];
  for (let i = 0; i <= schritte; i++) {
    const x = a + ((b - a) * i) / schritte;
    pts.push([r.X(x), r.Y(f(x))]);
  }
  return pts;
}
function kurve(r, f, a, b, attrs = {}) {
  const pts = kurvenPunkte(r, f, a, b);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  r.svg.appendChild(svgEl("path", Object.assign({ d, class: "bk-kurve" }, attrs)));
}
// Die Fläche unter f zwischen a und b, als Vieleck.
function flaecheUnter(r, f, a, b, attrs = {}) {
  if (b <= a) return;
  const pts = kurvenPunkte(r, f, a, b, 200);
  const d = `M ${r.X(a).toFixed(2)} ${r.Y(0).toFixed(2)} ` + pts.map(([x, y]) => `L ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + ` L ${r.X(b).toFixed(2)} ${r.Y(0).toFixed(2)} Z`;
  r.svg.appendChild(svgEl("path", Object.assign({ d, class: "nv-flaeche" }, attrs)));
}
function senkrechte(r, x, klasse, attrs = {}) {
  if (x < r.xmin - 1e-9 || x > r.xmax + 1e-9) return;
  r.svg.appendChild(svgEl("line", Object.assign({ x1: r.X(x).toFixed(2), x2: r.X(x).toFixed(2), y1: r.Y(r.ymax).toFixed(2), y2: r.Y(0).toFixed(2), class: klasse }, attrs)));
}
function punkt(r, x, y, klasse, attrs = {}) {
  if (x < r.xmin - 1e-9 || x > r.xmax + 1e-9) return;
  r.svg.appendChild(svgEl("circle", Object.assign({ cx: r.X(x).toFixed(2), cy: r.Y(y).toFixed(2), r: 4.5, class: klasse }, attrs)));
}
function sigmaBand(r, a, b, attrs = {}) {
  const x0 = Math.max(a, r.xmin), x1 = Math.min(b, r.xmax);
  if (x1 <= x0) return;
  r.svg.appendChild(svgEl("rect", Object.assign({ x: r.X(x0).toFixed(3), y: r.Y(r.ymax).toFixed(2), width: ((x1 - x0) * r.sx).toFixed(3), height: (r.ymax * r.sy).toFixed(2), class: "bk-sigma" }, attrs)));
}
function muLinie(r, x) {
  senkrechte(r, x, "bk-mu", { "data-mu": String(x) });
  if (x >= r.xmin && x <= r.xmax) r.svg.appendChild(svgText(r.X(x) + 9, r.Y(r.ymax) + 12, "μ", { class: "bk-mu-text" }));
}
function laplace(s) {
  return s > 3 ? `<span class="wa">σ &gt; 3 ✓ — Laplace-Bedingung erfüllt</span>` : `<span class="wb">σ ≤ 3 — Laplace-Bedingung nicht erfüllt, die Näherung ist unsicher</span>`;
}
// μ und σ als Rechnung, mit dem Reglerwert für p.
function kenn(n, p) {
  const mu = n * p, V = n * p * (1 - p), s = Math.sqrt(V);
  return { mu, s, text: `μ = n · p = ${n} · ${num(p, 2)} = <strong data-rolle="mu">${num(mu)}</strong>, &nbsp; σ = √(${n} · ${num(p, 2)} · ${num(1 - p, 2)}) = √${num(V)} ${zeichen(s)} <strong data-rolle="sigma">${num(s)}</strong>` };
}

// ================= 1. Histogramme großer Ketten =================

function renderWachsen() {
  const n = reglerZahl("wa-n"), p = reglerP("wa-p");
  setzeAnzeige("wa-n-anzeige", num(n));
  setzeAnzeige("wa-p-anzeige", num(p, 2));
  const { mu, s, text } = kenn(n, p);
  // Fester Rahmen für alle n: Nur so sieht man das Histogramm wandern, breiter und flacher werden.
  const r = rahmen({ xmin: -0.5, xmax: 100.5, ymax: 0.4, ySchritt: 0.1, xSchritt: 10, xName: "k", yName: "P(X = k)" });
  sigmaBand(r, mu - s, mu + s, { "data-rolle": "sigma-band" });
  let kmax = 0, hmax = 0;
  for (let k = 0; k <= n; k++) if (B(n, p, k) > hmax) { hmax = B(n, p, k); kmax = k; }
  for (let k = 0; k <= n; k++) saeule(r, k - 0.5, k + 0.5, B(n, p, k), { class: "bk-saeule" + (k === kmax ? " aktiv" : ""), "data-k": String(k) });
  muLinie(r, mu);
  zeige("wa-mount", r.svg);
  setzeHtml("wa-bilanz",
    `${text}<br>` +
    `Höchste Säule (grün) bei k = <strong data-rolle="kmax">${kmax}</strong>: B(${n}; ${num(p, 2)}; ${kmax}) ≈ <strong data-rolle="hmax">${num(hmax)}</strong><br>` +
    `<span class="wr">σ · höchste Säule ≈ ${num(s)} · ${num(hmax)} ≈ <strong data-rolle="produkt">${num(s * hmax, 3)}</strong></span> — fast unabhängig von n.`);
  setzeAnzeige("wa-text", n <= 15
    ? "Zieh n nach rechts: Das Histogramm wandert mit μ = n · p, das rote σ-Band wird breiter, die Säulen werden niedriger."
    : `Bei n = ${n} liegt die Mitte bei ${num(mu, 1)}, das Band μ ± σ ist ${num(2 * s, 1)} breit, die höchste Säule nur noch ${num(hmax, 3)} hoch. Das Produkt σ · höchste Säule bleibt bei etwa 0,4.`);
}

// ================= 2. Standardisieren =================

// Die Lupe zoomt gleichmäßig: Breite und Höhe des Ausschnitts ändern sich bei jedem Reglerschritt um denselben
// Faktor (geometrisch), und die Stelle 0 rückt linear an ihren Platz in der Mitte. Linear zwischen den Rahmen
// gemittelt, wäre das Histogramm auf halbem Weg noch winzig und spränge erst am Ende ins Bild — bei μ = 125 und
// σ = 10 schrumpft die Breite auf ein Vierundzwanzigstel.
function lupenRahmen(F1, F3, u) {
  const b1 = F1.xmax - F1.xmin, b3 = F3.xmax - F3.xmin;
  const breite = b1 * Math.pow(b3 / b1, u);
  const lage = -F1.xmin / b1 + u * (-F3.xmin / b3 + F1.xmin / b1);
  const xmin = -lage * breite;
  return { xmin, xmax: xmin + breite, ymax: F1.ymax * Math.pow(F3.ymax / F1.ymax, u) };
}

// Phasen des Reglers „Fortschritt“ (0 … 400): Schritt 1, Schritt 2, Lupe, Schritt 3.
function stPhase(T) {
  if (T <= 1) return { name: "1", t: T };
  if (T <= 2) return { name: "2", t: T - 1 };
  if (T <= 3) return { name: "lupe", t: T - 2 };
  return { name: "3", t: T - 3 };
}
function renderStandardisieren() {
  const p = reglerP("st-p");
  // σ ≥ 1 verlangt: Sonst wäre „Stauchen mit dem Faktor 1/σ“ in Wahrheit ein Strecken und Schritt 3
  // ein Stauchen. Bei p = 0,1 oder 0,9 heißt das n ≥ 15 (n · 0,09 ≥ 1, auf das Raster von 5).
  let nMin = 10;
  while (nMin * p * (1 - p) < 1 - 1e-9) nMin += 5;
  const n = begrenzt("st-n", reglerZahl("st-n"), nMin, 100);
  const T = reglerZahl("st-t") / 100;
  const mu = n * p, s = Math.sqrt(n * p * (1 - p));
  // Die beobachtete Säule muss in jedem Schritt zu sehen sein: Das Endbild reicht von z = −4,5 bis
  // 4,5, und weiter draußen als 3σ ist eine Säule kaum höher als der Strich ihres Randes.
  const kMin = Math.max(0, Math.ceil(mu - 3 * s)), kMax = Math.min(n, Math.floor(mu + 3 * s));
  const kRegler = document.getElementById("st-k");
  kRegler.min = String(kMin);
  kRegler.max = String(kMax);
  const k = begrenzt("st-k", reglerZahl("st-k"), kMin, kMax);
  setzeAnzeige("st-n-anzeige", num(n));
  setzeAnzeige("st-p-anzeige", num(p, 2));
  setzeAnzeige("st-k-anzeige", num(k));
  const ph = stPhase(T);
  setzeAnzeige("st-t-anzeige", ph.name === "lupe" ? `Lupe — ${Math.round(ph.t * 100)} %` : `Schritt ${ph.name} — ${Math.round(ph.t * 100)} %`);
  const reihe = ["1", "2", "lupe", "3"];
  document.querySelectorAll("#st-schritte li").forEach((li) => {
    const i = reihe.indexOf(li.dataset.schritt), j = reihe.indexOf(ph.name);
    li.className = i === j && !(T >= 4) ? "aktiv" : i < j || T >= 4 ? "fertig" : "";
  });

  // Die drei Abbildungen, jede mit ihrem Anteil: verschieben um t1 · μ, stauchen mit fx, strecken mit fy.
  const t1 = klemme(T, 0, 1), t2 = klemme(T - 1, 0, 1), u = klemme(T - 2, 0, 1), t3 = klemme(T - 3, 0, 1);
  const shift = t1 * mu, fx = 1 + t2 * (1 / s - 1), fy = 1 + t3 * (s - 1);

  // Rahmen: für Schritt 1 und 2 fest in k-Einheiten (nur so sieht man das Wandern und das Stauchen),
  // für Schritt 3 fest in z-Einheiten. Dazwischen vergrößert die „Lupe“ nur die Ansicht — die Säulen
  // bleiben, wie sie sind.
  let bmax = 0;
  for (let i = 0; i <= n; i++) bmax = Math.max(bmax, B(n, p, i));
  const F1 = { xmin: -4 * s - 1, xmax: mu + 4 * s + 1, ymax: yOben(bmax).ymax };
  const F3 = { xmin: -4.5, xmax: 4.5, ymax: 0.5 };
  const F = ph.name === "3" || T >= 3 ? F3 : ph.name === "lupe" ? lupenRahmen(F1, F3, u) : F1;
  const r = rahmen({ ...F, nullachse: true, xName: T >= 2 ? "z" : "x", yName: T >= 3 ? "σ · P(X = k)" : "P(X = k)" });

  // Grau gestrichelt: die Lage am Anfang des laufenden Schritts — zum Vergleich.
  const geist = ph.name === "1" ? (i) => [i - 0.5, i + 0.5, B(n, p, i)]
    : ph.name === "2" ? (i) => [i - mu - 0.5, i - mu + 0.5, B(n, p, i)]
      : ph.name === "3" ? (i) => [(i - mu - 0.5) / s, (i - mu + 0.5) / s, B(n, p, i)] : null;
  if (geist && ph.t > 0) for (let i = 0; i <= n; i++) { const [a, b, h] = geist(i); saeule(r, a, b, h, { class: "nv-geist", "data-geist": String(i) }); }
  const mitte = (i) => (i - shift) * fx;
  sigmaBand(r, mitte(mu - s), mitte(mu + s), { "data-rolle": "sigma-band" });
  let gesamt = 0;
  for (let i = 0; i <= n; i++) {
    const b = B(n, p, i);
    gesamt += fx * b * fy;
    saeule(r, mitte(i) - fx / 2, mitte(i) + fx / 2, b * fy, { class: "bk-saeule" + (i === k ? " aktiv" : ""), "data-k": String(i) });
  }
  muLinie(r, mitte(mu));
  zeige("st-mount", r.svg);

  const bk = B(n, p, k);
  const was = {
    "1": `Schritt 1 zu ${Math.round(t1 * 100)} %: Jede Säule rückt um ${num(t1, 2)} · μ = ${num(shift, 2)} nach links. Breite, Höhe und Fläche bleiben.`,
    "2": `Schritt 2 zu ${Math.round(t2 * 100)} %: Alle x-Werte werden mit dem Faktor ${num(fx, 4)} malgenommen (am Ende ${bruch(1, "σ")} ${zeichen(1 / s)} ${num(1 / s)}). Die Säulen werden schmaler, ihre Höhe bleibt — also schrumpft ihre Fläche.`,
    "lupe": `Lupe: Nur die Ansicht wird vergrößert (die Achsen zeigen es). An den Säulen ändert sich nichts — sie sind ${num(1 / s)} breit und so hoch wie am Anfang.`,
    "3": `Schritt 3 zu ${Math.round(t3 * 100)} %: Alle Höhen werden mit dem Faktor ${num(fy, 4)} malgenommen (am Ende σ ${zeichen(s)} ${num(s)}). Die Fläche wächst zurück.`,
  }[ph.name];
  setzeHtml("st-bilanz",
    `μ = ${num(mu)}, σ ${zeichen(s)} ${num(s)}. ${was}<br>` +
    `<span class="wa">Säule k = ${k}: Mitte <strong data-rolle="mitte">${num(mitte(k))}</strong>, Breite <strong data-rolle="breite">${num(fx)}</strong>, Höhe <strong data-rolle="hoehe">${num(bk * fy)}</strong>, Fläche = Breite · Höhe ≈ <strong data-rolle="flaeche">${num(fx * bk * fy)}</strong></span> (am Anfang B(${n}; ${num(p, 2)}; ${k}) ≈ ${num(bk)})<br>` +
    `<span class="wr">μ liegt bei <strong data-rolle="mu-ort">${num(mitte(mu))}</strong></span>, <span class="wg">das σ-Band ist <strong data-rolle="band-breite">${num(2 * s * fx)}</strong> breit</span>, alle Säulen zusammen haben die Fläche <strong data-rolle="gesamt">${num(gesamt)}</strong>.`);
  setzeAnzeige("st-text", T >= 4
    ? `Fertig: Die grüne Säule steht über z = (${k} − ${num(mu)}) : ${num(s)} ${zeichen((k - mu) / s)} ${num((k - mu) / s, 2)}, ist 1 : σ ≈ ${num(1 / s)} breit und σ-mal so hoch wie am Anfang — ihre Fläche ist wieder B(${n}; ${num(p, 2)}; ${k}). Der Erwartungswert liegt bei 0, das σ-Band reicht von −1 bis 1.`
    : ph.name === "1" ? "Schritt 1 schiebt das ganze Histogramm, bis μ auf der y-Achse liegt. Danach ist der Erwartungswert 0."
      : ph.name === "2" ? "Schritt 2 drückt das Histogramm zur y-Achse hin zusammen, bis das σ-Band von −1 bis 1 reicht. Die Fläche aller Säulen ist danach nur noch 1/σ."
        : ph.name === "lupe" ? "Die Lupe holt das gestauchte Histogramm heran — nur die Achsen ändern sich."
          : "Schritt 3 zieht jede Säule in die Höhe, bis alle zusammen wieder die Fläche 1 haben.");
}

// ================= 3. Die Glockenkurve =================

function renderGlocke() {
  const n = reglerZahl("gl-n"), p = reglerP("gl-p");
  setzeAnzeige("gl-n-anzeige", num(n));
  setzeAnzeige("gl-p-anzeige", num(p, 2));
  const { mu, s, text } = kenn(n, p);
  const r = rahmen({ xmin: -4, xmax: 4, ymax: 0.5, ySchritt: 0.1, xSchritt: 1, nullachse: true, xName: "z", yName: "σ · P(X = k) und φ(z)" });
  let abw = 0;
  for (let k = 0; k <= n; k++) {
    const z = (k - mu) / s, h = s * B(n, p, k);
    abw = Math.max(abw, Math.abs(h - phi(z)));
    saeule(r, z - 1 / (2 * s), z + 1 / (2 * s), h, { class: "bk-saeule", "data-k": String(k) });
  }
  kurve(r, phi, -4, 4, { "data-rolle": "phi" });
  for (const z of [-1, 1]) punkt(r, z, phi(z), "nv-wende", { "data-rolle": "wende", "data-z": String(z) });
  punkt(r, 0, phi(0), "nv-wende", { "data-rolle": "hochpunkt", "data-z": "0" });
  zeige("gl-mount", r.svg);
  // Die Fläche unter φ zwischen −4 und 4 — gemessen mit der Trapezregel, nicht behauptet.
  let flaecheGl = 0;
  const N = 800;
  for (let i = 0; i < N; i++) { const a = -4 + (8 * i) / N, b = -4 + (8 * (i + 1)) / N; flaecheGl += ((phi(a) + phi(b)) / 2) * (b - a); }
  setzeHtml("gl-bilanz",
    `${text}<br>` +
    `Größter Abstand zwischen Säule und Kurve: <strong data-rolle="abw">${num(abw)}</strong><br>` +
    `<span class="wc">Glockenkurve: φ(0) = ${bruch(1, "√(2π)")} ≈ <strong data-rolle="phi0">${num(phi(0))}</strong>, Wendestellen bei −1 und 1 (violett) mit φ(±1) ≈ ${num(phi(1))}</span><br>` +
    `Fläche unter φ von −4 bis 4 (gemessen mit 800 Trapezen): <strong data-rolle="flaeche-phi">${num(flaecheGl)}</strong> — der Rest der Fläche 1 liegt in den beiden Ausläufern.`);
  setzeAnzeige("gl-text", s > 3
    ? `Bei σ ${zeichen(s)} ${num(s, 2)} liegen die Säulen fast genau unter der Kurve — größter Abstand ${num(abw, 3)}.`
    : `Bei σ ${zeichen(s)} ${num(s, 2)} sind die Säulen noch breit und das Histogramm ${Math.abs(p - 0.5) > 0.15 ? "schief" : "kantig"} — der größte Abstand zur Kurve ist ${num(abw, 3)}. Vergrößere n.`);
}

// ================= 4. Die Laplace-Bedingung =================
// Links das standardisierte Histogramm im festen Rahmen −4,5 … 4,5: der Bereich −3 … 3, in dem die
// Glocke deutlich über der Achse liegt, und die Stellen der Säulen k = 0 und k = n. Rechts die größte
// Abweichung einer Säule von der Glocke für jedes n des Reglers beim eingestellten p — gerechnet.

// Der Regler la-n geht in Einerschritten (Vorgabe des Projektinhabers): Nur so lässt sich verfolgen, wann die Marke
// k = 0 oder k = n den Bereich −3 … 3 verlässt — bei Zehnerschritten sprang sie darüber hinweg.
const LA_N = Array.from({ length: 491 }, (_, i) => 10 + i);   // alle Werte des Reglers la-n
const LA_SCHWELLE = 0.03;   // bei σ > 3 für alle Reglerwerte darunter (die Prüfung rechnet es nach)
function abweichung(n, p) {
  const mu = n * p, s = Math.sqrt(n * p * (1 - p));
  let d = 0, kd = 0;
  for (let k = 0; k <= n; k++) {
    const a = Math.abs(s * B(n, p, k) - phi((k - mu) / s));
    if (a > d) { d = a; kd = k; }
  }
  return { d, kd };
}
function endMarke(r, z, k, ok, links) {
  const klasse = `nv-ende ${ok ? "ok" : "eng"}`;
  if (z >= r.xmin && z <= r.xmax) {
    senkrechte(r, z, klasse, { "data-rolle": "ende", "data-k": String(k) });
    // Beschriftung zur Mitte hin versetzt, damit sie nicht über den Rand hinausragt.
    r.svg.appendChild(svgText(r.X(z) + (links ? 5 : -5), r.Y(r.ymax) + 12, `k = ${k}`, { class: `nv-ende-text ${ok ? "ok" : "eng"}`, "text-anchor": links ? "start" : "end" }));
  } else {
    // Außerhalb des Rahmens: ein Pfeil an den Rand, der sagt, wo die Säule steht.
    const x = links ? r.X(r.xmin) + 4 : r.X(r.xmax) - 4;
    r.svg.appendChild(svgText(x, r.Y(r.ymax) + 12, links ? `← k = ${k} bei z ≈ ${num(z, 2)}` : `k = ${k} bei z ≈ ${num(z, 2)} →`,
      { class: `nv-ende-text ${ok ? "ok" : "eng"}`, "text-anchor": links ? "start" : "end", "data-rolle": "ende-aussen", "data-k": String(k) }));
  }
}
function renderLaplace() {
  const n = reglerZahl("la-n"), p = reglerP("la-p");
  setzeAnzeige("la-n-anzeige", num(n));
  setzeAnzeige("la-p-anzeige", num(p, 2));
  const { mu, s, text } = kenn(n, p);
  const z0 = (0 - mu) / s, zn = (n - mu) / s;
  const links = mu - 3 * s, rechts = mu + 3 * s;
  // Mit Einerschritten lassen sich Ketten einstellen, bei denen μ − 3σ genau 0 ist (p = 0,1 und n = 81): Gerechnet
  // kommt dort −1,8 · 10⁻¹⁵ heraus, und ohne Spielraum hieße es „zu wenig Platz“.
  const okL = links >= -1e-9, okR = rechts <= n + 1e-9;
  // Ab welchem n reicht der Platz, ab welchem gilt σ > 3? Aus σ ≥ 3 · (1 − p) und σ ≥ 3 · p, quadriert und durch
  // p · (1 − p) geteilt: n ≥ 9 · (1 − p) : p und n ≥ 9 · p : (1 − p); σ > 3 heißt n > 9 : (p · (1 − p)).
  const nPlatz = Math.max(Math.ceil(9 * (1 - p) / p - 1e-9), Math.ceil(9 * p / (1 - p) - 1e-9));
  const nSigma = Math.floor(9 / (p * (1 - p)) + 1e-9) + 1;
  const r = rahmen({ xmin: -4.5, xmax: 4.5, ymax: 0.5, ySchritt: 0.1, xSchritt: 1, nullachse: true, breite: 460, hoehe: 270, xName: "z", yName: "σ · P(X = k), φ(z)" });
  sigmaBand(r, -3, 3, { class: "nv-laplace-band", "data-rolle": "band" });
  for (let k = 0; k <= n; k++) {
    const z = (k - mu) / s;
    saeule(r, z - 1 / (2 * s), z + 1 / (2 * s), s * B(n, p, k), { class: "bk-saeule", "data-k": String(k) });
  }
  kurve(r, phi, -4.5, 4.5, { "data-rolle": "phi" });
  endMarke(r, z0, 0, okL, true);
  endMarke(r, zn, n, okR, false);
  zeige("la-mount", r.svg);

  // Rechts: größte Abweichung über σ, für alle n des Reglers.
  // Bis 0,14: Bei kleinem n und p nahe 0 oder 1 erreicht die Abweichung 0,122 (n = 10 … 19, p = 0,05 oder 0,95).
  const q = rahmen({ xmin: 0, xmax: 12, ymax: 0.14, ySchritt: 0.02, xSchritt: 2, breite: 300, hoehe: 270, xName: "σ", yName: "größte Abweichung" });
  const reihe = LA_N.map((m) => ({ m, s: Math.sqrt(m * p * (1 - p)), ...abweichung(m, p) }));
  const d = reihe.map((e, i) => `${i ? "L" : "M"} ${q.X(e.s).toFixed(2)} ${q.Y(e.d).toFixed(2)}`).join(" ");
  q.svg.appendChild(svgEl("path", { d, class: "bk-kurve nv-abw-kurve", "data-rolle": "abw-kurve" }));
  senkrechte(q, 3, "nv-grenze", { "data-rolle": "sigma-3" });
  q.svg.appendChild(svgText(q.X(3) + 4, q.Y(q.ymax) + 12, "σ = 3", { class: "nv-text", "text-anchor": "start" }));
  q.svg.appendChild(svgEl("line", { x1: q.X(0).toFixed(2), x2: q.X(q.xmax).toFixed(2), y1: q.Y(LA_SCHWELLE).toFixed(2), y2: q.Y(LA_SCHWELLE).toFixed(2), class: "nv-schwelle", "data-rolle": "schwelle", "data-wert": String(LA_SCHWELLE) }));
  q.svg.appendChild(svgText(q.X(q.xmax) - 2, q.Y(LA_SCHWELLE) - 5, num(LA_SCHWELLE, 2), { class: "nv-text", "text-anchor": "end" }));
  const jetzt = reihe.find((e) => e.m === n);
  punkt(q, jetzt.s, jetzt.d, "nv-punkt", { "data-rolle": "jetzt" });
  zeige("la-abw", q.svg);

  const breite = 1 / s, noetig = 3 * Math.max(p, 1 - p);
  const ja = '<span class="wa">✓</span>', nein = '<span class="wb">✗</span>';
  setzeHtml("la-bilanz",
    `${text}<br>` +
    `Säule k = 0 bei z = ${bruch("0 − " + num(mu), num(s))} ${zeichen(z0)} <strong data-rolle="z0">${num(z0)}</strong>, &nbsp; Säule k = ${n} bei z = ${bruch(n + " − " + num(mu), num(s))} ${zeichen(zn)} <strong data-rolle="zn">${num(zn)}</strong><br>` +
    `Platz links: μ − 3σ ${zeichen(links)} <strong data-rolle="links">${num(links)}</strong> ${okL ? "≥ 0 " + ja : "&lt; 0 " + nein} &nbsp; Platz rechts: μ + 3σ ${zeichen(rechts)} <strong data-rolle="rechts">${num(rechts)}</strong> ${okR ? `≤ ${n} ` + ja : `&gt; ${n} ` + nein}<br>` +
    `Für den Platz nötig: σ ≥ 3 · ${num(Math.max(p, 1 - p), 2)} = <strong data-rolle="noetig">${num(noetig)}</strong> &nbsp; Säulenbreite ${bruch(1, "σ")} ${zeichen(breite)} <strong data-rolle="breite">${num(breite)}</strong><br>` +
    `Bei p = ${num(p, 2)}: Platz auf beiden Seiten ab n = <strong data-rolle="n-platz">${nPlatz}</strong>, σ &gt; 3 ab n = <strong data-rolle="n-sigma">${nSigma}</strong><br>` +
    `Größte Abweichung einer Säule von der Glocke: <strong data-rolle="abw">${num(jetzt.d)}</strong> (bei k = <span data-rolle="kabw">${jetzt.kd}</span>) — ${laplace(s)}`);
  let t;
  if (!okL || !okR) {
    const seite = !okL ? "links" : "rechts", zz = !okL ? z0 : zn, kk = !okL ? 0 : n;
    t = `Zu wenig Platz ${seite}: Die Säule k = ${kk} steht schon bei z ≈ ${num(zz, 2)}, die Glocke reicht aber bis ${!okL ? "−3" : "3"}. Dort fehlen Säulen — das Histogramm ist abgeschnitten und schief. Für den Platz bräuchte es σ ≥ ${num(noetig, 2)}, also n ≥ ${nPlatz}. Erhöhe n und sieh zu, wie die Marke nach ${!okL ? "links" : "rechts"} wandert.`;
  } else if (s <= 3) {
    t = `Platz ist genug, denn σ ${zeichen(s, 2)} ${num(s, 2)} ≥ ${num(noetig, 2)}. Die Säulen sind aber noch ${num(breite, 2)} breit, die größte Abweichung ist ${num(jetzt.d, 3)}` +
      (jetzt.d < LA_SCHWELLE ? ` — trotzdem schon klein: Bei p nahe 0,5 passt die Glocke früh.` : ` — noch deutlich.`) +
      ` Die Laplace-Bedingung σ > 3 ist nicht erfüllt — erst ab n = ${nSigma}; sie ist eine Faustregel, die für jedes p genügt.`;
  } else {
    t = `σ ≈ ${num(s, 2)} > 3: Beide Enden liegen außerhalb von −3 … 3, und die Säulen sind schmaler als 1 : 3. Die größte Abweichung ist nur noch ${num(jetzt.d, 3)}.`;
  }
  setzeAnzeige("la-text", t);
}

// ================= 5a. Lokale Näherungsformel (eine Säule) =================

function renderLokal() {
  const n = reglerZahl("lo-n"), p = reglerP("lo-p");
  document.getElementById("lo-k").max = String(n);
  const k = begrenzt("lo-k", reglerZahl("lo-k"), 0, n);
  setzeAnzeige("lo-n-anzeige", num(n));
  setzeAnzeige("lo-p-anzeige", num(p, 2));
  setzeAnzeige("lo-k-anzeige", num(k));
  const { mu, s, text } = kenn(n, p);
  const z = (k - mu) / s, nae = phi(z) / s, genau = B(n, p, k);
  // Der Ausschnitt: μ ± 4,5σ, so erweitert, dass die gewählte Säule immer zu sehen ist.
  const xmin = Math.max(-0.5, Math.min(mu - 4.5 * s, k - 1.5)), xmax = Math.min(n + 0.5, Math.max(mu + 4.5 * s, k + 1.5));
  let bmax = 0;
  for (let i = 0; i <= n; i++) bmax = Math.max(bmax, B(n, p, i));
  const r = rahmen({ xmin, xmax, ...yOben(Math.max(bmax, phi(0) / s)), xName: "k", yName: "P(X = k)" });
  for (let i = Math.ceil(xmin); i <= Math.floor(xmax); i++) saeule(r, i - 0.5, i + 0.5, B(n, p, i), { class: "bk-saeule" + (i === k ? " aktiv" : ""), "data-k": String(i) });
  kurve(r, (x) => phi((x - mu) / s) / s, xmin, xmax, { "data-rolle": "kurve" });
  muLinie(r, mu);
  punkt(r, k, nae, "nv-punkt", { "data-rolle": "naeherung" });
  zeige("lo-mount", r.svg);
  const rel = genau > 0 ? Math.abs(nae - genau) / genau : NaN;
  setzeHtml("lo-bilanz",
    `${text} — ${laplace(s)}<br>` +
    `z = ${bruch(`${k} − ${num(mu)}`, num(s))} ${zeichen(z)} <strong data-rolle="z">${num(z)}</strong>, &nbsp; φ(${num(z)}) ≈ <strong data-rolle="phi">${num(phi(z))}</strong><br>` +
    `<span class="wa">Näherung: B(${n}; ${num(p, 2)}; ${k}) ≈ ${bruch(1, "σ")} · φ(z) ≈ <strong data-rolle="naeherung">${num(nae)}</strong></span> (grüner Punkt) — ` +
    `genau: <strong data-rolle="genau">${num(genau)}</strong>; Abweichung <strong data-rolle="abw">${num(Math.abs(nae - genau))}</strong>` +
    (Number.isFinite(rel) && genau >= 1e-4 ? `, das sind ${num(rel * 100, 1)} % des genauen Werts.` : "."));
  setzeAnzeige("lo-text", s > 3
    ? (Math.abs(z) > 3 ? `Weit draußen (|z| > 3) sind beide Werte winzig; die Näherung ist dort nur noch grob.` : `Die zurückgerechnete Kurve geht fast genau durch die Säulenmitten. Teilt man φ(z) durch σ, hat man die Wahrscheinlichkeit.`)
    : `Bei σ ≤ 3 trifft die Kurve die Säulen noch schlecht — vor allem bei p nahe 0 oder 1. Vergrößere n.`);
}

// ================= 5b. Globale Näherungsformel (viele Säulen) =================

function renderGlobal() {
  const n = reglerZahl("gb-n"), p = reglerP("gb-p"), art = document.getElementById("gb-art").value;
  const korr = document.getElementById("gb-korrektur").checked;
  document.getElementById("gb-a").max = String(n);
  document.getElementById("gb-b").max = String(n);
  const a = begrenzt("gb-a", reglerZahl("gb-a"), 0, n);
  // Bei „von a bis b“ darf b nicht unter a liegen, sonst wäre das Ereignis leer.
  const b = art === "zw" ? begrenzt("gb-b", reglerZahl("gb-b"), a, n) : begrenzt("gb-b", reglerZahl("gb-b"), 0, n);
  setzeAnzeige("gb-n-anzeige", num(n));
  setzeAnzeige("gb-p-anzeige", num(p, 2));
  setzeAnzeige("gb-a-anzeige", num(a));
  setzeAnzeige("gb-b-anzeige", num(b));
  document.getElementById("gb-a").disabled = art === "le";
  document.getElementById("gb-b").disabled = art === "ge";
  const { mu, s, text } = kenn(n, p);
  const lo = art === "le" ? 0 : a, hi = art === "ge" ? n : b;
  let genau = 0;
  for (let i = lo; i <= hi; i++) genau += B(n, p, i);
  const k5 = (mit) => (mit ? 0.5 : 0);
  const za = (mit) => (art === "le" ? -Infinity : (a - k5(mit) - mu) / s);
  const zb = (mit) => (art === "ge" ? Infinity : (b + k5(mit) - mu) / s);
  const nae = (mit) => Phi(zb(mit)) - Phi(za(mit));

  const r = rahmen({ xmin: -4.5, xmax: 4.5, ymax: 0.5, ySchritt: 0.1, xSchritt: 1, nullachse: true, breite: 460, hoehe: 270, xName: "z", yName: "σ · P(X = k), φ(z)" });
  for (let i = 0; i <= n; i++) {
    const z = (i - mu) / s;
    saeule(r, z - 1 / (2 * s), z + 1 / (2 * s), s * B(n, p, i), { class: "bk-saeule" + (i >= lo && i <= hi ? " aktiv" : ""), "data-k": String(i) });
  }
  const fa = Math.max(za(korr), r.xmin), fb = Math.min(zb(korr), r.xmax);
  flaecheUnter(r, phi, fa, fb, { class: "nv-flaeche" + (korr ? "" : " ohne"), "data-rolle": "flaeche" });
  kurve(r, phi, -4.5, 4.5, { "data-rolle": "phi" });
  if (Number.isFinite(za(korr))) senkrechte(r, za(korr), "nv-grenze" + (korr ? "" : " ohne"), { "data-rolle": "grenze-a" });
  if (Number.isFinite(zb(korr))) senkrechte(r, zb(korr), "nv-grenze" + (korr ? "" : " ohne"), { "data-rolle": "grenze-b" });
  zeige("gb-mount", r.svg);

  // Rechts: Φ selbst — die Fläche links von z als Höhe abgelesen.
  const q = rahmen({ xmin: -4, xmax: 4, ymax: 1, ySchritt: 0.2, xSchritt: 1, nullachse: true, breite: 300, hoehe: 270, xName: "z", yName: "Φ(z)" });
  kurve(q, Phi, -4, 4, { "data-rolle": "Phi" });
  if (Number.isFinite(zb(korr))) punkt(q, zb(korr), Phi(zb(korr)), "nv-punkt", { "data-rolle": "Phi-b" });
  if (Number.isFinite(za(korr))) punkt(q, za(korr), Phi(za(korr)), "nv-punkt", { "data-rolle": "Phi-a" });
  zeige("gb-phi", q.svg);

  // Mit vier Stellen, wie gerechnet wird: Ein auf zwei Stellen gerundetes z gäbe ein anderes Φ.
  const zTxt = (z) => num(z);
  const ereignis = art === "le" ? `P(X ≤ ${b})` : art === "ge" ? `P(X ≥ ${a})` : `P(${a} ≤ X ≤ ${b})`;
  const grenzeB = `z<sub>b</sub> = ${bruch(`${b}${korr ? " + 0,5" : ""} − ${num(mu)}`, num(s))} ${zeichen(zb(korr))} <strong data-rolle="zb">${num(zb(korr))}</strong>`;
  const grenzeA = `z<sub>a</sub> = ${bruch(`${a}${korr ? " − 0,5" : ""} − ${num(mu)}`, num(s))} ${zeichen(za(korr))} <strong data-rolle="za">${num(za(korr))}</strong>`;
  const formel = art === "le" ? `Φ(${zTxt(zb(korr))})` : art === "ge" ? `1 − Φ(${zTxt(za(korr))})` : `Φ(${zTxt(zb(korr))}) − Φ(${zTxt(za(korr))})`;
  setzeHtml("gb-bilanz",
    `${text} — ${laplace(s)}<br>` +
    (art !== "ge" ? grenzeB : "") + (art === "zw" ? " &nbsp; " : "") + (art !== "le" ? grenzeA : "") + "<br>" +
    `<span class="wa">Näherung: ${ereignis} ≈ ${formel} ≈ <strong data-rolle="naeherung">${num(nae(korr))}</strong></span> (grüne Fläche) — genau (Summe der grünen Säulen): <strong data-rolle="genau">${num(genau)}</strong>; Abweichung ${num(Math.abs(nae(korr) - genau))}<br>` +
    `<span class="wb">${korr ? "Ohne" : "Mit"} Stetigkeitskorrektur käme <strong data-rolle="andere">${num(nae(!korr))}</strong> heraus — Abweichung ${num(Math.abs(nae(!korr) - genau))}.</span>`);
  setzeAnzeige("gb-text", korr
    ? `Die Fläche endet genau an den äußeren Rändern der grünen Säulen. Rechts ist Φ(z) als Höhe abzulesen: die Fläche links von z.`
    : `Ohne Korrektur endet die Fläche in der Mitte der Randsäulen — je eine halbe Säule fehlt oder ist zu viel. Schalte die Korrektur wieder ein und vergleiche.`);
}

// ================= 6. Anwendung Schritt für Schritt =================
// Eine Aufgabe von vorn bis hinten, mit den Bildern der Abschnitte 2, 3 und 5: Die Säulen des Ereignisses werden
// standardisiert (die Schritte aus 2), legen sich an die Glocke (3), und ihre Fläche wird auf zwei Wegen bestimmt —
// Säule für Säule addiert (genau, mit der Formel von Bernoulli) und als Fläche unter der Glocke mit Φ (die
// globale Näherungsformel aus 5). σ ist 5 oder 10: Dann haben die Grenzen (Rand − μ) : σ höchstens zwei
// Nachkommastellen, und die Φ-Tabelle liefert denselben Wert wie der Rechner.

const ANWENDUNGEN = {
  shop: {
    n: 625, p: 0.2, pText: "0,2", art: "zw", a: 120, b: 140,
    text: "Ein Online-Shop weiß aus Erfahrung: 20 % der Besucher kaufen etwas. An einem Tag kommen 625 Besucher. Wie wahrscheinlich kaufen zwischen 120 und 140 von ihnen etwas?",
    X: "die Zahl der Käufer unter den 625 Besuchern",
    antwort: (w) => `Mit einer Wahrscheinlichkeit von etwa ${w} kaufen zwischen 120 und 140 Besucher etwas.`,
  },
  wuerfel: {
    n: 180, p: 1 / 6, pText: "1/6", art: "le", b: 35,
    text: "Ein Würfel wird 180-mal geworfen. Wie wahrscheinlich fallen höchstens 35 Sechsen?",
    X: "die Zahl der Sechsen bei 180 Würfen",
    antwort: (w) => `Mit einer Wahrscheinlichkeit von etwa ${w} fallen höchstens 35 Sechsen.`,
  },
  umfrage: {
    n: 400, p: 0.5, pText: "0,5", art: "ge", a: 215,
    text: "Eine Partei wird von der Hälfte aller Wahlberechtigten gewählt. 400 zufällig ausgewählte Wahlberechtigte werden befragt. Wie wahrscheinlich nennen mindestens 215 von ihnen diese Partei?",
    X: "die Zahl der Befragten, die die Partei nennen",
    antwort: (w) => `Mit einer Wahrscheinlichkeit von nur etwa ${w} nennen mindestens 215 der Befragten die Partei.`,
  },
};
const AN_SCHRITTE = ["aufgabe", "kenn", "s1", "s2", "lupe", "s3", "weg1", "weg2", "vergleich"];
// Φ wie in der Tabelle: auf vier Stellen gerundet.
const tab = (z) => Math.round(Phi(z) * 1e4) / 1e4;
const tabelle = (z) => (z < 0 ? Math.round((1 - tab(-z)) * 1e4) / 1e4 : tab(z));

function renderAnwendung() {
  const A = ANWENDUNGEN[document.getElementById("an-aufgabe").value];
  const { n, p, art } = A;
  setzeAnzeige("an-aufgabentext", A.text);
  const T = reglerZahl("an-t") / 100;
  const i = T >= 9 ? 8 : Math.floor(T), t = T >= 9 ? 1 : T - i;
  const schritt = AN_SCHRITTE[i];
  setzeAnzeige("an-t-anzeige", `Schritt ${i + 1} von 9` + (["s1", "s2", "lupe", "s3", "weg1", "weg2"].includes(schritt) ? ` — ${Math.round(t * 100)} %` : ""));
  document.querySelectorAll("#an-schritte li").forEach((li, j) => { li.className = j === i && T < 9 ? "aktiv" : j < i || T >= 9 ? "fertig" : ""; });

  const mu = n * p, s = Math.sqrt(n * p * (1 - p));
  const lo = art === "le" ? 0 : A.a, hi = art === "ge" ? n : A.b;
  const imEreignis = (k) => k >= lo && k <= hi;
  // Standardisieren wie in Abschnitt 2: verschieben um μ, stauchen mit 1/σ, Lupe, strecken mit σ.
  const shift = i > 2 ? mu : i === 2 ? t * mu : 0;
  const fx = i > 3 ? 1 / s : i === 3 ? 1 + t * (1 / s - 1) : 1;
  const fy = i > 5 ? s : i === 5 ? 1 + t * (s - 1) : 1;
  const F1 = { xmin: -4.5 * s, xmax: mu + 4.5 * s, ymax: yOben(phi(0) / s).ymax };
  const F3 = { xmin: -4.5, xmax: 4.5, ymax: 0.5 };
  const u = i === 4 ? t : i > 4 ? 1 : 0;
  const F = lupenRahmen(F1, F3, u);
  const r = rahmen({ ...F, ...(u === 1 ? { ySchritt: 0.1, xSchritt: 1 } : {}), nullachse: true, xName: i >= 4 ? "z" : i >= 2 ? "x" : "k",
    yName: i >= 5 ? "σ · P(X = k), φ(z)" : "P(X = k)" });

  // Grau gestrichelt: die Lage am Anfang des laufenden Schritts.
  const geist = schritt === "s1" ? (k) => [k - 0.5, k + 0.5, B(n, p, k)]
    : schritt === "s2" ? (k) => [k - mu - 0.5, k - mu + 0.5, B(n, p, k)]
      : schritt === "s3" ? (k) => [(k - mu - 0.5) / s, (k - mu + 0.5) / s, B(n, p, k)] : null;
  const kVon = Math.max(0, Math.floor(mu - 6 * s)), kBis = Math.min(n, Math.ceil(mu + 6 * s));
  if (geist && t > 0) for (let k = kVon; k <= kBis; k++) { const [x0, x1, h] = geist(k); saeule(r, x0, x1, h, { class: "nv-geist", "data-geist": String(k) }); }

  // Weg 1: die Säulen des Ereignisses, von links nach rechts addiert.
  const ereignis = [];
  for (let k = lo; k <= hi; k++) ereignis.push(k);
  const anzahl = i === 6 ? Math.round(t * ereignis.length) : i > 6 ? ereignis.length : 0;
  let teilsumme = 0;
  for (let j = 0; j < anzahl; j++) teilsumme += B(n, p, ereignis[j]);
  let summe = 0;
  for (const k of ereignis) summe += B(n, p, k);

  // Weg 2: die Fläche unter der Glocke zwischen den äußeren Rändern der Randsäulen.
  const za = art === "le" ? -Infinity : (A.a - 0.5 - mu) / s, zb = art === "ge" ? Infinity : (A.b + 0.5 - mu) / s;
  const von = Math.max(za, F3.xmin), bis = Math.min(zb, F3.xmax);
  const zt = i === 7 ? von + t * (bis - von) : bis;

  const mitte = (k) => (k - shift) * fx;
  let ereignisFlaeche = 0;
  for (let k = kVon; k <= kBis; k++) {
    const h = B(n, p, k) * fy;
    if (imEreignis(k)) ereignisFlaeche += fx * h;
    // Weg 1 färbt die addierten Säulen kräftig; ab Weg 2 werden die Säulen blass, damit die blaue Fläche unter
    // der Glocke darüber zu sehen ist — und an den Säulenköpfen, wo sie nicht ganz bündig liegt.
    const dabei = i === 6 && imEreignis(k) && ereignis.indexOf(k) < anzahl;
    saeule(r, mitte(k) - fx / 2, mitte(k) + fx / 2, h, { class: "bk-saeule" + (imEreignis(k) ? " aktiv" : "") + (dabei ? " summiert" : "") + (i >= 7 ? " blass" : ""), "data-k": String(k) });
  }
  if (i >= 7) flaecheUnter(r, phi, von, zt, { class: "nv-flaeche glocke", "data-rolle": "flaeche" });
  if (i >= 5) kurve(r, phi, F3.xmin, F3.xmax, { "data-rolle": "phi" });
  if (i < 4) muLinie(r, mitte(mu));
  if (i >= 6) {
    if (Number.isFinite(za)) senkrechte(r, za, "nv-grenze", { "data-rolle": "grenze-a" });
    if (Number.isFinite(zb)) senkrechte(r, zb, "nv-grenze", { "data-rolle": "grenze-b" });
  }
  zeige("an-mount", r.svg);

  // ---- Bilanz: was in diesem Schritt gerechnet wird ----
  const ereignisText = art === "le" ? `P(X ≤ ${A.b})` : art === "ge" ? `P(X ≥ ${A.a})` : `P(${A.a} ≤ X ≤ ${A.b})`;
  const saeulenText = art === "le" ? `k = 0 bis ${A.b}` : art === "ge" ? `k = ${A.a} bis ${n}` : `k = ${A.a} bis ${A.b}`;
  const pTxt = A.pText.includes("/") ? bruch(...A.pText.split("/")) : A.pText;
  const qTxt = A.pText.includes("/") ? bruch(Number(A.pText.split("/")[1]) - Number(A.pText.split("/")[0]), A.pText.split("/")[1]) : num(1 - p, 2);
  const zeilen = [`X ist ${A.X}. Sie ist binomialverteilt mit n = ${n} und p = ${pTxt}. Gesucht: <strong>${ereignisText}</strong> — die Summe der grünen Säulen ${saeulenText}.`];
  if (i >= 1) zeilen.push(`μ = n · p = ${n} · ${pTxt} = <strong data-rolle="mu">${num(mu)}</strong>, &nbsp; σ = √(${n} · ${pTxt} · ${qTxt}) = √${num(s * s)} = <strong data-rolle="sigma">${num(s)}</strong> — ${laplace(s)}`);
  const randA = art === "le" ? null : (A.a - 0.5 - shift) * fx, randB = art === "ge" ? null : (A.b + 0.5 - shift) * fx;
  if (i >= 2 && i <= 5) {
    zeilen.push(`Die grünen Säulen reichen jetzt ` + (randA !== null ? `von <strong data-rolle="rand-a">${num(randA)}</strong> ` : "") + (randB !== null ? `bis <strong data-rolle="rand-b">${num(randB)}</strong>` : "nach rechts bis zum Ende") +
      ` (am Anfang ${randA !== null ? `von ${A.a} − 0,5 = ${num(A.a - 0.5)} ` : ""}${randB !== null ? `bis ${A.b} + 0,5 = ${num(A.b + 0.5)}` : ""}). Jede ist <strong data-rolle="breite">${num(fx)}</strong> breit.`);
    zeilen.push(`Fläche der grünen Säulen zusammen: <strong data-rolle="ereignis-flaeche">${num(ereignisFlaeche)}</strong>` +
      (Math.abs(fx * fy - 1) < 1e-9 ? " — so groß wie am Anfang." : ` — ${num(fx * fy)}-mal so groß wie am Anfang.`));
  }
  if (i >= 6) {
    const glied = (k) => `B(${n}; ${pTxt}; ${k})`;
    const addiert = ereignis.slice(0, anzahl);
    const glieder = addiert.length <= 3 ? addiert.map(glied).join(" + ") : `${glied(addiert[0])} + ${glied(addiert[1])} + … + ${glied(addiert[addiert.length - 1])}`;
    zeilen.push(`<span class="wa">Weg 1 — Säulen addieren:</span> ` + (anzahl === 0 ? "noch keine Säule addiert"
      : anzahl < ereignis.length ? `${glieder} ≈ <strong data-rolle="teilsumme">${num(teilsumme)}</strong> (${anzahl} von ${ereignis.length} Säulen)`
        : `${glieder} ≈ <strong data-rolle="summe">${num(summe)}</strong> — alle ${ereignis.length} Säulen, also der genaue Wert`));
  }
  if (i >= 7) {
    const zaT = Number.isFinite(za) ? `z<sub>a</sub> = ${bruch(`${A.a} − 0,5 − ${num(mu)}`, num(s))} = <strong data-rolle="za">${num(za)}</strong>` : "";
    const zbT = Number.isFinite(zb) ? `z<sub>b</sub> = ${bruch(`${A.b} + 0,5 − ${num(mu)}`, num(s))} = <strong data-rolle="zb">${num(zb)}</strong>` : "";
    // Mit den Tabellenwerten gerechnet — so, wie man es auf dem Papier tut. Die Tabelle enthält nur z ≥ 0;
    // für negative z gilt Φ(−z) = 1 − Φ(z) (Abschnitt 5), und dieser Zwischenschritt steht in der Bilanz.
    const phiA = Number.isFinite(za) ? tabelle(za) : 0, phiB = Number.isFinite(zb) ? tabelle(zb) : 1;
    const nae = Math.round((phiB - phiA) * 1e4) / 1e4;
    const negativ = [za, zb].filter((z) => Number.isFinite(z) && z < 0);
    const formel = art === "le" ? `Φ(${num(zb)}) ≈ <strong data-rolle="phi-b">${num(phiB)}</strong>`
      : art === "ge" ? `1 − Φ(${num(za)}) ≈ 1 − <strong data-rolle="phi-a">${num(phiA)}</strong> = <strong data-rolle="naeherung">${num(nae)}</strong>`
        : `Φ(${num(zb)}) − Φ(${num(za)}) ≈ <strong data-rolle="phi-b">${num(phiB)}</strong> − <strong data-rolle="phi-a">${num(phiA)}</strong> = <strong data-rolle="naeherung">${num(nae)}</strong>`;
    zeilen.push(`<span class="wc">Weg 2 — Fläche unter der Glocke: ${[zaT, zbT].filter(Boolean).join(" &nbsp; ")}</span>`);
    const teil = Phi(zt) - (Number.isFinite(za) ? Phi(za) : 0);
    if (i === 7 && t < 1) zeilen.push(`Die blaue Fläche reicht bis z = ${num(zt, 2)} und misst bisher <strong data-rolle="teilflaeche">${num(teil)}</strong>.`);
    else {
      for (const z of negativ) zeilen.push(`Φ(${num(z)}) = 1 − Φ(${num(-z)}) ≈ 1 − <strong data-rolle="phi-tab">${num(tab(-z))}</strong> = ${num(1 - tab(-z))} (Symmetrie)`);
      zeilen.push(`${ereignisText} ≈ ${formel}${art === "le" ? ` = <strong data-rolle="naeherung">${num(nae)}</strong>` : ""}`);
    }
    // Gerundet auf vier Stellen hieße ein Unterschied unter 0,00005 „0“ — das wäre falsch, er ist nur klein.
    const d = Math.abs(summe - nae);
    if (i === 8) zeilen.push(`<span class="wr">Vergleich: genau ${num(summe)}, genähert ${num(nae)} — Unterschied <strong data-rolle="abw">${d < 0.00005 ? "unter 0,0001" : num(d)}</strong>.</span>`);
  }
  setzeHtml("an-bilanz", zeilen.join("<br>"));

  const w = (x) => `${num(x * 100, 1)}\u00a0%`;
  const texte = {
    aufgabe: `Jede Säule ist eine Wahrscheinlichkeit B(${n}; ${A.pText.replace("/", " : ")}; k) — grün sind die Säulen des gesuchten Ereignisses. Gesucht ist ihre Fläche zusammen.`,
    kenn: `Vor jeder Näherung: μ, σ und die Laplace-Bedingung. σ = ${num(s)} > 3, die Glocke passt (Abschnitt 4).`,
    s1: `Standardisieren, Schritt 1 (Abschnitt 2): Das Histogramm rückt um μ = ${num(mu)} nach links. Breite, Höhe und Fläche jeder Säule bleiben.`,
    s2: `Schritt 2: Alle Abstände werden durch σ = ${num(s)} geteilt. Die Säulen werden ${num(s)}-mal schmaler — ihre Fläche schrumpft vorübergehend.`,
    lupe: "Lupe: Nur die Ansicht wird vergrößert, bis der Ausschnitt von −4,5 bis 4,5 reicht. An den Säulen ändert sich nichts.",
    s3: `Schritt 3: Alle Höhen werden mit σ = ${num(s)} malgenommen. Jede Säule hat wieder ihre Wahrscheinlichkeit als Fläche — und alle zusammen liegen an der Glocke (Abschnitt 3).`,
    weg1: "Weg 1: Die Flächen der grünen Säulen werden eine nach der anderen addiert — das ist genau, aber bei vielen Säulen viel Rechenarbeit (oder ein Blick in die Tabelle der kumulierten Binomialverteilung).",
    weg2: "Weg 2: Statt der Säulen nimmt man die blaue Fläche unter der Glocke — von Rand zu Rand der grünen Säulen, mit der Stetigkeitskorrektur ± 0,5. Ihr Inhalt steht in der Φ-Tabelle (Abschnitt 5).",
    vergleich: "",
  };
  if (schritt === "vergleich") {
    const nae = Math.round(((Number.isFinite(zb) ? tabelle(zb) : 1) - (Number.isFinite(za) ? tabelle(za) : 0)) * 1e4) / 1e4;
    texte.vergleich = `Beide Wege messen fast dieselbe Fläche: die grünen Säulen genau ${num(summe)}, die blaue Fläche unter der Glocke ${num(nae)}. ` +
      (Math.abs(summe - nae) < 0.00005 ? "Auf vier Stellen stimmen sie sogar überein. " : "Der kleine Unterschied entsteht, weil die Glocke nicht ganz bündig auf den Säulen liegt. ") + A.antwort(w(nae));
  }
  setzeAnzeige("an-text", texte[schritt]);
}

// ================= 7. Die Normalverteilung =================

const NV_RAHMEN = { xmin: 100, xmax: 240, ymax: 0.1, ySchritt: 0.02, xSchritt: 10 };
function dichte(mu, s) {
  return (x) => phi((x - mu) / s) / s;
}
function renderNormal() {
  const mu = reglerZahl("nv-mu"), s = reglerZahl("nv-sigma"), art = document.getElementById("nv-art").value;
  const regeln = document.getElementById("nv-regeln").checked;
  const a = reglerZahl("nv-a");
  const b = art === "zw" ? begrenzt("nv-b", reglerZahl("nv-b"), a, NV_RAHMEN.xmax) : reglerZahl("nv-b");
  setzeAnzeige("nv-mu-anzeige", `${num(mu)} cm`);
  setzeAnzeige("nv-sigma-anzeige", `${num(s, 1)} cm`);
  setzeAnzeige("nv-a-anzeige", `${num(a)} cm`);
  setzeAnzeige("nv-b-anzeige", `${num(b)} cm`);
  document.getElementById("nv-a").disabled = art === "le";
  document.getElementById("nv-b").disabled = art === "ge";
  const f = dichte(mu, s);
  const r = rahmen({ ...NV_RAHMEN, xName: "x in cm", yName: "Dichte f(x)" });
  if (regeln) [3, 2, 1].forEach((m) => sigmaBand(r, mu - m * s, mu + m * s, { class: "nv-band", "fill-opacity": String(0.05 + 0.03 * (3 - m)), "data-rolle": `band${m}` }));
  const za = art === "le" ? -Infinity : (a - mu) / s, zb = art === "ge" ? Infinity : (b - mu) / s;
  flaecheUnter(r, f, art === "le" ? r.xmin : a, art === "ge" ? r.xmax : b, { "data-rolle": "flaeche" });
  kurve(r, f, r.xmin, r.xmax, { "data-rolle": "dichte" });
  muLinie(r, mu);
  for (const x of [mu - s, mu + s]) punkt(r, x, f(x), "nv-wende", { "data-rolle": "wende" });
  if (art !== "le") senkrechte(r, a, "nv-grenze", { "data-rolle": "grenze-a" });
  if (art !== "ge") senkrechte(r, b, "nv-grenze", { "data-rolle": "grenze-b" });
  zeige("nv-mount", r.svg);
  const P = Phi(zb) - Phi(za);
  const ereignis = art === "le" ? `P(X ≤ ${b})` : art === "ge" ? `P(X ≥ ${a})` : `P(${a} ≤ X ≤ ${b})`;
  const formel = art === "le" ? `Φ(${num(zb)})` : art === "ge" ? `1 − Φ(${num(za)})` : `Φ(${num(zb)}) − Φ(${num(za)})`;
  setzeHtml("nv-bilanz",
    `μ = ${num(mu)} cm, σ = ${num(s, 1)} cm. Hochpunkt bei μ, Wendestellen (violett) bei ${num(mu - s, 1)} cm und ${num(mu + s, 1)} cm.<br>` +
    (art !== "ge" ? `z<sub>b</sub> = ${bruch(`${b} − ${num(mu)}`, num(s, 1))} ${zeichen(zb)} <strong data-rolle="zb">${num(zb)}</strong> &nbsp; ` : "") +
    (art !== "le" ? `z<sub>a</sub> = ${bruch(`${a} − ${num(mu)}`, num(s, 1))} ${zeichen(za)} <strong data-rolle="za">${num(za)}</strong>` : "") + "<br>" +
    `<span class="wa">${ereignis} = ${formel} ≈ <strong data-rolle="P">${num(P)}</strong></span> — der Inhalt der grünen Fläche.` +
    (regeln ? `<br><span class="wg">σ-Umgebungen: μ ± σ: <strong data-rolle="regel1">${num(Phi(1) - Phi(-1))}</strong>, μ ± 2σ: <strong data-rolle="regel2">${num(Phi(2) - Phi(-2))}</strong>, μ ± 3σ: <strong data-rolle="regel3">${num(Phi(3) - Phi(-3))}</strong></span>` : ""));
  setzeAnzeige("nv-text", `Zieh an μ: Die Glocke wandert, ohne sich zu verformen. Zieh an σ: Sie wird breiter und dafür flacher — die ganze Fläche bleibt 1. Der Hochpunkt liegt bei ${num(f(mu), 4)} = 1 : (σ · √(2π)).`);
}

// ================= 8. Rückwärts =================

const UK_RAHMEN = { xmin: 440, xmax: 560, ymax: 0.2, ySchritt: 0.05, xSchritt: 10 };
function renderUmkehr() {
  const mu = reglerZahl("uk-mu"), s = reglerZahl("uk-sigma"), art = document.getElementById("uk-art").value;
  const gamma = reglerP("uk-gamma");
  setzeAnzeige("uk-mu-anzeige", `${num(mu)} g`);
  setzeAnzeige("uk-sigma-anzeige", `${num(s, 1)} g`);
  setzeAnzeige("uk-gamma-anzeige", num(gamma, 2));
  const f = dichte(mu, s);
  const r = rahmen({ ...UK_RAHMEN, xName: "x in g", yName: "Dichte f(x)" });
  let bilanz;
  if (art === "links") {
    const z = PhiInv(gamma), c = mu + z * s;
    flaecheUnter(r, f, r.xmin, c, { "data-rolle": "flaeche" });
    kurve(r, f, r.xmin, r.xmax, { "data-rolle": "dichte" });
    senkrechte(r, c, "nv-c", { "data-rolle": "c" });
    bilanz = `P(X ≤ c) = Φ(${bruch("c − μ", "σ")}) = ${num(gamma, 2)} ⟹ z mit Φ(z) = ${num(gamma, 2)}: <strong data-rolle="z">${num(z, 3)}</strong><br>` +
      `<span class="wa">c = μ + z · σ ≈ ${num(mu)} ${z < 0 ? "−" : "+"} ${num(Math.abs(z), 3)} · ${num(s, 1)} ≈ <strong data-rolle="c">${num(c, 2)}</strong> g</span><br>` +
      `Probe: Φ(${bruch(`${num(c, 2)} − ${num(mu)}`, num(s, 1))}) ≈ <strong data-rolle="probe">${num(Phi((c - mu) / s), 3)}</strong>`;
  } else if (art === "rechts") {
    const z = PhiInv(1 - gamma), c = mu + z * s;
    flaecheUnter(r, f, c, r.xmax, { "data-rolle": "flaeche" });
    kurve(r, f, r.xmin, r.xmax, { "data-rolle": "dichte" });
    senkrechte(r, c, "nv-c", { "data-rolle": "c" });
    bilanz = `P(X ≥ c) = ${num(gamma, 2)} ⟺ P(X ≤ c) = ${num(1 - gamma, 2)} ⟹ z mit Φ(z) = ${num(1 - gamma, 2)}: <strong data-rolle="z">${num(z, 3)}</strong><br>` +
      `<span class="wa">c = μ + z · σ ≈ ${num(mu)} ${z < 0 ? "−" : "+"} ${num(Math.abs(z), 3)} · ${num(s, 1)} ≈ <strong data-rolle="c">${num(c, 2)}</strong> g</span><br>` +
      `Probe: 1 − Φ(${bruch(`${num(c, 2)} − ${num(mu)}`, num(s, 1))}) ≈ <strong data-rolle="probe">${num(1 - Phi((c - mu) / s), 3)}</strong>`;
  } else {
    const z = PhiInv((1 + gamma) / 2), d = z * s;
    flaecheUnter(r, f, mu - d, mu + d, { "data-rolle": "flaeche" });
    kurve(r, f, r.xmin, r.xmax, { "data-rolle": "dichte" });
    senkrechte(r, mu - d, "nv-c", { "data-rolle": "c-links" });
    senkrechte(r, mu + d, "nv-c", { "data-rolle": "c-rechts" });
    bilanz = `Außerhalb liegen ${num(1 - gamma, 2)}, auf jeder Seite ${num((1 - gamma) / 2, 3)}: Φ(z) = ${num((1 + gamma) / 2, 3)} ⟹ z ≈ <strong data-rolle="z">${num(z, 3)}</strong><br>` +
      `<span class="wa">d = z · σ ≈ ${num(z, 3)} · ${num(s, 1)} ≈ <strong data-rolle="d">${num(d, 2)}</strong> g — Bereich von ${num(mu - d, 2)} g bis ${num(mu + d, 2)} g</span><br>` +
      `Probe: Φ(${num(z, 3)}) − Φ(−${num(z, 3)}) ≈ <strong data-rolle="probe">${num(Phi(z) - Phi(-z), 3)}</strong>`;
  }
  muLinie(r, mu);
  zeige("uk-mount", r.svg);
  setzeHtml("uk-bilanz", `μ = ${num(mu)} g, σ = ${num(s, 1)} g.<br>${bilanz}`);
  setzeAnzeige("uk-text", art === "symm"
    ? "Die grüne Fläche hat den Inhalt γ und liegt symmetrisch um μ. Je größer γ, desto weiter rücken die roten Grenzen nach außen."
    : gamma < 0.5 && art === "links" ? "γ < 0,5: Die Grenze liegt links von μ, z ist negativ." : "Die grüne Fläche hat den Inhalt γ. Zieh an γ und beobachte, wie die rote Grenze wandert.");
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

// ================= 9. Stetige Zufallsgrößen (nur Leistungskurs) =================
//
// Drei Dichten auf [0; 10] mit Stammfunktionen, die die Seite exakt kennt: gleichverteilt, linear steigend,
// Parabel. Oben die Fläche unter f von 0 bis x, unten F(x) als Punkt auf der Verteilungsfunktion — dieselbe
// Zahl, einmal als Fläche, einmal als Höhe. Die Tangente unten hat die Steigung f(x) (F′ = f). Gerechnet wird
// mit den geschlossenen Formeln, nicht mit der gezeichneten Fläche.
const SZ_DICHTEN = {
  gleich: { f: () => 0.1, F: (x) => x / 10, mu: 5, muText: "5",
    fHtml: () => bruch(1, 10), FHtml: (x) => bruch(x, 10), muHtml: bruch("10²", 20) },
  dreieck: { f: (x) => x / 50, F: (x) => (x * x) / 100, mu: 20 / 3, muText: "20 : 3",
    fHtml: (x) => bruch(x, 50), FHtml: (x) => bruch(`${x}²`, 100), muHtml: `${bruch("10³", 150)} = ${bruch(20, 3)}` },
  parabel: { f: (x) => (3 * x * (10 - x)) / 500, F: (x) => (15 * x * x - x * x * x) / 500, mu: 5, muText: "5",
    fHtml: (x) => bruch(`3 · ${x} · (10 − ${x})`, 500), FHtml: (x) => bruch(`15 · ${x}² − ${x}³`, 500), muHtml: bruch("10⁴ − 0,75 · 10⁴", 500) },
};
const SZ_NAME = { gleich: "f(x) = 1 : 10", dreieck: "f(x) = x : 50", parabel: "f(x) = 3x(10 − x) : 500" };

function renderStetig() {
  const art = document.getElementById("sz-art").value;
  const x = reglerP("sz-x", 1);
  const d = SZ_DICHTEN[art];
  setzeAnzeige("sz-x-anzeige", num(x, 1));
  const xt = num(x, 1);
  // Oben: Dichte mit Fläche von 0 bis x.
  const rf = rahmen({ xmin: 0, xmax: 10, ymax: 0.25, ySchritt: 0.05, xSchritt: 1, hoehe: 220, xName: "x", yName: "Dichte f(x)" });
  flaecheUnter(rf, d.f, 0, x, { "data-rolle": "flaeche" });
  kurve(rf, d.f, 0, 10, { "data-rolle": "dichte" });
  senkrechte(rf, x, "nv-grenze", { "data-rolle": "grenze" });
  punkt(rf, x, d.f(x), "nv-punkt", { "data-rolle": "fx" });
  muLinie(rf, d.mu);
  zeige("sz-mount-f", rf.svg);
  // Unten: Verteilungsfunktion, bis x durchgezogen, danach gestrichelt; Tangente mit Steigung f(x).
  const rF = rahmen({ xmin: 0, xmax: 10, ymax: 1, ySchritt: 0.25, xSchritt: 1, hoehe: 220, xName: "x", yName: "F(x) = P(X ≤ x)" });
  kurve(rF, d.F, 0, 10, { class: "bk-kurve sz-rest", "data-rolle": "F-ganz" });
  if (x > 0) kurve(rF, d.F, 0, x, { "data-rolle": "F" });
  const a = Math.max(0, x - 1.2), b = Math.min(10, x + 1.2);
  rF.svg.appendChild(svgEl("line", { x1: rF.X(a).toFixed(2), y1: rF.Y(d.F(x) + d.f(x) * (a - x)).toFixed(2), x2: rF.X(b).toFixed(2), y2: rF.Y(d.F(x) + d.f(x) * (b - x)).toFixed(2), class: "sz-tangente", "data-rolle": "tangente" }));
  punkt(rF, x, d.F(x), "nv-punkt", { "data-rolle": "Fx" });
  zeige("sz-mount-F", rF.svg);

  const Fx = d.F(x), fx = d.f(x);
  setzeHtml("sz-bilanz",
    `${SZ_NAME[art]} auf [0; 10], sonst 0. Gesamtfläche F(10) = 1.<br>` +
    `<span class="wa">F(${xt}) = P(X ≤ ${xt}) = ∫<sub>0</sub><sup>${xt}</sup> f(t) dt = ${d.FHtml(xt)} ${zeichen(Fx)} <strong data-rolle="F">${num(Fx)}</strong></span> — die grüne Fläche oben, der Punkt unten.<br>` +
    `F′(${xt}) = f(${xt}) = ${d.fHtml(xt)} ${zeichen(fx)} <strong data-rolle="f">${num(fx)}</strong> — die Steigung der Tangente unten.<br>` +
    `<span class="wr">μ = ∫<sub>0</sub><sup>10</sup> x · f(x) dx = ${d.muHtml} ${zeichen(d.mu)} <strong data-rolle="mu">${num(d.mu)}</strong></span> (violett).`);
  const steil = art === "gleich" ? "Die Dichte ist überall gleich hoch, also wächst F gleichmäßig: eine Gerade."
    : art === "dreieck" ? "Die Dichte wird nach rechts höher, also wird F nach rechts immer steiler."
    : "Die Dichte ist in der Mitte am höchsten: Dort ist F am steilsten, F hat bei x = 5 eine Wendestelle.";
  setzeAnzeige("sz-text", `Links von ${xt} liegt die Fläche ${num(Fx)} — mit dieser Wahrscheinlichkeit ist X höchstens ${xt}. ${steil}`);
}

const QUIZZE = {
  "quiz-wachsen": {
    q: "Bei einer Bernoulli-Kette wird n vervierfacht, p bleibt gleich. Was geschieht mit der Breite σ des Histogramms?",
    options: ["Sie vervierfacht sich", "Sie verdoppelt sich", "Sie bleibt gleich", "Sie halbiert sich"],
    correct: 1,
    explain: "σ = √(n · p · (1 − p)) wächst mit der Wurzel aus n: √(4n) = 2 · √n. Der Erwartungswert μ = n · p vervierfacht sich dagegen — das Histogramm wandert also schneller nach rechts, als es breiter wird. Die höchste Säule halbiert sich ungefähr, weil σ · höchste Säule bei etwa 0,4 bleibt.",
  },
  "quiz-standardisieren": {
    q: "n = 100, p = 0,5. Über welchem Wert z steht die Säule k = 60 nach dem Standardisieren?",
    options: ["z = 10", "z = 0,4", "z = 2", "z = 1,2"],
    correct: 2,
    explain: "μ = 50, σ = √(100 · 0,5 · 0,5) = 5. Schritt 1 schiebt 60 nach 60 − 50 = 10, Schritt 2 staucht mit 1/5: z = 10 : 5 = 2. Wer bei 10 stehen bleibt, hat nur verschoben; 0,4 entsteht beim Teilen durch σ² = 25.",
  },
  "quiz-glockenkurve": {
    q: "In einem standardisierten Histogramm mit großem σ steht eine Säule über z = 1. Wie hoch ist sie ungefähr?",
    options: ["≈ 0,3989", "≈ 0,8413", "≈ 0,0540", "≈ 0,2420"],
    correct: 3,
    explain: "Die Säulen reichen bis an die Glockenkurve, also ist die Höhe φ(1) = 1 : √(2π) · e^(−0,5) ≈ 0,2420. 0,3989 ist φ(0), die Höhe in der Mitte; 0,0540 ist φ(2). 0,8413 ist Φ(1) — eine Fläche, keine Höhe.",
  },
  "quiz-laplace": {
    q: "n = 400, p = 0,02, also μ = 8 und σ = 2,8. Was zeigt das standardisierte Histogramm?",
    options: ["Links fehlt Platz: Die Säule k = 0 steht schon bei z ≈ −2,86", "Es passt zur Glocke, denn n = 400 ist groß", "Rechts fehlt Platz: Die Säule k = 400 steht bei z ≈ 2,86", "Es passt zur Glocke, denn μ = 8 ist größer als 3"],
    correct: 0,
    explain: "μ − 3σ = 8 − 8,4 = −0,4 < 0: Zwischen k = 0 und μ ist weniger als 3σ Platz. Standardisiert steht die Säule k = 0 bei z = −8 : 2,8 ≈ −2,86, links davon liegt die Glocke noch über der Achse, aber es gibt keine Säulen mehr. Rechts ist Platz genug: k = 400 steht bei z = 392 : 2,8 = 140. Nicht n oder μ entscheiden, sondern σ — und σ = 2,8 ≤ 3.",
  },
  "quiz-lokal": {
    q: "n = 400, p = 0,5, also μ = 200 und σ = 10. Welcher Wert nähert B(400; 0,5; 210) an?",
    options: ["0,2420", "0,0242", "0,8413", "0,0024"],
    correct: 1,
    explain: "z = (210 − 200) : 10 = 1 und φ(1) ≈ 0,2420. Das ist die Säulenhöhe im standardisierten Histogramm; die Wahrscheinlichkeit ist σ-mal kleiner: 0,2420 : 10 ≈ 0,0242. 0,8413 ist Φ(1), die Fläche links von 1 — sie gehört zu P(X ≤ …), nicht zu P(X = …).",
  },
  "quiz-global": {
    q: "n = 100, p = 0,5 (μ = 50, σ = 5). Welcher Ausdruck nähert P(X ≤ 55) mit Stetigkeitskorrektur an?",
    options: ["Φ(1,1)", "Φ(1)", "Φ(0,9)", "1 − Φ(1,1)"],
    correct: 0,
    explain: "Die Säule über 55 reicht bis 55,5. Also z = (55,5 − 50) : 5 = 1,1 und P(X ≤ 55) ≈ Φ(1,1) ≈ 0,8643 (genau: 0,8644). Φ(1) schneidet die halbe Säule ab, Φ(0,9) korrigiert in die falsche Richtung, und 1 − Φ(1,1) ist die Fläche rechts — P(X ≥ 56).",
  },
  "quiz-anwendung": {
    q: "X ist binomialverteilt mit μ = 125 und σ = 10. Zwischen welchen Grenzen liegt die Fläche unter der Glocke, die P(120 ≤ X ≤ 140) nähert?",
    options: ["z = −0,5 bis z = 1,5", "z = −0,45 bis z = 1,45", "z = −0,55 bis z = 1,55", "z = −0,55 bis z = 1,45"],
    correct: 2,
    explain: "Die Säule über 120 beginnt bei 119,5, die über 140 endet bei 140,5 — beide Randsäulen gehören dazu. Standardisiert: (119,5 − 125) : 10 = −0,55 und (140,5 − 125) : 10 = 1,55. Mit −0,5 und 1,5 fehlen die halben Randsäulen, mit −0,45 und 1,45 sind sie ganz abgeschnitten, und −0,55 bis 1,45 behandelt die beiden Ränder verschieden.",
  },
  "quiz-normalverteilung": {
    q: "Die Körpergröße X ist normalverteilt mit μ = 172 cm und σ = 8 cm. Wie wahrscheinlich ist eine Größe zwischen 164 cm und 180 cm?",
    options: ["≈ 95,4 %", "≈ 34,1 %", "≈ 68,3 %", "≈ 50 %"],
    correct: 2,
    explain: "164 = 172 − 8 und 180 = 172 + 8: Das ist genau die σ-Umgebung μ ± σ, also Φ(1) − Φ(−1) ≈ 0,683. 34,1 % ist nur die Hälfte (von μ bis μ + σ), 95,4 % gehört zu μ ± 2σ.",
  },
  "quiz-stetig": {
    q: "Eine stetige Zufallsgröße X hat die Dichte f mit f(3) = 0,2. Was bedeutet das?",
    options: [
      "P(X = 3) = 0,2",
      "P(X ≤ 3) = 0,2",
      "Für kleine h ist P(3 ≤ X ≤ 3 + h) ≈ 0,2 · h; P(X = 3) selbst ist 0.",
      "Nichts — eine Dichte darf nie kleiner als 1 sein.",
    ],
    correct: 2,
    explain: "Wahrscheinlichkeiten sind Flächen unter f. Über einem schmalen Streifen der Breite h bei 3 ist die Fläche ungefähr Höhe mal Breite, 0,2 · h; für einen einzelnen Punkt ist die Breite 0, also P(X = 3) = 0. P(X ≤ 3) wäre die ganze Fläche links von 3, F(3).",
  },
  "quiz-umkehr": {
    q: "Füllgewicht normalverteilt mit μ = 500 g und σ = 5 g. Welches Gewicht unterschreiten nur 5 % der Packungen?",
    options: ["≈ 508,2 g", "≈ 495,0 g", "≈ 490,2 g", "≈ 491,8 g"],
    correct: 3,
    explain: "Gesucht ist c mit Φ((c − 500) : 5) = 0,05. Φ(z) = 0,05 gilt für z ≈ −1,645, also c ≈ 500 − 1,645 · 5 ≈ 491,8 g. 508,2 g überschreiten 5 %; 490,2 g ist μ − 1,96σ (dort liegen 2,5 % darunter), und 495 g ist nur μ − σ.",
  },
};

// ================= Start =================

const REGLER = [
  [["wa-n", "wa-p"], renderWachsen],
  [["st-n", "st-p", "st-k", "st-t"], renderStandardisieren],
  [["gl-n", "gl-p"], renderGlocke],
  [["la-n", "la-p"], renderLaplace],
  [["lo-n", "lo-p", "lo-k"], renderLokal],
  [["gb-n", "gb-p", "gb-art", "gb-a", "gb-b", "gb-korrektur"], renderGlobal],
  [["an-aufgabe", "an-t"], renderAnwendung],
  [["nv-mu", "nv-sigma", "nv-art", "nv-a", "nv-b", "nv-regeln"], renderNormal],
  [["uk-mu", "uk-sigma", "uk-art", "uk-gamma"], renderUmkehr],
  [["sz-art", "sz-x"], renderStetig],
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
