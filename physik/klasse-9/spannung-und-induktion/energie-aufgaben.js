// Die acht Übungsaufgaben zu „Bereitstellung und Nutzung von Energie“ — zwei je Stufe:
//   einfach   — nutzbare Energie aus Wirkungsgrad (1); Kilowattstunden eines Geräts (2)
//   mittel    — Wirkungsgrad aus zwei Energien (1); Jahresertrag einer Solaranlage (2)
//   schwierig — Fläche einer Solaranlage für einen Verbrauch, mit Probe (2); Pumpspeicher: gespeichert und zurück (3)
//   komplex   — Kraftwerk: eingesetzte Energie und versorgte Haushalte (1 und 2); CO₂ aus Braunkohle (1 und 4)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch } from "./gemeinsam.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > eps));
}
const G = 9.81;

// ---------- E1: Nutzbare Energie ----------

function e1Fehler({ p, w }) {
  return [
    [w * (1 - p / 100), "Das ist die Abwärme. Nutzbar ist der Anteil η: W_nutz = η · W_ein."],
    [w / (p / 100), "Geteilt statt malgenommen: Nutzbar ist weniger als eingesetzt, W_nutz = η · W_ein."],
    [w * p, `Den Prozentsatz als Dezimalzahl nehmen: ${p} % = ${num(p / 100, 2)}.`],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [p, was] of [[40, "ein Braunkohlekraftwerk"], [45, "ein Steinkohlekraftwerk"], [60, "ein Gas-und-Dampf-Kraftwerk"], [33, "ein Kernkraftwerk"], [35, "ein älteres Kohlekraftwerk"]])
    for (const w of [500, 800, 1000, 1200, 1500, 2000, 2400, 2500, 3000]) if (glatt((w * p) / 100, 2)) l.push({ p, was, w });
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wie viel kommt heraus?",
  abschnitt: "sec-kraftwerk",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon((k.w * k.p) / 100, e1Fehler(k)), 0.02);
    const { p, was, w } = k, wn = (w * p) / 100;
    return {
      promptHtml: `In ${was} mit dem Wirkungsgrad ${p} % werden in jeder Sekunde ${w} MJ chemische Energie eingesetzt. Wie viel elektrische Energie (in MJ) liefert es in jeder Sekunde?`,
      correct: r2(wn), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(k)),
      tipps: ["Der Wirkungsgrad ist der Anteil der eingesetzten Energie, der nutzbar herauskommt.", `W_nutz = η · W_ein mit η = ${p} % = ${num(p / 100, 2)}.`],
      musterloesungHtml: `W<sub>nutz</sub> = η · W<sub>ein</sub> = ${num(p / 100, 2)} · ${w} MJ = <strong>${zwei(wn)} MJ</strong>`,
    };
  },
};

// ---------- E2: Kilowattstunden ----------

const GERAETE = [[2000, "Ein Wasserkocher"], [1200, "Ein Föhn"], [800, "Eine Mikrowelle"], [60, "Eine Lampe"], [150, "Ein Fernseher"], [2400, "Ein Backofen"], [1500, "Ein Heizlüfter"], [9, "Eine LED-Lampe"]];
function e2Fehler({ P, t }) {
  return [
    [(P * t) / 1000, "Die Minuten müssen noch in Stunden umgerechnet werden: 1 h = 60 min."],
    [(P * t) / 60, "Das sind Wattstunden (Wh). 1 kWh = 1000 Wh."],
    [P * t, "Leistung in kW und Zeit in h einsetzen: W = P · t."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [P, was] of GERAETE) for (const t of [3, 6, 10, 12, 15, 20, 30, 45, 60, 90, 120, 240]) if (glatt((P * t) / 60000, 3)) l.push({ P, was, t });
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie viele Kilowattstunden?",
  abschnitt: "sec-regenerativ",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon((k.P * k.t) / 60000, e2Fehler(k)), 0.0011);
    const { P, was, t } = k, w = (P * t) / 60000;
    return {
      promptHtml: `${was} mit ${P} W ist ${t} Minuten eingeschaltet. Wie viel Energie (in kWh) setzt er um?`,
      correct: w, tolerance: 0.00051,
      hinweis: hinweisAus(e2Fehler(k), 0.00051),
      tipps: ["W = P · t; für kWh die Leistung in kW und die Zeit in h einsetzen.", `${P} W = ${num(P / 1000, 3)} kW, ${t} min = ${t} : 60 h.`],
      musterloesungHtml: `P = ${P} W = ${num(P / 1000, 3)} kW, t = ${t} min = ${bruch(t, 60)} h<br>W = P · t = ${num(P / 1000, 3)} kW · ${bruch(t, 60)} h = <strong>${num(w, 3)} kWh</strong>`,
    };
  },
};

// ---------- M1: Wirkungsgrad aus zwei Energien ----------

function m1Fehler({ ein, nutz }) {
  return [
    [(100 * ein) / nutz, "Umgekehrt: η = W_nutz : W_ein. Ein Wirkungsgrad ist nie größer als 100 %."],
    [(100 * (ein - nutz)) / ein, "Das ist der Anteil der Abwärme. Gefragt ist der nutzbare Anteil."],
    [nutz / ein, `Das ist η als Dezimalzahl. In Prozent: mal 100.`],
  ];
}
// Je Fall nur Wirkungsgrade, die es wirklich gibt.
const M1_FAELLE = [["Ein Elektromotor", "elektrische Energie", "Bewegungsenergie", [75, 80, 85, 90]], ["Ein Generator", "Bewegungsenergie", "elektrische Energie", [90, 95]], ["Ein Kraftwerk", "chemische Energie", "elektrische Energie", [35, 40, 45, 60]], ["Eine LED-Lampe", "elektrische Energie", "Licht", [25, 30, 35, 40]], ["Ein Wasserkraftwerk", "Lageenergie des Wassers", "elektrische Energie", [80, 85, 90]]];
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [wer, von, zu, ps] of M1_FAELLE) for (const ein of [40, 50, 80, 120, 200, 250, 400, 500]) for (const p of ps)
    if (glatt((ein * p) / 100, 1)) l.push({ wer, von, zu, ein, nutz: (ein * p) / 100 });
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie groß ist der Wirkungsgrad?",
  abschnitt: "sec-kraftwerk",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon((100 * k.nutz) / k.ein, m1Fehler(k)), 0.02);
    const { wer, von, zu, ein, nutz } = k, eta = (100 * nutz) / ein;
    return {
      promptHtml: `${wer} bekommt ${num(ein, 1)} kJ ${von} und gibt ${num(nutz, 1)} kJ ${zu} ab. Wie groß ist sein Wirkungsgrad (in %)?`,
      correct: r2(eta), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(k)),
      tipps: ["η = W_nutz : W_ein", "Das Ergebnis mal 100 ergibt Prozent."],
      musterloesungHtml: `η = ${bruch("W<sub>nutz</sub>", "W<sub>ein</sub>")} = ${bruch(num(nutz, 1) + " kJ", num(ein, 1) + " kJ")} = ${num(nutz / ein, 4)} = <strong>${zwei(eta)} %</strong>`,
    };
  },
};

// ---------- M2: Jahresertrag einer Solaranlage ----------

function m2Fehler({ a, p }) {
  return [
    [1000 * a, "Der Wirkungsgrad fehlt: Nur ein Teil der Sonnenenergie wird elektrische Energie."],
    [1000 * a * p, `Den Prozentsatz als Dezimalzahl nehmen: ${p} % = ${num(p / 100, 2)}.`],
    [(1000 * p) / 100, "Die Fläche fehlt: 1000 kWh treffen auf jeden Quadratmeter."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const a of [8, 10, 12, 15, 18, 20, 24, 25, 30, 35, 40, 45, 50, 60]) for (const p of [12, 15, 16, 18, 20]) l.push({ a, p });
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Was liefert die Solaranlage?",
  abschnitt: "sec-regenerativ",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon((1000 * k.a * k.p) / 100, m2Fehler(k)), 0.02);
    const { a, p } = k, w = (1000 * a * p) / 100;
    return {
      promptHtml: `Eine Solaranlage hat ${a} m² Fläche und den Wirkungsgrad ${p} %. Auf jeden Quadratmeter treffen im Jahr 1000 kWh Sonnenenergie. Wie viel elektrische Energie (in kWh) liefert sie im Jahr?`,
      correct: w, tolerance: TOL,
      hinweis: hinweisAus(m2Fehler(k)),
      tipps: ["Erst die Sonnenenergie auf die ganze Fläche, dann der Anteil, den die Anlage umwandelt.", "W_Jahr = 1000 kWh/(m² · a) · A · η"],
      musterloesungHtml: `W<sub>Jahr</sub> = 1000 ${bruch("kWh", "m² · a")} · ${a} m² · ${num(p / 100, 2)} = <strong>${num(w, 0)} kWh</strong>`,
    };
  },
};

// ---------- S1: Fläche für einen Verbrauch (Umkehraufgabe, mit Probe) ----------

function s1Fehler({ w, p }) {
  return [
    [w / 1000, "Der Wirkungsgrad fehlt: Die Anlage wandelt nur einen Teil der Sonnenenergie um — sie muss größer sein."],
    [(w * p) / 100 / 1000, "Mit η malgenommen statt durch η geteilt: Weniger Wirkungsgrad braucht mehr Fläche, nicht weniger."],
    [w / (1000 * p), `Den Prozentsatz als Dezimalzahl nehmen: ${p} % = ${num(p / 100, 2)}.`],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const w of [2400, 3000, 3200, 3500, 3600, 4000, 4500, 4800, 6000]) for (const p of [12, 15, 16, 18, 20]) if (glatt(w / (10 * p), 2)) l.push({ w, p });
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie groß muss die Anlage sein?",
  abschnitt: "sec-regenerativ",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon(k.w / (10 * k.p), s1Fehler(k)), 0.02);
    const { w, p } = k, a = w / (10 * p);
    return {
      promptHtml: `Ein Haushalt braucht im Jahr ${w} kWh. Wie groß (in m²) muss eine Solaranlage mit dem Wirkungsgrad ${p} % sein, damit sie übers Jahr so viel liefert? Auf jeden Quadratmeter treffen im Jahr 1000 kWh.`,
      correct: r2(a), tolerance: TOL,
      hinweis: hinweisAus(s1Fehler(k)),
      tipps: ["W_Jahr = 1000 kWh/m² · A · η — stell nach A um.", "A = W_Jahr : (1000 kWh/m² · η)"],
      musterloesungHtml: `A = ${bruch("W<sub>Jahr</sub>", "1000 kWh/m² · η")} = ${bruch(w + " kWh", "1000 kWh/m² · " + num(p / 100, 2))} = <strong>${zwei(a)} m²</strong><br>Probe: 1000 kWh/m² · ${zwei(a)} m² · ${num(p / 100, 2)} = ${num(1000 * a * p / 100, 1)} kWh ✓`,
    };
  },
};

// ---------- S2: Pumpspeicher — gespeichert und zurück ----------

function s2Fehler({ v, h }) {
  const w = (v * 1000 * G * h) / 3.6e6;
  return {
    W: [[w / 1000, "Die Masse fehlt noch: 1 m³ Wasser hat 1000 kg."], [w * 3.6e6, "Das ist die Energie in J. 1 kWh = 3.600.000 J."], [w / G, "Der Ortsfaktor fehlt: Die Gewichtskraft ist F_G = m · g mit g = 9,81 N/kg."]],
    Z: [[w / 0.75, "Durch 0,75 geteilt statt malgenommen: Es kommt weniger zurück, als gespeichert ist."], [w * 0.25, "Das ist der Teil, der verloren geht. Zurück kommen 75 %."], [w, "Beim Zurückgewinnen gehen etwa 25 % verloren: W_nutz = 0,75 · W."]],
  };
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const v of [3600, 7200, 10800, 14400, 18000, 36000]) for (const h of [100, 120, 150, 200, 250, 300, 400]) {
    const w = (v * 1000 * G * h) / 3.6e6, F = s2Fehler({ v, h });
    if (glatt(w, 2) && glatt(0.75 * w, 2) && verschieden([w, ...F.W.map((x) => x[0])], 0.02) && verschieden([0.75 * w, ...F.Z.map((x) => x[0])], 0.02)) l.push({ v, h });
  }
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Gespeichert und zurück",
  abschnitt: "sec-speicher",
  generate() {
    const k = pick(S2_KANDIDATEN()), { v, h } = k, w = (v * 1000 * G * h) / 3.6e6, F = s2Fehler(k);
    return {
      promptHtml: `Ein kleines Pumpspeicherwerk pumpt ${num(v, 0)} m³ Wasser ${h} m hoch (g = 9,81 N/kg, 1 m³ Wasser hat 1000 kg). Wie viel Energie (in kWh) ist gespeichert, und wie viel (in kWh) kommt beim Zurückfließen als elektrische Energie heraus, wenn 75 % zurückgewonnen werden?`,
      felder: [
        { name: "gespeichert in kWh", soll: w, toleranz: TOL, platzhalter: "W", hinweis: hinweisAus(F.W) },
        { name: "zurück in kWh", soll: 0.75 * w, toleranz: TOL, platzhalter: "W_nutz", hinweis: hinweisAus(F.Z) },
      ],
      tipps: ["W = m · g · h mit m in kg, dann in kWh umrechnen: 1 kWh = 3.600.000 J.", "Zurück kommt 0,75 · W."],
      musterloesungHtml: `m = ${num(v, 0)} m³ · 1000 kg/m³ = ${num(v * 1000, 0)} kg<br>W = m · g · h = ${num(v * 1000, 0)} kg · 9,81 N/kg · ${h} m = ${num(v * 1000 * G * h, 0)} J = ${bruch(num(v * 1000 * G * h, 0) + " J", "3.600.000 J/kWh")} = <strong>${zwei(w)} kWh</strong><br>zurück: 0,75 · ${zwei(w)} kWh = <strong>${zwei(0.75 * w)} kWh</strong>`,
    };
  },
};

// ---------- K1: Kraftwerk — eingesetzte Energie und versorgte Haushalte ----------

function k1Fehler({ P, eta, std }) {
  return {
    E: [[P * eta, "Malgenommen statt geteilt: Eingesetzt wird mehr, als herauskommt — W_ein = W_nutz : η."], [P, "Das ist die elektrische Energie je Sekunde. Eingesetzt wird mehr: W_ein = W_nutz : η."], [P / eta - P, "Das ist die Abwärme je Sekunde. Gefragt ist die ganze eingesetzte Energie."]],
    N: [[(P * std) / 3500, "MW in kW umrechnen: 1 MW = 1000 kW. Dann ergibt MW mal h die Energie in MWh, nicht in kWh."], [(P * 1000 * 8760) / 3500, `Das Kraftwerk läuft nicht das ganze Jahr (8760 h), sondern ${std} h.`], [((P / eta) * 1000 * std) / 3500, "Versorgt werden die Haushalte mit der elektrischen Energie, nicht mit der eingesetzten."]],
  };
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const P of [200, 300, 400, 500, 600, 800, 900, 1000, 1200]) for (const eta of [0.4, 0.45, 0.6]) for (const std of [3500, 5250, 7000]) {
    const E = P / eta, N = (P * 1000 * std) / 3500, F = k1Fehler({ P, eta, std });
    if (glatt(E, 1) && glatt(N, 0) && verschieden([E, ...F.E.map((x) => x[0])], 0.02) && verschieden([N, ...F.N.map((x) => x[0])], 0.5)) l.push({ P, eta, std });
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Ein Kraftwerk für eine Stadt",
  abschnitt: ["sec-kraftwerk", "sec-regenerativ"],
  generate() {
    const k = pick(K1_KANDIDATEN()), { P, eta, std } = k, E = P / eta, N = (P * 1000 * std) / 3500, F = k1Fehler(k);
    return {
      promptHtml: `Ein Kraftwerk mit dem Wirkungsgrad ${num(eta * 100, 0)} % liefert die elektrische Leistung ${P} MW und läuft im Jahr ${std} Stunden. Wie viel chemische Energie (in MJ) wird in jeder Sekunde eingesetzt? Wie viele Haushalte mit je 3500 kWh im Jahr kann es versorgen?`,
      felder: [
        { name: "eingesetzt in 1 s, in MJ", soll: E, toleranz: 0.051, platzhalter: "W_ein", hinweis: hinweisAus(F.E, 0.051) },
        { name: "Zahl der Haushalte", soll: N, toleranz: 0.01, platzhalter: "Haushalte", hinweis: hinweisAus(F.N, 0.01) },
      ],
      tipps: [`${P} MW heißt: ${P} MJ elektrische Energie in jeder Sekunde. W_ein = W_nutz : η.`, "Energie im Jahr: P · t mit P in kW und t in h ergibt kWh; dann durch 3500 kWh je Haushalt teilen."],
      musterloesungHtml: `W<sub>ein</sub> = ${bruch("W<sub>nutz</sub>", "η")} = ${bruch(P + " MJ", num(eta, 2))} = <strong>${num(E, 1)} MJ</strong> in jeder Sekunde<br>` +
        `im Jahr: W = ${num(P * 1000, 0)} kW · ${std} h = ${num(P * 1000 * std, 0)} kWh; ${bruch(num(P * 1000 * std, 0) + " kWh", "3500 kWh")} = <strong>${num(N, 0)} Haushalte</strong>`,
    };
  },
};

// ---------- K2: CO₂ aus Braunkohle ----------

function k2Fehler({ mk, P }) {
  const mc = 0.3 * mk, co2 = (mc * 44) / 12;
  return {
    C: [[mc, "Das ist erst der Kohlenstoff. Beim Verbrennen kommt Sauerstoff dazu: aus 12 g Kohlenstoff werden 44 g CO₂."], [(mk * 44) / 12, "Nur 30 % der Braunkohle sind Kohlenstoff."], [(mc * 12) / 44, "Umgekehrt: Das CO₂ ist schwerer als der Kohlenstoff, mal 44 : 12."]],
    K: [[co2 / (P * 1000), "In kg umrechnen: 1 t = 1000 kg; die Energie in einer Stunde ist P · 1 h."], [(co2 * 1000) / P, "Das ist kg je MWh. 1 MWh = 1000 kWh."], [(mc * 1000) / (P * 1000), "Mit der Masse des Kohlenstoffs statt mit der des CO₂ gerechnet."]],
  };
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const mk of [300, 400, 500, 600, 800, 900, 1000, 1200]) for (const P of [250, 300, 400, 500, 600, 750, 800, 1000]) {
    const co2 = 1.1 * mk, kg = co2 / P, F = k2Fehler({ mk, P });
    if (glatt(co2, 1) && glatt(kg, 2) && kg >= 0.9 && kg <= 1.3 && verschieden([co2, ...F.C.map((x) => x[0])], 0.02) && verschieden([kg, ...F.K.map((x) => x[0])], 0.02)) l.push({ mk, P });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie viel CO₂ je Kilowattstunde?",
  abschnitt: ["sec-kraftwerk", "sec-klima"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { mk, P } = k, mc = 0.3 * mk, co2 = (mc * 44) / 12, kg = co2 / P, F = k2Fehler(k);
    return {
      promptHtml: `Ein Braunkohlekraftwerk verbrennt in einer Stunde ${mk} t Braunkohle, die zu 30 % aus Kohlenstoff besteht, und liefert dabei die elektrische Leistung ${P} MW. Wie viel CO₂ (in t) entsteht in dieser Stunde, und wie viel kg CO₂ sind das je Kilowattstunde elektrischer Energie?`,
      felder: [
        { name: "CO₂ in t", soll: co2, toleranz: TOL, platzhalter: "m", hinweis: hinweisAus(F.C) },
        { name: "kg CO₂ je kWh", soll: kg, toleranz: TOL, platzhalter: "kg/kWh", hinweis: hinweisAus(F.K) },
      ],
      tipps: ["Aus 12 g Kohlenstoff werden 44 g CO₂ — also mal 44 : 12.", `In einer Stunde liefert das Kraftwerk ${P} MW · 1 h = ${num(P * 1000, 0)} kWh.`],
      musterloesungHtml: `Kohlenstoff: 0,3 · ${mk} t = ${num(mc, 1)} t; CO₂: ${num(mc, 1)} t · ${bruch("44", "12")} = <strong>${zwei(co2)} t</strong><br>` +
        `elektrische Energie in 1 h: ${P} MW · 1 h = ${num(P * 1000, 0)} kWh; ${bruch(num(co2 * 1000, 0) + " kg", num(P * 1000, 0) + " kWh")} = <strong>${zwei(kg)} kg je kWh</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
