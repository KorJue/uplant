// Physik, Klasse 10, Praxis und Forschung, Thema 2: Selbstständig experimentieren.
//
// Jeder Abschnitt ist ein eigener kleiner Versuch nach demselben Weg: Frage, Hypothese, messen, auswerten, verbessern. Die Messwerte
// kommen aus einfachen Modellen, deren feste Zahlen hier stehen; die Seite nennt sie als Modell. Gerechnet wird mit den Werten, die
// zu lesen sind: Die Kraft am Kraftmesser, die Breite des Lichtstreifens und die Fallzeit gehen so gerundet weiter, wie sie angezeigt werden.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { G, runde, fest, bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, feder } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./experimentieren-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);

// ================= 1. Fairer Vergleich =================

// Modell: Energie verlässt den Becher nach oben und zur Seite; k in Watt je °C Unterschied zum Zimmer (20 °C). Der Becher selbst zählt wie 35 g Wasser.
const VERLUST = { offen: 0.22, deckel: 0.05, porzellan: 0.18, thermo: 0.04 }, ZIMMER = 20, MINUTEN = 20;
function nach20(b) {
  const k = (b.deckel === "ja" ? VERLUST.deckel : VERLUST.offen) + VERLUST[b.becher], C = (b.menge + 35) * 4.19;
  let T = b.start; for (let s = 0; s < MINUTEN * 60; s += 10) T -= (k * (T - ZIMMER) * 10) / C;      // in Schritten von 10 s
  return Math.round(T);
}
const FRAGEN = {
  deckel: { satz: "Hält ein Deckel den Tee warm?", name: "der Deckel", antwort: (A, B) => { const [mit, ohne] = A.deckel === "ja" ? [A, B] : [B, A]; return `Ja: Mit Deckel sinkt die Temperatur um ${mit.fall} °C, ohne um ${ohne.fall} °C.`; } },
  menge: { satz: "Kühlt wenig Tee schneller ab als viel?", name: "die Menge", antwort: (A, B) => { const [w, v] = A.menge < B.menge ? [A, B] : [B, A]; return `Ja: ${w.menge} ml kühlen um ${w.fall} °C ab, ${v.menge} ml nur um ${v.fall} °C.`; } },
  becher: { satz: "Hält ein Thermobecher den Tee wärmer?", name: "der Becher", antwort: (A, B) => { const [t, p] = A.becher === "thermo" ? [A, B] : [B, A]; return `Ja: Im Thermobecher sinkt die Temperatur um ${t.fall} °C, im Porzellanbecher um ${p.fall} °C.`; } },
  start: { satz: "Kühlt heißer Tee schneller ab als warmer?", name: "die Anfangstemperatur", antwort: (A, B) => { const [h, w] = A.start > B.start ? [A, B] : [B, A]; return `Ja: Von ${h.start} °C aus sinkt die Temperatur um ${h.fall} °C, von ${w.start} °C aus nur um ${w.fall} °C.`; } },
};
const MERKMALE = ["deckel", "menge", "becher", "start"];
function renderFrage() {
  const f = FRAGEN[wahl("fr-f")], becher = ["a", "b"].map((x) => ({ deckel: wahl(`fr-${x}-deckel`), menge: Number(wahl(`fr-${x}-menge`)), becher: wahl(`fr-${x}-becher`), start: Number(wahl(`fr-${x}-start`)) }));
  for (const b of becher) { b.ende = nach20(b); b.fall = b.start - b.ende; }
  const svg = flaeche(640, 260, "Zwei Becher Tee im Vergleich");
  becher.forEach((b, i) => {
    const x = 70 + i * 320, unten = 222, h = b.menge * 0.38;                                 // 300 ml füllen 114 Bildpunkte
    svg.appendChild(svgText(x + 65, 20, `Becher ${"AB"[i]}`, { class: "pf-titel" }));
    svg.appendChild(svgEl("rect", { x: x + 6, y: F2(unten - h), width: 118, height: F2(h), class: "pf-tee", "data-rolle": "tee", "data-becher": "AB"[i] }));
    svg.appendChild(svgEl("path", { d: `M ${x + 3} 92 L ${x + 3} ${unten + 3} L ${x + 127} ${unten + 3} L ${x + 127} 92`, fill: "none", class: "pf-rahmen", style: `stroke-width:${b.becher === "thermo" ? 9 : 3}`, "data-rolle": "wand", "data-art": b.becher }));
    if (b.deckel === "ja") svg.appendChild(svgEl("rect", { x: x - 4, y: 80, width: 138, height: 10, rx: 3, class: "pf-kasten blau", "data-rolle": "deckel", "data-becher": "AB"[i] }));
    svg.appendChild(svgText(x + 65, unten - 14, `${b.menge} ml`, { class: "pf-text" }));
    // Thermometer: 20 °C bis 90 °C auf 140 Bildpunkten
    const tx = x + 168, Y = (T) => unten - (T - 20) * 2;
    for (const T of [20, 40, 60, 80]) { svg.appendChild(svgEl("line", { x1: tx + 7, x2: tx + 13, y1: Y(T), y2: Y(T), class: "pf-achse", "data-wert": String(T), "data-becher": "AB"[i] })); svg.appendChild(svgText(tx + 17, Y(T) + 4, String(T), { class: "pf-achsentext", "text-anchor": "start" })); }
    svg.appendChild(svgEl("rect", { x: tx - 5, y: Y(90), width: 10, height: 140, rx: 5, class: "pf-geraet" }));
    svg.appendChild(svgEl("rect", { x: tx - 3, y: Y(b.ende), width: 6, height: F2(Y(20) - Y(b.ende)), class: "pf-balken rot", "data-rolle": "ende", "data-becher": "AB"[i] }));
    svg.appendChild(svgEl("line", { x1: tx - 9, x2: tx + 9, y1: Y(b.start), y2: Y(b.start), class: "pf-schwelle", "data-rolle": "start", "data-becher": "AB"[i] }));
    svg.appendChild(svgText(x + 65, 46, `am Anfang ${b.start} °C`, { class: "pf-klein dunkel" })); svg.appendChild(svgText(x + 65, 64, `nach 20 min ${b.ende} °C`, { class: "pf-rot-text" }));
  });
  zeige("fr-mount", svg);
  const [A, B] = becher, anders = MERKMALE.filter((m) => A[m] !== B[m]), gefragt = wahl("fr-f");
  const wort = { deckel: "Deckel", menge: "Menge", becher: "Bechersorte", start: "Anfangstemperatur" };
  setzeHtml("fr-bilanz", `Frage: ${f.satz}<br>Verschieden: ${anders.length ? `<span class="${anders.length === 1 && anders[0] === gefragt ? "wa" : "wg"}">${anders.map((m) => wort[m]).join(", ")}</span>` : '<span class="wg">nichts</span>'} · gleich: ${MERKMALE.filter((m) => !anders.includes(m)).map((m) => wort[m]).join(", ") || "nichts"}<br>Abgekühlt in 20 min: Becher A um <span class="wb">${A.fall} °C</span>, Becher B um <span class="wb">${B.fall} °C</span>`);
  setzeText("fr-text", anders.length === 0 ? "Beide Becher sind gleich. So erfährst du nichts über die Frage."
    : !anders.includes(gefragt) ? `Gefragt ist ${f.name}, aber genau das ist in beiden Bechern gleich.`
      : anders.length > 1 ? "Mehrere Größen sind verschieden. Du kannst nicht sagen, welche davon den Unterschied macht."
        : `Ein fairer Vergleich: Verschieden ist nur, wonach gefragt ist. ${f.antwort(A, B)}`);
}

// ================= 2. Hookesches Gesetz =================

// Gemessene Verlängerung in cm zu 0 N, 1 N … 9 N. Bis 6 N etwa 2 cm je Newton, darüber dehnt sich die Feder stärker.
const DEHNUNG = [0, 2, 4.1, 5.9, 8, 10.1, 12, 14.5, 18, 22.5];
// Nach 9 N bleibt die Feder 4,5 cm zu lang; je Newton weniger zieht sie sich wieder um etwa 2 cm zusammen.
const ZURUECK = { 6: DEHNUNG.slice(0, 7), 9: [4.5, 6.5, 8.6, 10.5, 12.4, 14.6, 16.5, 18.4, 20.5, 22.5] };
function renderHooke() {
  const max = Number(wahl("hk-m")), F = begrenzt("hk-i", reglerZahl("hk-i"), 0, max), ab = wahl("hk-r") === "ab", s = ab ? ZURUECK[max][F] : DEHNUNG[F];
  setzeText("hk-i-anzeige", `${F} N`);
  const svg = flaeche(640, 340, "Feder mit Gewichtsstücken und Diagramm"), y0 = 30, L0 = 70, cm = 8;      // 1 cm Verlängerung = 8 Bildpunkte
  svg.appendChild(svgEl("line", { x1: 60, x2: 150, y1: y0, y2: y0, class: "pf-boden" }));
  const ende = y0 + L0 + s * cm;
  feder(svg, 105, y0, 105, ende, 9, 30, { "data-rolle": "feder" });
  svg.appendChild(svgEl("line", { x1: 126, x2: 196, y1: y0 + L0, y2: y0 + L0, class: "pf-hilfe", "data-rolle": "null" })); svg.appendChild(svgText(200, y0 + L0 + 4, "ohne Last", { class: "pf-klein", "text-anchor": "start" }));
  if (s > 0) { svg.appendChild(svgEl("line", { x1: 126, x2: 196, y1: F2(ende), y2: F2(ende), class: "pf-hilfe", "data-rolle": "ende" })); svg.appendChild(svgText(200, ende + (s < 2 ? 12 : 4), `s = ${fest(s, 1)} cm`, { class: "pf-orange-text", "text-anchor": "start" })); }
  for (let k = 0; k < F; k++) svg.appendChild(svgEl("rect", { x: 84, y: F2(ende + 2 + k * 6), width: 42, height: 5, class: "pf-balken violett", "data-rolle": "gewicht" }));
  const D = diagramm(svg, { name: "hooke", x0: 330, y0: 40, b: 285, h: 240, xmin: 0, xmax: 10, ymax: 24, xSchritt: 2, ySchritt: 4, xName: "Kraft F in N", yName: "Verlängerung s in cm" });
  linienzug(D, [[0, 0], [10, 20]], { class: "pf-kurve blass", "data-rolle": "gesetz" });
  const hin = DEHNUNG.slice(0, ab ? max + 1 : F + 1).map((y, k) => [k, y]), rueck = ab ? ZURUECK[max].map((y, k) => [k, y]).slice(F) : [];
  if (ab) linienzug(D, rueck, { class: "pf-kurve rot", "data-rolle": "zurueck" });
  hin.forEach(([x, y]) => punkt(D, x, y, "pf-punkt orange", { "data-rolle": "hin" }));
  if (ab) rueck.forEach(([x, y]) => punkt(D, x, y, "pf-punkt rot", { r: 3.5, "data-rolle": "rueck" }));
  punkt(D, F, s, "pf-punkt blau", { r: 6, "data-rolle": "jetzt" });
  zeige("hk-mount", svg);
  const q = s ? F / s : 0;
  setzeHtml("hk-bilanz", `Kraft F = ${F} N, Verlängerung s = <span class="wb">${fest(s, 1)} cm</span><br>${F === 0 ? (s > 0 ? `<span class="wg">Ohne Last bleibt die Feder ${fest(s, 1)} cm länger als vorher.</span>` : "Ohne Last ist die Feder so lang wie am Anfang.") : `F : s = ${F} N : ${fest(s, 1)} cm ${zeichen(q, 2)} <span class="${Math.abs(q - 0.5) <= 0.0151 ? "wa" : "wg"}">${fest(q, 2)} N/cm</span>`}`);
  setzeText("hk-text", !ab ? (F === 0 ? "Hänge nacheinander Gewichtsstücke an. Jedes zieht mit 1 N." : F <= 6 ? "Jedes Newton mehr dehnt die Feder um etwa 2 cm. Der Quotient F : s bleibt gleich."
    : "Jetzt dehnt jedes Newton die Feder stärker als vorher. Der Quotient wird kleiner: Das Gesetz gilt hier nicht mehr.")
    : max === 6 ? "Beim Entlasten geht die Feder auf demselben Weg zurück. Sie ist elastisch geblieben."
      : "Die Feder wurde überdehnt. Beim Entlasten bleibt sie länger als vorher, die roten Punkte liegen über den orangen.");
}

// ================= 3. Auftrieb =================

const KOERPER = { alu: { name: "Aluminium, 100 cm³", A: 20, FG: runde(0.27 * G, 2), satz: "Vergleiche mit dem gleich großen Eisen." }, eisen: { name: "Eisen, 100 cm³", A: 20, FG: runde(0.787 * G, 2), satz: "Das Eisen ist fast dreimal so schwer wie das gleich große Aluminium, der Auftrieb ist derselbe." }, klein: { name: "Aluminium, 50 cm³", A: 10, FG: runde(0.135 * G, 2), satz: "Das Aluminium ist halb so groß wie das andere, der Auftrieb auch." } };
const FLUESSIG = { wasser: { name: "Wasser", rho: 1, satz: "Probiere auch die anderen Flüssigkeiten aus." }, salz: { name: "Salzwasser", rho: 1.2, satz: "Salzwasser hat eine größere Dichte als Wasser und trägt mehr." }, spiritus: { name: "Spiritus", rho: 0.8, satz: "Spiritus hat eine kleinere Dichte als Wasser und trägt weniger." } };
function renderAuftrieb() {
  const K = KOERPER[wahl("at-k")], L = FLUESSIG[wahl("at-f")], t = reglerZahl("at-t"), V = runde(K.A * Math.min(t, 5), 1), m = runde(V * L.rho, 1), FA = runde((m / 1000) * G, 2), F = runde(K.FG - FA, 2);
  setzeText("at-t-anzeige", `${num(t, 1)} cm`);
  const svg = flaeche(640, 380, "Körper am Kraftmesser, der in eine Flüssigkeit taucht"), px = 14, spiegel = 196;      // 1 cm = 14 Bildpunkte
  // Becher, Flüssigkeit; der Spiegel bleibt stehen, das verdrängte Wasser läuft in den kleinen Becher daneben
  svg.appendChild(svgEl("rect", { x: 70, y: spiegel, width: 190, height: 166, class: "pf-wasser", "data-rolle": "fluessigkeit", style: L.rho > 1 ? "fill-opacity:0.95" : L.rho < 1 ? "fill-opacity:0.4" : "" }));
  svg.appendChild(svgEl("path", { d: `M 68 176 L 68 364 L 262 364 L 262 ${spiegel} L 290 ${spiegel + 14}`, fill: "none", class: "pf-rahmen", style: "stroke-width:3" }));
  const unten = spiegel + t * px, b = K.A * 3.2, kx = 160;                                  // Körper 5 cm hoch; die Breite steht für die Grundfläche
  svg.appendChild(svgEl("line", { x1: kx, x2: kx, y1: 96, y2: F2(unten - 5 * px), class: "pf-seil" }));
  svg.appendChild(svgEl("rect", { x: kx - b / 2, y: F2(unten - 5 * px), width: b, height: 5 * px, class: `pf-koerper${wahl("at-k") === "eisen" ? " grau" : ""}`, "data-rolle": "koerper" }));
  // Kraftmesser
  svg.appendChild(svgEl("rect", { x: kx - 46, y: 30, width: 92, height: 64, rx: 8, class: "pf-geraet" })); svg.appendChild(svgText(kx, 56, `${fest(F, 2)} N`, { class: "pf-blau-text", style: "font-size:15px", "data-rolle": "anzeige" })); svg.appendChild(svgText(kx, 78, "Kraftmesser", { class: "pf-klein" }));
  // Auffangbecher: 100 cm³ stehen 5 cm hoch
  svg.appendChild(svgEl("rect", { x: 292, y: F2(360 - (V / 20) * px), width: 64, height: F2((V / 20) * px), class: "pf-wasser", "data-rolle": "verdraengt" })); svg.appendChild(svgEl("path", { d: "M 290 268 L 290 362 L 358 362 L 358 268", fill: "none", class: "pf-rahmen", style: "stroke-width:3" }));
  svg.appendChild(svgText(324, 258, `${num(V, 1)} cm³`, { class: "pf-text" })); svg.appendChild(svgText(324, 242, "verdrängt:", { class: "pf-klein" }));
  // Diagramm: Auftriebskraft über der Eintauchtiefe
  const D = diagramm(svg, { name: "auftrieb", x0: 420, y0: 50, b: 195, h: 260, xmin: 0, xmax: 11, ymax: 1.25, xSchritt: 2, ySchritt: 0.25, xName: "Eintauchtiefe in cm", yName: "Auftriebskraft in N" });
  const f = (x) => (K.A * Math.min(x, 5) * L.rho * G) / 1000;
  linienzug(D, [[0, 0], [5, f(5)], [10, f(5)]], { class: "pf-kurve blass", "data-rolle": "verlauf" });
  linienzug(D, t <= 5 ? [[0, 0], [t, f(t)]] : [[0, 0], [5, f(5)], [t, f(5)]], { class: "pf-kurve gruen" });
  punkt(D, t, FA, "pf-punkt blau", { r: 6, "data-rolle": "jetzt" });
  if (FA >= 0.1) { const x = kx + b / 2 + 16; pfeil(svg, x, Math.min(unten, 350), x, Math.min(unten, 350) - FA * 60, "gruen", { "data-rolle": "auftrieb" }); }
  zeige("at-mount", svg);
  setzeHtml("at-bilanz", `Gewichtskraft in Luft: ${fest(K.FG, 2)} N, jetzt angezeigt: <span class="wc">${fest(F, 2)} N</span><br>Auftriebskraft: ${fest(K.FG, 2)} N − ${fest(F, 2)} N = <span class="wa">${fest(FA, 2)} N</span><br>Verdrängt: ${num(V, 1)} cm³ · ${num(L.rho, 1)} g/cm³ = ${num(m, 1)} g ${L.name}; Gewichtskraft: ${num(m / 1000, 4)} kg · 9,81 N/kg ${zeichen((m / 1000) * G, 2)} ${fest(FA, 2)} N`);
  setzeText("at-text", t === 0 ? "Der Körper hängt noch in der Luft. Tauche ihn langsam ein und beobachte den Kraftmesser."
    : t < 5 ? "Je tiefer der Körper eintaucht, desto mehr Flüssigkeit verdrängt er, und desto weniger zeigt der Kraftmesser an."
      : `Ganz eingetaucht: Noch tiefer ändert nichts mehr. ${K.satz} ${L.satz}`);
}

// ================= 4. Solarzelle =================

const STREU = 12, JE_CM = 12;                               // mA Streulicht; mA je Zentimeter Breite des Lichtstreifens
const breite = (w) => runde(10 * Math.cos((w * Math.PI) / 180), 1);      // cm, im Bild abgemessen; die Zelle ist 10 cm lang
const strom = (w, streu) => Math.round(JE_CM * breite(w)) + (streu ? STREU : 0);
function renderSolar() {
  const w = reglerZahl("so-w"), streu = wahl("so-l") === "an", ab = streu && wahl("so-n") === "ja", b = breite(w), I = strom(w, streu), netto = I - (ab ? STREU : 0), a = (w * Math.PI) / 180;
  setzeText("so-w-anzeige", `${w}°`);
  const svg = flaeche(640, 312, "Solarzelle im Lichtbündel"), cx = 190, cy = 170, px = 15;                   // 1 cm = 15 Bildpunkte
  // Das Licht kommt waagerecht von links; die Zelle steht bei 0° senkrecht dazu
  const h = (b * px) / 2;
  svg.appendChild(svgEl("rect", { x: 20, y: F2(cy - 80), width: 330, height: 160, class: "pf-licht", style: "fill-opacity:0.12;stroke:none" }));
  if (b > 0) svg.appendChild(svgEl("polygon", { points: `20,${F2(cy - h)} ${F2(cx + 75 * Math.sin(a))},${F2(cy - h)} ${F2(cx - 75 * Math.sin(a))},${F2(cy + h)} 20,${F2(cy + h)}`, class: "pf-licht", "data-rolle": "streifen" }));
  for (let k = -3; k <= 3; k++) { const y = cy + k * 22, trifft = b > 0 && Math.abs(k * 22) <= h, ende = trifft ? cx - k * 22 * Math.tan(a) - 8 : b === 0 && k === 0 ? cx - 82 : 346; pfeil(svg, 24, y, ende, y, trifft ? "orange" : "grau", { "data-rolle": "strahl", "data-trifft": trifft ? "1" : "0" }); }
  svg.appendChild(svgEl("line", { x1: F2(cx + 75 * Math.sin(a)), y1: F2(cy - 75 * Math.cos(a)), x2: F2(cx - 75 * Math.sin(a)), y2: F2(cy + 75 * Math.cos(a)), class: "pf-zelle", "data-rolle": "zelle" }));
  svg.appendChild(svgText(190, 30, "Solarzelle, 10 cm lang", { class: "pf-blau-text" }));
  // gemessene Breite des Streifens links neben dem Bild
  svg.appendChild(svgEl("line", { x1: 12, x2: 12, y1: F2(cy - h), y2: F2(cy + h), class: "pf-gerade", "data-rolle": "breite" })); svg.appendChild(svgText(20, 276, `Breite, gemessen: ${fest(b, 1)} cm`, { class: "pf-gruen-text", "text-anchor": "start" }));
  const D = diagramm(svg, { name: "solar", x0: 410, y0: 44, b: 205, h: 220, xmin: 0, xmax: 11, ymax: 140, xSchritt: 2, ySchritt: 20, xName: "Breite in cm", yName: ab ? "Strom ohne Streulicht in mA" : "angezeigter Strom in mA" });
  const unten = streu && !ab ? STREU : 0;
  linienzug(D, [[0, 0], [10, 120]], { class: "pf-kurve blass", "data-rolle": "hypothese" });
  for (let v = 0; v <= 90; v += 10) punkt(D, breite(v), Math.round(JE_CM * breite(v)) + unten, "pf-punkt orange", { r: 3.5, "data-rolle": "messwert" });
  punkt(D, b, netto, "pf-punkt blau", { r: 6, "data-rolle": "jetzt" });
  zeige("so-mount", svg);
  const q = b ? netto / b : 0;
  setzeHtml("so-bilanz", `Angezeigt: ${I} mA${ab ? ` − ${STREU} mA Streulicht = <span class="wb">${netto} mA</span>` : ""}<br>Breite des Lichtstreifens: <span class="wa">${fest(b, 1)} cm</span><br>${b ? `Strom : Breite = ${netto} mA : ${fest(b, 1)} cm ${zeichen(q, 1)} <span class="${Math.abs(q - JE_CM) < 0.35 ? "wa" : "wg"}">${num(q, 1)} mA/cm</span>` : "Die Zelle steht längs im Licht: Von der Lampe trifft sie nichts."}`);
  setzeText("so-text", streu && !ab ? (w === 90 ? "Kein Licht von der Lampe, aber das Messgerät zeigt 12 mA: Das ist Streulicht aus dem Raum. Zieh es ab." : "Die Punkte liegen auf einer Geraden, aber nicht auf der durch den Ursprung. Etwas kommt immer dazu. Drehe die Zelle auf 90°.")
    : "Die Hypothese passt: Halb so breiter Lichtstreifen, halb so viel Strom. Der Quotient bleibt gleich, und die Punkte liegen auf einer Ursprungsgeraden.");
}

// ================= 5. Mischen: Vorhersage und Messung =================

const BECHER = { glas: { name: "Becherglas", mit: "Das Becherglas", w: 40 }, styropor: { name: "Styroporbecher", mit: "Der Styroporbecher", w: 5 } }, KALT = { m: 200, T: 20 }, HEISS = 80, VERZUG = 6;      // g Wasser; °C, die das heiße Wasser in 3 min verliert
const mischT = (m1, T1, m2, T2) => (m1 * T1 + m2 * T2) / (m1 + m2);
const gemessen = (m, b, warten) => runde(mischT(KALT.m + BECHER[b].w, KALT.T, m, HEISS - (warten ? VERZUG : 0)), 1);
function renderMischen() {
  const m = reglerZahl("mi-m"), b = wahl("mi-b"), warten = wahl("mi-w") === "ja", mit = wahl("mi-v") === "becher", w = mit ? BECHER[b].w : 0, soll = (x) => runde(mischT(KALT.m + w, KALT.T, x, HEISS), 1), ist = gemessen(m, b, warten), d = runde(soll(m) - ist, 1);
  setzeText("mi-m-anzeige", `${m} g`);
  const svg = flaeche(640, 320, "Mischungstemperatur: Vorhersage und Messwerte");
  // links: zwei Gefäße, 1 g = 0,35 Bildpunkte hoch
  const gefaess = (x, menge, T, name, klasse, dicke) => {
    svg.appendChild(svgEl("rect", { x: x + 4, y: F2(250 - menge * 0.35), width: 82, height: F2(menge * 0.35), class: klasse, "data-rolle": `wasser-${name}` }));
    svg.appendChild(svgEl("path", { d: `M ${x} 130 L ${x} 252 L ${x + 90} 252 L ${x + 90} 130`, fill: "none", class: "pf-rahmen", style: `stroke-width:${dicke}` }));
    svg.appendChild(svgText(x + 45, 272, `${menge} g`, { class: "pf-text" })); svg.appendChild(svgText(x + 45, 290, `${T} °C`, { class: "pf-text" }));
  };
  svg.appendChild(svgText(75, 118, "heiß", { class: "pf-rot-text" })); svg.appendChild(svgText(195, 118, "kalt", { class: "pf-blau-text" }));
  gefaess(30, m, warten ? HEISS - VERZUG : HEISS, "heiss", "pf-tee heiss", 2.5); gefaess(150, KALT.m, KALT.T, "kalt", "pf-wasser", b === "glas" ? 3 : 8);
  svg.appendChild(svgText(195, 308, BECHER[b].name, { class: "pf-klein" })); svg.appendChild(svgEl("path", { d: "M 80 96 C 100 66, 165 64, 188 84", class: "pf-draht" })); pfeil(svg, 184, 80, 195, 94, "grau"); svg.appendChild(svgText(135, 62, "umfüllen", { class: "pf-klein" }));
  const D = diagramm(svg, { name: "mischen", x0: 320, y0: 40, b: 295, h: 220, xmin: 0, xmax: 320, ymin: 20, ymax: 60, xSchritt: 50, ySchritt: 10, xName: "Masse des heißen Wassers in g", yName: "Mischungstemperatur in °C" });
  linienzug(D, kurvePunkte((x) => mischT(KALT.m + w, KALT.T, x, HEISS), 0, 320, 64), { class: "pf-kurve gruen", "data-rolle": "vorhersage" });
  for (let x = 50; x <= 300; x += 50) punkt(D, x, gemessen(x, b, warten), `pf-punkt ${x === m ? "blau" : "orange"}`, { r: x === m ? 6 : 4.5, "data-rolle": "messwert" });
  zeige("mi-mount", svg);
  setzeHtml("mi-bilanz", `Vorhersage: (${m} g · 80 °C + ${KALT.m + w} g · 20 °C) : ${m + KALT.m + w} g ${zeichen(mischT(KALT.m + w, KALT.T, m, HEISS), 1)} <span class="wa">${fest(soll(m), 1)} °C</span><br>Gemessen: <span class="wb">${fest(ist, 1)} °C</span>, ${d === 0 ? "genau wie vorhergesagt" : `das sind ${fest(Math.abs(d), 1)} °C ${d > 0 ? "weniger" : "mehr"} als vorhergesagt`}.${mit ? `<br>${BECHER[b].mit} zählt mit wie ${w} g kaltes Wasser.` : ""}`);
  setzeText("mi-text", warten ? "Das heiße Wasser stand drei Minuten offen herum und hatte beim Umfüllen keine 80 °C mehr. Hier hilft kein besseres Modell, sondern ein besserer Ablauf: Erst kurz vor dem Umfüllen messen."
    : d > 0.5 ? "Alle Messwerte liegen unter der Kurve, keiner darüber. Das ist kein Zufall: Auch der Becher wird warm und braucht dafür Energie."
      : mit ? "Jetzt treffen Vorhersage und Messung zusammen. Das verbesserte Modell besteht die Prüfung." : "Styropor nimmt kaum Energie auf. Mit dem besseren Aufbau passt schon das einfache Modell fast.");
}

// ================= 6. Projektplan =================

const SCHRITTE = ["Frage", "Hypothese", "Ändern, messen, gleich lassen", "Aufbau und Durchführung", "Auswertung", "Ergebnis und nächste Frage"];
const PROJEKTE = {
  kabel: ["Welches Kabel leitet am besten?", "Der Widerstand ist proportional zur Länge und antiproportional zum Querschnitt.", "Ändern: Länge, dann Querschnitt, dann Material. Messen: Spannung und Stromstärke. Gleich lassen: alles andere, auch die Temperatur.", "Draht einspannen, 0,5 V anlegen, Strommesser in Reihe, Spannungsmesser parallel. Kurz messen, damit nichts heiß wird.", "R = U : I ausrechnen und gegen die Länge auftragen. Gibt es eine Ursprungsgerade?", "Kupfer leitet etwa 29-mal so gut wie Konstantan. Und wie ist es mit Salzwasser?"],
  stab: ["Welches Metall dehnt sich am stärksten aus?", "Die Verlängerung ist proportional zum Temperaturunterschied und hängt vom Material ab.", "Ändern: das Material. Messen: die Verlängerung mit der Messuhr. Gleich lassen: Länge und Temperaturunterschied.", "Rohr aus Stahl, Kupfer oder Aluminium einspannen, heißes Wasser hindurchleiten, Anzeige der Messuhr ablesen.", "Verlängerung durch Länge und Temperaturunterschied teilen und mit der Tabelle vergleichen.", "Aluminium dehnt sich etwa doppelt so stark aus wie Stahl. Gilt das auch für Glas?"],
  kegel: ["Wovon hängt ab, wie schnell ein Papierkegel fällt?", "Ein doppelt so schwerer Kegel gleicher Form fällt schneller, aber nicht doppelt so schnell.", "Ändern: die Masse, nämlich 1, 2, 3, 4 Kegel ineinander. Messen: die Fallzeit. Gleich lassen: Form und Fallhöhe.", "Aus 2 m Höhe fallen lassen, mit der Zeitlupe filmen, jede Masse fünfmal messen.", "Mittelwerte bilden, v = s : t ausrechnen, v und v² gegen die Masse auftragen.", "v² ist proportional zur Masse: Vier Kegel fallen doppelt so schnell. Und breitere Kegel?"],
  daemmung: ["Welches Material hält eine Flasche am besten warm?", "Je mehr Luft das Material einschließt, desto langsamer kühlt das Wasser ab.", "Ändern: die Hülle, zum Beispiel Wolle, Alufolie, Zeitung. Messen: die Temperatur. Gleich lassen: Menge, Anfangstemperatur, Dicke.", "Gleiche Flaschen mit 300 ml Wasser von 60 °C füllen, eine bleibt ohne Hülle. 30 min lang jede Minute mit dem Sensor messen.", "Kurven in ein Diagramm zeichnen und vergleichen, um wie viel Grad jede Flasche kälter geworden ist.", "Die Flasche ohne Hülle zeigt, was die Hülle wirklich bringt. Hilft eine doppelt so dicke Hülle doppelt so gut?"],
  ball: ["Wie viel Energie verliert ein Ball beim Aufprall?", "Der Ball springt immer auf denselben Anteil der Fallhöhe zurück.", "Ändern: die Fallhöhe. Messen: die Rücksprunghöhe. Gleich lassen: Ball, Boden und Temperatur des Balls.", "Maßstab an die Wand kleben, Ball aus 50 cm bis 200 cm loslassen, mit der Zeitlupe filmen, jede Höhe fünfmal.", "Rücksprunghöhe durch Fallhöhe teilen: So groß ist der Anteil der Energie, der übrig bleibt.", "Ein Tennisball behält etwa 55 %. Ändert sich das, wenn er aus dem Kühlschrank kommt?"],
};
function umbrechen(text, n) { const z = [""]; for (const wort of text.split(" ")) { if ((z[z.length - 1] + " " + wort).length > n) z.push(wort); else z[z.length - 1] = (z[z.length - 1] + " " + wort).trim(); } return z; }
function renderProjekt() {
  const P = PROJEKTE[wahl("pj-t")], n = reglerZahl("pj-s"), svg = flaeche(640, 372, "Projektplan mit sechs Schritten");
  setzeText("pj-s-anzeige", `${n} von 6`);
  SCHRITTE.forEach((s, i) => {
    const x = i % 2 ? 326 : 8, y = 8 + Math.floor(i / 2) * 120, da = i < n;
    svg.appendChild(svgEl("rect", { x, y, width: 306, height: 112, rx: 8, class: `pf-kasten${da ? (i === n - 1 ? " gruen" : " blau") : ""}`, "data-schritt": String(i + 1), "data-da": da ? "1" : "0" }));
    svg.appendChild(svgText(x + 12, y + 20, `${i + 1}. ${s}`, { class: "pf-titel", "text-anchor": "start" }));
    if (da) umbrechen(P[i], 46).forEach((z, k) => svg.appendChild(svgText(x + 12, y + 40 + k * 16, z, { class: "pf-klein dunkel", "text-anchor": "start", "data-von": String(i + 1), style: "font-size:12px" })));
  });
  zeige("pj-mount", svg);
  setzeText("pj-text", ["Jedes Projekt beginnt mit einer Frage, die man mit einer Messung beantworten kann. Überlege selbst: Was vermutest du? Schiebe dann weiter.", "Die Hypothese sagt genau, was herauskommen soll. Überlege: Welche Größe änderst du, welche misst du, welche müssen gleich bleiben?",
    "Nur eine Größe ändert sich. Überlege: Was brauchst du, und wie oft misst du?", "So kann es jemand nachmachen. Überlege: Was zeichnest du, was rechnest du?", "Das Diagramm oder der Quotient entscheidet über die Hypothese. Überlege: Was käme heraus, wenn sie falsch wäre?", "Fertig — und aus jeder Antwort wird eine neue Frage. So arbeitet Forschung."][n - 1]);
}

// ================= 7. optional: Fallbeschleunigung mit dem Handy =================

const SCHALL = 343;                                         // m/s bei 20 °C
// Weg des Schalls vom Start (oben) und vom Aufschlag (unten) bis zum Handy, als Anteil der Fallhöhe
const ORT = { unten: [1, 0], mitte: [0.5, 0.5], oben: [0, 1] };
const zeitHandy = (h, ort) => runde(Math.sqrt((2 * h) / G) + ((ORT[ort][1] - ORT[ort][0]) * h) / SCHALL, 3);
function renderHandy() {
  const h = reglerZahl("ha-h"), ort = wahl("ha-o"), t = zeitHandy(h, ort), g = (2 * h) / (t * t), [o, u] = ORT[ort];
  setzeText("ha-h-anzeige", `${fest(h, 2)} m`);
  const svg = flaeche(640, 340, "Fallende Kugel und Handy"), px = 104, boden = 306, oben = boden - h * px, hx = 190, hy = ort === "unten" ? boden - 18 : ort === "oben" ? oben : boden - (h * px) / 2;
  svg.appendChild(svgEl("line", { x1: 30, x2: 260, y1: boden, y2: boden, class: "pf-boden" }));
  svg.appendChild(svgEl("line", { x1: 90, x2: 90, y1: F2(oben), y2: boden, class: "pf-hilfe", "data-rolle": "fallweg" }));
  svg.appendChild(svgEl("circle", { cx: 90, cy: F2(oben), r: 9, class: "pf-kugel", "data-rolle": "kugel" })); svg.appendChild(svgText(82, (oben + boden) / 2 + 8, `h = ${fest(h, 2)} m`, { class: "pf-blau-text", "text-anchor": "end" }));
  svg.appendChild(svgEl("rect", { x: hx - 9, y: F2(hy - 16), width: 18, height: 32, rx: 4, class: "pf-geraet", "data-rolle": "handy" })); svg.appendChild(svgText(hx + 18, hy + 4, "Handy", { class: "pf-klein dunkel", "text-anchor": "start" }));
  if (o) svg.appendChild(svgEl("line", { x1: 102, y1: F2(oben), x2: hx - 12, y2: F2(hy - 8), class: "pf-schwelle aus", "data-rolle": "schall-start" })); if (u) svg.appendChild(svgEl("line", { x1: 102, y1: boden - 6, x2: hx - 12, y2: F2(hy + 8), class: "pf-schwelle", "data-rolle": "schall-stopp" }));
  const D = diagramm(svg, { name: "fall", x0: 360, y0: 50, b: 255, h: 220, xmin: 0, xmax: 2.5, ymin: 9.4, ymax: 10.2, xSchritt: 0.5, ySchritt: 0.2, xName: "Fallhöhe h in m", yName: "berechnetes g in m/s²" });
  linienzug(D, [[0, G], [2.5, G]], { class: "pf-kurve blass", "data-rolle": "wirklich" });
  linienzug(D, kurvePunkte((x) => { const v = Math.sqrt((2 * x) / G) + ((u - o) * x) / SCHALL; return (2 * x) / (v * v); }, 0.25, 2.5, 60), { class: "pf-kurve gruen", "data-rolle": "verlauf" });
  punkt(D, h, g, "pf-punkt blau", { r: 6, "data-rolle": "jetzt" });
  zeige("ha-mount", svg);
  setzeHtml("ha-bilanz", `Die Uhr im Handy zeigt t = <span class="wb">${fest(t, 3)} s</span><br>g = ${bruch("2 · h", "t²")} = ${bruch(`2 · ${fest(h, 2)} m`, `(${fest(t, 3)} s)²`)} ${zeichen(g, 2)} <span class="wa">${fest(g, 2)} m/s²</span>, der Tabellenwert ist 9,81 m/s²<br>Der Schall braucht für ${fest(h, 2)} m: ${fest(h, 2)} m : 343 m/s ${zeichen((1000 * h) / SCHALL, 1)} ${num((1000 * h) / SCHALL, 1)} ms`);
  setzeText("ha-text", ort === "unten" ? "Der Knall vom Start kommt verspätet an, die Uhr läuft zu spät los. Die Zeit ist zu kurz und g zu groß — jedes Mal, also systematisch."
    : ort === "oben" ? "Der Knall vom Aufschlag kommt verspätet an, die Uhr stoppt zu spät. Die Zeit ist zu lang und g zu klein — jedes Mal, also systematisch."
      : "Auf halber Höhe kommen beide Geräusche gleich viel zu spät an. Die Verspätungen heben sich auf: Ein besserer Aufbau beseitigt die systematische Abweichung.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-frage": {
    q: "Michael will wissen, ob ein Ball auf Beton höher springt als auf Rasen. Was ist ein fairer Vergleich?",
    options: ["Tennisball auf Beton, Fußball auf Rasen, gleiche Höhe", "derselbe Ball aus 1 m auf Beton und aus 2 m auf Rasen", "derselbe Ball aus 1 m Höhe auf Beton und auf Rasen", "zwei verschiedene Bälle aus 1 m Höhe auf Beton"],
    correct: 2,
    explain: "Verschieden sein darf nur, wonach gefragt ist: der Boden. Ball und Fallhöhe müssen gleich bleiben, sonst weiß man nicht, woran der Unterschied liegt.",
  },
  "quiz-hooke": {
    q: "Eine Feder dehnt sich bei 2 N um 5 cm und bei 4 N um 10 cm. Was weißt du über 20 N?",
    options: ["Sie dehnt sich sicher um 50 cm.", "Nur vielleicht 50 cm: Bei so großer Kraft kann die Feder überdehnt sein.", "Sie dehnt sich um 20 cm, denn mehr geht nicht.", "Sie reißt bei 20 N auf jeden Fall."],
    correct: 1,
    explain: "Das Hookesche Gesetz ist nur bis 4 N geprüft. Weit außerhalb der gemessenen Werte ist die Vorhersage unsicher, denn jede Feder hat eine Grenze.",
  },
  "quiz-auftrieb": {
    q: "Ein Würfel aus Eisen und ein gleich großer aus Aluminium tauchen ganz in Wasser ein. Wer hat den größeren Auftrieb?",
    options: ["beide gleich viel", "das Eisen, denn es ist schwerer", "das Aluminium, denn es ist leichter", "wer tiefer hängt"],
    correct: 0,
    explain: "Beide verdrängen gleich viel Wasser, also ist auch die Auftriebskraft gleich. Dass Eisen schwerer ist, merkt man am Kraftmesser trotzdem, weil seine Gewichtskraft größer ist.",
  },
  "quiz-solar": {
    q: "Ein Messgerät zeigt 3 mA an, obwohl die Solarzelle ganz im Dunkeln liegt. Was tust du mit deinen Messwerten?",
    options: ["Nichts, 3 mA sind wenig.", "Ich messe öfter und bilde den Mittelwert.", "Ich werfe alle Messwerte weg.", "Ich ziehe von jedem Messwert 3 mA ab und schreibe das ins Protokoll."],
    correct: 3,
    explain: "Diese 3 mA stecken in jedem Messwert, sie sind eine systematische Abweichung. Mitteln hilft nicht, Abziehen schon. Im Protokoll muss stehen, dass und wie viel abgezogen wurde.",
  },
  "quiz-mischen": {
    q: "Alle Messwerte liegen ein wenig unter der Vorhersage. Was ist der beste nächste Schritt?",
    options: ["die Messwerte so lange runden, bis sie passen", "überlegen, wohin Energie verschwindet, und das Modell oder den Aufbau verbessern", "die Vorhersage löschen", "das Gesetz der Energieerhaltung verwerfen"],
    correct: 1,
    explain: "Liegen alle Werte auf derselben Seite, steckt eine Ursache dahinter. Hier nehmen Becher und Luft Energie auf. Rechnet man den Becher mit oder dämmt ihn besser, passt es.",
  },
  "quiz-projekt": {
    q: "Welcher Satz ist in Fachsprache und lässt sich nachprüfen?",
    options: ["Der dünne Draht lässt den Strom schlechter durch.", "Der dünne Draht ist irgendwie anders.", "Halbiert man den Querschnitt des Drahts, verdoppelt sich sein Widerstand.", "Im dünnen Draht wird der Strom verbraucht."],
    correct: 2,
    explain: "Der Satz nennt zwei Größen und sagt mit Zahlen, wie sie zusammenhängen. Der erste Satz meint das Richtige, sagt aber nicht, was man messen soll. Der letzte ist falsch: Strom wird nicht verbraucht.",
  },
  "quiz-handy": {
    q: "Warum misst man die Fallzeit besser aus 2 m als aus 0,2 m Höhe?",
    options: ["Weil die Kugel dann schwerer ist.", "Weil die Fallbeschleunigung dort größer ist.", "Weil der Schall dann schneller läuft.", "Weil ein Fehler von einer Millisekunde bei der längeren Zeit weniger ausmacht."],
    correct: 3,
    explain: "Aus 0,2 m dauert der Fall etwa 0,2 s, aus 2 m etwa 0,64 s. Eine Millisekunde daneben ist bei der längeren Zeit ein dreimal kleinerer Anteil.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["fr-f", ...["a", "b"].flatMap((x) => MERKMALE.map((m) => `fr-${x}-${m}`))], renderFrage);
an(["hk-m", "hk-r", "hk-i"], renderHooke);
an(["at-k", "at-f", "at-t"], renderAuftrieb);
an(["so-w", "so-l", "so-n"], renderSolar);
an(["mi-m", "mi-b", "mi-w", "mi-v"], renderMischen);
an(["pj-t", "pj-s"], renderProjekt);
an(["ha-h", "ha-o"], renderHandy);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
