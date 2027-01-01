// Seite 2 „Sensoren und ihre Anwendungen“ der Einheit „Sensoren im Alltag“ (Physik, Klasse 10; TF 11, Kapitel 2).
//
// Didaktische Reihenfolge — erst das Smartphone, dann das Wetter, dann die Warngeräte (wie im Buch):
//   1. Mikrofon: Bewegung am Magneten → Spannung (Induktion aus der Klasse 9)
//   2. Telefon: Entwicklung der Signalwandlung an einem Beispiel (Lehrplan)
//   3. Touchscreen: elektrisches Feld, gewichtetes Mittel
//   4. Kamera: Licht löst Elektronen, Zählen, 8 Bit
//   5. Lagesensor: Masse an Federn
//   6. Wetterstation: mehrere Sensoren zusammen deuten
//   7. Einparkhilfe: Abstand aus der Laufzeit
//   8. Rauchmelder: zwei Fehler, eine Schwelle
//   9. Recherchieren und Vorstellen
// Die Übungsaufgaben stehen in anwendungen-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, diagramm, linienzug, kurvePunkte, punkt, balken, pfeil, kasten, feder, zufall, V_SCHALL } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./anwendungen-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;
const nullinie = (D, a, b) => D.g.appendChild(svgEl("line", { x1: D.X(a), x2: D.X(b), y1: F2(D.Y(0)), y2: F2(D.Y(0)), class: "sn-achse" }));

// ================= 1. Mikrofon =================

const auslenkung = (t, f, a) => a * Math.sin((2 * Math.PI * f * t) / 1000);                // µm, t in ms
const schritt = (t, f, a) => auslenkung(t + 0.05, f, a) - auslenkung(t - 0.05, f, a);      // µm in 0,1 ms um den Zeitpunkt t
function renderMikrofon() {
  const t = reglerZahl("mi-t"), f = reglerZahl("mi-f"), a = reglerZahl("mi-a");
  const x = auslenkung(t, f, a), dx = runde(schritt(t, f, a), 3), v = dx / 0.1, U = v;       // 1 µm/ms = 1 mm/s, 1 mV je mm/s
  const hoch = (2 * a * Math.sin((2 * Math.PI * f * 0.05) / 1000)) / 0.1;
  setzeText("mi-t-anzeige", `t = ${num(t, 1)} ms`); setzeText("mi-f-anzeige", `f = ${f} Hz`); setzeText("mi-a-anzeige", `Membran schwingt ${a} µm weit`);
  const svg = flaeche(640, 380, "Mikrofon mit Membran, Spule und Magnet, daneben Auslenkung und Spannung");
  // links: Membran, Stange und Spule bewegen sich gemeinsam, 1 µm ist hier 5 Bildpunkte breit; der Magnet steht fest.
  const X = 78 + x * 5, y = 150;
  svg.appendChild(svgText(16, 30, "Mikrofon, Bewegung stark vergrößert", { class: "sn-klein", "text-anchor": "start" }));
  for (let i = 0; i < 3; i++) svg.appendChild(svgEl("path", { d: `M ${18 + i * 9} ${y - 34} Q ${26 + i * 9} ${y} ${18 + i * 9} ${y + 34}`, class: "sn-welle" }));
  svg.appendChild(svgText(28, y + 56, "Schall", { class: "sn-orange-text" }));
  svg.appendChild(svgEl("path", { d: `M 78 ${y - 62} Q ${F2(78 + (X - 78) * 2)} ${y} 78 ${y + 62}`, class: "sn-membran" }));
  svg.appendChild(svgEl("line", { x1: 78, x2: 78, y1: y - 74, y2: y - 62, class: "sn-boden" })); svg.appendChild(svgEl("line", { x1: 78, x2: 78, y1: y + 62, y2: y + 74, class: "sn-boden" }));
  svg.appendChild(svgText(78, y - 82, "Membran", { class: "sn-klein dunkel" }));
  svg.appendChild(svgEl("rect", { x: 138, y: y - 13, width: 50, height: 26, class: "sn-magnet-n" })); svg.appendChild(svgEl("rect", { x: 188, y: y - 13, width: 50, height: 26, class: "sn-magnet-s" }));
  svg.appendChild(svgText(176, y + 5, "N", { class: "sn-text" })); svg.appendChild(svgText(213, y + 5, "S", { class: "sn-text" }));
  svg.appendChild(svgEl("line", { x1: F2(X), x2: F2(X + 50), y1: y, y2: y, class: "sn-draht" }));
  for (let i = 0; i < 5; i++) svg.appendChild(svgEl("ellipse", { cx: F2(X + 52 + i * 7), cy: y, rx: 4, ry: 22, class: "sn-spule" }));
  svg.appendChild(svgEl("circle", { cx: F2(X), cy: y, r: 4, class: "sn-punkt orange", "data-rolle": "membran" }));
  svg.appendChild(svgText(150, y + 42, "Spule", { class: "sn-klein dunkel" }));
  svg.appendChild(svgEl("rect", { x: 70, y: 262, width: 130, height: 54, rx: 8, class: "sn-geraet" }));
  svg.appendChild(svgText(135, 281, "Spannung", { class: "sn-klein" })); svg.appendChild(svgText(135, 303, `${num(U, 2)} mV`, { class: "sn-blau-text", "data-rolle": "anzeige" }));
  const D1 = diagramm(svg, { name: "auslenkung", x0: 300, y0: 40, b: 320, h: 110, xmin: 0, xmax: 10, ymin: -5, ymax: 5, xSchritt: 2, ySchritt: 5, xName: "", yName: "Auslenkung x der Membran in µm" });
  const D2 = diagramm(svg, { name: "spannung", x0: 300, y0: 210, b: 320, h: 120, xmin: 0, xmax: 10, ymin: -16, ymax: 16, xSchritt: 2, ySchritt: 8, xName: "Zeit t in ms", yName: "Spannung U in mV" });
  for (const D of [D1, D2]) { nullinie(D, 0, 10); D.g.appendChild(svgEl("line", { x1: F2(D.X(t)), x2: F2(D.X(t)), y1: F2(D.Y(D === D1 ? 5 : 16)), y2: F2(D.Y(D === D1 ? -5 : -16)), class: "sn-hilfe", "data-rolle": "jetzt-linie" })); }
  linienzug(D1, kurvePunkte((q) => auslenkung(q, f, a), 0, 10, 400), { class: "sn-kurve zwei", "data-rolle": "x" });
  linienzug(D2, kurvePunkte((q) => schritt(q, f, a) / 0.1, 0, 10, 400), { class: "sn-kurve", "data-rolle": "u" });
  punkt(D1, t, x, "sn-punkt orange", { "data-rolle": "x-jetzt" }); punkt(D2, t, U, "sn-punkt blau", { "data-rolle": "u-jetzt" });
  zeige("mi-mount", svg);
  setzeHtml("mi-bilanz", `Auslenkung jetzt: <span class="wb">x ${gl(x, 2)} µm</span><br>In 0,1 ms bewegt sich die Membran um ${num(dx, 3)} µm: v = ${num(dx, 3)} µm : 0,1 ms = ${num(v, 2)} mm/s<br>Spannung: 1 mV je mm/s · ${num(v, 2)} mm/s = <span class="wc">${num(U, 2)} mV</span>; höchstens sind es hier ${num(hoch, 1)} mV.`);
  const rx = Math.abs(x) / a;
  setzeText("mi-text", rx > 0.97 ? "Umkehrpunkt: Die Membran ist ganz außen und steht einen Augenblick fast still. Es entsteht fast keine Spannung."
    : rx < 0.3 ? "Die Membran saust durch die Mitte, sie ist jetzt am schnellsten. Die Spannung ist am größten."
      : x * v > 0 ? "Die Membran läuft nach außen und wird langsamer. Die Spannung nimmt ab." : "Die Membran kommt zurück und wird schneller. Die Spannung wächst.");
}

// ================= 2. Vom ersten Telefon zum Smartphone =================

// Derselbe Schall für alle fünf Erfindungen (Druckschwankung in Teilen des Höchstwerts). Wie stark die Signale in Wirklichkeit
// waren, sagt die Seite in Worten; die Kurven zeigen nur die Form, jede im eigenen Maßstab.
const klang = (t) => 0.6 * Math.sin(2 * Math.PI * 0.2 * t) + 0.4 * Math.sin(2 * Math.PI * 0.4 * t + 0.5);
const SIGNAL = {
  1: (p) => (t) => (p(t) > 0 ? 1 : 0),
  2: (p) => (t) => (p(t + 0.05) - p(t - 0.05)) / 0.1 / 1.8,
  3: (p) => (t) => 0.5 / (1 - 0.5 * p(t)),
  4: (p) => (t) => 0.9 * p(t),
  5: (p) => (t) => { const s = Math.floor(t / 0.4 + 1e-9) * 0.4; return (Math.floor(0.9 * p(s) * 8) + 0.5) / 8; },
};
const ERFINDUNG = {
  1: { jahr: "1861", name: "Kontakt (Reis)", takt: "Die Membran schließt und öffnet einen Kontakt.", energie: "aus einer Batterie", laut: "geht verloren", form: "geht verloren", satz: "Jede Schwingung schließt den Kontakt einmal, deshalb hört man die Tonhöhe. Ob leise oder laut: Das Signal bleibt gleich hoch." },
  2: { jahr: "1876", name: "Spule und Magnet (Bell)", takt: "Die Membran bewegt sich am Magneten und induziert eine Spannung.", energie: "allein aus dem Schall", laut: "kommt an", form: "kommt fast an", satz: "Jetzt folgt die Spannung der Bewegung, auch in der Lautstärke. Weil sie zur Geschwindigkeit gehört, kommen schnelle Schwingungen etwas stärker an." },
  3: { jahr: "1878", name: "Kohlemikrofon (Hughes)", takt: "Der Schall drückt Kohlestücke zusammen: Ihr Widerstand sinkt, der Strom steigt.", energie: "aus einer Batterie", laut: "kommt an", form: "bei lautem Schall verzerrt", satz: "Auch in der Stille fließt Strom, der Schall ändert ihn. Bei lautem Schall werden die Spitzen nach oben höher als nach unten: Es klingt verzerrt." },
  4: { jahr: "1916", name: "Kondensatormikrofon (Wente)", takt: "Die Membran ist eine von zwei geladenen Platten: Ändert sich ihr Abstand, ändert sich die Spannung.", energie: "aus Ladung und Verstärker", laut: "kommt an", form: "kommt an", satz: "Die Spannung folgt genau der Auslenkung. Das Signal ist winzig, deshalb braucht es einen Verstärker direkt daneben." },
  5: { jahr: "heute", name: "Mikrofon auf einem Chip", takt: "Zwei geladene Platten wie 1916, aus Silizium und nur etwa 1 mm groß.", energie: "aus dem Akku", laut: "kommt an", form: "kommt an, in feinen Stufen", satz: "Membran, Verstärker und Wandler sitzen auf einem Chip. Heraus kommen gleich Zahlen. Die Stufen sind hier zum Sehen sehr grob gezeichnet." },
};
function batterie(svg, x, y) { svg.appendChild(svgEl("line", { x1: x - 6, x2: x - 6, y1: y - 14, y2: y + 14, class: "sn-boden" })); svg.appendChild(svgEl("line", { x1: x + 6, x2: x + 6, y1: y - 8, y2: y + 8, class: "sn-boden" })); svg.appendChild(svgText(x, y + 32, "Batterie", { class: "sn-klein dunkel" })); }
function bauteil(svg, j) {                                  // kleines Schema der Wandlung, links im Bild
  const y = 185;
  for (let i = 0; i < 3; i++) svg.appendChild(svgEl("path", { d: `M ${18 + i * 9} ${y - 28} Q ${25 + i * 9} ${y} ${18 + i * 9} ${y + 28}`, class: "sn-welle" }));
  svg.appendChild(svgEl("line", { x1: 62, x2: 62, y1: y - 52, y2: y + 52, class: "sn-membran" }));
  if (j === 1) { svg.appendChild(svgEl("path", { d: `M 62 ${y} L 92 ${y} M 110 ${y} L 190 ${y} L 190 ${y + 100} L 133 ${y + 100} M 121 ${y + 100} L 62 ${y + 100} L 62 ${y + 52}`, class: "sn-draht" })); batterie(svg, 127, y + 100); svg.appendChild(svgEl("circle", { cx: 95, cy: y, r: 5, class: "sn-punkt orange" })); svg.appendChild(svgEl("circle", { cx: 107, cy: y, r: 5, class: "sn-punkt blau" })); svg.appendChild(svgText(101, y - 16, "Kontakt", { class: "sn-klein dunkel" })); }
  if (j === 2) { for (let i = 0; i < 5; i++) svg.appendChild(svgEl("ellipse", { cx: 84 + i * 7, cy: y, rx: 4, ry: 22, class: "sn-spule" })); svg.appendChild(svgEl("rect", { x: 96, y: y - 12, width: 46, height: 24, class: "sn-magnet-n" })); svg.appendChild(svgEl("rect", { x: 142, y: y - 12, width: 46, height: 24, class: "sn-magnet-s" })); svg.appendChild(svgText(130, y + 5, "N", { class: "sn-text" })); svg.appendChild(svgText(165, y + 5, "S", { class: "sn-text" })); svg.appendChild(svgText(72, y - 32, "Spule am Magneten", { class: "sn-klein dunkel", "text-anchor": "start" })); }
  if (j === 3) { svg.appendChild(svgEl("rect", { x: 66, y: y - 34, width: 74, height: 68, class: "sn-feld" })); const r = zufall(7); for (let i = 0; i < 26; i++) svg.appendChild(svgEl("circle", { cx: F2(74 + r() * 58), cy: F2(y - 26 + r() * 52), r: 5, class: "sn-koerper grau" })); svg.appendChild(svgEl("path", { d: `M 140 ${y} L 190 ${y} L 190 ${y + 100} L 133 ${y + 100} M 121 ${y + 100} L 62 ${y + 100} L 62 ${y + 52}`, class: "sn-draht" })); batterie(svg, 127, y + 100); svg.appendChild(svgText(103, y - 44, "Kohlestücke", { class: "sn-klein dunkel" })); }
  if (j >= 4) { svg.appendChild(svgEl("line", { x1: 92, x2: 92, y1: y - 52, y2: y + 52, class: "sn-boden" })); for (let i = -2; i <= 2; i++) { svg.appendChild(svgText(54, y + i * 20 + 4, "+", { class: "sn-rot-text" })); svg.appendChild(svgText(101, y + i * 20 + 4, "−", { class: "sn-blau-text" })); } svg.appendChild(svgText(78, y - 62, "zwei Platten", { class: "sn-klein dunkel" })); }
  if (j === 5) { svg.appendChild(svgEl("rect", { x: 128, y: y - 26, width: 62, height: 52, rx: 5, class: "sn-geraet" })); svg.appendChild(svgText(159, y - 4, "Wandler", { class: "sn-klein dunkel" })); svg.appendChild(svgText(159, y + 14, "0 1 1 0", { class: "sn-violett-text" })); }
}
function renderTelefon() {
  const j = reglerZahl("tl-j"), l = reglerZahl("tl-l"), E = ERFINDUNG[j], p = (t) => (l / 3) * klang(t), u = SIGNAL[j](p);
  setzeText("tl-j-anzeige", E.jahr); setzeText("tl-l-anzeige", ["leise", "mittel", "laut"][l - 1]);
  const svg = flaeche(640, 380, `Derselbe Schall und das Signal: ${E.name}`);
  svg.appendChild(svgText(16, 30, E.jahr, { class: "sn-titel", "text-anchor": "start" })); svg.appendChild(svgText(16, 50, E.name, { class: "sn-text", "text-anchor": "start" }));
  bauteil(svg, j);
  const o = { x0: 290, b: 330, h: 110, xmin: 0, xmax: 10, ymin: -1, ymax: 1, xSchritt: 2, ySchritt: 1 };
  const D1 = diagramm(svg, { ...o, name: "schall", y0: 40, xName: "", yName: "Schall (in Teilen des lautesten)" });
  const D2 = diagramm(svg, { ...o, name: "signal", y0: 215, xName: "Zeit t in ms", yName: "Signal (jede Erfindung in eigenem Maßstab)" });
  nullinie(D1, 0, 10); nullinie(D2, 0, 10);
  linienzug(D1, kurvePunkte(p, 0, 10, 400), { class: "sn-kurve zwei", "data-rolle": "schall" });
  linienzug(D2, kurvePunkte(u, 0, 10, 800), { class: "sn-kurve", "data-rolle": "signal" });
  zeige("tl-mount", svg);
  const m = (w) => (w.startsWith("kommt an") ? "wa" : w === "geht verloren" ? "wg" : "wb");
  setzeHtml("tl-bilanz", `Wandlung: ${E.takt}<br>Energie des Signals: ${E.energie}<br>Tonhöhe: <span class="wa">kommt an</span> · Lautstärke: <span class="${m(E.laut)}">${E.laut}</span> · Klang: <span class="${m(E.form)}">${E.form}</span>`);
  setzeText("tl-text", E.satz);
}

// ================= 3. Touchscreen =================

const TASTER = { finger: { name: "Finger", k: 1, satz: "Mehrere Bahnen spüren den Finger. Aus ihren Signalen ergibt sich sein Ort genauer, als die Bahnen liegen." }, stift: { name: "Eingabestift", k: 0.6, satz: "Der Stift leitet. Seine Spitze ist klein, das Signal schwächer, aber es reicht." }, handschuh: { name: "Handschuh", k: 0.2, satz: "Der Stoff hält den Finger auf Abstand. Das Signal ist da, aber zu schwach: Es könnte auch eine Störung sein." }, kunststoff: { name: "Kunststoffstift", k: 0, satz: "Kunststoff leitet nicht. Das Feld merkt nichts davon, egal wie fest du drückst." } };
const TASTSCHWELLE = 40, ABSTAND = 5, REICHWEITE = 10;       // Signal; mm zwischen den Bahnen; mm, bis zu denen eine Bahn etwas spürt
const signale = (ort, k, max) => Array.from({ length: max / ABSTAND + 1 }, (_, i) => ({ ort: i * ABSTAND, s: Math.round(100 * k * Math.max(0, 1 - Math.abs(i * ABSTAND - ort) / REICHWEITE)) }));
function renderTouch() {
  const x = reglerZahl("to-x"), y = reglerZahl("to-y"), T = TASTER[wahl("to-o")];
  setzeText("to-x-anzeige", `x = ${num(x, 1)} mm`); setzeText("to-y-anzeige", `y = ${num(y, 1)} mm`);
  const sx = signale(x, T.k, 50), sy = signale(y, T.k, 80), summe = (l) => l.reduce((q, e) => q + e.s, 0), mittel = (l) => l.reduce((q, e) => q + e.ort * e.s, 0) / summe(l);
  const stark = Math.max(...sx.map((e) => e.s), ...sy.map((e) => e.s)), da = Math.max(...sx.map((e) => e.s)) >= TASTSCHWELLE && Math.max(...sy.map((e) => e.s)) >= TASTSCHWELLE;
  const svg = flaeche(640, 400, "Touchscreen mit Leiterbahnen und ihre Signale"), px = 4, X = (q) => 44 + q * px, Y = (q) => 364 - q * px;
  svg.appendChild(svgEl("rect", { x: X(0) - 10, y: Y(80) - 10, width: 50 * px + 20, height: 80 * px + 20, rx: 12, class: "sn-geraet" }));
  for (const e of sx) svg.appendChild(svgEl("line", { x1: X(e.ort), x2: X(e.ort), y1: Y(0), y2: Y(80), class: "sn-elektrode", "data-bahn-x": String(e.ort), style: `stroke-width:${F2(1.2 + e.s / 28)}` }));
  for (const e of sy) svg.appendChild(svgEl("line", { x1: X(0), x2: X(50), y1: Y(e.ort), y2: Y(e.ort), class: "sn-elektrode", "data-bahn-y": String(e.ort), style: `stroke-width:${F2(1.2 + e.s / 28)}` }));
  svg.appendChild(svgEl("circle", { cx: X(x), cy: Y(y), r: T.k === 1 || T.k === 0.2 ? 24 : 10, class: "sn-finger", "data-rolle": "finger" }));
  if (da) for (const [a, b] of [[14, 0], [0, 14]]) svg.appendChild(svgEl("line", { x1: F2(X(mittel(sx)) - a), x2: F2(X(mittel(sx)) + a), y1: F2(Y(mittel(sy)) - b), y2: F2(Y(mittel(sy)) + b), class: "sn-schwelle aus", "data-rolle": a ? "kreuz-x" : "kreuz-y" }));
  svg.appendChild(svgText(144, 392, "50 mm breit, 80 mm hoch", { class: "sn-klein" }));
  const teil = (name, y0, l, max, achse) => {
    const D = diagramm(svg, { name, x0: 330, y0, b: 290, h: 100, xmin: -3, xmax: max + 3, ymax: 100, xSchritt: 10, ySchritt: 50, xName: achse, yName: "Signal" });
    for (const e of l) if (e.s > 0) balken(D, e.ort, e.s, max === 50 ? 2.6 : 2.6, { class: `sn-balken ${e.s >= TASTSCHWELLE ? "blau" : "grau"}`, "data-rolle": name, "data-ort": String(e.ort), "data-wert": String(e.s) });
    D.g.appendChild(svgEl("line", { x1: 330, x2: 620, y1: F2(D.Y(TASTSCHWELLE)), y2: F2(D.Y(TASTSCHWELLE)), class: "sn-schwelle", "data-rolle": "schwelle", "data-wert": String(TASTSCHWELLE) }));
  };
  teil("spalten", 40, sx, 50, "Ort der senkrechten Bahn in mm"); teil("zeilen", 232, sy, 80, "Ort der waagerechten Bahn in mm");
  zeige("to-mount", svg);
  const rechnung = (l, n) => { const t = l.filter((e) => e.s > 0); return `${n} = (${t.map((e) => `${e.ort} · ${e.s}`).join(" + ")}) : ${summe(l)} = <span class="wc">${num(mittel(l), 1)} mm</span>`; };
  setzeHtml("to-bilanz", `Stärkstes Signal: ${stark}, Schwelle: ${TASTSCHWELLE} → <strong>${da ? "Berührung erkannt" : "keine Berührung"}</strong>${da ? `<br>${rechnung(sx, "x")}<br>${rechnung(sy, "y")}` : ""}`);
  setzeText("to-text", T.satz);
}

// ================= 4. Kamera =================

// Elektronen je Millisekunde, die das Licht an der Stelle (u | v) in einem Pixel löst; u nach rechts, v nach unten, beide von 0 bis 1.
function licht(u, v) {
  if ((u - 0.75) ** 2 + ((v - 0.22) * 0.75) ** 2 < 0.07 ** 2) return 6000;                                  // Sonne
  if (u > 0.14 && u < 0.4 && v > 0.62 && v < 0.88) return u > 0.22 && u < 0.3 && v > 0.69 && v < 0.79 ? 900 : 150;   // Haus mit hellem Fenster
  if (v <= 0.62 && v > 0.46 && Math.abs(u - 0.27) < (0.17 * (v - 0.46)) / 0.16) return 90;                  // Dach
  if (v > 0.88) return 30;                                                                                  // Wiese
  if (v > 0.45 + 1.1 * Math.abs(u - 0.66)) return 60;                                                       // Berg
  return 500 - 200 * v;                                                                                     // Himmel
}
const PIXEL = [[8, 6], [16, 12], [24, 18], [48, 36]], VOLL = 10000;
const ZIEL = { himmel: [0.08, 0.15], sonne: [0.75, 0.22], berg: [0.66, 0.75], haus: [0.35, 0.75] };
const ORT = { himmel: "im Himmel", sonne: "in der Sonne", berg: "im Berg", haus: "im Haus" };
// Ein Pixel sammelt das Licht seiner ganzen Fläche: Mittel über 4 · 4 Stellen, auf ganze Elektronen je Millisekunde gerundet.
function pixelrate(i, j, w, h) { let s = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) s += licht((i + (a + 0.5) / 4) / w, (j + (b + 0.5) / 4) / h); return Math.round(s / 16); }
const RATEN = new Map();                                    // je Pixelzahl einmal gerechnet
function raten(w, h) { if (!RATEN.has(w)) RATEN.set(w, Array.from({ length: w * h }, (_, k) => pixelrate(k % w, Math.floor(k / w), w, h))); return RATEN.get(w); }
const zahl = (r, t) => Math.floor((Math.min(VOLL, r * t) / VOLL) * 255);
function renderKamera() {
  const [w, h] = PIXEL[reglerZahl("ka-p")], t = 2 ** reglerZahl("ka-t"), ort = wahl("ka-o"), R = raten(w, h);
  setzeText("ka-p-anzeige", `${w} · ${h} = ${w * h}`); setzeText("ka-t-anzeige", `t = ${t} ms`);
  const svg = flaeche(640, 330, "Foto einer Landschaft und ein einzelnes Pixel"), a = 384 / w;
  const bild = svgEl("g", { "data-rolle": "foto", "data-breite": String(w), "data-hoehe": String(h) }); svg.appendChild(bild);
  // Jedes Pixel ein Rechteck; ein Hauch Übergröße schließt die feinen Fugen zwischen Nachbarn.
  R.forEach((r, k) => { const z = zahl(r, t); bild.appendChild(svgEl("rect", { x: F2(20 + (k % w) * a), y: F2(20 + Math.floor(k / w) * a), width: F2(a + 0.3), height: F2(a + 0.3), fill: `rgb(${z},${z},${z})` })); });
  const i = Math.floor(ZIEL[ort][0] * w), j = Math.floor(ZIEL[ort][1] * h), rate = R[j * w + i], roh = rate * t, N = Math.min(VOLL, roh), z = zahl(rate, t);
  svg.appendChild(svgEl("rect", { x: F2(20 + i * a), y: F2(20 + j * a), width: F2(a), height: F2(a), class: "sn-pixel", "data-rolle": "gewaehlt", "data-i": String(i), "data-j": String(j) }));
  svg.appendChild(svgEl("rect", { x: 20, y: 20, width: 384, height: 288, class: "sn-rahmen" }));
  // rechts: das Pixel als Eimer für Elektronen
  svg.appendChild(svgText(522, 34, "dieses Pixel", { class: "sn-titel" }));
  svg.appendChild(svgEl("rect", { x: 470, y: 60, width: 60, height: 200, class: "sn-feld" }));
  svg.appendChild(svgEl("rect", { x: 470, y: (260 - (N / VOLL) * 200).toFixed(3), width: 60, height: ((N / VOLL) * 200).toFixed(3), class: `sn-balken ${roh >= VOLL ? "rot" : "orange"}`, "data-rolle": "elektronen", "data-wert": String(N) }));
  svg.appendChild(svgText(538, 64, "voll: 10.000", { class: "sn-achsentext", "text-anchor": "start" })); svg.appendChild(svgText(538, 264, "0", { class: "sn-achsentext", "text-anchor": "start" }));
  svg.appendChild(svgText(500, 282, "Elektronen", { class: "sn-klein dunkel" }));
  svg.appendChild(svgEl("rect", { x: 560, y: 130, width: 46, height: 46, class: "sn-rahmen" })); svg.appendChild(svgEl("rect", { x: 561, y: 131, width: 44, height: 44, fill: `rgb(${z},${z},${z})`, "data-rolle": "grau" }));
  svg.appendChild(svgText(583, 196, `Zahl ${z}`, { class: "sn-violett-text", "data-rolle": "zahl", "data-wert": String(z) }));
  zeige("ka-mount", svg);
  const voll = R.filter((r) => r * t >= VOLL).length, dunkel = R.filter((r) => zahl(r, t) < 10).length, pr = (x) => num((100 * x) / R.length, 0);
  setzeHtml("ka-bilanz", `Pixel ${ORT[ort]}: ${num(rate)} Elektronen je ms · ${t} ms = ${num(roh)} ${roh >= VOLL ? "→ voll, gezählt werden nur 10.000" : "Elektronen"}<br>Zahl: ${num(N)} : 10.000 · 255 ${zeichen((N / VOLL) * 255, 0)} <span class="wr">${z}</span>${zeichen((N / VOLL) * 255, 0) === "≈" ? " (abgerundet)" : ""}<br>Im ganzen Bild: ${pr(voll)} % der Pixel sind voll, ${pr(dunkel)} % fast schwarz (Zahl unter 10).`);
  setzeText("ka-text", voll / R.length > 0.3 ? "Überbelichtet: Der Himmel ist nur noch weiß, und die Sonne ist darin verschwunden. Dafür sieht man das Haus gut."
    : dunkel / R.length > 0.2 ? "Unterbelichtet: Haus, Berg und Wiese verschwinden im Dunkeln. Nur der Himmel und die Sonne sind zu sehen."
      : w <= 8 ? "Die Belichtung passt, aber die Pixel sind riesig. Was hier zu sehen ist, lässt sich kaum erraten."
        : w <= 16 ? "Die Belichtung passt. Mit mehr Pixeln werden Dach und Fenster erkennbar."
          : "Himmel, Berg und Haus sind zu unterscheiden. Nur die Sonne ist viel zu hell: Ihre Pixel sind voll.");
}

// ================= 5. Lagesensor =================

const G = 9.81;                                             // µN: Gewichtskraft auf 1 mg; die Federn geben 1 µm je µN nach
function renderLage() {
  const w = reglerZahl("ne-w"), faellt = wahl("ne-o") === "faellt", bog = (w * Math.PI) / 180;
  const Fk = faellt ? 0 : runde(G * Math.sin(bog), 2), Fl = faellt ? 0 : runde(G * Math.cos(bog), 2), quer = Fk > Fl;
  setzeText("ne-w-anzeige", `${w}°`);
  const svg = flaeche(640, 380, "Smartphone gedreht und sein Lagesensor vergrößert");
  // links: das Gerät in der Hand; „oben“ auf der Anzeige folgt der Lage, die der Sensor meldet
  const g = svgEl("g", { transform: `translate(150 ${faellt ? 205 : 175}) rotate(${w})`, "data-rolle": "geraet", "data-winkel": String(w) }); svg.appendChild(g);
  g.appendChild(svgEl("rect", { x: -52, y: -100, width: 104, height: 200, rx: 14, class: "sn-geraet" }));
  g.appendChild(svgEl("rect", { x: -44, y: -86, width: 88, height: 172, rx: 4, class: "sn-feld" }));
  const h = svgEl("g", { transform: `rotate(${quer ? -90 : 0})`, "data-rolle": "anzeige", "data-quer": quer ? "1" : "0" }); g.appendChild(h);
  h.appendChild(svgEl("path", { d: "M -24 22 L 0 -2 L 24 22 L 24 46 L -24 46 Z", class: "sn-flaeche" })); h.appendChild(svgText(0, -20, "oben", { class: "sn-text" }));
  if (faellt) for (const q of [-40, 0, 40]) svg.appendChild(svgEl("line", { x1: 150 + q, x2: 150 + q, y1: 34, y2: 66, class: "sn-hilfe" }));
  pfeil(svg, 292, 150, 292, 150 + G * 8, "orange", { "data-rolle": "gewicht" }); svg.appendChild(svgText(292, 138, "9,81 µN", { class: "sn-orange-text" }));
  // rechts: der Chip, so gezeichnet, wie er im Gerät liegt; 1 µm Verschiebung ist 5 Bildpunkte
  const cx = 470, cy = 175, mx = cx + Fk * 5, my = cy + Fl * 5;
  svg.appendChild(svgText(cx, 30, "Sensor, im Gerät mitgedreht", { class: "sn-titel" }));
  svg.appendChild(svgEl("rect", { x: cx - 125, y: cy - 125, width: 250, height: 250, rx: 8, class: "sn-rahmen" }));
  svg.appendChild(svgEl("rect", { x: cx - 32, y: cy - 32, width: 64, height: 64, class: "sn-flaeche alt", "data-rolle": "ruhelage" }));
  feder(svg, cx - 125, cy, mx - 32, my, 6, 14); feder(svg, mx + 32, my, cx + 125, cy, 6, 14); feder(svg, cx, cy - 125, mx, my - 32, 6, 14); feder(svg, mx, my + 32, cx, cy + 125, 6, 14);
  svg.appendChild(svgEl("rect", { x: F2(mx - 32), y: F2(my - 32), width: 64, height: 64, class: "sn-bauteil", "data-rolle": "masse" })); svg.appendChild(svgText(mx, my + 5, "1 mg", { class: "sn-violett-text" }));
  svg.appendChild(svgText(cx, 322, "kurze Kante →", { class: "sn-klein" })); svg.appendChild(svgText(cx, 342, "lange Kante ↓", { class: "sn-klein" }));
  zeige("ne-mount", svg);
  setzeHtml("ne-bilanz", `Gewichtskraft: F<sub>G</sub> = m · g = 0,000001 kg · 9,81 N/kg = <span class="wb">9,81 µN</span><br>${faellt ? "Die Federn halten nichts: <strong>0 µN</strong>, Verschiebung 0 µm in beiden Richtungen." : `Lange Kante: gemessen s = <span class="wr">${num(Fl, 2)} µm</span>, die Federn halten also ${num(Fl, 2)} µN<br>Kurze Kante: gemessen s = <span class="wr">${num(Fk, 2)} µm</span>, die Federn halten also ${num(Fk, 2)} µN`}<br>Anzeige: <strong>${faellt ? "keine Lage erkennbar" : quer ? "quer" : "hochkant"}</strong>`);
  setzeText("ne-text", faellt ? "Gehäuse und Masse fallen gleich schnell. Keine Feder wird gedehnt. Manche Geräte erkennen daran, dass sie fallen, und schützen sich."
    : w === 0 ? "Hochkant: Die Masse hängt ganz nach der langen Kante."
      : w === 90 ? "Quer: Die Masse hängt ganz nach der kurzen Kante. Die Anzeige hat sich gedreht."
        : w === 45 ? "Beide Kanten spüren gleich viel. Die Anzeige bleibt noch, wie sie ist; ein wenig mehr, und sie dreht sich."
          : quer ? "Die kurze Kante spürt jetzt mehr als die lange: Die Anzeige hat sich gedreht." : "Ein Teil der Gewichtskraft zieht schon zur kurzen Kante. Noch spürt die lange Kante mehr.");
}

// ================= 6. Wetterstation =================

// Erfundener, aber typischer Tag mit Kaltfront gegen 14 Uhr: Temperatursturz, Druckanstieg, kräftiger Regen.
const TEMPERATUR = [14, 13, 13, 12, 12, 12, 13, 15, 17, 19, 21, 23, 24, 25, 18, 15, 14, 14, 13, 13, 12, 11, 10, 10, 9];
const DRUCK = [1011, 1011, 1010, 1010, 1009, 1009, 1008, 1008, 1007, 1006, 1005, 1004, 1003, 1002, 1003, 1005, 1007, 1008, 1009, 1010, 1011, 1012, 1012, 1013, 1013];
const KIPPEN = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 58, 27, 8, 2, 0, 0, 5, 3, 0, 0, 0];     // in der Stunde, die zu dieser Uhrzeit endet
function renderWetter() {
  const t = reglerZahl("wt-t");
  setzeText("wt-t-anzeige", `${t} Uhr`);
  const svg = flaeche(640, 460, "Temperatur, Luftdruck und Regen im Lauf eines Tages"), o = { x0: 60, b: 560, xmin: 0, xmax: 24, xSchritt: 4 };
  const teile = [["temperatur", 34, 90, 0, 30, 10, "Temperatur ϑ in °C", TEMPERATUR, "zwei"], ["druck", 176, 90, 1000, 1015, 5, "Luftdruck p in hPa", DRUCK, "gruen"]];
  for (const [name, y0, h, ymin, ymax, ys, yName, W, art] of teile) {
    const D = diagramm(svg, { ...o, name, y0, h, ymin, ymax, ySchritt: ys, xName: "", yName });
    linienzug(D, W.map((v, i) => [i, v]), { class: "sn-kurve blass" });
    if (t > 0) linienzug(D, W.slice(0, t + 1).map((v, i) => [i, v]), { class: `sn-kurve ${art}`, "data-rolle": name });
    D.g.appendChild(svgEl("line", { x1: F2(D.X(t)), x2: F2(D.X(t)), y1: y0, y2: y0 + h, class: "sn-hilfe" }));
    punkt(D, t, W[t], `sn-punkt ${name === "druck" ? "gruen" : "orange"}`, { r: 6, "data-rolle": `${name}-jetzt` });
  }
  const D = diagramm(svg, { ...o, name: "regen", y0: 318, h: 90, ymax: 6, ySchritt: 2, xName: "Uhrzeit", yName: "Regen in der Stunde davor in mm" });
  KIPPEN.forEach((k, i) => { if (k > 0) balken(D, i, k / 10, 0.7, { class: `sn-balken blau${i <= t ? "" : " blass"}`, "data-rolle": "regen", "data-stunde": String(i), "data-wert": String(k) }); });
  D.g.appendChild(svgEl("line", { x1: F2(D.X(t)), x2: F2(D.X(t)), y1: 318, y2: 408, class: "sn-hilfe" }));
  zeige("wt-mount", svg);
  const summe = KIPPEN.slice(0, t + 1).reduce((a, b) => a + b, 0), hoehe = (DRUCK[0] - DRUCK[t]) * 8;
  setzeHtml("wt-bilanz", `${t} Uhr: <span class="wb">ϑ = ${TEMPERATUR[t]} °C</span>, <span class="wa">p = ${num(DRUCK[t])} hPa</span><br>Regen in der letzten Stunde: ${KIPPEN[t]} Kippungen · 0,1 mm = <span class="wc">${num(KIPPEN[t] / 10, 1)} mm</span>; seit Mitternacht ${num(summe / 10, 1)} mm, also ${num(summe / 10, 1)} l auf jeden Quadratmeter<br>Ein Höhenmesser, um 0 Uhr auf 0 m gestellt, zeigt jetzt (1011 − ${num(DRUCK[t])}) · 8 m = ${num(hoehe)} m, obwohl er sich nicht bewegt hat.`);
  setzeText("wt-text", t < 7 ? "Nacht: Es kühlt ab. Der Druck sinkt langsam, ein Tief nähert sich."
    : t < 13 ? "Die Sonne wärmt, und warme Luft strömt heran. Der Druck sinkt weiter."
      : t === 13 ? "Der wärmste Zeitpunkt und der tiefste Druck. Die ersten Tropfen fallen."
        : t <= 15 ? "Die Kaltfront ist da: Es wird plötzlich kühl, der Druck steigt wieder, und es regnet kräftig."
          : t <= 17 ? "Die Front ist durch. Der Regen lässt nach, der Druck steigt weiter."
            : "Hinter der Front liegt kühle Luft. Der Druck steigt, ab und zu fällt noch ein Schauer.");
}

// ================= 7. Einparkhilfe =================

function renderAbstand() {
  const s = reglerZahl("ab-s"), q = reglerZahl("ab-t"), weg = (2 * s * q) / 100, t = (weg / V_SCHALL) * 1000, ganz = ((2 * s) / V_SCHALL) * 1000;
  setzeText("ab-s-anzeige", `s = ${num(s, 1)} m`); setzeText("ab-t-anzeige", `${num(t, 2)} ms`);
  const svg = flaeche(640, 250, "Ein Auto misst mit Ultraschall den Abstand zur Wand"), px = 200, x0 = 110, y = 105, wand = x0 + s * px;
  svg.appendChild(svgEl("path", { d: "M 0 60 L 62 60 L 92 88 L 104 92 L 104 138 L 0 138 Z", class: "sn-koerper" })); svg.appendChild(svgEl("circle", { cx: 52, cy: 142, r: 20, class: "sn-koerper grau" }));
  svg.appendChild(svgEl("circle", { cx: x0 - 4, cy: y, r: 6, class: "sn-punkt blau", "data-rolle": "sensor" }));
  svg.appendChild(svgEl("line", { x1: 0, x2: 640, y1: 163, y2: 163, class: "sn-boden" }));
  svg.appendChild(svgEl("rect", { x: F2(wand), y: 40, width: 22, height: 123, class: "sn-geraet", "data-rolle": "wand" }));
  const hin = weg <= s + 1e-9, ort = hin ? weg : 2 * s - weg, xs = x0 + ort * px;
  // Der Schall: drei Bögen, hin nach rechts gewölbt, zurück nach links und blasser
  for (let i = 0; i < 3; i++) { const u = xs + (hin ? -i * 8 : i * 8); if (u >= x0 - 2 && u <= wand + 2) svg.appendChild(svgEl("path", { d: `M ${F2(u)} ${y - 26} Q ${F2(u + (hin ? 14 : -14))} ${y} ${F2(u)} ${y + 26}`, class: `sn-welle${hin ? "" : " echo"}`, ...(i === 0 ? { "data-rolle": "schall", "data-wert": String(ort) } : {}) })); }
  for (let m = 0; m <= 5; m++) { svg.appendChild(svgEl("line", { x1: x0 + m * 100, x2: x0 + m * 100, y1: 176, y2: 184, class: "sn-skala", "data-wert-x": String(m / 2) })); svg.appendChild(svgText(x0 + m * 100, 200, `${num(m / 2, 1)}${m === 0 ? " m" : ""}`, { class: "sn-achsentext" })); }
  pfeil(svg, x0, 222, wand, 222, "violett", { "data-rolle": "abstand" }); svg.appendChild(svgText((x0 + wand) / 2, 243, `s = ${num(s, 1)} m`, { class: "sn-violett-text" }));
  zeige("ab-mount", svg);
  setzeHtml("ab-bilanz", `Bis jetzt: Weg des Schalls v · t = 343 m/s · ${num(t / 1000, 5)} s ≈ ${num(weg, 2)} m, er ist ${q === 0 ? "gerade gestartet" : q < 50 ? "auf dem Hinweg" : q === 50 ? "an der Wand" : q < 100 ? "auf dem Rückweg" : "wieder am Sensor"}<br>Ganze Laufzeit: t = ${num(2 * s, 1)} m : 343 m/s ≈ <span class="wc">${num(ganz, 2)} ms</span><br>So rechnet das Auto: s = ${bruch(`343 m/s · ${num(ganz / 1000, 5)} s`, "2")} ≈ <span class="wr">${num(s, 2)} m</span>`);
  setzeText("ab-text", q < 100 ? (q <= 50 ? "Der Ruf läuft zur Wand." : "Die Wand hat den Schall zurückgeworfen. Das Echo ist unterwegs.")
    : s < 0.3 ? "Dauerton: sofort anhalten!" : s < 0.9 ? "Das Echo ist da. Die Einparkhilfe piept in schneller Folge." : "Das Echo ist da. Die Einparkhilfe piept langsam, es ist noch Platz.");
}

// ================= 8. Rauchmelder =================

// 50 harmlose Ereignisse und 20 Brände, mit festem Startwert gewürfelt: Jede Einstellung zeigt dieselben Ereignisse. Der zweite Melder
// misst dieselben Ereignisse, trennt sie aber besser.
const EREIGNISSE = (() => {
  const r = zufall(2029), glocke = () => (r() + r() + r() + r() + r() + r() - 3) / Math.sqrt(0.5);          // Mittel 0, Streuung 1
  const lage = (m, s, z) => Math.round(Math.min(97, Math.max(3, m + s * z)));
  const harmlos = Array.from({ length: 50 }, glocke), brand = Array.from({ length: 20 }, glocke);
  return { rauch: { harmlos: harmlos.map((z) => lage(30, 13, z)), brand: brand.map((z) => lage(60, 15, z)) }, beides: { harmlos: harmlos.map((z) => lage(22, 9, z)), brand: brand.map((z) => lage(70, 12, z)) } };
})();
function renderAlarm() {
  const s = reglerZahl("al-s"), E = EREIGNISSE[wahl("al-m")];
  setzeText("al-s-anzeige", `ab Signal ${s}`);
  const svg = flaeche(640, 320, "Ereignisse mit ihrem höchsten Signal und die Schwelle"), X = (v) => 90 + v * 5.3, unten = 270;
  svg.appendChild(svgEl("rect", { x: F2(X(s)), y: 30, width: F2(X(100) - X(s)), height: unten - 30, class: "sn-flaeche orange", "data-rolle": "alarmbereich" }));
  svg.appendChild(svgText(Math.min(X(s) + 6, 560), 24, "Alarm →", { class: "sn-rot-text", "text-anchor": "start" }));
  const reihe = (W, y, art) => {
    // Gleiche Signale stehen übereinander, damit jeder Punkt zählbar bleibt.
    const stapel = new Map();
    for (const v of [...W].sort((a, b) => a - b)) { const q = Math.round(v / 2), n = stapel.get(q) || 0; stapel.set(q, n + 1); const alarm = v >= s, klasse = art === "harmlos" ? (alarm ? "orange" : "grau") : alarm ? "gruen" : "rot"; svg.appendChild(svgEl("circle", { cx: F2(X(v)), cy: y - n * 11, r: 4.6, class: `sn-punkt ${klasse}`, "data-rolle": art, "data-wert": String(v) })); }
  };
  reihe(E.harmlos, 130, "harmlos"); reihe(E.brand, 250, "brand");
  svg.appendChild(svgText(80, 120, "harmlos", { class: "sn-text", "text-anchor": "end" })); svg.appendChild(svgText(80, 240, "Brand", { class: "sn-text", "text-anchor": "end" }));
  svg.appendChild(svgEl("line", { x1: 90, x2: 620, y1: 142, y2: 142, class: "sn-gitter" }));
  svg.appendChild(svgEl("line", { x1: 90, x2: 620, y1: unten, y2: unten, class: "sn-achse" }));
  for (let v = 0; v <= 100; v += 20) { svg.appendChild(svgEl("line", { x1: X(v), x2: X(v), y1: unten, y2: unten + 5, class: "sn-achse", "data-wert-x": String(v) })); svg.appendChild(svgText(X(v), unten + 18, String(v), { class: "sn-achsentext" })); }
  svg.appendChild(svgText(620, unten + 36, "höchstes Signal des Lichtsensors", { class: "sn-achsentext", "text-anchor": "end" }));
  svg.appendChild(svgEl("line", { x1: F2(X(s)), x2: F2(X(s)), y1: 30, y2: unten, class: "sn-schwelle", "data-rolle": "schwelle", "data-wert": String(s) }));
  zeige("al-mount", svg);
  const a = E.harmlos.filter((v) => v >= s).length, b = E.brand.filter((v) => v < s).length;
  setzeHtml("al-bilanz", `Fehlalarme: <span class="wb">${a}</span> von 50 harmlosen Ereignissen = ${num(a * 2)} %<br>Übersehen: <span class="wg">${b}</span> von 20 Bränden = ${num(b * 5)} %<br>Alarme insgesamt: ${a} + ${20 - b} = ${a + 20 - b}, davon ${20 - b} echt`);
  setzeText("al-text", a === 0 && b === 0 ? "Kein Fehlalarm, kein übersehener Brand: So gut trennt nur ein besserer Sensor."
    : b === 0 ? "Kein Brand wird übersehen. Bezahlt wird das mit Fehlalarmen. Wie viele hältst du aus?"
      : a === 0 ? "Nie ein Fehlalarm, aber Brände bleiben unbemerkt. Das ist lebensgefährlich."
        : "Beide Fehler kommen vor. Schiebst du die Schwelle, wird einer kleiner und der andere größer.");
}

// ================= 9. Steckbrief =================

const FRAGEN = ["Welche Größe wird gemessen?", "Welcher Sensor wandelt sie?", "Was für ein Signal entsteht?", "Was rechnet das Gerät?", "Was wird ausgegeben?"];
const STECKBRIEF = {
  airbag: { a: [["die Beschleunigung des Autos", "beim Aufprall"], ["eine winzige Masse an Federn,", "wie im Smartphone"], ["eine Spannung, tausende Male", "je Sekunde in Zahlen gewandelt"], ["Liegt der Wert über der Schwelle?", "Ist es ein Aufprall oder ein Schlagloch?"], ["Ein Zünder füllt das Luftkissen", "in etwa 30 Tausendstelsekunden."]], rechne: "Von 50 km/h ≈ 13,9 m/s in 0,05 s auf null: a = 13,9 m/s : 0,05 s = 278 m/s², fast das 30-Fache von g." },
  puls: { a: [["wie viel grünes Licht", "die Haut zurückwirft"], ["eine grüne Leuchtdiode", "und daneben ein Lichtsensor"], ["eine Spannung, die bei jedem", "Herzschlag ein wenig sinkt"], ["Wie viele Schwankungen", "gibt es in 15 Sekunden?"], ["eine Zahl: Herzschläge", "in der Minute"]], rechne: "18 Schwankungen in 15 s: In einer Minute sind es viermal so viele, 18 · 4 = 72 Herzschläge." },
  regen: { a: [["Licht, das die Scheibe", "nach innen zurückwirft"], ["eine Leuchtdiode und", "ein Lichtsensor hinter der Scheibe"], ["eine Spannung, die mit jedem", "Tropfen kleiner wird"], ["Wie weit liegt sie unter", "dem Wert der trockenen Scheibe?"], ["Der Wischermotor läuft,", "langsam oder schnell."]], rechne: "Trocken 4,5 V, mit Tropfen 3,6 V (Beispielwerte): 0,9 V : 4,5 V = 0,2, also 20 % weniger Licht." },
  tacho: { a: [["wie lange das Rad für", "eine Umdrehung braucht"], ["ein Magnet an der Speiche und", "ein Magnetschalter an der Gabel"], ["ein kurzer Stromstoß", "bei jeder Umdrehung"], ["Umfang des Rads geteilt durch", "die Zeit zwischen zwei Stößen"], ["die Geschwindigkeit in km/h", "auf der Anzeige"]], rechne: "Umfang 2,1 m, alle 0,3 s ein Stoß: v = 2,1 m : 0,3 s = 7 m/s = 25,2 km/h." },
  finger: { a: [["wie nah die Haut an vielen", "kleinen Stellen ist"], ["ein Feld winziger Metallflächen", "mit elektrischem Feld"], ["eine Spannung je Fläche: Rillen", "und Erhebungen unterscheiden sich"], ["Passt das Muster zu dem,", "das gespeichert ist?"], ["Das Smartphone geht auf,", "oder es bleibt gesperrt."]], rechne: "Flächen von 0,05 mm Breite auf 10 mm · 10 mm: 200 · 200 = 40.000 Messwerte." },
};
function renderSteckbrief() {
  const S = STECKBRIEF[wahl("vo-g")], n = reglerZahl("vo-n");
  setzeText("vo-n-anzeige", `${n} von 5`);
  const svg = flaeche(640, 340, "Steckbrief in fünf Fragen");
  FRAGEN.forEach((f, i) => {
    const y = 14 + i * 64, da = i < n;
    svg.appendChild(svgEl("rect", { x: 14, y, width: 290, height: 52, rx: 8, class: `sn-kasten ${da ? "blau" : ""}` })); svg.appendChild(svgText(28, y + 31, `${i + 1}. ${f}`, { class: "sn-text", "text-anchor": "start" }));
    svg.appendChild(svgEl("rect", { x: 322, y, width: 304, height: 52, rx: 8, class: `sn-kasten ${da ? "gruen" : ""}`, "data-rolle": "antwort", "data-da": da ? "1" : "0" }));
    if (da) S.a[i].forEach((z, k) => svg.appendChild(svgText(336, y + 23 + k * 17, z, { class: "sn-text", "text-anchor": "start" }))); else svg.appendChild(svgText(474, y + 31, "erst selbst überlegen", { class: "sn-klein" }));
  });
  zeige("vo-mount", svg);
  setzeHtml("vo-bilanz", n === 5 ? `Zum Nachrechnen: ${S.rechne}` : `${n === 0 ? "Noch keine Antwort" : n === 1 ? "Eine Antwort" : `${n} Antworten`} aufgedeckt, ${5 - n === 1 ? "eine fehlt" : `${5 - n} fehlen`} noch.`);
  setzeText("vo-text", n === 5 ? "Das ist die ganze Signalkette: Umwelt, Sensor, Signal, Verarbeitung, Ausgabe. In dieser Reihenfolge lässt sich jeder Sensor vorstellen." : `Nächste Frage: ${FRAGEN[n]} Überlege, bevor du weiterschiebst.`);
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-mikrofon": {
    q: "Ein Ton wird lauter, seine Höhe bleibt gleich. Wie ändert sich die Spannung des Mikrofons?",
    options: ["Sie schwingt schneller, bleibt aber gleich hoch.", "Sie schwingt schneller und wird höher.", "Sie schwingt gleich schnell und wird höher.", "Sie bleibt gleich, denn die Spule ist dieselbe."],
    correct: 2,
    explain: "Gleiche Tonhöhe heißt gleiche Frequenz, also gleich viele Schwingungen je Sekunde. Lauter heißt, die Membran schwingt weiter. In derselben Zeit legt sie mehr Weg zurück, ist schneller und gibt mehr Spannung.",
  },
  "quiz-telefon": {
    q: "Warum konnte man mit Reis’ Kontakt Musik erkennen, Sprache aber kaum verstehen?",
    options: ["Die Tonhöhe kam an, Lautstärke und Klang aber nicht.", "Die Leitung war zu kurz für Sprache.", "Sprache hat keine Frequenz, Musik schon.", "Der Strom war für Sprache zu schwach."],
    correct: 0,
    explain: "Der Kontakt schließt einmal je Schwingung, die Frequenz stimmt also. Das reicht für eine Melodie. Laute wie a und o unterscheiden sich aber in der Form der Kurve, und die geht bei „an“ und „aus“ verloren.",
  },
  "quiz-touch": {
    q: "Zwei Nachbarbahnen bei 10 mm und 15 mm melden gleich starke Signale, die Bahnen daneben sind auch untereinander gleich. Wo ist der Finger?",
    options: ["bei 10 mm, denn die erste Bahn zählt", "bei 25 mm, denn man addiert die Orte", "Das lässt sich nicht sagen, das Gitter ist zu grob.", "bei 12,5 mm, genau dazwischen"],
    correct: 3,
    explain: "Das gewichtete Mittel zählt beide Orte gleich stark: Die Mitte von 10 mm und 15 mm ist 12,5 mm. So findet der Touchscreen auch Orte zwischen den Bahnen.",
  },
  "quiz-kamera": {
    q: "Auf einem Foto ist der Himmel völlig weiß. Was hilft bei der nächsten Aufnahme?",
    options: ["länger belichten, damit mehr Licht kommt", "kürzer belichten, damit die Pixel nicht voll werden", "mehr Pixel verwenden", "das Foto am Computer abdunkeln"],
    correct: 1,
    explain: "Weiß heißt: Die Pixel sind voll, alle Zahlen stehen auf 255. Nur eine kürzere Belichtung lässt Unterschiede übrig. Abdunkeln macht aus dem Weiß bloß ein gleichmäßiges Grau.",
  },
  "quiz-beschleunigung": {
    q: "Ein Smartphone liegt ruhig auf dem Tisch. Was meldet sein Lagesensor?",
    options: ["Er meldet 9,81 m/s² nach unten, weil die Federn die Masse halten müssen.", "Er meldet null, weil sich das Gerät nicht bewegt.", "Er meldet null, weil der Tisch die Gewichtskraft aufhebt.", "Er meldet die Masse des Smartphones."],
    correct: 0,
    explain: "Auch in Ruhe zieht die Gewichtskraft an der kleinen Masse, und die Federn sind gedehnt. Genau daran erkennt das Gerät, wo unten ist. Null meldet er nur, wenn es frei fällt.",
  },
  "quiz-wetter": {
    q: "Am Abend fällt die Temperatur von 20 °C auf 14 °C, der Druck bleibt gleich, es ist trocken. Was ist passiert?",
    options: ["Eine Kaltfront ist durchgezogen.", "Ein Tief nähert sich, es wird bald regnen.", "Die Sonne ist untergegangen, und die Luft kühlt ab.", "Der Drucksensor ist kaputt."],
    correct: 2,
    explain: "Zu einer Kaltfront gehören mehrere Zeichen zugleich: ein Temperatursturz, Regen und ein Druck, der danach wieder steigt. Ein Signal allein hat oft eine einfachere Erklärung.",
  },
  "quiz-abstand": {
    q: "Ein Echo kommt nach doppelt so langer Zeit zurück wie vorher. Was ist mit dem Abstand?",
    options: ["Er ist gleich geblieben, der Schall war nur langsamer.", "Er ist viermal so groß, wegen Hin- und Rückweg.", "Er ist halb so groß.", "Er ist doppelt so groß."],
    correct: 3,
    explain: "s = v · t : 2, und v bleibt 343 m/s. Doppelte Laufzeit heißt doppelter Weg, also auch doppelter Abstand. Das Halbieren wegen Hin- und Rückweg gilt beide Male.",
  },
  "quiz-alarm": {
    q: "Ein Hersteller senkt die Schwelle seines Rauchmelders. Was ändert sich?",
    options: ["Er übersieht weniger Brände und gibt mehr Fehlalarme.", "Er wird in beidem besser.", "Er gibt weniger Fehlalarme und übersieht mehr Brände.", "Nur die Batterie hält kürzer."],
    correct: 0,
    explain: "Eine tiefere Schwelle wird leichter erreicht, von Rauch und von Wasserdampf. Besser in beidem wird nur ein Melder, dessen Sensor die beiden Fälle deutlicher unterscheidet.",
  },
  "quiz-vorstellen": {
    q: "Simone recherchiert, wie genau Pulsuhren messen. Welche Quelle hilft ihr am meisten?",
    options: ["die Werbeseite des Herstellers", "ein Video mit vielen Aufrufen, ohne Quellenangabe", "ein Test eines unabhängigen Labors, der seine Messungen beschreibt", "die Bewertung eines Käufers mit fünf Sternen"],
    correct: 2,
    explain: "Entscheidend ist, wer misst, wie gemessen wurde und was die Person erreichen will. Ein Labor, das seine Messung beschreibt, lässt sich überprüfen. Aufrufe und Sterne sagen nichts über die Genauigkeit.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["mi-t", "mi-f", "mi-a"], renderMikrofon);
an(["tl-j", "tl-l"], renderTelefon);
an(["to-x", "to-y", "to-o"], renderTouch);
an(["ka-p", "ka-t", "ka-o"], renderKamera);
an(["ne-w", "ne-o"], renderLage);
an(["wt-t"], renderWetter);
an(["ab-s", "ab-t"], renderAbstand);
an(["al-s", "al-m"], renderAlarm);
an(["vo-g", "vo-n"], renderSteckbrief);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
