// Die zwölf Übungsaufgaben zu „Selbstständig experimentieren“ — drei je Stufe:
//   einfach   — zwei Versuche für einen fairen Vergleich finden (1); Federkonstante (2); Auftriebskraft messen (3)
//   mittel    — Auftriebskraft berechnen (3); Streulicht abziehen (4); Mischungstemperatur vorhersagen (5)
//   schwierig — der Becher zählt mit (5); Dichte aus zwei Messungen (3); die Grenze des Hookeschen Gesetzes finden (2)
//   komplex   — Widerstand von Kabeln (6); ein Brett schwimmt (3); warmes Fußbad (5)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, glatt, spaeter } from "./seite.js?v=1";
import { G, runde, fest, hinweisAus, sauber, feld, fett, reihen } from "./gemeinsam.js?v=1";

// ---------- E1: Welche zwei Versuche vergleichen? ----------

// Je Versuch drei Merkmale; verglichen werden dürfen nur zwei Versuche, die sich allein im gefragten Merkmal unterscheiden.
const THEMEN = [
  { frage: ["Hängt die Abkühlung vom Deckel ab?", "Hängt die Abkühlung von der Menge ab?", "Hängt die Abkühlung von der Anfangstemperatur ab?"], was: "Tee kühlt ab", w: [["mit Deckel", "ohne Deckel"], ["200 ml", "300 ml"], ["80 °C", "60 °C"]] },
  { frage: ["Hängt die Schwingungsdauer von der Länge ab?", "Hängt die Schwingungsdauer von der Masse ab?", "Hängt die Schwingungsdauer von der Auslenkung ab?"], was: "Ein Pendel schwingt", w: [["1 m", "2 m"], ["50 g", "200 g"], ["5°", "60°"]] },
  { frage: ["Hängt der Widerstand von der Länge ab?", "Hängt der Widerstand vom Querschnitt ab?", "Hängt der Widerstand vom Material ab?"], was: "Der Widerstand eines Drahts wird gemessen", w: [["1 m", "3 m"], ["0,2 mm²", "0,5 mm²"], ["Kupfer", "Eisen"]] },
  { frage: ["Hängt die Rücksprunghöhe vom Ball ab?", "Hängt die Rücksprunghöhe vom Boden ab?", "Hängt die Rücksprunghöhe von der Fallhöhe ab?"], was: "Ein Ball springt zurück", w: [["Tennisball", "Basketball"], ["Beton", "Rasen"], ["1 m", "2 m"]] },
];
// Ausgangsversuch a; b ändert nur das gefragte Merkmal, c nur ein anderes, d das gefragte und das dritte.
function versuche({ q, start }) {
  const kipp = (v, ...i) => v.map((x, k) => (i.includes(k) ? 1 - x : x)), o = [0, 1, 2].filter((i) => i !== q), a = start;
  return [a, kipp(a, q), kipp(a, o[0]), kipp(a, q, o[1])];
}
const paar = (x, y) => 10 * Math.min(x, y) + Math.max(x, y);
// Unter den vier Versuchen gibt es genau ein Paar mit nur einem Unterschied im gefragten Merkmal: a und b.
const e1Fehler = ({ folge: [a, b, c, d] }) => [
  [paar(a, c), "Diese beiden unterscheiden sich, aber nicht in dem, wonach gefragt ist."],
  [paar(a, d), "Hier sind zwei Merkmale verschieden. Du wüsstest nicht, woran es liegt."],
  [paar(b, c), "Hier sind zwei Merkmale verschieden. Du wüsstest nicht, woran es liegt."],
  [paar(b, d), "Diese beiden unterscheiden sich, aber nicht in dem, wonach gefragt ist."],
  [paar(c, d), "Hier sind alle drei Merkmale verschieden."],
];
const E1_KANDIDATEN = spaeter(() => THEMEN.flatMap((_, t) => [0, 1, 2].flatMap((q) => [[0, 0, 0], [1, 0, 1], [0, 1, 0], [1, 1, 1]].flatMap((start) => reihen([1, 2, 3, 4]).map((folge) => ({ t, q, start, folge }))))));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Ein fairer Vergleich",
  abschnitt: "sec-frage",
  generate() {
    const k = pick(E1_KANDIDATEN()), { t, q, folge } = k, T = THEMEN[t], V = versuche(k), zeile = (v) => v.map((x, i) => T.w[i][x]).join(", "), liste = [1, 2, 3, 4].map((nr) => V[folge.indexOf(nr)]), s = paar(folge[0], folge[1]);
    return {
      promptHtml: `${T.was}. Vier Versuche liegen vor:<br>${liste.map((v, i) => `Versuch ${i + 1}: ${zeile(v)}`).join("<br>")}<br>Frage: ${T.frage[q]} Welche zwei Versuche musst du vergleichen? Schreibe die beiden Nummern ohne Abstand hintereinander, die kleinere zuerst, für die Versuche 5 und 6 also 56.`,
      correct: s, tolerance: 0.1, hinweis: hinweisAus(e1Fehler(k), 0.1),
      tipps: ["Nur das eine Merkmal, nach dem gefragt ist, darf verschieden sein.", "Suche zwei Versuche, die in den beiden anderen Merkmalen gleich sind."],
      musterloesungHtml: `Versuch ${Math.min(folge[0], folge[1])}: ${zeile(liste[Math.min(folge[0], folge[1]) - 1])}<br>Versuch ${Math.max(folge[0], folge[1])}: ${zeile(liste[Math.max(folge[0], folge[1]) - 1])}<br>Nur ein Merkmal ist verschieden, und zwar das gefragte: <strong>${s}</strong>`,
    };
  },
};

// ---------- E2: Federkonstante und Vorhersage ----------

const e2D = ({ F, s }) => [F / s, [[s / F, "Umgekehrt: Kraft geteilt durch Verlängerung."], [F * s, "Teilen, nicht malnehmen: D = F : s."]]];
const e2S = ({ F, s, F2 }) => [(F2 * s) / F, [[s + (F2 - F), "Nicht denselben Betrag dazuzählen: Zur doppelten Kraft gehört die doppelte Verlängerung."], [F2 * (F / s), "Teilen: Verlängerung gleich Kraft geteilt durch Federkonstante."]]];
const E2_KANDIDATEN = spaeter(() => sauber([0.2, 0.25, 0.4, 0.5, 0.8, 1.25, 2, 2.5].flatMap((D) => [1, 2, 3, 4, 5].flatMap((F) => [1, 2, 3, 4, 5, 6, 8].filter((f) => f !== F).map((F2) => ({ F, s: F / D, F2, D })))).filter((k) => glatt(k.s, 1) && k.s >= 0.8 && glatt(k.F2 / k.D, 1) && k.F2 / k.D <= 30), (k) => [[...e2D(k), 0.05], [...e2S(k), 0.3]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Die Federkonstante",
  abschnitt: "sec-hooke",
  generate() {
    const k = pick(E2_KANDIDATEN()), { F, s, F2 } = k, D = F / s;
    return {
      promptHtml: `Eine Feder wird mit ${F} N gedehnt und ist dabei ${num(s, 1)} cm länger als ohne Last. Wie groß ist die Federkonstante in N/cm? Um wie viel Zentimeter ${F2 === 1 ? "dehnt" : "dehnen"} ${F2} N die Feder, wenn das Hookesche Gesetz noch gilt?`,
      felder: [feld("Federkonstante", "N/cm", e2D(k), 0.0051), feld(`Verlängerung bei ${F2} N`, "cm", e2S(k), 0.051)],
      tipps: ["D = F : s", "Die Verlängerung ist die Kraft geteilt durch die Federkonstante."],
      musterloesungHtml: `D = ${F} N : ${num(s, 1)} cm = <strong>${num(D)} N/cm</strong><br>s = ${F2} N : ${num(D)} N/cm = <strong>${num(F2 / D, 1)} cm</strong>`,
    };
  },
};

// ---------- E3: Auftriebskraft messen ----------

const e3A = ({ FG, FW }) => [FG - FW, [[FG + FW, "Nicht zusammenzählen: Die Auftriebskraft ist das, was im Wasser fehlt."], [FW, "Das zeigt der Kraftmesser im Wasser. Gefragt ist der Unterschied."]]];
const e3H = ({ FG, FW }) => [FG - (FG - FW) / 2, [[(FG - FW) / 2, "Das ist die halbe Auftriebskraft. Der Kraftmesser zeigt die Gewichtskraft minus diesen Wert."], [FW / 2, "Halb eingetaucht ist nicht halb so viel Anzeige: Nur die Auftriebskraft ist halb so groß."]]];
const E3_KANDIDATEN = spaeter(() => sauber([["Stein", [2.6, 2.4, 2.8]], ["Block aus Glas", [2.5]], ["Ziegel", [1.8, 2]], ["Klotz aus Aluminium", [2.7]]].flatMap(([was, R]) => R.flatMap((r) => [0.6, 0.8, 1, 1.2, 1.6, 2, 2.4, 3].map((A) => ({ was, FG: runde(r * A, 1), FW: runde(runde(r * A, 1) - A, 1) })))), (k) => [[...e3A(k), 0.15], [...e3H(k), 0.1]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Leichter im Wasser",
  abschnitt: "sec-auftrieb",
  generate() {
    const k = pick(E3_KANDIDATEN()), { was, FG, FW } = k, A = FG - FW;
    return {
      promptHtml: `Ein ${was} hängt an einem Kraftmesser. In Luft zeigt er ${num(FG)} N, ganz in Wasser getaucht ${num(FW)} N. Wie groß ist die Auftriebskraft? Wie viel zeigt der Kraftmesser an, wenn der Körper nur zur Hälfte eintaucht?`,
      felder: [feld("Auftriebskraft", "N", e3A(k), 0.011), feld("Anzeige, halb eingetaucht", "N", e3H(k), 0.011)],
      tipps: ["Wie viel zeigt der Kraftmesser im Wasser weniger an?", "Zur Hälfte eingetaucht verdrängt der Körper halb so viel Wasser."],
      musterloesungHtml: `Auftriebskraft: ${num(FG)} N − ${num(FW)} N = <strong>${num(A)} N</strong><br>Halb eingetaucht: ${num(A)} N : 2 = ${num(A / 2)} N Auftriebskraft, also zeigt er ${num(FG)} N − ${num(A / 2)} N = <strong>${num(FG - A / 2)} N</strong> an.`,
    };
  },
};

// ---------- M1: Auftriebskraft berechnen ----------

const FL = [["Wasser", 1], ["Salzwasser", 1.2], ["Spiritus", 0.8], ["Öl", 0.9]];
const m1M = ({ V, rho }) => [V * rho, [[rho === 1 ? NaN : V / rho, "Malnehmen: So viel Gramm wiegt jeder Kubikzentimeter."], [rho === 1 ? NaN : V, "Das ist das Volumen. Rechne mit der Dichte der Flüssigkeit in Gramm um."]]];
const m1F = ({ V, rho }) => [(V * rho * G) / 1000, [[V * rho * G, "Die Masse steht in Gramm. Rechne sie erst in Kilogramm um."], [(V * rho) / 1000, "Das ist die Masse in Kilogramm. Nimm sie noch mit 9,81 N/kg mal."]]];
const M1_KANDIDATEN = spaeter(() => sauber(FL.flatMap(([name, rho]) => [60, 80, 120, 150, 200, 250, 300, 400, 500].map((V) => ({ name, rho, V }))), (k) => [[...m1M(k), 2], [...m1F(k), 0.05]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Auftrieb ausrechnen",
  abschnitt: "sec-auftrieb",
  generate() {
    const k = pick(M1_KANDIDATEN()), { name, rho, V } = k, m = V * rho, F = (m * G) / 1000;
    return {
      promptHtml: `Ein Körper mit ${V} cm³ Volumen taucht ganz in ${name} mit der Dichte ${num(rho)} g/cm³ ein. Wie viel Gramm Flüssigkeit verdrängt er? Wie groß ist die Auftriebskraft? Rechne mit 9,81 N/kg und runde auf zwei Stellen nach dem Komma.`,
      felder: [feld("verdrängte Flüssigkeit", "g", m1M(k), 0.51), feld("Auftriebskraft", "N", m1F(k), 0.0051)],
      tipps: ["Verdrängt werden so viele Kubikzentimeter, wie der Körper groß ist.", "Die Auftriebskraft ist die Gewichtskraft der verdrängten Flüssigkeit. 1000 g = 1 kg."],
      musterloesungHtml: `Verdrängt: ${V} cm³ · ${num(rho)} g/cm³ = <strong>${num(m)} g</strong> = ${num(m / 1000)} kg<br>Auftriebskraft: ${num(m / 1000)} kg · 9,81 N/kg ${fett(F, 2)} N</strong>`,
    };
  },
};

// ---------- M2: Streulicht abziehen ----------

const m2N = ({ s, I }) => [I - s, [[I + s, "Abziehen, nicht dazuzählen: Das Streulicht steckt schon in der Anzeige."], [I, "Hier steckt das Streulicht noch mit drin."]]];
const m2B = ({ s, I, b }) => [((I - s) * b) / 10 + s, [[((I - s) * b) / 10, "Das ist nur der Strom durch die Lampe. Angezeigt wird das Streulicht mit."], [(I * b) / 10, "Nur der Anteil der Lampe wird kleiner. Das Streulicht bleibt gleich."]]];
const M2_KANDIDATEN = spaeter(() => sauber([5, 8, 10, 12, 15, 20].flatMap((s) => [60, 80, 90, 100, 120, 150, 160].flatMap((n) => [2, 3, 4, 5, 6, 7, 8].map((b) => ({ s, I: n + s, b })))).filter((k) => glatt(((k.I - k.s) * k.b) / 10)), (k) => [[...m2N(k), 4], [...m2B(k), 3]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Streulicht abziehen",
  abschnitt: "sec-solar",
  generate() {
    const k = pick(M2_KANDIDATEN()), { s, I, b } = k, n = I - s;
    return {
      promptHtml: `Eine Solarzelle zeigt ${s} mA an, wenn die Lampe aus ist. Mit Lampe und einem 10 cm breiten Lichtstreifen sind es ${I} mA. Wie viel Strom kommt allein von der Lampe? Wie viel Milliampere zeigt das Messgerät an, wenn die Zelle so gedreht wird, dass der Lichtstreifen nur noch ${b} cm breit ist?`,
      felder: [feld("Strom durch die Lampe", "mA", m2N(k), 0.1), feld(`Anzeige bei ${b} cm`, "mA", m2B(k), 0.1)],
      tipps: ["Was zeigt das Messgerät ohne Lampe? Das steckt in jedem Messwert.", "Der Strom durch die Lampe ist proportional zur Breite. Das Streulicht kommt danach wieder dazu."],
      musterloesungHtml: `Nur die Lampe: ${I} mA − ${s} mA = <strong>${num(n)} mA</strong> bei 10 cm, also ${num(n / 10)} mA je Zentimeter<br>Bei ${b} cm: ${b} · ${num(n / 10)} mA = ${num((n * b) / 10)} mA; mit Streulicht ${num((n * b) / 10)} mA + ${s} mA = <strong>${num((n * b) / 10 + s)} mA</strong>`,
    };
  },
};

// ---------- M3: Mischungstemperatur vorhersagen ----------

const mitte = (a, Ta, b, Tb) => (a * Ta + b * Tb) / (a + b);
const m3T = ({ mk, Tk, mh, Th }) => [mitte(mk, Tk, mh, Th), [[mk === mh ? NaN : (Tk + Th) / 2, "Das stimmt nur bei gleich viel heißem und kaltem Wasser."], [mk === mh ? NaN : mitte(mh, Tk, mk, Th), "Vertauscht: Die Menge des heißen Wassers gehört zur hohen Temperatur."]]];
const m3D = (k) => [k.d, [[m3T(k)[0] - k.d, "Das ist die gemessene Temperatur. Gefragt ist der Unterschied zur Vorhersage."]]];
const M3_KANDIDATEN = spaeter(() => sauber([[100, 300], [200, 200], [300, 100], [150, 250], [250, 150], [200, 300], [300, 200], [100, 400]].flatMap(([mk, mh]) => [10, 15, 20].flatMap((Tk) => [50, 60, 70, 80, 90].flatMap((Th) => [1.5, 2, 2.5, 3].map((d) => ({ mk, Tk, mh, Th, d }))))).filter((k) => glatt(mitte(k.mk, k.Tk, k.mh, k.Th), 1)), (k) => [[...m3T(k), 0.5], [...m3D(k), 0.5]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Vorhersage und Messung",
  abschnitt: "sec-mischen",
  generate() {
    const k = pick(M3_KANDIDATEN()), { mk, Tk, mh, Th, d } = k, T = mitte(mk, Tk, mh, Th);
    return {
      promptHtml: `Simone mischt ${mk} g Wasser von ${Tk} °C mit ${mh} g Wasser von ${Th} °C. Welche Temperatur sagst du voraus? Gemessen werden ${fest(T - d, 1)} °C. Um wie viel °C liegt die Messung unter der Vorhersage?`,
      felder: [feld("Vorhersage", "°C", m3T(k), 0.051), feld("Unterschied", "°C", m3D(k), 0.051)],
      tipps: ["Masse mal Temperatur für beide Mengen, zusammenzählen, durch die gesamte Masse teilen.", `Die gesamte Masse ist ${mk + mh} g.`],
      musterloesungHtml: `(${mk} g · ${Tk} °C + ${mh} g · ${Th} °C) : ${mk + mh} g = <strong>${num(T, 1)} °C</strong><br>${num(T, 1)} °C − ${fest(T - d, 1)} °C = <strong>${num(d)} °C</strong><br>Die fehlende Energie haben Becher und Luft aufgenommen.`,
    };
  },
};

// ---------- S1: Der Becher zählt mit ----------

const s1A = ({ mk, mh, Th }) => [mitte(mk, 20, mh, Th), [[mk === mh ? NaN : (20 + Th) / 2, "Das stimmt nur bei gleich viel heißem und kaltem Wasser."], [mk === mh ? NaN : mitte(mh, 20, mk, Th), "Vertauscht: Die Menge des heißen Wassers gehört zur hohen Temperatur."]]];
const s1B = ({ mk, mh, Th, w }) => [mitte(mk + w, 20, mh, Th), [[mitte(mk, 20, mh + w, Th), "Der Becher ist am Anfang kalt. Er gehört zum kalten Wasser."], [(mk * 20 + mh * Th) / (mk + mh + w), "Der Becher hat auch schon 20 °C. Zähle ihn auch oben mit."]]];
const S1_KANDIDATEN = spaeter(() => sauber([100, 150, 200, 250, 300].flatMap((mk) => [100, 200, 300, 400].flatMap((mh) => [60, 70, 80, 90].flatMap((Th) => [20, 40, 50].map((w) => ({ mk, mh, Th, w }))))).filter((k) => glatt(mitte(k.mk, 20, k.mh, k.Th), 1)), (k) => [[...s1A(k), 0.5], [...s1B(k), 0.5]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Der Becher zählt mit",
  abschnitt: "sec-mischen",
  generate() {
    const k = pick(S1_KANDIDATEN()), { mk, mh, Th, w } = k, a = mitte(mk, 20, mh, Th), b = mitte(mk + w, 20, mh, Th);
    return {
      promptHtml: `In einem Glasgefäß sind ${mk} g Wasser von 20 °C. Dazu kommen ${mh} g Wasser von ${Th} °C. Das Gefäß hat auch 20 °C und nimmt so viel Energie auf wie ${w} g Wasser. Welche Mischungstemperatur sagst du voraus, wenn du nur das Wasser rechnest? Und welche, wenn du das Gefäß mitrechnest? Runde auf eine Stelle nach dem Komma.`,
      felder: [feld("nur mit dem Wasser", "°C", s1A(k), 0.051), feld("mit dem Gefäß", "°C", s1B(k), 0.051)],
      tipps: ["Masse mal Temperatur für beide Mengen, zusammenzählen, durch die gesamte Masse teilen.", `Das Gefäß zählt wie ${w} g kaltes Wasser dazu: ${mk + w} g von 20 °C.`],
      musterloesungHtml: `Nur Wasser: (${mk} g · 20 °C + ${mh} g · ${Th} °C) : ${mk + mh} g = <strong>${num(a, 1)} °C</strong><br>Mit Gefäß: (${mk + w} g · 20 °C + ${mh} g · ${Th} °C) : ${mk + w + mh} g ${fett(b, 1)} °C</strong><br>Das Gefäß senkt die Vorhersage um etwa ${num(runde(a, 1) - runde(b, 1), 1)} °C.`,
    };
  },
};

// ---------- S2: Dichte aus zwei Messungen ----------

const STOFFE = [["Granit", 2.8], ["Glas", 2.5], ["Aluminium", 2.7], ["Eisen", 7.9], ["Messing", 8.4], ["Blei", 11.3], ["Titan", 4.5], ["Silber", 10.5]];
const s2F = ({ FG, FW }) => [FG - FW, [[FG + FW, "Nicht zusammenzählen: Die Auftriebskraft ist das, was im Wasser fehlt."]]];
const s2R = ({ FG, FW }) => [FG / (FG - FW), [[FG / FW, "Teile durch die Auftriebskraft, nicht durch die Anzeige im Wasser."], [(FG - FW) / FG, "Umgekehrt: Wievielmal so schwer wie das verdrängte Wasser ist der Körper?"], [FW / (FG - FW), "Nimm die Gewichtskraft in Luft, nicht die Anzeige im Wasser."]]];
const S2_KANDIDATEN = spaeter(() => sauber(STOFFE.flatMap(([stoff, rho]) => [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1].map((A) => ({ stoff, rho, FG: runde(rho * A, 2), FW: runde(runde(rho * A, 2) - A, 2) }))), (k) => [[...s2F(k), 0.05], [...s2R(k), 0.15]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Woraus ist die Figur?",
  abschnitt: "sec-auftrieb",
  generate() {
    const k = pick(S2_KANDIDATEN()), { stoff, rho, FG, FW } = k;
    return {
      promptHtml: `Eine kleine Figur wiegt in Luft ${fest(FG, 2)} N. Ganz in Wasser getaucht zeigt der Kraftmesser ${fest(FW, 2)} N. Wie groß ist die Auftriebskraft? Wasser hat die Dichte 1 g/cm³. Wie groß ist die Dichte der Figur? Runde auf eine Stelle nach dem Komma.`,
      felder: [feld("Auftriebskraft", "N", s2F(k), 0.0051), feld("Dichte der Figur", "g/cm³", s2R(k), 0.051)],
      tipps: ["Die Auftriebskraft ist die Gewichtskraft von genauso viel Wasser, wie die Figur groß ist.", "Wievielmal so schwer wie dieses Wasser ist die Figur?"],
      musterloesungHtml: `Auftriebskraft: ${fest(FG, 2)} N − ${fest(FW, 2)} N = <strong>${fest(FG - FW, 2)} N</strong><br>So viel wiegt gleich viel Wasser. Die Figur ist ${fest(FG, 2)} N : ${fest(FG - FW, 2)} N = ${num(rho)}-mal so schwer, ihre Dichte ist <strong>${num(rho)} g/cm³</strong>. Das passt zu ${stoff}.`,
    };
  },
};

// ---------- S3: Wie weit gilt das Hookesche Gesetz? ----------

// Bis zur Messung n ist F : s fast konstant (mit kleinen Messabweichungen), danach dehnt sich die Feder stärker.
const ABW = [[0.1, -0.1, 0, 0.1, -0.1, 0], [-0.1, 0, 0.1, -0.1, 0, 0.1], [0, 0.1, -0.1, 0, 0.1, -0.1]], MEHR = [0.7, 1.6, 2.8];
function reihe({ je, n, a, dF }) { return [1, 2, 3, 4, 5, 6].map((i) => ({ F: i * dF, s: runde(i * je + (i <= n ? ABW[a][i - 1] : MEHR[i - n - 1] * je), 1) })); }
const s3D = (k) => { const R = reihe(k); return [k.dF / k.je, [[k.je / k.dF, "Umgekehrt: Kraft geteilt durch Verlängerung."], [R[5].F / R[5].s, "Beim letzten Wert gilt das Gesetz nicht mehr. Nimm die ersten Werte."]]]; };
const s3F = ({ n, dF }) => [n * dF, [[(n + 1) * dF, "Bei dieser Kraft ist F : s schon deutlich kleiner."], [6 * dF === (n + 1) * dF ? NaN : 6 * dF, "Das ist die größte Kraft der Tabelle. Prüfe, ob F : s dort noch gleich ist."]]];
const S3_KANDIDATEN = spaeter(() => sauber([2, 2.5, 4, 5].flatMap((je) => [1, 2, 5].flatMap((dF) => [3, 4, 5].flatMap((n) => [0, 1, 2].map((a) => ({ je, dF, n, a }))))), (k) => [[...s3D(k), 0.05], [...s3F(k), 0.5]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie weit gilt das Gesetz?",
  abschnitt: "sec-hooke",
  generate() {
    const k = pick(S3_KANDIDATEN()), { je, n, dF } = k, R = reihe(k), D = dF / je;
    return {
      promptHtml: `An einer Feder wurde gemessen: ${R.map(({ F, s }) => `${F} N: ${fest(s, 1)} cm`).join("; ")}. Wie groß ist die Federkonstante in N/cm, solange das Hookesche Gesetz gilt? Bis zu welcher Kraft aus der Messreihe gilt es? Kleine Abweichungen sind Messungenauigkeit.`,
      felder: [feld("Federkonstante", "N/cm", s3D(k), 0.05 * D), feld("gilt bis", "N", s3F(k), 0.1)],
      tipps: ["Rechne für jeden Wert F : s aus.", "Ab wann wird F : s deutlich kleiner?"],
      musterloesungHtml: `F : s: ${R.map(({ F, s }) => num(F / s, 2)).join("; ")}<br>Bis ${n * dF} N ist das fast gleich: D ≈ <strong>${num(D)} N/cm</strong><br>Bei ${(n + 1) * dF} N ist F : s deutlich kleiner. Das Gesetz gilt bis <strong>${n * dF} N</strong>.`,
    };
  },
};

// ---------- K1: Kabel untersuchen ----------

const k1R = ({ U, I }) => [U / I, [[I / U, "Umgekehrt: R = U : I."], [U * I, "Teilen, nicht malnehmen: R = U : I."]]];
const k1Rho = ({ l, A, U, I }) => [((U / I) * A) / l, [[U / I / l, "Der Querschnitt fehlt: ρ = R · A : l."], [((U / I) * l) / A, "Vertauscht: Nimm R mit dem Querschnitt mal und teile durch die Länge."]]];
const k1N = ({ l, A, U, I, l2, A2 }) => [((U / I) * l2 * A) / (l * A2), [[((U / I) * l2) / l, "Du hast nur die neue Länge berücksichtigt, nicht den neuen Querschnitt."], [((U / I) * l2 * A2) / (l * A), "Ein dickerer Draht hat einen kleineren Widerstand, nicht einen größeren."]]];
const DRAHT = [["Konstantan", 0.5], ["Eisen", 0.1], ["Messing", 0.08], ["Chromnickel", 1.1]];
const K1_KANDIDATEN = spaeter(() => sauber(DRAHT.flatMap(([stoff, rho]) => [1, 2, 4, 5].flatMap((l) => [0.1, 0.2, 0.5].flatMap((A) => [0.5, 1, 2].flatMap((I) => [[2, 2], [3, 2], [4, 2], [2, 5]].map(([p, q]) => ({ stoff, rho, l, A, I, U: runde((rho * l * I) / A, 3), l2: l * p, A2: runde(A * q, 2) })))))).filter((k) => glatt(k.U, 1) && k.U >= 0.2 && k.U <= 12 && glatt(k.U / k.I, 2) && glatt(k1N(k)[0], 2)), (k) => [[...k1R(k), 0.02], [...k1Rho(k), 0.01], [...k1N(k), 0.02]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Ein Kabel untersuchen",
  abschnitt: "sec-projekt",
  generate() {
    const k = pick(K1_KANDIDATEN()), { stoff, rho, l, A, U, I, l2, A2 } = k, R = U / I, N = k1N(k)[0];
    return {
      promptHtml: `Petra untersucht einen Draht. Er ist ${l} m lang und hat ${num(A)} mm² Querschnitt. Bei ${num(U)} V fließen ${num(I)} A. Wie groß ist sein Widerstand? Wie groß ist der spezifische Widerstand ρ (Rho) des Materials in Ω·mm²/m, mit R = ρ · l : A? Welchen Widerstand sagst du für einen Draht aus demselben Material voraus, der ${l2} m lang ist und ${num(A2)} mm² Querschnitt hat?`,
      felder: [feld("Widerstand", "Ω", k1R(k), 0.0051), feld("ρ", "Ω·mm²/m", k1Rho(k), 0.0006), feld("neuer Draht", "Ω", k1N(k), 0.0051)],
      tipps: ["R = U : I, danach ρ = R · A : l", `Länge mal ${num(l2 / l)}, Querschnitt mal ${num(A2 / A)}: Was macht das mit dem Widerstand?`],
      musterloesungHtml: `R = ${num(U)} V : ${num(I)} A = <strong>${num(R)} Ω</strong><br>ρ = ${num(R)} Ω · ${num(A)} mm² : ${l} m = <strong>${num(rho)} Ω·mm²/m</strong>, das passt zu ${stoff}.<br>Neuer Draht: R = ${num(rho)} Ω·mm²/m · ${l2} m : ${num(A2)} mm² = <strong>${num(N)} Ω</strong>`,
    };
  },
};

// ---------- K2: Ein Brett schwimmt ----------

const k2T = ({ h, rho }) => [h * rho, [[h * (1 - rho) === h * rho ? NaN : h * (1 - rho), "So viel ragt heraus. Gefragt ist, wie tief das Brett eintaucht."], [h / rho, "Tiefer als das Brett dick ist, kann es nicht eintauchen: malnehmen, nicht teilen."]]];
const k2M = ({ h, rho, A }) => [(A * h * (1 - rho)) / 1000, [[(A * h * rho) / 1000 === (A * h * (1 - rho)) / 1000 ? NaN : (A * h * rho) / 1000, "Das ist die Masse des Bretts. Gefragt ist, wie viel noch dazukommen darf."], [(A * h) / 1000, "So viel Wasser verdrängt das ganze Brett. Davon trägt es schon sich selbst."], [A * h * (1 - rho), "Das sind Gramm. Gefragt sind Kilogramm."]]];
const K2_KANDIDATEN = spaeter(() => sauber([["Kiefer", 0.5], ["Buche", 0.7], ["Fichte", 0.45], ["Balsa", 0.15], ["Kork", 0.2], ["Eiche", 0.75]].flatMap(([holz, rho]) => [2, 4, 5, 10, 20].flatMap((h) => [500, 1000, 2000, 3000, 4000].map((A) => ({ holz, rho, h, A })))).filter((k) => glatt(k.h * k.rho, 2) && glatt((k.A * k.h * (1 - k.rho)) / 1000, 2)), (k) => [[...k2T(k), 0.1], [...k2M(k), 0.05]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Ein Brett schwimmt",
  abschnitt: "sec-auftrieb",
  generate() {
    const k = pick(K2_KANDIDATEN()), { holz, rho, h, A } = k, V = A * h, m = (V * rho) / 1000;
    return {
      promptHtml: `Ein Brett aus ${holz} hat die Dichte ${num(rho)} g/cm³, ist ${h} cm dick und hat eine Grundfläche von ${num(A)} cm². Es schwimmt flach auf Wasser (1 g/cm³): Die Auftriebskraft ist dann genauso groß wie die Gewichtskraft. Wie tief taucht es ein? Wie viel Kilogramm darf man höchstens darauflegen, bis es ganz eingetaucht ist?`,
      felder: [feld("Eintauchtiefe", "cm", k2T(k), 0.0051), feld("höchste Zuladung", "kg", k2M(k), 0.0051)],
      tipps: ["Das verdrängte Wasser wiegt genauso viel wie das Brett.", "Ganz eingetaucht verdrängt das Brett so viel Wasser, wie es groß ist. Wie viel wiegt das? Ziehe die Masse des Bretts ab."],
      musterloesungHtml: `Das Brett wiegt ${num(V)} cm³ · ${num(rho)} g/cm³ = ${num(1000 * m)} g, es verdrängt also ${num(1000 * m)} cm³ Wasser.<br>Eintauchtiefe: ${num(1000 * m)} cm³ : ${num(A)} cm² = <strong>${num(h * rho)} cm</strong><br>Ganz eingetaucht: ${num(V)} cm³ Wasser wiegen ${num(V / 1000)} kg. Zuladung: ${num(V / 1000)} kg − ${num(m)} kg = <strong>${num(V / 1000 - m)} kg</strong><br>Probe: ${num(m)} kg + ${num(V / 1000 - m)} kg = ${num(V / 1000)} kg ✓`,
    };
  },
};

// ---------- K3: Warmes Fußbad ----------

const k3H = ({ M, T, Tk, Th }) => [(M * (T - Tk)) / (Th - Tk), [[(M * (Th - T)) / (Th - Tk) === (M * (T - Tk)) / (Th - Tk) ? NaN : (M * (Th - T)) / (Th - Tk), "Das ist die Menge des kalten Wassers."], [(M * T) / Th, "Auch das kalte Wasser hat schon eine Temperatur. Rechne mit den Unterschieden zum kalten Wasser."]]];
const k3K = ({ M, T, Tk, Th }) => [(M * (Th - T)) / (Th - Tk), [[(M * (Th - T)) / (Th - Tk) === (M * (T - Tk)) / (Th - Tk) ? NaN : (M * (T - Tk)) / (Th - Tk), "Das ist die Menge des heißen Wassers."]]];
const K3_KANDIDATEN = spaeter(() => sauber([["ein Fußbad", [5, 6, 8, 10]], ["eine Babywanne", [15, 20, 25]], ["ein Aquarium", [30, 40, 60]]].flatMap(([was, Ms]) => Ms.flatMap((M) => (was === "ein Aquarium" ? [24, 25, 26] : [36, 37, 38, 40]).flatMap((T) => [10, 12, 15, 16].flatMap((Tk) => [50, 55, 60, 65].map((Th) => ({ was, M, T, Tk, Th })))))).filter((k) => glatt(k3H(k)[0], 2)), (k) => [[...k3H(k), 0.1], [...k3K(k), 0.1]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Warmes Wasser mischen",
  abschnitt: "sec-mischen",
  generate() {
    const k = pick(K3_KANDIDATEN()), { was, M, T, Tk, Th } = k, H = k3H(k)[0], K = M - H;
    return {
      promptHtml: `Für ${was} braucht Michael ${M} kg Wasser von ${T} °C. Aus dem Hahn kommt kaltes Wasser von ${Tk} °C und heißes von ${Th} °C. Wie viel Kilogramm heißes und wie viel Kilogramm kaltes Wasser muss er mischen?`,
      felder: [feld("heißes Wasser", "kg", k3H(k), 0.0051), feld("kaltes Wasser", "kg", k3K(k), 0.0051)],
      tipps: [`Denke dir zuerst alle ${M} kg mit ${Tk} °C. Um wie viel °C müssen sie wärmer werden?`, `Jedes Kilogramm heißes Wasser bringt ${Th - Tk} °C Unterschied mit.`],
      musterloesungHtml: `Gebraucht: ${M} kg · (${T} °C − ${Tk} °C) = ${num(M * (T - Tk))} kg·°C; jedes Kilogramm heißes Wasser bringt ${Th} °C − ${Tk} °C = ${Th - Tk} °C<br>heiß: ${num(M * (T - Tk))} : ${Th - Tk} = <strong>${num(H)} kg</strong><br>kalt: ${M} kg − ${num(H)} kg = <strong>${num(K)} kg</strong><br>Probe: (${num(H)} · ${Th} + ${num(K)} · ${Tk}) : ${M} = ${num((H * Th + K * Tk) / M)} °C ✓`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
