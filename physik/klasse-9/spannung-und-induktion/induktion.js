// Seite 2 „Induktion und Elektromagnetismus“ der Einheit „Spannung und Induktion“ (Physik, Klasse 9; TF 6, Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (dazu Spannung, Stromstärke und W = U · I · t aus
// Thema 1):
//   1. Magnetfeld: Strom → Feld, Spule als Stabmagnet, Stärke ~ N · I, Umpolen tauscht die Pole
//   2. Induktion: Änderung des Feldes → Spannung; Höchstwert ~ N · v, bei doppeltem v halb so lange
//   3. Transformator: braucht ein Feld, das sich ändert (Wechselspannung, hier zuerst als „wechselt ständig die Richtung“),
//      U₂ : U₁ = N₂ : N₁, I₂ : I₁ = N₁ : N₂, Energie bleibt (U₁ · I₁ = U₂ · I₂)
//   4. Generator und Motor: drehende Spule → Wechselspannung, f, T = 1 : f, U_max ~ N · f
// Kein Vorgriff auf die Mathematik: Die Kurven der Induktionsspannung und der Wechselspannung heißen nirgends Sinus; ihr
// Verlauf wird gezeichnet und abgelesen. Kein Ohmsches Gesetz (TF 9).
// Die Übungsaufgaben stehen in induktion-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./induktion-aufgaben.js?v=1";

// Anzeige mit drei geltenden Ziffern (230 · 50 : 700 = 16,4; 0,1 · 50 : 700 = 0,00714) — die Stellenzahl, mit der die
// Bilanz das Ergebnis zeigt.
export function stellen3(x) {
  if (x === 0) return 0;
  return Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12));
}
const g3 = (x) => num(x, stellen3(x));
const gl3 = (x) => zeichen(x, stellen3(x));

// Ein Pfeil als kleines Dreieck mit Spitze in Richtung (dx | dy) — für Feldlinien und Stromrichtungen auf den Windungen.
function spitze(svg, x, y, dx, dy, klasse, attrs = {}) {
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, s = 6;
  const d = `M ${(x + ux * s).toFixed(2)} ${(y + uy * s).toFixed(2)} L ${(x - ux * s - uy * s * 0.7).toFixed(2)} ${(y - uy * s + ux * s * 0.7).toFixed(2)} L ${(x - ux * s + uy * s * 0.7).toFixed(2)} ${(y - uy * s - ux * s * 0.7).toFixed(2)} Z`;
  svg.appendChild(svgEl("path", Object.assign({ d, class: klasse, "data-dx": String(Math.sign(dx)), "data-dy": String(Math.sign(dy)) }, attrs)));
}

// Eine Spule von der Seite: jede Windung ein vorderer Bogen (durchgezogen, schräg nach rechts unten) und ein hinterer
// (gestrichelt, schräg nach rechts oben) — so sieht eine Schraubenlinie von vorn aus. Gibt die x-Werte der Windungen zurück.
function spule(svg, x1, x2, yo, yu, anzahl, rolle) {
  const schritt = (x2 - x1) / anzahl, xs = [];
  for (let i = 0; i < anzahl; i++) {
    const x = x1 + (i + 0.5) * schritt;
    xs.push(x);
    svg.appendChild(svgEl("line", { x1: (x + schritt * 0.25).toFixed(2), y1: yu, x2: (x + schritt * 0.75).toFixed(2), y2: yo, class: "si-windung hinten", "stroke-dasharray": "3 3" }));
    svg.appendChild(svgEl("line", { x1: (x - schritt * 0.25).toFixed(2), y1: yo, x2: (x + schritt * 0.25).toFixed(2), y2: yu, class: "si-windung", "data-rolle": rolle }));
  }
  return { xs, schritt };
}

// ================= 1. Magnetfeld einer Spule =================

const MF = { links: 220, rechts: 380, achse: 150, halb: 40 };

function renderMagnetfeld() {
  const N = reglerZahl("mf-n"), I = reglerZahl("mf-i"), r = Number(wahl("mf-richtung"));
  setzeText("mf-n-anzeige", String(N));
  setzeText("mf-i-anzeige", `${num(I, 1)} A`);
  const NI = N * I, k = Math.round(NI / 50);
  const svg = flaeche(600, 310, "Magnetfeld einer Spule");
  const { links: L, rechts: R, achse: a, halb } = MF;
  // Feldlinien zuerst, damit die Windungen darüber liegen. Innen gleichmäßig verteilt; die Linie auf der Achse (bei
  // ungerader Zahl) läuft geradeaus durch, jede andere schließt sich außen. Je näher eine Linie innen an der Achse liegt,
  // desto weiter außen läuft sie zurück — so schneiden sich keine zwei.
  const nordRechts = r > 0;
  for (let j = 0; j < k; j++) {
    const d = (j - (k - 1) / 2) * (70 / Math.max(k, 1)), y = a + d;
    if (Math.abs(d) < 1e-9) {
      svg.appendChild(svgEl("line", { x1: 20, x2: 500, y1: a, y2: a, class: "si-feld", "data-rolle": "feldlinie" }));
    } else {
      const aussen = 52 + (halb - Math.abs(d)) * 2.2, weit = 22 + (halb - Math.abs(d)) * 2.4;
      const yA = d < 0 ? a - aussen : a + aussen;
      const p = `M ${L} ${y.toFixed(2)} L ${R} ${y.toFixed(2)} C ${R + weit} ${y.toFixed(2)}, ${R + weit} ${yA.toFixed(2)}, ${(L + R) / 2} ${yA.toFixed(2)} C ${L - weit} ${yA.toFixed(2)}, ${L - weit} ${y.toFixed(2)}, ${L} ${y.toFixed(2)} Z`;
      svg.appendChild(svgEl("path", { d: p, class: "si-feld", "data-rolle": "feldlinie" }));
      // Außen läuft das Feld vom Nordpol zum Südpol, also entgegen der Richtung innen.
      spitze(svg, (L + R) / 2, yA, nordRechts ? -1 : 1, 0, "si-spitze violett", { "data-rolle": "feld-aussen" });
    }
    // Innen zeigt das Feld vom Südpol zum Nordpol.
    spitze(svg, (L + R) / 2 + (j % 2 ? 22 : -22), y, nordRechts ? 1 : -1, 0, "si-spitze violett", { "data-rolle": "feld-innen" });
  }
  // Die Spule: jede gezeichnete Windung steht für 25 Windungen.
  const { xs, schritt } = spule(svg, L, R, a - halb, a + halb, N / 25, "windung");
  // Auf drei vorderen Bögen die technische Stromrichtung: vorwärts nach unten, umgekehrt nach oben. Nach unten auf der
  // Vorderseite heißt (rechte Hand: Finger in Stromrichtung, Daumen zum Nordpol) Nordpol rechts.
  if (I > 0) [0, Math.floor(xs.length / 2), xs.length - 1].forEach((i) => {
    spitze(svg, xs[i], a, schritt * 0.5 * r, 80 * r, "si-spitze rot", { "data-rolle": "strom-vorn" });
  });
  if (I > 0) {
    svg.appendChild(svgText(nordRechts ? R + 14 : L - 14, a - halb - 8, "N", { class: "si-rot-text si-frei", style: "font-size:16px;font-weight:800", "data-rolle": "pol-n" }));
    svg.appendChild(svgText(nordRechts ? L - 14 : R + 14, a - halb - 8, "S", { class: "si-blau-text si-frei", style: "font-size:16px;font-weight:800", "data-rolle": "pol-s" }));
  }
  // Kompass rechts auf der Achse: Die rote Spitze zeigt in Feldrichtung. Rechts vom Nordpol zeigt das Feld weg von der
  // Spule, rechts vom Südpol zu ihr hin. Ohne Strom zeigt die Nadel nach Norden (nach oben im Bild).
  const kx = 540, ky = a;
  svg.appendChild(svgEl("circle", { cx: kx, cy: ky, r: 24, class: "si-koerper grau", "data-rolle": "kompass" }));
  const [ux, uy] = I === 0 ? [0, -1] : nordRechts ? [1, 0] : [-1, 0];
  const nx = -uy, ny = ux;
  svg.appendChild(svgEl("path", { d: `M ${kx + ux * 19} ${ky + uy * 19} L ${kx + nx * 5} ${ky + ny * 5} L ${kx - nx * 5} ${ky - ny * 5} Z`, class: "si-magnet-n", "data-rolle": "nadel-n", "data-dx": String(ux), "data-dy": String(uy) }));
  svg.appendChild(svgEl("path", { d: `M ${kx - ux * 19} ${ky - uy * 19} L ${kx + nx * 5} ${ky + ny * 5} L ${kx - nx * 5} ${ky - ny * 5} Z`, class: "si-magnet-s", "data-rolle": "nadel-s" }));
  svg.appendChild(svgText(kx, ky + 42, "Kompass", { class: "si-klein" }));
  svg.appendChild(svgText(300, 300, "jede gezeichnete Windung: 25 Windungen · jede Feldlinie: N · I = 50 A", { class: "si-klein" }));
  zeige("mf-mount", svg);
  const pol = I === 0 ? "keiner — ohne Strom kein Feld" : nordRechts ? "rechts" : "links";
  setzeHtml("mf-bilanz",
    `N · I = ${N} · ${num(I, 1)} A = <strong data-rolle="ni">${num(NI, 0)}</strong> A &nbsp; Feldlinien im Bild: ${bruch("N · I", "50 A")} = <strong data-rolle="linien">${k}</strong><br>` +
    `Nordpol: <strong data-rolle="nordpol">${pol}</strong>`);
  setzeText("mf-text", I === 0
    ? "Ohne Strom ist die Spule kein Magnet: keine Feldlinien, und die Kompassnadel zeigt nach Norden."
    : `Die Spule wirkt wie ein Stabmagnet mit dem Nordpol ${nordRechts ? "rechts" : "links"}. Innen laufen die Feldlinien dicht und parallel vom Süd- zum Nordpol, außen vom Nord- zum Südpol zurück. Doppelte Windungszahl oder doppelte Stromstärke: doppelt so viele Feldlinien.`);
}

// ================= 2. Induktion =================

// Modell: Der Magnet läuft mit v längs der Achse, sein Ort (Spulenmitte = 0) ist x = v · t − 0,3 m. Die Spannung ist
// U = U_max · s(x : a) mit a = 0,05 m und U_max = 0,002 V · N · v : (1 m/s); s hat bei x = −a den Höchstwert 1, bei x = +a
// den Tiefstwert −1 und ist weit weg null. Höchst- und Tiefstwert liegen also 2a = 0,1 m Weg auseinander.
export const IND = { start: 0.3, a: 0.05, k: 0.002 };
export const indSpannung = (N, v, t) => {
  const u = (v * t - IND.start) / IND.a;
  return IND.k * N * v * -u * Math.exp((1 - u * u) / 2);
};

function renderInduktion() {
  const N = reglerZahl("in-n"), v = Number(wahl("in-v")), t = reglerZahl("in-t");
  setzeText("in-n-anzeige", String(N));
  setzeText("in-t-anzeige", `${num(t, 2)} s`);
  const x = v * t - IND.start, U = indSpannung(N, v, t), Umax = IND.k * N * v, dt = (2 * IND.a) / v;
  const svg = flaeche(600, 400, "Magnet durch eine Spule und die Induktionsspannung");
  // Oben die Bahn: 800 Bildpunkte je Meter, Spulenmitte bei 300. Die Spule ist 8 cm lang, der Magnet 10 cm.
  const X = (m) => 300 + 800 * m, ay = 84;
  const sp = spule(svg, X(-0.04), X(0.04), ay - 30, ay + 30, N / 50, "windung");
  // Der Magnet läuft zwischen hinteren und vorderen Bögen hindurch: erst die hinteren Bögen (schon gezeichnet), dann der
  // Magnet, dann die vorderen Bögen noch einmal darüber.
  const g = svgEl("g", { "data-rolle": "magnet", "data-x": String(x) });
  g.appendChild(svgEl("rect", { x: (X(x) - 40).toFixed(2), y: ay - 11, width: 40, height: 22, class: "si-magnet-s" }));
  g.appendChild(svgEl("rect", { x: X(x).toFixed(2), y: ay - 11, width: 40, height: 22, class: "si-magnet-n" }));
  g.appendChild(svgText(X(x) - 20, ay + 4, "S", { class: "si-magnet-text" }));
  g.appendChild(svgText(X(x) + 20, ay + 4, "N", { class: "si-magnet-text" }));
  svg.appendChild(g);
  sp.xs.forEach((xx) => svg.appendChild(svgEl("line", { x1: (xx - sp.schritt * 0.25).toFixed(2), y1: ay - 30, x2: (xx + sp.schritt * 0.25).toFixed(2), y2: ay + 30, class: "si-windung" })));
  pfeil(svg, X(x) - 20, ay - 22, X(x) + 20, ay - 22, "blau", { "data-rolle": "v" });
  svg.appendChild(svgText(X(x) - 26, ay - 18, "v", { class: "si-blau-text", "text-anchor": "end" }));
  // Die Enden der Spule führen zum Spannungsmessgerät.
  svg.appendChild(svgEl("path", { d: `M ${X(-0.04)} ${ay + 30} L ${X(-0.04)} 142 L 262 142`, class: "si-seil" }));
  svg.appendChild(svgEl("path", { d: `M ${X(0.04)} ${ay + 30} L ${X(0.04)} 142 L 338 142`, class: "si-seil" }));
  svg.appendChild(svgEl("rect", { x: 262, y: 128, width: 76, height: 28, rx: 4, class: "si-koerper grau", "data-rolle": "messgeraet" }));
  svg.appendChild(svgText(300, 147, `${num(U, 2)} V`, { class: "si-text", "data-rolle": "anzeige" }));
  // Eine Skala für den Ort x (Spulenmitte = 0), mit data-wert-x wie an den Diagrammachsen — daraus liest die Prüfung den
  // Maßstab der Bahn zurück.
  svg.appendChild(svgEl("line", { x1: X(-0.3), x2: X(0.3), y1: 30, y2: 30, class: "si-achse" }));
  for (let i = -3; i <= 3; i++) {
    svg.appendChild(svgEl("line", { x1: X(i / 10), x2: X(i / 10), y1: 26, y2: 34, class: "si-achse si-marke", "data-wert-x": String(i / 10), "data-rolle": "ort-skala" }));
    svg.appendChild(svgText(X(i / 10), 20, num(i / 10, 1), { class: "si-achsentext" }));
  }
  svg.appendChild(svgText(X(0.3) + 6, 34, "x in m", { class: "si-achsentext", "text-anchor": "start" }));
  // Unten U über t mit festem Maßstab (±1,6 V), damit man die Höhen vergleichen kann.
  const d = diagramm(svg, { name: "spannung", x0: 70, y0: 190, b: 480, h: 160, xmin: 0, xmax: 1.2, ymin: -1.6, ymax: 1.6, xSchritt: 0.1, ySchritt: 0.4, xStellen: 1, yStellen: 1, xName: "Zeit t in s", yName: "Spannung U in V" });
  linienzug(d, kurvePunkte((s) => indSpannung(N, v, s), 0, 1.2, 240), { class: "si-kurve", "data-rolle": "kurve" });
  punkt(d, t, U, "si-punkt", { "data-rolle": "jetzt" });
  zeige("in-mount", svg);
  setzeHtml("in-bilanz",
    `Ort des Magneten: x = v · t − 0,3 m = ${num(v, 1)} m/s · ${num(t, 2)} s − 0,3 m = <strong data-rolle="x">${num(x, 3)}</strong> m &nbsp; jetzt: U ${zeichen(U, 2)} <strong data-rolle="u">${num(U, 2)}</strong> V<br>` +
    `Höchstwert: U<sub>max</sub> = 0,002 V · N · ${bruch("v", "1 m/s")} = 0,002 V · ${N} · ${num(v, 1)} = <strong data-rolle="umax">${num(Umax, 2)}</strong> V<br>` +
    `Höchst- bis Tiefstwert: Δt = ${bruch("0,1 m", "v")} = <strong data-rolle="dt">${num(dt, 2)}</strong> s`);
  const u = x / IND.a;
  setzeText("in-text", u < -3
    ? "Der Magnet ist noch weit vor der Spule: Das Feld in der Spule ändert sich kaum — keine Spannung."
    : u < -0.4
      ? "Der Magnet taucht in die Spule ein: Das Feld in der Spule wird stärker, und die Spannung ist positiv."
      : u <= 0.4
        ? "Der Magnet steckt mitten in der Spule. Für einen Augenblick ändert sich das Feld kaum — die Spannung geht durch null und wechselt das Vorzeichen."
        : u <= 3
          ? "Der Magnet verlässt die Spule: Das Feld wird schwächer, und die Spannung ist negativ."
          : "Der Magnet ist weit hinter der Spule: keine Änderung mehr, keine Spannung. Probier die andere Geschwindigkeit — die Spitzen werden doppelt so hoch und halb so breit.");
}

// ================= 3. Transformator =================

function renderTransformator() {
  const N1 = reglerZahl("tr-n1"), N2 = reglerZahl("tr-n2"), U1 = Number(wahl("tr-u1")), I2 = Math.round(reglerZahl("tr-i2") * 10) / 10;
  setzeText("tr-n1-anzeige", String(N1));
  setzeText("tr-n2-anzeige", String(N2));
  setzeText("tr-i2-anzeige", `${num(I2, 1)} A`);
  const U2 = (U1 * N2) / N1, I1 = (I2 * N2) / N1;
  const svg = flaeche(600, 300, "Transformator");
  // Der Eisenkern als Rahmen; links die Primär-, rechts die Sekundärspule. Jede gezeichnete Windung: 50 Windungen.
  svg.appendChild(svgEl("path", { d: "M 170 40 L 430 40 L 430 250 L 170 250 Z M 220 90 L 220 200 L 380 200 L 380 90 Z", class: "si-kern", "fill-rule": "evenodd", "data-rolle": "kern" }));
  const wickeln = (x1, x2, anzahl, rolle) => {
    const schritt = 150 / anzahl;
    for (let i = 0; i < anzahl; i++) {
      const y = 70 + (i + 0.5) * schritt;
      svg.appendChild(svgEl("line", { x1: x1 - 4, y1: (y - 2).toFixed(2), x2: x2 + 4, y2: (y + 2).toFixed(2), class: "si-windung", "data-rolle": rolle }));
    }
  };
  wickeln(170, 220, N1 / 50, "windung-1");
  wickeln(380, 430, N2 / 50, "windung-2");
  // Zuleitungen: links zur Wechselspannungsquelle, rechts zum Gerät.
  svg.appendChild(svgEl("path", { d: "M 166 72 L 80 72 L 80 128 M 80 172 L 80 218 L 166 218", class: "si-seil" }));
  svg.appendChild(svgEl("circle", { cx: 80, cy: 150, r: 22, class: "si-koerper grau", "data-rolle": "quelle" }));
  svg.appendChild(svgText(80, 156, "~", { class: "si-text", style: "font-size:20px" }));
  svg.appendChild(svgEl("path", { d: "M 434 72 L 520 72 L 520 132 M 520 168 L 520 218 L 434 218", class: "si-seil" }));
  svg.appendChild(svgEl("circle", { cx: 520, cy: 150, r: 18, class: "si-koerper orange", "data-rolle": "geraet" }));
  svg.appendChild(svgText(520, 155, "Gerät", { class: "si-klein" }));
  svg.appendChild(svgText(195, 270, `N₁ = ${N1}`, { class: "si-orange-text" }));
  svg.appendChild(svgText(405, 270, `N₂ = ${N2}`, { class: "si-violett-text" }));
  svg.appendChild(svgText(300, 150, "Eisenkern", { class: "si-klein" }));
  svg.appendChild(svgText(120, 60, `I₁ ${gl3(I1)} ${g3(I1)} A`, { class: "si-blau-text", "data-rolle": "i1-text" }));
  svg.appendChild(svgText(480, 60, `U₂ ${gl3(U2)} ${g3(U2)} V`, { class: "si-text", "data-rolle": "u2-text" }));
  svg.appendChild(svgText(480, 238, `I₂ = ${num(I2, 1)} A`, { class: "si-blau-text", "data-rolle": "i2-text" }));
  svg.appendChild(svgText(120, 238, `U₁ = ${num(U1, 0)} V`, { class: "si-text" }));
  svg.appendChild(svgText(300, 292, "jede gezeichnete Windung: 50 Windungen", { class: "si-klein" }));
  zeige("tr-mount", svg);
  const W1 = U1 * I1, W2 = U2 * I2;
  setzeHtml("tr-bilanz",
    `U<sub>2</sub> = U<sub>1</sub> · ${bruch("N<sub>2</sub>", "N<sub>1</sub>")} = ${num(U1, 0)} V · ${bruch(N2, N1)} ${gl3(U2)} <strong data-rolle="u2">${g3(U2)}</strong> V &nbsp; ` +
    `I<sub>1</sub> = I<sub>2</sub> · ${bruch("N<sub>2</sub>", "N<sub>1</sub>")} = ${num(I2, 1)} A · ${bruch(N2, N1)} ${gl3(I1)} <strong data-rolle="i1">${g3(I1)}</strong> A<br>` +
    `Energie in 1 s: U<sub>1</sub> · I<sub>1</sub> · 1 s ${gl3(W1)} <strong data-rolle="w1">${g3(W1)}</strong> J &nbsp; U<sub>2</sub> · I<sub>2</sub> · 1 s ${gl3(W2)} <strong data-rolle="w2">${g3(W2)}</strong> J — gleich viel`);
  const art = N2 < N1 ? `setzt die Spannung herab: ${N2} Windungen sind ${bruch(N2, N1)} von ${N1}, also bekommt das Gerät ${g3(U2)} V` : N2 > N1 ? `setzt die Spannung herauf, auf ${g3(U2)} V` : "lässt die Spannung gleich";
  setzeHtml("tr-text", `Der Transformator ${art}. Die Stromstärke ändert sich umgekehrt: Primär fließen ${g3(I1)} A, sekundär ${num(I2, 1)} A — die Energie, die hineingeht, kommt auch heraus.`);
}

// ================= 4. Generator =================

// Modell: U = U_max · w mit U_max = 0,04 V · N · f : (1 Hz). w ist eine Kurve, die bei 0° null ist, bei 90° den Wert 1, bei
// 180° wieder null und bei 270° den Wert −1 hat — die Seite zeichnet sie und nennt sie nicht (der Sinus kommt erst in der
// Mathematik der Klasse 10). Von vorn gesehen ist die Spule dann 160 · |w| Bildpunkte breit.
export const GEN = { k: 0.04, breite: 160 };
export const genSpannung = (N, f, tSek) => GEN.k * N * f * Math.sin(2 * Math.PI * f * tSek);

function renderGenerator() {
  const f = Number(wahl("ge-f")), N = reglerZahl("ge-n"), tms = reglerZahl("ge-t"), t = tms / 1000;
  setzeText("ge-n-anzeige", String(N));
  setzeText("ge-t-anzeige", `${num(tms, 1)} ms`);
  const T = 1 / f, umdr = f * t, rest = umdr - Math.floor(umdr + 1e-9), winkel = rest * 360;
  const phi = 2 * Math.PI * f * t, Umax = GEN.k * N * f, U = genSpannung(N, f, t);
  const svg = flaeche(600, 390, "Generator und Wechselspannung");
  // Oben: Nord- und Südpol, dazwischen waagerechte Feldlinien und die drehbare Spule (Drehachse senkrecht).
  svg.appendChild(svgEl("rect", { x: 110, y: 28, width: 54, height: 104, rx: 4, class: "si-magnet-n", "data-rolle": "pol-n" }));
  svg.appendChild(svgText(137, 85, "N", { class: "si-magnet-text", style: "font-size:16px" }));
  svg.appendChild(svgEl("rect", { x: 436, y: 28, width: 54, height: 104, rx: 4, class: "si-magnet-s", "data-rolle": "pol-s" }));
  svg.appendChild(svgText(463, 85, "S", { class: "si-magnet-text", style: "font-size:16px" }));
  for (let y = 42; y <= 118; y += 19) svg.appendChild(svgEl("line", { x1: 168, x2: 432, y1: y, y2: y, class: "si-feld", "stroke-dasharray": "5 4" }));
  svg.appendChild(svgEl("line", { x1: 300, x2: 300, y1: 18, y2: 150, class: "si-hilfe" }));
  const xa = 300 - (GEN.breite / 2) * Math.sin(phi), xb = 300 + (GEN.breite / 2) * Math.sin(phi);
  svg.appendChild(svgEl("path", { d: `M ${xa.toFixed(2)} 36 L ${xb.toFixed(2)} 36 L ${xb.toFixed(2)} 124 L ${xa.toFixed(2)} 124 Z`, class: "si-windung", style: "stroke-width:3", "data-rolle": "schleife" }));
  // Eine Seite der Spule ist markiert, damit man die Drehung verfolgen kann.
  svg.appendChild(svgEl("circle", { cx: xa.toFixed(2), cy: 80, r: 6, class: "si-punkt orange", "data-rolle": "seite-a" }));
  svg.appendChild(svgText(300, 166, `Drehachse · ${num(f, 0)} Umdrehungen je Sekunde`, { class: "si-klein" }));
  // Unten U über t mit festem Maßstab (±400 V).
  const d = diagramm(svg, { name: "wechsel", x0: 70, y0: 190, b: 480, h: 150, xmin: 0, xmax: 100, ymin: -400, ymax: 400, xSchritt: 10, ySchritt: 100, xStellen: 0, yStellen: 0, xName: "Zeit t in ms", yName: "Spannung U in V" });
  linienzug(d, kurvePunkte((s) => genSpannung(N, f, s / 1000), 0, 100, 400), { class: "si-kurve", "data-rolle": "kurve" });
  punkt(d, tms, U, "si-punkt", { "data-rolle": "jetzt" });
  zeige("ge-mount", svg);
  setzeHtml("ge-bilanz",
    `T = ${bruch("1", "f")} = ${bruch("1", num(f, 0) + " Hz")} = ${num(T, 2)} s = <strong data-rolle="T">${num(T * 1000, 0)}</strong> ms &nbsp; ` +
    `${bruch("t", "T")} = ${bruch(num(tms, 1) + " ms", num(T * 1000, 0) + " ms")} = <strong data-rolle="umdr">${num(umdr, 4)}</strong> Umdrehungen — in der laufenden bei <strong data-rolle="winkel">${num(winkel, 1)}</strong>°<br>` +
    `U<sub>max</sub> = 0,04 V · N · ${bruch("f", "1 Hz")} = 0,04 V · ${N} · ${num(f, 0)} = <strong data-rolle="umax">${num(Umax, 0)}</strong> V &nbsp; jetzt: U ${zeichen(U, 1)} <strong data-rolle="u">${num(U, 1)}</strong> V`);
  const quer = Math.abs(Math.sin(phi)) < 0.05, laengs = Math.abs(Math.sin(phi)) > 0.995;
  setzeText("ge-text", quer
    ? "Du siehst die Spule von der Kante: Ihre Fläche steht quer zu den Feldlinien, das meiste Feld geht hindurch — und es ändert sich in diesem Augenblick nicht. Die Spannung ist null und wechselt gleich die Richtung."
    : laengs
      ? "Du siehst die Spule ganz: Ihre Fläche liegt längs der Feldlinien, kein Feld geht hindurch — aber es ändert sich gerade am schnellsten. Die Spannung hat ihren Scheitelwert."
      : `Die Spule hat seit dem Start ${num(umdr, 4)} Umdrehungen gemacht. Je schneller sie sich dreht, desto schneller ändert sich das Feld in ihr: Bei doppelter Frequenz ist der Scheitelwert doppelt so groß und eine Periode halb so lang.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-magnetfeld": {
    q: "Eine Spule mit 300 Windungen führt 2 A. Eine gleich lange Spule mit 600 Windungen soll ein gleich starkes Feld machen. Welche Stromstärke braucht sie?",
    options: ["4 A", "2 A", "1 A", "0,5 A"],
    correct: 2,
    explain: "Es kommt auf N · I an: 300 · 2 A = 600 A. Mit 600 Windungen reicht also 1 A. Doppelte Windungszahl, halbe Stromstärke — N und I sind bei gleichem Feld antiproportional.",
  },
  "quiz-induktion": {
    q: "Ein starker Magnet liegt ruhig in einer Spule mit 1000 Windungen. Was zeigt das Spannungsmessgerät an der Spule?",
    options: ["Keine Spannung — das Feld in der Spule ändert sich nicht", "Eine große Spannung, weil der Magnet stark ist", "Eine kleine Spannung, die langsam abnimmt", "Eine Spannung, die ständig die Richtung wechselt"],
    correct: 0,
    explain: "Induziert wird nur, solange sich das Feld in der Spule ändert. Ein ruhender Magnet ändert nichts — auch der stärkste nicht. Zieht man ihn heraus, zeigt das Gerät kurz eine Spannung.",
  },
  "quiz-transformator": {
    q: "Ein Transformator hat 1200 Windungen primär und 60 sekundär und hängt an 230 V. Welche Spannung liefert er?",
    options: ["4600 V", "230 V", "20 V", "11,5 V"],
    correct: 3,
    explain: "U₂ = U₁ · N₂ : N₁ = 230 V · 60 : 1200 = 11,5 V. 4600 V kommt heraus, wenn man das Verhältnis umdreht; 20 V ist nur das Verhältnis 1200 : 60 selbst.",
  },
  "quiz-generator": {
    q: "Die Netzspannung hat die Frequenz 50 Hz. Wie lange dauert eine Periode?",
    options: ["50 s", "20 ms", "0,2 s", "2 ms"],
    correct: 1,
    explain: "T = 1 : f = 1 : 50 Hz = 0,02 s = 20 ms. In jeder Sekunde laufen 50 Perioden ab, und die Spannung wechselt 100-mal die Richtung.",
  },
};

// ================= Start =================

const REGLER = [
  [["mf-n", "mf-i", "mf-richtung"], renderMagnetfeld],
  [["in-n", "in-v", "in-t"], renderInduktion],
  [["tr-n1", "tr-n2", "tr-u1", "tr-i2"], renderTransformator],
  [["ge-f", "ge-n", "ge-t"], renderGenerator],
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
