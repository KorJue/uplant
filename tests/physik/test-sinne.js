// Fachliche Prüfung: Physik, Klasse 10, Sensoren im Alltag, Thema 1 „Erweiterung der menschlichen Sinne“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. SINNE: Die Balken werden über die Zehnerstriche der Leiter zurück in Hertz gelesen und gegen eigene Hörbereiche gehalten.
//   2. KETTE: Stationen, Farben und Pfeile wachsen Schritt für Schritt mit, beim Gerät wie beim Körper.
//   3. HEISSLEITER: Die Kennlinie entsteht hier schrittweise aus der Änderung je Grad (Runge-Kutta), nicht aus der fertigen Formel.
//   4. SPANNUNGSTEILER: Der Strom wird durch Halbieren gesucht, bis sich beide Teilspannungen zu 5 V ergänzen.
//   5. SCHWELLE: Ein eigener Ablauf Minute für Minute sagt, wann die Lampe brennt.
//   6. WANDLER: Stufennummer durch Abzählen, Bitmuster durch fortgesetztes Halbieren, mittlerer Abstand der Treppe aus dem Bild.
//   7. DEHNUNG (optional): Maße des gezeichneten Streifens, gleiches Volumen.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/sensoren/sinne.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 400)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
const r2 = (x) => Math.round(x * 100) / 100;
function halbiere(f, u, o) { for (let i = 0; i < 90; i++) { const m = (u + o) / 2; if (f(m) > 0) o = m; else u = m; } return (u + o) / 2; }

// Heißleiter: 10 kΩ bei 25 °C, und je Kelvin ändert sich R um −3950 · R : T². Von 25 °C aus in kleinen Schritten.
const NTC = (() => {
  const f = (T, R) => (-3950 * R) / (T * T), n = 200, geh = (richtung) => {
    const o = [10]; let T = 298.15, R = 10; const h = richtung / n;
    for (let i = 0; i < (richtung > 0 ? 75 : 25) * n; i++) { const a = f(T, R), b = f(T + h / 2, R + (h * a) / 2), c = f(T + h / 2, R + (h * b) / 2), d = f(T + h, R + h * c); R += (h * (a + 2 * b + 2 * c + d)) / 6; T += h; o.push(R); }
    return o;
  };
  const auf = geh(1), ab = geh(-1);
  return (t) => { const i = Math.round((t - 25) * n); return i >= 0 ? auf[i] : ab[-i]; };
})();
const platin = (t) => (1000 + 3.85 * t) / 1000;
// Spannung am zweiten von zwei Widerständen in Reihe an U: Der Strom ist der, bei dem beide Teilspannungen zusammen U ergeben.
const reihe = (a, b, U = 5) => { const I = halbiere((i) => i * a + i * b - U, 0, U / Math.min(a, b)); return { I, ua: I * a, ub: I * b }; };

// ════════════════ 1. Sinne und Sensoren ════════════════

const BEREICH = { elefant: ["Elefant", 16, 12e3], mensch: ["Mensch", 20, 2e4], hund: ["Hund", 67, 45e3], fledermaus: ["Fledermaus", 2e3, 11e4], sensor: ["Ultraschallsensor", 4e4, 6e4] };
async function sinne(page) {
  for (let i = 0; i < 18; i++) {
    await stelle(page, "si-f", i);
    const f = [1, 2, 5][i % 3] * 10 ** Math.floor(i / 3), wo = `Sinne ${f} Hz`, r = await rollen(page, "#si-mount");
    const dek = await page.evaluate(() => [...document.querySelectorAll("#si-mount line[data-dekade]")].map((e) => [Number(e.dataset.dekade), Number(e.getAttribute("x1"))]));
    pruefe(dek.length === 7 && dek.every(([w, x], k) => w === 10 ** k && nahe(x - dek[0][1], k * (dek[1][1] - dek[0][1]), 0.01)), `${wo}: die Zehnerstriche liegen nicht gleich weit auseinander`);
    const H = (x) => 10 ** ((x - dek[0][1]) / (dek[1][1] - dek[0][1]));
    for (const [q, [name, von, bis]] of Object.entries(BEREICH)) {
      const e = r[q][0]; pruefe(nahe(H(e.x) / von, 1, 2e-3) && nahe(H(e.x + e.width) / bis, 1, 2e-3), `${wo}: ${name} reicht im Bild von ${H(e.x).toFixed(0)} bis ${H(e.x + e.width).toFixed(0)} Hz`);
      pruefe(e.klasse.includes("blass") === !(f >= von && f <= bis), `${wo}: ${name} ist falsch hervorgehoben`);
    }
    pruefe(nahe(H(r.frequenz[0].x1) / f, 1, 2e-3), `${wo}: der Zeiger steht bei ${H(r.frequenz[0].x1).toFixed(1)} Hz`);
    const grenzen = await page.evaluate(() => [...document.querySelectorAll("#si-mount line[data-grenze]")].map((e) => Number(e.getAttribute("x1"))));
    pruefe(nahe(H(grenzen[0]), 20, 0.1) && nahe(H(grenzen[1]) / 2e4, 1, 2e-3), `${wo}: die Grenzen des Gehörs stehen falsch`);
    const b = await textVon(page, "#si-bilanz"), t = await textVon(page, "#si-text"), wer = Object.values(BEREICH).filter(([, a, c]) => f >= a && f <= c).map((x) => x[0]);
    pruefe(b.endsWith(`Wahrnehmen können das: ${wer.length ? wer.join(", ") : "keiner von ihnen"}`), `${wo}: wahrnehmen sollen es ${wer.join(", ") || "keiner"} — „${b}“`);
    const T = (b.match(/Hz = ([\d.,]+) (s|ms|µs) Wahr/) || []).slice(1); pruefe(T.length === 2 && nahe(z(T[0]) * { s: 1, ms: 1e-3, µs: 1e-6 }[T[1]] * f, 1, 1e-9), `${wo}: T = ${T.join(" ")}`);
    enthaelt(t, f < 20 ? "Infraschall" : f <= 2e4 ? "Hörbereich des Menschen" : "Für dich ist es still", wo);
    pruefe(t.includes("Der Sensor am Auto") === (f >= 4e4 && f <= 6e4), `${wo}: der Satz zum Sensor am Auto passt nicht`);
  }
}

// ════════════════ 2. Signalkette ════════════════

const STATION = ["Umwelt", "Sensor", "Übertragung", "Verarbeitung", "Ausgabe"];
async function kette(page) {
  const orte = { fieber: [/Temperatur/, /Widerstand/, /Spannung/, /Zahl/, /Ziffern/], licht: [/Helligkeit/, /Fotowiderstand/, /Spannung/, /Ja oder Nein/, /Licht der Lampe/], parken: [/Ultraschall/, /Membran/, /Spannung/, /Abstand/, /Töne/], anruf: [/Schwingungen der Luft/, /Membran/, /Funkwellen/, /verstärkten Spannung/, /wieder in Schwingungen/] };
  for (const g of Object.keys(orte)) for (let s = 1; s <= 5; s++) {
    await waehle(page, "sk-g", g); await stelle(page, "sk-s", s);
    const wo = `Kette ${g}, Station ${s}`, r = await rollen(page, "#sk-mount"), b = await textVon(page, "#sk-bilanz");
    for (const q of ["geraet", "koerper"]) {
      pruefe(r[q].length === 5 && r[q].every((e, i) => e["data-station"] === i + 1 && e["data-da"] === (i < s ? 1 : 0) && /orange|violett|blau|gruen/.test(e.klasse) === i < s && e.klasse.includes("aktiv") === (i === s - 1)), `${wo}: die Kästen (${q}) zeigen nicht ${s} Stationen`);
      pruefe(r[`pfeil-${q}`].length === 4 && r[`pfeil-${q}`].every((e, i) => e["data-da"] === (i < s - 1 ? 1 : 0) && e.z[0] >= r[q][i].x + r[q][i].width && e.z[2] <= r[q][i + 1].x), `${wo}: die Pfeile (${q}) liegen nicht in den Lücken`);
    }
    pruefe(r.geraet.every((e, i) => e.x === r.koerper[i].x && e.klasse === r.koerper[i].klasse), `${wo}: Gerät und Körper laufen nicht gleich`);
    enthaelt(b, `Station ${s} von 5: ${STATION[s - 1]}`, wo); pruefe(orte[g][s - 1].test(b.match(/Die Information steckt (.+?)\. /)?.[1] || ""), `${wo}: „${b}“`);
    enthaelt(b, s === 1 ? "Noch ist nichts gewandelt" : STATION.slice(0, s).join(" → "), wo);
    enthaelt(await textVon(page, "#sk-text"), ["physikalischen Größe", "Hier geschieht die Wandlung", "weiterleiten", "wird entschieden", "Aktor"][s - 1], wo);
  }
}

// ════════════════ 3. Heißleiter ════════════════

async function heissleiter(page) {
  for (const s of ["ntc", "platin"]) for (const t of [0, 7, 20, 30, 45, 69, 70, 88, 100]) {
    await waehle(page, "he-s", s); await stelle(page, "he-t", t);
    const wo = `Heißleiter ${s}, ${t} °C`, f = s === "ntc" ? NTC : platin, st = s === "ntc" ? 2 : 3, r = await rollen(page, "#he-mount"), d = await lies(page, '#he-mount [data-diagramm="kennlinie"]'), w = welt(d);
    const k1 = pfad(d, w, "ntc"), k2 = pfad(d, w, "platin"), [p] = pkt(d, w, "jetzt"), a = pfad(d, w, "ablesen");
    pruefe(k1.length > 100 && k1.every(([x, y]) => nahe(y, NTC(Math.max(0, Math.min(100, Math.round(x * 200) / 200))), 0.06)) && k2.every(([x, y]) => nahe(y, platin(x), 0.04)), `${wo}: eine Kennlinie ist falsch gezeichnet`);
    pruefe(nahe(p[0], t, 0.05) && nahe(p[1], f(t), 0.05) && nahe(a[0][1], f(t), 0.05) && nahe(a[2][0], t, 0.05), `${wo}: der Punkt steht bei ${p.map((x) => x.toFixed(2)).join(" / ")}`);
    pruefe(r[s][0].klasse.includes("violett") && r[s === "ntc" ? "platin" : "ntc"][0].klasse.includes("blass"), `${wo}: die falsche Kennlinie ist hervorgehoben`);
    pruefe(nahe(r.ohm[0]["data-wert"], f(t), 1e-6) && r.ohm[0].text === `${de(f(t), st)} kΩ`, `${wo}: das Ohmmeter zeigt ${r.ohm[0].text}`);
    const grad = await page.evaluate(() => [...document.querySelectorAll("#he-mount line[data-grad]")].map((e) => [Number(e.dataset.grad), Number(e.getAttribute("y1"))])), T = r.thermometer[0];
    pruefe(nahe(((grad[0][1] - T.y) / (grad[0][1] - grad[2][1])) * 100, t, 0.02), `${wo}: das Thermometer steht falsch`);
    const u = Math.min(t, 99), D = f(u + 1) - f(u), b = await textVon(page, "#he-bilanz");
    enthaelt(b, `R ${nahe(f(t), Math.round(f(t) * 10 ** st) / 10 ** st, 1e-9) ? "=" : "≈"} ${de(f(t), st)} kΩ`, wo);
    enthaelt(b, `Von ${u} °C auf ${u + 1} °C: ${de(f(u), 3)} kΩ → ${de(f(u + 1), 3)} kΩ, also ${D < 0 ? "−" : "+"}${s === "platin" ? "3,85" : de(Math.abs(D) * 1000, 1)} Ω`, wo); enthaelt(b, `${de((100 * D) / f(u), 1)} % je Grad`, wo);
    const x = await textVon(page, "#he-text"); enthaelt(x, s === "platin" ? "nur 0,3 bis 0,4 % je Grad" : t < 30 ? "sitzen fast alle Elektronen fest" : t < 70 ? "Je wärmer, desto mehr Elektronen" : "Jetzt leitet der Heißleiter gut", wo);
  }
  // „0,3 bis 0,4 %“ und „mehrere Prozent je Grad“ gelten über den ganzen Messbereich.
  const pr = (f) => Array.from({ length: 100 }, (_, i) => Math.abs((100 * (f(i + 1) - f(i))) / f(i)));
  pruefe(pr(platin).every((q) => q > 0.25 && q < 0.45) && pr(NTC).every((q) => q > 2.5), "Heißleiter: die Aussagen über Prozent je Grad stimmen nicht");
  const tab = await page.evaluate(() => [...document.querySelectorAll("#he-tabelle tr")].map((tr) => [...tr.querySelectorAll("td")].map((c) => c.textContent)));
  pruefe(tab[0].length === 9 && tab[0].every((t, i) => tab[1][i] === NTC(z(t)).toFixed(1).replace(".", ",")), `Heißleiter: die Tabelle zeigt ${tab[1].join(", ")}`);
}

// ════════════════ 4. Spannungsteiler ════════════════

const FEST = [1, 2, 5, 10, 20, 50];
const ua = (t, rf) => reihe(NTC(t), rf).ub, spanne = (rf) => ua(40, rf) - ua(20, rf);
async function teiler(page) {
  const beste = FEST.reduce((m, q) => (spanne(q) > spanne(m) ? q : m), 1);
  for (const [t, i] of [[20, 3], [30, 3], [0, 0], [100, 0], [0, 5], [100, 5], [45, 2], [63, 4], [85, 1]]) {
    await stelle(page, "te-t", t); await stelle(page, "te-r", i);
    const rf = FEST[i], rs = r2(NTC(t)), q = reihe(rs, rf), wo = `Spannungsteiler ${t} °C, ${rf} kΩ`, r = await rollen(page, "#te-mount");
    const us = r.us[0], uA = r.ua[0], V = us.height + uA.height;
    pruefe(nahe(us.y + us.height, uA.y, 0.02) && nahe((5 * us.height) / V, q.ua, 1e-3) && nahe((5 * uA.height) / V, q.ub, 1e-3) && nahe(us["data-wert"], q.ua, 1e-9), `${wo}: die 5 V sind als ${((5 * us.height) / V).toFixed(3)} und ${((5 * uA.height) / V).toFixed(3)} V geteilt`);
    const d = await lies(page, '#te-mount [data-diagramm="signal"]'), w = welt(d), k = pfad(d, w, "kurve"), [p] = pkt(d, w, "jetzt");
    pruefe(k.length > 100 && k.every(([x, y]) => nahe(y, ua(Math.max(0, Math.min(100, Math.round(x * 200) / 200)), rf), 0.02)), `${wo}: die Kurve des Signals stimmt nicht`);
    pruefe(nahe(p[0], t, 0.06) && nahe(p[1], q.ub, 0.012), `${wo}: der Punkt steht bei ${p.map((x) => x.toFixed(2)).join(" / ")}`);
    const g = [...d.gitter].sort((a, b) => a.wert - b.wert); pruefe(nahe(us.y, g[g.length - 1].y, 0.02) && nahe(uA.y + uA.height, g[0].y, 0.03), `${wo}: Balken und Diagramm haben nicht dieselbe Höhe`);
    const b = await textVon(page, "#te-bilanz"), bt = await bildText(page, "#te-mount");
    for (const x of [`${de(rs)} kΩ + ${rf} kΩ`, `≈ ${de(q.I, 3)} mA`, `≈ ${de(q.ub)} V Am`, `5 V − ${de(q.ub)} V = ${de(5 - r2(q.ub))} V`, `ändert sich UA um ${de(spanne(rf))} V`]) enthaelt(b, x, wo);
    enthaelt(bt, `${de(rs)} kΩ`, wo); enthaelt(bt, `${rf} kΩ`, wo);
    enthaelt(await textVon(page, "#te-text"), rf === beste ? "Guter Wert für ein Zimmerthermometer" : rf < beste ? "Der feste Widerstand ist klein" : "Der feste Widerstand ist groß", wo);
  }
  // Achtung-Kasten: Am besten ist ein Widerstand, der zum Sensor in der Mitte des Messbereichs passt.
  pruefe(beste === 10 && nahe(NTC(30), 8, 0.1), `Spannungsteiler: am besten ist ${beste} kΩ, in der Mitte hat der Sensor ${NTC(30).toFixed(1)} kΩ`);
  pruefe(ua(100, 1) > 2.5 && ua(0, 50) > 2.5 && ua(40, 1) < 1, "Spannungsteiler: die Texte zu kleinen und großen Widerständen stimmen nicht");
}

// ════════════════ 5. Schwelle ════════════════

const licht = (t) => 200 * Math.exp((-Math.LN2 * t) / 20) * (1 + 0.3 * Math.sin(0.8 * t) + 0.25 * Math.sin(1.9 * t + 1));
const foto = (lx) => 20 * (10 / lx) ** (Math.log(5) / Math.log(10));
const fotoU = (t) => reihe(r2(foto(licht(t))), 10).ua;
const uhr = (t) => `${20 + Math.floor((30 + t) / 60)}:${String((30 + t) % 60).padStart(2, "0")}`;
function ablauf(ein, aus, bis) { let an = false; const w = []; for (let t = 0; t <= bis; t++) { const u = fotoU(t); if (!an && u >= ein) { an = true; w.push(t); } else if (an && u < aus) { an = false; w.push(t); } } return { an, w }; }
async function schwelle(page) {
  pruefe(nahe(foto(10), 20, 1e-9) && nahe(foto(100), 4, 1e-9) && nahe(foto(1), 100, 1e-9), "Schwelle: eigene Kennlinie des Fotowiderstands");
  const zahl = {};
  for (const [t, ein, aus] of [[100, 3.3, 3.3], [100, 3.3, 3.1], [100, 3.3, 2.5], [0, 3.3, 2.5], [57, 3.3, 3.2], [100, 4.5, 1], [100, 2, 2], [72, 2.8, 2.2], [91, 3.6, 3.6]]) {
    await stelle(page, "sw-t", t); await stelle(page, "sw-e", ein); await stelle(page, "sw-a", aus);
    const wo = `Schwelle ${uhr(t)}, ${ein}/${aus} V`, a = ablauf(ein, aus, t), n = a.w.length, r = await rollen(page, "#sw-mount"), d = await lies(page, '#sw-mount [data-diagramm="abend"]'), w = welt(d); zahl[`${t}/${ein}/${aus}`] = n;
    const lauf = pfad(d, w, "verlauf"), [p] = pkt(d, w, "jetzt");
    pruefe((t === 0 ? lauf.length === 0 : lauf.length === t + 1) && lauf.every(([x, y], i) => nahe(x, i, 0.02) && nahe(y, fotoU(i), 0.012)), `${wo}: der Verlauf der Spannung stimmt nicht`);
    pruefe(nahe(p[0], t, 0.02) && nahe(p[1], fotoU(t), 0.012) && nahe(w.Y(r.ein[0].y1), ein, 0.01) && nahe(w.Y(r.aus[0].y1), aus, 0.01), `${wo}: Punkt oder Schwellen stehen falsch`);
    const soll = a.w.filter((_, i) => i % 2 === 0).map((v, i) => [v, a.w[2 * i + 1] ?? t]), ist = (r.brennt || []).map((e) => [w.X(e.x), w.X(e.x + e.width)]);
    pruefe(ist.length === soll.length && ist.every(([x, y], i) => nahe(x, soll[i][0], 0.03) && nahe(y, soll[i][1], 0.03)), `${wo}: die Lampe brennt im Bild ${ist.map((q) => q.map((x) => x.toFixed(0)).join("–")).join(", ")}, soll ${soll.map((q) => q.join("–")).join(", ")}`);
    pruefe(r.lampe[0]["data-an"] === (a.an ? 1 : 0) && r.lampe[0].klasse.includes(" an") === a.an, `${wo}: die Lampe ist falsch gezeichnet`);
    const b = await textVon(page, "#sw-bilanz"), lx = licht(t), R = r2(foto(lx));
    for (const x of [`${uhr(t)} Uhr: ${de(lx, lx < 10 ? 1 : 0)} lx`, `Fotowiderstand ${de(R)} kΩ`, `≈ ${de(fotoU(t))} V`, `Die Lampe ist ${a.an ? "an" : "aus"}`, n === 0 ? "noch nicht geschaltet" : n === 1 ? "einmal geschaltet" : `${n}-mal geschaltet`]) enthaelt(b, x, wo);
    enthaelt(await textVon(page, "#sw-text"), n === 0 ? "noch nicht erreicht" : n === 1 ? "So soll es sein" : aus === ein ? "Die Lampe flackert" : "noch kleiner als die Schwankungen", wo);
  }
  pruefe(zahl["100/3.3/3.3"] > 5 && zahl["100/3.3/2.5"] === 1 && zahl["100/3.3/3.1"] > 1, `Schwelle: Schaltvorgänge ${JSON.stringify(zahl)}`);
  // Der Regler der Ausschaltschwelle wird auf die Einschaltschwelle zurückgesetzt, nie nur die Rechnung.
  await stelle(page, "sw-e", 4); await stelle(page, "sw-a", 3.8); await stelle(page, "sw-e", 3);
  pruefe(nahe(await page.evaluate(() => Number(document.getElementById("sw-a").value)), 3, 1e-9) && (await textVon(page, "#sw-a-anzeige")).includes("3 V"), "Schwelle: U_aus bleibt über U_ein stehen");
}

// ════════════════ 6. Vom Signal zur Zahl ════════════════

const ton = (t) => 2 + 1.1 * Math.sin((Math.PI * t) / 2) + 0.7 * Math.sin(1.2 * Math.PI * t + 1);
async function digital(page) {
  for (const [n, i, k] of [[3, 2, 6], [1, 4, 80], [8, 4, 33], [2, 3, 17], [5, 0, 5], [4, 1, 10], [6, 3, 1], [8, 2, 12], [3, 0, 3]]) {
    await stelle(page, "di-n", n); await stelle(page, "di-a", i); await stelle(page, "di-k", k);
    const N = 5 * 2 ** i, wo = `Wandler ${n} Bit, ${N} Messungen, Nr. ${k}`, st = Array(n).fill(2).reduce((a, b) => a * b, 1), br = 4 / st;
    const stufe = (u) => { let q = 0; while (q + 1 < st && (q + 1) * br <= u + 1e-12) q++; return q; };
    const mess = Array.from({ length: N }, (_, j) => { const u = Math.round(1000 * ton((10 * j) / N)) / 1000; return { u, s: stufe(u) }; });
    const d = await lies(page, '#di-mount [data-diagramm="wandler"]'), w = welt(d), sig = pfad(d, w, "signal"), tr = pfad(d, w, "treppe"), r = await rollen(page, "#di-mount");
    pruefe(sig.length > 200 && sig.every(([x, y]) => nahe(y, ton(x), 0.03)), `${wo}: das Signal ist falsch gezeichnet`);
    pruefe(tr.length === 2 * N && mess.every((m, j) => nahe(tr[2 * j][1], (m.s + 0.5) * br, 0.011) && nahe(tr[2 * j + 1][1], tr[2 * j][1], 1e-9) && nahe(tr[2 * j][0], (10 * j) / N, 0.02) && nahe(tr[2 * j + 1][0], (10 * (j + 1)) / N, 0.02)), `${wo}: die Treppe liegt nicht auf den Stufenmitten`);
    pruefe((r.abgetastet || []).length === N - 1 && nahe(w.X(r.gewaehlt[0].cx), (10 * (k - 1)) / N, 0.02) && nahe(w.Y(r.gewaehlt[0].cy), mess[k - 1].u, 0.011), `${wo}: die Messpunkte stimmen nicht`);
    pruefe(n > 5 ? !r.stufe : r.stufe.length === st - 1 && r.stufe.every((e, j) => nahe(w.Y(e.y1), (j + 1) * br, 0.011)), `${wo}: die Linien der Stufen stimmen nicht`);
    let q = mess[k - 1].s; const bits = []; for (let j = 0; j < n; j++) { bits.unshift(q % 2); q = Math.floor(q / 2); }
    pruefe(r.bit.map((e) => e["data-wert"]).join("") === bits.join("") && r.nummer[0]["data-wert"] === mess[k - 1].s, `${wo}: gespeichert ist ${r.bit.map((e) => e["data-wert"]).join("")}, soll ${bits.join("")}`);
    const b = await textVon(page, "#di-bilanz"), t = await textVon(page, "#di-text");
    for (const x of [`= ${st} Stufen, jede 4 V : ${st} = ${de(br, 6)} V breit`, `U ≈ ${de(mess[k - 1].u, 3)} V liegt in Stufe ${mess[k - 1].s}, gespeichert als ${bits.join("")}`, `${de((mess[k - 1].s + 0.5) * br, 3)} V`, `${de(N * 100)} Messungen je Sekunde · ${n} Bit = ${de(N * 100 * n)} Bit`]) enthaelt(b, x, wo);
    // mittlerer Abstand zwischen Treppe und Signal: Fläche dazwischen, viel feiner unterteilt als auf der Seite
    let S = 0; for (let j = 0; j < 20000; j++) { const x = (j + 0.5) / 2000; S += Math.abs(ton(x) - (mess[Math.min(N - 1, Math.floor((x * N) / 10))].s + 0.5) * br) / 20000; }
    const ab = z((t.match(/([\d,]+) V (?:daneben|noch)/) || t.match(/Mittel ([\d,]+) V/) || [])[1]); pruefe(nahe(ab, S, 0.0151), `${wo}: im Mittel liegt die Treppe ${S.toFixed(3)} V daneben, angezeigt ${ab}`);
    enthaelt(t, S < 0.199 ? "folgt der Kurve gut" : N <= 10 ? "Es wird zu selten gemessen" : n <= 2 ? "Die Stufen sind zu breit" : "Häufiger abtasten hilft", wo);
  }
  await stelle(page, "di-a", 4); await stelle(page, "di-k", 70); await stelle(page, "di-a", 1);
  pruefe((await page.evaluate(() => Number(document.getElementById("di-k").value))) === 10, "Wandler: der Regler für die Nummer bleibt über der Zahl der Messungen stehen");
}

// ════════════════ 7. Dehnungsmessstreifen (optional) ════════════════

async function dehnung(page) {
  for (const m of [0, 10, 60, 100, 150, 200]) {
    await stelle(page, "dm-m", m);
    const wo = `Dehnung ${m} kg`, k = 1 + m / 2e5, R = ((120 * k) / (1 / k)), r = await rollen(page, "#dm-mount"), a = r.vorher[0], s = r.streifen[0];
    pruefe(nahe((s.width / a.width - 1) / 200, m / 2e5, 1e-7) && nahe(s.width * s.height, a.width * a.height, 0.6) && nahe(s.x + s.width / 2, a.x + a.width / 2, 0.02), `${wo}: der Streifen ist ${s.width} lang und ${s.height} dick`);
    pruefe(nahe(r.widerstand[0]["data-wert"], R, 1e-9), `${wo}: R = ${r.widerstand[0]["data-wert"]}`);
    const b = await textVon(page, "#dm-bilanz"), bt = await bildText(page, "#dm-mount");
    for (const x of [`= ${de(m / 2e5, 5)}, also ${de(k, 5)}-mal so lang`, `${de(R, 3)} Ω Änderung: ${de(R - 120, 3)} Ω`]) enthaelt(b, x, wo);
    enthaelt(bt, `= ${de(20 * k, 4)} mm`, wo); enthaelt(await textVon(page, "#dm-text"), m ? `${de(R - 120)} Ω von 120 Ω` : "genau 120 Ω", wo);
  }
}

// ════════════════ Beispiele und Kästen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-sinne"); for (const x of [`${de(25000)} Hz`, `= ${de(1 / 25000, 5)} s = ${de(1000 / 25000)} ms`, `über ${de(20000)} Hz`, `bis etwa ${de(BEREICH.hund[2])} Hz`]) enthaelt(k, x, "Beispiel Hundepfeife");
  k = await kasten(page, "sec-heissleiter"); enthaelt(k, `= ${de(2 / 0.00025)} Ω = 8 kΩ`, "Beispiel Aquarium"); enthaelt(k, "8,0 kΩ bei 30 °C", "Beispiel Aquarium"); pruefe(NTC(30).toFixed(1) === "8.0", "Beispiel Aquarium: 30 °C");
  k = await kasten(page, "sec-teiler"); const u1 = reihe(12.5, 10).ub, u2 = reihe(8, 10).ub; for (const x of [`≈ ${de(u1)} V`, `≈ ${de(u2)} V`, `machen ${de(r2(u2) - r2(u1))} V aus`]) enthaelt(k, x, "Beispiel Spannungsteiler");
  k = await kasten(page, "sec-schwelle"); for (const x of [`= ${de(foto(1000), 1)} kΩ`, `≈ ${de(reihe(foto(1000), 10).ua)} V`, `≈ ${de(reihe(20, 10).ua)} V`]) enthaelt(k, x, "Beispiel Dämmerung"); pruefe(reihe(20, 10).ua > 3.3, "Beispiel Dämmerung: Schwelle");
  k = await kasten(page, "sec-digital"); const s = 5 / 1024; for (const x of ["1024 Stufen", `${de(s, 5)} V = ${de(1000 * s)} mV`, `≈ ${de(2.22 / s, 1)}, also die Nummer ${Math.floor(2.22 / s)}`, "um 560 mV", "etwa 56 mV", "mehr als 11 Stufen"]) enthaelt(k, x, "Beispiel Chip");
  pruefe(56 / (1000 * s) > 11 && 5.6 / (1000 * s) > 1, "Beispiel Chip: Stufen je Grad");
  k = await kasten(page, "sec-dehnung"); enthaelt(k, `≈ ${de(120 * 1.0005 * 1.0005)} Ω`, "Beispiel Waage"); enthaelt(k, `${de(120 * 1.0005 ** 2 - 120)} Ω mehr, ein Tausendstel`, "Beispiel Waage");
}

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-sinne": (o) => { const hoert = (q) => 5e4 >= BEREICH[q][1] && 5e4 <= BEREICH[q][2]; return !hoert("mensch") && !hoert("hund") && !hoert("elefant") && hoert("sensor") && o === "ein Ultraschallsensor, aber weder Mensch noch Hund"; },
    "quiz-kette": (o) => /^der Motor des Lüfters/.test(o),
    "quiz-heissleiter": (o) => NTC(30) < NTC(20) && platin(30) > platin(20) && /^Der des Heißleiters sinkt stark, der des Platins steigt/.test(o),
    "quiz-teiler": (o) => { const a = reihe(10, 10).ub, b = reihe(9, 10).ub; return o === `Sie ${b > a ? "steigt" : "sinkt"} von ${de(a)} V aus ${b > a ? "an" : "ab"}.`; },
    "quiz-schwelle": (o) => /kleine Schwankungen der Helligkeit/.test(o),
    "quiz-digital": (o) => 2 ** 9 / 2 ** 8 === 2 && /^Es gibt doppelt so viele Stufen, jede ist halb so breit/.test(o),
    "quiz-dehnung": (o) => o.startsWith(`Er steigt um etwa ${de(100 * (1.01 / (1 / 1.01) - 1), 0)} %, weil sie länger und dünner`),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 89, 91, 65, 28, 127, 59, 64, 32, 94, 187, 67, 43.
const SCHRANKE = [12, 12, 11, 8, 13, 11, 11, 9, 12, 14, 11, 10];
const TAB = [0, 10, 20, 30, 40, 50, 60].map((t) => [t, Number(NTC(t).toFixed(1))]);
const inTabelle = (t) => TAB.find((q) => q[0] === t)[1];
// Zwei Teile, damit sie beim Entwickeln gleichzeitig laufen können: Aufgaben 1–6 und 7–12.
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Schwingungen", (f) => {
      const m = f.match(/ (\d+) kHz\. Er dauert ([\d,]+) ms/); if (!m) return null;
      const [F, t] = m.slice(1).map(z), n = (F * 1000) / (1000 / t);
      return { richtig: n, toleranz: 1e-6, falsch: [[n / 1000, "erst in Hertz um"], [n * 1000, "erst in Sekunden um"], [F / t, "Malnehmen, nicht teilen"]] };
    }],
    ["E2 Kette ordnen", (f) => {
      // Das Glied jeder Kette wird am Inhalt erkannt: Ausgabe (ein Aktor tut etwas), Verarbeitung (Chip, Steuerung, Prozessor), Sensor.
      const s = [...f.matchAll(/\((\d)\) (.+?)(?= \(\d\)| Ordne)/g)].map((m) => [Number(m[1]), m[2]]); if (s.length !== 4) return null;
      const art = (x) => (/^(Ein Chip|Die Steuerung|Der Prozessor)/.test(x) ? 2 : /^Ein (Dehnungsmessstreifen|Heißleiter|Lichtsensor)/.test(x) ? 1 : /^(Ein Lautsprecher|Ein Motor|Die Anzeige|Ein Schalter)/.test(x) ? 3 : 0);
      const o = [0, 1, 2, 3].map((a) => s.filter(([, x]) => art(x) === a)); if (o.some((x) => x.length !== 1)) return null;
      const [a, b, c, d] = o.map((x) => x[0][0]), q = (...x) => Number(x.join("")), r = q(a, b, c, d);
      pruefe(r !== 1234 && r !== 4321, "E2: die Sätze stehen schon in der Reihenfolge der Kette");
      return { richtig: r, toleranz: 0.01, falsch: [[q(d, c, b, a), "Kette rückwärts"], [q(b, a, c, d), "erst, wenn sich in der Umwelt"], [q(a, b, d, c), "Erst wird entschieden"], [q(a, c, b, d), "was der Sensor gewandelt hat"]] };
    }],
    ["E3 Stufen", (f) => {
      const m = f.match(/hat (\d+) Bit für den Messbereich 0 bis ([\d,]+) V/); if (!m) return null;
      const [n, U] = m.slice(1).map(z), st = Array(n).fill(2).reduce((a, b) => a * b, 1), b = halbiere((x) => x * st - 1000 * U, 0, 1e5);
      return { felder: [st, b], toleranz: 1e-6, falschFelder: [[0, 2 * n, "Nicht mal 2"], [0, n * n, "nicht n hoch 2"], [0, st - 1, "die größte Nummer"], [1, b / 1000, "Das sind Volt"], [1, (1000 * U) / n, "nicht durch die Zahl der Bits"], [1, st / U, "Umgekehrt"]] };
    }],
    ["M1 Wassertemperatur", (f) => {
      const m = f.match(/liegen ([\d,]+) V, und es fließen ([\d,]+) mA\. Die Tabelle des Heißleiters: (.+?)\. Wie/); if (!m) return null;
      const [U, I] = m.slice(1, 3).map(z), t = m[3].split("; ").map((x) => x.match(/^(\d+) °C: ([\d,]+) kΩ$/).slice(1).map(z)); if (t.length !== 5) return null;
      pruefe(t.every(([a, b]) => nahe(b, inTabelle(a), 1e-9)), `M1: die Tabelle ${m[3]} ist nicht die der Seite`);
      const R = halbiere((x) => x * I - U, 0, 1e4), T = t.reduce((a, b) => (Math.abs(b[1] - R) < Math.abs(a[1] - R) ? b : a))[0];
      return { felder: [R, T], toleranz: 1e-6, falschFelder: [[0, 1000 * R, "Das sind Ohm"], [0, U * I, "Teilen, nicht malnehmen"], [0, I / U, "Umgekehrt"], ...(T === 30 ? [] : [[1, 60 - T, "Falsch herum gelesen"]])] };
    }],
    ["M2 Spannungsteiler", (f) => {
      const m = f.match(/hat gerade ([\d,]+) kΩ\. Er liegt in Reihe mit einem festen Widerstand von (\d+) kΩ an (\d+) V/); if (!m) return null;
      const [rs, rf, U] = m.slice(1).map(z), q = reihe(rs, rf, U);
      return { felder: [q.I, q.ub], toleranz: 1e-6, falschFelder: [[0, U / rf, "Teile durch ihre Summe"], [0, U / rs, "nicht nur durch den Sensor"], [0, q.I / 1000, "schon Milliampere"], [1, q.ua, "die Spannung am Heißleiter"], [1, (U * rf) / rs, "nicht durch den anderen"], [1, U / 2, "Halbe-halbe"]] };
    }],
    ["M3 Fotowiderstand", (f) => {
      const m = f.match(/bei 10 lx (\d+) kΩ\. Zehnmal so viel Licht verkleinert ihn auf ein Fünftel\. Er liegt in Reihe mit einem festen Widerstand von (\d+) kΩ an 5 V\. Wie groß ist er bei ([\d.]+) lx/); if (!m) return null;
      const [r10, rf, lx] = m.slice(1).map(z), R = (r10 / 20) * foto(lx), q = reihe(R, rf), k = String(lx).length - 2;
      return { felder: [R, q.ua], toleranz: 1e-6, falschFelder: [[0, (r10 * 10) / lx, "nicht auf ein Zehntel"], [0, (r10 * r10) / R, "Der Widerstand wird kleiner"], ...(k > 1 ? [[0, r10 / (5 * k), "noch einmal durch 5"]] : []), [1, q.ub, "am festen Widerstand"], [1, (5 * R) / rf, "beide Widerstände zusammen"]] };
    }],
    ["S1 Signal rückwärts", (f) => {
      const m = f.match(/festen Widerstand von (\d+) kΩ an 5 V\. Am festen Widerstand misst der Chip ([\d,]+) V/); if (!m) return null;
      const [rf, UA] = m.slice(1).map(z), R = halbiere((x) => UA - reihe(x, rf).ub, 0, 1e4), I = reihe(R, rf).I;
      return { felder: [I, R], toleranz: 1e-5, falschFelder: [[0, 5 / rf, "nicht die ganzen 5 V"], [0, (5 - UA) / rf, "zum selben Bauteil"], [1, (rf * rf) / R, "Vertauscht"], [1, R + rf, "beider Bauteile zusammen"], [1, rf, "Das ist der feste Widerstand"]] };
    }],
    ["S2 Zwischenwert", (f) => {
      const m = f.match(/hat bei (\d+) °C ([\d,]+) kΩ und bei (\d+) °C ([\d,]+) kΩ\. .+ wenn er ([\d,]+) kΩ hat/); if (!m) return null;
      const [t1, R1, t2, R2, R] = m.slice(1).map(z); pruefe(nahe(R1, inTabelle(t1), 1e-9) && nahe(R2, inTabelle(t2), 1e-9), `S2: ${R1} und ${R2} kΩ stehen nicht in der Tabelle`);
      const d = (R1 - R2) / (t2 - t1), t = halbiere((x) => R - (R1 + ((R2 - R1) * (x - t1)) / (t2 - t1)), t1, t2);
      return { felder: [d, t], toleranz: 1e-6, falschFelder: [[0, 10 * d, "für alle zehn Grad"], [0, (R1 + R2) / 20, "Nicht addieren"], [0, 1 / d, "Umgekehrt"], [1, t1 + t2 - t, "Von der falschen Seite"], ...(t1 ? [[1, t - t1, "noch dazuzählen"]] : []), [1, 2 * t1 - t, "wärmer"]] };
    }],
    ["S3 Datenmenge", (f) => {
      const m = f.match(/ mit ([\d.]+) Messungen je Sekunde und (\d+) Bit je Messung\. .+ in (\d+) Minuten?,/) || f.match(/ ([\d.]+) Messungen je Sekunde und (\d+) Bit je Messung\. .+ in (\d+) Minuten?,/); if (!m) return null;
      const [F, n, min] = m.slice(1).map(z), bit = F * n, MB = (((bit / 8) * 60) / 1e6) * min;
      return { felder: [bit / 1000, MB], toleranz: 1e-6, falschFelder: [[0, bit, "Das sind Bit je Sekunde"], [0, F / n / 1000, "Malnehmen"], [1, 8 * MB, "Megabit"], [1, MB / 60, "hat 60 Sekunden"], [1, 1000 * MB, "Kilobyte"]] };
    }],
    ["K1 Schwelle legen", (f) => {
      const m = f.match(/nur noch ([\d.]+) lx hell ist\. Der Fotowiderstand hat bei 10 lx (\d+) kΩ; .+ an (\d+) V\. Geschaltet wird, wenn am Fotowiderstand ([\d,]+) V liegen/); if (!m) return null;
      const [lx, r10, U, ein] = m.slice(1).map(z), R = (r10 / 20) * foto(lx), RF = halbiere((x) => ein - reihe(R, x, U).ua, 0, 1e5);
      return { felder: [R, RF], toleranz: 1e-4, falschFelder: [[0, r10, "Das gilt bei 10 lx"], [0, (r10 * r10) / R, lx < 10 ? "wird größer" : "wird kleiner"], [1, (R * R) / RF, "Vertauscht"], [1, R + RF, "beider Bauteile zusammen"]] };
    }],
    ["K2 Bits", (f) => {
      const m = f.match(/je Grad um (\d+) mV\. Der Wandler misst von 0 bis ([\d,]+) V\. Das Thermometer soll Unterschiede von ([\d,]+) °C/); if (!m) return null;
      const [s, U, d] = m.slice(1).map(z), b = s / (1 / d); let n = 0, st = 1; while ((1000 * U) / st > b) { st *= 2; n++; }
      return { felder: [b, n], toleranz: 1e-6, falschFelder: [[0, s, "bei einem ganzen Grad"], [0, s / d, "Malnehmen, nicht teilen"], [1, n - 1, "zu wenige"], [1, (1000 * U) / b, "Gefragt ist die Zahl der Bits"], [1, n + 1, "mit einem Bit weniger"]] };
    }],
    ["K3 Vergleich", (f) => {
      const m = f.match(/hat bei (\d+) °C ([\d,]+) kΩ und bei (\d+) °C ([\d,]+) kΩ\. .+ wenn der feste Widerstand (\d+) kΩ hat, und um wie viel bei (\d+) kΩ/); if (!m) return null;
      const [t1, R1, t2, R2, a, b] = m.slice(1).map(z), u = (R, rf) => reihe(R, rf).ub, D = (rf) => u(R2, rf) - u(R1, rf); pruefe(nahe(R1, inTabelle(t1), 1e-9) && nahe(R2, inTabelle(t2), 1e-9), `K3: ${R1} und ${R2} kΩ stehen nicht in der Tabelle`);
      const je = (i, rf, o) => [[i, u(R1, rf), `bei ${t1} °C`], [i, u(R2, rf), `bei ${t2} °C`], [i, D(o), "für den anderen Widerstand"]];
      return { felder: [D(a), D(b)], toleranz: 1e-6, falschFelder: [...je(0, a, b), ...je(1, b, a)] };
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
    seite: SEITE, abschnitte: ["sec-sinne", "sec-kette", "sec-heissleiter", "sec-teiler", "sec-schwelle", "sec-digital", "sec-dehnung"], ziele: 7, brot: "1. Erweiterung der menschlichen Sinne",
    klasse: 10, einheit: "sensoren", einheitKarte: "4. Sensoren im Alltag", praefix: "sn",
    karten: [["physik/klasse-10/sensoren/index.html", "sinne.html", "1. Erweiterung der menschlichen Sinne"]],
    optional: ["sec-dehnung"], optionalKaesten: ["Dehnungsmessstreifen"],
    nurOptional: /gedehnt|Leiterbahn wird|Supraleiter|Stabhoch/,
    formeln: ["Frequenz und Hörbereiche", "Signalkette", "Heißleiter", "Spannungsteiler", "Schwelle", "Bits und Abtasten"],
    groessen: [["f", /Die Frequenz f sagt/], ["Hz", /gemessen in Hertz: 1 Hz ist eine Schwingung je Sekunde/], ["kHz", /1 kHz = 1000 Hz/], ["T", /Die Dauer T einer einzigen Schwingung/], ["ϑ", /Temperatur ϑ \(Theta, in °C\)/], ["R", /dessen Widerstand R sich/], ["kΩ", /\(1 kΩ = 1000 Ω\)/], ["RS", /mit seinem Widerstand RS \(S wie Sensor\)/], ["RF", /mit einem festen Widerstand RF/], ["U0", /eine feste Spannung U0 = 5 V/], ["UA", /ist das Ausgangssignal UA/], ["lx", /gibt man in Lux \(lx\) an/], ["Uein", /die Schwelle Uein/], ["Uaus", /unter Uaus/], ["Bit", /Eine solche Stelle heißt Bit/], ["Aktor", /in die Umwelt zurückbringt, heißt Aktor/], ["ρ", /dem spezifischen Widerstand ρ des Metalls/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|[Kk]osinus|[Ll]ogarithm|[Ii]ntegral|Ableitung|[Ee]xponential|[Dd]iode|Transistor|Kapazität|Kondensator|Touchscreen/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
  for (const w of ["Signal", "Wandlung", "Sensor"]) pruefe(new RegExp(`${w}\\b`).test(t), `Gerüst: der verbindliche Fachbegriff „${w}“ fehlt`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["sinne", sinne], ["kette", kette], ["heissleiter", heissleiter], ["teiler", teiler], ["schwelle", schwelle], ["digital", digital], ["dehnung", dehnung], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".sn-kurve, .sn-achse, .sn-hilfe, .sn-schwelle, .sn-pfeil, .sn-draht, .sn-boden, .sn-rahmen, .sn-bauteil", async (page) => {
  await setzeRegler(page, "sk-s", 5); await setzeRegler(page, "sw-a", 2.5);
});
