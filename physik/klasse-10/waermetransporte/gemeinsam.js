// Gemeinsame Bausteine der beiden Seiten „Wärmetransporte und ihre Beeinflussung“ (Physik, Klasse 10): Diagramme mit rücklesbarem
// Maßstab, Pfeile, Balken, Energiebänder, die wissenschaftliche Schreibweise und die Tabellenwerte. Eine Auswahl aus
// klasse-9/kosmos-und-forschung/gemeinsam.js mit dem Präfix wt-. Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten.

import { svgEl, svgText, num } from "./seite.js?v=1";

export const runde = (x, st) => Math.round(x * 10 ** st) / 10 ** st;
export const bruch = (z, n) => `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
// Eine Zahl in wissenschaftlicher Schreibweise mit `stellen` Nachkommastellen: „6,41 · 10<sup>11</sup>“. Die Mantisse wird vor
// dem Exponenten gerundet — sonst stünde 9,999 als „10,00 · 10⁴“ da.
export function zehner(x, stellen = 2) {
  if (x === 0) return "0";
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = Math.round((x / 10 ** e) * 10 ** stellen) / 10 ** stellen;
  if (Math.abs(m) >= 10) { m /= 10; e += 1; }
  return `${num(m, stellen)} · 10<sup>${e < 0 ? "−" + -e : e}</sup>`;
}

// ---------- Diagramme ----------

// Ein Diagramm in einer Zeichenfläche: Weltkoordinaten → Bildpunkte. Gitterlinien mit data-wert, Marken an der
// x-Achse mit data-wert-x, alles in einer Gruppe data-diagramm.
export function diagramm(svg, o) {
  const g = svgEl("g", { "data-diagramm": o.name });
  svg.appendChild(g);
  const { x0, y0, b, h, xmin, xmax, ymin = 0, ymax } = o;
  const X = (x) => x0 + ((x - xmin) / (xmax - xmin)) * b;
  const Y = (y) => y0 + h - ((y - ymin) / (ymax - ymin)) * h;
  for (let i = Math.ceil(ymin / o.ySchritt - 1e-9); i * o.ySchritt <= ymax + 1e-9; i++) {
    const y = runde(i * o.ySchritt, 6);
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "wt-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "wt-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "wt-achse wt-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "wt-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "wt-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "wt-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "wt-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "wt-achsentext", "text-anchor": "start" }));
  return { g, X, Y };
}
export function linienzug(d, pts, attrs) {
  const p = pts.map(([x, y], i) => `${i ? "L" : "M"} ${d.X(x).toFixed(2)} ${d.Y(y).toFixed(2)}`).join(" ");
  d.g.appendChild(svgEl("path", Object.assign({ d: p }, attrs)));
}
export function kurvePunkte(f, a, b, n = 160) {
  return Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });
}
export function punkt(d, x, y, klasse, attrs = {}) {
  d.g.appendChild(svgEl("circle", Object.assign({ cx: d.X(x).toFixed(2), cy: d.Y(y).toFixed(2), r: 5, class: klasse }, attrs)));
}
// Ein Balken von der x-Achse bis zum Wert y, mittig über x, `breite` in Weltkoordinaten.
export function balken(d, x, y, breite, attrs) {
  d.g.appendChild(svgEl("rect", Object.assign({ x: d.X(x - breite / 2).toFixed(2), y: d.Y(Math.max(0, y)).toFixed(2), width: (d.X(x + breite / 2) - d.X(x - breite / 2)).toFixed(3), height: (d.Y(0) - d.Y(Math.max(0, y))).toFixed(3) }, attrs)));
}

// ---------- Pfeile ----------

// Ein Pfeil von (x1 | y1) nach (x2 | y2) in Bildpunkten. Die Linie trägt die Rolle, die Spitze ist ein eigenes Dreieck.
export function pfeil(ziel, x1, y1, x2, y2, farbe, attrs = {}) {
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = L > 1e-9 ? (x2 - x1) / L : 0, uy = L > 1e-9 ? (y2 - y1) / L : 0;
  const s = Math.min(11, L * 0.6);
  // Die Linie endet am Fuß der Spitze, sonst schaute ihr stumpfes Ende vorn aus dem Dreieck heraus.
  const fx = x2 - ux * s * 0.8, fy = y2 - uy * s * 0.8;
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `wt-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `wt-spitze ${farbe}` }));
  }
}

// ---------- Farbe nach Temperatur ----------

// Von Blau (kalt, 0) über Violett nach Rot (heiß, 1) — auf hellem wie auf dunklem Grund zu sehen.
export function waermefarbe(x) {
  const t = Math.min(1, Math.max(0, x)), m = (a, b) => Math.round(a + (b - a) * t);
  return `rgb(${m(47, 224)}, ${m(111, 72)}, ${m(208, 48)})`;
}

// Zufallszahlen mit festem Startwert: Dieselbe Einstellung zeigt immer dasselbe Bild.
export function zufall(startwert) {
  let a = startwert >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- Tabellenwerte ----------

export const KELVIN = 273.15;
export const G = 9.81;                   // m/s²
// Wärmeleitfähigkeit λ in W/(m·K): Bemessungswerte nach DIN EN ISO 10456 und DIN 4108-4, gerundet.
export const LAMBDA = { Kupfer: 380, Stahl: 50, Beton: 2, Glas: 1, Ziegel: 0.8, Holz: 0.13, Mineralwolle: 0.035, "ruhende Luft": 0.025 };
// Spezifische Wärmekapazität c in kJ/(kg·K) bei Zimmertemperatur; Wasser und Eis wie in Klasse 8.
export const WKAP = { Wasser: 4.19, Eis: 2.1, Speiseöl: 2.0, Luft: 1.0, Aluminium: 0.9, Sand: 0.84, Eisen: 0.45, Kupfer: 0.39, Blei: 0.13 };
// Wärmestrahlung eines matten Körpers in W je m² (Strahlungsgesetz): 5,67 · (T : 100 K)⁴.
export const strahlung = (celsius) => 5.67 * Math.pow((celsius + KELVIN) / 100, 4);
// Thermische Maschinen: Temperaturen in °C (heiß, kalt) und erreichter Wirkungsgrad, typische gerundete Werte.
export const MASCHINEN = [
  { name: "Dampfmaschine von James Watt (um 1780)", kurz: "Dampfmaschine von Watt", h: 100, k: 40, eta: 0.03 },
  { name: "Dampflokomotive", kurz: "Dampflokomotive", h: 350, k: 100, eta: 0.1 },
  { name: "Kernkraftwerk", kurz: "Kernkraftwerk", h: 325, k: 30, eta: 0.35 },
  { name: "modernes Kohlekraftwerk", kurz: "Kohlekraftwerk", h: 600, k: 30, eta: 0.45 },
  { name: "Gas-und-Dampf-Kraftwerk", kurz: "Gas-und-Dampf-Kraftwerk", h: 1500, k: 30, eta: 0.62 },
];
