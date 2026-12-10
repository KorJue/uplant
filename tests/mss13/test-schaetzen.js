// Fachliche Prüfung: MSS 13, Wahrscheinlichkeitsrechnung, Thema 7 „Schätzen von Wahrscheinlichkeiten“.
//
// Jede Zahl und jede Zeichnung der Seite wird UNABHÄNGIG nachgerechnet (tests/lib/stochastik.js: Binomial-
// verteilung über die Gammafunktion, Φ über die Simpsonregel, die genauen Grenzen durch Halbieren):
//
//   * σ-Umgebungen (1): Säulen, ihre Färbung, die Grenzen μ ± c · σ und die Bilanz — auch dort, wo die Umgebung
//     über 0 hinausreicht und die Laplace-Bedingung verletzt ist.
//   * Relative Häufigkeit (2): Säulen bei (k ± 0,5) : n mit der Höhe n · B, der Trichter Punkt für Punkt, die
//     Strecke beim eingestellten n, σ : n und das 1/√n-Gesetz in der Bilanz.
//   * Konfidenzintervall (3): beide Kurven der Ellipse, das Konfidenzintervall als Schnitt mit der Linie h, die
//     Näherung, die Strecke des Prüfwerts und „verträglich“ — auch bei k = 0 und k = n.
//   * Deutung (4): jedes der hundert Intervalle aus seiner Trefferzahl, seine Farbe, die Zählung; dazu, dass die
//     Trefferzahlen über zwanzig Serien zur Binomialverteilung passen und etwa 95 % der Intervalle treffen.
//   * Leistungskurs (5, 6): die beiden Parabeln, ihre Schnittstellen, der wandernde Punkt; der Stichprobenumfang
//     ganzzahlig genau, mit Probe.
//   * Jede der sechzehn Aufgaben über viele Runden, mit jedem vorgesehenen Fehlerwert.
//
// Teile einzeln: UPLANT_NUR=geruest,umgebung,…

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne, setzeRegler, text, oeffneOptionale } = require("../lib/seite");
const { pruefeNotation } = require("../lib/notation");
const { pruefeKontrast, pruefeStrichKontrast } = require("../lib/kontrast");
const { pruefeAufgabe } = require("../lib/aufgaben");
const S = require("../lib/stochastik");
const { de, deFest, zahl, nahe, trifft, Bb, Fb, Pb, Phi, kiGrenzen, kiNaeherung, innen, liesSvg, welt, pfadPunkte, rolle, waehle } = S;
const fs = require("fs");
const path = require("path");

const bericht = neuerBericht();
const { pruefe } = bericht;
const ORDNER = "/mathematik/mss13/01-wahrscheinlichkeitsrechnung/07-schaetzen-von-wahrscheinlichkeiten/";
const SEITE = ORDNER + "index.html";
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const will = (t) => NUR.length === 0 || NUR.includes(t);
const GK = ["sec-umgebung", "sec-relativ", "sec-konfidenz", "sec-deutung"];
const LK = ["sec-rechnerisch", "sec-umfang"];
const regel = (c) => Phi(c) - Phi(-c);
const cDe = (c) => de(c, 2);

// Prüft die Punkte einer Kurve gegen f — nur dort, wo sie im Bild liegen (der Rest ist abgeschnitten). Die
// Punkte stehen auf 0,01 Bildpunkte gerundet im SVG; wo die Kurve steil ist, verschiebt das x so weit, dass y
// sichtbar abweicht. Ein Punkt passt deshalb auch, wenn f zwischen x − dx und x + dx durch y geht.
function kurvePasst(pts, f, w, wo, eps) {
  let n = 0;
  const dx = 0.01 / w.sx;
  for (const [x, y] of pts) {
    const soll = f(x);
    if (!Number.isFinite(soll) || soll < w.ymin || soll > w.ymax) continue;
    n++;
    const a = f(x - dx) - y, b = f(x + dx) - y;
    if (!nahe(y, soll, eps) && !(Number.isFinite(a) && Number.isFinite(b) && a * b <= 0)) { pruefe(false, `${wo}: bei x = ${x.toFixed(4)} liegt die Kurve bei ${y.toFixed(5)} statt ${soll.toFixed(5)}`); return; }
  }
  pruefe(n >= 10, `${wo}: nur ${n} Kurvenpunkte im Bild`);
}
const linie = (s, r) => s.linien.find((l) => l.d.rolle === r);
const kreis = (s, r) => s.punkte.find((p) => p.d.rolle === r);

// ════════════════ 1. σ-Umgebungen ════════════════

async function umgebung(page) {
  for (const [nW, pW, c] of [[400, 0.5, 1.96], [600, 0.15, 2], [50, 0.05, 3], [1000, 0.9, 2.58], [130, 0.3, 1.64], [100, 0.5, 1], [250, 0.4, 3]]) {
    const n = await setzeRegler(page, "su-n", nW), p = Math.round((await setzeRegler(page, "su-p", pW)) * 100) / 100;
    await waehle(page, "su-c", c);
    const wo = `σ-Umgebung n = ${n}, p = ${p}, c = ${c}`;
    const mu = n * p, s = Math.sqrt(n * p * (1 - p)), lo = mu - c * s, hi = mu + c * s, { a, b } = innen(lo, hi, n);
    const sv = await liesSvg(page, "#su-mount"), w = welt(sv);
    const saeulen = sv.rects.filter((r) => r.d.k !== undefined);
    pruefe(saeulen.length > 10, `${wo}: nur ${saeulen.length} Säulen`);
    for (const r of saeulen) {
      const k = Number(r.d.k), x0 = w.X(r.x), x1 = w.X(r.x + r.b), h = r.h / w.sy;
      if (!(nahe(x0, k - 0.5, 0.01) && nahe(x1, k + 0.5, 0.01) && nahe(h, Bb(n, p, k), 0.02 / w.sy + 1e-6))) { pruefe(false, `${wo}: Säule k = ${k} steht falsch (${x0.toFixed(3)} … ${x1.toFixed(3)}, Höhe ${h.toFixed(5)} statt ${Bb(n, p, k).toFixed(5)})`); break; }
      pruefe(r.klasse.includes("aktiv") === (k >= a && k <= b), `${wo}: Säule k = ${k} ist ${r.klasse.includes("aktiv") ? "" : "nicht "}grün, verlangt ${a} ≤ k ≤ ${b}`);
    }
    // Die höchste Säule steht im Bild.
    let bmax = 0;
    for (let k = 0; k <= n; k++) bmax = Math.max(bmax, Bb(n, p, k));
    pruefe(bmax <= w.ymax + 1e-9, `${wo}: die höchste Säule ragt über die Achse`);
    for (const [r, soll] of [["grenze-u", lo], ["grenze-o", hi]]) {
      const l = linie(sv, r);
      if (soll < w.xmin || soll > w.xmax) { pruefe(!l, `${wo}: die Grenze ${r} liegt außerhalb und ist trotzdem gezeichnet`); continue; }
      pruefe(!!l && nahe(w.X(l.x1), soll, 0.02), `${wo}: die Grenze ${r} steht bei ${l && w.X(l.x1).toFixed(3)} statt ${soll.toFixed(3)}`);
    }
    const genau = Pb(n, p, a, b);
    for (const [r, soll, st] of [["mu", mu, 4], ["sigma", s, 4], ["cs", c * s, 4], ["lo", lo, 4], ["hi", hi, 4], ["genau", genau, 4], ["regel", regel(c), 4]]) {
      pruefe(trifft(await rolle(page, "#su-bilanz", r), soll, st), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#su-bilanz", r)}, nachgerechnet ${soll.toFixed(5)}`);
    }
    pruefe(Number(await rolle(page, "#su-bilanz", "a")) === a && Number(await rolle(page, "#su-bilanz", "b")) === b, `${wo}: Bilanz nennt nicht ${a} ≤ X ≤ ${b}`);
    const bil = await text(page, "#su-bilanz");
    pruefe(/σ > 3/.test(bil) === s > 3, `${wo}: die Laplace-Bedingung ist in der Bilanz falsch beurteilt`);
    pruefe((await text(page, "#su-text")).includes(`zwischen ${a} und ${b}`), `${wo}: der Text nennt nicht „zwischen ${a} und ${b}“`);
  }
}

// ════════════════ 2. Relative Häufigkeit ════════════════

async function relativ(page) {
  for (const [nW, pW, c] of [[100, 0.5, 1.96], [400, 0.5, 1.96], [1600, 0.5, 1.96], [2500, 0.05, 2.58], [25, 0.95, 1.64], [625, 0.3, 1.96], [2400, 0.6, 1.64]]) {
    const n = await setzeRegler(page, "rh-n", nW), p = Math.round((await setzeRegler(page, "rh-p", pW)) * 100) / 100;
    await waehle(page, "rh-c", c);
    const wo = `Relative Häufigkeit n = ${n}, p = ${p}, c = ${c}`;
    const s = Math.sqrt(n * p * (1 - p)), sH = Math.sqrt((p * (1 - p)) / n), lo = p - c * sH, hi = p + c * sH, { a, b } = innen(n * lo, n * hi, n);
    pruefe(nahe(sH, s / n, 1e-12), `${wo}: σ : n und √(p(1 − p) : n) weichen voneinander ab`);
    const sv = await liesSvg(page, "#rh-mount"), w = welt(sv);
    pruefe(w.xmin === 0 && w.xmax === 1, `${wo}: die Achse von H reicht nicht fest von 0 bis 1`);
    const saeulen = sv.rects.filter((r) => r.d.k !== undefined);
    let hmax = 0, fehler = 0;
    for (const r of saeulen) {
      const k = Number(r.d.k), x0 = w.X(r.x), x1 = w.X(r.x + r.b), h = r.h / w.sy, soll = n * Bb(n, p, k);
      hmax = Math.max(hmax, h);
      if (!(nahe(x0, (k - 0.5) / n, 1e-4) && nahe(x1, (k + 0.5) / n, 1e-4) && nahe(h, soll, 0.02 / w.sy + soll * 1e-6))) fehler++;
      pruefe(r.klasse.includes("aktiv") === (k >= a && k <= b), `${wo}: Säule k = ${k} ist ${r.klasse.includes("aktiv") ? "" : "nicht "}grün`);
    }
    pruefe(fehler === 0, `${wo}: ${fehler} Säulen stehen nicht bei (k ± 0,5) : n oder sind nicht n · B(n; p; k) hoch`);
    // Die Säulen tragen fast die ganze Wahrscheinlichkeit: Gesamtfläche der gezeichneten Säulen ≈ 1. Die Breite
    // ist oben schon geprüft; gerechnet wird mit 1 : n, weil das SVG Breiten unter einem Bildpunkt auf drei Stellen
    // rundet (0,1416 → 0,142).
    const flaeche = saeulen.reduce((t, r) => t + r.h / w.sy / n, 0);
    pruefe(nahe(flaeche, 1, 2e-3), `${wo}: die gezeichneten Säulen haben zusammen die Fläche ${flaeche.toFixed(4)} statt 1`);
    pruefe(hmax <= w.ymax + 1e-9 && hmax > 0.4 * w.ymax, `${wo}: die y-Achse (bis ${w.ymax}) passt nicht zur höchsten Säule ${hmax.toFixed(2)}`);
    // Der Trichter.
    const t = await liesSvg(page, "#rh-trichter"), wt = welt(t);
    for (const [r, f] of [["trichter-oben", (m) => p + c * Math.sqrt((p * (1 - p)) / m)], ["trichter-unten", (m) => p - c * Math.sqrt((p * (1 - p)) / m)]]) {
      const pf = t.pfade.find((x) => x.d.rolle === r);
      pruefe(!!pf, `${wo}: Kurve ${r} fehlt`);
      if (pf) kurvePasst(pfadPunkte(pf, wt), f, wt, `${wo}, ${r}`, 3e-3);
    }
    const j = linie(t, "jetzt");
    pruefe(!!j && nahe(wt.X(j.x1), n, 3) && nahe(wt.Y(j.y1), lo, 3e-3) && nahe(wt.Y(j.y2), hi, 3e-3), `${wo}: die Strecke beim eingestellten n steht falsch`);
    for (const [r, soll, st] of [["eh", p, 2], ["sh", sH, 6], ["lo", lo, 4], ["hi", hi, 4], ["breite", hi - lo, 4], ["flaeche", Pb(n, p, a, b), 4]]) {
      pruefe(trifft(await rolle(page, "#rh-bilanz", r), soll, st), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#rh-bilanz", r)}, nachgerechnet ${soll}`);
    }
    // Das 1/√n-Gesetz: beim Viertel von n doppelt so groß.
    const viertel = await rolle(page, "#rh-bilanz", "sh-viertel");
    if (n % 4 === 0 && n / 4 >= 25) pruefe(trifft(viertel, Math.sqrt((p * (1 - p)) / (n / 4)), 6) && nahe(zahl(viertel) / sH, 2, 1e-3), `${wo}: σ_H beim Viertel von n ist nicht doppelt so groß`);
    else pruefe(viertel === null, `${wo}: Vergleich mit n : 4, obwohl n : 4 kein Reglerwert ist`);
  }
}

// ════════════════ 3. Konfidenzintervall ════════════════

async function konfidenz(page) {
  // Der Regler für k folgt n: Bei n = 50 kann k nicht 60 sein — er wird begrenzt und zeigt das an.
  await setzeRegler(page, "ki-n", 200);
  await setzeRegler(page, "ki-k", 60);
  await setzeRegler(page, "ki-n", 50);
  const kNach = await page.evaluate(() => ({ wert: Number(document.getElementById("ki-k").value), max: Number(document.getElementById("ki-k").max), anzeige: document.getElementById("ki-k-anzeige").textContent }));
  pruefe(kNach.wert === 50 && kNach.max === 50 && kNach.anzeige === "50", `Konfidenzintervall: k wird bei n = 50 nicht auf 50 begrenzt (${JSON.stringify(kNach)})`);
  for (const [nW, kW, c, pW, lupe] of [[200, 60, 1.96, 0.2, false], [200, 60, 1.96, 0.3, false], [1000, 520, 1.96, 0.5, true], [50, 3, 1.96, 0.05, false], [100, 0, 2.58, 0.02, false], [300, 300, 1.64, 0.99, true], [80, 30, 1.64, 0.5, true], [400, 100, 2.58, 0.31, false]]) {
    const n = await setzeRegler(page, "ki-n", nW), k = await setzeRegler(page, "ki-k", kW);
    await waehle(page, "ki-c", c);
    const pt = Math.round((await setzeRegler(page, "ki-p", pW)) * 100) / 100;
    await waehle(page, "ki-lupe", lupe);
    const wo = `Konfidenzintervall n = ${n}, k = ${k}, c = ${c}, Prüfwert ${pt}${lupe ? ", Lupe" : ""}`;
    const h = k / n, g = kiGrenzen(h, n, c), na = kiNaeherung(h, n, c);
    const sv = await liesSvg(page, "#ki-mount"), w = welt(sv);
    // Lupe: der Ausschnitt 0,4 × 0,4 um h, ganz in 0 … 1 — die Marken (alle 0,05) liegen darin und überdecken fast alles.
    const w0 = Math.min(0.6, Math.max(0, h - 0.2));
    if (lupe) pruefe(w.xmin >= w0 - 1e-9 && w.xmax <= w0 + 0.4 + 1e-9 && w.xmax - w.xmin >= 0.35 - 1e-9 && w.ymin >= w0 - 1e-9 && w.ymax <= w0 + 0.4 + 1e-9, `${wo}: der Ausschnitt ist nicht 0,4 × 0,4 um h (Marken ${w.xmin} … ${w.xmax})`);
    else pruefe(w.xmin === 0 && w.xmax === 1 && w.ymin === 0 && w.ymax === 1, `${wo}: ohne Lupe zeigt das Bild nicht 0 bis 1`);
    for (const [r, f] of [["oben", (q) => q + c * Math.sqrt((q * (1 - q)) / n)], ["unten", (q) => q - c * Math.sqrt((q * (1 - q)) / n)]]) {
      const pf = sv.pfade.find((x) => x.d.rolle === r);
      pruefe(!!pf, `${wo}: die Kurve „${r}“ fehlt`);
      if (pf) kurvePasst(pfadPunkte(pf, w), f, w, `${wo}, Kurve ${r}`, 2e-3);
    }
    const hl = linie(sv, "h");
    pruefe(!!hl && nahe(w.Y(hl.y1), h, 2e-3) && nahe(w.Y(hl.y2), h, 2e-3), `${wo}: die Linie h steht nicht bei ${h}`);
    const ki = linie(sv, "ki");
    pruefe(!!ki && nahe(w.X(ki.x1), g.pu, 2e-3) && nahe(w.X(ki.x2), g.po, 2e-3) && nahe(w.Y(ki.y1), h, 2e-3), `${wo}: das Konfidenzintervall reicht von ${ki && w.X(ki.x1).toFixed(4)} bis ${ki && w.X(ki.x2).toFixed(4)} statt ${g.pu.toFixed(4)} bis ${g.po.toFixed(4)}`);
    for (const [r, soll] of [["pu", g.pu], ["po", g.po]]) {
      const pk = kreis(sv, r);
      if (soll < w.xmin || soll > w.xmax || h < w.ymin || h > w.ymax) continue;
      pruefe(!!pk && nahe(w.X(pk.x), soll, 2e-3) && nahe(w.Y(pk.y), h, 2e-3), `${wo}: der Punkt ${r} liegt nicht auf der Ellipse bei ${soll.toFixed(4)}`);
    }
    const nl = linie(sv, "naeherung");
    pruefe(!!nl && nahe(w.X(nl.x1), Math.max(w.xmin, na.pu), 2e-3) && nahe(w.X(nl.x2), Math.min(w.xmax, na.po), 2e-3), `${wo}: die Näherung reicht nicht von ${na.pu.toFixed(4)} bis ${na.po.toFixed(4)}`);
    const lo = pt - c * Math.sqrt((pt * (1 - pt)) / n), hi = pt + c * Math.sqrt((pt * (1 - pt)) / n), ok = lo <= h && h <= hi;
    pruefe(ok === (g.pu - 1e-9 <= pt && pt <= g.po + 1e-9), `${wo}: „verträglich“ und das Konfidenzintervall widersprechen sich (Prüfung)`);
    const pl = linie(sv, "pruef");
    pruefe(!!pl && nahe(w.X(pl.x1), pt, 2e-3) && nahe(w.Y(pl.y1), lo, 2e-3) && nahe(w.Y(pl.y2), hi, 2e-3), `${wo}: die Strecke des Prüfwerts steht falsch`);
    pruefe(!!pl && pl.klasse.includes(ok ? "ok" : "nein"), `${wo}: die Strecke des Prüfwerts ist ${ok ? "nicht grün" : "nicht rot"}`);
    for (const [r, soll, st] of [["h", h, 4], ["nhh", n * h * (1 - h), 2], ["pruef-lo", lo, 4], ["pruef-hi", hi, 4], ["ki-pu", g.pu, 4], ["ki-po", g.po, 4], ["nae-pu", na.pu, 4], ["nae-po", na.po, 4]]) {
      pruefe(trifft(await rolle(page, "#ki-bilanz", r), soll, st), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#ki-bilanz", r)}, nachgerechnet ${soll}`);
    }
    const v = await rolle(page, "#ki-bilanz", "vertraeglich");
    pruefe(v !== null && v.includes("nicht") !== ok, `${wo}: die Bilanz sagt „${v}“`);
    pruefe(((await text(page, "#ki-bilanz")).includes("> 9 ✓")) === (n * h * (1 - h) > 9), `${wo}: die Bedingung n · h · (1 − h) > 9 ist falsch beurteilt`);
  }
}

// ════════════════ 4. Deutung ════════════════

async function deutungLesen(page) {
  const sv = await liesSvg(page, "#de-mount"), w = welt(sv);
  return { w, iv: sv.linien.filter((l) => l.klasse.includes("sw-iv")).map((l) => ({ ...l, k: Number(l.d.k), i: Number(l.d.i) })), sv };
}
async function deutung(page) {
  for (const [pW, nW, c, serie, m] of [[0.4, 200, 1.96, 1, 100], [0.4, 200, 1.96, 7, 100], [0.1, 50, 2.58, 3, 100], [0.75, 1000, 1.64, 12, 37], [0.5, 400, 1.96, 20, 1]]) {
    const p = Math.round((await setzeRegler(page, "de-p", pW)) * 100) / 100, n = await setzeRegler(page, "de-n", nW);
    await waehle(page, "de-c", c);
    await setzeRegler(page, "de-serie", serie);
    await setzeRegler(page, "de-m", m);
    const wo = `Deutung p = ${p}, n = ${n}, c = ${c}, Serie ${serie}, ${m} Stichproben`;
    const { w, iv, sv } = await deutungLesen(page);
    pruefe(iv.length === m && iv.every((l, i) => l.i === i + 1), `${wo}: ${iv.length} Intervalle statt ${m}, oder falsch nummeriert`);
    let treffer = 0;
    for (const l of iv) {
      const h = l.k / n, na = kiNaeherung(h, n, c), drin = na.pu <= p && p <= na.po;
      if (drin) treffer++;
      if (!(nahe(w.X(l.x1), Math.max(w.xmin, na.pu), 2e-3) && nahe(w.X(l.x2), Math.min(w.xmax, na.po), 2e-3) && nahe(w.Y(l.y1), l.i, 0.05))) { pruefe(false, `${wo}: das Intervall Nr. ${l.i} (k = ${l.k}) steht falsch`); break; }
      pruefe(l.klasse.includes(drin ? "ok" : "daneben"), `${wo}: das Intervall Nr. ${l.i} (k = ${l.k}) ist falsch gefärbt`);
    }
    const pl = sv.linien.find((l) => l.d.mu !== undefined);
    pruefe(!!pl && nahe(w.X(pl.x1), p, 2e-3), `${wo}: die Linie p steht nicht bei ${p}`);
    pruefe(Number(await rolle(page, "#de-bilanz", "treffer")) === treffer && Number(await rolle(page, "#de-bilanz", "daneben")) === m - treffer && trifft(await rolle(page, "#de-bilanz", "anteil"), treffer / m, 4),
      `${wo}: die Bilanz zählt nicht ${treffer} Treffer`);
    pruefe(Number(await rolle(page, "#de-bilanz", "k-letzte")) === iv[iv.length - 1].k, `${wo}: die Bilanz nennt nicht die letzte Stichprobe`);
  }
  // Dieselbe Serie gibt dieselben Stichproben — auch bei anderem γ; eine andere Serie gibt andere.
  await setzeRegler(page, "de-p", 0.4); await setzeRegler(page, "de-n", 200); await setzeRegler(page, "de-serie", 5); await setzeRegler(page, "de-m", 100);
  await waehle(page, "de-c", 1.96);
  const k1 = (await deutungLesen(page)).iv.map((l) => l.k);
  await waehle(page, "de-c", 2.58);
  const k2 = (await deutungLesen(page)).iv.map((l) => l.k);
  await setzeRegler(page, "de-serie", 6);
  const k3 = (await deutungLesen(page)).iv.map((l) => l.k);
  pruefe(JSON.stringify(k1) === JSON.stringify(k2), "Deutung: dieselbe Serie liefert bei anderem γ andere Stichproben");
  pruefe(JSON.stringify(k1) !== JSON.stringify(k3), "Deutung: zwei Serien liefern dieselben Stichproben");
  // Die Stichproben sind binomialverteilt: über zwanzig Serien Mittelwert und Varianz wie bei n = 200, p = 0,4,
  // und das 95-%-Verfahren trifft etwa 95 % (genau, aus der Verteilung: Summe der B(200; 0,4; k) mit p im Intervall).
  await waehle(page, "de-c", 1.96);
  const alle = [];
  let treffer = 0;
  for (let serie = 1; serie <= 20; serie++) {
    await setzeRegler(page, "de-serie", serie);
    const { iv } = await deutungLesen(page);
    for (const l of iv) { alle.push(l.k); if (l.klasse.includes("ok")) treffer++; }
  }
  const mw = alle.reduce((t, x) => t + x, 0) / alle.length, va = alle.reduce((t, x) => t + (x - mw) ** 2, 0) / (alle.length - 1);
  pruefe(alle.length === 2000 && nahe(mw, 80, 4 * Math.sqrt(48 / 2000)), `Deutung: Mittelwert der Trefferzahlen ${mw.toFixed(2)} statt etwa 80`);
  pruefe(nahe(va, 48, 0.25 * 48), `Deutung: Varianz der Trefferzahlen ${va.toFixed(1)} statt etwa 48`);
  let soll = 0;
  for (let k = 0; k <= 200; k++) { const na = kiNaeherung(k / 200, 200, 1.96); if (na.pu <= 0.4 && 0.4 <= na.po) soll += Bb(200, 0.4, k); }
  pruefe(nahe(treffer / 2000, soll, 4 * Math.sqrt((soll * (1 - soll)) / 2000)), `Deutung: ${treffer} von 2000 Intervallen treffen, erwartet etwa ${(soll * 2000).toFixed(0)}`);
}

// ════════════════ 5. Rechnerisch (LK) ════════════════

async function rechnerisch(page) {
  await oeffneOptionale(page);
  for (const [nW, kW, c, t] of [[200, 60, 1.96, 20], [200, 60, 1.96, 50], [200, 60, 1.96, 0], [200, 60, 1.96, 100], [1000, 520, 1.96, 30], [50, 3, 1.96, 60], [100, 0, 2.58, 50], [60, 60, 1.64, 10]]) {
    const n = await setzeRegler(page, "re-n", nW), k = await setzeRegler(page, "re-k", kW);
    await waehle(page, "re-c", c);
    await setzeRegler(page, "re-t", t);
    const wo = `Rechnerisch n = ${n}, k = ${k}, c = ${c}, t = ${t}`;
    const h = k / n, g = kiGrenzen(h, n, c), q = (c * c) / n, wd = g.po - g.pu;
    const xmin = Math.max(0, g.pu - 0.6 * wd), xmax = Math.min(1, g.po + 0.6 * wd), p = xmin + (t / 100) * (xmax - xmin);
    const sv = await liesSvg(page, "#re-mount"), w = welt(sv);
    const L = (x) => (h - x) * (h - x), R = (x) => q * x * (1 - x);
    for (const [r, f] of [["links", L], ["rechts", R]]) {
      const pf = sv.pfade.find((x) => x.d.rolle === r);
      pruefe(!!pf, `${wo}: die Kurve „${r}“ fehlt`);
      if (pf) {
        const pts = pfadPunkte(pf, w);
        pruefe(nahe(pts[0][0], xmin, 1e-3) && nahe(pts[pts.length - 1][0], xmax, 1e-3), `${wo}: die Kurve „${r}“ füllt den Ausschnitt nicht (${pts[0][0].toFixed(4)} … ${pts[pts.length - 1][0].toFixed(4)} statt ${xmin.toFixed(4)} … ${xmax.toFixed(4)})`);
        kurvePasst(pts, f, w, `${wo}, Kurve ${r}`, 0.02 / w.sy + 1e-9);
      }
    }
    for (const [r, soll] of [["pu", g.pu], ["po", g.po]]) {
      const pk = kreis(sv, r);
      pruefe(!!pk && nahe(w.X(pk.x), soll, 1e-3) && nahe(w.Y(pk.y), L(soll), 0.05 / w.sy), `${wo}: der Schnittpunkt ${r} liegt nicht bei ${soll.toFixed(4)}`);
      pruefe(nahe(L(soll), R(soll), 1e-10), `${wo}: bei ${r} sind beide Seiten nicht gleich (Prüfung)`);
    }
    const band = sv.rects.find((r) => r.d.rolle === "ki-band");
    pruefe(!!band && nahe(w.X(band.x), Math.max(w.xmin, g.pu), 1e-3) && nahe(w.X(band.x + band.b), Math.min(w.xmax, g.po), 1e-3), `${wo}: der grüne Streifen ist nicht das Konfidenzintervall`);
    const pl = sv.linien.find((l) => l.d.rolle === "p");
    pruefe(!!pl && nahe(w.X(pl.x1), p, 1e-3), `${wo}: die Senkrechte steht nicht bei p = ${p.toFixed(4)}`);
    for (const [r, f] of [["p-links", L], ["p-rechts", R]]) {
      const pk = kreis(sv, r);
      if (f(p) > w.ymax) { pruefe(!pk, `${wo}: der Punkt ${r} liegt über dem Bild und ist trotzdem gezeichnet`); continue; }
      pruefe(!!pk && nahe(w.X(pk.x), p, 1e-3) && nahe(w.Y(pk.y), f(p), 0.05 / w.sy), `${wo}: der Punkt ${r} liegt nicht auf seiner Kurve`);
    }
    const a = 1 + q, P = -(2 * h + q) / a, Q = (h * h) / a;
    for (const [r, soll, st] of [["h", h, 4], ["c2n", q, 7], ["P", P, 6], ["Q", Q, 6], ["pu", g.pu, 4], ["po", g.po, 4], ["L", L(p), 7], ["R", R(p), 7]]) {
      pruefe(trifft(await rolle(page, "#re-bilanz", r), soll, st), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#re-bilanz", r)}, nachgerechnet ${soll}`);
    }
    const bil = await text(page, "#re-bilanz");
    pruefe(bil.includes(L(p) <= R(p) ? "gehört zum" : "gehört nicht"), `${wo}: die Bilanz entscheidet „gehört zum Konfidenzintervall“ falsch`);
    pruefe((await text(page, "#re-t-anzeige")) === "p = " + de(p, 4), `${wo}: die Anzeige des Reglers nennt nicht p = ${de(p, 4)}`);
  }
}

// ════════════════ 6. Stichprobenumfang (LK) ════════════════

// Ganzzahlig mit BigInt: n ≥ c² · h · (1 − h) : d² bei c = C : 100, h = H : 100, d = D : 1000.
function nMin(c, h, d) {
  const C = BigInt(Math.round(c * 100)), H = BigInt(Math.round(h * 100)), D = BigInt(Math.round(d * 1000));
  const z = C * C * H * (100n - H), nn = 100n * D * D;
  return Number((z + nn - 1n) / nn);
}
async function umfang(page) {
  await oeffneOptionale(page);
  for (const [dW, hW, c] of [[0.03, 0.5, 1.96], [0.02, 0.5, 1.96], [0.03, 0.2, 1.96], [0.01, 0.5, 2.58], [0.05, 0.05, 1.64], [0.015, 0.95, 1.96], [0.045, 0.35, 2.58]]) {
    const d = Math.round((await setzeRegler(page, "um-d", dW)) * 1000) / 1000, h = Math.round((await setzeRegler(page, "um-h", hW)) * 100) / 100;
    await waehle(page, "um-c", c);
    const wo = `Stichprobenumfang d = ${d}, h = ${h}, c = ${c}`;
    const n = nMin(c, h, d), n0 = nMin(c, 0.5, d), r = (m) => c * Math.sqrt((h * (1 - h)) / m);
    pruefe(r(n) <= d + 1e-12 && (n === 1 || r(n - 1) > d), `${wo}: ${n} ist nicht das kleinste n mit halber Breite ≤ d (Prüfung)`);
    const sv = await liesSvg(page, "#um-mount"), w = welt(sv);
    pruefe(w.xmax >= 1.4 * n0 - 1e-9, `${wo}: die n-Achse (bis ${w.xmax}) zeigt den schlimmsten Fall ${n0} nicht mit Luft`);
    const pf = sv.pfade.find((x) => x.d.rolle === "r");
    pruefe(!!pf, `${wo}: die Kurve der halben Breite fehlt`);
    if (pf) kurvePasst(pfadPunkte(pf, w), r, w, `${wo}, halbe Breite`, 0.03 / w.sy);
    const p0 = sv.pfade.find((x) => x.d.rolle === "schlimmst");
    if (p0) kurvePasst(pfadPunkte(p0, w), (m) => c / (2 * Math.sqrt(m)), w, `${wo}, schlimmster Fall`, 0.03 / w.sy);
    const dl = linie(sv, "d");
    pruefe(!!dl && nahe(w.Y(dl.y1), d, 1e-4), `${wo}: die Linie d steht nicht bei ${d}`);
    const pk = kreis(sv, "nmin"), lot = linie(sv, "lot");
    pruefe(!!pk && nahe(w.X(pk.x), n, 0.5 / w.sx + 1e-6) && nahe(w.Y(pk.y), r(n), 1e-4), `${wo}: der Punkt bei n = ${n} liegt falsch`);
    pruefe(!!lot && nahe(w.X(lot.x1), n, 0.5 / w.sx + 1e-6), `${wo}: das Lot steht nicht bei n = ${n}`);
    for (const [ro, soll, st] of [["grenze", (c * c * h * (1 - h)) / (d * d), 2], ["r-nmin", r(n), 6], ["grenze0", (c * c) / (4 * d * d), 2]]) {
      pruefe(trifft(await rolle(page, "#um-bilanz", ro), soll, st), `${wo}: Bilanz „${ro}“ = ${await rolle(page, "#um-bilanz", ro)}, nachgerechnet ${soll}`);
    }
    pruefe(zahl(await rolle(page, "#um-bilanz", "nmin")) === n && zahl(await rolle(page, "#um-bilanz", "n0")) === n0, `${wo}: die Bilanz nennt nicht ${n} und ${n0}`);
    if (n > 1) pruefe(trifft(await rolle(page, "#um-bilanz", "r-vor"), r(n - 1), 6), `${wo}: die Probe mit n − 1 fehlt oder rechnet falsch`);
  }
}

// ════════════════ Kontrollfragen, Selbsteinschätzung ════════════════

async function quizze(page) {
  await oeffneOptionale(page);
  const naeh = kiNaeherung(0.25, 400, 1.96), gen = kiGrenzen(0.5, 100, 1.96), u = innen(50 - 1.96 * 5, 50 + 1.96 * 5, 100);
  await S.pruefeQuizze(page, pruefe, {
    "quiz-umgebung": (o) => o === `${u.a} ≤ X ≤ ${u.b}`,
    "quiz-relativ": (o) => o === String(400 * 4),
    "quiz-konfidenz": (o) => o === `[${deFest(naeh.pu)}; ${deFest(naeh.po)}]`,
    "quiz-deutung": (o) => /^Das Verfahren liefert bei etwa 95 % aller Stichproben ein Intervall, das p enthält/.test(o),
    "quiz-rechnerisch": (o) => o === `[${deFest(gen.pu)}; ${deFest(gen.po)}]`,
    "quiz-umfang": (o) => o === String(nMin(1.96, 0.5, 0.03)),
  });
}

async function selbsteinschaetzung(page) {
  const zeilen = await page.evaluate(() => [...document.querySelectorAll(".se-liste li")].map((z) => z.dataset.abschnitt));
  pruefe(JSON.stringify(zeilen) === JSON.stringify([...GK, ...LK]), `Selbsteinschätzung: die Punkte gehören zu ${zeilen.join(", ")}`);
}

// ════════════════ Übungsaufgaben ════════════════

const GAMMA_C = { 90: 1.64, 95: 1.96, 99: 2.58 };
const gammaAus = (f) => { const m = f.match(/(\d\d)-%-/); return m ? { g: +m[1], c: GAMMA_C[m[1]] } : null; };
const umfangGanz = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? { n: Math.round(x), glatt: true } : { n: Math.ceil(x), glatt: false });

async function aufgaben(page) {
  // Die Schranken sind mit werkzeug-streuung.js gemessen (30 Züge, 10⁻⁴-Quantil für 0,8 · n), nicht geschätzt:
  //   UPLANT_ZUEGE=30 node tests/werkzeug-streuung.js /mathematik/mss13/01-wahrscheinlichkeitsrechnung/07-schaetzen-von-wahrscheinlichkeiten/index.html
  // verschieden von 200: 76, 83, 24, 27, 154, 49, 189, 174, 147, 47, 27, 135, 109, 68, 157, 56
  // (n ≈ 84, 94, 24, 27, 364, 50, 1742, 698, 306, 48, 27, 236, 146, 73, 394, 58). Schmal sind E3 (acht Zahlen
  // von Umfragen, drei Niveaus), E4 und S3 (neun Genauigkeiten oder Umfänge, drei Niveaus) — mehr gibt die Sache
  // nicht her, ohne krumme Zahlen.
  const R = 30;
  const SCHRANKE = [17, 18, 10, 11, 23, 14, 26, 25, 23, 14, 11, 22, 20, 17, 24, 15];
  const kette = (f) => { const m = f.match(/binomialverteilt mit n = (\d+) und p = (\d+,\d+)/); return m ? { n: +m[1], p: zahl(m[2]) } : null; };

  await pruefeAufgabe(page, bericht, {
    nr: 1, name: "E1 σ-Umgebung", runden: R, mindestensVerschieden: SCHRANKE[0],
    deute: (f) => {
      const k = kette(f), m = f.match(/der ([\d,]+)σ-Umgebung/);
      if (!k || !m) return null;
      const c = zahl(m[1]), mu = k.n * k.p, s = Math.sqrt(k.n * k.p * (1 - k.p));
      const ff = [[0, mu - c * s * s, "σ² = V(X)"], [1, mu + c * s * s, "σ² = V(X)"], [0, mu - c, `statt ${cDe(c)} · σ`], [1, mu + c, `statt ${cDe(c)} · σ`]];
      if (c !== 1) ff.push([0, mu - s, "Das ist nur μ ± σ"], [1, mu + s, "Das ist nur μ ± σ"]);
      return { felder: [mu - c * s, mu + c * s], toleranz: 0.006, falschFelder: ff };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 2, name: "E2 σ der relativen Häufigkeit", runden: R, mindestensVerschieden: SCHRANKE[1],
    deute: (f) => {
      const m = f.match(/Länge n = (\d+) und die Trefferwahrscheinlichkeit p = (\d+,\d+)/);
      if (!m) return null;
      const n = +m[1], p = zahl(m[2]);
      return { richtig: Math.sqrt((p * (1 - p)) / n), toleranz: 0.00006, falsch: [[Math.sqrt(n * p * (1 - p)), "Standardabweichung der Anzahl"], [(p * (1 - p)) / n, "Die Wurzel fehlt"], [Math.sqrt(p * (1 - p)) / n, "das n steht unter der Wurzel"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 3, name: "E3 Intervalle, die p verfehlen", runden: R, mindestensVerschieden: SCHRANKE[2],
    deute: (f) => {
      const m = f.match(/wertet (\d+) voneinander/), g = gammaAus(f);
      if (!m || !g) return null;
      const n = +m[1];
      return { richtig: (n * (100 - g.g)) / 100, toleranz: 0.4, falsch: [[(n * g.g) / 100, "Gefragt ist der Rest"], [100 - g.g, "Anteil in Prozent"], [(100 - g.g) / 100, "Anteil als Dezimalzahl"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 4, name: "E4 (LK) Umfang ohne Vorwissen", runden: R, mindestensVerschieden: SCHRANKE[3],
    deute: (f) => {
      const m = f.match(/± (\d+,\d+) um h/), g = gammaAus(f);
      if (!m || !g) return null;
      const d = zahl(m[1]), u = umfangGanz((g.c * g.c) / (4 * d * d));
      return { richtig: u.n, toleranz: 0.4, falsch: [[u.glatt ? NaN : u.n - 1, "Abgerundet"], [Math.ceil((g.c * g.c) / (d * d) - 1e-9), "Die 4 im Nenner fehlt"], [Math.ceil(g.c / (2 * d) - 1e-9), "Die Quadrate fehlen"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 5, name: "M1 Prognoseintervall für X", runden: R, mindestensVerschieden: SCHRANKE[4],
    deute: (f) => {
      const k = kette(f), g = gammaAus(f);
      if (!k || !g) return null;
      const mu = k.n * k.p, s = Math.sqrt(k.n * k.p * (1 - k.p)), { a, b } = innen(mu - g.c * s, mu + g.c * s, k.n), o = innen(mu - s, mu + s, k.n);
      return { felder: [a, b], toleranz: 0.4, falschFelder: [[0, Math.floor(mu - g.c * s + 1e-9), "Nach außen gerundet"], [0, o.a, "Grenze von μ ± σ"], [1, Math.ceil(mu + g.c * s - 1e-9), "Nach außen gerundet"], [1, o.b, "Grenze von μ ± σ"]] };
    },
  });
  const TEIL = { "halb so breit": 2, "ein Drittel so breit": 3, "ein Viertel so breit": 4, "ein Fünftel so breit": 5, "ein Zehntel so breit": 10 };
  await pruefeAufgabe(page, bericht, {
    nr: 6, name: "M2 1/√n rückwärts", runden: R, mindestensVerschieden: SCHRANKE[5],
    deute: (f) => {
      const m = f.match(/Bei (\d+) Würfen/), t = f.match(/nur noch (.+?) ist\?/);
      if (!m || !t || !TEIL[t[1]]) return null;
      const n0 = +m[1], v = TEIL[t[1]];
      return { richtig: n0 * v * v, toleranz: 0.4, falsch: [[n0 * v, "nicht umgekehrt proportional zu n"], [Math.round(n0 * Math.sqrt(v)), "Mal √"], [Number.isInteger(n0 / (v * v)) ? n0 / (v * v) : NaN, "Mit weniger Würfen"]] };
    },
  });
  const stichprobe = (f) => {
    for (const re of [/Von (\d+) befragten Jugendlichen nutzen (\d+)/, /Stichprobe von (\d+) Bauteilen sind (\d+)/, /Von (\d+) ausgesäten Samen keimen (\d+)/]) { const m = f.match(re); if (m) return { n: +m[1], k: +m[2] }; }
    return null;
  };
  await pruefeAufgabe(page, bericht, {
    nr: 7, name: "M3 Konfidenzintervall Näherung", runden: R, mindestensVerschieden: SCHRANKE[6],
    deute: (f) => {
      const st = stichprobe(f), g = gammaAus(f);
      if (!st || !g) return null;
      const h = st.k / st.n, na = kiNaeherung(h, st.n, g.c), sH = Math.sqrt((h * (1 - h)) / st.n);
      const ohneW = (g.c * h * (1 - h)) / st.n, durchN = (g.c * Math.sqrt(h * (1 - h))) / st.n;
      return { felder: [na.pu, na.po], toleranz: 0.0006, falschFelder: [[0, h - sH, "ohne den Faktor c"], [1, h + sH, "ohne den Faktor c"], [0, h - ohneW, "Die Wurzel fehlt"], [1, h + ohneW, "Die Wurzel fehlt"], [0, h - durchN, "Durch n statt durch √n geteilt"], [1, h + durchN, "Durch n statt durch √n geteilt"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 8, name: "M4 (LK) Konfidenzintervall genau", runden: R, mindestensVerschieden: SCHRANKE[7],
    deute: (f) => {
      const m = f.match(/In (\d+) Versuchen gab es (\d+) Treffer/), g = gammaAus(f);
      if (!m || !g) return null;
      const n = +m[1], h = +m[2] / n, e = kiGrenzen(h, n, g.c), na = kiNaeherung(h, n, g.c), cq = kiGrenzen(h, n, Math.sqrt(g.c));
      return { felder: [e.pu, e.po], toleranz: 0.0006, falschFelder: [[0, na.pu, "Das ist die Näherung"], [1, na.po, "Das ist die Näherung"], [0, cq.pu, "steht c², nicht c"], [1, cq.po, "steht c², nicht c"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 9, name: "S1 Umgebung genau", runden: R, mindestensVerschieden: SCHRANKE[8],
    deute: (f) => {
      const k = kette(f), m = f.match(/in der ([\d,]+)σ-Umgebung/);
      if (!k || !m) return null;
      const c = zahl(m[1]), mu = k.n * k.p, s = Math.sqrt(k.n * k.p * (1 - k.p)), { a, b } = innen(mu - c * s, mu + c * s, k.n);
      const aA = Math.floor(mu - c * s + 1e-9), bA = Math.ceil(mu + c * s - 1e-9);
      return { richtig: Pb(k.n, k.p, a, b), toleranz: 0.0006, falsch: [[regel(c), "Wert der σ-Regel"], [Pb(k.n, k.p, a + 1, b), "Dir fehlt die Säule"], [aA === a && bA === b ? NaN : Pb(k.n, k.p, aA, bA), "nach außen gerundet"]] };
    },
  });
  const SIT = [[/Würfel wird (\d+)-mal geworfen/, 1 / 6], [/Münze wird (\d+)-mal geworfen/, 0.5], [/Glücksrad .* wird (\d+)-mal gedreht/, 0.3], [/Es werden (\d+) Lose gezogen/, 0.25]];
  await pruefeAufgabe(page, bericht, {
    nr: 10, name: "S2 Prognoseintervall für H", runden: R, mindestensVerschieden: SCHRANKE[9],
    deute: (f) => {
      const g = gammaAus(f), s = SIT.find(([re]) => re.test(f));
      if (!g || !s) return null;
      const n = +f.match(s[0])[1], p = s[1], r = g.c * Math.sqrt((p * (1 - p)) / n);
      const ow = (g.c * p * (1 - p)) / n, dn = (g.c * Math.sqrt(p * (1 - p))) / n, sH = Math.sqrt((p * (1 - p)) / n);
      return { felder: [p - r, p + r], toleranz: 0.0006, falschFelder: [[0, p - ow, "Die Wurzel fehlt"], [1, p + ow, "Die Wurzel fehlt"], [0, p - dn, "Durch n statt durch √n geteilt"], [1, p + dn, "Durch n statt durch √n geteilt"], [0, p - sH, "Das ist nur p ± σ"], [1, p + sH, "Das ist nur p ± σ"]] };
    },
  });
  const kleinstesK = (n, c) => { for (let k = 0; k <= n; k++) { const na = kiNaeherung(k / n, n, c); if (na.pu > 0.5) return k; } return NaN; };
  await pruefeAufgabe(page, bericht, {
    nr: 11, name: "S3 Mehrheit gesichert", runden: R, mindestensVerschieden: SCHRANKE[10],
    deute: (f) => {
      const m = f.match(/werden (\d+) Wahlberechtigte befragt/), g = gammaAus(f);
      if (!m || !g) return null;
      const n = +m[1];
      return { richtig: kleinstesK(n, g.c), toleranz: 0.4, falsch: [[Math.floor(n / 2) + 1, "Mehrheit"], [kleinstesK(n, 1), "fehlt der Faktor c"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 12, name: "S4 (LK) Umfang mit Vorwissen", runden: R, mindestensVerschieden: SCHRANKE[11],
    deute: (f) => {
      const m = f.match(/bei etwa (\d,\d+) liegt/), d = f.match(/± (\d+,\d+) um h/), g = gammaAus(f);
      if (!m || !d || !g) return null;
      const h = zahl(m[1]), dd = zahl(d[1]), u = umfangGanz((g.c * g.c * h * (1 - h)) / (dd * dd));
      return { richtig: u.n, toleranz: 0.4, falsch: [[u.glatt ? NaN : u.n - 1, "Abgerundet"], [umfangGanz((g.c * g.c) / (4 * dd * dd)).n, "Umfang ohne Vorwissen"], [Math.ceil((g.c * h * (1 - h)) / (dd * dd) - 1e-9), "c steht im Quadrat"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 13, name: "K1 auffällige Ausschusszahlen", runden: R, mindestensVerschieden: SCHRANKE[12],
    deute: (f) => {
      const m = f.match(/erfahrungsgemäß (\d+) % Ausschuss\. Jeden Tag werden (\d+) Teile/), g = gammaAus(f);
      if (!m || !g) return null;
      const p = +m[1] / 100, n = +m[2], mu = n * p, s = Math.sqrt(n * p * (1 - p)), { a, b } = innen(mu - g.c * s, mu + g.c * s, n), o = innen(mu - s, mu + s, n);
      return { felder: [a - 1, b + 1], toleranz: 0.4, falschFelder: [[0, a, "liegt noch im Prognoseintervall"], [0, o.a - 1, "mit μ − σ gerechnet"], [1, b, "liegt noch im Prognoseintervall"], [1, o.b + 1, "mit μ + σ gerechnet"]] };
    },
  });
  const PQ = [[/Sechsen beim Würfeln/, 5 / 36], [/Wappen beim Münzwurf/, 0.25], [/Glücksrad mit p = 0,3/, 0.21], [/Treffer bei p = 0,1/, 0.09]];
  await pruefeAufgabe(page, bericht, {
    nr: 14, name: "K2 wie oft würfeln", runden: R, mindestensVerschieden: SCHRANKE[13],
    deute: (f) => {
      const g = gammaAus(f.replace(/mit (\d\d) % Wahrscheinlichkeit/, "$1-%-")), d = f.match(/um höchstens (\d+,\d+) von p/), s = PQ.find(([re]) => re.test(f));
      if (!g || !d || !s) return null;
      const dd = zahl(d[1]), pq = s[1], u = umfangGanz((g.c * g.c * pq) / (dd * dd));
      return { richtig: u.n, toleranz: 0.4, falsch: [[u.glatt ? NaN : u.n - 1, "Abgerundet"], [pq === 0.25 ? NaN : umfangGanz((g.c * g.c) / (4 * dd * dd)).n, "sichere Ersatzwert 0,25"], [Math.ceil((g.c * pq) / (dd * dd) - 1e-9), "c steht im Quadrat"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 15, name: "K3 wie viele wurden befragt", runden: R, mindestensVerschieden: SCHRANKE[14],
    deute: (f) => {
      const m = f.match(/reicht von (\d,\d{4}) bis (\d,\d{4})/), g = gammaAus(f);
      if (!m || !g) return null;
      const lo = zahl(m[1]), hi = zahl(m[2]), h = (lo + hi) / 2, r = (hi - lo) / 2, n = (g.c * g.c * h * (1 - h)) / (r * r);
      return { richtig: n, toleranz: Math.max(1, 0.004 * n), falsch: [[n / 4, "ganzen Breite"], [n / (g.c * g.c), "Der Faktor c"], [n / g.c, "c steht im Quadrat"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 16, name: "K4 (LK) kein Treffer", runden: R, mindestensVerschieden: SCHRANKE[15],
    deute: (f) => {
      const m = f.match(/Von (\d+) geprüften Teilen ist (kein einziges Teil|genau ein Teil|genau zwei Teile) defekt/), g = gammaAus(f);
      if (!m || !g) return null;
      const n = +m[1], k = { "kein einziges Teil": 0, "genau ein Teil": 1, "genau zwei Teile": 2 }[m[2]], h = k / n;
      return { richtig: kiGrenzen(h, n, g.c).po, toleranz: 0.0006, falsch: [[kiNaeherung(h, n, g.c).po, "Näherung"], [kiGrenzen(h, n, Math.sqrt(g.c)).po, "steht c², nicht c"], [k === 0 ? (g.c * g.c) / n : NaN, "Das Teilen durch"]] };
    },
  });
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  const folge = await page.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
  pruefe(JSON.stringify(folge) === JSON.stringify([...GK, ...LK, "sec-vernetzung", "sec-formelsammlung", "sec-uebungen", "sec-selbsteinschaetzung"]), `Gerüst: die Abschnitte stehen in der Reihenfolge ${folge.join(", ")}`);
  const nummern = await page.evaluate(() => [...document.querySelectorAll("main section[id] > h2")].map((h) => (h.textContent.match(/^(\d+)\./) || [])[1]).filter(Boolean).map(Number));
  pruefe(JSON.stringify(nummern) === "[1,2,3,4,5,6]", `Gerüst: die Abschnitte sind ${nummern.join(", ")} nummeriert`);
  await S.pruefeKurse(page, pruefe, { lk: LK, gk: GK });
  const haupt = await page.evaluate(() => document.querySelector("main").innerText);
  for (const s of ["B(n; p; k)", "F(n; p; k)", "Bn;p(k)", "Fundamente", "σ-Umgebung", "Prognoseintervall", "Konfidenzintervall", "Konfidenzniveau", "1/√n-Gesetz", "Sicherheitswahrscheinlichkeit"]) pruefe(haupt.includes(s), `Gerüst: „${s}“ fehlt`);

  // Abschnitt 1: Tabelle der σ-Regeln, Beispiel und Achtung-Kasten.
  // Aufsteigend nach c, in der Tabelle wie in der Auswahl (Vorgabe des Projektinhabers); die Auswahl beginnt bei 1σ.
  const REIHE = [1, 1.64, 1.96, 2, 2.58, 3], NIVEAU = { 1.64: 90, 1.96: 95, 2.58: 99 };
  const tab = await page.evaluate(() => [...document.querySelectorAll("#su-regeln td")].map((t) => t.textContent.trim()));
  const sollTab = REIHE.map((c) => NIVEAU[c] ? `${NIVEAU[c]} %` : de(regel(c) * 100, 1) + " %");
  pruefe(JSON.stringify(tab) === JSON.stringify(sollTab), `Gerüst: die Tabelle der σ-Regeln sagt ${tab.join(", ")} statt ${sollTab.join(", ")}`);
  const kopfTab = await page.evaluate(() => [...document.querySelectorAll("#su-regeln tr:first-child th")].slice(1).map((t) => t.textContent.trim()));
  const sollKopf = REIHE.map((c) => `μ ± ${de(c, 2)}σ`);
  pruefe(JSON.stringify(kopfTab) === JSON.stringify(sollKopf), `Gerüst: die Tabelle der σ-Regeln hat die Spalten ${kopfTab.join(", ")} statt ${sollKopf.join(", ")}`);
  const wahl = await page.evaluate(() => { const s = document.getElementById("su-c"); return { werte: [...s.options].map((o) => Number(o.value)), texte: [...s.options].map((o) => o.textContent.trim()), start: s.options[0].defaultSelected && [...s.options].filter((o) => o.defaultSelected).length === 1 }; });
  pruefe(JSON.stringify(wahl.werte) === JSON.stringify(REIHE), `Gerüst: die Auswahl der Umgebungen steht in der Reihenfolge ${wahl.werte.join(", ")} statt aufsteigend ${REIHE.join(", ")}`);
  pruefe(wahl.start, "Gerüst: die Auswahl der Umgebungen beginnt nicht bei μ ± 1σ");
  wahl.texte.forEach((tx, i) => pruefe(tx.startsWith(`μ ± ${de(REIHE[i], 2)}σ`) && (!NIVEAU[REIHE[i]] || tx.includes(`(${NIVEAU[REIHE[i]]} %)`)), `Gerüst: die Auswahl nennt „${tx}“ für c = ${REIHE[i]}`));
  for (const c of [1.64, 1.96, 2.58]) pruefe(nahe(regel(c), Math.round(regel(c) * 100) / 100, 0.0011), `Gerüst: μ ± ${c}σ enthält nicht ${Math.round(regel(c) * 100)} %`);
  const b1 = await page.evaluate(() => document.querySelector("#sec-umgebung .beispiel-box").innerText);
  const u400 = innen(200 - 19.6, 200 + 19.6, 400);
  for (const teil of [`1,96 · σ = ${de(1.96 * 10)}, also μ − 1,96σ = ${de(200 - 19.6)} und μ + 1,96σ = ${de(200 + 19.6)}`, `${u400.a} ≤ X ≤ ${u400.b}`, `F(400; 0,5; ${u400.b}) − F(400; 0,5; ${u400.a - 1}) ≈ ${deFest(Pb(400, 0.5, u400.a, u400.b))}`]) {
    pruefe(b1.includes(teil), `Gerüst: das Beispiel in Abschnitt 1 rechnet falsch — erwartet „${teil}“`);
  }
  const a1 = await page.evaluate(() => document.querySelector("#sec-umgebung .achtung-box").innerText);
  pruefe(a1.includes(`P(180 ≤ X ≤ 220) ≈ ${deFest(Pb(400, 0.5, 180, 220))}`) && innen(200 - 20, 200 + 20, 400).a === 180, "Gerüst: der Achtung-Kasten in Abschnitt 1 rechnet falsch");
  // Abschnitt 2: Beispiel mit n = 100, 400, 1600.
  const b2 = await page.evaluate(() => document.querySelector("#sec-relativ .beispiel-box").innerText);
  for (const n of [100, 400, 1600]) {
    const sH = Math.sqrt(0.25 / n);
    pruefe(b2.includes(`n = ${n}: σH = √(0,25 : ${n}) = ${de(sH)}`) && b2.includes(`0,5 ± ${de(1.96 * sH)}`), `Gerüst: das Beispiel in Abschnitt 2 rechnet für n = ${n} falsch`);
  }
  const a2 = await page.evaluate(() => document.querySelector("#sec-relativ .achtung-box").innerText);
  pruefe(a2.includes(`σ = ${de(Math.sqrt(400 * 0.25))} Wappen`) && a2.includes(`σH = ${de(Math.sqrt(0.25 / 400))}`), "Gerüst: der Achtung-Kasten in Abschnitt 2 rechnet falsch");
  // Abschnitt 3: die Umfrage 520 von 1000.
  const b3 = await text(page, "#ki-beispiel"), h = 0.52, na = kiNaeherung(h, 1000, 1.96), ge = kiGrenzen(h, 1000, 1.96);
  for (const teil of [`1000 · 0,52 · 0,48 = ${de(1000 * h * (1 - h))}`, `√${de(h * (1 - h) / 1000, 7)} ≈ ${de(Math.sqrt(h * (1 - h) / 1000), 6)}`, `≈ ${de(na.r, 6)}`, `[${deFest(na.pu)}; ${deFest(na.po)}]`, `Abgelesen an der Ellipse: [${deFest(ge.pu)}; ${deFest(ge.po)}]`]) {
    pruefe(b3.includes(teil), `Gerüst: das Beispiel in Abschnitt 3 rechnet falsch — erwartet „${teil}“`);
  }
  pruefe(ge.pu < 0.5 && /kann auch unter 50 % liegen/.test(b3), "Gerüst: das Beispiel in Abschnitt 3 zieht den falschen Schluss");
  const a3 = await page.evaluate(() => document.querySelector("#sec-konfidenz .achtung-box").innerText);
  pruefe(a3.includes(`≈ ${de(1.96 * Math.sqrt(0.52 * 0.48 * 1000), 2)}`) && a3.includes(`≈ ${de(na.r, 3)}`), "Gerüst: der Achtung-Kasten in Abschnitt 3 rechnet falsch");
  // Abschnitt 5 (LK): Beispiel und Achtung-Kasten.
  const b5 = await text(page, "#re-beispiel"), q = 1.96 * 1.96 / 1000, A = 1 + q, P = -(2 * h + q) / A, Q = (h * h) / A;
  for (const teil of [`= ${de(q, 7)}`, `${de(A, 7)} · p² − ${de(2 * h + q, 7)} · p + ${de(h * h, 4)} ≤ 0`, `P = −1,0438416 : 1,0038416 ≈ ${de(P, 6)}`, `Q = 0,2704 : 1,0038416 ≈ ${de(Q, 6)}`, `−P : 2 ≈ ${de(-P / 2, 6)}`, `√(${de(-P / 2, 6)}² − ${de(Q, 6)}) ≈ ${de(Math.sqrt(P * P / 4 - Q), 6)}`, `pu ≈ ${deFest(ge.pu)}, po ≈ ${deFest(ge.po)}`]) {
    pruefe(b5.includes(teil), `Gerüst: das Beispiel in Abschnitt 5 rechnet falsch — erwartet „${teil}“`);
  }
  const a5 = await page.evaluate(() => document.querySelector("#sec-rechnerisch .achtung-box").innerText);
  const n3 = kiNaeherung(3 / 50, 50, 1.96), g3 = kiGrenzen(3 / 50, 50, 1.96);
  pruefe(a5.includes(`[${deFest(n3.pu)}; ${deFest(n3.po)}]`) && a5.includes(`[${deFest(g3.pu)}; ${deFest(g3.po)}]`) && a5.includes(`= ${de(50 * 0.06 * 0.94, 2)}`) && n3.pu < 0, "Gerüst: der Achtung-Kasten in Abschnitt 5 rechnet falsch");
  // Abschnitt 6 (LK): Beispiel.
  const b6 = await text(page, "#um-beispiel");
  for (const teil of [`≈ ${de(1.96 ** 2 / (4 * 0.0009), 1)}, also n = ${nMin(1.96, 0.5, 0.03)}`, `= ${de(1.96 ** 2 * 0.16, 6)} : 0,0009 ≈ ${de(1.96 ** 2 * 0.16 / 0.0009, 2)}, also n = ${nMin(1.96, 0.2, 0.03)}`, `√(0,25 : 1068) ≈ ${de(1.96 * Math.sqrt(0.25 / 1068), 6)} ≤ 0,03`, `√(0,25 : 1067) ≈ ${de(1.96 * Math.sqrt(0.25 / 1067), 6)}`]) {
    pruefe(b6.includes(teil), `Gerüst: das Beispiel in Abschnitt 6 rechnet falsch — erwartet „${teil}“`);
  }
  pruefe(1.96 * Math.sqrt(0.25 / 1067) > 0.03, "Gerüst: „knapp darüber“ stimmt nicht");
  // Kein Vorgriff auf Thema 8 außer unter „Führt weiter zu“.
  const thema8 = await page.evaluate(() => [...document.querySelectorAll("main a[href*='08-testen']")].map((a) => { const li = a.closest("#sec-vernetzung li"); return li ? li.textContent.trim().slice(0, 20) : "außerhalb"; }));
  pruefe(thema8.length > 0 && thema8.every((t) => t.startsWith("Führt weiter zu")), `Gerüst: Verweise auf Thema 8 stehen nicht nur unter „Führt weiter zu“ (${thema8.join(", ")})`);
  await S.pruefeRahmen(page, pruefe, { seite: SEITE, brot: "7 Schätzen von Wahrscheinlichkeiten", ordner: "07-schaetzen-von-wahrscheinlichkeiten", karte: "7 Schätzen von Wahrscheinlichkeiten" });
  const verweis = await page.evaluate(() => { const a = document.querySelector("#sec-formelsammlung a[download]"); return a && a.getAttribute("href"); });
  pruefe(verweis === "formelsammlung.pdf", `Formelsammlung: der Verweis zeigt auf „${verweis}“`);
  if (S.figurenSkript(pruefe, "sw-svgs.py")) {
    S.pruefeFormelsammlung(pruefe, {
      ordner: ORDNER, praefix: "sw",
      formeln: ["[μ − c · σ; μ + c · σ]", "E(H) = p", "σH = σ : n = √(p · (1 − p) : n)", "h ± c · √(h · (1 − h) : n)", "n · h · (1 − h) > 9", "(1 + c² : n) · p² − (2h + c² : n) · p + h² ≤ 0", "n ≥ c² : (4 · d²)", "aufrunden"],
      lkKaesten: ["Konfidenzintervall genau", "Stichprobenumfang"],
      // Die Tabelle der σ-Regeln aufsteigend wie auf der Seite — so fällt auch ein PDF auf, das nicht neu gebaut wurde.
      pdfText: ["Schätzen von Wahrscheinlichkeiten", "Prognoseintervall", "Konfidenzintervall",
        "μ ± 1σ 68,3 % μ ± 1,64σ 90 % μ ± 1,96σ 95 % μ ± 2σ 95,4 % μ ± 2,58σ 99 % μ ± 3σ 99,7 %"],
    });
  }
}

// ════════════════ Ablauf ════════════════

async function teil(name, fn, page) {
  if (!will(name)) return;
  try { await fn(page); } catch (e) { pruefe(false, `${name}: Abbruch — ${String(e && e.message).split("\n")[0]}`); }
}

(async () => {
  const browser = await starteBrowser();
  for (const dunkel of [false, true]) {
    const wo = dunkel ? "dunkel" : "hell";
    const page = await neueSeite(browser, { dunkel });
    await oeffne(page, SEITE);
    if (!dunkel) {
      await teil("geruest", geruest, page);
      await teil("umgebung", umgebung, page);
      await teil("relativ", relativ, page);
      await teil("konfidenz", konfidenz, page);
      await teil("deutung", deutung, page);
      await teil("rechnerisch", rechnerisch, page);
      await teil("umfang", umfang, page);
      await teil("quizze", quizze, page);
      await teil("selbsteinschaetzung", selbsteinschaetzung, page);
      await teil("aufgaben", aufgaben, page);
    } else if (will("dunkel")) {
      await oeffneOptionale(page);
      await pruefeKontrast(page, bericht, "dunkel");
      await pruefeStrichKontrast(page, bericht, "dunkel, Kurven und Strecken", ".bk-kurve, .sw-ki, .sw-nae, .sw-iv, .bk-schranke, .bk-mu, .sw-kurve2, .sw-pruef, .sw-jetzt");
    }
    await oeffneOptionale(page);
    await pruefeNotation(page, bericht, wo);
    for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    await page.close();
  }
  await browser.close();
  bericht.abschluss();
})();
