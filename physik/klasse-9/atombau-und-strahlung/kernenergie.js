// Seite 2 „Nutzen und Gefahren der Kernenergie“ der Einheit „Atombau und ionisierende Strahlung“ (Physik, Klasse 9; TF 5,
// Kapitel 2).
//
// Didaktische Reihenfolge — jeder Abschnitt benutzt nur, was davor steht (und Thema 1):
//   1. Strahlenschutz: Dosis in Sv, Dosisleistung, Abstand (1 : d² — begründet mit der doppelt so breiten und doppelt so
//      hohen Fläche, nicht mit der Kugeloberfläche, die in der Mathematik erst in Klasse 10 kommt), Abschirmung mit
//      Halbierung je Bleiplatte (Modell), Aufenthaltsdauer
//   2. Kernfusion: Massendefekt in u, E = Δm · c² mit Zehnerpotenzen, Vergleich mit Benzin
//   3. Kernspaltung: Spaltgleichung mit Erhaltung von Massenzahl und Ladung, Kettenreaktion w^g in Generationen
//   4. Kraftwerk und Abfall: kontrollierte Kettenreaktion (w = 1), Abklingen der Aktivität über ganze Halbwertszeiten
// Die Übungsaufgaben stehen in kernenergie-aufgaben.js.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { bruch, diagramm, linienzug, kurvePunkte, punkt, pfeil, zehner } from "./gemeinsam.js?v=1";

// „≈ “ vor einer gerundeten Zahl, nichts vor einer genauen — für Sätze wie „das sind 12,5 %“.
const etwa = (x, st) => (zeichen(x, st) === "=" ? "" : "≈ ");
import { AUFGABEN } from "./kernenergie-aufgaben.js?v=1";

// ================= 1. Strahlenschutz =================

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

// ================= 2. Kernfusion =================

// Atommassen in u (gerundet auf sechs Stellen); mit Atommassen sind die Elektronen auf beiden Seiten mitgezählt.
export const MASSE = { H1: 1.007825, H2: 2.014102, H3: 3.016049, He4: 4.002602, n: 1.008665 };
export const C = 3e8, BENZIN = 4.3e7;   // m/s; J je kg Benzin
export const FUSION = {
  sonne: { vorher: [["4 · Wasserstoff-1", 4 * MASSE.H1, "4 · 1,007825 u"]], nachher: [["Helium-4", MASSE.He4, "4,002602 u"]], ymin: 3.995, ymax: 4.035 },
  reaktor: { vorher: [["Deuterium", MASSE.H2, "2,014102 u"], ["Tritium", MASSE.H3, "3,016049 u"]], nachher: [["Helium-4", MASSE.He4, "4,002602 u"], ["Neutron", MASSE.n, "1,008665 u"]], ymin: 5.005, ymax: 5.035 },
};
export const summe = (l) => l.reduce((a, [, m]) => a + m, 0);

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
    `Δm = ${num(vor, 6)} u − ${num(nach, 6)} u = <strong data-rolle="dm">${num(dm, 6)}</strong> u, das sind ${zeichen(anteil * 100, 3)} <strong data-rolle="prozent">${num(anteil * 100, 3)}</strong> % der Masse<br>` +
    `Aus ${m} g Brennstoff: Δm = ${m} g · ${num(anteil * 100, 3)} % ≈ <strong data-rolle="dmkg">${zehner(dmKg, 2)}</strong> kg, E = Δm · c² ≈ ${zehner(dmKg, 2)} kg · 9 · 10<sup>16</sup> m²/s² ≈ <strong data-rolle="energie">${zehner(E, 2)}</strong> J — so viel wie ${num(E / BENZIN, 0)} kg Benzin`);
  setzeText("fu-text", art === "sonne"
    ? `Vier Wasserstoffkerne sind zusammen schwerer als der Heliumkern, der aus ihnen wird: ${num(anteil * 100, 3)} % der Masse werden zu Energie. Die Sonne verschmilzt so in jeder Sekunde rund 600 Millionen Tonnen Wasserstoff.`
    : `Deuterium und Tritium sind schwerer als Helium und Neutron zusammen: ${num(anteil * 100, 3)} % der Masse werden zu Energie. Fusionsreaktoren, die so dauerhaft Energie liefern, werden noch erforscht.`);
}

// ================= 3. Kernspaltung und Kettenreaktion =================

function renderSpaltung() {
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
    `Spaltungen in Generation ${g}: ${g === 0 ? "die erste" : `w<sup>g</sup> = ${w}<sup>${g}</sup>`} = <strong data-rolle="jetzt">${num(jetzt)}</strong> &nbsp; insgesamt in den Generationen 0 bis ${g}: ${Array.from({ length: g + 1 }, (_, i) => num(anz(i))).join(" + ")} = <strong data-rolle="gesamt">${num(gesamt)}</strong><br>` +
    `Gleichung: 235 + 1 = 141 + 92 + 3 · 1 (Massenzahlen), 92 + 0 = 56 + 36 + 0 (Ladungen)`);
  setzeText("ks-text", w === 0 ? "Kein Neutron spaltet einen weiteren Kern: Die Kettenreaktion bricht sofort ab."
    : w === 1 ? "Jede Spaltung löst genau eine neue aus: Die Kettenreaktion läuft gleichmäßig weiter — so wird sie im Kernkraftwerk gesteuert."
      : `Jede Spaltung löst ${w} neue aus: Die Zahl der Spaltungen ver${w === 2 ? "doppelt" : "dreifacht"} sich von Generation zu Generation. Weil eine Generation weniger als eine Millionstelsekunde dauert, wird in kürzester Zeit riesig viel Energie frei.`);
}

// ================= 4. Kraftwerk und Abfall =================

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

// ================= Kontrollfragen =================

const QUIZZE = {
  "quiz-strahlenschutz": {
    q: "Du gehst von 1 m auf 3 m Abstand zu einem kleinen γ-Präparat. Wie ändert sich die Dosisleistung?",
    options: ["Sie sinkt auf ein Drittel", "Sie sinkt auf ein Neuntel", "Sie bleibt gleich", "Sie sinkt auf ein Sechstel"],
    correct: 1,
    explain: "Die Dosisleistung nimmt mit dem Quadrat des Abstands ab: Dreifacher Abstand heißt 3² = 9-mal kleiner. Ein Drittel wäre ein lineares Gesetz — Abstand wirkt stärker.",
  },
  "quiz-fusion": {
    q: "Woher kommt die Energie, die bei der Kernfusion in der Sonne frei wird?",
    options: ["Aus der Verbrennung des Wasserstoffs mit Sauerstoff", "Aus der Hitze, die die Kerne vorher aufgenommen haben", "Aus dem Massendefekt: Der Heliumkern ist leichter als die Wasserstoffkerne", "Aus den Elektronen, die dabei frei werden"],
    correct: 2,
    explain: "Der Heliumkern ist um 0,7 % leichter als die vier Wasserstoffkerne zusammen. Diese Masse ist nach E = Δm · c² zu Energie geworden. In der Sonne gibt es keinen Sauerstoff, der Wasserstoff verbrennt; die Hitze ist nur nötig, damit die Kerne sich nahe genug kommen.",
  },
  "quiz-spaltung": {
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
};

// ================= Start =================

const REGLER = [
  [["ss-d", "ss-t", "ss-blei"], renderStrahlenschutz],
  [["fu-art", "fu-m"], renderFusion],
  [["ks-w", "ks-g"], renderSpaltung],
  [["kw-nuklid", "kw-k"], renderKraftwerk],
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
