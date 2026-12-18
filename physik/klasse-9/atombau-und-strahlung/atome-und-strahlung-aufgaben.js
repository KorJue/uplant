// Die acht Übungsaufgaben zu „Atome und ihre Strahlung“ — zwei je Stufe:
//   einfach   — Neutronen aus Massen- und Ordnungszahl (2); Nettozählrate (3)
//   mittel    — Restmenge nach k Halbwertszeiten (6); Tochterkern nach α- oder β-Zerfall (5)
//   schwierig — Alter aus dem Restanteil, mit Probe (6); α- und β-Zerfälle einer Zerfallsreihe zählen (5)
//   komplex   — Zählrate eines zerfallenden Präparats mit Nullrate (3 und 6); Endkern nach zwei Zerfällen (2 und 5)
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

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
