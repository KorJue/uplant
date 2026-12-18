// Fachliche Prüfung: Physik, Klasse 9, Spannung und Induktion, Thema 1 „Elektrostatik“.
//
// Nachgerechnet wird mit eigenen Formeln, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. LADUNG: Zeichen + und − je 10¹⁰ Elektronen, Q = −N · e und Summe null, Kraftpfeile gleich lang, Länge ~ Q₁ · Q₂,
//      Richtung (ungleichnamig zueinander, gleichnamig voneinander weg), jeder Pfeil an seinem Körper.
//   2. SPANNUNG: W = Q · U als Ursprungsgerade mit der Steigung U, der Punkt, die Höhe h = W : (1 kg · g) der Analogie.
//   3. STROM: Q = I · t als Ursprungsgerade, Zahl der Elektronen Q : e, W = U · I · t, technische Stromrichtung vom
//      Plus- zum Minuspol und die Elektronen entgegen.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;

// Ein Regler muss jede Stellung erreichen, an der die Prüfung rechnet — auch die Anschläge. Rechnete sie stillschweigend
// mit dem Wert weiter, auf dem er hängen bleibt, fiele eine verkürzte Reglerspanne nie auf.
async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const SEITE = "/physik/klasse-9/spannung-und-induktion/elektrostatik.html";

const E = 1.602176634e-19, E_SEITE = 1.6e-19, G = 9.81;
// Eine Zahl in wissenschaftlicher Schreibweise lesen: „6,41 · 10−6“ (innerText von 6,41 · 10<sup>−6</sup>).
const wiss = (s) => { const m = String(s).replace(/\s/g, "").match(/^(−?[\d,]+)·10(−?\d+)$/); return m ? z(m[1]) * 10 ** z(m[2]) : NaN; };

// ════════════════ 1. Ladung ════════════════

async function ladung(page) {
  const L1 = {};
  for (const nah of ["pullover", "ballon"]) for (const nw of [0, 1, 3, 5, 8]) {
    await waehle(page, "la-nah", nah);
    const n = await stelle(page, "la-n", nw), wo = `Ladung ${nah}, ${n} Reibstriche`;
    const s = await page.evaluate(() => {
      const m = document.getElementById("la-mount");
      const zahl = (r) => m.querySelectorAll(`text[data-rolle="${r}"]`).length;
      const pf = (r) => { const l = m.querySelector(`line[data-rolle="${r}"]`); return l && { x1: +l.getAttribute("x1"), x2: +l.getAttribute("x2"), y1: +l.getAttribute("y1"), y2: +l.getAttribute("y2") }; };
      const koerper = (r) => { const e = m.querySelector(`[data-rolle="${r}"]`); if (!e) return null; return e.tagName === "rect" ? +e.getAttribute("x") + +e.getAttribute("width") / 2 : +e.getAttribute("cx"); };
      return { plus: zahl("plus"), minus: zahl("minus"), minus2: zahl("minus-2"), kb: pf("kraft-ballon"), kg: pf("kraft-gegen"), ballon: koerper("ballon"), ballon2: koerper("ballon-2"), pullover: koerper("pullover") };
    });
    // Jedes Zeichen 10¹⁰ Elektronen: auf dem Ballon n Minus, auf dem Pullover n Plus (oder auf dem zweiten Ballon n Minus).
    pruefe(s.minus === n && (nah === "pullover" ? s.plus === n && s.minus2 === 0 && s.pullover !== null && s.ballon2 === null : s.plus === 0 && s.minus2 === n && s.pullover === null && s.ballon2 !== null),
      `${wo}: ${s.plus} Plus, ${s.minus} und ${s.minus2} Minus gezeichnet`);
    const B = (r) => rolle(page, "#la-bilanz", r);
    const q = n * 1e10 * E_SEITE * 1e9;
    pruefe(trifft(await B("qb"), -q, 1) && trifft(await B("qp"), q, 1) && trifft(await B("summe"), 0, 1), `${wo}: die Ladungen in der Bilanz stimmen nicht (−${q} nC, +${q} nC, Summe 0)`);
    // Mit der genauen Elementarladung wären es 0,14 % mehr; die Seite rundet auf 1,6 · 10⁻¹⁹ C und sagt das.
    pruefe(nahe(E / E_SEITE, 1.0014, 0.0001), `${wo}: die Rundung von e ist nicht die angegebene`);
    const lb = Math.abs(s.kb.x2 - s.kb.x1), lg = Math.abs(s.kg.x2 - s.kg.x1);
    pruefe(nahe(lb, lg, 1e-6) && s.kb.y1 === s.kb.y2 && s.kg.y1 === s.kg.y2, `${wo}: die beiden Kraftpfeile sind nicht gleich lang (${lb} und ${lg}) — die Kräfte wirken auf beide Körper gleich stark`);
    if (nah === "pullover") L1[n] = lb;
    if (n === 0) { pruefe(lb === 0, `${wo}: ohne Ladung ein Kraftpfeil`); continue; }
    // Bei festem Abstand wächst die Kraft mit dem Produkt der Ladungen: n Reibstriche → n² · Pfeil bei einem.
    if (L1[1]) pruefe(nahe(lb / L1[1], n * n, 1e-6), `${wo}: der Pfeil ist ${(lb / L1[1]).toFixed(3)}-mal so lang wie bei einem Reibstrich statt ${n * n}-mal`);
    const vom = nah === "pullover" ? s.pullover : s.ballon2;
    pruefe(nahe(s.kb.x1, s.ballon, 1e-6) && nahe(s.kg.x1, vom, 1e-6), `${wo}: die Kraftpfeile setzen nicht an ihren Körpern an`);
    // Ungleichnamig: aufeinander zu; gleichnamig: voneinander weg.
    const zueinander = Math.sign(s.kb.x2 - s.kb.x1) === Math.sign(vom - s.ballon) && Math.sign(s.kg.x2 - s.kg.x1) === Math.sign(s.ballon - vom);
    pruefe(nah === "pullover" ? zueinander : !zueinander && Math.sign(s.kb.x2 - s.kb.x1) === Math.sign(s.ballon - vom), `${wo}: die Kraftpfeile zeigen in die falsche Richtung`);
    const text = await page.evaluate(() => document.getElementById("la-text").innerText);
    pruefe(text.includes(`${n * n}-mal`) && (nah === "pullover" ? /ziehen sich an/.test(text) : /stoßen sich ab/.test(text)), `${wo}: der Text sagt nicht, was zu sehen ist — „${text}“`);
  }
  const bsp = await kasten(page, "sec-ladung");
  pruefe(bsp.includes("−8 · 10") && bsp.includes("= −8 nC") && bsp.includes("+8 nC") && nahe(5e10 * E_SEITE, 8e-9, 1e-22), "Ladung: das Beispiel rechnet falsch");
}

// ════════════════ 2. Spannung ════════════════

async function spannung(page) {
  const SKALA = { "1.5": 8, "4.5": 25, 12: 60, 230: 1200 };
  for (const u of ["1.5", "4.5", "12", "230"]) for (const qw of [0.5, 2, 3.5, 5]) {
    await waehle(page, "sp-quelle", u);
    const U = Number(u), Q = await stelle(page, "sp-q", qw), W = Q * U, h = W / G, wo = `Spannung ${U} V, ${Q} C`;
    const B = (r) => rolle(page, "#sp-bilanz", r);
    pruefe(trifft(await B("w"), W, 2) && trifft(await B("h"), h, 2), `${wo}: die Bilanz nennt ${await B("w")} J und ${await B("h")} m statt ${W} J und ${h.toFixed(2)} m`);
    const D = await lies(page, '#sp-mount g[data-diagramm="energie"]'), w = welt(D);
    const g = pfad(D, w, "gerade");
    pruefe(g.length === 2 && nahe(g[0][0], 0, 1e-6) && nahe(g[0][1], 0, 1e-6) && nahe(g[1][1] / g[1][0], U, U * 0.003), `${wo}: die Gerade geht nicht durch den Ursprung mit der Steigung ${U} J je C`);
    const [p] = pkt(D, w, "jetzt");
    pruefe(!!p && nahe(p[0], Q, 0.01) && nahe(p[1], W, SKALA[u] * 0.003), `${wo}: der Punkt steht nicht bei (${Q} | ${W})`);
    // Die Achse reicht über den größten Wert: 5 C · U.
    pruefe(nahe(w.Y(D.gitter.reduce((a, b) => (a.y < b.y ? a : b)).y), SKALA[u], 1e-6) && SKALA[u] >= 5 * U, `${wo}: die Energieachse reicht nicht bis ${SKALA[u]} J`);
  }
  const bsp = await kasten(page, "sec-spannung");
  pruefe(bsp.includes("10 C · 100.000.000 V = 1.000.000.000 J") && 10 * 1e8 === 1e9, "Spannung: das Beispiel rechnet falsch");
}

// ════════════════ 3. Strom ════════════════

async function strom(page) {
  for (const [iw, tw, u] of [[0.5, 20, "4.5"], [0.1, 1, "1.5"], [2, 60, "12"], [1.3, 37, "4.5"], [0.7, 45, "12"]]) {
    await waehle(page, "st-u", u);
    const I = await stelle(page, "st-i", iw), t = await stelle(page, "st-t", tw), U = Number(u), wo = `Strom ${I} A, ${t} s, ${U} V`;
    const Q = I * t, N = Q / E_SEITE, W = U * I * t;
    const B = (r) => rolle(page, "#st-bilanz", r);
    const nB = wiss(await page.evaluate(() => document.querySelector('#st-bilanz [data-rolle="n"]').innerText));
    pruefe(trifft(await B("q"), Q, 1) && nahe(nB / N, 1, 0.006) && trifft(await B("w"), W, 2), `${wo}: die Bilanz stimmt nicht (Q = ${Q} C, N = ${N.toExponential(3)}, W = ${W} J)`);
    const D = await lies(page, '#st-mount g[data-diagramm="ladung"]'), w = welt(D);
    const g = pfad(D, w, "gerade");
    pruefe(g.length === 2 && nahe(g[0][1], 0, 1e-6) && nahe(g[1][0], 60, 1e-6) && nahe(g[1][1], 60 * I, 0.3), `${wo}: die Gerade ist nicht Q = ${I} A · t`);
    const [p] = pkt(D, w, "jetzt");
    pruefe(!!p && nahe(p[0], t, 0.1) && nahe(p[1], Q, 0.3), `${wo}: der Punkt steht nicht bei (${t} | ${Q})`);
    // Die technische Stromrichtung läuft außen vom Pluspol weg (links hoch, rechts runter), die Elektronen innen dagegen.
    const s = await page.evaluate(() => {
      const m = document.getElementById("st-mount");
      const pf = (r) => { const l = m.querySelector(`line[data-rolle="${r}"]`); return { x: +l.getAttribute("x1"), dy: +l.getAttribute("y2") - +l.getAttribute("y1") }; };
      const pos = (c) => +m.querySelector(`text.${c}`).getAttribute("x");
      const q = m.querySelector('[data-rolle="quelle"]');
      return { tl: pf("technisch-links"), tr: pf("technisch-rechts"), el: pf("elektronen-links"), er: pf("elektronen-rechts"), plus: pos("si-plus"), minus: pos("si-minus"), qx: +q.getAttribute("x"), qb: +q.getAttribute("width") };
    });
    // Pluspol links: Der Strom verlässt ihn nach links und läuft im linken Draht hinauf.
    pruefe(s.plus < s.minus && s.plus < s.qx + s.qb / 2 && s.tl.dy < 0 && s.tr.dy > 0 && s.el.dy > 0 && s.er.dy < 0 && s.tl.x < s.el.x && s.tr.x > s.er.x,
      `${wo}: Stromrichtung und Elektronenrichtung passen nicht zum Pluspol`);
  }
  const bsp = await kasten(page, "sec-strom");
  pruefe(bsp.includes("Q = 0,3 A · 600 s = 180 C") && bsp.includes("W = 4,5 V · 0,3 A · 600 s = 810 J") && nahe(0.3 * 600, 180, 1e-9) && nahe(4.5 * 0.3 * 600, 810, 1e-9) && bsp.includes("10 min = 600 s"), "Strom: das Beispiel rechnet falsch");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 3, {
    "quiz-ladung": (o) => o === "Er hat Elektronen vom Pullover bekommen",
    "quiz-spannung": (o) => z(o.replace(/ J$/, "")) === 2 * 4.5,
    "quiz-strom": (o) => z(o.replace(/ C$/, "")) === 0.5 * 60,
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 16/200 (n ≈ 16), E2 59/200 (n ≈ 61), M1 79/200 (n ≈ 88), M2 62/200 (n ≈ 65), S1 56/200 (n ≈ 58), S2 82/200 (n ≈ 93),
// K1 47/200 (n ≈ 48), K2 85/200 (n ≈ 97).
const RUNDEN = 20;
const SCHRANKE = [6, 11, 12, 11, 11, 12, 10, 12];
const TOL = 0.0051;

async function aufgaben(page) {
  const auf = [
    ["E1 Ladung", (f) => {
      const m = f.match(/bekommt beim Reiben (\d+) · 1010 Elektronen dazu/);
      if (!m) return null;
      const k = Number(m[1]);
      return { richtig: r2(1.6 * k), toleranz: TOL, falsch: [[k, "noch keine Ladung"], [16 * k, "Zehnerpotenz"], [0.16 * k, "Zehnerpotenz"]] };
    }],
    ["E2 Energie", (f) => {
      const m = f.match(/\(([\d,]+) V\) bewegt eine Ladung von ([\d,]+) C/);
      if (!m) return null;
      const U = z(m[1]), Q = z(m[2]);
      return { richtig: r2(Q * U), toleranz: TOL, falsch: [[Q / U, "Geteilt statt malgenommen"], [U / Q, "schon die Energie je Coulomb"], [Q + U, "nicht addiert"]] };
    }],
    ["M1 Ladung", (f) => {
      const m = f.match(/fließt (\d+) min lang ein Strom der Stärke ([\d,]+) A/);
      if (!m) return null;
      const tmin = Number(m[1]), I = z(m[2]);
      return { richtig: r2(I * tmin * 60), toleranz: TOL, falsch: [[I * tmin, "in Sekunden"], [I / (tmin * 60), "nicht teilen"], [(tmin * 60) / I, "nicht teilen"]] };
    }],
    ["M2 Energie", (f) => {
      const m = f.match(/arbeitet mit (\d+) V und liefert ([\d,]+) A, und zwar ([\d,]+) h lang/);
      if (!m) return null;
      const U = Number(m[1]), I = z(m[2]), th = z(m[3]);
      return { richtig: r2(U * I * th * 3600), toleranz: TOL, falsch: [[U * I, "Die Zeit fehlt"], [U * I * th, "1 h = 3600 s"], [U * th * 3600, "Die Stromstärke fehlt"]] };
    }],
    ["S1 Spannung", (f) => {
      const m = f.match(/einer Ladung von ([\d,]+) C insgesamt ([\d,.]+) J Energie mit/);
      if (!m) return null;
      const Q = z(m[1]), W = z(m[2]);
      return { richtig: r2(W / Q), toleranz: TOL, falsch: [[W * Q, "nicht ihr Produkt"], [Q / W, "Umgedreht"], [W - Q, "nicht subtrahiert"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Zeit", (f) => {
      const m = f.match(/fließt ein Strom von ([\d,]+) A\. Wie lange \(in s\) dauert es, bis eine Ladung von ([\d,.]+) C/);
      if (!m) return null;
      const I = z(m[1]), Q = z(m[2]);
      return { richtig: r2(Q / I), toleranz: TOL, falsch: [[Q * I, "Ladung durch Stromstärke"], [I / Q, "Umgedreht"], [Q / I / 60, "in Minuten"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S2: keine Probe — „${frage}“`) };
    }],
    ["K1 Elektronen", (f) => {
      const m = f.match(/fließt (\d+) s lang ein Strom von ([\d,]+) A\. Wie viele Elektronen/);
      if (!m) return null;
      const t = Number(m[1]), I = z(m[2]), N18 = (I * t) / E_SEITE / 1e18;
      return { richtig: r2(N18), toleranz: TOL, falsch: [[I * t, "Das ist die Ladung"], [I / E_SEITE / 1e18, "Die Zeit fehlt"], [N18 * 10, "Zehnerpotenz"]] };
    }],
    ["K2 Blitz", (f) => {
      const m = f.match(/Spannung von (\d+) Millionen Volt\. Er dauert ([\d,]+) ms .* Strom von ([\d.]+) A/);
      if (!m) return null;
      const U = Number(m[1]) * 1e6, t = z(m[2]) / 1000, I = z(m[3]), W = (U * I * t) / 1e6;
      return { richtig: r2(W), toleranz: TOL, falsch: [[(U * I) / 1e6, "Die Dauer fehlt"], [W * 1000, "Tausendstelsekunden"], [I * t, "Das ist die Ladung"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-ladung", "sec-spannung", "sec-strom"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 3, brot: "1. Elektrostatik",
    klasse: 9, einheit: "spannung-und-induktion", einheitKarte: "2. Spannung und Induktion", praefix: "si",
    karten: [["physik/klasse-9/spannung-und-induktion/index.html", "elektrostatik.html", "1. Elektrostatik"]],
    formeln: ["Q = N · e", "W = Q · U", "Q = I · t", "W = U · I · t", "1 V = 1 J/C", "1 A = 1 C/s", "Elektrische Ladung", "Ladung und Strom"],
    groessen: [
      ["Q", /Ladung Q/], ["C", /Coulomb \(C\)/], ["e", /Elementarladung e/], ["N", /Ballon N Elektronen/], ["nC", /Nanocoulomb \(nC\)/],
      ["W", /Energie W/], ["U", /Spannung U/], ["V", /Volt \(V\)/], ["h", /Höhe h/], ["I", /Stromstärke I/], ["A", /Ampere \(A\)/], ["t", /Zeit t/],
    ],
  });
  // Kein Vorgriff auf den Stromkreis (TF 9): kein Widerstand, kein Ohmsches Gesetz.
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft]").forEach((x) => x.remove()); return k.textContent; });
  pruefe(!/Widerstand|Ohm|Reihenschaltung|Parallelschaltung/.test(t), "Gerüst: die Seite greift auf den Stromkreis vor (Widerstand, Ohm, Schaltungen)");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["ladung", ladung], ["spannung", spannung], ["strom", strom], ["quizze", quizze], ["aufgaben", aufgaben],
], ".si-kurve, .si-achse, .si-pfeil, .si-seil, .si-hilfe", async (page) => {
  // Im Dunkeln auch der zweite Ballon und die Kraftpfeile.
  await waehle(page, "la-nah", "ballon");
  await setzeRegler(page, "la-n", 6);
});
