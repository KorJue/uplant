// Fachliche Prüfung: Physik, Klasse 10, Gesetzmäßigkeiten im elektrischen Stromkreis, Thema 2 „Arbeiten mit Schaltungen“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. REIHE: Drahtstücke, deren Länge ihr Widerstand ist; beim Zusammenschieben ändert sich keine Länge. Die Höhenlinie darunter fällt
//      in jedem Stück gleich steil, die Stufen sind die Teilspannungen.
//   2. PARALLEL: gleich lange Stücke, deren Querschnitt der Leitwert ist; zusammengeschoben addieren sich die Querschnitte. Die Balken
//      der Stromstärken stehen alle im selben Maßstab, I₁ und I₂ hintereinander sind so lang wie I.
//   3. HAUSHALT: alle 64 Stellungen der Schalter: Gesamtstrom, Sicherung, Kurzschluss, Erwärmung des Kabels.
//   4. GEMISCHT (optional): jeder Schritt gegen die Knotengleichung, durch Halbieren gelöst.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/stromkreis/schaltungen.html";
const NETZ = 230;

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 300)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
const strom = (I) => (I < 1 ? `${de(1000 * I, 1)} mA` : `${de(I, 3)} A`);
// Spannung am Knoten, für die sich die Ströme aufheben — durch Halbieren, ohne die Formeln der Seite.
function halbiere(f, u, o) { for (let i = 0; i < 80; i++) { const m = (u + o) / 2; if (f(m) > 0) o = m; else u = m; } return (u + o) / 2; }

// ════════════════ 1. Reihe ════════════════

async function reihe(page) {
  for (const [a, b, U] of [[30, 60, 9], [10, 10, 3], [100, 10, 12], [100, 100, 12], [20, 90, 7], [70, 40, 5]]) {
    const laengen = [];
    for (const s of [0, 50, 100]) {
      await stelle(page, "rs-a", a); await stelle(page, "rs-b", b); await stelle(page, "rs-u", U); await stelle(page, "rs-s", s);
      const wo = `Reihe ${a} Ω und ${b} Ω an ${U} V, ${s} %`, roh = await lies(page, "#rs-mount"), r = await rollen(page, "#rs-mount");
      // Eigene Rechnung: Die Stromstärke ist die, bei der beide Teilspannungen zusammen U ergeben.
      const I = halbiere((i) => i * a + i * b - U, 0, 100), U1 = a * I, U2 = b * I;
      const d1 = r["draht-1"][0], d2 = r["draht-2"][0], g = roh.gitter.slice(0, 7);
      const y = (px) => g[0].wert + ((px - g[0].y) * (g[6].wert - g[0].wert)) / (g[6].y - g[0].y);
      laengen.push([d1.width, d2.width]);
      pruefe(nahe(d1.width / d2.width, a / b, 1e-3) && nahe(d1.height, d2.height, 1e-9), `${wo}: die Längen verhalten sich nicht wie die Widerstände, oder die Drähte sind verschieden dick`);
      pruefe(s === 100 ? nahe(d1.x + d1.width, d2.x, 0.02) : d2.x - d1.x - d1.width > 20, `${wo}: der Abstand der Stücke ist ${(d2.x - d1.x - d1.width).toFixed(1)}`);
      const h = r.hoehe[0].z, l = []; for (let i = 0; i + 1 < h.length; i += 2) l.push([h[i], y(h[i + 1])]);
      const soll = [[null, 0], [null, U], [d1.x, U], [d1.x + d1.width, U - U1], [d2.x, U2], [d2.x + d2.width, 0], [null, 0]];
      pruefe(l.length === 7 && l.every(([x, v], i) => nahe(v, soll[i][1], 0.03) && (soll[i][0] === null || nahe(x, soll[i][0], 0.03))), `${wo}: die Höhenlinie ist ${l.map((q) => q.map((v) => v.toFixed(2)).join("/")).join(" ")}`);
      const steil = (i) => (l[i + 1][1] - l[i][1]) / (l[i + 1][0] - l[i][0]);
      pruefe(nahe(steil(2) / steil(4), 1, 0.01), `${wo}: in beiden Stücken desselben Drahts fällt die Höhe verschieden steil`);
      const [p1, p2] = [r.u1[0], r.u2[0]];
      pruefe(nahe(p1["data-wert"], U1, 1e-9) && nahe(p2["data-wert"], U2, 1e-9) && nahe(y(p1.y1), U, 0.03) && nahe(y(p1.y2), U2, 0.03) && nahe(y(p2.y1), U2, 0.03) && nahe(y(p2.y2), 0, 0.03), `${wo}: die Pfeile zeigen nicht U₁ = ${U1.toFixed(2)} V und U₂ = ${U2.toFixed(2)} V`);
      if (s === 100) {
        const k = r.gesamt[0]; pruefe(nahe(k["data-wert"], a + b, 1e-9) && nahe(Math.max(...k.z.filter((_, i) => i % 2 === 0)) - Math.min(...k.z.filter((_, i) => i % 2 === 0)), d1.width + d2.width, 0.03), `${wo}: die Klammer fasst nicht beide Stücke`);
      } else pruefe(!r.gesamt, `${wo}: Klammer, obwohl die Stücke noch getrennt sind`);
      const bi = await textVon(page, "#rs-bilanz"), t = await textVon(page, "#rs-text"), bt = await bildText(page, "#rs-mount");
      enthaelt(bi, `= ${a + b} Ω`, wo); enthaelt(bi, `${de(1000 * I, 1)} mA`, wo); enthaelt(bi, `${de(U1)} V`, wo); enthaelt(bi, `${de(U2)} V, zusammen ${U} V`, wo);
      enthaelt(bt, strom(I), wo); enthaelt(bt, `${de(U1)} V`, wo); enthaelt(bt, `${de(U2)} V`, wo);
      enthaelt(t, s === 100 ? `${a} cm + ${b} cm = ${a + b} cm` : a === b ? "Beide Widerstände sind gleich groß" : `Am ${U1 > U2 ? "ersten" : "zweiten"} Stück liegt mehr Spannung`, wo);
    }
    pruefe(laengen.every((q) => nahe(q[0], laengen[0][0], 1e-9) && nahe(q[1], laengen[0][1], 1e-9)), `Reihe ${a}, ${b}: beim Zusammenschieben ändert sich die Länge eines Stücks`);
  }
}

// ════════════════ 2. Parallel ════════════════

async function parallel(page) {
  for (const [a, b, U] of [[20, 30, 12], [10, 10, 12], [60, 60, 3], [10, 60, 7], [45, 15, 5], [25, 35, 9]]) {
    const hoehen = [];
    for (const s of [0, 45, 100]) {
      await stelle(page, "pr-a", a); await stelle(page, "pr-b", b); await stelle(page, "pr-u", U); await stelle(page, "pr-s", s);
      const wo = `Parallel ${a} Ω und ${b} Ω an ${U} V, ${s} %`, r = await rollen(page, "#pr-mount"), I1 = U / a, I2 = U / b, I = I1 + I2;
      const R = halbiere((x) => x * I - U, 0, 1000), d1 = r["draht-1"][0], d2 = r["draht-2"][0];
      hoehen.push([d1.height, d2.height]);
      pruefe(nahe(d1.height / d2.height, b / a, 2e-3) && d1.width === d2.width && d1.x === d2.x, `${wo}: die Querschnitte verhalten sich nicht umgekehrt wie die Widerstände, oder die Stücke sind verschieden lang`);
      pruefe(s === 100 ? nahe(d1.y + d1.height, d2.y, 0.02) : d2.y - d1.y - d1.height > 20, `${wo}: der Abstand der Stücke ist ${(d2.y - d1.y - d1.height).toFixed(1)}`);
      if (s === 100) {
        const k = r.gesamt[0], ys = k.z.filter((_, i) => i % 2 === 1), h = Math.max(...ys) - Math.min(...ys);
        pruefe(nahe(k["data-wert"], R, 1e-6) && nahe(h, d1.height + d2.height, 0.03) && nahe((h * R) / (d1.height * a), 1, 2e-3), `${wo}: der dicke Draht passt nicht zu ${R.toFixed(2)} Ω`);
      } else pruefe(!r.gesamt, `${wo}: Klammer, obwohl die Stücke noch getrennt sind`);
      const [b1, b2, bg] = [r.i1[0], r.i2[0], r.i[0]];
      pruefe([[b1, I1], [b2, I2], [bg, I]].every(([q, i]) => nahe(q["data-wert"], i, 1e-9) && nahe(q.width / i, bg.width / I, 0.05)) && nahe(b2.x, b1.x + b1.width, 0.02) && nahe(b2.x + b2.width, bg.x + bg.width, 0.03) && bg.x + bg.width <= 581, `${wo}: die Balken der Stromstärken passen nicht zusammen`);
      const bi = await textVon(page, "#pr-bilanz"), t = await textVon(page, "#pr-text"), bt = await bildText(page, "#pr-mount");
      for (const i of [I1, I2, I]) { enthaelt(bi, `${de(i, 3)} A`, wo); enthaelt(bt, strom(i), wo); }
      enthaelt(bi, `${de(R)} Ω (Probe: ${U} V : ${de(I, 3)} A)`, wo);
      pruefe(R < Math.min(a, b), `${wo}: der Gesamtwiderstand ist nicht kleiner als der kleinste`);
      enthaelt(t, s === 100 ? (a === b ? `${de(R, 1)} Ω statt ${a} Ω` : `kleiner als der kleinere der beiden, ${Math.min(a, b)} Ω`) : a === b ? "zwei gleiche Hälften" : `dickere Stück mit ${Math.min(a, b)} Ω fließt mehr Strom`, wo);
      if (s === 100) enthaelt(bt, `${de(R)} Ω`, wo);
    }
    pruefe(hoehen.every((q) => nahe(q[0], hoehen[0][0], 1e-9) && nahe(q[1], hoehen[0][1], 1e-9)), `Parallel ${a}, ${b}: beim Zusammenschieben ändert sich ein Querschnitt`);
  }
}

// ════════════════ 3. Haushalt ════════════════

const LEISTUNG = [2300, 920, 1150, 1840, 23];
async function haushalt(page) {
  const beschriftet = await page.evaluate(() => [0, 1, 2, 3, 4].map((i) => document.getElementById(`hh-${i}`).parentElement.textContent.trim()));
  pruefe(beschriftet.every((t, i) => t.endsWith(`, ${LEISTUNG[i]} W`)), `Haushalt: die Schalter heißen ${beschriftet.join(" | ")}`);
  const RK = (0.017 * 2 * 15) / 1.5;
  for (const kabel of ["heil", "kurz"]) {
    await waehle(page, "hh-k", kabel);
    for (let m = 0; m < 32; m++) {
      if (kabel === "kurz" && m % 5) continue;
      // echte Klicks wären hier 160; gestellt wird jedes Kästchen wie von Hand, mit dem Ereignis, das der Browser dabei auslöst
      await page.evaluate((k) => { for (let i = 0; i < 5; i++) { const e = document.getElementById(`hh-${i}`), an = !!(k & (1 << i)); if (e.checked !== an) e.click(); } }, m);
      const an = LEISTUNG.map((_, i) => !!(m & (1 << i))), I = LEISTUNG.reduce((s, P, i) => s + (an[i] ? P / NETZ : 0), 0), wo = `Haushalt ${an.map(Number).join("")}, Kabel ${kabel}`;
      const r = await rollen(page, "#hh-mount"), aus = kabel === "kurz" || I > 16, si = await page.evaluate(() => document.querySelector('#hh-mount [data-rolle="sicherung"]').dataset.wert);
      pruefe(si === (aus ? "aus" : "an"), `${wo}: ${I.toFixed(1)} A, die Sicherung ist „${si}“`);
      const roh = await lies(page, "#hh-mount"), xs = roh.marken.map((q) => [q.wert, q.x]).sort((a, b) => a[0] - b[0]), X = (i) => xs[0][1] + ((i - xs[0][0]) * (xs[xs.length - 1][1] - xs[0][1])) / (xs[xs.length - 1][0] - xs[0][0]);
      pruefe(nahe(r.grenze[0].x1, X(16), 0.1), `${wo}: die Grenze steht nicht bei 16 A`);
      const bi = await textVon(page, "#hh-bilanz"), t = await textVon(page, "#hh-text"), bt = await bildText(page, "#hh-mount");
      if (kabel === "kurz") {
        const IK = NETZ / RK;
        pruefe(nahe(r.kurzschluss[0]["data-wert"], IK, 0.01) && !r.teilstrom, `${wo}: beim Kurzschluss stehen ${r.kurzschluss[0]["data-wert"]} A oder noch Teilströme da`);
        enthaelt(bi, `${de(IK, 0)} A`, wo); enthaelt(bt, `${de(IK, 0)} A`, wo); enthaelt(t, "an den Geräten vorbei", wo);
        continue;
      }
      const te = r.teilstrom || [], ein = LEISTUNG.filter((_, i) => an[i]).map((P) => P / NETZ);
      pruefe(!r.kurzschluss && te.length === ein.length && te.every((q, i) => nahe(q["data-wert"], ein[i], 1e-9) && nahe(q.width, X(ein[i]) - X(0), 0.05) && nahe(q.x, i ? te[i - 1].x + te[i - 1].width : X(0), 0.1)), `${wo}: die Teilströme liegen nicht lückenlos hintereinander`);
      if (te.length) pruefe(nahe(te[te.length - 1].x + te[te.length - 1].width, X(I), 0.1), `${wo}: der Balken endet nicht bei ${I.toFixed(1)} A`);
      pruefe(r.geraet.every((q, i) => q["data-wert"] === (an[i] ? LEISTUNG[i] : 0)), `${wo}: im Bild laufen andere Geräte`);
      enthaelt(bi, ein.length ? `${ein.map((i) => `${de(i, 1)} A`).join(" + ")}${ein.length > 1 ? ` = ${de(I, 1)} A` : ""}, erlaubt` : "0 A, erlaubt", wo);
      const P = bi.match(/= 0,34 Ω · \(([\d,]+) A\)² ≈ ([\d.]+) W/);
      pruefe(P && nahe(z(P[2]), RK * I * I, 0.51) && nahe(z(P[2]), 0.34 * z(P[1]) ** 2, 0.51) && /würde/.test(bi) === aus, `${wo}: das Kabel wird mit „${P && P[0]}“ geheizt, erwartet ${(RK * I * I).toFixed(1)} W`);
      enthaelt(t, aus ? "Überlast" : I === 0 ? "Alles ist aus" : "Jedes Gerät bekommt 230 V", wo);
      pruefe(/Sicherung: AUS/.test(bt) === aus, `${wo}: die Beschriftung der Sicherung passt nicht`);
    }
  }
}

// ════════════════ 4. Gemischt (optional) ════════════════

async function gemischt(page) {
  const U = 12;
  for (const [a, b, c] of [[8, 20, 30], [5, 10, 10], [30, 60, 60], [12, 60, 10], [17, 40, 50]]) {
    // Knotengleichung: Was durch R₁ kommt, geht durch R₂ und R₃ weiter.
    const V = halbiere((v) => v / b + v / c - (U - v) / a, 0, U), I = (U - V) / a, I2 = V / b, I3 = V / c, R23 = V / I, R = U / I;
    for (let s = 0; s <= 4; s++) {
      await stelle(page, "gm-a", a); await stelle(page, "gm-b", b); await stelle(page, "gm-c", c); await stelle(page, "gm-s", s);
      const wo = `Gemischt ${a}, ${b}, ${c} Ω, Schritt ${s}`, r = await rollen(page, "#gm-mount"), bi = await textVon(page, "#gm-bilanz"), bt = await bildText(page, "#gm-mount"), t = await textVon(page, "#gm-text");
      const da = Object.keys(r).filter((k) => /^(r1|r2|r3|r23|ersatz)$/.test(k)).sort().join(), soll = [{ r1: a, r2: b, r3: c }, { r1: a, r23: R23 }, { ersatz: R }, { r1: a, r23: R23, u1: U - V, u23: V }, { r1: a, r2: b, r3: c, i: I, i2: I2, i3: I3 }][s];
      pruefe(da === Object.keys(soll).filter((k) => /^r|^e/.test(k)).sort().join() && Object.entries(soll).every(([k, w]) => r[k] && nahe(r[k][0]["data-wert"], w, 1e-6)), `${wo}: im Bild stehen ${da} mit anderen Werten`);
      for (const [k, w] of Object.entries(soll)) enthaelt(bt, k.startsWith("r") || k === "ersatz" ? `${de(w)} Ω` : k.startsWith("u") ? `${de(w)} V` : `${de(w, 3)} A`, wo);
      for (const x of [[], [`${de(R23)} Ω`], [`${de(R)} Ω`], [`${de(I, 3)} A`, `${de(U - V)} V`, `${de(V)} V`], [`${de(I2, 3)} A`, `${de(I3, 3)} A`, `${de(I, 3)} A`]][s]) enthaelt(bi, x, wo);
      enthaelt(t, ["weder die Regel für Reihen", "R₂ und R₃ liegen parallel", "zwei Widerstände in Reihe", "Nun geht es zurück", "am Knoten stimmt die Summe"][s], wo);
    }
  }
}

// ════════════════ Beispiele ════════════════

async function beispiele(page) {
  const hat = async (sec, art, liste, n = 0) => { const t = await kasten(page, sec, art, n); for (const x of liste) pruefe(t.includes(x), `Beispiel in ${sec} (${art}): „${x}“ fehlt — „${t.slice(0, 320)}“`); };
  await hat("sec-reihe", "beispiel-box", [`9 V − 2 V = ${9 - 2} V`, `7 V : 0,02 A = ${de(7 / 0.02)} Ω`]);
  await hat("sec-parallel", "beispiel-box", [`12 V : 9,6 Ω = ${de(12 / 9.6)} A`, `12 · 1,25 A = ${de(12 * 1.25)} A`, `12 V : 15 A = ${de(12 / 15)} Ω, ein Zwölftel`]);
  pruefe(nahe(9.6 / 12, 0.8, 1e-9), "Beispiel Heckscheibe: 0,8 Ω ist kein Zwölftel von 9,6 Ω");
  const R = (0.017 * 30) / 1.5;
  await hat("sec-haushalt", "beispiel-box", [`= ${de(R)} Ω`, `(8 A)² ≈ ${de(R * 64, 0)} W`, `bei 16 A mit ${de(R * 256, 0)} W, viermal so viel`, `bei 32 A schon ${de(R * 1024, 0)} W`]);
  await hat("sec-haushalt", "wissen-box", [`230 V · 16 A = ${230 * 16} W`]);
  await hat("sec-gemischt", "beispiel-box", [`${8 / 2} Ω`, `2 Ω + 4 Ω = ${2 + 4} Ω`, `An 12 V fließen ${12 / 6} A`, "die Hälfte, 1 A"]);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 4, {
    "quiz-reihe": (o) => nahe(z(o.replace(" V", "")), (9 * 20) / 60, 1e-9),
    "quiz-parallel": (o) => nahe(z(o.replace(" Ω", "")), halbiere((r) => (2 * r) / 60 - 1, 0, 100), 1e-6),
    "quiz-haushalt": (o) => { const m = o.match(/mit ([\d.]+) W/); return !!m && (2300 + z(m[1])) / 230 <= 16; },
    "quiz-gemischt": (o) => /kleiner, weil der Gesamtwiderstand größer wird/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 313, 209, 106, 162, 156, 177, 42, 44.
const SCHRANKE = [15, 14, 13, 14, 14, 14, 10, 10];
async function aufgaben(page) {
  const auf = [
    ["E1 Reihe", (f) => {
      const m = f.match(/mit (\d+) Ω und (\d+) Ω liegen in Reihe an ([\d,]+) V/);
      if (!m) return null;
      const [a, b, U] = m.slice(1).map(z), I = (1000 * U) / (a + b);
      return { felder: [a + b, I], toleranz: 1e-6, falschFelder: [[0, (a * b) / (a + b), "für die Parallelschaltung"], [0, Math.abs(a - b), "nicht abziehen"], [1, I / 1000, "in Ampere"], [1, (1000 * U) / a, "nur der erste"], [1, (1000 * U) / b, "nur der zweite"], [1, (a + b) / U, "Umgekehrt"]] };
    }],
    ["E2 Parallel", (f) => {
      const m = f.match(/\((\d+) Ω\) und .+? \((\d+) Ω\) parallel an (\d+) V/);
      if (!m) return null;
      const [a, b, U] = m.slice(1).map(z), i = U / a, j = U / b;
      return { richtig: i + j, toleranz: 1e-6, falsch: [[i, "durch das erste Gerät"], [j, "durch das zweite Gerät"], [U / (a + b), "nicht in Reihe"], [Math.abs(i - j), "addieren sich"]] };
    }],
    ["M1 LED", (f) => {
      const m = f.match(/LED braucht ([\d,]+) V, und es sollen (\d+) mA .* an ([\d,]+) V angeschlossen/);
      if (!m) return null;
      const [L, mA, U] = m.slice(1).map(z), x = U - L, R = x / (mA / 1000);
      return { felder: [x, R], toleranz: 1e-6, falschFelder: [[0, U + L, "Abziehen"], [0, L, "an der LED"], [1, (1000 * U) / mA, "nicht die ganze Spannung"], [1, (1000 * L) / mA, "der LED"], [1, R / 1000, "in Ampere"]] };
    }],
    ["M2 Gesamtwiderstand", (f) => {
      const m = f.match(/mit (\d+) Ω und (\d+) Ω sind parallel/);
      if (!m) return null;
      const [a, b] = m.slice(1).map(z), R = 1 / (1 / a + 1 / b);
      return { richtig: R, toleranz: 1e-6, falsch: [[a + b, "für die Reihenschaltung"], [1 / R, "Bilde noch den Kehrwert"], [(a + b) / 2, "Der Mittelwert"]] };
    }],
    ["S1 Unbekannter Widerstand", (f) => {
      const m = f.match(/mit (\d+) Ω liegt in Reihe mit einem unbekannten Widerstand an (\d+) V\. Der Strommesser zeigt ([\d.,]+) mA/);
      if (!m) return null;
      const [a, U, mA] = m.slice(1).map(z), U1 = (a * mA) / 1000, x = (U - U1) / (mA / 1000);
      return { felder: [U1, x], toleranz: 1e-6, falschFelder: [[0, U - U1, "am unbekannten"], [0, a * mA, "in Ampere"], [0, U, "verteilt sich"], [1, x + a, "der Gesamtwiderstand"], [1, a, "der bekannte Widerstand"], [1, x + 2 * a, "nicht addieren"]] };
    }],
    ["S2 Reserve", (f) => {
      const m = f.match(/mit ([\d.]+) W und (\d+) .+? mit je (\d+) W/);
      if (!m) return null;
      const [P, n, Q] = m.slice(1).map(z), ges = P + n * Q, I = ges / NETZ;
      return { felder: [I, 3680 - ges], toleranz: 1e-6, falschFelder: [[0, (P + Q) / NETZ, "mehrmals da"], [0, P / NETZ, "kommen noch dazu"], [0, ges, "Leistung in Watt"], [1, 16 - I, "freie Stromstärke"], [1, 3680, "insgesamt"], [1, ges, "läuft schon"]] };
    }],
    ["K1 Lichterkette", (f) => {
      const m = f.match(/hat (\d+) gleiche Lämpchen in Reihe\. .* 230 V, ([\d,]+) W/);
      if (!m) return null;
      const [n, P] = m.slice(1).map(z), I = P / NETZ, u = NETZ / n;
      return { felder: [u, 1000 * I, u / I], toleranz: 1e-6, falschFelder: [[0, NETZ, "verteilen sich"], [0, n / NETZ, "Umgekehrt"], [1, (1000 * I) / n, "der ganze Strom"], [1, I, "in Ampere"], [2, NETZ / I, "der ganzen Kette"]] };
    }],
    ["K2 Heizdrähte", (f) => {
      const m = f.match(/an 230 V und gibt ([\d.]+) W ab/);
      if (!m) return null;
      const P = z(m[1]), R = NETZ / (P / NETZ), s = NETZ * (NETZ / (2 * R)), p = NETZ * (NETZ / (R / 2));
      return { felder: [R, s, p], toleranz: 1e-6, falschFelder: [[0, P / NETZ, "die Stromstärke"], [0, NETZ / P, "Erst I = P : U"], [1, 2 * P, "Das wäre die Parallelschaltung"], [1, P, "doppelten Widerstand"], [1, P / 4, "jeder einzelne Heizdraht"], [2, P / 2, "Das wäre die Reihenschaltung"], [2, P, "ein Heizdraht allein"], [2, 4 * P, "Dann verdoppelt sich"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, loesung: true });
  }
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ["sec-reihe", "sec-parallel", "sec-haushalt", "sec-gemischt"], ziele: 4, brot: "2. Arbeiten mit Schaltungen",
    klasse: 10, einheit: "stromkreis", einheitKarte: "2. Gesetzmäßigkeiten im elektrischen Stromkreis", praefix: "sk",
    karten: [["physik/klasse-10/stromkreis/index.html", "schaltungen.html", "2. Arbeiten mit Schaltungen"]],
    optional: ["sec-gemischt"], optionalKaesten: ["Gemischte Schaltungen vereinfachen"],
    nurOptional: /Supraleiter|Halbleiter|Heißleiter|[Gg]emischte|Ersatzwiderstand/,
    formeln: ["Reihenschaltung", "Parallelschaltung", "R = R1 + R2", "I = I1 + I2", "Kurzschluss", "Überlast"],
    groessen: [["R", /ihr Gesamtwiderstand R/], ["I", /derselbe Strom/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Wirkungsgrad|Hochspannung|[Ee]xponential|[Ll]ogarithm|Transistor/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["reihe", reihe], ["parallel", parallel], ["haushalt", haushalt], ["gemischt", gemischt], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben", aufgaben],
], ".sk-kurve, .sk-achse, .sk-hilfe, .sk-rahmen, .sk-leitung, .sk-pol, .sk-klammer, .sk-grenze", async (page) => {
  await setzeRegler(page, "rs-s", 100); await setzeRegler(page, "gm-s", 4); await waehle(page, "hh-k", "kurz");
});
