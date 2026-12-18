// Die acht Übungsaufgaben zu „Induktion und Elektromagnetismus“ — zwei je Stufe:
//   einfach   — gleich starkes Feld mit anderer Windungszahl (1); Spannung am Transformator (3)
//   mittel    — Frequenz und Periodendauer aus Umdrehungen je Minute (4); Richtungswechsel einer Wechselspannung (4)
//   schwierig — Windungszahl der Sekundärspule, mit Probe (3); Induktionsspannung bei anderer Spule und Geschwindigkeit (2)
//   komplex   — Generator und Transformator hintereinander (3 und 4); Stromstärke und Energie am Transformator (3, W = U · I · t)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch } from "./gemeinsam.js?v=1";

const TOL = 0.0051;
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
// Für Aufgaben mit zwei Feldern: Nur innerhalb eines Feldes müssen Lösung und Fehlerwerte verschieden sein — dort
// entscheidet die Zahl über den Hinweis. Gefiltert wird vorher, gezogen aus dem Rest.
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > eps));
}

// ---------- E1: Gleich starkes Feld ----------

function e1Fehler({ na, ia, nb }) {
  return [
    [(nb * ia) / na, "Umgekehrt: Mehr Windungen brauchen weniger Strom. Gleich stark heißt gleiches N · I."],
    [ia, "Mit derselben Stromstärke ist die Spule mit anderer Windungszahl nicht gleich stark — es kommt auf N · I an."],
    [na * ia, `Das ist N · I der ersten Spule (${na} · ${num(ia, 1)} A). Teile noch durch die Windungszahl der zweiten.`],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const N = [100, 200, 300, 400, 500, 600, 800, 1000, 1200], I = [0.5, 1, 1.5, 2, 2.5, 3, 4], l = [];
  for (const na of N) for (const ia of I) for (const nb of N) if (nb !== na && glatt((na * ia) / nb, 2)) l.push({ na, ia, nb });
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Gleich starke Elektromagnete",
  abschnitt: "sec-magnetfeld",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon((k.na * k.ia) / k.nb, e1Fehler(k)), 0.02);
    const { na, ia, nb } = k, ib = (na * ia) / nb;
    return {
      promptHtml: `Eine Spule mit ${na} Windungen führt ${num(ia, 1)} A. Eine gleich lange Spule ohne Eisenkern hat ${nb} Windungen. Welche Stromstärke (in A) braucht sie für ein gleich starkes Magnetfeld?`,
      correct: r2(ib), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(k)),
      tipps: ["Die Stärke des Feldes hängt von N · I ab.", `Rechne N · I der ersten Spule aus und teile durch ${nb}.`],
      musterloesungHtml: `N · I = ${na} · ${num(ia, 1)} A = ${num(na * ia, 1)} A<br>I = ${bruch(num(na * ia, 1) + " A", nb)} = <strong>${zwei(ib)} A</strong>`,
    };
  },
};

// ---------- E2: Spannung am Transformator ----------

function e2Fehler({ u1, n1, n2 }) {
  return [
    [(u1 * n1) / n2, "Das Verhältnis ist umgedreht: U₂ : U₁ = N₂ : N₁ — die Seite mit mehr Windungen hat die größere Spannung."],
    [u1, "Ein Transformator mit verschiedenen Windungszahlen ändert die Spannung: U₂ = U₁ · N₂ : N₁."],
    [n2 / n1, "Das ist nur das Verhältnis N₂ : N₁. Nimm es noch mit U₁ mal."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const u1 of [230, 12, 24]) for (const n1 of [100, 200, 250, 500, 600, 1000, 1150, 1200, 2300]) for (const n2 of [20, 50, 60, 100, 120, 250, 300, 500, 600, 1000, 2000, 4600])
    if (n1 !== n2 && glatt((u1 * n2) / n1, 2)) l.push({ u1, n1, n2 });
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Welche Spannung liefert der Transformator?",
  abschnitt: "sec-transformator",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon((k.u1 * k.n2) / k.n1, e2Fehler(k)), 0.02);
    const { u1, n1, n2 } = k, u2 = (u1 * n2) / n1;
    return {
      promptHtml: `Ein Transformator hat ${n1} Windungen auf der Primärspule und ${n2} auf der Sekundärspule. An der Primärspule liegen ${u1} V Wechselspannung. Welche Spannung (in V) liefert die Sekundärspule?`,
      correct: r2(u2), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(k)),
      tipps: ["Die Spannungen stehen im Verhältnis der Windungszahlen.", "U₂ = U₁ · N₂ : N₁"],
      musterloesungHtml: `U<sub>2</sub> = U<sub>1</sub> · ${bruch("N<sub>2</sub>", "N<sub>1</sub>")} = ${u1} V · ${bruch(n2, n1)} = <strong>${zwei(u2)} V</strong>`,
    };
  },
};

// ---------- M1: Frequenz und Periodendauer ----------

const M1_DREHZAHL = [600, 750, 1200, 1500, 2400, 3000, 4800, 6000, 7500, 12000];
function m1Fehler({ n }) {
  const f = n / 60;
  return {
    f: [[n, "Das sind die Umdrehungen in einer Minute. f zählt je Sekunde: durch 60 teilen."], [n / 3600, "Eine Minute hat 60 s, nicht 3600 s."], [60 / n, "Das ist die Zeit für eine Umdrehung in Sekunden — gefragt ist die Frequenz f, die Zahl der Umdrehungen je Sekunde."]],
    T: [[1 / f, "Das ist T in Sekunden. Gefragt ist ms: 1 s = 1000 ms."], [1000 / n, "Mit den Umdrehungen je Minute gerechnet statt mit f: Rechne erst f in Hz aus."], [f, "f und T sind nicht dasselbe: T = 1 : f."]],
  };
}
const M1_KANDIDATEN = M1_DREHZAHL.map((n) => ({ n })).filter((k) => {
  const f = k.n / 60, F = m1Fehler(k);
  return glatt(f, 2) && glatt(1000 / f, 2) && verschieden([f, ...F.f.map((x) => x[0])], 0.02) && verschieden([1000 / f, ...F.T.map((x) => x[0])], 0.02);
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Frequenz und Periodendauer",
  abschnitt: "sec-generator",
  generate() {
    const k = pick(M1_KANDIDATEN), { n } = k, f = n / 60, T = 1000 / f, F = m1Fehler(k);
    return {
      promptHtml: `Die Spule eines Generators dreht sich ${n}-mal in einer Minute. Welche Frequenz f (in Hz) hat die Wechselspannung, und wie lange dauert eine Periode T (in ms)?`,
      felder: [
        { name: "Frequenz f in Hz", soll: f, toleranz: TOL, platzhalter: "f", hinweis: hinweisAus(F.f) },
        { name: "Periodendauer T in ms", soll: T, toleranz: TOL, platzhalter: "T", hinweis: hinweisAus(F.T) },
      ],
      tipps: ["Eine Umdrehung ist eine Periode. f ist die Zahl der Umdrehungen je Sekunde; eine Minute hat 60 s.", "T = 1 : f, und 1 s = 1000 ms."],
      musterloesungHtml: `f = ${bruch(n, "60 s")} = <strong>${zwei(f)} Hz</strong><br>T = ${bruch("1", "f")} = ${bruch("1", zwei(f) + " Hz")} = ${num(1 / f, 5)} s = <strong>${zwei(T)} ms</strong>`,
    };
  },
};

// ---------- M2: Richtungswechsel ----------

const M2_T = [2, 4, 5, 10, 20, 25, 40, 50];   // Periodendauer in ms
const M2_DAUER = [1, 2, 3, 4, 5, 6, 10, 0.5];   // Zeit in s
function m2Fehler({ T, t }) {
  const f = 1000 / T;
  return [
    [f * t, "Das ist die Zahl der Perioden. In jeder Periode wechselt die Spannung zweimal die Richtung — einmal von + nach −, einmal zurück."],
    [(2 * t) / T, `Die Einheiten passen nicht zusammen: T = ${T} ms = ${num(T / 1000, 3)} s.`],
    [(f * t) / 2, "Halbiert statt verdoppelt: In jeder Periode gibt es zwei Richtungswechsel."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const T of M2_T) for (const t of M2_DAUER) if (glatt((2000 * t) / T, 0)) l.push({ T, t });
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Wie oft wechselt die Richtung?",
  abschnitt: "sec-generator",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon((2000 * k.t) / k.T, m2Fehler(k)), 0.4);
    const { T, t } = k, f = 1000 / T, w = 2 * f * t;
    return {
      promptHtml: `Eine Wechselspannung hat die Periodendauer T = ${T} ms. Wie oft wechselt sie in ${num(t, 1)} s die Richtung?`,
      correct: w, tolerance: 0.01,
      hinweis: hinweisAus(m2Fehler(k), 0.01),
      tipps: ["Rechne zuerst die Frequenz aus: f = 1 : T, mit T in Sekunden.", "In jeder Periode wechselt die Richtung zweimal."],
      musterloesungHtml: `f = ${bruch("1", "T")} = ${bruch("1", num(T / 1000, 3) + " s")} = ${num(f, 1)} Hz: ${num(f, 1)} Perioden je Sekunde<br>in ${num(t, 1)} s: ${num(f * t, 1)} Perioden, je 2 Wechsel: <strong>${num(w, 0)} Richtungswechsel</strong>`,
    };
  },
};

// ---------- S1: Windungszahl der Sekundärspule (Umkehraufgabe, mit Probe) ----------

const S1_GERAETE = [[5, "ein Handy-Ladegerät"], [6, "eine Klingelanlage"], [12, "eine Halogenlampe"], [24, "eine Modelleisenbahn"], [9, "ein Radio"], [46, "ein Schweißgerät"]];
function s1Fehler({ u2, n1 }) {
  return [
    [(n1 * 230) / u2, "Das Verhältnis ist umgedreht: N₂ : N₁ = U₂ : U₁ — weniger Spannung heißt weniger Windungen."],
    [n1 * u2, "Durch die Primärspannung teilen: N₂ = N₁ · U₂ : U₁."],
    [n1, "Mit gleich vielen Windungen bliebe die Spannung gleich, 230 V."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [u2, was] of S1_GERAETE) for (const n1 of [460, 920, 1150, 1380, 2300, 3450, 4600]) if (glatt((n1 * u2) / 230, 0)) l.push({ u2, was, n1 });
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie viele Windungen braucht die Sekundärspule?",
  abschnitt: "sec-transformator",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon((k.n1 * k.u2) / 230, s1Fehler(k)), 0.4);
    const { u2, was, n1 } = k, n2 = (n1 * u2) / 230;
    return {
      promptHtml: `Ein Transformator soll aus der Netzspannung 230 V die ${u2} V für ${was} machen. Seine Primärspule hat ${n1} Windungen. Wie viele Windungen braucht die Sekundärspule?`,
      correct: n2, tolerance: 0.01,
      hinweis: hinweisAus(s1Fehler(k), 0.01),
      tipps: ["N₂ : N₁ = U₂ : U₁ — stell nach N₂ um.", "N₂ = N₁ · U₂ : U₁"],
      musterloesungHtml: `N<sub>2</sub> = N<sub>1</sub> · ${bruch("U<sub>2</sub>", "U<sub>1</sub>")} = ${n1} · ${bruch(u2 + " V", "230 V")} = <strong>${num(n2, 0)} Windungen</strong><br>Probe: U<sub>2</sub> = 230 V · ${bruch(num(n2, 0), n1)} = ${num((230 * n2) / n1, 2)} V ✓`,
    };
  },
};

// ---------- S2: Induktionsspannung bei anderer Spule und Geschwindigkeit ----------

function s2Fehler({ u1, n1, v1, n2, v2 }) {
  return [
    [(u1 * n2) / n1, "Die Geschwindigkeit ist auch anders: Der Höchstwert wächst mit N und mit v."],
    [(u1 * v2) / v1, "Die Windungszahl ist auch anders: Der Höchstwert wächst mit N und mit v."],
    [(u1 * n2 * v1) / (n1 * v2), "Schneller heißt nicht kleiner: Der Spannungsstoß wird kürzer, aber höher — der Höchstwert wächst mit v."],
    [(u1 * n1 * v1) / (n2 * v2), "Beide Verhältnisse sind umgedreht: Mehr Windungen und mehr Geschwindigkeit geben mehr Spannung."],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [], N = [200, 300, 400, 600, 800, 1200], V = [0.5, 1, 1.5, 2, 3];
  for (const u1 of [0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2]) for (const n1 of N) for (const n2 of N) for (const v1 of V) for (const v2 of V)
    if (n1 !== n2 && v1 !== v2 && glatt((u1 * n2 * v2) / (n1 * v1), 2)) l.push({ u1, n1, v1, n2, v2 });
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Andere Spule, andere Geschwindigkeit",
  abschnitt: "sec-induktion",
  generate() {
    const k = ohneKollision(S2_KANDIDATEN(), (k) => werteVon((k.u1 * k.n2 * k.v2) / (k.n1 * k.v1), s2Fehler(k)), 0.02);
    const { u1, n1, v1, n2, v2 } = k, u2 = (u1 * n2 * v2) / (n1 * v1);
    return {
      promptHtml: `Ein Magnet läuft mit ${num(v1, 1)} m/s durch eine Spule mit ${n1} Windungen; das Messgerät zeigt höchstens ${num(u1, 1)} V. Welchen Höchstwert (in V) zeigt es, wenn derselbe Magnet mit ${num(v2, 1)} m/s durch eine gleich lange Spule mit ${n2} Windungen läuft?`,
      correct: r2(u2), tolerance: TOL,
      hinweis: hinweisAus(s2Fehler(k)),
      tipps: ["Der Höchstwert ist proportional zur Windungszahl und proportional zur Geschwindigkeit.", `Nimm ${num(u1, 1)} V mit ${n2} : ${n1} und mit ${num(v2, 1)} : ${num(v1, 1)} mal.`],
      musterloesungHtml: `U<sub>max</sub> ~ N · v:<br>U = ${num(u1, 1)} V · ${bruch(n2, n1)} · ${bruch(num(v2, 1) + " m/s", num(v1, 1) + " m/s")} = <strong>${zwei(u2)} V</strong>`,
    };
  },
};

// ---------- K1: Generator und Transformator ----------

function k1Fehler({ n, f, n1, n2 }) {
  const ug = 0.04 * n * f;
  return {
    G: [[0.04 * n, "Die Frequenz fehlt: U_max = 0,04 V · N · f : (1 Hz)."], [0.04 * n / f, "Mit f malnehmen, nicht durch f teilen: Schnellere Drehung gibt mehr Spannung."], [0.04 * f, "Die Windungszahl fehlt: U_max = 0,04 V · N · f : (1 Hz)."]],
    T: [[ug, "Das ist die Spannung des Generators — der Transformator setzt sie noch um: U₂ = U₁ · N₂ : N₁."], [(ug * n1) / n2, "Das Verhältnis ist umgedreht: U₂ : U₁ = N₂ : N₁."], [(0.04 * n * n2) / n1, "Hier fehlt die Frequenz schon beim Generator."]],
  };
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const n of [50, 100, 150, 200, 250]) for (const f of [5, 10, 20, 25, 50]) for (const [n1, n2] of [[100, 1000], [200, 1000], [100, 500], [500, 100], [1000, 200], [250, 1000], [400, 100]]) {
    const ug = 0.04 * n * f, u2 = (ug * n2) / n1, F = k1Fehler({ n, f, n1, n2 });
    if (glatt(ug, 2) && glatt(u2, 2) && verschieden([ug, ...F.G.map((x) => x[0])], 0.02) && verschieden([u2, ...F.T.map((x) => x[0])], 0.02)) l.push({ n, f, n1, n2 });
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Generator und Transformator",
  abschnitt: ["sec-transformator", "sec-generator"],
  generate() {
    const k = pick(K1_KANDIDATEN()), { n, f, n1, n2 } = k, ug = 0.04 * n * f, u2 = (ug * n2) / n1, F = k1Fehler(k);
    return {
      promptHtml: `Ein Modellgenerator hat eine Spule mit ${n} Windungen, die sich ${f}-mal in der Sekunde dreht; für ihn gilt U<sub>max</sub> = 0,04 V · N · f : (1 Hz). Seine Wechselspannung geht an einen Transformator mit ${n1} Windungen primär und ${n2} sekundär. Wie groß ist der Scheitelwert am Generator, und wie groß ist er an der Sekundärspule (beides in V)?`,
      felder: [
        { name: "Scheitelwert am Generator in V", soll: ug, toleranz: TOL, platzhalter: "U_max", hinweis: hinweisAus(F.G) },
        { name: "Scheitelwert an der Sekundärspule in V", soll: u2, toleranz: TOL, platzhalter: "U₂", hinweis: hinweisAus(F.T) },
      ],
      tipps: ["Erst der Generator: Setze N und f in die Formel ein (f in Hz ohne die Einheit).", "Dann der Transformator: U₂ = U₁ · N₂ : N₁."],
      musterloesungHtml: `Generator: U<sub>max</sub> = 0,04 V · ${n} · ${f} = <strong>${zwei(ug)} V</strong><br>Transformator: U<sub>2</sub> = ${zwei(ug)} V · ${bruch(n2, n1)} = <strong>${zwei(u2)} V</strong>`,
    };
  },
};

// ---------- K2: Stromstärke und Energie am Transformator ----------

function k2Fehler({ i1, u2, min }) {
  const i2 = (230 * i1) / u2, w = (230 * i1 * min * 60) / 1000;
  return {
    I: [[(i1 * u2) / 230, "Umgekehrt: Wird die Spannung kleiner, wird die Stromstärke größer — U₁ · I₁ = U₂ · I₂."], [i1, "Die Stromstärke bleibt nicht gleich: Was an Spannung verloren geht, kommt an Stromstärke dazu."]],
    W: [[w / 60, "Die Minuten müssen in Sekunden umgerechnet werden: W = U · I · t mit t in s."], [w * 1000, "Das ist die Energie in J. Gefragt ist kJ: 1 kJ = 1000 J."], [(u2 * i1 * min * 60) / 1000, "Mit U₂ musst du I₂ nehmen, nicht I₁: Auf beiden Seiten geht dieselbe Energie durch, U₁ · I₁ · t = U₂ · I₂ · t."]],
  };
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const i1 of [0.1, 0.2, 0.25, 0.4, 0.5, 1, 2]) for (const u2 of [5, 11.5, 23, 46, 115, 2.3]) for (const min of [5, 10, 15, 30, 45, 60]) {
    const i2 = (230 * i1) / u2, w = (230 * i1 * min * 60) / 1000, F = k2Fehler({ i1, u2, min });
    if (glatt(i2, 2) && glatt(w, 2) && verschieden([i2, ...F.I.map((x) => x[0])], 0.02) && verschieden([w, ...F.W.map((x) => x[0])], 0.02)) l.push({ i1, u2, min });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Was der Transformator überträgt",
  abschnitt: "sec-transformator",
  generate() {
    const k = pick(K2_KANDIDATEN()), { i1, u2, min } = k, i2 = (230 * i1) / u2, w = (230 * i1 * min * 60) / 1000, F = k2Fehler(k);
    return {
      promptHtml: `Ein Transformator ohne Verluste hängt an 230 V; in seiner Primärspule fließen ${num(i1, 2)} A. Er setzt die Spannung auf ${num(u2, 1)} V herab. Welche Stromstärke (in A) liefert die Sekundärspule, und wie viel Energie (in kJ) überträgt der Transformator in ${min} min?`,
      felder: [
        { name: "Stromstärke I₂ in A", soll: i2, toleranz: TOL, platzhalter: "I₂", hinweis: hinweisAus(F.I) },
        { name: "Energie in kJ", soll: w, toleranz: TOL, platzhalter: "W", hinweis: hinweisAus(F.W) },
      ],
      tipps: ["Ohne Verluste geht auf beiden Seiten dieselbe Energie durch: U₁ · I₁ = U₂ · I₂.", "W = U · I · t aus Thema 1, mit t in Sekunden; 1 kJ = 1000 J."],
      musterloesungHtml: `I<sub>2</sub> = ${bruch("U<sub>1</sub> · I<sub>1</sub>", "U<sub>2</sub>")} = ${bruch("230 V · " + num(i1, 2) + " A", num(u2, 1) + " V")} = <strong>${zwei(i2)} A</strong><br>` +
        `t = ${min} min = ${min * 60} s; W = U<sub>1</sub> · I<sub>1</sub> · t = 230 V · ${num(i1, 2)} A · ${min * 60} s = ${num(w * 1000, 0)} J = <strong>${zwei(w)} kJ</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
