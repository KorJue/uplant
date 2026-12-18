// Fachliche Prüfung: Physik, Klasse 9, Atombau und ionisierende Strahlung, Thema 1 „Atome und ihre Strahlung“.
//
// Nachgerechnet wird mit eigenen Tabellen und Formeln, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. STREUVERSUCH: Kern- und Atomradius im Verhältnis 1 : Teiler, jeder Treffer im Kern, jeder andere außerhalb, Zahl der
//      Treffer gegen die Bilanz und gegen (r_K : r_A)² (Zufallsschwankung), Treffer gleichmäßig über die Fläche verteilt,
//      mehr Teilchen = dieselben und neue, die Bahnen der Seitenansicht in der Höhe ihrer Treffer.
//   2. ATOMKERN: Protonen, Neutronen, Elektronen gezählt; Nuklid, Name, Ladung, stabil nach eigener Tabelle.
//   3. NACHWEIS: Impulse auf der Zeitleiste gezählt, Zählrate, Nettozählrate, Mittelwert der fünf Messungen im Diagramm,
//      Impulszahlen passend zur Poisson-Verteilung, dieselbe Einstellung zweimal dasselbe Ergebnis.
//   4. STRAHLUNGSARTEN: Balken aus dem Diagramm, Bilanz, Absorber und Strahl, Physik der Abschirmung.
//   5. NUKLIDKARTE: eigene Zerfallsreihe (Erhaltung, 8 α, 6 β), Felder an ihrem Platz in N und Z, Pfeile, Bilanz.
//   6. HALBWERTSZEIT: Kerne gezählt, jede Halbwertszeit halbiert im Mittel (Binomialverteilung), ein zerfallener Kern bleibt
//      zerfallen, Punkte im Diagramm, Bilanz.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-9/atombau-und-strahlung/atome-und-strahlung.html";

// ---------- eigene Tabellen ----------
const ELEMENT = { 1: ["H", "Wasserstoff"], 2: ["He", "Helium"], 3: ["Li", "Lithium"], 4: ["Be", "Beryllium"], 5: ["B", "Bor"], 6: ["C", "Kohlenstoff"],
  7: ["N", "Stickstoff"], 8: ["O", "Sauerstoff"], 9: ["F", "Fluor"], 10: ["Ne", "Neon"], 11: ["Na", "Natrium"], 13: ["Al", "Aluminium"], 19: ["K", "Kalium"],
  26: ["Fe", "Eisen"], 27: ["Co", "Cobalt"], 29: ["Cu", "Kupfer"], 38: ["Sr", "Strontium"], 47: ["Ag", "Silber"], 53: ["I", "Iod"], 55: ["Cs", "Cäsium"],
  79: ["Au", "Gold"], 82: ["Pb", "Blei"], 83: ["Bi", "Bismut"], 84: ["Po", "Polonium"], 86: ["Rn", "Radon"], 88: ["Ra", "Radium"], 90: ["Th", "Thorium"],
  91: ["Pa", "Protactinium"], 92: ["U", "Uran"], 93: ["Np", "Neptunium"], 94: ["Pu", "Plutonium"] };
const ZVON = Object.fromEntries(Object.entries(ELEMENT).map(([zz, [, n]]) => [n, Number(zz)]));
// Stabile Nuklide bis Neon, als „Z/A“ (eigene Liste, aus der Nuklidkarte).
const STABIL = new Set(["1/1", "1/2", "2/3", "2/4", "3/6", "3/7", "4/9", "5/10", "5/11", "6/12", "6/13", "7/14", "7/15", "8/16", "8/17", "8/18", "9/19", "10/20", "10/21", "10/22"]);
const HWZ_BEKANNT = { "1/3": "12,3 a", "6/14": "5730 a", "6/11": "20 min", "4/7": "53 d" };
// Zerfallsart bekannter Strahler (Z/A → α oder β).
const ART = { "88/226": "α", "92/238": "α", "94/239": "α", "84/210": "α", "86/222": "α", "90/230": "α", "92/234": "α", "90/232": "α", "92/235": "α", "84/218": "α",
  "6/14": "β", "38/90": "β", "55/137": "β", "53/131": "β", "27/60": "β", "82/214": "β", "83/210": "β", "19/40": "β", "1/3": "β", "90/234": "β", "83/214": "β", "91/234": "β", "84/214": "α", "90/231": "β", "88/228": "β" };
// Halbwertszeiten (Wert, Einheit).
const HWZ = { "Iod-131": [8, "d"], "Radon-222": [3.8, "d"], "Cobalt-60": [5.3, "a"], "Cäsium-137": [30, "a"], "Kohlenstoff-14": [5730, "a"], "Radium-226": [1600, "a"] };
// Die Uran-Radium-Reihe, unabhängig von der Seite aufgeschrieben: [Z, A, Zerfallsart des Kerns].
const REIHE = [[92, 238, "α"], [90, 234, "β"], [91, 234, "β"], [92, 234, "α"], [90, 230, "α"], [88, 226, "α"], [86, 222, "α"], [84, 218, "α"],
  [82, 214, "β"], [83, 214, "β"], [84, 214, "α"], [82, 210, "β"], [83, 210, "β"], [84, 210, "α"], [82, 206, "stabil"]];
const NULLRATE = 24;

// Werte von Kreisen und Pfaden direkt aus dem SVG.
const kreise = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} circle[data-rolle]`)].map((c) => ({
  rolle: c.dataset.rolle, x: Number(c.getAttribute("cx")), y: Number(c.getAttribute("cy")), r: Number(c.getAttribute("r")), dr: c.dataset.r === undefined ? null : Number(c.dataset.r), klasse: c.getAttribute("class") })), sel);
const pfadeVon = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} path[data-rolle]`)].map((p) => ({ rolle: p.dataset.rolle, z: (p.getAttribute("d").match(/-?\d+(\.\d+)?/g) || []).map(Number) })), sel);
const texte = (page, sel) => page.evaluate((s) => Object.fromEntries([...document.querySelectorAll(`${s} text[data-rolle]`)].map((t) => [t.dataset.rolle, t.textContent])), sel);
const binomOk = (k, n, p, sigmen = 5) => Math.abs(k - n * p) <= sigmen * Math.sqrt(n * p * (1 - p)) + 2;

// ════════════════ 1. Streuversuch ════════════════

async function streuversuch(page) {
  const TEILER = [2, 3, 5, 10, 20];
  let erste = null;
  for (const [kw, nw] of [[2, 500], [0, 100], [4, 2000], [3, 1300], [1, 700], [2, 100]]) {
    const k = await setzeRegler(page, "sv-k", kw), n = await setzeRegler(page, "sv-n", nw), q = 1 / TEILER[k], wo = `Streuversuch r_K = r_A : ${TEILER[k]}, ${n} Teilchen`;
    const c = await kreise(page, "#sv-mount");
    const atom = c.find((x) => x.rolle === "atom"), kern = c.find((x) => x.rolle === "kern");
    // Der gezeichnete Radius zählt (r), nicht nur die Angabe daneben (data-r): Beide müssen stimmen.
    pruefe(!!atom && !!kern && nahe(kern.r, kern.dr, 0.002) && nahe(atom.r, atom.dr, 0.002) && nahe(kern.r / atom.r, q, 1e-3) && nahe(kern.x, atom.x, 1e-6) && nahe(kern.y, atom.y, 1e-6), `${wo}: der Kern ist nicht r_A : ${TEILER[k]} groß oder nicht in der Mitte`);
    const tk = c.filter((x) => x.rolle === "treffer-kern"), tv = c.filter((x) => x.rolle === "treffer");
    pruefe(tk.length + tv.length === n, `${wo}: ${tk.length + tv.length} Treffer gezeichnet statt ${n}`);
    const abst = (x) => Math.hypot(x.x - atom.x, x.y - atom.y);
    pruefe(tk.every((x) => abst(x) <= kern.r + 0.02) && tv.every((x) => abst(x) >= kern.r - 0.02 && abst(x) <= atom.r + 0.02), `${wo}: ein Treffer liegt auf der falschen Seite des Kernrands oder außerhalb des Atoms`);
    const B = (r) => rolle(page, "#sv-bilanz", r);
    pruefe(z(await B("treffer")) === tk.length && trifft(await B("anteil"), (100 * tk.length) / n, 1) && trifft(await B("erwartet"), 100 * q * q, 2), `${wo}: die Bilanz zählt nicht die gezeichneten Treffer oder rechnet (r_K : r_A)² falsch`);
    pruefe(binomOk(tk.length, n, q * q), `${wo}: ${tk.length} Treffer passen nicht zur Wahrscheinlichkeit (r_K : r_A)² = ${(q * q).toFixed(4)}`);
    // Gleichmäßig über die Fläche: In der inneren halben Kreisfläche (Radius r_A : √2) liegt etwa die Hälfte.
    const innen = [...tk, ...tv].filter((x) => abst(x) < atom.r / Math.SQRT2).length;
    pruefe(binomOk(innen, n, 0.5), `${wo}: ${innen} von ${n} Treffern in der inneren Hälfte der Fläche — nicht gleichmäßig verteilt`);
    // Mehr Teilchen heißt dieselben Teilchen und neue dazu.
    const lage = [...tk, ...tv].map((x) => `${x.x}|${x.y}`).sort();
    if (n === 100 && k === 0) erste = new Set(lage);
    if (erste && n > 100) pruefe([...erste].every((p) => lage.includes(p)), `${wo}: die ersten 100 Teilchen treffen nicht mehr dieselben Stellen`);
    // Seitenansicht: gerade Bahnen in der Höhe eines Treffers außerhalb des Kerns, abgelenkte in der Höhe eines Kerntreffers.
    const p = await pfadeVon(page, "#sv-mount");
    const gerade = p.filter((x) => x.rolle === "bahn"), ab = p.filter((x) => x.rolle === "bahn-abgelenkt");
    pruefe(gerade.length === Math.min(24, tv.length) && ab.length === Math.min(12, tk.length), `${wo}: ${gerade.length} gerade und ${ab.length} abgelenkte Bahnen`);
    pruefe(gerade.every((g) => nahe(g.z[1], g.z[3], 1e-9) && tv.some((t) => nahe(t.y, g.z[1], 0.011))), `${wo}: eine gerade Bahn ist nicht waagerecht oder gehört zu keinem Treffer außerhalb des Kerns`);
    pruefe(ab.every((g) => nahe(g.z[1], g.z[3], 1e-9) && tk.some((t) => nahe(t.y, g.z[1], 0.011)) && !(nahe(g.z[5], g.z[1], 1e-6) && g.z[4] > g.z[2])), `${wo}: eine abgelenkte Bahn gehört zu keinem Kerntreffer oder läuft gerade weiter`);
  }
  const bsp = await kasten(page, "sec-streuversuch");
  pruefe(bsp.includes("(1 : 10)² = 1 : 100 = 1 %") && bsp.includes("200 m : 100.000 = 2 mm") && nahe(200 / 100000, 0.002, 1e-12), "Streuversuch: das Beispiel rechnet falsch");
}

// ════════════════ 2. Atomkern ════════════════

async function atomkern(page) {
  for (const [zw, nw, ew] of [[6, 6, 6], [6, 8, 6], [1, 0, 1], [1, 2, 0], [8, 7, 10], [10, 12, 7], [3, 4, 3], [4, 5, 2], [2, 0, 2], [7, 7, 7], [4, 3, 4]]) {
    const Z = await setzeRegler(page, "ak-z", zw), N = await setzeRegler(page, "ak-n", nw), e = await setzeRegler(page, "ak-e", ew), A = Z + N, wo = `Atomkern Z = ${Z}, N = ${N}, e = ${e}`;
    const c = await kreise(page, "#ak-mount");
    const zaehl = (r) => c.filter((x) => x.rolle === r).length;
    pruefe(zaehl("proton") === Z && zaehl("neutron") === N && zaehl("elektron") === e, `${wo}: gezeichnet ${zaehl("proton")} Protonen, ${zaehl("neutron")} Neutronen, ${zaehl("elektron")} Elektronen`);
    const h = c.find((x) => x.rolle === "huelle");
    const kernTeile = c.filter((x) => x.rolle === "proton" || x.rolle === "neutron"), el = c.filter((x) => x.rolle === "elektron");
    pruefe(!!h && kernTeile.every((x) => Math.hypot(x.x - h.x, x.y - h.y) < 0.5 * h.r) && el.every((x) => nahe(Math.hypot(x.x - h.x, x.y - h.y), h.r, 0.05)), `${wo}: der Kern liegt nicht in der Mitte oder die Elektronen nicht auf der Hülle`);
    const t = await texte(page, "#ak-mount");
    const [sym, name] = ELEMENT[Z], stabil = STABIL.has(`${Z}/${A}`), ladung = Z - e;
    pruefe(t.massenzahl === String(A) && t.ordnungszahl === String(Z) && t.symbol === sym && t.name === `${name}-${A}`, `${wo}: das Nuklid steht als ${t.massenzahl}/${t.ordnungszahl} ${t.symbol} „${t.name}“ da`);
    pruefe(ladung === 0 ? t.ladung === "neutrales Atom" : t.ladung === `Ion, Ladung ${ladung > 0 ? "+" : "−"}${Math.abs(ladung)}`, `${wo}: Ladung „${t.ladung}“, gerechnet ${ladung}`);
    pruefe(stabil ? t.stabil === "stabil" : /^instabil/.test(t.stabil), `${wo}: „${t.stabil}“, nach der Nuklidkarte ${stabil ? "stabil" : "instabil"}`);
    if (HWZ_BEKANNT[`${Z}/${A}`]) pruefe(t.stabil.includes(HWZ_BEKANNT[`${Z}/${A}`]), `${wo}: die Halbwertszeit ${HWZ_BEKANNT[`${Z}/${A}`]} fehlt`);
    const B = (r) => rolle(page, "#ak-bilanz", r);
    pruefe(z(await B("z")) === Z && z(await B("a")) === A && (await B("art")) === (ladung === 0 ? "neutrales Atom" : ladung > 0 ? "positives Ion" : "negatives Ion"), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-atomkern");
  pruefe(bsp.includes("238 − 92 = 146") && bsp.includes("235 − 92 = 143") && 238 - 92 === 146 && 235 - 92 === 143, "Atomkern: das Beispiel rechnet falsch");
}

// ════════════════ 3. Nachweis ════════════════

async function nachweis(page) {
  const RATE = { kein: 0, schwach: 60, stark: 300 };
  const gesehen = new Map();
  for (const [pw, tw, nrw] of [["kein", 1, 1], ["schwach", 2, 1], ["stark", 10, 3], ["schwach", 7, 5], ["stark", 1, 2], ["kein", 10, 4], ["schwach", 2, 1]]) {
    await waehle(page, "zr-praeparat", pw);
    const t = await setzeRegler(page, "zr-t", tw), nr = await setzeRegler(page, "zr-nr", nrw), wo = `Zählrohr ${pw}, ${t} min, Messung ${nr}`;
    const s = await page.evaluate(() => {
      const g = document.querySelector('#zr-mount g[data-leiste="impulse"]');
      return { marken: [...g.querySelectorAll("line[data-wert-x]")].map((l) => ({ wert: Number(l.dataset.wertX), x: Number(l.getAttribute("x1")) })),
        impulse: [...g.querySelectorAll('line[data-rolle="impuls"]')].map((l) => Number(l.getAttribute("x1"))) };
    });
    const m0 = s.marken.find((x) => x.wert === 0), m1 = s.marken.find((x) => x.wert === t);
    const zeitVon = (x) => ((x - m0.x) / (m1.x - m0.x)) * t;
    const N = s.impulse.length;
    pruefe(!!m0 && !!m1 && s.impulse.every((x) => zeitVon(x) >= -1e-6 && zeitVon(x) <= t + 1e-6), `${wo}: ein Impuls liegt außerhalb der Messzeit`);
    const B = (r) => rolle(page, "#zr-bilanz", r);
    pruefe(z(await B("impulse")) === N && trifft(await B("zaehlrate"), N / t, 2) && trifft(await B("netto"), N / t - NULLRATE, 2), `${wo}: die Bilanz zählt ${await B("impulse")} statt ${N} Impulse oder rechnet die Zählrate falsch`);
    pruefe(Math.abs(N - (RATE[pw] + NULLRATE) * t) <= 5 * Math.sqrt((RATE[pw] + NULLRATE) * t) + 3, `${wo}: ${N} Impulse passen nicht zu im Mittel ${(RATE[pw] + NULLRATE) * t}`);
    const schluessel = `${pw}|${t}|${nr}`;
    if (gesehen.has(schluessel)) pruefe(gesehen.get(schluessel) === N, `${wo}: dieselbe Messung ergibt beim zweiten Mal ${N} statt ${gesehen.get(schluessel)} Impulse`);
    gesehen.set(schluessel, N);
    // Die fünf Messungen im Diagramm: eine davon die eingestellte, ihr Mittelwert als Linie und in der Bilanz.
    const d = await lies(page, '#zr-mount g[data-diagramm="zaehlraten"]'), w = welt(d);
    const pts = [...pkt(d, w, "messung"), ...pkt(d, w, "jetzt")].sort((a, b) => a[0] - b[0]);
    const jetzt = pkt(d, w, "jetzt")[0];
    pruefe(pts.length === 5 && !!jetzt && nahe(jetzt[0], nr, 1e-6) && nahe(jetzt[1], N / t, 0.02), `${wo}: im Diagramm stehen ${pts.length} Messungen, die eingestellte nicht an Nr. ${nr} mit ${N / t}`);
    const mittel = pts.reduce((a, p) => a + p[1], 0) / 5, linie = d.linien.find((l) => l.rolle === "mittel"), nulllinie = d.linien.find((l) => l.rolle === "nullrate");
    pruefe(trifft(await B("mittelwert"), mittel, 2) || nahe(z(await B("mittelwert")), mittel, 0.02), `${wo}: der Mittelwert in der Bilanz ist nicht der der fünf Punkte (${mittel.toFixed(2)})`);
    pruefe(!!linie && nahe(w.Y(linie.y1), mittel, 0.02) && !!nulllinie && nahe(w.Y(nulllinie.y1), NULLRATE, 0.02), `${wo}: Mittelwert- oder Nullratenlinie liegt falsch`);
  }
  const bsp = await kasten(page, "sec-nachweis");
  pruefe(bsp.includes("72 : 3 min = 24 Impulse/min") && bsp.includes("900 : 3 min = 300 Impulse/min") && bsp.includes("300 − 24 = 276") && 72 / 3 === 24 && 900 / 3 === 300, "Nachweis: das Beispiel rechnet falsch");
}

// ════════════════ 4. Strahlungsarten ════════════════

async function strahlungsarten(page) {
  // Modellanteile hinter keinem Absorber, Papier, 5 mm Aluminium, 1 cm Blei, 5 cm Blei — eigene Abschrift.
  const ANTEIL = { alpha: [1, 0, 0, 0, 0], beta: [1, 0.9, 0, 0, 0], gamma: [1, 1, 0.97, 0.5, 0.03] };
  // Was die Physik verlangt, unabhängig von den Zahlen: α hält Papier auf, β nicht, wohl aber Aluminium; γ wird nie ganz
  // abgeschirmt; ein dickerer Absorber lässt nie mehr durch.
  pruefe(ANTEIL.alpha[1] === 0 && ANTEIL.beta[1] > 0.5 && ANTEIL.beta[2] === 0 && ANTEIL.gamma.every((a) => a > 0) && Object.values(ANTEIL).every((l) => l.every((a, i) => i === 0 || a <= l[i - 1])), "Strahlungsarten: die Modellanteile widersprechen der Abschirmung");
  for (const art of ["alpha", "beta", "gamma"]) for (const ab of [0, 1, 2, 3, 4]) {
    await waehle(page, "ab-art", art);
    await waehle(page, "ab-absorber", ab);
    const wo = `Abschirmung ${art}, Absorber ${ab}`, netto = 600 * ANTEIL[art][ab];
    const d = await lies(page, '#ab-mount g[data-diagramm="abschirmung"]'), w = welt(d);
    const hoehe = (rr) => { const e = d.rects.find((x) => x.rolle === rr); return e ? w.Y(e.y) - w.Y(e.y + e.h) : NaN; };
    for (let k = 0; k < 5; k++) pruefe(nahe(hoehe(k === ab ? "balken-jetzt" : `balken-${k}`), 600 * ANTEIL[art][k], 0.6), `${wo}: der Balken ${k} ist ${hoehe(k === ab ? "balken-jetzt" : `balken-${k}`).toFixed(1)} statt ${600 * ANTEIL[art][k]} hoch`);
    const B = (r) => rolle(page, "#ab-bilanz", r);
    pruefe(trifft(await B("gemessen"), netto + NULLRATE, 0) && trifft(await B("netto"), netto, 0) && trifft(await B("anteil"), 100 * ANTEIL[art][ab], 1), `${wo}: die Bilanz stimmt nicht`);
    const s = await lies(page, "#ab-mount");
    const absorber = s.rects.find((x) => x.rolle === "absorber"), nach = s.linien.find((x) => x.rolle === "strahl-nach");
    pruefe(ab === 0 ? !absorber : !!absorber, `${wo}: der Absorber ist ${absorber ? "" : "nicht "}gezeichnet`);
    pruefe(ab === 0 || ANTEIL[art][ab] === 0 ? !nach : !!nach, `${wo}: hinter dem Absorber ist ${nach ? "ein" : "kein"} Strahl, obwohl ${ANTEIL[art][ab] * 100} % durchkommen`);
  }
  const bsp = await kasten(page, "sec-strahlungsarten");
  const g = ANTEIL.gamma.map((a) => 600 * a + NULLRATE);
  pruefe(bsp.includes("624 Impulse/min") && bsp.includes("600, 600, 582 und 300") && [g[0], g[1], g[2], g[3]].join() === "624,624,606,324" && bsp.includes("γ-Strahlung"), "Strahlungsarten: das Beispiel passt nicht zu γ-Strahlung");
}

// ════════════════ 5. Nuklidkarte ════════════════

async function nuklidkarte(page) {
  // Die eigene Reihe: Erhaltung in jedem Schritt, 8 α- und 6 β-Zerfälle.
  let na = 0, nb = 0;
  for (let i = 1; i < REIHE.length; i++) {
    const [z0, a0, art] = REIHE[i - 1], [z1, a1] = REIHE[i];
    pruefe(art === "α" ? a1 === a0 - 4 && z1 === z0 - 2 : a1 === a0 && z1 === z0 + 1, `Nuklidkarte: eigene Reihe, Schritt ${i} verletzt die Erhaltung`);
    if (art === "α") na++; else nb++;
  }
  pruefe(na === 8 && nb === 6 && REIHE[14][0] === 82 && REIHE[14][1] === 206, "Nuklidkarte: die eigene Reihe endet nicht mit 8 α, 6 β bei Blei-206");
  for (let s = 0; s <= 14; s++) {
    const sw = await setzeRegler(page, "nk-schritt", s), wo = `Nuklidkarte Schritt ${sw}`;
    const k = await page.evaluate(() => {
      const g = document.querySelector('#nk-mount g[data-karte="nuklide"]');
      return { xs: [...g.querySelectorAll("line[data-wert-x]")].map((l) => ({ wert: Number(l.dataset.wertX), x: Number(l.getAttribute("x1")) })),
        ys: [...g.querySelectorAll("line[data-wert]")].map((l) => ({ wert: Number(l.dataset.wert), y: Number(l.getAttribute("y1")) })),
        felder: [...g.querySelectorAll('rect[data-rolle="nuklid"]')].map((r) => ({ z: Number(r.dataset.z), a: Number(r.dataset.a), x: Number(r.getAttribute("x")) + Number(r.getAttribute("width")) / 2, y: Number(r.getAttribute("y")) + Number(r.getAttribute("height")) / 2, jetzt: /\bjetzt\b/.test(r.getAttribute("class")) })),
        pfeile: [...g.querySelectorAll('line[data-rolle="schritt"]')].map((l) => ({ art: l.dataset.art, x1: Number(l.getAttribute("x1")), y1: Number(l.getAttribute("y1")), x2: Number(l.getAttribute("x2")), y2: Number(l.getAttribute("y2")) })) };
    });
    const sx = (k.xs[k.xs.length - 1].x - k.xs[0].x) / (k.xs[k.xs.length - 1].wert - k.xs[0].wert), sy = (k.ys[k.ys.length - 1].y - k.ys[0].y) / (k.ys[k.ys.length - 1].wert - k.ys[0].wert);
    const N = (x) => k.xs[0].wert + (x - k.xs[0].x) / sx, Z = (y) => k.ys[0].wert + (y - k.ys[0].y) / sy;
    pruefe(sy < 0 && sx > 0, `${wo}: N wächst nicht nach rechts oder Z nicht nach oben`);
    pruefe(k.felder.length === 15 && REIHE.every(([zz, a]) => k.felder.some((f) => f.z === zz && f.a === a)), `${wo}: die Felder sind nicht die 15 Kerne der Reihe`);
    pruefe(k.felder.every((f) => nahe(N(f.x), f.a - f.z, 0.01) && nahe(Z(f.y), f.z, 0.01)), `${wo}: ein Feld steht nicht bei seiner Neutronen- und Ordnungszahl`);
    const jetzt = k.felder.filter((f) => f.jetzt);
    pruefe(jetzt.length === 1 && jetzt[0].z === REIHE[s][0] && jetzt[0].a === REIHE[s][1], `${wo}: markiert ist nicht ${REIHE[s][1]}/${REIHE[s][0]}`);
    pruefe(k.pfeile.length === s, `${wo}: ${k.pfeile.length} Pfeile statt ${s}`);
    k.pfeile.forEach((p, i) => {
      const [z0, a0, art] = REIHE[i], [z1, a1] = REIHE[i + 1];
      const dn = N(p.x2) - N(p.x1), dz = Z(p.y2) - Z(p.y1), sn = a1 - z1 - (a0 - z0), szz = z1 - z0;
      pruefe(p.art === (art === "α" ? "alpha" : "beta") && Math.abs(dn * szz - dz * sn) < 0.02 && dn * sn > 0, `${wo}: der Pfeil ${i + 1} zeigt nicht von ${a0}/${z0} nach ${a1}/${z1} oder hat die falsche Art`);
    });
    const B = (r) => rolle(page, "#nk-bilanz", r);
    if (s > 0) {
      const a = REIHE.slice(0, s).filter((x) => x[2] === "α").length, b = s - a;
      pruefe((await B("tochter")) === `${ELEMENT[REIHE[s][0]][1]}-${REIHE[s][1]}` && z(await B("alpha")) === a && z(await B("beta")) === b && z(await B("a")) === REIHE[s][1] && z(await B("z")) === REIHE[s][0], `${wo}: die Bilanz nennt ${await B("tochter")}, ${await B("alpha")} α, ${await B("beta")} β`);
      const gl = (await page.evaluate(() => document.getElementById("nk-bilanz").innerText)).replace(/\s+/g, " ");
      const [zm, am, artm] = REIHE[s - 1], [zt, at] = REIHE[s];
      pruefe(gl.includes(`oben: ${am} = ${at} + ${artm === "α" ? 4 : 0}`) && gl.includes(`unten: ${zm} = ${zt} + ${artm === "α" ? "2" : "(−1)"}`), `${wo}: die Gleichung steht nicht als Erhaltung da — „${gl.slice(0, 160)}“`);
    }
  }
  const bsp = await kasten(page, "sec-nuklidkarte");
  pruefe(bsp.includes("226 = 222 + 4") && bsp.includes("88 = 86 + 2") && bsp.includes("14 = 14 + 0") && bsp.includes("6 = 7 + (−1)") && ART["88/226"] === "α" && ART["6/14"] === "β", "Nuklidkarte: das Beispiel rechnet falsch");
}

// ════════════════ 6. Halbwertszeit ════════════════

async function halbwertszeit(page) {
  const T = { iod: [8, "d"], radon: [3.8, "d"], caesium: [30, "a"], kohlenstoff: [5730, "a"] };
  // Über alle Versuche zusammen: Von allen Kernen, die eine Halbwertszeit erleben, überlebt sie im Mittel die Hälfte. Je Schritt
  // allein wäre eine Überlebensrate von 60 % bei 400 Kernen noch im Rahmen der Schwankung — zusammen nicht mehr.
  let versuche = 0, ueberlebt = 0;
  for (const nrw of [1, 3, 5]) {
    const reihe = {};
    let vorher = null;
    for (const nu of ["iod", "kohlenstoff"]) {
      await waehle(page, "hw-nuklid", nu);
      const nr = await setzeRegler(page, "hw-nr", nrw), zaehl = [];
      for (let kw = 0; kw <= 8; kw++) {
        const k = await setzeRegler(page, "hw-k", kw), wo = `Halbwertszeit ${nu}, Versuch ${nr}, k = ${k}`;
        const c = await kreise(page, "#hw-mount");
        const da = c.filter((x) => x.rolle === "kern"), weg = c.filter((x) => x.rolle === "zerfallen");
        pruefe(da.length + weg.length === 400, `${wo}: ${da.length + weg.length} Kerne statt 400`);
        // Wer einmal zerfallen ist, bleibt zerfallen: Die Lage der vorhandenen Kerne ist eine Teilmenge der vorigen.
        const lage = new Set(da.map((x) => `${x.x}|${x.y}`));
        if (vorher && k > 0) pruefe([...lage].every((p) => vorher.has(p)), `${wo}: ein schon zerfallener Kern ist wieder da`);
        vorher = lage;
        zaehl.push(da.length);
        const B = (r) => rolle(page, "#hw-bilanz", r);
        pruefe(z(await B("gezaehlt")) === da.length && z(await B("zerfallen")) === 400 - da.length && trifft(await B("erwartet"), 400 / 2 ** k, 2) && trifft(await B("t"), k * T[nu][0], 1), `${wo}: die Bilanz stimmt nicht`);
        const d = await lies(page, '#hw-mount g[data-diagramm="zerfall"]'), w = welt(d);
        const erw = pkt(d, w, "erwartet").sort((a, b) => a[0] - b[0]), gez = pkt(d, w, "gezaehlt").sort((a, b) => a[0] - b[0]);
        pruefe(erw.length === 9 && erw.every(([x, y], j) => nahe(x, j, 1e-6) && nahe(y, 400 / 2 ** j, 0.05)), `${wo}: die erwarteten Punkte liegen nicht bei 400 · (½)^j`);
        pruefe(gez.length === k + 1 && gez.every(([x, y], j) => nahe(x, j, 1e-6) && nahe(y, zaehl[j], 0.05)), `${wo}: die gezählten Punkte stimmen nicht mit den Kernen überein`);
      }
      vorher = null;
      pruefe(zaehl[0] === 400 && zaehl.every((x, j) => j === 0 || x <= zaehl[j - 1]), `Halbwertszeit ${nu}, Versuch ${nrw}: die Zahl der Kerne nimmt nicht ab`);
      for (let j = 1; j <= 8; j++) pruefe(binomOk(zaehl[j], zaehl[j - 1], 0.5), `Halbwertszeit ${nu}, Versuch ${nrw}: von ${zaehl[j - 1]} Kernen bleiben ${zaehl[j]} — keine Halbierung im Mittel`);
      if (nu === "iod") for (let j = 1; j <= 8; j++) { versuche += zaehl[j - 1]; ueberlebt += zaehl[j]; }
      reihe[nu] = zaehl.join();
    }
    pruefe(reihe.iod === reihe.kohlenstoff, `Halbwertszeit, Versuch ${nrw}: ein anderes Nuklid ändert die Münzwürfe — es sollte nur die Zeitachse ändern`);
  }
  pruefe(binomOk(ueberlebt, versuche, 0.5, 4), `Halbwertszeit: über alle Versuche überleben ${ueberlebt} von ${versuche} Kernen eine Halbwertszeit — nicht die Hälfte`);
  const bsp = await kasten(page, "sec-halbwertszeit");
  pruefe(bsp.includes("2 · 5730 a = 11.460 a") && bsp.includes("¼ = (½)²") && 2 * 5730 === 11460, "Halbwertszeit: das Beispiel rechnet falsch");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 6, {
    "quiz-streuversuch": (o) => /fast leer/.test(o) && /winzigen Kern/.test(o),
    "quiz-atomkern": (o) => o === `${ELEMENT[6][1]}-${6 + 8}`,
    "quiz-nachweis": (o) => nahe(z(o.match(/[\d.]+/)[0]), 1320 / 5 - 120 / 5, 1e-9),
    "quiz-strahlungsarten": (o) => o === "α-Strahlung",
    "quiz-nuklidkarte": (o) => /links/.test(o) && /oben/.test(o) && /^Ein Feld/.test(o),
    "quiz-halbwertszeit": (o) => o === String(1000 / 2 ** (24 / 8)),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 19/200 (n ≈ 19), E2 191/200 (n ≈ 2145), M1 131/200 (n ≈ 218), M2 19/200 (n ≈ 19), S1 12/200 (n ≈ 12), S2 10/200 (n ≈ 10),
// K1 148/200 (n ≈ 313), K2 7/200 (n ≈ 7). Wenige Fälle bei E1, M2, S2 und K2: Es sind echte Nuklide mit ihren echten Zerfällen.
const RUNDEN = 20;
const SCHRANKE = [7, 17, 14, 7, 5, 5, 15, 3];
const TOL = 0.0051;
const zehner = (s) => z(s.replace(/\s/g, ""));

async function aufgaben(page) {
  const auf = [
    ["E1 Neutronen im Kern", (f) => {
      const m = f.match(/Der Atomkern von (\S+)-(\d+) hat die Ordnungszahl (\d+)\. Wie viele Neutronen/);
      if (!m) return null;
      const A = Number(m[2]), Z = Number(m[3]);
      pruefe(ZVON[m[1]] === Z, `E1: ${m[1]} hat nicht die Ordnungszahl ${Z}`);
      return { richtig: A - Z, toleranz: 0.01, falsch: [[A + Z, "Addiert statt subtrahiert"], [A, "Das ist die Massenzahl"], [Z, "Das ist die Ordnungszahl"]] };
    }],
    ["E2 Nettozählrate", (f) => {
      const m = f.match(/in (\d+) min ([\d.]+) Impulse\. Die Nullrate beträgt (\d+) Impulse\/min/);
      if (!m) return null;
      const t = Number(m[1]), N = z(m[2]), R0 = Number(m[3]);
      return { richtig: r2(N / t - R0), toleranz: TOL, falsch: [[N / t, "Zählrate mit der Nullrate"], [N - R0, "Erst durch die Messzeit teilen"], [(N - R0) / t, "nicht von der Zahl der Impulse"], [N / t + R0, "abgezogen, nicht addiert"]] };
    }],
    ["M1 Restmenge", (f) => {
      const m = f.match(/enthält (\d+) mg (\S+) \(Halbwertszeit ([\d,]+) (d|a)\)\. .* nach ([\d,.]+) (d|a) noch nicht zerfallen/);
      if (!m) return null;
      const m0 = Number(m[1]), T = z(m[3]), t = z(m[5]), k = Math.round(t / T);
      pruefe(!!HWZ[m[2]] && HWZ[m[2]][0] === T && HWZ[m[2]][1] === m[4] && nahe(t / T, k, 1e-9), `M1: ${m[2]} hat nicht die Halbwertszeit ${T} ${m[4]}, oder ${t} ist kein ganzes Vielfaches`);
      return { richtig: r2(m0 / 2 ** k), toleranz: TOL, falsch: [[k === 2 ? NaN : m0 / (2 * k), "Durch 2 ·"], [m0 / 2, "Nur einmal halbiert"], [m0 - m0 / 2 ** k, "zerfallene Menge"]] };
    }],
    ["M2 Tochterkern", (f) => {
      const m = f.match(/^(\S+)-(\d+) \(Ordnungszahl (\d+)\) ist ein (α|β)-Strahler/);
      if (!m) return null;
      const A = Number(m[2]), Z = Number(m[3]), alpha = m[4] === "α";
      pruefe(ZVON[m[1]] === Z && ART[`${Z}/${A}`] === m[4], `M2: ${m[1]}-${A} ist kein ${m[4]}-Strahler mit Z = ${Z}`);
      return alpha
        ? { felder: [A - 4, Z - 2], toleranz: 0.01, falschFelder: [[0, A - 2, "trägt 4 Nukleonen davon"], [0, A, "bleibt die Massenzahl nicht gleich"], [0, A + 4, "Die Massenzahl sinkt"], [1, Z + 2, "Die Ladung des Kerns sinkt"], [1, Z - 4, "Es gehen 2, nicht 4"], [1, Z, "Z sinkt um 2"]] }
        : { felder: [A, Z + 1], toleranz: 0.01, falschFelder: [[0, A - 1, "Massenzahl 0"], [0, A + 1, "bleibt A gleich"], [1, Z - 1, "Umgekehrt"], [1, Z, "Z steigt um 1"]] };
    }],
    ["S1 Alter", (f) => {
      const m = f.match(/nur noch ([\d,]+) % .*\(Halbwertszeit ([\d.,]+) (a|d)\)/) || f.match(/\(Halbwertszeit ([\d.,]+) (a|d)\) hat nur noch ([\d,]+) %/) || f.match(/\(Halbwertszeit ([\d.,]+) (a|d)\) ist nur noch ([\d,]+) %/);
      if (!m) return null;
      const [p, T] = m[0].startsWith("nur") ? [z(m[1]), z(m[2])] : [z(m[3]), z(m[1])];
      const k = Math.log2(100 / p);
      pruefe(nahe(k, Math.round(k), 1e-9) && k >= 2, `S1: ${p} % sind keine ganze Zahl von Halbwertszeiten`);
      return { richtig: Math.round(k) * T, toleranz: 0.51, falsch: [[T * (100 / p), "das sind nicht"], [(T * (100 - p)) / 50, "Linear gerechnet"], [(Math.round(k) + 1) * T, "Einmal zu oft"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Zerfallsreihe", (f) => {
      const m = f.match(/^(\S+)-(\d+) \(Ordnungszahl (\d+)\) zerfällt über eine Reihe von α- und β-Zerfällen zu (\S+)-(\d+) \(Ordnungszahl (\d+)\)/);
      if (!m) return null;
      const am = Number(m[2]), zm = Number(m[3]), at = Number(m[5]), zt = Number(m[6]);
      pruefe(ZVON[m[1]] === zm && ZVON[m[4]] === zt && (am - at) % 4 === 0, `S2: ${m[1]} oder ${m[4]} passt nicht, oder der Unterschied der Massenzahlen ist kein Vielfaches von 4`);
      const na = (am - at) / 4, nb = zt - (zm - 2 * na);
      pruefe(nb >= 0, `S2: negative Zahl von β-Zerfällen`);
      return { felder: [na, nb], toleranz: 0.01, falschFelder: [[0, am - at, "senkt die Massenzahl um 4"], [0, (am - at) / 2, "durch 4 teilen, nicht durch 2"], [1, zm - zt, "auch durch die α-Zerfälle"], [1, 2 * na + (zm - zt), "Vorzeichen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S2: keine Probe — „${frage}“`) };
    }],
    ["K1 Zählrate später", (f) => {
      const m = f.match(/Präparat (\S+) \(Halbwertszeit ([\d,]+) (d|a)\) zeigt das Zählrohr ([\d.]+) Impulse\/min, die Nullrate beträgt (\d+) Impulse\/min\. .* nach ([\d,.]+) (d|a)\?/);
      if (!m) return null;
      const T = z(m[2]), R = z(m[4]), R0 = Number(m[5]), t = z(m[6]), k = Math.round(t / T);
      pruefe(!!HWZ[m[1]] && HWZ[m[1]][0] === T && nahe(t / T, k, 1e-9), `K1: ${m[1]} hat nicht die Halbwertszeit ${T}`);
      return { richtig: r2((R - R0) / 2 ** k + R0), toleranz: TOL, falsch: [[R / 2 ** k, "Die Nullrate halbiert sich nicht"], [(R - R0) / 2 ** k, "Das ist nur die Nettozählrate"], [k === 2 ? NaN : (R - R0) / (2 * k) + R0, "Durch 2 ·"]] };
    }],
    ["K2 Zwei Zerfälle", (f) => {
      const m = f.match(/^(\S+)-(\d+) \(Ordnungszahl (\d+)\) zerfällt erst durch einen (α|β)-Zerfall, dann durch einen (α|β)-Zerfall/);
      if (!m) return null;
      const A = Number(m[2]), Z = Number(m[3]), N = A - Z;
      pruefe(ZVON[m[1]] === Z && ART[`${Z}/${A}`] === m[4] && m[4] !== m[5], `K2: ${m[1]}-${A} zerfällt nicht zuerst durch ${m[4]}`);
      const zw = m[4] === "α" ? [Z - 2, A - 4] : [Z + 1, A];
      pruefe(ART[`${zw[0]}/${zw[1]}`] === m[5], `K2: der Zwischenkern ${zw[1]}/${zw[0]} ist kein ${m[5]}-Strahler`);
      return { felder: [Z - 1, N - 3], toleranz: 0.01, falschFelder: [[0, Z - 2, "Der β-Zerfall fehlt"], [0, Z + 1, "Der α-Zerfall fehlt"], [0, Z - 3, "es sinkt nicht"], [1, N - 2, "Der β-Zerfall fehlt"], [1, N - 4, "nicht 4"], [1, N - 1, "Der α-Zerfall fehlt"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-streuversuch", "sec-atomkern", "sec-nachweis", "sec-strahlungsarten", "sec-nuklidkarte", "sec-halbwertszeit"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 6, brot: "1. Atome und ihre Strahlung",
    klasse: 9, einheit: "atombau-und-strahlung", einheitKarte: "1. Atombau und ionisierende Strahlung", praefix: "as",
    karten: [["physik/klasse-9/atombau-und-strahlung/index.html", "atome-und-strahlung.html", "1. Atome und ihre Strahlung"]],
    formeln: ["A = Z + N", "Nettozählrate = Zählrate − Nullrate", "Anzahl = Anfangsanzahl · (½)k", "Kern-Hülle-Modell und Streuversuch", "Zerfallsgleichungen und Nuklidkarte", "Halbwertszeit", "Strahlungsarten"],
    groessen: [
      ["rA", /Der Atomradius rA ist der Radius des ganzen Atoms/],
      ["rK", /der Kernradius rK der des Kerns/],
      ["Z", /Ordnungszahl Z/],
      ["N", /Neutronenzahl N/],
      ["A", /Massenzahl A/],
      ["d", /in d für Tag/],
      ["a", /in a für Jahr/],
      ["Impulse/min", /Einheit Impulse\/min/],
      ["T", /Halbwertszeit T/],
      ["k", /k ist die Zahl der vergangenen Halbwertszeiten/],
      ["Bq", /Becquerel \(1 Bq/],
    ],
  });
  // Kein Vorgriff auf Thema 2 und auf Klasse 10: keine Dosis, keine Kernspaltung, keine Exponentialfunktion.
  const text = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelector("#sec-vernetzung").remove(); k.querySelector("#sec-formelsammlung").remove(); return k.innerText; });
  const m = text.match(/Sievert|Dosis|Kernspaltung|Kernfusion|Kettenreaktion|Massendefekt|Exponentialfunktion|\be\^|\blog/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor — auf Thema 2 oder die Mathematik der Klasse 10`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["streuversuch", streuversuch], ["atomkern", atomkern], ["nachweis", nachweis], ["strahlungsarten", strahlungsarten],
  ["nuklidkarte", nuklidkarte], ["halbwertszeit", halbwertszeit], ["quizze", quizze], ["aufgaben", aufgaben],
], ".as-kurve, .as-achse, .as-pfeil, .as-bahn, .as-impuls, .as-strahl, .as-seil", async (page) => {
  // Im Dunkeln auch die Farben, die erst bei bestimmten Stellungen erscheinen: ein instabiles Ion (Rot, Violett), Pfeile in der
  // Nuklidkarte, abgelenkte Bahnen.
  await setzeRegler(page, "ak-z", 6); await setzeRegler(page, "ak-n", 8); await setzeRegler(page, "ak-e", 5);
  await setzeRegler(page, "nk-schritt", 5);
  await setzeRegler(page, "sv-k", 0);
});
