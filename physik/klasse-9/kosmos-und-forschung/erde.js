// Seite 1 „Die Erde – ein Planet im Sonnensystem“ der Einheit „Kosmos und Forschung“ (Physik, Klasse 9; TF 7, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Tag und Jahr: Drehung in 24 h, Umlauf in 365,25 d, Abstand 1 AE, Lichtlaufzeit; die Bahn ist fast ein Kreis
//   2. Jahreszeiten: schräge Achse mit fester Richtung, heller Anteil eines Breitenkreises = Taglänge. Der Anteil wird am Bild
//      abgelesen (die Formel dafür braucht den Kosinus aus Klasse 10); die Seite nennt deshalb nur den Anteil in Prozent.
//   3. Einstrahlung: Mittagshöhe = 90° − (φ − δ), dasselbe Bündel auf mehr Boden. Die Länge des Flecks ist „gemessen“ (Sinus: Kl. 10)
//   4. Mondphasen: beleuchtete Hälfte und Blickrichtung, 29,5 d
//   5. Finsternisse: Kernschatten über den Strahlensatz (Mathematik, Klasse 9), Bahnneigung als Grund, warum nicht jeden Monat
// Die Übungsaufgaben stehen in erde-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, bruch, pfeil, grad, AE, JAHR, C_KMS, D_SONNE, D_ERDE, D_MOND } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./erde-aufgaben.js?v=1";

const himmel = (svg, x, y, b, h) => svg.appendChild(svgEl("rect", { x, y, width: b, height: h, rx: 8, class: "kf-himmel" }));
const F = (x) => Number(x).toFixed(2);

// ================= 1. Tag und Jahr =================

export const V_BAHN = 29.8;          // km/s, mittlere Bahngeschwindigkeit
export const EXZ = 0.0167;           // Exzentrizität der Erdbahn: sonnennächster Punkt am 3. Januar
const MONATE = [["Januar", 31], ["Februar", 28], ["März", 31], ["April", 30], ["Mai", 31], ["Juni", 30], ["Juli", 31], ["August", 31], ["September", 30], ["Oktober", 31], ["November", 30], ["Dezember", 31]];
export function datum(n) {           // n Tage nach dem 1. Januar
  let t = Math.min(364, Math.floor(n));
  for (const [name, laenge] of MONATE) { if (t < laenge) return `${t + 1}. ${name}`; t -= laenge; }
  return "31. Dezember";
}
// Winkel seit dem sonnennächsten Punkt und Abstand in Millionen km: Die Mittelpunktsgleichung genügt bei dieser kleinen Exzentrizität
// auf ein Hundertstel Grad.
export function erdbahn(n) {
  const M = (2 * Math.PI * (n - 2)) / JAHR, nu = M + 2 * EXZ * Math.sin(M) + 1.25 * EXZ * EXZ * Math.sin(2 * M);
  return { nu, r: (AE * (1 - EXZ * EXZ)) / (1 + EXZ * Math.cos(nu)) };
}

function renderUmlauf() {
  const n = reglerZahl("um-n"), uhr = reglerZahl("um-h");
  setzeText("um-n-anzeige", datum(n));
  setzeText("um-h-anzeige", `${uhr} Uhr`);
  const svg = flaeche(600, 320, "Die Erde auf ihrer Bahn und ihre Drehung");
  himmel(svg, 4, 4, 336, 312); himmel(svg, 348, 4, 248, 312);
  // Links die Bahn von oben (Blick auf den Nordpol), 115 Bildpunkte je AE; die Körper sind viel zu groß gezeichnet.
  const SX = 172, SY = 162, P = 115 / AE;
  const ort = (k) => { const b = erdbahn(k); return [SX + b.r * P * Math.cos(b.nu), SY - b.r * P * Math.sin(b.nu)]; };
  const zug = (a, b, m) => Array.from({ length: m + 1 }, (_, i) => ort(a + ((b - a) * i) / m)).map(([x, y], i) => `${i ? "L" : "M"} ${F(x)} ${F(y)}`).join(" ");
  svg.appendChild(svgEl("path", { d: zug(0, JAHR, 180) + " Z", class: "kf-h-linie", "data-rolle": "bahn" }));
  if (n > 0) svg.appendChild(svgEl("path", { d: zug(0, n, 120), class: "kf-h-spur", "data-rolle": "weg" }));
  let t0 = 0;
  MONATE.forEach(([name, laenge]) => {
    const [x, y] = ort(t0), dx = x - SX, dy = y - SY, L = Math.hypot(dx, dy);
    svg.appendChild(svgEl("line", { x1: F(x - (dx / L) * 4), y1: F(y - (dy / L) * 4), x2: F(x + (dx / L) * 4), y2: F(y + (dy / L) * 4), class: "kf-h-linie" }));
    svg.appendChild(svgText(x + (dx / L) * 23, y + (dy / L) * 23 + 4, name.slice(0, 3), { class: "kf-h-klein" }));
    t0 += laenge;
  });
  const [ex, ey] = ort(n), b = erdbahn(n);
  svg.appendChild(svgEl("line", { x1: SX, y1: SY, x2: F(ex), y2: F(ey), class: "kf-h-hilfe", "data-rolle": "abstand" }));
  svg.appendChild(svgEl("circle", { cx: SX, cy: SY, r: 15, class: "kf-sonne", "data-rolle": "sonne" }));
  svg.appendChild(svgText(SX, SY + 31, "Sonne", { class: "kf-h-klein" }));
  svg.appendChild(svgEl("circle", { cx: F(ex), cy: F(ey), r: 7, class: "kf-erde", "data-rolle": "erde" }));
  svg.appendChild(svgText(14, 22, "Bahn von oben gesehen", { class: "kf-h-text", "text-anchor": "start" }));
  // Rechts die Erde von oben: Sonnenlicht von links, Drehung gegen den Uhrzeigersinn. Um 12 Uhr zeigt der Ort zur Sonne.
  const MX = 478, MY = 168, R = 78, w = grad(180 + 15 * (uhr - 12));
  svg.appendChild(svgEl("path", { d: `M ${MX} ${MY - R} A ${R} ${R} 0 0 0 ${MX} ${MY + R} Z`, class: "kf-tag" }));
  svg.appendChild(svgEl("path", { d: `M ${MX} ${MY - R} A ${R} ${R} 0 0 1 ${MX} ${MY + R} Z`, class: "kf-nacht" }));
  svg.appendChild(svgEl("circle", { cx: MX, cy: MY, r: R, class: "kf-mond-rand" }));
  for (const y of [-50, 0, 50]) pfeil(svg, 358, MY + y, 392, MY + y, "licht");
  svg.appendChild(svgEl("circle", { cx: MX, cy: MY, r: 3, class: "kf-h-punkt orange" }));
  svg.appendChild(svgText(MX, MY + 17, "Nordpol", { class: "kf-h-klein" }));
  const ox = MX + 0.64 * R * Math.cos(w), oy = MY - 0.64 * R * Math.sin(w);
  svg.appendChild(svgEl("circle", { cx: MX, cy: MY, r: F(0.64 * R), class: "kf-h-hilfe" }));
  svg.appendChild(svgEl("circle", { cx: F(ox), cy: F(oy), r: 6, class: "kf-h-punkt", "data-rolle": "mainz" }));
  svg.appendChild(svgText(MX, 22, "Drehung von oben gesehen", { class: "kf-h-text" }));
  svg.appendChild(svgText(MX, 300, `Mainz (grün): ${uhr} Uhr`, { class: "kf-h-text" }));
  // Der Drehsinn als Bogen mit Spitze am Rand.
  svg.appendChild(svgEl("path", { d: `M ${F(MX + 92 * Math.cos(grad(50)))} ${F(MY - 92 * Math.sin(grad(50)))} A 92 92 0 0 0 ${F(MX + 92 * Math.cos(grad(100)))} ${F(MY - 92 * Math.sin(grad(100)))}`, class: "kf-h-linie" }));
  const sx = MX + 92 * Math.cos(grad(100)), sy = MY - 92 * Math.sin(grad(100));
  svg.appendChild(svgEl("path", { d: `M ${F(sx - 8)} ${F(sy + 2)} L ${F(sx + 3)} ${F(sy - 5)} L ${F(sx + 3)} ${F(sy + 6)} Z`, class: "kf-h-punkt orange" }));
  zeige("um-mount", svg);
  const r1 = runde(b.r, 1), sek = (r1 * 1e6) / C_KMS, weg = (V_BAHN * 86400 * n) / 1e6;
  setzeHtml("um-bilanz",
    `Abstand Erde–Sonne: <strong data-rolle="r">${num(r1, 1)}</strong> Millionen km. Das Licht braucht dafür ${num(r1 * 1e6)} km : ${num(C_KMS)} km/s ≈ <strong data-rolle="licht">${num(sek, 0)}</strong> s, gut ${Math.floor(sek / 60)} Minuten<br>` +
    `Weg seit dem 1. Januar: ${num(V_BAHN, 1)} km/s · ${n} · 86.400 s ${zeichen(weg, 1)} <strong data-rolle="weg">${num(weg, 1)}</strong> Millionen km`);
  const hell = uhr > 6 && uhr < 18;
  setzeText("um-text", `${uhr === 6 || uhr === 18 ? "Mainz liegt gerade auf der Grenze zwischen Tag und Nacht: Die Sonne geht " + (uhr === 6 ? "auf." : "unter.") : hell ? "Mainz liegt auf der Tagseite." : "Mainz liegt auf der Nachtseite."} In einem Tag dreht sich die Erde einmal; auf ihrer Bahn kommt sie dabei um ungefähr 1° weiter. Die schräge Lage der Achse kommt erst in Abschnitt 2 dazu — hier sind Tag und Nacht gleich lang.`);
}

// ================= 2. Jahreszeiten =================

export const NEIGUNG = 23.4;
// Zwölf Tage im Abstand von 30° auf der Bahn: Datum und Winkel seit dem Frühlingsanfang.
export const TAGE = [["20. Januar", 300], ["19. Februar", 330], ["21. März", 0], ["20. April", 30], ["21. Mai", 60], ["21. Juni", 90], ["23. Juli", 120], ["23. August", 150], ["23. September", 180], ["23. Oktober", 210], ["22. November", 240], ["21. Dezember", 270]];
// δ: der Breitenkreis, über dem die Sonne mittags senkrecht steht, auf Zehntelgrad — damit rechnen auch Abschnitt 3 und die Aufgaben.
export const delta = (winkel) => runde((Math.asin(Math.sin(grad(NEIGUNG)) * Math.sin(grad(winkel))) * 180) / Math.PI, 1);
// Anteil eines Breitenkreises im Licht.
export function hellerAnteil(phi, d) {
  const x = -Math.tan(grad(phi)) * Math.tan(grad(d));
  return x <= -1 ? 1 : x >= 1 ? 0 : Math.acos(x) / Math.PI;
}
const breite = (phi) => (phi === 0 ? "Äquator" : `${Math.abs(phi)}° ${phi > 0 ? "Nord" : "Süd"}`);

function renderJahreszeiten() {
  const [tag, winkel] = TAGE[reglerZahl("jz-m")], phi = reglerZahl("jz-b"), d = delta(winkel);
  setzeText("jz-m-anzeige", tag);
  setzeText("jz-b-anzeige", breite(phi) + (phi === 50 ? " (Mainz)" : ""));
  const svg = flaeche(600, 300, "Jahreszeiten: Bahn, beleuchtete Erde und Breitenkreis");
  himmel(svg, 4, 4, 210, 292); himmel(svg, 220, 4, 376, 292);
  // Links die Bahn von oben. Die Achse zeigt immer in dieselbe Richtung (hier nach oben); im Juni neigt sich der Nordpol zur Sonne.
  const BX = 109, BY = 156, B = 72;
  svg.appendChild(svgEl("circle", { cx: BX, cy: BY, r: B, class: "kf-h-linie" }));
  svg.appendChild(svgEl("circle", { cx: BX, cy: BY, r: 13, class: "kf-sonne" }));
  TAGE.forEach(([, wk], i) => {
    const a = grad(wk + 180), x = BX + B * Math.cos(a), y = BY - B * Math.sin(a), jetzt = wk === winkel;
    svg.appendChild(svgEl("line", { x1: F(x), y1: F(y + (jetzt ? 15 : 8)), x2: F(x), y2: F(y - (jetzt ? 17 : 9)), class: "kf-h-achse", "stroke-opacity": jetzt ? 1 : 0.35, "data-rolle": jetzt ? "achse-jetzt" : "achse" }));
    svg.appendChild(svgEl("circle", { cx: F(x), cy: F(y), r: jetzt ? 8 : 4, class: "kf-erde", "fill-opacity": jetzt ? 1 : 0.5, "data-rolle": jetzt ? "erde-jetzt" : "erde" }));
    // März und September stehen innen neben der Bahn: Außen wäre die Schrift am Rand des Feldes abgeschnitten.
    if (i % 3 === 2) svg.appendChild(svgText(BX + (B - 33) * Math.cos(a), BY - (B + 34) * Math.sin(a) + 4, tag === TAGE[i][0] ? "jetzt" : TAGE[i][0].replace(/(\d+\. \w{3})\w+/, "$1"), { class: "kf-h-klein" }));
  });
  svg.appendChild(svgText(14, 22, "Bahn von oben", { class: "kf-h-text", "text-anchor": "start" }));
  // Mitte: die Erde von der Seite, so gedreht, dass die Achse in der Zeichenebene liegt; Sonnenlicht von links.
  const MX = 352, MY = 154, R = 84, s = Math.sin(grad(d)), c = Math.cos(grad(d));
  svg.appendChild(svgEl("path", { d: `M ${MX} ${MY - R} A ${R} ${R} 0 0 0 ${MX} ${MY + R} Z`, class: "kf-tag" }));
  svg.appendChild(svgEl("path", { d: `M ${MX} ${MY - R} A ${R} ${R} 0 0 1 ${MX} ${MY + R} Z`, class: "kf-nacht" }));
  svg.appendChild(svgEl("circle", { cx: MX, cy: MY, r: R, class: "kf-mond-rand", "data-rolle": "erdkugel" }));
  for (const y of [-56, 0, 56]) pfeil(svg, 228, MY + y, 260, MY + y, "licht");
  const welt = (l, q) => [MX + R * (-s * l - c * q), MY - R * (c * l - s * q)];   // l entlang der Achse, q quer zur Achse zur Sonne hin
  const strich = (p, q, attrs) => svg.appendChild(svgEl("line", Object.assign({ x1: F(p[0]), y1: F(p[1]), x2: F(q[0]), y2: F(q[1]) }, attrs)));
  strich(welt(-1.25, 0), welt(1.25, 0), { class: "kf-h-achse", "data-rolle": "achse-seite" });
  strich(welt(0, -1), welt(0, 1), { class: "kf-h-hilfe" });
  const l = Math.sin(grad(phi)), q = Math.cos(grad(phi)), a = hellerAnteil(phi, d), q0 = Math.cos(a * Math.PI) * q;
  if (a > 0) strich(welt(l, q), welt(l, q0), { class: "kf-h-tagbogen", "data-rolle": "hell-seite" });
  if (a < 1) strich(welt(l, q0), welt(l, -q), { class: "kf-h-nachtbogen", "data-rolle": "dunkel-seite" });
  const np = welt(1.38, 0);
  svg.appendChild(svgText(np[0], np[1] + 4, "N", { class: "kf-h-stark" }));
  svg.appendChild(svgText(352, 22, "Erde von der Seite, Sonne links", { class: "kf-h-text" }));
  // Rechts der gewählte Breitenkreis von oben: gelb im Licht, grau im Schatten; 24 Striche für 24 Stunden.
  const KX = 525, KY = 160, K = 48, H = a * Math.PI;
  const bogen = (von, bis, attrs) => {
    const p = (w) => [KX - K * Math.cos(w), KY + K * Math.sin(w)];   // w = 0 zeigt zur Sonne (links)
    if (bis - von > 2 * Math.PI - 1e-6) { svg.appendChild(svgEl("circle", Object.assign({ cx: KX, cy: KY, r: K }, attrs))); return; }
    const [x1, y1] = p(von), [x2, y2] = p(bis);
    svg.appendChild(svgEl("path", Object.assign({ d: `M ${F(x1)} ${F(y1)} A ${K} ${K} 0 ${bis - von > Math.PI ? 1 : 0} 0 ${F(x2)} ${F(y2)}` }, attrs)));
  };
  if (a > 0) bogen(-H, H, { class: "kf-h-tagbogen", "data-rolle": "tagbogen" });
  if (a < 1) bogen(H, 2 * Math.PI - H, { class: "kf-h-nachtbogen", "data-rolle": "nachtbogen" });
  for (let k = 0; k < 24; k++) { const u = grad(15 * k); svg.appendChild(svgEl("line", { x1: F(KX - (K + 5) * Math.cos(u)), y1: F(KY + (K + 5) * Math.sin(u)), x2: F(KX - (K + 10) * Math.cos(u)), y2: F(KY + (K + 10) * Math.sin(u)), class: "kf-h-linie" })); }
  svg.appendChild(svgText(KX, 22, "Breitenkreis von oben", { class: "kf-h-text" }));
  const p1 = runde(a * 100, 1), std = (24 * p1) / 100;
  svg.appendChild(svgText(KX, KY + 5, `${num(std, 1)} h`, { class: "kf-h-stark" }));
  svg.appendChild(svgText(KX, 246, "gelb: Tag, grau: Nacht", { class: "kf-h-klein" }));
  zeige("jz-mount", svg);
  setzeHtml("jz-bilanz",
    `Am ${tag} steht die Sonne mittags senkrecht über δ = <strong data-rolle="delta">${num(d, 1)}</strong>°${d === 0 ? " (Äquator)" : d > 0 ? " (nördlich des Äquators)" : " (südlich des Äquators)"}<br>` +
    `Vom Breitenkreis ${breite(phi)} liegen <strong data-rolle="anteil">${num(p1, 1)}</strong> % im Licht: Tag 24 h · ${num(p1, 1)} % ${zeichen(std, 1)} <strong data-rolle="tag">${num(std, 1)}</strong> h, Nacht ${zeichen(24 - std, 1)} <strong data-rolle="nacht">${num(24 - std, 1)}</strong> h`);
  setzeText("jz-text", d === 0 ? "Die Achse ist weder zur Sonne hin noch von ihr weg geneigt: Überall auf der Erde sind Tag und Nacht gleich lang — Frühlings- oder Herbstanfang."
    : a === 1 ? "Der ganze Breitenkreis liegt im Licht: Hier geht die Sonne nicht unter — Mitternachtssonne."
      : a === 0 ? "Der ganze Breitenkreis liegt im Schatten: Hier geht die Sonne nicht auf — Polarnacht."
        : phi === 0 ? "Am Äquator sind Tag und Nacht das ganze Jahr über gleich lang."
          : `Die ${d > 0 ? "Nord" : "Süd"}halbkugel ist zur Sonne geneigt. ${(phi > 0) === (d > 0) ? "Hier ist der Tag länger als die Nacht: Sommerhalbjahr." : "Hier ist die Nacht länger als der Tag: Winterhalbjahr."}`);
}

// ================= 3. Einstrahlung =================

export const S_BODEN = 1000;     // Leistung je m² quer zum Licht am Boden bei klarem Himmel, W/m² (gerundet)

function renderEinstrahlung() {
  const [tag, winkel] = TAGE[reglerZahl("es-m")], phi = reglerZahl("es-b"), d = delta(winkel);
  setzeText("es-m-anzeige", tag);
  setzeText("es-b-anzeige", breite(phi) + (phi === 50 ? " (Mainz)" : ""));
  const hoehe = runde(90 - Math.abs(phi - d), 1), L = 1 / Math.sin(grad(hoehe)), L2 = runde(L, 2);
  const svg = flaeche(600, 280, "Ein Lichtbündel trifft den Boden");
  // 55 Bildpunkte je Meter: Bei 6,6° ist der Fleck 8,7 m lang und passt gerade noch.
  const P = 55, YB = 226, xl = 330 - (L * P) / 2, xr = 330 + (L * P) / 2, ux = -Math.cos(grad(hoehe)), uy = -Math.sin(grad(hoehe));
  // Das Bündel reicht bis zum oberen Bildrand; was seitlich hinausragt, schneidet der Rahmen ab. Kürzer gezeichnet sähe flaches Licht
  // schmaler aus als 1 m.
  const len = (YB - 30) / Math.sin(grad(hoehe));
  const clip = svgEl("clipPath", { id: "es-clip" }); clip.appendChild(svgEl("rect", { x: 12, y: 30, width: 576, height: YB - 30 })); svg.appendChild(clip);
  svg.appendChild(svgEl("path", { "clip-path": "url(#es-clip)", d: `M ${F(xl)} ${YB} L ${F(xr)} ${YB} L ${F(xr + ux * len)} ${F(YB + uy * len)} L ${F(xl + ux * len)} ${F(YB + uy * len)} Z`, class: "kf-buendel", "data-rolle": "buendel" }));
  svg.appendChild(svgEl("line", { x1: 12, x2: 588, y1: YB, y2: YB, class: "kf-boden" }));
  svg.appendChild(svgEl("line", { x1: F(xl), x2: F(xr), y1: YB, y2: YB, class: "kf-fleck", "data-rolle": "fleck" }));
  // Die Breite des Bündels, quer gemessen: vom linken Rand senkrecht auf den rechten.
  const m = Math.min(len * 0.55, 95, hoehe > 89.9 ? 95 : (xl - 18) / Math.cos(grad(hoehe))), ax = xl + ux * m, ay = YB + uy * m, bx = ax - uy * P, by = ay + ux * P;
  svg.appendChild(svgEl("line", { x1: F(ax), y1: F(ay), x2: F(bx), y2: F(by), class: "kf-hilfe", "data-rolle": "breite" }));
  svg.appendChild(svgText((ax + bx) / 2 + 4, (ay + by) / 2 - 6, "1 m", { class: "kf-text kf-frei" }));
  // Der Winkel zwischen Licht und Boden am linken Rand.
  const rb = Math.min(44, xl - 14);
  svg.appendChild(svgEl("path", { d: `M ${F(xl - rb)} ${YB} A ${F(rb)} ${F(rb)} 0 0 1 ${F(xl + ux * rb)} ${F(YB + uy * rb)}`, class: "kf-hilfe" }));
  // Die Winkelangabe unter dem Boden: Bei flachem Licht läge sie sonst im Bündel.
  svg.appendChild(svgText(Math.max(54, xl - 30), YB + 18, `${num(hoehe, 1)}°`, { class: "kf-violett-text" }));
  svg.appendChild(svgText(330, YB + 40, `beleuchteter Boden, gemessen: ${num(L2, 2)} m`, { class: "kf-orange-text" }));
  zeige("es-mount", svg);
  const W = S_BODEN / L2;
  const diff = d >= 0 ? `${phi}° − ${num(d, 1)}°` : `${phi}° + ${num(-d, 1)}°`;
  setzeHtml("es-bilanz",
    `Mittagshöhe der Sonne: 90° − ${phi >= d ? `(${diff})` : `(${num(d, 1)}° − ${phi}°)`} = <strong data-rolle="hoehe">${num(hoehe, 1)}</strong>°${phi < d ? " — die Sonne steht hier mittags im Norden" : ""}<br>` +
    `1000 W Sonnenlicht verteilen sich auf 1 m · ${num(L2, 2)} m = ${num(L2, 2)} m²: 1000 W : ${num(L2, 2)} m² ${zeichen(W, 0)} <strong data-rolle="leistung">${num(W, 0)}</strong> W je Quadratmeter`);
  setzeText("es-text", hoehe >= 60 ? "Die Sonne steht hoch: Das Licht trifft steil auf und verteilt sich auf wenig Boden. Er wird stark erwärmt."
    : hoehe >= 30 ? "Die Sonne steht mittelhoch: Dasselbe Licht verteilt sich auf mehr Boden."
      : "Die Sonne steht tief: Dasselbe Licht streift flach über viel Boden. Auf jeden Quadratmeter kommt nur wenig — der Boden bleibt kalt.");
}

// ================= 4. Mondphasen =================

export const T_PHASEN = 29.5;    // Tage von Neumond zu Neumond
export function phasenName(t) {
  const a = (360 * t) / T_PHASEN, nahe = (w) => Math.abs(a - w) <= 7;
  if (a <= 7 || a >= 353) return "Neumond";
  if (nahe(90)) return "zunehmender Halbmond (erstes Viertel)";
  if (nahe(180)) return "Vollmond";
  if (nahe(270)) return "abnehmender Halbmond (letztes Viertel)";
  return a < 90 ? "zunehmende Sichel" : a < 180 ? "zunehmender Mond" : a < 270 ? "abnehmender Mond" : "abnehmende Sichel";
}
// Der beleuchtete Teil der Mondscheibe: ein Halbkreis am Rand und eine halbe Ellipse als Schattengrenze.
export function phasenPfad(cx, cy, R, winkel) {
  const c = Math.cos(grad(winkel)), rx = F(Math.abs(c) * R), zu = winkel < 180;
  // Zunehmend ist von der Nordhalbkugel aus die rechte Seite hell. Sichel (c > 0): Die Grenze wölbt sich zur hellen Seite.
  return `M ${cx} ${cy - R} A ${R} ${R} 0 0 ${zu ? 1 : 0} ${cx} ${cy + R} A ${rx} ${R} 0 0 ${(c > 0) === zu ? 0 : 1} ${cx} ${cy - R} Z`;
}

function renderMondphasen() {
  const t = reglerZahl("mp-t"), a = (360 * t) / T_PHASEN;
  setzeText("mp-t-anzeige", `${num(t, 1)} Tage`);
  const svg = flaeche(600, 300, "Mondphasen");
  himmel(svg, 4, 4, 336, 292); himmel(svg, 348, 4, 248, 292);
  const EX = 190, EY = 156, B = 96;
  for (const y of [-80, 0, 80]) pfeil(svg, 14, EY + y, 48, EY + y, "licht");
  svg.appendChild(svgText(14, 22, "von oben gesehen, Sonnenlicht von links", { class: "kf-h-text", "text-anchor": "start" }));
  svg.appendChild(svgEl("circle", { cx: EX, cy: EY, r: B, class: "kf-h-hilfe" }));
  const halb = (x, y, R, l, r) => {
    svg.appendChild(svgEl("path", { d: `M ${F(x)} ${F(y - R)} A ${R} ${R} 0 0 0 ${F(x)} ${F(y + R)} Z`, class: l }));
    svg.appendChild(svgEl("path", { d: `M ${F(x)} ${F(y - R)} A ${R} ${R} 0 0 1 ${F(x)} ${F(y + R)} Z`, class: r }));
  };
  halb(EX, EY, 20, "kf-tag", "kf-nacht");
  svg.appendChild(svgText(EX, EY + 36, "Erde", { class: "kf-h-klein" }));
  // Neumond links (zwischen Sonne und Erde), Umlauf gegen den Uhrzeigersinn.
  const w = grad(180 + a), x = EX + B * Math.cos(w), y = EY - B * Math.sin(w);
  svg.appendChild(svgEl("line", { x1: EX, y1: EY, x2: F(x), y2: F(y), class: "kf-h-linie", "data-rolle": "blick" }));
  halb(x, y, 12, "kf-mond-hell", "kf-mond-dunkel");
  svg.appendChild(svgEl("circle", { cx: F(x), cy: F(y), r: 12, class: "kf-mond-rand", "data-rolle": "mond" }));
  // Rechts der Mond, wie ihn jemand in Deutschland sieht (Norden oben).
  svg.appendChild(svgEl("circle", { cx: 472, cy: 150, r: 74, class: "kf-mond-dunkel" }));
  if (a > 0.01 && a < 359.99) svg.appendChild(svgEl("path", { d: phasenPfad(472, 150, 74, a), class: "kf-mond-hell", "data-rolle": "phase" }));
  svg.appendChild(svgEl("circle", { cx: 472, cy: 150, r: 74, class: "kf-mond-rand", "data-rolle": "scheibe" }));
  svg.appendChild(svgText(472, 22, "so sehen wir ihn", { class: "kf-h-text" }));
  // „erstes Viertel“ und „letztes Viertel“ stehen in einer eigenen Zeile, sonst liefe der Name aus dem Rahmen.
  const [name, zusatz] = phasenName(t).split(/ (?=\()/);
  svg.appendChild(svgText(472, 254, name, { class: "kf-h-stark", "data-rolle": "name" }));
  if (zusatz) svg.appendChild(svgText(472, 272, zusatz, { class: "kf-h-klein", "data-rolle": "name" }));
  zeige("mp-mount", svg);
  const hell = ((1 - Math.cos(grad(a))) / 2) * 100;
  setzeHtml("mp-bilanz",
    `Der Mond ist seit Neumond um 360° · ${num(t, 1)} : ${num(T_PHASEN, 1)} ${zeichen(a, 0)} <strong data-rolle="winkel">${num(a, 0)}</strong>° weitergewandert.<br>` +
    `Hell sind im Bild <strong data-rolle="hell">${num(hell, 0)}</strong> % der Mondscheibe — beleuchtet ist aber immer genau die halbe Mondkugel.`);
  setzeText("mp-text", a <= 7 || a >= 353 ? "Neumond: Der Mond steht zwischen Sonne und Erde. Seine helle Hälfte zeigt von uns weg."
    : Math.abs(a - 180) <= 7 ? "Vollmond: Der Mond steht der Sonne gegenüber. Wir sehen seine ganze helle Hälfte; er geht auf, wenn die Sonne untergeht."
      : a < 180 ? "Der Mond nimmt zu: Von Deutschland aus ist seine rechte Seite hell, und er steht am Abendhimmel."
        : "Der Mond nimmt ab: Von Deutschland aus ist seine linke Seite hell, und er steht am Morgenhimmel.");
}

// ================= 5. Finsternisse =================

const TSD = 1000;
const AE_TSD = AE * TSD;                         // 149.600 Tausend km
// Kernschatten eines Körpers vom Durchmesser d (km), der a Tausend km von der Sonne entfernt ist: Länge in Tausend km (Strahlensatz).
export const kernschatten = (d, a) => (d * a) / (D_SONNE - d);
// Radius von Kern- und Halbschatten (km) in s Tausend km Entfernung hinter dem Körper.
export const kernradius = (d, a, s) => (d / 2) * (1 - s / kernschatten(d, a));
export const halbradius = (d, a, s) => d / 2 + (s * (D_SONNE + d)) / 2 / a;
export function finsternis(art, e, y) {
  const RE = D_ERDE / 2, RM = D_MOND / 2;
  if (art === "sonne") {
    const a = AE_TSD - e, x = e - Math.sqrt(Math.max(0, RE * RE - y * y)) / TSD, L = kernschatten(D_MOND, a);
    const urteil = y <= RE ? (x <= L ? "total" : "ringförmig") : y <= RE + halbradius(D_MOND, a, e) ? "partiell" : "keine";
    return { a, x, L, fleck: x <= L ? D_MOND * (1 - x / L) : 0, urteil };
  }
  const rk = kernradius(D_ERDE, AE_TSD, e), rh = halbradius(D_ERDE, AE_TSD, e);
  return { rk, rh, urteil: y + RM <= rk ? "total" : y - RM <= rk ? "partiell" : y - RM <= rh ? "Halbschatten" : "keine" };
}

function renderFinsternis() {
  const art = wahl("fi-art"), e = reglerZahl("fi-e"), y = reglerZahl("fi-y") * TSD, S = finsternis(art, e, y);
  setzeText("fi-e-anzeige", `${num(e * TSD)} km`);
  setzeText("fi-y-anzeige", `${num(y)} km`);
  const svg = flaeche(600, 340, art === "sonne" ? "Sonnenfinsternis" : "Mondfinsternis");
  himmel(svg, 4, 4, 376, 332); himmel(svg, 388, 4, 208, 332);
  // Links von der Seite. Senkrecht 230 km je Bildpunkt, waagerecht 1700 km je Bildpunkt: So passen Schattenkegel und Bahnneigung ins Bild,
  // und beide Richtungen sind für sich maßstäblich.
  const PY = 1 / 230, PX = 1 / 1.7, M = 186, RE = D_ERDE / 2, RM = D_MOND / 2;
  const sonne = art === "sonne", xe = sonne ? 306 : 92, xm = sonne ? xe - e * PX : xe + e * PX, ym = M - y * PY;
  const clip = svgEl("clipPath", { id: "fi-clip" }); clip.appendChild(svgEl("rect", { x: 5, y: 5, width: 374, height: 330 })); svg.appendChild(clip);
  const g = svgEl("g", { "clip-path": "url(#fi-clip)" }); svg.appendChild(g);
  const kegel = (d, x0, y0, a) => {
    const L = kernschatten(d, a), ende = 380, sE = (ende - x0) / PX, r0 = (d / 2) * PY, rE = halbradius(d, a, sE) * PY;
    g.appendChild(svgEl("path", { d: `M ${F(x0)} ${F(y0 - r0)} L ${ende} ${F(y0 - rE)} L ${ende} ${F(y0 + rE)} L ${F(x0)} ${F(y0 + r0)} Z`, class: "kf-halbschatten", "data-rolle": "halbschatten" }));
    g.appendChild(svgEl("path", { d: `M ${F(x0)} ${F(y0 - r0)} L ${F(x0 + L * PX)} ${F(y0)} L ${F(x0)} ${F(y0 + r0)} Z`, class: "kf-kernschatten", "data-rolle": "kernschatten" }));
  };
  for (const yy of [-100, -50, 0, 50, 100]) pfeil(g, 12, M + yy, 44, M + yy, "licht");
  g.appendChild(svgEl("line", { x1: 50, x2: 378, y1: M, y2: M, class: "kf-h-hilfe", "data-rolle": "ebene" }));
  if (sonne) kegel(D_MOND, xm, ym, S.a); else kegel(D_ERDE, xe, M, AE_TSD);
  g.appendChild(svgEl("ellipse", { cx: F(xe), cy: M, rx: 12, ry: F(RE * PY), class: "kf-erde", "data-rolle": "erde" }));
  g.appendChild(svgEl("ellipse", { cx: F(xm), cy: F(ym), rx: 5, ry: F(RM * PY), class: "kf-mond-hell", "data-rolle": "mond" }));
  g.appendChild(svgText(xe, M + 46, "Erde", { class: "kf-h-text" }));
  g.appendChild(svgText(xm, ym - 14, "Mond", { class: "kf-h-text" }));
  svg.appendChild(svgText(14, 313, "von der Seite: Länge stark gestaucht, Höhe maßstäblich", { class: "kf-h-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(14, 328, "schwarz: Kernschatten, grau: Halbschatten", { class: "kf-h-klein", "text-anchor": "start" }));
  // Rechts, was man sieht.
  const KX = 492, KY = 168;
  const clip2 = svgEl("clipPath", { id: "fi-clip2" }); clip2.appendChild(svgEl("rect", { x: 389, y: 5, width: 206, height: 330 })); svg.appendChild(clip2);
  const h = svgEl("g", { "clip-path": "url(#fi-clip2)" }); svg.appendChild(h);
  if (sonne) {
    // Beide Scheiben im Verhältnis ihrer scheinbaren Größe (Durchmesser : Abstand), gesehen vom günstigsten Ort der Erde.
    const RS = 66, ws = D_SONNE / (AE_TSD - e + S.x), wm = D_MOND / S.x;
    h.appendChild(svgEl("circle", { cx: KX, cy: KY, r: RS, class: "kf-sonne", "data-rolle": "sonnenscheibe" }));
    // Bei der totalen Finsternis wird die Korona sichtbar, die Gashülle der Sonne.
    if (S.urteil === "total") h.appendChild(svgEl("circle", { cx: KX, cy: KY, r: 88, class: "kf-korona" }));
    if (S.urteil !== "keine") {
      const daneben = S.urteil === "partiell" ? ((y - RE) / S.x / ws) * 2 * RS : 0;
      h.appendChild(svgEl("circle", { cx: KX, cy: F(KY - daneben), r: F((RS * wm) / ws), class: "kf-mond-dunkel", "data-rolle": "mondscheibe" }));
    }
    svg.appendChild(svgText(KX, 22, "Blick zur Sonne", { class: "kf-h-text" }));
  } else {
    // Der Erdschatten in Mondentfernung, 80 km je Bildpunkt.
    const Q = 1 / 80;
    h.appendChild(svgEl("circle", { cx: KX, cy: KY + 20, r: F(S.rh * Q), class: "kf-halbschatten", "data-rolle": "halbscheibe" }));
    h.appendChild(svgEl("circle", { cx: KX, cy: KY + 20, r: F(RM * Q), class: "kf-mond-hell", opacity: 0, "data-rolle": "masstab" }));
    h.appendChild(svgEl("circle", { cx: KX, cy: F(KY + 20 - y * Q), r: F(RM * Q), class: "kf-mond-hell", "data-rolle": "mondscheibe" }));
    h.appendChild(svgEl("circle", { cx: KX, cy: KY + 20, r: F(S.rk * Q), class: "kf-schattenscheibe", "data-rolle": "schattenscheibe" }));
    svg.appendChild(svgText(KX, 22, "Mond im Erdschatten", { class: "kf-h-text" }));
    if (y * Q > 150) svg.appendChild(svgText(KX, 58, "Der Mond zieht weit darüber vorbei.", { class: "kf-h-klein" }));
  }
  svg.appendChild(svgText(KX, 316, S.urteil === "keine" ? "keine Finsternis" : S.urteil === "Halbschatten" ? "nur im Halbschatten" : `${S.urteil}e ${sonne ? "Sonnen" : "Mond"}finsternis`, { class: "kf-h-stark", "data-rolle": "urteil" }));
  zeige("fi-mount", svg);
  const hoehe = `Der Mond steht ${num(y)} km über der Ebene der Erdbahn`;
  if (sonne) {
    setzeHtml("fi-bilanz",
      `Kernschatten des Mondes (Strahlensatz): Länge = ${bruch(`${num(D_MOND)} km · ${num(S.a * TSD)} km`, `${num(D_SONNE)} km − ${num(D_MOND)} km`)} ≈ <strong data-rolle="laenge">${num(S.L, 1)}</strong> Tausend km<br>` +
      (y <= RE ? `Bis zur Erdoberfläche sind es ${num(S.x, 1)} Tausend km: Der Kernschatten ${S.x <= S.L ? `reicht hin, der Schattenfleck ist <strong data-rolle="fleck">${num(S.fleck, 0)}</strong> km breit` : "ist zu kurz"}. ` : "") + `${hoehe}: <strong data-rolle="urteil">${S.urteil === "keine" ? "keine Finsternis" : S.urteil}</strong>`);
  } else {
    setzeHtml("fi-bilanz",
      `Kernschatten der Erde beim Mond (Strahlensatz): Durchmesser <strong data-rolle="kern">${num(2 * S.rk, 0)}</strong> km, das ist das <strong data-rolle="fach">${num((2 * S.rk) / D_MOND, 1)}</strong>-Fache des Monddurchmessers von ${num(D_MOND)} km<br>` +
      `${hoehe}: <strong data-rolle="urteil">${S.urteil === "keine" ? "keine Finsternis" : S.urteil}</strong>`);
  }
  setzeText("fi-text", {
    sonne: { total: "Der Mond verdeckt die Sonne ganz — aber nur auf dem kleinen Fleck, den der Kernschatten trifft. Drumherum, im Halbschatten, ist die Sonne teilweise verdeckt.",
      "ringförmig": "Der Mond ist zu weit weg, sein Kernschatten endet vor der Erde: Er wirkt kleiner als die Sonne, und ein heller Ring bleibt.",
      partiell: "Der Kernschatten geht an der Erde vorbei, nur der Halbschatten trifft sie: Der Mond verdeckt höchstens einen Teil der Sonne.",
      keine: "Neumond ohne Finsternis: Der Schatten des Mondes geht über die Erde hinweg. So ist es bei den meisten Neumonden." },
    mond: { total: "Der ganze Mond taucht in den Kernschatten der Erde. Ganz dunkel wird er nicht: Die Lufthülle der Erde lenkt etwas rotes Licht in den Schatten.",
      partiell: "Nur ein Teil des Mondes liegt im Kernschatten.", Halbschatten: "Der Mond streift nur den Halbschatten — mit bloßem Auge ist kaum etwas zu sehen.",
      keine: "Vollmond ohne Finsternis: Der Mond zieht am Schatten der Erde vorbei. So ist es bei den meisten Vollmonden." },
  }[art][S.urteil]);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-umlauf": {
    q: "Warum wird es in Mainz jeden Abend dunkel?",
    options: ["Weil die Sonne einmal am Tag um die Erde läuft", "Weil die Erde sich weiter von der Sonne entfernt", "Weil sich Mainz mit der Erde aus dem Sonnenlicht herausdreht", "Weil der Mond die Sonne verdeckt"],
    correct: 2,
    explain: "Beleuchtet ist immer die Hälfte der Erde, die zur Sonne zeigt. Die Erde dreht sich in 24 Stunden einmal um sich selbst; am Abend dreht sich Mainz über die Grenze zur Nachtseite. Der Umlauf um die Sonne dauert ein Jahr und hat mit Tag und Nacht nichts zu tun.",
  },
  "quiz-jahreszeiten": {
    q: "Am 21. Juni ist in Deutschland der längste Tag des Jahres. Was gilt an diesem Tag in Australien?",
    options: ["Dort ist der kürzeste Tag des Jahres", "Dort ist ebenfalls der längste Tag", "Dort sind Tag und Nacht gleich lang", "Dort scheint die Sonne 24 Stunden"],
    correct: 0,
    explain: "Im Juni ist die Nordhalbkugel zur Sonne geneigt, die Südhalbkugel also von ihr weg. Von einem südlichen Breitenkreis liegt dann der kleinere Teil im Licht: kurzer Tag, Winter. Ein halbes Jahr später ist es umgekehrt.",
  },
  "quiz-einstrahlung": {
    q: "Warum ist es bei uns im Winter kälter als im Sommer?",
    options: ["Die Erde ist im Winter weiter von der Sonne entfernt", "Die Sonne strahlt im Winter schwächer", "Im Winter sind mehr Wolken am Himmel", "Das Licht trifft flacher auf und verteilt sich auf mehr Boden, und die Tage sind kürzer"],
    correct: 3,
    explain: "Dieselbe Menge Licht trifft im Dezember auf gut dreimal so viel Boden wie im Juni, und das nur halb so lange. Der Abstand ist nicht schuld: Anfang Januar ist die Erde der Sonne sogar am nächsten.",
  },
  "quiz-mondphasen": {
    q: "Wie entsteht der Halbmond?",
    options: ["Der Schatten der Erde bedeckt den halben Mond", "Wir sehen die beleuchtete Hälfte des Mondes von der Seite", "Der Mond dreht uns seine Rückseite zu", "Wolken verdecken eine Hälfte des Mondes"],
    correct: 1,
    explain: "Die Sonne beleuchtet immer eine halbe Mondkugel. Beim Halbmond blicken wir im rechten Winkel zum Sonnenlicht auf den Mond und sehen von der hellen Hälfte nur die Hälfte. In den Erdschatten gerät der Mond nur bei einer Mondfinsternis — und die gibt es nur bei Vollmond.",
  },
  "quiz-finsternisse": {
    q: "Warum gibt es nicht bei jedem Neumond eine Sonnenfinsternis?",
    options: ["Weil der Mond meist zu klein ist", "Weil die Sonne oft auf der anderen Seite der Erde steht", "Weil die Mondbahn gegen die Erdbahn geneigt ist und der Schatten meist an der Erde vorbeigeht", "Weil Neumond immer nachts ist"],
    correct: 2,
    explain: "Die Mondbahn ist um etwa 5° geneigt. Bei Neumond steht der Mond deshalb bis zu 35.000 km über oder unter der Ebene der Erdbahn — das ist mehr als der fünffache Erdradius. Nur wenn er bei Neumond nahe an dieser Ebene steht, trifft sein Schatten die Erde.",
  },
};

// ================= Start =================

const REGLER = [
  [["um-n", "um-h"], renderUmlauf],
  [["jz-m", "jz-b"], renderJahreszeiten],
  [["es-m", "es-b"], renderEinstrahlung],
  [["mp-t"], renderMondphasen],
  [["fi-art", "fi-e", "fi-y"], renderFinsternis],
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
