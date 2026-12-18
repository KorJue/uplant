// Gemeinsame Bausteine der zwei Seiten „Atombau und ionisierende Strahlung“ (Physik, Klasse 9): Elemente, Diagramme mit
// rücklesbarem Maßstab, Pfeile und ein Zufallsgenerator mit festem Startwert. Gerechnet wird mit Reglerwerten, nie mit
// Bildschirmkoordinaten. Gitterlinien tragen data-wert (y), Achsenmarken data-wert-x (x) — daraus liest die Prüfung den
// Maßstab zurück; Pfeile sind Linien mit data-rolle, ihre Spitze ist ein eigenes Dreieck ohne Rolle.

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

// ---------- Elemente ----------

// Kurzzeichen der Elemente bis zum Plutonium, Index = Ordnungszahl Z. Die Namen nur für die, die auf den Seiten vorkommen.
export const SYMBOL = ["n", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca",
  "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Ge", "As", "Se", "Br", "Kr", "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc",
  "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn", "Sb", "Te", "I", "Xe", "Cs", "Ba", "La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy",
  "Ho", "Er", "Tm", "Yb", "Lu", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "Po", "At", "Rn", "Fr", "Ra", "Ac",
  "Th", "Pa", "U", "Np", "Pu"];
export const NAME = { 1: "Wasserstoff", 2: "Helium", 3: "Lithium", 4: "Beryllium", 5: "Bor", 6: "Kohlenstoff", 7: "Stickstoff", 8: "Sauerstoff",
  9: "Fluor", 10: "Neon", 36: "Krypton", 53: "Iod", 55: "Cäsium", 56: "Barium", 79: "Gold", 82: "Blei", 83: "Bismut", 84: "Polonium",
  86: "Radon", 88: "Radium", 90: "Thorium", 91: "Protactinium", 92: "Uran", 94: "Plutonium" };

// Nuklid in der Schreibweise mit Massenzahl oben und Ordnungszahl unten, als HTML.
export const nuklid = (A, Z, sym = SYMBOL[Z]) => `<span class="nuklid"><span class="nk-zahlen"><sup>${A}</sup><sub>${Z}</sub></span>${sym}</span>`;

// ---------- Zufall mit festem Startwert ----------

// Ein kleiner, schneller Generator (mulberry32): Dieselbe Einstellung zeigt immer dasselbe Ergebnis — eine
// Messung, die beim Zurückschieben des Reglers anders ausginge, sähe nach einem Fehler aus.
export function zufall(startwert) {
  let a = startwert >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Eine Zahl von Zufallsereignissen in einer Zeit, im Mittel `mittel` (Poisson-verteilt), aus gleichverteilten Zahlen:
// Die Wartezeiten zwischen zwei Impulsen werden aufsummiert, bis die Zeit um ist. Liefert die Zeitpunkte (0 … 1).
export function impulsZeiten(rnd, mittel) {
  const t = [];
  if (mittel <= 0) return t;
  for (let s = -Math.log(1 - rnd()) / mittel; s < 1; s += -Math.log(1 - rnd()) / mittel) t.push(s);
  return t;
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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "as-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "as-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "as-achse as-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "as-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "as-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "as-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "as-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "as-achsentext", "text-anchor": "start" }));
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
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `as-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `as-spitze ${farbe}` }));
  }
}
