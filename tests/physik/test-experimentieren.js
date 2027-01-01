// Fachliche Prüfung: Physik, Klasse 10, Praxis und Forschung, Thema 2 „Selbstständig experimentieren“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. FAIRER VERGLEICH: Abkühlung mit der Lösung der Abkühlungsgleichung statt in Schritten; „verschieden“ und „gleich“ werden aus
//      den beiden gezeichneten Bechern (Füllhöhe, Deckel, Wandstärke, Marke am Thermometer) abgelesen.
//   2. HOOKE: eigene Messreihe; die Länge der Feder und der Abstand der Punkte von der Geraden kommen aus dem Bild.
//   3. AUFTRIEB: aus dem Druckunterschied zwischen Ober- und Unterseite, nicht aus dem verdrängten Gewicht. Was im kleinen Becher
//      steht, ist so viel, wie der gezeichnete Körper unter dem Spiegel Raum einnimmt.
//   4. SOLARZELLE: Die Breite des Streifens ist die gemessene Höhe der gedrehten Zelle.
//   5. MISCHEN: Die Temperatur, bei der abgegebene und aufgenommene Energie gleich sind, wird durch Halbieren gesucht.
//   6. PROJEKTE: Zahlenangaben gegen Tabellenwerte, kein Schritt zu früh, kein Text ragt aus seinem Kasten.
//   7. HANDY: Ankunftszeiten der beiden Geräusche am gezeichneten Ort des Handys.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/praxis-und-forschung/experimentieren.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
function zahlen(t, re, wo) { const m = t.match(re); pruefe(!!m, `${wo}: „${t.slice(0, 260)}“ passt nicht zu ${re}`); return m ? m.slice(1).map((s) => (s === undefined ? NaN : z(s))) : []; }
const enthaelt = (t, s, wo) => pruefe(t.includes(s), `${wo}: „${s}“ fehlt in „${t.slice(0, 260)}“`);
const de = (x, st = 2) => (Number(x.toFixed(st)) + 0).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: Math.abs(x) >= 1e4 }).replace("-", "−");
const fest = (x, st) => (Math.round(x * 10 ** st + 1e-7) / 10 ** st).toFixed(st).replace(".", ",").replace("-", "−");
const mittel = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const halbiere = (f, lo, hi) => { const s = Math.sign(f(hi)); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) hi = m; else lo = m; } return (lo + hi) / 2; };
const passt = (s, soll) => { const st = (String(s).split(",")[1] || "").length; return nahe(z(s), soll, 0.5 * 10 ** -st + 1e-9 * Math.max(1, Math.abs(soll))); };

// ════════════════ 1. Fairer Vergleich ════════════════

// Abkühlung nach 20 Minuten: T − 20 fällt je Zeit um denselben Anteil, die Lösung ist e^(−k · t : C).
function becherNach20({ deckel, menge, becher, start }) {
  const k = (deckel === "ja" ? 0.05 : 0.22) + (becher === "thermo" ? 0.04 : 0.18), C = 4.19 * menge + 4.19 * 35;
  return 20 + (start - 20) * Math.exp((-k * 1200) / C);
}
const WORT = { deckel: "Deckel", menge: "Menge", becher: "Bechersorte", start: "Anfangstemperatur" }, FRAGE = { deckel: "Hält ein Deckel den Tee warm?", menge: "Kühlt wenig Tee schneller ab als viel?", becher: "Hält ein Thermobecher den Tee wärmer?", start: "Kühlt heißer Tee schneller ab als warmer?" };
async function frage(page) {
  const basis = { deckel: "ja", menge: 200, becher: "porzellan", start: 80 }, paare = [];
  const alle = ["ja", "nein"].flatMap((deckel) => [100, 200, 300].flatMap((menge) => ["porzellan", "thermo"].flatMap((becher) => [80, 60].map((start) => ({ deckel, menge, becher, start })))));
  for (let i = 0; i < 24; i += 2) paare.push([alle[i], alle[23 - i]]);
  for (const anders of [{}, { deckel: "nein" }, { menge: 100 }, { menge: 300 }, { becher: "thermo" }, { start: 60 }, { deckel: "nein", menge: 300 }, { becher: "thermo", start: 60 }]) { paare.push([basis, { ...basis, ...anders }]); paare.push([{ ...basis, ...anders, deckel: "nein" }, { ...basis, deckel: "nein" }]); }
  for (const [A, B] of paare) for (const f of Object.keys(WORT)) {
    await page.evaluate(([x, y, q]) => { const s = (i, w) => { document.getElementById(i).value = String(w); }; for (const [n, b] of [["a", x], ["b", y]]) for (const k in b) s(`fr-${n}-${k}`, b[k]); s("fr-f", q); document.getElementById("fr-f").dispatchEvent(new Event("change")); }, [A, B, f]);
    const wo = `Vergleich ${Object.values(A).join("/")} gegen ${Object.values(B).join("/")}, Frage ${f}`, r = await rollen(page, "#fr-mount"), b = await textVon(page, "#fr-bilanz"), t = await textVon(page, "#fr-text");
    const marken = await page.evaluate(() => ["A", "B"].map((n) => [...document.querySelectorAll(`#fr-mount line[data-wert][data-becher="${n}"]`)].map((l) => [Number(l.dataset.wert), Number(l.getAttribute("y1")), Number(l.getAttribute("x1"))])));
    const art = await page.evaluate(() => [...document.querySelectorAll('#fr-mount [data-rolle="wand"]')].map((e) => [e.dataset.art, parseFloat(getComputedStyle(e).strokeWidth)]));
    const gesehen = [], fall = [];
    [A, B].forEach((q, i) => {
      const links = (e) => (i ? e.x > 320 : e.x < 320), M = marken[i], u = M[0], o = M[M.length - 1], T = (y) => u[0] + ((u[1] - y) * (o[0] - u[0])) / (u[1] - o[1]);
      pruefe(M.length === 4 && M.every(([w, y]) => nahe(T(y), w, 1e-6)), `${wo}: die Skala des Thermometers ist ungleichmäßig`);
      const tee = r.tee.find(links), e = r.ende.find(links), s = r.start.find((l) => nahe(l.x1, e.x - 6, 0.1)), soll = becherNach20(q), zeigt = T(e.y);
      pruefe(nahe(tee.height / 0.38, q.menge, 0.05) && nahe(tee.y + tee.height, r.tee[0].y + r.tee[0].height, 0.02), `${wo}: im Becher ${"AB"[i]} stehen ${(tee.height / 0.38).toFixed(0)} statt ${q.menge} ml`);
      pruefe(!!s && nahe(T(s.y1), q.start, 1e-6) && nahe(zeigt, Math.round(zeigt), 0.01) && nahe(zeigt, soll, 0.56) && nahe(e.y + e.height, u[1], 0.02), `${wo}: Becher ${"AB"[i]} zeigt ${zeigt.toFixed(1)} °C, nachgerechnet ${soll.toFixed(2)} °C`);
      const deckel = (r.deckel || []).some(links); pruefe(deckel === (q.deckel === "ja") && art[i][0] === q.becher && (art[i][1] > 6) === (q.becher === "thermo"), `${wo}: Deckel oder Wand des Bechers ${"AB"[i]} stimmt nicht`);
      gesehen.push([deckel, Math.round(tee.height), art[i][1], Math.round(T(s ? s.y1 : 0))]); fall.push(q.start - Math.round(zeigt));
    });
    const bt = await bildText(page, "#fr-mount"); [A, B].forEach((q, i) => { enthaelt(bt, `${q.menge} ml`, wo); enthaelt(bt, `am Anfang ${q.start} °C | nach 20 min ${q.start - fall[i]} °C`, wo); });
    const M = Object.keys(WORT), anders = M.filter((_, k) => gesehen[0][k] !== gesehen[1][k]), gleich = M.filter((m) => !anders.includes(m));
    enthaelt(b, `Frage: ${FRAGE[f]} Verschieden: ${anders.map((m) => WORT[m]).join(", ") || "nichts"} · gleich: ${gleich.map((m) => WORT[m]).join(", ") || "nichts"}`, wo);
    enthaelt(b, `Becher A um ${fall[0]} °C, Becher B um ${fall[1]} °C`, wo);
    const fair = anders.length === 1 && anders[0] === f;
    pruefe(anders.length === 0 ? /^Beide Becher sind gleich/.test(t) : !anders.includes(f) ? /genau das ist in beiden Bechern gleich/.test(t) : fair ? /^Ein fairer Vergleich/.test(t) : /^Mehrere Größen sind verschieden/.test(t), `${wo}: „${t}“`);
    if (fair) { const g = { deckel: (q) => (q.deckel === "nein" ? 1 : 0), menge: (q) => -q.menge, becher: (q) => (q.becher === "porzellan" ? 1 : 0), start: (q) => q.start }[f], [v, w] = g(A) > g(B) ? fall : [fall[1], fall[0]], zz = (t.match(/um (\d+) °C/g) || []).map((x) => Number(x.match(/\d+/)[0])); pruefe(/ Ja: /.test(t) && v > w && zz.length + (f === "start" || f === "menge" ? 1 : 0) >= 2 && zz.includes(v) && (f === "menge" || zz.includes(w)) && t.includes(`${w} °C`), `${wo}: die Antwort passt nicht zu ${v} und ${w} °C — „${t}“`); }
  }
}

// ════════════════ 2. Hookesches Gesetz ════════════════

const HIN = [0, 2, 4.1, 5.9, 8, 10.1, 12, 14.5, 18, 22.5], HER = [4.5, 6.5, 8.6, 10.5, 12.4, 14.6, 16.5, 18.4, 20.5, 22.5];
async function hooke(page) {
  // Die eigenen Messreihen: bis 6 N höchstens 0,15 cm neben 2 cm je Newton, darüber immer weiter weg; zurück parallel dazu, um 4,5 cm verschoben.
  pruefe(HIN.slice(0, 7).every((s, F) => nahe(s, 2 * F, 0.15)) && [7, 8, 9].every((F) => HIN[F] - 2 * F > (F === 7 ? 0.3 : HIN[F - 1] - 2 * F + 2)) && HER.every((s, F) => nahe(s, 4.5 + 2 * F, 0.15)), "Hooke: die Messreihe zeigt nicht, was im Text steht");
  for (const max of [6, 9]) for (const ri of ["auf", "ab"]) for (let F = 0; F <= 9; F++) {
    await waehle(page, "hk-m", max); await waehle(page, "hk-r", ri);
    const ist = await setzeRegler(page, "hk-i", F), wo = `Hooke bis ${max} N, ${ri}, ${F} N`; pruefe(ist === Math.min(F, max), `${wo}: der Regler steht auf ${ist}`); if (F > max) continue;
    const soll = ri === "auf" ? HIN[F] : (max === 6 ? HIN : HER)[F], r = await rollen(page, "#hk-mount"), s = await lies(page, "#hk-mount"), w = welt(s);
    const f = r.feder[0].z, unten = f[f.length - 1], ohne = r.null[0].y1;
    pruefe(nahe(f[1], 30, 0.01) && nahe(ohne - f[1], 70, 0.01) && nahe((unten - ohne) / 8, soll, 0.005), `${wo}: die Feder ist um ${((unten - ohne) / 8).toFixed(2)} cm länger gezeichnet statt um ${soll}`);
    pruefe((r.ende || []).length === (soll > 0 ? 1 : 0) && (!soll || nahe(r.ende[0].y1, unten, 0.02)), `${wo}: die Marke für das Ende der Feder fehlt`);
    pruefe((r.gewicht || []).length === F && (r.gewicht || []).every((g, k) => g.y >= unten && nahe(g.y, unten + 2 + 6 * k, 0.02) && g.y + g.height < 336), `${wo}: ${(r.gewicht || []).length} Gewichtsstücke hängen an der Feder`);
    if (soll) enthaelt(await bildText(page, "#hk-mount"), `s = ${fest(soll, 1)} cm`, wo);
    const pz = (ro) => pkt(s, w, ro), ok = (P, L) => P.length === L.length && P.every(([x, y], k) => nahe(x, L[k][0], 0.01) && nahe(y, L[k][1], 0.03));
    pruefe(ok(pz("hin"), HIN.slice(0, ri === "ab" ? max + 1 : F + 1).map((y, x) => [x, y])), `${wo}: die Punkte beim Belasten stimmen nicht`);
    const her = (max === 6 ? HIN.slice(0, 7) : HER).map((y, x) => [x, y]).slice(F); pruefe(ok(pz("rueck"), ri === "ab" ? her : []) && ok(pfad(s, w, "zurueck"), ri === "ab" ? her : []), `${wo}: die Punkte beim Entlasten stimmen nicht`);
    pruefe(ok(pz("jetzt"), [[F, soll]]), `${wo}: der blaue Punkt steht falsch`);
    const g = pfad(s, w, "gesetz"); pruefe(nahe(g[0][0], 0, 0.01) && nahe(g[0][1], 0, 0.03) && nahe(g[1][1] / g[1][0], 2, 0.005), `${wo}: die graue Gerade zeigt nicht 2 cm je Newton`);
    const b = await textVon(page, "#hk-bilanz"), t = await textVon(page, "#hk-text");
    enthaelt(b, `Kraft F = ${F} N, Verlängerung s = ${fest(soll, 1)} cm`, wo);
    if (F) { const q = b.match(/F : s = (\d+) N : ([\d,]+) cm [=≈] ([\d,]+) N\/cm/); pruefe(!!q && Number(q[1]) === F && passt(q[3], F / z(q[2])), `${wo}: „${b}“`); const gruen = await page.evaluate(() => !!document.querySelector("#hk-bilanz .wa")); pruefe(gruen === nahe(F / soll, 0.5, 0.016), `${wo}: F : s = ${(F / soll).toFixed(3)} ist ${gruen ? "grün" : "rot"}`); } else pruefe(soll ? b.includes(`Ohne Last bleibt die Feder ${fest(soll, 1)} cm länger`) : /so lang wie am Anfang/.test(b), `${wo}: „${b}“`);
    pruefe(ri === "auf" ? (F === 0 ? /^Hänge/ : F <= 6 ? /bleibt gleich/ : /das Gesetz gilt hier nicht mehr/i).test(t) : (max === 6 ? /auf demselben Weg zurück/ : /^Die Feder wurde überdehnt/).test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ 3. Auftrieb ════════════════

const KOERPER = { alu: [20, 2.7], eisen: [20, 7.87], klein: [10, 2.7] }, FLUESSIG = { wasser: [1, "Wasser"], salz: [1.2, "Salzwasser"], spiritus: [0.8, "Spiritus"] };
async function auftrieb(page) {
  for (const [k, [A, dichte]] of Object.entries(KOERPER)) for (const [f, [rho, name]] of Object.entries(FLUESSIG)) for (const t of [0, 0.5, 2, 3.5, 4.5, 5, 5.5, 7, 10]) {
    await waehle(page, "at-k", k); await waehle(page, "at-f", f); await stelle(page, "at-t", t);
    // Druck ρ · g · Tiefe in Pa auf Unter- und Oberseite, mal Grundfläche in m²
    const druck = (cm) => rho * 1000 * 9.81 * (Math.max(0, cm) / 100), FA = (druck(t) - druck(t - 5)) * A * 1e-4, FG = dichte * A * 5 * 1e-3 * 9.81, wo = `Auftrieb ${k}, ${name}, ${t} cm`, r = await rollen(page, "#at-mount"), ko = r.koerper[0], fl = r.fluessigkeit[0], ve = r.verdraengt[0], cm = ko.height / 5;
    pruefe(nahe((ko.y + ko.height - fl.y) / cm, t, 0.01) && nahe(ko.width / 3.2, A, 0.01) && ko.y + ko.height < fl.y + fl.height, `${wo}: der Körper taucht ${((ko.y + ko.height - fl.y) / cm).toFixed(2)} cm tief ein`);
    // Raum unter dem Spiegel, aus dem Bild: Grundfläche mal eingetauchte Höhe — so viel steht im kleinen Becher (20 cm² Grundfläche)
    const V = (ko.width / 3.2) * (Math.max(0, Math.min(ko.y + ko.height, 1e9) - Math.max(ko.y, fl.y)) / cm); pruefe(nahe((20 * ve.height) / cm, V, 0.1) && nahe(ve.y + ve.height, 360, 0.02) && nahe(V, A * Math.min(t, 5), 0.1), `${wo}: im kleinen Becher stehen ${((20 * ve.height) / cm).toFixed(1)} cm³, verdrängt sind ${V.toFixed(1)}`);
    enthaelt(await bildText(page, "#at-mount"), `${de(A * Math.min(t, 5), 1)} cm³`, wo);
    const b = await textVon(page, "#at-bilanz"), [g, F] = zahlen(b, /Gewichtskraft in Luft: ([\d,]+) N, jetzt angezeigt: ([\d,]+) N/, wo), [g2, F2, a] = zahlen(b, /Auftriebskraft: ([\d,]+) N − ([\d,]+) N = ([\d,]+) N/, wo), [v, d, m] = zahlen(b, new RegExp(`Verdrängt: ([\\d,]+) cm³ · ([\\d,]+) g/cm³ = ([\\d,]+) g ${name};`), wo), [kg, a2] = zahlen(b, /Gewichtskraft: ([\d,]+) kg · 9,81 N\/kg [=≈] ([\d,]+) N/, wo);
    pruefe(nahe(g, FG, 0.0051) && g2 === g && F2 === F && nahe(a, FA, 0.0051) && nahe(g - F, a, 1e-9) && a2 === a, `${wo}: ${g} N − ${F} N = ${a} N, aus dem Druck folgen ${FA.toFixed(3)} N`);
    pruefe(nahe(v, V, 0.1) && d === rho && nahe(v * d, m, 0.051) && nahe(kg * 1000, m, 0.051), `${wo}: ${v} cm³ · ${d} sind nicht ${m} g`);
    pruefe(passt(r.anzeige[0].text.replace(" N", ""), F), `${wo}: der Kraftmesser zeigt ${r.anzeige[0].text}`);
    const pf = (r.auftrieb || [])[0]; pruefe(a >= 0.1 ? !!pf && nahe(pf.y1 - pf.y2, 60 * a, 0.05) && pf.x1 > ko.x + ko.width : !pf, `${wo}: der Pfeil der Auftriebskraft ist ${pf ? ((pf.y1 - pf.y2) / 60).toFixed(2) : 0} N lang`);
    const s = await lies(page, "#at-mount"), w = welt(s), ve2 = pfad(s, w, "verlauf"), voll = (druck(8) - druck(3)) * A * 1e-4, j = pkt(s, w, "jetzt")[0];
    pruefe(ve2.length === 3 && [[0, 0], [5, voll], [10, voll]].every((q, i) => nahe(ve2[i][0], q[0], 0.02) && nahe(ve2[i][1], q[1], 0.003)) && nahe(j[0], t, 0.02) && nahe(j[1], FA, 0.007), `${wo}: im Diagramm steht ${j && j.map((x) => x.toFixed(3))} statt ${t}, ${FA.toFixed(3)}`);
    const tx = await textVon(page, "#at-text"); pruefe(t === 0 ? /hängt noch in der Luft/.test(tx) : t < 5 ? /^Je tiefer/.test(tx) : /^Ganz eingetaucht/.test(tx) && /fast dreimal so schwer/.test(tx) === (k === "eisen") && /trägt mehr/.test(tx) === rho > 1 && /trägt weniger/.test(tx) === rho < 1, `${wo}: „${tx}“`);
  }
  pruefe(nahe(7.87 / 2.7, 2.9, 0.05), "Auftrieb: Eisen ist nicht fast dreimal so dicht wie Aluminium");
}

// ════════════════ 4. Solarzelle ════════════════

async function solar(page) {
  for (const l of ["an", "aus"]) for (const n of ["nein", "ja"]) for (let w0 = 0; w0 <= 90; w0 += 10) {
    await waehle(page, "so-l", l); await waehle(page, "so-n", n); await stelle(page, "so-w", w0);
    const wo = `Solarzelle ${w0}°, Raumlicht ${l}, abziehen ${n}`, r = await rollen(page, "#so-mount"), c = r.zelle[0], lang = Math.hypot(c.x2 - c.x1, c.y2 - c.y1), hoch = Math.abs(c.y2 - c.y1);
    pruefe(nahe(lang, 150, 0.05) && nahe((Math.atan2(Math.abs(c.x1 - c.x2), hoch) * 180) / Math.PI, w0, 0.05), `${wo}: die Zelle ist falsch gedreht`);
    const b = Math.round((100 * hoch) / lang) / 10, streu = l === "an" ? 12 : 0, ab = l === "an" && n === "ja", I = Math.round(12 * b) + streu, netto = I - (ab ? 12 : 0);
    const br = r.breite[0]; pruefe(nahe(Math.abs(br.y2 - br.y1) / 15, b, 0.01), `${wo}: der Streifen ist ${(Math.abs(br.y2 - br.y1) / 15).toFixed(2)} cm breit gezeichnet statt ${b}`);
    const st = await page.evaluate(() => { const e = document.querySelector('#so-mount [data-rolle="streifen"]'); return e && e.getAttribute("points").split(" ").map((p) => p.split(",").map(Number)); });
    if (b) pruefe(!!st && nahe(st[3][1] - st[0][1], 15 * b, 0.05) && nahe(st[1][0], c.x1, 0.05) && nahe(st[2][0], c.x2, 0.05) && nahe(st[1][1], c.y1, 0.8) && nahe(st[2][1], c.y2, 0.8), `${wo}: der Lichtstreifen endet nicht an der Zelle`); else pruefe(!st, `${wo}: ein Streifen ohne Licht`);
    const S = r.strahl; pruefe(S.length === 7 && S.every((s) => { const trifft = b > 0 && s.y1 >= Math.min(c.y1, c.y2) - 0.5 && s.y1 <= Math.max(c.y1, c.y2) + 0.5, x = hoch < 1 ? NaN : c.x1 + ((s.y1 - c.y1) * (c.x2 - c.x1)) / (c.y2 - c.y1); return s["data-trifft"] === (trifft ? 1 : 0) && /orange/.test(s.klasse) === trifft && (trifft ? s.x2 < x && nahe(s.x2, x - 8, 0.1) : s.x2 > 300 || (b === 0 && nahe(s.y1, c.y1, 0.1) && s.x2 < Math.min(c.x1, c.x2))); }), `${wo}: ein Lichtstrahl geht durch die Zelle oder endet im Leeren`);
    const bi = await textVon(page, "#so-bilanz"), t = await textVon(page, "#so-text"), q = b ? netto / b : 0;
    enthaelt(bi, `Angezeigt: ${I} mA${ab ? ` − 12 mA Streulicht = ${netto} mA` : ""} Breite des Lichtstreifens: ${fest(b, 1)} cm`, wo); enthaelt(await bildText(page, "#so-mount"), `Breite, gemessen: ${fest(b, 1)} cm`, wo);
    if (b) { const m = bi.match(/Strom : Breite = (\d+) mA : ([\d,]+) cm [=≈] ([\d,]+) mA\/cm/); pruefe(!!m && Number(m[1]) === netto && z(m[2]) === b && passt(m[3], q), `${wo}: „${bi}“`); pruefe((await page.evaluate(() => [...document.querySelectorAll("#so-bilanz span")].pop().classList.contains("wa"))) === nahe(q, 12, 0.35), `${wo}: ${q.toFixed(2)} mA/cm ist falsch gefärbt`); } else enthaelt(bi, "trifft sie nichts", wo);
    const s = await lies(page, "#so-mount"), w = welt(s), P = pkt(s, w, "messwert"), j = pkt(s, w, "jetzt")[0], h = pfad(s, w, "hypothese"), dazu = ab ? 0 : streu;
    pruefe(P.length === 10 && P.every(([x, y], i) => { const B = Math.round(100 * Math.abs(Math.sin(((90 - 10 * i) * Math.PI) / 180))) / 10; return nahe(x, B, 0.01) && nahe(y, Math.round(12 * B) + dazu, 0.05); }) && nahe(j[0], b, 0.01) && nahe(j[1], netto, 0.05) && nahe(h[1][1] / h[1][0], 12, 0.01) && nahe(h[0][1], 0, 0.05), `${wo}: die Punkte im Diagramm stimmen nicht`);
    enthaelt(await bildText(page, "#so-mount"), ab ? "Strom ohne Streulicht in mA" : "angezeigter Strom in mA", wo);
    pruefe(dazu ? (w0 === 90 ? /zeigt 12 mA: Das ist Streulicht/ : /nicht auf der durch den Ursprung/).test(t) : /^Die Hypothese passt/.test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ 5. Mischen ════════════════

// Was das heiße Wasser abgibt, nimmt das kalte auf: Nullstelle der Differenz.
const misch = (mk, Tk, mh, Th) => halbiere((T) => mk * (T - Tk) - mh * (Th - T), Tk, Th);
async function mischen(page) {
  for (const b of ["glas", "styropor"]) for (const warten of ["nein", "ja"]) for (const v of ["wasser", "becher"]) for (let m = 50; m <= 300; m += 50) {
    await waehle(page, "mi-b", b); await waehle(page, "mi-w", warten); await waehle(page, "mi-v", v); await stelle(page, "mi-m", m);
    const W = b === "glas" ? 40 : 5, w0 = v === "becher" ? W : 0, ist = (x) => misch(200 + W, 20, x, warten === "ja" ? 74 : 80), wo = `Mischen ${m} g, ${b}, warten ${warten}, Vorhersage ${v}`, r = await rollen(page, "#mi-mount"), h = r["wasser-heiss"][0], k = r["wasser-kalt"][0];
    pruefe(nahe(h.height / k.height, m / 200, 1e-3) && nahe(h.y + h.height, k.y + k.height, 0.02) && /heiss/.test(h.klasse), `${wo}: die Füllhöhen passen nicht zu ${m} g und 200 g`);
    const bt = await bildText(page, "#mi-mount"); enthaelt(bt, `${m} g | ${warten === "ja" ? 74 : 80} °C | 200 g | 20 °C | ${b === "glas" ? "Becherglas" : "Styroporbecher"}`, wo);
    const s = await lies(page, "#mi-mount"), w = welt(s), K = pfad(s, w, "vorhersage"), P = pkt(s, w, "messwert");
    pruefe(K.length > 40 && nahe(K[0][0], 0, 0.5) && K.every(([x, T]) => nahe(T, x < 0.01 ? 20 : misch(200 + w0, 20, x, 80), 0.06)), `${wo}: die Kurve ist nicht die Vorhersage`);
    pruefe(P.length === 6 && P.every(([x, T], i) => nahe(x, 50 * (i + 1), 0.05) && nahe(T, ist(50 * (i + 1)), 0.06)), `${wo}: die Messwerte stimmen nicht (${P.map((p) => p[1].toFixed(1)).join(" ")})`);
    const bi = await textVon(page, "#mi-bilanz"), t = await textVon(page, "#mi-text"), soll = Math.round(10 * misch(200 + w0, 20, m, 80)) / 10, mess = Math.round(10 * ist(m)) / 10, d = Math.round(10 * (soll - mess)) / 10;
    enthaelt(bi, `Vorhersage: (${m} g · 80 °C + ${200 + w0} g · 20 °C) : ${m + 200 + w0} g`, wo); enthaelt(bi, ` ${fest(soll, 1)} °C Gemessen: ${fest(mess, 1)} °C, ${d === 0 ? "genau wie vorhergesagt." : `das sind ${fest(Math.abs(d), 1)} °C ${d > 0 ? "weniger" : "mehr"} als vorhergesagt.`}`, wo);
    pruefe(bi.includes(`zählt mit wie ${W} g kaltes Wasser`) === (v === "becher"), `${wo}: „${bi}“`);
    pruefe(warten === "ja" ? /stand drei Minuten offen/.test(t) && d >= 1 : v === "becher" ? d === 0 && /treffen Vorhersage und Messung zusammen/.test(t) : b === "glas" ? d > 0.5 && /^Alle Messwerte liegen unter der Kurve/.test(t) && P.every(([x, T]) => T < misch(200, 20, x, 80)) : d <= 0.5 && /passt schon das einfache Modell fast/.test(t), `${wo}: Unterschied ${d} °C — „${t}“`);
  }
}

// ════════════════ 6. Projektplan ════════════════

const ERGEBNIS = {
  kabel: [/etwa (\d+)-mal so gut wie Konstantan/, (n) => nahe(n, 0.5 / 0.0175, 1)],                 // ρ in Ω·mm²/m
  stab: [/Aluminium dehnt sich etwa (doppelt) so stark aus wie Stahl/, () => nahe(0.023 / 0.012, 2, 0.15)],
  kegel: [/v² ist proportional zur Masse: (Vier) Kegel fallen doppelt so schnell/, () => 2 * 2 === 4],   // Luftwiderstand ~ v² hält die Gewichtskraft
  daemmung: [/(Flasche ohne Hülle) zeigt/, () => true],
  ball: [/Ein Tennisball behält etwa (\d+) %/, (n) => n >= (100 * 135) / 254 && n <= (100 * 147) / 254],  // Regel der ITF: aus 254 cm auf 135 bis 147 cm
};
async function projekt(page) {
  for (const p of Object.keys(ERGEBNIS)) for (let n = 1; n <= 6; n++) {
    await waehle(page, "pj-t", p); await stelle(page, "pj-s", n);
    const wo = `Projekt ${p}, Schritt ${n}`, K = await page.evaluate(() => [...document.querySelectorAll("#pj-mount rect[data-schritt]")].map((e) => { const q = e.getBBox(), nr = e.dataset.schritt, T = [...document.querySelectorAll(`#pj-mount text[data-von="${nr}"]`)]; return { nr: Number(nr), da: e.dataset.da === "1", text: T.map((t) => t.textContent).join(" "), drin: T.every((t) => { const b = t.getBBox(); return b.x >= q.x && b.x + b.width <= q.x + q.width - 4 && b.y >= q.y && b.y + b.height <= q.y + q.height; }) }; }));
    pruefe(K.length === 6 && K.every((k) => k.da === k.nr <= n && (k.text !== "") === k.da && k.drin), `${wo}: ein Schritt ist zu früh oder zu spät aufgedeckt, oder sein Text ragt heraus (${K.filter((k) => !k.drin).map((k) => k.nr)})`);
    const T = K.map((k) => k.text), muster = [/^(Welches|Wovon|Wie viel) .+\?$/, /^[^?]+\.$/, /^Ändern: .+ Messen: .+ Gleich lassen: /, /\.$/, /^[^]+$/, /\?$/];
    pruefe(T.every((x, i) => !x || muster[i].test(x)), `${wo}: ein Schritt passt nicht zu seiner Überschrift — „${T.find((x, i) => x && !muster[i].test(x))}“`);
    if (n === 6) { const [re, ok] = ERGEBNIS[p], m = T[5].match(re); pruefe(!!m && ok(Number(m[1])), `${wo}: „${T[5]}“ stimmt nicht mit den Tabellenwerten überein`); }
    const t = await textVon(page, "#pj-text"); pruefe([/^Jedes Projekt beginnt mit einer Frage/, /^Die Hypothese/, /^Nur eine Größe ändert sich/, /^So kann es jemand nachmachen/, /^Das Diagramm oder der Quotient/, /^Fertig/][n - 1].test(t), `${wo}: „${t}“`);
    enthaelt(await textVon(page, "#pj-s-anzeige"), `${n} von 6`, wo);
  }
  const t = await textVon(page, "#sec-projekt"); pruefe(/Netzgeräten bis 24 V, nie an der Steckdose/.test(t), "Projekt: der Hinweis zur Sicherheit fehlt");
  await waehle(page, "pj-t", "kabel"); await stelle(page, "pj-s", 4); const b = await bildText(page, "#pj-mount"); const u = b.match(/([\d,]+) V anlegen/); pruefe(!!u && z(u[1]) <= 24, "Projekt: beim Kabel steht keine kleine Spannung");
}

// ════════════════ 7. Handy ════════════════

async function handy(page) {
  for (const o of ["unten", "oben", "mitte"]) for (let h = 0.5; h <= 2.5; h += 0.25) {
    await waehle(page, "ha-o", o); await stelle(page, "ha-h", h);
    const wo = `Handy ${o}, ${h} m`, r = await rollen(page, "#ha-mount"), fw = r.fallweg[0], ha = r.handy[0], L = fw.y2 - fw.y1, boden = fw.y2 - (ha.y + ha.height), stand = boden < 3 ? 0 : (fw.y2 - (ha.y + ha.height / 2)) / L, anteil = Math.round(2 * stand) / 2;
    pruefe(nahe(L / h, 104, 0.05) && nahe(r.kugel[0].cy, fw.y1, 0.01) && nahe(stand, anteil, 1e-3) && boden >= 0 && anteil === { unten: 0, oben: 1, mitte: 0.5 }[o], `${wo}: das Handy liegt auf ${stand.toFixed(2)} der Fallhöhe`);
    pruefe(!!r["schall-start"] === anteil < 1 && !!r["schall-stopp"] === anteil > 0, `${wo}: ein Weg des Schalls fehlt oder ist zu viel`);
    // Beide Geräusche kommen verspätet an: Start nach (1 − Anteil) · h, Aufschlag nach Anteil · h
    const fall = halbiere((t) => (9.81 * t * t) / 2 - h, 0, 2), t = Math.round(1000 * (fall + (anteil * h) / 343 - ((1 - anteil) * h) / 343)) / 1000, g = h / (0.5 * t * t);
    const b = await textVon(page, "#ha-bilanz"), [zeit] = zahlen(b, /zeigt t = ([\d,]+) s/, wo), m = b.match(/g = 2 · h ?t² ?= 2 · ([\d,]+) m ?\(([\d,]+) s\)² ?[=≈] ([\d,]+) m\/s²/), sch = b.match(/([\d,]+) m : 343 m\/s [=≈] ([\d,]+) ms/);
    pruefe(nahe(zeit, t, 1e-9) && !!m && z(m[1]) === h && z(m[2]) === t && passt(m[3], g), `${wo}: „${b}“ — nachgerechnet t = ${t}, g = ${g.toFixed(3)}`);
    pruefe(!!sch && z(sch[1]) === h && passt(sch[2], (1000 * h) / 343), `${wo}: die Laufzeit des Schalls ist ${sch && sch[2]} ms`);
    const tx = await textVon(page, "#ha-text"); pruefe(o === "unten" ? g > 9.84 && /zu kurz und g zu groß/.test(tx) : o === "oben" ? g < 9.78 && /zu lang und g zu klein/.test(tx) : nahe(g, 9.81, (2 * 9.81 * 0.0005) / fall + 1e-3) && /heben sich auf/.test(tx), `${wo}: g = ${g.toFixed(2)} — „${tx}“`);
    const s = await lies(page, "#ha-mount"), w = welt(s), j = pkt(s, w, "jetzt")[0], V = pfad(s, w, "verlauf"), W = pfad(s, w, "wirklich");
    pruefe(nahe(j[0], h, 0.005) && nahe(j[1], g, 0.003) && W.every((p) => nahe(p[1], 9.81, 0.003)) && V.length > 40 && V.every(([x, y]) => { const u = halbiere((q) => (9.81 * q * q) / 2 - x, 0, 2) + ((2 * anteil - 1) * x) / 343; return nahe(y, (2 * x) / (u * u), 0.003); }), `${wo}: das Diagramm zeigt ${j[1].toFixed(3)} m/s² statt ${g.toFixed(3)}`);
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-frage"); enthaelt(k, `1 + 4 = ${1 + Object.keys(WORT).length} Becher`, "Beispiel vier Fragen");
  k = await kasten(page, "sec-hooke"); for (const x of [`D = 6 N : 12 cm = ${de(6 / HIN[6])} N/cm`, `9 N : 0,5 N/cm = ${de(9 / 0.5)} cm`, `${de(HIN[9])} cm, also ${de(HIN[9] - 18)} cm mehr`]) enthaelt(k, x, "Beispiel Feder"); pruefe(HIN[6] === 12 && nahe(HER[0], HIN[9] - 18, 1e-9), "Beispiel Feder: so viel zu lang bleibt sie nicht");
  k = await kasten(page, "sec-auftrieb"); for (const x of [`200 g = ${de(0.2)} kg`, `0,2 kg · 9,81 N/kg = ${de(0.2 * 9.81, 3)} N ≈ ${de(0.2 * 9.81)} N`, `5,20 N − 1,96 N = ${de(5.2 - 1.96)} N`]) enthaelt(k, x, "Beispiel Stein");
  const rho = 5.2 / 9.81 / 0.2; pruefe(rho > 2.4 && rho < 3, `Beispiel Stein: seine Dichte wäre ${rho.toFixed(2)} g/cm³`);
  k = await kasten(page, "sec-solar"); for (const x of [`erst ${12 * 10 + 12} mA, dann ${12 * 5 + 12} mA`, `sind es ${12 * 10} mA und ${12 * 5} mA`]) enthaelt(k, x, "Beispiel Streulicht");
  k = await kasten(page, "sec-mischen"); for (const x of [`(200 · 80 + 200 · 20) : 400 = ${de(misch(200, 20, 200, 80), 1)} °C`, `Gemessen werden ${de(misch(240, 20, 200, 80), 1)} °C`, `: 440 = ${de(200 * 80 + 240 * 20)} : 440 ≈ ${de(misch(240, 20, 200, 80), 1)} °C`]) enthaelt(k, x, "Beispiel Becherglas");
  k = await kasten(page, "sec-projekt"); enthaelt(k, "Erst bei vierfacher Masse ist der Kegel doppelt so schnell", "Beispiel Vortrag");
  k = await page.evaluate(() => document.querySelector("#sec-handy .beispiel-box").textContent.replace(/\s+/g, " ")); const t = 0.639; for (const x of [`(0,639 s)² = 4 m : ${de(t * t, 6)} s² ≈ ${de(4 / (t * t), 2).padEnd(4, "0")} m/s²`, `nur ${de(9.81 - 9.8)} m/s² neben`]) enthaelt(k, x, "Beispiel zwei Meter"); pruefe(nahe(halbiere((u) => 4.905 * u * u - 2, 0, 2), t, 0.0005), "Beispiel zwei Meter: die Zeit stimmt nicht");
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-frage": (o) => /^derselbe Ball aus 1 m Höhe auf Beton und auf Rasen$/.test(o),
    "quiz-hooke": (o) => o.startsWith(`Nur vielleicht ${(5 / 2) * 20} cm`) && 5 / 2 === 10 / 4,
    "quiz-auftrieb": (o) => o === "beide gleich viel",
    "quiz-solar": (o) => /von jedem Messwert 3 mA ab und schreibe das ins Protokoll/.test(o),
    "quiz-mischen": (o) => /Modell oder den Aufbau verbessern/.test(o),
    "quiz-projekt": (o) => /Halbiert man den Querschnitt des Drahts, verdoppelt sich sein Widerstand/.test(o) && 1 / 0.5 === 2,
    "quiz-handy": (o) => { const a = 1 / Math.sqrt((2 * 0.2) / 9.81), b = 1 / Math.sqrt((2 * 2) / 9.81); return a / b > 3 && /^Weil ein Fehler von einer Millisekunde bei der längeren Zeit weniger ausmacht/.test(o); },
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 1923, 159, 48, 36, 222, 354, 139, 49, 93, 194, 148, 201.
const SCHRANKE = [17, 14, 10, 9, 14, 15, 13, 10, 12, 14, 13, 14];
// Nach welchem der drei Merkmale wird gefragt? Die Spalte ergibt sich aus dem Inhalt.
const SPALTE = { Deckel: /^(mit|ohne) Deckel$/, Menge: /^\d+ ml$/, Anfangstemperatur: /^\d+ °C$/, Länge: /^\d+ m$/, Masse: /^\d+ g$/, Auslenkung: /^\d+°$/, Querschnitt: /^[\d,]+ mm²$/, Material: /^(Kupfer|Eisen)$/, Ball: /ball$/, Boden: /^(Beton|Rasen)$/, Fallhöhe: /^\d+ m$/ };
// Zwei Teile, damit sie beim Entwickeln gleichzeitig laufen können: Aufgaben 1–6 und 7–12.
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Vergleich", (f) => {
      const V = [...f.matchAll(/Versuch (\d): (.+?)(?= Versuch \d:| Frage:)/g)].map((m) => [Number(m[1]), m[2].split(", ")]), q = f.match(/Frage: Hängt .+? (?:vom|von der) (\S+) ab\?/); if (V.length !== 4 || !q || !SPALTE[q[1]]) return null;
      const i = V[0][1].findIndex((x) => SPALTE[q[1]].test(x)), P = V.flatMap((a, k) => V.slice(k + 1).map((b) => ({ nr: 10 * a[0] + b[0], n: [0, 1, 2].filter((s) => a[1][s] !== b[1][s]) }))), gut = P.filter((p) => p.n.length === 1 && p.n[0] === i);
      pruefe(i >= 0 && gut.length === 1, `E1: ${gut.length} Paare passen zur Frage nach ${q[1]}`); if (gut.length !== 1) return null;
      return { richtig: gut[0].nr, toleranz: 0.1, falsch: P.filter((p) => p !== gut[0]).map((p) => [p.nr, p.n.length === 1 ? "aber nicht in dem, wonach gefragt ist" : p.n.length === 2 ? "zwei Merkmale verschieden" : "alle drei Merkmale"]) };
    }],
    ["E2 Federkonstante", (f) => {
      const m = f.match(/wird mit (\d+) N gedehnt und ist dabei ([\d,]+) cm länger als ohne Last\. .+ (?:dehnt|dehnen) (\d+) N die Feder/); if (!m) return null;
      const [F, s, F2] = m.slice(1).map(z), D = halbiere((x) => x * s - F, 0, 1e3), s2 = (s / F) * F2;
      return { felder: [D, s2], toleranz: 1e-4, falschFelder: [[0, s / F, "Umgekehrt"], [0, F * s, "Teilen, nicht malnehmen"], [1, s + F2 - F, "Nicht denselben Betrag"], [1, F2 * D, "Kraft geteilt durch Federkonstante"]] };
    }],
    ["E3 Auftrieb messen", (f) => {
      const m = f.match(/^Ein (.+) hängt an einem Kraftmesser\. In Luft zeigt er ([\d,]+) N, ganz in Wasser getaucht ([\d,]+) N/); if (!m) return null;
      const L = z(m[2]), W = z(m[3]), A = L - W, rho = L / A, [u, o] = { Stein: [2.3, 2.9], "Block aus Glas": [2.5, 2.5], Ziegel: [1.8, 2], "Klotz aus Aluminium": [2.7, 2.7] }[m[1]]; pruefe(L >= u * A - 0.051 && L <= o * A + 0.051, `E3: ${m[1]} mit der Dichte ${rho.toFixed(2)} g/cm³`);
      return { felder: [A, (L + W) / 2], toleranz: 1e-4, falschFelder: [[0, L + W, "Nicht zusammenzählen"], [0, W, "Das zeigt der Kraftmesser im Wasser"], [1, A / 2, "halbe Auftriebskraft"], [1, W / 2, "nicht halb so viel Anzeige"]] };
    }],
    ["M1 Auftrieb rechnen", (f) => {
      const m = f.match(/mit (\d+) cm³ Volumen taucht ganz in (\S+) mit der Dichte ([\d,]+) g\/cm³ ein/); if (!m) return null;
      const V = z(m[1]), rho = z(m[3]), F = rho * 1000 * V * 1e-6 * 9.81; pruefe({ Wasser: 1, Salzwasser: 1.2, Spiritus: 0.8, Öl: 0.9 }[m[2]] === rho, `M1: ${m[2]} hat nicht die Dichte ${rho}`);
      return { felder: [rho * V, Math.round(100 * F) / 100], toleranz: 0.0051, falschFelder: [...(rho === 1 ? [] : [[0, V / rho, "Malnehmen"], [0, V, "Das ist das Volumen"]]), [1, 1000 * F, "Die Masse steht in Gramm"], [1, (rho * V) / 1000, "Masse in Kilogramm"]] };
    }],
    ["M2 Streulicht", (f) => {
      const m = f.match(/zeigt (\d+) mA an, wenn die Lampe aus ist\. Mit Lampe und einem 10 cm breiten Lichtstreifen sind es (\d+) mA\. .+ nur noch (\d+) cm breit/); if (!m) return null;
      const [s, I, b] = m.slice(1).map(z), n = I - s, gerade = s + (b * (I - s)) / 10;
      return { felder: [n, gerade], toleranz: 1e-4, falschFelder: [[0, I + s, "Abziehen, nicht dazuzählen"], [0, I, "steckt das Streulicht noch"], [1, gerade - s, "nur der Strom durch die Lampe"], [1, (I * b) / 10, "Nur der Anteil der Lampe"]] };
    }],
    ["M3 Vorhersage", (f) => {
      const m = f.match(/mischt (\d+) g Wasser von (\d+) °C mit (\d+) g Wasser von (\d+) °C\. .+ Gemessen werden ([\d,]+) °C/); if (!m) return null;
      const [mk, Tk, mh, Th, g] = m.slice(1).map(z), T = misch(mk, Tk, mh, Th);
      return { felder: [Number(T.toFixed(6)), Number((T - g).toFixed(6))], toleranz: 0.051, falschFelder: [...(mk === mh ? [] : [[0, (Tk + Th) / 2, "nur bei gleich viel"], [0, misch(mh, Tk, mk, Th), "Vertauscht"]]), [1, g, "Das ist die gemessene Temperatur"]] };
    }],
    ["S1 Gefäß", (f) => {
      const m = f.match(/sind (\d+) g Wasser von 20 °C\. Dazu kommen (\d+) g Wasser von (\d+) °C\. .+ wie (\d+) g Wasser/); if (!m) return null;
      const [mk, mh, Th, w] = m.slice(1).map(z), T = misch(mk, 20, mh, Th), G = misch(mk + w, 20, mh, Th);
      return { felder: [Number(T.toFixed(6)), Math.round(10 * G) / 10], toleranz: 0.051, falschFelder: [...(mk === mh ? [] : [[0, (20 + Th) / 2, "nur bei gleich viel"], [0, misch(mh, 20, mk, Th), "Vertauscht"]]), [1, misch(mk, 20, mh + w, Th), "Er gehört zum kalten Wasser"], [1, (T * (mk + mh)) / (mk + mh + w), "Zähle ihn auch oben mit"]] };
    }],
    ["S2 Dichte", (f) => {
      const m = f.match(/wiegt in Luft ([\d,]+) N\. Ganz in Wasser getaucht zeigt der Kraftmesser ([\d,]+) N/); if (!m) return null;
      const [L, W] = m.slice(1).map(z), A = L - W, rho = halbiere((r) => r * A - L, 0, 50);
      pruefe([2.8, 2.5, 2.7, 7.9, 8.4, 11.3, 4.5, 10.5].some((x) => nahe(x, rho, 0.03)), `S2: kein Stoff hat die Dichte ${rho.toFixed(2)}`);
      return { felder: [Number(A.toFixed(6)), Math.round(10 * rho) / 10], toleranz: 0.051, falschFelder: [[0, L + W, "Nicht zusammenzählen"], [1, L / W, "Teile durch die Auftriebskraft"], [1, A / L, "Umgekehrt"], [1, W / A, "Nimm die Gewichtskraft in Luft"]] };
    }],
    ["S3 Grenze", (f) => {
      const R = [...f.matchAll(/(\d+) N: ([\d,]+) cm/g)].map((m) => m.slice(1).map(z)); if (R.length !== 6) return null;
      // Gerade durch den Ursprung aus den ersten drei Werten; wer mehr als 0,6 cm daneben liegt, folgt ihr nicht mehr
      const je = R.slice(0, 3).reduce((a, [F, s]) => a + F * s, 0) / R.slice(0, 3).reduce((a, [F]) => a + F * F, 0), n = R.filter(([F, s]) => Math.abs(s - je * F) <= 0.6).length, dF = R[0][0], D = dF / (Math.round(2 * je * dF) / 2);
      pruefe(R.every(([F, s], i) => (Math.abs(s - je * F) <= 0.6) === i < n) && n >= 3 && n <= 5, `S3: die Messreihe hat keine klare Grenze („${f}“)`);
      return { felder: [D, n * dF], toleranz: 1e-4, falschFelder: [[0, 1 / D, "Umgekehrt"], [0, R[5][0] / R[5][1], "Beim letzten Wert"], [1, (n + 1) * dF, "schon deutlich kleiner"], ...(n === 5 ? [] : [[1, 6 * dF, "größte Kraft der Tabelle"]])] };
    }],
    ["K1 Kabel", (f) => {
      const m = f.match(/Er ist (\d+) m lang und hat ([\d,]+) mm² Querschnitt\. Bei ([\d,]+) V fließen ([\d,]+) A\. .+ der (\d+) m lang ist und ([\d,]+) mm² Querschnitt hat/); if (!m) return null;
      const [l, A, U, I, l2, A2] = m.slice(1).map(z), R = halbiere((x) => x * I - U, 0, 1e4), rho = halbiere((x) => (x * l) / A - R, 0, 100), N = R * (l2 / l) * (A / A2);
      pruefe([0.5, 0.1, 0.08, 1.1].some((x) => nahe(x, rho, 1e-6)), `K1: kein Material hat ρ = ${rho}`);
      return { felder: [R, rho, N], toleranz: 1e-4, falschFelder: [[0, I / U, "Umgekehrt"], [0, U * I, "Teilen, nicht malnehmen"], [1, R / l, "Der Querschnitt fehlt"], [1, (R * l) / A, "Vertauscht"], [2, (R * l2) / l, "nicht den neuen Querschnitt"], [2, (R * l2 * A2) / (l * A), "Ein dickerer Draht"]] };
    }],
    ["K2 Brett", (f) => {
      const m = f.match(/aus (\S+) hat die Dichte ([\d,]+) g\/cm³, ist (\d+) cm dick und hat eine Grundfläche von ([\d.]+) cm²/); if (!m) return null;
      const rho = z(m[2]), h = z(m[3]), A = z(m[4]), M = rho * A * h, t = halbiere((x) => A * x - M, 0, h), zu = (A * h - M) / 1000, halb = nahe(rho, 0.5, 1e-9);
      pruefe(rho < 1 && { Kiefer: 0.5, Buche: 0.7, Fichte: 0.45, Balsa: 0.15, Kork: 0.2, Eiche: 0.75 }[m[1]] === rho, `K2: ${m[1]} mit ${rho} g/cm³`);
      return { felder: [Number(t.toFixed(6)), zu], toleranz: 1e-4, falschFelder: [...(halb ? [] : [[0, h - t, "So viel ragt heraus"], [1, M / 1000, "Masse des Bretts"]]), [0, h / rho, "kann es nicht eintauchen"], [1, (A * h) / 1000, "das ganze Brett"], [1, 1000 * zu, "Das sind Gramm"]] };
    }],
    ["K3 Fußbad", (f) => {
      const m = f.match(/braucht Michael (\d+) kg Wasser von (\d+) °C\. Aus dem Hahn kommt kaltes Wasser von (\d+) °C und heißes von (\d+) °C/); if (!m) return null;
      const [M, T, Tk, Th] = m.slice(1).map(z), H = Number(halbiere((x) => (x < 1e-12 ? Tk : misch(M - x, Tk, x, Th)) - T, 0, M * 0.999999).toFixed(6)), K = M - H, gleich = nahe(H, K, 1e-6);
      return { felder: [H, K], toleranz: 1e-4, falschFelder: [...(gleich ? [] : [[0, K, "Menge des kalten Wassers"], [1, H, "Menge des heißen Wassers"]]), [0, (M * T) / Th, "Auch das kalte Wasser"]] };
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
    seite: SEITE, abschnitte: ["sec-frage", "sec-hooke", "sec-auftrieb", "sec-solar", "sec-mischen", "sec-projekt", "sec-handy"], ziele: 7, brot: "2. Selbstständig experimentieren",
    klasse: 10, einheit: "praxis-und-forschung", einheitKarte: "5. Praxis und Forschung", praefix: "pf",
    karten: [["physik/klasse-10/praxis-und-forschung/index.html", "experimentieren.html", "2. Selbstständig experimentieren"]],
    optional: ["sec-handy"], optionalKaesten: ["Fallbeschleunigung mit dem Handy"],
    nurOptional: /Fallbeschleunigung|Schall|Handy|Fall der Kugel|Supraleiter|Dehnungsmessstreifen/,
    formeln: ["Fairer Vergleich", "Hookesches Gesetz und seine Grenze", "Auftriebskraft", "Nullmessung an der Solarzelle", "Mischungstemperatur", "Dein Projekt in sechs Schritten", "Fachsprache"],
    groessen: [["F", /Doppelte Kraft F \(in Newton, N\)/], ["s", /doppelte Verlängerung s \(in Zentimetern\)/], ["D", /Er heißt Federkonstante D/], ["N/cm", /und wird in N\/cm angegeben/], ["Elastizitätsgrenze", /Das Gesetz gilt nur bis zur Elastizitätsgrenze\. Darüber/], ["FA", /heißt Auftriebskraft FA/], ["FG", /die Gewichtskraft FG des Körpers/], ["g/cm³", /wie viel Gramm ein Kubikzentimeter wiegt \(g\/cm³\)/], ["ρ", /ρ · V · g\s*ρ \(Rho\) ist die Dichte der Flüssigkeit, V das eingetauchte Volumen/], ["mA", /der Strom in Milliampere \(mA\)/], ["ϑ", /ϑ \(Theta\) die Temperatur in °C/], ["h", /Aus der Fallhöhe h in Metern/], ["t", /der Zeit t in Sekunden/], ["m/s²", /Fallbeschleunigung g in m\/s², um die/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|[Kk]osinus|[Ll]ogarithm|[Ii]ntegral|[Ee]xponential|Halbwertszeit|Wurzel|Standardabweichung|Parabel/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["frage", frage], ["hooke", hooke], ["auftrieb", auftrieb], ["solar", solar], ["mischen", mischen], ["projekt", projekt], ["handy", handy], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".pf-kurve, .pf-achse, .pf-hilfe, .pf-schwelle, .pf-draht, .pf-boden, .pf-rahmen, .pf-seil, .pf-zelle, .pf-gerade, .pf-feder", async (page) => {
  await waehle(page, "hk-m", 9); await waehle(page, "hk-r", "ab"); await setzeRegler(page, "pj-s", 6); await setzeRegler(page, "at-t", 7);
});
