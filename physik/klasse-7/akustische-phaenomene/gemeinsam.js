// Gemeinsame Bausteine der drei Seiten „Akustische Phänomene“ (Physik, Klasse 7): Diagramme mit rücklesbarem Maßstab, Pfeile,
// Kästen, Zufall mit festem Startwert, die Schallgeschwindigkeiten und ein Ton zum Anhören. Die Diagramme und Pfeile stammen aus
// ../../klasse-10/praxis-und-forschung/gemeinsam.js (Präfix ak-). Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten.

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
    g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: Y(y).toFixed(2), y2: Y(y).toFixed(2), class: "ak-gitter", "data-wert": String(y) }));
    g.appendChild(svgText(x0 - 6, Y(y) + 4, num(y, o.yStellen ?? 2), { class: "ak-achsentext", "text-anchor": "end" }));
  }
  if (o.xSchritt) for (let i = Math.ceil(xmin / o.xSchritt - 1e-9); i * o.xSchritt <= xmax + 1e-9; i++) {
    const x = runde(i * o.xSchritt, 6);
    g.appendChild(svgEl("line", { x1: X(x).toFixed(2), x2: X(x).toFixed(2), y1: (y0 + h).toFixed(2), y2: (y0 + h + 5).toFixed(2), class: "ak-achse ak-marke", "data-wert-x": String(x) }));
    g.appendChild(svgText(X(x), y0 + h + 18, o.xText ? o.xText(x) : num(x, o.xStellen ?? 2), { class: "ak-achsentext" }));
  }
  g.appendChild(svgEl("line", { x1: x0, x2: x0 + b, y1: (y0 + h).toFixed(2), y2: (y0 + h).toFixed(2), class: "ak-achse" }));
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 4, y2: (y0 + h).toFixed(2), class: "ak-achse" }));
  g.appendChild(svgText(x0 + b, y0 + h + 34, o.xName, { class: "ak-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(x0 + 4, y0 - 8, o.yName, { class: "ak-achsentext", "text-anchor": "start" }));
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
  ziel.appendChild(svgEl("line", Object.assign({ x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: `ak-pfeil ${farbe}`, "stroke-opacity": L > 1e-9 ? 1 : 0 }, attrs)));
  if (L > 1e-9) {
    const nx = -uy, ny = ux;
    ziel.appendChild(svgEl("path", { d: `M ${x2.toFixed(2)} ${y2.toFixed(2)} L ${(fx + nx * s * 0.5).toFixed(2)} ${(fy + ny * s * 0.5).toFixed(2)} L ${(fx - nx * s * 0.5).toFixed(2)} ${(fy - ny * s * 0.5).toFixed(2)} Z`, class: `ak-spitze ${farbe}` }));
  }
}

// Ein Kasten mit höchstens vier Textzeilen, mittig über x. `klasse` färbt ihn, `zeilen` sind [Text, Klasse].
export function kasten(ziel, x, y, b, h, klasse, zeilen, attrs = {}) {
  ziel.appendChild(svgEl("rect", Object.assign({ x: (x - b / 2).toFixed(2), y, width: b, height: h, rx: 8, class: `ak-kasten ${klasse}` }, attrs)));
  const oben = y + h / 2 - (zeilen.length - 1) * 7.5 + 4;
  zeilen.forEach(([t, k], i) => ziel.appendChild(svgText(x, oben + i * 15, t, { class: k || "ak-text" })));
}

// ---------- Zufall mit festem Startwert ----------

// Dieselbe Einstellung zeigt immer dasselbe Ergebnis (mulberry32, wie in der Einheit „Atombau und ionisierende Strahlung“).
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

// ---------- Werte des Schalls ----------

// Gerundet wie in den Aufgaben: Luft 343 m/s bei 20 °C (331 m/s bei 0 °C), Wasser 1484 m/s, Eisen 5170 m/s.
export const V = { luft: 340, wasser: 1500, eisen: 5200 };       // m/s

// ---------- Ton anhören ----------

// Spielt 0,9 s lang einen leisen Ton. `teile` sind [Frequenz in Hz, Anteil]; `laut` von 0 bis 1. Ohne Tonausgabe (alte Browser,
// Prüfumgebung) geschieht nichts. Die Lautstärke ist gedeckelt: Niemand soll vor Schreck den Kopfhörer abreißen.
let klang = null;
export function spiele(teile, laut = 0.6) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    klang ??= new Ctx();
    klang.resume?.();
    const t0 = klang.currentTime + 0.02, huelle = klang.createGain(), summe = teile.reduce((a, [, x]) => a + x, 0) || 1;
    huelle.gain.setValueAtTime(0, t0);
    huelle.gain.linearRampToValueAtTime(0.2 * Math.min(1, laut), t0 + 0.03);
    huelle.gain.setValueAtTime(0.2 * Math.min(1, laut), t0 + 0.75);
    huelle.gain.linearRampToValueAtTime(0, t0 + 0.9);
    huelle.connect(klang.destination);
    for (const [f, anteil] of teile) {
      const o = klang.createOscillator(), g = klang.createGain();
      o.frequency.value = f; g.gain.value = anteil / summe;
      o.connect(g); g.connect(huelle); o.start(t0); o.stop(t0 + 0.92);
    }
  } catch { /* ohne Ton geht es auch */ }
}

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
