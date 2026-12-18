// Die acht Übungsaufgaben zu „Elektrostatik“ — zwei je Stufe:
//   einfach   — Ladung aus der Zahl der Elektronen (1); Energie aus Ladung und Spannung (2)
//   mittel    — Ladung aus Stromstärke und Zeit in Minuten (3); Energie eines Ladegeräts W = U · I · t (3)
//   schwierig — Spannung aus Energie und Ladung, mit Probe (2); Zeit aus Ladung und Stromstärke, mit Probe (3)
//   komplex   — Elektronen, die durch einen Draht fließen (1 und 3); Energie eines Blitzes (2 und 3)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch, zehner } from "./gemeinsam.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
const E = 1.6e-19;

// ---------- E1: Ladung aus Elektronen ----------

function e1Fehler({ k }) {
  return [
    [k, "Die Zahl der Elektronen ist noch keine Ladung: Jedes trägt e = 1,6 · 10<sup>−19</sup> C."],
    [k * 16, "Eine Zehnerpotenz verrutscht: 10<sup>10</sup> · 10<sup>−19</sup> = 10<sup>−9</sup>, und 10<sup>−9</sup> C = 1 nC."],
    [k * 0.16, "Eine Zehnerpotenz verrutscht: 10<sup>10</sup> · 10<sup>−19</sup> = 10<sup>−9</sup>, und 10<sup>−9</sup> C = 1 nC."],
  ];
}
const E1_KANDIDATEN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50].map((k) => ({ k, wer: pick(["Ein Luftballon", "Ein Kamm", "Ein Kunststoffstab", "Eine Folie"]) }));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wie groß ist die Ladung?",
  abschnitt: "sec-ladung",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN, (k) => werteVon(1.6 * k.k, e1Fehler(k)), 0.02);
    const Q = 1.6 * k.k;
    return {
      promptHtml: `${k.wer} bekommt beim Reiben ${k.k} · 10<sup>10</sup> Elektronen dazu. Wie groß ist der Betrag seiner Ladung (in nC)?`,
      correct: r2(Q), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(k)),
      tipps: ["Q = N · e mit e = 1,6 · 10<sup>−19</sup> C.", "10<sup>10</sup> · 10<sup>−19</sup> = 10<sup>−9</sup>, und 1 nC = 10<sup>−9</sup> C."],
      musterloesungHtml: `Q = N · e = ${k.k} · 10<sup>10</sup> · 1,6 · 10<sup>−19</sup> C = ${num(1.6 * k.k, 2)} · 10<sup>−9</sup> C = <strong>${zwei(Q)} nC</strong> (negativ, weil Elektronen dazukamen)`,
    };
  },
};

// ---------- E2: Energie aus Ladung und Spannung ----------

const QUELLEN = [[1.5, "eine Batterie"], [4.5, "eine Flachbatterie"], [9, "ein 9-V-Block"], [12, "eine Autobatterie"], [24, "eine Lkw-Batterie"], [230, "die Steckdose"]];
function e2Fehler({ U, Q }) {
  return [
    [Q / U, "Geteilt statt malgenommen: W = Q · U."],
    [U / Q, "Die Spannung ist schon die Energie je Coulomb: W = Q · U, nicht U : Q."],
    [Q + U, "Ladung und Spannung werden malgenommen, nicht addiert: W = Q · U."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [U, was] of QUELLEN) for (const Q of [0.5, 1, 2, 2.5, 4, 5, 8, 10, 20, 40, 50, 100]) l.push({ U, was, Q });
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Energie je Coulomb",
  abschnitt: "sec-spannung",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.Q * k.U, e2Fehler(k)), 0.02);
    const { U, was, Q } = k, W = Q * U;
    return {
      promptHtml: `${was[0].toUpperCase() + was.slice(1)} (${num(U, 1)} V) bewegt eine Ladung von ${num(Q, 1)} C durch ein Gerät. Wie viel Energie (in J) gibt sie dabei ab?`,
      correct: r2(W), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(k)),
      tipps: ["Die Spannung sagt, wie viel Energie jedes Coulomb bekommt: 1 V = 1 J/C.", "W = Q · U"],
      musterloesungHtml: `W = Q · U = ${num(Q, 1)} C · ${num(U, 1)} V = <strong>${zwei(W)} J</strong>`,
    };
  },
};

// ---------- M1: Ladung aus Stromstärke und Zeit ----------

function m1Fehler({ I, tmin }) {
  return [
    [I * tmin, "Die Zeit gehört in Sekunden: 1 A = 1 C/s. Erst die Minuten mal 60."],
    [I / (tmin * 60), "Q = I · t — malnehmen, nicht teilen."],
    [(tmin * 60) / I, "Q = I · t — malnehmen, nicht teilen."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const I of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.8, 1, 1.5, 2, 2.5, 4]) for (const tmin of [1, 2, 3, 5, 10, 15, 20, 30]) l.push({ I, tmin });
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie viel Ladung fließt?",
  abschnitt: "sec-strom",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon(k.I * k.tmin * 60, m1Fehler(k)), 0.02);
    const { I, tmin } = k, Q = I * tmin * 60;
    return {
      promptHtml: `Durch eine Lampe fließt ${tmin} min lang ein Strom der Stärke ${num(I, 2)} A. Wie viel Ladung (in C) ist hindurchgeflossen?`,
      correct: r2(Q), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(k)),
      tipps: ["Q = I · t", "1 A = 1 C/s — die Zeit gehört in Sekunden."],
      musterloesungHtml: `t = ${tmin} min = ${tmin * 60} s<br>Q = I · t = ${num(I, 2)} A · ${tmin * 60} s = <strong>${zwei(Q)} C</strong>`,
    };
  },
};

// ---------- M2: Energie eines Ladegeräts ----------

function m2Fehler({ U, I, th }) {
  return [
    [U * I, "Die Zeit fehlt: W = U · I · t."],
    [U * I * th, "Die Zeit gehört in Sekunden: 1 h = 3600 s."],
    [U * th * 3600, "Die Stromstärke fehlt: W = U · I · t."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [U, was] of [[5, "Ein Handy-Ladegerät"], [9, "Ein Ladegerät"], [12, "Eine Autobatterie"], [20, "Ein Laptop-Netzteil"]]) for (const I of [0.5, 1, 1.5, 2, 3]) for (const th of [0.5, 1, 1.5, 2, 3]) l.push({ U, was, I, th });
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Energie beim Laden",
  abschnitt: "sec-strom",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon(k.U * k.I * k.th * 3600, m2Fehler(k)), 0.02);
    const { U, was, I, th } = k, W = U * I * th * 3600;
    return {
      promptHtml: `${was} arbeitet mit ${U} V und liefert ${num(I, 1)} A, und zwar ${num(th, 1)} h lang. Wie viel Energie (in J) gibt es ab?`,
      correct: r2(W), tolerance: TOL,
      hinweis: hinweisAus(m2Fehler(k)),
      tipps: ["Aus W = Q · U und Q = I · t wird W = U · I · t.", "Die Zeit in Sekunden: 1 h = 3600 s."],
      musterloesungHtml: `t = ${num(th, 1)} h = ${num(th * 3600)} s<br>W = U · I · t = ${U} V · ${num(I, 1)} A · ${num(th * 3600)} s = <strong>${num(W, 2)} J</strong>`,
    };
  },
};

// ---------- S1: Spannung aus Energie und Ladung ----------

function s1Fehler({ W, Q }) {
  return [
    [W * Q, "U = W : Q — die Energie je Ladung, nicht ihr Produkt."],
    [Q / W, "Umgedreht: U = W : Q, Energie durch Ladung."],
    [W - Q, "Energie und Ladung werden geteilt, nicht subtrahiert: U = W : Q."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const U of [1.5, 3, 4.5, 6, 9, 12, 24]) for (const Q of [2, 4, 5, 10, 20, 40, 60, 100]) l.push({ U, Q, W: U * Q });
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Welche Spannung?",
  abschnitt: "sec-spannung",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon(k.U, s1Fehler(k)), 0.02);
    const { U, Q, W } = k;
    return {
      promptHtml: `Eine Batterie gibt einer Ladung von ${num(Q)} C insgesamt ${num(W, 1)} J Energie mit. Welche Spannung (in V) hat sie?`,
      correct: U, tolerance: TOL,
      hinweis: hinweisAus(s1Fehler(k)),
      tipps: ["Die Spannung ist die Energie je Coulomb.", `U = ${bruch("W", "Q")}`],
      musterloesungHtml: `U = ${bruch("W", "Q")} = ${bruch(num(W, 1) + " J", num(Q) + " C")} = <strong>${num(U, 2)} V</strong><br>Probe: W = Q · U = ${num(Q)} C · ${num(U, 2)} V = ${num(W, 1)} J ✓`,
    };
  },
};

// ---------- S2: Zeit aus Ladung und Stromstärke ----------

function s2Fehler({ Q, I }) {
  return [
    [Q * I, "t = Q : I — Ladung durch Stromstärke."],
    [I / Q, "Umgedreht: t = Q : I."],
    [Q / I / 60, "Das ist die Zeit in Minuten. Gefragt sind Sekunden."],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const I of [0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1.5, 2, 2.5]) for (const Q of [6, 12, 18, 30, 45, 60, 90, 120, 180, 300]) if (glatt(Q / I, 2)) l.push({ I, Q });
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie lange dauert es?",
  abschnitt: "sec-strom",
  generate() {
    const k = ohneKollision(S2_KANDIDATEN(), (k) => werteVon(k.Q / k.I, s2Fehler(k)), 0.02);
    const { I, Q } = k, t = Q / I;
    return {
      promptHtml: `Durch einen Motor fließt ein Strom von ${num(I, 2)} A. Wie lange (in s) dauert es, bis eine Ladung von ${num(Q)} C hindurchgeflossen ist?`,
      correct: r2(t), tolerance: TOL,
      hinweis: hinweisAus(s2Fehler(k)),
      tipps: ["Q = I · t, nach t umgestellt.", `t = ${bruch("Q", "I")}`],
      musterloesungHtml: `t = ${bruch("Q", "I")} = ${bruch(num(Q) + " C", num(I, 2) + " A")} = <strong>${zwei(t)} s</strong><br>Probe: Q = I · t = ${num(I, 2)} A · ${zwei(t)} s = ${num(Q)} C ✓`,
    };
  },
};

// ---------- K1: Elektronen durch einen Draht ----------

function k1Fehler({ I, t }) {
  const N18 = (I * t) / E / 1e18;
  return [
    [I * t, "Das ist die Ladung Q = I · t in C. Gefragt ist die Zahl der Elektronen: N = Q : e."],
    [I / E / 1e18, "Die Zeit fehlt: In t Sekunden fließt Q = I · t."],
    [N18 * 10, "Eine Zehnerpotenz verrutscht: 1 : 10<sup>−19</sup> = 10<sup>19</sup>, das sind 10 · 10<sup>18</sup>."],
  ];
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const I of [0.2, 0.4, 0.5, 0.8, 1, 2, 4, 5]) for (const t of [2, 4, 5, 8, 10, 20]) if (glatt(I * t * 6.25, 2)) l.push({ I, t });
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Wie viele Elektronen?",
  abschnitt: ["sec-ladung", "sec-strom"],
  generate() {
    const k = ohneKollision(K1_KANDIDATEN(), (k) => werteVon((k.I * k.t) / E / 1e18, k1Fehler(k)), 0.02);
    const { I, t } = k, Q = I * t, N18 = Q / E / 1e18;
    return {
      promptHtml: `Durch einen Draht fließt ${t} s lang ein Strom von ${num(I, 1)} A. Wie viele Elektronen fließen dabei durch den Draht? Gib das Ergebnis als Vielfaches von 10<sup>18</sup> an.`,
      correct: r2(N18), tolerance: TOL,
      hinweis: hinweisAus(k1Fehler(k)),
      tipps: ["Erst die Ladung: Q = I · t.", "Dann durch die Ladung eines Elektrons teilen: N = Q : e."],
      musterloesungHtml: `Q = I · t = ${num(I, 1)} A · ${t} s = ${num(Q, 1)} C<br>N = ${bruch("Q", "e")} = ${bruch(num(Q, 1) + " C", "1,6 · 10<sup>−19</sup> C")} = ${zehner(Q / E, 3)} = <strong>${zwei(N18)} · 10<sup>18</sup></strong>`,
    };
  },
};

// ---------- K2: Energie eines Blitzes ----------

function k2Fehler({ U, I, t }) {
  const W = U * I * t / 1e6;
  return [
    [U * I / 1e6, "Die Dauer fehlt: W = U · I · t."],
    [W * 1000, "Die Dauer steht in Tausendstelsekunden: 1 ms = 0,001 s."],
    [I * t, "Das ist die Ladung Q = I · t in C — die Energie ist W = Q · U."],
  ];
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const U of [50, 80, 100, 120, 200]) for (const kA of [10, 20, 25, 30, 40]) for (const ms of [0.2, 0.25, 0.4, 0.5, 1]) l.push({ U: U * 1e6, I: kA * 1000, t: ms / 1000, Um: U, kA, ms });
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Die Energie eines Blitzes",
  abschnitt: ["sec-spannung", "sec-strom"],
  generate() {
    const k = ohneKollision(K2_KANDIDATEN(), (k) => werteVon((k.U * k.I * k.t) / 1e6, k2Fehler(k)), 0.5);
    const { U, I, t, Um, kA, ms } = k, Q = I * t, W = U * Q;
    return {
      promptHtml: `Ein Blitz hat eine Spannung von ${Um} Millionen Volt. Er dauert ${num(ms, 2)} ms (Tausendstelsekunden), und es fließt im Mittel ein Strom von ${num(kA * 1000)} A. Wie viel Energie (in Millionen Joule) setzt er um?`,
      correct: r2(W / 1e6), tolerance: TOL,
      hinweis: hinweisAus(k2Fehler(k)),
      tipps: ["Erst die Ladung: Q = I · t, mit t in Sekunden.", "Dann W = Q · U."],
      musterloesungHtml: `t = ${num(ms, 2)} ms = ${num(t, 5)} s; Q = I · t = ${num(kA * 1000)} A · ${num(t, 5)} s = ${num(Q, 2)} C<br>W = Q · U = ${num(Q, 2)} C · ${num(Um)} · 10<sup>6</sup> V = ${zehner(W, 2)} J = <strong>${zwei(W / 1e6)} Millionen J</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
