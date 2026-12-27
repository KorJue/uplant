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
//   7. Energiedosis D = E : m in Gray, Äquivalenzdosis H = w_R · D in Sievert (w_R = 20 für α, 1 für β und γ — α ionisiert
//      am dichtesten, Abschnitt 4)
//   8. Früh- und Spätschäden auf der Dosisleiter (Zehnerpotenzen gleich weit auseinander — kein Logarithmus, der kommt erst
//      in Klasse 10): Schwelle etwa 500 mSv für Frühschäden, keine Schwelle und etwa 5 % je Sievert für Spätschäden
//   9. Strahlenschutz: Dosisleistung, Abstand (1 : d² — begründet mit der doppelt so breiten und doppelt so hohen Fläche,
//      nicht mit der Kugeloberfläche, die in der Mathematik erst in Klasse 10 kommt), Abschirmung mit Halbierung je
//      Bleiplatte (dieselbe Modellzahl wie in Abschnitt 4: 1 cm Blei halbiert γ), Aufenthaltsdauer
//  10. Radiokarbonmethode: das Alter zu einem gemessenen Anteil suchen. Nur hier sind die Punkte aus Abschnitt 6 zu einer
//      Kurve verbunden — zum Ablesen; Exponentialfunktion und Logarithmus kommen erst in Klasse 10. Rechnen lässt sich das
//      Alter für ganze Halbwertszeiten, sonst gibt man an, zwischen welchen es liegt.
//  11. Medizin: Szintigrafie und Strahlentherapie, Nutzen und Gefahr abwägen, dazu der Rechercheauftrag (Lehrplan TF 5:
//      „recherchieren über Radioaktivität“, „argumentieren und diskutieren über Nutzen und Gefahren“)
// Die Abschnitte 7 bis 9 standen im Buch und zuerst auch hier auf der zweiten Seite; sie gehören zur Strahlung selbst
// (Vorgabe des Projektinhabers), die zweite Seite beginnt deshalb mit der Kernspaltung.
// Die Übungsaufgaben stehen in atome-und-strahlung-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=2";
import { bruch, diagramm, linienzug, kurvePunkte, punkt, balken, pfeil, zufall, impulsZeiten, SYMBOL, NAME, nuklid } from "./gemeinsam.js?v=2";
import { AUFGABEN } from "./atome-und-strahlung-aufgaben.js?v=3";

// „≈ “ vor einer gerundeten Zahl, nichts vor einer genauen — für Sätze wie „das sind 12,5 %“.
const etwa = (x, st) => (zeichen(x, st) === "=" ? "" : "≈ ");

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

// Text mit tiefgestelltem Teil in einer Zeichnung: teile = [["α: w"], ["R", true], [" = 20"]].
function textMitIndex(x, y, teile, attrs = {}) {
  const t = svgEl("text", Object.assign({ x, y, "text-anchor": "middle" }, attrs));
  for (const [s, tief] of teile) {
    const sp = svgEl("tspan", tief ? { "baseline-shift": "sub", "font-size": "80%" } : {});
    sp.textContent = s;
    t.appendChild(sp);
  }
  return t;
}

// ================= 7. Energiedosis und Äquivalenzdosis =================

// Massen in Stufen: E : m geht für jedes ganze E (mJ) auf höchstens vier Nachkommastellen auf.
export const MASSEN_DQ = [10, 20, 25, 40, 50, 80, 100];
export const WR = [["α", 20, "alpha"], ["β", 1, "beta"], ["γ", 1, "gamma"]];
// Die Achse wächst in Stufen 1, 2, 5 mit der größten Säule (α: 20 · D); dazwischen bleibt sie stehen.
const ACHSE_DQ = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];

function renderDosis() {
  const E = reglerZahl("dq-e"), m = MASSEN_DQ[reglerZahl("dq-m")];
  setzeText("dq-e-anzeige", `${E} mJ`);
  setzeText("dq-m-anzeige", `${m} kg`);
  const D = E / m;   // mJ/kg = mGy
  const svg = flaeche(600, 350, "Energiedosis und Äquivalenzdosis");
  const ymax = ACHSE_DQ.find((s) => s >= 20 * D - 1e-9);
  const G = diagramm(svg, { name: "dosis", x0: 80, y0: 186, b: 480, h: 120, xmin: 0, xmax: 3, ymin: 0, ymax, ySchritt: ymax / 5, yStellen: 2, xName: "", yName: "grau: Energiedosis D in mGy, farbig: Äquivalenzdosis H in mSv" });
  WR.forEach(([name, w, art], i) => {
    const x = i + 0.5, cx = G.X(x), cy = 84;
    balken(G, x - 0.13, D, 0.22, { class: "as-balken null", "data-rolle": "energiedosis", "data-art": art });
    balken(G, x + 0.13, w * D, 0.22, { class: `as-balken ${art}`, "data-rolle": "aequivalenzdosis", "data-art": art });
    G.g.appendChild(textMitIndex(cx, 186 + 120 + 18, [[`${name}-Strahlung: w`], ["R", true], [` = ${w}`]], { class: "as-achsentext" }));
    // Oben eine Zelle mit der Spur eines Teilchens: Jeder Punkt ist ein ionisiertes Molekül (Modell, nicht maßstäblich).
    // α endet nach kurzem Weg in der Zelle und ionisiert dicht, β und γ ziehen durch und treffen in dieser Zelle nur wenig.
    svg.appendChild(svgEl("circle", { cx, cy, r: 46, class: "as-zelle", "data-rolle": "zelle", "data-art": art }));
    svg.appendChild(svgText(cx, cy - 54, `${name}-Strahlung`, { class: "as-text" }));
    let spur, ionen;
    if (art === "alpha") {
      spur = `M ${cx - 72} ${cy + 18} L ${cx + 10} ${cy - 4}`;
      ionen = Array.from({ length: 16 }, (_, j) => { const s = 0.5 + j / 30; return [cx - 72 + 82 * s + (j % 2 ? 2 : -2), cy + 18 - 22 * s + (j % 2 ? -3 : 3)]; });
    } else if (art === "beta") {
      spur = `M ${cx - 72} ${cy - 20} L ${cx - 30} ${cy - 6} L ${cx + 4} ${cy - 22} L ${cx + 36} ${cy + 10} L ${cx + 72} ${cy + 2}`;
      ionen = [[cx - 30, cy - 6], [cx + 4, cy - 22], [cx + 28, cy + 2]];
    } else {
      spur = `M ${cx - 72} ${cy + 6} L ${cx + 72} ${cy - 6}`;
      ionen = [[cx - 26, cy + 4], [cx + 6, cy + 1.5], [cx + 34, cy - 0.5]];
    }
    svg.appendChild(svgEl("path", { d: spur, class: `as-spurlinie ${art}`, "data-rolle": "spur", "data-art": art }));
    ionen.forEach(([ix, iy]) => svg.appendChild(svgEl("circle", { cx: ix.toFixed(2), cy: iy.toFixed(2), r: 2.4, class: "as-ion", "data-rolle": "ion", "data-art": art })));
    svg.appendChild(svgText(cx, cy + 62, art === "alpha" ? "dichte Spur" : "lockere Spur", { class: "as-klein" }));
  });
  zeige("dq-mount", svg);
  const st = 4;
  setzeHtml("dq-bilanz",
    `Energiedosis: D = ${bruch("E", "m")} = ${bruch(`${E} mJ`, `${m} kg`)} ${zeichen(D, st)} <strong data-rolle="d">${num(D, st)}</strong> mGy &nbsp; (1 mJ/kg = 1 mGy)<br>` +
    `Äquivalenzdosis H = w<sub>R</sub> · D: &nbsp; α: 20 · ${num(D, st)} mGy = <strong data-rolle="h-alpha">${num(20 * D, st)}</strong> mSv &nbsp; β und γ: 1 · ${num(D, st)} mGy = <strong data-rolle="h-beta">${num(D, st)}</strong> mSv`);
  setzeText("dq-text", `Jedes Kilogramm des Körpers nimmt ${num(D, st)} mJ auf. Bei β- und γ-Strahlung ist das die Äquivalenzdosis ${num(D, st)} mSv; dieselbe Energie als α-Strahlung zählt 20-mal so viel: ${num(20 * D, st)} mSv. ${m <= 25 ? "Bei kleiner Masse verteilt sich dieselbe Energie auf weniger Kilogramm — die Dosis ist größer." : "Mehr Masse verteilt dieselbe Energie auf mehr Kilogramm — die Dosis ist kleiner."}`);
}

// ================= 8. Früh- und Spätschäden =================

export const STUFEN_H = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
export const RISIKO = 0.05;      // zusätzliches Risiko, an Krebs zu sterben, je Sievert (Schätzung für kleine und mittlere Dosen)
export const SCHWELLE = 500;     // mSv: darunter keine Frühschäden
export const NATUR_MSV = 2.1;    // natürliche Jahresdosis in Deutschland
export const BEISPIELE = [[0.02, "Röntgenbild der Lunge"], [0.1, "Flug nach New York und zurück"], [2.1, "natürliche Strahlung im Jahr"],
  [10, "CT des Bauchs"], [20, "Grenzwert im Beruf je Jahr"]];
export const FRUEH = [[500, 1000, "Blutbild verändert"], [1000, 4000, "Strahlenkrankheit"], [4000, 10000, "Lebensgefahr"]];

// Die Dosisleiter: senkrecht, 0,01 mSv unten, 10.000 mSv oben, jede Zehnerpotenz gleich weit über der vorigen.
// Gerechnet wird mit dem Wert, die Lage auf der Leiter ist nur Anzeige: Y(h) = unten − (Zehnerexponent + 2) · Stufe.
const LX = 118, LU = 322, LO = 34, DEKADE = (LU - LO) / 6;
const leiterY = (h) => LU - (Math.log10(h) + 2) * DEKADE;

function leiter(svg, mitBeispielen = true) {
  const g = svgEl("g", { "data-diagramm": "leiter" });
  svg.appendChild(g);
  g.appendChild(svgEl("line", { x1: LX, x2: LX, y1: LO - 6, y2: LU, class: "as-achse" }));
  for (let k = -2; k <= 4; k++) {
    for (const f of [1, 2, 5]) {
      const h = f * 10 ** k;
      if (h > 10000) continue;
      const y = leiterY(h).toFixed(2);
      g.appendChild(svgEl("line", { x1: f === 1 ? LX - 7 : LX - 4, x2: LX, y1: y, y2: y, class: "as-achse", "data-wert": String(h) }));
      if (f === 1) g.appendChild(svgText(LX - 10, Number(y) + 4, `${num(h, 2)} mSv`, { class: "as-achsentext", "text-anchor": "end" }));
    }
  }
  if (mitBeispielen) {
    // Die Beschriftungen von 10 mSv und 20 mSv lägen 14 Bildpunkte auseinander — knapp genug; sie rücken je 3 Bildpunkte
    // nach außen, die Linie zeigt weiter genau auf den Wert.
    const versatz = { 10: 4, 20: -3 };
    for (const [h, text] of BEISPIELE) {
      const y = leiterY(h), yt = y + (versatz[h] || 0);
      g.appendChild(svgEl("path", { d: `M ${LX} ${y.toFixed(2)} L ${LX + 12} ${y.toFixed(2)} L ${LX + 18} ${yt.toFixed(2)}`, class: "as-hilfe", "data-rolle": "beispiel", "data-wert-msv": String(h) }));
      g.appendChild(svgText(LX + 21, yt + 4, `${text} (${num(h, 2)} mSv)`, { class: "as-klein", "text-anchor": "start" }));
    }
  }
  // Rechts zwei Säulen: Spätschäden bei jeder Dosis (je Zehnerpotenz kräftiger, weil wahrscheinlicher), Frühschäden erst ab
  // der Schwelle (je Stufe kräftiger, weil schwerer).
  const SX = 378, FX = 418, B = 22;
  for (let k = -2; k < 4; k++) {
    g.appendChild(svgEl("rect", { x: SX, y: leiterY(10 ** (k + 1)).toFixed(2), width: B, height: DEKADE.toFixed(2), class: "as-spaet", "fill-opacity": (0.12 + 0.11 * (k + 2)).toFixed(2), "data-rolle": "spaet" }));
  }
  // Die Beschriftung links neben der Säule: Auf der kräftigen Farbe oben wäre sie im Dunkeln kaum zu lesen.
  g.appendChild(svgText(SX - 6, (LU + LO) / 2, "Spätschäden: bei jeder Dosis möglich", { class: "as-klein", transform: `rotate(-90 ${SX - 6} ${(LU + LO) / 2})` }));
  g.appendChild(svgEl("rect", { x: FX, y: leiterY(SCHWELLE).toFixed(2), width: B, height: (LU - leiterY(SCHWELLE)).toFixed(2), class: "as-keine", "data-rolle": "keine" }));
  const ym = (LU + leiterY(SCHWELLE)) / 2;
  g.appendChild(svgText(FX + B / 2 + 4, ym, "keine Frühschäden", { class: "as-klein", transform: `rotate(-90 ${FX + B / 2 + 4} ${ym})` }));
  FRUEH.forEach(([a, b, text], i) => {
    g.appendChild(svgEl("rect", { x: FX, y: leiterY(b).toFixed(2), width: B, height: (leiterY(a) - leiterY(b)).toFixed(2), class: "as-frueh", "fill-opacity": (0.3 + 0.3 * i).toFixed(2), "data-rolle": "frueh", "data-von": String(a), "data-bis": String(b) }));
    // Ohne die Schwellen im Text: Sie stehen links an der Leiter, und mit ihnen ragte die Beschriftung über den Rand.
    g.appendChild(svgText(FX + B + 6, (leiterY(a) + leiterY(b)) / 2 + 4, text, { class: "as-klein", "text-anchor": "start" }));
  });
  g.appendChild(svgText(FX + B + 6, leiterY(SCHWELLE) + 18, "Frühschäden erst ab", { class: "as-klein", "text-anchor": "start" }));
  g.appendChild(svgText(FX + B + 6, leiterY(SCHWELLE) + 31, "etwa 500 mSv", { class: "as-klein", "text-anchor": "start" }));
  return { g, SX, FX, B };
}
// Die eingestellte Dosis: Dreieck an der Leiter und ein Strich quer durch beide Säulen.
function marke(L, h, rolle = "jetzt") {
  const y = leiterY(h);
  L.g.appendChild(svgEl("path", { d: `M ${LX - 1} ${y.toFixed(2)} L ${LX - 12} ${(y - 6).toFixed(2)} L ${LX - 12} ${(y + 6).toFixed(2)} Z`, class: "as-marke-dreieck" }));
  L.g.appendChild(svgEl("line", { x1: L.SX - 8, x2: L.FX + L.B + 4, y1: y.toFixed(2), y2: y.toFixed(2), class: "as-marke-linie", "data-rolle": rolle, "data-dosis": String(h) }));
}

export const fruehschaden = (h) => (h < SCHWELLE ? "keine" : (FRUEH.find(([a, b]) => h >= a && h < b) || FRUEH[FRUEH.length - 1])[2]);

function renderSchaeden() {
  const h = STUFEN_H[reglerZahl("sd-h")], sv = h / 1000;
  setzeText("sd-h-anzeige", `${num(h, 2)} mSv`);
  const svg = flaeche(600, 344, "Früh- und Spätschäden auf der Dosisleiter");
  const L = leiter(svg);
  marke(L, h);
  zeige("sd-mount", svg);
  const risiko = RISIKO * sv * 100, faelle = 1e6 * RISIKO * sv;
  const q = h / NATUR_MSV;
  const vergleich = h >= NATUR_MSV ? `${zeichen(q, 1) === "=" ? "das" : "etwa das"} <span data-rolle="fach">${num(q, 1)}</span>-Fache` : `${etwa(100 * q, 2)}<span data-rolle="prozent-natur">${num(100 * q, 2)}</span> %`;
  setzeHtml("sd-bilanz",
    `H = ${num(h, 2)} mSv = ${num(sv, 5)} Sv — ${vergleich} der natürlichen Jahresdosis von 2,1 mSv<br>` +
    `Spätschäden: zusätzliches Risiko, an Krebs zu sterben ≈ 5 % je Sv · ${num(sv, 5)} Sv = <strong data-rolle="risiko">${num(risiko, 5)}</strong> % — von 1.000.000 Menschen mit dieser Dosis im Mittel <strong data-rolle="faelle">${num(faelle, 1)}</strong>${h >= 1000 ? " (bei so großen Dosen ist die Schätzung unsicher)" : ""}<br>` +
    `Frühschäden: <strong data-rolle="frueh">${fruehschaden(h)}</strong>${h < SCHWELLE ? " (unter etwa 500 mSv)" : ""}`);
  setzeText("sd-text", h < SCHWELLE
    ? `${num(h, 2)} mSv liegen unter der Schwelle von etwa 500 mSv: keine Frühschäden. Spätschäden sind möglich, aber selten — im Mittel trifft es ${num(faelle, 1)} von einer Million Menschen mit dieser Dosis.`
    : h < 1000 ? "Über der Schwelle: Das Blutbild verändert sich — ein Frühschaden, der nach Stunden bis Tagen zu sehen ist. Dazu wächst das Risiko für Spätschäden."
      : h < 4000 ? `Strahlenkrankheit: Übelkeit und Erbrechen nach wenigen Stunden${h >= 3000 ? ", dazu Haarausfall" : ", ab etwa 3000 mSv auch Haarausfall"}. Je größer die Dosis, desto schwerer verläuft sie.`
        : "Lebensgefahr: Bei etwa 4000 mSv stirbt ohne Behandlung die Hälfte der Betroffenen innerhalb von zwei Monaten, bei noch größeren Dosen fast jeder. Hier stehen die Frühschäden im Vordergrund.");
}

// ================= 9. Strahlenschutz =================

export const DL_1M = 40;           // Dosisleistung des Modellpräparats in 1 m Abstand, µSv/h
export const NATUR = 2100;         // natürliche Jahresdosis in Deutschland, µSv (2,1 mSv)

export const dosisleistung = (d, blei) => (DL_1M / (d * d)) / 2 ** blei;

function renderStrahlenschutz() {
  const d = reglerZahl("ss-d"), t = reglerZahl("ss-t"), blei = reglerZahl("ss-blei");
  setzeText("ss-d-anzeige", `${num(d, 1)} m`);
  setzeText("ss-t-anzeige", `${t} min`);
  setzeText("ss-blei-anzeige", String(blei));
  const ohne = DL_1M / (d * d), dl = dosisleistung(d, blei), dosis = dl * (t / 60);
  const svg = flaeche(600, 330, "Dosisleistung und Abstand");
  // Oben die Szene, 110 Bildpunkte je Meter: Präparat links, Person im Abstand d, Bleiplatten dicht am Präparat.
  const PX = 110, x0 = 40, yb = 96;
  svg.appendChild(svgEl("line", { x1: 20, x2: 580, y1: yb, y2: yb, class: "as-boden" }));
  svg.appendChild(svgEl("circle", { cx: x0, cy: yb - 12, r: 8, class: "as-koerper orange", "data-rolle": "praeparat" }));
  // Die Platten sind nicht maßstäblich (1 cm wäre gut 1 Bildpunkt); 6 Bildpunkte je Platte lassen bei 0,5 m noch Platz bis zur Person.
  for (let i = 0; i < blei; i++) svg.appendChild(svgEl("rect", { x: x0 + 14 + i * 6, y: yb - 46, width: 5, height: 46, class: "as-absorber blei", "data-rolle": "bleiplatte" }));
  const xp = x0 + d * PX;
  // Eine Person als einfache Figur, die Füße auf dem Boden.
  svg.appendChild(svgEl("circle", { cx: xp, cy: yb - 54, r: 7, class: "as-koerper", "data-rolle": "person" }));
  svg.appendChild(svgEl("path", { d: `M ${xp} ${yb - 47} L ${xp} ${yb - 22} M ${xp - 10} ${yb - 40} L ${xp + 10} ${yb - 40} M ${xp} ${yb - 22} L ${xp - 8} ${yb} M ${xp} ${yb - 22} L ${xp + 8} ${yb}`, class: "as-seil" }));
  svg.appendChild(svgEl("line", { x1: x0, x2: xp, y1: yb + 14, y2: yb + 14, class: "as-hilfe", "data-rolle": "abstand", "data-wert-m": String(d) }));
  svg.appendChild(svgText((x0 + xp) / 2, yb + 28, `d = ${num(d, 1)} m`, { class: "as-blau-text" }));
  // Unten die Dosisleistung über dem Abstand: blass ohne Blei, kräftig mit den eingestellten Platten.
  const D = diagramm(svg, { name: "dosisleistung", x0: 80, y0: 150, b: 470, h: 130, xmin: 0, xmax: 4, ymin: 0, ymax: 160, xSchritt: 0.5, ySchritt: 40, xStellen: 1, yStellen: 0, xName: "Abstand d in m", yName: "Dosisleistung in µSv/h" });
  linienzug(D, kurvePunkte((x) => DL_1M / (x * x), 0.5, 4, 140), { class: "as-kurve blass", "data-rolle": "ohne-blei" });
  if (blei) linienzug(D, kurvePunkte((x) => dosisleistung(x, blei), 0.5, 4, 140), { class: "as-kurve", "data-rolle": "mit-blei" });
  punkt(D, d, dl, "as-punkt", { "data-rolle": "jetzt" });
  zeige("ss-mount", svg);
  setzeHtml("ss-bilanz",
    `Dosisleistung in ${num(d, 1)} m: ${DL_1M} µSv/h · ${bruch("(1 m)²", `(${num(d, 1)} m)²`)} ${zeichen(ohne, 2)} <strong data-rolle="ohne">${num(ohne, 2)}</strong> µSv/h` +
    (blei ? `, hinter ${blei} Bleiplatte${blei > 1 ? "n" : ""}: · (½)<sup>${blei}</sup> ${zeichen(dl, 2)} <strong data-rolle="dl">${num(dl, 2)}</strong> µSv/h` : "") + `<br>` +
    `Dosis in ${t} min: ${num(dl, 2)} µSv/h · ${bruch(String(t), "60")} h ${zeichen(dosis, 2)} <strong data-rolle="dosis">${num(dosis, 2)}</strong> µSv, das sind ${etwa((100 * dosis) / NATUR, 2)}<strong data-rolle="anteil">${num((100 * dosis) / NATUR, 2)}</strong> % der natürlichen Jahresdosis von ${num(NATUR)} µSv`);
  setzeText("ss-text", `${d === 1 ? "In 1 m Abstand" : `In ${num(d, 1)} m Abstand`} ist die Dosisleistung ${d > 1 ? `${num(d * d, 2)}-mal kleiner als in 1 m` : d < 1 ? `${num(1 / (d * d), 2)}-mal so groß wie in 1 m` : "40 µSv/h"}${blei ? `, jede Bleiplatte halbiert sie noch einmal` : ""}. Wer kürzer bleibt, nimmt im selben Verhältnis weniger auf.`);
}

// ================= 10. Radiokarbonmethode =================

export const T_C14 = 5730;
// Gemessener Anteil in Prozent, wie ihn die Seite nennt (stellen = Nachkommastellen der Messung), dazu der Ausschnitt des
// Diagramms. Quellen: Ötzi 4550 ± 19 a BP, kalibriert 3370–3100 v. Chr. (Kutschera u. a. 2014); Turiner Grabtuch 1260–1390
// n. Chr. (Damon u. a. 1989); Chauvet-Höhle etwa 32.000 a BP, erste Besiedlung kalibriert vor 37.000 bis 33.500 Jahren
// (Quiles u. a. 2016). BP rechnet mit der alten Halbwertszeit: p = e^(−BP : 8033).
export const FUND = {
  oetzi: { p: 57, stellen: 0, t0: 0, t1: 12000, xSchritt: 2000, ymax: 100, ySchritt: 25, was: "Bei Ötzi",
    echt: "Mit der Korrektur über Jahresringe sind es etwa 5100 bis 5400 Jahre: Ötzi lebte in der Jungsteinzeit." },
  leinen: { p: 92, stellen: 0, t0: 0, t1: 6000, xSchritt: 1000, ymax: 100, ySchritt: 25, was: "Beim Leinen",
    echt: "Mit der Korrektur über Jahresringe wurde der Flachs für das Leinen zwischen 1260 und 1390 geerntet, also im Mittelalter." },
  holzkohle: { p: 1.9, stellen: 1, t0: 20000, t1: 50000, xSchritt: 5000, ymax: 10, ySchritt: 2.5, was: "Bei der Holzkohle",
    echt: "Mit der Korrektur sind es etwa 33.500 bis 37.000 Jahre: Mit dieser Kohle haben Menschen der Eiszeit an die Höhlenwand gemalt." },
  steinkohle: { p: 0, stellen: 1, t0: 20000, t1: 50000, xSchritt: 5000, ymax: 10, ySchritt: 2.5, was: "Bei der Steinkohle", echt: "" },
};
const RK_SCHRITTE = 120;
export const anteilC14 = (t) => 100 * 0.5 ** (t / T_C14);
let rkFund = null;

function renderRadiokarbon() {
  const wer = wahl("rk-fund"), F = FUND[wer];
  // Ein neuer Fund beginnt am linken Rand seiner Zeitachse: Das Alter soll gesucht werden, nicht schon dastehen.
  if (rkFund !== null && rkFund !== wer) document.getElementById("rk-t").value = "0";
  rkFund = wer;
  const t = F.t0 + (reglerZahl("rk-t") * (F.t1 - F.t0)) / RK_SCHRITTE, p = anteilC14(t), k = Math.floor(t / T_C14 + 1e-9);
  setzeText("rk-t-anzeige", `${num(t)} a`);
  const svg = flaeche(600, 330, "Anteil des Kohlenstoff-14 über dem Alter");
  const D = diagramm(svg, { name: "radiokarbon", x0: 70, y0: 34, b: 490, h: 236, xmin: F.t0, xmax: F.t1, ymin: 0, ymax: F.ymax, xSchritt: F.xSchritt, ySchritt: F.ySchritt, xStellen: 0, yStellen: 1, xName: "Alter t in a", yName: `Anteil p in %${F.ymax < 100 ? " (Ausschnitt unter 10 %)" : ""}` });
  linienzug(D, kurvePunkte(anteilC14, F.t0, F.t1, 200), { class: "as-kurve", "data-rolle": "anteil" });
  for (let j = 0; j * T_C14 <= F.t1; j++) if (j * T_C14 >= F.t0) punkt(D, j * T_C14, 100 / 2 ** j, "as-punkt hohl", { "data-rolle": "halbwertszeit", r: 4 });
  if (F.p > 0) {
    linienzug(D, [[F.t0, F.p], [F.t1, F.p]], { class: "as-kurve zwei extra", "data-rolle": "gemessen" });
    // Rechts über der Linie: links läge der Text auf der Kurve.
    D.g.appendChild(svgText(D.X(F.t1) - 4, D.Y(F.p) - 7, `gemessen: ${num(F.p, 1)} %`, { class: "as-orange-text", "text-anchor": "end" }));
  } else D.g.appendChild(svgText(D.X(F.t1) - 4, D.Y(F.ymax) + 16, "gemessen: kein Kohlenstoff-14", { class: "as-orange-text", "text-anchor": "end" }));
  linienzug(D, [[t, 0], [t, p]], { class: "as-hilfe", "data-rolle": "lot" });
  punkt(D, t, p, "as-punkt", { "data-rolle": "jetzt" });
  zeige("rk-mount", svg);
  const passt = F.p > 0 && Math.abs(p - F.p) <= 0.5 * 10 ** -F.stellen;
  setzeHtml("rk-bilanz",
    `Kurve bei t = <strong data-rolle="t">${num(t)}</strong> a: p ${zeichen(p, 1)} <strong data-rolle="p">${num(p, 1)}</strong> % &nbsp; gemessen: ${F.p > 0 ? `<strong data-rolle="gemessen">${num(F.p, 1)}</strong> %` : "nichts"}<br>` +
    `t liegt zwischen ${k} · 5730 a = <strong data-rolle="unten">${num(k * T_C14)}</strong> a und ${k + 1} · 5730 a = <strong data-rolle="oben">${num((k + 1) * T_C14)}</strong> a, also p zwischen ${num(100 / 2 ** k, 1)} % und ${zeichen(100 / 2 ** (k + 1), 1) === "=" ? "" : "etwa "}${num(100 / 2 ** (k + 1), 1)} %`);
  setzeText("rk-text",
    F.p === 0 ? `Nach ${num(t)} Jahren wären noch ${etwa(p, 1)}${num(p, 1)} % da. In Steinkohle misst man gar nichts mehr — die Pflanzen, aus denen sie entstand, wuchsen vor etwa 300 Millionen Jahren. Hier sagt die Methode nur: älter als 50.000 Jahre.`
      : passt ? `Passt: ${F.was} führt der gemessene Anteil auf etwa ${num(t)} Jahre. ${F.echt}`
        : p > F.p ? `Nach ${num(t)} Jahren wären noch ${etwa(p, 1)}${num(p, 1)} % da, gemessen ist weniger: Der Fund ist älter.`
          : `Nach ${num(t)} Jahren wären nur noch ${etwa(p, 1)}${num(p, 1)} % da, gemessen ist mehr: Der Fund ist jünger.`);
}

// ================= 11. Strahlung in der Medizin =================

export const TUMOR_GY = 60;
export const SITZUNGEN = [1, 10, 20, 30];

function renderMedizin() {
  const n = reglerZahl("mz-n"), s = SITZUNGEN[reglerZahl("mz-s")];
  setzeText("mz-n-anzeige", String(n));
  setzeText("mz-s-anzeige", String(s));
  const jeSitzung = TUMOR_GY / s, jeStrahl = jeSitzung / n, gesund = TUMOR_GY / n;
  const svg = flaeche(600, 330, "Bestrahlung eines Tumors aus mehreren Richtungen");
  const cx = 200, cy = 165, a = 150, b = 118, R = 20;
  svg.appendChild(svgEl("ellipse", { cx, cy, rx: a, ry: b, class: "as-koerper grau", "data-rolle": "koerper" }));
  // Jeder Strahl läuft ganz durch den Körper. Seine Deckkraft wächst mit der Dosis, die er mitbringt — im Tumor liegen alle
  // übereinander. Die Strahlen sind so breit wie der Tumor.
  for (let i = 0; i < n; i++) {
    const w = -Math.PI / 2 + (2 * Math.PI * i) / n, ux = Math.cos(w), uy = Math.sin(w);
    const L = 160, x1 = cx + ux * L, y1 = cy + uy * L, x2 = cx - ux * L, y2 = cy - uy * L;
    svg.appendChild(svgEl("line", { x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: "as-buendel", "stroke-width": 2 * R, "stroke-opacity": (0.12 + 0.6 / n).toFixed(3), "data-rolle": "strahl", "data-dosis": String(gesund) }));
    pfeil(svg, x1, y1, cx + ux * (L - 34), cy + uy * (L - 34), "orange", { "data-rolle": "richtung" });
  }
  svg.appendChild(svgEl("circle", { cx, cy, r: R, class: "as-tumor", "data-rolle": "tumor" }));
  // Rechts die Dosis als Säulen: im Tumor immer 60 Gy, auf jedem Strahlweg nur der n-te Teil.
  const D = diagramm(svg, { name: "medizin", x0: 420, y0: 40, b: 160, h: 230, xmin: 0, xmax: 2, ymin: 0, ymax: 70, ySchritt: 10, yStellen: 0, xName: "", yName: "Dosis in Gy, alle Sitzungen" });
  balken(D, 0.5, TUMOR_GY, 0.6, { class: "as-balken tumor", "data-rolle": "tumor" });
  balken(D, 1.5, gesund, 0.6, { class: "as-balken alpha", "data-rolle": "gesund" });
  D.g.appendChild(svgText(D.X(0.5), 288, "im Tumor", { class: "as-achsentext" }));
  D.g.appendChild(svgText(D.X(1.5), 288, "auf dem Weg", { class: "as-achsentext" }));
  D.g.appendChild(svgText(D.X(1.5), D.Y(gesund) - 6, `${etwa(gesund, 1)}${num(gesund, 1)}`, { class: "as-orange-text" }));
  zeige("mz-mount", svg);
  setzeHtml("mz-bilanz",
    `je Sitzung im Tumor: 60 Gy : ${s} = <strong data-rolle="sitzung">${num(jeSitzung, 2)}</strong> Gy, davon je Strahl ${num(jeSitzung, 2)} Gy : ${n} ${zeichen(jeStrahl, 2)} <strong data-rolle="strahl">${num(jeStrahl, 2)}</strong> Gy<br>` +
    `gesundes Gewebe auf dem Weg eines Strahls, alle Sitzungen: 60 Gy : ${n} ${zeichen(gesund, 1)} <strong data-rolle="gesund">${num(gesund, 1)}</strong> Gy`);
  setzeText("mz-text", n === 1
    ? `Aus einer einzigen Richtung bekommt das gesunde Gewebe vor und hinter dem Tumor genauso viel wie der Tumor selbst: 60 Gy. Nimm mehr Richtungen dazu.`
    : `Alle ${n} Strahlen kreuzen sich im Tumor. Dicht daneben überlappen sich noch einige, weiter weg trifft nur einer. Im Tumor bleibt es bei 60 Gy, auf dem Weg eines Strahls sind es nur ${etwa(gesund, 1)}${num(gesund, 1)} Gy. ${s === 1 ? "Verteil die Dosis jetzt noch auf mehrere Sitzungen." : `In jeder der ${s} Sitzungen bekommt gesundes Gewebe dort nur ${etwa(jeStrahl, 2)}${num(jeStrahl, 2)} Gy und kann sich bis zur nächsten erholen.`}`);
}

// Die Themen des Rechercheauftrags: Leitfrage, Stichwörter, Stellen — keine Verweise nach außen, weil sich ihre Adressen ändern.
export const RECHERCHE = {
  radiokarbon: { frage: "Wie sicher weiß man, wann Ötzi gelebt hat?", worte: ["Radiokarbonmethode", "Kalibrierung", "Jahresringe", "Ötzi"], stellen: "Museen für Archäologie, Universitäten mit einem C-14-Labor",
    zahlen: "das Alter mit seiner Unsicherheit (±) und die Masse der Probe, die man dafür braucht" },
  szintigrafie: { frage: "Ist eine Szintigrafie der Schilddrüse die Strahlung wert?", worte: ["Szintigrafie", "Schilddrüse", "Technetium-99m", "Ultraschall"], stellen: "Bundesamt für Strahlenschutz, Kliniken für Nuklearmedizin",
    zahlen: "die Dosis in mSv, die Halbwertszeit und wie viele Untersuchungen es im Jahr gibt" },
  therapie: { frage: "Wie wird ein Tumor getroffen und das gesunde Gewebe geschont?", worte: ["Strahlentherapie", "Bestrahlungsplan", "Nebenwirkungen", "Protonentherapie"], stellen: "Krebsinformationsdienst des Deutschen Krebsforschungszentrums, Kliniken für Strahlentherapie",
    zahlen: "die Dosis in Gy, die Zahl der Sitzungen und wie oft Nebenwirkungen auftreten" },
  radon: { frage: "Muss man ein Wohnhaus vor Radon schützen?", worte: ["Radon", "Radonkarte", "Referenzwert", "Lüften"], stellen: "Bundesamt für Strahlenschutz, Landesamt für Umwelt Rheinland-Pfalz",
    zahlen: "die Aktivität in Bq je Kubikmeter Luft bei dir in der Gegend und der Referenzwert" },
  radium: { frage: "Warum hielt man Radium einmal für gesund?", worte: ["Radium", "Leuchtfarbe", "Zifferblatt", "Marie Curie"], stellen: "Bücher zur Geschichte der Physik, Technikmuseen, Bundesamt für Strahlenschutz",
    zahlen: "die Halbwertszeit von Radium-226 und die Jahre, in denen Leuchtfarben mit Radium benutzt wurden" },
};
function renderRecherche() {
  const R = RECHERCHE[wahl("ra-thema")];
  setzeHtml("ra-karte",
    `<p><strong>Leitfrage:</strong> <span data-rolle="frage">${R.frage}</span></p>` +
    `<p><strong>Stichwörter:</strong> ${R.worte.map((w) => `<span class="as-stichwort">${w}</span>`).join(" ")}</p>` +
    `<p><strong>Hier wissen Fachleute Bescheid:</strong> <span data-rolle="stellen">${R.stellen}</span></p>` +
    `<p><strong>Diese Zahlen gehören in deine Antwort:</strong> <span data-rolle="zahlen">${R.zahlen}</span></p>`);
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
  "quiz-dosis": {
    q: "Zwei Strahlenquellen geben an dasselbe Gewebe dieselbe Energiedosis 1 mGy ab, eine mit γ-, eine mit α-Strahlung. Wie groß ist die Äquivalenzdosis der α-Strahlung?",
    options: ["1 mSv", "20 mSv", "0,05 mSv", "21 mSv"],
    correct: 1,
    explain: "H = w_R · D = 20 · 1 mGy = 20 mSv. Bei γ-Strahlung wären es 1 · 1 mGy = 1 mSv. α-Teilchen geben ihre Energie auf sehr kurzem Weg ab und zerstören dabei dicht nebeneinander viele Moleküle — deshalb zählen sie 20-fach, nicht 20-mal weniger.",
  },
  "quiz-schaeden": {
    q: "Welche Aussage über Spätschäden durch Strahlung stimmt?",
    options: ["Sie treten erst oberhalb einer Schwellendosis von etwa 500 mSv auf", "Je größer die Dosis, desto schwerer verläuft der Krebs", "Ihre Wahrscheinlichkeit wächst mit der Dosis; eine Schwelle gibt es nicht", "Sie zeigen sich wenige Stunden nach der Bestrahlung"],
    correct: 2,
    explain: "Spätschäden wie Krebs haben keine Schwelle: Auch eine kleine Dosis erhöht das Risiko ein wenig, um etwa 5 % je Sievert. Die Schwere hängt nicht von der Dosis ab. Eine Schwelle und eine Schwere, die mit der Dosis wächst, haben die Frühschäden — und nur sie zeigen sich nach Stunden bis Wochen.",
  },
  "quiz-strahlenschutz": {
    q: "Du gehst von 1 m auf 3 m Abstand zu einem kleinen γ-Präparat. Wie ändert sich die Dosisleistung?",
    options: ["Sie sinkt auf ein Drittel", "Sie sinkt auf ein Neuntel", "Sie bleibt gleich", "Sie sinkt auf ein Sechstel"],
    correct: 1,
    explain: "Die Dosisleistung nimmt mit dem Quadrat des Abstands ab: Dreifacher Abstand heißt 3² = 9-mal kleiner. Ein Drittel wäre ein lineares Gesetz — Abstand wirkt stärker.",
  },
  "quiz-radiokarbon": {
    q: "In einem Knochen sind noch 40 % des Kohlenstoff-14 vorhanden (T = 5730 a). Wie alt ist er?",
    options: ["Jünger als 5730 Jahre", "Genau 40 % von 5730 Jahren, also 2292 Jahre", "Älter als 11.460 Jahre", "Zwischen 5730 und 11.460 Jahre"],
    correct: 3,
    explain: "Nach einer Halbwertszeit (5730 a) wären noch 50 % da, nach zweien (11.460 a) noch 25 %. 40 % liegen dazwischen, also auch das Alter. Mit 40 % von 5730 a rechnet man so, als wäre die Halbwertszeit das Alter — dabei bedeutet weniger Kohlenstoff-14 ein höheres Alter.",
  },
  "quiz-medizin": {
    q: "Ein Tumor wird aus 5 Richtungen bestrahlt und soll 60 Gy bekommen. Warum nicht einfach aus einer Richtung?",
    options: ["Aus einer Richtung käme im Tumor nur ein Fünftel der Dosis an", "Das gesunde Gewebe auf dem Weg bekäme dann auch 60 Gy statt nur 12 Gy", "Der Tumor würde sonst radioaktiv", "Mehr Richtungen verkürzen die Halbwertszeit der Strahlung"],
    correct: 1,
    explain: "Im Tumor kommen immer 60 Gy zusammen. Auf dem Weg eines Strahls sind es bei 5 Richtungen nur 60 Gy : 5 = 12 Gy, bei einer einzigen aber die vollen 60 Gy. Radioaktiv wird durch die Bestrahlung nichts, und eine Halbwertszeit haben radioaktive Kerne, nicht die Strahlung.",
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
  [["dq-e", "dq-m"], renderDosis],
  [["sd-h"], renderSchaeden],
  [["ss-d", "ss-t", "ss-blei"], renderStrahlenschutz],
  [["rk-fund", "rk-t"], renderRadiokarbon],
  [["mz-n", "mz-s"], renderMedizin],
  [["ra-thema"], renderRecherche],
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
