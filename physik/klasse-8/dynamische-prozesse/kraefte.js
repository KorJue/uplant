// Seite 2 „Wie Kräfte wirken“ der Einheit „Dynamische Prozesse“ (Physik, Klasse 8; Themenfeld 4, Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (und Thema 1):
//   1. Trägheit und Masse: der Ball im bremsenden Bus, von der Straße und vom Bus aus
//   2. Kräfte messen: Kraft als Pfeil, Newton als Einheit (festgelegt erst in 3), Hookesches Gesetz F = D · s
//   3. Kräfte ändern Bewegungen: F = m · a, damit 1 N = 1 kg · m/s²
//   4. Reibung: Haft-, Gleit- und Rollreibung, resultierende Kraft F − F_R mit a aus 3 (Reibungswerte gemessen —
//      die Gewichtskraft kommt erst in 5)
//   5. Gewichtskraft F_G = m · g, Masse überall gleich, g = 9,81 N/kg = 9,81 m/s² über F = m · a
//   6. Kräfte zusammensetzen: gleiche und entgegengesetzte Richtung, Parallelogramm (schräge Diagonale „gemessen“)
//   7. Wechselwirkungsprinzip: zwei Skater, gleich große Kräfte, verschiedene Beschleunigungen
//   8. Felder (Lehrplan TF 4): Stahlscheibe am Magneten, Gravitationsfeld der Erde mit g aus 5 als Stärke; Kräftepaare aus 7
// Die Übungsaufgaben stehen in kraefte-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zwei, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { ORTSFAKTOR, ORTSNAME, runde, bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, feder, wagen, strecke, skala } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./kraefte-aufgaben.js?v=2";

// Ein Name mit tiefgestelltem Index in einer Zeichnung („F“ mit „res“).
function name(svg, x, y, haupt, index, klasse, anker = "middle") {
  const t = svgText(x, y, haupt, { class: klasse, "text-anchor": anker });
  if (index) { const ts = svgEl("tspan", { dy: 3, "font-size": 9 }); ts.textContent = index; t.appendChild(ts); }
  svg.appendChild(t);
}

// ================= 1. Trägheit =================

// Der Bus bremst von 8 m/s gleichmäßig in 2 s bis zum Stillstand. Orte von der Straße aus: Der Ball startet bei 0 m,
// die Vorderwand des 12 m langen Busses bei 10 m.
const V_BUS = 8, A_BUS = 4, BUS_LAENGE = 12, ABSTAND0 = 10;
export const vorderwand = (t) => ABSTAND0 + V_BUS * t - 0.5 * A_BUS * t * t;
export const ballOrt = (t) => V_BUS * t;

function renderTraegheit() {
  const t = Math.round(reglerZahl("tr-t") * 10) / 10, sicht = wahl("tr-sicht");
  setzeText("tr-t-anzeige", `${num(t, 1)} s`);
  const vorn = vorderwand(t), ball = ballOrt(t), abstand = vorn - ball, vBus = V_BUS - A_BUS * t;
  const svg = flaeche(600, 210, "Ein Ball im bremsenden Bus");
  // Von der Straße aus bewegen sich Bus und Ball; aus dem Bus gesehen steht der Bus, und der Ball rollt nach vorn.
  const busVorn = sicht === "strasse" ? vorn : ABSTAND0;
  const ballZeig = sicht === "strasse" ? ball : ABSTAND0 - abstand;
  svg.appendChild(svgEl("rect", { x: 20, y: 120, width: 560, height: 10, class: "dp-strasse" }));
  const st = strecke(svg, sicht === "strasse" ? "strasse" : "bus", { x0: 30, x1: 570, y: 130, von: -2, bis: 22, schritt: 2, beschriftung: 4, einheit: "m" });
  const X = st.X;
  // Wo der Ball alle 0,5 s war (blau) und wo die Vorderwand war (orange).
  for (let k = 0; k * 0.5 <= t + 1e-9; k++) {
    const tk = k * 0.5;
    const b = sicht === "strasse" ? ballOrt(tk) : ABSTAND0 - (vorderwand(tk) - ballOrt(tk));
    st.g.appendChild(svgEl("circle", { cx: X(b).toFixed(2), cy: 162, r: 3.5, class: "dp-spur", "data-rolle": "spur-ball", "data-t": String(tk) }));
    if (sicht === "strasse") st.g.appendChild(svgEl("rect", { x: (X(vorderwand(tk)) - 3).toFixed(2), y: 170, width: 6, height: 6, class: "dp-koerper orange", "data-rolle": "spur-bus", "data-t": String(tk) }));
  }
  svg.appendChild(svgText(30, 186, sicht === "strasse" ? "Ball alle 0,5 s (Kreise), Vorderwand des Busses alle 0,5 s (Quadrate)" : "Ball alle 0,5 s, im Bus gemessen", { class: "dp-klein", "text-anchor": "start" }));
  // Der Bus: Kasten mit Fenstern, Vorderwand als eigene Linie für die Prüfung.
  const x1 = X(busVorn - BUS_LAENGE), x2 = X(busVorn);
  svg.appendChild(svgEl("rect", { x: x1.toFixed(2), y: 40, width: (x2 - x1).toFixed(2), height: 74, rx: 8, class: "dp-koerper grau" }));
  for (let i = 0; i < 5; i++) svg.appendChild(svgEl("rect", { x: (x1 + 14 + i * 52).toFixed(2), y: 50, width: 40, height: 24, rx: 3, class: "dp-feld" }));
  for (const dx of [40, x2 - x1 - 40]) svg.appendChild(svgEl("circle", { cx: (x1 + dx).toFixed(2), cy: 114, r: 9, class: "dp-rad" }));
  svg.appendChild(svgEl("line", { x1: x2.toFixed(2), x2: x2.toFixed(2), y1: 40, y2: 114, class: "dp-mitte", "data-rolle": "vorderwand" }));
  svg.appendChild(svgEl("circle", { cx: X(ballZeig).toFixed(2), cy: 94, r: 8, class: "dp-punkt blau", "data-rolle": "ball" }));
  zeige("tr-mount", svg);
  if (sicht === "strasse") {
    setzeHtml("tr-bilanz",
      `Bus: v = ${num(V_BUS)} m/s − ${num(A_BUS)} m/s² · ${num(t, 1)} s = <strong data-rolle="vbus">${num(vBus, 2)}</strong> m/s, Vorderwand bei <strong data-rolle="vorn">${num(vorn, 2)}</strong> m (gemessen)<br>` +
      `Ball: v = 8 m/s bleibt, s = 8 m/s · ${num(t, 1)} s = <strong data-rolle="ball">${num(ball, 2)}</strong> m<br>` +
      `Abstand Ball – Vorderwand: ${num(vorn, 2)} m − ${num(ball, 2)} m = <strong data-rolle="abstand">${num(abstand, 2)}</strong> m`);
  } else {
    setzeHtml("tr-bilanz",
      `Im Bus gemessen: Der Ball ist <strong data-rolle="gerollt">${num(ABSTAND0 - abstand, 2)}</strong> m nach vorn gerollt, ` +
      `Abstand zur Vorderwand <strong data-rolle="abstand">${num(abstand, 2)}</strong> m<br>` +
      `Von der Straße aus: Bus ${num(vorn - ABSTAND0, 2)} m weit, Ball ${num(ball, 2)} m weit — der Ball hat nur nicht mitgebremst.`);
  }
  setzeText("tr-text", t === 0
    ? "Der Bus beginnt zu bremsen. Zieh am Regler „Zeit t“ und vergleiche beide Sichten."
    : sicht === "strasse"
      ? `Von der Straße aus: Der Ball rollt gleichförmig weiter — die blauen Marken haben gleiche Abstände. Die Vorderwand wird langsamer, ihre Marken rücken zusammen. Der Ball holt sie ein: noch ${num(abstand, 2)} m.`
      : `Aus dem Bus gesehen rollt der Ball immer schneller nach vorn, als würde er gezogen. Eine solche Kraft gibt es nicht: Der Bus bremst, der Ball nicht.`);
}

// ================= 2. Kräfte messen =================

const FEDER = { weich: 0.5, hart: 2 };      // Federkonstante in N/cm
const PX_CM = 18, L0 = 60;                  // Bildpunkte je cm Verlängerung, Länge der ungedehnten Feder

function renderKraftMessen() {
  const F = reglerZahl("km-f"), art = wahl("km-feder"), D = FEDER[art], s = F / D;
  setzeText("km-f-anzeige", `${num(F, 2)} N`);
  const svg = flaeche(600, 340, "Federkraftmesser und Hookesches Gesetz");
  svg.appendChild(svgEl("rect", { x: 60, y: 14, width: 120, height: 10, class: "dp-koerper grau" }));
  const oben = 24, ende = oben + L0 + s * PX_CM;
  feder(svg, 110, oben, ende, { "data-rolle": "feder" });
  svg.appendChild(svgEl("line", { x1: 98, x2: 122, y1: ende.toFixed(2), y2: ende.toFixed(2), class: "dp-mitte", "data-rolle": "federende" }));
  skala(svg, "lineal", { x: 150, y0: oben + L0, y1: oben + L0 + 10 * PX_CM, bis: 10, schritt: 1, beschriftung: 2, einheit: "cm" });
  pfeil(svg, 110, ende, 110, ende + 12 * F, "rot", { "data-rolle": "kraft" });
  if (F > 0) name(svg, 96, ende + 6 * F + 4, "F", "", "dp-rot-text", "end");
  svg.appendChild(svgText(110, 334, art === "weich" ? "weiche Feder" : "harte Feder", { class: "dp-klein" }));
  const d = diagramm(svg, { name: "hooke", x0: 260, y0: 30, b: 310, h: 240, xmin: 0, xmax: 10, ymin: 0, ymax: 5, xSchritt: 1, ySchritt: 1, xStellen: 0, yStellen: 0, xName: "s in cm", yName: "F in N" });
  for (const [k, Dk] of Object.entries(FEDER)) {
    linienzug(d, [[0, 0], [5 / Dk, 5]], { class: k === art ? "dp-kurve" : "dp-kurve blass", "data-rolle": `gerade-${k}` });
    // Die Namen stehen neben der Geraden bei F = 4 N: oben am Ende läge der Punkt der weichen Feder darauf.
    d.g.appendChild(svgText(d.X(4 / Dk) + (k === "hart" ? -8 : 8), d.Y(4) + (k === "hart" ? 0 : 14), k === "hart" ? "hart" : "weich", { class: "dp-klein", "text-anchor": k === "hart" ? "end" : "start" }));
  }
  punkt(d, s, F, "dp-punkt", { "data-rolle": "jetzt" });
  zeige("km-mount", svg);
  setzeHtml("km-bilanz",
    `Federkonstante der ${art === "weich" ? "weichen" : "harten"} Feder: D = <strong data-rolle="d">${num(D, 1)}</strong> N/cm<br>` +
    `Verlängerung: s = ${bruch("F", "D")} = ${bruch(num(F, 2) + " N", num(D, 1) + " N/cm")} = <strong data-rolle="s">${num(s, 3)}</strong> cm` +
    (F > 0 ? `<br>Probe: ${bruch("F", "s")} = ${bruch(num(F, 2) + " N", num(s, 3) + " cm")} = ${num(F / s, 1)} N/cm — bei jeder Kraft gleich` : ""));
  setzeText("km-text", F === 0
    ? "Ohne Kraft hat die Feder ihre ursprüngliche Länge. Zieh am Regler."
    : `Mit ${num(F, 2)} N wird die ${art === "weich" ? "weiche" : "harte"} Feder ${num(s, 3)} cm länger. Doppelte Kraft, doppelte Verlängerung — der Punkt wandert auf einer Geraden durch den Ursprung. ${art === "weich" ? "Die harte Feder dehnt sich bei derselben Kraft nur ein Viertel so weit." : "Die weiche Feder dehnt sich bei derselben Kraft viermal so weit."}`);
}

// ================= 3. Kraft und Beschleunigung =================

function renderKraftBewegung() {
  const F = reglerZahl("fm-f"), m = reglerZahl("fm-m"), t = reglerZahl("fm-t");
  setzeText("fm-f-anzeige", `${num(F, 1)} N`);
  setzeText("fm-m-anzeige", `${num(m, 1)} kg`);
  setzeText("fm-t-anzeige", `${num(t, 2)} s`);
  const a = F / m, v = a * t, s = 0.5 * a * t * t;
  const svg = flaeche(600, 350, "Kraft, Masse und Beschleunigung");
  svg.appendChild(svgEl("rect", { x: 30, y: 62, width: 480, height: 8, class: "dp-strasse" }));
  // Die Fahrbahn endet bei 500 Bildpunkten: Rechts davon braucht der Kraftpfeil (bis 60 Bildpunkte) noch Platz.
  const st = strecke(svg, "fahrbahn", { x0: 40, x1: 500, y: 70, bis: 16, schritt: 1, beschriftung: 4, einheit: "m" });
  for (let k = 0; k * 0.5 <= t + 1e-9; k++) {
    const tk = k * 0.5;
    st.g.appendChild(svgEl("circle", { cx: st.X(0.5 * a * tk * tk).toFixed(2), cy: 96, r: 3.5, class: "dp-spur", "data-rolle": "spur", "data-t": String(tk) }));
  }
  // Der Wagen wird mit der Masse breiter, damit „schwer“ auch zu sehen ist; die Vorderkante ist der Ort.
  const breite = 22 + 6 * m, xv = st.X(s);
  wagen(svg, xv - breite, 62, breite, 16, "dp-koerper");
  st.g.appendChild(svgEl("line", { x1: xv.toFixed(2), x2: xv.toFixed(2), y1: 30, y2: 74, class: "dp-mitte", "data-rolle": "ort" }));
  pfeil(svg, xv, 44, xv + 15 * F, 44, "rot", { "data-rolle": "kraft" });
  if (F > 0) name(svg, xv + 15 * F + 6, 48, "F", "", "dp-rot-text", "start");

  const dv = diagramm(svg, { name: "zeit-geschwindigkeit", x0: 50, y0: 136, b: 220, h: 170, xmin: 0, xmax: 2, ymin: 0, ymax: 16, xSchritt: 0.5, ySchritt: 4, xStellen: 1, yStellen: 0, xName: "t in s", yName: "v in m/s" });
  linienzug(dv, [[0, 0], [2, 2 * a]], { class: "dp-kurve blass", "data-rolle": "gerade-ganz" });
  if (t > 0) linienzug(dv, [[0, 0], [t, v]], { class: "dp-kurve", "data-rolle": "gerade" });
  punkt(dv, t, v, "dp-punkt", { "data-rolle": "jetzt" });
  const da = diagramm(svg, { name: "kraft-beschleunigung", x0: 350, y0: 136, b: 220, h: 170, xmin: 0, xmax: 4, ymin: 0, ymax: 8, xSchritt: 1, ySchritt: 2, xStellen: 0, yStellen: 0, xName: "F in N", yName: "a in m/s²" });
  linienzug(da, [[0, 0], [4, 4 / m]], { class: "dp-kurve", "data-rolle": "gerade" });
  punkt(da, F, a, "dp-punkt", { "data-rolle": "jetzt" });
  da.g.appendChild(svgText(da.X(0) + 8, da.Y(8) + 12, `Gerade für m = ${num(m, 1)} kg`, { class: "dp-klein", "text-anchor": "start" }));
  zeige("fm-mount", svg);
  setzeHtml("fm-bilanz",
    `a = ${bruch("F", "m")} = ${bruch(num(F, 1) + " N", num(m, 1) + " kg")} ${zeichen(a, 4)} <strong data-rolle="a">${num(a, 4)}</strong> m/s²<br>` +
    `nach ${num(t, 2)} s: v = a · t ${zeichen(v, 4)} <strong data-rolle="v">${num(v, 4)}</strong> m/s, s = ½ · a · t² ${zeichen(s, 4)} <strong data-rolle="s">${num(s, 4)}</strong> m<br>` +
    `Probe: m · a = ${num(m, 1)} kg · ${num(a, 4)} m/s² ${zeichen(m * a, 4)} ${num(m * a, 4)} kg · m/s² = ${num(F, 1)} N`);
  setzeText("fm-text", F === 0
    ? "Ohne Kraft bleibt der Wagen stehen — das Trägheitsgesetz aus Abschnitt 1."
    : `Die Kraft ${num(F, 1)} N beschleunigt ${num(m, 1)} kg mit ${num(a, 3)} m/s². Doppelte Kraft: doppelte Beschleunigung. Doppelte Masse: halbe Beschleunigung — die Gerade rechts wird flacher.`);
}

// ================= 4. Reibung =================

// Gemessene Reibungskräfte für die 4-kg-Kiste: Haftreibung höchstens, Gleit- bzw. Rollreibung.
const REIBUNG = { boden: { haft: 16, gleit: 10, name: "Gleitreibung" }, rollen: { haft: 1.5, gleit: 1, name: "Rollreibung" } };
const M_KISTE = 4;
export function reibung(F, art) {
  const r = REIBUNG[art];
  return F <= r.haft ? { bewegt: false, FR: F, Fres: 0, a: 0 } : { bewegt: true, FR: r.gleit, Fres: F - r.gleit, a: (F - r.gleit) / M_KISTE };
}

function renderReibung() {
  const F = reglerZahl("rb-f"), art = wahl("rb-art"), r = REIBUNG[art], z = reibung(F, art);
  setzeText("rb-f-anzeige", `${num(F)} N`);
  const svg = flaeche(600, 400, "Reibungskräfte");
  svg.appendChild(svgEl("line", { x1: 20, x2: 580, y1: 150, y2: 150, class: "dp-boden" }));
  const kx = 200, kb = 90, unten = art === "rollen" ? 136 : 150;
  svg.appendChild(svgEl("rect", { x: kx, y: unten - 64, width: kb, height: 64, class: "dp-koerper orange", "data-rolle": "kiste" }));
  if (art === "rollen") for (const dx of [16, kb - 16]) svg.appendChild(svgEl("circle", { cx: kx + dx, cy: 143, r: 7, class: "dp-rad" }));
  svg.appendChild(svgText(kx + kb / 2, unten - 28, "4 kg", { class: "dp-text" }));
  const K = 8;                               // Bildpunkte je Newton
  pfeil(svg, kx + kb, unten - 32, kx + kb + K * F, unten - 32, "rot", { "data-rolle": "zug" });
  if (F > 0) name(svg, kx + kb + K * F + 6, unten - 28, "F", "", "dp-rot-text", "start");
  pfeil(svg, kx, unten - 8, kx - K * z.FR, unten - 8, "violett", { "data-rolle": "reibung" });
  if (z.FR > 0) name(svg, kx - K * z.FR - 6, unten - 4, "F", "R", "dp-violett-text", "end");
  pfeil(svg, kx + kb / 2, unten - 78, kx + kb / 2 + K * z.Fres, unten - 78, "gruen", { "data-rolle": "resultierend" });
  name(svg, kx + kb / 2 + K * z.Fres + 6, unten - 74, "F", z.Fres > 0 ? "res" : "res = 0", "dp-gruen-text", "start");
  svg.appendChild(svgText(560, 30, z.bewegt ? (art === "rollen" ? "rollt" : "rutscht") : "haftet", { class: z.bewegt ? "dp-gruen-text" : "dp-violett-text", "text-anchor": "end" }));
  const d = diagramm(svg, { name: "reibung", x0: 70, y0: 196, b: 480, h: 150, xmin: 0, xmax: 24, ymin: 0, ymax: 20, xSchritt: 2, ySchritt: 4, xStellen: 0, yStellen: 0, xName: "Zugkraft F in N", yName: "Reibungskraft in N" });
  linienzug(d, [[0, 0], [r.haft, r.haft]], { class: "dp-kurve", "data-rolle": "haft" });
  linienzug(d, [[r.haft, r.haft], [r.haft, r.gleit]], { class: "dp-kurve blass", "data-rolle": "sprung" });
  linienzug(d, [[r.haft, r.gleit], [24, r.gleit]], { class: "dp-kurve", "data-rolle": "gleit" });
  punkt(d, F, z.FR, "dp-punkt", { "data-rolle": "jetzt" });
  zeige("rb-mount", svg);
  setzeHtml("rb-bilanz", z.bewegt
    ? `F = ${num(F)} N ist größer als die größte Haftreibung ${num(r.haft, 1)} N: Die Kiste ${art === "rollen" ? "rollt" : "rutscht"}.<br>` +
      `${r.name}: F<sub>R</sub> = <strong data-rolle="fr">${num(z.FR, 1)}</strong> N &nbsp; F<sub>res</sub> = ${num(F)} N − ${num(z.FR, 1)} N = <strong data-rolle="fres">${num(z.Fres, 1)}</strong> N<br>` +
      `a = ${bruch("F<sub>res</sub>", "m")} = ${bruch(num(z.Fres, 1) + " N", "4 kg")} = <strong data-rolle="a">${num(z.a, 3)}</strong> m/s²`
    : `F = ${num(F)} N ist höchstens so groß wie die größte Haftreibung ${num(r.haft, 1)} N: Die Kiste haftet.<br>` +
      `Haftreibung: F<sub>R</sub> = F = <strong data-rolle="fr">${num(z.FR, 1)}</strong> N &nbsp; F<sub>res</sub> = <strong data-rolle="fres">0</strong> N, a = <strong data-rolle="a">0</strong> m/s²`);
  setzeText("rb-text", z.bewegt
    ? `Die ${art === "rollen" ? "Rollreibung" : "Gleitreibung"} bremst mit ${num(z.FR, 1)} N; die übrigen ${num(z.Fres, 1)} N beschleunigen die Kiste.`
    : F === 0 ? "Niemand zieht — es wirkt auch keine Reibung." : `Die Haftreibung hält genau dagegen: ${num(F)} N nach hinten. Mehr wird sie erst, wenn Michael stärker zieht — bis ${num(r.haft, 1)} N.`);
}

// ================= 5. Gewichtskraft =================

const SKALA_MAX = { erde: 200, mond: 40, mars: 80, jupiter: 500 };   // Endwert des Kraftmessers je Ort, in N

function renderGewichtskraft() {
  const m = reglerZahl("gk-m"), ort = wahl("gk-ort"), g = ORTSFAKTOR[ort], FG = m * g;
  setzeText("gk-m-anzeige", `${num(m, 1)} kg`);
  const svg = flaeche(600, 336, "Gewichtskraft und Masse an verschiedenen Orten");
  // Balkenwaage: Sie vergleicht Massen und steht überall im Gleichgewicht — links der Körper, rechts die Wägestücke.
  svg.appendChild(svgEl("line", { x1: 110, x2: 110, y1: 70, y2: 230, class: "dp-boden" }));
  svg.appendChild(svgEl("line", { x1: 40, x2: 180, y1: 70, y2: 70, class: "dp-boden", "data-rolle": "waagebalken" }));
  for (const x of [40, 180]) svg.appendChild(svgEl("line", { x1: x, x2: x, y1: 70, y2: 120, class: "dp-seil" }));
  const kant = 14 + 1.6 * m;
  svg.appendChild(svgEl("rect", { x: 40 - kant / 2, y: 120, width: kant, height: kant, class: "dp-koerper orange" }));
  svg.appendChild(svgEl("rect", { x: 180 - kant / 2, y: 120, width: kant, height: kant, class: "dp-koerper grau" }));
  svg.appendChild(svgText(110, 252, `Balkenwaage: m = ${num(m, 1)} kg`, { class: "dp-text" }));
  svg.appendChild(svgText(110, 268, "(überall im Gleichgewicht)", { class: "dp-klein" }));
  // Federkraftmesser mit einer Skala bis SKALA_MAX in N.
  const max = SKALA_MAX[ort], oben = 40, laenge = 200, ende = oben + 20 + (FG / max) * laenge;
  svg.appendChild(svgEl("rect", { x: 236, y: 26, width: 48, height: 10, class: "dp-koerper grau" }));
  feder(svg, 260, oben - 4, ende, { "data-rolle": "feder" });
  skala(svg, "kraftmesser", { x: 300, y0: oben + 20, y1: oben + 20 + laenge, bis: max, schritt: max / 10, beschriftung: max / 5, einheit: "N" });
  svg.appendChild(svgEl("line", { x1: 248, x2: 272, y1: ende.toFixed(2), y2: ende.toFixed(2), class: "dp-mitte", "data-rolle": "federende" }));
  svg.appendChild(svgEl("rect", { x: 260 - kant / 2, y: ende + 2, width: kant, height: kant, class: "dp-koerper orange" }));
  svg.appendChild(svgText(266, 324, `${ORTSNAME[ort]}: ${num(FG, 2)} N`, { class: "dp-text" }));
  const d = diagramm(svg, { name: "gewichtskraft", x0: 390, y0: 40, b: 160, h: 230, xmin: 0, xmax: 20, ymin: 0, ymax: 500, xSchritt: 5, ySchritt: 100, xStellen: 0, yStellen: 0, xName: "m in kg", yName: "Gewichtskraft in N" });
  for (const [k, gk] of Object.entries(ORTSFAKTOR)) {
    linienzug(d, [[0, 0], [20, 20 * gk]], { class: k === ort ? "dp-kurve" : "dp-kurve blass", "data-rolle": `gerade-${k}` });
  }
  d.g.appendChild(svgText(d.X(20) - 2, d.Y(20 * ORTSFAKTOR.jupiter) + 14, "Jupiter", { class: "dp-klein", "text-anchor": "end" }));
  d.g.appendChild(svgText(d.X(20) + 3, d.Y(20 * ORTSFAKTOR.erde) + 4, "Erde", { class: "dp-klein", "text-anchor": "start" }));
  d.g.appendChild(svgText(d.X(20) + 3, d.Y(20 * ORTSFAKTOR.mars) + 4, "Mars", { class: "dp-klein", "text-anchor": "start" }));
  d.g.appendChild(svgText(d.X(20) + 8, d.Y(20 * ORTSFAKTOR.mond) + 2, "Mond", { class: "dp-klein", "text-anchor": "start" }));
  punkt(d, m, FG, "dp-punkt", { "data-rolle": "jetzt" });
  zeige("gk-mount", svg);
  setzeHtml("gk-bilanz",
    `${ORTSNAME[ort]}: g = <strong data-rolle="g">${num(g, 2)}</strong> N/kg &nbsp; F<sub>G</sub> = m · g = ${num(m, 1)} kg · ${num(g, 2)} N/kg = <strong data-rolle="fg">${num(FG, 3)}</strong> N<br>` +
    `Masse: <strong data-rolle="m">${num(m, 1)}</strong> kg — an jedem Ort gleich` + (ort === "erde" ? "" : `; auf der Erde wäre F<sub>G</sub> = ${num(m * ORTSFAKTOR.erde, 3)} N`) + `<br>` +
    `frei fallend: a = ${bruch("F<sub>G</sub>", "m")} = g = ${num(g, 2)} m/s²`);
  setzeText("gk-text", `${ORTSNAME[ort]}: Der Körper zieht mit ${num(FG, 2)} N am Kraftmesser. Die Balkenwaage zeigt überall ${num(m, 1)} kg — sie vergleicht mit Wägestücken, auf die derselbe Ortsfaktor wirkt.`);
}

// ================= 6. Kräfte zusammensetzen =================

const K_KRAFT = 1.6;                       // Bildpunkte je Newton; ein Kästchen sind 20 N = 32 Bildpunkte
const PK = { x: 220, y: 220 };
export function kraftSumme(F1, F2, grad) {
  const w = (grad * Math.PI) / 180;
  return { x: F1 + F2 * Math.cos(w), y: F2 * Math.sin(w) };
}

function renderKraefteAddieren() {
  const F1 = reglerZahl("ka-f1"), F2 = reglerZahl("ka-f2"), grad = reglerZahl("ka-w");
  setzeText("ka-f1-anzeige", `${num(F1)} N`);
  setzeText("ka-f2-anzeige", `${num(F2)} N`);
  setzeText("ka-w-anzeige", `${grad}°`);
  const w = (grad * Math.PI) / 180, sum = kraftSumme(F1, F2, grad), Fres = Math.hypot(sum.x, sum.y);
  const svg = flaeche(600, 290, "Kräfteparallelogramm");
  const Q = 20 * K_KRAFT;
  for (let i = -5; i <= 10; i++) svg.appendChild(svgEl("line", { x1: PK.x + i * Q, x2: PK.x + i * Q, y1: PK.y - 5 * Q, y2: PK.y + 1.5 * Q, class: "dp-gitter" }));
  for (let j = -5; j <= 1; j++) svg.appendChild(svgEl("line", { x1: PK.x - 5 * Q, x2: PK.x + 10 * Q, y1: PK.y + j * Q, y2: PK.y + j * Q, class: "dp-gitter" }));
  svg.appendChild(svgText(PK.x - 5 * Q, 284, "1 Kästchen ≙ 20 N", { class: "dp-klein", "text-anchor": "start" }));
  svg.appendChild(svgEl("rect", { x: PK.x - 22, y: PK.y - 9, width: 26, height: 18, rx: 4, class: "dp-koerper grau" }));
  // Auf einer Linie (0° und 180°) stehen F₂ 16 Bildpunkte unter, F_res 16 Bildpunkte über F₁ — sonst verdeckten sich die
  // Pfeile. Sonst beginnen alle drei am Schlitten.
  const kette = grad === 0 || grad === 180;
  const y2 = kette ? PK.y + 16 : PK.y, yr = kette ? PK.y - 16 : PK.y;
  const E1 = { x: PK.x + F1 * K_KRAFT, y: PK.y }, E2 = { x: PK.x + F2 * K_KRAFT * Math.cos(w), y: y2 - F2 * K_KRAFT * Math.sin(w) };
  const ER = { x: PK.x + sum.x * K_KRAFT, y: yr - sum.y * K_KRAFT };
  if (!kette) {
    svg.appendChild(svgEl("line", { x1: E1.x.toFixed(2), y1: E1.y.toFixed(2), x2: ER.x.toFixed(2), y2: ER.y.toFixed(2), class: "dp-hilfe", "data-rolle": "parallele-2" }));
    svg.appendChild(svgEl("line", { x1: E2.x.toFixed(2), y1: E2.y.toFixed(2), x2: ER.x.toFixed(2), y2: ER.y.toFixed(2), class: "dp-hilfe", "data-rolle": "parallele-1" }));
  }
  pfeil(svg, PK.x, PK.y, E1.x, E1.y, "rot", { "data-rolle": "f1" });
  pfeil(svg, PK.x, y2, E2.x, E2.y, "orange", { "data-rolle": "f2" });
  pfeil(svg, PK.x, yr, ER.x, ER.y, "gruen", { "data-rolle": "fres" });
  if (kette) {
    name(svg, E1.x + 8, PK.y + 4, "F", "1", "dp-rot-text", "start");
    name(svg, grad === 0 ? E2.x + 8 : E2.x - 8, y2 + 4, "F", "2", "dp-orange-text", grad === 0 ? "start" : "end");
    if (Fres > 0) name(svg, ER.x + (sum.x >= 0 ? 8 : -8), yr + 4, "F", "res", "dp-gruen-text", sum.x >= 0 ? "start" : "end");
  } else {
    name(svg, E1.x + 8, E1.y + 16, "F", "1", "dp-rot-text", "start");
    name(svg, E2.x + (Math.cos(w) >= 0 ? -10 : -8), E2.y - 6, "F", "2", "dp-orange-text", "end");
    name(svg, ER.x + 8, ER.y - 4, "F", "res", "dp-gruen-text", "start");
  }
  zeige("ka-mount", svg);
  let zeile;
  if (grad === 0) zeile = `gleiche Richtung: F<sub>res</sub> = F<sub>1</sub> + F<sub>2</sub> = ${num(F1)} N + ${num(F2)} N = <strong data-rolle="fres">${num(Fres)}</strong> N`;
  else if (grad === 180) zeile = F1 === F2
    ? `entgegengesetzt und gleich groß: F<sub>res</sub> = <strong data-rolle="fres">0</strong> N — Kräftegleichgewicht`
    : `entgegengesetzt: F<sub>res</sub> = ${num(Math.max(F1, F2))} N − ${num(Math.min(F1, F2))} N = <strong data-rolle="fres">${num(Fres)}</strong> N in Richtung von F<sub>${F1 > F2 ? 1 : 2}</sub>`;
  else zeile = `Diagonale gemessen: etwa ${num(Fres / 20, 1)} Kästchen, also F<sub>res</sub> ≈ <strong data-rolle="fres">${num(Fres, 0)}</strong> N — weniger als ${num(F1 + F2)} N`;
  setzeHtml("ka-bilanz", `F<sub>1</sub> = ${num(F1)} N, F<sub>2</sub> = ${num(F2)} N, Winkel zwischen den Seilen ${grad}°<br>${zeile}`);
  setzeText("ka-text", grad === 0 ? "Beide ziehen in dieselbe Richtung: Die Kräfte addieren sich."
    : grad === 180 ? (F1 === F2 ? "Gleich stark in entgegengesetzte Richtungen: Der Schlitten bleibt in Ruhe oder gleitet gleichförmig weiter." : "Entgegengesetzt: Die kleinere Kraft wird von der größeren abgezogen.")
      : "Die Pfeile von F₁ und F₂ bilden zwei Seiten eines Parallelogramms; seine Diagonale vom Schlitten aus ist die resultierende Kraft. Je größer der Winkel, desto kürzer wird sie.");
}

// ================= 7. Wechselwirkung =================

const STOSS = 0.5;                         // so lange drücken die beiden gegeneinander, in s
export function skaterOrt(F, m, t) {
  const a = F / m;
  return t <= STOSS ? 0.5 * a * t * t : 0.5 * a * STOSS * STOSS + a * STOSS * (t - STOSS);
}

function person(svg, x, unten, klasse, rolle) {
  // Ein Skater: Brett mit Rollen, Körper als Rechteck, Kopf.
  svg.appendChild(svgEl("rect", { x: (x - 18).toFixed(2), y: unten - 10, width: 36, height: 5, rx: 2, class: "dp-koerper grau" }));
  for (const dx of [-12, 12]) svg.appendChild(svgEl("circle", { cx: (x + dx).toFixed(2), cy: unten - 3, r: 3, class: "dp-rad" }));
  svg.appendChild(svgEl("rect", { x: (x - 9).toFixed(2), y: unten - 62, width: 18, height: 50, rx: 6, class: klasse, "data-rolle": rolle }));
  svg.appendChild(svgEl("circle", { cx: x.toFixed(2), cy: unten - 72, r: 9, class: klasse }));
}

function renderWechselwirkung() {
  const m1 = reglerZahl("ww-m1"), m2 = reglerZahl("ww-m2"), F = reglerZahl("ww-f"), t = reglerZahl("ww-t");
  setzeText("ww-m1-anzeige", `${num(m1)} kg`);
  setzeText("ww-m2-anzeige", `${num(m2)} kg`);
  setzeText("ww-f-anzeige", `${num(F)} N`);
  setzeText("ww-t-anzeige", `${num(t, 2)} s`);
  const a1 = F / m1, a2 = F / m2, v1 = a1 * STOSS, v2 = a2 * STOSS;
  const s1 = skaterOrt(F, m1, t), s2 = skaterOrt(F, m2, t);
  const vt1 = t <= STOSS ? a1 * t : v1, vt2 = t <= STOSS ? a2 * t : v2;
  const svg = flaeche(600, 230, "Zwei Skater stoßen sich ab");
  svg.appendChild(svgEl("rect", { x: 20, y: 150, width: 560, height: 6, class: "dp-strasse" }));
  const st = strecke(svg, "boden", { x0: 90, x1: 510, y: 156, von: -14, bis: 14, schritt: 1, beschriftung: 4, einheit: "m" });
  // Die beiden berühren sich am Anfang bei 0 m mit den Händen; jeder steht 14 Bildpunkte neben der Mitte.
  const x1 = st.X(-s1) - 14, x2 = st.X(s2) + 14;
  person(svg, x1, 150, "dp-koerper", "simone");
  person(svg, x2, 150, "dp-koerper", "thomas");
  st.g.appendChild(svgEl("line", { x1: st.X(-s1).toFixed(2), x2: st.X(-s1).toFixed(2), y1: 70, y2: 160, class: "dp-hilfe", "data-rolle": "ort-simone" }));
  st.g.appendChild(svgEl("line", { x1: st.X(s2).toFixed(2), x2: st.X(s2).toFixed(2), y1: 70, y2: 160, class: "dp-hilfe", "data-rolle": "ort-thomas" }));
  // Die Namen nach außen, sonst lägen sie am Anfang übereinander.
  name(svg, x1 - 14, 200, "Simone", "", "dp-violett-text", "end");
  name(svg, x2 + 14, 200, "Thomas", "", "dp-blau-text", "start");
  // Während des Abstoßens: gleich große Kraftpfeile, jeder am anderen Körper (0,4 Bildpunkte je Newton).
  if (t <= STOSS) {
    // Die Pfeile beginnen am Rücken (10 Bildpunkte neben der Mitte), damit sie den Körper nicht durchstreichen.
    pfeil(svg, x1 - 10, 96, x1 - 10 - 0.4 * F, 96, "rot", { "data-rolle": "kraft-auf-simone" });
    pfeil(svg, x2 + 10, 96, x2 + 10 + 0.4 * F, 96, "rot", { "data-rolle": "kraft-auf-thomas" });
    name(svg, x1 - 14 - 0.4 * F, 92, "F", "", "dp-rot-text", "end");
    name(svg, x2 + 14 + 0.4 * F, 92, "F", "", "dp-rot-text", "start");
  }
  // Geschwindigkeiten: 12 Bildpunkte je m/s — bei 5 m/s reicht Simones Pfeil sonst über den Rand. Das „v“ steht
  // über der Pfeilmitte, weil außen kein Platz bleibt.
  pfeil(svg, x1 - 10, 52, x1 - 10 - 12 * vt1, 52, "violett", { "data-rolle": "v-simone" });
  pfeil(svg, x2 + 10, 52, x2 + 10 + 12 * vt2, 52, "blau", { "data-rolle": "v-thomas" });
  if (vt1 > 0.5) name(svg, x1 - 10 - 6 * vt1, 44, "v", "", "dp-violett-text");
  if (vt2 > 0.5) name(svg, x2 + 10 + 6 * vt2, 44, "v", "", "dp-blau-text");
  svg.appendChild(svgText(300, 22, t <= STOSS ? "Abstoßen: Kräfte (rot) und Geschwindigkeiten" : "nach dem Abstoßen: Geschwindigkeiten bleiben", { class: "dp-klein" }));
  zeige("ww-mount", svg);
  setzeHtml("ww-bilanz",
    `Kraft von Simone auf Thomas = Kraft von Thomas auf Simone = <strong data-rolle="f">${num(F)}</strong> N, entgegengesetzt<br>` +
    `Simone: a = ${bruch(num(F) + " N", num(m1) + " kg")} ${zeichen(a1, 3)} <strong data-rolle="a1">${num(a1, 3)}</strong> m/s², nach 0,5 s v ${zeichen(v1, 3)} <strong data-rolle="v1">${num(v1, 3)}</strong> m/s<br>` +
    `Thomas: a = ${bruch(num(F) + " N", num(m2) + " kg")} ${zeichen(a2, 3)} <strong data-rolle="a2">${num(a2, 3)}</strong> m/s², nach 0,5 s v ${zeichen(v2, 3)} <strong data-rolle="v2">${num(v2, 3)}</strong> m/s<br>` +
    `m · v: ${num(m1)} kg · ${num(v1, 3)} m/s ${zeichen(m1 * v1, 2)} ${num(m1 * v1, 2)} kg · m/s und ${num(m2)} kg · ${num(v2, 3)} m/s ${zeichen(m2 * v2, 2)} <strong data-rolle="mv">${num(m2 * v2, 2)}</strong> kg · m/s — gleich groß<br>` +
    `nach ${num(t, 2)} s: Simone <strong data-rolle="s1">${zwei(s1)}</strong> m nach links, Thomas <strong data-rolle="s2">${zwei(s2)}</strong> m nach rechts`);
  setzeText("ww-text", m1 === m2
    ? "Gleiche Massen: Beide werden gleich stark beschleunigt und rollen gleich schnell auseinander."
    : `Die Kräfte sind gleich groß, aber ${m1 < m2 ? "Simone" : "Thomas"} hat die kleinere Masse und wird deshalb stärker beschleunigt — ${m1 < m2 ? "sie" : "er"} rollt schneller davon.`);
}

// ================= 8. Felder =================

// Magnet und Stahlscheibe auf dem Luftkissentisch, von oben. Modellrechnung: Die Kraft zeigt immer zum Magneten und
// nimmt mit der dritten Potenz des Abstands ab (0,3 N bei 5 cm). Gerechnet wird in cm und Sekunden, in Schritten von
// 1 ms: erst die Geschwindigkeit, dann der Ort. Unter d = 6 cm käme die Scheibe dem Magneten so nahe, dass sie fast
// umkehrte oder hängen bliebe — deshalb beginnt der Regler dort.
const SCHEIBE = { m: 0.2, v0: 40, radius: 1 }, MAGNET = { x: 21, y: 0, radius: 1.2 }, SCHRITT_FE = 0.001;
export const magnetkraft = (r) => 0.3 * (5 / r) ** 3;          // N, r in cm
export function scheibenBahn(d) {
  const bahn = [];
  let x = 1, y = d, vx = SCHEIBE.v0, vy = 0;
  for (let i = 0; i <= 1000; i++) {
    bahn.push({ x, y, vx, vy });
    const dx = MAGNET.x - x, dy = MAGNET.y - y, r = Math.hypot(dx, dy), a = (magnetkraft(r) / SCHEIBE.m) * 100;   // cm/s²
    vx += (a * dx / r) * SCHRITT_FE; vy += (a * dy / r) * SCHRITT_FE;
    x += vx * SCHRITT_FE; y += vy * SCHRITT_FE;
  }
  return bahn;
}
const FE_CM = 13.4, feX = (x) => 22 + FE_CM * x, feY = (y) => 180 - FE_CM * y;

function renderFeld() {
  const d = reglerZahl("fe-d"), t = reglerZahl("fe-t");
  setzeText("fe-d-anzeige", `${num(d)} cm`);
  setzeText("fe-t-anzeige", `${num(t, 2)} s`);
  const bahn = scheibenBahn(d), k = Math.round(t / SCHRITT_FE), q = bahn[k];
  const dx = MAGNET.x - q.x, dy = MAGNET.y - q.y, r = Math.hypot(dx, dy), F = runde(magnetkraft(r), 3), a = runde(F / SCHEIBE.m, 3);
  const v = Math.hypot(q.vx, q.vy), winkel = (Math.atan2(-q.vy, q.vx) * 180) / Math.PI;
  const svg = flaeche(600, 330, "Eine Stahlscheibe gleitet an einem Magneten vorbei, von oben gesehen");
  svg.appendChild(svgEl("rect", { x: feX(0), y: 4, width: 42 * FE_CM, height: 292, class: "dp-feld" }));
  // Das Feld: überall gleich lange Pfeile zum Magneten hin, je stärker die Kraft, desto kräftiger. In der Länge ließe sich die
  // Stärke nicht zeigen — am Rand ist die Kraft über hundertmal kleiner als nahe am Magneten.
  for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) {
    const x = 1.5 + 3 * i, y = 11.5 - 3 * j, ex = MAGNET.x - x, ey = MAGNET.y - y, e = Math.hypot(ex, ey);
    if (e < 2.6) continue;
    const g = svgEl("g", { class: "dp-feldpfeil", opacity: Math.min(1, 0.22 + 2.4 / e).toFixed(3), "data-feld": `${x}|${y}` });
    const ux = ex / e, uy = -ey / e, X = feX(x), Y = feY(y);
    g.appendChild(svgEl("path", { d: `M ${(X - 6 * ux).toFixed(2)} ${(Y - 6 * uy).toFixed(2)} L ${(X + 6 * ux).toFixed(2)} ${(Y + 6 * uy).toFixed(2)} M ${(X + 2 * ux - 3 * uy).toFixed(2)} ${(Y + 2 * uy + 3 * ux).toFixed(2)} L ${(X + 6 * ux).toFixed(2)} ${(Y + 6 * uy).toFixed(2)} L ${(X + 2 * ux + 3 * uy).toFixed(2)} ${(Y + 2 * uy - 3 * ux).toFixed(2)}` }));
    svg.appendChild(g);
  }
  strecke(svg, "tisch", { x0: feX(0), x1: feX(42), y: 300, von: 0, bis: 42, schritt: 1, beschriftung: 10, einheit: "cm" });
  svg.appendChild(svgEl("line", { x1: feX(1), x2: feX(42), y1: feY(d), y2: feY(d), class: "dp-hilfe", "data-rolle": "gerade" }));
  svg.appendChild(svgText(feX(42) - 6, feY(d) - 8, "ohne Magnet", { class: "dp-klein dp-frei", "text-anchor": "end" }));
  svg.appendChild(svgEl("path", { d: bahn.slice(0, k + 1).filter((_, i) => i % 10 === 0 || i === k).map((p, i) => `${i ? "L" : "M"} ${feX(p.x).toFixed(2)} ${feY(p.y).toFixed(2)}`).join(" "), class: "dp-kurve", "data-rolle": "bahn" }));
  for (let i = 0; i <= k; i += 100) svg.appendChild(svgEl("circle", { cx: feX(bahn[i].x).toFixed(2), cy: feY(bahn[i].y).toFixed(2), r: 3.5, class: "dp-spur", "data-rolle": "spur" }));
  svg.appendChild(svgEl("circle", { cx: feX(MAGNET.x), cy: feY(MAGNET.y), r: MAGNET.radius * FE_CM, class: "dp-koerper violett", "data-rolle": "magnet" }));
  svg.appendChild(svgEl("circle", { cx: feX(q.x).toFixed(2), cy: feY(q.y).toFixed(2), r: SCHEIBE.radius * FE_CM, class: "dp-koerper grau", "data-rolle": "scheibe" }));
  // Kraftpfeile: 110 Bildpunkte je Newton, beide gleich lang, von Mitte zu Mitte gerichtet — mehr, und sie überdeckten sich.
  const ux = dx / r, uy = -dy / r, L = 110 * F;
  pfeil(svg, feX(q.x), feY(q.y), feX(q.x) + ux * L, feY(q.y) + uy * L, "rot", { "data-rolle": "kraft-scheibe" });
  pfeil(svg, feX(MAGNET.x), feY(0), feX(MAGNET.x) - ux * L, feY(0) - uy * L, "rot", { "data-rolle": "kraft-magnet" });
  // Geschwindigkeit: 1,2 Bildpunkte je cm/s.
  pfeil(svg, feX(q.x), feY(q.y), feX(q.x) + 1.2 * q.vx, feY(q.y) - 1.2 * q.vy, "blau", { "data-rolle": "v" });
  svg.appendChild(svgText(feX(q.x) + 1.2 * q.vx + 4, feY(q.y) - 1.2 * q.vy - 6, "v", { class: "dp-blau-text dp-frei", "text-anchor": "start" }));
  svg.appendChild(svgText(feX(MAGNET.x), feY(0) + 38, "Magnet", { class: "dp-violett-text dp-frei" }));
  svg.appendChild(svgText(feX(q.x), feY(q.y) - 26, "Scheibe", { class: "dp-text dp-frei" }));
  zeige("fe-mount", svg);
  setzeHtml("fe-bilanz",
    `Abstand Scheibe – Magnet: ≈ <strong data-rolle="r">${num(r, 1)}</strong> cm<br>` +
    `Kraft des Magneten auf die Scheibe = Kraft der Scheibe auf den Magneten ≈ <strong data-rolle="f">${num(F, 3)}</strong> N, entgegengesetzt gerichtet<br>` +
    `Beschleunigung der Scheibe: a = F : m = ${num(F, 3)} N : 0,2 kg = <strong data-rolle="a">${num(a, 3)}</strong> m/s², zum Magneten hin<br>` +
    `Geschwindigkeit (gemessen): <strong data-rolle="v">${num(v, 1)}</strong> cm/s, Richtung um <strong data-rolle="winkel">${num(winkel, 0)}</strong>° gedreht`);
  const naehert = q.vx * dx + q.vy * dy > 0;
  setzeText("fe-text", t === 0
    ? "Start: Die Scheibe ist weit weg, die Kraft ist winzig. Lass die Zeit laufen."
    : naehert
      ? "Die Scheibe nähert sich dem Magneten: Die Kraft wächst. Sie zeigt schräg nach vorn — die Scheibe wird schneller und aus ihrer Richtung gezogen."
      : "Die Scheibe entfernt sich wieder: Die Kraft zeigt nun schräg nach hinten, die Scheibe wird langsamer. Die neue Richtung bleibt — geändert ohne eine Berührung.");
}

// Das Gravitationsfeld der Erde: g = 9,81 N/kg am Boden, bei k-fachem Abstand vom Erdmittelpunkt der k²-te Teil.
const ERDRADIUS = 6.371;                                        // in 1000 km
export const gravitationsfeld = (h) => 9.81 * (ERDRADIUS / (ERDRADIUS + h)) ** 2;
const ORTE_GF = [[0, "am Erdboden"], [0.4, "Höhe der Raumstation"], [6.4, "doppelter Abstand vom Erdmittelpunkt"], [20.2, "Höhe der Satelliten für die Navigation"], [35.8, "Höhe der Fernsehsatelliten"]];

function renderGravitationsfeld() {
  const h = reglerZahl("gf-h"), g = runde(gravitationsfeld(h), 2);
  const ort = ORTE_GF.find(([x]) => Math.abs(x - h) < 1e-6);
  setzeText("gf-h-anzeige", `${num(h * 1000)} km${ort ? ` — ${ort[1]}` : ""}`);
  const svg = flaeche(600, 400, "Gravitationsfeld der Erde: Kraft auf 1 kg in wachsender Höhe");
  const d = diagramm(svg, { name: "feldstaerke", x0: 180, y0: 196, b: 400, h: 150, xmin: 0, xmax: 36, ymin: 0, ymax: 10, xSchritt: 4, ySchritt: 2, xStellen: 0, yStellen: 0, xName: "Höhe über dem Boden in 1000 km", yName: "Stärke g in N/kg" });
  const px = d.X(1) - d.X(0), mitte = d.X(-ERDRADIUS), y = 90;
  svg.appendChild(svgEl("circle", { cx: mitte.toFixed(2), cy: y, r: (ERDRADIUS * px).toFixed(2), class: "dp-koerper", "data-rolle": "erde" }));
  svg.appendChild(svgText(mitte, y + 44, "Erde", { class: "dp-blau-text" }));
  svg.appendChild(svgEl("line", { x1: d.X(h).toFixed(2), x2: d.X(h).toFixed(2), y1: y, y2: d.Y(0).toFixed(2), class: "dp-hilfe", "data-rolle": "lot" }));
  linienzug(d, kurvePunkte(gravitationsfeld, 0, 36, 200), { class: "dp-kurve", "data-rolle": "kurve" });
  punkt(d, h, gravitationsfeld(h), "dp-punkt", { "data-rolle": "jetzt" });
  svg.appendChild(svgEl("circle", { cx: d.X(h).toFixed(2), cy: y, r: 7, class: "dp-koerper orange", "data-rolle": "koerper" }));
  // Kraftpfeil zum Erdmittelpunkt, 8 Bildpunkte je Newton. Die Beschriftung steht über dem Körper: links läge sie auf der Erde.
  pfeil(svg, d.X(h), y, d.X(h) - 8 * g, y, "rot", { "data-rolle": "kraft" });
  svg.appendChild(svgText(d.X(h) - (h > 33 ? 6 : -2), y - 18, `1 kg: F = ${num(g, 2)} N`, { class: "dp-rot-text dp-frei", "text-anchor": h > 28 ? "end" : "start" }));
  zeige("gf-mount", svg);
  const anteil = (g / 9.81) * 100;
  setzeHtml("gf-bilanz",
    `Höhe ${num(h * 1000)} km: g ${h === 0 ? "=" : "≈"} <strong data-rolle="g">${num(g, 2)}</strong> N/kg — das sind ${zeichen(anteil, 0) === "=" ? "" : "etwa "}<strong data-rolle="anteil">${num(anteil, 0)}</strong> % der Stärke am Boden<br>` +
    `Gewichtskraft eines Astronauten (80 kg) dort: F<sub>G</sub> = m · g = 80 kg · ${num(g, 2)} N/kg = <strong data-rolle="fg">${num(80 * g, 1)}</strong> N`);
  setzeText("gf-text", h === 0
    ? "Am Boden: 9,81 N auf jedes Kilogramm. Hebe den Körper an und beobachte, wie der Pfeil kürzer wird."
    : ort && h === 0.4
      ? "Im Maßstab der Zeichnung ist die Raumstation fast noch am Boden. Das Feld ist dort kaum schwächer — schwerelos sind Astronauten nicht, weil die Erde sie nicht anzöge, sondern weil sie mit der Station um die Erde herum fallen."
      : ort && h === 6.4
        ? "Doppelt so weit vom Erdmittelpunkt entfernt wie am Boden: Das Feld ist nur noch etwa ein Viertel so stark."
        : `Je weiter weg, desto schwächer das Feld${ort ? ` — hier, in der ${ort[1]},` : ". Hier"} zieht die Erde noch mit ${num(g, 2)} N an jedem Kilogramm. Ganz null wird die Kraft nirgends.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-traegheit": {
    q: "Ein Auto bremst plötzlich. Warum kippt ein nicht angeschnallter Fahrgast nach vorn?",
    options: ["Eine Kraft drückt ihn nach vorn", "Er bewegt sich wegen seiner Trägheit weiter, während das Auto langsamer wird", "Die Bremse zieht ihn nach vorn", "Die Luft im Auto schiebt ihn an"],
    correct: 1,
    explain: "Auf den Fahrgast wirkt zunächst keine bremsende Kraft: Er bewegt sich mit der alten Geschwindigkeit weiter, das Auto wird unter ihm langsamer. Eine Kraft nach vorn gibt es nicht — erst Gurt, Lenkrad oder Airbag bremsen ihn ab.",
  },
  "quiz-kraft-messen": {
    q: "Eine Feder wird mit 2 N um 5 cm gedehnt. Wie weit dehnt sie sich mit 3 N?",
    options: ["7,5 cm", "6 cm", "3,3 cm", "15 cm"],
    correct: 0,
    explain: "D = 2 N : 5 cm = 0,4 N/cm, also s = 3 N : 0,4 N/cm = 7,5 cm. Die Verlängerung ist proportional zur Kraft: 1,5-fache Kraft, 1,5-fache Verlängerung. 6 cm entsteht, wenn man je Newton 1 cm dazuzählt.",
  },
  "quiz-kraft-bewegung": {
    q: "Ein Wagen (2 kg) wird ohne Reibung mit 6 N gezogen. Wie groß ist seine Beschleunigung?",
    options: ["12 m/s²", "0,33 m/s²", "8 m/s²", "3 m/s²"],
    correct: 3,
    explain: "a = F : m = 6 N : 2 kg = 3 m/s², denn 1 N = 1 kg · m/s². 12 m/s² entsteht mit F · m, 0,33 m/s² mit m : F, 8 m/s² mit F + m.",
  },
  "quiz-reibung": {
    q: "Eine Kiste haftet bis 30 N, beim Gleiten bremst die Reibung mit 20 N. Thomas zieht mit 25 N an der ruhenden Kiste. Was geschieht?",
    options: ["Sie rutscht, weil 25 N mehr als 20 N sind", "Sie bleibt liegen, die Haftreibung ist 30 N", "Sie bleibt liegen, die Haftreibung ist 25 N", "Sie rutscht mit einer resultierenden Kraft von 5 N"],
    correct: 2,
    explain: "Solange die Kiste ruht, wirkt Haftreibung — und die hält bis 30 N. Sie ist genau so groß wie die Zugkraft, also 25 N, und die Kiste bleibt liegen. Die Gleitreibung von 20 N zählt erst, wenn die Kiste schon rutscht.",
  },
  "quiz-gewichtskraft": {
    q: "Ein Rucksack hat auf der Erde die Gewichtskraft 98,1 N. Welche Masse hat er auf dem Mond?",
    options: ["1,62 kg", "10 kg", "16,2 N", "6 kg"],
    correct: 1,
    explain: "m = Gewichtskraft : g = 98,1 N : 9,81 N/kg = 10 kg — und die Masse ist auf dem Mond dieselbe. Seine Gewichtskraft wäre dort 10 kg · 1,62 N/kg = 16,2 N; das ist aber eine Kraft, keine Masse.",
  },
  "quiz-kraefte-addieren": {
    q: "Zwei Kräfte von 40 N und 30 N greifen am selben Punkt an und zeigen in entgegengesetzte Richtungen. Wie groß ist die resultierende Kraft?",
    options: ["70 N", "35 N", "10 N", "0 N"],
    correct: 2,
    explain: "Entgegengesetzte Kräfte werden voneinander abgezogen: 40 N − 30 N = 10 N in Richtung der 40-N-Kraft. 70 N gälte bei gleicher Richtung, 0 N nur bei gleich großen Kräften.",
  },
  "quiz-wechselwirkung": {
    q: "Ein großer Lkw und ein kleines Auto stoßen frontal zusammen. Welche Aussage stimmt?",
    options: ["Der Lkw übt die größere Kraft aus", "Das Auto übt die größere Kraft aus, weil es stärker abgebremst wird", "Die Kräfte heben sich auf, deshalb geschieht nichts", "Beide Kräfte sind gleich groß; das Auto wird stärker abgebremst, weil es die kleinere Masse hat"],
    correct: 3,
    explain: "Nach dem Wechselwirkungsprinzip sind die Kräfte gleich groß und entgegengesetzt. Sie greifen an verschiedenen Körpern an und heben sich deshalb nicht auf. Nach a = F : m wird das Auto mit der kleineren Masse stärker abgebremst.",
  },
  "quiz-felder": {
    q: "Ein Magnet zieht einen Nagel aus Eisen an, ohne ihn zu berühren. Welche Aussage stimmt?",
    options: ["Beide ziehen sich gegenseitig mit gleich großen Kräften an", "Nur der Magnet übt eine Kraft aus, der Nagel nicht", "Der Magnet übt die größere Kraft aus, weil er das Feld erzeugt", "Die Luft zwischen beiden überträgt die Kraft"],
    correct: 0,
    explain: "Das Magnetfeld vermittelt die Kraft; Luft braucht es dafür nicht, es wirkt auch im Vakuum. Und nach dem Wechselwirkungsprinzip zieht der Nagel genauso stark am Magneten wie der Magnet am Nagel — hältst du den Nagel fest, rutscht ein leichter Magnet zu ihm hin.",
  },
};

// ================= Start =================

const REGLER = [
  [["tr-t", "tr-sicht"], renderTraegheit],
  [["km-f", "km-feder"], renderKraftMessen],
  [["fm-f", "fm-m", "fm-t"], renderKraftBewegung],
  [["rb-f", "rb-art"], renderReibung],
  [["gk-m", "gk-ort"], renderGewichtskraft],
  [["ka-f1", "ka-f2", "ka-w"], renderKraefteAddieren],
  [["ww-m1", "ww-m2", "ww-f", "ww-t"], renderWechselwirkung],
  [["fe-d", "fe-t"], renderFeld],
  [["gf-h"], renderGravitationsfeld],
];
for (const [ids, render] of REGLER) {
  ids.forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener(e.tagName === "SELECT" ? "change" : "input", render);
    if (e.tagName === "SELECT") e.addEventListener("input", render);
  });
  render();
}
mountQuizze(QUIZZE);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
