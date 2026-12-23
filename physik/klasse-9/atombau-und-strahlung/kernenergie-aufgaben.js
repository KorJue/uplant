// Die acht Übungsaufgaben zu „Nutzen und Gefahren der Kernenergie“ — zwei je Stufe:
//   einfach   — fehlendes Bruchstück einer Kernspaltung (1); Spaltungen in einer Generation der Kettenreaktion (2)
//   mittel    — Massendefekt einer Fusion (5); Energie aus verschmolzenem Wasserstoff (5)
//   schwierig — Masse aus der freigesetzten Energie, mit Probe (1); alle Spaltungen einer Kettenreaktion zählen (2)
//   komplex   — Abklingzeit radioaktiven Abfalls, mit Probe (3); Uranverbrauch eines Reaktors, mit Probe (1 und 3)
// Jeder Pflichtabschnitt hat damit zwei Aufgaben; die optionalen Abschnitte 4 und 6 haben keine.
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen. Massen in u wie auf der Seite.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { nuklid, zehner, SYMBOL } from "./gemeinsam.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];

// ---------- E1: das fehlende Bruchstück ----------

// Spaltungen von Uran-235: erstes Bruchstück [Name, Z, A], zweites [Name, Z, A], Zahl der freien Neutronen.
const SPALTUNGEN = [[["Barium", 56, 141], ["Krypton", 36, 92], 3], [["Barium", 56, 144], ["Krypton", 36, 89], 3], [["Xenon", 54, 140], ["Strontium", 38, 94], 2],
  [["Cäsium", 55, 137], ["Rubidium", 37, 96], 3], [["Tellur", 52, 134], ["Zirconium", 40, 100], 2], [["Xenon", 54, 144], ["Strontium", 38, 90], 2], [["Iod", 53, 131], ["Yttrium", 39, 102], 3]];
const E1_KANDIDATEN = SPALTUNGEN.map(([b1, b2, k]) => ({ b1, b2, k }));
function e1Fehler({ b1, k }) {
  return [
    [235 - b1[2] - k, "Das eingefangene Neutron fehlt: Links stehen 235 + 1 = 236 Nukleonen."],
    [236 - b1[2], "Die freigesetzten Neutronen fehlen: Auch sie tragen je eine Massenzahl 1."],
    [236 - b1[2] - 1, `Es werden ${k} Neutronen frei, nicht eines — jedes zählt mit der Massenzahl 1.`],
  ];
}
const E1 = {
  schwierigkeit: "einfach",
  titel: "Das zweite Bruchstück",
  abschnitt: "sec-spaltung",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN, (k) => werteVon(236 - k.b1[2] - k.k, e1Fehler(k)), 0.5);
    const { b1, b2 } = k, A2 = 236 - b1[2] - k.k;
    return {
      promptHtml: `Ein Kern Uran-235 fängt ein Neutron ein und spaltet sich in ${b1[0]}-${b1[2]}, ein zweites Bruchstück und ${k.k} Neutronen. Welche Massenzahl hat das zweite Bruchstück?`,
      correct: A2, tolerance: 0.01,
      hinweis: hinweisAus(e1Fehler(k), 0.01),
      tipps: ["Die Massenzahlen müssen links und rechts dieselbe Summe ergeben.", `Links: 235 + 1. Rechts: ${b1[2]} + A + ${k.k} · 1.`],
      musterloesungHtml: `${nuklid(235, 92, "U")} + ${nuklid(1, 0, "n")} → ${nuklid(b1[2], b1[1], SYMBOL[b1[1]])} + ${nuklid("A", 92 - b1[1], SYMBOL[92 - b1[1]])} + ${k.k} ${nuklid(1, 0, "n")}<br>oben: 235 + 1 = ${b1[2]} + A + ${k.k} → A = 236 − ${b1[2]} − ${k.k} = <strong>${A2}</strong> (${b2[0]}-${A2}, Ordnungszahl 92 − ${b1[1]} = ${92 - b1[1]})`,
    };
  },
};

// ---------- E2: Spaltungen in einer Generation ----------

function e2Fehler({ n, w, g }) {
  return [
    [n * w * g, `Linear gerechnet: Es kommen nicht in jeder Generation gleich viele Spaltungen dazu — jede hat ${w}-mal so viele wie die vorige.`],
    [n * w ** (g - 1), `Eine Generation zu wenig: Von Generation 0 bis Generation ${g} wird ${g}-mal mit ${w} malgenommen.`],
    [n * w ** (g + 1), `Eine Generation zu viel: Von Generation 0 bis Generation ${g} wird ${g}-mal mit ${w} malgenommen.`],
    [n === 1 ? NaN : w ** g, `Am Anfang steht nicht eine Spaltung, es sind ${n}: ${w}<sup>${g}</sup> noch mit ${n} malnehmen.`],
  ];
}
const E2_KANDIDATEN = spaeter(() => [1, 2, 4, 5, 10, 20].flatMap((n) => [2, 3].flatMap((w) => [3, 4, 5, 6].map((g) => ({ n, w, g })))));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Spaltungen in einer Generation",
  abschnitt: "sec-kettenreaktion",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.n * k.w ** k.g, e2Fehler(k)), 0.5);
    const { n, w, g } = k, reihe = Array.from({ length: g + 1 }, (_, i) => num(n * w ** i)).join(" → ");
    return {
      promptHtml: `Eine Kettenreaktion beginnt in Generation 0 mit ${n === 1 ? "1 Spaltung" : `${n} Spaltungen`}. Jede Spaltung löst ${w} weitere aus. Wie viele Spaltungen finden in Generation ${g} statt?`,
      correct: n * w ** g, tolerance: 0.01,
      hinweis: hinweisAus(e2Fehler(k), 0.01),
      tipps: [`Generation 1 hat ${w}-mal so viele Spaltungen wie Generation 0, Generation 2 wieder ${w}-mal so viele …`, `Nimm ${g}-mal mit ${w} mal.`],
      musterloesungHtml: `${reihe}<br>${n === 1 ? "" : `${n} · `}${w}<sup>${g}</sup> = ${n === 1 ? "" : `${n} · ${num(w ** g)} = `}<strong>${num(n * w ** g)}</strong> Spaltungen in Generation ${g}`,
    };
  },
};

// ---------- M1: Massendefekt einer Fusion ----------

const MASSEN = { D: ["Deuterium", 2.014102], T: ["Tritium", 3.016049], He3: ["Helium-3", 3.016029], He4: ["Helium-4", 4.002602], n: ["Neutron", 1.008665], H: ["Wasserstoff-1", 1.007825], Li7: ["Lithium-7", 7.016003] };
// Echte Reaktionen leichter Kerne: die beiden Zweige von D + D, der letzte Schritt in der Sonne (He-3 + He-3) und Lithium-7 mit
// einem Proton, die erste künstliche Kernumwandlung mit beschleunigten Teilchen (1932).
const FUSIONEN = [[["D", "T"], ["He4", "n"]], [["D", "D"], ["He3", "n"]], [["D", "D"], ["T", "H"]], [["D", "He3"], ["He4", "H"]], [["T", "T"], ["He4", "n", "n"]],
  [["He3", "He3"], ["He4", "H", "H"]], [["Li7", "H"], ["He4", "He4"]]];
const M1_KANDIDATEN = FUSIONEN.map(([vor, nach]) => ({ vor, nach }));
const summe = (l) => l.reduce((a, x) => a + MASSEN[x][1], 0);
const r6 = (x) => Math.round(x * 1e6) / 1e6;
function m1Fehler({ vor, nach }) {
  return [
    [r6(summe(vor) - summe(nach.slice(0, -1))), `Das letzte Teilchen nachher (${MASSEN[nach[nach.length - 1]][0]}) fehlt: Alle Teilchen nachher zählen mit.`],
    [r6(summe(nach) - summe(vor)), "Umgekehrt: Vorher ist die Masse größer, Δm = vorher − nachher."],
    [r6(summe(vor) + summe(nach)), "Addiert statt subtrahiert: Δm ist der Unterschied der Massen."],
  ];
}
const lesbar = (l) => l.map((x) => `${MASSEN[x][0]} (${num(MASSEN[x][1], 6)} u)`).join(" + ");
const M1 = {
  schwierigkeit: "mittel",
  titel: "Massendefekt einer Fusion",
  abschnitt: "sec-fusion",
  generate() {
    const k = pick(M1_KANDIDATEN), { vor, nach } = k, dm = r6(summe(vor) - summe(nach));
    return {
      promptHtml: `Bei einer Kernfusion reagieren ${lesbar(vor)} zu ${lesbar(nach)}. Wie groß ist der Massendefekt (in u)?`,
      correct: dm, tolerance: 0.0000051,
      hinweis: hinweisAus(m1Fehler(k), 0.0000051),
      tipps: ["Massendefekt = Masse vorher − Masse nachher.", "Zähle alle Teilchen auf jeder Seite zusammen, auch Neutronen."],
      musterloesungHtml: `vorher: ${vor.map((x) => num(MASSEN[x][1], 6)).join(" u + ")} u = ${num(summe(vor), 6)} u<br>nachher: ${nach.map((x) => num(MASSEN[x][1], 6)).join(" u + ")} u = ${num(summe(nach), 6)} u<br>Δm = ${num(summe(vor), 6)} u − ${num(summe(nach), 6)} u = <strong>${num(dm, 6)} u</strong>`,
    };
  },
};

// ---------- M2: Energie aus verschmolzenem Wasserstoff ----------

// In der Sonne werden 0,7 % der Masse zu Energie: Aus 1 mg Wasserstoff werden 0,007 mg = 7 · 10⁻⁹ kg, das sind 6,3 · 10⁸ J.
// Gefragt ist in Millionen J, dann geht die Rechnung ohne Zehnerpotenz im Eingabefeld auf.
const jeMg = 0.007 * 1e-6 * 9e16 / 1e6;   // Millionen J je mg Wasserstoff: 630
function m2Fehler({ m }) {
  const E = m * jeMg;
  return [
    [E * 100, "0,7 % sind 0,007, nicht 0,7: Durch 100 teilen."],
    [E / 0.007, "Nicht die ganze Masse wird zu Energie, nur 0,7 % davon."],
    [E * 1000, "Milligramm in Kilogramm: 1 mg = 0,000001 kg = 10<sup>−6</sup> kg, nicht 10<sup>−3</sup> kg."],
    [m * 0.007 * 1e-6 * 3e8, "c steht in E = Δm · c² im Quadrat: mit 9 · 10<sup>16</sup> m²/s² malnehmen, nicht mit 3 · 10<sup>8</sup> m/s."],
    [E * 1e6, "Das ist die Energie in Joule. Gefragt ist sie in Millionen Joule: durch 1.000.000 teilen."],
  ];
}
const M2_KANDIDATEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50].map((m) => ({ m }));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Energie aus Wasserstoff",
  abschnitt: "sec-fusion",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN, (k) => werteVon(k.m * jeMg, m2Fehler(k)), 0.02);
    const { m } = k, E = Math.round(m * jeMg), dmMg = m * 0.007;
    return {
      promptHtml: `Im Inneren der Sonne verschmelzen ${m} mg Wasserstoff zu Helium. Dabei werden 0,7 % der Masse zu Energie. Wie viel Energie (in Millionen J) wird frei? Rechne mit c = 3 · 10<sup>8</sup> m/s.`,
      correct: E, tolerance: 0.51,
      hinweis: (roh, w) => (m2Fehler(k).find(([x]) => Number.isFinite(w) && Math.abs(w - x) <= Math.max(1e-9, Math.abs(x) * 1e-3)) || [0, ""])[1],
      tipps: ["Erst der Massendefekt: Δm = m · 0,007, dann in Kilogramm umrechnen (1 mg = 10<sup>−6</sup> kg).", "E = Δm · c² mit c² = 9 · 10<sup>16</sup> m²/s². Eine Million J sind 10<sup>6</sup> J."],
      musterloesungHtml: `Δm = ${m} mg · 0,007 = ${num(dmMg, 3)} mg = ${zehner(dmMg * 1e-6, 2)} kg<br>E = Δm · c² = ${zehner(dmMg * 1e-6, 2)} kg · 9 · 10<sup>16</sup> m²/s² = ${zehner(E * 1e6, 3)} J = <strong>${num(E)} Millionen J</strong>`,
    };
  },
};

// ---------- S1: Masse aus Energie ----------

const C2 = 9e16;
function s1Fehler({ E }) {
  return [
    [(E / 3e8) * 1000, "c steht in E = Δm · c² im Quadrat: durch 9 · 10<sup>16</sup> m²/s² teilen, nicht durch 3 · 10<sup>8</sup> m/s."],
    [E / C2, "Das ist die Masse in Kilogramm. Gefragt ist sie in Gramm: mal 1000."],
    [(E / (3e5 * 3e5)) * 1000, "c muss in m/s stehen: 300.000 km/s = 3 · 10<sup>8</sup> m/s."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const q of [1.8, 2.7, 3.6, 4.5, 5.4, 6.3, 7.2, 8.1, 9]) for (const p of [13, 14, 15, 16]) l.push({ q, p, E: q * 10 ** p });
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie viel Masse wurde zu Energie?",
  abschnitt: "sec-spaltung",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon((k.E / C2) * 1000, s1Fehler(k)).map((x) => Math.log10(x)), 0.01);
    const { E } = k, dmKg = E / C2, dmG = dmKg * 1000;
    return {
      promptHtml: `In einem Kernreaktor setzen Kernspaltungen die Energie E = ${zehner(E, 1)} J frei. Wie viel Masse (in g) ist dabei zu Energie geworden? Rechne mit c = 3 · 10<sup>8</sup> m/s.`,
      correct: r2(dmG), tolerance: Math.max(TOL, dmG * 1e-6),
      hinweis: (roh, w) => (s1Fehler(k).find(([x]) => Number.isFinite(w) && Math.abs(w - x) <= Math.max(TOL, Math.abs(x) * 1e-6)) || [0, ""])[1],
      tipps: ["E = Δm · c², also Δm = E : c².", "c² = (3 · 10<sup>8</sup> m/s)² = 9 · 10<sup>16</sup> m²/s². Das Ergebnis ist in kg — dann in g umrechnen."],
      musterloesungHtml: `Δm = E : c² = ${zehner(E, 1)} J : (9 · 10<sup>16</sup> m²/s²) = ${zehner(dmKg, 2)} kg = <strong>${zwei(dmG)} g</strong><br>Probe: ${zehner(dmKg, 2)} kg · 9 · 10<sup>16</sup> m²/s² = ${zehner(dmKg * C2, 1)} J ✓`,
    };
  },
};

// ---------- S2: Spaltungen einer Kettenreaktion ----------

function s2Fehler({ w, g }) {
  const gesamt = (w ** (g + 1) - 1) / (w - 1);
  return [
    [w ** g, `Das sind nur die Spaltungen der Generation ${g}. Gefragt sind alle Generationen von 0 bis ${g} zusammen.`],
    [gesamt - w ** g, `Die Generation ${g} fehlt: Von 0 bis ${g} sind es ${g + 1} Generationen.`],
    [gesamt + w ** (g + 1), `Eine Generation zu viel: Die Generation ${g + 1} gehört nicht mehr dazu.`],
    [1 + w * g, "Linear gezählt: In jeder Generation kommen nicht w Spaltungen dazu — jede Spaltung löst w neue aus."],
  ];
}
const S2_KANDIDATEN = [2, 3].flatMap((w) => [3, 4, 5, 6, 7].map((g) => ({ w, g })));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie viele Spaltungen?",
  abschnitt: "sec-kettenreaktion",
  generate() {
    const k = ohneKollision(S2_KANDIDATEN, (k) => werteVon((k.w ** (k.g + 1) - 1) / (k.w - 1), s2Fehler(k)), 0.5);
    const { w, g } = k, gen = Array.from({ length: g + 1 }, (_, i) => w ** i), gesamt = gen.reduce((a, b) => a + b, 0);
    return {
      promptHtml: `Eine Kettenreaktion beginnt mit einer einzigen Spaltung (Generation 0). Jede Spaltung löst ${w} weitere aus. Wie viele Spaltungen finden in den Generationen 0 bis ${g} insgesamt statt?`,
      correct: gesamt, tolerance: 0.01,
      hinweis: hinweisAus(s2Fehler(k), 0.01),
      tipps: [`In Generation i finden ${w}<sup>i</sup> Spaltungen statt.`, `Zähle die Generationen 0, 1, …, ${g} zusammen.`],
      musterloesungHtml: `${gen.map((x, i) => `${w}<sup>${i}</sup>`).join(" + ")} = ${gen.map((x) => num(x)).join(" + ")} = <strong>${num(gesamt)}</strong> Spaltungen`,
    };
  },
};

// ---------- K1: Abklingzeit ----------

const K1_NUKLIDE = [["Iod-131", 8, "d", "Tage"], ["Strontium-90", 28.8, "a", "Jahre"], ["Cäsium-137", 30, "a", "Jahre"], ["Plutonium-239", 24110, "a", "Jahre"]];
function k1Fehler({ T, A0, A, k }) {
  return [
    [(T * A0) / A / 2, `Nicht linear: Die Aktivität wird in jeder Halbwertszeit halbiert. ${num(A0)} : ${num(A)} = ${num(A0 / A)} = 2<sup>${k}</sup> — das sind ${k} Halbwertszeiten.`],
    [(k + 1) * T, "Eine Halbwertszeit zu viel: Zähle, wie oft man halbieren muss, nicht wie viele Werte man aufschreibt."],
    [(k * T) / 2, "Halbiert wird die Aktivität, nicht die Zeit: Jede Halbwertszeit dauert die volle Zeit T."],
  ];
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [name, T, einheit, wort] of K1_NUKLIDE) for (const A of [1000, 2000, 5000, 10000, 25000]) for (const k of [3, 4, 5, 6, 7, 8]) if (glatt(k * T, 1)) l.push({ name, T, einheit, wort, A, A0: A * 2 ** k, k });
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Wie lange muss der Abfall lagern?",
  abschnitt: "sec-kraftwerk",
  generate() {
    const k = ohneKollision(K1_KANDIDATEN(), (k) => werteVon(k.k * k.T, k1Fehler(k)), 0.5);
    const { name, T, einheit, wort, A0, A } = k, t = k.k * T;
    return {
      promptHtml: `Eine Probe aus radioaktivem Abfall enthält ${name} (Halbwertszeit ${num(T, 1)} ${einheit}) und hat die Aktivität ${num(A0)} Bq. Nach welcher Zeit (in ${einheit}, also in ${wort}n) ist ihre Aktivität auf ${num(A)} Bq gesunken?`,
      correct: t, tolerance: 0.051,
      hinweis: hinweisAus(k1Fehler(k), 0.051),
      tipps: [`Wie oft muss man ${num(A0)} Bq halbieren, bis ${num(A)} Bq übrig sind?`, "Zeit = Zahl der Halbwertszeiten · Halbwertszeit."],
      musterloesungHtml: `${num(A0)} Bq : ${num(A)} Bq = ${num(A0 / A)} = 2<sup>${k.k}</sup>: k = ${k.k} Halbwertszeiten<br>t = ${k.k} · ${num(T, 1)} ${einheit} = <strong>${num(t, 1)} ${einheit}</strong><br>Probe: ${num(A0)} Bq · (½)<sup>${k.k}</sup> = ${num(A)} Bq ✓`,
    };
  },
};

// ---------- K2: Uranverbrauch eines Reaktors ----------

// Gerechnet wird mit 0,08 % (auf der Seite „knapp 0,08 %“): Dann geht alles auf — je Milliarde Joule in jeder Sekunde und je
// Tag 1,2 kg. Das trifft die Größe eines wirklichen Reaktors (rund 3 bis 4 Milliarden Joule je Sekunde, gut 3 kg am Tag).
const TAG = 86400;
function k2Fehler({ P, t }) {
  const m = (P * 1e9 * t * TAG) / 9e16 / 0.0008;
  return [
    [m * 0.0008, "Das ist der Massendefekt. Er ist nur 0,08 % des gespaltenen Urans: noch durch 0,0008 teilen."],
    [m / 60, "Die Zeit gehört in Sekunden: 1 d = 24 · 60 · 60 s = 86.400 s, nicht 24 · 60."],
    [m * 1000, "Das ist die Masse in Gramm. Gefragt ist sie in Kilogramm."],
    [m / 100, "0,08 % sind 0,0008, nicht 0,08."],
    [t === 1 ? NaN : m / t, `Das reicht für einen Tag. Gefragt ist nach ${t} Tagen.`],
  ];
}
const K2_KANDIDATEN = spaeter(() => [1, 1.5, 2, 2.5, 3, 3.5, 4].flatMap((P) => [1, 2, 5, 7, 10, 30].map((t) => ({ P, t }))));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie viel Uran verbraucht der Reaktor?",
  abschnitt: ["sec-spaltung", "sec-kraftwerk"],
  generate() {
    const soll = ({ P, t }) => 1.2 * P * t;
    const k = ohneKollision(K2_KANDIDATEN(), (k) => werteVon(soll(k), k2Fehler(k)).map((x) => Math.log10(x)), 0.004);
    const { P, t } = k, E = P * 1e9 * t * TAG, dm = E / 9e16, m = soll(k);
    return {
      promptHtml: `In einem Kernreaktor setzen die Spaltungen in jeder Sekunde ${zehner(P * 1e9, 1)} J frei. Wie viel Uran-235 (in kg) wird in ${t === 1 ? "1 Tag" : `${t} Tagen`} gespalten? 0,08 % seiner Masse werden zu Energie; rechne mit c = 3 · 10<sup>8</sup> m/s.`,
      correct: Math.round(m * 100) / 100, tolerance: TOL,
      hinweis: (roh, w) => (k2Fehler(k).find(([x]) => Number.isFinite(w) && Math.abs(w - x) <= Math.abs(x) * 2e-3) || [0, ""])[1],
      tipps: ["Erst die Energie: Energie je Sekunde mal Zeit in Sekunden (1 d = 86.400 s).", "Δm = E : c². Das sind 0,08 % der gespaltenen Masse: Uran = Δm : 0,0008."],
      musterloesungHtml: `E = ${zehner(P * 1e9, 1)} J/s · ${t === 1 ? "" : `${t} · `}86.400 s = ${zehner(E, 4)} J<br>Δm = E : c² = ${zehner(E, 4)} J : (9 · 10<sup>16</sup> m²/s²) = ${zehner(dm, 3)} kg<br>Uran: ${zehner(dm, 3)} kg : 0,0008 = <strong>${num(m, 2)} kg</strong><br>Probe: ${num(m, 2)} kg · 0,0008 · 9 · 10<sup>16</sup> m²/s² = ${zehner(m * 0.0008 * 9e16, 4)} J ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
