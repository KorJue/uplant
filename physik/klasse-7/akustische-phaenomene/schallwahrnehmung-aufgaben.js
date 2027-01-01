// Die acht Übungsaufgaben zu „Wie wird Schall empfangen?“ — zwei je Stufe:
//   einfach   — Hertz und Kilohertz (2); mehr Abstand, weniger Schallpegel (3)
//   mittel    — mehrere gleiche Schallquellen (3); Lärmschutz Schritt für Schritt (5)
//   schwierig — wie weit weg genügt? (3); Musik hören: erlaubte Zeit und Anteil (4)
//   komplex   — was fehlt bis zum ruhigen Schlafzimmer? (5); Schwingungen gezählt: Wer hört mit? (2)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, spaeter } from "./seite.js?v=1";
import { runde, hinweisAus, sauber, feld } from "./gemeinsam.js?v=1";

// ---------- E1: Hertz und Kilohertz ----------

const TOENE = ["Eine Hundepfeife pfeift", "Eine Fledermaus ruft", "Eine Grille zirpt", "Ein Rauchmelder piept", "Ein Delfin klickt", "Ein Ultraschallgerät beim Arzt arbeitet", "Ein Vogel singt"];
const E1_WERTE = { 0: [22, 23.5, 25], 1: [35, 45, 50, 82.5], 2: [4.5, 5, 6.2], 3: [3, 3.2, 3.4], 4: [40, 75, 110, 120], 5: [2000, 3500, 5000], 6: [2.4, 4, 6.5, 7.5] };
const e1Soll = ({ k, um }) => (um ? k : 1000 * k);
const e1Fehler = ({ k, um }) => um
  ? [[1e6 * k, "Du hast mit 1000 malgenommen. 1 kHz sind 1000 Hz, es werden also weniger Kilohertz als Hertz."], [10 * k, "Nur durch 100 geteilt: Kilo heißt tausend."], [100 * k, "Nur durch 10 geteilt: Kilo heißt tausend."]]
  : [[k / 1000, "Du hast geteilt. 1 kHz sind 1000 Hz, es werden also mehr Hertz als Kilohertz."], [100 * k, "Kilo heißt tausend, nicht hundert."], [10 * k, "Kilo heißt tausend, nicht zehn."]];
const E1_KANDIDATEN = spaeter(() => sauber(TOENE.flatMap((was, i) => E1_WERTE[i].flatMap((k) => [false, true].map((um) => ({ was, k, um })))), (q) => [[e1Soll(q), e1Fehler(q), 0.5]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Hertz und Kilohertz",
  abschnitt: "sec-bereiche",
  generate() {
    const q = pick(E1_KANDIDATEN()), { was, k, um } = q, soll = e1Soll(q), tol = 0.001 * soll;
    return {
      promptHtml: um ? `${was} mit ${num(1000 * k)} Hz. Wie viele Kilohertz (kHz) sind das?` : `${was} mit ${num(k)} kHz. Wie viele Hertz (Hz) sind das?`,
      correct: soll, tolerance: tol, hinweis: hinweisAus(e1Fehler(q), tol),
      tipps: ["Kilo heißt tausend, wie bei Kilometer und Kilogramm.", um ? "Von Hertz zu Kilohertz: durch 1000 teilen." : "Von Kilohertz zu Hertz: mit 1000 malnehmen."],
      musterloesungHtml: um ? `${num(1000 * k)} Hz : 1000 = <strong>${num(k)} kHz</strong>` : `${num(k)} · 1000 = <strong>${num(1000 * k)} Hz</strong>`,
    };
  },
};

// ---------- E2: Mehr Abstand ----------

const GERAETE = [["Ein Rasenmäher", [84, 88, 90]], ["Eine Motorsäge", [105, 108, 110]], ["Ein Laubbläser", [92, 96, 100]], ["Eine Kreissäge", [98, 102, 104]], ["Ein Staubsauger", [68, 70, 74]]];
const e2Fehler = ({ L, n }) => [
  [L - 3 * n, "3 dB gehören zur doppelten Anzahl von Schallquellen. Beim doppelten Abstand sind es 6 dB."],
  [n === 1 ? NaN : L - 6, "Das gilt für einmal verdoppeln. Wie oft verdoppelt sich der Abstand?"],
  [L + 6 * n, "Weiter weg ist es leiser, nicht lauter."],
  [L / 2 ** n, "Der Schallpegel halbiert sich nicht mit dem Abstand. Zieh für jede Verdopplung 6 dB ab."],
  [L - 6 * 2 ** n === L - 6 * n ? NaN : L - 6 * 2 ** n, "Nicht 6 dB je Meter oder je Faktor: Zähle die Verdopplungen."],
];
const E2_KANDIDATEN = spaeter(() => sauber(GERAETE.flatMap(([was, pegel]) => pegel.flatMap((L) => [1, 2, 5].flatMap((d) => [1, 2, 3].map((n) => ({ was, L, d, n }))))), (k) => [[k.L - 6 * k.n, e2Fehler(k), 0.9]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Geh ein Stück weg",
  abschnitt: "sec-pegel",
  generate() {
    const k = pick(E2_KANDIDATEN()), { was, L, d, n } = k, weit = d * 2 ** n, soll = L - 6 * n;
    return {
      promptHtml: `${was} hat in ${d} m Abstand einen Schallpegel von ${L} dB. Wie groß ist der Schallpegel in ${weit} m Abstand? Bei jeder Verdopplung des Abstands sinkt er um 6 dB.`,
      correct: soll, tolerance: 0.4, hinweis: hinweisAus(e2Fehler(k), 0.4),
      tipps: [`Wie oft musst du ${d} m verdoppeln, bis ${weit} m herauskommen?`, "Ziehe für jede Verdopplung 6 dB ab."],
      musterloesungHtml: `${Array.from({ length: n + 1 }, (_, i) => `${d * 2 ** i} m`).join(" → ")}: ${n === 1 ? "einmal" : `${n}-mal`} verdoppelt<br>${L} dB − ${n} · 6 dB = <strong>${soll} dB</strong>`,
    };
  },
};

// ---------- M1: Mehrere gleiche Schallquellen ----------

const GRUPPEN = [["Ein Kind ruft mit", "Kinder rufen gleich laut", [66, 70, 74]], ["Eine Trompete spielt mit", "Trompeten spielen gleich laut", [80, 84, 88]], ["Ein Lüfter im Computerraum rauscht mit", "Lüfter rauschen gleich laut", [34, 38, 42]], ["Ein Moped fährt mit", "Mopeds fahren gleich laut", [72, 76, 78]], ["Eine Biene summt mit", "Bienen summen gleich laut", [22, 26, 30]]];
const m1Fehler = ({ L, n }) => [
  [L * 2 ** n, "Dezibel zählt man nicht zusammen. Doppelt so viele Quellen machen 3 dB mehr."],
  [L + 6 * n, "6 dB gehören zum Abstand. Für die doppelte Anzahl sind es 3 dB."],
  [L + 10 * n, "10 dB mehr wären etwa doppelt so laut empfunden. Die doppelte Anzahl bringt nur 3 dB."],
  [n === 1 ? NaN : L + 3, "Das gilt für die doppelte Anzahl. Wie oft verdoppelt sie sich hier?"],
  [L + 2 ** n === L + 3 * n ? NaN : L + 2 ** n, "Nicht 1 dB je Schallquelle: Zähle die Verdopplungen und rechne je 3 dB."],
];
const M1_KANDIDATEN = spaeter(() => sauber(GRUPPEN.flatMap(([eins, viele, pegel]) => pegel.flatMap((L) => [1, 2, 3, 4].map((n) => ({ eins, viele, L, n })))), (k) => [[k.L + 3 * k.n, m1Fehler(k), 0.9]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Alle auf einmal",
  abschnitt: "sec-pegel",
  generate() {
    const k = pick(M1_KANDIDATEN()), { eins, viele, L, n } = k, z = 2 ** n, soll = L + 3 * n;
    return {
      promptHtml: `${eins} einem Schallpegel von ${L} dB. Jetzt sind es ${z}: ${z} ${viele}. Welchen Schallpegel misst man an derselben Stelle?`,
      correct: soll, tolerance: 0.4, hinweis: hinweisAus(m1Fehler(k), 0.4),
      tipps: ["Doppelt so viele gleich laute Schallquellen: 3 dB mehr.", `Von 1 auf ${z}: Wie oft wird verdoppelt?`],
      musterloesungHtml: `${Array.from({ length: n + 1 }, (_, i) => 2 ** i).join(" → ")}: ${n === 1 ? "einmal" : `${n}-mal`} verdoppelt<br>${L} dB + ${n} · 3 dB = <strong>${soll} dB</strong>`,
    };
  },
};

// ---------- M2: Lärmschutz Schritt für Schritt ----------

const ORTE = ["An einer Hauptstraße", "An einer Bahnstrecke", "Neben einer Baustelle", "An einer Autobahn"];
const m2Fehler = ({ L, a, b, c }) => [
  [L - a - b, `Die ${c} dB des Fensters fehlen noch.`],
  [L - b - c, `Die ${a} dB an der Quelle fehlen noch.`],
  [L - a - c, `Die ${b} dB der Wand fehlen noch.`],
  [a + b + c, "So viel weniger ist es insgesamt. Gefragt ist, was übrig bleibt."],
  [L + a + b + c, "Die Maßnahmen machen es leiser: abziehen, nicht dazuzählen."],
];
const M2_KANDIDATEN = spaeter(() => sauber(ORTE.flatMap((ort) => [68, 70, 72, 74, 75, 78].flatMap((L) => [3, 4, 5].flatMap((a) => [8, 10, 12].flatMap((b) => [[15, "gekippte"], [28, "geschlossene"], [30, "geschlossene"], [35, "geschlossene"]].map(([c, wie]) => ({ ort, L, a, b, c, wie })))))), (k) => [[k.L - k.a - k.b - k.c, m2Fehler(k), 0.9]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Drei Maßnahmen gegen den Lärm",
  abschnitt: "sec-laerm",
  generate() {
    const k = pick(M2_KANDIDATEN()), { ort, L, a, b, c, wie } = k, soll = L - a - b - c;
    return {
      promptHtml: `${ort} misst man vor einem Haus ${L} dB. Leisere Fahrzeuge und Maschinen bringen ${a} dB weniger, eine Lärmschutzwand ${b} dB weniger und das ${wie} Fenster ${c} dB weniger. Wie groß ist der Schallpegel im Zimmer?`,
      correct: soll, tolerance: 0.4, hinweis: hinweisAus(m2Fehler(k), 0.4),
      tipps: ["Gehe den Weg des Schalls entlang: Quelle, Wand, Fenster.", "Ziehe jede Minderung nacheinander ab."],
      musterloesungHtml: `${L} dB − ${a} dB − ${b} dB − ${c} dB = <strong>${soll} dB</strong><br>${soll <= 30 ? "Das reicht zum ruhigen Schlafen (höchstens 30 dB)." : "Zum ruhigen Schlafen (höchstens 30 dB) ist das noch zu laut."}`,
    };
  },
};

// ---------- S1: Wie weit weg genügt? ----------

const s1N = ({ n }) => [n, [[2 * n, "Eine Verdopplung bringt 6 dB, nicht 3 dB."], [6 * n, "So viel Dezibel müssen weg. Wie oft passen 6 dB hinein?"]]];
const s1D = ({ d, n }) => [d * 2 ** n, [
  [2 * d * n === d * 2 ** n ? NaN : 2 * d * n, "Jedes Mal verdoppeln, was gerade da ist: nicht jedes Mal denselben Abstand dazu."],
  [n === 1 ? NaN : 2 * d, "Das ist einmal verdoppelt. Verdopple weiter."],
  [d * 4 ** n, "Mit 3 dB je Verdopplung gerechnet? Beim Abstand sind es 6 dB."],
]];
const QUELLEN = ["Ein Lautsprecher auf dem Schulfest", "Ein Laubbläser", "Eine Trommelgruppe", "Ein Stromaggregat"];
const S1_KANDIDATEN = spaeter(() => sauber(QUELLEN.flatMap((was) => [1, 2, 3, 4, 5].flatMap((d) => [2, 3, 4].flatMap((n) => [55, 60, 65, 70].map((ziel) => ({ was, d, n, ziel }))))).filter((k) => k.ziel + 6 * k.n <= 94), (k) => [[...s1N(k), 0.5], [...s1D(k), 0.5]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie weit weg genügt?",
  abschnitt: "sec-pegel",
  generate() {
    const k = pick(S1_KANDIDATEN()), { was, d, n, ziel } = k, L = ziel + 6 * n;
    return {
      promptHtml: `${was} hat in ${d} m Abstand ${L} dB. Dort, wo sich andere unterhalten, sollen es nur noch ${ziel} dB sein. Wie oft muss man den Abstand verdoppeln, und wie groß ist er dann?`,
      felder: [feld("so oft verdoppeln", "-mal", s1N(k), 0.1), feld("Abstand", "m", s1D(k), 0.1)],
      tipps: [`Wie viel Dezibel müssen weg? ${L} dB − ${ziel} dB`, "Jede Verdopplung des Abstands bringt 6 dB."],
      musterloesungHtml: `${L} dB − ${ziel} dB = ${6 * n} dB, und ${6 * n} : 6 = <strong>${n}</strong> Verdopplungen<br>${Array.from({ length: n }, (_, i) => `${d * 2 ** i} m`).join(" → ")} → <strong>${d * 2 ** n} m</strong><br>Probe: ${L} dB − ${n} · 6 dB = ${ziel} dB`,
    };
  },
};

// ---------- S2: Musik hören ----------

const erlaubt = (k) => 40 / 2 ** k;
const s2E = ({ k }) => [erlaubt(k), [
  [40 - 3 * k, "Die Zeit nimmt nicht um 3 Stunden ab. Sie halbiert sich bei jedem Schritt von 3 dB."],
  [k === 3 ? NaN : 40 / (k + 1), "Nicht durch die Zahl der Schritte teilen: Jeder Schritt halbiert, was noch übrig ist."],
  [40 / 2 ** (k + 1), "Einmal zu oft halbiert. Zähle die Schritte zu 3 dB noch einmal."],
]];
const s2P = ({ k, min }) => [((7 * min) / 60 / erlaubt(k)) * 100, [
  [((min / 60) / erlaubt(k)) * 100, "Das ist der Anteil für einen Tag. Die Woche hat sieben."],
  [(erlaubt(k) / ((7 * min) / 60)) * 100, "Andersherum: Teile deine Zeit durch die erlaubte Zeit."],
  [((7 * min) / 60 / 40) * 100, "Du hast mit 40 h gerechnet. Bei diesem Schallpegel sind es weniger."],
]];
const S2_KANDIDATEN = spaeter(() => sauber([1, 2, 3, 4].flatMap((k) => [15, 30, 45, 60, 75, 90, 120].map((min) => ({ k, min }))), (q) => [[...s2E(q), 0.3], [...s2P(q), 1.5]]));
const NAMEN = ["Michael", "Thomas", "Johannes", "Simone", "Caroline", "Petra"];
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Musik auf dem Schulweg",
  abschnitt: "sec-schaeden",
  generate() {
    const q = pick(S2_KANDIDATEN()), { k, min } = q, name = pick(NAMEN), L = 75 + 3 * k, E = erlaubt(k), W = (7 * min) / 60, p = s2P(q)[0];
    return {
      promptHtml: `${name} hört jeden Tag ${min} Minuten Musik mit ${L} dB. Für Kinder und Jugendliche sind 40 Stunden in der Woche bei 75 dB erlaubt, und für je 3 dB mehr nur die halbe Zeit. Wie viele Stunden in der Woche sind bei ${L} dB erlaubt? Wie viel Prozent davon verbraucht ${name}?`,
      felder: [feld("erlaubt in der Woche", "h", s2E(q), 0.02), feld("verbraucht", "%", s2P(q), 1)],
      tipps: [`Von 75 dB bis ${L} dB: Wie viele Schritte zu 3 dB sind das? Halbiere die 40 h so oft.`, `In der Woche sind es 7 · ${min} min. Rechne in Stunden um.`],
      musterloesungHtml: `${L - 75} dB : 3 dB = ${k} ${k === 1 ? "Schritt" : "Schritte"}: ${Array.from({ length: k }, (_, i) => `${num(erlaubt(i))} h`).join(" → ")} → <strong>${num(E)} h</strong><br>${name}: 7 · ${min} min = ${7 * min} min = ${num(W, 2)} h<br>${num(W, 2)} : ${num(E)} ${Math.abs(W / E - runde(W / E, 2)) < 1e-9 ? "=" : "≈"} ${num(W / E, 2)}, also ${Math.abs(p - Math.round(p)) < 1e-9 ? "" : "etwa "}<strong>${num(p, 0)} %</strong>${p > 100 ? "<br>Das ist zu viel. Leiser stellen hilft am meisten." : ""}`,
    };
  },
};

// ---------- K1: Was fehlt noch? ----------

const k1Z = ({ L, t, f }) => [L - t - f, [[L - f, `Die ${t} dB durch Tempo 30 fehlen noch.`], [L - t, `Die ${f} dB durch das Fenster fehlen noch.`], [L + t - f, "Tempo 30 macht es leiser, nicht lauter."]]];
const k1F = ({ L, t, f, ziel }) => [L - t - f - ziel, [[L - t - f, "Das ist der Schallpegel im Zimmer. Wie viel ist das mehr als erlaubt?"], [L - f - ziel, `Ohne Tempo 30 gerechnet. Die ${t} dB kommen auch noch weg.`], [L - ziel, "So viel muss insgesamt weg. Einen Teil davon schaffen Tempo 30 und das Fenster schon."]]];
const K1_KANDIDATEN = spaeter(() => sauber([["Schlafzimmer", 30], ["Klassenraum", 35], ["Krankenzimmer", 30], ["Büro", 40]].flatMap(([raum, ziel]) => [70, 72, 74, 75, 76, 78, 80].flatMap((L) => [2, 3].flatMap((t) => [24, 26, 28, 30, 32].map((f) => ({ raum, ziel, L, t, f }))))).filter((k) => { const d = k.L - k.t - k.f - k.ziel; return d >= 4 && d <= 15; }), (k) => [[...k1Z(k), 0.9], [...k1F(k), 0.9]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Was fehlt bis zur Ruhe?",
  abschnitt: "sec-laerm",
  generate() {
    const k = pick(K1_KANDIDATEN()), { raum, ziel, L, t, f } = k, z = L - t - f, fehlt = z - ziel;
    return {
      promptHtml: `Vor einem Haus misst man ${L} dB Verkehrslärm. Im ${raum} dahinter sollen es höchstens ${ziel} dB sein. Tempo 30 bringt ${t} dB weniger, die geschlossenen Fenster bringen ${f} dB weniger. Wie groß ist der Schallpegel im ${raum} dann? Wie viel Dezibel muss eine Lärmschutzwand mindestens noch schaffen?`,
      felder: [feld(`im ${raum}`, "dB", k1Z(k), 0.1), feld("muss die Wand schaffen", "dB", k1F(k), 0.1)],
      tipps: ["Ziehe zuerst alles ab, was schon getan ist.", `Vergleiche das Ergebnis mit ${ziel} dB.`],
      musterloesungHtml: `Im ${raum}: ${L} dB − ${t} dB − ${f} dB = <strong>${z} dB</strong><br>Erlaubt sind ${ziel} dB. Es fehlen noch ${z} dB − ${ziel} dB = <strong>${fehlt} dB</strong>.<br>Probe: ${z} dB − ${fehlt} dB = ${ziel} dB`,
    };
  },
};

// ---------- K2: Wer hört mit? ----------

const TIERE = [["Mensch", 0.02, 20], ["Hund", 0.067, 45], ["Katze", 0.045, 65], ["Fledermaus", 2, 110], ["Delfin", 0.15, 150]];   // von, bis in kHz
const hoerer = (f) => TIERE.filter(([, a, b]) => f >= a && f <= b);
const k2F = ({ n, ms }) => [n / ms, [
  [n, `Das ist die Anzahl in ${ms} ms. Wie viele sind es in einer Millisekunde?`],
  [(1000 * n) / ms, "Das sind Hertz. Gefragt sind Kilohertz."],
  [n * ms, "Anzahl durch Zeit, nicht mal Zeit."],
  [ms / n, "Andersherum: Teile die Anzahl durch die Zeit."],
]];
const k2A = ({ n, ms }) => { const a = hoerer(n / ms).length; return [a, [[5 - a, "So viele hören den Ton nicht."], [5 - a === a + 1 ? NaN : a + 1, "Einer zu viel. Vergleiche die Frequenz mit jedem oberen und unteren Ende."], [5 - a === a - 1 || a === 1 ? NaN : a - 1, "Da fehlt noch jemand. Vergleiche die Frequenz mit jedem Hörbereich."]]]; };
const K2_KANDIDATEN = spaeter(() => sauber([0.5, 1, 1.5, 3, 8, 12, 16, 22, 25, 30, 40, 50, 60, 75, 90, 100, 120, 140].flatMap((f) => [2, 4, 5].map((ms) => ({ n: f * ms, ms }))).filter((k) => Number.isInteger(k.n)), (k) => [[...k2F(k), 0.2], [...k2A(k), 0.5]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wer hört mit?",
  abschnitt: "sec-bereiche",
  generate() {
    const k = pick(K2_KANDIDATEN()), { n, ms } = k, f = n / ms, wer = hoerer(f).map(([w]) => w);
    return {
      promptHtml: `Ein Messgerät zählt ${n} Schwingungen in ${ms} ms.<table class="ak-tabelle"><tr><th>Lebewesen</th><th>Hörbereich</th></tr>${TIERE.map(([w, a, b]) => `<tr><td>${w}</td><td>${a < 1 ? `${num(1000 * a)} Hz` : `${num(a)} kHz`} bis ${num(b)} kHz</td></tr>`).join("")}</table>Wie groß ist die Frequenz in Kilohertz (kHz), und wie viele der fünf Lebewesen hören den Ton?`,
      felder: [feld("Frequenz", "kHz", k2F(k), 0.005), feld("so viele hören ihn", "Lebewesen", k2A(k), 0.1)],
      tipps: ["Wie viele Schwingungen sind es in 1 ms? In 1 s sind es tausendmal so viele: Das sind dann ebenso viele Kilohertz.", "Der Ton muss zwischen dem unteren und dem oberen Ende liegen."],
      musterloesungHtml: `${n} : ${ms} = ${num(f)} Schwingungen in 1 ms, in 1 s also ${num(1000 * f)}: ${num(1000 * f)} Hz = <strong>${num(f)} kHz</strong><br>Das hören: ${wer.join(", ")}, also <strong>${wer.length}</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
