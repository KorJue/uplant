// Die zwölf Übungsaufgaben zu „Größen des elektrischen Stromkreises“ — drei je Stufe:
//   einfach   — Knotenregel mit mA und A (1); Widerstand aus U und I (3); Stromstärke aus Leistung und Spannung (5)
//   mittel    — Maschenregel und Energie je Ladung (2); Heizdraht, R = ρ · l : A (4 und 3); Körperstrom und Kleinspannung (6)
//   schwierig — zwei Punkte einer Kennlinie (3); Drahtlänge rückwärts mit Probe (4); Wasser erhitzen (5)
//   komplex   — Heizgerät an anderer Spannung (3 und 5); FI-Schalter und Sicherung (1, 5 und 6); Kabeltrommel (4 und 5)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, glatt, spaeter } from "./seite.js?v=1";
import { bruch, runde, RHO, C_WASSER, NETZ } from "./gemeinsam.js?v=1";

// Fehlerwerte liegen oft in ganz anderen Größenordnungen (20 Ω, aber 0,02 bei vergessenem Umrechnen): Ein Fehlerwert gilt darum
// nur auf höchstens 3 % genau als getroffen, und zwei Werte desselben Felds gelten als verschieden, wenn sie um mehr als `eps` oder
// um mehr als 7 % auseinanderliegen.
const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, Math.min(tol, 0.03 * Math.abs(x)) + 1e-9)) || [0, ""])[1];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > Math.min(eps, 0.07 * Math.max(Math.abs(a), Math.abs(b)))));
}
// `felder(k)` liefert je Eingabefeld [soll, fehler, eps]: Kollidieren dürfen die Werte nur innerhalb eines Feldes nicht.
const sauber = (liste, felder) => liste.filter((k) => felder(k).every(([soll, fehler, eps]) => verschieden([soll, ...fehler.map((f) => f[0])], eps)));
const feld = (name, einheit, [soll, fehler], tol) => ({ name, soll, toleranz: tol, platzhalter: einheit, hinweis: hinweisAus(fehler, tol) });

// ---------- E1: Knotenregel ----------

function e1Fehler({ I, a, b }) {
  return [
    [I - a / 1000, "Der zweite Verbraucher fehlt noch: Von der Stromstärke am Akku gehen beide Teilströme ab."],
    [I - b / 1000, "Der erste Verbraucher fehlt noch: Von der Stromstärke am Akku gehen beide Teilströme ab."],
    [I + (a + b) / 1000, "Abziehen, nicht addieren: Am Akku fließt schon der ganze Strom."],
    [I - (a + b) / 100, "1 A sind 1000 mA, nicht 100."],
    [(a + b) / 1000, "Das ist der Strom durch die beiden anderen Verbraucher zusammen."],
  ];
}
const FAHRZEUGE = [["Ein E-Scooter", "den Scheinwerfer", "das Rücklicht", "den Motor"], ["Ein Pedelec", "den Scheinwerfer", "das Display", "den Motor"], ["Ein Staubsaugerroboter", "die Bürste", "die Elektronik", "die Antriebsräder"], ["Eine Drohne", "die Kamera", "den Funk", "die Motoren"]];
const E1_KANDIDATEN = spaeter(() => sauber(FAHRZEUGE.flatMap((f) => [2.4, 3.2, 4.5, 5, 6.4, 7.5, 8].flatMap((I) => [250, 300, 400, 450, 600].flatMap((a) => [80, 120, 150, 200].map((b) => ({ f, I, a, b }))))), (k) => [[k.I - (k.a + k.b) / 1000, e1Fehler(k), 0.011]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Der Strom teilt sich auf",
  abschnitt: "sec-stromstaerke",
  generate() {
    const k = pick(E1_KANDIDATEN());
    const { f, I, a, b } = k, x = I - (a + b) / 1000;
    return {
      promptHtml: `${f[0]} läuft mit einem Akku. Am Akku misst man ${num(I)} A. Durch ${f[1]} fließen ${a} mA, durch ${f[2]} ${b} mA; der Rest fließt durch ${f[3]}. Wie viel Ampere sind das?`,
      correct: x, tolerance: 0.0051,
      hinweis: hinweisAus(e1Fehler(k), 0.0051),
      tipps: ["Knotenregel: Was am Akku losfließt, teilt sich auf alle Zweige auf.", "1000 mA = 1 A"],
      musterloesungHtml: `${a} mA = ${num(a / 1000)} A, ${b} mA = ${num(b / 1000)} A<br>${num(I)} A − ${num(a / 1000)} A − ${num(b / 1000)} A = <strong>${num(x)} A</strong>`,
    };
  },
};

// ---------- E2: Widerstand aus Messwerten ----------

function e2Fehler({ U, R }) {
  const I = U / R;
  return [
    [U / (1000 * I), "Die Stromstärke gehört in Ampere in die Formel: 1000 mA = 1 A."],
    [I / U, "Umgekehrt: R = U : I, also Volt je Ampere."],
    [U * I, "U · I ist die Leistung. Der Widerstand ist der Quotient U : I."],
  ];
}
const TEILE = ["Ein Heizdraht", "Eine Spule", "Ein Widerstand aus dem Elektronikkasten", "Ein Heizkissen für Terrarien", "Ein Draht aus Konstantan"];
const E2_KANDIDATEN = spaeter(() => sauber(TEILE.flatMap((teil) => [4.5, 6, 9, 12, 24].flatMap((U) => [15, 20, 25, 30, 40, 50, 60, 75, 80, 120, 150].map((R) => ({ teil, U, R })))).filter(({ U, R }) => glatt((1000 * U) / R)), (k) => [[k.R, e2Fehler(k), 0.11]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Widerstand aus Messwerten",
  abschnitt: "sec-widerstand",
  generate() {
    const k = pick(E2_KANDIDATEN());
    const { teil, U, R } = k, mA = (1000 * U) / R;
    return {
      promptHtml: `${teil} liegt an ${num(U)} V. Der Strommesser zeigt ${num(mA)} mA. Wie groß ist der Widerstand in Ohm?`,
      correct: R, tolerance: 0.051,
      hinweis: hinweisAus(e2Fehler(k), 0.051),
      tipps: ["R = U : I", `Rechne zuerst um: ${num(mA)} mA = ${num(mA / 1000)} A`],
      musterloesungHtml: `I = ${num(mA)} mA = ${num(mA / 1000)} A<br>R = ${bruch("U", "I")} = ${bruch(`${num(U)} V`, `${num(mA / 1000)} A`)} = <strong>${num(R)} Ω</strong>`,
    };
  },
};

// ---------- E3: Stromstärke eines Geräts ----------

function e3Fehler({ P }) {
  return [
    [NETZ / P, "Umgekehrt: P = U · I, also I = P : U."],
    [NETZ * P, "Teilen, nicht malnehmen: P = U · I, also I = P : U."],
    [(NETZ * NETZ) / P, "Das ist der Widerstand des Geräts in Ohm. Gefragt ist die Stromstärke."],
  ];
}
const GERAETE = ["einem Haartrockner", "einem Wasserkocher", "einem Heizlüfter", "einem Staubsauger", "einem Bügeleisen", "einem Toaster"];
const E3_KANDIDATEN = spaeter(() => sauber(GERAETE.flatMap((g) => [460, 575, 690, 805, 920, 1035, 1150, 1380, 1610, 1840, 2070, 2300].map((P) => ({ g, P }))), (k) => [[k.P / NETZ, e3Fehler(k), 0.05]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Das Typenschild",
  abschnitt: "sec-leistung",
  generate() {
    const k = pick(E3_KANDIDATEN());
    const { g, P } = k, I = P / NETZ;
    return {
      promptHtml: `Auf ${g} steht: 230 V, ${num(P)} W. Wie groß ist die Stromstärke in Ampere, wenn das Gerät läuft?`,
      correct: I, tolerance: 0.021,
      hinweis: hinweisAus(e3Fehler(k), 0.021),
      tipps: ["P = U · I", "Löse nach I auf: I = P : U"],
      musterloesungHtml: `P = U · I, also I = ${bruch("P", "U")} = ${bruch(`${num(P)} W`, "230 V")} = <strong>${num(I)} A</strong>`,
    };
  },
};

// ---------- M1: Maschenregel ----------

function m1Fehler({ U, a, b, Q }) {
  const x = U - a - b;
  return {
    U: [
      [U - a, "Auch am zweiten Bauteil geht Spannung ab."],
      [U - b, "Auch am ersten Bauteil geht Spannung ab."],
      [a + b, "Das ist die Spannung an den ersten beiden Bauteilen zusammen."],
      [U + a + b, "Abziehen, nicht addieren: Alle drei Spannungen zusammen ergeben die der Quelle."],
    ],
    E: [
      [x, "Das ist die Energie für ein einziges Coulomb. Es sind aber mehr."],
      [U * Q, "So viel gibt die Ladung auf dem ganzen Umlauf ab, nicht nur im dritten Bauteil."],
      [x / Q, "Malnehmen: Jedes Coulomb gibt so viel Joule ab, wie die Spannung in Volt sagt."],
    ],
  };
}
const M1_FELDER = (k) => { const f = m1Fehler(k), x = k.U - k.a - k.b; return [[x, f.U, 0.11], [x * k.Q, f.E, 0.11]]; };
const M1_KANDIDATEN = spaeter(() => sauber([9, 12, 15, 18, 24].flatMap((U) => [1.5, 2.2, 2.5, 3.2, 3.6, 4.8].flatMap((a) => [1.8, 2, 2.8, 4.2, 5].flatMap((b) => [4, 5, 6, 8].map((Q) => ({ U, a, b, Q }))))).filter(({ U, a, b }) => U - a - b >= 1 && a !== b), M1_FELDER));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Drei Bauteile hintereinander",
  abschnitt: "sec-spannung",
  generate() {
    const k = pick(M1_KANDIDATEN()), { U, a, b, Q } = k, x = U - a - b, [fu, fe] = M1_FELDER(k);
    return {
      promptHtml: `Drei Bauteile hängen hintereinander an einem Netzteil mit ${U} V. Am ersten misst man ${num(a)} V, am zweiten ${num(b)} V. Wie groß ist die Spannung am dritten? Wie viel Joule gibt eine Ladung von ${Q} C dort ab?`,
      felder: [feld("Spannung in V", "V", fu, 0.051), feld("Energie in J", "J", fe, 0.051)],
      tipps: ["Maschenregel: Die Spannungen auf einem Umlauf ergeben zusammen die Spannung der Quelle.", "1 V heißt: 1 J je Coulomb."],
      musterloesungHtml: `U<sub>3</sub> = ${U} V − ${num(a)} V − ${num(b)} V = <strong>${num(x)} V</strong><br>Jedes Coulomb gibt ${num(x)} J ab: E = U · Q = ${num(x)} V · ${Q} C = <strong>${num(x * Q)} J</strong>`,
    };
  },
};

// ---------- M2: Heizdraht ----------

function m2Fehler({ l, A, U }) {
  const rho = RHO.Konstantan, R = (rho * l) / A;
  return {
    R: [
      [(rho * A) / l, "Länge und Querschnitt sind vertauscht: Ein längerer Draht hat mehr Widerstand."],
      [rho * l * A, "Durch den Querschnitt teilen: Ein dickerer Draht hemmt weniger."],
      [l / A, "Der spezifische Widerstand ρ = 0,5 Ω·mm²/m fehlt."],
    ],
    I: [
      [R / U, "Umgekehrt: I = U : R."],
      [U * R, "Teilen, nicht malnehmen: I = U : R."],
      [(U * U) / R, "Das ist die Leistung. Gefragt ist die Stromstärke I = U : R."],
    ],
  };
}
const M2_FELDER = (k) => { const f = m2Fehler(k), R = (RHO.Konstantan * k.l) / k.A; return [[R, f.R, 0.03 * R], [k.U / R, f.I, (0.03 * k.U) / R]]; };
const M2_KANDIDATEN = spaeter(() => sauber([1.2, 1.5, 2, 2.4, 3, 4, 5, 6, 8].flatMap((l) => [0.1, 0.2, 0.25, 0.4, 0.5, 0.8].flatMap((A) => [6, 9, 12, 24].map((U) => ({ l, A, U })))).filter(({ l, A, U }) => glatt((0.5 * l) / A, 2) && glatt((U * A) / (0.5 * l), 3) && (U * A) / (0.5 * l) <= 6), M2_FELDER));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Ein Heizdraht aus Konstantan",
  abschnitt: ["sec-widerstand", "sec-leiter"],
  generate() {
    const k = pick(M2_KANDIDATEN()), { l, A, U } = k, R = (0.5 * l) / A, I = U / R, [fr, fi] = M2_FELDER(k);
    return {
      promptHtml: `Ein Heizdraht aus Konstantan (ρ = 0,5 Ω·mm²/m) ist ${num(l)} m lang und hat einen Querschnitt von ${num(A)} mm². Er wird an ${U} V angeschlossen. Wie groß sind sein Widerstand und die Stromstärke?`,
      felder: [feld("Widerstand in Ω", "Ω", fr, 0.011 * R), feld("Stromstärke in A", "A", fi, 0.011 * I)],
      tipps: ["R = ρ · l : A, mit l in Metern und A in mm²", "I = U : R"],
      musterloesungHtml: `R = ρ · ${bruch("l", "A")} = 0,5 Ω·mm²/m · ${bruch(`${num(l)} m`, `${num(A)} mm²`)} = <strong>${num(R)} Ω</strong><br>I = ${bruch("U", "R")} = ${bruch(`${U} V`, `${num(R)} Ω`)} = <strong>${num(I)} A</strong>`,
    };
  },
};

// ---------- M3: Strom durch den Körper ----------

function m3Fehler({ U, R }) {
  return {
    I: [
      [U / R, "Das ist die Stromstärke in Ampere. 1 A = 1000 mA."],
      [R / U, "Umgekehrt: I = U : R."],
      [(100 * U) / R, "1 A sind 1000 mA, nicht 100."],
    ],
    U: [
      [10 * R, "10 mA sind 0,01 A. Rechne mit Ampere."],
      [R / 10, "10 mA sind 0,01 A, nicht 0,1 A."],
    ],
  };
}
const M3_FELDER = (k) => { const f = m3Fehler(k); return [[(1000 * k.U) / k.R, f.I, 0.3], [0.01 * k.R, f.U, 0.3]]; };
const M3_KANDIDATEN = spaeter(() => sauber([60, 110, 120, 230].flatMap((U) => [800, 900, 1000, 1100, 1200, 1250, 1400, 1500, 1600, 1800, 2000, 2200, 2300, 2400, 2500].map((R) => ({ U, R }))), M3_FELDER));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Strom durch den Körper",
  abschnitt: "sec-sicherheit",
  generate() {
    const k = pick(M3_KANDIDATEN()), { U, R } = k, mA = (1000 * U) / R, [fi, fu] = M3_FELDER(k);
    return {
      promptHtml: `Ein beschädigtes Kabel steht unter ${U} V. Nimm an, der Körper eines Menschen hat dabei den Widerstand ${num(R)} Ω. Wie viel Milliampere fließen bei einer Berührung? Welche Spannung dürfte es bei diesem Widerstand höchstens sein, damit nicht mehr als 10 mA fließen?`,
      felder: [feld("Stromstärke in mA", "mA", fi, 0.0051 * mA), feld("höchste Spannung in V", "V", fu, 0.051)],
      tipps: ["I = U : R ergibt Ampere; 1 A = 1000 mA.", "Für die Spannung: U = R · I mit I = 0,01 A."],
      musterloesungHtml: `I = ${bruch("U", "R")} = ${bruch(`${U} V`, `${num(R)} Ω`)} ${zeichen(mA, 1)} ${num(runde(mA, 1) / 1000, 4)} A = <strong>${num(mA, 1)} mA</strong> — ${mA >= 50 ? "ab etwa 50 mA ist das lebensgefährlich" : "ab etwa 10 mA kann man nicht mehr loslassen"}<br>U = R · I = ${num(R)} Ω · 0,01 A = <strong>${num(R / 100)} V</strong>`,
    };
  },
};

// ---------- S1: Zwei Punkte einer Kennlinie ----------

function s1Fehler({ U1, R1, U2, R2 }) {
  const i1 = (1000 * U1) / R1, i2 = (1000 * U2) / R2;
  return {
    A: [[R1 / 1000, "Die Stromstärke gehört in Ampere in die Formel."], [i1 / 1000 / U1, "Umgekehrt: R = U : I."]],
    B: [
      [R2 / 1000, "Die Stromstärke gehört in Ampere in die Formel."],
      [R1, "So groß wäre der Widerstand nur, wenn das Ohmsche Gesetz gälte. Rechne mit dem zweiten Messwert."],
      [(1000 * (U2 - U1)) / (i2 - i1), "R = U : I mit den ganzen Werten, nicht mit den Unterschieden zwischen den beiden Messungen."],
    ],
    I: [
      [i2, "Das ist der Messwert. Gefragt ist, was bei gleichbleibendem Widerstand flösse."],
      [i1, "Bei höherer Spannung muss auch mehr Strom fließen: I ist dann proportional zu U."],
      [i1 + (U2 - U1), "Proportional heißt: gleicher Faktor, nicht gleicher Unterschied."],
    ],
  };
}
const S1_FELDER = (k) => { const f = s1Fehler(k), { U1, R1, U2, R2 } = k; return [[R1, f.A, 0.3], [R2, f.B, 0.3], [(1000 * U2) / R1, f.I, 3]]; };
const S1_KANDIDATEN = spaeter(() => {
  const paare = [];
  for (const U1 of [0.5, 1, 1.5, 2]) for (const U2 of [6, 9, 12]) for (const R1 of [5, 8, 10, 12.5, 15, 20, 25]) for (const R2 of [20, 24, 25, 30, 36, 37.5, 40, 45, 50, 60]) {
    const v = R2 / R1;
    if (v >= 1.5 && v <= 4 && glatt((1000 * U1) / R1) && glatt((1000 * U2) / R2) && glatt((1000 * U2) / R1)) paare.push({ U1, R1, U2, R2 });
  }
  return sauber(paare, S1_FELDER);
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Gilt das Ohmsche Gesetz?",
  abschnitt: "sec-widerstand",
  generate() {
    const k = pick(S1_KANDIDATEN()), { U1, R1, U2, R2 } = k, i1 = (1000 * U1) / R1, i2 = (1000 * U2) / R2, i3 = (1000 * U2) / R1, [fa, fb, fi] = S1_FELDER(k);
    return {
      promptHtml: `Durch eine Glühlampe fließen bei ${num(U1)} V ${num(i1)} mA und bei ${U2} V ${num(i2)} mA. Berechne den Widerstand für beide Messungen. Welche Stromstärke hätte man bei ${U2} V gemessen, wenn das Ohmsche Gesetz gälte?`,
      felder: [feld(`Widerstand bei ${num(U1)} V in Ω`, "Ω", fa, 0.051), feld(`Widerstand bei ${U2} V in Ω`, "Ω", fb, 0.051), feld("Stromstärke nach dem Ohmschen Gesetz in mA", "mA", fi, 0.51)],
      tipps: ["R = U : I mit I in Ampere", "Nach dem Ohmschen Gesetz bliebe der Widerstand so groß wie bei der ersten Messung."],
      musterloesungHtml: `R<sub>1</sub> = ${bruch(`${num(U1)} V`, `${num(i1 / 1000)} A`)} = <strong>${num(R1)} Ω</strong>, R<sub>2</sub> = ${bruch(`${U2} V`, `${num(i2 / 1000)} A`)} = <strong>${num(R2)} Ω</strong><br>Der Widerstand ist gestiegen, das Ohmsche Gesetz gilt nicht: Der Glühdraht ist heiß geworden.<br>Mit gleichbleibenden ${num(R1)} Ω flössen ${bruch(`${U2} V`, `${num(R1)} Ω`)} = ${num(i3 / 1000)} A = <strong>${num(i3)} mA</strong>. (Probe: ${num(U2 / U1)}-fache Spannung, ${num(i3 / i1)}-fache Stromstärke)`,
    };
  },
};

// ---------- S2: Wie lang ist der Draht? ----------

function s2Fehler({ rho, A, l }) {
  const R = (rho * l) / A;
  return [
    [(R * rho) / A, "R = ρ · l : A nach l auflösen: mal A und durch ρ, nicht umgekehrt."],
    [R / rho, "Der Querschnitt fehlt: l = R · A : ρ."],
    [R * A, "Der spezifische Widerstand fehlt: l = R · A : ρ."],
    [R / (rho * A), "Mit dem Querschnitt malnehmen: Ein dickerer Draht muss für denselben Widerstand länger sein."],
  ];
}
const ROLLEN = [["Klingeldraht aus Kupfer", "Kupfer"], ["Lautsprecherkabel aus Kupfer", "Kupfer"], ["Draht aus Aluminium", "Aluminium"], ["Bindedraht aus Eisen", "Eisen"], ["Heizdraht aus Konstantan", "Konstantan"]];
const S2_KANDIDATEN = spaeter(() => sauber(ROLLEN.flatMap(([name, m]) => [0.2, 0.25, 0.4, 0.5, 0.8, 1.5, 2.5].flatMap((A) => [10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100].map((l) => ({ name, rho: RHO[m], A, l })))).filter(({ rho, A, l }) => glatt((rho * l) / A, 2) && (rho * l) / A >= 0.3), (k) => [[k.l, s2Fehler(k), 0.6]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie lang ist der Draht noch?",
  abschnitt: "sec-leiter",
  generate() {
    const k = pick(S2_KANDIDATEN());
    const { name, rho, A, l } = k, R = (rho * l) / A;
    return {
      promptHtml: `Auf einer angebrochenen Rolle ist ${name} (ρ = ${num(rho)} Ω·mm²/m) mit ${num(A)} mm² Querschnitt. Zwischen beiden Enden misst man ${num(R)} Ω. Wie viel Meter Draht sind noch auf der Rolle?`,
      correct: l, tolerance: 0.26,
      hinweis: hinweisAus(s2Fehler(k), 0.26),
      tipps: ["R = ρ · l : A", "Beide Seiten mal A, dann durch ρ: l = R · A : ρ"],
      musterloesungHtml: `l = ${bruch("R · A", "ρ")} = ${bruch(`${num(R)} Ω · ${num(A)} mm²`, `${num(rho)} Ω·mm²/m`)} = <strong>${num(l)} m</strong><br>Probe: ${num(rho)} · ${bruch(num(l), num(A))} Ω = ${num(R)} Ω ✓`,
    };
  },
};

// ---------- S3: Wasser erhitzen ----------

function s3Fehler({ U, I, m, dT }) {
  const E = 1000 * C_WASSER * m * dT, P = U * I, t = E / P / 60;
  return {
    P: [[U / I, "U : I ist der Widerstand. Die Leistung ist P = U · I."], [U + I, "Malnehmen: P = U · I."]],
    E: [[m * dT, "Die spezifische Wärmekapazität 4,19 kJ/(kg·K) fehlt."], [C_WASSER * dT, "Die Masse fehlt: E = c · m · ΔT."]],
    t: [
      [60 * t, "Das sind Sekunden. Gefragt sind Minuten."],
      [t / 1000, "Kilojoule und Watt passen nicht zusammen: 1 kJ = 1000 J."],
      [(1000 * P) / E, "Umgekehrt: t = E : P, und E gehört in Joule in die Formel."],
    ],
  };
}
const S3_FELDER = (k) => { const f = s3Fehler(k), E = C_WASSER * k.m * k.dT, P = k.U * k.I, t = (1000 * E) / P / 60; return [[P, f.P, 0.03 * P], [E, f.E, 0.03 * E], [t, f.t, 0.03 * t]]; };
const HEIZER = [["Ein Tauchsieder fürs Auto", 12, [8, 10, 12, 15]], ["Ein Tauchsieder", 230, [1.5, 2, 3, 4]], ["Ein Wasserkocher", 230, [5, 6, 8, 10]], ["Ein Babyflaschenwärmer fürs Auto", 12, [5, 6, 8]]];
const S3_KANDIDATEN = spaeter(() => sauber(HEIZER.flatMap(([name, U, stroeme]) => stroeme.flatMap((I) => (U === 12 ? [0.2, 0.25, 0.3] : [0.5, 0.8, 1, 1.2, 1.5]).flatMap((m) => (name.includes("Baby") ? [15, 20, 25, 30] : [30, 40, 50, 60, 75, 80]).map((dT) => ({ name, U, I, m, dT }))))).filter(({ U, I, m, dT }) => (1000 * C_WASSER * m * dT) / (U * I) / 60 <= 40), S3_FELDER));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie lange dauert es?",
  abschnitt: "sec-leistung",
  generate() {
    const k = pick(S3_KANDIDATEN()), { name, U, I, m, dT } = k, P = U * I, E = C_WASSER * m * dT, t = (1000 * E) / P / 60, [fp, fe, ft] = S3_FELDER(k);
    return {
      promptHtml: `${name} liegt an ${U} V, und es fließen ${num(I)} A. Er soll ${num(m)} kg Wasser um ${dT} K erwärmen (c = 4,19 kJ/(kg·K)). Nimm an, dass die ganze Energie im Wasser ankommt. Berechne die Leistung, die nötige Energie und die Zeit in Minuten.`,
      felder: [feld("Leistung in W", "W", fp, 0.0051 * P), feld("Energie in kJ", "kJ", fe, 0.011 * E), feld("Zeit in min", "min", ft, 0.011 * t)],
      tipps: ["P = U · I und E = c · m · ΔT", "t = E : P, mit E in Joule. Das Ergebnis sind Sekunden."],
      musterloesungHtml: `P = U · I = ${U} V · ${num(I)} A = <strong>${num(P)} W</strong><br>E = c · m · ΔT = 4,19 · ${num(m)} · ${dT} kJ ${zeichen(E, 1)} <strong>${num(E, 1)} kJ</strong><br>t = ${bruch("E", "P")} = ${bruch(`${num(1000 * E, 0)} J`, `${num(P)} W`)} ≈ ${num(60 * t, 0)} s ≈ <strong>${num(t, 1)} min</strong>`,
    };
  },
};

// ---------- K1: Ein Gerät an anderer Spannung ----------

function k1Fehler({ P, V }) {
  const R = (NETZ * NETZ) / P, p = (V * V) / R;
  return {
    R: [[NETZ / P, "Erst die Stromstärke I = P : U, dann R = U : I. Zusammen ist das R = U² : P."], [P / NETZ, "Das ist die Stromstärke in Ampere. Der Widerstand ist R = U : I."]],
    P: [
      [(P * V) / NETZ, "Auch die Stromstärke ist kleiner als an 230 V. Rechne mit dem Widerstand: P = U² : R."],
      [V / R, "Das ist die Stromstärke. Die Leistung ist P = U · I."],
      [P, "An der kleineren Spannung fließt weniger Strom, die Leistung ändert sich."],
    ],
    f: [
      [NETZ / V, "Die Leistung sinkt stärker als die Spannung. Teile die beiden Leistungen durcheinander."],
      [p / P, "Umgekehrt: Bei kleinerer Leistung dauert es länger, der Faktor ist größer als 1."],
    ],
  };
}
const K1_FELDER = (k) => { const f = k1Fehler(k), R = (NETZ * NETZ) / k.P, p = (k.V * k.V) / R; return [[R, f.R, 0.03 * R], [p, f.P, 0.03 * p], [k.P / p, f.f, 0.06]]; };
const REISE = ["Reisewasserkocher", "Reisebügeleisen", "Haartrockner", "Tauchsieder"];
const LAENDER = [["den USA", 120], ["Kanada", 120], ["Japan", 100], ["Mexiko", 127], ["Kolumbien", 110]];
const K1_KANDIDATEN = spaeter(() => sauber(REISE.flatMap((g) => LAENDER.flatMap(([land, V]) => [500, 600, 800, 1000, 1200, 1500].map((P) => ({ g, land, V, P })))), K1_FELDER));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Mit dem Heizgerät auf Reisen",
  abschnitt: ["sec-widerstand", "sec-leistung"],
  generate() {
    const k = pick(K1_KANDIDATEN()), { g, land, V, P } = k, R = (NETZ * NETZ) / P, p = (V * V) / R, [fr, fp, ff] = K1_FELDER(k);
    return {
      promptHtml: `Ein ${g} aus Deutschland ist für 230 V gebaut und nimmt hier ${num(P)} W auf. In ${land} liefert die Steckdose nur ${V} V. Nimm an, dass der Widerstand des Heizdrahts gleich bleibt. Wie groß ist er? Welche Leistung hat das Gerät dort? Wievielmal so lange dauert es, dieselbe Energie abzugeben?`,
      felder: [feld("Widerstand in Ω", "Ω", fr, 0.011 * R), feld(`Leistung an ${V} V in W`, "W", fp, 0.013 * p), feld("Zeit: so vielmal so lang", "-mal", ff, 0.021 * (P / p))],
      tipps: ["I = P : U und R = U : I, beides an 230 V", `Mit demselben Widerstand an ${V} V: I = U : R, dann P = U · I`],
      musterloesungHtml: `an 230 V: I = ${bruch(`${num(P)} W`, "230 V")} ≈ ${num(P / NETZ, 3)} A, R = ${bruch("230 V", `${num(P / NETZ, 3)} A`)} ≈ <strong>${num(R, 1)} Ω</strong><br>an ${V} V: I = ${bruch(`${V} V`, `${num(R, 1)} Ω`)} ≈ ${num(V / R, 3)} A, P = ${V} V · ${num(V / R, 3)} A ≈ <strong>${num(p, 0)} W</strong><br>Zeit: ${bruch(`${num(P)} W`, `${num(p, 0)} W`)} ≈ <strong>${num(P / p, 2)}-mal so lang</strong>`,
    };
  },
};

// ---------- K2: FI-Schalter und Sicherung ----------

function k2Fehler({ P, R }) {
  const I = P / NETZ, f = NETZ / R;
  return {
    f: [[f, "Das ist in Ampere. 1 A = 1000 mA."], [(1000 * R) / NETZ / 1000, "Umgekehrt: I = U : R."], [100 * f, "1 A sind 1000 mA, nicht 100."]],
    h: [[I, "So viel fließt durch das Gerät. Der Fehlerstrom kommt über denselben Draht noch dazu."], [I - f, "Der Fehlerstrom kommt dazu: Er fließt über denselben Draht hin und nimmt nur einen anderen Rückweg."], [I + 1000 * f, "Rechne den Fehlerstrom zuerst in Ampere um."]],
    s: [[I + f - 16, "Umgekehrt abziehen: 16 A minus den Strom, der fließt."], [16 - 1000 * f, "Rechne den Fehlerstrom zuerst in Ampere um."]],
  };
}
const K2_FELDER = (k) => { const x = k2Fehler(k), I = k.P / NETZ, f = NETZ / k.R; return [[1000 * f, x.f, 1.1], [I + f, x.h, 0.022], [16 - I - f, x.s, 0.022]]; };
const WERKZEUG = [["Eine Bohrmaschine", [460, 575, 690, 920]], ["Ein Rasenmäher", [1150, 1380, 1610]], ["Eine Heckenschere", [460, 575, 690]], ["Ein Hochdruckreiniger", [1610, 1840, 2300]], ["Eine Handkreissäge", [1150, 1380, 1610]]];
const K2_KANDIDATEN = spaeter(() => sauber(WERKZEUG.flatMap(([g, ps]) => ps.flatMap((P) => [1000, 1150, 1250, 1840, 2000, 2300, 2500, 4600].map((R) => ({ g, P, R })))).filter(({ R }) => glatt(230000 / R)), K2_FELDER));
const K2 = {
  schwierigkeit: "komplex",
  titel: "FI-Schalter oder Sicherung?",
  abschnitt: ["sec-stromstaerke", "sec-leistung", "sec-sicherheit"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { g, P, R } = k, I = P / NETZ, f = NETZ / R, [ff, fh, fs] = K2_FELDER(k);
    return {
      promptHtml: `${g} (230 V, ${num(P)} W) hat einen Defekt: Das Gehäuse steht unter 230 V. Beim Arbeiten fließt deshalb zusätzlich ein Fehlerstrom durch den Körper zur Erde; der Widerstand auf diesem Weg beträgt ${num(R)} Ω. Wie groß ist der Fehlerstrom in mA? Wie viel Ampere fließen insgesamt durch den Draht, der hinführt? Wie viel Ampere fehlen dann noch, bis eine 16-A-Sicherung erreicht ist?`,
      felder: [feld("Fehlerstrom in mA", "mA", ff, 0.51), feld("Strom hin in A", "A", fh, 0.0101), feld("fehlt bis 16 A, in A", "A", fs, 0.0101)],
      tipps: ["Fehlerstrom: I = U : R mit 230 V", "Strom durch das Gerät: I = P : U. Am Defekt teilt sich der Strom (Knotenregel)."],
      musterloesungHtml: `Fehlerstrom: ${bruch("230 V", `${num(R)} Ω`)} = ${num(f)} A = <strong>${num(1000 * f)} mA</strong><br>durch das Gerät: ${bruch(`${num(P)} W`, "230 V")} = ${num(I)} A<br>hin: ${num(I)} A + ${num(f)} A = <strong>${num(I + f)} A</strong>, zurück nur ${num(I)} A<br>bis zur Sicherung: 16 A − ${num(I + f)} A = <strong>${num(16 - I - f)} A</strong><br>Die Sicherung bemerkt nichts. Der FI-Schalter schaltet ab, weil hin ${num(1000 * f)} mA mehr fließen als zurück; dafür genügen 30 mA.`,
    };
  },
};

// ---------- K3: Kabeltrommel ----------

function k3Fehler({ L, A, P }) {
  const R = (RHO.Kupfer * 2 * L) / A, I = P / NETZ;
  return {
    R: [[R / 2, "Der Strom fließt hin und zurück: Es sind zwei Adern, also die doppelte Länge."], [(RHO.Kupfer * A) / (2 * L), "Länge und Querschnitt sind vertauscht: R = ρ · l : A."]],
    U: [[R, "Das ist der Widerstand. Die Spannung ist U = R · I."], [NETZ - R * I, "So viel bleibt für das Gerät übrig. Gefragt ist, was am Kabel abfällt."], [(R * I) / 2, "Es sind zwei Adern, hin und zurück."]],
    P: [[R * I, "Das ist die Spannung. Die Leistung ist P = U · I."], [P, "Das ist die Leistung des Geräts. Gefragt ist die Leistung, die das Kabel erwärmt."], [(R * I * I) / 2, "Es sind zwei Adern, hin und zurück."], [NETZ * I - R * I * I, "Das ist etwa die Leistung, die beim Gerät ankommt. Gefragt ist die im Kabel."]],
  };
}
const K3_FELDER = (k) => { const f = k3Fehler(k), R = (RHO.Kupfer * 2 * k.L) / k.A, I = k.P / NETZ; return [[R, f.R, 0.03 * R], [R * I, f.U, 0.04 * R * I], [R * I * I, f.P, 0.05 * R * I * I]]; };
const LAST = [["ein Heizlüfter", [1840, 2070, 2300]], ["eine Kochplatte", [1380, 1840, 2070]], ["ein Hochdruckreiniger", [1610, 2070, 2300]], ["ein Rasenmäher", [1150, 1380, 1610]]];
const K3_KANDIDATEN = spaeter(() => sauber(LAST.flatMap(([g, ps]) => ps.flatMap((P) => [20, 25, 30, 40, 50].flatMap((L) => [1, 1.5, 2.5].map((A) => ({ g, P, L, A }))))), K3_FELDER));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Die Kabeltrommel wird warm",
  abschnitt: ["sec-leiter", "sec-leistung"],
  generate() {
    const k = pick(K3_KANDIDATEN()), { g, P, L, A } = k, R = (RHO.Kupfer * 2 * L) / A, I = P / NETZ, Uk = R * I, Pk = Uk * I, [fr, fu, fp] = K3_FELDER(k);
    return {
      promptHtml: `An einer ${L} m langen Kabeltrommel hängt ${g} (230 V, ${num(P)} W). Die Adern sind aus Kupfer (ρ = 0,017 Ω·mm²/m) und haben ${num(A)} mm² Querschnitt; der Strom fließt durch eine hin und durch eine zweite zurück. Rechne mit der Stromstärke, die auf dem Typenschild gilt. Wie groß ist der Widerstand des Kabels? Welche Spannung fällt am Kabel ab? Mit welcher Leistung wird es erwärmt?`,
      felder: [feld("Widerstand in Ω", "Ω", fr, 0.011 * R), feld("Spannung am Kabel in V", "V", fu, 0.015 * Uk), feld("Leistung im Kabel in W", "W", fp, 0.021 * Pk)],
      tipps: [`Der Strom fließt durch 2 · ${L} m Kupfer.`, "I = P : U, dann U = R · I am Kabel und P = U · I im Kabel"],
      musterloesungHtml: `R = 0,017 · ${bruch(`${2 * L}`, num(A))} Ω ${zeichen(R, 3)} <strong>${num(R, 3)} Ω</strong><br>I = ${bruch(`${num(P)} W`, "230 V")} = ${num(I)} A<br>am Kabel: U = ${num(R, 3)} Ω · ${num(I)} A ${zeichen(Uk, 1)} <strong>${num(Uk, 1)} V</strong><br>im Kabel: P = ${num(Uk, 1)} V · ${num(I)} A ≈ <strong>${num(Pk, 0)} W</strong><br>Aufgewickelt kann das Kabel diese Energie kaum abgeben und wird heiß. Darum rollt man eine Kabeltrommel ganz ab.`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
