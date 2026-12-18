// Seite 1 „Elektrostatik“ der Einheit „Spannung und Induktion“ (Physik, Klasse 9; TF 6, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (dazu Elektronen und Protonen aus TF 5 und die
// Arbeit aus TF 4):
//   1. Ladung: Ladungstrennung durch Reiben, Q = N · e, Erhaltung der Ladung, Anziehung und Abstoßung (Kraft wächst mit den
//      Ladungen; im Bild bei festem Abstand mit dem Produkt der Ladungen)
//   2. Spannung: Energie je Ladung, U = W : Q, 1 V = 1 J/C, Analogie zum Wasserkreislauf (W = m · g · h aus Klasse 8)
//   3. Strom: I = Q : t, 1 A = 1 C/s, technische Stromrichtung und Elektronenrichtung, W = U · I · t aus W = Q · U
// Kein Ohmsches Gesetz und keine Schaltungen: Widerstand, Reihen- und Parallelschaltung gehören zu TF 9.
// Die Übungsaufgaben stehen in elektrostatik-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { bruch, diagramm, linienzug, punkt, pfeil, zehner } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./elektrostatik-aufgaben.js?v=1";

export const E = 1.6e-19, JE_STRICH = 1e10, G = 9.81;
const etwa = (x, st) => (zeichen(x, st) === "=" ? "" : "≈ ");

// ================= 1. Ladung =================

// Die Zeichen einer Ladung auf einem Raster in einem Rechteck (Pullover) oder einer Ellipse (Ballon).
function zeichenSetzen(svg, anzahl, mx, my, b, h, art, rolle) {
  const spalten = 3, abstand = Math.min(b / spalten, 22);
  for (let i = 0; i < anzahl; i++) {
    const s = i % spalten, z = Math.floor(i / spalten);
    const x = mx + (s - (spalten - 1) / 2) * abstand, y = my + (z - (Math.ceil(anzahl / spalten) - 1) / 2) * 20;
    svg.appendChild(svgText(x, y + 6, art === "plus" ? "+" : "−", { class: art === "plus" ? "si-plus" : "si-minus", style: "font-size:20px", "data-rolle": rolle }));
  }
}

function renderLadung() {
  const n = reglerZahl("la-n"), nah = wahl("la-nah"), N = n * JE_STRICH, Q = N * E;
  setzeText("la-n-anzeige", String(n));
  const svg = flaeche(600, 300, "Ladungstrennung durch Reiben");
  // Kommt der Ballon zum Pullover: Pullover links, Ballon daneben. Kommt er zu einem zweiten Ballon: zwei Ballons (der Pullover
  // ist dann nicht im Bild). Die Kraftpfeile stehen unter den Körpern, jeder von der Mitte seines Körpers aus.
  const ballons = nah === "pullover" ? [320] : [220, 400];
  if (nah === "pullover") {
    svg.appendChild(svgEl("rect", { x: 40, y: 60, width: 150, height: 160, rx: 18, class: "si-stoff", "data-rolle": "pullover" }));
    svg.appendChild(svgText(115, 240, "Pullover", { class: "si-klein" }));
    zeichenSetzen(svg, n, 115, 140, 150, 160, "plus", "plus");
  }
  ballons.forEach((bx, i) => {
    svg.appendChild(svgEl("ellipse", { cx: bx, cy: 140, rx: 52, ry: 68, class: "si-ballon", "data-rolle": i ? "ballon-2" : "ballon" }));
    svg.appendChild(svgText(bx, 228, i ? "zweiter Ballon" : "Ballon", { class: "si-klein" }));
    zeichenSetzen(svg, n, bx, 140, 90, 120, "minus", i ? "minus-2" : "minus");
  });
  // Bei festem Abstand: Länge proportional zum Produkt der Ladungen, 1,5 Bildpunkte je (10¹⁰ Elektronen)². Beide Pfeile gleich
  // lang — die Kräfte wirken auf beide Körper gleich stark.
  const L = 1.5 * n * n, y = 262;
  if (nah === "pullover") {
    pfeil(svg, 115, y, 115 + L, y, "rot", { "data-rolle": "kraft-gegen", "data-laenge": String(L) });
    pfeil(svg, 320, y, 320 - L, y, "rot", { "data-rolle": "kraft-ballon", "data-laenge": String(L) });
  } else {
    pfeil(svg, 220, y, 220 - L, y, "rot", { "data-rolle": "kraft-ballon", "data-laenge": String(L) });
    pfeil(svg, 400, y, 400 + L, y, "rot", { "data-rolle": "kraft-gegen", "data-laenge": String(L) });
  }
  svg.appendChild(svgText(300, 286, "jedes Zeichen: 10¹⁰ Elektronen zu viel (−) oder zu wenig (+)", { class: "si-klein" }));
  zeige("la-mount", svg);
  const qn = Q * 1e9;
  setzeHtml("la-bilanz",
    `N = ${n} · 10<sup>10</sup> Elektronen &nbsp; Q<sub>Ballon</sub> = −N · e = −${n} · 10<sup>10</sup> · 1,6 · 10<sup>−19</sup> C = <strong data-rolle="qb">${num(-qn, 1)}</strong> nC<br>` +
    `Q<sub>Pullover</sub> = <strong data-rolle="qp">${num(qn, 1)}</strong> nC &nbsp; Summe: ${num(-qn, 1)} nC + ${num(qn, 1)} nC = <strong data-rolle="summe">0</strong> nC`);
  setzeText("la-text", n === 0
    ? "Ungerieben sind Ballon und Pullover ungeladen: In jedem Atom gleichen sich Protonen und Elektronen aus."
    : nah === "pullover"
      ? `Der Ballon ist negativ, der Pullover positiv geladen — ungleichnamige Ladungen ziehen sich an. Bei ${n} Reibstrichen ist die Kraft ${n * n}-mal so groß wie bei einem.`
      : `Beide Ballons sind negativ geladen — gleichnamige Ladungen stoßen sich ab. Die Kraft wächst mit beiden Ladungen: ${n * n}-mal so groß wie bei einem Reibstrich. Der Pullover, an dem gerieben wurde, hat die positive Ladung.`);
}

// ================= 2. Spannung =================

const QUELLE = { "1.5": "Batterie", "4.5": "Flachbatterie", 12: "Autobatterie", 230: "Steckdose" };
const SKALA = { "1.5": [8, 2], "4.5": [25, 5], 12: [60, 10], 230: [1200, 200] };

function renderSpannung() {
  const u = wahl("sp-quelle"), U = Number(u), Q = reglerZahl("sp-q"), W = Q * U, h = W / (1 * G);
  setzeText("sp-q-anzeige", `${num(Q, 1)} C`);
  const svg = flaeche(600, 310, "Spannung als Energie je Ladung");
  // Links die Analogie, ein Schema (nicht maßstäblich): Pumpe hebt Wasser, es fließt über ein Wasserrad zurück.
  svg.appendChild(svgEl("rect", { x: 30, y: 230, width: 90, height: 34, class: "si-wasser", "data-rolle": "becken-unten" }));
  svg.appendChild(svgEl("rect", { x: 140, y: 56, width: 90, height: 30, class: "si-wasser", "data-rolle": "becken-oben" }));
  svg.appendChild(svgEl("line", { x1: 75, x2: 75, y1: 230, y2: 70, class: "si-seil" }));
  svg.appendChild(svgEl("line", { x1: 75, x2: 140, y1: 70, y2: 70, class: "si-seil" }));
  svg.appendChild(svgEl("circle", { cx: 75, cy: 150, r: 14, class: "si-koerper", "data-rolle": "pumpe" }));
  svg.appendChild(svgText(54, 154, "Pumpe", { class: "si-klein", "text-anchor": "end" }));
  svg.appendChild(svgEl("line", { x1: 185, x2: 185, y1: 86, y2: 230, class: "si-seil" }));
  svg.appendChild(svgEl("line", { x1: 120, x2: 185, y1: 247, y2: 247, class: "si-seil" }));
  svg.appendChild(svgEl("circle", { cx: 185, cy: 165, r: 14, class: "si-koerper orange", "data-rolle": "wasserrad" }));
  svg.appendChild(svgText(165, 192, "Wasserrad", { class: "si-klein", "text-anchor": "end" }));
  svg.appendChild(svgEl("line", { x1: 250, x2: 250, y1: 71, y2: 247, class: "si-hilfe" }));
  svg.appendChild(svgText(256, 160, "h", { class: "si-violett-text", "text-anchor": "start" }));
  svg.appendChild(svgText(130, 290, "Schema, nicht maßstäblich", { class: "si-klein" }));
  // Rechts W über Q: eine Ursprungsgerade mit der Steigung U.
  const [ymax, ys] = SKALA[u];
  const d = diagramm(svg, { name: "energie", x0: 350, y0: 30, b: 220, h: 220, xmin: 0, xmax: 5, ymin: 0, ymax, xSchritt: 1, ySchritt: ys, xStellen: 0, yStellen: 0, xName: "Ladung Q in C", yName: "Energie W in J" });
  linienzug(d, [[0, 0], [5, 5 * U]], { class: "si-kurve", "data-rolle": "gerade" });
  punkt(d, Q, W, "si-punkt", { "data-rolle": "jetzt" });
  zeige("sp-mount", svg);
  setzeHtml("sp-bilanz",
    `${QUELLE[u]}: U = ${num(U, 1)} V = ${num(U, 1)} J je Coulomb &nbsp; W = Q · U = ${num(Q, 1)} C · ${num(U, 1)} V = <strong data-rolle="w">${num(W, 2)}</strong> J<br>` +
    `Analogie: Dieselbe Energie bekäme 1 kg Wasser in der Höhe h = ${bruch("W", "1 kg · 9,81 N/kg")} ${zeichen(h, 2)} <strong data-rolle="h">${num(h, 2)}</strong> m`);
  setzeText("sp-text", `Jedes Coulomb bekommt von der ${QUELLE[u]} ${num(U, 1)} J mit. ${num(Q, 1)} C tragen also ${num(W, 2)} J — so viel, wie 1 kg Wasser in ${num(h, 2)} m Höhe hat. Doppelte Ladung, doppelte Energie: Die Gerade geht durch den Ursprung.`);
}

// ================= 3. Strom =================

function renderStrom() {
  const I = Math.round(reglerZahl("st-i") * 10) / 10, t = reglerZahl("st-t"), U = Number(wahl("st-u"));
  setzeText("st-i-anzeige", `${num(I, 1)} A`);
  setzeText("st-t-anzeige", `${t} s`);
  const Q = I * t, N = Q / E, W = U * I * t;
  const svg = flaeche(600, 320, "Stromkreis und Ladung über der Zeit");
  // Links ein Stromkreis: Spannungsquelle unten, Lämpchen oben.
  const L = 44, R = 236, O = 50, Un = 200;
  svg.appendChild(svgEl("path", { d: `M ${L} ${Un} L ${L} ${O} L ${R} ${O} L ${R} ${Un} L ${L} ${Un}`, class: "si-seil", "data-rolle": "draht" }));
  svg.appendChild(svgEl("rect", { x: 112, y: Un - 14, width: 56, height: 28, rx: 3, class: "si-koerper grau", "data-rolle": "quelle" }));
  svg.appendChild(svgText(126, Un + 5, "+", { class: "si-plus", style: "font-size:16px" }));
  svg.appendChild(svgText(154, Un + 5, "−", { class: "si-minus", style: "font-size:16px" }));
  svg.appendChild(svgText(140, Un + 34, `${num(U, 1)} V`, { class: "si-text" }));
  svg.appendChild(svgEl("circle", { cx: 140, cy: O, r: 14, class: "si-koerper orange", "data-rolle": "lampe" }));
  svg.appendChild(svgText(140, O - 20, "Lämpchen", { class: "si-klein" }));
  // Außen rot die technische Stromrichtung, vom Pluspol (links) im Uhrzeigersinn zum Minuspol; innen blau die Elektronen, vom
  // Minuspol gegen den Uhrzeigersinn zum Pluspol.
  pfeil(svg, L - 12, 160, L - 12, 90, "rot", { "data-rolle": "technisch-links" });
  pfeil(svg, R + 12, 90, R + 12, 160, "rot", { "data-rolle": "technisch-rechts" });
  pfeil(svg, L + 12, 90, L + 12, 160, "blau", { "data-rolle": "elektronen-links" });
  pfeil(svg, R - 12, 160, R - 12, 90, "blau", { "data-rolle": "elektronen-rechts" });
  // Die Legende steht unter dem Kreis: zwischen den Drähten läge sie auf den Pfeilen.
  svg.appendChild(svgText(140, 258, "rot: technische Stromrichtung, + → −", { class: "si-rot-text", style: "font-size:10px" }));
  svg.appendChild(svgText(140, 274, "blau: Elektronen, − → +", { class: "si-blau-text", style: "font-size:10px" }));
  svg.appendChild(svgText(140, 296, `I = ${num(I, 1)} A`, { class: "si-text" }));
  // Rechts Q über t: eine Ursprungsgerade mit der Steigung I.
  const d = diagramm(svg, { name: "ladung", x0: 330, y0: 30, b: 240, h: 230, xmin: 0, xmax: 60, ymin: 0, ymax: 120, xSchritt: 10, ySchritt: 20, xStellen: 0, yStellen: 0, xName: "Zeit t in s", yName: "Ladung Q in C" });
  linienzug(d, [[0, 0], [60, 60 * I]], { class: "si-kurve", "data-rolle": "gerade" });
  punkt(d, t, Q, "si-punkt", { "data-rolle": "jetzt" });
  zeige("st-mount", svg);
  setzeHtml("st-bilanz",
    `Q = I · t = ${num(I, 1)} A · ${t} s = <strong data-rolle="q">${num(Q, 1)}</strong> C &nbsp; Elektronen: N = ${bruch("Q", "e")} = ${bruch(num(Q, 1) + " C", "1,6 · 10<sup>−19</sup> C")} ${zeichen(N / 10 ** Math.floor(Math.log10(N)), 2)} <strong data-rolle="n">${zehner(N, 2)}</strong><br>` +
    `W = U · I · t = ${num(U, 1)} V · ${num(I, 1)} A · ${t} s = <strong data-rolle="w">${num(W, 2)}</strong> J`);
  setzeText("st-text", `In ${t} s fließen ${num(Q, 1)} C durch das Lämpchen — so viel kommt auch wieder zur Spannungsquelle zurück. Umgewandelt wird nur die Energie: ${num(W, 2)} J. Doppelte Stromstärke, doppelt so steile Gerade.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-ladung": {
    q: "Ein Ballon ist nach dem Reiben am Pullover negativ geladen. Was ist geschehen?",
    options: ["Er hat Elektronen vom Pullover bekommen", "Er hat Protonen an den Pullover abgegeben", "Er hat Elektronen an den Pullover abgegeben", "Beim Reiben ist neue negative Ladung entstanden"],
    correct: 0,
    explain: "Beim Reiben wandern nur Elektronen; die Protonen sitzen fest in den Atomkernen. Der Ballon hat Elektronen dazubekommen, dem Pullover fehlen genauso viele — zusammen sind beide weiter ungeladen. Ladung entsteht nicht, sie wird getrennt.",
  },
  "quiz-spannung": {
    q: "Eine Flachbatterie hat 4,5 V. Wie viel Energie gibt sie 2 C Ladung mit?",
    options: ["2,25 J", "9 J", "6,5 J", "0,44 J"],
    correct: 1,
    explain: "W = Q · U = 2 C · 4,5 V = 9 J: Jedes Coulomb bekommt 4,5 J. 2,25 J entsteht, wenn man durch 2 teilt statt malzunehmen, 6,5 J, wenn man Ladung und Spannung addiert.",
  },
  "quiz-strom": {
    q: "Durch ein Lämpchen fließt ein Strom von 0,5 A. Wie viel Ladung fließt in einer Minute hindurch?",
    options: ["0,5 C", "120 C", "0,0083 C", "30 C"],
    correct: 3,
    explain: "Eine Minute sind 60 s: Q = I · t = 0,5 A · 60 s = 30 C. 0,5 C fließen in einer Sekunde; 120 C entsteht, wenn man durch 0,5 teilt statt malzunehmen.",
  },
};

// ================= Start =================

const REGLER = [
  [["la-n", "la-nah"], renderLadung],
  [["sp-quelle", "sp-q"], renderSpannung],
  [["st-i", "st-t", "st-u"], renderStrom],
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
