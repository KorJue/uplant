// Die zwölf Übungsaufgaben zu „Atome und ihre Strahlung“ — drei je Stufe, die ersten beiden zu Atomkern, Messung und Zerfall
// (Abschnitte 2 bis 6), die dritte zu Dosis, Strahlenschäden und Strahlenschutz (7 bis 9):
//   einfach   — Neutronen aus Massen- und Ordnungszahl (2); Nettozählrate (3); Äquivalenzdosis aus Energie, Masse und
//               Strahlungsart (7)
//   mittel    — Restmenge nach k Halbwertszeiten (6); Tochterkern nach α- oder β-Zerfall (5); zusätzliche Krebsfälle aus Dosis
//               und Risiko je Sievert (8)
//   schwierig — Alter aus dem Restanteil, mit Probe (6); α- und β-Zerfälle einer Zerfallsreihe zählen (5); Abstand aus der
//               Dosisleistung, mit Probe (9)
//   komplex   — Zählrate eines zerfallenden Präparats mit Nullrate (3 und 6); Endkern nach zwei Zerfällen (2 und 5); höchste
//               Aufenthaltsdauer am Präparat, mit Probe (9)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen. Die Nuklide sind echte, mit ihren echten Zerfallsarten.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { SYMBOL, nuklid } from "./gemeinsam.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
const NAMEN = { 1: "Wasserstoff", 6: "Kohlenstoff", 7: "Stickstoff", 8: "Sauerstoff", 11: "Natrium", 13: "Aluminium", 19: "Kalium",
  26: "Eisen", 27: "Cobalt", 29: "Kupfer", 38: "Strontium", 47: "Silber", 53: "Iod", 55: "Cäsium", 79: "Gold", 82: "Blei", 83: "Bismut",
  84: "Polonium", 86: "Radon", 88: "Radium", 90: "Thorium", 91: "Protactinium", 92: "Uran", 93: "Neptunium", 94: "Plutonium" };
const nname = (z, a) => `${NAMEN[z]}-${a}`;

// ---------- E1: Neutronen im Kern ----------

const E1_KANDIDATEN = [[6, 14], [7, 15], [8, 18], [11, 23], [13, 27], [19, 40], [26, 56], [27, 60], [29, 63], [38, 90], [47, 107], [53, 131], [55, 137], [79, 197], [82, 208], [88, 226], [92, 235], [92, 238], [94, 239]].map(([z, a]) => ({ z, a }));
function e1Fehler({ z, a }) {
  return [
    [a + z, "Addiert statt subtrahiert: Die Massenzahl zählt Protonen und Neutronen zusammen, N = A − Z."],
    [a, "Das ist die Massenzahl — sie zählt alle Nukleonen, Protonen und Neutronen zusammen."],
    [z, "Das ist die Ordnungszahl: die Zahl der Protonen. Gefragt sind die Neutronen."],
  ];
}
const E1 = {
  schwierigkeit: "einfach",
  titel: "Neutronen im Kern",
  abschnitt: "sec-atomkern",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN, (k) => werteVon(k.a - k.z, e1Fehler(k)), 0.5);
    const { z, a } = k;
    return {
      promptHtml: `Der Atomkern von ${nname(z, a)} hat die Ordnungszahl ${z}. Wie viele Neutronen hat er?`,
      correct: a - z, tolerance: 0.01,
      hinweis: hinweisAus(e1Fehler(k), 0.01),
      tipps: ["Die Zahl hinter dem Namen ist die Massenzahl A: Protonen und Neutronen zusammen.", "N = A − Z"],
      musterloesungHtml: `${nuklid(a, z, SYMBOL[z])}: A = ${a}, Z = ${z}<br>N = A − Z = ${a} − ${z} = <strong>${a - z}</strong> Neutronen`,
    };
  },
};

// ---------- E2: Nettozählrate ----------

function e2Fehler({ N, t, R0 }) {
  return [
    [N / t, "Das ist die Zählrate mit der Nullrate. Vom Präparat kommt nur die Nettozählrate: Zählrate − Nullrate."],
    [N - R0, "Erst durch die Messzeit teilen: Die Nullrate ist eine Rate in Impulse/min, keine Zahl von Impulsen."],
    [(N - R0) / t, "Die Nullrate gehört von der Zählrate abgezogen, nicht von der Zahl der Impulse."],
    [N / t + R0, "Die Nullrate wird abgezogen, nicht addiert."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const t of [2, 3, 4, 5, 10]) for (const R0 of [18, 20, 22, 24, 25, 30]) for (let netto = 36; netto <= 600; netto += 6) l.push({ t, R0, N: (netto + R0) * t });
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Was kommt vom Präparat?",
  abschnitt: "sec-nachweis",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.N / k.t - k.R0, e2Fehler(k)), 0.02);
    const { N, t, R0 } = k, rate = N / t, netto = rate - R0;
    return {
      promptHtml: `Simone stellt ein Präparat vor das Zählrohr und zählt in ${t} min ${num(N)} Impulse. Die Nullrate beträgt ${R0} Impulse/min. Wie groß ist die Nettozählrate des Präparats (in Impulse/min)?`,
      correct: r2(netto), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(k)),
      tipps: ["Erst die Zählrate: Impulse durch Messzeit.", "Dann die Nullrate abziehen: Nettozählrate = Zählrate − Nullrate."],
      musterloesungHtml: `Zählrate = ${num(N)} : ${t} min = ${zwei(rate)} Impulse/min<br>Nettozählrate = ${zwei(rate)} − ${R0} = <strong>${zwei(netto)} Impulse/min</strong>`,
    };
  },
};

// ---------- E3: Äquivalenzdosis ----------

const ARTEN = [["α", 20], ["β", 1], ["γ", 1]];
function e3Fehler({ E, m, w }) {
  return [
    [w === 20 ? E / m : NaN, "Das ist die Energiedosis D in mGy. Bei α-Strahlung zählt sie 20-fach: H = 20 · D."],
    [w === 1 ? (20 * E) / m : NaN, "Der Faktor 20 gilt nur für α-Strahlung. Für β- und γ-Strahlung ist w<sub>R</sub> = 1, also H = D."],
    [(w * m) / E, "Umgekehrt geteilt: D = E : m, die Energie je Kilogramm."],
    [w * E * m, "Mit der Masse malgenommen: Die Energiedosis ist die Energie je Kilogramm, D = E : m."],
    [w === 20 ? E / m / 20 : NaN, "Durch 20 geteilt: Der Wichtungsfaktor wird malgenommen, H = w<sub>R</sub> · D."],
  ];
}
const E3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [art, w] of ARTEN) for (const E of [2, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 50, 60]) for (const m of [10, 20, 25, 40, 50, 80]) {
    if (glatt((w * E) / m, 2)) l.push({ art, w, E, m });
  }
  return l;
});
const E3 = {
  schwierigkeit: "einfach",
  titel: "Wie groß ist die Äquivalenzdosis?",
  abschnitt: "sec-dosis",
  generate() {
    const k = ohneKollision(E3_KANDIDATEN(), (k) => werteVon((k.w * k.E) / k.m, e3Fehler(k)), 0.02);
    const { art, w, E, m } = k, D = E / m, H = w * D;
    return {
      promptHtml: `Ein Körperteil mit der Masse ${m} kg nimmt durch ${art}-Strahlung die Energie ${E} mJ auf. Wie groß ist die Äquivalenzdosis (in mSv)?`,
      correct: r2(H), tolerance: TOL,
      hinweis: hinweisAus(e3Fehler(k)),
      tipps: ["Erst die Energiedosis: D = E : m, in mJ/kg = mGy.", `Dann H = w<sub>R</sub> · D mit w<sub>R</sub> = ${w} für ${art}-Strahlung.`],
      musterloesungHtml: `D = ${E} mJ : ${m} kg = ${num(D, 4)} mGy<br>H = w<sub>R</sub> · D = ${w} · ${num(D, 4)} mGy = <strong>${zwei(H)} mSv</strong>`,
    };
  },
};

// ---------- M1: Restmenge nach k Halbwertszeiten ----------

const HW = [["Iod-131", 8, "d", "Tage"], ["Radon-222", 3.8, "d", "Tage"], ["Cobalt-60", 5.3, "a", "Jahre"], ["Cäsium-137", 30, "a", "Jahre"], ["Kohlenstoff-14", 5730, "a", "Jahre"]];
function m1Fehler({ m0, k }) {
  return [
    [k === 2 ? NaN : m0 / (2 * k), `Durch 2 · ${k} geteilt statt ${k}-mal halbiert: Nach jeder Halbwertszeit halbiert sich, was noch da ist.`],
    [m0 / 2, "Nur einmal halbiert — es sind aber mehrere Halbwertszeiten vergangen."],
    [m0 - m0 / 2 ** k, "Das ist die zerfallene Menge. Gefragt ist, was noch nicht zerfallen ist."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [name, T, einheit] of HW) for (const m0 of [40, 60, 80, 120, 160, 200, 240, 320, 400, 480, 640, 800]) for (const k of [2, 3, 4, 5]) {
    if (glatt(m0 / 2 ** k, 2) && glatt(k * T, 1)) l.push({ name, T, einheit, m0, k });
  }
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie viel ist noch da?",
  abschnitt: "sec-halbwertszeit",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon(k.m0 / 2 ** k.k, m1Fehler(k)), 0.02);
    const { name, T, einheit, m0 } = k, t = k.k * T, rest = m0 / 2 ** k.k;
    return {
      promptHtml: `Ein Präparat enthält ${num(m0)} mg ${name} (Halbwertszeit ${num(T, 1)} ${einheit}). Wie viel ${name} (in mg) ist nach ${num(t, 1)} ${einheit} noch nicht zerfallen?`,
      correct: r2(rest), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(k)),
      tipps: [`Wie viele Halbwertszeiten sind ${num(t, 1)} ${einheit}? Teile durch ${num(T, 1)} ${einheit}.`, "Nach jeder Halbwertszeit ist noch die Hälfte da: Anfangsmenge · (½)<sup>k</sup>."],
      musterloesungHtml: `k = ${num(t, 1)} ${einheit} : ${num(T, 1)} ${einheit} = ${k.k} Halbwertszeiten<br>Rest = ${num(m0)} mg · (½)<sup>${k.k}</sup> = ${num(m0)} mg : ${2 ** k.k} = <strong>${zwei(rest)} mg</strong>`,
    };
  },
};

// ---------- M2: Tochterkern ----------

const ALPHA_STRAHLER = [[88, 226], [92, 238], [94, 239], [84, 210], [86, 222], [90, 230], [92, 234], [90, 232], [92, 235]];
const BETA_STRAHLER = [[6, 14], [38, 90], [55, 137], [53, 131], [27, 60], [82, 214], [83, 210], [19, 40], [1, 3], [90, 234]];
const M2_KANDIDATEN = [...ALPHA_STRAHLER.map(([z, a]) => ({ z, a, art: "alpha" })), ...BETA_STRAHLER.map(([z, a]) => ({ z, a, art: "beta" }))];
function m2Fehler({ z, a, art }) {
  return art === "alpha"
    ? { A: [[a - 2, "Ein α-Teilchen trägt 4 Nukleonen davon: 2 Protonen und 2 Neutronen. A sinkt um 4."], [a, "Beim α-Zerfall bleibt die Massenzahl nicht gleich — das α-Teilchen nimmt 4 Nukleonen mit."], [a + 4, "Die Massenzahl sinkt: Das α-Teilchen verlässt den Kern."]],
      Z: [[z + 2, "Die Ladung des Kerns sinkt: Das α-Teilchen nimmt 2 Protonen mit."], [z - 4, "Z zählt nur die Protonen: Es gehen 2, nicht 4."], [z, "Mit 2 Protonen weniger ist es ein anderes Element: Z sinkt um 2."]] }
    : { A: [[a - 1, "Das Elektron hat die Massenzahl 0: Beim β-Zerfall bleibt A gleich."], [a + 1, "Beim β-Zerfall bleibt A gleich — aus einem Neutron wird ein Proton, die Zahl der Nukleonen ändert sich nicht."]],
      Z: [[z - 1, "Umgekehrt: Ein Neutron wird zum Proton, Z steigt um 1."], [z, "Aus einem Neutron ist ein Proton geworden: Z steigt um 1, es ist ein anderes Element."]] };
}
const M2 = {
  schwierigkeit: "mittel",
  titel: "Der Tochterkern",
  abschnitt: "sec-nuklidkarte",
  generate() {
    const k = pick(M2_KANDIDATEN), { z, a, art } = k, alpha = art === "alpha";
    const A = alpha ? a - 4 : a, Z = alpha ? z - 2 : z + 1, f = m2Fehler(k);
    return {
      promptHtml: `${nname(z, a)} (Ordnungszahl ${z}) ist ein ${alpha ? "α" : "β"}-Strahler. Gib Massenzahl und Ordnungszahl des Tochterkerns an.`,
      felder: [
        { name: "Massenzahl A", soll: A, toleranz: 0.01, platzhalter: "A", hinweis: hinweisAus(f.A, 0.01) },
        { name: "Ordnungszahl Z", soll: Z, toleranz: 0.01, platzhalter: "Z", hinweis: hinweisAus(f.Z, 0.01) },
      ],
      tipps: [alpha ? "Ein α-Teilchen ist ein Heliumkern: Massenzahl 4, Ladung 2." : "Beim β-Zerfall wird im Kern ein Neutron zu einem Proton; das Elektron hat Massenzahl 0 und Ladung −1.", "Oben (Massenzahlen) und unten (Ladungen) muss die Gleichung aufgehen."],
      musterloesungHtml: `${nuklid(a, z, SYMBOL[z])} → ${nuklid(A, Z, SYMBOL[Z])} + ${alpha ? nuklid(4, 2, "He") : nuklid(0, "−1", "e")}<br>oben: ${a} = ${A} + ${alpha ? 4 : 0}, unten: ${z} = ${Z} + ${alpha ? 2 : "(−1)"}<br>Tochterkern: <strong>A = ${A}, Z = ${Z}</strong> (${SYMBOL[Z]})`,
    };
  },
};

// ---------- M3: zusätzliche Krebsfälle ----------

function m3Fehler({ N, H }) {
  return [
    [N * 0.05 * H, "Die Dosis steht in mSv. Das Risiko gilt je Sievert: erst umrechnen, 1 mSv = 0,001 Sv."],
    [(N * 5 * H) / 1000, "5 % sind 0,05, nicht 5 — sonst kämen mehr Fälle heraus, als Menschen da sind."],
    [(5 * H) / 1000, "Das ist das zusätzliche Risiko je Person in Prozent. Gefragt ist, wie viele von den Menschen es im Mittel trifft."],
    [(N * 0.05 * H) / 1e6, "Zweimal umgerechnet: 1 mSv = 0,001 Sv, nicht 0,000001 Sv."],
  ];
}
const M3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const N of [1000, 2000, 4000, 5000, 10000, 20000, 40000, 50000, 100000]) for (const H of [2, 4, 5, 10, 20, 40, 50, 100, 200]) {
    const f = (N * 0.05 * H) / 1000;
    if (glatt(f, 1) && f >= 0.5) l.push({ N, H });
  }
  return l;
});
const M3 = {
  schwierigkeit: "mittel",
  titel: "Wie viele zusätzliche Krebsfälle?",
  abschnitt: "sec-schaeden",
  generate() {
    const k = ohneKollision(M3_KANDIDATEN(), (k) => werteVon((k.N * 0.05 * k.H) / 1000, m3Fehler(k)), 0.11);
    const { N, H } = k, sv = H / 1000, f = N * 0.05 * sv;
    return {
      promptHtml: `${num(N)} Menschen nehmen je die Äquivalenzdosis ${H} mSv zusätzlich auf. Das Risiko, später an Krebs zu sterben, steigt um 5 % je Sievert. Wie viele zusätzliche Krebstodesfälle erwartet man unter ihnen im Mittel?`,
      correct: f, tolerance: 0.051,
      hinweis: hinweisAus(m3Fehler(k), 0.051),
      tipps: [`Die Dosis in Sievert: ${H} mSv = ${num(sv, 3)} Sv.`, "Zusätzliches Risiko je Person = 5 % · H in Sv; dann mit der Zahl der Menschen malnehmen."],
      musterloesungHtml: `H = ${H} mSv = ${num(sv, 3)} Sv; Risiko je Person: 0,05 · ${num(sv, 3)} = ${num(0.05 * sv, 5)} = ${num(5 * sv, 3)} %<br>Fälle: ${num(N)} · ${num(0.05 * sv, 5)} = <strong>${num(f, 1)}</strong><br>Frühschäden gibt es bei ${H} mSv nicht — die Dosis liegt unter etwa 500 mSv.`,
    };
  },
};

// ---------- S1: Alter aus dem Restanteil ----------

const S1_ART = [
  ["Kohlenstoff-14", 5730, "a", (p) => `In einem Holzstück aus einer Ausgrabung ist nur noch ${p} % des Kohlenstoff-14 vorhanden, den ein lebender Baum enthält (Halbwertszeit 5730 a). Wie alt ist das Holz (in a)?`],
  ["Cäsium-137", 30, "a", (p) => `Ein Präparat Cäsium-137 (Halbwertszeit 30 a) hat nur noch ${p} % seiner ursprünglichen Aktivität. Wie viele Jahre ist es alt?`],
  ["Iod-131", 8, "d", (p) => `Von einer Lieferung Iod-131 (Halbwertszeit 8 d) ist nur noch ${p} % übrig. Wie viele Tage ist die Lieferung alt?`],
  ["Radium-226", 1600, "a", (p) => `Eine Radiumprobe enthält nur noch ${p} % des Radium-226, das sie anfangs enthielt (Halbwertszeit 1600 a). Wie alt ist sie (in a)?`],
];
const ANTEILE = [[25, 2], [12.5, 3], [6.25, 4]];
function s1Fehler({ T, p, k }) {
  return [
    [T * (100 / p), `${num(p, 2)} % ist ein ${num(100 / p)}-tel — das sind nicht ${num(100 / p)} Halbwertszeiten: Jede halbiert den Rest, also (½)<sup>${k}</sup> = 1 : ${num(100 / p)}.`],
    [(T * (100 - p)) / 50, "Linear gerechnet: In jeder Halbwertszeit zerfällt nicht die Hälfte der Anfangsmenge, sondern die Hälfte dessen, was noch da ist."],
    [(k + 1) * T, "Einmal zu oft halbiert: Nach k Halbwertszeiten ist (½)<sup>k</sup> übrig, am Anfang (k = 0) alles."],
  ];
}
const S1_KANDIDATEN = S1_ART.flatMap(([name, T, einheit, satz]) => ANTEILE.map(([p, k]) => ({ name, T, einheit, satz, p, k })));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie alt ist die Probe?",
  abschnitt: "sec-halbwertszeit",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN, (k) => werteVon(k.k * k.T, s1Fehler(k)), 0.5);
    const { T, einheit, satz, p } = k, t = k.k * T;
    return {
      promptHtml: satz(num(p, 2)),
      correct: t, tolerance: 0.51,
      hinweis: hinweisAus(s1Fehler(k), 0.51),
      tipps: ["Wie oft muss man 100 % halbieren, bis der Anteil übrig ist? 100 % → 50 % → 25 % → …", "Alter = Zahl der Halbwertszeiten · Halbwertszeit."],
      musterloesungHtml: `100 % ${Array.from({ length: k.k }, (_, i) => `→ ${num(100 / 2 ** (i + 1), 2)} %`).join(" ")}: k = ${k.k} Halbwertszeiten<br>Alter = ${k.k} · ${num(T)} ${einheit} = <strong>${num(t)} ${einheit}</strong><br>Probe: (½)<sup>${k.k}</sup> = 1 : ${2 ** k.k} = ${num(100 / 2 ** k.k, 2)} % ✓`,
    };
  },
};

// ---------- S2: α- und β-Zerfälle einer Zerfallsreihe ----------

const S2_KANDIDATEN = [[92, 238, 82, 206], [92, 235, 82, 207], [90, 232, 82, 208], [88, 226, 82, 206], [92, 238, 88, 226], [86, 222, 82, 210], [93, 237, 83, 209], [92, 234, 82, 206], [90, 230, 82, 206], [94, 239, 82, 207]]
  .map(([zm, am, zt, at]) => { const na = (am - at) / 4; return { zm, am, zt, at, na, nb: 2 * na - (zm - zt) }; });
function s2Fehler({ zm, am, zt, at, na }) {
  return {
    a: [[am - at, "Jeder α-Zerfall senkt die Massenzahl um 4, nicht um 1: Zahl der α-Zerfälle = Unterschied der Massenzahlen : 4."], [(am - at) / 2, "Ein α-Teilchen hat die Massenzahl 4: durch 4 teilen, nicht durch 2."]],
    b: [[zm - zt, "Die Ordnungszahl ändert sich auch durch die α-Zerfälle: Jeder senkt sie um 2. Die β-Zerfälle müssen das ausgleichen: β = 2 · α − (Z vorher − Z nachher)."], [2 * na + (zm - zt), "Vorzeichen: Bei α sinkt Z um 2, bei β steigt es um 1. Also β = 2 · α − (Z vorher − Z nachher)."]],
  };
}
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Zerfälle einer Zerfallsreihe zählen",
  abschnitt: "sec-nuklidkarte",
  generate() {
    const k = pick(S2_KANDIDATEN), { zm, am, zt, at, na, nb } = k, f = s2Fehler(k);
    return {
      promptHtml: `${nname(zm, am)} (Ordnungszahl ${zm}) zerfällt über eine Reihe von α- und β-Zerfällen zu ${nname(zt, at)} (Ordnungszahl ${zt}). Wie viele α-Zerfälle und wie viele β-Zerfälle sind es?`,
      felder: [
        { name: "α-Zerfälle", soll: na, toleranz: 0.01, platzhalter: "α", hinweis: hinweisAus(f.a, 0.01) },
        { name: "β-Zerfälle", soll: nb, toleranz: 0.01, platzhalter: "β", hinweis: hinweisAus(f.b, 0.01) },
      ],
      tipps: ["Nur α-Zerfälle ändern die Massenzahl, jeder um 4.", "Jeder α-Zerfall senkt Z um 2, jeder β-Zerfall hebt es um 1."],
      musterloesungHtml: `α-Zerfälle: (${am} − ${at}) : 4 = <strong>${na}</strong><br>Ohne β-Zerfälle wäre Z = ${zm} − ${na} · 2 = ${zm - 2 * na}, es soll aber ${zt} sein: <strong>${nb}</strong> β-Zerfälle<br>Probe: A = ${am} − ${na} · 4 = ${at}, Z = ${zm} − ${2 * na} + ${nb} = ${zt} ✓`,
    };
  },
};

// ---------- S3: Abstand aus der Dosisleistung ----------

function s3Fehler({ R1, R2, d }) {
  const q = R1 / R2;
  return [
    [q, `Linear gerechnet: Die Dosisleistung sinkt mit dem Quadrat des Abstands. ${num(R1)} : ${num(R2)} = ${num(q)} ist d², nicht d.`],
    [d === 2 ? NaN : q / 2, `${num(q)} ist d · d, nicht 2 · d: Gesucht ist die Zahl, die mit sich selbst malgenommen ${num(q)} ergibt.`],
    [1 / d, "Umgekehrt: Eine kleinere Dosisleistung gibt es nur weiter weg als 1 m."],
  ];
}
// Quadratzahlen als Verhältnis: d² = R1 : R2 geht im Kopf auf.
const S3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const d of [2, 3, 4, 5, 6, 7, 8]) for (const R2 of [1, 2, 3, 4, 5, 8, 10, 20]) if (R2 * d * d <= 500) l.push({ d, R2, R1: R2 * d * d });
  return l;
});
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie weit muss man weg?",
  abschnitt: "sec-strahlenschutz",
  generate() {
    const k = ohneKollision(S3_KANDIDATEN(), (k) => werteVon(k.d, s3Fehler(k)), 0.02);
    const { d, R1, R2 } = k, q = R1 / R2;
    return {
      promptHtml: `Ein kleines γ-Präparat hat in 1 m Abstand die Dosisleistung ${num(R1)} µSv/h. In welchem Abstand (in m) beträgt sie nur noch ${num(R2)} µSv/h?`,
      correct: d, tolerance: TOL,
      hinweis: hinweisAus(s3Fehler(k)),
      tipps: ["Wie vielmal kleiner soll die Dosisleistung werden? Teile die beiden Werte.", "Im Abstand d (in Metern) ist die Dosisleistung d²-mal kleiner als in 1 m. Welche Zahl ergibt mit sich selbst malgenommen dieses Vielfache?"],
      musterloesungHtml: `${num(R1)} µSv/h : ${num(R2)} µSv/h = ${num(q)}: Die Dosisleistung soll ${num(q)}-mal kleiner werden, also ist d² = ${num(q)}.<br>${d} · ${d} = ${num(q)}, also <strong>d = ${d} m</strong><br>Probe: ${num(R1)} µSv/h : ${d}² = ${num(R1)} µSv/h : ${num(q)} = ${num(R2)} µSv/h ✓`,
    };
  },
};

// ---------- K1: Zählrate eines zerfallenden Präparats ----------

function k1Fehler({ R, R0, k }) {
  return [
    [R / 2 ** k, "Die Nullrate halbiert sich nicht — sie kommt aus der Umgebung. Nur die Nettozählrate des Präparats wird kleiner."],
    [(R - R0) / 2 ** k, "Das ist nur die Nettozählrate. Das Zählrohr misst die Nullrate immer mit: wieder dazuzählen."],
    [k === 2 ? NaN : (R - R0) / (2 * k) + R0, `Durch 2 · ${k} geteilt statt ${k}-mal halbiert.`],
  ];
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [name, T, einheit] of HW.slice(0, 4)) for (const R0 of [20, 24, 30]) for (const netto of [160, 240, 320, 400, 480, 640, 800, 960]) for (const k of [1, 2, 3, 4]) {
    if (glatt(k * T, 1)) l.push({ name, T, einheit, R0, R: netto + R0, k });
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Was zeigt das Zählrohr später?",
  abschnitt: ["sec-nachweis", "sec-halbwertszeit"],
  generate() {
    const k = ohneKollision(K1_KANDIDATEN(), (k) => werteVon((k.R - k.R0) / 2 ** k.k + k.R0, k1Fehler(k)), 0.02);
    const { name, T, einheit, R0, R } = k, t = k.k * T, netto = R - R0, spaeter = netto / 2 ** k.k + R0;
    return {
      promptHtml: `Vor einem Präparat ${name} (Halbwertszeit ${num(T, 1)} ${einheit}) zeigt das Zählrohr ${num(R)} Impulse/min, die Nullrate beträgt ${R0} Impulse/min. Welche Zählrate (in Impulse/min) zeigt es nach ${num(t, 1)} ${einheit}?`,
      correct: r2(spaeter), tolerance: TOL,
      hinweis: hinweisAus(k1Fehler(k)),
      tipps: ["Nur was vom Präparat kommt, nimmt ab: erst die Nullrate abziehen.", `${num(t, 1)} ${einheit} sind ${k.k} Halbwertszeiten — so oft halbieren, dann die Nullrate wieder dazuzählen.`],
      musterloesungHtml: `Netto am Anfang: ${num(R)} − ${R0} = ${num(netto)} Impulse/min<br>k = ${num(t, 1)} ${einheit} : ${num(T, 1)} ${einheit} = ${k.k}; netto später: ${num(netto)} · (½)<sup>${k.k}</sup> = ${zwei(netto / 2 ** k.k)} Impulse/min<br>Zählrate = ${zwei(netto / 2 ** k.k)} + ${R0} = <strong>${zwei(spaeter)} Impulse/min</strong>`,
    };
  },
};

// ---------- K2: Endkern nach zwei Zerfällen ----------

// Echte Folgen aus den natürlichen Zerfallsreihen: [Z, A, erste Zerfallsart].
const K2_KANDIDATEN = [[92, 238, "alpha"], [84, 218, "alpha"], [83, 214, "beta"], [83, 210, "beta"], [90, 232, "alpha"], [91, 234, "beta"], [92, 235, "alpha"]].map(([z, a, erst]) => ({ z, a, erst }));
function k2Fehler({ z, a }) {
  const n = a - z;
  return {
    Z: [[z - 2, "Der β-Zerfall fehlt: Er macht ein Neutron zum Proton, Z steigt wieder um 1."], [z + 1, "Der α-Zerfall fehlt: Er nimmt 2 Protonen mit."], [z - 3, "Beim β-Zerfall steigt Z um 1, es sinkt nicht."]],
    N: [[n - 2, "Der β-Zerfall fehlt: Dabei wird ein Neutron zum Proton — eines weniger."], [n - 4, "Das α-Teilchen nimmt 2 Neutronen mit, nicht 4 — die anderen beiden Nukleonen sind Protonen."], [n - 1, "Der α-Zerfall fehlt: Er nimmt 2 Neutronen mit."]],
  };
}
const K2 = {
  schwierigkeit: "komplex",
  titel: "Der Kern nach zwei Zerfällen",
  abschnitt: ["sec-atomkern", "sec-nuklidkarte"],
  generate() {
    const k = pick(K2_KANDIDATEN), { z, a, erst } = k, n = a - z, f = k2Fehler(k);
    const reihenfolge = erst === "alpha" ? "erst durch einen α-Zerfall, dann durch einen β-Zerfall" : "erst durch einen β-Zerfall, dann durch einen α-Zerfall";
    const zw = erst === "alpha" ? { z: z - 2, a: a - 4 } : { z: z + 1, a };
    return {
      promptHtml: `${nname(z, a)} (Ordnungszahl ${z}) zerfällt ${reihenfolge}. Gib Ordnungszahl und Neutronenzahl des Kerns an, der danach entstanden ist.`,
      felder: [
        { name: "Ordnungszahl Z", soll: z - 1, toleranz: 0.01, platzhalter: "Z", hinweis: hinweisAus(f.Z, 0.01) },
        { name: "Neutronenzahl N", soll: n - 3, toleranz: 0.01, platzhalter: "N", hinweis: hinweisAus(f.N, 0.01) },
      ],
      tipps: ["Am Anfang: N = A − Z.", "α-Zerfall: 2 Protonen und 2 Neutronen weniger. β-Zerfall: ein Neutron wird zum Proton."],
      musterloesungHtml: `Anfang: Z = ${z}, N = ${a} − ${z} = ${n}<br>nach dem ersten Zerfall: ${nuklid(zw.a, zw.z, SYMBOL[zw.z])} (Z = ${zw.z}, N = ${zw.a - zw.z})<br>danach: <strong>Z = ${z - 1}, N = ${n - 3}</strong> (${nuklid(a - 4, z - 1, SYMBOL[z - 1])})`,
    };
  },
};

// ---------- K3: höchste Aufenthaltsdauer ----------

function k3Fehler({ R1, d, n, D }) {
  const mit = (R1 / (d * d)) / 2 ** n;
  return [
    [d === 1 ? NaN : (D / ((R1 / d) / 2 ** n)) * 60, "Der Abstand wirkt im Quadrat: Die Dosisleistung in d ist die in 1 m mal (1 m : d)²."],
    [n === 0 ? NaN : (D / (R1 / (d * d))) * 60, "Die Bleiplatten fehlen: Jede halbiert die Dosisleistung."],
    [D / mit, "Das ist die Zeit in Stunden. Gefragt ist sie in Minuten: mal 60."],
    [d === 1 ? NaN : (D / (R1 / 2 ** n)) * 60, "Mit der Dosisleistung in 1 m gerechnet — im größeren Abstand ist sie kleiner."],
  ];
}
const K3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const R1 of [20, 40, 80, 160]) for (const d of [1, 2, 4]) for (const n of [0, 1, 2]) for (const D of [5, 10, 20, 50]) {
    const t = (D / ((R1 / (d * d)) / 2 ** n)) * 60;
    if (glatt(t, 2) && t <= 2400) l.push({ R1, d, n, D });
  }
  return l;
});
const K3 = {
  schwierigkeit: "komplex",
  titel: "Wie lange darf man bleiben?",
  abschnitt: "sec-strahlenschutz",
  generate() {
    const k = ohneKollision(K3_KANDIDATEN(), (k) => werteVon((k.D / ((k.R1 / (k.d * k.d)) / 2 ** k.n)) * 60, k3Fehler(k)), 0.02);
    const { R1, d, n, D } = k, dl = (R1 / (d * d)) / 2 ** n, t = (D / dl) * 60;
    const blei = n === 0 ? "ohne Abschirmung" : n === 1 ? "hinter 1 Bleiplatte, die die Dosisleistung halbiert" : `hinter ${n} Bleiplatten, von denen jede die Dosisleistung halbiert`;
    return {
      promptHtml: `Ein kleines γ-Präparat hat in 1 m Abstand die Dosisleistung ${R1} µSv/h. Caroline arbeitet in ${d} m Abstand ${blei}. Wie lange (in min) darf sie bleiben, wenn ihre Dosis höchstens ${D} µSv betragen soll?`,
      correct: r2(t), tolerance: TOL,
      hinweis: hinweisAus(k3Fehler(k)),
      tipps: ["Erst die Dosisleistung an ihrem Platz: · (1 m : d)², dann für jede Bleiplatte halbieren.", "Zeit = Dosis : Dosisleistung — in Stunden, dann in Minuten."],
      musterloesungHtml: `Dosisleistung: ${R1} µSv/h · (1 : ${d})²${n ? ` · (½)<sup>${n}</sup>` : ""} = ${num(dl, 4)} µSv/h<br>Zeit: ${D} µSv : ${num(dl, 4)} µSv/h = ${num(D / dl, 4)} h = <strong>${zwei(t)} min</strong><br>Probe: ${num(dl, 4)} µSv/h · ${num(D / dl, 4)} h = ${D} µSv ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
