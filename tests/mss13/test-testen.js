// Fachliche Prüfung: MSS 13, Wahrscheinlichkeitsrechnung, Thema 8 „Testen von Hypothesen“.
//
// Jede Zahl und jede Zeichnung der Seite wird UNABHÄNGIG nachgerechnet (tests/lib/stochastik.js: Binomial-
// verteilung über die Gammafunktion, Φ über die Simpsonregel):
//
//   * Alternativtest (1): beide Verteilungen Säule für Säule, rot genau der Ablehnungsbereich unter H₀, orange genau
//     der Annahmebereich unter H₁, die Grenze, α und β; p₁ wird über p₀ gehalten und zeigt das an.
//   * Fehler abwägen (2): α(k) und β(k) Punkt für Punkt, die kleinste Summe, die 5-%-Grenze, „beide klein“ und das
//     kleinste n, bei dem es das gibt — durch eigenes Durchsuchen.
//   * Signifikanztest (3, 4): Färbung, gewählte und bestmögliche Grenze, jede Wahrscheinlichkeit der Bilanz —
//     rechts-, links- und zweiseitig, auch an den Rändern der Regler.
//   * Leistungskurs (5, 6): die Gütefunktion Punkt für Punkt, β und die tatsächliche Irrtumswahrscheinlichkeit; die
//     genaue und die genäherte Grenze mit Stetigkeitskorrektur, die Glockenkurve über dem Histogramm.
//   * Jede der sechzehn Aufgaben über viele Runden, mit jedem vorgesehenen Fehlerwert.
//
// Teile einzeln: UPLANT_NUR=geruest,alternativ,…

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne, setzeRegler, text, oeffneOptionale } = require("../lib/seite");
const { pruefeNotation } = require("../lib/notation");
const { pruefeKontrast, pruefeStrichKontrast } = require("../lib/kontrast");
const { pruefeAufgabe } = require("../lib/aufgaben");
const S = require("../lib/stochastik");
const { de, deFest, zahl, nahe, trifft, Bb, Fb, Phi, liesSvg, welt, pfadPunkte, rolle, waehle } = S;

const bericht = neuerBericht();
const { pruefe } = bericht;
const ORDNER = "/mathematik/mss13/01-wahrscheinlichkeitsrechnung/08-testen-von-hypothesen/";
const SEITE = ORDNER + "index.html";
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const will = (t) => NUR.length === 0 || NUR.includes(t);
const GK = ["sec-alternativtest", "sec-fehler", "sec-signifikanztest", "sec-zweiseitig"];
const LK = ["sec-guete", "sec-normal"];

// P(X ≥ g) und die Grenzen — durch Durchsuchen, mit eigener Verteilung.
const ab = (n, p, g) => 1 - Fb(n, p, g - 1);
function rechtsG(n, p, a) { for (let g = 0; g <= n + 1; g++) if (ab(n, p, g) <= a + 1e-12) return g; return n + 1; }
function linksG(n, p, a) { let g = -1; for (let k = 0; k <= n; k++) if (Fb(n, p, k) <= a + 1e-12) g = k; return g; }
// Leere Ablehnungsbereiche (kleines n, p₀ nahe 0 oder 1) heißen { } (∅ sähe in der Seitenschrift aus wie ø) — nie „{n + 1, …, n}“.
const mengeR = (g, n) => (g > n ? "{ }" : `{${g}, …, ${n}}`), mengeL = (g) => (g < 0 ? "{ }" : `{0, …, ${g}}`);
// Ist eine Seite leer, nennt die Bilanz die Wahrscheinlichkeit des äußersten Ergebnisses und dass sie die Grenze übersteigt.
async function pruefeAeusserst(page, sel, seite, n, p0, grenze, wo) {
  const soll = seite === "r" ? Math.pow(p0, n) : Math.pow(1 - p0, n);
  const ist = await rolle(page, sel, `aeusserst-${seite}`);
  pruefe(ist !== null && trifft(ist, soll) && soll > grenze, `${wo}: die Bilanz nennt für die leere ${seite === "r" ? "rechte" : "linke"} Seite nicht P(X = ${seite === "r" ? n : 0}) ≈ ${soll.toFixed(5)} > ${grenze} (${ist})`);
}
const p2 = (x) => Math.round(x * 100) / 100;

function saeulenPruefen(sv, n, p, rot, wo, klasse) {
  const w = welt(sv);
  const saeulen = sv.rects.filter((r) => r.d.k !== undefined);
  pruefe(saeulen.length > 5, `${wo}: nur ${saeulen.length} Säulen`);
  let falsch = 0;
  for (const r of saeulen) {
    const k = Number(r.d.k), h = r.h / w.sy;
    if (!(nahe(w.X(r.x), k - 0.5, 0.01) && nahe(w.X(r.x + r.b), k + 0.5, 0.01) && nahe(h, Bb(n, p, k), 0.02 / w.sy + 1e-6))) falsch++;
    pruefe(r.klasse.includes(klasse) === rot(k), `${wo}: Säule k = ${k} ist ${r.klasse.includes(klasse) ? "" : "nicht "}eingefärbt`);
  }
  pruefe(falsch === 0, `${wo}: ${falsch} Säulen stehen falsch oder sind nicht B(n; p; k) hoch`);
  // Was nicht gezeichnet ist, trägt fast nichts: Der Ausschnitt verschluckt keine sichtbare Säule.
  const gezeigt = saeulen.reduce((t, r) => t + Bb(n, p, Number(r.d.k)), 0);
  pruefe(gezeigt > 0.9999, `${wo}: die gezeichneten Säulen tragen nur ${gezeigt.toFixed(5)} der Wahrscheinlichkeit`);
  return w;
}
const linie = (sv, r) => sv.linien.find((l) => l.d.rolle === r);
const kreis = (sv, r) => sv.punkte.find((p) => p.d.rolle === r);

// ════════════════ 1. Alternativtest ════════════════

async function alternativ(page) {
  // p₁ bleibt über p₀ — der Regler zeigt den begrenzten Wert.
  await setzeRegler(page, "at-p0", 0.5);
  const p1 = await setzeRegler(page, "at-p1", 0.3);
  const anzeige = await text(page, "#at-p1-anzeige");
  pruefe(p2(p1) === 0.55 && anzeige === "0,55", `Alternativtest: p₁ wird bei p₀ = 0,5 nicht auf 0,55 begrenzt (${p1}, „${anzeige}“)`);
  for (const [nW, p0W, p1W, kW] of [[50, 0.1, 0.2, 7], [50, 0.1, 0.2, 0], [50, 0.1, 0.2, 50], [100, 0.3, 0.5, 39], [200, 0.45, 0.6, 105], [20, 0.05, 0.9, 3]]) {
    const n = await setzeRegler(page, "at-n", nW), p0 = p2(await setzeRegler(page, "at-p0", p0W)), pp1 = p2(await setzeRegler(page, "at-p1", p1W)), k = await setzeRegler(page, "at-k", kW);
    const wo = `Alternativtest n = ${n}, p₀ = ${p0}, p₁ = ${pp1}, k = ${k}`;
    const s0 = await liesSvg(page, "#at-mount-h0"), s1 = await liesSvg(page, "#at-mount-h1");
    const w0 = saeulenPruefen(s0, n, p0, (i) => i > k, `${wo}, oben`, "ht-ablehnen");
    const w1 = saeulenPruefen(s1, n, pp1, (i) => i <= k, `${wo}, unten`, "ht-beta");
    for (const [sv, w] of [[s0, w0], [s1, w1]]) {
      const g = linie(sv, "grenze");
      if (k + 0.5 >= w.xmin - 0.6 && k + 0.5 <= w.xmax + 0.6) pruefe(!!g && nahe(w.X(g.x1), k + 0.5, 0.01), `${wo}: die Grenze steht nicht bei k + 0,5`);
    }
    pruefe(nahe(w0.sy, w1.sy, 1e-3 * w0.sy) && w0.xmin === w1.xmin && w0.xmax === w1.xmax, `${wo}: die beiden Bilder haben nicht denselben Maßstab`);
    const a = 1 - Fb(n, p0, k), b = Fb(n, pp1, k);
    for (const [r, soll] of [["alpha", a], ["beta", b], ["summe", a + b]]) pruefe(trifft(await rolle(page, "#at-bilanz", r), soll), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#at-bilanz", r)}, nachgerechnet ${soll}`);
    pruefe((await text(page, "#at-bilanz")).includes(`Ā = {${k + 1}, …, ${n}}`), `${wo}: die Bilanz nennt den Ablehnungsbereich nicht`);
  }
}

// ════════════════ 2. Fehler abwägen ════════════════

function nBeide(p0, p1) {
  for (let n = 10; n <= 300; n += 10) for (let k = 0; k <= n; k++) if (1 - Fb(n, p0, k) <= 0.05 && Fb(n, p1, k) <= 0.05) return n;
  return null;
}
async function fehler(page) {
  for (const [nW, p0W, p1W, kW] of [[50, 0.1, 0.2, 7], [150, 0.1, 0.2, 21], [300, 0.1, 0.2, 40], [30, 0.4, 0.6, 15], [100, 0.2, 0.3, 25], [10, 0.5, 0.9, 7]]) {
    const n = await setzeRegler(page, "fe-n", nW), p0 = p2(await setzeRegler(page, "fe-p0", p0W)), p1 = p2(await setzeRegler(page, "fe-p1", p1W)), k = await setzeRegler(page, "fe-k", kW);
    const wo = `Fehler n = ${n}, p₀ = ${p0}, p₁ = ${p1}, k = ${k}`;
    const al = (i) => 1 - Fb(n, p0, i), be = (i) => Fb(n, p1, i);
    const sv = await liesSvg(page, "#fe-mount"), w = welt(sv);
    let falsch = 0, anzahl = 0;
    for (const pk of sv.punkte) {
      if (pk.d.k === undefined) continue;
      anzahl++;
      const i = Number(pk.d.k), soll = pk.d.rolle === "alpha-punkt" ? al(i) : be(i);
      if (!(nahe(w.X(pk.x), i, 0.01) && nahe(w.Y(pk.y), soll, 0.004))) falsch++;
    }
    pruefe(anzahl > 10 && falsch === 0, `${wo}: ${falsch} von ${anzahl} Punkten liegen nicht bei α(k) bzw. β(k)`);
    const kl = linie(sv, "k");
    pruefe(!!kl && nahe(w.X(kl.x1), k, 0.01), `${wo}: die Senkrechte steht nicht bei k`);
    const f5 = linie(sv, "fuenf");
    pruefe(!!f5 && nahe(w.Y(f5.y1), 0.05, 1e-3), `${wo}: die 5-%-Linie fehlt`);
    let best = 0;
    for (let i = 0; i <= n; i++) if (al(i) + be(i) < al(best) + be(best) - 1e-15) best = i;
    let k5 = 0;
    while (k5 < n && al(k5) > 0.05 + 1e-12) k5++;
    const beide = [];
    for (let i = 0; i <= n; i++) if (al(i) <= 0.05 && be(i) <= 0.05) beide.push(i);
    pruefe(trifft(await rolle(page, "#fe-bilanz", "alpha"), al(k)) && trifft(await rolle(page, "#fe-bilanz", "beta"), be(k)), `${wo}: α oder β in der Bilanz falsch`);
    pruefe(Number(await rolle(page, "#fe-bilanz", "best")) === best && Number(await rolle(page, "#fe-bilanz", "k5")) === k5 && trifft(await rolle(page, "#fe-bilanz", "beta-k5"), be(k5)),
      `${wo}: die Bilanz nennt nicht die kleinste Summe bei ${best} oder α ≤ 5 % ab ${k5}`);
    const b = await rolle(page, "#fe-bilanz", "beide");
    pruefe(beide.length ? b === `${beide[0]}${beide.length > 1 ? " bis " + beide[beide.length - 1] : ""}` : b === "kein", `${wo}: „beide ≤ 5 %“ sagt „${b}“, nachgerechnet ${beide.join(", ") || "keins"}`);
    const nb = nBeide(p0, p1), nbText = await rolle(page, "#fe-bilanz", "n-beide");
    pruefe(nb === null ? nbText === null : Number(nbText) === nb, `${wo}: das kleinste n mit beiden Fehlern ≤ 5 % ist ${nb}, die Bilanz sagt ${nbText}`);
  }
}

// ════════════════ 3. Signifikanztest ════════════════

async function signifikanz(page) {
  for (const [nW, pW, a, richtung, gW] of [[100, 0.6, 0.05, "rechts", 66], [100, 0.6, 0.05, "rechts", 69], [100, 0.6, 0.01, "rechts", 75], [100, 0.9, 0.05, "links", 84], [300, 0.15, 0.1, "links", 30], [20, 0.1, 0.05, "rechts", 20], [20, 0.9, 0.01, "links", 0], [50, 0.5, 0.05, "links", 18], [20, 0.9, 0.05, "rechts", 20], [20, 0.1, 0.1, "links", 0], [40, 0.85, 0.01, "rechts", 40]]) {
    const n = await setzeRegler(page, "si-n", nW), p0 = p2(await setzeRegler(page, "si-p0", pW));
    await waehle(page, "si-alpha", a);
    await waehle(page, "si-richtung", richtung);
    const g = await setzeRegler(page, "si-g", gW);
    const rechts = richtung === "rechts";
    const wo = `Signifikanztest n = ${n}, p₀ = ${p0}, α = ${a}, ${richtung}, g = ${g}`;
    const opt = rechts ? rechtsG(n, p0, a) : linksG(n, p0, a);
    const sv = await liesSvg(page, "#si-mount");
    const w = saeulenPruefen(sv, n, p0, (k) => (rechts ? k >= g : k <= g), wo, "ht-ablehnen");
    const gl = linie(sv, "grenze"), ol = linie(sv, "optimal");
    const gx = rechts ? g - 0.5 : g + 0.5, ox = rechts ? opt - 0.5 : opt + 0.5;
    if (gx >= w.xmin - 0.6 && gx <= w.xmax + 0.6) pruefe(!!gl && nahe(w.X(gl.x1), gx, 0.01), `${wo}: die gewählte Grenze steht falsch`);
    if (ox >= w.xmin - 0.6 && ox <= w.xmax + 0.6) pruefe(!!ol && nahe(w.X(ol.x1), ox, 0.01), `${wo}: die bestmögliche Grenze steht nicht bei ${ox}`);
    const P = rechts ? ab(n, p0, g) : Fb(n, p0, g), Pn = rechts ? ab(n, p0, g - 1) : Fb(n, p0, g + 1);
    pruefe(trifft(await rolle(page, "#si-bilanz", "P"), P) && trifft(await rolle(page, "#si-bilanz", "P-nachbar"), Pn), `${wo}: die Wahrscheinlichkeiten der Bilanz stimmen nicht (${P}, ${Pn})`);
    const bereich = rechts ? mengeR(opt, n) : mengeL(opt), leer = bereich === "{ }";
    pruefe((await rolle(page, "#si-bilanz", "optimal")) === bereich, `${wo}: der Ablehnungsbereich zum Niveau ist ${bereich}, die Bilanz sagt „${await rolle(page, "#si-bilanz", "optimal")}“`);
    if (leer) {
      await pruefeAeusserst(page, "#si-bilanz", rechts ? "r" : "l", n, p0, a, wo);
      pruefe(/Kein g hält das Niveau ein/.test(await text(page, "#si-text")), `${wo}: Ā ist leer, aber der Text sagt nicht, dass kein g das Niveau einhält`);
    } else pruefe(!/Kein g/.test(await text(page, "#si-text")), `${wo}: der Text behauptet, kein g halte das Niveau ein`);
    const bil = await text(page, "#si-bilanz");
    pruefe(bil.includes(P <= a + 1e-12 ? `≤ ${de(a, 2)}` : `> ${de(a, 2)}`), `${wo}: die Bilanz vergleicht P mit α falsch`);
  }
}

// ════════════════ 4. Zweiseitig ════════════════

async function zweiseitig(page) {
  // Die linke Grenze bleibt links von der rechten.
  await setzeRegler(page, "zw-n", 100);
  await setzeRegler(page, "zw-gr", 40);
  const gl0 = await setzeRegler(page, "zw-gl", 60);
  pruefe(gl0 === 39 && (await text(page, "#zw-gl-anzeige")) === "39", `Zweiseitig: g_l wird bei g_r = 40 nicht auf 39 begrenzt (${gl0})`);
  for (const [nW, pW, a, glW, grW] of [[200, 0.5, 0.05, 90, 110], [200, 0.5, 0.05, 85, 115], [120, 0.2, 0.1, 15, 32], [400, 0.3, 0.01, 95, 145], [20, 0.5, 0.05, 2, 17], [50, 0.9, 0.05, 40, 50], [20, 0.9, 0.05, 15, 20], [30, 0.1, 0.01, 0, 8]]) {
    const n = await setzeRegler(page, "zw-n", nW), p0 = p2(await setzeRegler(page, "zw-p0", pW));
    await waehle(page, "zw-alpha", a);
    const gr = await setzeRegler(page, "zw-gr", grW), gl = await setzeRegler(page, "zw-gl", glW);
    const wo = `Zweiseitig n = ${n}, p₀ = ${p0}, α = ${a}, g_l = ${gl}, g_r = ${gr}`;
    const sv = await liesSvg(page, "#zw-mount");
    const w = saeulenPruefen(sv, n, p0, (k) => k <= gl || k >= gr, wo, "ht-ablehnen");
    const glO = linksG(n, p0, a / 2), grO = rechtsG(n, p0, a / 2);
    for (const [r, x] of [["gl", gl + 0.5], ["gr", gr - 0.5], ["gl-opt", glO + 0.5], ["gr-opt", grO - 0.5]]) {
      if (x < w.xmin - 0.6 || x > w.xmax + 0.6) continue;
      const l = linie(sv, r);
      pruefe(!!l && nahe(w.X(l.x1), x, 0.01), `${wo}: die Linie „${r}“ steht nicht bei ${x}`);
    }
    const PL = Fb(n, p0, gl), PR = ab(n, p0, gr);
    for (const [r, soll] of [["PL", PL], ["PR", PR], ["summe", PL + PR]]) pruefe(trifft(await rolle(page, "#zw-bilanz", r), soll), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#zw-bilanz", r)}, nachgerechnet ${soll}`);
    const teile = [mengeL(glO), mengeR(grO, n)].filter((t) => t !== "{ }"), optimal = teile.length ? teile.join(" ∪ ") : "{ }";
    pruefe((await rolle(page, "#zw-bilanz", "optimal")) === optimal, `${wo}: der Ablehnungsbereich zum Niveau ist ${optimal}, die Bilanz sagt „${await rolle(page, "#zw-bilanz", "optimal")}“`);
    pruefe((glO < 0 || Fb(n, p0, glO) <= a / 2) && Fb(n, p0, glO + 1) > a / 2 && (grO > n || ab(n, p0, grO) <= a / 2) && ab(n, p0, grO - 1) > a / 2, `${wo}: die Grenzen zum Niveau sind nicht die äußersten (Prüfung)`);
    if (glO < 0) await pruefeAeusserst(page, "#zw-bilanz", "l", n, p0, a / 2, wo);
    if (grO > n) await pruefeAeusserst(page, "#zw-bilanz", "r", n, p0, a / 2, wo);
    pruefe(/kann nichts zu Ā gehören/.test(await text(page, "#zw-text")) === (glO < 0 || grO > n), `${wo}: der Text sagt ${glO < 0 || grO > n ? "nicht" : "fälschlich"}, dass eine Seite von Ā leer bleibt`);
  }
}

// ════════════════ 5. Güte (LK) ════════════════

async function guete(page) {
  await oeffneOptionale(page);
  for (const [nW, p0W, a, pW] of [[100, 0.6, 0.05, 0.7], [100, 0.6, 0.05, 0.6], [100, 0.6, 0.05, 0.3], [400, 0.5, 0.01, 0.55], [20, 0.1, 0.1, 0.99], [250, 0.85, 0.05, 0.9], [20, 0.9, 0.05, 0.95], [20, 0.5, 0.01, 0.4], [50, 0.9, 0.01, 0.97]]) {
    const n = await setzeRegler(page, "gu-n", nW), p0 = p2(await setzeRegler(page, "gu-p0", p0W));
    await waehle(page, "gu-alpha", a);
    const p = p2(await setzeRegler(page, "gu-p", pW));
    const wo = `Güte n = ${n}, p₀ = ${p0}, α = ${a}, p = ${p}`;
    const g = rechtsG(n, p0, a), G = (q) => ab(n, q, g);
    const sv = await liesSvg(page, "#gu-mount"), w = welt(sv);
    for (const [r, f] of [["guete", G], ["beta", (q) => 1 - G(q)]]) {
      const pf = sv.pfade.find((x) => x.d.rolle === r);
      pruefe(!!pf, `${wo}: die Kurve „${r}“ fehlt`);
      if (!pf) continue;
      const pts = pfadPunkte(pf, w);
      const schlecht = pts.filter(([x, y]) => !nahe(y, f(x), 0.004) && !(nahe(y, f(x - 0.003), 0.004) || nahe(y, f(x + 0.003), 0.004)));
      pruefe(pts.length > 100 && schlecht.length === 0, `${wo}: ${schlecht.length} Punkte der Kurve „${r}“ liegen daneben${schlecht.length ? ` (bei p = ${schlecht[0][0].toFixed(3)}: ${schlecht[0][1].toFixed(4)} statt ${f(schlecht[0][0]).toFixed(4)})` : ""}`);
      // Die Güte gilt für jedes p, β nur für p > p₀ — links davon stimmt H₀, und es gibt keinen Fehler 2. Art.
      const xs = pts.map(([x]) => x), von = Math.min(...xs), bis = Math.max(...xs), start = r === "beta" ? p0 : 0;
      pruefe(nahe(von, start, 0.002) && nahe(bis, 1, 0.002), `${wo}: die Kurve „${r}“ reicht von p = ${von.toFixed(3)} bis ${bis.toFixed(3)} statt von ${start} bis 1`);
    }
    const ueber = p > p0 + 1e-9;
    for (const [r, x, y] of [["p0-punkt", p0, G(p0)], ["guete-punkt", p, G(p)], ...(ueber ? [["beta-punkt", p, 1 - G(p)]] : [])]) {
      const pk = kreis(sv, r);
      pruefe(!!pk && nahe(w.X(pk.x), x, 0.003) && nahe(w.Y(pk.y), y, 0.004), `${wo}: der Punkt „${r}“ liegt nicht bei (${x}; ${y.toFixed(4)})`);
    }
    if (!ueber) pruefe(!kreis(sv, "beta-punkt"), `${wo}: bei p ≤ p₀ ist ein Punkt auf der β-Kurve gezeichnet — dort gibt es keinen Fehler 2. Art`);
    pruefe(G(p0) <= a + 1e-12, `${wo}: bei p₀ ist die Güte größer als α (Prüfung)`);
    pruefe((await rolle(page, "#gu-bilanz", "bereich")) === mengeR(g, n), `${wo}: die Bilanz nennt nicht Ā = ${mengeR(g, n)}`);
    if (g > n) await pruefeAeusserst(page, "#gu-bilanz", "r", n, p0, a, wo);
    for (const [r, soll] of [...(g > n ? [] : [["alpha-tats", G(p0)]]), ["guete", G(p)], [ueber ? "beta" : "annahme", 1 - G(p)]]) pruefe(trifft(await rolle(page, "#gu-bilanz", r), soll), `${wo}: Bilanz „${r}“ = ${await rolle(page, "#gu-bilanz", r)}, nachgerechnet ${soll}`);
    // Die Marken stehen frei: keine auf einer Kurve, keine auf der p₀-Linie.
    const marken = await page.evaluate(() => [...document.querySelectorAll("#gu-mount svg text")]
      .map((t) => { const b = t.getBBox(); return { t: t.textContent, x: b.x, y: b.y, w: b.width, h: b.height }; })
      .filter((m) => m.t === "Güte 1 − β" || m.t === "β"));
    pruefe(marken.length === 2, `${wo}: ${marken.length} statt 2 Kurvenmarken`);
    for (const m of marken) {
      const kurve = m.t === "β" ? (q) => (q < p0 ? null : 1 - G(q)) : G;
      const unten = w.Y(m.y + m.h), oben = w.Y(m.y), links = w.X(m.x), rechts = w.X(m.x + m.w);
      const getroffen = [0, 0.25, 0.5, 0.75, 1].some((f) => { const y = kurve(links + f * (rechts - links)); return y !== null && unten <= y && y <= oben; });
      pruefe(!getroffen, `${wo}: die Marke „${m.t}“ liegt auf ihrer Kurve`);
      pruefe(!(links < p0 && p0 < rechts && unten < 1 && oben > 0.85), `${wo}: die Marke „${m.t}“ liegt auf der p₀-Linie unter ihrer Beschriftung`);
      pruefe(links >= -0.01 && rechts <= 1.03, `${wo}: die Marke „${m.t}“ ragt aus der Zeichnung (${links.toFixed(3)} bis ${rechts.toFixed(3)})`);
    }
    const bil = await text(page, "#gu-bilanz");
    pruefe(ueber ? /β\(/.test(bil) : !/β/.test(bil) && /keinen Fehler 2\. Art/.test(bil), `${wo}: die Bilanz nennt β ${ueber ? "nicht" : "auch bei p ≤ p₀, wo es keinen Fehler 2. Art gibt"}`);
  }
}

// ════════════════ 6. Normalverteilung (LK) ════════════════

async function normal(page) {
  await oeffneOptionale(page);
  const Z = { 0.01: 2.33, 0.05: 1.64, 0.1: 1.28 };
  for (const [nW, pW, a, richtung] of [[1000, 0.5, 0.05, "rechts"], [500, 0.3, 0.05, "rechts"], [400, 0.5, 0.01, "rechts"], [2000, 0.1, 0.1, "links"], [100, 0.05, 0.05, "rechts"], [150, 0.9, 0.01, "links"]]) {
    const n = await setzeRegler(page, "nt-n", nW), p0 = p2(await setzeRegler(page, "nt-p0", pW));
    await waehle(page, "nt-alpha", a);
    await waehle(page, "nt-richtung", richtung);
    const rechts = richtung === "rechts";
    const wo = `Normalverteilung n = ${n}, p₀ = ${p0}, α = ${a}, ${richtung}`;
    const mu = n * p0, s = Math.sqrt(n * p0 * (1 - p0)), z = Z[a];
    const schwelle = rechts ? mu + z * s + 0.5 : mu - z * s - 0.5;
    const gn = rechts ? Math.ceil(schwelle - 1e-9) : Math.floor(schwelle + 1e-9), gg = rechts ? rechtsG(n, p0, a) : linksG(n, p0, a);
    // Die Näherung trifft die Grenze nur ungefähr: Das Ergebnis der Näherung hält das Niveau höchstens knapp nicht.
    pruefe(Math.abs(gn - gg) <= 2 || s <= 3, `${wo}: Näherung ${gn} und genaue Grenze ${gg} liegen weit auseinander (Prüfung)`);
    const sv = await liesSvg(page, "#nt-mount");
    const w = saeulenPruefen(sv, n, p0, (k) => (rechts ? k >= gg : k <= gg), wo, "ht-ablehnen");
    const pf = sv.pfade.find((x) => x.d.rolle === "glocke");
    pruefe(!!pf && pfadPunkte(pf, w).every(([x, y]) => nahe(y, Math.exp(-(((x - mu) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI)), 0.02 / w.sy + 1e-6)), `${wo}: die Glockenkurve ist nicht φ((x − μ) : σ) : σ`);
    for (const [r, x] of [["genau", rechts ? gg - 0.5 : gg + 0.5], ["naeherung", rechts ? gn - 0.5 : gn + 0.5]]) {
      if (x < w.xmin - 0.6 || x > w.xmax + 0.6) continue;
      const l = linie(sv, r);
      pruefe(!!l && nahe(w.X(l.x1), x, 0.01), `${wo}: die Linie „${r}“ steht nicht bei ${x}`);
    }
    const Pg = rechts ? ab(n, p0, gg) : Fb(n, p0, gg), Pn = rechts ? ab(n, p0, gn) : Fb(n, p0, gn);
    pruefe(trifft(await rolle(page, "#nt-bilanz", "schwelle"), schwelle) && Number(await rolle(page, "#nt-bilanz", "g-nae")) === gn && Number(await rolle(page, "#nt-bilanz", "g-genau")) === gg,
      `${wo}: die Bilanz nennt nicht μ ± zσ ± 0,5 ≈ ${schwelle.toFixed(4)}, g = ${gn} und genau ${gg}`);
    pruefe(trifft(await rolle(page, "#nt-bilanz", "P-genau"), Pg) && trifft(await rolle(page, "#nt-bilanz", "P-nae"), Pn), `${wo}: die Wahrscheinlichkeiten der Bilanz stimmen nicht`);
    pruefe((await rolle(page, "#nt-bilanz", "vergleich")).includes(gn === gg ? "dieselbe" : `um ${Math.abs(gn - gg)} daneben`), `${wo}: der Vergleich der Grenzen ist falsch`);
    pruefe(((await text(page, "#nt-bilanz")).includes("σ > 3 ✓")) === (s > 3), `${wo}: die Laplace-Bedingung ist falsch beurteilt`);
  }
}

// ════════════════ Kontrollfragen, Selbsteinschätzung ════════════════

async function quizze(page) {
  await oeffneOptionale(page);
  const g = rechtsG(100, 0.6, 0.05), mu = 500, s = Math.sqrt(250);
  await S.pruefeQuizze(page, pruefe, {
    "quiz-alternativtest": (o) => o === "Die Lieferung ist von A, man ordnet sie aber B zu.",
    "quiz-fehler": (o) => o === "α wird kleiner, β wird größer.",
    "quiz-signifikanztest": (o) => o === `{${g}, …, 100}`,
    "quiz-zweiseitig": (o) => o === `${de(0.05 / 2 * 100, 1)} %`,
    "quiz-guete": (o) => o === `≈ ${deFest(Fb(100, 0.7, g - 1))}`,
    "quiz-normal": (o) => o === `bei ${Math.ceil(mu + 1.64 * s + 0.5)}`,
  });
  // Die Zahlen in den Fragen selbst.
  const q3 = await text(page, "#quiz-signifikanztest .quiz-q");
  for (const k of [68, 69, 70]) pruefe(q3.includes(`P(X ≥ ${k}) ≈ ${deFest(ab(100, 0.6, k))}`), `Kontrollfrage quiz-signifikanztest: P(X ≥ ${k}) ist falsch angegeben`);
  const q6 = await text(page, "#quiz-normal .quiz-q");
  pruefe(q6.includes(`σ ≈ ${de(s, 2)}`), "Kontrollfrage quiz-normal: σ ist falsch angegeben");
}

async function selbsteinschaetzung(page) {
  const zeilen = await page.evaluate(() => [...document.querySelectorAll(".se-liste li")].map((z) => z.dataset.abschnitt));
  pruefe(JSON.stringify(zeilen) === JSON.stringify([...GK, ...LK]), `Selbsteinschätzung: die Punkte gehören zu ${zeilen.join(", ")}`);
}

// ════════════════ Übungsaufgaben ════════════════

const proz = (f) => { const m = f.match(/α = (\d+) %/); return m ? +m[1] / 100 : null; };
const Z1 = { 0.01: 2.33, 0.05: 1.64, 0.1: 1.28 }, Z2 = { 0.01: 2.58, 0.05: 1.96, 0.1: 1.64 };

async function aufgaben(page) {
  // Die Schranken sind mit werkzeug-streuung.js gemessen (30 Züge, 10⁻⁴-Quantil für 0,8 · n), nicht geschätzt:
  //   UPLANT_ZUEGE=30 node tests/werkzeug-streuung.js /mathematik/mss13/01-wahrscheinlichkeitsrechnung/08-testen-von-hypothesen/index.html
  // verschieden von 200: 87, 91, 149, 143, 140, 174, 174, 177, 107, 124, 111, 176, 46, 134, 25, 170
  // (n ≈ 101, 108, 321, 279, 262, 698, 698, 798, 141, 190, 151, 762, 47, 231, 25, 596). Schmal sind K1 (eine
  // Grenze je Kette, also so viele Aufgaben wie Ketten) und K3 (neun Wurfzahlen, drei Niveaus — der Würfel hat nur p = 1/6).
  const R = 30;
  const SCHRANKE = [18, 19, 23, 22, 22, 25, 25, 25, 20, 21, 20, 25, 14, 22, 10, 25];
  const alt = (f) => { const m = f.match(/H0: p = (\d,\d+), H1: p = (\d,\d+), n = (\d+)\. Entscheidungsregel: Ab (\d+) Treffern/); return m ? { p0: zahl(m[1]), p1: zahl(m[2]), n: +m[3], k: +m[4] } : null; };

  await pruefeAufgabe(page, bericht, {
    nr: 1, name: "E1 Fehler 1. Art", runden: R, mindestensVerschieden: SCHRANKE[0],
    deute: (f) => { const v = alt(f); if (!v) return null; const { n, p0, p1, k } = v;
      return { richtig: ab(n, p0, k), toleranz: 0.0006, falsch: [[ab(n, p0, k + 1), "die Säule"], [Fb(n, p0, k - 1), "H0 richtig beizubehalten"], [Bb(n, p0, k), "Das ist nur P(X ="], [ab(n, p1, k), "Beim Fehler 1. Art stimmt H0"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 2, name: "E2 Fehler 2. Art", runden: R, mindestensVerschieden: SCHRANKE[1],
    deute: (f) => { const v = alt(f); if (!v) return null; const { n, p0, p1, k } = v;
      return { richtig: Fb(n, p1, k - 1), toleranz: 0.0006, falsch: [[Fb(n, p1, k), "entscheidet man sich schon für H1"], [ab(n, p1, k), "H1 richtig zu erkennen"], [Fb(n, p0, k - 1), "Beim Fehler 2. Art stimmt H1"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 3, name: "E3 Irrtum zweiseitig", runden: R, mindestensVerschieden: SCHRANKE[2],
    deute: (f) => { const m = f.match(/H0: p = (\d,\d+) und n = (\d+) hat den Ablehnungsbereich \{0, …, (\d+)\} ∪ \{(\d+), …/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3], b = +m[4], L = Fb(n, p0, a), R_ = ab(n, p0, b);
      return { richtig: L + R_, toleranz: 0.0006, falsch: [[L, "nur der linke Teil"], [R_, "nur der rechte Teil"], [Fb(n, p0, a - 1) + ab(n, p0, b + 1), "selbst gehören zum Ablehnungsbereich"], [1 - L - R_, "Annahmebereich"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 4, name: "E4 (LK) Güte", runden: R, mindestensVerschieden: SCHRANKE[3],
    deute: (f) => { const m = f.match(/H0: p ≤ (\d,\d+), n = (\d+) und α = (\d+) % hat den Ablehnungsbereich \{(\d+), …, \d+\}\. In Wahrheit ist p = (\d,\d+)/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3] / 100, g = +m[4], p = zahl(m[5]);
      pruefe(g === rechtsG(n, p0, a), `E4: der angegebene Ablehnungsbereich {${g}, …} passt nicht zu α = ${a}`);
      return { richtig: ab(n, p, g), toleranz: 0.0006, falsch: [[Fb(n, p, g - 1), "Die Güte ist 1 − β"], [ab(n, p0, g), "Irrtumswahrscheinlichkeit"], [ab(n, p, g + 1), "gehört zum Ablehnungsbereich"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 5, name: "M1 beide Fehler", runden: R, mindestensVerschieden: SCHRANKE[4],
    deute: (f) => { const m = f.match(/H0: p = (\d,\d+), H1: p = (\d,\d+)\. Von (\d+) geprüften Teilen: Bei höchstens (\d+) defekten/); if (!m) return null;
      const p0 = zahl(m[1]), p1 = zahl(m[2]), n = +m[3], k = +m[4];
      return { felder: [ab(n, p0, k + 1), Fb(n, p1, k)], toleranz: 0.0006, falschFelder: [[0, ab(n, p0, k), "verworfen wird ab"], [0, ab(n, p1, k + 1), "Beim Fehler 1. Art stimmt H0"], [1, Fb(n, p1, k - 1), "Auch bei genau"], [1, Fb(n, p0, k), "Beim Fehler 2. Art stimmt H1"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 6, name: "M2 rechtsseitig", runden: R, mindestensVerschieden: SCHRANKE[5],
    deute: (f) => { const m = f.match(/H0: p ≤ (\d,\d+) und H1: p > \d,\d+, n = (\d+), Signifikanzniveau α = (\d+) %/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3] / 100, g = rechtsG(n, p0, a);
      return { richtig: g, toleranz: 0.4, falsch: [[g - 1, "das Niveau wäre überschritten"], [g + 1, "unnötig klein"], [linksG(n, p0, a), "linksseitigen Tests"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 7, name: "M3 linksseitig", runden: R, mindestensVerschieden: SCHRANKE[6],
    deute: (f) => { const m = f.match(/H0: p ≥ (\d,\d+) und H1: p < \d,\d+, n = (\d+), Signifikanzniveau α = (\d+) %/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3] / 100, g = linksG(n, p0, a);
      return { richtig: g, toleranz: 0.4, falsch: [[g + 1, "das Niveau wäre überschritten"], [g - 1, "unnötig klein"], [rechtsG(n, p0, a), "rechtsseitigen Tests"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 8, name: "M4 (LK) Näherung rechtsseitig", runden: R, mindestensVerschieden: SCHRANKE[7],
    deute: (f) => { const m = f.match(/H0: p ≤ (\d,\d+), n = (\d+), α = (\d+) %/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3] / 100, mu = n * p0, s = Math.sqrt(n * p0 * (1 - p0)), x = mu + Z1[a] * s;
      pruefe(f.includes(`z = ${de(Z1[a], 2)}`), `M4: die Aufgabe nennt nicht z = ${Z1[a]}`);
      return { richtig: Math.ceil(x + 0.5 - 1e-9), toleranz: 0.4, falsch: [[Math.ceil(x - 1e-9), "Ohne Stetigkeitskorrektur"], [Math.ceil(x - 0.5 - 1e-9), "falsche Richtung"], [Math.ceil(mu + Z2[a] * s + 0.5 - 1e-9), "zweiseitige Wert"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 9, name: "S1 Alternativtest andersherum", runden: R, mindestensVerschieden: SCHRANKE[8],
    deute: (f) => { const m = f.match(/\(H0: p = (\d,\d+)\).*\(H1: p = (\d,\d+)\)\. Von (\d+) Samen: Keimen höchstens (\d+),/); if (!m) return null;
      const p0 = zahl(m[1]), p1 = zahl(m[2]), n = +m[3], k = +m[4];
      return { felder: [Fb(n, p0, k), ab(n, p1, k + 1)], toleranz: 0.0006, falschFelder: [[0, ab(n, p0, k + 1), "Richtung verwechselt"], [0, Fb(n, p0, k - 1), "gehört zum Ablehnungsbereich"], [1, Fb(n, p1, k), "Richtung verwechselt"], [1, ab(n, p1, k), "schon für H1"]] }; },
  });
  const SIT = [[/höchstens 5 % seiner Bauteile/, 0.05, true], [/mindestens 90 % seiner Samen/, 0.9, false], [/Stimmenanteil von 30 %/, 0.3, true], [/20 % der Kunden unzufrieden/, 0.2, false]];
  await pruefeAufgabe(page, bericht, {
    nr: 10, name: "S2 welche Seite", runden: R, mindestensVerschieden: SCHRANKE[9],
    deute: (f) => { const s = SIT.find(([re]) => re.test(f)), m = f.match(/(\d+) (?:Teile|Samen|Wahlberechtigte|Kunden)/), a = proz(f); if (!s || !m || !a) return null;
      const n = +m[1], [, p0, rechts] = s, gr = rechtsG(n, p0, a), gl = linksG(n, p0, a);
      return rechts ? { richtig: gr, toleranz: 0.4, falsch: [[gl, "Falsche Seite"], [gr - 1, `P(X ≥ ${gr - 1})`], [gr + 1, "Nicht die kleinste"]] }
        : { richtig: gl, toleranz: 0.4, falsch: [[gr, "Falsche Seite"], [gl + 1, `P(X ≤ ${gl + 1})`], [gl - 1, "Nicht die größte"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 11, name: "S3 zweiseitig", runden: R, mindestensVerschieden: SCHRANKE[10],
    deute: (f) => { const m = f.match(/H0: p = (\d,\d+), H1: p ≠ \d,\d+, n = (\d+), α = (\d+) %/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3] / 100, gl = linksG(n, p0, a / 2), gr = rechtsG(n, p0, a / 2);
      return { felder: [gl, gr], toleranz: 0.4, falschFelder: [[0, linksG(n, p0, a), "ganzen α"], [0, gl + 1, `P(X ≤ ${gl + 1})`], [1, rechtsG(n, p0, a), "ganzen α"], [1, gr - 1, `P(X ≥ ${gr - 1})`]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 12, name: "S4 (LK) Fehler 2. Art beim Signifikanztest", runden: R, mindestensVerschieden: SCHRANKE[11],
    deute: (f) => { const m = f.match(/H0: p ≤ (\d,\d+), n = (\d+), α = (\d+) %\. In Wahrheit ist p = (\d,\d+)/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], a = +m[3] / 100, p = zahl(m[4]), g = rechtsG(n, p0, a);
      return { richtig: Fb(n, p, g - 1), toleranz: 0.0006, falsch: [[Fb(n, p, g), "gehört schon zum Ablehnungsbereich"], [ab(n, p, g), "Das ist die Güte"], [Fb(n, p0, g - 1), "gilt das wahre p"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 13, name: "K1 Regel festlegen", runden: R, mindestensVerschieden: SCHRANKE[12],
    deute: (f) => { const m = f.match(/H0: p = (\d,\d+), H1: p = (\d,\d+), n = (\d+), Regel/); if (!m) return null;
      const p0 = zahl(m[1]), p1 = zahl(m[2]), n = +m[3];
      let k = 0; while (k < n && ab(n, p0, k + 1) > 0.05 + 1e-12) k++;
      return { felder: [k, Fb(n, p1, k)], toleranz: 0.0006, falschFelder: [[0, k - 1, `α = P(X ≥ ${k})`], [0, k + 1, "es geht kleiner"], [1, Fb(n, p1, k - 1), "gehört zum Annahmebereich"], [1, Fb(n, p1, k + 1), "Mit k + 1"], [1, ab(n, p1, k + 1), "Das ist 1 − β"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 14, name: "K2 kleinstes Niveau", runden: R, mindestensVerschieden: SCHRANKE[13],
    deute: (f) => { const m = f.match(/H0: p ≤ (\d,\d+) mit n = (\d+)\. Die Stichprobe ergibt (\d+) Treffer/); if (!m) return null;
      const p0 = zahl(m[1]), n = +m[2], k = +m[3];
      return { richtig: ab(n, p0, k), toleranz: 0.0006, falsch: [[ab(n, p0, k + 1), `P(X ≥ ${k + 1})`], [Bb(n, p0, k), "Das ist nur P(X ="], [Fb(n, p0, k), "die falsche Seite"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 15, name: "K3 Würfel fair", runden: R, mindestensVerschieden: SCHRANKE[14],
    deute: (f) => { const m = f.match(/Er wird (\d+)-mal geworfen/), a = proz(f); if (!m || !a) return null;
      const n = +m[1], p = 1 / 6, gl = linksG(n, p, a / 2), gr = rechtsG(n, p, a / 2);
      return { felder: [gl + 1, gr - 1], toleranz: 0.4, falschFelder: [[0, gl, "gehört schon zum Ablehnungsbereich"], [0, linksG(n, p, a) + 1, "ganzen α"], [1, gr, "gehört schon zum Ablehnungsbereich"], [1, rechtsG(n, p, a) - 1, "ganzen α"]] }; },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 16, name: "K4 (LK) zweiseitig genähert", runden: R, mindestensVerschieden: SCHRANKE[15],
    deute: (f) => { const m = f.match(/mit n = (\d+) wird H0: p = (\d,\d+) gegen H1: p ≠ \d,\d+ auf dem Niveau α = (\d+) %/); if (!m) return null;
      const n = +m[1], p0 = zahl(m[2]), a = +m[3] / 100, mu = n * p0, s = Math.sqrt(n * p0 * (1 - p0)), z = Z2[a], z1 = Z1[a];
      return { felder: [Math.floor(mu - z * s - 0.5 + 1e-9), Math.ceil(mu + z * s + 0.5 - 1e-9)], toleranz: 0.4,
        falschFelder: [[0, Math.floor(mu - z1 * s - 0.5 + 1e-9), "einseitige Wert"], [0, Math.floor(mu - z * s + 1e-9), "Ohne Stetigkeitskorrektur"], [1, Math.ceil(mu + z1 * s + 0.5 - 1e-9), "einseitige Wert"], [1, Math.ceil(mu + z * s - 1e-9), "Ohne Stetigkeitskorrektur"]] }; },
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
  for (const s of ["B(n; p; k)", "F(n; p; k)", "Bn;p(k)", "Fundamente", "Nullhypothese", "Gegenhypothese", "Ablehnungsbereich", "Annahmebereich", "Fehler 1. Art", "Fehler 2. Art", "Signifikanzniveau", "signifikant", "Güte"]) pruefe(haupt.includes(s), `Gerüst: „${s}“ fehlt`);
  // Abschnitt 1: Beispiel.
  const b1 = await text(page, "#at-beispiel");
  for (const teil of [`α = 1 − F(50; 0,1; 7) ≈ 1 − ${deFest(Fb(50, 0.1, 7))} = ${deFest(1 - Fb(50, 0.1, 7))}`, `β = F(50; 0,2; 7) ≈ ${deFest(Fb(50, 0.2, 7))}`]) pruefe(b1.includes(teil), `Gerüst: das Beispiel in Abschnitt 1 rechnet falsch — erwartet „${teil}“`);
  const a1 = 1 - Fb(50, 0.1, 7), b1w = Fb(50, 0.2, 7);
  pruefe(nahe(1 / a1, 8, 0.5) && nahe(1 / b1w, 5, 0.5), "Gerüst: „jede achte“ oder „jede fünfte“ stimmt nicht");
  const ach1 = await page.evaluate(() => document.querySelector("#sec-alternativtest .achtung-box").innerText);
  pruefe(ach1.includes(`α + β ≈ ${deFest(a1 + b1w)}`), "Gerüst: der Achtung-Kasten in Abschnitt 1 nennt α + β falsch");
  // Abschnitt 2: Tabelle und Aussagen.
  const tab = await page.evaluate(() => [...document.querySelectorAll("#fe-tabelle tr")].map((tr) => [...tr.children].map((c) => c.textContent.trim())));
  const ks = tab[0].slice(1).map(Number);
  pruefe(JSON.stringify(ks) === "[5,6,7,8,9]", "Gerüst: die Tabelle in Abschnitt 2 hat nicht k = 5 bis 9");
  ks.forEach((k, i) => {
    pruefe(tab[1][i + 1] === deFest(1 - Fb(50, 0.1, k)) && tab[2][i + 1] === deFest(Fb(50, 0.2, k)), `Gerüst: Tabelle in Abschnitt 2, k = ${k}: α oder β falsch`);
  });
  let best = 0;
  for (let k = 0; k <= 50; k++) if ((1 - Fb(50, 0.1, k)) + Fb(50, 0.2, k) < (1 - Fb(50, 0.1, best)) + Fb(50, 0.2, best)) best = k;
  let k5 = 0; while (1 - Fb(50, 0.1, k5) > 0.05) k5++;
  const tx2 = await page.evaluate(() => document.querySelector("#sec-fehler .beispiel-box").innerText);
  pruefe(best === 7 && tx2.includes(`Bei k = 7 ist die Summe α + β am kleinsten (≈ ${deFest(a1 + b1w)})`) && k5 === 9 && tx2.includes(`k = 9 — dann ist β schon ${deFest(Fb(50, 0.2, 9))}`), "Gerüst: die Aussagen zur Tabelle in Abschnitt 2 stimmen nicht");
  let beide = false;
  for (let k = 0; k <= 50; k++) if (1 - Fb(50, 0.1, k) <= 0.05 && Fb(50, 0.2, k) <= 0.05) beide = true;
  pruefe(!beide, "Gerüst: Bei n = 50 gibt es doch ein k mit beiden Fehlern unter 5 % (Achtung-Kasten Abschnitt 2)");
  // Abschnitt 3: Beispiel.
  const b3 = await text(page, "#si-beispiel"), g3 = rechtsG(100, 0.6, 0.05);
  for (const teil of [`P(X ≥ 68) = 1 − F(100; 0,6; 67) ≈ ${deFest(ab(100, 0.6, 68))} > 0,05`, `P(X ≥ 69) = 1 − F(100; 0,6; 68) ≈ ${deFest(ab(100, 0.6, 69))} ≤ 0,05`, `Ā = {${g3}, …, 100}`]) pruefe(b3.includes(teil), `Gerüst: das Beispiel in Abschnitt 3 rechnet falsch — erwartet „${teil}“`);
  pruefe(68 < g3, "Gerüst: 68 Geheilte liegen doch im Ablehnungsbereich");
  // „68 Geheilte passen auch zu p = 0,65“: 68 liegt im 95-%-Prognoseintervall von p = 0,65.
  const m65 = 65, s65 = Math.sqrt(100 * 0.65 * 0.35);
  pruefe(68 >= m65 - 1.96 * s65 && 68 <= m65 + 1.96 * s65, "Gerüst: 68 passt nicht zu p = 0,65 (Achtung-Kasten Abschnitt 3)");
  // Abschnitt 4: Beispiel.
  const b4 = await text(page, "#zw-beispiel"), gl4 = linksG(200, 0.5, 0.025), gr4 = rechtsG(200, 0.5, 0.025);
  for (const teil of [`F(200; 0,5; ${gl4}) ≈ ${deFest(Fb(200, 0.5, gl4))} ≤ 0,025`, `F(200; 0,5; ${gl4 + 1}) ≈ ${deFest(Fb(200, 0.5, gl4 + 1))}`, `g l = ${gl4}`, `g r = ${gr4}`, `Ā = {0, …, ${gl4}} ∪ {${gr4}, …, 200}`, `P(X ∈ Ā) ≈ ${deFest(Fb(200, 0.5, gl4) + ab(200, 0.5, gr4))}`, `Bei ${gl4 + 1} bis ${gr4 - 1} Wappen`]) {
    pruefe(b4.replace(/\s+/g, " ").includes(teil) || b4.includes(teil.replace(" l ", "l ").replace(" r ", "r ")), `Gerüst: das Beispiel in Abschnitt 4 rechnet falsch — erwartet „${teil}“`);
  }
  // Abschnitt 5 (LK).
  const b5 = await text(page, "#gu-beispiel"), be5 = Fb(100, 0.7, g3 - 1);
  for (const teil of [`β(0,7) = F(100; 0,7; ${g3 - 1}) ≈ ${deFest(be5)}`, `1 − ${deFest(be5)} = ${deFest(1 - be5)}`, `Bei p = 0,8 ist die Güte schon ≈ ${deFest(ab(100, 0.8, g3))}`]) pruefe(b5.includes(teil), `Gerüst: das Beispiel in Abschnitt 5 rechnet falsch — erwartet „${teil}“`);
  pruefe(be5 > 1 / 3 && be5 < 0.4, "Gerüst: „gut einem Drittel“ stimmt nicht");
  // Abschnitt 6 (LK).
  const b6 = await text(page, "#nt-beispiel"), s6 = Math.sqrt(250), x6 = 500 + 1.64 * s6 + 0.5;
  for (const teil of [`σ = √250 ≈ ${de(s6)}`, `≈ ${de(x6, 2)}, also Ā = {${Math.ceil(x6)}, …, 1000}`, `P(X ≥ ${Math.ceil(x6)}) ≈ ${deFest(ab(1000, 0.5, Math.ceil(x6)))} ≤ 0,05`, `P(X ≥ ${Math.ceil(x6) - 1}) ≈ ${deFest(ab(1000, 0.5, Math.ceil(x6) - 1))}`]) pruefe(b6.includes(teil), `Gerüst: das Beispiel in Abschnitt 6 rechnet falsch — erwartet „${teil}“`);
  pruefe(rechtsG(1000, 0.5, 0.05) === Math.ceil(x6), "Gerüst: „dieselbe Grenze“ stimmt nicht (Abschnitt 6)");
  const a6 = await page.evaluate(() => document.querySelector("#sec-normal .achtung-box").innerText);
  pruefe(a6.includes(`≈ ${de(500 + 1.64 * s6, 2)} heraus, also g = ${Math.ceil(500 + 1.64 * s6)}`) && a6.includes(`P(X ≥ ${Math.ceil(500 + 1.64 * s6)}) ≈ ${deFest(ab(1000, 0.5, Math.ceil(500 + 1.64 * s6)))}`) && ab(1000, 0.5, Math.ceil(500 + 1.64 * s6)) > 0.05,
    "Gerüst: der Achtung-Kasten in Abschnitt 6 rechnet falsch");
  // z-Werte: Φ(z) ≈ 1 − α.
  for (const [z, a] of [[1.28, 0.1], [1.64, 0.05], [2.33, 0.01], [1.96, 0.025], [2.58, 0.005]]) pruefe(nahe(Phi(z), 1 - a, 0.0011), `Gerüst: Φ(${z}) ist nicht ${1 - a}`);
  await S.pruefeRahmen(page, pruefe, { seite: SEITE, brot: "8 Testen von Hypothesen", ordner: "08-testen-von-hypothesen", karte: "8 Testen von Hypothesen" });
  const verweis = await page.evaluate(() => { const a = document.querySelector("#sec-formelsammlung a[download]"); return a && a.getAttribute("href"); });
  pruefe(verweis === "formelsammlung.pdf", `Formelsammlung: der Verweis zeigt auf „${verweis}“`);
  if (S.figurenSkript(pruefe, "ht-svgs.py")) {
    S.pruefeFormelsammlung(pruefe, {
      ordner: ORDNER, praefix: "ht",
      formeln: ["α = P(X ≥ k + 1) = 1 − F(n; p0; k)", "β = P(X ≤ k) = F(n; p1; k)", "P(X ≥ g) ≤ α", "P(X ≤ g) ≤ α", "α : 2", "β(p) = F(n; p; g − 1)", "g ≥ μ + z · σ + 0,5"],
      lkKaesten: ["Fehler 2. Art und Güte", "Große Stichproben"],
      pdfText: ["Testen von Hypothesen", "Fehler 1. Art", "Signifikanztest"],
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
      await teil("alternativ", alternativ, page);
      await teil("fehler", fehler, page);
      await teil("signifikanz", signifikanz, page);
      await teil("zweiseitig", zweiseitig, page);
      await teil("guete", guete, page);
      await teil("normal", normal, page);
      await teil("quizze", quizze, page);
      await teil("selbsteinschaetzung", selbsteinschaetzung, page);
      await teil("aufgaben", aufgaben, page);
    } else if (will("dunkel")) {
      await oeffneOptionale(page);
      await pruefeKontrast(page, bericht, "dunkel");
      await pruefeStrichKontrast(page, bericht, "dunkel, Kurven und Grenzen", ".bk-kurve, .bk-schranke, .ht-optimal, .ht-linie-a, .ht-linie-b, .ht-wahr, .bk-mu");
    }
    await oeffneOptionale(page);
    await pruefeNotation(page, bericht, wo);
    for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    await page.close();
  }
  await browser.close();
  bericht.abschluss();
})();
