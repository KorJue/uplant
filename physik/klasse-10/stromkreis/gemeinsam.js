// Gemeinsame Bausteine der beiden Seiten „Gesetzmäßigkeiten im elektrischen Stromkreis“ (Physik, Klasse 10): Diagramme mit
// rücklesbarem Maßstab, Pfeile, Balken, Schaltzeichen, Wege für die fließenden Elektronen und die Tabellenwerte. Die Diagramme und
// Pfeile stammen aus ../waermetransporte/gemeinsam.js (Präfix sk-). Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten.

import { svgEl, svgText, num } from "./seite.js?v=1";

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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "sk-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "sk-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "sk-achse sk-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "sk-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "sk-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "sk-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "sk-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "sk-achsentext", "text-anchor": "start" }));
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
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `sk-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `sk-spitze ${farbe}` }));
  }
}

// ---------- Schaltzeichen ----------

// Eine Leitung durch die Punkte pts (Bildpunkte).
export function leitung(ziel, pts, attrs = {}) {
  ziel.appendChild(svgEl("path", Object.assign({ d: pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" "), class: "sk-leitung" }, attrs)));
}
// Widerstand: Rechteck mit der Mitte (x | y), `quer` Bildpunkte breit und `hoch` hoch; die Füllung deckt die Leitung darunter ab.
export function widerstand(ziel, x, y, quer, hoch, art = "", attrs = {}) {
  ziel.appendChild(svgEl("rect", Object.assign({ x: (x - quer / 2).toFixed(2), y: (y - hoch / 2).toFixed(2), width: quer, height: hoch, class: `sk-bauteil ${art}` }, attrs)));
}
// Lämpchen: Kreis mit Kreuz; `hell` von 0 bis 1 ist die Deckkraft der gelben Füllung.
export function lampe(ziel, x, y, hell, attrs = {}) {
  const r = 15, k = r * Math.SQRT1_2;
  ziel.appendChild(svgEl("circle", { cx: x, cy: y, r, class: "sk-bauteil" }));
  ziel.appendChild(svgEl("circle", Object.assign({ cx: x, cy: y, r: r - 1, class: "sk-glut", "fill-opacity": Math.min(1, Math.max(0, hell)).toFixed(3) }, attrs)));
  for (const s of [-1, 1]) ziel.appendChild(svgEl("line", { x1: (x - k).toFixed(2), y1: (y - s * k).toFixed(2), x2: (x + k).toFixed(2), y2: (y + s * k).toFixed(2), class: "sk-kreuz" }));
}
// Spannungsquelle: langer dünner Strich = Pluspol, kurzer dicker = Minuspol. (x | y) ist die Mitte, plus nennt die Seite des
// Pluspols: "rechts", "links", "oben" oder "unten". Der Zwischenraum bleibt frei — die Leitung endet an den Polen.
export function quelle(ziel, x, y, plus) {
  const senk = plus === "rechts" || plus === "links", s = plus === "rechts" || plus === "unten" ? 1 : -1, a = 6;
  const strich = (d, l, art) => ziel.appendChild(svgEl("line", senk ? { x1: x + d, x2: x + d, y1: y - l, y2: y + l, class: `sk-pol ${art}` } : { x1: x - l, x2: x + l, y1: y + d, y2: y + d, class: `sk-pol ${art}` }));
  strich(s * a, 17, "plus"); strich(-s * a, 9, "minus");
  const t = (d, was) => ziel.appendChild(svgText(senk ? x + d : x + 27, senk ? y - 20 : y + d + 5, was, { class: "sk-text" }));
  t(s * 16, "+"); t(-s * 16, "−");
}
// Messgerät: Kreis mit A oder V.
export function messgeraet(ziel, x, y, was, attrs = {}) {
  ziel.appendChild(svgEl("circle", Object.assign({ cx: x, cy: y, r: 16, class: "sk-messgeraet" }, attrs)));
  ziel.appendChild(svgText(x, y + 5, was, { class: "sk-violett-text" }));
}
export function knoten(ziel, x, y, attrs = {}) {
  ziel.appendChild(svgEl("circle", Object.assign({ cx: x, cy: y, r: 4.5, class: "sk-knoten" }, attrs)));
}
// Ein Weg aus geraden Stücken: Länge und der Ort nach s Bildpunkten.
export function weg(pts) {
  const teile = [];
  let L = 0;
  for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], l = Math.hypot(x2 - x1, y2 - y1); teile.push({ x1, y1, x2, y2, l, a: L }); L += l; }
  return { L, ort: (s) => { const t = teile.find((k) => s <= k.a + k.l) || teile[teile.length - 1], u = (s - t.a) / t.l; return [t.x1 + (t.x2 - t.x1) * u, t.y1 + (t.y2 - t.y1) * u]; } };
}

// ---------- Tabellenwerte ----------

export const C_WASSER = 4.19;            // kJ/(kg·K), wie in der Einheit „Wärmetransporte“
export const NETZ = 230;                 // V
// Spezifischer Widerstand in Ω·mm²/m bei 20 °C, gerundet.
export const RHO = { Silber: 0.016, Kupfer: 0.017, Aluminium: 0.028, Wolfram: 0.055, Eisen: 0.1, Konstantan: 0.5 };
// Eine Glühlampe 12 V, 5 W: Stromstärke in mA bei U Volt, auf ganze mA gemessen (I ~ U^0,54, wie bei Wolframlampen üblich).
export const gluehlampe = (U) => Math.round(420 * Math.pow(U / 12, 0.54));
// Körperwiderstand in Ω, Modellwerte: Bei 230 V liegt er meist zwischen 1000 und 2000 Ω, bei 24 V hält die Haut noch mehr zurück.
export const KOERPER = { 230: { trocken: 2000, nass: 1000 }, 24: { trocken: 6000, nass: 3000 } };
