// Fachliche Prüfung: Physik, Klasse 8, Dynamische Prozesse, Thema 3 „Werkzeuge erleichtern die Arbeit“.
//
// Nachgerechnet wird mit eigenen Formeln, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. SCHIEFE EBENE: Rampe mit Höhe 1 m und Länge l, Kraftpfeile, Rechtecke Kraft · Weg gleich groß, Hyperbel, Bilanz.
//   2. ARBEIT: sechs Rechtecke gleicher Fläche F_G · h, das eingestellte grün, Hyperbel, Bilanz in Joule.
//   3. HEBEL: Arme aus den Marken auf dem Balken, Gleichgewicht F₁ · a₁ = F₂ · a₂, Drehung um den Drehpunkt,
//      Wege der Enden im Verhältnis der Arme.
//   4. FLASCHENZUG: n tragende Seilstücke, Hubhöhe an der Skala, Seilweg n · h an der Hand, F = F_G : n.
//   5. ANHALTEWEG (optional): Rechteck und Dreieck im v-t-Diagramm, Balken auf der Straße, Bilanz.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, rollen, welt, weltY, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-8/dynamische-prozesse/kraftwandler.html";
const G = 9.81;

function weltX(s) {
  const m = [...s.marken].sort((a, b) => a.wert - b.wert), a = m[0], b = m[m.length - 1];
  const sx = (b.x - a.x) / (b.wert - a.wert);
  return { sx, X: (px) => a.wert + (px - a.x) / sx };
}
const laenge = (l) => Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
const flaeche = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0)) / 2;

// ════════════════ 1. Schiefe Ebene ════════════════

async function schiefeEbene(page) {
  for (const [lw, fw] of [[2, 600], [1, 800], [5, 200], [3.25, 450], [4, 750]]) {
    const l = await setzeRegler(page, "se-l", lw), FG = await setzeRegler(page, "se-fg", fw), F = (FG * 1) / l, wo = `schiefe Ebene l = ${l}, F_G = ${FG}`;
    const s = await lies(page, "#se-mount");
    const rampe = s.linien.find((x) => x.rolle === "rampe");
    // Maßstäblich: Höhe und Länge der gezeichneten Rampe im Verhältnis 1 : l.
    pruefe(!!rampe && nahe(laenge(rampe) / Math.abs(rampe.y2 - rampe.y1), l, 0.002), `${wo}: die gezeichnete Rampe ist nicht l = ${l} m lang bei 1 m Höhe`);
    const kraft = s.linien.find((x) => x.rolle === "kraft"), gew = s.linien.find((x) => x.rolle === "gewicht");
    pruefe(nahe(laenge(kraft) / laenge(gew), F / FG, 0.002) && nahe(laenge(gew) / 0.08, FG, 0.5), `${wo}: die Pfeile stehen nicht im Verhältnis F : F_G = 1 : ${l}`);
    // Der Kraftpfeil zeigt die Rampe hinauf.
    const r = [rampe.x2 - rampe.x1, rampe.y2 - rampe.y1], k = [kraft.x2 - kraft.x1, kraft.y2 - kraft.y1];
    pruefe(Math.abs(r[0] * k[1] - r[1] * k[0]) / (laenge(rampe) * laenge(kraft)) < 1e-3 && r[0] * k[0] + r[1] * k[1] > 0, `${wo}: der Kraftpfeil zeigt nicht die Rampe hinauf`);
    const sv = await lies(page, '#se-mount g[data-diagramm="kraft-weg"]'), w = welt(sv);
    const R = (rr) => { const e = sv.rects.find((q) => q.rolle === rr); return e ? [w.X(e.x + e.b) - w.X(e.x), w.Y(e.y) - w.Y(e.y + e.h)] : [NaN, NaN]; };
    const [bs, hs] = R("rechteck-senkrecht"), [br, hr] = R("rechteck-rampe");
    pruefe(nahe(bs, 1, 0.005) && nahe(hs, FG, 1) && nahe(br, l, 0.005) && nahe(hr, F, 1) && nahe(br * hr, bs * hs, FG * 0.005), `${wo}: die Rechtecke sind nicht 1 m × ${FG} N und ${l} m × ${F.toFixed(1)} N`);
    const hy = pfad(sv, w, "hyperbel");
    pruefe(hy.length > 100 && hy.every(([x, y]) => nahe(x * y, FG, FG * 0.02)), `${wo}: die Kurve ist nicht F · s = ${FG} N · m`);
    const B = (rr) => rolle(page, "#se-bilanz", rr);
    pruefe(trifft(await B("f"), F, 2) && trifft(await B("fl"), FG, 2) && trifft(await B("fgh"), FG, 0), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-schiefe-ebene");
  pruefe(bsp.includes("F = 900 N · 0,5 m : 6 m = 75 N") && (900 * 0.5) / 6 === 75 && 75 < 900 / 10 && 6 / 0.5 === 12 && bsp.includes("zwölfmal"), "schiefe Ebene: das Beispiel rechnet falsch");
}

// ════════════════ 2. Goldene Regel und Arbeit ════════════════

async function arbeit(page) {
  for (const [fw, hw, nw] of [[600, 2, 3], [1000, 3, 6], [100, 0.5, 1], [850, 1.5, 4]]) {
    const FG = await setzeRegler(page, "ar-fg", fw), h = await setzeRegler(page, "ar-h", hw), n = await setzeRegler(page, "ar-n", nw), wo = `Arbeit F_G = ${FG}, h = ${h}, n = ${n}`;
    const W = FG * h;
    const sv = await lies(page, '#ar-mount g[data-diagramm="arbeit"]'), w = welt(sv);
    const flaechen = sv.rects.map((e) => ({ rolle: e.rolle, b: w.X(e.x + e.b) - w.X(e.x), h: w.Y(e.y) - w.Y(e.y + e.h) }));
    pruefe(flaechen.length === 6, `${wo}: ${flaechen.length} Rechtecke statt 6`);
    for (const r of flaechen) {
      const k = r.rolle === "rechteck" ? n : Number(r.rolle.split("-")[1]);
      pruefe(nahe(r.b, k * h, 0.01) && nahe(r.h, FG / k, 1.5) && nahe(r.b * r.h, W, W * 0.01), `${wo}: das Rechteck für n = ${k} ist nicht ${k * h} m × ${(FG / k).toFixed(1)} N`);
    }
    const [p] = pkt(sv, w, "jetzt");
    pruefe(!!p && nahe(p[0], n * h, 0.01) && nahe(p[1], FG / n, 1.5), `${wo}: der Punkt steht falsch`);
    const B = (rr) => rolle(page, "#ar-bilanz", rr);
    pruefe(trifft(await B("f"), FG / n, 2) && trifft(await B("s"), n * h, 1) && trifft(await B("w"), W, 2) && trifft(await B("hub"), W, 2), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-arbeit");
  pruefe(bsp.includes("50 kg · 9,81 N/kg = 490,5 N") && bsp.includes("490,5 N · 3 m = 1471,5 J") && nahe(50 * G, 490.5, 1e-9) && nahe(490.5 * 3, 1471.5, 1e-9), "Arbeit: das Beispiel rechnet falsch");
}

// ════════════════ 3. Hebel ════════════════

async function hebel(page) {
  for (const [f2, a2w, a1w, gw] of [[300, 0.5, 1.5, 0], [400, 1.5, 2, 20], [400, 1.5, 0.5, 10], [50, 0.25, 2, 6], [250, 1, 1, 14]]) {
    const F2 = await setzeRegler(page, "he-f2", f2), a2 = await setzeRegler(page, "he-a2", a2w), a1 = await setzeRegler(page, "he-a1", a1w), g = await setzeRegler(page, "he-w", gw);
    const F1 = (F2 * a2) / a1, wo = `Hebel F₂ = ${F2}, a₂ = ${a2}, a₁ = ${a1}, ${g}°`;
    const s = await lies(page, "#he-mount");
    const dreh = s.punkte.find((q) => q.rolle === "drehpunkt");
    // Arme aus den Marken auf dem Balken: Abstand längs des Balkens geteilt durch den Abstand zweier Marken (0,25 m).
    const marken = s.marken.sort((a, b) => a.wert - b.wert);
    const m0 = marken.find((m) => m.wert === 0), m1 = marken.find((m) => m.wert === 1);
    const proM = Math.hypot(m1.x - m0.x, 0) / Math.cos((g * Math.PI) / 180);
    const L = (r) => s.linien.find((l) => l.rolle === r);
    const f1 = L("f1"), f2l = L("f2");
    const arm = (x) => Math.abs(x - dreh.x) / Math.cos((g * Math.PI) / 180) / proM;
    pruefe(nahe(arm(f1.x2), a1, 0.01) && nahe(arm(f2l.x1), a2, 0.01), `${wo}: die Arme sind ${arm(f1.x2).toFixed(3)} m und ${arm(f2l.x1).toFixed(3)} m`);
    pruefe(nahe(laenge(f1) / 0.12, F1, 0.5) && nahe(laenge(f2l) / 0.12, F2, 0.5), `${wo}: die Pfeile sind nicht ${F1.toFixed(1)} N und ${F2} N lang`);
    // Gedreht wird um den Drehpunkt: Der Balken geht durch ihn und ist um g° geneigt, rechts nach unten.
    const b = L("balken");
    const neig = (Math.atan2(b.y2 - b.y1, b.x2 - b.x1) * 180) / Math.PI;
    const durch = Math.abs((b.x2 - b.x1) * (dreh.y - b.y1) - (b.y2 - b.y1) * (dreh.x - b.x1)) / laenge(b);
    pruefe(nahe(neig, g, 0.05) && durch < 0.05, `${wo}: der Balken ist um ${neig.toFixed(2)}° geneigt oder geht nicht durch den Drehpunkt`);
    const B = (r) => rolle(page, "#he-bilanz", r);
    pruefe(trifft(await B("m2"), F2 * a2, 2) && trifft(await B("f1"), F1, 2), `${wo}: die Bilanz stimmt nicht`);
    if (g > 0) {
      const w1 = L("weg-1"), w2 = L("weg-2");
      const h1 = Math.abs(w1.y2 - w1.y1), h2 = Math.abs(w2.y2 - w2.y1);
      pruefe(nahe(h1 / h2, a1 / a2, 0.01), `${wo}: die Wege der Enden stehen im Verhältnis ${(h1 / h2).toFixed(3)} statt ${a1 / a2}`);
      const rad = (g * Math.PI) / 180;
      pruefe(trifft(await B("h1"), a1 * Math.sin(rad) * 100, 1) && trifft(await B("h2"), a2 * Math.sin(rad) * 100, 1), `${wo}: die gemessenen Wege in der Bilanz stimmen nicht`);
      // Die Produkte rechnen mit den angezeigten Faktoren (§ 3: nachrechenbar), und sie weichen höchstens um das ab,
      // was das Runden der Wege auf Millimeter ausmacht (je 0,05 cm mal der Kraft).
      const [f1z, h1z, h2z, p1, p2] = [z(await B("f1")), z(await B("h1")), z(await B("h2")), z(await B("w1")), z(await B("w2"))];
      pruefe(nahe(p1, f1z * h1z, 0.5 + 1e-9) && nahe(p2, F2 * h2z, 0.5 + 1e-9), `${wo}: F · Weg ist nicht aus den angezeigten Zahlen gerechnet (${p1}, ${p2})`);
      const genau = F1 * a1 * Math.sin(rad) * 100, spiel = 0.05 * (F1 + F2) + 1;
      pruefe(Math.abs(p1 - genau) <= spiel && Math.abs(p2 - genau) <= spiel, `${wo}: F · Weg liegt weiter als die Rundung von F₁ · s₁ = ${genau.toFixed(1)} N · cm entfernt`);
      const satz = await page.evaluate(() => document.getElementById("he-bilanz").innerText);
      pruefe(p1 === p2 ? /— gleich$/.test(satz.trim()) : /gleich bis auf das Runden der gemessenen Wege/.test(satz), `${wo}: die Bilanz sagt nicht, dass die Produkte nur bis auf das Runden gleich sind`);
      // Der Satz darauf: weniger Kraft nur, wenn der Kraftarm länger ist.
      const text = await page.evaluate(() => document.getElementById("he-text").innerText);
      const erwartet = a1 > a2 ? /braucht man nur [\d,.]+ N statt/ : a1 < a2 ? /braucht man mehr Kraft/ : /Gleich lange Arme/;
      pruefe(erwartet.test(text) && (a1 > a2 || !/weniger Kraft/.test(text)), `${wo}: der Text sagt „${text}“`);
    }
  }
  const bsp = await kasten(page, "sec-hebel");
  pruefe(bsp.includes("1200 N · 10 cm : 120 cm = 100 N") && (1200 * 10) / 120 === 100 && bsp.includes("um 12 cm") && 100 * 12 === 1200 * 1, "Hebel: das Beispiel rechnet falsch");
}

// ════════════════ 4. Flaschenzug ════════════════

async function flaschenzug(page) {
  for (const [nw, fw, hw] of [[4, 600, 0.5], [1, 600, 1], [6, 100, 1], [3, 450, 0], [2, 300, 0.7], [5, 500, 0.3]]) {
    const n = await setzeRegler(page, "fz-n", nw), FG = await setzeRegler(page, "fz-fg", fw), h = r2(await setzeRegler(page, "fz-h", hw)), wo = `Flaschenzug n = ${n}, F_G = ${FG}, h = ${h}`;
    const s = await lies(page, "#fz-mount");
    const tragend = s.linien.filter((l) => l.rolle === "tragend");
    pruefe(tragend.length === n, `${wo}: ${tragend.length} tragende Seilstücke statt ${n}`);
    // Lose Rollen: n : 2 abgerundet; die Hubhöhe an der Skala neben der Last.
    const lose = s.punkte.filter((q) => q.rolle === "lose-rolle").length;
    pruefe(lose === Math.floor(n / 2), `${wo}: ${lose} lose Rollen statt ${Math.floor(n / 2)}`);
    const hs = await lies(page, '#fz-mount g[data-skala="hub"]'), wy = weltY(hs);
    const hub = hs.linien.find((l) => l.rolle === "hubhoehe");
    pruefe(!!hub && nahe(wy.Y(hub.y1), h, 0.005), `${wo}: die Last ist ${hub && wy.Y(hub.y1).toFixed(3)} m statt ${h} m gehoben`);
    const st = await lies(page, '#fz-mount g[data-strecke="seilweg"]'), wx = weltX(st);
    const hand = st.linien.find((l) => l.rolle === "hand");
    pruefe(!!hand && nahe(wx.X(hand.x1), n * h, 0.01), `${wo}: an der Hand sind ${hand && wx.X(hand.x1).toFixed(3)} m Seil gezogen statt ${n * h} m`);
    // Jedes tragende Seilstück wird um h kürzer: Alle enden an der losen Flasche, h höher als in Ruhe.
    const unten = Math.max(...tragend.map((l) => l.y2));
    pruefe(tragend.every((l) => nahe(l.y2, unten, 0.01)), `${wo}: die tragenden Seilstücke enden nicht alle an der losen Flasche`);
    const B = (r) => rolle(page, "#fz-bilanz", r);
    pruefe(trifft(await B("f"), FG / n, 2) && trifft(await B("s"), n * h, 1) && trifft(await B("w"), FG * h, 2), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-flaschenzug");
  pruefe(bsp.includes("2400 N : 6 = 400 N") && bsp.includes("s = 6 · 5 m = 30 m") && bsp.includes("400 N · 30 m = 12.000 J = 2400 N · 5 m") && 2400 / 6 === 400 && 400 * 30 === 2400 * 5, "Flaschenzug: das Beispiel rechnet falsch");
}

// ════════════════ 5. Kraft und Energie ════════════════

// Eigene Rechnung über die Bewegung statt über die Energie: a = (F − F_R) : m beim Ziehen, a = −F_R : m danach, und die
// Bewegungsenergie aus Masse und Geschwindigkeit, ½ · m · v² — die Formel, die die Seite nicht benutzt.
async function energie(page) {
  const mass = 10;
  for (const [Fw, Rw] of [[40, 10], [60, 10], [45, 25], [35, 15], [30, 20]]) for (const kw of [0, 3, 8, 13, 20]) {
    const F = await setzeRegler(page, "en-f", Fw), R = await setzeRegler(page, "en-fr", Rw), k = await setzeRegler(page, "en-t", kw), wo = `Energie F = ${F}, F_R = ${R}, Schritt ${k}`;
    const aZug = (F - R) / mass, v0q = 2 * aZug * 2, halt = 2 + v0q / (2 * (R / mass));
    const s = k <= 8 ? k / 4 : 2 + ((halt - 2) * (k - 8)) / 12, vq = Math.max(0, s <= 2 ? 2 * aZug * s : v0q - 2 * (R / mass) * (s - 2));
    const eb = 0.5 * mass * vq, rein = F * Math.min(s, 2), innen = rein - eb;
    const wl = welt(await lies(page, "#en-mount")), o = await rollen(page, "#en-mount"), eins = (q) => (o[q] || [])[0], L = (q) => { const l = eins(q); return l ? l.x2 - l.x1 : null; };
    pruefe(nahe(wl.X(eins("kiste").x), s, 0.02) && nahe(wl.X(eins("ort").x1), s, 0.02) && nahe(wl.X(eins("loslassen").x1), 2, 0.02), `${wo}: die Kiste steht bei ${wl.X(eins("kiste").x).toFixed(2)} m, nachgerechnet ${s.toFixed(2)} m`);
    pruefe(k > 0 && k < 8 ? nahe(L("zug"), F, 0.05) : L("zug") === null, `${wo}: der Pfeil der Zugkraft stimmt nicht`);
    pruefe(k > 0 && k < 20 ? nahe(L("reibung"), -R, 0.05) : L("reibung") === null, `${wo}: der Pfeil der Reibung stimmt nicht`);
    pruefe(vq > 0.05 ? nahe(L("v") / 9, Math.sqrt(vq), 0.01) : L("v") === null, `${wo}: der Geschwindigkeitspfeil stimmt nicht`);
    const flaecheJ = (q) => { const e = eins(q); return e ? (e.width / wl.sx) * (e.height / Math.abs(wl.sy)) : 0; };
    pruefe(nahe(flaecheJ("flaeche-zug"), rein, 0.3) && nahe(flaecheJ("flaeche-reibung"), innen, 0.3), `${wo}: die Flächen im Diagramm sind nicht ${rein.toFixed(1)} J und ${innen.toFixed(1)} J groß`);
    const [bz, bi, bb] = ["balken-zug", "balken-innen", "balken-bewegung"].map(eins);
    pruefe(nahe(bz.width / 3.7, rein, 0.05) && nahe(bi.width / 3.7, innen, 0.05) && nahe(bb.width / 3.7, eb, 0.05) && nahe(bi.width + bb.width, bz.width, 0.01) && nahe(bb.x, bi.x + bi.width, 0.02) && bi.x === bz.x, `${wo}: die Energiebalken stimmen nicht`);
    const B = (q) => rolle(page, "#en-bilanz", q);
    pruefe(trifft(await B("rein"), rein, 2) && trifft(await B("innen"), innen, 2) && nahe(z(await B("bewegung")), eb, 0.011), `${wo}: die Bilanz stimmt nicht`);
    const fres = await B("fres");
    pruefe(k === 0 || k === 20 ? fres === null : trifft(fres, k < 8 ? F - R : R, 0), `${wo}: die resultierende Kraft stimmt nicht`);
    if (k === 20) pruefe(nahe(eins("flaeche-zug").width * eins("flaeche-zug").height, eins("flaeche-reibung").width * eins("flaeche-reibung").height, 0.5), `${wo}: beim Stillstand sind die Flächen nicht gleich groß`);
  }
  const bsp = await kasten(page, "sec-energie");
  pruefe(bsp.includes("40 N · 2 m = 80 J") && bsp.includes("10 N · 2 m = 20 J") && bsp.includes("60 J : 10 N = 6 m") && bsp.includes("10 N · 8 m = 80 J") && 40 * 2 - 10 * 2 === 60 && 10 * (2 + 6) === 40 * 2, "Energie: das Beispiel rechnet falsch");
  const tab = await page.evaluate(() => [...document.querySelectorAll("#sec-energie .wissen-box tr")].map((r) => r.innerText.replace(/\s+/g, " ").trim()));
  pruefe(tab.some((r) => /^Einheit Newton \(N\) Joule \(J\)/.test(r)) && tab.some((r) => /^Richtung ja.* nein$/.test(r)) && tab.some((r) => /speichern nein.* ja/.test(r)), "Energie: die Gegenüberstellung von Kraft und Energie stimmt nicht");
}

// ════════════════ 6. Anhalteweg (optional) ════════════════

async function autofahren(page) {
  for (const str of ["trocken", "nass"]) {
    await waehle(page, "au-strasse", str);
    const a = str === "trocken" ? 8 : 5;
    for (const kw of [30, 50, 100, 130]) {
      const kmh = await setzeRegler(page, "au-v", kw), v = kmh / 3.6, tB = v / a, sR = v, sB = 0.5 * v * tB, wo = `Anhalteweg ${kmh} km/h, ${str}`;
      const sv = await lies(page, '#au-mount g[data-diagramm="anhalten"]'), w = welt(sv);
      const fr = pfad(sv, w, "flaeche-reaktion"), fb = pfad(sv, w, "flaeche-bremsen");
      pruefe(nahe(flaeche(fr), sR, 0.02 * sR) && nahe(flaeche(fb), sB, 0.02 * sB), `${wo}: die Flächen sind ${flaeche(fr).toFixed(2)} m und ${flaeche(fb).toFixed(2)} m statt ${sR.toFixed(2)} m und ${sB.toFixed(2)} m`);
      const ve = pfad(sv, w, "verlauf");
      pruefe(ve.length === 3 && nahe(ve[0][1], v, 0.05) && nahe(ve[1][0], 1, 0.01) && nahe(ve[2][0], 1 + tB, 0.01) && nahe(ve[2][1], 0, 0.05), `${wo}: der Verlauf ist nicht 1 s gleich schnell, dann ${tB.toFixed(2)} s bremsen`);
      const st = await lies(page, '#au-mount g[data-strecke="strasse"]'), wx = weltX(st);
      const rr = st.rects.find((x) => x.rolle === "reaktionsweg"), rb = st.rects.find((x) => x.rolle === "bremsweg");
      pruefe(nahe(rr.b / wx.sx, sR, 0.05) && nahe(rb.b / wx.sx, sB, 0.05) && nahe(wx.X(rb.x), sR, 0.05), `${wo}: die Balken auf der Straße stimmen nicht`);
      const B = (r) => rolle(page, "#au-bilanz", r);
      pruefe(trifft(await B("v"), v, 2) && trifft(await B("sr"), sR, 2) && trifft(await B("tb"), tB, 2) && trifft(await B("sb"), sB, 2) && trifft(await B("anhalteweg"), sR + sB, 2) && trifft(await B("kraft"), 1200 * a, 0), `${wo}: die Bilanz stimmt nicht`);
    }
  }
  const bsp = await kasten(page, "sec-autofahren"), acht = await kasten(page, "sec-autofahren", "achtung-box");
  const v50 = 50 / 3.6;
  pruefe(bsp.includes("≈ 13,89 m/s") && bsp.includes("≈ 1,74 s") && bsp.includes("≈ 12,06 m") && bsp.includes("≈ 25,95 m") && nahe(v50 / 8, 1.74, 0.005) && nahe(0.5 * v50 * (v50 / 8), 12.06, 0.005) && nahe(v50 + 0.5 * v50 * (v50 / 8), 25.95, 0.005), "Anhalteweg: das Beispiel rechnet falsch");
  const v100 = 100 / 3.6;
  pruefe(acht.includes("etwa 48 m statt 12 m") && nahe((v100 * v100) / 16, 48, 0.5) && nahe(((v100 * v100) / 16) / ((v50 * v50) / 16), 4, 1e-9), "Anhalteweg: der Achtung-Kasten rechnet falsch");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  const zahlIn = (o) => z((o.match(/[\d,.]+/) || [""])[0]);
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-schiefe-ebene": (o) => nahe(zahlIn(o), (800 * 1) / 4, 1e-9),
    "quiz-arbeit": (o) => /bleibt gleich/.test(o) && /viermal so weit/.test(o),
    "quiz-hebel": (o) => nahe(zahlIn(o), (400 * 1.5) / 300, 1e-9),
    "quiz-flaschenzug": (o) => nahe(zahlIn(o), 4 * 2, 1e-9),
    "quiz-energie": (o) => /innerer Energie/.test(o) && /wärmer/.test(o),
    "quiz-autofahren": (o) => /vervierfacht/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 152/200 (n ≈ 346), E2 72/200 (n ≈ 78), E3 186/200 (n ≈ 1355), M1 159/200 (n ≈ 417), M2 56/200 (n ≈ 58), M3 171/200 (n ≈ 618),
// S1 141/200 (n ≈ 267), S2 152/200 (n ≈ 346), S3 154/200 (n ≈ 364), K1 114/200 (n ≈ 159), K2 50/200 (n ≈ 51), K3 150/200 (n ≈ 329).
const RUNDEN = 20;
const SCHRANKE = [15, 12, 17, 16, 11, 16, 15, 15, 15, 14, 10, 15];
const TOL = 0.0051;
async function aufgaben(page) {
  const auf = [
    ["E1 Kraft an der Rampe", (f) => {
      const m = f.match(/Gewichtskraft (\d+) N wird ohne Reibung eine ([\d,]+) m lange Rampe auf ([\d,]+) m Höhe hinaufgezogen/);
      if (!m) return null;
      const FG = Number(m[1]), l = z(m[2]), h = z(m[3]);
      return { richtig: r2((FG * h) / l), toleranz: TOL, falsch: [[(FG * l) / h, "Bruch umgedreht"], [FG, "Das ist die Gewichtskraft"], [FG * h * l, "Malgenommen statt geteilt"]] };
    }],
    ["E2 Hubarbeit", (f) => {
      const m = f.match(/\((\d+) kg\) eine Treppe hinauf, ([\d,]+) m hoch/);
      if (!m) return null;
      const masse = Number(m[1]), h = z(m[2]);
      return { richtig: r2(masse * G * h), toleranz: TOL, falsch: [[masse * h, "Masse mal Höhe"], [masse * G, "Das ist die Gewichtskraft"], [(masse * G) / h, "Geteilt statt malgenommen"]] };
    }],
    ["E3 Energie beim Schieben", (f) => {
      const m = f.match(/\((\d+) kg\) mit gleichbleibender Geschwindigkeit ([\d,]+) m weit über den Boden\. Die Gleitreibung beträgt (\d+) N/);
      if (!m) return null;
      const masse = Number(m[1]), s = z(m[2]), R = Number(m[3]);
      return { richtig: r2(R * s), toleranz: TOL, falsch: [[masse * G * s, "rechnet man beim Heben"], [R / s, "Geteilt statt malgenommen"], [R, "Das ist die Reibungskraft"]] };
    }],
    ["M1 Hebelgesetz", (f) => {
      const m = f.match(/die mit (\d+) N drückt\. Die Last greift (\d+) cm vom Drehpunkt an, die Hand (\d+) cm/);
      if (!m) return null;
      const F2 = Number(m[1]), a2 = Number(m[2]), a1 = Number(m[3]);
      return { richtig: r2((F2 * a2) / a1), toleranz: TOL, falsch: [[(F2 * a1) / a2, "Arme vertauscht"], [F2, "gleich langen Armen"], [F2 * a2 * a1, "Malgenommen statt geteilt"]] };
    }],
    ["M2 Zugkraft am Flaschenzug", (f) => {
      const m = f.match(/mit (\d) tragenden Seilstücken hängt eine Last von (\d+) kg/);
      if (!m) return null;
      const n = Number(m[1]), masse = Number(m[2]);
      return { richtig: r2((masse * G) / n), toleranz: TOL, falsch: [[masse * G, "die ganze Gewichtskraft"], [masse / n, "Die Masse ist keine Kraft"], [masse * G * n, "Malgenommen statt geteilt"]] };
    }],
    ["M3 Eisstock", (f) => {
      const m = f.match(/Bewegungsenergie von (\d+) J; auf dem Eis bremst ihn eine Reibungskraft von ([\d,]+) N/);
      if (!m) return null;
      const E = Number(m[1]), R = z(m[2]);
      return { richtig: r2(E / R), toleranz: TOL, falsch: [[E * R, "Malgenommen statt geteilt"], [R / E, "Bruch umgedreht"], [E - R, "nicht voneinander abziehen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `M3: keine Probe — „${frage}“`) };
    }],
    ["S1 Rampenlänge", (f) => {
      const m = f.match(/höchstens (\d+) N ziehen\. .*Gewichtskraft (\d+) N\) ohne Reibung über eine Rampe auf ([\d,]+) m Höhe/);
      if (!m) return null;
      const F = Number(m[1]), FG = Number(m[2]), h = z(m[3]), l = (FG * h) / F;
      return { richtig: r2(l), toleranz: TOL, falsch: [[(F * h) / FG, "Bruch umgedreht"], [FG / F, "Die Höhe fehlt"], [l - h, "Unterschied zwischen Rampenlänge und Höhe"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Weg am Hebel", (f) => {
      const m = f.match(/Lastarm von (\d+) cm und einen Kraftarm von (\d+) cm\. Eine Last von (\d+) N soll um ([\d,]+) cm angehoben werden/);
      if (!m) return null;
      const a2 = Number(m[1]), a1 = Number(m[2]), hl = z(m[4]);
      return { richtig: r2((hl * a1) / a2), toleranz: TOL, falsch: [[(hl * a2) / a1, "Verhältnis umgedreht"], [hl, "nicht gleich weit"], [hl * (a1 - a2), "wie die Arme"]] };
    }],
    ["S3 Bewegungsenergie", (f) => {
      const m = f.match(/aus der Ruhe ([\d,]+) m weit mit (\d+) N; die Gleitreibung bremst mit (\d+) N/);
      if (!m) return null;
      const s = z(m[1]), F = Number(m[2]), R = Number(m[3]);
      return { richtig: r2(F * s - R * s), toleranz: TOL, falsch: [[F * s, "die ganze übertragene Energie"], [R * s, "der zu innerer Energie wird"], [(F + R) * s, "abziehen, nicht addieren"], [F - R, "resultierende Kraft in Newton"]] };
    }],
    ["K1 Arbeit über die Rampe", (f) => {
      const m = f.match(/Fass \((\d+) kg\) ohne Reibung über eine ([\d,]+) m lange Rampe auf eine ([\d,]+) m hohe Ladefläche/);
      if (!m) return null;
      const masse = Number(m[1]), l = z(m[2]), h = z(m[3]), FG = masse * G, F = (FG * h) / l;
      return { richtig: r2(FG * h), toleranz: TOL, falsch: [[FG * l, "nicht mit der Rampenlänge"], [F * h, "Die Rampenkraft gehört mit der Rampenlänge"], [masse * h, "Masse mal Höhe"], [F, "Das ist die Kraft an der Rampe"]] };
    }],
    ["K2 Seilstücke", (f) => {
      const m = f.match(/höchstens (\d+) N am Seil ziehen\. .* Last von (\d+) kg heben/);
      if (!m) return null;
      const Fmax = Number(m[1]), masse = Number(m[2]), q = (masse * G) / Fmax, n = Math.ceil(q);
      return { richtig: n, toleranz: 0.01, falsch: [[Math.floor(q) === n ? NaN : Math.floor(q), "Abgerundet"], [Math.ceil(masse / Fmax) === n ? NaN : Math.ceil(masse / Fmax), "Die Masse ist keine Kraft"], [n + 1, "Zugseil"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck) && (masse * G) / n <= Fmax && (masse * G) / (n - 1) > Fmax, `K2: ${n} Seilstücke sind nicht die kleinste Zahl, oder die Probe fehlt — „${frage}“`) };
    }],
    ["K3 Loslassen und rutschen", (f) => {
      const m = f.match(/aus der Ruhe ([\d,]+) m weit mit (\d+) N und lässt sie dann los\. Die Gleitreibung beträgt die ganze Zeit (\d+) N/);
      if (!m) return null;
      const s = z(m[1]), F = Number(m[2]), R = Number(m[3]), ganz = (F * s) / R;
      return { richtig: r2(ganz - s), toleranz: TOL, falsch: [[ganz, "Das ist der ganze Weg"], [(F * s) / (F - R), "allein die Reibung"], [(F - R) * s, "Das ist die Bewegungsenergie"], [s, "genau doppelt so groß"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K3: keine Probe — „${frage}“`) };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-schiefe-ebene", "sec-arbeit", "sec-hebel", "sec-flaschenzug", "sec-energie", "sec-autofahren"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 6, brot: "3. Werkzeuge erleichtern die Arbeit",
    einheit: "dynamische-prozesse", einheitKarte: "2. Dynamische Prozesse", praefix: "dp",
    karten: [["physik/klasse-8/dynamische-prozesse/index.html", "kraftwandler.html", "3. Werkzeuge erleichtern die Arbeit"]],
    formeln: ["W = F · s", "1 J = 1 N · m", "F1 · a1 = F2 · a2", "s = n · h", "Goldene Regel der Mechanik", "Schiefe Ebene, goldene Regel und Arbeit", "Rollen und Flaschenzug", "Kraft und Energie", "ΔE = F · s"],
    optional: ["sec-autofahren"], optionalKaesten: ["Videoanalyse", "Anhalteweg"],
    nurOptional: /Anhalteweg|Bremsweg|Reaktionsweg|Videoanalyse/,
    groessen: [
      ["FG", /Das Fass hat die Gewichtskraft FG/],
      ["h", /die h = 1 m hoch ist/],
      ["l", /Über eine Rampe der Länge l/],
      ["W", /die mechanische Arbeit W \(von englisch work\)/],
      ["J", /Ihre Einheit ist das Joule \(J\): 1 J = 1 N · m/],
      ["n", /Ein Werkzeug teilt die Kraft durch n/],
      ["a2", /im Abstand a2 vom Drehpunkt/],
      ["a1", /im Abstand a1 — dem Kraftarm/],
      ["innere Energie", /Diese Energie heißt innere Energie/],
      ["ΔE", /überträgt sie die Energie\s+ΔE = F · s/],
    ],
  });
  // Kein Vorgriff auf Klasse 9: Die Kraft an der schiefen Ebene ist ein Messergebnis, keine Kräftezerlegung.
  const text = await page.evaluate(() => document.querySelector("main").innerText);
  pruefe(!/Hangabtrieb|Normalkraft|\bsin\b|\bcos\b|ähnliche Dreiecke|Strahlensatz/.test(text), "Gerüst: die Seite zerlegt Kräfte an der schiefen Ebene — das bräuchte Mathematik aus Klasse 9");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["schiefeEbene", schiefeEbene], ["arbeit", arbeit], ["hebel", hebel], ["flaschenzug", flaschenzug], ["energie", energie], ["autofahren", autofahren],
  ["quizze", quizze], ["aufgaben", aufgaben],
], ".dp-kurve, .dp-achse, .dp-pfeil, .dp-sekante, .dp-seil");
