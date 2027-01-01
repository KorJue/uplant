// Fachliche Prüfung zu „Farben des Lichts“ (Physik, Klasse 7, Optische Phänomene an Grenzflächen, Thema 3).
//
// Eigene Rechenwege: Aus dem Knick der gezeichneten Strahlen wird an jeder Prismenfläche die Brechzahl zurückgerechnet — sie muss für
// jede Farbe an allen Flächen dieselbe sein und von Rot nach Violett wachsen. Die echten Winkel kommen aus der Formel für BK7-Glas,
// Himmelsblau aus der Streuung der Luft (λ hoch −4) und der Luftmasse nach Kasten und Young. Was ein Gegenstand, ein Filter oder ein
// Scheinwerfer mit Rot, Grün und Blau macht, steht hier noch einmal in eigenen Tabellen.
//
// Teile einzeln: UPLANT_NUR=spektrum,zapfen …

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, rollen, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-7/optische-phaenomene/farben.html";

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
// Linienzüge und Vielecke einer Zeichnung mit ihren Daten; rollen() liest nur Zahlen.
const zuege = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} polyline[data-rolle], ${s} polygon[data-rolle]`)].map((e) => ({ ...e.dataset, p: e.getAttribute("points").trim().split(/\s+/).map((q) => q.split(",").map(Number)), farbe: e.style.stroke })), sel);
// Füllfarbe eines Elements als Helligkeiten von Rot, Grün und Blau zwischen 0 und 1 (Bildschirmkennlinie 2,2).
const helligkeit = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => getComputedStyle(e).fill.match(/[\d.]+/g).slice(0, 3).map((x) => (Number(x) / 255) ** 2.2)), sel);
const NAME = { "": "schwarz", 0: "rot", 1: "grün", 2: "blau", "01": "gelb", "02": "magenta", 12: "cyan", "012": "weiß" };
const KANAL = ["Rot", "Grün", "Blau"];
const aufzaehlung = (l) => (l.length ? l.map((i) => KANAL[i]).join(", ").replace(/, ([^,]*)$/, " und $1") : "nichts");

// ════════════════ 1. Spektrum ════════════════

// Brechzahl an der Fläche, auf der Q liegt, aus der Richtung davor und danach; `rein`: aus der Luft ins Glas.
function brechzahl(ecken, P, Q, R, rein) {
  let best = null;
  ecken.forEach((A, i) => { const B = ecken[(i + 1) % 3], l = weit(A, B), ab = Math.abs((B[0] - A[0]) * (A[1] - Q[1]) - (A[0] - Q[0]) * (B[1] - A[1])) / l; if (!best || ab < best.ab) best = { ab, N: [(B[1] - A[1]) / l, -(B[0] - A[0]) / l] }; });
  const sin = (p, q) => { const l = weit(p, q), d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return Math.abs(d[0] * best.N[1] - d[1] * best.N[0]); };
  return best.ab > 0.1 ? NaN : rein ? sin(P, Q) / sin(Q, R) : sin(Q, R) / sin(P, Q);
}
const richtung = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / GRAD;
// BK7 nach der Datenblattformel (λ in µm), kleinste Ablenkung in einem 60°-Prisma.
const bk7 = (l) => Math.sqrt(1 + (1.03961212 * l * l) / (l * l - 0.00600069867) + (0.231792344 * l * l) / (l * l - 0.0200179144) + (1.01046945 * l * l) / (l * l - 103.560653));
const ablenkung = (l) => (2 * Math.asin(bk7(l) / 2)) / GRAD - 60;
const ACHT = ["Rot", "Orange", "Gelb", "Grün", "Blau", "Violett"];
async function spektrum(page) {
  for (const art of ["schirm", "rot", "gruen", "violett", "linse"]) {
    await waehle(page, "pr-a", art);
    const wo = `Spektrum, ${art}`, Z = await zuege(page, "#pr-mount"), prisma = Z.find((x) => x.rolle === "prisma").p, weiss = Z.find((x) => x.rolle === "weiss").p, F = Object.fromEntries(Z.filter((x) => x.rolle === "farbe").map((x) => [x.name, x])), R = await rollen(page, "#pr-mount"), t = await textVon(page, "#pr-bilanz"), text = await textVon(page, "#pr-text");
    pruefe(Object.keys(F).length === 6 && ACHT.every((n) => F[n]), `${wo}: es sind ${Object.keys(F).join(", ")} gezeichnet`);
    const n = ACHT.map((a) => { const p = F[a].p, e = brechzahl(prisma, weiss[0], p[0], p[1], true), x = brechzahl(prisma, p[0], p[1], p[2], false); pruefe(weit(p[0], weiss[1]) < 0.02 && nahe(e, x, 0.012), `${wo}: ${a} wird beim Eintritt mit ${e.toFixed(3)}, beim Austritt mit ${x.toFixed(3)} gebrochen`); return e; });
    pruefe(n.every((x, i) => x > 1.4 && x < 1.65 && (!i || x > n[i - 1] + 0.005)), `${wo}: von Rot bis Violett wächst die Brechung nicht (${n.map((x) => x.toFixed(3))})`);
    const ab = ACHT.map((a) => richtung(F[a].p[1], F[a].p[2]) - richtung(...weiss));
    pruefe(ab.every((x, i) => !i || x > ab[i - 1]), `${wo}: Violett wird nicht am stärksten abgelenkt (${ab.map((x) => x.toFixed(1))})`);
    const q = zahlen(t, /in echtem Glas: Rot ([\d,]+)°, Grün ([\d,]+)°, Violett ([\d,]+)°/, wo), soll = [0.65, 0.53, 0.41].map(ablenkung);
    pruefe(q.every((x, i) => nahe(x, soll[i], 0.11)), `${wo}: in BK7 wären es ${soll.map((x) => x.toFixed(2))}, angezeigt „${t}“`);
    if (art === "schirm") {
      const band = R.band[0], y = ACHT.map((a) => F[a].p[2][1]);
      pruefe(nahe(y[0], band.y, 0.05) && nahe(y[5], band.y + band.height, 0.05) && ACHT.every((a) => nahe(F[a].p[2][0], band.x, 0.05)), `${wo}: das Band liegt nicht dort, wo die Strahlen auftreffen`);
      const [d] = zahlen(t, /sind es nur ([\d,]+)°\. Der Fächer ist etwa zehnmal so breit gezeichnet/, wo);
      pruefe(nahe(d, soll[2] - soll[0], 0.11) && nahe((ab[5] - ab[0]) / (soll[2] - soll[0]), 10, 2), `${wo}: gezeichnet ist der Fächer ${((ab[5] - ab[0]) / (soll[2] - soll[0])).toFixed(1)}-mal so breit wie in Glas`);
      const namen = await page.evaluate((l) => [...document.querySelectorAll("#pr-mount text")].filter((e) => l.includes(e.textContent)).map((e) => e.textContent), ACHT);
      pruefe(namen.join() === ACHT.join() && /Rot am wenigsten, Violett am stärksten/.test(text), `${wo}: die Namen am Schirm sind ${namen}`);
    } else if (art === "linse") {
      const f = [R["weiss-fleck"][0].cx, R["weiss-fleck"][0].cy];
      pruefe(ACHT.every((a) => F[a].p.length === 4 && weit(F[a].p[3], f) < 0.1 && nahe(F[a].p[2][0], F.Rot.p[2][0], 0.02)) && /in einem Fleck: weiß/.test(t) && /nur sortiert/.test(text), `${wo}: die Farben treffen sich nicht in einem Fleck`);
    } else {
      const name = { rot: "Rot", gruen: "Grün", violett: "Violett" }[art], w = F[name], p2 = Z.find((x) => x.rolle === "prisma2").p, xb = R.blende[0].x, loch = [R.blende[0].y + R.blende[0].height, R.blende[1].y], halb = (p) => (1.5 * weit(p[1], p[2])) / (p[2][0] - p[1][0]);
      pruefe(w.wahl === "ja" && ACHT.every((a) => a === name || (F[a].p.length === 3 && nahe(F[a].p[2][0], xb, 0.05) && (F[a].p[2][1] < loch[0] || F[a].p[2][1] > loch[1]))), `${wo}: die Blende lässt nicht nur ${name} durch`);
      // Der Strahl ist 3 Bildpunkte dick; er geht in seiner ganzen Breite durch das Loch.
      const yb = beiX(w.p[1], w.p[2], xb); pruefe(yb - halb(w.p) > loch[0] - 0.15 && yb + halb(w.p) < loch[1] + 0.15, `${wo}: der Strahl bei ${yb.toFixed(1)} streift die Blende (Loch ${loch.map((x) => x.toFixed(1))})`);
      const a = brechzahl(p2, w.p[1], w.p[2], w.p[3], true), b = brechzahl(p2, w.p[2], w.p[3], w.p[4], false), k = ACHT.indexOf(name);
      pruefe(nahe(a, n[k], 0.015) && nahe(b, n[k], 0.015) && weit(w.p[4], [R.fleck[0].cx, R.fleck[0].cy]) < 0.1, `${wo}: im zweiten Prisma wird ${name} mit ${a.toFixed(3)} und ${b.toFixed(3)} gebrochen, im ersten mit ${n[k].toFixed(3)}`);
      pruefe(new RegExp(`kommt nur ${name}\\. .* immer noch nur ${name}`).test(t) && /nicht weiter zerlegen/.test(text), `${wo}: „${t}“`);
    }
  }
}

// ════════════════ 2. Farben von Gegenständen ════════════════

const WIRFT = { tomate: [9, 1, 1], blatt: [2, 6, 1], banane: [9, 8, 1], jeans: [1, 2, 7], papier: [9, 9, 9], shirt: [1, 1, 1] };
const SIEHT = {
  tomate: ["rot", "rot", "fast schwarz", "fast schwarz"], blatt: ["grün", "fast schwarz", "grün", "fast schwarz"], banane: ["gelb", "rot", "grün", "fast schwarz"],
  jeans: ["blau", "fast schwarz", "fast schwarz", "blau"], papier: ["weiß", "rot", "grün", "blau"], shirt: ["fast schwarz", "fast schwarz", "fast schwarz", "fast schwarz"],
};
async function koerperfarben(page) {
  for (const [d, r] of Object.entries(WIRFT)) for (const [i, l] of ["weiss", "rot", "gruen", "blau"].entries()) {
    await waehle(page, "kf-d", d); await waehle(page, "kf-l", l);
    const wo = `${d} in Licht ${l}`, R = await rollen(page, "#kf-mount"), t = await textVon(page, "#kf-bilanz"), da = [0, 1, 2].filter((k) => !i || k === i - 1), zahl = (x, k) => (x || []).filter((e) => e["data-wert"] === k).length;
    for (const k of [0, 1, 2]) pruefe(zahl(R.reflektiert, k) === (da.includes(k) ? r[k] : 0) && zahl(R.absorbiert, k) === (da.includes(k) ? 10 - r[k] : 0), `${wo}: ${KANAL[k]} ist mit ${zahl(R.reflektiert, k)} Kästchen gezeichnet`);
    enthaelt(t, `Reflektiert: ${da.map((k) => `${KANAL[k]} ${r[k]} von 10`).join(", ")} Absorbiert: ${da.map((k) => `${KANAL[k]} 10 − ${r[k]} = ${10 - r[k]}`).join(", ")}`, wo);
    pruefe(t.endsWith(`erscheint ${SIEHT[d][i]}.`), `${wo}: soll ${SIEHT[d][i]}, angezeigt „${t}“`);
    const [f] = await helligkeit(page, '#kf-mount [data-rolle="ding"]');
    pruefe(f.every((x, k) => nahe(x, da.includes(k) ? r[k] / 10 : 0, 0.01)), `${wo}: gezeichnet in den Helligkeiten ${f.map((x) => x.toFixed(2))}`);
    const text = await textVon(page, "#kf-text");
    pruefe((d === "papier" ? (i ? /nimmt es die Farbe des Lichts an/ : /alle Farben fast vollständig/) : d === "shirt" ? /absorbieren fast alles/ : !i ? /gewohnte Farbe/ : SIEHT[d][i] === "fast schwarz" ? /im Licht nicht enthalten/ : /nur, was im Licht enthalten ist/).test(text), `${wo}: „${text}“`);
  }
}

// ════════════════ 3. Farbfilter ════════════════

const LAESST = { ohne: [0, 1, 2], gelb: [0, 1], magenta: [0, 2], cyan: [1, 2], rot: [0], gruen: [1], blau: [2] };
async function filter(page) {
  for (const [a, da] of Object.entries(LAESST)) {
    await waehle(page, "fi-a", a);
    for (const [b, db] of Object.entries(LAESST)) {
      await waehle(page, "fi-b", b);
      const wo = `Filter ${a} und ${b}`, beide = da.filter((k) => db.includes(k)), t = await textVon(page, "#fi-bilanz"), f = (await page.evaluate(() => [...document.querySelectorAll('#fi-mount [data-rolle="filter"], #fi-mount [data-rolle="schirm"]')].map((e) => Number(e.getAttribute("x"))))), z3 = (await zuege(page, "#fi-mount")).filter((x) => x.rolle === "buendel");
      for (const k of [0, 1, 2]) { const ende = z3.find((x) => Number(x.wert) === k).p[1][0], soll = !da.includes(k) ? f[0] : !beide.includes(k) ? f[1] : f[2]; pruefe(nahe(ende, soll, 0.05), `${wo}: ${KANAL[k]} endet bei ${ende} statt ${soll}`); }
      enthaelt(t, `Hinter Filter 1: ${aufzaehlung(da)} Hinter Filter 2: ${aufzaehlung(beide)}, der Schirm ist ${NAME[beide.join("")]}.`, wo);
      const [s] = await helligkeit(page, '#fi-mount [data-rolle="schirm"]'); pruefe(s.every((x, k) => (beide.includes(k) ? x > 0.99 : x < 0.01)), `${wo}: der Schirm leuchtet mit ${s.map((x) => x.toFixed(2))}`);
      const text = await textVon(page, "#fi-text"), zwei = da.length === 2 && db.length === 2 && a !== b;
      pruefe((!beide.length ? /bleibt dunkel/ : a === "ohne" && b === "ohne" ? /^Ohne Filter/ : zwei ? /nimmt eine andere Farbe weg/ : /er nimmt etwas weg/).test(text), `${wo}: „${text}“`);
    }
  }
}

// ════════════════ 4. Licht mischen ════════════════

async function mischung(page) {
  for (const [p, name] of [[[100, 100, 100], "Weiß"], [[100, 100, 0], "Gelb"], [[100, 0, 100], "Magenta"], [[0, 100, 100], "Cyan"], [[100, 0, 0], "Rot"], [[0, 100, 0], "Grün"], [[0, 0, 100], "Blau"], [[0, 0, 0], "Schwarz"], [[50, 50, 50], "Grau"], [[50, 50, 0], "dunkles Gelb"], [[0, 0, 75], "dunkles Blau"], [[100, 25, 0], "Orange"], [[100, 50, 0], "Gelborange"], [[100, 50, 50], "blasses Rot"], [[50, 100, 100], "blasses Cyan"], [[25, 50, 100], "eine Zwischenfarbe"]]) {
    for (const [i, id] of ["ad-r", "ad-g", "ad-b"].entries()) await stelle(page, id, p[i]);
    const wo = `Mischung ${p}`, t = await textVon(page, "#ad-bilanz"), text = await textVon(page, "#ad-text");
    pruefe(t === `Rot ${p[0]} %, Grün ${p[1]} %, Blau ${p[2]} % Mischung: ${name}`, `${wo}: soll ${name}, angezeigt „${t}“`);
    const [g] = await helligkeit(page, '#ad-mount [data-rolle="gesamt"]'), s = await helligkeit(page, '#ad-mount [data-rolle="scheinwerfer"]'), l = await helligkeit(page, '#ad-mount [data-rolle="leuchtpunkt"]');
    pruefe(g.every((x, k) => nahe(x, p[k] / 100, 0.01)), `${wo}: aus der Ferne ${g.map((x) => x.toFixed(2))}`);
    for (const k of [0, 1, 2]) for (const [was, e] of [["Scheinwerfer", s], ["Leuchtpunkt", l]]) pruefe(e[k].every((x, j) => nahe(x, j === k ? p[k] / 100 : 0, 0.01)), `${wo}: ${was} ${KANAL[k]} leuchtet mit ${e[k].map((x) => x.toFixed(2))}`);
    pruefe(({ Weiß: /sehen weiß aus/, Gelb: /obwohl kein gelbes Licht dabei ist/, Schwarz: /bleibt es schwarz/, Grau: /sehen grau aus/ }[name] || /macht die Mischung heller/).test(text), `${wo}: „${text}“`);
  }
  // Die drei Kreise überlappen sich: einmal alle drei, dreimal je zwei, und addieren ihr Licht.
  const k = (await rollen(page, "#ad-mount")).scheinwerfer, in3 = (x, y) => k.filter((c) => Math.hypot(x - c.cx, y - c.cy) < c.r).length;
  const M = [(k[0].cx + k[1].cx + k[2].cx) / 3, (k[0].cy + k[1].cy + k[2].cy) / 3];
  pruefe(in3(...M) === 3 && [[0, 1], [0, 2], [1, 2]].every(([a, b]) => { const c = k[3 - a - b]; return in3((k[a].cx + k[b].cx) / 2 + 0.9 * (M[0] - c.cx) * 0.5, (k[a].cy + k[b].cy) / 2 + 0.9 * (M[1] - c.cy) * 0.5) >= 2; }), "Mischung: die drei Scheinwerfer überlappen sich nicht");
  pruefe(await page.evaluate(() => [...document.querySelectorAll('#ad-mount [data-rolle="scheinwerfer"]')].every((e) => getComputedStyle(e).mixBlendMode === "screen")), "Mischung: die Kreise decken sich ab, statt ihr Licht zu addieren");
}

// ════════════════ 5. Zapfen ════════════════

async function zapfen(page) {
  // Rot und Grün wie im Text, Blau dazu; Gemischtes ist die Summe, reines Gelb reizt genauso.
  const S = { rot: [5, 1, 0], gruen: [5, 7, 0], blau: [1, 1, 9] }, plus = (...l) => [0, 1, 2].map((i) => l.reduce((s, x) => s + x[i], 0));
  S.misch = plus(S.rot, S.gruen); S.gelb = S.misch; S.weiss = plus(S.rot, S.gruen, S.blau);
  for (const art of ["alle", "ohne"]) {
    await waehle(page, "za-a", art);
    const da = art === "alle" ? [0, 1, 2] : [0, 2];
    for (const [l, r] of [["gelb", "misch"], ["rot", "gruen"], ["gruen", "rot"], ["gelb", "weiss"], ["blau", "blau"], ["weiss", "misch"], ["misch", "gelb"]]) {
      await waehle(page, "za-l", l); await waehle(page, "za-r", r);
      const wo = `Zapfen ${art}, ${l} und ${r}`, t = await textVon(page, "#za-bilanz"), text = await textVon(page, "#za-text"), b = await page.evaluate(() => [...document.querySelectorAll('#za-mount [data-rolle="signal"]')].map((e) => ({ seite: e.dataset.seite, w: Number(e.getAttribute("width")) })));
      for (const [s, x] of [["links", l], ["rechts", r]]) pruefe(b.filter((e) => e.seite === s).map((e) => e.w / 16).join() === da.map((i) => S[x][i]).join(), `${wo}, ${s}: gezeichnet ${b.filter((e) => e.seite === s).map((e) => e.w / 16)}, soll ${da.map((i) => S[x][i])}`);
      const gleich = da.every((i) => S[l][i] === S[r][i]);
      pruefe(t.includes(`links: ${da.map((i) => S[l][i]).join(" | ")}, rechts: ${da.map((i) => S[r][i]).join(" | ")}`) && (gleich ? /sehen beide Lichter gleich aus/ : /kann die Lichter unterscheiden/).test(t), `${wo}: „${t}“`);
      pruefe((l === r ? /dasselbe Licht/ : gleich && art === "alle" ? /Davon lebt jeder Bildschirm/ : gleich ? (["rot", "gruen"].includes(l) ? /Rot-Grün-Schwäche/ : /dasselbe Signal/) : /vergleicht die drei Signale|vergleicht die/).test(text), `${wo}: „${text}“`);
      const f = await helligkeit(page, '#za-mount [data-rolle="fleck"]'); if (l === "gelb" && r === "misch") pruefe(f[0].every((x, i) => nahe(x, f[1][i], 1e-9)), `${wo}: die beiden Lichter sehen verschieden aus`);
    }
  }
}

// ════════════════ 6. Himmel (optional) ════════════════

async function himmel(page) {
  // Luftmasse nach Kasten und Young (1989), Streuung der Luft ~ λ hoch −4,08 (Bodhaine u. a. 1999); λ in µm.
  const masse = (h) => 1 / (Math.sin(h * GRAD) + 0.50572 * (h + 6.07995) ** -1.6364), durch = (l) => Math.exp(-0.00874 * l ** -4.08);
  const laengen = [];
  for (const [i, h] of [90, 30, 14, 5, 2, 0].entries()) {
    await stelle(page, "hi-h", i);
    const wo = `Himmel ${h}°`, t = await textVon(page, "#hi-bilanz"), R = await rollen(page, "#hi-mount"), W = (await zuege(page, "#hi-mount")).find((x) => x.rolle === "weg"), m = Number(W.wert), rest = [0.952, 0.91, 0.8].map((x) => { let y = 100; for (let k = 0; k < m; k++) y *= x; return y; });
    pruefe(nahe(m / masse(h), 1, 0.05) && (m === 1 ? /auf dem kürzesten Weg/ : new RegExp(`durchquert ${m}-mal so viel Luft`)).test(t), `${wo}: die Luftmasse ist ${masse(h).toFixed(2)}, angezeigt „${t}“`);
    const q = t.match(/Rot ([\d,]+), Grün ([\d,]+), Blau ([\d,]+)\./) || [];
    rest.forEach((x, k) => pruefe(passt(q[k + 1] || "x", x) && nahe(R.rest[k].width / 1.2, x, 0.01), `${wo}: ${KANAL[k]} soll ${x.toFixed(2)}, angezeigt „${t}“`));
    const [s] = await helligkeit(page, '#hi-mount [data-rolle="sonne"]'); pruefe(s.every((x, k) => nahe(x, rest[k] / rest[0], 0.01)), `${wo}: die Sonne leuchtet mit ${s.map((x) => x.toFixed(2))}`);
    // Der Weg beginnt am Rand der Lufthülle (Kreis um den Erdmittelpunkt) und kommt aus der Höhe h.
    const [E, du] = W.p; pruefe(nahe(Math.atan2(du[1] - E[1], E[0] - du[0]) / GRAD, h, 0.05) && nahe(Math.hypot(E[0] - du[0], E[1] - (du[1] + 620)), 690, 0.1), `${wo}: der Weg des Lichts ist falsch gezeichnet`);
    laengen.push(weit(E, du));
    pruefe((m <= 2 ? /Der Himmel ist blau/ : m <= 10 ? /gelb bis orange/ : /das Abendrot/).test(await textVon(page, "#hi-text")), `${wo}: der Text passt nicht`);
  }
  pruefe(laengen.every((x, i) => !i || x > laengen[i - 1]), `Himmel: der Weg durch die Luft wird nicht länger (${laengen.map((x) => x.toFixed(0))})`);
  pruefe(nahe(durch(0.65), 0.952, 0.006) && nahe(durch(0.56), 0.91, 0.006) && nahe(durch(0.45), 0.8, 0.006), `Himmel: je Luftschicht kommen ${[0.65, 0.56, 0.45].map((l) => durch(l).toFixed(3))} durch`);
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  const je = async (id, l) => { const k = await kasten(page, `sec-${id}`); for (const x of l) enthaelt(k, x, `Beispiel ${id}`); return k; };
  await je("spektrum", [`200 : 50 = ${200 / 50}-mal`, `4 · 1,2 cm = ${de(4 * 1.2)} cm`]);
  const k = await je("koerperfarben", [`0,9 · 200 = ${0.9 * 200} Teile Rot`, "0 Teile Grün", `0,1 · 50 = ${0.1 * 50} Teile Blau`]); pruefe(/sieht rot aus/.test(k) && /80 Teile Grün und 10 Teile Blau/.test(k), `Beispiel T-Shirt: „${k}“`);
  await je("filter", [`kommen durch die erste ${100 * 0.8} Teile`, `0,5 · 80 = ${0.5 * 80} Teile`, `100 − 40 = ${100 - 40} Teile`]);
  await je("mischung", ["2400 · 1080 = 2.592.000", "3 · 2.592.000 = 7.776.000", `rund ${de((3 * 2400 * 1080) / 1e6)} Millionen`, "2 · 2.592.000 = 5.184.000", `rund ${de((2 * 2400 * 1080) / 1e6)} Millionen`]); pruefe(2400 * 1080 === 2592000 && 3 * 2592000 === 7776000 && 2 * 2592000 === 5184000, "Beispiel mischung: die Produkte stimmen nicht");
  await je("zapfen", [`5 + 5 = ${5 + 5}`, `1 + 7 = ${1 + 7}`, "ebenfalls 10 und 8"]);
  await je("himmel", [`0,8 · 80 = ${de(0.8 * 80)} Teile`]);
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-spektrum": (o) => /schon im weißen Licht enthalten/.test(o),
    "quiz-koerper": (o) => o === SIEHT.banane[3],
    "quiz-filter": (o) => o === `${NAME[LAESST.gelb.filter((i) => LAESST.cyan.includes(i)).join("")]}es`,
    "quiz-mischung": (o) => o === "rote und grüne Leuchtpunkte",
    "quiz-zapfen": (o) => /drei Arten von Zapfen/.test(o),
    "quiz-himmel": (o) => /blaue Licht zur Seite gestreut/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

const RUNDEN = 30;
// Gemessen mit werkzeug-streuung.js (200 Züge): n ≈ 20, 36, 84, 154, 50, 36, 47, 50; Schranken für 30 Züge.
const SCHRANKE = [9, 12, 17, 20, 14, 12, 14, 14];
async function aufgaben(page, von, bis) {
  const ziffern = (l) => (l.length ? Number([...l].sort().join("")) : NaN), rest = (l) => [1, 2, 3].filter((i) => !l.includes(i));
  // Die Farbwörter in allen Beugungen, hier eigenständig zugeordnet.
  const aus = (t) => [[/gelb/, [1, 2]], [/cyan/, [2, 3]], [/magenta/, [1, 3]], [/weiß/, [1, 2, 3]], [/rot/, [1]], [/grün/, [2]], [/blau/, [3]]].filter(([re]) => re.test(t)).map((x) => x[1]);
  const auf = [
    ["E1 Was bleibt im Gegenstand?", (f) => {
      const m = f.match(/^(.+?) (?:liegt|sitzt|steht) im weißen Licht und sieht (\S+) aus\. .* vor allem (reflektiert|absorbiert)\?/); if (!m) return null;
      const d = aus(m[2])[0], ja = m[3] === "reflektiert" ? d : rest(d), nein = rest(ja);
      pruefe(d && !aus(m[1]).some((x) => x.join() !== d.join()), `E1: Gegenstand und Farbe passen nicht („${f}“)`);
      return { richtig: ziffern(ja), toleranz: 0.1, falsch: [[ziffern(nein), m[3] === "reflektiert" ? "was er zurückwirft" : "was er absorbiert"], [123, "Nicht alle drei"], ...(ja.length > 1 ? ja.map((i) => [i, "fehlt noch ein Anteil"]) : nein.map((i) => [ziffern([...ja, i]), "Ein Anteil zu viel"]))] };
    }],
    ["E2 Leuchtpunkte", (f) => {
      const m = f.match(/ ist (.+?) zu sehen\. Welche Leuchtpunkte/); if (!m) return null;
      const d = aus(m[1])[0]; if (!d) return null;
      return { richtig: ziffern(d), toleranz: 0.1, falsch: [[ziffern(rest(d)), "bleiben gerade dunkel"], [d.length < 3 ? 123 : NaN, "sieht man Weiß"], ...(d.length > 1 ? d.map((i) => [i, "Hier mischen sich mehrere"]) : rest(d).map((i) => [ziffern([...d, i]), "Hier genügt eines"]))] };
    }],
    ["M1 Breite des Spektrums", (f) => {
      const m = f.match(/Schirm in (\d+) cm Abstand ist das Spektrum ([\d,]+) cm breit\. Petra rückt den Schirm auf (\d+) cm/); if (!m) return null;
      const [a, w, b] = m.slice(1).map(z); return { richtig: (w / a) * b, toleranz: 0.05, falsch: [[w + (b - a) / 100, "nicht um eine feste Breite"], [(w * a) / b, "breiter, nicht schmaler"], [w, "im ersten Abstand"], [(w * b) / 100, "Teile erst durch den ersten Abstand"]] };
    }],
    ["M2 Zwei Folien", (f) => {
      const m = f.match(/Die erste lässt (\d+) % des (rot|grün|blau)en Lichts durch, die zweite (\d+) %\. Vom Scheinwerfer kommen 100 Teile \2es Licht/); if (!m) return null;
      const p = z(m[1]), q = z(m[3]), d = 100 * (p / 100) * (q / 100); return { richtig: d, toleranz: 0.05, falsch: [[p + q - 100, "Nicht die Verluste abziehen"], [(p + q) / 2, "Nicht den Mittelwert"], [100 - d, "So viele Teile werden absorbiert"], [p, "Der zweite Filter fehlt noch"]] };
    }],
    ["S1 Kostüm", (f) => {
      const m = f.match(/von je 100 Teilen Licht: Rot (\d+), Grün (\d+), Blau (\d+)\. .* schickt Rot (\d+) Teile, Grün (\d+) Teile und Blau (\d+) Teile/); if (!m) return null;
      const w = m.slice(1).map(z), r = w.slice(0, 3), l = w.slice(3), farbe = aus(f.slice(0, 30))[0];
      // Das Wort für die Farbe passt zu den Anteilen: Was es nennt, wird am stärksten reflektiert.
      if (farbe) pruefe(farbe.every((i) => rest(farbe).every((k) => r[i - 1] > r[k - 1])), `S1: Farbe und Anteile passen nicht („${f}“)`);
      const soll = r.map((x, i) => (x / 100) * l[i]);
      return { felder: soll, toleranz: 0.3, falschFelder: soll.flatMap((s, i) => (l[i] === 0 ? [[i, r[i], "nicht enthalten"], [i, 100, "nicht enthalten"]] : [...(l[i] === 100 ? [] : [[i, r[i], `Es kommen aber ${l[i]} Teile an`]]), [i, l[i] - s, "was zurückkommt"], [i, l[i], "So viel kommt an"]])) };
    }],
    ["S2 Zapfen", (f) => {
      const m = f.match(/Rotzapfen das Signal (\d) und in den Grünzapfen das Signal (\d) aus\. 1 Teil grünes Licht löst in den Rotzapfen (\d) und in den Grünzapfen (\d) aus\. Ein Bildschirm schickt (\d) Teile? rotes und (\d) Teile? grünes/); if (!m) return null;
      const [rr, rg, gr, gg, a, b] = m.slice(1).map(z); pruefe([rr, rg, gr, gg].join() === "5,1,5,7", `S2: andere Modellwerte als auf der Seite („${f}“)`);
      return { felder: [a * rr + b * gr, a * rg + b * gg], toleranz: 0.1, falschFelder: [[0, a * rr, "Auch das grüne Licht"], [0, b * gr, "Auch das rote Licht"], [0, a + b, "nicht von 1"], [1, b * gg, "Auch das rote Licht"], [1, a * gg + b * rg, "vertauscht"], [1, a + b, "7 aus, nicht 1"]] };
    }],
    ["K1 Millionen Leuchtpunkte", (f) => {
      const m = f.match(/hat ([\d.]+) mal ([\d.]+) Bildpunkte\. .* wenn das ganze Display (\S+) ist/); if (!m) return null;
      const [b, h] = [m[1], m[2]].map((x) => z(x.replace(".", ""))), n = aus(m[3])[0].length, M = (b * h) / 1e6;
      return { felder: [rund(3 * M, 2), rund(n * M, 2)], toleranz: 0.011, falschFelder: [[0, rund(M, 2), "Das sind die Bildpunkte"], [0, rund((3 * (b + h)) / 1e6, 2), "malgenommen"], [0, 3 * b * h, "Gefragt sind Millionen"], [1, rund(3 * M, 2), "Nicht alle Leuchtpunkte"], [1, rund((3 - n) * M, 2), "So viele bleiben dunkel"]] };
    }],
    ["K2 Rot unter Wasser", (f) => {
      const m = f.match(/auf je 2 m Tiefe nur die Hälfte .* fallen ([\d.]+) Teile rotes Licht\. Wie viele Teile kommen in (\d+) m Tiefe an\? In welcher Tiefe sind nur noch ([\d.]+) Teile/); if (!m) return null;
      const [N, t, R] = m.slice(1).map((x) => z(x.replace(".", ""))), halb = (x, n) => { for (let i = 0; i < n; i++) x /= 2; return x; }, n = t / 2; let k = 0; while (halb(N, k) > R + 1e-9) k++;
      pruefe(halb(N, k) === R && k !== n, `K2: ${R} Teile werden nie erreicht`);
      return { felder: [halb(N, n), 2 * k], toleranz: 0.1, falschFelder: [[0, N / (2 * n), "Nicht durch"], [0, n > 1 ? N / 2 : NaN, "Das gilt nach 2 m"], [0, halb(N, 2 * n), "nicht auf je 1 m"], [0, N - halb(N, n), "So viel wurde absorbiert"], [1, k, "So oft muss halbiert werden"], [1, 2 ** k, "Zähle die Halbierungen"], [1, 2 * (k - 1), "Eine Halbierung fehlt"]] };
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
    seite: SEITE, abschnitte: ["sec-spektrum", "sec-koerperfarben", "sec-filter", "sec-mischung", "sec-zapfen", "sec-himmel"], ziele: 6, brot: "3. Farben des Lichts",
    klasse: 7, einheit: "optische-phaenomene", einheitKarte: "2. Optische Phänomene an Grenzflächen", praefix: "op",
    karten: [["physik/klasse-7/optische-phaenomene/index.html", "farben.html", "3. Farben des Lichts"]],
    optional: ["sec-himmel"], optionalKaesten: ["Himmelsblau und Abendrot"], nurOptional: /Himmel|Abendrot|Abendsonne/,
    formeln: ["Spektrum", "Farben von Gegenständen", "Farben mischen", "Wie das Auge Farben sieht"],
    groessen: [["Spektrum", /erscheint dahinter ein buntes Band: das Spektrum/], ["Blende", /Lass mit einer Blende, einer Platte mit Loch/], ["Cyan", /Cyan ist ein helles Blaugrün/], ["Magenta", /Magenta ein kräftiges Pink/], ["Zapfen", /Für Farben gibt es die Zapfen/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|\bsin\b|Logarithm|Exponential|Brechzahl|Brechungsgesetz|Wellenlänge|Frequenz|Photon|Kelvin/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["spektrum", spektrum], ["koerperfarben", koerperfarben], ["filter", filter], ["mischung", mischung], ["zapfen", zapfen], ["himmel", himmel], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 4)], ["aufgaben-b", (page) => aufgaben(page, 4, 8)],
], ".op-balken, .op-gitterkasten", async (page) => {
  await waehle(page, "kf-l", "gruen"); await waehle(page, "za-a", "ohne"); await stelle(page, "hi-h", 4);
});
