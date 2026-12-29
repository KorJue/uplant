// Seite 2 „Effizienz“ der Einheit „Energiebilanzen und Wirkungsgrade“ (Physik, Klasse 10; TF 10, Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Leistung: P = ΔE : Δt als Steigung im Energie-Zeit-Diagramm; mit ΔE = F · Δs wird daraus P = F · v
//   2. Wirkungsgrad: der Flaschenzug aus Klasse 8, jetzt mit Reibung und Gewicht der Rollen
//   3. Elektromotor: Wirkungsgrad aus U, I, t und F, h; er hängt von der Last ab
//   4. Ketten: Wirkungsgrade multiplizieren sich; welche Stufe lohnt sich zu verbessern?
//   5. Transport elektrischer Energie: P_V = R · I² und warum man Hochspannung nimmt
//   6. Energie von der Sonne (optional): Fläche für ein Auto, maßstäblich
// Die Übungsaufgaben stehen in effizienz-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, band, G, KETTEN, MOTOR, motor, ROLLE, flaschenzug, OHM_JE_KM, HEKTAR } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./effizienz-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;

// ================= 1. Leistung =================

const HAUS = 9;                                          // m, dritter Stock
const PS = 735;                                          // W
function mensch(svg, x, y) {
  svg.appendChild(svgEl("circle", { cx: F2(x), cy: F2(y - 40), r: 6, class: "eb-kopf", "data-rolle": "kopf" }));
  svg.appendChild(svgEl("path", { d: `M ${F2(x)} ${F2(y - 32)} L ${F2(x)} ${F2(y - 16)} M ${F2(x - 7)} ${F2(y - 1)} L ${F2(x)} ${F2(y - 16)} L ${F2(x + 7)} ${F2(y - 1)} M ${F2(x - 8)} ${F2(y - 20)} L ${F2(x)} ${F2(y - 29)} L ${F2(x + 9)} ${F2(y - 24)}`, class: "eb-mensch" }));
}
function renderLeistung() {
  const m = reglerZahl("le-m"), T = reglerZahl("le-d"), p = reglerZahl("le-p") / 100, t = T * p;
  setzeText("le-m-anzeige", `m = ${m} kg`); setzeText("le-d-anzeige", `Δt = ${T} s`); setzeText("le-p-anzeige", `nach ${num(t, 1)} s`);
  const E = m * G * HAUS, P = E / T, v = HAUS / T, FG = m * G;
  const svg = flaeche(640, 370, "Treppe und Energie-Zeit-Diagramm");
  // Treppe: 12 Stufen, 28 Bildpunkte je Meter
  const boden = 330, px = 28, n = 12, b = 20, xl = 44;
  let d = `M ${xl} ${boden}`;
  for (let i = 1; i <= n; i++) d += ` L ${xl + (i - 1) * b} ${F2(boden - (i * HAUS * px) / n)} L ${xl + i * b} ${F2(boden - (i * HAUS * px) / n)}`;
  svg.appendChild(svgEl("path", { d: `${d} L ${xl + n * b} ${boden} Z`, class: "eb-treppe" }));
  for (const h of [0, 3, 6, 9]) {
    svg.appendChild(svgEl("line", { x1: 36, x2: 44, y1: boden - h * px, y2: boden - h * px, class: "eb-achse", "data-hoehe": String(h) }));
    svg.appendChild(svgText(32, boden - h * px + 4, `${h} m`, { class: "eb-achsentext", "text-anchor": "end" }));
  }
  // Die Figur steht auf der Stufe, die zur Höhe gehört; am Anfang vor der Treppe.
  const stufe = Math.round(p * n);
  mensch(svg, stufe ? xl + (stufe - 0.5) * b : xl - 2, boden - (stufe * HAUS * px) / n);
  const D = diagramm(svg, { name: "et", x0: 360, y0: 60, b: 250, h: 240, xmin: 0, xmax: 40, ymax: 8, xSchritt: 10, ySchritt: 2, xName: "Zeit t in s", yName: "Lageenergie in kJ" });
  for (const [W, name] of [[100, "100 W"], [PS, "1 PS"]]) {
    const te = Math.min(40, 8000 / W);
    linienzug(D, [[0, 0], [te, (W * te) / 1000]], { class: "eb-kurve blass", "data-rolle": `vergleich-${W}` });
    // „1 PS“ steht auf 7 kJ neben seiner Linie, sonst läge es auf der Achsenbeschriftung.
    D.g.appendChild(svgText(W === 100 ? D.X(38) : D.X(7000 / W) + 5, D.Y(W === 100 ? 4 : 7) + (W === 100 ? -6 : 4), name, { class: "eb-klein eb-frei", "text-anchor": W === 100 ? "end" : "start" }));
  }
  linienzug(D, [[0, 0], [T, E / 1000]], { class: "eb-kurve extra" });
  linienzug(D, [[0, 0], [t, (P * t) / 1000]], { class: "eb-kurve gruen", "data-rolle": "gestiegen" });
  if (p > 0) linienzug(D, [[0, 0], [t, 0], [t, (P * t) / 1000]], { class: "eb-hilfe" });
  punkt(D, t, (P * t) / 1000, "eb-punkt", { "data-rolle": "jetzt" });
  zeige("le-mount", svg);
  setzeHtml("le-bilanz", `Lageenergie oben: ΔE = m · g · h = ${m} kg · 9,81 N/kg · ${HAUS} m ${gl(E, 0)} J<br>Leistung: P = ${bruch("ΔE", "Δt")} = ${bruch(`${num(E, 0)} J`, `${T} s`)} ${zeichen(P, 0)} <span class="wa">${num(P, 0)} W</span><br>Mit Kraft und Geschwindigkeit: v = ${HAUS} m : ${T} s ${gl(v, 3)} m/s, F<sub>G</sub> · v = ${num(FG, 1)} N · ${num(v, 3)} m/s ${zeichen(P, 0)} <span class="wa">${num(P, 0)} W</span>`);
  setzeText("le-text", P > 500 ? "So viel schafft man nur für kurze Zeit. Die Linie ist steil: viel Energie in wenig Zeit."
    : P > 200 ? "Zügig gestiegen. Bei halber Zeit wäre die Linie doppelt so steil und die Leistung doppelt so groß, die Energie aber dieselbe."
      : "Gemütlich gestiegen. Die Energie oben ist dieselbe wie beim Rennen; sie wird nur langsamer übertragen.");
}

// ================= 2. Realer Flaschenzug =================

function renderZug() {
  const n = reglerZahl("fz-n"), last = reglerZahl("fz-f"), e = Number(wahl("fz-e")) / 100, h = reglerZahl("fz-h");
  setzeText("fz-n-anzeige", `n = ${n}`); setzeHtml("fz-f-anzeige", `F<sub>G</sub> = ${num(last)} N`); setzeText("fz-h-anzeige", `h = ${num(h, 1)} m`);
  const z = flaschenzug(n, last, e), s = n * h, nutz = last * h, auf = z.F * s, rollen = z.gewicht * h, reib = Math.max(0, auf - nutz - rollen);
  const svg = flaeche(640, 400, "Flaschenzug mit Reibung und Wirkungsgrad");
  // Seilstücke im Abstand 34, Rollen dazwischen mit Radius 17: So berühren sich Seil und Rolle genau.
  const a = 34, r = 17, x0 = 64, X = (i) => x0 + i * a, yo = 74, yu = 276 - h * 60;
  svg.appendChild(svgEl("line", { x1: 40, x2: X(n) + 30, y1: 34, y2: 34, class: "eb-boden" }));
  const oben = Math.ceil(n / 2), unten = Math.floor(n / 2);
  for (let i = 0; i < oben; i++) { const x = X(2 * i) + r; svg.appendChild(svgEl("line", { x1: x, x2: x, y1: 34, y2: yo, class: "eb-seil" })); svg.appendChild(svgEl("circle", { cx: x, cy: yo, r, class: "eb-rolle", "data-rolle": "fest" })); svg.appendChild(svgEl("circle", { cx: x, cy: yo, r: 3, class: "eb-achsnagel" })); }
  for (let i = 0; i < unten; i++) { const x = X(2 * i + 1) + r; svg.appendChild(svgEl("circle", { cx: x, cy: yu, r, class: "eb-rolle", "data-rolle": "lose" })); svg.appendChild(svgEl("circle", { cx: x, cy: yu, r: 3, class: "eb-achsnagel" })); }
  // Zugseil: von der ersten Rolle schräg nach unten zur Hand, damit der Pfeil neben der Last Platz hat.
  svg.appendChild(svgEl("line", { x1: X(0), x2: X(0), y1: yo, y2: 190, class: "eb-seil" }));
  pfeil(svg, X(0), 190, X(0), 190 + 14 + z.F * 0.09, "rot", { "data-rolle": "zugkraft", "data-wert": String(z.F) });
  svg.appendChild(svgText(X(0) - 8, 184, `${num(z.F, 0)} N`, { class: "eb-rot-text", "text-anchor": "end" }));
  // Der Seilweg ist zu lang für das Bild (bis 12 m), deshalb steht er als Zahl da.
  svg.appendChild(svgText(X(0) - 8, 202, `s = ${num(s, 1)} m`, { class: "eb-klein dunkel", "text-anchor": "end", "data-rolle": "seilweg", "data-wert": String(s) }));
  const yBalken = yu + 26, mitte = n === 1 ? X(1) : (X(1) + X(n)) / 2;
  for (let i = 1; i <= n; i++) {
    const ohneOben = n % 2 === 0 && i === n, ohneUnten = n % 2 === 1 && i === n;
    svg.appendChild(svgEl("line", { x1: X(i), x2: X(i), y1: ohneOben ? 34 : yo, y2: F2(ohneUnten ? yBalken : yu), class: "eb-seil", "data-rolle": "tragseil", "data-wert": String(z.seile[i - 1]) }));
    svg.appendChild(svgText(X(i), 118 + (i % 2 ? 0 : 15), `${num(z.seile[i - 1], 0)} N`, { class: "eb-klein dunkel eb-frei" }));
  }
  // Querbalken der losen Rollen und die Last
  for (let i = 0; i < unten; i++) { const x = X(2 * i + 1) + r; svg.appendChild(svgEl("line", { x1: x, x2: x, y1: F2(yu), y2: F2(yBalken), class: "eb-seil" })); }
  if (n > 1) svg.appendChild(svgEl("line", { x1: X(1), x2: X(n), y1: F2(yBalken), y2: F2(yBalken), class: "eb-boden" }));
  svg.appendChild(svgEl("line", { x1: mitte, x2: mitte, y1: F2(yBalken), y2: F2(yBalken + 10), class: "eb-seil" }));
  svg.appendChild(svgEl("rect", { x: F2(mitte - 34), y: F2(yBalken + 10), width: 68, height: 34, class: "eb-koerper", "data-rolle": "last" }));
  svg.appendChild(svgText(mitte, yBalken + 32, `${num(last)} N`, { class: "eb-blau-text" }));
  svg.appendChild(svgEl("line", { x1: 40, x2: 300, y1: 346, y2: 346, class: "eb-boden" }));
  // rechts: Wirkungsgrad über n
  const D = diagramm(svg, { name: "eta", x0: 370, y0: 48, b: 240, h: 150, xmin: 0.5, xmax: 6.5, ymax: 100, xSchritt: 1, ySchritt: 20, xName: "tragende Seilstücke n", yName: "Wirkungsgrad η in %" });
  for (let k = 1; k <= 6; k++) punkt(D, k, 100 * flaschenzug(k, last, e).eta, k === n ? "eb-punkt" : "eb-punkt blau", { r: k === n ? 7 : 4.5, "data-rolle": "eta", "data-n": String(k) });
  // unten rechts: ein Balken für die aufgewendete Energie, bei h = 2 m 250 Bildpunkte lang
  const S = 250 / (z.F * n * 2), y = 290;
  svg.appendChild(svgText(360, 268, `aufgewendet: ${num(auf, 0)} J`, { class: "eb-text", "text-anchor": "start" }));
  let x = 360;
  for (const [art, E, rolle] of [["nutz", nutz, "nutz"], ["lage", rollen, "rollen"], ["innen", reib, "reibung"]]) { svg.appendChild(svgEl("rect", { x: F2(x), y, width: (E * S).toFixed(3), height: 24, class: `eb-konto ${art}`, "data-rolle": rolle, "data-wert": String(E) })); x += E * S; }
  svg.appendChild(svgText(360, 334, `Last gehoben: ${num(nutz, 0)} J`, { class: "eb-gruen-text", "text-anchor": "start" }));
  svg.appendChild(svgText(360, 352, `Rollen mitgehoben: ${num(rollen, 0)} J`, { class: "eb-blau-text", "text-anchor": "start" }));
  svg.appendChild(svgText(360, 370, `Reibung: ${num(reib, 0)} J`, { class: "eb-rot-text", "text-anchor": "start" }));
  zeige("fz-mount", svg);
  setzeHtml("fz-bilanz", `${n === 1 ? `Seilkraft an der Last: ${num(last)} N` : `Seilkräfte zusammen: ${z.seile.map((T) => num(T, 1)).join(" + ")} ≈ ${num(last + z.gewicht)} N = ${num(last)} N Last + ${z.gewicht} N Rollen`}<br>aufgewendet: F · s = ${num(z.F, 1)} N · ${n} · ${num(h, 1)} m ${gl(auf, 0)} J; genutzt: F<sub>G</sub> · h = ${num(last)} N · ${num(h, 1)} m = ${num(nutz)} J<br>Wirkungsgrad${h > 0 ? `: η = ${bruch(`${num(nutz)} J`, `${num(auf, 0)} J`)}` : " beim Heben: η"} ${zeichen(100 * z.eta, 1)} <span class="wa">${num(100 * z.eta, 1)} %</span>`);
  setzeText("fz-text", e === 1 ? (n === 1 ? "Ohne Reibung und ohne lose Rolle wäre der Wirkungsgrad 100 %. Eine solche Maschine gibt es nicht." : "Selbst ohne Reibung bleibt η unter 100 %: Die losen Rollen werden mitgehoben. Je schwerer die Last, desto weniger fällt das ins Gewicht.")
    : n === 1 ? "Eine einzige Rolle verliert wenig, spart aber keine Kraft. Erhöhe n."
      : `Mit ${n} Seilstücken braucht die Hand nur noch ${num(z.F, 0)} N. Dafür muss jede Rolle gedreht und jede lose Rolle mitgehoben werden: Die Kraft sinkt, der Wirkungsgrad auch.`);
}

// ================= 3. Elektromotor =================

function renderMotor() {
  const last = reglerZahl("mo-f"), h = reglerZahl("mo-h"), z = motor(last), t = h / z.v;
  setzeText("mo-f-anzeige", `F = ${last} N`); setzeText("mo-h-anzeige", `h = ${num(h, 2)} m`);
  const el = z.Pel * t, nutz = last * h, waerme = z.Pwaerme * t, reib = z.Preib * t;
  const svg = flaeche(640, 380, "Ein Elektromotor hebt eine Last; Wirkungsgrad über der Last");
  const boden = 330, px = 130;
  svg.appendChild(svgEl("line", { x1: 80, x2: 280, y1: boden, y2: boden, class: "eb-boden" }));
  for (let i = 0; i <= 3; i++) {
    svg.appendChild(svgEl("line", { x1: 76, x2: 84, y1: boden - i * 0.5 * px, y2: boden - i * 0.5 * px, class: "eb-achse", "data-hoehe": String(i * 0.5) }));
    svg.appendChild(svgText(72, boden - i * 0.5 * px + 4, `${num(i * 0.5, 1)} m`, { class: "eb-achsentext", "text-anchor": "end" }));
  }
  svg.appendChild(svgEl("line", { x1: 80, x2: 80, y1: boden, y2: boden - 1.5 * px, class: "eb-achse" }));
  // Motor mit Trommel, Batterie und Messgeräten
  svg.appendChild(svgEl("rect", { x: 170, y: 52, width: 74, height: 44, rx: 8, class: "eb-koerper grau" }));
  svg.appendChild(svgText(207, 79, "Motor", { class: "eb-text" }));
  svg.appendChild(svgEl("circle", { cx: 142, cy: 74, r: 16, class: "eb-rolle" })); svg.appendChild(svgEl("circle", { cx: 142, cy: 74, r: 3, class: "eb-achsnagel" }));
  svg.appendChild(svgEl("line", { x1: 158, x2: 170, y1: 74, y2: 74, class: "eb-boden" }));
  const yl = boden - h * px;
  svg.appendChild(svgEl("line", { x1: 126, x2: 126, y1: 74, y2: F2(yl - 24), class: "eb-seil" }));
  svg.appendChild(svgEl("rect", { x: 104, y: F2(yl - 24), width: 44, height: 24, class: "eb-koerper", "data-rolle": "last", "data-wert": String(h) }));
  svg.appendChild(svgText(126, yl - 8, `${last} N`, { class: "eb-klein dunkel" }));
  svg.appendChild(svgText(207, 36, `U = ${MOTOR.U} V`, { class: "eb-blau-text" }));
  svg.appendChild(svgText(180, 126, `Strommesser: ${num(z.I, 2)} A`, { class: "eb-orange-text", "text-anchor": "start", "data-rolle": "strom", "data-wert": String(z.I) }));
  svg.appendChild(svgText(180, 146, `Stoppuhr: ${num(t, 2)} s`, { class: "eb-text", "text-anchor": "start", "data-rolle": "zeit", "data-wert": String(t) }));
  const D = diagramm(svg, { name: "eta", x0: 370, y0: 48, b: 240, h: 150, xmin: 0, xmax: 50, ymax: 100, xSchritt: 10, ySchritt: 20, xName: "Last F in N", yName: "Wirkungsgrad η in %" });
  linienzug(D, kurvePunkte((f) => 100 * motor(f).eta, 0, 50, 200), { class: "eb-kurve gruen", "data-rolle": "kurve" });
  punkt(D, last, 100 * z.eta, "eb-punkt", { r: 7, "data-rolle": "jetzt" });
  // Balken: immer gleich lang, damit man die Anteile vergleicht
  const S = el > 0 ? 250 / el : 0;
  svg.appendChild(svgText(360, 262, `elektrisch zugeführt: ${num(el, 1)} J`, { class: "eb-text", "text-anchor": "start" }));
  let x = 360;
  for (const [art, E, rolle] of [["nutz", nutz, "nutz"], ["innen", waerme, "waerme"], ["grau", reib, "reibung"]]) { svg.appendChild(svgEl("rect", { x: F2(x), y: 272, width: (E * S).toFixed(3), height: 24, class: `eb-konto ${art}`, "data-rolle": rolle, "data-wert": String(E) })); x += E * S; }
  svg.appendChild(svgText(360, 316, `Last gehoben: ${num(nutz, 1)} J`, { class: "eb-gruen-text", "text-anchor": "start" }));
  svg.appendChild(svgText(360, 334, `Wärme in der Wicklung: ${num(waerme, 1)} J`, { class: "eb-rot-text", "text-anchor": "start" }));
  svg.appendChild(svgText(360, 352, `Reibung im Motor: ${num(reib, 1)} J`, { class: "eb-text", "text-anchor": "start" }));
  zeige("mo-mount", svg);
  setzeHtml("mo-bilanz", `zugeführt: U · I · t = ${MOTOR.U} V · ${num(z.I, 2)} A · ${num(t, 2)} s ${el ? "≈" : "="} ${num(el, 1)} J<br>genutzt: F · h = ${last} N · ${num(h, 2)} m ${zeichen(nutz, 1)} <span class="wa">${num(nutz, 1)} J</span><br>Wirkungsgrad${h > 0 ? ": η = E<sub>genutzt</sub> : E<sub>zugeführt</sub>" : " beim Heben: η"} ${zeichen(100 * z.eta, 0)} <span class="wa">${num(100 * z.eta, 0)} %</span><br>Wärme in der Wicklung: R · I² · t = 2 Ω · (${num(z.I, 2)} A)² · ${num(t, 2)} s ${waerme ? "≈" : "="} <span class="wg">${num(waerme, 1)} J</span>`);
  setzeText("mo-text", last === 0 ? "Ohne Last dreht der Motor leer. Er braucht trotzdem Energie, nutzt aber nichts: η = 0."
    : last < 6 ? "Der Motor ist fast unbeschäftigt. Ein großer Teil der Energie geht in die Reibung."
      : last <= 14 ? "Hier arbeitet der Motor am günstigsten. Für diese Last ist er richtig gewählt."
        : last < 40 ? "Mehr Last braucht mehr Strom, und die Wärme in der Wicklung wächst mit dem Quadrat der Stromstärke. Der Wirkungsgrad sinkt."
          : "Der Motor ist überlastet: Er kriecht, und die meiste Energie heizt die Wicklung. Im Dauerbetrieb würde er durchbrennen.");
}

// ================= 4. Wirkungsgradketten =================

const KM_JE_KWH = 100 / 15;                              // 15 kWh an den Rädern je 100 km
function renderKette() {
  const K = KETTEN[wahl("ke-w")], k = begrenzt("ke-k", reglerZahl("ke-k"), 1, K.stufen.length) - 1;
  const d = begrenzt("ke-d", reglerZahl("ke-d"), 0, Math.min(20, 100 - K.stufen[k][1]));
  setzeText("ke-k-anzeige", `${k + 1}. ${K.stufen[k][0].replace("- ", "")}`); setzeText("ke-d-anzeige", `${K.stufen[k][1]} % → ${K.stufen[k][1] + d} %`);
  const alt = [100], neu = [100];
  K.stufen.forEach(([, eta], i) => { alt.push((alt[i] * eta) / 100); neu.push((neu[i] * (eta + (i === k ? d : 0))) / 100); });
  const N = K.stufen.length, E1 = alt[N], E2 = neu[N];
  const svg = flaeche(640, 380, "Wirkungsgradkette als Säulen");
  const y0 = 246, px = 2, b = 52, a = 84;
  svg.appendChild(svgText(20, 22, `${K.name}: aus 100 kWh Windstrom`, { class: "eb-titel", "text-anchor": "start" }));
  svg.appendChild(svgEl("line", { x1: 14, x2: 626, y1: y0, y2: y0, class: "eb-achse" }));
  neu.forEach((E, i) => {
    const x = 22 + i * a, h = E * px;
    svg.appendChild(svgEl("rect", { x, y: F2(y0 - h), width: b, height: h.toFixed(3), class: "eb-konto nutz", "data-rolle": "saeule", "data-wert": String(E) }));
    if (i) {
      const vor = neu[i - 1];
      svg.appendChild(svgEl("rect", { x, y: F2(y0 - vor * px), width: b, height: ((vor - E) * px).toFixed(3), class: "eb-konto innen", "data-rolle": "verlust", "data-wert": String(vor - E) }));
      svg.appendChild(svgText(x - 16, y0 - vor * px - 8, `· ${K.stufen[i - 1][1] + (i - 1 === k ? d : 0)} %`, { class: i - 1 === k ? "eb-violett-text" : "eb-klein dunkel", "text-anchor": "start" }));
      if (d > 0) svg.appendChild(svgEl("line", { x1: x - 3, x2: x + b + 3, y1: F2(y0 - alt[i] * px), y2: F2(y0 - alt[i] * px), class: "eb-energielinie", "data-rolle": "vorher", "data-wert": String(alt[i]) }));
    }
    svg.appendChild(svgText(x + b / 2, y0 - 6, num(E, 0), { class: "eb-text eb-frei" }));
    const name = i ? K.stufen[i - 1][0] : "Windstrom", worte = name.split(" ");
    worte.forEach((w, j) => svg.appendChild(svgText(x + b / 2, y0 + 16 + j * 13, w, { class: "eb-klein dunkel" })));
  });
  // Straße: 0 bis 600 km
  const X = (km) => 40 + km * 0.93;
  svg.appendChild(svgEl("line", { x1: 40, x2: 598, y1: 330, y2: 330, class: "eb-boden" }));
  for (let i = 0; i <= 600; i += 100) { svg.appendChild(svgEl("line", { x1: X(i), x2: X(i), y1: 330, y2: 337, class: "eb-achse", "data-km": String(i) })); svg.appendChild(svgText(X(i), 352, i === 600 ? "600 km" : String(i), { class: "eb-achsentext" })); }
  svg.appendChild(svgEl("line", { x1: 40, x2: F2(X(E2 * KM_JE_KWH)), y1: 322, y2: 322, class: "eb-pfeil gruen", "data-rolle": "strecke", "data-wert": String(E2 * KM_JE_KWH) }));
  svg.appendChild(svgText(Math.max(X(E2 * KM_JE_KWH), 90), 312, `${num(E2 * KM_JE_KWH, 0)} km`, { class: "eb-gruen-text" }));
  zeige("ke-mount", svg);
  const mal = K.stufen.map(([, eta], i) => num((eta + (i === k ? d : 0)) / 100)).join(" · ");
  setzeHtml("ke-bilanz", `η = ${mal} ${zeichen(E2 / 100, 3)} <span class="wa">${num(E2 / 100, 3)}</span>, also ${gl(E2, 1)} kWh an den Rädern<br>Strecke bei 15 kWh je 100 km: ${num(E2, 1)} kWh : 15 kWh · 100 km ${zeichen(E2 * KM_JE_KWH, 0).replace("=", "≈")} <span class="wa">${num(E2 * KM_JE_KWH, 0)} km</span><br>${d ? `vorher ${num(E1, 1)} kWh; durch die Verbesserung um ${d} Prozentpunkte ${num(E2 / E1, 2)}-mal so viel` : "Verbessere eine Stufe und vergleiche mit vorher."}`);
  const best = K.stufen.reduce((m, s, i) => (s[1] < K.stufen[m][1] ? i : m), 0);
  setzeText("ke-text", d === 0 ? `Jede Stufe nimmt nur, was die vorige übrig gelassen hat. Deshalb werden die Wirkungsgrade multipliziert. Am schwächsten ist hier: ${K.stufen[best][0].replace("- ", "")}.`
    : k === best ? "Du verbesserst die schwächste Stufe. Jeder Prozentpunkt bringt hier am meisten."
      : `Probiere denselben Gewinn bei der schwächsten Stufe (${K.stufen[best][0].replace("- ", "")}): Dort bringt er mehr.`);
}

// ================= 5. Transport elektrischer Energie =================

const SPANNUNGEN = [20, 110, 220, 380];                  // kV
function renderTransport() {
  const U = SPANNUNGEN[reglerZahl("tr-u")], P = reglerZahl("tr-p"), l = reglerZahl("tr-l"), R = runde(OHM_JE_KM * l, 3);
  const I = (P * 1000) / U, PV = (R * I * I) / 1e6, geht = PV < P, anteil = PV / P;
  setzeText("tr-u-anzeige", `U = ${U} kV`); setzeText("tr-p-anzeige", `P = ${P} MW`); setzeText("tr-l-anzeige", `${l} km, R = ${num(R)} Ω`);
  const svg = flaeche(640, 400, "Fernleitung zwischen Kraftwerk und Stadt mit Verlusten");
  // Energieband: 60 Bildpunkte breit für P; der Verlust geht nach und nach als Wärme an die Luft.
  const y = 80, B = 60, rest = geht ? B * (1 - anteil) : 0;
  svg.appendChild(svgEl("rect", { x: 20, y: y - 16, width: 78, height: 92, rx: 6, class: "eb-kasten" })); svg.appendChild(svgText(59, y - 24, "Kraftwerk", { class: "eb-text" }));
  svg.appendChild(svgText(59, y + 34, `${P} MW`, { class: "eb-gruen-text" }));
  band(svg, [[98, y], [140, y], [500, y], [542, y], [542, y + rest], [500, y + rest], [140, y + B], [98, y + B]], "nutz", { "data-rolle": "band", "data-wert": String(geht ? P - PV : 0) });
  band(svg, [[140, y + B], [500, y + rest], [500, y + B]], "innen", { "data-rolle": "verlust", "data-wert": String(Math.min(PV, P)) });
  svg.appendChild(svgEl("rect", { x: 542, y: y - 16, width: 78, height: 92, rx: 6, class: "eb-kasten" })); svg.appendChild(svgText(581, y - 24, "Stadt", { class: "eb-text" }));
  svg.appendChild(svgText(581, y + 34, geht ? `${num(P - PV, 1)} MW` : "nichts", { class: geht ? "eb-gruen-text" : "eb-rot-text" }));
  // Masten und Leitung über dem Band
  for (const x of [140, 260, 380, 500]) svg.appendChild(svgEl("path", { d: `M ${x - 8} 74 L ${x} 32 L ${x + 8} 74 M ${x - 12} 42 L ${x + 12} 42`, class: "eb-leitung" }));
  svg.appendChild(svgEl("path", { d: "M 140 42 Q 200 56 260 42 Q 320 56 380 42 Q 440 56 500 42", class: "eb-hilfe" }));
  svg.appendChild(svgText(320, 24, `${U} kV, ${num(I, 0)} A`, { class: "eb-blau-text", "data-rolle": "strom", "data-wert": String(I) }));
  svg.appendChild(svgText(320, y + B + 22, geht ? `Wärme an die Luft: ${num(PV, PV < 1 ? 2 : 1)} MW` : `Wärme wäre größer als ${P} MW: So geht es nicht.`, { class: "eb-rot-text" }));
  const D = diagramm(svg, { name: "verlust", x0: 70, y0: 210, b: 530, h: 130, xmin: 0, xmax: 400, ymax: 50, xSchritt: 100, ySchritt: 10, xName: "Spannung U in kV", yName: "Verlust in % der Leistung" });
  const v = (u) => (100 * R * P) / (u * u);              // 100 · R · (P · 10⁶ : (u · 10³))² : (P · 10⁶)
  const ab = Math.max(2, Math.sqrt((100 * R * P) / 50));
  linienzug(D, kurvePunkte(v, ab, 400, 200), { class: "eb-kurve", "data-rolle": "kurve" });
  for (const u of SPANNUNGEN) if (v(u) <= 50) punkt(D, u, v(u), u === U ? "eb-punkt" : "eb-punkt blau", { r: u === U ? 7 : 4.5, "data-rolle": "punkt", "data-u": String(u) });
  zeige("tr-mount", svg);
  setzeHtml("tr-bilanz", `Stromstärke: I = P : U = ${num(P * 1e6)} W : ${num(U * 1000)} V ${gl(I, 1)} A<br>Verlust: P<sub>V</sub> = R · I² = ${num(R)} Ω · (${num(I, 1)} A)² ${zeichen(PV, 3)} <span class="wg">${num(PV, 3)} MW</span><br>${geht ? `Das sind ${num(100 * anteil, 1)} % der ${P} MW.` : `Das ist mehr als die ${P} MW, die hineingehen sollen. Diese Leitung kann so viel bei ${U} kV nicht übertragen.`}`);
  setzeText("tr-text", !geht ? "Bei so kleiner Spannung wäre die Stromstärke zu groß. Erhöhe die Spannung oder übertrage weniger."
    : U === 20 ? "Bei 20 kV ist die Stromstärke groß, und die Drähte werden warm. Diese Spannung nimmt man nur für kurze Strecken in der Region."
      : `Gleiche Leistung bei höherer Spannung heißt kleinere Stromstärke. ${U === 380 ? "Verglichen mit 110 kV ist die Stromstärke 3,5-mal kleiner und der Verlust etwa 12-mal kleiner." : "Weil I im Quadrat steht, sinkt der Verlust besonders stark."}`);
}

// ================= 6. Energie von der Sonne (optional) =================

function renderSonne() {
  const km = reglerZahl("so-k");
  setzeText("so-k-anzeige", `${num(km)} km im Jahr`);
  const svg = flaeche(640, 330, "Flächen für ein Auto, maßstäblich als Quadrate");
  const boden = 280, px = 2, xs = [24, 262, 440];
  const A = HEKTAR.map((h) => (km / h.km) * 10000);
  svg.appendChild(svgText(24, 24, "So viel Fläche braucht ein Auto (2 Bildpunkte je Meter)", { class: "eb-titel", "text-anchor": "start" }));
  HEKTAR.forEach((h, i) => {
    const s = Math.sqrt(A[i]) * px;
    svg.appendChild(svgEl("rect", { x: xs[i], y: F2(boden - s), width: F2(s), height: F2(s), class: `eb-acker ${h.klasse}`, "data-rolle": h.id, "data-wert": String(A[i]) }));
    svg.appendChild(svgText(xs[i], boden + 18, h.name, { class: "eb-klein dunkel", "text-anchor": "start" }));
    svg.appendChild(svgText(xs[i], boden + 34, `${num(A[i], A[i] < 100 ? 1 : 0)} m²`, { class: "eb-text", "text-anchor": "start" }));
  });
  // Ein Mensch von 1,75 m wäre 3,5 Bildpunkte groß — ein Haus mit 10 m Breite zeigt den Maßstab besser.
  svg.appendChild(svgEl("path", { d: `M 580 ${boden} L 580 ${boden - 12} L 590 ${boden - 22} L 600 ${boden - 12} L 600 ${boden} Z`, class: "eb-koerper grau", "data-rolle": "haus" }));
  svg.appendChild(svgText(590, boden + 18, "Haus, 10 m", { class: "eb-klein" }));
  zeige("so-mount", svg);
  setzeHtml("so-bilanz", HEKTAR.map((h, i) => `${h.name}: ${num(km)} km : ${num(h.km)} km je Hektar · 10.000 m² ${gl(A[i], A[i] < 100 ? 1 : 0)} m²`).join("<br>"));
  setzeText("so-text", `Die Solaranlage braucht ${num(A[0] / A[2], 0)}-mal weniger Fläche als der Rapsacker. Sie passt auf ein Dach oder einen Parkplatz.`);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-leistung": {
    q: "Michael und Thomas sind gleich schwer. Michael steigt in 10 s in den zweiten Stock, Thomas in 20 s. Was stimmt?",
    options: ["Michael hat doppelt so viel Energie übertragen.", "Beide haben gleich viel Energie übertragen, Michael mit doppelter Leistung.", "Thomas hat mehr geleistet, weil er länger gebraucht hat.", "Beide hatten dieselbe Leistung."],
    correct: 1,
    explain: "Die Energie m · g · h ist gleich. Leistung ist Energie durch Zeit: halbe Zeit, doppelte Leistung.",
  },
  "quiz-wirkungsgrad": {
    q: "Ein Flaschenzug hat statt zwei jetzt sechs tragende Seilstücke. Was ändert sich beim Heben derselben Last?",
    options: ["Die Hand braucht weniger Kraft, und der Wirkungsgrad steigt.", "Kraft und Wirkungsgrad bleiben gleich.", "Man spart Energie, weil die Kraft kleiner ist.", "Die Hand braucht weniger Kraft, aber insgesamt mehr Energie."],
    correct: 3,
    explain: "Mehr Rollen heißt mehr Reibung und mehr Gewicht, das mitgehoben wird. Die Kraft sinkt, der Seilweg wächst noch stärker, und der Wirkungsgrad fällt.",
  },
  "quiz-motor": {
    q: "Warum ist ein viel zu großer Motor für eine kleine Last keine gute Wahl?",
    options: ["Weil er auch fast ohne Last Energie für die eigene Reibung braucht.", "Weil er die Last zu schnell hebt.", "Weil große Motoren immer einen schlechteren Wirkungsgrad haben.", "Weil seine Wicklung bei kleiner Last durchbrennt."],
    correct: 0,
    explain: "Bei kleiner Last ist die genutzte Energie klein, die Reibung aber fast so groß wie sonst. Am besten passt ein Motor, dessen günstigster Bereich bei der Last liegt.",
  },
  "quiz-kette": {
    q: "Eine Kette hat zwei Stufen mit 90 % und 40 %. Bei welcher bringt eine Verbesserung um 10 Prozentpunkte mehr?",
    options: ["Bei der mit 90 %, denn dann ist sie vollkommen.", "Bei beiden gleich viel, denn 10 sind 10.", "Bei der mit 40 %.", "Bei keiner, der Gesamtwirkungsgrad bleibt gleich."],
    correct: 2,
    explain: "Jetzt: 0,9 · 0,4 = 36 %. Erste Stufe verbessert: 1,0 · 0,4 = 40 %. Zweite verbessert: 0,9 · 0,5 = 45 %. Aus 40 werden 50, das ist ein Viertel mehr; aus 90 werden 100, das ist nur ein Neuntel mehr.",
  },
  "quiz-transport": {
    q: "Eine Leitung überträgt dieselbe Leistung mit zehnfacher Spannung. Was wird aus dem Verlust?",
    options: ["Er wird zehnmal so groß.", "Er sinkt auf ein Zehntel.", "Er bleibt gleich, denn die Leitung ist dieselbe.", "Er sinkt auf ein Hundertstel."],
    correct: 3,
    explain: "Bei P = U · I ist die Stromstärke nur noch ein Zehntel. Im Verlust R · I² steht sie im Quadrat: ein Hundertstel.",
  },
  "quiz-sonne": {
    q: "Warum fährt ein Auto mit Solarstrom von derselben Fläche so viel weiter als mit Rapsöl?",
    options: ["Raps wächst nur im Sommer.", "Pflanzen speichern nur einen sehr kleinen Teil des Sonnenlichts, und der Verbrennungsmotor nutzt davon wieder nur einen Teil.", "Auf einem Feld scheint weniger Sonne.", "Rapsöl ist schwerer als Strom."],
    correct: 1,
    explain: "Es ist eine Wirkungsgradkette. Schon die erste Stufe, die Pflanze, nutzt weniger als ein Prozent des Lichts, ein Solarmodul etwa 20 %.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["le-m", "le-d", "le-p"], renderLeistung);
an(["fz-n", "fz-f", "fz-e", "fz-h"], renderZug);
an(["mo-f", "mo-h"], renderMotor);
an(["ke-w", "ke-k", "ke-d"], renderKette);
an(["tr-u", "tr-p", "tr-l"], renderTransport);
an(["so-k"], renderSonne);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
