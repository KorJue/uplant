// Die zwölf Übungsaufgaben zu „Speicherung und Umwandlung von Energie“ — drei je Stufe:
//   einfach   — Bewegungsenergie (1); Spannenergie mit cm und m (3); Masse eines Speichers (4)
//   mittel    — Geschwindigkeit nach einem Sprung (2); Auto mit km/h und kJ (1); Energiefluss einer Fahrt (5)
//   schwierig — Schlitten mit Reibung (2); Ball aus der Feder (3); Wärme gegen Höhe (4)
//   komplex   — Bremsweg bei anderer Geschwindigkeit (1 und 2); Wagen gegen Federpuffer (2 und 3); Reichweite (4 und 5)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, spaeter } from "./seite.js?v=1";
import { bruch, runde, G, C_WASSER, SPEICHER } from "./gemeinsam.js?v=1";

// Fehlerwerte liegen oft in ganz anderen Größenordnungen (1 J, aber 10.000 J bei vergessenem Umrechnen): Ein Fehlerwert gilt darum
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
const gl = (x, st) => `${zeichen(x, st)} <strong>${num(x, st)}`;    // die Einheit und </strong> folgen im Text

// ---------- E1: Bewegungsenergie ----------

const e1Fehler = ({ m, v }) => [
  [m * v * v, "Der Faktor ½ fehlt: E = ½ · m · v²."],
  [0.5 * m * v, "Die Geschwindigkeit steht im Quadrat: E = ½ · m · v²."],
  [m * G * v, "m · g · h ist die Lageenergie. Hier bewegt sich der Körper; gegeben ist seine Geschwindigkeit."],
];
const LAEUFER = [["Simone fährt Skateboard. Sie wiegt mit dem Board", "Sie", [48, 50, 52, 55, 60]], ["Michael fährt Rad. Er wiegt mit dem Rad", "Er", [70, 75, 80, 90, 95]], ["Petra läuft Schlittschuh. Sie wiegt mit den Schuhen", "Sie", [50, 54, 56, 58, 62]], ["Thomas fährt Inliner. Er wiegt mit der Ausrüstung", "Er", [60, 65, 70, 72, 80]]];
const E1_KANDIDATEN = spaeter(() => sauber(LAEUFER.flatMap((l) => l[2].flatMap((m) => [3, 4, 5, 6, 7, 8].map((v) => ({ l, m, v })))), (k) => [[0.5 * k.m * k.v * k.v, e1Fehler(k), 2]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Energie der Bewegung",
  abschnitt: "sec-mechanisch",
  generate() {
    const k = pick(E1_KANDIDATEN()), { l, m, v } = k, x = 0.5 * m * v * v;
    return {
      promptHtml: `${l[0]} ${m} kg. ${l[1]} ist ${v} m/s schnell. Wie groß ist die Bewegungsenergie in Joule?`,
      correct: x, tolerance: 0.51, hinweis: hinweisAus(e1Fehler(k), 0.51),
      tipps: ["E = ½ · m · v²", `Rechne zuerst v² = (${v} m/s)² = ${v * v} m²/s².`],
      musterloesungHtml: `E = ½ · m · v² = ½ · ${m} kg · (${v} m/s)² = <strong>${num(x)} J</strong>`,
    };
  },
};

// ---------- E2: Spannenergie ----------

const e2Fehler = ({ D, s }) => [
  [0.5 * D * s * s, "Der Spannweg gehört in Meter in die Formel, denn D steht in N/m: 1 cm = 0,01 m."],
  [(D * s * s) / 1e4, "Der Faktor ½ fehlt: Die Kraft wächst erst beim Spannen auf D · s."],
  [(0.5 * D * s) / 100, "Der Spannweg steht im Quadrat: E = ½ · D · s²."],
  [(D * s) / 100, "D · s ist die Kraft am Ende in Newton. Gefragt ist die Energie."],
];
const FEDERN = ["Die Feder eines Spielzeugkatapults", "Ein Gummiband an einer Schleuder", "Die Feder in einem Flipper", "Eine Feder im Physikraum"];
const E2_KANDIDATEN = spaeter(() => sauber(FEDERN.flatMap((f) => [100, 150, 200, 250, 300, 400, 500].flatMap((D) => [4, 5, 6, 8, 10, 12].map((s) => ({ f, D, s })))), (k) => [[(0.5 * k.D * k.s * k.s) / 1e4, e2Fehler(k), 0.02]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Eine gespannte Feder",
  abschnitt: "sec-spannenergie",
  generate() {
    const k = pick(E2_KANDIDATEN()), { f, D, s } = k, x = (0.5 * D * s * s) / 1e4;
    return {
      promptHtml: `${f} hat die Federkonstante ${D} N/m und wird um ${s} cm gespannt. Wie viel Joule speichert sie?`,
      correct: x, tolerance: 0.0051, hinweis: hinweisAus(e2Fehler(k), 0.0051),
      tipps: ["E = ½ · D · s²", `${s} cm = ${num(s / 100)} m`],
      musterloesungHtml: `s = ${s} cm = ${num(s / 100)} m<br>E = ½ · D · s² = ½ · ${D} N/m · (${num(s / 100)} m)² = <strong>${num(x)} J</strong>`,
    };
  },
};

// ---------- E3: Masse eines Speichers ----------

const e3Fehler = ({ E, sp }) => [
  [E * sp.e, "Teilen, nicht malnehmen: Jedes Kilogramm liefert einen Teil der Energie."],
  [sp.e / E, "Umgekehrt: Masse = Energie : Energie je Kilogramm."],
];
const ZWECKE = [["Für ein E-Bike", [0.4, 0.5, 0.6, 0.8]], ["Für ein kleines E-Auto", [24, 30, 36, 40, 48]], ["Für einen Heimspeicher im Keller", [6, 8, 10, 12, 16]], ["Für eine Berghütte ohne Stromanschluss", [2, 4, 5, 20]]];
const E3_KANDIDATEN = spaeter(() => sauber(ZWECKE.flatMap((z) => z[1].flatMap((E) => SPEICHER.filter((s) => ["blei", "lithium", "holz", "benzin"].includes(s.id)).filter((s) => (z[0] === "Für eine Berghütte ohne Stromanschluss" ? true : s.e < 1)).map((sp) => ({ z, E, sp })))).filter(({ E, sp }) => E / sp.e < 1500), (k) => [[k.E / k.sp.e, e3Fehler(k), 0.05]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Wie schwer ist der Speicher?",
  abschnitt: "sec-speicher",
  generate() {
    const k = pick(E3_KANDIDATEN()), { z, E, sp } = k, x = E / sp.e;
    return {
      promptHtml: `${z[0]} sollen ${num(E)} kWh gespeichert werden. Der Speicher: ${sp.name} mit ${num(sp.e)} kWh je Kilogramm. Wie viel Kilogramm braucht man? Runde auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(e3Fehler(k), 0.051),
      tipps: ["Energie = Masse · Energie je Kilogramm", "Stelle nach der Masse um: Du musst teilen."],
      musterloesungHtml: `m = ${bruch(`${num(E)} kWh`, `${num(sp.e)} kWh/kg`)} ${gl(x, 1)} kg</strong>`,
    };
  },
};

// ---------- M1: Geschwindigkeit aus der Höhe ----------

const m1Fehler = ({ h, m }) => [
  [2 * G * h, "Das ist v². Zieh noch die Quadratwurzel."],
  [Math.sqrt(G * h), "Unter der Wurzel fehlt die 2: v = √(2 · g · h)."],
  [G * h, "g · h ist noch keine Geschwindigkeit. Setze m · g · h = ½ · m · v² und löse nach v auf."],
  [3.6 * Math.sqrt(2 * G * h), "Gefragt ist in m/s, nicht in km/h."],
  [Math.sqrt(2 * m * G * h), "Die Masse fällt heraus: Sie steht auf beiden Seiten von m · g · h = ½ · m · v²."],
];
const STUERZE = [["Ein Blumentopf fällt von einem Balkon", [0.8, 1.5, 2.5], [4, 6, 8, 9, 11]], ["Caroline springt vom Sprungturm", [48, 52, 56], [3, 5, 7.5, 10]], ["Eine Kastanie fällt vom Baum", [0.02, 0.03], [4, 7, 9, 12]], ["Ein Dachziegel rutscht vom Dach und fällt", [3, 4], [6, 9, 12, 14]]];
const M1_KANDIDATEN = spaeter(() => sauber(STUERZE.flatMap((f) => f[1].flatMap((m) => f[2].map((h) => ({ f, m, h })))), (k) => [[Math.sqrt(2 * G * k.h), m1Fehler(k), 0.25]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie schnell unten?",
  abschnitt: "sec-konten",
  generate() {
    const k = pick(M1_KANDIDATEN()), { f, m, h } = k, x = Math.sqrt(2 * G * h);
    return {
      promptHtml: `${f[0]}, ${num(h)} m tief. Die Masse ist ${num(m)} kg, die Luft bremst kaum. Mit welcher Geschwindigkeit in m/s endet der Fall? Runde auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(m1Fehler(k), 0.051),
      tipps: ["Die Lageenergie oben ist die Bewegungsenergie unten: m · g · h = ½ · m · v².", "Die Masse kannst du auf beiden Seiten streichen."],
      musterloesungHtml: `m · g · h = ½ · m · v², also v = √(2 · g · h)<br>v = √(2 · 9,81 · ${num(h)}) m/s = √(${num(2 * G * h)}) m/s ${gl(x, 1)} m/s</strong> (Die Masse braucht man nicht.)`,
    };
  },
};

// ---------- M2: Auto ----------

const m2Fehler = ({ m, v }) => {
  const E = (0.5 * m * (v / 3.6) ** 2) / 1000;
  return [
    [(0.5 * m * v * v) / 1000, "Rechne die Geschwindigkeit erst um: 1 m/s = 3,6 km/h."],
    [E * 1000, "Das sind Joule. Gefragt ist in Kilojoule: 1 kJ = 1000 J."],
    [2 * E, "Der Faktor ½ fehlt: E = ½ · m · v²."],
    [(0.5 * m * (v * 3.6) ** 2) / 1000, "Von km/h zu m/s wird geteilt: 36 km/h = 10 m/s."],
  ];
};
const WAGEN = [["Ein Kleinwagen", [900, 1000, 1100]], ["Ein E-Auto", [1600, 1800, 2000]], ["Ein Lieferwagen", [2500, 3000, 3500]], ["Ein Motorrad samt Fahrerin", [250, 280, 300]]];
const M2_KANDIDATEN = spaeter(() => sauber(WAGEN.flatMap((w) => w[1].flatMap((m) => [36, 54, 72, 90, 108].map((v) => ({ w, m, v })))), (k) => [[(0.5 * k.m * (k.v / 3.6) ** 2) / 1000, m2Fehler(k), 1]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Energie im Straßenverkehr",
  abschnitt: "sec-mechanisch",
  generate() {
    const k = pick(M2_KANDIDATEN()), { w, m, v } = k, x = (0.5 * m * (v / 3.6) ** 2) / 1000;
    return {
      promptHtml: `${w[0]} mit ${num(m)} kg fährt ${v} km/h. Wie groß ist die Bewegungsenergie in Kilojoule?`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(m2Fehler(k), 0.051),
      tipps: [`${v} km/h = ${v} : 3,6 m/s`, "E = ½ · m · v² gibt Joule; 1000 J = 1 kJ."],
      musterloesungHtml: `v = ${v} : 3,6 m/s = ${num(v / 3.6)} m/s<br>E = ½ · ${num(m)} kg · (${num(v / 3.6)} m/s)² = ${num(x * 1000)} J = <strong>${num(x)} kJ</strong>`,
    };
  },
};

// ---------- M3: Energiefluss ----------

const m3A = ({ E, a, b }) => [(E * (100 - a - b)) / 100, [
  [(E * (100 - a)) / 100, `Auch die ${b} % kommen nicht an den Rädern an.`],
  [(E * (a + b)) / 100, "Das ist die Energie, die vor den Rädern an die Umgebung geht. Gefragt ist der Rest."],
  [100 - a - b, "Das ist der Anteil in Prozent. Gefragt sind Kilowattstunden."],
]];
const m3B = ({ E, a, b }) => [E, [
  [(E * (a + b)) / 100, "Auch die Energie an den Rädern wird unterwegs zu innerer Energie: durch Luft, Reifen und Bremsen."],
  [(E * (100 - a - b)) / 100, "Das ist nur die Energie von den Rädern. Dazu kommt, was schon vorher an die Umgebung ging."],
  [0, "Verschwinden kann die Energie nicht. Überlege, was unterwegs wärmer geworden ist."],
]];
const FAHRTEN = [
  { text: "Ein Benzinauto", E: [55, 60, 65, 70, 80], a: [65, 70], aText: "mit Abgas und Kühler", b: [5, 10], bText: "im Getriebe" },
  { text: "Ein Dieseltransporter", E: [90, 100, 110, 120], a: [60, 62], aText: "mit Abgas und Kühler", b: [5, 8], bText: "im Getriebe" },
  { text: "Ein E-Auto", E: [16, 18, 20, 24, 25], a: [10, 12], aText: "beim Laden und im Akku", b: [15, 18], bText: "in Motor und Getriebe" },
];
const M3_KANDIDATEN = spaeter(() => sauber(FAHRTEN.flatMap((f) => f.E.flatMap((E) => f.a.flatMap((a) => f.b.map((b) => ({ f, E, a, b }))))), (k) => [[...m3A(k), 0.3], [...m3B(k), 0.3]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Wo bleibt die Energie?",
  abschnitt: "sec-verbrauch",
  generate() {
    const k = pick(M3_KANDIDATEN()), { f, E, a, b } = k, rad = m3A(k)[0];
    return {
      promptHtml: `${f.text} setzt auf 100 km ${E} kWh um. ${a} % davon gehen ${f.aText} an die Umgebung, ${b} % ${f.bText}. Wie viel Kilowattstunden kommen an den Rädern an? Und wie viel innere Energie hat die Umgebung nach der ganzen Fahrt dazubekommen, wenn das Auto wieder steht?`,
      felder: [feld("an den Rädern", "kWh", m3A(k), 0.051), feld("in der Umgebung", "kWh", m3B(k), 0.051)],
      tipps: ["An den Rädern kommt an, was von 100 % übrig bleibt.", "Energieerhaltung: Am Ende steckt nichts mehr im Auto, das wieder steht."],
      musterloesungHtml: `Anteil an den Rädern: 100 % − ${a} % − ${b} % = ${100 - a - b} %<br>${num((100 - a - b) / 100)} · ${E} kWh = <strong>${num(rad)} kWh</strong><br>Auch diese Energie wird durch Luft, Reifen und Bremsen zu innerer Energie. Insgesamt: <strong>${E} kWh</strong> — so viel, wie eingesetzt wurde.`,
    };
  },
};

// ---------- S1: Schlitten mit Reibung ----------

const s1Rest = ({ m, h, FR, s }) => m * G * h - FR * s;
const s1Fehler = (k) => {
  const { m, h, FR, s } = k;
  return [
    [Math.sqrt(2 * G * h), "Die Reibung fehlt: F_R · s ist zu innerer Energie geworden."],
    [Math.sqrt((2 * (m * G * h + FR * s)) / m), "Die Reibung nimmt Energie weg: abziehen, nicht dazuzählen."],
    [Math.sqrt(s1Rest(k) / m), "Aus E = ½ · m · v² folgt v = √(2 · E : m); die 2 fehlt."],
    [(2 * s1Rest(k)) / m, "Das ist v². Zieh noch die Quadratwurzel."],
  ];
};
const RUTSCHER = [["Johannes rutscht mit dem Schlitten", [50, 60, 70], [20, 30, 40]], ["Petra fährt mit dem Snowboard", [55, 60, 65], [15, 25, 35]], ["Ein Wagen der Sommerrodelbahn rollt", [80, 90, 100], [40, 50, 60]]];
const S1_KANDIDATEN = spaeter(() => sauber(RUTSCHER.flatMap((f) => f[1].flatMap((m) => f[2].flatMap((FR) => [[5, 40], [8, 50], [10, 60], [12, 80], [15, 100]].map(([h, s]) => ({ f, m, FR, h, s }))))).filter((k) => s1Rest(k) > 0.3 * k.m * G * k.h), (k) => [[Math.sqrt((2 * s1Rest(k)) / k.m), s1Fehler(k), 0.25]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Den Hang hinab",
  abschnitt: "sec-konten",
  generate() {
    const k = pick(S1_KANDIDATEN()), { f, m, h, FR, s } = k, E0 = m * G * h, R = s1Rest(k), x = Math.sqrt((2 * R) / m);
    return {
      promptHtml: `${f[0]} aus dem Stand einen ${s} m langen Hang hinab, der Höhenunterschied ist ${h} m. Zusammen sind es ${m} kg. Die Reibungskraft beträgt ${FR} N. Wie groß ist die Geschwindigkeit unten in m/s? Runde auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051, hinweis: hinweisAus(s1Fehler(k), 0.051),
      tipps: ["Stelle die Konten auf: Lageenergie oben = Bewegungsenergie unten + innere Energie.", "Die innere Energie ist F_R · s mit der Länge des Hangs, nicht mit der Höhe.", "v = √(2 · E : m)"],
      musterloesungHtml: `Oben: m · g · h = ${m} kg · 9,81 N/kg · ${h} m = ${num(E0)} J<br>innere Energie: F<sub>R</sub> · s = ${FR} N · ${s} m = ${num(FR * s)} J<br>Bewegungsenergie: ${num(E0)} J − ${num(FR * s)} J = ${num(R)} J<br>v = √(2 · ${num(R)} J : ${m} kg) ${gl(x, 1)} m/s</strong>`,
    };
  },
};

// ---------- S2: Ball aus der Feder ----------

const s2Hoehe = ({ D, s, m }) => (0.5 * D * (s / 100) ** 2) / ((m / 1000) * G);
const s2Fehler = (k) => {
  const x = s2Hoehe(k);
  return [
    [2 * x, "Der Faktor ½ in der Spannenergie fehlt: E = ½ · D · s²."],
    [x / 1000, "Die Masse gehört in Kilogramm in die Formel: 1000 g = 1 kg."],
    [x * G, "Die Gewichtskraft ist m · g. Teile auch durch 9,81 N/kg."],
    [x * 1e4, "Der Spannweg gehört in Meter in die Formel: 1 cm = 0,01 m."],
  ];
};
const GESCHOSSE = [["einen Tischtennisball mit Sand darin", [10, 15, 20]], ["eine Holzkugel", [25, 40, 50]], ["einen Gummiball", [40, 60, 80]], ["eine Glasmurmel", [5, 8, 10]]];
const S2_KANDIDATEN = spaeter(() => sauber(GESCHOSSE.flatMap((g) => g[1].flatMap((m) => [100, 150, 200, 250, 300].flatMap((D) => [4, 5, 6, 8, 10].map((s) => ({ g, m, D, s }))))).filter((k) => s2Hoehe(k) > 0.8 && s2Hoehe(k) < 12), (k) => [[s2Hoehe(k), s2Fehler(k), 0.05]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Senkrecht hoch",
  abschnitt: "sec-spannenergie",
  generate() {
    const k = pick(S2_KANDIDATEN()), { g, m, D, s } = k, E = 0.5 * D * (s / 100) ** 2, x = s2Hoehe(k);
    return {
      promptHtml: `Eine Feder mit D = ${D} N/m wird um ${s} cm gespannt und schießt ${g[0]} (${m} g) senkrecht hoch. Reibung gibt es kaum. Wie hoch über der Startstelle ist der höchste Punkt in Metern? Runde auf zwei Stellen nach dem Komma.`,
      correct: x, tolerance: 0.0051 + 0.002 * x, hinweis: hinweisAus(s2Fehler(k), 0.0051 + 0.002 * x),
      tipps: ["Am höchsten Punkt ist aus der Spannenergie ganz Lageenergie geworden.", `½ · D · s² = m · g · h mit s = ${num(s / 100)} m und m = ${num(m / 1000)} kg`],
      musterloesungHtml: `E = ½ · ${D} N/m · (${num(s / 100)} m)² = ${num(E)} J<br>h = ${bruch("E", "m · g")} = ${bruch(`${num(E)} J`, `${num(m / 1000)} kg · 9,81 N/kg`)} ${gl(x, 2)} m</strong>`,
    };
  },
};

// ---------- S3: Wärme gegen Höhe ----------

const s3Fehler = (k) => {
  const { l, dT, M } = k, x = (C_WASSER * 1000 * l * dT) / (M * G);
  return [
    [x / 1000, "c steht in Kilojoule: Rechne die Energie in Joule um, bevor du durch die Gewichtskraft teilst."],
    [x * G, "Teile durch die Gewichtskraft m · g, nicht nur durch die Masse."],
    [1 / x, "Umgekehrt: h = E : (m · g)."],
  ];
};
const LASTEN = [["ein Klavier", 250], ["ein Pferd", 500], ["einen Kleinwagen", 1000], ["einen Lieferwagen", 3000], ["eine Kuh", 700], ["einen Elefanten", 4000]];
const S3_KANDIDATEN = spaeter(() => sauber(LASTEN.flatMap(([last, M]) => [["Tee", 1, 80], ["Nudelwasser", 3, 85], ["Suppe", 2, 70], ["eine Wärmflasche", 2, 50], ["eine Dusche", 50, 30], ["ein Vollbad", 150, 25]].map(([wofuer, l, dT]) => ({ last, M, wofuer, l, dT }))), (k) => [[(C_WASSER * 1000 * k.l * k.dT) / (k.M * G), s3Fehler(k), 0.1]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wärme oder Höhe?",
  abschnitt: "sec-speicher",
  generate() {
    const k = pick(S3_KANDIDATEN()), { last, M, wofuer, l, dT } = k, E = C_WASSER * l * dT, x = (E * 1000) / (M * G);
    return {
      promptHtml: `Für ${wofuer} werden ${l} kg Wasser um ${dT} K erwärmt (c = 4,19 kJ/(kg·K)). Wie hoch könnte man mit derselben Energie ${last} mit ${num(M)} kg heben, wenn nichts verloren ginge? Gib Meter an, gerundet auf eine Stelle nach dem Komma.`,
      correct: x, tolerance: 0.051 + 0.001 * x, hinweis: hinweisAus(s3Fehler(k), 0.051 + 0.001 * x),
      tipps: ["Zuerst die Energie für das Wasser: E = c · m · ΔT.", "Rechne sie in Joule um und setze sie gleich m · g · h mit der Masse der Last."],
      musterloesungHtml: `E = 4,19 kJ/(kg·K) · ${l} kg · ${dT} K = ${num(E)} kJ = ${num(E * 1000)} J<br>h = ${bruch("E", "m · g")} = ${bruch(`${num(E * 1000)} J`, `${num(M)} kg · 9,81 N/kg`)} ${gl(x, 1)} m</strong>`,
    };
  },
};

// ---------- K1: Bremsweg ----------

const k1A = ({ m, v1, s1 }) => {
  const F = (0.5 * m * (v1 / 3.6) ** 2) / s1;
  return [F, [
    [2 * F, "Der Faktor ½ fehlt: E = ½ · m · v²."],
    [F * 3.6 ** 2, "Rechne die Geschwindigkeit erst in m/s um."],
    [F * s1, "Das ist die Energie. Teile sie durch den Bremsweg: F = E : s."],
    [m * G, "Das ist die Gewichtskraft. Gefragt ist die Kraft, die die Bewegungsenergie auf dem Bremsweg aufnimmt."],
  ]];
};
const k1B = ({ v1, v2, s1 }) => [s1 * (v2 / v1) ** 2, [
  [(s1 * v2) / v1, "Der Bremsweg wächst mit dem Quadrat der Geschwindigkeit, denn v steht im Quadrat."],
  [s1, "Bei gleicher Bremskraft braucht mehr Energie auch mehr Weg."],
  [s1 / (v2 / v1) ** 2, "Umgekehrt: Bei höherer Geschwindigkeit wird der Bremsweg länger."],
]];
const K1_KANDIDATEN = spaeter(() => sauber([["Ein Kleinwagen", 1000], ["Ein Lieferwagen", 3000], ["Ein E-Auto", 1800], ["Ein Motorrad mit Fahrer", 300]].flatMap(([wer, m]) => [[36, 72, 8], [36, 108, 8], [36, 90, 10], [54, 108, 15], [54, 108, 18], [54, 81, 16], [36, 72, 10], [36, 54, 8]].map(([v1, v2, s1]) => ({ wer, m, v1, v2, s1 }))), (k) => [[...k1A(k), 5], [...k1B(k), 0.3]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Bremsen vor dem Zebrastreifen",
  abschnitt: ["sec-mechanisch", "sec-konten"],
  generate() {
    const k = pick(K1_KANDIDATEN()), { wer, m, v1, v2, s1 } = k, [F] = k1A(k), [s2] = k1B(k), E1 = F * s1;
    return {
      promptHtml: `${wer} (${num(m)} kg) kommt aus ${v1} km/h nach ${s1} m zum Stehen. Wie groß ist die Bremskraft in Newton? Und wie lang wäre der Bremsweg mit derselben Kraft aus ${v2} km/h in Metern?`,
      felder: [feld("Bremskraft", "N", k1A(k), 0.51 + 0.001 * F), feld("Bremsweg", "m", k1B(k), 0.051)],
      tipps: ["Die Bremskraft bringt die ganze Bewegungsenergie auf das Konto innere Energie: F · s = ½ · m · v².", `${v1} km/h = ${num(v1 / 3.6)} m/s`, "Für den zweiten Teil genügt ein Vergleich: Wievielmal so schnell, also wievielmal so viel Energie?"],
      musterloesungHtml: `${v1} km/h = ${num(v1 / 3.6)} m/s; E = ½ · ${num(m)} kg · (${num(v1 / 3.6)} m/s)² = ${num(E1)} J<br>F = E : s = ${num(E1)} J : ${s1} m ${gl(F, 0)} N</strong><br>${v2} km/h ist ${num(v2 / v1)}-mal so schnell, also ${num((v2 / v1) ** 2)}-mal so viel Energie und Weg: ${num((v2 / v1) ** 2)} · ${s1} m = <strong>${num(s2)} m</strong><br>Probe: ½ · ${num(m)} kg · (${num(v2 / 3.6)} m/s)² = ${num(0.5 * m * (v2 / 3.6) ** 2)} J, und geteilt durch ${num(s2)} m gibt das wieder ${num(F, 0)} N.`,
    };
  },
};

// ---------- K2: Federpuffer ----------

const k2A = ({ m, h, FR, s }) => [m * G * h - FR * s, [
  [m * G * h, "Die Reibung fehlt: F_R · s ist unterwegs zu innerer Energie geworden."],
  [m * G * h + FR * s, "Die Reibung nimmt Energie weg: abziehen, nicht dazuzählen."],
  [m * h - FR * s, "Die Lageenergie ist m · g · h; der Faktor 9,81 N/kg fehlt."],
]];
const k2B = (k) => {
  const x = 100 * Math.sqrt((2 * k2A(k)[0]) / k.D);
  return [x, [
    [x / 100, "Gefragt ist in Zentimetern: 1 m = 100 cm."],
    [x / Math.SQRT2, "Aus E = ½ · D · s² folgt s = √(2 · E : D); die 2 fehlt."],
    [x * x / 100, "Das ist s² statt s. Zieh noch die Quadratwurzel."],
  ]];
};
const K2_KANDIDATEN = spaeter(() => sauber([["Ein Einkaufswagen", 20], ["Ein Versuchswagen", 2], ["Ein Gepäckwagen", 40], ["Ein Modellwagen", 1]].flatMap(([wer, m]) => [[0.5, 5], [0.8, 6], [1, 8], [1.2, 10]].flatMap(([h, s]) => [0.02, 0.03, 0.05].flatMap((r) => [50, 100, 200, 400].map((d) => ({ wer, m, h, s, FR: runde(r * m * 10, 1), D: d * m }))))).filter((k) => k2A(k)[0] > 0.35 * k.m * G * k.h), (k) => [[...k2A(k), 0.3], [...k2B(k), 1]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Gegen den Federpuffer",
  abschnitt: ["sec-konten", "sec-spannenergie"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { wer, m, h, s, FR, D } = k, [E] = k2A(k), [x] = k2B(k);
    return {
      promptHtml: `${wer} (${m} kg) rollt aus dem Stand eine ${s} m lange Rampe hinab, der Höhenunterschied ist ${num(h)} m. Die Reibungskraft beträgt ${num(FR)} N. Unten fährt der Wagen gegen eine Feder mit D = ${num(D)} N/m. Wie viel Energie kommt unten an (in Joule, eine Stelle nach dem Komma)? Und um wie viel Zentimeter wird die Feder zusammengedrückt (eine Stelle nach dem Komma)?`,
      felder: [feld("Energie unten", "J", k2A(k), 0.051 + 0.001 * E), feld("Spannweg", "cm", k2B(k), 0.051 + 0.002 * x)],
      tipps: ["Unten ankommen kann nur, was von der Lageenergie nach der Reibung übrig ist.", "Wenn der Wagen steht, steckt alles in der Feder: E = ½ · D · s², also s = √(2 · E : D)."],
      musterloesungHtml: `Lageenergie: ${m} kg · 9,81 N/kg · ${num(h)} m = ${num(m * G * h)} J; innere Energie: ${num(FR)} N · ${s} m = ${num(FR * s)} J<br>unten: ${num(m * G * h)} J − ${num(FR * s)} J ${gl(E, 1)} J</strong><br>s = √(2 · ${num(E)} J : ${num(D)} N/m) ${zeichen(x / 100, 4)} ${num(x / 100, 4)} m ${gl(x, 1)} cm</strong><br>Probe: ½ · ${num(D)} N/m · (${num(x / 100, 4)} m)² ≈ ${num(0.5 * D * (x / 100) ** 2, 1)} J`,
    };
  },
};

// ---------- K3: Reichweite ----------

const k3A = ({ M, c }) => [(M * 0.2 * 100) / c, [
  [(M * 100) / c, "Die Masse ist noch keine Energie: Multipliziere erst mit 0,2 kWh je Kilogramm."],
  [(M * 0.2) / c, "Der Verbrauch gilt für 100 km. Es fehlt noch der Faktor 100."],
  [M * 0.2, "Das ist die Energie im Akku in kWh. Gefragt ist die Reichweite."],
]];
const k3B = (k) => {
  const R = k3A(k)[0], x = (R * k.cb) / 100 / 12;
  return [x, [
    [(R * k.cb) / 100, "Das sind Kilowattstunden. Teile noch durch 12 kWh je Kilogramm."],
    [(R * k.c) / 100 / 12, "Das Benzinauto braucht mehr Energie für 100 km als das E-Auto."],
    [((R * k.cb) / 100) * 12, "Teilen, nicht malnehmen: In jedem Kilogramm Benzin stecken 12 kWh."],
  ]];
};
const K3_KANDIDATEN = spaeter(() => sauber([200, 240, 250, 300, 350, 400].flatMap((M) => [15, 16, 18, 20, 25].flatMap((c) => [54, 60, 66, 72].map((cb) => ({ M, c, cb })))).filter((k) => Number.isInteger(runde(k3A(k)[0], 6))), (k) => [[...k3A(k), 2], [...k3B(k), 0.2]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Akku oder Tank?",
  abschnitt: ["sec-speicher", "sec-verbrauch"],
  generate() {
    const k = pick(K3_KANDIDATEN()), { M, c, cb } = k, [R] = k3A(k), [x] = k3B(k), E = M * 0.2;
    return {
      promptHtml: `Der Akku eines E-Autos enthält ${M} kg Zellen mit 0,2 kWh je Kilogramm. Das Auto braucht ${c} kWh für 100 km. Wie weit kommt es (in km)? Ein ähnliches Benzinauto braucht ${cb} kWh für 100 km. Wie viel Kilogramm Benzin (12 kWh je Kilogramm) braucht es für dieselbe Strecke (eine Stelle nach dem Komma)?`,
      felder: [feld("Reichweite", "km", k3A(k), 0.51), feld("Benzin", "kg", k3B(k), 0.051)],
      tipps: ["Zuerst die Energie im Akku: Masse · Energie je Kilogramm.", "Reichweite = Energie : Verbrauch · 100 km", "Beim Benzinauto geht es rückwärts: Strecke → Energie → Masse."],
      musterloesungHtml: `Akku: ${M} kg · 0,2 kWh/kg = ${num(E)} kWh<br>Reichweite: ${num(E)} kWh : ${c} kWh · 100 km = <strong>${num(R)} km</strong><br>Benzinauto: ${num(R)} km : 100 km · ${cb} kWh = ${num((R * cb) / 100)} kWh, also ${num((R * cb) / 100)} kWh : 12 kWh/kg ${gl(x, 1)} kg</strong><br>Der Speicher ist viel leichter, aber das Benzinauto braucht ${num(cb / c, 1)}-mal so viel Energie.`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
