// Fachliche Prüfung: Physik, Klasse 10, Energiebilanzen und Wirkungsgrade, Thema 1 „Speicherung und Umwandlung von Energie“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. MECHANISCH: Der Weg ist die gezeichnete Dreiecksfläche, die Energie das gezeichnete Rechteck; beide gegen eine Bewegung in
//      kleinen Zeitschritten und gegen die Energie aus Impuls und Geschwindigkeit.
//   2. KONTEN: Die Bahn wird aus dem Bild gelesen und ausgemessen (Höhe, Länge der Schiene). Aus den abgelesenen Zahlen folgen alle
//      Konten; ihre Summe ist an jeder Stelle gleich, und der Wagen fährt nie weiter, als die Energielinie über der Schiene liegt.
//   3. SPANNENERGIE: die Dreiecksfläche im Kraft-Weg-Diagramm, die größte Höhe durch Halbieren aus der Bilanz.
//   4. SPEICHER: jede Stelle auf der Zehnerleiter gegen eine eigene Tabelle; Höhe, Geschwindigkeit und Wasser rückwärts gerechnet.
//   5. VERBRAUCH: jedes Band ist so breit wie seine Energie, und auf jeder Stufe sind nutzbare und entwertete Energie zusammen gleich.
//   6. STABHOCHSPRUNG (optional): Konten jeder Phase, Höhe des Schwerpunkts.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, umrissFlaeche, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/energiebilanzen/energieformen.html";
const g0 = 9.81, JOULE_JE_KWH = 1000 * 3600;

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 400)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
// Eine Größe aus ihrer Bilanz: der Wert, bei dem f null wird — durch Halbieren, ohne die umgestellten Formeln der Seite.
function halbiere(f, u, o) { for (let i = 0; i < 90; i++) { const m = (u + o) / 2; if (f(m) > 0) o = m; else u = m; } return (u + o) / 2; }
const bewegung = (m, v) => (m * v * v) / 2;
const tempo = (E, m) => halbiere((v) => bewegung(m, v) - E, 0, 1e5);
// Eine Skala aus den Strichen einer Zeichnung: Bildpunkte → Wert (attr: data-hoehe, data-bahn, data-leiter …; achse: x1 oder y1).
async function skala(page, sel, attr, achse) {
  const l = await page.evaluate(([s, a, b]) => [...document.querySelectorAll(`${s} line[${a}]`)].map((e) => [Number(e.getAttribute(a)), Number(e.getAttribute(b))]), [sel, attr, achse]);
  const [a, b] = [l[0], l[l.length - 1]], je = (b[1] - a[1]) / (b[0] - a[0]);
  pruefe(l.length > 3 && l.every(([w, p]) => nahe(p, a[1] + (w - a[0]) * je, 0.02)), `${sel}: die Striche von ${attr} stehen nicht in gleichen Abständen`);
  return { je, wert: (p) => a[0] + (p - a[1]) / je };
}
// Die Energiekonten: { art: { wert, hoehe, fuss, rahmen } } in Bildpunkten, dazu der Maßstab aus den Rahmen (alle gleich hoch = voll).
async function konten(page, sel) {
  return page.evaluate((s) => {
    const n = (e, a) => Number(e.getAttribute(a)), rahmen = [...document.querySelectorAll(`${s} rect[data-rolle="rahmen"]`)], o = {};
    [...document.querySelectorAll(`${s} rect[data-konto]`)].forEach((e, i) => { o[e.dataset.konto] = { wert: Number(e.dataset.wert), hoehe: n(e, "height"), fuss: n(e, "y") + n(e, "height"), oben: n(e, "y"), rahmen: n(rahmen[i], "height"), rahmenOben: n(rahmen[i], "y") }; });
    return o;
  }, sel);
}
function pruefeKonten(k, soll, voll, wo) {
  const arten = Object.keys(soll);
  pruefe(JSON.stringify(Object.keys(k)) === JSON.stringify(arten), `${wo}: die Konten sind ${Object.keys(k).join(", ")}`);
  const px = k[arten[0]].rahmen / voll;
  for (const a of arten) {
    pruefe(nahe(k[a].wert, soll[a], 1e-6 * Math.max(1, voll)), `${wo}: Konto ${a} steht auf ${k[a].wert} statt ${soll[a].toFixed(4)}`);
    pruefe(nahe(k[a].hoehe, soll[a] * px, 0.03) && nahe(k[a].rahmen, k[arten[0]].rahmen, 0.02) && nahe(k[a].fuss, k[arten[0]].fuss, 0.02), `${wo}: die Säule von ${a} ist ${k[a].hoehe.toFixed(2)} hoch, zu ${soll[a].toFixed(3)} gehören ${(soll[a] * px).toFixed(2)}`);
  }
  pruefe(nahe(arten.reduce((s, a) => s + k[a].hoehe, 0), k[arten[0]].rahmen, 0.06), `${wo}: alle Säulen zusammen füllen den Rahmen nicht genau`);
}

// ════════════════ 1. Lage- und Bewegungsenergie ════════════════

async function mechanisch(page) {
  for (const [m, K, t] of [[2, 6, 1.5], [1, 8, 3], [1, 8, 2.5], [4, 2, 3], [4, 8, 2], [3, 5, 0.7], [3, 7, 2.9], [2, 2, 0]]) {
    await stelle(page, "me-m", m); await stelle(page, "me-f", K); await stelle(page, "me-t", t);
    const wo = `Bewegung ${m} kg, ${K} N, ${t} s`;
    // Eigene Rechnung: in 20.000 kleinen Zeitschritten schieben, mit dem Tempo in der Mitte jedes Schritts.
    let v = 0, s = 0; const n = 20000, dt = t / n;
    for (let i = 0; i < n; i++) { const neu = v + (K / m) * dt; s += ((v + neu) / 2) * dt; v = neu; }
    const E = bewegung(m, v);
    pruefe(nahe(E, K * s, 1e-6 * Math.max(1, E)), `${wo}: eigene Rechnung geht nicht auf`);
    const bahn = await skala(page, "#me-mount", "data-bahn", "x1"), r = await rollen(page, "#me-mount");
    pruefe(nahe(bahn.wert(r.wagen[0]["data-x"]), s, 0.002) && nahe(r.wagen[0].x + r.wagen[0].width, r.wagen[0]["data-x"], 0.02), `${wo}: der Wagen steht bei ${bahn.wert(r.wagen[0]["data-x"]).toFixed(2)} m statt ${s.toFixed(2)} m`);
    if (r.kraft) pruefe(nahe(r.kraft[0].x2 - r.kraft[0].x1, 5 * K, 0.02) && r.kraft[0].x1 >= r.wagen[0]["data-x"], `${wo}: der Kraftpfeil ist ${(r.kraft[0].x2 - r.kraft[0].x1).toFixed(1)} lang`);
    else pruefe(s > 33, `${wo}: der Kraftpfeil fehlt`);
    const vt = await lies(page, '#me-mount [data-diagramm="vt"]'), w1 = welt(vt), weg = umrissFlaeche(pfad(vt, w1, "weg")).flaeche;
    const fs = await lies(page, '#me-mount [data-diagramm="fs"]'), w2 = welt(fs), arbeit = umrissFlaeche(pfad(fs, w2, "arbeit")).flaeche;
    pruefe(nahe(weg || 0, s, 0.03) && nahe(arbeit || 0, E, 0.06), `${wo}: die Flächen sind ${weg} m und ${arbeit} J statt ${s.toFixed(3)} m und ${E.toFixed(2)} J`);
    pruefe(nahe(r.weg[0]["data-wert"] ?? NaN, s, 1e-6) && nahe(r.arbeit[0]["data-wert"] ?? NaN, E, 1e-5), `${wo}: an den Flächen stehen ${r.weg[0]["data-wert"]} und ${r.arbeit[0]["data-wert"]}`);
    const [p] = pkt(vt, w1, "jetzt"), linie = pfad(vt, w1, "tempo");
    pruefe(nahe(p[0], t, 0.01) && nahe(p[1], v, 0.03) && nahe(linie[0][0], 0, 0.01) && nahe(linie[0][1], 0, 0.02) && nahe(linie[1][1], v, 0.03), `${wo}: der Punkt im Diagramm steht bei ${p.map((q) => q.toFixed(2)).join(" / ")}`);
    const b = await textVon(page, "#me-bilanz"), tx = await textVon(page, "#me-text");
    enthaelt(b, `${de(K / m, 3)} m/s²`, wo); enthaelt(b, `${de(v, 3)} m/s; Weg`, wo); enthaelt(b, `${de(s, 3)} m`, wo);
    const energien = [...b.matchAll(/ ([\d.,]+) J/g)].map((q) => z(q[1]));
    pruefe(energien.length === 2 && energien.every((q) => nahe(q, E, 0.0051)), `${wo}: in der Bilanz stehen ${energien.join(" J und ")} J statt ${de(E)} J`);
    if (t === 0) enthaelt(tx, "Der Wagen steht noch", wo);
    else if (t <= 1.5) { enthaelt(tx, `Nach der doppelten Zeit, ${de(2 * t, 1)} s`, wo); enthaelt(tx, "viermal so weit", wo); enthaelt(tx, "vierfache Energie", wo); }
    else { enthaelt(tx, `Nach der halben Zeit, ${de(t / 2)} s`, wo); enthaelt(tx, "erst ein Viertel dieser Energie", wo); }
  }
}

// ════════════════ 2. Energiekonten ════════════════

async function achterbahn(page) {
  const faelle = [
    [18, 100, 500, [0, 7, 30, 40, 55, 70, 88, 100, 120]], [20, 400, 500, [20, 60, 120]], [10, 0, 500, [10, 50, 120]], [14, 0, 1000, [40, 70, 120]],
    [20, 400, 1000, [40, 70, 100, 120]], [12, 50, 1000, [33, 120]], [16, 250, 500, [45, 120]],
  ];
  for (const [h0, FR, m, orte] of faelle) {
    await stelle(page, "ko-h", h0); await stelle(page, "ko-r", FR); await waehle(page, "ko-m", m);
    for (const ort of orte) {
      const x = await setzeRegler(page, "ko-x", ort), wo = `Achterbahn ${h0} m, ${FR} N, ${m} kg, Ort ${ort} (${x})`;
      const roh = await lies(page, '#ko-mount [data-diagramm="bahn"]'), w = welt(roh), bahn = pfad(roh, w, "schiene"), linie = pfad(roh, w, "energielinie");
      // Die Bahn, aus dem Bild gelesen und ausgemessen.
      const hoehe = (q) => { const i = Math.max(1, bahn.findIndex((p) => p[0] >= q - 1e-6)), [a, b] = [bahn[i - 1], bahn[i]]; return a[1] + ((q - a[0]) * (b[1] - a[1])) / (b[0] - a[0]); };
      let laenge = 0; const wegBis = bahn.filter((p) => p[0] <= x + 1e-3);
      for (let i = 1; i < wegBis.length; i++) laenge += Math.hypot(wegBis[i][0] - wegBis[i - 1][0], wegBis[i][1] - wegBis[i - 1][1]);
      pruefe(nahe(bahn[0][1], h0, 0.01) && [[40, 0], [70, 12], [100, 2], [120, 6]].every(([q, h]) => nahe(hoehe(q), h, 0.02)) && bahn.every((p, i) => !i || p[0] > 40 || p[1] <= bahn[i - 1][1] + 0.003), `${wo}: die Bahn beginnt nicht bei ${h0} m oder läuft anders`);
      const [ball] = pkt(roh, w, "wagen");
      pruefe(nahe(ball[0], x, 0.01) && nahe(ball[1], hoehe(x), 0.01), `${wo}: der Wagen liegt nicht auf der Schiene`);
      const b = await textVon(page, "#ko-bilanz"), t = await textVon(page, "#ko-text");
      const hAn = z((b.match(/Lageenergie jetzt: \d+ kg · 9,81 N\/kg · ([\d,]+) m/) || [])[1]), sAn = z((b.match(/FR · s = \d+ N · (\d+) m/) || [])[1]);
      pruefe(nahe(hAn, hoehe(x), 0.052) && nahe(sAn, laenge, 0.55), `${wo}: angezeigt sind h = ${hAn} m und s = ${sAn} m, gemessen ${hoehe(x).toFixed(2)} m und ${laenge.toFixed(2)} m`);
      const E0 = (m * g0 * h0) / 1000, lage = (m * g0 * hAn) / 1000, innen = (FR * sAn) / 1000, bew = Math.max(0, E0 - lage - innen), v = tempo(1000 * bew, m);
      pruefe(E0 - lage - innen > -1e-6, `${wo}: die Bilanz ist negativ`);
      // Die angezeigten Beträge sind genau, nicht gerundet: Wer sie zusammenzählt, bekommt die Energie vom Start.
      const an = [/· [\d,]+ m = ([\d,]+) kJ innere/, /N · \d+ m = ([\d,]+) kJ \(Weg s auf der Schiene gemessen\)/, /Konto Bewegungsenergie: ([\d,]+) kJ/].map((q) => z((b.match(q) || [])[1]));
      enthaelt(b, `${h0} m = ${de(E0, 4)} kJ`, wo);
      pruefe([lage, innen, bew].every((q, i) => nahe(an[i], q, 1e-9)) && nahe(an[0] + an[1] + an[2], z(de(E0, 4)), 1e-9), `${wo}: in der Bilanz stehen ${an.join(" + ")} kJ, soll ${lage} + ${innen} + ${bew}`);
      enthaelt(b, `${de(v, 1)} m/s ≈ ${de(3.6 * v, 0)} km/h`, wo);
      pruefeKonten(await konten(page, "#ko-mount"), { lage, bewegung: bew, innen }, E0, wo);
      const stapel = await page.evaluate(() => [...document.querySelectorAll("#ko-mount rect[data-summe]")].map((e) => [e.dataset.summe, Number(e.dataset.wert), Number(e.getAttribute("y")), Number(e.getAttribute("height"))]));
      const kd = await lies(page, '#ko-mount [data-diagramm="konten"]'), gi = kd.gitter, je = (gi[0].y - gi[gi.length - 1].y) / (gi[gi.length - 1].wert - gi[0].wert);
      pruefe(stapel.length === 3 && stapel.every((q, i) => nahe(q[3], q[1] * je, 0.03) && nahe(q[2] + q[3], i ? stapel[i - 1][2] : gi[0].y, 0.03)) && nahe(stapel[2][2], gi[0].y - E0 * je, 0.06), `${wo}: der Stapel „alle zusammen“ reicht nicht bis ${E0.toFixed(1)} kJ`);
      pruefe(nahe(stapel[0][1], lage, 1e-6) && nahe(stapel[1][1], bew, 1e-6) && nahe(stapel[2][1], innen, 1e-6), `${wo}: im Stapel stehen andere Werte als auf den Konten`);
      enthaelt(await bildText(page, "#ko-mount"), `${de(E0, 1)} kJ`, wo);
      // Die Energielinie: so hoch, wie Lage- und Bewegungsenergie reichen; sie sinkt mit dem Weg und schneidet, wo der Wagen steht.
      const eBei = (q) => { const i = Math.max(1, linie.findIndex((p) => p[0] >= q - 1e-6)), [a, c] = [linie[i - 1], linie[i]]; return a[1] + ((q - a[0]) * (c[1] - a[1])) / (c[0] - a[0]); };
      pruefe(nahe(eBei(x), h0 - (FR * laenge) / (m * g0), 0.06) && nahe(linie[0][1], h0, 0.01), `${wo}: die Energielinie liegt bei ${eBei(x).toFixed(2)} m statt ${(h0 - (FR * laenge) / (m * g0)).toFixed(2)} m`);
      if (x < ort) {
        pruefe(eBei(x) - hoehe(x) < 0.75 && eBei(x + 1) < hoehe(x + 1) + 0.12, `${wo}: der Wagen hält, obwohl die Energielinie noch ${(eBei(x) - hoehe(x)).toFixed(2)} m über der Schiene liegt`);
        enthaelt(t, "Weiter kommt der Wagen nicht", wo); enthaelt(t, "bleibt kurz stehen und rollt zurück", wo);
      } else if (x === 0) enthaelt(t, "Alles liegt auf dem Konto Lageenergie", wo);
      else if (!/Weiter kommt/.test(t)) { enthaelt(t, FR ? "wandert auf jedem Meter Energie auf das Konto innere Energie" : "nur zwischen zwei Konten hin und her", wo); enthaelt(t, "Die Summe aller Konten ist an jeder Stelle gleich.", wo); }
      pruefe(await page.evaluate((q) => document.getElementById("ko-x-anzeige").textContent === `${q} m vom Start`, x), `${wo}: die Anzeige am Regler sagt etwas anderes`);
    }
  }
}

// ════════════════ 3. Spannenergie ════════════════

async function spannenergie(page) {
  for (const [D, sc, g] of [[200, 10, 50], [400, 12, 50], [100, 4, 200], [250, 7, 100], [350, 11, 200], [150, 5, 50]]) {
    for (const p of [0, 1, 3, 40, 100]) {
      await stelle(page, "fe-d", D); await stelle(page, "fe-s", sc); await waehle(page, "fe-m", g); await stelle(page, "fe-p", p);
      const wo = `Feder ${D} N/m, ${sc} cm, ${g} g, ${p} %`, m = g / 1000, s = sc / 100;
      // Energie als Summe schmaler Streifen unter der Kraftlinie; die größte Höhe aus der Bilanz.
      let E = 0; for (let i = 0; i < 2000; i++) E += D * ((i + 0.5) / 2000) * s * (s / 2000);
      const hMax = halbiere((h) => m * g0 * h - E, 0, 100), y = (hMax * p) / 100, rest = Math.max(0, s - y);
      let spann = 0; for (let i = 0; i < 2000; i++) spann += D * ((i + 0.5) / 2000) * rest * (rest / 2000);
      const lage = m * g0 * y, bew = Math.max(0, E - spann - lage);
      const fd = await lies(page, '#fe-mount [data-diagramm="feder"]'), w = welt(fd), r = await rollen(page, "#fe-mount");
      const flaeche = umrissFlaeche(pfad(fd, w, "energie")).flaeche / 100;                      // cm · N → J
      pruefe(nahe(flaeche || 0, spann, 0.01) && nahe(r.energie[0]["data-wert"] ?? NaN, spann, 1e-6), `${wo}: das Dreieck ist ${flaeche} J groß statt ${spann.toFixed(3)} J`);
      const [q] = pkt(fd, w, "jetzt"), gerade = pfad(fd, w, "gerade");
      pruefe(nahe(q[0], 100 * rest, 0.03) && nahe(q[1], D * rest, 0.1) && nahe(gerade[1][1] / gerade[1][0], D / 100, 0.02), `${wo}: der Punkt steht bei ${q.map((e) => e.toFixed(2)).join(" / ")}`);
      const hoch = await skala(page, "#fe-mount", "data-hoehe", "y1");
      pruefe(nahe(hoch.wert(r.ball[0].cy), y, 0.002) && nahe(hoch.wert(r.hmax[0].y1), hMax, 0.002) && nahe(r.hmax[0]["data-wert"], hMax, 1e-6), `${wo}: der Ball ist ${hoch.wert(r.ball[0].cy).toFixed(2)} m hoch, die Linie ${hoch.wert(r.hmax[0].y1).toFixed(2)} m; soll ${y.toFixed(2)} und ${hMax.toFixed(2)}`);
      pruefe(hMax <= 6, `${wo}: der Ball fliegt mit ${hMax.toFixed(2)} m aus dem Bild`);
      // Die Feder: entspannt 200 Bildpunkte lang, um `rest` kürzer; der Pfeil ist der Spannweg.
      const ys = r.feder[0].z.filter((_, i) => i % 2), lang = Math.max(...ys) - Math.min(...ys);
      pruefe(nahe(lang, 200 - 1000 * rest, 0.05) && (rest > 0 ? nahe(r.spannweg[0].y2 - r.spannweg[0].y1, 1000 * rest, 0.05) : !r.spannweg), `${wo}: die Feder ist ${lang.toFixed(1)} lang`);
      pruefeKonten(await konten(page, "#fe-mount"), { spann, bewegung: bew, lage }, E, wo);
      const b = await textVon(page, "#fe-bilanz"), t = await textVon(page, "#fe-text"), bt = await bildText(page, "#fe-mount");
      enthaelt(b, `F = D · s = ${D} N/m · ${de(s)} m = ${de(D * s)} N`, wo); enthaelt(b, `m)² ${nahe(E, Math.round(E * 100) / 100, 1e-9) ? "=" : "≈"} ${de(E)} J`, wo); enthaelt(b, `${de(hMax)} m`, wo);
      const je = [...b.matchAll(/[=≈] ([\d,]+) J/g)].map((e) => z(e[1]));
      pruefe(je.filter((e) => nahe(e, E, 0.0051)).length >= 2, `${wo}: Dreiecksfläche und Formel geben nicht dieselbe Energie (${je.join(", ")})`);
      for (const [e, name] of [[spann, "Spannenergie"], [bew, "Bewegungsenergie"], [lage, "Lageenergie"]]) pruefe(nahe(z((bt.match(new RegExp(`${name} \\| ([\\d,]+) J`)) || [])[1]), e, 0.0050001), `${wo}: unter „${name}“ steht nicht ${de(e)} J — „${bt.slice(-160)}“`);
      enthaelt(t, p === 0 ? "Die Feder ist gespannt, der Ball ruht" : p === 100 ? "ganze Spannenergie ist zu Lageenergie geworden" : rest > 0 ? "Das Konto Spannenergie leert sich" : "Der Ball fliegt frei", wo);
      enthaelt(await textVon(page, "#fe-p-anzeige"), `Höhe ${de(y)} m`, wo);
    }
  }
}

// ════════════════ 4. Speicher ════════════════

// Eigene Tabelle in kWh je kg; die ersten beiden Werte und das heiße Wasser sind gerechnet, die übrigen Heizwerte und Zellen gerundet.
const TABELLE = { hoch: [(g0 * 300) / JOULE_JE_KWH, "Wasser, 300 m hoch"], blei: [0.035, "Bleiakku"], warm: [(4.19 * 80) / 3600, "heißes Wasser"], lithium: [0.2, "Lithium-Ionen-Akku"], holz: [4, "Holz"], kohle: [8, "Steinkohle"], benzin: [12, "Benzin"], wasserstoff: [33, "Wasserstoff"] };
async function speicher(page) {
  const auswahl = await page.evaluate(() => [...document.querySelectorAll("#sp-was option")].map((o) => o.value));
  pruefe(JSON.stringify(auswahl) === JSON.stringify(Object.keys(TABELLE)), `Speicher: zur Wahl stehen ${auswahl.join(", ")}`);
  for (const [id, m] of [["hoch", 1], ["hoch", 10], ["blei", 7], ["warm", 3], ["lithium", 5], ["holz", 2], ["kohle", 9], ["benzin", 1], ["benzin", 10], ["wasserstoff", 4]]) {
    await waehle(page, "sp-was", id); await stelle(page, "sp-m", m);
    const wo = `Speicher ${id}, ${m} kg`, b = await textVon(page, "#sp-bilanz"), t = await textVon(page, "#sp-text");
    const je = z((b.match(/kg · ([\d,]+) kWh\/kg/) || [])[1]), [genau] = TABELLE[id];
    pruefe(nahe(je / genau, 1, 0.05), `${wo}: ${je} kWh je kg, nach eigener Tabelle ${genau.toFixed(4)}`);
    const leiter = await skala(page, "#sp-mount", "data-leiter", "x1");
    const punkte = await page.evaluate(() => [...document.querySelectorAll("#sp-mount circle[data-speicher]")].map((c) => [c.dataset.speicher, Number(c.getAttribute("cx")), Number(c.getAttribute("r"))]));
    pruefe(punkte.length === 8 && punkte.every(([s, x, r]) => nahe(10 ** leiter.wert(x) / TABELLE[s][0], 1, 0.05) && (r === 8) === (s === id)), `${wo}: auf der Leiter stehen ${punkte.map(([s, x]) => `${s} ${(10 ** leiter.wert(x)).toFixed(4)}`).join(", ")}`);
    pruefe(nahe(10 ** leiter.wert(punkte.find((q) => q[0] === id)[1]), je, 0.002 * je), `${wo}: der Punkt steht nicht bei ${je}`);
    const J = je * m * JOULE_JE_KWH, r = await rollen(page, "#sp-mount");
    const h = halbiere((q) => 40000 * g0 * q - J, 0, 1e5), v = 3.6 * tempo(J, 40000), l = halbiere((q) => 4190 * 80 * q - J, 0, 1e6);
    pruefe(nahe(r.heben[0]["data-wert"] / h, 1, 1e-6) && nahe(r.schnell[0]["data-wert"] / v, 1, 1e-6) && nahe(r.wasser[0]["data-wert"] / l, 1, 1e-6), `${wo}: gezeigt sind ${r.heben[0].text}, ${r.schnell[0].text}, ${r.wasser[0].text}; soll ${h.toFixed(3)} m, ${v.toFixed(1)} km/h, ${l.toFixed(2)} l`);
    const st = (x) => (x < 1 ? 3 : x < 10 ? 2 : x < 100 ? 1 : 0);
    pruefe(r.heben[0].text === `um ${de(h, st(h))} m` && r.schnell[0].text === `auf ${de(v, st(v))} km/h` && r.wasser[0].text === `${de(l, st(l))} l`, `${wo}: im Bild steht ${r.heben[0].text} | ${r.schnell[0].text} | ${r.wasser[0].text}`);
    enthaelt(b, `= ${de(J / JOULE_JE_KWH, 4)} kWh = ${de(J / 1000)} kJ`, wo); enthaelt(b, `${de(h, st(h))} m Beschleunigen`, wo); enthaelt(b, `${de(v / 3.6)} m/s, das sind ${de(v, st(v))} km/h`, wo); enthaelt(b, `${de(l, st(l))} kg Wasser`, wo);
    const x = { hoch: "Millionen Tonnen Wasser", wasserstoff: "Je Kilogramm steckt nirgends mehr Energie", benzin: "nur einen Teil davon zu Bewegung" }[id];
    if (x) enthaelt(t, x, wo); else enthaelt(t, `${de(12 / je, je < 1 ? 0 : 1)}-mal so viel Energie wie in 1 kg ${{ blei: "Bleiakku", warm: "heißem Wasser", lithium: "Lithium-Ionen-Akku", holz: "Holz", kohle: "Steinkohle" }[id]}`, wo);
  }
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-speicher table.eb-tabelle tr")].slice(1).map((tr) => [...tr.children].map((c) => c.textContent.trim())));
  const formel = { "wird gehoben": "m · g · h", "aus dem Stand schnell": "½ · m · v²", "wird gespannt": "½ · D · s²", "wird wärmer": "c · m · ΔT", "längs eines Wegs": "F · s", "Gerät läuft": "U · I · t", "verbrennt": "m · Heizwert" };
  pruefe(tab.length === 7 && Object.entries(formel).every(([k, f]) => tab.some((q) => q[0].includes(k) && q[2] === f)), "Speicher: in der Übersicht fehlt eine Formel oder sie steht in der falschen Zeile");
}

// ════════════════ 5. Energieverbrauch ════════════════

const FAHRT = { benzin: { stufen: [70, 5], bremsen: 2 }, strom: { stufen: [10, 18], bremsen: 1.4 } };
async function verbrauch(page) {
  for (const art of ["benzin", "strom"]) for (const [v, p] of [[60, 1], [100, 3], [130, 2], [150, 4]]) for (const k of [0, 1, 2, 3]) {
    await waehle(page, "fl-w", art); await stelle(page, "fl-v", v); await stelle(page, "fl-p", p); await stelle(page, "fl-s", k);
    const wo = `Fahrt ${art}, ${v} km/h, ${p} Personen, Stufe ${k}`, F = FAHRT[art];
    const luft = 8 * (v / 100) * (v / 100), rad = luft + 5 + F.bremsen, rest = 100 - F.stufen[0] - F.stufen[1];
    // Rückwärts: so viel einsetzen, dass nach beiden Verlusten genau `rad` ankommt.
    const ein = halbiere((x) => x - (x * F.stufen[0]) / 100 - (x * F.stufen[1]) / 100 - rad, 0, 1000), V1 = (ein * F.stufen[0]) / 100, V2 = (ein * F.stufen[1]) / 100;
    const r = await rollen(page, "#fl-mount");
    const da = ["ein", "nach-1", "rad", "verlust-1", "verlust-2", "luft", "reifen", "bremsen"].filter((q) => r[q]), soll = [["ein"], ["ein", "nach-1", "verlust-1"], ["ein", "nach-1", "rad", "verlust-1", "verlust-2"], ["ein", "nach-1", "rad", "verlust-1", "verlust-2", "luft", "reifen", "bremsen"]][k];
    pruefe(JSON.stringify(da) === JSON.stringify(soll), `${wo}: zu sehen sind ${da.join(", ")}`);
    const werte = { ein, "nach-1": ein - V1, rad, "verlust-1": V1, "verlust-2": V2, luft, reifen: 5, bremsen: F.bremsen };
    // Breite jedes Bandes dort, wo es beginnt: bei Fluss nach rechts senkrecht gemessen (erste und letzte Ecke), 2 Bildpunkte je kWh.
    for (const q of da) {
      const e = r[q][0].z, breite = e[e.length - 1] - e[1];
      pruefe(nahe(r[q][0]["data-wert"], werte[q], 1e-6) && nahe(breite, 2 * werte[q], 0.03), `${wo}: das Band „${q}“ ist ${(breite / 2).toFixed(2)} kWh breit, soll ${werte[q].toFixed(2)}`);
      if (q.startsWith("verlust")) { const quer = e[4] - e[2]; pruefe(nahe(quer, 2 * werte[q], 0.03), `${wo}: das Band „${q}“ wird unterwegs ${(quer / 2).toFixed(2)} kWh breit`); }
    }
    // Lückenlos: Jedes Band beginnt, wo das vorige geendet hat, und die Verluste liegen bündig darunter.
    const links = (q) => { const e = r[q][0].z; return [e[1], e[e.length - 1]]; };
    if (k >= 1) pruefe(nahe(links("nach-1")[0], links("ein")[0], 0.02) && nahe(links("nach-1")[1], links("verlust-1")[0], 0.02) && nahe(links("verlust-1")[1], links("ein")[1], 0.02), `${wo}: an der ersten Verzweigung geht Energie verloren`);
    if (k >= 2) pruefe(nahe(links("rad")[1], links("verlust-2")[0], 0.02) && nahe(links("verlust-2")[1], links("nach-1")[1], 0.02), `${wo}: an der zweiten Verzweigung geht Energie verloren`);
    if (k >= 3) pruefe(nahe(links("luft")[0], links("rad")[0], 0.02) && nahe(links("luft")[1], links("reifen")[0], 0.02) && nahe(links("reifen")[1], links("bremsen")[0], 0.02) && nahe(links("bremsen")[1], links("rad")[1], 0.03), `${wo}: am Ziel geht Energie verloren`);
    const nutz = [ein, ein - V1, rad, 0][k], b1 = r.nutzbar[0], b2 = r.entwertet[0];
    pruefe(nahe(b1["data-wert"], nutz, 1e-6) && nahe(b2["data-wert"], ein - nutz, 1e-6) && nahe(b1.width + b2.width, 560, 0.03) && nahe(b1.width / 560, nutz / ein, 1e-4) && nahe(b2.x, b1.x + b1.width, 0.02), `${wo}: der Balken zeigt ${b1["data-wert"]} und ${b2["data-wert"]} kWh`);
    const bt = await bildText(page, "#fl-mount"), b = await textVon(page, "#fl-bilanz"), t = await textVon(page, "#fl-text");
    enthaelt(bt, `noch nutzbar ${de(nutz, 1)} kWh, innere Energie der Umgebung ${de(ein - nutz, 1)} kWh, zusammen ${de(ein, 1)} kWh${nahe(z(de(nutz, 1)) + z(de(ein - nutz, 1)), z(de(ein, 1)), 1e-6) ? "" : " (gerundet)"}`, wo);
    enthaelt(b, `${de(luft)} + 5 + ${de(F.bremsen, 1)}`, wo); enthaelt(b, `${de(rad)} kWh`, wo); enthaelt(b, `: ${de(rest / 100)} `, wo); enthaelt(b, `${de(ein, 1)} kWh (an den Rädern kommen ${rest} % an)`, wo); enthaelt(b, `: ${p} ${nahe(ein / p, Math.round((10 * ein) / p) / 10, 1e-9) ? "=" : "≈"} ${de(ein / p, 1)} kWh`, wo);
    if (k >= 1) enthaelt(bt, `${de(V1, 1)} kWh`, wo);
    if (k >= 2) { enthaelt(bt, `${de(V2, 1)} kWh`, wo); enthaelt(bt, `an den Rädern ${de(rad, 1)} kWh`, wo); }
    if (k >= 3) { enthaelt(bt, `Luft: ${de(luft, 1)} kWh`, wo); enthaelt(bt, "Reifen: 5 kWh", wo); enthaelt(bt, `Bremsen: ${de(F.bremsen, 1)} kWh`, wo); }
    enthaelt(t, k === 0 ? "gespeichert und nutzbar" : k === 1 ? (art === "benzin" ? "thermische Maschine" : "werden Kabel und Akku warm") : k === 2 ? "treibt das Auto an" : "Verschwunden ist nichts", wo);
  }
}

// ════════════════ 6. Stabhochsprung (optional) ════════════════

async function sport(page) {
  for (const [v, pct, W] of [[9, 90, 300], [6, 80, 0], [10, 100, 600], [8.3, 85, 150]]) for (const k of [0, 1, 2]) {
    await stelle(page, "st-v", v); await stelle(page, "st-e", pct); await stelle(page, "st-a", W); await stelle(page, "st-s", k);
    const wo = `Stabhochsprung ${v} m/s, ${pct} %, ${W} J, Phase ${k}`, E = bewegung(75, v), an = (E * pct) / 100, hoch = an + W, h = 1 + halbiere((q) => 75 * g0 * q - hoch, 0, 100);
    const ko = await konten(page, "#st-mount"), r = await rollen(page, "#st-mount"), hoeh = await skala(page, "#st-mount", "data-hoehe", "y1"), w = Object.fromEntries(Object.entries(ko).map(([a, q]) => [a, q.wert]));
    // Bilanz jeder Phase: Unterwegs ist nichts dazugekommen, am Ende die Arbeit der Arme.
    pruefe(nahe(w.bewegung + w.spann + w.lage + w.innen, (E + (k === 2 ? W : 0)) / 1000, 1e-9) && Object.values(w).every((q) => q >= 0), `${wo}: die Konten geben zusammen ${(w.bewegung + w.spann + w.lage + w.innen).toFixed(3)} kJ`);
    pruefe(nahe(w.innen, k ? (E - an) / 1000 : 0, 1e-9), `${wo}: innere Energie ${w.innen}`);
    if (k === 0) pruefe(nahe(w.bewegung, E / 1000, 1e-9), `${wo}: im Anlauf steckt nicht alles in der Bewegung`);
    if (k === 1) pruefe(w.spann > w.bewegung && w.spann > w.lage && w.lage > 0 && w.bewegung > 0, `${wo}: beim gebogenen Stab ist die Spannenergie nicht am größten`);
    if (k === 2) pruefe(w.bewegung === 0 && w.spann === 0 && nahe(w.lage, hoch / 1000, 1e-9), `${wo}: oben ist nicht alles Lageenergie`);
    const px = ko.lage.rahmen / (E / 1000);
    for (const [a, q] of Object.entries(ko)) pruefe(nahe(q.hoehe, q.wert * px, 0.03) && nahe(q.fuss, ko.lage.fuss, 0.02), `${wo}: die Säule von ${a} passt nicht zu ${q.wert.toFixed(2)} kJ`);
    const kd = await lies(page, '#st-mount [data-diagramm="konten"]'), gi = kd.gitter, je = (gi[0].y - gi[gi.length - 1].y) / (gi[gi.length - 1].wert - gi[0].wert);
    pruefe(nahe(px, je, 0.01), `${wo}: Säulen und Achse haben verschiedene Maßstäbe`);
    const y = 1 + (1000 * w.lage) / (75 * g0);
    pruefe(nahe(hoeh.wert(r.schwerpunkt[0].cy), y, 0.002) && nahe(r.schwerpunkt[0]["data-wert"], y, 1e-6) && (k !== 2 || nahe(y, h, 1e-6)), `${wo}: der Schwerpunkt ist ${hoeh.wert(r.schwerpunkt[0].cy).toFixed(2)} m hoch statt ${y.toFixed(2)} m`);
    const b = await textVon(page, "#st-bilanz"), t = await textVon(page, "#st-text"), bt = await bildText(page, "#st-mount");
    enthaelt(b, `${de(E, 0)} J`, wo); enthaelt(b, `davon kommen ${pct} % oben an: ${de(an, 0)} J`, wo); enthaelt(b, `${de(hoch, 0)} J Der Schwerpunkt`, wo); enthaelt(b, `${de(h - 1)} m, von 1 m auf ${de(h)} m`, wo);
    if (k === 2) enthaelt(bt, `${de(h)} m`, wo);
    enthaelt(t, k === 0 ? "Alle Energie steckt in der Bewegung" : k === 1 ? "wie eine Feder" : W ? "drückt er sich mit den Armen noch höher" : "Ohne Arbeit der Arme", wo);
  }
}

// ════════════════ Beispiele und Kästen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-mechanisch"); const E50 = bewegung(1200, 50 / 3.6), E100 = bewegung(1200, 100 / 3.6);
  for (const x of [`${de(50 / 3.6)} m/s`, `${de(100 / 3.6)} m/s`, `${de(Math.round(E50 / 1000) * 1000)} J = ${de(E50 / 1000, 0)} kJ`, `${de(Math.round(E100 / 1000) * 1000)} J = ${de(E100 / 1000, 0)} kJ`, "das Vierfache"]) enthaelt(k, x, "Beispiel Auto");
  pruefe(nahe(E100 / E50, 4, 1e-9), "Beispiel Auto: nicht das Vierfache");
  k = await kasten(page, "sec-konten"); const vT = tempo(50 * g0 * 10, 50);
  for (const x of [`= ${de(50 * g0 * 10)} J`, `√(${de(2 * g0 * 10)}) m/s ≈ ${vT.toFixed(1).replace(".", ",")} m/s`, `${de(vT * 3.6, 1)} km/h`]) enthaelt(k, x, "Beispiel Sprungturm");
  pruefe(nahe(tempo(80 * g0 * 10, 80), vT, 1e-6), "Beispiel Sprungturm: mit 80 kg wäre es eine andere Geschwindigkeit");
  k = await kasten(page, "sec-spannenergie");
  for (const x of ["F = 50 N/m · 0,2 m = 10 N", "= 1 J", `≈ ${de(halbiere((h) => 0.1 * g0 * h - 1, 0, 10))} m`]) enthaelt(k, x, "Beispiel Feder");
  pruefe(nahe((10 * 0.2) / 2, 1, 1e-12), "Beispiel Feder: nicht 1 J");
  k = await kasten(page, "sec-speicher"); const v1 = tempo(JOULE_JE_KWH, 40000);
  for (const x of [`≈ ${de(JOULE_JE_KWH / (40000 * g0))} m`, `≈ ${de(v1, 1)} m/s ≈ ${de(3.6 * v1, 1)} km/h`, `≈ ${de(3600 / (4.19 * 80), 1)} kg`]) enthaelt(k, x, "Beispiel 1 kWh");
  k = await kasten(page, "sec-speicher", "wissen-box"); enthaelt(k, `${de(12 / 0.2, 0)}-mal so viel wie in 1 kg Akkuzellen`, "Merkkasten Speicher"); enthaelt(k, `${de(12 / 0.0008, 0)}-mal so viel wie in 1 kg Wasser`, "Merkkasten Speicher");
  k = await kasten(page, "sec-verbrauch"); const L = 8 * 1.3 * 1.3, R = L + 5 + 1.4, S = R / (1 - 0.1 - 0.18), S0 = (8 + 5 + 1.4) / 0.72;
  for (const x of [`= ${de(L)} kWh`, `${de(R)} kWh an den Rädern`, `≈ ${de(S, 1)} kWh`, `14,4 kWh : 0,72 = ${de(S0, 1)} kWh`, `${de(100 * (S / S0 - 1), 0)} % mehr Energie`]) enthaelt(k, x, "Beispiel Tempo 130");
  k = await kasten(page, "sec-sport"); const hs = halbiere((h) => g0 * h - 50, 0, 10);
  for (const x of [`≈ ${hs.toFixed(2).replace(".", ",")} m`, `${(1 + hs).toFixed(2).replace(".", ",")} m`, "6,30 m"]) enthaelt(k, x, "Beispiel Weltrekord");
}

async function quizze(page) {
  const v = [9.0, 1.0].map((x) => bewegung(80, x)), feder = (s) => (s * s) / 25 * 2;       // 2 J bei 5 cm
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-mechanisch": (o) => o === `Sie wird ${{ 3: "dreimal", 6: "sechsmal", 9: "neunmal" }[Math.round(bewegung(1, 30) / bewegung(1, 10))]} so groß.` && v[0] > v[1],
    "quiz-konten": (o) => o === "Beide sind gleich schnell." && nahe(tempo(60 * g0 * 5, 60), tempo(90 * g0 * 5, 90), 1e-6),
    "quiz-spannenergie": (o) => o === `${feder(10)} J`,
    "quiz-speicher": (o) => o === `${60 / 0.2} kg`,
    "quiz-verbrauch": (o) => /innere Energie in Luft, Straße und Abgas verteilt/.test(o),
    "quiz-sport": (o) => /Bewegungsenergie aus dem Anlauf zu Lageenergie/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 115, 165, 43, 42, 58, 53, 141, 198, 36, 32, 184, 70.
const SCHRANKE = [13, 14, 10, 10, 11, 10, 13, 14, 9, 8, 14, 11];
// Zwei Teile, damit sie beim Entwickeln gleichzeitig laufen können: Aufgaben 1–6 und 7–12.
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Bewegungsenergie", (f) => {
      const m = f.match(/ (\d+) kg\. (?:Sie|Er) ist (\d+) m\/s schnell/);
      if (!m) return null;
      const [M, v] = m.slice(1).map(z), E = (M * v) * (v / 2);
      return { richtig: E, toleranz: 1e-6, falsch: [[2 * E, "Der Faktor ½ fehlt"], [(M * v) / 2, "steht im Quadrat"], [M * g0 * v, "ist die Lageenergie"]] };
    }],
    ["E2 Feder", (f) => {
      const m = f.match(/Federkonstante (\d+) N\/m und wird um (\d+) cm gespannt/);
      if (!m) return null;
      const [D, s] = m.slice(1).map(z), kraft = (D * s) / 100, E = ((kraft / 2) * s) / 100;
      return { richtig: E, toleranz: 1e-6, falsch: [[E * 1e4, "in Meter in die Formel"], [2 * E, "Der Faktor ½ fehlt"], [kraft / 2, "steht im Quadrat"], [kraft, "die Kraft am Ende"]] };
    }],
    ["E3 Masse des Speichers", (f) => {
      const m = f.match(/sollen ([\d,]+) kWh gespeichert werden\. Der Speicher: (.+?) mit ([\d,]+) kWh je Kilogramm/);
      if (!m) return null;
      const E = z(m[1]), e = z(m[3]), eintrag = Object.values(TABELLE).find((q) => q[1] === m[2]);
      if (!eintrag || !nahe(e / eintrag[0], 1, 0.05)) return null;
      return { richtig: halbiere((x) => x * e - E, 0, 1e5), toleranz: 1e-6, falsch: [[E * e, "Teilen, nicht malnehmen"], [e / E, "Umgekehrt"]] };
    }],
    ["M1 Fall", (f) => {
      const m = f.match(/, ([\d,]+) m tief\. Die Masse ist ([\d,]+) kg/);
      if (!m) return null;
      const [h, M] = m.slice(1).map(z), v = tempo(M * g0 * h, M);
      return { richtig: v, toleranz: 1e-6, falsch: [[v * v, "Das ist v²"], [v / Math.SQRT2, "fehlt die 2"], [g0 * h, "noch keine Geschwindigkeit"], [3.6 * v, "nicht in km/h"], [v * Math.sqrt(M), "Die Masse fällt heraus"]] };
    }],
    ["M2 Auto", (f) => {
      const m = f.match(/mit ([\d.]+) kg fährt (\d+) km\/h/);
      if (!m) return null;
      const [M, v] = m.slice(1).map(z), E = bewegung(M, (v * 1000) / 3600) / 1000;
      return { richtig: E, toleranz: 1e-6, falsch: [[E * 12.96, "erst um"], [E * 1000, "Das sind Joule"], [2 * E, "Der Faktor ½ fehlt"], [E * 12.96 ** 2, "wird geteilt"]] };
    }],
    ["M3 Energiefluss", (f) => {
      const m = f.match(/setzt auf 100 km (\d+) kWh um\. (\d+) % davon gehen .+? an die Umgebung, (\d+) %/);
      if (!m) return null;
      const [E, a, b] = m.slice(1).map(z), weg = (E * a) / 100 + (E * b) / 100, rad = E - weg;
      return { felder: [rad, E], toleranz: 1e-6, falschFelder: [[0, E - (E * a) / 100, `Auch die ${b} %`], [0, weg, "vor den Rädern an die Umgebung"], [0, 100 - a - b, "der Anteil in Prozent"], [1, weg, "Auch die Energie an den Rädern"], [1, rad, "nur die Energie von den Rädern"], [1, 0, "Verschwinden kann die Energie nicht"]] };
    }],
    ["S1 Hang", (f) => {
      const m = f.match(/einen (\d+) m langen Hang hinab, der Höhenunterschied ist (\d+) m\. Zusammen sind es (\d+) kg\. Die Reibungskraft beträgt (\d+) N/);
      if (!m) return null;
      const [s, h, M, R] = m.slice(1).map(z), oben = M * g0 * h, v = tempo(oben - R * s, M);
      return { richtig: v, toleranz: 1e-6, falsch: [[tempo(oben, M), "Die Reibung fehlt"], [tempo(oben + R * s, M), "abziehen, nicht dazuzählen"], [v / Math.SQRT2, "die 2 fehlt"], [v * v, "Das ist v²"]] };
    }],
    ["S2 Schuss nach oben", (f) => {
      const m = f.match(/D = (\d+) N\/m wird um (\d+) cm gespannt und schießt .+? \((\d+) g\) senkrecht hoch/);
      if (!m) return null;
      const [D, s, g] = m.slice(1).map(z), E = ((D * s) / 100 / 2) * (s / 100), h = halbiere((x) => (g / 1000) * g0 * x - E, 0, 1000);
      return { richtig: h, toleranz: 1e-6, falsch: [[2 * h, "Der Faktor ½"], [h / 1000, "in Kilogramm in die Formel"], [h * g0, "Teile auch durch 9,81"], [h * 1e4, "in Meter in die Formel"]] };
    }],
    ["S3 Wärme oder Höhe", (f) => {
      const m = f.match(/werden (\d+) kg Wasser um (\d+) K erwärmt .*? mit ([\d.]+) kg heben/);
      if (!m) return null;
      const [l, dT, M] = m.slice(1).map(z), h = halbiere((x) => M * g0 * x - 4190 * l * dT, 0, 1e6);
      return { richtig: h, toleranz: 1e-9, falsch: [[h / 1000, "c steht in Kilojoule"], [h * g0, "nicht nur durch die Masse"], [1 / h, "Umgekehrt"]] };
    }],
    ["K1 Bremsweg", (f) => {
      const m = f.match(/\(([\d.]+) kg\) kommt aus (\d+) km\/h nach (\d+) m zum Stehen\..*? aus (\d+) km\/h in Metern/);
      if (!m) return null;
      // Über die gleichmäßig verzögerte Bewegung: mittleres Tempo → Zeit → Verzögerung → Kraft.
      const [M, v1, s1, v2] = m.slice(1).map(z), v = v1 / 3.6, t = s1 / (v / 2), F = M * (v / t), s2 = ((v2 / 3.6 / 2) * (v2 / 3.6)) / (v / t);
      return { felder: [F, s2], toleranz: 1e-6, falschFelder: [[0, 2 * F, "Der Faktor ½ fehlt"], [0, 12.96 * F, "erst in m/s um"], [0, F * s1, "Das ist die Energie"], [0, M * g0, "die Gewichtskraft"], [1, (s1 * v2) / v1, "mit dem Quadrat der Geschwindigkeit"], [1, s1, "auch mehr Weg"], [1, (s1 * s1) / s2, "Umgekehrt"]] };
    }],
    ["K2 Federpuffer", (f) => {
      const m = f.match(/\((\d+) kg\) rollt aus dem Stand eine (\d+) m lange Rampe hinab, der Höhenunterschied ist ([\d,]+) m\. Die Reibungskraft beträgt ([\d,]+) N\..*? mit D = ([\d.]+) N\/m/);
      if (!m) return null;
      const [M, s, h, R, D] = m.slice(1).map(z), oben = M * g0 * h, E = oben - R * s, x = 100 * halbiere((q) => (D * q * q) / 2 - E, 0, 50);
      return { felder: [E, x], toleranz: 1e-6, falschFelder: [[0, oben, "Die Reibung fehlt"], [0, oben + R * s, "abziehen, nicht dazuzählen"], [0, M * h - R * s, "der Faktor 9,81 N/kg fehlt"], [1, x / 100, "in Zentimetern"], [1, x / Math.SQRT2, "die 2 fehlt"], [1, (x * x) / 100, "Das ist s²"]] };
    }],
    ["K3 Reichweite", (f) => {
      const m = f.match(/enthält (\d+) kg Zellen mit ([\d,]+) kWh je Kilogramm\. Das Auto braucht (\d+) kWh für 100 km\..*? braucht (\d+) kWh für 100 km\. .*?\(([\d,]+) kWh je Kilogramm\)/);
      if (!m) return null;
      const [M, e, c, cb, eb] = m.slice(1).map(z);
      if (e !== TABELLE.lithium[0] || eb !== TABELLE.benzin[0]) return null;
      const akku = M * e, km = halbiere((q) => (q / 100) * c - akku, 0, 1e5), kwh = (km / 100) * cb, kg = kwh / eb;
      return { felder: [km, kg], toleranz: 1e-6, falschFelder: [[0, km / e, "noch keine Energie"], [0, km / 100, "der Faktor 100"], [0, akku, "die Energie im Akku"], [1, kwh, "Das sind Kilowattstunden"], [1, ((km / 100) * c) / eb, "braucht mehr Energie für 100 km"], [1, kwh * eb, "Teilen, nicht malnehmen"]] };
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
    seite: SEITE, abschnitte: ["sec-mechanisch", "sec-konten", "sec-spannenergie", "sec-speicher", "sec-verbrauch", "sec-sport"], ziele: 6, brot: "1. Speicherung und Umwandlung von Energie",
    klasse: 10, einheit: "energiebilanzen", einheitKarte: "3. Energiebilanzen und Wirkungsgrade", praefix: "eb",
    karten: [["physik/klasse-10/energiebilanzen/index.html", "energieformen.html", "1. Speicherung und Umwandlung von Energie"]],
    optional: ["sec-sport"], optionalKaesten: ["Stabhochsprung", "Energie von der Sonne"],
    nurOptional: /[Ss]tabhoch|Schwerpunkt|Solarzelle|Raps|Biomethan|Hektar/,
    formeln: ["½ · m · v²", "½ · D · s²", "m · g · h", "√(2 · g · h)", "1 kWh"],
    groessen: [["g", /überträgt auf ihn die Energie FG · h = m · g · h, mit g = 9,81 N\/kg/], ["v", /der sich mit der Geschwindigkeit v bewegt/], ["F", /Eine Kraft F schiebt/], ["J", /gemessen in Joule \(J\)/], ["FR", /Reibungskraft FR/], ["D", /Die Federkonstante D sagt/], ["N/m", /in Newton je Meter \(N\/m\)/], ["kWh", /Kilowattstunden an: 1 kWh/], ["kWh/kg", /je Kilogramm fasst, in kWh\/kg/], ["ΔT", /Temperaturunterschied ΔT/], ["c", /spezifischen Wärmekapazität c = 4,19/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  // Leistung und Wirkungsgrad kommen erst auf der zweiten Seite; die Bahn der Achterbahn und die Kurven haben keinen Namen aus der Mathematik der Oberstufe.
  const m = t.match(/Wirkungsgrad|\bLeistung\b|\bWatt\b|\d W\b|Hochspannung|[Ll]ogarithm|[Kk]osinus|[Ii]ntegral|Ableitung/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
  // Sicherheit der Sprache: Die Energie wird nirgends „erzeugt“ oder „verbraucht“, ohne dass der Satz es in Anführungszeichen setzt oder verneint.
  const saetze = t.replace(/\s+/g, " ").split(/(?<=[.!?“:])\s+/).filter((s) => /Energie (?:wird |)(?:erzeugt|verbraucht)|erzeugt Energie/.test(s) && !/weder|Kein|kein/.test(s));
  pruefe(saetze.length === 0, `Gerüst: „${saetze[0]}“ — Energie wird umgewandelt, nicht erzeugt oder verbraucht`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["mechanisch", mechanisch], ["konten", achterbahn], ["spannenergie", spannenergie], ["speicher", speicher], ["verbrauch", verbrauch], ["sport", sport], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".eb-kurve, .eb-achse, .eb-hilfe, .eb-kontorahmen, .eb-energielinie, .eb-schiene, .eb-feder, .eb-pfeil, .eb-seil, .eb-stab, .eb-boden", async (page) => {
  await setzeRegler(page, "ko-x", 70); await setzeRegler(page, "fe-p", 3); await setzeRegler(page, "fl-s", 3); await setzeRegler(page, "st-s", 1);
});
