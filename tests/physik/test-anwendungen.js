// Fachliche Prüfung: Physik, Klasse 10, Sensoren im Alltag, Thema 2 „Sensoren und ihre Anwendungen“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. MIKROFON: Die Spannung folgt aus der Steigung der gezeichneten Auslenkung; Membranmitte und Spule liegen richtig.
//   2. TELEFON: Jedes Signal wird aus der gezeichneten Schallkurve gewonnen; was „verloren geht“, geht im Bild wirklich verloren.
//   3. TOUCHSCREEN: Balken, Bahnen und Kreuz; der Ort als Gleichgewichtspunkt, durch Halbieren gesucht.
//   4. KAMERA: Jedes Pixel einzeln, aus einer eigenen Beschreibung der Landschaft mit Vielecken.
//   5. LAGESENSOR: Die Kräfte längs der Kanten aus der gezeichneten Drehung des Geräts, nicht aus dem Winkel.
//   6. WETTER: eigene Abschrift der Messwerte, Summen der Kippungen, Lage der Front.
//   7. ABSTAND: Ort des Schalls durch Spiegeln des Wegs an der Wand.
//   8. RAUCHMELDER: Auszählen der gezeichneten Punkte bei jeder Schwelle.
//   9. VORSTELLEN: Steckbriefe mit nachgerechnetem Beispiel.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/sensoren/anwendungen.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 400)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
function halbiere(f, u, o) { for (let i = 0; i < 90; i++) { const m = (u + o) / 2; if (f(m) > 0) o = m; else u = m; } return (u + o) / 2; }


// ════════════════ 1. Mikrofon ════════════════

async function mikrofon(page) {
  for (const [t, f, a] of [[2.5, 200, 3], [1.2, 500, 5], [0, 100, 1], [10, 300, 4], [6.2, 200, 3], [3.3, 400, 2], [7.5, 100, 5], [0.9, 300, 5], [1.6, 200, 3], [5.5, 100, 3]]) {
    await stelle(page, "mi-t", t); await stelle(page, "mi-f", f); await stelle(page, "mi-a", a);
    const wo = `Mikrofon ${t} ms, ${f} Hz, ${a} µm`, w0 = 2 * Math.PI * f / 1000, x = a * Math.cos(w0 * t - Math.PI / 2), D = Math.round(1000 * 2 * a * Math.cos(w0 * t) * Math.sin(w0 * 0.05)) / 1000, U = D * 10, hoch = 20 * a * Math.sin(w0 * 0.05);
    const d1 = await lies(page, '#mi-mount [data-diagramm="auslenkung"]'), w1 = welt(d1), d2 = await lies(page, '#mi-mount [data-diagramm="spannung"]'), w2 = welt(d2), K = pfad(d1, w1, "x"), V = pfad(d2, w2, "u");
    pruefe(K.length > 300 && K.every(([q, y]) => nahe(y, a * Math.cos(w0 * q - Math.PI / 2), 0.06)), `${wo}: die Auslenkung ist falsch gezeichnet`);
    // Die Spannung ist die Steigung der oberen Kurve: 1 µm/ms = 1 mm/s → 1 mV, über drei Stützstellen zu je 0,025 ms.
    pruefe(V.length === K.length && V.every(([, u], i) => i < 2 || i > K.length - 3 || nahe(u, (K[i + 2][1] - K[i - 2][1]) / (K[i + 2][0] - K[i - 2][0]), 0.45)), `${wo}: die Spannung ist nicht die Steigung der Auslenkung`);
    const [p] = pkt(d1, w1, "x-jetzt"), [q] = pkt(d2, w2, "u-jetzt"); pruefe(nahe(p[0], t, 0.02) && nahe(p[1], x, 0.05) && nahe(q[0], t, 0.02) && nahe(q[1], U, 0.15), `${wo}: die Punkte stehen bei ${p.map((v) => v.toFixed(2))} und ${q.map((v) => v.toFixed(2))}`);
    const r = await rollen(page, "#mi-mount"), sp = await page.evaluate(() => [...document.querySelectorAll("#mi-mount ellipse.sn-spule")].map((e) => Number(e.getAttribute("cx"))));
    pruefe(nahe((r.membran[0].cx - 78) / 5, x, 0.003) && sp.length === 5 && nahe(sp[0] - r.membran[0].cx, 52, 0.02), `${wo}: Membran und Spule stehen nicht bei ${x.toFixed(2)} µm`);
    const b = await textVon(page, "#mi-bilanz"), tx = await textVon(page, "#mi-text"); pruefe(r.anzeige[0].text === `${de(U)} mV`, `${wo}: das Messgerät zeigt ${r.anzeige[0].text} statt ${de(U)} mV`);
    for (const s of [`${de(x)} µm`, `um ${de(D, 3)} µm: v = ${de(D, 3)} µm : 0,1 ms = ${de(U)} mm/s`, `= ${de(U)} mV; höchstens sind es hier ${de(hoch, 1)} mV`]) enthaelt(b, s, wo);
    const aus = Math.abs(x) / a; enthaelt(tx, aus > 0.97 ? "Umkehrpunkt" : aus < 0.3 ? "am schnellsten" : x * U > 0 ? "läuft nach außen und wird langsamer" : "kommt zurück und wird schneller", wo);
    if (aus > 0.97) pruefe(Math.abs(U) < 0.3 * hoch, `${wo}: am Umkehrpunkt liegen noch ${U} mV an`); if (aus < 0.3) pruefe(Math.abs(U) > 0.95 * hoch, `${wo}: in der Mitte sind es nur ${U} von ${hoch.toFixed(1)} mV`);
  }
}

// ════════════════ 2. Telefon ════════════════

async function telefon(page) {
  const JAHR = ["1861", "1876", "1878", "1916", "heute"], spitze = {};
  for (let j = 1; j <= 5; j++) for (let l = 1; l <= 3; l++) {
    await stelle(page, "tl-j", j); await stelle(page, "tl-l", l);
    const wo = `Telefon ${JAHR[j - 1]}, Lautstärke ${l}`, d1 = await lies(page, '#tl-mount [data-diagramm="schall"]'), w1 = welt(d1), d2 = await lies(page, '#tl-mount [data-diagramm="signal"]'), w2 = welt(d2), P = pfad(d1, w1, "schall"), S = pfad(d2, w2, "signal");
    const p = (t) => (l / 3) * (0.6 * Math.sin(0.4 * Math.PI * t) + 0.4 * Math.sin(0.8 * Math.PI * t + 0.5)), v = (t) => (l / 3) * (0.24 * Math.PI * Math.cos(0.4 * Math.PI * t) + 0.32 * Math.PI * Math.cos(0.8 * Math.PI * t + 0.5));
    pruefe(P.length > 300 && P.every(([t, y]) => nahe(y, p(t), 0.015)), `${wo}: der Schall ist falsch gezeichnet`);
    const ok = {
      1: ([t, y]) => Math.abs(p(t)) < 0.03 || nahe(y, p(t) > 0 ? 1 : 0, 0.01),                 // Kontakt: an oder aus
      2: ([t, y]) => nahe(y * 1.8, v(t), 0.04),                                                // Spule: Geschwindigkeit
      3: ([t, y]) => nahe(y * (2 - p(t)), 1, 0.02),                                            // Kohle: Strom mal Widerstand ist fest
      4: ([t, y]) => nahe(y, 0.9 * p(t), 0.015),                                               // Platten: Auslenkung
      5: ([t, y]) => nahe((y * 8 - 0.5) % 1, 0, 0.05) || nahe(Math.abs((y * 8 - 0.5) % 1), 1, 0.05),   // Chip: Achtelstufen
    }[j];
    pruefe(S.length > 600 && S.every(ok), `${wo}: das Signal passt nicht zur Wandlung (${S.filter((q) => !ok(q)).length} Stellen)`);
    if (j === 5) for (let i = 0; i < 25; i++) { const teil = S.filter(([t]) => t > 0.4 * i + 0.02 && t < 0.4 * i + 0.38).map((q) => q[1]); pruefe(Math.max(...teil) - Math.min(...teil) < 0.01 && nahe(teil[0], 0.9 * p(0.4 * i), 0.07), `${wo}: Stufe ${i + 1} liegt falsch`); }
    spitze[`${j}${l}`] = Math.max(...S.map((q) => q[1])) - Math.min(...S.map((q) => q[1]));
    const b = await textVon(page, "#tl-bilanz"), bt = await bildText(page, "#tl-mount"); enthaelt(bt, JAHR[j - 1], wo); enthaelt(b, "Tonhöhe: kommt an", wo);
    enthaelt(b, j === 1 ? "Lautstärke: geht verloren · Klang: geht verloren" : "Lautstärke: kommt an", wo); enthaelt(b, `Energie des Signals: ${["aus einer Batterie", "allein aus dem Schall", "aus einer Batterie", "aus Ladung und Verstärker", "aus dem Akku"][j - 1]}`, wo);
    pruefe(bt.includes("Batterie") === (j === 1 || j === 3), `${wo}: die Batterie ist ${bt.includes("Batterie") ? "zu viel" : "nicht"} gezeichnet`);
    if (j === 3) { const o = Math.max(...S.map((q) => q[1])) - 0.5, u = 0.5 - Math.min(...S.map((q) => q[1])), po = Math.max(...P.map((q) => q[1])), pu = -Math.min(...P.map((q) => q[1])); pruefe(o / po > u / pu * (l === 3 ? 1.3 : 1.05), `${wo}: die Spitzen nach oben sind nicht höher (${(o / po).toFixed(2)} gegen ${(u / pu).toFixed(2)})`); }
  }
  // „Lautstärke geht verloren“ heißt: laut und leise geben dasselbe Signal. Bei allen anderen wächst es mit.
  pruefe(nahe(spitze[13], spitze[11], 0.01) && [2, 3, 4, 5].every((j) => spitze[`${j}3`] > 2 * spitze[`${j}1`]), `Telefon: Höhe der Signale ${JSON.stringify(spitze)}`);
}

// ════════════════ 3. Touchscreen ════════════════

async function touch(page) {
  const K = { finger: 100, stift: 60, handschuh: 20, kunststoff: 0 };
  for (const [x, y, o] of [[23.5, 42, "finger"], [10, 10, "finger"], [40, 70, "finger"], [17.5, 33, "stift"], [11, 70, "handschuh"], [30, 55.5, "kunststoff"], [36.5, 12.5, "stift"], [25, 40, "finger"]]) {
    await stelle(page, "to-x", x); await stelle(page, "to-y", y); await waehle(page, "to-o", o);
    const wo = `Touchscreen ${x} / ${y}, ${o}`, sig = (ort, max) => { const l = []; for (let q = 0; q <= max; q += 5) { const s = K[o] * (1 - Math.abs(q - ort) / 10); if (s > 0) l.push([q, s]); } return l; }, L = { spalten: sig(x, 50), zeilen: sig(y, 80) }, r = await rollen(page, "#to-mount");
    for (const [n, l] of Object.entries(L)) {
      const d = await lies(page, `#to-mount [data-diagramm="${n}"]`), w = welt(d), e = r[n] || [];
      pruefe(e.length === l.length && e.every((q, i) => q["data-ort"] === l[i][0] && nahe(q["data-wert"], l[i][1], 1e-9) && nahe(w.X(q.x + q.width / 2), l[i][0], 0.05) && nahe(w.Y(q.y), l[i][1], 0.1) && q.klasse.includes("blau") === l[i][1] >= 40), `${wo}: die Balken (${n}) zeigen ${e.map((q) => `${q["data-ort"]}: ${q["data-wert"]}`).join(", ")}`);
    }
    const dick = await page.evaluate(() => ["x", "y"].map((a) => [...document.querySelectorAll(`#to-mount line[data-bahn-${a}]`)].map((e) => [Number(e.getAttribute(`data-bahn-${a}`)), parseFloat(getComputedStyle(e).strokeWidth), Number(e.getAttribute(`${a}1`))])));
    pruefe(dick[0].length === 11 && dick[1].length === 17 && [[dick[0], L.spalten], [dick[1], L.zeilen]].every(([bahn, l]) => bahn.every(([q, b]) => nahe(b, 1.2 + (l.find((e) => e[0] === q)?.[1] || 0) / 28, 0.02))), `${wo}: die Bahnen sind nicht so dick wie ihr Signal`);
    const X = (px) => (50 * (px - dick[0][0][2])) / (dick[0][10][2] - dick[0][0][2]), Y = (py) => (80 * (py - dick[1][0][2])) / (dick[1][16][2] - dick[1][0][2]), f = r.finger[0]; pruefe(nahe(X(f.cx), x, 0.01) && nahe(Y(f.cy), y, 0.01), `${wo}: der Finger liegt bei ${X(f.cx).toFixed(1)} / ${Y(f.cy).toFixed(1)}`);
    const stark = (l) => Math.max(0, ...l.map((e) => e[1])), da = stark(L.spalten) >= 40 && stark(L.zeilen) >= 40, b = await textVon(page, "#to-bilanz");
    enthaelt(b, `Stärkstes Signal: ${de(Math.max(stark(L.spalten), stark(L.zeilen)))}, Schwelle: 40 → ${da ? "Berührung erkannt" : "keine Berührung"}`, wo);
    // Gleichgewichtspunkt: dort heben sich Signal mal Abstand links und rechts auf.
    const ort = (l) => halbiere((q) => l.reduce((a, [w, s]) => a + s * (q - w), 0), -5, 90);
    if (da) {
      for (const [n, l] of [["x", L.spalten], ["y", L.zeilen]]) enthaelt(b, `${n} = (${l.map(([a, s]) => `${a} · ${de(s)}`).join(" + ")}) : ${de(l.reduce((a, e) => a + e[1], 0))} = ${de(ort(l), 1)} mm`, wo);
      const a = r["kreuz-x"][0]; pruefe(nahe(X((a.x1 + a.x2) / 2), ort(L.spalten), 0.01) && nahe(Y(a.y1), ort(L.zeilen), 0.01) && nahe(ort(L.spalten), x, 1e-6) && nahe(ort(L.zeilen), y, 1e-6), `${wo}: das Kreuz liegt nicht am Finger`);
    } else pruefe(!r["kreuz-x"] && !/x = /.test(b), `${wo}: ohne Berührung steht ein Ort da`);
    enthaelt(await textVon(page, "#to-text"), { finger: "Mehrere Bahnen spüren den Finger", stift: "aber es reicht", handschuh: "zu schwach", kunststoff: "leitet nicht" }[o], wo);
    pruefe(da === (o === "finger" || o === "stift"), `${wo}: Berührung ${da}`);
  }
}

// ════════════════ 4. Kamera ════════════════

// Die Landschaft als Vielecke, von vorn nach hinten: [Elektronen je ms, Ecken]. Breite und Höhe des Bilds sind je 1.
const DREIECK = (x, y, b, h) => [[x, y], [x + b, y + h], [x - b, y + h]];
const RECHTECK = (x1, x2, y1, y2) => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];
const LAND = [[900, RECHTECK(0.22, 0.3, 0.69, 0.79)], [150, RECHTECK(0.14, 0.4, 0.62, 0.88)], [90, DREIECK(0.27, 0.46, 0.17, 0.16)], [30, RECHTECK(-1, 2, 0.88, 2)], [60, DREIECK(0.66, 0.45, 0.43 / 1.1, 0.43)]];
function drin(p, u, v) { let n = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > v !== p[j][1] > v && u < ((p[j][0] - p[i][0]) * (v - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) n = !n; return n; }
function hell(u, v) { if (Math.hypot(u - 0.75, 0.75 * (v - 0.22)) < 0.07) return 6000; const q = LAND.find(([, p]) => drin(p, u, v)); return q ? q[0] : 500 - 200 * v; }
function raster(w, h) { const o = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let k = 0; k < 16; k++) s += hell((i + ((k % 4) + 0.5) / 4) / w, (j + (Math.floor(k / 4) + 0.5) / 4) / h); o.push(Math.round(s / 16)); } return o; }
const grau = (r, t) => Math.floor((Math.min(10000, r * t) * 255) / 10000 + 1e-9);
async function kamera(page) {
  const ORT = { himmel: [0.08, 0.15, "im Himmel"], sonne: [0.75, 0.22, "in der Sonne"], berg: [0.66, 0.75, "im Berg"], haus: [0.35, 0.75, "im Haus"] };
  for (const [p, e, o] of [[2, 4, "himmel"], [3, 5, "haus"], [0, 0, "berg"], [1, 3, "sonne"], [2, 1, "sonne"], [3, 0, "himmel"], [3, 4, "berg"], [0, 6, "haus"], [1, 6, "berg"], [0, 4, "himmel"]]) {
    await stelle(page, "ka-p", p); await stelle(page, "ka-t", e); await waehle(page, "ka-o", o);
    const [w, h] = [[8, 6], [16, 12], [24, 18], [48, 36]][p], t = 2 ** e, wo = `Kamera ${w} × ${h}, ${t} ms, ${o}`, R = raster(w, h), a = 384 / w;
    const bild = await page.evaluate(() => [...document.querySelectorAll('#ka-mount g[data-rolle="foto"] rect')].map((q) => [Number(q.getAttribute("x")), Number(q.getAttribute("y")), Number(q.getAttribute("width")), ...q.getAttribute("fill").match(/\d+/g).map(Number)]));
    const falsch = bild.filter(([x, y, b, ...f], k) => !nahe(x, 20 + (k % w) * a, 0.02) || !nahe(y, 20 + Math.floor(k / w) * a, 0.02) || !nahe(b, a + 0.3, 0.02) || f.some((c) => c !== grau(R[k], t)));
    pruefe(bild.length === w * h && falsch.length === 0, `${wo}: ${falsch.length} von ${bild.length} Pixeln stimmen nicht — zuerst ${JSON.stringify(falsch[0])}`);
    const i = Math.floor(ORT[o][0] * w), j = Math.floor(ORT[o][1] * h), rate = R[j * w + i], N = Math.min(10000, rate * t), z0 = grau(rate, t), r = await rollen(page, "#ka-mount"), g = r.gewaehlt[0], el = r.elektronen[0];
    pruefe(nahe(g.x, 20 + i * a, 0.02) && nahe(g.y, 20 + j * a, 0.02) && nahe(g.width, a, 0.02) && nahe(el.height / 200, N / 10000, 1e-4) && nahe(el.y + el.height, 260, 0.01) && r.zahl[0].text === `Zahl ${z0}` && el.klasse.includes("rot") === rate * t >= 10000, `${wo}: das gewählte Pixel ist falsch gezeichnet`);
    const b = await textVon(page, "#ka-bilanz"), tx = await textVon(page, "#ka-text"), voll = R.filter((q) => q * t >= 10000).length / R.length, dunkel = R.filter((q) => grau(q, t) < 10).length / R.length;
    enthaelt(b, `Pixel ${ORT[o][2]}: ${de(rate)} Elektronen je ms · ${t} ms = ${de(rate * t)} ${rate * t >= 10000 ? "→ voll, gezählt werden nur 10.000" : "Elektronen"}`, wo); enthaelt(b, `${de(N)} : 10.000 · 255`, wo); enthaelt(b, ` ${z0}`, wo); enthaelt(b, `${de(100 * voll, 0)} % der Pixel sind voll, ${de(100 * dunkel, 0)} % fast schwarz`, wo);
    enthaelt(tx, voll > 0.3 ? "Überbelichtet" : dunkel > 0.2 ? "Unterbelichtet" : p === 0 ? "die Pixel sind riesig" : p === 1 ? "Mit mehr Pixeln" : "sind zu unterscheiden", wo);
    enthaelt(await textVon(page, "#ka-p-anzeige"), `${w} · ${h} = ${w * h}`, wo);
  }
  // Die Aussagen der Texte an den feinen Bildern: bei 16 ms ist nur die Sonne voll, bei 32 ms auch der Himmel, bei 1 ms ist das Haus fast schwarz.
  const fein = raster(48, 36), an = (u, v) => fein[Math.floor(v * 36) * 48 + Math.floor(u * 48)];
  pruefe(grau(an(0.08, 0.15), 16) < 255 && grau(an(0.75, 0.22), 16) === 255 && grau(an(0.08, 0.15), 32) === 255 && grau(an(0.35, 0.75), 1) < 10 && grau(an(0.35, 0.75), 16) !== grau(an(0.66, 0.75), 16), "Kamera: die Aussagen zur Belichtung stimmen nicht");
}

// ════════════════ 5. Lagesensor ════════════════

async function lage(page) {
  for (const [w, o] of [[0, "ruht"], [20, "ruht"], [45, "ruht"], [50, "ruht"], [70, "ruht"], [90, "ruht"], [60, "faellt"], [0, "faellt"]]) {
    await stelle(page, "ne-w", w); await waehle(page, "ne-o", o);
    const wo = `Lagesensor ${w}°, ${o}`, M = await page.evaluate(() => { const g = document.querySelector('#ne-mount [data-rolle="geraet"]'), m = g.transform.baseVal.consolidate().matrix, h = document.querySelector('#ne-mount [data-rolle="anzeige"]'), n = m.multiply(h.transform.baseVal.consolidate().matrix); return { a: m.a, b: m.b, c: m.c, d: m.d, oben: [-n.c, -n.d] }; });
    // Die Gewichtskraft (0 | 9,81) wird auf die gezeichneten Kanten projiziert: (a | b) ist die kurze, (c | d) die lange Kante.
    const kurz = o === "faellt" ? 0 : Math.round(981 * M.b) / 100, lang = o === "faellt" ? 0 : Math.round(981 * M.d) / 100, quer = kurz > lang, r = await rollen(page, "#ne-mount"), m = r.masse[0], q = r.ruhelage[0];
    pruefe(nahe((Math.atan2(M.b, M.a) * 180) / Math.PI, w, 1e-6), `${wo}: das Gerät ist nicht um ${w}° gedreht gezeichnet`);
    pruefe(nahe((m.x - q.x) / 5, kurz, 0.003) && nahe((m.y - q.y) / 5, lang, 0.003), `${wo}: die Masse ist um ${((m.x - q.x) / 5).toFixed(2)} und ${((m.y - q.y) / 5).toFixed(2)} µm verschoben`);
    pruefe(nahe(r.gewicht[0].y2 - r.gewicht[0].y1, 8 * 9.81, 0.02) && nahe(r.gewicht[0].x1, r.gewicht[0].x2, 1e-9), `${wo}: die Gewichtskraft zeigt nicht nach unten`);
    pruefe(r.anzeige[0]["data-quer"] === (quer ? 1 : 0) && (o === "faellt" || M.oben[1] < -0.7), `${wo}: „oben“ zeigt auf der Anzeige nicht nach oben`);
    const b = await textVon(page, "#ne-bilanz"); enthaelt(b, "0,000001 kg · 9,81 N/kg = 9,81 µN", wo);
    if (o === "faellt") { enthaelt(b, "Die Federn halten nichts: 0 µN", wo); enthaelt(b, "keine Lage erkennbar", wo); } else { enthaelt(b, `Lange Kante: gemessen s = ${de(lang)} µm, die Federn halten also ${de(lang)} µN`, wo); enthaelt(b, `Kurze Kante: gemessen s = ${de(kurz)} µm, die Federn halten also ${de(kurz)} µN`, wo); enthaelt(b, `Anzeige: ${quer ? "quer" : "hochkant"}`, wo); }
    enthaelt(await textVon(page, "#ne-text"), o === "faellt" ? "fallen gleich schnell" : { 0: "Hochkant: Die Masse hängt ganz", 45: "Beide Kanten spüren gleich viel", 90: "Quer: Die Masse hängt ganz" }[w] || (quer ? "Die kurze Kante spürt jetzt mehr" : "Noch spürt die lange Kante mehr"), wo);
  }
}

// ════════════════ 6. Wetter ════════════════

const TAG = { t: "14 13 13 12 12 12 13 15 17 19 21 23 24 25 18 15 14 14 13 13 12 11 10 10 9", p: "1011 1011 1010 1010 1009 1009 1008 1008 1007 1006 1005 1004 1003 1002 1003 1005 1007 1008 1009 1010 1011 1012 1012 1013 1013", k: "0 0 0 0 0 0 0 0 0 0 0 0 0 3 58 27 8 2 0 0 5 3 0 0 0" };
for (const q of Object.keys(TAG)) TAG[q] = TAG[q].split(" ").map(Number);
async function wetter(page) {
  for (const t of [0, 5, 10, 13, 14, 15, 17, 21, 24]) {
    await stelle(page, "wt-t", t);
    const wo = `Wetter ${t} Uhr`, r = await rollen(page, "#wt-mount");
    for (const [n, W, tol] of [["temperatur", TAG.t, 0.06], ["druck", TAG.p, 0.03]]) {
      const d = await lies(page, `#wt-mount [data-diagramm="${n}"]`), w = welt(d), k = pfad(d, w, n), [p] = pkt(d, w, `${n}-jetzt`);
      pruefe(k.length === (t ? t + 1 : 0) && k.every(([x, y], i) => nahe(x, i, 0.01) && nahe(y, W[i], tol)) && nahe(p[0], t, 0.01) && nahe(p[1], W[t], tol), `${wo}: die Kurve „${n}“ stimmt nicht`);
    }
    const d = await lies(page, '#wt-mount [data-diagramm="regen"]'), w = welt(d), soll = TAG.k.map((k, i) => [i, k]).filter((q) => q[1]);
    pruefe(r.regen.length === soll.length && r.regen.every((e, i) => e["data-wert"] === soll[i][1] && nahe(w.Y(e.y), soll[i][1] / 10, 0.02) && nahe(w.X(e.x + e.width / 2), soll[i][0], 0.02) && e.klasse.includes("blass") === soll[i][0] > t), `${wo}: die Balken des Regens stimmen nicht`);
    const b = await textVon(page, "#wt-bilanz"), S = TAG.k.slice(0, t + 1).reduce((a, x) => a + x, 0) / 10, H = (1011 - TAG.p[t]) * 8;
    for (const x of [`ϑ = ${TAG.t[t]} °C, p = ${TAG.p[t]} hPa`, `${TAG.k[t]} Kippungen · 0,1 mm = ${de(TAG.k[t] / 10, 1)} mm; seit Mitternacht ${de(S, 1)} mm, also ${de(S, 1)} l auf jeden Quadratmeter`, `(1011 − ${TAG.p[t]}) · 8 m = ${de(H)} m`]) enthaelt(b, x, wo);
    enthaelt(await textVon(page, "#wt-text"), t < 7 ? "Nacht" : t < 13 ? "Die Sonne wärmt" : t === 13 ? "Der wärmste Zeitpunkt und der tiefste Druck" : t <= 15 ? "Die Kaltfront ist da" : t <= 17 ? "Die Front ist durch" : "Hinter der Front", wo);
  }
  const sturz = TAG.t.map((x, i) => (i ? TAG.t[i - 1] - x : 0)), groesst = (l) => l.indexOf(Math.max(...l));
  pruefe(groesst(TAG.t) === 13 && TAG.p.indexOf(Math.min(...TAG.p)) === 13 && groesst(sturz) === 14 && groesst(TAG.k) === 14, "Wetter: Wärmster Zeitpunkt, tiefster Druck, Temperatursturz und Regen passen nicht zum Text");
}

// ════════════════ 7. Einparkhilfe ════════════════

async function abstand(page) {
  for (const [s, q] of [[1.2, 60], [0.2, 100], [2.5, 50], [0.5, 0], [0.8, 100], [1.7, 25], [2.3, 80], [1, 100]]) {
    await stelle(page, "ab-s", s); await stelle(page, "ab-t", q);
    const wo = `Einparkhilfe ${s} m, ${q} %`, ganz = halbiere((t) => 343 * t - 2 * s, 0, 1), t = (ganz * q) / 100, weg = 343 * t, ort = s - Math.abs(s - weg), r = await rollen(page, "#ab-mount");
    const sk = await page.evaluate(() => [...document.querySelectorAll("#ab-mount line[data-wert-x]")].map((e) => [Number(e.dataset.wertX), Number(e.getAttribute("x1"))])), X = (px) => (2.5 * (px - sk[0][1])) / (sk[5][1] - sk[0][1]);
    pruefe(nahe(X(r.wand[0].x), s, 0.001) && nahe(X(r.abstand[0].x2), s, 0.001) && nahe(X(r.abstand[0].x1), 0, 0.001) && nahe(r.schall[0]["data-wert"], ort, 1e-9) && nahe(X(r.schall[0].z[0]), ort, 0.001) && r.schall[0].klasse.includes("echo") === weg > s + 1e-9, `${wo}: Wand oder Schall stehen falsch`);
    const b = await textVon(page, "#ab-bilanz");
    for (const x of [`343 m/s · ${de(t, 5)} s ≈ ${de(weg)} m, er ist ${q === 0 ? "gerade gestartet" : q < 50 ? "auf dem Hinweg" : q === 50 ? "an der Wand" : q < 100 ? "auf dem Rückweg" : "wieder am Sensor"}`, `t = ${de(2 * s, 1)} m : 343 m/s ≈ ${de(1000 * ganz)} ms`, `343 m/s · ${de(ganz, 5)} s`, `≈ ${de(s)} m`]) enthaelt(b, x, wo);
    enthaelt(await textVon(page, "#ab-t-anzeige"), `${de(1000 * t)} ms`, wo); enthaelt(await textVon(page, "#ab-text"), q <= 50 ? "Der Ruf läuft zur Wand" : q < 100 ? "Das Echo ist unterwegs" : s < 0.3 ? "Dauerton" : s < 0.9 ? "in schneller Folge" : "piept langsam", wo);
  }
}

// ════════════════ 8. Rauchmelder ════════════════

async function alarm(page) {
  const bester = {};
  for (const m of ["rauch", "beides"]) {
    await waehle(page, "al-m", m); let vor = null, W0 = null; bester[m] = false;
    for (let s = 5; s <= 95; s += 5) {
      await stelle(page, "al-s", s);
      const wo = `Rauchmelder ${m}, Schwelle ${s}`, e = await page.evaluate(() => { const g = (r) => [...document.querySelectorAll(`#al-mount circle[data-rolle="${r}"]`)].map((c) => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy")), Number(c.dataset.wert), c.getAttribute("class")]), l = [...document.querySelectorAll("#al-mount line[data-wert-x]")].map((q) => Number(q.getAttribute("x1"))); return { h: g("harmlos"), b: g("brand"), l, s: Number(document.querySelector('#al-mount [data-rolle="schwelle"]').getAttribute("x1")), f: Number(document.querySelector('#al-mount [data-rolle="alarmbereich"]').getAttribute("x")) }; });
      const V = (x) => (100 * (x - e.l[0])) / (e.l[5] - e.l[0]), alle = [...e.h, ...e.b];
      pruefe(e.h.length === 50 && e.b.length === 20 && nahe(V(e.s), s, 0.01) && nahe(e.f, e.s, 0.01) && alle.every(([x, , v]) => nahe(V(x), v, 0.01)), `${wo}: Punkte oder Schwelle stehen falsch`);
      const fehl = e.h.filter(([x]) => V(x) > s - 1e-3), ueber = e.b.filter(([x]) => V(x) < s - 1e-3), b = await textVon(page, "#al-bilanz"), n = [fehl.length, ueber.length];
      for (const x of [`Fehlalarme: ${n[0]} von 50 harmlosen Ereignissen = ${de((100 * n[0]) / 50)} %`, `Übersehen: ${n[1]} von 20 Bränden = ${de((100 * n[1]) / 20)} %`, `${n[0]} + ${20 - n[1]} = ${n[0] + 20 - n[1]}, davon ${20 - n[1]} echt`]) enthaelt(b, x, wo);
      pruefe(e.h.every((c) => c[3].includes("orange") === fehl.includes(c)) && e.b.every((c) => c[3].includes("rot") === ueber.includes(c)), `${wo}: die Farben der Punkte passen nicht zur Schwelle`);
      if (vor) pruefe(n[0] <= vor[0] && n[1] >= vor[1], `${wo}: mit der höheren Schwelle geht es von ${vor} auf ${n}`); vor = n; if (!n[0] && !n[1]) bester[m] = true;
      const wert = JSON.stringify(alle.map((c) => c[2])); pruefe(!W0 || W0 === wert, `${wo}: die Ereignisse ändern sich mit der Schwelle`); W0 = wert;
      enthaelt(await textVon(page, "#al-text"), !n[0] && !n[1] ? "So gut trennt nur ein besserer Sensor" : !n[1] ? "Kein Brand wird übersehen" : !n[0] ? "Das ist lebensgefährlich" : "Beide Fehler kommen vor", wo);
      if (s === 5) { const dicht = alle.some(([x, y], i) => alle.some(([u, v], k) => k > i && Math.abs(y - v) < 1 && Math.abs(x - u) < 4)); pruefe(!dicht, `${wo}: Punkte liegen aufeinander und sind nicht zählbar`); const mi = (l) => l.reduce((a, c) => a + c[2], 0) / l.length; pruefe(mi(e.b) > mi(e.h) + 20, `${wo}: Brände geben im Mittel kein stärkeres Signal`); }
    }
  }
  pruefe(!bester.rauch && bester.beides, `Rauchmelder: fehlerfrei einstellbar sind ${JSON.stringify(bester)}`);
}

// ════════════════ 9. Vorstellen ════════════════

async function vorstellen(page) {
  const RECHNE = { airbag: [`${de(50 / 3.6, 1)} m/s`, `${de(50 / 3.6 / 0.05, 0)} m/s²`, "fast das 30-Fache"], puls: [`18 · 4 = ${(18 * 60) / 15} Herzschläge`], regen: [`= ${de((4.5 - 3.6) / 4.5)}, also ${de((100 * (4.5 - 3.6)) / 4.5)} %`], tacho: [`= ${de(2.1 / 0.3)} m/s = ${de((2.1 / 0.3) * 3.6)} km/h`], finger: [`${10 / 0.05} · ${10 / 0.05} = ${de((10 / 0.05) ** 2)} Messwerte`] };
  const erste = { airbag: "Beschleunigung", puls: "grünes Licht", regen: "Scheibe", tacho: "Umdrehung", finger: "Haut" };
  for (const g of Object.keys(RECHNE)) for (const n of [0, 1, 3, 4, 5]) {
    await waehle(page, "vo-g", g); await stelle(page, "vo-n", n);
    const wo = `Steckbrief ${g}, ${n} Antworten`, r = await rollen(page, "#vo-mount"), b = await textVon(page, "#vo-bilanz"), t = await textVon(page, "#vo-text"), bt = await bildText(page, "#vo-mount");
    pruefe(r.antwort.length === 5 && r.antwort.every((e, i) => e["data-da"] === (i < n ? 1 : 0) && e.klasse.includes("gruen") === i < n) && (bt.match(/erst selbst überlegen/g) || []).length === 5 - n, `${wo}: aufgedeckt sind nicht ${n} Antworten`);
    pruefe(bt.includes(erste[g]) === n > 0, `${wo}: die erste Antwort ist ${n ? "nicht zu sehen" : "schon verraten"}`);
    if (n === 5) for (const x of RECHNE[g]) enthaelt(b, x, wo); else { enthaelt(b, n === 0 ? "Noch keine Antwort" : n === 1 ? "Eine Antwort aufgedeckt, 4 fehlen" : n === 4 ? "4 Antworten aufgedeckt, eine fehlt" : "3 Antworten aufgedeckt, 2 fehlen", wo); enthaelt(t, ["Welche Größe", "Welcher Sensor", "", "Was rechnet", "Was wird ausgegeben"][n], wo); }
  }
  pruefe(50 / 3.6 / 0.05 / 9.81 > 28 && 50 / 3.6 / 0.05 / 9.81 < 30, "Steckbrief Airbag: „fast das 30-Fache von g“ stimmt nicht");
}

// ════════════════ Beispiele und Kästen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-mikrofon"); for (const x of [`= ${de(1 / 0.0025)} Hz`, `nur ${de(5 * 0.1)} µm`]) enthaelt(k, x, "Beispiel Ton");
  k = await kasten(page, "sec-touch"); const A = [[20, 50], [25, 100], [30, 50]], B = [[15, 20], [20, 70], [25, 80], [30, 30]], su = (l) => l.reduce((a, e) => a + e[1], 0), pr = (l) => l.reduce((a, [o, s]) => a + o * s, 0);
  for (const l of [A, B]) enthaelt(k, `${l.map(([o, s]) => `${o} · ${s}`).join(" + ")}) : ${su(l)} = ${pr(l)} : ${su(l)} = ${de(pr(l) / su(l))} mm`, "Beispiel Bahnen");
  pruefe(B.every(([o, s]) => nahe(s, 100 * (1 - Math.abs(o - 23) / 10), 1e-9)), "Beispiel Bahnen: die zweite Zahlenreihe passt nicht zum Modell");
  k = await kasten(page, "sec-kamera"); for (const x of [`hat ${de(4000 * 3000)} Pixel, also ${(4000 * 3000) / 1e6} Megapixel`, `${de(3 * 4000 * 3000)} Byte = ${(3 * 4000 * 3000) / 1e6} MB`]) enthaelt(k, x, "Beispiel Foto");
  k = await kasten(page, "sec-beschleunigung"); const F = 1e-6 * 300; for (const x of [`= ${de(F, 4)} N = ${de(F * 1e6)} µN`, `s = 300 : 10 = ${de((F / 10) * 1e6)} µm`]) enthaelt(k, x, "Beispiel Aufprall");
  k = await kasten(page, "sec-wetter"); for (const x of [`= ${de(58 * 0.1)} mm Regen`, `= ${de(58 * 0.1 * 120)} l, fast 700 Liter`]) enthaelt(k, x, "Beispiel Dach");
  k = await kasten(page, "sec-abstand"); for (const x of [`= ${de(343 * 0.005, 3)} m`, `s ≈ ${de((343 * 0.005) / 2)} m`]) enthaelt(k, x, "Beispiel Echo");
  // Die Jahreszahlen der Tabelle und des Reglers sind dieselben; „über 160 Jahre“ gilt seit 1861.
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-telefon .wissen-box tr")].slice(1).map((tr) => tr.firstElementChild.textContent)); pruefe(tab.join() === "1861,1876,1878,1916,heute" && new Date().getFullYear() - 1861 > 160, `Telefon: die Tabelle nennt ${tab.join(", ")}`);
}

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 9, {
    "quiz-mikrofon": (o) => o === "Sie schwingt gleich schnell und wird höher.",
    "quiz-telefon": (o) => /^Die Tonhöhe kam an, Lautstärke und Klang aber nicht/.test(o),
    "quiz-touch": (o) => o.startsWith(`bei ${de(halbiere((x) => 70 * (x - 10) + 70 * (x - 15), 0, 50), 1)} mm`),
    "quiz-kamera": (o) => /^kürzer belichten/.test(o),
    "quiz-beschleunigung": (o) => /^Er meldet 9,81 m\/s² nach unten/.test(o),
    "quiz-wetter": (o) => /^Die Sonne ist untergegangen/.test(o),
    "quiz-abstand": (o) => { const f = (343 * 0.02) / 2 / ((343 * 0.01) / 2); return o === `Er ist ${{ 2: "doppelt", 4: "viermal", 0.5: "halb" }[f]} so groß.`; },
    "quiz-alarm": (o) => /^Er übersieht weniger Brände und gibt mehr Fehlalarme/.test(o),
    "quiz-vorstellen": (o) => /^ein Test eines unabhängigen Labors/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 22, 17, 101, 39, 121, 205, 127, 89, 127, 36, 141, 89.
const SCHRANKE = [7, 6, 12, 9, 13, 14, 13, 12, 13, 9, 13, 12];
// Zwei Teile, damit sie beim Entwickeln gleichzeitig laufen können: Aufgaben 1–6 und 7–12.
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Echo", (f) => {
      const m = f.match(/ nach ([\d,]+) ms\. Der Schall läuft (in Luft|im Wasser) mit (\d+) m\/s/); if (!m) return null;
      const t = z(m[1]), v = z(m[3]), s = halbiere((x) => (2 * x) / v - t / 1000, 0, 1e4); pruefe(v === (m[2] === "in Luft" ? 343 : 1500), `E1: ${m[2]} mit ${v} m/s`);
      return { richtig: s, toleranz: 1e-6, falsch: [[2 * s, "hin"], [1000 * s, "illisekunden"]] };
    }],
    ["E2 Foto", (f) => {
      const m = f.match(/mit (\d+) · (\d+) Pixeln/); if (!m) return null; const [w, h] = m.slice(1).map(z), M = (w / 1000) * (h / 1000);
      return { felder: [M, 3 * M], toleranz: 1e-6, falschFelder: [[0, w * h, "Das sind Pixel"], [0, (w + h) / 1000, "Malnehmen, nicht addieren"], [1, M, "drei Zahlen"], [1, 24 * M, "Megabit"], [1, M / 3, "nicht teilen"]] };
    }],
    ["E3 Regen", (f) => {
      const m = f.match(/kippt bei einem Gewitter (\d+)-mal.+ mit (\d+) m² Grundfläche/); if (!m) return null; const [n, A] = m.slice(1).map(z), mm = n * 0.1;
      return { felder: [mm, mm * A], toleranz: 1e-6, falschFelder: [[0, n, "nur 0,1 mm"], [0, 10 * n, "nicht teilen durch 0,1"], [1, n * A, "nur 0,1 mm"], [1, A / mm, "Malnehmen"], [1, mm / A, "Malnehmen"]] };
    }],
    ["M1 Ton", (f) => {
      const m = f.match(/alle ([\d,]+) ms\. Der Wandler misst ([\d.]+)-mal/); if (!m) return null; const [T, r] = m.slice(1).map(z), F = halbiere((x) => (x * T) / 1000 - 1, 0, 1e5), n = r / F;
      return { felder: [F, n], toleranz: 1e-6, falschFelder: [[0, F / 1000, "erst in Sekunden um"], [0, T, "die Dauer einer Schwingung"], [0, 1000 * T, "Teilen, nicht malnehmen"], [1, 1000 * n, "erst in Sekunden um"], ...(T === 1 ? [] : [[1, r / T / 1000, "Malnehmen"]]), [1, r / 1000, "in einer Millisekunde"]] };
    }],
    ["M2 Finger", (f) => {
      const l = [...(f.match(/ein Signal: (.+?)\. Wie groß/)?.[1] || "").matchAll(/bei (\d+) mm (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]); if (l.length !== 4) return null;
      const S = l.reduce((a, e) => a + e[1], 0), x = halbiere((q) => l.reduce((a, [o, s]) => a + s * (q - o), 0), 0, 100), O = l.reduce((a, e) => a + e[0], 0), st = [...l].sort((a, b) => b[1] - a[1])[0][0];
      return { felder: [S, x], toleranz: 1e-6, falschFelder: [[0, O, "die Orte zusammengezählt"], [0, S / 4, "das mittlere Signal"], [1, st, "Ort der stärksten Bahn"], ...(O / 4 === st ? [] : [[1, O / 4, "ohne Signale"]])] };
    }],
    ["M3 Masse", (f) => {
      const m = f.match(/ist dabei (\d+) m\/s²\. Im Sensor hängt eine Masse von ([\d,]+) mg an Federn, die für jeden Mikrometer (\d+) µN/); if (!m) return null; const [a, M, D] = m.slice(1).map(z), F = M * 1e-6 * a * 1e6, s = F / D;
      return { felder: [F, s], toleranz: 1e-6, falschFelder: [[0, a / M, "Malnehmen"], [0, 1000 * F, "Faktor 1000"], [0, M * 9.81, "die Gewichtskraft"], [1, F * D, "Härtere Federn"], [1, 1 / s, "Umgekehrt"], [1, a / D, "Die Masse fehlt"]] };
    }],
    ["S1 Höhenmesser", (f) => {
      const m = f.match(/zeigt ([\d.]+) hPa\. Oben auf dem Berg sind es ([\d.]+) hPa\. .+ im Tal ist der Druck um (\d+) hPa gesunken/); if (!m) return null; const [p0, p1, d] = m.slice(1).map(z), A = (p0 - p1) * 8, B = (p0 - d - p1) * 8;
      return { felder: [A, B], toleranz: 1e-6, falschFelder: [[0, A / 64, "Malnehmen"], [0, A / 8, "Jedes davon steht für 8 m"], [1, A + 8 * d, "Falsch herum"], [1, A, "fehlt das Wetter"], [1, 8 * d, "nur der Fehler"]] };
    }],
    ["S2 Tempo", (f) => {
      const m = f.match(/braucht erst ([\d,]+) ms, und ([\d,]+) s später nur noch ([\d,]+) ms/); if (!m) return null; const [t1, dt, t2] = m.slice(1).map(z), s = (t) => 343 * (t / 2000), v = (s(t1) - s(t2)) / dt, T = halbiere((x) => v * x - s(t2), 0, 1e3);
      return { felder: [v, T], toleranz: 1e-6, falschFelder: [[0, 2 * v, "Halbiere die Wege"], [0, s(t1) / dt, "den Unterschied der beiden Abstände"], [0, v * dt, "Teile ihn noch durch die Zeit"], [1, T + dt, "schon näher"], [1, s(t2) * v, "Teilen"]] };
    }],
    ["S3 Belichten", (f) => {
      const m = f.match(/je Millisekunde ([\d.]+) Elektronen frei, in dem der dunklen ([\d.]+)\./); if (!m) return null; const [a, b] = m.slice(1).map(z), t = halbiere((x) => a * x - 1e4, 0, 1e5), Z = (b * t * 255) / 1e4;
      return { felder: [t, Z], toleranz: 1e-6, falschFelder: [[0, 1 / t, "Umgekehrt"], [0, 1e4 / b, "Das gilt für die dunkle Stelle"], [1, b * t, "Das sind Elektronen"], [1, 255 - Z, "Abstand zu Weiß"], [1, (100 * b) / a, "Das sind Prozent"]] };
    }],
    ["K1 Freier Fall", (f) => {
      const m = f.match(/meldet genau ([\d,]+) s lang null/); if (!m) return null; const t = z(m[1]), v = 9.81 * t; let h = 0; for (let i = 0; i < 2000; i++) h += 9.81 * ((i + 0.5) * t / 2000) * (t / 2000);
      pruefe(h < 4, `K1: gefallen aus ${h.toFixed(1)} m`);
      return { felder: [v, h], toleranz: 1e-6, falschFelder: [[0, 9.81 / t, "Malnehmen"], [0, v / 2, "Der Faktor ½ gehört zum Weg"], [1, 2 * h, "Der Faktor ½ fehlt"], [1, h / t, "mit dem Quadrat"], [1, v, "Geschwindigkeit beim Aufprall"]] };
    }],
    ["K2 Fehlalarme", (f) => {
      const m = f.match(/hängen (\d+) Rauchmelder\. Jeder bekommt im Jahr (\d+)-mal .+ in (\d+) % dieser Fälle .+ gibt es im Jahr (einen|\d+) echten? Br/); if (!m) return null; const [N, x, p] = m.slice(1, 4).map(z), b = m[4] === "einen" ? 1 : z(m[4]), a = N * (x * p / 100), q = 100 - (100 * a) / (a + b);
      return { felder: [a, q], toleranz: 1e-6, falschFelder: [[0, N * x, "alle harmlosen Ereignisse"], [0, a / N, "für einen einzigen Melder"], [0, 100 * a, "Hundertstel"], [1, (100 * b) / a, "durch alle Alarme"], [1, 100 - q, "Anteil der Fehlalarme"], [1, q / 100, "mal 100"]] };
    }],
    ["K3 Licht", (f) => {
      const m = f.match(/das Ziel ([\d,]+) m entfernt ist\? Die Uhr im Sensor unterscheidet ([\d,]+) ns/); if (!m) return null; const [s, dt] = m.slice(1).map(z), t = halbiere((x) => (0.3 * x) / 2 - s, 0, 1e5), d = 100 * ((0.3 * (t + dt)) / 2 - s);
      return { felder: [t, d], toleranz: 1e-5, falschFelder: [[0, t / 2, "hin und zurück"], [0, 0.6 * s, "Teilen"], [1, 2 * d, "Halbiere"], [1, d / 100, "Das sind Meter"], [1, 60 / dt, "Malnehmen"]] };
    }],
  ];
  for (let i = von; i < bis; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, loesung: true });
  }
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ["sec-mikrofon", "sec-telefon", "sec-touch", "sec-kamera", "sec-beschleunigung", "sec-wetter", "sec-abstand", "sec-alarm", "sec-vorstellen"], ziele: 9, brot: "2. Sensoren und ihre Anwendungen",
    klasse: 10, einheit: "sensoren", einheitKarte: "4. Sensoren im Alltag", praefix: "sn",
    karten: [["physik/klasse-10/sensoren/index.html", "anwendungen.html", "2. Sensoren und ihre Anwendungen"]],
    optional: [], optionalKaesten: ["Dehnungsmessstreifen"], nurOptional: /Dehnungsmessstreifen|Supraleiter|Stabhoch/,
    formeln: ["Mikrofon", "Touchscreen", "Kamera", "Lagesensor", "Wetterstation", "Abstand aus der Laufzeit", "Zwei Fehler, eine Schwelle", "Steckbrief"],
    groessen: [["µm", /1 µm \(Mikrometer\) = 0,001 mm/], ["U", /entsteht eine Spannung U/], ["v", /1 mm\/s Geschwindigkeit v/], ["mV", /genau 1 mV Spannung/], ["x", /Die Auslenkung x sagt/], ["Pixel", /winziger Felder, den Pixeln/], ["m", /Seine Masse m ist hier/], ["FG", /Die Gewichtskraft FG = m · g/], ["µN", /\(1 µN = 0,000001 N\)/], ["D", /D ist die Federkonstante/], ["hPa", /in Hektopascal, hPa/], ["ϑ", /Die Temperatur ϑ \(in °C\)/], ["p", /Den Luftdruck p/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|[Kk]osinus|[Ll]ogarithm|[Ii]ntegral|Ableitung|[Ee]xponential|Transistor|Kapazität|Doppler/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
  for (const w of ["Signal", "Wandlung", "Sensor"]) pruefe(new RegExp(`${w}\\b`).test(t), `Gerüst: der verbindliche Fachbegriff „${w}“ fehlt`);
  pruefe(/Rechercheauftrag/.test(t) && /Zwei unabhängige Quellen/.test(t), "Gerüst: der Rechercheauftrag fehlt");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["mikrofon", mikrofon], ["telefon", telefon], ["touch", touch], ["kamera", kamera], ["lage", lage], ["wetter", wetter], ["abstand", abstand], ["alarm", alarm], ["vorstellen", vorstellen], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".sn-kurve, .sn-achse, .sn-hilfe, .sn-schwelle, .sn-pfeil, .sn-draht, .sn-boden, .sn-rahmen, .sn-welle, .sn-membran, .sn-spule, .sn-feder, .sn-elektrode, .sn-pixel", async (page) => {
  await setzeRegler(page, "vo-n", 5); await setzeRegler(page, "ab-t", 70); await setzeRegler(page, "ne-w", 30);
});
