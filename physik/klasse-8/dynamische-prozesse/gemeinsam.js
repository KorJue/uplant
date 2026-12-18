// Gemeinsame Bausteine der drei Seiten „Dynamische Prozesse“ (Physik, Klasse 8): Ortsfaktoren, Diagramme mit
// rücklesbarem Maßstab, Pfeile für Geschwindigkeiten und Kräfte, Federn und Wagen. Gerechnet wird mit Reglerwerten,
// nie mit Bildschirmkoordinaten. Gitterlinien tragen data-wert (y), Achsenmarken data-wert-x (x) — daraus liest die
// Prüfung den Maßstab zurück; Pfeile sind Linien mit data-rolle, ihre Spitze ist ein eigenes Dreieck ohne Rolle.

import { svgEl, svgText, num } from "./seite.js?v=1";

// ---------- Ortsfaktoren ----------

// Ortsfaktor g in N/kg — wie in der Formelsammlung und auf den Arbeitsblättern.
export const ORTSFAKTOR = { erde: 9.81, mond: 1.62, mars: 3.71, jupiter: 24.79 };
export const ORTSNAME = { erde: "Erde", mond: "Mond", mars: "Mars", jupiter: "Jupiter" };

export const runde = (x, st) => Math.round(x * 10 ** st) / 10 ** st;
export const bruch = (z, n) => `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;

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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "dp-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "dp-achsentext", "text-anchor": "end" }));
  }
  for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "dp-achse dp-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, num(x, o.xStellen ?? 2), { class: "dp-achsentext" }));
  }
  const yAchse = ymin <= 0 && ymax >= 0 ? Y(0) : y0 + h;
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: yAchse.toFixed(2), y2: yAchse.toFixed(2), class: "dp-achse" }));
  g.appendChild(svgEl("line", { x1: X(Math.max(xmin, Math.min(xmax, 0))).toFixed(2), x2: X(Math.max(xmin, Math.min(xmax, 0))).toFixed(2), y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "dp-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 32, o.xName, { class: "dp-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "dp-achsentext", "text-anchor": "start" }));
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
// Eine Fläche unter einem Linienzug bis zur x-Achse (Weg unter der v-t-Linie, Arbeit unter der F-s-Linie).
export function flaecheUnter(d, pts, attrs) {
  const p = [[pts[0][0], 0], ...pts, [pts[pts.length - 1][0], 0]];
  linienzug(d, p, attrs);
}

// ---------- Pfeile, Federn, Wagen ----------

// Ein Pfeil von (x1 | y1) nach (x2 | y2) in Bildpunkten. Die Linie trägt die Rolle und den Betrag (data-wert), die
// Spitze ist ein eigenes Dreieck. Ein Pfeil der Länge 0 wird nicht gezeichnet, aber als Linie mitgeliefert — so findet
// die Prüfung auch den Nullpfeil.
export function pfeil(ziel, x1, y1, x2, y2, farbe, attrs = {}) {
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = L > 1e-9 ? (x2 - x1) / L : 0, uy = L > 1e-9 ? (y2 - y1) / L : 0;
  const s = Math.min(11, L * 0.6);
  // Die Linie endet am Fuß der Spitze, sonst schaute ihr stumpfes Ende vorn aus dem Dreieck heraus.
  const fx = x2 - ux * s * 0.8, fy = y2 - uy * s * 0.8;
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `dp-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `dp-spitze ${farbe}` }));
  }
}
// Eine senkrechte Schraubenfeder als Zickzack von y1 (oben) bis y2 (unten). Die Windungszahl bleibt beim Dehnen gleich —
// eine Feder wird länger, nicht mehr.
export function feder(ziel, x, y1, y2, attrs = {}, windungen = 10, breite = 14) {
  const pts = [[x, y1], [x, y1 + 8]];
  const lang = y2 - y1 - 16;
  for (let i = 0; i < 2 * windungen; i++) pts.push([x + (i % 2 ? -breite / 2 : breite / 2), y1 + 8 + (lang * (i + 0.5)) / (2 * windungen)]);
  pts.push([x, y2 - 8], [x, y2]);
  ziel.appendChild(svgEl("path", Object.assign({ d: pts.map(([a, b], i) => `${i ? "L" : "M"} ${a.toFixed(2)} ${b.toFixed(2)}`).join(" "), class: "dp-feder" }, attrs)));
}
// Ein Wagen: Kasten mit zwei Rädern, Unterkante auf y. data-x trägt die Weltposition für die Prüfung.
export function wagen(ziel, x, y, breite, hoehe, klasse = "dp-koerper", attrs = {}) {
  const r = Math.min(7, hoehe / 3);
  ziel.appendChild(svgEl("rect", Object.assign({ x: x.toFixed(2), y: (y - 2 * r - hoehe).toFixed(2), width: breite, height: hoehe, rx: 4, class: klasse }, attrs)));
  for (const dx of [breite * 0.22, breite * 0.78]) ziel.appendChild(svgEl("circle", { cx: (x + dx).toFixed(2), cy: (y - r).toFixed(2), r, class: "dp-rad" }));
}

// Eine waagerechte Strecke mit Maßstab von `von` bis `bis`: Marken mit data-wert-x in einer eigenen Gruppe, damit die
// Prüfung den Maßstab zurückrechnen kann, ohne ihn mit einem Diagramm darunter zu verwechseln.
export function strecke(svg, name, { x0, x1, y, von = 0, bis, schritt, beschriftung, einheit }) {
  const g = svgEl("g", { "data-strecke": name });
  svg.appendChild(g);
  const X = (w) => x0 + ((x1 - x0) * (w - von)) / (bis - von);
  for (let i = Math.ceil(von / schritt - 1e-9); i * schritt <= bis + 1e-9; i++) {
    const w = runde(i * schritt, 6);
    g.appendChild(svgEl("line", { x1: X(w).toFixed(2), x2: X(w).toFixed(2), y1: y, y2: y + 6, class: "dp-skala", "data-wert-x": String(w) }));
    if (Math.abs(w / beschriftung - Math.round(w / beschriftung)) < 1e-9) g.appendChild(svgText(X(w), y + 19, `${num(w)} ${einheit}`, { class: "dp-klein" }));
  }
  return { g, X };
}
// Eine senkrechte Skala (Lineal, Kraftmesser): Striche mit data-wert, von oben (Wert 0 bei y0) nach unten.
export function skala(svg, name, { x, y0, y1, bis, schritt, beschriftung, einheit, links = false }) {
  const g = svgEl("g", { "data-skala": name });
  svg.appendChild(g);
  const Y = (w) => y0 + ((y1 - y0) * w) / bis;
  g.appendChild(svgEl("line", { x1: x, x2: x, y1: y0, y2: y1, class: "dp-skala" }));
  for (let i = 0; i * schritt <= bis + 1e-9; i++) {
    const w = runde(i * schritt, 6);
    const lang = Math.abs(w / beschriftung - Math.round(w / beschriftung)) < 1e-9;
    g.appendChild(svgEl("line", { x1: x, x2: x + (links ? -1 : 1) * (lang ? 8 : 5), y1: Y(w).toFixed(2), y2: Y(w).toFixed(2), class: "dp-skala", "data-wert": String(w) }));
    if (lang) g.appendChild(svgText(x + (links ? -12 : 12), Y(w) + 4, `${num(w)}${einheit ? " " + einheit : ""}`, { class: "dp-klein", "text-anchor": links ? "end" : "start" }));
  }
  return { g, Y };
}
