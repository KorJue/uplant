// Die acht Übungsaufgaben zu „Die Erde – ein Planet im Sonnensystem“ — zwei je Stufe:
//   einfach   — Laufzeit eines Funksignals (1); Taglänge aus dem Anteil im Licht (2)
//   mittel    — Mittagshöhe der Sonne (3); Tage bis zu einer Mondphase (4)
//   schwierig — geografische Breite aus der Mittagshöhe, mit Probe (3); Entfernung aus der Laufzeit, in km und AE, mit Probe (1)
//   komplex   — Sommer und Winter an einem Ort (2 und 3); Länge des Kernschattens und Schattenfleck (5)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";
import { bruch, grad, runde, AE, D_SONNE, D_MOND } from "./gemeinsam.js?v=1";

const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > eps));
}
const gradText = (x) => `${num(x, 1)}°`;
// δ mit Himmelsrichtung, wie in Abschnitt 2 und 3 eingeführt.
const TAGE = [["21. Juni", 23.4], ["21. Dezember", -23.4], ["21. März", 0], ["23. September", 0], ["21. Mai", 20.1], ["23. August", 11.5], ["19. Februar", -11.5], ["22. November", -20.1]];
const deltaText = (d) => (d === 0 ? "δ = 0°, also über dem Äquator" : `δ = ${gradText(d)}, also über ${gradText(Math.abs(d))} ${d > 0 ? "Nord" : "Süd"}`);

// ---------- E1: Laufzeit eines Funksignals ----------

function e1Fehler({ e }) {
  const s = (e * 10) / 3;
  return [
    [2 * s, "Das ist die Zeit hin und zurück. Gefragt ist nur der Hinweg."],
    [s / 60, "Das sind Minuten. Gefragt ist die Zeit in Sekunden."],
    [e * 1e6 * 300000, "Malgenommen statt geteilt: Zeit = Weg : Geschwindigkeit."],
    [s / 1000, "Die Millionen nicht verlieren: 1 Million km = 1.000.000 km."],
  ];
}
const E1_KANDIDATEN = spaeter(() => [12, 15, 18, 21, 24, 30, 36, 45, 54, 60, 75, 78, 90, 105, 120, 135, 150, 180, 210, 225, 240, 270, 300, 360, 390, 420, 450, 600].map((e) => ({ e })));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Funkspruch zur Raumsonde",
  abschnitt: "sec-umlauf",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon((k.e * 10) / 3, e1Fehler(k)), 0.03);
    const { e } = k, s = (e * 10) / 3;
    return {
      promptHtml: `Eine Raumsonde ist ${e} Millionen km von der Erde entfernt. Funksignale sind so schnell wie Licht: 300.000 km/s. Wie viele Sekunden braucht ein Funkspruch bis zu ihr?`,
      correct: s, tolerance: 0.011,
      hinweis: hinweisAus(e1Fehler(k), 0.011),
      tipps: ["Zeit = Weg : Geschwindigkeit", `Der Weg ist ${num(e * 1e6)} km.`],
      musterloesungHtml: `Zeit = ${bruch("Weg", "Geschwindigkeit")} = ${bruch(num(e * 1e6) + " km", "300.000 km/s")} = <strong>${num(s)} s</strong>`,
    };
  },
};

// ---------- E2: Taglänge ----------

function e2Fehler({ p }) {
  const t = (24 * p) / 100;
  return [
    [24 - t, "Das ist die Länge der Nacht: Der Tag gehört zum Teil im Licht."],
    [t / 2, "Der ganze Breitenkreis steht für 24 Stunden, nicht für 12."],
    [24 * p, `Den Prozentsatz als Dezimalzahl nehmen: ${num(p, 1)} % = ${num(p / 100, 3)}.`],
  ];
}
const E2_KANDIDATEN = spaeter(() => Array.from({ length: 27 }, (_, i) => 20 + 2.5 * i).filter((p) => p !== 50 && p < 85).map((p) => ({ p })));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie lang ist der Tag?",
  abschnitt: "sec-jahreszeiten",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon((24 * k.p) / 100, e2Fehler(k)), 0.11);
    const { p } = k, t = (24 * p) / 100;
    return {
      promptHtml: `An einem Tag liegen ${num(p, 1)} % eines Breitenkreises im Licht. Wie viele Stunden dauert dort der Tag?`,
      correct: t, tolerance: 0.0501,
      hinweis: hinweisAus(e2Fehler(k), 0.0501),
      tipps: ["Der ganze Breitenkreis dreht sich in 24 Stunden einmal herum.", "Taglänge = 24 h · Anteil im Licht"],
      musterloesungHtml: `Taglänge = 24 h · ${num(p, 1)} % = 24 h · ${num(p / 100, 3)} = <strong>${num(t, 1)} h</strong> (die Nacht dauert ${num(24 - t, 1)} h)`,
    };
  },
};

// ---------- M1: Mittagshöhe ----------

// Orte mit ihrer geografischen Breite, auf Zehntelgrad gerundet; alle nördlich von 23,4° Nord, die Sonne steht mittags im Süden.
const ORTE = [["Trier", 49.8], ["Hamburg", 53.6], ["Berlin", 52.5], ["München", 48.1], ["Rom", 41.9], ["Kairo", 30], ["Oslo", 59.9], ["Madrid", 40.4], ["Athen", 38], ["Paris", 48.9], ["Lissabon", 38.7], ["Helsinki", 60.2]];
function m1Fehler({ phi, d }) {
  return [
    [d === 0 ? NaN : 90 - phi, `Das gilt nur am 21. März und 23. September. An diesem Tag steht die Sonne senkrecht über ${gradText(Math.abs(d))} ${d > 0 ? "Nord" : "Süd"}: Mittagshöhe = 90° − (φ − δ).`],
    [d === 0 ? NaN : 90 - (phi + d), `Vorzeichen: ${d > 0 ? "Liegt δ im Norden, steht die Sonne höher" : "Liegt δ im Süden, steht die Sonne tiefer"}. Rechne φ − δ mit δ = ${gradText(d)}.`],
    [phi - d, "Das ist der Abstand φ − δ. Die Mittagshöhe ist 90° minus dieser Abstand."],
  ];
}
const M1_KANDIDATEN = spaeter(() => ORTE.flatMap(([ort, phi]) => TAGE.map(([tag, d]) => ({ ort, phi, tag, d }))));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie hoch steht die Sonne?",
  abschnitt: "sec-einstrahlung",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon(90 - (k.phi - k.d), m1Fehler(k)), 0.11);
    const { ort, phi, tag, d } = k, h = 90 - (phi - d);
    return {
      promptHtml: `${ort} liegt bei φ = ${gradText(phi)} Nord. Am ${tag} steht die Sonne mittags senkrecht über dem Breitenkreis ${deltaText(d)}. Wie groß ist die Mittagshöhe der Sonne in ${ort} (in Grad)?`,
      correct: runde(h, 1), tolerance: 0.0501,
      hinweis: hinweisAus(m1Fehler(k), 0.0501),
      tipps: ["Mittagshöhe = 90° − (φ − δ)", d < 0 ? `δ ist negativ: φ − δ = ${gradText(phi)} + ${gradText(-d)}` : `φ − δ = ${gradText(phi)} − ${gradText(d)}`],
      musterloesungHtml: `Mittagshöhe = 90° − (φ − δ) = 90° − (${gradText(phi)} ${d < 0 ? "+ " + gradText(-d) : "− " + gradText(d)}) = 90° − ${gradText(phi - d)} = <strong>${gradText(h)}</strong>`,
    };
  },
};

// ---------- M2: Tage bis zu einer Mondphase ----------

const PHASEN = ["Neumond", "zunehmender Halbmond", "Vollmond", "abnehmender Halbmond"];
function m2Fehler({ k, voll }) {
  const q = k / 4 + voll;
  return [
    [27.3 * q, "27,3 Tage dauert ein Umlauf um die Erde. Von Neumond zu Neumond sind es 29,5 Tage."],
    [k === 2 ? NaN : 29.5 * ((4 - k) / 4 + voll), "Falsche Reihenfolge: Neumond → zunehmender Halbmond → Vollmond → abnehmender Halbmond."],
    [voll ? (29.5 * k) / 4 : NaN, "Das ist erst das nächste Mal. Gefragt ist ein späteres."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let s = 0; s < 4; s++) for (const k of [1, 2, 3]) for (const voll of [0, 1, 2]) l.push({ s, k, voll });
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Wann ist es so weit?",
  abschnitt: "sec-mondphasen",
  generate() {
    const x = ohneKollision(M2_KANDIDATEN(), (x) => werteVon(29.5 * (x.k / 4 + x.voll), m2Fehler(x)), 0.27);
    const { s, k, voll } = x, t = 29.5 * (k / 4 + voll), ziel = PHASEN[(s + k) % 4];
    const wege = Array.from({ length: k + 1 }, (_, i) => PHASEN[(s + i) % 4]).join(" → ");
    return {
      promptHtml: `Heute ist ${PHASEN[s]}. In wie vielen Tagen ist ${["zum nächsten Mal", "zum übernächsten Mal", "zum dritten Mal von heute an"][voll]} ${ziel}? Von Neumond zu Neumond vergehen 29,5 Tage. Runde auf eine Nachkommastelle.`,
      correct: t, tolerance: 0.13,
      hinweis: hinweisAus(m2Fehler(x), 0.13),
      tipps: ["Von einer der vier Phasen zur nächsten vergeht ein Viertel von 29,5 Tagen.", `Der Weg dorthin: ${wege}.`],
      musterloesungHtml: `${wege}: ${k === 1 ? "ein Viertel" : k === 2 ? "zwei Viertel" : "drei Viertel"} von 29,5 Tagen, ${k} · 7,375 Tage = ${num(7.375 * k, 3)} Tage` +
        (voll ? `<br>dazu ${voll === 1 ? "ein voller Durchgang" : "zwei volle Durchgänge"}: ${num(7.375 * k, 3)} + ${num(29.5 * voll, 1)} = ${num(t, 3)}` : "") + ` — rund <strong>${num(t, 1)} Tage</strong>`,
    };
  },
};

// ---------- S1: Geografische Breite aus der Mittagshöhe ----------

function s1Fehler({ h, d }) {
  return [
    [d === 0 ? NaN : 90 - h, "δ fehlt noch: Aus Mittagshöhe = 90° − (φ − δ) folgt φ = 90° − Mittagshöhe + δ."],
    [d === 0 ? NaN : 90 - h - d, "Vorzeichen: φ − δ = 90° − Mittagshöhe, also wird δ auf der anderen Seite addiert."],
    [h, "Das ist die Mittagshöhe selbst."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let phi = 26; phi <= 64; phi++) for (const [tag, d] of TAGE) l.push({ phi, tag, d, h: runde(90 - phi + d, 1) });
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wo ist das Schiff?",
  abschnitt: "sec-einstrahlung",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon(k.phi, s1Fehler(k)), 0.11);
    const { phi, tag, d, h } = k, wer = pick(["Petra", "Simone", "Caroline"]);
    return {
      promptHtml: `${wer} segelt auf dem Nordatlantik und misst am ${tag} die Mittagshöhe der Sonne: ${gradText(h)}. Die Sonne steht dabei im Süden. An diesem Tag steht sie senkrecht über dem Breitenkreis ${deltaText(d)}. Auf welcher nördlichen Breite φ (in Grad) ist das Schiff?`,
      correct: phi, tolerance: 0.0501,
      hinweis: hinweisAus(s1Fehler(k), 0.0501),
      tipps: ["Mittagshöhe = 90° − (φ − δ) — stell nach φ um.", "φ − δ = 90° − Mittagshöhe"],
      musterloesungHtml: `φ − δ = 90° − ${gradText(h)} = ${gradText(90 - h)}<br>φ = ${gradText(90 - h)} ${d < 0 ? "− " + gradText(-d) : "+ " + gradText(d)} = <strong>${phi}°</strong> Nord<br>Probe: 90° − (${phi}° ${d < 0 ? "+ " + gradText(-d) : "− " + gradText(d)}) = 90° − ${gradText(phi - d)} = ${gradText(h)} ✓`,
    };
  },
};

// ---------- S2: Entfernung aus der Laufzeit ----------

function s2Fehler({ t }) {
  const e = 18 * t;
  return {
    E: [[0.3 * t, "Die Minuten müssen in Sekunden umgerechnet werden: 1 min = 60 s."], [e * 1e6, "Das sind Kilometer. Gefragt sind Millionen km."], [e / 2, "Die Zeit gilt schon für den einfachen Weg — nicht halbieren."]],
    A: [[AE / e, "Umgekehrt: Wie oft passt 1 AE in die Entfernung? Entfernung : 149,6 Millionen km."], [e * AE, "Malgenommen statt geteilt: 149,6 Millionen km sind 1 AE."], [e, "Das ist die Entfernung in Millionen km. 1 AE = 149,6 Millionen km."]],
  };
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let t = 4; t <= 60; t++) {
    const e = 18 * t, F = s2Fehler({ t });
    if (verschieden([e, ...F.E.map((x) => x[0])], 0.11) && verschieden([e / AE, ...F.A.map((x) => x[0])], 0.025)) l.push({ t });
  }
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie weit ist die Sonde?",
  abschnitt: "sec-umlauf",
  generate() {
    const k = pick(S2_KANDIDATEN()), { t } = k, e = 18 * t, F = s2Fehler(k);
    return {
      promptHtml: `Das Funksignal einer Raumsonde braucht ${t} Minuten bis zur Erde. Es ist so schnell wie Licht: 300.000 km/s. Wie weit ist die Sonde entfernt — in Millionen km und in Astronomischen Einheiten (AE, auf zwei Nachkommastellen)?`,
      felder: [
        { name: "Entfernung in Millionen km", soll: e, toleranz: 0.0501, platzhalter: "Mio. km", hinweis: hinweisAus(F.E, 0.0501) },
        { name: "Entfernung in AE", soll: e / AE, toleranz: 0.0101, platzhalter: "AE", hinweis: hinweisAus(F.A, 0.0101) },
      ],
      tipps: ["Weg = Geschwindigkeit · Zeit, die Zeit in Sekunden.", "1 AE = 149,6 Millionen km — teile die Entfernung dadurch."],
      musterloesungHtml: `t = ${t} · 60 s = ${num(60 * t)} s<br>Weg = 300.000 km/s · ${num(60 * t)} s = ${num(e * 1e6)} km = <strong>${num(e)} Millionen km</strong><br>${bruch(num(e) + " Millionen km", "149,6 Millionen km")} ≈ <strong>${num(e / AE, 2)} AE</strong><br>Probe: ${num(e * 1e6)} km : 300.000 km/s = ${num(60 * t)} s = ${t} min ✓`,
    };
  },
};

// ---------- K1: Sommer und Winter an einem Ort ----------

const anteil = (phi, d) => runde((100 * Math.acos(-Math.tan(grad(phi)) * Math.tan(grad(d)))) / Math.PI, 1);
const boden = (h) => runde(1 / Math.sin(grad(h)), 2);
function k1Werte(phi) {
  const p = anteil(phi, -23.4), aj = boden(90 - phi + 23.4), ad = boden(90 - phi - 23.4);
  return { p, aj, ad, tag: (24 * p) / 100, W: 1000 / ad, f: ad / aj };
}
function k1Fehler(phi) {
  const { p, aj, ad, tag, W } = k1Werte(phi);
  return {
    T: [[24 - tag, "Das ist die Länge der Nacht."], [tag / 2, "Der ganze Breitenkreis steht für 24 Stunden, nicht für 12."], [24 * p, "Den Prozentsatz als Dezimalzahl nehmen."]],
    W: [[1000 * ad, "Malgenommen statt geteilt: Das Licht verteilt sich auf die Fläche."], [1000 / aj, "Das ist der Wert für den 21. Juni."], [1000, "1000 W kommen nur quer zum Licht auf jeden Quadratmeter. Hier verteilen sie sich auf mehr Boden."]],
    F: [[aj / ad, "Umgekehrt: Gefragt ist, wievielmal so viel es im Juni ist."], [1000 / aj - W, "Das ist der Unterschied in W. Gefragt ist das Verhältnis: teilen."], [ad - aj, "Das ist der Unterschied der Flächen. Teile die beiden Leistungen."]],
  };
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let phi = 30; phi <= 60; phi++) {
    const w = k1Werte(phi), F = k1Fehler(phi);
    if (verschieden([w.tag, ...F.T.map((x) => x[0])], 0.11) && verschieden([w.W, ...F.W.map((x) => x[0])], 2.1) && verschieden([w.f, ...F.F.map((x) => x[0])], 0.05)) l.push(phi);
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Sommer und Winter im Vergleich",
  abschnitt: ["sec-jahreszeiten", "sec-einstrahlung"],
  generate() {
    const phi = pick(K1_KANDIDATEN()), { p, aj, ad, tag, W, f } = k1Werte(phi), F = k1Fehler(phi);
    return {
      promptHtml: `Ein Ort liegt bei ${phi}° Nord. Am 21. Dezember liegen ${num(p, 1)} % seines Breitenkreises im Licht. Ein Lichtbündel mit 1000 W und 1 m² Querschnitt trifft mittags auf ${num(ad, 2)} m² Boden, am 21. Juni nur auf ${num(aj, 2)} m² (beides gemessen). Wie lang ist der Tag am 21. Dezember? Wie viel Leistung kommt dann mittags auf jeden Quadratmeter, und wievielmal so viel ist es am 21. Juni?`,
      felder: [
        { name: "Taglänge am 21. Dezember in h", soll: tag, toleranz: 0.0501, platzhalter: "h", hinweis: hinweisAus(F.T, 0.0501) },
        { name: "Leistung je m² im Dezember in W", soll: W, toleranz: 1, platzhalter: "W", hinweis: hinweisAus(F.W, 1) },
        { name: "Juni: so vielmal so viel", soll: f, toleranz: 0.021, platzhalter: "-mal", hinweis: hinweisAus(F.F, 0.021) },
      ],
      tipps: ["Taglänge = 24 h · Anteil im Licht", "Leistung je m² = 1000 W : beleuchtete Bodenfläche — für beide Tage.", "Zum Vergleichen teilst du die Leistung im Juni durch die im Dezember."],
      musterloesungHtml: `Tag: 24 h · ${num(p, 1)} % ≈ <strong>${num(tag, 1)} h</strong><br>Dezember: ${bruch("1000 W", num(ad, 2) + " m²")} ≈ <strong>${num(W, 0)} W</strong> je m²<br>Juni: ${bruch("1000 W", num(aj, 2) + " m²")} ≈ ${num(1000 / aj, 0)} W je m²; ${bruch(num(1000 / aj, 0) + " W", num(W, 0) + " W")} ≈ <strong>${num(f, 2)}</strong>-mal so viel`,
    };
  },
};

// ---------- K2: Kernschatten und Schattenfleck ----------

const laenge = (a) => (D_MOND * a * 1000) / (D_SONNE - D_MOND);     // a in Millionen km, Ergebnis in Tausend km
function k2Fehler({ a, x }) {
  const L = laenge(a), fleck = D_MOND * (1 - x / L);
  return {
    L: [[(D_MOND * a * 1000) / D_SONNE, "Im Nenner steht der Unterschied der Durchmesser: Durchmesser der Sonne − Durchmesser des Mondes."], [((D_SONNE - D_MOND) * a) / D_MOND / 1000, "Der Bruch steht auf dem Kopf: Der Kernschatten ist viel kürzer als der Abstand zur Sonne."], [L * 1000, "Das sind Kilometer. Gefragt sind Tausend km."]],
    F: [[(D_MOND * x) / L, "Der Abstand muss von der Spitze des Schattens aus gemessen werden: Länge − Abstand zur Erde."], [D_MOND, "Das ist der Durchmesser des Mondes. Bis zur Erde wird der Kernschatten schmaler."], [L - x, "So weit reicht der Schatten noch über die Erdoberfläche hinaus (in Tausend km). Gefragt ist seine Breite dort."]],
    fleck,
  };
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let i = 0; i <= 8; i++) for (let x = 351; x <= 374; x++) {
    const a = 147.7 + 0.5 * i, L = laenge(a), F = k2Fehler({ a, x });
    if (L - x >= 6 && verschieden([L, ...F.L.map((y) => y[0])], 0.62) && verschieden([F.fleck, ...F.F.map((y) => y[0])], 10.5)) l.push({ a: runde(a, 1), x });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie breit ist der Schatten auf der Erde?",
  abschnitt: "sec-finsternisse",
  generate() {
    const k = pick(K2_KANDIDATEN()), { a, x } = k, L = laenge(a), F = k2Fehler(k), L1 = runde(L, 1);
    return {
      promptHtml: `Bei einer Sonnenfinsternis ist der Mond ${num(a, 1)} Millionen km von der Sonne und ${x} Tausend km von der Erdoberfläche entfernt. Die Sonne hat 1.392.700 km Durchmesser, der Mond 3474 km. Wie lang ist der Kernschatten des Mondes (in Tausend km, eine Nachkommastelle), und wie breit ist er auf der Erde (in km)?`,
      felder: [
        { name: "Länge in Tausend km", soll: L, toleranz: 0.3, platzhalter: "Tausend km", hinweis: hinweisAus(F.L, 0.3) },
        { name: "Breite auf der Erde in km", soll: F.fleck, toleranz: 5, platzhalter: "km", hinweis: hinweisAus(F.F, 5) },
      ],
      tipps: ["Länge = Durchmesser des Mondes · Abstand zur Sonne : (Durchmesser der Sonne − Durchmesser des Mondes)", "Der Kernschatten ist beim Mond 3474 km breit und läuft spitz zu. Nach dem Strahlensatz verhalten sich die Breiten wie die Abstände von der Spitze."],
      musterloesungHtml: `Länge = ${bruch(`3474 km · ${num(a, 1)} Millionen km`, "1.392.700 km − 3474 km")} ≈ <strong>${num(L1, 1)} Tausend km</strong><br>Von der Erdoberfläche bis zur Spitze: ${num(L1, 1)} − ${x} = ${num(L1 - x, 1)} Tausend km<br>Breite = 3474 km · ${bruch(num(L1 - x, 1), num(L1, 1))} ≈ <strong>${num(D_MOND * (L1 - x) / L1, 0)} km</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
