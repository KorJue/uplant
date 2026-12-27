// Fachliche Prüfung: Physik, Klasse 10, Wärmetransporte und ihre Beeinflussung, Thema 1 „Energie wird übertragen“.
//
// Nachgerechnet wird mit eigenen Verfahren und eigenen Tabellenwerten, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. WEGE: E = P · t; der Stab leitet wirklich 6 W; heiße Teilchen schwingen weiter aus und bleiben am Platz, Luft und Strahlung wandern.
//   2. LEITUNG: P = λ · A · ΔT : d, gerader Temperaturabfall in der Wand, Balken im selben Maßstab, die Achse nur auf Stufen.
//   3. STRAHLUNG: 5,67 · 10⁻⁸ · T⁴, Kurve und Punkte, Pfeillängen, die Folie lässt ein Zehntel durch.
//   4. WÄRMEKAPAZITÄT: ΔT = P · t : (c · m), beide Geraden aus dem Bild.
//   5. MISCHEN: die Flächen der beiden Rechtecke sind gleich groß; die Mischtemperatur aus einer eigenen Suche (Halbieren).
//   6. THERMOSKANNE: die geschlossene Lösung (Exponentialfunktion) gegen die Rechnung in Minutenschritten der Seite.
//   7. KÜHLEN: die geschlossene Lösung mit Abschneiden bei 100 °C gegen die Sekundenschritte der Seite; hinein und hinaus als Bänder.
//   8. JOULE (optional): Lageenergie und Erwärmung, die Gewichte sinken 1,6 m und beginnen wieder oben.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, trifft, lies, welt, pfad, pkt, rollen, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/waermetransporte/energietransport.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 260)}“`);
// Wie die Seite schreibt: ohne überflüssige Nullen, Tausenderpunkt ab fünf Stellen, echtes Minuszeichen.
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };

// Eigene Tabellenwerte: Wärmeleitfähigkeit (DIN EN ISO 10456, DIN 4108-4, gerundet), Wärmekapazität bei Zimmertemperatur.
const LAMBDA = { Kupfer: 380, Stahl: 50, Beton: 2, Glas: 1, Ziegel: 0.8, Holz: 0.13, Mineralwolle: 0.035, "ruhende Luft": 0.025 };
const C = { Wasser: 4.19, Eis: 2.1, Speiseöl: 2, Luft: 1, Aluminium: 0.9, Sand: 0.84, Eisen: 0.45, Kupfer: 0.39, Blei: 0.13 };
const SIGMA = 5.670374e-8;
const strahlt = (c) => SIGMA * (c + 273.15) ** 4;

// ════════════════ 1. Drei Wege ════════════════

async function wege(page) {
  // Der Stab: 4 cm², 20 cm, 60 K Unterschied, λ von Stahl.
  const P = { leitung: (LAMBDA.Stahl * 4e-4 * 60) / 0.2, konvektion: 1200, strahlung: 1000 };
  pruefe(nahe(P.leitung, 6, 1e-9), "Wege: der Stahlstab leitet nicht 6 W");
  for (const weg of ["leitung", "konvektion", "strahlung"]) {
    await waehle(page, "wg-w", weg);
    const orte = [], pakete = [];
    for (const t of [0, 7, 10, 33, 60]) {
      await stelle(page, "wg-t", t);
      const wo = `Wege ${weg}, t = ${t}`, b = await textVon(page, "#wg-bilanz"), s = await rollen(page, "#wg-mount"), E = P[weg] * t;
      enthaelt(b, `P = ${de(P[weg])} W, das sind ${de(P[weg])} J in jeder Sekunde`, wo);
      enthaelt(b, `${de(P[weg])} W · ${t} s = ${E >= 1000 ? `${de(E)} J = ${de(E / 1000)} kJ` : `${de(E)} J`}`, wo);
      if (weg === "leitung") {
        // 13 Teilchen an festen Plätzen, von 80 °C gleichmäßig bis 20 °C; keines entfernt sich weiter, als sein Nachbar beginnt.
        pruefe(s.teilchen.length === 13, `${wo}: ${s.teilchen.length} Teilchen`);
        s.teilchen.forEach((q, i) => pruefe(nahe(q["data-wert"], 80 - 5 * i, 0.001) && Math.abs(q.cx - q["data-ruhe"]) <= 7.01 && nahe(q["data-ruhe"], 156 + 24 * i, 0.01), `${wo}: Teilchen ${i + 1} hat ${q["data-wert"]} °C oder verlässt seinen Platz`));
        for (let i = 1; i < 13; i++) pruefe(s.teilchen[i].cx - s.teilchen[i - 1].cx > 9, `${wo}: Teilchen ${i} und ${i + 1} liegen übereinander`);
        pruefe(s.energie.length === 4 && s.energie.every((e) => e.x2 > e.x1), `${wo}: die Energie läuft nicht nach rechts`);
        pakete.push(s.energie.map((e) => e.x1).join());
        orte.push(s.teilchen.map((q) => Math.abs(q.cx - q["data-ruhe"])));
      } else if (weg === "konvektion") {
        // Über dem Heizkörper steigt die Luft, am Fenster sinkt sie: aus zwei Stellungen verglichen.
        await stelle(page, "wg-t", t === 60 ? 59 : t + 1);
        const s2 = await rollen(page, "#wg-mount"), v = t === 60 ? -1 : 1;
        pruefe(s.luft.length === 16, `${wo}: ${s.luft.length} Luftpakete`);
        s.luft.forEach((q, i) => { const w = s2.luft[i], dy = v * (w.cy - q.cy); if (q.cx < 175 && w.cx < 175) pruefe(dy < 0, `${wo}: über dem Heizkörper sinkt Luft`); if (q.cx > 435 && w.cx > 435) pruefe(dy > 0, `${wo}: am Fenster steigt Luft`); });
      } else {
        pruefe(s.welle.length === 5 && s.welle.every((w) => w.umriss.every(([x]) => x > 100 && x < 500)), `${wo}: die Strahlung ragt in Sonne oder Erde`);
        // Jedes Wellenpaket kommt in jeder Sekunde gleich weit von der Sonne zur Erde (am Ende beginnt es wieder vorn: Feld von 360 Bildpunkten).
        await stelle(page, "wg-t", t === 60 ? 59 : t + 1);
        const s2 = await rollen(page, "#wg-mount"), v = t === 60 ? -1 : 1, weit = s.welle.map((w, i) => (((v * (s2.welle[i].umriss[0][0] - w.umriss[0][0])) % 360) + 360) % 360);
        pruefe(weit.every((x) => x > 2 && x < 40 && nahe(x, weit[0], 0.05)), `${wo}: die Strahlung läuft nicht gleichmäßig von der Sonne zur Erde (${weit.map((x) => x.toFixed(1)).join(", ")})`);
      }
    }
    if (weg === "leitung") { const m = (i) => Math.max(...orte.map((o) => o[i])); pruefe(m(0) > m(6) && m(6) > m(12), "Wege: am heißen Ende schwingen die Teilchen nicht am stärksten"); pruefe(new Set(pakete).size === 5, "Wege: die Energiepfeile am Stab stehen still"); }
  }
}

// ════════════════ 2. Wand ════════════════

async function wand(page) {
  const STUFEN = [50, 100, 200, 500, 1000, 1500];
  for (const [stoff, d, Ta] of [["Ziegel", 20, 0], ["Beton", 5, -15], ["Mineralwolle", 20, -5], ["Holz", 40, 15], ["Beton", 40, 15], ["Mineralwolle", 5, 10], ["Ziegel", 37, -8]]) {
    await waehle(page, "wd-s", stoff); await stelle(page, "wd-d", d); await stelle(page, "wd-a", Ta);
    const wo = `Wand ${stoff}, ${d} cm, ${Ta} °C`, roh = await lies(page, "#wd-mount"), s = await rollen(page, "#wd-mount"), dT = 20 - Ta;
    const P = (x) => (LAMBDA[x] * 1 * dT) / (d / 100);
    // Nur die y-Achse hat Zahlen: ein Grad in Bildpunkten aus dem Gitter.
    // (Auch die Achse der Balken trägt einen Wert — sie gehört nicht zum Gitter.)
    const g = roh.gitter.filter((l) => l.wert <= 25).sort((a, b) => a.wert - b.wert), sy = (g[0].y - g[g.length - 1].y) / (g[g.length - 1].wert - g[0].wert), T = (y) => g[0].wert + (g[0].y - y) / sy;
    const [x0, y0, x1, y1, x2, y2, x3, y3] = roh.pfade.find((p) => p.rolle === "verlauf").z, w = s.wand[0];
    pruefe(nahe(T(y0), 20, 0.05) && nahe(T(y1), 20, 0.05) && nahe(T(y2), Ta, 0.05) && nahe(T(y3), Ta, 0.05), `${wo}: der Temperaturverlauf beginnt nicht bei 20 °C oder endet nicht bei ${Ta} °C`);
    pruefe(nahe(x1, w.x, 0.02) && nahe(x2, w.x + w.width, 0.02) && x0 < x1 && x3 > x2, `${wo}: die Temperatur fällt nicht genau innerhalb der Wand`);
    pruefe(nahe(w.width, 6 * d, 0.02), `${wo}: die Wand ist nicht ${d} cm dick gezeichnet`);
    const achse = s["achse-p"][0], max = achse["data-wert"], m = (achse.x2 - achse.x1) / max;
    pruefe(max === STUFEN.find((x) => x >= P("Beton") - 1e-9), `${wo}: die Achse endet bei ${max} W`);
    for (const x of ["Beton", "Ziegel", "Holz", "Mineralwolle"]) { const q = s[`strom-${x}`][0]; pruefe(nahe(q.width / m, P(x), max * 2e-4) && nahe(q.x, achse.x1, 0.01), `${wo}: der Balken von ${x} zeigt ${(q.width / m).toFixed(2)} W statt ${P(x).toFixed(2)}`); pruefe(/orange/.test(q.klasse) === (x === stoff), `${wo}: hervorgehoben ist nicht genau ${stoff}`); }
    const b = await textVon(page, "#wd-bilanz"), t = await textVon(page, "#wd-text");
    enthaelt(b, `${de(P(stoff))} W In der Wand`, wo); enthaelt(b, `um ${de(dT)} K auf ${d} cm`, wo); enthaelt(b, `${de(dT / d)} K je Zentimeter`, wo);
    if (stoff === "Mineralwolle") enthaelt(t, `flösse ${de(LAMBDA.Beton / LAMBDA.Mineralwolle, 0)}-mal so viel`, wo);
    else enthaelt(t, `Schon ${de((d * LAMBDA.Mineralwolle) / LAMBDA[stoff], 1)} cm Mineralwolle`, wo);
  }
}

// ════════════════ 3. Strahlung ════════════════

async function strahlung(page) {
  for (const [To, Tu, decke] of [[30, 5, "ohne"], [30, 5, "mit"], [25, 0, "ohne"], [10, 30, "ohne"], [20, 20, "mit"], [35, -20, "ohne"], [35, -20, "mit"], [12, 12, "ohne"]]) {
    await stelle(page, "st-o", To); await stelle(page, "st-u", Tu); await waehle(page, "st-d", decke);
    const wo = `Strahlung ${To}/${Tu} °C, ${decke} Decke`, roh = await lies(page, "#st-mount"), s = await rollen(page, "#st-mount"), w = welt(roh);
    const ab = Math.round(strahlt(To)), auf = Math.round(strahlt(Tu)), k = decke === "mit" ? 0.1 : 1, P = (ab - auf) * k * 1.8;
    for (const [x, y] of pfad(roh, w, "kurve")) pruefe(nahe(y, strahlt(x), 1.5), `${wo}: die Kurve zeigt bei ${x.toFixed(1)} °C ${y.toFixed(1)} statt ${strahlt(x).toFixed(1)} W/m²`);
    const [[xo, yo]] = pkt(roh, w, "punkt-o"), [[xu, yu]] = pkt(roh, w, "punkt-u");
    pruefe(nahe(xo, To, 0.05) && nahe(yo, ab, 1.5) && nahe(xu, Tu, 0.05) && nahe(yu, auf, 1.5), `${wo}: die Punkte liegen nicht auf der Kurve`);
    // Beide Pfeile im selben Maßstab, der eine nach außen, der andere nach innen.
    const a = s.ab[0], b = s.auf[0], m = (a.x2 - a.x1) / (ab * k);
    pruefe(m > 0 && nahe((b.x1 - b.x2) / m, auf * k, 0.3) && nahe(m, 0.16, 0.001), `${wo}: die Pfeile haben nicht denselben Maßstab`);
    pruefe(Boolean(s.folie) === (decke === "mit"), `${wo}: die Rettungsdecke ist ${s.folie ? "da" : "nicht da"}`);
    const bi = await textVon(page, "#st-bilanz"), t = await textVon(page, "#st-text");
    enthaelt(bi, `${ab} W/m²`, wo); enthaelt(bi, `${auf} W/m²`, wo); enthaelt(bi, `· 1,8 m² = ${de(P)} W`, wo);
    if (decke === "mit") enthaelt(bi, `0,1 · (${ab} − ${auf}) W/m² = ${de((ab - auf) * 0.1, 1)} W/m²`, wo); else enthaelt(bi, `${ab} − ${auf} = ${de(ab - auf)} W/m²`, wo);
    pruefe(P < 0 ? /nimmt mehr Strahlung auf/.test(t) : P === 0 ? /genauso viel zurück/.test(t) : P > 100 ? /kühlt aus/.test(t) : /weniger als die etwa 100 W/.test(t), `${wo}: bei ${P.toFixed(0)} W passt der Text nicht — „${t}“`);
  }
}

// ════════════════ 4. Wärmekapazität ════════════════

async function kapazitaet(page) {
  for (const [stoff, m, t] of [["Aluminium", 1, 5], ["Wasser", 1, 10], ["Eisen", 1, 10], ["Eisen", 3, 7.5], ["Sand", 1.5, 0], ["Speiseöl", 2.5, 3], ["Wasser", 3, 2]]) {
    await waehle(page, "wk-s", stoff); await stelle(page, "wk-m", m); await stelle(page, "wk-t", t);
    const wo = `Wärmekapazität ${stoff}, ${m} kg, ${t} min`, roh = await lies(page, "#wk-mount"), w = welt(roh), E = 200 * t * 60, dT = E / (C[stoff] * 1000 * m);
    const [[x0, y0], [x1, y1]] = pfad(roh, w, "gerade"), [[xs, ys]] = pkt(roh, w, "stand");
    pruefe(nahe(x0, 0, 0.01) && nahe(y0, 20, 0.1) && nahe(x1, 10, 0.01) && nahe((y1 - y0) / 600, 200 / (C[stoff] * 1000 * m), 0.0006), `${wo}: die Gerade hat nicht die Steigung ${(200 / (C[stoff] * 1000 * m)).toFixed(4)} K/s`);
    pruefe(nahe(xs, t, 0.02) && nahe(ys, 20 + dT, 0.4), `${wo}: der Punkt steht bei ${xs.toFixed(1)} min und ${ys.toFixed(1)} °C statt ${(20 + dT).toFixed(1)}`);
    const wasser = pfad(roh, w, "gerade-wasser");
    if (stoff === "Wasser") pruefe(wasser.length === 0, `${wo}: Wasser wird mit sich selbst verglichen`);
    else pruefe(nahe(wasser[1][1] - 20, 120000 / (4190 * m), 0.4) && wasser[1][1] < y1, `${wo}: die Gerade für Wasser stimmt nicht`);
    const b = await textVon(page, "#wk-bilanz"), tx = await textVon(page, "#wk-text");
    enthaelt(b, `200 W · ${de(t * 60)} s = ${de(E)} J = ${de(E / 1000)} kJ`, wo); enthaelt(b, `${de(dT, 1)} K, von 20 °C auf ${de(20 + dT, 1)} °C`, wo);
    if (t === 0) enthaelt(tx, "Noch ist nichts geheizt", wo);
    else if (stoff !== "Wasser") enthaelt(tx, `erwärmt sich um ${de(dT, 1)} K, Wasser nur um ${de(E / (4190 * m), 1)} K. Das ist das ${de(4.19 / C[stoff], 1)}-Fache`, wo);
  }
}

// ════════════════ 5. Mischen ════════════════

async function mischen(page) {
  for (const [stoff, m1, T1, m2, a] of [["Wasser", 0.5, 90, 0.8, 40], ["Eisen", 1, 95, 0.2, 100], ["Aluminium", 0.3, 40, 1, 75], ["Wasser", 0.4, 60, 0.4, 100], ["Wasser", 1, 80, 0.2, 100], ["Eisen", 0.2, 95, 1, 0], ["Aluminium", 0.7, 65, 0.6, 5]]) {
    await waehle(page, "mi-s", stoff); await stelle(page, "mi-m1", m1); await stelle(page, "mi-t1", T1); await stelle(page, "mi-m2", m2); await stelle(page, "mi-a", a);
    const wo = `Mischen ${m1} kg ${stoff} ${T1} °C, ${m2} kg Wasser, ${a} %`, roh = await lies(page, "#mi-mount"), s = await rollen(page, "#mi-mount"), w = welt(roh);
    const C1 = C[stoff] * m1, C2 = 4.19 * m2;
    // Die Mischtemperatur durch Halbieren: Bei ihr ist abgegeben = aufgenommen.
    let u = 15, o = T1;
    for (let i = 0; i < 60; i++) { const x = (u + o) / 2; if (C1 * (T1 - x) > C2 * (x - 15)) u = x; else o = x; }
    const h1 = T1 - ((T1 - u) * a) / 100, h2 = 15 + ((u - 15) * a) / 100, E = C1 * (T1 - h1);
    const re = (q) => ({ b: q.width / w.sx, h: q.height / w.sy, l: w.X(q.x), o: w.Y(q.y) });
    const wa = re(s.warm[0]), ka = re(s.kalt[0]);
    pruefe(nahe(wa.b, C1, 0.02) && nahe(ka.b, C2, 0.02) && nahe(wa.l, 0, 0.02) && nahe(ka.l, C1, 0.02), `${wo}: die Rechtecke sind nicht c · m breit`);
    pruefe(nahe(wa.o, h1, 0.1) && nahe(wa.h, h1, 0.1) && nahe(ka.o, h2, 0.1) && nahe(ka.h, h2, 0.1), `${wo}: die Rechtecke stehen bei ${wa.o.toFixed(1)} und ${ka.o.toFixed(1)} °C statt ${h1.toFixed(1)} und ${h2.toFixed(1)}`);
    if (a > 0) {
      const ab = re(s.abgegeben[0]), au = re(s.aufgenommen[0]);
      pruefe(nahe(ab.b * ab.h, au.b * au.h, 0.03 * ab.b * ab.h + 0.3) && nahe(ab.b * ab.h, E, 0.02 * E + 0.3), `${wo}: abgegeben ${(ab.b * ab.h).toFixed(1)} kJ, aufgenommen ${(au.b * au.h).toFixed(1)} kJ, gerechnet ${E.toFixed(1)}`);
      pruefe(nahe(ab.o, T1, 0.1) && nahe(au.o - au.h, 15, 0.1), `${wo}: die Flächen beginnen nicht bei den Anfangstemperaturen`);
    } else pruefe(!s.abgegeben && !s.aufgenommen, `${wo}: vor dem Ausgleich ist schon Energie geflossen`);
    pruefe(pfad(roh, w, "mitte").every(([, y]) => nahe(y, u, 0.1)), `${wo}: die Linie der Mischtemperatur liegt falsch`);
    const b = await textVon(page, "#mi-bilanz"), t = await textVon(page, "#mi-text");
    enthaelt(b, `(${T1} − ${de(h1)}) K`, wo); enthaelt(b, `(${de(h2)} − 15) K`, wo); enthaelt(b, `${de(u, 1)} °C`, wo);
    pruefe((b.match(new RegExp(`${de(E, 1).replace(/[.]/g, "\\.")} kJ`, "g")) || []).length >= 2, `${wo}: ${de(E, 1)} kJ steht nicht auf beiden Seiten — „${b}“`);
    if (a === 100) pruefe(C1 < C2 - 1e-9 ? /das Wasser, hat sich weniger/.test(t) : C1 > C2 + 1e-9 ? /der warme Körper, hat sich weniger/.test(t) : /genau in der Mitte/.test(t), `${wo}: der Text passt nicht — „${t}“`);
  }
}

// ════════════════ 6. Thermoskanne ════════════════

async function kanne(page) {
  const V = { d: [0.6, 0.02], v: [0.5, 0.01], s: [0.3, 0.015] }, ja = (x) => (x ? "mit" : "ohne");
  for (const [d, v, s, t] of [[0, 0, 0, 1], [1, 1, 1, 0], [1, 1, 1, 12], [0, 0, 0, 12], [1, 0, 0, 3], [0, 1, 1, 2.5], [1, 1, 0, 6], [1, 0, 1, 0], [0, 0, 1, 0]]) {
    await waehle(page, "tk-d", ja(d)); await waehle(page, "tk-v", ja(v)); await waehle(page, "tk-s", ja(s)); await stelle(page, "tk-t", t);
    const wo = `Thermoskanne ${ja(d)}/${ja(v)}/${ja(s)}, ${t} h`, roh = await lies(page, "#tk-mount"), r = await rollen(page, "#tk-mount"), w = welt(roh);
    const ks = [V.d[d], V.v[v], V.s[s]], k = ks[0] + ks[1] + ks[2], T = (h) => 20 + 70 * Math.exp((-k * h * 3600) / 4190), dT = T(t) - 20;
    for (const [x, y] of pfad(roh, w, "kurve")) pruefe(nahe(y, T(x), 0.45), `${wo}: die Kurve zeigt nach ${x.toFixed(1)} h ${y.toFixed(1)} °C statt ${T(x).toFixed(1)}`);
    const [[xs, ys]] = pkt(roh, w, "stand");
    pruefe(nahe(xs, t, 0.05) && nahe(ys, T(t), 0.45), `${wo}: der Punkt steht nicht auf der Kurve`);
    const b = [r["band-oeffnung"][0].width, r["band-wand"][0].height, r["band-strahlung"][0].height];
    b.forEach((x, i) => pruefe(nahe(x / 0.8, ks[i] * dT, 0.01 * ks[i] * dT + 0.05), `${wo}: Band ${i + 1} zeigt ${(x / 0.8).toFixed(2)} W statt ${(ks[i] * dT).toFixed(2)}`));
    pruefe(Boolean(r.deckel) === Boolean(d) && Boolean(r.doppelwand) === Boolean(v), `${wo}: Deckel oder Doppelwand im Bild passen nicht zur Auswahl`);
    const bi = await textVon(page, "#tk-bilanz"), tx = await textVon(page, "#tk-text"), P = z((bi.match(/≈ ([\d,]+) W Bliebe/) || [])[1]);
    // Die Minutenschritte der Seite weichen bei der offenen Kanne um gut ein Prozent von der genauen Lösung ab.
    pruefe(nahe(P, k * dT, 0.06 + 0.015 * k * dT), `${wo}: der Energiestrom ${P} W ist nicht ${(k * dT).toFixed(2)} W`);
    pruefe(nahe(z((bi.match(/≈ ([\d,]+) K je Stunde/) || [])[1]), (P * 3600) / 4190, 0.051), `${wo}: die Abkühlung je Stunde passt nicht zum Energiestrom`);
    pruefe(nahe(z((bi.match(/Tee: ([\d,]+) °C/) || [])[1]), T(t), 0.45), `${wo}: der Tee hat nicht ${T(t).toFixed(1)} °C`);
    if (d && v && s) enthaelt(tx, "Alle drei Wege sind versperrt", wo);
    else if (!d && !v && !s) enthaelt(tx, "Nichts hält die Energie auf", wo);
    else enthaelt(tx, `läuft jetzt über ${["die Öffnung", "die Wand", "die Strahlung"][ks.indexOf(Math.max(...ks))]}`, wo);
  }
}

// ════════════════ 7. Kühlen ════════════════

// Eigene Werte: thermischer Widerstand in K/W, Energie je Kelvin in J/K, Farbe und Name im Bild.
const KUEHL = { ohne: [8, 20, "ohne"], koerper: [1, 400, "Kühlkörper"], luefter: [0.4, 400, "mit Lüfter"] };
// Geschlossene Lösung: ϑ = 20 + R · P · (1 − e^(−t : (R · C))); reicht das über 100 °C hinaus, bleibt es ab da bei 100 °C.
const heiss = (art, P, s) => { const [R, C] = KUEHL[art]; return Math.min(100, 20 + R * P * (1 - Math.exp(-s / (R * C)))); };
const voll = (art, P) => { const [R, C] = KUEHL[art]; return R * P > 80 ? -R * C * Math.log(1 - 80 / (R * P)) : Infinity; };   // s bis 100 °C
async function kuehlen(page) {
  for (const [art, P, t] of [["ohne", 65, 2], ["ohne", 5, 0], ["ohne", 10, 30], ["koerper", 65, 5], ["koerper", 65, 30], ["koerper", 150, 4], ["koerper", 150, 9], ["luefter", 150, 30], ["luefter", 95, 1.5], ["luefter", 5, 12]]) {
    await waehle(page, "ku-a", art); await stelle(page, "ku-p", P); await stelle(page, "ku-t", t);
    const wo = `Kühlen ${art}, ${P} W, ${t} min`, roh = await lies(page, "#ku-mount"), r = await rollen(page, "#ku-mount"), w = welt(roh);
    const [R] = KUEHL[art], T = heiss(art, P, t * 60), ab = (T - 20) / R, tv = voll(art, P), gedrosselt = t * 60 > tv, zu = gedrosselt ? 80 / R : P;
    for (const [name] of Object.entries(KUEHL)) {
      const kurve = pfad(roh, w, name === art ? "kurve" : `blass-${name}`);
      pruefe(kurve.length > 200, `${wo}: die Kurve „${name}“ hat nur ${kurve.length} Punkte`);
      for (const [x, y] of kurve) pruefe(nahe(y, heiss(name, P, x * 60), 1.2), `${wo}: „${name}“ zeigt nach ${x.toFixed(2)} min ${y.toFixed(1)} °C statt ${heiss(name, P, x * 60).toFixed(1)}`);
    }
    const [[xs, ys]] = pkt(roh, w, "stand");
    pruefe(nahe(xs, t, 0.05) && nahe(ys, T, 0.6), `${wo}: der Punkt steht bei ${xs.toFixed(1)} min, ${ys.toFixed(1)} °C statt ${T.toFixed(1)}`);
    pruefe(pfad(roh, w, "grenze").every(([, y]) => nahe(y, 100, 0.1)), `${wo}: die Grenze liegt nicht bei 100 °C`);
    // Bänder in demselben Maßstab: 0,5 Bildpunkte je Watt; im Gleichgewicht sind sie gleich breit.
    pruefe(nahe(r["band-zu"][0].width / 0.5, zu, 0.01) && nahe(r["band-ab"][0].width / 0.5, ab, 0.6 / R + 0.02), `${wo}: die Bänder zeigen ${(r["band-zu"][0].width / 0.5).toFixed(1)} W hinein und ${(r["band-ab"][0].width / 0.5).toFixed(1)} W hinaus statt ${zu.toFixed(1)} und ${ab.toFixed(1)}`);
    pruefe(r["band-zu"][0].width >= r["band-ab"][0].width - 0.01, `${wo}: hinaus fließt mehr als hinein`);
    pruefe(Boolean(r.kuehlkoerper) === (art !== "ohne") && (r.rippe || []).length === (art === "ohne" ? 0 : 9) && Boolean(r.luefter) === (art === "luefter"), `${wo}: Kühlkörper oder Lüfter im Bild passen nicht zur Auswahl`);
    const b = await textVon(page, "#ku-bilanz"), x = await textVon(page, "#ku-text"), TT = z((b.match(/Luft: ([\d,]+) °C − 20 °C/) || [])[1]);
    pruefe(nahe(TT, T, 0.6), `${wo}: die Bilanz nennt ${TT} °C statt ${T.toFixed(1)}`);
    enthaelt(b, `− 20 °C = ${de(TT - 20, 1)} K`, wo); enthaelt(b, `hinein: ${de(zu, 1)} W${gedrosselt ? " (gedrosselt)" : ""}`, wo);
    pruefe(nahe(z((b.match(/[=≈] ([\d,]+) W/) || [])[1]), (TT - 20) / R, 0.06 / R + 0.05), `${wo}: der Energiestrom hinaus passt nicht zu ΔT : R`);
    enthaelt(b, `20 °C + ${de(R)} K/W · ${de(P)} W = ${de(20 + R * P)} °C${R * P > 80 ? " — zu heiß" : ""}`, wo);
    if (gedrosselt) {
      const m = x.match(/^Nach ([\d,]+) (s|min) waren 100 °C erreicht/);
      pruefe(m && nahe(z(m[1]) * (m[2] === "min" ? 60 : 1), tv, m[2] === "min" ? 6 : 2), `${wo}: „${x.slice(0, 60)}“ — 100 °C sind nach ${tv.toFixed(0)} s erreicht`);
      enthaelt(x, `drosselt sich auf ${de(80 / R)} W`, wo);
    } else enthaelt(x, t === 0 ? "Noch fließt nichts ab" : P - ab < 0.02 * P ? `Die Temperatur bleibt bei ${de(T, 0)} °C` : "Es kommt mehr Energie hinein, als abfließt", wo);
  }
}

// ════════════════ 8. Joule (optional) ════════════════

async function joule(page) {
  let teil = null;
  for (const [s, mw] of [[0, 6], [4, 6], [1.6, 2], [32, 6], [32, 2], [10.4, 10], [31.2, 3]]) {
    await stelle(page, "jo-s", s); await stelle(page, "jo-m", mw);
    const wo = `Joule ${s} m, ${mw} kg`, r = await rollen(page, "#jo-mount"), E = 26 * 9.81 * s, dT = E / (4190 * mw);
    const n = Math.max(1, Math.ceil(s / 1.6 - 1e-9)), fall = s - 1.6 * (n - 1);
    pruefe(nahe(r.gewicht[0].y - 70, 100 * fall, 0.02), `${wo}: die Gewichte hängen ${((r.gewicht[0].y - 70) / 100).toFixed(2)} m tief statt ${fall.toFixed(2)}`);
    const st = r.teilstrich.slice().sort((a, b) => a["data-wert"] - b["data-wert"]), px = st[0].y1 - st[st.length - 1].y1;
    pruefe(nahe(r.thermometer[0].height / px, dT, 0.002) && nahe(r.thermometer[0].y + r.thermometer[0].height, st[0].y1, 0.02) && dT <= 1.001, `${wo}: das Thermometer zeigt ${(r.thermometer[0].height / px).toFixed(3)} K statt ${dT.toFixed(3)}`);
    const b = await textVon(page, "#jo-bilanz"), t = await textVon(page, "#jo-text");
    enthaelt(b, `· ${de(s)} m`, wo); enthaelt(b, `${de(E, 0)} J`, wo); enthaelt(b, `${de(dT, 3)} K`, wo);
    if (s > 0) { enthaelt(t, `zum ${n}. Mal`, wo); enthaelt(t, `${de(dT)} K wärmer`, wo); }
    teil = t;
  }
  pruefe(teil.length > 50, "Joule: kein Text");
}

// ════════════════ Tabellen und Beispiele ════════════════

async function beispiele(page) {
  const hat = async (sec, art, liste, n = 0) => { const t = await kasten(page, sec, art, n); for (const x of liste) pruefe(t.includes(x), `Beispiel in ${sec} (${art}): „${x}“ fehlt — „${t.slice(0, 300)}“`); };
  const tab = await page.evaluate(() => [...document.querySelectorAll(".wissen-box .wt-tabelle")].map((t) => { const r = [...t.rows].map((tr) => [...tr.cells].map((c) => c.textContent.trim())); return r[0].slice(1).map((n, i) => [n, r[1][i + 1]]); }));
  pruefe(tab.length === 4, `Tabellen: ${tab.length} statt 4`);
  pruefe(tab[0].length === 8 && tab[0].every(([n, w]) => z(w) === LAMBDA[n]), `Tabelle der Wärmeleitfähigkeit: ${JSON.stringify(tab[0])}`);
  pruefe(tab[2].length === 9 && tab[2].every(([n, w]) => z(w) === C[n]), `Tabelle der Wärmekapazität: ${JSON.stringify(tab[2])}`);
  // U-Werte aus den Schichten: 1 : (Übergang innen 0,13 + Schichten + Übergang außen 0,04) — die alte Ziegelwand (36 cm) und die Einfachscheibe (4 mm).
  const u = (r) => 1 / (0.17 + r), U = Object.fromEntries(tab[1].map(([n, w]) => [n, z(w)]));
  pruefe(nahe(u(0.36 / 0.8), U["alte Ziegelwand"], 0.05) && nahe(u(0.004), U["Fenster, eine Scheibe"], 0.1) && nahe(u(0.36 / 0.8 + 0.155 / 0.035), U["gedämmte Wand"], 0.01) && U["Fenster, drei Scheiben"] === 0.8, `U-Werte: ${JSON.stringify(U)} passen nicht zu den Schichten`);

  await hat("sec-wege", "beispiel-box", [`${de(1200 * 3600)} J = ${de((1200 * 3600) / 1000)} kJ`, "1,2 kW · 1 h = 1,2 kWh"]);
  await hat("sec-leitung", "beispiel-box", ["ΔT = 25 K", `${de(1.6 * 12 * 25)} W`, `${de(0.2 * 12 * 25)} W`, `spart ${de(1.4 * 12 * 25)} W`, `${de(420 * 24)} Wh ≈ ${de(420 * 24 / 1000, 1)} kWh`]);
  const ab = Math.round(strahlt(25)), auf = Math.round(strahlt(0));
  await hat("sec-strahlung", "beispiel-box", [`${ab} W/m² ab, ${auf} W/m² auf, Unterschied ${ab - auf} W/m²`, `≈ ${de((ab - auf) * 1.8, 0)} W`, `rund ${de((ab - auf) * 0.18, 0)} W`]);
  await hat("sec-strahlung", "achtung-box", [`Faktor ist ${de(313 / 293, 3)}`, `≈ ${((313 / 293) ** 4).toFixed(2).replace(".", ",")}-Fache`]);
  await hat("sec-waermekapazitaet", "beispiel-box", [`≈ ${de(4.19 * 1.5 * 85, 0)} kJ`, `= ${de((4.19 * 1.5 * 85) / 2, 0)} s`]);
  pruefe(nahe((4.19 * 1.5 * 85) / 2 / 60, 4.45, 0.05), "Beispiel Wasserkocher: „knapp viereinhalb Minuten“ stimmt nicht");
  await hat("sec-mischen", "beispiel-box", [`${60 * 70 + 90 * 15} : 150 °C = ${(60 * 70 + 90 * 15) / 150} °C`, `· 33 kJ ≈ ${de(4.19 * 60 * 33, 0)} kJ`, `· 22 kJ ≈ ${de(4.19 * 90 * 22, 0)} kJ`]);
  pruefe(C.Wasser / C.Eisen > 9 && C.Wasser / C.Eisen < 9.6, "Achtung-Kasten Mischen: „mehr als neunmal“ stimmt nicht");
  await hat("sec-thermoskanne", "beispiel-box", ["0,045 W je Kelvin", `= ${de(0.045 * 70)} W`, `= ${de(3.15 * 3600)} J ≈ ${de(11.34, 1)} kJ`, `≈ ${de(11.34 / 4.19, 1)} K`, `= ${de(1.4 * 70)} W`]);
  // Kühlen: zulässiger Widerstand, beide Kühler, der Luftspalt und die Paste — mit der Wärmeleitfähigkeit der eigenen Tabelle.
  const spalt = 5e-5 / (LAMBDA["ruhende Luft"] * 1e-3), paste = 5e-5 / (5 * 1e-3);
  await hat("sec-kuehlen", "beispiel-box", [`R = 60 K : 95 W ≈ ${de(60 / 95)} K/W`, `25 °C + 95 K = ${de(25 + KUEHL.koerper[0] * 95)} °C`, `25 °C + ${de(KUEHL.luefter[0] * 95)} K = ${de(25 + KUEHL.luefter[0] * 95)} °C`]);
  await hat("sec-kuehlen", "beispiel-box", [`= ${de(spalt)} K/W, fünfmal so viel`, `sind es ${de(paste)} K/W`, `der Spalt ${de(65 * spalt)} K aus, die Paste nur ${de(65 * paste)} K`], 1);
  pruefe(nahe(spalt / KUEHL.luefter[0], 5, 1e-9), "Beispiel Paste: „fünfmal so viel wie der ganze Kühler“ stimmt nicht");
  const verg = await page.evaluate(() => [...document.querySelector("#sec-kuehlen .wt-tabelle").rows].map((tr) => [...tr.cells].map((c) => c.textContent.trim())));
  pruefe(verg.length === 6 && verg[1][1] === "groß" && verg[1][2] === "klein" && /schlecht/.test(verg[2][1]) && /gut: Kupfer, Aluminium/.test(verg[2][2]) && verg[3][1] === "dick" && verg[3][2] === "dünn" && verg[4][1] === "klein" && /^groß/.test(verg[4][2]) && verg[5][1] === "ruht", `Vergleich Dämmen und Kühlen: ${JSON.stringify(verg)}`);
  await hat("sec-joule", "beispiel-box", [`≈ ${de(26 * 9.81 * 32, 0)} J ≈ ${de((26 * 9.81 * 32) / 1000)} kJ`, `≈ ${de((26 * 9.81 * 32) / (4190 * 6), 3)} K`]);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 8, {
    "quiz-wege": (o) => o === "Leitung im Boden, Konvektion in der Suppe, Strahlung zur Hand",
    "quiz-leitung": (o) => nahe(z((o.match(/^([\d,]+) cm$/) || [])[1]), (20 * LAMBDA.Holz) / LAMBDA.Beton, 0.051),
    "quiz-strahlung": (o) => /16-mal/.test(o) && nahe((600 / 300) ** 4, 16, 1e-9),
    "quiz-waermekapazitaet": (o) => /nur etwa ein Fünftel der Energie/.test(o) && nahe(C.Sand / C.Wasser, 0.2, 0.005),
    "quiz-mischen": (o) => { const T = (0.45 * 100 + 4.19 * 20) / (0.45 + 4.19); return nahe(T, 27.8, 0.06) && /^knapp 28 °C$/.test(o); },
    "quiz-thermoskanne": (o) => /hält ihn kalt/.test(o),
    "quiz-kuehlen": (o) => /genau 65 W an die Luft/.test(o),
    "quiz-joule": (o) => /Lageenergie der Gewichte steckt danach als innere Energie im Wasser/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// werkzeug-streuung.js mit 20 Zügen: n ≈ 222, 171, 980, 236, 354, 201, 928, 74, 1355, 1464, 6567, 1742
const SCHRANKE = [14, 14, 17, 14, 15, 14, 17, 11, 17, 17, 17, 17];
const FENSTER = { "ein altes Fenster mit nur einer Scheibe": 5.8, "ein altes Fenster mit zwei Scheiben": 2.8, "ein neueres Fenster mit zwei Scheiben": 1.3, "ein modernes Fenster mit drei Scheiben": 0.8, "eine alte Haustür": 3.5, "eine neue Haustür": 1.2 };
const DAEMM = { Beton: 2, Ziegel: 0.8, Lehm: 0.6, Holz: 0.13, Porenbeton: 0.1, Kork: 0.045, Schafwolle: 0.04, Mineralwolle: 0.035 };
async function aufgaben(page) {
  const auf = [
    ["E1 Wasser im Kessel", (f) => {
      const m = f.match(/^([\d,]+) kg Wasser .* von (\d+) °C auf (\d+) °C/);
      if (!m) return null;
      const kg = z(m[1]), a = Number(m[2]), b = Number(m[3]);
      return { richtig: 4.19 * kg * (b - a), toleranz: 0.51, falsch: [[4.19 * kg * b, "nicht die Endtemperatur"], [4.19 * (b - a), "Die Masse fehlt"], [kg * (b - a), "spezifische Wärmekapazität"], [(kg * (b - a)) / 4.19, "Durch c geteilt"]] };
    }],
    ["E2 Fenster", (f) => {
      const m = f.match(/^Durch (.+?) \(U-Wert ([\d,]+) W\/\(m²·K\)\) mit ([\d,]+) m² .* 20 °C, außen (−?\d+) °C/);
      if (!m) return null;
      const U = z(m[2]), A = z(m[3]), T = z(m[4]);
      pruefe(FENSTER[m[1]] === U, `E2: ${m[1]} hat nicht den U-Wert ${U}`);
      return { richtig: U * A * (20 - T), toleranz: 0.11, falsch: [[T < 0 ? U * A * (20 + T) : NaN, "Vorsicht mit dem Minuszeichen"], [T === 0 ? NaN : U * A * 20, "nicht die Innentemperatur"], [U * (20 - T), "Die Fläche fehlt"], [A * (20 - T), "Der U-Wert fehlt"]].filter((x) => Number.isFinite(x[0])) };
    }],
    ["E3 Wie warm", (f) => {
      const m = f.match(/nimmt ([\d,]+) W auf .* Widerstand ([\d,]+) K\/W .* Die Luft hat (\d+) °C/);
      if (!m) return null;
      const P = z(m[1]), R = z(m[2]), L = Number(m[3]);
      pruefe(L + P * R <= 100, `E3: ${L + P * R} °C ist zu heiß`);
      return { richtig: L + P * R, toleranz: 0.11, falsch: [[P * R, "nur der Unterschied zur Luft"], [L + P / R, "Malnehmen, nicht teilen"], [L + P, "Der thermische Widerstand fehlt"], [L + R, "Die Leistung fehlt"]] };
    }],
    ["M1 Welcher Stoff", (f) => {
      const m = f.match(/Masse ([\d,]+) kg wird die Energie ([\d,.]+) kJ .* von 20 °C auf (\d+) °C/);
      if (!m) return null;
      const kg = z(m[1]), E = z(m[2]), dT = Number(m[3]) - 20, c = E / (kg * dT);
      pruefe(Object.entries(C).some(([, x]) => nahe(x, c, 1e-6)), `M1: c = ${c} steht nicht in der Tabelle`);
      return { richtig: c, toleranz: 0.0051, falsch: [[1 / c, "Umgekehrt geteilt"], [E / dT, "durch die Masse teilen"], [E / (kg * (20 + dT)), "nicht die Endtemperatur"], [E / kg, "durch ΔT teilen"]],
        pruefe: (t) => { const s = Object.keys(C).find((x) => nahe(C[x], c, 1e-6)); return t.includes(`Das ist ${s}`) ? null : `nennt nicht ${s}`; } };
    }],
    ["M2 Gleich gut gedämmt", (f) => {
      const m = f.match(/^Eine Schicht (\S+) \(λ = ([\d,]+) W\/\(m·K\)\) ist (\d+) cm dick\. Wie viele Zentimeter (\S+) \(λ = ([\d,]+)/);
      if (!m) return null;
      const l1 = z(m[2]), d = Number(m[3]), l2 = z(m[5]);
      pruefe(DAEMM[m[1]] === l1 && DAEMM[m[4]] === l2, `M2: λ von ${m[1]} oder ${m[4]} stimmt nicht`);
      return { richtig: (d * l2) / l1, toleranz: 0.021, falsch: [[(d * l1) / l2, "Umgekehrt"], [d, "Gleich dick heißt nicht gleich gut"], [d * l2, "durch λ des ersten Stoffs"]] };
    }],
    ["M3 Kühler", (f) => {
      const m = f.match(/nimmt (\d+) W auf und darf höchstens (\d+) °C heiß werden\. .* hat (\d+) °C/);
      if (!m) return null;
      const P = Number(m[1]), h = Number(m[2]), L = Number(m[3]);
      return { richtig: (h - L) / P, toleranz: 0.0051, falsch: [[h / P, "nicht die Höchsttemperatur"], [P / (h - L), "Umgekehrt geteilt"], [L / P, "zwischen Höchsttemperatur und Luft"]] };
    }],
    ["S1 Mischtemperatur", (f) => {
      const m = f.match(/^In ([\d,]+) kg Wasser mit (\d+) °C kommt (heißes Wasser|ein (\S+)stück) mit ([\d,]+) kg und (\d+) °C/);
      if (!m) return null;
      const m2 = z(m[1]), T2 = Number(m[2]), s = m[4] || "Wasser", c = C[s], m1 = z(m[5]), T1 = Number(m[6]);
      const T = (c1, a, b) => (c1 * a * T1 + 4.19 * b * T2) / (c1 * a + 4.19 * b);
      const r = T(c, m1, m2), ohne = (m1 * T1 + m2 * T2) / (m1 + m2), falsch = [[r - T2, "nur der Anstieg"]];
      if (s !== "Wasser") { falsch.unshift([ohne, "Die Wärmekapazitäten fehlen"]); enthaelt(f, `${s}: c = ${de(c)} kJ/(kg·K)`, "S1"); }
      if (m1 !== m2) falsch.push([(T1 + T2) / 2, "Die Mitte stimmt nur"], [T(c, m2, m1), "Die Massen sind vertauscht"]);
      return { richtig: r, toleranz: 0.11, falsch };
    }],
    ["S2 Strahlung", (f) => {
      const m = f.match(/^Bei (\d+) °C strahlt .+? etwa ([\d.]+) W je m² ab\. .* auf (\d+) °C erhitzt/);
      if (!m) return null;
      const a = Number(m[1]), S = z(m[2]), b = Number(m[3]), k = (b + 273) / (a + 273), q = k ** 4;
      pruefe(nahe(S, strahlt(a), 0.51), `S2: bei ${a} °C sind es nicht ${S} W/m²`);
      const F = [[k, "vierten Potenz"], [k * k, "viermal der Faktor"], [4 * k, "nicht mal 4"], [(b / a) ** 4, "zuerst in Kelvin"]];
      return { felder: [q, q * S], toleranz: 1e-6, falschFelder: F.flatMap(([x, t]) => [[0, x, t], [1, x * S, t]]) };
    }],
    ["S3 Schicht", (f) => {
      const m = f.match(/liegt (.+?) \(λ = ([\d,]+) W\/\(m·K\)\), ([\d,]+) mm dick auf ([\d,]+) cm²\. Es fließen (\d+) W/);
      if (!m) return null;
      // In Millimetern gerechnet: λ in W/(mm·K), A in mm².
      const l = z(m[2]) / 1000, d = z(m[3]), A = z(m[4]) * 100, P = Number(m[5]), R = d / (l * A);
      return { felder: [R, R * P], toleranz: 1e-6, falschFelder: [[0, R / 100, "sondern 0,0001 m²"], [0, R * 1000, "in Meter umrechnen"], [0, 1 / R, "Umgekehrt"], [0, R * z(m[2]), "Die Wärmeleitfähigkeit λ fehlt"], [1, P / R, "Malnehmen"], [1, R, "Das ist der Widerstand"]] };
    }],
    ["K1 Dämmung", (f) => {
      const m = f.match(/sind (\d+) m² groß und haben den U-Wert ([\d,]+) W.* senkt ihn auf ([\d,]+) W.* Heizzeit von (\d+) Tagen ist es innen im Mittel (\d+) K wärmer .* kostet 0,12 €/);
      if (!m) return null;
      const A = Number(m[1]), Ua = z(m[2]), Un = z(m[3]), tage = Number(m[4]), dT = Number(m[5]);
      const E = (Ua * A * dT * 86400) / 3.6e6, N = (Un * A * dT * 86400) / 3.6e6, S = (E - N) * tage;
      return { felder: [E, S, S * 0.12], toleranz: 1e-6, falschFelder: [[0, E * 1000, "Wattstunden"], [0, E / 24, "die Leistung in kW"], [0, N, "nach dem Dämmen"], [1, E * tage, "Verbrauch vorher"], [1, N * tage, "Verbrauch danach"], [1, S / tage, "an einem Tag"], [2, E * tage * 0.12, "Kosten vorher"], [2, S / 0.12, "Malnehmen"], [2, S * 12, "Das sind Cent"]] };
    }],
    ["K2 Isolierkannen", (f) => {
      const m = f.match(/: ([\d,]+) kg Tee .* in (\d+) h von (\d+) °C auf (\d+) °C ab/);
      if (!m) return null;
      const kg = z(m[1]), t = Number(m[2]), a = Number(m[3]), b = Number(m[4]), E = 4.19 * kg * (a - b), P = E / (3.6 * t), diff = (a + b) / 2 - 20;
      return { felder: [E, P, P / diff], toleranz: 1e-6, falschFelder: [[0, 4.19 * kg * a, "um wie viel Kelvin"], [0, 4.19 * (a - b), "Die Masse fehlt"], [0, kg * (a - b), "Die Wärmekapazität"], [1, E / t, "Kilojoule je Stunde"], [1, E / 3.6, "Noch durch"], [1, P * 60, "3600 s, nicht 60 s"], [2, P / (a - b), "zwischen Tee und Zimmer"], [2, P / ((a + b) / 2), "Zimmertemperatur ab"], [2, P * diff, "nicht malgenommen"]] };
    }],
    ["K3 Ventilator", (f) => {
      const m = f.match(/mit je ([\d,]+) kg Wasser von (\d+) °C .* überall 20 °C\. Nach (\d+) min zeigen die Thermometer (\d+) °C und (\d+) °C/);
      if (!m) return null;
      const kg = z(m[1]), a = Number(m[2]), s = Number(m[3]) * 60, b1 = Number(m[4]), b2 = Number(m[5]), W = (x) => (4190 * kg * x) / s;
      const P1 = W(a - b1), P2 = W(a - b2), U = (a + b2) / 2 - 20;
      pruefe(P2 > 1.7 * P1, "K3: der Ventilator wirkt kaum");
      return { felder: [P1, P2, U / P2], toleranz: 1e-6, falschFelder: [[0, P1 * 60, "Minuten in Sekunden"], [0, P1 / 1000, "Das sind Kilowatt"], [0, P1 / kg, "Die Masse fehlt"], [0, W(b1), "nicht die Endtemperatur"], [1, P2 * 60, "Minuten in Sekunden"], [1, P1, "in ruhender Luft"], [1, P2 - P1, "durch den Ventilator dazukommt"], [2, P2 / U, "Umgekehrt geteilt"], [2, (a - b2) / P2, "nicht die Abkühlung"], [2, (a + b2) / 2 / P2, "Zieh die Lufttemperatur ab"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-wege", "sec-leitung", "sec-strahlung", "sec-waermekapazitaet", "sec-mischen", "sec-thermoskanne", "sec-kuehlen", "sec-joule"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 8, brot: "1. Energie wird übertragen",
    klasse: 10, einheit: "waermetransporte", einheitKarte: "1. Wärmetransporte und ihre Beeinflussung", praefix: "wt",
    karten: [["physik/klasse-10/waermetransporte/index.html", "energietransport.html", "1. Energie wird übertragen"]],
    optional: ["sec-joule"], optionalKaesten: ["Der Versuch von Joule"],
    nurOptional: /Joule(?:s\b| (?:maß|ließ|brauchte))|Versuch(?:e)? von (?:Mayer|Joule)|Stirling/,
    formeln: ["P = E : t", "Wärmestrahlung", "Mischtemperatur", "Thermoskanne", "Kühlen", "ΔT = R · P", "E = c · m · ΔT", "P = U · A · ΔT"],
    groessen: [["J", /wird in Joule \(J\)/], ["P", /der Energiestrom P in Watt \(W\)/], ["W", /in Watt \(W\): 1 W = 1 J\/s/], ["λ", /Wärmeleitfähigkeit λ \(Lambda\)/], ["ΔT", /Temperaturunterschied ΔT/], ["d", /Dicke d der Wand/], ["U", /den U-Wert in W\/\(m²·K\)/], ["K/W", /thermische Widerstand R in Kelvin je Watt \(K\/W\)/], ["drosselt", /Ab 100 °C drosselt sich der Prozessor selbst/], ["Rettungsdecke", /Eine Rettungsdecke ist eine hauchdünne Folie/]],
  });
  // Kein Vorgriff: weder Entropie noch thermische Maschinen (Thema 2), keine Exponentialfunktion, keine Schaltungen (TF 9).
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Entropie|Wirkungsgrad(?!<)|Wärmepumpe|Kühlschrank|[Ee]xponential|Ohmsch|Reihenschaltung|Newtonsches Abkühl|Logarithm/g) || [];
  pruefe(m.every((x) => x === "Wirkungsgrad") && m.length <= 1, `Gerüst: ${m.join(", ")} greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["wege", wege], ["wand", wand], ["strahlung", strahlung], ["kapazitaet", kapazitaet], ["mischen", mischen], ["kanne", kanne], ["kuehlen", kuehlen],
  ["joule", joule], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben", aufgaben],
], ".wt-kurve, .wt-achse, .wt-hilfe, .wt-boden, .wt-rahmen, .wt-folie", async (page) => {
  await waehle(page, "st-d", "mit"); await waehle(page, "tk-s", "mit");
});
