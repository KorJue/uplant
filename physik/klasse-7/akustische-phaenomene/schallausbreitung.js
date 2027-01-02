// Physik, Klasse 7, Akustische Phänomene, Thema 2: Wie breitet sich Schall aus?
//
// Der Weg des Schalls: Er braucht einen Stoff (1), dessen Teilchen den Stoß weitergeben (2), das dauert (3), in jedem Stoff anders lang (4);
// an Flächen kommt er zurück (5) oder wird verschluckt (6). Die Resonanz (7) ist optional.
//
// Drei Abschnitte gehen den Weg über eine Vermutung (assets/vermutung.js): die Glasglocke (1), die Startklappe (3) und der Wettlauf (4).
// Dort zeigen die Widgets beim Messen nur, was zu sehen und abzulesen ist; Regel und Rechnung kommen dazu, wenn das Ergebnis offen ist.
//
// Gerechnet wird mit V aus gemeinsam.js: 340, 1500 und 5200 m/s. Die Zeiten sind so gewählt, dass die Zahlen glatt sind: 34 m Weg je 0,1 s.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, diagramm, linienzug, kurvePunkte, punkt, pfeil, kasten, zufall, V } from "./gemeinsam.js?v=1";
import { mountVermutung, liste } from "../../../assets/vermutung.js?v=1";
import { AUFGABEN } from "./schallausbreitung-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;
const text = (svg, x, y, t, klasse, anker = "middle", mehr = {}) => svg.appendChild(svgText(x, y, t, { class: klasse, "text-anchor": anker, ...mehr }));
// Ein Bogen (Schallfront) um (cx | cy) mit Radius r, nach rechts geöffnet; `weit` ist der halbe Öffnungswinkel in Grad.
function bogen(svg, cx, cy, r, weit, klasse, attr = {}) {
  const a = (weit * Math.PI) / 180, x = cx + r * Math.cos(a), dy = r * Math.sin(a);
  svg.appendChild(svgEl("path", { d: `M ${F2(x)} ${F2(cy - dy)} A ${F2(r)} ${F2(r)} 0 0 1 ${F2(x)} ${F2(cy + dy)}`, class: klasse, fill: "none", ...attr }));
}
function figur(svg, x, y, klasse = "ak-figur", attr = {}) {           // Strichmännchen, Füße bei (x | y)
  svg.appendChild(svgEl("path", { d: `M ${x - 7} ${y} L ${x} ${y - 18} L ${x + 7} ${y} M ${x} ${y - 18} L ${x} ${y - 36} M ${x - 9} ${y - 26} L ${x} ${y - 33} L ${x + 9} ${y - 26}`, class: klasse, fill: "none", ...attr }));
  svg.appendChild(svgEl("circle", { cx: x, cy: y - 42, r: 6, class: klasse }));
}

// ================= 1. Wecker unter der Glasglocke =================

const LUFT = (() => { const r = zufall(5); return Array.from({ length: 60 }, () => [r(), r()]); })();
let vmTraeger = null;
function renderTraeger() {
  const l = reglerZahl("tr-l"), alles = vmTraeger !== null && vmTraeger.frei();
  setzeText("tr-l-anzeige", `${l} %`);
  const svg = flaeche(640, alles ? 300 : 254, "Wecker unter einer Glasglocke, aus der die Luft gepumpt wird");
  svg.appendChild(svgEl("rect", { x: 40, y: 210, width: 330, height: 14, class: "ak-holz" }));
  svg.appendChild(svgEl("path", { d: "M 70 210 L 70 110 Q 70 30 205 30 Q 340 30 340 110 L 340 210 Z", class: "ak-platte" }));
  const n = (LUFT.length * l) / 100;
  LUFT.slice(0, n).forEach(([a, b]) => svg.appendChild(svgEl("circle", { cx: F2(85 + 240 * a), cy: F2(74 + 128 * b), r: 2, class: "ak-teilchen", "data-rolle": "luft" })));
  // Wecker
  svg.appendChild(svgEl("circle", { cx: 150, cy: 168, r: 26, class: "ak-geraet" }));
  for (const x of [132, 168]) svg.appendChild(svgEl("circle", { cx: x, cy: 140, r: 8, class: "ak-kasten orange" }));
  svg.appendChild(svgEl("path", { d: "M 150 168 L 150 152 M 150 168 L 161 174", class: "ak-achse" }));
  svg.appendChild(svgEl("rect", { x: 125, y: 196, width: 50, height: 14, rx: 5, class: "ak-wasser" }));
  for (const r of [40, 56, 72]) bogen(svg, 160, 160, r, 32, "ak-front", { "stroke-opacity": F2(l / 100), "data-rolle": "schall" });
  // Mikrofon
  svg.appendChild(svgEl("circle", { cx: 282, cy: 160, r: 9, class: "ak-geraet" }));
  svg.appendChild(svgEl("line", { x1: 282, x2: 282, y1: 169, y2: 210, class: "ak-draht" }));
  text(svg, 282, 138, "Mikrofon", "ak-klein dunkel ak-frei");
  text(svg, 150, 242, "Wecker auf weicher Unterlage", "ak-klein");
  // Anzeige des Mikrofons
  svg.appendChild(svgEl("rect", { x: 440, y: 60, width: 40, height: 150, class: "ak-gitterkasten" }));
  svg.appendChild(svgEl("rect", { x: 440, y: F2(210 - 1.5 * l), width: 40, height: F2(1.5 * l), class: "ak-balken blau", "data-rolle": "pegel" }));
  for (const w of [0, 50, 100]) { svg.appendChild(svgEl("line", { x1: 480, x2: 488, y1: 210 - 1.5 * w, y2: 210 - 1.5 * w, class: "ak-achse", "data-wert": String(w) })); text(svg, 493, 214 - 1.5 * w, `${w} %`, "ak-achsentext", "start"); }
  text(svg, 460, 42, "Amplitude am Mikrofon", "ak-text");
  // Sender – Träger – Empfänger: erst mit dem Ergebnis, sonst stünde die Antwort schon im Bild.
  if (alles) {
  kasten(svg, 120, 258, 150, 34, "orange", [["Sender: Wecker", "ak-orange-text"]]);
  kasten(svg, 320, 258, 170, 34, l ? "blau" : "rot", [[l ? "Träger: Luft" : "kein Träger", l ? "ak-blau-text" : "ak-rot-text"]], { "data-rolle": "traeger" });
  kasten(svg, 530, 258, 180, 34, l ? "gruen" : "", [["Empfänger: Mikrofon", l ? "ak-gruen-text" : "ak-text"]]);
  pfeil(svg, 198, 275, 232, 275, l ? "blau" : "grau"); pfeil(svg, 408, 275, 437, 275, l ? "blau" : "grau");
  }
  zeige("tr-mount", svg);
  setzeHtml("tr-bilanz", `Luft in der Glocke: <span class="wc">${l} %</span><br>Das Mikrofon misst <span class="wa">${l} %</span> der Amplitude vom Anfang.<br>Den Wecker sieht man unverändert gut.`);
  if (!alles) { setzeText("tr-text", "Lies ab, was das Mikrofon misst, und sieh auch auf den Wecker."); return; }
  setzeText("tr-text", l === 100 ? "Die Glocke ist voller Luft: Der Wecker ist laut zu hören." : l === 0 ? "Keine Luft, kein Schall: Der Klöppel schlägt weiter, man sieht es, aber es ist still." : l <= 30 ? "Nur noch wenige Teilchen können die Schwingung weitergeben. Der Wecker ist kaum noch zu hören." : "Mit weniger Luft wird der Wecker leiser. Zu sehen ist er so gut wie vorher.");
}
vmTraeger = mountVermutung("vm-traeger", {
  frage: "Die Luft wird abgepumpt. Was geschieht mit dem Klingeln?",
  auftrag: "Pumpe Luft ab und schreibe mehrere Messungen ins Protokoll.",
  groessen: { l: { name: "die Luftmenge", spalte: "Luft in der Glocke", zeige: (m) => `${m.l} %` } },
  werte: { p: { name: "Amplitude am Mikrofon", spalte: "Amplitude am Mikrofon", zeige: (m) => `${m.p} %` } },
  messen: () => { const l = reglerZahl("tr-l"); return { l, p: l }; },
  vermutungen: [
    { text: "Es bleibt gleich laut, denn der Wecker klingelt ja genauso weiter.", vorhersage: "misst das Mikrofon bei jeder Luftmenge dieselbe Amplitude.", groesse: "l", misst: "p", noetig: 3, stimmt: (a, b) => a.p === b.p },
    { text: "Je weniger Luft da ist, desto leiser wird es.", vorhersage: "wird die Amplitude mit jedem Abpumpen kleiner.", groesse: "l", misst: "p", noetig: 3, stimmt: (a, b) => a.p < b.p },
    { text: "Je weniger Luft da ist, desto lauter wird es, denn nichts bremst den Schall mehr.", vorhersage: "wird die Amplitude mit jedem Abpumpen größer.", groesse: "l", misst: "p", noetig: 3, stimmt: (a, b) => a.p > b.p },
  ],
  beiAenderung: () => renderTraeger(),
});

// ================= 2. Teilchen geben den Stoß weiter =================

const TE = { f: 0.5, v: 34, breite: 204, x0: 62, px: 550 / 204 };       // 0,5 Schwingungen je ms (500 Hz), 34 cm je ms
const auslenkung = (x, t) => (t <= x / TE.v ? 0 : Math.sin(2 * Math.PI * TE.f * (t - x / TE.v)));
function renderTeilchen() {
  const t = reglerZahl("te-t"), A = 8, svg = flaeche(640, 250, "Teilchen der Luft vor einer Lautsprechermembran");
  setzeText("te-t-anzeige", `${num(t, 2)} ms`);
  const X = (cm) => TE.x0 + cm * TE.px;
  const m = X(0) - 6 + A * auslenkung(-1e-6, t);
  svg.appendChild(svgEl("rect", { x: F2(m - 8), y: 56, width: 8, height: 124, class: "ak-kasten violett", "data-rolle": "membran" }));
  text(svg, 34, 200, "Membran", "ak-violett-text");
  // Jede Verdichtung startet, wenn die Membran durch die Ruhelage nach rechts schwingt: bei 0, 2, 4 … ms.
  const berge = [0, 1, 2].map((n) => TE.v * (t - 2 * n)).filter((x) => x > 0.01 && x <= TE.breite + 0.01);
  for (const b of berge) svg.appendChild(svgEl("rect", { x: F2(X(b) - 30), y: 50, width: 60, height: 136, class: "ak-flaeche", "data-rolle": "verdichtung", "data-wert": num(b, 1) }));
  for (let zeile = 0; zeile < 6; zeile++) for (let i = 0; i <= 50; i++) {
    const ruhe = i * 4 + (zeile % 2 ? 2 : 0), wahlT = zeile === 2 && ruhe === 100;
    svg.appendChild(svgEl("circle", { cx: F2(X(ruhe) + A * auslenkung(ruhe, t)), cy: 62 + zeile * 22, r: wahlT ? 6 : 3.2, class: `ak-teilchen${wahlT ? " wahl" : ""}`, "data-ruhe": String(ruhe), ...(wahlT ? { "data-rolle": "wahl" } : {}) }));
  }
  svg.appendChild(svgEl("line", { x1: F2(X(100)), x2: F2(X(100)), y1: 40, y2: 192, class: "ak-hilfe" }));
  berge.forEach((b, i) => { svg.appendChild(svgEl("path", { d: `M ${F2(X(b))} 46 L ${F2(X(b) - 5)} 36 L ${F2(X(b) + 5)} 36 Z`, class: "ak-spitze gruen" })); text(svg, X(b), 30, `${i + 1}. Verdichtung`, "ak-gruen-text", b > 190 ? "end" : b < 14 ? "start" : "middle"); });
  for (let cm = 0; cm <= 200; cm += 20) { svg.appendChild(svgEl("line", { x1: F2(X(cm)), x2: F2(X(cm)), y1: 206, y2: 212, class: "ak-achse", "data-wert-x": String(cm) })); text(svg, X(cm), 226, String(cm), "ak-achsentext"); }
  text(svg, X(200), 243, "Entfernung von der Membran in cm", "ak-achsentext", "end");
  zeige("te-mount", svg);
  const y = auslenkung(100, t), weg = TE.v * t;
  setzeHtml("te-bilanz", `Erste Verdichtung: ${num(t, 2)} ms · 34 cm je ms = <span class="wc">${num(weg, 1)} cm</span> von der Membran entfernt<br>Unterwegs: ${berge.length === 0 ? "noch keine Verdichtung" : berge.length === 1 ? "eine Verdichtung" : `${berge.length} Verdichtungen`}<br>Oranges Teilchen: Sein Platz ist 100 cm vor der Membran. Gerade ist es ${Math.abs(y) < 0.02 ? "genau dort" : y > 0 ? "etwas rechts davon" : "etwas links davon"}.`);
  setzeText("te-text", t === 0 ? "Noch ist alles ruhig. Die Membran schwingt gleich nach rechts und schiebt die ersten Teilchen zusammen."
    : t < 100 / 34 ? "Die erste Verdichtung wandert nach rechts. Das orange Teilchen weiß davon noch nichts."
      : "Die Verdichtungen sind am orangen Teilchen vorbeigezogen. Es schwingt hin und her, bleibt aber an seinem Platz.");
}

// ================= 3. Startklappe =================

const TON = ["", "groß, tief", "klein, hoch"], SCHLAG = ["", "sanft", "kräftig"];
let vmTempo = null;
function renderGeschwindigkeit() {
  const hoch = Number(wahl("ge-h")) === 2, kraeftig = Number(wahl("ge-l")) === 2, alles = vmTempo !== null && vmTempo.frei();
  const s = reglerZahl("ge-s"), t = reglerZahl("ge-t"), da = s / V.luft, weg = Math.min(V.luft * t, 380), svg = flaeche(640, 230, "Startklappe auf dem Sportplatz");
  setzeText("ge-s-anzeige", `${s} m`); setzeText("ge-t-anzeige", `${num(t, 2)} s`);
  const px = 1.5, x0 = 50, y = 150, X = (m) => x0 + m * px, an = V.luft * t >= s - 1e-9;
  svg.appendChild(svgEl("line", { x1: 20, x2: 620, y1: y, y2: y, class: "ak-boden" }));
  for (let m = 0; m <= 360; m += 50) { svg.appendChild(svgEl("line", { x1: F2(X(m)), x2: F2(X(m)), y1: y + 8, y2: y + 14, class: "ak-achse", "data-wert-x": String(m) })); text(svg, X(m), y + 28, String(m), "ak-achsentext"); }
  text(svg, X(350), y + 46, "Weg in m", "ak-achsentext", "end");
  figur(svg, x0, y); figur(svg, X(s), y, "ak-figur", { "data-rolle": "hoerer" });
  text(svg, x0, y - 60, "Petra", "ak-text"); text(svg, X(s), y - (an ? 82 : 60), an ? "Johannes hört es!" : "Johannes", an ? "ak-gruen-text" : "ak-text", X(s) > 540 ? "end" : "middle");
  const lang = hoch ? 12 : 24;                                // die Klappe: zwei Bretter mit einem Gelenk
  svg.appendChild(svgEl("path", { d: `M ${x0 + 10} ${y - 24} L ${x0 + 10 + lang} ${F2(y - 24 - 0.4 * lang)} M ${x0 + 10} ${y - 24} L ${x0 + 10 + lang} ${F2(y - 24 - 0.2 * lang)}`, class: "ak-schwinger duenn", "data-rolle": "klappe" }));
  const dick = kraeftig ? {} : { "stroke-width": 1.2 };      // sanfter Schlag: dünnere Front, gleich weit
  if (t > 0) { for (const zurueck of [0, 8, 16]) if (weg * px > 14 + zurueck) bogen(svg, x0, y - 26, weg * px - zurueck, Math.min(40, 2600 / (weg * px)), "ak-front", zurueck ? { ...dick, "stroke-opacity": zurueck === 8 ? 0.5 : 0.25 } : { ...dick, "data-rolle": "front", "data-wert": String(runde(weg, 1)) }); }
  zeige("ge-mount", svg);
  if (!alles) {
    setzeHtml("ge-bilanz", `Nach ${num(t, 2)} s ist der Schall <span class="wc">${num(V.luft * t, 1)} m</span> weit gekommen.<br>${an ? `Johannes steht ${s} m entfernt und hört den Schlag nach <span class="wa">${num(da, 1)} s</span>.` : `Bis zu Johannes fehlen noch ${num(s - V.luft * t, 1)} m.`}`);
    setzeText("ge-text", t === 0 ? "Die Klappe schlägt zu. Johannes sieht es sofort und startet die Stoppuhr." : an ? "Der Schall ist da, Johannes stoppt die Uhr. Notiere die Messung." : "Der Schall ist noch unterwegs. Johannes sieht die geschlossene Klappe, hört aber noch nichts.");
    return;
  }
  setzeHtml("ge-bilanz", `Nach ${num(t, 2)} s ist der Schall ${num(t, 2)} s · 340 m/s = <span class="wc">${num(V.luft * t, 1)} m</span> weit gekommen.<br>${an ? `Johannes steht ${s} m entfernt und hört den Schlag nach ${num(da, 1)} s: Weg : Zeit = ${s} m : ${num(da, 1)} s = <span class="wa">340 m/s</span>` : `Bis zu Johannes fehlen noch ${num(s - V.luft * t, 1)} m.`}`);
  setzeText("ge-text", t === 0 ? "Die Klappe schlägt zu. Johannes sieht es sofort und startet die Stoppuhr." : an ? "Der Schall ist da, Johannes stoppt die Uhr. Ändere die Entfernung: Weg durch Zeit ergibt immer dasselbe." : "Der Schall ist noch unterwegs. Johannes sieht die geschlossene Klappe, hört aber noch nichts.");
}
vmTempo = mountVermutung("vm-geschwindigkeit", {
  frage: "Kommt jeder Schall gleich schnell an?",
  auftrag: "Stelle Entfernung, Klappe und Schlag ein und schiebe die Zeit, bis Johannes den Schlag hört. Dann notiere.",
  groessen: { s: { name: "die Entfernung", spalte: "Entfernung", zeige: (m) => `${m.s} m` }, h: { name: "die Klappe", spalte: "Klappe", zeige: (m) => TON[m.h] }, l: { name: "der Schlag", spalte: "Schlag", zeige: (m) => SCHLAG[m.l] } },
  werte: { zeit: { name: "Gestoppte Zeit", spalte: "Zeit bis zum Hören", zeige: (m) => `${num(m.zeit, 1)} s` }, jeS: { name: "Weg durch Zeit", spalte: "Weg : Zeit", zeige: (m) => `${num(m.jeS, 0)} m in 1 s` } },
  messen: () => {
    const s = reglerZahl("ge-s");
    if (V.luft * reglerZahl("ge-t") < s - 1e-9) return { fehlt: "Johannes hat noch nichts gehört. Schiebe die Zeit weiter, bis der Schall bei ihm ist." };
    const zeit = runde(s / V.luft, 1);                       // alle Entfernungen sind Vielfache von 34 m: Die Zeit ist auf 0,1 s genau
    return { s, h: Number(wahl("ge-h")), l: Number(wahl("ge-l")), zeit, jeS: runde(s / zeit, 0) };
  },
  vermutungen: [
    { text: "Ein lauter Schlag ist schneller da als ein leiser.", vorhersage: "stoppt Johannes beim kräftigen Schlag eine kürzere Zeit als beim sanften.", groesse: "l", misst: "zeit", stimmt: (a, b) => b.zeit < a.zeit },
    { text: "Hohe Töne sind schneller da als tiefe.", vorhersage: "stoppt Johannes bei der kleinen Klappe eine kürzere Zeit als bei der großen.", groesse: "h", misst: "zeit", stimmt: (a, b) => b.zeit < a.zeit },
    { text: "Auf einem langen Weg wird der Schall immer langsamer.", vorhersage: "legt er bei größerer Entfernung im Mittel weniger Meter in einer Sekunde zurück.", groesse: "s", misst: "jeS", noetig: 3, stimmt: (a, b) => b.jeS < a.jeS },
    { text: "Der Schall legt in jeder Sekunde gleich viele Meter zurück, egal wie weit es ist.", vorhersage: "ergibt Weg durch Zeit bei jeder Entfernung dasselbe.", groesse: "s", misst: "jeS", noetig: 3, stimmt: (a, b) => b.jeS === a.jeS },
  ],
  beiAenderung: () => renderGeschwindigkeit(),
});

// ================= 4. Wettlauf =================

let vmStoffe = null;
const BAHNEN = [["eisen", "Eisen", "eisen"], ["wasser", "Wasser", "wasser"], ["luft", "Luft", ""]];
function renderStoffe() {
  const t = reglerZahl("st-t"), ziel = 1000, svg = flaeche(640, 270, "Schall läuft 1000 m weit durch Eisen, Wasser und Luft"), x0 = 90, px = 0.48;
  setzeText("st-t-anzeige", `${num(t, 2)} s`);
  BAHNEN.forEach(([id, name, kl], i) => {
    const y = 34 + i * 62, weg = Math.min(V[id] * t, ziel), fertig = V[id] * t >= ziel;
    svg.appendChild(svgEl("rect", { x: x0, y, width: ziel * px, height: 42, class: `ak-stoff ${kl}`.trim() }));
    text(svg, x0 - 10, y + 26, name, "ak-text", "end");
    if (weg > 0) svg.appendChild(svgEl("line", { x1: F2(x0 + weg * px), x2: F2(x0 + weg * px), y1: y + 3, y2: y + 39, class: "ak-front", "data-rolle": id, "data-wert": String(runde(weg, 1)) }));
    text(svg, Math.min(Math.max(x0 + weg * px - 8, x0 + 62), x0 + ziel * px - 8), y + 26, `${num(weg, 0)} m`, fertig ? "ak-gruen-text ak-frei" : "ak-blau-text ak-frei", "end");
  });
  for (let m = 0; m <= 1000; m += 200) { svg.appendChild(svgEl("line", { x1: F2(x0 + m * px), x2: F2(x0 + m * px), y1: 212, y2: 218, class: "ak-achse", "data-wert-x": String(m) })); text(svg, x0 + m * px, 232, String(m), "ak-achsentext"); }
  text(svg, x0 + 1000 * px, 250, "Weg in m", "ak-achsentext", "end");
  zeige("st-mount", svg);
  const alles = vmStoffe !== null && vmStoffe.frei();       // ohne Ergebnis nur Ort und Zeit, keine Geschwindigkeiten
  const zeile = ([id, name]) => !alles ? (V[id] * t >= ziel ? `${name}: <span class="wa">im Ziel</span> nach ${num(ziel / V[id], 2)} s` : `${name}: <span class="wc">${num(V[id] * t, 0)} m</span> weit`) : `${name}: ${V[id] * t >= ziel ? `<span class="wa">im Ziel</span> nach 1000 m : ${V[id]} m/s ${gl(ziel / V[id], 2)} s` : `${num(t, 2)} s · ${V[id]} m/s = <span class="wc">${num(V[id] * t, 1)} m</span>`}`;
  setzeHtml("st-bilanz", BAHNEN.map(zeile).join("<br>"));
  const n = BAHNEN.filter(([id]) => V[id] * t >= ziel).length;
  setzeText("st-text", t === 0 ? "Alle drei starten gleichzeitig." : n === 0 ? "Im Eisen ist der Schall schon weit voraus." : n === 1 ? "Durch das Eisen ist der Schall im Ziel. In der Luft hat er gerade erst angefangen." : n === 2 ? "Eisen und Wasser sind im Ziel. In der Luft ist der Schall noch unterwegs." : "Jetzt ist auch der Schall in der Luft angekommen, rund fünfzehnmal so spät wie im Eisen.");
}
const NAMEN = { eisen: "Eisen", wasser: "Wasser", luft: "Luft" };
const zuerst = (stoff) => (messungen) => {
  const fehlt = Object.keys(NAMEN).filter((id) => !messungen.some((m) => m.stoff === id));
  if (fehlt.length) return { fehlt: `Noch nicht im Ziel: ${liste(fehlt.map((id) => NAMEN[id]))}. Schiebe die Zeit weiter und notiere noch einmal.` };
  const folge = messungen.map((m, i) => [m, i]).sort((a, b) => a[0].zeit - b[0].zeit);
  return { gestuetzt: folge[0][0].stoff === stoff, belege: folge.map(([, i]) => i), satz: `Für 1000 m braucht der Schall ${liste(folge.map(([m]) => `durch ${NAMEN[m.stoff]} ${num(m.zeit, 2)} s`))}.`, fazit: "Für diese drei Stoffe ist die Frage beantwortet. Ob es in anderen noch schneller geht, weißt du damit nicht." };
};
vmStoffe = mountVermutung("vm-stoffe", {
  frage: "In welchem Stoff ist der Schall zuerst im Ziel?",
  auftrag: "Schiebe die Zeit weiter. Der Knopf schreibt alle Stoffe ins Protokoll, in denen der Schall schon angekommen ist.",
  groessen: { stoff: { name: "der Stoff", spalte: "Stoff", zeige: (m) => NAMEN[m.stoff] } },
  werte: { zeit: { name: "Zeit für 1000 m", spalte: "Zeit für 1000 m", zeige: (m) => `${num(m.zeit, 2)} s` } },
  messen: () => {
    const t = reglerZahl("st-t"), da = BAHNEN.filter(([id]) => V[id] * t >= 1000).map(([stoff]) => ({ stoff, zeit: runde(1000 / V[stoff], 2) }));
    return da.length ? da : { fehlt: "Der Schall ist noch nirgends im Ziel. Schiebe die Zeit weiter." };
  },
  vermutungen: [
    { text: "In der Luft, denn dort ist ihm am wenigsten im Weg.", vorhersage: "hat die Luft die kürzeste Zeit.", pruefe: zuerst("luft") },
    { text: "Im Wasser, denn Wale hören sich über viele Kilometer.", vorhersage: "hat das Wasser die kürzeste Zeit.", pruefe: zuerst("wasser") },
    { text: "Im Eisen, denn dort halten die Teilchen am festesten zusammen.", vorhersage: "hat das Eisen die kürzeste Zeit.", pruefe: zuerst("eisen") },
  ],
  beiAenderung: () => renderStoffe(),
});

// ================= 5. Echo =================

// Die Stufen sind so gewählt, dass das Echo nach `k` Zehntelsekunden zurück ist: Luft 17 m, Wasser 75 m je Stufe.
const ECHO = { berg: { je: 17, v: V.luft }, schiff: { je: 75, v: V.wasser } };
function renderEcho() {
  const w = wahl("ec-w"), E = ECHO[w], k = reglerZahl("ec-d"), d = E.je * k, t = reglerZahl("ec-t"), T = k / 10, gelaufen = E.v * t, hin = gelaufen <= d + 1e-9, zurueck = gelaufen >= 2 * d - 1e-9;
  setzeText("ec-d-anzeige", `${num(d, 1)} m`); setzeText("ec-t-anzeige", `${num(t, 2)} s`);
  const ort = hin ? gelaufen : Math.max(0, 2 * d - gelaufen), max = 20 * E.je;
  const svg = flaeche(640, 300, w === "berg" ? "Ruf und Echo vor einer Felswand" : "Echolot unter einem Schiff");
  if (w === "berg") {
    const px = 500 / max, x0 = 70, y = 190, X = (m) => x0 + m * px;
    svg.appendChild(svgEl("line", { x1: 20, x2: 620, y1: y, y2: y, class: "ak-boden" }));
    svg.appendChild(svgEl("path", { d: `M ${F2(X(d))} ${y} L ${F2(X(d))} 46 L ${F2(X(d) + 22)} 32 L ${F2(X(d) + 44)} 52 L ${F2(X(d) + 44)} ${y} Z`, class: "ak-stoff stein", "data-rolle": "wand" }));
    figur(svg, x0, y); text(svg, x0, y - 60, "Thomas", "ak-text");
    if (t > 0 && !zurueck) { svg.appendChild(svgEl("line", { x1: F2(X(ort)), x2: F2(X(ort)), y1: 110, y2: 182, class: hin ? "ak-front" : "ak-front rueck", "data-rolle": "front", "data-wert": String(runde(ort, 2)) })); pfeil(svg, X(ort), 100, X(ort) + (hin ? 26 : -26), 100, hin ? "blau" : "orange"); }
    for (let m = 0; m <= max; m += 50) { svg.appendChild(svgEl("line", { x1: F2(X(m)), x2: F2(X(m)), y1: y + 6, y2: y + 12, class: "ak-achse", "data-wert-x": String(m) })); text(svg, X(m), y + 26, String(m), "ak-achsentext"); }
    text(svg, X(max), y + 46, "Entfernung in m", "ak-achsentext", "end");
  } else {
    const px = 210 / max, y0 = 60, Y = (m) => y0 + m * px;
    svg.appendChild(svgEl("rect", { x: 90, y: y0, width: 460, height: 234, class: "ak-wasser" }));
    svg.appendChild(svgEl("path", { d: `M 90 ${F2(Y(d))} L 550 ${F2(Y(d))} L 550 294 L 90 294 Z`, class: "ak-stoff stein", "data-rolle": "wand" }));
    svg.appendChild(svgEl("path", { d: `M 250 ${y0 - 24} L 400 ${y0 - 24} L 380 ${y0 + 2} L 270 ${y0 + 2} Z`, class: "ak-holz" })); svg.appendChild(svgEl("rect", { x: 300, y: y0 - 44, width: 44, height: 20, class: "ak-kasten" }));
    if (t > 0 && !zurueck) { svg.appendChild(svgEl("line", { x1: 292, x2: 358, y1: F2(Y(ort)), y2: F2(Y(ort)), class: hin ? "ak-front" : "ak-front rueck", "data-rolle": "front", "data-wert": String(runde(ort, 2)) })); pfeil(svg, 380, Y(ort), 380, Y(ort) + (hin ? 24 : -24), hin ? "blau" : "orange"); }
    for (let m = 0; m <= max; m += 300) { svg.appendChild(svgEl("line", { x1: 82, x2: 90, y1: F2(Y(m)), y2: F2(Y(m)), class: "ak-achse", "data-wert": String(m) })); text(svg, 76, Y(m) + 4, String(m), "ak-achsentext", "end"); }
    text(svg, 20, 46, "Tiefe in m", "ak-achsentext", "start");
  }
  zeige("ec-mount", svg);
  setzeHtml("ec-bilanz", `Der Schall ist ${num(t, 2)} s · ${E.v} m/s = <span class="wc">${num(gelaufen, 1)} m</span> gelaufen.<br>Hin und zurück sind es 2 · ${num(d, 1)} m = ${num(2 * d, 1)} m, dafür braucht er ${num(T, 2)} s.<br>Rückwärts gerechnet: ${num(T, 2)} s · ${E.v} m/s : 2 = <span class="wr">${num(d, 1)} m</span>`);
  setzeText("ec-text", zurueck ? (w === "berg" && T < 0.1 - 1e-9 ? "Das Echo war schon nach weniger als 0,1 s zurück. Der Ruf und das Echo verschmelzen: Man hört Nachhall." : "Das Echo ist wieder da.") : t === 0 ? "Gleich geht der Schall los." : hin ? (Math.abs(gelaufen - d) < 1e-6 ? "Der Schall trifft gerade auf und wird reflektiert. Die Hälfte der Zeit ist um." : "Der Schall ist auf dem Hinweg.") : "Der Schall ist auf dem Rückweg.");
}

// ================= 6. Reflexion und Absorption =================

// Anteil, der verschluckt wird, bei mittlerer Tonhöhe (Technische Regel ASR A3.7, Anhang 2).
const WAENDE = { beton: [0.04, "stein"], filz: [0.18, "orange"], teppich: [0.57, "orange"], schaum: [0.95, "violett"] };
const reste = (a, n) => { const r = [100]; for (let i = 0; i < n; i++) r.push(runde(r[i] * (1 - a), 1)); return r; };   // mit den angezeigten Zahlen weitergerechnet
function renderAbsorption() {
  const m = wahl("ab-m"), [a] = WAENDE[m], n = reglerZahl("ab-n"), r = reste(a, n), q = runde(1 - a, 2);
  setzeText("ab-n-anzeige", String(n));
  const svg = flaeche(640, 330, "Schall wird zwischen zwei Wänden hin und her reflektiert"), oben = 30, unten = 130, x0 = 40, dx = 78;
  for (const y of [oben - 12, unten]) svg.appendChild(svgEl("rect", { x: 30, y, width: 580, height: 12, class: m === "beton" ? "ak-stoff stein" : m === "schaum" ? "ak-kasten violett" : "ak-holz" }));
  r.forEach((w, i) => { if (w > 0) svg.appendChild(svgEl("line", { x1: x0 + i * dx, x2: x0 + (i + 1) * dx, y1: i % 2 ? unten : oben, y2: i % 2 ? oben : unten, class: "ak-schall", style: `stroke-width:${F2(Math.max(0.6, w / 10))}`, "data-rolle": "strahl", "data-wert": String(w) })); });
  const d = diagramm(svg, { name: "rest", x0: 60, y0: 176, b: 540, h: 110, xmin: -0.5, xmax: 6.5, ymin: 0, ymax: 100, xSchritt: 1, ySchritt: 25, xName: "Anzahl der Reflexionen", yName: "" });
  text(d.g, 600, 166, "Schall, der noch da ist (in Teilen)", "ak-achsentext", "end");      // rechts, weil links die Zahl 100 über dem Balken steht
  r.forEach((w, i) => { d.g.appendChild(svgEl("rect", { x: F2(d.X(i - 0.3)), y: F2(d.Y(w)), width: F2(d.X(0.3) - d.X(-0.3)), height: F2(d.Y(0) - d.Y(w)), class: "ak-balken blau", "data-rolle": "rest", "data-wert": String(w) })); text(d.g, d.X(i), d.Y(w) - 5, num(w, 1), "ak-klein dunkel ak-frei"); });
  zeige("ab-mount", svg);
  setzeHtml("ab-bilanz", `Bei jeder Reflexion werden ${num(100 * a, 0)} von 100 Teilen verschluckt, ${num(100 * q, 0)} von 100 bleiben übrig.<br>${n === 0 ? "Noch keine Reflexion: 100 Teile." : `Nach ${n} ${n === 1 ? "Reflexion" : "Reflexionen"}: ${num(r[n - 1], 1)} · ${num(q, 2)} ${Math.abs(r[n - 1] * q - r[n]) < 1e-9 ? "=" : "≈"} <span class="wc">${num(r[n], 1)} Teile</span>`}`);
  setzeText("ab-text", n === 0 ? "Der Schall läuft los. Lass ihn auf die Wände treffen." : { beton: "Beton ist glatt und hart. Fast der ganze Schall kommt zurück, immer wieder: Es hallt lange.", filz: "Der dünne Teppich schluckt bei jeder Reflexion etwas. Der Hall klingt schneller ab.", teppich: "Ein dicker, weicher Teppich lässt bei jeder Reflexion nicht einmal die Hälfte übrig.", schaum: "Schaumstoff schluckt fast alles beim ersten Mal. So sind Tonstudios verkleidet: Dort hallt es nicht." }[m]);
}

// ================= 7. Resonanz (optional) =================

const RS = { f0: 440, b: 2 };                              // Modell: schon 2 Hz daneben schwingt die zweite nur noch mit 71 % der größten Amplitude
const mit = (f) => 100 / Math.sqrt(1 + ((f - RS.f0) / RS.b) ** 2);
function renderResonanz() {
  const f = reglerZahl("rs-f"), a = mit(f), svg = flaeche(640, 340, "Zwei Stimmgabeln und die Resonanzkurve");
  setzeText("rs-f-anzeige", `${f} Hz`);
  const gabel = (x, amp, kl, rolle) => { for (const s of [-1, 1]) for (const v of [-1, 1]) svg.appendChild(svgEl("path", { d: `M ${x} 92 Q ${x + 14 * s} 88 ${x + 14 * s} 70 L ${F2(x + 14 * s + v * amp)} 20`, class: `ak-schwinger duenn ${kl}`.trim(), fill: "none", "data-rolle": rolle })); svg.appendChild(svgEl("line", { x1: x, x2: x, y1: 92, y2: 112, class: "ak-schwinger" })); svg.appendChild(svgEl("rect", { x: x - 48, y: 112, width: 96, height: 24, class: "ak-holz" })); };
  gabel(190, 7, "", "erste"); gabel(430, (7 * a) / 100, "", "zweite");
  text(svg, 190, 129, `${f} Hz`, "ak-blau-text"); text(svg, 430, 129, "440 Hz", "ak-orange-text");
  for (const r of [60, 84, 108]) bogen(svg, 200, 56, r, 22, "ak-front");
  const d = diagramm(svg, { name: "resonanz", x0: 60, y0: 174, b: 530, h: 110, xmin: 420, xmax: 460, ymin: 0, ymax: 100, xSchritt: 5, ySchritt: 50, xName: "Frequenz der ersten Stimmgabel in Hz", yName: "So stark schwingt die zweite mit, in %" });
  linienzug(d, kurvePunkte(mit, 420, 460, 400), { class: "ak-kurve", "data-rolle": "kurve" });
  punkt(d, f, a, "ak-punkt orange", { r: 7, "data-rolle": "jetzt" });
  zeige("rs-mount", svg);
  setzeHtml("rs-bilanz", `Erste Stimmgabel <span class="wc">${f} Hz</span>, zweite Stimmgabel <span class="wb">440 Hz</span>: Unterschied ${Math.abs(f - 440)} Hz<br>Die zweite schwingt mit <span class="wa">${num(a, 0)} %</span> der größtmöglichen Amplitude mit (Modellrechnung).`);
  setzeText("rs-text", f === 440 ? "Resonanz: Beide haben dieselbe Frequenz. Hältst du die erste fest, klingt die zweite weiter." : Math.abs(f - 440) <= 3 ? "Fast getroffen: Die zweite schwingt deutlich mit." : "Die zweite Stimmgabel schwingt kaum mit. Ihre Frequenz passt nicht.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-traeger": {
    q: "Zwei Astronautinnen arbeiten außen an der Raumstation, ihr Funk ist ausgefallen. Wie können sie sich trotzdem verständigen?",
    options: ["Sie rufen sehr laut.", "Sie drücken ihre Helme aneinander und sprechen.", "Sie sprechen sehr tief, tiefe Töne kommen überall durch.", "Gar nicht, denn Schall gibt es nur auf der Erde."],
    correct: 1,
    explain: "Zwischen ihnen ist kein Stoff, der Schall tragen könnte. Berühren sich die Helme, wandert die Schwingung durch das feste Material und die Luft in den Helmen bis zum Ohr.",
  },
  "quiz-teilchen": {
    q: "Ein Lautsprecher spielt einen Ton. Was geschieht mit einem Luftteilchen 1 m vor ihm?",
    options: ["Es fliegt mit 340 m/s vom Lautsprecher weg.", "Es bewegt sich gar nicht, nur der Schall bewegt sich.", "Es wandert in Wellenlinien zu den Zuhörern.", "Es schwingt um seinen Platz und stößt die Nachbarn an."],
    correct: 3,
    explain: "Die Teilchen bleiben im Mittel an ihrem Platz. Weitergegeben wird nur der Stoß: Deshalb wandern Verdichtungen und Verdünnungen durch den Raum, aber kein Wind.",
  },
  "quiz-geschwindigkeit": {
    q: "Eine Blaskapelle spielt 170 m entfernt auf einer Bühne. Was stimmt?",
    options: ["Die hohen Töne der Flöten kommen vor den tiefen der Tuba an.", "Die lauten Trommeln hört man zuerst.", "Alle Töne kommen gleichzeitig an, eine halbe Sekunde verspätet.", "Man hört alles in dem Augenblick, in dem es gespielt wird."],
    correct: 2,
    explain: "170 m : 340 m/s = 0,5 s. Die Schallgeschwindigkeit hängt weder von der Tonhöhe noch von der Lautstärke ab. Sonst klänge Musik aus der Ferne völlig durcheinander.",
  },
  "quiz-stoffe": {
    q: "Ein Wal singt. Ein Schiff 3000 m weiter hört ihn mit einem Mikrofon im Wasser. Nach welcher Zeit?",
    options: ["nach 2 s", "nach etwa 8,8 s", "nach 0,5 s", "sofort"],
    correct: 0,
    explain: "Im Wasser sind es 1500 m in jeder Sekunde, also 3000 : 1500 = 2 s. Die 8,8 s gälten für die Luft: 3000 : 340 ≈ 8,8.",
  },
  "quiz-echo": {
    q: "Caroline ruft gegen eine Felswand und hört das Echo nach 1 s. Wie weit ist die Wand entfernt?",
    options: ["340 m", "680 m", "34 m", "170 m"],
    correct: 3,
    explain: "In 1 s läuft der Schall 340 m, aber hin und zurück. Bis zur Wand ist es die Hälfte: 170 m.",
  },
  "quiz-absorption": {
    q: "In der Mensa ist es unerträglich laut, weil es so hallt. Was hilft am meisten?",
    options: ["Platten aus porösem Schaumstoff an die Decke hängen", "Die Wände glatt verputzen und weiß streichen", "Große Fenster einbauen", "Den Boden mit glatten Fliesen belegen"],
    correct: 0,
    explain: "Poröse, weiche Platten absorbieren den Schall. Putz, Glas und Fliesen sind glatt und hart: Sie reflektieren ihn fast vollständig, und es hallt weiter.",
  },
  "quiz-resonanz": {
    q: "Zwei gleiche Gitarren stehen nebeneinander. Auf der einen zupfst du die tiefste Saite. Was passiert an der anderen?",
    options: ["Alle Saiten klingen gleich stark mit.", "Nichts, denn niemand berührt sie.", "Ihre tiefste Saite beginnt zu schwingen.", "Ihre höchste Saite beginnt zu schwingen."],
    correct: 2,
    explain: "Die tiefste Saite der zweiten Gitarre hat dieselbe Eigenfrequenz wie die gezupfte. Nur bei ihr kommt jeder kleine Stoß im richtigen Takt: Sie schwingt mit.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["tr-l"], renderTraeger);
an(["te-t"], renderTeilchen);
an(["ge-s", "ge-t", "ge-h", "ge-l"], renderGeschwindigkeit);
an(["st-t"], renderStoffe);
an(["ec-w", "ec-d", "ec-t"], renderEcho);
an(["ab-m", "ab-n"], renderAbsorption);
an(["rs-f"], renderResonanz);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
