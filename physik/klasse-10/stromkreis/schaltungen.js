// Seite 2 „Arbeiten mit Schaltungen“ der Einheit „Gesetzmäßigkeiten im elektrischen Stromkreis“ (Physik, Klasse 10; TF 9, Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Reihenschaltung: zwei gleich dicke Drahtstücke zusammengeschoben — die Längen addieren sich (R = ρ · l : A aus Thema 1)
//   2. Parallelschaltung: zwei gleich lange Drahtstücke zusammengeschoben — die Querschnitte addieren sich
//   3. Haushalt: Geräte parallel an 230 V, Gesamtstrom in der gemeinsamen Leitung, Sicherung, Kurzschluss
//   4. Gemischte Schaltungen (optional): Gruppen Schritt für Schritt ersetzen und den Weg zurückgehen
// Die Übungsaufgaben stehen in schaltungen-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, diagramm, linienzug, pfeil, leitung, widerstand, quelle, knoten, NETZ, RHO } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./schaltungen-aufgaben.js?v=1";

const F = (x) => Number(x).toFixed(2);
const ampere = (I) => (I < 1 ? `${num(1000 * I, 1)} mA` : `${num(I, 3)} A`);

// ================= 1. Reihenschaltung =================

// 1,5 Bildpunkte je Ohm: Die Drahtstücke behalten beim Zusammenschieben ihre Länge, nur die Kupferleitung dazwischen wird kürzer.
const PX_OHM = 1.5, LUECKE = 60;
function renderReihe() {
  const a = reglerZahl("rs-a"), b = reglerZahl("rs-b"), U = reglerZahl("rs-u"), s = reglerZahl("rs-s") / 100;
  setzeText("rs-a-anzeige", `R₁ = ${a} Ω`); setzeText("rs-b-anzeige", `R₂ = ${b} Ω`); setzeText("rs-u-anzeige", `U = ${U} V`); setzeText("rs-s-anzeige", `${num(100 * s)} %`);
  const R = a + b, I = U / R, U1 = I * a, U2 = I * b, luecke = LUECKE * (1 - s);
  const breite = PX_OHM * R + luecke, xa = 330 - breite / 2, xa2 = xa + PX_OHM * a, xb = xa2 + luecke, xb2 = xb + PX_OHM * b;
  const svg = flaeche(640, 420, "Zwei gleich dicke Drahtstücke in Reihe, darunter die Energie je Coulomb als Höhe");
  leitung(svg, [[50, 86], [50, 60], [610, 60], [610, 140], [50, 140], [50, 98]]);
  quelle(svg, 50, 92, "oben");
  const stueck = (x1, r, art, name) => {
    svg.appendChild(svgEl("rect", { x: F(x1), y: 48, width: F(PX_OHM * r), height: 24, class: `sk-bauteil ${art}`, "data-rolle": name, "data-wert": String(r) }));
    // Die Namen wachsen vom gemeinsamen Rand weg nach außen: So stoßen sie auch bei kurzen Stücken nicht zusammen.
    svg.appendChild(name === "draht-1" ? svgText(x1 + PX_OHM * r - 4, 40, `R₁ = ${r} Ω`, { class: "sk-blau-text", "text-anchor": "end" }) : svgText(x1 + 4, 40, `R₂ = ${r} Ω`, { class: "sk-orange-text", "text-anchor": "start" }));
  };
  stueck(xa, a, "eins", "draht-1"); stueck(xb, b, "zwei", "draht-2");
  // Zusammengeschoben sind es ein Stück: eine Klammer darunter nennt die Gesamtlänge.
  if (s === 1) {
    svg.appendChild(svgEl("path", { d: `M ${F(xa)} 82 L ${F(xa)} 90 L ${F(xb2)} 90 L ${F(xb2)} 82`, class: "sk-klammer", "data-rolle": "gesamt", "data-wert": String(R) }));
    svg.appendChild(svgText(330, 108, `R = ${R} Ω`, { class: "sk-violett-text" }));
  }
  svg.appendChild(svgText(610, 40, `überall I ${zeichen(1000 * I, 1)} ${ampere(I)}`, { class: "sk-text", "text-anchor": "end" }));
  const d = diagramm(svg, { name: "hoehe", x0: 50, y0: 185, b: 560, h: 180, xmin: 50, xmax: 610, ymin: 0, ymax: 12, ySchritt: 2, yStellen: 0, xName: "von einem Pol der Batterie zum anderen", yName: "Energie je Coulomb in J/C, also in V" });
  for (const x of [xa, xa2, xb, xb2]) d.g.appendChild(svgEl("line", { x1: F(x), x2: F(x), y1: 185, y2: F(d.Y(0)), class: "sk-hilfe" }));
  linienzug(d, [[50, 0], [50, U], [xa, U], [xa2, U2], [xb, U2], [xb2, 0], [610, 0]], { class: "sk-kurve", "data-rolle": "hoehe" });
  // Die beiden Stufenhöhen als Pfeile: U₁ links vom ersten Stück, U₂ rechts vom zweiten — dort ist immer Platz.
  pfeil(d.g, xa - 14, d.Y(U), xa - 14, d.Y(U2), "blau", { "data-rolle": "u1", "data-wert": String(U1) });
  d.g.appendChild(svgText(xa - 21, (d.Y(U) + d.Y(U2)) / 2 + 4, `U₁ ${zeichen(U1, 2)} ${num(U1, 2)} V`, { class: "sk-blau-text", "text-anchor": "end" }));
  pfeil(d.g, xb2 + 14, d.Y(U2), xb2 + 14, d.Y(0), "orange", { "data-rolle": "u2", "data-wert": String(U2) });
  d.g.appendChild(svgText(xb2 + 21, (d.Y(U2) + d.Y(0)) / 2 + 4, `U₂ ${zeichen(U2, 2)} ${num(U2, 2)} V`, { class: "sk-orange-text", "text-anchor": "start" }));
  zeige("rs-mount", svg);
  setzeHtml("rs-bilanz", `R = R<sub>1</sub> + R<sub>2</sub> = ${a} Ω + ${b} Ω = <span class="wr">${R} Ω</span>, I = ${bruch("U", "R")} = ${bruch(`${U} V`, `${R} Ω`)} ${zeichen(1000 * I, 1)} ${num(1000 * I, 1)} mA<br>U<sub>1</sub> = R<sub>1</sub> · I ${zeichen(U1, 2)} <span class="wc">${num(U1, 2)} V</span>, U<sub>2</sub> = R<sub>2</sub> · I ${zeichen(U2, 2)} <span class="wb">${num(U2, 2)} V</span>, zusammen ${U} V`);
  setzeText("rs-text", s === 1 ? `Zusammengeschoben ist es ein einziger Draht, so lang wie beide Stücke zusammen: ${a} cm + ${b} cm = ${R} cm. Darum addieren sich die Widerstände. Strom und Teilspannungen sind dieselben wie vorher.`
    : `${a === b ? "Beide Widerstände sind gleich groß, also ist auch die Spannung an beiden gleich." : `Am ${a > b ? "ersten" : "zweiten"} Stück liegt mehr Spannung, weil sein Widerstand größer ist.`} Schiebe die Stücke zusammen: An der Höhenlinie über den Drähten ändert sich nichts.`);
}

// ================= 2. Parallelschaltung =================

// Gleich lange Stücke; der Querschnitt (hier die Höhe) ist 600 : R Bildpunkte. Die Höhen addieren sich beim Zusammenschieben.
const HOEHE = 600;
function renderParallel() {
  const a = reglerZahl("pr-a"), b = reglerZahl("pr-b"), U = reglerZahl("pr-u"), s = reglerZahl("pr-s") / 100;
  setzeText("pr-a-anzeige", `R₁ = ${a} Ω`); setzeText("pr-b-anzeige", `R₂ = ${b} Ω`); setzeText("pr-u-anzeige", `U = ${U} V`); setzeText("pr-s-anzeige", `${num(100 * s)} %`);
  const I1 = U / a, I2 = U / b, I = I1 + I2, R = U / I, ha = HOEHE / a, hb = HOEHE / b, luecke = 70 * (1 - s), mitte = 105, oben = mitte - (ha + hb + luecke) / 2, ub = oben + ha + luecke;
  const svg = flaeche(640, 375, "Zwei gleich lange Drahtstücke parallel, darunter die Stromstärken");
  const ya = oben + ha / 2, yb = ub + hb / 2;
  leitung(svg, [[190, ya], [120, ya], [120, yb], [190, yb]]); leitung(svg, [[450, ya], [520, ya], [520, yb], [450, yb]]);
  // Die Zuleitungen führen links und rechts nach unten zur Quelle.
  leitung(svg, [[120, mitte], [60, mitte], [60, 224], [308, 224]]); leitung(svg, [[520, mitte], [580, mitte], [580, 224], [332, 224]]);
  quelle(svg, 320, 224, "links");
  const stueck = (y, h, r, art, name) => svg.appendChild(svgEl("rect", { x: 190, y: F(y), width: 260, height: F(h), class: `sk-bauteil ${art}`, "data-rolle": name, "data-wert": String(r) }));
  stueck(oben, ha, a, "eins", "draht-1"); stueck(ub, hb, b, "zwei", "draht-2");
  svg.appendChild(svgText(320, oben - 7, `R₁ = ${a} Ω`, { class: "sk-blau-text" }));
  svg.appendChild(svgText(320, ub + hb + 17, `R₂ = ${b} Ω`, { class: "sk-orange-text" }));
  if (s === 1) {
    svg.appendChild(svgEl("path", { d: `M 460 ${F(oben)} L 468 ${F(oben)} L 468 ${F(ub + hb)} L 460 ${F(ub + hb)}`, class: "sk-klammer", "data-rolle": "gesamt", "data-wert": String(R) }));
    svg.appendChild(svgText(468, oben - 7, `R ${zeichen(R, 2)} ${num(R, 2)} Ω`, { class: "sk-violett-text" }));
  } else { knoten(svg, 120, mitte); knoten(svg, 520, mitte); }
  // Stromstärken als Balken: I₁ und I₂ hintereinandergelegt sind genau so lang wie I. Der Maßstab ist fest (2,4 A auf 520 Bildpunkten).
  const px = 520 / 2.4, x0 = 60;
  const balken = (x, y, i, art, name, text, klasse, tx = x) => {
    svg.appendChild(svgEl("rect", { x: F(x), y, width: (px * i).toFixed(3), height: 20, class: `sk-balken ${art}`, "data-rolle": name, "data-wert": String(i) }));
    svg.appendChild(svgText(tx, y - 6, text, { class: klasse, "text-anchor": "start" }));
  };
  const wie = (n, i) => `${n} ${zeichen(1000 * i, 1)} ${ampere(i)}`;
  balken(x0, 270, I1, "", "i1", wie("I₁", I1), "sk-blau-text");
  // Bei kleinen Strömen sind die Balken kürzer als ihre Namen; der zweite Name rückt dann nach rechts.
  balken(x0 + px * I1, 270, I2, "orange", "i2", wie("I₂", I2), "sk-orange-text", Math.max(x0 + px * I1, x0 + 105));
  balken(x0, 318, I, "violett", "i", wie("I", I), "sk-violett-text");
  svg.appendChild(svgText(60, 362, "Balken: Stromstärke, für alle im selben Maßstab", { class: "sk-klein", "text-anchor": "start" }));
  zeige("pr-mount", svg);
  setzeHtml("pr-bilanz", `I<sub>1</sub> = ${bruch(`${U} V`, `${a} Ω`)} ${zeichen(I1, 3)} <span class="wc">${num(I1, 3)} A</span>, I<sub>2</sub> = ${bruch(`${U} V`, `${b} Ω`)} ${zeichen(I2, 3)} <span class="wb">${num(I2, 3)} A</span>, I ${zeichen(I, 3)} ${num(I, 3)} A<br>${bruch("1", "R")} = ${bruch("1", `${a} Ω`)} + ${bruch("1", `${b} Ω`)}, also R ${zeichen(R, 2)} <span class="wr">${num(R, 2)} Ω</span> (Probe: ${U} V : ${num(I, 3)} A)`);
  setzeText("pr-text", s === 1 ? `Zusammengeschoben ist es ein einziger, dickerer Draht. ${a === b ? `Er ist doppelt so dick wie jedes Stück und hemmt halb so stark: ${num(R, 1)} Ω statt ${a} Ω.` : `Sein Widerstand ist kleiner als der kleinere der beiden, ${Math.min(a, b)} Ω.`}`
    : a === b ? "Beide Wege sind gleich gut: Der Strom teilt sich in zwei gleiche Hälften, und zusammen hemmen sie nur halb so stark wie einer allein."
      : `Durch das dickere Stück mit ${Math.min(a, b)} Ω fließt mehr Strom. An beiden liegt dieselbe Spannung von ${U} V.`);
}

// ================= 3. Haushalt =================

const GERAETE = [["Wasserkocher", 2300], ["Toaster", 920], ["Mikrowelle", 1150], ["Heizlüfter", 1840], ["Radio", 23]];
const GRENZE = 16, R_KABEL = (RHO.Kupfer * 30) / 1.5;     // 15 m hin und zurück, 1,5 mm²: 0,34 Ω
function renderHaushalt() {
  const an = GERAETE.map((_, i) => document.getElementById(`hh-${i}`).checked), kurz = wahl("hh-k") === "kurz";
  const I = GERAETE.reduce((s, [, P], i) => s + (an[i] ? P / NETZ : 0), 0), IK = NETZ / R_KABEL, aus = kurz || I > GRENZE + 1e-9;
  const svg = flaeche(640, 370, "Steckdosenleiste mit fünf Geräten in Parallelschaltung und Sicherung");
  // zwei Leitungen: oben hin (mit Sicherung), unten zurück
  leitung(svg, [[40, 50], [110, 50]]); leitung(svg, [[170, 50], [610, 50]]); leitung(svg, [[40, 190], [610, 190]]);
  svg.appendChild(svgText(40, 125, "230 V", { class: "sk-blau-text", "text-anchor": "start" }));
  svg.appendChild(svgEl("rect", { x: 110, y: 38, width: 60, height: 24, class: `sk-bauteil ${aus ? "fehlt" : ""}`, "data-rolle": "sicherung", "data-wert": aus ? "aus" : "an" }));
  svg.appendChild(svgText(140, 28, aus ? "Sicherung: AUS" : "Sicherung 16 A", { class: aus ? "sk-rot-text" : "sk-text" }));
  if (!aus) leitung(svg, [[110, 50], [170, 50]]);
  GERAETE.forEach(([name, P], i) => {
    const x = 240 + 85 * i;
    if (an[i]) leitung(svg, [[x, 50], [x, 190]]);
    else { leitung(svg, [[x, 50], [x, 70]]); leitung(svg, [[x, 82], [x, 190]]); svg.appendChild(svgEl("line", { x1: x, x2: x - 13, y1: 84, y2: 68, class: "sk-pol" })); }
    widerstand(svg, x, 125, 22, 54, aus || !an[i] ? "" : "zwei", { "data-rolle": "geraet", "data-wert": String(an[i] ? P : 0) });
    svg.appendChild(svgText(x, 210, name, { class: an[i] ? "sk-text" : "sk-klein" }));
    svg.appendChild(svgText(x, 226, an[i] ? (aus ? "0 A" : `${num(P / NETZ, 1)} A`) : "aus", { class: "sk-klein" }));
  });
  if (kurz) {
    leitung(svg, [[195, 50], [195, 190]], { class: "sk-leitung kurz" });
    pfeil(svg, 186, 95, 186, 150, "rot", { "data-rolle": "kurzschluss", "data-wert": String(IK) });
    svg.appendChild(svgText(178, 128, "Kurzschluss", { class: "sk-rot-text", "text-anchor": "end" }));
  }
  // Gesamtstrom aus den Teilströmen zusammengesetzt, mit der Grenze der Sicherung
  const d = diagramm(svg, { name: "strom", x0: 60, y0: 268, b: 540, h: 40, xmin: 0, xmax: 30, ymin: 0.5, ymax: 1.5, ySchritt: 2, xSchritt: 2, yStellen: 0, xStellen: 0, xName: aus && !kurz ? "Stromstärke in A, die die Geräte zusammen brauchen" : "Stromstärke in der gemeinsamen Leitung in A", yName: "" });
  if (kurz) {
    d.g.appendChild(svgEl("rect", { x: d.X(0), y: 274, width: 540, height: 28, class: "sk-balken rot" }));
    d.g.appendChild(svgText(d.X(0), 260, `${num(IK, 0)} A, weit über die Skala hinaus`, { class: "sk-rot-text", "text-anchor": "start" }));
  }
  let x = 0;
  if (!kurz) GERAETE.forEach(([, P], i) => { if (!an[i]) return; const i0 = P / NETZ; d.g.appendChild(svgEl("rect", { x: d.X(x).toFixed(3), y: 274, width: (d.X(i0) - d.X(0)).toFixed(3), height: 28, class: `sk-balken ${["", "aktiv", "violett", "orange", "grau"][i]}`, "data-rolle": "teilstrom", "data-wert": String(i0) })); x += i0; });
  d.g.appendChild(svgEl("line", { x1: F(d.X(GRENZE)), x2: F(d.X(GRENZE)), y1: 262, y2: 312, class: "sk-grenze", "data-rolle": "grenze", "data-wert": String(GRENZE) }));
  d.g.appendChild(svgText(d.X(GRENZE) + 6, 260, "Grenze der Sicherung", { class: "sk-rot-text", "text-anchor": "start" }));
  zeige("hh-mount", svg);
  const PK = R_KABEL * I * I, liste = GERAETE.filter((_, i) => an[i]).map(([, P]) => `${num(P / NETZ, 1)} A`);
  setzeHtml("hh-bilanz", kurz
    ? `Kurzschluss: Nur das Kabel hemmt noch, R = ${num(R_KABEL)} Ω. I = ${bruch(`${NETZ} V`, `${num(R_KABEL)} Ω`)} ≈ <span class="wg">${num(IK, 0)} A</span>`
    : `Gesamtstrom: ${liste.length ? liste.join(" + ") + (liste.length > 1 ? ` = ${num(I, 1)} A` : "") : "0 A"}, erlaubt sind ${GRENZE} A.<br>${aus ? `Ohne Sicherung würde die Leitung mit P = R · I² = ${num(R_KABEL)} Ω · (${num(I, 1)} A)² ≈ <span class="wg">${num(PK, 0)} W</span> geheizt.` : `Die Leitung wird mit P = R · I² = ${num(R_KABEL)} Ω · (${num(I, 1)} A)² ≈ <span class="wa">${num(PK, 0)} W</span> geheizt.`}`);
  setzeText("hh-text", kurz ? "Der Strom geht den Weg fast ohne Widerstand, an den Geräten vorbei. Die Sicherung schaltet in Sekundenbruchteilen ab, und an der ganzen Leiste geht nichts mehr."
    : aus ? "Überlast: Zusammen brauchen die Geräte mehr, als die Leitung verträgt. Die Sicherung schaltet ab. Schalte ein starkes Gerät aus."
      : I === 0 ? "Alles ist aus. Kein geschlossener Stromkreis, kein Strom."
        : "Jedes Gerät bekommt 230 V, egal welche anderen laufen. Schaltest du eines aus, ändert sich für die übrigen nichts; nur der Strom in der gemeinsamen Leitung wird kleiner.");
}

// ================= 4. Gemischte Schaltungen (optional) =================

const U_GEMISCHT = 12, SCHRITTE = ["die Schaltung", "R₂ und R₃ ersetzen", "alles ersetzen", "Gesamtstrom, dann Spannungen", "Spannung, dann Teilströme"];
function renderGemischt() {
  const a = reglerZahl("gm-a"), b = reglerZahl("gm-b"), c = reglerZahl("gm-c"), s = reglerZahl("gm-s");
  setzeText("gm-a-anzeige", `${a} Ω`); setzeText("gm-b-anzeige", `${b} Ω`); setzeText("gm-c-anzeige", `${c} Ω`); setzeText("gm-s-anzeige", `${s}: ${SCHRITTE[s]}`);
  const R23 = (b * c) / (b + c), R = a + R23, I = U_GEMISCHT / R, U1 = a * I, U23 = R23 * I, I2 = U23 / b, I3 = U23 / c;
  const svg = flaeche(640, 260, "Gemischte Schaltung und ihre Ersatzschaltungen");
  const kasten = (x, y, br, art, name, wert) => { widerstand(svg, x, y, br, 30, art, { "data-rolle": name, "data-wert": String(wert) }); };
  const zu = (x1, y, x2) => leitung(svg, [[x1, y], [x2, y]]);
  leitung(svg, [[308, 230], [50, 230], [50, 100]]); leitung(svg, [[332, 230], [590, 230], [590, 100]]);
  quelle(svg, 320, 230, "links");
  svg.appendChild(svgText(320, 192, `U = ${U_GEMISCHT} V`, { class: "sk-text" }));
  if (s === 2) {
    zu(50, 100, 590); kasten(320, 100, 170, "ersatz", "ersatz", R);
    svg.appendChild(svgText(320, 105, `R ${zeichen(R, 2)} ${num(R, 2)} Ω`, { class: "sk-violett-text" }));
  } else if (s === 1 || s === 3) {
    zu(50, 100, 590); kasten(190, 100, 110, "eins", "r1", a); kasten(430, 100, 150, "ersatz", "r23", R23);
    svg.appendChild(svgText(190, 105, `R₁ = ${a} Ω`, { class: "sk-blau-text" }));
    svg.appendChild(svgText(430, 105, `R₂₃ ${zeichen(R23, 2)} ${num(R23, 2)} Ω`, { class: "sk-violett-text" }));
    if (s === 3) {
      svg.appendChild(svgText(190, 72, `U₁ ${zeichen(U1, 2)} ${num(U1, 2)} V`, { class: "sk-text", "data-rolle": "u1", "data-wert": String(U1) }));
      svg.appendChild(svgText(430, 72, `U₂₃ ${zeichen(U23, 2)} ${num(U23, 2)} V`, { class: "sk-text", "data-rolle": "u23", "data-wert": String(U23) }));
      pfeil(svg, 72, 84, 122, 84, "rot"); svg.appendChild(svgText(97, 72, `I ${zeichen(I, 3)} ${num(I, 3)} A`, { class: "sk-rot-text" }));
    }
  } else {
    zu(50, 100, 330); zu(530, 100, 590); kasten(190, 100, 110, "eins", "r1", a);
    leitung(svg, [[330, 100], [330, 55], [530, 55], [530, 100]]); leitung(svg, [[330, 100], [330, 145], [530, 145], [530, 100]]);
    kasten(430, 55, 110, "zwei", "r2", b); kasten(430, 145, 110, "drei", "r3", c); knoten(svg, 330, 100); knoten(svg, 530, 100);
    svg.appendChild(svgText(190, 105, `R₁ = ${a} Ω`, { class: "sk-blau-text" })); svg.appendChild(svgText(430, 60, `R₂ = ${b} Ω`, { class: "sk-orange-text" })); svg.appendChild(svgText(430, 150, `R₃ = ${c} Ω`, { class: "sk-gruen-text" }));
    if (s === 4) {
      svg.appendChild(svgText(190, 72, `I ${zeichen(I, 3)} ${num(I, 3)} A`, { class: "sk-rot-text", "data-rolle": "i", "data-wert": String(I) }));
      svg.appendChild(svgText(430, 30, `I₂ ${zeichen(I2, 3)} ${num(I2, 3)} A`, { class: "sk-rot-text", "data-rolle": "i2", "data-wert": String(I2) }));
      svg.appendChild(svgText(430, 178, `I₃ ${zeichen(I3, 3)} ${num(I3, 3)} A`, { class: "sk-rot-text", "data-rolle": "i3", "data-wert": String(I3) }));
      svg.appendChild(svgText(430, 104, `beide an ${num(U23, 2)} V`, { class: "sk-klein" }));
    }
  }
  zeige("gm-mount", svg);
  setzeHtml("gm-bilanz", [
    `R<sub>1</sub> liegt in Reihe mit der Gruppe aus R<sub>2</sub> und R<sub>3</sub>.`,
    `parallel: ${bruch("1", "R<sub>23</sub>")} = ${bruch("1", `${b} Ω`)} + ${bruch("1", `${c} Ω`)}, also R<sub>23</sub> ${zeichen(R23, 2)} <span class="wr">${num(R23, 2)} Ω</span>`,
    `in Reihe: R = R<sub>1</sub> + R<sub>23</sub> ${zeichen(R, 2)} ${a} Ω + ${num(R23, 2)} Ω = <span class="wr">${num(R, 2)} Ω</span>`,
    `I = ${bruch(`${U_GEMISCHT} V`, `${num(R, 2)} Ω`)} ${zeichen(I, 3)} <span class="wg">${num(I, 3)} A</span>; U<sub>1</sub> = R<sub>1</sub> · I ${zeichen(U1, 2)} ${num(U1, 2)} V, U<sub>23</sub> = 12 V − U<sub>1</sub> ${zeichen(U23, 2)} ${num(U23, 2)} V`,
    `I<sub>2</sub> = ${bruch(`${num(U23, 2)} V`, `${b} Ω`)} ${zeichen(I2, 3)} ${num(I2, 3)} A, I<sub>3</sub> = ${bruch(`${num(U23, 2)} V`, `${c} Ω`)} ${zeichen(I3, 3)} ${num(I3, 3)} A, zusammen wieder <span class="wg">${num(I, 3)} A</span>`,
  ][s]);
  setzeText("gm-text", ["Hier hilft weder die Regel für Reihen- noch die für Parallelschaltung allein. Suche eine Gruppe, die nur aus einer Art besteht.",
    "R₂ und R₃ liegen parallel. Ein einziger Widerstand R₂₃ hemmt genauso stark wie beide zusammen.",
    "Jetzt liegen nur noch zwei Widerstände in Reihe. Auch sie lassen sich durch einen ersetzen.",
    "Nun geht es zurück. Der Gesamtstrom fließt durch R₁ und durch R₂₃; das ergibt die beiden Teilspannungen.",
    "An R₂ und R₃ liegt dieselbe Spannung wie an R₂₃. Daraus folgen die Teilströme, und am Knoten stimmt die Summe."][s]);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-reihe": {
    q: "Ein Widerstand mit 20 Ω und einer mit 40 Ω liegen in Reihe an 9 V. Welche Spannung liegt am kleineren?",
    options: ["4,5 V", "6 V", "9 V", "3 V"],
    correct: 3,
    explain: "Durch beide fließt derselbe Strom: 9 V : 60 Ω = 0,15 A. Am kleineren liegen 20 Ω · 0,15 A = 3 V, am doppelt so großen 6 V.",
  },
  "quiz-parallel": {
    q: "Zwei Widerstände mit je 60 Ω werden parallel geschaltet. Wie groß ist der Gesamtwiderstand?",
    options: ["120 Ω", "30 Ω", "60 Ω", "3600 Ω"],
    correct: 1,
    explain: "Zwei gleiche Wege lassen bei derselben Spannung doppelt so viel Strom durch. Der Widerstand ist also halb so groß.",
  },
  "quiz-haushalt": {
    q: "An einem Stromkreis mit 16-A-Sicherung läuft ein Heizlüfter mit 2300 W. Welches Gerät darf zusätzlich laufen?",
    options: ["Ein Laptop mit 69 W", "Ein Wasserkocher mit 2070 W", "Ein Bügeleisen mit 1840 W", "Keines, denn die Geräte bekämen sonst weniger als 230 V."],
    correct: 0,
    explain: "Der Heizlüfter braucht 10 A, es bleiben 6 A. Der Laptop kommt mit 0,3 A aus. Bügeleisen (8 A) und Wasserkocher (9 A) sind zu viel. Die Spannung bleibt für alle 230 V.",
  },
  "quiz-gemischt": {
    q: "In der Schaltung aus R₁ in Reihe mit R₂ und R₃ parallel wird R₃ herausgenommen. Was geschieht mit der Stromstärke durch R₁?",
    options: ["Sie bleibt gleich, denn R₁ hat sich nicht geändert.", "Sie wird größer, weil ein Widerstand weniger da ist.", "Sie wird kleiner, weil der Gesamtwiderstand größer wird.", "Sie wird null, weil der Kreis unterbrochen ist."],
    correct: 2,
    explain: "Ohne R₃ gibt es nur noch einen Weg statt zwei. Die Gruppe hemmt mehr, der Gesamtwiderstand steigt, und die Stromstärke in der ganzen Schaltung sinkt.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["rs-a", "rs-b", "rs-u", "rs-s"], renderReihe);
an(["pr-a", "pr-b", "pr-u", "pr-s"], renderParallel);
an(["hh-0", "hh-1", "hh-2", "hh-3", "hh-4", "hh-k"], renderHaushalt);
an(["gm-a", "gm-b", "gm-c", "gm-s"], renderGemischt);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
