// Seite 3 „Bereitstellung und Nutzung von Energie“ der Einheit „Spannung und Induktion“ (Physik, Klasse 9; TF 6, Kapitel 3).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (dazu Generator und Transformator aus Thema 2,
// W = U · I · t aus Thema 1 und W = m · g · h aus der Klasse 8):
//   1. Verbrennungskraftwerk: Energiekette, Wirkungsgrad η = W_nutz : W_ein, Leistung P = W : t mit 1 W = 1 J/s
//   2. Regenerativ: Photovoltaik, 1 kWh = 3.600.000 J, Jahresertrag 1000 kWh/(m² · a) · A · η, Monate im Vergleich
//   3. Bereitstellung: Speicher, Pumpspeicher W = m · g · h mit η ≈ 75 %
//   4. Haushalt: W = P · t und Stromkosten an acht Geräten, Leistung als Stärke des Energiestroms, Trägerwechsel
//   5. Einfluss des Menschen: CO₂-Messreihe vom Mauna Loa, mittlerer Anstieg je Jahr (Methode Messwerte interpretieren)
// Kein Ohmsches Gesetz und keine Leitungsverluste in Zahlen (TF 9).
// Die Übungsaufgaben stehen in energie-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zwei, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=2";
import { bruch, diagramm, linienzug, punkt, balken, pfeil, zehner } from "./gemeinsam.js?v=2";
import { AUFGABEN } from "./energie-aufgaben.js?v=2";

export const G = 9.81;

// ================= 1. Verbrennungskraftwerk =================

// Typische, gerundete Anteile der eingesetzten Energie: drei Stellen, an denen Wärme abgegeben wird, der Rest ist
// elektrisch. Die Summe ist bei jedem Kraftwerk genau 1.
export const KRAFTWERK = {
  braunkohle: { name: "Braunkohlekraftwerk", brennstoff: "Braunkohle", eta: 0.4, verlust: [["Abgas", 0.1], ["Kühlturm", 0.48], ["Generator", 0.02]] },
  steinkohle: { name: "Steinkohlekraftwerk", brennstoff: "Steinkohle", eta: 0.45, verlust: [["Abgas", 0.09], ["Kühlturm", 0.44], ["Generator", 0.02]] },
  gud: { name: "Gas-und-Dampf-Kraftwerk", brennstoff: "Erdgas", eta: 0.6, verlust: [["Abgas", 0.06], ["Kühlturm", 0.32], ["Generator", 0.02]] },
  kern: { name: "Kernkraftwerk", brennstoff: "Uran", eta: 0.33, verlust: [["Reaktor", 0.02], ["Kühlturm", 0.63], ["Generator", 0.02]] },
};
// Maßstab des Flussbilds: 3000 MJ sind 160 Bildpunkte hoch — fest, damit man beim Ziehen sieht, wie alles mitwächst.
export const FLUSS_PX = 160 / 3000;

function renderKraftwerk() {
  const art = wahl("kw-art"), k = KRAFTWERK[art], Wein = reglerZahl("kw-ein");
  setzeText("kw-ein-anzeige", `${Wein} MJ`);
  const svg = flaeche(600, 348, "Energieflussdiagramm eines Kraftwerks");
  const oben = 62, stufen = [150, 300, 450], formen = ["chemisch", "thermisch", "bewegung", "elektrisch"];
  const formName = { chemisch: "chemische Energie", thermisch: "thermische Energie", bewegung: "Bewegungsenergie", elektrisch: "elektrische Energie" };
  const stufenName = [art === "kern" ? "Reaktor" : "Kessel", "Turbine", "Generator"];
  // Das Band beginnt links mit W_ein. An jeder Stufe biegt die Abwärme als unterer Streifen nach unten ab, der Rest läuft
  // in der neuen Energieform weiter — kein Stück liegt doppelt, die Breiten addieren sich an jeder Stufe zum Band davor.
  let rest = Wein, x = 20;
  const verluste = k.verlust.map(([n, a]) => [n, a * Wein]);
  for (let i = 0; i <= 3; i++) {
    const ende = i < 3 ? stufen[i] : 560, hoch = rest * FLUSS_PX;
    svg.appendChild(svgEl("rect", { x: x.toFixed(2), y: oben, width: (ende - x).toFixed(3), height: hoch.toFixed(3), class: `si-fluss ${formen[i]}`, "data-rolle": `band-${i}`, "data-wert": String(rest) }));
    if (i < 3) {
      const [n, w] = verluste[i], b = w * FLUSS_PX, weiter = (rest - w) * FLUSS_PX;
      svg.appendChild(svgEl("rect", { x: stufen[i].toFixed(2), y: (oben + weiter).toFixed(3), width: b.toFixed(3), height: (290 - oben - weiter).toFixed(3), class: "si-fluss verlust", "data-rolle": `verlust-${i}`, "data-wert": String(w) }));
      svg.appendChild(svgText(stufen[i] + b / 2, 306, n, { class: "si-klein" }));
      svg.appendChild(svgText(stufen[i] + b / 2, 321, `${num(w, 0)} MJ`, { class: "si-rot-text", "data-rolle": `verlust-text-${i}` }));
      svg.appendChild(svgEl("line", { x1: stufen[i], x2: stufen[i], y1: oben - 14, y2: oben - 2, class: "si-hilfe" }));
      svg.appendChild(svgText(stufen[i], oben - 18, stufenName[i], { class: "si-text" }));
      rest -= w;
      x = stufen[i];
    }
  }
  // Die Energieform über jedem Abschnitt des Bandes.
  [[20, 150], [150, 300], [300, 450], [450, 560]].forEach(([a, b], i) => svg.appendChild(svgText((a + b) / 2, 30, formName[formen[i]], { class: "si-klein" })));
  svg.appendChild(svgText(85, oben + Wein * FLUSS_PX / 2 + 4, `${Wein} MJ`, { class: "si-text si-frei", "data-rolle": "ein-text" }));
  svg.appendChild(svgText(512, oben + rest * FLUSS_PX / 2 + 4, `${num(rest, 0)} MJ`, { class: "si-gruen-text si-frei", "data-rolle": "nutz-text" }));
  svg.appendChild(svgText(300, 341, `Band: 100 MJ = ${num(100 * FLUSS_PX, 2)} Bildpunkte · ${k.brennstoff}`, { class: "si-klein" }));
  zeige("kw-mount", svg);
  const Wnutz = k.eta * Wein, Wab = Wein - Wnutz;
  setzeHtml("kw-bilanz",
    `W<sub>nutz</sub> = η · W<sub>ein</sub> = ${num(k.eta, 2)} · ${Wein} MJ = <strong data-rolle="wnutz">${num(Wnutz, 0)}</strong> MJ in 1 s &nbsp; Leistung: P = ${bruch(num(Wnutz, 0) + " MJ", "1 s")} = <strong data-rolle="p">${num(Wnutz, 0)}</strong> MW<br>` +
    `Abwärme: ${verluste.map(([, w]) => num(w, 0) + " MJ").join(" + ")} = <strong data-rolle="wab">${num(Wab, 0)}</strong> MJ &nbsp; Summe: ${num(Wnutz, 0)} MJ + ${num(Wab, 0)} MJ = <strong data-rolle="summe">${num(Wnutz + Wab, 0)}</strong> MJ = W<sub>ein</sub>`);
  setzeText("kw-text", `Das ${k.name} hat den Wirkungsgrad ${num(k.eta * 100, 0)} %: Von ${Wein} MJ werden ${num(Wnutz, 0)} MJ elektrische Energie. Das breiteste Band nach unten ist der Kühlturm — dort gibt der Dampf hinter der Turbine seine Wärme ab, wenn er wieder zu Wasser wird.`);
}

// ================= 2. Solaranlage =================

// Modellwerte: Anteile der Monate am Jahresertrag einer Solaranlage in Deutschland und am Stromverbrauch eines
// Haushalts (beide in %, Summe je 100).
// An der Achse nur der Anfangsbuchstabe (wie in der Formelsammlung), in der Bilanz der ganze Name.
export const MONATE = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
export const MONATSNAME = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
export const PV_ANTEIL = [2.5, 4.5, 8, 11.5, 13.5, 13.5, 13.5, 12, 9, 6, 3.5, 2.5];
export const VERBRAUCH_ANTEIL = [9.5, 8.5, 8.5, 8, 7.5, 7, 7, 7.5, 8, 8.5, 9.5, 10.5];
export const EINSTRAHLUNG = 1000, VERBRAUCH = 3500;

function renderSolar() {
  const A = reglerZahl("pv-a"), eta = Number(wahl("pv-eta"));
  setzeText("pv-a-anzeige", `${A} m²`);
  const W = EINSTRAHLUNG * A * eta;
  const svg = flaeche(600, 300, "Ertrag einer Solaranlage und Verbrauch eines Haushalts");
  const d = diagramm(svg, { name: "monate", x0: 70, y0: 36, b: 480, h: 200, xmin: 0.5, xmax: 12.5, ymin: 0, ymax: 1800, ySchritt: 300, yStellen: 0, xName: "Monat", yName: "Energie in kWh" });
  const knapp = [];
  for (let m = 1; m <= 12; m++) {
    const e = (W * PV_ANTEIL[m - 1]) / 100, v = (VERBRAUCH * VERBRAUCH_ANTEIL[m - 1]) / 100;
    balken(d, m - 0.17, e, 0.32, { class: "si-balken aktiv", "data-rolle": "ertrag", "data-monat": String(m), "data-wert": String(e) });
    balken(d, m + 0.17, v, 0.32, { class: "si-balken orange", "data-rolle": "verbrauch", "data-monat": String(m), "data-wert": String(v) });
    d.g.appendChild(svgEl("line", { x1: d.X(m).toFixed(2), x2: d.X(m).toFixed(2), y1: 236, y2: 241, class: "si-achse si-marke", "data-wert-x": String(m) }));
    d.g.appendChild(svgText(d.X(m), 254, MONATE[m - 1], { class: "si-achsentext" }));
    if (e < v) knapp.push(m);
  }
  svg.appendChild(svgEl("rect", { x: 380, y: 10, width: 12, height: 12, class: "si-balken aktiv" }));
  svg.appendChild(svgText(396, 20, "Ertrag", { class: "si-klein", "text-anchor": "start" }));
  svg.appendChild(svgEl("rect", { x: 450, y: 10, width: 12, height: 12, class: "si-balken orange" }));
  svg.appendChild(svgText(466, 20, "Verbrauch", { class: "si-klein", "text-anchor": "start" }));
  zeige("pv-mount", svg);
  const diff = W - VERBRAUCH;
  setzeHtml("pv-bilanz",
    `W<sub>Jahr</sub> = 1000 ${bruch("kWh", "m² · a")} · ${A} m² · ${num(eta, 2)} = <strong data-rolle="w">${num(W, 0)}</strong> kWh = ${num(W, 0)} · 3.600.000 J ${zeichen(W * 3.6e6 / 10 ** Math.floor(Math.log10(W * 3.6e6)), 2)} ${zehner(W * 3.6e6, 2)} J<br>` +
    `Verbrauch: ${VERBRAUCH} kWh &nbsp; ${diff >= 0 ? "Überschuss" : "Fehlbetrag"}: <strong data-rolle="diff">${num(Math.abs(diff), 0)}</strong> kWh &nbsp; Monate mit zu wenig Ertrag: <strong data-rolle="knapp">${knapp.length}</strong>${knapp.length ? " (" + knapp.map((m) => MONATSNAME[m - 1]).join(", ") + ")" : ""}`);
  setzeText("pv-text", (diff >= 0
    ? `Übers Jahr liefert die Anlage ${num(W, 0)} kWh, mehr als die ${VERBRAUCH} kWh, die der Haushalt braucht — ein Plusenergiehaus.`
    : `Übers Jahr liefert die Anlage ${num(W, 0)} kWh, weniger als die ${VERBRAUCH} kWh, die der Haushalt braucht.`) +
    // Der zweite Satz richtet sich nach dem, was die Balken zeigen: „Trotzdem“ nur bei einem Überschuss im Jahr, „im
    // Sommer zu viel“ nur, wenn es Monate mit Überschuss gibt.
    (knapp.length === 0
      ? " Sogar im Dezember reicht der Ertrag — dafür ist die Anlage sehr groß."
      : knapp.length === 12
        ? " In keinem Monat reicht der Ertrag — für diesen Haushalt ist die Anlage zu klein; den Rest liefert das Netz."
        : diff >= 0
          ? ` Trotzdem reicht der Ertrag in ${knapp.length} ${knapp.length === 1 ? "Monat" : "Monaten"} nicht: Im Sommer gibt es zu viel, im Winter zu wenig. Deshalb braucht man Speicher und das Netz.`
          : ` Nur in ${12 - knapp.length} ${12 - knapp.length === 1 ? "Monat" : "Monaten"} reicht der Ertrag, in den übrigen ${knapp.length} liefert das Netz den Rest.`));
}

// ================= 3. Pumpspeicher =================

export const PS_ETA = 0.75;
// Täglicher Verbrauch eines Haushalts: 3500 kWh im Jahr, gleichmäßig auf 365 Tage verteilt.
export const PRO_TAG = VERBRAUCH / 365;

function renderSpeicher() {
  const V = reglerZahl("ps-v"), h = reglerZahl("ps-h");
  setzeText("ps-v-anzeige", `${V} Mio. m³`);
  setzeText("ps-h-anzeige", `${h} m`);
  const m = V * 1e9, W = m * G * h, MWh = W / 3.6e9, zurueck = PS_ETA * MWh, haushalte = (zurueck * 1000) / PRO_TAG;
  const svg = flaeche(600, 300, "Pumpspeicherkraftwerk");
  // Links der Berg im Schnitt: 600 m Höhenunterschied sind 200 Bildpunkte. Das obere Becken sitzt in der Höhe h über dem
  // unteren; seine Wasserhöhe zeigt die Wassermenge (12 Mio. m³ = voll).
  const unten = 262, PX = 200 / 600, yo = unten - h * PX;
  svg.appendChild(svgEl("path", { d: `M 20 ${unten} L 60 ${(yo + 14).toFixed(2)} L 160 ${(yo + 14).toFixed(2)} L 250 ${unten} Z`, class: "si-berg", "data-rolle": "berg" }));
  svg.appendChild(svgEl("rect", { x: 70, y: (yo - 16).toFixed(2), width: 80, height: 30, class: "si-rahmen", "data-rolle": "becken-oben" }));
  const fuell = 28 * (V / 12);
  svg.appendChild(svgEl("rect", { x: 71, y: (yo + 13 - fuell).toFixed(2), width: 78, height: fuell.toFixed(3), class: "si-wasser", "data-rolle": "wasser-oben", "data-wert": String(V) }));
  svg.appendChild(svgEl("rect", { x: 250, y: unten - 22, width: 80, height: 22, class: "si-wasser", "data-rolle": "becken-unten" }));
  svg.appendChild(svgEl("line", { x1: 10, x2: 340, y1: unten, y2: unten, class: "si-boden" }));
  svg.appendChild(svgEl("path", { d: `M 150 ${(yo + 8).toFixed(2)} L 236 ${unten - 16} L 250 ${unten - 16}`, class: "si-seil", style: "stroke-width:4" }));
  svg.appendChild(svgEl("circle", { cx: 236, cy: unten - 16, r: 9, class: "si-koerper orange", "data-rolle": "turbine" }));
  svg.appendChild(svgText(226, unten - 32, "Pumpe/Turbine", { class: "si-klein si-frei", "text-anchor": "end" }));
  // Höhenmaß rechts neben dem Berg, mit einer Hilfslinie von der Höhe des oberen Beckens herüber.
  svg.appendChild(svgEl("line", { x1: 150, x2: 352, y1: yo.toFixed(2), y2: yo.toFixed(2), class: "si-hilfe" }));
  svg.appendChild(svgEl("line", { x1: 345, x2: 345, y1: yo.toFixed(2), y2: unten, class: "si-hilfe", style: "stroke-dasharray:none", "data-rolle": "h", "data-wert": String(h) }));
  svg.appendChild(svgText(351, (yo + unten) / 2 + 4, "h", { class: "si-violett-text", "text-anchor": "start" }));
  // Rechts die Energie in MWh als Balken mit festem Maßstab bis 20.000 MWh.
  const d = diagramm(svg, { name: "energie", x0: 440, y0: 30, b: 140, h: 220, xmin: 0, xmax: 2, ymin: 0, ymax: 20000, ySchritt: 5000, yStellen: 0, xName: "", yName: "Energie in MWh" });
  balken(d, 0.5, MWh, 0.6, { class: "si-balken", "data-rolle": "gespeichert", "data-wert": String(MWh) });
  balken(d, 1.5, zurueck, 0.6, { class: "si-balken aktiv", "data-rolle": "zurueck", "data-wert": String(zurueck) });
  svg.appendChild(svgText(d.X(0.5), 268, "gespeichert", { class: "si-klein" }));
  svg.appendChild(svgText(d.X(1.5), 268, "zurück", { class: "si-klein" }));
  zeige("ps-mount", svg);
  setzeHtml("ps-bilanz",
    `m = ${V} Mio. m³ · 1000 kg/m³ = ${zehner(m, 1)} kg &nbsp; W = m · g · h = ${zehner(m, 1)} kg · 9,81 N/kg · ${h} m ${zeichen(W / 10 ** Math.floor(Math.log10(W)), 2)} ${zehner(W, 2)} J<br>` +
    `W = ${bruch(zehner(W, 2) + " J", "3.600.000 J/kWh")} ${zeichen(MWh, 1)} <strong data-rolle="mwh">${num(MWh, 1)}</strong> MWh &nbsp; zurück: 0,75 · ${num(MWh, 1)} MWh ${zeichen(zurueck, 1)} <strong data-rolle="zurueck">${num(zurueck, 1)}</strong> MWh<br>` +
    `ein Haushalt am Tag: 3500 kWh : 365 ≈ 9,59 kWh &nbsp; versorgt einen Tag lang: etwa <strong data-rolle="haushalte">${num(Math.round(haushalte / 1000) * 1000, 0)}</strong> Haushalte`);
  setzeText("ps-text", `${V} Millionen m³ Wasser, ${h} m hoch gepumpt, speichern ${num(MWh, 1)} MWh. Zurück kommen ${num(zurueck, 1)} MWh — das reicht etwa ${num(Math.round(haushalte / 1000) * 1000, 0)} Haushalten für einen Tag. Doppelte Höhe oder doppelte Wassermenge: doppelte Energie.`);
}

// ================= 4. Energie im Haushalt =================

// Modellwerte: typische, gerundete Leistung in W und typische Zeit am Tag in min. `zeiten` sind die sieben Stellungen des
// Reglers — je Gerät eigene, weil 6 min beim Föhn und 24 h beim Router üblich sind. `traeger`: womit die Energie das
// Gerät verlässt.
export const GERAETE = {
  herd: { name: "Herdplatte", der: "Die Herdplatte", P: 2000, zeiten: [0, 6, 12, 18, 30, 45, 60], typisch: 4, traeger: "heißer Topf" },
  kocher: { name: "Wasserkocher", der: "Der Wasserkocher", P: 2000, zeiten: [0, 6, 12, 18, 24, 30, 36], typisch: 1, traeger: "heißes Wasser" },
  foehn: { name: "Föhn", der: "Der Föhn", P: 1500, zeiten: [0, 6, 12, 18, 24, 30, 36], typisch: 1, traeger: "warme Luft" },
  konsole: { name: "Spielkonsole", der: "Die Spielkonsole", P: 200, zeiten: [0, 60, 120, 180, 240, 300, 360], typisch: 2, traeger: "warme Luft" },
  tv: { name: "Fernseher", der: "Der Fernseher", P: 100, zeiten: [0, 60, 120, 180, 240, 300, 360], typisch: 3, traeger: "Licht, Schall, warme Luft" },
  router: { name: "WLAN-Router", der: "Der WLAN-Router", P: 10, zeiten: [0, 240, 480, 720, 960, 1200, 1440], typisch: 6, traeger: "Funkwellen, warme Luft" },
  gluehlampe: { name: "Glühlampe", der: "Die Glühlampe", P: 60, zeiten: [0, 60, 120, 180, 240, 300, 360], typisch: 5, traeger: "Infrarot, wenig Licht" },
  led: { name: "LED-Lampe", der: "Die LED-Lampe", P: 8, zeiten: [0, 60, 120, 180, 240, 300, 360], typisch: 5, traeger: "Licht, warme Luft" },
};
const zeitText = (min) => (min === 0 ? "aus" : min < 60 ? `${min} min` : `${num(min / 60, 2)} h`);
// Geldbeträge auf Cent: 109,5 · 0,35 = 38,325 liegt als Gleitkommazahl knapp darunter und würde sonst zu 38,32 €.
const euro = (x) => zwei(x + 1e-9);
const jahresEnergie = (P, min) => (P * min * 365) / 60000;
let hhGeraet = null;

function renderHaushalt() {
  const wer = wahl("hh-geraet"), G4 = GERAETE[wer];
  // Ein neues Gerät beginnt bei seiner typischen Zeit; der Regler wird mitgestellt, damit er nichts anderes zeigt.
  if (wer !== hhGeraet) { document.getElementById("hh-t").value = String(G4.typisch); hhGeraet = wer; }
  const min = G4.zeiten[reglerZahl("hh-t")], preis = reglerZahl("hh-preis"), PkW = G4.P / 1000, h = min / 60;
  setzeText("hh-t-anzeige", min === 0 ? "aus" : zeitText(min));
  setzeText("hh-preis-anzeige", `${zwei(preis)} € je kWh`);
  const svg = flaeche(600, 348, "Acht Geräte eines Haushalts und ihre Energie im Jahr");
  // Oben der Trägerwechsel: Die Elektrizität bringt die Energie, ein anderer Träger nimmt sie mit.
  svg.appendChild(svgEl("rect", { x: 235, y: 18, width: 130, height: 34, rx: 6, class: "si-koerper", "data-rolle": "geraet" }));
  svg.appendChild(svgText(300, 40, G4.name, { class: "si-text" }));
  if (min > 0) {
    pfeil(svg, 40, 35, 230, 35, "blau", { "data-rolle": "hinein" });
    pfeil(svg, 370, 35, 560, 35, "orange", { "data-rolle": "hinaus" });
    svg.appendChild(svgText(135, 24, `${G4.P} J in jeder Sekunde`, { class: "si-text", "data-rolle": "strom-text" }));
    svg.appendChild(svgText(465, 24, "ebenso viel", { class: "si-klein" }));
  }
  svg.appendChild(svgText(135, 54, "Träger: Elektrizität", { class: "si-klein" }));
  svg.appendChild(svgText(465, 54, `Träger: ${G4.traeger}`, { class: "si-klein", "data-rolle": "traeger" }));
  // Darunter die acht Geräte: fester Maßstab, 800 kWh sind 320 Bildpunkte.
  const g = svgEl("g", { "data-diagramm": "geraete" }), x0 = 226, PX = 320 / 800, y0 = 84, zeile = 27;
  svg.appendChild(g);
  for (let w = 0; w <= 800; w += 200) {
    g.appendChild(svgEl("line", { x1: x0 + w * PX, x2: x0 + w * PX, y1: y0 - 6, y2: y0 + 8 * zeile, class: "si-gitter", "data-wert-x": String(w) }));
    g.appendChild(svgText(x0 + w * PX, y0 + 8 * zeile + 16, num(w, 0), { class: "si-achsentext" }));
  }
  g.appendChild(svgText(x0 + 320, y0 + 8 * zeile + 34, "Energie im Jahr in kWh", { class: "si-achsentext", "text-anchor": "end" }));
  let summe = 0, mehr = 0;
  const W = jahresEnergie(G4.P, min), typisch = jahresEnergie(G4.P, G4.zeiten[G4.typisch]);
  Object.entries(GERAETE).forEach(([id, d], i) => {
    const ist = id === wer, m = ist ? min : d.zeiten[d.typisch], w = jahresEnergie(d.P, m), y = y0 + i * zeile;
    summe += w;
    if (!ist && w > W + 1e-9) mehr++;
    g.appendChild(svgText(x0 - 106, y + 13, d.name, { class: ist ? "si-text" : "si-klein", "text-anchor": "end" }));
    g.appendChild(svgText(x0 - 8, y + 13, m === 0 ? `${d.P} W · aus` : `${d.P} W · ${zeitText(m)}`, { class: "si-klein", "text-anchor": "end", "data-rolle": "last", "data-geraet": id }));
    g.appendChild(svgEl("rect", { x: x0, y, width: (w * PX).toFixed(3), height: 17, class: ist ? "si-balken aktiv" : "si-balken", "data-rolle": "energie", "data-geraet": id, "data-wert": String(w) }));
    if (ist && min !== d.zeiten[d.typisch]) g.appendChild(svgEl("rect", { x: x0, y: y - 2, width: (typisch * PX).toFixed(3), height: 21, class: "si-hilfe", "data-rolle": "typisch", "data-wert": String(typisch) }));
    // Der Wert steht rechts vom Balken; hat das gewählte Gerät eine längere gestrichelte Marke, dahinter.
    g.appendChild(svgText(x0 + Math.max(w, ist ? typisch : 0) * PX + 6, y + 13, `${num(w, 1)} kWh`, { class: ist ? "si-gruen-text si-frei" : "si-klein si-frei", "text-anchor": "start", "data-rolle": "energie-text", "data-geraet": id }));
  });
  g.appendChild(svgEl("line", { x1: x0, x2: x0, y1: y0 - 6, y2: y0 + 8 * zeile, class: "si-achse" }));
  if (min !== G4.zeiten[G4.typisch]) svg.appendChild(svgText(x0, y0 + 8 * zeile + 34, "gestrichelt: typische Zeit", { class: "si-klein", "text-anchor": "start", "data-rolle": "legende" }));
  zeige("hh-mount", svg);
  const tag = PkW * h, kosten = W * preis;
  setzeHtml("hh-bilanz",
    `am Tag: W = P · t = ${num(PkW, 3)} kW · ${num(h, 2)} h = <strong data-rolle="tag">${num(tag, 3)}</strong> kWh &nbsp; im Jahr: 365 · ${num(tag, 3)} kWh = <strong data-rolle="jahr">${num(W, 2)}</strong> kWh<br>` +
    `Kosten im Jahr: ${num(W, 2)} kWh · ${zwei(preis)} €/kWh ${zeichen(kosten, 2)} <strong data-rolle="kosten">${euro(kosten)}</strong> €<br>` +
    `alle acht Geräte zusammen: <strong data-rolle="summe">${num(summe, 2)}</strong> kWh, das sind <strong data-rolle="summe-kosten">${euro(summe * preis)}</strong> € im Jahr`);
  const unterschied = W - typisch;
  setzeText("hh-text", (min === 0
    ? `${G4.der} bleibt aus und braucht keine Energie.`
    : `${G4.der} braucht im Jahr ${num(W, 1)} kWh. ` + (mehr === 0 ? "Kein anderes Gerät im Bild braucht mehr." : `${mehr === 1 ? "Ein anderes Gerät" : `${ZAHLWORT[mehr]} andere Geräte`} im Bild ${mehr === 1 ? "braucht" : "brauchen"} mehr.`)) +
    (Math.abs(unterschied) < 1e-9
      ? " Das ist die typische Zeit — verändere sie und beobachte den Balken."
      : ` Gegenüber der typischen Zeit (${zeitText(G4.zeiten[G4.typisch])}) sind das ${num(Math.abs(unterschied), 1)} kWh und ${euro(Math.abs(unterschied) * preis)} € im Jahr ${unterschied > 0 ? "mehr" : "weniger"}.`));
}
const ZAHLWORT = ["Kein", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben"];

// ================= 5. CO₂-Messreihe =================

// Jahresmittelwerte vom Mauna Loa (Hawaii), auf ganze ppm gerundet.
export const CO2 = [[1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414], [2023, 421]];

function renderKlima() {
  const k = reglerZahl("co-k"), [j1, c1] = CO2[k], [j2, c2] = CO2[k + 1], anstieg = (c2 - c1) / (j2 - j1);
  setzeText("co-k-anzeige", `${j1} bis ${j2}`);
  const svg = flaeche(600, 300, "Kohlenstoffdioxid in der Luft");
  const d = diagramm(svg, { name: "co2", x0: 70, y0: 30, b: 480, h: 210, xmin: 1955, xmax: 2025, ymin: 300, ymax: 440, xSchritt: 10, ySchritt: 20, xStellen: 0, yStellen: 0, xName: "Jahr", yName: "CO₂-Anteil in ppm", xText: (x) => String(x) });
  // Das Steigungsdreieck des gewählten Zeitraums: waagerecht der Zeitraum, senkrecht die Zunahme.
  linienzug(d, [[j1, c1], [j2, c1], [j2, c2]], { class: "si-hilfe", "data-rolle": "dreieck" });
  linienzug(d, [[j1, c1], [j2, c2]], { class: "si-sekante", "data-rolle": "sekante" });
  CO2.forEach(([j, c], i) => punkt(d, j, c, i === k || i === k + 1 ? "si-punkt orange" : "si-punkt blau", { "data-rolle": "messpunkt", "data-jahr": String(j), "data-wert": String(c) }));
  svg.appendChild(svgText(d.X((j1 + j2) / 2), d.Y(c1) + 16, `${j2 - j1} a`, { class: "si-klein si-frei" }));
  svg.appendChild(svgText(d.X(j2) + 6, d.Y((c1 + c2) / 2) + 4, `${c2 - c1} ppm`, { class: "si-orange-text si-frei", "text-anchor": "start" }));
  zeige("co-mount", svg);
  setzeHtml("co-bilanz",
    `Zeitraum: ${j2} − ${j1} = ${j2 - j1} a &nbsp; Zunahme: ${c2} ppm − ${c1} ppm = ${c2 - c1} ppm<br>` +
    `mittlerer Anstieg: ${bruch(c2 - c1 + " ppm", j2 - j1 + " a")} ${zeichen(anstieg, 2)} <strong data-rolle="anstieg">${num(anstieg, 2)}</strong> ppm je Jahr`);
  const vorher = k > 0 ? (CO2[k][1] - CO2[k - 1][1]) / (CO2[k][0] - CO2[k - 1][0]) : NaN;
  setzeText("co-text", k === 0
    ? `Von ${j1} bis ${j2} stieg der Anteil im Mittel um ${num(anstieg, 2)} ppm je Jahr. Schieb den Regler weiter und vergleiche.`
    : k < 6
      ? `Von ${j1} bis ${j2} stieg der Anteil im Mittel um ${num(anstieg, 2)} ppm je Jahr, im Jahrzehnt davor um ${num(vorher, 2)} ppm — der Anstieg ist schneller geworden.`
      : `Von ${j1} bis ${j2} sind es ${num(anstieg, 2)} ppm je Jahr, etwas weniger als im Jahrzehnt davor (${num(vorher, 2)} ppm). Drei Jahre sind ein kurzer Zeitraum, in dem einzelne Jahre schwanken; über Jahrzehnte ist der Anstieg immer schneller geworden.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-kraftwerk": {
    q: "Ein Gaskraftwerk setzt in jeder Sekunde 1000 MJ ein und liefert 600 MJ elektrische Energie. Wie groß ist sein Wirkungsgrad?",
    options: ["40 %", "60 %", "1,67 %", "600 %"],
    correct: 1,
    explain: "η = W_nutz : W_ein = 600 MJ : 1000 MJ = 0,6 = 60 %. Die 40 % sind der Anteil, der als Wärme abgegeben wird; 1,67 ist der Kehrwert — ein Wirkungsgrad ist nie größer als 1.",
  },
  "quiz-regenerativ": {
    q: "Ein Wasserkocher mit 2000 W ist 6 Minuten eingeschaltet. Wie viel Energie setzt er um?",
    options: ["12 kWh", "2 kWh", "0,33 kWh", "0,2 kWh"],
    correct: 3,
    explain: "6 min sind 0,1 h, 2000 W sind 2 kW: W = 2 kW · 0,1 h = 0,2 kWh = 720.000 J. 12 kWh entsteht, wenn man die Minuten nicht in Stunden umrechnet.",
  },
  "quiz-speicher": {
    q: "Ein Pumpspeicher hebt dieselbe Wassermenge auf die doppelte Höhe. Was gilt für die gespeicherte Energie?",
    options: ["Sie verdoppelt sich", "Sie bleibt gleich", "Sie vervierfacht sich", "Sie halbiert sich"],
    correct: 0,
    explain: "W = m · g · h ist proportional zu h: doppelte Höhe, doppelte Energie. Zurück kommen davon wieder etwa 75 %.",
  },
  "quiz-haushalt": {
    q: "Welches Gerät braucht an einem Tag am meisten Energie?",
    options: ["Ein Föhn mit 1500 W, 6 min", "Ein Fernseher mit 100 W, 2 h", "Ein WLAN-Router mit 10 W, 24 h", "Ein Toaster mit 900 W, 6 min"],
    correct: 2,
    explain: "W = P · t: Föhn 1,5 kW · 0,1 h = 0,15 kWh, Fernseher 0,1 kW · 2 h = 0,2 kWh, Toaster 0,9 kW · 0,1 h = 0,09 kWh — und der Router 0,01 kW · 24 h = 0,24 kWh. Die kleinste Leistung läuft hier am längsten.",
  },
  "quiz-klima": {
    q: "Von 1980 bis 2000 stieg der CO₂-Anteil von 339 ppm auf 370 ppm. Wie groß war der mittlere Anstieg je Jahr?",
    options: ["31 ppm", "15,5 ppm", "1,55 ppm", "0,65 ppm"],
    correct: 2,
    explain: "Zunahme 370 ppm − 339 ppm = 31 ppm in 20 Jahren: 31 ppm : 20 a = 1,55 ppm je Jahr. 31 ppm ist die ganze Zunahme, 15,5 ppm die Zunahme je Jahrzehnt.",
  },
};

// ================= Start =================

const REGLER = [
  [["kw-art", "kw-ein"], renderKraftwerk],
  [["pv-a", "pv-eta"], renderSolar],
  [["ps-v", "ps-h"], renderSpeicher],
  [["hh-geraet", "hh-t", "hh-preis"], renderHaushalt],
  [["co-k"], renderKlima],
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
