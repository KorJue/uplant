// Fachliche Prüfung: Physik, Klasse 7, Akustische Phänomene, Thema 2 „Wie breitet sich Schall aus?“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. TRÄGER: Teilchen unter der Glocke gezählt, der Balken am Mikrofon an der Skala abgelesen.
//   2. TEILCHEN: Jedes Teilchen macht die Bewegung der Membran um die Laufzeit verspätet nach; in den Verdichtungen liegen sie enger.
//   3. SCHALLGESCHWINDIGKEIT: Weite der Schallfront im Bild, Zeit aus Weg und Geschwindigkeit; Werte gegen 20,05 · √T.
//   4. STOFFE: Der Wettlauf an der Achse abgelesen, die Tabelle nachgerechnet.
//   5. ECHO: Die Front wird in kleinen Schritten hin und zurück geführt.
//   6. ABSORPTION: Balken und Strichdicken gegen Absorptionsgrade aus der Technischen Regel; weitergerechnet mit den angezeigten Werten.
//   7. RESONANZ: Kurve und Ausschlag der zweiten Stimmgabel gegen das Modell.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-7/akustische-phaenomene/schallausbreitung.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
function zahlen(t, re, wo) { const m = t.match(re); pruefe(!!m, `${wo}: „${t.slice(0, 260)}“ passt nicht zu ${re}`); return m ? m.slice(1).map((s) => (s === undefined ? NaN : z(s))) : []; }
const enthaelt = (t, s, wo) => pruefe(t.includes(s), `${wo}: „${s}“ fehlt in „${t.slice(0, 260)}“`);
const de = (x, st = 2) => (Number(x.toFixed(st)) + 0).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: Math.abs(x) >= 1e4 }).replace("-", "−");
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
// Eine angezeigte Zahl, gerundet auf die Stellen, die dastehen.
const passt = (s, soll) => { const st = (String(s).split(",")[1] || "").length; return nahe(z(s), soll, 0.5 * 10 ** -st + 1e-9 * Math.max(1, Math.abs(soll))); };
// Wert bei x auf einem Linienzug, zwischen den Punkten gerade verbunden.
const bei = (k, x) => { let i = 1; while (i < k.length - 1 && k[i][0] < x) i++; return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); };
const paare = (q) => { const o = []; for (let i = 0; i + 1 < q.length; i += 2) o.push([q[i], q[i + 1]]); return o; };
const mittel = (w) => w.reduce((a, b) => a + b, 0) / w.length;

// ════════════════ 1. Wecker unter der Glasglocke ════════════════

async function traeger(page) {
  for (const l of [100, 80, 50, 30, 10, 0]) {
    await stelle(page, "tr-l", l);
    const wo = `Glasglocke, ${l} % Luft`, r = await rollen(page, "#tr-mount"), g = (await lies(page, "#tr-mount")).gitter, p = r.pegel[0], b = await textVon(page, "#tr-bilanz"), t = await textVon(page, "#tr-text"), bt = await bildText(page, "#tr-mount");
    const Y = (px) => g[0].wert + ((px - g[0].y) * (g[2].wert - g[0].wert)) / (g[2].y - g[0].y);
    pruefe((r.luft || []).length === (60 * l) / 100, `${wo}: ${(r.luft || []).length} von 60 Teilchen sind in der Glocke`);
    pruefe(nahe(Y(p.y), l, 0.2) && nahe(Y(p.y + p.height), 0, 0.2), `${wo}: der Balken am Mikrofon steht bei ${Y(p.y).toFixed(1)} %`);
    pruefe(r.schall.length === 3 && r.schall.every((e) => nahe(e["stroke-opacity"] ?? NaN, l / 100, 0.01)), `${wo}: die Schallbögen sind nicht entsprechend blass`);
    for (const x of [`Luft in der Glocke: ${l} %`, `Das Mikrofon misst ${l} % der Amplitude vom Anfang.`, "Den Wecker sieht man unverändert gut."]) enthaelt(b, x, wo);
    pruefe(l ? /Träger: Luft/.test(bt) : /kein Träger/.test(bt) && /Keine Luft, kein Schall/.test(t), `${wo}: Träger im Bild oder Text falsch`);
    pruefe(/Sender: Wecker/.test(bt) && /Empfänger: Mikrofon/.test(bt), `${wo}: Sender oder Empfänger fehlen`);
  }
}

// ════════════════ 2. Teilchen ════════════════

async function teilchen(page) {
  const f = 500, v = 340;
  for (const t of [0, 0.5, 1, 2, 2.5, 3.25, 4.5, 5, 6]) {
    await stelle(page, "te-t", t);
    const wo = `Teilchen nach ${t} ms`, r = await rollen(page, "#te-mount"), b = await textVon(page, "#te-bilanz"), tx = await textVon(page, "#te-text");
    const d = await page.evaluate(() => { const s = document.querySelector("#te-mount svg"), n = (e, a) => Number(e.getAttribute(a)); return { m: [...s.querySelectorAll("line[data-wert-x]")].map((e) => [Number(e.dataset.wertX), n(e, "x1")]), t: [...s.querySelectorAll("circle[data-ruhe]")].map((e) => [Number(e.dataset.ruhe), n(e, "cx"), n(e, "cy")]) }; });
    const X = (px) => d.m[0][0] + ((px - d.m[0][1]) * (d.m[d.m.length - 1][0] - d.m[0][0])) / (d.m[d.m.length - 1][1] - d.m[0][1]), px = (d.m[1][1] - d.m[0][1]) / 20;
    pruefe(d.t.length === 306 && d.t.every(([ruhe, x]) => Math.abs(X(x) - ruhe) * px <= 8.01), `${wo}: ein Teilchen verlässt seinen Platz`);
    // Jedes Teilchen macht die Bewegung der Membran nach, um die Laufzeit des Schalls verspätet.
    const soll = (x) => { const spaeter = t / 1000 - x / 100 / v; return spaeter <= 0 ? 0 : 8 * Math.sin(2 * Math.PI * f * spaeter); };
    pruefe(d.t.every(([ruhe, x]) => nahe((X(x) - ruhe) * px, soll(ruhe), 0.02)), `${wo}: die Teilchen schwingen nicht im Takt der Membran`);
    pruefe(nahe(r.membran[0].x + 8, d.m[0][1] - 6 + soll(0), 0.03), `${wo}: die Membran steht falsch`);
    // Verdichtungen: dort liegen die Teilchen einer Reihe enger als im Ruhezustand.
    const berge = (r.verdichtung || []).map((e) => X(e.x + e.width / 2)), erwartet = [0, 2, 4, 6].map((s) => (v / 10) * (t - s)).filter((x) => x > 0.01 && x <= 204);
    pruefe(berge.length === erwartet.length && berge.every((x, i) => nahe(x, erwartet[i], 0.05)), `${wo}: Verdichtungen bei ${berge.map((x) => x.toFixed(0)).join(", ")} cm statt ${erwartet.join(", ")} cm`);
    const reihe = d.t.filter((q) => nahe(q[2], d.t[0][2], 0.01)).map((q) => X(q[1]));
    for (const m of berge) if (m > 12 && m < 190) { const nah = (x) => { const i = reihe.findIndex((q) => q > x); return reihe[i] - reihe[i - 1]; }; pruefe(nah(m - 0.5) < 3.8 && (m + 34 > erwartet[0] - 1 || nah(m + 34) > 4.2), `${wo}: bei ${m.toFixed(0)} cm liegen die Teilchen nicht enger (${nah(m - 0.5).toFixed(2)} cm Abstand)`); }
    enthaelt(b, `Erste Verdichtung: ${de(t)} ms · 34 cm je ms = ${de(t * 34, 1)} cm von der Membran entfernt`, wo);
    enthaelt(b, `Unterwegs: ${erwartet.length === 0 ? "noch keine Verdichtung" : erwartet.length === 1 ? "eine Verdichtung" : `${erwartet.length} Verdichtungen`}`, wo);
    const y = soll(100); enthaelt(b, `Gerade ist es ${Math.abs(y) < 0.16 ? "genau dort" : y > 0 ? "etwas rechts davon" : "etwas links davon"}.`, wo);
    pruefe(nahe((X(r.wahl[0].cx) - 100) * px, y, 0.02), `${wo}: das orange Teilchen steht falsch`);
    pruefe(t === 0 ? /Noch ist alles ruhig/.test(tx) : t * 34 < 100 ? /weiß davon noch nichts/.test(tx) && nahe(y, 0, 1e-9) : /bleibt aber an seinem Platz/.test(tx), `${wo}: „${tx}“`);
  }
}

// ════════════════ 3. Schallgeschwindigkeit ════════════════

const LUFT = 340, WASSER = 1500, EISEN = 5200;
async function geschwindigkeit(page) {
  // Gerundet: 343 m/s bei 20 °C (20,05 · √T), Wasser 1484 m/s, Eisen 5170 m/s.
  pruefe(nahe(20.05 * Math.sqrt(293.15), LUFT, 5) && nahe(20.05 * Math.sqrt(273.15), 331, 1) && nahe(1484, WASSER, 20) && nahe(5170, EISEN, 40), "Schallgeschwindigkeiten: gerundete Werte zu weit von den gemessenen entfernt");
  const warm = (await textVon(page, "#sec-geschwindigkeit .hinweis-box")).match(/(\d+) m\/s bei 0 °C und (\d+) m\/s bei 20 °C/);
  pruefe(!!warm && nahe(z(warm[1]), 20.05 * Math.sqrt(273.15), 1) && nahe(z(warm[2]), 20.05 * Math.sqrt(293.15), 1), "Schallgeschwindigkeit: der Hinweis zur Temperatur stimmt nicht");
  for (const s of [102, 170, 238, 306, 340]) for (const t of [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1, 1.1]) {
    const klein = (s / 34 + t * 10) % 2 < 1, sanft = s % 68 === 0;
    await stelle(page, "ge-s", s); await stelle(page, "ge-t", t); await waehle(page, "ge-h", klein ? 2 : 1); await waehle(page, "ge-l", sanft ? 1 : 2);
    const wo = `Startklappe ${s} m, ${t} s, ${klein ? "klein" : "groß"}, ${sanft ? "sanft" : "kräftig"}`, r = await rollen(page, "#ge-mount"), m = (await lies(page, "#ge-mount")).marken, X = (px) => m[0].wert + ((px - m[0].x) * (m[m.length - 1].wert - m[0].wert)) / (m[m.length - 1].x - m[0].x);
    const weg = t * LUFT, da = weg >= s - 1e-9, h = paare(r.hoerer[0].z);
    const kl = paare(r.klappe[0].z); pruefe(nahe(kl[1][0] - kl[0][0], klein ? 12 : 24, 0.01), `${wo}: die Klappe ist ${kl[1][0] - kl[0][0]} lang gezeichnet`);
    pruefe(nahe(X((h[0][0] + h[2][0]) / 2), s, 0.5), `${wo}: Johannes steht bei ${X((h[0][0] + h[2][0]) / 2).toFixed(0)} m`);
    if (t === 0) pruefe(!r.front, `${wo}: es ist schon eine Schallfront da`);
    else { const q = r.front[0].z; pruefe(nahe(r.front[0]["data-wert"], Math.min(weg, 380), 0.06) && nahe(q[2] / 1.5, Math.min(weg, 380), 0.05), `${wo}: die Schallfront ist ${(q[2] / 1.5).toFixed(1)} m weit statt ${weg.toFixed(1)} m`); }
    const b = await textVon(page, "#ge-bilanz"), tx = await textVon(page, "#ge-text"), bt = await bildText(page, "#ge-mount");
    enthaelt(b, `Nach ${de(t)} s ist der Schall ${de(t)} s · 340 m/s = ${de(weg, 1)} m weit gekommen.`, wo);
    if (da) enthaelt(b, `Johannes steht ${s} m entfernt und hört den Schlag nach ${de(s / LUFT, 1)} s: Weg : Zeit = ${s} m : ${de(s / LUFT, 1)} s = 340 m/s`, wo); else enthaelt(b, `fehlen noch ${de(s - weg, 1)} m`, wo);
    pruefe(nahe(s / LUFT, Number((s / LUFT).toFixed(1)), 1e-9), `${wo}: ${s / LUFT} s ist gerundet`);
    pruefe(/hört es!/.test(bt) === da && (t === 0 ? /startet die Stoppuhr/ : da ? /stoppt die Uhr/ : /noch unterwegs/).test(tx), `${wo}: „${tx}“`);
  }
}

// ════════════════ 4. Wettlauf ════════════════

async function stoffe(page) {
  const B = [["eisen", "Eisen", EISEN], ["wasser", "Wasser", WASSER], ["luft", "Luft", LUFT]];
  for (const t of [0, 0.05, 0.15, 0.2, 0.5, 0.65, 0.7, 1.5, 2.9, 2.95, 3]) {
    await stelle(page, "st-t", t);
    const wo = `Wettlauf nach ${t} s`, r = await rollen(page, "#st-mount"), m = (await lies(page, "#st-mount")).marken, X = (px) => ((px - m[0].x) * 1000) / (m[m.length - 1].x - m[0].x), b = await textVon(page, "#st-bilanz"), tx = await textVon(page, "#st-text"), bt = await bildText(page, "#st-mount");
    for (const [id, name, v] of B) {
      const weg = Math.min(1000, v * t), im = v * t >= 1000;
      if (t === 0) pruefe(!r[id], `${wo}: ${name} ist schon losgelaufen`); else pruefe(nahe(X(r[id][0].x1), weg, 0.1), `${wo}: ${name} steht bei ${X(r[id][0].x1).toFixed(1)} m statt ${weg} m`);
      pruefe(bt.includes(`${de(weg, 0)} m`), `${wo}: im Bild fehlt ${de(weg, 0)} m`);
      enthaelt(b, im ? `${name}: im Ziel nach 1000 m : ${v} m/s ≈ ${de(1000 / v)} s` : `${name}: ${de(t)} s · ${v} m/s = ${de(v * t, 1)} m`, wo);
    }
    const n = B.filter(([, , v]) => v * t >= 1000).length;
    pruefe((t === 0 ? /^Alle drei starten/ : n === 0 ? /^Im Eisen ist der Schall schon weit voraus/ : n === 1 ? /^Durch das Eisen/ : n === 2 ? /^Eisen und Wasser sind im Ziel/ : /rund fünfzehnmal/).test(tx), `${wo}: „${tx}“`);
  }
  pruefe(Math.round(EISEN / LUFT) === 15, "Wettlauf: nicht fünfzehnmal so schnell");
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-stoffe .wissen-box tr")].slice(1).map((tr) => [...tr.children].map((c) => c.textContent.trim())));
  pruefe(tab.length === 3 && [["Luft", LUFT], ["Wasser", WASSER], ["Eisen", EISEN]].every(([n, v], i) => tab[i][0] === n && tab[i][1] === `${v} m/s` && passt(tab[i][2].replace(" s", ""), 1000 / v)), `Tabelle der Schallgeschwindigkeiten: ${JSON.stringify(tab)}`);
}

// ════════════════ 5. Echo ════════════════

async function echo(page) {
  for (const [w, v, je] of [["berg", LUFT, 17], ["schiff", WASSER, 75]]) for (const k of [0.5, 1, 4, 7.5, 10, 20]) for (const t of [0, 0.1, 0.4, 0.5, 0.75, 1, 1.5, 2]) {
    await waehle(page, "ec-w", w); await stelle(page, "ec-d", k); await stelle(page, "ec-t", t);
    const wo = `Echo ${w}, Stufe ${k}, ${t} s`, d = je * k, r = await rollen(page, "#ec-mount"), s = await lies(page, "#ec-mount"), b = await textVon(page, "#ec-bilanz"), tx = await textVon(page, "#ec-text");
    // Lage auf der Achse: vor der Felswand waagerecht, unter dem Schiff senkrecht.
    const a = w === "berg" ? s.marken.map((q) => [q.wert, q.x]) : s.gitter.filter((q) => q.wert !== (r.front ? r.front[0]["data-wert"] : NaN) || nahe(q.wert % 300, 0, 1e-9)).map((q) => [q.wert, q.y]).sort((p, q) => p[0] - q[0]), W = (px) => a[0][0] + ((px - a[0][1]) * (a[a.length - 1][0] - a[0][0])) / (a[a.length - 1][1] - a[0][1]);
    const wand = paare(r.wand[0].z), ort = W(w === "berg" ? Math.min(...wand.map((p) => p[0])) : Math.min(...wand.map((p) => p[1])));
    pruefe(nahe(ort, d, 0.01 * je * 20), `${wo}: das Hindernis steht bei ${ort.toFixed(1)} m statt ${d} m`);
    // Die Schallfront Schritt für Schritt: hin bis zum Hindernis, dort umkehren.
    let x = 0, ri = 1; const n = 4000; for (let i = 0; i < n; i++) { x += (ri * v * t) / n; if (x > d) { x = 2 * d - x; ri = -1; } if (x < 0) { x = 0; ri = 0; } }
    const weg = v * t, zurueck = weg >= 2 * d - 1e-9;
    if (t === 0 || zurueck) pruefe(!r.front, `${wo}: die Schallfront ist noch da`);
    else { const f = r.front[0], p = W(w === "berg" ? f.x1 : f.y1); pruefe(nahe(p, x, 0.012 * d + 0.1) && /rueck/.test(f.klasse) === weg > d + 1e-9, `${wo}: die Front ist bei ${p.toFixed(1)} m statt ${x.toFixed(1)} m`); }
    const T = (2 * d) / v;
    for (const q of [`Der Schall ist ${de(t)} s · ${v} m/s = ${de(weg, 1)} m gelaufen.`, `Hin und zurück sind es 2 · ${de(d, 1)} m = ${de(2 * d, 1)} m, dafür braucht er ${de(T)} s.`, `Rückwärts gerechnet: ${de(T)} s · ${v} m/s : 2 = ${de(d, 1)} m`]) enthaelt(b, q, wo);
    pruefe(nahe(T, Number(T.toFixed(2)), 1e-9), `${wo}: ${T} s ist gerundet`);
    pruefe((t === 0 && !zurueck ? /Gleich geht der Schall los/ : zurueck ? (w === "berg" && T < 0.1 - 1e-9 ? /Nachhall/ : /Das Echo ist wieder da/) : nahe(weg, d, 1e-6) ? /wird reflektiert/ : weg < d ? /Hinweg/ : /Rückweg/).test(tx), `${wo}: „${tx}“`);
  }
  const acht = await page.evaluate(() => document.querySelector("#sec-echo .achtung-box").textContent); pruefe(/0,1 s/.test(acht) && /näher als 17 m/.test(acht) && nahe((0.1 * LUFT) / 2, 17, 1e-9), "Echo: 17 m passen nicht zu 0,1 s");
}

// ════════════════ 6. Reflexion und Absorption ════════════════

// Absorptionsgrade bei 500 Hz nach ASR A3.7, Anhang 2 (Beton 0,04; Teppich bis 5 mm 0,18; Teppich 7–10 mm auf Filz 0,57; Schaumstoff 0,95).
const GRAD = { beton: 0.04, filz: 0.18, teppich: 0.57, schaum: 0.95 };
const rund = (x, st) => Number((Math.round((x + 1e-12) * 10 ** st) / 10 ** st).toFixed(st));
async function absorption(page) {
  for (const [m, a] of Object.entries(GRAD)) for (let n = 0; n <= 6; n++) {
    await waehle(page, "ab-m", m); await stelle(page, "ab-n", n);
    const wo = `Absorption ${m}, ${n} Reflexionen`, r = await rollen(page, "#ab-mount"), s = await lies(page, "#ab-mount"), w = welt(s), b = await textVon(page, "#ab-bilanz"), tx = await textVon(page, "#ab-text");
    const R = [100]; for (let i = 0; i < n; i++) R.push(rund(R[i] - R[i] * a, 1));
    pruefe(r.rest.length === n + 1 && r.rest.every((e, i) => nahe(w.Y(e.y), R[i], 0.05) && nahe(w.Y(e.y + e.height), 0, 0.05) && nahe(w.X(e.x + e.width / 2), i, 0.01)), `${wo}: die Balken zeigen ${r.rest.map((e) => w.Y(e.y).toFixed(1)).join(", ")} statt ${R.join(", ")}`);
    const st = r.strahl || [], sicht = R.filter((x) => x > 0);
    pruefe(st.length === sicht.length && st.every((e, i) => e["data-wert"] === R[i] && (i === 0 || (nahe(e.x1, st[i - 1].x2, 0.01) && nahe(e.y1, st[i - 1].y2, 0.01)))), `${wo}: der Strahl im Bild hat ${st.length} Stücke statt ${sicht.length}`);
    const dick = await page.evaluate(() => [...document.querySelectorAll('#ab-mount [data-rolle="strahl"]')].map((e) => parseFloat(getComputedStyle(e).strokeWidth)));
    pruefe(dick.every((x, i) => nahe(x, Math.max(0.6, R[i] / 10), 0.02)), `${wo}: die Strichdicken ${dick.join(", ")} passen nicht zu den Teilen`);
    enthaelt(b, `werden ${de(100 * a)} von 100 Teilen verschluckt, ${de(100 - 100 * a)} von 100 bleiben übrig`, wo);
    if (n === 0) enthaelt(b, "Noch keine Reflexion: 100 Teile", wo);
    else { const g = b.match(/: ([\d,]+) · ([\d,]+) (=|≈) ([\d,]+) Teile/), q = g ? z(g[1]) * z(g[2]) : NaN; pruefe(!!g && z(g[1]) === R[n - 1] && nahe(z(g[2]), 1 - a, 1e-9) && z(g[4]) === R[n] && nahe(q, R[n], 0.0501) && (g[3] === "=") === nahe(q, R[n], 1e-9), `${wo}: „${g && g[0]}“`); }
    pruefe(n === 0 ? /^Der Schall läuft los/.test(tx) : { beton: /hallt lange/, filz: /schluckt bei jeder Reflexion etwas/, teppich: /nicht einmal die Hälfte übrig/, schaum: /fast alles beim ersten Mal/ }[m].test(tx), `${wo}: „${tx}“`);
  }
  pruefe(1 - GRAD.teppich < 0.5 && 1 - GRAD.filz > 0.5, "Absorption: die Hälfte ist falsch zugeordnet");
}

// ════════════════ 7. Resonanz ════════════════

async function resonanz(page) {
  for (const f of [420, 430, 437, 438, 440, 441, 443, 450, 460]) {
    await stelle(page, "rs-f", f);
    const wo = `Resonanz ${f} Hz`, s = await lies(page, "#rs-mount"), w = welt(s), r = await rollen(page, "#rs-mount"), k = pfad(s, w, "kurve"), j = pkt(s, w, "jetzt")[0], b = await textVon(page, "#rs-bilanz"), tx = await textVon(page, "#rs-text");
    // Modell: Halbwertsbreite; bei 2 Hz Abstand ist die Amplitude auf 1 : √2 gefallen.
    const a = 100 * Math.cos(Math.atan(Math.abs(f - 440) / 2));
    pruefe(nahe(j[0], f, 0.02) && nahe(j[1], a, 0.3) && nahe(bei(k, f), a, 1), `${wo}: der Punkt liegt bei ${j.map((x) => x.toFixed(1)).join("|")} statt ${a.toFixed(1)} %`);
    pruefe(k.every(([x, y]) => y <= 100.1 && (Math.abs(x - 440) < 2.5 || y < 65)), `${wo}: die Kurve hat ihren Gipfel nicht nur bei 440 Hz`);
    const weite = (e) => { const x = r[e].map((q) => q.z[q.z.length - 2]); return (Math.max(x[0], x[1]) - Math.min(x[0], x[1])) / 2; };
    pruefe(nahe(weite("zweite") / weite("erste"), a / 100, 0.01), `${wo}: im Bild schwingt die zweite Stimmgabel mit ${((100 * weite("zweite")) / weite("erste")).toFixed(0)} %`);
    enthaelt(b, `Unterschied ${Math.abs(f - 440)} Hz`, wo); enthaelt(b, `mit ${de(a, 0)} % der größtmöglichen Amplitude`, wo);
    pruefe((f === 440 ? /^Resonanz/ : Math.abs(f - 440) <= 3 ? /^Fast getroffen/ : /kaum mit/).test(tx), `${wo}: „${tx}“`);
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-traeger"); pruefe(/Simone.*Michael.*Träger ist die Schnur/.test(k) && /straff/.test(k), `Beispiel Schnurtelefon: „${k}“`);
  k = await kasten(page, "sec-teilchen"); enthaelt(k, `5 · 34 cm = ${de((0.005 * LUFT) * 100)} cm`, "Beispiel Verdichtung"); pruefe(/mit 500 Hz und schickt alle 2 ms/.test(k) && /drei unterwegs/.test(k) && nahe(1000 / 500, 2, 1e-9) && [0, 2, 4].every((t) => t < 5), `Beispiel Verdichtung: „${k}“`);
  k = await kasten(page, "sec-geschwindigkeit"); for (const x of [`6 s · 340 m/s = ${de(6 * LUFT)} m`, "6 : 3 = 2", "etwa 2 km"]) enthaelt(k, x, "Beispiel Gewitter");
  k = await kasten(page, "sec-stoffe"); for (const x of [`1040 : 5200 = ${de(1040 / EISEN)} s`, `1040 : 340 ≈ ${de(1040 / LUFT)} s`, `etwa ${de(rund(1040 / LUFT, 2) - 0.2)} s`]) enthaelt(k, x, "Beispiel Bahngleis");
  k = await kasten(page, "sec-echo"); for (const x of [`1500 · 0,8 = ${de(0.8 * WASSER)} m`, `1200 m : 2 = ${de(600)} m`]) enthaelt(k, x, "Beispiel Echolot");
  const r1 = rund(82 * 0.82, 1), r2 = rund(r1 * 0.82, 1);
  k = await kasten(page, "sec-absorption"); for (const x of ["18 von 100", "82 von 100", `82 · 0,82 ≈ ${de(r1)} Teile`, `${de(r1)} · 0,82 ≈ ${de(r2)} Teile`]) enthaelt(k, x, "Beispiel Teppich");
  k = await kasten(page, "sec-resonanz"); pruefe(/alle 3 s/.test(k) && /alle 2 s/.test(k), `Beispiel Schaukel: „${k}“`);
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-traeger": (o) => /^Sie drücken ihre Helme aneinander/.test(o),
    "quiz-teilchen": (o) => /^Es schwingt um seinen Platz/.test(o),
    "quiz-geschwindigkeit": (o) => /^Alle Töne kommen gleichzeitig an, eine halbe Sekunde verspätet/.test(o) && nahe(170 / LUFT, 0.5, 1e-9),
    "quiz-stoffe": (o) => o === `nach ${de(3000 / WASSER)} s`,
    "quiz-echo": (o) => o === `${de((1 * LUFT) / 2)} m`,
    "quiz-absorption": (o) => /porösem Schaumstoff/.test(o),
    "quiz-resonanz": (o) => /^Ihre tiefste Saite beginnt zu schwingen/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 40, 6567, 21, 18, 109, 18, 49, 51
const SCHRANKE = [9, 17, 7, 7, 13, 6, 10, 10];
async function aufgaben(page, von, bis) {
  const ziffern = (l) => Number([...l].sort().join(""));
  const auf = [
    ["E1 Gewitter", (f) => {
      const m = f.match(/ ([\d,]+) s später\. Wie viele Meter ist das entfernt\?/); if (!m) return null;
      const t = z(m[1]);
      return { richtig: LUFT * t, toleranz: 1e-6, falsch: [[t / 3, "nach der Faustregel"], [LUFT / t, "Du hast geteilt"], [(LUFT / 2) * t, "nur beim Echo"], [LUFT, "in einer einzigen Sekunde"]] };
    }],
    ["E2 Orte", (f) => {
      const o = [...f.matchAll(/\((\d)\) (.+?)(?= \(\d\)| Schreibe)/g)].map((m) => [Number(m[1]), m[2]]); if (o.length !== 4) return null;
      const leer = (x) => /luftleer|ohne Luft/.test(x), ja = o.filter(([, x]) => !leer(x)).map((x) => x[0]), nein = o.filter(([, x]) => leer(x)).map((x) => x[0]);
      pruefe(new Set(o.map((x) => x[1])).size === 4 && nein.length >= 1 && ja.length >= 2, `E2: „${f}“`);
      return { richtig: ziffern(ja), toleranz: 0.01, falsch: [[ziffern(nein), "an denen man nichts hört"], [1234, "Nicht überall"], [ziffern(ja.slice(1)), "fehlt noch ein Ort"], ...(nein.length > 1 ? [[ziffern([...ja, nein[0]]), "Ein Ort zu viel"]] : [])] };
    }],
    ["M1 Echo", (f) => {
      const m = f.match(/nach ([\d,]+) s\..+ in (Luft|Wasser) ist (\d+) m\/s/); if (!m) return null;
      const t = z(m[1]), v = z(m[3]), berg = /Felswand/.test(f); pruefe(v === (m[2] === "Luft" ? LUFT : WASSER) && berg === (m[2] === "Luft"), `M1: Stoff und Geschwindigkeit passen nicht („${f}“)`);
      return { richtig: (v * t) / 2, toleranz: 1e-6, falsch: [[v * t, "Weg hin und zurück"], [2 * v * t, "Du hast verdoppelt"], [v / t / 2, "Erst den Weg berechnen"], [((berg ? WASSER : LUFT) * t) / 2, berg ? "mit Wasser gerechnet" : "mit Luft gerechnet"]] };
    }],
    ["M2 Wasser und Eisen", (f) => {
      const m = f.match(/Schall im (Wasser|Eisen) für ([\d.]+) m\? Schallgeschwindigkeiten: Luft 340 m\/s, Wasser 1500 m\/s, Eisen 5200 m\/s/); if (!m) return null;
      const s = z(m[2].replace(".", "")), v = { Wasser: WASSER, Eisen: EISEN }[m[1]], a = { Wasser: EISEN, Eisen: WASSER }[m[1]];
      return { richtig: s / v, toleranz: 1e-6, falsch: [[v / s, "Andersherum"], [s / LUFT, "in der Luft"], [s / a, m[1] === "Wasser" ? "mit Eisen gerechnet" : "mit Wasser gerechnet"], [(2 * s) / v, "nur beim Echo"]] };
    }],
    ["S1 Messreihe", (f) => {
      const m = f.match(/schlägt (\d+) m entfernt dreimal .+ bis zum Hören: ([\d,]+) s, ([\d,]+) s, ([\d,]+) s\./); if (!m) return null;
      const [s, ...t] = m.slice(1).map(z), M = mittel(t), v = s / M;
      pruefe(v > 320 && v < 360 && t.every((x) => Math.abs(x - M) < 0.1), `S1: ${t.join(", ")} s für ${s} m sind keine glaubhaften Messwerte`);
      return { felder: [M, Math.round(v)], toleranz: 1e-6, falschFelder: [[0, 3 * M, "Das ist die Summe"], [0, 1.5 * M, "also durch 3 teilen"], [1, s * M, "Weg durch Zeit"], [1, v / 3, "durch die Summe der drei Zeiten"], [1, M / s, "Andersherum"]] };
    }],
    ["S2 Zweimal gehört", (f) => {
      const m = f.match(/([\d.]+) m weiter hört .+ in Luft 340 m\/s und in (Eisen|Wasser) (\d+) m\/s/); if (!m) return null;
      const s = z(m[1].replace(".", "")), v = z(m[3]), a = s / v, l = s / LUFT; pruefe(v === { Eisen: EISEN, Wasser: WASSER }[m[2]], `S2: ${m[2]} mit ${v} m/s`);
      return { felder: [rund(a, 2), rund(rund(l, 2) - rund(a, 2), 2)], toleranz: 1e-6, falschFelder: [[0, v / s, "Andersherum"], [0, l, "durch die Luft"], [1, l, "Ziehe davon"], [1, l + a, "der Unterschied der Zeiten"], [1, s / (v - LUFT), "Geschwindigkeiten voneinander abgezogen"]] };
    }],
    ["K1 Schlucht", (f) => {
      const m = f.match(/zwei Echos: nach ([\d,]+) s und nach ([\d,]+) s/); if (!m) return null;
      const [a, b] = m.slice(1).map(z), A = (LUFT * a) / 2, B = (LUFT * b) / 2;
      return { felder: [Math.min(A, B), A + B], toleranz: 1e-6, falschFelder: [[0, 2 * Math.min(A, B), "hin und zurück"], [1, 2 * (A + B), "Jeder zählt nur halb"], [1, B, "nur die Entfernung zur zweiten Wand"], [1, B - A, "auf verschiedenen Seiten"], [1, A, "zur näheren Wand"]] };
    }],
    ["K2 Hall", (f) => {
      const m = f.match(/Reflexion (\d+) von 100 Teilen .+ nach (\d) Reflexionen noch da/); if (!m) return null;
      const weg = z(m[1]), n = z(m[2]), q = 1 - weg / 100; let R = 1; for (let i = 0; i < n; i++) R -= R * (weg / 100);
      const N = Math.ceil(Math.log(0.5) / Math.log(q) + 1e-9), gleich = Math.ceil(50 / weg);
      pruefe(!nahe(q ** N, 0.5, 1e-9), "K2: genau die Hälfte bleibt übrig, die Frage ist nicht eindeutig");
      return { felder: [100 * R, N], toleranz: 1e-4, falschFelder: [[0, 100 - n * weg, "derselbe Anteil"], [0, 100 - 100 * R, "sind verschluckt worden"], [0, 100 * (weg / 100) ** n, "mit dem verschluckten Anteil"], ...(n === 2 ? [[0, 100 * q, "nach der ersten Reflexion"]] : []), [1, N - 1, "mindestens die Hälfte"], ...(gleich !== N && gleich !== N - 1 ? [[1, gleich, "Schritt für Schritt"]] : [])] };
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
    seite: SEITE, abschnitte: ["sec-traeger", "sec-teilchen", "sec-geschwindigkeit", "sec-stoffe", "sec-echo", "sec-absorption", "sec-resonanz"], ziele: 7, brot: "2. Wie breitet sich Schall aus?",
    klasse: 7, einheit: "akustische-phaenomene", einheitKarte: "1. Akustische Phänomene", praefix: "ak",
    karten: [["physik/klasse-7/akustische-phaenomene/index.html", "schallausbreitung.html", "2. Wie breitet sich Schall aus?"]],
    optional: ["sec-resonanz"], optionalKaesten: ["Resonanz"], nurOptional: /Resonanz|Eigenfrequenz|Panflöte|Umweg/,
    formeln: ["Sender, Träger, Empfänger", "Teilchen geben den Schall weiter", "Schallgeschwindigkeit", "Echo und Echolot", "Reflexion und Absorption"],
    groessen: [["m/s", /Seine Geschwindigkeit ist 340 Meter pro Sekunde, kurz 340 m\/s|340 m\/s/], ["Verdichtung", /So entsteht eine Verdichtung, in der die Teilchen enger liegen/], ["Echolot", /Ihr Gerät, das Echolot, schickt einen kurzen Schallstoß/], ["Reflexion", /Ein Teil des Schalls wird an jeder Wand reflektiert|zähle die Reflexionen/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung, .optional-teil").forEach((x) => x.remove()); return k.textContent; });
  // Kein Vorgriff: nichts aus der dritten Seite, keine Mathematik und Physik späterer Klassen.
  const m = t.match(/Sinus|Logarithm|Wurzel|Potenz|Dezibel|\bdB\b|Schallpegel|Hörschnecke|Trommelfell|Wellenlänge|Kelvin/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["traeger", traeger], ["teilchen", teilchen], ["geschwindigkeit", geschwindigkeit], ["stoffe", stoffe], ["echo", echo], ["absorption", absorption], ["resonanz", resonanz], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 4)], ["aufgaben-b", (page) => aufgaben(page, 4, 8)],
], ".ak-kurve, .ak-achse, .ak-hilfe, .ak-schwinger, .ak-holz, .ak-kasten, .ak-front, .ak-pfeil, .ak-schall, .ak-figur, .ak-stoff, .ak-geraet, .ak-boden", async (page) => {
  await stelle(page, "ec-t", 1); await stelle(page, "ge-t", 0.9);
});
