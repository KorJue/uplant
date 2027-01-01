// Seite 1 „Energie wird übertragen“ der Einheit „Wärmetransporte und ihre Beeinflussung“ (Physik, Klasse 10; TF 8, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Drei Wege: Leitung, Konvektion, Strahlung; Energiestrom P = E : t. Gezeigt wird ein gleichbleibender Zustand (die Enden
//      bleiben heiß und kalt) — nur dann ist P fest und E = P · t gilt zu jeder Zeit.
//   2. Leitung durch eine Wand: P = λ · A · ΔT : d, gleichmäßiger Temperaturabfall; der U-Wert als Zusammenfassung
//   3. Strahlung: wächst mit der vierten Potenz der Kelvin-Temperatur, Werte aus der Kurve; Rettungsdecke
//   4. Spezifische Wärmekapazität: E = c · m · ΔT (die Zahl 4,19 aus der Klasse 8 bekommt ihren Namen)
//   5. Mischen: zwei gleich große Flächen c · m · ΔT — die abgegebene Energie ist die aufgenommene
//   6. Thermoskanne: alle drei Wege unterbrechen; der Energiestrom wird mit dem Temperaturunterschied kleiner
//   7. Kühlen: thermischer Widerstand R = ΔT : P klein statt groß, Gleichgewicht aus hinein und hinaus, Prozessor mit drei Kühlungen
//   8. Mayer und Joule (optional): mechanische Energie erwärmt Wasser
// Kühlschrank und Wärmepumpe stehen im Buch in diesem Kapitel, hier auf Seite 2: Ohne Entropie bleibt offen, warum sie Antrieb brauchen.
// Die Übungsaufgaben stehen in energietransport-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=2";
import { runde, bruch, diagramm, linienzug, punkt, pfeil, waermefarbe, KELVIN, G, LAMBDA, WKAP, strahlung } from "./gemeinsam.js?v=2";
import { AUFGABEN } from "./energietransport-aufgaben.js?v=3";

const F = (x) => Number(x).toFixed(2);
const grad = (x, st = 1) => `${num(x, st)} °C`;

// ================= 1. Drei Wege =================

// P in W. Der Stahlstab (4 cm² dick, 20 cm lang, 60 K Unterschied) leitet nach Abschnitt 2 genau 50 · 0,0004 · 60 : 0,2 = 6 W.
const WEGE = {
  leitung: { P: 6, titel: "Wärmeleitung in einem Stahlstab", was: "Die Teilchen des Stabs bleiben an ihrem Platz. Am heißen Ende schwingen sie stärker und stoßen ihre Nachbarn an: Die Energie wandert von Teilchen zu Teilchen, der Stoff nicht." },
  konvektion: { P: 1200, titel: "Konvektion über einem Heizkörper", was: "Die Luft über dem Heizkörper wird warm, dehnt sich aus, wird leichter als die Luft daneben und steigt auf. Sie nimmt ihre Energie mit, gibt sie im Zimmer ab, sinkt und strömt zurück." },
  strahlung: { P: 1000, titel: "Wärmestrahlung der Sonne auf 1 m²", was: "Zwischen Sonne und Erde ist fast nichts: Weder stoßen Teilchen einander an, noch strömt etwas. Die Energie kommt mit der Strahlung — mit Licht und unsichtbarem Infrarot." },
};
function energieText(P, t) {
  const E = P * t;
  return E >= 1000 ? `${num(E)} J = ${num(E / 1000, 2)} kJ` : `${num(E)} J`;
}
function renderWege() {
  const w = wahl("wg-w"), t = reglerZahl("wg-t"), v = WEGE[w];
  setzeText("wg-t-anzeige", `t = ${t} s`);
  const svg = flaeche(600, 250, v.titel);
  svg.appendChild(svgText(300, 22, v.titel, { class: "wt-titel" }));
  if (w === "leitung") {
    // 13 Teilchen im Stab von 150 bis 450; links 80 °C, rechts 20 °C, dazwischen gleichmäßig.
    svg.appendChild(svgEl("rect", { x: 40, y: 70, width: 100, height: 120, rx: 6, class: "wt-heiss" }));
    svg.appendChild(svgEl("rect", { x: 460, y: 70, width: 100, height: 120, rx: 6, class: "wt-kalt" }));
    svg.appendChild(svgText(90, 126, "80 °C", { class: "wt-text" })); svg.appendChild(svgText(90, 144, "Wasserbad", { class: "wt-klein" }));
    svg.appendChild(svgText(510, 126, "20 °C", { class: "wt-text" })); svg.appendChild(svgText(510, 144, "Wasserbad", { class: "wt-klein" }));
    svg.appendChild(svgEl("rect", { x: 140, y: 108, width: 320, height: 44, class: "wt-metall", "fill-opacity": 0.35 }));
    for (let i = 0; i < 13; i++) {
      const x = 156 + 24 * i, T = 80 - 60 * (i / 12), A = 1 + 6 * ((T - 20) / 60);
      svg.appendChild(svgEl("circle", { cx: F(x), cy: 130, r: F(4.5 + A), class: "wt-schwingung", stroke: waermefarbe((T - 20) / 60) }));
      svg.appendChild(svgEl("circle", { cx: F(x + A * Math.sin(0.9 * t + 1.9 * i)), cy: 130, r: 4.5, class: "wt-teilchen", fill: waermefarbe((T - 20) / 60), "data-rolle": "teilchen", "data-ruhe": String(x), "data-wert": String(runde(T, 3)) }));
    }
    // Energiepakete laufen von heiß nach kalt über die Teilchen hinweg.
    for (let k = 0; k < 4; k++) {
      const s = (k * 80 + 6 * t) % 320;
      pfeil(svg, 140 + s * (290 / 320), 92, 140 + s * (290 / 320) + 30, 92, "orange", { "data-rolle": "energie", "data-wert": String(s) });
    }
    svg.appendChild(svgText(300, 80, "Energie", { class: "wt-orange-text" }));
    svg.appendChild(svgText(300, 176, "Die Teilchen schwingen um ihren Platz.", { class: "wt-klein" }));
  } else if (w === "konvektion") {
    svg.appendChild(svgEl("rect", { x: 110, y: 40, width: 380, height: 170, rx: 4, class: "wt-feld" }));
    svg.appendChild(svgEl("rect", { x: 122, y: 142, width: 26, height: 56, rx: 3, class: "wt-heiss" }));
    svg.appendChild(svgText(135, 226, "Heizkörper", { class: "wt-klein" }));
    svg.appendChild(svgText(465, 226, "Fenster", { class: "wt-klein" }));
    svg.appendChild(svgEl("rect", { x: 480, y: 70, width: 10, height: 90, class: "wt-kalt" }));
    // Rundlauf 170 → oben → 440 → unten; Umfang 2 · (270 + 110) = 760. Warm beim Aufsteigen, abgekühlt beim Sinken.
    const ort = (s) => (s < 110 ? [170, 190 - s] : s < 380 ? [170 + s - 110, 80] : s < 490 ? [440, 80 + s - 380] : [440 - (s - 490), 190]);
    const warm = (s) => (s < 110 ? 0.55 + 0.45 * (s / 110) : s < 380 ? 1 - 0.55 * ((s - 110) / 270) : s < 490 ? 0.45 - 0.3 * ((s - 380) / 110) : 0.15 + 0.4 * ((s - 490) / 270));
    for (let k = 0; k < 16; k++) {
      const s = (k * 47.5 + 7 * t) % 760, [x, y] = ort(s);
      svg.appendChild(svgEl("circle", { cx: F(x), cy: F(y), r: 8, class: "wt-teilchen", fill: waermefarbe(warm(s)), "data-rolle": "luft", "data-wert": String(runde(s, 3)) }));
    }
    pfeil(svg, 200, 160, 200, 112, "rot"); pfeil(svg, 410, 112, 410, 160, "blau");
    svg.appendChild(svgText(212, 140, "warme Luft steigt", { class: "wt-klein", "text-anchor": "start" }));
    svg.appendChild(svgText(398, 140, "kühle Luft sinkt", { class: "wt-klein", "text-anchor": "end" }));
  } else {
    svg.appendChild(svgEl("rect", { x: 30, y: 40, width: 540, height: 170, rx: 8, class: "wt-nacht" }));
    svg.appendChild(svgEl("path", { d: "M 30 60 A 70 70 0 0 1 30 190 Z", class: "wt-sonne" }));
    svg.appendChild(svgText(62, 230, "Sonne", { class: "wt-klein" }));
    svg.appendChild(svgEl("circle", { cx: 520, cy: 125, r: 22, class: "wt-wasser" }));
    svg.appendChild(svgText(520, 230, "Erde", { class: "wt-klein" }));
    svg.appendChild(svgText(300, 62, "dazwischen: fast leerer Raum", { class: "wt-nacht-text" }));
    // Wellenpakete laufen mit gleichem Abstand nach rechts.
    for (let k = 0; k < 5; k++) for (const y of [100, 125, 150]) {
      const s = (k * 72 + 7 * t) % 360, x0 = 105 + s;
      const pts = Array.from({ length: 13 }, (_, i) => `${i ? "L" : "M"} ${F(x0 + i * 2.5)} ${F(y + 5 * Math.sin((i * Math.PI) / 3))}`).join(" ");
      if (y === 125) svg.appendChild(svgEl("path", { d: pts, fill: "none", stroke: "#f5c518", "stroke-width": 2, "data-rolle": "welle", "data-wert": String(runde(s, 3)) }));
      else svg.appendChild(svgEl("path", { d: pts, fill: "none", stroke: "#f5c518", "stroke-width": 2 }));
    }
  }
  svg.appendChild(svgText(300, 246, "Das Tempo im Bild ist nicht maßstäblich.", { class: "wt-klein" }));
  zeige("wg-mount", svg);
  setzeHtml("wg-bilanz", `Energiestrom: P = ${num(v.P)} W, das sind ${num(v.P)} J in jeder Sekunde.<br>In t = ${t} s übertragen: E = P · t = ${num(v.P)} W · ${t} s = <span class="wb">${energieText(v.P, t)}</span>`);
  setzeText("wg-text", `${v.was} Hier sind es ${num(v.P)} J je Sekunde, immer vom Heißen zum Kalten.`);
}

// ================= 2. Leitung durch eine Wand =================

const WANDSTOFFE = ["Beton", "Ziegel", "Holz", "Mineralwolle"];
const T_INNEN = 20;
// Die Achse der Balken springt nur auf diesen Stufen — sonst ginge das Wachsen der Balken im Neuskalieren unter.
const STUFEN_P = [50, 100, 200, 500, 1000, 1500];
function renderWand() {
  const stoff = wahl("wd-s"), d = reglerZahl("wd-d"), Ta = reglerZahl("wd-a"), dT = T_INNEN - Ta, lam = LAMBDA[stoff];
  setzeText("wd-d-anzeige", `d = ${num(d)} cm`); setzeText("wd-a-anzeige", grad(Ta, 0));
  const P = (l) => (l * dT) / (d / 100);
  const svg = flaeche(600, 420, "Querschnitt durch eine Wand mit Temperaturverlauf");
  const dia = diagramm(svg, { name: "wand", x0: 60, y0: 40, b: 500, h: 170, xmin: 0, xmax: 1, ymin: -20, ymax: 25, ySchritt: 5, yStellen: 0, xName: "", yName: "Temperatur ϑ in °C" });
  // 1 cm Wand sind 6 Bildpunkte; die Innenseite der Wand steht fest.
  const xi = 230, xa = xi + 6 * d;
  svg.appendChild(svgEl("rect", { x: xi, y: 36, width: F(xa - xi), height: 174, class: "wt-wand", "fill-opacity": 0.6, "data-rolle": "wand", "data-wert": String(d) }));
  svg.appendChild(svgEl("path", { d: `M 60 ${F(dia.Y(T_INNEN))} L ${xi} ${F(dia.Y(T_INNEN))} L ${F(xa)} ${F(dia.Y(Ta))} L 560 ${F(dia.Y(Ta))}`, class: "wt-kurve", "data-rolle": "verlauf" }));
  for (const x of [xi, xa]) svg.appendChild(svgEl("circle", { cx: F(x), cy: F(dia.Y(x === xi ? T_INNEN : Ta)), r: 4.5, class: "wt-punkt blau" }));
  svg.appendChild(svgText(145, 228, "innen", { class: "wt-text" }));
  svg.appendChild(svgText((xi + xa) / 2, 228, stoff, { class: "wt-text" }));
  svg.appendChild(svgText(Math.max(530, xa + 42), 228, "außen", { class: "wt-text" }));
  pfeil(svg, 100, 196, 200, 196, "orange"); svg.appendChild(svgText(150, 188, "Energie", { class: "wt-orange-text" }));
  // Balken: derselbe Aufbau mit den vier Stoffen
  const max = STUFEN_P.find((s) => s >= P(LAMBDA.Beton) - 1e-9);
  svg.appendChild(svgText(60, 262, "Energiestrom durch 1 m² bei gleicher Dicke, in W", { class: "wt-klein", "text-anchor": "start" }));
  for (const [i, s] of WANDSTOFFE.entries()) {
    const y = 272 + 26 * i, L = (P(LAMBDA[s]) / max) * 330;
    svg.appendChild(svgText(150, y + 13, s, { class: s === stoff ? "wt-text" : "wt-klein", "text-anchor": "end" }));
    svg.appendChild(svgEl("rect", { x: 158, y, width: L.toFixed(3), height: 17, class: `wt-balken ${s === stoff ? "orange" : "grau"}`, "data-rolle": `strom-${s}`, "data-wert": String(runde(P(LAMBDA[s]), 6)) }));
    svg.appendChild(svgText(164 + L, y + 13, num(P(LAMBDA[s]), P(LAMBDA[s]) < 10 ? 2 : 1), { class: "wt-klein", "text-anchor": "start" }));
  }
  svg.appendChild(svgEl("line", { x1: 158, x2: 488, y1: 380, y2: 380, class: "wt-achse", "data-rolle": "achse-p", "data-wert": String(max) }));
  for (const k of [0, 0.5, 1]) { svg.appendChild(svgEl("line", { x1: 158 + 330 * k, x2: 158 + 330 * k, y1: 376, y2: 384, class: "wt-achse" })); svg.appendChild(svgText(158 + 330 * k, 398, num(max * k), { class: "wt-achsentext" })); }
  zeige("wd-mount", svg);
  setzeHtml("wd-bilanz", `P = λ · A · ${bruch("ΔT", "d")} = ${num(lam)} W/(m·K) · 1 m² · ${bruch(`${num(dT)} K`, `${num(d / 100)} m`)} ${zeichen(P(lam), 2)} <span class="wb">${num(P(lam), 2)} W</span><br>In der Wand fällt die Temperatur gleichmäßig: um ${num(dT)} K auf ${num(d)} cm, also ${zeichen(dT / d, 2) === "=" ? "" : "etwa "}${num(dT / d, 2)} K je Zentimeter.`);
  const wolle = (d * LAMBDA.Mineralwolle) / lam;
  setzeText("wd-text", stoff === "Mineralwolle"
    ? `Mineralwolle hält viel Luft fest, die nicht strömen kann, und ruhende Luft leitet sehr schlecht. Durch Beton derselben Dicke flösse ${num(LAMBDA.Beton / lam, 0)}-mal so viel Energie.`
    : `Schon ${num(wolle, 1)} cm Mineralwolle dämmen so gut wie ${num(d)} cm ${stoff}. Doppelt so dick heißt halb so viel Energie, doppelter Temperaturunterschied heißt doppelt so viel.`);
}

// ================= 3. Strahlung =================

const A_PERSON = 1.8;                 // m², typische Körperoberfläche
const P_RUHE = 100;                   // W, was ein Mensch in Ruhe etwa an Wärme erzeugt
const DURCH = 0.1;                    // die Folie lässt in beide Richtungen nur ein Zehntel durch
const strahl = (c) => runde(strahlung(c), 0);      // so steht es da, und damit wird gerechnet
function renderStrahlung() {
  const To = reglerZahl("st-o"), Tu = reglerZahl("st-u"), decke = wahl("st-d") === "mit";
  setzeText("st-o-anzeige", grad(To, 0)); setzeText("st-u-anzeige", grad(Tu, 0));
  const ab = strahl(To), auf = strahl(Tu), k = decke ? DURCH : 1, netto = runde((ab - auf) * k, 1), P = runde(netto * A_PERSON, 2);
  const svg = flaeche(600, 330, "Strahlung einer Person und Kurve der Strahlung über der Temperatur");
  // Person als einfache Figur; die Folie ist die goldene Linie rundherum.
  svg.appendChild(svgEl("circle", { cx: 105, cy: 92, r: 20, class: "wt-koerper orange" }));
  svg.appendChild(svgEl("rect", { x: 78, y: 116, width: 54, height: 120, rx: 22, class: "wt-koerper orange" }));
  if (decke) svg.appendChild(svgEl("rect", { x: 66, y: 60, width: 78, height: 188, rx: 34, class: "wt-folie", fill: "none", "data-rolle": "folie" }));
  // Pfeillänge: 0,16 Bildpunkte je W/m², gemessen wird, was außen ankommt oder innen
  const m = 0.16, x0 = 152;
  pfeil(svg, x0, 130, x0 + ab * k * m, 130, "orange", { "data-rolle": "ab", "data-wert": String(runde(ab * k, 1)) });
  pfeil(svg, x0 + auf * k * m, 200, x0, 200, "blau", { "data-rolle": "auf", "data-wert": String(runde(auf * k, 1)) });
  svg.appendChild(svgText(x0, 116, `ab: ${num(ab * k, 1)}`, { class: "wt-orange-text", "text-anchor": "start" }));
  svg.appendChild(svgText(x0, 222, `auf: ${num(auf * k, 1)}`, { class: "wt-blau-text", "text-anchor": "start" }));
  svg.appendChild(svgText(152, 262, "in W je m²", { class: "wt-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(105, 280, decke ? "mit Rettungsdecke" : "ohne Decke", { class: "wt-text" }));
  const dia = diagramm(svg, { name: "strahlung", x0: 330, y0: 40, b: 250, h: 230, xmin: -20, xmax: 40, ymax: 600, ySchritt: 100, yStellen: 0, xSchritt: 10, xStellen: 0, xName: "Temperatur ϑ in °C", yName: "Strahlung in W je m²" });
  linienzug(dia, Array.from({ length: 121 }, (_, i) => -20 + i / 2).map((c) => [c, strahlung(c)]), { class: "wt-kurve", fill: "none", "data-rolle": "kurve" });
  punkt(dia, Tu, auf, "wt-punkt blau", { "data-rolle": "punkt-u" }); punkt(dia, To, ab, "wt-punkt orange", { "data-rolle": "punkt-o" });
  zeige("st-mount", svg);
  setzeHtml("st-bilanz", `abgestrahlt bei ${grad(To, 0)}: <span class="wb">${ab} W/m²</span>, aus der Umgebung bei ${grad(Tu, 0)}: <span class="wc">${auf} W/m²</span><br>`
    + (decke ? `Die Folie lässt nur 10 % durch: 0,1 · (${ab} − ${auf}) W/m² = ${num(netto, 1)} W/m²<br>` : `Unterschied: ${ab} − ${auf} = ${num(netto, 1)} W/m²<br>`)
    + `Körper mit 1,8 m²: ${num(netto, 1)} W/m² · 1,8 m² = <strong>${num(P, 2)} W</strong>`);
  setzeText("st-text", P < 0 ? "Die Umgebung ist wärmer als die Oberfläche: Der Körper nimmt mehr Strahlung auf, als er abgibt."
    : P === 0 ? "Oberfläche und Umgebung sind gleich warm: Der Körper strahlt weiter, bekommt aber genauso viel zurück."
    : P > P_RUHE ? `Allein durch Strahlung verliert der Körper ${num(P, 0)} W — mehr, als er in Ruhe an Wärme erzeugt (etwa ${P_RUHE} W). Er kühlt aus.`
    : `Der Körper verliert durch Strahlung ${num(P, P < 10 ? 1 : 0)} W, weniger als die etwa ${P_RUHE} W, die er in Ruhe erzeugt.${decke ? " Die Folie hält außerdem Wind und Nässe ab." : ""}`);
}

// ================= 4. Spezifische Wärmekapazität =================

const P_HEIZ = 200;                   // W
const PROBEN = ["Wasser", "Speiseöl", "Aluminium", "Sand", "Eisen"];
function renderKapazitaet() {
  const stoff = wahl("wk-s"), m = reglerZahl("wk-m"), t = reglerZahl("wk-t"), c = WKAP[stoff];
  setzeText("wk-m-anzeige", `m = ${num(m)} kg`); setzeText("wk-t-anzeige", `t = ${num(t)} min`);
  const E = (P_HEIZ * t * 60) / 1000, dT = (k) => E / (k * m);
  const svg = flaeche(600, 340, "Temperatur beim Erwärmen mit fester Leistung");
  const dia = diagramm(svg, { name: "erwaermen", x0: 60, y0: 36, b: 500, h: 250, xmin: 0, xmax: 10, ymax: 300, ySchritt: 50, yStellen: 0, xSchritt: 1, xStellen: 0, xName: "Zeit t in min", yName: "Temperatur ϑ in °C" });
  const gerade = (k) => (x) => 20 + (P_HEIZ * x * 60) / 1000 / (k * m);
  if (stoff !== "Wasser") linienzug(dia, [[0, 20], [10, gerade(WKAP.Wasser)(10)]], { class: "wt-kurve blass", "data-rolle": "gerade-wasser" });
  linienzug(dia, [[0, 20], [10, gerade(c)(10)]], { class: "wt-kurve zwei", "data-rolle": "gerade" });
  punkt(dia, t, 20 + dT(c), "wt-punkt orange", { "data-rolle": "stand" });
  // Beschriftung über der Geraden, links von ihrem Ende — dort ist bei jeder Steigung Platz.
  const yw = dia.Y(gerade(WKAP.Wasser)(10));
  if (stoff !== "Wasser") svg.appendChild(svgText(556, yw + 18, `Wasser, ${num(m)} kg`, { class: "wt-klein", "text-anchor": "end" }));
  svg.appendChild(svgText(556, Math.max(24, dia.Y(gerade(c)(10)) - 10), `${stoff}, ${num(m)} kg`, { class: "wt-orange-text", "text-anchor": "end" }));
  zeige("wk-mount", svg);
  setzeHtml("wk-bilanz", `Heizung: E = P · t = 200 W · ${num(t * 60)} s = ${num(E * 1000)} J = <span class="wb">${num(E)} kJ</span><br>Temperaturanstieg: ΔT = ${bruch("E", "c · m")} = ${bruch(`${num(E)} kJ`, `${num(c)} kJ/(kg·K) · ${num(m)} kg`)} ${zeichen(dT(c), 1)} <span class="wa">${num(dT(c), 1)} K</span>, von 20 °C auf ${grad(20 + dT(c))}`);
  setzeText("wk-text", t === 0 ? "Noch ist nichts geheizt. Schiebe die Zeit weiter." : stoff === "Wasser"
    ? `Wasser wird langsam warm: In ${num(t)} min steigt die Temperatur nur um ${num(dT(c), 1)} K. Vergleiche es mit den anderen Stoffen.`
    : `Dieselbe Energie, dieselbe Masse: ${stoff} erwärmt sich um ${num(dT(c), 1)} K, Wasser nur um ${num(dT(WKAP.Wasser), 1)} K. Das ist das ${num(WKAP.Wasser / c, 1)}-Fache.`);
}

// ================= 5. Mischen =================

function renderMischen() {
  const stoff = wahl("mi-s"), m1 = reglerZahl("mi-m1"), T1 = reglerZahl("mi-t1"), m2 = reglerZahl("mi-m2"), T2 = 15, a = reglerZahl("mi-a");
  setzeText("mi-m1-anzeige", `${num(m1)} kg`); setzeText("mi-t1-anzeige", grad(T1, 0)); setzeText("mi-m2-anzeige", `${num(m2)} kg`); setzeText("mi-a-anzeige", `${a} %`);
  const c1 = WKAP[stoff], C1 = c1 * m1, C2 = WKAP.Wasser * m2, Tm = (C1 * T1 + C2 * T2) / (C1 + C2);
  const h1 = T1 - (T1 - Tm) * (a / 100), h2 = T2 + (Tm - T2) * (a / 100), E1 = C1 * (T1 - h1), E2 = C2 * (h2 - T2);
  const svg = flaeche(600, 350, "Zwei Rechtecke: Breite c mal m, Höhe Temperatur");
  const dia = diagramm(svg, { name: "mischen", x0: 60, y0: 36, b: 500, h: 250, xmin: 0, xmax: 9, ymax: 100, ySchritt: 20, yStellen: 0, xSchritt: 1, xStellen: 0, xName: "c · m in kJ/K", yName: "Temperatur ϑ in °C" });
  const r = (x, y1, y2, b, attrs) => dia.g.appendChild(svgEl("rect", Object.assign({ x: F(dia.X(x)), y: F(dia.Y(y2)), width: (dia.X(b) - dia.X(0)).toFixed(3), height: (dia.Y(y1) - dia.Y(y2)).toFixed(3) }, attrs)));
  r(0, 0, h1, C1, { class: "wt-heiss", "data-rolle": "warm" }); r(C1, 0, h2, C2, { class: "wt-kalt", "data-rolle": "kalt" });
  if (a > 0) {
    r(0, h1, T1, C1, { class: "wt-flaeche orange", "stroke-dasharray": "5 4", "data-rolle": "abgegeben", "data-wert": String(runde(E1, 6)) });
    r(C1, T2, h2, C2, { class: "wt-flaeche", "data-rolle": "aufgenommen", "data-wert": String(runde(E2, 6)) });
  }
  linienzug(dia, [[0, Tm], [C1 + C2, Tm]], { class: "wt-hilfe", "data-rolle": "mitte" });
  svg.appendChild(svgText(dia.X(C1 + C2) + 6, dia.Y(Tm) + 4, `${num(Tm, 1)} °C`, { class: "wt-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(dia.X(C1 / 2), dia.Y(0) - 8, C1 > 0.7 ? stoff : "", { class: "wt-klein wt-frei" }));
  svg.appendChild(svgText(dia.X(C1 + C2 / 2), dia.Y(0) - 8, C2 > 0.7 ? "Wasser" : "", { class: "wt-klein wt-frei" }));
  zeige("mi-mount", svg);
  setzeHtml("mi-bilanz", `abgegeben (${stoff}): ${num(c1)} · ${num(m1)} kg · (${num(T1)} − ${num(h1, 2)}) K ${zeichen(E1, 1)} <span class="wb">${num(E1, 1)} kJ</span><br>aufgenommen (Wasser, 15 °C): 4,19 · ${num(m2)} kg · (${num(h2, 2)} − 15) K ${zeichen(E2, 1)} <span class="wa">${num(E2, 1)} kJ</span><br>`
    + `Mischtemperatur: ${bruch(`${num(C1, 3)} · ${num(T1)} + ${num(C2, 3)} · 15`, `${num(C1, 3)} + ${num(C2, 3)}`)} °C ${zeichen(Tm, 1)} <strong>${num(Tm, 1)} °C</strong>`);
  setzeText("mi-text", a === 0 ? "Vor dem Mischen. Schiebe den Ausgleich weiter: Das warme Rechteck wird niedriger, das kalte höher."
    : a < 100 ? "Die orange Fläche ist die abgegebene Energie, die grüne die aufgenommene. Sie sind in jedem Augenblick gleich groß."
    : `Beide sind ${num(Tm, 1)} °C warm, es fließt keine Energie mehr. ${C1 < C2 ? "Das breitere Rechteck, das Wasser, hat sich weniger verändert." : C1 > C2 ? "Das breitere Rechteck, der warme Körper, hat sich weniger verändert." : "Die Rechtecke sind gleich breit: Die Mischtemperatur liegt genau in der Mitte."}`);
}

// ================= 6. Thermoskanne =================

// Verluste in W je Kelvin Temperaturunterschied für eine Kanne mit 1 Liter: typische Werte, so gewählt, dass eine offene Glaskanne
// anfangs rund 100 W verliert und eine gute Isolierkanne rund 3 W.
const VERLUST = { oeffnung: { ohne: 0.6, mit: 0.02 }, wand: { ohne: 0.5, mit: 0.01 }, spiegel: { ohne: 0.3, mit: 0.015 } };
const T_KANNE = 90, T_ZIMMER = 20, MASSE_KANNE = 1;
// Temperatur nach t Stunden, Minute für Minute gerechnet: In jeder Minute gibt der Tee P · 60 s ab.
function kannenverlauf(k, stunden) {
  const werte = [T_KANNE];
  for (let i = 0; i < stunden * 60; i++) { const T = werte[i]; werte.push(T - (k * (T - T_ZIMMER) * 60) / (WKAP.Wasser * 1000 * MASSE_KANNE)); }
  return werte;
}
function renderKanne() {
  const de = wahl("tk-d"), va = wahl("tk-v"), sp = wahl("tk-s"), t = reglerZahl("tk-t");
  setzeText("tk-t-anzeige", `t = ${num(t)} h`);
  const ko = VERLUST.oeffnung[de], kw = VERLUST.wand[va], ks = VERLUST.spiegel[sp], k = runde(ko + kw + ks, 4);
  const verlauf = kannenverlauf(k, 12), T = verlauf[Math.round(t * 60)], dT = T - T_ZIMMER, teile = [ko, kw, ks].map((x) => x * dT), P = k * dT;
  const svg = flaeche(600, 340, "Kanne im Schnitt mit Energieströmen und Temperaturkurve");
  // Kanne: Tee, Wand (einfach oder doppelt), Deckel
  svg.appendChild(svgEl("rect", { x: 70, y: 110, width: 90, height: 170, rx: 8, class: "wt-feld" }));
  svg.appendChild(svgEl("rect", { x: 74, y: 126, width: 82, height: 150, rx: 6, fill: waermefarbe((T - 20) / 70), "fill-opacity": 0.55, "data-rolle": "tee", "data-wert": String(runde(T, 4)) }));
  svg.appendChild(svgEl("rect", { x: 70, y: 110, width: 90, height: 170, rx: 8, class: sp === "mit" ? "wt-folie" : "wt-rahmen", fill: "none" }));
  if (va === "mit") svg.appendChild(svgEl("rect", { x: 58, y: 104, width: 114, height: 188, rx: 12, class: "wt-rahmen", "data-rolle": "doppelwand" }));
  if (de === "mit") svg.appendChild(svgEl("rect", { x: 66, y: 94, width: 98, height: 16, rx: 5, class: "wt-koerper grau", "data-rolle": "deckel" }));
  svg.appendChild(svgText(115, 206, `${num(T, 1)} °C`, { class: "wt-text wt-frei" }));
  // Bänder: 0,8 Bildpunkte Breite je Watt
  const breit = (p) => p * 0.8;
  svg.appendChild(svgEl("rect", { x: F(115 - breit(teile[0]) / 2), y: 52, width: breit(teile[0]).toFixed(3), height: 40, class: "wt-band waerme", "data-rolle": "band-oeffnung", "data-wert": String(runde(teile[0], 6)) }));
  svg.appendChild(svgEl("rect", { x: 176, y: F(160 - breit(teile[1]) / 2), width: 40, height: breit(teile[1]).toFixed(3), class: "wt-band abwaerme", "data-rolle": "band-wand", "data-wert": String(runde(teile[1], 6)) }));
  svg.appendChild(svgEl("rect", { x: 176, y: F(236 - breit(teile[2]) / 2), width: 40, height: breit(teile[2]).toFixed(3), class: "wt-band umwelt", "data-rolle": "band-strahlung", "data-wert": String(runde(teile[2], 6)) }));
  svg.appendChild(svgText(115, 40, `Öffnung ${num(teile[0], 1)} W`, { class: "wt-klein" }));
  svg.appendChild(svgText(222, 156, "Leitung", { class: "wt-klein", "text-anchor": "start" })); svg.appendChild(svgText(222, 170, `${num(teile[1], 1)} W`, { class: "wt-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(222, 232, "Strahlung", { class: "wt-klein", "text-anchor": "start" })); svg.appendChild(svgText(222, 246, `${num(teile[2], 1)} W`, { class: "wt-klein", "text-anchor": "start" }));
  const dia = diagramm(svg, { name: "kanne", x0: 330, y0: 40, b: 250, h: 236, xmin: 0, xmax: 12, ymax: 100, ySchritt: 20, yStellen: 0, xSchritt: 2, xStellen: 0, xName: "Zeit t in h", yName: "Temperatur ϑ in °C" });
  linienzug(dia, verlauf.filter((_, i) => i % 10 === 0).map((y, i) => [i / 6, y]), { class: "wt-kurve", fill: "none", "data-rolle": "kurve" });
  linienzug(dia, [[0, T_ZIMMER], [12, T_ZIMMER]], { class: "wt-hilfe" });
  punkt(dia, t, T, "wt-punkt orange", { "data-rolle": "stand" });
  zeige("tk-mount", svg);
  const dStunde = (P * 3600) / 4190;
  setzeHtml("tk-bilanz", `Tee: ${grad(T)}, Zimmer: 20 °C, Unterschied ${num(dT, 1)} K<br>Energiestrom: ${num(teile[0], 1)} W + ${num(teile[1], 1)} W + ${num(teile[2], 1)} W ≈ <span class="wb">${num(P, 1)} W</span><br>Bliebe er eine Stunde so: ΔT = ${bruch(`${num(P, 1)} W · 3600 s`, "4190 J/(kg·K) · 1 kg")} ≈ ${num((runde(P, 1) * 3600) / 4190, 1)} K je Stunde`);
  const danach = t === 0 ? "Am Anfang ist der Tee 90 °C warm." : `Nach ${num(t)} h ist der Tee ${num(T, 0)} °C warm.`;
  const zahl = [de, va, sp].filter((x) => x === "mit").length;
  setzeText("tk-text", zahl === 3 ? `Alle drei Wege sind versperrt. ${danach}`
    : zahl === 0 ? `Nichts hält die Energie auf. ${danach}${dStunde < 5 && t > 0 ? " Je kleiner der Unterschied zum Zimmer wird, desto langsamer kühlt er ab." : ""}`
    : `Der größte Verlust läuft jetzt über ${["die Öffnung", "die Wand (Leitung und Konvektion)", "die Strahlung"][teile.indexOf(Math.max(...teile))]}. ${danach}`);
}

// ================= 7. Kühlen =================

// Thermischer Widerstand R in K/W und Energie je Kelvin C in J/K: typische, gerundete Werte. Ohne Kühlkörper hält ein Chip nur
// rund 10 W aus; die 400 J/K sind Prozessor und rund 420 g Aluminium.
const KUEHLUNG = { ohne: { R: 8, C: 20, kurz: "ohne" }, koerper: { R: 1, C: 400, kurz: "Kühlkörper" }, luefter: { R: 0.4, C: 400, kurz: "mit Lüfter" } };
const T_LUFT = 20, T_GRENZE = 100, DAUER_KUEHL = 30;       // °C, °C, min
// Temperatur Sekunde für Sekunde: hinein kommt P, hinaus fließt (ϑ − ϑ_Luft) : R. An der Grenze drosselt sich der Prozessor auf das,
// was gerade noch abfließt — deshalb steigt die Kurve nie über 100 °C.
function kuehlverlauf({ R, C }, P) {
  const werte = [T_LUFT];
  for (let i = 0; i < DAUER_KUEHL * 60; i++) { const T = werte[i]; werte.push(Math.min(T_GRENZE, T + (P - (T - T_LUFT) / R) / C)); }
  return werte;
}
function renderKuehlen() {
  const art = wahl("ku-a"), k = KUEHLUNG[art], P = reglerZahl("ku-p"), t = reglerZahl("ku-t");
  setzeText("ku-p-anzeige", `P = ${num(P)} W`); setzeText("ku-t-anzeige", `t = ${num(t)} min`);
  const verlauf = kuehlverlauf(k, P), T = verlauf[Math.round(t * 60)], dT = T - T_LUFT, ab = dT / k.R;
  const zuViel = k.R * P > T_GRENZE - T_LUFT, voll = zuViel ? verlauf.findIndex((x) => x >= T_GRENZE) : -1;
  const gedrosselt = zuViel && t * 60 >= voll, hinein = gedrosselt ? (T_GRENZE - T_LUFT) / k.R : P;
  const svg = flaeche(600, 360, "Prozessor mit Kühlung, Energieströmen und Temperaturverlauf");
  // Bänder: 0,5 Bildpunkte Breite je Watt; hinein von unten, hinaus nach oben
  const breit = (p) => p * 0.5, mx = 120, oben = art === "ohne" ? 240 : art === "koerper" ? 156 : 132;
  svg.appendChild(svgEl("rect", { x: F(mx - breit(hinein) / 2), y: 262, width: breit(hinein).toFixed(3), height: 44, class: "wt-band arbeit", "data-rolle": "band-zu", "data-wert": String(runde(hinein, 6)) }));
  svg.appendChild(svgEl("rect", { x: F(mx - breit(ab) / 2), y: 62, width: breit(ab).toFixed(3), height: oben - 62, class: "wt-band waerme", "data-rolle": "band-ab", "data-wert": String(runde(ab, 6)) }));
  svg.appendChild(svgText(mx, 50, `hinaus an die Luft: ${num(ab, 1)} W`, { class: "wt-orange-text" }));
  svg.appendChild(svgText(mx, 324, `hinein: ${num(hinein, 1)} W elektrisch`, { class: "wt-gruen-text" }));
  // Prozessor auf der Platine, darüber Kühlkörper mit Rippen und Lüfter
  svg.appendChild(svgEl("rect", { x: 40, y: 252, width: 160, height: 9, class: "wt-koerper grau" }));
  svg.appendChild(svgEl("rect", { x: 95, y: 240, width: 50, height: 12, class: "wt-metall", style: `fill:${waermefarbe((T - 20) / 80)}`, "data-rolle": "chip", "data-wert": String(runde(T, 4)) }));
  if (art !== "ohne") {
    const farbe = `fill:${waermefarbe((T - 20) / 80)};fill-opacity:0.45`;
    svg.appendChild(svgEl("rect", { x: 60, y: 228, width: 120, height: 12, class: "wt-metall", style: farbe, "data-rolle": "kuehlkoerper" }));
    for (let i = 0; i < 9; i++) svg.appendChild(svgEl("rect", { x: 60 + 14.25 * i, y: 156, width: 6, height: 72, class: "wt-metall", style: farbe, "data-rolle": "rippe" }));
  }
  if (art === "luefter") {
    const b = 8 + 44 * Math.abs(Math.cos(t * 9));   // die Flügel von der Seite: Sie drehen sich mit der Zeit.
    svg.appendChild(svgEl("rect", { x: 60, y: 132, width: 120, height: 18, rx: 3, class: "wt-koerper grau", "data-rolle": "luefter" }));
    svg.appendChild(svgEl("ellipse", { cx: mx, cy: 141, rx: F(b), ry: 5, class: "wt-metall" }));
  }
  svg.appendChild(svgText(206, 246, `${num(T, 1)} °C`, { class: "wt-text", "text-anchor": "start" }));
  const dia = diagramm(svg, { name: "kuehlen", x0: 320, y0: 44, b: 260, h: 250, xmin: 0, xmax: DAUER_KUEHL, ymax: 120, ySchritt: 20, yStellen: 0, xSchritt: 5, xStellen: 0, xName: "Zeit t in min", yName: "Temperatur ϑ in °C" });
  linienzug(dia, [[0, T_GRENZE], [DAUER_KUEHL, T_GRENZE]], { class: "wt-hilfe", "data-rolle": "grenze" });
  dia.g.appendChild(svgText(dia.X(8), dia.Y(T_GRENZE) - 6, "Grenze: 100 °C", { class: "wt-klein", "text-anchor": "start" }));   // links, rechts stehen die Namen der Kurven
  // Alle drei Verläufe zum Vergleich, der gewählte kräftig. Die Namen stehen am Ende der Kurven und rücken auseinander, wo sie sonst
  // übereinander lägen (bei kleiner Leistung enden Kühlkörper und Lüfter fast gleich).
  const enden = [];
  for (const [name, x] of Object.entries(KUEHLUNG)) {
    const w = name === art ? verlauf : kuehlverlauf(x, P);
    linienzug(dia, w.map((y, i) => [i / 60, y]).filter((_, i) => i <= 60 || i % 10 === 0), { class: name === art ? "wt-kurve" : "wt-kurve blass", "data-rolle": name === art ? "kurve" : `blass-${name}` });
    enden.push([dia.Y(w[w.length - 1]) - 6, x.kurz, name]);
  }
  enden.sort((a, b) => b[0] - a[0]);
  enden.forEach((e, i) => { if (i) e[0] = Math.min(e[0], enden[i - 1][0] - 13); dia.g.appendChild(svgText(dia.X(DAUER_KUEHL) - 2, e[0], e[1], { class: e[2] === art ? "wt-blau-text wt-frei" : "wt-klein wt-frei", "text-anchor": "end", style: "font-size:11px" })); });
  punkt(dia, t, T, "wt-punkt orange", { "data-rolle": "stand" });
  zeige("ku-mount", svg);
  const ende = T_LUFT + k.R * P;
  setzeHtml("ku-bilanz", `Unterschied zur Luft: ${num(T, 1)} °C − 20 °C = ${num(dT, 1)} K<br>hinein: <span class="wa">${num(hinein, 1)} W</span>${gedrosselt ? " (gedrosselt)" : ""}, hinaus: ${bruch("ΔT", "R")} = ${bruch(`${num(dT, 1)} K`, `${num(k.R)} K/W`)} ${zeichen(ab, 1)} <span class="wb">${num(ab, 1)} W</span><br>Endtemperatur bei voller Leistung: 20 °C + R · P = 20 °C + ${num(k.R)} K/W · ${num(P)} W = <strong>${num(ende)} °C</strong>${zuViel ? " — zu heiß" : ""}`);
  setzeText("ku-text", gedrosselt ? `Nach ${voll < 100 ? `${voll} s` : `${num(voll / 60, 1)} min`} waren 100 °C erreicht. Der Prozessor drosselt sich auf ${num(hinein)} W und rechnet langsamer: Mehr fließt mit dieser Kühlung nicht ab.`
    : t === 0 ? "Der Prozessor ist so warm wie die Luft. Noch fließt nichts ab: Die ganze Energie erwärmt ihn."
    : P - ab < 0.02 * P ? `Jetzt fließt praktisch genauso viel Energie ab, wie hineinkommt. Die Temperatur bleibt bei ${num(T, 0)} °C.`
    : `Es kommt mehr Energie hinein, als abfließt: Der Prozessor wird noch wärmer. Mit jedem Kelvin Unterschied zur Luft fließt mehr ab${zuViel ? " — hier reicht das nicht." : "."}`);
}

// ================= 8. Mayer und Joule (optional) =================

const JOULE = { m: 26, h: 1.6 };      // kg, m — die Gewichte in Joules Versuch von 1850, gerundet
function renderJoule() {
  const s = reglerZahl("jo-s"), mw = reglerZahl("jo-m");
  setzeText("jo-s-anzeige", `s = ${num(s)} m`); setzeText("jo-m-anzeige", `${num(mw)} kg`);
  // Der Weg zählt weiter; unten angekommen, werden die Gewichte wieder hochgekurbelt (das Rührwerk ist dabei ausgekuppelt).
  const mal = Math.floor(runde(s / JOULE.h, 6)), rest = runde(s - mal * JOULE.h, 6), unten = s > 0 && rest === 0;
  const fall = unten ? JOULE.h : rest, nr = unten ? mal : mal + 1;
  const E = JOULE.m * G * s, dT = E / 1000 / (WKAP.Wasser * mw);
  const svg = flaeche(600, 320, "Rührwerk von Joule: Gewichte sinken und drehen Schaufeln im Wasser");
  const yo = 70, m = 100;             // 100 Bildpunkte je Meter
  svg.appendChild(svgEl("line", { x1: 60, x2: 330, y1: 44, y2: 44, class: "wt-rahmen" }));
  svg.appendChild(svgEl("circle", { cx: 110, cy: 44, r: 12, class: "wt-metall" }));
  svg.appendChild(svgEl("line", { x1: 98, x2: 98, y1: 44, y2: F(yo + fall * m), class: "wt-seil" }));
  svg.appendChild(svgEl("rect", { x: 74, y: F(yo + fall * m), width: 48, height: 36, rx: 4, class: "wt-koerper grau", "data-rolle": "gewicht", "data-wert": String(fall) }));
  svg.appendChild(svgText(98, yo + fall * m + 23, "26 kg", { class: "wt-text" }));
  svg.appendChild(svgEl("line", { x1: 140, x2: 140, y1: yo, y2: yo + JOULE.h * m, class: "wt-skala" }));
  for (const y of [0, JOULE.h]) svg.appendChild(svgEl("line", { x1: 134, x2: 146, y1: yo + y * m, y2: yo + y * m, class: "wt-skala" }));
  svg.appendChild(svgText(150, yo + (JOULE.h * m) / 2 + 4, "1,6 m", { class: "wt-klein", "text-anchor": "start" }));
  // Gefäß mit Schaufeln; die Welle dreht sich mit dem Weg.
  svg.appendChild(svgEl("line", { x1: 280, x2: 280, y1: 44, y2: 262, class: "wt-seil" }));
  svg.appendChild(svgEl("rect", { x: 215, y: 150, width: 130, height: 120, rx: 6, class: "wt-wasser" }));
  for (const y of [185, 225]) {
    const b = 48 * Math.cos(s * 6);
    svg.appendChild(svgEl("rect", { x: F(280 - Math.abs(b)), y: y - 12, width: F(2 * Math.abs(b) + 1), height: 24, class: "wt-metall" }));
  }
  svg.appendChild(svgText(280, 290, `${num(mw)} kg Wasser`, { class: "wt-klein" }));
  // Thermometer: 0 bis 1 K
  const ty = (k) => 270 - 200 * k;
  svg.appendChild(svgEl("rect", { x: 430, y: 62, width: 18, height: 212, rx: 9, class: "wt-feld" }));
  svg.appendChild(svgEl("rect", { x: 434, y: F(ty(dT)), width: 10, height: F(270 - ty(dT)), class: "wt-balken rot", "data-rolle": "thermometer", "data-wert": String(runde(dT, 6)) }));
  for (let i = 0; i <= 10; i++) { svg.appendChild(svgEl("line", { x1: 452, x2: i % 5 ? 460 : 466, y1: ty(i / 10), y2: ty(i / 10), class: "wt-skala", "data-rolle": "teilstrich", "data-wert": String(i / 10) })); if (i % 5 === 0) svg.appendChild(svgText(470, ty(i / 10) + 4, num(i / 10), { class: "wt-achsentext", "text-anchor": "start" })); }
  svg.appendChild(svgText(439, 50, "ΔT in K", { class: "wt-klein" }));
  zeige("jo-mount", svg);
  setzeHtml("jo-bilanz", `Lageenergie: E = m · g · h = 26 kg · 9,81 N/kg · ${num(s)} m ${zeichen(E, 0)} <span class="wc">${num(E, 0)} J</span><br>Wasser: ΔT = ${bruch("E", "c · m")} = ${bruch(`${num(E / 1000, 2)} kJ`, `4,19 kJ/(kg·K) · ${num(mw)} kg`)} ${zeichen(dT, 3)} <span class="wg">${num(dT, 3)} K</span>`);
  setzeText("jo-text", s === 0 ? "Die Gewichte hängen oben, das Wasser steht still." : `Die Gewichte sinken zum ${nr}. Mal. ${s >= 32 ? "Zwanzigmal ließ Joule sie sinken" : "Das Rührwerk verwirbelt das Wasser"} — und das Wasser ist um ${num(dT, 2)} K wärmer, ohne dass etwas Heißes in der Nähe war.`);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-wege": {
    q: "Ein Topf mit Metallboden steht auf dem Herd, darin wird Suppe heiß, und du spürst die Hitze der glühenden Platte an der Hand daneben. In welcher Reihenfolge kommen die drei Wege vor?",
    options: ["Konvektion im Boden, Strahlung in der Suppe, Leitung zur Hand", "Leitung im Boden, Konvektion in der Suppe, Strahlung zur Hand", "Strahlung im Boden, Leitung in der Suppe, Konvektion zur Hand", "Dreimal Wärmeleitung: Es wird ja jedes Mal etwas heiß"],
    correct: 1,
    explain: "Im festen Boden bleiben die Teilchen am Platz: Leitung. In der Suppe strömt der heiße Stoff nach oben: Konvektion. Neben der Platte steigt die heiße Luft nach oben und nicht zur Hand; was dort ankommt, ist Strahlung.",
  },
  "quiz-leitung": {
    q: "Eine Betonwand (λ = 2 W/(m·K)) ist 20 cm dick. Wie dick müsste Holz (λ = 0,13 W/(m·K)) sein, um gleich gut zu dämmen?",
    options: ["1,3 cm", "20 cm", "2,6 cm", "308 cm"],
    correct: 0,
    explain: "Gleicher Energiestrom heißt gleiches λ : d. Holz leitet 2 : 0,13 ≈ 15,4-mal schlechter, also genügt 20 cm : 15,4 = 1,3 cm.",
  },
  "quiz-strahlung": {
    q: "Eine Herdplatte wird von 27 °C (300 K) auf 327 °C (600 K) erhitzt. Wie ändert sich ihre Strahlung?",
    options: ["Sie wird 12-mal so groß, denn 327 : 27 ≈ 12.", "Sie wird doppelt so groß.", "Sie bleibt gleich, solange die Platte nicht glüht.", "Sie wird 16-mal so groß."],
    correct: 3,
    explain: "Entscheidend ist die Kelvin-Temperatur. Sie verdoppelt sich, und die Strahlung wächst mit der vierten Potenz: 2 · 2 · 2 · 2 = 16. Auch Körper, die nicht glühen, strahlen — im Infrarot.",
  },
  "quiz-waermekapazitaet": {
    q: "Je 1 kg Wasser und Sand stehen gleich lange in derselben Sonne. Warum ist der Sand am Strand heiß und das Wasser kühl?",
    options: ["Sand leitet besser und nimmt deshalb mehr Energie auf.", "Wasser strahlt gar keine Energie ab und wird deshalb nicht warm.", "Sand braucht für jedes Kelvin nur etwa ein Fünftel der Energie, die Wasser braucht.", "Wasser speichert weniger Energie als Sand."],
    correct: 2,
    explain: "Sand hat c = 0,84 kJ/(kg·K), Wasser 4,19: Bei gleicher Energie steigt die Temperatur des Sands rund fünfmal so stark. Wasser speichert mehr Energie bei kleinerem Anstieg. Dazu kommt, dass sich die Sonne im Wasser auf eine tiefe Schicht verteilt.",
  },
  "quiz-mischen": {
    q: "Ein Eisenstück mit 1 kg und 100 °C kommt in 1 kg Wasser mit 20 °C. Welche Temperatur stellt sich ein (c von Eisen: 0,45, von Wasser: 4,19)?",
    options: ["60 °C, genau die Mitte", "knapp 28 °C", "92 °C, fast wie das Eisen", "20 °C, das Wasser ändert sich nicht"],
    correct: 1,
    explain: "Eisen hat bei gleicher Masse nur etwa ein Neuntel der Wärmekapazität: (0,45 · 100 + 4,19 · 20) : (0,45 + 4,19) ≈ 27,8 °C. Die Mitte gilt nur, wenn c · m auf beiden Seiten gleich ist.",
  },
  "quiz-thermoskanne": {
    q: "Eine Thermoskanne ist mit Eistee gefüllt. Was macht sie?",
    options: ["Sie hält ihn kalt: Von außen kommt kaum Energie hinein.", "Sie wärmt ihn auf, denn Thermoskannen halten warm.", "Nichts, sie wirkt nur bei heißen Getränken.", "Sie kühlt ihn weiter ab, weil das Vakuum kalt ist."],
    correct: 0,
    explain: "Energie fließt vom Warmen zum Kalten, jetzt also vom Zimmer in den Tee. Vakuum, Spiegel und Deckel bremsen sie in beiden Richtungen gleich.",
  },
  "quiz-kuehlen": {
    q: "Ein Prozessor nimmt gleichmäßig 65 W auf. Seit einer Weile bleibt er bei 85 °C. Was stimmt?",
    options: ["Er nimmt keine Energie mehr auf, sonst würde er heißer.", "Er kann nicht mehr als 85 °C warm werden, das ist seine Höchsttemperatur.", "Es fließen genau 65 W an die Luft ab.", "Der Kühlkörper hat die Energie gespeichert und ist jetzt voll."],
    correct: 2,
    explain: "Gleichbleibende Temperatur heißt: Hinaus fließt so viel wie hinein. Bei 40 °C floss weniger ab, deshalb wurde er wärmer. Mit mehr Leistung oder in wärmerer Luft steigt die Temperatur wieder, bis das Gleichgewicht neu stimmt.",
  },
  "quiz-joule": {
    q: "Was zeigte der Versuch von Joule?",
    options: ["Wasser wird nur warm, wenn etwas Wärmeres es berührt.", "Energie geht beim Rühren verloren.", "Bewegte Schaufeln kühlen das Wasser wie ein Ventilator.", "Die Lageenergie der Gewichte steckt danach als innere Energie im Wasser."],
    correct: 3,
    explain: "Immer dieselbe mechanische Energie ergab denselben Temperaturanstieg, egal wie sie zugeführt wurde. Nichts geht verloren, die Energie wechselt nur ihre Form.",
  },
});

// ================= Verdrahtung =================

const an = (ids, f) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, f); f(); };
an(["wg-w", "wg-t"], renderWege);
an(["wd-s", "wd-d", "wd-a"], renderWand);
an(["st-o", "st-u", "st-d"], renderStrahlung);
an(["wk-s", "wk-m", "wk-t"], renderKapazitaet);
an(["mi-s", "mi-m1", "mi-t1", "mi-m2", "mi-a"], renderMischen);
an(["tk-d", "tk-v", "tk-s", "tk-t"], renderKanne);
an(["ku-a", "ku-p", "ku-t"], renderKuehlen);
an(["jo-s", "jo-m"], renderJoule);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
