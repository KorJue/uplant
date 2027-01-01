// Fachliche Prüfung zu „Wie breitet Licht sich aus?“ (Physik, Klasse 7, Optische Phänomene an Grenzflächen, Thema 1).
//
// Gerechnet wird mit eigenen Wegen: Ob das Auge etwas sieht, folgt aus Strecken, die die Pappe schneiden; Lichtfleck und Schatten
// kommen aus Geraden durch Lampe und Kante; Reflexions- und Brechungswinkel werden an den gezeichneten Strahlen gemessen und mit
// Brechungswinkeln verglichen, die hier aus 1,333 und 1,5 entstehen (die Seite nennt diese Zahlen nicht).
//
// Teile einzeln: UPLANT_NUR=schatten,brechung …

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-7/optische-phaenomene/lichtausbreitung.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
function zahlen(t, re, wo) { const m = t.match(re); pruefe(!!m, `${wo}: „${t.slice(0, 260)}“ passt nicht zu ${re}`); return m ? m.slice(1).map((s) => (s === undefined ? NaN : z(s))) : []; }
const enthaelt = (t, s, wo) => pruefe(t.includes(s), `${wo}: „${s}“ fehlt in „${t.slice(0, 260)}“`);
const de = (x, st = 2) => (Number(x.toFixed(st)) + 0).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: Math.abs(x) >= 1e4 }).replace("-", "−");
// Eine angezeigte Zahl, gerundet auf die Stellen, die dastehen.
const passt = (s, soll) => { const st = (String(s).split(",")[1] || "").length; return nahe(z(s), soll, 0.5 * 10 ** -st + 1e-9 * Math.max(1, Math.abs(soll))); };
// Wert bei x auf einem Linienzug, zwischen den Punkten gerade verbunden.
const bei = (k, x) => { let i = 1; while (i < k.length - 1 && k[i][0] < x) i++; return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); };
const paare = (q) => { const o = []; for (let i = 0; i + 1 < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };

const GRAD = Math.PI / 180;
// Gerade durch P und Q an der Stelle x (oder y); Winkel gegen das senkrechte Lot; Abstand.
const beiX = ([x1, y1], [x2, y2], x) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
const schnitt = (a, b, c, d) => { const m = (b[1] - a[1]) / (b[0] - a[0]), n = (d[1] - c[1]) / (d[0] - c[0]), x = (c[1] - a[1] + m * a[0] - n * c[0]) / (m - n); return [x, a[1] + m * (x - a[0])]; };
const zumLot = (p, q) => Math.atan2(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / GRAD;
const weit = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const strahlen = (R, rolle) => (R[rolle] || []).map((s) => paare(s.z));
const rund = (x, st = 0) => Math.round(x * 10 ** st + 1e-9 * Math.sign(x)) / 10 ** st;
const C = 3e5;                                                        // km/s
const ZAHL = { wasser: 1.333, glas: 1.5 };
const inStoff = (n, a) => Math.asin(Math.sin(a * GRAD) / n) / GRAD;     // aus der Luft in den Stoff
const inLuft = (n, b) => Math.asin(n * Math.sin(b * GRAD)) / GRAD;      // aus dem Stoff in die Luft

// ════════════════ 1. Sehen ════════════════

async function sehen(page) {
  for (const l of ["an", "aus"]) {
    await waehle(page, "se-l", l);
    for (const k of l === "an" ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [0, 6]) {
      await stelle(page, "se-k", k);
      const wo = `Sehen, Lampe ${l}, Pappe ${k}`, R = await rollen(page, "#se-mount"), P = R.pappe[0], px = P.x + P.width / 2, t = await textVon(page, "#se-bilanz");
      const buch = [R.buch[0].x + R.buch[0].width / 2, R.buch[0].y], lampe = [80, 50], auge = [560, 110];
      // Trifft die Strecke die Pappe, dann endet dort der Strahl.
      const gesperrt = (p, q) => { if ((px - p[0]) * (px - q[0]) >= 0) return false; const y = beiX(p, q, px); return y >= P.y && y <= P.y + P.height; };
      const hell = l === "an" && !gesperrt(lampe, buch), sieht = hell && !gesperrt(buch, auge);
      pruefe(new RegExp(`auf das Buch: ${hell ? "ja" : "nein"}`).test(t) && new RegExp(`ins Auge: ${sieht ? "ja" : "nein"}`).test(t), `${wo}: ${hell}/${sieht}, angezeigt „${t}“`);
      const s1 = strahlen(R, "zum-buch")[0], s2 = strahlen(R, "zum-auge")[0];
      pruefe(!!s1 === (l === "an") && !!s2 === hell, `${wo}: ohne Licht ist ein Strahl gezeichnet, oder einer fehlt`);
      if (s1) pruefe(weit(s1[0], lampe) < 0.1 && (hell ? weit(s1[1], buch) < 0.1 : nahe(s1[1][0], px, 0.1)), `${wo}: der Strahl der Lampe endet bei ${s1[1]}`);
      if (s2) pruefe(weit(s2[0], buch) < 0.1 && (sieht ? weit(s2[1], auge) < 0.1 : nahe(s2[1][0], px, 0.1)), `${wo}: der Strahl vom Buch endet bei ${s2[1]}`);
      const text = await textVon(page, "#se-text");
      pruefe((l === "aus" ? /^Ohne Lichtquelle/ : !hell ? /^Die Pappe hält das Licht der Lampe ab/ : !sieht ? /^Das Buch ist beleuchtet\. Aber/ : /^Du siehst das Buch/).test(text), `${wo}: „${text}“`);
      pruefe((await textVon(page, "#se-k-anzeige")) === (px < buch[0] ? "zwischen Lampe und Buch" : "zwischen Buch und Auge"), `${wo}: die Anzeige des Reglers sagt etwas anderes`);
    }
  }
}

// ════════════════ 2. Strahlenmodell ════════════════

async function modell(page) {
  for (const [b, s] of [[1, 10], [2, 40], [3.5, 25], [4, 60], [1.5, 55], [2.5, 30]]) {
    await stelle(page, "st-b", b); await stelle(page, "st-s", s);
    const wo = `Lichtfleck ${b} cm, Schirm ${s} cm`, R = await rollen(page, "#st-mount"), L = await lies(page, "#st-mount"), m = L.marken.slice().sort((p, q) => p.wert - q.wert), px = (m[m.length - 1].x - m[0].x) / m[m.length - 1].wert, X = (x) => (x - m[0].x) / px;
    const bl = R.blende.slice().sort((p, q) => p.y - q.y), oben = bl[0].y + bl[0].height, unten = bl[1].y, x = bl[0].x + bl[0].width / 2, f = R.fleck[0];
    pruefe(nahe(X(x), 10, 0.02) && nahe((unten - oben) / px, b, 0.01), `${wo}: die Blende steht bei ${X(x).toFixed(2)} cm und ist ${((unten - oben) / px).toFixed(2)} cm weit`);
    // Geraden von der Lampe über die Kanten, selbst verlängert.
    const r = strahlen(R, "rand"), lampe = [m[0].x, (oben + unten) / 2], ende = [oben, unten].map((k) => beiX(lampe, [x, k], m[0].x + s * px));
    r.forEach((p, i) => pruefe(weit(p[0], lampe) < 0.05 && nahe(beiX(p[0], p[2], x), [oben, unten][i], 0.05) && nahe(p[2][1], ende[i], 0.1), `${wo}: der Randstrahl ${i + 1} streift die Blende nicht`));
    pruefe(nahe(f.y, ende[0], 0.1) && nahe(f.height, ende[1] - ende[0], 0.15) && nahe(f.height / px, (b * s) / 10, 0.02), `${wo}: der Lichtfleck ist ${(f.height / px).toFixed(2)} cm breit gezeichnet`);
    const t = await textVon(page, "#st-bilanz"), q = zahlen(t, /Randstrahlen ([\d,]+) cm auseinander.*ist (\d+) : 10 = ([\d,]+)-mal.*Lichtfleck: ([\d,]+) · ([\d,]+) cm = ([\d,]+) cm breit/, wo);
    pruefe(q[0] === b && q[1] === s && nahe(q[2], s / 10, 1e-9) && q[3] === q[2] && q[4] === b && nahe(q[5], (b * s) / 10, 1e-9), `${wo}: „${t}“`);
    pruefe((s === 10 ? /genau so breit wie ihre Öffnung/ : new RegExp(`Auf je 10 cm Weg rücken die Randstrahlen ${de(b)} cm`)).test(await textVon(page, "#st-text")), `${wo}: der Text passt nicht`);
  }
}

// ════════════════ 3. Schatten ════════════════

async function schatten(page) {
  const G = [30, 40, 60, 80, 100];
  for (const [i, a] of [[0, 0], [1, 0], [2, 0], [4, 0], [0, 2], [0, 4], [1, 4], [1, 2], [2, 8], [2, 12], [3, 12], [4, 12], [3, 6], [0, 12]]) {
    await stelle(page, "sc-g", i); await stelle(page, "sc-a", a);
    const g = G[i], wo = `Schatten ${g} cm, Lampen ${a} cm`, R = await rollen(page, "#sc-mount"), L = await lies(page, "#sc-mount"), m = L.marken.slice().sort((p, q) => p.wert - q.wert), px = (m[m.length - 1].x - m[0].x) / 120;
    const geg = R.gegenstand[0], gx = geg.x + geg.width / 2, lampen = R.lampe.map((l) => [l.cx, l.cy]), xs = m[m.length - 1].x;
    pruefe(lampen.length === (a ? 2 : 1) && nahe((gx - m[0].x) / px, g, 0.02) && nahe(geg.height / px, 8, 0.01) && (!a || nahe(Math.abs(lampen[0][1] - lampen[1][1]) / px, a, 0.02)) && lampen.every((l) => nahe(l[0], m[0].x, 0.02)), `${wo}: Lampen oder Gegenstand stehen falsch`);
    const grenzen = lampen.map((l) => [geg.y, geg.y + geg.height].map((y) => beiX(l, [gx, y], xs)));
    R.schatten.forEach((s, k) => pruefe(nahe(s.y, grenzen[k][0], 0.1) && nahe(s.y + s.height, grenzen[k][1], 0.1), `${wo}: der Schatten hinter Lampe ${k + 1} liegt falsch`));
    const oben = Math.max(...grenzen.map((p) => p[0])), unten = Math.min(...grenzen.map((p) => p[1])), kern = Math.max(0, unten - oben) / px, hoch = (grenzen[0][1] - grenzen[0][0]) / px;
    pruefe(kern > 0.01 ? R.kern && nahe(R.kern[0].y, oben, 0.1) && nahe(R.kern[0].height / px, kern, 0.03) : !R.kern, `${wo}: der Kernschatten ist falsch gezeichnet`);
    for (const r of strahlen(R, "rand")) { const l = lampen.find((p) => weit(p, r[0]) < 0.05); pruefe(!!l && (nahe(beiX(r[0], r[2], gx), geg.y, 0.06) || nahe(beiX(r[0], r[2], gx), geg.y + geg.height, 0.06)) && nahe(r[2][0], xs, 0.05), `${wo}: ein Randstrahl streift die Kante nicht`); }
    const t = await textVon(page, "#sc-bilanz"), q = zahlen(t, /ist 120 : (\d+) = ([\d,]+)-mal.*hinter einer Lampe: ([\d,]+) · 8 cm = ([\d,]+) cm hoch/, wo);
    pruefe(q[0] === g && nahe(q[1], 120 / g, 1e-9) && q[2] === q[1] && nahe(q[3], hoch, 0.02) && nahe(q[3], (8 * 120) / g, 1e-9), `${wo}: „${t}“`);
    if (!a) { pruefe(!/Kernschatten|verschoben/.test(t) && /scharf begrenzten/.test(await textVon(page, "#sc-text")), `${wo}: „${t}“`); continue; }
    const versatz = Math.abs(grenzen[0][0] - grenzen[1][0]) / px, [v] = zahlen(t, /um ([\d,]+) cm gegeneinander verschoben/, wo);
    pruefe(nahe(v, versatz, 0.03), `${wo}: verschoben sind sie um ${versatz.toFixed(2)} cm, angezeigt „${t}“`);
    if (kern > 0.01) { const k = zahlen(t, /Kernschatten: ([\d,]+) cm − ([\d,]+) cm = ([\d,]+) cm, darüber und darunter je ([\d,]+) cm Halbschatten/, wo); pruefe(k[0] === q[3] && k[1] === v && nahe(k[2], kern, 0.03) && nahe(k[0] - k[1], k[2], 1e-9) && nahe(k[3], Math.min(hoch, versatz), 0.03), `${wo}: „${t}“`); }
    else if (versatz - hoch > 0.05) { const [k] = zahlen(t, /Kein Kernschatten: .* dazwischen sind ([\d,]+) cm voll beleuchtet/, wo); pruefe(nahe(k, versatz - hoch, 0.03), `${wo}: „${t}“`); }
    else pruefe(/Kein Kernschatten: .* sie berühren sich gerade/.test(t), `${wo}: „${t}“`);
    pruefe((kern > 0.01 ? /^In den Kernschatten/ : /^Jede Stelle des Schirms/).test(await textVon(page, "#sc-text")), `${wo}: der Text passt nicht`);
  }
}

// ════════════════ 4. Lichtgeschwindigkeit ════════════════

async function geschwindigkeit(page) {
  for (const [id, weg, je, schritte] of [["erde", 40000, 0.01, [0, 5, 10, 13, 14, 20]], ["mond", 384000, 0.1, [0, 6, 12, 13, 20]], ["sonne", 1.5e8, 30, [0, 4, 9, 16, 17, 20]]]) {
    await waehle(page, "lg-w", id);
    for (const n of schritte) {
      await stelle(page, "lg-t", n);
      const wo = `Licht ${id}, Stufe ${n}`, t = n * je, s = C * t, R = await rollen(page, "#lg-mount"), b = await textVon(page, "#lg-bilanz"), f = [R.front[0].cx, R.front[0].cy], anteil = Math.min(1, s / weg);
      const q = b.match(/Weg: ([\d,]+) s · 300\.000 km\/s = ([\d.,]+) (Millionen )?km/) || [];
      pruefe(nahe(z(q[1] || "x"), t, 1e-9) && nahe(z((q[2] || "x")) * (q[3] ? 1e6 : 1), s, q[3] ? 5001 : 0.5), `${wo}: „${b}“`);
      if (id === "erde") { const w = (Math.atan2(f[0] - 320, 122 - f[1]) / GRAD + 360) % 360; pruefe(nahe(anteil === 1 ? 360 : w, 360 * anteil, 0.5) && nahe(weit(f, [320, 122]), 84, 0.1) && (anteil < 1 || weit(f, [320, 38]) < 0.1), `${wo}: das Licht ist bei ${w.toFixed(1)}° gezeichnet`); }
      else { const l = R.strecke[0]; pruefe(nahe((f[0] - l.x1) / (l.x2 - l.x1), anteil, 0.002), `${wo}: das Licht ist bei ${((f[0] - l.x1) / (l.x2 - l.x1)).toFixed(3)} der Strecke gezeichnet`); }
      pruefe(n ? nahe(R.weg[0]["data-wert"], Math.min(s, weg), 1) : !R.weg, `${wo}: der gezeichnete Weg gehört zu einer anderen Strecke`);
      pruefe({ erde: /40\.000 km, dafür braucht das Licht 40\.000 : 300\.000 ≈ 0,13 s/, mond: /384\.000 km, dafür braucht das Licht 384\.000 : 300\.000 = 1,28 s/, sonne: /150 Millionen km, dafür braucht das Licht 150\.000\.000 : 300\.000 = 500 s, also 8 min 20 s/ }[id].test(b) && nahe(384000 / C, 1.28, 1e-9) && nahe(40000 / C, 0.13, 0.005) && nahe(1.5e8 / C, 8 * 60 + 20, 1e-9), `${wo}: „${b}“`);
      const text = await textVon(page, "#lg-text");
      pruefe((n === 0 ? /^Der Blitz startet/ : s >= weg ? { erde: /schon wieder am Start.*siebeneinhalbmal/, mond: /auf dem Mond/, sonne: /gut acht Minuten/ }[id] : /noch unterwegs/).test(text) && nahe(C / 40000, 7.5, 1e-9), `${wo}: „${text}“`);
    }
  }
}

// ════════════════ 5. Grenzflächen ════════════════

async function grenzflaechen(page) {
  for (const [id, r, a, d] of [["spiegel", 90, 10, 0], ["wand", 85, 15, 0], ["karton", 5, 95, 0], ["glas", 8, 2, 90], ["milch", 40, 10, 50]]) {
    await waehle(page, "gf-m", id);
    const wand = [];
    for (const n of [0, 1, 7, 15]) {
      await stelle(page, "gf-t", n);
      const wo = `Grenzfläche ${id}, ${n} min`, R = await rollen(page, "#gf-mount"), t = await textVon(page, "#gf-bilanz");
      // Gleichgewicht bei 20 °C + a : 4; der Abstand dazu schrumpft je Minute auf vier Fünftel.
      const T = 20 + (a / 4) * (1 - 0.8 ** n), q = zahlen(t, /(\d+) \+ (\d+) \+ (\d+) = 100: reflektiert (\d+), absorbiert (\d+), durchgelassen (\d+) Temperatur nach (\d+) min in der Sonne: ([\d,]+) °C/, wo);
      pruefe([r, a, d, r, a, d, n].every((x, i) => q[i] === x) && nahe(q[7], T, 0.051), `${wo}: soll ${T.toFixed(2)} °C, angezeigt „${t}“`);
      pruefe(R.anteil.every((b, i) => nahe(b.width, 1.5 * [r, a, d][i], 0.05) && b["data-wert"] === [r, a, d][i]), `${wo}: die Balken zeigen nicht ${r}, ${a}, ${d}`);
      const L = await lies(page, "#gf-mount"), g = L.gitter.slice().sort((p, q2) => p.wert - q2.wert), px = (g[0].y - g[g.length - 1].y) / (g[g.length - 1].wert - g[0].wert);
      pruefe(nahe(g[0].wert + (g[0].y - R.temperatur[0].y) / px, q[7], 0.05), `${wo}: das Thermometer steht auf ${(g[0].wert + (g[0].y - R.temperatur[0].y) / px).toFixed(2)} °C`);
      wand.push(q[7]);
      // Breite der Strahlen: zusammen so dick wie ihr Anteil; gestreut heißt viele Richtungen.
      const dick = await page.evaluate(() => Object.fromEntries(["hin", "zurueck", "durch"].map((k) => [k, [...document.querySelectorAll(`#gf-mount [data-rolle="${k}"]`)].map((e) => parseFloat(getComputedStyle(e).strokeWidth))])));
      const sum = (x) => x.reduce((p, v) => p + v, 0), glatt = id === "spiegel" || id === "glas";
      for (const [k, w] of [["zurueck", r], ["durch", d]]) pruefe(w ? (glatt ? dick[k].length === 1 : dick[k].length >= 5) && nahe(sum(dick[k]) / dick.hin[0], w / 100, w < 10 ? 0.4 : 0.02) : !dick[k].length, `${wo}: „${k}“ ist ${(sum(dick[k]) / dick.hin[0]).toFixed(2)}-mal so dick wie das ankommende Licht`);
      if (glatt) { const [h] = strahlen(R, "hin"), [u] = strahlen(R, "zurueck"); pruefe(nahe((h[1][1] - h[0][1]) / (h[1][0] - h[0][0]), -(u[1][1] - u[0][1]) / (u[1][0] - u[0][0]), 0.01), `${wo}: der Strahl wird nicht unter demselben Winkel reflektiert`); }
      if (n === 7) pruefe({ spiegel: /sehr glatt/, wand: /rau.*streut/, karton: /absorbiert fast alles/, glas: /lässt das meiste Licht durch/, milch: /streut es aber/ }[id].test(await textVon(page, "#gf-text")), `${wo}: der Text passt nicht`);
    }
    pruefe(wand[0] === 20 && wand.every((x, i) => !i || x > wand[i - 1] - 1e-9), `Grenzfläche ${id}: die Temperaturen sind ${wand.join(", ")}`);
  }
}

// ════════════════ 6. Reflexionsgesetz ════════════════

async function reflexion(page) {
  await waehle(page, "rf-m", "eins");
  for (const a of [0, 5, 35, 60, 80]) {
    await stelle(page, "rf-a", a);
    const wo = `Spiegel ${a}°`, R = await rollen(page, "#rf-mount"), [e] = strahlen(R, "ein"), [u] = strahlen(R, "aus"), t = await textVon(page, "#rf-bilanz"), q = zahlen(t, /Einfallswinkel (\d+)°, Reflexionswinkel (\d+)° .*: 90° − (\d+)° = (\d+)°/, wo);
    pruefe(nahe(zumLot(e[0], e[1]), a, 0.05) && nahe(zumLot(u[0], u[1]), a, 0.05) && weit(e[1], u[0]) < 0.05 && (a === 0 || (e[0][0] - e[1][0]) * (u[1][0] - u[0][0]) < 0) && nahe(e[1][1], R.spiegel[0].y1, 0.05) && nahe(R.lot[0].x1, e[1][0], 0.05), `${wo}: gezeichnet sind ${zumLot(e[0], e[1]).toFixed(1)}° und ${zumLot(u[0], u[1]).toFixed(1)}°`);
    pruefe(q[0] === a && q[1] === a && q[2] === a && q[3] === 90 - a, `${wo}: „${t}“`);
    pruefe((a ? /vom Lot aus gemessen/ : /senkrecht auf/).test(await textVon(page, "#rf-text")), `${wo}: der Text passt nicht`);
  }
  await waehle(page, "rf-m", "zwei");
  for (const [w, a] of [[0, 10], [10, 10], [30, 30], [45, 45], [65, 65], [80, 80]]) {
    const v = await setzeRegler(page, "rf-a", w);
    const wo = `Reflektor ${w}°`, R = await rollen(page, "#rf-mount"), [e] = strahlen(R, "ein"), [m] = strahlen(R, "zwischen"), [u] = strahlen(R, "aus"), t = await textVon(page, "#rf-bilanz"), q = zahlen(t, /Erster Spiegel: Einfallswinkel (\d+)°, Reflexionswinkel (\d+)° Zweiter Spiegel: Einfallswinkel 90° − (\d+)° = (\d+)°, Reflexionswinkel (\d+)°/, wo);
    pruefe(v === a, `${wo}: der Regler steht auf ${v}`);
    pruefe(nahe(zumLot(e[0], e[1]), a, 0.05) && nahe(zumLot(m[0], m[1]), a, 0.05) && nahe(e[1][1], R.spiegel[0].y1, 0.05) && nahe(m[1][0], R.spiegel[1].x1, 0.05) && weit(e[1], m[0]) < 0.05 && weit(m[1], u[0]) < 0.05, `${wo}: am ersten Spiegel stimmt der Winkel nicht`);
    // Der letzte Strahl läuft dem ersten genau entgegen.
    const r1 = [e[1][0] - e[0][0], e[1][1] - e[0][1]], r2 = [u[1][0] - u[0][0], u[1][1] - u[0][1]];
    pruefe(nahe((r1[0] * r2[0] + r1[1] * r2[1]) / Math.hypot(...r1) / Math.hypot(...r2), -1, 1e-5) && Math.min(...u.map((p) => p[1])) > 0, `${wo}: der Strahl läuft nicht parallel zurück`);
    pruefe(JSON.stringify(q) === JSON.stringify([a, a, a, 90 - a, 90 - a]), `${wo}: „${t}“`);
  }
}

// ════════════════ 7. Spiegelbild ════════════════

async function spiegelbild(page) {
  const bild = [];
  for (const [g, v] of [[0.5, 0.5], [1, 1.25], [1, 2.25], [2, 0.75], [3, 2.25], [1.75, 1.5]]) {
    await stelle(page, "sb-g", g); await stelle(page, "sb-v", v);
    const wo = `Spiegelbild ${g} m, Auge ${v} m`, R = await rollen(page, "#sb-mount"), xs = R.spiegel[0].x1, K = [R.kerze[0].cx, R.kerze[0].cy], B = [R.bild[0].cx, R.bild[0].cy], px = (xs - K[0]) / g;
    pruefe(nahe(B[0] - xs, xs - K[0], 0.05) && nahe(B[1], K[1], 0.05), `${wo}: das Bild liegt ${((B[0] - xs) / px).toFixed(2)} m hinter dem Spiegel`);
    const s = strahlen(R, "strahl"), v2 = strahlen(R, "verlaengert");
    pruefe(s.length === 2 && s.every((p) => weit(p[0], K) < 0.1 && nahe(p[1][0], xs, 0.05) && nahe(Math.abs((p[1][1] - p[0][1]) / (p[1][0] - p[0][0])), Math.abs((p[2][1] - p[1][1]) / (p[2][0] - p[1][0])), 0.002) && nahe((xs - p[2][0]) / px, 2, 0.02)), `${wo}: das Licht wird am Spiegel nicht nach dem Reflexionsgesetz zurückgeworfen`);
    // Der Bildpunkt ist der Schnittpunkt der rückwärts verlängerten Strahlen.
    const P = schnitt(s[0][2], s[0][1], s[1][2], s[1][1]);
    pruefe(weit(P, B) < 1.5 && v2.every((p) => weit(p[1], B) < 0.1) && nahe(((s[0][2][1] + s[1][2][1]) / 2 - K[1]) / px, v, 0.01), `${wo}: die verlängerten Strahlen treffen sich bei ${P.map((x) => x.toFixed(1))}, das Bild steht bei ${B}`);
    const t = await textVon(page, "#sb-bilanz"), q = zahlen(t, /vor dem Spiegel: ([\d,]+) m, Spiegelbild dahinter: ([\d,]+) m .*: ([\d,]+) m \+ ([\d,]+) m = ([\d,]+) m/, wo);
    pruefe(q.slice(0, 4).every((x) => x === g) && nahe(q[4], 2 * g, 1e-9), `${wo}: „${t}“`);
    if (g === 1) bild.push(B.join());
  }
  pruefe(bild.length === 2 && bild[0] === bild[1], "Spiegelbild: das Bild wandert, wenn das Auge sich bewegt");
}

// ════════════════ 8. Brechung ════════════════

async function brechung(page) {
  for (const st of ["wasser", "glas"]) {
    await waehle(page, "br-s", st);
    for (const a of [0, 5, 10, 30, 45, 55, 70, 80]) {
      await stelle(page, "br-a", a);
      const wo = `Brechung ${st} ${a}°`, soll = inStoff(ZAHL[st], a), R = await rollen(page, "#br-mount"), L = await lies(page, "#br-mount"), w = welt(L), t = await textVon(page, "#br-bilanz");
      const q = zahlen(t, /α = (\d+)°, Brechungswinkel β = ([\d,]+)° \((?:gemessen|aus der Kurve abgelesen)\).* um (\d+)° − ([\d,]+)° = ([\d,]+)°/, wo), b = q[1];
      pruefe(q[0] === a && nahe(b, soll, 0.36) && q[2] === a && q[3] === b && nahe(q[4], a - b, 1e-9) && /gemessen/.test(t) === (a % 10 === 0), `${wo}: soll ${soll.toFixed(2)}°, angezeigt „${t}“`);
      const [e] = strahlen(R, "ein"), [g] = strahlen(R, "gebrochen");
      pruefe(nahe(zumLot(e[0], e[1]), a, 0.05) && nahe(zumLot(g[0], g[1]), b, 0.05) && weit(e[1], g[0]) < 0.05 && e[0][1] < e[1][1] && g[1][1] > g[0][1] && (a === 0 || (e[1][0] > e[0][0] && g[1][0] > g[0][0])) && nahe(R.lot[0].x1, e[1][0], 0.05), `${wo}: gezeichnet sind ${zumLot(e[0], e[1]).toFixed(1)}° und ${zumLot(g[0], g[1]).toFixed(1)}°`);
      if (a) { const [u] = strahlen(R, "reflektiert"); pruefe(nahe(zumLot(u[0], u[1]), a, 0.05) && u[1][1] < u[0][1], `${wo}: der reflektierte Teil hat einen anderen Winkel`); }
      const j = R.jetzt[0]; pruefe(nahe(w.X(j.cx), a, 0.1) && nahe(w.Y(j.cy), b, 0.05), `${wo}: der Punkt im Diagramm liegt bei (${w.X(j.cx).toFixed(1)} | ${w.Y(j.cy).toFixed(1)})`);
      if (a === 30) {
        pruefe(R.mess.length === 9 && R.mess.every((m, i) => nahe(w.X(m.cx), 10 * i, 0.1) && nahe(w.Y(m.cy), inStoff(ZAHL[st], 10 * i), 0.37)), `${wo}: die Messpunkte liegen nicht an der Kurve`);
        const k = paare(R.kurve[0].z).map(([x, y]) => [w.X(x), w.Y(y)]);
        pruefe(k.length === 81 && k.every(([x, y]) => nahe(y, inStoff(ZAHL[st], x), 0.05)), `${wo}: die Kurve stimmt nicht`);
      }
      pruefe((a ? /läuft das Licht steiler weiter, näher am Lot/ : /läuft geradeaus weiter/).test(await textVon(page, "#br-text")), `${wo}: der Text passt nicht`);
    }
  }
  // Tabelle im Merkteil: dieselbe Messreihe, auf halbe Grad.
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-brechung table tr")].map((r) => [...r.children].slice(1).map((c) => c.textContent)));
  for (const [i, st] of [[1, "wasser"], [2, "glas"]]) pruefe(tab[0].length === 8 && tab[i].every((x, k) => z(tab[0][k].replace("°", "")) === 10 * (k + 1) && nahe(z(x.replace("°", "")), inStoff(ZAHL[st], 10 * (k + 1)), 0.37) && nahe((2 * z(x.replace("°", ""))) % 1, 0, 1e-9)), `Brechung: die Tabelle für ${st} ist ${tab[i].join(" ")}`);
}

// ════════════════ 9. Totalreflexion ════════════════

async function total(page) {
  for (const m of ["wasser", "glas", "faser"]) {
    const n = ZAHL[m === "wasser" ? "wasser" : "glas"], grenz = Math.asin(1 / n) / GRAD;
    await waehle(page, "to-m", m);
    for (const a of m === "wasser" ? [0, 10, 30, 45, 48, 49, 60, 80] : [0, 20, 35, 41, 42, 55, 70, 80]) {
      await stelle(page, "to-a", a);
      const wo = `Totalreflexion ${m} ${a}°`, tot = a > grenz, R = await rollen(page, "#to-mount"), t = await textVon(page, "#to-bilanz"), [A, g] = zahlen(t, /(?:Wasser|Glas): (\d+)°, Grenzwinkel von (?:Wasser|Glas): (\d+)°/, wo);
      pruefe(A === a && g === Math.round(grenz) && /alles Licht wird reflektiert/.test(t) === tot, `${wo}: Grenzwinkel ${grenz.toFixed(1)}°, angezeigt „${t}“`);
      pruefe(!!R.gebrochen === !tot, `${wo}: ${tot ? "trotz Totalreflexion tritt" : "es tritt kein"} Licht aus`);
      if (!tot) {
        const [aus] = zahlen(t, /läuft in der Luft unter (\d+)° zum Lot weiter/, wo), [s] = strahlen(R, "gebrochen");
        pruefe(nahe(aus, inLuft(n, a), 0.51) && nahe(zumLot(s[0], s[1]), aus, 0.1) && s[1][1] < s[0][1], `${wo}: draußen ${inLuft(n, a).toFixed(1)}°, gezeichnet ${zumLot(s[0], s[1]).toFixed(1)}°, angezeigt „${t}“`);
      }
      if (m !== "faser") {
        const [e] = strahlen(R, "ein"); pruefe(nahe(zumLot(e[0], e[1]), a, 0.05) && e[0][1] > e[1][1], `${wo}: der Strahl trifft unter ${zumLot(e[0], e[1]).toFixed(1)}° auf`);
        if (a) { const [u] = strahlen(R, "reflektiert"); pruefe(nahe(zumLot(u[0], u[1]), a, 0.05) && u[1][1] > u[0][1] && u[1][0] > u[0][0] && /stark/.test(R.reflektiert[0].klasse) === tot, `${wo}: der reflektierte Strahl stimmt nicht`); }
      } else {
        const [s] = strahlen(R, "zickzack"), f = R.faser[0], innen = s.slice(1, -1);
        pruefe(s.slice(1).every((p, i) => nahe(zumLot(s[i], p), a, 0.3)) && s.every((p) => p[1] > f.y - 0.05 && p[1] < f.y + f.height + 0.05), `${wo}: der Strahl verlässt die Faser oder ändert seinen Winkel`);
        if (tot) { const [k] = zahlen(t, /hier (\d+)-mal/, wo); pruefe(k === innen.length && innen.every((p) => nahe(p[1], f.y, 0.05) || nahe(p[1], f.y + f.height, 0.05)) && nahe(s[s.length - 1][0], f.x + f.width, 0.05), `${wo}: ${innen.length} Reflexionen gezeichnet, angezeigt „${t}“`); }
        else pruefe(s.length === 2, `${wo}: unter dem Grenzwinkel läuft das Licht weiter im Zickzack`);
      }
      pruefe((tot ? (m === "faser" ? /im Zickzack durch die ganze Glasfaser/ : /^Totalreflexion/) : a ? /knickt das Licht vom Lot weg/ : /läuft geradeaus/).test(await textVon(page, "#to-text")), `${wo}: der Text passt nicht`);
    }
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  const k = {};
  for (const id of ["sehen", "strahlen", "schatten", "lichtgeschwindigkeit", "grenzflaechen", "reflexion", "spiegelbild", "brechung", "totalreflexion"]) k[id] = await kasten(page, `sec-${id}`);
  pruefe(/Mond ist keine Lichtquelle.*Sonne, Mond, Auge/.test(k.sehen), `Beispiel Mond: „${k.sehen}“`);
  for (const x of ["40 : 10 = 4-mal", `${40 / 10} · 2 cm = ${(40 / 10) * 2} cm`]) enthaelt(k.strahlen, x, "Beispiel Lichtfleck");
  for (const x of [`120 : 40 = ${120 / 40}-mal`, `3 · 15 cm = ${3 * 15} cm`, `120 : 60 = ${120 / 60}-mal`, `2 · 15 cm = ${2 * 15} cm`]) enthaelt(k.schatten, x, "Beispiel Schattentheater");
  for (const x of [`384.000 : 300.000 = ${de(384000 / C)}`, `384.000 : 900 ≈ ${de(384000 / 900, 0)} Stunden`, "fast 18 Tage"]) enthaelt(k.lichtgeschwindigkeit, x, "Beispiel Mond");
  pruefe(384000 / 900 / 24 > 17.5 && 384000 / 900 / 24 < 18, "Beispiel Mond: fast 18 Tage stimmt nicht");
  enthaelt(k.grenzflaechen, `100 − 45 − 30 = ${100 - 45 - 30} Teile`, "Beispiel Vorhang");
  for (const x of [`35° + 35° = ${35 + 35}°`, `90° − 35° = ${90 - 35}°`]) enthaelt(k.reflexion, x, "Beispiel Winkel");
  for (const x of [`1,2 m + 1,2 m = ${de(2.4)} m`, `2 · 0,8 m = ${de(2 * (1.2 - 0.4))} m`]) enthaelt(k.spiegelbild, x, "Beispiel Badezimmerspiegel");
  enthaelt(k.brechung, `β ≈ ${de(inStoff(ZAHL.wasser, 55), 0)}°`, "Beispiel Diagramm");
  for (const x of [`90° − 20° = ${90 - 20}°`, `1000 : 0,25 = ${1000 / 0.25} Reflexionen`]) enthaelt(k.totalreflexion, x, "Beispiel Faser");
  const t = (await page.evaluate(() => document.querySelector("#sec-lichtgeschwindigkeit .achtung-box").textContent)).replace(/\s+/g, " ");
  enthaelt(t, `${1.5e8 / C} s, also 8 min 20 s`, "Achtung Lichtgeschwindigkeit");
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 9, {
    "quiz-sehen": (o) => /^Nichts, denn es kommt kein Licht/.test(o),
    "quiz-strahlen": (o) => /^Staubkörner/.test(o),
    "quiz-schatten": (o) => /genau eine Lampe/.test(o),
    "quiz-lichtgeschwindigkeit": (o) => /gut eine Sekunde später/.test(o) && Math.floor(384000 / C) === 1,
    "quiz-grenzflaechen": (o) => /^Schwarzer Lack absorbiert mehr/.test(o),
    "quiz-reflexion": (o) => o === `${90 - 20}°`,
    "quiz-spiegelbild": (o) => o === `auf ${2 * 2} m`,
    "quiz-brechung": (o) => /^höher/.test(o),
    "quiz-totalreflexion": (o) => /im Glas flach auf die Grenze zur Luft/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

const RUNDEN = 30;
// Gemessen mit werkzeug-streuung.js (200 Züge): n ≈ groß, 48, 24, 143, 165, 11, 429, 279, 31, 16, 40, 162; Schranken für 30 Züge.
const SCHRANKE = [27, 14, 10, 20, 20, 6, 24, 22, 11, 8, 13, 20];
async function aufgaben(page, von, bis) {
  const ziffern = (l) => (l.length ? Number([...l].sort().join("")) : NaN);
  const glas = (st) => (st === "Wasser" ? "glas" : "wasser");
  const auf = [
    ["E1 Lichtquellen", (f) => {
      const o = [...f.matchAll(/\((\d)\) (.+?)(?= \(\d\)| ?Schreibe)/g)].map((m) => [Number(m[1]), m[2]]); if (o.length !== 4) return null;
      const selbst = (x) => /^die Sonne|flamme|^ein Blitz|Bildschirm|Glühwürmchen|Kohle|Straßenlaterne|Feuerwerk/.test(x), ja = o.filter((x) => selbst(x[1])).map((x) => x[0]), nein = o.filter((x) => !selbst(x[1])).map((x) => x[0]);
      pruefe(ja.length >= 1 && nein.length >= 1 && new Set(o.map((x) => x[1])).size === 4 && o.filter((x) => !selbst(x[1])).every((x) => /Vollmond|Spiegel|Reflektor|Katze|Schnee|Wand|Diamant|Venus/.test(x[1])), `E1: „${f}“`);
      return { richtig: ziffern(ja), toleranz: 0.1, falsch: [[ziffern(nein), "werfen nur Licht zurück"], [1234, "Nicht alle leuchten selbst"], ...(ja.length > 1 ? [[ziffern(ja.slice(1)), "fehlt noch eine Lichtquelle"]] : []), ...(nein.length > 1 ? [[ziffern([...ja, nein[0]]), "Eine Nummer zu viel"]] : [])] };
    }],
    ["E2 Winkel am Spiegel", (f) => {
      let m = f.match(/Einfallswinkel von (\d+)° auf einen Spiegel\. Wie groß ist der Winkel zwischen dem einfallenden und dem reflektierten/);
      if (m) { const w = z(m[1]); return { richtig: 2 * w, toleranz: 0.4, falsch: [[w, "jeder der beiden Winkel zum Lot"], [90 - w, "zwischen Strahl und Spiegel"], [180 - 2 * w, "beiden Winkel am Spiegel"]] }; }
      m = f.match(/Zwischen Strahl und Spiegel misst du einen Winkel von (\d+)°\. Wie groß ist der Reflexionswinkel/); if (!m) return null;
      const w = z(m[1]); return { richtig: 90 - w, toleranz: 0.4, falsch: [[w, "Winkel zum Spiegel"], [180 - w, "Ergänze auf 90°"], [180 - 2 * w, "zwischen den beiden Strahlen"]] };
    }],
    ["E3 100 Teile", (f) => {
      const m = f.match(/Von 100 Teilen Licht werden (\d+) reflektiert und (\d+) durchgelassen/); if (!m) return null;
      const [r, d] = m.slice(1).map(z); return { richtig: 100 - r - d, toleranz: 0.1, falsch: [[r + d, "Was fehlt bis 100"], [100 - r, "auch den durchgelassenen"], [100 - d, "auch den reflektierten"]] };
    }],
    ["M1 Lichtfleck", (f) => {
      const m = f.match(/steht (\d+) cm vor einer Blende mit einem (\d+) cm breiten Spalt\. .* Schirm, ([\d,]+) cm von der Lampe/); if (!m) return null;
      const [p, b, s] = m.slice(1).map(z); return { richtig: (b * s) / p, toleranz: 0.05, falsch: [[b, "nur direkt hinter der Blende"], [(b * (s - p)) / p, "vom Schirm zur Blende"], [(b * p) / s, "Andersherum"], [b + s - p, "auf das Vielfache"]] };
    }],
    ["M2 Nachricht aus dem All", (f) => {
      const m = f.match(/ist (\d+) Millionen km von der Erde entfernt/); if (!m) return null;
      const x = z(m[1]), s = (x * 1e6) / C; return { richtig: s, toleranz: 0.5, falsch: [[s / 60, "Das sind Minuten"], [x / 3, "Achte auf die Nullen"], [2 * s, "nur einmal"]] };
    }],
    ["M3 Diagramm", (f, roh) => {
      const m = f.match(/aus der Luft auf (Wasser|Glas)\. Der Einfallswinkel ist (\d+)°/); if (!m || !roh) return null;
      const a = z(m[2]), w = welt(roh), k = (n) => roh.kurven[n].map(([x, y]) => [w.X(x), w.Y(y)]);
      for (const n of ["wasser", "glas"]) pruefe(k(n).length > 60 && k(n).every(([x, y]) => nahe(y, inStoff(ZAHL[n], x), 0.1)), `M3: die Kurve für ${n} ist falsch gezeichnet`);
      const richtig = m[1].toLowerCase(), b = rund(2 * inStoff(ZAHL[richtig], a)) / 2, c = bei(k(glas(m[1])), a);
      // Die Lösung ist der Messwert, auf halbe Grad; die Kurve liegt höchstens 0,4° daneben.
      pruefe(nahe(bei(k(richtig), a), b, 0.4), `M3: bei ${a}° liest man ${bei(k(richtig), a).toFixed(2)}° ab, die Messreihe hat ${b}°`);
      return { richtig: b, toleranz: 1, falsch: [[c, "Nimm die Kurve für"], [a, "So groß ist der Einfallswinkel"], [a - b, "Änderung der Richtung"], [90 - b, "Winkel zur Oberfläche"]] };
    }, (seite, box) => seite.evaluate((b) => { const s = document.querySelector(`${b} .aufgabe-prompt svg`), n = (e, a) => Number(e.getAttribute(a)); if (!s) return null; return { marken: [...s.querySelectorAll("[data-wert-x]")].map((e) => ({ wert: Number(e.dataset.wertX), x: n(e, "x1") })), gitter: [...s.querySelectorAll("line[data-wert]")].map((e) => ({ wert: Number(e.dataset.wert), y: n(e, "y1") })), kurven: Object.fromEntries([...s.querySelectorAll("path[data-rolle]")].map((e) => { const q = e.getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number), p = []; for (let i = 0; i + 1 < q.length; i += 2) p.push([q[i], q[i + 1]]); return [e.dataset.rolle, p]; })) }; }, box)],
    ["S1 Schattentheater", (f) => {
      const m = f.match(/ist (\d+) cm hoch und steht (\d+) cm vor einer kleinen Lampe\. Die Wand ist (\d+) cm hinter ihr/); if (!m) return null;
      const [h, g, w] = m.slice(1).map(z); return { richtig: (h * (g + w)) / g, toleranz: 0.1, falsch: [[(h * w) / g, "Abstand der Wand von der Lampe"], [h, "So hoch ist die Figur selbst"], [(h * g) / (g + w), "größer als die Figur"], [h + w, "auf das Vielfache"]] };
    }],
    ["S2 Näher an den Spiegel", (f) => {
      const m = f.match(/steht ([\d,]+) m vor einem großen Spiegel und geht dann ([\d,]+) m auf ihn zu/); if (!m) return null;
      const [a, x] = m.slice(1).map(z); return { felder: [2 * a, 2 * (a - x)], toleranz: 0.01, falschFelder: [[0, a, "So weit ist es bis zum Spiegel"], [0, a / 2, "verdoppeln, nicht halbieren"], [1, 2 * a - x, "Auch das Spiegelbild kommt näher"], [1, a - x, "So weit ist es bis zum Spiegel"], [1, 2 * a, "So weit war es vorher"], [1, 2 * (a + x), "Der Abstand wird kleiner"]] };
    }],
    ["S3 Reflektor", (f) => {
      const m = f.match(/Zwischen Strahl und Spiegel sind es (\d+)°/); if (!m) return null;
      const w = z(m[1]); return { felder: [90 - w, w], toleranz: 0.4, falschFelder: [[0, w, "Winkel zum Spiegel"], [0, 180 - 2 * w, "der ganze Winkel zwischen"], [1, 90 - w, "So groß ist der Winkel am ersten Spiegel"], [1, 90 + w, "Mehr als 90°"], [1, 2 * w, "Zeichne das Dreieck"]] };
    }],
    ["K1 Laser zum Mond", (f) => {
      const m = f.match(/kommt ([\d,]+) s nach dem Abschuss wieder an/); if (!m) return null;
      const t = z(m[1]), d = (C * t) / 2; pruefe(d >= 356000 && d <= 407000, `K1: der Mond wäre ${d} km entfernt`);
      return { felder: [t / 2, d], toleranz: 0.004, falschFelder: [[0, t, "für hin und zurück"], [0, 2 * t, "Halbieren"], [1, C * t, "Weg hin und zurück"], [1, 2 * C * t, "Halbieren"], [1, C / (t / 2), "Du hast geteilt"]] };
    }],
    ["K2 Taucherlampe", (f) => {
      const m = f.match(/Im (Wasser|Glas) ist der Winkel zum Lot ([\d,]+)°/), t = (n) => ((f.match(new RegExp(`${n}((?: [\\d,]+°){8})`)) || [])[1] || "").trim().split(" ").map((x) => z(x.replace("°", ""))); if (!m) return null;
      const b = z(m[2]), luft = t("in der Luft"), eigen = t(`im ${m[1]}`), ander = t(m[1] === "Wasser" ? "im Glas" : "im Wasser"), st = m[1].toLowerCase();
      pruefe(luft.every((x, i) => x === 10 * (i + 1)) && [["im Wasser", 1.333], ["im Glas", 1.5]].every(([n, k]) => t(n).every((x, i) => nahe(x, inStoff(k, 10 * (i + 1)), 0.37))), `K2: die Messreihe passt nicht („${f}“)`);
      pruefe((m[1] === "Wasser") === /Wasseroberfläche/.test(f), `K2: Lampe und Stoff passen nicht zusammen („${f}“)`);
      const a = luft[eigen.indexOf(b)], j = ander.indexOf(b);
      return { felder: [a, 90 - a], toleranz: 0.4, falschFelder: [[0, b, "So groß ist der Winkel im Stoff"], [0, 90 - a, "Gefragt ist zuerst der Winkel zum Lot"], [0, rund(inStoff(ZAHL[st], b), 1), "als käme das Licht aus der Luft"], ...(j >= 0 ? [[0, luft[j], "in der Zeile für"]] : []), [1, a, "Das ist der Winkel zum Lot"], [1, 90 - b, "nach dem Knick"], [1, 180 - a, "Ergänze auf 90°"]] };
    }],
    ["K3 Glasfaser", (f) => {
      const m = f.match(/Zwischen Strahl und Wand misst man (\d+)°\. .* kommt es ([\d,]+) mm weiter\. .*Grenzwinkel von Glas ist 42°.* auf (\d+) m Faser/); if (!m) return null;
      const [w, s, L] = m.slice(1).map(z); pruefe(90 - w > 42, `K3: bei ${w}° zur Wand ginge das Licht verloren`);
      return { felder: [90 - w, (L * 1000) / s], toleranz: 0.4, falschFelder: [[0, w, "Winkel zur Wand"], [0, 180 - w, "Ergänze auf 90°"], [1, L / s, "Meter in Millimeter"], [1, (100 * L) / s, "nicht 100"], [1, L * 1000 * s, "Teile die Länge"]] };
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
    seite: SEITE, abschnitte: ["sec-sehen", "sec-strahlen", "sec-schatten", "sec-lichtgeschwindigkeit", "sec-grenzflaechen", "sec-reflexion", "sec-spiegelbild", "sec-brechung", "sec-totalreflexion"], ziele: 9, brot: "1. Wie breitet Licht sich aus?",
    klasse: 7, einheit: "optische-phaenomene", einheitKarte: "2. Optische Phänomene an Grenzflächen", praefix: "op",
    karten: [["physik/klasse-7/optische-phaenomene/index.html", "lichtausbreitung.html", "1. Wie breitet Licht sich aus?"]],
    formeln: ["Sehen", "Lichtstrahlen", "Schatten", "Lichtgeschwindigkeit", "Licht trifft auf Gegenstände", "Reflexionsgesetz", "Spiegelbild", "Brechung", "Totalreflexion"],
    groessen: [["km/s", /300\.000 km\/s und liest: Kilometer pro Sekunde/], ["Blende", /Eine Blende, also eine Pappe mit einem Spalt/], ["Einfallswinkel", /Der Winkel zwischen Lot und ankommendem Strahl heißt Einfallswinkel/], ["α", /kurz α \(sprich: Alpha\)/], ["β", /kurz β \(sprich: Beta\)/], ["absorbiert", /bleibt im Körper stecken, er wird absorbiert/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  // Kein Vorgriff: nichts aus den beiden folgenden Seiten, keine Mathematik und Physik späterer Klassen.
  const m = t.match(/Sinus|\bsin\b|Logarithm|Wurzel|Strahlensatz|Brechzahl|Brechungsgesetz|Wellenlänge|Brennpunkt|Brennweite|Sammellinse|Netzhaut|Spektrum|Prisma|Farbmischung|Zapfen|Kelvin/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["sehen", sehen], ["modell", modell], ["schatten", schatten], ["geschwindigkeit", geschwindigkeit], ["grenzflaechen", grenzflaechen], ["reflexion", reflexion], ["spiegelbild", spiegelbild], ["brechung", brechung], ["total", total], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".op-strahl, .op-strahlspitze, .op-spiegel, .op-lot, .op-kasten, .op-achse, .op-boden, .op-kurve, .op-hilfe, .op-figur, .op-schraffur, .op-balken", async (page) => {
  await waehle(page, "br-s", "glas"); await stelle(page, "br-a", 45); await stelle(page, "sc-a", 4); await waehle(page, "gf-m", "milch");
});
