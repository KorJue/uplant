// Fachliche Prüfung: Physik, Klasse 8, Thermische Ausdehnung, Thema 3 „Aggregatzustände“.
//
// Nachgerechnet wird mit eigenen Formeln und Konstanten (tests/lib/physik.js), die Zeichnungen werden aus dem
// SVG zurückgelesen (Maßstab aus Gitterlinien data-wert und Achsenmarken data-wert-x):
//
//   1. TEILCHEN: Gitterplätze regelmäßig; Auslenkung warm : kalt = v̄(warm) : v̄(kalt) mit
//      v̄ = √(8 k T / (π m)) aus Boltzmann-Konstante und Molekülmasse; Flüssigkeit und Gas bewegen sich
//      im selben Verhältnis schneller; Gas weit, Flüssigkeit dicht; Abspielen bewegt die Zeit.
//   2. KELVIN: Reglerstufen bis genau −273,15 °C und nie darunter; Energiegerade E : E(0 °C) = T : 273,15 K mit
//      dem Ende beim absoluten Nullpunkt; Kelvin-Marken genau 273,15 neben den Celsius-Marken; Pfeillängen im
//      Verhältnis der mittleren Geschwindigkeiten, am Nullpunkt keine Pfeile und alle Teilchen auf ihren Plätzen.
//   3. ÜBERGÄNGE: Erwärmungskurve aus der eigenen Energiebilanz; Punkt, Anteile, Bilanz; Tabelle der
//      Energie je Kilogramm.
//   4. GRENZEN: Volumen von 1 kg Wasser gegen eine andere Dichteformel (Kell 1975), Wasserspiegel in Millimetern,
//      Vorhersage und Messung als Pfeile; Eisgitter: 36 gleich große Kugeln, die sich in jeder Stellung berühren und
//      nie überdecken, Rahmen und Säule schrumpfen wie das Volumen; Gummiband (λ − 1/λ² ~ 1 : T, hier als kubische
//      Gleichung) gegen Kupferdraht (α · L₀ · ΔT), Kette mit unveränderter Länge.
//   5. BINDUNG: Mulde, Umkehrpunkte durch Bisektion, Mitte wandert nach außen, Trennung bei W ≥ 1.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler, text } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, vMittel, NULL_K, ALPHA, lies, rollen, welt, pfad, pkt, rolle, kasten, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-8/thermische-ausdehnung/aggregatzustaende.html";
// Energie je Kilogramm (kJ) und je Kilogramm und Kelvin (kJ/K), wie im Lehrbuch.
const C_EIS = 2.1, Q_S = 334, C_W = 4.19, Q_V = 2256, C_D = 2.0;

// Erwärmung von 1 kg Eis bei −120 °C (Vorgabe des Projektinhabers): Energie Schritt für Schritt aufgebraucht.
const START = -120;
function erwaermung(Q) {
  let rest = Q;
  const schritte = [["eis", C_EIS * -START], ["schmelzen", Q_S], ["wasser", C_W * 100], ["verdampfen", Q_V], ["dampf", C_D * 20]];
  let theta = START;
  for (const [art, bedarf] of schritte) {
    const teil = Math.min(rest, bedarf);
    const anteil = teil / bedarf;
    if (art === "eis") theta = START - START * anteil;
    if (art === "wasser") theta = 100 * anteil;
    if (art === "dampf") theta = 100 + 20 * anteil;
    if (rest <= bedarf + 1e-12) {
      const a = { eis: 0, wasser: 0, dampf: 0 };
      if (art === "eis") a.eis = 1;
      if (art === "schmelzen") { a.eis = 1 - anteil; a.wasser = anteil; }
      if (art === "wasser") a.wasser = 1;
      if (art === "verdampfen") { a.wasser = 1 - anteil; a.dampf = anteil; theta = 100; }
      if (art === "dampf") a.dampf = 1;
      if (art === "schmelzen") theta = 0;
      return { theta, ...a, art };
    }
    rest -= bedarf;
  }
  return { theta, eis: 0, wasser: 0, dampf: 1, art: "dampf" };
}
// Energiemulde (Modell der Seite) und ihre Umkehrpunkte — durch Bisektion, nicht über die Formel.
const mulde = (r) => (1 - Math.exp(-3 * (r - 1))) ** 2 - 1;
function nullstelle(f, a, b) {
  let fa = f(a);
  for (let i = 0; i < 200; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; }
  return (a + b) / 2;
}

// ════════════════ 1. Teilchenmodell ════════════════

async function teilchen(page) {
  const ZUST = { fest: [-150, -5], fluessig: [5, 95], gas: [110, 400] };
  async function felder(t) {
    await setzeRegler(page, "tc-t", t);
    return page.evaluate(() => [...document.querySelectorAll("#tc-mount g[data-zustand]")].map((g) => ({
      zustand: g.dataset.zustand, theta: Number(g.dataset.theta),
      t: [...g.querySelectorAll("circle.ta-teilchen")].map((c) => ({ i: Number(c.dataset.i), x: Number(c.getAttribute("cx")), y: Number(c.getAttribute("cy")), gx: Number(c.dataset.gx), gy: Number(c.dataset.gy) })),
    })));
  }
  const vorher = await felder(37), nachher = await felder(38), spaeter = await felder(211);
  pruefe(vorher.length === 6, `Teilchen: ${vorher.length} Felder statt 6`);
  for (const [k, [t1, t2]] of Object.entries(ZUST)) {
    const f = vMittel(t2) / vMittel(t1);
    const fk = (feld, th) => feld.find((x) => x.zustand === k && x.theta === th);
    pruefe(!!fk(vorher, t1) && !!fk(vorher, t2), `Teilchen ${k}: die Temperaturen ${t1} °C und ${t2} °C fehlen`);
    if (!fk(vorher, t1) || !fk(vorher, t2)) continue;
    if (k !== "gas") {
      // Fest und flüssig: Auslenkung aus dem Platz, warm f-mal so weit (bei gleichem Takt also f-mal so schnell).
      for (const feld of [vorher, spaeter]) {
        const a = fk(feld, t1).t, b = fk(feld, t2).t;
        const xs = [...new Set(a.map((q) => q.gx))].sort((p, q) => p - q), ys = [...new Set(a.map((q) => q.gy))].sort((p, q) => p - q);
        const abst = xs.slice(1).map((x, i) => x - xs[i]).concat(ys.slice(1).map((y, i) => y - ys[i]));
        if (k === "fest") pruefe(xs.length * ys.length === a.length && abst.every((d) => nahe(d, abst[0], 1e-9)), "Teilchen fest: die Gitterplätze bilden kein regelmäßiges Gitter");
        const falsch = a.filter((q) => { const w = b.find((x) => x.i === q.i); return !w || w.gx !== q.gx || !nahe(w.x - w.gx, f * (q.x - q.gx), 2e-3) || !nahe(w.y - w.gy, f * (q.y - q.gy), 2e-3); });
        pruefe(falsch.length === 0, `Teilchen ${k}: bei ${falsch.length} Teilchen ist die Auslenkung warm nicht ${f.toFixed(4)}-mal die Auslenkung kalt`);
        const maxAus = Math.max(...a.map((q) => Math.hypot(q.x - q.gx, q.y - q.gy)), ...b.map((q) => Math.hypot(q.x - q.gx, q.y - q.gy)));
        if (k === "fest") pruefe(maxAus < 15 - 8, `Teilchen fest: Auslenkung ${maxAus.toFixed(2)} — Nachbarn würden sich berühren`);
      }
    } else {
      const da = fk(vorher, t1).t.map((q) => { const n = fk(nachher, t1).t.find((x) => x.i === q.i); return { i: q.i, d: Math.hypot(n.x - q.x, n.y - q.y), q }; });
      const db = fk(vorher, t2).t.map((q) => { const n = fk(nachher, t2).t.find((x) => x.i === q.i); return { i: q.i, d: Math.hypot(n.x - q.x, n.y - q.y), q }; });
      // An einer Wand wird die Bewegung gespiegelt — dort taugt der Schritt nicht als Maß.
      const frei = (q) => k !== "gas" || (q.x > 14 && q.x < 196 && q.y > 14 && q.y < 126);
      const paare = da.filter((x) => frei(x.q)).map((x) => [x, db.find((y) => y.i === x.i)]).filter(([a, y]) => y && frei(y.q) && a.d > 1e-3);
      const ratios = paare.map(([x, y]) => y.d / x.d).sort((p, q) => p - q);
      const median = ratios[Math.floor(ratios.length / 2)];
      pruefe(paare.length >= 3 && nahe(median, f, 2e-3),
        `Teilchen ${k}: warm bewegen sich die Teilchen ${median && median.toFixed(4)}-mal so schnell, nachgerechnet ${f.toFixed(4)}`);
    }
  }
  // Dichte: mittlerer Abstand zum nächsten Nachbarn — Gas weit, Flüssigkeit dicht wie das Gitter.
  const nn = (pts) => pts.reduce((s, p) => s + Math.min(...pts.filter((q) => q !== p).map((q) => Math.hypot(q.x - p.x, q.y - p.y))), 0) / pts.length;
  const nnF = nn(vorher.find((x) => x.zustand === "fest").t), nnL = nn(vorher.find((x) => x.zustand === "fluessig").t), nnG = nn(vorher.find((x) => x.zustand === "gas").t);
  pruefe(nnL < 1.4 * nnF && nnG > 1.5 * nnL, `Teilchen: Abstände fest ${nnF.toFixed(1)}, flüssig ${nnL.toFixed(1)}, gas ${nnG.toFixed(1)} — Gas ist nicht weit, Flüssigkeit nicht dicht`);
  // Bilanz: mittlere Geschwindigkeiten in m/s und ihr Verhältnis.
  for (const [k, [t1, t2]] of Object.entries(ZUST)) {
    pruefe(trifft(await rolle(page, "#tc-bilanz", `v-${k}-0`), vMittel(t1), 0) && trifft(await rolle(page, "#tc-bilanz", `v-${k}-1`), vMittel(t2), 0)
      && trifft(await rolle(page, "#tc-bilanz", `faktor-${k}`), vMittel(t2) / vMittel(t1), 2), `Teilchen ${k}: die Geschwindigkeiten in der Bilanz stimmen nicht`);
  }
  // Abspielen bewegt die Zeit, Anhalten hält sie an.
  await setzeRegler(page, "tc-t", 0);
  await page.click("#tc-play");
  await page.waitForTimeout(400);
  await page.click("#tc-play");
  const t1 = Number(await page.inputValue("#tc-t"));
  await page.waitForTimeout(250);
  const t2 = Number(await page.inputValue("#tc-t"));
  pruefe(t1 > 0 && t1 === t2, `Teilchen: Abspielen und Anhalten wirken nicht (Zeit ${t1} → ${t2})`);
}

// ════════════════ 2. Absoluter Nullpunkt und Kelvin-Skala ════════════════

async function kelvin(page) {
  // Die Stufen des Reglers: Die Anzeige nennt die Temperatur, mit der gerechnet wird.
  const max = Number(await page.getAttribute("#kv-stufe", "max"));
  const stufen = [];
  for (let i = 0; i <= max; i++) { await setzeRegler(page, "kv-stufe", i); stufen.push(z((await text(page, "#kv-stufe-anzeige")).replace(/\s*°C/, ""))); }
  pruefe(nahe(stufen[0], -NULL_K, 1e-9) && stufen.every((t) => t >= -NULL_K - 1e-9), `Kelvin: der Regler beginnt nicht genau beim absoluten Nullpunkt oder geht darunter (${stufen[0]})`);
  pruefe(stufen.every((t, i) => i === 0 || (t > stufen[i - 1] && t - stufen[i - 1] <= 10)) && [0, 20, 100, 400].every((t) => stufen.includes(t)), "Kelvin: die Reglerstufen steigen nicht gleichmäßig an oder 0, 20, 100, 400 °C fehlen");
  const v0 = vMittel(0);
  let pfeil0 = null;
  for (const t of [0, -NULL_K, -270, -200, -10, 20, 50, 100, 400]) {
    const i = stufen.findIndex((x) => nahe(x, t, 1e-9));
    await setzeRegler(page, "kv-stufe", i);
    const T = t + NULL_K, e = T / NULL_K, v = vMittel(t), wo = `Kelvin ${t} °C`;
    const sv = await lies(page, '#kv-mount g[data-diagramm="kelvin"]'), w = welt(sv);
    const gerade = pfad(sv, w, "energie");
    pruefe(gerade.length >= 2 && nahe(gerade[0][0], -NULL_K, 0.3) && nahe(gerade[0][1], 0, 3e-3) && gerade.every(([x, y]) => nahe(y, (x + NULL_K) / NULL_K, 3e-3)), `${wo}: die Gerade ist nicht E : E(0 °C) = T : 273,15 K oder beginnt nicht beim absoluten Nullpunkt`);
    const [jetzt] = pkt(sv, w, "jetzt"), [null0] = pkt(sv, w, "nullpunkt");
    pruefe(!!jetzt && nahe(jetzt[0], t, 0.3) && nahe(jetzt[1], e, 3e-3), `${wo}: der Punkt steht nicht bei (${t} | ${e.toFixed(4)})`);
    pruefe(!!null0 && nahe(null0[0], -NULL_K, 0.3) && nahe(null0[1], 0, 3e-3), `${wo}: der absolute Nullpunkt ist falsch markiert`);
    // Die Kelvin-Skala: Marke K steht genau unter ϑ = K − 273,15 °C. Auf 0,05 K genau — die Zeichnung trägt
    // Hundertstel Bildpunkte (≈ 0,02 K); eine um 0,15 verschobene Skala (273 statt 273,15) fiele sonst durch.
    const marken = await page.evaluate(() => [...document.querySelectorAll("#kv-mount line[data-wert-k]")].map((l) => [Number(l.dataset.wertK), Number(l.getAttribute("x1"))]));
    pruefe(marken.length >= 6 && marken.some(([K]) => K === 0) && marken.every(([K, x]) => nahe(w.X(x), K - NULL_K, 0.05)), `${wo}: die Kelvin-Marken stehen nicht 273,15 neben den Celsius-Marken`);
    // Teilchen und Pfeile.
    const feld = await page.evaluate(() => {
      const g = document.querySelector("#kv-mount g[data-zustand]");
      const r = g.querySelector("rect.ta-feld");
      return {
        zustand: g.dataset.zustand, b: Number(r.getAttribute("width")), h: Number(r.getAttribute("height")),
        pfeile: [...g.querySelectorAll('line[data-rolle="pfeil"]')].map((l) => ["x1", "y1", "x2", "y2"].map((a) => Number(l.getAttribute(a)))),
        teilchen: [...g.querySelectorAll("circle.ta-teilchen")].map((c) => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))]),
        plaetze: [...g.querySelectorAll("circle.ta-gitterplatz")].map((c) => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))]),
        still: !!g.querySelector('[data-rolle="stillstand"]'),
      };
    });
    pruefe(feld.zustand === (t <= 0 ? "fest" : t < 100 ? "fluessig" : "gas"), `${wo}: Wasser ist als „${feld.zustand}“ gezeichnet`);
    const laengen = feld.pfeile.map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1));
    if (T < 1e-9) {
      pruefe(laengen.length === 0 && feld.still && feld.teilchen.every(([x, y], k) => nahe(x, feld.plaetze[k][0], 1e-3) && nahe(y, feld.plaetze[k][1], 1e-3)), `${wo}: am absoluten Nullpunkt bewegen sich die Teilchen noch`);
    } else {
      if (t === 0) pfeil0 = laengen[0];
      pruefe(laengen.length >= 3 && pfeil0 !== null && laengen.every((l) => nahe(l / pfeil0, v / v0, 2e-3)), `${wo}: die Pfeile sind nicht ${(v / v0).toFixed(4)}-mal so lang wie bei 0 °C`);
      pruefe(feld.pfeile.every(([, , x2, y2]) => x2 > 0 && x2 < feld.b && y2 > 0 && y2 < feld.h), `${wo}: ein Pfeil ragt aus dem Feld`);
    }
    const B_ = (r) => rolle(page, "#kv-bilanz", r);
    pruefe(trifft(await B_("t"), T, 2) && trifft(await B_("v"), v, 0) && trifft(await B_("v0"), v0, 0) && trifft(await B_("e"), e, 4), `${wo}: die Bilanz stimmt nicht`);
    const tx = await text(page, "#kv-text");
    pruefe(T < 1e-9 ? /stehen die Teilchen still/.test(tx) : tx.includes(`noch ${String(r2(T)).replace(".", ",")} K`), `${wo}: der Text nennt den Abstand zum absoluten Nullpunkt nicht`);
  }
  const b = await kasten(page, "sec-kelvin");
  pruefe(b.includes(`T = 20 + 273,15 = ${String(20 + NULL_K).replace(".", ",")} K`) && b.includes(`100 °C = ${String(100 + NULL_K).replace(".", ",")} K`) && b.includes(`77 − 273,15 = −${String(r2(NULL_K - 77)).replace(".", ",")} °C`)
    && b.includes(`373,15 : 273,15 ≈ ${(373.15 / NULL_K).toFixed(2).replace(".", ",")}`), "Kelvin: das Beispiel rechnet falsch");
  const ach = await kasten(page, "sec-kelvin", "achtung-box");
  pruefe(ach.includes("313,15 K und 293,15 K") && ach.includes("rund 7 %") && nahe(313.15 / 293.15 - 1, 0.07, 0.005), "Kelvin: der Achtung-Kasten rechnet falsch");
  const def = await kasten(page, "sec-kelvin", "definition-box");
  pruefe(def.includes("T = ϑ + 273,15 K") && def.includes("0 K = −273,15 °C"), "Kelvin: die Definition der Kelvin-Skala fehlt");
}

// ════════════════ 3. Übergänge ════════════════

// Die Übergänge als Diagramm: je Paar ein Pfeil hin und einer zurück, Begriff und Energierichtung wie im Lehrbuch.
const UEBERGAENGE = {
  "fest>fluessig": ["Schmelzen", "zu"], "fluessig>fest": ["Erstarren", "ab"],
  "fluessig>gas": ["Verdampfen", "zu"], "gas>fluessig": ["Kondensieren", "ab"],
  "fest>gas": ["Sublimieren", "zu"], "gas>fest": ["Resublimieren", "ab"],
};
async function liesSchema(page) {
  return page.evaluate(() => {
    const zahl = (e, a) => Number(e.getAttribute(a));
    return {
      knoten: [...document.querySelectorAll('#ue-schema g[data-rolle="zustand"]')].map((g) => { const r = g.querySelector("rect"); return { key: g.dataset.zustand, x: zahl(r, "x") + zahl(r, "width") / 2, y: zahl(r, "y") + zahl(r, "height") / 2 }; }),
      pfeile: [...document.querySelectorAll('#ue-schema line[data-rolle="uebergang"]')].map((l) => ({
        von: l.dataset.von, nach: l.dataset.nach, begriff: l.dataset.begriff, energie: l.classList.contains("zu") ? "zu" : l.classList.contains("ab") ? "ab" : "?",
        aktiv: l.classList.contains("aktiv"), x1: zahl(l, "x1"), y1: zahl(l, "y1"), spitze: l.dataset.spitze.split(",").map(Number),
      })),
      texte: [...document.querySelectorAll('#ue-schema text[data-rolle="begriff"]')].map((t) => ({ von: t.dataset.von, nach: t.dataset.nach, text: t.textContent, x: zahl(t, "x"), y: zahl(t, "y"), energie: t.classList.contains("zu") ? "zu" : "ab" })),
      // Nur der Kasten mit dem Diagramm — die Energie je Kilogramm steht weiter in einer Tabelle.
      tabelle: !!document.getElementById("ue-schema").closest(".wissen-box").querySelector("table"),
    };
  });
}
// Abstand eines Punktes von einer Strecke.
function abstand([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
async function pruefeSchema(page, art, wo) {
  const sc = await liesSchema(page);
  const k = Object.fromEntries(sc.knoten.map((n) => [n.key, n]));
  pruefe(sc.knoten.length === 3 && k.fest && k.fluessig && k.gas, `${wo}: das Diagramm hat nicht die drei Zustände`);
  pruefe(sc.pfeile.length === 6 && new Set(sc.pfeile.map((p) => `${p.von}>${p.nach}`)).size === 6, `${wo}: nicht genau ein Pfeil je Richtung`);
  for (const p of sc.pfeile) {
    const soll = UEBERGAENGE[`${p.von}>${p.nach}`];
    pruefe(!!soll && p.begriff === soll[0] && p.energie === soll[1], `${wo}: der Pfeil ${p.von} → ${p.nach} heißt „${p.begriff}“ (${p.energie}), richtig ist „${soll && soll[0]}“ (${soll && soll[1]})`);
    // Die Spitze zeigt zum Zielzustand, der Anfang liegt beim Ausgangszustand.
    const d = (pt, n) => Math.hypot(pt[0] - n.x, pt[1] - n.y);
    if (k[p.von] && k[p.nach]) pruefe(d(p.spitze, k[p.nach]) < d(p.spitze, k[p.von]) && d([p.x1, p.y1], k[p.von]) < d([p.x1, p.y1], k[p.nach]), `${wo}: der Pfeil „${p.begriff}“ zeigt in die falsche Richtung`);
  }
  // Jeder Begriff steht an seinem eigenen Pfeil — näher an ihm als an jedem anderen.
  for (const t of sc.texte) {
    const naechster = sc.pfeile.map((p) => [p, abstand([t.x, t.y], [p.x1, p.y1], p.spitze)]).sort((a, b) => a[1] - b[1])[0][0];
    pruefe(t.text === UEBERGAENGE[`${t.von}>${t.nach}`][0] && naechster.von === t.von && naechster.nach === t.nach && t.energie === naechster.energie, `${wo}: „${t.text}“ steht nicht am Pfeil ${t.von} → ${t.nach}`);
  }
  pruefe(sc.texte.length === 6, `${wo}: ${sc.texte.length} Begriffe statt 6`);
  const aktiv = sc.pfeile.filter((p) => p.aktiv).map((p) => p.begriff);
  const soll = art === "schmelzen" ? ["Schmelzen"] : art === "verdampfen" ? ["Verdampfen"] : [];
  pruefe(JSON.stringify(aktiv) === JSON.stringify(soll), `${wo}: hervorgehoben ist ${aktiv.join(", ") || "nichts"}, gerade geschieht ${soll.join("") || "kein Übergang"}`);
  pruefe(!sc.tabelle, `${wo}: im Kasten „Die Übergänge“ steht noch eine Tabelle`);
}

async function uebergaenge(page) {
  const knick = [[0, -120], [252, 0], [586, 0], [1005, 100], [3261, 100], [3301, 120]];
  pruefe(nahe(knick[1][0], C_EIS * 120, 1e-9) && nahe(knick[5][0], C_EIS * 120 + Q_S + C_W * 100 + Q_V + C_D * 20, 1e-9), "Übergänge: die Knicke der Prüfung stimmen nicht");
  pruefe(await page.evaluate(() => Number(document.getElementById("ue-q").max)) === 3301, "Übergänge: der Regler endet nicht beim Ende der Kurve (3301 kJ)");
  for (const Q of [0, 21, 126, 252, 400, 586, 800, 1005, 2000, 3261, 3281, 3301]) {
    const q = await setzeRegler(page, "ue-q", Q);
    const s = erwaermung(q), wo = `Übergänge Q = ${q}`;
    const sv = await lies(page, '#ue-mount g[data-diagramm="kurve"]'), w = welt(sv);
    const ganz = pfad(sv, w, "ganze-kurve");
    pruefe(ganz.length === knick.length && ganz.every(([x, y], i) => nahe(x, knick[i][0], 0.5) && nahe(y, knick[i][1], 0.05)), `${wo}: die Erwärmungskurve hat andere Knicke`);
    const weg = pfad(sv, w, "weg");
    const ende = weg[weg.length - 1];
    pruefe(!!ende && nahe(ende[0], q, 0.5) && nahe(ende[1], s.theta, 0.05), `${wo}: der Weg endet nicht bei (${q} | ${s.theta.toFixed(2)})`);
    pruefe(weg.every(([x, y]) => nahe(y, erwaermung(x).theta, 0.06)), `${wo}: der Weg verlässt die Kurve`);
    const [jetzt] = pkt(sv, w, "jetzt");
    pruefe(!!jetzt && nahe(jetzt[0], q, 0.5) && nahe(jetzt[1], s.theta, 0.05), `${wo}: der Punkt steht falsch`);
    const anteile = await page.evaluate(() => {
      const rahmen = document.querySelector('#ue-mount [data-rolle="anteil-rahmen"]');
      return { b: Number(rahmen.getAttribute("width")), teile: [...document.querySelectorAll('#ue-mount [data-rolle="anteil"]')].map((r) => [r.dataset.stoff, Number(r.getAttribute("width"))]) };
    });
    const soll = { Eis: s.eis, Wasser: s.wasser, Dampf: s.dampf };
    pruefe(Object.entries(soll).every(([n, a]) => nahe((anteile.teile.find(([m]) => m === n) || [0, 0])[1] / anteile.b, a, 1e-3)), `${wo}: der Anteilsbalken stimmt nicht`);
    pruefe(trifft(await rolle(page, "#ue-bilanz", "theta"), s.theta, 1) && trifft(await rolle(page, "#ue-bilanz", "eis"), 100 * s.eis, 1)
      && trifft(await rolle(page, "#ue-bilanz", "wasser"), 100 * s.wasser, 1) && trifft(await rolle(page, "#ue-bilanz", "dampf"), 100 * s.dampf, 1), `${wo}: die Bilanz stimmt nicht`);
    const plateau = s.art === "schmelzen" || s.art === "verdampfen";
    await pruefeSchema(page, s.art, wo);
    pruefe(/bleibt bei/.test(await text(page, "#ue-text")) === plateau, `${wo}: der Text beurteilt das Plateau falsch`);
  }
  // Übliche Breite (Vorgabe des Projektinhabers): Das Widget bleibt in seiner Karte, und weil die Kurve bei −120 °C
  // beginnt, ist das Erwärmen des Eises (252 kJ) trotzdem mehr als ein Strich — mindestens 30 Bildpunkte bei
  // 1200 px Fensterbreite. Der Regler liegt unter der Achse: Die Mitte seines Knopfs (16 Bildpunkte breit) steht an
  // beiden Anschlägen über ihrem Wert. Auch auf dem Telefon; die Seite selbst rollt nie seitlich.
  for (const breite of [1200, 390]) {
    await page.setViewportSize({ width: breite, height: 900 });
    await page.locator("#ue-q").scrollIntoViewIfNeeded();
    const m = await page.evaluate(() => {
      const svg = document.querySelector("#ue-mount svg"), ctm = svg.getScreenCTM();
      const px = (x) => new DOMPoint(x, 0).matrixTransform(ctm).x;
      const marken = [...svg.querySelectorAll('g[data-diagramm="kurve"] line[data-wert-x]')].map((l) => [Number(l.dataset.wertX), px(Number(l.getAttribute("x1")))]);
      const r = document.getElementById("ue-q"), k = r.getBoundingClientRect();
      // Gemessen an Zeichnung und Widget: Beide bleiben im Widget beziehungsweise in der Karte.
      const w = r.closest(".widget").getBoundingClientRect(), c = r.closest("section.card").getBoundingClientRect(), z = svg.getBoundingClientRect();
      return { marken, links: k.left, rechts: k.right, max: Number(r.max), fenster: document.documentElement.clientWidth, seite: document.documentElement.scrollWidth,
        inKarte: w.left >= c.left - 0.5 && w.right <= c.right + 0.5 && z.left >= w.left - 0.5 && z.right <= w.right + 0.5 && k.left >= w.left - 0.5 && k.right <= w.right + 0.5 };
    });
    const [a, z] = [m.marken[0], m.marken[m.marken.length - 1]];
    const proKJ = (z[1] - a[1]) / (z[0] - a[0]), X = (q) => a[1] + (q - a[0]) * proKJ;
    if (breite === 1200) pruefe(proKJ * 252 >= 30, `Übergänge: das Erwärmen des Eises ist nur ${(proKJ * 252).toFixed(0)} Bildpunkte lang`);
    pruefe(m.inKarte, `Übergänge (${breite} px): das Widget ragt über seine Karte hinaus`);
    pruefe(nahe(m.links + 8, X(0), 1.5) && nahe(m.rechts - 8, X(m.max), 1.5),
      `Übergänge (${breite} px): der Regler liegt nicht unter der Achse — Knopf links bei ${(m.links + 8).toFixed(1)} statt ${X(0).toFixed(1)}, rechts bei ${(m.rechts - 8).toFixed(1)} statt ${X(m.max).toFixed(1)}`);
    pruefe(m.seite <= m.fenster, `Übergänge (${breite} px): die Seite rollt seitlich (${m.seite} > ${m.fenster})`);
  }
  await page.setViewportSize({ width: 1200, height: 900 });

  // Die Zahlen im Beispiel-Kasten.
  const b = await kasten(page, "sec-uebergaenge");
  for (const [txt, w] of [["−120 °C auf 0 °C: ", 2.1 * 120], ["Schmelzen: ", 334], ["0 °C auf 100 °C: ", 4.19 * 100], ["Verdampfen: ", 2256], ["100 °C auf 120 °C: ", 2.0 * 20]]) {
    pruefe(b.includes(`${txt}${String(Math.round(w))} kJ`), `Übergänge: „${txt}${Math.round(w)} kJ“ fehlt im Beispiel`);
  }
  pruefe(2256 / 419 > 5 && 2256 / 419 < 6 && b.includes("mehr als fünfmal"), "Übergänge: „mehr als fünfmal“ stimmt nicht");
  // Die Tabelle „Energie je Kilogramm“: Werte wie im Lehrbuch, in der Reihenfolge der Erwärmungskurve.
  const tab = await page.evaluate(() => { const t = [...document.querySelectorAll("#sec-uebergaenge .wissen-box table.ta-tabelle")].pop(); return [...t.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => c.innerText.trim())); });
  const de = (x, st) => x.toFixed(st).replace(".", ",");
  const soll = [`${de(C_EIS, 1)} kJ je K`, `${Q_S} kJ`, `${de(C_W, 2)} kJ je K`, `${Q_V} kJ`, `${de(C_D, 1)} kJ je K`];
  pruefe(JSON.stringify(tab[1].slice(1)) === JSON.stringify(soll), `Übergänge: die Tabelle der Energie je Kilogramm nennt ${tab[1].slice(1).join(" | ")}`);
}

// ════════════════ 4. Grenzen des Teilchenmodells ════════════════

// Volumen von 1 kg Wasser über 1000 ml in mm³ nach der Dichteformel von Kell (1975), ρ in kg/m³. Die Seite benutzt die
// Werte von Tanaka u. a. (2001); beide Messungen unterscheiden sich hier um höchstens 4 mm³ von einer Million.
const kell = (t) => 1e9 / ((999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.87985e-3 * t)) - 1e6;
const EIS_ML = 1000 / 0.917;     // Volumen von 1 kg Eis bei 0 °C, Dichte 0,917 g/cm³
// Länge des Gummibands: λ³ − c · λ² − 1 = 0 mit c = 1,75 · 293,15 K : T — nach Newton von oben.
function gummi(theta) {
  const c = (1.75 * (20 + NULL_K)) / (theta + NULL_K);
  let l = 3;
  for (let i = 0; i < 60; i++) l -= (l ** 3 - c * l * l - 1) / (3 * l * l - 2 * c * l);
  return 10 * l;
}
async function grenzen(page) {
  // ---------- Wasser ----------
  const werte = [];
  for (let t = 0; t <= 12; t++) {
    pruefe((await setzeRegler(page, "wa-t", t)) === t, `Wasser: der Regler nimmt ${t} °C nicht an`);
    const wo = `Wasser ${t} °C`;
    const B_ = (r) => rolle(page, "#wa-bilanz", r);
    const v = z(await B_("v")), schritt = z(await B_("schritt"));
    werte.push(v);
    pruefe(nahe(v, kell(t), 5) && Number.isInteger(v), `${wo}: 1000 ml + ${v} mm³, nachgerechnet ${kell(t).toFixed(1)} mm³`);
    pruefe(nahe(v + schritt, kell(t + 1), 5), `${wo}: der nächste Grad bringt ${schritt} mm³, nachgerechnet ${(kell(t + 1) - kell(t)).toFixed(1)} mm³`);
    if (t > 0) pruefe(z(await B_("dv")) === v - werte[0] && nahe(z(await B_("dh")), (v - werte[0]) / 10, 1e-9), `${wo}: ΔV oder der Weg des Spiegels stimmt nicht`);
    const R = await rollen(page, "#wa-mount");
    // Spiegel: Höhe über der Marke 0, gemessen an der Skala am Rohr; 0 ist der Stand bei 4 °C.
    const skala = await page.evaluate(() => [...document.querySelectorAll("#wa-mount line.ta-skala[data-wert]")].map((l) => [Number(l.dataset.wert), Number(l.getAttribute("y1"))]));
    const [n0, n1] = [skala[0], skala[skala.length - 1]], mm = (y) => n0[0] + ((y - n0[1]) * (n1[0] - n0[0])) / (n1[1] - n0[1]);
    pruefe(nahe(mm(R.saeule[0].y), (v - kell(4)) / 10, 0.6), `${wo}: der Wasserspiegel steht bei ${mm(R.saeule[0].y).toFixed(1)} mm, nachgerechnet ${((v - kell(4)) / 10).toFixed(1)} mm`);
    // Pfeile: Das einfache Modell sagt immer „hinauf“, die Messung folgt dem Vorzeichen.
    const hinauf = (l) => l.y2 < l.y1, passt = kell(t + 1) > kell(t);
    pruefe(hinauf(R.vorhersage[0]) && hinauf(R.messung[0]) === passt, `${wo}: ein Pfeil zeigt falsch`);
    pruefe(R.vergleich[0].text === (passt ? "gleiche Richtung" : "Widerspruch!") && /stimmt nicht/.test(await B_("urteil")) === !passt, `${wo}: Vergleich oder Urteil stimmt nicht`);
    const sv = await lies(page, '#wa-mount g[data-diagramm="wasser"]'), w = welt(sv);
    const [jetzt] = pkt(sv, w, "jetzt"), gem = pkt(sv, w, "gemessen");
    pruefe(!!jetzt && nahe(jetzt[0], t, 0.01) && nahe(jetzt[1], v, 0.5) && gem.length === t && gem.every(([x, y]) => nahe(y, werte[Math.round(x)], 0.5)), `${wo}: die Messpunkte im Diagramm stimmen nicht`);
    pruefe((t < 4 && /zieht sich beim Erwärmen zusammen/.test(await text(page, "#wa-text"))) || (t === 4 && /am wenigsten Platz/.test(await text(page, "#wa-text"))) || (t > 4 && /Über 4 °C steigt/.test(await text(page, "#wa-text"))), `${wo}: der Text passt nicht`);
  }
  pruefe(werte.indexOf(Math.min(...werte)) === 4, "Wasser: das kleinste Volumen liegt nicht bei 4 °C");
  // ---------- Eisgitter ----------
  let eis = null;
  for (let p = 0; p <= 100; p += 5) {
    await setzeRegler(page, "gi-p", p);
    const wo = `Eisgitter ${p} %`, R = await rollen(page, "#gi-mount"), T = R.teilchen, D = 2 * T[0].r;
    const V = EIS_ML + ((1000 - EIS_ML) * p) / 100;
    if (!eis) eis = { h: R["platz-eis"][0].height, saeule: R.saeule[0].height };
    pruefe(T.length === 36 && T.every((q) => q.r === T[0].r) && z(await rolle(page, "#gi-bilanz", "anzahl")) === 36, `${wo}: es sind nicht 36 gleich große Teilchen`);
    let kleinst = Infinity;
    const beruehrt = T.map(() => 0), zwischen = [0, 0, 0];
    for (let i = 0; i < T.length; i++) for (let k = i + 1; k < T.length; k++) {
      const d = Math.hypot(T[i].cx - T[k].cx, T[i].cy - T[k].cy);
      kleinst = Math.min(kleinst, d);
      if (nahe(d, D, 0.01)) { beruehrt[i]++; beruehrt[k]++; if (T[i]["data-reihe"] !== T[k]["data-reihe"]) zwischen[Math.min(T[i]["data-reihe"], T[k]["data-reihe"])]++; }
    }
    pruefe(kleinst >= D - 0.01, `${wo}: zwei Teilchen überdecken sich (Abstand ${kleinst.toFixed(2)} bei Durchmesser ${D})`);
    pruefe(beruehrt.every((n) => n >= 1) && zwischen.every((n) => n >= 4), `${wo}: die Teilchenreihen berühren sich nicht (${zwischen.join(", ")} Berührungen zwischen den Reihen)`);
    const oben = Math.min(...T.map((q) => q.cy - q.r)), unten = Math.max(...T.map((q) => q.cy + q.r)), li = Math.min(...T.map((q) => q.cx - q.r)), re = Math.max(...T.map((q) => q.cx + q.r));
    const F = R.platz[0];
    pruefe(nahe(F.height / eis.h, V / EIS_ML, 1e-3) && nahe(unten - oben, F.height, 0.02) && nahe(F.y, oben, 0.02) && F.x <= li && F.x + F.width >= re && F.width === R["platz-eis"][0].width, `${wo}: der Rahmen umschließt die Teilchen nicht oder ist nicht ${(V / EIS_ML).toFixed(4)}-mal so hoch wie im Eis`);
    pruefe(nahe(R.saeule[0].height / eis.saeule, V / EIS_ML, 1e-3) && nahe(z(R["saeule-text"][0].text.replace(" ml", "")), z(await rolle(page, "#gi-bilanz", "v")), 0.56), `${wo}: die Säule zeigt nicht ${V.toFixed(0)} ml`);
    pruefe(nahe(z(await rolle(page, "#gi-bilanz", "v")), V, 0.6) && nahe(z(await rolle(page, "#gi-bilanz", "anteil")), (100 * V) / EIS_ML, 0.1), `${wo}: die Bilanz stimmt nicht`);
  }
  pruefe(/schwimmt Eis auf Wasser/.test(await text(page, "#gi-text")), "Eisgitter: am Ende fehlt, warum Eis schwimmt");
  // ---------- Gummi und Kupfer ----------
  let kette0 = null;
  for (let t = 20; t <= 80; t += 10) {
    await setzeRegler(page, "gu-t", t);
    const wo = `Gummi ${t} °C`, L = gummi(t), dCu = 0.017 * 0.2 * (t - 20), R = await rollen(page, "#gu-mount");
    const skala = await page.evaluate(() => [...document.querySelectorAll("#gu-mount line.ta-skala[data-wert]")].map((l) => [Number(l.dataset.wert), Number(l.getAttribute("y1"))]));
    const cm = (skala[skala.length - 1][1] - skala[0][1]) / 20;
    pruefe(trifft(await rolle(page, "#gu-bilanz", "l"), L, 1) && nahe(R.gummi[0].height / cm, L, 0.06) && nahe(R.gummi[0].y, skala[0][1], 0.01), `${wo}: das Band ist ${(R.gummi[0].height / cm).toFixed(2)} cm lang, nachgerechnet ${L.toFixed(2)} cm`);
    pruefe(nahe(R.draht[0].height / cm, 20 + dCu / 10, 0.002) && trifft(await rolle(page, "#gu-bilanz", "dcu"), dCu, 3), `${wo}: der Kupferdraht ist falsch`);
    if (t > 20) pruefe(nahe(z(await rolle(page, "#gu-bilanz", "dl")), 20 - L, 0.051) && L < 20 && /hebt sein Gewicht an/.test(await text(page, "#gu-text")), `${wo}: Verkürzung oder Text stimmt nicht`);
    const k = R.kette[0], glied = [];
    for (let i = 2; i < k.z.length; i += 2) glied.push(Math.hypot(k.z[i] - k.z[i - 2], k.z[i + 1] - k.z[i - 1]));
    if (!kette0) kette0 = { laenge: k.laenge, enden: R.kettenende[1].cx - R.kettenende[0].cx };
    pruefe(glied.length === 32 && glied.every((g) => nahe(g, glied[0], 0.01)) && nahe(k.laenge, kette0.laenge, 0.1), `${wo}: die Kette ändert ihre Länge (${k.laenge.toFixed(1)} statt ${kette0.laenge.toFixed(1)})`);
    const enden = R.kettenende[1].cx - R.kettenende[0].cx;
    pruefe(nahe(enden / kette0.enden, L / 20, 0.003) && nahe(k.z[k.z.length - 2], R.kettenende[1].cx, 0.01) && nahe(k.z[k.z.length - 1], R.kettenende[1].cy, 0.02), `${wo}: die Kettenenden rücken nicht im Verhältnis ${(L / 20).toFixed(3)} zusammen`);
  }
  // ---------- Kästen ----------
  const b = await kasten(page, "sec-grenzen");
  pruefe(b.includes("Aus 1000 ml Wasser werden 1091 ml Eis, rund 1,09-mal so viel") && nahe(EIS_ML, 1091, 0.6) && b.includes("700 ml · 1,09 = 763 ml") && nahe(700 * 1.09, 763, 1e-9)
    && b.includes("545 ml : 1,09 = 500 ml") && b.includes("500 ml · 1,09 = 545 ml") && nahe(500 * 1.09, 545, 1e-9), "Grenzen: das Beispiel rechnet falsch");
  const wissen = await kasten(page, "sec-grenzen", "wissen-box");
  pruefe(/kleinstes Volumen/.test(wissen) && /Anomalie des Wassers/.test(wissen) && /gilt die Messung/.test(wissen), "Grenzen: im Merkkasten fehlt die Anomalie oder der Vorrang der Messung");
  pruefe(/Wasser zwischen 0 °C und 4 °C und gespanntes Gummi/.test(await kasten(page, "sec-grenzen", "achtung-box")), "Grenzen: der Achtung-Kasten nennt die Ausnahmen nicht");
}

// ════════════════ 5. Bindungsenergie ════════════════

async function bindung(page) {
  let mitteVorher = 1;
  for (const W of [0, 0.1, 0.4, 0.7, 0.99, 1, 1.2]) {
    const w0 = await setzeRegler(page, "bi-w", W);
    const wo = `Bindung W = ${w0}`, E = w0 - 1;
    const sv = await lies(page, '#bi-mount g[data-diagramm="mulde"]'), w = welt(sv);
    const kurve = pfad(sv, w, "mulde");
    pruefe(kurve.length > 50 && kurve.every(([x, y]) => nahe(y, mulde(x), 2e-3)), `${wo}: die Energiemulde ist falsch gezeichnet`);
    const tief = kurve.reduce((a, b) => (b[1] < a[1] ? b : a));
    pruefe(nahe(tief[0], 1, 0.02) && nahe(tief[1], -1, 2e-3), `${wo}: der tiefste Punkt liegt nicht bei (1 | −1)`);
    const r1 = w0 > 0 ? nullstelle((r) => mulde(r) - E, 0.5, 1) : 1;
    const r2 = w0 === 0 ? 1 : w0 < 1 ? nullstelle((r) => mulde(r) - E, 1, 60) : Infinity;
    const umkehr = pkt(sv, w, "umkehr").sort((a, b) => a[0] - b[0]);
    pruefe(umkehr.length >= 1 && nahe(umkehr[0][0], r1, 3e-3) && umkehr.every(([, y]) => nahe(y, E, 3e-3)), `${wo}: der innere Umkehrpunkt steht nicht bei r = ${r1.toFixed(4)}`);
    if (w0 > 0 && w0 < 1 && r2 <= 3) pruefe(umkehr.length === 2 && nahe(umkehr[1][0], r2, 3e-3), `${wo}: der äußere Umkehrpunkt steht nicht bei r = ${r2.toFixed(4)}`);
    const e = sv.linien.find((l) => l.rolle === "energie");
    pruefe(!!e && nahe(w.Y(e.y1), E, 3e-3) && nahe(w.X(e.x1), r1, 3e-3) && nahe(w.X(e.x2), Math.min(r2, 3), 3e-3), `${wo}: die Energielinie reicht nicht von r₁ bis r₂`);
    const eb = sv.linien.find((l) => l.rolle === "eb");
    pruefe(!!eb && nahe(Math.abs(w.Y(eb.y1) - w.Y(eb.y2)), 1, 3e-3), `${wo}: der Pfeil der Bindungsenergie ist nicht so lang wie die Mulde tief`);
    if (w0 > 0 && w0 < 1) {
      const m = (r1 + r2) / 2;
      const mi = sv.linien.find((l) => l.rolle === "mitte");
      pruefe(!!mi && nahe(w.X(mi.x1), m, 3e-3), `${wo}: die Mitte steht nicht bei ${m.toFixed(4)}`);
      pruefe(m > mitteVorher, `${wo}: die Mitte wandert nicht nach außen (${mitteVorher.toFixed(4)} → ${m.toFixed(4)})`);
      mitteVorher = m;
      const B_ = (r) => rolle(page, "#bi-bilanz", r);
      pruefe(trifft(await B_("r1"), r1, 3) && trifft(await B_("r2"), r2, 3) && trifft(await B_("mitte"), m, 3) && trifft(await B_("prozent"), (m - 1) * 100, 1) && trifft(await B_("fehlt"), 1 - w0, 2), `${wo}: die Bilanz stimmt nicht`);
    }
    if (w0 >= 1) pruefe(/kehrt nicht mehr um/.test(await text(page, "#bi-text")) && /entfernt sich/.test(await text(page, "#bi-bilanz")), `${wo}: die Trennung wird nicht genannt`);
  }
  const ach = await kasten(page, "sec-bindung", "achtung-box");
  pruefe(ach.includes("1,2 Tausendstel") && nahe(ALPHA.Stahl * 100 / 1000, 0.0012, 1e-12), "Bindung: „1,2 Tausendstel“ für Stahl bei 100 K stimmt nicht");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 5, {
    "quiz-teilchen": (o) => /schwingen heftiger/.test(o),
    "quiz-kelvin": (o) => /nicht mehr bewegen/.test(o),
    "quiz-uebergaenge": (o) => /bleibt bei 100 °C/.test(o),
    "quiz-grenzen": (o) => /erweitert es um/.test(o),
    "quiz-bindung": (o) => /nach außen aber weiter/.test(o),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des
// Vorrats — E1 22/200 (n ≈ 22), E2 106/200 (n ≈ 139), M1 61/200 (n ≈ 64), M2 36/200 (n ≈ 36), S1 44/200 (n ≈ 44),
// S2 131/200 (n ≈ 218), K1 13/200 (n ≈ 13), K2 63/200 (n ≈ 66); neu E3 74/200 (n ≈ 81), M3 39/200 (n ≈ 39),
// S3 39/200 (n ≈ 39), K3 164/200 (n ≈ 485). Für 80 Züge (UPLANT_ZUEGE=80): E2 47, S2 53.
const RUNDEN = 20;
const SCHRANKE = [7, 13, 12, 11, 9, 9, 10, 14, 9, 5, 11, 16];
const SCHRANKE_1KG = { E2: 47, S2: 53 };   // für 80 Züge
const TOL = 0.0051;
// E2 und S2: Bei 1 kg fallen Fehlerwerte auf die Lösung (dort steht NaN). Ob 1 kg wirklich gezogen wird, prüfen
// mehr Züge: Auf 1 kg entfallen gut 13 % der Kandidaten, 80 Züge verfehlen es mit Wahrscheinlichkeit unter 10⁻⁵.
const RUNDEN_1KG = 80;
const MIT_EINEM_KG = new Set();
async function aufgaben(page) {
  const auf = [
    ["E1 Celsius und Kelvin", (f) => {
      let m = f.match(/Rechne (−?\d+) °C in Kelvin um/);
      if (m) { const th = z(m[1]); return { richtig: th + NULL_K, toleranz: 0.001, falsch: [[th - NULL_K, "Kelvin-Werte sind größer als Celsius-Werte"], [th + 273, "genau gilt T = ϑ + 273,15 K"]] }; }
      m = f.match(/Rechne ([\d,]+) K in Grad Celsius um/);
      if (!m) return null;
      const T = z(m[1]);
      return { richtig: r2(T - NULL_K), toleranz: 0.001, falsch: [[T + NULL_K, "Celsius-Werte sind kleiner als Kelvin-Werte"], [T - 273, "genau gilt ϑ = T − 273,15 °C"]] };
    }],
    ["E2 Wasser erwärmen", (f) => {
      const m = f.match(/([\d,]+) kg Wasser werden von (\d+) °C auf (\d+) °C erwärmt\./);
      if (!m) return null;
      const kg = z(m[1]), t1 = Number(m[2]), t2 = Number(m[3]), dT = t2 - t1;
      return { richtig: r2(kg * C_W * dT), toleranz: TOL,
        falsch: [[kg * C_W * t2, "ΔT ist der Temperaturunterschied"], [kg === 1 ? NaN : C_W * dT, "Energie für 1 kg"], [kg * C_W, "Energie für 1 K"], [kg * C_EIS * dT, "gelten für Eis"]],
        pruefe: () => { if (kg === 1) MIT_EINEM_KG.add("E2"); } };
    }],
    ["E3 Wasser um 4 °C", (f) => {
      const m = f.match(/nimmt bei (\d+) °C ein Volumen von 1000 ml \+ (\d+) mm³ ein und bei (\d+) °C ein Volumen von 1000 ml \+ (\d+) mm³\./);
      if (!m) return null;
      const [t1, a, t2, b] = m.slice(1).map(Number);
      return { richtig: b - a, toleranz: 0.001,
        falsch: [[a - b, b < a ? "Das Vorzeichen fehlt" : "Falsch herum abgezogen"], [a + b, "nicht ihre Summe"], [t2 - t1, "Das ist die Temperaturänderung"]],
        pruefe: (frage) => pruefe(nahe(a, kell(t1), 5) && nahe(b, kell(t2), 5) && a !== b, `E3: die Volumen sind nicht die von Wasser — „${frage}“`) };
    }],
    ["M1 Eis aus der Kühltruhe", (f) => {
      const m = f.match(/([\d,]+) kg Eis kommen mit (−\d+) °C aus der Kühltruhe\./);
      if (!m) return null;
      const kg = z(m[1]), d = -z(m[2]);
      return { richtig: r2(kg * (C_EIS * d + Q_S)), toleranz: TOL,
        falsch: [[kg * Q_S, "erst von"], [kg * C_EIS * d, "geschmolzen ist es noch nicht"], [kg * (C_W * d + Q_S), "Bis 0 °C ist es noch Eis"], [kg * (Q_S - C_EIS * d), "nicht abgezogen"]] };
    }],
    ["M2 Der Topf kocht leer", (f) => {
      const m = f.match(/stehen ([\d,]+) kg Wasser von (\d+) °C auf dem Herd\./);
      if (!m) return null;
      const kg = z(m[1]), d = 100 - Number(m[2]);
      return { richtig: r2(kg * (C_W * d + Q_V)), toleranz: TOL,
        falsch: [[kg * Q_V, "erst von"], [kg * C_W * d, "verdampft ist es noch nicht"], [kg * (C_W * d + Q_S), "braucht das Schmelzen"], [kg * (C_W * 100 + Q_V), "Es wird nur um"]] };
    }],
    ["M3 Die Flasche im Gefrierfach", (f) => {
      const m = f.match(/Eine Flasche mit (\d+) ml Wasser liegt im Gefrierfach\./);
      if (!m || !f.includes("1,09-mal so viel Platz")) return null;
      const V = Number(m[1]);
      return { richtig: r2(V * 1.09), toleranz: TOL,
        falsch: [[V * 0.09, "nur, was dazukommt"], [V / 1.09, "Geteilt statt malgenommen"], [V * 0.91, "wird das Volumen größer, nicht kleiner"], [V, "ein weites Gitter mit Löchern"]] };
    }],
    ["S1 Wie viel Eis?", (f) => {
      const m = f.match(/Mit ([\d.,]+) kJ wird Eis von 0 °C geschmolzen und das Schmelzwasser auf (\d+) °C erwärmt\./);
      if (!m) return null;
      const Q = z(m[1]), t2 = Number(m[2]), je = Q_S + C_W * t2;
      return { richtig: Q / je, toleranz: TOL, falsch: [[Q / Q_S, "reichen nur zum Schmelzen"], [Q * je, "Rückwärts wird geteilt"], [Q / (C_W * t2), "Das Eis muss erst schmelzen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck) && nahe(Q / je, r2(Q / je), 1e-9), `S1: keine Probe oder krumme Masse — „${frage}“`) };
    }],
    ["S2 Wie warm wird das Wasser?", (f) => {
      const m = f.match(/([\d,]+) kg Wasser von (\d+) °C bekommen ([\d.,]+) kJ Energie\./);
      if (!m) return null;
      const kg = z(m[1]), t1 = Number(m[2]), Q = z(m[3]), dT = Q / (kg * C_W);
      return { richtig: t1 + dT, toleranz: TOL,
        falsch: [[dT, "Das ist die Temperaturänderung"], [kg === 1 ? NaN : t1 + Q / C_W, "Die Masse fehlt"], [kg === 1 ? NaN : t1 + (Q * kg) / C_W, "geteilt, nicht malgenommen"], [t1 + Q / (kg * C_EIS), "gelten für Eis"]],
        pruefe: (frage, rueck) => { if (kg === 1) MIT_EINEM_KG.add("S2"); pruefe(/Probe:/.test(rueck) && t1 + dT < 100, `S2: keine Probe oder das Wasser siedet — „${frage}“`); } };
    }],
    ["S3 Wie viel Wasser darf hinein?", (f) => {
      const m = f.match(/In eine Dose passen genau ([\d,]+) ml\./);
      if (!m || !f.includes("1,09-mal so viel Platz")) return null;
      const F = z(m[1]);
      return { richtig: F / 1.09, toleranz: TOL,
        falsch: [[F * 1.09, "Malgenommen statt geteilt"], [F * 0.91, "trifft es nicht genau"], [F, "schon mit Wasser voll"], [F - F / 1.09, "So viel muss oben frei bleiben"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck) && nahe(F / 1.09, Math.round(F / 1.09), 1e-6), `S3: keine Probe oder krummes Volumen — „${frage}“`) };
    }],
    ["K1 Dampf schmilzt Eis", (f) => {
      const m = f.match(/([\d,]+) kg Wasserdampf von 100 °C kondensieren zu Wasser von 100 °C\./);
      if (!m) return null;
      const mD = z(m[1]);
      return { richtig: r2((mD * Q_V) / Q_S), toleranz: TOL,
        falsch: [[(mD * Q_S) / Q_V, "Verhältnis umgedreht"], [mD, "Nicht gleich viel"], [mD * Q_V, "frei werdende Energie in kJ"], [(mD * (Q_V + C_W * 100)) / Q_S, "kondensiert nur zu Wasser von 100 °C"]] };
    }],
    ["K2 Schmelzen auf der Herdplatte", (f) => {
      const m = f.match(/liegen ([\d,]+) kg Eis von (−\d+) °C\. Die Herdplatte gibt (\d+) kJ je Minute .* bis Wasser von (\d+) °C im Topf ist\?/);
      if (!m) return null;
      const kg = z(m[1]), d = -z(m[2]), P = Number(m[3]), t2 = Number(m[4]);
      const qE = kg * C_EIS * d, qS = kg * Q_S, qW = kg * C_W * t2, Q = qE + qS + qW;
      return { richtig: r2(Q / P), toleranz: TOL,
        falsch: [[(qS + qW) / P, "erst von"], [(qE + qW) / P, "Das Schmelzen fehlt"], [(qE + qS) / P, "Die Energie dafür fehlt"], [Q, "Gefragt ist die Zeit"], [Q * P, "Malgenommen statt geteilt"]] };
    }],
    ["K3 Das Steigrohr", (f) => {
      const m = f.match(/sind ([\d,]+) kg Wasser\. Es wird von (\d+) °C auf (\d+) °C erwärmt\./), v = [...f.matchAll(/1000 ml \+ (\d+) mm³/g)].map((x) => Number(x[1])), q = f.match(/Querschnittsfläche von (\d+) mm²/);
      if (!m || v.length !== 3 || !q) return null;
      const kg = z(m[1]), [a, u, b] = v, A = Number(q[1]), h = (kg * (b - a)) / A;
      return { richtig: r2(h), toleranz: TOL,
        falsch: [[-h, "Falsch herum"], [(kg * (a + b - 2 * u)) / A, "der ganze Weg des Spiegels"], [kg === 1 ? NaN : (b - a) / A, "Das gilt für 1 kg"], [kg * (b - a), "die Änderung des Volumens in mm³"], [(kg * (b - u)) / A, "Der Anfang liegt bei"]],
        pruefe: (frage) => pruefe(nahe(a, kell(Number(m[2])), 5) && nahe(u, kell(4), 5) && nahe(b, kell(Number(m[3])), 5) && Number(m[2]) < 4 && Number(m[3]) > 4, `K3: die Volumen sind nicht die von Wasser — „${frage}“`) };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    const viele = name.startsWith("E2") || name.startsWith("S2");
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: viele ? RUNDEN_1KG : RUNDEN, mindestensVerschieden: viele ? SCHRANKE_1KG[name.slice(0, 2)] : SCHRANKE[i], deute });
  }
  // 1 kg kommt vor: Dort fielen Fehlerwerte auf die Lösung — ohne NaN verschwände 1 kg lautlos aus dem Vorrat.
  for (const n of ["E2", "S2"]) pruefe(MIT_EINEM_KG.has(n), `${n}: 1 kg wurde in ${RUNDEN_1KG} Zügen nie gezogen — fällt es aus dem Vorrat?`);
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-teilchen", "sec-kelvin", "sec-uebergaenge", "sec-grenzen", "sec-bindung"];
async function geruest(page) {
  // Die Übergänge der Formelsammlung rechnet ta-svgs.py: alle sechs Begriffe in der Liste, aus der die Figur entsteht.
  const skript = require("fs").readFileSync(require("path").join(__dirname, "..", "..", "tools", "formelsammlung", "ta-svgs.py"), "utf8");
  const liste = (skript.match(/UEBERGAENGE = \[([\s\S]*?)\n\]/) || ["", ""])[1];
  // Die Erwärmungskurve der Formelsammlung beginnt wie die der Seite bei −120 °C.
  pruefe(Number((skript.match(/\nTHETA_START = (-?\d+)/) || [])[1]) === START, "Formelsammlung: die Erwärmungskurve beginnt nicht bei −120 °C wie auf der Seite");
  pruefe(Object.values(UEBERGAENGE).every(([b]) => liste.includes(`"${b}"`)), "Formelsammlung: in der Figur der Übergänge fehlt ein Begriff");
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 5, brot: "3. Aggregatzustände",
    karten: [["physik/klasse-8/thermische-ausdehnung/index.html", "aggregatzustaende.html", "3. Aggregatzustände"]],
    formeln: ["T = ϑ + 273,15 K", "Absoluter Nullpunkt und Kelvin-Skala", "Bindungsenergie", "jeder Übergang hat seine Gegenrichtung", "Die Energie ist proportional zur Masse", "Q = 2 · (334 + 4,19 · 20) = 835,6 kJ",
      "1 kg Eis von −120 °C bis Dampf von 120 °C", "Grenzen des Teilchenmodells", "Anomalie des Wassers", "700 ml · 1,09 = 763 ml"],
    // Abschnitt 5 ist optional (Vorgabe des Projektinhabers): Nichts Pflichtiges verlangt die Bindungsenergie.
    optional: ["sec-bindung"], optionalKaesten: ["Bindungsenergie"], nurOptional: /Bindungsenergie|Energiemulde|Mulde/,
    // Jede Größe und Einheit ist erklärt, bevor sie gebraucht wird (Vorgabe des Projektinhabers: „m/s erklären …,
    // insbesondere Theta“). Die Textform von E<sub>B</sub> und r<sub>0</sub> ist „EB“ und „r0“.
    groessen: [
      ["m/s", /in Meter je Sekunde \(m\/s\)/],
      ["km/h", /1 m\/s = 3,6 km\/h/],
      ["ϑ", /Die Temperatur in Grad Celsius heißt in der Physik ϑ — der griechische Buchstabe „Theta“/],
      ["K", /Die Kelvin-Skala mit der Einheit Kelvin \(K\) beginnt am absoluten Nullpunkt/],
      ["T", /die Temperatur in Kelvin heißt T \(Thema 2\)/],
      ["Q", /Die zugeführte Energie heißt Q\./],
      ["J", /Energie misst man in Joule \(J\)/],
      ["kJ", /Kilojoule: 1 kJ = 1000 J/],
      ["ml", /1 ml = 1000 mm³/],
      ["mm³", /Volumen in Kubikmillimetern \(1 ml = 1000 mm³\)/],
      ["r", /in Abhängigkeit von ihrem Abstand r —/],
      ["r0", /beim Abstand r0\./],
      ["EB", /Die Tiefe der Mulde heißt Bindungsenergie EB\./],
      ["W", /sie heißt hier W und wird in Vielfachen von EB angegeben/],
    ],
  });
  // Die Erklärungen rechnen richtig: 1 m/s = 3600 m je Stunde = 3,6 km/h; 500 m/s = 1800 km/h, doppelt so schnell wie
  // 900 km/h. 1 kJ erwärmt einen Liter Wasser (1 kg) um 1 : 4,19 K — knapp ein Viertel Grad.
  const t1 = await page.evaluate(() => document.getElementById("sec-teilchen").innerText);
  pruefe(nahe(3600 / 1000, 3.6, 1e-12) && t1.includes("1 m/s = 3,6 km/h") && t1.includes(`500 m/s sind also ${500 * 3.6} km/h`)
    && (500 * 3.6) / 900 === 2 && /doppelt so schnell wie ein Verkehrsflugzeug mit 900 km\/h/.test(t1), "Gerüst: die Erklärung von m/s rechnet falsch");
  // Der absolute Nullpunkt ist aus Thema 2 bekannt: Abschnitt 2 knüpft an die Gerade von Gay-Lussac an und stellt den
  // zweiten Weg — die Teilchenbewegung — daneben, statt die Skala neu einzuführen.
  const s2 = await page.evaluate(() => ({ text: document.getElementById("sec-kelvin").innerText, links: [...document.querySelectorAll("#sec-kelvin a")].map((a) => a.getAttribute("href")) }));
  pruefe(s2.links.includes("gasgesetze.html#sec-gay-lussac") && /die Gerade von Gay-Lussac gezeigt: Bei −273,15 °C wäre das Volumen eines Gases null/.test(s2.text)
    && /Zwei ganz verschiedene Wege führen auf dieselbe Temperatur/.test(s2.text), "Gerüst: Abschnitt 2 knüpft nicht an den absoluten Nullpunkt aus Thema 2 an");
  const t3 = await page.evaluate(() => document.getElementById("sec-uebergaenge").innerText);
  // Die Kurve rechnet von −120 °C an mit der Wärmekapazität von Eis bei 0 °C — das sagt die Seite dazu (§ 1).
  pruefe(/Ein Kilogramm Eis von −120 °C wird gleichmäßig erwärmt/.test(t3) && /bei sehr tiefen Temperaturen braucht Eis in Wirklichkeit etwas weniger Energie je Kelvin/.test(t3),
    "Gerüst: Abschnitt 3 nennt den Start bei −120 °C oder die Vereinfachung der Wärmekapazität nicht");
  pruefe(1 / C_W < 0.25 && 1 / C_W > 0.2 && /Mit 1 kJ kann man zum Beispiel einen Liter Wasser um knapp ein Viertel Grad erwärmen/.test(t3), "Gerüst: „knapp ein Viertel Grad“ für 1 kJ stimmt nicht");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["teilchen", teilchen], ["kelvin", kelvin], ["uebergaenge", uebergaenge], ["grenzen", grenzen], ["bindung", bindung], ["quizze", quizze], ["aufgaben", aufgaben],
], ".ta-kurve, .ta-energie, .ta-mitte, .ta-achse, .ta-pfeil");
