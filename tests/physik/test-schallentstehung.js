// Fachliche Prüfung: Physik, Klasse 7, Akustische Phänomene, Thema 1 „Wie entsteht Schall?“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. SCHWINGUNG: Der Ausschlag wird an der gezeichneten Skala abgelesen und gegen Dauer und Ausschlag der Schallquelle gehalten;
//      der Körper geht durch den abgelesenen Punkt.
//   2. VERSUCH: Lineale maßstäblich (Überstand und Tiefe in cm); ob ein Vergleich fair ist, entscheidet die Zahl der Unterschiede.
//   3. AMPLITUDE: Höchster Punkt und Dauer einer Schwingung aus der gezeichneten Kurve, die Schreibspitze an ihrem Ende.
//   4. FREQUENZ: Die Schwingungen werden an der Kurve gezählt (Durchgänge durch die Ruhelage).
//   5. SAITE: Frequenz aus Länge, Spannkraft und Querschnitt der Saite; die Punkte des Diagramms liegen auf Länge · Frequenz = gleich.
//   6. KLANG: Ob sich die verschobene Kopie mit dem Bild deckt, wird an den beiden gezeichneten Linien gemessen.
//   7. PANFLÖTE: Längen der Rohre im Bild, Frequenz aus der Schallgeschwindigkeit (ein Viertel der Strecke je Schwingung).
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-7/akustische-phaenomene/schallentstehung.html";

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
// Zeitpunkte, an denen die Kurve von unten nach oben durch die Ruhelage geht.
const anstiege = (k) => { const t = []; for (let i = 1; i < k.length; i++) if (k[i - 1][1] < 0 && k[i][1] >= 0) t.push(k[i - 1][0] + ((k[i][0] - k[i - 1][0]) * -k[i - 1][1]) / (k[i][1] - k[i - 1][1])); return t; };
const hoehe = (k) => Math.max(...k.map((p) => p[1]));

// ════════════════ 1. Schwingung in Zeitlupe ════════════════

// Ausschlag in mm und Frequenz in Hz: Lineal mit 20 cm Überstand 8000 : 20² = 20 Hz, Gitarrensaite 100 Hz, Basslautsprecher 50 Hz.
const KOERPER = { lineal: [12, 8000 / 20 ** 2], saite: [2, 100], lautsprecher: [4, 50] };
async function schwingung(page) {
  for (const [q, [A, f]] of Object.entries(KOERPER)) {
    await waehle(page, "sw-q", q);
    let vorher = null;
    for (const k of [0, 1, 4, 5, 7, 10, 12, 15, 18, 20, 25, 33, 40]) {
      await stelle(page, "sw-t", k);
      const wo = `Schwingung ${q}, Stufe ${k}`, s = await lies(page, "#sw-mount"), r = await rollen(page, "#sw-mount");
      const T = 1000 / f, t = (k / 20) * T, y = A * Math.cos(2 * Math.PI * f * (t / 1000));
      const g = s.gitter.slice().sort((a, b) => a.wert - b.wert), Y = (px) => g[0].wert + ((px - g[0].y) * (g[4].wert - g[0].wert)) / (g[4].y - g[0].y);
      const p = r.abgelesen[0], koerper = paare(r.koerper[0].z);
      pruefe(g.length === 5 && g[4].wert === A && nahe(Y(g[2].y), 0, 1e-6), `${wo}: die Skala geht nicht von −${A} mm bis ${A} mm`);
      pruefe(nahe(Y(p.cy), y, 0.01 * A), `${wo}: im Bild sind es ${Y(p.cy).toFixed(3)} mm statt ${y.toFixed(3)} mm`);
      pruefe(nahe(bei(koerper, p.cx), p.cy, 1.2), `${wo}: der Körper geht nicht durch den abgelesenen Punkt (${bei(koerper, p.cx).toFixed(1)} statt ${p.cy})`);
      // Ruhelage und Umkehrlagen: gestrichelt an derselben Stelle, bei 0 und ±A.
      const lagen = [...r.ruhe, ...r.umkehr].map((e) => Y(bei(paare(e.z), p.cx))).sort((a, b) => a - b);
      pruefe(lagen.length === 3 && [-A, 0, A].every((w, i) => nahe(lagen[i], w, 0.02 * A)), `${wo}: Ruhelage und Umkehrlagen liegen bei ${lagen.map((x) => x.toFixed(2)).join(", ")} mm`);
      const b = await textVon(page, "#sw-bilanz"), tx = await textVon(page, "#sw-text"), kurz = `${de(t, 1)} ms`;
      pruefe((await textVon(page, "#sw-t-anzeige")) === kurz, `${wo}: der Regler zeigt nicht ${kurz}`);
      for (const x of [`Auslenkung: ${de(y, 1)} mm (${nahe(y, 0, 1e-6) ? "Ruhelage" : y > 0 ? "nach oben" : "nach unten"})`, `Eine Schwingung dauert ${de(T)} ms.`, `${kurz} : ${de(T)} ms = ${de(t / T)} Schwingungen`]) enthaelt(b, x, wo);
      const rest = k % 20, tempo = -Math.sin((2 * Math.PI * rest) / 20), pf = (r.richtung || []).map((e) => e.text).join("");
      pruefe(pf === (nahe(tempo, 0, 1e-9) ? "" : tempo > 0 ? "↑" : "↓"), `${wo}: der Pfeil zeigt „${pf}“`);
      pruefe(k === 0 ? /ganz oben und wird losgelassen/.test(tx) : rest === 0 ? tx.includes(k === 20 ? "eine ganze Schwingung" : "zwei ganze Schwingungen") : rest === 10 ? /halbe Schwingung/.test(tx) : nahe(y, 0, 1e-6) ? /durch die Ruhelage/.test(tx)
        : tx.includes(tempo > 0 ? "aufwärts" : "abwärts") && tx.includes(y * tempo > 0 ? "von der Ruhelage weg" : "auf die Ruhelage zu"), `${wo}: „${tx}“`);
      if (k === 20) pruefe(nahe(p.cy, vorher, 0.01), `${wo}: nach einer ganzen Schwingung steht der Körper woanders als am Anfang`);
      if (k === 0) vorher = p.cy;
    }
  }
}

// ════════════════ 2. Versuch ════════════════

async function versuch(page) {
  const M = [[16, 10], [10, 10], [16, 20], [6, 5], [20, 20], [10, 5]];
  for (const [i, m1] of M.entries()) for (const m2 of [M[(i + 1) % 6], M[(i + 2) % 6], m1]) {
    await stelle(page, "vs-l1", m1[0]); await waehle(page, "vs-a1", m1[1]); await stelle(page, "vs-l2", m2[0]); await waehle(page, "vs-a2", m2[1]);
    const wo = `Versuch: ${m1} gegen ${m2}`, r = await rollen(page, "#vs-mount");
    for (const [k, [l, a]] of [m1, m2].entries()) {
      const u = r.ueberstand[k], li = paare(r.lineal[k].z), cm = (u.x2 - u.x1) / l, ende = li[li.length - 1], kante = li.find((p) => nahe(p[0], u.x1, 0.5));
      pruefe(nahe(cm, 15, 0.01) && u["data-wert"] === l && !!kante && nahe(ende[0], u.x2, 0.5), `${wo}: Messung ${k + 1} ragt ${((ende[0] - u.x1) / 15).toFixed(2)} cm über die Kante statt ${l} cm`);
      pruefe(!!kante && nahe(ende[1] - kante[1], (a / 10) * cm, 0.1), `${wo}: Messung ${k + 1} ist ${(10 * (ende[1] - kante[1])) / cm} mm heruntergedrückt statt ${a} mm`);
    }
    const b = await textVon(page, "#vs-bilanz"), t = await textVon(page, "#vs-text"), dl = m1[0] !== m2[0], da = m1[1] !== m2[1];
    // Stahllineal, 1 mm dick: f = 0,1615 · d · √(E : ρ) : l², mit E = 200 GPa und ρ = 7850 kg/m³ sind es 8150 : l² (l in cm), gerundet 8000 : l².
    pruefe(nahe(0.16154 * 0.001 * Math.sqrt(200e9 / 7850) * 1e4, 8000, 200), "Versuch: die Zahl 8000 passt nicht zu einem Stahllineal von 1 mm Dicke");
    for (const [k, [l, a]] of [m1, m2].entries()) enthaelt(b, `Messung ${k + 1} ${l} cm ${a} mm ${de(8000 / l / l, 0)} ${{ 5: "leise", 10: "mittel", 20: "laut" }[a]}`, wo);
    enthaelt(b, `Verändert: ${dl && da ? "der Überstand und wie weit heruntergedrückt wird" : dl ? "der Überstand" : da ? "wie weit heruntergedrückt wird" : "nichts"}`, wo);
    pruefe(dl && da ? /^Kein fairer Vergleich/.test(t) : !dl && !da ? /^Zweimal dieselbe Messung/.test(t)
      : t === `Fairer Vergleich: Nur ${dl ? "der Überstand" : "das Herunterdrücken"} ist verschieden. Vergleiche die Schwingungen in einer Sekunde und die Lautstärke.`, `${wo}: „${t}“`);
  }
}

// ════════════════ 3. Amplitude ════════════════

async function amplitude(page) {
  for (const A of [0.1, 0.2, 0.3, 0.4, 0.5]) for (const t of [0, 0.5, 2, 3.5, 6, 10]) {
    await stelle(page, "am-t", t); await stelle(page, "am-a", A);
    const wo = `Amplitude ${A} mm, ${t} ms`, s = await lies(page, "#am-mount"), r = await rollen(page, "#am-mount");
    const g = s.gitter, m = s.marken, Y = (px) => g[0].wert + ((px - g[0].y) * (g[10].wert - g[0].wert)) / (g[10].y - g[0].y), sp = r.spitze[0];
    const y = A * Math.sin(2 * Math.PI * 440 * (t / 1000));
    pruefe(g.length === 11 && nahe(Y(sp.cy), y, 0.002), `${wo}: die Schreibspitze steht bei ${Y(sp.cy).toFixed(3)} mm statt ${y.toFixed(3)} mm`);
    pruefe(m.length === Math.floor(t) + 1, `${wo}: ${m.length} Zeitmarken`);
    if (t === 0) pruefe(!r.bild && /Die Platte steht noch/.test(await textVon(page, "#am-text")), `${wo}: es ist schon eine Kurve da`);
    else {
      const ms = m.length > 1 ? m[1].x - m[0].x : 40, X = (px) => (px - m[0].x) / ms, k = paare(r.bild[0].z).map(([a, b]) => [X(a), Y(b)]);
      pruefe(nahe(ms, 40, 0.01) && nahe(k[0][0], 0, 1e-3) && nahe(k[k.length - 1][0], t, 1e-3) && nahe(k[k.length - 1][1], Y(sp.cy), 0.002), `${wo}: die Kurve geht nicht von 0 ms bis zur Schreibspitze`);
      if (t >= 3.5) {
        const a = anstiege(k), T = a.length > 1 ? (a[a.length - 1] - a[0]) / (a.length - 1) : NaN;
        pruefe(nahe(hoehe(k), A, 0.003), `${wo}: der höchste Punkt liegt bei ${hoehe(k).toFixed(3)} mm`);
        if (a.length > 1) pruefe(nahe(1000 / T, 440, 6), `${wo}: die Kurve gehört zu ${(1000 / T).toFixed(1)} Hz statt 440 Hz`);
      }
      if (t > 2) { const p = r.amplitude[0]; pruefe(nahe(Math.abs(Y(p.y2) - Y(p.y1)), A, 0.003) && nahe(Math.min(Math.abs(Y(p.y1)), Math.abs(Y(p.y2))), 0, 0.003) && nahe(bei(k, X(p.x1)), A, 0.003), `${wo}: der Pfeil der Amplitude reicht nicht von der Ruhelage bis zum höchsten Punkt`); }
    }
    const b = await textVon(page, "#am-bilanz");
    for (const x of [`Amplitude: ${de(A, 1)} mm`, `Höchster Punkt ${de(A, 1)} mm, tiefster Punkt −${de(A, 1)} mm, dazwischen 2 · ${de(A, 1)} mm = ${de(2 * A, 1)} mm`]) enthaelt(b, x, wo);
    pruefe(nahe(zahlen(b, /Auslenkung gerade: (−?[\d,]+) mm/, wo)[0], y, 0.0051), `${wo}: die Auslenkung gerade stimmt nicht`);
    if (t > 0) { const x = await textVon(page, "#am-text"); pruefe(A > 0.35 ? /lauter Ton/.test(x) : A < 0.25 ? /leiser Ton/.test(x) : /^Mittel/.test(x), `${wo}: „${x}“`); }
  }
}

// ════════════════ 4. Frequenz ════════════════

async function frequenz(page) {
  for (const f of [50, 100, 150, 200, 350, 450, 600, 750, 1000]) for (const a of [1, 3, 5]) {
    await stelle(page, "fq-f", f); await stelle(page, "fq-a", a);
    const wo = `Frequenz ${f} Hz, Amplitude ${a}`, s = await lies(page, "#fq-mount"), w = welt(s), k = pfad(s, w, "bild"), r = await rollen(page, "#fq-mount");
    const auf = anstiege(k), T = 1000 / f, n = Math.round(20 / T);
    pruefe(nahe(k[0][0], 0, 0.01) && nahe(k[k.length - 1][0], 20, 0.01) && nahe(hoehe(k), a, 0.02 * a), `${wo}: das Bild zeigt nicht 20 ms, oder die Amplitude ist ${hoehe(k).toFixed(2)}`);
    // Jede Schwingung beginnt mit einem Durchgang nach oben; der erste (bei 0 ms) hat keinen Punkt davor.
    pruefe((auf.length === n - 1 || auf.length === n) && auf.slice(0, n - 1).every((t, i) => nahe(t, (i + 1) * T, 0.03)), `${wo}: im Bild sind es ${auf.length + 1} Schwingungen statt ${n}`);
    pruefe(r.zaehler.length === n && r.zaehler.every((m, i) => nahe(w.X(m.x1), (i + 1) * T, 0.02)), `${wo}: ${r.zaehler.length} Zählstriche, oder sie stehen nicht am Ende jeder Schwingung`);
    // Über den Strichen stehen ihre Nummern, ab 13 Schwingungen nur noch jede fünfte.
    const nummern = await page.evaluate(() => [...document.querySelectorAll("#fq-mount text")].filter((t) => Number(t.getAttribute("y")) < 24).map((t) => [Number(t.textContent), Number(t.getAttribute("x"))]));
    pruefe(nummern.length === (n <= 12 ? n : Math.floor(n / 5)) && nummern.every(([i, x]) => nahe(x, r.zaehler[i - 1].x1, 0.02)), `${wo}: die Nummern der Striche stimmen nicht (${nummern.map((q) => q[0]).join(" ")})`);
    const b = await textVon(page, "#fq-bilanz"), t = await textVon(page, "#fq-text");
    for (const x of [`Gezählt: ${n} ${n === 1 ? "Schwingung" : "Schwingungen"} in 20 ms`, `50 · ${n} = ${f} Schwingungen in einer Sekunde: f = ${f} Hz`]) enthaelt(b, x, wo);
    const m = b.match(/Eine Schwingung dauert 1000 ms : (\d+) (=|≈) ([\d,]+) ms/);
    pruefe(!!m && z(m[1]) === f && passt(m[3], T) && (m[2] === "=") === nahe(z(m[3]), T, 1e-9), `${wo}: eine Schwingung dauert „${m && m[0]}“`);
    pruefe((a >= 4 ? /Er ist laut/ : a <= 2 ? /Er ist leise/ : /mittellaut/).test(t) && (f <= 150 ? /tiefer/ : f <= 400 ? /mittlerer/ : f <= 700 ? /heller/ : /hoher/).test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ 5. Saite ════════════════

// Frequenz einer Saite aus Spannkraft F, Dichte ρ, Durchmesser d und Länge l, im Verhältnis zur ganzen dünnen Saite mit einem Gewichtsstück.
const mersenne = (l, F, d) => Math.sqrt(F / (7850 * Math.PI * (d / 2) ** 2)) / (2 * l);
const saitenton = (l, w, dick) => (100 * mersenne(l, w, dick)) / mersenne(60, 1, 1);
async function saite(page) {
  for (const w of [1, 4]) for (const dick of [1, 2]) for (const [i, l] of [60, 55, 45, 40, 30, 25, 20].entries()) {
    const kraeftig = (i + w + dick) % 2 === 0; await waehle(page, "sa-z", kraeftig ? 2 : 1);
    await waehle(page, "sa-w", w); await waehle(page, "sa-d", dick); await stelle(page, "sa-l", l);
    const wo = `Saite ${l} cm, ${w} Gewichte, Dicke ${dick}, ${kraeftig ? "kräftig" : "sanft"}`, s = await lies(page, "#sa-mount"), we = welt(s), r = await rollen(page, "#sa-mount"), f = saitenton(l, w, dick);
    const P = [...pkt(s, we, "messwert"), ...pkt(s, we, "jetzt")].sort((a, b) => a[0] - b[0]);
    pruefe(P.length === 9 && P.every(([x, y], i) => nahe(x, 20 + 5 * i, 0.05) && nahe(y, saitenton(20 + 5 * i, w, dick), 1.5)), `${wo}: die Punkte des Diagramms stimmen nicht (${P.map((p) => p.map((x) => x.toFixed(0)).join("|")).join(" ")})`);
    const j = pkt(s, we, "jetzt"); pruefe(j.length === 1 && nahe(j[0][0], l, 0.05), `${wo}: hervorgehoben ist nicht ${l} cm`);
    // Zeichnung: Lineal am Monochord als Maßstab, die schwingende Saite endet am Steg.
    const lin = await page.evaluate(() => [...document.querySelectorAll("#sa-mount line[data-lineal]")].map((e) => [Number(e.dataset.lineal), Number(e.getAttribute("x1"))]));
    const C = (px) => lin[0][0] + ((px - lin[0][1]) * (lin[6][0] - lin[0][0])) / (lin[6][1] - lin[0][1]), bogen = r.saite.map((e) => paare(e.z));
    pruefe(lin.length === 7 && bogen.length === 2 && bogen.every((q) => nahe(C(q[0][0]), 0, 0.05) && nahe(C(q[30][0]), l, 0.05)), `${wo}: im Bild schwingen nicht ${l} cm`);
    pruefe(nahe(bogen[0][15][1] - bogen[1][15][1], kraeftig ? 28 : 14, 0.1) || nahe(bogen[1][15][1] - bogen[0][15][1], kraeftig ? 28 : 14, 0.1), `${wo}: kräftig gezupft muss die Saite doppelt so weit schwingen wie sanft (${bogen.map((q) => q[15][1]).join(", ")})`);
    if (l < 60) { const st = paare(r.steg[0].z); pruefe(nahe(C(st[1][0]), l, 0.05) && nahe(st[1][1], bogen[0][30][1], 0.05), `${wo}: der Steg steht nicht am Ende des schwingenden Teils`); } else pruefe(!r.steg, `${wo}: bei der ganzen Saite steht ein Steg`);
    const b = await textVon(page, "#sa-bilanz"), t = await textVon(page, "#sa-text");
    const [a, c, d, e] = zahlen(b, /Länge (\d+) cm, Frequenz f [=≈] ([\d,]+) Hz, (?:lauter|leiser) Ton Länge mal Frequenz: \d+ · ([\d,]+) [=≈] ([\d.]+)/, wo);
    pruefe(a === l && nahe(c, f, 0.051) && d === c && nahe(e, 60 * saitenton(60, w, dick), 1e-6), `${wo}: „${b}“`);
    enthaelt(b, kraeftig ? "lauter Ton" : "leiser Ton", wo); pruefe(/lauter, aber nicht höher/.test(t) === kraeftig, `${wo}: „${t}“`);
    if (l < 60) enthaelt(b, `60 · ${de(saitenton(60, w, dick))} = ${de(60 * saitenton(60, w, dick))}`, wo);
    pruefe(l === 60 ? /^Die ganze Saite/.test(t) : l === 30 ? /doppelt so oft: eine Oktave höher/.test(t) : l === 20 ? /dreimal so oft/.test(t) : /^Kürzer/.test(t), `${wo}: „${t}“`);
    const faktor = saitenton(60, w, dick) / 100;
    pruefe(w === 4 && dick === 2 ? nahe(faktor, 1, 1e-9) && /heben sich beide Änderungen gerade auf/.test(t) : w === 4 ? nahe(faktor, 2, 1e-9) && /doppelt so groß/.test(t) : dick === 2 ? nahe(faktor, 0.5, 1e-9) && /halb so groß/.test(t) : !/gespannt|dick/.test(t), `${wo}: die Wirkung von Spannung und Dicke steht falsch da („${t}“)`);
  }
}

// ════════════════ 6. Ton, Klang, Geräusch, Knall ════════════════

async function klang(page) {
  for (const [q, T, name] of [["ton", 2.5, "Ton"], ["klang", 5, "Klang"], ["geraeusch", 0, "Geräusch"], ["knall", 0, "Knall"]]) for (const s0 of [0, 0.5, 1.5, 2.5, 4, 5, 7, 7.5, 10]) {
    await waehle(page, "kl-q", q); await stelle(page, "kl-s", s0);
    const wo = `${name}, um ${s0} ms verschoben`, s = await lies(page, "#kl-mount"), w = welt(s), B = pfad(s, w, "bild"), K = pfad(s, w, "kopie");
    pruefe(nahe(B[0][0], 0, 0.02) && nahe(B[B.length - 1][0], 20, 0.02) && nahe(K[0][0], s0, 0.02) && nahe(K[K.length - 1][0], 20, 0.02) && B.every(([, y]) => Math.abs(y) <= 1.5), `${wo}: Bild oder Kopie füllen das Diagramm nicht`);
    let kopie = 0, deckung = 0;
    for (let t = s0; t <= 20; t += 0.1) { kopie = Math.max(kopie, Math.abs(bei(K, t) - bei(B, Math.max(0, t - s0)))); deckung = Math.max(deckung, Math.abs(bei(K, t) - bei(B, t))); }
    // Am Sprung des Knalls fällt ein Zeitpunkt leicht auf die andere Seite; sonst ist die Kopie überall gleich.
    if (q !== "knall") pruefe(kopie < 0.05, `${wo}: die Kopie ist keine Kopie (Abweichung ${kopie.toFixed(3)})`);
    const deckt = deckung < 0.06 * hoehe(B), b = await textVon(page, "#kl-bilanz"), t = await textVon(page, "#kl-text");
    pruefe(deckt === (s0 === 0 || (T > 0 && nahe((s0 / T) % 1, 0, 1e-9))) && (deckt || deckung > 0.3 * hoehe(B)), `${wo}: die Linien weichen um ${deckung.toFixed(2)} ab`);
    pruefe(s0 === 0 ? /Noch liegt die Kopie genau auf dem Original/.test(b) : b.includes(deckt ? "Sie deckt sich wieder." : "Sie deckt sich nicht."), `${wo}: „${b}“`);
    if (s0 > 0 && deckt) { enthaelt(b, `Alle ${de(T, 1)} ms wiederholt sich das Bild, das sind 1000 : ${de(T, 1)} = ${de(1000 / T)} Hz`, wo); pruefe(/Zum ersten Mal passt es/.test(b) === (s0 !== T), `${wo}: „${b}“`); } else pruefe(!/Hz/.test(b), `${wo}: ohne Deckung steht eine Frequenz da`);
    pruefe(t.startsWith(name), `${wo}: „${t}“`);
    if (q === "ton") { const a = anstiege(B); pruefe(a.every((x, i) => !i || nahe(x - a[i - 1], T, 0.03)) && B.every(([x, y]) => nahe(y, hoehe(B) * Math.sin((2 * Math.PI * x) / T), 0.02)), `${wo}: der Ton ist keine gleichmäßige Wellenlinie`); }
    if (q === "knall") pruefe(B.filter(([x]) => x < 1.95).every(([, y]) => nahe(y, 0, 0.01)) && Math.max(...B.filter(([x]) => x > 12).map(([, y]) => Math.abs(y))) < 0.05, `${wo}: der Knall beginnt nicht plötzlich oder klingt nicht ab`);
  }
}

// ════════════════ 7. Panflöte ════════════════

async function panfloete(page) {
  let vorher = 0;
  for (let r0 = 1; r0 <= 9; r0++) {
    await stelle(page, "pf-r", r0);
    const wo = `Panflöte, Rohr ${r0}`, r = await rollen(page, "#pf-mount"), b = await textVon(page, "#pf-bilanz"), l = zahlen(b, /Rohr \d: Länge ([\d,]+) cm/, wo)[0];
    const H = r.rohr.map((e) => { const p = paare(e.z); return Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])); }), an = r.rohr.findIndex((e) => e["data-an"] === 1);
    pruefe(r.rohr.length === 9 && an === r0 - 1 && nahe(H[an] / H[0], l / 34, 0.003) && H.every((h, i) => !i || h < H[i - 1]), `${wo}: im Bild ist das Rohr ${((34 * H[an]) / H[0]).toFixed(2)} cm lang statt ${l} cm`);
    // Unten geschlossenes Rohr: Der Schall läuft in einer Schwingung viermal durch das Rohr.
    const f = 34000 / (4 * l);
    pruefe(nahe(z(r.frequenz[0].text.replace(" Hz", "")), f, 0.51) && f > vorher, `${wo}: ${r.frequenz[0].text} statt ${f.toFixed(1)} Hz`); vorher = f;
    enthaelt(b, `Länge mal Frequenz: ${de(l, 1)} · ${de(f, 0)} = 8500`, wo); pruefe(nahe(f, Math.round(f), 1e-9), `${wo}: ${f} Hz ist gerundet, die Gleichung stimmt dann nicht genau`);
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-schwingung"); enthaelt(k, `1000 : 50 = ${de(1000 / 50)} Schwingungen`, "Beispiel Lineal");
  k = await kasten(page, "sec-versuch"); pruefe(nahe(8000 / 400, 20, 1e-9) && nahe(8000 / 100, 80, 1e-9) && /Bei 20 cm sind es 20 Schwingungen in einer Sekunde, der Ton ist sehr tief\. Bei 10 cm sind es 80/.test(k) && /Frage:.*Ich vermute: Je kürzer.*Material:.*Durchführung:.*Beobachtung:.*Auswertung:/.test(k), `Beispiel Protokoll: „${k}“`);
  const teile = await page.evaluate(() => [...document.querySelectorAll("#sec-versuch .wissen-box li")].map((e) => e.textContent.split(":")[0].trim()));
  pruefe(JSON.stringify(teile) === JSON.stringify(["Frage und Vermutung", "Material und Skizze", "Durchführung", "Beobachtung und Messwerte", "Auswertung"]), `Protokoll: die Teile sind ${teile.join(", ")}`);
  k = await kasten(page, "sec-amplitude"); enthaelt(k, `2 · 0,4 mm = ${de(0.8)} mm`, "Beispiel Amplitude");
  k = await kasten(page, "sec-frequenz"); for (const x of [`2200 : 5 = ${de(2200 / 5)} Hz`, `1000 ms : 440 ≈ ${de(1000 / 440)} ms`]) enthaelt(k, x, "Beispiel Kammerton");
  k = await kasten(page, "sec-saite"); for (const x of ["60 · 100 = 6000", `6000 : 150 = ${de(40)}`, "40 · 150 = 6000", `um ${de(60 - 40)} cm`]) enthaelt(k, x, "Beispiel Saite"); pruefe(nahe(saitenton(40, 1, 1), 150, 1e-9), "Beispiel Saite: 40 cm klingen nicht mit 150 Hz");
  k = await kasten(page, "sec-klang"); enthaelt(k, `1000 : 5 = ${de(200)} Wiederholungen`, "Beispiel Geige");
  k = await kasten(page, "sec-instrumente"); for (const x of [`34 · 250 = ${de(8500)}`, `8500 : 500 = ${de(17)}`]) enthaelt(k, x, "Beispiel Rohr"); pruefe(nahe(34000 / 4 / 34, 250, 1e-9), "Beispiel Rohr: 34 cm klingen nicht mit 250 Hz");
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-schwingung": (o) => /verstummt/.test(o),
    "quiz-versuch": (o) => /gleich stark gespannt und aus demselben Material/.test(o),
    "quiz-amplitude": (o) => nahe(z(o.replace(" mm", "")), 0.6 / 2, 1e-9),
    "quiz-frequenz": (o) => /^denselben Ton, nur lauter/.test(o),
    "quiz-saite": (o) => nahe(z(o.replace(" Hz", "")), saitenton(15, 1, 1), 1e-9),
    "quiz-klang": (o) => o === `ein Klang mit ${de(1000 / 4)} Hz`,
    "quiz-instrumente": (o) => /^Er wird tiefer, weil die Luftsäule länger wird/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 74, 12, 6, 213, 51, 108, 1592, 4 (Figuren zählen dort nicht mit)
const SCHRANKE = [12, 5, 3, 14, 10, 13, 17, 2];
// Die Figur einer Aufgabe: Achsen und Kurven in Weltkoordinaten.
const liesFigur = (page, box) => page.evaluate((b) => {
  const s = document.querySelector(`${b} .aufgabe-prompt svg`); if (!s) return null;
  const n = (e, a) => Number(e.getAttribute(a)), y = [...s.querySelectorAll("line[data-wert]")].map((l) => [Number(l.dataset.wert), n(l, "y1")]), x = [...s.querySelectorAll("line[data-wert-x]")].map((l) => [Number(l.dataset.wertX), n(l, "x1")]);
  const ach = (l, p) => { const u = l[0], v = l[l.length - 1]; return u[0] + ((p - u[1]) * (v[0] - u[0])) / (v[1] - u[1]); };
  const kurve = (r) => { const e = s.querySelector(`[data-rolle="${r}"]`); if (!e) return null; const q = e.getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number), o = []; for (let i = 0; i + 1 < q.length; i += 2) o.push([ach(x, q[i]), ach(y, q[i + 1])]); return o; };
  return { xmax: Math.max(...x.map((q) => q[0])), gitter: y.map((q) => q[0]).sort((a, c) => a - c), a: kurve("bild"), b: kurve("bild2") };
}, box);
const zaehle = (k) => anstiege(k).length + (k[k.length - 1][1] < -1e-3 || nahe(k[k.length - 1][1], 0, 1e-2) && anstiege(k).every((t) => t < k[k.length - 1][0] - 0.1) ? 1 : 0);
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Frequenz", (f) => {
      const m = f.match(/schwingt in (\d+) s genau ([\d.]+)-mal\. Wie groß ist die Frequenz/); if (!m) return null;
      const t = z(m[1]), n = z(m[2]);
      return { richtig: n / t, toleranz: 1e-6, falsch: [[n, `Anzahl in ${t} s`], [n * t, "malgenommen"], [n / 60, "nur bei Minuten"]] };
    }],
    ["E2 Amplitude", (f, r) => {
      if (!r || !/Wie groß ist die Amplitude in Millimetern/.test(f)) return null;
      const A = hoehe(r.a), linie = r.gitter.reduce((a, b) => (Math.abs(b - A) < Math.abs(a - A) ? b : a)), nr = r.gitter.filter((g) => g > 1e-9 && g <= linie + 1e-9).length, T = r.xmax / zaehle(r.a);
      pruefe(nahe(A, linie, 0.01 * linie), `E2: die Berge liegen auf keiner Linie (${A.toFixed(3)})`);
      return { richtig: linie, toleranz: 1e-6, falsch: [[2 * linie, "vom höchsten zum tiefsten Punkt"], ...(nahe(nr, linie, 1e-9) ? [] : [[nr, "Nummer der Gitterlinie"]]), [T, "Das ist eine Zeit"]] };
    }, liesFigur],
    ["M1 Schwingungsbild", (f, r) => {
      const m = f.match(/Das Schwingungsbild zeigt (\d+) ms/); if (!m || !r) return null;
      const t = z(m[1]), n = zaehle(r.a); pruefe(nahe(r.xmax, t, 1e-9), `M1: die Achse geht bis ${r.xmax} ms statt ${t} ms`);
      return { richtig: n / (t / 1000), toleranz: 1e-6, falsch: [[n, `Anzahl in ${t} ms`], [t / n, "Dauer einer einzigen Schwingung"], [n * t, "Anzahl mal Zeit"], [n / t, "in einer Millisekunde"]] };
    }, liesFigur],
    ["M2 Saite", (f) => {
      const m = f.match(/Eine (\d+) cm lange Saite schwingt mit (\d+) Hz\. .+ auf (\d+) cm\./); if (!m) return null;
      const [a, h, b] = m.slice(1).map(z);
      return { richtig: h / (b / a), toleranz: 1e-6, falsch: [[h * (b / a), "antiproportional, nicht proportional"], [h + a - b, "Nicht denselben Betrag"], [a * h, "Produkt aus Länge und Frequenz"]] };
    }],
    ["S1 Flügelschlag", (f) => {
      const m = f.match(/(Libelle|Kolibri|Hummel|Biene|Stechmücke) schlägt in (\d+) s genau ([\d.]+)-mal mit den Flügeln/); if (!m) return null;
      const t = z(m[2]), n = z(m[3]), h = n / t, [u, o] = { Libelle: [20, 40], Kolibri: [40, 80], Hummel: [120, 220], Biene: [200, 260], Stechmücke: [400, 650] }[m[1]];
      pruefe(h >= u && h <= o, `S1: ${m[1]} mit ${h} Flügelschlägen je Sekunde gibt es nicht`);
      return { felder: [(1000 * t) / n, (60 / t) * n], toleranz: 1e-4, falschFelder: [[0, h, "Das ist die Frequenz"], [0, t / n, "Das sind Sekunden"], [0, (1000 * t) / h, "Bestimme zuerst die Frequenz"], [1, h, "in einer Sekunde"], [1, 60 * n, "Rechne erst auf eine Sekunde um"]] };
    }],
    ["S2 Steg", (f) => {
      const m = f.match(/ist (\d+) cm lang und schwingt mit (\d+) Hz\. Thomas möchte einen Ton mit (\d+) Hz/); if (!m) return null;
      const [l, a, b] = m.slice(1).map(z), n = l / (b / a);
      return { felder: [n, l - n], toleranz: 1e-4, falschFelder: [[0, l * (b / a), "So lang ist die Saite gar nicht"], ...(l - (b - a) / 10 > 0 ? [[0, l - (b - a) / 10, "nicht gleichmäßig"]] : []), [1, n, "der Teil, der schwingen soll"]] };
    }],
    ["K1 Fairer Vergleich", (f) => {
      const w = [...f.matchAll(/(\d) (\d+) cm (0,[36]) mm ([14]) ([\d,]+) Hz/g)].map((m) => m.slice(1).map(z)), m = f.match(/Frequenz von der (Länge|Dicke|Spannung)/); if (w.length !== 5 || !m) return null;
      for (const [, l, d, g, h] of w) pruefe(nahe(h, saitenton(l, g, d / 0.3), 0.051), `K1: ${l} cm, ${d} mm, ${g} Gewichte klingen mit ${saitenton(l, g, d / 0.3).toFixed(1)} Hz statt ${h} Hz`);
      const sp = { Länge: 1, Dicke: 2, Spannung: 3 }[m[1]], P = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) P.push([10 * (i + 1) + j + 1, [1, 2, 3].filter((c) => w[i][c] !== w[j][c]), w[i], w[j]]);
      const gut = P.filter(([, u]) => u.length === 1 && u[0] === sp); pruefe(gut.length === 1, `K1: ${gut.length} passende Paare`); if (gut.length !== 1) return null;
      const [nr, , p, q] = gut[0], a = saitenton(p[1], p[3], p[2] / 0.3), b = saitenton(q[1], q[3], q[2] / 0.3), mehr = P.find(([, u]) => u.length > 1), eine = P.find(([, u]) => u.length === 1 && u[0] !== sp);
      return { felder: [nr, Math.max(a, b) / Math.min(a, b)], toleranz: 1e-3, falschFelder: [[0, 10 * (nr % 10) + Math.floor(nr / 10), "die kleinere Nummer zuerst"], ...(mehr ? [[0, mehr[0], "Kein fairer Vergleich"]] : []), ...(eine ? [[0, eine[0], "aber in der falschen"]] : []), [1, Math.abs(a - b), "Das ist der Unterschied"], [1, Math.min(a, b) / Math.max(a, b), "Andersherum"]] };
    }],
    ["K2 Zwei Töne", (f, r) => {
      const m = f.match(/zusammen (\d+) ms lang aufgenommen/); if (!m || !r) return null;
      const t = z(m[1]), n = [zaehle(r.a), zaehle(r.b)], A = [hoehe(r.a), hoehe(r.b)].map((x) => Math.round(x)); pruefe(nahe(r.xmax, t, 1e-9) && nahe(hoehe(r.a), A[0], 0.05) && nahe(hoehe(r.b), A[1], 0.05), "K2: Achse oder Amplituden passen nicht zur Aufgabe");
      return { felder: [n[0] / (t / 1000), n[1] / (t / 1000), Math.max(...A) / Math.min(...A)], toleranz: 1e-4, falschFelder: [[0, n[0], "Anzahl im Bild"], [0, t / n[0], "Dauer einer Schwingung"], [1, n[1], "Anzahl im Bild"], [1, t / n[1], "Dauer einer Schwingung"], [2, Math.abs(A[0] - A[1]), "Unterschied der Amplituden"], [2, Math.min(...A) / Math.max(...A), "Andersherum"]] };
    }, liesFigur],
  ];
  for (let i = von; i < bis; i++) {
    const [name, deute, liesRoh] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, liesRoh, loesung: true });
  }
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ["sec-schwingung", "sec-versuch", "sec-amplitude", "sec-frequenz", "sec-saite", "sec-klang", "sec-instrumente"], ziele: 7, brot: "1. Wie entsteht Schall?",
    klasse: 7, einheit: "akustische-phaenomene", einheitKarte: "1. Akustische Phänomene", praefix: "ak",
    karten: [["physik/klasse-7/akustische-phaenomene/index.html", "schallentstehung.html", "1. Wie entsteht Schall?"]],
    optional: ["sec-instrumente"], optionalKaesten: ["Musikinstrumente"], nurOptional: /Panflöte|Luftsäule|Stimmlippen|Resonanz|Umweg/,
    formeln: ["Schwingung und Amplitude", "Frequenz und Tonhöhe", "Ton, Klang, Geräusch und Knall", "Töne auf einer Saite", "Versuch und Protokoll"],
    groessen: [["ms", /Die Zeit wird in Millisekunden \(ms\) gemessen: 1000 ms sind 1 s/], ["Auslenkung", /Die Auslenkung sagt, wie weit der Körper gerade von seiner Ruhelage entfernt ist/], ["Überstand", /den Überstand, also wie viele Zentimeter über die Tischkante ragen/], ["Amplitude", /Die größte Auslenkung heißt Amplitude/], ["Hz", /Ihre Einheit ist das Hertz \(Hz\)/], ["f", /Die Frequenz f sagt, wie oft etwas in einer Sekunde schwingt/], ["kHz", /1000 Hz sind 1 Kilohertz \(1 kHz\)/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  // Kein Vorgriff: nichts aus den beiden folgenden Seiten, keine Mathematik späterer Klassen.
  const m = t.match(/Sinus|Logarithm|Wurzel|Verdichtung|Schallgeschwindigkeit|Echo|Absor|Dezibel|\bdB\b|Trommelfell|Wellenlänge/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
  const frueh = await page.evaluate(() => ["sec-schwingung", "sec-versuch", "sec-amplitude"].map((i) => document.getElementById(i).textContent).join(" ").match(/Frequenz|Hertz|\bHz\b/));
  pruefe(!frueh, `Gerüst: „${frueh && frueh[0]}“ steht vor Abschnitt 4`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["schwingung", schwingung], ["versuch", versuch], ["amplitude", amplitude], ["frequenz", frequenz], ["saite", saite], ["klang", klang], ["panfloete", panfloete], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 4)], ["aufgaben-b", (page) => aufgaben(page, 4, 8)],
], ".ak-kurve, .ak-achse, .ak-hilfe, .ak-schwinger, .ak-holz, .ak-kasten, .ak-seil, .ak-front, .ak-pfeil, .ak-rahmen, .ak-platte", async (page) => {
  await setzeRegler(page, "sa-l", 40); await waehle(page, "sw-q", "lautsprecher");
});
