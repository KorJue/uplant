// Fachliche Prüfung: Physik, Klasse 10, Wärmetransporte und ihre Beeinflussung, Thema 2 „Energieumwandlungen“.
//
// Nachgerechnet wird mit eigenen Verfahren und eigenen Tabellenwerten, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. UNUMKEHRBAR: Der Ball fliegt zwischen zwei Aufprallen im freien Fall (eigene Rechnung von Aufprall zu Aufprall), die drei
//      Energien ergeben immer 9,81 J, der rückwärts laufende Film ist genau das Spiegelbild.
//   2. ZUFALL: 2 hoch N, dieselben Teilchen und neue dazu, die Kurve zählt die gezeichneten Teilchen, die Häufigkeit passt zum Zufall.
//   3. MASCHINEN: E_zu = W + E_ab, Bänder im selben Maßstab, Kolben und Kurbel hängen starr zusammen.
//   4. ENTROPIE: S = E : T, Balken, Vorzeichen der Änderung.
//   5. GRENZE: Flächen T · S im Diagramm sind die Energien der Bilanz, η_max = 1 − T_k : T_h.
//   6. WÄRMEPUMPE: Energie- und Entropiebilanz, Bänder, Pfeile vom Kalten zum Warmen.
//   7. STIRLING (optional): p · V ~ T in jeder Stellung, die gezeichnete Schleife hat die angegebene Fläche (gegen ln 2 gerechnet).
//   Dazu die Beispiele, die Tabelle, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, welt, pfad, pkt, rollen, umrissFlaeche, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/waermetransporte/energieumwandlungen.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 300)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
const g = 9.81, NULL_C = 273.15;

// ════════════════ 1. Ball ════════════════

// Eigene Rechnung: die Zeiten der Aufprälle und dazwischen freier Fall aus der Scheitelhöhe h_n = 2 m · k^n.
function ballHoehe(t, k) {
  let auf = Math.sqrt(4 / g), h = 2;
  if (t < auf) return { h: 2 - 0.5 * g * t * t, scheitel: 2, n: 0 };
  for (let n = 1; n < 500; n++) {
    h *= k;
    const halb = Math.sqrt((2 * h) / g);
    if (h < 1e-4) return { h: 0, scheitel: 0, n };
    if (t < auf + 2 * halb) { const u = t - auf - halb; return { h: h - 0.5 * g * u * u, scheitel: h, n }; }
    auf += 2 * halb;
  }
  return { h: 0, scheitel: 0, n: 500 };
}
async function ball(page) {
  for (const [k, film, t] of [[0.55, "vor", 1.2], [0.85, "zurueck", 4], [0, "vor", 0.3], [0, "vor", 2], [0.85, "vor", 6], [0.55, "zurueck", 0], [0.55, "zurueck", 6], [0.85, "vor", 0], [0.55, "vor", 5.5]]) {
    await waehle(page, "ba-k", k); await waehle(page, "ba-f", film); await stelle(page, "ba-t", t);
    const wo = `Ball ${k}, ${film}, t = ${t}`, roh = await lies(page, "#ba-mount"), s = await rollen(page, "#ba-mount"), w = welt(roh), tau = (x) => (film === "vor" ? x : 6 - x);
    const b = ballHoehe(tau(t), k), [[xb, yb]] = pkt(roh, w, "ball");
    pruefe(nahe(xb, t, 0.02) && nahe(yb, b.h, 0.012), `${wo}: der Ball ist bei ${xb.toFixed(2)} s in ${yb.toFixed(3)} m statt ${b.h.toFixed(3)} m Höhe`);
    for (const [x, y] of pfad(roh, w, "bahn").filter((_, i) => i % 5 === 0)) { const soll = ballHoehe(tau(Math.min(6, Math.max(0, x))), k).h; pruefe(nahe(y, soll, 0.05), `${wo}: die Bahn zeigt bei ${x.toFixed(2)} s ${y.toFixed(3)} m statt ${soll.toFixed(3)}`); }
    const lage = 0.5 * g * b.h, bew = 0.5 * g * (b.scheitel - b.h), innen = 0.5 * g * (2 - b.scheitel);
    for (const [name, E] of [["Lage", lage], ["Bewegung", bew], ["innere", innen]]) pruefe(nahe(s[`energie-${name}`][0].height / 18, E, 0.01), `${wo}: der Balken „${name}“ zeigt ${(s[`energie-${name}`][0].height / 18).toFixed(2)} J statt ${E.toFixed(2)}`);
    pruefe(nahe(["Lage", "Bewegung", "innere"].reduce((a, n) => a + s[`energie-${n}`][0].height, 0) / 18, 9.81, 0.002), `${wo}: die Energien ergeben zusammen nicht 9,81 J`);
    const bi = await textVon(page, "#ba-bilanz"), tx = await textVon(page, "#ba-text");
    enthaelt(bi, `· ${de(b.h)} m ≈ ${de(lage, 1)} J`, wo); enthaelt(bi, `Bewegungsenergie ${de(bew, 1)} J`, wo); enthaelt(bi, `Luft ${de(innen, 1)} J mehr`, wo); enthaelt(bi, "Summe: 9,81 J", wo);
    if (film === "zurueck") enthaelt(tx, "hat das noch nie jemand gesehen", wo);
    else if (b.scheitel === 0) enthaelt(tx, "Der Ball liegt still", wo);
    else if (b.n === 0) enthaelt(tx, "fällt zum ersten Mal", wo);
    else enthaelt(tx, `Nach dem ${b.n}. Aufprall sind noch ${de(100 * k ** b.n, 0)} %`, wo);
  }
}

// ════════════════ 2. Zufall ════════════════

async function zufall(page) {
  const N = [1, 2, 3, 4, 5, 10, 20, 50, 100];
  let vorher = null;
  for (const [i, n] of N.entries()) {
    await stelle(page, "zu-n", i);
    for (const t of [0, 8, 40]) {
      await stelle(page, "zu-t", t);
      const wo = `Zufall N = ${n}, t = ${t}`, roh = await lies(page, "#zu-mount"), s = await rollen(page, "#zu-mount"), w = welt(roh);
      const feld = await page.evaluate(() => { const r = document.querySelector("#zu-mount rect.wt-feld"); return ["x", "y", "width", "height"].map((a) => Number(r.getAttribute(a))); });
      const mitte = feld[0] + feld[2] / 2, li = s.teilchen.filter((q) => q.cx < mitte).length;
      pruefe(s.teilchen.length === n, `${wo}: ${s.teilchen.length} Teilchen gezeichnet`);
      pruefe(s.teilchen.every((q) => q.cx - q.r >= feld[0] && q.cx + q.r <= feld[0] + feld[2] && q.cy - q.r >= feld[1] && q.cy + q.r <= feld[1] + feld[3]), `${wo}: ein Teilchen ist außerhalb des Kastens`);
      pruefe(s.teilchen.every((q) => /blau/.test(q.klasse) === q.cx < mitte), `${wo}: die Farbe sagt nicht, auf welcher Seite ein Teilchen ist`);
      if (t === 0) pruefe(li === n, `${wo}: am Anfang sind nicht alle links`);
      const [[xs, ys]] = pkt(roh, w, "stand");
      pruefe(nahe(xs, t, 0.05) && nahe(ys, li, 0.02 * n), `${wo}: die Kurve zeigt ${ys.toFixed(1)}, links sind ${li}`);
      const tb = await page.evaluate(() => document.querySelector("#zu-mount").textContent);
      pruefe(tb.includes(`links: ${li}`) && tb.includes(`rechts: ${n - li}`), `${wo}: die Zahlen über dem Kasten stimmen nicht`);
      if (t === 8) { if (vorher) pruefe(vorher.every((p, k) => p[0] === s.teilchen[k].cx && p[1] === s.teilchen[k].cy), `${wo}: es sind nicht dieselben Teilchen und neue dazu`); vorher = s.teilchen.map((q) => [q.cx, q.cy]); }
      const bi = await textVon(page, "#zu-bilanz"), kurve = pfad(roh, w, "verlauf"), spaet = kurve.filter(([x]) => x > 9.9), alle = spaet.filter(([, y]) => nahe(y, n, 0.02 * n)).length;
      pruefe(kurve.length === 121 && spaet.length === 101, `${wo}: die Kurve hat ${kurve.length} Punkte`);
      const p = 100 / 2 ** n;
      if (n <= 20) enthaelt(bi, `= ${de(2 ** n)} gleich wahrscheinliche Verteilungen`, wo); else pruefe(nahe(z((bi.match(/≈ ([\d,]+) · 10(\d+) gleich/) || [])[1]) * 10 ** Number((bi.match(/≈ [\d,]+ · 10(\d+) gleich/) || [])[1]), 2 ** n, 0.005 * 2 ** n), `${wo}: 2 hoch ${n} stimmt nicht — „${bi}“`);
      if (n <= 10) enthaelt(bi, `${de(p)} %`, wo);
      enthaelt(bi, `an ${alle} von 101 Zeitpunkten`, wo);
      // Gezählt ist nahe am Zufall: höchstens 6 Prozentpunkte daneben; große Zahlen kommen nie alle zurück und schwanken um die Hälfte.
      pruefe(nahe((100 * alle) / 101, p, 6), `${wo}: gezählt ${((100 * alle) / 101).toFixed(1)} %, erwartet ${p.toFixed(1)} %`);
      if (n >= 20) pruefe(alle === 0 && nahe(spaet.reduce((a, [, y]) => a + y, 0) / spaet.length, n / 2, 0.06 * n), `${wo}: im Mittel ist nicht die Hälfte links`);
    }
  }
}

// ════════════════ 3. Maschinen ════════════════

// Eigene Angaben: Temperaturen in °C und Wirkungsgrad in Prozent.
const MA = [["Dampfmaschine von James Watt", 100, 40, 3], ["Dampflokomotive", 350, 100, 10], ["Kernkraftwerk", 325, 30, 35], ["Kohlekraftwerk", 600, 30, 45], ["Gas-und-Dampf-Kraftwerk", 1500, 30, 62]];
async function maschinen(page) {
  for (const [i, E, phi] of [[3, 500, 60], [0, 1000, 0], [4, 100, 180], [2, 350, 90], [1, 750, 270], [3, 800, 350], [4, 1000, 170]]) {
    await waehle(page, "ma-m", i); await stelle(page, "ma-e", E); await stelle(page, "ma-p", phi);
    const [name, , , eta] = MA[i], wo = `Maschine ${name}, ${E} kJ, ${phi}°`, s = await rollen(page, "#ma-mount"), W = (E * eta) / 100;
    const m = s["band-zu"][0].height / E;
    pruefe(nahe(s["band-arbeit"][0].height / m, W, 0.01 * E * 0.1) && nahe(s["band-ab"][0].height / m, E - W, 0.001 * E), `${wo}: die Bänder zeigen ${(s["band-arbeit"][0].height / m).toFixed(1)} und ${(s["band-ab"][0].height / m).toFixed(1)} kJ`);
    pruefe(nahe(s["band-ab"][0].y, s["band-arbeit"][0].y + s["band-arbeit"][0].height, 0.02), `${wo}: Arbeit und Abwärme schließen nicht aneinander an`);
    // Pleuelstange starr: Abstand zwischen Kolben und Kurbelzapfen immer gleich; die Kurbel läuft auf ihrem Kreis.
    const kol = s.kolben[0], ku = s.kurbel[0], L = Math.hypot(ku.cx - kol.x, ku.cy - (kol.y + kol.height / 2));
    pruefe(nahe(L, 100, 0.03), `${wo}: die Stange ist ${L.toFixed(1)} statt 100 Bildpunkte lang`);
    pruefe(nahe(s.gas[0].x + s.gas[0].width, kol.x, 0.02), `${wo}: das Gas endet nicht am Kolben`);
    pruefe(Boolean(s.einlass) === phi < 180 && Boolean(s.auslass) === phi >= 180, `${wo}: Einlass und Auslass passen nicht zur Stellung`);
    const b = await textVon(page, "#ma-bilanz"), t = await textVon(page, "#ma-text");
    enthaelt(b, `= ${eta} %`, wo); enthaelt(b, `· ${E} kJ = ${de(W, 1)} kJ, Abwärme: ${E} kJ − ${de(W, 1)} kJ = ${de(E - W, 1)} kJ`, wo);
    pruefe(t.toLowerCase().includes(name.toLowerCase()), `${wo}: der Text nennt die Maschine nicht`);
    enthaelt(t, eta < 50 ? "Der größere Teil geht als Abwärme" : "mehr als ein Drittel als Abwärme", wo);
  }
  // Der Kolben fährt beim Ausdehnen nur nach außen.
  let alt = -1;
  for (const phi of [0, 40, 80, 120, 160, 180]) { await stelle(page, "ma-p", phi); const x = (await rollen(page, "#ma-mount")).kolben[0].x; pruefe(x > alt, `Maschine: bei ${phi}° fährt der Kolben beim Ausdehnen zurück`); alt = x; }
}

// ════════════════ 4. Entropie ════════════════

async function entropie(page) {
  for (const [Th, Tk, E, r] of [[600, 300, 600, "vor"], [1200, 250, 1000, "zurueck"], [1200, 250, 1000, "vor"], [360, 350, 100, "vor"], [360, 350, 100, "zurueck"], [840, 290, 350, "vor"]]) {
    await stelle(page, "en-h", Th); await stelle(page, "en-k", Tk); await stelle(page, "en-e", E); await waehle(page, "en-r", r);
    const wo = `Entropie ${Th} K, ${Tk} K, ${E} kJ, ${r}`, s = await rollen(page, "#en-mount"), Sh = Math.round((E * 1000) / Th), Sk = Math.round((E * 1000) / Tk);
    const [vor, nach] = r === "vor" ? [Sh, Sk] : [Sk, Sh], m = s.vorher[0].width / vor;
    pruefe(nahe(m, 0.08, 1e-4) && nahe(s.danach[0].width / m, nach, 0.6) && s.vorher[0].x === s.danach[0].x, `${wo}: die Balken zeigen ${(s.vorher[0].width / 0.08).toFixed(0)} und ${(s.danach[0].width / 0.08).toFixed(0)} J/K statt ${vor} und ${nach}`);
    const breite = await page.evaluate(() => [...document.querySelectorAll("#en-mount text")].every((x) => { const b = x.getBBox(); return b.x >= 0 && b.x + b.width <= 600; }));
    pruefe(breite, `${wo}: eine Beschriftung ragt aus dem Bild`);
    const pf = s.energie[0];
    pruefe(Math.sign(pf.x2 - pf.x1) === (r === "vor" ? 1 : -1), `${wo}: der Pfeil der Energie zeigt in die falsche Richtung`);
    const b = await textVon(page, "#en-bilanz"), t = await textVon(page, "#en-text"), bild = await page.evaluate(() => document.querySelector("#en-mount").textContent);
    enthaelt(b, `${de(Sh)} J/K kalter Körper`, wo); enthaelt(b, `${de(Sk)} J/K`, wo);
    if (r === "vor") { enthaelt(b, `Entropie entsteht: ${de(Sk)} − ${de(Sh)} = ${de(Sk - Sh)} J/K`, wo); enthaelt(bild, `neu entstanden: ${de(Sk - Sh)} J/K`, wo); }
    else { enthaelt(b, `= −${de(Sk - Sh)} J/K`, wo); enthaelt(bild, `müsste verschwinden: ${de(Sk - Sh)} J/K`, wo); enthaelt(t, "Das kommt nie vor", wo); }
  }
}

// ════════════════ 5. Höchster Wirkungsgrad ════════════════

async function grenze(page) {
  for (const [Th, Tk, a] of [[800, 300, 0], [500, 330, 50], [1400, 270, 0], [500, 330, 0], [880, 300, 25], [1400, 330, 50]]) {
    await stelle(page, "gz-h", Th); await stelle(page, "gz-k", Tk); await stelle(page, "gz-a", a);
    const wo = `Grenze ${Th} K, ${Tk} K, ${a} %`, roh = await lies(page, "#gz-mount"), s = await rollen(page, "#gz-mount"), w = welt(roh);
    const F = (q) => (q.width / w.sx) * (q.height / w.sy), S = 1000 / Th, ab = Tk * S * (1 + a / 100), W = 1000 - ab;
    pruefe(nahe(F(s.zugefuehrt[0]), 1000, 1.5) && nahe(w.Y(s.zugefuehrt[0].y), Th, 1), `${wo}: das ganze Rechteck hat ${F(s.zugefuehrt[0]).toFixed(1)} kJ`);
    pruefe(nahe(F(s.arbeit[0]), W, 1.5), `${wo}: die grüne Fläche hat ${F(s.arbeit[0]).toFixed(1)} kJ statt ${W.toFixed(1)}`);
    pruefe(nahe(F(s.abwaerme[0]) + (a ? F(s.zusatz[0]) : 0), ab, 1.5), `${wo}: die rote Fläche hat nicht ${ab.toFixed(1)} kJ`);
    if (a) pruefe(nahe(F(s.entgangen[0]), F(s.zusatz[0]), 1.5), `${wo}: die entgangene Arbeit ist nicht so groß wie die zusätzliche Abwärme`);
    else pruefe(!s.entgangen && !s.zusatz, `${wo}: ohne zusätzliche Entropie geht Arbeit verloren`);
    const breite = await page.evaluate(() => [...document.querySelectorAll("#gz-mount text")].every((x) => { const b = x.getBBox(); return b.x >= 0 && b.x + b.width <= 600; }));
    pruefe(breite, `${wo}: eine Beschriftung ragt aus dem Bild`);
    const b = await textVon(page, "#gz-bilanz"), t = await textVon(page, "#gz-text");
    enthaelt(b, `${de(S, 3)} kJ/K`, wo); enthaelt(b, `${de(ab, 0)} kJ, Arbeit: 1000 kJ − ${de(ab, 0)} kJ = ${de(W, 0)} kJ`, wo);
    enthaelt(b, `η = ${de(W / 10, 1)} %`, wo); pruefe(b.endsWith(`${de(100 * (1 - Tk / Th), 1)} %`), `${wo}: η_max ist nicht ${de(100 * (1 - Tk / Th), 1)} % — „${b}“`);
    if (a) enthaelt(t, `bleiben ${de(W, 0)} kJ statt ${de(1000 * (1 - Tk / Th), 0)} kJ`, wo); else enthaelt(t, `müssen ${de(ab, 0)} kJ als Abwärme hinaus`, wo);
  }
}

// ════════════════ 7. Stirling (optional) ════════════════

async function stirling(page) {
  for (const [phi, Th] of [[0, 600], [40, 600], [90, 600], [130, 900], [180, 400], [220, 750], [270, 600], [320, 900], [350, 400]]) {
    await stelle(page, "sm-p", phi); await stelle(page, "sm-h", Th);
    const wo = `Stirling ${phi}°, ${Th} K`, roh = await lies(page, "#sm-mount"), s = await rollen(page, "#sm-mount"), w = welt(roh), [[V, p]] = pkt(roh, w, "zustand");
    const im = await page.evaluate(() => document.querySelector("#sm-mount").textContent), T = z((im.match(/T = (\d+) K/) || [])[1]);
    // Gasgleichung: p · V : T ist immer 1 bar · 2 l : 300 K.
    pruefe(nahe((p * V) / T, 2 / 300, 0.0001), `${wo}: p · V : T ist nicht dieselbe Zahl (p = ${p.toFixed(2)}, V = ${V.toFixed(2)}, T = ${T})`);
    const sch = Math.floor(phi / 90);
    pruefe([T === Th, nahe(V, 2, 0.01), T === 300, nahe(V, 1, 0.01)][sch], `${wo}: in Schritt ${sch + 1} bleibt nicht gleich, was gleich bleiben muss`);
    // Volumen im Bild: heißes und kaltes Gas zusammen (60 Bildpunkte je Liter); dazwischen der Verdränger, dahinter der Kolben.
    const h = s["gas-heiss"][0], k = s["gas-kalt"][0], v = s.verdraenger[0], kol = s.arbeitskolben[0];
    pruefe(nahe((h.width + k.width) / 60, V, 0.01), `${wo}: im Zylinder sind ${((h.width + k.width) / 60).toFixed(2)} l statt ${V.toFixed(2)}`);
    pruefe(nahe(v.x, h.x + h.width, 0.02) && nahe(k.x, v.x + v.width, 0.02) && nahe(kol.x, k.x + k.width, 0.02), `${wo}: Gas, Verdränger und Kolben schließen nicht aneinander an`);
    pruefe(sch === 0 ? k.width < 0.01 : sch === 2 ? h.width < 0.01 : true, `${wo}: das Gas ist auf der falschen Seite`);
    // Je größer der Anteil des Gases auf der heißen Seite, desto wärmer ist es — beim Verschieben wächst beides im selben Verhältnis.
    const warm = 300 + ((Th - 300) * h.width) / (h.width + k.width);
    pruefe(nahe(T, warm, 1), `${wo}: ${((100 * h.width) / (h.width + k.width)).toFixed(0)} % des Gases sind auf der heißen Seite, das passt nicht zu ${T} K`);
    // Die gezeichnete Schleife: Fläche nach Gauß, dagegen 2 bar · l · (T_h − 300) : 300 · ln 2.
    const A = umrissFlaeche(pfad(roh, w, "schleife")).flaeche, soll = 2 * ((Th - 300) / 300) * Math.log(2), b = await textVon(page, "#sm-bilanz");
    pruefe(nahe(A, soll, 0.012), `${wo}: die Schleife hat ${A.toFixed(3)} bar · l statt ${soll.toFixed(3)}`);
    enthaelt(b, `≈ ${de(soll)} bar · l ≈ ${de(soll * 100, 0)} J`, wo);
    pruefe(nahe(z((b.match(/p ≈ ([\d,]+) bar/) || [])[1]), p, 0.02), `${wo}: der Druck in der Bilanz ist nicht der gezeichnete`);
    enthaelt(im, `Schritt ${sch + 1} von 4`, wo);
  }
}

// ════════════════ 6. Wärmepumpe ════════════════

async function pumpe(page) {
  for (const [art, Th, Tk] of [["pumpe", 308, 273], ["schrank", 303, 283], ["pumpe", 333, 258], ["schrank", 308, 258], ["pumpe", 303, 283]]) {
    await waehle(page, "wp-a", art); await stelle(page, "wp-h", Th); await stelle(page, "wp-k", Tk);
    const wo = `Wärmepumpe ${art}, ${Th} K, ${Tk} K`, s = await rollen(page, "#wp-mount"), m = s["band-strom"][0].height, warm = s["band-warm"][0].height / m, kalt = s["band-kalt"][0].height / m;
    pruefe(nahe(warm, 1 + kalt, 0.002), `${wo}: ${kalt.toFixed(2)} + 1 ist nicht ${warm.toFixed(2)}`);
    pruefe(nahe(s["band-strom"][0].y, s["band-warm"][0].y, 0.02) && nahe(s["band-kalt"][0].y, s["band-strom"][0].y + m, 0.02), `${wo}: die Bänder schließen nicht aneinander an`);
    pruefe(nahe(warm, 0.45 * (Th / (Th - Tk)), 0.003), `${wo}: die Leistungszahl ist ${warm.toFixed(2)}`);
    // Alle drei Pfeile zeigen zur Maschine hin oder von ihr weg nach rechts, also vom Kalten zum Warmen, und liegen in ihrem Band.
    for (const [p, bd] of [["pfeil-kalt", "band-kalt"], ["pfeil-strom", "band-strom"], ["pfeil-warm", "band-warm"]]) { const q = s[p][0], r = s[bd][0]; pruefe(q.x2 > q.x1 + 20 && nahe(q.y1, r.y + r.height / 2, 0.05) && nahe(q.y1, q.y2, 0.01) && q.x1 >= r.x && q.x2 <= r.x + r.width, `${wo}: ${p} liegt nicht in seinem Band oder zeigt falsch`); }
    // Entropie: Auf der warmen Seite kommt nie weniger an, als auf der kalten aufgenommen wurde; beim Grenzfall genau gleich viel.
    const max = Th / (Th - Tk);
    pruefe(warm / Th > kalt / Tk && nahe(max / Th, (max - 1) / Tk, 1e-9), `${wo}: die Entropie nähme ab`);
    const b = await textVon(page, "#wp-bilanz"), t = await textVon(page, "#wp-text"), bild = await page.evaluate(() => document.querySelector("#wp-mount").textContent);
    pruefe(new RegExp(`[=≈] ${de(max)} übliche Anlage`).test(b), `${wo}: höchstens möglich sind ${de(max)} — „${b.slice(0, 120)}“`); enthaelt(b, `Leistungszahl ≈ ${de(warm)}`, wo); enthaelt(b, `kommen ${de(warm)} kWh an: 1 kWh vom Antrieb und ${de(kalt)} kWh von der kalten Seite`, wo);
    enthaelt(bild, art === "pumpe" ? `an die Heizung: ${de(warm)} kWh` : `aus dem Innenraum: ${de(kalt)} kWh`, wo);
    enthaelt(t, art === "pumpe" ? "Je kleiner der Temperaturunterschied" : "Bei offener Tür wird die Küche also wärmer", wo);
  }
}

// ════════════════ Tabelle und Beispiele ════════════════

async function beispiele(page) {
  const hat = async (sec, art, liste, n = 0) => { const t = await kasten(page, sec, art, n); for (const x of liste) pruefe(t.includes(x), `Beispiel in ${sec} (${art}): „${x}“ fehlt — „${t.slice(0, 320)}“`); };
  const tab = await page.evaluate(() => [...document.querySelector("#sec-grenze .wt-tabelle").rows].slice(1).map((r) => [...r.cells].map((c) => c.textContent.trim())));
  pruefe(tab.length === MA.length, `Tabelle der Maschinen: ${tab.length} Zeilen`);
  tab.forEach(([n, h, k, max, ist], i) => { const [name, th, tk, eta] = MA[i]; const e = 100 * (1 - (tk + NULL_C) / (th + NULL_C)); pruefe(n === name && z(h.replace(" °C", "")) === th && z(k.replace(" °C", "")) === tk && nahe(z(max.replace(" %", "")), e, 0.5) && z(ist.replace(" %", "")) === eta && eta < e, `Tabelle der Maschinen, ${n}: ${h}, ${k}, ${max}, ${ist} — höchstens möglich sind ${e.toFixed(1)} %`); });

  await hat("sec-irreversibel", "beispiel-box", [`= ${de(0.5 * g * 2)} J`, `≈ ${(0.55 * 9.81).toFixed(2).replace(".", ",")} J`, `= ${de(2 * 0.55, 1)} m`, `Die anderen ${de(9.81 - 5.4)} J`]);
  pruefe(nahe(2 ** 100, 1.27e30, 0.005e30) && nahe(13.8e9 * 365.25 * 86400, 4.4e17, 0.05e17), "Beispiel Zufall: 2 hoch 100 oder das Alter des Universums stimmt nicht");
  await hat("sec-zufall", "beispiel-box", ["2100 ≈ 1,27 · 1030", "4,4 · 1017 Sekunden", "4,4 · 1026 Blicke", "mehr als 1021 Teilchen"]);
  pruefe((101325 * 2e-4) / (1.380649e-23 * 293) > 1e21, "Beispiel Zufall: ein Glas Luft (0,2 l) hat nicht mehr als 10²¹ Teilchen");
  await hat("sec-maschinen", "beispiel-box", [`W = 0,45 · 500 kJ = ${de(225)} kJ`, `= ${de(275)} kJ`, `≈ ${de(1 / 0.45)} kWh`]);
  await hat("sec-entropie", "beispiel-box", [`≈ ${de(1e5 / 293, 0)} kJ/K`, `≈ ${de(1e5 / 273, 0)} kJ/K`, `rund ${de(1e5 / 273 - 1e5 / 293, 0)} kJ/K`]);
  pruefe(nahe(278.3 * (1 - 0.3) ** 0.25, 255, 1), "Hinweis Entropie: Die Erde strahlt nicht bei rund 255 K");
  const e = 1 - 303 / 873;
  await hat("sec-grenze", "beispiel-box", [`≈ ${de(e, 3)} = ${de(100 * e, 1)} %`, `0,45 : 0,653 ≈ ${de(45 / e, 0)} %`, `≈ ${de((1000 * 303) / 873, 0)} kJ`]);
  await hat("sec-grenze", "achtung-box", [`1 − 30 : 600 = ${de(100 * (1 - 30 / 600), 0)} %`]);
  await hat("sec-stirling", "beispiel-box", ["bei 1 l und 300 K 2 bar", "bei 1 l und 600 K 4 bar", "bei 2 l und 600 K 2 bar", `rund ${de(2 * Math.log(2))} bar · l, also etwa ${de(200 * Math.log(2), 0)} J`]);
  await hat("sec-waermepumpe", "beispiel-box", [`8000 kWh : 4 = ${de(2000)} kWh`, `${de(6000)} kWh kommen aus der Umgebung`, `8000 kWh : 0,95 ≈ ${de(8000 / 0.95, 0)} kWh Gas`, `2000 kWh : 0,5 = ${de(2000 / 0.5)} kWh Gas`]);
  await hat("sec-waermepumpe", "achtung-box", ["macht aus 1 kWh nicht 4 kWh", "3 kWh + 1 kWh = 4 kWh"]);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-irreversibel": (o) => /Die Energiebilanz könnte stimmen/.test(o),
    "quiz-zufall": (o) => { const m = o.match(/^1 : (\d+)$/); return Number(m[1]) === 2 ** 10; },
    "quiz-maschinen": (o) => { const m = o.match(/Wirkungsgrad (\d+) %, (\d+) kJ/); return Number(m[1]) === (100 * 240) / 800 && Number(m[2]) === 800 - 240; },
    "quiz-entropie": (o) => /Die des Tees nimmt ab, die des Zimmers nimmt stärker zu/.test(o),
    "quiz-grenze": (o) => /^Unmöglich: Mehr als 50 %/.test(o) && nahe(1 - 300 / 600, 0.5, 1e-9),
    "quiz-stirling": (o) => /heiß mit großem Druck ausdehnt und kalt mit kleinem Druck/.test(o),
    "quiz-waermepumpe": (o) => /Aus der kalten Umgebung/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// werkzeug-streuung.js mit 20 Zügen: n ≈ 165, 42, 102, 70, 21, 109, 306, 262, 132, 337, 49, 1742
const SCHRANKE = [14, 10, 12, 11, 7, 13, 15, 15, 13, 15, 10, 17];
async function aufgaben(page) {
  const auf = [
    ["E1 Wirkungsgrad", (f) => {
      const m = f.match(/nimmt ([\d.,]+) kJ auf und gibt ([\d.,]+) kJ als Abwärme ab/);
      if (!m) return null;
      const E = z(m[1]), ab = z(m[2]), eta = (100 * (E - ab)) / E;
      return { richtig: eta, toleranz: 0.11, falsch: [[100 - eta, "Anteil der Abwärme"], [E - ab, "die Arbeit in Kilojoule"], [eta / 100, "Das ist die Dezimalzahl"], [(100 * (E - ab)) / ab, "nicht durch die Abwärme"]] };
    }],
    ["E2 Entropie", (f) => {
      const m = f.match(/mit (−?\d+) °C nimmt ([\d.,]+) kJ auf oder gibt sie ab/);
      if (!m) return null;
      const c = z(m[1]), E = z(m[2]), T = c + 273;
      return { richtig: (E * 1000) / T, toleranz: 0.021, falsch: [[c > 0 ? (E * 1000) / c : NaN, "Rechne in Kelvin"], [E / T, "Kilojoule je Kelvin"], [E * T, "Geteilt, nicht malgenommen"]].filter((x) => Number.isFinite(x[0])) };
    }],
    ["E3 Strom", (f) => {
      const m = f.match(/braucht im Jahr ([\d.]+) kWh zum Heizen\. .* Leistungszahl ([\d,]+) liefert/);
      if (!m) return null;
      const Q = z(m[1]), n = z(m[2]), W = Q / n;
      return { richtig: W, toleranz: 1.1, falsch: [[Q * n, "Umgekehrt"], [Q - W, "der Teil aus der Umgebung"], [Q / (n + 1), "durch die Leistungszahl selbst"], [Q / (n - 1), "mit der elektrischen"]] };
    }],
    ["M1 Ball", (f) => {
      const m = f.match(/\(([\d,]+) kg\) fällt aus ([\d,]+) m Höhe und springt wieder ([\d,]+) m hoch/);
      if (!m) return null;
      const kg = z(m[1]), a = z(m[2]), b = z(m[3]);
      return { richtig: kg * g * a - kg * g * b, toleranz: 0.06, falsch: [[kg * g * a, "die ganze Lageenergie"], [kg * g * b, "die übrig ist"], [g * (a - b), "Die Masse fehlt"], [kg * (a - b), "Der Ortsfaktor"]] };
    }],
    ["M2 Verteilungen", (f) => {
      const m = f.match(/(\d+) (Teilchen|Münzen)/);
      if (!m) return null;
      const n = Number(m[1]), gut = /derselben Hälfte/.test(f) ? 2 : 1;
      // Alle Verteilungen wirklich aufzählen.
      let alle = 0, passt = 0;
      for (let k = 0; k < 1 << n; k++) { alle++; if (k === 0 || (gut === 2 && k === (1 << n) - 1)) passt++; }
      const p = (100 * passt) / alle;
      return { felder: [alle, p], toleranz: 1e-6, falschFelder: [[0, 2 * n, "Nicht mal, sondern hoch"], ...(n === 4 ? [] : [[0, n * n, "nicht N hoch 2"]]), [0, alle / 2, "Eine Verdopplung fehlt"], [1, (100 * passt) / (2 * n), "nicht 2 · N"], [1, p / 100, "Das ist die Dezimalzahl"], [1, gut === 2 ? p / 2 : 2 * p, gut === 2 ? "Es gibt zwei solche" : "Nur eine Verteilung"]] };
    }],
    ["M3 Kühlgerät", (f) => {
      const m = f.match(/an einem Tag ([\d,]+) kWh elektrische Energie auf und gibt ([\d,]+) kWh an/);
      if (!m) return null;
      const W = z(m[1]), w = z(m[2]), k = w - W;
      return { felder: [k, w / W], toleranz: 1e-6, falschFelder: [[0, w + W, "Abziehen"], [0, w, "an die warme Seite geht"], [1, W / w, "Umgekehrt"], [1, k / W, "nimmt die warme Seite"], [1, k, "nicht abziehen"]] };
    }],
    ["S1 Neue Entropie", (f) => {
      const m = f.match(/mit (\d+) °C gibt ([\d.,]+) kJ an .+? mit (−?\d+) °C ab/);
      if (!m) return null;
      const h = Number(m[1]), E = z(m[2]) * 1000, k = z(m[3]), Sh = E / (h + 273), Sk = E / (k + 273);
      return { felder: [Sh, Sk - Sh], toleranz: 1e-6, falschFelder: [[0, E / h, "Rechne in Kelvin"], [0, Sh / 1000, "Kilojoule je Kelvin"], [0, Sk, "beim kalten Körper"], [1, Sk, "die der kalte Körper bekommt"], [1, Sk + Sh, "abziehen, nicht addieren"], [1, E / (h - k), "Erst jede Entropie einzeln"]] };
    }],
    ["S2 Höchstens", (f) => {
      const m = f.match(/nimmt bei ([\d.]+) °C Energie auf und gibt Abwärme bei (\d+) °C ab\. .* von ([\d.,]+) kJ wird/);
      if (!m) return null;
      const h = z(m[1]), k = Number(m[2]), E = z(m[3]), S = E / (h + 273), ab = S * (k + 273), eta = (100 * (E - ab)) / E;
      return { felder: [eta, ab], toleranz: 1e-6, falschFelder: [[0, 100 * (1 - k / h), "Rechne in Kelvin"], [0, 100 - eta, "mindestens Abwärme"], [0, 100 * ((h + 273) / (k + 273) - 1), "Temperatur der heißen Seite"], [0, eta / 100, "Das ist die Dezimalzahl"], [1, E - ab, "größte mögliche Arbeit"], [1, E * (1 - k / h), "Rechne in Kelvin"]] };
    }],
    ["S3 Leistungszahl", (f) => {
      const m = f.match(/mit (−?\d+) °C und liefert sie bei (\d+) °C .* erreicht (\d+) % davon/);
      if (!m) return null;
      // Aus der Entropiebilanz: Für 1 J auf der warmen Seite kommen höchstens T_k : T_h von der kalten; der Rest ist Antrieb.
      const k = z(m[1]), h = Number(m[2]), a = Number(m[3]) / 100, kalt = (k + 273) / (h + 273), n = 1 / (1 - kalt);
      return { felder: [n, a * n], toleranz: 1e-6, falschFelder: [...(k === 0 ? [] : [[0, h / (h - k), "die Kelvin-Temperatur"]]), [0, n - 1, "der warmen Seite"], [0, 1 / n, "Wirkungsgrad einer thermischen"], [0, 1 / kalt, "durch den Temperaturunterschied"], [1, n, "nur einen Teil davon"], [1, n / a, "malnehmen, nicht teilen"]] };
    }],
    ["K1 Kraftwerk", (f) => {
      const m = f.match(/in jeder Sekunde ([\d.,]+) MJ elektrische Energie; sein Wirkungsgrad ist ([\d,]+) %\. .* um (\d+) K erwärmen/);
      if (!m) return null;
      const P = z(m[1]), eta = z(m[2]) / 100, dT = Number(m[3]), zu = P / eta, ab = zu - P, t = ab / (4.19 * dT);
      return { felder: [zu, ab, t], toleranz: 1e-6, falschFelder: [[0, P * eta, "Umgekehrt"], [0, P * (1 + eta), "Anteil an der zugeführten"], [1, zu, "Das ist die zugeführte Energie"], [1, zu + P, "nicht addieren"], [1, P * (1 - eta), "der Rest der zugeführten"], [2, zu / (4.19 * dT), "Nur die Abwärme"], [2, ab / 4.19, "durch ΔT teilen"], [2, ab / dT, "Die Wärmekapazität"], [2, t * 1000, "Kilogramm"]] };
    }],
    ["K2 Wie heiß", (f) => {
      const m = f.match(/ihre Abwärme bei (\d+) °C ab\. .* soll ([\d,]+) % betragen.* verrichtet sie mit ([\d.,]+) kJ\?/);
      if (!m) return null;
      const k = Number(m[1]), eta = z(m[2]) / 100, E = z(m[3]), Tk = k + 273, Th = Tk / (1 - eta), W = 0.6 * eta * E;
      pruefe(nahe(1 - Tk / Th, eta, 1e-9), "K2: die Probe geht nicht auf");
      return { felder: [Th, Th - 273, W], toleranz: 1e-6, falschFelder: [[0, Tk / eta, "Anteil der Abwärme"], [0, Tk * (1 + eta), "Löse"], [0, k / (1 - eta), "Rechne in Kelvin"], [1, Th, "Temperatur in Kelvin"], [1, Th + 273, "nicht addieren"], [2, eta * E, "nur 60 %"], [2, 0.6 * E, "nicht von der ganzen"], [2, E * (1 - eta), "die Abwärme im besten Fall"]] };
    }],
    ["K3 Wärmepumpe oder Kessel", (f) => {
      const m = f.match(/braucht im Jahr ([\d.]+) kWh zum Heizen\. .* Leistungszahl ([\d,]+), eine Kilowattstunde Strom kostet ([\d,]+) €\. .* Wirkungsgrad (\d+) %, eine Kilowattstunde Gas kostet ([\d,]+) €/);
      if (!m) return null;
      const Q = z(m[1]), n = z(m[2]), s = z(m[3]), eta = Number(m[4]) / 100, gp = z(m[5]), W = Q / n, G = Q / eta;
      pruefe(G * gp > W * s, "K3: die Wärmepumpe wäre teurer");
      return { felder: [W, G, G * gp - W * s], toleranz: 1e-6, falschFelder: [[0, Q * n, "Teilen"], [0, Q - W, "der Teil aus der Umgebung"], [1, Q * eta, "Umgekehrt"], [1, Q, "kommen nur"], [2, G * gp, "Das sind die Gaskosten"], [2, W * s, "Das sind die Stromkosten"], [2, G * gp - Q * s, "nicht die ganze Heizenergie"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-irreversibel", "sec-zufall", "sec-maschinen", "sec-entropie", "sec-grenze", "sec-waermepumpe", "sec-stirling"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 7, brot: "2. Energieumwandlungen",
    klasse: 10, einheit: "waermetransporte", einheitKarte: "1. Wärmetransporte und ihre Beeinflussung", praefix: "wt",
    karten: [["physik/klasse-10/waermetransporte/index.html", "energieumwandlungen.html", "2. Energieumwandlungen"]],
    optional: ["sec-stirling"], optionalKaesten: ["Stirlingmotor"],
    nurOptional: /Stirling|Verdränger|p-V-Diagramm|Versuch(?:e)? von (?:Mayer|Joule)/,
    formeln: ["Unumkehrbare Vorgänge", "Thermische Maschinen", "Entropie", "Höchstmöglicher Wirkungsgrad", "Kühlschrank und Wärmepumpe", "Leistungszahl"],
    groessen: [["W", /verrichten damit Arbeit W/], ["η", /Der Wirkungsgrad η/], ["S", /die Entropie S\./], ["J/K", /Joule je Kelvin \(J\/K\)/], ["N Teilchen", /alle N Teilchen sind links/], ["Abwärme", /als Abwärme ab/], ["Leistungszahl", /sagt die Leistungszahl/]],
  });
  // Kein Vorgriff: keine Integrale und kein Logarithmus für die Arbeit des Stirlingmotors, kein „Carnot-Prozess“.
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Integral|[Ll]ogarithm|Carnot-Prozess|Hauptsatz|Boltzmann|perpetuum/i);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
  // Zahlen der Kontrollfragen, Texte und Tabellen sagen nie „Carnot“ ohne die Jahreszahl der Entdeckung.
  pruefe(/Sadi Carnot 1824/.test(t), "Gerüst: der Satz zu Carnot fehlt");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["ball", ball], ["zufall", zufall], ["maschinen", maschinen], ["entropie", entropie], ["grenze", grenze], ["stirling", stirling],
  ["pumpe", pumpe], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben", aufgaben],
], ".wt-kurve, .wt-achse, .wt-hilfe, .wt-boden, .wt-rahmen, .wt-flaeche", async (page) => {
  await setzeRegler(page, "gz-a", 25); await waehle(page, "en-r", "zurueck");
});
