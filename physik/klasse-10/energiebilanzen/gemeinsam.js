// Gemeinsame Bausteine der beiden Seiten „Energiebilanzen und Wirkungsgrade“ (Physik, Klasse 10): Diagramme mit rücklesbarem
// Maßstab, Pfeile, Energiekonten, Energieflussbänder und die Tabellen- und Modellwerte. Die Diagramme und Pfeile stammen aus
// ../stromkreis/gemeinsam.js (Präfix eb-). Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten.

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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "eb-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "eb-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "eb-achse eb-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "eb-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "eb-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "eb-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "eb-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "eb-achsentext", "text-anchor": "start" }));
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
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `eb-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `eb-spitze ${farbe}` }));
  }
}

// ---------- Energiekonten ----------

// Senkrechte Konten: je Eintrag { art, wert, name } eine Säule von der Grundlinie y0 nach oben, `px` Bildpunkte je Einheit. Der
// gestrichelte Rahmen zeigt, wie viel insgesamt zu verteilen ist (`voll`). Jede Säule trägt data-konto und data-wert.
export function konten(ziel, x0, y0, breite, abstand, px, voll, liste) {
  liste.forEach(({ art, wert, name, text }, i) => {
    const x = x0 + i * (breite + abstand), h = Math.max(0, wert) * px;
    ziel.appendChild(svgEl("rect", { x, y: (y0 - voll * px).toFixed(2), width: breite, height: (voll * px).toFixed(2), class: "eb-kontorahmen", "data-rolle": "rahmen" }));
    ziel.appendChild(svgEl("rect", { x, y: (y0 - h).toFixed(2), width: breite, height: h.toFixed(3), class: `eb-konto ${art}`, "data-konto": art, "data-wert": String(wert) }));
    ziel.appendChild(svgText(x + breite / 2, y0 + 15, name, { class: "eb-klein dunkel" }));
    if (text) ziel.appendChild(svgText(x + breite / 2, y0 + 29, text, { class: "eb-klein" }));
  });
  ziel.appendChild(svgEl("line", { x1: x0 - 6, x2: x0 + liste.length * (breite + abstand) - abstand + 6, y1: y0, y2: y0, class: "eb-achse" }));
}

// ---------- Zeichenhilfen ----------

// Eine Schraubenfeder zwischen (x | y1) und (x | y2), `n` Windungen, `b` breit.
export function feder(ziel, x, y1, y2, n, b, attrs = {}) {
  const p = [[x, y1]], h = (y2 - y1) / (2 * n);
  for (let i = 0; i < 2 * n; i++) p.push([x + (i % 2 ? -b / 2 : b / 2), y1 + h * (i + 0.5)]);
  p.push([x, y2]);
  ziel.appendChild(svgEl("path", Object.assign({ d: p.map(([a, c], i) => `${i ? "L" : "M"} ${a.toFixed(2)} ${c.toFixed(2)}`).join(" "), class: "eb-feder" }, attrs)));
}
// Ein Band des Energieflusses als gefülltes Vieleck.
export function band(ziel, ecken, art, attrs = {}) {
  ziel.appendChild(svgEl("path", Object.assign({ d: ecken.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ") + " Z", class: `eb-fluss ${art}` }, attrs)));
}

// ---------- Tabellen- und Modellwerte ----------

export const G = 9.81;                  // N/kg, wie seit Klasse 8
export const C_WASSER = 4.19;           // kJ/(kg·K), wie in der Einheit „Wärmetransporte“
export const KWH = 3.6e6;               // J
// Nutzbare Energie je kg Speicher in kWh, typische gerundete Werte: Heizwerte von Holz, Steinkohle, Benzin und Wasserstoff;
// Akkuzellen ohne Gehäuse; heißes Wasser 80 K wärmer als die Umgebung (4,19 · 80 : 3600); Wasser 300 m über den Turbinen
// (9,81 · 300 : 3.600.000).
export const SPEICHER = [
  { id: "hoch", name: "Wasser, 300 m hoch", e: 0.0008 },
  { id: "blei", name: "Bleiakku", e: 0.035 },
  { id: "warm", name: "heißes Wasser", e: 0.09 },
  { id: "lithium", name: "Lithium-Ionen-Akku", e: 0.2 },
  { id: "holz", name: "Holz", e: 4 },
  { id: "kohle", name: "Steinkohle", e: 8 },
  { id: "benzin", name: "Benzin", e: 12 },
  { id: "wasserstoff", name: "Wasserstoff", e: 33 },
];
// Energie für 100 km in kWh (Modell): Der Luftwiderstand kostet bei 100 km/h 8 kWh und wächst mit v²; Reifen immer 5 kWh.
// Das E-Auto holt beim Bremsen einen Teil zurück. `verlust` sind die Anteile der eingesetzten Energie vor den Rädern.
export const AUTOS = {
  benzin: { name: "Benzinauto", speicher: "Benzin im Tank", bremsen: 2, verlust: [["Abgas und Kühler", 0.7], ["Getriebe", 0.05]] },
  strom: { name: "E-Auto", speicher: "Strom vom Netz", bremsen: 1.4, verlust: [["Laden und Akku", 0.1], ["Motor und Getriebe", 0.18]] },
};
export const LUFT_100 = 8, REIFEN = 5;
export function fahrt(art, v) {
  const a = AUTOS[art], luft = LUFT_100 * (v / 100) ** 2, rad = luft + REIFEN + a.bremsen, eta = 1 - a.verlust[0][1] - a.verlust[1][1];
  return { luft, reifen: REIFEN, bremsen: a.bremsen, rad, eta, ein: rad / eta };
}
// Wirkungsgradketten vom Windrad bis zu den Rädern, gerundete Werte (Größenordnung nach Agora Verkehrswende: 69 %, 26 %, 13 %).
export const KETTEN = {
  strom: { name: "E-Auto mit Akku", stufen: [["Stromnetz", 95], ["Laden, Akku", 90], ["Elektromotor", 85], ["Getriebe", 95]] },
  wasserstoff: { name: "Auto mit Brennstoffzelle", stufen: [["Stromnetz", 95], ["Wasserstoff herstellen", 70], ["Verdichten, Transport", 80], ["Brennstoffzelle", 60], ["Elektromotor", 85], ["Getriebe", 95]] },
  efuel: { name: "Verbrenner mit E-Fuel", stufen: [["Wasserstoff herstellen", 70], ["Kraftstoff herstellen", 70], ["Transport", 95], ["Verbrennungs- motor", 30], ["Getriebe", 95]] },
};
// Kleiner Gleichstrommotor als Modell: 12 V, Wicklung 2 Ω, 0,2 A im Leerlauf, 10 N Zugkraft je Ampere. Daraus folgen Stromstärke,
// Hubgeschwindigkeit und beide Verlustarten; ihre Summe ist wieder U · I.
export const MOTOR = { U: 12, R: 2, I0: 0.2, K: 10 };
export function motor(last) {
  const { U, R, I0, K } = MOTOR, I = I0 + last / K, v = (U - R * I) / K;
  return { I, v, Pel: U * I, Pnutz: last * v, Pwaerme: R * I * I, Preib: K * v * I0, eta: (last * v) / (U * I) };
}
// Realer Flaschenzug: Jede Rolle gibt nur den Anteil e der Seilkraft weiter; jede lose Rolle wiegt 20 N und wird mitgehoben.
export const ROLLE = 20;                // N
export function flaschenzug(n, last, e) {
  const gewicht = ROLLE * Math.floor(n / 2);
  let summe = 0;
  for (let i = 1; i <= n; i++) summe += e ** i;
  const F = (last + gewicht) / summe;
  return { F, gewicht, seile: Array.from({ length: n }, (_, i) => F * e ** (i + 1)), eta: last / (n * F) };
}
export const OHM_JE_KM = 0.1;           // Ω je km Entfernung, Hin- und Rückleitung zusammen (Modell)
// Fahrstrecke in km, die 1 ha Fläche in einem Jahr liefert (Thünen-Institut, gerundet).
export const HEKTAR = [
  { id: "raps", name: "Biodiesel aus Raps", km: 33000, klasse: "eins" },
  { id: "gas", name: "Biomethan aus Mais", km: 66000, klasse: "zwei" },
  { id: "solar", name: "Solarstrom, E-Auto", km: 4000000, klasse: "drei" },
];
