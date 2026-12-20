// Seite 2 „Nutzen und Gefahren der Kernenergie“ der Einheit „Atombau und ionisierende Strahlung“ (Physik, Klasse 9; TF 5,
// Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (und Thema 1):
//   1. Energiedosis D = E : m in Gray, Äquivalenzdosis H = w_R · D in Sievert (w_R = 20 für α, 1 für β und γ)
//   2. Früh- und Spätschäden auf der Dosisleiter (Zehnerpotenzen gleich weit auseinander — kein Logarithmus, der kommt erst
//      in Klasse 10): Schwelle etwa 500 mSv für Frühschäden, keine Schwelle und etwa 5 % je Sievert für Spätschäden
//   3. Strahlenschutz: Dosisleistung, Abstand (1 : d² — begründet mit der doppelt so breiten und doppelt so hohen Fläche,
//      nicht mit der Kugeloberfläche, die in der Mathematik erst in Klasse 10 kommt), Abschirmung mit Halbierung je
//      Bleiplatte (Modell), Aufenthaltsdauer
//   4. Kernspaltung: Spaltgleichung mit Erhaltung von Massenzahl und Ladung, Massendefekt in u, E = Δm · c² mit Zehnerpotenzen
//   5. Kettenreaktion w^g in Generationen
//   6. Kraftwerk und Abfall: kontrollierte Kettenreaktion (w = 1), Abklingen der Aktivität über ganze Halbwertszeiten
//   7. optional: Tschernobyl — die Nacht Schritt für Schritt (w > 1), die Dosen der Betroffenen auf der Dosisleiter
//   8. Kernfusion: Massendefekt wie in 4, Vergleich je Gramm mit der Spaltung
//   9. optional: Fusionsforschung — Gewinnfaktor Q und verschmolzener Brennstoff über E = Δm · c²
// Die Kernspaltung steht vor der Fusion (Vorgabe des Projektinhabers, anders als im Buch): Sie führt den Massendefekt ein,
// das Kraftwerk schließt an sie an, und die Fusion ist der Ausblick, auf den die Forschung folgt.
// Die Übungsaufgaben stehen in kernenergie-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { bruch, diagramm, linienzug, kurvePunkte, punkt, balken, pfeil, zehner } from "./gemeinsam.js?v=1";

// „≈ “ vor einer gerundeten Zahl, nichts vor einer genauen — für Sätze wie „das sind 12,5 %“.
const etwa = (x, st) => (zeichen(x, st) === "=" ? "" : "≈ ");
import { AUFGABEN } from "./kernenergie-aufgaben.js?v=2";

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

// ================= 1. Energiedosis und Äquivalenzdosis =================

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

// ================= 2. Früh- und Spätschäden =================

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

// ================= 3. Strahlenschutz =================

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

// ================= 4. Kernspaltung und Massendefekt =================

// Atommassen in u auf vier Stellen (Nuklidtabelle); mit Atommassen sind die Elektronen auf beiden Seiten mitgezählt.
export const M4 = { U235: 235.0439, n: 1.0087, Ba141: 140.9144, Kr92: 91.9262, Xe140: 139.9216, Sr94: 93.9154 };
export const C = 3e8, BENZIN = 4.3e7;   // m/s; J je kg Benzin
export const SPALTUNG = {
  barium: { teile: [["Barium-141", "Ba", 141, 56, M4.Ba141], ["Krypton-92", "Kr", 92, 36, M4.Kr92]], k: 3 },
  xenon: { teile: [["Xenon-140", "Xe", 140, 54, M4.Xe140], ["Strontium-94", "Sr", 94, 38, M4.Sr94]], k: 2 },
};
const r4 = (x) => Math.round(x * 1e4) / 1e4;
export const spaltBilanz = (S) => {
  const vor = r4(M4.U235 + M4.n), nach = r4(S.teile.reduce((a, t) => a + t[4], 0) + S.k * M4.n), dm = r4(vor - nach);
  // Das auslösende Neutron stammt aus einer Spaltung davor; verbraucht wird nur das Uran — deshalb bezogen auf den Urankern.
  return { vor, nach, dm, anteil: dm / M4.U235 };
};
export const ANTEIL_SPALTUNG = spaltBilanz(SPALTUNG.barium).anteil;

function renderSpaltung() {
  const S = SPALTUNG[wahl("sp-art")], m = reglerZahl("sp-m");
  setzeText("sp-m-anzeige", `${m} g`);
  const { vor, nach, dm, anteil } = spaltBilanz(S);
  const dmKg = (m / 1000) * anteil, E = dmKg * C * C;
  const svg = flaeche(600, 340, "Kernspaltung: Massen vorher und nachher");
  // Oben die Reaktion: Größe der Kerne nur als Bild (nicht maßstäblich).
  svg.appendChild(svgEl("circle", { cx: 24, cy: 62, r: 6, class: "as-neutron", "data-rolle": "neutron-ein" }));
  pfeil(svg, 32, 62, 60, 62, "blau");
  svg.appendChild(svgEl("circle", { cx: 92, cy: 62, r: 28, class: "as-koerper orange", "data-rolle": "uran" }));
  svg.appendChild(svgText(92, 66, "U-235", { class: "as-text" }));
  pfeil(svg, 128, 62, 186, 62, "gruen", { "data-rolle": "reaktion" });
  S.teile.forEach(([name, sym, A], i) => {
    const r = 28 * Math.cbrt(A / 235), cx = 222 + i * 58, cy = i ? 80 : 44;
    svg.appendChild(svgEl("circle", { cx, cy, r: r.toFixed(2), class: "as-koerper", "data-rolle": "bruchstueck", "data-a": String(A) }));
    svg.appendChild(svgText(cx, cy + 4, `${sym}-${A}`, { class: "as-text" }));
  });
  for (let j = 0; j < S.k; j++) {
    const y = 40 + j * 22;
    svg.appendChild(svgEl("circle", { cx: 330, cy: y, r: 6, class: "as-neutron", "data-rolle": "neutron-aus" }));
    pfeil(svg, 338, y, 364, y, "blau");
  }
  svg.appendChild(svgText(384, 66, "Energie wird frei", { class: "as-gruen-text", "text-anchor": "start" }));
  // Unten zwei Säulen mit gestauchter Achse: Sie beginnt nicht bei 0, sonst wäre der Unterschied nicht zu sehen.
  const ymin = 235.8, ymax = 236.1;
  const D = diagramm(svg, { name: "massen", x0: 110, y0: 130, b: 300, h: 160, xmin: -0.5, xmax: 1.5, ymin, ymax, ySchritt: 0.05, yStellen: 2, xName: "", yName: "Masse in u (Achse beginnt bei " + num(ymin, 1) + ")" });
  const saeule = (x, w, attrs) => D.g.appendChild(svgEl("rect", Object.assign({ x: D.X(x - 0.3).toFixed(2), y: D.Y(w).toFixed(2), width: (D.X(x + 0.3) - D.X(x - 0.3)).toFixed(3), height: (D.Y(ymin) - D.Y(w)).toFixed(3) }, attrs)));
  saeule(0, vor, { class: "as-balken", "data-rolle": "vorher" });
  saeule(1, nach, { class: "as-balken", "data-rolle": "nachher" });
  D.g.appendChild(svgEl("rect", { x: D.X(0.7).toFixed(2), y: D.Y(vor).toFixed(2), width: (D.X(1.3) - D.X(0.7)).toFixed(3), height: (D.Y(nach) - D.Y(vor)).toFixed(3), class: "as-flaeche orange", "data-rolle": "massendefekt" }));
  D.g.appendChild(svgText(D.X(0), D.Y(ymin) + 18, "vorher", { class: "as-achsentext" }));
  D.g.appendChild(svgText(D.X(1), D.Y(ymin) + 18, "nachher", { class: "as-achsentext" }));
  D.g.appendChild(svgText(D.X(1.32), D.Y((vor + nach) / 2) + 4, "Δm", { class: "as-orange-text", "text-anchor": "start" }));
  zeige("sp-mount", svg);
  const [b1, b2] = S.teile;
  setzeHtml("sp-bilanz",
    `vorher: ${num(M4.U235, 4)} u + ${num(M4.n, 4)} u = <strong data-rolle="vor">${num(vor, 4)}</strong> u &nbsp; nachher: ${num(b1[4], 4)} u + ${num(b2[4], 4)} u + ${S.k} · ${num(M4.n, 4)} u = <strong data-rolle="nach">${num(nach, 4)}</strong> u<br>` +
    `Δm = ${num(vor, 4)} u − ${num(nach, 4)} u = <strong data-rolle="dm">${num(dm, 4)}</strong> u, bezogen auf den Urankern ${num(dm, 4)} u : ${num(M4.U235, 4)} u ≈ <strong data-rolle="prozent">${num(anteil * 100, 4)}</strong> %<br>` +
    `Aus ${m} g Uran-235: Δm = ${m} g · ${num(anteil * 100, 4)} % ≈ <strong data-rolle="dmkg">${zehner(dmKg, 2)}</strong> kg, E = Δm · c² ≈ ${zehner(dmKg, 2)} kg · 9 · 10<sup>16</sup> m²/s² ≈ <strong data-rolle="energie">${zehner(E, 2)}</strong> J — so viel wie ${num(E / BENZIN, 0)} kg Benzin<br>` +
    `Massenzahlen: 235 + 1 = ${b1[2]} + ${b2[2]} + ${S.k} · 1, Ladungen: 92 + 0 = ${b1[3]} + ${b2[3]} + 0`);
  setzeText("sp-text", `Nachher fehlen ${num(dm, 4)} u — knapp ${num(anteil * 100, 2)} % der Masse des Urankerns sind zu Energie geworden. Aus ${m} g Uran-235 werden so etwa ${num(E / BENZIN, 0)}-mal so viel Energie frei wie aus 1 kg Benzin. Die Bruchstücke sind selbst radioaktiv und zerfallen später weiter.`);
}

// ================= 5. Kettenreaktion =================

function renderKettenreaktion() {
  const w = reglerZahl("ks-w"), g = reglerZahl("ks-g");
  setzeText("ks-w-anzeige", `${w} von 3`);
  setzeText("ks-g-anzeige", String(g));
  const svg = flaeche(600, 306, "Kettenreaktion in Generationen");
  const anz = (i) => (i === 0 ? 1 : w ** i), y = (i) => 34 + i * 58, xs = (i, j) => 20 + ((j + 0.5) * 560) / anz(i);
  for (let i = 0; i <= g; i++) {
    const n = anz(i), r = Math.min(9, 560 / n / 2.6);
    svg.appendChild(svgText(8, y(i) + 4, String(i), { class: "as-klein", "text-anchor": "start" }));
    for (let j = 0; j < n; j++) {
      // Die Neutronen dieser Spaltung: w führen zur nächsten Generation, die übrigen 3 − w werden eingefangen oder
      // entweichen (kurze graue Striche). In der letzten gezeigten Generation sind sie noch unterwegs.
      if (i < g) {
        for (let q = 0; q < 3 - w; q++) {
          const dx = (q - (2 - w) / 2) * 16;
          svg.appendChild(svgEl("line", { x1: xs(i, j).toFixed(2), y1: y(i).toFixed(2), x2: (xs(i, j) + dx).toFixed(2), y2: (y(i) + 30).toFixed(2), class: "as-hilfe", "data-rolle": "neutron-verloren" }));
        }
        for (let q = 0; q < w; q++) {
          const k = j * w + q;
          svg.appendChild(svgEl("line", { x1: xs(i, j).toFixed(2), y1: y(i).toFixed(2), x2: xs(i + 1, k).toFixed(2), y2: y(i + 1).toFixed(2), class: "as-seil", "data-rolle": "neutron" }));
        }
      }
      svg.appendChild(svgEl("circle", { cx: xs(i, j).toFixed(2), cy: y(i).toFixed(2), r: r.toFixed(2), class: "as-koerper orange", "data-rolle": "spaltung", "data-gen": String(i) }));
    }
    if (i > 0 && n === 0) svg.appendChild(svgText(300, y(i) + 4, "keine Spaltung mehr", { class: "as-rot-text" }));
  }
  svg.appendChild(svgText(8, 16, "Generation", { class: "as-klein", "text-anchor": "start" }));
  svg.appendChild(svgEl("line", { x1: 250, x2: 272, y1: 292, y2: 292, class: "as-seil" }));
  svg.appendChild(svgText(276, 296, "Neutron spaltet einen Kern", { class: "as-klein", "text-anchor": "start" }));
  svg.appendChild(svgEl("line", { x1: 418, x2: 440, y1: 292, y2: 292, class: "as-hilfe" }));
  svg.appendChild(svgText(444, 296, "eingefangen oder entwichen", { class: "as-klein", "text-anchor": "start" }));
  zeige("ks-mount", svg);
  const jetzt = anz(g), gesamt = Array.from({ length: g + 1 }, (_, i) => anz(i)).reduce((a, b) => a + b, 0);
  setzeHtml("ks-bilanz",
    `Spaltungen in Generation ${g}: ${g === 0 ? "die erste" : `w<sup>g</sup> = ${w}<sup>${g}</sup>`} = <strong data-rolle="jetzt">${num(jetzt)}</strong> &nbsp; insgesamt in den Generationen 0 bis ${g}: ${Array.from({ length: g + 1 }, (_, i) => num(anz(i))).join(" + ")} = <strong data-rolle="gesamt">${num(gesamt)}</strong>`);
  setzeText("ks-text", w === 0 ? "Kein Neutron spaltet einen weiteren Kern: Die Kettenreaktion bricht sofort ab."
    : w === 1 ? "Jede Spaltung löst genau eine neue aus: Die Kettenreaktion läuft gleichmäßig weiter — so wird sie im Kernkraftwerk gesteuert."
      : `Jede Spaltung löst ${w} neue aus: Die Zahl der Spaltungen ver${w === 2 ? "doppelt" : "dreifacht"} sich von Generation zu Generation. Weil eine Generation weniger als eine Millionstelsekunde dauert, wird in kürzester Zeit riesig viel Energie frei.`);
}

// ================= 6. Kraftwerk und Abfall =================

export const ABFALL = { iod: { name: "Iod-131", T: 8, einheit: "d" }, strontium: { name: "Strontium-90", T: 28.8, einheit: "a" }, caesium: { name: "Cäsium-137", T: 30, einheit: "a" }, plutonium: { name: "Plutonium-239", T: 24110, einheit: "a" } };
export const A0 = 1000000;

function renderKraftwerk() {
  const nu = ABFALL[wahl("kw-nuklid")], k = reglerZahl("kw-k"), t = k * nu.T, A = A0 / 2 ** k;
  setzeText("kw-k-anzeige", `${k} (t = ${num(t, 1)} ${nu.einheit})`);
  const svg = flaeche(600, 300, "Abklingen der Aktivität");
  const D = diagramm(svg, { name: "abklingen", x0: 80, y0: 30, b: 470, h: 210, xmin: 0, xmax: 10, ymin: 0, ymax: 100, xSchritt: 1, ySchritt: 10, xStellen: 0, yStellen: 0, xName: `Halbwertszeiten k (1 T = ${num(nu.T, 1)} ${nu.einheit})`, yName: "Aktivität in % des Anfangswerts" });
  for (let j = 0; j <= 10; j++) punkt(D, j, 100 / 2 ** j, j <= k ? (j === k ? "as-punkt" : "as-punkt blau") : "as-punkt hohl", { "data-rolle": j <= k ? "vergangen" : "kommt", r: 4.5 });
  D.g.appendChild(svgEl("line", { x1: D.X(0), x2: D.X(10), y1: D.Y(100 / 1024).toFixed(2), y2: D.Y(100 / 1024).toFixed(2), class: "as-hilfe", "data-rolle": "tausendstel" }));
  // Die Beschriftung links: Rechts liegen die Punkte der späten Halbwertszeiten auf der Linie, links sind sie weit oben.
  D.g.appendChild(svgText(D.X(0.15), D.Y(0) - 6, "gestrichelt: ein Tausendstel", { class: "as-klein", "text-anchor": "start" }));
  zeige("kw-mount", svg);
  setzeHtml("kw-bilanz",
    `t = k · T = ${k} · ${num(nu.T, 1)} ${nu.einheit} = <strong data-rolle="t">${num(t, 1)}</strong> ${nu.einheit}<br>` +
    `Aktivität = ${num(A0)} Bq · (½)<sup>${k}</sup> = ${num(A0)} Bq : ${num(2 ** k)} ${zeichen(A, 2)} <strong data-rolle="a">${num(A, 2)}</strong> Bq, das sind ${etwa(100 / 2 ** k, 3)}<strong data-rolle="prozent">${num(100 / 2 ** k, 3)}</strong> %`);
  setzeText("kw-text", k < 10
    ? `Nach ${num(t, 1)} ${nu.einheit} hat die Probe noch ${num(A, 2)} Bq. Erst nach 10 Halbwertszeiten — bei ${nu.name} ${num(10 * nu.T, 1)} ${nu.einheit} — ist weniger als ein Tausendstel übrig.`
    : `Nach 10 Halbwertszeiten (${num(t, 1)} ${nu.einheit}) ist weniger als ein Tausendstel übrig: ${num(A, 2)} Bq von ${num(A0)} Bq.${nu.T > 1000 ? " So lange muss ein Endlager den Abfall sicher einschließen." : ""}`);
}

// ================= 7. Tschernobyl (optional) =================

// Die Nacht vom 25. auf den 26. April 1986 nach dem Bericht der Internationalen Atomenergie-Organisation (INSAG-7) und
// der World Nuclear Association. Der Reaktor ist ein Schema: Die Tiefe der Steuerstäbe und die Zahl der Dampfblasen zeigen
// nur „mehr“ oder „weniger“; gemessene Zahlen stehen allein bei der Leistung. Rechts die Kettenreaktion wie in Abschnitt 5:
// drei Generationen, die schrumpfen (w < 1), gleich bleiben (w = 1) oder wachsen (w > 1).
export const NACHT = [
  { zeit: "25. April 1986, 1:06 Uhr", leistung: "3200 MW, sinkt", w: "kleiner als 1", gen: [4, 2, 1], staebe: 0.5, dampf: 2,
    text: "Für einen Test soll die Leistung von 3200 MW auf 700 bis 1000 MW sinken. Die Steuerstäbe fahren weiter ein: Jede Spaltung löst im Mittel etwas weniger als eine weitere aus, die Leistung sinkt." },
  { zeit: "26. April 1986, 0:28 Uhr", leistung: "etwa 30 MW", w: "kleiner als 1", gen: [4, 2, 1], staebe: 0.62, dampf: 0,
    text: "Die Leistung fällt versehentlich auf etwa 30 MW — fast auf null. Bei so kleiner Leistung hätte der Test abgebrochen werden müssen." },
  { zeit: "26. April 1986, 1:03 Uhr", leistung: "200 MW", w: "gleich 1", gen: [2, 2, 2], staebe: 0.08, dampf: 1,
    text: "Um die Leistung wieder zu steigern, zieht die Mannschaft fast alle Steuerstäbe heraus; die automatische Regelung und Schutzsysteme sind abgeschaltet. Die Leistung bleibt bei 200 MW." },
  { zeit: "26. April 1986, 1:23:04 Uhr", leistung: "steigt", w: "größer als 1", gen: [1, 2, 4], staebe: 0.08, dampf: 3,
    text: "Der Test beginnt: Die Pumpen fördern weniger Kühlwasser, mehr Wasser verdampft. Dampf fängt weniger Neutronen ein als Wasser — jede Spaltung löst mehr als eine weitere aus, die Leistung steigt, und mehr Leistung macht noch mehr Dampf." },
  { zeit: "26. April 1986, 1:23:40 Uhr", leistung: "steigt weiter", w: "größer als 1", gen: [1, 2, 4], staebe: 0.24, dampf: 5, graphit: true,
    text: "Notabschaltung: Alle Steuerstäbe fahren ein, aber langsam — ganz drin wären sie erst nach rund 20 Sekunden. Ihre unteren Enden aus Graphit verdrängen zuerst das Wasser unten im Reaktor; dort wächst die Kettenreaktion sogar noch schneller." },
  { zeit: "wenige Sekunden später", leistung: "ein Vielfaches von 3200 MW, dann Explosion", w: "größer als 1, dann bricht sie ab", gen: [2, 4, 0], staebe: 0.24, dampf: 6, graphit: true, explosion: true,
    text: "In Sekunden steigt die Leistung auf ein Vielfaches der normalen. Der Dampf zerreißt den Reaktor, eine zweite Explosion folgt. Die Kettenreaktion bricht ab, aber der Graphit brennt etwa zehn Tage, und radioaktive Stoffe steigen hoch in die Luft." },
];

function renderTschernobyl() {
  const s = reglerZahl("tc-s"), N = NACHT[s - 1];
  setzeText("tc-s-anzeige", `${s} von ${NACHT.length}`);
  const svg = flaeche(600, 300, "Die Nacht von Tschernobyl");
  // Links der Reaktor als Schema: fünf Kanäle mit Brennstoff und Kühlwasser, dazwischen vier Steuerstäbe von oben.
  const X0 = 40, X1 = 300, Y0 = 80, Y1 = 260, H = Y1 - Y0;
  svg.appendChild(svgText((X0 + X1) / 2, 26, "Reaktor (Schema)", { class: "as-text" }));
  if (N.explosion) {
    // Der Deckel fliegt schräg weg, Strahlen der Explosion.
    // Schräg nach links oben gekippt, damit er die Überschrift darüber nicht verdeckt.
    svg.appendChild(svgEl("rect", { x: X0 + 40, y: 50, width: X1 - X0 - 80, height: 10, class: "as-absorber", transform: `rotate(10 ${(X0 + X1) / 2} 55)`, "data-rolle": "deckel" }));
    for (const [dx, dy] of [[-60, -40], [0, -52], [60, -40], [-90, -10], [90, -10]]) pfeil(svg, (X0 + X1) / 2 + dx * 0.3, Y0 + 10 + dy * 0.3, (X0 + X1) / 2 + dx, Y0 + 10 + dy, "rot", { "data-rolle": "explosion" });
  } else {
    svg.appendChild(svgEl("rect", { x: X0, y: Y0 - 12, width: X1 - X0, height: 10, class: "as-absorber", "data-rolle": "deckel" }));
  }
  svg.appendChild(svgEl("rect", { x: X0, y: Y0, width: X1 - X0, height: H, class: "as-feld", "data-rolle": "kern" }));
  for (let i = 0; i < 5; i++) {
    const x = X0 + 26 + i * 52;
    svg.appendChild(svgEl("rect", { x: x - 8, y: Y0 + 6, width: 16, height: H - 12, class: "as-kanal", "data-rolle": "kanal" }));
    for (let b = 0; b < N.dampf; b++) {
      const by = Y1 - 22 - b * ((H - 40) / 6) - (i % 2) * 8;
      svg.appendChild(svgEl("circle", { cx: x + (b % 2 ? 3 : -3), cy: by.toFixed(2), r: 3.4, class: "as-dampf", "data-rolle": "dampf" }));
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = X0 + 52 + i * 52, tief = N.staebe * H;
    svg.appendChild(svgEl("rect", { x: x - 4, y: Y0 - 30, width: 8, height: (30 + tief).toFixed(2), class: "as-stab", "data-rolle": "steuerstab", "data-anteil": String(N.staebe) }));
    if (N.graphit) svg.appendChild(svgEl("rect", { x: x - 4, y: (Y0 + tief).toFixed(2), width: 8, height: 34, class: "as-graphit", "data-rolle": "graphit" }));
  }
  svg.appendChild(svgText(X0, Y1 + 18, "Balken von oben: Steuerstäbe" + (N.graphit ? ", grau darunter: Graphit" : ""), { class: "as-klein", "text-anchor": "start" }));
  svg.appendChild(svgText(X0, Y1 + 32, "Kreise: Dampfblasen im Kühlwasser", { class: "as-klein", "text-anchor": "start" }));
  // Rechts die Kettenreaktion in drei Generationen.
  const RX0 = 340, RX1 = 580;
  svg.appendChild(svgText((RX0 + RX1) / 2, 26, "Spaltungen je Generation", { class: "as-text" }));
  N.gen.forEach((n, g) => {
    const y = 80 + g * 62;
    svg.appendChild(svgText(RX0, y + 4, String(g + 1), { class: "as-klein", "text-anchor": "start" }));
    for (let j = 0; j < n; j++) {
      const x = RX0 + 30 + ((j + 0.5) * (RX1 - RX0 - 30)) / n;
      svg.appendChild(svgEl("circle", { cx: x.toFixed(2), cy: y, r: 9, class: "as-koerper orange", "data-rolle": "spaltung", "data-gen": String(g) }));
    }
    if (n === 0) svg.appendChild(svgText((RX0 + 30 + RX1) / 2, y + 4, "Reaktor zerstört", { class: "as-rot-text" }));
  });
  svg.appendChild(svgText((RX0 + RX1) / 2, 268, `w ${N.w}`, { class: N.w.startsWith("größer") ? "as-rot-text" : "as-blau-text", "data-rolle": "w" }));
  zeige("tc-mount", svg);
  setzeHtml("tc-bilanz", `Schritt ${s} — ${N.zeit}: Leistung <strong data-rolle="leistung">${N.leistung}</strong>, normal sind 3200 MW; jede Spaltung löst im Mittel w weitere aus, w ist <strong data-rolle="w">${N.w}</strong>`);
  setzeText("tc-text", N.text);
}

// ================= 8. Kernfusion =================

// Atommassen in u (gerundet auf sechs Stellen): Der Massendefekt der Fusion ist klein gegen die Masse, vier Stellen
// verfälschten ihn um Prozente.
export const MASSE = { H1: 1.007825, H2: 2.014102, H3: 3.016049, He4: 4.002602, n: 1.008665 };
export const FUSION = {
  sonne: { vorher: [["4 · Wasserstoff-1", 4 * MASSE.H1, "4 · 1,007825 u"]], nachher: [["Helium-4", MASSE.He4, "4,002602 u"]], ymin: 3.995, ymax: 4.035 },
  reaktor: { vorher: [["Deuterium", MASSE.H2, "2,014102 u"], ["Tritium", MASSE.H3, "3,016049 u"]], nachher: [["Helium-4", MASSE.He4, "4,002602 u"], ["Neutron", MASSE.n, "1,008665 u"]], ymin: 5.005, ymax: 5.035 },
};
export const summe = (l) => l.reduce((a, [, m]) => a + m, 0);
export const ANTEIL_DT = (summe(FUSION.reaktor.vorher) - summe(FUSION.reaktor.nachher)) / summe(FUSION.reaktor.vorher);

// Kugeln für die Teilchen: Protonen rot, Neutronen grau.
function kern(svg, x, y, p, n, rolle) {
  const g = svgEl("g", { "data-rolle": rolle, "data-p": String(p), "data-n": String(n) });
  svg.appendChild(g);
  const pos = [[0, 0], [11, 0], [5.5, -9.5], [5.5, 9.5]].slice(0, p + n);
  pos.forEach(([dx, dy], i) => g.appendChild(svgEl("circle", { cx: (x + dx).toFixed(2), cy: (y + dy).toFixed(2), r: 6.5, class: i < p ? "as-proton" : "as-neutron" })));
}

function renderFusion() {
  const art = wahl("fu-art"), m = reglerZahl("fu-m"), F = FUSION[art];
  setzeText("fu-m-anzeige", `${m} g`);
  const vor = summe(F.vorher), nach = summe(F.nachher), dm = vor - nach, anteil = dm / vor;
  const dmKg = (m / 1000) * anteil, E = dmKg * C * C;
  const svg = flaeche(600, 330, "Kernfusion: Massen vorher und nachher");
  // Oben die Reaktion mit Kugeln.
  if (art === "sonne") {
    [0, 1, 2, 3].forEach((i) => kern(svg, 40 + i * 30, 50, 1, 0, "teilchen-vorher"));
    pfeil(svg, 170, 50, 240, 50, "gruen", { "data-rolle": "reaktion" });
    kern(svg, 270, 50, 2, 2, "teilchen-nachher");
  } else {
    kern(svg, 40, 50, 1, 1, "teilchen-vorher");
    svg.appendChild(svgText(76, 54, "+", { class: "as-text" }));
    kern(svg, 92, 50, 1, 2, "teilchen-vorher");
    pfeil(svg, 130, 50, 200, 50, "gruen", { "data-rolle": "reaktion" });
    kern(svg, 230, 50, 2, 2, "teilchen-nachher");
    svg.appendChild(svgText(266, 54, "+", { class: "as-text" }));
    kern(svg, 282, 50, 0, 1, "teilchen-nachher");
  }
  svg.appendChild(svgText(360, 54, "Energie wird frei", { class: "as-gruen-text", "text-anchor": "start" }));
  // Unten zwei Balken mit gestauchter Achse: Sie beginnt nicht bei 0, sonst wäre der Unterschied nicht zu sehen.
  const D = diagramm(svg, { name: "massen", x0: 110, y0: 100, b: 300, h: 180, xmin: -0.5, xmax: 1.5, ymin: F.ymin, ymax: F.ymax, ySchritt: 0.005, yStellen: 3, xName: "", yName: "Masse in u (Achse beginnt bei " + num(F.ymin, 3) + ")" });
  const saeule = (x, w, attrs) => D.g.appendChild(svgEl("rect", Object.assign({ x: D.X(x - 0.3).toFixed(2), y: D.Y(w).toFixed(2), width: (D.X(x + 0.3) - D.X(x - 0.3)).toFixed(3), height: (D.Y(F.ymin) - D.Y(w)).toFixed(3) }, attrs)));
  saeule(0, vor, { class: "as-balken", "data-rolle": "vorher" });
  saeule(1, nach, { class: "as-balken", "data-rolle": "nachher" });
  D.g.appendChild(svgEl("rect", { x: D.X(0.7).toFixed(2), y: D.Y(vor).toFixed(2), width: (D.X(1.3) - D.X(0.7)).toFixed(3), height: (D.Y(nach) - D.Y(vor)).toFixed(3), class: "as-flaeche orange", "data-rolle": "massendefekt" }));
  D.g.appendChild(svgText(D.X(0), D.Y(F.ymin) + 18, "vorher", { class: "as-achsentext" }));
  D.g.appendChild(svgText(D.X(1), D.Y(F.ymin) + 18, "nachher", { class: "as-achsentext" }));
  D.g.appendChild(svgText(D.X(1.32), D.Y((vor + nach) / 2) + 4, "Δm", { class: "as-orange-text", "text-anchor": "start" }));
  zeige("fu-mount", svg);
  const liste = (l) => l.map(([, , t]) => t).join(" + ");
  setzeHtml("fu-bilanz",
    `vorher: ${liste(F.vorher)} = <strong data-rolle="vor">${num(vor, 6)}</strong> u &nbsp; nachher: ${liste(F.nachher)} = <strong data-rolle="nach">${num(nach, 6)}</strong> u<br>` +
    `Δm = ${num(vor, 6)} u − ${num(nach, 6)} u = <strong data-rolle="dm">${num(dm, 6)}</strong> u, das sind ${zeichen(anteil * 100, 4)} <strong data-rolle="prozent">${num(anteil * 100, 4)}</strong> % der Masse<br>` +
    `Aus ${m} g Brennstoff: Δm = ${m} g · ${num(anteil * 100, 4)} % ≈ <strong data-rolle="dmkg">${zehner(dmKg, 2)}</strong> kg, E = Δm · c² ≈ ${zehner(dmKg, 2)} kg · 9 · 10<sup>16</sup> m²/s² ≈ <strong data-rolle="energie">${zehner(E, 2)}</strong> J — so viel wie ${num(E / BENZIN, 0)} kg Benzin<br>` +
    `Je Gramm: ${num(anteil * 100, 4)} % : ${num(ANTEIL_SPALTUNG * 100, 4)} % ≈ <strong data-rolle="faktor">${num(anteil / ANTEIL_SPALTUNG, 1)}</strong>-mal so viel Energie wie bei der Spaltung von Uran-235`);
  setzeText("fu-text", art === "sonne"
    ? `Vier Wasserstoffkerne sind zusammen schwerer als der Heliumkern, der aus ihnen wird: ${num(anteil * 100, 4)} % der Masse werden zu Energie. Die Sonne verschmilzt so in jeder Sekunde rund 600 Millionen Tonnen Wasserstoff.`
    : `Deuterium und Tritium sind schwerer als Helium und Neutron zusammen: ${num(anteil * 100, 4)} % der Masse werden zu Energie. Fusionsreaktoren, die so dauerhaft Energie liefern, werden noch erforscht — davon erzählt der optionale Abschnitt 9.`);
}

// ================= 9. Fusionsforschung (optional) =================

// Gewinnfaktor Q = Fusionsleistung : Heizleistung (Tokamak) oder Fusionsenergie : Laserenergie im Ziel (NIF), Stand 2026:
// JET 1997 Rekordleistung, NIF 5. Dezember 2022 und 7. April 2025 (Lawrence Livermore National Laboratory), ITER Ziel.
export const VERSUCHE = {
  jet: { name: "JET 1997", hinein: 24, heraus: 16, einheit: "MW",
    text: "JET in Culham (England) war bis 2023 der größte Tokamak. 1997 lieferte er kurzzeitig 16 MW Fusionsleistung bei 24 MW Heizleistung — weniger heraus als hinein." },
  nif22: { name: "NIF 2022", hinein: 2.05, heraus: 3.15, einheit: "MJ",
    text: "Am 5. Dezember 2022 setzte NIF in Kalifornien zum ersten Mal mehr Fusionsenergie frei (3,15 MJ), als die 192 Laser in das Brennstoffkügelchen steckten (2,05 MJ)." },
  nif25: { name: "NIF 2025", hinein: 2.08, heraus: 8.6, einheit: "MJ",
    text: "Am 7. April 2025 waren es bei NIF 8,6 MJ aus 2,08 MJ Laserenergie — Rekord für die Laserfusion." },
  iter: { name: "ITER (Ziel)", hinein: 50, heraus: 500, einheit: "MW",
    text: "ITER soll mehrere Minuten lang 500 MW Fusionsleistung aus 50 MW Heizleistung liefern. Mit Deuterium und Tritium soll er ab 2039 arbeiten." },
};
const REIHE_FR = ["jet", "nif22", "nif25", "iter"];

function renderFusionsforschung() {
  const id = wahl("fr-exp"), V = VERSUCHE[id], Q = V.heraus / V.hinein;
  const svg = flaeche(600, 300, "Gewinnfaktor von Fusionsversuchen");
  const D = diagramm(svg, { name: "gewinn", x0: 80, y0: 34, b: 480, h: 200, xmin: 0, xmax: 4, ymin: 0, ymax: 10, ySchritt: 1, yStellen: 0, xName: "", yName: "Vielfaches der hineingesteckten Energie (hinein = 1)" });
  REIHE_FR.forEach((k, i) => {
    const v = VERSUCHE[k], q = v.heraus / v.hinein, x = i + 0.5, aktiv = k === id;
    balken(D, x - 0.14, 1, 0.24, { class: `as-balken null${aktiv ? "" : " blass"}`, "data-rolle": "hinein", "data-versuch": k });
    balken(D, x + 0.14, q, 0.24, { class: `as-balken aktiv${aktiv ? "" : " blass"}`, "data-rolle": "heraus", "data-versuch": k });
    D.g.appendChild(svgText(D.X(x + 0.14), D.Y(q) - 6, `Q ${zeichen(q, 2)} ${num(q, 2)}`, { class: aktiv ? "as-gruen-text" : "as-klein" }));
    D.g.appendChild(svgText(D.X(x), 34 + 200 + 18, v.name, { class: aktiv ? "as-text" : "as-achsentext" }));
  });
  D.g.appendChild(svgEl("line", { x1: D.X(0), x2: D.X(4), y1: D.Y(1).toFixed(2), y2: D.Y(1).toFixed(2), class: "as-hilfe", "data-rolle": "q1" }));
  // Die Beschriftung über der Linie in der Mitte zwischen JET und NIF 2022: Dort steht keine Säule über 1,5.
  D.g.appendChild(svgText(D.X(1), D.Y(1) - 22, "gestrichelt: Q = 1", { class: "as-klein as-frei" }));
  svg.appendChild(svgText(80, 290, "grau: hineingesteckt, grün: frei geworden", { class: "as-klein", "text-anchor": "start" }));
  zeige("fr-mount", svg);
  // Verschmolzener Brennstoff: E = Δm · c², bei Deuterium und Tritium wird ANTEIL_DT der Masse zu Energie.
  const proSekunde = V.einheit === "MW", E = V.heraus * 1e6, dmKg = E / (C * C), brennstoff = dmKg / ANTEIL_DT;
  setzeHtml("fr-bilanz",
    `Q = ${num(V.heraus, 2)} ${V.einheit} : ${num(V.hinein, 2)} ${V.einheit} ${zeichen(Q, 2)} <strong data-rolle="q">${num(Q, 2)}</strong><br>` +
    `${proSekunde ? `In einer Sekunde werden ${num(V.heraus)} MJ frei` : `Frei werden ${num(V.heraus, 2)} MJ`} = ${zehner(E, 2)} J: Δm = E : c² ≈ ${zehner(dmKg, 2)} kg; verschmolzen ist ${zehner(dmKg, 2)} kg : ${num(ANTEIL_DT, 6)} ≈ <strong data-rolle="mg">${num(Number((brennstoff * 1e6).toPrecision(3)), 6)}</strong> mg Brennstoff${proSekunde ? " je Sekunde" : ""}`);
  setzeText("fr-text", `${V.text} ${Q < 1 ? "Q ist kleiner als 1." : Q < 10 ? "Q ist größer als 1, aber ein Kraftwerk bräuchte noch viel mehr." : "Q = 10 wäre ein Meilenstein — Strom liefert ITER trotzdem nicht."}`);
}

// ================= Kontrollfragen =================

const QUIZZE = {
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
  "quiz-spaltung": {
    q: "Woher kommt die Energie, die bei der Spaltung eines Urankerns frei wird?",
    options: ["Aus dem Massendefekt: Bruchstücke und Neutronen sind zusammen leichter als Urankern und Neutron vorher", "Aus der Verbrennung des Urans mit Sauerstoff", "Aus der Bewegungsenergie des Neutrons, das den Kern trifft", "Aus den Elektronen, die bei der Spaltung frei werden"],
    correct: 0,
    explain: "Nachher fehlen etwa 0,19 u, knapp 0,08 % der Masse des Urankerns; nach E = Δm · c² ist diese Masse zu Energie geworden. Das auslösende Neutron ist langsam und bringt kaum Energie mit, und mit Sauerstoff hat die Kernspaltung nichts zu tun.",
  },
  "quiz-kettenreaktion": {
    q: "In einem Kernkraftwerk soll die Kettenreaktion gleichmäßig laufen. Wie viele Neutronen jeder Spaltung dürfen im Mittel eine weitere Spaltung auslösen?",
    options: ["Keines", "Alle drei", "Zwei", "Genau eines"],
    correct: 3,
    explain: "Mit w = 1 bleibt die Zahl der Spaltungen in jeder Generation gleich. Bei w = 2 oder 3 wüchse sie lawinenartig, bei w = 0 bräche die Kettenreaktion ab. Steuerstäbe fangen die überzähligen Neutronen ein.",
  },
  "quiz-kraftwerk": {
    q: "Plutonium-239 hat die Halbwertszeit 24.110 a. Nach wie vielen Jahren ist seine Aktivität auf ein Viertel gesunken?",
    options: ["48.220 a", "96.440 a", "12.055 a", "72.330 a"],
    correct: 0,
    explain: "Ein Viertel ist (½)²: zwei Halbwertszeiten, 2 · 24.110 a = 48.220 a. 96.440 a wären vier Halbwertszeiten — dann wäre nur noch ein Sechzehntel da; 12.055 a halbiert die Halbwertszeit.",
  },
  "quiz-tschernobyl": {
    q: "Was geschah kurz vor der Explosion im Reaktor von Tschernobyl?",
    options: ["Zu viele Steuerstäbe waren eingefahren, die Kettenreaktion brach ab", "Der Uranvorrat war aufgebraucht", "Das Uran begann mit dem Sauerstoff der Luft zu brennen", "Jede Spaltung löste im Mittel mehr als eine weitere aus: w wurde größer als 1"],
    correct: 3,
    explain: "Fast alle Steuerstäbe waren herausgezogen, und im Kühlwasser bildete sich immer mehr Dampf, der weniger Neutronen einfängt: w > 1, die Leistung wuchs in Sekunden. Die Steuerstäbe kamen zu langsam und erhöhten w beim Einfahren zunächst sogar. Gebrannt hat erst danach der Graphit.",
  },
  "quiz-fusion": {
    q: "Woher kommt die Energie, die bei der Kernfusion in der Sonne frei wird?",
    options: ["Aus der Verbrennung des Wasserstoffs mit Sauerstoff", "Aus der Hitze, die die Kerne vorher aufgenommen haben", "Aus dem Massendefekt: Der Heliumkern ist leichter als die Wasserstoffkerne", "Aus den Elektronen, die dabei frei werden"],
    correct: 2,
    explain: "Der Heliumkern ist um 0,7 % leichter als die vier Wasserstoffkerne zusammen. Diese Masse ist nach E = Δm · c² zu Energie geworden. In der Sonne gibt es keinen Sauerstoff, der Wasserstoff verbrennt; die Hitze ist nur nötig, damit die Kerne sich nahe genug kommen.",
  },
  "quiz-fusionsforschung": {
    q: "ITER soll den Gewinnfaktor Q = 10 erreichen. Was bedeutet das?",
    options: ["ITER liefert 10 MW elektrische Energie", "Es wird zehnmal so viel Fusionsenergie frei, wie zum Heizen des Plasmas hineingesteckt wird", "Der Brennstoff ist zehnmal so schwer wie bei JET", "Zehn Kerne verschmelzen auf einmal"],
    correct: 1,
    explain: "Q vergleicht die Fusionsleistung mit der Heizleistung: 500 MW : 50 MW = 10. Strom erzeugt ITER gar nicht — und auch ein Kraftwerk mit Q = 10 müsste davon noch die Verluste bei Heizung, Magneten und Umwandlung in elektrische Energie bezahlen.",
  },
};

// ================= Start =================

const REGLER = [
  [["dq-e", "dq-m"], renderDosis],
  [["sd-h"], renderSchaeden],
  [["ss-d", "ss-t", "ss-blei"], renderStrahlenschutz],
  [["sp-art", "sp-m"], renderSpaltung],
  [["ks-w", "ks-g"], renderKettenreaktion],
  [["kw-nuklid", "kw-k"], renderKraftwerk],
  [["tc-s"], renderTschernobyl],
  [["fu-art", "fu-m"], renderFusion],
  [["fr-exp"], renderFusionsforschung],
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
