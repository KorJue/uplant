// Fachliche Prüfung: Physik, Klasse 9, Atombau und ionisierende Strahlung, Thema 2 „Nutzen und Gefahren der Kernenergie“.
//
// Nachgerechnet wird mit eigenen Formeln und eigenen Atommassen, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. STRAHLENSCHUTZ: Dosisleistung 40 µSv/h · (1 m : d)² · (½)^Bleiplatten, Dosis über die Zeit, Kurven und Punkt im
//      Diagramm, Abstand und Bleiplatten in der Szene, Anteil an 2100 µSv.
//   2. FUSION: Massen vorher und nachher aus eigenen Atommassen, Säulen auf der gestauchten Achse, Massendefekt, E = Δm · c²
//      in wissenschaftlicher Schreibweise, Vergleich mit Benzin.
//   3. SPALTUNG: Zahl der Spaltungen je Generation w^g, gezeichnete Kreise und Neutronen, Summe, Erhaltung in der Gleichung.
//   4. KRAFTWERK: Aktivität 1.000.000 Bq · (½)^k, Punkte im Diagramm, Zeit k · T.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-9/atombau-und-strahlung/kernenergie.html";

// Eigene Atommassen in u (Nuklidtabelle) und Konstanten.
const M = { H1: 1.00782503, H2: 2.01410178, H3: 3.01604928, He3: 3.01602932, He4: 4.00260325, n: 1.00866492 };
const C = 299792458, C_RUND = 3e8, BENZIN = 4.3e7;
// Eine Zahl in wissenschaftlicher Schreibweise lesen: „6,41 · 10−6“ (innerText von 6,41 · 10<sup>−6</sup>).
const wiss = (s) => { const m = String(s).replace(/\s/g, "").match(/^(−?[\d,]+)·10(−?\d+)$/); return m ? z(m[1]) * 10 ** z(m[2]) : NaN; };

// ════════════════ 1. Strahlenschutz ════════════════

async function strahlenschutz(page) {
  for (const [dw, tw, bw] of [[1, 30, 0], [2, 30, 1], [0.5, 5, 0], [4, 120, 4], [3, 45, 2], [1.5, 60, 3]]) {
    const d = await setzeRegler(page, "ss-d", dw), t = await setzeRegler(page, "ss-t", tw), b = await setzeRegler(page, "ss-blei", bw), wo = `Strahlenschutz d = ${d} m, ${t} min, ${b} Platten`;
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

// ════════════════ 2. Kernfusion ════════════════

async function fusion(page) {
  const REAKT = { sonne: [[M.H1, M.H1, M.H1, M.H1], [M.He4]], reaktor: [[M.H2, M.H3], [M.He4, M.n]] };
  for (const art of ["sonne", "reaktor"]) for (const mw of [1, 7, 20]) {
    await waehle(page, "fu-art", art);
    const m = await setzeRegler(page, "fu-m", mw), wo = `Fusion ${art}, ${m} g`;
    const vor = REAKT[art][0].reduce((a, b) => a + b, 0), nach = REAKT[art][1].reduce((a, b) => a + b, 0), dm = vor - nach, anteil = dm / vor;
    const dmKg = (m / 1000) * anteil, E = dmKg * C_RUND ** 2;
    const B = (r) => rolle(page, "#fu-bilanz", r);
    // Sechs Stellen wie die Seite; die eigenen Massen sind genauer, deshalb 2 · 10⁻⁶ Spiel.
    pruefe(nahe(z(await B("vor")), vor, 2e-6) && nahe(z(await B("nach")), nach, 2e-6) && nahe(z(await B("dm")), dm, 2e-6), `${wo}: Massen oder Massendefekt in der Bilanz stimmen nicht`);
    pruefe(nahe(z(await B("prozent")), anteil * 100, 0.0006), `${wo}: der Anteil ist nicht ${(anteil * 100).toFixed(4)} %`);
    const dmB = wiss(await page.evaluate(() => document.querySelector('#fu-bilanz [data-rolle="dmkg"]').innerText)), EB = wiss(await page.evaluate(() => document.querySelector('#fu-bilanz [data-rolle="energie"]').innerText));
    pruefe(nahe(dmB / dmKg, 1, 0.006) && nahe(EB / E, 1, 0.006), `${wo}: Δm = ${dmB} kg oder E = ${EB} J statt ${dmKg.toExponential(3)} kg und ${E.toExponential(3)} J`);
    // Mit der genauen Lichtgeschwindigkeit wären es 0,1 % weniger — die Rundung auf 3 · 10⁸ m/s sagt die Seite dazu.
    pruefe(nahe(E / (dmKg * C * C), 1.0014, 0.0005), `${wo}: die Rundung von c ist nicht die angegebene`);
    const benzin = Number((await page.evaluate(() => document.getElementById("fu-bilanz").innerText)).match(/so viel wie ([\d.]+) kg Benzin/)[1].replace(/\./g, ""));
    // Die Seite rechnet mit Atommassen auf sechs Stellen, diese Prüfung genauer: 0,02 % Spiel.
    pruefe(nahe(benzin, E / BENZIN, Math.max(0.51, (E / BENZIN) * 2e-4)), `${wo}: ${benzin} kg Benzin statt ${(E / BENZIN).toFixed(0)}`);
    const D = await lies(page, '#fu-mount g[data-diagramm="massen"]');
    const g = [...D.gitter].sort((a, b) => a.wert - b.wert), Y = (py) => g[0].wert + ((g[0].y - py) * (g[g.length - 1].wert - g[0].wert)) / (g[0].y - g[g.length - 1].y);
    const sv = D.rects.find((r) => r.rolle === "vorher"), sn = D.rects.find((r) => r.rolle === "nachher"), md = D.rects.find((r) => r.rolle === "massendefekt");
    pruefe(!!sv && !!sn && nahe(Y(sv.y), vor, 2e-5) && nahe(Y(sn.y), nach, 2e-5) && nahe(Y(sv.y + sv.h), g[0].wert, 1e-6), `${wo}: die Säulen zeigen nicht ${vor.toFixed(6)} u und ${nach.toFixed(6)} u über dem Achsenanfang`);
    pruefe(!!md && nahe(Y(md.y), vor, 2e-5) && nahe(Y(md.y + md.h), nach, 2e-5), `${wo}: das Rechteck des Massendefekts reicht nicht von „nachher“ bis „vorher“`);
    const yName = await page.evaluate(() => [...document.querySelectorAll('#fu-mount g[data-diagramm="massen"] text')].map((t) => t.textContent).join(" | "));
    pruefe(/Achse beginnt bei/.test(yName), `${wo}: die gestauchte Achse sagt nicht, wo sie beginnt`);
  }
  const bsp = await kasten(page, "sec-fusion");
  const a1 = (4 * M.H1 - M.He4) / (4 * M.H1);
  pruefe(bsp.includes("0,712 %") && nahe(a1 * 100, 0.712, 0.0005) && bsp.includes("6,41 · 10") && nahe(7.12e-6 * 9e16, 6.408e11, 1e7) && bsp.includes("14.900 kg") && nahe(6.408e11 / BENZIN, 14900, 30), "Fusion: das Beispiel rechnet falsch");
}

// ════════════════ 3. Kernspaltung ════════════════

async function spaltung(page) {
  for (let w = 0; w <= 3; w++) for (const gw of [0, 1, 3, 4]) {
    const ww = await setzeRegler(page, "ks-w", w), g = await setzeRegler(page, "ks-g", gw), wo = `Kettenreaktion w = ${ww}, g = ${g}`;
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
  // Die Gleichung: Massenzahlen und Ladungen.
  const bil = await page.evaluate(() => document.getElementById("ks-bilanz").innerText);
  pruefe(bil.includes("235 + 1 = 141 + 92 + 3 · 1") && 235 + 1 === 141 + 92 + 3 && 92 === 56 + 36, "Spaltung: die Gleichung in der Bilanz geht nicht auf");
  const bsp = await kasten(page, "sec-spaltung");
  const vor = 235.0439 + 1.0087, nach = 140.9144 + 91.9262 + 3 * 1.0087;
  pruefe(bsp.includes("236,0526 u") && bsp.includes("235,8667 u") && bsp.includes("Δm = 0,1859 u") && nahe(vor - nach, 0.1859, 1e-9) && bsp.includes("0,0788 %") && nahe((100 * 0.1859) / 236.0526, 0.0788, 0.00005), "Spaltung: das Beispiel rechnet falsch (Massen)");
  pruefe(bsp.includes("7,09 · 10") && nahe(7.88e-7 * 9e16, 7.09e10, 1e8) && bsp.includes("1650 kg Benzin") && nahe(7.09e10 / BENZIN, 1650, 5), "Spaltung: das Beispiel rechnet falsch (Energie)");
}

// ════════════════ 4. Kraftwerk und Abfall ════════════════

async function kraftwerk(page) {
  const T = { iod: [8, "d"], strontium: [28.8, "a"], caesium: [30, "a"], plutonium: [24110, "a"] };
  for (const nu of Object.keys(T)) for (const kw of [0, 3, 7, 10]) {
    await waehle(page, "kw-nuklid", nu);
    const k = await setzeRegler(page, "kw-k", kw), wo = `Abfall ${nu}, k = ${k}`;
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

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 4, {
    "quiz-strahlenschutz": (o) => o === "Sie sinkt auf ein Neuntel",
    "quiz-fusion": (o) => /Massendefekt/.test(o),
    "quiz-spaltung": (o) => o === "Genau eines",
    "quiz-kraftwerk": (o) => z(o.replace(/ a$/, "")) === 2 * 24110,
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 83/200 (n ≈ 94), E2 7/200 (n ≈ 7), M1 83/200 (n ≈ 94), M2 7/200 (n ≈ 7), S1 36/200 (n ≈ 36), S2 9/200 (n ≈ 9),
// K1 93/200 (n ≈ 111), K2 83/200 (n ≈ 94). Wenige Fälle bei E2 und M2: echte Spaltungen und Fusionen mit echten Massen.
const RUNDEN = 20;
const SCHRANKE = [12, 3, 12, 3, 9, 4, 13, 12];
const TOL = 0.0051;
const MASSE = { Deuterium: 2.014102, Tritium: 3.016049, "Helium-3": 3.016029, "Helium-4": 4.002602, Neutron: 1.008665, "Wasserstoff-1": 1.007825, "Lithium-7": 7.016003 };
const SPALT = { Barium: 56, Krypton: 36, Xenon: 54, Strontium: 38, Cäsium: 55, Rubidium: 37, Tellur: 52, Zirconium: 40, Iod: 53, Yttrium: 39 };

async function aufgaben(page) {
  const auf = [
    ["E1 Dosis", (f) => {
      const m = f.match(/beträgt die Dosisleistung (\d+) µSv\/h\. Thomas arbeitet dort (\d+) min/);
      if (!m) return null;
      const R = Number(m[1]), t = Number(m[2]);
      return { richtig: r2((R * t) / 60), toleranz: TOL, falsch: [[R * t, "in Stunden umgerechnet"], [(R * 60) / t, "nicht teilen"], [R, "Das ist die Dosisleistung"]] };
    }],
    ["E2 Bruchstück", (f) => {
      const m = f.match(/spaltet sich in (\S+)-(\d+), ein zweites Bruchstück und (\d) Neutronen/);
      if (!m) return null;
      const A1 = Number(m[2]), k = Number(m[3]);
      pruefe(SPALT[m[1]] !== undefined && SPALT[m[1]] > 40 && 92 - SPALT[m[1]] > 30, `E2: ${m[1]} ist kein plausibles schweres Bruchstück`);
      return { richtig: 236 - A1 - k, toleranz: 0.01, falsch: [[235 - A1 - k, "eingefangene Neutron fehlt"], [236 - A1, "freigesetzten Neutronen fehlen"], [236 - A1 - 1, "nicht eines"]] };
    }],
    ["M1 Abstandsgesetz", (f) => {
      const m = f.match(/In ([\d,]+) m Abstand .* beträgt die Dosisleistung (\d+) µSv\/h\. Wie groß ist sie in ([\d,]+) m Abstand/);
      if (!m) return null;
      const d1 = z(m[1]), R1 = Number(m[2]), d2 = z(m[3]);
      return { richtig: r2(R1 * (d1 / d2) ** 2), toleranz: TOL, falsch: [[(R1 * d1) / d2, "Linear gerechnet"], [R1 * (d2 / d1) ** 2, "Umgekehrt"], [d1 === 1 ? NaN : R1 / (d2 * d2), "Bezogen auf 1 m"]] };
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

const ABSCHNITTE = ["sec-strahlenschutz", "sec-fusion", "sec-spaltung", "sec-kraftwerk"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 4, brot: "2. Nutzen und Gefahren der Kernenergie",
    klasse: 9, einheit: "atombau-und-strahlung", einheitKarte: "1. Atombau und ionisierende Strahlung", praefix: "as",
    karten: [["physik/klasse-9/atombau-und-strahlung/index.html", "kernenergie.html", "2. Nutzen und Gefahren der Kernenergie"]],
    formeln: ["E = Δm · c²", "Dosis = Dosisleistung · Zeit", "Dosis und Strahlenschutz", "Kernfusion und Massendefekt", "Kernspaltung und Kettenreaktion", "Kraftwerk und Abfall"],
    groessen: [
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
    ],
  });
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["strahlenschutz", strahlenschutz], ["fusion", fusion], ["spaltung", spaltung], ["kraftwerk", kraftwerk],
  ["quizze", quizze], ["aufgaben", aufgaben],
], ".as-kurve, .as-achse, .as-pfeil, .as-seil, .as-hilfe", async (page) => {
  // Im Dunkeln auch die kräftige Kurve mit Blei und der rote Hinweis, wenn die Kettenreaktion abbricht.
  await setzeRegler(page, "ss-blei", 2);
  await setzeRegler(page, "ks-w", 0); await setzeRegler(page, "ks-g", 2);
});
