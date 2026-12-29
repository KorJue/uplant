// Seite 1 „Größen des elektrischen Stromkreises“ der Einheit „Gesetzmäßigkeiten im elektrischen Stromkreis“ (Physik, Klasse 10;
// TF 9, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Stromstärke: Strommesser im Kreis; am Knoten teilt sich die Ladung auf, gezählt an Punkten von 0,1 C (Knotenregel)
//   2. Spannung: zwischen zwei Punkten, Spannungsmesser daneben; Energie je Coulomb als Höhe (Maschenregel). Warum sich die
//      Spannung im Verhältnis der Widerstände teilt, ist Stoff von Thema 2 — hier ist es ein Messergebnis.
//   3. Widerstand: R = U : I an jeder Stelle der Kennlinie; Ohmsches Gesetz nur, wenn R gleich bleibt (Draht gegen Glühlampe)
//   4. Draht: R = ρ · l : A neben der Wand aus TF 8 — Antrieb, Strom, Widerstand in beiden Bildern
//   5. Leistung: P = U · I als Rechteck, E = U · I · t am erwärmten Wasser nachgeprüft (E = c · m · ΔT aus TF 8)
//   6. Sicherheit: Körperstrom I = U : R auf einer Zehnerleiter; Schutzleiter und FI-Schalter (Knotenregel aus Abschnitt 1)
//   7. Supraleiter und Halbleiter (optional): Widerstand über der Temperatur
// Die Übungsaufgaben stehen in groessen-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, leitung, lampe, quelle, messgeraet, knoten, weg, C_WASSER, NETZ, RHO, gluehlampe, KOERPER } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./groessen-aufgaben.js?v=1";

const F = (x) => Number(x).toFixed(2);

// ================= 1. Stromstärke und Knoten =================

// Jeder Punkt trägt 0,1 C. Alle Drähte sind gleich dick, also liegen die Punkte überall gleich dicht (alle 100/3 Bildpunkte)
// und laufen im Zweig mit der größeren Stromstärke schneller. Punkt k erreicht den linken Knoten zur Zeit k · τ, τ = 1 s : (a + b);
// welcher Zweig ihn nimmt, wiederholt sich nach a + b Punkten: a davon gehen nach oben, b nach unten. In jedem Zweig ist Platz für
// zwölf Punkte — zwölf ist durch 1, 2, 3 und 4 teilbar, darum treffen sie am rechten Knoten wieder genau in den Takt des Hauptdrahts,
// und es geht wirklich kein Punkt verloren.
const Q_PUNKT = 0.1;                                   // C
const DICHTE = 100 / 3;                                // Bildpunkte zwischen zwei Punkten
const WEG_HAUPT = weg([[440, 150], [560, 150], [560, 290], [80, 290], [80, 150], [200, 150]]);      // 1000 Bildpunkte
const WEG_ZWEIG = [weg([[200, 150], [200, 70], [440, 70], [440, 150]]), weg([[200, 150], [200, 230], [440, 230], [440, 150]])];   // je 400
const MESSSTELLEN = [
  { x: 80, y: 220, name: "vor dem Knoten", strom: (a, b) => a + b },
  { x: 250, y: 70, name: "vor Lämpchen 1", strom: (a) => a },
  { x: 390, y: 70, name: "hinter Lämpchen 1", strom: (a) => a },
  { x: 250, y: 230, name: "vor Lämpchen 2", strom: (a, b) => b },
  { x: 560, y: 220, name: "hinter dem Knoten", strom: (a, b) => a + b },
];
const nachOben = (k, a, b) => { const n = a + b, m = ((k % n) + n) % n; return Math.floor(((m + 1) * a) / n) > Math.floor((m * a) / n); };
function renderStrom() {
  const a = reglerZahl("is-a"), b = reglerZahl("is-b"), m = reglerZahl("is-m") - 1, t = reglerZahl("is-t"), n = a + b;
  setzeText("is-a-anzeige", `I₁ = ${num(a / 10)} A`); setzeText("is-b-anzeige", `I₂ = ${num(b / 10)} A`);
  setzeText("is-m-anzeige", `${m + 1}: ${MESSSTELLEN[m].name}`); setzeText("is-t-anzeige", `t = ${num(t, 2)} s`);
  const svg = flaeche(640, 345, "Stromkreis mit zwei Lämpchen in zwei Zweigen und fließenden Elektronen");
  leitung(svg, [[326, 290], [560, 290], [560, 150], [440, 150]]);
  leitung(svg, [[314, 290], [80, 290], [80, 150], [200, 150]]);
  leitung(svg, [[200, 150], [200, 70], [440, 70], [440, 150]]);
  leitung(svg, [[200, 150], [200, 230], [440, 230], [440, 150]]);
  quelle(svg, 320, 290, "rechts");
  // Heller heißt hier: mehr Energie je Sekunde; an derselben Batterie ist das proportional zur Stromstärke.
  lampe(svg, 320, 70, a / 4, { "data-rolle": "lampe-1", "data-wert": String(a / 10) });
  lampe(svg, 320, 230, b / 4, { "data-rolle": "lampe-2", "data-wert": String(b / 10) });
  svg.appendChild(svgText(320, 45, "Lämpchen 1", { class: "sk-text" }));
  svg.appendChild(svgText(320, 208, "Lämpchen 2", { class: "sk-text" }));
  knoten(svg, 200, 150); knoten(svg, 440, 150);
  svg.appendChild(svgText(214, 154, "Knoten", { class: "sk-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(426, 154, "Knoten", { class: "sk-klein", "text-anchor": "end" }));
  MESSSTELLEN.forEach((s, i) => { if (i !== m) svg.appendChild(svgText(s.x + (s.x === 80 ? -14 : s.x === 560 ? 14 : 0), s.y + (s.y === 70 ? -12 : s.y === 230 ? 22 : 4), String(i + 1), { class: "sk-klein" })); });
  const elektron = (ort, wo) => svg.appendChild(svgEl("circle", { cx: F(ort[0]), cy: F(ort[1]), r: 5, class: "sk-elektron", "data-rolle": "elektron", "data-weg": wo }));
  const takt = t * n;                                  // so viele Punkte sind seit t = 0 am linken Knoten angekommen (auch gebrochen)
  for (let k = Math.ceil(takt - 1e-9); k < takt + 30 - 1e-9; k++) elektron(WEG_HAUPT.ort(1000 - (k - takt) * DICHTE), "haupt");
  [a, b].forEach((i, z) => {
    for (let k = Math.floor(takt - (12 * n) / i) - 1; k < takt - 1e-9; k++) {
      const s = ((takt - k) / n) * i * DICHTE;         // Zeit seit dem Knoten mal Tempo in diesem Zweig
      if (nachOben(k, a, b) === (z === 0) && s < 400 + 1e-6) elektron(WEG_ZWEIG[z].ort(Math.min(400, s)), z ? "zwei" : "eins");
    }
  });
  const I = MESSSTELLEN[m].strom(a, b) / 10;
  messgeraet(svg, MESSSTELLEN[m].x, MESSSTELLEN[m].y, "A", { "data-rolle": "strommesser", "data-wert": String(I) });
  const links = MESSSTELLEN[m].x < 100, rechts = MESSSTELLEN[m].x > 500, oben = MESSSTELLEN[m].y === 70;
  svg.appendChild(svgText(MESSSTELLEN[m].x + (links ? 22 : rechts ? 22 : 0), MESSSTELLEN[m].y + (links || rechts ? 5 : oben ? -24 : 33), `${num(I)} A`, { class: "sk-violett-text", "text-anchor": links || rechts ? "start" : "middle" }));
  svg.appendChild(svgText(320, 335, "Jeder blaue Punkt: Elektronen mit zusammen 0,1 C. Sie laufen vom Minuspol zum Pluspol.", { class: "sk-klein" }));
  zeige("is-mount", svg);
  let oben1 = 0;
  const alle = Math.floor(takt + 1e-9);
  for (let k = 1; k <= alle; k++) if (nachOben(k, a, b)) oben1++;
  setzeHtml("is-bilanz", `Strommesser an Stelle ${m + 1} (${MESSSTELLEN[m].name}): <span class="wr">${num(I)} A</span><br>I = I<sub>1</sub> + I<sub>2</sub>: ${num(n / 10)} A = ${num(a / 10)} A + ${num(b / 10)} A<br>Seit dem Start sind am linken Knoten ${alle} Punkte angekommen: ${oben1} gingen nach oben, ${alle - oben1} nach unten.`);
  setzeText("is-text", m === 2
    ? "Hinter dem Lämpchen ist die Stromstärke genauso groß wie davor. Im Lämpchen bleibt keine Ladung zurück; es bekommt nur Energie."
    : m === 4 ? "Hinter dem zweiten Knoten fließt wieder genauso viel wie vor dem ersten. Was die Batterie verlässt, kommt vollständig zurück."
      : m === 0 ? `In jeder Sekunde kommen hier ${n} Punkte vorbei: ${num(n / 10)} C je Sekunde sind ${num(n / 10)} A.`
        : `In diesem Zweig sind es ${m === 1 ? a : b} Punkte je Sekunde. ${a === b ? "Beide Zweige bekommen gleich viel." : "Im Zweig mit der größeren Stromstärke laufen die Punkte schneller."}`);
}

// ================= 2. Spannung und Masche =================

const PUNKTE = "ABCDEF";
const PX = [110, 180, 285, 345, 455, 525];
const hoehe = (n) => [1.5 * n, 1.5 * n, n, n, 0, 0];     // Lämpchen 1 nimmt 0,5 V je Zelle auf, Lämpchen 2 1 V je Zelle
function renderSpannung() {
  const n = reglerZahl("us-n"), p = reglerZahl("us-p"), q = reglerZahl("us-q"), V = hoehe(n), U = V[p] - V[q];
  setzeText("us-n-anzeige", `${n} · 1,5 V = ${num(1.5 * n)} V`); setzeText("us-p-anzeige", `an ${PUNKTE[p]}`); setzeText("us-q-anzeige", `an ${PUNKTE[q]}`);
  const svg = flaeche(640, 445, "Stromkreis mit zwei Lämpchen, darunter die Energie je Coulomb als Höhe");
  leitung(svg, [[60, 94], [60, 50], [570, 50], [570, 165], [60, 165], [60, 106]]);
  quelle(svg, 60, 100, "oben");
  lampe(svg, 232, 50, n / 6 * 0.5); lampe(svg, 400, 50, n / 6);
  svg.appendChild(svgText(232, 24, "Lämpchen 1", { class: "sk-klein" })); svg.appendChild(svgText(400, 24, "Lämpchen 2", { class: "sk-klein" }));
  const d = diagramm(svg, { name: "hoehe", x0: 60, y0: 215, b: 510, h: 180, xmin: 60, xmax: 570, ymin: 0, ymax: 10, ySchritt: 2, yStellen: 0, xName: "ein Umlauf durch den Stromkreis", yName: "Energie je Coulomb in J/C, also in V" });
  linienzug(d, [[60, 0], [60, V[0]], [217, V[0]], [247, V[2]], [385, V[2]], [415, 0], [570, 0]], { class: "sk-kurve", "data-rolle": "hoehe" });
  for (const [i, x] of PX.entries()) {
    svg.appendChild(svgEl("circle", { cx: x, cy: 50, r: 4, class: "sk-knoten" }));
    svg.appendChild(svgText(x, 38, PUNKTE[i], { class: "sk-text" }));
    if (i !== p && i !== q) punkt(d, x, V[i], "sk-punkt blau", { r: 3.5 });
  }
  // Der Spannungsmesser hängt neben den Lämpchen; seine zwei Leitungen reichen zu den beiden Messspitzen.
  const mx = p === q ? PX[p] + (p > 3 ? -48 : 48) : (PX[p] + PX[q]) / 2;
  leitung(svg, [[PX[p] - (p === q ? 3 : 0), 52], [PX[p] - (p === q ? 3 : 0), 118], [mx, 118]], { class: "sk-leitung messung" });
  leitung(svg, [[PX[q] + (p === q ? 3 : 0), 52], [PX[q] + (p === q ? 3 : 0), 112], [mx, 112]], { class: "sk-leitung messung" });
  messgeraet(svg, mx, 115, "V", { "data-rolle": "spannungsmesser", "data-wert": String(U) });
  svg.appendChild(svgText(mx, 150, `${num(U)} V`, { class: "sk-violett-text" }));
  svg.appendChild(svgEl("circle", { cx: PX[q], cy: 50, r: 7, class: "sk-spitze-q" }));
  svg.appendChild(svgEl("circle", { cx: PX[p], cy: 50, r: p === q ? 4 : 7, class: "sk-spitze-p" }));
  for (const [i, art, r] of [[q, "sk-spitze-q", 6], [p, "sk-spitze-p", p === q ? 3.5 : 6]]) {
    d.g.appendChild(svgEl("circle", { cx: PX[i], cy: F(d.Y(V[i])), r, class: art, "data-rolle": art === "sk-spitze-p" ? "rot" : "schwarz" }));
  }
  if (Math.abs(U) > 1e-9) {
    // Rechts neben den beiden Punkten: der Höhenunterschied, den das Messgerät anzeigt.
    d.g.appendChild(svgEl("line", { x1: PX[q], x2: 600, y1: F(d.Y(V[q])), y2: F(d.Y(V[q])), class: "sk-hilfe" }));
    d.g.appendChild(svgEl("line", { x1: PX[p], x2: 600, y1: F(d.Y(V[p])), y2: F(d.Y(V[p])), class: "sk-hilfe" }));
    pfeil(d.g, 592, d.Y(V[q]), 592, d.Y(V[p]), "violett", { "data-rolle": "unterschied", "data-wert": String(U) });
  }
  zeige("us-mount", svg);
  setzeHtml("us-bilanz", `Rot an ${PUNKTE[p]}: ${num(V[p])} J/C, Schwarz an ${PUNKTE[q]}: ${num(V[q])} J/C. Anzeige: <span class="wr">${num(V[p])} V − ${num(V[q])} V = ${num(U)} V</span><br>Masche: U = U<sub>1</sub> + U<sub>2</sub>, <span class="wc">${num(1.5 * n)} V</span> = ${num(0.5 * n)} V + ${num(n)} V`);
  const paar = [p, q].sort().join("");
  setzeText("us-text", Math.abs(U) < 1e-9
    ? (p === q ? "Beide Messspitzen liegen am selben Punkt. Dazwischen ist nichts, was der Ladung Energie geben oder nehmen könnte." : `Zwischen ${PUNKTE[Math.min(p, q)]} und ${PUNKTE[Math.max(p, q)]} liegt nur Draht. Er nimmt der Ladung fast keine Energie ab, das Messgerät zeigt 0 V.`)
    : `${U < 0 ? "Das Minuszeichen sagt: Die rote Messspitze liegt am niedrigeren Punkt. " : ""}${paar === "12" || paar === "13" || paar === "02" || paar === "03" ? "Das ist die Spannung an Lämpchen 1." : paar === "24" || paar === "25" || paar === "34" || paar === "35" ? "Das ist die Spannung an Lämpchen 2." : "Zwischen den Messspitzen liegen beide Lämpchen: Man misst die ganze Spannung der Batterie."} Jedes Coulomb gibt dazwischen ${num(Math.abs(U))} J ab.`);
}

// ================= 3. Widerstand und Kennlinie =================

const BAUTEILE = {
  d20: { name: "Konstantandraht 1", I: (U) => (1000 * U) / 20 },
  d40: { name: "Konstantandraht 2", I: (U) => (1000 * U) / 40 },
  gl: { name: "Glühlampe", I: gluehlampe },
};
function renderWiderstand() {
  const b = wahl("rw-b"), U = reglerZahl("rw-u"), v = BAUTEILE[b], I = v.I(U), R = (1000 * U) / I;
  setzeText("rw-u-anzeige", `U = ${U} V`);
  const svg = flaeche(600, 345, `Kennlinie: ${v.name}`);
  const d = diagramm(svg, { name: "kennlinie", x0: 62, y0: 40, b: 500, h: 250, xmin: 0, xmax: 12, ymin: 0, ymax: 600, ySchritt: 100, xSchritt: 1, yStellen: 0, xStellen: 0, xName: "Spannung U in V", yName: "Stromstärke I in mA" });
  // Zum Vergleich: für Draht 2 die Gerade von Draht 1, für die Glühlampe die Gerade durch den ersten Messwert (gleichbleibendes R).
  if (b === "d40") { linienzug(d, [[0, 0], [12, 600]], { class: "sk-kurve blass", "data-rolle": "vergleich" }); d.g.appendChild(svgText(d.X(8.4), d.Y(470), "Draht 1", { class: "sk-klein" })); }
  if (b === "gl" && U > 1) { linienzug(d, [[0, 0], [600 / v.I(1), 600]], { class: "sk-kurve blass", "data-rolle": "vergleich" }); d.g.appendChild(svgText(d.X(4.05), d.Y(480), "wenn R so bliebe wie bei 1 V", { class: "sk-klein", "text-anchor": "end" })); }
  linienzug(d, b === "gl" ? kurvePunkte((x) => (x === 0 ? 0 : 420 * Math.pow(x / 12, 0.54)), 0, U, 120) : [[0, 0], [U, I]], { class: "sk-kurve", "data-rolle": "kennlinie" });
  for (let u = 1; u <= U; u++) punkt(d, u, v.I(u), u === U ? "sk-punkt orange" : "sk-punkt blau", { "data-rolle": "messpunkt", "data-wert": JSON.stringify([u, v.I(u)]) });
  for (const [x1, y1, x2, y2] of [[U, 0, U, I], [0, I, U, I]]) d.g.appendChild(svgEl("line", { x1: F(d.X(x1)), y1: F(d.Y(y1)), x2: F(d.X(x2)), y2: F(d.Y(y2)), class: "sk-hilfe" }));
  zeige("rw-mount", svg);
  const spalten = Array.from({ length: U }, (_, i) => i + 1);
  const zeile = (kopf, w) => `<tr><th>${kopf}</th>${spalten.map((u) => `<td${u === U ? ' class="wb"' : ""}>${w(u)}</td>`).join("")}</tr>`;
  setzeHtml("rw-bilanz", `R = ${bruch("U", "I")} = ${bruch(`${U} V`, `${num(I / 1000, 3)} A`)} ${zeichen(R, 1)} <span class="wr">${num(R, 1)} Ω</span><table class="sk-tabelle">${zeile("U in V", (u) => u)}${zeile("I in mA", (u) => num(v.I(u)))}${zeile("R = U : I in Ω", (u) => num((1000 * u) / v.I(u), 1))}</table>`);
  setzeText("rw-text", U === 1 ? "Ein Messwert allein zeigt noch nicht, ob das Ohmsche Gesetz gilt. Erhöhe die Spannung."
    : b === "gl" ? "Die Messpunkte liegen nicht auf einer Geraden: Je höher die Spannung, desto heißer der Glühdraht und desto größer der Widerstand. Das Ohmsche Gesetz gilt hier nicht."
      : b === "d20" ? "In jeder Spalte kommt derselbe Widerstand heraus, 20 Ω. Die Messpunkte liegen auf einer Geraden durch den Ursprung: I ist proportional zu U, das Ohmsche Gesetz gilt."
        : "Auch hier gilt das Ohmsche Gesetz, der Widerstand ist immer 40 Ω. Er ist doppelt so groß wie bei Draht 1; bei gleicher Spannung fließt deshalb nur halb so viel Strom.");
}

// ================= 4. Draht und Wand =================

const U_DRAHT = 0.1, LAMBDA_ZIEGEL = 0.8, DT_WAND = 20;
const stromText = (I) => (I < 1 ? `${num(1000 * I, I < 0.01 ? 2 : 1)} mA` : `${num(I, 2)} A`);
function renderLeiter() {
  const stoff = wahl("rl-s"), l = reglerZahl("rl-l"), A = reglerZahl("rl-a"), rho = RHO[stoff];
  setzeText("rl-l-anzeige", `l = ${l} m`); setzeText("rl-a-anzeige", `A = ${num(A)} mm²`);
  const R = (rho * l) / A, I = U_DRAHT / R, d = 5 * l, AW = 10 * A, P = (LAMBDA_ZIEGEL * AW * DT_WAND) / (d / 100), anteil = A / l;
  const svg = flaeche(640, 330, "Ein Draht und eine Wand mit gleichem Muster");
  // links: Draht, 22 Bildpunkte je Meter; der Durchmesser wächst mit der Wurzel aus dem Querschnitt
  const dicke = 40 * Math.sqrt(A), x0 = 40, y0 = 110;
  svg.appendChild(svgText(150, 22, "Draht: 0,1 V treiben den Strom an", { class: "sk-titel" }));
  svg.appendChild(svgEl("rect", { x: x0, y: F(y0 - dicke / 2), width: F(22 * l), height: F(dicke), class: `sk-draht ${stoff === "Kupfer" ? "" : "grau"}`, "data-rolle": "draht", "data-wert": String(l) }));
  svg.appendChild(svgEl("ellipse", { cx: F(x0 + 22 * l), cy: y0, rx: F(dicke * 0.22), ry: F(dicke / 2), class: `sk-draht ${stoff === "Kupfer" ? "" : "grau"}` }));
  svg.appendChild(svgText(x0, 60, `${l} m ${stoff}, ${num(A)} mm²`, { class: "sk-text", "text-anchor": "start" }));
  svg.appendChild(svgText(x0, 162, "Dicke stark vergrößert, Länge verkleinert", { class: "sk-klein", "text-anchor": "start" }));
  svg.appendChild(svgEl("line", { x1: 320, x2: 320, y1: 12, y2: 300, class: "sk-hilfe" }));
  // rechts: Wand im Querschnitt, 3 Bildpunkte je cm Dicke, 14 je m² Fläche (4 m breit, die Höhe wächst)
  svg.appendChild(svgText(480, 22, "Wand: 20 K treiben den Energiestrom an", { class: "sk-titel" }));
  const wx = 480 - 1.5 * d;
  svg.appendChild(svgEl("rect", { x: F(wx), y: F(190 - 14 * AW), width: F(3 * d), height: F(14 * AW), class: "sk-wand", "data-rolle": "wand", "data-wert": String(d) }));
  svg.appendChild(svgEl("line", { x1: 345, x2: 615, y1: 190, y2: 190, class: "sk-boden" }));
  svg.appendChild(svgText(362, 180, "20 °C", { class: "sk-text" })); svg.appendChild(svgText(598, 180, "0 °C", { class: "sk-text" }));
  svg.appendChild(svgText(480, 208, `${d} cm Ziegel, ${num(AW)} m²`, { class: "sk-text" }));
  // unten: beide Ströme als Anteil ihres größten Werts — dieselbe Länge, weil beide im selben Verhältnis wachsen
  const gross = [[40, "I", "orange", I, U_DRAHT / rho, stromText(U_DRAHT / rho), stromText(I)], [360, "P", "aktiv", P, 3200, "3200 W", `${num(P, 1)} W`]];
  for (const [x, was, art, wert, max, maxText, text] of gross) {
    svg.appendChild(svgText(x, 246, was === "I" ? "Stromstärke I" : "Energiestrom P", { class: "sk-klein", "text-anchor": "start" }));
    svg.appendChild(svgEl("rect", { x, y: 254, width: 230, height: 22, class: "sk-rahmen" }));
    svg.appendChild(svgEl("rect", { x, y: 254, width: (230 * wert / max).toFixed(3), height: 22, class: `sk-balken ${art}`, "data-rolle": `strom-${was}`, "data-wert": String(wert) }));
    svg.appendChild(svgText(x, 293, text, { class: was === "I" ? "sk-orange-text" : "sk-gruen-text", "text-anchor": "start" }));
    svg.appendChild(svgText(x + 230, 293, `voll: ${maxText}`, { class: "sk-klein", "text-anchor": "end" }));
  }
  svg.appendChild(svgText(320, 322, `beide Ströme: ${num(100 * anteil, 1)} % des vollen Balkens`, { class: "sk-klein" }));
  zeige("rl-mount", svg);
  setzeHtml("rl-bilanz", `Draht: R = ρ · ${bruch("l", "A")} = ${num(rho)} Ω·mm²/m · ${bruch(`${l} m`, `${num(A)} mm²`)} ${zeichen(R, 3)} <span class="wr">${num(R, 3)} Ω</span>, I = ${bruch("U", "R")} ${zeichen(runde(1000 * I, I < 0.01 ? 2 : 1) - 1000 * I, 6)} <span class="wb">${stromText(I)}</span><br>Wand: P = λ · A · ${bruch("ΔT", "d")} = 0,8 W/(m·K) · ${num(AW)} m² · ${bruch("20 K", `${num(d / 100)} m`)} ${zeichen(P, 1)} <span class="wa">${num(P, 1)} W</span>`);
  setzeText("rl-text", `${stoff === "Kupfer" ? "Kupfer hemmt den Strom kaum: Ein Konstantandraht mit denselben Maßen hätte etwa den 29-fachen Widerstand." : stoff === "Eisen" ? "Eisen hemmt etwa sechsmal so stark wie Kupfer." : "Konstantan hemmt stark und ändert sich beim Erwärmen kaum, darum nimmt man es für Widerstände und Heizdrähte."} Doppelte Länge halbiert beide Ströme, doppelter Querschnitt verdoppelt sie.`);
}

// ================= 5. Leistung und Energie =================

const M_WASSER = 0.2;                                  // kg
function renderLeistung() {
  const U = reglerZahl("pl-u"), R = reglerZahl("pl-r"), tm = reglerZahl("pl-t"), t = 60 * tm, I = U / R, P = U * I, E = P * t, dT = E / 1000 / (C_WASSER * M_WASSER);
  setzeText("pl-u-anzeige", `U = ${U} V`); setzeText("pl-r-anzeige", `R = ${R} Ω`); setzeText("pl-t-anzeige", `t = ${num(tm)} min`);
  const svg = flaeche(640, 335, "Leistung als Rechteck aus Spannung und Stromstärke, daneben ein Becher mit Wasser");
  const d = diagramm(svg, { name: "leistung", x0: 55, y0: 45, b: 330, h: 235, xmin: 0, xmax: 12, ymin: 0, ymax: 6, ySchritt: 1, xSchritt: 2, yStellen: 0, xStellen: 0, xName: "Spannung U in V", yName: "Stromstärke I in A" });
  const viereck = (u, i, attrs) => d.g.appendChild(svgEl("rect", Object.assign({ x: F(d.X(0)), y: F(d.Y(i)), width: F(d.X(u) - d.X(0)), height: F(d.Y(0) - d.Y(i)) }, attrs)));
  linienzug(d, [[0, 0], [12, Math.min(6, 12 / R)]], { class: "sk-kurve blass", "data-rolle": "gerade" });
  viereck(U, I, { class: "sk-flaeche", "data-rolle": "leistung", "data-wert": String(P) });
  viereck(U / 2, I / 2, { class: "sk-flaeche alt", "data-rolle": "halb", "data-wert": String(P / 4) });
  punkt(d, U, I, "sk-punkt orange");
  const breit = d.X(U) - d.X(0), hoch = d.Y(0) - d.Y(I);
  // Im kleinen Rechteck ist kein Platz für die Zahl: Dann steht sie rechts daneben.
  const innen = breit > 90 && hoch > 40;
  d.g.appendChild(svgText(innen ? d.X(U * 0.75) : d.X(U) + 10, innen ? d.Y(I * 0.3) : d.Y(I) - 8, `${num(P, 1)} W`, { class: "sk-gruen-text", "text-anchor": innen ? "middle" : "start" }));
  // Becher mit Thermometer (0 bis 100 °C auf 200 Bildpunkten)
  svg.appendChild(svgEl("rect", { x: 440, y: 130, width: 110, height: 150, class: "sk-wasser" }));
  svg.appendChild(svgEl("path", { d: "M 440 90 L 440 280 L 550 280 L 550 90", class: "sk-rahmen" }));
  svg.appendChild(svgEl("path", { d: "M 458 60 L 458 235 L 474 250 L 482 235 L 490 250 L 498 235 L 514 250 L 514 60", class: "sk-kurve zwei" }));
  svg.appendChild(svgText(495, 302, "200 g Wasser", { class: "sk-klein" }));
  const TY = (T) => 270 - 2 * T;
  svg.appendChild(svgEl("rect", { x: 588, y: 66, width: 12, height: 208, rx: 6, class: "sk-rahmen" }));
  svg.appendChild(svgEl("rect", { x: 591, y: F(TY(20 + dT)), width: 6, height: F(270 - TY(20 + dT)), class: "sk-balken rot", "data-rolle": "thermometer", "data-wert": String(runde(20 + dT, 6)) }));
  for (const T of [0, 20, 40, 60, 80, 100]) { svg.appendChild(svgEl("line", { x1: 600, x2: 606, y1: TY(T), y2: TY(T), class: "sk-skala" })); svg.appendChild(svgText(610, TY(T) + 4, String(T), { class: "sk-achsentext", "text-anchor": "start" })); }
  svg.appendChild(svgText(594, 54, "°C", { class: "sk-klein" }));
  zeige("pl-mount", svg);
  setzeHtml("pl-bilanz", `I = ${bruch("U", "R")} = ${bruch(`${U} V`, `${R} Ω`)} ${zeichen(I, 2)} <span class="wb">${num(I, 2)} A</span>, P = U · I = ${bruch("U²", "R")} ${zeichen(P, 1)} <span class="wa">${num(P, 1)} W</span><br>E = P · t = ${bruch("U²", "R")} · ${num(t)} s ${zeichen(E, 0)} ${num(E, 0)} J<br>Wasser: ΔT = ${bruch("E", "c · m")} = ${bruch(`${num(E / 1000, 2)} kJ`, "4,19 kJ/(kg·K) · 0,2 kg")} ${zeichen(dT, 1)} ${num(dT, 1)} K, also ${num(20 + dT, 1)} °C`);
  setzeText("pl-text", tm === 0 ? "Noch ist keine Energie geflossen. Lass die Zeit laufen."
    : `Das gestrichelte Rechteck gehört zur halben Spannung: halb so breit und halb so hoch, also ein Viertel der Leistung, ${num(P / 4, 1)} W. In jeder Sekunde kommen ${num(P, 1)} J im Wasser an.`);
}

// ================= 6. Sicherheit =================

// Grenzen in mA (Wechselstrom, 50 Hz); die Übergänge sind fließend und hängen von Dauer und Weg des Stroms ab.
const ZONEN = [
  { von: 0.1, bis: 0.5, art: "gruen", text: "nicht zu spüren" },
  { von: 0.5, bis: 10, art: "gelb", text: "Kribbeln, dann Schmerz" },
  { von: 10, bis: 50, art: "orange", text: "Muskeln verkrampfen, Loslassen nicht möglich" },
  { von: 50, bis: 1000, art: "rot", text: "Lebensgefahr: Herzkammerflimmern" },
];
const R_SCHUTZLEITER = 0.5;                            // Ω, Hin- und Rückweg des Fehlerstroms zusammen
const I_GERAET = 10;                                   // A, die Waschmaschine heizt
function renderSicherheit() {
  const U = Number(wahl("kb-u")), haut = wahl("kb-h"), auswahl = document.getElementById("kb-s");
  // Schutzleiter und FI gehören zum 230-V-Netz. Bei der Eisenbahn stünde sonst eine Schutzmaßnahme da, die es nicht gibt.
  auswahl.disabled = U === 24;
  if (U === 24 && auswahl.value !== "ohne") auswahl.value = "ohne";
  const schutz = auswahl.value, R = KOERPER[U][haut], voll = (1000 * U) / R, I = schutz === "leiter" ? 0 : voll;
  const svg = flaeche(640, 385, "Körperstrom und seine Wirkung");
  const boden = 330;
  svg.appendChild(svgEl("line", { x1: 20, x2: 300, y1: boden, y2: boden, class: "sk-boden" }));
  svg.appendChild(svgText(200, boden + 22, "Erde", { class: "sk-klein" }));
  const mensch = (x, hand) => {
    svg.appendChild(svgEl("circle", { cx: x, cy: 150, r: 17, class: "sk-koerper grau" }));
    svg.appendChild(svgEl("path", { d: `M ${x} 167 L ${x} 255 M ${x} 255 L ${x - 14} ${boden} M ${x} 255 L ${x + 14} ${boden} M ${x} 188 L ${hand[0]} ${hand[1]} M ${x} 188 L ${hand[2]} ${hand[3]}`, class: "sk-mensch" }));
  };
  if (U === 230) {
    svg.appendChild(svgEl("rect", { x: 40, y: 200, width: 110, height: 128, rx: 5, class: "sk-koerper grau" }));
    svg.appendChild(svgEl("circle", { cx: 95, cy: 272, r: 32, class: "sk-rahmen" }));
    leitung(svg, [[20, 100], [70, 100], [70, 200]], { class: "sk-leitung" });
    svg.appendChild(svgText(24, 92, "230 V", { class: "sk-blau-text", "text-anchor": "start" }));
    svg.appendChild(svgText(95, 222, "Waschmaschine", { class: "sk-klein" }));
    if (schutz === "leiter") {
      leitung(svg, [[50, 326], [50, 366]], { class: "sk-leitung schutz" });
      svg.appendChild(svgText(58, 366, "Schutzleiter zur Erde", { class: "sk-gruen-text", "text-anchor": "start" }));
      pfeil(svg, 32, 215, 32, 318, "rot", { "data-rolle": "fehlerstrom", "data-wert": String(U / R_SCHUTZLEITER) });
      svg.appendChild(svgText(70, 64, "Sicherung hat abgeschaltet", { class: "sk-gruen-text", "text-anchor": "start" }));
      svg.appendChild(svgEl("line", { x1: 60, x2: 80, y1: 130, y2: 118, class: "sk-pol" }));
      svg.appendChild(svgEl("line", { x1: 70, x2: 70, y1: 120, y2: 131, class: "sk-luecke" }));
    }
    mensch(225, [150, 210, 252, 240]);
    if (I > 0) { pfeil(svg, 158, 200, 212, 180, "rot", { "data-rolle": "koerperstrom", "data-wert": String(I) }); pfeil(svg, 240, 200, 240, 300, "rot"); }
    if (schutz === "fi") svg.appendChild(svgText(24, 64, "FI-Schalter: schaltet in höchstens 0,3 s ab", { class: "sk-gruen-text", "text-anchor": "start" }));
  } else {
    svg.appendChild(svgEl("rect", { x: 40, y: 285, width: 70, height: 40, rx: 4, class: "sk-koerper" }));
    svg.appendChild(svgText(75, 309, "24 V", { class: "sk-blau-text" }));
    leitung(svg, [[110, 295], [285, 295]], { class: "sk-leitung" }); leitung(svg, [[110, 318], [285, 318]], { class: "sk-leitung" });
    svg.appendChild(svgText(75, 275, "Netzteil", { class: "sk-klein" }));
    mensch(200, [162, 293, 240, 316]);
    pfeil(svg, 152, 285, 182, 205, "rot", { "data-rolle": "koerperstrom", "data-wert": String(I) }); pfeil(svg, 219, 205, 249, 306, "rot");
  }
  // Zehnerleiter rechts: 0,1 mA bis 1000 mA, jede Zehnerpotenz 75 Bildpunkte
  const Y = (mA) => boden - 75 * (Math.log10(mA) + 1), x0 = 350;
  svg.appendChild(svgText(x0, 14, "Strom durch den Körper in mA", { class: "sk-titel", "text-anchor": "start" }));
  for (const z of ZONEN) {
    svg.appendChild(svgEl("rect", { x: x0, y: F(Y(z.bis)), width: 280, height: F(Y(z.von) - Y(z.bis)), class: `sk-stufe ${z.art}`, "data-rolle": "zone", "data-wert": JSON.stringify([z.von, z.bis]) }));
    // Im roten Feld liegen die Werte in der Mitte; sein Text steht deshalb oben.
    svg.appendChild(svgText(x0 + 24, z.art === "rot" ? Y(z.bis) + 18 : (Y(z.von) + Y(z.bis)) / 2 + 4, z.text, { class: "sk-klein dunkel", "text-anchor": "start" }));
  }
  for (const s of [0.1, 1, 10, 100, 1000]) {
    svg.appendChild(svgEl("line", { x1: x0 - 8, x2: x0 + 8, y1: F(Y(s)), y2: F(Y(s)), class: "sk-achse", "data-wert": String(s), "data-rolle": "sprosse" }));
    svg.appendChild(svgText(x0 - 12, Y(s) + 4, num(s), { class: "sk-achsentext", "text-anchor": "end" }));
  }
  svg.appendChild(svgEl("line", { x1: x0, x2: x0, y1: F(Y(1000)), y2: F(Y(0.1)), class: "sk-achse" }));
  if (I > 0) {
    svg.appendChild(svgEl("circle", { cx: x0, cy: F(Y(I)), r: 7, class: schutz === "fi" ? "sk-punkt kurz" : "sk-punkt rot", "data-rolle": "wert", "data-wert": String(I) }));
    // Die Zahl steht rechts am Rand der Leiter; dort endet der Text jeder Zone vorher.
    svg.appendChild(svgText(x0 + 274, Y(I) - 7, `${num(I)} mA${schutz === "fi" ? ", nur kurz" : ""}`, { class: "sk-rot-text", "text-anchor": "end" }));
    svg.appendChild(svgEl("line", { x1: x0 + 7, x2: x0 + 276, y1: F(Y(I)), y2: F(Y(I)), class: "sk-wertlinie" }));
  } else svg.appendChild(svgText(x0, boden + 30, "0 mA: Das Gerät ist schon abgeschaltet.", { class: "sk-gruen-text", "text-anchor": "start" }));
  zeige("kb-mount", svg);
  setzeHtml("kb-bilanz", schutz === "leiter"
    ? `Fehlerstrom über den Schutzleiter (etwa ${num(R_SCHUTZLEITER)} Ω): I = ${bruch(`${U} V`, `${num(R_SCHUTZLEITER)} Ω`)} = ${num(U / R_SCHUTZLEITER)} A. Die Sicherung schaltet sofort ab.<br>Strom durch den Körper: <span class="wa">0 mA</span>`
    : `Strom durch den Körper: I = ${bruch("U", "R")} = ${bruch(`${U} V`, `${num(R)} Ω`)} = ${num(voll / 1000, 3)} A = <span class="wg">${num(voll)} mA</span>${schutz === "fi" ? `<br>FI-Schalter: hin ${num(1000 * I_GERAET + voll)} mA, zurück ${num(1000 * I_GERAET)} mA. Es fehlen ${num(voll)} mA, mehr als 30 mA: Er schaltet ab.` : ""}`);
  setzeText("kb-text", schutz === "leiter" ? "Sobald der lose Draht das Gehäuse berührt, fließt der Strom über den Schutzleiter zur Erde, und die Sicherung schaltet ab — noch bevor Michael die Maschine anfasst."
    : schutz === "fi" ? "Michael bekommt einen schmerzhaften Schlag, aber nur für einen Bruchteil einer Sekunde. So kurz bringt der Strom das Herz meist nicht aus dem Takt."
      : U === 24 ? `Bei Kleinspannung ist der Strom ${haut === "nass" ? "auch bei nasser Haut noch so klein, dass man loslassen kann. Angenehm ist er nicht." : "höchstens unangenehm. Michael kann loslassen."}`
        : `Lebensgefahr. ${haut === "nass" ? "Bei nasser Haut ist der Widerstand halb so groß und der Strom doppelt so stark." : "Schon ab etwa 50 mA kann das Herz aus dem Takt geraten, hier ist es mehr als das Doppelte."} Eine Sicherung für 16 A bemerkt davon nichts.`);
}

// ================= 7. Supraleiter und Halbleiter (optional) =================

// Kupfer: spezifischer Widerstand in 10⁻⁸ Ω·m über der Temperatur in Kelvin (CRC Handbook), dazwischen gerade verbunden.
const KUPFER = [[0, 0.002], [10, 0.00202], [20, 0.0028], [40, 0.0239], [60, 0.0971], [80, 0.215], [100, 0.348], [150, 0.699], [200, 1.046], [273, 1.543], [293, 1.678], [300, 1.725], [400, 2.402]];
const SPRUNG = -181;                                   // °C (92 K), Yttrium-Barium-Kupferoxid
const kupfer = (T) => { const K = T + 273, i = KUPFER.findIndex(([k]) => k >= K), [a, x] = KUPFER[i - 1], [b, y] = KUPFER[i]; return (x + ((y - x) * (K - a)) / (b - a)) / 1.678; };
const STOFFE = {
  kupfer: { von: -270, bis: 100, ymax: 1.5, schritt: 0.5, x: 50, f: kupfer },
  // Heißleiter mit dem üblichen Materialwert 3950 K; unter −20 °C verließe die Kurve das Bild
  heiss: { von: -20, bis: 100, ymax: 10, schritt: 2, x: 20, f: (T) => Math.exp(3950 * (1 / (T + 273) - 1 / 293)) },
  // Über der Sprungtemperatur fast proportional zur Kelvin-Temperatur, darunter null
  supra: { von: -270, bis: 100, ymax: 1.5, schritt: 0.5, x: 50, f: (T) => (T < SPRUNG ? 0 : (T + 273) / 293) },
};
function renderTemperatur() {
  const s = wahl("tp-s"), v = STOFFE[s], T = begrenzt("tp-t", reglerZahl("tp-t"), v.von, v.bis), y = v.f(T);
  setzeText("tp-t-anzeige", `${num(T)} °C`);
  const svg = flaeche(600, 320, "Widerstand über der Temperatur");
  const d = diagramm(svg, { name: "temperatur", x0: 60, y0: 40, b: 500, h: 225, xmin: s === "heiss" ? -20 : -300, xmax: 100, ymin: 0, ymax: v.ymax, ySchritt: v.schritt, xSchritt: v.x, yStellen: 1, xStellen: 0, xName: "Temperatur in °C", yName: "Widerstand, verglichen mit 20 °C" });
  const teile = s === "supra" ? [[[-270, 0], [SPRUNG, 0]], [[SPRUNG, 0], [SPRUNG, v.f(SPRUNG)], [100, v.f(100)]]] : [kurvePunkte(v.f, v.von, v.bis, 185)];
  teile.forEach((pts, i) => linienzug(d, pts, { class: "sk-kurve", "data-rolle": `verlauf-${i}` }));
  d.g.appendChild(svgEl("line", { x1: F(d.X(T)), x2: F(d.X(T)), y1: F(d.Y(0)), y2: F(d.Y(y)), class: "sk-hilfe" }));
  punkt(d, T, y, "sk-punkt orange", { "data-rolle": "stellung", "data-wert": String(runde(y, 6)) });
  if (s === "supra") d.g.appendChild(svgText(d.X(SPRUNG) - 8, d.Y(0.42), "Sprungtemperatur", { class: "sk-klein", "text-anchor": "end" }));
  zeige("tp-mount", svg);
  const st = y >= 0.1 || y === 0 ? 2 : 3;
  setzeHtml("tp-bilanz", `Bei ${num(T)} °C ist der Widerstand <span class="wr">${y === 0 ? "null" : `${num(y, st)}-mal`}</span>${y === 0 ? "." : " so groß wie bei 20 °C."}`);
  setzeText("tp-text", s === "kupfer" ? (T < -200 ? "Fast am absoluten Nullpunkt schwingen die Atome kaum noch. Der Widerstand ist winzig, aber nicht null." : "Je wärmer das Metall, desto heftiger schwingen seine Atome und desto mehr hemmen sie die Elektronen.")
    : s === "heiss" ? "Wärme löst Elektronen von den Atomen. Mehr bewegliche Elektronen heißt weniger Widerstand. So misst zum Beispiel ein digitales Fieberthermometer die Temperatur."
      : T < SPRUNG ? "Unterhalb der Sprungtemperatur ist der Widerstand null. Flüssiger Stickstoff mit −196 °C reicht aus, um diese Keramik so weit zu kühlen." : "Oberhalb von etwa −181 °C leitet die Keramik wie ein schlechter Metalldraht. Kühle sie weiter ab.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-stromstaerke": {
    q: "In einen Knoten fließen 0,8 A hinein. Durch den einen Zweig fließen 0,3 A weiter. Was gilt für den anderen Zweig?",
    options: ["Dort fließen auch 0,8 A.", "Dort fließen 1,1 A.", "Dort fließen 0,5 A.", "Das hängt davon ab, wie viel Strom die Lämpchen verbrauchen."],
    correct: 2,
    explain: "Was hineinfließt, fließt auch hinaus: 0,8 A = 0,3 A + 0,5 A. Lämpchen verbrauchen keinen Strom; sie bekommen Energie.",
  },
  "quiz-spannung": {
    q: "Zwei Lämpchen hängen hintereinander an 9 V. Am ersten misst man 3,5 V. Wie groß ist die Spannung am zweiten?",
    options: ["5,5 V", "3,5 V", "9 V", "12,5 V"],
    correct: 0,
    explain: "Auf einem Umlauf gibt jedes Coulomb genau die 9 J ab, die es von der Quelle bekommen hat: 9 V = 3,5 V + 5,5 V.",
  },
  "quiz-widerstand": {
    q: "Bei 2 V fließen durch ein Bauteil 100 mA, bei 6 V sind es 200 mA. Was stimmt?",
    options: ["Das Ohmsche Gesetz gilt, denn mit der Spannung wächst auch der Strom.", "Den Widerstand kann man hier nicht berechnen.", "Der Widerstand sinkt von 30 Ω auf 20 Ω.", "Der Widerstand steigt von 20 Ω auf 30 Ω; das Ohmsche Gesetz gilt nicht."],
    correct: 3,
    explain: "2 V : 0,1 A = 20 Ω und 6 V : 0,2 A = 30 Ω. Beim Ohmschen Gesetz müsste die dreifache Spannung den dreifachen Strom antreiben, also 300 mA.",
  },
  "quiz-leiter": {
    q: "Ein Draht wird durch einen aus demselben Material ersetzt, der doppelt so lang ist und den doppelten Querschnitt hat. Was geschieht mit dem Widerstand?",
    options: ["Er wird viermal so groß.", "Er bleibt gleich.", "Er verdoppelt sich.", "Er halbiert sich."],
    correct: 1,
    explain: "Doppelte Länge verdoppelt den Widerstand, doppelter Querschnitt halbiert ihn wieder. Eine Wand, die doppelt so dick und doppelt so groß ist, lässt genauso viel Energie durch wie vorher.",
  },
  "quiz-leistung": {
    q: "Ein Heizdraht mit festem Widerstand nimmt an 6 V die Leistung 9 W auf. Wie viel nimmt er an 12 V auf?",
    options: ["9 W", "18 W", "36 W", "Das hängt von der Zeit ab."],
    correct: 2,
    explain: "Bei doppelter Spannung verdoppelt sich auch die Stromstärke. P = U · I wird viermal so groß: 4 · 9 W = 36 W. Von der Zeit hängt nur die Energie ab.",
  },
  "quiz-sicherheit": {
    q: "Warum schützt eine Sicherung für 16 A allein nicht vor einem Stromschlag?",
    options: ["Weil sie nur bei Gleichstrom funktioniert.", "Weil ein Strom von 16 A für Menschen harmlos ist.", "Weil sie zu langsam ist, um 16 A zu messen.", "Weil durch einen Menschen viel weniger als 16 A fließen, aber schon 50 mA lebensgefährlich sein können."],
    correct: 3,
    explain: "Die Sicherung schützt die Leitungen vor Überhitzung. Einen Fehlerstrom von wenigen Milliampere bemerkt der FI-Schalter, weil er hin und zurück vergleicht.",
  },
  "quiz-temperatur": {
    q: "Ein Bauteil wird erwärmt, und sein Widerstand sinkt stark. Was könnte es sein?",
    options: ["Ein Heißleiter aus Halbleitern", "Ein Kupferdraht", "Eine Spule aus Aluminiumdraht", "Ein Supraleiter oberhalb seiner Sprungtemperatur"],
    correct: 0,
    explain: "In Halbleitern löst die Wärme zusätzliche Elektronen. Bei Metallen wie Kupfer und Aluminium steigt der Widerstand mit der Temperatur, ebenso bei der Keramik oberhalb der Sprungtemperatur.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["is-a", "is-b", "is-m", "is-t"], renderStrom);
an(["us-n", "us-p", "us-q"], renderSpannung);
an(["rw-b", "rw-u"], renderWiderstand);
an(["rl-s", "rl-l", "rl-a"], renderLeiter);
an(["pl-u", "pl-r", "pl-t"], renderLeistung);
an(["kb-u", "kb-h", "kb-s"], renderSicherheit);
an(["tp-s", "tp-t"], renderTemperatur);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
