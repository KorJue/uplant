// Die zwölf Übungsaufgaben zu „Werkzeuge erleichtern die Arbeit“ — drei je Stufe:
//   einfach   — Kraft an der schiefen Ebene (1); Hubarbeit (2); innere Energie durch Reibung (5)
//   mittel    — Hebelgesetz: Kraft am langen Arm (3); Flaschenzug: Zugkraft für eine Masse (4); Rutschweg aus der Bewegungsenergie (5)
//   schwierig — Rampenlänge für eine Höchstkraft, mit Probe (1); Weg des Kraftendes am Hebel (3, mit 2); Bewegungsenergie beim Loslassen (5)
//   komplex   — Arbeit über die Rampe (1 und 2); wie viele Seilstücke mindestens? (4); Rutschweg nach dem Loslassen (5)
// Der optionale Abschnitt 6 (Anhalteweg) bekommt keine Pflichtaufgabe.
//
// Ergebnisse auf zwei Nachkommastellen, die Zahl der Seilstücke ganzzahlig. Jeder vorgesehene Fehler hat einen eigenen
// Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const bruch = (z, n) => `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
const g = 9.81;

// ---------- E1: Kraft an der schiefen Ebene ----------

function e1Fehler({ FG, h, l }) {
  return [
    [(FG * l) / h, "Bruch umgedreht: Je länger die Rampe, desto kleiner die Kraft. F = F<sub>G</sub> · h : l."],
    [FG, "Das ist die Gewichtskraft — so viel bräuchte man nur beim senkrechten Heben."],
    [FG * h * l, "Malgenommen statt geteilt: F = F<sub>G</sub> · h : l."],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const FG of [200, 300, 400, 450, 500, 600, 750, 800, 900, 1000, 1200]) for (const h of [0.5, 0.6, 0.8, 1, 1.2, 1.5]) for (const len of [2, 2.5, 3, 4, 5, 6, 8]) {
    if (len > 2 * h && glatt((FG * h) / len, 2)) l.push({ FG, h, l: len });
  }
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Kraft an der Rampe",
  abschnitt: "sec-schiefe-ebene",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon((k.FG * k.h) / k.l, e1Fehler(k)), 0.02);
    const { FG, h, l } = k, F = (FG * h) / l;
    return {
      promptHtml: `Eine Kiste mit der Gewichtskraft ${num(FG)} N wird ohne Reibung eine ${num(l, 1)} m lange Rampe auf ${num(h, 1)} m Höhe hinaufgezogen. Welche Kraft (in N) ist dafür nötig?`,
      correct: r2(F), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(k)),
      tipps: ["Kraft mal Weg ist bei jeder Rampe so groß wie Gewichtskraft mal Höhe: F · l = F<sub>G</sub> · h.", `F = F<sub>G</sub> · ${bruch("h", "l")}`],
      musterloesungHtml: `F = F<sub>G</sub> · ${bruch("h", "l")} = ${num(FG)} N · ${bruch(num(h, 1) + " m", num(l, 1) + " m")} = <strong>${zwei(F)} N</strong>`,
    };
  },
};

// ---------- E2: Hubarbeit ----------

function e2Fehler({ m, h }) {
  return [
    [m * h, "Das ist Masse mal Höhe. In W = F · s gehört die Kraft: F<sub>G</sub> = m · g."],
    [m * g, "Das ist die Gewichtskraft. Die Arbeit ist Kraft mal Weg: W = F<sub>G</sub> · h."],
    [(m * g) / h, "Geteilt statt malgenommen: W = F<sub>G</sub> · h."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50]) for (const h of [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4]) {
    if (glatt(m * g * h, 2)) l.push({ m, h, was: pick(["eine Kiste Mineralwasser", "einen Umzugskarton", "einen Sack Blumenerde", "eine Werkzeugkiste"]) });
  }
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie viel Arbeit beim Hochtragen?",
  abschnitt: "sec-arbeit",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.m * g * k.h, e2Fehler(k)), 0.02);
    const { m, h, was } = k, FG = m * g, W = FG * h;
    return {
      promptHtml: `Caroline trägt ${was} (${num(m)} kg) eine Treppe hinauf, ${num(h, 1)} m hoch. Wie groß ist die Hubarbeit (in J)? Rechne mit g = 9,81 N/kg.`,
      correct: r2(W), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(k)),
      tipps: ["Erst die Gewichtskraft: F<sub>G</sub> = m · g.", "Hubarbeit: W = F<sub>G</sub> · h, in N · m = J."],
      musterloesungHtml: `F<sub>G</sub> = ${num(m)} kg · 9,81 ${bruch("N", "kg")} = ${num(FG, 2)} N<br>W = F<sub>G</sub> · h = ${num(FG, 2)} N · ${num(h, 1)} m = <strong>${zwei(W)} J</strong>`,
    };
  },
};

// ---------- E3: Wie viel Energie geht in die Erwärmung? ----------

function e3Fehler({ m, FR, s }) {
  return [
    [m * g * s, "Mit der Gewichtskraft rechnet man beim Heben. Hier wird die Kiste nicht höher — entgegen wirkt nur die Reibung: ΔE = F<sub>R</sub> · s."],
    [FR / s, "Geteilt statt malgenommen: Je länger der Weg, desto mehr Energie. ΔE = F<sub>R</sub> · s."],
    [FR, "Das ist die Reibungskraft in Newton. Gesucht ist die Energie: ΔE = F<sub>R</sub> · s, in Joule."],
  ];
}
const E3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [5, 8, 10, 12, 20, 25]) for (const FR of [12, 15, 18, 20, 25, 30, 40, 45, 60]) for (const s of [1.5, 2, 2.5, 3, 4, 5, 6, 8]) {
    // Eine glaubhafte Reibung: zwischen einem Zehntel und der Hälfte der Gewichtskraft.
    if (FR >= m && FR <= 5 * m) l.push({ m, FR, s });
  }
  return l;
});
const E3 = {
  schwierigkeit: "einfach",
  titel: "Energie beim Schieben",
  abschnitt: "sec-energie",
  generate() {
    const k = ohneKollision(E3_KANDIDATEN(), (k) => werteVon(k.FR * k.s, e3Fehler(k)), 0.02);
    const { m, FR, s } = k, was = pick(["eine Kiste", "eine Kommode", "eine Getränkekiste"]);
    return {
      promptHtml: `Petra schiebt ${was} (${num(m)} kg) mit gleichbleibender Geschwindigkeit ${num(s, 1)} m weit über den Boden. Die Gleitreibung beträgt ${num(FR)} N. Wie viel Energie (in J) wird dabei durch Reibung zu innerer Energie?`,
      correct: r2(FR * s), tolerance: TOL,
      hinweis: hinweisAus(e3Fehler(k)),
      tipps: ["Überlege zuerst, welche Kraft hier längs des Weges bremst.", "Die Reibung überträgt die Energie ΔE = F<sub>R</sub> · s."],
      musterloesungHtml: `ΔE = F<sub>R</sub> · s = ${num(FR)} N · ${num(s, 1)} m = <strong>${zwei(FR * s)} J</strong><br>Die Masse braucht man hier nicht: Die Kiste wird nicht gehoben.`,
    };
  },
};

// ---------- M1: Hebelgesetz ----------

function m1Fehler({ F2, a2, a1 }) {
  return [
    [(F2 * a1) / a2, "Arme vertauscht: Am langen Arm braucht man die kleinere Kraft. F₁ = F₂ · a₂ : a₁."],
    [F2, "Mit gleich großer Kraft wäre der Hebel nur bei gleich langen Armen im Gleichgewicht."],
    [F2 * a2 * a1, "Malgenommen statt geteilt: F₁ · a₁ = F₂ · a₂, also F₁ = F₂ · a₂ : a₁."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const F2 of [200, 300, 400, 500, 600, 800, 1000, 1200, 1500]) for (const a2 of [5, 8, 10, 12, 15, 20, 25]) for (const a1 of [40, 50, 60, 75, 80, 100, 120, 150]) {
    if (a1 > a2 && glatt((F2 * a2) / a1, 2)) l.push({ F2, a2, a1, was: pick(["Brechstange", "Wippe", "Hebelstange"]) });
  }
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Mit dem langen Arm",
  abschnitt: "sec-hebel",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon((k.F2 * k.a2) / k.a1, m1Fehler(k)), 0.02);
    const { F2, a2, a1, was } = k, F1 = (F2 * a2) / a1;
    return {
      promptHtml: `Mit einer ${was} soll eine Last angehoben werden, die mit ${num(F2)} N drückt. Die Last greift ${num(a2)} cm vom Drehpunkt an, die Hand ${num(a1)} cm auf der anderen Seite. Mit welcher Kraft (in N) muss man mindestens drücken?`,
      correct: r2(F1), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(k)),
      tipps: ["Hebelgesetz: F₁ · a₁ = F₂ · a₂.", `F₁ = F₂ · ${bruch("a₂", "a₁")} — die Einheit cm kürzt sich weg.`],
      musterloesungHtml: `F₁ = F₂ · ${bruch("a₂", "a₁")} = ${num(F2)} N · ${bruch(num(a2) + " cm", num(a1) + " cm")} = <strong>${zwei(F1)} N</strong>`,
    };
  },
};

// ---------- M2: Flaschenzug — Zugkraft für eine Masse ----------

function m2Fehler({ m, n }) {
  return [
    [m * g, "Das ist die ganze Gewichtskraft. Sie verteilt sich auf die tragenden Seilstücke: F = F<sub>G</sub> : n."],
    [m / n, "Die Masse ist keine Kraft: erst F<sub>G</sub> = m · g, dann durch n teilen."],
    [m * g * n, "Malgenommen statt geteilt: Mehr Seilstücke machen die Kraft kleiner. F = F<sub>G</sub> : n."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [20, 25, 40, 50, 60, 75, 80, 100, 120, 150, 200, 240, 300]) for (const n of [2, 3, 4, 5, 6]) {
    if (glatt((m * g) / n, 2)) l.push({ m, n });
  }
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Zugkraft am Flaschenzug",
  abschnitt: "sec-flaschenzug",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon((k.m * g) / k.n, m2Fehler(k)), 0.02);
    const { m, n } = k, FG = m * g, F = FG / n;
    return {
      promptHtml: `An einem Flaschenzug mit ${n} tragenden Seilstücken hängt eine Last von ${num(m)} kg. Mit welcher Kraft (in N) muss man am Seil ziehen, um sie langsam zu heben? Reibung und Rollen bleiben unberücksichtigt; g = 9,81 N/kg.`,
      correct: r2(F), tolerance: TOL,
      hinweis: hinweisAus(m2Fehler(k)),
      tipps: ["Gewichtskraft der Last: F<sub>G</sub> = m · g.", `Die ${n} Seilstücke teilen sich die Last: F = F<sub>G</sub> : n.`],
      musterloesungHtml: `F<sub>G</sub> = ${num(m)} kg · 9,81 ${bruch("N", "kg")} = ${num(FG, 2)} N<br>F = ${bruch("F<sub>G</sub>", "n")} = ${bruch(num(FG, 2) + " N", String(n))} = <strong>${zwei(F)} N</strong>`,
    };
  },
};

// ---------- M3: Wie weit rutscht der Eisstock? ----------

function m3Fehler({ E, FR }) {
  return [
    [E * FR, "Malgenommen statt geteilt: Aus ΔE = F<sub>R</sub> · s folgt s = ΔE : F<sub>R</sub>."],
    [FR / E, "Bruch umgedreht: s = ΔE : F<sub>R</sub>. Je mehr Energie, desto weiter rutscht er."],
    [E - FR, "Joule und Newton lassen sich nicht voneinander abziehen. s = ΔE : F<sub>R</sub>."],
  ];
}
const M3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const E of [18, 20, 24, 27, 30, 33, 36, 40, 42, 45, 48, 50, 54, 60, 63, 66, 72, 75, 80, 90]) for (const FR of [1.2, 1.5, 2, 2.4, 2.5, 3, 4, 5, 6]) {
    if (glatt(E / FR, 2) && E / FR >= 5 && E / FR <= 40) l.push({ E, FR });
  }
  return l;
});
const M3 = {
  schwierigkeit: "mittel",
  titel: "Wie weit rutscht der Eisstock?",
  abschnitt: "sec-energie",
  generate() {
    const k = ohneKollision(M3_KANDIDATEN(), (k) => werteVon(k.E / k.FR, m3Fehler(k)), 0.02);
    const { E, FR } = k, wer = pick(["Simone", "Thomas", "Caroline", "Michael"]);
    return {
      promptHtml: `${wer} lässt einen Eisstock los. Er hat in diesem Moment eine Bewegungsenergie von ${num(E)} J; auf dem Eis bremst ihn eine Reibungskraft von ${num(FR, 1)} N. Wie weit (in m) rutscht er, bis er liegen bleibt?`,
      correct: r2(E / FR), tolerance: TOL,
      hinweis: hinweisAus(m3Fehler(k)),
      tipps: ["Am Ende ist die ganze Bewegungsenergie zu innerer Energie geworden.", "F<sub>R</sub> · s = ΔE — löse nach s auf."],
      musterloesungHtml: `F<sub>R</sub> · s = ΔE, also s = ${bruch("ΔE", "F<sub>R</sub>")} = ${bruch(num(E) + " J", num(FR, 1) + " N")} = <strong>${zwei(E / FR)} m</strong><br><em>Probe:</em> ${num(FR, 1)} N · ${zwei(E / FR)} m = ${num(E)} J ✓`,
    };
  },
};

// ---------- S1: Rampenlänge für eine Höchstkraft (mit Probe) ----------

function s1Fehler({ FG, h, F }) {
  return [
    [(F * h) / FG, "Bruch umgedreht: Je kleiner die erlaubte Kraft, desto länger muss die Rampe sein. l = F<sub>G</sub> · h : F."],
    [FG / F, "Die Höhe fehlt: F · l = F<sub>G</sub> · h, also l = F<sub>G</sub> · h : F."],
    [(FG * h) / F - h, "Das ist der Unterschied zwischen Rampenlänge und Höhe. Gefragt ist die ganze Länge l."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const FG of [400, 500, 600, 800, 900, 1000, 1200, 1500, 2000]) for (const h of [0.4, 0.5, 0.6, 0.8, 1, 1.2]) for (const F of [100, 120, 150, 160, 200, 240, 250, 300]) {
    const len = (FG * h) / F;
    if (F < FG / 2 && glatt(len, 2) && len <= 12) l.push({ FG, h, F });
  }
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie lang muss die Rampe sein?",
  abschnitt: "sec-schiefe-ebene",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon((k.FG * k.h) / k.F, s1Fehler(k)), 0.02);
    const { FG, h, F } = k, l = (FG * h) / F;
    return {
      promptHtml: `Thomas kann mit höchstens ${num(F)} N ziehen. Er will eine Kiste (Gewichtskraft ${num(FG)} N) ohne Reibung über eine Rampe auf ${num(h, 1)} m Höhe bringen. Wie lang (in m) muss die Rampe mindestens sein?`,
      correct: r2(l), tolerance: TOL,
      hinweis: hinweisAus(s1Fehler(k)),
      tipps: ["F · l = F<sub>G</sub> · h — gesucht ist diesmal l.", `l = ${bruch("F<sub>G</sub> · h", "F")}`],
      musterloesungHtml: `l = ${bruch("F<sub>G</sub> · h", "F")} = ${bruch(`${num(FG)} N · ${num(h, 1)} m`, `${num(F)} N`)} = <strong>${zwei(l)} m</strong><br>` +
        `<em>Probe:</em> F · l = ${num(F)} N · ${zwei(l)} m = ${num(F * r2(l), 2)} N · m und F<sub>G</sub> · h = ${num(FG)} N · ${num(h, 1)} m = ${num(FG * h, 2)} N · m ✓`,
    };
  },
};

// ---------- S2: Weg des Kraftendes am Hebel ----------

function s2Fehler({ a1, a2, hl }) {
  return [
    [(hl * a2) / a1, "Verhältnis umgedreht: Das Ende am langen Arm bewegt sich weiter als die Last, nicht weniger."],
    [hl, "Beide Enden bewegen sich nicht gleich weit — die Wege verhalten sich wie die Arme: a₁ : a₂."],
    [hl * (a1 - a2), "Die Wege verhalten sich wie die Arme: s₁ = s₂ · a₁ : a₂."],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const a2 of [10, 15, 20, 25, 30, 40]) for (const a1 of [50, 60, 75, 80, 100, 120, 150, 200]) for (const hl of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]) {
    if (a1 > a2 && glatt((hl * a1) / a2, 2)) l.push({ a1, a2, hl, F2: pick([300, 400, 600, 800, 1200]) });
  }
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie weit hinunterdrücken?",
  abschnitt: ["sec-arbeit", "sec-hebel"],
  generate() {
    const k = ohneKollision(S2_KANDIDATEN(), (k) => werteVon((k.hl * k.a1) / k.a2, s2Fehler(k)), 0.02);
    const { a1, a2, hl, F2 } = k, s1 = (hl * a1) / a2, F1 = (F2 * a2) / a1;
    return {
      promptHtml: `Ein Hebel hat einen Lastarm von ${num(a2)} cm und einen Kraftarm von ${num(a1)} cm. Eine Last von ${num(F2)} N soll um ${num(hl, 1)} cm angehoben werden. Um wie viel Zentimeter muss man das Ende des Kraftarms hinunterdrücken?`,
      correct: r2(s1), tolerance: TOL,
      hinweis: hinweisAus(s2Fehler(k)),
      tipps: ["Beim Drehen bewegen sich die Enden im Verhältnis der Arme.", "Goldene Regel: Die Kraft ist um a₁ : a₂ kleiner, also ist der Weg um a₁ : a₂ länger."],
      musterloesungHtml: `s₁ = s₂ · ${bruch("a₁", "a₂")} = ${num(hl, 1)} cm · ${bruch(num(a1) + " cm", num(a2) + " cm")} = <strong>${zwei(s1)} cm</strong><br>` +
        `Zur Kontrolle mit der goldenen Regel: F₁ = ${num(F2)} N · ${num(a2)} : ${num(a1)} = ${num(F1, 2)} N; F₁ · s₁ = ${num(F1 * s1, 2)} N · cm = F₂ · s₂ = ${num(F2 * hl, 2)} N · cm ✓`,
    };
  },
};

// ---------- S3: Bewegungsenergie beim Loslassen ----------

function s3Fehler({ F, FR, s }) {
  return [
    [F * s, "Das ist die ganze übertragene Energie. Ein Teil davon wird durch Reibung sofort zu innerer Energie: F<sub>R</sub> · s abziehen."],
    [FR * s, "Das ist der Teil, der zu innerer Energie wird. Gesucht ist der Rest."],
    [(F + FR) * s, "Die Reibung verringert die Bewegungsenergie — abziehen, nicht addieren."],
    [F - FR, "Das ist die resultierende Kraft in Newton. Für die Energie fehlt noch der Weg."],
  ];
}
const S3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const F of [24, 30, 35, 40, 45, 50, 60, 75, 80]) for (const FR of [8, 10, 12, 15, 18, 20, 25, 30]) for (const s of [1.5, 2, 2.5, 3, 4, 5]) if (F - FR >= 8) l.push({ F, FR, s });
  return l;
});
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie viel Energie steckt in der Bewegung?",
  abschnitt: "sec-energie",
  generate() {
    const k = ohneKollision(S3_KANDIDATEN(), (k) => werteVon((k.F - k.FR) * k.s, s3Fehler(k)), 0.02);
    const { F, FR, s } = k;
    return {
      promptHtml: `Johannes zieht einen Schlitten aus der Ruhe ${num(s, 1)} m weit mit ${num(F)} N; die Gleitreibung bremst mit ${num(FR)} N. Wie viel Bewegungsenergie (in J) hat der Schlitten danach?`,
      correct: r2((F - FR) * s), tolerance: TOL,
      hinweis: hinweisAus(s3Fehler(k)),
      tipps: ["Johannes überträgt die Energie F · s.", "Durch Reibung wird davon F<sub>R</sub> · s zu innerer Energie. Der Rest ist Bewegungsenergie."],
      musterloesungHtml: `übertragen: F · s = ${num(F)} N · ${num(s, 1)} m = ${num(F * s, 2)} J<br>innere Energie: F<sub>R</sub> · s = ${num(FR)} N · ${num(s, 1)} m = ${num(FR * s, 2)} J<br>` +
        `Bewegungsenergie: ${num(F * s, 2)} J − ${num(FR * s, 2)} J = <strong>${zwei((F - FR) * s)} J</strong>`,
    };
  },
};

// ---------- K1: Arbeit über die Rampe ----------

function k1Fehler({ m, h, l }) {
  const FG = m * g, F = (FG * h) / l;
  return [
    [FG * l, "Die Gewichtskraft gehört mit der Höhe zusammen, nicht mit der Rampenlänge: W = F<sub>G</sub> · h = F · l."],
    [F * h, "Die Rampenkraft gehört mit der Rampenlänge zusammen: W = F · l."],
    [m * h, "Masse mal Höhe ist keine Arbeit: Erst F<sub>G</sub> = m · g."],
    [F, "Das ist die Kraft an der Rampe. Gefragt ist die Arbeit W = F · l."],
  ];
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [20, 25, 40, 50, 60, 80, 100, 120]) for (const h of [0.5, 0.8, 1, 1.2, 1.5]) for (const len of [2, 2.5, 3, 4, 5, 6]) {
    if (len > 2 * h && glatt(m * g * h, 2)) l.push({ m, h, l: len });
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Arbeit über die Rampe",
  abschnitt: ["sec-schiefe-ebene", "sec-arbeit"],
  generate() {
    const k = ohneKollision(K1_KANDIDATEN(), (k) => werteVon(k.m * g * k.h, k1Fehler(k)), 0.02);
    const { m, h, l } = k, FG = m * g, F = (FG * h) / l, W = F * l;
    return {
      promptHtml: `Michael rollt ein Fass (${num(m)} kg) ohne Reibung über eine ${num(l, 1)} m lange Rampe auf eine ${num(h, 1)} m hohe Ladefläche. Wie viel Arbeit (in J) verrichtet er dabei? Rechne mit g = 9,81 N/kg.`,
      correct: r2(W), tolerance: TOL,
      hinweis: hinweisAus(k1Fehler(k)),
      tipps: ["Kraft an der Rampe: F = F<sub>G</sub> · h : l, mit F<sub>G</sub> = m · g.", "Arbeit ist Kraft mal Weg — und der Weg ist die Rampenlänge.", "Goldene Regel: Es kommt dasselbe heraus wie beim senkrechten Heben."],
      musterloesungHtml: `F<sub>G</sub> = ${num(m)} kg · 9,81 ${bruch("N", "kg")} = ${num(FG, 2)} N, F = ${num(FG, 2)} N · ${bruch(num(h, 1) + " m", num(l, 1) + " m")} = ${num(F, 4)} N<br>` +
        `W = F · l = ${num(F, 4)} N · ${num(l, 1)} m = <strong>${zwei(W)} J</strong> — genau F<sub>G</sub> · h = ${num(FG, 2)} N · ${num(h, 1)} m = ${zwei(FG * h)} J`,
    };
  },
};

// ---------- K2: Wie viele Seilstücke mindestens? ----------

function k2Fehler({ m, Fmax }) {
  const q = (m * g) / Fmax;
  return [
    [Math.floor(q) === Math.ceil(q) ? NaN : Math.floor(q), "Abgerundet — dann müsste jedes Seilstück mehr tragen, als die Kraft schafft. Hier wird aufgerundet."],
    [Math.ceil(m / Fmax) === Math.ceil(q) ? NaN : Math.ceil(m / Fmax), "Die Masse ist keine Kraft: erst F<sub>G</sub> = m · g."],
    [Math.ceil(q) + 1, "Das Zugseil, das von der obersten Rolle zur Hand führt, trägt nicht mit — es wird nicht gezählt."],
  ];
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [50, 60, 75, 80, 100, 120, 150, 180, 200, 250]) for (const Fmax of [150, 200, 250, 300, 350, 400, 450, 500]) {
    const q = (m * g) / Fmax;
    if (q > 1.2 && q <= 8 && Math.abs(q - Math.round(q)) > 0.05) l.push({ m, Fmax });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie viele Seilstücke?",
  abschnitt: "sec-flaschenzug",
  generate() {
    const k = ohneKollision(K2_KANDIDATEN(), (k) => werteVon(Math.ceil((k.m * g) / k.Fmax), k2Fehler(k)), 0.5);
    const { m, Fmax } = k, FG = m * g, q = FG / Fmax, n = Math.ceil(q);
    return {
      promptHtml: `Johannes kann höchstens ${num(Fmax)} N am Seil ziehen. Er will mit einem Flaschenzug eine Last von ${num(m)} kg heben (ohne Reibung, g = 9,81 N/kg). Wie viele tragende Seilstücke braucht der Flaschenzug mindestens?`,
      correct: n, tolerance: 0.01,
      hinweis: hinweisAus(k2Fehler(k), 0.01),
      tipps: ["F<sub>G</sub> = m · g, und mit n Seilstücken braucht man F = F<sub>G</sub> : n.", "Gesucht ist das kleinste n mit F<sub>G</sub> : n ≤ F<sub>max</sub> — aufrunden."],
      musterloesungHtml: `F<sub>G</sub> = ${num(m)} kg · 9,81 ${bruch("N", "kg")} = ${num(FG, 2)} N; ${bruch(num(FG, 2) + " N", num(Fmax) + " N")} ≈ ${num(q, 2)}<br>` +
        `Aufrunden: <strong>n = ${n}</strong>. <em>Probe:</em> ${num(FG, 2)} N : ${n} ≈ ${num(FG / n, 2)} N ≤ ${num(Fmax)} N, aber ${num(FG, 2)} N : ${n - 1} ≈ ${num(FG / (n - 1), 2)} N > ${num(Fmax)} N ✓`,
    };
  },
};

// ---------- K3: Wie weit rutscht die Kiste nach dem Loslassen? ----------

function k3Fehler({ F, FR, s }) {
  return [
    [(F * s) / FR, "Das ist der ganze Weg vom Start an. Gefragt ist nur das Stück nach dem Loslassen — die gezogene Strecke abziehen."],
    [(F * s) / (F - FR), "Nach dem Loslassen bremst allein die Reibung: Die Bewegungsenergie durch F<sub>R</sub> teilen, nicht durch F − F<sub>R</sub>."],
    [(F - FR) * s, "Das ist die Bewegungsenergie beim Loslassen, in Joule. Für den Weg noch durch F<sub>R</sub> teilen."],
    [s, "Den gleichen Weg rutschte sie nur, wenn die Zugkraft genau doppelt so groß wäre wie die Reibung."],
  ];
}
const K3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const F of [24, 30, 32, 35, 40, 45, 48, 50, 60, 72, 80]) for (const FR of [8, 10, 12, 15, 16, 20, 25]) for (const s of [1, 1.5, 2, 2.5, 3, 4]) {
    if (F !== 2 * FR && F - FR >= 8 && glatt(((F - FR) * s) / FR, 2) && ((F - FR) * s) / FR <= 15) l.push({ F, FR, s });
  }
  return l;
});
const K3 = {
  schwierigkeit: "komplex",
  titel: "Loslassen und rutschen",
  abschnitt: "sec-energie",
  generate() {
    const k = ohneKollision(K3_KANDIDATEN(), (k) => werteVon(((k.F - k.FR) * k.s) / k.FR, k3Fehler(k)), 0.02);
    const { F, FR, s } = k, E = (F - FR) * s, s2 = E / FR;
    return {
      promptHtml: `Michael zieht eine Kiste aus der Ruhe ${num(s, 1)} m weit mit ${num(F)} N und lässt sie dann los. Die Gleitreibung beträgt die ganze Zeit ${num(FR)} N. Wie weit (in m) rutscht die Kiste nach dem Loslassen noch?`,
      correct: r2(s2), tolerance: TOL,
      hinweis: hinweisAus(k3Fehler(k)),
      tipps: ["Bestimme zuerst die Bewegungsenergie beim Loslassen: übertragene Energie minus Reibung.", "Danach wird sie ganz zu innerer Energie: F<sub>R</sub> · s₂ = Bewegungsenergie."],
      musterloesungHtml: `Bewegungsenergie beim Loslassen: F · s − F<sub>R</sub> · s = ${num(F * s, 2)} J − ${num(FR * s, 2)} J = ${num(E, 2)} J<br>` +
        `Danach bremst nur noch die Reibung: s₂ = ${bruch(num(E, 2) + " J", num(FR) + " N")} = <strong>${zwei(s2)} m</strong><br>` +
        `<em>Probe:</em> ganzer Weg ${num(s, 1)} m + ${zwei(s2)} m = ${num(s + s2, 2)} m; F<sub>R</sub> · ${num(s + s2, 2)} m = ${num(FR * (s + s2), 2)} J = F · ${num(s, 1)} m ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
