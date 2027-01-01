// Die zwölf Übungsaufgaben zu „Sensoren und ihre Anwendungen“ — drei je Stufe:
//   einfach   — Abstand aus der Laufzeit (7); Megapixel und Speicher (4); Regen auf dem Dach (6)
//   mittel    — Frequenz und Messungen je Schwingung (1); Ort am Touchscreen (3); Kraft und Verschiebung im Lagesensor (5)
//   schwierig — Höhenmesser und Wetter (6); zwei Echos, Geschwindigkeit (7); Belichtung (4)
//   komplex   — freier Fall eines Smartphones (5); Fehlalarme eines Jahres (8); Abstand mit Licht (7)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen. Die Helfer stehen wie in sinne-aufgaben.js noch einmal hier.

import { num, zeichen, pick, trifft, spaeter } from "./seite.js?v=1";
import { bruch } from "./gemeinsam.js?v=1";

const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, Math.min(tol, 0.03 * Math.abs(x)) + 1e-9)) || [0, ""])[1];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > Math.min(eps, 0.07 * Math.max(Math.abs(a), Math.abs(b)))));
}
const sauber = (liste, felder) => liste.filter((k) => felder(k).every(([soll, fehler, eps]) => verschieden([soll, ...fehler.map((f) => f[0])], eps)));
const feld = (name, einheit, [soll, fehler], tol) => ({ name, soll, toleranz: tol, platzhalter: einheit, hinweis: hinweisAus(fehler, tol) });
const gl = (x, st) => `${zeichen(x, st)} <strong>${num(x, st)}`;    // die Einheit und </strong> folgen im Text
const ganz = (x) => Math.abs(x - Math.round(x)) < 1e-9;

// ---------- E1: Abstand aus der Laufzeit ----------

const e1Fehler = ({ v, t }) => [
  [(v * t) / 1000, "Das ist der ganze Weg, hin und zurück. Der Abstand ist die Hälfte."],
  [(v * t) / 2, "Die Laufzeit steht in Millisekunden. Rechne sie erst in Sekunden um."],
  [v * t, "Zwei Dinge fehlen: Millisekunden in Sekunden umrechnen und den Weg halbieren."],
];
const ECHOS = [["Die Einparkhilfe eines Autos hört das Echo nach", "in Luft", 343, [1.5, 2, 3, 4, 6, 7, 8, 10, 12, 14]], ["Eine Fledermaus hört das Echo eines Falters nach", "in Luft", 343, [5, 9, 15, 20, 25]], ["Das Echolot eines Schiffs empfängt das Echo des Meeresbodens nach", "im Wasser", 1500, [20, 30, 50, 80, 120, 200, 300]]];
const E1_KANDIDATEN = spaeter(() => sauber(ECHOS.flatMap(([wer, wo, v, T]) => T.map((t) => ({ wer, wo, v, t }))), (k) => [[(k.v * k.t) / 2000, e1Fehler(k), 0.05]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Auf das Echo warten",
  abschnitt: "sec-abstand",
  generate() {
    const k = pick(E1_KANDIDATEN()), { wer, wo, v, t } = k, s = (v * t) / 2000;
    return {
      promptHtml: `${wer} ${num(t)} ms. Der Schall läuft ${wo} mit ${v} m/s. Wie groß ist der Abstand in Metern? Runde auf zwei Stellen nach dem Komma.`,
      correct: s, tolerance: 0.0051, hinweis: hinweisAus(e1Fehler(k), 0.0051),
      tipps: [`${num(t)} ms = ${num(t / 1000)} s`, "s = v · t : 2, denn der Schall läuft hin und zurück."],
      musterloesungHtml: `Weg des Schalls: ${v} m/s · ${num(t / 1000)} s = ${num((v * t) / 1000)} m<br>Abstand: ${num((v * t) / 1000)} m : 2 ${gl(s, 2)} m</strong>`,
    };
  },
};

// ---------- E2: Megapixel und Speicher ----------

const e2M = ({ w, h }) => [(w * h) / 1e6, [
  [w * h, "Das sind Pixel. Ein Megapixel sind 1.000.000 Pixel."],
  [(w + h) / 1000, "Malnehmen, nicht addieren: Zahl der Spalten mal Zahl der Zeilen."],
]];
const e2S = ({ w, h }) => [(3 * w * h) / 1e6, [
  [(w * h) / 1e6, "Das wäre 1 Byte je Pixel. Jedes Pixel braucht drei Zahlen: Rot, Grün und Blau."],
  [(24 * w * h) / 1e6, "Das sind Megabit. 8 Bit sind ein Byte."],
  [(w * h) / 3e6, "Malnehmen, nicht teilen: Jedes Pixel braucht drei Byte."],
]];
const E2_KANDIDATEN = spaeter(() => sauber([["Eine Webcam", [[1280, 720], [1920, 1080], [1600, 1200]]], ["Die Kamera eines Smartphones", [[4000, 3000], [4000, 2250], [3264, 2448], [4608, 3456], [8000, 6000]]], ["Die Kamera einer Drohne", [[5472, 3648], [4000, 3000], [5280, 3956]]], ["Ein Mikroskop mit Kamera", [[2048, 1536], [2592, 1944], [1280, 960]]], ["Eine Spiegelreflexkamera", [[6000, 4000], [5184, 3456], [7360, 4912]]]].flatMap(([wer, F]) => F.map(([w, h]) => ({ wer, w, h }))), (k) => [[...e2M(k), 0.05], [...e2S(k), 0.05]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie viele Pixel, wie viel Speicher?",
  abschnitt: "sec-kamera",
  generate() {
    const k = pick(E2_KANDIDATEN()), { wer, w, h } = k, M = (w * h) / 1e6;
    return {
      promptHtml: `${wer} macht Fotos mit ${w} · ${h} Pixeln. Jedes Pixel braucht 3 Byte. Wie viele Megapixel sind das, und wie viele Megabyte hat ein unkomprimiertes Foto? Runde auf zwei Stellen nach dem Komma. (1 Megapixel = 1.000.000 Pixel, 1 MB = 1.000.000 Byte)`,
      felder: [feld("Pixel", "Megapixel", e2M(k), 0.0051), feld("Speicher", "MB", e2S(k), 0.0051)],
      tipps: ["Zahl der Pixel = Spalten · Zeilen", "3 Byte je Pixel: für Rot, Grün und Blau je eines."],
      musterloesungHtml: `${w} · ${h} = ${num(w * h)} Pixel ${gl(M, 2)} Megapixel</strong><br>${num(w * h)} · 3 Byte = ${num(3 * w * h)} Byte ${gl(3 * M, 2)} MB</strong>`,
    };
  },
};

// ---------- E3: Regen auf dem Dach ----------

const e3M = ({ n }) => [n / 10, [
  [n, "Jede Kippung zählt nur 0,1 mm, nicht einen ganzen Millimeter."],
  [n * 10, "Malnehmen mit 0,1, nicht teilen durch 0,1."],
]];
const e3L = ({ n, A }) => [(n / 10) * A, [
  [n * A, "Jede Kippung zählt nur 0,1 mm."],
  [A / (n / 10), "Malnehmen: So viel Liter fallen auf jeden einzelnen Quadratmeter."],
  [n / 10 / A, "Malnehmen: So viel Liter fallen auf jeden einzelnen Quadratmeter."],
]];
const E3_KANDIDATEN = spaeter(() => sauber([["Auf ein Carport", [15, 18, 30]], ["Auf das Dach eines Wohnhauses", [90, 120, 150]], ["Auf eine Turnhalle", [600, 800, 1200]], ["Auf ein Gewächshaus", [12, 20, 25]]].flatMap(([wo, F]) => F.flatMap((A) => [14, 23, 35, 42, 64, 85, 110, 160].map((n) => ({ wo, A, n })))), (k) => [[...e3M(k), 0.1], [...e3L(k), 0.5]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Die Wippe im Regenmesser",
  abschnitt: "sec-wetter",
  generate() {
    const k = pick(E3_KANDIDATEN()), { wo, A, n } = k, mm = n / 10;
    return {
      promptHtml: `Die Wippe eines Regenmessers kippt bei einem Gewitter ${n}-mal, jedes Mal für 0,1 mm Regen. Wie viele Millimeter Regen sind das? ${wo} mit ${A} m² Grundfläche fällt derselbe Regen. Wie viele Liter sind es dort? (1 mm Regen ist 1 l auf jeden Quadratmeter.)`,
      felder: [feld("Regen", "mm", e3M(k), 0.01), feld("Wasser auf dem Dach", "l", e3L(k), 0.05)],
      tipps: [`${n} Kippungen zu je 0,1 mm`, "Regen in mm = Liter je Quadratmeter. Wie viele Quadratmeter sind es?"],
      musterloesungHtml: `${n} · 0,1 mm = <strong>${num(mm)} mm</strong>, also ${num(mm)} l je m²<br>${num(mm)} l/m² · ${A} m² = <strong>${num(mm * A)} l</strong>`,
    };
  },
};

// ---------- M1: Frequenz und Messungen je Schwingung ----------

const m1F = ({ T }) => [1000 / T, [
  [1 / T, "Die Zeit steht in Millisekunden. Rechne erst in Sekunden um."],
  [T, "Das ist die Dauer einer Schwingung. Gefragt ist, wie viele in eine Sekunde passen."],
  [1000 * T, "Teilen, nicht malnehmen: f = 1 : T."],
]];
const m1N = ({ T, r }) => [(r * T) / 1000, [
  [r * T, "Die Zeit steht in Millisekunden. Rechne erst in Sekunden um."],
  [r / T / 1000 === (r * T) / 1000 ? NaN : r / T / 1000, "Malnehmen: So viele Messungen je Sekunde, mal die Dauer einer Schwingung."],
  [r / 1000, "Das sind die Messungen in einer Millisekunde. Eine Schwingung dauert anders lang."],
]];
const M1_KANDIDATEN = spaeter(() => sauber([0.4, 0.5, 0.8, 1.25, 2, 2.5, 4, 5, 8, 10].flatMap((T) => [8000, 16000, 32000, 48000, 96000].map((r) => ({ T, r }))).filter((k) => ganz((k.r * k.T) / 1000) && (k.r * k.T) / 1000 >= 4), (k) => [[...m1F(k), 0.5], [...m1N(k), 0.5]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Ein Ton am Mikrofon",
  abschnitt: "sec-mikrofon",
  generate() {
    const k = pick(M1_KANDIDATEN()), { T, r } = k;
    return {
      promptHtml: `Die Spannung eines Mikrofons wiederholt sich alle ${num(T)} ms. Der Wandler misst ${num(r)}-mal in der Sekunde. Welche Frequenz hat der Ton in Hertz, und wie viele Messwerte entfallen auf eine Schwingung?`,
      felder: [feld("Frequenz", "Hz", m1F(k), 0.5), feld("Messwerte je Schwingung", "Messwerte", m1N(k), 0.05)],
      tipps: [`Eine Schwingung dauert T = ${num(T)} ms = ${num(T / 1000, 6)} s.`, "f = 1 : T; Messwerte = Messungen je Sekunde · T"],
      musterloesungHtml: `f = 1 : ${num(T / 1000, 6)} s = <strong>${num(1000 / T)} Hz</strong><br>${num(r)} Messungen je Sekunde · ${num(T / 1000, 6)} s = <strong>${num((r * T) / 1000)}</strong> Messwerte`,
    };
  },
};

// ---------- M2: Ort am Touchscreen ----------

// Die Signale stammen aus demselben Modell wie im Bild: eine Bahn alle 5 mm, 10 mm Reichweite.
const bahnen = ({ x, k }) => Array.from({ length: 11 }, (_, i) => i * 5).map((o) => [o, Math.round(100 * k * Math.max(0, 1 - Math.abs(o - x) / 10))]).filter(([, s]) => s > 0);
const staerkste = (l) => l.reduce((m, e) => (e[1] > m[1] ? e : m))[0];
const m2S = (k) => { const l = bahnen(k), S = l.reduce((a, e) => a + e[1], 0); return [S, [
  [l.reduce((a, e) => a + e[0], 0), "Das sind die Orte zusammengezählt. Gefragt sind die Signale."],
  [S / l.length, "Das ist das mittlere Signal. Gefragt ist die Summe."],
]]; };
const m2X = (k) => { const l = bahnen(k), m = l.reduce((a, e) => a + e[0], 0) / l.length; return [k.x, [
  [staerkste(l), "Das ist der Ort der stärksten Bahn. Die anderen Bahnen verschieben das Ergebnis noch ein wenig."],
  [m === staerkste(l) ? NaN : m, "Das ist die Mitte aller Bahnen, ohne Signale. Starke Signale müssen stärker zählen."],
]]; };
const M2_KANDIDATEN = spaeter(() => sauber(Array.from({ length: 61 }, (_, i) => 10 + i / 2).filter((x) => x % 5 !== 0 && x % 5 !== 2.5).flatMap((x) => [0.6, 0.8, 1].map((k) => ({ x, k }))), (k) => [[...m2S(k), 0.5], [...m2X(k), 0.3]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Wo ist der Finger?",
  abschnitt: "sec-touch",
  generate() {
    const k = pick(M2_KANDIDATEN()), l = bahnen(k), S = l.reduce((a, e) => a + e[1], 0), P = l.reduce((a, e) => a + e[0] * e[1], 0);
    return {
      promptHtml: `Vier Bahnen eines Touchscreens melden ein Signal: ${l.map(([o, s]) => `bei ${o} mm ${s}`).join(", ")}. Wie groß ist die Summe der Signale? An welchem Ort in Millimetern ist der Finger, wenn jeder Ort so stark zählt wie sein Signal?`,
      felder: [feld("Summe der Signale", "", m2S(k), 0.1), feld("Ort", "mm", m2X(k), 0.051)],
      tipps: ["Jeden Ort mal sein Signal nehmen und alles zusammenzählen.", "Dann durch die Summe der Signale teilen."],
      musterloesungHtml: `Summe: ${l.map((e) => e[1]).join(" + ")} = <strong>${S}</strong><br>${l.map(([o, s]) => `${o} · ${s}`).join(" + ")} = ${num(P)}<br>x = ${num(P)} : ${S} = <strong>${num(P / S)} mm</strong>`,
    };
  },
};

// ---------- M3: Kraft und Verschiebung im Lagesensor ----------

const m3K = ({ m, a }) => [m * a, [
  [a / m, "Malnehmen: F = m · a."],
  [1000 * m * a, "1 mg · 1 m/s² ist schon 1 µN. Ein Faktor 1000 ist zu viel."],
  [m * 9.81, "Das ist die Gewichtskraft. Gefragt ist die Kraft beim Abbremsen mit dem angegebenen a."],
]];
const m3S = ({ m, a, D }) => [(m * a) / D, [
  [m * a * D, "Teilen: s = F : D. Härtere Federn geben weniger nach."],
  [D / (m * a), "Umgekehrt: s = F : D."],
  [a / D, "Die Masse fehlt: Erst F = m · a ausrechnen."],
]];
const M3_KANDIDATEN = spaeter(() => sauber([["Ein Auto prallt auf ein Hindernis", [150, 200, 300, 400]], ["Ein Smartphone fällt auf den Teppich", [500, 800, 1000]], ["Ein Fahrrad wird stark abgebremst", [4, 5, 6]], ["Ein Schritt beim Joggen staucht die Uhr am Handgelenk", [20, 30, 40]]].flatMap(([wer, A]) => A.flatMap((a) => [0.5, 2, 3, 4].flatMap((m) => [2, 4, 5, 10, 20, 50].map((D) => ({ wer, a, m, D }))))).filter((k) => (k.m * k.a) / k.D >= 0.2 && (k.m * k.a) / k.D <= 60), (k) => [[...m3K(k), 0.5], [...m3S(k), 0.05]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Die Masse im Chip",
  abschnitt: "sec-beschleunigung",
  generate() {
    const k = pick(M3_KANDIDATEN()), { wer, a, m, D } = k;
    return {
      promptHtml: `${wer}, die Beschleunigung ist dabei ${a} m/s². Im Sensor hängt eine Masse von ${num(m)} mg an Federn, die für jeden Mikrometer ${D} µN brauchen. Mit welcher Kraft in Mikronewton drückt die Masse gegen die Federn? Um wie viel Mikrometer verschiebt sie sich? (1 mg · 1 m/s² = 1 µN)`,
      felder: [feld("Kraft", "µN", m3K(k), 0.05), feld("Verschiebung", "µm", m3S(k), 0.0051)],
      tipps: ["F = m · a, mit Milligramm gerechnet kommt Mikronewton heraus.", `${D} µN verschieben sie um 1 µm.`],
      musterloesungHtml: `F = m · a = ${num(m)} mg · ${a} m/s² = <strong>${num(m * a)} µN</strong><br>s = F : D = ${num(m * a)} µN : ${D} µN/µm = <strong>${num((m * a) / D)} µm</strong>`,
    };
  },
};

// ---------- S1: Höhenmesser und Wetter ----------

const s1A = ({ p0, p1 }) => [(p0 - p1) * 8, [
  [(p0 - p1) / 8, "Malnehmen: Jedes Hektopascal weniger bedeutet 8 m mehr Höhe."],
  [p0 - p1, "Das ist der Druckunterschied in Hektopascal. Jedes davon steht für 8 m."],
]];
const s1B = ({ p0, p1, d }) => [(p0 - p1 - d) * 8, [
  [(p0 - p1 + d) * 8, "Falsch herum: Der Druck ist auch im Tal gesunken. Dieser Teil kommt nicht von der Höhe."],
  [(p0 - p1) * 8, "Hier fehlt das Wetter: Auch im Tal ist der Druck inzwischen gesunken."],
  [d * 8, "Das ist nur der Fehler durch das Wetter."],
]];
const S1_KANDIDATEN = spaeter(() => sauber([1008, 1012, 1016, 1020].flatMap((p0) => [25, 32, 40, 48, 60, 75, 85].flatMap((u) => [2, 3, 4, 5, 6].map((d) => ({ p0, p1: p0 - u, d })))), (k) => [[...s1A(k), 2], [...s1B(k), 2]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Der Höhenmesser und das Tief",
  abschnitt: "sec-wetter",
  generate() {
    const k = pick(S1_KANDIDATEN()), { p0, p1, d } = k;
    return {
      promptHtml: `Johannes startet im Tal, der Drucksensor im Handy zeigt ${num(p0)} hPa. Oben auf dem Berg sind es ${num(p1)} hPa. Je 8 m Höhe sinkt der Druck um 1 hPa. Welchen Höhenunterschied in Metern zeigt das Handy an? Inzwischen zieht ein Tief auf: Auch im Tal ist der Druck um ${d} hPa gesunken. Wie groß ist der Höhenunterschied wirklich?`,
      felder: [feld("angezeigter Höhenunterschied", "m", s1A(k), 0.5), feld("wirklicher Höhenunterschied", "m", s1B(k), 0.5)],
      tipps: ["Wie viel Hektopascal sind es insgesamt weniger? Jedes davon zählt 8 m.", `Von dem Unterschied stammen ${d} hPa vom Wetter, nicht von der Höhe.`],
      musterloesungHtml: `Angezeigt: (${num(p0)} − ${num(p1)}) · 8 m = ${p0 - p1} · 8 m = <strong>${num((p0 - p1) * 8)} m</strong><br>Wirklich: (${p0 - p1} − ${d}) · 8 m = ${p0 - p1 - d} · 8 m = <strong>${num((p0 - p1 - d) * 8)} m</strong><br>Probe: ${num((p0 - p1 - d) * 8)} m : 8 m + ${d} = ${p0 - p1} hPa ✓`,
    };
  },
};

// ---------- S2: zwei Echos, Geschwindigkeit ----------

const meter = (t) => (343 * t) / 2000;
const s2V = ({ t1, t2, dt }) => [(meter(t1) - meter(t2)) / dt, [
  [(2 * (meter(t1) - meter(t2))) / dt, "Halbiere die Wege: Der Schall läuft hin und zurück."],
  [meter(t1) / dt, "Nimm den Unterschied der beiden Abstände, nicht den ersten Abstand."],
  [meter(t1) - meter(t2), `Das ist der Weg in ${num(dt)} s. Teile ihn noch durch die Zeit.`],
]];
const s2T = (k) => { const v = s2V(k)[0]; return [meter(k.t2) / v, [
  [meter(k.t1) / v, "Nach der zweiten Messung ist das Auto schon näher: Nimm den zweiten Abstand."],
  [meter(k.t2) * v, "Teilen: Zeit = Abstand : Geschwindigkeit."],
]]; };
const S2_KANDIDATEN = spaeter(() => sauber([14, 13, 12, 11, 10, 9].flatMap((t1) => [1.5, 2, 3, 4, 5].flatMap((u) => [0.4, 0.5, 0.8].map((dt) => ({ t1, t2: t1 - u, dt })))), (k) => [[...s2V(k), 0.05], [...s2T(k), 0.05]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Zwei Echos verraten das Tempo",
  abschnitt: "sec-abstand",
  generate() {
    const k = pick(S2_KANDIDATEN()), { t1, t2, dt } = k, a = meter(t1), b = meter(t2), v = (a - b) / dt;
    return {
      promptHtml: `Ein Auto rollt rückwärts auf eine Mauer zu. Das Echo der Einparkhilfe braucht erst ${num(t1)} ms, und ${num(dt)} s später nur noch ${num(t2)} ms. Der Schall läuft mit 343 m/s. Wie schnell ist das Auto in m/s? Wie viele Sekunden nach der zweiten Messung stößt es an, wenn es so weiterrollt? Runde auf zwei Stellen nach dem Komma.`,
      felder: [feld("Geschwindigkeit", "m/s", s2V(k), 0.0051), feld("Zeit bis zur Mauer", "s", s2T(k), 0.0051)],
      tipps: ["Berechne zuerst beide Abstände: s = v · t : 2.", "Geschwindigkeit = Unterschied der Abstände : Zeit dazwischen"],
      musterloesungHtml: `Abstände: 343 · ${num(t1 / 1000)} : 2 ≈ ${num(a, 4)} m und 343 · ${num(t2 / 1000)} : 2 ≈ ${num(b, 4)} m<br>Geschwindigkeit: (${num(a, 4)} m − ${num(b, 4)} m) : ${num(dt)} s ${gl(v, 2)} m/s</strong><br>Zeit: ${num(b, 4)} m : ${num(v, 3)} m/s ${gl(b / v, 2)} s</strong>`,
    };
  },
};

// ---------- S3: Belichtung ----------

const s3T = ({ r1, r2 }) => [10000 / r1, [
  [r1 / 10000, "Umgekehrt: Wie oft passt die helle Stelle in das volle Pixel?"],
  [10000 / r2, "Das gilt für die dunkle Stelle. Dann wäre die helle längst voll."],
]];
const s3Z = ({ r1, r2 }) => [(255 * r2) / r1, [
  [(r2 * 10000) / r1, "Das sind Elektronen. Rechne sie in eine Zahl von 0 bis 255 um."],
  [255 - (255 * r2) / r1, "Das ist der Abstand zu Weiß. Gefragt ist die Zahl selbst."],
  [(100 * r2) / r1, "Das sind Prozent. Die größte Zahl ist 255, nicht 100."],
]];
const S3_KANDIDATEN = spaeter(() => sauber([["eine helle Wolke", "ein Baum"], ["ein weißes Hemd", "eine Jeans"], ["ein Schneefeld", "ein Felsen"], ["eine Hauswand in der Sonne", "ein Hauseingang im Schatten"]].flatMap(([hell, dunkel]) => [400, 500, 625, 800, 1000, 1250, 2000, 2500].flatMap((r1) => [0.2, 0.4, 0.6, 0.8].map((q) => ({ hell, dunkel, r1, r2: Math.round(q * r1) })))), (k) => [[...s3T(k), 0.2], [...s3Z(k), 1]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "So lange wie möglich belichten",
  abschnitt: "sec-kamera",
  generate() {
    const k = pick(S3_KANDIDATEN()), { hell, dunkel, r1, r2 } = k, t = 10000 / r1, z = (255 * r2) / r1;
    return {
      promptHtml: `Auf dem Foto sind ${hell} und ${dunkel}. Im Pixel der hellen Stelle werden je Millisekunde ${num(r1)} Elektronen frei, in dem der dunklen ${num(r2)}. Ein Pixel ist bei 10.000 Elektronen voll und bekommt dann die Zahl 255. Wie lange darf man höchstens belichten, in Millisekunden, damit die helle Stelle gerade voll wird? Welche Zahl bekommt dann die dunkle Stelle?`,
      felder: [feld("längste Belichtungszeit", "ms", s3T(k), 0.01), feld("Zahl der dunklen Stelle", "", s3Z(k), 0.51)],
      tipps: [`Nach wie vielen Millisekunden sind aus ${num(r1)} je ms zusammen 10.000 geworden?`, "Zahl = Elektronen : 10.000 · 255"],
      musterloesungHtml: `t = 10.000 : ${num(r1)} = <strong>${num(t)} ms</strong><br>Dunkle Stelle: ${num(r2)} · ${num(t)} = ${num(r2 * t)} Elektronen<br>Zahl: ${num(r2 * t)} : 10.000 · 255 = <strong>${num(z)}</strong>`,
    };
  },
};

// ---------- K1: freier Fall ----------

const k1V = ({ t }) => [9.81 * t, [
  [9.81 / t, "Malnehmen: In jeder Sekunde kommen 9,81 m/s dazu."],
  [4.905 * t, "Der Faktor ½ gehört zum Weg, nicht zur Geschwindigkeit."],
]];
const k1H = ({ t }) => [4.905 * t * t, [
  [9.81 * t * t, "Das wäre der Weg mit der Endgeschwindigkeit. Im Mittel ist es nur halb so schnell: Der Faktor ½ fehlt."],
  [4.905 * t, "Die Zeit geht mit dem Quadrat ein: h = ½ · g · t²."],
  [9.81 * t, "Das ist die Geschwindigkeit beim Aufprall, nicht die Höhe."],
]];
const K1_KANDIDATEN = spaeter(() => sauber(["vom Balkon", "von der Tribüne", "aus der Hand", "vom Hochbett", "von der Leiter"].flatMap((wo) => [0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.7, 0.8].map((t) => ({ wo, t })))  .filter((k) => !(k.wo === "aus der Hand" && k.t > 0.6) && !(k.wo === "vom Hochbett" && k.t > 0.7)), (k) => [[...k1V(k), 0.03], [...k1H(k), 0.03]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Das Smartphone fällt",
  abschnitt: "sec-beschleunigung",
  generate() {
    const k = pick(K1_KANDIDATEN()), { wo, t } = k, v = 9.81 * t, h = 4.905 * t * t;
    return {
      promptHtml: `Carolines Smartphone fällt ${wo}. Sein Lagesensor meldet genau ${num(t)} s lang null, dann kommt der Aufprall. Der Luftwiderstand ist klein. Mit welcher Geschwindigkeit in m/s schlägt es auf, und aus welcher Höhe in Metern ist es gefallen? Rechne mit g = 9,81 m/s² und runde auf zwei Stellen nach dem Komma.`,
      felder: [feld("Geschwindigkeit", "m/s", k1V(k), 0.0051), feld("Höhe", "m", k1H(k), 0.0051)],
      tipps: [`Null heißt: freier Fall. Er dauert ${num(t)} s, und das Smartphone wird gleichmäßig schneller.`, "v = g · t und h = ½ · g · t²"],
      musterloesungHtml: `v = g · t = 9,81 m/s² · ${num(t)} s ${gl(v, 2)} m/s</strong><br>h = ½ · 9,81 m/s² · (${num(t)} s)² ${gl(h, 2)} m</strong><br>Probe: Im Mittel ist es mit ${num(v / 2, 3)} m/s gefallen, ${num(v / 2, 3)} · ${num(t)} ≈ ${num((v / 2) * t, 2)} m ✓`,
    };
  },
};

// ---------- K2: Fehlalarme eines Jahres ----------

const k2A = ({ N, x, p }) => [(N * x * p) / 100, [
  [N * x, "Das sind alle harmlosen Ereignisse. Nur ein kleiner Teil löst Alarm aus."],
  [(x * p) / 100, "Das gilt für einen einzigen Melder."],
  [N * x * p, "Prozent heißt Hundertstel: noch durch 100 teilen."],
]];
const k2B = (k) => { const a = k2A(k)[0]; return [(100 * k.b) / (a + k.b), [
  [(100 * k.b) / a, "Teile durch alle Alarme: die falschen und die echten zusammen."],
  [(100 * a) / (a + k.b), "Das ist der Anteil der Fehlalarme. Gefragt sind die echten."],
  [k.b / (a + k.b), "Das ist ein Bruchteil. Gefragt sind Prozent: mal 100."],
]]; };
const K2_KANDIDATEN = spaeter(() => sauber([["einem Hochhaus", [200, 300, 400]], ["einem Studentenwohnheim", [80, 120, 150]], ["einem Hotel", [100, 250, 500]], ["einer Wohnanlage", [60, 90, 160]]].flatMap(([wo, F]) => F.flatMap((N) => [5, 10, 15, 20].flatMap((x) => [1, 2, 3, 4, 5].flatMap((p) => [1, 2, 3].map((b) => ({ wo, N, x, p, b })))))).filter((k) => ganz((k.N * k.x * k.p) / 100) && (k.N * k.x * k.p) / 100 >= 8), (k) => [[...k2A(k), 0.5], [...k2B(k), 0.3]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie oft ist der Alarm echt?",
  abschnitt: "sec-alarm",
  generate() {
    const k = pick(K2_KANDIDATEN()), { wo, N, x, p, b } = k, a = (N * x * p) / 100, q = (100 * b) / (a + b);
    return {
      promptHtml: `In ${wo} hängen ${N} Rauchmelder. Jeder bekommt im Jahr ${x}-mal Dampf oder Staub ab, und in ${p} % dieser Fälle schlägt er falsch Alarm. Außerdem gibt es im Jahr ${b === 1 ? "einen echten Brand, der" : `${b} echte Brände, von denen jeder`} genau einen Alarm auslöst. Wie viele Fehlalarme gibt es im Jahr? Wie viel Prozent aller Alarme sind echt, auf zwei Stellen nach dem Komma gerundet?`,
      felder: [feld("Fehlalarme im Jahr", "Fehlalarme", k2A(k), 0.05), feld("Anteil der echten Alarme", "%", k2B(k), 0.0051)],
      tipps: [`Wie viele harmlose Ereignisse gibt es bei allen ${N} Meldern zusammen?`, "Alle Alarme = Fehlalarme + echte Alarme"],
      musterloesungHtml: `Harmlose Ereignisse: ${N} · ${x} = ${num(N * x)}; davon ${p} %: <strong>${num(a)}</strong> Fehlalarme<br>Alle Alarme: ${num(a)} + ${b} = ${num(a + b)}<br>Anteil der echten: ${b} : ${num(a + b)} ${gl(q, 2)} %</strong><br>Trotzdem muss man jeden Alarm ernst nehmen: Welcher der echte ist, weiß vorher niemand.`,
    };
  },
};

// ---------- K3: Abstand mit Licht ----------

const k3T = ({ s }) => [(2 * s) / 0.3, [
  [s / 0.3, "Das Licht läuft hin und zurück: doppelter Weg."],
  [2 * s * 0.3, "Teilen: Zeit = Weg : Geschwindigkeit."],
]];
const k3D = ({ dt }) => [(30 * dt) / 2, [
  [30 * dt, "Halbiere: Auch der Unterschied steckt im Hin- und im Rückweg."],
  [(0.3 * dt) / 2, "Das sind Meter. Gefragt sind Zentimeter."],
  [(0.6 / dt) * 100, "Malnehmen: Weg = Geschwindigkeit · Zeit."],
]];
const K3_KANDIDATEN = spaeter(() => sauber([["Der Abstandssensor eines Autos", [30, 45, 60, 90, 120, 150]], ["Der Laser-Entfernungsmesser eines Försters", [75, 180, 240, 300]], ["Der Sensor eines Saugroboters", [1.5, 3, 4.5, 6]], ["Der Abstandssensor eines Smartphones", [0.6, 1.2, 1.8, 2.4]]].flatMap(([wer, S]) => S.flatMap((s) => [0.1, 0.2, 0.4, 0.5, 1, 2].map((dt) => ({ wer, s, dt })))), (k) => [[...k3T(k), 0.5], [...k3D(k), 0.2]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Abstand mit Licht",
  abschnitt: "sec-abstand",
  generate() {
    const k = pick(K3_KANDIDATEN()), { wer, s, dt } = k, t = (2 * s) / 0.3;
    return {
      promptHtml: `${wer} schickt einen Lichtblitz aus und wartet, bis er zurückkommt. Licht läuft in einer Nanosekunde (1 ns = 0,000000001 s) 0,3 m weit. Nach wie vielen Nanosekunden kommt der Blitz zurück, wenn das Ziel ${num(s)} m entfernt ist? Die Uhr im Sensor unterscheidet ${num(dt)} ns. Welchen Unterschied im Abstand, in Zentimetern, kann er damit gerade noch erkennen?`,
      felder: [feld("Laufzeit", "ns", k3T(k), 0.05), feld("kleinster Unterschied", "cm", k3D(k), 0.0051)],
      tipps: [`Das Licht läuft ${num(2 * s)} m weit.`, `In ${num(dt)} ns läuft das Licht ${num(0.3 * dt)} m, hin und zurück zusammen.`],
      musterloesungHtml: `t = ${bruch(`2 · ${num(s)} m`, "0,3 m/ns")} = <strong>${num(t)} ns</strong><br>In ${num(dt)} ns läuft Licht 0,3 m/ns · ${num(dt)} ns = ${num(0.3 * dt)} m = ${num(30 * dt)} cm. Die Hälfte davon ist der Abstand: <strong>${num(15 * dt)} cm</strong><br>Probe: ${num(t)} ns · 0,3 m/ns : 2 = ${num((t * 0.3) / 2)} m ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
