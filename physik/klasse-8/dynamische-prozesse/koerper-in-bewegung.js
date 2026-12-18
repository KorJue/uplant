// Seite 1 „Körper in Bewegung“ der Einheit „Dynamische Prozesse“ (Physik, Klasse 8; Themenfeld 4, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Gleichförmige Bewegung: Größe = Zahlenwert · Einheit, s ~ t, v = s : t, m/s und km/h
//   2. Messungenauigkeiten: Mittelwert und größte Abweichung einer Messreihe (mit v = s : t aus 1)
//   3. Die Geschwindigkeit ändert sich: Δ, Durchschnitt Δs : Δt, Momentangeschwindigkeit als kleines Δt
//   4. Vektoren: Geschwindigkeiten als Pfeile zusammensetzen (schräge Längen „gemessen“ — Pythagoras kommt in der
//      Mathematik erst in Klasse 9)
//   5. Gleichmäßig beschleunigte Bewegung: a = Δv : Δt, Weg als Dreiecksfläche unter der v-t-Geraden
//   6. Videoanalyse (optional): Einzelbilder auswerten — nichts Späteres baut darauf auf
// Die Kurve s(t) in Abschnitt 5 heißt nirgends „Parabel“: Quadratische Funktionen kommen in der Mathematik später.
// Die Übungsaufgaben stehen in koerper-in-bewegung-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zwei, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { bruch, diagramm, linienzug, kurvePunkte, punkt, flaecheUnter, pfeil, wagen, strecke } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./koerper-in-bewegung-aufgaben.js?v=1";

// ================= 1. Gleichförmige Bewegung =================

function renderGleichfoermig() {
  const v = reglerZahl("gf-v"), t = reglerZahl("gf-t"), s = v * t;
  setzeText("gf-v-anzeige", `${num(v, 1)} m/s`);
  setzeText("gf-t-anzeige", `${num(t, 1)} s`);
  const svg = flaeche(600, 380, "Gleichförmige Bewegung: Straße und Zeit-Weg-Diagramm");
  svg.appendChild(svgEl("rect", { x: 30, y: 50, width: 540, height: 26, class: "dp-strasse" }));
  const st = strecke(svg, "strasse", { x0: 40, x1: 560, y: 76, bis: 100, schritt: 10, beschriftung: 20, einheit: "m" });
  // Wo Simone nach jeder vollen Sekunde war: gleiche Abstände zeigen „gleichförmig“.
  for (let k = 1; k <= Math.floor(t + 1e-9); k++) {
    st.g.appendChild(svgEl("circle", { cx: st.X(v * k).toFixed(2), cy: 63, r: 3.5, class: "dp-spur", "data-rolle": "spur", "data-t": String(k) }));
  }
  // Das Fahrrad steht mit dem Vorderrad am Ort s; die grüne Marke darunter ist der Ort.
  const x = st.X(s);
  const rad = svgEl("g", { "data-rolle": "rad" });
  for (const dx of [-26, -6]) rad.appendChild(svgEl("circle", { cx: (x + dx).toFixed(2), cy: 40, r: 8, class: "dp-seil" }));
  rad.appendChild(svgEl("path", { d: `M ${x - 26} 40 L ${x - 19} 28 L ${x - 9} 28 L ${x - 6} 40 M ${x - 26} 40 L ${x - 16} 40 L ${x - 19} 28 M ${x - 16} 40 L ${x - 9} 28 M ${x - 9} 28 L ${x - 8} 23`, class: "dp-seil" }));
  rad.appendChild(svgEl("path", { d: `M ${x - 19} 27 L ${x - 15} 14 L ${x - 9} 23 M ${x - 15} 14 L ${x - 16} 40`, class: "dp-seil" }));
  rad.appendChild(svgEl("circle", { cx: (x - 14).toFixed(2), cy: 9, r: 4.5, class: "dp-koerper orange" }));
  svg.appendChild(rad);
  st.g.appendChild(svgEl("line", { x1: x.toFixed(2), x2: x.toFixed(2), y1: 48, y2: 80, class: "dp-mitte", "data-rolle": "ort" }));

  const d = diagramm(svg, { name: "zeit-weg", x0: 70, y0: 140, b: 470, h: 190, xmin: 0, xmax: 10, ymin: 0, ymax: 100, xSchritt: 1, ySchritt: 20, xStellen: 0, yStellen: 0, xName: "t in s", yName: "s in m" });
  linienzug(d, [[0, 0], [10, 10 * v]], { class: "dp-kurve blass", "data-rolle": "gerade-ganz" });
  if (t > 0) linienzug(d, [[0, 0], [t, s]], { class: "dp-kurve", "data-rolle": "gerade" });
  // Steigungsdreieck von t = 5 s bis 10 s: so lang, dass es auch bei 1 m/s noch zu sehen ist.
  linienzug(d, [[5, 5 * v], [10, 5 * v], [10, 10 * v]], { class: "dp-hilfe", "data-rolle": "dreieck" });
  d.g.appendChild(svgText(d.X(7.5), d.Y(5 * v) + 14, "5 s", { class: "dp-klein" }));
  d.g.appendChild(svgText(d.X(10) + 6, d.Y(7.5 * v) + 4, `${num(5 * v)} m`, { class: "dp-klein", "text-anchor": "start" }));
  punkt(d, t, s, "dp-punkt", { "data-rolle": "jetzt" });
  zeige("gf-mount", svg);
  setzeHtml("gf-bilanz",
    `s = v · t = ${num(v, 1)} m/s · ${num(t, 1)} s = <strong data-rolle="s">${num(s, 2)}</strong> m<br>` +
    `Steigungsdreieck: ${bruch(num(5 * v, 2) + " m", "5 s")} = <strong data-rolle="v">${num(v, 2)}</strong> m/s — so steil ist die Gerade überall<br>` +
    `${num(v, 1)} m/s = ${num(v, 1)} · 3,6 km/h = <strong data-rolle="kmh">${num(v * 3.6, 2)}</strong> km/h`);
  setzeText("gf-text", t === 0
    ? "Simone steht am Start. Zieh am Regler „Zeit t“."
    : `Nach ${num(t, 1)} s ist Simone ${num(s, 2)} m weit gefahren. In jeder Sekunde kommen ${num(v, 1)} m dazu — die Marken auf der Straße haben gleiche Abstände, und die Gerade im Diagramm ist überall gleich steil.`);
}

// ================= 2. Messungenauigkeiten =================

// Zehn gestoppte Zeiten für Petras 50-m-Lauf. Summe 80,0 s, Mittelwert 8,0 s, größte Abweichung 0,3 s.
const MESSUNGEN = [7.9, 8.2, 8.0, 7.7, 8.3, 8.1, 7.9, 8.0, 8.2, 7.7];
const LAUF = 50;
// Messwerte mit ihrer Zehntelstelle: „8,0 s“, nicht „8 s“ — gemessen wurde auf Zehntelsekunden.
const eins = (x) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x);

function renderMessfehler() {
  const n = reglerZahl("mf-n");
  setzeText("mf-n-anzeige", String(n));
  const werte = MESSUNGEN.slice(0, n);
  const summe = Math.round(werte.reduce((a, b) => a + b, 0) * 10) / 10;
  const mittel = summe / n, kl = Math.min(...werte), gr = Math.max(...werte);
  const u = Math.max(...werte.map((w) => Math.abs(w - mittel)));
  const svg = flaeche(600, 230, "Messreihe: Zeiten, Mittelwert und Streuung");
  const d = diagramm(svg, { name: "messreihe", x0: 50, y0: 40, b: 520, h: 130, xmin: 7.5, xmax: 8.5, ymin: 0, ymax: 3, xSchritt: 0.1, ySchritt: 1, xStellen: 1, yStellen: 0, xName: "t in s", yName: "Anzahl" });
  d.g.appendChild(svgEl("rect", { x: d.X(kl).toFixed(2), y: d.Y(3).toFixed(2), width: Math.max(0.01, d.X(gr) - d.X(kl)).toFixed(3), height: (d.Y(0) - d.Y(3)).toFixed(2), class: "dp-band", "data-rolle": "band" }));
  const schon = new Map();
  for (const w of werte) {
    const k = (schon.get(w) || 0) + 1;
    schon.set(w, k);
    punkt(d, w, k - 0.5, "dp-punkt mess", { "data-rolle": "messung", r: 7 });
  }
  linienzug(d, [[mittel, 0], [mittel, 3]], { class: "dp-mitte", "data-rolle": "mittel" });
  d.g.appendChild(svgText(d.X(mittel), d.Y(3) - 4, `t̄ ${zeichen(mittel, 3)} ${num(mittel, 3)} s`, { class: "dp-gruen-text" }));
  zeige("mf-mount", svg);
  const v = LAUF / mittel;
  setzeHtml("mf-bilanz",
    `Messwerte: ${werte.map((w) => eins(w)).join(" s; ")} s<br>` +
    `Summe = <strong data-rolle="summe">${eins(summe)}</strong> s &nbsp; t̄ = Summe : ${n} ${zeichen(mittel, 3)} <strong data-rolle="mittel">${num(mittel, 3)}</strong> s<br>` +
    `kleinster Wert ${eins(kl)} s, größter ${eins(gr)} s; größte Abweichung vom Mittelwert u ${zeichen(u, 3)} <strong data-rolle="u">${num(u, 3)}</strong> s<br>` +
    `v = 50 m : t̄ ${zeichen(v, 2)} <strong data-rolle="v">${zwei(v)}</strong> m/s, ` +
    `zwischen 50 m : ${eins(gr)} s ${zeichen(LAUF / gr, 2)} <strong data-rolle="vmin">${zwei(LAUF / gr)}</strong> m/s und 50 m : ${eins(kl)} s ${zeichen(LAUF / kl, 2)} <strong data-rolle="vmax">${zwei(LAUF / kl)}</strong> m/s`);
  setzeText("mf-text", n === 1
    ? "Eine einzige Messung: 7,9 s. Ob sie zu groß oder zu klein ist, kann niemand sagen. Nimm weitere Messungen dazu."
    : n < 10
      ? `Mit ${n} Messungen liegt der Mittelwert bei ${num(mittel, 3)} s. Jede weitere Messung verschiebt ihn nur noch wenig — zufällige Fehler nach oben und unten gleichen sich aus.`
      : "Alle zehn Messungen: t = (8,0 ± 0,3) s. Petra läuft im Mittel 6,25 m/s, sinnvoll gerundet v ≈ 6,3 m/s.");
}

// ================= 3. Durchschnitts- und Momentangeschwindigkeit =================

// Michaels Fahrt: 5 s anfahren (bis 15 m/s), 10 s gleichförmig, 5 s bremsen. Weg nach 20 s: 225 m.
export function sFahrt(t) {
  if (t <= 5) return 1.5 * t * t;
  if (t <= 15) return 37.5 + 15 * (t - 5);
  const u = t - 15;
  return 187.5 + 15 * u - 1.5 * u * u;
}
export const vFahrt = (t) => (t <= 5 ? 3 * t : t <= 15 ? 15 : 15 - 3 * (t - 15));
const ZEITSPANNEN = [5, 2, 1, 0.5, 0.2, 0.1];
const TACHO_MAX = 20;

function tachoZeiger(svg, cx, cy, r, v, klasse, rolle) {
  const w = (-120 + (240 * v) / TACHO_MAX) * (Math.PI / 180);
  svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: (cx + r * Math.sin(w)).toFixed(2), y2: (cy - r * Math.cos(w)).toFixed(2), class: klasse, "data-rolle": rolle }));
}

function renderMomentan() {
  const dt = ZEITSPANNEN[reglerZahl("mo-dt")];
  // Die Zeitspanne darf nicht über das Ende der Fahrt hinausreichen — der Regler wird dann zurückgesetzt.
  const t = begrenzt("mo-t", reglerZahl("mo-t"), 0, 20 - dt);
  setzeText("mo-t-anzeige", `${num(t, 1)} s`);
  setzeText("mo-dt-anzeige", `${num(dt, 1)} s`);
  const s1 = sFahrt(t), s2 = sFahrt(t + dt), ds = s2 - s1, vd = ds / dt, vt = vFahrt(t);
  const svg = flaeche(600, 330, "Durchschnittsgeschwindigkeit und Momentangeschwindigkeit");
  const d = diagramm(svg, { name: "fahrt", x0: 55, y0: 30, b: 360, h: 250, xmin: 0, xmax: 20, ymin: 0, ymax: 240, xSchritt: 2, ySchritt: 40, xStellen: 0, yStellen: 0, xName: "t in s", yName: "s in m" });
  linienzug(d, kurvePunkte(sFahrt, 0, 20, 200), { class: "dp-kurve", "data-rolle": "kurve" });
  // Die Strecke durch A und B wird nach beiden Seiten verlängert — bei Δt = 0,1 s wäre sie sonst kaum zu sehen.
  const tm = t + dt / 2, links = Math.max(0, tm - 3), rechts = Math.min(20, tm + 3);
  const gerade = (x) => s1 + vd * (x - t);
  d.g.appendChild(svgEl("line", { x1: d.X(links).toFixed(2), y1: d.Y(gerade(links)).toFixed(2), x2: d.X(rechts).toFixed(2), y2: d.Y(gerade(rechts)).toFixed(2), class: "dp-sekante", "data-rolle": "sekante" }));
  linienzug(d, [[t, s1], [t + dt, s1], [t + dt, s2]], { class: "dp-hilfe", "data-rolle": "dreieck" });
  punkt(d, t, s1, "dp-punkt orange", { "data-rolle": "a" });
  punkt(d, t + dt, s2, "dp-punkt orange", { "data-rolle": "b", r: 4 });
  // Tacho: 0 bis 20 m/s auf 240°. Grüner Zeiger: Momentangeschwindigkeit, orangefarbener: Durchschnitt in Δt.
  const cx = 505, cy = 150, r = 66;
  svg.appendChild(svgEl("circle", { cx, cy, r: r + 8, class: "dp-feld" }));
  for (let w = 0; w <= TACHO_MAX; w += 2) {
    const a = (-120 + (240 * w) / TACHO_MAX) * (Math.PI / 180);
    svg.appendChild(svgEl("line", { x1: (cx + r * Math.sin(a)).toFixed(2), y1: (cy - r * Math.cos(a)).toFixed(2), x2: (cx + (r - (w % 4 ? 5 : 9)) * Math.sin(a)).toFixed(2), y2: (cy - (r - (w % 4 ? 5 : 9)) * Math.cos(a)).toFixed(2), class: "dp-skala" }));
    if (w % 4 === 0) svg.appendChild(svgText(cx + (r - 20) * Math.sin(a), cy - (r - 20) * Math.cos(a) + 4, num(w), { class: "dp-klein" }));
  }
  tachoZeiger(svg, cx, cy, r - 6, vd, "dp-sekante", "zeiger-schnitt");
  tachoZeiger(svg, cx, cy, r - 6, vt, "dp-mitte", "zeiger");
  svg.appendChild(svgText(cx, cy + 34, "v in m/s", { class: "dp-klein" }));
  svg.appendChild(svgText(cx, cy + r + 26, `Tacho: ${num(vt, 2)} m/s`, { class: "dp-gruen-text" }));
  svg.appendChild(svgText(cx, cy + r + 42, `Durchschnitt: ${num(vd, 2)} m/s`, { class: "dp-orange-text" }));
  zeige("mo-mount", svg);
  setzeHtml("mo-bilanz",
    `s(${num(t, 1)} s) = <strong data-rolle="s1">${num(s1, 3)}</strong> m, s(${num(t + dt, 1)} s) = <strong data-rolle="s2">${num(s2, 3)}</strong> m<br>` +
    `Δs = ${num(s2, 3)} m − ${num(s1, 3)} m = <strong data-rolle="ds">${num(ds, 3)}</strong> m, Δt = ${num(dt, 1)} s<br>` +
    `Durchschnitt: v = ${bruch("Δs", "Δt")} = ${bruch(num(ds, 3) + " m", num(dt, 1) + " s")} ${zeichen(vd, 3)} <strong data-rolle="vd">${num(vd, 3)}</strong> m/s &nbsp; ` +
    `Tacho bei ${num(t, 1)} s: <strong data-rolle="vt">${num(vt, 2)}</strong> m/s`);
  const gleich = Math.abs(vd - vt) < 1e-9;
  setzeText("mo-text", `In den ${num(dt, 1)} s nach t = ${num(t, 1)} s kommt das Auto ${num(ds, 3)} m weit: im Durchschnitt ${num(vd, 3)} m/s. Der Tacho zeigt bei t = ${num(t, 1)} s ${num(vt, 2)} m/s.` +
    (gleich ? " Hier stimmen beide überein: In dieser Zeitspanne ändert sich die Geschwindigkeit nicht, die Kurve ist dort gerade."
      : dt > 0.15 ? " Mach Δt kleiner: Der Durchschnitt rückt an den Tachowert heran."
        : " Bei so kleinem Δt unterscheiden sich Durchschnitt und Tachowert kaum noch — das ist die Momentangeschwindigkeit."));
}

// ================= 4. Vektoren =================

const KAESTCHEN = 36;                   // Bildpunkte je m/s
const P = { x: 250, y: 250 };           // Anfang der Pfeilkette

// Ein Punkt neben der Mitte von A–B, `abstand` Bildpunkte weg von G.
function seitlich(ax, ay, bx, by, gx, gy, abstand) {
  const mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay) || 1;
  let nx = -(by - ay) / L, ny = (bx - ax) / L;
  if ((gx - mx) * nx + (gy - my) * ny > 0) { nx = -nx; ny = -ny; }
  return [mx + nx * abstand, my + ny * abstand + 4];
}

export function vektorSumme(vb, vf, grad) {
  const w = (grad * Math.PI) / 180;
  return { x: vf + vb * Math.cos(w), y: vb * Math.sin(w) };
}

function renderVektoren() {
  const vb = reglerZahl("ve-vb"), vf = reglerZahl("ve-vf"), grad = reglerZahl("ve-w");
  setzeText("ve-vb-anzeige", `${num(vb, 1)} m/s`);
  setzeText("ve-vf-anzeige", `${num(vf, 1)} m/s`);
  setzeText("ve-w-anzeige", `${grad}°`);
  const svg = flaeche(600, 310, "Geschwindigkeiten als Pfeile zusammensetzen");
  svg.appendChild(svgEl("rect", { x: 20, y: 20, width: 560, height: 280, class: "dp-wasser" }));
  for (let i = -6; i <= 9; i++) svg.appendChild(svgEl("line", { x1: P.x + i * KAESTCHEN, x2: P.x + i * KAESTCHEN, y1: P.y - 6 * KAESTCHEN, y2: P.y + KAESTCHEN, class: "dp-gitter" }));
  for (let j = -6; j <= 1; j++) svg.appendChild(svgEl("line", { x1: P.x - 6 * KAESTCHEN, x2: P.x + 9 * KAESTCHEN, y1: P.y + j * KAESTCHEN, y2: P.y + j * KAESTCHEN, class: "dp-gitter" }));
  svg.appendChild(svgText(36, 292, "1 Kästchen ≙ 1 m/s · Strömung →", { class: "dp-klein", "text-anchor": "start" }));
  const w = (grad * Math.PI) / 180;
  // Liegen alle Pfeile auf einer Linie (0° und 180°), steht die Kette über dem Ergebnispfeil: v_F 20 Bildpunkte, v_B
  // 40 Bildpunkte höher, mit einer gestrichelten Verbindung — sonst verdeckten sich die drei Pfeile gegenseitig.
  const kette = grad === 0 || grad === 180;
  const yF = kette ? P.y - 20 : P.y, yB = kette ? P.y - 40 : P.y;
  const F = { x: P.x + vf * KAESTCHEN, y: yF }, B0 = { x: F.x, y: yB };
  const E = { x: B0.x + vb * KAESTCHEN * Math.cos(w), y: B0.y - vb * KAESTCHEN * Math.sin(w) };
  const Ev = { x: E.x, y: P.y + (E.y - yB) };
  pfeil(svg, P.x, yF, F.x, F.y, "orange", { "data-rolle": "vf" });
  if (kette) svg.appendChild(svgEl("line", { x1: F.x, y1: yF, x2: B0.x, y2: yB, class: "dp-hilfe" }));
  pfeil(svg, B0.x, B0.y, E.x, E.y, "blau", { "data-rolle": "vb" });
  pfeil(svg, P.x, P.y, Ev.x, Ev.y, "gruen", { "data-rolle": "v" });
  const sum = vektorSumme(vb, vf, grad), v = Math.hypot(sum.x, sum.y);
  // Namen neben die Pfeilmitten, auf die Seite, auf der die dritte Ecke des Dreiecks NICHT liegt — sonst kreuzten
  // sie den anderen Pfeil. In der Kette stehen sie an den Enden, v darunter.
  const name = ([x, y], haupt, index, klasse, anker = "middle") => {
    const t = svgText(x, y, haupt, { class: klasse, "text-anchor": anker }), ts = svgEl("tspan", { dy: 3, "font-size": 9 });
    ts.textContent = index;
    t.appendChild(ts);
    svg.appendChild(t);
  };
  if (kette) {
    name([P.x - 8, yF + 4], "v", "F", "dp-orange-text", "end");
    name(grad === 0 ? [E.x + 8, yB + 4] : [E.x - 8, yB + 4], "v", "B", "dp-blau-text", grad === 0 ? "start" : "end");
    if (v > 0.2) svg.appendChild(svgText((P.x + Ev.x) / 2, P.y + 20, "v", { class: "dp-gruen-text" }));
  } else {
    name(seitlich(P.x, P.y, F.x, F.y, E.x, E.y, 14), "v", "F", "dp-orange-text");
    name(seitlich(F.x, F.y, E.x, E.y, P.x, P.y, 14), "v", "B", "dp-blau-text");
    const pv = seitlich(P.x, P.y, E.x, E.y, F.x, F.y, 14);
    svg.appendChild(svgText(pv[0], pv[1], "v", { class: "dp-gruen-text" }));
  }
  zeige("ve-mount", svg);
  let zeile;
  if (grad === 0) zeile = `gleiche Richtung: v = v<sub>B</sub> + v<sub>F</sub> = ${num(vb, 1)} m/s + ${num(vf, 1)} m/s = <strong data-rolle="v">${num(v, 1)}</strong> m/s, flussabwärts`;
  else if (grad === 180) zeile = `entgegengesetzt: v = ${vb >= vf ? `v<sub>B</sub> − v<sub>F</sub> = ${num(vb, 1)} m/s − ${num(vf, 1)} m/s` : `v<sub>F</sub> − v<sub>B</sub> = ${num(vf, 1)} m/s − ${num(vb, 1)} m/s`} = <strong data-rolle="v">${num(v, 1)}</strong> m/s` +
    (vb > vf ? ", gegen die Strömung" : vb < vf ? ", flussabwärts — das Boot treibt trotz Rudern ab" : " — das Boot steht gegenüber dem Ufer still");
  else zeile = `Ergebnispfeil gemessen: etwa <strong data-rolle="v">${num(v, 1)}</strong> Kästchen, also v ≈ ${num(v, 1)} m/s — weniger als ${num(vb + vf, 1)} m/s, mehr als ${num(Math.abs(vb - vf), 1)} m/s`;
  setzeHtml("ve-bilanz", `v<sub>F</sub> = <strong data-rolle="vf">${num(vf, 1)}</strong> m/s, v<sub>B</sub> = <strong data-rolle="vb">${num(vb, 1)}</strong> m/s, Bug um ${grad}° aus der Strömungsrichtung gedreht<br>${zeile}`);
  setzeText("ve-text", grad === 0 ? "Johannes rudert mit der Strömung: Die Pfeile zeigen in dieselbe Richtung, ihre Längen addieren sich."
    : grad === 180 ? "Johannes rudert gegen die Strömung: Die Pfeile zeigen in entgegengesetzte Richtungen, der kürzere wird vom längeren abgezogen."
      : grad === 90 ? "Johannes rudert quer zum Fluss: Das Boot kommt zum anderen Ufer, treibt aber dabei flussabwärts. Der grüne Pfeil zeigt schräg."
        : "Der grüne Pfeil reicht vom Anfang des ersten bis zur Spitze des zweiten Pfeils — seine Länge misst man in Kästchen.");
}

// ================= 5. Gleichmäßig beschleunigte Bewegung =================

function renderBeschleunigung() {
  const a = reglerZahl("be-a"), t = reglerZahl("be-t"), v = a * t, s = 0.5 * a * t * t;
  setzeText("be-a-anzeige", `${num(a, 1)} m/s²`);
  setzeText("be-t-anzeige", `${num(t, 1)} s`);
  const svg = flaeche(600, 370, "Gleichmäßig beschleunigte Bewegung: Straße, Zeit-Geschwindigkeit- und Zeit-Weg-Diagramm");
  svg.appendChild(svgEl("rect", { x: 30, y: 44, width: 540, height: 22, class: "dp-strasse" }));
  const st = strecke(svg, "strasse", { x0: 40, x1: 560, y: 66, bis: 80, schritt: 10, beschriftung: 20, einheit: "m" });
  for (let k = 0; k <= Math.floor(t + 1e-9); k++) {
    st.g.appendChild(svgEl("circle", { cx: st.X(0.5 * a * k * k).toFixed(2), cy: 55, r: 3.5, class: "dp-spur", "data-rolle": "spur", "data-t": String(k) }));
  }
  wagen(svg, st.X(s) - 30, 44, 30, 12, "dp-koerper orange");
  st.g.appendChild(svgEl("line", { x1: st.X(s).toFixed(2), x2: st.X(s).toFixed(2), y1: 22, y2: 70, class: "dp-mitte", "data-rolle": "ort" }));

  const dv = diagramm(svg, { name: "zeit-geschwindigkeit", x0: 50, y0: 124, b: 220, h: 200, xmin: 0, xmax: 6, ymin: 0, ymax: 25, xSchritt: 1, ySchritt: 5, xStellen: 0, yStellen: 0, xName: "t in s", yName: "v in m/s" });
  linienzug(dv, [[0, 0], [6, 6 * a]], { class: "dp-kurve blass", "data-rolle": "gerade-ganz" });
  if (t > 0) {
    flaecheUnter(dv, [[0, 0], [t, v]], { class: "dp-flaeche", "data-rolle": "flaeche" });
    linienzug(dv, [[0, 0], [t, v]], { class: "dp-kurve", "data-rolle": "gerade" });
  }
  // Der Flächeninhalt steht im Dreieck, sobald es breit genug ist; sonst wäre die Schrift breiter als das Dreieck.
  if (t >= 2 && v >= 4) dv.g.appendChild(svgText(dv.X((2 * t) / 3), dv.Y(v / 4) + 4, `${num(s, 2)} m`, { class: "dp-gruen-text" }));
  punkt(dv, t, v, "dp-punkt", { "data-rolle": "jetzt" });

  const ds = diagramm(svg, { name: "zeit-weg", x0: 350, y0: 124, b: 220, h: 200, xmin: 0, xmax: 6, ymin: 0, ymax: 80, xSchritt: 1, ySchritt: 10, xStellen: 0, yStellen: 0, xName: "t in s", yName: "s in m" });
  linienzug(ds, kurvePunkte((x) => 0.5 * a * x * x, 0, 6, 120), { class: "dp-kurve blass", "data-rolle": "kurve-ganz" });
  if (t > 0) linienzug(ds, kurvePunkte((x) => 0.5 * a * x * x, 0, t, 80), { class: "dp-kurve", "data-rolle": "kurve" });
  punkt(ds, t, s, "dp-punkt", { "data-rolle": "jetzt" });
  zeige("be-mount", svg);

  const ganze = Math.floor(t + 1e-9);
  const abschnitte = Array.from({ length: ganze }, (_, i) => 0.5 * a * (2 * i + 1));
  setzeHtml("be-bilanz",
    `v = a · t = ${num(a, 1)} m/s² · ${num(t, 1)} s = <strong data-rolle="v">${num(v, 2)}</strong> m/s<br>` +
    `s = Fläche des Dreiecks = ½ · v · t = ½ · ${num(v, 2)} m/s · ${num(t, 1)} s = <strong data-rolle="s">${num(s, 3)}</strong> m<br>` +
    `zur Probe: s = ½ · a · t² = ½ · ${num(a, 1)} m/s² · (${num(t, 1)} s)² = ${num(s, 3)} m` +
    (ganze ? `<br>Weg in den einzelnen Sekunden: <span data-rolle="abschnitte">${abschnitte.map((x) => num(x, 2) + " m").join("; ")}</span>` : ""));
  setzeText("be-text", t === 0
    ? "Das Auto steht an der Ampel. Zieh am Regler „Zeit t“."
    : `Nach ${num(t, 1)} s ist das Auto ${num(v, 2)} m/s schnell und ${num(s, 2)} m weit gekommen.` +
      (ganze >= 2 ? ` In jeder Sekunde kommt es ${num(a, 1)} m weiter als in der vorigen — die Marken auf der Straße rücken auseinander, die Kurve rechts wird immer steiler.` : ""));
}

// ================= 6. Videoanalyse (optional) =================

// Die Kugel rollt mit a = 1,2 m/s²: Ort in Bild k (bei t = 0,1 · k s) ist 0,6 · k² cm.
export const sVideo = (k) => 0.6 * k * k;

function renderVideo() {
  const k = reglerZahl("va-k");
  setzeText("va-k-anzeige", `${k} (t = ${num(0.1 * k, 1)} s)`);
  const svg = flaeche(600, 330, "Videoanalyse: Orte der Kugel und Zeit-Geschwindigkeit-Diagramm");
  svg.appendChild(svgEl("rect", { x: 30, y: 30, width: 540, height: 12, class: "dp-strasse" }));
  const st = strecke(svg, "rinne", { x0: 40, x1: 560, y: 42, bis: 60, schritt: 5, beschriftung: 10, einheit: "cm" });
  for (let i = 0; i <= k; i++) {
    const x = st.X(sVideo(i));
    st.g.appendChild(svgEl("circle", { cx: x.toFixed(2), cy: 22, r: i === k ? 7 : 5, class: i === k ? "dp-punkt blau" : "dp-spur", "data-rolle": "bild", "data-k": String(i) }));
    // Die Nummer nur, wo Platz ist: Bild 1 liegt 0,6 cm hinter Bild 0, die Zahlen lägen übereinander.
    if (i !== 1) svg.appendChild(svgText(x, 10, String(i), { class: "dp-klein" }));
  }
  const d = diagramm(svg, { name: "video", x0: 60, y0: 104, b: 490, h: 170, xmin: 0, xmax: 1, ymin: 0, ymax: 1.4, xSchritt: 0.1, ySchritt: 0.2, xStellen: 1, yStellen: 1, xName: "t in s", yName: "v in m/s" });
  if (k >= 2) linienzug(d, [[0, 0], [1, 1.2]], { class: "dp-kurve blass", "data-rolle": "gerade" });
  for (let i = 1; i <= k; i++) punkt(d, 0.1 * i - 0.05, (sVideo(i) - sVideo(i - 1)) / 10, "dp-punkt blau", { "data-rolle": "v" });
  zeige("va-mount", svg);
  const zeilen = Array.from({ length: k + 1 }, (_, i) => `<tr><td>${i}</td><td>${eins(0.1 * i)}</td><td>${eins(sVideo(i))}</td><td>${i ? eins(sVideo(i) - sVideo(i - 1)) : "—"}</td><td>${i ? zwei((sVideo(i) - sVideo(i - 1)) / 10) : "—"}</td></tr>`).join("");
  let html = `<table class="dp-tabelle"><tr><th>Bild</th><th>t in s</th><th>s in cm</th><th>Δs in cm</th><th>v in m/s</th></tr>${zeilen}</table>`;
  if (k >= 1) {
    const ds = sVideo(k) - sVideo(k - 1), v = ds / 10;
    html += `Bild ${k}: s = <strong data-rolle="s">${num(sVideo(k), 1)}</strong> cm; seit Bild ${k - 1}: Δs = <strong data-rolle="ds">${num(ds, 1)}</strong> cm, v ≈ ${num(ds, 1)} cm : 0,1 s = <strong data-rolle="v">${num(v, 2)}</strong> m/s`;
    if (k >= 2) {
      const dv = v - (sVideo(k - 1) - sVideo(k - 2)) / 10;
      html += `<br>Zunahme gegenüber dem vorigen Bildabstand: ${num(dv, 2)} m/s in 0,1 s, also a ≈ ${num(dv, 2)} m/s : 0,1 s = <strong data-rolle="a">${num(dv / 0.1, 1)}</strong> m/s²`;
    }
  }
  setzeHtml("va-bilanz", html);
  setzeText("va-text", k === 0
    ? "Bild 0: Die Kugel liegt am Start. Geh zum nächsten Bild."
    : k === 1 ? "Bild 1: In den ersten 0,1 s kommt die Kugel nur 0,6 cm weit."
      : `Bis Bild ${k}: Jeder Bildabstand ist 1,2 cm länger als der vorige — die Geschwindigkeit nimmt je 0,1 s um 0,12 m/s zu, die Punkte im Diagramm liegen auf einer Geraden.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-gleichfoermig": {
    q: "Ein Schwimmer legt 50 m gleichförmig in 40 s zurück. Wie groß ist seine Geschwindigkeit?",
    options: ["0,8 m/s", "2000 m/s", "1,25 m/s", "1,25 km/h"],
    correct: 2,
    explain: "v = s : t = 50 m : 40 s = 1,25 m/s, das sind 1,25 · 3,6 = 4,5 km/h. 0,8 m/s entsteht, wenn man t : s rechnet, 2000 m/s mit s · t; „1,25 km/h“ vergisst das Umrechnen.",
  },
  "quiz-messfehler": {
    q: "Fünf Messungen einer Fallzeit: 2,1 s; 2,4 s; 2,2 s; 2,5 s; 2,3 s. Welches Ergebnis ist richtig angegeben?",
    options: ["(2,3 ± 0,2) s", "(2,3 ± 0,4) s", "(11,5 ± 0,2) s", "(2,5 ± 0,2) s"],
    correct: 0,
    explain: "t̄ = 11,5 s : 5 = 2,3 s. Die größte Abweichung vom Mittelwert ist 0,2 s (bei 2,1 s und 2,5 s). 0,4 s ist der Abstand zwischen kleinstem und größtem Wert, 11,5 s die Summe, 2,5 s der größte Messwert.",
  },
  "quiz-momentan": {
    q: "Thomas fährt mit dem Rad 12 km in 30 min und danach 12 km in 20 min. Wie groß ist seine Durchschnittsgeschwindigkeit auf der ganzen Strecke?",
    options: ["30 km/h", "24 km/h", "36 km/h", "28,8 km/h"],
    correct: 3,
    explain: "24 km in 50 min: v = 24 km : (50/60 h) = 28,8 km/h. 30 km/h ist der Mittelwert aus 24 km/h und 36 km/h — Thomas ist aber länger langsam gefahren als schnell, deshalb liegt der Durchschnitt näher bei 24 km/h.",
  },
  "quiz-vektoren": {
    q: "Ein Fahrgast geht im fahrenden Zug mit 1,5 m/s nach hinten. Der Zug fährt mit 30 m/s. Wie schnell bewegt sich der Fahrgast gegenüber dem Bahnsteig?",
    options: ["31,5 m/s", "28,5 m/s", "30 m/s", "1,5 m/s"],
    correct: 1,
    explain: "Die Pfeile zeigen in entgegengesetzte Richtungen: v = 30 m/s − 1,5 m/s = 28,5 m/s in Fahrtrichtung. 31,5 m/s gälte, wenn er nach vorn ginge; 1,5 m/s ist seine Geschwindigkeit gegenüber dem Zug.",
  },
  "quiz-beschleunigung": {
    q: "Ein Motorrad beschleunigt aus dem Stand gleichmäßig und ist nach 4 s 20 m/s schnell. Wie weit ist es in diesen 4 s gekommen?",
    options: ["80 m", "40 m", "5 m", "20 m"],
    correct: 1,
    explain: "s = ½ · v · t = ½ · 20 m/s · 4 s = 40 m — die Dreiecksfläche unter der Geraden. 80 m wären es, wenn es die ganze Zeit 20 m/s schnell gewesen wäre (Rechteck statt Dreieck). 5 m/s² ist die Beschleunigung, kein Weg.",
  },
  "quiz-videoanalyse": {
    q: "Von Bild zu Bild (je 0,1 s) kommt ein Wagen 3 cm, dann 5 cm, dann 7 cm, dann 9 cm weit. Wie bewegt er sich?",
    options: ["gleichmäßig beschleunigt", "gleichförmig", "gleichmäßig gebremst", "erst schneller, dann wieder langsamer"],
    correct: 0,
    explain: "Die Abstände wachsen jedes Mal um 2 cm: Die Geschwindigkeit nimmt je 0,1 s um 0,2 m/s zu (0,3 m/s, 0,5 m/s, …) — gleichmäßig beschleunigt mit a ≈ 0,2 m/s : 0,1 s = 2 m/s². Gleichförmig wären gleiche Abstände.",
  },
};

// ================= Start =================

const REGLER = [
  [["gf-v", "gf-t"], renderGleichfoermig],
  [["mf-n"], renderMessfehler],
  [["mo-t", "mo-dt"], renderMomentan],
  [["ve-vb", "ve-vf", "ve-w"], renderVektoren],
  [["be-a", "be-t"], renderBeschleunigung],
  [["va-k"], renderVideo],
];
for (const [ids, render] of REGLER) {
  ids.forEach((id) => document.getElementById(id).addEventListener("input", render));
  render();
}
mountQuizze(QUIZZE);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
