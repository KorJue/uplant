// Fachliche Prüfung: Physik, Klasse 7, Akustische Phänomene, Thema 3 „Wie wird Schall empfangen?“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. OHR: Der Ort in der Hörschnecke kommt aus der Formel von Greenwood, umgekehrt durch Halbieren; jede Nummer steht bei ihrem Teil.
//   2. HÖRBEREICHE: Die Balken werden an den großen Strichen (jeder zehnmal so viel) abgelesen; wer mithört, wird neu entschieden.
//   3. SCHALLPEGEL: −6 dB und +3 dB gegen die genaue Rechnung mit dem Zehnerlogarithmus; Skala, Anzeige und Abstand im Bild.
//   4. HÖRDAUER: Die erlaubte Zeit gehört immer zur gleichen Schallmenge; Balken und Punkt werden zurückgelesen.
//   5. LÄRMSCHUTZ: alle 32 Kombinationen; Balken, Ziellinie und die gezeichneten Maßnahmen.
//   6. RICHTUNGSHÖREN: Umweg als Abstand der Ohren in Richtung der Quelle, Front senkrecht dazu.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-7/akustische-phaenomene/schallwahrnehmung.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const enthaelt = (t, s, wo) => pruefe(t.includes(s), `${wo}: „${s}“ fehlt in „${t.slice(0, 260)}“`);
const de = (x, st = 2) => (Number(x.toFixed(st)) + 0).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: Math.abs(x) >= 1e4 }).replace("-", "−");
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
// Eine angezeigte Zahl, gerundet auf die Stellen, die dastehen.
const passt = (s, soll) => { const st = (String(s).split(",")[1] || "").length; return nahe(z(s), soll, 0.5 * 10 ** -st + 1e-9 * Math.max(1, Math.abs(soll))); };

// ════════════════ 1. Das Ohr ════════════════

// Greenwood (1990): f = 165,4 Hz · (10^(2,1·x) − 0,88), x = Anteil der Länge vom inneren Ende aus; umgekehrt wird durch Halbieren.
const greenwood = (mm) => 165.4 * (10 ** (2.1 * (1 - mm / 35)) - 0.88);
function halbiere(f, a, b) { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Math.sign(f(m)) === Math.sign(f(a))) a = m; else b = m; } return (a + b) / 2; }
const TOENE = [100, 200, 500, 1000, 2000, 4000, 6000, 8000, 12000, 16000];
const hertz = (f) => `${de(f)} Hz${f >= 1000 ? ` = ${de(f / 1000)} kHz` : ""}`;
async function ohr(page) {
  const WEG = ["Ohrmuschel", "Gehörgang", "Trommelfell", "Gehörknöchelchen", "Hörschnecke", "Hörnerv"];
  let vorher = 99;
  for (let i = 0; i < 10; i++) {
    const s = (i % 6) + 1; await stelle(page, "oh-s", s); await stelle(page, "oh-f", i);
    const wo = `Ohr, Station ${s}, ${TOENE[i]} Hz`, r = await rollen(page, "#oh-mount"), m = (await lies(page, "#oh-mount")).marken, b = await textVon(page, "#oh-bilanz"), t = await textVon(page, "#oh-text");
    const X = (px) => m[0].wert + ((px - m[0].x) * (m[m.length - 1].wert - m[0].wert)) / (m[m.length - 1].x - m[0].x), ort = X(r.ort[0].x1), soll = halbiere((x) => greenwood(x) - TOENE[i], 0, 35);
    pruefe(m.length === 8 && m[m.length - 1].wert === 35 && nahe(ort, soll, 0.05) && ort < vorher, `${wo}: im Bild schwingt die Hörschnecke ${ort.toFixed(1)} mm hinter dem Eingang statt ${soll.toFixed(1)} mm`); vorher = ort;
    enthaelt(b, `Station ${s} von 6: ${WEG[s - 1]}`, wo); enthaelt(b, `Ein Ton mit ${hertz(TOENE[i])} bringt die Hörschnecke etwa ${de(soll, 0)} mm hinter dem Eingang`, wo);
    const an = r.station.filter((e) => e["data-an"] === 1);
    pruefe(r.station.length === 6 && an.length === 1 && an[0]["data-nr"] === s && new RegExp(s === 4 ? "Hammer, Amboss und Steigbügel" : WEG[s - 1]).test(t), `${wo}: hervorgehoben ist Station ${an.map((e) => e["data-nr"]).join(", ")}, der Text sagt „${t}“`);
    // Jede Nummer steht neben ihrem Teil, und der Weg führt von links nach rechts.
    const lage = await page.evaluate(() => { const S = document.querySelector("#oh-mount svg"), T = [...S.querySelectorAll('[data-rolle="station"]')].map((e) => { const q = e.getBBox(); return { x0: q.x, x1: q.x + q.width, y0: q.y, y1: q.y + q.height }; }); return { T, N: [...S.querySelectorAll("text")].filter((e) => /^[1-6]$/.test(e.textContent) && Number(e.getAttribute("y")) < 230).map((e) => [Number(e.textContent), Number(e.getAttribute("x")), Number(e.getAttribute("y"))]) }; });
    const weg = (q, x, y) => Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.y0 - y, 0, y - q.y1));
    pruefe(lage.N.length === 6 && lage.N.every(([n, x, y]) => lage.T.every((q, j) => j === n - 1 || weg(q, x, y) > weg(lage.T[n - 1], x, y))) && lage.T.every((q, j) => !j || q.x1 > lage.T[j - 1].x1), `${wo}: eine Nummer steht nicht bei ihrem Teil`);
  }
}

// ════════════════ 2. Hörbereiche ════════════════

// Hörbereiche bei mäßiger Lautstärke nach Heffner und Heffner (gerundet), dieselben Werte wie in der Klasse 10.
const HOEREN = { jung: [20, 20000], alt: [20, 12000], hund: [67, 45000], katze: [45, 65000], fledermaus: [2000, 110000], delfin: [150, 150000] };
const STIMME = { jung: [80, 1100], alt: [80, 1100], hund: [450, 1100], katze: [750, 1500], fledermaus: [10000, 110000], delfin: [7000, 120000] };
const NAME = { jung: "Mensch, 12 Jahre", alt: "Mensch, 65 Jahre", hund: "Hund", katze: "Katze", fledermaus: "Fledermaus", delfin: "Delfin" };
const LEITER = [10, 15, 30, 50, 100, 200, 440, 1000, 2000, 5000, 10000, 15000, 18000, 25000, 40000, 60000, 100000, 140000];
async function bereiche(page) {
  for (let i = 0; i < LEITER.length; i++) {
    await stelle(page, "be-f", i);
    const f = LEITER[i], wo = `Hörbereiche, ${f} Hz`, r = await rollen(page, "#be-mount"), b = await textVon(page, "#be-bilanz"), t = await textVon(page, "#be-text");
    const ids = await page.evaluate(() => Object.fromEntries(["hoeren", "stimme"].map((x) => [x, [...document.querySelectorAll(`#be-mount [data-rolle="${x}"]`)].map((e) => e.dataset.id)])));
    for (const x of ["hoeren", "stimme"]) r[x].forEach((e, j) => { e["data-id"] = ids[x][j]; });
    const dek = await page.evaluate(() => [...document.querySelectorAll("#be-mount line[data-dekade]")].map((e) => [Number(e.dataset.dekade), Number(e.getAttribute("x1"))]));
    // Jeder große Strich ist zehnmal so viel wie der vorige und steht gleich weit von ihm entfernt.
    const px = dek[1][1] - dek[0][1], F = (x) => 10 ** (1 + (x - dek[0][1]) / px);
    pruefe(dek.length === 5 && dek.every(([v, x], j) => v === 10 ** (j + 1) && nahe(x, dek[0][1] + j * px, 0.05)), `${wo}: die großen Striche stehen nicht gleich weit auseinander`);
    for (const [rolle, soll] of [["hoeren", HOEREN], ["stimme", STIMME]]) for (const e of r[rolle]) pruefe(nahe(F(e.x) / soll[e["data-id"]][0], 1, 0.005) && nahe(F(e.x + e.width) / soll[e["data-id"]][1], 1, 0.005), `${wo}: ${rolle} ${e["data-id"]} reicht im Bild von ${F(e.x).toFixed(0)} bis ${F(e.x + e.width).toFixed(0)} Hz`);
    pruefe(r.hoeren.length === 6 && r.stimme.length === 6 && nahe(F(r.frequenz[0].x1) / f, 1, 0.005), `${wo}: der Strich der Frequenz steht bei ${F(r.frequenz[0].x1).toFixed(0)} Hz`);
    const wer = Object.keys(HOEREN).filter((k) => f >= HOEREN[k][0] && f <= HOEREN[k][1]);
    pruefe(r.hoeren.every((e) => /blass/.test(e.klasse) !== wer.includes(e["data-id"])), `${wo}: die falschen Balken sind hervorgehoben`);
    enthaelt(b, `Frequenz: ${hertz(f)}, für Menschen ${f < 20 ? "Infraschall" : f > 20000 ? "Ultraschall" : "hörbar"}`, wo); enthaelt(b, `Hören können das: ${wer.map((k) => NAME[k]).join(" · ") || "keiner von ihnen"}`, wo);
    pruefe((f < 20 ? /^Infraschall/ : f > 20000 ? /^Ultraschall/ : f <= 1100 ? /auch unsere Stimmen/ : f <= 12000 ? /^Das hören Jung und Alt/ : /Großeltern wahrscheinlich nicht mehr/).test(t) && (f <= 20000 || /nur Delfine/.test(t) === (wer.length === 1)), `${wo}: „${t}“`);
  }
  await stelle(page, "be-f", 16); await page.locator("#be-hoeren").click(); pruefe(/können deine Lautsprecher nicht abspielen, und hören könntest du es auch nicht/.test(await textVon(page, "#be-hinweis")), "Hörbereiche: bei Ultraschall fehlt der Hinweis zum Abspielen");
  await stelle(page, "be-f", 6); await page.locator("#be-hoeren").click(); pruefe(/absichtlich leise/.test(await textVon(page, "#be-hinweis")), "Hörbereiche: bei 440 Hz fehlt der Hinweis zur Lautstärke");
}

// ════════════════ 3. Schallpegel ════════════════

// Genau gerechnet mit dem Zehnerlogarithmus: doppelter Abstand −6,02 dB, doppelte Anzahl +3,01 dB.
const db = (L, d, n) => L - 20 * Math.log10(d) + 10 * Math.log10(n);
async function pegel(page) {
  for (const [q, L1] of [["gespraech", 60], ["fluestern", 30], ["sauger", 70], ["saege", 110]]) for (const [a, n] of [[0, 0], [1, 0], [0, 1], [3, 0], [5, 0], [2, 2], [0, 4], [4, 3], [5, 4]]) {
    await waehle(page, "pe-q", q); await stelle(page, "pe-a", a); await stelle(page, "pe-n", n);
    const wo = `Schallpegel ${q}, ${2 ** a} m, ${2 ** n} Quellen`, r = await rollen(page, "#pe-mount"), g = (await lies(page, "#pe-mount")).gitter.filter((e) => e.wert % 10 === 0).sort((x, y) => x.wert - y.wert), b = await textVon(page, "#pe-bilanz"), t = await textVon(page, "#pe-text");
    const L = L1 - 6 * a + 3 * n, Y = (px) => ((px - g[0].y) * 130) / (g[g.length - 1].y - g[0].y), p = r.pegel[0], ab = r.abstand[0];
    pruefe(nahe(db(L1, 2 ** a, 2 ** n), L, 0.15), `${wo}: ${L} dB statt genau ${db(L1, 2 ** a, 2 ** n).toFixed(2)} dB`);
    pruefe(nahe(Y(p.y), L, 0.1) && nahe(Y(p.y + p.height), 0, 0.1) && /rot/.test(p.klasse) === L >= 85 && r.anzeige[0].text === String(L), `${wo}: der Balken zeigt ${Y(p.y).toFixed(1)} dB, das Gerät ${r.anzeige[0].text} dB statt ${L} dB`);
    pruefe(r.quelle.length === 2 ** n && nahe((ab.x2 - ab.x1) / 8.7, 2 ** a, 0.01) && nahe(r.mikrofon[0].cx - ab.x2, 7, 0.01), `${wo}: im Bild sind es ${r.quelle.length} Quellen und ${((ab.x2 - ab.x1) / 8.7).toFixed(2)} m`);
    enthaelt(b, `${L1} dB${a ? ` − ${a} · 6 dB` : ""}${n ? ` + ${n} · 3 dB` : ""} = ${L} dB`, wo);
    const mal = (x) => (x === 1 ? "einmal" : `${x}-mal`); enthaelt(b, `Abstand ${a ? `${mal(a)} verdoppelt: −${6 * a} dB` : "nicht verändert"}, Anzahl ${n ? `${mal(n)} verdoppelt: +${3 * n} dB` : "nicht verändert"}`, wo);
    pruefe((L === 0 ? /^0 dB/ : L < 40 ? /^Sehr leise/ : L < 65 ? /Gespräch oder etwas leiser/ : L < 85 ? /^Laut/ : /^Sehr laut/).test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ 4. Hördauer ════════════════

async function schaeden(page) {
  for (const basis of [75, 80]) for (const k of [0, 1, 3, 4, 6, 9]) for (const h of [0.5, 1, 2.5, 6]) {
    await waehle(page, "sc-w", basis); await stelle(page, "sc-k", k); await stelle(page, "sc-h", h);
    const wo = `Hördauer ab ${basis} dB, ${k} Schritte, ${h} h`, L = basis + 3 * k, s = await lies(page, "#sc-mount"), w = welt(s), r = await rollen(page, "#sc-mount"), b = await textVon(page, "#sc-bilanz"), t = await textVon(page, "#sc-text");
    // Gleiche Schallmenge: 3 dB mehr sind doppelt so viel Schallenergie, also nur die halbe Zeit.
    let E = 40; for (let i = 0; i < k; i++) E /= 2;
    pruefe(nahe(E, 40 / 10 ** ((L - basis) / 10), 0.04 * E), `${wo}: ${E} h passen nicht zur gleichen Schallmenge`);
    pruefe(r.erlaubt.length === 10 && r.erlaubt.every((e, i) => nahe(w.X(e.x + e.width / 2), basis + 3 * i, 0.03) && nahe(w.Y(e.y), 40 / 2 ** i, 0.05) && /blass/.test(e.klasse) === (i !== k)), `${wo}: die Balken zeigen ${r.erlaubt.map((e) => w.Y(e.y).toFixed(1)).join(", ")} h`);
    const W = 7 * h, p = (100 * W) / E; pruefe(nahe(w.X(r.du[0].cx), L, 0.03) && nahe(w.Y(r.du[0].cy), W, 0.05) && /rot/.test(r.du[0].klasse) === p > 100, `${wo}: dein Punkt steht bei ${w.X(r.du[0].cx).toFixed(1)} dB und ${w.Y(r.du[0].cy).toFixed(1)} h`);
    enthaelt(b, `Du hörst 7 · ${de(h, 1)} h = ${de(W, 1)} h in der Woche`, wo);
    const e = b.match(/Erlaubt bei (\d+) dB: 40 h(?:, (einmal|\d-mal) halbiert (=|≈) ([\d,]+) h)? in der Woche(?: \(etwa (\d+) min\))?/);
    pruefe(!!e && z(e[1]) === L && (k ? e[2] === (k === 1 ? "einmal" : `${k}-mal`) && passt(e[4], E) && (e[3] === "=") === nahe(z(e[4]), E, 1e-9) : !e[2]) && (E < 1 ? nahe(z(e[5]), 60 * E, 0.51) : !e[5]), `${wo}: „${e && e[0]}“`);
    const q = b.match(/Das sind ([\d.]+)( % der erlaubten Zeit|-mal so viel wie erlaubt)/); pruefe(!!q && (q[2][0] === "-" ? p > 1000 && nahe(z(q[1]), p / 100, 0.51) : p <= 1000 && nahe(z(q[1]), p, 0.51)), `${wo}: „${q && q[0]}“ statt ${p.toFixed(1)} %`);
    pruefe((p > 100 ? /^Das ist zu viel/ : p > 70 ? /^Gerade noch/ : /gut\.$/).test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ 5. Lärmschutz ════════════════

async function laerm(page) {
  // Halb so viel Schallenergie wie bei halb so vielen Autos sind 3 dB; Tempo 30 und leiser Belag je etwa 3 dB (typische Werte).
  for (const [q, dq] of [["0", 0], ["t", 3], ["b", 3], ["tb", 6]]) for (const [w0, dw] of [["0", 0], ["w", 10]]) for (const [f, df] of [["k", 15], ["z", 30]]) for (const [e, de0] of [["0", 0], ["o", 20]]) {
    for (const [id, v] of [["la-q", q], ["la-w", w0], ["la-f", f], ["la-e", e]]) await waehle(page, id, v);
    const wo = `Lärmschutz ${q}/${w0}/${f}/${e}`, s = await lies(page, "#la-mount"), g = s.gitter.sort((a, b) => a.wert - b.wert), Y = (px) => ((px - g[0].y) * 80) / (g[g.length - 1].y - g[0].y), r = await rollen(page, "#la-mount"), b = await textVon(page, "#la-bilanz"), t = await textVon(page, "#la-text"), bt = await bildText(page, "#la-mount");
    const P = [70, 70 - dq, 70 - dq - dw, 70 - dq - dw - df, 70 - dq - dw - df - de0];
    pruefe(r.pegel.length === 5 && r.pegel.every((x, i) => nahe(Y(x.y), P[i], 0.1) && nahe(Y(x.y + x.height), 0, 0.1) && /gruen/.test(x.klasse) === P[i] <= 30), `${wo}: die Balken zeigen ${r.pegel.map((x) => Y(x.y).toFixed(1)).join(", ")} dB statt ${P.join(", ")} dB`);
    pruefe(nahe(Y(r.ziel[0].y1), 30, 0.1) && !!r.wand === (w0 === "w") && !!r.stoepsel === (e === "o") && (r.fenster[0].x1 !== r.fenster[0].x2) === (f === "k"), `${wo}: Ziellinie, Wand, Fenster oder Ohrstöpsel sind falsch gezeichnet`);
    for (const x of ["Straße, ohne Schutz", "nach der Quelle", "vor dem Fenster", "am Bett", "im Ohr"]) pruefe(bt.includes(x), `${wo}: unter den Balken fehlt „${x}“`);
    enthaelt(b, `70 dB${[["Quelle", dq], ["Wand", dw], ["Fenster", df], ["Ohrstöpsel", de0]].filter((x) => x[1]).map(([n, x]) => ` − ${x} dB (${n})`).join("")} = ${P[4]} dB im Ohr`, wo); enthaelt(b, `Am Bett sind es ${P[3]} dB, das Ziel sind höchstens 30 dB`, wo);
    pruefe((P[3] <= 30 ? /^Geschafft/ : P[4] <= 30 ? /^Mit Ohrstöpseln/ : /^Noch zu laut/).test(t), `${wo}: „${t}“`);
  }
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-laerm .wissen-box tr")].slice(1).map((tr) => tr.lastElementChild.textContent.trim()));
  pruefe(JSON.stringify(tab) === JSON.stringify(["je 3 dB weniger", "10 dB weniger", "15 dB weniger", "30 dB weniger", "20 dB weniger"]), `Lärmschutz: in der Tabelle steht ${tab.join("; ")}`);
}

// ════════════════ 6. Richtungshören ════════════════

async function richtung(page) {
  for (let w = -90; w <= 90; w += 15) {
    await stelle(page, "ri-w", w);
    const wo = `Richtungshören ${w}°`, r = await rollen(page, "#ri-mount"), b = await textVon(page, "#ri-bilanz"), t = await textVon(page, "#ri-text"), o = r.ohr.map((e) => [e.cx, e.cy]), q = [r.quelle[0].cx, r.quelle[0].cy], cm = (o[1][0] - o[0][0]) / 21, m = [(o[0][0] + o[1][0]) / 2, o[0][1]];
    const ri = [(q[0] - m[0]) / 150, (q[1] - m[1]) / 150]; pruefe(nahe((Math.atan2(ri[0], -ri[1]) * 180) / Math.PI, w, 0.1) || (w === -90 && nahe(ri[0], -1, 1e-3)), `${wo}: das Handy steht in einer anderen Richtung`);
    // Weit entfernte Quelle: Unterschied der Wege = Abstand der Ohren in Richtung der Quelle; gemessen auf 0,1 cm.
    const u = Math.abs(21 * ri[0]), ein = b.match(/Umweg zum abgewandten Ohr: ([\d,]+) cm \(gemessen\)/); pruefe(!!ein && nahe(z(ein[1]), u, 0.06), `${wo}: der Umweg ist ${u.toFixed(2)} cm, angezeigt „${ein && ein[1]}“`);
    const U = ein ? z(ein[1]) : NaN, d = b.match(/Zeitunterschied: ([\d,]+) cm : 34 cm je ms (=|≈) ([\d,]+) ms/); pruefe(!!d && z(d[1]) === U && nahe(z(d[3]), U / 34, 0.0051) && (d[2] === "=") === nahe(z(d[3]), U / 34, 1e-9), `${wo}: „${d && d[0]}“`);
    const fr = r.front[0], L = Math.hypot(fr.x2 - fr.x1, fr.y2 - fr.y1); pruefe(nahe(((fr.x2 - fr.x1) * ri[0] + (fr.y2 - fr.y1) * ri[1]) / L, 0, 0.01), `${wo}: die Schallfront steht nicht senkrecht zur Richtung`);
    if (w) { const e = r.umweg[0], lot = Math.abs((e.x2 - fr.x1) * (fr.y2 - fr.y1) - (e.y2 - fr.y1) * (fr.x2 - fr.x1)) / L; pruefe(nahe(Math.hypot(e.x2 - e.x1, e.y2 - e.y1) / cm, U, 0.05) && lot < 0.4 && nahe(e.x1, o[w > 0 ? 0 : 1][0], 0.01), `${wo}: der rote Pfeil ist ${(Math.hypot(e.x2 - e.x1, e.y2 - e.y1) / cm).toFixed(1)} cm lang oder endet nicht an der Front`); } else pruefe(!r.umweg, `${wo}: von vorn gibt es keinen Umweg`);
    pruefe(w ? t.startsWith(`Das ${w > 0 ? "rechte" : "linke"} Ohr hört den Schall zuerst`) : /gleichzeitig/.test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-ohr"), m = k.match(/8000 Hz .+?, (\d+) mm hinter dem Eingang\. Ein Ton mit 200 Hz .+?, (\d+) mm weit/); pruefe(!!m && nahe(z(m[1]), halbiere((x) => greenwood(x) - 8000, 0, 35), 0.51) && nahe(z(m[2]), halbiere((x) => greenwood(x) - 200, 0, 35), 0.51), `Beispiel Hörschnecke: „${k}“`);
  k = await kasten(page, "sec-bereiche"); enthaelt(k, `25 · 1000 = ${de(25000)} Hz`, "Beispiel Hundepfeife"); pruefe(HOEREN.jung[1] < 25000 && HOEREN.hund[1] > 25000 && /Der Hund hört die Pfeife, sein Mensch nicht/.test(k), "Beispiel Hundepfeife: falsche Antwort");
  k = await kasten(page, "sec-pegel"); enthaelt(k, `110 dB − 3 · 6 dB = ${de(110 - 18)} dB`, "Beispiel Motorsäge"); pruefe(nahe(db(110, 8, 1), 92, 0.1), "Beispiel Motorsäge: 8 m sind nicht 92 dB");
  const a = await page.evaluate(() => document.querySelector("#sec-pegel .achtung-box").textContent.replace(/\s+/g, " ")); enthaelt(a, `ergeben ${de(db(60, 1, 2), 0)} dB`, "Achtung Dezibel");
  k = await kasten(page, "sec-schaeden"); enthaelt(k, "40 h → 20 h → 10 h → 5 h → 2,5 h", "Beispiel 87 dB"); enthaelt(k, `7 : 2,5 = ${de(2.8)}`, "Beispiel 87 dB"); pruefe((87 - 75) / 3 === 4 && /Bei 81 dB wären 10 h erlaubt/.test(k), `Beispiel 87 dB: „${k}“`);
  k = await kasten(page, "sec-laerm"); pruefe(k.includes(`= ${70 - 3 - 10 - 30} dB`) && k.includes(`70 − 3 − 10 − 15 = ${70 - 28} dB`), `Beispiel Lärmschutz: „${k}“`);
  k = await kasten(page, "sec-richtung"); enthaelt(k, `21 : 34 ≈ ${de(21 / 34)}`, "Beispiel Richtungshören");
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-ohr": (o) => o === "hohe Töne" && greenwood(2) > 10000,
    "quiz-bereiche": (o) => /^Katzen hören es, die meisten Menschen nicht/.test(o) && HOEREN.katze[1] > 22000 && HOEREN.jung[1] < 22000,
    "quiz-pegel": (o) => nahe(z(o.replace(" dB", "")), db(76, 20 / 5, 1), 0.1),
    "quiz-schaeden": (o) => o === `${de(40 / 2 ** ((84 - 75) / 3))} h`,
    "quiz-laerm": (o) => /^leisere Reifen/.test(o),
    "quiz-richtung": (o) => /^Im Wasser ist der Schall viel schneller/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 49, 91, 60, 643, 218, 127, 165, 48
const SCHRANKE = [10, 12, 11, 16, 14, 13, 14, 10];
// Zahlen aus dem Text mit Tausenderpunkt ab fünf Stellen.
const zz = (s) => z(s.replace(/\.(?=\d{3}(\D|$))/g, ""));
const oft = (q) => Math.round(Math.log2(q));
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Hertz", (f) => {
      const m = f.match(/ mit ([\d.,]+) (kHz|Hz)\. Wie viele (Hertz \(Hz\)|Kilohertz \(kHz\)) sind das/); if (!m) return null;
      const w = zz(m[1]), hz = m[2] === "kHz" ? 1000 * w : w, tier = f.match(/Hundepfeife|Fledermaus|Grille|Rauchmelder|Delfin|Ultraschallgerät|Vogel/)[0], [u, o] = { Hundepfeife: [20e3, 45e3], Fledermaus: [1e4, 11e4], Grille: [3e3, 7e3], Rauchmelder: [2.5e3, 3.5e3], Delfin: [7e3, 12e4], Ultraschallgerät: [1e6, 2e7], Vogel: [1e3, 8e3] }[tier];
      pruefe(hz >= u && hz <= o, `E1: ${tier} mit ${hz} Hz gibt es nicht`); pruefe((m[2] === "kHz") === m[3].startsWith("Hertz"), `E1: gefragt ist nach derselben Einheit („${f}“)`);
      return m[2] === "kHz" ? { richtig: hz, toleranz: 1e-6, falsch: [[w / 1000, "Du hast geteilt"], [100 * w, "nicht hundert"], [10 * w, "nicht zehn"]] }
        : { richtig: w / 1000, toleranz: 1e-6, falsch: [[1000 * w, "mit 1000 malgenommen"], [w / 100, "Nur durch 100 geteilt"], [w / 10, "Nur durch 10 geteilt"]] };
    }],
    ["E2 Abstand", (f) => {
      const m = f.match(/hat in (\d+) m Abstand einen Schallpegel von (\d+) dB\. .+ in (\d+) m Abstand/); if (!m) return null;
      const [d, L, D] = m.slice(1).map(z), n = oft(D / d), r = Math.round(db(L, D / d, 1)); pruefe(D === d * 2 ** n && r === L - 6 * n, `E2: von ${d} m auf ${D} m wird nicht verdoppelt`);
      return { richtig: r, toleranz: 1e-6, falsch: [[L - 3 * n, "doppelten Anzahl"], ...(n > 1 ? [[L - 6, "für einmal verdoppeln"]] : []), [L + 6 * n, "nicht lauter"], [L / 2 ** n, "halbiert sich nicht"], ...(2 ** n !== n ? [[L - 6 * 2 ** n, "Zähle die Verdopplungen"]] : [])] };
    }],
    ["M1 Anzahl", (f) => {
      const m = f.match(/Schallpegel von (\d+) dB\. Jetzt sind es (\d+): (\d+) /); if (!m) return null;
      const [L, N, N2] = m.slice(1).map(z), n = oft(N), r = Math.round(db(L, 1, N)); pruefe(N === N2 && N === 2 ** n && r === L + 3 * n, `M1: „${f}“`);
      return { richtig: r, toleranz: 1e-6, falsch: [[L * N, "zählt man nicht zusammen"], [L + 6 * n, "gehören zum Abstand"], [L + 10 * n, "doppelt so laut empfunden"], ...(n > 1 ? [[L + 3, "für die doppelte Anzahl"]] : []), ...(N !== 3 * n ? [[L + N, "Nicht 1 dB je Schallquelle"]] : [])] };
    }],
    ["M2 Lärmschutz", (f) => {
      const m = f.match(/Haus (\d+) dB\. .+ bringen (\d+) dB weniger, eine Lärmschutzwand (\d+) dB weniger und das (gekippte|geschlossene) Fenster (\d+) dB weniger/); if (!m) return null;
      const [L, a, b] = m.slice(1, 4).map(z), c = z(m[5]), r = [a, b, c].reduce((x, y) => x - y, L); pruefe(m[4] === "gekippte" ? c === 15 : c >= 25, `M2: das ${m[4]} Fenster bringt ${c} dB`);
      return { richtig: r, toleranz: 1e-6, falsch: [[r + c, "des Fensters fehlen noch"], [r + a, "an der Quelle fehlen noch"], [r + b, "der Wand fehlen noch"], [a + b + c, "was übrig bleibt"], [2 * L - r, "abziehen, nicht dazuzählen"]] };
    }],
    ["S1 Abstand gesucht", (f) => {
      const m = f.match(/hat in (\d+) m Abstand (\d+) dB\. .+ nur noch (\d+) dB sein/); if (!m) return null;
      const [d, L, Z] = m.slice(1).map(z); let n = 0, D = d, x = L; while (x > Z + 1e-9) { x -= 6; D *= 2; n++; } pruefe(x === Z, `S1: ${L} dB und ${Z} dB liegen nicht um ein Vielfaches von 6 dB auseinander`);
      return { felder: [n, D], toleranz: 1e-6, falschFelder: [[0, 2 * n, "bringt 6 dB, nicht 3 dB"], [0, L - Z, "So viel Dezibel müssen weg"], ...(2 * n !== 2 ** n ? [[1, 2 * d * n, "nicht jedes Mal denselben Abstand"]] : []), [1, 2 * d, "einmal verdoppelt"], [1, d * 4 ** n, "Mit 3 dB je Verdopplung"]] };
    }],
    ["S2 Musik", (f) => {
      const m = f.match(/hört jeden Tag (\d+) Minuten Musik mit (\d+) dB\. .+ 40 Stunden in der Woche bei 75 dB erlaubt, und für je 3 dB mehr nur die halbe Zeit/); if (!m) return null;
      const [min, L] = m.slice(1).map(z), k = (L - 75) / 3, E = 40 * 0.5 ** k, W = (min * 7) / 60, p = (100 * W) / E; pruefe(Number.isInteger(k) && k >= 1, `S2: ${L} dB ist kein ganzer Schritt`);
      return { felder: [E, Math.round(p)], toleranz: 1e-6, falschFelder: [[0, 40 - 3 * k, "nicht um 3 Stunden"], ...(k === 3 || k === 1 ? [] : [[0, 40 / (k + 1), "Nicht durch die Zahl der Schritte"]]), [0, E / 2, "Einmal zu oft halbiert"], [1, p / 7, "für einen Tag"], [1, (100 * E) / W, "Andersherum"], [1, (100 * W) / 40, "mit 40 h gerechnet"]] };
    }],
    ["K1 Was fehlt", (f) => {
      const m = f.match(/misst man (\d+) dB Verkehrslärm\. Im (\S+) dahinter sollen es höchstens (\d+) dB sein\. Tempo 30 bringt (\d+) dB weniger, .+ bringen (\d+) dB weniger/); if (!m) return null;
      const L = z(m[1]), [Z, t, c] = m.slice(3).map(z), r = L - t - c; pruefe(r > Z && { Schlafzimmer: 30, Klassenraum: 35, Krankenzimmer: 30, Büro: 40 }[m[2]] === Z, `K1: „${f}“`);
      return { felder: [r, r - Z], toleranz: 1e-6, falschFelder: [[0, L - c, "durch Tempo 30 fehlen noch"], [0, L - t, "durch das Fenster fehlen noch"], [0, L + t - c, "nicht lauter"], [1, r, "Schallpegel im Zimmer"], [1, L - c - Z, "Ohne Tempo 30"], [1, L - Z, "insgesamt weg"]] };
    }],
    ["K2 Wer hört mit", (f) => {
      const m = f.match(/zählt (\d+) Schwingungen in (\d+) ms/), T = [...f.matchAll(/(Mensch|Hund|Katze|Fledermaus|Delfin) ([\d,]+) (Hz|kHz) bis ([\d,]+) kHz/g)].map((q) => [q[1], z(q[2]) * (q[3] === "kHz" ? 1000 : 1), 1000 * z(q[4])]); if (!m || T.length !== 5) return null;
      for (const [n, a, b] of T) { const s = HOEREN[{ Mensch: "jung", Hund: "hund", Katze: "katze", Fledermaus: "fledermaus", Delfin: "delfin" }[n]]; pruefe(a === s[0] && b === s[1], `K2: ${n} hört von ${a} bis ${b} Hz`); }
      const [n, t] = m.slice(1).map(z), h = n / (t / 1000), wer = T.filter(([, a, b]) => h >= a && h <= b).length;
      return { felder: [h / 1000, wer], toleranz: 1e-6, falschFelder: [[0, n, `Anzahl in ${t} ms`], [0, h, "Das sind Hertz"], [0, n * t, "nicht mal Zeit"], [0, t / n, "Andersherum"], [1, 5 - wer, "hören den Ton nicht"], ...(5 - wer === wer + 1 ? [] : [[1, wer + 1, "Einer zu viel"]]), ...(5 - wer === wer - 1 || wer === 1 ? [] : [[1, wer - 1, "fehlt noch jemand"]])] };
    }],
  ];
  for (let i = von; i < bis; i++) {
    const [name, deute, liesRoh] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, liesRoh, loesung: true });
  }
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ["sec-ohr", "sec-bereiche", "sec-pegel", "sec-schaeden", "sec-laerm", "sec-richtung"], ziele: 6, brot: "3. Wie wird Schall empfangen?",
    klasse: 7, einheit: "akustische-phaenomene", einheitKarte: "1. Akustische Phänomene", praefix: "ak",
    karten: [["physik/klasse-7/akustische-phaenomene/index.html", "schallwahrnehmung.html", "3. Wie wird Schall empfangen?"]],
    optional: ["sec-richtung"], optionalKaesten: ["Richtungshören"], nurOptional: /Umweg|Richtungshören|Zeitunterschied|Resonanz|Panflöte/,
    formeln: ["Hörbereich und Stimmbereich", "Der Schallpegel", "Lärmschutz", "Der Weg durch das Ohr", "Wie lange ist in Ordnung?"],
    groessen: [["Haarzellen", /Dort sitzen feine Haarzellen|In der Hörschnecke schwingt eine Flüssigkeit\. Haarzellen biegen sich mit/], ["dB", /Seine Einheit heißt Dezibel, kurz dB/], ["Hörbereich", /Der Hörbereich reicht von der tiefsten bis zur höchsten Frequenz/], ["Stimmbereich", /Der Stimmbereich ist der Teil, den es mit seiner Stimme erzeugt/], ["Hörschwelle", /0 dB ist die Hörschwelle/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  // Keine Mathematik späterer Klassen.
  const m = t.match(/Sinus|Logarithm|Wurzel|Potenz|Schalldruck|Schallleistung|Wellenlänge|Pascal/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["ohr", ohr], ["bereiche", bereiche], ["pegel", pegel], ["schaeden", schaeden], ["laerm", laerm], ["richtung", richtung], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 4)], ["aufgaben-b", (page) => aufgaben(page, 4, 8)],
], ".ak-kurve, .ak-achse, .ak-hilfe, .ak-schwinger, .ak-haut, .ak-knochen, .ak-schnecke, .ak-nerv, .ak-kasten, .ak-front, .ak-pfeil, .ak-schwelle, .ak-geraet, .ak-boden, .ak-balken", async (page) => {
  await stelle(page, "sc-k", 5); await waehle(page, "la-w", "w"); await waehle(page, "la-e", "o"); await stelle(page, "be-f", 13);
});
