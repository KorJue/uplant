// Seite 3 „Aggregatzustände“ der Einheit „Thermische Ausdehnung“ (Physik, Klasse 8).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Teilchenmodell: fest, flüssig, gasförmig, je zwei Temperaturen  (Temperatur in °C)
//   2. Absoluter Nullpunkt im Teilchenmodell                            (aus 1: kälter heißt langsamer)
//   3. Übergänge und Erwärmungskurve von Wasser                         (Energie in kJ, abgelesen)
//   4. Bindungsenergie: Energiemulde, Umkehrpunkte, Mitte wandert       (erklärt 3 und die Ausdehnung)
// Thema 1 nimmt Kelvin für Temperaturunterschiede, Thema 2 findet den absoluten Nullpunkt mit der Geraden von
// Gay-Lussac und baut darauf die Kelvin-Skala. Hier erklärt das Teilchenmodell denselben Nullpunkt ein zweites Mal:
// Kälter heißt langsamer, und bei −273,15 °C stehen die Teilchen still.
// Die Übungsaufgaben stehen in aggregatzustaende-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=2";
import { T0, vMittel, kelvin, runde, bruch, diagramm, linienzug, kurvePunkte, punkt, zylinder } from "./gemeinsam.js?v=2";
import { AUFGABEN } from "./aggregatzustaende-aufgaben.js?v=4";

// ================= 1. Teilchenmodell =================

const ZUSTAENDE = [
  { key: "fest", name: "fest", stoff: "Eis", temps: [-150, -5] },
  { key: "fluessig", name: "flüssig", stoff: "Wasser", temps: [5, 95] },
  { key: "gas", name: "gasförmig", stoff: "Wasserdampf", temps: [110, 400] },
];
const V_BEZUG = vMittel(20);     // Bezug für die Geschwindigkeit in der Darstellung
const PB = 210, PH = 140;          // Größe eines Feldes
const RADIUS = 8;
// Feste Zufallszahlen: Jede Seite zeigt dieselben Teilchen, die Prüfung kann sie wiederfinden.
function zufall(saat) {
  let s = saat >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const TEILCHEN = (() => {
  const z = zufall(20250804);
  const fest = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) fest.push({ gx: 30 + 30 * c, gy: 25 + 30 * r, w: 0.22 + 0.08 * z(), ph: 6.283 * z(), dir: 3.1416 * z() });
  const fluessig = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
    if ((r * 6 + c) % 7 === 3) continue;   // Lücken: Eine Flüssigkeit ist nicht dicht gepackt wie ein Gitter
    fluessig.push({ x: 22 + 30 * c + (r % 2) * 12 + 6 * (z() - 0.5), y: 22 + 31 * r + 6 * (z() - 0.5), w1: 0.05 + 0.03 * z(), w2: 0.05 + 0.03 * z(), p1: 6.283 * z(), p2: 6.283 * z() });
  }
  const gas = [];
  for (let i = 0; i < 7; i++) {
    const winkel = 6.283 * z(), v = 1.6 + 0.8 * z();
    gas.push({ x: RADIUS + (PB - 2 * RADIUS) * z(), y: RADIUS + (PH - 2 * RADIUS) * z(), vx: v * Math.cos(winkel), vy: v * Math.sin(winkel) });
  }
  return { fest, fluessig, gas };
})();
const A_FEST = 7, R_FLUESSIG = 9;
// Spiegelt eine gerade Bewegung an den Wänden lo und hi (Dreieckswelle).
function spiegel(x, lo, hi) {
  const L = hi - lo, P = 2 * L;
  const u = (((x - lo) % P) + P) % P;
  return lo + (u <= L ? u : P - u);
}
// Lage der Teilchen eines Feldes zur Zeit t. f = Geschwindigkeit relativ zum Bezug.
function lagen(key, f, t) {
  if (key === "fest") {
    // Schwingung um den Gitterplatz entlang einer festen Richtung; die Weite wächst mit f.
    return TEILCHEN.fest.map((q) => { const s = A_FEST * f * Math.sin(q.w * t + q.ph); return { x: q.gx + s * Math.cos(q.dir), y: q.gy + s * Math.sin(q.dir), gx: q.gx, gy: q.gy }; });
  }
  if (key === "fluessig") {
    // Wandern um einen Platz, ohne festes Gitter; die Weite wächst mit f. Bei gleichem Takt heißt
    // f-mal so weit auch f-mal so schnell — zu jedem Zeitpunkt, nicht nur im Mittel.
    return TEILCHEN.fluessig.map((q) => ({ x: q.x + R_FLUESSIG * f * Math.sin(q.w1 * t + q.p1), y: q.y + R_FLUESSIG * f * Math.sin(q.w2 * t + q.p2), gx: q.x, gy: q.y }));
  }
  return TEILCHEN.gas.map((q) => ({ x: spiegel(q.x + q.vx * f * t, RADIUS, PB - RADIUS), y: spiegel(q.y + q.vy * f * t, RADIUS, PH - RADIUS) }));
}

function renderTeilchen() {
  const t = reglerZahl("tc-t");
  setzeText("tc-t-anzeige", num(t));
  const L = 92, GAP = 14, OBEN = 34, ZWISCHEN = 24;
  const svg = flaeche(L + 2 * PB + GAP + 6, OBEN + 3 * PH + 2 * ZWISCHEN + 6, "Teilchen von Eis, Wasser und Wasserdampf bei je zwei Temperaturen");
  svg.appendChild(svgText(L + PB / 2, 16, "kälter", { class: "ta-titel" }));
  svg.appendChild(svgText(L + PB + GAP + PB / 2, 16, "wärmer", { class: "ta-titel" }));
  const zeilen = [];
  ZUSTAENDE.forEach((z, r) => {
    const y0 = OBEN + r * (PH + ZWISCHEN);
    svg.appendChild(svgText(6, y0 + PH / 2 - 4, z.name, { class: "ta-titel", "text-anchor": "start" }));
    svg.appendChild(svgText(6, y0 + PH / 2 + 12, `(${z.stoff})`, { class: "ta-klein", "text-anchor": "start" }));
    const v = z.temps.map(vMittel);
    z.temps.forEach((theta, c) => {
      const x0 = L + c * (PB + GAP), f = v[c] / V_BEZUG;
      const g = svgEl("g", { "data-zustand": z.key, "data-theta": String(theta), transform: `translate(${x0} ${y0})` });
      g.appendChild(svgEl("rect", { x: 0, y: 0, width: PB, height: PH, rx: 6, class: "ta-feld" }));
      lagen(z.key, f, t).forEach((q, i) => {
        if (z.key === "fest") g.appendChild(svgEl("circle", { cx: q.gx, cy: q.gy, r: RADIUS + 1, class: "ta-gitterplatz" }));
        g.appendChild(svgEl("circle", Object.assign({ cx: q.x.toFixed(3), cy: q.y.toFixed(3), r: RADIUS, class: `ta-teilchen ${z.key}`, "data-i": String(i) },
          z.key === "gas" ? {} : { "data-gx": String(q.gx), "data-gy": String(q.gy) })));
      });
      g.appendChild(svgText(PB - 6, PH - 6, `${num(theta)} °C`, { class: "ta-text", "text-anchor": "end" }));
      svg.appendChild(g);
    });
    zeilen.push(`<strong>${z.name} (${z.stoff}):</strong> bei ${num(z.temps[0])} °C im Mittel <span data-rolle="v-${z.key}-0">${num(v[0], 0)}</span> m/s, ` +
      `bei ${num(z.temps[1])} °C <span data-rolle="v-${z.key}-1">${num(v[1], 0)}</span> m/s — also ${zeichen(v[1] / v[0], 2)} <strong data-rolle="faktor-${z.key}">${num(v[1] / v[0], 2)}</strong>-mal so schnell`);
  });
  zeige("tc-mount", svg);
  setzeHtml("tc-bilanz", "Mittlere Geschwindigkeit der Wassermoleküle:<br>" + zeilen.join("<br>") +
    `<br><span class="progress-note">In der Darstellung sind alle Bewegungen gleich stark verlangsamt — die Verhältnisse stimmen.</span>`);
  setzeText("tc-text", "Fest: Die Teilchen schwingen um ihre Gitterplätze (gestrichelt) — wärmer weiter aus. Flüssig: Sie gleiten dicht an dicht umeinander — wärmer weiter und schneller. Gasförmig: Sie fliegen frei und prallen an den Wänden ab — wärmer schneller.");
}

let abspielen = null;
function abspielenUmschalten() {
  const knopf = document.getElementById("tc-play");
  if (abspielen) {
    clearInterval(abspielen);
    abspielen = null;
    knopf.textContent = "▶ Abspielen";
    return;
  }
  knopf.textContent = "⏸ Anhalten";
  abspielen = setInterval(() => {
    const e = document.getElementById("tc-t");
    e.value = String((Number(e.value) + 1) % (Number(e.max) + 1));
    renderTeilchen();
  }, 40);
}

// ================= 2. Absoluter Nullpunkt und Kelvin-Skala =================

// Die Stufen des Reglers: der absolute Nullpunkt selbst, dann −270 °C bis 400 °C in Zehnerschritten. Der Regler
// trägt keine Zahl — er wählt eine Stufe, und die Anzeige nennt genau die Temperatur, mit der gerechnet wird.
const KV_STUFEN = [-T0, ...Array.from({ length: 68 }, (_, i) => -270 + 10 * i)];
const KV_PFEIL = 14;   // Pfeillänge in Bildpunkten bei 0 °C; sonst im Verhältnis der mittleren Geschwindigkeit
const KV_RICHTUNG = (() => { const z = zufall(4711); return Array.from({ length: 24 }, () => 6.2832 * z()); })();
function kvZustand(theta) {
  if (theta <= 0) return { key: "fest", name: "fest", stoff: "Eis" };
  if (theta < 100) return { key: "fluessig", name: "flüssig", stoff: "Wasser" };
  return { key: "gas", name: "gasförmig", stoff: "Wasserdampf" };
}
function renderKelvin() {
  const theta = KV_STUFEN[reglerZahl("kv-stufe")];
  const T = kelvin(theta);
  setzeText("kv-stufe-anzeige", `${num(theta, 2)} °C`);
  const v = vMittel(theta), v0 = vMittel(0), e = T / T0;
  const svg = flaeche(600, 300, "Teilchenbewegung und Bewegungsenergie bis zum absoluten Nullpunkt");
  // Links: Teilchen mit Pfeilen für die mittlere Geschwindigkeit.
  const z = kvZustand(theta), x0 = 10, y0 = 40;
  const g = svgEl("g", { "data-zustand": z.key, transform: `translate(${x0} ${y0})` });
  g.appendChild(svgEl("rect", { x: 0, y: 0, width: PB, height: PH, rx: 6, class: "ta-feld" }));
  const f = v / V_BEZUG;
  lagen(z.key, f, 0).forEach((q, i) => {
    if (z.key === "fest") g.appendChild(svgEl("circle", { cx: q.gx, cy: q.gy, r: RADIUS + 1, class: "ta-gitterplatz" }));
    g.appendChild(svgEl("circle", { cx: q.x.toFixed(3), cy: q.y.toFixed(3), r: RADIUS, class: `ta-teilchen ${z.key}` }));
    const l = (KV_PFEIL * v) / v0;
    if (l > 1e-9 && i % 2 === 0) {
      // Bliebe die Pfeilspitze nicht im Feld, zeigt der Pfeil in die Gegenrichtung — sonst ragte er aus dem Bild.
      let w = KV_RICHTUNG[i % KV_RICHTUNG.length];
      const drin = (ww) => { const x = q.x + (RADIUS + l) * Math.cos(ww), y = q.y - (RADIUS + l) * Math.sin(ww); return x > 3 && x < PB - 3 && y > 3 && y < PH - 3; };
      if (!drin(w)) w += Math.PI;
      const ex = q.x + (RADIUS + l) * Math.cos(w), ey = q.y - (RADIUS + l) * Math.sin(w);
      const ax = q.x + RADIUS * Math.cos(w), ay = q.y - RADIUS * Math.sin(w);
      g.appendChild(svgEl("line", { x1: ax.toFixed(3), y1: ay.toFixed(3), x2: ex.toFixed(3), y2: ey.toFixed(3), class: "ta-pfeil", "data-rolle": "pfeil" }));
      for (const dw of [0.5, -0.5]) g.appendChild(svgEl("line", { x1: ex.toFixed(3), y1: ey.toFixed(3), x2: (ex - 4 * Math.cos(w + dw)).toFixed(3), y2: (ey + 4 * Math.sin(w + dw)).toFixed(3), class: "ta-pfeil" }));
    }
  });
  if (T < 1e-9) g.appendChild(svgText(PB / 2, PH / 2 + 4, "Stillstand", { class: "ta-titel", "data-rolle": "stillstand" }));
  svg.appendChild(g);
  svg.appendChild(svgText(x0 + PB / 2, y0 - 10, `${z.name} (${z.stoff}) bei ${num(theta, 2)} °C`, { class: "ta-text" }));
  svg.appendChild(svgText(x0 + PB / 2, y0 + PH + 18, "Pfeile: mittlere Geschwindigkeit", { class: "ta-klein" }));
  // Rechts: Bewegungsenergie verglichen mit 0 °C, darunter die Celsius- und die Kelvin-Skala.
  const d = diagramm(svg, { name: "kelvin", x0: 270, y0: 30, b: 290, h: 190, xmin: -280, xmax: 400, ymin: 0, ymax: 2.5, xSchritt: 100, ySchritt: 0.5, xStellen: 0, yStellen: 1, xName: "", yName: "Bewegungsenergie, verglichen mit 0 °C" });
  linienzug(d, [[-T0, 0], [400, kelvin(400) / T0]], { class: "ta-kurve", "data-rolle": "energie" });
  d.g.appendChild(svgEl("circle", { cx: d.X(-T0).toFixed(2), cy: d.Y(0).toFixed(2), r: 4, class: "ta-umkehr", "data-rolle": "nullpunkt" }));
  d.g.appendChild(svgText(d.X(-T0) + 6, d.Y(0) - 10, "absoluter Nullpunkt", { class: "ta-klein", "text-anchor": "start" }));
  punkt(d, theta, e, "ta-punkt", { "data-rolle": "jetzt" });
  d.g.appendChild(svgText(596, 238, "°C", { class: "ta-achsentext", "text-anchor": "end" }));
  // Die Kelvin-Skala: dieselben Schritte, um 273,15 verschoben — jede Marke steht bei ϑ = T − 273,15.
  const yK = 254;
  d.g.appendChild(svgEl("line", { x1: d.X(-T0).toFixed(2), x2: 560, y1: yK, y2: yK, class: "ta-achse" }));
  for (let K = 0; K <= 600; K += 100) {
    const x = d.X(K - T0);
    d.g.appendChild(svgEl("line", { x1: x.toFixed(2), x2: x.toFixed(2), y1: yK, y2: yK + 5, class: "ta-achse", "data-wert-k": String(K) }));
    d.g.appendChild(svgText(x, yK + 18, num(K), { class: "ta-achsentext" }));
  }
  d.g.appendChild(svgText(596, yK + 18, "K", { class: "ta-achsentext", "text-anchor": "end" }));
  d.g.appendChild(svgEl("line", { x1: d.X(theta).toFixed(2), x2: d.X(theta).toFixed(2), y1: d.Y(0).toFixed(2), y2: yK, class: "ta-ruhe", "data-rolle": "senkrechte" }));
  zeige("kv-mount", svg);
  setzeHtml("kv-bilanz",
    `ϑ = ${num(theta, 2)} °C &nbsp;→&nbsp; T = ϑ + 273,15 K = <strong data-rolle="t">${num(T, 2)}</strong> K<br>` +
    `Mittlere Geschwindigkeit eines Wassermoleküls: <span data-rolle="v">${num(v, 0)}</span> m/s (bei 0 °C: <span data-rolle="v0">${num(v0, 0)}</span> m/s)<br>` +
    `Bewegungsenergie: T : 273,15 K = ${num(T, 2)} : 273,15 ${zeichen(e, 4)} <strong data-rolle="e">${num(e, 4)}</strong>-mal so viel wie bei 0 °C`);
  setzeText("kv-text", T < 1e-9
    ? "Am absoluten Nullpunkt stehen die Teilchen still: Ihre Bewegungsenergie ist aufgebraucht. Kälter geht es nicht — weniger Bewegung als keine gibt es nicht."
    : `Bei ${num(theta, 2)} °C = ${num(T, 2)} K haben die Teilchen ${num(e, 2)}-mal so viel Bewegungsenergie wie bei 0 °C. Bis zum absoluten Nullpunkt fehlen noch ${num(T, 2)} K.`);
}

// ================= 3. Übergänge: Erwärmungskurve =================

// Für 1 kg Wasser, Werte in kJ: spezifische Wärmekapazitäten je Kelvin, Schmelz- und Verdampfungswärme.
const C_EIS = 2.1, C_WASSER = 4.19, C_DAMPF = 2.0, Q_SCHMELZ = 334, Q_VERDAMPF = 2256;
// Die Kurve beginnt bei −120 °C (Vorgabe des Projektinhabers): Von −20 °C aus brauchte das Erwärmen des Eises
// nur 42 kJ neben 2256 kJ zum Verdampfen und war in der Zeichnung ein Strich; ab −120 °C sind es 252 kJ.
const THETA_START = -120;
const KNICKE = (() => {
  const q1 = C_EIS * -THETA_START, q2 = q1 + Q_SCHMELZ, q3 = q2 + C_WASSER * 100, q4 = q3 + Q_VERDAMPF, q5 = q4 + C_DAMPF * 20;
  return [[0, THETA_START], [q1, 0], [q2, 0], [q3, 100], [q4, 100], [q5, 120]];
})();
// Zustand nach der zugeführten Energie Q: Temperatur und Anteile Eis, Wasser, Dampf.
function zustandBei(Q) {
  const [, [q1], [q2], [q3], [q4]] = KNICKE;
  if (Q <= q1) return { theta: THETA_START + Q / C_EIS, eis: 1, wasser: 0, dampf: 0, phase: "Eis wird erwärmt" };
  if (Q <= q2) { const a = (Q - q1) / Q_SCHMELZ; return { theta: 0, eis: 1 - a, wasser: a, dampf: 0, phase: "Eis schmilzt" }; }
  if (Q <= q3) return { theta: (Q - q2) / C_WASSER, eis: 0, wasser: 1, dampf: 0, phase: "Wasser wird erwärmt" };
  if (Q <= q4) { const a = (Q - q3) / Q_VERDAMPF; return { theta: 100, eis: 0, wasser: 1 - a, dampf: a, phase: "Wasser verdampft" }; }
  return { theta: 100 + (Q - q4) / C_DAMPF, eis: 0, wasser: 0, dampf: 1, phase: "Dampf wird erwärmt" };
}
// Die sechs Übergänge als Dreieck: je zwei Zustände, ein Pfeil in jede Richtung. In Richtung „mehr Energie“
// (fest → flüssig → gasförmig, fest → gasförmig) orange, zurück blau. Jeder Pfeil trägt data-von, data-nach und
// data-begriff — so liest die Prüfung nach, dass jeder Begriff am richtigen Pfeil in der richtigen Richtung steht.
const SCHEMA_KNOTEN = {
  gas: { x: 280, y: 50, name: "gasförmig" },
  fest: { x: 76, y: 258, name: "fest" },
  fluessig: { x: 484, y: 258, name: "flüssig" },
};
const SCHEMA_PAARE = [
  // [von, nach] in Richtung „Energie zuführen“, Begriff hin, Begriff zurück
  ["fest", "fluessig", "Schmelzen", "Erstarren"],
  ["fluessig", "gas", "Verdampfen", "Kondensieren"],
  ["fest", "gas", "Sublimieren", "Resublimieren"],
];
function renderSchema(aktiv) {
  const svg = flaeche(560, 330, "Übergänge zwischen den Aggregatzuständen");
  const HW = 66, HH = 30, VERSATZ = 7, RAND = 6;
  const mitte = { x: (SCHEMA_KNOTEN.gas.x + SCHEMA_KNOTEN.fest.x + SCHEMA_KNOTEN.fluessig.x) / 3, y: (SCHEMA_KNOTEN.gas.y + SCHEMA_KNOTEN.fest.y + SCHEMA_KNOTEN.fluessig.y) / 3 };
  // Punkt am Rand des Kastens um c in Richtung (dx, dy), plus Abstand.
  const rand = (c, dx, dy) => { const t = Math.min(HW / Math.abs(dx || 1e-9), HH / Math.abs(dy || 1e-9)); const l = Math.hypot(dx, dy); return [c.x + dx * t + (dx / l) * RAND, c.y + dy * t + (dy / l) * RAND]; };
  const pfeil = (von, nach, begriff, energie, n, seite) => {
    const a = SCHEMA_KNOTEN[von], b = SCHEMA_KNOTEN[nach];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
    const ox = n.x * VERSATZ * seite, oy = n.y * VERSATZ * seite;
    const [x1, y1] = rand(a, dx, dy), [x2, y2] = rand(b, -dx, -dy);
    const klasse = `ta-uebergang ${energie}${aktiv === begriff ? " aktiv" : ""}`;
    const sx = x2 + ox, sy = y2 + oy, ux = dx / l, uy = dy / l;
    svg.appendChild(svgEl("line", { x1: (x1 + ox).toFixed(2), y1: (y1 + oy).toFixed(2), x2: (sx - 8 * ux).toFixed(2), y2: (sy - 8 * uy).toFixed(2), class: klasse, "data-rolle": "uebergang", "data-von": von, "data-nach": nach, "data-begriff": begriff, "data-spitze": `${sx.toFixed(2)},${sy.toFixed(2)}` }));
    svg.appendChild(svgEl("path", { d: `M ${sx.toFixed(2)} ${sy.toFixed(2)} L ${(sx - 11 * ux - 5 * uy).toFixed(2)} ${(sy - 11 * uy + 5 * ux).toFixed(2)} L ${(sx - 11 * ux + 5 * uy).toFixed(2)} ${(sy - 11 * uy - 5 * ux).toFixed(2)} Z`, class: `ta-spitze ${energie}` }));
    // Beschriftung auf der Seite des eigenen Pfeils: außen der Hinweg, innen der Rückweg. Seitlich ausgerichtet,
    // damit schräge Beschriftungen nicht über den Pfeil laufen.
    // Innen auf den schrägen Seiten rückt die Beschriftung zum unteren Zustand hin: In der Mitte des Dreiecks
    // stießen „Resublimieren“ und „Kondensieren“ sonst aneinander.
    const unten = a.y > b.y ? a : b, oben = a.y > b.y ? b : a;
    const t = seite < 0 && Math.abs(dy) > 1 ? 0.38 : 0.5;
    const mx = unten.x + (oben.x - unten.x) * t + n.x * 26 * seite, my = unten.y + (oben.y - unten.y) * t + n.y * 26 * seite;
    const hx = n.x * seite, anker = hx > 0.3 ? "start" : hx < -0.3 ? "end" : "middle";
    svg.appendChild(svgText(mx, my + 4 + (Math.abs(hx) <= 0.3 ? 2 * n.y * seite : 0), begriff, { class: `ta-begriff ${energie}`, "text-anchor": anker, "data-rolle": "begriff", "data-von": von, "data-nach": nach }));
  };
  for (const [a, b, hin, zurueck] of SCHEMA_PAARE) {
    const A = SCHEMA_KNOTEN[a], B = SCHEMA_KNOTEN[b];
    const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy);
    let n = { x: -dy / l, y: dx / l };
    // Die Normale zeigt nach außen, weg von der Mitte des Dreiecks.
    if (n.x * ((A.x + B.x) / 2 - mitte.x) + n.y * ((A.y + B.y) / 2 - mitte.y) < 0) n = { x: -n.x, y: -n.y };
    pfeil(a, b, hin, "zu", n, 1);
    pfeil(b, a, zurueck, "ab", n, -1);
  }
  const TEILCHEN_SCHEMA = {
    fest: Array.from({ length: 10 }, (_, i) => [-28 + 14 * (i % 5), 4 + 12 * Math.floor(i / 5)]),
    fluessig: [[-30, 6], [-18, 14], [-6, 5], [6, 15], [17, 6], [29, 13], [-25, 19], [12, 20]],
    gas: [[-32, 6], [4, 18], [30, 9]],
  };
  for (const [key, k] of Object.entries(SCHEMA_KNOTEN)) {
    const g = svgEl("g", { "data-rolle": "zustand", "data-zustand": key });
    g.appendChild(svgEl("rect", { x: k.x - HW, y: k.y - HH, width: 2 * HW, height: 2 * HH, rx: 8, class: "ta-feld" }));
    g.appendChild(svgText(k.x, k.y - 10, k.name, { class: "ta-titel" }));
    for (const [px, py] of TEILCHEN_SCHEMA[key]) g.appendChild(svgEl("circle", { cx: k.x + px, cy: k.y + py, r: 4, class: `ta-teilchen ${key}` }));
    svg.appendChild(g);
  }
  svg.appendChild(svgText(280, 322, "orange: Energie zuführen · blau: Energie abgeben", { class: "ta-klein" }));
  zeige("ue-schema", svg);
}

// Die Zeichenfläche hat die übliche Breite der Zeichnungen (600); die Achse reicht bis 3500 kJ, das Ende der
// Kurve liegt bei 3301 kJ.
const UE = { breite: 600, x0: 58, b: 520, xmax: 3500 };
// Der Regler liegt genau unter der Energieachse, so dass seine Stellung der Wert Q auf der Achse ist:
// Er beginnt bei Q = 0 und endet bei seinem Höchstwert, in Prozent der Zeichenfläche gerechnet. Der
// Knopf ist 16 Bildpunkte breit und seine Mitte soll auf dem Wert stehen, also ragt der Regler auf
// jeder Seite um 8 Bildpunkte über.
function reglerUnterAchse() {
  const r = document.getElementById("ue-q");
  const qmax = Number(r.max);
  r.style.marginLeft = `calc(${((UE.x0 / UE.breite) * 100).toFixed(4)}% - 8px)`;
  r.style.width = `calc(${(((UE.b * qmax) / UE.xmax / UE.breite) * 100).toFixed(4)}% + 16px)`;
}
function renderUebergaenge() {
  const Q = reglerZahl("ue-q");
  setzeText("ue-q-anzeige", `${num(Q)} kJ`);
  const z = zustandBei(Q);
  const svg = flaeche(UE.breite, 360, "Erwärmungskurve von 1 kg Wasser");
  const d = diagramm(svg, { name: "kurve", x0: UE.x0, y0: 24, b: UE.b, h: 230, xmin: 0, xmax: UE.xmax, ymin: -130, ymax: 130, xSchritt: 500, ySchritt: 20, xStellen: 0, yStellen: 0, xName: "zugeführte Energie Q in kJ", yName: "Temperatur ϑ in °C" });
  linienzug(d, KNICKE, { class: "ta-kurve blass", "data-rolle": "ganze-kurve" });
  const weg = KNICKE.filter(([q]) => q < Q).concat([[Q, z.theta]]);
  linienzug(d, weg, { class: "ta-kurve", "data-rolle": "weg" });
  punkt(d, Q, z.theta, "ta-punkt", { "data-rolle": "jetzt" });
  d.g.appendChild(svgText(d.X((KNICKE[1][0] + KNICKE[2][0]) / 2), d.Y(0) - 8, "Schmelzen", { class: "ta-klein" }));
  d.g.appendChild(svgText(d.X((KNICKE[3][0] + KNICKE[4][0]) / 2), d.Y(100) - 8, "Verdampfen (Sieden)", { class: "ta-klein" }));
  // Anteile als Balken unter dem Diagramm.
  const by = 306, bx = UE.x0, bb = UE.b;
  let x = bx;
  for (const [key, a, name] of [["fest", z.eis, "Eis"], ["fluessig", z.wasser, "Wasser"], ["gas", z.dampf, "Dampf"]]) {
    if (a > 0) svg.appendChild(svgEl("rect", { x: x.toFixed(2), y: by, width: (a * bb).toFixed(3), height: 16, class: `ta-anteil ${key}`, "data-rolle": "anteil", "data-stoff": name }));
    x += a * bb;
  }
  svg.appendChild(svgEl("rect", { x: bx, y: by, width: bb, height: 16, class: "ta-rahmen", "data-rolle": "anteil-rahmen" }));
  svg.appendChild(svgText(bx, by + 34, "Anteile: Eis blau, Wasser türkis, Dampf orange", { class: "ta-klein", "text-anchor": "start" }));
  zeige("ue-mount", svg);
  const pr = (a) => num(a * 100, 1);
  setzeHtml("ue-bilanz",
    `Zugeführt: Q = <strong data-rolle="q">${num(Q)}</strong> kJ — <strong data-rolle="phase">${z.phase}</strong><br>` +
    `Temperatur: ϑ ${zeichen(z.theta, 1)} <strong data-rolle="theta">${num(z.theta, 1)}</strong> °C &nbsp; ` +
    `Eis <span data-rolle="eis">${pr(z.eis)}</span> %, Wasser <span data-rolle="wasser">${pr(z.wasser)}</span> %, Dampf <span data-rolle="dampf">${pr(z.dampf)}</span> %`);
  const plateau = z.phase === "Eis schmilzt" || z.phase === "Wasser verdampft";
  renderSchema(z.phase === "Eis schmilzt" ? "Schmelzen" : z.phase === "Wasser verdampft" ? "Verdampfen" : null);
  setzeText("ue-text", plateau
    ? `${z.phase}: Die Temperatur bleibt bei ${num(z.theta)} °C, obwohl Energie zugeführt wird — sie löst die Teilchen voneinander.`
    : `${z.phase}: Die zugeführte Energie macht die Teilchen schneller, die Temperatur steigt.`);
}

// ================= 4. Bindungsenergie: die Energiemulde =================

// Energie zweier Teilchen beim Abstand r (in Vielfachen von r0), in Vielfachen der Bindungsenergie:
// tiefster Punkt −1 bei r = 1, für großes r gegen 0. Links steil (Abstoßung), rechts flach (Anziehung).
const MULDE_A = 3;
const mulde = (r) => (1 - Math.exp(-MULDE_A * (r - 1))) ** 2 - 1;
// Umkehrpunkte bei der Energie E = W − 1 (W zugeführt): gerechnet, wo mulde(r) = E.
function umkehrpunkte(W) {
  if (W <= 0) return [1, 1];
  const s = Math.sqrt(W);
  const r1 = 1 - Math.log(1 + s) / MULDE_A;
  const r2 = W < 1 ? 1 - Math.log(1 - s) / MULDE_A : Infinity;
  return [r1, r2];
}
function renderBindung() {
  const W = Math.round(reglerZahl("bi-w") * 100) / 100;
  setzeHtml("bi-w-anzeige", `${num(W, 2)} · E<sub>B</sub>`);
  const E = W - 1;
  const [r1, r2] = umkehrpunkte(W);
  const gebunden = W < 1;
  const svg = flaeche(580, 360, "Energie zweier Teilchen in Abhängigkeit vom Abstand");
  const d = diagramm(svg, { name: "mulde", x0: 58, y0: 24, b: 500, h: 230, xmin: 0, xmax: 3, ymin: -1.2, ymax: 0.6, xSchritt: 0.5, ySchritt: 0.2, xStellen: 1, yStellen: 1, xName: "Abstand r in Vielfachen von r₀", yName: "Energie (Bindungsenergie = 1)" });
  const rStart = 1 - Math.log(1 + Math.sqrt(1.6)) / MULDE_A;   // dort ist die Mulde bei 0,6 — der obere Rand
  linienzug(d, kurvePunkte(mulde, rStart, 3, 200), { class: "ta-kurve", "data-rolle": "mulde" });
  // Bindungsenergie: Tiefe der Mulde, als Pfeil von −1 bis 0.
  d.g.appendChild(svgEl("line", { x1: d.X(2.6), x2: d.X(2.6), y1: d.Y(-1), y2: d.Y(0), class: "ta-pfeil", "data-rolle": "eb" }));
  const eb = svgText(d.X(2.6) + 8, d.Y(-0.5), "E", { class: "ta-text", "text-anchor": "start" });
  const sub = svgEl("tspan", { "baseline-shift": "sub", "font-size": "9" });
  sub.textContent = "B";
  eb.appendChild(sub);
  d.g.appendChild(eb);
  d.g.appendChild(svgEl("line", { x1: d.X(1), x2: d.X(2.6), y1: d.Y(-1), y2: d.Y(-1), class: "ta-ruhe" }));
  d.g.appendChild(svgEl("line", { x1: d.X(1), x2: d.X(1), y1: d.Y(-1.2), y2: d.Y(0.6), class: "ta-ruhe", "data-rolle": "r0" }));
  // Energie des Paars und Umkehrpunkte.
  const rechts = Math.min(r2, 3);
  d.g.appendChild(svgEl("line", { x1: d.X(r1).toFixed(2), x2: d.X(rechts).toFixed(2), y1: d.Y(E).toFixed(2), y2: d.Y(E).toFixed(2), class: "ta-energie", "data-rolle": "energie" }));
  punkt(d, r1, E, "ta-umkehr", { "data-rolle": "umkehr" });
  if (gebunden && r2 <= 3) punkt(d, r2, E, "ta-umkehr", { "data-rolle": "umkehr" });
  const mitte = gebunden ? (r1 + r2) / 2 : null;
  if (gebunden && mitte <= 3) d.g.appendChild(svgEl("line", { x1: d.X(mitte).toFixed(2), x2: d.X(mitte).toFixed(2), y1: d.Y(E).toFixed(2), y2: d.Y(-1.2).toFixed(2), class: "ta-mitte", "data-rolle": "mitte" }));
  // Die beiden Teilchen auf derselben Abstandsachse: A bei r = 0, B an den Umkehrpunkten.
  const ty = 318;
  svg.appendChild(svgEl("circle", { cx: d.X(0), cy: ty, r: 12, class: "ta-teilchen fest" }));
  svg.appendChild(svgText(d.X(0), ty + 4, "A", { class: "ta-text" }));
  const bOrte = gebunden ? [r1, Math.min(r2, 3)] : [r1];
  bOrte.forEach((r) => {
    svg.appendChild(svgEl("circle", { cx: d.X(r).toFixed(2), cy: ty, r: 12, class: "ta-teilchen fluessig", "data-rolle": "b", "data-r": r.toFixed(4) }));
    svg.appendChild(svgText(d.X(r), ty + 4, "B", { class: "ta-text" }));
  });
  if (gebunden && r2 > r1) svg.appendChild(svgEl("line", { x1: d.X(r1).toFixed(2), x2: d.X(Math.min(r2, 3)).toFixed(2), y1: ty - 18, y2: ty - 18, class: "ta-energie" }));
  if (!gebunden) svg.appendChild(svgText(d.X(2.3), ty + 4, "B entfernt sich →", { class: "ta-text" }));
  zeige("bi-mount", svg);
  const r = (x) => num(x, 3);
  setzeHtml("bi-bilanz",
    `zugeführt: W = <strong data-rolle="w">${num(W, 2)}</strong> · E<sub>B</sub> &nbsp; Energie des Paars: E = W − E<sub>B</sub> = <strong data-rolle="e">${num(E, 2)}</strong> · E<sub>B</sub><br>` +
    (W === 0 ? `In Ruhe: B liegt im tiefsten Punkt, r = r₀.` :
      gebunden
        ? `Umkehrpunkte: r₁ ≈ <strong data-rolle="r1">${r(r1)}</strong> · r₀ und r₂ ≈ <strong data-rolle="r2">${r(r2)}</strong> · r₀ &nbsp; ` +
          `Mitte ≈ <strong data-rolle="mitte">${r(mitte)}</strong> · r₀, also <span data-rolle="prozent">${num((mitte - 1) * 100, 1)}</span> % weiter als in Ruhe<br>` +
          `Bis zur Trennung fehlen noch <strong data-rolle="fehlt">${num(1 - W, 2)}</strong> · E<sub>B</sub>.`
        : `Die Energie reicht, die Bindung zu lösen: Teilchen B entfernt sich. Nötig war mindestens die Bindungsenergie E<sub>B</sub>.`));
  setzeText("bi-text", W === 0
    ? "Ohne zugeführte Energie liegt B ruhig im tiefsten Punkt der Mulde."
    : gebunden
      ? `B schwingt zwischen den Umkehrpunkten hin und her. Nach innen kommt es ${r(1 - r1)} · r₀ weit, nach außen ${r(r2 - 1)} · r₀ — die Mitte liegt außerhalb von r₀: Der Abstand wächst.`
      : "Die Energie liegt über der Nulllinie: B kehrt nicht mehr um. So lösen sich beim Verdampfen die Teilchen voneinander.");
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-teilchen": {
    q: "Ein Eisblock wird von −20 °C auf −5 °C erwärmt. Was ändert sich im Teilchenmodell?",
    options: ["Die Teilchen werden größer", "Die Teilchen verlassen ihre Gitterplätze", "Die Teilchen schwingen heftiger um ihre Plätze", "Die Teilchen bewegen sich langsamer"],
    correct: 2,
    explain: "Das Eis bleibt fest, die Teilchen bleiben auf ihren Gitterplätzen — aber sie schwingen heftiger, weil sie mehr Energie haben. Größer werden die Teilchen nie; ihre Plätze verlassen sie erst beim Schmelzen.",
  },
  "quiz-kelvin": {
    q: "Warum kann es nicht kälter werden als −273,15 °C?",
    options: ["Weil dort jeder Stoff gefroren ist", "Weil sich die Teilchen dort nicht mehr bewegen — weniger Bewegung als keine gibt es nicht", "Weil Thermometer nicht tiefer messen können", "Weil die Teilchen dort verschwinden"],
    correct: 1,
    explain: "Die Temperatur ist ein Maß für die Bewegung der Teilchen. Am absoluten Nullpunkt ist ihre Bewegungsenergie aufgebraucht, sie stehen still. Gefroren sind die meisten Stoffe schon lange vorher, und die Teilchen bleiben erhalten — sie bewegen sich nur nicht mehr. Deshalb beginnt die Kelvin-Skala dort bei 0 K.",
  },
  "quiz-uebergaenge": {
    q: "Wasser siedet und wird weiter erhitzt. Was geschieht mit seiner Temperatur, solange noch Wasser im Topf ist?",
    options: ["Sie bleibt bei 100 °C", "Sie steigt langsam weiter", "Sie sinkt, weil Dampf entweicht", "Sie springt auf 120 °C"],
    correct: 0,
    explain: "Solange Wasser verdampft, geht die zugeführte Energie in das Lösen der Teilchen voneinander — die Temperatur bleibt bei 100 °C (waagerechtes Stück der Kurve). Erst wenn alles verdampft ist, steigt sie wieder.",
  },
  "quiz-bindung": {
    q: "Warum dehnt sich ein Stoff beim Erwärmen aus?",
    options: ["Die Teilchen werden beim Erwärmen größer", "Die Bindungsenergie wird kleiner", "Es kommen Teilchen hinzu", "Die Teilchen schwingen weiter, nach außen aber weiter als nach innen"],
    correct: 3,
    explain: "Die Energiemulde ist links steil und rechts flach. Mit mehr Energie schwingen die Teilchen weiter — nach außen weiter als nach innen. Die Mitte der Schwingung wandert nach außen, der mittlere Abstand wächst. Die Teilchen selbst und die Bindungsenergie ändern sich nicht.",
  },
};

// ================= Start =================

reglerUnterAchse();
const REGLER = [
  [["tc-t"], renderTeilchen],
  [["kv-stufe"], renderKelvin],
  [["ue-q"], renderUebergaenge],
  [["bi-w"], renderBindung],
];
for (const [ids, render] of REGLER) {
  ids.forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener(e.tagName === "SELECT" ? "change" : "input", render);
    if (e.tagName === "SELECT") e.addEventListener("input", render);
  });
  render();
}
document.getElementById("tc-play").addEventListener("click", abspielenUmschalten);
mountQuizze(QUIZZE);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
