// Seite 1 „Atome und ihre Strahlung“ der Einheit „Atombau und ionisierende Strahlung“ (Physik, Klasse 9; TF 5, Kapitel 1).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht:
//   1. Streuversuch: Ladung, Elektron, α-Teilchen als positiv geladene Sonde; Trefferwahrscheinlichkeit = Verhältnis der
//      Kreisflächen (r_K : r_A)² — Kreisfläche aus der Mathematik der Klasse 8
//   2. Atomkern: Protonen und Neutronen, Z, N, A = Z + N, Nuklid, Isotop, Ion, stabil oder instabil
//   3. Nachweis: Ionisation, Zählrohr, Impulse, Zählrate, Nullrate, Schwankung (Gesetz der großen Zahlen)
//   4. Strahlungsarten: α (Heliumkern), β (Elektron aus dem Kern), γ; Abschirmung mit Modellwerten
//   5. Zerfallsgleichungen und Nuklidkarte: Erhaltung von Massenzahl und Ladung, Zerfallsreihe U-238 → Pb-206
//   6. Halbwertszeit: Münzwurfmodell mit 400 Kernen, Anzahl = Anfangsanzahl · (½)^k nur für ganze k — die
//      Exponentialfunktion kommt in der Mathematik erst in Klasse 10, deshalb gibt es keine Kurve dazwischen.
// Die Übungsaufgaben stehen in atome-und-strahlung-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { diagramm, punkt, balken, pfeil, zufall, impulsZeiten, SYMBOL, NAME, nuklid } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./atome-und-strahlung-aufgaben.js?v=1";

// ================= 1. Streuversuch =================

// Der Kernradius als Bruchteil des Atomradius: r_K = r_A : TEILER. Ein Anteil statt einer Länge, damit der Kern nie
// größer als das Atom werden kann.
export const TEILER = [2, 3, 5, 10, 20];
const R_ATOM = 118, MITTE = { x: 150, y: 152 }, VORBEI = 24, ABGELENKT = 12;
// Ein fester Startwert: Mehr Teilchen heißt dieselben Teilchen und neue dazu; ein kleinerer Kern lässt dieselben
// Teilchen auftreffen, nur trifft er weniger davon.
const SV_START = 31415;

export function streuTeilchen(n) {
  const rnd = zufall(SV_START);
  // Gleichmäßig über die Kreisfläche verteilt: Radius über die Wurzel, sonst häuften sich die Punkte in der Mitte.
  return Array.from({ length: n }, () => { const u = rnd(), w = rnd() * 2 * Math.PI; return { b: Math.sqrt(u), w }; });
}

function renderStreuversuch() {
  const teiler = TEILER[reglerZahl("sv-k")], n = reglerZahl("sv-n"), q = 1 / teiler;
  setzeHtml("sv-k-anzeige", `r<sub>A</sub> : ${teiler}`);
  setzeText("sv-n-anzeige", num(n));
  const teilchen = streuTeilchen(n);
  const svg = flaeche(600, 310, "Streuversuch: Treffer auf einem Atom");
  svg.appendChild(svgText(MITTE.x, 18, "ein Atom von vorn", { class: "as-klein" }));
  svg.appendChild(svgEl("circle", { cx: MITTE.x, cy: MITTE.y, r: R_ATOM, class: "as-atom", "data-rolle": "atom", "data-r": String(R_ATOM) }));
  svg.appendChild(svgEl("circle", { cx: MITTE.x, cy: MITTE.y, r: (R_ATOM * q).toFixed(3), class: "as-kern", "fill-opacity": 0.25, "data-rolle": "kern", "data-r": (R_ATOM * q).toFixed(3) }));
  let treffer = 0;
  for (const t of teilchen) {
    const kern = t.b < q;
    if (kern) treffer++;
    svg.appendChild(svgEl("circle", { cx: (MITTE.x + R_ATOM * t.b * Math.cos(t.w)).toFixed(2), cy: (MITTE.y + R_ATOM * t.b * Math.sin(t.w)).toFixed(2), r: kern ? 2.6 : 1.5, class: kern ? "as-treffer kern" : "as-treffer", "data-rolle": kern ? "treffer-kern" : "treffer" }));
  }
  // Seitenansicht: dieselben Teilchen in derselben Höhe. Gezeichnet werden die ersten 24, die vorbeifliegen, und bis zu 12
  // Treffer — alle wären bei 2000 Teilchen nur noch ein Fleck.
  const FOLIE = 455;
  svg.appendChild(svgText(465, 18, "von der Seite", { class: "as-klein" }));
  svg.appendChild(svgEl("rect", { x: FOLIE - 3, y: MITTE.y - R_ATOM, width: 6, height: 2 * R_ATOM, class: "as-absorber", "data-rolle": "folie" }));
  svg.appendChild(svgText(FOLIE, MITTE.y + R_ATOM + 16, "Goldfolie", { class: "as-klein" }));
  let vorbei = 0, ab = 0;
  for (const t of teilchen) {
    const y = MITTE.y + R_ATOM * t.b * Math.sin(t.w), kern = t.b < q;
    if (kern ? ab >= ABGELENKT : vorbei >= VORBEI) continue;
    if (kern) {
      ab++;
      // Ablenkwinkel im Modell: ein zentraler Treffer prallt zurück, ein Streifschuss wird nur wenig abgelenkt.
      const winkel = Math.PI * (1 - t.b / q), seite = Math.sin(t.w) < 0 ? -1 : 1;
      const x2 = FOLIE + 95 * Math.cos(winkel), y2 = y + seite * 95 * Math.sin(winkel);
      svg.appendChild(svgEl("path", { d: `M 330 ${y.toFixed(2)} L ${FOLIE} ${y.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`, class: "as-bahn abgelenkt", "data-rolle": "bahn-abgelenkt" }));
    } else {
      vorbei++;
      svg.appendChild(svgEl("path", { d: `M 330 ${y.toFixed(2)} L 590 ${y.toFixed(2)}`, class: "as-bahn", "data-rolle": "bahn" }));
    }
  }
  pfeil(svg, 330, MITTE.y + R_ATOM + 30, 380, MITTE.y + R_ATOM + 30, "orange", { "data-rolle": "richtung" });
  svg.appendChild(svgText(386, MITTE.y + R_ATOM + 34, "α-Teilchen", { class: "as-orange-text", "text-anchor": "start" }));
  zeige("sv-mount", svg);
  const anteil = treffer / n, erwartet = q * q;
  setzeHtml("sv-bilanz",
    `Den Kern getroffen und abgelenkt: <strong data-rolle="treffer">${num(treffer)}</strong> von ${num(n)} Teilchen, Anteil ${zeichen(anteil * 100, 1)} <strong data-rolle="anteil">${num(anteil * 100, 1)}</strong> %<br>` +
    `Erwartet: P = (r<sub>K</sub> : r<sub>A</sub>)² = (1 : ${teiler})² = 1 : ${num(teiler * teiler)} ${zeichen(erwartet * 100, 2)} <strong data-rolle="erwartet">${num(erwartet * 100, 2)}</strong> %, also etwa ${num(n * erwartet, 1)} Treffer`);
  setzeText("sv-text", `Von ${num(n)} Teilchen fliegen ${num(n - treffer)} fast ungestört durch das Atom; nur ${num(treffer)} treffen den Kern und werden abgelenkt. Je kleiner der Kern, desto seltener — beim echten Atom mit einem 100.000-mal kleineren Kern fast nie.`);
}

// ================= 2. Atomkern =================

// Stabile Nuklide bis Neon (Z-A) und die Halbwertszeiten bekannter instabiler. Alle übrigen Kombinationen sind instabil.
export const STABIL = new Set(["1-1", "1-2", "2-3", "2-4", "3-6", "3-7", "4-9", "5-10", "5-11", "6-12", "6-13", "7-14", "7-15", "8-16", "8-17", "8-18", "9-19", "10-20", "10-21", "10-22"]);
export const HWZ_KLEIN = { "1-3": "12,3 a", "4-7": "53 d", "4-10": "1,4 Millionen a", "6-11": "20 min", "6-14": "5730 a", "7-13": "10 min", "8-15": "2 min", "9-18": "110 min" };

function renderAtomkern() {
  const Z = reglerZahl("ak-z"), N = reglerZahl("ak-n"), e = reglerZahl("ak-e"), A = Z + N, ladung = Z - e;
  setzeText("ak-z-anzeige", String(Z));
  setzeText("ak-n-anzeige", String(N));
  setzeText("ak-e-anzeige", String(e));
  const svg = flaeche(600, 300, "Atom aus Protonen, Neutronen und Elektronen");
  const M = { x: 160, y: 150 }, RH = 112;
  svg.appendChild(svgEl("circle", { cx: M.x, cy: M.y, r: RH, class: "as-huelle", "data-rolle": "huelle" }));
  // Der Kern: Kugeln auf einer Sonnenblumenspirale, Protonen gleichmäßig zwischen die Neutronen verteilt.
  const r = 8, gold = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < A; i++) {
    const rad = 9 * Math.sqrt(i + 0.5), w = i * gold;
    const proton = Math.floor(((i + 1) * Z) / A) > Math.floor((i * Z) / A);
    svg.appendChild(svgEl("circle", { cx: (M.x + rad * Math.cos(w)).toFixed(2), cy: (M.y + rad * Math.sin(w)).toFixed(2), r, class: proton ? "as-proton" : "as-neutron", "data-rolle": proton ? "proton" : "neutron" }));
  }
  for (let i = 0; i < e; i++) {
    const w = -Math.PI / 2 + (2 * Math.PI * i) / e;
    svg.appendChild(svgEl("circle", { cx: (M.x + RH * Math.cos(w)).toFixed(2), cy: (M.y + RH * Math.sin(w)).toFixed(2), r: 5, class: "as-elektron", "data-rolle": "elektron" }));
  }
  svg.appendChild(svgText(M.x, 292, "nicht maßstäblich: Der Kern wäre 100.000-mal kleiner", { class: "as-klein" }));
  // Rechts das Nuklid: Massenzahl oben, Ordnungszahl unten, Kurzzeichen groß.
  const X0 = 360;
  svg.appendChild(svgEl("rect", { x: X0, y: 40, width: 200, height: 120, rx: 8, class: "as-feld" }));
  const sa = svgText(X0 + 82, 88, String(A), { class: "as-text", "text-anchor": "end", style: "font-size:18px", "data-rolle": "massenzahl" });
  const sz = svgText(X0 + 82, 132, String(Z), { class: "as-text", "text-anchor": "end", style: "font-size:18px", "data-rolle": "ordnungszahl" });
  const ss = svgText(X0 + 90, 128, SYMBOL[Z], { class: "as-titel", "text-anchor": "start", style: "font-size:46px", "data-rolle": "symbol" });
  svg.append(sa, sz, ss);
  const stabil = STABIL.has(`${Z}-${A}`), hwz = HWZ_KLEIN[`${Z}-${A}`];
  svg.appendChild(svgText(X0 + 100, 186, `${NAME[Z]}-${A}`, { class: "as-text", "data-rolle": "name" }));
  svg.appendChild(svgText(X0 + 100, 210, ladung === 0 ? "neutrales Atom" : `Ion, Ladung ${ladung > 0 ? "+" : "−"}${Math.abs(ladung)}`, { class: ladung === 0 ? "as-klein" : "as-violett-text", "data-rolle": "ladung" }));
  svg.appendChild(svgText(X0 + 100, 236, stabil ? "stabil" : hwz ? `instabil — Halbwertszeit ${hwz}` : "instabil — zerfällt", { class: stabil ? "as-gruen-text" : "as-rot-text", "data-rolle": "stabil" }));
  zeige("ak-mount", svg);
  const lad = `${Z} · (+1) + ${e} · (−1) = ${ladung > 0 ? "+" : ladung < 0 ? "−" : ""}${Math.abs(ladung)}`;
  setzeHtml("ak-bilanz",
    `Z = <strong data-rolle="z">${Z}</strong> Protonen → ${NAME[Z]} (${SYMBOL[Z]}) &nbsp; A = Z + N = ${Z} + ${N} = <strong data-rolle="a">${A}</strong> &nbsp; Nuklid ${nuklid(A, Z)}<br>` +
    `Ladung: ${lad} → <strong data-rolle="art">${ladung === 0 ? "neutrales Atom" : (ladung > 0 ? "positives" : "negatives") + " Ion"}</strong>`);
  setzeText("ak-text", (stabil ? `${NAME[Z]}-${A} ist stabil.` : `${NAME[Z]}-${A} ist instabil: Der Kern zerfällt${hwz ? ", die Hälfte in " + hwz : ""}.`) +
    ` Ändere die Neutronen: Es bleibt ${NAME[Z]}, aber ein anderes Isotop. Ändere die Elektronen: Es bleibt dasselbe Nuklid, nur die Ladung ändert sich.`);
}

// ================= 3. Nachweis mit dem Zählrohr =================

export const NULLRATE = 24;                                     // Impulse/min, im Mittel
export const PRAEPARAT = { kein: 0, schwach: 60, stark: 300 };  // Nettozählrate im Mittel, Impulse/min
const PNR = { kein: 1, schwach: 2, stark: 3 };

// Eine Messung: die Zeitpunkte der Impulse (in Minuten) für Präparat, Messzeit und Nummer — immer dieselben.
export function messung(praeparat, t, nr) {
  const rnd = zufall(7919 * PNR[praeparat] + 131 * t + nr);
  return impulsZeiten(rnd, (PRAEPARAT[praeparat] + NULLRATE) * t).map((s) => s * t);
}

function renderZaehlrohr() {
  const pr = wahl("zr-praeparat"), t = reglerZahl("zr-t"), nr = reglerZahl("zr-nr");
  setzeText("zr-t-anzeige", `${t} min`);
  setzeText("zr-nr-anzeige", String(nr));
  const zeiten = messung(pr, t, nr), N = zeiten.length, rate = N / t;
  const alle = [1, 2, 3, 4, 5].map((k) => messung(pr, t, k).length / t), mittel = alle.reduce((a, b) => a + b, 0) / 5;
  const svg = flaeche(600, 330, "Impulse des Zählrohrs und Zählraten");
  // Oben die Zeitleiste der Messung: jeder Impuls ein Strich.
  const x0 = 40, x1 = 570, X = (s) => x0 + ((x1 - x0) * s) / t;
  svg.appendChild(svgText(x0, 22, `Impulse während ${t} min`, { class: "as-klein", "text-anchor": "start" }));
  const leiste = svgEl("g", { "data-leiste": "impulse" });
  svg.appendChild(leiste);
  leiste.appendChild(svgEl("rect", { x: x0, y: 30, width: x1 - x0, height: 34, class: "as-feld" }));
  for (let k = 0; k <= t; k++) {
    leiste.appendChild(svgEl("line", { x1: X(k).toFixed(2), x2: X(k).toFixed(2), y1: 64, y2: 70, class: "as-skala", "data-wert-x": String(k) }));
    leiste.appendChild(svgText(X(k), 82, `${k}`, { class: "as-klein" }));
  }
  for (const s of zeiten) leiste.appendChild(svgEl("line", { x1: X(s).toFixed(2), x2: X(s).toFixed(2), y1: 33, y2: 61, class: "as-impuls", "data-rolle": "impuls" }));
  svg.appendChild(svgText(x1, 82, "min", { class: "as-klein", "text-anchor": "start", dx: 6 }));
  // Unten die fünf Messungen mit derselben Einstellung: Sie schwanken, ihr Mittelwert weniger.
  const ymax = { kein: 60, schwach: 150, stark: 450 }[pr], ys = { kein: 10, schwach: 25, stark: 50 }[pr];
  const d = diagramm(svg, { name: "zaehlraten", x0: 90, y0: 120, b: 420, h: 150, xmin: 0.5, xmax: 5.5, ymin: 0, ymax, xSchritt: 1, ySchritt: ys, xStellen: 0, yStellen: 0, xName: "Messung Nr.", yName: "Zählrate in Impulse/min" });
  d.g.appendChild(svgEl("line", { x1: d.X(0.5), x2: d.X(5.5), y1: d.Y(NULLRATE).toFixed(2), y2: d.Y(NULLRATE).toFixed(2), class: "as-hilfe", "data-rolle": "nullrate" }));
  d.g.appendChild(svgText(d.X(5.5) + 4, d.Y(NULLRATE) + 4, "Nullrate", { class: "as-klein", "text-anchor": "start" }));
  d.g.appendChild(svgEl("line", { x1: d.X(0.5), x2: d.X(5.5), y1: d.Y(mittel).toFixed(2), y2: d.Y(mittel).toFixed(2), class: "as-mitte", "data-rolle": "mittel" }));
  d.g.appendChild(svgText(d.X(5.5) + 4, d.Y(mittel) - 4, "Mittelwert", { class: "as-gruen-text", "text-anchor": "start" }));
  alle.forEach((w, i) => punkt(d, i + 1, w, i + 1 === nr ? "as-punkt" : "as-punkt blau", { "data-rolle": i + 1 === nr ? "jetzt" : "messung" }));
  zeige("zr-mount", svg);
  const netto = rate - NULLRATE;
  setzeHtml("zr-bilanz",
    `Gezählt: <strong data-rolle="impulse">${num(N)}</strong> Impulse in ${t} min → Zählrate = ${num(N)} : ${t} min ${zeichen(rate, 2)} <strong data-rolle="zaehlrate">${num(rate, 2)}</strong> Impulse/min<br>` +
    `Nettozählrate = ${num(rate, 2)} − ${NULLRATE} ${zeichen(netto, 2)} <strong data-rolle="netto">${num(netto, 2)}</strong> Impulse/min &nbsp; Mittelwert der fünf Messungen: <strong data-rolle="mittelwert">${num(mittel, 2)}</strong> Impulse/min`);
  setzeText("zr-text", pr === "kein"
    ? "Ohne Präparat misst das Zählrohr nur die Nullrate. Dass die Nettozählrate nicht genau 0 ist, ist Zufall — miss länger, dann kommt sie näher an 0."
    : `Die fünf Messungen ergeben verschiedene Zählraten — jeder Zerfall ist Zufall. Bei ${t} min Messzeit liegen sie ${t >= 6 ? "schon recht dicht" : "noch weit"} beieinander; je länger die Messung, desto näher kommen sie dem Mittelwert.`);
}

// ================= 4. Strahlungsarten und Abschirmung =================

// Modellwerte: Nettozählrate ohne Absorber 600 Impulse/min, dahinter dieser Anteil. 1 cm Blei halbiert die γ-Strahlung —
// eine runde Modellzahl, wirklich hängt das von ihrer Energie ab.
export const OHNE = 600;
export const ANTEIL = { alpha: [1, 0, 0, 0, 0], beta: [1, 0.9, 0, 0, 0], gamma: [1, 1, 0.97, 0.5, 0.03] };
export const ABSORBER = ["keinem Absorber", "einem Blatt Papier", "5 mm Aluminium", "1 cm Blei", "5 cm Blei"];
const KURZ = ["ohne", "Papier", "5 mm Al", "1 cm Blei", "5 cm Blei"];
const DICKE = [0, 2, 8, 16, 40], KLASSE = ["", "papier", "alu", "blei", "blei"];
const ZEICHEN = { alpha: "α", beta: "β", gamma: "γ" };

function renderAbschirmung() {
  const art = wahl("ab-art"), ab = Number(wahl("ab-absorber")), anteil = ANTEIL[art][ab];
  const netto = OHNE * anteil, gemessen = netto + NULLRATE;
  const svg = flaeche(600, 340, "Strahlung hinter einem Absorber");
  // Oben der Aufbau: Präparat, Absorber, Zählrohr.
  svg.appendChild(svgEl("rect", { x: 40, y: 52, width: 46, height: 36, rx: 4, class: "as-koerper grau", "data-rolle": "praeparat" }));
  svg.appendChild(svgText(63, 104, "Präparat", { class: "as-klein" }));
  svg.appendChild(svgEl("rect", { x: 470, y: 58, width: 96, height: 24, rx: 12, class: "as-koerper", "data-rolle": "zaehlrohr" }));
  svg.appendChild(svgText(518, 104, "Zählrohr", { class: "as-klein" }));
  const xa = 260;
  svg.appendChild(svgEl("line", { x1: 86, x2: ab ? xa : 470, y1: 70, y2: 70, class: `as-strahl ${art}`, "data-rolle": "strahl-vor" }));
  if (ab) {
    svg.appendChild(svgEl("rect", { x: xa, y: 36, width: DICKE[ab], height: 68, class: `as-absorber ${KLASSE[ab]}`, "data-rolle": "absorber" }));
    svg.appendChild(svgText(xa + DICKE[ab] / 2, 118, KURZ[ab], { class: "as-klein" }));
  }
  // Hinter dem Absorber: so kräftig, wie viel durchkommt — bei nichts gar keine Linie.
  if (ab && anteil > 0) svg.appendChild(svgEl("line", { x1: xa + DICKE[ab], x2: 470, y1: 70, y2: 70, class: `as-strahl ${art}`, "stroke-opacity": (0.55 * anteil).toFixed(3), "data-rolle": "strahl-nach", "data-anteil": String(anteil) }));
  svg.appendChild(svgText(170, 46, `${ZEICHEN[art]}-Strahlung`, { class: art === "alpha" ? "as-orange-text" : art === "beta" ? "as-blau-text" : "as-violett-text" }));
  // Unten die Nettozählraten hinter allen fünf Absorbern; der gewählte grün.
  const d = diagramm(svg, { name: "abschirmung", x0: 80, y0: 150, b: 470, h: 140, xmin: -0.5, xmax: 4.5, ymin: 0, ymax: 600, xSchritt: 1, ySchritt: 100, xStellen: 0, yStellen: 0, xText: (k) => KURZ[k], xName: "", yName: "Nettozählrate in Impulse/min" });
  ANTEIL[art].forEach((a, k) => balken(d, k, OHNE * a, 0.6, { class: k === ab ? "as-balken aktiv" : "as-balken", "data-rolle": k === ab ? "balken-jetzt" : `balken-${k}` }));
  zeige("ab-mount", svg);
  const pct = anteil * 100;
  setzeHtml("ab-bilanz",
    `Zählrate hinter ${ABSORBER[ab]}: <strong data-rolle="gemessen">${num(gemessen)}</strong> Impulse/min &nbsp; − Nullrate ${NULLRATE} = Nettozählrate <strong data-rolle="netto">${num(netto)}</strong> Impulse/min<br>` +
    `Anteil: ${num(netto)} : ${OHNE} = <strong data-rolle="anteil">${num(pct, 1)}</strong> % der Nettozählrate ohne Absorber (Modellwerte)`);
  const satz = {
    alpha: ab === 0 ? "α-Teilchen kommen in Luft nur wenige Zentimeter weit — hier steht das Zählrohr nah genug." : "Schon ein Blatt Papier hält alle α-Teilchen auf: Das Zählrohr misst nur noch die Nullrate.",
    beta: ab === 0 ? "β-Strahlung kommt in Luft einige Meter weit." : ab === 1 ? "Papier hält nur wenige β-Elektronen auf, die meisten kommen hindurch." : `Hinter ${ABSORBER[ab]} kommt keine β-Strahlung mehr an — nur die Nullrate bleibt.`,
    gamma: ab <= 1 ? "γ-Strahlung geht durch Luft und Papier fast ungeschwächt." : ab === 2 ? "Auch Aluminium schwächt γ-Strahlung kaum." : ab === 3 ? "1 cm Blei halbiert die γ-Strahlung im Modell — aber ganz hält es sie nicht auf." : "Selbst hinter 5 cm Blei kommen noch 3 % an: γ-Strahlung wird geschwächt, nie ganz abgeschirmt.",
  }[art];
  setzeText("ab-text", satz);
}

// ================= 5. Zerfallsreihe in der Nuklidkarte =================

// Die Uran-Radium-Reihe: Ordnungszahl, Massenzahl, Zerfallsart und Halbwertszeit (gerundet).
export const REIHE = [
  { z: 92, a: 238, art: "alpha", T: "4,5 Milliarden a" }, { z: 90, a: 234, art: "beta", T: "24 d" }, { z: 91, a: 234, art: "beta", T: "1,2 min" },
  { z: 92, a: 234, art: "alpha", T: "245.500 a" }, { z: 90, a: 230, art: "alpha", T: "75.380 a" }, { z: 88, a: 226, art: "alpha", T: "1600 a" },
  { z: 86, a: 222, art: "alpha", T: "3,8 d" }, { z: 84, a: 218, art: "alpha", T: "3,1 min" }, { z: 82, a: 214, art: "beta", T: "27 min" },
  { z: 83, a: 214, art: "beta", T: "20 min" }, { z: 84, a: 214, art: "alpha", T: "weniger als 0,001 s" }, { z: 82, a: 210, art: "beta", T: "22 a" },
  { z: 83, a: 210, art: "beta", T: "5 d" }, { z: 84, a: 210, art: "alpha", T: "138 d" }, { z: 82, a: 206, art: "stabil", T: "" },
];
const NK = { n0: 123, n1: 147, z0: 82, z1: 92, x0: 64, y0: 22, zelle: 21 };
const NK_UNTEN = NK.y0 + (NK.z1 - NK.z0 + 1) * NK.zelle;
const nkX = (n) => NK.x0 + (n - NK.n0) * NK.zelle, nkY = (z) => NK.y0 + (NK.z1 - z) * NK.zelle;
const nkName = (k) => `${NAME[k.z]}-${k.a}`;

function renderNuklidkarte() {
  const s = reglerZahl("nk-schritt"), jetzt = REIHE[s];
  setzeText("nk-schritt-anzeige", s === 0 ? "Start" : `${s} von 14`);
  const svg = flaeche(600, 300, "Zerfallsreihe von Uran-238 in der Nuklidkarte");
  const g = svgEl("g", { "data-karte": "nuklide" });
  svg.appendChild(g);
  // Achsen: Marken mit data-wert-x (Neutronenzahl, unten) und data-wert (Ordnungszahl, links), in der Mitte der Felder.
  for (let n = 124; n <= 146; n += 2) {
    g.appendChild(svgEl("line", { x1: (nkX(n) + NK.zelle / 2).toFixed(2), x2: (nkX(n) + NK.zelle / 2).toFixed(2), y1: NK_UNTEN, y2: NK_UNTEN + 5, class: "as-skala", "data-wert-x": String(n) }));
    g.appendChild(svgText(nkX(n) + NK.zelle / 2, NK_UNTEN + 17, String(n), { class: "as-achsentext" }));
  }
  for (let z = 82; z <= 92; z++) {
    g.appendChild(svgEl("line", { x1: NK.x0 - 5, x2: NK.x0, y1: (nkY(z) + NK.zelle / 2).toFixed(2), y2: (nkY(z) + NK.zelle / 2).toFixed(2), class: "as-skala", "data-wert": String(z) }));
    g.appendChild(svgText(NK.x0 - 8, nkY(z) + NK.zelle / 2 + 4, `${z} ${SYMBOL[z]}`, { class: "as-achsentext", "text-anchor": "end" }));
  }
  g.appendChild(svgText(NK.x0 + (NK.n1 - NK.n0) * NK.zelle, NK_UNTEN + 32, "Neutronenzahl N", { class: "as-achsentext", "text-anchor": "end" }));
  g.appendChild(svgText(NK.x0 - 50, NK.y0 - 8, "Ordnungszahl Z", { class: "as-achsentext", "text-anchor": "start" }));
  REIHE.forEach((k, i) => {
    const n = k.a - k.z, x = nkX(n), y = nkY(k.z);
    const kl = `as-nuklid ${k.art === "stabil" ? "stabil" : k.art}${i === s ? " jetzt" : ""}`;
    // Ein halber Bildpunkt Rand ringsum: So liegt die Mitte des Felds genau unter der Marke seiner Neutronen- und Ordnungszahl.
    g.appendChild(svgEl("rect", { x: x + 0.5, y: y + 0.5, width: NK.zelle - 1, height: NK.zelle - 1, class: kl, "fill-opacity": i > s ? 0.45 : 1, "data-rolle": "nuklid", "data-z": String(k.z), "data-a": String(k.a), "data-n": String(n), "data-schritt": String(i) }));
    g.appendChild(svgText(x + NK.zelle / 2, y + 9.5, SYMBOL[k.z], { class: `as-nuklid-text${k.art === "stabil" ? " hell" : ""}` }));
    g.appendChild(svgText(x + NK.zelle / 2, y + 18.5, String(k.a), { class: `as-nuklid-text${k.art === "stabil" ? " hell" : ""}`, "font-size": 8 }));
  });
  // Die bisherigen Schritte als Pfeile von Feldmitte zu Feldmitte, ein Stück gekürzt, damit die Spitze sichtbar bleibt.
  for (let i = 0; i < s; i++) {
    const a = REIHE[i], b = REIHE[i + 1], ax = nkX(a.a - a.z) + NK.zelle / 2, ay = nkY(a.z) + NK.zelle / 2, bx = nkX(b.a - b.z) + NK.zelle / 2, by = nkY(b.z) + NK.zelle / 2;
    const L = Math.hypot(bx - ax, by - ay), k = 7 / L;
    pfeil(g, ax + (bx - ax) * k, ay + (by - ay) * k, bx - (bx - ax) * k, by - (by - ay) * k, a.art === "alpha" ? "orange" : "blau", { "data-rolle": "schritt", "data-art": a.art });
  }
  // Die Legende links oben: Dort liegt kein Nuklid der Reihe (kleine Neutronenzahl bei großer Ordnungszahl).
  [["alpha", "α-Strahler"], ["beta", "β-Strahler"], ["stabil", "stabil"]].forEach(([kl, t], i) => {
    svg.appendChild(svgEl("rect", { x: 92, y: 30 + 18 * i, width: 12, height: 12, class: `as-nuklid ${kl}` }));
    svg.appendChild(svgText(110, 40 + 18 * i, t, { class: "as-klein", "text-anchor": "start" }));
  });
  zeige("nk-mount", svg);
  const na = REIHE.slice(0, s).filter((k) => k.art === "alpha").length, nb = s - na;
  let html;
  if (s === 0) {
    html = `Start: ${nuklid(238, 92)} (Uran-238), Halbwertszeit ${jetzt.T} — ein α-Strahler`;
  } else {
    const m = REIHE[s - 1], alpha = m.art === "alpha", teil = alpha ? nuklid(4, 2) : nuklid(0, "−1", "e");
    html = `Schritt ${s}, ${alpha ? "α" : "β"}-Zerfall: <span data-rolle="gleichung">${nuklid(m.a, m.z)} → ${nuklid(jetzt.a, jetzt.z)} + ${teil}</span><br>` +
      `oben: ${m.a} = ${jetzt.a} + ${alpha ? 4 : 0} &nbsp; unten: ${m.z} = ${jetzt.z} + ${alpha ? "2" : "(−1)"} &nbsp; Tochterkern <strong data-rolle="tochter">${nkName(jetzt)}</strong>` +
      (jetzt.art === "stabil" ? " — stabil, die Reihe endet" : `, Halbwertszeit ${jetzt.T}`) +
      `<br>bisher <strong data-rolle="alpha">${na}</strong> α-Zerfälle und <strong data-rolle="beta">${nb}</strong> β-Zerfälle: A = 238 − ${na} · 4 = <strong data-rolle="a">${238 - 4 * na}</strong>, Z = 92 − ${na} · 2 + ${nb} = <strong data-rolle="z">${92 - 2 * na + nb}</strong>`;
  }
  setzeHtml("nk-bilanz", html);
  setzeText("nk-text", s === 0
    ? "Schieb den Regler: Jeder α-Zerfall springt zwei Felder nach links unten, jeder β-Zerfall ein Feld nach links oben."
    : s === 14 ? "Nach 8 α- und 6 β-Zerfällen ist aus Uran-238 stabiles Blei-206 geworden. Deshalb steckt in uranhaltigem Gestein immer auch Blei — und Radon, ein radioaktives Gas, das aus dem Boden in Keller dringen kann."
      : `${nkName(REIHE[s - 1])} ist zu ${nkName(jetzt)} zerfallen: ${REIHE[s - 1].art === "alpha" ? "zwei Protonen und zwei Neutronen weniger" : "ein Neutron ist zu einem Proton geworden"}.`);
}

// ================= 6. Halbwertszeit =================

export const HW_NUKLID = { iod: { name: "Iod-131", T: 8, einheit: "d" }, radon: { name: "Radon-222", T: 3.8, einheit: "d" }, caesium: { name: "Cäsium-137", T: 30, einheit: "a" }, kohlenstoff: { name: "Kohlenstoff-14", T: 5730, einheit: "a" } };
export const KERNE = 400;

// Ein Versuch: 400 Kerne, in jeder Halbwertszeit ein Münzwurf je noch vorhandenem Kern. Liefert für jeden Kern die Zahl
// der Halbwertszeiten, die er überlebt (9 = alle acht).
export function zerfallsversuch(nr) {
  const rnd = zufall(2718 + 97 * nr);
  return Array.from({ length: KERNE }, () => { let k = 0; while (k < 8 && rnd() < 0.5) k++; return k; });
}

function renderHalbwertszeit() {
  const nu = HW_NUKLID[wahl("hw-nuklid")], k = reglerZahl("hw-k"), nr = reglerZahl("hw-nr");
  setzeText("hw-k-anzeige", `${k} (t = ${num(k * nu.T, 1)} ${nu.einheit})`);
  setzeText("hw-nr-anzeige", String(nr));
  const leben = zerfallsversuch(nr), anzahl = (j) => leben.filter((l) => l >= j).length;
  const svg = flaeche(600, 320, "Zerfall von 400 Kernen");
  leben.forEach((l, i) => {
    const x = 26 + (i % 20) * 11.2, y = 30 + Math.floor(i / 20) * 11.2, da = l >= k;
    svg.appendChild(svgEl("circle", { cx: x.toFixed(2), cy: y.toFixed(2), r: 4.2, class: da ? "as-kern-voll" : "as-kern-zerfallen", "data-rolle": da ? "kern" : "zerfallen" }));
  });
  svg.appendChild(svgText(132, 270, `${num(anzahl(k))} von 400 Kernen noch da`, { class: "as-text" }));
  const d = diagramm(svg, { name: "zerfall", x0: 320, y0: 30, b: 250, h: 220, xmin: 0, xmax: 8, ymin: 0, ymax: 400, xSchritt: 1, ySchritt: 50, xStellen: 0, yStellen: 0, xName: `Halbwertszeiten k (1 T = ${num(nu.T, 1)} ${nu.einheit})`, yName: "Kerne" });
  for (let j = 0; j <= 8; j++) punkt(d, j, KERNE / 2 ** j, "as-punkt hohl", { "data-rolle": "erwartet", r: 4 });
  for (let j = 0; j <= k; j++) punkt(d, j, anzahl(j), j === k ? "as-punkt" : "as-punkt blau", { "data-rolle": "gezaehlt" });
  zeige("hw-mount", svg);
  const erw = KERNE / 2 ** k;
  setzeHtml("hw-bilanz",
    `t = k · T = ${k} · ${num(nu.T, 1)} ${nu.einheit} = <strong data-rolle="t">${num(k * nu.T, 1)}</strong> ${nu.einheit}<br>` +
    `erwartet: 400 · (½)<sup>${k}</sup> ${zeichen(erw, 2)} <strong data-rolle="erwartet">${num(erw, 2)}</strong> Kerne &nbsp; gezählt: <strong data-rolle="gezaehlt">${num(anzahl(k))}</strong> Kerne, zerfallen: <strong data-rolle="zerfallen">${num(KERNE - anzahl(k))}</strong>`);
  setzeText("hw-text", k === 0
    ? `Am Anfang sind alle 400 Kerne ${nu.name} da. Schieb den Regler eine Halbwertszeit weiter.`
    : `Nach ${k} Halbwertszeiten (${num(k * nu.T, 1)} ${nu.einheit}) sind ${num(anzahl(k))} Kerne übrig — erwartet waren ${num(erw, 2)}. Die Münzwürfe weichen etwas ab, je weniger Kerne übrig sind, desto stärker. Ein anderes Nuklid ändert nur die Zeitachse, nicht die Halbierung.`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-streuversuch": {
    q: "Beim Streuversuch fliegen fast alle α-Teilchen gerade durch die Goldfolie, nur sehr wenige werden stark abgelenkt. Was folgt daraus?",
    options: ["Das Atom ist fast leer, die positive Ladung sitzt in einem winzigen Kern", "Die Goldatome sind für α-Teilchen durchsichtig wie Glas", "Die α-Teilchen sind gar nicht geladen", "Der Kern ist negativ geladen und zieht die Teilchen an"],
    correct: 0,
    explain: "Wäre die positive Ladung über das ganze Atom verteilt, würde jedes Teilchen ein wenig abgelenkt, keines stark. Dass fast alle ungestört durchfliegen und nur wenige stark abprallen, zeigt einen winzigen, positiven Kern, der die positiven α-Teilchen abstößt.",
  },
  "quiz-atomkern": {
    q: "Ein Atomkern besteht aus 6 Protonen und 8 Neutronen. Welches Nuklid ist es?",
    options: ["Sauerstoff-14", "Kohlenstoff-14", "Kohlenstoff-8", "Stickstoff-14"],
    correct: 1,
    explain: "Die Ordnungszahl Z = 6 bestimmt das Element: Kohlenstoff. Die Massenzahl ist A = Z + N = 6 + 8 = 14. Kohlenstoff-8 nennt die Neutronenzahl statt der Massenzahl, Stickstoff hätte 7 Protonen.",
  },
  "quiz-nachweis": {
    q: "Ohne Präparat zählt das Zählrohr 120 Impulse in 5 min, mit Präparat 1320 Impulse in 5 min. Wie groß ist die Nettozählrate des Präparats?",
    options: ["264 Impulse/min", "1200 Impulse/min", "240 Impulse/min", "288 Impulse/min"],
    correct: 2,
    explain: "Zählrate mit Präparat: 1320 : 5 min = 264 Impulse/min; Nullrate: 120 : 5 min = 24 Impulse/min. Netto: 264 − 24 = 240 Impulse/min. 264 vergisst die Nullrate, 1200 teilt nicht durch die Messzeit.",
  },
  "quiz-strahlungsarten": {
    q: "Hinter einem Blatt Papier misst das Zählrohr nur noch die Nullrate, ohne Papier deutlich mehr. Welche Strahlung sendet das Präparat aus?",
    options: ["β-Strahlung", "γ-Strahlung", "β- und γ-Strahlung", "α-Strahlung"],
    correct: 3,
    explain: "Nur α-Teilchen werden schon von einem Blatt Papier ganz aufgehalten. β-Strahlung käme zum großen Teil durch das Papier, γ-Strahlung fast vollständig.",
  },
  "quiz-nuklidkarte": {
    q: "Wohin springt ein Kern in der Nuklidkarte (N nach rechts, Z nach oben) bei einem β-Zerfall?",
    options: ["Ein Feld nach links und eines nach oben", "Zwei Felder nach links und zwei nach unten", "Ein Feld nach rechts", "Er bleibt auf seinem Feld"],
    correct: 0,
    explain: "Beim β-Zerfall wird ein Neutron zu einem Proton: N sinkt um 1 (nach links), Z steigt um 1 (nach oben). Zwei nach links unten ist der α-Zerfall, auf dem Feld bleibt ein Kern nur bei γ-Strahlung.",
  },
  "quiz-halbwertszeit": {
    q: "Ein Präparat enthält 1000 Kerne Iod-131 (Halbwertszeit 8 d). Wie viele sind nach 24 Tagen etwa noch nicht zerfallen?",
    options: ["0", "333", "125", "250"],
    correct: 2,
    explain: "24 d sind 3 Halbwertszeiten: 1000 · (½)³ = 1000 : 8 = 125. Nach zwei Halbwertszeiten wären es 250; 333 entsteht, wenn man durch 3 teilt statt dreimal zu halbieren.",
  },
};

// ================= Start =================

const REGLER = [
  [["sv-k", "sv-n"], renderStreuversuch],
  [["ak-z", "ak-n", "ak-e"], renderAtomkern],
  [["zr-praeparat", "zr-t", "zr-nr"], renderZaehlrohr],
  [["ab-art", "ab-absorber"], renderAbschirmung],
  [["nk-schritt"], renderNuklidkarte],
  [["hw-nuklid", "hw-k", "hw-nr"], renderHalbwertszeit],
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
