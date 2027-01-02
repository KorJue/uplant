// Physik, Klasse 7, Akustische Phänomene, Thema 1: Wie entsteht Schall?
//
// Roter Faden ist das Hin und Her: erst am Gegenstand in Zeitlupe (1), dann als Versuch mit Protokoll (2), dann als Schwingungsbild, an dem
// man Amplitude (3) und Frequenz (4) abliest, auf der Saite (5) und im Vergleich von Ton, Klang, Geräusch und Knall (6).
//
// Zwei Abschnitte gehen den Weg über eine Vermutung (assets/vermutung.js): der Versuch mit dem Lineal (2) und die Saite (5). Dort zeigen
// die Widgets beim Messen nur, was eingestellt und notiert ist; der allgemeine Satz steht im Ergebnis.
//
// Kein Vorgriff: Das Wort Frequenz kommt erst in Abschnitt 4, die Abschnitte davor zählen „Schwingungen in einer Sekunde“. Die Kurven heißen
// nirgends Sinus (Klasse 10). Modellwerte: Stahllineal, 1 mm dick, 8000 : Überstand² Schwingungen je Sekunde (Überstand in cm); Saite 60 cm
// mit 100 Hz.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, diagramm, linienzug, kurvePunkte, punkt, zufall, spiele } from "./gemeinsam.js?v=1";
import { mountVermutung } from "../../../assets/vermutung.js?v=1";
import { AUFGABEN } from "./schallentstehung-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;
const linie = (p) => p.map(([x, y], i) => `${i ? "L" : "M"} ${F2(x)} ${F2(y)}`).join(" ");
const WELLE = (x) => Math.sin(2 * Math.PI * x);              // x in Schwingungen

// ================= 1. Zeitlupe =================

// Dauer einer Schwingung in ms und größte Auslenkung in mm: Lineal mit 20 cm Überstand, Saite mit 100 Hz, Basslautsprecher mit 50 Hz.
const QUELLEN = {
  lineal: { T: 50, A: 12, was: "Die Spitze des Lineals" },
  saite: { T: 10, A: 2, was: "Die Mitte der Saite" },
  lautsprecher: { T: 20, A: 4, was: "Die Membran" },
};
function renderSchwingung() {
  const q = wahl("sw-q"), Q = QUELLEN[q], k = reglerZahl("sw-t"), t = (k * Q.T) / 20, y = Q.A * Math.cos((2 * Math.PI * k) / 20), my = 140, px = 52 / Q.A, d = y * px;
  setzeText("sw-t-anzeige", `${num(t, 1)} ms`);
  const svg = flaeche(640, 270, `${Q.was} in Zeitlupe`);
  const teil = (punkte, klasse, rolle) => svg.appendChild(svgEl("path", { d: linie(punkte), class: klasse, ...(rolle ? { "data-rolle": rolle } : {}) }));
  let form, spitze;
  if (q === "lineal") {
    svg.appendChild(svgEl("rect", { x: 20, y: my + 5, width: 170, height: 22, class: "ak-holz" }));
    svg.appendChild(svgText(105, my + 50, "Tisch", { class: "ak-klein" }));
    form = (a) => [[60, my], ...Array.from({ length: 31 }, (_, i) => { const s = i / 30; return [190 + 260 * s, my - (a * (3 * s * s - s ** 3)) / 2]; })]; spitze = 450;   // Biegelinie eines eingespannten Stabs
  } else if (q === "saite") {
    for (const x of [50, 470]) svg.appendChild(svgEl("path", { d: `M ${x - 12} ${my + 40} L ${x} ${my} L ${x + 12} ${my + 40} Z`, class: "ak-holz" }));
    form = (a) => Array.from({ length: 41 }, (_, i) => [50 + 420 * (i / 40), my - a * Math.sin((Math.PI * i) / 40)]); spitze = 260;
  } else {
    svg.appendChild(svgEl("path", { d: `M 110 ${my + 20} L 130 ${my + 92} L 390 ${my + 92} L 410 ${my + 20}`, class: "ak-rahmen" }));
    form = (a) => [[110, my], [150, my - a], [220, my + 26 - a], [300, my + 26 - a], [370, my - a], [410, my]]; spitze = 260;
    svg.appendChild(svgText(260, my + 112, "Lautsprecher, liegt auf dem Rücken", { class: "ak-klein" }));
  }
  const versatz = q === "lautsprecher" ? 26 : 0;            // abgelesen wird an der Mitte der Membran
  for (const a of [52, -52, 0]) teil(form(a), `ak-schwinger blass`, a ? "umkehr" : "ruhe");
  teil(form(d), `ak-schwinger${q === "lineal" ? "" : " duenn"}`, "koerper");
  // Skala der Auslenkung; die gestrichelte Linie führt vom abgelesenen Punkt hinüber.
  const sx = 540, s0 = my + versatz;
  svg.appendChild(svgEl("line", { x1: sx, x2: sx, y1: s0 - 62, y2: s0 + 62, class: "ak-achse" }));
  for (const w of [Q.A, Q.A / 2, 0, -Q.A / 2, -Q.A]) {
    svg.appendChild(svgEl("line", { x1: sx, x2: sx + 8, y1: F2(s0 - w * px), y2: F2(s0 - w * px), class: "ak-achse", "data-wert": String(w) }));
    svg.appendChild(svgText(sx + 13, s0 - w * px + 4, `${num(w, 1)}${w ? "" : " (Ruhelage)"}`, { class: "ak-achsentext", "text-anchor": "start" }));
  }
  svg.appendChild(svgText(sx + 4, s0 - 72, "Auslenkung in mm", { class: "ak-achsentext" }));
  svg.appendChild(svgEl("line", { x1: spitze, x2: sx, y1: F2(s0 - d), y2: F2(s0 - d), class: "ak-hilfe" }));
  svg.appendChild(svgEl("circle", { cx: spitze, cy: F2(s0 - d), r: 5, class: "ak-punkt orange", "data-rolle": "abgelesen" }));
  const rest = k % 20;
  const richtung = rest === 0 || rest === 10 ? 0 : rest < 10 ? 1 : -1;       // 1: abwärts
  if (richtung) svg.appendChild(svgText(spitze + 12, s0 - d + (richtung > 0 ? 20 : -10), richtung > 0 ? "↓" : "↑", { class: "ak-orange-text", "data-rolle": "richtung" }));
  zeige("sw-mount", svg);
  const n = k / 20;
  setzeHtml("sw-bilanz", `Auslenkung: <span class="wc">${num(y, 1)} mm</span> (${Math.abs(y) < 1e-9 ? "Ruhelage" : y > 0 ? "nach oben" : "nach unten"})<br>Eine Schwingung dauert ${Q.T} ms.<br>Vergangen sind ${num(t, 1)} ms: ${num(t, 1)} ms : ${Q.T} ms = <span class="wa">${num(n, 2)} Schwingungen</span><br>Der Ausschlag ist vergrößert gezeichnet.`);
  setzeText("sw-text", k === 0 ? `Gleich geht es los: ${Q.was} ist ganz oben und wird losgelassen.`
    : rest === 0 ? `${Q.was} ist wieder da, wo sie angefangen hat: ${n === 1 ? "eine ganze Schwingung" : "zwei ganze Schwingungen"}.`
      : rest === 10 ? `${Q.was} ist am tiefsten Punkt und kehrt um. Das ist erst eine halbe Schwingung.`
        : rest === 5 || rest === 15 ? `${Q.was} saust gerade durch die Ruhelage. Dort ist sie am schnellsten und schwingt deshalb darüber hinaus.`
          : `${Q.was} bewegt sich ${richtung > 0 ? "abwärts" : "aufwärts"}, ${(rest < 5 || rest > 15) === (richtung < 0) ? "von der Ruhelage weg" : "auf die Ruhelage zu"}.`);
}

// ================= 2. Versuch mit Protokoll =================

const jeSekunde = (l) => 8000 / (l * l);                     // Stahllineal, 1 mm dick: l Überstand in cm
const LAUT = { 5: "leise", 10: "mittel", 20: "laut" };
const versuche = () => [1, 2].map((i) => { const l = reglerZahl(`vs-l${i}`); return { l, a: Number(wahl(`vs-a${i}`)), n: jeSekunde(l) }; });
function renderVersuch() {
  const M = versuche();
  M.forEach((m, i) => setzeText(`vs-l${i + 1}-anzeige`, `${m.l} cm`));
  const svg = flaeche(640, 260, "Zwei Lineale an der Tischkante");
  M.forEach((m, i) => {
    const my = 62 + i * 126, cm = 15, x0 = 210, kl = i ? "orange" : "blau", dy = (m.a / 10) * cm;     // maßstäblich: 1 cm sind 15 Bildpunkte
    svg.appendChild(svgEl("rect", { x: 20, y: my + 4, width: x0 - 20, height: 18, class: "ak-holz" }));
    svg.appendChild(svgText(20, my - 30, `Messung ${i + 1}`, { class: `ak-${kl}-text`, "text-anchor": "start" }));
    const biege = (a) => [[x0 - (30 - m.l) * cm < 24 ? 24 : x0 - (30 - m.l) * cm, my], ...Array.from({ length: 21 }, (_, j) => { const s = j / 20; return [x0 + m.l * cm * s, my + (a * (3 * s * s - s ** 3)) / 2]; })];
    for (const a of [-dy, 0]) svg.appendChild(svgEl("path", { d: linie(biege(a)), class: "ak-schwinger blass" }));
    svg.appendChild(svgEl("path", { d: linie(biege(dy)), class: "ak-schwinger", "data-rolle": "lineal", "data-nr": String(i + 1), style: "stroke-width:4" }));
    svg.appendChild(svgEl("line", { x1: x0, x2: x0 + m.l * cm, y1: my + 46, y2: my + 46, class: "ak-achse", "data-rolle": "ueberstand", "data-wert": String(m.l) }));
    for (const x of [x0, x0 + m.l * cm]) svg.appendChild(svgEl("line", { x1: x, x2: x, y1: my + 41, y2: my + 51, class: "ak-achse" }));
    svg.appendChild(svgText(x0 + (m.l * cm) / 2, my + 62, `Überstand ${m.l} cm`, { class: "ak-klein" }));
    svg.appendChild(svgText(x0 + m.l * cm + 10, my + dy + 5, `${m.a} mm tief`, { class: "ak-klein dunkel", "text-anchor": "start" }));
  });
  zeige("vs-mount", svg);
  const [p, r] = M, dl = p.l !== r.l, da = p.a !== r.a;
  setzeHtml("vs-bilanz", `<table class="ak-tabelle"><tr><th></th><th>Überstand</th><th>heruntergedrückt</th><th>Schwingungen in 1 s</th><th>Lautstärke</th></tr>${M.map((m, i) => `<tr><th>Messung ${i + 1}</th><td>${m.l} cm</td><td>${m.a} mm</td><td>${num(m.n, 0)}</td><td>${LAUT[m.a]}</td></tr>`).join("")}</table>Verändert: ${[dl ? "der Überstand" : "", da ? "wie weit heruntergedrückt wird" : ""].filter(Boolean).join(" <strong>und</strong> ") || "nichts"}`);
  setzeText("vs-text", dl && da ? "Kein fairer Vergleich: Du hast zwei Dinge auf einmal geändert. Jetzt weißt du nicht, welches davon den Unterschied macht."
    : !dl && !da ? "Zweimal dieselbe Messung. Das ist nützlich, um zu prüfen, ob wieder dasselbe herauskommt. Mehr erfährst du daraus nicht: Ändere bei einer der beiden etwas."
      : `Fairer Vergleich: Nur ${dl ? "der Überstand" : "das Herunterdrücken"} ist verschieden. Vergleiche die Schwingungen in einer Sekunde und die Lautstärke.`);
}

mountVermutung("vm-versuch", {
  frage: "Was macht den Ton des Lineals höher, was macht ihn lauter?",
  auftrag: "Stelle oben beide Messungen ein. Der Knopf schreibt sie zusammen ins Protokoll.",
  groessen: { l: { name: "der Überstand", spalte: "Überstand", zeige: (m) => `${m.l} cm` }, a: { name: "das Herunterdrücken", spalte: "heruntergedrückt", zeige: (m) => `${m.a} mm` } },
  werte: { n: { name: "Schwingungen in einer Sekunde", spalte: "Schwingungen in 1 s", zeige: (m) => num(m.n, 0) }, laut: { name: "Lautstärke", spalte: "Lautstärke", zeige: (m) => LAUT[m.a] } },
  messen: () => versuche().map((m) => ({ ...m, laut: m.a })),
  vermutungen: [
    { text: "Je weiter ich das Lineal herunterdrücke, desto höher klingt es.", vorhersage: "schwingt es öfter in einer Sekunde, wenn du nur weiter herunterdrückst.", groesse: "a", misst: "n", stimmt: (a, b) => b.n > a.n },
    { text: "Je weiter das Lineal übersteht, desto höher klingt es.", vorhersage: "schwingt das längere Stück öfter in einer Sekunde als das kürzere.", groesse: "l", misst: "n", stimmt: (a, b) => b.n > a.n },
    { text: "Je kürzer das Lineal übersteht, desto höher klingt es.", vorhersage: "schwingt das kürzere Stück öfter in einer Sekunde als das längere.", groesse: "l", misst: "n", stimmt: (a, b) => b.n < a.n },
    { text: "Je weiter ich das Lineal herunterdrücke, desto lauter klingt es.", vorhersage: "ist der Ton lauter, wenn du nur weiter herunterdrückst.", groesse: "a", misst: "laut", stimmt: (a, b) => b.laut > a.laut },
  ],
});

// ================= 3. Schwingungsbild =================

const JE_MS = 0.44;                                         // Stimmgabel a mit 440 Hz: 0,44 Schwingungen in jeder Millisekunde
function renderAmplitude() {
  const t = reglerZahl("am-t"), A = reglerZahl("am-a"), stift = 530, ms = 40, y0 = 142, mm = 190, X = (u) => stift - (t - u) * ms, Y = (w) => y0 - w * mm;
  setzeText("am-t-anzeige", `${num(t, 1)} ms lang`);
  setzeText("am-a-anzeige", `${num(A, 1)} mm`);
  const svg = flaeche(640, 300, "Eine Stimmgabel zeichnet ihr Schwingungsbild auf eine Platte");
  svg.appendChild(svgEl("rect", { x: F2(Math.max(X(0) - 20, 60)), y: y0 - 112, width: F2(stift + 14 - Math.max(X(0) - 20, 60)), height: 224, class: "ak-platte" }));
  for (const w of [0.5, 0.4, 0.3, 0.2, 0.1, 0, -0.1, -0.2, -0.3, -0.4, -0.5]) {
    svg.appendChild(svgEl("line", { x1: 60, x2: stift, y1: F2(Y(w)), y2: F2(Y(w)), class: w ? "ak-gitter" : "ak-hilfe", "data-wert": String(w) }));
    svg.appendChild(svgText(54, Y(w) + 4, num(w, 1), { class: "ak-achsentext", "text-anchor": "end" }));
  }
  svg.appendChild(svgText(14, 18, "Auslenkung in mm", { class: "ak-achsentext", "text-anchor": "start" }));
  for (let u = 0; u <= t + 1e-9; u++) {
    svg.appendChild(svgEl("line", { x1: F2(X(u)), x2: F2(X(u)), y1: y0 + 112, y2: y0 + 117, class: "ak-achse", "data-wert-x": String(u) }));
    svg.appendChild(svgText(X(u), y0 + 131, String(u), { class: "ak-achsentext" }));
  }
  svg.appendChild(svgText(stift, y0 + 149, "Zeit in ms", { class: "ak-achsentext", "text-anchor": "end" }));
  const y = (u) => A * WELLE(JE_MS * u);
  if (t > 0) svg.appendChild(svgEl("path", { d: linie(kurvePunkte(y, 0, t, 240).map(([u, w]) => [X(u), Y(w)])), class: "ak-kurve", "data-rolle": "bild" }));
  // Amplitude als Pfeil am ersten höchsten Punkt (nach einer viertel Schwingung)
  const berg = 0.25 / JE_MS;
  if (t > berg + 1.2) {
    svg.appendChild(svgEl("line", { x1: F2(X(berg)), x2: F2(X(berg)), y1: F2(y0), y2: F2(Y(A)), class: "ak-pfeil gruen", "data-rolle": "amplitude" }));
    svg.appendChild(svgText(X(berg), Y(A) - 7, "Amplitude", { class: "ak-gruen-text ak-frei" }));
  }
  // Stimmgabel: Zinke mit Schreibspitze rechts, sie geht mit der Auslenkung auf und ab
  const gy = Y(y(t));
  svg.appendChild(svgEl("path", { d: `M ${stift} ${F2(gy)} L ${stift + 14} ${F2(gy)} L 620 ${F2(y0 + (gy - y0) * 0.1)}`, class: "ak-schwinger", "data-rolle": "zinke" }));
  svg.appendChild(svgEl("circle", { cx: stift, cy: F2(gy), r: 4.5, class: "ak-punkt orange", "data-rolle": "spitze" }));
  svg.appendChild(svgText(592, y0 + (gy < y0 ? 34 : -28), "Stimmgabel", { class: "ak-klein" }));      // immer auf der Seite, auf der die Zinke gerade nicht ist
  zeige("am-mount", svg);
  setzeHtml("am-bilanz", `Amplitude: <span class="wc">${num(A, 1)} mm</span><br>Höchster Punkt ${num(A, 1)} mm, tiefster Punkt ${num(-A, 1)} mm, dazwischen 2 · ${num(A, 1)} mm = ${num(2 * A, 1)} mm<br>Auslenkung gerade: ${num(y(t), 2)} mm`);
  setzeText("am-text", t === 0 ? "Die Platte steht noch. Die Spitze würde nur einen senkrechten Strich kratzen. Ziehe die Platte weg."
    : A >= 0.4 ? "Kräftig angeschlagen: große Amplitude, lauter Ton. Die Berge folgen genauso schnell aufeinander wie beim leisen Anschlag."
      : A <= 0.2 ? "Sanft angeschlagen: kleine Amplitude, leiser Ton. Die Berge folgen genauso schnell aufeinander wie beim lauten Anschlag."
        : "Mittel angeschlagen. Verändere die Amplitude und achte darauf, was gleich bleibt.");
}

// ================= 4. Frequenz =================

function renderFrequenz() {
  const f = reglerZahl("fq-f"), a = reglerZahl("fq-a"), n = f / 50, T = 1000 / f;
  setzeText("fq-f-anzeige", `${f} Hz`);
  setzeText("fq-a-anzeige", ["sehr klein", "klein", "mittel", "groß", "sehr groß"][a - 1]);
  const svg = flaeche(640, 300, `Schwingungsbild mit ${n} Schwingungen in 20 Millisekunden`);
  const d = diagramm(svg, { name: "frequenz", x0: 50, y0: 62, b: 560, h: 180, xmin: 0, xmax: 20, ymin: -5, ymax: 5, xSchritt: 2, ySchritt: 5, xName: "Zeit in ms", yName: "Auslenkung" });
  linienzug(d, kurvePunkte((t) => a * WELLE((f * t) / 1000), 0, 20, 800), { class: "ak-kurve", "data-rolle": "bild" });
  for (let i = 1; i <= n; i++) {                            // Strich am Ende jeder ganzen Schwingung, Zahl an jeder bzw. jeder fünften
    svg.appendChild(svgEl("line", { x1: F2(d.X(i * T)), x2: F2(d.X(i * T)), y1: 24, y2: 40, class: "ak-front", "data-rolle": "zaehler" }));
    if (n <= 12 || i % 5 === 0) svg.appendChild(svgText(d.X(i * T), 18, String(i), { class: "ak-gruen-text" }));
  }
  zeige("fq-mount", svg);
  setzeHtml("fq-bilanz", `Gezählt: <span class="wc">${n} ${n === 1 ? "Schwingung" : "Schwingungen"}</span> in 20 ms<br>1 s = 1000 ms sind 50-mal 20 ms, also 50 · ${n} = ${f} Schwingungen in einer Sekunde: f = <span class="wa">${f} Hz</span><br>Eine Schwingung dauert 1000 ms : ${f} ${gl(T, 2)} ms.`);
  setzeText("fq-text", `${f <= 150 ? "Ein tiefer Ton, wie das Brummen eines Transformators oder einer Hummel." : f <= 400 ? "Ein mittlerer Ton, wie ihn Menschen beim Sprechen und Singen erzeugen." : f <= 700 ? "Ein heller Ton in der Nähe des Kammertons." : "Ein hoher Ton, wie ein Pfiff."} ${a >= 4 ? "Er ist laut." : a <= 2 ? "Er ist leise." : "Er ist mittellaut."} Die Zahl der Schwingungen hängt nicht von der Amplitude ab.`);
}

// ================= 5. Monochord =================

const saite = (l, w, d) => ((6000 / l) * Math.sqrt(w)) / d;   // viermal so stark gespannt: doppelte Frequenz; doppelt so dick: halbe
const ZUPF = ["", "sanft", "kräftig"], saiteJetzt = () => { const l = reglerZahl("sa-l"), w = Number(wahl("sa-w")), d = Number(wahl("sa-d")); return { l, w, d, z: Number(wahl("sa-z")), f: saite(l, w, d) }; };
let vmSaite = null;                                         // bis das Ergebnis offen war, zeigt das Diagramm nur notierte Messungen
function renderSaite() {
  const { l, w, d: dick, z: zupf, f } = saiteJetzt(), voll = saite(60, w, dick), alles = vmSaite !== null && vmSaite.frei(), notiert = vmSaite ? vmSaite.messungen().filter((m) => m.w === w && m.d === dick).map((m) => m.l) : [];
  setzeText("sa-l-anzeige", `${l} cm`);
  const svg = flaeche(640, 400, "Monochord und Diagramm der Frequenz über der Länge"), cm = 8.5, x0 = 60, y = 62;
  svg.appendChild(svgEl("rect", { x: 40, y: y + 28, width: 560, height: 30, rx: 4, class: "ak-holz" }));
  for (const x of [x0, x0 + 60 * cm]) svg.appendChild(svgEl("path", { d: `M ${F2(x - 7)} ${y + 28} L ${F2(x)} ${y} L ${F2(x + 7)} ${y + 28} Z`, class: "ak-holz" }));
  if (l < 60) svg.appendChild(svgEl("line", { x1: F2(x0 + l * cm), x2: F2(x0 + 60 * cm), y1: y, y2: y, class: "ak-seil" }));
  const bogen = (a) => linie(Array.from({ length: 31 }, (_, i) => [x0 + (l * cm * i) / 30, y - a * Math.sin((Math.PI * i) / 30)]));
  for (const a of zupf === 2 ? [14, -14] : [7, -7]) svg.appendChild(svgEl("path", { d: bogen(a), class: "ak-schwinger duenn", style: `stroke-width:${dick === 2 ? 4 : 2}`, "data-rolle": "saite" }));
  if (l < 60) svg.appendChild(svgEl("path", { d: `M ${F2(x0 + l * cm - 7)} ${y + 28} L ${F2(x0 + l * cm)} ${y} L ${F2(x0 + l * cm + 7)} ${y + 28} Z`, class: "ak-kasten violett", "data-rolle": "steg" }));
  for (let c = 0; c <= 60; c += 10) { svg.appendChild(svgEl("line", { x1: F2(x0 + c * cm), x2: F2(x0 + c * cm), y1: y + 28, y2: y + 36, class: "ak-achse", "data-lineal": String(c) })); svg.appendChild(svgText(x0 + c * cm, y + 50, `${c} cm`, { class: "ak-klein dunkel" })); }
  svg.appendChild(svgText(x0 + (l * cm) / 2, 30, `${l} cm schwingen`, { class: "ak-violett-text" }));
  const d = diagramm(svg, { name: "saite", x0: 60, y0: 150, b: 510, h: 200, xmin: 0, xmax: 60, ymin: 0, ymax: 700, xSchritt: 10, ySchritt: 100, xName: "Länge in cm", yName: "Frequenz in Hz" });
  for (let x = 20; x <= 60; x += 5) if (alles || x === l || notiert.includes(x)) punkt(d, x, saite(x, w, dick), x === l ? "ak-punkt orange" : "ak-punkt blau", { r: x === l ? 7 : 4, "data-rolle": x === l ? "jetzt" : "messwert" });
  zeige("sa-mount", svg);
  const kopf = `Länge <span class="wr">${l} cm</span>, Frequenz f ${zeichen(f, 1)} <span class="wa">${num(f, 1)} Hz</span>, ${zupf === 2 ? "lauter" : "leiser"} Ton`;
  if (!alles) {
    setzeHtml("sa-bilanz", kopf);
    setzeText("sa-text", "Notiere die Messung, ändere eine Größe und miss wieder. Im Diagramm erscheinen die Längen, die du schon gemessen hast.");
    return;
  }
  setzeHtml("sa-bilanz", `${kopf}<br>Länge mal Frequenz: ${zeichen(f, 1) === "=" ? `${l} · ${num(f, 1)} = ${num(l * f, 0)}` : `${l} · ${num(f, 1)} ≈ ${num(l * f, 0)}`}${l === 60 ? "" : `, genau wie bei der ganzen Saite: 60 · ${num(voll, 0)} = ${num(60 * voll, 0)}`}`);
  setzeText("sa-text", `${l === 60 ? "Die ganze Saite schwingt: der tiefste Ton dieser Saite." : l === 30 ? "Die halbe Länge schwingt doppelt so oft: eine Oktave höher." : l === 20 ? "Ein Drittel der Länge schwingt dreimal so oft." : `Kürzer als die ganze Saite, also höher.`} ${w === 4 && dick === 2 ? "Stärker gespannt und dicker: Hier heben sich beide Änderungen gerade auf." : w === 4 ? "Viermal so stark gespannt: Alle Frequenzen sind doppelt so groß." : dick === 2 ? "Doppelt so dick: Alle Frequenzen sind halb so groß." : ""} ${zupf === 2 ? "Kräftig gezupft klingt sie lauter, aber nicht höher." : ""}`.replace(/\s+/g, " ").trim());
}
vmSaite = mountVermutung("vm-saite", {
  frage: "Was macht den Ton einer Saite höher?",
  auftrag: "Stelle die Saite oben ein und schreibe jede Messung ins Protokoll.",
  groessen: { l: { name: "die Länge", spalte: "Länge", zeige: (m) => `${m.l} cm` }, w: { name: "die Spannung", spalte: "gespannt mit", zeige: (m) => `${m.w}\u00a0${m.w === 1 ? "Gewichtsstück" : "Gewichtsstücken"}` }, d: { name: "die Dicke", spalte: "Saite", zeige: (m) => (m.d === 1 ? "dünn" : "doppelt so dick") }, z: { name: "das Zupfen", spalte: "gezupft", zeige: (m) => ZUPF[m.z] } },
  werte: { f: { name: "Frequenz", spalte: "Frequenz", zeige: (m) => `${num(m.f, 1)} Hz` } },
  messen: saiteJetzt,
  vermutungen: [
    { text: "Je kräftiger ich zupfe, desto höher ist der Ton.", vorhersage: "ist die Frequenz bei kräftigem Zupfen größer als bei sanftem.", groesse: "z", misst: "f", stimmt: (a, b) => b.f > a.f },
    { text: "Je kürzer der schwingende Teil ist, desto höher ist der Ton.", vorhersage: "steigt die Frequenz jedes Mal, wenn du nur die Saite verkürzt.", groesse: "l", misst: "f", noetig: 3, stimmt: (a, b) => b.f < a.f },
    { text: "Eine dickere Saite klingt höher als eine dünne.", vorhersage: "hat die dicke Saite die größere Frequenz.", groesse: "d", misst: "f", stimmt: (a, b) => b.f > a.f },
    { text: "Je stärker die Saite gespannt ist, desto höher ist der Ton.", vorhersage: "ist die Frequenz mit vier Gewichtsstücken größer als mit einem.", groesse: "w", misst: "f", stimmt: (a, b) => b.f > a.f },
  ],
  beiAenderung: () => renderSaite(),
});

// ================= 6. Ton, Klang, Geräusch, Knall =================

// Geräusch und Knall bestehen aus vielen Schwingungen, die nicht zusammenpassen; fester Startwert, damit dasselbe Bild immer gleich aussieht.
const WIRR = (() => { const r = zufall(23); return Array.from({ length: 14 }, () => [0.13 + 1.9 * r(), r()]); })();
const wirr = (t) => WIRR.reduce((s, [f, p]) => s + WELLE(f * t + p), 0) / 6;
const SCHALL = {
  ton: { f: (t) => 0.85 * WELLE(0.4 * t), T: 2.5, name: "Ton", hoeren: [[400, 1]] },
  klang: { f: (t) => 0.55 * WELLE(0.2 * t) + 0.35 * WELLE(0.4 * t + 0.1) + 0.3 * WELLE(0.8 * t), T: 5, name: "Klang", hoeren: [[200, 0.55], [400, 0.35], [800, 0.3]] },
  geraeusch: { f: wirr, T: 0, name: "Geräusch" },
  knall: { f: (t) => (t < 2 ? 0 : 1.25 * Math.exp(-(t - 2) / 2.2) * Math.cos(2 * Math.PI * 0.55 * (t - 2)) + 0.3 * Math.exp(-(t - 2) / 2.2) * wirr(t)), T: 0, name: "Knall" },
};
function renderKlang() {
  const q = wahl("kl-q"), S = SCHALL[q], s = reglerZahl("kl-s");
  setzeText("kl-s-anzeige", `${num(s, 1)} ms`);
  const svg = flaeche(640, 290, `Schwingungsbild: ${S.name}, mit verschobener Kopie`);
  const d = diagramm(svg, { name: "klang", x0: 50, y0: 30, b: 560, h: 210, xmin: 0, xmax: 20, ymin: -1.5, ymax: 1.5, xSchritt: 2, ySchritt: 1.5, xName: "Zeit in ms", yName: "Auslenkung" });
  linienzug(d, kurvePunkte(S.f, 0, 20, 800), { class: "ak-kurve", "data-rolle": "bild" });
  linienzug(d, kurvePunkte((t) => S.f(t - s), s, 20, 800), { class: "ak-kurve zwei", "stroke-dasharray": "7 5", "data-rolle": "kopie" });
  zeige("kl-mount", svg);
  const passt = s === 0 || (S.T > 0 && Math.abs(s / S.T - Math.round(s / S.T)) < 1e-9);
  const halt = s === 0 ? "Noch liegt die Kopie genau auf dem Original. Schiebe sie." : passt ? `Kopie um ${num(s, 1)} ms verschoben: <span class="wc">Sie deckt sich wieder.</span>` : `Kopie um ${num(s, 1)} ms verschoben: <span class="wg">Sie deckt sich nicht.</span>`;
  setzeHtml("kl-bilanz", `${halt}${s > 0 && passt ? `<br>${s === S.T ? "" : `Zum ersten Mal passt es schon bei ${num(S.T, 1)} ms. `}Alle ${num(S.T, 1)} ms wiederholt sich das Bild, das sind 1000 : ${num(S.T, 1)} = <span class="wa">${num(1000 / S.T, 0)} Hz</span>.` : ""}`);
  setzeText("kl-text", q === "ton" ? "Ton: eine gleichmäßige Wellenlinie ohne Zacken." : q === "klang" ? "Klang: Die Linie hat Zacken, aber sie wiederholt sich genau. Solchen Schall empfinden wir als Musik."
    : q === "geraeusch" ? "Geräusch: Die Linie ist unregelmäßig. Du kannst die Kopie schieben, so weit du willst, sie passt nie wieder." : "Knall: ein plötzlicher, starker Ausschlag, der schnell abklingt. Auch hier wiederholt sich nichts.");
}

// ================= 7. Panflöte (optional) =================

const ROHRE = [34, 25, 20, 17, 12.5, 10, 8.5, 6.8, 5];        // cm; unten geschlossen: Länge · Frequenz = 34.000 cm/s : 4 = 8500 (Modell ohne Randkorrektur)
function renderPanfloete() {
  const r = reglerZahl("pf-r") - 1, l = ROHRE[r], f = 8500 / l;
  setzeText("pf-r-anzeige", `Nummer ${r + 1}, ${num(l, 1)} cm lang`);
  const svg = flaeche(640, 300, "Panflöte mit neun Rohren"), cm = 6.6, oben = 46;
  ROHRE.forEach((h, i) => {
    const x = 60 + i * 46, an = i === r;
    svg.appendChild(svgEl("path", { d: `M ${x} ${oben} L ${x} ${F2(oben + h * cm)} L ${x + 30} ${F2(oben + h * cm)} L ${x + 30} ${oben}`, class: an ? "ak-kasten violett" : "ak-kasten", "data-rolle": "rohr", "data-an": an ? "1" : "0" }));
    svg.appendChild(svgText(x + 15, oben - 10, String(i + 1), { class: an ? "ak-violett-text" : "ak-klein" }));
  });
  svg.appendChild(svgText(510, 70, `${num(l, 1)} cm`, { class: "ak-violett-text", "text-anchor": "start", style: "font-size:16px" }));
  svg.appendChild(svgText(510, 96, `${num(f, 0)} Hz`, { class: "ak-blau-text", "text-anchor": "start", style: "font-size:16px", "data-rolle": "frequenz" }));
  zeige("pf-mount", svg);
  setzeHtml("pf-bilanz", `Rohr ${r + 1}: Länge <span class="wr">${num(l, 1)} cm</span>, Frequenz <span class="wa">${num(f, 0)} Hz</span><br>Länge mal Frequenz: ${num(l, 1)} · ${num(f, 0)} = 8500, bei jedem Rohr`);
  setzeText("pf-text", r === 0 ? "Das längste Rohr gibt den tiefsten Ton." : r === 8 ? "Das kürzeste Rohr gibt den höchsten Ton. Die Luftsäule schwingt fast siebenmal so oft wie im längsten Rohr."
    : "Es schwingt die Luft im Rohr. Je kürzer die Luftsäule, desto höher der Ton — genau wie bei der Saite.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-schwingung": {
    q: "Eine Stimmgabel klingt. Was passiert, wenn du sie mit der Hand festhältst?",
    options: ["Der Ton wird höher, weil du sie zusammendrückst.", "Nichts, der Schall ist ja schon in der Luft.", "Sie verstummt, weil sie nicht mehr schwingen kann.", "Sie klingt lauter, weil deine Hand mitschwingt."],
    correct: 2,
    explain: "Schall entsteht nur, solange etwas schwingt. Deine Hand bremst die Schwingung, die Stimmgabel kommt zur Ruhe, und es wird still. Ebenso dämpft man ein Becken beim Schlagzeug.",
  },
  "quiz-versuch": {
    q: "Petra will wissen, ob eine Trommel mit größerem Fell tiefer klingt. Welche zwei Trommeln vergleicht sie?",
    options: ["eine große und eine kleine, gleich stark gespannt und aus demselben Material", "eine große, lockere und eine kleine, straffe", "zweimal dieselbe Trommel, einmal leise und einmal laut geschlagen", "eine große mit Lederfell und eine kleine mit Plastikfell"],
    correct: 0,
    explain: "Nur die Größe darf verschieden sein, alles andere bleibt gleich. Sonst wüsste Petra am Ende nicht, ob die Größe, die Spannung oder das Material den Unterschied macht.",
  },
  "quiz-amplitude": {
    q: "In einem Schwingungsbild liegt der höchste Punkt 0,6 mm über dem tiefsten. Wie groß ist die Amplitude?",
    options: ["0,6 mm", "1,2 mm", "0,2 mm", "0,3 mm"],
    correct: 3,
    explain: "Die Amplitude zählt von der Ruhelage aus, und die liegt genau in der Mitte: 0,6 mm : 2 = 0,3 mm. Der Abstand vom höchsten zum tiefsten Punkt ist immer doppelt so groß wie die Amplitude.",
  },
  "quiz-frequenz": {
    q: "Ein Ton mit 300 Hz wird mit größerer Amplitude gespielt. Was hörst du?",
    options: ["einen höheren Ton", "denselben Ton, nur lauter", "einen tieferen und lauteren Ton", "denselben Ton, nur leiser"],
    correct: 1,
    explain: "Die Tonhöhe hängt nur von der Frequenz ab, und die ist gleich geblieben: 300 Schwingungen in jeder Sekunde. Eine größere Amplitude macht den Ton lauter.",
  },
  "quiz-saite": {
    q: "Eine 60 cm lange Saite schwingt mit 100 Hz. Du lässt nur noch 15 cm schwingen. Welche Frequenz hörst du?",
    options: ["25 Hz", "145 Hz", "400 Hz", "150 Hz"],
    correct: 2,
    explain: "15 cm sind ein Viertel von 60 cm, also schwingt die Saite viermal so oft: 4 · 100 Hz = 400 Hz. Probe: 15 · 400 = 6000 = 60 · 100.",
  },
  "quiz-klang": {
    q: "Ein Schwingungsbild hat viele Zacken, wiederholt sich aber alle 4 ms genau. Was ist das?",
    options: ["ein Klang mit 250 Hz", "ein Geräusch", "ein Knall", "ein Ton mit 4 Hz"],
    correct: 0,
    explain: "Es wiederholt sich, also ist es kein Geräusch und kein Knall. Es hat Zacken, also ist es kein reiner Ton, sondern ein Klang. 1000 ms : 4 ms = 250 Wiederholungen in einer Sekunde.",
  },
  "quiz-instrumente": {
    q: "Du bläst über eine halb volle Flasche und trinkst dann noch etwas heraus. Wie ändert sich der Ton?",
    options: ["Er wird höher, weil weniger Wasser schwingt.", "Er wird tiefer, weil die Luftsäule länger wird.", "Er bleibt gleich, denn die Flasche ist dieselbe.", "Er wird nur leiser."],
    correct: 1,
    explain: "In der Flasche schwingt die Luft, nicht das Wasser. Weniger Wasser heißt mehr Platz für die Luft: Die Luftsäule wird länger und schwingt langsamer, der Ton wird tiefer.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["sw-q", "sw-t"], renderSchwingung);
an(["vs-l1", "vs-a1", "vs-l2", "vs-a2"], renderVersuch);
an(["am-t", "am-a"], renderAmplitude);
an(["fq-f", "fq-a"], renderFrequenz);
an(["sa-l", "sa-w", "sa-d", "sa-z"], renderSaite);
an(["kl-q", "kl-s"], renderKlang);
an(["pf-r"], renderPanfloete);
const hoere = (id, was) => document.getElementById(id).addEventListener("click", was);
hoere("fq-hoeren", () => spiele([[reglerZahl("fq-f"), 1]], 0.2 * reglerZahl("fq-a")));
// Eine gezupfte Saite hat Obertöne: So klingt sie nicht wie eine Stimmgabel.
hoere("sa-hoeren", () => { const f = saite(reglerZahl("sa-l"), Number(wahl("sa-w")), Number(wahl("sa-d"))); spiele([[f, 1], [2 * f, 0.5], [3 * f, 0.3], [4 * f, 0.15]], wahl("sa-z") === "2" ? 0.9 : 0.35); });
hoere("kl-hoeren", () => { const S = SCHALL[wahl("kl-q")]; if (S.hoeren) spiele(S.hoeren, 0.6); else setzeText("kl-text", "Das spielt der Browser nicht. Raschle selbst mit Papier oder klatsche in die Hände und vergleiche mit dem Schwingungsbild."); });
hoere("pf-hoeren", () => spiele([[8500 / ROHRE[reglerZahl("pf-r") - 1], 1]], 0.5));
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
