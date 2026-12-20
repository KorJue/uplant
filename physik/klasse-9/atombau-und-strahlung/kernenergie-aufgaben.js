// Die acht Übungsaufgaben zu „Nutzen und Gefahren der Kernenergie“ — zwei je Stufe:
//   einfach   — Äquivalenzdosis aus Energie, Masse und Strahlungsart (1); fehlendes Bruchstück einer Kernspaltung (4)
//   mittel    — zusätzliche Krebsfälle aus Dosis und Risiko je Sievert (2); Massendefekt einer Fusion (8)
//   schwierig — Masse aus der freigesetzten Energie, mit Probe (4); Spaltungen einer Kettenreaktion zählen (5)
//   komplex   — Abklingzeit radioaktiven Abfalls, mit Probe (6); höchste Aufenthaltsdauer am Präparat (3)
// Jeder Pflichtabschnitt hat damit eine Aufgabe; das Abstandsgesetz steckt in der Aufenthaltsdauer. Die optionalen
// Abschnitte 7 und 9 haben keine.
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen. Massen in u wie auf der Seite.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch, nuklid, zehner, SYMBOL } from "./gemeinsam.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];

// ---------- E1: Äquivalenzdosis ----------

const ARTEN = [["α", 20], ["β", 1], ["γ", 1]];
function e1Fehler({ E, m, w }) {
  return [
    [w === 20 ? E / m : NaN, "Das ist die Energiedosis D in mGy. Bei α-Strahlung zählt sie 20-fach: H = 20 · D."],
    [w === 1 ? (20 * E) / m : NaN, "Der Faktor 20 gilt nur für α-Strahlung. Für β- und γ-Strahlung ist w<sub>R</sub> = 1, also H = D."],
    [(w * m) / E, "Umgekehrt geteilt: D = E : m, die Energie je Kilogramm."],
    [w * E * m, "Mit der Masse malgenommen: Die Energiedosis ist die Energie je Kilogramm, D = E : m."],
    [w === 20 ? E / m / 20 : NaN, "Durch 20 geteilt: Der Wichtungsfaktor wird malgenommen, H = w<sub>R</sub> · D."],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [art, w] of ARTEN) for (const E of [2, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 50, 60]) for (const m of [10, 20, 25, 40, 50, 80]) {
    if (glatt((w * E) / m, 2)) l.push({ art, w, E, m });
  }
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wie groß ist die Äquivalenzdosis?",
  abschnitt: "sec-dosis",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon((k.w * k.E) / k.m, e1Fehler(k)), 0.02);
    const { art, w, E, m } = k, D = E / m, H = w * D;
    return {
      promptHtml: `Ein Körperteil mit der Masse ${m} kg nimmt durch ${art}-Strahlung die Energie ${E} mJ auf. Wie groß ist die Äquivalenzdosis (in mSv)?`,
      correct: r2(H), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(k)),
      tipps: ["Erst die Energiedosis: D = E : m, in mJ/kg = mGy.", `Dann H = w<sub>R</sub> · D mit w<sub>R</sub> = ${w} für ${art}-Strahlung.`],
      musterloesungHtml: `D = ${E} mJ : ${m} kg = ${num(D, 4)} mGy<br>H = w<sub>R</sub> · D = ${w} · ${num(D, 4)} mGy = <strong>${zwei(H)} mSv</strong>`,
    };
  },
};

// ---------- E2: das fehlende Bruchstück ----------

// Spaltungen von Uran-235: erstes Bruchstück [Name, Z, A], zweites [Name, Z, A], Zahl der freien Neutronen.
const SPALTUNGEN = [[["Barium", 56, 141], ["Krypton", 36, 92], 3], [["Barium", 56, 144], ["Krypton", 36, 89], 3], [["Xenon", 54, 140], ["Strontium", 38, 94], 2],
  [["Cäsium", 55, 137], ["Rubidium", 37, 96], 3], [["Tellur", 52, 134], ["Zirconium", 40, 100], 2], [["Xenon", 54, 144], ["Strontium", 38, 90], 2], [["Iod", 53, 131], ["Yttrium", 39, 102], 3]];
const E2_KANDIDATEN = SPALTUNGEN.map(([b1, b2, k]) => ({ b1, b2, k }));
function e2Fehler({ b1, k }) {
  return [
    [235 - b1[2] - k, "Das eingefangene Neutron fehlt: Links stehen 235 + 1 = 236 Nukleonen."],
    [236 - b1[2], "Die freigesetzten Neutronen fehlen: Auch sie tragen je eine Massenzahl 1."],
    [236 - b1[2] - 1, `Es werden ${k} Neutronen frei, nicht eines — jedes zählt mit der Massenzahl 1.`],
  ];
}
const E2 = {
  schwierigkeit: "einfach",
  titel: "Das zweite Bruchstück",
  abschnitt: "sec-spaltung",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN, (k) => werteVon(236 - k.b1[2] - k.k, e2Fehler(k)), 0.5);
    const { b1, b2 } = k, A2 = 236 - b1[2] - k.k;
    return {
      promptHtml: `Ein Kern Uran-235 fängt ein Neutron ein und spaltet sich in ${b1[0]}-${b1[2]}, ein zweites Bruchstück und ${k.k} Neutronen. Welche Massenzahl hat das zweite Bruchstück?`,
      correct: A2, tolerance: 0.01,
      hinweis: hinweisAus(e2Fehler(k), 0.01),
      tipps: ["Die Massenzahlen müssen links und rechts dieselbe Summe ergeben.", `Links: 235 + 1. Rechts: ${b1[2]} + A + ${k.k} · 1.`],
      musterloesungHtml: `${nuklid(235, 92, "U")} + ${nuklid(1, 0, "n")} → ${nuklid(b1[2], b1[1], SYMBOL[b1[1]])} + ${nuklid("A", 92 - b1[1], SYMBOL[92 - b1[1]])} + ${k.k} ${nuklid(1, 0, "n")}<br>oben: 235 + 1 = ${b1[2]} + A + ${k.k} → A = 236 − ${b1[2]} − ${k.k} = <strong>${A2}</strong> (${b2[0]}-${A2}, Ordnungszahl 92 − ${b1[1]} = ${92 - b1[1]})`,
    };
  },
};

// ---------- M1: zusätzliche Krebsfälle ----------

function m1Fehler({ N, H }) {
  return [
    [N * 0.05 * H, "Die Dosis steht in mSv. Das Risiko gilt je Sievert: erst umrechnen, 1 mSv = 0,001 Sv."],
    [(N * 5 * H) / 1000, "5 % sind 0,05, nicht 5 — sonst kämen mehr Fälle heraus, als Menschen da sind."],
    [(5 * H) / 1000, "Das ist das zusätzliche Risiko je Person in Prozent. Gefragt ist, wie viele von den Menschen es im Mittel trifft."],
    [(N * 0.05 * H) / 1e6, "Zweimal umgerechnet: 1 mSv = 0,001 Sv, nicht 0,000001 Sv."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const N of [1000, 2000, 4000, 5000, 10000, 20000, 40000, 50000, 100000]) for (const H of [2, 4, 5, 10, 20, 40, 50, 100, 200]) {
    const f = (N * 0.05 * H) / 1000;
    if (glatt(f, 1) && f >= 0.5) l.push({ N, H });
  }
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie viele zusätzliche Krebsfälle?",
  abschnitt: "sec-schaeden",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon((k.N * 0.05 * k.H) / 1000, m1Fehler(k)), 0.11);
    const { N, H } = k, sv = H / 1000, f = N * 0.05 * sv;
    return {
      promptHtml: `${num(N)} Menschen nehmen je die Äquivalenzdosis ${H} mSv zusätzlich auf. Das Risiko, später an Krebs zu sterben, steigt um 5 % je Sievert. Wie viele zusätzliche Krebstodesfälle erwartet man unter ihnen im Mittel?`,
      correct: f, tolerance: 0.051,
      hinweis: hinweisAus(m1Fehler(k), 0.051),
      tipps: [`Die Dosis in Sievert: ${H} mSv = ${num(sv, 3)} Sv.`, "Zusätzliches Risiko je Person = 5 % · H in Sv; dann mit der Zahl der Menschen malnehmen."],
      musterloesungHtml: `H = ${H} mSv = ${num(sv, 3)} Sv; Risiko je Person: 0,05 · ${num(sv, 3)} = ${num(0.05 * sv, 5)} = ${num(5 * sv, 3)} %<br>Fälle: ${num(N)} · ${num(0.05 * sv, 5)} = <strong>${num(f, 1)}</strong><br>Frühschäden gibt es bei ${H} mSv nicht — die Dosis liegt unter etwa 500 mSv.`,
    };
  },
};

// ---------- M2: Massendefekt einer Fusion ----------

const MASSEN = { D: ["Deuterium", 2.014102], T: ["Tritium", 3.016049], He3: ["Helium-3", 3.016029], He4: ["Helium-4", 4.002602], n: ["Neutron", 1.008665], H: ["Wasserstoff-1", 1.007825], Li7: ["Lithium-7", 7.016003] };
// Echte Reaktionen leichter Kerne: die beiden Zweige von D + D, der letzte Schritt in der Sonne (He-3 + He-3) und Lithium-7 mit
// einem Proton, die erste künstliche Kernumwandlung mit beschleunigten Teilchen (1932).
const FUSIONEN = [[["D", "T"], ["He4", "n"]], [["D", "D"], ["He3", "n"]], [["D", "D"], ["T", "H"]], [["D", "He3"], ["He4", "H"]], [["T", "T"], ["He4", "n", "n"]],
  [["He3", "He3"], ["He4", "H", "H"]], [["Li7", "H"], ["He4", "He4"]]];
const M2_KANDIDATEN = FUSIONEN.map(([vor, nach]) => ({ vor, nach }));
const summe = (l) => l.reduce((a, x) => a + MASSEN[x][1], 0);
const r6 = (x) => Math.round(x * 1e6) / 1e6;
function m2Fehler({ vor, nach }) {
  return [
    [r6(summe(vor) - summe(nach.slice(0, -1))), `Das letzte Teilchen nachher (${MASSEN[nach[nach.length - 1]][0]}) fehlt: Alle Teilchen nachher zählen mit.`],
    [r6(summe(nach) - summe(vor)), "Umgekehrt: Vorher ist die Masse größer, Δm = vorher − nachher."],
    [r6(summe(vor) + summe(nach)), "Addiert statt subtrahiert: Δm ist der Unterschied der Massen."],
  ];
}
const lesbar = (l) => l.map((x) => `${MASSEN[x][0]} (${num(MASSEN[x][1], 6)} u)`).join(" + ");
const M2 = {
  schwierigkeit: "mittel",
  titel: "Massendefekt einer Fusion",
  abschnitt: "sec-fusion",
  generate() {
    const k = pick(M2_KANDIDATEN), { vor, nach } = k, dm = r6(summe(vor) - summe(nach));
    return {
      promptHtml: `Bei einer Kernfusion reagieren ${lesbar(vor)} zu ${lesbar(nach)}. Wie groß ist der Massendefekt (in u)?`,
      correct: dm, tolerance: 0.0000051,
      hinweis: hinweisAus(m2Fehler(k), 0.0000051),
      tipps: ["Massendefekt = Masse vorher − Masse nachher.", "Zähle alle Teilchen auf jeder Seite zusammen, auch Neutronen."],
      musterloesungHtml: `vorher: ${vor.map((x) => num(MASSEN[x][1], 6)).join(" u + ")} u = ${num(summe(vor), 6)} u<br>nachher: ${nach.map((x) => num(MASSEN[x][1], 6)).join(" u + ")} u = ${num(summe(nach), 6)} u<br>Δm = ${num(summe(vor), 6)} u − ${num(summe(nach), 6)} u = <strong>${num(dm, 6)} u</strong>`,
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

// ---------- K2: höchste Aufenthaltsdauer ----------

function k2Fehler({ R1, d, n, D }) {
  const mit = (R1 / (d * d)) / 2 ** n;
  return [
    [d === 1 ? NaN : (D / ((R1 / d) / 2 ** n)) * 60, "Der Abstand wirkt im Quadrat: Die Dosisleistung in d ist die in 1 m mal (1 m : d)²."],
    [n === 0 ? NaN : (D / (R1 / (d * d))) * 60, "Die Bleiplatten fehlen: Jede halbiert die Dosisleistung."],
    [D / mit, "Das ist die Zeit in Stunden. Gefragt ist sie in Minuten: mal 60."],
    [d === 1 ? NaN : (D / (R1 / 2 ** n)) * 60, "Mit der Dosisleistung in 1 m gerechnet — im größeren Abstand ist sie kleiner."],
  ];
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const R1 of [20, 40, 80, 160]) for (const d of [1, 2, 4]) for (const n of [0, 1, 2]) for (const D of [5, 10, 20, 50]) {
    const t = (D / ((R1 / (d * d)) / 2 ** n)) * 60;
    if (glatt(t, 2) && t <= 2400) l.push({ R1, d, n, D });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie lange darf man bleiben?",
  abschnitt: "sec-strahlenschutz",
  generate() {
    const k = ohneKollision(K2_KANDIDATEN(), (k) => werteVon((k.D / ((k.R1 / (k.d * k.d)) / 2 ** k.n)) * 60, k2Fehler(k)), 0.02);
    const { R1, d, n, D } = k, dl = (R1 / (d * d)) / 2 ** n, t = (D / dl) * 60;
    const blei = n === 0 ? "ohne Abschirmung" : n === 1 ? "hinter 1 Bleiplatte, die die Dosisleistung halbiert" : `hinter ${n} Bleiplatten, von denen jede die Dosisleistung halbiert`;
    return {
      promptHtml: `Ein kleines γ-Präparat hat in 1 m Abstand die Dosisleistung ${R1} µSv/h. Caroline arbeitet in ${d} m Abstand ${blei}. Wie lange (in min) darf sie bleiben, wenn ihre Dosis höchstens ${D} µSv betragen soll?`,
      correct: r2(t), tolerance: TOL,
      hinweis: hinweisAus(k2Fehler(k)),
      tipps: ["Erst die Dosisleistung an ihrem Platz: · (1 m : d)², dann für jede Bleiplatte halbieren.", "Zeit = Dosis : Dosisleistung — in Stunden, dann in Minuten."],
      musterloesungHtml: `Dosisleistung: ${R1} µSv/h · (1 : ${d})²${n ? ` · (½)<sup>${n}</sup>` : ""} = ${num(dl, 4)} µSv/h<br>Zeit: ${D} µSv : ${num(dl, 4)} µSv/h = ${num(D / dl, 4)} h = <strong>${zwei(t)} min</strong><br>Probe: ${num(dl, 4)} µSv/h · ${num(D / dl, 4)} h = ${D} µSv ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
