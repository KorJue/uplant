// Physik, Klasse 7, Optische Phänomene an Grenzflächen, Thema 3: Farben des Lichts.
//
// Erst das Spektrum (1): Weißes Licht ist ein Gemisch. Dann, was Gegenstände (2) und Filter (3) daraus wegnehmen, und wie man aus drei
// Lichtern fast jede Farbe mischt (4). Warum drei genügen, erklärt das Auge (5). Himmelsblau und Abendrot (6) sind optional.
//
// Ab Abschnitt 2 rechnet die Seite mit drei Anteilen: Rot, Grün und Blau. Das ist ein Modell, und die Seite sagt es dazu.

import { svgEl, svgText, flaeche, zeige, num, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, linse, lichtfarbe, KANAL, KANALFARBE, MISCHUNG } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./farben-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const text = (svg, x, y, t, klasse, anker = "middle", mehr = {}) => svg.appendChild(svgText(x, y, t, { class: klasse, "text-anchor": anker, ...mehr }));
const rechteck = (svg, x, y, b, h, klasse, attrs = {}) => svg.appendChild(svgEl("rect", { x: F2(x), y: F2(y), width: F2(b), height: F2(h), class: klasse, ...attrs }));
const raum = (svg, b, h) => rechteck(svg, 0, 0, b, h, "op-dunkelraum");
// Ein Lichtstrahl in seiner eigenen Farbe (immer auf dunklem Grund)
const licht = (svg, pts, farbe, dicke, attrs = {}) => svg.appendChild(svgEl("polyline", { points: pts.map(([x, y]) => `${F2(x)},${F2(y)}`).join(" "), style: `fill: none; stroke: ${farbe}; stroke-width: ${dicke}; stroke-linecap: round`, ...attrs }));
const und = (w) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} und ${w[w.length - 1]}`);

// ================= 1. Spektrum =================

// Ablenkung eines Strahls durch ein 60°-Prisma aus Kronglas (Brechzahlen aus der Datenblattformel von BK7). `zeichnung` ist die Brechzahl,
// mit der gezeichnet wird: Die Unterschiede zwischen den Farben sind zehnfach übertrieben, sonst läge der ganze Fächer in 1,3°.
export const SPEKTRUM = [
  { name: "Rot", farbe: "#ff3b30", grad: 38.45, zeichnung: 1.465 }, { name: "Orange", farbe: "#ff9500", grad: 38.57, zeichnung: 1.479 },
  { name: "Gelb", farbe: "#ffe600", grad: 38.68, zeichnung: 1.491 }, { name: "Grün", farbe: "#34d058", grad: 38.89, zeichnung: 1.516 },
  { name: "Blau", farbe: "#3b82f6", grad: 39.25, zeichnung: 1.556 }, { name: "Violett", farbe: "#a855f7", grad: 39.78, zeichnung: 1.616 },
];
// Weg eines Strahls durch ein Vieleck aus Glas: Eintritt, Austritt und Richtung danach.
function durchGlas(ecken, P, d, n) {
  const weg = []; let p = P, v = d, verhaeltnis = 1 / n;
  for (let k = 0; k < 2; k++) {
    let best = null;
    ecken.forEach((A, i) => {
      const B = ecken[(i + 1) % ecken.length], e = [B[0] - A[0], B[1] - A[1]], det = v[0] * e[1] - v[1] * e[0], w = [A[0] - p[0], A[1] - p[1]];
      if (Math.abs(det) < 1e-9) return;
      const t = (w[0] * e[1] - w[1] * e[0]) / det, s = (w[0] * v[1] - w[1] * v[0]) / det;
      if (t > 1e-6 && s >= 0 && s <= 1 && (!best || t < best.t)) best = { t, e };
    });
    p = [p[0] + best.t * v[0], p[1] + best.t * v[1]]; weg.push(p);
    const l = Math.hypot(...best.e); let N = [best.e[1] / l, -best.e[0] / l], c = N[0] * v[0] + N[1] * v[1];
    if (c > 0) { N = [-N[0], -N[1]]; c = -c; }                    // Lot zeigt dem Strahl entgegen
    const q = verhaeltnis, w = Math.sqrt(1 - q * q * (1 - c * c));
    v = [q * v[0] - (q * c + w) * N[0], q * v[1] - (q * c + w) * N[1]]; verhaeltnis = n;
  }
  return { weg, v };
}
const dreieck = ([mx, my], s, auf) => { const h = (s * Math.sqrt(3)) / 2, v = auf ? 1 : -1; return [[mx - s / 2, my + (v * h) / 2], [mx, my - (v * h) / 2], [mx + s / 2, my + (v * h) / 2]]; };
const glas = (svg, ecken, attrs) => svg.appendChild(svgEl("polygon", { points: ecken.map(([x, y]) => `${F2(x)},${F2(y)}`).join(" "), style: "fill: #b9d3ff; fill-opacity: 0.22; stroke: #cfe0ff; stroke-width: 1.6", ...attrs }));
function renderSpektrum() {
  const art = wahl("pr-a"), svg = flaeche(640, 300, "Weißes Licht trifft im Dunkeln auf ein Prisma"); raum(svg, 640, 300);
  const P1 = dreieck([176, 104], 130, true), start = [12, 152.7], winkel = (19.2 * Math.PI) / 180, d = [Math.cos(winkel), -Math.sin(winkel)];
  const bahnen = SPEKTRUM.map((S) => ({ S, ...durchGlas(P1, start, d, S.zeichnung) }));
  const zu = ({ weg, v }, x) => [x, weg[1][1] + ((x - weg[1][0]) * v[1]) / v[0]];
  const schirm = (x, y1, y2) => rechteck(svg, x, y1, 5, y2 - y1, "", { style: "fill: #8b949e", "data-rolle": "schirm" });
  licht(svg, [start, bahnen[0].weg[0]], "#ffffff", 4, { "data-rolle": "weiss" });
  const teil = (b, pts, attrs = {}) => licht(svg, [b.weg[0], b.weg[1], ...pts], b.S.farbe, 3, { "data-rolle": "farbe", "data-name": b.S.name, ...attrs });
  text(svg, 20, 180, "weißes Licht", "op-auf-dunkel", "start"); text(svg, 176, 182, "Prisma", "op-auf-dunkel");
  let bilanz = "Ablenkung in echtem Glas: " + SPEKTRUM.filter((S) => ["Rot", "Grün", "Violett"].includes(S.name)).map((S) => `${S.name} ${num(S.grad, 1)}°`).join(", ") + "<br>", satz;
  if (art === "schirm") {
    const x = 500, oben = zu(bahnen[0], x)[1], unten = zu(bahnen[5], x)[1], lauf = svgEl("linearGradient", { id: "pr-band", x1: 0, x2: 0, y1: 0, y2: 1 });
    for (const b of bahnen) { teil(b, [zu(b, x)]); lauf.appendChild(svgEl("stop", { offset: F2((zu(b, x)[1] - oben) / (unten - oben)), "stop-color": b.S.farbe })); }
    svg.appendChild(lauf); rechteck(svg, x, oben, 22, unten - oben, "", { style: "fill: url(#pr-band)", "data-rolle": "band" }); rechteck(svg, x + 22, 100, 4, 190, "", { style: "fill: #8b949e" });
    // Rot, Orange und Gelb liegen dicht beieinander: Die Namen rücken auseinander und hängen an einer Linie in ihrer Farbe.
    let y = oben - 36;
    for (const b of bahnen) { const yb = zu(b, x)[1]; y = Math.max(y + 17, yb); licht(svg, [[x + 27, yb], [x + 42, y]], b.S.farbe, 1); text(svg, x + 46, y + 4, b.S.name, "op-auf-dunkel", "start", { style: `fill: ${b.S.farbe === "#3b82f6" ? "#7fb0ff" : b.S.farbe}` }); }
    bilanz += `Von Rot bis Violett sind es nur ${num(39.78 - 38.45, 1)}°. Der Fächer ist etwa zehnmal so breit gezeichnet.`;
    satz = "Jede Farbe wird etwas anders gebrochen: Rot am wenigsten, Violett am stärksten. So entsteht ein farbiges Band, das Spektrum.";
  } else if (art === "linse") {
    const xl = 350, ziel = 530, ym = bahnen.reduce((s, b) => s + b.weg[1][1], 0) / 6, xm = bahnen.reduce((s, b) => s + b.weg[1][0], 0) / 6, yl = (zu(bahnen[0], xl)[1] + zu(bahnen[5], xl)[1]) / 2, yz = yl + ((yl - ym) * (ziel - xl)) / (xl - xm);
    for (const b of bahnen) teil(b, [zu(b, xl), [ziel, yz]]);
    linse(svg, xl, yl, 62, 9, { "data-rolle": "linse" }); schirm(ziel, 130, 290);
    svg.appendChild(svgEl("circle", { cx: ziel, cy: F2(yz), r: 7, style: "fill: #ffffff", "data-rolle": "weiss-fleck" }));
    text(svg, xl, yl - 72, "Sammellinse", "op-auf-dunkel"); text(svg, ziel + 14, yz + 4, "weiß", "op-auf-dunkel", "start");
    bilanz += "Hinter der Linse treffen sich alle Farben in einem Fleck: <strong>weiß</strong>";
    satz = "Führt man alle Farben wieder zusammen, entsteht wieder weißes Licht. Das Prisma hat also nichts hinzugefügt, es hat nur sortiert.";
  } else {
    const k = { rot: 0, gruen: 3, violett: 5 }[art], b = bahnen[k], xb = 330, H = zu(b, xb), M = zu(b, 420), s = 92;
    for (const a of bahnen) if (a !== b) teil(a, [zu(a, xb)]);
    // Die zweite Prismenfläche liegt mittig im Strahl; das Prisma steht auf der Spitze und lenkt zurück.
    const P2 = [[M[0] - s / 4, M[1] - (s * Math.sqrt(3)) / 4], [M[0] + s / 4, M[1] + (s * Math.sqrt(3)) / 4], [M[0] + (3 * s) / 4, M[1] - (s * Math.sqrt(3)) / 4]];
    const zwei = durchGlas(P2, H, b.v, b.S.zeichnung), x = 590, ende = [x, zwei.weg[1][1] + ((x - zwei.weg[1][0]) * zwei.v[1]) / zwei.v[0]];
    teil(b, [zwei.weg[0], zwei.weg[1], ende], { "data-wahl": "ja" });
    // Das Loch reicht höchstens bis zur Mitte zwischen zwei Farben: Rot und Orange liegen nur 3 Bildpunkte auseinander, mit einem festen
    // Loch von 8 Bildpunkten käme neben Rot auch Orange hindurch.
    const [auf, ab] = [-1, 1].map((r) => Math.min(4, ...bahnen.filter((a) => a !== b).map((a) => (r * (zu(a, xb)[1] - H[1])) / 2).filter((x) => x > 0))), platte = { style: "fill: #8b949e", "data-rolle": "blende" };
    rechteck(svg, xb, 80, 5, H[1] - auf - 80, "", platte); rechteck(svg, xb, H[1] + ab, 5, 290 - H[1] - ab, "", platte);
    glas(svg, P2, { "data-rolle": "prisma2" }); schirm(x, 60, 290); svg.appendChild(svgEl("circle", { cx: x, cy: F2(ende[1]), r: 6, style: `fill: ${b.S.farbe}`, "data-rolle": "fleck" }));
    text(svg, xb, 72, "Blende", "op-auf-dunkel"); text(svg, M[0] + 30, M[1] - 48, "zweites Prisma", "op-auf-dunkel");
    bilanz += `Durch die Blende kommt nur <strong>${b.S.name}</strong>. Hinter dem zweiten Prisma ist es immer noch nur ${b.S.name}.`;
    satz = "Eine einzelne Farbe des Spektrums lässt sich nicht weiter zerlegen. Sie wird noch einmal abgelenkt, aber nicht aufgefächert.";
  }
  glas(svg, P1, { "data-rolle": "prisma" });
  zeige("pr-mount", svg); setzeHtml("pr-bilanz", bilanz); setzeText("pr-text", satz);
}

// ================= 2. Farben von Gegenständen =================

// Von je 10 Teilen Rot, Grün und Blau wird so viel reflektiert (gerundete Modellwerte).
const DING = {
  tomate: { name: "Tomate", satz: "Die Tomate", r: [9, 1, 1] }, blatt: { name: "Blatt", satz: "Das Blatt", r: [2, 6, 1] }, banane: { name: "Banane", satz: "Die Banane", r: [9, 8, 1] },
  jeans: { name: "Jeans", satz: "Die Jeans", r: [1, 2, 7] }, papier: { name: "weißes Papier", satz: "Das weiße Papier", r: [9, 9, 9] }, shirt: { name: "schwarzes T-Shirt", satz: "Das schwarze T-Shirt", r: [1, 1, 1] },
};
const LICHT = { weiss: { name: "weißem", r: [1, 1, 1] }, rot: { name: "rotem", r: [1, 0, 0] }, gruen: { name: "grünem", r: [0, 1, 0] }, blau: { name: "blauem", r: [0, 0, 1] } };
// Welche Farbe man sieht: alles, was mindestens 60 % des stärksten Anteils hat, zählt mit; zwei Teile oder weniger sind fast schwarz.
export function erscheint(teile) {
  const m = Math.max(...teile);
  return m <= 2 ? "fast schwarz" : MISCHUNG[teile.map((t, i) => (t >= 0.6 * m ? i : "")).join("")].toLowerCase();
}
const FORM = {
  tomate: "M 0 -26 C 34 -38 50 -6 36 18 C 24 38 -24 38 -36 18 C -50 -6 -34 -38 0 -26 Z", blatt: "M -46 24 C -40 -26 4 -44 46 -30 C 44 12 8 42 -46 24 Z",
  banane: "M -46 -18 C -26 26 22 32 48 -20 C 42 -22 40 -24 36 -22 C 18 8 -16 6 -38 -24 Z", jeans: "M -28 -40 L 28 -40 L 34 42 L 8 42 L 0 -6 L -8 42 L -34 42 Z",
  papier: "M -32 -42 L 32 -42 L 32 42 L -32 42 Z", shirt: "M -20 -40 L 20 -40 L 46 -18 L 34 -2 L 24 -10 L 24 42 L -24 42 L -24 -10 L -34 -2 L -46 -18 Z",
};
function renderKoerper() {
  const o = DING[wahl("kf-d")], l = LICHT[wahl("kf-l")], rein = l.r.map((x) => 10 * x), raus = o.r.map((r, i) => r * l.r[i]), svg = flaeche(640, 250, `${o.name} in ${l.name} Licht`);
  raum(svg, 300, 250);
  svg.appendChild(svgEl("polygon", { points: "46,58 62,34 299,100 299,249 206,249", style: `fill: ${lichtfarbe(l.r)}; fill-opacity: 0.16` }));
  svg.appendChild(svgEl("path", { d: "M 24 26 L 54 16 L 68 48 L 38 62 Z", style: "fill: #8b949e" })); svg.appendChild(svgEl("line", { x1: 40, y1: 62, x2: 68, y2: 48, style: `stroke: ${lichtfarbe(l.r)}; stroke-width: 6` }));
  svg.appendChild(svgEl("path", { d: FORM[wahl("kf-d")], transform: "translate(190 146) scale(1.15)", style: `fill: ${lichtfarbe(raus.map((x) => x / 10))}; stroke: #59636e; stroke-width: 1`, "data-rolle": "ding" }));
  text(svg, 150, 240, `${o.name} in ${l.name} Licht`, "op-auf-dunkel");
  text(svg, 330, 22, "von je 10 Teilen", "op-klein", "start"); text(svg, 510, 22, "reflektiert", "op-klein dunkel", "start");
  for (let i = 0; i < 3; i++) {
    const y = 42 + i * 70;
    text(svg, 330, y + 4, `${KANAL[i]}: ${rein[i] ? `${rein[i]} kommen an` : "ist im Licht nicht enthalten"}`, "op-text", "start");
    for (let k = 0; k < 10; k++) rechteck(svg, 330 + k * 17, y + 14, 14, 22, rein[i] ? "op-gitterkasten" : "", rein[i] ? { style: k < raus[i] ? `fill: ${KANALFARBE[i]}` : "", "data-rolle": k < raus[i] ? "reflektiert" : "absorbiert", "data-wert": String(i) } : { style: "fill: none; stroke: #9aa4b1; stroke-width: 0.8; stroke-dasharray: 2 2" });
    text(svg, 512, y + 31, rein[i] ? `${raus[i]} von 10` : "—", "op-text", "start");
  }
  text(svg, 330, 240, "farbig: reflektiert, leer: absorbiert", "op-klein", "start");
  zeige("kf-mount", svg);
  const da = [0, 1, 2].filter((i) => rein[i]), farbe = erscheint(raus);
  setzeHtml("kf-bilanz", `Reflektiert: ${da.map((i) => `${KANAL[i]} ${raus[i]} von 10`).join(", ")}<br>Absorbiert: ${da.map((i) => `${KANAL[i]} 10 − ${raus[i]} = ${10 - raus[i]}`).join(", ")}<br>${o.satz} erscheint <strong>${farbe}</strong>.`);
  setzeText("kf-text", wahl("kf-d") === "papier" && wahl("kf-l") !== "weiss" ? "Weißes Papier wirft fast alles zurück, was ankommt. Deshalb nimmt es die Farbe des Lichts an." : wahl("kf-d") === "shirt" && wahl("kf-l") !== "weiss" ? "Schwarze Dinge absorbieren fast alles, ganz gleich, welches Licht ankommt." : wahl("kf-l") === "weiss" ? (wahl("kf-d") === "papier" ? "Weißes Papier wirft alle Farben fast vollständig zurück." : wahl("kf-d") === "shirt" ? "Schwarze Dinge absorbieren fast alles Licht. Deshalb werden sie in der Sonne besonders heiß." : "Im weißen Licht sieht man die gewohnte Farbe. Der Rest des Lichts bleibt im Gegenstand und erwärmt ihn.") : farbe === "fast schwarz" ? "Die Farbe, die der Gegenstand reflektieren könnte, ist im Licht nicht enthalten. Was ankommt, absorbiert er fast ganz." : "Zurückwerfen kann ein Gegenstand nur, was im Licht enthalten ist.");
}

// ================= 3. Farbfilter =================

const FILTER = { ohne: { name: "kein Filter", d: [0, 1, 2] }, gelb: { name: "Gelb", d: [0, 1] }, magenta: { name: "Magenta", d: [0, 2] }, cyan: { name: "Cyan", d: [1, 2] }, rot: { name: "Rot", d: [0] }, gruen: { name: "Grün", d: [1] }, blau: { name: "Blau", d: [2] } };
function renderFilter() {
  const a = FILTER[wahl("fi-a")], b = FILTER[wahl("fi-b")], nach1 = a.d, nach2 = nach1.filter((i) => b.d.includes(i)), svg = flaeche(640, 250, "Weißes Licht geht durch zwei Farbfilter"), X = [210, 380], schirm = 560;
  raum(svg, 640, 250);
  text(svg, 20, 28, "weißes Licht", "op-auf-dunkel", "start");
  for (let i = 0; i < 3; i++) {
    const y = 72 + i * 54, ende = !nach1.includes(i) ? X[0] : !nach2.includes(i) ? X[1] : schirm;
    licht(svg, [[20, y], [ende, y]], KANALFARBE[i], 9, { "data-rolle": "buendel", "data-wert": String(i), "stroke-linecap": "butt" });
    text(svg, 24, y - 10, KANAL[i], "op-auf-dunkel klein", "start");
  }
  [a, b].forEach((f, k) => {
    rechteck(svg, X[k], 44, 16, 164, "", { style: f.d.length === 3 ? "fill: none; stroke: #8b949e; stroke-dasharray: 4 3" : `fill: ${lichtfarbe([0, 1, 2].map((i) => (f.d.includes(i) ? 0.9 : 0)))}; fill-opacity: 0.8; stroke: #e6e8eb`, "data-rolle": "filter", "data-nr": String(k + 1) });
    text(svg, X[k] + 8, 34, f.name, "op-auf-dunkel"); text(svg, X[k] + 8, 226, `Filter ${k + 1}`, "op-auf-dunkel klein");
  });
  rechteck(svg, schirm, 44, 50, 164, "", { style: `fill: ${lichtfarbe([0, 1, 2].map((i) => (nach2.includes(i) ? 1 : 0.004)))}; stroke: #8b949e`, "data-rolle": "schirm" }); text(svg, schirm + 25, 34, "Schirm", "op-auf-dunkel"); text(svg, schirm + 25, 226, MISCHUNG[nach2.join("")], "op-auf-dunkel");
  zeige("fi-mount", svg);
  const liste = (d) => (d.length ? und(d.map((i) => KANAL[i])) : "nichts");
  setzeHtml("fi-bilanz", `Weißes Licht: Rot, Grün und Blau<br>Hinter Filter 1: <strong>${liste(nach1)}</strong><br>Hinter Filter 2: <strong>${liste(nach2)}</strong>, der Schirm ist ${MISCHUNG[nach2.join("")].toLowerCase()}.`);
  setzeText("fi-text", nach2.length === 0 ? "Zusammen absorbieren die beiden Filter alles Licht. Der Schirm bleibt dunkel." : a.d.length === 3 && b.d.length === 3 ? "Ohne Filter kommt alles an: Der Schirm ist weiß." : a.d.length === 2 && b.d.length === 2 && a !== b ? "Jeder der beiden Filter nimmt eine andere Farbe weg. Übrig bleibt nur, was beide durchlassen." : "Ein Farbfilter färbt das Licht nicht, er nimmt etwas weg. Die Reihenfolge der Filter spielt keine Rolle.");
}

// ================= 4. Licht mischen =================

// Name einer Mischung aus drei Helligkeiten in Prozent
export function mischname(p) {
  const m = Math.max(...p), k = p.map((x) => (m ? x / m : 0));
  if (!m) return "Schwarz";
  if (k.every((x) => x === 1)) return m === 100 ? "Weiß" : "Grau";
  if (k.every((x) => x === 0 || x === 1)) return (m < 100 ? "dunkles " : "") + MISCHUNG[k.map((x, i) => (x ? i : "")).join("")];
  if (k[0] === 1 && k[2] === 0) return k[1] <= 0.34 ? "Orange" : "Gelborange";
  const klein = Math.min(...k);
  if (klein > 0 && k.every((x) => x === 1 || x === klein)) return "blasses " + MISCHUNG[k.map((x, i) => (x === 1 ? i : "")).join("")];
  return "eine Zwischenfarbe";
}
function renderMischung() {
  const p = ["ad-r", "ad-g", "ad-b"].map(reglerZahl), svg = flaeche(640, 270, "Drei Scheinwerfer überlappen sich; daneben ein Bildpunkt eines Displays"), name = mischname(p);
  ["ad-r", "ad-g", "ad-b"].forEach((id, i) => setzeText(`${id}-anzeige`, `${p[i]} %`));
  raum(svg, 640, 270);
  const g = svgEl("g", { style: "isolation: isolate" }), M = [[150, 100], [112, 164], [188, 164]];
  M.forEach(([x, y], i) => g.appendChild(svgEl("circle", { cx: x, cy: y, r: 66, style: `fill: ${lichtfarbe([0, 1, 2].map((k) => (k === i ? p[i] / 100 : 0)))}; mix-blend-mode: screen`, opacity: p[i] ? 1 : 0, "data-rolle": "scheinwerfer", "data-wert": String(p[i]) })));
  svg.appendChild(g);
  text(svg, 150, 22, "drei Scheinwerfer an der Wand", "op-auf-dunkel"); text(svg, 150, 258, "in der Mitte treffen alle drei zusammen", "op-auf-dunkel klein");
  // Display: dieselben drei Helligkeiten nebeneinander, von Nahem und aus der Ferne
  text(svg, 395, 22, "Bildpunkt unter der Lupe", "op-auf-dunkel"); text(svg, 565, 22, "von Weitem", "op-auf-dunkel");
  for (let i = 0; i < 3; i++) { rechteck(svg, 332 + i * 44, 60, 38, 150, "", { rx: 6, style: `fill: ${lichtfarbe([0, 1, 2].map((k) => (k === i ? p[i] / 100 : 0)))}; stroke: #59636e`, "data-rolle": "leuchtpunkt", "data-wert": String(p[i]) }); text(svg, 351 + i * 44, 230, `${p[i]} %`, "op-auf-dunkel klein"); }
  rechteck(svg, 510, 80, 110, 110, "", { style: `fill: ${lichtfarbe(p.map((x) => x / 100))}; stroke: #59636e`, "data-rolle": "gesamt" }); text(svg, 565, 212, name, "op-auf-dunkel");
  zeige("ad-mount", svg);
  setzeHtml("ad-bilanz", `Rot <span class="wg">${p[0]} %</span>, Grün <span class="wa">${p[1]} %</span>, Blau <span class="wc">${p[2]} %</span><br>Mischung: <strong>${name}</strong>`);
  setzeText("ad-text", name === "Weiß" ? "Rotes, grünes und blaues Licht zusammen sehen weiß aus." : name === "Gelb" ? "Rotes und grünes Licht zusammen sehen gelb aus, obwohl kein gelbes Licht dabei ist." : name === "Schwarz" ? "Ohne Licht bleibt es schwarz." : name === "Grau" ? "Drei gleich starke, aber schwächere Lichter sehen grau aus." : "Jedes weitere Licht macht die Mischung heller. Stelle auch die anderen Farben ein.");
}

// ================= 5. Zapfen =================

// Signale der drei Zapfenarten in Modellwerten: Rot, Grün und Gelb reizen die ersten beiden Arten unterschiedlich stark.
const REIZ = {
  rot: { name: "rotes Licht", s: [5, 1, 0], f: [1, 0, 0], str: ["#ff4d42"] }, gruen: { name: "grünes Licht", s: [5, 7, 0], f: [0, 1, 0], str: ["#2fd35a"] },
  gelb: { name: "reines gelbes Licht", s: [10, 8, 0], f: [1, 0.85, 0], str: ["#ffe600"] }, misch: { name: "rotes und grünes Licht gemischt", s: [10, 8, 0], f: [1, 0.85, 0], str: ["#ff4d42", "#2fd35a"] },
  blau: { name: "blaues Licht", s: [1, 1, 9], f: [0, 0, 1], str: ["#5b9bff"] }, weiss: { name: "weißes Licht", s: [11, 9, 9], f: [1, 1, 1], str: ["#ffffff"] },
};
const ZAPFEN = ["Rotzapfen", "Grünzapfen", "Blauzapfen"];
function renderZapfen() {
  const A = REIZ[wahl("za-l")], B = REIZ[wahl("za-r")], fehlt = wahl("za-a") === "alle" ? -1 : 1, svg = flaeche(640, 270, "Zwei Lichter und die Signale der drei Zapfenarten"), sieht = (x) => x.s.map((v, i) => (i === fehlt ? 0 : v));
  [[A, 0, "links"], [B, 320, "rechts"]].forEach(([x, dx, seite]) => {
    rechteck(svg, dx + 8, 8, 304, 74, "op-dunkelraum");
    x.str.forEach((f, k) => licht(svg, [[dx + 22, 34 + (x.str.length > 1 ? (k ? 20 : 0) : 10)], [dx + 190, 44]], f, 5, { "data-rolle": "licht", "data-seite": seite }));
    svg.appendChild(svgEl("circle", { cx: dx + 226, cy: 44, r: 28, style: `fill: ${lichtfarbe(x.f)}`, "data-rolle": "fleck", "data-seite": seite }));
    text(svg, dx + 160, 100, x.name, "op-text");
    for (let i = 0; i < 3; i++) {
      const y = 118 + i * 40, w = sieht(x)[i];
      text(svg, dx + 84, y + 15, ZAPFEN[i], i === fehlt ? "op-klein" : "op-klein dunkel", "end"); rechteck(svg, dx + 92, y, 176, 20, "op-gitterkasten", i === fehlt ? { "stroke-dasharray": "4 3" } : {});
      if (i !== fehlt) rechteck(svg, dx + 92, y, w * 16, 20, `op-balken ${["rot", "gruen", "blau"][i]}`, { "data-rolle": "signal", "data-seite": seite, "data-wert": String(w) });
      text(svg, dx + 276, y + 15, i === fehlt ? "fehlt" : String(w), "op-klein dunkel", "start");
    }
  });
  text(svg, 320, 258, "Signalstärken sind Modellwerte ohne Einheit", "op-klein");
  zeige("za-mount", svg);
  const gleich = sieht(A).every((v, i) => v === sieht(B)[i]), folge = (x) => sieht(x).filter((_, i) => i !== fehlt).join(" | "), welche = ZAPFEN.filter((_, i) => i !== fehlt).join(" | ");
  setzeHtml("za-bilanz", `${welche}<br>links: <strong>${folge(A)}</strong>, rechts: <strong>${folge(B)}</strong><br>${gleich ? '<span class="wa">Gleiche Signale: Für dieses Auge sehen beide Lichter gleich aus.</span>' : '<span class="wr">Verschiedene Signale: Dieses Auge kann die Lichter unterscheiden.</span>'}`);
  setzeText("za-text", A === B ? "Links und rechts leuchtet dasselbe Licht. Wähle zwei verschiedene." : gleich && fehlt < 0 ? "Reines Gelb und die Mischung aus Rot und Grün sind verschiedenes Licht. Das Auge bekommt aber dieselben Signale und merkt keinen Unterschied. Davon lebt jeder Bildschirm." : gleich ? "Ohne Grünzapfen lösen diese beiden Lichter dasselbe Signal aus. Rot und Grün lassen sich so schlecht auseinanderhalten: eine Rot-Grün-Schwäche." : "Das Gehirn vergleicht die drei Signale und macht daraus eine Farbe.");
}

// ================= 6. Himmelsblau und Abendrot (optional) =================

// Höhe der Sonne in Grad, dazu: wie viel mehr Luft als bei einer Sonne genau über uns. Durch eine solche Luftschicht kommen von 100 Teilen
// Rot 95,2, Grün 91 und Blau 80 geradeaus hindurch (saubere, trockene Luft).
const LUFT = [[90, 1], [30, 2], [14, 4], [5, 10], [2, 20], [0, 38]], REST = [0.952, 0.91, 0.8];
function renderHimmel() {
  const [h, m] = LUFT[reglerZahl("hi-h")], an = REST.map((r) => 100 * r ** m), svg = flaeche(640, 280, "Sonnenlicht auf dem Weg durch die Lufthülle"), R = 620, H = 70, bx = 210, by = 232, cy = by + R;
  setzeText("hi-h-anzeige", h === 90 ? "genau über dir" : h === 0 ? "am Horizont" : `${h}° über dem Horizont`);
  const kreis = (r) => `M ${F2(bx - 400)} ${F2(cy - Math.sqrt(r * r - 160000))} A ${r} ${r} 0 0 1 ${F2(bx + 190)} ${F2(cy - Math.sqrt(r * r - 36100))}`, w = (h * Math.PI) / 180, d = [Math.cos(w), -Math.sin(w)];
  const rahmen = svgEl("clipPath", { id: "hi-rahmen" }); rahmen.appendChild(svgEl("rect", { x: 0, y: 0, width: 400, height: 280 })); svg.appendChild(rahmen);
  const g = svgEl("g", { "clip-path": "url(#hi-rahmen)" }); svg.appendChild(g);
  rechteck(g, 0, 0, 400, 280, "op-dunkelraum");
  g.appendChild(svgEl("path", { d: `${kreis(R + H)} L ${bx + 190} 300 L ${bx - 400} 300 Z`, style: "fill: #2b5fa8" })); g.appendChild(svgEl("path", { d: `${kreis(R)} L ${bx + 190} 300 L ${bx - 400} 300 Z`, style: "fill: #4a3b2a" }));
  // Strecke bis zum Rand der Lufthülle: Schnitt der Geraden mit dem äußeren Kreis
  const s = Math.sin(w) * R, t = -s + Math.sqrt(s * s + (R + H) ** 2 - R * R), E = [bx + t * d[0], by + t * d[1]], far = [bx + 420 * d[0], by + 420 * d[1]], sonne = lichtfarbe(an.map((x) => x / an[0]));
  licht(g, [far, E], "#ffffff", 4); licht(g, [E, [bx, by]], sonne, 5, { "data-rolle": "weg", "data-wert": String(m) });
  g.appendChild(svgEl("circle", { cx: bx, cy: by, r: 6, class: "op-punkt" })); text(g, bx, by + 26, "du", "op-auf-dunkel"); text(g, 12, 18, "Erde und Lufthülle sind nicht maßstäblich", "op-auf-dunkel klein", "start");
  text(svg, 430, 24, "So sieht die Sonne aus", "op-text", "start"); rechteck(svg, 430, 36, 70, 56, "op-dunkelraum"); svg.appendChild(svgEl("circle", { cx: 465, cy: 64, r: 20, style: `fill: ${sonne}`, "data-rolle": "sonne" }));
  text(svg, 430, 122, "geradeaus angekommen", "op-text", "start"); text(svg, 430, 136, "von je 100 Teilen", "op-klein", "start");
  for (let i = 0; i < 3; i++) { const y = 148 + i * 38; text(svg, 430, y + 15, KANAL[i], "op-klein dunkel", "start"); rechteck(svg, 464, y, 120, 20, "op-gitterkasten"); rechteck(svg, 464, y, an[i] * 1.2, 20, `op-balken ${["rot", "gruen", "blau"][i]}`, { "data-rolle": "rest", "data-wert": String(runde(an[i], 2)) }); text(svg, 590, y + 15, num(an[i], an[i] < 1 ? 2 : 0), "op-klein dunkel", "start"); }
  zeige("hi-mount", svg);
  const a = (i) => num(an[i], an[i] < 1 ? 2 : 0);
  setzeHtml("hi-bilanz", `Das Licht durchquert ${m === 1 ? "die Lufthülle auf dem kürzesten Weg" : `${m}-mal so viel Luft wie bei einer Sonne genau über dir`}.<br>Geradeaus kommen von je 100 Teilen an: <span class="wg">Rot ${a(0)}</span>, <span class="wa">Grün ${a(1)}</span>, <span class="wc">Blau ${a(2)}</span>. Der Rest ist unterwegs in alle Richtungen gestreut worden.`);
  setzeText("hi-text", m <= 2 ? "Blau wird am stärksten gestreut. Es kommt aus allen Richtungen zu dir: Der Himmel ist blau, die Sonne selbst fast weiß." : m <= 10 ? "Je tiefer die Sonne steht, desto mehr Blau fehlt ihrem Licht. Sie sieht gelb bis orange aus." : "Auf dem langen Weg geht fast alles Blau und viel Grün verloren. Übrig bleibt Rot: das Abendrot.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-spektrum": {
    q: "Ein Prisma steht im weißen Licht, und dahinter erscheint ein Spektrum. Woher kommen die Farben?",
    options: ["Das Glas färbt das Licht.", "Sie entstehen erst auf dem Schirm.", "Das Licht verliert im Glas Energie.", "Sie waren schon im weißen Licht enthalten."],
    correct: 3,
    explain: "Das Prisma bricht jede Farbe etwas anders und sortiert sie so. Der Beweis ist die Sammellinse: Sie macht aus allen Farben wieder Weiß.",
  },
  "quiz-koerper": {
    q: "Eine reife Banane liegt in einem dunklen Raum. Du leuchtest sie mit rein blauem Licht an. Wie sieht sie aus?",
    options: ["gelb", "fast schwarz", "grün", "blau"],
    correct: 1,
    explain: "Die Banane reflektiert Rot und Grün, Blau absorbiert sie fast ganz. Rot und Grün sind in diesem Licht nicht enthalten, also kommt fast nichts zurück.",
  },
  "quiz-filter": {
    q: "Ein Gelbfilter und ein Cyanfilter liegen übereinander vor einer weißen Lampe. Welches Licht kommt durch?",
    options: ["grünes", "gelbes und blaugrünes gemischt", "weißes", "gar keines"],
    correct: 0,
    explain: "Gelb lässt Rot und Grün durch, Cyan lässt Grün und Blau durch. Nur Grün darf durch beide. So mischen auch Drucker und Malkasten ihr Grün.",
  },
  "quiz-mischung": {
    q: "Auf dem Handy siehst du eine gelbe Fläche. Was leuchtet dort wirklich?",
    options: ["gelbe Leuchtpunkte", "rote, grüne und blaue Leuchtpunkte, alle gleich hell", "rote und grüne Leuchtpunkte", "weiße Leuchtpunkte hinter einer gelben Folie"],
    correct: 2,
    explain: "Jeder Bildpunkt hat nur rote, grüne und blaue Leuchtpunkte. Für Gelb leuchten Rot und Grün, Blau bleibt dunkel. Unter einer starken Lupe kann man das sehen.",
  },
  "quiz-zapfen": {
    q: "Warum genügen einem Bildschirm drei Farben, um fast alle Farben zu zeigen?",
    options: ["weil das Auge Farben mit drei Arten von Zapfen unterscheidet", "weil es nur drei Farben gibt", "weil sich rotes und grünes Licht in gelbes Licht verwandeln", "weil der Bildschirm ein Prisma enthält"],
    correct: 0,
    explain: "Das Licht selbst ist nicht dasselbe. Aber wenn die drei Zapfenarten dieselben Signale melden, sieht das Auge dieselbe Farbe.",
  },
  "quiz-himmel": {
    q: "Warum ist die Sonne beim Untergang rot?",
    options: ["Sie kühlt abends ab.", "Das Meer spiegelt sich in ihr.", "Die Luft färbt alles Licht rot.", "Auf dem langen Weg durch die Luft wurde das blaue Licht zur Seite gestreut."],
    correct: 3,
    explain: "Am Horizont durchquert das Licht fast 40-mal so viel Luft wie bei einer Sonne genau über dir. Blau wird dabei fast ganz weggestreut, Rot kommt noch durch.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["pr-a"], renderSpektrum);
an(["kf-d", "kf-l"], renderKoerper);
an(["fi-a", "fi-b"], renderFilter);
an(["ad-r", "ad-g", "ad-b"], renderMischung);
an(["za-l", "za-r", "za-a"], renderZapfen);
an(["hi-h"], renderHimmel);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
