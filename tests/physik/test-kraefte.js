// Fachliche Prüfung: Physik, Klasse 8, Dynamische Prozesse, Thema 2 „Wie Kräfte wirken“.
//
// Nachgerechnet wird mit eigenen Formeln und Tabellenwerten, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. TRÄGHEIT: Ball und Vorderwand des Busses aus beiden Sichten, Marken alle 0,5 s, Bilanz.
//   2. KRAFT MESSEN: Federende am Lineal (s = F : D), Kraftpfeil, Geraden beider Federn, Bilanz.
//   3. F = m · a: Wagen und Marken auf der Fahrbahn, v-t- und a-F-Gerade, Kraftpfeil, Bilanz.
//   4. REIBUNG: Haften oder Gleiten, Pfeillängen, Reibungskraft über der Zugkraft, Bilanz.
//   5. GEWICHTSKRAFT: Kraftmesser an vier Orten, Geraden F_G = m · g, Bilanz.
//   6. KRÄFTE ZUSAMMENSETZEN: Pfeile maßstäblich, Diagonale des Parallelogramms, „gemessen“, Bilanz.
//   7. WECHSELWIRKUNG: gleich große Kräfte, Wege und Geschwindigkeiten beider Skater, m · v gleich.
//   8. FELDER: Bahn der Stahlscheibe am Magneten (eigenes Lösungsverfahren), Kräftepaar, Feldpfeile; Gravitationsfeld über der Höhe.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, rollen, welt, weltY, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-8/dynamische-prozesse/kraefte.html";
const G = { erde: 9.81, mond: 1.62, mars: 3.71, jupiter: 24.79 };   // Ortsfaktoren in N/kg, wie im Schulbuch

function weltX(s) {
  const m = [...s.marken].sort((a, b) => a.wert - b.wert), a = m[0], b = m[m.length - 1];
  const sx = (b.x - a.x) / (b.wert - a.wert);
  return { sx, X: (px) => a.wert + (px - a.x) / sx };
}
const laenge = (l) => Math.hypot(l.x2 - l.x1, l.y2 - l.y1);

// ════════════════ 1. Trägheit ════════════════

// Eigene Bewegungen: Der Bus bremst von 8 m/s in 2 s auf 0, seine Vorderwand steht anfangs 10 m vor dem Ball.
const vorn = (t) => 10 + 8 * t - 2 * t * t;
const ball = (t) => 8 * t;

async function traegheit(page) {
  for (const sicht of ["strasse", "bus"]) {
    await waehle(page, "tr-sicht", sicht);
    for (const tw of [0, 0.5, 1.2, 2]) {
      const t = r2(await setzeRegler(page, "tr-t", tw)), wo = `Trägheit ${sicht}, t = ${t}`;
      const s = await lies(page, "#tr-mount"), wx = weltX(s);
      const wand = s.linien.find((l) => l.rolle === "vorderwand"), b = s.punkte.find((q) => q.rolle === "ball");
      const sollWand = sicht === "strasse" ? vorn(t) : 10, sollBall = sicht === "strasse" ? ball(t) : 10 - (vorn(t) - ball(t));
      pruefe(!!wand && nahe(wx.X(wand.x1), sollWand, 0.03) && !!b && nahe(wx.X(b.x), sollBall, 0.03), `${wo}: Vorderwand bei ${wand && wx.X(wand.x1).toFixed(2)}, Ball bei ${b && wx.X(b.x).toFixed(2)} statt ${sollWand.toFixed(2)} und ${sollBall.toFixed(2)}`);
      const spuren = s.punkte.filter((q) => q.rolle === "spur-ball").map((q) => wx.X(q.x));
      const soll = Array.from({ length: Math.floor(t / 0.5 + 1e-9) + 1 }, (_, k) => (sicht === "strasse" ? ball(k * 0.5) : 10 - (vorn(k * 0.5) - ball(k * 0.5))));
      pruefe(spuren.length === soll.length && spuren.every((x, i) => nahe(x, soll[i], 0.03)), `${wo}: die Marken des Balls stehen falsch`);
      // Von der Straße aus gleiche Abstände (gleichförmig), aus dem Bus wachsende (scheinbar beschleunigt).
      if (soll.length >= 3) {
        const d = soll.slice(1).map((x, i) => x - soll[i]);
        pruefe(sicht === "strasse" ? d.every((x) => nahe(x, d[0], 1e-9)) : d.every((x, i) => i === 0 || x > d[i - 1]), `${wo}: die Abstände der Marken passen nicht zur Sicht`);
      }
      const busSpur = s.rects.filter((r) => r.rolle === "spur-bus").map((r) => wx.X(r.x + 3));
      pruefe(sicht === "bus" ? busSpur.length === 0 : busSpur.length === soll.length && busSpur.every((x, i) => nahe(x, vorn(i * 0.5), 0.03)), `${wo}: die Marken der Vorderwand stehen falsch`);
      const B = (r) => rolle(page, "#tr-bilanz", r);
      if (sicht === "strasse") pruefe(trifft(await B("vbus"), 8 - 4 * t, 2) && trifft(await B("vorn"), vorn(t), 2) && trifft(await B("ball"), ball(t), 2) && trifft(await B("abstand"), vorn(t) - ball(t), 2), `${wo}: die Bilanz stimmt nicht`);
      else pruefe(trifft(await B("gerollt"), 2 * t * t, 2) && trifft(await B("abstand"), vorn(t) - ball(t), 2), `${wo}: die Bilanz stimmt nicht`);
    }
  }
  const bsp = await kasten(page, "sec-traegheit");
  pruefe(nahe(vorn(2) - 10, 8, 1e-9) && nahe(ball(2), 16, 1e-9) && bsp.includes("8 m/s · 2 s = 16 m") && bsp.includes("16 m − 8 m = 8 m") && bsp.includes("nur noch 2 m"), "Trägheit: das Beispiel rechnet falsch");
}

// ════════════════ 2. Kräfte messen ════════════════

const FEDER = { weich: 0.5, hart: 2 };
async function kraftMessen(page) {
  for (const art of ["weich", "hart"]) {
    await waehle(page, "km-feder", art);
    for (const Fw of [0, 1, 2.5, 5]) {
      const F = await setzeRegler(page, "km-f", Fw), D = FEDER[art], s = F / D, wo = `Feder ${art}, F = ${F}`;
      const lin = await lies(page, '#km-mount g[data-skala="lineal"]'), wy = weltY(lin);
      const ganz = await lies(page, "#km-mount");
      const ende = ganz.linien.find((l) => l.rolle === "federende"), kraft = ganz.linien.find((l) => l.rolle === "kraft");
      // Das Lineal zählt nach unten (Wert 0 am ungedehnten Ende); weltY liest das aus den Strichen selbst.
      const sGemessen = wy.Y(ende.y1);
      pruefe(nahe(sGemessen, s, 0.01), `${wo}: das Federende steht bei ${sGemessen.toFixed(3)} cm statt ${s}`);
      pruefe(nahe(laenge(kraft) / 12, F, 0.01) && kraft.y2 >= kraft.y1, `${wo}: der Kraftpfeil ist nicht ${F} N lang oder zeigt nicht nach unten`);
      const sv = await lies(page, '#km-mount g[data-diagramm="hooke"]'), w = welt(sv);
      for (const [k, Dk] of Object.entries(FEDER)) {
        const g = pfad(sv, w, `gerade-${k}`);
        pruefe(g.length === 2 && nahe(g[1][0], 5 / Dk, 0.01) && nahe(g[1][1], 5, 0.01), `${wo}: die Gerade der Feder ${k} ist nicht F = ${Dk} · s`);
      }
      const [p] = pkt(sv, w, "jetzt");
      pruefe(!!p && nahe(p[0], s, 0.01) && nahe(p[1], F, 0.01), `${wo}: der Punkt steht falsch`);
      pruefe(trifft(await rolle(page, "#km-bilanz", "d"), D, 1) && trifft(await rolle(page, "#km-bilanz", "s"), s, 3), `${wo}: die Bilanz stimmt nicht`);
    }
  }
  const bsp = await kasten(page, "sec-kraft-messen"), acht = await kasten(page, "sec-kraft-messen", "achtung-box");
  pruefe(bsp.includes("3 N : 6 cm = 0,5 N/cm") && bsp.includes("4,5 N : 0,5 N/cm = 9 cm") && 3 / 6 === FEDER.weich && 4.5 / 0.5 === 9, "Kräfte messen: das Beispiel rechnet falsch");
  pruefe(acht.includes("s = 4 cm") && acht.includes("2 N : 4 cm = 0,5 N/cm") && 14 - 10 === 4, "Kräfte messen: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 3. Kraft und Beschleunigung ════════════════

async function kraftBewegung(page) {
  for (const [Fw, mw, tw] of [[2, 1, 2], [4, 0.5, 2], [0.5, 4, 1.25], [0, 2, 2], [3, 1.5, 0]]) {
    const F = await setzeRegler(page, "fm-f", Fw), m = await setzeRegler(page, "fm-m", mw), t = await setzeRegler(page, "fm-t", tw);
    const a = F / m, v = a * t, s = 0.5 * a * t * t, wo = `F = m · a mit F = ${F}, m = ${m}, t = ${t}`;
    const st = await lies(page, '#fm-mount g[data-strecke="fahrbahn"]'), wx = weltX(st);
    const sp = st.punkte.filter((q) => q.rolle === "spur").map((q) => wx.X(q.x));
    pruefe(sp.length === Math.floor(t / 0.5 + 1e-9) + 1 && sp.every((x, i) => nahe(x, 0.5 * a * (i * 0.5) ** 2, 0.02)), `${wo}: die Marken alle 0,5 s stehen nicht bei ½ · a · t²`);
    const ort = st.linien.find((l) => l.rolle === "ort");
    pruefe(!!ort && nahe(wx.X(ort.x1), s, 0.02), `${wo}: der Wagen steht nicht bei ${s} m`);
    const kraft = (await lies(page, "#fm-mount")).linien.find((l) => l.rolle === "kraft");
    pruefe(!!kraft && nahe(laenge(kraft) / 15, F, 0.01), `${wo}: der Kraftpfeil ist nicht ${F} N lang`);
    const dv = await lies(page, '#fm-mount g[data-diagramm="zeit-geschwindigkeit"]'), wv = welt(dv);
    const gg = pfad(dv, wv, "gerade-ganz");
    pruefe(gg.length === 2 && nahe(gg[1][0], 2, 0.01) && nahe(gg[1][1], 2 * a, 0.03), `${wo}: die v-t-Gerade hat nicht die Steigung a = F : m`);
    // Die kräftige Gerade bis t und der Punkt (t | v): Sie zeigen, wie schnell der Wagen jetzt ist.
    const gv = pfad(dv, wv, "gerade"), [pv] = pkt(dv, wv, "jetzt");
    pruefe(t === 0 ? gv.length === 0 : gv.length === 2 && nahe(gv[0][0], 0, 0.01) && nahe(gv[0][1], 0, 0.03) && nahe(gv[1][0], t, 0.01) && nahe(gv[1][1], v, 0.03), `${wo}: die kräftige v-t-Gerade reicht nicht von 0 bis (t | v)`);
    pruefe(!!pv && nahe(pv[0], t, 0.01) && nahe(pv[1], v, 0.03), `${wo}: der Punkt im v-t-Diagramm steht nicht bei (t | v)`);
    const da = await lies(page, '#fm-mount g[data-diagramm="kraft-beschleunigung"]'), wa = welt(da);
    const ga = pfad(da, wa, "gerade"), [pa] = pkt(da, wa, "jetzt");
    pruefe(ga.length === 2 && nahe(ga[1][0], 4, 0.01) && nahe(ga[1][1], 4 / m, 0.02) && !!pa && nahe(pa[0], F, 0.01) && nahe(pa[1], a, 0.02), `${wo}: die a-F-Gerade oder ihr Punkt stimmt nicht`);
    const B = (r) => rolle(page, "#fm-bilanz", r);
    pruefe(trifft(await B("a"), a, 4) && trifft(await B("v"), v, 4) && trifft(await B("s"), s, 4), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-kraft-bewegung");
  pruefe(bsp.includes("30 N : 20 kg = 1,5 m/s²") && bsp.includes("= 3 m/s") && 30 / 20 === 1.5 && 1.5 * 2 === 3, "F = m · a: das Beispiel rechnet falsch");
}

// ════════════════ 4. Reibung ════════════════

const REIB = { boden: [16, 10], rollen: [1.5, 1] };   // größte Haftreibung, Gleit- bzw. Rollreibung (gemessen, Seite)
async function reibung(page) {
  for (const art of ["boden", "rollen"]) {
    await waehle(page, "rb-art", art);
    for (const Fw of [0, 1, 6, 16, 17, 24]) {
      const F = await setzeRegler(page, "rb-f", Fw), [haft, gleit] = REIB[art], wo = `Reibung ${art}, F = ${F}`;
      const bewegt = F > haft, FR = bewegt ? gleit : F, Fres = F - FR, a = Fres / 4;
      const s = await lies(page, "#rb-mount");
      const L = (r) => s.linien.find((l) => l.rolle === r);
      pruefe(nahe(laenge(L("zug")) / 8, F, 0.01) && nahe(laenge(L("reibung")) / 8, FR, 0.01) && nahe(laenge(L("resultierend")) / 8, Fres, 0.01), `${wo}: die Pfeile sind nicht ${F} N, ${FR} N und ${Fres} N lang`);
      pruefe(L("reibung").x2 <= L("reibung").x1 && L("zug").x2 >= L("zug").x1, `${wo}: die Reibung zeigt nicht gegen die Zugkraft`);
      const sv = await lies(page, '#rb-mount g[data-diagramm="reibung"]'), w = welt(sv);
      const h = pfad(sv, w, "haft"), gl = pfad(sv, w, "gleit"), [p] = pkt(sv, w, "jetzt");
      pruefe(h.length === 2 && nahe(h[1][0], haft, 0.02) && nahe(h[1][1], haft, 0.02) && gl.length === 2 && nahe(gl[0][1], gleit, 0.02) && nahe(gl[1][0], 24, 0.02), `${wo}: das Reibungsdiagramm stimmt nicht`);
      pruefe(!!p && nahe(p[0], F, 0.02) && nahe(p[1], FR, 0.02), `${wo}: der Punkt steht nicht bei (${F} | ${FR})`);
      const B = (r) => rolle(page, "#rb-bilanz", r);
      pruefe(trifft(await B("fr"), FR, 1) && trifft(await B("fres"), Fres, 1) && trifft(await B("a"), a, 3), `${wo}: die Bilanz stimmt nicht`);
    }
  }
  const bsp = await kasten(page, "sec-reibung"), acht = await kasten(page, "sec-reibung", "achtung-box");
  pruefe(bsp.includes("18 N − 10 N = 8 N") && bsp.includes("8 N : 4 kg = 2 m/s²") && 18 > REIB.boden[0] && (18 - REIB.boden[1]) / 4 === 2, "Reibung: das Beispiel rechnet falsch");
  pruefe(acht.includes("Haftreibung 6 N") && acht.includes("10 N nach hinten") && 16 - 6 === 10, "Reibung: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 5. Gewichtskraft ════════════════

const SKALA = { erde: 200, mond: 40, mars: 80, jupiter: 500 };
async function gewichtskraft(page) {
  for (const ort of Object.keys(G)) {
    await waehle(page, "gk-ort", ort);
    for (const mw of [0.5, 5, 20]) {
      const m = await setzeRegler(page, "gk-m", mw), FG = m * G[ort], wo = `Gewichtskraft ${ort}, m = ${m}`;
      const sk = await lies(page, '#gk-mount g[data-skala="kraftmesser"]'), wy = weltY(sk);
      const ende = (await lies(page, "#gk-mount")).linien.find((l) => l.rolle === "federende");
      const gemessen = wy.Y(ende.y1);
      const max = Math.max(...sk.gitter.map((g) => g.wert));
      pruefe(max === SKALA[ort] && nahe(gemessen, FG, max / 400), `${wo}: der Kraftmesser zeigt ${gemessen.toFixed(2)} N statt ${FG.toFixed(3)} N`);
      const sv = await lies(page, '#gk-mount g[data-diagramm="gewichtskraft"]'), w = welt(sv);
      for (const [k, g] of Object.entries(G)) {
        const gr = pfad(sv, w, `gerade-${k}`);
        pruefe(gr.length === 2 && nahe(gr[1][0], 20, 0.01) && nahe(gr[1][1], 20 * g, 1), `${wo}: die Gerade für ${k} ist nicht F = ${g} · m`);
      }
      const [p] = pkt(sv, w, "jetzt");
      pruefe(!!p && nahe(p[0], m, 0.02) && nahe(p[1], FG, 1), `${wo}: der Punkt steht falsch`);
      const B = (r) => rolle(page, "#gk-bilanz", r);
      pruefe(trifft(await B("g"), G[ort], 2) && trifft(await B("fg"), FG, 3) && trifft(await B("m"), m, 1), `${wo}: die Bilanz stimmt nicht`);
    }
  }
  const bsp = await kasten(page, "sec-gewichtskraft"), acht = await kasten(page, "sec-gewichtskraft", "achtung-box");
  pruefe(bsp.includes("= 1471,5 N") && bsp.includes("= 243 N") && nahe(150 * G.erde, 1471.5, 1e-9) && nahe(150 * G.mond, 243, 1e-9) && nahe(25 * G.erde, 243, 3), "Gewichtskraft: das Beispiel rechnet falsch");
  pruefe(acht.includes("= 490,5 N") && acht.includes("rund 8,3 kg") && nahe(50 * G.erde, 490.5, 1e-9) && nahe((50 * G.mond) / G.erde, 8.3, 0.05), "Gewichtskraft: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 6. Kräfte zusammensetzen ════════════════

async function kraefteAddieren(page) {
  for (const [f1, f2, g] of [[80, 60, 60], [100, 100, 0], [100, 100, 180], [20, 100, 150], [50, 90, 180], [60, 60, 120], [40, 70, 90]]) {
    const F1 = await setzeRegler(page, "ka-f1", f1), F2 = await setzeRegler(page, "ka-f2", f2), w = await setzeRegler(page, "ka-w", g), wo = `Kräfte ${F1} N und ${F2} N, ${w}°`;
    const s = await lies(page, "#ka-mount");
    const L = (r) => s.linien.find((l) => l.rolle === r);
    const v = (l) => [(l.x2 - l.x1) / 1.6, -(l.y2 - l.y1) / 1.6];
    const rad = (w * Math.PI) / 180, sum = [F1 + F2 * Math.cos(rad), F2 * Math.sin(rad)], Fres = Math.hypot(...sum);
    pruefe(nahe(v(L("f1"))[0], F1, 0.1) && nahe(v(L("f1"))[1], 0, 0.1), `${wo}: F₁ ist nicht ${F1} N nach rechts`);
    pruefe(nahe(v(L("f2"))[0], F2 * Math.cos(rad), 0.1) && nahe(v(L("f2"))[1], F2 * Math.sin(rad), 0.1), `${wo}: F₂ hat nicht Betrag ${F2} N und Winkel ${w}°`);
    pruefe(nahe(v(L("fres"))[0], sum[0], 0.1) && nahe(v(L("fres"))[1], sum[1], 0.1) && nahe(L("fres").x1, L("f1").x1, 0.01), `${wo}: F_res ist nicht die Diagonale des Parallelogramms`);
    if (w !== 0 && w !== 180) {
      // Das Parallelogramm schließt sich: Die Hilfslinien enden an der Spitze von F_res.
      const p1 = L("parallele-1"), p2 = L("parallele-2"), e = L("fres");
      pruefe(!!p1 && !!p2 && nahe(p1.x2, e.x2, 0.05) && nahe(p2.y2, e.y2, 0.05), `${wo}: das Parallelogramm schließt sich nicht an der Spitze von F_res`);
    }
    const bil = await page.evaluate(() => document.getElementById("ka-bilanz").innerText);
    pruefe(trifft(await rolle(page, "#ka-bilanz", "fres"), Fres, w === 0 || w === 180 ? 2 : 0) && (w === 0 || w === 180) === !/gemessen/.test(bil), `${wo}: die Bilanz nennt nicht F_res ≈ ${Fres.toFixed(2)} N (gemessen bei schräger Richtung)`);
    if (w === 180 && F1 === F2) pruefe(/Kräftegleichgewicht/.test(bil), `${wo}: das Kräftegleichgewicht wird nicht genannt`);
  }
  const acht = await kasten(page, "sec-kraefte-addieren", "achtung-box"), bsp = await kasten(page, "sec-kraefte-addieren");
  pruefe(acht.includes("nicht 120 N, sondern nur 60 N") && nahe(Math.hypot(60 + 60 * Math.cos((120 * Math.PI) / 180), 60 * Math.sin((120 * Math.PI) / 180)), 60, 1e-9), "Kräfte: der Achtung-Kasten rechnet falsch");
  pruefe(bsp.includes("Links: 450 N, rechts: 480 N") && bsp.includes("480 N − 450 N = 30 N") && 250 + 200 === 450 && 300 + 180 === 480, "Kräfte: das Tauziehen rechnet falsch");
}

// ════════════════ 7. Wechselwirkung ════════════════

const sk8 = (F, m, t) => { const a = F / m; return t <= 0.5 ? 0.5 * a * t * t : 0.5 * a * 0.25 + a * 0.5 * (t - 0.5); };
async function wechselwirkung(page) {
  for (const [m1w, m2w, Fw, tw] of [[50, 75, 150, 0.25], [30, 75, 300, 3], [60, 60, 100, 1.5], [90, 30, 250, 0.5], [45, 80, 50, 0]]) {
    const m1 = await setzeRegler(page, "ww-m1", m1w), m2 = await setzeRegler(page, "ww-m2", m2w), F = await setzeRegler(page, "ww-f", Fw), t = await setzeRegler(page, "ww-t", tw);
    const a1 = F / m1, a2 = F / m2, v1 = a1 * 0.5, v2 = a2 * 0.5, wo = `Wechselwirkung ${m1} kg, ${m2} kg, ${F} N, t = ${t}`;
    const s = await lies(page, "#ww-mount"), wx = weltX(s);
    const L = (r) => s.linien.find((l) => l.rolle === r);
    pruefe(nahe(wx.X(L("ort-simone").x1), -sk8(F, m1, t), 0.02) && nahe(wx.X(L("ort-thomas").x1), sk8(F, m2, t), 0.02), `${wo}: die Skater stehen nicht bei −${sk8(F, m1, t).toFixed(3)} m und ${sk8(F, m2, t).toFixed(3)} m`);
    const k1 = L("kraft-auf-simone"), k2 = L("kraft-auf-thomas");
    if (t <= 0.5) pruefe(!!k1 && !!k2 && nahe(laenge(k1), laenge(k2), 1e-6) && nahe(laenge(k1) / 0.4, F, 0.05) && k1.x2 < k1.x1 && k2.x2 > k2.x1, `${wo}: die Kraftpfeile sind nicht gleich lang (${F} N) und entgegengesetzt`);
    else pruefe(!k1 && !k2, `${wo}: nach dem Abstoßen sind noch Kraftpfeile zu sehen`);
    const vt1 = t <= 0.5 ? a1 * t : v1, vt2 = t <= 0.5 ? a2 * t : v2;
    pruefe(nahe(laenge(L("v-simone")) / 12, vt1, 0.01) && nahe(laenge(L("v-thomas")) / 12, vt2, 0.01), `${wo}: die Geschwindigkeitspfeile sind nicht ${vt1.toFixed(3)} und ${vt2.toFixed(3)} m/s lang`);
    const B = (r) => rolle(page, "#ww-bilanz", r);
    pruefe(trifft(await B("f"), F, 0) && trifft(await B("a1"), a1, 3) && trifft(await B("a2"), a2, 3) && trifft(await B("v1"), v1, 3) && trifft(await B("v2"), v2, 3)
      && trifft(await B("mv"), m2 * v2, 2) && nahe(m1 * v1, m2 * v2, 1e-9) && trifft(await B("s1"), sk8(F, m1, t), 2) && trifft(await B("s2"), sk8(F, m2, t), 2), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-wechselwirkung");
  pruefe(bsp.includes("150 N : 50 kg = 3 m/s²") && bsp.includes("v = 3 m/s² · 0,5 s = 1,5 m/s") && bsp.includes("150 N : 75 kg = 2 m/s²") && bsp.includes("v = 1 m/s") && bsp.includes("= 75 kg · m/s") && 50 * 1.5 === 75 && 75 * 1 === 75, "Wechselwirkung: das Beispiel rechnet falsch");
}

// ════════════════ 8. Felder ════════════════

// Eigene Rechnung mit dem Runge-Kutta-Verfahren: Kraft zum Magneten hin, 0,3 N bei 5 cm, mit der dritten Potenz fallend;
// Scheibe 0,2 kg, Start bei x = 1 cm mit 40 cm/s, Magnet bei (21 | 0).
const magnetF = (r) => 0.3 * (5 / r) ** 3;
function gleite(d, t) {
  const f = ([x, y, u, w]) => { const dx = 21 - x, dy = -y, r = Math.hypot(dx, dy), a = (magnetF(r) / 0.2) * 100; return [u, w, (a * dx) / r, (a * dy) / r]; };
  let q = [1, d, 40, 0];
  const n = Math.max(1, Math.round(t / 0.002)), h = t / n, plus = (a, b, k) => a.map((v, i) => v + b[i] * k);
  for (let i = 0; i < n; i++) { const k1 = f(q), k2 = f(plus(q, k1, h / 2)), k3 = f(plus(q, k2, h / 2)), k4 = f(plus(q, k3, h)); q = q.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); }
  return q;
}
const r3 = (x) => Math.round(x * 1000) / 1000;
async function felder(page) {
  let vorV = null;
  for (const [dw, tw] of [[7, 0], [7, 0.45], [6, 0.5], [6, 0.9], [8.5, 0.4], [10, 0.9], [10, 0.55]]) {
    const d = await setzeRegler(page, "fe-d", dw), t = r2(await setzeRegler(page, "fe-t", tw)), wo = `Magnet d = ${d} cm, t = ${t} s`;
    const [x, y, u, w] = gleite(d, t), r = Math.hypot(21 - x, y), F = magnetF(r), v = Math.hypot(u, w);
    const s = await lies(page, "#fe-mount"), wx = weltX(s), o = await rollen(page, "#fe-mount"), cm = wx.sx;
    const M = o.magnet[0], P = o.scheibe[0], px = [(P.cx - M.cx) / cm + 21, (M.cy - P.cy) / cm];
    pruefe(nahe(wx.X(M.cx), 21, 0.01) && nahe(px[0], x, 0.05) && nahe(px[1], y, 0.05), `${wo}: die Scheibe liegt bei ${px.map((q) => q.toFixed(2))}, nachgerechnet ${x.toFixed(2)} | ${y.toFixed(2)}`);
    pruefe(o.gerade.length === 1 && nahe((M.cy - o.gerade[0].y1) / cm, d, 0.01) && o.gerade[0].y1 === o.gerade[0].y2, `${wo}: die Bahn ohne Magnet liegt nicht im Abstand d`);
    const spur = (o.spur || []).map((q) => [(q.cx - M.cx) / cm + 21, (M.cy - q.cy) / cm]), sollSpur = Array.from({ length: Math.floor(t / 0.1 + 1e-9) + 1 }, (_, i) => gleite(d, i / 10));
    pruefe(spur.length === sollSpur.length && spur.every((q, i) => nahe(q[0], sollSpur[i][0], 0.05) && nahe(q[1], sollSpur[i][1], 0.05)), `${wo}: die Marken alle 0,1 s stehen falsch`);
    // Die gezeichnete Bahn: ein Punkt je Hundertstelsekunde, zuletzt die Scheibe selbst.
    const zug = o.bahn[0].z, bahn = Array.from({ length: zug.length / 2 }, (_, i) => [(zug[2 * i] - M.cx) / cm + 21, (M.cy - zug[2 * i + 1]) / cm]);
    pruefe(bahn.length === Math.round(t * 100) + 1 && bahn.every((q, i) => { const [bx, by] = gleite(d, i / 100); return nahe(q[0], bx, 0.05) && nahe(q[1], by, 0.05); }), `${wo}: die gezeichnete Bahn weicht von der gerechneten ab`);
    const ks = o["kraft-scheibe"][0], km = o["kraft-magnet"][0], lk = (l) => [l.x2 - l.x1, l.y2 - l.y1];
    const [a, b] = [lk(ks), lk(km)], L = Math.hypot(...a);
    pruefe(nahe(L / 110, F, 0.001) && nahe(a[0], -b[0], 0.03) && nahe(a[1], -b[1], 0.03), `${wo}: die Kraftpfeile sind nicht gleich lang und entgegengesetzt (${(L / 110).toFixed(3)} N statt ${F.toFixed(3)} N)`);
    pruefe(L < 1 || nahe((a[0] * (M.cx - P.cx) + a[1] * (M.cy - P.cy)) / (L * Math.hypot(M.cx - P.cx, M.cy - P.cy)), 1, 0.002), `${wo}: die Kraft zeigt nicht zum Magneten`);
    const pv = lk(o.v[0]);
    pruefe(nahe(pv[0] / 1.2, u, 0.1) && nahe(-pv[1] / 1.2, w, 0.1), `${wo}: der Geschwindigkeitspfeil stimmt nicht`);
    const B = (q) => rolle(page, "#fe-bilanz", q), Fr = r3(F);
    pruefe(trifft(await B("r"), r, 1) && trifft(await B("f"), F, 3) && trifft(await B("a"), Fr / 0.2, 3) && nahe(z(await B("v")), v, 0.11) && nahe(z(await B("winkel")), (Math.atan2(-w, u) * 180) / Math.PI, 0.55), `${wo}: die Bilanz stimmt nicht`);
    const text = await page.evaluate(() => document.getElementById("fe-text").textContent), naehert = u * (21 - x) - w * y > 0;
    pruefe(t === 0 ? /^Start/.test(text) : naehert ? /nähert sich/.test(text) && /schneller/.test(text) : /entfernt sich/.test(text) && /langsamer/.test(text), `${wo}: der Text beschreibt die Bewegung falsch — „${text}“`);
    if (t > 0) { const [, , u2, w2] = gleite(d, t + 0.01), v2 = Math.hypot(u2, w2); pruefe(naehert ? v2 > v : v2 < v, `${wo}: schneller/langsamer passt nicht zur Rechnung`); }
    vorV = v;
  }
  pruefe(vorV > 39, "Magnet: am Ende ist die Scheibe nicht wieder etwa 40 cm/s schnell");
  // Die Feldpfeile: jeder zeigt zum Magneten, näher liegende sind kräftiger.
  const pf = await page.evaluate(() => { const M = document.querySelector('#fe-mount [data-rolle="magnet"]'), mx = +M.getAttribute("cx"), my = +M.getAttribute("cy");
    return [...document.querySelectorAll("#fe-mount [data-feld]")].map((g) => { const q = g.querySelector("path").getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number), x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2, dx = q[2] - q[0], dy = q[3] - q[1], e = Math.hypot(mx - x, my - y);
      return { e, cos: (dx * (mx - x) + dy * (my - y)) / (Math.hypot(dx, dy) * e), o: +g.getAttribute("opacity") }; }); });
  pf.sort((a, b) => a.e - b.e);
  pruefe(pf.length > 80 && pf.every((q) => q.cos > 0.999) && pf.every((q, i) => i === 0 || q.o <= pf[i - 1].o + 0.0011) && pf[0].o > 2 * pf[pf.length - 1].o, "Magnet: ein Feldpfeil zeigt nicht zum Magneten, oder ferne Pfeile sind nicht schwächer");

  // Gravitationsfeld: Newtons Gesetz mit Erdmasse und Gravitationskonstante statt über den Ortsfaktor am Boden.
  const feldG = (hKm) => (3.986004e14 / ((6371 + hKm) * 1000) ** 2) * (9.81 / 9.8203);
  for (const hw of [0, 0.4, 3, 6.4, 20.2, 35.8]) {
    const h = r2(await setzeRegler(page, "gf-h", hw)), g = feldG(h * 1000), wo = `Gravitationsfeld ${h * 1000} km`;
    const s = await lies(page, "#gf-mount"), wl = welt(s), o = await rollen(page, "#gf-mount");
    const [p] = pkt(s, wl, "jetzt");
    pruefe(nahe(p[0], h, 0.02) && nahe(p[1], g, 0.02) && pfad(s, wl, "kurve").every(([x, y]) => nahe(y, feldG(x * 1000), 0.03)), `${wo}: Punkt oder Kurve im Diagramm falsch`);
    const E = o.erde[0], K = o.koerper[0], kf = o.kraft[0], px = wl.sx;
    pruefe(nahe(E.r / px, 6.371, 0.02) && nahe(wl.X(E.cx), -6.371, 0.02) && nahe(wl.X(K.cx), h, 0.02) && nahe(E.cy, K.cy, 0.01), `${wo}: Erde und Körper sind nicht im Maßstab des Diagramms gezeichnet`);
    pruefe(nahe((kf.x1 - kf.x2) / 8, g, 0.01) && kf.y1 === kf.y2 && nahe(kf.x1, K.cx, 0.01), `${wo}: der Kraftpfeil ist nicht ${g.toFixed(2)} N lang oder zeigt nicht zur Erde`);
    const B = (q) => rolle(page, "#gf-bilanz", q);
    pruefe(nahe(z(await B("g")), g, 0.0065) && nahe(z(await B("anteil")), (g / 9.81) * 100, 0.6) && nahe(z(await B("fg")), 80 * z(await B("g")), 0.051), `${wo}: die Bilanz stimmt nicht`);
  }
  const [bsp, acht] = [await kasten(page, "sec-felder"), await kasten(page, "sec-felder", "achtung-box")];
  pruefe(bsp.includes("0,2 kg · 1,5 m/s² = 0,3 N") && bsp.includes("0,3 N : 0,3 kg = 1 m/s²") && nahe(0.2 * 1.5, 0.3, 1e-9), "Felder: das Beispiel rechnet falsch");
  const iss = Number((acht.match(/noch (\d+,\d+) N\/kg/) || [])[1]?.replace(",", "."));
  pruefe(nahe(iss, feldG(400), 0.006), `Felder: in 400 km Höhe steht ${iss} N/kg, nachgerechnet ${feldG(400).toFixed(3)}`);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  const zahlIn = (o) => z((o.match(/[\d,.]+/) || [""])[0]);
  await pruefeQuizze(page, pruefe, 8, {
    "quiz-traegheit": (o) => /Trägheit/.test(o),
    "quiz-kraft-messen": (o) => nahe(zahlIn(o), 3 / (2 / 5), 1e-9),
    "quiz-kraft-bewegung": (o) => nahe(zahlIn(o), 6 / 2, 1e-9) && /m\/s²/.test(o),
    "quiz-reibung": (o) => /bleibt liegen/.test(o) && nahe(z((o.match(/(\d+) N/) || [])[1]), 25 <= 30 ? 25 : 20, 1e-9),
    "quiz-gewichtskraft": (o) => nahe(zahlIn(o), 98.1 / G.erde, 1e-9) && /kg/.test(o),
    "quiz-kraefte-addieren": (o) => nahe(zahlIn(o), 40 - 30, 1e-9),
    "quiz-wechselwirkung": (o) => /gleich groß/.test(o) && /kleinere Masse/.test(o),
    "quiz-felder": (o) => /gegenseitig/.test(o) && /gleich großen Kräften/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 157/200 (n ≈ 394), E2 49/200 (n ≈ 50), E3 67/200 (n ≈ 71), M1 167/200 (n ≈ 535), M2 191/200 (n ≈ 2145), M3 167/200 (n ≈ 535),
// S1 174/200 (n ≈ 698), S2 42/200 (n ≈ 42), S3 30/200 (n ≈ 30), K1 153/200 (n ≈ 354), K2 166/200 (n ≈ 517), K3 39/200 (n ≈ 39).
const RUNDEN = 20;
const SCHRANKE = [15, 10, 11, 15, 17, 16, 16, 10, 8, 15, 16, 9];
const TOL = 0.0051;
const GD = { Erde: 9.81, Mond: 1.62, Mars: 3.71 };
async function aufgaben(page) {
  const auf = [
    ["E1 Federkraft", (f) => {
      const m = f.match(/ungedehnt (\d+) cm lang und hat die Federkonstante D = ([\d,]+) N\/cm\. Unter einer Kraft ist sie ([\d,]+) cm lang/);
      if (!m) return null;
      const L0 = Number(m[1]), D = z(m[2]), L = z(m[3]);
      return { richtig: r2(D * (L - L0)), toleranz: TOL, falsch: [[D * L, "nicht die ganze Länge"], [(L - L0) / D, "Geteilt statt malgenommen"], [D * (L + L0), "Unterschied der Längen"]] };
    }],
    ["E2 Gewichtskraft", (f) => {
      const m = f.match(/hat die Masse ([\d,]+) kg\. Wie groß ist seine Gewichtskraft auf (?:der|dem) (Erde|Mond|Mars) \(in N\)\? Der Ortsfaktor ist dort ([\d,]+) N\/kg/);
      if (!m) return null;
      const masse = z(m[1]), ort = m[2], g = GD[ort];
      return { richtig: r2(masse * g), toleranz: TOL, falsch: [[masse, "Das ist die Masse"], [ort === "Erde" ? NaN : masse * GD.Erde, "Gewichtskraft auf der Erde"], [masse / g, "Geteilt statt malgenommen"]],
        pruefe: (frage) => pruefe(nahe(z(m[3]), g, 1e-9), `E2: der Ortsfaktor ${m[3]} ist nicht der des ${ort} — „${frage}“`) };
    }],
    ["E3 Kraft in der Höhe", (f) => {
      const m = f.match(/In ([\d.]+) km Höhe ist das Gravitationsfeld der Erde noch ([\d,]+) N\/kg stark\. .* Masse (\d+) kg an/);
      if (!m) return null;
      const h = z(m[1]), g = z(m[2]), masse = Number(m[3]);
      return { richtig: r2(masse * g), toleranz: TOL, falsch: [[0, "Schwerelos schweben"], [masse * GD.Erde, "Gewichtskraft am Boden"], [masse, "Das ist die Masse"], [masse / g, "Geteilt statt malgenommen"]],
        pruefe: (frage) => pruefe(nahe(g, 9.81 * (6371 / (6371 + h)) ** 2, 0.0051), `E3: in ${h} km Höhe ist das Feld nicht ${g} N/kg stark — „${frage}“`) };
    }],
    ["M1 Geschwindigkeit", (f) => {
      const m = f.match(/Masse ([\d,]+) kg .* wird (\d+) s lang mit der gleichbleibenden Kraft (\d+) N gezogen/);
      if (!m) return null;
      const masse = z(m[1]), t = Number(m[2]), F = Number(m[3]);
      return { richtig: r2((F / masse) * t), toleranz: TOL, falsch: [[F / masse, "Das ist die Beschleunigung"], [(masse / F) * t, "nicht m : F"], [F * t, "Die Masse fehlt"]] };
    }],
    ["M2 Tauziehen", (f) => {
      const m = f.match(/ziehen links Thomas mit (\d+) N und Johannes mit (\d+) N, rechts Michael mit (\d+) N und Petra mit (\d+) N/);
      if (!m) return null;
      const [l1, l2, r1, rr] = m.slice(1).map(Number);
      return { richtig: Math.abs(l1 + l2 - r1 - rr), toleranz: 0.01, falsch: [[l1 + l2 + r1 + rr, "Alle Kräfte addiert"], [l1 + l2, "nur die Kraft der linken"], [r1 + rr, "nur die Kraft der rechten"]] };
    }],
    ["M3 Magnetwagen", (f) => {
      const m = f.match(/Wagen 1 \(([\d,]+) kg\) wird im ersten Moment mit ([\d,]+) m\/s² beschleunigt\. .* Wagen 2 \(([\d,]+) kg\)/);
      if (!m) return null;
      const [m1, a1, m2] = m.slice(1).map(z);
      return { richtig: r2((m1 * a1) / m2), toleranz: TOL, falsch: [[a1, "nicht die Beschleunigungen"], [(m2 * a1) / m1, "Massen sind vertauscht"], [m1 * a1, "Das ist die Kraft"]],
        pruefe: (frage, rueck) => pruefe(/anziehen/.test(frage) ? /auf Wagen 1 zu/.test(rueck) : /von Wagen 1 weg/.test(rueck), `M3: die Richtung passt nicht — „${frage}“`) };
    }],
    ["S1 Rutschende Kiste", (f) => {
      const m = f.match(/Eine Kiste \(([\d,]+) kg\) haftet auf dem Boden bis zu einer Zugkraft von (\d+) N; rutscht sie, bremst die Gleitreibung mit (\d+) N\. Simone zieht mit (\d+) N/);
      if (!m) return null;
      const masse = z(m[1]), FH = Number(m[2]), FR = Number(m[3]), F = Number(m[4]);
      return { richtig: r2((F - FR) / masse), toleranz: TOL, falsch: [[F / masse, "Die Reibung fehlt"], [(F + FR) / masse, "Die Reibung wirkt gegen die Zugkraft"], [F - FR, "Das ist die resultierende Kraft"]],
        pruefe: (frage) => pruefe(F > FH && FH > FR, `S1: die Kiste haftet oder die Haftreibung ist nicht größer als die Gleitreibung — „${frage}“`) };
    }],
    ["S2 Dehnung", (f) => {
      const m = f.match(/Federkonstante ([\d,]+) N\/cm wird auf (?:der|dem) (Erde|Mond) ein Körper der Masse (\d+) g gehängt/);
      if (!m) return null;
      const D = z(m[1]), ort = m[2], masse = Number(m[3]) / 1000, g = GD[ort];
      return { richtig: r2((masse * g) / D), toleranz: TOL, falsch: [[masse / D, "nicht die Masse"], [(masse * 1000 * g) / D, "in Kilogramm"], [masse * g * D, "Malgenommen statt geteilt"], [ort === "Erde" ? NaN : (masse * GD.Erde) / D, "Dehnung auf der Erde"]] };
    }],
    ["S3 Magnet hebt Kugel", (f) => {
      const m = f.match(/Stahlkugel \((\d+) g\) .* zieht sie mit ([\d,]+) N nach oben/);
      if (!m) return null;
      const kg = Number(m[1]) / 1000, F = z(m[2]), FG = kg * GD.Erde;
      return { richtig: r2((F - FG) / kg), toleranz: TOL, falsch: [[F / kg, "Die Gewichtskraft fehlt"], [(F + FG) / kg, "abziehen, nicht addieren"], [F - FG, "Das ist die resultierende Kraft"], [GD.Erde, "fiele die Kugel"]],
        pruefe: (frage) => pruefe(F > FG, `S3: die Kugel hebt gar nicht ab — „${frage}“`) };
    }],
    ["K1 Skateboards", (f) => {
      const m = f.match(/Simone \((\d+) kg\) und Thomas \((\d+) kg\) .* ([\d,]+) s lang voneinander ab\. Danach rollt Simone mit ([\d,]+) m\/s davon/);
      if (!m) return null;
      const m1 = Number(m[1]), m2 = Number(m[2]), dt = z(m[3]), v1 = z(m[4]), F = (m1 * v1) / dt;
      return { richtig: r2((m1 * v1) / m2), toleranz: TOL, falsch: [[v1, "nicht die Geschwindigkeiten"], [(m2 * v1) / m1, "Massen vertauscht"], [F / m2, "Thomas’ Beschleunigung"], [F, "Kraft beim Abstoßen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K1: keine Probe — „${frage}“`) };
    }],
    ["K2 Zugkraft", (f) => {
      const m = f.match(/Kiste \((\d+) kg\), die schon über den Boden rutscht; die Gleitreibung bremst mit (\d+) N\. .* mit ([\d,]+) m\/s² schneller wird/);
      if (!m) return null;
      const masse = Number(m[1]), FR = Number(m[2]), a = z(m[3]);
      return { richtig: r2(masse * a + FR), toleranz: TOL, falsch: [[masse * a, "Die Reibung fehlt"], [masse * a - FR, "zusätzlich aufbringen"], [FR, "gleich schnell"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K2: keine Probe — „${frage}“`) };
    }],
    ["K3 Schwebender Magnet", (f) => {
      const m = f.match(/Ringmagnet \((\d+) g\) schwebt ruhig über einem zweiten Ringmagneten \((\d+) g\)/);
      if (!m) return null;
      const m1 = Number(m[1]), m2 = Number(m[2]), F1 = (m1 / 1000) * GD.Erde, F2 = (m2 / 1000) * GD.Erde;
      return { richtig: r2(F1 + F2), toleranz: TOL, falsch: [[F2, "drückt über das Magnetfeld"], [F1, "nur die Gewichtskraft des schwebenden"], [Math.abs(F2 - F1), "Die Kräfte kommen zusammen"], [(m1 + m2) * GD.Erde, "in Kilogramm um"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K3: keine Probe — „${frage}“`) };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-traegheit", "sec-kraft-messen", "sec-kraft-bewegung", "sec-reibung", "sec-gewichtskraft", "sec-kraefte-addieren", "sec-wechselwirkung", "sec-felder"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 8, brot: "2. Wie Kräfte wirken",
    einheit: "dynamische-prozesse", einheitKarte: "2. Dynamische Prozesse", praefix: "dp",
    karten: [["physik/klasse-8/dynamische-prozesse/index.html", "kraefte.html", "2. Wie Kräfte wirken"]],
    formeln: ["F = m · a", "F = D · s", "FG = m · g", "Wechselwirkungsprinzip", "Reibungskräfte", "Kräfte zusammensetzen", "Trägheit und Masse", "Kräfte ohne Berührung: Felder"],
    optionalKaesten: ["Videoanalyse", "Anhalteweg"],
    nurOptional: /Videoanalyse|Einzelbild|Bildabstand|Anhalteweg|Bremsweg|Reaktionsweg/,
    // m und s sind auch die Einheiten Meter und Sekunde (8 m/s im ersten Satz) — ein Muster könnte das Formelzeichen
    // nicht davon unterscheiden. Masse und Verlängerung erklärt die Seite in Abschnitt 1 und 2 (Texte unten).
    groessen: [
      ["kg", /in Kilogramm \(kg\) gemessen/],
      ["F", /Für die Kraft schreibt man F/],
      ["N", /Kräfte misst man in Newton \(N\)/],
      ["cm", /in Zentimetern \(cm\)/],
      ["D", /gibt ihre Federkonstante D an: die Kraft je Zentimeter Verlängerung, in N\/cm/],
      ["FR", /die Reibungskraft FR/],
      ["Fres", /die resultierende Kraft Fres = F − FR/],
      ["FG", /Diese Kraft heißt Gewichtskraft FG/],
      ["g", /der Faktor heißt Ortsfaktor g/],
      ["N/kg", /9,81 N\/kg \(Newton je Kilogramm\)/],
    ],
  });
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["traegheit", traegheit], ["kraftMessen", kraftMessen], ["kraftBewegung", kraftBewegung], ["reibung", reibung],
  ["gewichtskraft", gewichtskraft], ["kraefteAddieren", kraefteAddieren], ["wechselwirkung", wechselwirkung], ["felder", felder], ["quizze", quizze], ["aufgaben", aufgaben],
], ".dp-kurve, .dp-achse, .dp-pfeil, .dp-sekante, .dp-seil");
