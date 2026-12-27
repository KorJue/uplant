// Seite 2 „Energieumwandlungen“ der Einheit „Wärmetransporte und ihre Beeinflussung“ (Physik, Klasse 10; TF 8, Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Unumkehrbare Vorgänge: Ein Ball springt aus; der Film rückwärts verletzt die Energieerhaltung nicht und kommt trotzdem nie vor
//   2. Zufall: N Teilchen in zwei Hälften, 1 : 2^N — die Richtung ist die weitaus wahrscheinlichere
//   3. Thermische Maschinen: Kreislauf zwischen heiß und kalt, Energiebilanz, Wirkungsgrad (aus Klasse 9)
//   4. Entropie S = E : T: Sie misst die Unumkehrbarkeit; beim Energiestrom von warm nach kalt entsteht welche
//   5. Der höchste Wirkungsgrad: Rechtecke T · S; die Entropie muss mit Abwärme hinaus, η_max = 1 − T_k : T_h
//   6. Kühlschrank und Wärmepumpe: die umgekehrte Maschine als Energieflussdiagramm, Mindestarbeit aus der Entropie
//   7. Stirlingmotor (optional): Fläche im p-V-Diagramm
// Gerechnet wird mit Kelvin-Temperaturen; die Regler stehen deshalb gleich in Kelvin, die Celsius-Zahl daneben.
// Die Übungsaufgaben stehen in energieumwandlungen-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, zehner, diagramm, linienzug, punkt, pfeil, waermefarbe, zufall, G, MASCHINEN } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./energieumwandlungen-aufgaben.js?v=2";

const F = (x) => Number(x).toFixed(2);
const kelvin = (T) => `${num(T)} K (${num(T - 273.15, 0)} °C)`;
const prozent = (x, st = 1) => `${num(100 * x, st)} %`;

// ================= 1. Unumkehrbare Vorgänge =================

const BALL = { m: 0.5, h0: 2 };        // kg, m: E = 0,5 · 9,81 · 2 = 9,81 J
const DAUER = 6;                       // s
// Höhe und Energie des Balls zur Zeit t: Bei jedem Aufprall bleibt der Anteil k der mechanischen Energie.
function ball(t, k) {
  const E0 = BALL.m * G * BALL.h0;
  let E = E0, n = 0, dauer = Math.sqrt((2 * BALL.h0) / G), start = 0;
  if (t <= dauer) { const h = BALL.h0 - (G / 2) * t * t; return { h: Math.max(0, h), E, n }; }
  start = dauer; E = E0 * k; n = 1;
  while (n < 400) {
    const h1 = E / (BALL.m * G);
    if (h1 < 1e-4) break;
    dauer = 2 * Math.sqrt((2 * h1) / G);
    if (t < start + dauer) { const u = t - start, v = Math.sqrt(2 * G * h1); return { h: Math.max(0, v * u - (G / 2) * u * u), E, n }; }
    start += dauer; E *= k; n += 1;
  }
  return { h: 0, E: 0, n, ruht: true };
}
function renderBall() {
  const k = Number(wahl("ba-k")), zurueck = wahl("ba-f") === "zurueck", t = reglerZahl("ba-t"), tau = runde(zurueck ? DAUER - t : t, 6);
  setzeText("ba-t-anzeige", `t = ${num(t)} s`);
  const b = ball(tau, k), E0 = BALL.m * G * BALL.h0, lage = BALL.m * G * b.h, bew = b.E - lage, innen = E0 - b.E;
  const svg = flaeche(600, 320, "Springender Ball mit Energiebalken");
  const dia = diagramm(svg, { name: "ball", x0: 50, y0: 36, b: 300, h: 226, xmin: 0, xmax: DAUER, ymax: 2.2, ySchritt: 0.5, yStellen: 1, xSchritt: 1, xStellen: 0, xName: "Zeit t in s", yName: "Höhe h in m" });
  linienzug(dia, Array.from({ length: 601 }, (_, i) => (DAUER * i) / 600).map((x) => [x, ball(zurueck ? DAUER - x : x, k).h]), { class: "wt-kurve blass", "data-rolle": "bahn" });
  punkt(dia, t, b.h, "wt-punkt orange", { r: 9, "data-rolle": "ball", "data-wert": String(runde(b.h, 6)) });
  // Energiebalken: 18 Bildpunkte je Joule
  const teile = [["Lage", lage, ""], ["Bewegung", bew, "aktiv"], ["innere", innen, "rot"]];
  for (const [i, [name, E, art]] of teile.entries()) {
    const x = 400 + 62 * i, h = 18 * E;
    svg.appendChild(svgEl("rect", { x, y: F(262 - h), width: 40, height: h.toFixed(3), class: `wt-balken ${art}`, "data-rolle": `energie-${name}`, "data-wert": String(runde(E, 6)) }));
    svg.appendChild(svgText(x + 20, 256 - h, num(E, 1), { class: "wt-klein" }));
    svg.appendChild(svgText(x + 20, 280, name, { class: "wt-klein" }));
  }
  svg.appendChild(svgEl("line", { x1: 392, x2: 574, y1: 262, y2: 262, class: "wt-achse" }));
  svg.appendChild(svgText(483, 40, "Energie in J", { class: "wt-text" }));
  svg.appendChild(svgText(483, 298, `zusammen immer ${num(E0, 2)} J`, { class: "wt-klein" }));
  zeige("ba-mount", svg);
  setzeHtml("ba-bilanz", `Lageenergie: m · g · h = 0,5 kg · 9,81 N/kg · ${num(b.h, 2)} m ≈ <span class="wc">${num(lage, 1)} J</span>, Bewegungsenergie <span class="wa">${num(bew, 1)} J</span>, innere Energie von Ball, Boden und Luft <span class="wg">${num(innen, 1)} J</span> mehr als zu Beginn<br>Summe: ${num(E0, 2)} J — zu jeder Zeit`);
  setzeText("ba-text", zurueck
    ? "Der Film läuft rückwärts: Der Ball springt immer höher, Boden und Luft kühlen dabei ab. Die Summe der Energie stimmt in jedem Augenblick — und doch hat das noch nie jemand gesehen."
    : b.ruht ? "Der Ball liegt still. Alle 9,81 J stecken jetzt als innere Energie in Ball, Boden und Luft: Sie sind ein wenig wärmer geworden."
    : b.n === 0 ? "Der Ball fällt zum ersten Mal. Lageenergie wird zu Bewegungsenergie." : `Nach dem ${b.n}. Aufprall sind noch ${prozent(b.E / E0, 0)} der mechanischen Energie übrig. Der Rest ist innere Energie und kommt nicht von selbst zurück.`);
}

// ================= 2. Zufall =================

const ANZAHLEN = [1, 2, 3, 4, 5, 10, 20, 50, 100];
const KASTEN = { b: 270, h: 200 };      // Bildpunkte; die Wand in der Mitte wird bei t = 0 weggezogen
// Teilchen fliegen geradeaus und prallen an den Wänden ab. Fester Startwert, und mehr Teilchen sind dieselben und neue dazu.
// Die Geschwindigkeiten sind weit gestreut (15 bis 165 Bildpunkte je Sekunde): Sonst liefen die Teilchen lange gemeinsam hin und her.
const TEILCHEN = (() => {
  const w = zufall(1865);
  return Array.from({ length: 100 }, () => {
    const richtung = 2 * Math.PI * w(), v = 15 + 150 * w();
    return { x: 8 + (KASTEN.b / 2 - 16) * w(), y: 8 + (KASTEN.h - 16) * w(), vx: v * Math.cos(richtung), vy: v * Math.sin(richtung) };
  });
})();
const spiegeln = (s, l) => { const p = ((s % (2 * l)) + 2 * l) % (2 * l); return p < l ? p : 2 * l - p; };
const ort = (p, t) => [8 + spiegeln(p.x - 8 + p.vx * t, KASTEN.b - 16), 8 + spiegeln(p.y - 8 + p.vy * t, KASTEN.h - 16)];
const links = (n, t) => TEILCHEN.slice(0, n).filter((p) => ort(p, t)[0] < KASTEN.b / 2).length;
function renderZufall() {
  const n = ANZAHLEN[reglerZahl("zu-n")], t = reglerZahl("zu-t");
  setzeText("zu-n-anzeige", `N = ${n}`); setzeText("zu-t-anzeige", `t = ${num(t)} s`);
  const svg = flaeche(600, 300, "Teilchen in einem Kasten mit zwei Hälften");
  const x0 = 24, y0 = 44;
  svg.appendChild(svgEl("rect", { x: x0, y: y0, width: KASTEN.b, height: KASTEN.h, class: "wt-feld" }));
  svg.appendChild(svgEl("line", { x1: x0 + KASTEN.b / 2, x2: x0 + KASTEN.b / 2, y1: y0, y2: y0 + KASTEN.h, class: t === 0 ? "wt-boden" : "wt-hilfe" }));
  for (const p of TEILCHEN.slice(0, n)) { const [x, y] = ort(p, t), li = x < KASTEN.b / 2; svg.appendChild(svgEl("circle", { cx: F(x0 + x), cy: F(y0 + y), r: 5, class: `wt-punkt ${li ? "blau" : "orange"}`, "data-rolle": "teilchen" })); }
  const nl = links(n, t);
  svg.appendChild(svgText(x0 + KASTEN.b / 4, y0 - 12, `links: ${nl}`, { class: "wt-blau-text" }));
  svg.appendChild(svgText(x0 + (3 * KASTEN.b) / 4, y0 - 12, `rechts: ${n - nl}`, { class: "wt-orange-text" }));
  svg.appendChild(svgText(x0 + KASTEN.b / 2, y0 + KASTEN.h + 20, t === 0 ? "Die Trennwand wird gleich entfernt." : "ohne Trennwand", { class: "wt-klein" }));
  const schritt = n <= 5 ? 1 : n / 5;
  const dia = diagramm(svg, { name: "links", x0: 352, y0: 44, b: 230, h: 200, xmin: 0, xmax: 60, ymax: n, ySchritt: schritt, yStellen: 0, xSchritt: 10, xStellen: 0, xName: "Zeit t in s", yName: "Teilchen links" });
  linienzug(dia, Array.from({ length: 121 }, (_, i) => [i / 2, links(n, i / 2)]), { class: "wt-kurve", fill: "none", "data-rolle": "verlauf" });
  linienzug(dia, [[0, n / 2], [60, n / 2]], { class: "wt-hilfe" });
  punkt(dia, t, nl, "wt-punkt orange", { "data-rolle": "stand" });
  zeige("zu-mount", svg);
  const moeglich = Math.pow(2, n), text = n <= 20 ? num(moeglich) : zehner(moeglich, 2);
  const gezaehlt = Array.from({ length: 101 }, (_, i) => 10 + i / 2).filter((x) => links(n, x) === n).length;
  setzeHtml("zu-bilanz", `Jedes Teilchen ist links oder rechts: 2<sup>${n}</sup> ${n <= 20 ? "=" : "≈"} <span class="wc">${text}</span> gleich wahrscheinliche Verteilungen.<br>Nur eine davon ist „alle links“: Wahrscheinlichkeit 1 : ${text}${n <= 10 ? ` ${zeichen(100 / moeglich, 2)} ${num(100 / moeglich, 2)} %` : ""}<br>Gezählt in der Kurve ab t = 10 s: an ${gezaehlt} von 101 Zeitpunkten sind alle links${gezaehlt ? `, das sind ${num((100 * gezaehlt) / 101, 1)} %` : ""}.`);
  setzeText("zu-text", t === 0 ? "Alle Teilchen sind links. Schiebe die Zeit weiter: Die Trennwand ist dann weg."
    : n <= 3 ? `Bei ${n === 1 ? "einem Teilchen" : `${n} Teilchen`} kommt „alle links“ immer wieder vor. Rückwärts sieht dieser Film genauso normal aus wie vorwärts.`
    : n <= 10 ? "Manchmal sind deutlich mehr als die Hälfte links, aber „alle links“ ist schon selten."
    : `Die Zahl links schwankt nur noch wenig um ${num(n / 2)}. Dass alle ${n} von selbst zurückkehren, ist nicht verboten — nur so unwahrscheinlich, dass es niemand erlebt.`);
}

// ================= 3. Thermische Maschinen =================

function renderMaschine() {
  const ma = MASCHINEN[Number(wahl("ma-m"))], E = reglerZahl("ma-e"), phi = reglerZahl("ma-p");
  setzeText("ma-e-anzeige", `${num(E)} kJ`); setzeText("ma-p-anzeige", `${phi}°`);
  const W = E * ma.eta, ab = E - W;
  const svg = flaeche(600, 330, "Kolbenmaschine zwischen heiß und kalt und ihr Energiefluss");
  // Kolben: Bei 0° steht er links; bis 180° treibt ihn der heiße Dampf nach rechts, danach schiebt das Schwungrad ihn zurück.
  const a = (phi * Math.PI) / 180, r = 32, cx = 290, cy = 165, kx = cx - r * Math.cos(a), ky = cy - r * Math.sin(a);
  const L = 100, px = kx - Math.sqrt(L * L - (ky - cy) ** 2), hin = phi < 180;
  svg.appendChild(svgEl("rect", { x: 40, y: 70, width: 100, height: 26, rx: 5, class: "wt-heiss" })); svg.appendChild(svgText(90, 88, "heiß", { class: "wt-text" }));
  svg.appendChild(svgEl("rect", { x: 40, y: 234, width: 100, height: 26, rx: 5, class: "wt-kalt" })); svg.appendChild(svgText(90, 252, "kalt", { class: "wt-text" }));
  svg.appendChild(svgEl("rect", { x: 50, y: 130, width: Math.max(0, px - 50).toFixed(2), height: 70, class: "wt-gas", fill: waermefarbe(hin ? 0.95 : 0.25), "data-rolle": "gas", "data-wert": String(runde(px - 50, 2)) }));
  svg.appendChild(svgEl("path", { d: "M 238 130 L 50 130 L 50 200 L 238 200", class: "wt-boden", fill: "none" }));
  svg.appendChild(svgEl("rect", { x: F(px), y: 131, width: 14, height: 68, class: "wt-metall", "data-rolle": "kolben" }));
  svg.appendChild(svgEl("circle", { cx, cy, r: r + 10, class: "wt-rahmen" }));
  svg.appendChild(svgEl("line", { x1: F(px + 14), x2: F(kx), y1: cy, y2: F(ky), class: "wt-boden" }));
  svg.appendChild(svgEl("circle", { cx: F(kx), cy: F(ky), r: 5, class: "wt-punkt orange", "data-rolle": "kurbel" }));
  if (hin) pfeil(svg, 90, 98, 90, 128, "orange", { "data-rolle": "einlass" }); else pfeil(svg, 90, 202, 90, 232, "rot", { "data-rolle": "auslass" });
  svg.appendChild(svgText(170, 292, hin ? "Der heiße Dampf schiebt den Kolben." : "Der Dampf geht hinaus und gibt Energie ab.", { class: "wt-klein" }));
  // Energiefluss: 100 Bildpunkte Höhe für die ganze zugeführte Energie
  const y = 90, hW = 100 * ma.eta, hA = 100 - hW;
  svg.appendChild(svgText(465, 40, "Energiefluss", { class: "wt-titel" }));
  svg.appendChild(svgEl("rect", { x: 366, y, width: 70, height: 100, class: "wt-band waerme", "data-rolle": "band-zu", "data-wert": String(E) }));
  svg.appendChild(svgEl("rect", { x: 436, y, width: 60, height: hW.toFixed(3), class: "wt-band arbeit", "data-rolle": "band-arbeit", "data-wert": String(runde(W, 6)) }));
  svg.appendChild(svgEl("rect", { x: 436, y: F(y + hW), width: 44, height: hA.toFixed(3), class: "wt-band abwaerme", "data-rolle": "band-ab", "data-wert": String(runde(ab, 6)) }));
  svg.appendChild(svgText(401, y - 12, `${num(E)} kJ`, { class: "wt-orange-text" })); svg.appendChild(svgText(396, y + 118, "zugeführt", { class: "wt-klein" }));
  svg.appendChild(svgText(501, y + 10, `Arbeit ${num(W, 1)} kJ`, { class: "wt-gruen-text", "text-anchor": "start", style: "font-size:11px" }));
  svg.appendChild(svgText(436, y + 118, `Abwärme ${num(ab, 1)} kJ`, { class: "wt-rot-text", "text-anchor": "start", style: "font-size:11px" }));
  svg.appendChild(svgText(465, 292, ma.kurz, { class: "wt-text" }));
  zeige("ma-mount", svg);
  setzeHtml("ma-bilanz", `Wirkungsgrad: η = ${bruch("W", "E<sub>zu</sub>")} = ${prozent(ma.eta, 0)}<br>Arbeit: W = η · E<sub>zu</sub> = ${num(ma.eta)} · ${num(E)} kJ = <span class="wa">${num(W, 1)} kJ</span>, Abwärme: ${num(E)} kJ − ${num(W, 1)} kJ = <span class="wg">${num(ab, 1)} kJ</span>`);
  setzeText("ma-text", `${ma.name[0].toUpperCase() + ma.name.slice(1)}: Von ${num(E)} kJ werden ${num(W, 1)} kJ zu Arbeit. ${ma.eta < 0.5 ? "Der größere Teil geht als Abwärme an die kalte Seite." : "Selbst hier geht mehr als ein Drittel als Abwärme an die kalte Seite."}`);
}

// ================= 4. Entropie =================

function renderEntropie() {
  const Th = reglerZahl("en-h"), Tk = reglerZahl("en-k"), E = reglerZahl("en-e"), zurueck = wahl("en-r") === "zurueck";
  setzeText("en-h-anzeige", kelvin(Th)); setzeText("en-k-anzeige", kelvin(Tk)); setzeText("en-e-anzeige", `E = ${num(E)} kJ`);
  const Sh = runde((E * 1000) / Th, 0), Sk = runde((E * 1000) / Tk, 0), dS = zurueck ? Sh - Sk : Sk - Sh;
  const svg = flaeche(600, 310, "Energie fließt vom heißen zum kalten Körper, die Entropie nimmt zu");
  svg.appendChild(svgEl("rect", { x: 40, y: 50, width: 130, height: 90, rx: 6, class: "wt-heiss" })); svg.appendChild(svgEl("rect", { x: 430, y: 50, width: 130, height: 90, rx: 6, class: "wt-kalt" }));
  svg.appendChild(svgText(105, 92, `${num(Th)} K`, { class: "wt-text" })); svg.appendChild(svgText(495, 92, `${num(Tk)} K`, { class: "wt-text" }));
  svg.appendChild(svgText(105, 110, "heiß", { class: "wt-klein" })); svg.appendChild(svgText(495, 110, "kalt", { class: "wt-klein" }));
  pfeil(svg, zurueck ? 420 : 180, 95, zurueck ? 180 : 420, 95, "orange", { "data-rolle": "energie", "data-wert": String(E) });
  svg.appendChild(svgText(300, 82, `Energie ${num(E)} kJ`, { class: "wt-orange-text" }));
  if (zurueck) svg.appendChild(svgText(300, 122, "von selbst: nie", { class: "wt-rot-text" }));
  // Entropiebalken: 0,08 Bildpunkte je J/K; höchstens 1000 kJ : 250 K = 4000 J/K
  const m = 0.08, y1 = 180, y2 = 222;
  const oben = zurueck ? ["vorher beim kalten Körper", Sk] : ["vorher beim heißen Körper", Sh], unten = zurueck ? ["danach beim heißen Körper", Sh] : ["danach beim kalten Körper", Sk];
  for (const [i, [name, S]] of [oben, unten].entries()) {
    const y = i ? y2 : y1;
    svg.appendChild(svgText(180, y + 15, name, { class: "wt-klein", "text-anchor": "end" }));
    svg.appendChild(svgEl("rect", { x: 188, y, width: (S * m).toFixed(3), height: 22, class: "wt-balken violett", "data-rolle": i ? "danach" : "vorher", "data-wert": String(S) }));
    svg.appendChild(svgText(194 + S * m, y + 15, `${num(S)} J/K`, { class: "wt-violett-text", "text-anchor": "start", style: "font-size:11px" }));
  }
  const xa = 188 + oben[1] * m, xb = 188 + unten[1] * m;
  svg.appendChild(svgEl("line", { x1: F(xa), x2: F(xa), y1: y1 - 4, y2: 262, class: "wt-hilfe" })); svg.appendChild(svgEl("line", { x1: F(xb), x2: F(xb), y1: y2 + 22, y2: 262, class: "wt-hilfe" }));
  svg.appendChild(svgText(Math.min(560, Math.max(260, (xa + xb) / 2)), 280, dS >= 0 ? `neu entstanden: ${num(dS)} J/K` : `müsste verschwinden: ${num(-dS)} J/K`, { class: dS >= 0 ? "wt-violett-text" : "wt-rot-text" }));
  zeige("en-mount", svg);
  setzeHtml("en-bilanz", `heißer Körper: S = ${bruch("E", "T")} = ${bruch(`${num(E * 1000)} J`, `${num(Th)} K`)} ${zeichen((E * 1000) / Th, 0)} <span class="wr">${num(Sh)} J/K</span> &nbsp; kalter Körper: S = ${bruch(`${num(E * 1000)} J`, `${num(Tk)} K`)} ${zeichen((E * 1000) / Tk, 0)} <span class="wr">${num(Sk)} J/K</span><br>`
    + (zurueck ? `Änderung: ${num(Sh)} − ${num(Sk)} = <span class="wg">${num(dS)} J/K</span>` : `Entropie entsteht: ${num(Sk)} − ${num(Sh)} = <strong>${num(dS)} J/K</strong>`));
  setzeText("en-text", zurueck ? `Dafür müssten ${num(-dS)} J/K Entropie verschwinden. Das kommt nie vor — auch wenn die Energiebilanz stimmen würde.`
    : `Die Energie ist vorher und nachher gleich, die Entropie nicht: Dieselben ${num(E)} kJ bringen beim kalten Körper mehr Entropie mit. Je größer der Temperaturunterschied, desto mehr entsteht.`);
}

// ================= 5. Der höchste Wirkungsgrad =================

const E_ZU = 1000;                     // kJ
function renderGrenze() {
  const Th = reglerZahl("gz-h"), Tk = reglerZahl("gz-k"), a = reglerZahl("gz-a") / 100;
  setzeText("gz-h-anzeige", kelvin(Th)); setzeText("gz-k-anzeige", kelvin(Tk)); setzeText("gz-a-anzeige", `${num(100 * a)} %`);
  const S = E_ZU / Th, neu = a * S, ab = Tk * (S + neu), W = E_ZU - ab, etaMax = 1 - Tk / Th;
  const svg = flaeche(600, 350, "Rechtecke aus Temperatur und Entropie");
  const dia = diagramm(svg, { name: "ts", x0: 60, y0: 36, b: 510, h: 250, xmin: 0, xmax: 4, ymax: 1500, ySchritt: 250, yStellen: 0, xSchritt: 0.5, xStellen: 1, xName: "Entropie S in kJ/K", yName: "Temperatur T in K" });
  const r = (x1, x2, y1, y2, attrs) => dia.g.appendChild(svgEl("rect", Object.assign({ x: F(dia.X(x1)), y: F(dia.Y(y2)), width: (dia.X(x2) - dia.X(x1)).toFixed(3), height: (dia.Y(y1) - dia.Y(y2)).toFixed(3) }, attrs)));
  const verlust = (Tk * neu) / S;      // Höhe des Streifens, um den die Arbeit kleiner ist als möglich
  r(0, S, 0, Tk, { class: "wt-band abwaerme", "data-rolle": "abwaerme" });
  r(0, S, Tk + verlust, Th, { class: "wt-band arbeit", "data-rolle": "arbeit" });
  if (a > 0) { r(0, S, Tk, Tk + verlust, { class: "wt-balken grau", "data-rolle": "entgangen" }); r(S, S + neu, 0, Tk, { class: "wt-band abwaerme", stroke: "#b3261e", "stroke-dasharray": "4 3", "data-rolle": "zusatz" }); }
  svg.appendChild(svgEl("rect", { x: F(dia.X(0)), y: F(dia.Y(Th)), width: F(dia.X(S) - dia.X(0)), height: F(dia.Y(0) - dia.Y(Th)), class: "wt-rahmen", "data-rolle": "zugefuehrt" }));
  const xt = dia.X(S + neu) + 12;
  svg.appendChild(svgText(xt, Math.min(dia.Y((Th + Tk + verlust) / 2), dia.Y(Tk) - 30), `Arbeit ${num(W, 0)} kJ`, { class: "wt-gruen-text", "text-anchor": "start" }));
  if (a > 0) svg.appendChild(svgText(xt, dia.Y(Tk) - 8, `entgangen ${num(Tk * neu, 0)} kJ`, { class: "wt-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(xt, dia.Y(Tk / 2) + 4, `Abwärme ${num(ab, 0)} kJ`, { class: "wt-rot-text", "text-anchor": "start" }));
  zeige("gz-mount", svg);
  setzeHtml("gz-bilanz", `mitgebracht: S = ${bruch("1000 kJ", `${num(Th)} K`)} ${zeichen(S, 3)} <span class="wr">${num(S, 3)} kJ/K</span>${a > 0 ? `, dazu in der Maschine entstanden: ${num(neu, 3)} kJ/K` : ""}<br>Diese Entropie muss mit der Abwärme hinaus: E<sub>ab</sub> = T<sub>k</sub> · S = ${num(Tk)} K · ${num(S + neu, 3)} kJ/K ${zeichen(ab, 0)} <span class="wg">${num(ab, 0)} kJ</span>, Arbeit: 1000 kJ − ${num(ab, 0)} kJ = <span class="wa">${num(W, 0)} kJ</span><br>η = ${prozent(W / E_ZU)}; höchstens möglich: η<sub>max</sub> = 1 − ${bruch(`${num(Tk)} K`, `${num(Th)} K`)} ${zeichen(100 * etaMax, 1)} <strong>${prozent(etaMax)}</strong>`);
  setzeText("gz-text", a > 0 ? `Reibung, Wirbel und schneller Wärmeübergang erzeugen zusätzliche Entropie. Auch sie muss mit Abwärme hinaus — deshalb bleiben ${num(W, 0)} kJ statt ${num(E_ZU * etaMax, 0)} kJ.`
    : `Die Maschine ist so gut, wie es die Natur erlaubt: Es entsteht keine neue Entropie. Trotzdem müssen ${num(ab, 0)} kJ als Abwärme hinaus, um die mitgebrachte Entropie loszuwerden.`);
}

// ================= 6. Stirlingmotor (optional) =================

const TK_ST = 300;                     // K; bei 2 l und 300 K hat das Gas 1 bar
const druck = (T, V) => (T / 300) * (2 / V);
// Zustand bei Phase φ (0 … 360°): 1 ausdehnen (heiß), 2 abkühlen, 3 zusammendrücken (kalt), 4 aufheizen — je 90°
function stirling(phi, Th) {
  const i = Math.min(3, Math.floor(phi / 90)), s = (phi - 90 * i) / 90;
  const V = [1 + s, 2, 2 - s, 1][i], T = [Th, Th + (TK_ST - Th) * s, TK_ST, TK_ST + (Th - TK_ST) * s][i];
  // Der Verdränger ist 1 l lang; links von ihm ist es heiß, rechts kalt. `heiss` ist das Volumen auf der heißen Seite.
  const heiss = [V, 2 * (1 - s), 0, s][i];
  return { i, V, T, heiss, p: druck(T, V) };
}
// Fläche der Schleife in bar · l, in 2000 Streifen gezählt; 1 bar · l = 100 J
function schleife(Th) {
  let A = 0;
  for (let k = 0; k < 2000; k++) { const V = 1 + (k + 0.5) / 2000; A += (druck(Th, V) - druck(TK_ST, V)) / 2000; }
  return A;
}
const SCHRITTE = ["Das heiße Gas dehnt sich aus und schiebt den Arbeitskolben hinaus.", "Der Verdränger schiebt das Gas auf die kalte Seite. Der Druck sinkt.", "Das kalte Gas wird zusammengedrückt. Das kostet weniger Arbeit, weil der Druck kleiner ist.", "Der Verdränger schiebt das Gas auf die heiße Seite. Der Druck steigt."];
function renderStirling() {
  const phi = reglerZahl("sm-p"), Th = reglerZahl("sm-h"), z = stirling(phi, Th), W = schleife(Th) * 100;
  setzeText("sm-p-anzeige", `${phi}°`); setzeText("sm-h-anzeige", kelvin(Th));
  const svg = flaeche(600, 310, "Stirlingmotor und Druck-Volumen-Diagramm");
  const l = 60, x0 = 40, y0 = 110, h = 80, xv = x0 + z.heiss * l, xp = x0 + (z.V + 1) * l;      // 60 Bildpunkte je Liter
  svg.appendChild(svgEl("rect", { x: x0 - 14, y: y0 - 6, width: 14, height: h + 12, class: "wt-heiss" }));
  svg.appendChild(svgEl("rect", { x: x0, y: y0, width: F(z.heiss * l), height: h, class: "wt-gas", fill: waermefarbe(0.95), "data-rolle": "gas-heiss", "data-wert": String(runde(z.heiss, 6)) }));
  svg.appendChild(svgEl("rect", { x: F(xv + l), y: y0, width: F((z.V - z.heiss) * l), height: h, class: "wt-gas", fill: waermefarbe(0.05), "data-rolle": "gas-kalt", "data-wert": String(runde(z.V - z.heiss, 6)) }));
  svg.appendChild(svgEl("rect", { x: F(xv), y: y0 + 4, width: l, height: h - 8, class: "wt-koerper grau", "data-rolle": "verdraenger" }));
  svg.appendChild(svgText(xv + l / 2, y0 + 44, "Verdränger", { class: "wt-klein", style: "font-size:10px" }));
  svg.appendChild(svgEl("rect", { x: F(xp), y: y0 + 1, width: 12, height: h - 2, class: "wt-metall", "data-rolle": "arbeitskolben" }));
  svg.appendChild(svgEl("line", { x1: F(xp + 12), x2: F(xp + 40), y1: y0 + h / 2, y2: y0 + h / 2, class: "wt-boden" }));
  svg.appendChild(svgEl("path", { d: `M ${x0 + 3 * l + 16} ${y0} L ${x0} ${y0} L ${x0} ${y0 + h} L ${x0 + 3 * l + 16} ${y0 + h}`, class: "wt-boden", fill: "none" }));
  svg.appendChild(svgText(x0 + 30, y0 - 14, "heiße Seite", { class: "wt-orange-text" })); svg.appendChild(svgText(x0 + 160, y0 - 14, "kalte Seite", { class: "wt-blau-text" }));
  svg.appendChild(svgText(150, y0 + h + 30, `Schritt ${z.i + 1} von 4`, { class: "wt-text" }));
  svg.appendChild(svgText(150, y0 + h + 48, `V = ${num(z.V, 2)} l, T = ${num(z.T, 0)} K`, { class: "wt-klein" }));
  const dia = diagramm(svg, { name: "pv", x0: 340, y0: 40, b: 240, h: 210, xmin: 0.8, xmax: 2.2, ymax: 6, ySchritt: 1, yStellen: 0, xSchritt: 0.2, xStellen: 1, xName: "Volumen V in l", yName: "Druck p in bar" });
  const hin = Array.from({ length: 41 }, (_, i) => 1 + i / 40), pts = [...hin.map((V) => [V, druck(Th, V)]), ...hin.slice().reverse().map((V) => [V, druck(TK_ST, V)]), [1, druck(Th, 1)]];
  linienzug(dia, pts, { class: "wt-flaeche", "data-rolle": "schleife" });
  punkt(dia, z.V, z.p, "wt-punkt orange", { "data-rolle": "zustand" });
  zeige("sm-mount", svg);
  setzeHtml("sm-bilanz", `Druck jetzt: p ≈ <span class="wb">${num(z.p, 2)} bar</span> bei ${num(z.V, 2)} l und ${num(z.T, 0)} K<br>Arbeit in einem Umlauf = Fläche der Schleife ≈ ${num(schleife(Th), 2)} bar · l ≈ <span class="wa">${num(W, 0)} J</span> &nbsp; (1 bar · l = 100 J)`);
  setzeText("sm-text", `${SCHRITTE[z.i]} Bei höherer Temperatur der heißen Seite wird die Schleife höher und die Arbeit größer.`);
}

// ================= 7. Kühlschrank und Wärmepumpe (optional) =================

const GUETE = 0.45;                    // eine übliche Anlage erreicht rund 45 % der größtmöglichen Leistungszahl
function renderPumpe() {
  const heizt = wahl("wp-a") === "pumpe", Th = reglerZahl("wp-h"), Tk = reglerZahl("wp-k");
  setzeText("wp-h-anzeige", kelvin(Th)); setzeText("wp-k-anzeige", kelvin(Tk));
  const max = Th / (Th - Tk), eps = GUETE * max, warm = eps, kalt = eps - 1;      // je 1 kWh elektrischer Energie
  const svg = flaeche(600, 320, "Energiefluss einer Wärmepumpe");
  const m = 24;                        // Bildpunkte je kWh
  const yo = 150 - (warm * m) / 2;
  svg.appendChild(svgEl("rect", { x: 30, y: F(yo + m), width: 210, height: (kalt * m).toFixed(3), class: "wt-band umwelt", "data-rolle": "band-kalt", "data-wert": String(runde(kalt, 6)) }));
  svg.appendChild(svgEl("rect", { x: 170, y: F(yo), width: 70, height: m, class: "wt-band arbeit", "data-rolle": "band-strom", "data-wert": "1" }));
  svg.appendChild(svgEl("rect", { x: 330, y: F(yo), width: 200, height: (warm * m).toFixed(3), class: "wt-band waerme", "data-rolle": "band-warm", "data-wert": String(runde(warm, 6)) }));
  // Pfeile in den Bändern: Alle zeigen dorthin, wohin von selbst nichts fließt — vom Kalten zum Warmen.
  for (const [x1, x2, y, farbe, rolle] of [[60, 140, yo + m + (kalt * m) / 2, "blau", "pfeil-kalt"], [178, 226, yo + m / 2, "gruen", "pfeil-strom"], [390, 480, yo + (warm * m) / 2, "orange", "pfeil-warm"]]) pfeil(svg, x1, y, x2, y, farbe, { "data-rolle": rolle });
  svg.appendChild(svgEl("rect", { x: 240, y: F(yo - 8), width: 90, height: F(warm * m + 16), rx: 8, class: "wt-koerper grau" }));
  svg.appendChild(svgText(285, 154, heizt ? "Wärmepumpe" : "Kühlschrank", { class: "wt-text", style: "font-size:11px" }));
  svg.appendChild(svgText(170, yo - 10, "elektrisch 1 kWh", { class: "wt-gruen-text", "text-anchor": "middle" }));
  svg.appendChild(svgText(30, yo + warm * m + 18, `${heizt ? "aus der Umgebung" : "aus dem Innenraum"}: ${num(kalt, 2)} kWh`, { class: "wt-blau-text", "text-anchor": "start" }));
  svg.appendChild(svgText(340, yo + warm * m + 18, `${heizt ? "an die Heizung" : "an die Küche"}: ${num(warm, 2)} kWh`, { class: "wt-orange-text", "text-anchor": "start" }));
  svg.appendChild(svgText(100, 306, `kalte Seite ${num(Tk)} K`, { class: "wt-blau-text" })); svg.appendChild(svgText(430, 306, `warme Seite ${num(Th)} K`, { class: "wt-orange-text" }));
  zeige("wp-mount", svg);
  setzeHtml("wp-bilanz", `höchstens möglich: ${bruch("T<sub>h</sub>", "T<sub>h</sub> − T<sub>k</sub>")} = ${bruch(`${num(Th)} K`, `${num(Th - Tk)} K`)} ${zeichen(max, 2)} ${num(max, 2)}<br>übliche Anlage, 45 % davon: Leistungszahl ≈ <strong>${num(eps, 2)}</strong><br>Auf der warmen Seite kommen <span class="wb">${num(warm, 2)} kWh</span> an: <span class="wa">1 kWh</span> vom Antrieb und <span class="wc">${num(kalt, 2)} kWh</span> von der kalten Seite.`);
  setzeText("wp-text", heizt ? `Je kleiner der Temperaturunterschied, desto besser: Eine Fußbodenheizung mit 35 °C braucht weniger Strom als alte Heizkörper mit 60 °C.`
    : `Der Kühlschrank holt ${num(kalt, 2)} kWh aus dem Innenraum und gibt ${num(warm, 2)} kWh hinten an die Küche ab. Bei offener Tür wird die Küche also wärmer, nicht kälter.`);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-irreversibel": {
    q: "Ein rückwärts laufender Film zeigt, wie eine Pfütze zu einem Eiswürfel wird, während das warme Zimmer noch wärmer wird. Warum kommt das nicht vor?",
    options: ["Weil dabei Energie aus dem Nichts entstünde.", "Weil Eis keine Energie abgeben kann.", "Die Energiebilanz könnte stimmen — aber von selbst fließt Energie nur vom Warmen zum Kalten.", "Weil Schmelzen immer mehr Energie braucht als Erstarren."],
    correct: 2,
    explain: "Beim Gefrieren gäbe die Pfütze Energie an das Zimmer ab, die Summe bliebe gleich. Verboten ist es trotzdem: Der Vorgang ist unumkehrbar. Mit einer Maschine, die Energie von außen bekommt, geht es — das ist ein Gefrierschrank.",
  },
  "quiz-zufall": {
    q: "Wie wahrscheinlich ist es, dass 10 Teilchen zu einem bestimmten Zeitpunkt alle in der linken Hälfte sind?",
    options: ["1 : 1024", "1 : 10", "1 : 20", "1 : 100"],
    correct: 0,
    explain: "Jedes Teilchen ist mit der Wahrscheinlichkeit 1/2 links, unabhängig von den anderen: 1/2 hoch 10 = 1/1024. In einem Glas Luft sind nicht 10, sondern mehr als 10²¹ Teilchen.",
  },
  "quiz-maschinen": {
    q: "Ein Motor nimmt 800 kJ auf und verrichtet 240 kJ Arbeit. Was stimmt?",
    options: ["Wirkungsgrad 30 %, 240 kJ Abwärme", "Wirkungsgrad 24 %, 800 kJ Abwärme", "Wirkungsgrad 70 %, 560 kJ Abwärme", "Wirkungsgrad 30 %, 560 kJ Abwärme"],
    correct: 3,
    explain: "η = 240 : 800 = 0,30. Die Energie bleibt erhalten: 800 kJ − 240 kJ = 560 kJ gehen als Abwärme an die Umgebung.",
  },
  "quiz-entropie": {
    q: "Eine heiße Tasse Tee kühlt im Zimmer ab. Was geschieht mit der Entropie?",
    options: ["Sie bleibt gleich, denn die Energie bleibt gleich.", "Die des Tees nimmt ab, die des Zimmers nimmt stärker zu.", "Sie nimmt im Tee und im Zimmer ab.", "Die des Tees nimmt zu, weil er unordentlicher wird."],
    correct: 1,
    explain: "Der Tee gibt mit der Energie E die Entropie E : T ab. Das Zimmer nimmt dieselbe Energie bei kleinerer Temperatur auf, also mehr Entropie. Einzelne Körper können Entropie abgeben, insgesamt nimmt sie zu.",
  },
  "quiz-grenze": {
    q: "Eine Turbine arbeitet zwischen 600 K und 300 K. Ein Erfinder verspricht 60 % Wirkungsgrad. Was sagst du?",
    options: ["Unmöglich: Mehr als 50 % lässt die Natur bei diesen Temperaturen nicht zu.", "Möglich, wenn man alle Reibung vermeidet.", "Möglich, denn 60 % ist weniger als 100 %.", "Unmöglich, weil jede Maschine höchstens 45 % schafft."],
    correct: 0,
    explain: "η_max = 1 − 300 : 600 = 50 %. Das gilt schon für die beste denkbare Maschine ohne Reibung. Wer mehr will, braucht eine heißere heiße Seite.",
  },
  "quiz-stirling": {
    q: "Warum bleibt beim Stirlingmotor in jedem Umlauf Arbeit übrig?",
    options: ["Weil das Gas bei jedem Umlauf mehr wird.", "Weil der Verdränger zusätzlich Arbeit liefert.", "Weil sich das Gas heiß mit großem Druck ausdehnt und kalt mit kleinem Druck zusammengedrückt wird.", "Weil das Gas beim Zusammendrücken verbrennt."],
    correct: 2,
    explain: "Bei gleichem Weg des Kolbens ist die Kraft beim Ausdehnen größer als beim Zusammendrücken. Der Unterschied ist die Fläche der Schleife im p-V-Diagramm.",
  },
  "quiz-waermepumpe": {
    q: "Eine Wärmepumpe liefert 4 kWh an die Heizung und braucht dafür 1 kWh elektrische Energie. Woher kommen die anderen 3 kWh?",
    options: ["Sie entstehen im Kompressor.", "Aus der kalten Umgebung: Luft, Erde oder Grundwasser.", "Aus dem Heizkörper, der dadurch kälter wird.", "Der Zähler misst falsch, mehr als 100 % gibt es nicht."],
    correct: 1,
    explain: "Energie wird nicht erzeugt, sondern gehoben: von kalt nach warm. Dafür braucht die Pumpe Antrieb. Auch Luft mit 0 °C hat innere Energie, die sie abgeben kann.",
  },
});

// ================= Verdrahtung =================

const an = (ids, f) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, f); f(); };
an(["ba-k", "ba-f", "ba-t"], renderBall);
an(["zu-n", "zu-t"], renderZufall);
an(["ma-m", "ma-e", "ma-p"], renderMaschine);
an(["en-h", "en-k", "en-e", "en-r"], renderEntropie);
an(["gz-h", "gz-k", "gz-a"], renderGrenze);
an(["sm-p", "sm-h"], renderStirling);
an(["wp-a", "wp-h", "wp-k"], renderPumpe);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
