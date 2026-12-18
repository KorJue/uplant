// Fachliche Prüfung: Physik, Klasse 9, Spannung und Induktion, Thema 2 „Induktion und Elektromagnetismus“.
//
// Nachgerechnet wird mit eigenen Formeln, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. MAGNETFELD: Feldlinien = N · I : 50 A, Windungen, Pole aus der Stromrichtung auf den vorderen Windungen (rechte
//      Hand, als Kreuzprodukt gerechnet), Feldrichtung innen und außen, Kompassnadel.
//   2. INDUKTION: die Kurve U(t) gegen das Modell, Höchstwert 0,002 V · N · v, Abstand der Spitzen 0,1 m : v, gleiche Fläche
//      des Spannungsstoßes bei beiden Geschwindigkeiten (numerisch über die gezeichnete Kurve), Ort des Magneten auf der Skala.
//   3. TRANSFORMATOR: Windungen, U₂ = U₁ · N₂ : N₁, I₁ = I₂ · N₂ : N₁, gleiche Energie in 1 s auf beiden Seiten.
//   4. GENERATOR: Kurve U(t) = U_max · sin(2π · f · t), Breite der Spule von vorn 160 · |sin|, die markierte Seite links bei
//      positiver Spannung, T = 1 : f, Umdrehungen und Winkel.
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
const SEITE = "/physik/klasse-9/spannung-und-induktion/induktion.html";

// Eigenes Modell der Induktionsspannung: Höchstwert bei x = −a, Tiefstwert bei x = +a (Ort des Magneten zur Spulenmitte).
const A = 0.05, START = 0.3;
const uInd = (N, v, t) => { const u = (v * t - START) / A; return 0.002 * N * v * -u * Math.exp((1 - u * u) / 2); };

// ════════════════ 1. Magnetfeld ════════════════

async function magnetfeld(page) {
  for (const r of ["1", "-1"]) for (const [nw, iw] of [[100, 0.5], [200, 1], [300, 1.5], [400, 2], [400, 0], [100, 2]]) {
    await waehle(page, "mf-richtung", r);
    const N = await stelle(page, "mf-n", nw), I = await stelle(page, "mf-i", iw), wo = `Magnetfeld N = ${N}, I = ${I} A, ${r === "1" ? "vorwärts" : "umgekehrt"}`;
    const s = await page.evaluate(() => {
      const m = document.getElementById("mf-mount"), alle = (sel) => [...m.querySelectorAll(sel)];
      const pol = (x) => { const t = m.querySelector(`text[data-rolle="${x}"]`); return t && +t.getAttribute("x"); };
      const nadel = m.querySelector('[data-rolle="nadel-n"]'), kompass = m.querySelector('[data-rolle="kompass"]');
      return {
        linien: alle('[data-rolle="feldlinie"]').length, windungen: alle('line[data-rolle="windung"]').length,
        windungX: alle('line[data-rolle="windung"]').map((l) => (+l.getAttribute("x1") + +l.getAttribute("x2")) / 2),
        strom: alle('[data-rolle="strom-vorn"]').map((p) => +p.dataset.dy), innen: alle('[data-rolle="feld-innen"]').map((p) => +p.dataset.dx),
        aussen: alle('[data-rolle="feld-aussen"]').map((p) => +p.dataset.dx), polN: pol("pol-n"), polS: pol("pol-s"),
        nadel: nadel && [+nadel.dataset.dx, +nadel.dataset.dy], kompassX: kompass && +kompass.getAttribute("cx"),
      };
    });
    const NI = N * I;
    pruefe(s.linien === NI / 50, `${wo}: ${s.linien} Feldlinien statt N · I : 50 A = ${NI / 50}`);
    pruefe(s.windungen === N / 25, `${wo}: ${s.windungen} gezeichnete Windungen statt ${N / 25}`);
    const B = (x) => rolle(page, "#mf-bilanz", x);
    pruefe(trifft(await B("ni"), NI, 0) && trifft(await B("linien"), NI / 50, 0), `${wo}: die Bilanz nennt N · I = ${await B("ni")} und ${await B("linien")} Feldlinien`);
    if (I === 0) {
      pruefe(s.strom.length === 0 && s.polN === null && s.nadel[0] === 0 && s.nadel[1] === -1 && /keiner/.test(await B("nordpol")), `${wo}: ohne Strom Pole, Stromrichtung oder eine abgelenkte Kompassnadel`);
      continue;
    }
    // Rechte Hand als Kreuzprodukt: vordere Windung (z > 0, zum Betrachter), Strom längs y (physikalisch nach oben, also
    // gegen die Bildschirm-y-Richtung). m ~ r × dl mit r = (0, 0, 1) und dl = (0, −dy, 0) zeigt nach (dy, 0, 0): bei Strom
    // nach unten im Bild (dy > 0) liegt der Nordpol rechts.
    pruefe(s.strom.length === 3 && s.strom.every((d) => d === s.strom[0]), `${wo}: die Stromrichtung auf den Windungen ist nicht einheitlich`);
    const mx = s.strom[0];   // Vorzeichen der x-Komponente von r × dl
    const nordRechts = mx > 0, mitte = (Math.min(...s.windungX) + Math.max(...s.windungX)) / 2;
    pruefe(s.polN !== null && (s.polN > mitte) === nordRechts && (s.polS > mitte) === !nordRechts, `${wo}: der Nordpol steht auf der falschen Seite — aus der Stromrichtung folgt ${nordRechts ? "rechts" : "links"}`);
    pruefe((await B("nordpol")) === (nordRechts ? "rechts" : "links"), `${wo}: die Bilanz nennt den Nordpol „${await B("nordpol")}“`);
    // Innen vom Süd- zum Nordpol, außen zurück.
    pruefe(s.innen.length === NI / 50 && s.innen.every((d) => d === (nordRechts ? 1 : -1)), `${wo}: das Feld innen zeigt nicht zum Nordpol`);
    pruefe(s.aussen.every((d) => d === (nordRechts ? -1 : 1)) && s.aussen.length === NI / 50 - ((NI / 50) % 2), `${wo}: das Feld außen läuft nicht vom Nord- zum Südpol zurück`);
    // Der Kompass steht rechts der Spule auf der Achse: Dort zeigt das Feld vom Nordpol weg bzw. zum Südpol hin.
    pruefe(s.kompassX > mitte && s.nadel[1] === 0 && s.nadel[0] === (nordRechts ? 1 : -1), `${wo}: die Kompassnadel zeigt nicht in Feldrichtung`);
  }
  const bsp = await kasten(page, "sec-magnetfeld");
  pruefe(bsp.includes("200 · 1,5 = 300") && bsp.includes("600 · 0,5 = 300") && 200 * 1.5 === 600 * 0.5, "Magnetfeld: das Beispiel rechnet falsch");
}

// ════════════════ 2. Induktion ════════════════

async function induktion(page) {
  const flaeche = {};
  for (const v of ["0.5", "1"]) for (const nw of [200, 400, 800]) for (const tw of [0, 0.25, 0.45, 0.6, 0.75, 1.2]) {
    await waehle(page, "in-v", v);
    const N = await stelle(page, "in-n", nw), t = await stelle(page, "in-t", tw), V = Number(v), wo = `Induktion N = ${N}, v = ${V} m/s, t = ${t} s`;
    const x = V * t - START, U = uInd(N, V, t), umax = 0.002 * N * V;
    const B = (r) => rolle(page, "#in-bilanz", r);
    pruefe(trifft(await B("x"), x, 3) && trifft(await B("u"), U, 2) && trifft(await B("umax"), umax, 2) && trifft(await B("dt"), 0.1 / V, 2), `${wo}: die Bilanz stimmt nicht`);
    const D = await lies(page, '#in-mount g[data-diagramm="spannung"]'), w = welt(D);
    const k = pfad(D, w, "kurve");
    pruefe(k.length > 200 && k.every(([tt, uu]) => nahe(uu, uInd(N, V, tt), 0.01)), `${wo}: die Kurve folgt nicht dem Modell`);
    const [p] = pkt(D, w, "jetzt");
    pruefe(!!p && nahe(p[0], t, 0.003) && nahe(p[1], U, 0.01), `${wo}: der Punkt steht nicht bei (${t} | ${U.toFixed(3)})`);
    // Höchstwert und Tiefstwert der gezeichneten Kurve, und wie weit sie auseinanderliegen.
    const hoch = k.reduce((a, b) => (b[1] > a[1] ? b : a)), tief = k.reduce((a, b) => (b[1] < a[1] ? b : a));
    pruefe(nahe(hoch[1], umax, 0.012) && nahe(-tief[1], umax, 0.012) && nahe(tief[0] - hoch[0], 0.1 / V, 0.012), `${wo}: Höchstwert ${hoch[1].toFixed(3)} V, Abstand ${(tief[0] - hoch[0]).toFixed(3)} s statt ${umax} V und ${0.1 / V} s`);
    // Fläche des positiven Stoßes (Trapezregel über die gezeichnete Kurve): hängt von N ab, nicht von v.
    let F = 0;
    for (let i = 1; i < k.length; i++) F += Math.max(0, (k[i][1] + k[i - 1][1]) / 2) * (k[i][0] - k[i - 1][0]);
    flaeche[`${N}-${V}`] = F;
    // Der Magnet: Ort auf der Skala über der Bahn (data-wert-x der Marken), N-Hälfte vorn.
    const s = await page.evaluate(() => {
      const m = document.getElementById("in-mount");
      const marken = [...m.querySelectorAll('line[data-rolle="ort-skala"]')].map((l) => [+l.dataset.wertX, +l.getAttribute("x1")]);
      const g = m.querySelector('[data-rolle="magnet"]'), r = [...g.querySelectorAll("rect")].map((e) => [e.getAttribute("class"), +e.getAttribute("x"), +e.getAttribute("width")]);
      return { marken, r, anzeige: m.querySelector('[data-rolle="anzeige"]').textContent, windungen: m.querySelectorAll('line[data-rolle="windung"]').length };
    });
    const [m0, m1] = [s.marken[0], s.marken[s.marken.length - 1]], X = (px) => m0[0] + ((px - m0[1]) * (m1[0] - m0[0])) / (m1[1] - m0[1]);
    const nHaelfte = s.r.find((e) => e[0] === "si-magnet-n"), sHaelfte = s.r.find((e) => e[0] === "si-magnet-s");
    pruefe(!!nHaelfte && nahe(X(nHaelfte[1]), x, 0.002) && sHaelfte[1] < nHaelfte[1] && nahe(X(nHaelfte[1] + nHaelfte[2]) - X(sHaelfte[1]), 0.1, 0.002), `${wo}: der Magnet (10 cm, Nordpol vorn) steht nicht bei x = ${x.toFixed(3)} m`);
    pruefe(s.windungen === N / 50 && trifft(s.anzeige.replace(/ V$/, ""), U, 2), `${wo}: ${s.windungen} Windungen oder Anzeige „${s.anzeige}“`);
  }
  for (const N of [200, 400, 800]) {
    pruefe(nahe(flaeche[`${N}-0.5`] / flaeche[`${N}-1`], 1, 0.03), `Induktion N = ${N}: der Spannungsstoß hat bei 0,5 m/s die Fläche ${flaeche[`${N}-0.5`].toFixed(4)}, bei 1 m/s ${flaeche[`${N}-1`].toFixed(4)} — „doppelt so hoch, halb so lang“ verlangt dieselbe`);
    pruefe(nahe(flaeche[`${N}-1`] / flaeche["200-1"], N / 200, 0.03), `Induktion N = ${N}: die Fläche wächst nicht mit N`);
  }
  const bsp = await kasten(page, "sec-induktion");
  pruefe(bsp.includes("0,002 V · 400 · 0,5 = 0,4 V") && bsp.includes("2 · 0,4 V = 0,8 V") && bsp.includes("4 · 0,4 V = 1,6 V") && bsp.includes("0,1 s statt 0,2 s") && nahe(0.002 * 400 * 0.5, 0.4, 1e-12), "Induktion: das Beispiel rechnet falsch");
}

// ════════════════ 3. Transformator ════════════════

async function transformator(page) {
  for (const [n1w, n2w, u, i2w] of [[500, 250, "230", 1], [100, 2000, "230", 0.1], [1000, 50, "12", 2], [700, 50, "230", 0.1], [300, 300, "12", 1.5], [200, 1150, "230", 0.7]]) {
    await waehle(page, "tr-u1", u);
    const N1 = await stelle(page, "tr-n1", n1w), N2 = await stelle(page, "tr-n2", n2w), I2 = await stelle(page, "tr-i2", i2w), U1 = Number(u);
    const wo = `Transformator ${N1} : ${N2}, ${U1} V, I₂ = ${I2} A`;
    const U2 = (U1 * N2) / N1, I1 = (I2 * N2) / N1;
    const B = (r) => rolle(page, "#tr-bilanz", r);
    // Drei geltende Ziffern wie die Seite.
    const g3 = (x) => Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-12));
    pruefe(trifft(await B("u2"), U2, g3(U2)) && trifft(await B("i1"), I1, g3(I1)), `${wo}: U₂ = ${await B("u2")} V, I₁ = ${await B("i1")} A statt ${U2} V und ${I1} A`);
    const W1 = U1 * I1, W2 = U2 * I2;
    pruefe(nahe(W1, W2, 1e-9) && trifft(await B("w1"), W1, g3(W1)) && trifft(await B("w2"), W2, g3(W2)), `${wo}: die Energie in 1 s ist nicht auf beiden Seiten ${W1} J`);
    const s = await page.evaluate(() => ({ w1: document.querySelectorAll('#tr-mount [data-rolle="windung-1"]').length, w2: document.querySelectorAll('#tr-mount [data-rolle="windung-2"]').length,
      u2: document.querySelector('#tr-mount [data-rolle="u2-text"]').textContent, i1: document.querySelector('#tr-mount [data-rolle="i1-text"]').textContent }));
    pruefe(s.w1 === N1 / 50 && s.w2 === N2 / 50, `${wo}: ${s.w1} und ${s.w2} gezeichnete Windungen statt ${N1 / 50} und ${N2 / 50}`);
    pruefe(trifft(s.u2.replace(/^U₂ [=≈] | V$/g, ""), U2, g3(U2)) && trifft(s.i1.replace(/^I₁ [=≈] | A$/g, ""), I1, g3(I1)), `${wo}: die Beschriftung im Bild sagt „${s.u2}“ und „${s.i1}“`);
  }
  const bsp = await kasten(page, "sec-transformator");
  pruefe(bsp.includes("5 : 230 = 1 : 46") && bsp.includes("2300 : 46 = 50") && bsp.includes("2 A : 46 ≈ 0,043 A") && 230 / 5 === 46 && 2300 / 46 === 50 && nahe(2 / 46, 0.043, 0.0005), "Transformator: das Beispiel rechnet falsch");
}

// ════════════════ 4. Generator ════════════════

async function generator(page) {
  for (const f of ["10", "25", "50"]) for (const [nw, tw] of [[100, 0], [100, 10], [50, 2.5], [200, 42.5], [150, 77.5], [200, 100]]) {
    await waehle(page, "ge-f", f);
    const N = await stelle(page, "ge-n", nw), tms = await stelle(page, "ge-t", tw), F = Number(f), wo = `Generator f = ${F} Hz, N = ${N}, t = ${tms} ms`;
    const umax = 0.04 * N * F, phi = 2 * Math.PI * F * (tms / 1000), U = umax * Math.sin(phi), umdr = (F * tms) / 1000;
    const B = (r) => rolle(page, "#ge-bilanz", r);
    pruefe(trifft(await B("T"), 1000 / F, 0) && trifft(await B("umdr"), umdr, 4) && trifft(await B("winkel"), ((umdr % 1) + 1e-12) % 1 * 360, 1) && trifft(await B("umax"), umax, 0) && trifft(await B("u"), U, 1),
      `${wo}: die Bilanz stimmt nicht (T = ${1000 / F} ms, ${umdr} Umdrehungen, U_max = ${umax} V, U = ${U.toFixed(1)} V)`);
    const D = await lies(page, '#ge-mount g[data-diagramm="wechsel"]'), w = welt(D);
    const k = pfad(D, w, "kurve");
    pruefe(k.length > 300 && k.every(([tt, uu]) => nahe(uu, umax * Math.sin((2 * Math.PI * F * tt) / 1000), 3)), `${wo}: die Kurve ist nicht U_max · sin(2π · f · t)`);
    const [p] = pkt(D, w, "jetzt");
    pruefe(!!p && nahe(p[0], tms, 0.3) && nahe(p[1], U, 3), `${wo}: der Punkt steht nicht bei (${tms} | ${U.toFixed(1)})`);
    const s = await page.evaluate(() => {
      const m = document.getElementById("ge-mount"), sch = m.querySelector('[data-rolle="schleife"]'), a = m.querySelector('[data-rolle="seite-a"]');
      const xs = (sch.getAttribute("d").match(/-?\d+(\.\d+)?/g) || []).map(Number).filter((_, i) => i % 2 === 0);
      return { breite: Math.max(...xs) - Math.min(...xs), mitte: (Math.max(...xs) + Math.min(...xs)) / 2, ax: +a.getAttribute("cx") };
    });
    pruefe(nahe(s.breite, 160 * Math.abs(Math.sin(phi)), 0.05) && nahe(s.mitte, 300, 0.05), `${wo}: die Spule ist von vorn ${s.breite.toFixed(2)} statt ${(160 * Math.abs(Math.sin(phi))).toFixed(2)} Bildpunkte breit`);
    // Positive Spannung, wenn die markierte Seite links der Drehachse ist (feste Zuordnung der Seite zur Polung).
    pruefe(Math.abs(U) < 1e-6 * umax + 1e-9 ? nahe(s.ax, 300, 0.05) : (s.ax < 300) === (U > 0), `${wo}: die markierte Seite steht bei positiver Spannung nicht links`);
  }
  const bsp = await kasten(page, "sec-generator");
  pruefe(bsp.includes("T = 1 : 50 Hz = 0,02 s = 20 ms") && bsp.includes("100-mal") && bsp.includes("0,04 V · 100 · 50 = 200 V") && nahe(0.04 * 100 * 50, 200, 1e-9), "Generator: das Beispiel rechnet falsch");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 4, {
    "quiz-magnetfeld": (o) => z(o.replace(/ A$/, "")) === (300 * 2) / 600,
    "quiz-induktion": (o) => /^Keine Spannung/.test(o),
    "quiz-transformator": (o) => z(o.replace(/ V$/, "")) === (230 * 60) / 1200,
    "quiz-generator": (o) => o === "20 ms",
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 159/200 (n ≈ 417), E2 141/200 (n ≈ 267), M1 10/200 (n ≈ 10), M2 62/200 (n ≈ 65), S1 41/200 (n ≈ 41),
// S2 193/200 (n ≈ 2776), K1 102/200 (n ≈ 129), K2 129/200 (n ≈ 209). M1 hat zehn Drehzahlen mit glatter Periodendauer.
const RUNDEN = 20;
const SCHRANKE = [16, 15, 5, 11, 10, 18, 13, 14];
const TOL = 0.0051;

async function aufgaben(page) {
  const auf = [
    ["E1 gleich starkes Feld", (f) => {
      const m = f.match(/Eine Spule mit (\d+) Windungen führt ([\d,]+) A\. Eine gleich lange Spule ohne Eisenkern hat (\d+) Windungen/);
      if (!m) return null;
      const na = Number(m[1]), ia = z(m[2]), nb = Number(m[3]);
      return { richtig: r2((na * ia) / nb), toleranz: TOL, falsch: [[(nb * ia) / na, "Umgekehrt"], [ia, "Mit derselben Stromstärke"], [na * ia, "Das ist N · I"]] };
    }],
    ["E2 Spannung am Transformator", (f) => {
      const m = f.match(/hat (\d+) Windungen auf der Primärspule und (\d+) auf der Sekundärspule\. An der Primärspule liegen (\d+) V/);
      if (!m) return null;
      const n1 = Number(m[1]), n2 = Number(m[2]), u1 = Number(m[3]);
      return { richtig: r2((u1 * n2) / n1), toleranz: TOL, falsch: [[(u1 * n1) / n2, "umgedreht"], [u1, "ändert die Spannung"], [n2 / n1, "nur das Verhältnis"]] };
    }],
    ["M1 Frequenz und Periodendauer", (f) => {
      const m = f.match(/dreht sich (\d+)-mal in einer Minute/);
      if (!m) return null;
      const n = Number(m[1]), fr = n / 60;
      return { felder: [fr, 1000 / fr], toleranz: TOL, falschFelder: [[0, n, "Umdrehungen in einer Minute"], [0, n / 3600, "nicht 3600 s"], [0, 60 / n, "Zeit für eine Umdrehung"], [1, 1 / fr, "T in Sekunden"], [1, 1000 / n, "Umdrehungen je Minute"], [1, fr, "nicht dasselbe"]] };
    }],
    ["M2 Richtungswechsel", (f) => {
      const m = f.match(/Periodendauer T = (\d+) ms\. Wie oft wechselt sie in ([\d,]+) s die Richtung/);
      if (!m) return null;
      const T = Number(m[1]) / 1000, t = z(m[2]), fr = 1 / T;
      return { richtig: Math.round(2 * fr * t), toleranz: 0.01, falsch: [[fr * t, "Zahl der Perioden"], [(2 * t) / (T * 1000), "Einheiten"], [(fr * t) / 2, "Halbiert statt verdoppelt"]] };
    }],
    ["S1 Windungszahl", (f) => {
      const m = f.match(/aus der Netzspannung 230 V die (\d+) V für .* Primärspule hat (\d+) Windungen/);
      if (!m) return null;
      const u2 = Number(m[1]), n1 = Number(m[2]), n2 = (n1 * u2) / 230;
      pruefe(nahe(n2, Math.round(n2), 1e-9), `S1: ${n2} ist keine ganze Windungszahl`);
      return { richtig: n2, toleranz: 0.01, falsch: [[(n1 * 230) / u2, "umgedreht"], [n1 * u2, "Primärspannung teilen"], [n1, "gleich vielen Windungen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Induktionsspannung", (f) => {
      const m = f.match(/läuft mit ([\d,]+) m\/s durch eine Spule mit (\d+) Windungen; das Messgerät zeigt höchstens ([\d,]+) V\. .* mit ([\d,]+) m\/s durch eine gleich lange Spule mit (\d+) Windungen/);
      if (!m) return null;
      const v1 = z(m[1]), n1 = Number(m[2]), u1 = z(m[3]), v2 = z(m[4]), n2 = Number(m[5]);
      return { richtig: r2((u1 * n2 * v2) / (n1 * v1)), toleranz: TOL, falsch: [[(u1 * n2) / n1, "Geschwindigkeit ist auch anders"], [(u1 * v2) / v1, "Windungszahl ist auch anders"], [(u1 * n2 * v1) / (n1 * v2), "Schneller heißt nicht kleiner"], [(u1 * n1 * v1) / (n2 * v2), "Beide Verhältnisse"]] };
    }],
    ["K1 Generator und Transformator", (f) => {
      const m = f.match(/Spule mit (\d+) Windungen, die sich (\d+)-mal in der Sekunde dreht.* Transformator mit (\d+) Windungen primär und (\d+) sekundär/);
      if (!m) return null;
      const n = Number(m[1]), fr = Number(m[2]), n1 = Number(m[3]), n2 = Number(m[4]), ug = 0.04 * n * fr, u2 = (ug * n2) / n1;
      return { felder: [ug, u2], toleranz: TOL, falschFelder: [[0, 0.04 * n, "Die Frequenz fehlt"], [0, (0.04 * n) / fr, "nicht durch f teilen"], [0, 0.04 * fr, "Die Windungszahl fehlt"], [1, ug, "Spannung des Generators"], [1, (ug * n1) / n2, "umgedreht"], [1, (0.04 * n * n2) / n1, "Frequenz schon beim Generator"]] };
    }],
    ["K2 Stromstärke und Energie", (f) => {
      const m = f.match(/hängt an 230 V; in seiner Primärspule fließen ([\d,]+) A\. Er setzt die Spannung auf ([\d,]+) V herab\. .* in (\d+) min/);
      if (!m) return null;
      const i1 = z(m[1]), u2 = z(m[2]), min = Number(m[3]), i2 = (230 * i1) / u2, w = (230 * i1 * min * 60) / 1000;
      return { felder: [i2, w], toleranz: TOL, falschFelder: [[0, (i1 * u2) / 230, "Umgekehrt"], [0, i1, "bleibt nicht gleich"], [1, w / 60, "in Sekunden"], [1, w * 1000, "in J"], [1, (u2 * i1 * min * 60) / 1000, "Mit U₂ musst du I₂ nehmen"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-magnetfeld", "sec-induktion", "sec-transformator", "sec-generator"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 4, brot: "2. Induktion und Elektromagnetismus",
    klasse: 9, einheit: "spannung-und-induktion", einheitKarte: "2. Spannung und Induktion", praefix: "si",
    karten: [["physik/klasse-9/spannung-und-induktion/index.html", "induktion.html", "2. Induktion und Elektromagnetismus"]],
    formeln: ["Stärke des Feldes ~ N · I", "U1 · I1 = U2 · I2", "Elektromagnet", "Induktion", "Transformator", "Elektromotor, Generator und Wechselspannung", "1 Hz = 1 je Sekunde"],
    groessen: [
      ["N", /Zahl der Windungen heißt N/], ["v", /Geschwindigkeit v/], ["Umax", /Höchstwert, ist dort Umax/], ["N1", /\(N1 Windungen\)/],
      ["N2", /\(N2 Windungen\)/], ["U1", /Wechselspannung U1/], ["U2", /die Spannung U2/], ["I2", /Strom I2/], ["I1", /I1 ist der Strom/],
      ["f", /Frequenz f/], ["Hz", /Hertz \(Hz\)/], ["T", /Periodendauer T/],
    ],
  });
  // Kein Vorgriff auf die Mathematik der Klasse 10 und keinen auf den Stromkreis.
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft]").forEach((x) => x.remove()); return k.textContent; });
  pruefe(!/Sinus|sin\s*\(|Kosinus|Widerstand|Ohm/.test(t), "Gerüst: die Seite nennt den Sinus oder greift auf den Stromkreis vor");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["magnetfeld", magnetfeld], ["induktion", induktion], ["transformator", transformator], ["generator", generator],
  ["quizze", quizze], ["aufgaben", aufgaben],
], ".si-kurve, .si-achse, .si-pfeil, .si-seil, .si-hilfe, .si-feld, .si-windung", async (page) => {
  // Im Dunkeln mit Strom (Feldlinien, Pole) und einem Magneten in der Spule.
  await setzeRegler(page, "mf-i", 1.5);
  await setzeRegler(page, "in-t", 0.6);
});
