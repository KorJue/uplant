// Gemeinsame Bausteine der drei Seiten „Optische Phänomene an Grenzflächen“ (Physik, Klasse 7): Diagramme mit rücklesbarem Maßstab, Pfeile,
// Kästen, Lichtstrahlen, Winkelbögen, Lampe, Auge und Linse, dazu die Messwerte der Brechung. Die Diagramme und Pfeile stammen aus
// ../akustische-phaenomene/gemeinsam.js (Präfix op- statt ak-). Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten.

import { svgEl, svgText, num, zeichen, trifft } from "./seite.js?v=1";

export const runde = (x, st) => Math.round(x * 10 ** st) / 10 ** st;
// Messwerte behalten ihre Nullen am Ende: 2,00 s heißt „auf Hundertstel gemessen“, 2 s nicht.
export const fest = (x, st) => (runde(x, st) + 0).toLocaleString("de-DE", { minimumFractionDigits: st, maximumFractionDigits: st }).replace("-", "−");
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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "op-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "op-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "op-achse op-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "op-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "op-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "op-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "op-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "op-achsentext", "text-anchor": "start" }));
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
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `op-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `op-spitze ${farbe}` }));
  }
}

// Ein Kasten mit höchstens vier Textzeilen, mittig über x. `klasse` färbt ihn, `zeilen` sind [Text, Klasse].
export function kasten(ziel, x, y, b, h, klasse, zeilen, attrs = {}) {
  ziel.appendChild(svgEl("rect", Object.assign({ x: (x - b / 2).toFixed(2), y, width: b, height: h, rx: 8, class: `op-kasten ${klasse}` }, attrs)));
  const oben = y + h / 2 - (zeilen.length - 1) * 7.5 + 4;
  zeilen.forEach(([t, k], i) => ziel.appendChild(svgText(x, oben + i * 15, t, { class: k || "op-text" })));
}

// ---------- Lichtstrahlen ----------

const F2 = (x) => Number(x).toFixed(2);
// Ein Lichtstrahl als Streckenzug durch `pts` (Bildpunkte). In der Mitte jeder Strecke ab 26 px sitzt eine Pfeilspitze: Sie sagt,
// wohin das Licht läuft. `klasse` färbt Strahl und Spitzen, `attrs` kommen an den Streckenzug.
// `spitze` vergrößert die Spitzen, wenn ein Strahl dicker gezeichnet wird als üblich.
export function strahl(ziel, pts, klasse = "", attrs = {}, spitze = 1) {
  ziel.appendChild(svgEl("path", { d: pts.map(([x, y], i) => `${i ? "L" : "M"} ${F2(x)} ${F2(y)}`).join(" "), class: `op-strahl ${klasse}`.trim(), ...attrs }));
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 26 || klasse.includes("gedacht")) continue;
    const u = (x2 - x1) / L, v = (y2 - y1) / L, mx = (x1 + x2) / 2 + u * 5, my = (y1 + y2) / 2 + v * 5, l = 10 * spitze, q = 4.5 * spitze;
    ziel.appendChild(svgEl("path", { d: `M ${F2(mx)} ${F2(my)} L ${F2(mx - l * u - q * v)} ${F2(my - l * v + q * u)} L ${F2(mx - l * u + q * v)} ${F2(my - l * v - q * u)} Z`, class: `op-strahlspitze ${klasse}`.trim() }));
  }
}
// Richtungen in Grad, 0 nach rechts, 90 nach oben (wie im Heft, nicht wie auf dem Bildschirm).
export const richtung = (grad) => [Math.cos((grad * Math.PI) / 180), -Math.sin((grad * Math.PI) / 180)];
export const von = ([x, y], grad, laenge) => { const [u, v] = richtung(grad); return [x + u * laenge, y + v * laenge]; };
// Ein Winkelbogen um (x | y) vom Winkel a bis zum Winkel b (Grad, gegen den Uhrzeigersinn), dazu die Beschriftung in der Mitte.
export function winkel(ziel, [x, y], r, a, b, klasse, beschriftung, attrs = {}) {
  const p = von([x, y], a, r), q = von([x, y], b, r), m = von([x, y], (a + b) / 2, r + 16);
  if (Math.abs(b - a) > 0.5) ziel.appendChild(svgEl("path", { d: `M ${F2(p[0])} ${F2(p[1])} A ${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 0 : 1} ${F2(q[0])} ${F2(q[1])}`, class: `op-winkel ${klasse}`.trim(), ...attrs }));
  if (beschriftung) ziel.appendChild(svgText(m[0], m[1] + 4, beschriftung, { class: `op-${klasse || "blau"}-text op-frei` }));
}
// Lampe und Auge; das Auge schaut nach `blick` (Grad).
export function lampe(ziel, x, y, r = 11, an = true, attrs = {}) {
  ziel.appendChild(svgEl("circle", { cx: F2(x), cy: F2(y), r, class: `op-lampe${an ? "" : " aus"}`, ...attrs }));
  if (an) for (let i = 0; i < 8; i++) { const [a, b] = von([x, y], i * 45 + 22.5, r + 3), [c, d] = von([x, y], i * 45 + 22.5, r + 8); ziel.appendChild(svgEl("line", { x1: F2(a), y1: F2(b), x2: F2(c), y2: F2(d), class: "op-sekante" })); }
}
export function auge(ziel, x, y, blick, attrs = {}) {
  const [a, b] = von([x, y], blick + 32, 24), [c, d] = von([x, y], blick - 32, 24), [e, f] = von([x, y], blick, 17);
  ziel.appendChild(svgEl("path", { d: `M ${F2(a)} ${F2(b)} L ${F2(x)} ${F2(y)} L ${F2(c)} ${F2(d)}`, class: "op-figur" }));
  ziel.appendChild(svgEl("circle", { cx: F2(e), cy: F2(f), r: 5, class: "op-punkt blau", ...attrs }));
}
// Eine Sammellinse (dicke > 0) oder Zerstreuungslinse (dicke < 0) mit senkrechter Achse um (x | y), halbe Höhe h.
export function linse(ziel, x, y, h, dicke, attrs = {}) {
  const d = Math.abs(dicke), rand = 4;
  const pfad = dicke > 0
    ? `M ${F2(x)} ${F2(y - h)} Q ${F2(x + 2 * d)} ${F2(y)} ${F2(x)} ${F2(y + h)} Q ${F2(x - 2 * d)} ${F2(y)} ${F2(x)} ${F2(y - h)} Z`
    : `M ${F2(x - d - rand)} ${F2(y - h)} L ${F2(x + d + rand)} ${F2(y - h)} Q ${F2(x - d + rand)} ${F2(y)} ${F2(x + d + rand)} ${F2(y + h)} L ${F2(x - d - rand)} ${F2(y + h)} Q ${F2(x + d - rand)} ${F2(y)} ${F2(x - d - rand)} ${F2(y - h)} Z`;
  ziel.appendChild(svgEl("path", { d: pfad, class: "op-linse", ...attrs }));
}

// ---------- Werte der Optik ----------

// Farbe auf dem Bildschirm für Anteile Rot, Grün, Blau von 0 bis 1. Der Exponent gleicht aus, dass ein Bildschirm halbe Werte viel zu
// dunkel anzeigt; so sieht die halbe Lichtmenge auch wie die halbe Lichtmenge aus.
export const lichtfarbe = (rgb) => `rgb(${rgb.map((x) => Math.round(255 * Math.min(1, Math.max(0, x)) ** (1 / 2.2))).join(", ")})`;
export const KANAL = ["Rot", "Grün", "Blau"], KANALFARBE = ["#ff4d42", "#2fd35a", "#5b9bff"];
export const MISCHUNG = { "": "Schwarz", 0: "Rot", 1: "Grün", 2: "Blau", "01": "Gelb", "02": "Magenta", 12: "Cyan", "012": "Weiß" };

export const C = 300000;                                         // km/s, gerundet (genau 299 792 km/s)
// Brechungswinkel zum Einfallswinkel 0°, 10° … 80° beim Übergang aus Luft, gemessen auf halbe Grad. Die Werte passen zu den
// Brechzahlen 1,333 (Wasser) und 1,50 (Glas); die Prüfung rechnet das nach.
export const BRECHUNG = {
  wasser: [0, 7.5, 15, 22, 29, 35, 40.5, 45, 47.5],
  glas: [0, 6.5, 13, 19.5, 25.5, 30.5, 35.5, 39, 41],
};
export const GRENZWINKEL = { wasser: 49, glas: 42 };             // ab hier bleibt alles Licht im Stoff

// ---------- Übungsaufgaben ----------

// Fehlerwerte liegen oft in ganz anderen Größenordnungen (0,16 und 160): Ein Fehlerwert gilt darum nur auf höchstens 3 % genau als
// getroffen, und zwei Werte desselben Felds gelten als verschieden, wenn sie um mehr als `eps` oder um mehr als 7 % auseinanderliegen.
export const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, Math.min(tol, 0.03 * Math.abs(x)) + 1e-9)) || [0, ""])[1];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > Math.min(eps, 0.07 * Math.max(Math.abs(a), Math.abs(b)))));
}
// `felder(k)` liefert je Eingabefeld [soll, fehler, eps]: Kollidieren dürfen die Werte nur innerhalb eines Feldes nicht.
export const sauber = (liste, felder) => liste.filter((k) => felder(k).every(([soll, fehler, eps]) => verschieden([soll, ...fehler.map((f) => f[0])], eps)));
export const feld = (name, einheit, [soll, fehler], tol) => ({ name, soll, toleranz: tol, platzhalter: einheit, hinweis: hinweisAus(fehler, tol) });
export const fett = (x, st) => `${zeichen(x, st)} <strong>${num(x, st)}`;    // die Einheit und </strong> folgen im Text
// Alle Reihenfolgen einer Liste, für Aufgaben zum Ordnen.
export function reihen(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => reihen([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])); }
