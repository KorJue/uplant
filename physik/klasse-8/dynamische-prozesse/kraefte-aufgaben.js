// Die zwölf Übungsaufgaben zu „Wie Kräfte wirken“ — drei je Stufe:
//   einfach   — Federkraft aus Länge und Federkonstante (2); Gewichtskraft auf Erde, Mond oder Mars (5); in der Höhe (8)
//   mittel    — Geschwindigkeit nach t Sekunden aus F = m · a (3); Tauziehen: resultierende Kraft (6); zwei Magnetwagen (7 und 8)
//   schwierig — Beschleunigung einer rutschenden Kiste (4); Dehnung durch einen angehängten Körper (2 und 5); Magnet hebt Kugel (5, 6, 8)
//   komplex   — Abstoßen auf Skateboards (7); Zugkraft für eine gewünschte Beschleunigung, mit Probe (4); schwebender Magnet (6 bis 8)
// Abschnitt 1 (Trägheit) ist qualitativ und wird mit der Kontrollfrage geprüft, nicht mit einer Rechenaufgabe.
//
// Ergebnisse auf zwei Nachkommastellen; jeder vorgesehene Fehler hat einen eigenen Wert, fallen zwei zusammen, steht NaN.
// Gewürfelt wird aus VORHER gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const bruch = (z, n) => `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
const RUNDEN = `<br><span class="progress-note">Runde auf zwei Nachkommastellen.</span>`;
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
const G = { Erde: 9.81, Mond: 1.62, Mars: 3.71 };
const auf = (ort) => (ort === "Erde" ? "auf der Erde" : ort === "Mond" ? "auf dem Mond" : "auf dem Mars");

// ---------- E1: Federkraft aus Länge und Federkonstante ----------

function e1Fehler({ D, L0, L }) {
  return [
    [D * L, "Proportional zur Kraft ist die Verlängerung, nicht die ganze Länge: s = L − L₀."],
    [(L - L0) / D, "Geteilt statt malgenommen: F = D · s."],
    [D * (L + L0), "Die Verlängerung ist der Unterschied der Längen: s = L − L₀."],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const D of [0.2, 0.25, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2, 2.5]) for (const L0 of [5, 6, 8, 10, 12]) for (const s of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]) {
    if (glatt(D * s, 2) && D * s <= 10) l.push({ D, L0, L: L0 + s });
  }
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Was zeigt der Kraftmesser?",
  abschnitt: "sec-kraft-messen",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon(k.D * (k.L - k.L0), e1Fehler(k)), 0.02);
    const { D, L0, L } = k, s = L - L0;
    return {
      promptHtml: `Die Feder eines Kraftmessers ist ungedehnt ${num(L0)} cm lang und hat die Federkonstante D = ${num(D, 2)} N/cm. Unter einer Kraft ist sie ${num(L, 1)} cm lang. Wie groß ist die Kraft (in N)?`,
      correct: r2(D * s), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(k)),
      tipps: ["Erst die Verlängerung: s = L − L₀.", "Dann das Hookesche Gesetz: F = D · s."],
      musterloesungHtml: `s = ${num(L, 1)} cm − ${num(L0)} cm = ${num(s, 1)} cm<br>F = D · s = ${num(D, 2)} ${bruch("N", "cm")} · ${num(s, 1)} cm = <strong>${zwei(D * s)} N</strong>`,
    };
  },
};

// ---------- E2: Gewichtskraft auf Erde, Mond oder Mars ----------

function e2Fehler({ m, ort }) {
  return [
    [m, "Das ist die Masse. Die Gewichtskraft ist F<sub>G</sub> = m · g, in Newton."],
    [ort === "Erde" ? NaN : m * G.Erde, `Das ist die Gewichtskraft auf der Erde. ${auf(ort).replace(/^a/, "A")} ist g = ${num(G[ort], 2)} N/kg.`],
    [m / G[ort], "Geteilt statt malgenommen: F<sub>G</sub> = m · g."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const ort of ["Erde", "Mond", "Mars"]) for (const m of [0.5, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 40, 50, 60, 75, 80]) {
    if (glatt(m * G[ort], 2)) l.push({ m, ort, was: pick(["Ein Messgerät", "Ein Rucksack", "Ein Gesteinsbrocken", "Eine Kiste"]) });
  }
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Gewichtskraft an verschiedenen Orten",
  abschnitt: "sec-gewichtskraft",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.m * G[k.ort], e2Fehler(k)), 0.02);
    const { m, ort, was } = k, FG = m * G[ort];
    return {
      promptHtml: `${was} hat die Masse ${num(m, 1)} kg. Wie groß ist seine Gewichtskraft ${auf(ort)} (in N)? Der Ortsfaktor ist dort ${num(G[ort], 2)} N/kg.`,
      correct: r2(FG), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(k)),
      tipps: ["Die Gewichtskraft ist proportional zur Masse.", "F<sub>G</sub> = m · g"],
      musterloesungHtml: `F<sub>G</sub> = m · g = ${num(m, 1)} kg · ${num(G[ort], 2)} ${bruch("N", "kg")} = <strong>${zwei(FG)} N</strong>`,
    };
  },
};

// ---------- E3: Gewichtskraft in der Höhe ----------

// Stärke des Gravitationsfeldes in N/kg, wie im Diagramm von Abschnitt 8.
const FELD_IN_HOEHE = [[400, 8.69], [2000, 5.68], [6400, 2.44], [20200, 0.56], [35800, 0.22]];
function e3Fehler({ m, g }) {
  return [
    [0, "Schwerelos schweben heißt nicht, dass die Erde nicht mehr anzieht: Das Feld ist auch dort noch da. F<sub>G</sub> = m · g."],
    [m * G.Erde, "Das ist die Gewichtskraft am Boden. In dieser Höhe ist das Feld schwächer."],
    [m, "Das ist die Masse. Die Gewichtskraft ist F<sub>G</sub> = m · g, in Newton."],
    [m / g, "Geteilt statt malgenommen: F<sub>G</sub> = m · g."],
  ];
}
const E3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [h, g] of FELD_IN_HOEHE) for (const m of [2, 5, 10, 12, 20, 25, 40, 50, 60, 75, 80, 100, 120, 150]) l.push({ h, g, m });
  return l;
});
const E3 = {
  schwierigkeit: "einfach",
  titel: "Wie stark zieht die Erde da oben?",
  abschnitt: "sec-felder",
  generate() {
    const k = ohneKollision(E3_KANDIDATEN(), (k) => werteVon(k.m * k.g, e3Fehler(k)), 0.02);
    const { h, g, m } = k;
    return {
      promptHtml: `In ${num(h)} km Höhe ist das Gravitationsfeld der Erde noch ${num(g, 2)} N/kg stark. Mit welcher Kraft (in N) zieht die Erde dort einen Körper der Masse ${num(m)} kg an?`,
      correct: r2(m * g), tolerance: TOL,
      hinweis: hinweisAus(e3Fehler(k)),
      tipps: ["Die Stärke des Gravitationsfeldes ist der Ortsfaktor g: die Kraft auf jedes Kilogramm.", "F<sub>G</sub> = m · g"],
      musterloesungHtml: `F<sub>G</sub> = m · g = ${num(m)} kg · ${num(g, 2)} ${bruch("N", "kg")} = <strong>${zwei(m * g)} N</strong>`,
    };
  },
};

// ---------- M1: Geschwindigkeit nach t Sekunden aus F = m · a ----------

function m1Fehler({ F, m, t }) {
  return [
    [F / m, "Das ist die Beschleunigung. Nach t Sekunden ist v = a · t."],
    [(m / F) * t, "Umgekehrt: a = F : m, nicht m : F."],
    [F * t, "Die Masse fehlt: Erst a = F : m, dann v = a · t."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const F of [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30]) for (const m of [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 4, 5, 6, 8, 10]) for (const t of [2, 3, 4, 5, 6]) {
    const v = (F / m) * t;
    if (glatt(v, 2) && v <= 40) l.push({ F, m, t });
  }
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie schnell nach einigen Sekunden?",
  abschnitt: "sec-kraft-bewegung",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon((k.F / k.m) * k.t, m1Fehler(k)), 0.02);
    const { F, m, t } = k, a = F / m, v = a * t;
    return {
      promptHtml: `Ein Wagen der Masse ${num(m, 1)} kg steht auf einer Fahrbahn ohne Reibung. Er wird ${num(t)} s lang mit der gleichbleibenden Kraft ${num(F)} N gezogen. Wie schnell ist er dann (in m/s)?`,
      correct: r2(v), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(k)),
      tipps: ["Aus Kraft und Masse folgt die Beschleunigung: a = F : m.", "Aus dem Stand gilt v = a · t."],
      musterloesungHtml: `a = ${bruch("F", "m")} = ${bruch(num(F) + " N", num(m, 1) + " kg")} = ${num(a, 4)} m/s²<br>v = a · t = ${num(a, 4)} m/s² · ${num(t)} s = <strong>${zwei(v)} m/s</strong>`,
    };
  },
};

// ---------- M2: Tauziehen ----------

function m2Fehler({ l1, l2, r1, r2: rr2 }) {
  return [
    [l1 + l2 + r1 + rr2, "Alle Kräfte addiert — die beiden Mannschaften ziehen aber in entgegengesetzte Richtungen. Erst jede Seite zusammenzählen, dann abziehen."],
    [l1 + l2, "Das ist nur die Kraft der linken Mannschaft."],
    [r1 + rr2, "Das ist nur die Kraft der rechten Mannschaft."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  const w = [150, 180, 200, 220, 240, 250, 260, 280, 300, 320];
  for (const l1 of w) for (const l2 of w) for (const r1 of w) for (const rr2 of w) {
    if (l1 < l2 || r1 < rr2) continue;   // jede Mannschaft der Größe nach — sonst zählte jede Aufgabe doppelt
    const d = Math.abs(l1 + l2 - r1 - rr2);
    if (d >= 10 && d <= 120) l.push({ l1, l2, r1, r2: rr2 });
  }
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Tauziehen",
  abschnitt: "sec-kraefte-addieren",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon(Math.abs(k.l1 + k.l2 - k.r1 - k.r2), m2Fehler(k)), 0.5);
    const { l1, l2, r1, r2: rr2 } = k, L = l1 + l2, R = r1 + rr2, F = Math.abs(L - R);
    return {
      promptHtml: `Beim Tauziehen ziehen links Thomas mit ${num(l1)} N und Johannes mit ${num(l2)} N, rechts Michael mit ${num(r1)} N und Petra mit ${num(rr2)} N. Wie groß ist die resultierende Kraft auf das Seil (in N)?`,
      correct: F, tolerance: 0.01,
      hinweis: hinweisAus(m2Fehler(k), 0.01),
      tipps: ["Kräfte in dieselbe Richtung werden addiert.", "Die beiden Seiten ziehen entgegengesetzt: die kleinere Summe von der größeren abziehen."],
      musterloesungHtml: `links: ${num(l1)} N + ${num(l2)} N = ${num(L)} N, rechts: ${num(r1)} N + ${num(rr2)} N = ${num(R)} N<br>F<sub>res</sub> = ${num(Math.max(L, R))} N − ${num(Math.min(L, R))} N = <strong>${num(F)} N</strong> nach ${L > R ? "links" : "rechts"}`,
    };
  },
};

// ---------- M3: Zwei Magnetwagen ----------

function m3Fehler({ m1, m2, a1 }) {
  return [
    [a1, "Gleich groß sind die Kräfte, nicht die Beschleunigungen: Erst F = m₁ · a₁, dann a₂ = F : m₂."],
    [(m2 * a1) / m1, "Die Massen sind vertauscht: Der schwerere Wagen wird schwächer beschleunigt. a₂ = m₁ · a₁ : m₂."],
    [m1 * a1, "Das ist die Kraft. Sie wirkt auch auf Wagen 2 — jetzt noch a₂ = F : m₂."],
  ];
}
const M3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m1 of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6]) for (const m2 of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.8]) for (const a1 of [0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.4]) {
    if (m1 !== m2 && glatt((m1 * a1) / m2, 2)) l.push({ m1, m2, a1 });
  }
  return l;
});
const M3 = {
  schwierigkeit: "mittel",
  titel: "Magnetwagen ohne Berührung",
  abschnitt: ["sec-wechselwirkung", "sec-felder"],
  generate() {
    const k = ohneKollision(M3_KANDIDATEN(), (k) => werteVon((k.m1 * k.a1) / k.m2, m3Fehler(k)), 0.02);
    const { m1, m2, a1 } = k, F = m1 * a1, a2 = F / m2, zieht = pick([true, false]);
    return {
      promptHtml: `Zwei Wagen tragen Magnete, die sich ${zieht ? "anziehen" : "abstoßen"}. Man lässt beide gleichzeitig los: Wagen 1 (${num(m1, 2)} kg) wird im ersten Moment mit ${num(a1, 1)} m/s² beschleunigt. Mit welcher Beschleunigung (in m/s²) setzt sich Wagen 2 (${num(m2, 2)} kg) in Bewegung? Reibung spielt keine Rolle.`,
      correct: r2(a2), tolerance: TOL,
      hinweis: hinweisAus(m3Fehler(k)),
      tipps: ["Die Kraft auf Wagen 1 ist F = m₁ · a₁.", "Auch ohne Berührung gilt das Wechselwirkungsprinzip: Auf Wagen 2 wirkt eine gleich große Kraft. a₂ = F : m₂."],
      musterloesungHtml: `Kraft auf Wagen 1: F = m₁ · a₁ = ${num(m1, 2)} kg · ${num(a1, 1)} m/s² = ${num(F, 3)} N<br>` +
        `Dieselbe Kraft wirkt in Gegenrichtung auf Wagen 2: a₂ = ${bruch(num(F, 3) + " N", num(m2, 2) + " kg")} = <strong>${zwei(a2)} m/s²</strong> — ${zieht ? "auf Wagen 1 zu" : "von Wagen 1 weg"}`,
    };
  },
};

// ---------- S1: Beschleunigung einer rutschenden Kiste ----------

function s1Fehler({ m, FR, F }) {
  return [
    [F / m, "Die Reibung fehlt: Nur F<sub>res</sub> = F − F<sub>R</sub> beschleunigt die Kiste."],
    [(F + FR) / m, "Die Reibung wirkt gegen die Zugkraft: F<sub>res</sub> = F − F<sub>R</sub>, nicht F + F<sub>R</sub>."],
    [F - FR, "Das ist die resultierende Kraft. Die Beschleunigung ist a = F<sub>res</sub> : m."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [2, 2.5, 4, 5, 8, 10, 12, 15, 20, 25]) for (const FR of [6, 8, 10, 12, 15, 18, 20, 24, 30, 40]) for (const F of [20, 25, 30, 36, 40, 45, 50, 60, 75, 80]) {
    const FH = Math.round(FR * 1.4);
    if (F > FH && glatt((F - FR) / m, 2) && (F - FR) / m <= 15) l.push({ m, FR, FH, F });
  }
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Die rutschende Kiste",
  abschnitt: "sec-reibung",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon((k.F - k.FR) / k.m, s1Fehler(k)), 0.02);
    const { m, FR, FH, F } = k, a = (F - FR) / m;
    return {
      promptHtml: `Eine Kiste (${num(m, 1)} kg) haftet auf dem Boden bis zu einer Zugkraft von ${num(FH)} N; rutscht sie, bremst die Gleitreibung mit ${num(FR)} N. Simone zieht mit ${num(F)} N. Mit welcher Beschleunigung setzt sich die Kiste in Bewegung (in m/s²)?`,
      correct: r2(a), tolerance: TOL,
      hinweis: hinweisAus(s1Fehler(k)),
      tipps: [`Rutscht die Kiste? ${num(F)} N ist mehr als ${num(FH)} N — ja. Dann wirkt die Gleitreibung.`, "F<sub>res</sub> = F − F<sub>R</sub>, dann a = F<sub>res</sub> : m."],
      musterloesungHtml: `${num(F)} N > ${num(FH)} N: Die Kiste rutscht, es wirkt die Gleitreibung.<br>F<sub>res</sub> = ${num(F)} N − ${num(FR)} N = ${num(F - FR)} N<br>a = ${bruch("F<sub>res</sub>", "m")} = ${bruch(num(F - FR) + " N", num(m, 1) + " kg")} = <strong>${zwei(a)} m/s²</strong>`,
    };
  },
};

// ---------- S2: Dehnung durch einen angehängten Körper ----------

function s2Fehler({ mg, D, ort }) {
  const m = mg / 1000;
  return [
    [m / D, "Die Feder dehnt die Gewichtskraft, nicht die Masse: erst F<sub>G</sub> = m · g."],
    [(mg * G[ort]) / D, "Die Masse muss in Kilogramm in F<sub>G</sub> = m · g: " + `${num(mg)} g = ${num(m, 3)} kg.`],
    [m * G[ort] * D, "Malgenommen statt geteilt: s = F : D."],
    [ort === "Erde" ? NaN : (m * G.Erde) / D, `Das ist die Dehnung auf der Erde. ${auf(ort).replace(/^a/, "A")} ist g = ${num(G[ort], 2)} N/kg.`],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const ort of ["Erde", "Mond"]) for (const mg of [50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000]) for (const D of [0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1, 2]) {
    const s = ((mg / 1000) * G[ort]) / D;
    if (glatt(s, 2) && s >= 0.5 && s <= 20) l.push({ mg, D, ort });
  }
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie weit dehnt sich die Feder?",
  abschnitt: ["sec-kraft-messen", "sec-gewichtskraft"],
  generate() {
    const k = ohneKollision(S2_KANDIDATEN(), (k) => werteVon(((k.mg / 1000) * G[k.ort]) / k.D, s2Fehler(k)), 0.02);
    const { mg, D, ort } = k, m = mg / 1000, FG = m * G[ort], s = FG / D;
    return {
      promptHtml: `An eine Feder mit der Federkonstante ${num(D, 2)} N/cm wird ${auf(ort)} ein Körper der Masse ${num(mg)} g gehängt (Ortsfaktor ${num(G[ort], 2)} N/kg). Um wie viel Zentimeter wird die Feder länger?`,
      correct: r2(s), tolerance: TOL,
      hinweis: hinweisAus(s2Fehler(k)),
      tipps: ["Die Feder zieht die Gewichtskraft lang: F<sub>G</sub> = m · g, mit m in kg.", "Dann s = F : D."],
      musterloesungHtml: `m = ${num(mg)} g = ${num(m, 3)} kg, F<sub>G</sub> = m · g = ${num(m, 3)} kg · ${num(G[ort], 2)} ${bruch("N", "kg")} = ${num(FG, 4)} N<br>s = ${bruch("F<sub>G</sub>", "D")} = ${bruch(num(FG, 4) + " N", num(D, 2) + " N/cm")} = <strong>${zwei(s)} cm</strong>`,
    };
  },
};

// ---------- S3: Magnet gegen Gewichtskraft ----------

function s3Fehler({ m, F }) {
  const kg = m / 1000;
  return [
    [F / kg, "Die Gewichtskraft fehlt: Sie zieht die Kugel nach unten. F<sub>res</sub> = F − F<sub>G</sub>."],
    [(F + kg * G.Erde) / kg, "Die Gewichtskraft wirkt der Magnetkraft entgegen — abziehen, nicht addieren."],
    [F - kg * G.Erde, "Das ist die resultierende Kraft. Die Beschleunigung ist a = F<sub>res</sub> : m."],
    [G.Erde, "Mit 9,81 m/s² fiele die Kugel ohne den Magneten. Gesucht ist a = (F − F<sub>G</sub>) : m."],
  ];
}
const S3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [10, 20, 25, 40, 50, 80, 100]) for (const F of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2, 2.4]) {
    const a = F / (m / 1000) - G.Erde;
    if (a >= 1 && a <= 40 && glatt((m / 1000) * G.Erde, 4) && glatt(a, 2)) l.push({ m, F });
  }
  return l;
});
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Der Magnet hebt die Kugel",
  abschnitt: ["sec-gewichtskraft", "sec-kraefte-addieren", "sec-felder"],
  generate() {
    const k = ohneKollision(S3_KANDIDATEN(), (k) => werteVon(k.F / (k.m / 1000) - G.Erde, s3Fehler(k)), 0.02);
    const { m, F } = k, kg = m / 1000, FG = kg * G.Erde, Fres = F - FG;
    return {
      promptHtml: `Eine Stahlkugel (${num(m)} g) liegt auf dem Tisch. Ein starker Magnet, der senkrecht darüber gehalten wird, zieht sie mit ${num(F, 1)} N nach oben. Mit welcher Beschleunigung (in m/s²) hebt die Kugel ab? Rechne mit g = 9,81 N/kg.`,
      correct: r2(Fres / kg), tolerance: TOL,
      hinweis: hinweisAus(s3Fehler(k)),
      tipps: ["Rechne die Masse in Kilogramm um und bestimme die Gewichtskraft F<sub>G</sub> = m · g.", "Magnetkraft nach oben, Gewichtskraft nach unten: F<sub>res</sub> = F − F<sub>G</sub>, dann a = F<sub>res</sub> : m."],
      musterloesungHtml: `F<sub>G</sub> = m · g = ${num(kg, 3)} kg · 9,81 ${bruch("N", "kg")} = ${num(FG, 4)} N<br>F<sub>res</sub> = F − F<sub>G</sub> = ${num(F, 1)} N − ${num(FG, 4)} N = ${num(Fres, 4)} N nach oben<br>` +
        `a = ${bruch(num(Fres, 4) + " N", num(kg, 3) + " kg")} = <strong>${zwei(Fres / kg)} m/s²</strong>`,
    };
  },
};

// ---------- K1: Abstoßen auf Skateboards ----------

function k1Fehler({ m1, m2, v1, dt }) {
  const F = (m1 * v1) / dt;
  return [
    [v1, "Gleich groß sind die Kräfte, nicht die Geschwindigkeiten: Thomas hat eine andere Masse."],
    [(m2 * v1) / m1, "Massen vertauscht: Der Schwerere wird langsamer. v₂ = m₁ · v₁ : m₂."],
    [F / m2, "Das ist Thomas’ Beschleunigung. Nach dem Abstoßen ist v₂ = a₂ · Δt."],
    [F, "Das ist die Kraft beim Abstoßen, keine Geschwindigkeit."],
  ];
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m1 of [40, 45, 50, 55, 60]) for (const m2 of [50, 60, 64, 70, 75, 80, 90]) for (const v1 of [0.9, 1.2, 1.5, 1.6, 1.8, 2, 2.4]) for (const dt of [0.4, 0.5, 0.6]) {
    if (m1 !== m2 && glatt((m1 * v1) / m2, 2) && glatt((m1 * v1) / dt, 1)) l.push({ m1, m2, v1, dt });
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Abstoßen auf Skateboards",
  abschnitt: "sec-wechselwirkung",
  generate() {
    const k = ohneKollision(K1_KANDIDATEN(), (k) => werteVon((k.m1 * k.v1) / k.m2, k1Fehler(k)), 0.02);
    const { m1, m2, v1, dt } = k, a1 = v1 / dt, F = m1 * a1, a2 = F / m2, v2 = a2 * dt;
    return {
      promptHtml: `Simone (${num(m1)} kg) und Thomas (${num(m2)} kg) stehen auf Skateboards und stoßen sich ${num(dt, 1)} s lang voneinander ab. Danach rollt Simone mit ${num(v1, 1)} m/s davon. Wie schnell rollt Thomas in die andere Richtung (in m/s)? Reibung spielt keine Rolle.` + RUNDEN,
      correct: r2(v2), tolerance: TOL,
      hinweis: hinweisAus(k1Fehler(k)),
      tipps: ["Aus Simones Bewegung folgt die Kraft: a₁ = v₁ : Δt, F = m₁ · a₁.", "Nach dem Wechselwirkungsprinzip wirkt dieselbe Kraft auf Thomas: a₂ = F : m₂, v₂ = a₂ · Δt."],
      musterloesungHtml: `Simone: a₁ = ${bruch(num(v1, 1) + " m/s", num(dt, 1) + " s")} = ${num(a1, 3)} m/s², F = m₁ · a₁ = ${num(m1)} kg · ${num(a1, 3)} m/s² = ${num(F, 2)} N<br>` +
        `Thomas spürt dieselbe Kraft: a₂ = ${bruch(num(F, 2) + " N", num(m2) + " kg")} ≈ ${num(a2, 4)} m/s², v₂ = a₂ · Δt ≈ <strong>${zwei(v2)} m/s</strong><br>` +
        `<em>Probe:</em> m₁ · v₁ = ${num(m1)} kg · ${num(v1, 1)} m/s = ${num(m1 * v1, 2)} kg · m/s, m₂ · v₂ = ${num(m2)} kg · ${zwei(v2)} m/s ≈ ${num(m2 * r2(v2), 2)} kg · m/s ✓`,
    };
  },
};

// ---------- K2: Zugkraft für eine gewünschte Beschleunigung ----------

function k2Fehler({ m, FR, a }) {
  return [
    [m * a, "Die Reibung fehlt: Ein Teil der Zugkraft wird gebraucht, um die Reibung auszugleichen. F = m · a + F<sub>R</sub>."],
    [m * a - FR, "Die Reibung bremst — die Zugkraft muss sie zusätzlich aufbringen: F = m · a + F<sub>R</sub>."],
    [FR, "Mit nur so viel Kraft bliebe die Kiste gleich schnell. Für die Beschleunigung braucht es zusätzlich m · a."],
  ];
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [2, 4, 5, 8, 10, 12, 15, 20, 25, 30]) for (const FR of [6, 8, 10, 12, 15, 20, 24, 30, 40]) for (const a of [0.2, 0.4, 0.5, 0.8, 1, 1.2, 1.5, 2]) {
    if (glatt(m * a + FR, 2) && m * a >= 2) l.push({ m, FR, a });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie stark muss Michael ziehen?",
  abschnitt: "sec-reibung",
  generate() {
    const k = ohneKollision(K2_KANDIDATEN(), (k) => werteVon(k.m * k.a + k.FR, k2Fehler(k)), 0.02);
    const { m, FR, a } = k, F = m * a + FR;
    return {
      promptHtml: `Michael zieht eine Kiste (${num(m)} kg), die schon über den Boden rutscht; die Gleitreibung bremst mit ${num(FR)} N. Mit welcher Kraft (in N) muss er ziehen, damit die Kiste mit ${num(a, 1)} m/s² schneller wird?`,
      correct: r2(F), tolerance: TOL,
      hinweis: hinweisAus(k2Fehler(k)),
      tipps: ["Für die Beschleunigung ist die resultierende Kraft nötig: F<sub>res</sub> = m · a.", "Die Zugkraft muss zusätzlich die Reibung aufbringen: F = F<sub>res</sub> + F<sub>R</sub>."],
      musterloesungHtml: `F<sub>res</sub> = m · a = ${num(m)} kg · ${num(a, 1)} m/s² = ${num(m * a, 2)} N<br>F = F<sub>res</sub> + F<sub>R</sub> = ${num(m * a, 2)} N + ${num(FR)} N = <strong>${zwei(F)} N</strong><br>` +
        `<em>Probe:</em> a = (F − F<sub>R</sub>) : m = (${zwei(F)} N − ${num(FR)} N) : ${num(m)} kg = ${num((F - FR) / m, 2)} m/s² ✓`,
    };
  },
};

// ---------- K3: Der schwebende Magnet auf der Waage ----------

function k3Fehler({ m1, m2 }) {
  const g = G.Erde / 1000;
  return [
    [m2 * g, "Der obere Magnet drückt über das Magnetfeld auf den unteren — auch ohne ihn zu berühren."],
    [m1 * g, "Das ist nur die Gewichtskraft des schwebenden Magneten. Auf dem Kraftmesser liegt auch der untere."],
    [m1 === m2 ? NaN : Math.abs(m2 - m1) * g, "Der obere Magnet wird nach oben gedrückt — der untere dafür nach unten. Die Kräfte kommen zusammen."],
    [(m1 + m2) * G.Erde, "Rechne die Massen in Kilogramm um: F<sub>G</sub> = m · g mit g in N/kg."],
  ];
}
const K3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m1 of [20, 30, 40, 50, 60, 80, 100]) for (const m2 of [50, 60, 80, 100, 120, 150, 200]) if (m1 !== m2) l.push({ m1, m2 });
  return l;
});
const K3 = {
  schwierigkeit: "komplex",
  titel: "Der schwebende Magnet",
  abschnitt: ["sec-kraefte-addieren", "sec-wechselwirkung", "sec-felder"],
  generate() {
    const k = ohneKollision(K3_KANDIDATEN(), (k) => werteVon(((k.m1 + k.m2) * G.Erde) / 1000, k3Fehler(k)), 0.02);
    const { m1, m2 } = k, F1 = (m1 * G.Erde) / 1000, F2 = (m2 * G.Erde) / 1000;
    return {
      promptHtml: `Ein Ringmagnet (${num(m1)} g) schwebt ruhig über einem zweiten Ringmagneten (${num(m2)} g), der auf einem Kraftmesser mit Teller liegt. Die beiden Magnete stoßen sich ab und berühren sich nicht. Welche Kraft (in N) zeigt der Kraftmesser an? Rechne mit g = 9,81 N/kg.` + RUNDEN,
      correct: r2(F1 + F2), tolerance: TOL,
      hinweis: hinweisAus(k3Fehler(k)),
      tipps: ["Der obere Magnet schwebt in Ruhe: Die Magnetkraft nach oben ist so groß wie seine Gewichtskraft.", "Nach dem Wechselwirkungsprinzip drückt der obere Magnet genauso stark nach unten auf den unteren."],
      musterloesungHtml: `Oberer Magnet, Kräftegleichgewicht: Magnetkraft = F<sub>G,1</sub> = ${num(m1 / 1000, 3)} kg · 9,81 N/kg = ${num(F1, 4)} N<br>` +
        `Wechselwirkungsprinzip: Dieselbe Kraft drückt den unteren Magneten nach unten. Dazu kommt F<sub>G,2</sub> = ${num(m2 / 1000, 3)} kg · 9,81 N/kg = ${num(F2, 4)} N<br>` +
        `Anzeige: ${num(F1, 4)} N + ${num(F2, 4)} N ${Math.abs(r2(F1 + F2) - F1 - F2) < 1e-9 ? "=" : "≈"} <strong>${zwei(F1 + F2)} N</strong><br>` +
        `<em>Probe:</em> Lägen beide Magnete aufeinander, zeigte der Kraftmesser (${num(m1 / 1000, 3)} kg + ${num(m2 / 1000, 3)} kg) · 9,81 N/kg — genauso viel. Das Schweben spart keine Kraft. ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
