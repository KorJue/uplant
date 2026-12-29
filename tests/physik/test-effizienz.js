// Fachliche Prüfung: Physik, Klasse 10, Energiebilanzen und Wirkungsgrade, Thema 2 „Effizienz“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. LEISTUNG: Die Steigung der gezeichneten Linie ist die Leistung; die Figur steht auf der Stufe, die zur Höhe gehört.
//   2. WIRKUNGSGRAD: Die Zugkraft wird Rolle für Rolle aus dem Gleichgewicht an der Last bestimmt (durch Halbieren); der Balken der
//      aufgewendeten Energie besteht lückenlos aus Last, Rollen und Reibung.
//   3. MOTOR: Stromstärke aus der Zugkraft, Geschwindigkeit aus der Spannung; zugeführt ist genau genutzt + Wärme + Reibung, die
//      gezeichnete Kurve wird an vielen Stellen abgelesen.
//   4. KETTE: Säule für Säule, auch mit einer verbesserten Stufe; welche Verbesserung am meisten bringt, wird durchprobiert.
//   5. TRANSPORT: Verlust aus Spannungsabfall mal Stromstärke; Band, Kurve und Punkte.
//   6. SONNE (optional): Flächen als Quadrate im Maßstab.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/energiebilanzen/effizienz.html";
const g0 = 9.81;

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 400)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
function halbiere(f, u, o) { for (let i = 0; i < 90; i++) { const m = (u + o) / 2; if (f(m) > 0) o = m; else u = m; } return (u + o) / 2; }
// Balken, die lückenlos hintereinanderliegen: Rollen in ihrer Reihenfolge, Werte und Bildpunkte je Einheit.
function pruefeBalken(r, folge, werte, je, wo) {
  folge.forEach((q, i) => {
    const e = r[q][0];
    pruefe(nahe(e["data-wert"], werte[i], 1e-6 * Math.max(1, Math.abs(werte[i]))) && nahe(e.width, werte[i] * je, 0.02), `${wo}: der Balken „${q}“ zeigt ${e["data-wert"]} und ist ${e.width} lang, soll ${werte[i].toFixed(3)} (${(werte[i] * je).toFixed(2)})`);
    // Der erste Balken beginnt bündig mit den Beschriftungen darüber und darunter, jeder weitere am Ende des vorigen.
    pruefe(nahe(e.x, i ? r[folge[i - 1]][0].x + r[folge[i - 1]][0].width : 360, 0.02), `${wo}: vor „${q}“ ist eine Lücke`);
  });
}

// ════════════════ 1. Leistung ════════════════

async function leistung(page) {
  for (const [m, T, p] of [[60, 20, 100], [90, 8, 50], [40, 40, 0], [75, 12, 35], [55, 25, 85], [70, 10, 100]]) {
    await stelle(page, "le-m", m); await stelle(page, "le-d", T); await stelle(page, "le-p", p);
    const wo = `Leistung ${m} kg, ${T} s, ${p} %`, E = m * g0 * 9, P = halbiere((q) => q * T - E, 0, 1e5), t = (T * p) / 100;
    const s = await lies(page, '#le-mount [data-diagramm="et"]'), w = welt(s), l = pfad(s, w, "gestiegen"), [q] = pkt(s, w, "jetzt");
    pruefe(nahe(q[0], t, 0.05) && nahe(1000 * q[1], P * t, 30) && nahe(l[0][0], 0, 0.02) && nahe(l[0][1], 0, 0.02) && nahe(l[1][0], q[0], 0.01) && nahe(l[1][1], q[1], 0.01), `${wo}: der Punkt steht bei ${q.map((x) => x.toFixed(2)).join(" / ")}`);
    if (p > 30) pruefe(nahe((1000 * l[1][1]) / l[1][0] / P, 1, 0.01), `${wo}: die Steigung ist ${((1000 * l[1][1]) / l[1][0]).toFixed(0)} W statt ${P.toFixed(0)} W`);
    for (const W of [100, 735]) { const v = pfad(s, w, `vergleich-${W}`); pruefe(nahe((1000 * v[1][1]) / v[1][0] / W, 1, 0.005), `${wo}: die Vergleichslinie zeigt ${((1000 * v[1][1]) / v[1][0]).toFixed(0)} W statt ${W} W`); }
    const hoch = await page.evaluate(() => [...document.querySelectorAll("#le-mount line[data-hoehe]")].map((e) => [Number(e.dataset.hoehe), Number(e.getAttribute("y1"))])), je = (hoch[0][1] - hoch[3][1]) / 9;
    const r = await rollen(page, "#le-mount"), fuss = (hoch[0][1] - (r.kopf[0].cy + 40)) / je;
    pruefe(nahe(fuss % 0.75, 0, 0.01) || nahe(fuss % 0.75, 0.75, 0.01), `${wo}: die Figur steht zwischen zwei Stufen (${fuss.toFixed(2)} m)`);
    pruefe(nahe(fuss, (9 * p) / 100, 0.38), `${wo}: die Figur steht auf ${fuss.toFixed(2)} m statt ${((9 * p) / 100).toFixed(2)} m`);
    const b = await textVon(page, "#le-bilanz"), tx = await textVon(page, "#le-text");
    enthaelt(b, `${de(E, 0)} J Leistung`, wo); pruefe((b.match(new RegExp(`${de(P, 0).replace(".", "\\.")} W`, "g")) || []).length === 2, `${wo}: beide Rechnungen sollen ${de(P, 0)} W ergeben — „${b}“`);
    enthaelt(b, `${de(9 / T, 3)} m/s`, wo); enthaelt(b, `${de(m * g0, 1)} N · `, wo);
    enthaelt(tx, P > 500 ? "nur für kurze Zeit" : P > 200 ? "Zügig gestiegen" : "Gemütlich gestiegen", wo);
    enthaelt(await textVon(page, "#le-p-anzeige"), `nach ${de(t, 1)} s`, wo);
  }
}

// ════════════════ 2. Wirkungsgrad: realer Flaschenzug ════════════════

// Die Zugkraft, bei der die tragenden Seilstücke zusammen gerade Last und lose Rollen halten: Rolle für Rolle.
function zug(n, last, e) {
  const halten = last + 20 * Math.floor(n / 2);
  const seile = (F) => { const l = []; let T = F; for (let i = 0; i < n; i++) { T *= e; l.push(T); } return l; };
  const F = halbiere((x) => seile(x).reduce((a, b) => a + b, 0) - halten, 0, 1e4);
  return { F, seile: seile(F), rollen: halten - last };
}
async function wirkungsgrad(page) {
  for (const [n, last, pct, h] of [[1, 400, 95, 1], [2, 300, 90, 2], [3, 1000, 95, 0.5], [4, 600, 100, 1.5], [5, 100, 98, 2], [6, 800, 90, 1.2], [6, 1000, 95, 0], [1, 700, 100, 2]]) {
    await stelle(page, "fz-n", n); await stelle(page, "fz-f", last); await waehle(page, "fz-e", pct); await stelle(page, "fz-h", h);
    const wo = `Flaschenzug n = ${n}, ${last} N, ${pct} %, ${h} m`, e = pct / 100, q = zug(n, last, e), s = n * h, auf = q.F * s, nutz = last * h, eta = last / (q.F * n), hub = q.rollen * h;
    const r = await rollen(page, "#fz-mount");
    pruefe(r.fest.length === Math.ceil(n / 2) && (r.lose || []).length === Math.floor(n / 2) && r.tragseil.length === n, `${wo}: gezeichnet sind ${r.fest.length} feste und ${(r.lose || []).length} lose Rollen, ${r.tragseil.length} Seilstücke`);
    pruefe(r.tragseil.every((x, i) => nahe(x["data-wert"], q.seile[i], 1e-6)) && nahe(r.zugkraft[0]["data-wert"], q.F, 1e-6) && nahe(r.zugkraft[0].y2 - r.zugkraft[0].y1, 14 + 0.09 * q.F, 0.03), `${wo}: die Seilkräfte sind ${r.tragseil.map((x) => x["data-wert"].toFixed(1)).join(", ")}, an der Hand ${r.zugkraft[0]["data-wert"]}`);
    // Seil und Rolle berühren sich: Jedes tragende Seilstück läuft im Abstand des Radius an einer losen oder festen Rolle vorbei.
    pruefe(r.tragseil.every((x) => [...r.fest, ...(r.lose || [])].some((k) => nahe(Math.abs(k.cx - x.x1), k.r, 0.02))), `${wo}: ein Seilstück läuft neben der Rolle vorbei`);
    pruefe(nahe(r.last[0].y, 312 - 60 * h, 0.03) && (r.lose || []).every((k) => nahe(k.cy, 276 - 60 * h, 0.03)) && nahe(r.seilweg[0]["data-wert"], s, 1e-9), `${wo}: Last oder lose Rollen stehen nicht ${h} m hoch`);
    const d = await lies(page, '#fz-mount [data-diagramm="eta"]'), w = welt(d);
    pruefe(r.eta.length === 6 && r.eta.every((x) => { const k = x["data-n"], y = zug(k, last, e); return nahe(w.X(x.cx), k, 0.01) && nahe(w.Y(x.cy), (100 * last) / (k * y.F), 0.05) && (x.r === 7) === (k === n); }), `${wo}: die Punkte im Diagramm stimmen nicht`);
    pruefeBalken(r, ["nutz", "rollen", "reibung"], [nutz, hub, Math.max(0, auf - nutz - hub)], 250 / (q.F * n * 2), wo);
    const b = await textVon(page, "#fz-bilanz"), t = await textVon(page, "#fz-text"), bt = await bildText(page, "#fz-mount");
    enthaelt(b, `${de(100 * eta, 1)} %`, wo); enthaelt(b, `${de(q.F, 1)} N · ${n} · ${de(h, 1)} m`, wo); enthaelt(b, `${de(auf, 0)} J; genutzt`, wo); enthaelt(b, `= ${de(nutz)} J Wirkungsgrad`, wo);
    if (n > 1) enthaelt(b, `${q.seile.map((x) => de(x, 1)).join(" + ")} ≈ ${de(last + q.rollen)} N = ${de(last)} N Last + ${q.rollen} N Rollen`, wo);
    for (const x of [`${de(q.F, 0)} N`, `s = ${de(s, 1)} m`, `aufgewendet: ${de(auf, 0)} J`, `Last gehoben: ${de(nutz, 0)} J`, `Rollen mitgehoben: ${de(hub, 0)} J`, `Reibung: ${de(Math.max(0, auf - nutz - hub), 0)} J`]) enthaelt(bt, x, wo);
    pruefe(eta <= 1 + 1e-9 && (n === 1 && pct === 100 ? nahe(eta, 1, 1e-9) : eta < 1), `${wo}: η = ${eta}`);
    enthaelt(t, pct === 100 ? (n === 1 ? "Eine solche Maschine gibt es nicht" : "Die losen Rollen werden mitgehoben") : n === 1 ? "spart aber keine Kraft" : `braucht die Hand nur noch ${de(q.F, 0)} N`, wo);
    if (n > 1 && pct < 100) pruefe(q.F < zug(1, last, e).F && eta < last / zug(1, last, e).F, `${wo}: Kraft und Wirkungsgrad sinken nicht beide`);
  }
}

// ════════════════ 3. Elektromotor ════════════════

// Modell der Seite: 12 V, 2 Ω, 0,2 A im Leerlauf, 10 N je Ampere. Strom aus der Zugkraft, Tempo aus der übrigen Spannung.
function motorwerte(F) {
  const I = halbiere((i) => 10 * (i - 0.2) - F, 0, 100), v = halbiere((x) => 10 * x + 2 * I - 12, 0, 10);
  return { I, v, zu: 12 * I, nutz: F * v, warm: 2 * I * I, reib: 0.2 * 10 * v };
}
async function motor(page) {
  for (const [F, h] of [[10, 1], [0, 1.5], [3, 0.5], [14, 1.25], [30, 1.5], [45, 0.75], [50, 1.5], [20, 0]]) {
    await stelle(page, "mo-f", F); await stelle(page, "mo-h", h);
    const wo = `Motor ${F} N, ${h} m`, q = motorwerte(F), t = h / q.v, zu = q.zu * t, eta = (100 * q.nutz) / q.zu, r = await rollen(page, "#mo-mount");
    pruefe(nahe(q.zu, q.nutz + q.warm + q.reib, 1e-9), `${wo}: eigene Bilanz geht nicht auf`);
    pruefe(nahe(r.strom[0]["data-wert"], q.I, 1e-9) && nahe(r.zeit[0]["data-wert"], t, 1e-9), `${wo}: die Geräte zeigen ${r.strom[0].text}, ${r.zeit[0].text}; soll ${q.I} A, ${t.toFixed(3)} s`);
    enthaelt(r.strom[0].text, `${de(q.I)} A`, wo); enthaelt(r.zeit[0].text, `${de(t)} s`, wo);
    const hoch = await page.evaluate(() => [...document.querySelectorAll("#mo-mount line[data-hoehe]")].map((e) => [Number(e.dataset.hoehe), Number(e.getAttribute("y1"))])), je = (hoch[0][1] - hoch[3][1]) / 1.5;
    pruefe(nahe((hoch[0][1] - r.last[0].y - r.last[0].height) / je, h, 0.003), `${wo}: die Last hängt nicht ${h} m hoch`);
    if (h) pruefeBalken(r, ["nutz", "waerme", "reibung"], [F * h, q.warm * t, q.reib * t], 250 / zu, wo);
    else pruefe(["nutz", "waerme", "reibung"].every((x) => r[x][0].width === 0), `${wo}: ohne Hub steht schon ein Balken da`);
    const d = await lies(page, '#mo-mount [data-diagramm="eta"]'), w = welt(d), kurve = pfad(d, w, "kurve"), [p] = pkt(d, w, "jetzt");
    pruefe(kurve.length > 100 && kurve.every(([x, y]) => { const m = motorwerte(x); return nahe(y, (100 * m.nutz) / m.zu, 0.35 + (x < 3 ? 1.2 : 0)); }), `${wo}: die Kurve weicht von der eigenen Rechnung ab`);
    pruefe(nahe(p[0], F, 0.05) && nahe(p[1], eta, 0.1), `${wo}: der Punkt steht bei ${p.map((x) => x.toFixed(2)).join(" / ")}`);
    const b = await textVon(page, "#mo-bilanz"), tx = await textVon(page, "#mo-text"), bt = await bildText(page, "#mo-mount");
    enthaelt(b, `12 V · ${de(q.I)} A · ${de(t)} s`, wo); enthaelt(b, `${de(zu, 1)} J genutzt`, wo); enthaelt(b, `${de(F * h, 1)} J Wirkungsgrad`, wo); enthaelt(b, `${de(eta, 0)} % Wärme`, wo); pruefe(b.trim().endsWith(`${de(q.warm * t, 1)} J`), `${wo}: Wärme in der Wicklung — „${b.slice(-60)}“`);
    for (const x of [`elektrisch zugeführt: ${de(zu, 1)} J`, `Last gehoben: ${de(F * h, 1)} J`, `Wärme in der Wicklung: ${de(q.warm * t, 1)} J`, `Reibung im Motor: ${de(q.reib * t, 1)} J`]) enthaelt(bt, x, wo);
    enthaelt(tx, F === 0 ? "Ohne Last dreht der Motor leer" : F < 6 ? "fast unbeschäftigt" : F <= 14 ? "am günstigsten" : F < 40 ? "Quadrat der Stromstärke" : "überlastet", wo);
  }
  // Die Aussagen des Achtung-Kastens: größte Leistung knapp unter 30 N bei η unter 50 %, bester Wirkungsgrad bei etwa 9 N.
  const alle = Array.from({ length: 501 }, (_, i) => i / 10), eta = (F) => motorwerte(F).nutz / motorwerte(F).zu, stark = alle.reduce((a, F) => (motorwerte(F).nutz > motorwerte(a).nutz ? F : a), 0), gut = alle.reduce((a, F) => (eta(F) > eta(a) ? F : a), 0);
  pruefe(stark > 28 && stark < 30 && eta(stark) < 0.5 && nahe(gut, 9, 0.8), `Motor: größte Leistung bei ${stark} N mit η = ${eta(stark).toFixed(2)}, bester Wirkungsgrad bei ${gut} N`);
  const k = await kasten(page, "sec-motor", "achtung-box");
  for (const x of ["knapp 30 N", "schon unter 50 % gesunken", "bei etwa 9 N"]) enthaelt(k, x, "Motor, Achtung-Kasten");
  // Der Text „am günstigsten“ gilt von 6 bis 14 N: Dort liegt η höchstens 5 Prozentpunkte unter dem Bestwert.
  pruefe([6, 10, 14].every((F) => eta(gut) - eta(F) < 0.05), "Motor: zwischen 6 und 14 N ist der Wirkungsgrad nicht überall nahe am besten");
}

// ════════════════ 4. Wirkungsgradketten ════════════════

const KETTE = { strom: [95, 90, 85, 95], wasserstoff: [95, 70, 80, 60, 85, 95], efuel: [70, 70, 95, 30, 95] };
async function kette(page) {
  for (const [art, k, d] of [["strom", 1, 0], ["strom", 3, 10], ["strom", 1, 20], ["wasserstoff", 4, 20], ["wasserstoff", 2, 15], ["efuel", 4, 12], ["efuel", 1, 0], ["efuel", 6, 7]]) {
    await waehle(page, "ke-w", art);
    const st = KETTE[art], kIst = await setzeRegler(page, "ke-k", k), dIst = await setzeRegler(page, "ke-d", d), wo = `Kette ${art}, Stufe ${k}, +${d}`;
    pruefe(kIst === Math.min(k, st.length) && dIst === Math.min(d, 100 - st[kIst - 1]), `${wo}: die Regler stehen auf ${kIst} und ${dIst}`);
    const neu = st.map((x, i) => x + (i === kIst - 1 ? dIst : 0)), folge = (l) => l.reduce((a, x) => [...a, a[a.length - 1] - (a[a.length - 1] * (100 - x)) / 100], [100]);
    const E = folge(neu), E0 = folge(st), ende = E[E.length - 1], r = await rollen(page, "#ke-mount");
    const grund = r.saeule[0].y + r.saeule[0].height;
    pruefe(r.saeule.length === st.length + 1 && r.saeule.every((s, i) => nahe(s["data-wert"], E[i], 1e-9) && nahe(s.height, 2 * E[i], 0.01) && nahe(s.y + s.height, grund, 0.02)), `${wo}: die Säulen zeigen ${r.saeule.map((s) => s["data-wert"].toFixed(1)).join(", ")}`);
    pruefe(r.verlust.length === st.length && r.verlust.every((s, i) => nahe(s["data-wert"], E[i] - E[i + 1], 1e-9) && nahe(s.height, 2 * (E[i] - E[i + 1]), 0.01) && nahe(s.y + s.height, r.saeule[i + 1].y, 0.02)), `${wo}: die Verluste liegen nicht auf den Säulen`);
    pruefe(dIst ? r.vorher.length === st.length && r.vorher.every((s, i) => nahe(s["data-wert"], E0[i + 1], 1e-9) && nahe(grund - s.y1, 2 * E0[i + 1], 0.02)) : !r.vorher, `${wo}: die gestrichelten Linien zeigen nicht die alten Werte`);
    const km = await page.evaluate(() => [...document.querySelectorAll("#ke-mount line[data-km]")].map((e) => [Number(e.dataset.km), Number(e.getAttribute("x1"))])), je = (km[6][1] - km[0][1]) / 600, weit = (ende / 15) * 100;
    pruefe(nahe((r.strecke[0].x2 - km[0][1]) / je, weit, 0.05) && nahe(r.strecke[0]["data-wert"], weit, 1e-6) && weit < 600, `${wo}: die Strecke endet bei ${((r.strecke[0].x2 - km[0][1]) / je).toFixed(0)} km statt ${weit.toFixed(0)} km`);
    const b = await textVon(page, "#ke-bilanz"), t = await textVon(page, "#ke-text"), bt = await bildText(page, "#ke-mount");
    enthaelt(b, `η = ${neu.map((x) => de(x / 100)).join(" · ")} ${nahe(ende, Math.round(ende * 10) / 10, 1e-9) ? "=" : "≈"} ${de(ende / 100, 3)}`, wo); enthaelt(b, `${de(ende, 1)} kWh an den Rädern`, wo); enthaelt(b, `≈ ${de(weit, 0)} km`, wo);
    if (dIst) enthaelt(b, `vorher ${de(E0[st.length], 1)} kWh; durch die Verbesserung um ${dIst} Prozentpunkte ${de(ende / E0[st.length])}-mal so viel`, wo);
    for (const x of neu) enthaelt(bt, `· ${x} %`, wo);
    enthaelt(bt, `${de(weit, 0)} km`, wo);
    // Welche Stufe lohnt sich am meisten? Jede einmal um einen Prozentpunkt verbessern.
    const gewinn = st.map((_, i) => folge(st.map((x, j) => x + (i === j ? 1 : 0))).pop()), beste = gewinn.indexOf(Math.max(...gewinn));
    pruefe(st[beste] === Math.min(...st), `${wo}: am meisten bringt nicht die schwächste Stufe`);
    enthaelt(t, dIst === 0 ? "Deshalb werden die Wirkungsgrade multipliziert" : kIst - 1 === beste ? "Du verbesserst die schwächste Stufe" : "Probiere denselben Gewinn bei der schwächsten Stufe", wo);
  }
}

// ════════════════ 5. Transport ════════════════

const NETZE = [20, 110, 220, 380];
async function transport(page) {
  for (const [i, P, l] of [[1, 100, 100], [3, 100, 100], [0, 10, 20], [0, 200, 200], [2, 150, 60], [0, 40, 80], [3, 200, 200], [0, 20, 50]]) {
    await stelle(page, "tr-u", i); await stelle(page, "tr-p", P); await stelle(page, "tr-l", l);
    const U = NETZE[i], R = l / 10, I = (P * 1e6) / (U * 1e3), abfall = R * I, PV = (abfall * I) / 1e6, geht = PV < P, wo = `Leitung ${U} kV, ${P} MW, ${l} km`;
    const r = await rollen(page, "#tr-mount"), e = r.band[0].z, rest = geht ? P - PV : 0;
    pruefe(nahe(r.strom[0]["data-wert"], I, 1e-6) && r.strom[0].text === `${U} kV, ${de(I, 0)} A`, `${wo}: an der Leitung steht „${r.strom[0].text}“`);
    // Band: links 60 Bildpunkte für P, rechts der Rest; das rote Dreieck darunter ist der Verlust.
    pruefe(nahe(e[15] - e[1], 60, 0.02) && nahe(e[9] - e[7], (60 * rest) / P, 0.03) && nahe(r.band[0]["data-wert"], rest, 1e-9), `${wo}: rechts kommen ${(((e[9] - e[7]) * P) / 60).toFixed(2)} MW an, soll ${rest.toFixed(2)}`);
    const v = r.verlust[0].z; pruefe(nahe(v[5] - v[3], 60 - (60 * rest) / P, 0.03) && nahe(v[3], e[9], 0.02), `${wo}: der Verlust liegt nicht unter dem Band`);
    const d = await lies(page, '#tr-mount [data-diagramm="verlust"]'), w = welt(d), kurve = pfad(d, w, "kurve"), ant = (u) => { const j = (P * 1e6) / (u * 1e3); return (100 * R * j * j) / (P * 1e6); };
    pruefe(kurve.length > 100 && kurve.every(([u, y]) => nahe(y, ant(u), 0.25 + 0.02 * ant(u))) && nahe(kurve[kurve.length - 1][0], 400, 0.2) && kurve[0][1] <= 50.2, `${wo}: die Verlustkurve weicht ab`);
    const da = NETZE.filter((u) => ant(u) <= 50);
    pruefe((r.punkt || []).length === da.length && da.every((u, j) => { const q = r.punkt[j]; return q["data-u"] === u && nahe(w.X(q.cx), u, 0.2) && nahe(w.Y(q.cy), ant(u), 0.1) && (q.r === 7) === (u === U); }), `${wo}: die Punkte im Diagramm stimmen nicht`);
    const b = await textVon(page, "#tr-bilanz"), t = await textVon(page, "#tr-text"), bt = await bildText(page, "#tr-mount");
    enthaelt(b, `${de(P * 1e6)} W : ${de(U * 1000)} V`, wo); enthaelt(b, `${de(I, 1)} A Verlust`, wo); enthaelt(b, `${de(R)} Ω · (${de(I, 1)} A)²`, wo); enthaelt(b, `${de(PV, 3)} MW`, wo);
    enthaelt(b, geht ? `Das sind ${de((100 * PV) / P, 1)} % der ${P} MW` : "kann so viel bei", wo);
    enthaelt(bt, geht ? `Wärme an die Luft: ${de(PV, PV < 1 ? 2 : 1)} MW` : "So geht es nicht", wo); enthaelt(bt, geht ? `${de(P - PV, 1)} MW` : "nichts", wo);
    if (!geht) enthaelt(t, "Erhöhe die Spannung oder übertrage weniger", wo); else pruefe(!t.includes("zu groß"), `${wo}: der Text sagt „${t}“`);
    pruefe(t.length > 40, `${wo}: kein Text`);
  }
}

// ════════════════ 6. Energie von der Sonne (optional) ════════════════

const JE_HEKTAR = { raps: 33000, gas: 66000, solar: 4000000 };
async function sonne(page) {
  for (const km of [5000, 15000, 30000, 22000]) {
    await stelle(page, "so-k", km);
    const wo = `Sonne ${km} km`, r = await rollen(page, "#so-mount"), b = await textVon(page, "#so-bilanz"), t = await textVon(page, "#so-text"), A = {};
    for (const [q, s] of Object.entries(JE_HEKTAR)) {
      A[q] = halbiere((a) => (a / 1e4) * s - km, 0, 1e6);
      const e = r[q][0];
      pruefe(nahe(e["data-wert"] / A[q], 1, 1e-6) && nahe(e.width, e.height, 1e-9) && nahe((e.width * e.height) / 4 / A[q], 1, 0.004), `${wo}: ${q} ist ${((e.width * e.height) / 4).toFixed(1)} m² groß statt ${A[q].toFixed(1)} m²`);
      enthaelt(b, `${de(A[q], A[q] < 100 ? 1 : 0)} m²`, wo);
    }
    const x = r.haus[0].z.filter((_, i) => i % 2 === 0); pruefe(nahe(Math.max(...x) - Math.min(...x), 20, 0.01), `${wo}: das Haus ist nicht 10 m breit`);
    pruefe(r.raps[0].x + r.raps[0].width < r.gas[0].x && r.gas[0].x + r.gas[0].width < r.solar[0].x, `${wo}: die Flächen überdecken sich`);
    enthaelt(t, `${de(A.raps / A.solar, 0)}-mal weniger Fläche`, wo);
  }
}

// ════════════════ Beispiele und Kästen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-leistung"); const v = 25 / 3.6, P = 18 * v;
  for (const x of [`≈ ${de(v)} m/s`, `≈ ${de(P, 0)} W`, `= ${de(P * 3600)} J = ${de((P * 3600) / 3.6e6, 3)} kWh`]) enthaelt(k, x, "Beispiel Rad");
  k = await kasten(page, "sec-leistung", "achtung-box"); for (const x of [`${de(900 * 10)} J`, `${de(100 * 15 * 60)} J`, "das Zehnfache"]) enthaelt(k, x, "Achtung Leistung");
  k = await kasten(page, "sec-wirkungsgrad"); for (const x of ["= 400 J", `= ${140 * 4} J`, `≈ ${de(400 / 560)} = ${de((100 * 400) / 560, 0)} %`, `hätten ${400 / 4} N gereicht`]) enthaelt(k, x, "Beispiel Rampe");
  k = await kasten(page, "sec-motor"); const zu = 18 * 1.2 * 4, nu = 3 * g0 * 1.5; for (const x of [`= ${de(zu, 1)} J`, `≈ ${de(nu, 1)} J`, `≈ ${de(nu / zu)} = ${de((100 * nu) / zu, 0)} %`]) enthaelt(k, x, "Beispiel Akkuschrauber");
  k = await kasten(page, "sec-kette"); const a = 0.4 * 0.95 * 0.05, b = 0.4 * 0.95 * 0.4; for (const x of [`= ${de(a, 3)} = ${de(100 * a, 1)} %`, `= ${de(b, 3)} = ${de(100 * b, 1)} %`, "das Achtfache", "nur ein Achtel mehr"]) enthaelt(k, x, "Beispiel Lampen");
  pruefe(nahe(b / a, 8, 1e-9) && nahe(0.45 / 0.4, 1 + 1 / 8, 1e-9), "Beispiel Lampen: Achtfache oder ein Achtel stimmt nicht");
  k = await kasten(page, "sec-transport"); const I = [110, 380].map((U) => 1e8 / (U * 1000)), V = I.map((i) => (10 * i * i) / 1e6);
  for (const x of ["= 10 Ω", `≈ ${de(I[0], 0)} A`, `≈ ${de(V[0], 1)} MW, also ${de(V[0], 1)} %`, `I ≈ ${de(I[1], 0)} A`, `≈ ${de(V[1])} MW, also ${de(V[1], 1)} %`]) enthaelt(k, x, "Beispiel Leitung");
  k = await kasten(page, "sec-sonne"); const ra = (33000 / 100) * 60, so = (4e6 / 100) * 20; for (const x of [`= ${de(ra)} kWh`, `${de((100 * ra) / 1e7, 1)} %`, `= ${de(so)} kWh`, `${de((100 * so) / 1e7, 0)} %`]) enthaelt(k, x, "Beispiel Sonnenlicht");
}

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-leistung": (o) => /^Beide haben gleich viel Energie übertragen, Michael mit doppelter Leistung/.test(o),
    "quiz-wirkungsgrad": (o) => { const a = zug(2, 600, 0.95), b = zug(6, 600, 0.95); return b.F < a.F && b.F * 6 > a.F * 2 && o === "Die Hand braucht weniger Kraft, aber insgesamt mehr Energie."; },
    "quiz-motor": (o) => /auch fast ohne Last Energie für die eigene Reibung/.test(o),
    "quiz-kette": (o) => { const a = 100 * 0.4, b = 90 * 0.5; return o === (b > a ? "Bei der mit 40 %." : "Bei der mit 90 %, denn dann ist sie vollkommen."); },
    "quiz-transport": (o) => o === `Er sinkt auf ein ${{ 10: "Zehntel", 100: "Hundertstel" }[Math.round(1 / (0.1 * 0.1))]}.`,
    "quiz-sonne": (o) => /^Pflanzen speichern nur einen sehr kleinen Teil/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 180, 101, 33, 44, 251, 136, 292, 33, 78, 267, 141, 306.
const SCHRANKE = [14, 13, 9, 10, 15, 13, 15, 9, 12, 15, 13, 15];
// Zwei Teile, damit sie beim Entwickeln gleichzeitig laufen können: Aufgaben 1–6 und 7–12.
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Treppe", (f) => {
      const m = f.match(/(\d+) kg\) steigt in ([\d,]+) s eine Treppe hinauf, (\d+) m hoch/);
      if (!m) return null;
      const [M, t, h] = m.slice(1).map(z), P = M * g0 * (h / t);
      return { richtig: P, toleranz: 1e-6, falsch: [[P * t, "die Energie in Joule"], [P / g0, "Der Ortsfaktor fehlt"], [P * t * t, "Teilen, nicht malnehmen"], [1 / P, "Umgekehrt"]] };
    }],
    ["E2 Wirkungsgrad", (f) => {
      const m = f.match(/nimmt ([\d.]+) J .*?(?:überträgt|kommen|bekommt|als Licht) ([\d.]+) J/);
      if (!m) return null;
      const [auf, nutz] = m.slice(1).map(z), eta = halbiere((x) => (auf * x) / 100 - nutz, 0, 200);
      return { richtig: eta, toleranz: 1e-6, falsch: [[eta / 100, "als Zahl"], [(100 * (auf - nutz)) / auf, "nicht genutzt wird."], [(100 * auf) / nutz, "Mehr als 100 % ist unmöglich"], [auf - nutz, "in Joule"]] };
    }],
    ["E3 Zwei Stufen", (f) => {
      const m = f.match(/einen Wirkungsgrad von (\d+) %, .+? einen von (\d+) %/);
      if (!m) return null;
      const [a, b] = m.slice(1).map(z), x = a - (a * (100 - b)) / 100;
      return { richtig: x, toleranz: 1e-6, falsch: [[(a + b) / 2, "Mittelwert"], [a + b - 100, "nicht zusammenzählen"], [a * b, "80 % = 0,8"], [x / 100, "als Zahl"]] };
    }],
    ["M1 Tempo halten", (f) => {
      const m = f.match(/gleichmäßig mit (\d+) km\/h\. Luft und Reifen bremsen zusammen mit ([\d.]+) N/);
      if (!m) return null;
      const [v, F] = m.slice(1).map(z), P = (F * v * 1000) / 3600;
      return { richtig: P, toleranz: 1e-6, falsch: [[F * v, "erst um"], [P * 12.96, "wird geteilt"], [(F * 3.6) / v, "Malnehmen, nicht teilen"], [P * g0, "gehören nicht hierher"]] };
    }],
    ["M2 Flaschenzug", (f) => {
      const m = f.match(/mit (\d+) tragenden Seilstücken hebt eine Last mit ([\d.]+) N um ([\d,]+) m\. Der Kraftmesser am Zugseil zeigt (\d+) N/);
      if (!m) return null;
      const [n, L, h, F] = m.slice(1).map(z), x = (100 * (L * h)) / (F * (n * h));
      // Der angezeigte Wert gehört zu einem echten Flaschenzug: 90 oder 95 % je Rolle, auf 5 N abgelesen. Eine Grenze für η taugt hier
      // nicht — bei 200 N Last und sechs Seilstücken wiegen die mitgehobenen Rollen 60 N, und η liegt wirklich bei 55,6 %.
      pruefe([0.9, 0.95].some((e) => Math.abs(zug(n, L, e).F - F) <= 2.5 + 1e-6), `M2: ${F} N für ${L} N an ${n} Seilstücken`);
      return { richtig: x, toleranz: 1e-6, falsch: [[n * x, "n-mal so lang"], [1e4 / x, "Umgekehrt"], [100 - x, "nicht genutzt wird"], [x / 100, "als Zahl"]] };
    }],
    ["M3 Motor im Test", (f) => {
      const m = f.match(/hebt ([\d,.]+) kg in (\d+) s um ([\d,]+) m\. Die Messgeräte zeigen dabei ([\d,]+) V und ([\d,]+) A/);
      if (!m) return null;
      const [M, t, h, U, I] = m.slice(1).map(z), x = (100 * ((M * g0 * h) / t)) / (U * I);
      return { richtig: x, toleranz: 1e-6, falsch: [[x / g0, "Der Ortsfaktor fehlt"], [x * t, "fehlt die Zeit"], [1e4 / x, "Umgekehrt"], [x / 100, "als Zahl"], [100 - x, "nicht genutzt wird"]] };
    }],
    ["S1 Aufgenommene Leistung", (f) => {
      const m = f.match(/ ([\d.]+) kg in (\d+) s um ([\d,]+) m\. Der Wirkungsgrad mit Motor und Getriebe ist (\d+) %/);
      if (!m) return null;
      const [M, t, h, eta] = m.slice(1).map(z), Pn = (M * g0 * h) / t, P = halbiere((x) => (x * eta) / 100 - Pn, 0, 1e6), I = P / 230;
      return { felder: [P, I], toleranz: 1e-6, falschFelder: [[0, Pn, "die genutzte Leistung"], [0, (Pn * eta) / 100, "Teilen, nicht malnehmen"], [0, P * t, "eine Energie in Joule"], [0, P / g0, "Der Ortsfaktor fehlt"], [1, Pn / 230, "nicht mit der genutzten"], [1, 1 / I, "Umgekehrt"], [1, P * 230, "Teilen, nicht malnehmen"]] };
    }],
    ["S2 Zwei Verbesserungen", (f) => {
      const m = f.match(/hat drei Stufen: (.+?)\. Das Geld reicht, um eine Stufe um (\d+) Prozentpunkte zu verbessern: entweder „(.+?)“ oder „(.+?)“/);
      if (!m) return null;
      const st = m[1].split(", ").map((x) => { const q = x.match(/^(.+) (\d+) %$/); return [q[1], z(q[2])]; }), d = z(m[2]);
      const rechne = (name, plus = 0, mal = 1) => st.reduce((a, [n, e]) => (a * (n === name ? e * mal + plus : e)) / 100, 100);
      const alt = rechne(""), a = rechne(m[3], d), b = rechne(m[4], d), stufe = (n) => st.find((q) => q[0] === n)[1];
      const je = (i, name, andere) => [[i, alt, "vor der Verbesserung"], [i, alt + d, "nicht um dieselben Prozentpunkte"], [i, rechne(name, 0, 1 + d / 100), `Aus ${stufe(name)} % werden ${stufe(name) + d} %`], [i, andere, "für die andere Verbesserung"]];
      return { felder: [a, b], toleranz: 1e-6, falschFelder: [...je(0, m[3], b), ...je(1, m[4], a)] };
    }],
    ["S3 Verlust der Leitung", (f) => {
      const m = f.match(/liefert (\d+) MW über eine (\d+) km lange Leitung mit (\d+) kV\. Sie hat hin und zurück zusammen den Widerstand ([\d,]+) Ω/);
      if (!m) return null;
      const [P, km, U, R] = m.slice(1).map(z);
      if (!nahe(R, km / 10, 1e-9)) return null;
      const I = (P * 1e6) / (U * 1e3), V = (R * I * I) / 1e6;
      return { felder: [I, V], toleranz: 1e-9, falschFelder: [[0, I / 1000, "Achte auf die Vorsätze"], [0, 1 / I, "Umgekehrt"], [0, P * U, "Teilen, nicht malnehmen"], [1, V / I, "im Quadrat"], [1, V * 1e6, "Das sind Watt"], [1, (U * U) / R, "passt hier nicht"], [1, V * 1000, "Das sind Kilowatt"]] };
    }],
    ["K1 Zugkraft", (f) => {
      const m = f.match(/\(([\d.]+) N\) um ([\d,]+) m\. Er hat (\d+) tragende Seilstücke und einen Wirkungsgrad von (\d+) %/);
      if (!m) return null;
      const [L, h, n, eta] = m.slice(1).map(z), E = halbiere((x) => (x * eta) / 100 - L * h, 0, 1e6), F = E / (n * h);
      pruefe(F < 560, `K1: ${F.toFixed(0)} N kann niemand ziehen`);
      return { felder: [F, E], toleranz: 1e-6, falschFelder: [[0, L / n, "ohne Reibung"], [0, ((L / n) * eta) / 100, "nicht weniger"], [0, F * n, "teilen sich die Last"], [1, L * h, "die genutzte Energie"], [1, (L * h * eta) / 100, "mehr als genutzt"], [1, E / n, "Der Seilweg ist n · h"]] };
    }],
    ["K2 Wasserkraftwerk", (f) => {
      const m = f.match(/In jeder Sekunde fließen ([\d.]+) kg Wasser (\d+) m hinab\. Die Turbine hat einen Wirkungsgrad von (\d+) %, der Generator einen von (\d+) %/);
      if (!m) return null;
      const [M, h, a, b] = m.slice(1).map(z), P0 = (M * g0 * h) / 1000, nachT = P0 - (P0 * (100 - a)) / 100, P = nachT - (nachT * (100 - b)) / 100, E = (P * 1000 * 86400) / 3.6e6;
      return { felder: [P, E], toleranz: 1e-6, falschFelder: [[0, P0, "des fallenden Wassers"], [0, nachT, "Der Generator fehlt noch"], [0, 1000 * P, "Das sind Watt"], [0, P / g0, "Der Ortsfaktor fehlt"], [0, (P0 * (a + b)) / 200, "Mittelwert"], [1, P / 24, "Malnehmen, nicht teilen"], [1, P * 86400, "gibt Kilojoule"], [1, P, "Das ist die Leistung"]] };
    }],
    ["K3 Nötige Spannung", (f) => {
      const m = f.match(/braucht (\d+) MW aus einem Windpark in (\d+) km Entfernung\. Die Leitung hat hin und zurück zusammen ([\d,]+) Ω\. Höchstens (\d+) % der Leistung/);
      if (!m) return null;
      const [P, km, R, p] = m.slice(1).map(z);
      if (!nahe(R, km / 10, 1e-9)) return null;
      const W = P * 1e6, I = halbiere((x) => R * x * x - (W * p) / 100, 0, 1e6), U = W / I / 1000;
      return { felder: [I, U], toleranz: 1e-9, falschFelder: [[0, I * I, "Das ist I²"], [0, I * Math.sqrt(100 / p), "nicht die ganze"], [0, I * R, "folgt I² ="], [0, I / 1000, "erst in Watt um"], [1, 1000 * U, "Das sind Volt"], [1, (I * R) / 1000, "an der Leitung selbst abfällt"], [1, 1 / U, "Umgekehrt"]] };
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
    seite: SEITE, abschnitte: ["sec-leistung", "sec-wirkungsgrad", "sec-motor", "sec-kette", "sec-transport", "sec-sonne"], ziele: 6, brot: "2. Effizienz",
    klasse: 10, einheit: "energiebilanzen", einheitKarte: "3. Energiebilanzen und Wirkungsgrade", praefix: "eb",
    karten: [["physik/klasse-10/energiebilanzen/index.html", "effizienz.html", "2. Effizienz"]],
    optional: ["sec-sonne"], optionalKaesten: ["Stabhochsprung", "Energie von der Sonne"],
    nurOptional: /[Ss]tabhoch|Raps|Biomethan|Hektar|Stirling|Supraleiter|Halbleiter/,
    formeln: ["P = F · v", "R · I²", "Flaschenzug", "Elektromotor", "Wirkungsgradketten", "Transport elektrischer Energie"],
    groessen: [["ΔE", /dieselbe Lageenergie ΔE = m · g · h/], ["Δt", /Der Unterschied ist die Zeit Δt/], ["P", /Die Leistung P sagt/], ["PS", /1 PS \(Pferdestärke\)/], ["n", /Ist n die Zahl der tragenden Seilstücke/], ["s", /1 W = 1 J\/s/], ["η", /Der Wirkungsgrad η \(eta\)/], ["E-Fuel", /einen flüssigen Kraftstoff her \(E-Fuel\)/], ["MW", /1 MW = 1\.000\.000 W/], ["kV", /1 kV = 1000 V/], ["PV", /Mit PV ist die Verlustleistung gemeint/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Carnot|Blindleistung|Sinus|[Kk]osinus|[Ll]ogarithm|[Ii]ntegral|Ableitung|[Ee]xponential|[Hh]yperbel|Sensor/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["leistung", leistung], ["wirkungsgrad", wirkungsgrad], ["motor", motor], ["kette", kette], ["transport", transport], ["sonne", sonne], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".eb-kurve, .eb-achse, .eb-hilfe, .eb-energielinie, .eb-pfeil, .eb-seil, .eb-boden, .eb-leitung, .eb-mensch, .eb-rolle", async (page) => {
  await setzeRegler(page, "ke-k", 3); await setzeRegler(page, "ke-d", 10);
});
