// Fachliche Prüfung: Physik, Klasse 9, Atombau und ionisierende Strahlung, Thema 2 „Nutzen und Gefahren der Kernenergie“.
//
// Nachgerechnet wird mit eigenen Formeln, eigenen Atommassen (Nuklidtabelle, genauer als die Seite) und eigenen
// Zahlen aus den Quellen; die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. DOSIS: D = E : m in mGy, H = w_R · D mit w_R = 20 (α), 1 (β, γ); Säulen aus dem Bild, Achse in Stufen, dichte Spur
//      der α-Teilchen in der Zelle.
//   2. SCHÄDEN: die Dosisleiter (jede Zehnerpotenz gleich weit) aus dem Bild zurückgelesen, die Marke auf jeder Stufe,
//      Beispiele und Frühschäden an ihren Werten, Risiko 5 % je Sv, Frühschäden ab 500 mSv.
//   3. STRAHLENSCHUTZ: Dosisleistung 40 µSv/h · (1 m : d)² · (½)^Bleiplatten, Dosis über die Zeit, Kurven und Punkt.
//   4. SPALTUNG: Massen und Massendefekt beider Spaltungen aus eigenen Atommassen, Erhaltung von Massenzahl und Ladung,
//      Säulen auf der gestauchten Achse, E = Δm · c², Benzin.
//   5. KETTENREAKTION: w^g Spaltungen je Generation, gezeichnete Kreise und Neutronen, Summe.
//   6. KRAFTWERK: Aktivität 1.000.000 Bq · (½)^k, Punkte im Diagramm, Zeit k · T.
//   7. TSCHERNOBYL (optional): die Nacht Schritt für Schritt — Steuerstäbe, Dampf, Kettenreaktion und Leistung passen
//      zueinander und zu den Quellen; Tabelle der Dosen und Beispiel nachgerechnet.
//   8. FUSION: Massen aus eigenen Atommassen, Säulen, E = Δm · c², Benzin, Vergleich je Gramm mit der Spaltung.
//   9. FUSIONSFORSCHUNG (optional): Gewinnfaktor Q aus eigenen Angaben, Säulen, verschmolzener Brennstoff.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, weltY, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-9/atombau-und-strahlung/kernenergie.html";

// Eigene Atommassen in u (Atomic Mass Evaluation) und Konstanten.
const M = { H1: 1.00782503, H2: 2.01410178, H3: 3.01604928, He3: 3.01602932, He4: 4.00260325, n: 1.00866492,
  U235: 235.0439299, Ba141: 140.9144033, Kr92: 91.9261731, Xe140: 139.9216458, Sr94: 93.9153556 };
const C = 299792458, C_RUND = 3e8, BENZIN = 4.3e7;
// Eine Zahl in wissenschaftlicher Schreibweise lesen: „6,41 · 10−6“ (innerText von 6,41 · 10<sup>−6</sup>).
const wiss = (s) => { const m = String(s).replace(/\s/g, "").match(/^(−?[\d,]+)·10(−?\d+)$/); return m ? z(m[1]) * 10 ** z(m[2]) : NaN; };
const innerText = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);

// Eine Regler- oder Auswahlstellung, die die Prüfung braucht, muss sich auch einstellen lassen.
async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
// Rechtecke mit allen data-Attributen (lies() kennt nur einige).
const rechtecke = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} rect[data-rolle]`)].map((e) => ({
  ...e.dataset, x: Number(e.getAttribute("x")), y: Number(e.getAttribute("y")), b: Number(e.getAttribute("width")), h: Number(e.getAttribute("height")) })), sel);

// ════════════════ 1. Energiedosis und Äquivalenzdosis ════════════════

const MASSEN_DQ = [10, 20, 25, 40, 50, 80, 100];
const WR = { alpha: 20, beta: 1, gamma: 1 };
async function dosis(page) {
  for (const Ew of [1, 20, 37, 100]) for (let mi = 0; mi < MASSEN_DQ.length; mi++) {
    const E = await stelle(page, "dq-e", Ew), m = MASSEN_DQ[await stelle(page, "dq-m", mi)], wo = `Dosis E = ${E} mJ, m = ${m} kg`;
    const D = E / m;
    pruefe(z(await innerText(page, "#dq-m-anzeige")) === m || (await innerText(page, "#dq-m-anzeige")) === `${m} kg`, `${wo}: die Anzeige nennt nicht ${m} kg`);
    const B = (r) => rolle(page, "#dq-bilanz", r);
    // Die Massenstufen lassen E : m auf höchstens vier Stellen aufgehen — die Bilanz zeigt genaue Werte.
    pruefe(nahe(z(await B("d")), D, 1e-9) && nahe(z(await B("h-alpha")), 20 * D, 1e-9) && nahe(z(await B("h-beta")), D, 1e-9), `${wo}: die Bilanz nennt D = ${await B("d")}, H = ${await B("h-alpha")} und ${await B("h-beta")} statt ${D}, ${20 * D} und ${D}`);
    const s = await lies(page, '#dq-mount g[data-diagramm="dosis"]'), w = weltY(s);
    const R = await rechtecke(page, '#dq-mount g[data-diagramm="dosis"]');
    // Die Bildpunkte stehen auf zwei Stellen: 0,02 Bildpunkte Spiel von 120 für die ganze Achse.
    const ymax = Math.max(...s.gitter.map((g) => g.wert)), tol = (ymax / 120) * 0.02;
    for (const art of Object.keys(WR)) {
      const ed = R.find((r) => r.rolle === "energiedosis" && r.art === art), aq = R.find((r) => r.rolle === "aequivalenzdosis" && r.art === art);
      pruefe(!!ed && !!aq && nahe(w.Y(ed.y), D, tol) && nahe(w.Y(ed.y + ed.h), 0, tol) && nahe(w.Y(aq.y), WR[art] * D, tol) && nahe(w.Y(aq.y + aq.h), 0, tol),
        `${wo}: die Säulen für ${art} zeigen nicht D = ${D} und H = ${WR[art] * D}`);
    }
    // Die Achse reicht bis zur nächsten Stufe 1, 2, 5 · 10^k über der α-Säule — nicht weiter.
    const max = Math.max(...s.gitter.map((g) => g.wert)), stufen = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
    pruefe(max === stufen.find((x) => x >= 20 * D - 1e-9), `${wo}: die Achse reicht bis ${max} statt bis zur Stufe über ${20 * D}`);
  }
  // Die Spur: α ionisiert dicht und endet in der Zelle, β und γ treffen in der Zelle nur wenig.
  const sp = await page.evaluate(() => {
    const ion = (a) => [...document.querySelectorAll(`#dq-mount circle[data-rolle="ion"][data-art="${a}"]`)].map((c) => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))]);
    const zelle = (a) => { const c = document.querySelector(`#dq-mount circle[data-rolle="zelle"][data-art="${a}"]`); return [Number(c.getAttribute("cx")), Number(c.getAttribute("cy")), Number(c.getAttribute("r"))]; };
    const spurEnde = (a) => { const d = document.querySelector(`#dq-mount path[data-rolle="spur"][data-art="${a}"]`).getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number); return d.slice(-2); };
    return Object.fromEntries(["alpha", "beta", "gamma"].map((a) => [a, { ion: ion(a), zelle: zelle(a), ende: spurEnde(a) }]));
  });
  const drin = ([x, y], [cx, cy, r]) => Math.hypot(x - cx, y - cy) < r;
  pruefe(sp.alpha.ion.length >= 3 * sp.beta.ion.length && sp.beta.ion.length === sp.gamma.ion.length && sp.alpha.ion.every((p) => drin(p, sp.alpha.zelle)), "Dosis: die α-Spur ionisiert nicht dichter als β und γ oder liegt nicht in der Zelle");
  pruefe(drin(sp.alpha.ende, sp.alpha.zelle) && !drin(sp.beta.ende, sp.beta.zelle) && !drin(sp.gamma.ende, sp.gamma.zelle), "Dosis: die α-Spur endet nicht in der Zelle, oder β und γ enden darin");
  const bsp = await kasten(page, "sec-dosis");
  pruefe(bsp.includes("0,16 J : 80 kg = 0,002 Gy = 2 mGy") && nahe(0.16 / 80, 0.002, 1e-12) && bsp.includes("H = 20 · 2 mGy = 40 mSv") && bsp.includes("(2,1 mSv)"), "Dosis: das Beispiel rechnet falsch");
}

// ════════════════ 2. Früh- und Spätschäden ════════════════

// Eigene Werte: Schwelle der Frühschäden (Blutbild ab 0,5 Sv, Strahlenkrankheit ab 1 Sv, Hälfte stirbt ohne Behandlung bei
// etwa 4 Sv), Risiko 5 % je Sv, Beispiele der Leiter (Bundesamt für Strahlenschutz).
const STUFEN = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
const FRUEH = [[500, "Blutbild verändert"], [1000, "Strahlenkrankheit"], [4000, "Lebensgefahr"]];
const BEISPIELE = { 0.02: "Röntgenbild der Lunge", 0.1: "New York", 2.1: "natürliche Strahlung", 10: "CT des Bauchs", 20: "Grenzwert im Beruf" };
async function schaeden(page) {
  for (let i = 0; i < STUFEN.length; i++) {
    const h = STUFEN[await stelle(page, "sd-h", i)], wo = `Schäden H = ${h} mSv`;
    const s = await lies(page, '#sd-mount g[data-diagramm="leiter"]');
    // Die Leiter zurücklesen: Die Marken der Zehnerpotenzen liegen gleich weit auseinander, dazwischen 2 und 5 an ihrer Stelle.
    const g = s.gitter.filter((x) => nahe(Math.log10(x.wert), Math.round(Math.log10(x.wert)), 1e-9)).sort((a, b) => a.wert - b.wert);
    const schritt = (g[0].y - g[g.length - 1].y) / (Math.log10(g[g.length - 1].wert) - Math.log10(g[0].wert));
    const Hwert = (py) => 10 ** (Math.log10(g[0].wert) + (g[0].y - py) / schritt);
    pruefe(g.length === 7 && g.every((x, j) => j === 0 || nahe(g[j - 1].y - x.y, schritt, 0.05)), `${wo}: die Zehnerpotenzen der Leiter liegen nicht gleich weit auseinander`);
    pruefe(s.gitter.every((x) => nahe(Hwert(x.y) / x.wert, 1, 0.003)), `${wo}: die Zwischenmarken 2 und 5 liegen nicht an ihrem Wert`);
    const mk = s.linien.find((l) => l.rolle === "jetzt");
    pruefe(!!mk && nahe(Hwert(mk.y1) / h, 1, 0.003), `${wo}: die Marke steht bei ${mk ? Hwert(mk.y1).toPrecision(4) : "—"} mSv`);
    if (i === 0) {
      for (const p of s.pfade.filter((x) => x.rolle === "beispiel")) {
        const wert = Hwert(p.z[1]), name = Object.entries(BEISPIELE).find(([v]) => nahe(Number(v) / wert, 1, 0.003));
        pruefe(!!name, `${wo}: ein Beispiel der Leiter steht bei ${wert.toPrecision(3)} mSv, das keinem bekannten Wert entspricht`);
      }
      pruefe(s.pfade.filter((x) => x.rolle === "beispiel").length === Object.keys(BEISPIELE).length, `${wo}: nicht alle Beispiele auf der Leiter`);
      const R = await rechtecke(page, '#sd-mount g[data-diagramm="leiter"]');
      const fr = R.filter((r) => r.rolle === "frueh").sort((a, b) => Number(a.von) - Number(b.von));
      pruefe(fr.length === 3 && fr.every((r, j) => Number(r.von) === FRUEH[j][0] && nahe(Hwert(r.y + r.h) / FRUEH[j][0], 1, 0.003) && nahe(Hwert(r.y) / Number(r.bis), 1, 0.003)), `${wo}: die Frühschäden stehen nicht ab 500, 1000 und 4000 mSv`);
      const keine = R.find((r) => r.rolle === "keine"), spaet = R.filter((r) => r.rolle === "spaet");
      pruefe(!!keine && nahe(Hwert(keine.y) / 500, 1, 0.003) && nahe(Hwert(keine.y + keine.h) / 0.01, 1, 0.003), `${wo}: „keine Frühschäden“ reicht nicht von 0,01 bis 500 mSv`);
      pruefe(spaet.length === 6 && nahe(Hwert(Math.min(...spaet.map((r) => r.y))) / 10000, 1, 0.003) && nahe(Hwert(Math.max(...spaet.map((r) => r.y + r.h))) / 0.01, 1, 0.003), `${wo}: die Spätschäden reichen nicht über die ganze Leiter`);
      const deckung = await page.evaluate(() => [...document.querySelectorAll('#sd-mount rect[data-rolle="spaet"]')].map((r) => Number(r.getAttribute("fill-opacity"))));
      pruefe(deckung.every((x, j) => j === 0 || x > deckung[j - 1]), "Schäden: die Spätschäden werden nach oben nicht kräftiger, obwohl sie wahrscheinlicher werden");
    }
    const B = (r) => rolle(page, "#sd-bilanz", r);
    pruefe(trifft(await B("risiko"), (5 * h) / 1000, 5) && trifft(await B("faelle"), 1e6 * 0.05 * (h / 1000), 1), `${wo}: das Risiko ${await B("risiko")} % oder die ${await B("faelle")} Fälle stimmen nicht`);
    const soll = h < 500 ? "keine" : [...FRUEH].reverse().find(([a]) => h >= a)[1];
    pruefe((await B("frueh")) === soll, `${wo}: Frühschäden „${await B("frueh")}“ statt „${soll}“`);
    const q = h / 2.1, bil = await innerText(page, "#sd-bilanz");
    pruefe(h >= 2.1 ? trifft(await B("fach"), q, 1) && (/etwa das/.test(bil) === !nahe(q * 10, Math.round(q * 10), 1e-6)) : trifft(await B("prozent-natur"), 100 * q, 2), `${wo}: der Vergleich mit 2,1 mSv stimmt nicht — „${bil.split("\n")[0]}“`);
    const t = await innerText(page, "#sd-text");
    pruefe(h < 500 ? /keine Frühschäden/.test(t) : !/keine Frühschäden/.test(t), `${wo}: der Text sagt etwas anderes über Frühschäden als die Leiter — „${t}“`);
  }
  const bsp = await kasten(page, "sec-schaeden");
  pruefe(bsp.includes("10 mSv = 0,01 Sv") && bsp.includes("5 % · 0,01 = 0,05 %") && bsp.includes("10.000 · 0,05 % = 5") && nahe(10000 * 0.0005, 5, 1e-9), "Schäden: das Beispiel rechnet falsch");
  const acht = await kasten(page, "sec-schaeden", "achtung-box");
  pruefe(/mehr als zehntausendmal/.test(acht) && 500 / 0.02 > 10000, "Schäden: der Vergleich Röntgenbild und Schwelle stimmt nicht");
}

// ════════════════ 3. Strahlenschutz ════════════════

async function strahlenschutz(page) {
  for (const [dw, tw, bw] of [[1, 30, 0], [2, 30, 1], [0.5, 5, 0], [4, 120, 4], [3, 45, 2], [1.5, 60, 3]]) {
    const d = await stelle(page, "ss-d", dw), t = await stelle(page, "ss-t", tw), b = await stelle(page, "ss-blei", bw), wo = `Strahlenschutz d = ${d} m, ${t} min, ${b} Platten`;
    const ohne = 40 / (d * d), dl = ohne / 2 ** b, dosis = (dl * t) / 60;
    const B = (r) => rolle(page, "#ss-bilanz", r);
    pruefe(trifft(await B("ohne"), ohne, 2) && (b === 0 || trifft(await B("dl"), dl, 2)) && trifft(await B("dosis"), dosis, 2) && trifft(await B("anteil"), (100 * dosis) / 2100, 2), `${wo}: die Bilanz stimmt nicht`);
    const D = await lies(page, '#ss-mount g[data-diagramm="dosisleistung"]'), w = welt(D);
    const k0 = pfad(D, w, "ohne-blei"), k1 = pfad(D, w, "mit-blei");
    // Verglichen wird im Wert, nicht im Produkt y · d²: Sonst wüchse das Runden der Bildpunkte mit d² · 2^Platten mit.
    pruefe(k0.length > 100 && k0.every(([x, y]) => nahe(y, 40 / (x * x), 0.06)), `${wo}: die blasse Kurve ist nicht 40 µSv/h · (1 m : d)²`);
    pruefe(b === 0 ? k1.length === 0 : k1.length > 100 && k1.every(([x, y]) => nahe(y, 40 / (x * x) / 2 ** b, 0.06)), `${wo}: die Kurve mit Blei fehlt oder ist nicht um (½)^${b} kleiner`);
    const [p] = pkt(D, w, "jetzt");
    pruefe(!!p && nahe(p[0], d, 0.01) && nahe(p[1], dl, 0.2), `${wo}: der Punkt steht nicht bei (${d} | ${dl.toFixed(2)})`);
    const s = await lies(page, "#ss-mount");
    const ab = s.linien.find((l) => l.rolle === "abstand"), mensch = s.punkte.find((x) => x.rolle === "person"), quelle = s.punkte.find((x) => x.rolle === "praeparat");
    pruefe(!!ab && !!mensch && !!quelle && nahe((mensch.x - quelle.x) / d, 110, 0.05) && nahe(ab.x2 - ab.x1, d * 110, 0.05), `${wo}: die Person steht nicht maßstäblich ${d} m vom Präparat`);
    pruefe(s.rects.filter((r) => r.rolle === "bleiplatte").length === b, `${wo}: nicht ${b} Bleiplatten gezeichnet`);
  }
  const bsp = await kasten(page, "sec-strahlenschutz");
  pruefe(bsp.includes("40 µSv/h : 4 = 10 µSv/h") && bsp.includes("10 µSv/h · 0,5 h = 5 µSv") && bsp.includes("5 : 2100 ≈ 0,24 %") && nahe(5 / 2100 * 100, 0.238, 0.001), "Strahlenschutz: das Beispiel rechnet falsch");
}

// ════════════════ 4. Kernspaltung und Massendefekt ════════════════

// Die gestauchte Massenachse zurücklesen und die Säulen messen (für Spaltung und Fusion).
async function saeulen(page, mount) {
  const D = await lies(page, `${mount} g[data-diagramm="massen"]`);
  const g = [...D.gitter].sort((a, b) => a.wert - b.wert), Y = (py) => g[0].wert + ((g[0].y - py) * (g[g.length - 1].wert - g[0].wert)) / (g[0].y - g[g.length - 1].y);
  const sv = D.rects.find((r) => r.rolle === "vorher"), sn = D.rects.find((r) => r.rolle === "nachher"), md = D.rects.find((r) => r.rolle === "massendefekt");
  const achse = await page.evaluate((m) => [...document.querySelectorAll(`${m} g[data-diagramm="massen"] text`)].map((t) => t.textContent).join(" | "), mount);
  return { Y, g, sv, sn, md, achse };
}
const SPALT = { barium: { teile: [[141, 56, M.Ba141], [92, 36, M.Kr92]], k: 3 }, xenon: { teile: [[140, 54, M.Xe140], [94, 38, M.Sr94]], k: 2 } };
const anteilSpaltung = (S) => (M.U235 + M.n - S.teile.reduce((a, t) => a + t[2], 0) - S.k * M.n) / M.U235;
async function spaltung(page) {
  for (const art of Object.keys(SPALT)) for (const mw of [1, 7, 20]) {
    await waehle(page, "sp-art", art);
    const m = await stelle(page, "sp-m", mw), wo = `Spaltung ${art}, ${m} g`, S = SPALT[art];
    const vor = M.U235 + M.n, nach = S.teile.reduce((a, t) => a + t[2], 0) + S.k * M.n, dm = vor - nach, anteil = dm / M.U235;
    const B = (r) => rolle(page, "#sp-bilanz", r);
    // Vier Stellen wie die Seite; die eigenen Massen sind genauer, deshalb 4 · 10⁻⁴ u Spiel (drei gerundete Summanden).
    pruefe(nahe(z(await B("vor")), vor, 4e-4) && nahe(z(await B("nach")), nach, 4e-4) && nahe(z(await B("dm")), dm, 4e-4), `${wo}: Massen oder Massendefekt in der Bilanz stimmen nicht (${await B("vor")}, ${await B("nach")}, ${await B("dm")})`);
    pruefe(nahe(z(await B("prozent")), anteil * 100, 0.0002), `${wo}: der Anteil ist nicht ${(anteil * 100).toFixed(5)} %`);
    const dmKg = (m / 1000) * anteil, E = dmKg * C_RUND ** 2;
    const dmB = wiss(await innerText(page, '#sp-bilanz [data-rolle="dmkg"]')), EB = wiss(await innerText(page, '#sp-bilanz [data-rolle="energie"]'));
    pruefe(nahe(dmB / dmKg, 1, 0.008) && nahe(EB / E, 1, 0.008), `${wo}: Δm = ${dmB} kg oder E = ${EB} J statt ${dmKg.toExponential(3)} kg und ${E.toExponential(3)} J`);
    const bil = await innerText(page, "#sp-bilanz");
    const benzin = Number(bil.match(/so viel wie ([\d.]+) kg Benzin/)[1].replace(/\./g, ""));
    pruefe(nahe(benzin, E / BENZIN, Math.max(0.51, (E / BENZIN) * 3e-3)), `${wo}: ${benzin} kg Benzin statt ${(E / BENZIN).toFixed(0)}`);
    // Die Gleichung: Massenzahlen und Ladungen aus der Bilanz gelesen und nachgezählt.
    const gl = bil.match(/Massenzahlen: 235 \+ 1 = (\d+) \+ (\d+) \+ (\d) · 1, Ladungen: 92 \+ 0 = (\d+) \+ (\d+) \+ 0/);
    pruefe(!!gl && 236 === Number(gl[1]) + Number(gl[2]) + Number(gl[3]) && 92 === Number(gl[4]) + Number(gl[5]) && Number(gl[1]) === S.teile[0][0] && Number(gl[4]) === S.teile[0][1] && Number(gl[3]) === S.k, `${wo}: die Gleichung in der Bilanz geht nicht auf`);
    const sp = await page.evaluate(() => ({ aus: document.querySelectorAll('#sp-mount circle[data-rolle="neutron-aus"]').length, teile: [...document.querySelectorAll('#sp-mount circle[data-rolle="bruchstueck"]')].map((c) => Number(c.dataset.a)) }));
    pruefe(sp.aus === S.k && JSON.stringify(sp.teile) === JSON.stringify(S.teile.map((t) => t[0])), `${wo}: das Bild zeigt ${sp.aus} Neutronen und Bruchstücke ${sp.teile.join(", ")}`);
    const { Y, g, sv, sn, md, achse } = await saeulen(page, "#sp-mount");
    pruefe(!!sv && !!sn && nahe(Y(sv.y), vor, 6e-4) && nahe(Y(sn.y), nach, 6e-4) && nahe(Y(sv.y + sv.h), g[0].wert, 1e-6), `${wo}: die Säulen zeigen nicht ${vor.toFixed(4)} u und ${nach.toFixed(4)} u über dem Achsenanfang`);
    pruefe(!!md && nahe(Y(md.y), vor, 6e-4) && nahe(Y(md.y + md.h), nach, 6e-4), `${wo}: das Rechteck des Massendefekts reicht nicht von „nachher“ bis „vorher“`);
    pruefe(/Achse beginnt bei/.test(achse), `${wo}: die gestauchte Achse sagt nicht, wo sie beginnt`);
  }
  const bsp = await kasten(page, "sec-spaltung");
  const vor4 = 235.0439 + 1.0087, nach4 = 140.9144 + 91.9262 + 3 * 1.0087;
  pruefe(bsp.includes("236,0526 u") && nahe(vor4, 236.0526, 1e-9) && bsp.includes("235,8667 u") && nahe(nach4, 235.8667, 1e-9) && bsp.includes("Δm = 0,1859 u") && nahe(vor4 - nach4, 0.1859, 1e-9)
    && bsp.includes("0,1859 u : 235,0439 u ≈ 0,0791 %") && nahe((100 * 0.1859) / 235.0439, 0.0791, 0.00005) && nahe(anteilSpaltung(SPALT.barium) * 100, 0.0791, 0.0001), "Spaltung: das Beispiel rechnet falsch (Massen)");
  pruefe(bsp.includes("7,91 · 10") && bsp.includes("7,12 · 10") && nahe(7.91e-7 * 9e16, 7.12e10, 1e8) && bsp.includes("1660 kg Benzin") && nahe(7.12e10 / BENZIN, 1660, 5), "Spaltung: das Beispiel rechnet falsch (Energie)");
}

// ════════════════ 5. Kettenreaktion ════════════════

async function kettenreaktion(page) {
  for (let w = 0; w <= 3; w++) for (const gw of [0, 1, 3, 4]) {
    const ww = await stelle(page, "ks-w", w), g = await stelle(page, "ks-g", gw), wo = `Kettenreaktion w = ${ww}, g = ${g}`;
    const anz = (i) => (i === 0 ? 1 : ww ** i);
    const s = await page.evaluate(() => ({
      spalt: [...document.querySelectorAll('#ks-mount circle[data-rolle="spaltung"]')].map((c) => Number(c.dataset.gen)),
      wirksam: document.querySelectorAll('#ks-mount line[data-rolle="neutron"]').length,
      verloren: document.querySelectorAll('#ks-mount line[data-rolle="neutron-verloren"]').length,
    }));
    for (let i = 0; i <= g; i++) pruefe(s.spalt.filter((x) => x === i).length === anz(i), `${wo}: in Generation ${i} ${s.spalt.filter((x) => x === i).length} Spaltungen statt ${anz(i)}`);
    pruefe(s.spalt.every((x) => x <= g), `${wo}: Spaltungen nach Generation ${g} gezeichnet`);
    // Jede Spaltung vor der letzten Generation setzt 3 Neutronen frei: w wirksame, 3 − w verlorene.
    const vorher = Array.from({ length: g }, (_, i) => anz(i)).reduce((a, b) => a + b, 0);
    pruefe(s.wirksam === vorher * ww && s.verloren === vorher * (3 - ww), `${wo}: ${s.wirksam} wirksame und ${s.verloren} verlorene Neutronen statt ${vorher * ww} und ${vorher * (3 - ww)}`);
    const B = (r) => rolle(page, "#ks-bilanz", r);
    const gesamt = Array.from({ length: g + 1 }, (_, i) => anz(i)).reduce((a, b) => a + b, 0);
    pruefe(z(await B("jetzt")) === anz(g) && z(await B("gesamt")) === gesamt, `${wo}: die Bilanz nennt ${await B("jetzt")} und ${await B("gesamt")} statt ${anz(g)} und ${gesamt}`);
  }
  const bsp = await kasten(page, "sec-kettenreaktion");
  // innerText setzt die Hochzahl ohne Abstand dahinter: 2<sup>10</sup> liest sich als „210“.
  pruefe(bsp.includes("210 = 1024") && 2 ** 10 === 1024 && bsp.includes("220 = 1.048.576") && 2 ** 20 === 1048576, `Kettenreaktion: das Beispiel rechnet falsch — „${bsp}“`);
}

// ════════════════ 6. Kraftwerk und Abfall ════════════════

async function kraftwerk(page) {
  const T = { iod: [8, "d"], strontium: [28.8, "a"], caesium: [30, "a"], plutonium: [24110, "a"] };
  for (const nu of Object.keys(T)) for (const kw of [0, 3, 7, 10]) {
    await waehle(page, "kw-nuklid", nu);
    const k = await stelle(page, "kw-k", kw), wo = `Abfall ${nu}, k = ${k}`;
    const B = (r) => rolle(page, "#kw-bilanz", r);
    pruefe(trifft(await B("t"), k * T[nu][0], 1) && trifft(await B("a"), 1e6 / 2 ** k, 2) && trifft(await B("prozent"), 100 / 2 ** k, 3), `${wo}: die Bilanz stimmt nicht`);
    const D = await lies(page, '#kw-mount g[data-diagramm="abklingen"]'), w = welt(D);
    const pv = pkt(D, w, "vergangen").sort((a, b) => a[0] - b[0]), pk = pkt(D, w, "kommt").sort((a, b) => a[0] - b[0]);
    pruefe(pv.length === k + 1 && pk.length === 10 - k && [...pv, ...pk].every(([x, y]) => nahe(y, 100 / 2 ** Math.round(x), 0.05) && nahe(x, Math.round(x), 1e-6)), `${wo}: die Punkte liegen nicht bei 100 % · (½)^k`);
    const l = D.linien.find((x) => x.rolle === "tausendstel");
    pruefe(!!l && nahe(w.Y(l.y1), 100 / 1024, 0.05), `${wo}: die Linie „ein Tausendstel“ liegt nicht bei 1 : 1024`);
  }
  pruefe(2 ** 10 === 1024 && 1 / 1024 < 1 / 1000 && 10 * 24110 === 241100, "Kraftwerk: zehn Halbwertszeiten sind nicht weniger als ein Tausendstel");
  const bsp = await kasten(page, "sec-kraftwerk");
  pruefe(bsp.includes("90 : 30 = 3") && bsp.includes("1.000.000 Bq : 8 = 125.000 Bq") && 1e6 / 8 === 125000, "Kraftwerk: das Beispiel rechnet falsch");
}

// ════════════════ 7. Tschernobyl (optional) ════════════════

// Eigene Fassung der Nacht nach INSAG-7 und der World Nuclear Association: Zeit, Leistung, Lage der Kettenreaktion.
// Die Leistung als ganzer Eintrag der Bilanz: „200 MW“ steht sonst auch in „normal sind 3200 MW“.
const NACHT = [["1:06 Uhr", /^3200 MW, sinkt$/, "<"], ["0:28 Uhr", /^etwa 30 MW$/, "<"], ["1:03 Uhr", /^200 MW$/, "="], ["1:23:04 Uhr", /^steigt$/, ">"], ["1:23:40 Uhr", /^steigt weiter$/, ">"], ["Sekunden", /^ein Vielfaches von 3200 MW/, ">"]];
async function tschernobyl(page) {
  const stand = [];
  for (let s = 1; s <= 6; s++) {
    await stelle(page, "tc-s", s);
    const wo = `Tschernobyl Schritt ${s}`, [zeit, leistung, lage] = NACHT[s - 1];
    const bil = await innerText(page, "#tc-bilanz");
    pruefe(bil.includes(zeit) && leistung.test(await rolle(page, "#tc-bilanz", "leistung")) && bil.includes("normal sind 3200 MW"), `${wo}: Zeit oder Leistung stimmen nicht — „${bil}“`);
    const b = await page.evaluate(() => ({
      staebe: [...document.querySelectorAll('#tc-mount rect[data-rolle="steuerstab"]')].map((r) => [Number(r.dataset.anteil), Number(r.getAttribute("height"))]),
      graphit: document.querySelectorAll('#tc-mount rect[data-rolle="graphit"]').length,
      dampf: document.querySelectorAll('#tc-mount circle[data-rolle="dampf"]').length,
      gen: [0, 1, 2].map((g) => document.querySelectorAll(`#tc-mount circle[data-rolle="spaltung"][data-gen="${g}"]`).length),
      explosion: document.querySelectorAll('#tc-mount line[data-rolle="explosion"]').length,
      w: [...document.querySelectorAll('#tc-mount text[data-rolle="w"]')].map((t) => t.textContent).join(""),
      wb: document.querySelector('#tc-bilanz [data-rolle="w"]').textContent,
    }));
    // Die Stäbe ragen 30 Bildpunkte über den Kern und reichen ihren Anteil der 180 Bildpunkte hinein.
    pruefe(b.staebe.length === 4 && b.staebe.every(([a, h]) => nahe(h, 30 + a * 180, 0.02)) && new Set(b.staebe.map(([a]) => a)).size === 1, `${wo}: die Steuerstäbe sind nicht so tief gezeichnet, wie die Seite sagt`);
    stand.push({ stab: b.staebe[0][0], dampf: b.dampf, graphit: b.graphit });
    // Die Kettenreaktion rechts: schrumpft, bleibt oder wächst — wie w; im letzten Schritt bricht sie ab.
    const [g1, g2, g3] = b.gen, wl = b.wb;
    const passt = lage === "<" ? g1 > g2 && g2 > g3 && /kleiner als 1/.test(wl) : lage === "=" ? g1 === g2 && g2 === g3 && /gleich 1/.test(wl) : g2 > g1 && /größer als 1/.test(wl);
    pruefe(passt && b.w === `w ${wl}`, `${wo}: die Generationen ${b.gen.join(", ")} passen nicht zu „w ${wl}“`);
    pruefe(s === 6 ? g3 === 0 && b.explosion > 0 && /bricht sie ab/.test(wl) : b.explosion === 0, `${wo}: Explosion und Abbruch der Kettenreaktion gehören in den letzten Schritt`);
  }
  // Die Geschichte: fast alle Stäbe heraus (3), Dampf nimmt ab dem Test zu (3 → 6), die Notabschaltung schiebt die Stäbe
  // hinein (5), und erst dann sind die Graphitenden zu sehen.
  pruefe(stand[2].stab <= 0.1 && stand[3].stab === stand[2].stab && stand[4].stab > stand[3].stab && stand[1].stab > stand[0].stab, `Tschernobyl: die Steuerstäbe bewegen sich nicht wie beschrieben (${stand.map((x) => x.stab).join(", ")})`);
  pruefe(stand.slice(2).every((x, i, a) => i === 0 || x.dampf > a[i - 1].dampf) && stand[1].dampf === 0, `Tschernobyl: der Dampf nimmt nicht ab dem Test zu (${stand.map((x) => x.dampf).join(", ")})`);
  pruefe(stand.map((x) => x.graphit > 0).join() === "false,false,false,false,true,true", "Tschernobyl: die Graphitenden erscheinen nicht erst mit der Notabschaltung");
  // Die Tabelle der Dosen: Risiko je Person = 5 % je Sv · Dosis, Frühschäden nur über 500 mSv.
  const zeilen = await page.evaluate(() => [...document.querySelectorAll("#tc-tabelle tr")].slice(1).map((tr) => [...tr.children].map((c) => c.innerText.trim())));
  const DOSEN = [[134, "800 bis 16.000 mSv", true, null], [530000, "120 mSv", false, 0.12], [115000, "30 mSv", false, 0.03], [null, "0,11 mSv", false, 0.00011]];
  pruefe(zeilen.length === 4, "Tschernobyl: die Tabelle hat nicht vier Zeilen");
  zeilen.forEach((zl, i) => {
    const [n, dosisText, frueh, sv] = DOSEN[i];
    pruefe(zl[1].includes(dosisText) && (n === null || zl[0].includes(n.toLocaleString("de-DE"))), `Tschernobyl, Zeile ${i + 1}: „${zl.join(" | ")}“ nennt nicht ${n} Menschen und ${dosisText}`);
    pruefe(frueh ? /^ja/.test(zl[2]) && /28/.test(zl[2]) : zl[2] === "nein", `Tschernobyl, Zeile ${i + 1}: Frühschäden „${zl[2]}“ passen nicht zur Dosis`);
    if (sv !== null) {
      const m = zl[3].match(/^5 % · ([\d,]+) = ([\d,]+) %$/);
      pruefe(!!m && nahe(z(m[1]), sv, 1e-12) && nahe(z(m[2]), 5 * sv, 1e-12), `Tschernobyl, Zeile ${i + 1}: das Risiko „${zl[3]}“ ist nicht 5 % · ${sv}`);
    }
  });
  const fol = await kasten(page, "sec-tschernobyl", "wissen-box");
  pruefe(/49\.000/.test(fol) && /115\.000/.test(fol) && /30 km/.test(fol) && /20\.000/.test(fol) && /100\.000 Bq/.test(fol) && 800 / 1000 > 0.5, "Tschernobyl: die Folgen nennen nicht die Zahlen der Quellen");
  const bsp = await kasten(page, "sec-tschernobyl");
  pruefe(bsp.includes("10 · 8 d = 80 d") && bsp.includes("1 : 1024") && bsp.includes("2016") && 1986 + 30 === 2016 && bsp.includes("2046") && 1986 + 60 === 2046 && /Viertel/.test(bsp), "Tschernobyl: das Beispiel rechnet falsch");
}

// ════════════════ 8. Kernfusion ════════════════

async function fusion(page) {
  const REAKT = { sonne: [[M.H1, M.H1, M.H1, M.H1], [M.He4]], reaktor: [[M.H2, M.H3], [M.He4, M.n]] };
  const aSp = anteilSpaltung(SPALT.barium);
  for (const art of ["sonne", "reaktor"]) for (const mw of [1, 7, 20]) {
    await waehle(page, "fu-art", art);
    const m = await stelle(page, "fu-m", mw), wo = `Fusion ${art}, ${m} g`;
    const vor = REAKT[art][0].reduce((a, b) => a + b, 0), nach = REAKT[art][1].reduce((a, b) => a + b, 0), dm = vor - nach, anteil = dm / vor;
    const dmKg = (m / 1000) * anteil, E = dmKg * C_RUND ** 2;
    const B = (r) => rolle(page, "#fu-bilanz", r);
    // Sechs Stellen wie die Seite; die eigenen Massen sind genauer, deshalb 2 · 10⁻⁶ Spiel.
    pruefe(nahe(z(await B("vor")), vor, 2e-6) && nahe(z(await B("nach")), nach, 2e-6) && nahe(z(await B("dm")), dm, 2e-6), `${wo}: Massen oder Massendefekt in der Bilanz stimmen nicht`);
    pruefe(nahe(z(await B("prozent")), anteil * 100, 0.00006), `${wo}: der Anteil ist nicht ${(anteil * 100).toFixed(5)} %`);
    const dmB = wiss(await innerText(page, '#fu-bilanz [data-rolle="dmkg"]')), EB = wiss(await innerText(page, '#fu-bilanz [data-rolle="energie"]'));
    pruefe(nahe(dmB / dmKg, 1, 0.006) && nahe(EB / E, 1, 0.006), `${wo}: Δm = ${dmB} kg oder E = ${EB} J statt ${dmKg.toExponential(3)} kg und ${E.toExponential(3)} J`);
    // Mit der genauen Lichtgeschwindigkeit wären es 0,1 % weniger — die Rundung auf 3 · 10⁸ m/s sagt die Seite dazu.
    pruefe(nahe(E / (dmKg * C * C), 1.0014, 0.0005), `${wo}: die Rundung von c ist nicht die angegebene`);
    const benzin = Number((await innerText(page, "#fu-bilanz")).match(/so viel wie ([\d.]+) kg Benzin/)[1].replace(/\./g, ""));
    // Die Seite rechnet mit Atommassen auf sechs Stellen, diese Prüfung genauer: 0,02 % Spiel.
    pruefe(nahe(benzin, E / BENZIN, Math.max(0.51, (E / BENZIN) * 2e-4)), `${wo}: ${benzin} kg Benzin statt ${(E / BENZIN).toFixed(0)}`);
    pruefe(trifft(await B("faktor"), anteil / aSp, 1) || nahe(z(await B("faktor")), anteil / aSp, 0.06), `${wo}: je Gramm ${await B("faktor")}-mal so viel wie die Spaltung statt ${(anteil / aSp).toFixed(2)}`);
    const { Y, g, sv, sn, md, achse } = await saeulen(page, "#fu-mount");
    pruefe(!!sv && !!sn && nahe(Y(sv.y), vor, 2e-5) && nahe(Y(sn.y), nach, 2e-5) && nahe(Y(sv.y + sv.h), g[0].wert, 1e-6), `${wo}: die Säulen zeigen nicht ${vor.toFixed(6)} u und ${nach.toFixed(6)} u über dem Achsenanfang`);
    pruefe(!!md && nahe(Y(md.y), vor, 2e-5) && nahe(Y(md.y + md.h), nach, 2e-5), `${wo}: das Rechteck des Massendefekts reicht nicht von „nachher“ bis „vorher“`);
    pruefe(/Achse beginnt bei/.test(achse), `${wo}: die gestauchte Achse sagt nicht, wo sie beginnt`);
  }
  const bsp = await kasten(page, "sec-fusion");
  const a1 = (4 * M.H1 - M.He4) / (4 * M.H1);
  pruefe(bsp.includes("0,712 %") && nahe(a1 * 100, 0.712, 0.0005) && bsp.includes("6,41 · 10") && nahe(7.12e-6 * 9e16, 6.408e11, 1e7) && bsp.includes("14.900 kg") && nahe(6.408e11 / BENZIN, 14900, 30), "Fusion: das Beispiel rechnet falsch");
  pruefe(bsp.includes("0,712 % : 0,0791 % ≈ 9-mal") && nahe(0.712 / 0.0791, 9, 0.05) && nahe(a1 / aSp, 9, 0.05), "Fusion: der Vergleich mit der Spaltung im Beispiel stimmt nicht");
  const acht = await kasten(page, "sec-fusion", "achtung-box");
  pruefe(/12,3 a/.test(acht), "Fusion: die Halbwertszeit von Tritium (12,3 a) fehlt");
}

// ════════════════ 9. Fusionsforschung (optional) ════════════════

// Eigene Angaben: JET 1997 16 MW aus 24 MW, NIF 5. 12. 2022 3,15 MJ aus 2,05 MJ, NIF 7. 4. 2025 8,6 MJ aus 2,08 MJ, ITER
// 500 MW aus 50 MW.
const VERSUCHE = { jet: [16, 24, "MW"], nif22: [3.15, 2.05, "MJ"], nif25: [8.6, 2.08, "MJ"], iter: [500, 50, "MW"] };
async function fusionsforschung(page) {
  const aDT = (M.H2 + M.H3 - M.He4 - M.n) / (M.H2 + M.H3);
  for (const id of Object.keys(VERSUCHE)) {
    await waehle(page, "fr-exp", id);
    const [heraus, hinein, einheit] = VERSUCHE[id], Q = heraus / hinein, wo = `Fusionsforschung ${id}`;
    const B = (r) => rolle(page, "#fr-bilanz", r);
    pruefe(trifft(await B("q"), Q, 2), `${wo}: Q = ${await B("q")} statt ${Q.toFixed(3)}`);
    const bil = await innerText(page, "#fr-bilanz");
    pruefe(bil.includes(`${String(heraus).replace(".", ",")} ${einheit} : ${String(hinein).replace(".", ",")} ${einheit}`), `${wo}: die Bilanz nennt nicht ${heraus} ${einheit} : ${hinein} ${einheit}`);
    // Verschmolzen: E : c² ist der Massendefekt, davon ist er der Anteil aDT des Brennstoffs. Bei Leistungen je Sekunde.
    const mg = ((heraus * 1e6) / C_RUND ** 2 / aDT) * 1e6;
    pruefe(nahe(z(await B("mg")) / mg, 1, 0.006) && (einheit === "MW") === /je Sekunde/.test(bil), `${wo}: ${await B("mg")} mg Brennstoff statt ${mg.toPrecision(3)}`);
    const s = await lies(page, '#fr-mount g[data-diagramm="gewinn"]'), w = weltY(s);
    const R = await rechtecke(page, '#fr-mount g[data-diagramm="gewinn"]');
    for (const [k, [h2, h1]] of Object.entries(VERSUCHE)) {
      const a = R.find((r) => r.rolle === "hinein" && r.versuch === k), b = R.find((r) => r.rolle === "heraus" && r.versuch === k);
      pruefe(!!a && !!b && nahe(w.Y(a.y), 1, 0.02) && nahe(w.Y(b.y), h2 / h1, 0.02) && nahe(w.Y(b.y + b.h), 0, 0.002), `${wo}: die Säulen von ${k} zeigen nicht 1 und ${(h2 / h1).toFixed(2)}`);
    }
    const q1 = s.linien.find((l) => l.rolle === "q1");
    pruefe(!!q1 && nahe(w.Y(q1.y1), 1, 0.01), `${wo}: die Linie Q = 1 liegt nicht bei 1`);
  }
  const bsp = await kasten(page, "sec-fusionsforschung");
  const dm = 6.9e7 / 9e16, brenn = dm / aDT;
  pruefe(bsp.includes("7,67 · 10") && nahe(dm, 7.67e-10, 0.005e-10) && bsp.includes("0,3754 %") && nahe(aDT * 100, 0.3754, 0.0001) && bsp.includes("2,04 · 10") && nahe(brenn, 2.04e-7, 0.006e-7) && bsp.includes("0,2 mg"), "Fusionsforschung: das Beispiel rechnet falsch");
  const acht = await kasten(page, "sec-fusionsforschung", "achtung-box");
  pruefe(/3,15 MJ/.test(acht) && /300 MJ/.test(acht) && 300 / 3.15 > 90 && 300 / 3.15 < 100, "Fusionsforschung: „fast hundertmal so viel“ stimmt nicht");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 9, {
    "quiz-dosis": (o) => o === `${20 * 1} mSv`,
    "quiz-schaeden": (o) => /keine Schwelle|eine Schwelle gibt es nicht/.test(o) && /Wahrscheinlichkeit/.test(o),
    "quiz-strahlenschutz": (o) => o === "Sie sinkt auf ein Neuntel",
    "quiz-spaltung": (o) => /Massendefekt/.test(o) && /leichter/.test(o),
    "quiz-kettenreaktion": (o) => o === "Genau eines",
    "quiz-kraftwerk": (o) => z(o.replace(/ a$/, "")) === 2 * 24110,
    "quiz-tschernobyl": (o) => /größer als 1/.test(o),
    "quiz-fusion": (o) => /Massendefekt/.test(o),
    "quiz-fusionsforschung": (o) => /zehnmal so viel Fusionsenergie/.test(o) && 500 / 50 === 10,
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 131/200 (n ≈ 218), E2 7/200 (n ≈ 7), M1 31/200 (n ≈ 31), M2 7/200 (n ≈ 7), S1 36/200 (n ≈ 36), S2 9/200 (n ≈ 9),
// K1 85/200 (n ≈ 97), K2 85/200 (n ≈ 97). Wenige Fälle bei E2 und M2: echte Spaltungen und Fusionen mit echten Massen.
const RUNDEN = 20;
const SCHRANKE = [14, 3, 8, 3, 9, 4, 12, 12];
const TOL = 0.0051;
const MASSE = { Deuterium: 2.014102, Tritium: 3.016049, "Helium-3": 3.016029, "Helium-4": 4.002602, Neutron: 1.008665, "Wasserstoff-1": 1.007825, "Lithium-7": 7.016003 };
const SPALTSTOFF = { Barium: 56, Krypton: 36, Xenon: 54, Strontium: 38, Cäsium: 55, Rubidium: 37, Tellur: 52, Zirconium: 40, Iod: 53, Yttrium: 39 };

async function aufgaben(page) {
  const auf = [
    ["E1 Äquivalenzdosis", (f) => {
      const m = f.match(/Masse (\d+) kg nimmt durch (α|β|γ)-Strahlung die Energie (\d+) mJ auf/);
      if (!m) return null;
      const kg = Number(m[1]), w = m[2] === "α" ? 20 : 1, E = Number(m[3]), D = E / kg;
      return { richtig: r2(w * D), toleranz: TOL, falsch: [[w === 20 ? D : NaN, "Energiedosis D"], [w === 1 ? 20 * D : NaN, "nur für α-Strahlung"], [(w * kg) / E, "Umgekehrt geteilt"], [w * E * kg, "Mit der Masse malgenommen"], [w === 20 ? D / 20 : NaN, "Durch 20 geteilt"]] };
    }],
    ["E2 Bruchstück", (f) => {
      const m = f.match(/spaltet sich in (\S+)-(\d+), ein zweites Bruchstück und (\d) Neutronen/);
      if (!m) return null;
      const A1 = Number(m[2]), k = Number(m[3]);
      pruefe(SPALTSTOFF[m[1]] !== undefined && SPALTSTOFF[m[1]] > 40 && 92 - SPALTSTOFF[m[1]] > 30, `E2: ${m[1]} ist kein plausibles schweres Bruchstück`);
      return { richtig: 236 - A1 - k, toleranz: 0.01, falsch: [[235 - A1 - k, "eingefangene Neutron fehlt"], [236 - A1, "freigesetzten Neutronen fehlen"], [236 - A1 - 1, "nicht eines"]] };
    }],
    ["M1 Krebsfälle", (f) => {
      const m = f.match(/^([\d.]+) Menschen nehmen je die Äquivalenzdosis (\d+) mSv zusätzlich auf\. Das Risiko, später an Krebs zu sterben, steigt um 5 % je Sievert/);
      if (!m) return null;
      const N = z(m[1]), H = Number(m[2]), f0 = N * 0.05 * (H / 1000);
      pruefe(H < 500, `M1: ${H} mSv liegen über der Schwelle der Frühschäden — dann gilt die Rechnung mit 5 % je Sv nicht allein`);
      return { richtig: f0, toleranz: 0.051, falsch: [[N * 0.05 * H, "erst umrechnen"], [(N * 5 * H) / 1000, "5 % sind 0,05"], [(5 * H) / 1000, "Risiko je Person in Prozent"], [(N * 0.05 * H) / 1e6, "Zweimal umgerechnet"]] };
    }],
    ["M2 Massendefekt", (f) => {
      const m = f.match(/reagieren (.+) zu (.+)\. Wie groß ist der Massendefekt/);
      if (!m) return null;
      const teile = (s) => [...s.matchAll(/([\wäöüÄÖÜ-]+) \(([\d,]+) u\)/g)].map((x) => { pruefe(nahe(z(x[2]), MASSE[x[1]], 1e-9), `M2: ${x[1]} hat nicht die Masse ${x[2]} u`); return z(x[2]); });
      const vor = teile(m[1]), nach = teile(m[2]);
      const sv = vor.reduce((a, b) => a + b, 0), sn = nach.reduce((a, b) => a + b, 0), r6 = (x) => Math.round(x * 1e6) / 1e6;
      pruefe(sv > sn, `M2: kein Massendefekt — „${f}“`);
      return { richtig: r6(sv - sn), toleranz: 0.0000051, falsch: [[r6(sv - sn + nach[nach.length - 1]), "fehlt: Alle Teilchen nachher"], [r6(sn - sv), "Umgekehrt"], [r6(sv + sn), "Addiert statt subtrahiert"]] };
    }],
    ["S1 Masse aus Energie", (f) => {
      const m = f.match(/die Energie E = ([\d,]+) · 10(\d+) J frei/);
      if (!m) return null;
      const E = z(m[1]) * 10 ** Number(m[2]), g = (E / 9e16) * 1000;
      return { richtig: r2(g), toleranz: Math.max(TOL, g * 1e-6), falsch: [[(E / 3e8) * 1000, "im Quadrat"], [E / 9e16, "Masse in Kilogramm"], [(E / 9e10) * 1000, "c muss in m/s stehen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Spaltungen zählen", (f) => {
      const m = f.match(/Jede Spaltung löst (\d) weitere aus\. Wie viele Spaltungen finden in den Generationen 0 bis (\d) insgesamt statt/);
      if (!m) return null;
      const w = Number(m[1]), g = Number(m[2]);
      let summe = 0;
      for (let i = 0; i <= g; i++) summe += w ** i;
      return { richtig: summe, toleranz: 0.01, falsch: [[w ** g, "nur die Spaltungen der Generation"], [summe - w ** g, "fehlt"], [summe + w ** (g + 1), "Eine Generation zu viel"], [1 + w * g, "Linear gezählt"]] };
    }],
    ["K1 Abklingzeit", (f) => {
      const m = f.match(/enthält (\S+) \(Halbwertszeit ([\d,.]+) (d|a)\) und hat die Aktivität ([\d.]+) Bq\. .* auf ([\d.]+) Bq gesunken/);
      if (!m) return null;
      const T = z(m[2]), A0 = z(m[4]), A = z(m[5]), k = Math.log2(A0 / A);
      pruefe(nahe(k, Math.round(k), 1e-9), `K1: ${A0} : ${A} ist keine Zweierpotenz`);
      return { richtig: Math.round(k) * T, toleranz: 0.051, falsch: [[(T * A0) / A / 2, "Nicht linear"], [(Math.round(k) + 1) * T, "Eine Halbwertszeit zu viel"], [(Math.round(k) * T) / 2, "Halbiert wird die Aktivität"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K1: keine Probe — „${frage}“`) };
    }],
    ["K2 Aufenthaltsdauer", (f) => {
      const m = f.match(/in 1 m Abstand die Dosisleistung (\d+) µSv\/h\. Caroline arbeitet in (\d) m Abstand (ohne Abschirmung|hinter (\d) Bleiplatten?).* höchstens (\d+) µSv/);
      if (!m) return null;
      const R1 = Number(m[1]), d = Number(m[2]), n = m[4] ? Number(m[4]) : 0, D = Number(m[5]);
      const dl = R1 / (d * d) / 2 ** n, t = (D / dl) * 60;
      return { richtig: r2(t), toleranz: TOL, falsch: [[d === 1 ? NaN : (D / (R1 / d / 2 ** n)) * 60, "im Quadrat"], [n === 0 ? NaN : (D / (R1 / (d * d))) * 60, "Bleiplatten fehlen"], [D / dl, "in Stunden"], [d === 1 ? NaN : (D / (R1 / 2 ** n)) * 60, "in 1 m gerechnet"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K2: keine Probe — „${frage}“`) };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-dosis", "sec-schaeden", "sec-strahlenschutz", "sec-spaltung", "sec-kettenreaktion", "sec-kraftwerk", "sec-tschernobyl", "sec-fusion", "sec-fusionsforschung"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 9, brot: "2. Nutzen und Gefahren der Kernenergie",
    klasse: 9, einheit: "atombau-und-strahlung", einheitKarte: "1. Atombau und ionisierende Strahlung", praefix: "as",
    karten: [["physik/klasse-9/atombau-und-strahlung/index.html", "kernenergie.html", "2. Nutzen und Gefahren der Kernenergie"]],
    optional: ["sec-tschernobyl", "sec-fusionsforschung"], optionalKaesten: ["Tschernobyl", "Fusionsforschung"],
    nurOptional: /Tschernobyl|ITER|JET|NIF|Wendelstein|Gewinnfaktor|Tokamak|Stellarator/,
    formeln: ["E = Δm · c²", "D = E : m", "H = wR · D", "Dosis = Dosisleistung · Zeit", "5 % je Sievert", "Energiedosis und Äquivalenzdosis", "Früh- und Spätschäden",
      "Strahlenschutz", "Kernspaltung und Massendefekt", "Kettenreaktion", "Kraftwerk und Abfall", "Kernfusion"],
    groessen: [
      ["E", /Wie viel Energie E/],
      ["m", /Körper der Masse m/],
      ["D", /Energiedosis D/],
      ["Gy", /Gray \(Gy\)/],
      ["mJ", /Millijoule \(1 mJ/],
      ["mGy", /Milligray \(1 mGy/],
      ["wR", /Strahlungs-Wichtungsfaktor wR/],
      ["H", /Äquivalenzdosis H/],
      ["Sv", /Sievert \(Sv\)/],
      ["mSv", /Millisievert \(1 mSv/],
      ["µSv", /Mikrosievert \(1 µSv/],
      ["µSv/h", /Dosisleistung ist die Dosis je Stunde, etwa in µSv\/h/],
      ["d", /Abstand d/],
      ["u", /atomaren Masseneinheit u/],
      ["Δm", /Massendefekt Δm/],
      ["c", /Ist c die Lichtgeschwindigkeit/],
      ["w", /Wirksame Neutronen je Spaltung w/],
      ["Bq", /Bq/],
      ["MW", /Megawatt: 1 MW/],
      ["MJ", /Megajoule \(1 MJ/],
      ["Q", /Gewinnfaktor Q/],
    ],
  });
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["dosis", dosis], ["schaeden", schaeden], ["strahlenschutz", strahlenschutz], ["spaltung", spaltung],
  ["kettenreaktion", kettenreaktion], ["kraftwerk", kraftwerk], ["tschernobyl", tschernobyl], ["fusion", fusion],
  ["fusionsforschung", fusionsforschung], ["quizze", quizze], ["aufgaben", aufgaben],
], ".as-kurve, .as-achse, .as-pfeil, .as-seil, .as-hilfe, .as-spurlinie, .as-marke-linie", async (page) => {
  // Im Dunkeln auch die kräftige Kurve mit Blei, der rote Hinweis, wenn die Kettenreaktion abbricht, die Graphitenden und
  // die Explosion in Tschernobyl.
  await setzeRegler(page, "ss-blei", 2);
  await setzeRegler(page, "ks-w", 0); await setzeRegler(page, "ks-g", 2);
  await setzeRegler(page, "tc-s", 6);
});
