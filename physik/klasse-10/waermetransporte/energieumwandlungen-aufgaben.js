// Die acht Übungsaufgaben zu „Energieumwandlungen“ — zwei je Stufe:
//   einfach   — Wirkungsgrad aus zugeführter Energie und Abwärme (3); Entropie S = E : T (4)
//   mittel    — innere Energie nach dem Aufprall eines Balls (1); 2 hoch N Verteilungen (2)
//   schwierig — neu entstandene Entropie (4); höchster Wirkungsgrad und Vergleich (5)
//   komplex   — Kraftwerk mit Abwärme und Kühlwasser (3, mit E = c · m · ΔT aus Thema 1); nötige Temperatur rückwärts, mit Probe (5)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch, runde, G, WKAP } from "./gemeinsam.js?v=1";

const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > eps));
}
const C_W = WKAP.Wasser;
const K = 273;                         // in den Aufgaben genügt T = ϑ + 273
const KELVIN_HINWEIS = "Rechne in Kelvin: T = ϑ + 273.";

// ---------- E1: Wirkungsgrad ----------

function e1Fehler({ E, ab }) {
  const eta = (100 * (E - ab)) / E;
  return [
    [(100 * ab) / E, "Das ist der Anteil der Abwärme. Der Wirkungsgrad zählt die Arbeit."],
    [E - ab, "Das ist die Arbeit in Kilojoule. Teile sie noch durch die zugeführte Energie."],
    [eta / 100, "Das ist die Dezimalzahl. Gefragt ist der Wirkungsgrad in Prozent."],
    [(100 * (E - ab)) / ab, "Geteilt wird durch die zugeführte Energie, nicht durch die Abwärme."],
  ];
}
const MOTOREN = ["Ein Benzinmotor", "Ein Dieselmotor", "Eine Dampfturbine", "Ein Gasmotor", "Eine Dampfmaschine"];
const E1_KANDIDATEN = spaeter(() => MOTOREN.flatMap((name, i) => [[28, 30, 34, 35], [36, 38, 40, 42], [32, 35, 40, 44], [30, 36, 38, 42], [4, 6, 8, 12]][i].flatMap((eta) => [200, 250, 400, 500, 600, 800, 1200, 1500].map((E) => ({ name, E, ab: runde(E * (1 - eta / 100), 6) })))));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wirkungsgrad eines Motors",
  abschnitt: "sec-maschinen",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon((100 * (k.E - k.ab)) / k.E, e1Fehler(k)), 0.22);
    const { name, E, ab } = k, W = E - ab, eta = (100 * W) / E;
    return {
      promptHtml: `${name} nimmt ${num(E)} kJ auf und gibt ${num(ab)} kJ als Abwärme ab. Wie groß ist der Wirkungsgrad in Prozent?`,
      correct: eta, tolerance: 0.11,
      hinweis: hinweisAus(e1Fehler(k), 0.11),
      tipps: ["Die Energie bleibt erhalten: Arbeit = zugeführte Energie − Abwärme.", "η = W : E<sub>zu</sub>"],
      musterloesungHtml: `W = ${num(E)} kJ − ${num(ab)} kJ = ${num(W)} kJ<br>η = ${bruch(`${num(W)} kJ`, `${num(E)} kJ`)} = ${num(eta / 100)} = <strong>${num(eta)} %</strong>`,
    };
  },
};

// ---------- E2: Entropie ----------

function e2Fehler({ E, c }) {
  const T = c + K;
  return [
    [c > 0 ? (E * 1000) / c : NaN, KELVIN_HINWEIS],
    [E / T, "Das sind Kilojoule je Kelvin. Gefragt ist J/K: 1 kJ = 1000 J."],
    [E * T, "Geteilt, nicht malgenommen: S = E : T."],
  ];
}
const KOERPER = [["ein Heizkörper", 57], ["eine Tasse Tee", 77], ["ein Backofen", 227], ["ein Kachelofen", 127], ["eine Glühlampe an ihrem Glas", 177], ["ein See", 7], ["die Winterluft", -13], ["ein Bügeleisen", 167], ["ein Zimmer", 17]];
const E2_KANDIDATEN = spaeter(() => KOERPER.flatMap(([name, c]) => [6, 9, 12, 15, 18, 24, 30, 36, 40, 45, 60, 63, 66, 75, 90, 120].map((E) => ({ name, c, E }))).filter(({ E, c }) => glatt((E * 1000) / (c + K), 2)));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie viel Entropie?",
  abschnitt: "sec-entropie",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon((k.E * 1000) / (k.c + K), e2Fehler(k)), 0.05);
    const { name, c, E } = k, T = c + K, S = (E * 1000) / T;
    return {
      promptHtml: `${name[0].toUpperCase() + name.slice(1)} mit ${num(c)} °C nimmt ${num(E)} kJ auf oder gibt sie ab; die Temperatur ändert sich dabei kaum. Wie viel Entropie gehört zu dieser Energie, in J/K? Rechne mit T = ϑ + 273.`,
      correct: S, tolerance: 0.021,
      hinweis: hinweisAus(e2Fehler(k), 0.021),
      tipps: ["S = E : T, die Energie in Joule, die Temperatur in Kelvin", `T = ${num(c)} + 273 = ${T} K`],
      musterloesungHtml: `T = ${num(c)} + 273 = ${T} K<br>S = ${bruch("E", "T")} = ${bruch(`${num(E * 1000)} J`, `${T} K`)} = <strong>${num(S)} J/K</strong>`,
    };
  },
};

// ---------- M1: Ball ----------

function m1Fehler({ m, h1, h2 }) {
  return [
    [m * G * h1, "Das ist die ganze Lageenergie vom Anfang. Ein Teil ist nach dem Aufprall noch da."],
    [m * G * h2, "Das ist die Lageenergie, die übrig ist. Gefragt ist, was fehlt."],
    [G * (h1 - h2), "Die Masse fehlt: E = m · g · h."],
    [m * (h1 - h2), "Der Ortsfaktor g = 9,81 N/kg fehlt."],
  ];
}
const BAELLE = [["Ein Basketball", 0.6, [1.2, 1.3, 1.4]], ["Ein Fußball", 0.43, [0.9, 1, 1.1]], ["Ein Medizinball", 3, [0.2, 0.3, 0.4]], ["Ein Handball", 0.45, [0.9, 1, 1.1]], ["Ein Volleyball", 0.27, [1, 1.1, 1.2]]];
const M1_KANDIDATEN = spaeter(() => BAELLE.flatMap(([name, m, hh]) => [1.5, 1.8, 2, 2.5, 3].flatMap((h1) => hh.map((h2) => ({ name, m, h1, h2 })))));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wo ist die Energie geblieben?",
  abschnitt: "sec-irreversibel",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon(k.m * G * (k.h1 - k.h2), m1Fehler(k)), 0.13);
    const { name, m, h1, h2 } = k, E = m * G * (h1 - h2);
    return {
      promptHtml: `${name} (${num(m)} kg) fällt aus ${num(h1)} m Höhe und springt wieder ${num(h2)} m hoch. Wie viel Joule sind dabei zu innerer Energie geworden? (g = 9,81 N/kg)`,
      correct: E, tolerance: 0.06,
      hinweis: hinweisAus(m1Fehler(k), 0.06),
      tipps: ["Vergleiche die Lageenergie am Anfang mit der nach dem Aufprall.", "E = m · g · h, der Unterschied der Höhen genügt."],
      musterloesungHtml: `vorher: ${num(m)} kg · 9,81 N/kg · ${num(h1)} m ≈ ${num(m * G * h1, 2)} J<br>nachher: ${num(m)} kg · 9,81 N/kg · ${num(h2)} m ≈ ${num(m * G * h2, 2)} J<br>innere Energie: ${num(m)} · 9,81 · (${num(h1)} − ${num(h2)}) J ${zeichen(E, 2)} <strong>${num(E, 2)} J</strong>`,
    };
  },
};

// ---------- M2: Zufall ----------

function m2Fehler({ n, was }) {
  const A = Math.pow(2, n), g = was.gut;
  return {
    A: [[2 * n, "Nicht mal, sondern hoch: Jedes weitere Teilchen verdoppelt die Zahl der Möglichkeiten."], [n === 4 ? NaN : n * n, "Umgekehrt: 2 hoch N, nicht N hoch 2."], [A / 2, "Eine Verdopplung fehlt: N Faktoren 2."]],
    P: [[(100 * g) / (2 * n), "Es gibt 2 hoch N Verteilungen, nicht 2 · N."], [g / A, "Das ist die Dezimalzahl. Gefragt ist die Wahrscheinlichkeit in Prozent."], [g === 2 ? 100 / A : 200 / A, g === 2 ? "Es gibt zwei solche Verteilungen: alle links und alle rechts." : "Nur eine Verteilung passt."]],
  };
}
const FAELLE = [
  { frage: (n) => `Ein Kasten hat zwei gleich große Hälften, darin fliegen ${n} Teilchen. Wie viele gleich wahrscheinliche Verteilungen auf links und rechts gibt es, und mit welcher Wahrscheinlichkeit sind alle links?`, gut: 1, text: "alle links" },
  { frage: (n) => `Ein Kasten hat zwei gleich große Hälften, darin fliegen ${n} Teilchen. Wie viele gleich wahrscheinliche Verteilungen auf links und rechts gibt es, und mit welcher Wahrscheinlichkeit sind alle in derselben Hälfte?`, gut: 2, text: "alle links oder alle rechts" },
  { frage: (n) => `${n} Münzen werden geworfen. Wie viele gleich wahrscheinliche Ergebnisse gibt es (die Münzen sind nummeriert), und mit welcher Wahrscheinlichkeit zeigen alle „Zahl“?`, gut: 1, text: "alle „Zahl“" },
];
const M2_KANDIDATEN = spaeter(() => FAELLE.flatMap((was) => [3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ n, was }))).filter((k) => { const f = m2Fehler(k), A = Math.pow(2, k.n), p = (100 * k.was.gut) / A; return verschieden([A, ...f.A.map((x) => x[0])], 0.9) && verschieden([p, ...f.P.map((x) => x[0])], 0.03 * p); }));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Alle auf einer Seite?",
  abschnitt: "sec-zufall",
  generate() {
    const k = pick(M2_KANDIDATEN()), { n, was } = k, f = m2Fehler(k), A = Math.pow(2, n), p = (100 * was.gut) / A;
    return {
      promptHtml: was.frage(n),
      felder: [
        { name: "Zahl der Möglichkeiten", soll: A, toleranz: 0.4, platzhalter: "", hinweis: hinweisAus(f.A, 0.4) },
        { name: "Wahrscheinlichkeit in %", soll: p, toleranz: 0.012 * p, platzhalter: "%", hinweis: hinweisAus(f.P, 0.012 * p) },
      ],
      tipps: ["Jedes Teilchen und jede Münze hat zwei Möglichkeiten. Bei zweien sind es 2 · 2, bei dreien 2 · 2 · 2 …", "Wahrscheinlichkeit = günstige : mögliche"],
      musterloesungHtml: `2<sup>${n}</sup> = <strong>${num(A)}</strong><br>günstig: ${was.gut} (${was.text})<br>${bruch(String(was.gut), num(A))} = ${num(was.gut / A, 6)} ${zeichen(p, 3)} <strong>${num(p, 3)} %</strong>`,
    };
  },
};

// ---------- S1: Neu entstandene Entropie ----------

function s1Fehler({ E, h, k }) {
  const Sh = (E * 1000) / (h + K), Sk = (E * 1000) / (k + K);
  return {
    H: [[(E * 1000) / h, KELVIN_HINWEIS], [E / (h + K), "Das sind Kilojoule je Kelvin. 1 kJ = 1000 J."], [Sk, "Das ist die Entropie beim kalten Körper."]],
    N: [[Sk, "Das ist die Entropie, die der kalte Körper bekommt. Zieh ab, was der heiße abgegeben hat."], [Sk + Sh, "Der heiße Körper gibt Entropie ab: abziehen, nicht addieren."], [(E * 1000) / (h - k), "Erst jede Entropie einzeln, dann abziehen — nicht durch den Temperaturunterschied teilen."]],
  };
}
const S1_FAELLE = [["Ein Ofen", "das Zimmer"], ["Ein heißer Stein", "einen See"], ["Eine Herdplatte", "die Küche"], ["Ein Motorblock", "die Luft"]];
const S1_KANDIDATEN = spaeter(() => S1_FAELLE.flatMap(([von, an]) => [[127, 27], [227, 27], [327, 27], [227, 17], [127, 7], [177, 27], [327, 7], [427, 27], [127, -23], [227, -23]].flatMap(([h, k]) => [30, 60, 90, 120, 150, 180, 210, 240, 300, 360, 420].map((E) => ({ von, an, h, k, E }))))
  .filter((x) => { const f = s1Fehler(x), Sh = (x.E * 1000) / (x.h + K), dS = (x.E * 1000) / (x.k + K) - Sh; return verschieden([Sh, ...f.H.map((y) => y[0])], 1.3) && verschieden([dS, ...f.N.map((y) => y[0])], 1.3); }));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Neu entstandene Entropie",
  abschnitt: "sec-entropie",
  generate() {
    const x = pick(S1_KANDIDATEN()), { von, an, h, k, E } = x, f = s1Fehler(x), Th = h + K, Tk = k + K, Sh = (E * 1000) / Th, Sk = (E * 1000) / Tk;
    return {
      promptHtml: `${von} mit ${h} °C gibt ${num(E)} kJ an ${an} mit ${num(k)} °C ab. Die Temperaturen ändern sich dabei kaum. Wie viel Entropie gibt der heiße Körper ab, und wie viel Entropie entsteht insgesamt neu? Rechne mit T = ϑ + 273.`,
      felder: [
        { name: "vom heißen Körper abgegeben in J/K", soll: Sh, toleranz: 0.6, platzhalter: "J/K", hinweis: hinweisAus(f.H, 0.6) },
        { name: "neu entstanden in J/K", soll: Sk - Sh, toleranz: 0.6, platzhalter: "J/K", hinweis: hinweisAus(f.N, 0.6) },
      ],
      tipps: [`T<sub>h</sub> = ${Th} K, T<sub>k</sub> = ${Tk} K`, "S = E : T für jeden der beiden Körper, dann vergleichen."],
      musterloesungHtml: `heiß: S = ${bruch(`${num(E * 1000)} J`, `${Th} K`)} ${zeichen(Sh, 1)} <strong>${num(Sh, 1)} J/K</strong><br>kalt: S = ${bruch(`${num(E * 1000)} J`, `${Tk} K`)} ${zeichen(Sk, 1)} ${num(Sk, 1)} J/K<br>neu: ${num(Sk, 1)} − ${num(Sh, 1)} ≈ <strong>${num(Sk - Sh, 1)} J/K</strong>`,
    };
  },
};

// ---------- S2: Höchster Wirkungsgrad ----------

function s2Fehler({ h, k, E }) {
  const Th = h + K, Tk = k + K, eta = 1 - Tk / Th;
  return {
    P: [[k > 0 ? 100 * (1 - k / h) : NaN, KELVIN_HINWEIS], [(100 * Tk) / Th, "Das ist der Anteil, der mindestens Abwärme wird. Der Wirkungsgrad ist der Rest."], [100 * (Th / Tk - 1), "Geteilt wird durch die Temperatur der heißen Seite."], [eta, "Das ist die Dezimalzahl. Gefragt ist der Wirkungsgrad in Prozent."]],
    A: [[E * eta, "Das ist die größte mögliche Arbeit. Die Abwärme ist der Rest."], [E * (1 - k / h), KELVIN_HINWEIS]],
  };
}
const S2_KANDIDATEN = spaeter(() => [["Ein Kraftwerk", 527], ["Ein Kraftwerk", 577], ["Eine Turbine", 727], ["Eine Turbine", 827], ["Ein Motor", 1227], ["Ein Motor", 1527], ["Eine Dampfmaschine", 177], ["Eine Dampfmaschine", 227], ["Ein Erdwärmekraftwerk", 127], ["Ein Erdwärmekraftwerk", 157]].flatMap(([name, h]) => [7, 17, 27, 37, 47].flatMap((k) => [200, 400, 500, 800, 1000].map((E) => ({ name, h, k, E }))))
  .filter((x) => { const f = s2Fehler(x), eta = 1 - (x.k + K) / (x.h + K); return verschieden([100 * eta, ...f.P.map((y) => y[0])], 0.35) && verschieden([x.E * (1 - eta), ...f.A.map((y) => y[0])], 0.012 * x.E); }));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Mehr geht nicht",
  abschnitt: "sec-grenze",
  generate() {
    const x = pick(S2_KANDIDATEN()), { name, h, k, E } = x, f = s2Fehler(x), Th = h + K, Tk = k + K, eta = 1 - Tk / Th, ab = E * (1 - eta);
    return {
      promptHtml: `${name} nimmt bei ${h} °C Energie auf und gibt Abwärme bei ${k} °C ab. Wie groß kann der Wirkungsgrad höchstens sein, und wie viel von ${num(E)} kJ wird mindestens zu Abwärme? Rechne mit T = ϑ + 273.`,
      felder: [
        { name: "höchster Wirkungsgrad in %", soll: 100 * eta, toleranz: 0.11, platzhalter: "%", hinweis: hinweisAus(f.P, 0.11) },
        { name: "Abwärme mindestens in kJ", soll: ab, toleranz: 0.0051 * E, platzhalter: "kJ", hinweis: hinweisAus(f.A, 0.0051 * E) },
      ],
      tipps: [`T<sub>h</sub> = ${Th} K, T<sub>k</sub> = ${Tk} K`, "η<sub>max</sub> = 1 − T<sub>k</sub> : T<sub>h</sub>. Was nicht Arbeit wird, ist Abwärme."],
      musterloesungHtml: `η<sub>max</sub> = 1 − ${bruch(`${Tk} K`, `${Th} K`)} ${zeichen(100 * eta, 1)} <strong>${num(100 * eta, 1)} %</strong><br>Abwärme: ${num(E)} kJ · ${bruch(`${Tk} K`, `${Th} K`)} ${zeichen(ab, 1)} <strong>${num(ab, 1)} kJ</strong>`,
    };
  },
};

// ---------- K1: Kraftwerk und Kühlwasser ----------

function k1Fehler({ P, eta, dT }) {
  const zu = (100 * P) / eta, ab = zu - P, m = ab / (C_W * dT);
  return {
    Z: [[(P * eta) / 100, "Umgekehrt: Zugeführt werden muss mehr, als elektrisch herauskommt."], [P * (1 + eta / 100), "η ist der Anteil an der zugeführten Energie: E<sub>zu</sub> = W : η."]],
    A: [[zu, "Das ist die zugeführte Energie. Zieh ab, was zu elektrischer Energie wird."], [zu + P, "Abziehen, nicht addieren."], [P * (1 - eta / 100), "Die Abwärme ist der Rest der zugeführten Energie, nicht der elektrischen."]],
    M: [[zu / (C_W * dT), "Nur die Abwärme geht in den Fluss."], [ab / C_W, "Noch durch ΔT teilen: m = E : (c · ΔT)."], [ab / dT, "Die Wärmekapazität des Wassers fehlt."], [m * 1000, "Das sind Kilogramm. 1000 kg sind 1 Tonne."]],
  };
}
const K1_KANDIDATEN = spaeter(() => [300, 400, 420, 480, 500, 600, 700, 800, 900, 1000, 1200, 1400].flatMap((P) => [32, 35, 37.5, 40, 42, 45, 48, 50, 60].flatMap((eta) => [3, 4, 5, 6, 8].map((dT) => ({ P, eta, dT })))).filter(({ P, eta }) => glatt((100 * P) / eta, 1))
  .filter((x) => { const f = k1Fehler(x), zu = (100 * x.P) / x.eta, ab = zu - x.P, m = ab / (C_W * x.dT); return verschieden([zu, ...f.Z.map((y) => y[0])], 0.03 * zu) && verschieden([ab, ...f.A.map((y) => y[0])], 0.03 * ab) && verschieden([m, ...f.M.map((y) => y[0])], 0.03 * m); }));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Kraftwerk am Fluss",
  abschnitt: "sec-maschinen",
  generate() {
    const x = pick(K1_KANDIDATEN()), { P, eta, dT } = x, f = k1Fehler(x), zu = (100 * P) / eta, ab = zu - P, m = ab / (C_W * dT);
    return {
      promptHtml: `Ein Kraftwerk liefert in jeder Sekunde ${num(P)} MJ elektrische Energie; sein Wirkungsgrad ist ${num(eta)} %. Die Abwärme nimmt Flusswasser auf, das sich dabei um ${dT} K erwärmen darf (c = 4,19 kJ/(kg·K)). Wie viel Energie wird in jeder Sekunde zugeführt, wie groß ist die Abwärme, und wie viele Tonnen Wasser braucht man in jeder Sekunde?`,
      felder: [
        { name: "zugeführt in 1 s, in MJ", soll: zu, toleranz: 0.006 * zu, platzhalter: "MJ", hinweis: hinweisAus(f.Z, 0.006 * zu) },
        { name: "Abwärme in 1 s, in MJ", soll: ab, toleranz: 0.006 * ab, platzhalter: "MJ", hinweis: hinweisAus(f.A, 0.006 * ab) },
        { name: "Kühlwasser in 1 s, in t", soll: m, toleranz: 0.012 * m, platzhalter: "t", hinweis: hinweisAus(f.M, 0.012 * m) },
      ],
      tipps: ["E<sub>zu</sub> = W : η, Abwärme = E<sub>zu</sub> − W", `Aus Thema 1: E = c · m · ΔT, also m = E : (c · ΔT). 1 MJ = 1000 kJ, 1 t = 1000 kg.`],
      musterloesungHtml: `zugeführt: ${bruch(`${num(P)} MJ`, num(eta / 100, 3))} = <strong>${num(zu)} MJ</strong><br>Abwärme: ${num(zu)} MJ − ${num(P)} MJ = <strong>${num(ab)} MJ</strong><br>m = ${bruch(`${num(ab * 1000)} kJ`, `4,19 kJ/(kg·K) · ${dT} K`)} ≈ ${num(m * 1000, 0)} kg ≈ <strong>${num(m, 1)} t</strong>`,
    };
  },
};

// ---------- K2: Wie heiß muss es sein? ----------

function k2Fehler({ eta, k, E }) {
  const Tk = k + K, Th = Tk / (1 - eta / 100);
  return {
    K: [[(100 * Tk) / eta, "T<sub>k</sub> : T<sub>h</sub> ist der Anteil der Abwärme, also 1 − η."], [Tk * (1 + eta / 100), "Löse η = 1 − T<sub>k</sub> : T<sub>h</sub> nach T<sub>h</sub> auf: T<sub>h</sub> = T<sub>k</sub> : (1 − η)."], [k > 0 ? k / (1 - eta / 100) : NaN, KELVIN_HINWEIS]],
    C: [[Th, "Das ist die Temperatur in Kelvin."], [Th + K, "Zum Umrechnen in Grad Celsius 273 abziehen, nicht addieren."]],
    W: [[(E * eta) / 100, "Das ist die größte mögliche Arbeit. Wirklich erreicht werden nur 60 % davon."], [0.6 * E, "Die 60 % gelten vom höchsten Wirkungsgrad, nicht von der ganzen Energie."], [E * (1 - eta / 100), "Das ist die Abwärme im besten Fall."]],
  };
}
const K2_KANDIDATEN = spaeter(() => [40, 45, 50, 52, 55, 60, 62.5, 64, 65, 70, 75].flatMap((eta) => [7, 17, 27, 37, 47].flatMap((k) => [200, 400, 500, 600, 800, 1000].map((E) => ({ eta, k, E }))))
  .filter((x) => { const f = k2Fehler(x), Th = (x.k + K) / (1 - x.eta / 100), W = (0.6 * x.E * x.eta) / 100; return glatt(Th, 1) && verschieden([Th, ...f.K.map((y) => y[0])], 4) && verschieden([W, ...f.W.map((y) => y[0])], 0.03 * W); }));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie heiß muss es sein?",
  abschnitt: ["sec-maschinen", "sec-grenze"],
  generate() {
    const x = pick(K2_KANDIDATEN()), { eta, k, E } = x, f = k2Fehler(x), Tk = k + K, Th = Tk / (1 - eta / 100), W = (0.6 * E * eta) / 100;
    return {
      promptHtml: `Eine Maschine gibt ihre Abwärme bei ${k} °C ab. Ihr höchstmöglicher Wirkungsgrad soll ${num(eta)} % betragen. Wie heiß muss die heiße Seite sein, in Kelvin und in Grad Celsius? In der Praxis erreicht die Maschine 60 % des höchstmöglichen Wirkungsgrads: Wie viel Arbeit verrichtet sie mit ${num(E)} kJ? Rechne mit T = ϑ + 273.`,
      felder: [
        { name: "heiße Seite in K", soll: Th, toleranz: 1.1, platzhalter: "K", hinweis: hinweisAus(f.K, 1.1) },
        { name: "heiße Seite in °C", soll: Th - K, toleranz: 1.1, platzhalter: "°C", hinweis: hinweisAus(f.C, 1.1) },
        { name: "Arbeit in kJ", soll: W, toleranz: 0.006 * W, platzhalter: "kJ", hinweis: hinweisAus(f.W, 0.006 * W) },
      ],
      tipps: ["Aus η<sub>max</sub> = 1 − T<sub>k</sub> : T<sub>h</sub> folgt T<sub>k</sub> : T<sub>h</sub> = 1 − η<sub>max</sub>.", "Wirklicher Wirkungsgrad = 0,6 · höchster Wirkungsgrad, dann W = η · E<sub>zu</sub>."],
      musterloesungHtml: `T<sub>k</sub> = ${k} + 273 = ${Tk} K<br>${bruch(`${Tk} K`, "T<sub>h</sub>")} = 1 − ${num(eta / 100, 3)} = ${num(1 - eta / 100, 3)}, also T<sub>h</sub> = ${bruch(`${Tk} K`, num(1 - eta / 100, 3))} = <strong>${num(Th, 1)} K</strong>, das sind ${num(Th, 1)} − 273 = <strong>${num(Th - K, 1)} °C</strong><br>Probe: 1 − ${bruch(`${Tk}`, num(Th, 1))} = ${num(1 - Tk / Th, 3)}<br>wirklich: η = 0,6 · ${num(eta / 100, 3)} = ${num((0.6 * eta) / 100, 3)}; W = ${num((0.6 * eta) / 100, 3)} · ${num(E)} kJ = <strong>${num(W, 1)} kJ</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
