// Seite 1 „Erweiterung der menschlichen Sinne“ der Einheit „Sensoren im Alltag“ (Physik, Klasse 10; TF 11, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Sinne und Sensoren: Frequenzleiter, wer nimmt welche Schwingung wahr?
//   2. Signalkette: Umwelt → Sensor → Übertragung → Verarbeitung → Ausgabe, daneben der menschliche Körper
//   3. Heißleiter: Temperatur → Widerstand, Kennlinie aufnehmen und rückwärts lesen
//   4. Spannungsteiler: Widerstand → Spannung (Reihenschaltung aus TF 9)
//   5. Schwelle: Spannung → an oder aus, und warum man zwei Schwellen braucht
//   6. Vom Signal zur Zahl: Stufen und Abtasten
//   7. Dehnungsmessstreifen (optional)
// Die Übungsaufgaben stehen in sinne-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, kasten, U0, ntc, platin, ldr } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./sinne-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;

// ================= 1. Frequenzleiter =================

// Hörbereiche, gerundet: Elefant und Hund nach Heffner und Heffner (Säugetiere im Vergleich), Fledermaus je nach Art sehr
// verschieden, hier die in Übersichten übliche Spanne; Ultraschallsensoren an Autos arbeiten bei etwa 40 bis 60 kHz.
const HOERER = [
  { id: "elefant", name: "Elefant", von: 16, bis: 12000, farbe: "orange" },
  { id: "mensch", name: "Mensch", von: 20, bis: 20000, farbe: "orange" },
  { id: "hund", name: "Hund", von: 67, bis: 45000, farbe: "orange" },
  { id: "fledermaus", name: "Fledermaus", von: 2000, bis: 110000, farbe: "orange" },
  { id: "sensor", name: "Ultraschallsensor", von: 40000, bis: 60000, farbe: "blau" },
];
const FREQUENZEN = Array.from({ length: 18 }, (_, i) => [1, 2, 5][i % 3] * 10 ** Math.floor(i / 3));
function dauer(f) {                                       // Dauer einer Schwingung in einer passenden Einheit
  const T = 1 / f;
  return T >= 1 ? [T, "s"] : T >= 1e-3 ? [T * 1e3, "ms"] : [T * 1e6, "µs"];
}
const hertz = (f) => (f >= 1000 ? `${num(f)} Hz = ${num(f / 1000)} kHz` : `${num(f)} Hz`);
function renderSinne() {
  const f = FREQUENZEN[reglerZahl("si-f")];
  setzeText("si-f-anzeige", `f = ${f >= 1000 ? `${num(f / 1000)} kHz` : `${f} Hz`}`);
  const svg = flaeche(640, 300, "Leiter der Frequenzen mit Hörbereichen");
  const x0 = 140, px = 80, X = (v) => x0 + Math.log10(v) * px, unten = 250;
  // Grenzen des menschlichen Gehörs als Linien durch das ganze Bild
  for (const g of [20, 20000]) svg.appendChild(svgEl("line", { x1: F2(X(g)), x2: F2(X(g)), y1: 34, y2: unten, class: "sn-hilfe", "data-grenze": String(g) }));
  for (const [t, a, b] of [["Infraschall", 1, 20], ["hörbar", 20, 20000], ["Ultraschall", 20000, 1e6]]) svg.appendChild(svgText((X(a) + X(b)) / 2, 24, t, { class: "sn-text" }));
  const da = [];
  HOERER.forEach((h, i) => {
    const y = 48 + i * 40, ja = f >= h.von && f <= h.bis;
    if (ja) da.push(h);
    svg.appendChild(svgText(x0 - 12, y + 16, h.name, { class: ja ? "sn-text" : "sn-klein", "text-anchor": "end" }));
    svg.appendChild(svgEl("rect", { x: F2(X(h.von)), y, width: F2(X(h.bis) - X(h.von)), height: 24, rx: 5, class: `sn-balken ${h.farbe}${ja ? "" : " blass"}`, "data-rolle": h.id, "data-von": String(h.von), "data-bis": String(h.bis) }));
  });
  svg.appendChild(svgEl("line", { x1: x0, x2: x0 + 6 * px, y1: unten, y2: unten, class: "sn-achse" }));
  for (let k = 0; k <= 6; k++) {
    svg.appendChild(svgEl("line", { x1: F2(x0 + k * px), x2: F2(x0 + k * px), y1: unten, y2: unten + 6, class: "sn-achse", "data-dekade": String(10 ** k) }));
    svg.appendChild(svgText(x0 + k * px, unten + 20, k < 3 ? `${10 ** k} Hz` : k < 6 ? `${10 ** (k - 3)} kHz` : "1 MHz", { class: "sn-achsentext" }));
  }
  svg.appendChild(svgText(x0 + 6 * px, unten + 38, "jeder Strich: zehnmal so viel", { class: "sn-achsentext", "text-anchor": "end" }));
  svg.appendChild(svgEl("line", { x1: F2(X(f)), x2: F2(X(f)), y1: 34, y2: unten + 6, class: "sn-schwelle", "data-rolle": "frequenz", "data-wert": String(f) }));
  zeige("si-mount", svg);
  const [T, e] = dauer(f), namen = da.map((h) => h.name);
  setzeHtml("si-bilanz", `Frequenz: <span class="wb">f = ${hertz(f)}</span><br>Dauer einer Schwingung: T = 1 : f = 1 : ${num(f)} Hz = ${num(T)} ${e}<br>Wahrnehmen können das: ${namen.length ? `<span class="wa">${namen.join(", ")}</span>` : "keiner von ihnen"}`);
  setzeText("si-text", f < 20 ? "Infraschall: zu tief für dich. Solche langsamen Schwingungen entstehen zum Beispiel bei Erdbeben und weit entfernten Gewittern."
    : f <= 20000 ? "Das liegt im Hörbereich des Menschen. Ältere Menschen hören die höchsten Töne meist nicht mehr."
      : da.some((h) => h.id === "sensor") ? "Ultraschall: Für dich ist es still. Der Sensor am Auto arbeitet genau hier, damit sein Piepen niemanden stört."
        : "Ultraschall: Für dich ist es still, obwohl die Luft kräftig schwingen kann.");
}

// ================= 2. Signalkette =================

const STATIONEN = ["Umwelt", "Sensor", "Übertragung", "Verarbeitung", "Ausgabe"];
const FARBEN = ["orange", "violett", "blau", "violett", "gruen"];
// Je Station zwei kurze Zeilen für den Kasten und ein Satz für die Bilanz: Worin steckt die Information gerade?
const GERAETE = {
  fieber: { name: "Fieberthermometer", s: [["Mund:", "37,2 °C", "in der Temperatur"], ["Heißleiter:", "Widerstand", "im Widerstand des Heißleiters"], ["Leiterbahn:", "Spannung", "in einer Spannung"], ["Chip: aus Volt", "werden °C", "in einer Zahl"], ["Anzeige:", "„37,2“", "in den Ziffern der Anzeige"]] },
  licht: { name: "Lampe mit Dämmerungssensor", s: [["Abend:", "10 lx", "in der Helligkeit"], ["Fotowider-", "stand", "im Widerstand des Fotowiderstands"], ["Kabel:", "Spannung", "in einer Spannung"], ["über der", "Schwelle?", "in einem Ja oder Nein"], ["Lampe:", "geht an", "im Licht der Lampe"]] },
  parken: { name: "Einparkhilfe", s: [["Echo einer", "Wand", "im zurückkommenden Ultraschall"], ["Ultraschall-", "sensor", "in der Bewegung einer Membran, die eine Spannung erzeugt"], ["Kabel:", "Spannung", "in einer Spannung"], ["Zeit messen,", "Abstand", "in einer Zahl, dem Abstand"], ["Lautsprecher", "piept", "im Takt der Töne"]] },
  anruf: { name: "Telefongespräch", s: [["Stimme:", "Schall", "in den Schwingungen der Luft"], ["Mikrofon:", "Membran", "in der Bewegung einer Membran, die eine Spannung erzeugt"], ["Funk und", "Glasfaser", "in Funkwellen und Lichtblitzen"], ["verstärken", "", "in einer verstärkten Spannung"], ["Lautsprecher:", "Schall", "wieder in Schwingungen der Luft"]] },
};
const KOERPER = [["heiße", "Herdplatte"], ["Sinneszelle", "in der Haut"], ["Nerv: elektr.", "Signale"], ["Rückenmark", "und Gehirn"], ["Muskel zieht", "Hand weg"]];
const TEXTE = ["In der Umwelt steckt die Information in einer physikalischen Größe. Ein Chip kann damit noch nichts anfangen.",
  "Hier geschieht die Wandlung: Der Sensor macht aus der Größe ein elektrisches Signal.",
  "Elektrische Signale lassen sich leicht und schnell weiterleiten, über Drähte, Funk oder Glasfaser.",
  "Die Verarbeitung vergleicht, rechnet oder verstärkt. Erst hier wird entschieden, was geschehen soll.",
  "Am Ende steht die Ausgabe: eine Anzeige oder ein Aktor, der aus dem elektrischen Signal wieder etwas in der Umwelt macht."];
function renderKette() {
  const G = GERAETE[wahl("sk-g")], s = reglerZahl("sk-s");
  setzeText("sk-s-anzeige", `${s}. ${STATIONEN[s - 1]}`);
  const svg = flaeche(640, 290, `Signalkette: ${G.name}`), b = 112, a = 124, x = (i) => 72 + i * a;
  svg.appendChild(svgText(16, 24, G.name, { class: "sn-titel", "text-anchor": "start" }));
  svg.appendChild(svgText(16, 174, "Dein Körper", { class: "sn-titel", "text-anchor": "start" }));
  for (const [y, liste, rolle] of [[38, G.s, "geraet"], [188, KOERPER, "koerper"]]) {
    liste.forEach((z, i) => {
      const da = i < s;
      kasten(svg, x(i), y, b, 84, `${da ? FARBEN[i] : ""}${i === s - 1 ? " aktiv" : ""}`, [[STATIONEN[i], "sn-klein dunkel"], [z[0], "sn-text"], ...(z[1] ? [[z[1], "sn-text"]] : [])], { "data-rolle": rolle, "data-station": String(i + 1), "data-da": da ? "1" : "0" });
      // Der Pfeil zur nächsten Station passt in die Lücke von 12 Bildpunkten nur als Spitze.
      if (i < 4) svg.appendChild(svgEl("path", { d: `M ${x(i) + b / 2 + 2} ${y + 36} L ${x(i) + b / 2 + 10} ${y + 42} L ${x(i) + b / 2 + 2} ${y + 48} Z`, class: i < s - 1 ? "sn-spitze gruen" : "sn-punkt grau", "data-rolle": `pfeil-${rolle}`, "data-da": i < s - 1 ? "1" : "0" }));
    });
  }
  zeige("sk-mount", svg);
  setzeHtml("sk-bilanz", `Station ${s} von 5: <strong>${STATIONEN[s - 1]}</strong><br>Die Information steckt ${G.s[s - 1][2]}.<br>${s >= 2 ? `Bisheriger Weg: ${STATIONEN.slice(0, s).join(" → ")}` : "Noch ist nichts gewandelt."}`);
  setzeText("sk-text", TEXTE[s - 1]);
}

// ================= 3. Heißleiter =================

// `ohm`: Stellen der Änderung je Grad. Beim Platin sind es immer genau 3,85 Ω — mit einer Stelle stünde mal 3,8, mal 3,9 da.
const SENSOR = { ntc: { f: ntc, name: "Heißleiter", st: 2, ohm: 1 }, platin: { f: platin, name: "Platindraht", st: 3, ohm: 2 } };
function renderHeiss() {
  const t = reglerZahl("he-t"), s = wahl("he-s"), S = SENSOR[s], R = S.f(t);
  setzeText("he-t-anzeige", `ϑ = ${t} °C`);
  const svg = flaeche(640, 340, "Sensor im Wasserbad und Kennlinie");
  // links: Becher mit Thermometer, Sensor und Ohmmeter
  svg.appendChild(svgEl("rect", { x: 50, y: 200, width: 150, height: 100, class: "sn-wasser" }));
  svg.appendChild(svgEl("path", { d: "M 50 170 L 50 300 L 200 300 L 200 170", class: "sn-rahmen" }));
  svg.appendChild(svgEl("rect", { x: 76, y: 140, width: 12, height: 140, rx: 6, class: "sn-geraet" }));
  svg.appendChild(svgEl("rect", { x: 79, y: F2(270 - t * 1.2), width: 6, height: F2(t * 1.2 + 6), class: "sn-balken rot", "data-rolle": "thermometer", "data-wert": String(t) }));
  for (const m of [0, 50, 100]) svg.appendChild(svgEl("line", { x1: 88, x2: 94, y1: 270 - m * 1.2, y2: 270 - m * 1.2, class: "sn-skala", "data-grad": String(m) }));
  svg.appendChild(svgText(82, 130, `${t} °C`, { class: "sn-orange-text" }));
  svg.appendChild(svgEl("path", { d: "M 142 258 L 142 92 M 158 258 L 158 92", class: "sn-draht" }));
  svg.appendChild(svgEl("rect", { x: 136, y: 246, width: 28, height: 20, rx: 6, class: "sn-bauteil" }));
  svg.appendChild(svgEl("rect", { x: 92, y: 44, width: 118, height: 48, rx: 8, class: "sn-geraet" }));
  svg.appendChild(svgText(151, 62, "Ohmmeter", { class: "sn-klein" }));
  svg.appendChild(svgText(151, 82, `${num(R, S.st)} kΩ`, { class: "sn-violett-text", "data-rolle": "ohm", "data-wert": String(R) }));
  svg.appendChild(svgText(125, 322, S.name, { class: "sn-text" }));
  // rechts: beide Kennlinien, die gewählte kräftig
  const D = diagramm(svg, { name: "kennlinie", x0: 290, y0: 50, b: 320, h: 230, xmin: 0, xmax: 100, ymax: 35, xSchritt: 20, ySchritt: 5, xName: "Temperatur ϑ in °C", yName: "Widerstand R in kΩ" });
  for (const q of ["ntc", "platin"]) linienzug(D, kurvePunkte(SENSOR[q].f, 0, 100, 200), { class: `sn-kurve ${q === s ? "violett" : "blass"}`, "data-rolle": q });
  svg.appendChild(svgText(D.X(28), D.Y(SENSOR.ntc.f(28)) - 10, "Heißleiter", { class: s === "ntc" ? "sn-violett-text" : "sn-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(D.X(99), D.Y(3.2), "Platindraht", { class: s === "platin" ? "sn-violett-text" : "sn-klein", "text-anchor": "end" }));
  linienzug(D, [[0, R], [t, R], [t, 0]], { class: "sn-hilfe", "data-rolle": "ablesen" });
  punkt(D, t, R, "sn-punkt violett", { r: 6, "data-rolle": "jetzt" });
  zeige("he-mount", svg);
  const u = Math.min(t, 99), d = S.f(u + 1) - S.f(u), p = (100 * d) / S.f(u);
  setzeHtml("he-bilanz", `Bei ϑ = ${t} °C: <span class="wr">R ${gl(R, S.st)} kΩ</span><br>Von ${u} °C auf ${u + 1} °C: ${num(S.f(u), 3)} kΩ → ${num(S.f(u + 1), 3)} kΩ, also ${d < 0 ? "−" : "+"}${num(Math.abs(d) * 1000, S.ohm)} Ω<br>Das ${zeichen(p, 1) === "=" ? "sind" : "sind etwa"} ${num(p, 1)} % je Grad.`);
  setzeText("he-text", s === "ntc" ? (t < 30 ? "Bei Kälte sitzen fast alle Elektronen fest: großer Widerstand. Schon ein Grad mehr ändert ihn deutlich."
    : t < 70 ? "Je wärmer, desto mehr Elektronen sind frei. Die Kurve wird flacher, der Anteil je Grad bleibt aber ähnlich groß."
      : "Jetzt leitet der Heißleiter gut. In Ohm ändert sich wenig, in Prozent noch immer mehrere Prozent je Grad.")
    : "Platin ändert sich gleichmäßig, aber wenig: nur 0,3 bis 0,4 % je Grad. Dafür ist es sehr verlässlich, auch bei großer Hitze.");
}

// ================= 4. Spannungsteiler =================

const FEST = [1, 2, 5, 10, 20, 50];                      // kΩ
const teiler = (rs, rf) => (U0 * rf) / (rs + rf);
function renderTeiler() {
  // Gerechnet wird mit dem angezeigten, auf 10 Ω gerundeten Widerstand: Sonst käme beim Nachrechnen ein anderes Signal heraus.
  const t = reglerZahl("te-t"), rf = FEST[reglerZahl("te-r")], rs = runde(ntc(t), 2), I = U0 / (rs + rf), UA = I * rf, US = I * rs;
  setzeText("te-t-anzeige", `ϑ = ${t} °C`); setzeHtml("te-r-anzeige", `R<sub>F</sub> = ${rf} kΩ`);
  const svg = flaeche(640, 380, "Spannungsteiler aus Heißleiter und festem Widerstand");
  const o = 50, u = 310, px = (u - o) / U0, xs = 130;
  // Schaltung: Batterie links, Reihe rechts daneben, Voltmeter am festen Widerstand
  svg.appendChild(svgEl("path", { d: `M ${xs} ${o} L 40 ${o} L 40 172 M 40 188 L 40 ${u} L ${xs} ${u} M ${xs} ${o} L ${xs} 80 M ${xs} 150 L ${xs} 210 M ${xs} 280 L ${xs} ${u} M ${xs} 180 L 196 180 L 196 226 M 196 264 L 196 ${u} L ${xs} ${u}`, class: "sn-draht" }));
  svg.appendChild(svgEl("line", { x1: 24, x2: 56, y1: 172, y2: 172, class: "sn-boden" })); svg.appendChild(svgEl("line", { x1: 32, x2: 48, y1: 188, y2: 188, class: "sn-boden" }));
  svg.appendChild(svgText(60, 184, "5 V", { class: "sn-blau-text", "text-anchor": "start" }));
  svg.appendChild(svgEl("rect", { x: xs - 15, y: 80, width: 30, height: 70, rx: 5, class: "sn-bauteil" }));
  svg.appendChild(svgEl("rect", { x: xs - 15, y: 210, width: 30, height: 70, rx: 5, class: "sn-bauteil fest" }));
  svg.appendChild(svgText(xs + 22, 108, "Heißleiter", { class: "sn-klein dunkel", "text-anchor": "start" }));
  svg.appendChild(svgText(xs + 22, 126, `${num(rs, 2)} kΩ`, { class: "sn-violett-text", "text-anchor": "start" }));
  svg.appendChild(svgText(xs - 22, 240, "fest", { class: "sn-klein dunkel", "text-anchor": "end" }));
  svg.appendChild(svgText(xs - 22, 258, `${rf} kΩ`, { class: "sn-text", "text-anchor": "end" }));
  svg.appendChild(svgEl("circle", { cx: 196, cy: 245, r: 19, class: "sn-geraet" })); svg.appendChild(svgText(196, 250, "V", { class: "sn-blau-text" }));
  // Balken: die 5 V, im Verhältnis der Widerstände geteilt
  const xb = 262;
  svg.appendChild(svgText(xb + 17, o - 12, "5 V", { class: "sn-blau-text" }));
  svg.appendChild(svgEl("rect", { x: xb, y: o, width: 34, height: (US * px).toFixed(3), class: "sn-balken violett", "data-rolle": "us", "data-wert": String(US) }));
  svg.appendChild(svgEl("rect", { x: xb, y: F2(o + US * px), width: 34, height: (UA * px).toFixed(3), class: "sn-balken blau", "data-rolle": "ua", "data-wert": String(UA) }));
  svg.appendChild(svgText(xb + 17, u + 18, "0 V", { class: "sn-achsentext" }));
  // Beschriftung im Balken nur, wo sie hineinpasst; sonst steht der Wert in der Bilanz.
  if (US * px > 22) svg.appendChild(svgText(xb + 17, o + (US * px) / 2 + 4, num(US, 2), { class: "sn-text sn-frei" }));
  if (UA * px > 22) svg.appendChild(svgText(xb + 17, o + US * px + (UA * px) / 2 + 4, num(UA, 2), { class: "sn-text sn-frei" }));
  const D = diagramm(svg, { name: "signal", x0: 370, y0: o, b: 245, h: 260, xmin: 0, xmax: 100, ymax: 5, xSchritt: 20, ySchritt: 1, xName: "Temperatur ϑ in °C", yName: "Ausgangssignal in V" });
  linienzug(D, kurvePunkte((q) => teiler(ntc(q), rf), 0, 100, 200), { class: "sn-kurve", "data-rolle": "kurve" });
  linienzug(D, [[0, UA], [t, UA], [t, 0]], { class: "sn-hilfe", "data-rolle": "ablesen" });
  punkt(D, t, UA, "sn-punkt blau", { r: 6, "data-rolle": "jetzt" });
  zeige("te-mount", svg);
  const spanne = teiler(ntc(40), rf) - teiler(ntc(20), rf);
  setzeHtml("te-bilanz", `Strom durch beide: I = ${bruch("5 V", `${num(rs, 2)} kΩ + ${rf} kΩ`)} ≈ ${num(I, 3)} mA<br>Ausgangssignal: U<sub>A</sub> = R<sub>F</sub> · I = 5 V · ${bruch(String(rf), `${num(rs, 2)} + ${rf}`)} ≈ <span class="wc">${num(UA, 2)} V</span><br>Am Heißleiter bleiben 5 V − ${num(UA, 2)} V = <span class="wr">${num(U0 - Number(UA.toFixed(2)), 2)} V</span>.<br>Zwischen 20 °C und 40 °C ändert sich U<sub>A</sub> um ${num(spanne, 2)} V.`);
  const beste = FEST.reduce((m, r) => (teiler(ntc(40), r) - teiler(ntc(20), r) > teiler(ntc(40), m) - teiler(ntc(20), m) ? r : m), FEST[0]);
  setzeText("te-text", rf === beste ? "Guter Wert für ein Zimmerthermometer: Zwischen 20 °C und 40 °C ändert sich das Signal stärker als bei jedem anderen dieser Widerstände."
    : rf < beste ? "Der feste Widerstand ist klein. Die Kurve steigt erst bei Hitze richtig an. Für einen Backofen wäre das gut, für ein Zimmer nicht."
      : "Der feste Widerstand ist groß. Das Signal ist schon bei Kälte hoch und ändert sich bei Wärme kaum noch. Für einen Gefrierschrank wäre das gut.");
}

// ================= 5. Schwelle =================

// Helligkeit am Abend: alle 20 min halb so hell, dazu Wolken als feste Schwankung — jeder Abend auf dieser Seite ist derselbe.
export const helligkeit = (t) => 200 * 2 ** (-t / 20) * (1 + 0.3 * Math.sin(0.8 * t) + 0.25 * Math.sin(1.9 * t + 1));
const foto = (t) => runde(ldr(helligkeit(t)), 2);           // kΩ, mit genau dieser Stellenzahl angezeigt und weitergerechnet
const fotoU = (t) => (U0 * foto(t)) / (10 + foto(t));
const uhr = (t) => { const m = 20 * 60 + 30 + t; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
function schalte(ein, aus, bis) {                         // Zustand je Minute; am Anfang ist die Lampe aus
  const an = [], wechsel = [];
  let z = false;
  for (let t = 0; t <= bis; t++) {
    const u = fotoU(t), neu = z ? !(u < aus) : u >= ein;
    if (neu !== z) wechsel.push(t);
    z = neu; an.push(z);
  }
  return { an, wechsel };
}
function renderSchwelle() {
  const t = reglerZahl("sw-t"), ein = reglerZahl("sw-e"), aus = begrenzt("sw-a", reglerZahl("sw-a"), 1, ein);
  setzeText("sw-t-anzeige", `${uhr(t)} Uhr`); setzeHtml("sw-e-anzeige", `U<sub>ein</sub> = ${num(ein, 1)} V`); setzeHtml("sw-a-anzeige", `U<sub>aus</sub> = ${num(aus, 1)} V`);
  const { an, wechsel } = schalte(ein, aus, t), jetzt = an[t], lx = helligkeit(t), r = foto(t), U = fotoU(t);
  const svg = flaeche(640, 350, "Spannung am Fotowiderstand im Lauf des Abends");
  const D = diagramm(svg, { name: "abend", x0: 60, y0: 46, b: 500, h: 210, xmin: 0, xmax: 100, ymax: 5, xSchritt: 20, ySchritt: 1, xName: "Uhrzeit", yName: "Spannung U am Fotowiderstand in V", xText: (m) => uhr(m) });
  linienzug(D, Array.from({ length: 101 }, (_, i) => [i, fotoU(i)]), { class: "sn-kurve blass" });
  if (t > 0) linienzug(D, Array.from({ length: t + 1 }, (_, i) => [i, fotoU(i)]), { class: "sn-kurve", "data-rolle": "verlauf" });
  const linie = (u, art, rolle) => D.g.appendChild(svgEl("line", { x1: D.X(0), x2: D.X(100), y1: F2(D.Y(u)), y2: F2(D.Y(u)), class: `sn-schwelle${art}`, "data-rolle": rolle, "data-wert": String(u) }));
  linie(ein, "", "ein"); linie(aus, " aus", "aus");
  // Bei kleinem Abstand würden sich die beiden Beschriftungen überdecken: Dann rücken sie nach oben und unten auseinander.
  const eng = (ein - aus) * 42 < 16;
  svg.appendChild(svgText(566, D.Y(ein) + (eng ? -2 : 4), "ein", { class: "sn-rot-text", "text-anchor": "start" }));
  svg.appendChild(svgText(566, D.Y(aus) + (eng ? 12 : 4), "aus", { class: "sn-gruen-text", "text-anchor": "start" }));
  punkt(D, t, U, "sn-punkt blau", { r: 6, "data-rolle": "jetzt" });
  // Lampe über der Uhrzeit: gelb, wo sie brennt
  svg.appendChild(svgText(52, 325, "Lampe", { class: "sn-klein dunkel", "text-anchor": "end" }));
  svg.appendChild(svgEl("rect", { x: D.X(0), y: 312, width: 500, height: 18, class: "sn-feld" }));
  for (let i = 0; i < wechsel.length; i++) if (i % 2 === 0) {
    const bis = wechsel[i + 1] ?? t;
    svg.appendChild(svgEl("rect", { x: F2(D.X(wechsel[i])), y: 312, width: F2(D.X(bis) - D.X(wechsel[i])), height: 18, class: "sn-lampe an", "data-rolle": "brennt", "data-von": String(wechsel[i]), "data-bis": String(bis) }));
  }
  svg.appendChild(svgEl("circle", { cx: 602, cy: 321, r: 14, class: `sn-lampe${jetzt ? " an" : ""}`, "data-rolle": "lampe", "data-an": jetzt ? "1" : "0" }));
  zeige("sw-mount", svg);
  const n = wechsel.length;
  setzeHtml("sw-bilanz", `${uhr(t)} Uhr: ${num(lx, lx < 10 ? 1 : 0)} lx → Fotowiderstand ${num(r, 2)} kΩ → U = 5 V · ${bruch(num(r, 2), `${num(r, 2)} + 10`)} ≈ <span class="wc">${num(U, 2)} V</span><br>Die Lampe ist <strong>${jetzt ? "an" : "aus"}</strong>. Seit 20:30 Uhr hat sie ${n === 0 ? "noch nicht" : n === 1 ? "einmal" : `<span class="wg">${n}-mal</span>`} geschaltet.`);
  setzeText("sw-text", n === 0 ? "Die Schwelle ist noch nicht erreicht. Schiebe die Uhrzeit weiter oder senke die Einschaltschwelle."
    : n === 1 ? "So soll es sein: Die Lampe ist einmal angegangen, und die Wolken stören nicht."
      : aus === ein ? "Die Lampe flackert: Jede Wolke schiebt die Spannung über die Schwelle und zurück. Senke die Ausschaltschwelle."
        : "Besser, aber der Abstand der beiden Schwellen ist noch kleiner als die Schwankungen. Vergrößere ihn.");
}

// ================= 6. Vom Signal zur Zahl =================

const ton = (t) => 2 + 1.1 * Math.sin(2 * Math.PI * 0.25 * t) + 0.7 * Math.sin(2 * Math.PI * 0.6 * t + 1);      // V, t in ms
const ANZAHL = [5, 10, 20, 40, 80], BEREICH = 4;          // Messungen in 10 ms; Messbereich 0 bis 4 V
function renderDigital() {
  const n = reglerZahl("di-n"), N = ANZAHL[reglerZahl("di-a")], k = begrenzt("di-k", reglerZahl("di-k"), 1, N);
  const stufen = 2 ** n, breite = BEREICH / stufen, dt = 10 / N;
  const mess = (i) => { const t = i * dt, u = runde(ton(t), 3), z = Math.min(stufen - 1, Math.floor(u / breite)); return { t, u, z, aus: (z + 0.5) * breite }; };
  setzeText("di-n-anzeige", `n = ${n} Bit`); setzeText("di-a-anzeige", `${num(N / 10, 1)} Messungen je ms`); setzeText("di-k-anzeige", `Nr. ${k}`);
  const svg = flaeche(640, 360, "Ein Signal wird abgetastet und in Stufen eingeteilt");
  const D = diagramm(svg, { name: "wandler", x0: 50, y0: 46, b: 440, h: 250, xmin: 0, xmax: 10, ymax: 4, xSchritt: 2, ySchritt: 1, xName: "Zeit t in ms", yName: "Spannung U in V" });
  // Stufen einzeichnen, solange man sie noch unterscheiden kann
  if (n <= 5) for (let i = 1; i < stufen; i++) D.g.appendChild(svgEl("line", { x1: 50, x2: 490, y1: F2(D.Y(i * breite)), y2: F2(D.Y(i * breite)), class: "sn-gitter", "data-rolle": "stufe" }));
  linienzug(D, kurvePunkte(ton, 0, 10, 300), { class: "sn-kurve zwei", "data-rolle": "signal" });
  const treppe = [];
  for (let i = 0; i < N; i++) { const m = mess(i); treppe.push([m.t, m.aus], [m.t + dt, m.aus]); }
  linienzug(D, treppe, { class: "sn-kurve violett", "data-rolle": "treppe" });
  for (let i = 0; i < N; i++) { const m = mess(i); punkt(D, m.t, m.u, i === k - 1 ? "sn-punkt blau" : "sn-punkt orange", { r: i === k - 1 ? 6.5 : N > 40 ? 2 : 3.2, "data-rolle": i === k - 1 ? "gewaehlt" : "abgetastet" }); }
  const m = mess(k - 1), binaer = m.z.toString(2).padStart(n, "0");
  // rechts: die Nummer der Stufe als Bitmuster, höchstens vier Kästchen je Zeile
  svg.appendChild(svgText(566, 62, `Messwert ${k}`, { class: "sn-blau-text" }));
  svg.appendChild(svgText(566, 84, `Stufe ${m.z}`, { class: "sn-violett-text", "data-rolle": "nummer", "data-wert": String(m.z) }));
  svg.appendChild(svgText(566, 108, "gespeichert:", { class: "sn-klein" }));
  [...binaer].forEach((q, i) => {
    const zeile = Math.floor(i / 4), rest = Math.min(4, n - zeile * 4), x = 566 - rest * 14 + (i % 4) * 28, y = 118 + zeile * 34;
    svg.appendChild(svgEl("rect", { x: x + 1, y, width: 26, height: 28, rx: 4, class: `sn-kasten ${q === "1" ? "violett" : ""}`, "data-rolle": "bit", "data-wert": q }));
    svg.appendChild(svgText(x + 14, y + 19, q, { class: "sn-text" }));
  });
  zeige("di-mount", svg);
  let summe = 0;                                           // wie weit liegt die Treppe im Mittel neben dem Signal?
  for (let i = 0; i < 1000; i++) { const t = i / 100; summe += Math.abs(ton(t) - mess(Math.min(N - 1, Math.floor(t / dt + 1e-9))).aus); }
  const mittel = summe / 1000, ab = `im Mittel ${num(mittel, 2)} V`;
  setzeHtml("di-bilanz", `${n} Bit: 2<sup>${n}</sup> = ${stufen} Stufen, jede 4 V : ${stufen} = ${num(breite, 6)} V breit<br>Messwert ${k}: U ≈ ${num(m.u, 3)} V liegt in Stufe <span class="wr">${m.z}</span>, gespeichert als <span class="wr">${binaer}</span>; zurückgerechnet (${m.z} + 0,5) · ${num(breite, 6)} V ${gl(m.aus, 3)} V<br>Datenmenge: ${num(N * 100)} Messungen je Sekunde · ${n} Bit = ${num(N * 100 * n)} Bit je Sekunde`);
  setzeText("di-text", mittel < 0.2 ? `Die Treppe folgt der Kurve gut, sie liegt ${ab} daneben. Dafür sind viele Daten nötig.`
    : N <= 10 ? `Es wird zu selten gemessen: Was zwischen zwei Messungen geschieht, geht verloren. Die Treppe liegt ${ab} daneben, und mehr Bit helfen dagegen kaum.`
      : n <= 2 ? `Die Stufen sind zu breit: Aus sehr verschiedenen Spannungen wird dieselbe Nummer. Die Treppe liegt ${ab} daneben.`
        : `Man erkennt die Kurve wieder, die Treppe liegt aber noch ${ab} daneben. Häufiger abtasten hilft jetzt am meisten.`);
}

// ================= 7. Dehnungsmessstreifen (optional) =================

function renderDehnung() {
  const m = reglerZahl("dm-m"), e = (m / 200) * 1e-3, k = 1 + e, R = 120 * k * k, zeichne = 1 + 200 * e;
  setzeText("dm-m-anzeige", `${m} kg`);
  const svg = flaeche(640, 250, "Ein Dehnungsmessstreifen wird gedehnt");
  const L = 400, B = 60, xm = 320, l = L * zeichne, b = B / zeichne;
  svg.appendChild(svgText(20, 26, "Leiterbahn, Dehnung 200-fach übertrieben gezeichnet", { class: "sn-titel", "text-anchor": "start" }));
  svg.appendChild(svgEl("rect", { x: F2(xm - L / 2), y: 110 - B / 2, width: L, height: B, class: "sn-flaeche alt", "data-rolle": "vorher" }));
  svg.appendChild(svgEl("rect", { x: F2(xm - l / 2), y: F2(110 - b / 2), width: l.toFixed(3), height: b.toFixed(3), class: "sn-bauteil", "data-rolle": "streifen" }));
  if (m > 0) { pfeil(svg, xm - l / 2 - 6, 110, xm - l / 2 - 16 - m * 0.17, 110, "orange"); pfeil(svg, xm + l / 2 + 6, 110, xm + l / 2 + 16 + m * 0.17, 110, "orange"); }
  svg.appendChild(svgText(xm, 172, `Länge: 20 mm · ${num(k, 5)} = ${num(20 * k, 4)} mm`, { class: "sn-text" }));
  svg.appendChild(svgText(xm, 194, `Querschnitt: alter Querschnitt : ${num(k, 5)}`, { class: "sn-text" }));
  svg.appendChild(svgText(xm, 222, `Widerstand: ${num(R, 3)} Ω`, { class: "sn-violett-text", "data-rolle": "widerstand", "data-wert": String(R) }));
  zeige("dm-mount", svg);
  setzeHtml("dm-bilanz", `Dehnung bei ${m} kg: ${m} : 200 · 0,001 = ${num(e, 5)}, also ${num(k, 5)}-mal so lang<br>R = 120 Ω · ${num(k, 5)} · ${num(k, 5)} ${gl(R, 3)} Ω<br>Änderung: ${num(R - 120, 3)} Ω`);
  setzeText("dm-text", m === 0 ? "Ohne Last hat der Streifen genau 120 Ω. Diesen Wert merkt sich die Waage als Null."
    : `Die Änderung ist winzig: ${num(R - 120, 2)} Ω von 120 Ω. Ohne Verstärker wäre sie nicht zu sehen. Die Waage rechnet sie in Kilogramm zurück.`);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-sinne": {
    q: "Eine Fledermaus ruft mit 50 kHz. Wer oder was kann den Ruf wahrnehmen?",
    options: ["ein Mensch, wenn er nah genug ist", "ein Elefant mit seinen großen Ohren", "ein Ultraschallsensor, aber weder Mensch noch Hund", "alle, denn der Ruf ist sehr laut"],
    correct: 2,
    explain: "50 kHz sind 50.000 Hz. Menschen hören bis etwa 20.000 Hz, Hunde bis etwa 45.000 Hz, Elefanten nur bis 12.000 Hz. Ein Ultraschallsensor arbeitet bei 40 bis 60 kHz.",
  },
  "quiz-kette": {
    q: "Eine Klimaanlage schaltet bei 26 °C den Lüfter ein. Welcher Teil ist der Aktor?",
    options: ["der Heißleiter, denn er bemerkt die Wärme", "das Kabel vom Heißleiter zur Steuerung", "die Steuerung, denn sie vergleicht mit 26 °C", "der Motor des Lüfters, denn er bewegt die Luft"],
    correct: 3,
    explain: "Der Heißleiter ist der Sensor, das Kabel überträgt, die Steuerung verarbeitet. Erst der Motor macht aus dem elektrischen Signal wieder etwas in der Umwelt: bewegte Luft.",
  },
  "quiz-heissleiter": {
    q: "An einem Heißleiter und an einem Platindraht misst man den Widerstand. Es wird wärmer. Was geschieht?",
    options: ["Beide Widerstände steigen, der des Heißleiters stärker.", "Der des Heißleiters sinkt stark, der des Platins steigt ein wenig.", "Beide Widerstände sinken, denn Wärme hilft den Elektronen.", "Beide bleiben gleich, denn es sind feste Bauteile."],
    correct: 1,
    explain: "Im Heißleiter löst Wärme Elektronen, es sind mehr Ladungen beweglich, der Widerstand sinkt. Im Metall sind schon alle beweglich, sie stoßen bei Wärme nur häufiger an, der Widerstand steigt.",
  },
  "quiz-teiler": {
    q: "Ein Heißleiter und ein fester Widerstand haben gerade beide 10 kΩ und liegen in Reihe an 5 V. Nun wird es wärmer. Was macht die Spannung am festen Widerstand?",
    options: ["Sie steigt von 2,5 V aus an.", "Sie sinkt von 2,5 V aus ab.", "Sie bleibt bei 2,5 V, denn er ist ja fest.", "Sie steigt von 5 V aus an."],
    correct: 0,
    explain: "Gleiche Widerstände teilen sich die 5 V gerecht: je 2,5 V. Bei Wärme sinkt der Widerstand des Heißleiters, es fließt mehr Strom, und der feste Widerstand bekommt den größeren Anteil.",
  },
  "quiz-schwelle": {
    q: "Warum hat eine gute Dämmerungsschaltung zwei Schwellen und nicht nur eine?",
    options: ["damit die Lampe bei halber Dunkelheit halb hell leuchtet", "weil es zwei Tageszeiten gibt, Morgen und Abend", "damit kleine Schwankungen der Helligkeit sie nicht ständig schalten lassen", "weil der Fotowiderstand zwei Anschlüsse hat"],
    correct: 2,
    explain: "Mit nur einer Schwelle genügt eine kleine Wolke, um die Spannung hin und her über den Wert zu schieben. Liegt die Ausschaltschwelle tiefer, muss es erst wieder deutlich heller werden.",
  },
  "quiz-digital": {
    q: "Ein Wandler hat 8 Bit. Nun nimmt man einen mit 9 Bit für denselben Messbereich. Was ändert sich?",
    options: ["Es gibt doppelt so viele Stufen, jede ist halb so breit.", "Es gibt eine Stufe mehr als vorher.", "Es gibt neun Stufen statt acht.", "Er misst doppelt so oft in der Sekunde."],
    correct: 0,
    explain: "Aus 2⁸ = 256 Stufen werden 2⁹ = 512. Jedes Bit verdoppelt die Zahl der Nummern. Wie oft gemessen wird, ist davon unabhängig.",
  },
  "quiz-dehnung": {
    q: "Eine Leiterbahn wird auf das 1,01-Fache gedehnt. Ihr Volumen bleibt gleich. Wie ändert sich ihr Widerstand?",
    options: ["Er sinkt um etwa 1 %, weil sie dünner wird.", "Er steigt um genau 1 %, weil sie länger wird.", "Er bleibt gleich, denn das Material ist dasselbe.", "Er steigt um etwa 2 %, weil sie länger und dünner wird."],
    correct: 3,
    explain: "Die Länge wächst auf das 1,01-Fache, der Querschnitt sinkt auf den 1,01-ten Teil. Beides vergrößert R = ρ · l : A, zusammen 1,01 · 1,01 = 1,0201.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["si-f"], renderSinne);
an(["sk-g", "sk-s"], renderKette);
an(["he-t", "he-s"], renderHeiss);
an(["te-t", "te-r"], renderTeiler);
an(["sw-t", "sw-e", "sw-a"], renderSchwelle);
an(["di-n", "di-a", "di-k"], renderDigital);
an(["dm-m"], renderDehnung);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
