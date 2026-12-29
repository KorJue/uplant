// Die acht Übungsaufgaben zu „Arbeiten mit Schaltungen“ — zwei je Stufe:
//   einfach   — zwei Widerstände in Reihe (1); zwei Geräte parallel (2)
//   mittel    — Vorwiderstand einer LED (1); Gesamtwiderstand parallel (2)
//   schwierig — unbekannter Widerstand in Reihe, rückwärts mit Probe (1); Reserve an der Steckdosenleiste (3)
//   komplex   — Lichterkette mit überbrücktem Lämpchen (1); Kochplatte mit zwei Heizdrähten (1 und 2)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen. Zum optionalen Abschnitt 4 gibt es keine Aufgabe.

import { num, zeichen, pick, trifft, glatt, spaeter } from "./seite.js?v=1";
import { bruch, NETZ } from "./gemeinsam.js?v=1";

// Fehlerwerte liegen oft in ganz anderen Größenordnungen (350 Ω, aber 0,35 bei vergessenem Umrechnen): Ein Fehlerwert gilt darum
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

// ---------- E1: Reihe ----------

const E1_FELDER = ({ a, b, U }) => {
  const R = a + b, I = (1000 * U) / R, p = (a * b) / R;
  return [
    [R, [[p, "Das ist die Regel für die Parallelschaltung. In Reihe addieren sich die Widerstände."], [Math.abs(a - b), "Addieren, nicht abziehen: Der Strom muss durch beide hindurch."]], 0.3],
    [I, [[U / R, "Das ist die Stromstärke in Ampere. 1 A = 1000 mA."], [(1000 * U) / a, "So viel flösse, wenn nur der erste Widerstand da wäre."], [(1000 * U) / b, "So viel flösse, wenn nur der zweite Widerstand da wäre."], [R / U, "Umgekehrt: I = U : R."]], 1.1],
  ];
};
const E1_KANDIDATEN = spaeter(() => sauber([10, 15, 20, 25, 30, 40, 45, 50, 60, 75, 80, 100, 120].flatMap((a) => [15, 20, 30, 35, 40, 50, 60, 70, 80, 90, 100, 150].flatMap((b) => [4.5, 6, 9, 12, 24].map((U) => ({ a, b, U })))).filter(({ a, b, U }) => a !== b && glatt((1000 * U) / (a + b))), E1_FELDER));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Zwei Widerstände hintereinander",
  abschnitt: "sec-reihe",
  generate() {
    const k = pick(E1_KANDIDATEN()), { a, b, U } = k, R = a + b, [fr, fi] = E1_FELDER(k);
    return {
      promptHtml: `Zwei Widerstände mit ${a} Ω und ${b} Ω liegen in Reihe an ${num(U)} V. Wie groß ist der Gesamtwiderstand? Wie viel Milliampere fließen?`,
      felder: [feld("Gesamtwiderstand in Ω", "Ω", fr, 0.051), feld("Stromstärke in mA", "mA", fi, 0.51)],
      tipps: ["In Reihe addieren sich die Widerstände.", "I = U : R mit dem Gesamtwiderstand; 1 A = 1000 mA"],
      musterloesungHtml: `R = ${a} Ω + ${b} Ω = <strong>${R} Ω</strong><br>I = ${bruch(`${num(U)} V`, `${R} Ω`)} = ${num(U / R)} A = <strong>${num((1000 * U) / R)} mA</strong>`,
    };
  },
};

// ---------- E2: Zwei Geräte parallel ----------

const E2_FELDER = ({ a, b, U }) => {
  const i = U / a, j = U / b;
  return [
    [i + j, [[i, "Das ist nur der Strom durch das erste Gerät."], [j, "Das ist nur der Strom durch das zweite Gerät."], [U / (a + b), "Die Geräte liegen parallel, nicht in Reihe: Jedes bekommt die ganze Spannung."], [Math.abs(i - j), "An den Knoten addieren sich die Teilströme."]], 0.011],
  ];
};
const PAARE = [["Im Wohnmobil laufen eine Lampe", "ein Lüfter", 12], ["In einem Bus laufen eine Leselampe", "ein Bildschirm", 24], ["An einer Autobatterie hängen eine Kühlbox", "ein Radio", 12], ["Auf einem Segelboot laufen eine Positionslampe", "ein Funkgerät", 12]];
const E2_KANDIDATEN = spaeter(() => sauber(PAARE.flatMap(([g, h, U]) => [4, 5, 6, 8, 10, 12, 15, 16, 20].flatMap((a) => [15, 24, 30, 40, 48, 60, 80, 120].map((b) => ({ g, h, U, a, b })))).filter(({ U, a, b }) => a < b && glatt(U / a, 2) && glatt(U / b, 2)), E2_FELDER));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Zwei Geräte nebeneinander",
  abschnitt: "sec-parallel",
  generate() {
    const k = pick(E2_KANDIDATEN()), { g, h, U, a, b } = k, I = U / a + U / b;
    return {
      promptHtml: `${g} (${a} Ω) und ${h} (${b} Ω) parallel an ${U} V. Wie viel Ampere liefert die Batterie zusammen?`,
      correct: I, tolerance: 0.0051,
      hinweis: hinweisAus(E2_FELDER(k)[0][1], 0.0051),
      tipps: [`Jedes Gerät liegt an ${U} V. Berechne beide Teilströme mit I = U : R.`, "Knotenregel: Die Teilströme addieren sich."],
      musterloesungHtml: `I<sub>1</sub> = ${bruch(`${U} V`, `${a} Ω`)} = ${num(U / a)} A, I<sub>2</sub> = ${bruch(`${U} V`, `${b} Ω`)} = ${num(U / b)} A<br>I = ${num(U / a)} A + ${num(U / b)} A = <strong>${num(I)} A</strong>`,
    };
  },
};

// ---------- M1: Vorwiderstand einer LED ----------

const M1_FELDER = ({ U, L, mA }) => {
  const R = (1000 * (U - L)) / mA;
  return [
    [U - L, [[U + L, "Abziehen: Vorwiderstand und LED teilen sich die Spannung der Quelle."], [L, "Das ist die Spannung an der LED."]], 0.11],
    [R, [[(1000 * U) / mA, "Am Vorwiderstand liegt nicht die ganze Spannung, die LED nimmt einen Teil auf."], [(1000 * L) / mA, "Das ist Spannung durch Stromstärke der LED. Der Vorwiderstand hat seine eigene Spannung."], [R / 1000, "Die Stromstärke gehört in Ampere in die Formel."]], 1.1],
  ];
};
const LEDS = [["rote", 2], ["gelbe", 2.1], ["grüne", 2.2], ["blaue", 3], ["weiße", 3.2], ["infrarote", 1.4]];
const M1_KANDIDATEN = spaeter(() => sauber(LEDS.flatMap(([farbe, L]) => [4.5, 5, 6, 9, 12, 24].flatMap((U) => [10, 15, 20, 25].map((mA) => ({ farbe, L, U, mA })))).filter(({ U, L, mA }) => U - L >= 1.4 && glatt((1000 * (U - L)) / mA)), M1_FELDER));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Vorwiderstand für eine LED",
  abschnitt: "sec-reihe",
  generate() {
    const k = pick(M1_KANDIDATEN()), { farbe, L, U, mA } = k, x = U - L, R = (1000 * x) / mA, [fu, fr] = M1_FELDER(k);
    return {
      promptHtml: `Eine ${farbe} LED braucht ${num(L)} V, und es sollen ${mA} mA durch sie fließen. Sie wird mit einem Vorwiderstand in Reihe an ${num(U)} V angeschlossen. Welche Spannung liegt am Vorwiderstand? Wie groß muss er sein?`,
      felder: [feld("Spannung am Vorwiderstand in V", "V", fu, 0.051), feld("Vorwiderstand in Ω", "Ω", fr, 0.51)],
      tipps: ["In Reihe teilt sich die Spannung der Quelle auf.", `Durch beide fließt derselbe Strom: ${mA} mA = ${num(mA / 1000)} A`],
      musterloesungHtml: `U = ${num(U)} V − ${num(L)} V = <strong>${num(x)} V</strong><br>R = ${bruch("U", "I")} = ${bruch(`${num(x)} V`, `${num(mA / 1000)} A`)} = <strong>${num(R)} Ω</strong>`,
    };
  },
};

// ---------- M2: Gesamtwiderstand parallel ----------

const M2_FELDER = ({ a, b }) => {
  const R = (a * b) / (a + b);
  return [
    [R, [[a + b, "Das ist die Regel für die Reihenschaltung. Parallel muss der Gesamtwiderstand kleiner sein als jeder einzelne."], [1 / R, "Das ist erst 1 : R. Bilde noch den Kehrwert."], [(a + b) / 2, "Der Mittelwert ist es nicht: Zwei Wege zusammen hemmen weniger als jeder allein."]], 0.11],
  ];
};
const M2_KANDIDATEN = spaeter(() => { const l = []; for (let a = 6; a <= 300; a += a < 60 ? 2 : 10) for (let b = a + 1; b <= 600; b++) if (glatt((a * b) / (a + b)) && b % 2 === 0) l.push({ a, b }); return sauber(l, M2_FELDER); });
const M2 = {
  schwierigkeit: "mittel",
  titel: "Zwei Wege für den Strom",
  abschnitt: "sec-parallel",
  generate() {
    const k = pick(M2_KANDIDATEN()), { a, b } = k, R = (a * b) / (a + b);
    return {
      promptHtml: `Zwei Widerstände mit ${a} Ω und ${b} Ω sind parallel geschaltet. Wie groß ist der Gesamtwiderstand in Ohm?`,
      correct: R, tolerance: 0.051,
      hinweis: hinweisAus(M2_FELDER(k)[0][1], 0.051),
      tipps: ["1 : R = 1 : R₁ + 1 : R₂", "Bringe die beiden Brüche auf denselben Nenner und bilde am Ende den Kehrwert."],
      musterloesungHtml: `${bruch("1", "R")} = ${bruch("1", `${a} Ω`)} + ${bruch("1", `${b} Ω`)} = ${bruch(`${b} + ${a}`, `${num(a * b)} Ω`)} = ${bruch(num(a + b), `${num(a * b)} Ω`)}<br>R = ${bruch(`${num(a * b)} Ω`, num(a + b))} = <strong>${num(R)} Ω</strong> — kleiner als ${a} Ω ✓`,
    };
  },
};

// ---------- S1: Unbekannter Widerstand ----------

const S1_FELDER = ({ U, a, x }) => {
  const mA = (1000 * U) / (a + x), U1 = (a * mA) / 1000;
  return [
    [U1, [[U - U1, "Das ist die Spannung am unbekannten Widerstand. Gefragt ist zuerst die am bekannten."], [a * mA, "Die Stromstärke gehört in Ampere in die Formel."], [U, "Die Spannung der Quelle verteilt sich auf beide Widerstände."]], 0.06],
    [x, [[a + x, "Das ist der Gesamtwiderstand. Davon geht der bekannte noch ab."], [(1000 * U1) / mA, "Das ist der bekannte Widerstand selbst."], [(U / mA) * 1000 + a, "Vom Gesamtwiderstand abziehen, nicht addieren."]], 0.6],
  ];
};
const S1_KANDIDATEN = spaeter(() => sauber([6, 9, 12, 24].flatMap((U) => [20, 30, 40, 50, 60, 80, 100, 120, 150].flatMap((a) => [10, 20, 30, 50, 60, 70, 80, 90, 100, 130, 150, 180, 200, 250].map((x) => ({ U, a, x })))).filter(({ U, a, x }) => a !== x && glatt((1000 * U) / (a + x)) && glatt((a * U) / (a + x), 2)), S1_FELDER));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Der unbekannte Widerstand",
  abschnitt: "sec-reihe",
  generate() {
    const k = pick(S1_KANDIDATEN()), { U, a, x } = k, mA = (1000 * U) / (a + x), U1 = (a * mA) / 1000, [fu, fx] = S1_FELDER(k);
    return {
      promptHtml: `Ein Widerstand mit ${a} Ω liegt in Reihe mit einem unbekannten Widerstand an ${U} V. Der Strommesser zeigt ${num(mA)} mA. Welche Spannung liegt an dem bekannten Widerstand? Wie groß ist der unbekannte?`,
      felder: [feld(`Spannung an ${a} Ω in V`, "V", fu, 0.026), feld("unbekannter Widerstand in Ω", "Ω", fx, 0.26)],
      tipps: ["Der Strom ist überall gleich: U = R · I am bekannten Widerstand.", "Was von der Spannung übrig bleibt, liegt am unbekannten. Dann R = U : I."],
      musterloesungHtml: `U<sub>1</sub> = ${a} Ω · ${num(mA / 1000)} A = <strong>${num(U1)} V</strong><br>U<sub>2</sub> = ${U} V − ${num(U1)} V = ${num(U - U1)} V, R<sub>2</sub> = ${bruch(`${num(U - U1)} V`, `${num(mA / 1000)} A`)} = <strong>${x} Ω</strong><br>Probe: ${U} V : (${a} Ω + ${x} Ω) = ${num(U / (a + x))} A ✓`,
    };
  },
};

// ---------- S2: Reserve an der Steckdosenleiste ----------

const S2_FELDER = ({ P, Q, n }) => {
  const I = (P + n * Q) / NETZ, frei = 16 - I;
  return [
    [I, [[(P + Q) / NETZ, `Das zweite Gerät ist mehrmals da. Jedes nimmt seinen eigenen Strom auf.`], [P / NETZ, "Die anderen Geräte kommen noch dazu."], [P + n * Q, "Das ist die Leistung in Watt. I = P : U."]], 0.011],
    [frei * NETZ, [[frei, "Das ist die freie Stromstärke in Ampere. Gefragt ist die Leistung: P = U · I."], [16 * NETZ, "So viel verträgt der Stromkreis insgesamt. Die laufenden Geräte gehen noch ab."], [P + n * Q, "So viel läuft schon. Gefragt ist, was noch dazukommen darf."]], 3],
  ];
};
const GROSSE = [["ein Heizlüfter", [1840, 2070]], ["ein Wasserkocher", [1840, 2070, 2300]], ["ein Backofen", [2300, 2530]], ["ein Bügeleisen", [1610, 1840]]];
const KLEINE = [["Bildschirme", 46], ["Spielekonsolen", 161], ["Laptops", 69], ["Halogenstrahler", 115], ["Aquarienheizungen", 207]];
const S2_KANDIDATEN = spaeter(() => sauber(GROSSE.flatMap(([g, ps]) => ps.flatMap((P) => KLEINE.flatMap(([h, Q]) => [2, 3, 4, 5].map((n) => ({ g, P, h, Q, n }))))).filter(({ P, Q, n }) => (P + n * Q) / NETZ <= 15), S2_FELDER));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Was darf noch dazu?",
  abschnitt: "sec-haushalt",
  generate() {
    const k = pick(S2_KANDIDATEN()), { g, P, h, Q, n } = k, I = (P + n * Q) / NETZ, [fi, fp] = S2_FELDER(k);
    return {
      promptHtml: `An einem Stromkreis (230 V, Sicherung 16 A) laufen ${g} mit ${num(P)} W und ${n} ${h} mit je ${Q} W. Wie groß ist der Gesamtstrom? Wie viel Watt darf ein weiteres Gerät höchstens haben, ohne dass die Sicherung abschaltet?`,
      felder: [feld("Gesamtstrom in A", "A", fi, 0.0101), feld("höchstens noch in W", "W", fp, 1.6)],
      tipps: ["I = P : U für jedes Gerät, dann addieren", "Bis 16 A fehlen noch … Ampere. P = U · I"],
      musterloesungHtml: `I = ${bruch(`${num(P)} W + ${n} · ${Q} W`, "230 V")} = ${bruch(`${num(P + n * Q)} W`, "230 V")} = <strong>${num(I)} A</strong><br>frei: 16 A − ${num(I)} A = ${num(16 - I)} A<br>P = 230 V · ${num(16 - I)} A = <strong>${num(NETZ * (16 - I))} W</strong>`,
    };
  },
};

// ---------- K1: Lichterkette ----------

const K1_FELDER = ({ n, P }) => {
  const I = P / NETZ, Ul = NETZ / n;
  return [
    [Ul, [[NETZ, "Die 230 V verteilen sich auf alle Lämpchen: Sie liegen in Reihe."], [n / NETZ, "Umgekehrt: Spannung durch Anzahl."]], 0.6],
    [1000 * I, [[(1000 * I) / n, "In Reihe fließt durch jedes Lämpchen der ganze Strom."], [I, "Das ist in Ampere. 1 A = 1000 mA."]], 1.1],
    [(NETZ * NETZ) / P / n, [[(NETZ * NETZ) / P, "Das ist der Widerstand der ganzen Kette. Er verteilt sich auf alle Lämpchen."]], 0.5],
  ];
};
const K1_KANDIDATEN = spaeter(() => sauber([10, 16, 20, 23, 25, 30, 35, 40, 46, 50].flatMap((n) => [23, 34.5, 46, 57.5, 69, 92, 115].map((P) => ({ n, P }))).filter(({ n, P }) => glatt(NETZ / n, 2) && P / n <= 5 && P / n >= 0.5), K1_FELDER));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Die Lichterkette",
  abschnitt: "sec-reihe",
  generate() {
    const k = pick(K1_KANDIDATEN()), { n, P } = k, I = P / NETZ, Ul = NETZ / n, Rl = Ul / I, [fu, fi, fr] = K1_FELDER(k);
    return {
      promptHtml: `Eine alte Lichterkette hat ${n} gleiche Lämpchen in Reihe. Auf dem Stecker steht 230 V, ${num(P)} W. Welche Spannung liegt an jedem Lämpchen? Wie viel Milliampere fließen? Wie groß ist der Widerstand eines leuchtenden Lämpchens?`,
      felder: [feld("Spannung je Lämpchen in V", "V", fu, 0.051), feld("Stromstärke in mA", "mA", fi, 0.51), feld("Widerstand eines Lämpchens in Ω", "Ω", fr, 0.011 * Rl)],
      tipps: ["In Reihe verteilt sich die Spannung gleichmäßig auf gleiche Lämpchen.", "Der Strom ist überall gleich: I = P : U für die ganze Kette.", "R = U : I für ein einzelnes Lämpchen"],
      musterloesungHtml: `U je Lämpchen = 230 V : ${n} = <strong>${num(Ul)} V</strong><br>I = ${bruch(`${num(P)} W`, "230 V")} = ${num(I)} A = <strong>${num(1000 * I)} mA</strong><br>R = ${bruch(`${num(Ul)} V`, `${num(I)} A`)} ${zeichen(Rl, 1)} <strong>${num(Rl, 1)} Ω</strong><br>Geht ein Lämpchen kaputt und wird überbrückt, liegen 230 V an ${n - 1} Lämpchen: Jedes bekommt etwas mehr und lebt kürzer.`,
    };
  },
};

// ---------- K2: Kochplatte mit zwei Heizdrähten ----------

const K2_FELDER = ({ P }) => {
  const R = (NETZ * NETZ) / P;
  return [
    [R, [[P / NETZ, "Das ist die Stromstärke. R = U : I."], [NETZ / P, "Erst I = P : U, dann R = U : I."]], 0.03 * R],
    [P / 2, [[2 * P, "Das wäre die Parallelschaltung. In Reihe ist der Widerstand doppelt so groß und die Stromstärke halb so groß."], [P, "Zwei Heizdrähte in Reihe haben zusammen den doppelten Widerstand. Dann ändert sich die Leistung."], [P / 4, "So viel gibt jeder einzelne Heizdraht ab. Gefragt sind beide zusammen."]], 0.02 * P],
    [2 * P, [[P / 2, "Das wäre die Reihenschaltung. Parallel liegt an jedem Heizdraht die volle Spannung."], [P, "So viel gibt ein Heizdraht allein ab, jetzt sind es zwei."], [4 * P, "Der Gesamtwiderstand halbiert sich, die Spannung bleibt. Dann verdoppelt sich die Leistung."]], 0.02 * P],
  ];
};
const PLATTEN = ["Eine Kochplatte", "Ein Heizlüfter", "Ein Waffeleisen", "Ein Einkochtopf", "Ein Handtuchtrockner"];
const K2_KANDIDATEN = spaeter(() => sauber(PLATTEN.flatMap((g) => [230, 345, 460, 575, 690, 805, 920, 1000, 1150, 1200].map((P) => ({ g, P }))), K2_FELDER));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Zwei Heizdrähte, drei Stufen",
  abschnitt: ["sec-reihe", "sec-parallel"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { g, P } = k, R = (NETZ * NETZ) / P, [fr, fs, fp] = K2_FELDER(k);
    return {
      promptHtml: `${g} hat zwei gleiche Heizdrähte. Auf Stufe 2 läuft nur einer davon an 230 V und gibt ${num(P)} W ab. Auf Stufe 1 liegen beide in Reihe, auf Stufe 3 beide parallel an 230 V. Der Widerstand eines Heizdrahts ändert sich dabei nicht. Wie groß ist er? Welche Leistung hat das Gerät auf Stufe 1 und auf Stufe 3?`,
      felder: [feld("Widerstand eines Heizdrahts in Ω", "Ω", fr, 0.011 * R), feld("Leistung auf Stufe 1 in W", "W", fs, 0.0051 * P), feld("Leistung auf Stufe 3 in W", "W", fp, 0.0051 * P)],
      tipps: ["I = P : U und R = U : I für einen Heizdraht", "In Reihe: doppelter Widerstand an derselben Spannung", "Parallel: Jeder Heizdraht liegt an 230 V, als wäre er allein."],
      musterloesungHtml: `I = ${bruch(`${num(P)} W`, "230 V")} ${zeichen(P / NETZ, 3)} ${num(P / NETZ, 3)} A, R = ${bruch("230 V", `${num(P / NETZ, 3)} A`)} ${zeichen(R, 1)} <strong>${num(R, 1)} Ω</strong><br>Stufe 1: doppelter Widerstand, halbe Stromstärke, also halbe Leistung: ${num(P)} W : 2 = <strong>${num(P / 2)} W</strong><br>Stufe 3: Beide laufen wie auf Stufe 2: 2 · ${num(P)} W = <strong>${num(2 * P)} W</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
