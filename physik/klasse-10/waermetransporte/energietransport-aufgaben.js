// Die zwölf Übungsaufgaben zu „Energie wird übertragen“ — drei je Stufe, je eine zum Kühlen (7):
//   einfach   — Wasser erwärmen, E = c · m · ΔT (4); Energiestrom durch ein Fenster, P = U · A · ΔT (2); Endtemperatur aus R · P
//   mittel    — Stoff an seiner Wärmekapazität erkennen (4); gleich gute Dämmung (2); nötiger thermischer Widerstand
//   schwierig — Mischtemperatur mit Probe (5); Strahlung und Kelvin-Temperatur (3); Widerstand einer Schicht Wärmeleitpaste
//   komplex   — Haus dämmen: Energie und Kosten (1 und 2); Isolierkanne im Test (4 und 6); Versuch mit Ventilator auswerten (4 und 7)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch, runde, strahlung, WKAP } from "./gemeinsam.js?v=1";

const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > eps));
}
const C_W = WKAP.Wasser;

// ---------- E1: Wasser erwärmen ----------

function e1Fehler({ m, a, b }) {
  return [
    [C_W * m * b, "Es zählt der Temperaturunterschied ΔT, nicht die Endtemperatur."],
    [C_W * (b - a), "Die Masse fehlt: E = c · m · ΔT."],
    [m * (b - a), "Die spezifische Wärmekapazität c = 4,19 kJ/(kg·K) fehlt."],
    [(m * (b - a)) / C_W, "Durch c geteilt statt malgenommen: Jedes Kilogramm und jedes Kelvin braucht 4,19 kJ."],
  ];
}
const E1_KANDIDATEN = spaeter(() => [0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 1.8, 2, 2.5].flatMap((m) => [10, 12, 15, 18, 20].flatMap((a) => [60, 70, 80, 90, 100].map((b) => ({ m, a, b })))));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wasser im Kessel",
  abschnitt: "sec-waermekapazitaet",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon(C_W * k.m * (k.b - k.a), e1Fehler(k)), 1.1);
    const { m, a, b } = k, E = C_W * m * (b - a);
    return {
      promptHtml: `${num(m)} kg Wasser (c = 4,19 kJ/(kg·K)) werden von ${a} °C auf ${b} °C erwärmt. Wie viele Kilojoule braucht das Wasser dafür?`,
      correct: E, tolerance: 0.51,
      hinweis: hinweisAus(e1Fehler(k), 0.51),
      tipps: ["E = c · m · ΔT", `ΔT = ${b} °C − ${a} °C = ${b - a} K`],
      musterloesungHtml: `ΔT = ${b} °C − ${a} °C = ${b - a} K<br>E = c · m · ΔT = 4,19 kJ/(kg·K) · ${num(m)} kg · ${b - a} K ${zeichen(E, 1)} <strong>${num(E, 1)} kJ</strong>`,
    };
  },
};

// ---------- E2: Fenster ----------

function e2Fehler({ U, A, Ta }) {
  return [
    [Ta < 0 ? U * A * (20 + Ta) : NaN, "Vorsicht mit dem Minuszeichen: Von einer Temperatur unter null bis 20 °C ist der Unterschied größer als 20 K."],
    [Ta === 0 ? NaN : U * A * 20, "Es zählt der Unterschied zwischen innen und außen, nicht die Innentemperatur."],
    [U * (20 - Ta), "Die Fläche fehlt: P = U · A · ΔT."],
    [A * (20 - Ta), "Der U-Wert fehlt: P = U · A · ΔT."],
  ];
}
const FENSTER = [["ein altes Fenster mit nur einer Scheibe", 5.8], ["ein altes Fenster mit zwei Scheiben", 2.8], ["ein neueres Fenster mit zwei Scheiben", 1.3], ["ein modernes Fenster mit drei Scheiben", 0.8], ["eine alte Haustür", 3.5], ["eine neue Haustür", 1.2]];
const E2_KANDIDATEN = spaeter(() => FENSTER.flatMap(([name, U]) => [1.5, 2, 2.4, 2.5, 3, 4].flatMap((A) => [-15, -10, -5, 0, 5, 8].map((Ta) => ({ name, U, A, Ta })))));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Energiestrom durch ein Fenster",
  abschnitt: "sec-leitung",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.U * k.A * (20 - k.Ta), e2Fehler(k)), 0.25);
    const { name, U, A, Ta } = k, P = U * A * (20 - Ta);
    return {
      promptHtml: `Durch ${name} (U-Wert ${num(U)} W/(m²·K)) mit ${num(A)} m² Fläche fließt Energie nach außen. Innen sind es 20 °C, außen ${num(Ta)} °C. Wie groß ist der Energiestrom in Watt?`,
      correct: P, tolerance: 0.11,
      hinweis: hinweisAus(e2Fehler(k), 0.11),
      tipps: ["P = U · A · ΔT", `ΔT = 20 °C − ${Ta < 0 ? `(${num(Ta)} °C)` : `${num(Ta)} °C`} = ${20 - Ta} K`],
      musterloesungHtml: `ΔT = 20 °C − ${Ta < 0 ? `(${num(Ta)} °C)` : `${num(Ta)} °C`} = ${20 - Ta} K<br>P = U · A · ΔT = ${num(U)} W/(m²·K) · ${num(A)} m² · ${20 - Ta} K = <strong>${num(P)} W</strong>`,
    };
  },
};

// ---------- E3: Wie warm wird es? ----------

function e3Fehler({ P, R, L }) {
  return [
    [P * R, "Das ist nur der Unterschied zur Luft. Die Lufttemperatur kommt noch dazu."],
    [L + P / R, "Malnehmen, nicht teilen: Für jedes Watt braucht es R Kelvin Unterschied, ΔT = R · P."],
    [L + P, "Der thermische Widerstand fehlt: ΔT = R · P."],
    [L + R, "Die Leistung fehlt: ΔT = R · P."],
  ];
}
const GERAETE = ["Ein Prozessor", "Ein LED-Strahler", "Ein Netzteil", "Ein Verstärker", "Ein Motorregler"];
const E3_KANDIDATEN = spaeter(() => GERAETE.flatMap((name) => [12, 15, 20, 25, 30, 40, 45, 60, 65, 80, 95, 120].flatMap((P) => [0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2, 2.5, 3].flatMap((R) => [15, 20, 25, 30].map((L) => ({ name, P, R, L }))))).filter(({ P, R, L }) => P * R >= 10 && L + P * R <= 100));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Wie warm wird es?",
  abschnitt: "sec-kuehlen",
  generate() {
    const k = ohneKollision(E3_KANDIDATEN(), (k) => werteVon(k.L + k.P * k.R, e3Fehler(k)), 0.25);
    const { name, P, R, L } = k, T = L + P * R;
    return {
      promptHtml: `${name} nimmt ${num(P)} W auf und gibt sie über einen Kühlkörper mit dem thermischen Widerstand ${num(R)} K/W an die Luft ab. Die Luft hat ${L} °C. Auf wie viel Grad Celsius steigt die Temperatur, bis sie gleich bleibt?`,
      correct: T, tolerance: 0.11,
      hinweis: hinweisAus(e3Fehler(k), 0.11),
      tipps: ["Die Temperatur bleibt gleich, wenn so viel abfließt, wie hineinkommt. Dann gilt ΔT = R · P.", "Endtemperatur = Lufttemperatur + ΔT"],
      musterloesungHtml: `ΔT = R · P = ${num(R)} K/W · ${num(P)} W = ${num(P * R)} K<br>${L} °C + ${num(P * R)} K = <strong>${num(T)} °C</strong>`,
    };
  },
};

// ---------- M1: Welcher Stoff ist das? ----------

function m1Fehler({ c, m, dT }) {
  const E = c * m * dT;
  return [
    [1 / c, "Umgekehrt geteilt: c = E : (m · ΔT)."],
    [E / dT, "Auch durch die Masse teilen: c gilt für 1 kg."],
    [E / (m * (20 + dT)), "Es zählt der Temperaturunterschied ΔT, nicht die Endtemperatur."],
    [E / m, "Auch durch ΔT teilen: c gilt für 1 K."],
  ];
}
const STOFFE = ["Speiseöl", "Aluminium", "Sand", "Eisen", "Kupfer", "Blei"];
const M1_KANDIDATEN = spaeter(() => STOFFE.flatMap((s) => [0.5, 0.8, 1.5, 2, 2.5, 4].flatMap((m) => [10, 20, 25, 30, 40, 50, 60].map((dT) => ({ s, c: WKAP[s], m, dT })))).filter(({ c, m, dT }) => glatt(c * m * dT, 2)));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Welcher Stoff ist das?",
  abschnitt: "sec-waermekapazitaet",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon(k.c, m1Fehler(k)), 0.0115);
    const { s, c, m, dT } = k, E = c * m * dT;
    return {
      promptHtml: `Einer Probe mit der Masse ${num(m)} kg wird die Energie ${num(E)} kJ zugeführt. Ihre Temperatur steigt dabei von 20 °C auf ${20 + dT} °C. Wie groß ist die spezifische Wärmekapazität in kJ/(kg·K)? (Die Tabelle in Abschnitt 4 verrät dann den Stoff.)`,
      correct: c, tolerance: 0.0051,
      hinweis: hinweisAus(m1Fehler(k), 0.0051),
      tipps: ["Stelle E = c · m · ΔT nach c um.", `ΔT = ${dT} K`],
      musterloesungHtml: `ΔT = ${20 + dT} °C − 20 °C = ${dT} K<br>c = ${bruch("E", "m · ΔT")} = ${bruch(`${num(E)} kJ`, `${num(m)} kg · ${dT} K`)} = <strong>${num(c)} kJ/(kg·K)</strong><br>Das ist ${s}.`,
    };
  },
};

// ---------- M2: Gleich gut gedämmt ----------

const DAEMM = [["Beton", 2], ["Ziegel", 0.8], ["Lehm", 0.6], ["Holz", 0.13], ["Porenbeton", 0.1], ["Kork", 0.045], ["Schafwolle", 0.04], ["Mineralwolle", 0.035]];
function m2Fehler({ l1, l2, d }) {
  return [
    [(d * l1) / l2, `Umgekehrt: ${l2 < l1 ? "Der zweite Stoff leitet schlechter, davon braucht man weniger" : "Der zweite Stoff leitet besser, davon braucht man mehr"}.`],
    [d, "Gleich dick heißt nicht gleich gut: Die Stoffe leiten verschieden gut."],
    [d * l2, "Noch durch λ des ersten Stoffs teilen: Gleicher Energiestrom heißt λ₁ : d₁ = λ₂ : d₂."],
  ];
}
const M2_KANDIDATEN = spaeter(() => DAEMM.flatMap(([s1, l1]) => DAEMM.flatMap(([s2, l2]) => [4, 6, 8, 10, 12, 15, 16, 18, 20, 24, 30, 36].map((d) => ({ s1, l1, s2, l2, d }))))
  .filter(({ l1, l2, d }) => l1 !== l2 && glatt((d * l2) / l1, 2) && (d * l2) / l1 >= 0.5 && (d * l2) / l1 <= 400));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Gleich gut gedämmt",
  abschnitt: "sec-leitung",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon((k.d * k.l2) / k.l1, m2Fehler(k)), 0.05);
    const { s1, l1, s2, l2, d } = k, x = (d * l2) / l1;
    return {
      promptHtml: `Eine Schicht ${s1} (λ = ${num(l1)} W/(m·K)) ist ${d} cm dick. Wie viele Zentimeter ${s2} (λ = ${num(l2)} W/(m·K)) dämmen genauso gut?`,
      correct: x, tolerance: 0.021,
      hinweis: hinweisAus(m2Fehler(k), 0.021),
      tipps: ["Bei gleicher Fläche und gleichem ΔT muss λ : d gleich sein.", `${l2 < l1 ? "Der zweite Stoff leitet schlechter, die Schicht wird dünner." : "Der zweite Stoff leitet besser, die Schicht wird dicker."}`],
      musterloesungHtml: `Gleicher Energiestrom: ${bruch("λ₁", "d₁")} = ${bruch("λ₂", "d₂")}, also d₂ = d₁ · ${bruch("λ₂", "λ₁")} = ${d} cm · ${bruch(num(l2), num(l1))} = <strong>${num(x)} cm</strong>`,
    };
  },
};

// ---------- M3: Der passende Kühler ----------

function m3Fehler({ P, max, L }) {
  return [
    [max / P, "Es zählt der Unterschied zur Luft, nicht die Höchsttemperatur."],
    [P / (max - L), "Umgekehrt geteilt: R = ΔT : P, in Kelvin je Watt."],
    [L / P, "Rechne mit dem Unterschied zwischen Höchsttemperatur und Luft."],
  ];
}
const M3_KANDIDATEN = spaeter(() => [25, 35, 40, 50, 60, 65, 80, 100, 120, 125, 150].flatMap((P) => [65, 70, 75, 80, 85, 90, 95].flatMap((max) => [15, 20, 25, 30, 35].map((L) => ({ P, max, L })))).filter(({ P, max, L }) => glatt((max - L) / P, 3)));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Der passende Kühler",
  abschnitt: "sec-kuehlen",
  generate() {
    const k = ohneKollision(M3_KANDIDATEN(), (k) => werteVon((k.max - k.L) / k.P, m3Fehler(k)), 0.012);
    const { P, max, L } = k, R = (max - L) / P;
    return {
      promptHtml: `Ein Prozessor nimmt ${P} W auf und darf höchstens ${max} °C heiß werden. Die Luft im Gehäuse hat ${L} °C. Wie groß darf der thermische Widerstand des Kühlers höchstens sein, in K/W?`,
      correct: R, tolerance: 0.0051,
      hinweis: hinweisAus(m3Fehler(k), 0.0051),
      tipps: ["Wie viele Kelvin darf der Prozessor wärmer sein als die Luft?", "R = ΔT : P"],
      musterloesungHtml: `ΔT = ${max} °C − ${L} °C = ${max - L} K<br>R = ${bruch("ΔT", "P")} = ${bruch(`${max - L} K`, `${P} W`)} = <strong>${num(R)} K/W</strong><br>Ein Kühler mit kleinerem Widerstand passt auch: Dann bleibt der Prozessor kühler.`,
    };
  },
};

// ---------- S1: Mischtemperatur ----------

const mischung = ({ c, m1, T1, m2, T2 }) => (c * m1 * T1 + C_W * m2 * T2) / (c * m1 + C_W * m2);
function s1Fehler(k) {
  const { c, m1, T1, m2, T2, s } = k, ohneC = (m1 * T1 + m2 * T2) / (m1 + m2), mitte = (T1 + T2) / 2;
  return [
    [s === "Wasser" ? NaN : ohneC, `Die Wärmekapazitäten fehlen: ${s} hat je Kilogramm und Kelvin nur ${num(c)} kJ, Wasser 4,19 kJ.`],
    [m1 === m2 && s !== "Wasser" ? NaN : m1 === m2 ? NaN : mitte, "Die Mitte stimmt nur, wenn c · m auf beiden Seiten gleich ist."],
    [mischung(k) - T2, "Das ist nur der Anstieg des Wassers. Gefragt ist die Temperatur danach."],
    [m1 === m2 ? NaN : (c * m2 * T1 + C_W * m1 * T2) / (c * m2 + C_W * m1), "Die Massen sind vertauscht."],
  ];
}
const HEISS = [["Wasser", "heißes Wasser", [0.2, 0.3, 0.5, 0.6, 0.8, 1, 1.5], [60, 70, 80, 90]], ["Eisen", "ein Eisenstück", [0.5, 1, 2, 3], [100, 150, 200, 300]], ["Aluminium", "ein Aluminiumstück", [0.5, 1, 2, 3], [100, 150, 200, 300]], ["Kupfer", "ein Kupferstück", [0.5, 1, 2, 3], [100, 150, 200, 300]]];
const S1_KANDIDATEN = spaeter(() => HEISS.map(([s, name, mm, tt]) => mm.flatMap((m1) => tt.flatMap((T1) => [0.4, 0.5, 1, 1.5, 2, 4].flatMap((m2) => [10, 15, 20].map((T2) => ({ s, name, c: WKAP[s], m1, T1, m2, T2 })))))
  .filter((k) => mischung(k) < 90 && verschieden(werteVon(mischung(k), s1Fehler(k)), 0.45))));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Welche Temperatur stellt sich ein?",
  abschnitt: "sec-mischen",
  generate() {
    // Erst der Stoff, dann die Zahlen: Wasser hätte sonst die meisten Kandidaten.
    const k = pick(pick(S1_KANDIDATEN())), { s, name, c, m1, T1, m2, T2 } = k, T = mischung(k), T0 = runde(T, 1);
    const C1 = c * m1, C2 = C_W * m2, ab = C1 * (T1 - T0), auf = C2 * (T0 - T2);
    return {
      promptHtml: `In ${num(m2)} kg Wasser mit ${T2} °C kommt ${name} mit ${num(m1)} kg und ${T1} °C. Welche gemeinsame Temperatur stellt sich ein (in °C, auf eine Nachkommastelle)? ${s === "Wasser" ? "c = 4,19 kJ/(kg·K)." : `Wasser: c = 4,19 kJ/(kg·K), ${s}: c = ${num(c)} kJ/(kg·K).`} Verluste an die Umgebung zählen nicht mit.`,
      correct: T, tolerance: 0.11,
      hinweis: hinweisAus(s1Fehler(k), 0.11),
      tipps: ["Abgegebene Energie = aufgenommene Energie", `Mischtemperatur = (c₁ · m₁ · T₁ + c₂ · m₂ · T₂) : (c₁ · m₁ + c₂ · m₂)`],
      musterloesungHtml: `warmer Körper: c · m = ${num(c)} · ${num(m1)} = ${num(C1)} kJ/K; Wasser: 4,19 · ${num(m2)} = ${num(C2)} kJ/K<br>ϑ = ${bruch(`${num(C1)} · ${T1} + ${num(C2)} · ${T2}`, `${num(C1)} + ${num(C2)}`)} °C ${zeichen(T, 1)} <strong>${num(T, 1)} °C</strong><br>Probe: abgegeben ${num(C1)} · (${T1} − ${num(T0)}) kJ ≈ ${num(ab, 0)} kJ, aufgenommen ${num(C2)} · (${num(T0)} − ${T2}) kJ ≈ ${num(auf, 0)} kJ${Math.round(ab) === Math.round(auf) ? "" : " — der kleine Unterschied kommt vom Runden der Temperatur"}`,
    };
  },
};

// ---------- S2: Strahlung und Kelvin-Temperatur ----------

function s2Fehler({ a, b }) {
  const k = (b + 273) / (a + 273), S = runde(strahlung(a), 0);
  const F = [
    [k, "Die Strahlung wächst nicht im selben Verhältnis wie die Temperatur, sondern mit ihrer vierten Potenz."],
    [k * k, "Vierte Potenz heißt viermal der Faktor: k · k · k · k."],
    [4 * k, "Hoch 4 ist nicht mal 4: k · k · k · k."],
    [Math.pow(b / a, 4), "Rechne zuerst in Kelvin um: Nur dort bedeutet „doppelt so viel“ etwas."],
  ];
  return { F, S: F.map(([x, t]) => [x * S, t]) };
}
const S2_KANDIDATEN = spaeter(() => ["eine Herdplatte", "ein Kachelofen", "ein Stück Blech", "ein Backstein", "ein Lötkolben"].flatMap((name) => [[300, 1.2], [300, 1.5], [300, 2], [300, 2.5], [300, 3], [320, 1.5], [320, 2], [320, 2.5], [350, 1.2], [350, 2], [360, 1.5], [360, 2], [400, 1.5], [400, 2], [280, 1.5], [280, 2]].map(([T, k]) => ({ name, a: T - 273, b: runde(T * k, 6) - 273 })))
  .filter((k) => { const f = s2Fehler(k), q = Math.pow((k.b + 273) / (k.a + 273), 4); return verschieden([q, ...f.F.map((x) => x[0])], 0.05 * q + 0.1); }));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Heißer — und wie viel mehr Strahlung?",
  abschnitt: "sec-strahlung",
  generate() {
    const kand = pick(S2_KANDIDATEN()), { name, a, b } = kand, f = s2Fehler(kand), k = runde((b + 273) / (a + 273), 6), q = Math.pow(k, 4), S = runde(strahlung(a), 0);
    return {
      promptHtml: `Bei ${a} °C strahlt ${name} etwa ${num(S)} W je m² ab. Nun wird die Oberfläche auf ${b} °C erhitzt. Auf das Wievielfache wächst die Strahlung, und wie viele Watt je m² sind das? Rechne mit T = ϑ + 273.`,
      felder: [
        { name: "Strahlung: so vielmal so viel", soll: q, toleranz: 0.011 * q, platzhalter: "-mal", hinweis: hinweisAus(f.F, 0.011 * q) },
        { name: "Strahlung in W je m²", soll: q * S, toleranz: 0.012 * q * S, platzhalter: "W/m²", hinweis: hinweisAus(f.S, 0.012 * q * S) },
      ],
      tipps: [`Rechne beide Temperaturen in Kelvin um: ${a + 273} K und ${b + 273} K.`, "Teile sie. Der Faktor kommt viermal vor: k · k · k · k."],
      musterloesungHtml: `T₁ = ${a + 273} K, T₂ = ${b + 273} K<br>Faktor: ${bruch(`${b + 273} K`, `${a + 273} K`)} = ${num(k)}<br>Strahlung: ${num(k)}<sup>4</sup> ${zeichen(q, 2)} <strong>${num(q, 2)}-mal so viel</strong><br>${num(q, 2)} · ${num(S)} W/m² ≈ <strong>${num(runde(q, 2) * S, 0)} W/m²</strong>`,
    };
  },
};

// ---------- S3: Eine dünne Schicht Paste ----------

// d in mm, A in cm²: 1 mm = 0,001 m, 1 cm² = 0,0001 m²
function s3Fehler({ d, A, l, P }) {
  const R = d / 1000 / (l * A * 1e-4);
  return {
    R: [[R / 100, "1 cm² sind nicht 0,01 m², sondern 0,0001 m²: 0,01 m · 0,01 m."], [R * 1000, "Die Dicke zuerst in Meter umrechnen: 1 mm = 0,001 m."], [1 / R, "Umgekehrt: R = d : (λ · A)."], [l * R, "Die Wärmeleitfähigkeit λ fehlt: R = d : (λ · A)."]],
    T: [[P / R, "Malnehmen: ΔT = R · P."], [R, "Das ist der Widerstand. Mal Leistung ergibt den Temperaturunterschied."]],
  };
}
const S3_KANDIDATEN = spaeter(() => [["Wärmeleitpaste", [4, 5, 8]], ["ein Klebeband", [0.5, 0.8, 1]], ["ein Silikonkissen", [1.6, 2, 2.5]]].flatMap(([was, ll]) => ll.flatMap((l) => [0.05, 0.08, 0.1, 0.2, 0.25].flatMap((d) => [4, 5, 8, 10, 12.5, 16].flatMap((A) => [45, 65, 80, 95, 120].map((P) => ({ was, l, d, A, P }))))))
  .filter((k) => { const R = k.d / 1000 / (k.l * k.A * 1e-4), f = s3Fehler(k), dT = R * k.P; return glatt(R, 4) && dT >= 0.5 && dT <= 60 && verschieden([R, ...f.R.map((x) => x[0])], 0.03 * R) && verschieden([dT, ...f.T.map((x) => x[0])], 0.03 * dT); }));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Eine dünne Schicht dazwischen",
  abschnitt: ["sec-leitung", "sec-kuehlen"],
  generate() {
    const k = pick(S3_KANDIDATEN()), { was, l, d, A, P } = k, f = s3Fehler(k), dm = d / 1000, Am = A * 1e-4, R = dm / (l * Am), dT = R * P;
    return {
      promptHtml: `Zwischen einem Prozessor und seinem Kühlkörper liegt ${was} (λ = ${num(l)} W/(m·K)), ${num(d)} mm dick auf ${num(A)} cm². Es fließen ${P} W hindurch. Wie groß ist der thermische Widerstand der Schicht, und wie groß ist der Temperaturunterschied zwischen ihren beiden Seiten?`,
      felder: [
        { name: "thermischer Widerstand in K/W", soll: R, toleranz: 0.011 * R, platzhalter: "K/W", hinweis: hinweisAus(f.R, 0.011 * R) },
        { name: "Temperaturunterschied in K", soll: dT, toleranz: 0.011 * dT, platzhalter: "K", hinweis: hinweisAus(f.T, 0.011 * dT) },
      ],
      tipps: ["R = d : (λ · A), alles in Metern: 1 mm = 0,001 m, 1 cm² = 0,0001 m²", "ΔT = R · P"],
      musterloesungHtml: `d = ${num(dm, 6)} m, A = ${num(Am, 6)} m²<br>R = ${bruch("d", "λ · A")} = ${bruch(`${num(dm, 6)} m`, `${num(l)} W/(m·K) · ${num(Am, 6)} m²`)} = <strong>${num(R)} K/W</strong><br>ΔT = R · P = ${num(R)} K/W · ${P} W ${zeichen(dT, 2)} <strong>${num(dT, 2)} K</strong>`,
    };
  },
};

// ---------- K1: Haus dämmen ----------

const PREIS = 0.12;                    // € je kWh, typischer Preis für Heizenergie
function k1Fehler({ A, Ua, Un, dT, tage }) {
  const Ea = (Ua * A * dT * 24) / 1000, spar = ((Ua - Un) * A * dT * 24 * tage) / 1000;
  return {
    E: [[Ea * 1000, "Das sind Wattstunden. 1000 Wh sind 1 kWh."], [(Ua * A * dT) / 1000, "Das ist die Leistung in kW. Für einen Tag noch mal 24 h."], [(Un * A * dT * 24) / 1000, "Das ist der Wert nach dem Dämmen."]],
    S: [[Ea * tage, "Das ist der Verbrauch vorher. Gefragt ist, wie viel weniger es nach dem Dämmen ist."], [(Un * A * dT * 24 * tage) / 1000, "Das ist der Verbrauch danach. Gefragt ist die Ersparnis."], [spar / tage, `Das ist die Ersparnis an einem Tag. Die Heizzeit dauert ${tage} Tage.`]],
    G: [[Ea * tage * PREIS, "Das sind die Kosten vorher, nicht die Ersparnis."], [spar / PREIS, "Malnehmen: Jede Kilowattstunde kostet 0,12 €."], [spar * PREIS * 100, "Das sind Cent."]],
  };
}
const K1_KANDIDATEN = spaeter(() => [80, 100, 120, 125, 150, 180, 200].flatMap((A) => [1.2, 1.4, 1.5, 1.6, 1.8, 2].flatMap((Ua) => [0.2, 0.24, 0.25, 0.3].flatMap((Un) => [12, 14, 15, 16].flatMap((dT) => [180, 200, 220].map((tage) => ({ A, Ua, Un, dT, tage })))))));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Lohnt sich die Dämmung?",
  abschnitt: ["sec-wege", "sec-leitung"],
  generate() {
    const k = pick(K1_KANDIDATEN()), { A, Ua, Un, dT, tage } = k, f = k1Fehler(k);
    const Pa = Ua * A * dT, Ea = (Pa * 24) / 1000, Pn = Un * A * dT, spar = ((Pa - Pn) * 24 * tage) / 1000;
    return {
      promptHtml: `Die Außenwände eines Hauses sind ${A} m² groß und haben den U-Wert ${num(Ua)} W/(m²·K). Eine Dämmung senkt ihn auf ${num(Un)} W/(m²·K). In der Heizzeit von ${tage} Tagen ist es innen im Mittel ${dT} K wärmer als außen. Eine Kilowattstunde Heizenergie kostet 0,12 €. Wie viel Energie fließt vorher an einem Tag durch die Wände, und was spart die Dämmung in einer Heizzeit?`,
      felder: [
        { name: "vorher an einem Tag in kWh", soll: Ea, toleranz: 0.0051 * Ea, platzhalter: "kWh", hinweis: hinweisAus(f.E, 0.0051 * Ea) },
        { name: "Ersparnis in einer Heizzeit in kWh", soll: spar, toleranz: 0.0051 * spar, platzhalter: "kWh", hinweis: hinweisAus(f.S, 0.0051 * spar) },
        { name: "Ersparnis in einer Heizzeit in €", soll: spar * PREIS, toleranz: 0.0061 * spar * PREIS, platzhalter: "€", hinweis: hinweisAus(f.G, 0.0061 * spar * PREIS) },
      ],
      tipps: ["P = U · A · ΔT, dann E = P · t mit t = 24 h. 1000 Wh = 1 kWh.", "Für die Ersparnis kannst du gleich mit dem Unterschied der beiden U-Werte rechnen."],
      musterloesungHtml: `vorher: P = ${num(Ua)} · ${A} · ${dT} W = ${num(Pa)} W; an einem Tag E = ${num(Pa)} W · 24 h = ${num(Pa * 24)} Wh = <strong>${num(Ea)} kWh</strong><br>nachher: P = ${num(Un)} · ${A} · ${dT} W = ${num(Pn)} W<br>Ersparnis: (${num(Pa)} − ${num(Pn)}) W · 24 h · ${tage} = ${num((Pa - Pn) * 24 * tage)} Wh = <strong>${num(spar)} kWh</strong><br>${num(spar)} kWh · 0,12 €/kWh ${zeichen(spar * PREIS, 0)} <strong>${num(spar * PREIS, 0)} €</strong> in jeder Heizzeit`,
    };
  },
};

// ---------- K2: Isolierkanne im Test ----------

function k2Fehler({ m, a, b, t }) {
  const E = C_W * m * (a - b), P = (E * 1000) / (t * 3600), diff = (a + b) / 2 - 20;
  return {
    E: [[C_W * m * a, "Es zählt, um wie viel Kelvin der Tee kälter wird."], [C_W * (a - b), "Die Masse fehlt: E = c · m · ΔT."], [m * (a - b), "Die Wärmekapazität des Wassers fehlt: c = 4,19 kJ/(kg·K)."]],
    P: [[E / t, "Das sind Kilojoule je Stunde. Watt heißt Joule je Sekunde: 1 h = 3600 s, 1 kJ = 1000 J."], [(E * 1000) / 3600, `Noch durch ${t} teilen: Die Energie floss in ${t} Stunden.`], [(E * 1000) / (t * 60), "1 h = 3600 s, nicht 60 s."]],
    K: [[P / (a - b), "Gefragt ist der Unterschied zwischen Tee und Zimmer, nicht die Abkühlung des Tees."], [P / ((a + b) / 2), "Zieh die Zimmertemperatur ab: Nur der Unterschied treibt den Energiestrom."], [P * diff, "Geteilt, nicht malgenommen: Watt je Kelvin."]],
  };
}
const K2_KANDIDATEN = spaeter(() => [0.5, 0.75, 0.8, 1.2, 1.5, 1.8].flatMap((m) => [80, 85, 90, 95].flatMap((a) => [10, 12, 14, 16, 18, 20, 24].flatMap((dT) => [2, 3, 4, 5, 6, 8].map((t) => ({ m, a, b: a - dT, t }))))));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Isolierkannen im Test",
  abschnitt: ["sec-waermekapazitaet", "sec-thermoskanne"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { m, a, b, t } = k, f = k2Fehler(k);
    const E = C_W * m * (a - b), P = (E * 1000) / (t * 3600), diff = (a + b) / 2 - 20, q = P / diff;
    const wer = pick(["Caroline", "Petra", "Simone", "Michael", "Thomas", "Johannes"]);
    return {
      promptHtml: `${wer} testet eine Isolierkanne: ${num(m)} kg Tee (c wie Wasser, 4,19 kJ/(kg·K)) kühlen in ${t} h von ${a} °C auf ${b} °C ab. Im Zimmer sind es 20 °C. Wie viel Energie ist hinausgeflossen, wie groß war der Energiestrom im Mittel, und wie viel Watt sind das je Kelvin Unterschied zum Zimmer? Nimm als Temperatur des Tees die Mitte zwischen Anfang und Ende.`,
      felder: [
        { name: "Energie in kJ", soll: E, toleranz: 0.0051 * E, platzhalter: "kJ", hinweis: hinweisAus(f.E, 0.0051 * E) },
        { name: "mittlerer Energiestrom in W", soll: P, toleranz: 0.011 * P, platzhalter: "W", hinweis: hinweisAus(f.P, 0.011 * P) },
        { name: "Energiestrom je Kelvin in W/K", soll: q, toleranz: 0.03 * q, platzhalter: "W/K", hinweis: hinweisAus(f.K, 0.03 * q) },
      ],
      tipps: ["E = c · m · ΔT, dann P = E : t mit Joule und Sekunden.", `Mitte der Teetemperatur: (${a} °C + ${b} °C) : 2. Davon die 20 °C des Zimmers abziehen.`],
      musterloesungHtml: `E = 4,19 · ${num(m)} · (${a} − ${b}) kJ ${zeichen(E, 1)} <strong>${num(E, 1)} kJ</strong><br>P = ${bruch(`${num(E * 1000, 0)} J`, `${t} · 3600 s`)} ${zeichen(P, 2)} <strong>${num(P, 2)} W</strong><br>Tee im Mittel ${num((a + b) / 2)} °C, also ${num(diff)} K wärmer als das Zimmer: ${bruch(`${num(P, 2)} W`, `${num(diff)} K`)} ≈ <strong>${num(q, 3)} W/K</strong>`,
    };
  },
};

// ---------- K3: Versuch mit dem Ventilator ----------

const LUFT = 20;                       // °C
function k3Fehler({ m, a, d1, d2, t }) {
  const P = (d) => (C_W * 1000 * m * d) / (t * 60), diff = a - d2 / 2 - LUFT;
  return {
    A: [[P(d1) * 60, "Watt heißt Joule je Sekunde: Rechne die Minuten in Sekunden um."], [P(d1) / 1000, "Das sind Kilowatt. 1 kJ = 1000 J."], [P(d1) / m, "Die Masse fehlt: E = c · m · ΔT."], [P(a - d1), "Es zählt, um wie viel Kelvin das Wasser kälter wird, nicht die Endtemperatur."]],
    B: [[P(d2) * 60, "Watt heißt Joule je Sekunde: Rechne die Minuten in Sekunden um."], [P(d1), "Das ist der Energiestrom in ruhender Luft."], [P(d2 - d1), "Das ist nur, was durch den Ventilator dazukommt."]],
    R: [[P(d2) / diff, "Umgekehrt geteilt: R = ΔT : P, in Kelvin je Watt."], [d2 / P(d2), "Gemeint ist der Unterschied zwischen Wasser und Luft, nicht die Abkühlung des Wassers."], [(a - d2 / 2) / P(d2), "Zieh die Lufttemperatur ab: Nur der Unterschied treibt den Energiestrom an."]],
  };
}
const K3_KANDIDATEN = spaeter(() => [0.15, 0.2, 0.25, 0.3].flatMap((m) => [70, 75, 80, 85, 90].flatMap((a) => [5, 8, 10].flatMap((t) => [4, 5, 6, 7, 8].flatMap((d1) => [10, 12, 14, 16, 18].map((d2) => ({ m, a, t, d1, d2 }))))))
  .filter((k) => { const f = k3Fehler(k), P = (d) => (C_W * 1000 * k.m * d) / (k.t * 60), R = (k.a - k.d2 / 2 - LUFT) / P(k.d2); return k.d2 >= 1.8 * k.d1 && k.d2 <= 3 * k.d1 && [[P(k.d1), f.A], [P(k.d2), f.B], [R, f.R]].every(([s, ff]) => verschieden([s, ...ff.map((x) => x[0])], 0.05 * s)); }));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Zwei Becher, ein Ventilator",
  abschnitt: ["sec-waermekapazitaet", "sec-kuehlen"],
  generate() {
    const k = pick(K3_KANDIDATEN()), { m, a, d1, d2, t } = k, f = k3Fehler(k);
    const E = (d) => C_W * m * d, P = (d) => (E(d) * 1000) / (t * 60), mitte = a - d2 / 2, diff = mitte - LUFT, R = diff / P(d2);
    const wer = pick(["Caroline", "Petra", "Simone", "Michael", "Thomas", "Johannes"]);
    return {
      promptHtml: `${wer} füllt zwei gleiche Becher mit je ${num(m)} kg Wasser von ${a} °C (c = 4,19 kJ/(kg·K)). Einer steht in ruhender Luft, der andere vor einem Ventilator; die Luft hat überall ${LUFT} °C. Nach ${t} min zeigen die Thermometer ${a - d1} °C und ${a - d2} °C. Wie groß war der Energiestrom in ruhender Luft, wie groß vor dem Ventilator? Und wie groß ist der thermische Widerstand vor dem Ventilator? Nimm dafür als Temperatur des Wassers die Mitte zwischen Anfang und Ende.`,
      felder: [
        { name: "Energiestrom in ruhender Luft in W", soll: P(d1), toleranz: 0.011 * P(d1), platzhalter: "W", hinweis: hinweisAus(f.A, 0.011 * P(d1)) },
        { name: "Energiestrom vor dem Ventilator in W", soll: P(d2), toleranz: 0.011 * P(d2), platzhalter: "W", hinweis: hinweisAus(f.B, 0.011 * P(d2)) },
        { name: "thermischer Widerstand vor dem Ventilator in K/W", soll: R, toleranz: 0.021 * R, platzhalter: "K/W", hinweis: hinweisAus(f.R, 0.021 * R) },
      ],
      tipps: [`E = c · m · ΔT für jeden Becher, dann P = E : t mit t = ${t * 60} s.`, `Mitte vor dem Ventilator: (${a} °C + ${a - d2} °C) : 2. Der Unterschied zur Luft treibt den Energiestrom an, R = ΔT : P.`],
      musterloesungHtml: `ruhende Luft: E = 4,19 · ${num(m)} · ${d1} kJ ${zeichen(E(d1), 2)} ${num(E(d1), 2)} kJ, P = ${bruch(`${num(E(d1) * 1000, 0)} J`, `${t * 60} s`)} ${zeichen(P(d1), 1)} <strong>${num(P(d1), 1)} W</strong><br>vor dem Ventilator: E = 4,19 · ${num(m)} · ${d2} kJ ${zeichen(E(d2), 2)} ${num(E(d2), 2)} kJ, P = ${bruch(`${num(E(d2) * 1000, 0)} J`, `${t * 60} s`)} ${zeichen(P(d2), 1)} <strong>${num(P(d2), 1)} W</strong><br>Wasser im Mittel ${num(mitte)} °C, also ${num(diff)} K wärmer als die Luft: R = ${bruch(`${num(diff)} K`, `${num(P(d2), 1)} W`)} ≈ <strong>${num(R, 2)} K/W</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
