// Fachliche Prüfung zu „Bildentstehung durch Linsen“ (Physik, Klasse 7, Optische Phänomene an Grenzflächen, Thema 2).
//
// Die Seite nennt keine Linsengleichung; die Prüfung benutzt sie und die Brechkräfte als eigenen Rechenweg: Bildweiten aus
// 1 : f = 1 : g + 1 : b, das Auge mit Brille aus zwei hintereinanderstehenden Linsen. Was gezeichnet ist, wird aus den Strahlen
// zurückgerechnet — durch das Loch gerade, durch den Brennpunkt, durch die Mitte —, der Lichtfleck aus den äußersten Strahlen.
//
// Teile einzeln: UPLANT_NUR=lochkamera,auge …

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-7/optische-phaenomene/linsen.html";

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
// Die Kerzen einer Zeichnung: Flammenspitze, Fuß, Höhe (negativ: auf dem Kopf).
const kerzen = (page, sel) => page.evaluate((s) => Object.fromEntries([...document.querySelectorAll(`${s} g[data-hoehe]`)].map((g) => {
  const q = g.querySelector("path").getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number), r = g.querySelector("rect"), n = (a) => Number(r.getAttribute(a)), h = Number(g.dataset.hoehe);
  return [g.dataset.rolle, { spitze: [q[0], q[1]], fuss: h > 0 ? n("y") + n("height") : n("y"), h }];
})), sel);
const bildweite = (f, g) => 1 / (1 / f - 1 / g);                       // Linsengleichung, nur hier
const mass = (L) => { const m = L.marken.slice().sort((p, q) => p.wert - q.wert); return { px: (m[m.length - 1].x - m[0].x) / (m[m.length - 1].wert - m[0].wert), null: m[0].x - (m[0].wert * (m[m.length - 1].x - m[0].x)) / (m[m.length - 1].wert - m[0].wert) }; };

// ════════════════ 1. Lochkamera ════════════════

async function lochkamera(page) {
  for (const [g, b, d] of [[20, 10, 0.5], [20, 30, 4], [40, 20, 1], [60, 10, 2], [25, 30, 3], [35, 15, 1.5], [60, 30, 0.5]]) {
    await stelle(page, "lk-g", g); await stelle(page, "lk-b", b); await stelle(page, "lk-d", d);
    const wo = `Lochkamera g ${g}, b ${b}, d ${d}`, R = await rollen(page, "#lk-mount"), K = await kerzen(page, "#lk-mount"), [s] = strahlen(R, "spitze"), [f] = strahlen(R, "fuss"), B = (10 * b) / g, px = K.kerze.h / 10, loch = s[1], xs = R.schirm[0].x1;
    pruefe(nahe((loch[0] - K.kerze.spitze[0]) / px, g, 0.02) && nahe((xs - loch[0]) / px, b, 0.02) && weit(loch, f[1]) < 0.02, `${wo}: Kerze, Loch und Mattscheibe stehen nicht im richtigen Abstand`);
    for (const [n, k, y] of [["Spitze", s, K.kerze.spitze[1]], ["Fuß", f, K.kerze.fuss]]) pruefe(nahe(k[0][1], y, 0.05) && nahe(beiX(k[0], k[1], xs), k[2][1], 0.06) && nahe(k[2][0], xs, 0.05), `${wo}: der Strahl vom ${n} läuft nicht gerade durch das Loch`);
    const bild = R.bild[0]; pruefe(nahe(Math.min(bild.y1, bild.y2), Math.min(s[2][1], f[2][1]), 0.05) && nahe(Math.max(bild.y1, bild.y2), Math.max(s[2][1], f[2][1]), 0.05) && nahe(Math.abs(bild.y2 - bild.y1) / px, B, 0.03) && s[2][1] > f[2][1], `${wo}: das Bild ist ${(Math.abs(bild.y2 - bild.y1) / px).toFixed(2)} cm hoch gezeichnet`);
    // Die Ansicht der Mattscheibe: verkehrt herum, im selben Verhältnis bei jeder Einstellung (1,7-fach).
    pruefe(K.ansicht.h < 0 && nahe(-K.ansicht.h / px / B, 1.7, 0.01), `${wo}: die Ansicht der Mattscheibe ist ${(-K.ansicht.h / px / B).toFixed(3)}-mal so groß wie das Bild`);
    // Ein Punkt der Kerze, durch die beiden Ränder des Lochs: so breit ist sein Fleck auf der Mattscheibe.
    const fleck = beiX([0, 0], [10 * g, d / 2], 10 * (g + b)) - beiX([0, 0], [10 * g, -d / 2], 10 * (g + b));
    const u = await page.evaluate(() => Number(document.querySelector('#lk-mount [data-rolle="unschaerfe"]').getAttribute("stdDeviation")));
    pruefe(nahe(u, (fleck / 10) * px * 1.7 * 0.5, 0.01), `${wo}: das Bild verschwimmt nicht wie der Lichtfleck (${u})`);
    const t = await textVon(page, "#lk-bilanz"), q = t.match(/ist (\d+) : (\d+) [=≈] ([\d,]+)-mal.*Bild: (\d+) : (\d+) · 10 cm [=≈] ([\d,]+) cm hoch, auf dem Kopf.*Fleck von ([\d,]+) mm/) || [];
    pruefe(z(q[1] || "x") === b && z(q[2]) === g && passt(q[3], b / g) && z(q[4]) === b && z(q[5]) === g && passt(q[6], B) && passt(q[7], fleck), `${wo}: soll ${B.toFixed(2)} cm und ${fleck.toFixed(2)} mm, angezeigt „${t}“`);
    pruefe((d <= 0.5 ? /scharfes, aber sehr dunkles/ : d >= 3 ? /hell und verschwommen/ : /Oben und unten sind vertauscht/).test(await textVon(page, "#lk-text")), `${wo}: der Text passt nicht`);
  }
}

// ════════════════ 2. Sammellinse ════════════════

async function sammellinse(page) {
  const F = [12, 10, 8, 6, 5, 4];
  for (const [i, w] of [[0, 1], [0, 12], [0, 16], [1, 10], [1, 16], [2, 5], [3, 6], [3, 13], [4, 9], [5, 4], [5, 8], [5, 16], [4, 1]]) {
    await stelle(page, "sl-f", i); const s = await setzeRegler(page, "sl-s", w), f = F[i];
    const wo = `Sammellinse f ${f}, Schirm ${w}`, R = await rollen(page, "#sl-mount"), { px, null: x0 } = mass(await lies(page, "#sl-mount")), st = strahlen(R, "strahl"), xs = R.schirm[0].x1, xf = R.brennpunkt[0].cx, my = R.brennpunkt[0].cy;
    pruefe(s <= 2.2 * f + 1e-9 && (w > 2.2 * f ? s > 2.2 * f - 1 : s === w) && nahe((xs - x0) / px, s, 0.02) && nahe((xf - x0) / px, f, 0.02), `${wo}: der Schirm steht auf ${s}, gezeichnet bei ${((xs - x0) / px).toFixed(2)}`);
    pruefe(st.length === 5 && st.every((p) => nahe(p[0][1], p[1][1], 0.02) && nahe(p[1][0], x0, 0.05) && nahe(beiX(p[1], p[2], xf), my, 0.15) && nahe(p[2][0], xs, 0.05)), `${wo}: ein Strahl geht nicht durch den Brennpunkt`);
    const y = st.map((p) => p[2][1]), fleck = (Math.max(...y) - Math.min(...y)) / px, breit = (Math.max(...st.map((p) => p[0][1])) - Math.min(...st.map((p) => p[0][1]))) / px;
    pruefe(nahe(breit, 5, 0.01) && nahe(fleck, 5 * Math.abs(1 - s / f), 0.02), `${wo}: der Fleck ist ${fleck.toFixed(2)} cm breit gezeichnet`);
    pruefe(s === f ? !R.fleck : nahe(R.fleck[0].height / px, fleck, 0.03) && nahe(R.fleck[0].y, Math.min(...y), 0.05), `${wo}: der Lichtfleck auf dem Schirm passt nicht zu den Strahlen`);
    const t = await textVon(page, "#sl-bilanz"), q = t.match(/f = (\d+) cm Der Schirm steht (\d+) cm .* ist (etwa )?([\d,]+) cm breit/) || [], soll = 5 * Math.abs(1 - s / f);
    pruefe(z(q[1] || "x") === f && z(q[2]) === s && passt(q[4], soll) && !!q[3] === !nahe(z(q[4]), soll, 1e-9), `${wo}: soll ${soll.toFixed(2)} cm, angezeigt „${t}“`);
    pruefe((s === f ? /genau im Brennpunkt/ : s < f ? /vor dem Brennpunkt/ : /^Hinter dem Brennpunkt/).test(await textVon(page, "#sl-text")), `${wo}: der Text passt nicht`);
  }
  // Stärker gewölbt heißt: breiter gezeichnet und kürzere Brennweite.
  const breit = [];
  for (const i of [0, 1, 2, 3, 4, 5]) { await stelle(page, "sl-f", i); breit.push(await page.evaluate(() => document.querySelector('#sl-mount [data-rolle="linse"]').getBBox().width)); }
  pruefe(breit.every((b, i) => !i || b > breit[i - 1]), `Sammellinse: die Linsen sind ${breit.map((x) => x.toFixed(1))} breit gezeichnet`);
}

// ════════════════ 3. Bilder konstruieren ════════════════

async function bilder(page) {
  for (const g of [7, 8, 10, 12, 15, 21, 30]) {
    await stelle(page, "bk-g", g);
    const b = bildweite(5, g), B = (3 * b) / g;
    for (const n of g === 8 || g === 15 ? [0, 1, 2, 3, 4] : [3, 4]) {
      await stelle(page, "bk-n", n);
      const wo = `Bild g ${g}, Schritt ${n}`, R = await rollen(page, "#bk-mount"), K = await kerzen(page, "#bk-mount"), { px, null: x0 } = mass(await lies(page, "#bk-mount")), S = K.gegenstand.spitze, my = K.gegenstand.fuss;
      const par = strahlen(R, "parallel")[0], mit = strahlen(R, "mittelpunkt")[0], bre = strahlen(R, "brennpunkt-strahl")[0], F = R.brennpunkt.map((c) => c.cx).sort((p, q) => p - q);
      pruefe(nahe((x0 - S[0]) / px, g, 0.02) && nahe((my - S[1]) / px, 3, 0.02) && nahe((x0 - F[0]) / px, 5, 0.02) && nahe((F[1] - x0) / px, 5, 0.02), `${wo}: Gegenstand oder Brennpunkte stehen falsch`);
      pruefe(!!par === n >= 1 && !!mit === n >= 2 && !!bre === n >= 3 && !!K.bild === (n === 4), `${wo}: es sind andere Strahlen gezeichnet, als der Schritt sagt`);
      if (par) pruefe(weit(par[0], S) < 0.05 && nahe(par[1][1], S[1], 0.02) && nahe(par[1][0], x0, 0.05) && nahe(beiX(par[1], par[2], F[1]), my, 0.06), `${wo}: der Parallelstrahl geht nicht durch den Brennpunkt`);
      if (mit) pruefe(weit(mit[0], S) < 0.05 && weit(mit[1], [x0, my]) < 0.05 && nahe(beiX(mit[0], mit[1], mit[2][0]), mit[2][1], 0.15), `${wo}: der Mittelpunktstrahl knickt`);
      if (bre) pruefe(weit(bre[0], S) < 0.05 && nahe(beiX(bre[0], bre[1], F[0]), my, 0.06) && nahe(bre[1][1], bre[2][1], 0.02), `${wo}: der Brennpunktstrahl stimmt nicht`);
      if (bre) {
        const P = schnitt(par[1], par[2], mit[1], mit[2]), Q = schnitt(bre[1], bre[2], mit[1], mit[2]);
        pruefe(weit(P, Q) < 0.3 && nahe((P[0] - x0) / px, b, 0.03) && nahe((P[1] - my) / px, B, 0.03), `${wo}: die Strahlen treffen sich bei ${((P[0] - x0) / px).toFixed(2)} cm, soll ${b.toFixed(2)}`);
        if (K.bild) pruefe(weit(K.bild.spitze, P) < 0.3 && nahe(K.bild.fuss, my, 0.05) && K.bild.h < 0 && weit(par[2], P) < 0.3, `${wo}: das Bild steht nicht dort, wo sich die Strahlen treffen`);
        else pruefe([par, mit, bre].every((s) => s[2][0] > P[0] + 1 || s[2][0] > 620), `${wo}: die Strahlen hören vor dem Treffpunkt auf`);
      }
      const t = await textVon(page, "#bk-bilanz"), text = await textVon(page, "#bk-text");
      if (n < 4) { const q = zahlen(t, /Gegenstandsweite g = (\d+) cm, Brennweite f = (\d+) cm, Gegenstandsgröße G = (\d+) cm/, wo); pruefe(q.join() === `${g},5,3` && /mindestens zwei Strahlen/.test(t) === n < 2, `${wo}: „${t}“`); }
      else {
        const q = t.match(/Bildweite b = ([\d,]+) cm \(bei g = (\d+) cm\) Bildgröße B = b : g · G = ([\d,]+) : (\d+) · 3 cm ([=≈]) ([\d,]+) cm Das Bild ist (kleiner als|genauso groß wie|größer als) der Gegenstand/) || [];
        // Gerechnet wird mit der abgelesenen Bildweite, auf 0,1 cm.
        pruefe(passt(q[1] || "x", b) && z(q[2]) === g && q[3] === q[1] && z(q[4]) === g && passt(q[6], (z(q[1]) / g) * 3) && (q[5] === "=") === nahe(z(q[6]), (z(q[1]) / g) * 3, 1e-9) && nahe(z(q[6]), B, 0.11), `${wo}: soll ${b.toFixed(2)} und ${B.toFixed(2)}, angezeigt „${t}“`);
        pruefe(q[7] === (g > 10 ? "kleiner als" : g === 10 ? "genauso groß wie" : "größer als") && (g > 10 ? /verkleinertes Bild/ : g === 10 ? /gleich groß/ : /vergrößertes Bild/).test(text), `${wo}: „${t}“ und „${text}“`);
      }
      if (n < 4) pruefe([/drei Strahlen weißt du genau/, /^Der Parallelstrahl .* durch den Brennpunkt F/, /^Der Mittelpunktstrahl .* geradeaus/, /^Der Brennpunktstrahl .* parallel zur Achse/][n].test(text), `${wo}: „${text}“`);
    }
  }
}

// ════════════════ 4. Auge ════════════════

// Zwei Strahlen hinter der Augenlinse: wie breit ist ihr Fleck auf der Netzhaut? Breite in mm.
const netzhaut = (R, px) => { const y = strahlen(R, "strahl").map((s) => s[s.length - 1][1]); return (Math.max(...y) - Math.min(...y)) / px; };
async function auge(page) {
  const G = [100, 150, 250, 500, 1000, 5000];
  for (const l of ["aus", "an"]) {
    await waehle(page, "au-l", l);
    const breite = [];
    for (let i = 0; i < 6; i++) {
      await stelle(page, "au-g", i);
      const g = G[i], wo = `Auge ${l}, ${g} mm`, R = await rollen(page, "#au-mount"), t = await textVon(page, "#au-bilanz"), px = 10, st = strahlen(R, "strahl"), xl = st[0][1][0], my = st[1][0][1];
      // Entspannt ist f = 17 mm; sonst so, dass das Bild 17 mm hinter der Linse liegt.
      const f = l === "an" ? 1 / (1 / 17 + 1 / g) : 17, fleck = l === "an" ? 0 : 4 * Math.abs(1 - 17 / bildweite(17, g));
      const q = t.match(/Brennweite der Augenlinse: ([\d,]+) mm, bis zur Netzhaut sind es 17 mm/) || [];
      pruefe(passt(q[1] || "x", f), `${wo}: Brennweite soll ${f.toFixed(2)} mm, angezeigt „${t}“`);
      pruefe(fleck < 1e-9 ? /ein Punkt, das Bild ist scharf/.test(t) : passt((t.match(/Fleck von ([\d,]+) mm/) || [])[1], fleck) && (fleck < 0.02 ? /praktisch scharf/ : /unscharf/).test(t), `${wo}: Fleck ${fleck.toFixed(3)} mm, angezeigt „${t}“`);
      pruefe(nahe(netzhaut(R, px), fleck, 0.01) && nahe((st[0][2][0] - xl) / px, 17, 0.02) && nahe(Math.abs(st[0][1][1] - st[2][1][1]) / px, 4, 0.01), `${wo}: gezeichnet ist ein Fleck von ${netzhaut(R, px).toFixed(3)} mm`);
      // Rückwärts verlängert kommen die Strahlen aus dem Punkt, den das Auge ansieht.
      pruefe(nahe(beiX(st[0][0], st[0][1], xl - g * px), my, g / 50) && nahe(R.netzhautfleck[0].r * 2, Math.max(3, 10 * px * fleck), 0.05), `${wo}: das Licht kommt nicht aus ${g} mm, oder der vergrößerte Fleck ist falsch`);
      breite.push(await page.evaluate(() => document.querySelector('#au-mount [data-rolle="linse"]').getBBox().width));
      pruefe((l === "an" ? (g <= 250 ? /^Zum Nahsehen/ : /^In der Ferne ist die Linse flach/) : g >= 1000 ? /reicht für die Ferne fast aus/ : /erst hinter der Netzhaut/).test(await textVon(page, "#au-text")), `${wo}: der Text passt nicht`);
      pruefe((await textVon(page, "#au-g-anzeige")) === (g >= 1000 ? `${g / 1000} m` : `${g / 10} cm`), `${wo}: der Regler zeigt eine andere Entfernung`);
    }
    pruefe(l === "an" ? breite.every((b, i) => !i || b < breite[i - 1]) : new Set(breite.map((b) => b.toFixed(2))).size === 1, `Auge ${l}: die Augenlinse ist ${breite.map((b) => b.toFixed(1))} dick gezeichnet`);
  }
}

// ════════════════ 5. Brille ════════════════

async function brille(page) {
  const L = { normal: 17, kurz: 18.5, weit: 15.5 }, fb = { keine: null, zer: -197.7, sam: 187.7 }, passend = { normal: "keine", kurz: "zer", weit: "sam" };
  for (const a of Object.keys(L)) for (const b of Object.keys(fb)) {
    await waehle(page, "fe-a", a); await waehle(page, "fe-b", b);
    // Fernes Licht: Die Brille macht ein Bild in fb, 12 mm davor steht das Auge; das ist sein Gegenstand.
    const treff = 1 / (1 / 17 + (fb[b] ? 1 / (fb[b] - 12) : 0)), fleck = 4 * Math.abs(1 - L[a] / treff), gut = b === passend[a];
    const wo = `Auge ${a}, Brille ${b}`, R = await rollen(page, "#fe-mount"), t = await textVon(page, "#fe-bilanz"), st = strahlen(R, "strahl"), xl = st[0][st[0].length - 2][0], px = 10, my = R.treffpunkt[0].cy;
    pruefe(nahe((R.treffpunkt[0].cx - xl) / px, treff, 0.03) && nahe(netzhaut(R, px), fleck, 0.01) && nahe((st[0][st[0].length - 1][0] - xl) / px, L[a], 0.01), `${wo}: Treffpunkt ${treff.toFixed(2)} mm, gezeichnet ${((R.treffpunkt[0].cx - xl) / px).toFixed(2)}`);
    pruefe(st.every((s) => nahe(s[0][1], s[1][1], 0.02) || !fb[b]) && !!R.brille === !!fb[b] && nahe(Math.abs(st[0][st[0].length - 2][1] - st[2][st[2].length - 2][1]) / px, 4, 0.01) && (!fb[b] || (nahe((xl - st[0][1][0]) / px, 12, 0.02) && (Math.abs(st[0][1][1] - my) > Math.abs(st[0][2][1] - my)) === fb[b] > 0)), `${wo}: die Brille steht falsch oder lenkt das Licht in die falsche Richtung`);
    const q = t.match(/treffen sich (genau auf|vor|hinter) der Netzhaut: ([\d,]+) mm hinter der Linse, bis zur Netzhaut sind es ([\d,]+) mm/) || [];
    pruefe(q[1] === (gut ? "genau auf" : treff < L[a] ? "vor" : "hinter") && passt(q[2] || "x", treff) && z(q[3]) === L[a] && (gut ? fleck < 0.02 && /ein Punkt: scharf/.test(t) : passt((t.match(/Fleck von ([\d,]+) mm: unscharf/) || [])[1], fleck)), `${wo}: soll ${treff.toFixed(2)} mm, Fleck ${fleck.toFixed(3)}, angezeigt „${t}“`);
    pruefe(nahe(R.netzhautfleck[0].r * 2, Math.max(3, 10 * px * rund(fleck, 2)), 0.05), `${wo}: der vergrößerte Fleck ist falsch`);
    pruefe((gut ? { normal: /braucht keine Brille/, kurz: /^Die Zerstreuungslinse zieht/, weit: /^Die Sammellinse hilft/ }[a] : b === "keine" ? { kurz: /Augapfel ist zu lang/, weit: /Augapfel ist zu kurz/ }[a] : /passt nicht zu diesem Auge/).test(await textVon(page, "#fe-text")), `${wo}: der Text passt nicht`);
  }
}

// ════════════════ 6. Lupe ════════════════

async function lupe(page) {
  for (const [i, f] of [[0, 12.5], [1, 10], [2, 5], [3, 2.5]]) {
    await stelle(page, "lu-f", i);
    const wo = `Lupe ${f} cm`, R = await rollen(page, "#lu-mount"), t = await textVon(page, "#lu-bilanz"), q = zahlen(t, /aus 25 cm: Bild auf der Netzhaut ([\d,]+) mm Mit Lupe, aus ([\d,]+) cm: Bild auf der Netzhaut ([\d,]+) mm Vergrößerung: 25 cm : ([\d,]+) cm = ([\d,]+)-fach/, wo);
    // Gleicher Sehwinkel vor und hinter der Linse: 5 mm in 25 cm oder in f, abgebildet auf 17 mm.
    pruefe(nahe(q[0], (17 * 5) / 250, 1e-9) && q[1] === f && nahe(q[2], (17 * 5) / (10 * f), 0.0051) && q[3] === f && nahe(q[4], 25 / f, 1e-9), `${wo}: „${t}“`);
    const k = R.kaefer, o = strahlen(R, "oben"), x = o[0][1][0];
    pruefe(nahe((x - k[1].cx) / (x - k[0].cx), f / 25, 0.002) && k[0].ry === k[1].ry && nahe(R.netzhautbild[1].height / R.netzhautbild[0].height, 25 / f, 0.01), `${wo}: Abstände oder Netzhautbilder passen nicht zueinander`);
    o.forEach((s, j) => pruefe(nahe(s[0][0], k[j].cx, 0.05) && nahe(k[j].cy - s[0][1], k[j].ry, 0.05), `${wo}: der Strahl ${j + 1} beginnt nicht am Rand des Käfers`));
    // Das Netzhautbild liegt mittig auf der Achse seiner Zeile, beide im selben Maßstab (36 Punkte je Millimeter) und im Rahmen (124 Punkte).
    R.netzhautbild.forEach((b, j) => pruefe(nahe(b.y + b.height / 2, k[j].cy, 0.06) && nahe(b.height, 36 * [17 / 50, 17 / (2 * f)][j], 0.06) && b.height <= 124, `${wo}: das Netzhautbild ${j + 1} ist falsch gezeichnet (${b.y} + ${b.height})`));
    pruefe((f <= 2.5 ? /klein und stark gewölbt/ : /Je kürzer die Brennweite/).test(await textVon(page, "#lu-text")), `${wo}: der Text passt nicht`);
  }
}

// ════════════════ 7. Fernrohr (optional) ════════════════

async function fernrohr(page) {
  for (const [i, j] of [[0, 0], [0, 3], [1, 1], [2, 2], [3, 3], [3, 0], [2, 0]]) {
    await stelle(page, "fr-o", i); await stelle(page, "fr-e", j);
    const fo = [300, 600, 900, 1200][i], fe = [40, 30, 20, 10][j], wo = `Fernrohr ${fo}/${fe}`, R = await rollen(page, "#fr-mount"), t = await textVon(page, "#fr-bilanz"), st = strahlen(R, "strahl"), F = R.brennpunkt[0];
    const q = t.match(/Länge des Fernrohrs: (\d+) mm \+ (\d+) mm = (\d+) mm Vergrößerung: (\d+) mm : (\d+) mm = ([\d,]+)-fach/) || [];
    pruefe(z(q[1] || "x") === fo && z(q[2]) === fe && z(q[3]) === fo + fe && z(q[4]) === fo && z(q[5]) === fe && passt(q[6], fo / fe), `${wo}: „${t}“`);
    for (const s of st) pruefe(nahe(s[0][1], s[1][1], 0.02) && nahe(beiX(s[1], s[2], F.cx), F.cy, 0.05) && nahe(s[2][1], s[3][1], 0.02) && nahe((F.cx - s[1][0]) / (s[2][0] - F.cx), fo / fe, 0.02 * (fo / fe)) && nahe(Math.abs(s[1][1] - F.cy) / Math.abs(s[2][1] - F.cy), fo / fe, 0.03 * (fo / fe)), `${wo}: die Strahlen gehen nicht durch den gemeinsamen Brennpunkt oder kommen nicht parallel heraus`);
    pruefe(st.every((s) => s[3][0] <= 632.1 && s[3][0] > s[2][0] + 20), `${wo}: der Strahl hinter dem Okular fehlt`);
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  const k = {};
  for (const id of ["lochkamera", "sammellinse", "bilder", "auge", "brille", "lupe", "fernrohr"]) k[id] = await kasten(page, `sec-${id}`);
  const je = (id, l) => { for (const x of l) enthaelt(k[id], x, `Beispiel ${id}`); };
  je("lochkamera", [`6 : 20 = ${de(6 / 20)}-mal`, `0,3 · 15 cm = ${de((6 / 20) * 15)} cm`]);
  je("sammellinse", [`auf je 1 cm um ${de(4 / 10)} cm`, `fehlen noch ${10 - 7} cm`, `3 · 0,4 cm = ${de(4 * (1 - 7 / 10))} cm`, `ist man ${15 - 10} cm darüber`, `5 · 0,4 cm = ${de(4 * (15 / 10 - 1))} cm`]);
  je("bilder", [`30 : 6 = ${30 / 6}-mal`, `5 · 3 cm = ${(3 * 30) / 6} cm`]); pruefe(nahe(bildweite(5, 6), 30, 1e-9), "Beispiel bilder: mit f = 5 cm liegt das Bild nicht bei 30 cm");
  je("auge", [`1,8 : 9 = ${de(1.8 / 9)}-mal`, `0,2 · 17 mm = ${de((1.8 / 9) * 17)} mm`]);
  je("brille", [`50 cm = 0,5 m`, `1 : 0,5 = ${1 / 0.5} dpt`, `1 : 4 = ${de(1 / 4)}, das sind ${100 / 4} cm`]);
  je("lupe", [`25 cm : 10 = ${de(25 / 10)} cm`]); je("fernrohr", [`40 · 10 = ${40 * 10}-fach`, `400 · 0,05 mm = ${400 * 0.05} mm`]);
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-lochkamera": (o) => /halb so groß/.test(o),
    "quiz-sammellinse": (o) => o === "im Abstand der Brennweite",
    "quiz-bilder": (o) => o === "geradeaus",
    "quiz-auge": (o) => /macht die Linse flacher/.test(o),
    "quiz-brille": (o) => o === "eine Zerstreuungslinse",
    "quiz-lupe": (o) => /stark gewölbte Sammellinse mit 5 cm/.test(o) && 25 / 5 === 5,
    "quiz-fernrohr": (o) => /Okular mit kürzerer/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

const RUNDEN = 30;
// Gemessen mit werkzeug-streuung.js (200 Züge): n ≈ 455, 38, 1, 48, 429, 156, 337, 104; Schranken für 30 Züge. Bei M1 steht alles in der
// Zeichnung: 25 verschiedene Strahlengänge in 400 Zügen, das gibt für 30 Züge mindestens 10.
const SCHRANKE = [24, 13, 1, 14, 24, 21, 23, 18], GAENGE = 10;
async function aufgaben(page, von, bis) {
  const gaenge = new Set();                                            // M1: Der Text ist immer derselbe, verschieden ist das Bild.
  const auf = [
    ["E1 Bildgröße", (f) => {
      const m = f.match(/ist (\d+) m hoch und steht (\d+) m vor einer Lochkamera\. Die Kamera ist (\d+) cm tief/); if (!m) return null;
      const [G, g, b] = m.slice(1).map(z); return { richtig: (G * b) / g, toleranz: 0.05, falsch: [[(G * g) / b, "Andersherum"], [G, "So viele Meter ist das Motiv hoch"], [(100 * G * b) / g, "ein Umrechnen zu viel"], [b, "So tief ist die Kamera"]] };
    }],
    ["E2 Lupe", (f) => {
      let m = f.match(/Ihre Brennweite ist ([\d,]+) cm\. Wievielfach/); const V = !!m; m = m || f.match(/„([\d,]+)×“, sie vergrößert also \1-fach/); if (!m) return null;
      const x = z(m[1]); return { richtig: 25 / x, toleranz: 0.01, falsch: [[x / 25, "Andersherum"], [25 * x, V ? "nicht malnehmen" : "teilen, nicht malnehmen"], [25 - x, "nicht abziehen"]] };
    }],
    ["M1 Strahlengang", (f, r) => {
      if (!/Ein Kästchen ist 1 cm breit und hoch/.test(f) || !r) return null;
      const { px, achse, parallel: p, mitte: q, gegenstand: o, F } = r, xl = p[1][0], P = schnitt(p[1], p[2], q[0], q[1]), g = (xl - o.x) / px, G = (achse - o.y) / px, b = (P[0] - xl) / px, B = (P[1] - achse) / px;
      pruefe(weit(p[0], [o.x, o.y]) < 0.05 && nahe(p[0][1], p[1][1], 0.02) && nahe(beiX(p[1], p[2], F), achse, 0.05) && nahe(q[1][0], xl, 0.05) && nahe(q[1][1], achse, 0.05) && nahe(beiX(q[0], q[1], q[2][0]), q[2][1], 0.05) && weit(p[2], P) < 0.1, "M1: ein Strahl ist falsch gezeichnet");
      pruefe([g, G, 2 * b, 2 * B].every((x) => nahe(x, Math.round(x), 0.02)) && nahe(1 / g + 1 / b, px / (F - xl), 0.002) && P[1] < r.unten && P[0] < r.rechts, `M1: abzulesen wären b = ${b.toFixed(2)}, B = ${B.toFixed(2)}`);
      gaenge.add([g, b, G].map((x) => x.toFixed(1)).join());
      const bb = rund(2 * b) / 2, BB = rund(2 * B) / 2, ff = (F - xl) / px;
      return { felder: [bb, BB], toleranz: 0.3, falschFelder: [[0, bb === g ? NaN : rund(g), "Abstand des Gegenstands"], [0, ff, "Abstand des Brennpunkts"], [0, g + bb, "von der Linse aus"], [1, bb === g ? NaN : G, "So groß ist der Gegenstand"], [1, G + BB, "nur von der Achse"]] };
    }, (seite, box) => seite.evaluate((b) => {
      const s = document.querySelector(`${b} .aufgabe-prompt svg`); if (!s) return null;
      const n = (e, a) => Number(e.getAttribute(a)), k = (r) => { const q = s.querySelector(`[data-rolle="${r}"]`).getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number), o = []; for (let i = 0; i + 1 < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };
      const gx = [...s.querySelectorAll("line.op-gitter")].filter((l) => n(l, "x1") === n(l, "x2")).map((l) => n(l, "x1")).sort((p, q) => p - q), gy = [...s.querySelectorAll("line.op-gitter")].filter((l) => n(l, "y1") === n(l, "y2")).map((l) => n(l, "y1")), g = s.querySelector('[data-rolle="gegenstand"]');
      return { px: gx[1] - gx[0], achse: n(s.querySelector("line.op-achse"), "y1"), parallel: k("parallel"), mitte: k("mittelpunkt"), gegenstand: { x: n(g, "x2"), y: n(g, "y2") }, F: n(s.querySelector('[data-rolle="brennpunkt"]'), "cx"), rechts: Math.max(...gx), unten: Math.max(...gy) };
    }, box)],
    ["M2 Bild im Auge", (f) => {
      const m = f.match(/ist ([\d,]+) m hoch und ([\d,]+) m von dir entfernt\. .* Netzhaut 17 mm/); if (!m) return null;
      const [G, d] = m.slice(1).map(z); return { richtig: (17 * G) / d, toleranz: 0.006, falsch: [[(17 * d) / G, "Andersherum"], [(1.7 * G) / d, "schon Millimeter"], [(17000 * G) / d, "kürzt sich"], [17, "So weit ist es von der Linse"]] };
    }],
    ["S1 Vor und hinter dem Brennpunkt", (f) => {
      const m = f.match(/Ein (\d+) cm breites Bündel .* mit der Brennweite (\d+) cm\. .* Lichtfleck ([\d,]+) cm hinter der Linse, und wie breit ist er ([\d,]+) cm/); if (!m) return null;
      const [D, F, a, c] = m.slice(1).map(z), breit = (x) => D * Math.abs(1 - x / F); pruefe(a < F && c > F, `S1: „${f}“`);
      return { felder: [breit(a), breit(c)], toleranz: 0.05, falschFelder: [[0, (D * a) / F, "vom Brennpunkt aus"], [0, D, "So breit ist das Bündel an der Linse"], [1, (D * c) / F, "vom Brennpunkt aus"], [1, D, "in der doppelten Brennweite"], [1, 0, "nur genau im Brennpunkt"]] };
    }],
    ["S2 Dioptrien", (f) => {
      const m = f.match(/Sammellinsen mit ([\d,]+) cm Brennweite\. .* stehen −([\d,]+) dpt/); if (!m) return null;
      const [F, D] = m.slice(1).map(z); return { felder: [100 / F, 100 / D], toleranz: 0.02, falschFelder: [[0, 1 / F, "zuerst in Meter um"], [0, F / 100, "Brennweite in Metern"], [0, 10 / F, "nicht 10 cm"], [1, 1 / D, "in Metern. Gefragt sind Zentimeter"], [1, 100 * D, "nicht malnehmen"], [1, 10 / D, "nicht 10 cm"]] };
    }],
    ["K1 Turm", (f) => {
      const m = f.match(/einer (\d+) cm tiefen Lochkamera aus (\d+) m Entfernung\. Auf dem Foto ist er (\d+) cm hoch\. .* nur (\d+) cm hoch ist/); if (!m) return null;
      const [b, g, B, B2] = m.slice(1).map(z), G = (B * g) / b, W = (G * b) / B2; pruefe(G >= 15 && G <= 60 && W > g, `K1: Turm ${G} m, Abstand ${W} m`);
      return { felder: [G, W], toleranz: 0.2, falschFelder: [[0, (B * b) / g, "Andersherum"], [0, G / 100, "schon in Metern"], [0, (g * b) / B, "vertauscht"], [1, (g * B2) / B, "weiter weg, nicht näher"], [1, W - g, "noch zurückgehen"], [1, g + B - B2, "um das Verhältnis"]] };
    }],
    ["K2 Beamer", (f) => {
      const m = f.match(/ein ([\d,]+) cm hohes Bildchen auf einem Chip, (\d+) cm vor der Linse\. Die Wand ist ([\d,]+) m hinter der Linse\. .* wenn das Bild (\d+) cm hoch/); if (!m) return null;
      const [G, g, b, H] = m.slice(1).map(z), B = (G * 100 * b) / g, W = (H * g) / G / 100;
      return { felder: [B, W], toleranz: 0.02, falschFelder: [[0, (G * b) / g, "zuerst Meter in Zentimeter"], [0, (G * g) / (100 * b), "Andersherum"], [0, (G * (100 * b + g)) / g, "von der Linse aus"], [1, 100 * W, "Das sind Zentimeter"], [1, (H * G) / g / 100, "vertauscht"], [1, H / 100, "So hoch soll das Bild werden"]] };
    }],
  ];
  for (let i = von; i < bis; i++) {
    const [name, deute, liesRoh] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, liesRoh, loesung: true });
  }
  if (von <= 2 && bis > 2) pruefe(gaenge.size >= GAENGE, `M1: nur ${gaenge.size} verschiedene Strahlengänge in ${RUNDEN} Zügen (erwartet ≥ ${GAENGE})`);
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ["sec-lochkamera", "sec-sammellinse", "sec-bilder", "sec-auge", "sec-brille", "sec-lupe", "sec-fernrohr"], ziele: 7, brot: "2. Bildentstehung durch Linsen",
    klasse: 7, einheit: "optische-phaenomene", einheitKarte: "2. Optische Phänomene an Grenzflächen", praefix: "op",
    karten: [["physik/klasse-7/optische-phaenomene/index.html", "linsen.html", "2. Bildentstehung durch Linsen"]],
    optional: ["sec-fernrohr"], optionalKaesten: ["Fernrohr und Mikroskop"], nurOptional: /Fernrohr|Mikroskop|Okular|Objektiv/,
    formeln: ["Lochkamera", "Sammellinse", "Bilder konstruieren", "Auge und Brille", "Lupe"],
    groessen: [["Mattscheibe", /hinten durchscheinendes Papier, die Mattscheibe/], ["Brennweite", /Sein Abstand von der Linse heißt Brennweite/], ["Gegenstandsweite", /Der Abstand des Gegenstands von der Linse heißt Gegenstandsweite/], ["Bildweite", /der Abstand des Bildes Bildweite/], ["Netzhaut", /Das Bild entsteht auf der Netzhaut/], ["Zerstreuungslinse", /gibt es dafür die Zerstreuungslinse/], ["dpt", /in Dioptrien, kurz dpt: 1 geteilt durch/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|\bsin\b|Logarithm|Wurzel|Strahlensatz|Brechzahl|Brechungsgesetz|Linsengleichung|1 ?[:/] ?f\b|Wellenlänge|Spektrum|Prisma|Farbmischung|Zapfen|Kelvin/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["lochkamera", lochkamera], ["sammellinse", sammellinse], ["bilder", bilder], ["auge", auge], ["brille", brille], ["lupe", lupe], ["fernrohr", fernrohr], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 4)], ["aufgaben-b", (page) => aufgaben(page, 4, 8)],
], ".op-strahl, .op-strahlspitze, .op-lot, .op-kasten, .op-achse, .op-boden, .op-hilfe, .op-linse, .op-netzhaut, .op-iris, .op-auge, .op-schwelle, .op-mitte, .op-pfeil, .op-balken", async (page) => {
  await waehle(page, "au-l", "an"); await waehle(page, "fe-a", "kurz"); await waehle(page, "fe-b", "zer"); await stelle(page, "bk-n", 4);
});
