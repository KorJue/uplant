// Seite 1 „Speicherung und Umwandlung von Energie“ der Einheit „Energiebilanzen und Wirkungsgrade“ (Physik, Klasse 10;
// TF 10, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Lage- und Bewegungsenergie: m · g · h ist aus Klasse 8 und 9 bekannt; ½ · m · v² entsteht aus F · s, F = m · a und der
//      Dreiecksfläche im v-t-Diagramm
//   2. Energiekonten: eine Achterbahn mit Reibung; die Energielinie zeigt, wie hoch der Wagen noch käme
//   3. Spannenergie: ½ · D · s² als Dreiecksfläche im Kraft-Weg-Diagramm, geprüft am hochgeschossenen Ball
//   4. Speichern und übertragen: Energie je Kilogramm auf einer Zehnerleiter; Übersicht, wie man Energie aus Messwerten berechnet
//   5. „Energieverbrauch“: Energieflussdiagramm einer Autofahrt — am Ende steckt alles in der Umgebung, aber entwertet
//   6. Energie im Sport (optional): Stabhochsprung
// Die Übungsaufgaben stehen in energieformen-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, konten, feder, band, G, C_WASSER, KWH, SPEICHER, AUTOS, fahrt } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./energieformen-aufgaben.js?v=1";

const F = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;          // „= 3“ oder „≈ 2,67“

// ================= 1. Bewegungsenergie aus Kraft und Weg =================

function wagen(svg, x, y) {
  svg.appendChild(svgEl("rect", { x: F(x - 26), y: F(y - 20), width: 26, height: 13, rx: 2, class: "eb-koerper", "data-rolle": "wagen", "data-x": F(x) }));
  for (const d of [-20, -6]) svg.appendChild(svgEl("circle", { cx: F(x + d), cy: F(y - 4), r: 4, class: "eb-achsnagel" }));
}
function renderBewegung() {
  const m = reglerZahl("me-m"), K = reglerZahl("me-f"), t = reglerZahl("me-t");
  setzeText("me-m-anzeige", `m = ${m} kg`); setzeText("me-f-anzeige", `F = ${K} N`); setzeText("me-t-anzeige", `t = ${num(t, 1)} s`);
  const a = K / m, v = a * t, s = 0.5 * v * t, E = K * s;
  const svg = flaeche(640, 370, "Ein Wagen wird mit gleicher Kraft beschleunigt; Diagramme für Geschwindigkeit und Kraft");
  // Bahn: 15 Bildpunkte je Meter, 0 bis 36 m
  const X = (x) => 56 + x * 15;
  svg.appendChild(svgEl("line", { x1: 26, x2: 614, y1: 72, y2: 72, class: "eb-boden" }));
  for (let i = 0; i <= 36; i += 6) {
    svg.appendChild(svgEl("line", { x1: X(i), x2: X(i), y1: 72, y2: 78, class: "eb-achse", "data-bahn": String(i) }));
    svg.appendChild(svgText(X(i), 92, `${i} m`, { class: "eb-achsentext" }));
  }
  wagen(svg, X(s), 72);
  if (t < 3 - 1e-9 || s < 33) pfeil(svg, X(s) + 2, 58, X(s) + 2 + K * 5, 58, "rot", { "data-rolle": "kraft", "data-wert": String(K) });
  svg.appendChild(svgText(Math.min(X(s) + 10, 560), 36, `F = ${K} N`, { class: "eb-rot-text", "text-anchor": "start" }));
  const d1 = diagramm(svg, { name: "vt", x0: 56, y0: 140, b: 220, h: 170, xmin: 0, xmax: 3, ymax: 24, xSchritt: 1, ySchritt: 6, xName: "Zeit t in s", yName: "Geschwindigkeit v in m/s" });
  linienzug(d1, [[0, 0], [t, 0], [t, v]], { class: "eb-flaeche orange", "data-rolle": "weg", "data-wert": String(s) });
  linienzug(d1, [[0, 0], [t, v]], { class: "eb-kurve", "data-rolle": "tempo" });
  punkt(d1, t, v, "eb-punkt blau", { "data-rolle": "jetzt" });
  const d2 = diagramm(svg, { name: "fs", x0: 356, y0: 140, b: 240, h: 170, xmin: 0, xmax: 36, ymax: 10, xSchritt: 6, ySchritt: 2, xName: "Weg s in m", yName: "Kraft F in N" });
  linienzug(d2, [[0, 0], [s, 0], [s, K], [0, K]], { class: "eb-flaeche", "data-rolle": "arbeit", "data-wert": String(E) });
  linienzug(d2, [[0, K], [36, K]], { class: "eb-kurve blass" });
  svg.appendChild(svgText(166, 362, "Fläche = Weg s", { class: "eb-orange-text" }));
  svg.appendChild(svgText(476, 362, "Fläche = Energie F · s", { class: "eb-gruen-text" }));
  zeige("me-mount", svg);
  setzeHtml("me-bilanz", `Beschleunigung: a = F : m = ${K} N : ${m} kg ${gl(a, 3)} m/s²<br>Geschwindigkeit: v = a · t ${gl(v, 3)} m/s; Weg: s = ½ · v · t ${gl(s, 3)} m<br>Die Kraft überträgt F · s = ${K} N · ${num(s, 3)} m ${zeichen(E, 2)} <span class="wa">${num(E, 2)} J</span><br>½ · m · v² = ½ · ${m} kg · (${num(v, 3)} m/s)² ${zeichen(E, 2)} <span class="wb">${num(E, 2)} J</span>`);
  setzeText("me-text", t === 0 ? "Der Wagen steht noch. Zieh am Regler für die Zeit: Die Kraft schiebt ihn an."
    : `Beide Rechnungen geben dieselbe Energie. ${t <= 1.5 ? `Nach der doppelten Zeit, ${num(2 * t, 1)} s, ist der Wagen doppelt so schnell, aber viermal so weit gekommen: Er hat dann die vierfache Energie.` : `Nach der halben Zeit, ${num(t / 2, 2)} s, war er halb so schnell und hatte erst ein Viertel dieser Energie.`}`);
}

// ================= 2. Energiekonten: Achterbahn =================

// Die Bahn: vom Start abwärts mit einer Parabel (oben steil, damit der Wagen von selbst losrollt), dann drei Bögen aus
// Kosinusstücken. Alle Höhen in Metern über dem tiefsten Punkt.
const BAHN = [[40, 0], [70, 12], [100, 2], [120, 6]];
function hoehe(x, h0) {
  if (x <= 40) return h0 * (1 - x / 40) ** 2;
  for (let i = 1; i < BAHN.length; i++) {
    const [x1, h1] = BAHN[i - 1], [x2, h2] = BAHN[i];
    if (x <= x2) return h1 + ((h2 - h1) * (1 - Math.cos((Math.PI * (x - x1)) / (x2 - x1)))) / 2;
  }
  return BAHN[BAHN.length - 1][1];
}
// Länge der Schiene von 0 bis x, in Stücken von 5 cm gemessen.
function schiene(x, h0) {
  let s = 0;
  const n = Math.round(x * 20);
  for (let i = 1; i <= n; i++) s += Math.hypot(0.05, hoehe(i / 20, h0) - hoehe((i - 1) / 20, h0));
  return s;
}
// Gerechnet wird mit den abgelesenen Werten: Höhe auf 0,1 m, Weg auf 1 m.
function achterbahn(x, h0, FR, m) {
  const h = runde(hoehe(x, h0), 1), s = Math.round(schiene(x, h0)), E0 = m * G * h0;
  return { h, s, E0, lage: m * G * h, innen: FR * s, bew: E0 - m * G * h - FR * s };
}
function renderKonten() {
  const h0 = reglerZahl("ko-h"), FR = reglerZahl("ko-r"), m = Number(wahl("ko-m"));
  // Weiter, als die Energie reicht, kommt der Wagen nicht — der Regler auch nicht.
  let ende = 0;
  while (ende < 120 && achterbahn(ende + 1, h0, FR, m).bew >= -1e-6) ende++;
  const x = begrenzt("ko-x", reglerZahl("ko-x"), 0, ende);
  const z = achterbahn(x, h0, FR, m), v = Math.sqrt((2 * Math.max(0, z.bew)) / m);
  setzeText("ko-h-anzeige", `h₀ = ${h0} m`); setzeHtml("ko-r-anzeige", `F<sub>R</sub> = ${FR} N`); setzeText("ko-x-anzeige", `${x} m vom Start`);
  const svg = flaeche(640, 440, "Achterbahn mit Energielinie und Energiekonten");
  const d = diagramm(svg, { name: "bahn", x0: 48, y0: 44, b: 552, h: 92, xmin: 0, xmax: 120, ymax: 20, xSchritt: 20, ySchritt: 5, xName: "Abstand vom Start in m", yName: "Höhe h in m" });
  linienzug(d, kurvePunkte((u) => h0 - (FR * schiene(u, h0)) / (m * G), 0, 120, 40), { class: "eb-energielinie", "data-rolle": "energielinie" });
  linienzug(d, kurvePunkte((u) => hoehe(u, h0), 0, 120, 240), { class: "eb-schiene", "data-rolle": "schiene" });
  punkt(d, x, hoehe(x, h0), "eb-ball", { r: 8, "data-rolle": "wagen" });
  svg.appendChild(svgText(596, 30, "gestrichelt: so hoch käme der Wagen mit seiner Energie", { class: "eb-klein", "text-anchor": "end" }));
  // Konten: 150 Bildpunkte für 100 oder 200 kJ
  const oben = m === 500 ? 100 : 200;
  diagramm(svg, { name: "konten", x0: 60, y0: 220, b: 540, h: 160, xmin: 0, xmax: 1, ymax: oben, ySchritt: oben / 4, xName: "", yName: "Energie in kJ" });
  const px = 160 / oben;
  const kj = (E) => E / 1000;
  const saeule = (k, x0) => { let y = 380; for (const [art, E] of k) { const h = kj(E) * px; svg.appendChild(svgEl("rect", { x: x0, y: F(y - h), width: 84, height: h.toFixed(3), class: `eb-konto ${art}`, "data-summe": art, "data-wert": String(kj(E)) })); y -= h; } };
  saeule([["lage", z.lage], ["bewegung", Math.max(0, z.bew)], ["innen", z.innen]], 86);
  svg.appendChild(svgText(128, 395, "alle zusammen", { class: "eb-klein dunkel" }));
  konten(svg, 210, 380, 84, 44, px, kj(z.E0), [
    { art: "lage", wert: kj(z.lage), name: "Lageenergie", text: `${num(kj(z.lage), 1)} kJ` },
    { art: "bewegung", wert: kj(Math.max(0, z.bew)), name: "Bewegungsenergie", text: `${num(kj(Math.max(0, z.bew)), 1)} kJ` },
    { art: "innen", wert: kj(z.innen), name: "innere Energie", text: `${num(kj(z.innen), 1)} kJ` },
  ]);
  svg.appendChild(svgText(128, 409, `${num(kj(z.E0), 1)} kJ`, { class: "eb-klein" }));
  zeige("ko-mount", svg);
  // Vier Stellen: So viele hat m · g · h höchstens, und alle Beträge der Bilanz geben genau die Energie vom Start. Mit zwei Stellen
  // kämen aus 24,53 + 10 + 63,58 schon 98,11 statt 98,1 kJ heraus.
  setzeHtml("ko-bilanz", `Am Start: E = m · g · h<sub>0</sub> = ${m} kg · 9,81 N/kg · ${h0} m ${gl(kj(z.E0), 4)} kJ<br>Lageenergie jetzt: ${m} kg · 9,81 N/kg · ${num(z.h, 1)} m ${zeichen(kj(z.lage), 4)} <span class="wc">${num(kj(z.lage), 4)} kJ</span><br>innere Energie: F<sub>R</sub> · s = ${FR} N · ${z.s} m ${zeichen(kj(z.innen), 4)} <span class="wg">${num(kj(z.innen), 4)} kJ</span> (Weg s auf der Schiene gemessen)<br>Rest auf dem Konto Bewegungsenergie: <span class="wb">${num(kj(Math.max(0, z.bew)), 4)} kJ</span>, also v = √(2 · E : m) ${gl(v, 1)} m/s ${gl(v * 3.6, 0).replace("=", "≈")} km/h`);
  setzeText("ko-text", x === 0 ? "Oben steht der Wagen. Alles liegt auf dem Konto Lageenergie. Lass ihn losrollen."
    : x === ende && ende < 120 ? "Weiter kommt der Wagen nicht: Hier trifft die Schiene auf die gestrichelte Linie. Er bleibt kurz stehen und rollt zurück."
      : `${FR ? "Durch die Reibung wandert auf jedem Meter Energie auf das Konto innere Energie. Von dort kommt sie nicht zurück, und die gestrichelte Linie sinkt." : "Ohne Reibung wandert die Energie nur zwischen zwei Konten hin und her. Die gestrichelte Linie bleibt auf der Starthöhe."} Die Summe aller Konten ist an jeder Stelle gleich.`);
}

// ================= 3. Spannenergie =================

function renderFeder() {
  const D = reglerZahl("fe-d"), sc = reglerZahl("fe-s"), m = Number(wahl("fe-m")) / 1000, p = reglerZahl("fe-p");
  const s = sc / 100, E = 0.5 * D * s * s, hMax = E / (m * G), y = (hMax * p) / 100;
  setzeText("fe-d-anzeige", `D = ${D} N/m`); setzeText("fe-s-anzeige", `s = ${sc} cm`); setzeText("fe-p-anzeige", `Höhe ${num(y, 2)} m`);
  const rest = Math.max(0, s - y);                       // so weit ist die Feder noch gespannt
  const spann = 0.5 * D * rest * rest, lage = m * G * y, bew = Math.max(0, E - spann - lage);
  const svg = flaeche(640, 370, "Eine gespannte Feder schießt einen Ball hoch");
  // links: die Feder groß gezeichnet, 10 Bildpunkte je Zentimeter; entspannt ist sie 20 cm lang
  const boden = 330, px = 10, oben = boden - (20 - rest * 100) * px;
  svg.appendChild(svgText(80, 22, "Feder", { class: "eb-titel" }));
  svg.appendChild(svgText(80, 38, "vergrößert", { class: "eb-klein" }));
  svg.appendChild(svgEl("line", { x1: 40, x2: 120, y1: boden, y2: boden, class: "eb-boden" }));
  svg.appendChild(svgEl("line", { x1: 44, x2: 116, y1: boden - 200, y2: boden - 200, class: "eb-hilfe" }));
  svg.appendChild(svgText(80, boden + 18, "Strich: entspannt", { class: "eb-klein" }));
  feder(svg, 80, oben, boden, 8, 34, { "data-rolle": "feder", "data-wert": String(rest) });
  svg.appendChild(svgEl("line", { x1: 58, x2: 102, y1: F(oben), y2: F(oben), class: "eb-boden" }));
  if (y <= s + 1e-9) svg.appendChild(svgEl("circle", { cx: 80, cy: F(oben - 12), r: 11, class: "eb-ball" }));
  if (rest > 0) pfeil(svg, 128, boden - 200, 128, oben, "violett", { "data-rolle": "spannweg" });
  // Mitte: Flughöhe von 0 bis 6 m, 45 Bildpunkte je Meter
  svg.appendChild(svgText(208, 22, "Flug", { class: "eb-titel" }));
  svg.appendChild(svgText(208, 38, "Höhe über der Startstellung", { class: "eb-klein" }));
  for (let i = 0; i <= 6; i++) {
    svg.appendChild(svgEl("line", { x1: 180, x2: 240, y1: boden - 45 * i, y2: boden - 45 * i, class: "eb-gitter", "data-hoehe": String(i) }));
    svg.appendChild(svgText(172, boden - 45 * i + 4, `${i} m`, { class: "eb-achsentext", "text-anchor": "end" }));
  }
  svg.appendChild(svgText(212, boden + 18, "gestrichelt: höchster Punkt", { class: "eb-klein" }));
  svg.appendChild(svgEl("line", { x1: 184, x2: 236, y1: F(boden - 45 * hMax), y2: F(boden - 45 * hMax), class: "eb-energielinie", "data-rolle": "hmax", "data-wert": String(hMax) }));
  svg.appendChild(svgEl("circle", { cx: 210, cy: F(boden - 45 * y), r: 7, class: "eb-ball", "data-rolle": "ball", "data-wert": String(y) }));
  // rechts oben: Kraft über dem Spannweg
  const d = diagramm(svg, { name: "feder", x0: 320, y0: 48, b: 280, h: 110, xmin: 0, xmax: 12, ymax: 50, xSchritt: 2, ySchritt: 10, xName: "Spannweg in cm", yName: "Kraft in N" });
  linienzug(d, [[0, 0], [12, (D * 12) / 100]], { class: "eb-kurve blass", "data-rolle": "gerade" });
  linienzug(d, [[0, 0], [sc, 0], [sc, D * s]], { class: "eb-flaeche alt" });
  linienzug(d, [[0, 0], [rest * 100, 0], [rest * 100, D * rest]], { class: "eb-konto spann blass", "data-rolle": "energie", "data-wert": String(spann) });
  punkt(d, rest * 100, D * rest, "eb-punkt violett", { "data-rolle": "jetzt" });
  const voll = 110 / 3;                                  // höchstens 2,88 J
  konten(svg, 330, 330, 66, 34, voll, E, [
    { art: "spann", wert: spann, name: "Spannenergie", text: `${num(spann, 2)} J` },
    { art: "bewegung", wert: bew, name: "Bewegungsenergie", text: `${num(bew, 2)} J` },
    { art: "lage", wert: lage, name: "Lageenergie", text: `${num(lage, 2)} J` },
  ]);
  zeige("fe-mount", svg);
  setzeHtml("fe-bilanz", `Kraft am Ende des Spannens: F = D · s = ${D} N/m · ${num(s)} m = ${num(D * s)} N<br>Dreiecksfläche: ½ · F · s = ½ · ${num(D * s)} N · ${num(s)} m ${zeichen(E, 2)} <span class="wr">${num(E, 2)} J</span><br>½ · D · s² = ½ · ${D} N/m · (${num(s)} m)² ${zeichen(E, 2)} <span class="wr">${num(E, 2)} J</span><br>Größte Höhe: h = E : (m · g) = ${num(E)} J : (${num(m)} kg · 9,81 N/kg) ${gl(hMax, 2)} m`);
  setzeText("fe-text", p === 0 ? "Die Feder ist gespannt, der Ball ruht. Lass ihn los und zieh ihn mit dem Regler nach oben."
    : p === 100 ? "Oben steht der Ball einen Augenblick still. Die ganze Spannenergie ist zu Lageenergie geworden. Nun fällt er zurück."
      : rest > 0 ? "Die Feder entspannt sich und schiebt den Ball an. Das Konto Spannenergie leert sich." : "Die Feder ist entspannt. Der Ball fliegt frei: Bewegungsenergie wird zu Lageenergie, und er wird langsamer.");
}

// ================= 4. Speicher =================

const LKW = 40000;                                       // kg, ein voll beladener Lastwagen
const stellen = (x) => (x < 1 ? 3 : x < 10 ? 2 : x < 100 ? 1 : 0);
function renderSpeicher() {
  const sp = SPEICHER.find((s) => s.id === wahl("sp-was")), m = reglerZahl("sp-m");
  const kwh = sp.e * m, J = kwh * KWH;
  setzeText("sp-m-anzeige", `m = ${m} kg`);
  const svg = flaeche(640, 330, "Energie je Kilogramm verschiedener Speicher auf einer Zehnerleiter");
  // Zehnerleiter: 95 Bildpunkte je Zehnerschritt, von 0,0001 bis 100 kWh je kg
  const X = (e) => 40 + (Math.log10(e) + 4) * 95, y0 = 136;
  svg.appendChild(svgText(40, 20, "nutzbare Energie je Kilogramm in kWh — jeder große Strich ist zehnmal so viel", { class: "eb-klein", "text-anchor": "start" }));
  svg.appendChild(svgEl("line", { x1: 34, x2: 620, y1: y0, y2: y0, class: "eb-achse" }));
  for (let k = -4; k <= 2; k++) {
    svg.appendChild(svgEl("line", { x1: X(10 ** k), x2: X(10 ** k), y1: y0 - 8, y2: y0 + 8, class: "eb-achse", "data-leiter": String(k) }));
    svg.appendChild(svgText(X(10 ** k), y0 + 24, num(10 ** k), { class: "eb-achsentext" }));
  }
  // Die Schilder stehen auf drei Stufen: Holz, Kohle, Benzin und Wasserstoff liegen auf der Leiter dicht beieinander.
  const stufe = { hoch: 0, blei: 1, warm: 2, lithium: 0, holz: 1, kohle: 0, benzin: 2, wasserstoff: 1 };
  for (const s of SPEICHER) {
    const x = X(s.e), hier = s.id === sp.id, ys = 98 - stufe[s.id] * 22;
    svg.appendChild(svgEl("line", { x1: F(x), x2: F(x), y1: ys + 5, y2: y0 - 6, class: "eb-hilfe" }));
    svg.appendChild(svgEl("circle", { cx: F(x), cy: y0, r: hier ? 8 : 5, class: `eb-punkt ${hier ? "" : "blau"}`, "data-speicher": s.id }));
    svg.appendChild(svgText(s.id === "wasserstoff" ? x + 6 : x, ys, s.name, { class: hier ? "eb-gruen-text eb-frei" : "eb-klein dunkel eb-frei" }));
  }
  const h = J / (LKW * G), v = Math.sqrt((2 * J) / LKW), l = J / (C_WASSER * 1000 * 80);
  const kasten = (x, titel, wert, rolle, zahl) => {
    svg.appendChild(svgEl("rect", { x, y: 196, width: 186, height: 112, rx: 8, class: "eb-kasten" }));
    svg.appendChild(svgText(x + 93, 284, wert, { class: "eb-gruen-text", "data-rolle": rolle, "data-wert": String(zahl) }));
    svg.appendChild(svgText(x + 93, 300, titel, { class: "eb-klein" }));
  };
  svg.appendChild(svgText(40, 184, `${m} kg davon könnten ohne Verluste …`, { class: "eb-text", "text-anchor": "start" }));
  kasten(30, "einen 40-t-Lastwagen heben", `um ${num(h, stellen(h))} m`, "heben", h);
  kasten(227, "ihn aus dem Stand beschleunigen", `auf ${num(v * 3.6, stellen(v * 3.6))} km/h`, "schnell", v * 3.6);
  kasten(424, "Wasser um 80 K erwärmen", `${num(l, stellen(l))} l`, "wasser", l);
  // Bildzeichen: Last am Haken, Lastwagen, Topf
  svg.appendChild(svgEl("line", { x1: 123, x2: 123, y1: 204, y2: 226, class: "eb-seil" }));
  svg.appendChild(svgEl("rect", { x: 101, y: 226, width: 44, height: 28, class: "eb-koerper grau" }));
  pfeil(svg, 166, 254, 166, 212, "blau");
  svg.appendChild(svgEl("rect", { x: 270, y: 208, width: 62, height: 36, class: "eb-koerper grau" }));
  svg.appendChild(svgEl("path", { d: "M 335 244 L 335 218 L 349 218 L 357 231 L 357 244 Z", class: "eb-koerper" }));
  for (const x of [281, 297, 346]) svg.appendChild(svgEl("circle", { cx: x, cy: 247, r: 7, class: "eb-achsnagel" }));
  pfeil(svg, 362, 236, 400, 236, "orange");
  svg.appendChild(svgEl("path", { d: "M 491 222 L 491 256 L 543 256 L 543 222", class: "eb-rahmen" }));
  svg.appendChild(svgEl("rect", { x: 493, y: 230, width: 48, height: 25, class: "eb-wasser" }));
  for (const x of [504, 517, 530]) svg.appendChild(svgEl("path", { d: `M ${x} 224 q 4 -4 0 -8 q -4 -4 0 -8`, class: "eb-hilfe" }));
  zeige("sp-mount", svg);
  const kj = J / 1000;
  setzeHtml("sp-bilanz", `${m} kg · ${num(sp.e)} kWh/kg = <span class="wa">${num(kwh)} kWh</span> = ${num(kj, 2)} kJ<br>Heben: h = E : (m · g) = ${num(kj, 2)} kJ : (40.000 kg · 9,81 N/kg) ${gl(h, stellen(h))} m<br>Beschleunigen: v = √(2 · E : m) ${gl(v, 2)} m/s, das sind ${num(v * 3.6, stellen(v * 3.6))} km/h<br>Erwärmen: E = c · m · ΔT mit ΔT = 80 K, also m = E : (c · ΔT) ${gl(l, stellen(l))} kg Wasser, das sind ${num(l, stellen(l))} l`);
  const b = SPEICHER.find((s) => s.id === "benzin");
  setzeText("sp-text", sp.id === "hoch" ? "Ein Kilogramm Wasser hoch oben speichert sehr wenig. Pumpspeicherwerke brauchen deshalb Millionen Tonnen Wasser."
    : sp.id === "wasserstoff" ? "Je Kilogramm steckt nirgends mehr Energie. Wasserstoff ist aber ein Gas: Der dicke Tank für den hohen Druck wiegt ein Vielfaches davon."
      : sp.id === "benzin" ? "Brennstoffe speichern je Kilogramm sehr viel. Beim Verbrennen wird daraus aber zuerst innere Energie, und eine Maschine macht nur einen Teil davon zu Bewegung."
        : sp.e < 1 ? `In 1 kg Benzin steckt ${num(b.e / sp.e, 0)}-mal so viel Energie wie in 1 kg ${sp.id === "warm" ? "heißem Wasser" : sp.id === "blei" ? "Bleiakku" : "Lithium-Ionen-Akku"}.` : `In 1 kg Benzin steckt ${num(b.e / sp.e, 1)}-mal so viel Energie wie in 1 kg ${sp.name}.`);
}

// ================= 5. Energieverbrauch =================

function renderFluss() {
  const art = wahl("fl-w"), v = reglerZahl("fl-v"), p = reglerZahl("fl-p"), k = reglerZahl("fl-s"), a = AUTOS[art], f = fahrt(art, v);
  setzeText("fl-v-anzeige", `v = ${v} km/h`); setzeText("fl-p-anzeige", p === 1 ? "1 Person" : `${p} Personen`);
  setzeText("fl-s-anzeige", ["im Speicher", "am Motor", "an den Rädern", "am Ziel"][k]);
  const V1 = f.ein * a.verlust[0][1], V2 = f.ein * a.verlust[1][1];
  const svg = flaeche(640, 394, "Energieflussdiagramm einer Autofahrt über 100 km");
  const px = 2, oben = 60, B = f.ein * px;                 // 2 Bildpunkte je kWh; das breiteste Band ist 200 Bildpunkte breit
  svg.appendChild(svgText(40, 22, `${a.name}, 100 km mit ${v} km/h`, { class: "eb-titel", "text-anchor": "start" }));
  svg.appendChild(svgText(600, 22, "Breite: 2 Bildpunkte je kWh", { class: "eb-klein", "text-anchor": "end" }));
  // Ein Verlustband zweigt unten aus dem Hauptband ab und biegt nach unten; es bleibt rechts vom Knick, sonst läge es über dem Grün.
  const unten = 296;
  const text = (x, y, t, klasse = "eb-klein dunkel") => svg.appendChild(svgText(x, y, t, { class: klasse }));
  const abzweig = (x1, yo, breite, name, wert, rolle) => {
    const b = breite * px;
    band(svg, [[x1, yo], [x1 + 10, yo], [x1 + 10 + b, yo + b], [x1 + 10 + b, unten - 10], [x1 + 10 + b / 2, unten], [x1 + 10, unten - 10], [x1 + 10, yo + b], [x1, yo + b]], "innen", { "data-rolle": rolle, "data-wert": String(wert) });
    text(x1 + 10 + Math.max(b / 2, 30), unten + 16, name); text(x1 + 10 + Math.max(b / 2, 30), unten + 30, `${num(wert, 1)} kWh`, "eb-rot-text");
  };
  band(svg, [[40, oben], [150, oben], [150, oben + B], [40, oben + B]], "nutz", { "data-rolle": "ein", "data-wert": String(f.ein) });
  text(95, oben - 10, a.speicher, "eb-gruen-text"); text(95, oben + B / 2 + 4, `${num(f.ein, 1)} kWh`, "eb-text eb-frei");
  if (k >= 1) {
    const rest = f.ein - V1;
    band(svg, [[150, oben], [310, oben], [310, oben + rest * px], [150, oben + rest * px]], "nutz", { "data-rolle": "nach-1", "data-wert": String(rest) });
    abzweig(150, oben + rest * px, V1, a.verlust[0][0], V1, "verlust-1");
  }
  if (k >= 2) {
    band(svg, [[310, oben], [440, oben], [440, oben + f.rad * px], [310, oben + f.rad * px]], "nutz", { "data-rolle": "rad", "data-wert": String(f.rad) });
    abzweig(310, oben + f.rad * px, V2, a.verlust[1][0], V2, "verlust-2");
    text(400, oben - 10, `an den Rädern ${num(f.rad, 1)} kWh`, "eb-gruen-text");
  }
  if (k >= 3) {
    let y = oben;
    [["Luft", f.luft, "luft"], ["Reifen", f.reifen, "reifen"], ["Bremsen", f.bremsen, "bremsen"]].forEach(([name, E, rolle], i) => {
      const b = E * px, ziel = [62, 124, 166][i];
      band(svg, [[440, y], [500, ziel], [600, ziel], [600, ziel + b], [500, ziel + b], [440, y + b]], "innen", { "data-rolle": rolle, "data-wert": String(E) });
      text(550, ziel + b + 14, `${name}: ${num(E, 1)} kWh`);
      y += b;
    });
  }
  // Balken: nutzbar gegen entwertet, zusammen immer gleich viel
  const nutz = [f.ein, f.ein - V1, f.rad, 0][k], weg = f.ein - nutz, S = 560 / f.ein;
  svg.appendChild(svgEl("rect", { x: 40, y: 346, width: F(nutz * S), height: 18, class: "eb-konto nutz", "data-rolle": "nutzbar", "data-wert": String(nutz) }));
  svg.appendChild(svgEl("rect", { x: F(40 + nutz * S), y: 346, width: F(weg * S), height: 18, class: "eb-konto innen", "data-rolle": "entwertet", "data-wert": String(weg) }));
  // Gerundet kann die Summe um 0,1 danebenliegen (11,9 + 27,7 statt 39,5): Dann steht das dabei.
  const glatt = Math.abs(runde(nutz, 1) + runde(weg, 1) - runde(f.ein, 1)) < 1e-6;
  text(320, 382, `noch nutzbar ${num(nutz, 1)} kWh, innere Energie der Umgebung ${num(weg, 1)} kWh, zusammen ${num(f.ein, 1)} kWh${glatt ? "" : " (gerundet)"}`);
  zeige("fl-mount", svg);
  setzeHtml("fl-bilanz", `Luft: 8 kWh · (${v} : 100)² ${gl(f.luft, 2)} kWh; an den Rädern: ${num(f.luft, 2)} + ${num(f.reifen, 1)} + ${num(f.bremsen, 1)} ${gl(f.rad, 2)} kWh<br>eingesetzt: ${num(f.rad, 2)} kWh : ${num(f.eta)} ${zeichen(f.ein, 1)} <span class="wa">${num(f.ein, 1)} kWh</span> (an den Rädern kommen ${num(f.eta * 100)} % an)<br>je Person: ${num(f.ein, 1)} kWh : ${p} ${zeichen(f.ein / p, 1)} <span class="wa">${num(f.ein / p, 1)} kWh</span>`);
  setzeText("fl-text", ["Noch ist nichts geschehen. Die ganze Energie ist gespeichert und nutzbar.",
    art === "benzin" ? "Der Motor ist eine thermische Maschine: Der größte Teil geht mit dem Abgas und dem Kühler als Wärme an die Umgebung." : "Beim Laden werden Kabel und Akku warm. Das meiste bleibt nutzbar.",
    "Was an den Rädern ankommt, treibt das Auto an.",
    "Das Auto steht wieder. Die ganze Energie steckt jetzt in der Umgebung: Luft, Reifen, Straße und Bremsen sind ein wenig wärmer. Verschwunden ist nichts, aber nutzen kann das niemand mehr."][k]);
}

// ================= 6. Stabhochsprung (optional) =================

const ST_M = 75, ST_H = 1;                               // Masse in kg, Höhe des Schwerpunkts beim Laufen in m
// Anteile der Energie aus dem Anlauf je Phase (Modell): Bewegung, Spannung; der Rest ist Lage- und innere Energie.
function renderStab() {
  const v = reglerZahl("st-v"), pct = reglerZahl("st-e"), W = reglerZahl("st-a"), k = reglerZahl("st-s");
  setzeText("st-v-anzeige", `v = ${num(v, 1)} m/s`); setzeText("st-e-anzeige", `${pct} %`); setzeText("st-a-anzeige", `${W} J`);
  setzeText("st-s-anzeige", ["Anlauf", "Stab gebogen", "über der Latte"][k]);
  const E = 0.5 * ST_M * v * v, verlust = E * (1 - pct / 100), am = E - verlust, hoch = am + W, h = ST_H + hoch / (ST_M * G);
  const z = [
    { bew: E, spann: 0, lage: 0, innen: 0 },
    { bew: 0.35 * am, spann: 0.5 * am, lage: 0.15 * am, innen: verlust },
    { bew: 0, spann: 0, lage: hoch, innen: verlust },
  ][k];
  const y = ST_H + z.lage / (ST_M * G);
  const svg = flaeche(640, 380, "Stabhochsprung mit Energiekonten");
  const boden = 330, P = 40;                               // 40 Bildpunkte je Meter
  svg.appendChild(svgEl("line", { x1: 40, x2: 330, y1: boden, y2: boden, class: "eb-boden" }));
  for (let i = 0; i <= 7; i++) {
    svg.appendChild(svgEl("line", { x1: 40, x2: 320, y1: boden - P * i, y2: boden - P * i, class: "eb-gitter", "data-hoehe": String(i) }));
    svg.appendChild(svgText(34, boden - P * i + 4, `${i} m`, { class: "eb-achsentext", "text-anchor": "end" }));
  }
  const xK = [90, 180, 250][k], yK = boden - P * y;
  svg.appendChild(svgEl("line", { x1: 250, x2: 250, y1: boden, y2: F(boden - P * h + 6), class: "eb-hilfe" }));
  // Der Stab: 5 m lang; gebogen als Bogen gleicher Länge ist nicht nötig — gezeichnet ist nur, dass er sich krümmt.
  if (k === 0) svg.appendChild(svgEl("line", { x1: F(xK), y1: F(yK), x2: F(xK + 120), y2: F(yK - 30), class: "eb-stab" }));
  if (k === 1) svg.appendChild(svgEl("path", { d: `M 236 ${boden} Q 262 ${boden - 110} ${F(xK + 6)} ${F(yK - 6)}`, class: "eb-stab" }));
  svg.appendChild(svgEl("circle", { cx: xK, cy: F(yK), r: 9, class: "eb-ball", "data-rolle": "schwerpunkt", "data-wert": String(y) }));
  if (k === 0) pfeil(svg, xK + 14, yK, xK + 14 + v * 7, yK, "blau");
  svg.appendChild(svgText(xK - (k === 0 ? 0 : 16), yK + (k === 0 ? 26 : -14), "Schwerpunkt", { class: "eb-klein eb-frei", "text-anchor": k === 0 ? "middle" : "end" }));
  if (k === 2) svg.appendChild(svgText(262, yK + 4, `${num(h, 2)} m`, { class: "eb-blau-text", "text-anchor": "start" }));
  diagramm(svg, { name: "konten", x0: 380, y0: 60, b: 240, h: 230, xmin: 0, xmax: 1, ymax: 5, ySchritt: 1, xName: "", yName: "Energie in kJ" });
  const kj = (x) => x / 1000;
  konten(svg, 392, 290, 44, 14, 46, kj(E), [
    { art: "bewegung", wert: kj(z.bew), name: "Bew.", text: num(kj(z.bew), 2) },
    { art: "spann", wert: kj(z.spann), name: "Spann.", text: num(kj(z.spann), 2) },
    { art: "lage", wert: kj(z.lage), name: "Lage", text: num(kj(z.lage), 2) },
    { art: "innen", wert: kj(z.innen), name: "innere", text: num(kj(z.innen), 2) },
  ]);
  zeige("st-mount", svg);
  setzeHtml("st-bilanz", `Anlauf: ½ · m · v² = ½ · ${ST_M} kg · (${num(v, 1)} m/s)² ${zeichen(E, 0)} <span class="wb">${num(E, 0)} J</span><br>davon kommen ${pct} % oben an: ${num(am, 0)} J; dazu die Arbeit der Arme: ${W} J<br>Lageenergie über der Latte: ${num(am, 0)} J + ${W} J ${zeichen(hoch, 0)} <span class="wc">${num(hoch, 0)} J</span><br>Der Schwerpunkt steigt um E : (m · g) ${gl(h - ST_H, 2)} m, von 1 m auf <span class="wc">${num(h, 2)} m</span>`);
  setzeText("st-text", ["Alle Energie steckt in der Bewegung. Beim Laufen ist der Schwerpunkt schon etwa 1 m hoch.",
    "Der Stab biegt sich und nimmt Energie auf wie eine Feder. Der Springer wird langsamer und steigt schon ein wenig.",
    W === 0 ? "Der Stab hat seine Energie zurückgegeben. Ohne Arbeit der Arme ist bei dieser Höhe Schluss." : "Der Stab hat sich gestreckt und den Springer gehoben. Zuletzt drückt er sich mit den Armen noch höher."][k]);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-mechanisch": {
    q: "Ein Roller fährt 10 km/h, dann 30 km/h. Wie ändert sich seine Bewegungsenergie?",
    options: ["Sie wird dreimal so groß.", "Sie wird sechsmal so groß.", "Sie wird neunmal so groß.", "Das hängt von der Masse ab."],
    correct: 2,
    explain: "Die Geschwindigkeit geht im Quadrat ein: dreifache Geschwindigkeit, 3² = 9-fache Energie. Die Masse bestimmt nur, wie viel Joule das sind.",
  },
  "quiz-konten": {
    q: "Zwei gleich gebaute Schlitten rutschen ohne Reibung denselben Hang hinab, einer trägt zwei Kinder, der andere eines. Wer ist unten schneller?",
    options: ["Beide sind gleich schnell.", "Der mit zwei Kindern, weil er mehr Lageenergie hat.", "Der mit einem Kind, weil er leichter ist.", "Das hängt davon ab, wie steil der Hang ist."],
    correct: 0,
    explain: "Der schwerere hat mehr Lageenergie, muss aber auch mehr Masse in Bewegung bringen. In m · g · h = ½ · m · v² fällt die Masse heraus. Auch die Steilheit spielt ohne Reibung keine Rolle, nur die Höhe.",
  },
  "quiz-spannenergie": {
    q: "Um eine Feder 5 cm zu spannen, braucht man 2 J. Wie viel Energie steckt in ihr, wenn sie 10 cm gespannt ist?",
    options: ["4 J", "2 J", "6 J", "8 J"],
    correct: 3,
    explain: "Doppelter Spannweg heißt auch doppelte Kraft am Ende. Das Dreieck wird doppelt so breit und doppelt so hoch, seine Fläche viermal so groß: 4 · 2 J = 8 J.",
  },
  "quiz-speicher": {
    q: "Ein E-Auto hat einen Akku mit 60 kWh. Wie viel wiegen die Zellen bei 0,2 kWh je Kilogramm?",
    options: ["12 kg", "300 kg", "60 kg", "1200 kg"],
    correct: 1,
    explain: "60 kWh : 0,2 kWh/kg = 300 kg. Dieselbe Energie steckt in 5 kg Benzin, aber ein Benzinmotor nutzt davon viel weniger als ein Elektromotor.",
  },
  "quiz-verbrauch": {
    q: "Thomas sagt: „Nach der Fahrt ist die Energie aus dem Tank verschwunden.“ Was stimmt?",
    options: ["Er hat recht, deshalb muss man tanken.", "Die Energie steckt jetzt im Auto, das ja weitergekommen ist.", "Sie ist als innere Energie in Luft, Straße und Abgas verteilt und kaum noch nutzbar.", "Ein Teil ist verschwunden, der Rest steckt in den Bremsen."],
    correct: 2,
    explain: "Energie bleibt erhalten. „Verbraucht“ heißt: entwertet. Verteilt auf die Umgebung lässt sie sich nicht mehr zum Fahren nutzen.",
  },
  "quiz-sport": {
    q: "Warum springt man mit einem Stab viel höher als ohne?",
    options: ["Der Stab macht Bewegungsenergie aus dem Anlauf zu Lageenergie.", "Der Stab ist eine Energiequelle.", "Mit Stab ist man leichter.", "Mit Stab läuft man schneller an."],
    correct: 0,
    explain: "Beim Hochsprung bleibt der größte Teil der Bewegungsenergie ungenutzt. Der Stab nimmt sie auf und gibt sie als Hub zurück. Eigene Energie hat er nicht.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["me-m", "me-f", "me-t"], renderBewegung);
an(["ko-h", "ko-r", "ko-m", "ko-x"], renderKonten);
an(["fe-d", "fe-s", "fe-m", "fe-p"], renderFeder);
an(["sp-was", "sp-m"], renderSpeicher);
an(["fl-w", "fl-v", "fl-p", "fl-s"], renderFluss);
an(["st-v", "st-e", "st-a", "st-s"], renderStab);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
