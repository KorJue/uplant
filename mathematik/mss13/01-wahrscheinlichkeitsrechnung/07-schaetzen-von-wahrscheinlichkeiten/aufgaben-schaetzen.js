// Die sechzehn Übungsaufgaben zu „Schätzen von Wahrscheinlichkeiten“ — vier je Stufe, eine davon jeweils
// für den Leistungskurs (sie übt Abschnitt 5 oder 6; mathematik/aufgaben.js markiert sie selbst).
//
//   einfach   — ein Schritt: Grenzen einer σ-Umgebung, σ der relativen Häufigkeit, Deutung des Niveaus,
//               LK: Stichprobenumfang ohne Vorwissen.
//   mittel    — Prognoseintervall für X (nach innen runden), 1/√n-Gesetz rückwärts, Konfidenzintervall mit
//               der Näherung, LK: Konfidenzintervall genau.
//   schwierig — mit einer Stolperstelle: genaue Wahrscheinlichkeit einer Umgebung (F(n; p; a − 1)),
//               Prognoseintervall für H, kleinste Trefferzahl für eine gesicherte Mehrheit,
//               LK: Stichprobenumfang mit Vorwissen.
//   komplex   — Sachaufgaben: auffällige Ausschusszahlen, wie oft würfeln, wie viele wurden befragt (mit
//               Probe), LK: obere Grenze bei (fast) keinem Treffer.
//
// Alle Zahlen entstehen aus vorher gefilterten Listen, nie durch Verwerfen und Neuziehen. Gerechnet wird
// mit c = 1,64; 1,96; 2,58 (γ = 90 %, 95 %, 99 %) wie auf der Seite. Stichprobenumfänge werden ganzzahlig
// gerechnet: 1,96² · 0,25 : 0,02² ist genau 2401, und ein Rundungsfehler darf daraus nicht 2402 machen.
//
// Relative Häufigkeiten, Wahrscheinlichkeiten und Grenzen haben vier Nachkommastellen; die Toleranz 0,0006
// lässt das Runden zu, Fehlerwerte liegen mindestens 0,0015 auseinander. Anzahlen sind ganz (Toleranz 0,4).

"use strict";

// ---------- Zahlen ----------

const ZAHLFORMATE = new Map();
function zahlformat(stellen) {
  let f = ZAHLFORMATE.get(stellen);
  // Tausenderpunkt erst ab fünf Stellen, wie im Fließtext: 1068 Befragte, aber 10.000.
  if (!f) ZAHLFORMATE.set(stellen, (f = new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen, useGrouping: "min2" })));
  return f;
}
function num(x, stellen = 4) {
  const f = Math.pow(10, stellen);
  const g = Math.round(x * f) / f;
  return zahlformat(stellen).format(g === 0 ? 0 : g).replace("-", "−");
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
// Vergleich mit Toleranz — nie über ===.
function nahe(val, soll, tol) {
  return Number.isFinite(val) && Number.isFinite(soll) && Math.abs(val - soll) <= tol;
}
function paarweiseVerschieden(werte, eps) {
  const echt = werte.filter((x) => Number.isFinite(x));
  return echt.every((x, i) => echt.every((y, j) => i === j || Math.abs(x - y) > eps));
}
// Wählt aus einer VORHER gefilterten Liste — nicht durch Verwerfen und Neuziehen.
function ohneKollision(kandidaten, werte, eps) {
  const sauber = kandidaten.filter((k) => paarweiseVerschieden(werte(k), eps));
  if (kandidaten.length > 20 && sauber.length < 2) throw new Error("Nur noch ein Kandidat übrig — vermutlich steht ein Wert doppelt in der Liste");
  if (!sauber.length) throw new Error("Aufgabengenerator ohne gültige Kandidaten");
  return pick(sauber);
}
// Mehrere Felder: Kollidieren dürfen Werte nur innerhalb eines Feldes — nur dort entscheidet die Zahl über
// den Hinweis.
function ohneFeldKollision(kandidaten, gruppen, eps) {
  const sauber = kandidaten.filter((k) => gruppen(k).every((g) => paarweiseVerschieden(g, eps)));
  if (kandidaten.length > 20 && sauber.length < 2) throw new Error("Aufgabengenerator: fast alle Kandidaten kollidieren — vermutlich steht ein Wert doppelt in der Liste");
  if (!sauber.length) throw new Error("Aufgabengenerator ohne gültige Kandidaten");
  return pick(sauber);
}
// Die Kandidatenlisten werden erst beim ersten Würfeln gebaut, nicht beim Laden der Seite.
function spaeter(bauen) {
  let liste = null;
  return () => (liste ??= bauen());
}
// Gesiebt wird einmal, beim ersten Würfeln, und dann nur noch gezogen: Bei Aufgaben, deren Werte erst über viele
// Säulen summiert werden (F(n; p; k)), wäre das Sieben bei jedem Würfeln spürbar langsam.
function gesiebt(kandidaten, gruppen, eps) {
  return spaeter(() => {
    const sauber = kandidaten().filter((k) => gruppen(k).every((g) => paarweiseVerschieden(g, eps)));
    if (!sauber.length) throw new Error("Aufgabengenerator ohne gültige Kandidaten");
    return sauber;
  });
}
// Immer genau so viele Nachkommastellen — für gemeldete Grenzen („0,5600“, nicht „0,56“).
function festeStellen(x, stellen = 4) {
  const g = Math.round(x * Math.pow(10, stellen)) / Math.pow(10, stellen);
  return new Intl.NumberFormat("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen, useGrouping: "min2" }).format(g === 0 ? 0 : g).replace("-", "−");
}
function bruch(z, n) {
  return `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
}
// Ein Eingabefeld mit vorgesehenen Fehlerwerten: [[wert, hinweis], …], NaN wo kein Fehler vorgesehen ist.
function feld(name, soll, tol, falsch, sonst, platzhalter = "?") {
  return {
    name, soll, toleranz: tol, platzhalter,
    hinweis: (roh, v) => {
      const f = falsch.find(([w]) => Number.isFinite(w) && nahe(v, w, tol));
      return f ? f[1] : sonst;
    },
  };
}
function hinweisAus(falsch, tol, sonst) {
  return (roh, v) => {
    const f = falsch.find(([w]) => Number.isFinite(w) && nahe(v, w, tol));
    return f ? f[1] : sonst;
  };
}

// Eingaben: Dezimalkomma, echtes Minus, auch „95 %“ und Tausenderpunkte, eckige Klammern weg.
export function parseZahl(raw) {
  if (raw == null) return NaN;
  let s = String(raw).trim().replace(/\s/g, "").replace(/−/g, "-").replace(/^\[|\]$/g, "").replace(/(Personen|Befragte|Würfe|Teile|Stück)$/i, "");
  const prozent = s.endsWith("%");
  if (prozent) s = s.slice(0, -1);
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  s = s.replace(",", ".");
  if (!/^-?\d*\.?\d+$/.test(s)) return NaN;
  const v = parseFloat(s);
  return prozent ? v / 100 : v;
}

// ---------- Binomialverteilung, Φ, Konfidenzintervall ----------

const LNFAK = [0];
function lnFak(n) {
  while (LNFAK.length <= n) LNFAK.push(LNFAK[LNFAK.length - 1] + Math.log(LNFAK.length));
  return LNFAK[n];
}
function B(n, p, k) {
  if (k < 0 || k > n) return 0;
  // Am Rand p = 0 oder 1 wäre 0 · log 0 = NaN.
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(lnFak(n) - lnFak(k) - lnFak(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
function F(n, p, k) {
  if (k < 0) return 0;
  let s = 0;
  for (let i = 0; i <= Math.min(k, n); i++) s += B(n, p, i);
  return Math.min(1, s);
}
const WURZEL_2PI = Math.sqrt(2 * Math.PI);
function Phi(z) {
  if (z <= -8) return 0;
  if (z >= 8) return 1;
  let s = z, t = 0, b = z;
  const q = z * z;
  for (let i = 1; s !== t; ) { t = s; i += 2; b *= q / i; s = t + b; }
  return 0.5 + (s * Math.exp(-z * z / 2)) / WURZEL_2PI;
}
const nachInnenUnten = (x) => Math.ceil(x - 1e-9);
const nachInnenOben = (x) => Math.floor(x + 1e-9);
// Genaue Grenzen: (h − p)² = q · p · (1 − p) mit q = c² : n, gelöst mit der pq-Formel.
function kiGenau(h, n, c, quadrat = true) {
  const q = (quadrat ? c * c : c) / n;
  const a = 1 + q, P = -(2 * h + q) / a, Q = (h * h) / a, m = -P / 2, r = Math.sqrt(Math.max(0, m * m - Q));
  return { q, P, Q, m, r, pu: m - r, po: m + r };
}
function kiNaeherung(h, n, c) {
  const r = c * Math.sqrt((h * (1 - h)) / n);
  return { r, pu: h - r, po: h + r };
}

const TOL = 0.0006;   // vier Nachkommastellen
const EPS = 0.0015;   // Mindestabstand der Fehlerwerte untereinander und zur Lösung
const GAMMA = [{ g: 90, c: 1.64 }, { g: 95, c: 1.96 }, { g: 99, c: 2.58 }];
const cText = (c) => num(c, 2);
const UMGEBUNG_C = [1, 2, 3, 1.64, 1.96, 2.58];
// Ganzzahlig gerechnet: n ≥ c² · pq : d² mit c = C : 100, d = D : 1000 und pq = zähler : nenner ist
// n ≥ 100 · C² · zähler : (nenner · D²). Zähler und Nenner bleiben unter 2⁵³, der Quotient ist exakt, wenn er
// aufgeht.
function nMindest(c, pqZ, pqN, d) {
  const C = Math.round(c * 100), D = Math.round(d * 1000);
  const z = 100 * C * C * pqZ, nn = pqN * D * D;
  return { grenze: z / nn, n: Math.ceil(z / nn), glatt: z % nn === 0 };
}

// Bernoulli-Ketten mit ganzzahligem σ: Die Grenzen μ ± c · σ haben höchstens zwei Nachkommastellen.
const KETTEN_GANZ = [[64, 0.5], [100, 0.5], [144, 0.5], [256, 0.5], [324, 0.5], [400, 0.5], [100, 0.2], [225, 0.2], [400, 0.2], [625, 0.2], [900, 0.1], [150, 0.4], [192, 0.25], [1600, 0.5]]
  .map(([n, p]) => ({ n, p, mu: Math.round(n * p), s: Math.round(Math.sqrt(n * p * (1 - p))) }));
// Ketten mit σ > 3 für Prognoseintervalle.
const N_LISTE = [100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
const P_LISTE = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9];
const KETTEN = (() => {
  const out = [];
  for (const n of N_LISTE) for (const p of P_LISTE) if (n * p * (1 - p) > 9) out.push({ n, p, mu: n * p, s: Math.sqrt(n * p * (1 - p)) });
  return out;
})();
function kennText({ n, p, mu, s }) {
  const V = n * p * (1 - p);
  return `μ = ${n} · ${num(p, 2)} = ${num(mu)}, &nbsp; σ = √(${n} · ${num(p, 2)} · ${num(1 - p, 2)}) = √${num(V)} ${Number.isInteger(Math.round(s * 1e6) / 1e6) ? "=" : "≈"} ${num(s)}`;
}

// ================= einfach =================

// E1 — die Grenzen einer σ-Umgebung
const E1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const k of KETTEN_GANZ) for (const c of UMGEBUNG_C) out.push({ ...k, c });
  return out;
});
function generateE1() {
  const fehler = ({ mu, s, c }) => [
    [mu - c * s * s, mu + c * s * s],
    c === 1 ? [NaN, NaN] : [mu - s, mu + s],
    [mu - c, mu + c],
  ];
  const v = ohneFeldKollision(E1_KANDIDATEN(), (x) => {
    const f = fehler(x);
    return [[x.mu - x.c * x.s, ...f.map((w) => w[0])], [x.mu + x.c * x.s, ...f.map((w) => w[1])]];
  }, 0.015);
  const { n, p, mu, s, c } = v, f = fehler(v);
  const hin = ["Du hast mit σ² = V(X) gerechnet. Die Umgebung wird in Vielfachen der Standardabweichung σ gemessen.",
    `Das ist nur μ ± σ. Gefragt ist die ${cText(c)}σ-Umgebung: ${cText(c)} · σ abziehen und addieren.`,
    `Du hast ${cText(c)} statt ${cText(c)} · σ gerechnet. Die Breite der Umgebung ist ein Vielfaches von σ = ${num(s)}.`];
  return {
    promptHtml: `X ist binomialverteilt mit n = ${n} und p = ${num(p, 2)}. <strong>Gib die Grenzen der ${cText(c)}σ-Umgebung von μ an</strong> — ungerundet.`,
    felder: [
      feld("μ − c · σ =", mu - c * s, 0.006, f.map((w, i) => [w[0], hin[i]]), "Erst μ = n · p und σ = √(n · p · (1 − p)), dann μ − c · σ."),
      feld("μ + c · σ =", mu + c * s, 0.006, f.map((w, i) => [w[1], hin[i]]), "Erst μ = n · p und σ = √(n · p · (1 − p)), dann μ + c · σ."),
    ],
    tipps: ["μ = n · p und σ = √(n · p · (1 − p)).", `Die ${cText(c)}σ-Umgebung ist [μ − ${cText(c)} · σ; μ + ${cText(c)} · σ].`],
    musterloesungHtml: `${kennText(v)}<br>${cText(c)} · σ = ${cText(c)} · ${num(s)} = ${num(c * s)}<br>` +
      `Umgebung: <strong>[${num(mu - c * s)}; ${num(mu + c * s)}]</strong>`,
  };
}

// E2 — Standardabweichung der relativen Häufigkeit
const E2_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [100, 200, 400, 500, 625, 900, 1000, 1600, 2500]) for (const p of [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]) out.push({ n, p });
  return out;
});
const TOL_SH = 0.00006;
function generateE2() {
  const werte = ({ n, p }) => [Math.sqrt((p * (1 - p)) / n), Math.sqrt(n * p * (1 - p)), (p * (1 - p)) / n, Math.sqrt(p * (1 - p)) / n];
  const v = ohneKollision(E2_KANDIDATEN(), werte, 2.5 * TOL_SH);
  const { n, p } = v, [w, sX, ohneW, durchN] = werte(v);
  return {
    promptHtml: `Eine Bernoulli-Kette hat die Länge n = ${n} und die Trefferwahrscheinlichkeit p = ${num(p, 2)}. <strong>Berechne die Standardabweichung σ<sub>H</sub> der relativen Häufigkeit H = X : n.</strong> Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL_SH, placeholder: "σ_H = …",
    hinweis: hinweisAus([
      [sX, `Das ist σ = √(n · p · (1 − p)), die Standardabweichung der <strong>Anzahl</strong> X. Die relative Häufigkeit streut n-mal weniger: σ : n.`],
      [ohneW, `Die Wurzel fehlt: p · (1 − p) : n ist die Varianz von H, nicht ihre Standardabweichung.`],
      [durchN, `Du hast √(p · (1 − p)) durch n geteilt. σ : n = √(n · p · (1 − p)) : n = √(p · (1 − p) : n) — das n steht unter der Wurzel.`],
    ], TOL_SH, `σ<sub>H</sub> = ${bruch("σ", "n")} = √(p · (1 − p) : n).`),
    tipps: [`Teilen durch n staucht das Histogramm mit ${bruch(1, "n")}: Aus σ wird σ : n.`, `σ<sub>H</sub> = √(p · (1 − p) : n).`],
    musterloesungHtml: `σ = √(${n} · ${num(p, 2)} · ${num(1 - p, 2)}) ${Number.isInteger(Math.round(sX * 1e9) / 1e9) ? "=" : "≈"} ${num(sX)}<br>` +
      `σ<sub>H</sub> = σ : n = √(${num(p, 2)} · ${num(1 - p, 2)} : ${n}) ≈ <strong>${num(w)}</strong>`,
  };
}

// E3 — wie viele Intervalle verfehlen p?
const E3_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const m of [200, 300, 400, 500, 600, 800, 1000, 2000]) for (const { g } of GAMMA) out.push({ m, g });
  return out;
});
function generateE3() {
  const werte = ({ m, g }) => [(m * (100 - g)) / 100, (m * g) / 100, 100 - g, (100 - g) / 100];
  const v = ohneKollision(E3_KANDIDATEN(), werte, 0.9);
  const { m, g } = v, [w, treffen, prozent, anteil] = werte(v);
  return {
    promptHtml: `Ein Institut wertet ${m} voneinander unabhängige Umfragen aus und berechnet zu jeder das ${g}-%-Konfidenzintervall für denselben Anteil p. <strong>Wie viele dieser Intervalle enthalten p voraussichtlich <em>nicht</em>?</strong>`,
    correct: w, tolerance: 0.4, placeholder: "Anzahl",
    hinweis: hinweisAus([
      [treffen, `So viele Intervalle enthalten p voraussichtlich. Gefragt ist der Rest: die, die p verfehlen.`],
      [prozent, `Das ist der Anteil in Prozent (${100 - g} %). Gefragt ist die Anzahl von ${m} Intervallen.`],
      [anteil, `Das ist der Anteil als Dezimalzahl. Gefragt ist die Anzahl: Anteil mal ${m}.`],
    ], 0.4, `Das Verfahren trifft bei etwa ${g} % der Stichproben — es verfehlt also etwa ${100 - g} %.`),
    tipps: [`Das Konfidenzniveau ${g} % gehört zum Verfahren: Bei etwa ${g} % aller Stichproben enthält das Intervall p.`, `Verfehlt werden also etwa ${100 - g} % der ${m} Intervalle.`],
    musterloesungHtml: `Etwa ${g} % der Intervalle enthalten p, etwa ${100 - g} % nicht: ${num((100 - g) / 100, 2)} · ${m} = <strong>${num(w)}</strong>.<br>` +
      `<span class="progress-note">Welche das sind, weiß man nicht — p ist ja unbekannt. Es ist ein Erwartungswert: Mal sind es ein paar mehr, mal weniger.</span>`,
  };
}

// E4 (LK) — Stichprobenumfang ohne Vorwissen
const E4_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const d of [0.01, 0.015, 0.02, 0.025, 0.03, 0.035, 0.04, 0.045, 0.05]) for (const { g, c } of GAMMA) out.push({ d, g, c });
  return out;
});
function generateE4() {
  const werte = ({ d, c }) => {
    const r = nMindest(c, 1, 4, d);
    return [r.n, r.glatt ? NaN : r.n - 1, Math.ceil((c * c) / (d * d) - 1e-9), Math.ceil(c / (2 * d) - 1e-9)];
  };
  const v = ohneKollision(E4_KANDIDATEN(), werte, 0.9);
  const { d, g, c } = v, r = nMindest(c, 1, 4, d), [w, ab, ohne4, ohneQ] = werte(v);
  return {
    promptHtml: `Vor einer Umfrage weiß man nichts über den Anteil p. Das ${g}-%-Konfidenzintervall soll höchstens ± ${num(d, 3)} um h reichen. <strong>Wie viele Personen müssen mindestens befragt werden?</strong>`,
    correct: w, tolerance: 0.4, placeholder: "n = …",
    hinweis: hinweisAus([
      [ab, `Abgerundet: Mit ${num(ab)} Befragten ist die halbe Breite eine Spur größer als ${num(d, 3)}. Bei „mindestens“ wird aufgerundet.`],
      [ohne4, `Die 4 im Nenner fehlt. Ohne Vorwissen setzt man h · (1 − h) ≤ 0,25 = ${bruch(1, 4)} ein: n ≥ c² : (4 · d²).`],
      [ohneQ, `Die Quadrate fehlen: Aus c · √(0,25 : n) ≤ d folgt n ≥ c² : (4 · d²) — c und d stehen im Quadrat.`],
    ], 0.4, `c · √(h · (1 − h) : n) ≤ d mit h · (1 − h) ≤ 0,25 ergibt n ≥ c² : (4 · d²).`),
    tipps: [`Die halbe Breite nach der Näherung ist c · √(h · (1 − h) : n); h · (1 − h) ist höchstens 0,25.`, `n ≥ c² : (4 · d²) mit c = ${cText(c)} — und aufrunden.`],
    musterloesungHtml: `n ≥ ${bruch(`${cText(c)}²`, `4 · ${num(d, 3)}²`)} = ${bruch(num(c * c, 4), num(4 * d * d, 6))} ${r.glatt ? "=" : "≈"} ${num(r.grenze, 2)}<br>` +
      `Aufgerundet: <strong>${num(w)}</strong> Personen.`,
  };
}

// ================= mittel =================

// M1 — Prognoseintervall für X
const M1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const k of KETTEN) for (const { g, c } of GAMMA) out.push({ ...k, g, c });
  return out;
});
function m1Werte({ mu, s, c, n }) {
  const lo = mu - c * s, hi = mu + c * s;
  return { lo, hi, a: Math.max(0, nachInnenUnten(lo)), b: Math.min(n, nachInnenOben(hi)), aAussen: Math.floor(lo + 1e-9), bAussen: Math.ceil(hi - 1e-9), aOhneC: nachInnenUnten(mu - s), bOhneC: nachInnenOben(mu + s) };
}
function generateM1() {
  const v = ohneFeldKollision(M1_KANDIDATEN(), (x) => {
    const w = m1Werte(x);
    return [[w.a, w.aAussen, w.aOhneC], [w.b, w.bAussen, w.bOhneC]];
  }, 0.9);
  const { n, p, g, c } = v, w = m1Werte(v);
  return {
    promptHtml: `X ist binomialverteilt mit n = ${n} und p = ${num(p, 2)}. <strong>Bestimme das ${g}-%-Prognoseintervall für X</strong> mit der σ-Regel: den kleinsten und den größten Wert, den X darin annehmen kann.`,
    felder: [
      feld("kleinster Wert a =", w.a, 0.4, [[w.aAussen, `Nach außen gerundet: ${w.aAussen} liegt unter μ − ${cText(c)}σ ≈ ${num(w.lo, 2)} und gehört nicht mehr dazu. Die untere Grenze wird aufgerundet.`], [w.aOhneC, `Das ist die Grenze von μ ± σ. Für ${g} % braucht man μ − ${cText(c)} · σ.`]], `Die untere Grenze ist μ − ${cText(c)} · σ, auf die nächste ganze Zahl aufgerundet.`, "a"),
      feld("größter Wert b =", w.b, 0.4, [[w.bAussen, `Nach außen gerundet: ${w.bAussen} liegt über μ + ${cText(c)}σ ≈ ${num(w.hi, 2)} und gehört nicht mehr dazu. Die obere Grenze wird abgerundet.`], [w.bOhneC, `Das ist die Grenze von μ ± σ. Für ${g} % braucht man μ + ${cText(c)} · σ.`]], `Die obere Grenze ist μ + ${cText(c)} · σ, auf die nächste ganze Zahl abgerundet.`, "b"),
    ],
    tipps: [`μ = n · p, σ = √(n · p · (1 − p)); für ${g} % ist c = ${cText(c)}.`, `X nimmt nur ganze Werte an: die untere Grenze aufrunden, die obere abrunden — nach innen.`],
    musterloesungHtml: `${kennText(v)} &gt; 3 ✓<br>${cText(c)} · σ ≈ ${num(c * v.s)}: &nbsp; μ − ${cText(c)}σ ≈ ${num(w.lo)}, &nbsp; μ + ${cText(c)}σ ≈ ${num(w.hi)}<br>` +
      `Nach innen gerundet: <strong>${w.a} ≤ X ≤ ${w.b}</strong>`,
  };
}

// M2 — 1/√n-Gesetz: wie viele Versuche für ein schmaleres Intervall?
const M2_TEIL = { 2: "halb so breit", 3: "ein Drittel so breit", 4: "ein Viertel so breit", 5: "ein Fünftel so breit", 10: "ein Zehntel so breit" };
const M2_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n0 of [50, 80, 100, 120, 150, 200, 250, 300, 400, 500]) for (const f of [2, 3, 4, 5, 10]) out.push({ n0, f });
  return out;
});
function generateM2() {
  const werte = ({ n0, f }) => [n0 * f * f, n0 * f, Math.round(n0 * Math.sqrt(f)), Number.isInteger(n0 / (f * f)) ? n0 / (f * f) : NaN];
  const v = ohneKollision(M2_KANDIDATEN(), werte, 0.9);
  const { n0, f } = v, [w, linear, wurzel, kleiner] = werte(v);
  return {
    promptHtml: `Bei ${n0} Würfen einer Münze hat das 95-%-Prognoseintervall für die relative Häufigkeit eine bestimmte Breite. <strong>Wie oft muss man werfen, damit es nur noch ${M2_TEIL[f]} ist?</strong>`,
    correct: w, tolerance: 0.4, placeholder: "n = …",
    hinweis: hinweisAus([
      [linear, `Die Breite ist nicht umgekehrt proportional zu n, sondern zu √n: ${f}-mal so viele Würfe machen sie nur √${f}-mal so schmal.`],
      [wurzel, `Mal √${f} macht die Breite nur um den Faktor ${num(Math.sqrt(Math.sqrt(f)), 2)} kleiner. Damit √n ${f}-mal so groß wird, muss n ${f}²-mal so groß werden.`],
      [kleiner, `Mit weniger Würfen wird das Intervall breiter, nicht schmaler.`],
    ], 0.4, `Die Breite ist 2 · c · √(p · (1 − p) : n), also proportional zu ${bruch(1, "√n")}.`),
    tipps: [`Die Breite ist 2 · 1,96 · √(p · (1 − p)) : √n — p und c bleiben gleich, nur √n ändert sich.`, `Damit die Breite durch ${f} geteilt wird, muss √n mit ${f} malgenommen werden.`],
    musterloesungHtml: `Breite = 2 · 1,96 · √(0,25) : √n, also proportional zu ${bruch(1, "√n")}.<br>` +
      `${M2_TEIL[f]}: √n muss ${f}-mal so groß werden, n also ${f}² = ${f * f}-mal: ${n0} · ${f * f} = <strong>${num(w)}</strong> Würfe.<br>` +
      `<em>Probe:</em> √(0,25 : ${n0}) : √(0,25 : ${num(w)}) = √${f * f} = ${f} ✓`,
  };
}

// M3 — Konfidenzintervall mit der Näherung
const UMFRAGEN = [
  { text: (n, k) => `Von ${n} befragten Jugendlichen nutzen ${k} täglich ein bestimmtes Netzwerk.`, was: "den Anteil p der Nutzer unter allen Jugendlichen" },
  { text: (n, k) => `In einer Stichprobe von ${n} Bauteilen sind ${k} fehlerhaft.`, was: "den Ausschussanteil p der Produktion" },
  { text: (n, k) => `Von ${n} ausgesäten Samen keimen ${k}.`, was: "die Keimwahrscheinlichkeit p" },
];
const M3_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [100, 200, 250, 400, 500, 800, 1000, 1200, 1500, 2000]) {
    for (let k = 1; k < n; k++) {
      const h = k / n;
      // h mit höchstens zwei Nachkommastellen, Laplace-Bedingung mit h statt p.
      if (Math.abs(h * 100 - Math.round(h * 100)) > 1e-9 || n * h * (1 - h) <= 9 || h < 0.05 || h > 0.95) continue;
      for (const { g, c } of GAMMA) for (let t = 0; t < UMFRAGEN.length; t++) out.push({ n, k, g, c, t });
    }
  }
  return out;
});
function m3Fehler(h, n, c) {
  const sH = Math.sqrt((h * (1 - h)) / n);
  return [
    [h - sH, h + sH, "Das ist nur h ± σ<sub>H</sub> — ohne den Faktor c. Für das Konfidenzniveau wird σ<sub>H</sub> mit c malgenommen."],
    [h - (c * h * (1 - h)) / n, h + (c * h * (1 - h)) / n, "Die Wurzel fehlt: c · √(h · (1 − h) : n), nicht c · h · (1 − h) : n."],
    [h - (c * Math.sqrt(h * (1 - h))) / n, h + (c * Math.sqrt(h * (1 - h))) / n, "Durch n statt durch √n geteilt: Das n steht unter der Wurzel, √(h · (1 − h) : n)."],
  ];
}
const M3_GESIEBT = gesiebt(M3_KANDIDATEN, ({ n, k, c }) => {
  const h = k / n, iv = kiNaeherung(h, n, c), f = m3Fehler(h, n, c);
  return [[iv.pu, ...f.map((x) => x[0])], [iv.po, ...f.map((x) => x[1])]];
}, EPS);
function generateM3() {
  const v = pick(M3_GESIEBT());
  const { n, k, g, c, t } = v, h = k / n, iv = kiNaeherung(h, n, c), f = m3Fehler(h, n, c), u = UMFRAGEN[t];
  return {
    promptHtml: `${u.text(num(n), num(k))} <strong>Bestimme das ${g}-%-Konfidenzintervall für ${u.was} mit der Näherungsformel.</strong> Runde die Grenzen auf vier Nachkommastellen.`,
    felder: [
      feld("untere Grenze =", iv.pu, TOL, f.map((x) => [x[0], x[2]]), `Untere Grenze: h − c · √(h · (1 − h) : n) mit c = ${cText(c)}.`, "p_u"),
      feld("obere Grenze =", iv.po, TOL, f.map((x) => [x[1], x[2]]), `Obere Grenze: h + c · √(h · (1 − h) : n) mit c = ${cText(c)}.`, "p_o"),
    ],
    tipps: [`h = k : n = ${k} : ${n}; für ${g} % ist c = ${cText(c)}.`, `Konfidenzintervall nach der Näherung: h ± c · √(h · (1 − h) : n).`],
    musterloesungHtml: `h = ${num(k)} : ${num(n)} = ${num(h, 3)}; &nbsp; n · h · (1 − h) = ${num(n * h * (1 - h), 2)} &gt; 9 ✓<br>` +
      `√(${num(h, 3)} · ${num(1 - h, 3)} : ${num(n)}) ≈ ${num(Math.sqrt((h * (1 - h)) / n), 6)}, mal ${cText(c)}: ≈ ${num(iv.r, 6)}<br>` +
      `Konfidenzintervall: <strong>[${num(iv.pu)}; ${num(iv.po)}]</strong>`,
  };
}

// M4 (LK) — die Grenzen genau
const M4_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [20, 25, 30, 40, 50, 60, 80, 100]) {
    for (let k = 1; k < n; k++) {
      const h = k / n;
      if (Math.abs(h * 100 - Math.round(h * 100)) > 1e-9 || h < 0.1 || h > 0.9) continue;
      for (const { g, c } of GAMMA) out.push({ n, k, g, c });
    }
  }
  return out;
});
function generateM4() {
  const werte = ({ n, k, c }) => {
    const h = k / n, e = kiGenau(h, n, c), na = kiNaeherung(h, n, c), cq = kiGenau(h, n, c, false);
    return [[e.pu, na.pu, cq.pu], [e.po, na.po, cq.po]];
  };
  const v = ohneFeldKollision(M4_KANDIDATEN(), werte, EPS);
  const { n, k, g, c } = v, h = k / n, e = kiGenau(h, n, c), [[, naU, cqU], [, naO, cqO]] = werte(v);
  const hinNa = "Das ist die Näherung h ± c · √(h · (1 − h) : n). Gefragt sind die genauen Grenzen — die Lösungen der quadratischen Gleichung.";
  const hinCq = "Auf der rechten Seite steht c², nicht c: Beim Quadrieren wird aus c · √(…) der Faktor c² · (…).";
  return {
    promptHtml: `In ${n} Versuchen gab es ${k} Treffer. <strong>Bestimme das ${g}-%-Konfidenzintervall für p genau</strong>: Seine Grenzen sind die Lösungen von (h − p)² = ${bruch("c²", "n")} · p · (1 − p) mit c = ${cText(c)}. Runde auf vier Nachkommastellen.`,
    felder: [
      feld("p<sub>u</sub> =", e.pu, TOL, [[naU, hinNa], [cqU, hinCq]], "Ordnen: (1 + c² : n) · p² − (2h + c² : n) · p + h² = 0, durch (1 + c² : n) teilen, pq-Formel.", "p_u"),
      feld("p<sub>o</sub> =", e.po, TOL, [[naO, hinNa], [cqO, hinCq]], "Ordnen: (1 + c² : n) · p² − (2h + c² : n) · p + h² = 0, durch (1 + c² : n) teilen, pq-Formel.", "p_o"),
    ],
    tipps: [`h = ${k} : ${n} = ${num(h, 2)}, c² : n = ${cText(c)}² : ${n}.`, `(1 + c² : n) · p² − (2h + c² : n) · p + h² = 0 durch (1 + c² : n) teilen, dann p = −P : 2 ± √((P : 2)² − Q).`],
    musterloesungHtml: `h = ${num(h, 2)}, c² : n = ${num(c * c, 4)} : ${n} ≈ ${num(e.q, 6)}<br>` +
      `${num(1 + e.q, 6)} · p² − ${num(2 * h + e.q, 6)} · p + ${num(h * h, 4)} = 0 &nbsp; → &nbsp; P ≈ ${num(e.P, 6)}, Q ≈ ${num(e.Q, 6)}<br>` +
      `p = ${num(e.m, 6)} ∓ √(${num(e.m, 6)}² − ${num(e.Q, 6)}) ≈ ${num(e.m, 6)} ∓ ${num(e.r, 6)}<br>` +
      `<strong>p<sub>u</sub> ≈ ${num(e.pu)}, p<sub>o</sub> ≈ ${num(e.po)}</strong> &nbsp; <span class="progress-note">(Näherung: [${num(naU)}; ${num(naO)}])</span>`,
  };
}

// ================= schwierig =================

// S1 — genaue Wahrscheinlichkeit einer σ-Umgebung
const S1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const k of KETTEN) for (const c of [1, 2, 1.64, 1.96]) if (k.n <= 600) out.push({ ...k, c });
  return out;
});
function s1Werte({ n, p, mu, s, c }) {
  const lo = mu - c * s, hi = mu + c * s, a = Math.max(0, nachInnenUnten(lo)), b = Math.min(n, nachInnenOben(hi));
  const aA = Math.floor(lo + 1e-9), bA = Math.ceil(hi - 1e-9);
  return { lo, hi, a, b, w: F(n, p, b) - F(n, p, a - 1), regel: 2 * Phi(c) - 1, ohneA: F(n, p, b) - F(n, p, a), aussen: aA === a && bA === b ? NaN : F(n, p, bA) - F(n, p, aA - 1) };
}
const S1_GESIEBT = gesiebt(S1_KANDIDATEN, (x) => { const w = s1Werte(x); return [[w.w, w.regel, w.ohneA, w.aussen]]; }, EPS);
function generateS1() {
  const v = pick(S1_GESIEBT());
  const { n, p, c } = v, w = s1Werte(v);
  return {
    promptHtml: `X ist binomialverteilt mit n = ${n} und p = ${num(p, 2)}. <strong>Berechne genau, mit welcher Wahrscheinlichkeit X in der ${cText(c)}σ-Umgebung von μ liegt</strong> — mit der kumulierten Binomialverteilung, nicht mit der σ-Regel. Runde auf vier Nachkommastellen.`,
    correct: w.w, tolerance: TOL, placeholder: "P = …",
    hinweis: hinweisAus([
      [w.regel, `Das ist der Wert der σ-Regel, Φ(${cText(c)}) − Φ(−${cText(c)}). Gefragt ist der genaue Wert: die Säulen von ${w.a} bis ${w.b} addiert.`],
      [w.ohneA, `Dir fehlt die Säule ${w.a}: P(${w.a} ≤ X ≤ ${w.b}) = F(${n}; ${num(p, 2)}; ${w.b}) − F(${n}; ${num(p, 2)}; <strong>${w.a - 1}</strong>), nicht − F(…; ${w.a}).`],
      [w.aussen, `Die Grenzen sind nach außen gerundet. Zur Umgebung gehören nur die ganzen Zahlen von ${w.a} bis ${w.b}.`],
    ], TOL, `Erst die ganzen Grenzen a = ${"⌈"}μ − cσ⌉ und b = ⌊μ + cσ⌋, dann F(n; p; b) − F(n; p; a − 1).`),
    tipps: [`Grenzen der Umgebung ausrechnen und nach innen runden.`, `P(a ≤ X ≤ b) = F(n; p; b) − F(n; p; a − 1) — mit dem Rechner oder der Tabelle.`],
    musterloesungHtml: `${kennText(v)}<br>μ − ${cText(c)}σ ≈ ${num(w.lo)}, μ + ${cText(c)}σ ≈ ${num(w.hi)} &nbsp; → &nbsp; ${w.a} ≤ X ≤ ${w.b}<br>` +
      `P(${w.a} ≤ X ≤ ${w.b}) = F(${n}; ${num(p, 2)}; ${w.b}) − F(${n}; ${num(p, 2)}; ${w.a - 1}) ≈ ${num(F(n, p, w.b))} − ${num(F(n, p, w.a - 1))} ≈ <strong>${num(w.w)}</strong><br>` +
      `<span class="progress-note">Die σ-Regel gibt ${num(w.regel)} — eine Näherung.</span>`,
  };
}

// S2 — Prognoseintervall für die relative Häufigkeit
const S2_SITUATIONEN = [
  { p: 1 / 6, pText: bruch(1, 6), text: (n) => `Ein Würfel wird ${n}-mal geworfen; H ist der Anteil der Sechsen.` },
  { p: 0.5, pText: "0,5", text: (n) => `Eine Münze wird ${n}-mal geworfen; H ist der Anteil der Wappen.` },
  { p: 0.3, pText: "0,3", text: (n) => `Ein Glücksrad zeigt mit der Wahrscheinlichkeit 0,3 „Gewinn“ und wird ${n}-mal gedreht; H ist der Anteil der Gewinne.` },
  { p: 0.25, pText: "0,25", text: (n) => `Ein Viertel aller Lose gewinnt. Es werden ${n} Lose gezogen; H ist der Anteil der Gewinnlose.` },
];
const S2_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let t = 0; t < S2_SITUATIONEN.length; t++) for (const n of [100, 150, 200, 300, 400, 500, 600, 900, 1200, 1500]) for (const { g, c } of GAMMA) if (n * S2_SITUATIONEN[t].p * (1 - S2_SITUATIONEN[t].p) > 9) out.push({ t, n, g, c });
  return out;
});
function s2Fehler(p, n, c) {
  return [
    [p - (c * p * (1 - p)) / n, p + (c * p * (1 - p)) / n, "Die Wurzel fehlt: c · √(p · (1 − p) : n)."],
    [p - (c * Math.sqrt(p * (1 - p))) / n, p + (c * Math.sqrt(p * (1 - p))) / n, "Durch n statt durch √n geteilt: σ : n = √(n · p · (1 − p)) : n = √(p · (1 − p) : n)."],
    [p - Math.sqrt((p * (1 - p)) / n), p + Math.sqrt((p * (1 - p)) / n), "Das ist nur p ± σ<sub>H</sub>. Für die Sicherheitswahrscheinlichkeit kommt der Faktor c dazu."],
  ];
}
function generateS2() {
  const v = ohneFeldKollision(S2_KANDIDATEN(), ({ t, n, c }) => {
    const p = S2_SITUATIONEN[t].p, r = c * Math.sqrt((p * (1 - p)) / n), f = s2Fehler(p, n, c);
    return [[p - r, ...f.map((x) => x[0])], [p + r, ...f.map((x) => x[1])]];
  }, EPS);
  const { t, n, g, c } = v, S = S2_SITUATIONEN[t], p = S.p, sH = Math.sqrt((p * (1 - p)) / n), r = c * sH, f = s2Fehler(p, n, c);
  return {
    promptHtml: `${S.text(n)} <strong>Bestimme das ${g}-%-Prognoseintervall für H.</strong> Runde die Grenzen auf vier Nachkommastellen.`,
    felder: [
      feld("untere Grenze =", p - r, TOL, f.map((x) => [x[0], x[2]]), `p − c · √(p · (1 − p) : n) mit c = ${cText(c)}.`, "von"),
      feld("obere Grenze =", p + r, TOL, f.map((x) => [x[1], x[2]]), `p + c · √(p · (1 − p) : n) mit c = ${cText(c)}.`, "bis"),
    ],
    tipps: [`E(H) = p und σ<sub>H</sub> = √(p · (1 − p) : n).`, `Prognoseintervall: p ± ${cText(c)} · σ<sub>H</sub>.`],
    musterloesungHtml: `p = ${S.pText}, σ = √(${n} · p · (1 − p)) ≈ ${num(Math.sqrt(n * p * (1 - p)))} &gt; 3 ✓<br>` +
      `σ<sub>H</sub> = √(p · (1 − p) : ${n}) ≈ ${num(sH, 6)}, &nbsp; ${cText(c)} · σ<sub>H</sub> ≈ ${num(r, 6)}<br>` +
      `<strong>${num(p - r)} ≤ H ≤ ${num(p + r)}</strong>`,
  };
}

// S3 — ab wie vielen Stimmen ist die Mehrheit gesichert?
function kleinstesKUeber(n, c, faktor = c) {
  for (let k = Math.floor(n / 2) + 1; k <= n; k++) {
    const h = k / n;
    if (h - faktor * Math.sqrt((h * (1 - h)) / n) > 0.5) return k;
  }
  return NaN;
}
const S3_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500]) for (const { g, c } of GAMMA) out.push({ n, g, c });
  return out;
});
function generateS3() {
  const werte = ({ n, c }) => {
    const k = kleinstesKUeber(n, c);
    // Mit dem Prognoseintervall um 0,5 statt mit dem Konfidenzintervall um h gerechnet: oft dieselbe Zahl —
    // dann ist es kein Fehler, und es steht NaN in der Liste.
    const prog = Math.floor(n * (0.5 + c * Math.sqrt(0.25 / n)) + 1e-9) + 1;
    return [k, Math.floor(n / 2) + 1, prog === k ? NaN : prog, kleinstesKUeber(n, c, 1)];
  };
  const v = ohneKollision(S3_KANDIDATEN(), werte, 0.9);
  const { n, g, c } = v, [k, mehr, , ohneC] = werte(v), h = k / n, iv = kiNaeherung(h, n, c), h1 = (k - 1) / n, iv1 = kiNaeherung(h1, n, c);
  return {
    promptHtml: `Vor einer Wahl werden ${n} Wahlberechtigte befragt. <strong>Wie viele müssen mindestens Partei A nennen, damit das ${g}-%-Konfidenzintervall (Näherung) für ihren Stimmenanteil ganz über 0,5 liegt?</strong>`,
    correct: k, tolerance: 0.4, placeholder: "k = …",
    hinweis: hinweisAus([
      [mehr, `Damit hat A in der Stichprobe die Mehrheit. Das Konfidenzintervall reicht aber noch unter 0,5 — der wahre Anteil könnte darunter liegen.`],
      [ohneC, `Mit h − σ<sub>H</sub> &gt; 0,5 fehlt der Faktor c = ${cText(c)}: Die untere Grenze ist h − ${cText(c)} · √(h · (1 − h) : n).`],
    ], 0.4, `Gesucht ist das kleinste k, bei dem h − ${cText(c)} · √(h · (1 − h) : n) &gt; 0,5 ist, mit h = k : ${n}. Probiere Werte von k aus.`),
    tipps: [`Die untere Grenze des Konfidenzintervalls ist h − ${cText(c)} · √(h · (1 − h) : n). Sie muss größer als 0,5 sein.`, `Bei h nahe 0,5 ist √(h · (1 − h) : n) ≈ √(0,25 : ${n}) — das gibt einen Startwert; dann k in Einerschritten prüfen.`],
    musterloesungHtml: `Bei k = ${k}: h = ${num(h)}, untere Grenze ${num(h)} − ${num(iv.r, 6)} ≈ <strong>${num(iv.pu)}</strong> &gt; 0,5 ✓<br>` +
      `Bei k = ${k - 1}: h = ${num(h1)}, untere Grenze ≈ ${num(iv1.pu)} ≤ 0,5 ✗<br>` +
      `Also mindestens <strong>${k}</strong> Nennungen.`,
  };
}

// S4 (LK) — Stichprobenumfang mit Vorwissen
const S4_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const d of [0.01, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05]) for (const H of [5, 10, 15, 20, 25, 30, 35, 40, 60, 70, 80]) for (const { g, c } of GAMMA) out.push({ d, H, g, c });
  return out;
});
function generateS4() {
  const werte = ({ d, H, c }) => {
    const r = nMindest(c, H * (100 - H), 10000, d), r0 = nMindest(c, 1, 4, d);
    return [r.n, r.glatt ? NaN : r.n - 1, r0.n, Math.ceil((c * (H / 100) * (1 - H / 100)) / (d * d) - 1e-9)];
  };
  const v = ohneKollision(S4_KANDIDATEN(), werte, 0.9);
  const { d, H, g, c } = v, h = H / 100, r = nMindest(c, H * (100 - H), 10000, d), [w, ab, ohneVor, ohneQ] = werte(v);
  return {
    promptHtml: `Aus früheren Umfragen weiß man, dass der Anteil bei etwa ${num(h, 2)} liegt. <strong>Wie viele Personen müssen mindestens befragt werden, damit das ${g}-%-Konfidenzintervall höchstens ± ${num(d, 3)} um h reicht?</strong>`,
    correct: w, tolerance: 0.4, placeholder: "n = …",
    hinweis: hinweisAus([
      [ab, `Abgerundet: Mit ${num(ab)} Befragten ist die halbe Breite eine Spur größer als ${num(d, 3)}.`],
      [ohneVor, `Das ist der Umfang ohne Vorwissen (h · (1 − h) = 0,25). Mit dem vermuteten Anteil ist h · (1 − h) = ${num(h * (1 - h), 4)} kleiner — es reichen weniger.`],
      [ohneQ, `c steht im Quadrat: Aus c · √(h · (1 − h) : n) ≤ d folgt n ≥ c² · h · (1 − h) : d².`],
    ], 0.4, `n ≥ c² · h · (1 − h) : d², aufgerundet.`),
    tipps: [`Die halbe Breite ist c · √(h · (1 − h) : n). Sie soll höchstens ${num(d, 3)} sein.`, `n ≥ ${cText(c)}² · ${num(h, 2)} · ${num(1 - h, 2)} : ${num(d, 3)}² — aufrunden.`],
    musterloesungHtml: `n ≥ ${bruch(`${cText(c)}² · ${num(h, 2)} · ${num(1 - h, 2)}`, `${num(d, 3)}²`)} = ${bruch(num(c * c * h * (1 - h), 6), num(d * d, 6))} ${r.glatt ? "=" : "≈"} ${num(r.grenze, 2)}<br>` +
      `Aufgerundet: <strong>${num(w)}</strong> Personen. <span class="progress-note">Ohne Vorwissen wären es ${num(ohneVor)}.</span>`,
  };
}

// ================= komplex =================

// K1 — auffällige Ausschusszahlen
const K1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [400, 500, 600, 800, 1000, 1200, 1500, 2000]) for (const P of [4, 5, 8, 10, 12, 15]) {
    const p = P / 100;
    if (n * p * (1 - p) <= 9) continue;
    for (const { g, c } of GAMMA) out.push({ n, p, mu: n * p, s: Math.sqrt(n * p * (1 - p)), g, c });
  }
  return out;
});
function generateK1() {
  const werte = (x) => {
    const w = m1Werte(x);
    return [[w.a - 1, w.a, nachInnenUnten(x.mu - x.s) - 1], [w.b + 1, w.b, nachInnenOben(x.mu + x.s) + 1]];
  };
  const v = ohneFeldKollision(K1_KANDIDATEN(), werte, 0.9);
  const { n, p, g, c } = v, w = m1Werte(v), [[, aIn, aOhneC], [, bIn, bOhneC]] = werte(v);
  return {
    promptHtml: `Eine Maschine produziert erfahrungsgemäß ${num(p * 100, 0)} % Ausschuss. Jeden Tag werden ${n} Teile geprüft. Auffällig ist eine Ausschusszahl, die außerhalb des ${g}-%-Prognoseintervalls liegt. <strong>Gib die größte auffällige Zahl unterhalb und die kleinste auffällige Zahl oberhalb des Intervalls an.</strong>`,
    felder: [
      feld("größte auffällige Zahl unten =", w.a - 1, 0.4, [[aIn, `${aIn} liegt noch im Prognoseintervall (es beginnt bei ${w.a}). Auffällig ist erst der Wert darunter.`], [aOhneC, `Das ist mit μ − σ gerechnet. Für ${g} % braucht man μ − ${cText(c)} · σ.`]], `Erst das Prognoseintervall a ≤ X ≤ b bestimmen; auffällig unten ist a − 1.`, "a − 1"),
      feld("kleinste auffällige Zahl oben =", w.b + 1, 0.4, [[bIn, `${bIn} liegt noch im Prognoseintervall (es endet bei ${w.b}). Auffällig ist erst der Wert darüber.`], [bOhneC, `Das ist mit μ + σ gerechnet. Für ${g} % braucht man μ + ${cText(c)} · σ.`]], `Erst das Prognoseintervall a ≤ X ≤ b bestimmen; auffällig oben ist b + 1.`, "b + 1"),
    ],
    tipps: [`X = Anzahl der Ausschussteile ist binomialverteilt mit n = ${n} und p = ${num(p, 2)}.`, `Prognoseintervall: μ ± ${cText(c)} · σ, nach innen gerundet. Auffällig sind die Werte direkt außerhalb.`],
    musterloesungHtml: `${kennText(v)} &gt; 3 ✓<br>μ ± ${cText(c)}σ: [${num(w.lo)}; ${num(w.hi)}] → Prognoseintervall ${w.a} ≤ X ≤ ${w.b}<br>` +
      `Auffällig: höchstens <strong>${w.a - 1}</strong> oder mindestens <strong>${w.b + 1}</strong> Ausschussteile.`,
  };
}

// K2 — wie oft würfeln?
const K2_SITUATIONEN = [
  { pqZ: 5, pqN: 36, text: "die relative Häufigkeit der Sechsen beim Würfeln", pText: bruch(1, 6), pq: "5 : 36" },
  { pqZ: 1, pqN: 4, text: "die relative Häufigkeit der Wappen beim Münzwurf", pText: "0,5", pq: "0,25" },
  { pqZ: 21, pqN: 100, text: "die relative Häufigkeit der Gewinne an einem Glücksrad mit p = 0,3", pText: "0,3", pq: "0,21" },
  { pqZ: 9, pqN: 100, text: "die relative Häufigkeit der Treffer bei p = 0,1", pText: "0,1", pq: "0,09" },
];
const K2_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let t = 0; t < K2_SITUATIONEN.length; t++) for (const d of [0.01, 0.02, 0.025, 0.03, 0.04, 0.05]) for (const { g, c } of GAMMA) out.push({ t, d, g, c });
  return out;
});
function generateK2() {
  const werte = ({ t, d, c }) => {
    const S = K2_SITUATIONEN[t], r = nMindest(c, S.pqZ, S.pqN, d), r0 = nMindest(c, 1, 4, d);
    return [r.n, r.glatt ? NaN : r.n - 1, S.pqZ * 4 === S.pqN ? NaN : r0.n, Math.ceil((c * S.pqZ) / S.pqN / (d * d) - 1e-9)];
  };
  const v = ohneKollision(K2_KANDIDATEN(), werte, 0.9);
  const { t, d, g, c } = v, S = K2_SITUATIONEN[t], r = nMindest(c, S.pqZ, S.pqN, d), [w, ab, mitViertel, ohneQ] = werte(v);
  return {
    promptHtml: `<strong>Wie viele Versuche braucht man mindestens, damit ${S.text} mit ${g} % Wahrscheinlichkeit um höchstens ${num(d, 3)} von p abweicht?</strong>`,
    correct: w, tolerance: 0.4, placeholder: "n = …",
    hinweis: hinweisAus([
      [ab, `Abgerundet: Mit ${num(ab)} Versuchen ist ${cText(c)} · σ<sub>H</sub> eine Spur größer als ${num(d, 3)}.`],
      [mitViertel, `Hier ist p bekannt — p · (1 − p) = ${S.pq} ist kleiner als 0,25, und der sichere Ersatzwert 0,25 verschenkt Versuche.`],
      [ohneQ, `c steht im Quadrat: Aus c · √(p · (1 − p) : n) ≤ d folgt n ≥ c² · p · (1 − p) : d².`],
    ], 0.4, `Das Prognoseintervall p ± c · √(p · (1 − p) : n) soll höchstens ± ${num(d, 3)} reichen: nach n auflösen und aufrunden.`),
    tipps: [`Die relative Häufigkeit liegt mit ${g} % in p ± ${cText(c)} · √(p · (1 − p) : n).`, `${cText(c)} · √(p · (1 − p) : n) ≤ ${num(d, 3)} nach n auflösen: n ≥ ${cText(c)}² · p · (1 − p) : ${num(d, 3)}².`],
    musterloesungHtml: `p = ${S.pText}, p · (1 − p) = ${S.pq}<br>${cText(c)} · √(p · (1 − p) : n) ≤ ${num(d, 3)} &nbsp; ⟺ &nbsp; n ≥ ${bruch(`${cText(c)}² · ${S.pq}`, `${num(d, 3)}²`)} ${r.glatt ? "=" : "≈"} ${num(r.grenze, 2)}<br>` +
      `Aufgerundet: <strong>${num(w)}</strong> Versuche. <em>Probe:</em> ${cText(c)} · √(${S.pq} : ${num(w)}) ≈ ${num(c * Math.sqrt(S.pqZ / S.pqN / w), 5)} ≤ ${num(d, 3)} ✓`,
  };
}

// K3 — wie viele wurden befragt? (Umkehraufgabe mit Probe)
const K3_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [300, 400, 500, 600, 750, 800, 1000, 1200, 1500, 2000]) for (const H of [20, 25, 30, 35, 40, 42, 45, 48, 52, 55, 60]) for (const { g, c } of GAMMA) out.push({ n, H, g, c });
  return out;
});
function k3Werte({ n, H, c }) {
  const h = H / 100, r = Math.round(c * Math.sqrt((h * (1 - h)) / n) * 1e4) / 1e4;
  const w = (c * c * h * (1 - h)) / (r * r);
  return { h, r, w, tol: Math.max(1, 0.004 * w), voll: w / 4, ohneC: (h * (1 - h)) / (r * r), ohneQ: (c * h * (1 - h)) / (r * r) };
}
function generateK3() {
  // Verglichen wird im Verhältnis zur Lösung: Die Toleranz wächst mit n (0,4 %), die Abstände der Fehlerwerte
  // ebenso — bei c = 1,96 liegen w : 4 und w : c² nur 1 % von w auseinander.
  const v = ohneKollision(K3_KANDIDATEN(), (x) => { const w = k3Werte(x); return [1, w.voll / w.w, w.ohneC / w.w, w.ohneQ / w.w]; }, 0.009);
  const { g, c } = v, w = k3Werte(v), lo = w.h - w.r, hi = w.h + w.r;
  return {
    promptHtml: `Ein Institut meldet: „${num(w.h * 100, 0)} % der Befragten sind dafür; das ${g}-%-Konfidenzintervall reicht von ${festeStellen(lo)} bis ${festeStellen(hi)}.“ Gerechnet wurde mit der Näherungsformel. <strong>Wie viele Personen wurden etwa befragt?</strong>`,
    correct: w.w, tolerance: w.tol, placeholder: "n ≈ …",
    hinweis: hinweisAus([
      [w.voll, `Du hast mit der ganzen Breite ${num(2 * w.r)} gerechnet. In c · √(h · (1 − h) : n) steckt die halbe Breite ${num(w.r)}.`],
      [w.ohneC, `Der Faktor c = ${cText(c)} fehlt: Die halbe Breite ist c · √(h · (1 − h) : n), nicht nur √(h · (1 − h) : n).`],
      [w.ohneQ, `c steht im Quadrat: n = c² · h · (1 − h) : r².`],
    ], w.tol, `h ist die Mitte, die halbe Breite r = c · √(h · (1 − h) : n). Nach n auflösen.`),
    tipps: [`Mitte: h = ${num(w.h, 2)}; halbe Breite: r = (${festeStellen(hi)} − ${festeStellen(lo)}) : 2 = ${num(w.r)}.`, `r = ${cText(c)} · √(h · (1 − h) : n) nach n auflösen: n = ${cText(c)}² · h · (1 − h) : r².`],
    musterloesungHtml: `h = (${festeStellen(lo)} + ${festeStellen(hi)}) : 2 = ${num(w.h, 2)}, &nbsp; r = (${festeStellen(hi)} − ${festeStellen(lo)}) : 2 = ${num(w.r)}<br>` +
      `n = ${bruch(`${cText(c)}² · ${num(w.h, 2)} · ${num(1 - w.h, 2)}`, `${num(w.r)}²`)} ≈ <strong>${num(w.w, 0)}</strong> (die Grenzen sind gerundet, deshalb „etwa“)<br>` +
      `<em>Probe:</em> ${cText(c)} · √(${num(w.h, 2)} · ${num(1 - w.h, 2)} : ${num(Math.round(w.w))}) ≈ ${num(c * Math.sqrt((w.h * (1 - w.h)) / Math.round(w.w)))} ≈ r ✓`,
  };
}

// K4 (LK) — (fast) kein Treffer: die obere Grenze genau
const K4_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [20, 25, 30, 40, 50, 60, 75]) for (const k of [0, 1, 2]) for (const { g, c } of GAMMA) out.push({ n, k, g, c });
  return out;
});
function generateK4() {
  const werte = ({ n, k, c }) => {
    const h = k / n, e = kiGenau(h, n, c);
    return [e.po, kiNaeherung(h, n, c).po, kiGenau(h, n, c, false).po, k === 0 ? (c * c) / n : NaN];
  };
  const v = ohneKollision(K4_KANDIDATEN(), werte, EPS);
  const { n, k, g, c } = v, h = k / n, e = kiGenau(h, n, c), [w, nae, cq, ohneTeilen] = werte(v);
  const ding = k === 0 ? "kein einziges Teil" : k === 1 ? "genau ein Teil" : "genau zwei Teile";
  return {
    promptHtml: `Von ${n} geprüften Teilen ist ${ding} defekt. <strong>Bestimme die obere Grenze p<sub>o</sub> des ${g}-%-Konfidenzintervalls für den Ausschussanteil genau</strong> — als Lösung von (h − p)² = ${bruch("c²", "n")} · p · (1 − p). Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL, placeholder: "p_o = …",
    hinweis: hinweisAus([
      [nae, k === 0 ? "Die Näherung liefert bei h = 0 das Intervall [0; 0] — unbrauchbar. Genau ist die obere Grenze positiv." : "Das ist die Näherung h + c · √(h · (1 − h) : n). Bei so kleinem h taugt nur die genaue Rechnung."],
      [cq, "Auf der rechten Seite steht c², nicht c."],
      [ohneTeilen, `Bei h = 0 heißt die Gleichung (1 + c² : n) · p² − (c² : n) · p = 0, also p = (c² : n) : (1 + c² : n). Das Teilen durch 1 + c² : n fehlt.`],
    ], TOL, "Ordnen: (1 + c² : n) · p² − (2h + c² : n) · p + h² = 0; die größere Lösung ist p_o."),
    tipps: [`h = ${k} : ${n}; c² : n = ${cText(c)}² : ${n}.`, k === 0 ? "Bei h = 0 lässt sich p ausklammern: p · ((1 + c² : n) · p − c² : n) = 0." : "Durch (1 + c² : n) teilen und die pq-Formel anwenden; p_o ist die größere Lösung."],
    musterloesungHtml: `h = ${num(h, 4)}, c² : n ≈ ${num(e.q, 6)}<br>` +
      (k === 0
        ? `(1 + ${num(e.q, 6)}) · p² − ${num(e.q, 6)} · p = 0 &nbsp; → &nbsp; p = 0 oder p = ${bruch(num(e.q, 6), num(1 + e.q, 6))}<br>`
        : `${num(1 + e.q, 6)} · p² − ${num(2 * h + e.q, 6)} · p + ${num(h * h, 6)} = 0 &nbsp; → &nbsp; p = ${num(e.m, 6)} ± ${num(e.r, 6)}<br>`) +
      `<strong>p<sub>o</sub> ≈ ${num(e.po)}</strong> — der Ausschussanteil kann also bis etwa ${num(e.po * 100, 1)} % betragen.<br>` +
      `<em>Probe:</em> (${num(h, 4)} − ${num(e.po)})² ≈ ${num((h - e.po) ** 2, 6)} und ${num(e.q, 6)} · ${num(e.po)} · ${num(1 - e.po)} ≈ ${num(e.q * e.po * (1 - e.po), 6)} ✓`,
  };
}

export const AUFGABEN = [
  { schwierigkeit: "einfach", titel: "Eine σ-Umgebung", abschnitt: "sec-umgebung", generate: generateE1 },
  { schwierigkeit: "einfach", titel: "Streuung der relativen Häufigkeit", abschnitt: "sec-relativ", generate: generateE2 },
  { schwierigkeit: "einfach", titel: "Wie viele Intervalle verfehlen p?", abschnitt: "sec-deutung", generate: generateE3 },
  { schwierigkeit: "einfach", titel: "Umfang ohne Vorwissen", abschnitt: "sec-umfang", generate: generateE4 },
  { schwierigkeit: "mittel", titel: "Prognoseintervall für X", abschnitt: "sec-umgebung", generate: generateM1 },
  { schwierigkeit: "mittel", titel: "Schmaler durch mehr Versuche", abschnitt: "sec-relativ", generate: generateM2 },
  { schwierigkeit: "mittel", titel: "Konfidenzintervall — Näherung", abschnitt: "sec-konfidenz", generate: generateM3 },
  { schwierigkeit: "mittel", titel: "Konfidenzintervall — genau", abschnitt: "sec-rechnerisch", generate: generateM4 },
  { schwierigkeit: "schwierig", titel: "Wie wahrscheinlich ist die Umgebung genau?", abschnitt: "sec-umgebung", generate: generateS1 },
  { schwierigkeit: "schwierig", titel: "Prognoseintervall für den Anteil", abschnitt: "sec-relativ", generate: generateS2 },
  { schwierigkeit: "schwierig", titel: "Mehrheit gesichert?", abschnitt: "sec-konfidenz", generate: generateS3 },
  { schwierigkeit: "schwierig", titel: "Umfang mit Vorwissen", abschnitt: "sec-umfang", generate: generateS4 },
  { schwierigkeit: "komplex", titel: "Auffällige Ausschusszahlen", abschnitt: "sec-umgebung", generate: generateK1 },
  { schwierigkeit: "komplex", titel: "Wie oft würfeln?", abschnitt: "sec-relativ", generate: generateK2 },
  { schwierigkeit: "komplex", titel: "Wie viele wurden befragt?", abschnitt: ["sec-konfidenz", "sec-deutung"], generate: generateK3 },
  { schwierigkeit: "komplex", titel: "Kein Treffer — und trotzdem eine Grenze", abschnitt: "sec-rechnerisch", generate: generateK4 },
];
