// Die zwölf Übungsaufgaben zu „Erweiterung der menschlichen Sinne“ — drei je Stufe:
//   einfach   — Schwingungen zählen (1); Signalkette ordnen (2); Stufen eines Wandlers (6)
//   mittel    — Temperatur aus Widerstand und Tabelle (3); Spannungsteiler (4); Fotowiderstand (5)
//   schwierig — Widerstand des Sensors aus dem Signal (4); zwischen zwei Tabellenwerten (3); Datenmenge (6)
//   komplex   — Widerstand für eine Schwelle wählen (5); nötige Bits (6); zwei Spannungsteiler vergleichen (4)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, spaeter } from "./seite.js?v=1";
import { bruch } from "./gemeinsam.js?v=1";

// Fehlerwerte liegen oft in ganz anderen Größenordnungen (0,16 und 160): Ein Fehlerwert gilt darum nur auf höchstens 3 % genau als
// getroffen, und zwei Werte desselben Felds gelten als verschieden, wenn sie um mehr als `eps` oder um mehr als 7 % auseinanderliegen.
const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, Math.min(tol, 0.03 * Math.abs(x)) + 1e-9)) || [0, ""])[1];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > Math.min(eps, 0.07 * Math.max(Math.abs(a), Math.abs(b)))));
}
// `felder(k)` liefert je Eingabefeld [soll, fehler, eps]: Kollidieren dürfen die Werte nur innerhalb eines Feldes nicht.
const sauber = (liste, felder) => liste.filter((k) => felder(k).every(([soll, fehler, eps]) => verschieden([soll, ...fehler.map((f) => f[0])], eps)));
const feld = (name, einheit, [soll, fehler], tol) => ({ name, soll, toleranz: tol, platzhalter: einheit, hinweis: hinweisAus(fehler, tol) });
const gl = (x, st) => `${zeichen(x, st)} <strong>${num(x, st)}`;    // die Einheit und </strong> folgen im Text

// Die Tabelle des Heißleiters, wie sie auf der Seite steht.
const TABELLE = [[0, 33.6], [10, 20.2], [20, 12.5], [30, 8], [40, 5.3], [50, 3.6], [60, 2.5]];

// ---------- E1: Schwingungen zählen ----------

const e1Fehler = ({ f, t }) => [
  [(f * t) / 1000, "Kilohertz heißt tausend Schwingungen je Sekunde: Rechne erst in Hertz um."],
  [f * t * 1000, "Die Zeit steht in Millisekunden. Rechne sie erst in Sekunden um."],
  [f / t, "Malnehmen, nicht teilen: so viele Schwingungen je Sekunde, mal die Zahl der Sekunden."],
];
const RUFER = [["Ein Ultraschallsensor am Auto sendet einen Ton mit", [40, 48, 50, 60]], ["Eine Zwergfledermaus ruft mit", [45, 50]], ["Ein Fledermausdetektor empfängt einen Ruf mit", [25, 40, 80]], ["Ein Abstandssensor am Saugroboter sendet einen Ton mit", [40]]];
const E1_KANDIDATEN = spaeter(() => sauber(RUFER.flatMap(([wer, F]) => F.flatMap((f) => [0.2, 0.3, 0.4, 0.5, 1.5, 2, 3, 4, 5].map((t) => ({ wer, f, t })))), (k) => [[k.f * k.t, e1Fehler(k), 0.5]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Schwingungen zählen",
  abschnitt: "sec-sinne",
  generate() {
    const k = pick(E1_KANDIDATEN()), { wer, f, t } = k, n = f * t;
    return {
      promptHtml: `${wer} ${f} kHz. Er dauert ${num(t)} ms. Wie viele Schwingungen sind das?`,
      correct: n, tolerance: 0.01, hinweis: hinweisAus(e1Fehler(k), 0.01),
      tipps: [`${f} kHz = ${num(f * 1000)} Hz: So viele Schwingungen sind es in einer Sekunde.`, `${num(t)} ms = ${num(t / 1000)} s`],
      musterloesungHtml: `${num(f * 1000)} Schwingungen je Sekunde · ${num(t / 1000)} s = <strong>${num(n)}</strong> Schwingungen`,
    };
  },
};

// ---------- E2: Signalkette ordnen ----------

const KETTEN = [
  ["einen Fahrstuhl, der bei Übergewicht stehen bleibt", ["Mehrere Personen steigen ein und drücken auf den Boden.", "Ein Dehnungsmessstreifen unter dem Boden ändert seinen Widerstand.", "Ein Chip vergleicht das Signal mit der erlaubten Last.", "Ein Lautsprecher summt, und der Motor läuft nicht an."]],
  ["ein Gewächshaus, das sich selbst lüftet", ["Die Sonne erwärmt die Luft im Gewächshaus.", "Ein Heißleiter ändert seinen Widerstand.", "Die Steuerung vergleicht das Signal mit dem Wert für 28 °C.", "Ein Motor öffnet das Dachfenster."]],
  ["ein Handy, das im Dunkeln die Anzeige dimmt", ["Jemand schaltet im Zimmer das Licht aus.", "Ein Lichtsensor neben der Kamera liefert eine andere Spannung.", "Der Prozessor berechnet eine passende Helligkeit.", "Die Anzeige leuchtet schwächer."]],
  ["einen Wasserkocher, der sich abschaltet", ["Das Wasser kocht.", "Ein Heißleiter am Boden hat jetzt einen kleinen Widerstand.", "Ein Chip erkennt an der Spannung, dass 100 °C erreicht sind.", "Ein Schalter unterbricht den Heizstrom."]],
];
function reihen(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => reihen([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])); }
const alsZahl = (r) => Number(r.join(""));
// `folge[i]` ist die Nummer, unter der Glied i der Kette in der Aufgabe steht. Geordnete und umgekehrte Listen sind zu leicht.
const e2Fehler = ({ folge: [a, b, c, d] }) => [
  [alsZahl([d, c, b, a]), "Das ist die Kette rückwärts. Sie beginnt in der Umwelt und endet mit der Ausgabe."],
  [alsZahl([b, a, c, d]), "Der Sensor reagiert erst, wenn sich in der Umwelt etwas geändert hat."],
  [alsZahl([a, b, d, c]), "Vor der Ausgabe steht die Verarbeitung: Erst wird entschieden, dann gehandelt."],
  [alsZahl([a, c, b, d]), "Verarbeiten kann man erst, was der Sensor gewandelt hat."],
];
const E2_KANDIDATEN = spaeter(() => KETTEN.flatMap(([was, saetze]) => reihen([1, 2, 3, 4]).filter((r) => !["1234", "4321"].includes(r.join(""))).map((folge) => ({ was, saetze, folge }))));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Die Signalkette ordnen",
  abschnitt: "sec-kette",
  generate() {
    const k = pick(E2_KANDIDATEN()), { was, saetze, folge } = k, liste = [1, 2, 3, 4].map((nr) => saetze[folge.indexOf(nr)]);
    return {
      promptHtml: `Die vier Sätze beschreiben ${was}. Sie stehen durcheinander.<br>${liste.map((s, i) => `(${i + 1}) ${s}`).join("<br>")}<br>Ordne sie von der Umwelt bis zur Ausgabe und schreibe die vier Nummern ohne Abstand hintereinander, für die Folge 4, 3, 2, 1 also 4321.`,
      correct: alsZahl(folge), tolerance: 0.1, hinweis: hinweisAus(e2Fehler(k), 0.1),
      tipps: ["Was geschieht zuerst, noch ganz ohne Technik?", "Umwelt → Sensor → Verarbeitung → Ausgabe"],
      musterloesungHtml: `${saetze.map((s, i) => `${["Umwelt", "Sensor", "Verarbeitung", "Ausgabe"][i]}: (${folge[i]}) ${s}`).join("<br>")}<br>Reihenfolge: <strong>${folge.join("")}</strong>`,
    };
  },
};

// ---------- E3: Stufen eines Wandlers ----------

const e3Stufen = ({ n }) => [2 ** n, [
  [2 * n, "Nicht mal 2: Jedes weitere Bit verdoppelt die Zahl der Stufen. Rechne 2 hoch n."],
  [n * n, "Umgekehrt: 2 hoch n, nicht n hoch 2."],
  [2 ** n - 1, "Das ist die größte Nummer. Mit der 0 ist es eine Stufe mehr."],
]];
const e3Breite = ({ n, U }) => [(1000 * U) / 2 ** n, [
  [U / 2 ** n, "Das sind Volt. Gefragt sind Millivolt: mal 1000."],
  [(1000 * U) / n, "Teile durch die Zahl der Stufen, nicht durch die Zahl der Bits."],
  [2 ** n / U, "Umgekehrt: Messbereich geteilt durch Zahl der Stufen."],
]];
const E3_KANDIDATEN = spaeter(() => sauber([3, 5, 6, 7, 8, 9, 10, 11, 12].flatMap((n) => [1, 2, 2.5, 3, 4, 5, 10].map((U) => ({ n, U }))), (k) => [[...e3Stufen(k), 0.5], [...e3Breite(k), 0.5]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Wie fein ist der Wandler?",
  abschnitt: "sec-digital",
  generate() {
    const k = pick(E3_KANDIDATEN()), { n, U } = k, st = 2 ** n, b = (1000 * U) / st;
    return {
      promptHtml: `Ein Wandler hat ${n} Bit für den Messbereich 0 bis ${num(U)} V. Wie viele Stufen gibt es, und wie breit ist eine Stufe in Millivolt? Runde die Breite auf zwei Stellen nach dem Komma.`,
      felder: [feld("Zahl der Stufen", "Stufen", e3Stufen(k), 0.1), feld("Breite einer Stufe", "mV", e3Breite(k), 0.0051)],
      tipps: ["Jedes Bit verdoppelt: 2, 4, 8, 16 …", "Breite = Messbereich : Zahl der Stufen"],
      musterloesungHtml: `Stufen: 2<sup>${n}</sup> = <strong>${num(st)}</strong><br>Breite: ${num(U)} V : ${num(st)} = ${num(1000 * U)} mV : ${num(st)} ${gl(b, 2)} mV</strong>`,
    };
  },
};

// ---------- M1: Temperatur aus Widerstand und Tabelle ----------

const m1R = ({ U, I }) => [U / I, [
  [(1000 * U) / I, "Das sind Ohm. Gefragt sind Kiloohm: geteilt durch 1000."],
  [U * I, "Teilen, nicht malnehmen: R = U : I."],
  [I / U, "Umgekehrt: R = U : I."],
]];
const m1T = ({ t }) => [t, [
  [60 - t === t ? NaN : 60 - t, "Falsch herum gelesen: Beim Heißleiter gehört der große Widerstand zur kleinen Temperatur."],
]];
const M1_KANDIDATEN = spaeter(() => sauber(TABELLE.slice(1, 6).flatMap(([t, R]) => [1, 1.5, 2, 2.4, 3, 4, 4.5].map((U) => ({ t, R, U, I: Math.round((1000 * U) / R) / 1000 }))).filter((k) => Math.abs(k.U / k.I - k.R) < 0.04), (k) => [[...m1R(k), 0.2], [...m1T(k), 1]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie warm ist das Wasser?",
  abschnitt: "sec-heissleiter",
  generate() {
    const k = pick(M1_KANDIDATEN()), { t, R, U, I } = k;
    return {
      promptHtml: `An einem Heißleiter im Wasser liegen ${num(U)} V, und es fließen ${num(I)} mA. Die Tabelle des Heißleiters: ${TABELLE.slice(1, 6).map(([a, b]) => `${a} °C: ${num(b)} kΩ`).join("; ")}. Wie groß ist der Widerstand in Kiloohm, auf eine Stelle nach dem Komma gerundet, und wie warm ist das Wasser in °C?`,
      felder: [feld("Widerstand", "kΩ", m1R(k), 0.051), feld("Temperatur", "°C", m1T(k), 0.5)],
      tipps: ["R = U : I. Volt durch Milliampere gibt Kiloohm.", "Suche den Widerstand in der Tabelle und lies die Temperatur ab."],
      musterloesungHtml: `R = U : I = ${num(U)} V : ${num(I)} mA ${gl(U / I, 1)} kΩ</strong><br>In der Tabelle gehören ${num(R)} kΩ zu <strong>${t} °C</strong>.`,
    };
  },
};

// ---------- M2: Spannungsteiler ----------

const m2I = ({ U, rs, rf }) => [U / (rs + rf), [
  [U / rf, "Beide Widerstände liegen in Reihe: Teile durch ihre Summe."],
  [U / rs, "Beide Widerstände liegen in Reihe: Teile durch ihre Summe, nicht nur durch den Sensor."],
  [U / (rs + rf) / 1000, "Volt durch Kiloohm gibt schon Milliampere."],
]];
const m2U = ({ U, rs, rf }) => [(U * rf) / (rs + rf), [
  [(U * rs) / (rs + rf), "Das ist die Spannung am Heißleiter. Gefragt ist die am festen Widerstand."],
  [(U * rf) / rs, "Der Anteil ist R<sub>F</sub> geteilt durch beide Widerstände zusammen, nicht durch den anderen."],
  [U / 2, "Halbe-halbe gilt nur, wenn beide Widerstände gleich groß sind."],
]];
const M2_KANDIDATEN = spaeter(() => sauber([5, 6, 9, 12].flatMap((U) => TABELLE.map((z) => z[1]).flatMap((rs) => [1, 2, 5, 10, 20].map((rf) => ({ U, rs, rf })))), (k) => [[...m2I(k), 0.02], [...m2U(k), 0.05]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Das Signal des Thermometers",
  abschnitt: "sec-teiler",
  generate() {
    const k = pick(M2_KANDIDATEN()), { U, rs, rf } = k, I = U / (rs + rf), UA = I * rf;
    return {
      promptHtml: `Ein Heißleiter hat gerade ${num(rs)} kΩ. Er liegt in Reihe mit einem festen Widerstand von ${rf} kΩ an ${U} V. Wie groß ist die Stromstärke in Milliampere, auf drei Stellen nach dem Komma gerundet? Wie groß ist die Spannung am festen Widerstand in Volt, auf zwei Stellen gerundet?`,
      felder: [feld("Stromstärke", "mA", m2I(k), 0.00051), feld("Spannung am festen Widerstand", "V", m2U(k), 0.0051)],
      tipps: ["In der Reihenschaltung addieren sich die Widerstände.", "I = U : (Summe beider Widerstände); dann U<sub>A</sub> = R<sub>F</sub> · I."],
      musterloesungHtml: `I = ${bruch(`${U} V`, `${num(rs)} kΩ + ${rf} kΩ`)} ${gl(I, 3)} mA</strong><br>U<sub>A</sub> = ${U} V · ${bruch(String(rf), num(rs + rf))} ${gl(UA, 2)} V</strong>`,
    };
  },
};

// ---------- M3: Fotowiderstand ----------

const m3R = ({ r10, k }) => [r10 / 5 ** k, [
  [r10 / 10 ** k, "Zehnmal so viel Licht verkleinert den Widerstand auf ein Fünftel, nicht auf ein Zehntel."],
  [r10 * 5 ** k, "Mehr Licht löst mehr Elektronen: Der Widerstand wird kleiner."],
  [k > 1 ? r10 / (5 * k) : NaN, `Jeder Schritt auf das Zehnfache teilt noch einmal durch 5: nicht durch ${5 * k}, sondern durch ${5 ** k}.`],
]];
const m3U = (q) => { const R = q.r10 / 5 ** q.k; return [(5 * R) / (R + q.rf), [
  [(5 * q.rf) / (R + q.rf), "Das ist die Spannung am festen Widerstand. Gefragt ist die am Fotowiderstand."],
  [(5 * R) / q.rf, "Der Anteil ist der Fotowiderstand geteilt durch beide Widerstände zusammen."],
]]; };
const M3_KANDIDATEN = spaeter(() => sauber([10, 15, 20, 25, 30, 40, 50].flatMap((r10) => [1, 2, 3].flatMap((k) => [1, 2, 5, 10].map((rf) => ({ r10, k, rf })))).filter((q) => m3U(q)[0] >= 0.1), (q) => [[...m3R(q), 0.02], [...m3U(q), 0.05]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Licht auf dem Fotowiderstand",
  abschnitt: "sec-schwelle",
  generate() {
    const q = pick(M3_KANDIDATEN()), { r10, k, rf } = q, R = r10 / 5 ** k, U = (5 * R) / (R + rf), lx = 10 * 10 ** k;
    return {
      promptHtml: `Ein Fotowiderstand hat bei 10 lx ${r10} kΩ. Zehnmal so viel Licht verkleinert ihn auf ein Fünftel. Er liegt in Reihe mit einem festen Widerstand von ${rf} kΩ an 5 V. Wie groß ist er bei ${num(lx)} lx in Kiloohm? Welche Spannung liegt dann an ihm, in Volt auf zwei Stellen gerundet?`,
      felder: [feld("Fotowiderstand", "kΩ", m3R(q), 0.0051), feld("Spannung am Fotowiderstand", "V", m3U(q), 0.0051)],
      tipps: [`Von 10 lx bis ${num(lx)} lx: Wie oft wird es zehnmal so hell?`, "Spannungsteiler: Jeder Widerstand bekommt seinen Anteil von 5 V."],
      musterloesungHtml: `${num(lx)} lx ist ${k === 1 ? "einmal" : `${k}-mal`} zehnmal so hell wie 10 lx: R = ${r10} kΩ${" : 5".repeat(k)} = <strong>${num(R)} kΩ</strong><br>U = 5 V · ${bruch(num(R), num(R + rf))} ${gl(U, 2)} V</strong>`,
    };
  },
};

// ---------- S1: vom Signal zurück zum Widerstand ----------

const s1I = ({ UA, rf }) => [UA / rf, [
  [5 / rf, `Am festen Widerstand liegen nur ${num(UA)} V, nicht die ganzen 5 V.`],
  [(5 - UA) / rf, "Das ist die Spannung am Heißleiter, geteilt durch den festen Widerstand. Spannung und Widerstand müssen zum selben Bauteil gehören."],
]];
const s1R = ({ UA, rf }) => [((5 - UA) * rf) / UA, [
  [(UA * rf) / (5 - UA), "Vertauscht: Der Heißleiter bekommt den Rest der 5 V."],
  [(5 * rf) / UA, "Das ist der Widerstand beider Bauteile zusammen. Zieh den festen noch ab."],
  [rf, "Das ist der feste Widerstand. Am Heißleiter liegt der Rest der Spannung."],
]];
const S1_KANDIDATEN = spaeter(() => sauber([0.8, 1, 1.25, 1.5, 2, 2.2, 3, 3.2, 3.5, 4, 4.2].flatMap((UA) => [1, 2, 4, 5, 10, 20].map((rf) => ({ UA, rf }))), (k) => [[...s1I(k), 0.02], [...s1R(k), 0.1]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Was sagt das Signal über den Sensor?",
  abschnitt: "sec-teiler",
  generate() {
    const k = pick(S1_KANDIDATEN()), { UA, rf } = k, I = UA / rf, R = ((5 - UA) * rf) / UA;
    return {
      promptHtml: `Ein Heißleiter liegt in Reihe mit einem festen Widerstand von ${rf} kΩ an 5 V. Am festen Widerstand misst der Chip ${num(UA)} V. Wie groß ist die Stromstärke in Milliampere, auf drei Stellen nach dem Komma gerundet? Wie groß ist der Widerstand des Heißleiters in Kiloohm, auf zwei Stellen gerundet?`,
      felder: [feld("Stromstärke", "mA", s1I(k), 0.00051), feld("Widerstand des Heißleiters", "kΩ", s1R(k), 0.0051)],
      tipps: ["Den Strom bekommst du aus dem Bauteil, das du kennst: dem festen Widerstand.", `Am Heißleiter liegt der Rest: 5 V − ${num(UA)} V.`],
      musterloesungHtml: `I = ${num(UA)} V : ${rf} kΩ ${gl(I, 3)} mA</strong>; derselbe Strom fließt durch den Heißleiter.<br>Am Heißleiter: 5 V − ${num(UA)} V = ${num(5 - UA)} V<br>R<sub>S</sub> = ${bruch(`${num(5 - UA)} V`, `${num(UA)} V`)} · ${rf} kΩ ${gl(R, 2)} kΩ</strong><br>Probe: 5 V · ${rf} : (${num(R, 2)} + ${rf}) ≈ ${num((5 * rf) / (Number(R.toFixed(2)) + rf), 2)} V ✓`,
    };
  },
};

// ---------- S2: zwischen zwei Tabellenwerten ----------

const s2D = ({ R1, R2 }) => [(R1 - R2) / 10, [
  [R1 - R2, "Das ist die Änderung für alle zehn Grad zusammen."],
  [(R1 + R2) / 20, "Nicht addieren: Gefragt ist der Unterschied je Grad."],
  [10 / (R1 - R2), "Umgekehrt: Änderung in Kiloohm geteilt durch die zehn Grad."],
]];
const s2T = ({ t, k }) => [t + k, [
  [t + 10 - k, "Von der falschen Seite gezählt: Der Widerstand sinkt von der kälteren Temperatur aus."],
  [k, "So viel Grad sind es über dem Tabellenwert. Den musst du noch dazuzählen."],
  [t - k, "Kleinerer Widerstand heißt beim Heißleiter: wärmer."],
]];
const S2_KANDIDATEN = spaeter(() => sauber(TABELLE.slice(0, 5).flatMap(([t, R1], i) => [1, 2, 3, 4, 6, 7, 8, 9].map((k) => ({ t, R1, R2: TABELLE[i + 1][1], k }))), (q) => [[...s2D(q), 0.02], [...s2T(q), 0.5]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Zwischen zwei Tabellenwerten",
  abschnitt: "sec-heissleiter",
  generate() {
    const q = pick(S2_KANDIDATEN()), { t, R1, R2, k } = q, d = (R1 - R2) / 10, R = R1 - k * d;
    return {
      promptHtml: `Ein Heißleiter hat bei ${t} °C ${num(R1)} kΩ und bei ${t + 10} °C ${num(R2)} kΩ. Dazwischen nehmen wir an, dass der Widerstand gleichmäßig sinkt. Um wie viel Kiloohm sinkt er dann je Grad? Wie warm ist es, wenn er ${num(R, 3)} kΩ hat?`,
      felder: [feld("Änderung je Grad", "kΩ", s2D(q), 0.0051), feld("Temperatur", "°C", s2T(q), 0.1)],
      tipps: [`Von ${t} °C bis ${t + 10} °C sinkt er um ${num(R1)} kΩ − ${num(R2)} kΩ.`, `Wie weit ist er von ${num(R1)} kΩ aus schon gesunken, und wie viele Grad sind das?`],
      musterloesungHtml: `Je Grad: (${num(R1)} kΩ − ${num(R2)} kΩ) : 10 = <strong>${num(d)} kΩ</strong><br>Gesunken um ${num(R1)} kΩ − ${num(R, 3)} kΩ = ${num(k * d)} kΩ, das sind ${num(k * d)} : ${num(d)} = ${k} Grad.<br>ϑ = ${t} °C + ${k} °C = <strong>${t + k} °C</strong><br>Probe: ${num(R1)} kΩ − ${k} · ${num(d)} kΩ = ${num(R, 3)} kΩ ✓ Die wahre Kennlinie ist gekrümmt, deshalb ist das eine Näherung.`,
    };
  },
};

// ---------- S3: Datenmenge ----------

const s3K = ({ f, n }) => [(f * n) / 1000, [
  [f * n, "Das sind Bit je Sekunde. Gefragt sind Kilobit: geteilt durch 1000."],
  [f / n / 1000, "Malnehmen: Jede Messung braucht alle ihre Bits."],
]];
const s3M = ({ f, n, m }) => { const x = (f * n * 60 * m) / 8e6; return [x, [
  [8 * x, "Das sind Megabit. 8 Bit sind ein Byte."],
  [x / 60, "Die Dauer steht in Minuten. Eine Minute hat 60 Sekunden."],
  [1000 * x, "Das sind Kilobyte. Gefragt sind Megabyte: noch einmal durch 1000."],
]]; };
const QUELLEN = [["Ein Telefon überträgt Sprache mit", [8000, 16000], [8, 16]], ["Ein Diktiergerät nimmt auf mit", [16000, 22050, 32000], [8, 16]], ["Ein Mikrofon im Studio wird abgetastet mit", [44100, 48000, 96000], [16, 24]]];
const S3_KANDIDATEN = spaeter(() => sauber(QUELLEN.flatMap(([wer, F, N]) => F.flatMap((f) => N.flatMap((n) => [1, 2, 3, 4, 5, 10].map((m) => ({ wer, f, n, m }))))), (k) => [[...s3K(k), 1], [...s3M(k), 0.1]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie viel Speicher braucht der Ton?",
  abschnitt: "sec-digital",
  generate() {
    const k = pick(S3_KANDIDATEN()), { wer, f, n, m } = k, x = (f * n * 60 * m) / 8e6;
    return {
      promptHtml: `${wer} ${num(f)} Messungen je Sekunde und ${n} Bit je Messung. Wie viele Kilobit sind das je Sekunde (1 Kilobit = 1000 Bit)? Wie viele Megabyte werden es in ${m} ${m === 1 ? "Minute" : "Minuten"}, auf zwei Stellen nach dem Komma gerundet? (1 Byte = 8 Bit, 1 MB = 1.000.000 Byte)`,
      felder: [feld("Datenstrom", "Kilobit je s", s3K(k), 0.051), feld("Speicher", "MB", s3M(k), 0.0051)],
      tipps: ["Messungen je Sekunde mal Bit je Messung", `${m === 1 ? "Eine Minute hat" : `${m} Minuten haben`} ${m * 60} Sekunden. Danach durch 8 und durch 1.000.000.`],
      musterloesungHtml: `${num(f)} · ${n} Bit = ${num(f * n)} Bit = <strong>${num((f * n) / 1000)} Kilobit</strong> je Sekunde<br>In ${m * 60} s: ${num(f * n)} Bit · ${m * 60} = ${num(f * n * 60 * m)} Bit = ${num((f * n * 60 * m) / 8)} Byte ${gl(x, 2)} MB</strong>`,
    };
  },
};

// ---------- K1: Widerstand für eine Schwelle wählen ----------

const k1Faktor = (lx) => 5 ** -Math.round(Math.log10(lx / 10));
const k1R = ({ r10, lx }) => [r10 * k1Faktor(lx), [
  [r10, "Das gilt bei 10 lx. Hier ist es anders hell."],
  [r10 / k1Faktor(lx), lx < 10 ? "Weniger Licht, weniger freie Elektronen: Der Widerstand wird größer." : "Mehr Licht, mehr freie Elektronen: Der Widerstand wird kleiner."],
]];
const k1F = (k) => { const R = k.r10 * k1Faktor(k.lx); return [(R * (k.U - k.ein)) / k.ein, [
  [(R * k.ein) / (k.U - k.ein), `Vertauscht: Am Fotowiderstand sollen ${num(k.ein)} V liegen, am festen der Rest.`],
  [(R * k.U) / k.ein, "Das ist der Widerstand beider Bauteile zusammen. Zieh den Fotowiderstand noch ab."],
]]; };
const K1_KANDIDATEN = spaeter(() => sauber([10, 15, 20, 25, 30, 40].flatMap((r10) => [1, 100, 1000].flatMap((lx) => [5, 6, 9].flatMap((U) => [2, 3, 3.5, 4].map((ein) => ({ r10, lx, U, ein }))))), (k) => [[...k1R(k), 0.05], [...k1F(k), 0.05]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Die Schwelle richtig legen",
  abschnitt: "sec-schwelle",
  generate() {
    const k = pick(K1_KANDIDATEN()), { r10, lx, U, ein } = k, R = r10 * k1Faktor(lx), RF = (R * (U - ein)) / ein;
    return {
      promptHtml: `Eine Lampe soll angehen, sobald es nur noch ${num(lx)} lx hell ist. Der Fotowiderstand hat bei 10 lx ${r10} kΩ; zehnmal so viel Licht verkleinert ihn auf ein Fünftel, ein Zehntel des Lichts vergrößert ihn auf das Fünffache. Er liegt in Reihe mit einem festen Widerstand an ${U} V. Geschaltet wird, wenn am Fotowiderstand ${num(ein)} V liegen. Wie groß ist der Fotowiderstand bei ${num(lx)} lx, und welchen festen Widerstand braucht man? Gib beides in Kiloohm an, den festen auf drei Stellen nach dem Komma gerundet.`,
      felder: [feld("Fotowiderstand", "kΩ", k1R(k), 0.0051), feld("fester Widerstand", "kΩ", k1F(k), 0.00051)],
      tipps: [`Von 10 lx auf ${num(lx)} lx: ein Schritt auf das Zehnfache oder ein Zehntel heißt durch 5 oder mal 5.`, `Am festen Widerstand liegen ${U} V − ${num(ein)} V. Die Spannungen verhalten sich wie die Widerstände.`],
      musterloesungHtml: `Fotowiderstand bei ${num(lx)} lx: <strong>${num(R)} kΩ</strong><br>Am festen Widerstand: ${U} V − ${num(ein)} V = ${num(U - ein)} V<br>R<sub>F</sub> = ${num(R)} kΩ · ${bruch(`${num(U - ein)} V`, `${num(ein)} V`)} ${gl(RF, 3)} kΩ</strong><br>Probe: ${U} V · ${num(R)} : (${num(R)} + ${num(RF, 3)}) ≈ ${num((U * R) / (R + Number(RF.toFixed(3))), 2)} V ✓`,
    };
  },
};

// ---------- K2: nötige Bits ----------

const bitsFuer = (k) => Math.ceil(Math.log2((1000 * k.U) / (k.s * k.d)));
const k2B = ({ s, d }) => [s * d, [
  [s, "So viel ändert sich die Spannung bei einem ganzen Grad."],
  [s / d, "Malnehmen, nicht teilen: Ein kleinerer Unterschied gibt eine kleinere Spannung."],
]];
const k2N = (k) => { const n = bitsFuer(k), st = (1000 * k.U) / (k.s * k.d); return [n, [
  [n - 1, `Mit ${n - 1} Bit gibt es nur ${num(2 ** (n - 1))} Stufen. Das sind zu wenige.`],
  [st, "So viele Stufen braucht man mindestens. Gefragt ist die Zahl der Bits."],
  [n + 1, "Das reicht, aber es geht schon mit einem Bit weniger."],
]]; };
// Liegt die nötige Stufenzahl fast genau auf einer Zweierpotenz, hinge die Antwort am Runden — solche Fälle bleiben draußen.
const K2_KANDIDATEN = spaeter(() => sauber([2.5, 3, 4, 5].flatMap((U) => [8, 10, 20, 25, 40, 50].flatMap((s) => [0.1, 0.2, 0.25, 0.5].map((d) => ({ U, s, d })))).filter((k) => { const q = Math.log2((1000 * k.U) / (k.s * k.d)); return Math.abs(q - Math.round(q)) > 0.05; }), (k) => [[...k2B(k), 0.1], [...k2N(k), 0.5]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie viele Bits braucht das Thermometer?",
  abschnitt: "sec-digital",
  generate() {
    const k = pick(K2_KANDIDATEN()), { U, s, d } = k, n = bitsFuer(k), b = s * d, st = (1000 * U) / b;
    return {
      promptHtml: `Das Signal eines Temperatursensors steigt je Grad um ${s} mV. Der Wandler misst von 0 bis ${num(U)} V. Das Thermometer soll Unterschiede von ${num(d)} °C erkennen. Wie breit darf eine Stufe höchstens sein, in Millivolt? Wie viele Bit braucht der Wandler mindestens?`,
      felder: [feld("Breite einer Stufe", "mV", k2B(k), 0.01), feld("Zahl der Bits", "Bit", k2N(k), 0.1)],
      tipps: [`Wie viel Millivolt macht ein Unterschied von ${num(d)} °C aus?`, "Wie viele solche Stufen passen in den Messbereich? Welche Zweierpotenz ist mindestens so groß?"],
      musterloesungHtml: `${num(d)} °C machen ${s} mV · ${num(d)} = <strong>${num(b)} mV</strong> aus.<br>Nötige Stufen: ${num(1000 * U)} mV : ${num(b)} mV ${zeichen(st, 0)} ${num(st, 0)}<br>2<sup>${n - 1}</sup> = ${num(2 ** (n - 1))} ist zu wenig, 2<sup>${n}</sup> = ${num(2 ** n)} reicht: <strong>${n} Bit</strong>`,
    };
  },
};

// ---------- K3: zwei Spannungsteiler vergleichen ----------

const k3U = (rs, rf) => (5 * rf) / (rs + rf);
const k3D = (k, rf, anderer) => { const a = k3U(k.R1, rf), b = k3U(k.R2, rf); return [b - a, [
  [a, `Das ist die Spannung bei ${k.t1} °C. Gefragt ist die Änderung.`],
  [b, `Das ist die Spannung bei ${k.t2} °C. Gefragt ist die Änderung.`],
  [k3U(k.R2, anderer) - k3U(k.R1, anderer), "Das ist die Änderung für den anderen Widerstand."],
]]; };
const K3_KANDIDATEN = spaeter(() => sauber([[0, 20], [10, 30], [20, 40], [30, 50], [40, 60], [0, 40], [20, 60]].flatMap(([t1, t2]) => { const R = (t) => TABELLE.find((z) => z[0] === t)[1]; return [[1, 10], [2, 20], [5, 50], [1, 20], [2, 10], [10, 50], [5, 1]].map(([a, b]) => ({ t1, t2, R1: R(t1), R2: R(t2), a, b })); }), (k) => [[...k3D(k, k.a, k.b), 0.03], [...k3D(k, k.b, k.a), 0.03]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Welcher Widerstand gibt das bessere Signal?",
  abschnitt: "sec-teiler",
  generate() {
    const k = pick(K3_KANDIDATEN()), { t1, t2, R1, R2, a, b } = k, rechne = (rf) => [k3U(R1, rf), k3U(R2, rf)], [a1, a2] = rechne(a), [b1, b2] = rechne(b);
    return {
      promptHtml: `Ein Thermometer soll von ${t1} °C bis ${t2} °C messen. Sein Heißleiter hat bei ${t1} °C ${num(R1)} kΩ und bei ${t2} °C ${num(R2)} kΩ. Er liegt in Reihe mit einem festen Widerstand an 5 V, und gemessen wird die Spannung am festen Widerstand. Um wie viel Volt ändert sie sich zwischen den beiden Temperaturen, wenn der feste Widerstand ${a} kΩ hat, und um wie viel bei ${b} kΩ? Runde auf zwei Stellen nach dem Komma.`,
      felder: [feld(`Änderung bei ${a} kΩ`, "V", k3D(k, a, b), 0.0051), feld(`Änderung bei ${b} kΩ`, "V", k3D(k, b, a), 0.0051)],
      tipps: ["Rechne für jeden festen Widerstand die Spannung bei beiden Temperaturen aus.", "U = 5 V · R<sub>F</sub> : (R<sub>S</sub> + R<sub>F</sub>)"],
      musterloesungHtml: `Bei ${a} kΩ: ${num(a2, 3)} V − ${num(a1, 3)} V ${gl(a2 - a1, 2)} V</strong><br>Bei ${b} kΩ: ${num(b2, 3)} V − ${num(b1, 3)} V ${gl(b2 - b1, 2)} V</strong><br>Der Widerstand mit ${a2 - a1 > b2 - b1 ? a : b} kΩ ist besser: Sein Signal ändert sich stärker.`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
