// Gemeinsame Bausteine der beiden Seiten „Kosmos und Forschung“ (Physik, Klasse 9): Diagramme mit rücklesbarem Maßstab,
// Pfeile, Balken, die wissenschaftliche Schreibweise und die Daten von Sonne, Erde, Mond und Planeten. Eine Auswahl aus
// spannung-und-induktion/gemeinsam.js mit dem Präfix kf-. Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten.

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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "kf-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "kf-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "kf-achse kf-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "kf-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "kf-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "kf-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "kf-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "kf-achsentext", "text-anchor": "start" }));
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
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `kf-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `kf-spitze ${farbe}` }));
  }
}

// ---------- Himmelskörper ----------
// Daten aus den „Planetary Fact Sheets“ der NASA, gerundet: Durchmesser in km, Abstand in Millionen km, Umlaufzeit in Tagen,
// Bahngeschwindigkeit in km/s, mittlere Temperatur in °C.
export const D_SONNE = 1392700, D_ERDE = 12742, D_MOND = 3474;   // km (Erde: mittlerer Durchmesser)
export const AE = 149.6;          // Millionen km
export const JAHR = 365.25;       // Tage
export const C_KMS = 300000;      // Lichtgeschwindigkeit in km/s, gerundet wie auf der Kernenergie-Seite
export const PLANETEN = [
  { name: "Merkur", d: 4879, r: 57.9, T: 88.0, v: 47.4, t: 167, art: "Gesteinsplanet" },
  { name: "Venus", d: 12104, r: 108.2, T: 224.7, v: 35.0, t: 464, art: "Gesteinsplanet" },
  { name: "Erde", d: 12756, r: 149.6, T: 365.2, v: 29.8, t: 15, art: "Gesteinsplanet" },
  { name: "Mars", d: 6792, r: 228.0, T: 687.0, v: 24.1, t: -65, art: "Gesteinsplanet" },
  { name: "Jupiter", d: 142984, r: 778.5, T: 4331, v: 13.1, t: -110, art: "Gasplanet" },
  { name: "Saturn", d: 120536, r: 1432.0, T: 10747, v: 9.7, t: -140, art: "Gasplanet" },
  { name: "Uranus", d: 51118, r: 2867.0, T: 30589, v: 6.8, t: -195, art: "Eisriese" },
  { name: "Neptun", d: 49528, r: 4515.0, T: 59800, v: 5.4, t: -200, art: "Eisriese" },
];
export const grad = (w) => (w * Math.PI) / 180;
export const LJ_KM = C_KMS * JAHR * 86400;     // 9,467 · 10¹² km

// Sterne nach ihrer Masse (in Sonnenmassen) und Leuchtkraft (in Leuchtkräften der Sonne): gerundete Werte, mit denen
// 10 Milliarden Jahre · Masse : Leuchtkraft die Lebensdauern der Hauptzeit aus OpenStax Astronomy, Table 22.1 trifft
// (0,4 Sonnenmassen: 200 Milliarden Jahre, 16: 10 Millionen, 40: 1 Million). r und farbe gelten nur dem Bild.
export const STERNE = [
  { m: 0.4, l: 0.02, r: 0.2, farbe: "#ff8a5c", stern: "Roter Zwerg", riese: "Roter Riese", ende: "Weißer Zwerg",
    spaet: "So weit ist noch kein so kleiner Stern gekommen: Das Weltall ist erst rund 14 Milliarden Jahre alt. Nach Rechnungen bläht er sich in ferner Zukunft zum Roten Riesen auf; Sterne unter etwa 0,25 Sonnenmassen tun nicht einmal das.",
    rest: "Übrig bliebe ein Weißer Zwerg aus Helium, der langsam auskühlt — in ferner Zukunft." },
  { m: 1, l: 1, r: 0.32, farbe: "#ffe27a", riese: "Roter Riese", ende: "Weißer Zwerg",
    spaet: "Der Wasserstoff im Kern ist verbraucht. Der Stern bläht sich zum Roten Riesen auf. Unsere Sonne wird dann Merkur und Venus verschlucken — in etwa 5 Milliarden Jahren.",
    rest: "Der Stern stößt seine Hülle ab. Übrig bleibt ein Weißer Zwerg: so groß wie die Erde, aber gut halb so schwer wie die Sonne. Er kühlt langsam aus." },
  { m: 3, l: 60, r: 0.42, farbe: "#f3f6ff", riese: "Roter Riese", ende: "Weißer Zwerg",
    spaet: "Der Wasserstoff im Kern ist verbraucht. Der Stern bläht sich zum Roten Riesen auf und verschmilzt Helium zu Kohlenstoff und Sauerstoff.",
    rest: "Der Stern stößt seine Hülle ab. Übrig bleibt ein Weißer Zwerg aus Kohlenstoff und Sauerstoff, der langsam auskühlt." },
  { m: 16, l: 16000, r: 0.55, farbe: "#bcd4ff", riese: "Überriese", ende: "Neutronenstern",
    spaet: "Als Überriese verschmilzt der Stern immer schwerere Kerne, bis zum Eisen. Danach liefert die Fusion keine Energie mehr.",
    rest: "Der Kern stürzt in weniger als einer Sekunde zusammen, die Hülle wird weggeschleudert: eine Supernova. Übrig bleibt ein Neutronenstern: schwerer als die Sonne, aber nur etwa 20 km groß." },
  { m: 40, l: 400000, r: 0.7, farbe: "#9fc0ff", riese: "Überriese", ende: "Schwarzes Loch",
    spaet: "Als Überriese verschmilzt der Stern immer schwerere Kerne, bis zum Eisen. Danach liefert die Fusion keine Energie mehr.",
    rest: "Der Kern stürzt zusammen, und nichts hält ihn auf: Es entsteht ein Schwarzes Loch, aus dem nicht einmal Licht entkommt. Oft leuchtet dabei eine Supernova auf." },
];
