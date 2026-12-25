// Fachliche Prüfung: Physik, Klasse 9, Kosmos und Forschung, Thema 2 „Ein Blick ins Universum“.
//
// Nachgerechnet wird mit eigenen Verfahren und eigenen Tabellenwerten, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. SONNENSYSTEM: Radien im selben Maßstab wie die Sonne, Abstände in einem eigenen Maßstab, das Modell zum Sonnenball.
//   2. GRAVITATION: Die Seite rechnet die Bahn in kleinen Zeitschritten; hier steht dagegen die geschlossene Lösung (Kepler-Gleichung
//      für Ellipse und Hyperbel) — Ort, Höhe, Aufschlag, Kreis und Flucht; dazu v = 2 · π · r : T in der Tabelle der Planeten.
//   3. LICHTJAHR: Laufzeit und Kilometer, jede Marke auf der Zehnerleiter an ihrem Platz.
//   4. FERNROHRE: k² Kästchen, dieselben Sterne und neue dazu — (2 · k³), weil die Helligkeiten so verteilt sind —, Licht gegen das Auge.
//   5. STERNE: Hauptzeit aus Masse und Leuchtkraft, Reste nach der Masse, Stationen.
//   6. URKNALL (optional): v ~ Entfernung, alle Abstände schrumpfen gemeinsam, dieselbe Zeit für jede Galaxie.
//   7. WELTBILDER (optional): Orte aus gleichmäßigem Umlauf, dieselbe Blickrichtung in beiden Bildern, Schleife und Rückwärtslauf.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, trifft, lies, welt, rollen, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-9/kosmos-und-forschung/universum.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const deZ = (x, st) => x.toLocaleString("de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });
// Wie die Seite schreibt: ohne überflüssige Nullen, Tausenderpunkt ab fünf Stellen.
const de = (x, st = 2) => x.toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−");

// Eigene Tabellenwerte (NASA Planetary Fact Sheets, gerundet): Durchmesser km, Abstand Mio. km, Umlaufzeit in Tagen, km/s, Art.
const DS = 1392700, DM = 3474, C = 300000, JAHR = 365.25;
const PL = [["Merkur", 4879, 57.9, 88.0, 47.4, "Gesteinsplanet"], ["Venus", 12104, 108.2, 224.7, 35.0, "Gesteinsplanet"], ["Erde", 12756, 149.6, 365.2, 29.8, "Gesteinsplanet"], ["Mars", 6792, 228.0, 687.0, 24.1, "Gesteinsplanet"],
  ["Jupiter", 142984, 778.5, 4331, 13.1, "Gasplanet"], ["Saturn", 120536, 1432.0, 10747, 9.7, "Gasplanet"], ["Uranus", 51118, 2867.0, 30589, 6.8, "Eisriese"], ["Neptun", 49528, 4515.0, 59800, 5.4, "Eisriese"]];

// ════════════════ 1. Sonnensystem ════════════════

async function sonnensystem(page) {
  for (const [i, cm] of [[0, 14], [1, 5], [2, 14], [3, 50], [4, 100], [5, 22], [6, 14], [7, 100]]) {
    await stelle(page, "ss-p", i); await stelle(page, "ss-d", cm);
    const [name, d, r, , , art] = PL[i], wo = `Sonnensystem ${name}, ${cm} cm`, s = await rollen(page, "#ss-mount"), so = s.sonne[0];
    // Alle Kreise im Maßstab der Sonne, keiner überdeckt den nächsten.
    PL.forEach(([n, dn], k) => {
      const c = s[`planet-${n}`][0];
      pruefe(nahe(c.r / so.r, dn / DS, 0.006 / so.r), `${wo}: ${n} hat im Bild ${((c.r / so.r) * DS).toFixed(0)} km Durchmesser statt ${dn}`);
      if (k) { const v = s[`planet-${PL[k - 1][0]}`][0]; pruefe(v.cx + v.r + 2 < c.cx - c.r, `${wo}: ${PL[k - 1][0]} und ${n} berühren sich`); }
    });
    const m = 545 / 4515;
    for (const [n, , rn] of PL) { const l = s[`abstand-${n}`][0]; pruefe(nahe(l.x1, 26 + rn * m, 0.02) && l.x1 === l.x2, `${wo}: ${n} steht unten nicht bei ${rn} Mio. km`); }
    pruefe(s[`abstand-${name}`][0].klasse === "kf-h-breite" && Object.keys(s).filter((k) => /^abstand-/.test(k) && s[k][0].klasse === "kf-h-breite").length === 1, `${wo}: unten ist nicht genau der gewählte Planet hervorgehoben`);
    const eins = await rolle(page, "#ss-bilanz", "eins"), mm = await rolle(page, "#ss-bilanz", "mm"), me = await rolle(page, "#ss-bilanz", "m");
    pruefe(trifft(eins, DS / cm, 0), `${wo}: 1 cm sind ${eins} km statt ${(DS / cm).toFixed(0)}`);
    pruefe(trifft(mm, (d / (DS / cm)) * 10, 2) && trifft(me, ((r * 1e6) / (DS / cm)) / 100, 1), `${wo}: im Modell ${mm} mm und ${me} m`);
    const t = await textVon(page, "#ss-text");
    pruefe(t.startsWith(`${name}: ein ${art}`) && t.includes(`${de(((r * 1e6) / (DS / cm)) / 100, 0)} m vom Sonnenball`), `${wo}: der Text passt nicht — „${t}“`);
  }
}

// ════════════════ 2. Gravitation ════════════════

const GM = 398600, RE = 6371, R0 = 6771;
// Geschlossene Lösung des Zweikörperproblems: Start bei (0 | R0) mit v nach rechts. Liefert Ort zur Zeit t und die Aufschlagzeit.
function kepler(v) {
  const a = 1 / (2 / R0 - (v * v) / GM), n = Math.sqrt(GM / Math.abs(a) ** 3);
  if (a > 0) {
    const fern = v * v < GM / R0, e = Math.abs(1 - R0 / a), M0 = fern ? Math.PI : 0, vz = fern ? -1 : 1;
    const ort = (t) => { let E = M0 + n * t; for (let i = 0; i < 80; i++) E -= (E - e * Math.sin(E) - (M0 + n * t)) / Math.max(1e-6, 1 - e * Math.cos(E)); return [vz * a * Math.sqrt(1 - e * e) * Math.sin(E), vz * a * (Math.cos(E) - e)]; };
    let auf = null;
    if (a * (1 - e) < RE) { const E = 2 * Math.PI - Math.acos((1 - RE / a) / e); auf = (E - e * Math.sin(E) - M0) / n; }
    return { ort, auf };
  }
  const e = 1 + R0 / -a;
  const ort = (t) => { let H = Math.asinh((n * t) / e); for (let i = 0; i < 80; i++) H -= (e * Math.sinh(H) - H - n * t) / (e * Math.cosh(H) - 1); return [-a * Math.sqrt(e * e - 1) * Math.sinh(H), -a * (e - Math.cosh(H))]; };
  return { ort, auf: null };
}
async function gravitation(page) {
  const K = 110, vk = Math.sqrt(GM / R0), vf = Math.sqrt((2 * GM) / R0);
  for (const [v, t] of [[0, 0], [0, 4], [0, 60], [3, 5], [5, 12], [5, 240], [7, 25], [7.5, 40], [7.7, 0], [7.7, 23], [7.7, 92], [7.7, 240], [8.5, 60], [9.5, 100], [10.8, 240], [10.9, 60], [11.5, 30], [11.5, 240]]) {
    await stelle(page, "gr-v", v); await stelle(page, "gr-t", t);
    const wo = `Gravitation ${v} km/s, ${t} min`, k = kepler(v), unten = k.auf !== null && t * 60 >= k.auf - 1, zeit = unten ? k.auf : t * 60, [x, y] = k.ort(zeit);
    const s = await rollen(page, "#gr-mount"), E = s.erde[0], B = s.kugel[0];
    pruefe(nahe(E.r * K, RE, 1), `${wo}: die Erde ist nicht maßstäblich`);
    // Der Rand: Auf 2 s genau gelandet, das sind bei 8 km/s bis zu 16 km; sonst auf wenige Kilometer.
    const tol = unten ? 20 : 6 + 0.0004 * Math.hypot(x, y);
    pruefe(nahe((B.cx - E.cx) * K, x, tol) && nahe((E.cy - B.cy) * K, y, tol), `${wo}: die Kugel steht bei ${((B.cx - E.cx) * K).toFixed(0)} | ${((E.cy - B.cy) * K).toFixed(0)} km statt ${x.toFixed(0)} | ${y.toFixed(0)}`);
    const h = await rolle(page, "#gr-bilanz", "hoehe"), g = await rolle(page, "#gr-bilanz", "gerade"), bil = await textVon(page, "#gr-bilanz");
    pruefe(nahe(z(h), unten ? 0 : Math.hypot(x, y) - RE, unten ? 0.5 : tol), `${wo}: Höhe ${h} km statt ${(unten ? 0 : Math.hypot(x, y) - RE).toFixed(0)}`);
    pruefe(nahe(z(g), v * zeit, unten ? 2 * v + 1 : 0.51), `${wo}: geradeaus ${g} km statt ${(v * zeit).toFixed(0)}`);
    const m = bil.match(/aufgeschlagen nach (\d+) min/);
    pruefe(!!m === unten && (!m || nahe(Number(m[1]), k.auf / 60, 0.55)), `${wo}: ${m ? m[0] : "kein Aufschlag"}, nachgerechnet ${unten ? (k.auf / 60).toFixed(1) + " min" : "keiner"}`);
    if (t > 0) { const u = s.flug[0].umriss, e = u[u.length - 1]; pruefe(nahe(e[0], B.cx, 0.1) && nahe(e[1], B.cy, 0.1) && nahe(u[0][0], E.cx, 0.1) && nahe(u[0][1], E.cy - R0 / K, 0.1), `${wo}: die gezeichnete Flugbahn führt nicht vom Start zur Kugel`); }
    // Der orange Pfeil: von dort, wo die Kugel ohne Anziehung wäre, bis zu ihr.
    if (s.gefallen) pruefe(nahe(s.geradeaus[0].cx, E.cx + (z(g)) / K, 0.02) && nahe(s.geradeaus[0].cy, E.cy - R0 / K, 0.01) && nahe(s.gefallen[0].x1, s.geradeaus[0].cx, 0.02) && nahe(s.gefallen[0].x2, B.cx, 0.02) && nahe(s.gefallen[0].y2, B.cy, 0.02), `${wo}: der Pfeil „gefallen“ sitzt falsch`);
    else pruefe(t === 0 || E.cx + z(g) / K >= 589, `${wo}: der Pfeil „gefallen“ fehlt`);
    const txt = await textVon(page, "#gr-text");
    const soll = v === 0 ? /senkrecht nach unten/ : k.auf !== null ? /^Zu langsam/ : Math.abs(v - vk) < 0.06 ? /fast einen Kreis.*gut 90 Minuten/ : v < vf ? /kommt zurück.*Ellipse/ : /entkommt der Anziehung/;
    pruefe(soll.test(txt), `${wo}: der Text passt nicht — „${txt}“`);
  }
  // Die ganze Bahn bei 7,7 km/s ist fast ein Kreis: Höhe überall zwischen 390 und 500 km, Umlauf gut 90 min.
  await stelle(page, "gr-v", 7.7);
  const s = await rollen(page, "#gr-mount"), E = s.erde[0], hh = s.ganz[0].umriss.map(([x, y]) => Math.hypot(x - E.cx, y - E.cy) * K - RE);
  pruefe(Math.min(...hh) > 390 && Math.max(...hh) < 520, `Gravitation: bei 7,7 km/s liegt die Bahn zwischen ${Math.min(...hh).toFixed(0)} und ${Math.max(...hh).toFixed(0)} km Höhe`);
  pruefe(nahe((2 * Math.PI * R0) / vk / 60, 92, 1) && nahe(vk, 7.7, 0.05) && nahe(vf, 10.9, 0.06), "Gravitation: 7,7 km/s, 10,9 km/s oder gut 90 Minuten stimmen nicht");
  // Tabelle der Planeten: Umlaufzeit in Jahren, v = 2 · π · r : T auf 2 % (die Bahnen sind Ellipsen, bei Merkur macht das 1 % aus).
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-gravitation .wissen-box table tr")].map((tr) => [...tr.children].map((c) => c.innerText.trim())));
  pruefe(tab.length === 3 && PL.every(([n, , r, T, v], i) => tab[0][i + 1] === n && nahe(z(tab[1][i + 1]), T / JAHR, T / JAHR > 10 ? 0.06 : 0.006) && z(tab[2][i + 1]) === v && nahe((2 * Math.PI * r * 1e6) / (T * 86400), v, 0.02 * v)), `Gravitation: die Tabelle der Planeten stimmt nicht — ${JSON.stringify(tab)}`);
}

// ════════════════ 3. Lichtjahr ════════════════

const LJ = C * JAHR * 86400;
const ZIELE = [["Mond", 384400], ["Sonne", 149.6e6], ["Neptun", 4515e6], ["Proxima Centauri", 4.2 * LJ, 4.2], ["Sirius", 8.6 * LJ, 8.6], ["Plejaden", 440 * LJ, 440], ["Zentrum der Milchstraße", 27000 * LJ, 27000], ["Andromedagalaxie", 2.5e6 * LJ, 2.5e6]];
async function lichtjahr(page) {
  for (const [i, [name, km, lj]] of ZIELE.entries()) {
    await stelle(page, "lj-z", i);
    const wo = `Lichtjahr ${name}`, s = await rollen(page, "#lj-mount"), m = (await lies(page, "#lj-mount")).marken.sort((a, b) => a.wert - b.wert);
    pruefe((await textVon(page, "#lj-z-anzeige")) === name, `${wo}: am Regler steht ein anderes Ziel`);
    // Zehnerleiter: gleich weite Striche, jede Entfernung an ihrer Stelle.
    pruefe(m.length === 16 && m.every((q, k) => q.wert === k + 5 && nahe(q.x, m[0].x + k * (m[1].x - m[0].x), 0.02)), `${wo}: die Striche der Leiter sind nicht gleich weit`);
    const wert = (x) => 10 ** (5 + (x - m[0].x) / (m[1].x - m[0].x));
    pruefe(s.ziel.length === 1 && s.anderes.length === 7 && nahe(wert(s.ziel[0].cx) / km, 1, 0.002), `${wo}: die Marke steht bei ${wert(s.ziel[0].cx).toExponential(2)} km statt ${km.toExponential(2)}`);
    const alle = [...s.ziel, ...s.anderes].map((c) => wert(c.cx)).sort((a, b) => a - b);
    pruefe(alle.every((x, k) => nahe(x / ZIELE[k][1], 1, 0.002)) && nahe(wert(s.lj[0].x1) / LJ, 1, 0.002), `${wo}: eine der acht Marken oder 1 Lichtjahr sitzt falsch`);
    const zeit = await rolle(page, "#lj-bilanz", "zeit"), sek = km / C;
    const soll = sek < 60 ? `${de(sek, 1)} s` : sek < 3600 ? `${de(sek, 0)} s ≈ ${de(sek / 60, 1)} min` : !lj ? `${de(sek, 0)} s ≈ ${de(sek / 3600, 1)} h` : lj >= 1e6 ? `${de(lj / 1e6, 1)} Millionen Jahre` : `${de(lj, 1)} Jahre`;
    pruefe(zeit === soll, `${wo}: Laufzeit „${zeit}“ statt „${soll}“`);
    if (lj) {
      const h = await page.evaluate(() => document.querySelector('#lj-bilanz [data-rolle="km"]').innerHTML), q = h.match(/^([\d,]+) · 10<sup>(\d+)<\/sup>$/);
      pruefe(!!q && nahe((z(q[1]) * 10 ** Number(q[2])) / km, 1, 0.05 / z(q[1]) + 1e-9), `${wo}: ${h} km statt ${km.toExponential(2)}`);
    }
  }
}

// ════════════════ 4. Fernrohre ════════════════

async function teleskope(page) {
  const GER = [["Fernglas", 50], ["Schulteleskop", 200], ["Hubble-Weltraumteleskop", 2400], ["James-Webb-Weltraumteleskop", 6500], ["Extremely Large Telescope", 39000]];
  let vorher = new Set();
  for (let k = 1; k <= 8; k++) {
    await stelle(page, "te-k", k); await waehle(page, "te-g", k % 5);
    const wo = `Fernrohr ${k}-fach`, s = await rollen(page, "#te-mount"), o = s.oeffnung[0], [ger, D] = GER[k % 5];
    const xs = s.kachel.map((q) => q.x), ys = s.kachel.map((q) => q.y), a = s.kachel[0].width;
    pruefe(s.kachel.length === k * k && nahe(2 * o.r, k * a, 0.02) && nahe(Math.max(...xs) + a - Math.min(...xs), 2 * o.r, 0.02) && nahe(Math.max(...ys) + a - Math.min(...ys), 2 * o.r, 0.02) && nahe(Math.min(...xs) + o.r, o.cx, 0.02), `${wo}: ${s.kachel.length} Kästchen von ${a} passen nicht zur Öffnung ${2 * o.r}`);
    pruefe(new Set(s.kachel.map((q) => `${q.x}|${q.y}`)).size === k * k, `${wo}: Kästchen liegen übereinander`);
    // Wer k²-mal so schwache Sterne sieht, sieht k³-mal so viele (gleichmäßig im Raum verteilte Sterne).
    const orte = new Set(s.stern.map((q) => `${q.cx}|${q.cy}`));
    pruefe(s.stern.length === 2 * k ** 3 && s.anzahl[0].text === `sichtbar: ${2 * k ** 3} Sterne`, `${wo}: ${s.stern.length} Sterne statt ${2 * k ** 3} („${s.anzahl[0].text}“)`);
    pruefe([...vorher].every((q) => orte.has(q)), `${wo}: ein vorher sichtbarer Stern fehlt`);
    pruefe(s.stern.every((q) => q.cx > 280 && q.cx < 592 && q.cy > 34 && q.cy < 272), `${wo}: ein Stern liegt außerhalb des Himmels`);
    vorher = orte;
    const b = await textVon(page, "#te-bilanz");
    pruefe((await rolle(page, "#te-bilanz", "flaeche")) === String(k * k) && b.includes(ger) && b.includes(D >= 1000 ? `${de(D / 1000, 1)} m` : `${D} mm`), `${wo}: die Bilanz nennt nicht ${k * k} oder ${ger}`);
    pruefe(trifft(await rolle(page, "#te-bilanz", "auge"), (D / 7) ** 2, 0), `${wo}: ${await rolle(page, "#te-bilanz", "auge")}-mal so viel Licht wie das Auge statt ${((D / 7) ** 2).toFixed(0)}`);
  }
}

// ════════════════ 5. Leben der Sterne ════════════════

// Masse, Leuchtkraft, Hauptzeit in Milliarden Jahren (OpenStax Astronomy, Tabelle 22.1), was übrig bleibt.
const ST = [[0.4, 0.02, 200, "Weißer Zwerg"], [1, 1, 10, "Weißer Zwerg"], [3, 60, 0.5, "Weißer Zwerg"], [16, 16000, 0.01, "Neutronenstern"], [40, 400000, 0.001, "Schwarzes Loch"]];
async function sterne(page) {
  for (const [i, [m, l, mrd, ende]] of ST.entries()) for (let ph = 0; ph < 5; ph++) {
    await stelle(page, "st-m", i); await stelle(page, "st-p", ph);
    const wo = `Stern ${m} Sonnenmassen, Station ${ph}`, dauer = await rolle(page, "#st-bilanz", "dauer"), t = await textVon(page, "#st-text"), b = await textVon(page, "#st-bilanz");
    const soll = mrd >= 1 ? `${de(mrd, 1)} Milliarden Jahre` : `${de(mrd * 1000, 0)} ${nahe(mrd, 0.001, 1e-9) ? "Million" : "Millionen"} Jahre`;
    pruefe(nahe((10 * m) / l, mrd, 1e-9) && dauer === soll, `${wo}: Hauptzeit „${dauer}“ statt „${soll}“`);
    if (m !== 1) pruefe(b.includes(`${de(m, 1)}-mal so viel Brennstoff`) && b.includes(`${de(l, 2)}-mal so viel in jeder Sekunde`), `${wo}: die Bilanz nennt Masse oder Leuchtkraft falsch`);
    const name = (await rollen(page, "#st-mount")).station[0].text;
    const namen = ["Gaswolke", "junger Stern", m < 0.5 ? "Roter Zwerg" : "Stern", m > 8 ? "Überriese" : "Roter Riese", ende];
    pruefe(name === namen[ph], `${wo}: die Station heißt „${name}“ statt „${namen[ph]}“`);
    // Unter 8 Sonnenmassen ein Weißer Zwerg, darüber Supernova; was die Seite im Merksatz sagt, gilt auch hier.
    pruefe((m < 8) === (ende === "Weißer Zwerg"), `${wo}: eigene Angaben uneins`);
    if (ph === 2) pruefe(t.includes(`${soll} lang`), `${wo}: der Text nennt die Hauptzeit nicht`);
    if (ph === 4) pruefe(t.includes(ende) && /Supernova/.test(t) === m > 8, `${wo}: der Text zum Ende passt nicht — „${t}“`);
    // Ein Stern, dessen Hauptzeit länger ist als das Alter des Weltalls (13,8 Milliarden Jahre), kann noch kein Riese sein.
    if (mrd > 13.8 && ph >= 3) pruefe(/noch kein|bliebe|Zukunft/.test(t), `${wo}: der Text tut so, als gäbe es das schon — „${t}“`);
  }
}

// ════════════════ 6. Urknall (optional) ════════════════

async function urknall(page) {
  await stelle(page, "uk-s", 100); await stelle(page, "uk-d", 400);
  const heute = await rollen(page, "#uk-mount"), W = heute.wir[0];
  for (const [f, d] of [[100, 100], [100, 400], [100, 800], [75, 600], [50, 400], [20, 800], [0, 300]]) {
    await stelle(page, "uk-s", f); await stelle(page, "uk-d", d);
    const wo = `Urknall ${f} %, ${d} Mio. Lj`, s = await rollen(page, "#uk-mount"), g = s.gewaehlt[0], p = s.tempo[0];
    pruefe(nahe((g.cx - W.cx) / 0.27, (d * f) / 100, 0.05) && g.cy === W.cy, `${wo}: die Galaxie steht bei ${((g.cx - W.cx) / 0.27).toFixed(0)} statt ${(d * f) / 100} Millionen Lj`);
    pruefe(s.galaxie.length === 40 && s.galaxie.every((q, i) => nahe(q.cx - W.cx, ((heute.galaxie[i].cx - W.cx) * f) / 100, 0.02) && nahe(q.cy - W.cy, ((heute.galaxie[i].cy - W.cy) * f) / 100, 0.02)), `${wo}: die Abstände schrumpfen nicht alle im selben Verhältnis`);
    // 1 Bildpunkt je 250 km/s, ganz im Rahmen (4 … 596): Ein abgeschnittener Pfeil zeigte die Geschwindigkeit nicht mehr.
    pruefe(nahe(p.x2 - p.x1, (22 * d) / 250, 0.02) && nahe(p.x1, g.cx, 0.02) && p.x2 < 594, `${wo}: der Pfeil ist ${(p.x2 - p.x1).toFixed(1)} Bildpunkte lang statt ${(22 * d) / 250} oder ragt aus dem Bild (bis ${p.x2})`);
    pruefe(z(await rolle(page, "#uk-bilanz", "v")) === 22 * d, `${wo}: ${await rolle(page, "#uk-bilanz", "v")} km/s statt ${22 * d}`);
    // Zeit = Weg : Geschwindigkeit, in Kilometern und Sekunden gerechnet — für jede Galaxie dieselbe.
    const mrd = (d * 1e6 * LJ) / (22 * d) / (JAHR * 86400) / 1e9;
    pruefe(trifft(await rolle(page, "#uk-bilanz", "alter"), mrd, 1), `${wo}: ${await rolle(page, "#uk-bilanz", "alter")} statt ${mrd.toFixed(2)} Milliarden Jahre`);
    const t = await textVon(page, "#uk-text");
    pruefe(f === 0 ? /Urknall/.test(t) : f === 100 ? /doppelt so weit entfernte Galaxie entfernt sich doppelt so schnell/.test(t) : /läuft rückwärts/.test(t), `${wo}: der Text passt nicht`);
  }
}

// ════════════════ 7. Weltbilder (optional) ════════════════

const winkel = (t, T) => (2 * Math.PI * (t - 390)) / T;
const erdeOrt = (t) => [Math.cos(winkel(t, JAHR)), Math.sin(winkel(t, JAHR))], marsOrt = (t) => [1.524 * Math.cos(winkel(t, 687)), 1.524 * Math.sin(winkel(t, 687))];
// Drehgeschwindigkeit der Blickrichtung aus dem Kreuzprodukt (°/Tag), ohne Winkelsprünge; die Richtung ist ihr Integral seit Tag 390.
function drehrate(t) {
  const e = erdeOrt(t), m = marsOrt(t), wE = (2 * Math.PI) / JAHR, wM = (2 * Math.PI) / 687, x = m[0] - e[0], y = m[1] - e[1], vx = -m[1] * wM + e[1] * wE, vy = m[0] * wM - e[0] * wE;
  return ((x * vy - y * vx) / (x * x + y * y)) * (180 / Math.PI);
}
function richtung(t) { const n = 4000, h = (t - 390) / n; let s = 0; for (let i = 0; i < n; i++) s += drehrate(390 + (i + 0.5) * h) * h; return s; }
async function weltbilder(page) {
  for (const t of [0, 150, 340, 370, 390, 410, 450, 600, 780]) {
    const [e, m] = [erdeOrt(t), marsOrt(t)], v = [m[0] - e[0], m[1] - e[1]], blick = {};
    for (const mitte of ["sonne", "erde"]) {
      await waehle(page, "wb-m", mitte); await stelle(page, "wb-t", t);
      const wo = `Weltbild ${mitte}, Tag ${t}`, s = await rollen(page, "#wb-mount"), S = s.sonne[0], E = s.erde[0], M = s.mars[0], b = s.blick[0];
      const K = mitte === "sonne" ? s.erdbahn[0].r : s.sonnenbahn[0].r;
      if (mitte === "sonne") pruefe(nahe(s.marsbahn[0].r / K, 1.524, 0.001), `${wo}: die Marsbahn ist nicht 1,524-mal so groß wie die Erdbahn`);
      pruefe(nahe((E.cx - S.cx) / K, e[0], 0.003) && nahe((S.cy - E.cy) / K, e[1], 0.003) && nahe((M.cx - S.cx) / K, m[0], 0.003) && nahe((S.cy - M.cy) / K, m[1], 0.003), `${wo}: Erde oder Mars stehen falsch zur Sonne`);
      pruefe(nahe(b.x1, E.cx, 0.02) && nahe(b.y1, E.cy, 0.02) && nahe(b.x2, M.cx, 0.02) && nahe(b.y2, M.cy, 0.02), `${wo}: die Blicklinie verbindet nicht Erde und Mars`);
      blick[mitte] = [(b.x2 - b.x1) / K, (b.y1 - b.y2) / K];
      if (mitte === "erde" && t > 0) {
        const u = s.marsspur[0].umriss, z0 = marsOrt(0), e0 = erdeOrt(0);
        pruefe(nahe(u[0][0], E.cx + (z0[0] - e0[0]) * K, 0.1) && nahe(u[u.length - 1][0], M.cx, 0.1) && nahe(u[u.length - 1][1], M.cy, 0.1), `${wo}: die Spur des Mars beginnt oder endet falsch`);
      }
      pruefe(trifft(await rolle(page, "#wb-bilanz", "abstand"), Math.hypot(...v), 2), `${wo}: Abstand ${await rolle(page, "#wb-bilanz", "abstand")} AE statt ${Math.hypot(...v).toFixed(2)}`);
      const rueck = drehrate(t) < 0, txt = await textVon(page, "#wb-text");
      pruefe((await rolle(page, "#wb-bilanz", "lauf")) === (rueck ? "rückwärts" : "vorwärts"), `${wo}: ${await rolle(page, "#wb-bilanz", "lauf")}, die Blickrichtung dreht sich mit ${drehrate(t).toFixed(2)}° am Tag`);
      pruefe(rueck ? (mitte === "sonne" ? /überholt den Mars/.test(txt) : /Schleife/.test(txt)) : !/überholt|Schleife/.test(txt), `${wo}: der Text passt nicht — „${txt}“`);
      const d = await lies(page, "#wb-mount"), w = welt(d), j = d.punkte.find((q) => q.rolle === "jetzt"), soll = richtung(t);
      pruefe(nahe(w.X(j.x), t, 0.1) && nahe(w.Y(j.y), soll, 0.3), `${wo}: im Diagramm steht ${w.Y(j.y).toFixed(1)}° statt ${soll.toFixed(1)}°`);
    }
    pruefe(nahe(blick.sonne[0], blick.erde[0], 0.006) && nahe(blick.sonne[1], blick.erde[1], 0.006), `Weltbild, Tag ${t}: Blickrichtung oder Abstand hängen vom Weltbild ab`);
  }
  // Die Kurve: zurück gelesen, an jeder Stelle die Richtung; „etwa zehn Wochen“ rückwärts.
  const d = await lies(page, "#wb-mount"), w = welt(d), kv = d.pfade.find((q) => q.rolle === "richtung").z;
  for (const i of [0, 40, 85, 97, 110, 150, 190]) pruefe(nahe(w.Y(kv[2 * i + 1]), richtung(w.X(kv[2 * i])), 0.4), `Weltbild: die Kurve liegt bei Tag ${w.X(kv[2 * i]).toFixed(0)} falsch`);
  const tage = Array.from({ length: 7800 }, (_, i) => i / 10).filter((t) => drehrate(t) < 0).length / 10;
  pruefe(nahe(tage / 7, 10, 0.7), `Weltbild: der Mars läuft ${(tage / 7).toFixed(1)} Wochen rückwärts, die Seite sagt etwa zehn`);
}

// ════════════════ Beispiele ════════════════

async function beispiele(page) {
  const hat = async (sec, art, liste) => { const t = await kasten(page, sec, art); for (const x of liste) pruefe(t.includes(x), `Beispiel in ${sec} (${art}): „${x}“ fehlt — „${t.slice(0, 200)}“`); };
  const eins = DS / 14;
  await hat("sec-sonnensystem", "beispiel-box", [`≈ ${deZ(eins, 0)} km`, `also ${deZ((12756 / eins) * 10, 2)} mm`, `≈ ${de(149.6e6 / Math.round(eins), 0)} cm`, `also ${deZ(149.6e6 / eins / 100, 1)} m`, `${deZ(4515e6 / eins / 100, 1)} m entfernt`]);
  pruefe(nahe((4.2 * LJ) / eins / 1e5, 4000, 60), "Beispiel Sonnensystem: der nächste Stern ist im Modell nicht rund 4000 km entfernt");
  await hat("sec-gravitation", "beispiel-box", [`≈ ${deZ(2 * Math.PI * R0, 0)} km`, `≈ ${de((2 * Math.PI * R0) / 7.67, 0)} s ≈ ${deZ((2 * Math.PI * R0) / 7.67 / 60, 0)} min`]);
  pruefe(Math.floor(86400 / ((2 * Math.PI * R0) / 7.67)) === 15 && nahe((RE / R0) ** 2, 0.885, 0.01), "Beispiel Gravitation: „gut 15-mal“ oder „fast 90 %“ stimmt nicht");
  await hat("sec-lichtjahr", "beispiel-box", [`≈ ${deZ((4.2 * 9.47) / 10, 2)} · 10`, `≈ ${deZ(C / 17, 0)}-mal`, `≈ ${deZ(Math.round((4.2 * C) / 17 / 100) * 100, 0)} Jahre`]);
  pruefe(nahe((4.2 * LJ) / 4515e6, 8800, 150) && nahe(LJ / 1e12, 9.47, 0.005), "Lichtjahr: „fast 9000-mal“ oder 9,47 Billionen km stimmt nicht");
  await hat("sec-teleskope", "beispiel-box", [`≈ ${deZ(DM / 384400, 5)}`, `≈ ${deZ(6792 / 55.8e6, 6)}`, `≈ ${deZ(DM / 384400 / (6792 / 55.8e6), 0)}-mal`]);
  await hat("sec-sterne", "beispiel-box", ["16 : 16.000 = 10 Milliarden Jahre : 1000 = 10 Millionen Jahre", "10 − 4,6 = 5,4 Milliarden Jahre"]);
  await hat("sec-urknall", "beispiel-box", [`22 · 400 = ${22 * 400} km/s`, `≈ ${deZ(C / 8800, 1)}-mal`, `≈ ${deZ((400 * C) / 8800 / 1000, 1)} Milliarden Jahre`]);
  const we = 360 / JAHR, wm = 360 / 687;
  await hat("sec-weltbilder", "beispiel-box", [`≈ ${deZ(we, 4)}°`, `≈ ${deZ(wm, 4)}°`, `um ${deZ(we - wm, 4)}°`, `≈ ${deZ(360 / (we - wm), 0)} Tage`]);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-sonnensystem": (o) => { const m = o.match(/, ([\d,]+) m entfernt$/); return nahe(z(m[1]), (149.6e6 / (DS / 14)) / 100, 0.5) && nahe((12756 / (DS / 14)) * 10, 1.2, 0.2) && /Sandkorn von gut 1 mm/.test(o); },
    "quiz-gravitation": (o) => /beim Fallen immer an der Erde vorbeifällt/.test(o),
    "quiz-lichtjahr": (o) => /wie er vor 100 Jahren war/.test(o),
    "quiz-teleskope": (o) => o === `${(20 / 5) ** 2}-mal so viel`,
    "quiz-sterne": (o) => /16\.000-mal so schnell verbraucht, aber nur 16-mal/.test(o),
    "quiz-urknall": (o) => /Raum dehnt sich aus/.test(o),
    "quiz-weltbilder": (o) => /überholt den Mars auf ihrer schnelleren Innenbahn/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 58/200 (n ≈ 60), E2 14/200 (n ≈ 14), M1 56/200 (n ≈ 58), M2 30/200 (n ≈ 30), S1 15/200 (n ≈ 15), S2 109/200 (n ≈ 146),
// K1 73/200 (n ≈ 79), K2 42/200 (n ≈ 42). E2 und S1 haben wenige Fälle, weil es wirkliche Sterne und Monde sind.
const RUNDEN = 20;
const SCHRANKE = [11, 6, 11, 9, 6, 13, 12, 10];
// Wirkliche Entfernungen der Sterne in Lichtjahren (gerundet) — die Aufgaben dürfen keine anderen nennen.
const NAHE_STERNE = { "Proxima Centauri": 4.2, "Barnards Stern": 6, Sirius: 8.6, Prokyon: 11.5, "Tau Ceti": 11.9, Atair: 16.7, Wega: 25, Fomalhaut: 25.1, Pollux: 34, Arktur: 36.7, Kapella: 42.9, Kastor: 51, Aldebaran: 65, Regulus: 79 };

async function aufgaben(page) {
  const auf = [
    ["E1 Planet im Modell", (f) => {
      const m = f.match(/steht 1 mm für ([\d.]+) km\. Der Planet (\S+) hat ([\d.]+) km Durchmesser/);
      if (!m) return null;
      const km = z(m[1]), d = z(m[3]), p = PL.find((q) => q[0] === m[2]);
      pruefe(!!p && p[1] === d, `E1: ${m[2]} hat nicht ${d} km Durchmesser`);
      return { richtig: d / km, toleranz: 0.0501, falsch: [[d / km / 10, "Das sind Zentimeter"], [km / d, "Umgekehrt geteilt"], [d / km / 2, "Radius"]] };
    }],
    ["E2 Lichtjahre in Kilometern", (f) => {
      const m = f.match(/Der Stern (.+?) ist ([\d,]+) Lichtjahre entfernt/);
      if (!m) return null;
      const lj = z(m[2]);
      pruefe(NAHE_STERNE[m[1]] === lj, `E2: ${m[1]} ist nicht ${lj} Lichtjahre entfernt`);
      return { richtig: lj * 9.47, toleranz: 0.5001, falsch: [[lj / 9.47, "Geteilt statt malgenommen"], [lj * 9.47e12, "Das sind Kilometer"], [lj * 300000, "in einer Sekunde"]] };
    }],
    ["M1 Licht", (f) => {
      const m = f.match(/Öffnung von (\d+) cm Durchmesser, ein anderes eine von (\d+) cm/);
      if (!m) return null;
      const a = Number(m[1]), b = Number(m[2]), q = (Math.PI * a * a) / (Math.PI * b * b);
      return { richtig: q, toleranz: 0.0101, falsch: [[a / b, "Verhältnis der Durchmesser"], [(2 * a) / b, "nicht verdoppeln"], [(a / b) ** 3, "nicht dreimal"], [1 / q, "Umgekehrt"]] };
    }],
    ["M2 Hauptzeit", (f) => {
      const m = f.match(/hat ([\d,]+) Sonnenmassen und strahlt ([\d.]+)-mal/);
      if (!m) return null;
      const M = z(m[1]), L = z(m[2]), t = (10000 * M) / L;
      // Wirkliche Sterne ab zwei Sonnenmassen: Leuchtkraft etwa 1,4 · Masse hoch 3,5 — mit Spielraum von einem Faktor 2.
      pruefe(L / (1.4 * M ** 3.5) > 0.5 && L / (1.4 * M ** 3.5) < 2, `M2: ${M} Sonnenmassen und ${L}-fache Leuchtkraft passen nicht zusammen`);
      return { richtig: t, toleranz: 0.0501, falsch: [[(10000 * L) / M, "Umgekehrt"], [10000 / L, "Der Vorrat fehlt"], [10000 * M, "Der Verbrauch fehlt"], [t / 1000, "Milliarden Jahre"]] };
    }],
    ["S1 Umlaufbahn", (f) => {
      const m = f.match(/mit dem Radius ([\d.,]+) (Millionen )?km, ein Umlauf dauert ([\d.,]+) Tage/);
      if (!m) return null;
      const r = z(m[1]) * (m[2] ? 1e6 : 1), T = z(m[3]), v = (2 * Math.PI * r) / (T * 86400);
      return { richtig: v, toleranz: 0.0501, falsch: [[v / 2, "Die 2 fehlt"], [v / (2 * Math.PI), "nicht der Radius"], [v * 24, "in Sekunden umgerechnet"], [v * 3600, "km je Stunde"]] };
    }],
    ["S2 Raumsonde", (f) => {
      const m = f.match(/fliegt mit (\d+) km\/s\. .* bis zum Stern (.+?), der ([\d,]+) Lichtjahre/);
      if (!m) return null;
      const v = Number(m[1]), lj = z(m[3]), t = (lj * C) / v;
      pruefe(NAHE_STERNE[m[2]] === lj, `S2: ${m[2]} ist nicht ${lj} Lichtjahre entfernt`);
      return { richtig: t, toleranz: 0.51, falsch: [[lj, "So lange braucht das Licht"], [C / v, "fehlen noch"], [(lj * v) / C, "Umgekehrt"], [t / JAHR, "nicht noch einmal"]], pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S2: keine Probe — „${frage}“`) };
    }],
    ["K1 Planetenweg", (f) => {
      const m = f.match(/Neptun am Ende, ([\d.,]+) m weiter\. .* entfernt, (\S+) ([\d.,]+) Millionen km\. Die Sonne/);
      if (!m) return null;
      const weg = z(m[1]), r = z(m[3]), M = 4515 / weg, p = PL.find((q) => q[0] === m[2]), a = r / M, so = (DS / 1e6 / M) * 100;
      pruefe(!!p && p[2] === r, `K1: ${m[2]} ist nicht ${r} Millionen km von der Sonne entfernt`);
      return { felder: [M, a, so], toleranz: 0.02, falschFelder: [[0, 1 / M, "Umgekehrt"], [0, M * 1e6, "Das sind Kilometer"], [0, 4515 * weg, "Malgenommen"], [1, r * M, "Malgenommen"], [1, weg - a, "Abstand von Neptun"], [1, M / r, "Umgekehrt"], [2, so / 100, "Das sind Meter"], [2, so / 2, "Radius"], [2, so * 10, "Millimeter"]] };
    }],
    ["K2 Meldung prüfen", (f) => {
      const m = f.match(/der Planet (\S+) so groß wie der Vollmond.* hat ([\d.]+) km Durchmesser und ist ([\d.,]+) Millionen km entfernt, der Mond/);
      if (!m) return null;
      const d = z(m[2]), a = z(m[3]), fach = (DM / 384400) / (d / (a * 1e6)), nah = (384.4 * d) / DM;
      const p = PL.find((q) => q[0] === m[1]);
      // Der Planet kann der Erde wirklich so nahe (kleinster Abstand der elliptischen Bahnen, Mio. km) und so fern sein.
      const NAECHSTE = { Venus: 38, Mars: 55, Jupiter: 588, Saturn: 1195 };
      pruefe(!!p && p[1] === d && a >= NAECHSTE[m[1]] && a <= p[2] + 149.6, `K2: ${m[1]} in ${a} Millionen km Entfernung gibt es nicht`);
      return { felder: [fach, nah], toleranz: 0.2, falschFelder: [[0, 1 / fach, "Umgekehrt"], [0, d / DM, "nur die Durchmesser"], [0, (a * 1e6) / 384400, "nur die Abstände"], [1, 384.4, "steht der Mond"], [1, (384.4 * DM) / d, "Umgekehrt"], [1, Math.round(nah) * 1000, "Das sind Kilometer"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-sonnensystem", "sec-gravitation", "sec-lichtjahr", "sec-teleskope", "sec-sterne", "sec-urknall", "sec-weltbilder"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 7, brot: "2. Ein Blick ins Universum",
    klasse: 9, einheit: "kosmos-und-forschung", einheitKarte: "3. Kosmos und Forschung", praefix: "kf",
    karten: [["physik/klasse-9/kosmos-und-forschung/index.html", "universum.html", "2. Ein Blick ins Universum"]],
    optional: ["sec-urknall", "sec-weltbilder"], optionalKaesten: ["Der Urknall", "Weltbilder"],
    nurOptional: /Urknall|Marsschleife|Weltbild|[Gg]eozentrisch|[Hh]eliozentrisch|Ptolem|Kopernik/,
    formeln: ["Unser Sonnensystem", "Gravitation und Umlauf", "Fernrohre", "Lichtjahr (Lj)", "Das Leben der Sterne", "Meldungen prüfen"],
    groessen: [["Lj", /das Lichtjahr \(Lj\)/], ["Öffnung", /Entscheidend ist die Öffnung: der Durchmesser/], ["Leuchtkraft", /heißt Leuchtkraft/], ["Sonnenmassen", /misst sie in Sonnenmassen/], ["Trägheit", /wegen ihrer Trägheit geradeaus/], ["Milchstraße", /Unsere Galaxie, die Milchstraße/]],
  });
  // Kein Vorgriff: keine Winkelfunktionen und kein Logarithmus, keine Formel der Gravitationskraft, keine Keplerschen Gesetze.
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|Kosinus|\bsin\b|\bcos\b|[Ll]ogarithm|Keplersche|Gravitationskonstante|Zentripetal/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["sonnensystem", sonnensystem], ["gravitation", gravitation], ["lichtjahr", lichtjahr], ["teleskope", teleskope], ["sterne", sterne],
  ["urknall", urknall], ["weltbilder", weltbilder], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben", aufgaben],
], ".kf-kurve, .kf-achse, .kf-hilfe, .kf-h-linie, .kf-h-spur, .kf-h-breite", async (page) => {
  await setzeRegler(page, "gr-t", 60);
});
