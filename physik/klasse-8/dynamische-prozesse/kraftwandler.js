// Seite 3 „Werkzeuge erleichtern die Arbeit“ der Einheit „Dynamische Prozesse“ (Physik, Klasse 8; Themenfeld 4,
// Kapitel 3).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (und Thema 1 und 2):
//   1. Schiefe Ebene: F · l = F_G · h als Messergebnis (ohne Kräftezerlegung — die bräuchte ähnliche Dreiecke, die in
//      der Mathematik erst in Klasse 9 kommen), das Rechteck Kraft · Weg bleibt gleich groß
//   2. Goldene Regel und Arbeit W = F · s in Joule, Hubarbeit F_G · h; die Rechtecke aller Kraftwandler gleich groß
//   3. Hebel: F₁ · a₁ = F₂ · a₂, beim Drehen legen die Enden Wege im Verhältnis a₁ : a₂ zurück (gemessen)
//   4. Rollen und Flaschenzug: F = F_G : n, s = n · h
//   5. Kraft und Energie (Lehrplan TF 4): Kiste ziehen, loslassen, rutschen; ΔE = F · s, innere Energie und Bewegungsenergie
//   6. Anhalteweg (optional): Reaktionsweg und Bremsweg als Flächen im v-t-Diagramm aus Thema 1
// Die Übungsaufgaben stehen in kraftwandler-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zwei, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, flaecheUnter, strecke } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./kraftwandler-aufgaben.js?v=2";

function name(svg, x, y, haupt, index, klasse, anker = "middle") {
  const t = svgText(x, y, haupt, { class: klasse, "text-anchor": anker });
  if (index) { const ts = svgEl("tspan", { dy: 3, "font-size": 9 }); ts.textContent = index; t.appendChild(ts); }
  svg.appendChild(t);
}
const rechteck = (d, b, h, attrs) => d.g.appendChild(svgEl("rect", Object.assign({ x: d.X(0).toFixed(2), y: d.Y(h).toFixed(2), width: (d.X(b) - d.X(0)).toFixed(3), height: (d.Y(0) - d.Y(h)).toFixed(3) }, attrs)));

// ================= 1. Schiefe Ebene =================

const HOEHE = 1;                            // Ladefläche in m

function renderSchiefeEbene() {
  const l = reglerZahl("se-l"), FG = reglerZahl("se-fg"), F = (FG * HOEHE) / l;
  setzeText("se-l-anzeige", `${num(l, 2)} m`);
  setzeText("se-fg-anzeige", `${num(FG)} N`);
  const svg = flaeche(600, 320, "Schiefe Ebene: Kraft und Weg");
  // Die Rampe maßstäblich, 52 Bildpunkte je Meter. Ihr Abstand am Boden ist nur Zeichnung, keine Rechengröße.
  const M = 52, boden = 270, x0 = 40, basis = Math.sqrt(Math.max(0, l * l - HOEHE * HOEHE)) * M, hpx = HOEHE * M;
  svg.appendChild(svgEl("line", { x1: 20, x2: 340, y1: boden, y2: boden, class: "dp-boden" }));
  svg.appendChild(svgEl("rect", { x: (x0 + basis).toFixed(2), y: boden - hpx, width: 46, height: hpx, class: "dp-koerper grau" }));
  svg.appendChild(svgEl("line", { x1: x0, y1: boden, x2: (x0 + basis).toFixed(2), y2: boden - hpx, class: "dp-seil", "data-rolle": "rampe", "data-l": String(l) }));
  svg.appendChild(svgEl("line", { x1: (x0 + basis + 58).toFixed(2), x2: (x0 + basis + 58).toFixed(2), y1: boden, y2: boden - hpx, class: "dp-hilfe" }));
  svg.appendChild(svgText(x0 + basis + 64, boden - hpx / 2 + 4, "h = 1 m", { class: "dp-klein", "text-anchor": "start" }));
  // Das Fass in der Mitte der Rampe; Kraft entlang der Rampe (rot), Gewichtskraft senkrecht nach unten (orange),
  // beide 0,08 Bildpunkte je Newton — bei 800 N reicht der Gewichtspfeil sonst unter den Rand.
  const ux = basis / (l * M), uy = -hpx / (l * M), r = 14;
  const cx = x0 + (basis / 2) + uy * r, cy = boden - hpx / 2 - ux * r;
  svg.appendChild(svgEl("circle", { cx: cx.toFixed(2), cy: cy.toFixed(2), r, class: "dp-koerper orange" }));
  pfeil(svg, cx, cy, cx + ux * 0.08 * F, cy + uy * 0.08 * F, "rot", { "data-rolle": "kraft" });
  pfeil(svg, cx, cy, cx, cy + 0.08 * FG, "orange", { "data-rolle": "gewicht" });
  name(svg, cx + ux * 0.08 * F + 6, cy + uy * 0.08 * F - 4, "F", "", "dp-rot-text", "start");
  name(svg, cx - 8, cy + 0.08 * FG, "F", "G", "dp-orange-text", "end");
  // Die Länge steht unter dem Boden: Auf der Rampe läge sie unter dem Gewichtspfeil.
  svg.appendChild(svgText(x0 + Math.max(basis, 40) / 2 + 20, boden + 18, `Rampe l = ${num(l, 2)} m`, { class: "dp-klein", "text-anchor": "start" }));
  const d = diagramm(svg, { name: "kraft-weg", x0: 380, y0: 30, b: 190, h: 230, xmin: 0, xmax: 5, ymin: 0, ymax: 800, xSchritt: 1, ySchritt: 100, xStellen: 0, yStellen: 0, xName: "Weg in m", yName: "Kraft in N" });
  rechteck(d, HOEHE, FG, { class: "dp-flaeche alt", "data-rolle": "rechteck-senkrecht" });
  rechteck(d, l, F, { class: "dp-flaeche", "data-rolle": "rechteck-rampe" });
  linienzug(d, kurvePunkte((s) => (FG * HOEHE) / s, (FG * HOEHE) / 800, 5, 160), { class: "dp-kurve blass", "data-rolle": "hyperbel" });
  punkt(d, l, F, "dp-punkt", { "data-rolle": "jetzt" });
  zeige("se-mount", svg);
  setzeHtml("se-bilanz",
    `F = F<sub>G</sub> · ${bruch("h", "l")} = ${num(FG)} N · ${bruch("1 m", num(l, 2) + " m")} ${zeichen(F, 2)} <strong data-rolle="f">${num(F, 2)}</strong> N<br>` +
    `Kraft · Weg: ${num(F, 2)} N · ${num(l, 2)} m ${zeichen(F * l, 2)} <strong data-rolle="fl">${num(F * l, 2)}</strong> N · m &nbsp; senkrecht: ${num(FG)} N · 1 m = <strong data-rolle="fgh">${num(FG * HOEHE)}</strong> N · m — gleich`);
  setzeText("se-text", l === HOEHE
    ? "Bei l = 1 m geht es senkrecht nach oben: Michael braucht die ganze Gewichtskraft."
    : `Mit der ${num(l, 2)} m langen Rampe braucht Michael nur ${num(F, 2)} N statt ${num(FG)} N — dafür ist sein Weg ${num(l, 2)}-mal so lang. Das grüne Rechteck ist genau so groß wie das gestrichelte.`);
}

// ================= 2. Goldene Regel und Arbeit =================

function renderArbeit() {
  const FG = reglerZahl("ar-fg"), h = reglerZahl("ar-h"), n = reglerZahl("ar-n");
  setzeText("ar-fg-anzeige", `${num(FG)} N`);
  setzeText("ar-h-anzeige", `${num(h, 1)} m`);
  setzeText("ar-n-anzeige", String(n));
  const F = FG / n, s = n * h, W = F * s;
  const svg = flaeche(600, 320, "Goldene Regel: Kraft-Weg-Rechtecke gleicher Fläche");
  const d = diagramm(svg, { name: "arbeit", x0: 70, y0: 30, b: 500, h: 240, xmin: 0, xmax: 18, ymin: 0, ymax: 1000, xSchritt: 1, ySchritt: 100, xStellen: 0, yStellen: 0, xName: "Weg s in m", yName: "Kraft F in N" });
  // Alle Teiler 1 bis 6 blass, der eingestellte grün: Die Rechtecke sind verschieden geformt, aber gleich groß.
  for (let k = 1; k <= 6; k++) if (k !== n) rechteck(d, k * h, FG / k, { class: "dp-flaeche alt", "data-rolle": `rechteck-${k}` });
  rechteck(d, s, F, { class: "dp-flaeche", "data-rolle": "rechteck" });
  linienzug(d, kurvePunkte((x) => W / x, W / 1000, 18, 200), { class: "dp-kurve blass", "data-rolle": "hyperbel" });
  punkt(d, s, F, "dp-punkt", { "data-rolle": "jetzt" });
  // Die Mitte des grünen Rechtecks liegt bei n ≤ 3 genau auf der Oberkante eines gestrichelten (F_G : 2n), bei geradem n
  // auf einer senkrechten Kante — einen freien Platz gibt es nicht. Deshalb stellt ein Rand in Hintergrundfarbe die
  // Schrift frei (dp-frei).
  d.g.appendChild(svgText(d.X(s / 2), d.Y(F / 2) + 4, `W = ${num(W)} J`, { class: "dp-gruen-text dp-frei" }));
  zeige("ar-mount", svg);
  setzeHtml("ar-bilanz",
    `F = ${bruch("F<sub>G</sub>", "n")} = ${bruch(num(FG) + " N", String(n))} ${zeichen(F, 2)} <strong data-rolle="f">${num(F, 2)}</strong> N &nbsp; s = n · h = ${n} · ${num(h, 1)} m = <strong data-rolle="s">${num(s, 1)}</strong> m<br>` +
    `W = F · s = ${num(F, 2)} N · ${num(s, 1)} m ${zeichen(W, 2)} <strong data-rolle="w">${num(W, 2)}</strong> J &nbsp; Hubarbeit F<sub>G</sub> · h = ${num(FG)} N · ${num(h, 1)} m = <strong data-rolle="hub">${num(FG * h, 2)}</strong> J`);
  setzeText("ar-text", n === 1
    ? `Ohne Werkzeug: ${num(FG)} N über ${num(h, 1)} m. Teile die Kraft — und sieh, wie das Rechteck schmaler und länger wird.`
    : `Ein ${n}-tel der Kraft, der ${n}-fache Weg: Das grüne Rechteck ist ${n}-mal so lang und ${n}-mal so niedrig wie das ohne Werkzeug — sein Flächeninhalt, die Arbeit, bleibt ${num(W)} J.`);
}

// ================= 3. Hebel =================

// Der Drehpunkt sitzt 100 Bildpunkte über dem Boden: Bei 20° reicht das 2,1 m lange Ende 86 Bildpunkte tiefer.
const PX_M = 120, DREH = { x: 300, y: 150 }, BODEN = 250;

function renderHebel() {
  const F2 = reglerZahl("he-f2"), a2 = reglerZahl("he-a2"), a1 = reglerZahl("he-a1"), grad = reglerZahl("he-w");
  setzeText("he-f2-anzeige", `${num(F2)} N`);
  setzeText("he-a2-anzeige", `${num(a2, 2)} m`);
  setzeText("he-a1-anzeige", `${num(a1, 2)} m`);
  setzeText("he-w-anzeige", `${grad}°`);
  const F1 = (F2 * a2) / a1, w = (grad * Math.PI) / 180;
  const svg = flaeche(600, 320, "Hebel im Gleichgewicht");
  // Gedreht wird gegen den Uhrzeigersinn: rechts (Kraft) nach unten, links (Last) nach oben.
  const P = (a) => ({ x: DREH.x + a * PX_M * Math.cos(w), y: DREH.y + a * PX_M * Math.sin(w) });
  const L = P(-2.1), R = P(2.1), PL = P(-a2), PR = P(a1);
  svg.appendChild(svgEl("path", { d: `M ${DREH.x} ${DREH.y} L ${DREH.x - 18} ${BODEN} L ${DREH.x + 18} ${BODEN} Z`, class: "dp-koerper grau" }));
  svg.appendChild(svgEl("line", { x1: 20, x2: 580, y1: BODEN, y2: BODEN, class: "dp-boden" }));
  svg.appendChild(svgEl("line", { x1: L.x.toFixed(2), y1: L.y.toFixed(2), x2: R.x.toFixed(2), y2: R.y.toFixed(2), class: "dp-seil", "stroke-width": 6, "data-rolle": "balken" }));
  // Marken alle 0,25 m auf dem Balken.
  for (let k = -8; k <= 8; k++) {
    const q = P(k / 4), lang = k % 2 === 0;
    svg.appendChild(svgEl("line", { x1: (q.x + 5 * Math.sin(w) * (lang ? 1.6 : 1)).toFixed(2), y1: (q.y - 5 * Math.cos(w) * (lang ? 1.6 : 1)).toFixed(2), x2: (q.x - 5 * Math.sin(w) * (lang ? 1.6 : 1)).toFixed(2), y2: (q.y + 5 * Math.cos(w) * (lang ? 1.6 : 1)).toFixed(2), class: "dp-skala", "data-wert-x": String(k / 4) }));
  }
  svg.appendChild(svgEl("circle", { cx: DREH.x, cy: DREH.y, r: 4, class: "dp-rad", "data-rolle": "drehpunkt" }));
  // Last: Kiste unter dem Balken an a₂, Gewichtskraft nach unten; Kraft: Pfeil auf den Balken an a₁ nach unten.
  // Beide Pfeile 0,12 Bildpunkte je Newton.
  svg.appendChild(svgEl("line", { x1: PL.x.toFixed(2), x2: PL.x.toFixed(2), y1: PL.y.toFixed(2), y2: (PL.y + 18).toFixed(2), class: "dp-seil" }));
  svg.appendChild(svgEl("rect", { x: (PL.x - 18).toFixed(2), y: (PL.y + 18).toFixed(2), width: 36, height: 30, class: "dp-koerper orange", "data-rolle": "last" }));
  pfeil(svg, PL.x, PL.y + 48, PL.x, PL.y + 48 + 0.12 * F2, "orange", { "data-rolle": "f2" });
  name(svg, PL.x - 8, PL.y + 48 + 0.12 * F2, "F", "2", "dp-orange-text", "end");
  pfeil(svg, PR.x, PR.y - 6 - 0.12 * F1, PR.x, PR.y - 6, "rot", { "data-rolle": "f1" });
  name(svg, PR.x + 8, PR.y - 10 - 0.06 * F1, "F", "1", "dp-rot-text", "start");
  // Arme als Maßlinien über dem waagerechten Balken (beim Drehen bleiben sie, wo der Balken anfangs lag).
  const ym = DREH.y - 60;
  svg.appendChild(svgEl("line", { x1: DREH.x - a2 * PX_M, x2: DREH.x, y1: ym, y2: ym, class: "dp-hilfe", "data-rolle": "arm-2" }));
  svg.appendChild(svgEl("line", { x1: DREH.x, x2: DREH.x + a1 * PX_M, y1: ym, y2: ym, class: "dp-hilfe", "data-rolle": "arm-1" }));
  name(svg, DREH.x - (a2 * PX_M) / 2, ym - 6, "a", "2", "dp-orange-text");
  name(svg, DREH.x + (a1 * PX_M) / 2, ym - 6, "a", "1", "dp-rot-text");
  let wege = "";
  if (grad > 0) {
    // Wie weit jedes Ende senkrecht gewandert ist — gemessen an der Zeichnung, im Verhältnis der Arme.
    const h1 = a1 * Math.sin(w), h2 = a2 * Math.sin(w);
    svg.appendChild(svgEl("line", { x1: (PR.x + 26).toFixed(2), x2: (PR.x + 26).toFixed(2), y1: DREH.y, y2: PR.y.toFixed(2), class: "dp-sekante", "data-rolle": "weg-1" }));
    svg.appendChild(svgEl("line", { x1: (PL.x - 26).toFixed(2), x2: (PL.x - 26).toFixed(2), y1: DREH.y, y2: PL.y.toFixed(2), class: "dp-sekante", "data-rolle": "weg-2" }));
    // Die Produkte rechnen mit den angezeigten Zahlen (Kraft auf zwei Stellen, Wege auf Millimeter), damit man sie
    // nachrechnen kann. Die gemessenen Wege sind gerundet, deshalb weichen die Produkte ein wenig voneinander ab — die
    // Seite sagt das dazu, statt mit ungerundeten Werten eine Gleichheit vorzuführen, die die Zahlen nicht zeigen.
    const F1z = Math.round(F1 * 100) / 100, h1z = Math.round(h1 * 1000) / 10, h2z = Math.round(h2 * 1000) / 10;
    const w1 = F1z * h1z, w2 = F2 * h2z;
    wege = `<br>gemessen: Das Kraftende geht <strong data-rolle="h1">${num(h1z, 1)}</strong> cm hinunter, die Last <strong data-rolle="h2">${num(h2z, 1)}</strong> cm hinauf — Verhältnis ${num(h1 / h2, 2)} = a<sub>1</sub> : a<sub>2</sub>` +
      `<br>F<sub>1</sub> · Weg = ${num(F1z, 2)} N · ${num(h1z, 1)} cm ${zeichen(w1, 0)} <strong data-rolle="w1">${num(w1, 0)}</strong> N · cm, F<sub>2</sub> · Weg = ${num(F2)} N · ${num(h2z, 1)} cm ${zeichen(w2, 0)} <strong data-rolle="w2">${num(w2, 0)}</strong> N · cm` +
      (Math.round(w1) === Math.round(w2) ? " — gleich" : " — gleich bis auf das Runden der gemessenen Wege");
  }
  zeige("he-mount", svg);
  setzeHtml("he-bilanz",
    `F<sub>2</sub> · a<sub>2</sub> = ${num(F2)} N · ${num(a2, 2)} m = <strong data-rolle="m2">${num(F2 * a2, 2)}</strong> N · m<br>` +
    `F<sub>1</sub> = ${bruch("F<sub>2</sub> · a<sub>2</sub>", "a<sub>1</sub>")} = ${bruch(num(F2 * a2, 2) + " N · m", num(a1, 2) + " m")} ${zeichen(F1, 2)} <strong data-rolle="f1">${num(F1, 2)}</strong> N` + wege);
  setzeText("he-text", grad === 0
    ? `Mit ${num(F1, 2)} N am ${num(a1, 2)} m langen Kraftarm hält der Hebel die Last von ${num(F2)} N am ${num(a2, 2)} m langen Lastarm im Gleichgewicht. Dreh den Hebel, um die Wege zu vergleichen.`
    // Drei Fälle: Ist der Kraftarm kürzer, spart der Hebel keine Kraft, sondern Weg — der Satz darf dann nicht „weniger
    // Kraft“ sagen.
    : a1 > a2 ? `Das Kraftende wandert ${num(a1 / a2, 2)}-mal so weit wie die Last — dafür braucht man nur ${num(F1, 2)} N statt ${num(F2)} N.`
      : a1 < a2 ? `Der Kraftarm ist kürzer als der Lastarm: Das Kraftende wandert nur ${num(a1 / a2, 2)}-mal so weit wie die Last, dafür braucht man mehr Kraft — ${num(F1, 2)} N statt ${num(F2)} N. Ein solcher Hebel spart keine Kraft, aber er verlängert den Weg der Last.`
        : `Gleich lange Arme: Beide Enden wandern gleich weit, und man braucht so viel Kraft, wie die Last wiegt — ${num(F2)} N.`);
}

// ================= 4. Flaschenzug =================

const ABST = 24, PX_H = 60, SEIL0 = 250;   // Abstand der Seilstücke, Bildpunkte je m Hub, Anfang der Seilwegskala

function renderFlaschenzug() {
  const n = reglerZahl("fz-n"), FG = reglerZahl("fz-fg"), h = Math.round(reglerZahl("fz-h") * 10) / 10;
  setzeText("fz-n-anzeige", String(n));
  setzeText("fz-fg-anzeige", `${num(FG)} N`);
  setzeText("fz-h-anzeige", `${num(h, 1)} m`);
  const F = FG / n, s = n * h;
  const svg = flaeche(600, 330, "Flaschenzug");
  const oben = 46, untenRuhe = 200, unten = untenRuhe - h * PX_H, x0 = 60, r = ABST / 2;
  svg.appendChild(svgEl("rect", { x: 30, y: 14, width: 230, height: 10, class: "dp-koerper grau" }));
  const xs = Array.from({ length: n + 1 }, (_, i) => x0 + i * ABST);
  // Seilstücke 1 … n tragen; zwischen ihnen abwechselnd lose (unten) und feste (oben) Rollen. Bei gerader Zahl beginnt
  // das Seil oben an der Decke, bei ungerader unten an der losen Flasche — so endet das letzte Stück immer oben.
  const anfangOben = n % 2 === 0;
  if (anfangOben) svg.appendChild(svgEl("line", { x1: xs[0], x2: xs[0], y1: 24, y2: oben, class: "dp-seil" }));
  const teile = [];
  for (let i = 0; i < n; i++) {
    svg.appendChild(svgEl("line", { x1: xs[i], x2: xs[i], y1: oben, y2: unten.toFixed(2), class: "dp-seil", "data-rolle": "tragend" }));
    const rolleUnten = anfangOben ? i % 2 === 0 : i % 2 === 1;
    if (i < n - 1) teile.push([xs[i] + r, rolleUnten ? unten : oben, rolleUnten]);
  }
  for (const [cx, cy, istUnten] of teile) {
    svg.appendChild(svgEl("circle", { cx, cy: cy.toFixed(2), r: r - 1, class: istUnten ? "dp-koerper" : "dp-koerper grau", "data-rolle": istUnten ? "lose-rolle" : "feste-rolle" }));
    svg.appendChild(svgEl("path", { d: istUnten ? `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}` : `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`, class: "dp-seil" }));
    if (!istUnten) svg.appendChild(svgEl("line", { x1: cx, x2: cx, y1: 24, y2: cy, class: "dp-seil" }));
  }
  // Die oberste feste Rolle lenkt das Seil zur Hand um: vom letzten tragenden Stück über den Scheitel (Viertelkreis),
  // dann waagerecht nach rechts. Dieses Zugseil trägt nicht mit.
  const ux = xs[n - 1] + r;
  svg.appendChild(svgEl("circle", { cx: ux, cy: oben, r: r - 1, class: "dp-koerper grau", "data-rolle": "umlenkrolle" }));
  svg.appendChild(svgEl("path", { d: `M ${ux - r} ${oben} A ${r} ${r} 0 0 1 ${ux} ${oben - r}`, class: "dp-seil" }));
  svg.appendChild(svgEl("line", { x1: ux, x2: ux, y1: 24, y2: oben, class: "dp-seil" }));
  const xHand = SEIL0 + s * 50;
  svg.appendChild(svgEl("line", { x1: ux, x2: xHand.toFixed(2), y1: oben - r, y2: oben - r, class: "dp-seil", "data-rolle": "zugseil" }));
  pfeil(svg, xHand, oben - r, xHand + 0.1 * F + 12, oben - r, "rot", { "data-rolle": "kraft" });
  name(svg, xHand + 0.1 * F + 16, oben - r + 4, "F", "", "dp-rot-text", "start");
  const st = strecke(svg, "seilweg", { x0: SEIL0, x1: SEIL0 + 300, y: 70, bis: 6, schritt: 0.5, beschriftung: 1, einheit: "m" });
  st.g.appendChild(svgEl("line", { x1: xHand.toFixed(2), x2: xHand.toFixed(2), y1: oben - r - 8, y2: 76, class: "dp-mitte", "data-rolle": "hand" }));
  svg.appendChild(svgText(SEIL0, 104, "gezogenes Seil", { class: "dp-klein", "text-anchor": "start" }));
  // Untere Flasche mit der Last (bei n = 1 hängt die Last direkt am Seil).
  const xm = (xs[0] + xs[n - 1]) / 2;
  if (n > 1) svg.appendChild(svgEl("line", { x1: xs[0], x2: xs[n - 1], y1: unten.toFixed(2), y2: unten.toFixed(2), class: "dp-seil", "stroke-width": 3 }));
  svg.appendChild(svgEl("line", { x1: xm, x2: xm, y1: (unten + (n > 1 ? r : 0)).toFixed(2), y2: (unten + 26).toFixed(2), class: "dp-seil" }));
  svg.appendChild(svgEl("rect", { x: xm - 26, y: (unten + 26).toFixed(2), width: 52, height: 36, class: "dp-koerper orange", "data-rolle": "last" }));
  pfeil(svg, xm, unten + 62, xm, unten + 62 + 0.1 * FG, "orange", { "data-rolle": "fg" });
  name(svg, xm + 8, unten + 66 + 0.1 * FG, "F", "G", "dp-orange-text", "start");
  // Hubhöhe: Skala links neben der Last.
  const hs = svgEl("g", { "data-skala": "hub" });
  svg.appendChild(hs);
  for (let k = 0; k <= 10; k++) {
    const y = untenRuhe + 26 - k * 0.1 * PX_H;
    hs.appendChild(svgEl("line", { x1: 22, x2: k % 5 ? 27 : 31, y1: y.toFixed(2), y2: y.toFixed(2), class: "dp-skala", "data-wert": String(k / 10) }));
  }
  hs.appendChild(svgEl("line", { x1: 22, x2: 22, y1: untenRuhe + 26 - PX_H, y2: untenRuhe + 26, class: "dp-skala" }));
  hs.appendChild(svgEl("line", { x1: 18, x2: xm - 26, y1: (unten + 26).toFixed(2), y2: (unten + 26).toFixed(2), class: "dp-hilfe", "data-rolle": "hubhoehe" }));
  svg.appendChild(svgText(16, untenRuhe + 30 - PX_H, "1 m", { class: "dp-klein", "text-anchor": "end" }));
  svg.appendChild(svgText(16, untenRuhe + 30, "0", { class: "dp-klein", "text-anchor": "end" }));
  zeige("fz-mount", svg);
  setzeHtml("fz-bilanz",
    `F = ${bruch("F<sub>G</sub>", "n")} = ${bruch(num(FG) + " N", String(n))} ${zeichen(F, 2)} <strong data-rolle="f">${num(F, 2)}</strong> N &nbsp; s = n · h = ${n} · ${num(h, 1)} m = <strong data-rolle="s">${num(s, 1)}</strong> m<br>` +
    `F · s ${zeichen(F * s, 2)} <strong data-rolle="w">${num(F * s, 2)}</strong> J &nbsp; F<sub>G</sub> · h = ${num(FG)} N · ${num(h, 1)} m = ${num(FG * h, 2)} J`);
  setzeText("fz-text", n === 1
    ? "Eine feste Rolle: Sie lenkt das Seil nur um. Die Kraft ist so groß wie die Gewichtskraft, der Seilweg so lang wie die Hubhöhe."
    : `${n} Seilstücke tragen die Last, jedes ${num(F, 2)} N. Hebt sich die Last um ${num(h, 1)} m, wird jedes Stück ${num(h, 1)} m kürzer — gezogen werden ${num(s, 1)} m Seil.`);
}

// ================= 5. Kraft und Energie =================

// Gezogen wird 2 m weit mit F, danach rutscht die Kiste, bis F · 2 m = F_R · (ganzer Weg) ist. Der Regler zählt Schritte
// statt Meter: 0 bis 8 beim Ziehen, 8 bis 20 beim Rutschen — so trifft er das Loslassen und den Stillstand immer genau.
const ZUGWEG = 2, SCHRITTE_ZUG = 8, SCHRITTE = 20, M_KISTE = 10;
export function kistenOrt(F, FR, k) {
  const ganz = (F * ZUGWEG) / FR;
  return k <= SCHRITTE_ZUG ? (ZUGWEG * k) / SCHRITTE_ZUG : ZUGWEG + ((ganz - ZUGWEG) * (k - SCHRITTE_ZUG)) / (SCHRITTE - SCHRITTE_ZUG);
}

function renderEnergie() {
  const F = reglerZahl("en-f"), FR = reglerZahl("en-fr"), k = reglerZahl("en-t"), s = kistenOrt(F, FR, k), zieht = k < SCHRITTE_ZUG, steht = k === SCHRITTE;
  setzeText("en-f-anzeige", `${num(F)} N`);
  setzeText("en-fr-anzeige", `${num(FR)} N`);
  setzeText("en-t-anzeige", `s ${zeichen(s, 2)} ${num(s, 2)} m${k === SCHRITTE_ZUG ? " — losgelassen" : steht ? " — Stillstand" : ""}`);
  const rein = F * Math.min(s, ZUGWEG), innen = FR * s, bewegung = steht ? 0 : rein - innen;
  const svg = flaeche(600, 420, "Eine Kiste wird gezogen, losgelassen und rutscht bis zum Stillstand: Kräfte oben, Energie unten");
  const d = diagramm(svg, { name: "energie", x0: 60, y0: 140, b: 520, h: 130, xmin: 0, xmax: 13, ymin: 0, ymax: 60, xSchritt: 1, ySchritt: 10, xStellen: 0, yStellen: 0, xName: "Weg s in m", yName: "Kraft in N" });
  // Die Kiste steht mit ihrer hinteren Kante beim Weg s, genau über derselben Stelle des Diagramms.
  const X = d.X(s), y = 96;
  svg.appendChild(svgEl("line", { x1: 20, x2: 590, y1: y, y2: y, class: "dp-boden" }));
  svg.appendChild(svgEl("line", { x1: d.X(ZUGWEG).toFixed(2), x2: d.X(ZUGWEG).toFixed(2), y1: 26, y2: d.Y(0).toFixed(2), class: "dp-hilfe", "data-rolle": "loslassen" }));
  svg.appendChild(svgText(d.X(ZUGWEG), 18, "loslassen", { class: "dp-klein" }));
  svg.appendChild(svgEl("line", { x1: X.toFixed(2), x2: X.toFixed(2), y1: y, y2: d.Y(0).toFixed(2), class: "dp-hilfe", "data-rolle": "ort" }));
  svg.appendChild(svgEl("rect", { x: X.toFixed(2), y: y - 32, width: 36, height: 32, class: "dp-koerper", "data-rolle": "kiste" }));
  // Kräfte: 1 Bildpunkt je Newton. Zugkraft nur bis zum Loslassen, Reibung nur, solange die Kiste rutscht.
  if (zieht && k > 0) {
    pfeil(svg, X + 36, y - 20, X + 36 + F, y - 20, "rot", { "data-rolle": "zug" });
    name(svg, X + 42 + F, y - 16, "F", "", "dp-rot-text", "start");
  }
  if (!steht && k > 0) {
    pfeil(svg, X, y - 6, X - FR, y - 6, "orange", { "data-rolle": "reibung" });
    name(svg, X - FR - 4, y - 8, "F", "R", "dp-orange-text dp-frei", "end");
  }
  // Geschwindigkeit: aus der resultierenden Kraft und Thema 1; 9 Bildpunkte je m/s, nur zum Vergleichen.
  const v = Math.sqrt((2 * bewegung) / M_KISTE);
  if (v > 0.2) {
    pfeil(svg, X + 4, y - 44, X + 4 + 9 * v, y - 44, "blau", { "data-rolle": "v" });
    name(svg, X + 8 + 9 * v, y - 40, "v", "", "dp-blau-text", "start");
  }
  // Kraft-Weg-Diagramm: das Rechteck der Zugkraft und das der Reibung. Am Ende sind sie gleich groß.
  if (s > 0) {
    rechteck(d, Math.min(s, ZUGWEG), F, { class: "dp-flaeche rot", "data-rolle": "flaeche-zug" });
    rechteck(d, s, FR, { class: "dp-flaeche orange", "data-rolle": "flaeche-reibung" });
  }
  // Energiebalken: 3,7 Bildpunkte je Joule — bei höchstens 120 J passt die Zahl noch daneben. Oben, was übertragen wurde; unten, wo es jetzt steckt.
  const jx = 3.7, xb = 95;
  const balken = (yb, von, E, klasse, rolleB) => svg.appendChild(svgEl("rect", { x: (xb + jx * von).toFixed(2), y: yb, width: (jx * E).toFixed(3), height: 20, class: `dp-flaeche ${klasse}`, "data-rolle": rolleB }));
  svg.appendChild(svgText(xb - 8, 341, "übertragen", { class: "dp-klein", "text-anchor": "end" }));
  svg.appendChild(svgText(xb - 8, 371, "jetzt in", { class: "dp-klein", "text-anchor": "end" }));
  balken(327, 0, rein, "rot", "balken-zug");
  balken(357, 0, innen, "orange", "balken-innen");
  balken(357, innen, bewegung, "blau", "balken-bewegung");
  svg.appendChild(svgText(xb + jx * rein + 8, 341, `${num(rein, 1)} J`, { class: "dp-rot-text", "text-anchor": "start" }));
  svg.appendChild(svgText(xb, 398, `innerer Energie ${num(innen, 1)} J`, { class: "dp-orange-text", "text-anchor": "start" }));
  svg.appendChild(svgText(xb + 190, 398, `Bewegungsenergie ${num(bewegung, 1)} J`, { class: "dp-blau-text", "text-anchor": "start" }));
  zeige("en-mount", svg);
  const g = (x) => zeichen(x, 2);
  setzeHtml("en-bilanz",
    `<strong>Kräfte:</strong> ${k === 0 || steht ? "Die Kiste ruht; keine Zugkraft, keine Reibung." : zieht ? `F − F<sub>R</sub> = ${num(F)} N − ${num(FR)} N = <strong data-rolle="fres">${num(F - FR)}</strong> N nach vorn` : `nur noch F<sub>R</sub> = <strong data-rolle="fres">${num(FR)}</strong> N, nach hinten`}<br>` +
    `<strong>Energie:</strong> übertragen F · s = ${num(F)} N · ${num(Math.min(s, ZUGWEG), 2)} m ${g(rein)} <strong data-rolle="rein">${num(rein, 2)}</strong> J<br>` +
    `durch Reibung in innere Energie: F<sub>R</sub> · s = ${num(FR)} N · ${num(s, 2)} m ${g(innen)} <strong data-rolle="innen">${num(innen, 2)}</strong> J; ` +
    `Bewegungsenergie: ${num(rein, 2)} J − ${num(innen, 2)} J ${g(bewegung)} <strong data-rolle="bewegung">${num(bewegung, 2)}</strong> J`);
  setzeText("en-text", k === 0
    ? "Start: Die Kiste ruht. Schieb den Regler nach rechts, dann zieht Johannes."
    : zieht
      ? "Johannes zieht: Die Zugkraft ist größer als die Reibung, die Kiste wird schneller. Von der übertragenen Energie wird ein Teil sofort zu innerer Energie."
      : k === SCHRITTE_ZUG
        ? "Johannes lässt los: Von jetzt an kommt keine Energie mehr dazu. Der rote Balken wächst nicht weiter."
        : steht
          ? "Stillstand: Beide Flächen im Diagramm sind gleich groß. Die ganze übertragene Energie steckt jetzt als innere Energie in Kiste und Boden — verschwunden ist nichts."
          : "Die Kiste rutscht allein weiter: Nur die Reibung wirkt noch und bremst. Bewegungsenergie wird Meter für Meter zu innerer Energie, die Summe bleibt gleich.");
}

// ================= 6. Anhalteweg (optional) =================

const BREMS = { trocken: 8, nass: 5 }, T_REAKTION = 1, M_AUTO = 1200;

export function anhalteweg(kmh, a) {
  const v = kmh / 3.6, tB = v / a;
  return { v, sR: v * T_REAKTION, tB, sB: 0.5 * v * tB };
}

function renderAutofahren() {
  const kmh = reglerZahl("au-v"), str = wahl("au-strasse"), a = BREMS[str], w = anhalteweg(kmh, a);
  setzeText("au-v-anzeige", `${num(kmh)} km/h`);
  const svg = flaeche(600, 330, "Reaktionsweg und Bremsweg");
  svg.appendChild(svgEl("rect", { x: 30, y: 34, width: 540, height: 14, class: "dp-strasse" }));
  const st = strecke(svg, "strasse", { x0: 40, x1: 560, y: 48, bis: 180, schritt: 10, beschriftung: 30, einheit: "m" });
  st.g.appendChild(svgEl("rect", { x: st.X(0), y: 36, width: (st.X(w.sR) - st.X(0)).toFixed(2), height: 10, class: "dp-flaeche orange", "data-rolle": "reaktionsweg" }));
  st.g.appendChild(svgEl("rect", { x: st.X(w.sR).toFixed(2), y: 36, width: (st.X(w.sR + w.sB) - st.X(w.sR)).toFixed(2), height: 10, class: "dp-flaeche", "data-rolle": "bremsweg" }));
  const d = diagramm(svg, { name: "anhalten", x0: 60, y0: 110, b: 500, h: 170, xmin: 0, xmax: 9, ymin: 0, ymax: 40, xSchritt: 1, ySchritt: 10, xStellen: 0, yStellen: 0, xName: "t in s", yName: "v in m/s" });
  const tE = T_REAKTION + w.tB;
  flaecheUnter(d, [[0, w.v], [T_REAKTION, w.v]], { class: "dp-flaeche orange", "data-rolle": "flaeche-reaktion" });
  flaecheUnter(d, [[T_REAKTION, w.v], [tE, 0]], { class: "dp-flaeche", "data-rolle": "flaeche-bremsen" });
  linienzug(d, [[0, w.v], [T_REAKTION, w.v], [tE, 0]], { class: "dp-kurve", "data-rolle": "verlauf" });
  d.g.appendChild(svgText(d.X(0.5), d.Y(w.v / 2) + 4, "Reaktion", { class: "dp-orange-text" }));
  if (w.tB > 1.2) d.g.appendChild(svgText(d.X(T_REAKTION + w.tB / 3), d.Y(w.v / 3) + 4, "Bremsen", { class: "dp-gruen-text" }));
  zeige("au-mount", svg);
  setzeHtml("au-bilanz",
    `v = ${num(kmh)} km/h = ${num(kmh)} : 3,6 m/s ${zeichen(w.v, 2)} <strong data-rolle="v">${zwei(w.v)}</strong> m/s<br>` +
    `Reaktionsweg: s<sub>R</sub> = v · 1 s ${zeichen(w.sR, 2)} <strong data-rolle="sr">${zwei(w.sR)}</strong> m &nbsp; Bremszeit: t<sub>B</sub> = v : a ${zeichen(w.tB, 2)} <strong data-rolle="tb">${zwei(w.tB)}</strong> s<br>` +
    `Bremsweg: s<sub>B</sub> = ½ · v · t<sub>B</sub> ${zeichen(w.sB, 2)} <strong data-rolle="sb">${zwei(w.sB)}</strong> m &nbsp; Anhalteweg ${zeichen(w.sR + w.sB, 2)} <strong data-rolle="anhalteweg">${zwei(w.sR + w.sB)}</strong> m<br>` +
    `Bremskraft für ein Auto von 1200 kg: F = m · a = 1200 kg · ${num(a)} m/s² = <strong data-rolle="kraft">${num(M_AUTO * a)}</strong> N`);
  setzeText("au-text", `Bei ${num(kmh)} km/h auf ${str === "trocken" ? "trockener" : "nasser"} Straße kommt das Auto erst nach ${zwei(w.sR + w.sB)} m zum Stehen. Der Reaktionsweg wächst mit v, der Bremsweg viel schneller: Das Dreieck wird mit v zugleich höher und breiter.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-schiefe-ebene": {
    q: "Eine Kiste mit der Gewichtskraft 800 N soll auf 1 m Höhe. Mit welcher Kraft muss man sie eine 4 m lange Rampe hinaufziehen (ohne Reibung)?",
    options: ["3200 N", "800 N", "200 N", "400 N"],
    correct: 2,
    explain: "F = Gewichtskraft · h : l = 800 N · 1 m : 4 m = 200 N. Dafür ist der Weg viermal so lang wie die Höhe: 200 N · 4 m = 800 N · 1 m. 3200 N entsteht, wenn man mit l malnimmt statt teilt.",
  },
  "quiz-arbeit": {
    q: "Mit einem Werkzeug braucht Johannes nur ein Viertel der Kraft, um eine Last zu heben. Was gilt für die Arbeit?",
    options: ["Sie wird viermal kleiner", "Sie bleibt gleich, aber er muss viermal so weit ziehen", "Sie wird viermal größer", "Sie bleibt gleich, und auch der Weg bleibt gleich"],
    correct: 1,
    explain: "Goldene Regel der Mechanik: Ein Viertel der Kraft heißt der vierfache Weg, W = F · s bleibt gleich. Kein Werkzeug verkleinert die Arbeit; mit Reibung wird sie sogar etwas größer.",
  },
  "quiz-hebel": {
    q: "Auf einer Wippe sitzt Thomas (400 N) 1,5 m vom Drehpunkt. Wie weit vom Drehpunkt muss Petra (300 N) auf der anderen Seite sitzen, damit die Wippe im Gleichgewicht ist?",
    options: ["1,125 m", "1,5 m", "0,75 m", "2 m"],
    correct: 3,
    explain: "400 N · 1,5 m = 300 N · a, also a = 600 N · m : 300 N = 2 m. Die Leichtere braucht den längeren Arm. 1,125 m entsteht, wenn man die Kräfte im Bruch vertauscht.",
  },
  "quiz-flaschenzug": {
    q: "Ein Flaschenzug hat vier tragende Seilstücke. Die Last (1000 N) soll 2 m hoch gehoben werden. Wie viel Seil muss man ziehen?",
    options: ["8 m", "0,5 m", "2 m", "4 m"],
    correct: 0,
    explain: "s = n · h = 4 · 2 m = 8 m — jedes der vier Seilstücke wird 2 m kürzer. Dafür genügt eine Kraft von 1000 N : 4 = 250 N. 0,5 m entsteht, wenn man h durch n teilt.",
  },
  "quiz-energie": {
    q: "Ein Eisstock gleitet über das Eis und bleibt liegen. Wo ist seine Bewegungsenergie geblieben?",
    options: ["Sie ist aufgebraucht und verschwunden", "Sie ist zur Reibungskraft geworden", "Sie steckt noch als Kraft im Eisstock", "Sie ist zu innerer Energie geworden: Eis und Eisstock sind ein wenig wärmer"],
    correct: 3,
    explain: "Energie verschwindet nicht. Die Reibung hat sie Meter für Meter in innere Energie umgewandelt, F_R · s. Zur Kraft kann Energie nicht werden: Eine Kraft beschreibt, wie stark zwei Körper aufeinander einwirken — ruht der Eisstock, wirkt keine Reibung mehr.",
  },
  "quiz-autofahren": {
    q: "Ein Auto fährt doppelt so schnell. Wie ändert sich sein Bremsweg bei gleicher Bremsverzögerung?",
    options: ["Er verdoppelt sich", "Er bleibt gleich", "Er vervierfacht sich", "Er halbiert sich"],
    correct: 2,
    explain: "Doppelte Geschwindigkeit: doppelte Bremszeit. Das Dreieck im Zeit-Geschwindigkeit-Diagramm wird doppelt so hoch und doppelt so breit, sein Flächeninhalt — der Bremsweg — viermal so groß. Nur der Reaktionsweg verdoppelt sich.",
  },
};

// ================= Start =================

const REGLER = [
  [["se-l", "se-fg"], renderSchiefeEbene],
  [["ar-fg", "ar-h", "ar-n"], renderArbeit],
  [["he-f2", "he-a2", "he-a1", "he-w"], renderHebel],
  [["fz-n", "fz-fg", "fz-h"], renderFlaschenzug],
  [["en-f", "en-fr", "en-t"], renderEnergie],
  [["au-v", "au-strasse"], renderAutofahren],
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
