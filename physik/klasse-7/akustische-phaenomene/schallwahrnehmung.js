// Physik, Klasse 7, Akustische Phänomene, Thema 3: Wie wird Schall empfangen?
//
// Vom Ohr (1) über das, was Menschen und Tiere hören (2), zum Schallpegel (3), zur verträglichen Hördauer (4) und zum Lärmschutz an drei
// Stellen (5). Das Richtungshören (6) ist optional.
//
// Zwei Abschnitte gehen den Weg über eine Vermutung (assets/vermutung.js): der Schallpegel (3) und der Lärmschutz (5). Beim Messen zeigt der
// Schallpegelmesser nur seinen Wert; die Rechnung mit 6 dB und 3 dB kommt dazu, wenn das Ergebnis offen ist.
//
// Kein Vorgriff: Dezibel ohne Logarithmus, als Skala mit drei Regeln (±3 dB, ±6 dB, 10 dB). Die Leiter der Frequenzen heißt nirgends
// logarithmisch. Der Umweg beim Richtungshören ist gemessen (keine Winkelfunktionen).

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { diagramm, punkt, pfeil, spiele } from "./gemeinsam.js?v=1";
import { mountVermutung, liste } from "../../../assets/vermutung.js?v=1";
import { AUFGABEN } from "./schallwahrnehmung-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;
const text = (svg, x, y, t, klasse, anker = "middle", mehr = {}) => svg.appendChild(svgText(x, y, t, { class: klasse, "text-anchor": anker, ...mehr }));
const mal = (n) => (n === 1 ? "einmal" : `${n}-mal`);
const hertz = (f) => `${num(f)} Hz${f >= 1000 ? ` = ${num(f / 1000)} kHz` : ""}`;

// ================= 1. Das Ohr =================

const STATION = [
  ["Ohrmuschel", "Die Ohrmuschel fängt den Schall auf wie ein Trichter und leitet ihn in den Gehörgang."],
  ["Gehörgang", "Im Gehörgang schwingt die Luft und trägt den Schall etwa 3 cm weit nach innen."],
  ["Trommelfell", "Das Trommelfell ist eine dünne Haut. Die Luft stößt es an, und es schwingt im gleichen Takt mit."],
  ["Gehörknöchelchen", "Hammer, Amboss und Steigbügel geben die Schwingung weiter und verstärken sie. Es sind die kleinsten Knochen des Körpers."],
  ["Hörschnecke", "In der Hörschnecke schwingt eine Flüssigkeit. Haarzellen biegen sich mit und erzeugen elektrische Signale, jede bei ihrer Frequenz."],
  ["Hörnerv", "Der Hörnerv leitet die Signale zum Gehirn. Erst dort wird daraus ein Ton, ein Wort oder Musik."],
];
const TON = [100, 200, 500, 1000, 2000, 4000, 6000, 8000, 12000, 16000];
// Abstand vom Eingang der Hörschnecke in mm (35 mm lang), nach der Formel von Greenwood (1990): f = 165,4 · (10^(2,1·x) − 0,88)
const ort = (f) => 35 * (1 - Math.log10(f / 165.4 + 0.88) / 2.1);
function renderOhr() {
  const s = reglerZahl("oh-s"), f = TON[reglerZahl("oh-f")], mm = ort(f), svg = flaeche(640, 380, `Schnitt durch das Ohr, hervorgehoben: ${STATION[s - 1][0]}`);
  setzeText("oh-s-anzeige", `${s}. ${STATION[s - 1][0]}`); setzeText("oh-f-anzeige", hertz(f));
  const k = (i, grund) => `${grund}${i === s ? " an" : " blass"}`, teil = (i, el, attr) => svg.appendChild(svgEl(el, { ...attr, "data-rolle": "station", "data-nr": String(i), "data-an": i === s ? "1" : "0" }));
  teil(1, "path", { d: "M 118 120 C 70 100 62 30 108 26 C 150 24 152 70 132 92 C 124 104 126 112 134 118 L 134 150 C 120 176 84 168 92 140 C 96 128 108 126 118 120 Z", class: k(1, "ak-haut") });
  teil(2, "rect", { x: 134, y: 112, width: 150, height: 34, class: k(2, "ak-haut") });
  teil(3, "path", { d: "M 284 104 Q 294 130 288 154", class: k(3, "ak-schwinger") });
  teil(4, "path", { d: "M 290 128 L 312 104 L 330 116 L 322 126 M 330 116 L 356 128 M 356 118 L 356 138", class: k(4, "ak-knochen") });
  teil(5, "path", { d: "M 362 128 C 380 84 452 78 458 128 C 462 172 396 176 396 134 C 396 106 436 106 436 132 C 436 150 414 150 414 134", class: k(5, "ak-schnecke") });
  teil(6, "path", { d: "M 452 104 C 486 78 520 86 560 62 M 456 112 C 490 90 524 98 564 76", class: k(6, "ak-nerv") });
  text(svg, 584, 64, "zum", "ak-klein", "start"); text(svg, 584, 78, "Gehirn", "ak-klein", "start");
  const ORTE = [[104, 196], [208, 102], [284, 178], [330, 92], [420, 196], [520, 116]];
  ORTE.forEach(([x, y], i) => text(svg, x, y, String(i + 1), i + 1 === s ? "ak-orange-text" : "ak-klein dunkel", "middle", { style: "font-size:14px" }));
  for (const x of [20, 34, 48]) svg.appendChild(svgEl("path", { d: `M ${x} 84 Q ${x + 10} 106 ${x} 128`, class: "ak-front", fill: "none" }));
  // ausgerollte Hörschnecke, 35 mm: 15 Bildpunkte je mm
  const x0 = 60, px = 15, y0 = 276, X = (m) => x0 + m * px;
  text(svg, x0, 244, "Hörschnecke, ausgerollt", "ak-text", "start");
  svg.appendChild(svgEl("path", { d: `M ${x0} ${y0 - 18} L ${X(35)} ${y0 - 8} L ${X(35)} ${y0 + 8} L ${x0} ${y0 + 18} Z`, class: "ak-haut" }));
  svg.appendChild(svgEl("path", { d: Array.from({ length: 71 }, (_, i) => { const m = i / 2; return `${i ? "L" : "M"} ${F2(X(m))} ${F2(y0 - 14 * Math.exp(-(((m - mm) / 2.2) ** 2)) * Math.cos((m - mm) * 1.6))}`; }).join(" "), class: "ak-kurve" }));
  svg.appendChild(svgEl("line", { x1: F2(X(mm)), x2: F2(X(mm)), y1: y0 - 26, y2: y0 + 24, class: "ak-schwelle", "data-rolle": "ort", "data-wert": F2(mm) }));
  for (let m = 0; m <= 35; m += 5) { svg.appendChild(svgEl("line", { x1: X(m), x2: X(m), y1: y0 + 26, y2: y0 + 32, class: "ak-achse", "data-wert-x": String(m) })); text(svg, X(m), y0 + 46, String(m), "ak-achsentext"); }
  text(svg, X(35), y0 + 64, "Abstand vom Eingang in mm", "ak-achsentext", "end");
  text(svg, x0, y0 + 64, "← hohe Töne", "ak-klein dunkel", "start"); text(svg, X(20), y0 + 64, "tiefe Töne →", "ak-klein dunkel", "middle");
  zeige("oh-mount", svg);
  setzeHtml("oh-bilanz", `Station ${s} von 6: <span class="wb">${STATION[s - 1][0]}</span><br>Ein Ton mit <span class="wc">${hertz(f)}</span> bringt die Hörschnecke etwa <span class="wg">${num(mm, 0)} mm</span> hinter dem Eingang am stärksten zum Schwingen.`);
  setzeText("oh-text", STATION[s - 1][1]);
}

// ================= 2. Hörbereiche =================

// Gerundet. Hörbereiche bei mäßiger Lautstärke nach Heffner und Heffner (wie in „Sensoren im Alltag“, Klasse 10), Stimmbereiche typische
// Werte; mit 65 Jahren im Mittel, einzelne Menschen hören besser oder schlechter.
const HOERER = [
  { id: "jung", name: "Mensch, 12 Jahre", hoeren: [20, 20000], stimme: [80, 1100] },
  { id: "alt", name: "Mensch, 65 Jahre", hoeren: [20, 12000], stimme: [80, 1100] },
  { id: "hund", name: "Hund", hoeren: [67, 45000], stimme: [450, 1100] },
  { id: "katze", name: "Katze", hoeren: [45, 65000], stimme: [750, 1500] },
  { id: "fledermaus", name: "Fledermaus", hoeren: [2000, 110000], stimme: [10000, 110000] },
  { id: "delfin", name: "Delfin", hoeren: [150, 150000], stimme: [7000, 120000] },
];
const LEITER = [10, 15, 30, 50, 100, 200, 440, 1000, 2000, 5000, 10000, 15000, 18000, 25000, 40000, 60000, 100000, 140000];
function renderBereiche() {
  const f = LEITER[reglerZahl("be-f")], svg = flaeche(640, 340, "Leiter der Hörbereiche und Stimmbereiche"), x0 = 150, px = 89, X = (v) => x0 + (Math.log10(v) - 1) * px, unten = 284;
  setzeText("be-f-anzeige", hertz(f));
  for (const [t, a, b] of [["Infraschall", 10, 20], ["hörbar für uns", 20, 20000], ["Ultraschall", 20000, 200000]]) text(svg, t === "Infraschall" ? X(20) - 4 : (X(a) + X(b)) / 2, 20, t, "ak-text", t === "Infraschall" ? "end" : "middle");
  for (const g of [20, 20000]) svg.appendChild(svgEl("line", { x1: F2(X(g)), x2: F2(X(g)), y1: 28, y2: unten, class: "ak-hilfe", "data-grenze": String(g) }));
  const hoert = [];
  HOERER.forEach((h, i) => {
    const y = 36 + i * 41, ja = f >= h.hoeren[0] && f <= h.hoeren[1];
    if (ja) hoert.push(h.name);
    text(svg, x0 - 10, y + 18, h.name, ja ? "ak-text" : "ak-klein", "end");
    const balken = ([a, b], dy, hoehe, farbe, rolle) => svg.appendChild(svgEl("rect", { x: F2(X(a)), y: y + dy, width: F2(X(b) - X(a)), height: hoehe, rx: 3, class: `ak-balken ${farbe}${ja || rolle === "stimme" ? "" : " blass"}`, "data-rolle": rolle, "data-id": h.id, "data-von": String(a), "data-bis": String(b) }));
    balken(h.hoeren, 0, 16, "blau", "hoeren"); balken(h.stimme, 20, 8, "orange", "stimme");
  });
  svg.appendChild(svgEl("line", { x1: x0, x2: F2(X(200000)), y1: unten, y2: unten, class: "ak-achse" }));
  for (let k = 1; k <= 5; k++) { svg.appendChild(svgEl("line", { x1: F2(X(10 ** k)), x2: F2(X(10 ** k)), y1: unten, y2: unten + 6, class: "ak-achse", "data-dekade": String(10 ** k) })); text(svg, X(10 ** k), unten + 20, k < 3 ? `${10 ** k} Hz` : `${10 ** (k - 3)} kHz`, "ak-achsentext"); }
  text(svg, X(200000), unten + 38, "jeder große Strich: zehnmal so viel", "ak-achsentext", "end");
  text(svg, 20, unten + 38, "■ Hörbereich", "ak-blau-text", "start"); text(svg, 118, unten + 38, "■ Stimmbereich", "ak-orange-text", "start");
  svg.appendChild(svgEl("line", { x1: F2(X(f)), x2: F2(X(f)), y1: 28, y2: unten + 6, class: "ak-schwelle", "data-rolle": "frequenz", "data-wert": String(f) }));
  zeige("be-mount", svg);
  const du = f >= 20 && f <= 20000;
  setzeHtml("be-bilanz", `Frequenz: <span class="wg">${hertz(f)}</span>, für Menschen ${f < 20 ? "Infraschall" : du ? "hörbar" : "Ultraschall"}<br>Hören können das: <span class="wc">${hoert.length ? hoert.join(" · ") : "keiner von ihnen"}</span>`);
  setzeText("be-text", f < 20 ? "Infraschall: So langsam schwingt zum Beispiel ein Hochhaus im Sturm. Wir spüren das höchstens als Zittern." : f <= 1100 ? "In diesem Bereich liegen auch unsere Stimmen." : f <= 12000 ? "Das hören Jung und Alt. So hoch singt niemand, aber Vögel und Grillen schaffen es." : f <= 20000 ? "Das hörst du wahrscheinlich noch, deine Großeltern wahrscheinlich nicht mehr." : `Ultraschall: Für dich ist es völlig still, ${hoert.length > 1 ? "für diese Tiere nicht" : "nur Delfine hören es noch"}.`);
}

// ================= 3. Schallpegel =================

const PEGEL = { fluestern: [30, "Flüstern"], gespraech: [60, "Gespräch"], sauger: [70, "Staubsauger"], saege: [110, "Motorsäge"] };       // dB in 1 m Abstand, gerundet
const MARKEN = [[0, "Hörschwelle"], [15, "raschelnde Blätter"], [40, "ruhige Bibliothek"], [85, "ab hier Gehörschutz am Arbeitsplatz"], [130, "Schmerzgrenze"]];
let vmPegel = null;
function renderPegel() {
  const q = wahl("pe-q"), [L1, name] = PEGEL[q], a = reglerZahl("pe-a"), n = reglerZahl("pe-n"), d = 2 ** a, z = 2 ** n, L = L1 - 6 * a + 3 * n;
  setzeText("pe-a-anzeige", `${d} m`); setzeText("pe-n-anzeige", String(z));
  const svg = flaeche(640, 290, "Schallpegelmesser vor einer Schallquelle"), X = (m) => 60 + m * 8.7;
  // links: Quelle(n) und Messgerät, maßstäblich; rechts: Skala
  svg.appendChild(svgEl("line", { x1: 20, x2: 400, y1: 180, y2: 180, class: "ak-boden" }));
  for (let i = 0; i < z; i++) svg.appendChild(svgEl("circle", { cx: 60 - 12 * (i % 4), cy: 166 - 16 * Math.floor(i / 4), r: 6.5, class: "ak-kasten orange", "data-rolle": "quelle" }));
  svg.appendChild(svgEl("rect", { x: F2(X(d) + 7), y: 138, width: 34, height: 42, rx: 5, class: "ak-geraet" }));
  svg.appendChild(svgEl("circle", { cx: F2(X(d) + 7), cy: 148, r: 5, class: "ak-punkt grau", "data-rolle": "mikrofon" }));
  text(svg, X(d) + 24, 164, String(L), "ak-gruen-text", "middle", { "data-rolle": "anzeige" }); text(svg, X(d) + 24, 130, "dB", "ak-klein dunkel");
  svg.appendChild(svgEl("line", { x1: 60, x2: F2(X(d)), y1: 200, y2: 200, class: "ak-achse", "data-rolle": "abstand", "data-wert": String(d) }));
  for (const x of [60, X(d)]) svg.appendChild(svgEl("line", { x1: F2(x), x2: F2(x), y1: 194, y2: 206, class: "ak-achse" }));
  text(svg, (60 + X(d)) / 2, 222, `${d} m`, "ak-violett-text"); text(svg, 20, 30, z === 1 ? name : `${z}-mal ${name}`, "ak-orange-text", "start");
  const Y = (w) => 262 - w * 1.8;
  svg.appendChild(svgEl("rect", { x: 432, y: F2(Y(130)), width: 22, height: F2(130 * 1.8), class: "ak-gitterkasten" }));
  svg.appendChild(svgEl("rect", { x: 432, y: F2(Y(L)), width: 22, height: F2(L * 1.8), class: `ak-balken ${L >= 85 ? "rot" : "gruen"}`, "data-rolle": "pegel", "data-wert": String(L) }));
  for (let w = 0; w <= 130; w += 10) { svg.appendChild(svgEl("line", { x1: 426, x2: 432, y1: F2(Y(w)), y2: F2(Y(w)), class: "ak-achse", "data-wert": String(w) })); if (w % 20 === 0 || w === 130) text(svg, 421, Y(w) + 4, String(w), "ak-achsentext", "end"); }
  for (const [w, t] of MARKEN) { const [zeile1, zeile2] = t.length > 24 ? ["ab hier Gehörschutz", "am Arbeitsplatz"] : [t]; text(svg, 462, Y(w) + 4, zeile1, "ak-klein dunkel", "start"); if (zeile2) text(svg, 462, Y(w) + 17, zeile2, "ak-klein dunkel", "start"); }
  text(svg, 443, 16, "Schallpegel in dB", "ak-achsentext");
  zeige("pe-mount", svg);
  if (vmPegel === null || !vmPegel.frei()) setzeHtml("pe-bilanz", `${name}, ${z} ${z === 1 ? "Quelle" : "Quellen"}, ${d} m Abstand: <span class="wa">${L} dB</span>`);
  else setzeHtml("pe-bilanz", `In 1 m Abstand, eine Quelle: ${L1} dB<br>Abstand ${a ? `${mal(a)} verdoppelt: −${6 * a} dB` : "nicht verändert"}, Anzahl ${n ? `${mal(n)} verdoppelt: +${3 * n} dB` : "nicht verändert"}<br>${L1} dB${a ? ` − ${a} · 6 dB` : ""}${n ? ` + ${n} · 3 dB` : ""} = <span class="wa">${L} dB</span>`);
  setzeText("pe-text", L === 0 ? "0 dB: gerade noch zu hören, und nur, wenn alles andere still ist." : L < 40 ? "Sehr leise. In einem Klassenzimmer ginge das unter." : L < 65 ? "So laut wie ein normales Gespräch oder etwas leiser." : L < 85 ? "Laut: Zum Unterhalten muss man die Stimme heben." : "Sehr laut: Auf Dauer nimmt das Gehör Schaden. Im Beruf ist hier Gehörschutz Pflicht.");
}
// „Jedes Mal gleich viel“: von Verdopplung zu Verdopplung derselbe Unterschied, auch wenn eine Stufe übersprungen ist.
const gleicheStufen = (g) => (r) => { const je = (a, b) => (b.L - a.L) / (b[g] - a[g]); return r.slice(1).every((m, i) => je(r[i], m) === je(r[0], r[1])); };
vmPegel = mountVermutung("vm-pegel", {
  frage: "Du verdoppelst den Abstand oder die Zahl der Quellen. Was macht der Schallpegel?",
  auftrag: "Stelle den Schallpegelmesser auf und schreibe jede Messung ins Protokoll.",
  groessen: { q: { name: "die Art der Quelle", spalte: "Quelle", zeige: (m) => PEGEL[m.q][1] }, a: { name: "der Abstand", spalte: "Abstand", zeige: (m) => `${2 ** m.a} m` }, n: { name: "die Zahl der Quellen", spalte: "Anzahl", zeige: (m) => String(2 ** m.n) } },
  werte: { L: { name: "Schallpegel", spalte: "Schallpegel", zeige: (m) => `${m.L} dB` } },
  messen: () => { const q = wahl("pe-q"), a = reglerZahl("pe-a"), n = reglerZahl("pe-n"); return { q, a, n, L: PEGEL[q][0] - 6 * a + 3 * n }; },
  // Drei Messungen: Bei sehr kleinen Werten verdoppelt oder halbiert sich die Anzeige einmal zufällig (Flüstern, 8 m und 16 m: 12 dB und 6 dB).
  vermutungen: [
    { text: "Doppelt so viele Quellen: doppelt so viele Dezibel.", vorhersage: "wird aus 60 dB bei doppelt so vielen Quellen 120 dB.", groesse: "n", misst: "L", noetig: 3, stimmt: (a, b) => b.L === a.L * 2 ** (b.n - a.n) },
    { text: "Doppelt so viele Quellen: jedes Mal gleich viele Dezibel mehr.", vorhersage: "steigt die Anzeige bei jeder Verdopplung um denselben Betrag.", groesse: "n", misst: "L", noetig: 3, reihe: (r) => r[1].L > r[0].L && gleicheStufen("n")(r) },
    { text: "Doppelter Abstand: halb so viele Dezibel.", vorhersage: "werden aus 60 dB beim doppelten Abstand 30 dB.", groesse: "a", misst: "L", noetig: 3, stimmt: (a, b) => a.L === b.L * 2 ** (b.a - a.a) },
    { text: "Doppelter Abstand: jedes Mal gleich viele Dezibel weniger.", vorhersage: "sinkt die Anzeige bei jeder Verdopplung um denselben Betrag.", groesse: "a", misst: "L", noetig: 3, reihe: (r) => r[1].L < r[0].L && gleicheStufen("a")(r) },
  ],
  beiAenderung: () => renderPegel(),
});

// ================= 4. Verträgliche Hördauer =================

const erlaubt = (k) => 40 / 2 ** k;                            // Stunden je Woche, k Schritte zu 3 dB über der Grenze (WHO/ITU 2019)
function renderSchaeden() {
  const basis = Number(wahl("sc-w")), k = reglerZahl("sc-k"), h = reglerZahl("sc-h"), L = basis + 3 * k, E = erlaubt(k), W = 7 * h, p = (100 * W) / E;
  setzeText("sc-k-anzeige", `${L} dB`); setzeText("sc-h-anzeige", `${num(h, 1)} h`);
  const svg = flaeche(640, 300, "Erlaubte Stunden je Woche und der Schallpegel");
  const d = diagramm(svg, { name: "dauer", x0: 56, y0: 40, b: 540, h: 200, xmin: basis - 2, xmax: basis + 29, ymin: 0, ymax: 45, xSchritt: 0, ySchritt: 5, xName: "Schallpegel in dB", yName: "Stunden in der Woche" });
  for (let i = 0; i <= 9; i++) {
    const x = basis + 3 * i;
    d.g.appendChild(svgEl("line", { x1: F2(d.X(x)), x2: F2(d.X(x)), y1: 240, y2: 245, class: "ak-achse", "data-wert-x": String(x) })); text(d.g, d.X(x), 258, String(x), "ak-achsentext");
    d.g.appendChild(svgEl("rect", { x: F2(d.X(x - 0.9)), y: F2(d.Y(erlaubt(i))), width: F2(d.X(1.8) - d.X(0)), height: F2(d.Y(0) - d.Y(erlaubt(i))), class: `ak-balken gruen${i === k ? "" : " blass"}`, "data-rolle": "erlaubt", "data-pegel": String(x), "data-wert": String(erlaubt(i)) }));
  }
  punkt(d, L, W, `ak-punkt ${p > 100 ? "rot" : "blau"}`, { r: 8, "data-rolle": "du" });
  text(d.g, d.X(L), d.Y(W) - 13, "du", p > 100 ? "ak-rot-text ak-frei" : "ak-blau-text ak-frei");
  text(svg, 596, 24, "grüne Balken: erlaubt", "ak-gruen-text", "end");
  zeige("sc-mount", svg);
  setzeHtml("sc-bilanz", `Erlaubt bei ${L} dB: 40 h${k ? `, ${mal(k)} halbiert ${gl(E, 2)} h` : ""} in der Woche${E < 1 ? ` (etwa ${num(60 * E, 0)} min)` : ""}<br>Du hörst 7 · ${num(h, 1)} h = <span class="wc">${num(W, 1)} h</span> in der Woche.<br>Das sind <span class="${p > 100 ? "wg" : "wa"}">${p > 1000 ? `${num(Math.round(p / 100), 0)}-mal so viel wie erlaubt` : `${num(p, 0)} % der erlaubten Zeit`}</span>.`);
  setzeText("sc-text", p > 100 ? `Das ist zu viel. Leiser stellen hilft mehr als kürzer hören: 3 dB weniger verdoppeln die erlaubte Zeit.` : p > 70 ? "Gerade noch in Ordnung. Kommt ein Konzert dazu, ist der Vorrat für die Woche aufgebraucht." : "Das verträgt dein Gehör gut.");
}

// ================= 5. Lärmschutz =================

const LAERM = { q: { 0: 0, t: 3, b: 3, tb: 6 }, w: { 0: 0, w: 10 }, f: { k: 15, z: 30 }, e: { 0: 0, o: 20 } };
function renderLaerm() {
  const q = wahl("la-q"), w = wahl("la-w"), f = wahl("la-f"), e = wahl("la-e"), ab = [LAERM.q[q], LAERM.w[w], LAERM.f[f], LAERM.e[e]];
  const P = [70]; for (const a of ab) P.push(P[P.length - 1] - a);         // ohne Schutz, nach Quelle, nach Wand, im Zimmer, im Ohr
  const svg = flaeche(640, 380, "Straße, Haus und Schallpegel an vier Stellen"), y = 150;
  svg.appendChild(svgEl("line", { x1: 20, x2: 620, y1: y, y2: y, class: "ak-boden" }));
  svg.appendChild(svgEl("path", { d: `M 50 ${y - 8} L 50 ${y - 24} L 68 ${y - 26} L 80 ${y - 42} L 118 ${y - 42} L 132 ${y - 26} L 148 ${y - 22} L 148 ${y - 8} Z`, class: "ak-kasten orange" }));
  for (const x of [74, 126]) svg.appendChild(svgEl("circle", { cx: x, cy: y - 8, r: 8, class: "ak-geraet" }));
  if (q === "t" || q === "tb") { svg.appendChild(svgEl("circle", { cx: 228, cy: y - 62, r: 15, class: "ak-schild" })); text(svg, 228, y - 57, "30", "ak-text"); svg.appendChild(svgEl("line", { x1: 228, x2: 228, y1: y - 47, y2: y, class: "ak-achse" })); }
  if (q === "b" || q === "tb") svg.appendChild(svgEl("rect", { x: 30, y, width: 170, height: 8, class: "ak-stoff eisen" }));
  if (w === "w") { svg.appendChild(svgEl("rect", { x: 280, y: y - 78, width: 12, height: 78, class: "ak-stoff stein", "data-rolle": "wand" })); text(svg, 286, y - 86, "Wand", "ak-klein dunkel"); }
  svg.appendChild(svgEl("path", { d: `M 380 ${y} L 380 ${y - 84} L 480 ${y - 126} L 580 ${y - 84} L 580 ${y} Z`, class: "ak-platte" }));
  svg.appendChild(svgEl("line", { x1: 380, x2: f === "k" ? 366 : 380, y1: y - 32, y2: y - 70, class: "ak-fenster", "data-rolle": "fenster" }));
  svg.appendChild(svgEl("rect", { x: 436, y: y - 18, width: 110, height: 18, rx: 4, class: "ak-wasser" })); svg.appendChild(svgEl("circle", { cx: 452, cy: y - 28, r: 10, class: "ak-haut" }));
  if (e === "o") svg.appendChild(svgEl("circle", { cx: 452, cy: y - 28, r: 4, class: "ak-punkt orange", "data-rolle": "stoepsel" }));
  for (const r of [30, 46, 62]) svg.appendChild(svgEl("path", { d: `M ${F2(150 + r * 0.9)} ${y - 24 - r * 0.45} Q ${150 + r * 1.12} ${y - 24} ${F2(150 + r * 0.9)} ${y - 24 + Math.min(20, r * 0.45)}`, class: "ak-front", fill: "none" }));
  const d = diagramm(svg, { name: "laerm", x0: 70, y0: 200, b: 530, h: 130, xmin: 0, xmax: 5, ymin: 0, ymax: 80, xSchritt: 0, ySchritt: 20, xName: "", yName: "Schallpegel in dB" });
  // Werte knapp unter 30 stehen im Balken, sonst läge die Zahl auf der Ziellinie.
  ["Straße, ohne Schutz", "nach der Quelle", "vor dem Fenster", "am Bett", "im Ohr"].forEach((t, i) => {
    d.g.appendChild(svgEl("rect", { x: F2(d.X(i + 0.18)), y: F2(d.Y(P[i])), width: F2(d.X(0.64) - d.X(0)), height: F2(d.Y(0) - d.Y(P[i])), class: `ak-balken ${P[i] <= 30 ? "gruen" : "orange"}`, "data-rolle": "pegel", "data-wert": String(P[i]) }));
    text(d.g, d.X(i + 0.5), d.Y(P[i]) + (P[i] > 16 && P[i] <= 32 ? 15 : -6), `${P[i]}`, "ak-text ak-frei"); text(d.g, d.X(i + 0.5), 348, t, "ak-klein dunkel");
  });
  d.g.appendChild(svgEl("line", { x1: 70, x2: 600, y1: F2(d.Y(30)), y2: F2(d.Y(30)), class: "ak-schwelle", "data-rolle": "ziel" })); text(d.g, 606, d.Y(30) + 4, "30", "ak-rot-text", "start");
  zeige("la-mount", svg);
  const teile = [["Quelle", ab[0]], ["Wand", ab[1]], ["Fenster", ab[2]], ["Ohrstöpsel", ab[3]]].filter(([, a]) => a > 0);
  setzeHtml("la-bilanz", `70 dB${teile.map(([t, a]) => ` − ${a} dB (${t})`).join("")} = <span class="${P[4] <= 30 ? "wa" : "wg"}">${P[4]} dB</span> im Ohr<br>Am Bett sind es ${P[3]} dB, das Ziel sind höchstens 30 dB.`);
  setzeText("la-text", P[3] <= 30 ? (f === "k" ? "Geschafft." : "Geschafft, auch ohne Ohrstöpsel. Aber das Fenster muss zu bleiben.") : P[4] <= 30 ? "Mit Ohrstöpseln kannst du schlafen. Laut ist es trotzdem, auch für alle anderen im Haus." : "Noch zu laut zum Schlafen. Probiere eine weitere Maßnahme, am besten an der Quelle oder auf dem Weg.");
}
// Einzelmaßnahmen an Quelle und Weg; Ohrstöpsel ändern am Bett nichts und zählen hier nicht mit.
const EINZELN = [["q", "t", "Tempo 30"], ["q", "b", "der leise Belag"], ["w", "w", "die Lärmschutzwand"], ["f", "z", "das geschlossene Fenster"]];
const nurDas = (m, [g, v]) => m[g] === v && Object.entries({ q: "0", w: "0", f: "k" }).every(([k, ohne]) => k === g || m[k] === ohne);
const ALLEIN = (i) => (messungen) => {
  const nr = messungen.findIndex((m) => nurDas(m, EINZELN[i]));
  return nr < 0 ? { fehlt: `Stelle oben nur diese eine Maßnahme ein: ${EINZELN[i][2]}. An Quelle und Weg bleibt sonst alles wie am Anfang.` }
    : { gestuetzt: messungen[nr].bett <= 30, belege: [nr], satz: `In Messung ${nr + 1} wirkt nur ${EINZELN[i][2]}. Am Bett sind es ${messungen[nr].bett} dB, erlaubt sind höchstens 30 dB.` };
};
const KEINE = (messungen) => {
  const nr = EINZELN.map((e) => messungen.findIndex((m) => nurDas(m, e))), offen = EINZELN.filter((_, i) => nr[i] < 0).map((e) => e[2]);
  return offen.length ? { fehlt: `Prüfe jede Maßnahme einzeln. Es fehlt noch: ${liste(offen)}.` }
    : { gestuetzt: nr.every((i) => messungen[i].bett > 30), belege: nr, satz: `Einzeln bringen es ${liste(EINZELN.map((e, i) => `${e[2]} auf ${messungen[nr[i]].bett} dB`))}. Erlaubt sind am Bett höchstens 30 dB.`, fazit: "Du hast jede einzelne Maßnahme geprüft. Für diese Straße und dieses Fenster gilt es also. Welche zwei reichen zusammen?" };
};
mountVermutung("vm-laerm", {
  frage: "Reicht eine einzige Maßnahme, damit man am Bett höchstens 30 dB misst?",
  auftrag: "Stelle Maßnahmen ein und schreibe auf, was man am Bett misst.",
  groessen: { q: { name: "die Maßnahme an der Quelle", spalte: "Quelle", zeige: (m) => ({ 0: "nichts", t: "Tempo 30", b: "leiser Belag", tb: "beides" })[m.q] }, w: { name: "die Wand", spalte: "Wand", zeige: (m) => (m.w === "w" ? "ja" : "nein") }, f: { name: "das Fenster", spalte: "Fenster", zeige: (m) => (m.f === "z" ? "geschlossen" : "gekippt") } },
  werte: { bett: { name: "Am Bett", spalte: "am Bett", zeige: (m) => `${m.bett} dB` } },
  messen: () => { const q = wahl("la-q"), w = wahl("la-w"), f = wahl("la-f"); return { q, w, f, bett: 70 - LAERM.q[q] - LAERM.w[w] - LAERM.f[f] }; },
  vermutungen: [
    { text: "Ja, Tempo 30 auf der Straße reicht.", vorhersage: "misst man am Bett höchstens 30 dB, wenn nur Tempo 30 gilt.", pruefe: ALLEIN(0) },
    { text: "Ja, eine Lärmschutzwand reicht.", vorhersage: "misst man am Bett höchstens 30 dB, wenn nur die Wand dasteht.", pruefe: ALLEIN(2) },
    { text: "Ja, es reicht, das Fenster zu schließen.", vorhersage: "misst man am Bett höchstens 30 dB, wenn nur das Fenster zu ist.", pruefe: ALLEIN(3) },
    { text: "Nein, keine Maßnahme an Quelle oder Weg reicht allein.", vorhersage: "bleiben es am Bett bei jeder einzelnen Maßnahme mehr als 30 dB.", pruefe: KEINE },
  ],
});

// ================= 6. Richtungshören (optional) =================

const UMWEG = { 0: 0, 15: 5.4, 30: 10.5, 45: 14.8, 60: 18.2, 75: 20.3, 90: 21 };      // cm, an der Zeichnung gemessen (Ohren 21 cm auseinander)
function renderRichtung() {
  const w = reglerZahl("ri-w"), u = UMWEG[Math.abs(w)], t = u / 34, svg = flaeche(640, 300, "Kopf von oben mit einer Schallquelle"), cx = 320, cy = 186, px = 4, a = (w * Math.PI) / 180;
  setzeText("ri-w-anzeige", w === 0 ? "genau vorn" : Math.abs(w) === 90 ? `genau ${w > 0 ? "rechts" : "links"}` : `${Math.abs(w)}° nach ${w > 0 ? "rechts" : "links"}`);
  const r = { x: Math.sin(a), y: -Math.cos(a) }, O = [-1, 1].map((s) => [cx + s * 10.5 * px, cy]), nah = w === 0 ? null : w > 0 ? 1 : 0;
  svg.appendChild(svgEl("circle", { cx, cy, r: 40, class: "ak-haut" })); svg.appendChild(svgEl("path", { d: `M ${cx - 8} ${cy - 39} L ${cx} ${cy - 52} L ${cx + 8} ${cy - 39}`, class: "ak-haut" }));
  for (const [x, y] of O) svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 6, class: "ak-punkt violett", "data-rolle": "ohr" }));
  const Q = [cx + r.x * 150, cy + r.y * 150];
  svg.appendChild(svgEl("circle", { cx: F2(Q[0]), cy: F2(Q[1]), r: 11, class: "ak-kasten orange", "data-rolle": "quelle" })); text(svg, Q[0] + (Q[0] > 400 ? 18 : Q[0] < 240 ? -18 : 18), Q[1] + 5, "Handy", "ak-orange-text", Q[0] < 240 ? "end" : "start");
  // Weit entfernte Quelle: Die Fronten sind fast gerade und treffen das nahe Ohr zuerst. Der Umweg ist das Lot vom fernen Ohr auf diese Front.
  if (nah !== null) {
    const N = O[nah], F = O[1 - nah], L = [F[0] + r.x * u * px, F[1] + r.y * u * px];
    svg.appendChild(svgEl("line", { x1: F2(N[0] + r.y * 70), y1: F2(N[1] - r.x * 70), x2: F2(N[0] - r.y * 130), y2: F2(N[1] + r.x * 130), class: "ak-front", "data-rolle": "front" }));
    svg.appendChild(svgEl("line", { x1: F2(F[0]), y1: F2(F[1]), x2: F2(L[0]), y2: F2(L[1]), class: "ak-pfeil rot", "data-rolle": "umweg", "data-wert": String(u) }));
  } else svg.appendChild(svgEl("line", { x1: cx - 90, x2: cx + 90, y1: cy, y2: cy, class: "ak-front", "data-rolle": "front" }));
  text(svg, 40, 30, "vorn", "ak-klein dunkel", "start"); pfeil(svg, 54, 62, 54, 38, "grau"); text(svg, O[0][0] - 12, cy + 22, "links", "ak-klein dunkel ak-frei", "end"); text(svg, O[1][0] + 12, cy + 22, "rechts", "ak-klein dunkel ak-frei", "start");
  zeige("ri-mount", svg);
  setzeHtml("ri-bilanz", `Umweg zum abgewandten Ohr: <span class="wg">${num(u, 1)} cm</span> (gemessen)<br>Zeitunterschied: ${num(u, 1)} cm : 34 cm je ms ${zeichen(t, 2)} <span class="wa">${num(t, 2)} ms</span>`);
  setzeText("ri-text", w === 0 ? "Der Schall kommt gleichzeitig an beiden Ohren an. Das Gehirn meldet: geradeaus (oder genau hinten)." : `Das ${w > 0 ? "rechte" : "linke"} Ohr hört den Schall zuerst. Daran merkst du, dass er von ${w > 0 ? "rechts" : "links"} kommt.`);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-ohr": {
    q: "Bei einem Menschen sind die Haarzellen am Anfang der Hörschnecke zerstört. Was hört er schlecht?",
    options: ["tiefe Töne", "hohe Töne", "nur leise Töne", "alles gleich schlecht"],
    correct: 1,
    explain: "Am Anfang der Hörschnecke werden die hohen Töne empfangen, tiefe erst weiter hinten. Dort vorn gehen die Haarzellen meist zuerst verloren, deshalb hören ältere Menschen hohe Töne schlechter.",
  },
  "quiz-bereiche": {
    q: "Ein Gerät gegen Katzen im Garten sendet Töne mit 22 kHz. Was stimmt?",
    options: ["Menschen hören es lauter als Katzen.", "Niemand hört es, 22 kHz ist Ultraschall.", "Katzen hören es, die meisten Menschen nicht.", "Nur ältere Menschen hören es."],
    correct: 2,
    explain: "22 kHz sind 22.000 Hz. Das liegt über dem Hörbereich des Menschen (bis etwa 20.000 Hz), aber im Hörbereich der Katze (bis etwa 65.000 Hz). Auch Hunde hören es.",
  },
  "quiz-pegel": {
    q: "Ein Rasenmäher hat in 5 m Abstand 76 dB. Du gehst auf 20 m Abstand. Was misst du ungefähr?",
    options: ["64 dB", "70 dB", "19 dB", "76 dB"],
    correct: 0,
    explain: "Von 5 m auf 10 m und von 10 m auf 20 m: Der Abstand verdoppelt sich zweimal, jedes Mal 6 dB weniger. 76 − 2 · 6 = 64 dB.",
  },
  "quiz-schaeden": {
    q: "Thomas hört mit 84 dB, das sind 9 dB über der Grenze von 75 dB. Wie viele Stunden in der Woche sind für ihn in Ordnung?",
    options: ["40 h", "31 h", "20 h", "5 h"],
    correct: 3,
    explain: "9 dB sind drei Schritte zu 3 dB, die erlaubte Zeit halbiert sich dreimal: 40 h, 20 h, 10 h, 5 h. Das ist weniger als eine Stunde am Tag.",
  },
  "quiz-laerm": {
    q: "Welche Maßnahme wirkt an der Quelle?",
    options: ["Ohrstöpsel tragen", "dickere Fensterscheiben einbauen", "die Lärmschutzwand erhöhen", "leisere Reifen vorschreiben"],
    correct: 3,
    explain: "Die Reifen sind der Ort, an dem der Lärm entsteht. Fenster und Wand wirken auf dem Weg, Ohrstöpsel erst beim Empfänger. Was an der Quelle wirkt, hilft allen entlang der Straße.",
  },
  "quiz-richtung": {
    q: "Warum hört man unter Wasser so schlecht, woher ein Geräusch kommt?",
    options: ["Im Wasser ist der Schall viel schneller, der Zeitunterschied wird winzig.", "Im Wasser gibt es keinen Schall.", "Wasser verschluckt die hohen Töne.", "Unter Wasser hört nur ein Ohr."],
    correct: 0,
    explain: "Im Wasser läuft der Schall 150 cm in einer Millisekunde statt 34 cm. Für 21 cm Umweg braucht er nur noch etwa 0,14 ms. Das Gehirn ist an die größeren Unterschiede in der Luft gewöhnt.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["oh-s", "oh-f"], renderOhr);
an(["be-f"], renderBereiche);
an(["pe-q", "pe-a", "pe-n"], renderPegel);
an(["sc-w", "sc-k", "sc-h"], renderSchaeden);
an(["la-q", "la-w", "la-f", "la-e"], renderLaerm);
an(["ri-w"], renderRichtung);
// Töne außerhalb von 50 Hz bis 18 kHz gibt kein üblicher Lautsprecher sauber wieder: lieber sagen als Stille vorführen.
document.getElementById("be-hoeren").addEventListener("click", () => {
  const f = LEITER[reglerZahl("be-f")], geht = f >= 50 && f <= 18000;
  setzeText("be-hinweis", geht ? "Der Ton ist absichtlich leise. Drehe nicht lauter, wenn du nichts hörst." : `${hertz(f)}: Das können deine Lautsprecher nicht abspielen${f < 20 || f > 20000 ? ", und hören könntest du es auch nicht" : ""}.`);
  if (geht) spiele([[f, 1]], 0.25);
});
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
