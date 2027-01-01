// Die zwölf Übungsaufgaben zu „Energieumwandlungen“ — drei je Stufe, je eine zu Kühlschrank und Wärmepumpe (6):
//   einfach   — Wirkungsgrad aus zugeführter Energie und Abwärme (3); Entropie S = E : T (4); elektrische Energie einer Wärmepumpe
//   mittel    — innere Energie nach dem Aufprall eines Balls (1); 2 hoch N Verteilungen (2); Energiebilanz eines Kühlgeräts
//   schwierig — neu entstandene Entropie (4); höchster Wirkungsgrad und Vergleich (5); höchste und wirkliche Leistungszahl
//   komplex   — Kraftwerk mit Abwärme und Kühlwasser (3, mit E = c · m · ΔT aus Thema 1); nötige Temperatur rückwärts, mit Probe (5);
//               Wärmepumpe und Gaskessel im Vergleich (6)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=2";
import { bruch, runde, G, WKAP } from "./gemeinsam.js?v=2";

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

// ---------- E3: Strom für die Wärmepumpe ----------

function e3Fehler({ Q, z }) {
  return [
    [Q * z, "Umgekehrt: Die Wärmepumpe braucht weniger elektrische Energie, als auf der warmen Seite ankommt."],
    [Q - Q / z, "Das ist der Teil aus der Umgebung. Gefragt ist die elektrische Energie."],
    [Q / (z + 1), "Teile durch die Leistungszahl selbst: Die elektrische Energie steckt schon in der Energie auf der warmen Seite."],
    [Q / (z - 1), "Teile durch die Leistungszahl: Sie vergleicht die Energie auf der warmen Seite mit der elektrischen."],
  ];
}
const GEBAEUDE = ["Ein Einfamilienhaus", "Ein Reihenhaus", "Eine Turnhalle", "Eine Kita", "Ein Bürohaus"];
const E3_KANDIDATEN = spaeter(() => GEBAEUDE.flatMap((name, i) => [[9000, 12000, 15000, 18000], [6000, 7000, 8000, 10500], [45000, 60000, 75000, 90000], [21000, 24000, 30000, 36000], [42000, 54000, 63000, 84000]][i].flatMap((Q) => [2.5, 3, 3.2, 3.5, 4, 4.5, 5].map((z) => ({ name, Q, z })))).filter(({ Q, z }) => glatt(Q / z, 0)));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Strom für die Wärmepumpe",
  abschnitt: "sec-waermepumpe",
  generate() {
    const k = ohneKollision(E3_KANDIDATEN(), (k) => werteVon(k.Q / k.z, e3Fehler(k)), 2.5);
    const { name, Q, z } = k, W = Q / z;
    return {
      promptHtml: `${name} braucht im Jahr ${num(Q)} kWh zum Heizen. Eine Wärmepumpe mit der Leistungszahl ${num(z)} liefert sie. Wie viele Kilowattstunden elektrische Energie braucht sie dafür?`,
      correct: W, tolerance: 1.1,
      hinweis: hinweisAus(e3Fehler(k), 1.1),
      tipps: ["Leistungszahl = Energie auf der warmen Seite : elektrische Energie", "Stelle nach der elektrischen Energie um."],
      musterloesungHtml: `elektrische Energie = ${bruch("Energie auf der warmen Seite", "Leistungszahl")} = ${bruch(`${num(Q)} kWh`, num(z))} = <strong>${num(W)} kWh</strong><br>Aus der Umgebung kommen ${num(Q)} kWh − ${num(W)} kWh = ${num(Q - W)} kWh.`,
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

// ---------- M3: Kühlgerät ----------

function m3Fehler({ W, warm }) {
  return {
    K: [[warm + W, "Abziehen: Auf der warmen Seite kommt beides an, die Energie von innen und der Antrieb."], [warm, "Das ist die Energie, die an die warme Seite geht. Der Antrieb steckt darin."]],
    Z: [[W / warm, "Umgekehrt: Energie auf der warmen Seite durch elektrische Energie."], [(warm - W) / W, "Das vergleicht die Energie von der kalten Seite mit dem Antrieb. Die Leistungszahl nimmt die warme Seite."], [warm - W, "Teilen, nicht abziehen: Die Leistungszahl sagt, wie viel mal so viel ankommt."]],
  };
}
const KUEHLGERAETE = [["Ein Kühlschrank", "die Küche", [0.3, 0.4, 0.5, 0.6]], ["Eine Gefriertruhe", "den Keller", [0.6, 0.7, 0.8, 0.9]], ["Eine Klimaanlage", "die Außenluft", [4, 5, 6, 8]], ["Die Kühltheke eines Ladens", "den Raum dahinter", [12, 15, 18, 20]]];
const M3_KANDIDATEN = spaeter(() => KUEHLGERAETE.flatMap(([name, wohin, ww]) => ww.flatMap((W) => [2.2, 2.5, 2.8, 3, 3.5, 4, 4.5].map((z) => ({ name, wohin, W, warm: runde(W * z, 6), z }))))
  .filter((k) => { const f = m3Fehler(k); return verschieden([k.warm - k.W, ...f.K.map((x) => x[0])], 0.04 * k.warm) && verschieden([k.z, ...f.Z.map((x) => x[0])], 0.04 * k.z); }));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Was der Kühlschrank wegschafft",
  abschnitt: "sec-waermepumpe",
  generate() {
    const k = pick(M3_KANDIDATEN()), { name, wohin, W, warm, z } = k, f = m3Fehler(k), kalt = warm - W;
    return {
      promptHtml: `${name} nimmt an einem Tag ${num(W)} kWh elektrische Energie auf und gibt ${num(warm)} kWh an ${wohin} ab. Wie viel Energie kommt von der kalten Seite, und wie groß ist die Leistungszahl?`,
      felder: [
        { name: "von der kalten Seite in kWh", soll: kalt, toleranz: 0.006 * kalt, platzhalter: "kWh", hinweis: hinweisAus(f.K, 0.006 * kalt) },
        { name: "Leistungszahl", soll: z, toleranz: 0.006 * z, platzhalter: "", hinweis: hinweisAus(f.Z, 0.006 * z) },
      ],
      tipps: ["Zeichne das Energieflussdiagramm: Was hineinkommt, geht zusammen hinaus.", "Leistungszahl = Energie auf der warmen Seite : elektrische Energie"],
      musterloesungHtml: `kalte Seite: ${num(warm)} kWh − ${num(W)} kWh = <strong>${num(kalt)} kWh</strong><br>Leistungszahl = ${bruch(`${num(warm)} kWh`, `${num(W)} kWh`)} = <strong>${num(z)}</strong>`,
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

// ---------- S3: Leistungszahl ----------

function s3Fehler({ h, k, g }) {
  const Th = h + K, Tk = k + K, max = Th / (Th - Tk);
  return {
    M: [[k !== 0 ? h / (h - k) : NaN, "Im Zähler steht die Kelvin-Temperatur: T = ϑ + 273."], [Tk / (Th - Tk), "Im Zähler steht die Temperatur der warmen Seite."], [1 - Tk / Th, "Das ist der höchste Wirkungsgrad einer thermischen Maschine. Die Leistungszahl ist der Kehrwert davon."], [Th / Tk, "Geteilt wird durch den Temperaturunterschied T<sub>h</sub> − T<sub>k</sub>."]],
    W: [[max, "Das ist die höchstmögliche Leistungszahl. Die Anlage erreicht nur einen Teil davon."], [(max * 100) / g, `${g} % davon: malnehmen, nicht teilen.`]],
  };
}
const S3_KANDIDATEN = spaeter(() => [["Fußbodenheizung", [30, 35, 40]], ["Heizkörpern", [45, 50, 55, 60]], ["Warmwasserbereitung", [50, 55, 60]]].flatMap(([wozu, hh]) => hh.flatMap((h) => [["der Außenluft", [-15, -10, -5, 0, 5]], ["dem Erdreich", [5, 8, 10]], ["dem Grundwasser", [10, 12]]].flatMap(([woher, kk]) => kk.flatMap((k) => [40, 45, 50].map((g) => ({ wozu, woher, h, k, g }))))))
  .filter((x) => { const f = s3Fehler(x), max = (x.h + K) / (x.h - x.k); return verschieden([max, ...f.M.map((y) => y[0])], 0.03 * max) && verschieden([(max * x.g) / 100, ...f.W.map((y) => y[0])], 0.03 * max); }));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Welche Leistungszahl ist möglich?",
  abschnitt: "sec-waermepumpe",
  generate() {
    const x = pick(S3_KANDIDATEN()), { wozu, woher, h, k, g } = x, f = s3Fehler(x), Th = h + K, Tk = k + K, max = Th / (Th - Tk), real = (max * g) / 100;
    return {
      promptHtml: `Eine Wärmepumpe holt Energie aus ${woher} mit ${num(k)} °C und liefert sie bei ${h} °C zur ${wozu.replace("Heizkörpern", "Heizung mit Heizkörpern")}. Wie groß kann die Leistungszahl höchstens sein? Die Anlage erreicht ${g} % davon: Welche Leistungszahl hat sie? Rechne mit T = ϑ + 273.`,
      felder: [
        { name: "höchstmögliche Leistungszahl", soll: max, toleranz: 0.011 * max, platzhalter: "", hinweis: hinweisAus(f.M, 0.011 * max) },
        { name: "Leistungszahl der Anlage", soll: real, toleranz: 0.011 * real, platzhalter: "", hinweis: hinweisAus(f.W, 0.011 * real) },
      ],
      tipps: [`T<sub>h</sub> = ${Th} K, T<sub>k</sub> = ${Tk} K`, "höchstens T<sub>h</sub> : (T<sub>h</sub> − T<sub>k</sub>)"],
      musterloesungHtml: `höchstens ${bruch("T<sub>h</sub>", "T<sub>h</sub> − T<sub>k</sub>")} = ${bruch(`${Th} K`, `${Th - Tk} K`)} ${zeichen(max, 2)} <strong>${num(max, 2)}</strong><br>Anlage: ${num(g / 100)} · ${num(max, 2)} ≈ <strong>${num(real, 2)}</strong>`,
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

// ---------- K3: Wärmepumpe oder Gaskessel? ----------

function k3Fehler({ Q, z, eta, ps, pg }) {
  const W = Q / z, Kp = W * ps, Kg = (Q / (eta / 100)) * pg;
  return {
    W: [[Q * z, "Teilen: Die Wärmepumpe braucht weniger elektrische Energie, als sie liefert."], [Q - W, "Das ist der Teil aus der Umgebung. Gefragt ist die elektrische Energie."]],
    G: [[Q * (eta / 100), "Umgekehrt: Der Kessel braucht mehr Gas, als an Heizenergie herauskommt."], [Q, `Vom Gas kommen nur ${eta} % im Haus an.`]],
    S: [[Kg, "Das sind die Gaskosten. Zieh die Stromkosten der Wärmepumpe ab."], [Kp, "Das sind die Stromkosten der Wärmepumpe. Gefragt ist, wie viel sie weniger kostet."], [Kg - Q * ps, "Die Wärmepumpe braucht nur die elektrische Energie aus dem ersten Feld, nicht die ganze Heizenergie."]],
  };
}
const K3_KANDIDATEN = spaeter(() => [8000, 10000, 12000, 14000, 15000, 16000, 18000, 20000].flatMap((Q) => [3.2, 3.5, 4, 4.5, 5].flatMap((z) => [80, 85, 90, 95].flatMap((eta) => [0.24, 0.26, 0.28, 0.3].flatMap((ps) => [0.1, 0.11, 0.12].map((pg) => ({ Q, z, eta, ps, pg }))))))
  .filter((k) => { const f = k3Fehler(k), W = k.Q / k.z, Kp = W * k.ps, G = (100 * k.Q) / k.eta, S = G * k.pg - Kp; return S >= 200 && verschieden([W, ...f.W.map((x) => x[0])], 0.03 * W) && verschieden([G, ...f.G.map((x) => x[0])], 0.03 * G) && verschieden([S, ...f.S.map((x) => x[0])], 0.04 * S); }));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Wärmepumpe oder Gaskessel?",
  abschnitt: ["sec-maschinen", "sec-waermepumpe"],
  generate() {
    const k = pick(K3_KANDIDATEN()), { Q, z, eta, ps, pg } = k, f = k3Fehler(k), W = Q / z, Kp = W * ps, G = (100 * Q) / eta, Kg = G * pg, S = Kg - Kp;
    const euro = (x) => x.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return {
      promptHtml: `Ein Haus braucht im Jahr ${num(Q)} kWh zum Heizen. Eine Wärmepumpe hat im Mittel die Leistungszahl ${num(z)}, eine Kilowattstunde Strom kostet ${euro(ps)} €. Der alte Gaskessel hat den Wirkungsgrad ${eta} %, eine Kilowattstunde Gas kostet ${euro(pg)} €. Wie viel elektrische Energie braucht die Wärmepumpe, wie viel Energie steckt im Gas für den Kessel, und wie viel Euro kostet das Heizen mit der Wärmepumpe im Jahr weniger?`,
      felder: [
        { name: "elektrische Energie in kWh", soll: W, toleranz: 0.0051 * W, platzhalter: "kWh", hinweis: hinweisAus(f.W, 0.0051 * W) },
        { name: "Energie im Gas in kWh", soll: G, toleranz: 0.0051 * G, platzhalter: "kWh", hinweis: hinweisAus(f.G, 0.0051 * G) },
        { name: "Ersparnis in €", soll: S, toleranz: 0.011 * S, platzhalter: "€", hinweis: hinweisAus(f.S, 0.011 * S) },
      ],
      tipps: ["Wärmepumpe: Heizenergie geteilt durch Leistungszahl. Kessel: Heizenergie geteilt durch Wirkungsgrad.", "Rechne für beide die Kosten aus und vergleiche."],
      musterloesungHtml: `Wärmepumpe: ${bruch(`${num(Q)} kWh`, num(z))} ${zeichen(W, 0)} <strong>${num(W, 0)} kWh</strong>, Kosten ${num(W, 0)} · ${euro(ps)} € ≈ ${num(Kp, 0)} €<br>Kessel: ${bruch(`${num(Q)} kWh`, num(eta / 100))} ${zeichen(G, 0)} <strong>${num(G, 0)} kWh</strong>, Kosten ${num(G, 0)} · ${euro(pg)} € ≈ ${num(Kg, 0)} €<br>Ersparnis: ${num(Kg, 0)} € − ${num(Kp, 0)} € ≈ <strong>${num(S, 0)} €</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
