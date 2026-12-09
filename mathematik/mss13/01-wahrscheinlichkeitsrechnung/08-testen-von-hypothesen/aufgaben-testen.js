// Die sechzehn Übungsaufgaben zu „Testen von Hypothesen“ — vier je Stufe, eine davon jeweils für den
// Leistungskurs (sie übt Abschnitt 5 oder 6; mathematik/aufgaben.js markiert sie selbst).
//
//   einfach   — ein Schritt: Fehler 1. Art, Fehler 2. Art, Irrtumswahrscheinlichkeit eines zweiseitigen Tests,
//               LK: Güte bei einem wahren p.
//   mittel    — α und β zusammen, Ablehnungsbereich rechts- und linksseitig, LK: Grenze mit der Näherung.
//   schwierig — mit einer Stolperstelle: Alternativtest mit umgekehrter Richtung, Sachkontext (welche Seite?),
//               zweiseitiger Ablehnungsbereich (α : 2), LK: Fehler 2. Art beim Signifikanztest.
//   komplex   — Regel festlegen und β berechnen, kleinstes Niveau für eine Ablehnung, Annahmebereich beim
//               Würfel, LK: zweiseitig mit der Näherung.
//
// Alle Zahlen entstehen aus vorher gefilterten Listen, nie durch Verwerfen und Neuziehen. Wahrscheinlichkeiten
// haben vier Nachkommastellen (Toleranz 0,0006, Fehlerwerte mindestens 0,0015 auseinander), Grenzen sind ganz
// (Toleranz 0,4, Fehlerwerte mindestens 0,9 auseinander). F(n; p; k) nehmen die Lernenden aus dem Rechner.

"use strict";

// ---------- Zahlen ----------

const ZAHLFORMATE = new Map();
function zahlformat(stellen) {
  let f = ZAHLFORMATE.get(stellen);
  // Tausenderpunkt erst ab fünf Stellen, wie im Fließtext: 1000 Befragte, aber 10.000.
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
function nahe(val, soll, tol) {
  return Number.isFinite(val) && Number.isFinite(soll) && Math.abs(val - soll) <= tol;
}
function paarweiseVerschieden(werte, eps) {
  const echt = werte.filter((x) => Number.isFinite(x));
  return echt.every((x, i) => echt.every((y, j) => i === j || Math.abs(x - y) > eps));
}
function spaeter(bauen) {
  let liste = null;
  return () => (liste ??= bauen());
}
// Gesiebt wird einmal, beim ersten Würfeln, und dann nur noch gezogen — die Werte entstehen über viele Säulen.
// `gruppen` liefert je Eingabefeld die Liste aus Lösung und Fehlerwerten; nur innerhalb eines Feldes müssen sie
// verschieden sein.
function gesiebt(kandidaten, gruppen, eps) {
  return spaeter(() => {
    const alle = kandidaten();
    const sauber = alle.filter((k) => gruppen(k).every((g) => paarweiseVerschieden(g, eps)));
    if (alle.length > 20 && sauber.length < 2) throw new Error("Aufgabengenerator: fast alle Kandidaten kollidieren — vermutlich steht ein Wert doppelt in der Liste");
    if (!sauber.length) throw new Error("Aufgabengenerator ohne gültige Kandidaten");
    return sauber;
  });
}
function bruch(z, n) {
  return `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
}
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

export function parseZahl(raw) {
  if (raw == null) return NaN;
  let s = String(raw).trim().replace(/\s/g, "").replace(/−/g, "-").replace(/^g=|^k=/i, "");
  const prozent = s.endsWith("%");
  if (prozent) s = s.slice(0, -1);
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  s = s.replace(",", ".");
  if (!/^-?\d*\.?\d+$/.test(s)) return NaN;
  const v = parseFloat(s);
  return prozent ? v / 100 : v;
}

// ---------- Binomialverteilung und Grenzen ----------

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
// F(n; p; k) — mit einem Zwischenspeicher je (n, p): Die Siebe fragen dieselben Ketten viele Male ab.
const F_SPEICHER = new Map();
function F(n, p, k) {
  if (k < 0) return 0;
  if (k >= n) return 1;
  const s = n + "|" + p;
  let liste = F_SPEICHER.get(s);
  if (!liste) {
    liste = [];
    let t = 0;
    for (let i = 0; i <= n; i++) { t += B(n, p, i); liste.push(Math.min(1, t)); }
    F_SPEICHER.set(s, liste);
  }
  return liste[k];
}
const ab = (n, p, g) => 1 - F(n, p, g - 1);   // P(X ≥ g)
function grenzeRechts(n, p, alpha) {
  for (let g = 0; g <= n + 1; g++) if (ab(n, p, g) <= alpha + 1e-12) return g;
  return n + 1;
}
function grenzeLinks(n, p, alpha) {
  let g = -1;
  for (let k = 0; k <= n; k++) if (F(n, p, k) <= alpha + 1e-12) g = k;
  return g;
}
const Z1 = { 0.01: 2.33, 0.05: 1.64, 0.1: 1.28 };   // einseitig: Φ(z) = 1 − α
const Z2 = { 0.01: 2.58, 0.05: 1.96, 0.1: 1.64 };   // zweiseitig: Φ(z) = 1 − α : 2
const ALPHAS = [0.01, 0.05, 0.1];
const TOL = 0.0006, EPS = 0.0015;
const pz = (p) => num(p, 2);
const proz = (a) => num(a * 100, 0) + " %";

// ================= einfach =================

// E1 und E2 — Fehler 1. und 2. Art beim Alternativtest (kleine n, mit dem Rechner gut zu summieren)
const ALT_KLEIN = spaeter(() => {
  const out = [];
  for (const n of [10, 12, 15, 20, 25]) for (const [p0, p1] of [[0.1, 0.3], [0.2, 0.4], [0.2, 0.5], [0.25, 0.5], [0.3, 0.6], [0.4, 0.7], [0.5, 0.8]]) {
    for (let k = 1; k <= n; k++) {
      const a = ab(n, p0, k), b = F(n, p1, k - 1);
      if (a >= 0.01 && a <= 0.4 && b >= 0.01 && b <= 0.6) out.push({ n, p0, p1, k });
    }
  }
  return out;
});
function altText({ n, p0, p1, k }) {
  return `H<sub>0</sub>: p = ${pz(p0)}, H<sub>1</sub>: p = ${pz(p1)}, n = ${n}. Entscheidungsregel: Ab ${k} Treffern entscheidet man sich für H<sub>1</sub>, sonst für H<sub>0</sub>.`;
}
const E1_GESIEBT = gesiebt(ALT_KLEIN, ({ n, p0, p1, k }) => [[ab(n, p0, k), ab(n, p0, k + 1), F(n, p0, k - 1), B(n, p0, k), ab(n, p1, k)]], EPS);
function generateE1() {
  const v = pick(E1_GESIEBT()), { n, p0, p1, k } = v, w = ab(n, p0, k);
  return {
    promptHtml: `${altText(v)} <strong>Berechne die Wahrscheinlichkeit für einen Fehler 1. Art.</strong> Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL, placeholder: "α = …",
    hinweis: hinweisAus([
      [ab(n, p0, k + 1), `Das ist P(X ≥ ${k + 1}). Schon bei ${k} Treffern entscheidet man sich für H<sub>1</sub> — die Säule ${k} gehört dazu.`],
      [F(n, p0, k - 1), `Das ist die Wahrscheinlichkeit, H<sub>0</sub> richtig beizubehalten. Ein Fehler 1. Art verwirft H<sub>0</sub>: P(X ≥ ${k}).`],
      [B(n, p0, k), `Das ist nur P(X = ${k}). Zum Ablehnungsbereich gehören alle Werte ab ${k}.`],
      [ab(n, p1, k), `Mit p = ${pz(p1)} gerechnet. Beim Fehler 1. Art stimmt H<sub>0</sub> — also p = ${pz(p0)}.`],
    ], TOL, `Fehler 1. Art: H<sub>0</sub> stimmt, man entscheidet sich aber für H<sub>1</sub>.`),
    tipps: [`Ein Fehler 1. Art: H<sub>0</sub> stimmt (p = ${pz(p0)}), aber das Ergebnis liegt im Ablehnungsbereich {${k}, …, ${n}}.`, `α = P(X ≥ ${k}) = 1 − F(${n}; ${pz(p0)}; ${k - 1}).`],
    musterloesungHtml: `α = P<sub>${pz(p0)}</sub>(X ≥ ${k}) = 1 − F(${n}; ${pz(p0)}; ${k - 1}) ≈ 1 − ${num(F(n, p0, k - 1))} ≈ <strong>${num(w)}</strong>`,
  };
}
const E2_GESIEBT = gesiebt(ALT_KLEIN, ({ n, p0, p1, k }) => [[F(n, p1, k - 1), F(n, p1, k), ab(n, p1, k), F(n, p0, k - 1)]], EPS);
function generateE2() {
  const v = pick(E2_GESIEBT()), { n, p0, p1, k } = v, w = F(n, p1, k - 1);
  return {
    promptHtml: `${altText(v)} <strong>Berechne die Wahrscheinlichkeit für einen Fehler 2. Art.</strong> Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL, placeholder: "β = …",
    hinweis: hinweisAus([
      [F(n, p1, k), `Das ist P(X ≤ ${k}). Bei ${k} Treffern entscheidet man sich schon für H<sub>1</sub> — H<sub>0</sub> bleibt nur bei höchstens ${k - 1}.`],
      [ab(n, p1, k), `Das ist die Wahrscheinlichkeit, H<sub>1</sub> richtig zu erkennen. Ein Fehler 2. Art behält H<sub>0</sub> bei: P(X ≤ ${k - 1}).`],
      [F(n, p0, k - 1), `Mit p = ${pz(p0)} gerechnet. Beim Fehler 2. Art stimmt H<sub>1</sub> — also p = ${pz(p1)}.`],
    ], TOL, `Fehler 2. Art: H<sub>1</sub> stimmt, man bleibt aber bei H<sub>0</sub>.`),
    tipps: [`Ein Fehler 2. Art: H<sub>1</sub> stimmt (p = ${pz(p1)}), aber das Ergebnis liegt im Annahmebereich {0, …, ${k - 1}}.`, `β = P(X ≤ ${k - 1}) = F(${n}; ${pz(p1)}; ${k - 1}).`],
    musterloesungHtml: `β = P<sub>${pz(p1)}</sub>(X ≤ ${k - 1}) = F(${n}; ${pz(p1)}; ${k - 1}) ≈ <strong>${num(w)}</strong>`,
  };
}

// E3 — Irrtumswahrscheinlichkeit eines zweiseitigen Tests
const E3_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [10, 12, 15, 16, 20, 24, 25, 30]) for (const p0 of [0.2, 0.25, 0.3, 0.4, 0.5]) {
    const mu = n * p0;
    for (let a = 0; a < mu; a++) for (let b = Math.ceil(mu) + 1; b <= n; b++) {
      const al = F(n, p0, a) + ab(n, p0, b);
      if (al >= 0.01 && al <= 0.15 && F(n, p0, a) > 0.002 && ab(n, p0, b) > 0.002) out.push({ n, p0, a, b });
    }
  }
  return out;
});
const E3_GESIEBT = gesiebt(E3_KANDIDATEN, ({ n, p0, a, b }) => {
  const L = F(n, p0, a), R = ab(n, p0, b);
  return [[L + R, L, R, F(n, p0, a - 1) + ab(n, p0, b + 1), 1 - L - R]];
}, EPS);
function generateE3() {
  const { n, p0, a, b } = pick(E3_GESIEBT()), L = F(n, p0, a), R = ab(n, p0, b), w = L + R;
  return {
    promptHtml: `Ein zweiseitiger Test mit H<sub>0</sub>: p = ${pz(p0)} und n = ${n} hat den Ablehnungsbereich {0, …, ${a}} ∪ {${b}, …, ${n}}. <strong>Berechne die Wahrscheinlichkeit für einen Fehler 1. Art.</strong> Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL, placeholder: "α = …",
    hinweis: hinweisAus([
      [L, `Das ist nur der linke Teil P(X ≤ ${a}). Der Ablehnungsbereich hat zwei Teile — der rechte P(X ≥ ${b}) gehört dazu.`],
      [R, `Das ist nur der rechte Teil P(X ≥ ${b}). Der linke Teil P(X ≤ ${a}) gehört dazu.`],
      [F(n, p0, a - 1) + ab(n, p0, b + 1), `Die Grenzen ${a} und ${b} selbst gehören zum Ablehnungsbereich: P(X ≤ ${a}) + P(X ≥ ${b}).`],
      [1 - L - R, `Das ist die Wahrscheinlichkeit für den Annahmebereich. Gefragt ist der Ablehnungsbereich.`],
    ], TOL, `Fehler 1. Art: H<sub>0</sub> stimmt, das Ergebnis liegt aber in einem der beiden Teile des Ablehnungsbereichs.`),
    tipps: [`Mit p = ${pz(p0)} rechnen: P(X ≤ ${a}) + P(X ≥ ${b}).`, `P(X ≥ ${b}) = 1 − F(${n}; ${pz(p0)}; ${b - 1}).`],
    musterloesungHtml: `P(X ≤ ${a}) = F(${n}; ${pz(p0)}; ${a}) ≈ ${num(L)}<br>P(X ≥ ${b}) = 1 − F(${n}; ${pz(p0)}; ${b - 1}) ≈ ${num(R)}<br>` +
      `α ≈ ${num(L)} + ${num(R)} ≈ <strong>${num(w)}</strong>`,
  };
}

// E4 (LK) — Güte bei einem wahren p
const E4_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [20, 25, 30, 40, 50]) for (const p0 of [0.2, 0.3, 0.4, 0.5, 0.6]) for (const alpha of ALPHAS) {
    const g = grenzeRechts(n, p0, alpha);
    if (g > n) continue;
    for (const d of [0.1, 0.15, 0.2, 0.25]) {
      const p = Math.round((p0 + d) * 100) / 100;
      if (p < 0.95) out.push({ n, p0, alpha, g, p });
    }
  }
  return out;
});
const E4_GESIEBT = gesiebt(E4_KANDIDATEN, ({ n, p0, g, p }) => [[ab(n, p, g), F(n, p, g - 1), ab(n, p0, g), ab(n, p, g + 1)]], EPS);
function generateE4() {
  const { n, p0, alpha, g, p } = pick(E4_GESIEBT()), w = ab(n, p, g);
  return {
    promptHtml: `Ein rechtsseitiger Test mit H<sub>0</sub>: p ≤ ${pz(p0)}, n = ${n} und α = ${proz(alpha)} hat den Ablehnungsbereich {${g}, …, ${n}}. In Wahrheit ist p = ${pz(p)}. <strong>Berechne die Güte des Tests bei p = ${pz(p)}</strong> — die Wahrscheinlichkeit, H<sub>0</sub> zu verwerfen. Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL, placeholder: "Güte = …",
    hinweis: hinweisAus([
      [F(n, p, g - 1), `Das ist β(${pz(p)}), die Wahrscheinlichkeit, H<sub>0</sub> beizubehalten. Die Güte ist 1 − β.`],
      [ab(n, p0, g), `Mit p<sub>0</sub> = ${pz(p0)} gerechnet: Das ist die Irrtumswahrscheinlichkeit. Für die Güte gilt das wahre p = ${pz(p)}.`],
      [ab(n, p, g + 1), `Das ist P(X ≥ ${g + 1}). Die Grenze ${g} gehört zum Ablehnungsbereich.`],
    ], TOL, `Güte = P<sub>p</sub>(X ≥ g) mit dem wahren p.`),
    tipps: [`Die Güte ist die Wahrscheinlichkeit, im Ablehnungsbereich zu landen — gerechnet mit dem wahren p = ${pz(p)}.`, `P(X ≥ ${g}) = 1 − F(${n}; ${pz(p)}; ${g - 1}).`],
    musterloesungHtml: `Güte = P<sub>${pz(p)}</sub>(X ≥ ${g}) = 1 − F(${n}; ${pz(p)}; ${g - 1}) ≈ 1 − ${num(F(n, p, g - 1))} ≈ <strong>${num(w)}</strong><br>` +
      `<span class="progress-note">Mit ${num(F(n, p, g - 1) * 100, 1)} % Wahrscheinlichkeit bleibt H<sub>0</sub> fälschlich stehen (Fehler 2. Art).</span>`,
  };
}

// ================= mittel =================

// M1 — α und β zusammen
const M1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [30, 40, 50, 60, 80, 100]) for (const [p0, p1] of [[0.1, 0.2], [0.2, 0.3], [0.2, 0.4], [0.3, 0.5], [0.4, 0.6], [0.5, 0.7], [0.1, 0.25]]) {
    for (let k = Math.floor(n * p0); k <= Math.ceil(n * p1); k++) {
      const a = ab(n, p0, k + 1), b = F(n, p1, k);
      if (a >= 0.005 && a <= 0.5 && b >= 0.005 && b <= 0.5) out.push({ n, p0, p1, k });
    }
  }
  return out;
});
const M1_GESIEBT = gesiebt(M1_KANDIDATEN, ({ n, p0, p1, k }) => [[ab(n, p0, k + 1), ab(n, p0, k), ab(n, p1, k + 1)], [F(n, p1, k), F(n, p1, k - 1), F(n, p0, k)]], EPS);
function generateM1() {
  const { n, p0, p1, k } = pick(M1_GESIEBT()), a = ab(n, p0, k + 1), b = F(n, p1, k);
  return {
    promptHtml: `Eine Lieferung kommt entweder von Hersteller A (Ausschussanteil ${pz(p0)}) oder von B (${pz(p1)}). H<sub>0</sub>: p = ${pz(p0)}, H<sub>1</sub>: p = ${pz(p1)}. Von ${n} geprüften Teilen: Bei höchstens ${k} defekten entscheidet man sich für A, sonst für B. <strong>Berechne die Wahrscheinlichkeiten der Fehler 1. und 2. Art.</strong>`,
    felder: [
      feld("α =", a, TOL, [[ab(n, p0, k), `Das ist P(X ≥ ${k}). Bei ${k} defekten entscheidet man sich noch für A — verworfen wird ab ${k + 1}.`], [ab(n, p1, k + 1), `Mit p = ${pz(p1)} gerechnet. Beim Fehler 1. Art stimmt H<sub>0</sub>: p = ${pz(p0)}.`]], `α = P<sub>${pz(p0)}</sub>(X ≥ ${k + 1}).`, "α"),
      feld("β =", b, TOL, [[F(n, p1, k - 1), `Das ist P(X ≤ ${k - 1}). Auch bei genau ${k} defekten entscheidet man sich für A.`], [F(n, p0, k), `Mit p = ${pz(p0)} gerechnet. Beim Fehler 2. Art stimmt H<sub>1</sub>: p = ${pz(p1)}.`]], `β = P<sub>${pz(p1)}</sub>(X ≤ ${k}).`, "β"),
    ],
    tipps: [`α: H<sub>0</sub> stimmt, verworfen wird ab ${k + 1}. β: H<sub>1</sub> stimmt, beibehalten wird bis ${k}.`, `α = 1 − F(${n}; ${pz(p0)}; ${k}), β = F(${n}; ${pz(p1)}; ${k}).`],
    musterloesungHtml: `α = P<sub>${pz(p0)}</sub>(X ≥ ${k + 1}) = 1 − F(${n}; ${pz(p0)}; ${k}) ≈ <strong>${num(a)}</strong><br>` +
      `β = P<sub>${pz(p1)}</sub>(X ≤ ${k}) = F(${n}; ${pz(p1)}; ${k}) ≈ <strong>${num(b)}</strong>`,
  };
}

// M2 und M3 — Ablehnungsbereich rechts- und linksseitig
const SIG_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let n = 20; n <= 200; n += 10) for (const p0 of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9]) for (const alpha of ALPHAS) {
    const gr = grenzeRechts(n, p0, alpha), gl = grenzeLinks(n, p0, alpha);
    if (gr <= n && gl >= 1) out.push({ n, p0, alpha, gr, gl });
  }
  return out;
});
const M2_GESIEBT = gesiebt(SIG_KANDIDATEN, ({ gr, gl }) => [[gr, gr - 1, gr + 1, gl]], 0.9);
function generateM2() {
  const { n, p0, alpha, gr, gl } = pick(M2_GESIEBT());
  return {
    promptHtml: `Signifikanztest mit H<sub>0</sub>: p ≤ ${pz(p0)} und H<sub>1</sub>: p &gt; ${pz(p0)}, n = ${n}, Signifikanzniveau α = ${proz(alpha)}. <strong>Bestimme die kleinste Zahl g des Ablehnungsbereichs {g, …, ${n}}.</strong>`,
    correct: gr, tolerance: 0.4, placeholder: "g = …",
    hinweis: hinweisAus([
      [gr - 1, `Bei g = ${gr - 1} ist P(X ≥ ${gr - 1}) ≈ ${num(ab(n, p0, gr - 1))} größer als α = ${num(alpha, 2)} — das Niveau wäre überschritten.`],
      [gr + 1, `Mit g = ${gr + 1} ist das Niveau eingehalten, aber Ā ist unnötig klein: Schon bei ${gr} ist P(X ≥ ${gr}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(alpha, 2)}.`],
      [gl, `Das ist die Grenze eines linksseitigen Tests. H<sub>1</sub>: p &gt; ${pz(p0)} — verworfen wird bei <em>vielen</em> Treffern.`],
    ], 0.4, `Gesucht ist das kleinste g mit P(X ≥ g) = 1 − F(${n}; ${pz(p0)}; g − 1) ≤ ${num(alpha, 2)}.`),
    tipps: [`Rechtsseitig: Ā = {g, …, n}. Gerechnet wird mit p = ${pz(p0)}.`, `Suche das kleinste g mit 1 − F(${n}; ${pz(p0)}; g − 1) ≤ ${num(alpha, 2)} — in der Tabelle des Rechners ab μ = ${num(n * p0)} nach oben.`],
    musterloesungHtml: `P(X ≥ ${gr - 1}) = 1 − F(${n}; ${pz(p0)}; ${gr - 2}) ≈ ${num(ab(n, p0, gr - 1))} &gt; ${num(alpha, 2)}<br>` +
      `P(X ≥ ${gr}) = 1 − F(${n}; ${pz(p0)}; ${gr - 1}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(alpha, 2)}<br>Also g = <strong>${gr}</strong>, Ā = {${gr}, …, ${n}}.`,
  };
}
const M3_GESIEBT = gesiebt(SIG_KANDIDATEN, ({ gr, gl }) => [[gl, gl + 1, gl - 1, gr]], 0.9);
function generateM3() {
  const { n, p0, alpha, gr, gl } = pick(M3_GESIEBT());
  return {
    promptHtml: `Signifikanztest mit H<sub>0</sub>: p ≥ ${pz(p0)} und H<sub>1</sub>: p &lt; ${pz(p0)}, n = ${n}, Signifikanzniveau α = ${proz(alpha)}. <strong>Bestimme die größte Zahl g des Ablehnungsbereichs {0, …, g}.</strong>`,
    correct: gl, tolerance: 0.4, placeholder: "g = …",
    hinweis: hinweisAus([
      [gl + 1, `Bei g = ${gl + 1} ist P(X ≤ ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} größer als α = ${num(alpha, 2)} — das Niveau wäre überschritten.`],
      [gl - 1, `Mit g = ${gl - 1} ist das Niveau eingehalten, aber Ā ist unnötig klein: Schon P(X ≤ ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(alpha, 2)}.`],
      [gr, `Das ist die Grenze eines rechtsseitigen Tests. H<sub>1</sub>: p &lt; ${pz(p0)} — verworfen wird bei <em>wenigen</em> Treffern.`],
    ], 0.4, `Gesucht ist das größte g mit F(${n}; ${pz(p0)}; g) ≤ ${num(alpha, 2)}.`),
    tipps: [`Linksseitig: Ā = {0, …, g}. Gerechnet wird mit p = ${pz(p0)}.`, `Suche das größte g mit F(${n}; ${pz(p0)}; g) ≤ ${num(alpha, 2)}.`],
    musterloesungHtml: `F(${n}; ${pz(p0)}; ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(alpha, 2)}, aber F(${n}; ${pz(p0)}; ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} &gt; ${num(alpha, 2)}<br>` +
      `Also g = <strong>${gl}</strong>, Ā = {0, …, ${gl}}.`,
  };
}

// M4 (LK) — rechtsseitige Grenze mit der Näherung
const NAE_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let n = 200; n <= 2000; n += 100) for (const p0 of [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]) for (const alpha of ALPHAS) {
    if (n * p0 * (1 - p0) > 9) out.push({ n, p0, alpha, mu: n * p0, s: Math.sqrt(n * p0 * (1 - p0)) });
  }
  return out;
});
// Mit und ohne Stetigkeitskorrektur und mit falscher Richtung liegen die Grenzen höchstens um 1 auseinander und
// fallen oft zusammen (bei μ + zσ = 525,93 ist ⌈525,93⌉ = ⌈525,43⌉ = 526). Wo ein Fehler dieselbe Grenze gibt wie
// die Lösung oder ein früherer Fehler, steht NaN — sonst fiele jeder Kandidat durch.
function m4Werte({ mu, s, alpha }) {
  const z = Z1[alpha], x = mu + z * s;
  const w = Math.ceil(x + 0.5 - 1e-9), ohne = Math.ceil(x - 1e-9), falsch = Math.ceil(x - 0.5 - 1e-9), zwei = Math.ceil(mu + Z2[alpha] * s + 0.5 - 1e-9);
  return { z, w, ohne: ohne === w ? NaN : ohne, falsch: falsch === w || falsch === ohne ? NaN : falsch, zwei };
}
const M4_GESIEBT = gesiebt(NAE_KANDIDATEN, (v) => { const m = m4Werte(v); return [[m.w, m.ohne, m.falsch, m.zwei]]; }, 0.9);
function generateM4() {
  const v = pick(M4_GESIEBT()), { n, p0, alpha, mu, s } = v, { z, w, ohne, falsch, zwei } = m4Werte(v);
  return {
    promptHtml: `Rechtsseitiger Test: H<sub>0</sub>: p ≤ ${pz(p0)}, n = ${n}, α = ${proz(alpha)}. <strong>Bestimme die Grenze g des Ablehnungsbereichs {g, …, ${n}} mit der Näherung durch die Normalverteilung</strong> (mit Stetigkeitskorrektur, z = ${num(z, 2)}).`,
    correct: w, tolerance: 0.4, placeholder: "g = …",
    hinweis: hinweisAus([
      [ohne, `Ohne Stetigkeitskorrektur: Die Säule über g beginnt bei g − 0,5. Aus (g − 0,5 − μ) : σ ≥ z folgt g ≥ μ + z · σ + 0,5.`],
      [falsch, `Die Korrektur geht in die falsche Richtung: g ≥ μ + z · σ <strong>+</strong> 0,5.`],
      [zwei, `Mit z = ${num(Z2[alpha], 2)} gerechnet — das ist der zweiseitige Wert. Einseitig gehört zu α = ${proz(alpha)} der Wert z = ${num(z, 2)}.`],
    ], 0.4, `g ist die kleinste ganze Zahl mit g ≥ μ + z · σ + 0,5.`),
    tipps: [`μ = n · p<sub>0</sub>, σ = √(n · p<sub>0</sub> · (1 − p<sub>0</sub>)); prüfe σ &gt; 3.`, `1 − Φ((g − 0,5 − μ) : σ) ≤ α ⟺ g ≥ μ + ${num(z, 2)} · σ + 0,5 — dann aufrunden.`],
    musterloesungHtml: `μ = ${num(mu)}, σ = √${num(n * p0 * (1 - p0))} ≈ ${num(s)} &gt; 3 ✓<br>μ + ${num(z, 2)} · σ + 0,5 ≈ ${num(mu + z * s + 0.5)}<br>` +
      `Aufgerundet: g = <strong>${w}</strong>. <span class="progress-note">Genau: g = ${grenzeRechts(n, p0, alpha)}.</span>`,
  };
}

// ================= schwierig =================

// S1 — Alternativtest mit umgekehrter Richtung: H₁ hat das kleinere p
const S1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [20, 25, 30, 40, 50]) for (const [p0, p1] of [[0.9, 0.7], [0.8, 0.6], [0.8, 0.5], [0.6, 0.3], [0.5, 0.2], [0.7, 0.4]]) {
    for (let k = Math.floor(n * p1); k <= Math.ceil(n * p0); k++) {
      const a = F(n, p0, k), b = ab(n, p1, k + 1);
      if (a >= 0.005 && a <= 0.4 && b >= 0.005 && b <= 0.5) out.push({ n, p0, p1, k });
    }
  }
  return out;
});
const S1_GESIEBT = gesiebt(S1_KANDIDATEN, ({ n, p0, p1, k }) => [[F(n, p0, k), ab(n, p0, k + 1), F(n, p0, k - 1)], [ab(n, p1, k + 1), F(n, p1, k), ab(n, p1, k)]], EPS);
function generateS1() {
  const { n, p0, p1, k } = pick(S1_GESIEBT()), a = F(n, p0, k), b = ab(n, p1, k + 1);
  return {
    promptHtml: `Ein Saatguthändler gibt an, dass ${num(p0 * 100, 0)} % seiner Samen keimen (H<sub>0</sub>: p = ${pz(p0)}); ein Kunde vermutet nur ${num(p1 * 100, 0)} % (H<sub>1</sub>: p = ${pz(p1)}). Von ${n} Samen: Keimen höchstens ${k}, entscheidet man sich für H<sub>1</sub>, sonst für H<sub>0</sub>. <strong>Berechne die Wahrscheinlichkeiten der Fehler 1. und 2. Art.</strong>`,
    felder: [
      feld("α =", a, TOL, [[ab(n, p0, k + 1), `Richtung verwechselt: Hier wird H<sub>0</sub> bei <em>wenigen</em> keimenden Samen verworfen — α = P(X ≤ ${k}).`], [F(n, p0, k - 1), `Die Grenze ${k} gehört zum Ablehnungsbereich: P(X ≤ ${k}), nicht P(X ≤ ${k - 1}).`]], `α = P<sub>${pz(p0)}</sub>(X ≤ ${k}).`, "α"),
      feld("β =", b, TOL, [[F(n, p1, k), `Richtung verwechselt: Beibehalten wird H<sub>0</sub> bei <em>mehr</em> als ${k} keimenden — β = P(X ≥ ${k + 1}).`], [ab(n, p1, k), `Bei genau ${k} keimenden entscheidet man sich schon für H<sub>1</sub>: β = P(X ≥ ${k + 1}).`]], `β = P<sub>${pz(p1)}</sub>(X ≥ ${k + 1}).`, "β"),
    ],
    tipps: [`Hier hat H<sub>1</sub> das kleinere p: Der Ablehnungsbereich liegt links, {0, …, ${k}}.`, `α = F(${n}; ${pz(p0)}; ${k}), β = 1 − F(${n}; ${pz(p1)}; ${k}).`],
    musterloesungHtml: `Ablehnungsbereich {0, …, ${k}}, Annahmebereich {${k + 1}, …, ${n}}.<br>` +
      `α = P<sub>${pz(p0)}</sub>(X ≤ ${k}) = F(${n}; ${pz(p0)}; ${k}) ≈ <strong>${num(a)}</strong><br>` +
      `β = P<sub>${pz(p1)}</sub>(X ≥ ${k + 1}) = 1 − F(${n}; ${pz(p1)}; ${k}) ≈ <strong>${num(b)}</strong>`,
  };
}

// S2 — Sachkontext: welche Seite?
const S2_SITUATIONEN = [
  { p0: 0.05, rechts: true, text: (n) => `Ein Hersteller behauptet, höchstens 5 % seiner Bauteile seien defekt. Ein Kunde prüft ${n} Teile und will die Behauptung nur verwerfen, wenn sich ihr Gegenteil deutlich zeigt.` },
  { p0: 0.9, rechts: false, text: (n) => `Ein Saatguthersteller garantiert, dass mindestens 90 % seiner Samen keimen. Eine Gärtnerei sät ${n} Samen und will die Garantie nur verwerfen, wenn das Ergebnis deutlich dagegen spricht.` },
  { p0: 0.3, rechts: true, text: (n) => `Eine Partei hatte bisher einen Stimmenanteil von 30 %. Sie vermutet, dass er gestiegen ist, und lässt ${n} Wahlberechtigte befragen.` },
  { p0: 0.2, rechts: false, text: (n) => `Bisher waren 20 % der Kunden unzufrieden. Nach einer Umstellung hofft die Firma auf weniger und befragt ${n} Kunden.` },
];
const S2_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let t = 0; t < S2_SITUATIONEN.length; t++) for (let n = 50; n <= 200; n += 10) for (const alpha of ALPHAS) {
    const p0 = S2_SITUATIONEN[t].p0, gr = grenzeRechts(n, p0, alpha), gl = grenzeLinks(n, p0, alpha);
    if (gr <= n && gl >= 1) out.push({ t, n, alpha, gr, gl });
  }
  return out;
});
const S2_GESIEBT = gesiebt(S2_KANDIDATEN, ({ t, gr, gl }) => (S2_SITUATIONEN[t].rechts ? [[gr, gr - 1, gr + 1, gl]] : [[gl, gl + 1, gl - 1, gr]]), 0.9);
function generateS2() {
  const { t, n, alpha, gr, gl } = pick(S2_GESIEBT()), S = S2_SITUATIONEN[t], p0 = S.p0, w = S.rechts ? gr : gl;
  const hyp = S.rechts ? `H<sub>0</sub>: p ≤ ${pz(p0)}, H<sub>1</sub>: p &gt; ${pz(p0)}` : `H<sub>0</sub>: p ≥ ${pz(p0)}, H<sub>1</sub>: p &lt; ${pz(p0)}`;
  return {
    promptHtml: `${S.text(n)} Getestet wird auf dem Niveau α = ${proz(alpha)}. <strong>Stelle die Hypothesen auf und gib die Grenze g des Ablehnungsbereichs an</strong> — die kleinste Zahl des Ablehnungsbereichs bei einem rechtsseitigen, die größte bei einem linksseitigen Test.`,
    correct: w, tolerance: 0.4, placeholder: "g = …",
    hinweis: hinweisAus(S.rechts ? [
      [gl, `Falsche Seite: Die Behauptung wird bei <em>vielen</em> Treffern widerlegt — rechtsseitig, H<sub>1</sub>: p &gt; ${pz(p0)}.`],
      [gr - 1, `Bei g = ${gr - 1} ist P(X ≥ ${gr - 1}) ≈ ${num(ab(n, p0, gr - 1))} &gt; ${num(alpha, 2)}.`],
      [gr + 1, `Nicht die kleinste Grenze: Schon P(X ≥ ${gr}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(alpha, 2)}.`],
    ] : [
      [gr, `Falsche Seite: Die Behauptung wird bei <em>wenigen</em> Treffern widerlegt — linksseitig, H<sub>1</sub>: p &lt; ${pz(p0)}.`],
      [gl + 1, `Bei g = ${gl + 1} ist P(X ≤ ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} &gt; ${num(alpha, 2)}.`],
      [gl - 1, `Nicht die größte Grenze: Schon P(X ≤ ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(alpha, 2)}.`],
    ], 0.4, `Die Gegenhypothese ist das, was man zeigen will. Dann wie in Abschnitt 3 die Grenze bestimmen.`),
    tipps: [`Was soll gezeigt werden? Das ist H<sub>1</sub>. Die Behauptung, an der man zweifelt, ist H<sub>0</sub>.`, `Hier: ${hyp} — ein ${S.rechts ? "rechtsseitiger" : "linksseitiger"} Test mit p = ${pz(p0)}.`],
    musterloesungHtml: `${hyp}, ${S.rechts ? "rechtsseitig" : "linksseitig"}.<br>` +
      (S.rechts
        ? `P(X ≥ ${gr - 1}) ≈ ${num(ab(n, p0, gr - 1))} &gt; ${num(alpha, 2)}, P(X ≥ ${gr}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(alpha, 2)} → Ā = {<strong>${gr}</strong>, …, ${n}}`
        : `P(X ≤ ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(alpha, 2)}, P(X ≤ ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} &gt; ${num(alpha, 2)} → Ā = {0, …, <strong>${gl}</strong>}`),
  };
}

// S3 — zweiseitiger Ablehnungsbereich
const ZW_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let n = 20; n <= 200; n += 10) for (const p0 of [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]) for (const alpha of ALPHAS) {
    const gl = grenzeLinks(n, p0, alpha / 2), gr = grenzeRechts(n, p0, alpha / 2);
    if (gl >= 1 && gr <= n - 1) out.push({ n, p0, alpha, gl, gr, glV: grenzeLinks(n, p0, alpha), grV: grenzeRechts(n, p0, alpha) });
  }
  return out;
});
const S3_GESIEBT = gesiebt(ZW_KANDIDATEN, ({ gl, gr, glV, grV }) => [[gl, glV, gl + 1], [gr, grV, gr - 1]], 0.9);
function generateS3() {
  const { n, p0, alpha, gl, gr, glV, grV } = pick(S3_GESIEBT()), halb = alpha / 2;
  return {
    promptHtml: `Zweiseitiger Test: H<sub>0</sub>: p = ${pz(p0)}, H<sub>1</sub>: p ≠ ${pz(p0)}, n = ${n}, α = ${proz(alpha)}. <strong>Bestimme den Ablehnungsbereich {0, …, g<sub>l</sub>} ∪ {g<sub>r</sub>, …, ${n}}.</strong>`,
    felder: [
      feld("g<sub>l</sub> =", gl, 0.4, [[glV, `Mit dem ganzen α auf der linken Seite gerechnet. Beim zweiseitigen Test bekommt jede Seite nur α : 2 = ${num(halb, 3)}.`], [gl + 1, `Bei ${gl + 1} ist P(X ≤ ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} &gt; ${num(halb, 3)}.`]], `Größtes g<sub>l</sub> mit P(X ≤ g<sub>l</sub>) ≤ ${num(halb, 3)}.`, "g_l"),
      feld("g<sub>r</sub> =", gr, 0.4, [[grV, `Mit dem ganzen α auf der rechten Seite gerechnet. Jede Seite bekommt nur α : 2 = ${num(halb, 3)}.`], [gr - 1, `Bei ${gr - 1} ist P(X ≥ ${gr - 1}) ≈ ${num(ab(n, p0, gr - 1))} &gt; ${num(halb, 3)}.`]], `Kleinstes g<sub>r</sub> mit P(X ≥ g<sub>r</sub>) ≤ ${num(halb, 3)}.`, "g_r"),
    ],
    tipps: [`Jede Seite bekommt höchstens α : 2 = ${num(halb, 3)}.`, `Links: größtes g<sub>l</sub> mit F(${n}; ${pz(p0)}; g<sub>l</sub>) ≤ ${num(halb, 3)}. Rechts: kleinstes g<sub>r</sub> mit 1 − F(${n}; ${pz(p0)}; g<sub>r</sub> − 1) ≤ ${num(halb, 3)}.`],
    musterloesungHtml: `Links: F(${n}; ${pz(p0)}; ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(halb, 3)}, F(…; ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} &gt; ${num(halb, 3)} → g<sub>l</sub> = <strong>${gl}</strong><br>` +
      `Rechts: P(X ≥ ${gr}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(halb, 3)}, P(X ≥ ${gr - 1}) ≈ ${num(ab(n, p0, gr - 1))} &gt; ${num(halb, 3)} → g<sub>r</sub> = <strong>${gr}</strong>`,
  };
}

// S4 (LK) — Fehler 2. Art beim Signifikanztest
const S4_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let n = 50; n <= 200; n += 10) for (const p0 of [0.2, 0.3, 0.4, 0.5, 0.6]) for (const alpha of ALPHAS) {
    const g = grenzeRechts(n, p0, alpha);
    if (g > n) continue;
    for (const d of [0.05, 0.1, 0.15]) out.push({ n, p0, alpha, g, p: Math.round((p0 + d) * 100) / 100 });
  }
  return out;
});
const S4_GESIEBT = gesiebt(S4_KANDIDATEN, ({ n, p0, g, p }) => [[F(n, p, g - 1), F(n, p, g), ab(n, p, g), F(n, p0, g - 1)]], EPS);
function generateS4() {
  const { n, p0, alpha, g, p } = pick(S4_GESIEBT()), w = F(n, p, g - 1);
  return {
    promptHtml: `Rechtsseitiger Test: H<sub>0</sub>: p ≤ ${pz(p0)}, n = ${n}, α = ${proz(alpha)}. In Wahrheit ist p = ${pz(p)}. <strong>Berechne die Wahrscheinlichkeit für einen Fehler 2. Art.</strong> Bestimme dazu erst den Ablehnungsbereich. Runde auf vier Nachkommastellen.`,
    correct: w, tolerance: TOL, placeholder: "β = …",
    hinweis: hinweisAus([
      [F(n, p, g), `Das ist P(X ≤ ${g}). Die Grenze ${g} gehört schon zum Ablehnungsbereich — H<sub>0</sub> bleibt nur bei höchstens ${g - 1}.`],
      [ab(n, p, g), `Das ist die Güte, die Wahrscheinlichkeit, H<sub>0</sub> zu verwerfen. Der Fehler 2. Art behält H<sub>0</sub> bei.`],
      [F(n, p0, g - 1), `Mit p<sub>0</sub> = ${pz(p0)} gerechnet. Beim Fehler 2. Art gilt das wahre p = ${pz(p)}.`],
    ], TOL, `Erst Ā = {g, …, n} zum Niveau α, dann β = P<sub>p</sub>(X ≤ g − 1) mit dem wahren p.`),
    tipps: [`Ablehnungsbereich: kleinstes g mit P<sub>${pz(p0)}</sub>(X ≥ g) ≤ ${num(alpha, 2)}.`, `β = P<sub>${pz(p)}</sub>(X ≤ g − 1) = F(${n}; ${pz(p)}; g − 1).`],
    musterloesungHtml: `P<sub>${pz(p0)}</sub>(X ≥ ${g}) ≈ ${num(ab(n, p0, g))} ≤ ${num(alpha, 2)}, P<sub>${pz(p0)}</sub>(X ≥ ${g - 1}) ≈ ${num(ab(n, p0, g - 1))} &gt; ${num(alpha, 2)} → Ā = {${g}, …, ${n}}<br>` +
      `β = P<sub>${pz(p)}</sub>(X ≤ ${g - 1}) = F(${n}; ${pz(p)}; ${g - 1}) ≈ <strong>${num(w)}</strong>`,
  };
}

// ================= komplex =================

// K1 — Regel festlegen (α ≤ 5 %) und β berechnen
const K1_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [30, 40, 50, 60, 80, 100, 120, 150]) for (const [p0, p1] of [[0.1, 0.2], [0.1, 0.25], [0.2, 0.3], [0.2, 0.4], [0.3, 0.5], [0.4, 0.6], [0.5, 0.7]]) {
    let k = 0;
    while (k < n && ab(n, p0, k + 1) > 0.05 + 1e-12) k++;
    const b = F(n, p1, k);
    if (k < n && b >= 0.005 && b <= 0.9) out.push({ n, p0, p1, k });
  }
  return out;
});
const K1_GESIEBT = gesiebt(K1_KANDIDATEN, ({ n, p1, k }) => [[k, k - 1, k + 1], [F(n, p1, k), F(n, p1, k - 1), F(n, p1, k + 1), ab(n, p1, k + 1)]], EPS);
function generateK1() {
  const { n, p0, p1, k } = pick(K1_GESIEBT()), b = F(n, p1, k);
  return {
    promptHtml: `Alternativtest: H<sub>0</sub>: p = ${pz(p0)}, H<sub>1</sub>: p = ${pz(p1)}, n = ${n}, Regel: Bei höchstens k Treffern entscheidet man sich für H<sub>0</sub>. <strong>Wähle k so klein wie möglich, dass der Fehler 1. Art höchstens 5 % beträgt, und berechne dann die Wahrscheinlichkeit für einen Fehler 2. Art.</strong>`,
    felder: [
      feld("k =", k, 0.4, [[k - 1, `Bei k = ${k - 1} ist α = P(X ≥ ${k}) ≈ ${num(ab(n, p0, k))} &gt; 0,05.`], [k + 1, `Auch das hält α ≤ 5 % ein, aber es geht kleiner: Schon bei k = ${k} ist α ≈ ${num(ab(n, p0, k + 1))}.`]], `Kleinstes k mit α = 1 − F(${n}; ${pz(p0)}; k) ≤ 0,05.`, "k"),
      feld("β =", b, TOL, [[F(n, p1, k - 1), `Die Grenze ${k} gehört zum Annahmebereich: β = P(X ≤ ${k}).`], [F(n, p1, k + 1), `Mit k + 1 = ${k + 1} gerechnet. Zum gewählten k = ${k} gehört β = F(${n}; ${pz(p1)}; ${k}).`], [ab(n, p1, k + 1), `Das ist 1 − β, die Wahrscheinlichkeit, H<sub>1</sub> richtig zu erkennen.`]], `β = F(${n}; ${pz(p1)}; k) mit dem gewählten k.`, "β"),
    ],
    tipps: [`Erst k: kleinstes k mit P<sub>${pz(p0)}</sub>(X ≥ k + 1) ≤ 0,05.`, `Dann β = P<sub>${pz(p1)}</sub>(X ≤ k) = F(${n}; ${pz(p1)}; k).`],
    musterloesungHtml: `α(k = ${k - 1}) = 1 − F(${n}; ${pz(p0)}; ${k - 1}) ≈ ${num(ab(n, p0, k))} &gt; 0,05, α(k = ${k}) ≈ ${num(ab(n, p0, k + 1))} ≤ 0,05 → k = <strong>${k}</strong><br>` +
      `β = F(${n}; ${pz(p1)}; ${k}) ≈ <strong>${num(b)}</strong>`,
  };
}

// K2 — kleinstes Niveau, bei dem ein Ergebnis zur Ablehnung führt
const K2_KANDIDATEN = spaeter(() => {
  const out = [];
  for (let n = 20; n <= 100; n += 10) for (const p0 of [0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) {
    const mu = n * p0;
    for (let k = Math.ceil(mu) + 1; k <= n; k++) { const w = ab(n, p0, k); if (w >= 0.003 && w <= 0.2) out.push({ n, p0, k }); }
  }
  return out;
});
const K2_GESIEBT = gesiebt(K2_KANDIDATEN, ({ n, p0, k }) => [[ab(n, p0, k), ab(n, p0, k + 1), B(n, p0, k), F(n, p0, k)]], EPS);
function generateK2() {
  const { n, p0, k } = pick(K2_GESIEBT()), w = ab(n, p0, k);
  return {
    promptHtml: `Ein rechtsseitiger Test prüft H<sub>0</sub>: p ≤ ${pz(p0)} mit n = ${n}. Die Stichprobe ergibt ${k} Treffer. <strong>Wie groß muss das Signifikanzniveau α mindestens sein, damit dieses Ergebnis zur Ablehnung von H<sub>0</sub> führt?</strong> Gib α als Dezimalzahl mit vier Nachkommastellen an.`,
    correct: w, tolerance: TOL, placeholder: "α = …",
    hinweis: hinweisAus([
      [ab(n, p0, k + 1), `Das ist P(X ≥ ${k + 1}). Damit ${k} im Ablehnungsbereich liegt, muss {${k}, …, ${n}} dazugehören: P(X ≥ ${k}) ≤ α.`],
      [B(n, p0, k), `Das ist nur P(X = ${k}). Der Ablehnungsbereich enthält auch alle noch größeren Werte.`],
      [F(n, p0, k), `Das ist P(X ≤ ${k}) — die falsche Seite. Beim rechtsseitigen Test zählen die großen Werte.`],
    ], TOL, `${k} liegt genau dann im Ablehnungsbereich, wenn P(X ≥ ${k}) ≤ α.`),
    tipps: [`Ā = {g, …, ${n}} mit P(X ≥ g) ≤ α. Wann ist ${k} darin?`, `Genau dann, wenn P<sub>${pz(p0)}</sub>(X ≥ ${k}) ≤ α. Das kleinste solche α ist P(X ≥ ${k}) selbst.`],
    musterloesungHtml: `${k} ∈ Ā ⟺ P<sub>${pz(p0)}</sub>(X ≥ ${k}) ≤ α.<br>P(X ≥ ${k}) = 1 − F(${n}; ${pz(p0)}; ${k - 1}) ≈ <strong>${num(w)}</strong>.<br>` +
      `<span class="progress-note">Bei α = ${num(w * 100, 2)} % und mehr ist das Ergebnis signifikant${w <= 0.05 ? " — auf dem üblichen Niveau 5 % also ja" : " — auf dem üblichen Niveau 5 % nicht"}.</span>`,
  };
}

// K3 — Annahmebereich: Ist der Würfel fair?
const K3_KANDIDATEN = spaeter(() => {
  const out = [];
  for (const n of [60, 90, 120, 150, 180, 240, 300, 360, 600]) for (const alpha of ALPHAS) {
    const p0 = 1 / 6, gl = grenzeLinks(n, p0, alpha / 2), gr = grenzeRechts(n, p0, alpha / 2);
    if (gl >= 1 && gr <= n) out.push({ n, alpha, gl, gr, glV: grenzeLinks(n, p0, alpha), grV: grenzeRechts(n, p0, alpha) });
  }
  return out;
});
const K3_GESIEBT = gesiebt(K3_KANDIDATEN, ({ gl, gr, glV, grV }) => [[gl + 1, gl, glV + 1], [gr - 1, gr, grV - 1]], 0.9);
function generateK3() {
  const { n, alpha, gl, gr, glV, grV } = pick(K3_GESIEBT()), p0 = 1 / 6, halb = alpha / 2;
  return {
    promptHtml: `Ist ein Würfel fair? Er wird ${n}-mal geworfen; X ist die Anzahl der Sechsen. Getestet wird H<sub>0</sub>: p = ${bruch(1, 6)} gegen H<sub>1</sub>: p ≠ ${bruch(1, 6)} auf dem Niveau α = ${proz(alpha)}. <strong>Gib den Annahmebereich an: bei welchen Anzahlen von Sechsen gilt der Würfel weiter als fair?</strong>`,
    felder: [
      feld("kleinste Anzahl =", gl + 1, 0.4, [[gl, `${gl} gehört schon zum Ablehnungsbereich: P(X ≤ ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(halb, 3)}. Der Annahmebereich beginnt eins weiter.`], [glV + 1, `Mit dem ganzen α auf einer Seite gerechnet. Zweiseitig bekommt jede Seite α : 2 = ${num(halb, 3)}.`]], `Erst den Ablehnungsbereich links bestimmen; der Annahmebereich beginnt direkt dahinter.`, "von"),
      feld("größte Anzahl =", gr - 1, 0.4, [[gr, `${gr} gehört schon zum Ablehnungsbereich: P(X ≥ ${gr}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(halb, 3)}. Der Annahmebereich endet eins davor.`], [grV - 1, `Mit dem ganzen α auf einer Seite gerechnet. Zweiseitig bekommt jede Seite α : 2 = ${num(halb, 3)}.`]], `Erst den Ablehnungsbereich rechts bestimmen; der Annahmebereich endet direkt davor.`, "bis"),
    ],
    tipps: [`Zweiseitig: Jede Seite des Ablehnungsbereichs höchstens α : 2 = ${num(halb, 3)}, gerechnet mit p = ${bruch(1, 6)}.`, `Der Annahmebereich liegt zwischen den beiden Teilen: von g<sub>l</sub> + 1 bis g<sub>r</sub> − 1.`],
    musterloesungHtml: `μ = ${num(n / 6)}. Links: F(${n}; ${bruch(1, 6)}; ${gl}) ≈ ${num(F(n, p0, gl))} ≤ ${num(halb, 3)} &lt; F(…; ${gl + 1}) ≈ ${num(F(n, p0, gl + 1))} → g<sub>l</sub> = ${gl}<br>` +
      `Rechts: P(X ≥ ${gr}) ≈ ${num(ab(n, p0, gr))} ≤ ${num(halb, 3)} &lt; P(X ≥ ${gr - 1}) ≈ ${num(ab(n, p0, gr - 1))} → g<sub>r</sub> = ${gr}<br>` +
      `Annahmebereich: <strong>${gl + 1} bis ${gr - 1}</strong> Sechsen.`,
  };
}

// K4 (LK) — zweiseitig mit der Näherung
function k4Werte({ mu, s, alpha }) {
  const z = Z2[alpha], z1 = Z1[alpha];
  const gl = Math.floor(mu - z * s - 0.5 + 1e-9), gr = Math.ceil(mu + z * s + 0.5 - 1e-9);
  const glE = Math.floor(mu - z1 * s - 0.5 + 1e-9), grE = Math.ceil(mu + z1 * s + 0.5 - 1e-9);
  // Ohne Korrektur fällt die Grenze oft auf dieselbe Zahl wie mit — dann ist es kein Fehler (NaN).
  const glO = Math.floor(mu - z * s + 1e-9), grO = Math.ceil(mu + z * s - 1e-9);
  return { z, z1, gl, gr, glE, grE, glO: glO === gl ? NaN : glO, grO: grO === gr ? NaN : grO };
}
const K4_GESIEBT = gesiebt(NAE_KANDIDATEN, (v) => { const m = k4Werte(v); return [[m.gl, m.glE, m.glO], [m.gr, m.grE, m.grO]]; }, 0.9);
function generateK4() {
  const v = pick(K4_GESIEBT()), { n, p0, alpha, mu, s } = v, { z, z1, gl, gr, glE, grE, glO, grO } = k4Werte(v);
  return {
    promptHtml: `Bei einer großen Umfrage mit n = ${n} wird H<sub>0</sub>: p = ${pz(p0)} gegen H<sub>1</sub>: p ≠ ${pz(p0)} auf dem Niveau α = ${proz(alpha)} getestet. <strong>Bestimme den Ablehnungsbereich {0, …, g<sub>l</sub>} ∪ {g<sub>r</sub>, …, ${n}} mit der Näherung durch die Normalverteilung</strong> (mit Stetigkeitskorrektur).`,
    felder: [
      feld("g<sub>l</sub> =", gl, 0.4, [[glE, `Mit z = ${num(z1, 2)} gerechnet — das ist der einseitige Wert. Zweiseitig gehört zu α : 2 = ${num(alpha / 2, 3)} der Wert z = ${num(z, 2)}.`], [glO, `Ohne Stetigkeitskorrektur: links g<sub>l</sub> ≤ μ − z · σ − 0,5.`]], `g<sub>l</sub> = größte ganze Zahl ≤ μ − z · σ − 0,5 mit z = ${num(z, 2)}.`, "g_l"),
      feld("g<sub>r</sub> =", gr, 0.4, [[grE, `Mit z = ${num(z1, 2)} gerechnet — das ist der einseitige Wert. Zweiseitig gehört zu α : 2 der Wert z = ${num(z, 2)}.`], [grO, `Ohne Stetigkeitskorrektur: rechts g<sub>r</sub> ≥ μ + z · σ + 0,5.`]], `g<sub>r</sub> = kleinste ganze Zahl ≥ μ + z · σ + 0,5 mit z = ${num(z, 2)}.`, "g_r"),
    ],
    tipps: [`Zweiseitig: z mit Φ(z) = 1 − α : 2 — bei α = ${proz(alpha)} ist z = ${num(z, 2)}.`, `g<sub>l</sub> ≤ μ − z · σ − 0,5 (abrunden), g<sub>r</sub> ≥ μ + z · σ + 0,5 (aufrunden).`],
    musterloesungHtml: `μ = ${num(mu)}, σ ≈ ${num(s)} &gt; 3 ✓, z = ${num(z, 2)}<br>μ − z · σ − 0,5 ≈ ${num(mu - z * s - 0.5)} → g<sub>l</sub> = <strong>${gl}</strong><br>` +
      `μ + z · σ + 0,5 ≈ ${num(mu + z * s + 0.5)} → g<sub>r</sub> = <strong>${gr}</strong>`,
  };
}

export const AUFGABEN = [
  { schwierigkeit: "einfach", titel: "Fehler 1. Art", abschnitt: "sec-alternativtest", generate: generateE1 },
  { schwierigkeit: "einfach", titel: "Fehler 2. Art", abschnitt: "sec-alternativtest", generate: generateE2 },
  { schwierigkeit: "einfach", titel: "Irrtum beim zweiseitigen Test", abschnitt: "sec-zweiseitig", generate: generateE3 },
  { schwierigkeit: "einfach", titel: "Güte bei einem wahren p", abschnitt: "sec-guete", generate: generateE4 },
  { schwierigkeit: "mittel", titel: "Beide Fehler", abschnitt: "sec-alternativtest", generate: generateM1 },
  { schwierigkeit: "mittel", titel: "Ablehnungsbereich rechtsseitig", abschnitt: "sec-signifikanztest", generate: generateM2 },
  { schwierigkeit: "mittel", titel: "Ablehnungsbereich linksseitig", abschnitt: "sec-signifikanztest", generate: generateM3 },
  { schwierigkeit: "mittel", titel: "Grenze mit der Normalverteilung", abschnitt: "sec-normal", generate: generateM4 },
  { schwierigkeit: "schwierig", titel: "Alternativtest andersherum", abschnitt: "sec-alternativtest", generate: generateS1 },
  { schwierigkeit: "schwierig", titel: "Welche Seite?", abschnitt: "sec-signifikanztest", generate: generateS2 },
  { schwierigkeit: "schwierig", titel: "Zweiseitiger Ablehnungsbereich", abschnitt: "sec-zweiseitig", generate: generateS3 },
  { schwierigkeit: "schwierig", titel: "Fehler 2. Art beim Signifikanztest", abschnitt: "sec-guete", generate: generateS4 },
  { schwierigkeit: "komplex", titel: "Regel festlegen", abschnitt: ["sec-alternativtest", "sec-fehler"], generate: generateK1 },
  { schwierigkeit: "komplex", titel: "Ab welchem Niveau?", abschnitt: "sec-signifikanztest", generate: generateK2 },
  { schwierigkeit: "komplex", titel: "Ist der Würfel fair?", abschnitt: "sec-zweiseitig", generate: generateK3 },
  { schwierigkeit: "komplex", titel: "Zweiseitig mit der Normalverteilung", abschnitt: "sec-normal", generate: generateK4 },
];
