// Fachliche Prüfung: Physik, Klasse 8, Dynamische Prozesse, Thema 1 „Körper in Bewegung“.
//
// Nachgerechnet wird mit eigenen Formeln, die Zeichnungen werden aus dem SVG zurückgelesen (Maßstab aus Gitterlinien
// data-wert und Marken data-wert-x, auf den Straßen aus ihren eigenen Marken):
//
//   1. GLEICHFÖRMIG: Gerade s = v · t, Steigungsdreieck, Ort auf der Straße, Marken je Sekunde, Bilanz.
//   2. MESSFEHLER: Punkte der Messreihe mit ihrer Häufigkeit, Mittelwert, Band, Unsicherheit, Geschwindigkeiten.
//   3. MOMENTAN: Kurve der Fahrt, Punkte A und B auf ihr, Strecke durch beide, Tachonadeln, Δt → 0, Regler begrenzt.
//   4. VEKTOREN: Pfeile maßstäblich, Ergebnispfeil als Summe, Kästchenmaß, Bilanz.
//   5. BESCHLEUNIGUNG: v-t-Gerade, Dreiecksfläche = Weg, s-t-Kurve, Marken je Sekunde, Bilanz.
//   6. VIDEOANALYSE (optional): Orte 0,6 · k² cm, Geschwindigkeiten auf v = 1,2 m/s² · t, Tabelle und Bilanz.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-8/dynamische-prozesse/koerper-in-bewegung.html";

// Maßstab einer Straße oder Skala: aus ihren Marken (data-wert-x).
function weltX(s) {
  const m = [...s.marken].sort((a, b) => a.wert - b.wert), a = m[0], b = m[m.length - 1];
  const sx = (b.x - a.x) / (b.wert - a.wert);
  return { sx, X: (px) => a.wert + (px - a.x) / sx };
}
// Flächeninhalt eines Vielecks (Gaußsche Trapezformel).
const flaeche = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0)) / 2;

// ════════════════ 1. Gleichförmige Bewegung ════════════════

async function gleichfoermig(page) {
  for (const [vw, tw] of [[4, 6], [1, 10], [7.5, 3.5], [10, 10], [5, 0]]) {
    const v = await setzeRegler(page, "gf-v", vw), t = await setzeRegler(page, "gf-t", tw), s = v * t, wo = `gleichförmig v = ${v}, t = ${t}`;
    const sv = await lies(page, '#gf-mount g[data-diagramm="zeit-weg"]'), w = welt(sv);
    const ganz = pfad(sv, w, "gerade-ganz");
    pruefe(ganz.length === 2 && nahe(ganz[0][0], 0, 0.02) && nahe(ganz[0][1], 0, 0.1) && nahe(ganz[1][0], 10, 0.02) && nahe(ganz[1][1], 10 * v, 0.1), `${wo}: die Gerade ist nicht s = v · t`);
    const g = pfad(sv, w, "gerade");
    pruefe(t === 0 ? g.length === 0 : g.length === 2 && nahe(g[1][0], t, 0.02) && nahe(g[1][1], s, 0.1), `${wo}: der gefahrene Teil der Geraden endet nicht bei (${t} | ${s})`);
    const [p] = pkt(sv, w, "jetzt");
    pruefe(!!p && nahe(p[0], t, 0.02) && nahe(p[1], s, 0.1), `${wo}: der Punkt steht falsch`);
    const d = pfad(sv, w, "dreieck");
    pruefe(d.length === 3 && nahe(d[0][0], 5, 0.02) && nahe(d[0][1], 5 * v, 0.1) && nahe(d[1][0], 10, 0.02) && nahe(d[1][1], 5 * v, 0.1) && nahe(d[2][1], 10 * v, 0.1)
      && nahe((d[2][1] - d[1][1]) / (d[1][0] - d[0][0]), v, 0.03), `${wo}: das Steigungsdreieck hat nicht die Steigung ${v}`);
    const st = await lies(page, '#gf-mount g[data-strecke="strasse"]'), wx = weltX(st);
    const ort = st.linien.find((l) => l.rolle === "ort");
    pruefe(!!ort && nahe(wx.X(ort.x1), s, 0.05), `${wo}: das Fahrrad steht bei ${ort && wx.X(ort.x1).toFixed(2)} m statt ${s} m`);
    const spuren = st.punkte.filter((q) => q.rolle === "spur").map((q) => wx.X(q.x));
    pruefe(spuren.length === Math.floor(t + 1e-9) && spuren.every((x, i) => nahe(x, v * (i + 1), 0.05)), `${wo}: die Marken je Sekunde stehen nicht bei v · k`);
    const B = (r) => rolle(page, "#gf-bilanz", r);
    pruefe(trifft(await B("s"), s, 2) && trifft(await B("v"), v, 2) && trifft(await B("kmh"), v * 3.6, 2), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-gleichfoermig"), acht = await kasten(page, "sec-gleichfoermig", "achtung-box");
  pruefe(bsp.includes("≈ 83,33 m/s") && nahe(300 / 3.6, 83.33, 0.005) && bsp.includes("5000 m = 5 km") && nahe((300 / 3.6) * 60, 5000, 1e-6), "gleichförmig: das ICE-Beispiel rechnet falsch");
  pruefe(acht.includes("36 km/h sind 10 m/s") && acht.includes("129,6 m/s") && nahe(36 * 3.6, 129.6, 1e-9), "gleichförmig: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 2. Messungenauigkeiten ════════════════

async function messfehler(page) {
  let alle = null;
  for (const n of [1, 2, 3, 5, 9, 10]) {
    const k = await setzeRegler(page, "mf-n", n), wo = `Messreihe n = ${k}`;
    const sv = await lies(page, '#mf-mount g[data-diagramm="messreihe"]'), w = welt(sv);
    const pts = pkt(sv, w, "messung");
    pruefe(pts.length === k, `${wo}: ${pts.length} Punkte`);
    // Gleiche Werte stehen übereinander: der j-te Punkt eines Wertes bei Anzahl j − 0,5.
    const zaehl = new Map();
    for (const [x, y] of pts) {
      const kx = Math.round(x * 10) / 10, j = (zaehl.get(kx) || 0) + 1;
      zaehl.set(kx, j);
      pruefe(nahe(x, kx, 0.003) && nahe(y, j - 0.5, 0.01), `${wo}: ein Punkt bei ${x.toFixed(3)} s steht auf Höhe ${y.toFixed(2)} statt ${j - 0.5}`);
    }
    const werte = pts.map(([x]) => Math.round(x * 10) / 10);
    const text = await page.evaluate(() => document.getElementById("mf-bilanz").innerText);
    const liste = ((text.match(/Messwerte: ([^\n]+)/) || [])[1] || "").split(";").map((t) => z(t.replace("s", "").trim()));
    pruefe(JSON.stringify(liste) === JSON.stringify(werte), `${wo}: die Messwerte der Bilanz (${liste.join(" ")}) sind nicht die gezeichneten (${werte.join(" ")})`);
    const summe = werte.reduce((a, b) => a + b, 0), m = summe / k, u = Math.max(...werte.map((x) => Math.abs(x - m)));
    const mittel = pfad(sv, w, "mittel");
    pruefe(mittel.length === 2 && mittel.every(([x]) => nahe(x, m, 0.003)), `${wo}: die Linie des Mittelwerts steht nicht bei ${m.toFixed(3)} s`);
    const band = sv.rects.find((r) => r.rolle === "band");
    pruefe(!!band && nahe(w.X(band.x), Math.min(...werte), 0.003) && nahe(w.X(band.x + band.b), Math.max(...werte), 0.003), `${wo}: das Band reicht nicht vom kleinsten zum größten Wert`);
    const B = (r) => rolle(page, "#mf-bilanz", r);
    pruefe(trifft(await B("summe"), summe, 1) && trifft(await B("mittel"), m, 3) && trifft(await B("u"), u, 3) && trifft(await B("v"), 50 / m, 2)
      && trifft(await B("vmin"), 50 / Math.max(...werte), 2) && trifft(await B("vmax"), 50 / Math.min(...werte), 2), `${wo}: die Bilanz stimmt nicht`);
    if (k === 10) alle = { m, u };
  }
  const txt = await page.evaluate(() => document.getElementById("mf-text").innerText);
  pruefe(!!alle && nahe(alle.m, 8.0, 1e-9) && nahe(alle.u, 0.3, 1e-9) && txt.includes("(8,0 ± 0,3) s") && txt.includes("6,25 m/s") && txt.includes("≈ 6,3 m/s"), "Messreihe: das Ergebnis aller zehn Messungen ist nicht (8,0 ± 0,3) s bei 6,25 m/s");
  const bsp = await kasten(page, "sec-messfehler");
  const kugel = [1.4, 1.6, 1.5, 1.3, 1.7], mk = kugel.reduce((a, b) => a + b, 0) / 5;
  pruefe(nahe(mk, 1.5, 1e-9) && nahe(Math.max(...kugel.map((x) => Math.abs(x - mk))), 0.2, 1e-9) && bsp.includes("t = (1,5 ± 0,2) s")
    && bsp.includes("≈ 1,33 m/s") && bsp.includes("≈ 1,18 m/s") && bsp.includes("≈ 1,54 m/s") && nahe(2 / 1.7, 1.18, 0.005) && nahe(2 / 1.3, 1.54, 0.005), "Messreihe: das Kugel-Beispiel rechnet falsch");
}

// ════════════════ 3. Durchschnitts- und Momentangeschwindigkeit ════════════════

// Eigene Fahrt: 5 s anfahren bis 15 m/s, 10 s gleichförmig, 5 s bremsen.
const sF = (t) => (t <= 5 ? 1.5 * t * t : t <= 15 ? 37.5 + 15 * (t - 5) : 187.5 + 15 * (t - 15) - 1.5 * (t - 15) ** 2);
const vF = (t) => (t <= 5 ? 3 * t : t <= 15 ? 15 : 15 - 3 * (t - 15));
const ZEITSPANNEN = [5, 2, 1, 0.5, 0.2, 0.1];
// Tachowert aus der Nadel: 0 bis 20 m/s auf 240°, von der Mitte des Tachos aus.
const nadel = (l) => ((Math.atan2(l.x2 - l.x1, -(l.y2 - l.y1)) * 180) / Math.PI + 120) * (20 / 240);

async function momentan(page) {
  for (const [ti, di] of [[2, 0], [2, 5], [7, 3], [15, 4], [15, 5], [18, 2], [0, 5]]) {
    const dt = ZEITSPANNEN[await setzeRegler(page, "mo-dt", di)], t = await setzeRegler(page, "mo-t", ti), wo = `Fahrt t = ${t}, Δt = ${dt}`;
    const sv = await lies(page, '#mo-mount g[data-diagramm="fahrt"]'), w = welt(sv);
    const kurve = pfad(sv, w, "kurve");
    pruefe(kurve.length > 150 && kurve.every(([x, y]) => nahe(y, sF(x), 0.6)), `${wo}: die Kurve ist nicht die Fahrt (anfahren, gleichförmig, bremsen)`);
    const [A] = pkt(sv, w, "a"), [Bp] = pkt(sv, w, "b");
    pruefe(!!A && !!Bp && nahe(A[0], t, 0.01) && nahe(A[1], sF(t), 0.3) && nahe(Bp[0], t + dt, 0.01) && nahe(Bp[1], sF(t + dt), 0.3), `${wo}: A oder B liegen nicht auf der Kurve`);
    const sek = sv.linien.find((l) => l.rolle === "sekante");
    const vd = (sF(t + dt) - sF(t)) / dt;
    if (sek) {
      const P1 = [w.X(sek.x1), w.Y(sek.y1)], P2 = [w.X(sek.x2), w.Y(sek.y2)], m = (P2[1] - P1[1]) / (P2[0] - P1[0]);
      pruefe(nahe(m, vd, 0.06) && nahe(P1[1] + m * (t - P1[0]), sF(t), 0.4), `${wo}: die Strecke hat die Steigung ${m.toFixed(3)} statt ${vd.toFixed(3)} oder geht nicht durch A`);
    } else pruefe(false, `${wo}: die Strecke durch A und B fehlt`);
    const ganz = await lies(page, "#mo-mount");
    const z1 = ganz.linien.find((l) => l.rolle === "zeiger"), z2 = ganz.linien.find((l) => l.rolle === "zeiger-schnitt");
    pruefe(!!z1 && nahe(nadel(z1), vF(t), 0.05) && !!z2 && nahe(nadel(z2), vd, 0.05), `${wo}: die Tachonadeln zeigen ${z1 && nadel(z1).toFixed(2)} und ${z2 && nadel(z2).toFixed(2)} statt ${vF(t)} und ${vd.toFixed(3)}`);
    const B = (r) => rolle(page, "#mo-bilanz", r);
    pruefe(trifft(await B("s1"), sF(t), 3) && trifft(await B("s2"), sF(t + dt), 3) && trifft(await B("ds"), sF(t + dt) - sF(t), 3) && trifft(await B("vd"), vd, 3) && trifft(await B("vt"), vF(t), 2), `${wo}: die Bilanz stimmt nicht`);
    if (dt === 0.1) pruefe(Math.abs(vd - vF(t)) < 0.2, `${wo}: bei Δt = 0,1 s liegt der Durchschnitt ${Math.abs(vd - vF(t)).toFixed(3)} m/s neben dem Tacho`);
  }
  // Regler lügen nicht: Mit Δt = 5 s endet die Zeitspanne erst nach der Fahrt, wenn t > 15 s — t wird zurückgesetzt.
  await setzeRegler(page, "mo-dt", 0);
  const t = await setzeRegler(page, "mo-t", 19.5);
  const angezeigt = await page.evaluate(() => [Number(document.getElementById("mo-t").value), document.getElementById("mo-t-anzeige").textContent]);
  pruefe(t === 15 && angezeigt[0] === 15 && angezeigt[1] === "15 s", `Fahrt: der Zeitpunkt wird bei Δt = 5 s nicht auf 15 s begrenzt (${angezeigt.join(", ")})`);
  const bsp = await kasten(page, "sec-momentan"), acht = await kasten(page, "sec-momentan", "achtung-box");
  pruefe(nahe(sF(20), 225, 1e-9) && bsp.includes("225 m : 20 s = 11,25 m/s = 40,5 km/h") && bsp.includes("15 m/s = 54 km/h") && nahe(11.25 * 3.6, 40.5, 1e-9), "Fahrt: das Beispiel rechnet falsch");
  pruefe(acht.includes("120 km : 2,5 h = 48 km/h") && nahe(120 / (60 / 60 + 60 / 40), 48, 1e-9), "Fahrt: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 4. Vektoren ════════════════

async function vektoren(page) {
  const raster = await page.evaluate(() => { const xs = [...new Set([...document.querySelectorAll("#ve-mount line.dp-gitter")].map((l) => Number(l.getAttribute("x1"))).filter((x, i, a) => true))].sort((a, b) => a - b); return xs; });
  const abstand = raster.slice(1).map((x, i) => x - raster[i]).filter((d) => d > 1);
  pruefe(abstand.length > 5 && abstand.every((d) => nahe(d, abstand[0], 0.01)), "Vektoren: das Kästchengitter ist nicht gleichmäßig");
  const K = abstand[0];
  for (const [vb, vf, g] of [[3, 1.5, 90], [5, 3, 0], [5, 3, 180], [1, 3, 180], [2, 2, 180], [4, 2.5, 45], [1, 0.5, 135], [3, 1.5, 60]]) {
    const b = await setzeRegler(page, "ve-vb", vb), f = await setzeRegler(page, "ve-vf", vf), wg = await setzeRegler(page, "ve-w", g), wo = `Vektoren v_B = ${b}, v_F = ${f}, ${wg}°`;
    const s = await lies(page, "#ve-mount");
    const L = (r) => s.linien.find((l) => l.rolle === r);
    const pf = L("vf"), pb = L("vb"), pv = L("v");
    const vec = (l) => [(l.x2 - l.x1) / K, -(l.y2 - l.y1) / K];
    const rad = (wg * Math.PI) / 180;
    const sum = [f + b * Math.cos(rad), b * Math.sin(rad)];
    pruefe(!!pf && nahe(vec(pf)[0], f, 0.01) && nahe(vec(pf)[1], 0, 0.01), `${wo}: der Strömungspfeil ist nicht ${f} Kästchen nach rechts`);
    pruefe(!!pb && nahe(vec(pb)[0], b * Math.cos(rad), 0.01) && nahe(vec(pb)[1], b * Math.sin(rad), 0.01) && nahe(pb.x1, pf.x2, 0.01), `${wo}: der Bootspfeil hat nicht Betrag ${b} und Winkel ${wg}° oder hängt nicht an der Spitze des Strömungspfeils`);
    pruefe(!!pv && nahe(vec(pv)[0], sum[0], 0.01) && nahe(vec(pv)[1], sum[1], 0.01) && nahe(pv.x1, pf.x1, 0.01), `${wo}: der Ergebnispfeil ist nicht die Summe der beiden Pfeile`);
    const betrag = Math.hypot(sum[0], sum[1]);
    pruefe(trifft(await rolle(page, "#ve-bilanz", "v"), betrag, 1) && trifft(await rolle(page, "#ve-bilanz", "vb"), b, 1) && trifft(await rolle(page, "#ve-bilanz", "vf"), f, 1), `${wo}: die Bilanz nennt nicht v ≈ ${betrag.toFixed(2)} m/s`);
    const bil = await page.evaluate(() => document.getElementById("ve-bilanz").innerText);
    // „gemessen“, wo die Länge nicht aus Addieren oder Abziehen folgt — Pythagoras kommt erst in Klasse 9.
    pruefe((wg === 0 || wg === 180) === !/gemessen/.test(bil), `${wo}: „gemessen“ ${wg === 0 || wg === 180 ? "steht bei gleicher Richtung" : "fehlt bei schräger Richtung"}`);
  }
  const acht = await kasten(page, "sec-vektoren", "achtung-box"), bsp = await kasten(page, "sec-vektoren");
  pruefe(acht.includes("etwa 3,4 Kästchen") && nahe(Math.hypot(3, 1.5), 3.4, 0.05) && acht.includes("nicht 4,5 m/s"), "Vektoren: der Achtung-Kasten rechnet falsch");
  pruefe(bsp.includes("250 km/h − 50 km/h = 200 km/h") && bsp.includes("300 km/h") && bsp.includes("3 h gegen den Wind und 2 h mit ihm") && 600 / 200 === 3 && 600 / 300 === 2, "Vektoren: das Flugzeug-Beispiel rechnet falsch");
}

// ════════════════ 5. Beschleunigte Bewegung ════════════════

async function beschleunigung(page) {
  for (const [aw, tw] of [[2, 4], [0.5, 1.5], [4, 6], [3.5, 2.5], [1, 0]]) {
    const a = await setzeRegler(page, "be-a", aw), t = await setzeRegler(page, "be-t", tw), v = a * t, s = 0.5 * a * t * t, wo = `beschleunigt a = ${a}, t = ${t}`;
    const dv = await lies(page, '#be-mount g[data-diagramm="zeit-geschwindigkeit"]'), wv = welt(dv);
    const ganz = pfad(dv, wv, "gerade-ganz");
    pruefe(ganz.length === 2 && nahe(ganz[1][0], 6, 0.01) && nahe(ganz[1][1], 6 * a, 0.03), `${wo}: die v-t-Gerade ist nicht v = a · t`);
    const fl = pfad(dv, wv, "flaeche");
    pruefe(t === 0 ? fl.length === 0 : nahe(flaeche(fl), s, 0.02 * Math.max(1, s)), `${wo}: die Fläche unter der Geraden ist ${fl.length ? flaeche(fl).toFixed(3) : "—"} statt ${s}`);
    // Die kräftigen Linien bis zum Zeitpunkt t (die blassen zeigen den ganzen Verlauf) — beide werden nachgemessen.
    const ger = pfad(dv, wv, "gerade");
    pruefe(t === 0 ? ger.length === 0 : ger.length === 2 && nahe(ger[0][0], 0, 0.01) && nahe(ger[0][1], 0, 0.03) && nahe(ger[1][0], t, 0.01) && nahe(ger[1][1], v, 0.03), `${wo}: die kräftige v-t-Gerade reicht nicht von 0 bis (t | a · t)`);
    const [pv] = pkt(dv, wv, "jetzt");
    pruefe(!!pv && nahe(pv[0], t, 0.01) && nahe(pv[1], v, 0.03), `${wo}: der Punkt im v-t-Diagramm steht falsch`);
    const ds = await lies(page, '#be-mount g[data-diagramm="zeit-weg"]'), ws = welt(ds);
    const k = pfad(ds, ws, "kurve-ganz");
    pruefe(k.length > 100 && k.every(([x, y]) => nahe(y, 0.5 * a * x * x, 0.12)), `${wo}: die s-t-Kurve ist nicht s = ½ · a · t²`);
    const kt = pfad(ds, ws, "kurve");
    pruefe(t === 0 ? kt.length === 0 : kt.length > 40 && kt.every(([x, y]) => nahe(y, 0.5 * a * x * x, 0.12)) && nahe(kt[0][0], 0, 0.01) && nahe(kt[kt.length - 1][0], t, 0.01), `${wo}: die kräftige s-t-Kurve ist nicht s = ½ · a · t² von 0 bis t`);
    const [ps] = pkt(ds, ws, "jetzt");
    pruefe(!!ps && nahe(ps[0], t, 0.01) && nahe(ps[1], s, 0.1), `${wo}: der Punkt im s-t-Diagramm steht falsch`);
    const st = await lies(page, '#be-mount g[data-strecke="strasse"]'), wx = weltX(st);
    const spuren = st.punkte.filter((q) => q.rolle === "spur").map((q) => wx.X(q.x));
    pruefe(spuren.length === Math.floor(t + 1e-9) + 1 && spuren.every((x, i) => nahe(x, 0.5 * a * i * i, 0.05)), `${wo}: die Marken je Sekunde stehen nicht bei ½ · a · k²`);
    const ort = st.linien.find((l) => l.rolle === "ort");
    pruefe(!!ort && nahe(wx.X(ort.x1), s, 0.05), `${wo}: das Auto steht nicht bei ${s} m`);
    const B = (r) => rolle(page, "#be-bilanz", r);
    pruefe(trifft(await B("v"), v, 2) && trifft(await B("s"), s, 3), `${wo}: die Bilanz stimmt nicht`);
    if (t >= 1) {
      const ab = (await B("abschnitte")).split(";").map((x) => z(x.replace("m", "").trim()));
      pruefe(ab.length === Math.floor(t) && ab.every((x, i) => nahe(x, 0.5 * a * (2 * i + 1), 0.005)), `${wo}: die Wege der einzelnen Sekunden sind ${ab.join(", ")}`);
    }
  }
  const bsp = await kasten(page, "sec-beschleunigung"), acht = await kasten(page, "sec-beschleunigung", "achtung-box");
  const v100 = 100 / 3.6;
  pruefe(bsp.includes("≈ 27,78 m/s") && bsp.includes("≈ 2,78 m/s²") && bsp.includes("≈ 138,89 m") && nahe(v100 / 10, 2.78, 0.005) && nahe(0.5 * v100 * 10, 138.89, 0.005), "beschleunigt: das Beispiel rechnet falsch");
  pruefe(acht.includes("nach 2 s 4 m weit, nach 4 s aber 16 m") && 0.5 * 2 * 4 === 4 && 0.5 * 2 * 16 === 16, "beschleunigt: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 6. Videoanalyse (optional) ════════════════

async function videoanalyse(page) {
  const sK = (k) => 0.6 * k * k;
  for (const kw of [0, 1, 2, 5, 10]) {
    const k = await setzeRegler(page, "va-k", kw), wo = `Videoanalyse Bild ${k}`;
    const st = await lies(page, '#va-mount g[data-strecke="rinne"]'), wx = weltX(st);
    const bilder = st.punkte.filter((q) => q.rolle === "bild").map((q) => wx.X(q.x));
    pruefe(bilder.length === k + 1 && bilder.every((x, i) => nahe(x, sK(i), 0.03)), `${wo}: die Kugel steht nicht bei 0,6 · k² cm`);
    const sv = await lies(page, '#va-mount g[data-diagramm="video"]'), w = welt(sv);
    const vp = pkt(sv, w, "v");
    pruefe(vp.length === k && vp.every(([x, y], i) => nahe(x, 0.1 * (i + 1) - 0.05, 0.002) && nahe(y, (sK(i + 1) - sK(i)) / 10, 0.003) && nahe(y, 1.2 * x, 0.003)), `${wo}: die Geschwindigkeiten liegen nicht bei Δs : 0,1 s auf v = 1,2 · t`);
    // Die blasse Gerade v = 1,2 · t, auf der die Punkte liegen sollen (erst ab Bild 2, vorher gäbe es nur einen Punkt).
    const vg = pfad(sv, w, "gerade");
    pruefe(k < 2 ? vg.length === 0 : vg.length === 2 && nahe(vg[0][0], 0, 0.002) && nahe(vg[0][1], 0, 0.003) && nahe(vg[1][0], 1, 0.002) && nahe(vg[1][1], 1.2, 0.003), `${wo}: die Gerade im Diagramm ist nicht v = 1,2 · t`);
    const zeilen = await page.evaluate(() => document.querySelectorAll("#va-bilanz table tr").length);
    pruefe(zeilen === k + 2, `${wo}: die Tabelle hat ${zeilen - 1} Zeilen statt ${k + 1}`);
    if (k >= 1) {
      const B = (r) => rolle(page, "#va-bilanz", r);
      pruefe(trifft(await B("s"), sK(k), 1) && trifft(await B("ds"), sK(k) - sK(k - 1), 1) && trifft(await B("v"), (sK(k) - sK(k - 1)) / 10, 2), `${wo}: die Bilanz stimmt nicht`);
      if (k >= 2) pruefe(trifft(await B("a"), 1.2, 1), `${wo}: die Beschleunigung ist nicht 1,2 m/s²`);
    }
  }
  const bsp = await kasten(page, "sec-videoanalyse"), acht = await kasten(page, "sec-videoanalyse", "achtung-box");
  pruefe(nahe(sK(4) - sK(3), 4.2, 1e-9) && nahe(sK(5) - sK(4), 5.4, 1e-9) && bsp.includes("4,2 cm : 0,1 s = 42 cm/s = 0,42 m/s") && bsp.includes("0,54 m/s") && bsp.includes("= 1,2 m/s²"), "Videoanalyse: das Beispiel rechnet falsch");
  pruefe(nahe(sK(5), 15, 1e-9) && acht.includes("15 cm") && acht.includes("1,5 m/s statt 0,54 m/s"), "Videoanalyse: der Achtung-Kasten rechnet falsch");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  const zahlIn = (o) => z((o.match(/[\d,.]+/) || [""])[0]);
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-gleichfoermig": (o) => nahe(zahlIn(o), 50 / 40, 1e-9) && /m\/s/.test(o),
    "quiz-messfehler": (o) => { const m = o.match(/\(([\d,]+) ± ([\d,]+)\)/); const w = [2.1, 2.4, 2.2, 2.5, 2.3], mt = w.reduce((a, b) => a + b, 0) / 5; return !!m && nahe(z(m[1]), mt, 1e-9) && nahe(z(m[2]), Math.max(...w.map((x) => Math.abs(x - mt))), 1e-9); },
    "quiz-momentan": (o) => nahe(zahlIn(o), 24 / (50 / 60), 1e-9),
    "quiz-vektoren": (o) => nahe(zahlIn(o), 30 - 1.5, 1e-9),
    "quiz-beschleunigung": (o) => nahe(zahlIn(o), 0.5 * 20 * 4, 1e-9),
    "quiz-videoanalyse": (o) => o === "gleichmäßig beschleunigt" && [5 - 3, 7 - 5, 9 - 7].every((d) => d === 2),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 41/200 (n ≈ 41), E2 109/200 (n ≈ 146), M1 98/200 (n ≈ 121), M2 181/200 (n ≈ 980), S1 30/200 (n ≈ 30), S2 117/200 (n ≈ 168),
// K1 46/200 (n ≈ 47), K2 157/200 (n ≈ 394).
const RUNDEN = 20;
const SCHRANKE = [10, 13, 13, 17, 8, 14, 10, 15];
const TOL = 0.0051;
async function aufgaben(page) {
  const auf = [
    ["E1 Geschwindigkeit", (f) => {
      const m = f.match(/legt ([\d.]+) m in (\d+) s zurück/);
      if (!m) return null;
      const s = z(m[1]), t = Number(m[2]);
      return { richtig: r2(s / t), toleranz: TOL, falsch: [[t / s, "Kehrwert"], [s * t, "Weg und Zeit malgenommen"], [(s / t) * 3.6, "schon in km/h umgerechnet"]] };
    }],
    ["E2 Mittelwert", (f) => {
      const m = f.match(/braucht: ([\d,; s]+)\. Wie groß/);
      if (!m) return null;
      const w = m[1].split(";").map((x) => z(x.replace("s", "").trim()));
      const sum = w.reduce((a, b) => a + b, 0), mt = sum / w.length, mitte = (Math.min(...w) + Math.max(...w)) / 2;
      return { richtig: r2(mt), toleranz: TOL, falsch: [[sum, "Das ist die Summe"], [sum / 4, "Durch 4 geteilt"], [Math.max(...w), "größte Messwert"], [Math.abs(mitte - mt) < 0.02 ? NaN : mitte, "Mitte zwischen kleinstem und größtem"]],
        pruefe: (frage) => pruefe(w.length === 5, `E2: nicht fünf Messwerte — „${frage}“`) };
    }],
    ["M1 Weg in Minuten", (f) => {
      const m = f.match(/mit (\d+) km\/h\. Wie weit kommt er in (\d+) min/);
      if (!m) return null;
      const v = Number(m[1]), t = Number(m[2]);
      return { richtig: r2((v * t) / 60), toleranz: TOL, falsch: [[v * t, "in Stunden umgerechnet"], [(v * t) / 100, "60 Minuten, nicht 100"], [v / (t / 60), "Geteilt statt malgenommen"]] };
    }],
    ["M2 Zwei Teilstrecken", (f) => {
      const m = f.match(/zuerst (\d+) km in (\d+) min, danach (\d+) km in (\d+) min/);
      if (!m) return null;
      const [s1, t1, s2, t2] = m.slice(1).map(Number), soll = ((s1 + s2) * 60) / (t1 + t2), v1 = (s1 * 60) / t1, v2 = (s2 * 60) / t2;
      return { richtig: r2(soll), toleranz: TOL, falsch: [[Math.abs((v1 + v2) / 2 - soll) < 0.02 ? NaN : (v1 + v2) / 2, "Mittelwert der beiden Geschwindigkeiten"], [(s1 + s2) / (t1 + t2), "Kilometer je Minute"], [((s1 + s2) * 100) / (t1 + t2), "60 Minuten, nicht 100"]] };
    }],
    ["S1 Beschleunigung", (f) => {
      const m = f.match(/ist nach (\d+) s (\d+) km\/h schnell/);
      if (!m) return null;
      const t = Number(m[1]), v = Number(m[2]);
      return { richtig: r2(v / 3.6 / t), toleranz: TOL, falsch: [[v / t, "Erst in m/s umrechnen"], [(v * 3.6) / t, "geteilt, nicht malgenommen"], [(v / 3.6) * t, "Malgenommen statt geteilt"]] };
    }],
    ["S2 Gegen- und Rückenwind", (f) => {
      const m = f.match(/mit (\d+) km\/h\. Es hat (Gegenwind|Rückenwind) von (\d+) km\/h\. .* Strecke von ([\d.]+) km/);
      if (!m) return null;
      const vL = Number(m[1]), gegen = m[2] === "Gegenwind", vW = Number(m[3]), d = z(m[4]), v = gegen ? vL - vW : vL + vW;
      return { richtig: r2(d / v), toleranz: TOL, falsch: [[d / vL, "Der Wind fehlt"], [d / (gegen ? vL + vW : vL - vW), gegen ? "Gegenwind bremst" : "Rückenwind schiebt"], [d * v, "keine Zeit"]] };
    }],
    ["K1 Anfahrweg", (f) => {
      const m = f.match(/nach (\d+) s die Geschwindigkeit (\d+) km\/h erreicht/);
      if (!m) return null;
      const t = Number(m[1]), v = Number(m[2]) / 3.6;
      return { richtig: r2(0.5 * v * t), toleranz: TOL, falsch: [[v * t, "Rechteck v · t"], [0.5 * Number(m[2]) * t, "Erst in m/s umrechnen"], [0.5 * v * t * t, "vermischt zwei Formeln"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K1: keine Probe — „${frage}“`) };
    }],
    ["K2 Höchstens", (f) => {
      const m = f.match(/Strecke von (\d+) m messen fünf Stoppuhren die Zeiten ([\d,; s]+)\. Bilde/);
      if (!m) return null;
      const s = Number(m[1]), w = m[2].split(";").map((x) => z(x.replace("s", "").trim()));
      const mt = w.reduce((a, b) => a + b, 0) / 5, u = Math.max(...w.map((x) => Math.abs(x - mt))), soll = s / (mt - u);
      return { richtig: r2(soll), toleranz: TOL, falsch: [[s / mt, "Geschwindigkeit zum Mittelwert"], [s / (mt + u), "kleinste Geschwindigkeit"], [Math.abs(s / Math.min(...w) - soll) < 0.02 ? NaN : s / Math.min(...w), "zum kleinsten Messwert"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-gleichfoermig", "sec-messfehler", "sec-momentan", "sec-vektoren", "sec-beschleunigung", "sec-videoanalyse"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 6, brot: "1. Körper in Bewegung",
    einheit: "dynamische-prozesse", einheitKarte: "2. Dynamische Prozesse", praefix: "dp",
    karten: [["physik/klasse-8/dynamische-prozesse/index.html", "koerper-in-bewegung.html", "1. Körper in Bewegung"]],
    formeln: ["s = v · t", "t = t̄ ± u", "v = a · t", "s = ½ · v · t = ½ · a · t²", "Gleichförmige Bewegung", "Vektoren", "Videoanalyse"],
    optional: ["sec-videoanalyse"], optionalKaesten: ["Videoanalyse", "Anhalteweg"],
    // Die Videoanalyse (Abschnitt 6) ist optional: Pflichtstellen nennen sie nur mit „optional“.
    nurOptional: /Videoanalyse|Einzelbild|Bildabstand/,
    groessen: [
      ["s", /Den zurückgelegten Weg nennt man s/],
      ["t", /die Zeit t in Sekunden/],
      ["v", /Ihre Geschwindigkeit v gibt an/],
      ["m/s", /in Metern je Sekunde \(m\/s\)/],
      ["km/h", /in Kilometern je Stunde \(km\/h\)/],
      ["t̄", /Mittelwert t̄ \(gelesen „t quer“\)/],
      ["u", /heißt hier Messunsicherheit u/],
      ["Δ", /schreibt man in der Physik den griechischen Buchstaben Δ/],
      ["vB", /Sein Boot fährt mit vB gegenüber dem Wasser/],
      ["a", /Die Beschleunigung a gibt an/],
      ["m/s²", /Ihre Einheit ist \(m\/s\) : s = m\/s²/],
    ],
  });
  // Kein Stoff aus späteren Jahrgängen: keine Parabel, kein Pythagoras.
  const text = await page.evaluate(() => document.querySelector("main").innerText);
  pruefe(!/Parabel|Pythagoras|quadratische Funktion/.test(text), "Gerüst: die Seite benutzt Parabel oder Pythagoras — das kommt in der Mathematik erst später");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["gleichfoermig", gleichfoermig], ["messfehler", messfehler], ["momentan", momentan], ["vektoren", vektoren],
  ["beschleunigung", beschleunigung], ["videoanalyse", videoanalyse], ["quizze", quizze], ["aufgaben", aufgaben],
], ".dp-kurve, .dp-achse, .dp-pfeil, .dp-sekante, .dp-seil");
