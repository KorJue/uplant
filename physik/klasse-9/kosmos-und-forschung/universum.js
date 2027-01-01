// Seite 2 „Ein Blick ins Universum“ der Einheit „Kosmos und Forschung“ (Physik, Klasse 9; TF 7, Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Sonnensystem: Größen und Abstände der Planeten, Modell im Maßstab
//   2. Gravitation: Newtons Gedankenversuch mit der Kanone — Umlaufen heißt ständig fallen (Trägheit und Gewichtskraft aus Klasse 8);
//      je weiter außen, desto langsamer. Ohne Formel der Gravitationskraft und ohne Keplersche Gesetze.
//   3. Lichtjahr: Entfernungen jenseits des Sonnensystems, Blick in die Vergangenheit
//   4. Fernrohre: Lichtsammeln wächst mit dem Quadrat der Öffnung; Weltraumteleskope; Methode „Informationen kritisch prüfen“
//   5. Leben der Sterne: Lebensdauer = 10 Milliarden Jahre · Masse : Leuchtkraft (beides in Sonnen), Endstadien
//   6. Weg der Erkenntnis (Lehrplan, verbindlich): Ein unbekannter Planet stört Uranus — die Hypothese wird eingestellt, ihre
//      Vorhersage mit den Messpunkten verglichen; dann vier Beispiele Schritt für Schritt, drei davon scheitern an der Prüfung
//   7. Recherchieren und vorstellen (Lehrplan, verbindlich): fünf Themen, drei Arten Publikum, je ein Beispielsatz
//   8. Urknall (optional): Geschwindigkeit ~ Entfernung, Film rückwärts
//   9. Weltbilder (optional): Marsschleife aus zwei Sichten
// Die Übungsaufgaben stehen in universum-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=2";
import { runde, bruch, zehner, diagramm, linienzug, punkt, pfeil, grad, PLANETEN, D_SONNE, C_KMS, JAHR, LJ_KM, STERNE } from "./gemeinsam.js?v=2";
import { AUFGABEN } from "./universum-aufgaben.js?v=3";

const himmel = (svg, x, y, b, h) => svg.appendChild(svgEl("rect", { x, y, width: b, height: h, rx: 8, class: "kf-himmel" }));
const F = (x) => Number(x).toFixed(2);
const schneide = (svg, id, x, y, b, h) => {
  const c = svgEl("clipPath", { id }); c.appendChild(svgEl("rect", { x, y, width: b, height: h })); svg.appendChild(c);
  const g = svgEl("g", { "clip-path": `url(#${id})` }); svg.appendChild(g); return g;
};
// Zufallszahlen mit festem Startwert: Dieselbe Einstellung zeigt immer denselben Himmel.
function zufall(startwert) {
  let a = startwert >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ================= 1. Sonnensystem =================

const PLANETFARBE = { Merkur: "#a89f94", Venus: "#e3c078", Erde: "#4a7fd6", Mars: "#c9643b", Jupiter: "#d8a878", Saturn: "#e2cc96", Uranus: "#9ed8dc", Neptun: "#4f6fd8" };

function renderSonnensystem() {
  const p = PLANETEN[reglerZahl("ss-p")], cm = reglerZahl("ss-d");
  setzeText("ss-p-anzeige", p.name);
  setzeText("ss-d-anzeige", `${cm} cm`);
  const svg = flaeche(600, 330, "Die Planeten: Größen und Abstände im Maßstab");
  // Oben die Größen: 1200 km je Bildpunkt für Sonne und Planeten.
  himmel(svg, 4, 4, 592, 190); himmel(svg, 4, 202, 592, 124);
  const K = 1 / 1200, MY = 100, g = schneide(svg, "ss-clip", 5, 5, 590, 188);
  const RS = (D_SONNE / 2) * K;
  g.appendChild(svgEl("circle", { cx: F(46 - RS), cy: MY, r: F(RS), class: "kf-sonne", "data-rolle": "sonne" }));
  let x = 66;
  for (const q of PLANETEN) {
    const r = (q.d / 2) * K, ring = q.name === "Saturn" ? 1.35 : 1;
    // Mindestens 38 Bildpunkte je Planet, sonst liefen die Namen der kleinen ineinander.
    const platz = Math.max(38, 2 * r * ring + 8);
    const cx = x + platz / 2;
    if (q === p) g.appendChild(svgEl("rect", { x: F(x), y: 34, width: F(platz), height: 154, rx: 6, class: "kf-auswahl" }));
    if (ring > 1) g.appendChild(svgEl("ellipse", { cx: F(cx), cy: MY, rx: F(r * ring), ry: 12, class: "kf-ring" }));
    g.appendChild(svgEl("circle", { cx: F(cx), cy: MY, r: F(r), class: "kf-planet", fill: PLANETFARBE[q.name], "data-rolle": `planet-${q.name}` }));
    g.appendChild(svgText(cx, 180, q.name, { class: q === p ? "kf-h-stark" : "kf-h-klein" }));
    x += platz;
  }
  svg.appendChild(svgText(66, 24, "Größen: im selben Maßstab, links der Rand der Sonne", { class: "kf-h-klein", "text-anchor": "start" }));
  // Unten die Abstände: ein eigener Maßstab, 545 Bildpunkte bis Neptun.
  const X0 = 26, A = 545 / 4515, Y = 262;
  svg.appendChild(svgEl("line", { x1: X0, x2: 584, y1: Y, y2: Y, class: "kf-h-linie" }));
  svg.appendChild(svgEl("circle", { cx: X0, cy: Y, r: 3, class: "kf-sonne" }));
  for (const q of PLANETEN) svg.appendChild(svgEl("line", { x1: F(X0 + q.r * A), x2: F(X0 + q.r * A), y1: Y - (q === p ? 16 : 7), y2: Y + (q === p ? 16 : 7), class: q === p ? "kf-h-breite" : "kf-h-linie", "data-rolle": `abstand-${q.name}` }));
  const px = X0 + p.r * A;
  svg.appendChild(svgText(Math.min(560, Math.max(40, px)), Y + 34, p.name, { class: "kf-h-stark" }));
  svg.appendChild(svgText(14, 222, "Abstände von der Sonne: anderer Maßstab", { class: "kf-h-klein", "text-anchor": "start" }));
  zeige("ss-mount", svg);
  // Modell: Sonne als Ball mit cm Zentimeter Durchmesser.
  const f = cm / D_SONNE, dmm = p.d * f * 10, rm = (p.r * 1e6 * f) / 100, eins = D_SONNE / cm;
  setzeHtml("ss-bilanz",
    `Maßstab: 1 cm im Modell sind ${num(D_SONNE)} km : ${cm} ${zeichen(eins, 0)} <strong data-rolle="eins">${num(eins, 0)}</strong> km<br>` +
    `${p.name}: ${num(p.d)} km Durchmesser → <strong data-rolle="mm">${num(dmm, 2)}</strong> mm; ${num(p.r, 1)} Millionen km Abstand → <strong data-rolle="m">${num(rm, 1)}</strong> m`);
  const ding = dmm < 0.3 ? "ein Staubkorn" : dmm < 1.5 ? "ein Sandkorn" : dmm < 4 ? "ein Stecknadelkopf" : dmm < 9 ? "eine Erbse" : dmm < 20 ? "eine Kirsche" : dmm < 45 ? "eine Walnuss" : "ein Apfel";
  setzeText("ss-text", `${p.name}: ${p.art === "Gesteinsplanet" ? "ein Gesteinsplanet mit fester Oberfläche, dort im Mittel" : p.art === "Gasplanet" ? "ein Gasplanet, vor allem aus Wasserstoff und Helium, an der Obergrenze der Wolken etwa" : "ein Eisriese aus Wasser, Methan und Ammoniak unter einer Hülle aus Gas, dort etwa"} ${num(p.t)} °C. In deinem Modell ist das ${ding}, ${num(rm, 0)} m vom Sonnenball entfernt.`);
}

// ================= 2. Gravitation =================

export const GM = 398600, R_ERDE = 6371, R0 = 6771;     // km³/s², km, km: Start 400 km über dem Boden, wie die Raumstation
// Die Bahn aus der Bewegung selbst: in kleinen Zeitschritten (2 s) zeigt die Beschleunigung GM : r² zum Erdmittelpunkt.
const BAHNEN = new Map();
export function bahn(v) {
  if (BAHNEN.has(v)) return BAHNEN.get(v);
  const p = [[0, 0, R0]], h = 2, a = (x, y) => { const r3 = Math.hypot(x, y) ** 3; return [(-GM * x) / r3, (-GM * y) / r3]; };
  let x = 0, y = R0, vx = v, vy = 0, auf = null;
  for (let i = 1; i <= 7200; i++) {
    const [ax, ay] = a(x, y);
    x += vx * h + 0.5 * ax * h * h; y += vy * h + 0.5 * ay * h * h;
    const [bx, by] = a(x, y);
    vx += 0.5 * (ax + bx) * h; vy += 0.5 * (ay + by) * h;
    p.push([i * h, x, y]);
    if (Math.hypot(x, y) <= R_ERDE) { auf = i * h; break; }
  }
  const b = { p, auf };
  BAHNEN.set(v, b);
  return b;
}
const V_KREIS = Math.sqrt(GM / R0), V_FLUCHT = Math.sqrt(2) * V_KREIS;

function renderGravitation() {
  const v = reglerZahl("gr-v"), t = reglerZahl("gr-t"), b = bahn(v);
  setzeText("gr-v-anzeige", `${num(v, 1)} km/s`);
  setzeText("gr-t-anzeige", `${t} min`);
  const svg = flaeche(600, 360, "Ein waagerechter Schuss rund um die Erde");
  himmel(svg, 4, 4, 592, 352);
  const g = schneide(svg, "gr-clip", 5, 5, 590, 350), K = 1 / 110, MX = 250, MY = 128;     // 110 km je Bildpunkt
  const X = (x) => MX + x * K, Y = (y) => MY - y * K;
  g.appendChild(svgEl("circle", { cx: MX, cy: MY, r: F(R_ERDE * K), class: "kf-erde", "data-rolle": "erde" }));
  g.appendChild(svgText(MX, MY + 5, "Erde", { class: "kf-h-stark" }));
  const zug = (pts) => pts.map(([, x, y], i) => `${i ? "L" : "M"} ${F(X(x))} ${F(Y(y))}`).join(" ");
  const jede = (pts) => pts.filter((_, i) => i % 10 === 0 || i === pts.length - 1);
  g.appendChild(svgEl("path", { d: zug(jede(b.p)), class: "kf-h-hilfe", "data-rolle": "ganz" }));
  const bis = b.p.filter(([s]) => s <= t * 60), [ts, x, y] = bis[bis.length - 1];
  if (bis.length > 1) g.appendChild(svgEl("path", { d: zug(jede(bis)), class: "kf-h-spur", "data-rolle": "flug" }));
  // Ohne Anziehung flöge die Kugel geradeaus weiter (Trägheit). Der orange Pfeil zeigt, wie weit sie davon weggefallen ist.
  const gx = v * ts;
  g.appendChild(svgEl("line", { x1: X(0), y1: F(Y(R0)), x2: 594, y2: F(Y(R0)), class: "kf-h-linie", "stroke-opacity": 0.5 }));
  if (ts > 0 && X(gx) < 590) {
    g.appendChild(svgEl("circle", { cx: F(X(gx)), cy: F(Y(R0)), r: 4, class: "kf-h-geist", "data-rolle": "geradeaus" }));
    pfeil(g, X(gx), Y(R0), X(x), Y(y), "gefallen", { "data-rolle": "gefallen" });
  }
  g.appendChild(svgEl("circle", { cx: F(X(x)), cy: F(Y(y)), r: 5.5, class: "kf-h-punkt", "data-rolle": "kugel" }));
  svg.appendChild(svgText(588, Y(R0) - 8, "geradeaus: ohne Anziehung", { class: "kf-h-klein", "text-anchor": "end" }));
  svg.appendChild(svgText(14, 346, "Größen maßstäblich, Start 400 km über dem Boden, ohne Luft", { class: "kf-h-klein", "text-anchor": "start" }));
  zeige("gr-mount", svg);
  const hoehe = Math.hypot(x, y) - R_ERDE, gelandet = b.auf !== null && t * 60 >= b.auf;
  setzeHtml("gr-bilanz",
    `Geradeaus wären es in ${num(ts / 60, 1)} min: ${num(v, 1)} km/s · ${num(ts)} s ${zeichen(gx, 0)} <strong data-rolle="gerade">${num(gx, 0)}</strong> km<br>` +
    `Höhe über dem Boden jetzt: <strong data-rolle="hoehe">${num(Math.max(0, gelandet ? 0 : hoehe), 0)}</strong> km${gelandet ? ` — aufgeschlagen nach ${num(b.auf / 60, 0)} min` : ""}`);
  setzeText("gr-text", v === 0 ? "Ohne Geschwindigkeit fällt die Kugel senkrecht nach unten."
    : b.auf !== null ? "Zu langsam: Die Kugel fällt auf einem Bogen zur Erde. Je schneller sie ist, desto weiter kommt sie."
      : Math.abs(v - V_KREIS) < 0.06 ? "Gerade richtig für fast einen Kreis: Die Kugel fällt ständig — aber die Erde krümmt sich genauso schnell unter ihr weg. Sie umkreist die Erde in gut 90 Minuten, wie die Internationale Raumstation."
        : v < V_FLUCHT ? "Schneller als für den Kreis nötig: Die Kugel entfernt sich zuerst, wird dabei langsamer und kommt zurück. Ihre Bahn ist eine lang gezogene Ellipse."
          : "So schnell kommt die Kugel nicht mehr zurück: Sie entkommt der Anziehung der Erde.");
}

// ================= 3. Lichtjahr =================

// Entfernungen gerundet; von der Sonne aus bei Neptun, sonst von der Erde aus. km, wo die Angabe in Lichtjahren unhandlich ist.
export const ZIELE = [
  { name: "Mond", km: 384400, damals: "Vor gut einer Sekunde hast du vielleicht geblinzelt." },
  { name: "Sonne", km: 149.6e6, damals: "Erlischt die Sonne jetzt, merken wir es erst in gut 8 Minuten." },
  { name: "Neptun", km: 4515e6, damals: "Ein Funkbefehl an eine Raumsonde bei Neptun ist gut vier Stunden unterwegs — die Antwort noch einmal so lange." },
  { name: "Proxima Centauri", lj: 4.2, damals: "Der nächste Stern nach der Sonne. Sein Licht ging los, als du ungefähr in die 5. Klasse kamst." },
  { name: "Sirius", lj: 8.6, damals: "Der hellste Stern am Nachthimmel. Wir sehen ihn, wie er vor fast neun Jahren war." },
  { name: "Plejaden", lj: 440, damals: "Der Sternhaufen im Stier. Sein Licht ging los, kurz bevor Galilei zum ersten Mal ein Fernrohr zum Himmel richtete." },
  { name: "Zentrum der Milchstraße", lj: 27000, damals: "Als dieses Licht losging, lebten in Europa Menschen der Eiszeit und jagten Mammuts." },
  { name: "Andromedagalaxie", lj: 2.5e6, damals: "Die nächste große Galaxie — mit bloßem Auge zu sehen. Als ihr Licht losging, entstanden in Afrika die ersten Menschen der Gattung Homo." },
];
export function laufzeitText(s) {
  const a = s / (JAHR * 86400);
  if (s < 60) return `${num(s, 1)} s`;
  if (s < 3600) return `${num(s, 0)} s ≈ ${num(s / 60, 1)} min`;
  if (a < 1) return `${num(s, 0)} s ≈ ${num(s / 3600, 1)} h`;
  return a >= 1e6 ? `${num(a / 1e6, 1)} Millionen Jahre` : `${num(a, 1)} Jahre`;
}

function renderLichtjahr() {
  const nr = reglerZahl("lj-z"), z = ZIELE[nr], km = z.km ?? z.lj * LJ_KM, s = km / C_KMS;
  setzeText("lj-z-anzeige", z.name);
  const svg = flaeche(600, 250, "Die Leiter der Entfernungen");
  himmel(svg, 4, 4, 592, 242);
  // Eine Zehnerleiter: Jeder Strich ist zehnmal so weit weg wie der davor, von 10⁵ km bis 10²⁰ km.
  const X = (k) => 34 + (Math.log10(k) - 5) * 35.6, Y = 150;
  svg.appendChild(svgEl("line", { x1: X(1e5), x2: X(1e20), y1: Y, y2: Y, class: "kf-h-linie" }));
  for (let e = 5; e <= 20; e++) {
    svg.appendChild(svgEl("line", { x1: F(X(10 ** e)), x2: F(X(10 ** e)), y1: Y - 6, y2: Y + 6, class: "kf-h-linie", "data-wert-x": String(e) }));
    // Beschriftet sind die geraden Hochzahlen: Bei 10¹³ steht die Marke für 1 Lichtjahr.
    if (e % 2 === 0) { const t = svgText(X(10 ** e), Y + 24, "10", { class: "kf-h-klein" }); const h = svgEl("tspan", { dy: -5, "font-size": "8" }); h.textContent = String(e); t.appendChild(h); svg.appendChild(t); }
  }
  svg.appendChild(svgText(588, Y + 44, "Entfernung in km", { class: "kf-h-klein", "text-anchor": "end" }));
  ZIELE.forEach((q, i) => svg.appendChild(svgEl("circle", { cx: F(X(q.km ?? q.lj * LJ_KM)), cy: Y, r: i === nr ? 7 : 4, class: i === nr ? "kf-h-punkt" : "kf-stern", "data-rolle": i === nr ? "ziel" : "anderes" })));
  const x = X(km);
  svg.appendChild(svgEl("line", { x1: F(x), x2: F(x), y1: Y - 12, y2: Y - 44, class: "kf-h-hilfe" }));
  svg.appendChild(svgText(Math.min(510, Math.max(70, x)), Y - 52, z.name, { class: "kf-h-stark" }));
  // 1 Lichtjahr als Marke.
  svg.appendChild(svgEl("line", { x1: F(X(LJ_KM)), x2: F(X(LJ_KM)), y1: Y + 10, y2: Y + 40, class: "kf-h-breite", "data-rolle": "lj" }));
  svg.appendChild(svgText(X(LJ_KM), Y + 56, "1 Lichtjahr", { class: "kf-h-text" }));
  svg.appendChild(svgText(14, 24, "Jeder Strich ist zehnmal so weit weg wie der Strich davor.", { class: "kf-h-klein", "text-anchor": "start" }));
  zeige("lj-mount", svg);
  setzeHtml("lj-bilanz", z.km
    ? `Entfernung: ${num(km)} km. Laufzeit des Lichts: ${num(km)} km : ${num(C_KMS)} km/s ≈ <strong data-rolle="zeit">${laufzeitText(s)}</strong>`
    : `Entfernung: ${z.lj >= 1e6 ? num(z.lj / 1e6, 1) + " Millionen" : num(z.lj, 1)} Lichtjahre — das Licht ist <strong data-rolle="zeit">${laufzeitText(s)}</strong> unterwegs<br>` +
      `in Kilometern: ${z.lj >= 1e6 ? num(z.lj / 1e6, 1) + " Millionen" : num(z.lj, 1)} · 9,47 · 10<sup>12</sup> km ≈ <strong data-rolle="km">${zehner(km, 1)}</strong> km`);
  setzeText("lj-text", z.damals);
}

// ================= 4. Fernrohre =================

export const PUPILLE = 7;    // mm, weit geöffnete Pupille im Dunkeln
export const GERAETE = [["Fernglas", 50], ["Schulteleskop", 200], ["Hubble-Weltraumteleskop", 2400], ["James-Webb-Weltraumteleskop", 6500], ["Extremely Large Telescope", 39000]];
// Schwache Sterne sind viel häufiger als helle: Wer viermal so schwaches Licht sieht, sieht achtmal so viele Sterne. Der i-te Stern hat
// die Helligkeit i hoch −2/3; mit k-facher Öffnung sind die ersten 2 · k³ zu sehen, bei k = 8 also alle 1024.
const STERNFELD = (() => { const w = zufall(77); return Array.from({ length: 1024 }, (_, i) => ({ x: w(), y: w(), hell: Math.pow(i + 1, -2 / 3) })); })();
const SCHWELLE = Math.pow(2, -2 / 3);
export const sichtbar = (k) => STERNFELD.filter((s) => s.hell * k * k >= SCHWELLE - 1e-9);

function renderTeleskop() {
  const k = reglerZahl("te-k"), [geraet, D] = GERAETE[Number(wahl("te-g"))];
  setzeText("te-k-anzeige", `${k}-mal so groß`);
  const svg = flaeche(600, 280, "Öffnung und gesammeltes Licht");
  svg.appendChild(svgText(136, 22, "Öffnung des Fernrohrs", { class: "kf-titel" }));
  // Eine Öffnung mit dem k-fachen Durchmesser passt in k × k Kästchen; in jedem sitzt die kleine Öffnung.
  const a = 27, x0 = 136 - (k * a) / 2, y0 = 148 - (k * a) / 2;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
    svg.appendChild(svgEl("rect", { x: F(x0 + i * a), y: F(y0 + j * a), width: a, height: a, class: "kf-kachel", "data-rolle": "kachel" }));
    if (k > 1) svg.appendChild(svgEl("circle", { cx: F(x0 + (i + 0.5) * a), cy: F(y0 + (j + 0.5) * a), r: a / 2, class: "kf-hilfe" }));
  }
  svg.appendChild(svgEl("circle", { cx: 136, cy: 148, r: F((k * a) / 2), class: "kf-oeffnung", "data-rolle": "oeffnung" }));
  himmel(svg, 280, 34, 312, 238);
  const S = sichtbar(k);
  for (const s of S) svg.appendChild(svgEl("circle", { cx: F(290 + s.x * 292), cy: F(44 + s.y * 218), r: F(Math.min(3.4, 0.5 + 0.45 * Math.sqrt((s.hell * k * k) / SCHWELLE))), class: "kf-stern", "data-rolle": "stern" }));
  svg.appendChild(svgText(436, 22, `sichtbar: ${S.length} Sterne`, { class: "kf-titel", "data-rolle": "anzahl" }));
  zeige("te-mount", svg);
  const f = D / PUPILLE, n = f * f;
  setzeHtml("te-bilanz",
    `${k}-facher Durchmesser: ${k} · ${k} = <strong data-rolle="flaeche">${k * k}</strong>-fache Fläche, also ${k * k}-mal so viel Licht<br>` +
    `${geraet} (Öffnung ${D >= 1000 ? num(D / 1000, 1) + " m" : D + " mm"}) gegen das Auge (${PUPILLE} mm): ${num(D)} mm : ${PUPILLE} mm ${zeichen(f, 1)} ${num(f, 1)}, ${bruch(num(D), PUPILLE)} · ${bruch(num(D), PUPILLE)} ${zeichen(n, 0)} <strong data-rolle="auge">${num(n, 0)}</strong>-mal so viel Licht`);
  setzeText("te-text", k === 1 ? "Mit der kleinen Öffnung sind nur die hellsten Sterne zu sehen." : `Mit ${k * k}-mal so viel Licht werden auch Sterne sichtbar, die ${k * k}-mal so schwach leuchten. Es sind dieselben Sterne wie vorher — und viele neue.`);
}

// ================= 5. Leben der Sterne =================

const PHASEN = ["Gaswolke", "junger Stern", "Hauptzeit", "Spätzeit", "Ende"];
export const jahreText = (mrd) => (mrd >= 1 ? `${num(mrd, 1)} Milliarden Jahre` : `${num(mrd * 1000, 0)} ${Math.round(mrd * 1000) === 1 ? "Million" : "Millionen"} Jahre`);

function renderSterne() {
  const st = STERNE[reglerZahl("st-m")], ph = reglerZahl("st-p"), dauer = (10 * st.m) / st.l;
  setzeText("st-m-anzeige", `${num(st.m, 1)} ${st.m === 1 ? "Sonnenmasse" : "Sonnenmassen"}`);
  setzeText("st-p-anzeige", PHASEN[ph]);
  const svg = flaeche(600, 300, "Lebenslauf eines Sterns");
  himmel(svg, 4, 4, 592, 292);
  // Fünf Stationen in einer Reihe; die gewählte groß darüber. Größen nur im Vergleich (Riesen groß, Reste klein), nicht maßstäblich.
  const namen = ["Gaswolke", "junger Stern", st.stern || "Stern", st.riese, st.ende], CX = 300, CY = 108;
  const male = (z, x, y, R) => {
    if (z === 0) { const w = zufall(5); for (let i = 0; i < 46; i++) { const a = w() * 2 * Math.PI, r = Math.sqrt(w()) * R; z0(x + 1.5 * r * Math.cos(a), y + 0.8 * r * Math.sin(a), 0.16 * R, "kf-wolke"); } return; }
    if (z === 1) { svg.appendChild(svgEl("ellipse", { cx: F(x), cy: F(y), rx: F(R), ry: F(0.26 * R), class: "kf-wolke" })); z0(x, y, 0.36 * R, "kf-stern-farbe", "#ffb26e"); return; }
    if (z === 2) { z0(x, y, R * st.r, "kf-stern-farbe", st.farbe); return; }
    if (z === 3) { z0(x, y, R * 0.95, "kf-stern-farbe", "#ff7a4d"); return; }
    if (st.ende === "Weißer Zwerg") { if (st.m >= 1) svg.appendChild(svgEl("circle", { cx: F(x), cy: F(y), r: F(R * 0.75), class: "kf-nebel" })); z0(x, y, 0.12 * R, "kf-stern-farbe", "#eef4ff"); return; }
    for (let i = 0; i < 12; i++) { const a = grad(30 * i); svg.appendChild(svgEl("line", { x1: F(x + 0.35 * R * Math.cos(a)), y1: F(y + 0.35 * R * Math.sin(a)), x2: F(x + (i % 2 ? 0.75 : 1) * R * Math.cos(a)), y2: F(y + (i % 2 ? 0.75 : 1) * R * Math.sin(a)), class: "kf-strahl" })); }
    if (st.ende === "Neutronenstern") z0(x, y, 0.08 * R, "kf-stern-farbe", "#cfe3ff");
    else { z0(x, y, 0.2 * R, "kf-loch"); }
  };
  const z0 = (x, y, r, klasse, farbe) => svg.appendChild(svgEl("circle", Object.assign({ cx: F(x), cy: F(y), r: F(r), class: klasse }, farbe ? { fill: farbe } : {})));
  male(ph, CX, CY, 74);
  svg.appendChild(svgText(CX, 204, namen[ph], { class: "kf-h-stark", "data-rolle": "station" }));
  namen.forEach((n, i) => {
    const x = 66 + 117 * i;
    if (i === ph) svg.appendChild(svgEl("rect", { x: x - 50, y: 216, width: 100, height: 72, rx: 6, class: "kf-auswahl" }));
    male(i, x, 244, 18);
    svg.appendChild(svgText(x, 280, n, { class: "kf-h-klein" }));
    if (i < 4) svg.appendChild(svgText(x + 58, 248, "→", { class: "kf-h-text" }));
  });
  svg.appendChild(svgText(14, 22, "Bilder nicht maßstäblich", { class: "kf-h-klein", "text-anchor": "start" }));
  zeige("st-mount", svg);
  setzeHtml("st-bilanz",
    `Hauptzeit = 10 Milliarden Jahre · ${bruch("Masse", "Leuchtkraft")} = 10 Milliarden Jahre · ${bruch(num(st.m, 1), num(st.l, 2))} = <strong data-rolle="dauer">${jahreText(dauer)}</strong><br>` +
    (st.m === 1 ? "Das ist unsere Sonne: Mit ihr wird verglichen." : `Der Stern hat ${num(st.m, 1)}-mal so viel Brennstoff wie die Sonne und verbraucht ${num(st.l, 2)}-mal so viel in jeder Sekunde.`));
  setzeText("st-text", [
    "Eine Wolke aus Wasserstoff und Helium zieht sich durch ihre eigene Gravitation zusammen und wird dabei heiß.",
    "Im Inneren steigen Druck und Temperatur, bis die Kernfusion zündet. Aus dem Rest der Scheibe können Planeten entstehen.",
    `Im Inneren verschmilzt Wasserstoff zu Helium. Der Druck des heißen Gases hält der Gravitation die Waage — ${jahreText(dauer)} lang.`,
    st.spaet, st.rest][ph]);
}

// ================= 6. Der Weg der Erkenntnis =================

// Uranus und ein unbekannter Planet auf Kreisbahnen (19,2 AE und 30,1 AE, Masse des Neptun: 1/19412 der Sonne). Orte 1846 nach
// den mittleren Bahnelementen von Standish (JPL): Uranus 16,4°, Neptun 330°. Gerechnet wird Uranus ab seiner Entdeckung 1781
// zweimal — mit und ohne den Zug des anderen — in Schritten von 0,02 Jahren (Verlet); die Abweichung ist der Winkel dazwischen,
// von der Sonne aus gesehen. Weil die Sonne im Ursprung bleibt, wird ihre eigene Beschleunigung abgezogen.
export const ANFANG = 1781, ENDE = 1846, W_NEPTUN = 330;
const GS = 4 * Math.PI ** 2, A_U = 19.2, A_N = 30.1, W_URANUS = 16.4, M_N = 1 / 19412;
const n_U = 360 / A_U ** 1.5, n_N = 360 / A_N ** 1.5;             // Grad je Jahr (3. Keplersches Gesetz, nur hier im Quelltext)
const ortU = (j) => grad(W_URANUS + n_U * (j - ENDE)), ortN = (w, j) => grad(w + n_N * (j - ENDE));
const STOERUNG = new Map();
export function stoerung(w) {
  if (STOERUNG.has(w)) return STOERUNG.get(w);
  const dt = 0.02, v = Math.sqrt(GS / A_U), l0 = ortU(ANFANG);
  let x = A_U * Math.cos(l0), y = A_U * Math.sin(l0), vx = -v * Math.sin(l0), vy = v * Math.cos(l0);
  const zug = (i) => {
    const a = ortN(w, ANFANG + i * dt), X = A_N * Math.cos(a), Y = A_N * Math.sin(a), r3 = Math.hypot(x, y) ** 3, d3 = Math.hypot(X - x, Y - y) ** 3, R3 = A_N ** 3;
    return [GS * (-x / r3 + M_N * ((X - x) / d3 - X / R3)), GS * (-y / r3 + M_N * ((Y - y) / d3 - Y / R3))];
  };
  const l = [];
  let [ax, ay] = zug(0);
  for (let i = 0; i <= Math.round((ENDE - ANFANG) / dt); i++) {
    if (i % 50 === 0) { const d = Math.atan2(y, x) - ortU(ANFANG + i * dt); l.push([ANFANG + i / 50, (Math.atan2(Math.sin(d), Math.cos(d)) * 180 * 3600) / Math.PI]); }
    x += vx * dt + (ax * dt * dt) / 2; y += vy * dt + (ay * dt * dt) / 2;
    const [bx, by] = zug(i + 1);
    vx += ((ax + bx) * dt) / 2; vy += ((ay + by) * dt) / 2; ax = bx; ay = by;
  }
  STOERUNG.set(w, l);
  return l;
}
export const MESSJAHRE = [1790, 1800, 1810, 1820, 1830, 1840, 1846];
export const messung = () => MESSJAHRE.map((j) => [j, Math.round(stoerung(W_NEPTUN)[j - ANFANG][1])]);

function renderNeptun() {
  const w = reglerZahl("ew-w"), j = reglerZahl("ew-j"), k = stoerung(w), mess = messung();
  setzeText("ew-w-anzeige", `${num(w)}°`); setzeText("ew-j-anzeige", String(j));
  const svg = flaeche(600, 346, "Uranus und ein unbekannter Planet: Bahnen und Abweichung");
  himmel(svg, 4, 4, 300, 338);
  // Unter der äußeren Bahn bleibt Platz für zwei Zeilen: Steht der unbekannte Planet ganz unten, verdeckt er sonst den Text.
  const MX = 154, MY = 160, K = 4.4, O = (r, a) => [MX + r * K * Math.cos(a), MY - r * K * Math.sin(a)];
  for (const r of [A_U, A_N]) svg.appendChild(svgEl("circle", { cx: MX, cy: MY, r: F(r * K), class: r === A_U ? "kf-h-linie" : "kf-h-hilfe" }));
  const [ux, uy] = O(A_U, ortU(j)), [nx, ny] = O(A_N, ortN(w, j));
  svg.appendChild(svgEl("circle", { cx: MX, cy: MY, r: 9, class: "kf-sonne", "data-rolle": "sonne" }));
  // Der Pfeil zeigt nur die Richtung des Zugs, nicht seine Größe.
  const L = Math.hypot(nx - ux, ny - uy), ex = (nx - ux) / L, ey = (ny - uy) / L;
  pfeil(svg, ux + ex * 8, uy + ey * 8, ux + ex * 40, uy + ey * 40, "gefallen", { "data-rolle": "zug" });
  svg.appendChild(svgEl("circle", { cx: F(ux), cy: F(uy), r: 7, class: "kf-planet", fill: PLANETFARBE.Uranus, "data-rolle": "uranus" }));
  svg.appendChild(svgEl("circle", { cx: F(nx), cy: F(ny), r: 9, class: "kf-h-geist", "data-rolle": "unbekannt" }));
  svg.appendChild(svgText(nx, ny + 4, "?", { class: "kf-h-stark" }));
  svg.appendChild(svgText(14, 22, `Jahr ${j}`, { class: "kf-h-text", "text-anchor": "start" }));
  svg.appendChild(svgText(14, 320, "innen Uranus, außen der unbekannte Planet", { class: "kf-h-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(14, 335, "Pfeil: Richtung, in die er zieht", { class: "kf-h-klein", "text-anchor": "start" }));
  const d = diagramm(svg, { name: "stoerung", x0: 356, y0: 34, b: 232, h: 248, xmin: 1780, xmax: 1850, xSchritt: 20, xText: String, ymin: -400, ymax: 300, ySchritt: 100, yStellen: 0, xName: "Jahr", yName: "Abweichung des Uranus in ″" });
  d.g.appendChild(svgEl("line", { x1: 356, x2: 588, y1: F(d.Y(0)), y2: F(d.Y(0)), class: "kf-achse" }));
  linienzug(d, k, { class: "kf-kurve", "data-rolle": "rechnung" });
  for (const [mj, a] of mess) punkt(d, mj, a, "kf-punkt orange", { "data-rolle": "messung", "data-jahr": String(mj) });
  if (j < ENDE) linienzug(d, [[j, -400], [j, 300]], { class: "kf-hilfe", "data-rolle": "jahr" });
  zeige("ew-mount", svg);
  const unterschied = mess.map(([mj, a]) => [mj, Math.abs(Math.round(k[mj - ANFANG][1]) - a)]).reduce((a, b) => (b[1] > a[1] ? b : a));
  const zug = Math.sin(ortN(w, j) - ortU(j)), ende = Math.round(k[ENDE - ANFANG][1]);
  setzeHtml("ew-bilanz",
    `Vorhersage der Hypothese für 1846: <strong data-rolle="vorhersage">${num(ende)}</strong>″ &nbsp; gemessen: <strong data-rolle="gemessen">${num(mess[mess.length - 1][1])}</strong>″<br>` +
    `größter Unterschied zu einem Messpunkt: <strong data-rolle="unterschied">${num(unterschied[1])}</strong>″${unterschied[1] ? ` (im Jahr ${unterschied[0]})` : ""}`);
  setzeText("ew-text", (j < ENDE ? `Im Jahr ${j} zieht der unbekannte Planet den Uranus ${Math.abs(zug) < 0.05 ? "weder nach vorn noch zurück" : zug > 0 ? "auf seiner Bahn nach vorn" : "auf seiner Bahn zurück"}. ` : "") +
    (unterschied[1] <= 10 ? `Passt: Mit einem Planeten bei ${num(w)}° trifft die Rechnung jeden Messpunkt. So rechnete Urbain Le Verrier in Paris. Johann Galle sah in Berlin in der Nacht des 23. September 1846 an der berechneten Stelle nach und fand den Neptun, nur etwa 1° daneben.`
      : unterschied[1] <= 80 ? `Fast: Die Kurve kommt in die Nähe, verfehlt aber noch Messpunkte um bis zu ${num(unterschied[1])}″. Wird es besser oder schlechter, wenn du den Planeten weiterschiebst?`
        : "Passt nicht: Ein Planet an dieser Stelle würde den Uranus ganz anders ablenken. Diese Hypothese ist widerlegt. Probiere eine andere Stelle."));
}

const STATIONEN = ["Beobachtung", "Hypothese", "Vorhersage", "Prüfung", "Ergebnis"];
// passt: Hat die Hypothese die Prüfung bestanden? Drei der vier Beispiele scheitern — auch das ist Erkenntnis.
export const WEGE = {
  neptun: { passt: true, schritte: ["Der Uranus läuft anders als berechnet: erst etwas voraus, dann immer weiter zurück.", "Weiter außen zieht ein unbekannter Planet an ihm.", "Dann muss dieser Planet im Herbst 1846 an einer bestimmten Stelle am Himmel stehen.",
    "In Berlin richtet Johann Galle das Fernrohr auf diese Stelle und findet einen Stern, der auf der Himmelskarte fehlt.", "Bestätigt: Es ist der Neptun. Newtons Gravitation hat eine harte Prüfung bestanden."] },
  vulkan: { passt: false, schritte: ["Die sonnennächste Stelle der Merkurbahn wandert in 100 Jahren um 574″. Die bekannten Planeten erklären nur 531″.", "Dicht an der Sonne zieht ein unbekannter Planet am Merkur. Er bekommt schon einen Namen: Vulkan.", "Dann müsste man ihn als dunklen Punkt vor der Sonne vorbeiziehen sehen.",
    "Jahrzehntelang wird gesucht. Kein Fund lässt sich bestätigen.", "Widerlegt: Den Planeten Vulkan gibt es nicht. Eine neue Hypothese muss her — Albert Einsteins Gravitationstheorie von 1915 erklärt die fehlenden 43″."] },
  jahreszeiten: { passt: false, schritte: ["Im Sommer ist es warm, im Winter kalt.", "Im Sommer ist die Erde näher an der Sonne.", "Dann wäre auf der ganzen Erde gleichzeitig Sommer, und im Juli wäre der Abstand zur Sonne am kleinsten.",
    "In Australien ist im Januar Sommer. Und gerade Anfang Januar ist die Erde der Sonne am nächsten.", "Widerlegt, obwohl es so einleuchtend klingt. Das bessere Modell kennst du aus Thema 1: Die Erdachse steht schräg."] },
  schweben: { passt: false, schritte: ["In der Raumstation schwebt alles frei im Raum.", "In 400 km Höhe gibt es keine Gravitation mehr.", "Dann flöge auch die Station selbst geradeaus weiter, von der Erde weg.",
    "Sie bleibt da: Alle 92 min hat sie die Erde einmal umrundet.", "Widerlegt: Die Gravitation hält die Station auf ihrer Bahn. Station und Mensch fallen gemeinsam — deshalb schwebt man (Abschnitt 2)."] },
};
function renderWeg() {
  const fall = WEGE[wahl("ek-f")], s = reglerZahl("ek-s");
  setzeText("ek-s-anzeige", `${s}. ${STATIONEN[s - 1]}`);
  const svg = flaeche(600, 190, "Der Weg der Erkenntnis in fünf Schritten");
  const B = 104, X = (i) => 8 + i * 120, Y = 42;
  for (let i = 0; i < 5; i++) {
    const klasse = i + 1 === s ? "jetzt" : i + 1 < s ? "fertig" : "";
    svg.appendChild(svgEl("rect", { x: X(i), y: Y, width: B, height: 44, rx: 8, class: `kf-station ${klasse}`, "data-rolle": "station", "data-nr": String(i + 1) }));
    svg.appendChild(svgText(X(i) + B / 2, Y + 27, i === 4 && s === 5 ? (fall.passt ? "Modell gestärkt" : "widerlegt") : STATIONEN[i], { class: `kf-station-text ${klasse}` }));
    if (i < 4) pfeil(svg, X(i) + B + 1, Y + 22, X(i + 1) - 2, Y + 22, i + 1 < s ? "blau" : "grau", { "data-rolle": "weiter" });
  }
  // Der Rückweg: Eine widerlegte Hypothese führt zu einer neuen, ein bestätigtes Modell zu neuen Vorhersagen.
  const ziel = fall.passt ? 2 : 1, x1 = X(4) + B / 2, x2 = X(ziel) + B / 2, y2 = Y + 46;
  if (s === 5) {
    svg.appendChild(svgEl("path", { d: `M ${x1} ${y2} L ${x1} 132 L ${x2} 132`, class: `kf-rueckweg ${fall.passt ? "gut" : ""}`, "data-rolle": "rueckweg", "data-ziel": String(ziel + 1) }));
    pfeil(svg, x2, 133, x2, y2 + 2, fall.passt ? "gruen" : "rot", { "data-rolle": "rueckpfeil" });
    svg.appendChild(svgText((x1 + x2) / 2, 154, fall.passt ? "passt: mit dem Modell Neues vorhersagen" : "passt nicht: neue Hypothese suchen", { class: fall.passt ? "kf-gruen-text" : "kf-rot-text" }));
  }
  zeige("ek-mount", svg);
  setzeText("ek-text", `${STATIONEN[s - 1]}: ${fall.schritte[s - 1]}`);
}

// ================= 7. Recherchieren und vorstellen =================

// Je Thema Leitfrage, Stichwörter, Stellen und gesuchte Zahlen — keine Verweise nach außen, weil sich ihre Adressen ändern — und
// für jedes Publikum ein Beispielsatz. Zahlen darin: ISS 92 min; Jupiter deckt (71492 : 696350)² ≈ 1 % der Sonne ab; über 6000
// Exoplaneten (NASA, September 2025), der erste bei einem sonnenähnlichen Stern 1995; Erde als Schwarzes Loch 2 · 8,9 mm;
// Licht 300 m in einer Mikrosekunde; LHC 27 km, 300.000 : 26,7 ≈ 11.000 Umläufe je Sekunde; World Wide Web 1989 am CERN.
export const FORSCHUNG = {
  iss: { frage: "Wie lebt und forscht man, wenn alles schwebt?", worte: ["ISS", "Mikrogravitation", "Experiment", "Tagesablauf"], stellen: "Europäische Weltraumorganisation (ESA), Deutsches Zentrum für Luft- und Raumfahrt (DLR)",
    zahlen: "Höhe, Geschwindigkeit, Zahl der Sonnenaufgänge am Tag",
    satz: { klasse: "Die ISS umrundet die Erde in 92 min, weil sie ständig an ihr vorbeifällt.", grundschule: "Die Raumstation ist so schnell, dass sie in zwei Schulstunden einmal um die ganze Erde fliegt.", grosseltern: "Während ihr ein Fußballspiel anschaut, fliegt die Raumstation einmal um die Erde." } },
  exoplaneten: { frage: "Wie findet man einen Planeten, den man nicht sehen kann?", worte: ["Exoplanet", "Transit", "bewohnbare Zone", "James Webb"], stellen: "Max-Planck-Institut für Astronomie, Europäische Südsternwarte (ESO), NASA",
    zahlen: "Zahl der bekannten Exoplaneten mit Datum, Entfernung in Lichtjahren",
    satz: { klasse: "Zieht ein Planet wie Jupiter vor seinem Stern vorbei, wird der Stern um etwa 1 % dunkler.", grundschule: "Fliegt eine Mücke vor einer Lampe vorbei, wird es ein winziges bisschen dunkler. So verrät sich auch ein Planet vor seinem Stern.", grosseltern: "Bis 1995 kannte niemand einen Planeten bei einem Stern wie unserer Sonne. Heute sind es mehr als 6000 bei anderen Sternen." } },
  schwarzesloch: { frage: "Wie macht man ein Bild von etwas, das kein Licht aussendet?", worte: ["Schwarzes Loch", "Event Horizon Telescope", "M87", "Schatten"], stellen: "Max-Planck-Institut für Radioastronomie, Europäische Südsternwarte (ESO)",
    zahlen: "Masse in Sonnenmassen, Entfernung in Lichtjahren, Zahl der beteiligten Teleskope",
    satz: { klasse: "Das Bild von 2019 zeigt leuchtendes Gas und darin den Schatten des Schwarzen Lochs.", grundschule: "Ein Schwarzes Loch ist kein Loch, sondern sehr viel Masse auf sehr wenig Platz. Sogar das Licht kommt nicht mehr weg.", grosseltern: "Man müsste die ganze Erde auf die Größe einer Kirsche zusammendrücken, damit sie ein Schwarzes Loch wird." } },
  navigation: { frage: "Woher weiß das Handy, wo es ist?", worte: ["Galileo", "GPS", "Atomuhr", "Laufzeit"], stellen: "Europäische Weltraumorganisation (ESA), Physikalisch-Technische Bundesanstalt (PTB)",
    zahlen: "Höhe und Zahl der Satelliten, Genauigkeit der Uhren und des Ortes",
    satz: { klasse: "Ein Fehler von einer Millionstel Sekunde in der Laufzeit wären 300 m auf der Karte.", grundschule: "Das Handy hört vier Satelliten zu. Jeder ruft, wie spät es bei ihm ist, und daraus rechnet das Handy aus, wo du bist.", grosseltern: "Früher habt ihr die Karte gelesen. Heute misst das Gerät, wie lange das Funksignal von mindestens vier Satelliten braucht." } },
  teilchen: { frage: "Was lernt man, wenn man Protonen zusammenstoßen lässt?", worte: ["CERN", "LHC", "Higgs-Teilchen", "Detektor"], stellen: "CERN in Genf, Deutsches Elektronen-Synchrotron (DESY)",
    zahlen: "Länge des Rings, Zahl der Umläufe je Sekunde, Jahr einer Entdeckung",
    satz: { klasse: "Im 27 km langen Ring des LHC laufen Protonen jede Sekunde etwa 11.000-mal herum, fast so schnell wie Licht.", grundschule: "Wer wissen will, was in einer Nuss steckt, muss sie knacken. Mit den kleinsten Teilchen machen Forscher es ähnlich.", grosseltern: "Das World Wide Web, mit dem wir uns Bilder schicken, wurde 1989 am Forschungszentrum CERN erfunden." } },
};
export const PUBLIKUM = {
  klasse: { name: "deine Klasse", tipp: "Fachwörter aus dem Unterricht dürfen vorkommen, neue erklärst du. Eine Zahl mit Einheit gehört dazu, und ihr könnt sie nachrechnen." },
  grundschule: { name: "eine Grundschulklasse", tipp: "Kurze Sätze, keine Fachwörter, ein Vergleich aus dem Alltag, etwas zum Anfassen oder Mitmachen. Lass Fragen zu, sobald sie kommen." },
  grosseltern: { name: "deine Großeltern", tipp: "Fang bei etwas an, das sie erlebt haben. Sag, was sich seitdem geändert hat und wozu die Forschung im Alltag nützt." },
};
function renderForschung() {
  const T = FORSCHUNG[wahl("fo-t")], p = wahl("fo-p"), Z = PUBLIKUM[p];
  setzeHtml("fo-karte",
    `<p><strong>Leitfrage:</strong> <span data-rolle="frage">${T.frage}</span></p>` +
    `<p><strong>Stichwörter:</strong> ${T.worte.map((x) => `<span class="kf-stichwort">${x}</span>`).join(" ")}</p>` +
    `<p><strong>Hier wissen Fachleute Bescheid:</strong> <span data-rolle="stellen">${T.stellen}</span></p>` +
    `<p><strong>Diese Zahlen gehören dazu:</strong> <span data-rolle="zahlen">${T.zahlen}</span></p>` +
    `<p><strong>Ein Beispielsatz für ${Z.name}:</strong> <span data-rolle="satz">„${T.satz[p]}“</span></p>` +
    `<p><strong>Achte darauf:</strong> <span data-rolle="tipp">${Z.tipp}</span></p>`);
}

// ================= 8. Urknall (optional) =================

export const H0 = 22;    // km/s je Million Lichtjahre (gerundet; 70 km/s je Megaparsec sind 21,5)
const GALAXIEN = (() => { const w = zufall(12), l = []; for (let i = 0; i < 40; i++) { const a = w() * 2 * Math.PI, r = 0.18 + 0.8 * Math.sqrt(w()); l.push([r * Math.cos(a), r * Math.sin(a)]); } return l; })();

function renderUrknall() {
  const s = reglerZahl("uk-s"), d = reglerZahl("uk-d");
  setzeText("uk-s-anzeige", s === 100 ? "heute" : `${s} % der heutigen Abstände`);
  setzeText("uk-d-anzeige", `${d} Millionen Lichtjahre`);
  const svg = flaeche(600, 300, "Galaxien entfernen sich voneinander");
  himmel(svg, 4, 4, 592, 292);
  const g = schneide(svg, "uk-clip", 5, 5, 590, 290), MX = 300, MY = 156, P = 0.27, f = s / 100;   // 0,27 Bildpunkte je Million Lichtjahre
  for (const [x, y] of GALAXIEN) g.appendChild(svgEl("ellipse", { cx: F(MX + 270 * f * x), cy: F(MY + 130 * f * y), rx: 6, ry: 2.6, class: "kf-galaxie", "data-rolle": "galaxie", transform: `rotate(${F(40 * x)} ${F(MX + 270 * f * x)} ${F(MY + 130 * f * y)})` }));
  const x = MX + d * P * f, y = MY;
  // Der Pfeil zeigt die Geschwindigkeit: 1 Bildpunkt je 250 km/s — so bleibt er auch bei 800 Millionen Lichtjahren ganz im Bild.
  pfeil(g, x, y, x + (H0 * d) / 250, y, "gefallen", { "data-rolle": "tempo" });
  g.appendChild(svgEl("ellipse", { cx: MX, cy: MY, rx: 9, ry: 4, class: "kf-galaxie wir", "data-rolle": "wir" }));
  g.appendChild(svgEl("ellipse", { cx: F(x), cy: y, rx: 8, ry: 4, class: "kf-galaxie ziel", "data-rolle": "gewaehlt" }));
  svg.appendChild(svgText(MX, MY + 19, "wir", { class: "kf-h-stark" }));
  svg.appendChild(svgText(14, 22, "Orange: wie schnell sich die gewählte Galaxie heute entfernt", { class: "kf-h-klein", "text-anchor": "start" }));
  zeige("uk-mount", svg);
  const v = H0 * d, jahre = C_KMS / H0 / 1000;
  setzeHtml("uk-bilanz",
    `Geschwindigkeit: ${H0} km/s je Million Lichtjahre · ${d} = <strong data-rolle="v">${num(v)}</strong> km/s<br>` +
    `So lange wäre sie bei gleicher Geschwindigkeit unterwegs: ${d} Millionen · ${bruch("300.000 km/s", num(v) + " km/s")} Jahre ≈ <strong data-rolle="alter">${num(jahre, 1)}</strong> Milliarden Jahre`);
  setzeText("uk-text", s === 0 ? "Vor rund 14 Milliarden Jahren: Alles war dicht beieinander und unvorstellbar heiß — der Urknall."
    : s === 100 ? "Heute: Eine doppelt so weit entfernte Galaxie entfernt sich doppelt so schnell. Deshalb kommt für jede dieselbe Zeit heraus." : "Der Film läuft rückwärts: Alle Abstände schrumpfen im selben Verhältnis. Kein Ort ist dabei die Mitte — von jeder Galaxie aus sieht es genauso aus.");
}

// ================= 9. Weltbilder (optional) =================

export const R_MARS = 1.524, T_MARS = 687;     // AE, Tage; Bahnen als Kreise
// Orte in AE; am Tag 390 steht die Erde genau zwischen Sonne und Mars.
export function orte(t) {
  const a = (2 * Math.PI * (t - 390)) / JAHR, b = (2 * Math.PI * (t - 390)) / T_MARS;
  return { e: [Math.cos(a), Math.sin(a)], m: [R_MARS * Math.cos(b), R_MARS * Math.sin(b)] };
}
// Blickrichtung zum Mars in Grad, stetig fortgesetzt; 0° = Richtung am Tag 390.
export const RICHTUNG = (() => {
  const l = [];
  let vor = null, dreh = 0;
  for (let t = 0; t <= 780; t++) {
    const { e, m } = orte(t); let w = (Math.atan2(m[1] - e[1], m[0] - e[0]) * 180) / Math.PI;
    if (vor !== null) { while (w + dreh - vor > 180) dreh -= 360; while (w + dreh - vor < -180) dreh += 360; }
    vor = w + dreh; l.push(vor);
  }
  const null_ = l[390]; return l.map((x) => x - null_);
})();

function renderWeltbilder() {
  const t = reglerZahl("wb-t"), mitte = wahl("wb-m"), sonne = mitte === "sonne";
  setzeText("wb-t-anzeige", `Tag ${t}`);
  const svg = flaeche(600, 330, "Marsschleife: Bahnen und Blickrichtung");
  himmel(svg, 4, 4, 300, 322);
  const g = schneide(svg, "wb-clip", 5, 5, 298, 320), MX = 154, MY = 172, K = sonne ? 84 : 52;
  const X = (x) => MX + x * K, Y = (y) => MY - y * K, zug = (f) => { let d = ""; for (let i = 0; i <= t; i += 3) { const [x, y] = f(orte(i)); d += `${i ? "L" : "M"} ${F(X(x))} ${F(Y(y))} `; } const [x, y] = f(orte(t)); return d + `L ${F(X(x))} ${F(Y(y))}`; };
  const O = orte(t), vonErde = ({ e, m }) => [m[0] - e[0], m[1] - e[1]], sonneVonErde = ({ e }) => [-e[0], -e[1]];
  const kreis = (p, r, klasse, rolle, attrs = {}) => g.appendChild(svgEl("circle", Object.assign({ cx: F(X(p[0])), cy: F(Y(p[1])), r, class: klasse, "data-rolle": rolle }, attrs)));
  if (sonne) {
    kreis([0, 0], K, "kf-h-linie", "erdbahn"); kreis([0, 0], F(R_MARS * K), "kf-h-linie", "marsbahn");
    g.appendChild(svgEl("line", { x1: F(X(O.e[0])), y1: F(Y(O.e[1])), x2: F(X(O.m[0])), y2: F(Y(O.m[1])), class: "kf-h-breite", "data-rolle": "blick" }));
    kreis([0, 0], 10, "kf-sonne", "sonne"); kreis(O.e, 6, "kf-erde", "erde"); kreis(O.m, 5, "kf-planet", "mars", { fill: PLANETFARBE.Mars });
  } else {
    g.appendChild(svgEl("path", { d: zug(vonErde), class: "kf-h-spur", "data-rolle": "marsspur" }));
    kreis([0, 0], K, "kf-h-hilfe", "sonnenbahn");
    const m = vonErde(O);
    g.appendChild(svgEl("line", { x1: X(0), y1: Y(0), x2: F(X(m[0])), y2: F(Y(m[1])), class: "kf-h-breite", "data-rolle": "blick" }));
    kreis([0, 0], 7, "kf-erde", "erde"); kreis(sonneVonErde(O), 8, "kf-sonne", "sonne"); kreis(m, 5, "kf-planet", "mars", { fill: PLANETFARBE.Mars });
  }
  svg.appendChild(svgText(14, 22, sonne ? "Sonne in der Mitte" : "Erde in der Mitte", { class: "kf-h-text", "text-anchor": "start" }));
  const d = diagramm(svg, { name: "richtung", x0: 352, y0: 40, b: 236, h: 236, xmin: 0, xmax: 780, xSchritt: 195, xStellen: 0, ymin: -225, ymax: 225, ySchritt: 75, yStellen: 0, xName: "Zeit in Tagen", yName: "Blickrichtung zum Mars in °" });
  linienzug(d, RICHTUNG.map((w, i) => [i, w]).filter(([i]) => i % 4 === 0), { class: "kf-kurve blass" });
  linienzug(d, RICHTUNG.slice(0, t + 1).map((w, i) => [i, w]).filter(([i]) => i % 4 === 0 || i === t), { class: "kf-kurve", "data-rolle": "richtung" });
  punkt(d, t, RICHTUNG[t], "kf-punkt", { "data-rolle": "jetzt" });
  zeige("wb-mount", svg);
  const vor = RICHTUNG[Math.max(0, t - 5)], nach = RICHTUNG[Math.min(780, t + 5)], tempo = (nach - vor) / (Math.min(780, t + 5) - Math.max(0, t - 5));
  const abstand = Math.hypot(O.m[0] - O.e[0], O.m[1] - O.e[1]);
  setzeHtml("wb-bilanz", `Abstand Erde–Mars: <strong data-rolle="abstand">${num(abstand, 2)}</strong> AE. Der Mars wandert vor den Sternen <strong data-rolle="lauf">${tempo >= 0 ? "vorwärts" : "rückwärts"}</strong>, etwa ${num(Math.abs(tempo), 1)}° am Tag.`);
  setzeText("wb-text", tempo < 0 ? (sonne ? "Die schnellere Erde überholt den Mars gerade auf der Innenbahn. Von uns aus sieht es so aus, als liefe er rückwärts — wie ein langsameres Auto beim Überholen."
    : "Mit der Erde in der Mitte muss der Mars wirklich umkehren und eine Schleife fliegen. Dafür brauchte das alte Weltbild zusätzliche Kreise.")
    : sonne ? "Erde und Mars laufen auf einfachen Bahnen um die Sonne. Die Blicklinie dreht sich dabei vorwärts." : "Mit der Erde in der Mitte wandert der Mars auf einer verschlungenen Bahn.");
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-sonnensystem": {
    q: "In einem Modell ist die Sonne ein Ball mit 14 cm Durchmesser. Was passt zur Erde?",
    options: ["Ein Tennisball, 1 m entfernt", "Eine Erbse, 1,5 m entfernt", "Ein Apfel, 150 m entfernt", "Ein Sandkorn von gut 1 mm, 15 m entfernt"],
    correct: 3,
    explain: "Die Sonne hat den 109-fachen Durchmesser der Erde: 14 cm : 109 ≈ 1,3 mm. Und der Abstand ist 107 Sonnendurchmesser: 107 · 14 cm ≈ 15 m. In Bildern vom Sonnensystem sind die Planeten fast immer viel zu groß und viel zu nah gezeichnet.",
  },
  "quiz-gravitation": {
    q: "Warum fällt die Raumstation nicht auf die Erde?",
    options: ["Weil dort oben keine Gravitation mehr wirkt", "Weil sie so schnell ist, dass sie beim Fallen immer an der Erde vorbeifällt", "Weil ihre Triebwerke sie ständig nach oben drücken", "Weil der Mond sie anzieht"],
    correct: 1,
    explain: "In 400 km Höhe ist die Gewichtskraft noch fast so groß wie am Boden. Die Station fällt ständig. Weil sie dabei mit 7,7 km/s zur Seite fliegt, krümmt sich die Erde genauso schnell unter ihr weg. Alles in ihr fällt gemeinsam — deshalb schwebt man dort.",
  },
  "quiz-lichtjahr": {
    q: "Ein Stern ist 100 Lichtjahre entfernt. Was bedeutet das?",
    options: ["Er ist 100 Jahre alt", "Eine Rakete braucht 100 Jahre bis zu ihm", "Wir sehen ihn so, wie er vor 100 Jahren war", "Er leuchtet noch 100 Jahre"],
    correct: 2,
    explain: "Ein Lichtjahr ist eine Länge: der Weg, den Licht in einem Jahr zurücklegt, etwa 9,5 Billionen km. Das Licht, das heute bei uns ankommt, war 100 Jahre unterwegs. Eine Rakete ist viel langsamer als Licht und bräuchte über eine Million Jahre.",
  },
  "quiz-teleskope": {
    q: "Fernrohr A hat 5 cm Öffnung, Fernrohr B 20 cm. Wie viel mehr Licht sammelt B?",
    options: ["16-mal so viel", "4-mal so viel", "15-mal so viel", "Gleich viel, es vergrößert nur stärker"],
    correct: 0,
    explain: "Der Durchmesser ist 20 cm : 5 cm = 4-mal so groß, die Fläche also 4 · 4 = 16-mal. Gesammelt wird mit der Fläche. Deshalb bauen Forscherinnen und Forscher immer größere Spiegel: Nicht die Vergrößerung zählt, sondern das Licht.",
  },
  "quiz-sterne": {
    q: "Warum lebt ein Stern mit 16 Sonnenmassen kürzer als die Sonne?",
    options: ["Weil er weniger Wasserstoff hat", "Weil er seinen Brennstoff 16.000-mal so schnell verbraucht, aber nur 16-mal so viel davon hat", "Weil er kälter ist", "Weil er schneller um die Milchstraße läuft"],
    correct: 1,
    explain: "Schwere Sterne sind in ihrem Inneren viel heißer, die Kernfusion läuft dort viel schneller ab. 16-facher Vorrat, 16.000-facher Verbrauch: 10 Milliarden Jahre · 16 : 16.000 = 10 Millionen Jahre. Die Sonne reicht tausendmal so lange.",
  },
  "quiz-erkenntnis": {
    q: "Welche Aussage ist eine Hypothese, die man prüfen kann?",
    options: ["Der Saturn ist der schönste Planet", "Außerirdische beobachten uns so geschickt, dass man es nie bemerken kann", "Vielleicht passiert morgen etwas Besonderes am Himmel", "Je größer die Öffnung eines Fernrohrs, desto schwächere Sterne zeigt es"],
    correct: 3,
    explain: "Aus einer Hypothese folgt eine Vorhersage, die auch falsch sein könnte: Mit der größeren Öffnung müssten neue Sterne auftauchen — das kann man nachsehen. „Schön“ kann man nicht messen, „nie bemerken“ schließt jede Prüfung aus, und „etwas Besonderes“ sagt nichts Bestimmtes voraus.",
  },
  "quiz-vorstellen": {
    q: "Du erklärst einer Grundschulklasse, wie man Planeten bei anderen Sternen findet. Welcher Satz ist richtig und passt zum Publikum?",
    options: ["Beim Transit sinkt die Lichtkurve um das Quadrat des Radienverhältnisses", "Zieht der Planet vor seinem Stern vorbei, wird der Stern ein kleines bisschen dunkler", "Auf den Fotos der Planeten erkennt man schon Städte", "Die Planeten leuchten hell wie ihr Stern, deshalb findet man sie leicht"],
    correct: 1,
    explain: "Gut vorstellen heißt: sachgerecht und adressatengerecht. Der Satz mit der Lichtkurve stimmt, aber kein Grundschulkind versteht ihn. Die Städte und die hell leuchtenden Planeten klingen spannend, sind aber falsch.",
  },
  "quiz-urknall": {
    q: "Fast alle Galaxien entfernen sich von uns. Was folgt daraus?",
    options: ["Wir stehen in der Mitte des Weltalls", "Unsere Galaxie stößt die anderen ab", "Die Galaxien fliegen in einen leeren Raum hinaus", "Der Raum dehnt sich aus; von jeder Galaxie aus sieht es genauso aus"],
    correct: 3,
    explain: "Denk an Rosinen in einem aufgehenden Teig: Von jeder Rosine aus entfernen sich alle anderen, und die weiter entfernten schneller. Eine Mitte gibt es dabei nicht. Rückwärts gerechnet waren vor rund 14 Milliarden Jahren alle Abstände winzig — das ist der Urknall.",
  },
  "quiz-weltbilder": {
    q: "Wie erklärt Kopernikus, dass der Mars manchmal rückwärts wandert?",
    options: ["Die Erde überholt den Mars auf ihrer schnelleren Innenbahn", "Der Mars kehrt auf seiner Bahn wirklich um", "Der Mond zieht den Mars zurück", "Die Sonne wandert um den Mars herum"],
    correct: 0,
    explain: "Mit der Sonne in der Mitte braucht man keine zusätzlichen Kreise: Die Erde läuft innen und schneller. Beim Überholen dreht sich unsere Blickrichtung zum Mars für etwa zehn Wochen zurück — er selbst läuft ruhig weiter.",
  },
};

// ================= Start =================

const REGLER = [
  [["ss-p", "ss-d"], renderSonnensystem],
  [["gr-v", "gr-t"], renderGravitation],
  [["lj-z"], renderLichtjahr],
  [["te-k", "te-g"], renderTeleskop],
  [["st-m", "st-p"], renderSterne],
  [["ew-w", "ew-j"], renderNeptun],
  [["ek-f", "ek-s"], renderWeg],
  [["fo-t", "fo-p"], renderForschung],
  [["uk-s", "uk-d"], renderUrknall],
  [["wb-m", "wb-t"], renderWeltbilder],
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
