// Die zwölf Übungsaufgaben zu „Effizienz“ — drei je Stufe:
//   einfach   — Leistung auf der Treppe (1); Wirkungsgrad aus zwei Energien (2); Kette aus zwei Stufen (4)
//   mittel    — P = F · v mit km/h (1); realer Flaschenzug (2); Elektromotor aus Messwerten (3)
//   schwierig — aufgenommene Leistung eines Motors (3); zwei Verbesserungen vergleichen (4); Verlust einer Leitung (5)
//   komplex   — Zugkraft aus dem Wirkungsgrad (2); Wasserkraftwerk (1 und 4); nötige Spannung für höchstens p % Verlust (5)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, spaeter } from "./seite.js?v=1";
import { bruch, runde, G, OHM_JE_KM, flaschenzug } from "./gemeinsam.js?v=1";

// Fehlerwerte liegen oft in ganz anderen Größenordnungen (0,8 und 80, oder Watt und Kilowatt): Ein Fehlerwert gilt darum nur auf
// höchstens 3 % genau als getroffen, und zwei Werte desselben Felds gelten als verschieden, wenn sie um mehr als `eps` oder um mehr
// als 7 % auseinanderliegen.
const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, Math.min(tol, 0.03 * Math.abs(x)) + 1e-9)) || [0, ""])[1];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > Math.min(eps, 0.07 * Math.max(Math.abs(a), Math.abs(b)))));
}
// `felder(k)` liefert je Eingabefeld [soll, fehler, eps]: Kollidieren dürfen die Werte nur innerhalb eines Feldes nicht.
const sauber = (liste, felder) => liste.filter((k) => felder(k).every(([soll, fehler, eps]) => verschieden([soll, ...fehler.map((f) => f[0])], eps)));
const feld = (name, einheit, [soll, fehler], tol) => ({ name, soll, toleranz: tol, platzhalter: einheit, hinweis: hinweisAus(fehler, tol) });
const gl = (x, st) => `${zeichen(x, st)} <strong>${num(x, st)}`;    // die Einheit und </strong> folgen im Text

// ---------- E1: Leistung auf der Treppe ----------

const e1Fehler = ({ m, h, t }) => [
  [m * G * h, "Das ist die Energie in Joule. Teile sie noch durch die Zeit."],
  [(m * h) / t, "Der Ortsfaktor fehlt: Die Lageenergie ist m · g · h mit g = 9,81 N/kg."],
  [m * G * h * t, "Teilen, nicht malnehmen: Leistung ist Energie durch Zeit."],
  [t / (m * G * h), "Umgekehrt: Leistung = Energie : Zeit."],
];
const STEIGER = [["Petra (", [50, 55, 60]], ["Thomas mit Rucksack (zusammen ", [65, 70, 75]], ["Michael mit einem Wasserkasten (zusammen ", [80, 85, 90]]];
const E1_KANDIDATEN = spaeter(() => sauber(STEIGER.flatMap(([wer, M]) => M.flatMap((m) => [3, 6, 9, 12].flatMap((h) => [2, 2.5, 3, 4, 5].map((je) => ({ wer, m, h, t: je * h }))))), (k) => [[(k.m * G * k.h) / k.t, e1Fehler(k), 5]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Leistung auf der Treppe",
  abschnitt: "sec-leistung",
  generate() {
    const k = pick(E1_KANDIDATEN()), { wer, m, h, t } = k, E = m * G * h, x = E / t;
    return {
      promptHtml: `${wer}${m} kg) steigt in ${num(t)} s eine Treppe hinauf, ${h} m hoch. Wie groß ist die Leistung beim Heben in Watt? Runde auf ganze Watt.`,
      correct: x, tolerance: 0.51, hinweis: hinweisAus(e1Fehler(k), 0.51),
      tipps: ["Zuerst die Lageenergie: ΔE = m · g · h.", "Dann P = ΔE : Δt."],
      musterloesungHtml: `ΔE = m · g · h = ${m} kg · 9,81 N/kg · ${h} m = ${num(E)} J<br>P = ${bruch("ΔE", "Δt")} = ${bruch(`${num(E)} J`, `${num(t)} s`)} ${gl(x, 0)} W</strong>`,
    };
  },
};

// ---------- E2: Wirkungsgrad aus zwei Energien ----------

const e2Fehler = ({ auf, eta }) => [
  [eta / 100, "Das ist der Wirkungsgrad als Zahl. Gefragt ist er in Prozent: mal 100."],
  [100 - eta, "Das ist der Anteil, der nicht genutzt wird."],
  [10000 / eta, "Umgekehrt: genutzte Energie geteilt durch aufgewendete. Mehr als 100 % ist unmöglich."],
  [(auf * (100 - eta)) / 100, "Das ist die Energie, die nicht genutzt wird, in Joule. Gefragt ist der Anteil, der genutzt wird."],
];
const GERAETE = [
  ["Eine Bohrmaschine nimmt", "auf und überträgt", "auf den Bohrer", [60, 65, 70, 75]],
  ["Ein Wasserkocher nimmt", "auf. Im Wasser kommen", "an", [85, 90, 92, 95]],
  ["Ein Staubsauger nimmt", "auf. Die bewegte Luft bekommt", "", [30, 35, 40, 45]],
  ["Eine LED-Lampe nimmt", "auf und gibt als Licht", "ab", [30, 35, 40]],
  ["Eine Akku-Heckenschere nimmt", "auf und überträgt", "auf die Messer", [55, 65, 70]],
];
const E2_KANDIDATEN = spaeter(() => sauber(GERAETE.flatMap((g) => g[3].flatMap((eta) => [400, 600, 800, 1200, 2000, 5000].map((auf) => ({ g, auf, eta })))), (k) => [[k.eta, e2Fehler(k), 2]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie viel wird genutzt?",
  abschnitt: "sec-wirkungsgrad",
  generate() {
    const k = pick(E2_KANDIDATEN()), { g, auf, eta } = k, nutz = (auf * eta) / 100;
    return {
      promptHtml: `${g[0]} ${num(auf)} J ${g[1]} ${num(nutz)} J${g[2] ? ` ${g[2]}` : ""}. Wie groß ist der Wirkungsgrad in Prozent?`,
      correct: eta, tolerance: 0.051, hinweis: hinweisAus(e2Fehler(k), 0.051),
      tipps: ["η = genutzte Energie : aufgewendete Energie", "Mal 100 gibt Prozent."],
      musterloesungHtml: `η = ${bruch(`${num(nutz)} J`, `${num(auf)} J`)} = ${num(eta / 100)} = <strong>${num(eta)} %</strong><br>Die übrigen ${num(auf - nutz)} J werden zu innerer Energie.`,
    };
  },
};

// ---------- E3: Kette aus zwei Stufen ----------

const e3Fehler = ({ a, b }) => [
  [(a + b) / 2, "Nicht den Mittelwert bilden: Die zweite Stufe bekommt nur, was die erste übrig lässt. Multipliziere."],
  [100 - (100 - a) - (100 - b), "Verluste darf man nicht zusammenzählen: Die zweite Stufe verliert ihren Anteil nur von dem, was ankommt."],
  [a * b, "Rechne mit Dezimalzahlen: 80 % = 0,8. Mehr als 100 % ist unmöglich."],
  [(a * b) / 1e4, "Das ist der Wirkungsgrad als Zahl. Gefragt ist er in Prozent: mal 100."],
];
const PAARE = [
  ["Ein Kohlekraftwerk hat", [38, 40, 45], "das Stromnetz bis zur Steckdose", [92, 94, 95]],
  ["Ein Akku mit Ladegerät hat", [85, 90], "der Motor des E-Bikes", [70, 75, 80]],
  ["Die Turbine eines Wasserkraftwerks hat", [80, 85, 90], "der Generator", [92, 95]],
  ["Die Solarzellen auf einem Dach haben", [18, 20, 22], "der Wechselrichter", [95, 96]],
  ["Der Motor eines Aufzugs hat", [80, 85], "das Getriebe", [60, 70, 90]],
];
const E3_KANDIDATEN = spaeter(() => sauber(PAARE.flatMap((p) => p[1].flatMap((a) => p[3].map((b) => ({ p, a, b })))), (k) => [[(k.a * k.b) / 100, e3Fehler(k), 0.3]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Zwei Stufen hintereinander",
  abschnitt: "sec-kette",
  generate() {
    const k = pick(E3_KANDIDATEN()), { p, a, b } = k, x = (a * b) / 100;
    return {
      promptHtml: `${p[0]} einen Wirkungsgrad von ${a} %, ${p[2]} einen von ${b} %. Wie groß ist der Wirkungsgrad der ganzen Kette in Prozent? Runde auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(e3Fehler(k), 0.051),
      tipps: ["Denk an 100 J: Wie viel kommt nach der ersten Stufe an, wie viel davon nach der zweiten?", "Wirkungsgrade einer Kette werden multipliziert."],
      musterloesungHtml: `η = η<sub>1</sub> · η<sub>2</sub> = ${num(a / 100)} · ${num(b / 100)} = ${num(x / 100)} ${gl(x, 1)} %</strong>`,
    };
  },
};

// ---------- M1: P = F · v ----------

const m1Fehler = ({ F, v }) => [
  [F * v, "Rechne die Geschwindigkeit erst um: 1 m/s = 3,6 km/h."],
  [F * v * 3.6, "Von km/h zu m/s wird geteilt: 36 km/h = 10 m/s."],
  [(F * 3.6) / v, "Malnehmen, nicht teilen: P = F · v."],
  [(F * G * v) / 3.6, "Die 9,81 N/kg gehören nicht hierher: F ist schon eine Kraft."],
];
const FAHRER = [["Ein Radfahrer fährt", [18, 27, 36], [15, 18, 22, 25, 30]], ["Ein E-Roller fährt", [18], [20, 25, 30, 35]], ["Ein Motorroller fährt", [45, 54], [60, 70, 80, 90]], ["Ein Auto fährt", [72, 90, 108], [320, 400, 450, 500]], ["Ein Elektrobus fährt", [36, 54], [900, 1000, 1200]]];
const M1_KANDIDATEN = spaeter(() => sauber(FAHRER.flatMap((f) => f[1].flatMap((v) => f[2].map((F) => ({ f, v, F })))), (k) => [[(k.F * k.v) / 3.6, m1Fehler(k), 5]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Tempo halten",
  abschnitt: "sec-leistung",
  generate() {
    const k = pick(M1_KANDIDATEN()), { f, v, F } = k, x = (F * v) / 3.6;
    return {
      promptHtml: `${f[0]} auf ebener Straße gleichmäßig mit ${v} km/h. Luft und Reifen bremsen zusammen mit ${num(F)} N. Welche Leistung in Watt ist an den Rädern nötig, um das Tempo zu halten?`,
      correct: x, tolerance: 0.51, hinweis: hinweisAus(m1Fehler(k), 0.51),
      tipps: ["Bei gleichem Tempo ist die Antriebskraft so groß wie die bremsende Kraft.", `${v} km/h = ${num(v / 3.6)} m/s; dann P = F · v.`],
      musterloesungHtml: `v = ${v} : 3,6 m/s = ${num(v / 3.6)} m/s<br>P = F · v = ${num(F)} N · ${num(v / 3.6)} m/s = <strong>${num(x)} W</strong>`,
    };
  },
};

// ---------- M2: realer Flaschenzug ----------

const m2Fehler = ({ n, last, F }) => {
  const x = (100 * last) / (n * F);
  return [
    [n * x, "Der Seilweg ist nicht so lang wie der Hubweg, sondern n-mal so lang."],
    [1e4 / x, "Umgekehrt: genutzte Energie geteilt durch aufgewendete. Mehr als 100 % ist unmöglich."],
    [100 - x, "Das ist der Anteil, der nicht genutzt wird."],
    [x / 100, "Das ist der Wirkungsgrad als Zahl. Gefragt ist er in Prozent: mal 100."],
  ];
};
const M2_KANDIDATEN = spaeter(() => sauber([2, 3, 4, 5, 6].flatMap((n) => [200, 300, 400, 600, 800, 1000].flatMap((last) => [0.9, 0.95].flatMap((e) => [0.5, 1, 1.5, 2].map((h) => ({ n, last, h, F: 5 * Math.round(flaschenzug(n, last, e).F / 5) }))))), (k) => [[(100 * k.last) / (k.n * k.F), m2Fehler(k), 1]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Der Flaschenzug in der Werkstatt",
  abschnitt: "sec-wirkungsgrad",
  generate() {
    const k = pick(M2_KANDIDATEN()), { n, last, h, F } = k, x = (100 * last) / (n * F);
    return {
      promptHtml: `Ein Flaschenzug mit ${n} tragenden Seilstücken hebt eine Last mit ${num(last)} N um ${num(h)} m. Der Kraftmesser am Zugseil zeigt ${F} N. Wie groß ist der Wirkungsgrad in Prozent? Runde auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(m2Fehler(k), 0.051),
      tipps: ["Genutzt: Last mal Höhe.", `Das Zugseil wird ${n}-mal so weit gezogen, wie die Last steigt. Aufgewendet: Zugkraft mal Seilweg.`],
      musterloesungHtml: `genutzt: ${num(last)} N · ${num(h)} m = ${num(last * h)} J<br>Seilweg: ${n} · ${num(h)} m = ${num(n * h)} m; aufgewendet: ${F} N · ${num(n * h)} m = ${num(F * n * h)} J<br>η = ${bruch(`${num(last * h)} J`, `${num(F * n * h)} J`)} ${gl(x, 1)} %</strong>`,
    };
  },
};

// ---------- M3: Elektromotor aus Messwerten ----------

const m3Eta = ({ U, I, t, m, h }) => (100 * m * G * h) / (U * I * t);
const m3Fehler = (k) => {
  const x = m3Eta(k);
  return [
    [x / G, "Der Ortsfaktor fehlt: Die Lageenergie ist m · g · h mit g = 9,81 N/kg."],
    [x * k.t, "U · I ist eine Leistung. Für die zugeführte Energie fehlt die Zeit: U · I · t."],
    [1e4 / x, "Umgekehrt: genutzte Energie geteilt durch zugeführte. Mehr als 100 % ist unmöglich."],
    [x / 100, "Das ist der Wirkungsgrad als Zahl. Gefragt ist er in Prozent: mal 100."],
    [100 - x, "Das ist der Anteil, der nicht genutzt wird."],
  ];
};
const ANTRIEBE = [
  { wer: "Der Motor eines Spielzeugkrans hebt", U: [4.5, 6], I: [0.3, 0.4, 0.5], t: [4, 5, 6, 8], m: [0.2, 0.3, 0.5, 0.8], h: [0.6, 0.8, 1] },
  { wer: "Eine Seilwinde am Geländewagen hebt", U: [12], I: [60, 80, 100], t: [10, 15, 20], m: [200, 300, 400], h: [1, 1.5, 2] },
  { wer: "Der Motor einer Drohne hebt", U: [11, 15], I: [6, 8, 10], t: [3, 4, 5], m: [1, 1.2, 1.5], h: [5, 8, 10] },
];
const M3_KANDIDATEN = spaeter(() => sauber(ANTRIEBE.flatMap((a) => a.U.flatMap((U) => a.I.flatMap((I) => a.t.flatMap((t) => a.m.flatMap((m) => a.h.map((h) => ({ a, U, I, t, m, h }))))))).filter((k) => m3Eta(k) >= 35 && m3Eta(k) <= 80), (k) => [[m3Eta(k), m3Fehler(k), 1]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Ein Motor im Test",
  abschnitt: "sec-motor",
  generate() {
    const k = pick(M3_KANDIDATEN()), { a, U, I, t, m, h } = k, x = m3Eta(k), el = U * I * t, nutz = m * G * h;
    return {
      promptHtml: `${a.wer} ${num(m)} kg in ${t} s um ${num(h)} m. Die Messgeräte zeigen dabei ${num(U)} V und ${num(I)} A. Wie groß ist der Wirkungsgrad in Prozent? Runde auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(m3Fehler(k), 0.051),
      tipps: ["Zugeführt: E = U · I · t.", "Genutzt: E = m · g · h."],
      musterloesungHtml: `zugeführt: ${num(U)} V · ${num(I)} A · ${t} s = ${num(el)} J<br>genutzt: ${num(m)} kg · 9,81 N/kg · ${num(h)} m = ${num(nutz)} J<br>η = ${bruch(`${num(nutz)} J`, `${num(el)} J`)} ${gl(x, 1)} %</strong>`,
    };
  },
};

// ---------- S1: aufgenommene Leistung ----------

const s1A = ({ m, h, t, eta }) => {
  const Pn = (m * G * h) / t;
  return [Pn / (eta / 100), [
    [Pn, "Das ist die genutzte Leistung. Der Motor nimmt mehr auf."],
    [(Pn * eta) / 100, "Teilen, nicht malnehmen: Die aufgenommene Leistung ist größer als die genutzte."],
    [(Pn * t) / (eta / 100), "Das ist eine Energie in Joule. Teile noch durch die Zeit."],
    [Pn / (eta / 100) / G, "Der Ortsfaktor fehlt: Die Lageenergie ist m · g · h."],
  ]];
};
const s1B = (k) => {
  const x = s1A(k)[0] / 230;
  return [x, [
    [(x * k.eta) / 100, "Rechne mit der aufgenommenen Leistung, nicht mit der genutzten."],
    [1 / x, "Umgekehrt: aus P = U · I folgt I = P : U."],
    [x * 230 * 230, "Teilen, nicht malnehmen: aus P = U · I folgt I = P : U."],
  ]];
};
const HEBER = [["Eine Bauwinde hebt Steine mit", [40, 50, 60, 80], [6, 8, 10], [10, 12, 15]], ["Ein Treppenlift hebt Person und Sitz mit zusammen", [110, 130, 150], [3], [25, 30, 40]], ["Eine Hebebühne hebt ein Auto mit", [1000, 1200, 1500], [1.6, 1.8], [40, 50, 60]]];
const S1_KANDIDATEN = spaeter(() => sauber(HEBER.flatMap((a) => a[1].flatMap((m) => a[2].flatMap((h) => a[3].flatMap((t) => [50, 60, 65, 75, 80].map((eta) => ({ a, m, h, t, eta })))))), (k) => [[...s1A(k), 5], [...s1B(k), 0.05]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Was nimmt der Motor auf?",
  abschnitt: "sec-motor",
  generate() {
    const k = pick(S1_KANDIDATEN()), { a, m, h, t, eta } = k, [P] = s1A(k), [I] = s1B(k), E = m * G * h;
    return {
      promptHtml: `${a[0]} ${num(m)} kg in ${t} s um ${num(h)} m. Der Wirkungsgrad mit Motor und Getriebe ist ${eta} %. Welche elektrische Leistung nimmt der Motor auf (ganze Watt)? Und wie groß ist die Stromstärke an 230 V (in Ampere, zwei Stellen nach dem Komma)?`,
      felder: [feld("Leistung", "W", s1A(k), 0.51 + 0.001 * P), feld("Stromstärke", "A", s1B(k), 0.0051 + 0.001 * I)],
      tipps: ["Zuerst die genutzte Leistung: m · g · h : t.", "Sie ist nur ein Teil der aufgenommenen: P_genutzt = η · P_aufgenommen.", "I = P : U"],
      musterloesungHtml: `genutzt: ${num(m)} kg · 9,81 N/kg · ${num(h)} m : ${t} s = ${num(E)} J : ${t} s ${zeichen(E / t, 1)} ${num(E / t, 1)} W<br>aufgenommen: P = P<sub>genutzt</sub> : η = ${num(E / t, 1)} W : ${num(eta / 100)} ${gl(P, 0)} W</strong><br>I = P : U = ${num(P, 0)} W : 230 V ${gl(I, 2)} A</strong><br>Probe: ${num(eta / 100)} · ${num(P, 0)} W ≈ ${num(E / t, 0)} W`,
    };
  },
};

// ---------- S2: zwei Verbesserungen vergleichen ----------

const s2Gesamt = (st, i, d) => st.reduce((p, s, j) => (p * (s[1] + (i === j ? d : 0))) / 100, 100);
const s2Fehler = (st, i, d) => {
  const alt = s2Gesamt(st, -1, 0);
  return [
    [alt, "Das ist der Wirkungsgrad vor der Verbesserung."],
    [alt + d, "Der Gesamtwirkungsgrad steigt nicht um dieselben Prozentpunkte. Setze den neuen Wert ein und multipliziere neu."],
    [alt * (1 + d / 100), `${d} Prozentpunkte mehr heißt: Aus ${st[i][1]} % werden ${st[i][1] + d} %.`],
  ];
};
const ANLAGEN = [
  ["Eine Pumpe für einen Garten", [["Leitung", 90], ["Motor", 70], ["Pumpe", 50]]],
  ["Eine Solarpumpe in der Wüste", [["Solarmodul", 20], ["Motor", 80], ["Pumpe", 60]]],
  ["Ein E-Bike an der Steckdose", [["Ladegerät", 88], ["Akku", 90], ["Motor", 75]]],
  ["Eine Klimaanlage im Bus", [["Generator", 60], ["Motor", 80], ["Lüfter", 45]]],
  ["Ein Förderband", [["Motor", 85], ["Getriebe", 60], ["Band", 75]]],
  ["Ein Skilift", [["Motor", 90], ["Getriebe", 80], ["Seil und Rollen", 65]]],
  ["Eine Lampe an einem Solarmodul mit Akku", [["Solarmodul", 18], ["Akku", 85], ["LED", 35]]],
  ["Ein Pumpspeicherwerk", [["Pumpen", 85], ["Turbine", 88], ["Generator", 90]]],
];
const S2_KANDIDATEN = spaeter(() => ANLAGEN.flatMap(([name, st]) => [5, 8, 10].flatMap((d) => [[0, 1], [0, 2], [1, 2]].map(([i, j]) => ({ name, st, d, i, j })))).filter(({ st, d, i, j }) => st[i][1] + d <= 98 && st[j][1] + d <= 98 && Math.abs(s2Gesamt(st, i, d) - s2Gesamt(st, j, d)) > 0.4
  && verschieden([s2Gesamt(st, i, d), s2Gesamt(st, j, d), ...s2Fehler(st, i, d).map((f) => f[0])], 0.3) && verschieden([s2Gesamt(st, j, d), s2Gesamt(st, i, d), ...s2Fehler(st, j, d).map((f) => f[0])], 0.3)));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Was soll man verbessern?",
  abschnitt: "sec-kette",
  generate() {
    const { name, st, d, i, j } = pick(S2_KANDIDATEN()), a = s2Gesamt(st, i, d), b = s2Gesamt(st, j, d), alt = s2Gesamt(st, -1, 0);
    const vertauscht = "Das ist der Wert für die andere Verbesserung.";
    const zeile = (i0) => st.map((s, q) => num((s[1] + (q === i0 ? d : 0)) / 100)).join(" · ");
    return {
      promptHtml: `${name} hat drei Stufen: ${st.map((s) => `${s[0]} ${s[1]} %`).join(", ")}. Das Geld reicht, um eine Stufe um ${d} Prozentpunkte zu verbessern: entweder „${st[i][0]}“ oder „${st[j][0]}“. Wie groß wird jeweils der Gesamtwirkungsgrad in Prozent (eine Stelle nach dem Komma)?`,
      felder: [feld(`besser: ${st[i][0]}`, "%", [a, [...s2Fehler(st, i, d), [b, vertauscht]]], 0.051), feld(`besser: ${st[j][0]}`, "%", [b, [...s2Fehler(st, j, d), [a, vertauscht]]], 0.051)],
      tipps: [`Aus ${st[i][1]} % werden ${st[i][1] + d} %, die beiden anderen Stufen bleiben.`, "Multipliziere die drei Wirkungsgrade."],
      musterloesungHtml: `vorher: ${zeile(-1)} ${zeichen(alt / 100, 3)} ${num(alt / 100, 3)}<br>${st[i][0]} besser: ${zeile(i)} ${zeichen(a, 1)} <strong>${num(a, 1)} %</strong><br>${st[j][0]} besser: ${zeile(j)} ${zeichen(b, 1)} <strong>${num(b, 1)} %</strong><br>Mehr bringt „${a > b ? st[i][0] : st[j][0]}“: Dort war der Wirkungsgrad kleiner.`,
    };
  },
};

// ---------- S3: Verlust einer Leitung ----------

const s3A = ({ P, U }) => {
  const x = (P * 1000) / U;
  return [x, [
    [P / U, "Achte auf die Vorsätze: 1 MW = 1.000.000 W, 1 kV = 1000 V."],
    [(U * 1000) / P / 1e6, "Umgekehrt: aus P = U · I folgt I = P : U."],
    [P * U, "Teilen, nicht malnehmen: aus P = U · I folgt I = P : U."],
  ]];
};
const s3B = (k) => {
  const I = s3A(k)[0], x = (k.R * I * I) / 1e6;
  return [x, [
    [(k.R * I) / 1e6, "Die Stromstärke steht im Quadrat: P_V = R · I²."],
    [x * 1e6, "Das sind Watt. Gefragt ist in Megawatt: 1 MW = 1.000.000 W."],
    [((k.U * 1000) ** 2) / k.R / 1e6, "U² : R passt hier nicht: U ist nicht die Spannung, die an der Leitung selbst abfällt. Rechne mit R · I²."],
    [x * 1000, "Das sind Kilowatt. Gefragt ist in Megawatt: 1 MW = 1000 kW."],
  ]];
};
const LEITUNGEN = [["Ein Windpark liefert", [20, 30, 40, 60], [110]], ["Ein Solarpark liefert", [10, 20, 30, 50], [110]], ["Ein Kraftwerk liefert", [200, 300, 400, 600], [220, 380]]];
const S3_KANDIDATEN = spaeter(() => sauber(LEITUNGEN.flatMap((l) => l[1].flatMap((P) => l[2].flatMap((U) => [40, 60, 80, 120, 150].map((km) => ({ l, P, U, km, R: runde(OHM_JE_KM * km, 3) }))))).filter((k) => s3B(k)[0] >= 0.1), (k) => [[...s3A(k), 3], [...s3B(k), 0.05]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Verlust auf der Leitung",
  abschnitt: "sec-transport",
  generate() {
    const k = pick(S3_KANDIDATEN()), { l, P, U, km, R } = k, [I] = s3A(k), [x] = s3B(k);
    return {
      promptHtml: `${l[0]} ${P} MW über eine ${km} km lange Leitung mit ${U} kV. Sie hat hin und zurück zusammen den Widerstand ${num(R)} Ω. Wie groß ist die Stromstärke in Ampere (ganze Zahl)? Und wie viel Megawatt gehen als Wärme verloren (zwei Stellen nach dem Komma)?`,
      felder: [feld("Stromstärke", "A", s3A(k), 0.51), feld("Verlust", "MW", s3B(k), 0.0051 + 0.004 * x)],
      tipps: ["I = P : U mit P in Watt und U in Volt", "P_V = R · I² gibt Watt; 1.000.000 W = 1 MW."],
      musterloesungHtml: `I = P : U = ${num(P * 1e6)} W : ${num(U * 1000)} V ${gl(I, 0)} A</strong><br>P<sub>V</sub> = R · I² = ${num(R)} Ω · (${num(I, 1)} A)² ${zeichen(R * I * I, 0)} ${num(R * I * I, 0)} W ${gl(x, 2)} MW</strong><br>Das sind ${num((100 * x) / P, 1)} % der übertragenen Leistung.`,
    };
  },
};

// ---------- K1: Zugkraft aus dem Wirkungsgrad ----------
// Höchstens 550 N: Mehr als das eigene Gewicht kann niemand an einem Seil ziehen.

const k1A = ({ n, last, eta }) => {
  const x = last / n / (eta / 100);
  return [x, [
    [last / n, "Das wäre die Kraft ohne Reibung. Mit Wirkungsgrad braucht man mehr."],
    [((last / n) * eta) / 100, "Mit Reibung braucht man mehr Kraft, nicht weniger: Teile durch η."],
    [last / (eta / 100), "Die tragenden Seilstücke teilen sich die Last: Teile noch durch ihre Anzahl."],
  ]];
};
const k1B = (k) => {
  const { n, last, eta, h } = k, x = (last * h) / (eta / 100);
  return [x, [
    [last * h, "Das ist die genutzte Energie. Aufgewendet wird mehr."],
    [(last * h * eta) / 100, "Aufgewendet wird mehr als genutzt: Teile durch η."],
    [x / n, "Das Zugseil läuft weiter, als die Last steigt: Der Seilweg ist n · h."],
  ]];
};
const K1_KANDIDATEN = spaeter(() => sauber([["einen Motorblock", [1200, 1500, 1800]], ["ein kleines Segelboot", [2000, 2400]], ["einen Baumstamm", [800, 1000, 1200]], ["ein Klavier", [1800, 2100]], ["eine Kiste", [500, 600, 900]]].flatMap(([was, L]) => L.flatMap((last) => [[2, 90], [3, 85], [4, 80], [5, 75], [6, 75], [4, 75], [6, 70]].flatMap(([n, eta]) => [0.5, 0.8, 1.5, 2].map((h) => ({ was, last, n, eta, h }))))).filter((k) => k1A(k)[0] <= 550), (k) => [[...k1A(k), 5], [...k1B(k), 5]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Reicht die Kraft?",
  abschnitt: "sec-wirkungsgrad",
  generate() {
    const k = pick(K1_KANDIDATEN()), { was, last, n, eta, h } = k, [F] = k1A(k), [E] = k1B(k);
    return {
      promptHtml: `Caroline hebt mit einem Flaschenzug ${was} (${num(last)} N) um ${num(h)} m. Er hat ${n} tragende Seilstücke und einen Wirkungsgrad von ${eta} %. Mit welcher Kraft muss sie ziehen (ganze Newton)? Und wie viel Energie wendet sie auf (ganze Joule)?`,
      felder: [feld("Zugkraft", "N", k1A(k), 0.51 + 0.001 * F), feld("Energie", "J", k1B(k), 0.51 + 0.001 * E)],
      tipps: ["Genutzt ist Last mal Höhe. Aufgewendet = genutzt : η.", `Der Seilweg ist ${n} · ${num(h)} m; aufgewendete Energie = Zugkraft · Seilweg.`],
      musterloesungHtml: `genutzt: ${num(last)} N · ${num(h)} m = ${num(last * h)} J; Seilweg: ${n} · ${num(h)} m = ${num(n * h)} m<br>Zugkraft: F = ${bruch("F<sub>G</sub>", "n · η")} = ${bruch(`${num(last)} N`, `${n} · ${num(eta / 100)}`)} ${gl(F, 0)} N</strong> (ohne Reibung wären es ${num(last / n, 0)} N)<br>aufgewendet: ${num(last * h)} J : ${num(eta / 100)} ${gl(E, 0)} J</strong><br>Probe: F · s ≈ ${num(F, 1)} N · ${num(n * h)} m ≈ ${num(F * n * h, 0)} J`,
    };
  },
};

// ---------- K2: Wasserkraftwerk ----------

const k2A = ({ m, h, a, b }) => {
  const P = (m * G * h) / 1000, x = (P * a * b) / 1e4;
  return [x, [
    [P, "Das ist die Leistung des fallenden Wassers. Turbine und Generator nutzen davon nur einen Teil."],
    [(P * a) / 100, "Der Generator fehlt noch: Multipliziere auch mit seinem Wirkungsgrad."],
    [x * 1000, "Das sind Watt. Gefragt ist in Kilowatt."],
    [x / G, "Der Ortsfaktor fehlt: Die Lageenergie ist m · g · h."],
    [(P * (a + b)) / 200, "Nicht den Mittelwert nehmen: Die Wirkungsgrade werden multipliziert."],
  ]];
};
const k2B = (k) => {
  const x = k2A(k)[0] * 24;
  return [x, [
    [x / 576, "Malnehmen, nicht teilen: Energie = Leistung · Zeit."],
    [x * 3600, "Kilowatt mal Sekunden gibt Kilojoule. Für Kilowattstunden rechnest du mit Stunden."],
    [k2A(k)[0], "Das ist die Leistung. Multipliziere sie mit der Zeit in Stunden."],
  ]];
};
const K2_KANDIDATEN = spaeter(() => sauber([["Eine alte Mühle wird zum Kraftwerk", [400, 500, 600, 800], [2, 3, 4]], ["Ein Kraftwerk steht an einem Gebirgsbach", [50, 60, 80, 100], [40, 60, 90]], ["Ein Kraftwerk nutzt ein Wehr im Fluss", [20000, 30000, 40000], [4, 5, 6]]].flatMap(([wo, M, H]) => M.flatMap((m) => H.flatMap((h) => [[80, 90], [85, 95], [75, 90], [70, 92]].map(([a, b]) => ({ wo, m, h, a, b }))))), (k) => [[...k2A(k), 0.2], [...k2B(k), 5]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Strom aus fallendem Wasser",
  abschnitt: ["sec-leistung", "sec-kette"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { wo, m, h, a, b } = k, [P] = k2A(k), [E] = k2B(k), P0 = (m * G * h) / 1000;
    return {
      promptHtml: `${wo}: In jeder Sekunde fließen ${num(m)} kg Wasser ${h} m hinab. Die Turbine hat einen Wirkungsgrad von ${a} %, der Generator einen von ${b} %. Welche elektrische Leistung liefert es in Kilowatt (eine Stelle nach dem Komma)? Und wie viele Kilowattstunden an einem ganzen Tag (ganze Zahl)?`,
      felder: [feld("Leistung", "kW", k2A(k), 0.051 + 0.0005 * P), feld("Energie am Tag", "kWh", k2B(k), 1.21 + 0.001 * E)],
      tipps: ["Die Leistung des Wassers ist die Lageenergie, die es in jeder Sekunde abgibt: m · g · h : 1 s.", "Dann beide Wirkungsgrade multiplizieren.", "Energie = Leistung · Zeit; mit kW und h kommen kWh heraus."],
      musterloesungHtml: `Wasser: ${num(m)} kg · 9,81 N/kg · ${h} m : 1 s = ${num(P0 * 1000)} W = ${num(P0)} kW<br>elektrisch: ${num(P0)} kW · ${num(a / 100)} · ${num(b / 100)} ${gl(P, 1)} kW</strong><br>am Tag: E = P · t = ${num(P, 3)} kW · 24 h ${gl(E, 0)} kWh</strong>`,
    };
  },
};

// ---------- K3: nötige Spannung ----------

const k3I = ({ P, R, p }) => Math.sqrt((P * 1e6 * p) / 100 / R);
const k3A = (k) => {
  const x = k3I(k);
  return [x, [
    [x * x, "Das ist I². Zieh noch die Quadratwurzel."],
    [Math.sqrt((k.P * 1e6) / k.R), `Verloren gehen dürfen nur ${k.p} % der Leistung, nicht die ganze.`],
    [Math.sqrt((k.P * 1e6 * k.p) / 100 * k.R), "Aus P_V = R · I² folgt I² = P_V : R."],
    [Math.sqrt((k.P * k.p) / 100 / k.R), "Rechne die Megawatt erst in Watt um."],
  ]];
};
const k3B = (k) => {
  const x = (k.P * 1000) / k3I(k);
  return [x, [
    [x * 1000, "Das sind Volt. Gefragt ist in Kilovolt: 1 kV = 1000 V."],
    [(x * k.p) / 100, "Das ist nur die Spannung, die an der Leitung selbst abfällt. Übertragen wird die ganze Leistung P."],
    [1 / x, "Umgekehrt: aus P = U · I folgt U = P : I."],
  ]];
};
const K3_KANDIDATEN = spaeter(() => sauber([20, 30, 40, 50, 80, 100, 150, 200].flatMap((P) => [30, 50, 60, 80, 100, 120, 150, 200].flatMap((km) => [1, 2, 3, 4, 5].map((p) => ({ P, km, p, R: runde(OHM_JE_KM * km, 3) })))).filter((k) => k3B(k)[0] > 25 && k3B(k)[0] < 380), (k) => [[...k3A(k), 3], [...k3B(k), 1]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Welche Spannung ist nötig?",
  abschnitt: "sec-transport",
  generate() {
    const k = pick(K3_KANDIDATEN()), { P, km, p, R } = k, [I] = k3A(k), [U] = k3B(k), PV = (P * 1e6 * p) / 100;
    return {
      promptHtml: `Eine Stadt braucht ${P} MW aus einem Windpark in ${km} km Entfernung. Die Leitung hat hin und zurück zusammen ${num(R)} Ω. Höchstens ${p} % der Leistung dürfen verloren gehen. Wie groß darf die Stromstärke höchstens sein (ganze Ampere)? Und welche Spannung braucht man dafür mindestens (in Kilovolt, eine Stelle nach dem Komma)?`,
      felder: [feld("Stromstärke", "A", k3A(k), 0.51), feld("Spannung", "kV", k3B(k), 0.051 + 0.003 * U)],
      tipps: [`Erlaubter Verlust: ${p} % von ${P} MW, in Watt.`, "Aus P_V = R · I² folgt I = √(P_V : R).", "U = P : I mit der ganzen Leistung P"],
      musterloesungHtml: `erlaubt: P<sub>V</sub> = ${num(p / 100)} · ${num(P * 1e6)} W = ${num(PV)} W<br>I = √(P<sub>V</sub> : R) = √(${num(PV)} W : ${num(R)} Ω) ${gl(I, 0)} A</strong><br>U = P : I = ${num(P * 1e6)} W : ${num(I, 1)} A ${gl(U, 1)} kV</strong><br>Probe: ${num(R)} Ω · (${num(I, 1)} A)² ≈ ${num((R * runde(I, 1) ** 2) / 1e6, 2)} MW; ${p} % von ${P} MW sind ${num(PV / 1e6)} MW.`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
