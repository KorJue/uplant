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
//   7. DOSIS: D = E : m in mGy, H = w_R · D mit w_R = 20 (α), 1 (β, γ); Säulen aus dem Bild, Achse in Stufen, dichte Spur
//      der α-Teilchen in der Zelle.
//   8. SCHÄDEN: die Dosisleiter (jede Zehnerpotenz gleich weit) aus dem Bild zurückgelesen, die Marke auf jeder Stufe,
//      Beispiele und Frühschäden an ihren Werten, Risiko 5 % je Sv, Frühschäden ab 500 mSv.
//   9. STRAHLENSCHUTZ: Dosisleistung 40 µSv/h · (1 m : d)² · (½)^Bleiplatten, Dosis über die Zeit, Kurven und Punkt; die
//      Bleiplatte halbiert dieselbe γ-Strahlung wie in Abschnitt 4.
//  10. RADIOKARBON: die Kurve aus dem Bild zurückgelesen (halbiert sich je 5730 a), Punkte bei ganzen Halbwertszeiten, der
//      gemessene Anteil jedes Funds aus seinem veröffentlichten C-14-Alter nachgerechnet, „älter/jünger/passt“ an jeder
//      Stellung, Grenzen der Halbwertszeiten, Alter nach der Kalibrierung als Jahreszahlen.
//  11. MEDIZIN: Strahlen gleichmäßig verteilt, keine zwei gegenüber, alle durch den Tumor; Dosis je Sitzung, je Strahl und auf
//      dem Weg; Tabelle gegen die Dosisleiter; der Rechercheauftrag mit Leitfrage, Stichwörtern und Stellen je Thema.
//   Dazu die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, weltY, pfad, pkt, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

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

const innerText = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ""; }, sel);
// Eine Regler- oder Auswahlstellung, die die Prüfung braucht, muss sich auch einstellen lassen.
async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
// Rechtecke mit allen data-Attributen (lies() kennt nur einige).
const rechtecke = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} rect[data-rolle]`)].map((e) => ({
  ...e.dataset, x: Number(e.getAttribute("x")), y: Number(e.getAttribute("y")), b: Number(e.getAttribute("width")), h: Number(e.getAttribute("height")) })), sel);

// ════════════════ 7. Energiedosis und Äquivalenzdosis ════════════════

const MASSEN_DQ = [10, 20, 25, 40, 50, 80, 100];
const WR = { alpha: 20, beta: 1, gamma: 1 };
async function dosis(page) {
  for (const Ew of [1, 20, 37, 100]) for (let mi = 0; mi < MASSEN_DQ.length; mi++) {
    const E = await stelle(page, "dq-e", Ew), m = MASSEN_DQ[await stelle(page, "dq-m", mi)], wo = `Dosis E = ${E} mJ, m = ${m} kg`;
    const D = E / m;
    pruefe(z(await innerText(page, "#dq-m-anzeige")) === m || (await innerText(page, "#dq-m-anzeige")) === `${m} kg`, `${wo}: die Anzeige nennt nicht ${m} kg`);
    const B = (r) => rolle(page, "#dq-bilanz", r);
    // Die Massenstufen lassen E : m auf höchstens vier Stellen aufgehen — die Bilanz zeigt genaue Werte.
    pruefe(nahe(z(await B("d")), D, 1e-9) && nahe(z(await B("h-alpha")), 20 * D, 1e-9) && nahe(z(await B("h-beta")), D, 1e-9), `${wo}: die Bilanz nennt D = ${await B("d")}, H = ${await B("h-alpha")} und ${await B("h-beta")} statt ${D}, ${20 * D} und ${D}`);
    const s = await lies(page, '#dq-mount g[data-diagramm="dosis"]'), w = weltY(s);
    const R = await rechtecke(page, '#dq-mount g[data-diagramm="dosis"]');
    // Die Bildpunkte stehen auf zwei Stellen: 0,02 Bildpunkte Spiel von 120 für die ganze Achse.
    const ymax = Math.max(...s.gitter.map((g) => g.wert)), tol = (ymax / 120) * 0.02;
    for (const art of Object.keys(WR)) {
      const ed = R.find((r) => r.rolle === "energiedosis" && r.art === art), aq = R.find((r) => r.rolle === "aequivalenzdosis" && r.art === art);
      pruefe(!!ed && !!aq && nahe(w.Y(ed.y), D, tol) && nahe(w.Y(ed.y + ed.h), 0, tol) && nahe(w.Y(aq.y), WR[art] * D, tol) && nahe(w.Y(aq.y + aq.h), 0, tol),
        `${wo}: die Säulen für ${art} zeigen nicht D = ${D} und H = ${WR[art] * D}`);
    }
    // Die Achse reicht bis zur nächsten Stufe 1, 2, 5 · 10^k über der α-Säule — nicht weiter.
    const max = Math.max(...s.gitter.map((g) => g.wert)), stufen = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];
    pruefe(max === stufen.find((x) => x >= 20 * D - 1e-9), `${wo}: die Achse reicht bis ${max} statt bis zur Stufe über ${20 * D}`);
  }
  // Die Spur: α ionisiert dicht und endet in der Zelle, β und γ treffen in der Zelle nur wenig.
  const sp = await page.evaluate(() => {
    const ion = (a) => [...document.querySelectorAll(`#dq-mount circle[data-rolle="ion"][data-art="${a}"]`)].map((c) => [Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))]);
    const zelle = (a) => { const c = document.querySelector(`#dq-mount circle[data-rolle="zelle"][data-art="${a}"]`); return [Number(c.getAttribute("cx")), Number(c.getAttribute("cy")), Number(c.getAttribute("r"))]; };
    const spurEnde = (a) => { const d = document.querySelector(`#dq-mount path[data-rolle="spur"][data-art="${a}"]`).getAttribute("d").match(/-?\d+(\.\d+)?/g).map(Number); return d.slice(-2); };
    return Object.fromEntries(["alpha", "beta", "gamma"].map((a) => [a, { ion: ion(a), zelle: zelle(a), ende: spurEnde(a) }]));
  });
  const drin = ([x, y], [cx, cy, r]) => Math.hypot(x - cx, y - cy) < r;
  pruefe(sp.alpha.ion.length >= 3 * sp.beta.ion.length && sp.beta.ion.length === sp.gamma.ion.length && sp.alpha.ion.every((p) => drin(p, sp.alpha.zelle)), "Dosis: die α-Spur ionisiert nicht dichter als β und γ oder liegt nicht in der Zelle");
  pruefe(drin(sp.alpha.ende, sp.alpha.zelle) && !drin(sp.beta.ende, sp.beta.zelle) && !drin(sp.gamma.ende, sp.gamma.zelle), "Dosis: die α-Spur endet nicht in der Zelle, oder β und γ enden darin");
  const bsp = await kasten(page, "sec-dosis");
  pruefe(bsp.includes("0,16 J : 80 kg = 0,002 Gy = 2 mGy") && nahe(0.16 / 80, 0.002, 1e-12) && bsp.includes("H = 20 · 2 mGy = 40 mSv") && bsp.includes("(2,1 mSv)"), "Dosis: das Beispiel rechnet falsch");
}

// ════════════════ 8. Früh- und Spätschäden ════════════════

// Eigene Werte: Schwelle der Frühschäden (Blutbild ab 0,5 Sv, Strahlenkrankheit ab 1 Sv, Hälfte stirbt ohne Behandlung bei
// etwa 4 Sv), Risiko 5 % je Sv, Beispiele der Leiter (Bundesamt für Strahlenschutz).
const STUFEN = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
const FRUEH = [[500, "Blutbild verändert"], [1000, "Strahlenkrankheit"], [4000, "Lebensgefahr"]];
const BEISPIELE = { 0.02: "Röntgenbild der Lunge", 0.1: "New York", 2.1: "natürliche Strahlung", 10: "CT des Bauchs", 20: "Grenzwert im Beruf" };
async function schaeden(page) {
  for (let i = 0; i < STUFEN.length; i++) {
    const h = STUFEN[await stelle(page, "sd-h", i)], wo = `Schäden H = ${h} mSv`;
    const s = await lies(page, '#sd-mount g[data-diagramm="leiter"]');
    // Die Leiter zurücklesen: Die Marken der Zehnerpotenzen liegen gleich weit auseinander, dazwischen 2 und 5 an ihrer Stelle.
    const g = s.gitter.filter((x) => nahe(Math.log10(x.wert), Math.round(Math.log10(x.wert)), 1e-9)).sort((a, b) => a.wert - b.wert);
    const schritt = (g[0].y - g[g.length - 1].y) / (Math.log10(g[g.length - 1].wert) - Math.log10(g[0].wert));
    const Hwert = (py) => 10 ** (Math.log10(g[0].wert) + (g[0].y - py) / schritt);
    pruefe(g.length === 7 && g.every((x, j) => j === 0 || nahe(g[j - 1].y - x.y, schritt, 0.05)), `${wo}: die Zehnerpotenzen der Leiter liegen nicht gleich weit auseinander`);
    pruefe(s.gitter.every((x) => nahe(Hwert(x.y) / x.wert, 1, 0.003)), `${wo}: die Zwischenmarken 2 und 5 liegen nicht an ihrem Wert`);
    const mk = s.linien.find((l) => l.rolle === "jetzt");
    pruefe(!!mk && nahe(Hwert(mk.y1) / h, 1, 0.003), `${wo}: die Marke steht bei ${mk ? Hwert(mk.y1).toPrecision(4) : "—"} mSv`);
    if (i === 0) {
      for (const p of s.pfade.filter((x) => x.rolle === "beispiel")) {
        const wert = Hwert(p.z[1]), name = Object.entries(BEISPIELE).find(([v]) => nahe(Number(v) / wert, 1, 0.003));
        pruefe(!!name, `${wo}: ein Beispiel der Leiter steht bei ${wert.toPrecision(3)} mSv, das keinem bekannten Wert entspricht`);
      }
      pruefe(s.pfade.filter((x) => x.rolle === "beispiel").length === Object.keys(BEISPIELE).length, `${wo}: nicht alle Beispiele auf der Leiter`);
      const R = await rechtecke(page, '#sd-mount g[data-diagramm="leiter"]');
      const fr = R.filter((r) => r.rolle === "frueh").sort((a, b) => Number(a.von) - Number(b.von));
      pruefe(fr.length === 3 && fr.every((r, j) => Number(r.von) === FRUEH[j][0] && nahe(Hwert(r.y + r.h) / FRUEH[j][0], 1, 0.003) && nahe(Hwert(r.y) / Number(r.bis), 1, 0.003)), `${wo}: die Frühschäden stehen nicht ab 500, 1000 und 4000 mSv`);
      const keine = R.find((r) => r.rolle === "keine"), spaet = R.filter((r) => r.rolle === "spaet");
      pruefe(!!keine && nahe(Hwert(keine.y) / 500, 1, 0.003) && nahe(Hwert(keine.y + keine.h) / 0.01, 1, 0.003), `${wo}: „keine Frühschäden“ reicht nicht von 0,01 bis 500 mSv`);
      pruefe(spaet.length === 6 && nahe(Hwert(Math.min(...spaet.map((r) => r.y))) / 10000, 1, 0.003) && nahe(Hwert(Math.max(...spaet.map((r) => r.y + r.h))) / 0.01, 1, 0.003), `${wo}: die Spätschäden reichen nicht über die ganze Leiter`);
      const deckung = await page.evaluate(() => [...document.querySelectorAll('#sd-mount rect[data-rolle="spaet"]')].map((r) => Number(r.getAttribute("fill-opacity"))));
      pruefe(deckung.every((x, j) => j === 0 || x > deckung[j - 1]), "Schäden: die Spätschäden werden nach oben nicht kräftiger, obwohl sie wahrscheinlicher werden");
    }
    const B = (r) => rolle(page, "#sd-bilanz", r);
    pruefe(trifft(await B("risiko"), (5 * h) / 1000, 5) && trifft(await B("faelle"), 1e6 * 0.05 * (h / 1000), 1), `${wo}: das Risiko ${await B("risiko")} % oder die ${await B("faelle")} Fälle stimmen nicht`);
    const soll = h < 500 ? "keine" : [...FRUEH].reverse().find(([a]) => h >= a)[1];
    pruefe((await B("frueh")) === soll, `${wo}: Frühschäden „${await B("frueh")}“ statt „${soll}“`);
    const q = h / 2.1, bil = await innerText(page, "#sd-bilanz");
    pruefe(h >= 2.1 ? trifft(await B("fach"), q, 1) && (/etwa das/.test(bil) === !nahe(q * 10, Math.round(q * 10), 1e-6)) : trifft(await B("prozent-natur"), 100 * q, 2), `${wo}: der Vergleich mit 2,1 mSv stimmt nicht — „${bil.split("\n")[0]}“`);
    const t = await innerText(page, "#sd-text");
    pruefe(h < 500 ? /keine Frühschäden/.test(t) : !/keine Frühschäden/.test(t), `${wo}: der Text sagt etwas anderes über Frühschäden als die Leiter — „${t}“`);
  }
  const bsp = await kasten(page, "sec-schaeden");
  pruefe(bsp.includes("10 mSv = 0,01 Sv") && bsp.includes("5 % · 0,01 = 0,05 %") && bsp.includes("10.000 · 0,05 % = 5") && nahe(10000 * 0.0005, 5, 1e-9), "Schäden: das Beispiel rechnet falsch");
  const acht = await kasten(page, "sec-schaeden", "achtung-box");
  pruefe(/mehr als zehntausendmal/.test(acht) && 500 / 0.02 > 10000, "Schäden: der Vergleich Röntgenbild und Schwelle stimmt nicht");
}

// ════════════════ 9. Strahlenschutz ════════════════

async function strahlenschutz(page) {
  for (const [dw, tw, bw] of [[1, 30, 0], [2, 30, 1], [0.5, 5, 0], [4, 120, 4], [3, 45, 2], [1.5, 60, 3]]) {
    const d = await stelle(page, "ss-d", dw), t = await stelle(page, "ss-t", tw), b = await stelle(page, "ss-blei", bw), wo = `Strahlenschutz d = ${d} m, ${t} min, ${b} Platten`;
    const ohne = 40 / (d * d), dl = ohne / 2 ** b, dosis = (dl * t) / 60;
    const B = (r) => rolle(page, "#ss-bilanz", r);
    pruefe(trifft(await B("ohne"), ohne, 2) && (b === 0 || trifft(await B("dl"), dl, 2)) && trifft(await B("dosis"), dosis, 2) && trifft(await B("anteil"), (100 * dosis) / 2100, 2), `${wo}: die Bilanz stimmt nicht`);
    const D = await lies(page, '#ss-mount g[data-diagramm="dosisleistung"]'), w = welt(D);
    const k0 = pfad(D, w, "ohne-blei"), k1 = pfad(D, w, "mit-blei");
    // Verglichen wird im Wert, nicht im Produkt y · d²: Sonst wüchse das Runden der Bildpunkte mit d² · 2^Platten mit.
    pruefe(k0.length > 100 && k0.every(([x, y]) => nahe(y, 40 / (x * x), 0.06)), `${wo}: die blasse Kurve ist nicht 40 µSv/h · (1 m : d)²`);
    pruefe(b === 0 ? k1.length === 0 : k1.length > 100 && k1.every(([x, y]) => nahe(y, 40 / (x * x) / 2 ** b, 0.06)), `${wo}: die Kurve mit Blei fehlt oder ist nicht um (½)^${b} kleiner`);
    const [p] = pkt(D, w, "jetzt");
    pruefe(!!p && nahe(p[0], d, 0.01) && nahe(p[1], dl, 0.2), `${wo}: der Punkt steht nicht bei (${d} | ${dl.toFixed(2)})`);
    const s = await lies(page, "#ss-mount");
    const ab = s.linien.find((l) => l.rolle === "abstand"), mensch = s.punkte.find((x) => x.rolle === "person"), quelle = s.punkte.find((x) => x.rolle === "praeparat");
    pruefe(!!ab && !!mensch && !!quelle && nahe((mensch.x - quelle.x) / d, 110, 0.05) && nahe(ab.x2 - ab.x1, d * 110, 0.05), `${wo}: die Person steht nicht maßstäblich ${d} m vom Präparat`);
    pruefe(s.rects.filter((r) => r.rolle === "bleiplatte").length === b, `${wo}: nicht ${b} Bleiplatten gezeichnet`);
  }
  // Der Text sagt, die Bleiplatte halbiere γ-Strahlung „wie in Abschnitt 4“: Dort bleiben hinter 1 cm Blei 50 %, hier hinter
  // einer Platte die Hälfte der Dosisleistung.
  await waehle(page, "ab-art", "gamma"); await waehle(page, "ab-absorber", "3");
  await stelle(page, "ss-d", 1); await stelle(page, "ss-blei", 1);
  const einePlatte = z(await rolle(page, "#ss-bilanz", "dl")) / z(await rolle(page, "#ss-bilanz", "ohne"));
  pruefe(nahe(z(await rolle(page, "#ab-bilanz", "anteil")) / 100, einePlatte, 1e-9) && /1 cm Blei/.test(await innerText(page, "#ab-bilanz")), `Strahlenschutz: eine Bleiplatte lässt ${einePlatte} durch, 1 cm Blei in Abschnitt 4 ${await rolle(page, "#ab-bilanz", "anteil")} %`);
  const bsp = await kasten(page, "sec-strahlenschutz");
  pruefe(bsp.includes("40 µSv/h : 4 = 10 µSv/h") && bsp.includes("10 µSv/h · 0,5 h = 5 µSv") && bsp.includes("5 : 2100 ≈ 0,24 %") && nahe(5 / 2100 * 100, 0.238, 0.001), "Strahlenschutz: das Beispiel rechnet falsch");
}

// ════════════════ 10. Radiokarbonmethode ════════════════

// Veröffentlichte C-14-Alter in Jahren vor 1950 (BP). Sie rechnen nach Vereinbarung mit der Lebensdauer 8033 a (alte
// Halbwertszeit 5568 a); daraus folgt der gemessene Anteil. „jahre“: Alter nach der Kalibrierung, gerechnet für 2026.
const FUNDE = {
  oetzi: { bp: 4550, st: 0, t0: 0, t1: 12000, jahre: [2026 + 3100, 2026 + 3370], text: ["5100", "5400"] },
  leinen: { bp: 689, st: 0, t0: 0, t1: 6000, jahre: null, text: ["1260", "1390"] },
  holzkohle: { bp: 32000, st: 1, t0: 20000, t1: 50000, jahre: [33500, 37000], text: ["33.500", "37.000"] },
  steinkohle: { bp: null, st: 1, t0: 20000, t1: 50000, jahre: null, text: [] },
};
const T14 = 5730, rest = (t) => 100 * Math.pow(2, -t / T14);

async function radiokarbon(page) {
  for (const [wer, F] of Object.entries(FUNDE)) {
    await stelle(page, "rk-t", 60);
    await waehle(page, "rk-fund", wer);
    const start = await page.evaluate(() => Number(document.getElementById("rk-t").value));
    pruefe(start === 0 || wer === "oetzi", `Radiokarbon ${wer}: nach der Wahl eines neuen Funds steht der Regler nicht am Anfang`);
    const soll = F.bp === null ? 0 : 100 * Math.exp(-F.bp / 8033), genannt = Number(soll.toFixed(F.st));
    const passend = [];
    for (let i = 0; i <= 120; i += wer === "steinkohle" ? 20 : 1) {
      // Jede Stellung für den Vergleich, das Bild nur an jeder zehnten: Gelesen wird es jedes Mal ganz.
      await stelle(page, "rk-t", i);
      const t = F.t0 + (i * (F.t1 - F.t0)) / 120, p = rest(t), wo = `Radiokarbon ${wer}, t = ${t} a`;
      const text = await innerText(page, "#rk-text"), B = (r) => rolle(page, "#rk-bilanz", r);
      if (F.bp !== null) {
        const passt = Math.abs(p - genannt) <= 0.5 * 10 ** -F.st;
        if (passt) passend.push(t);
        pruefe(passt ? /^Passt: /.test(text) && F.text.every((x) => text.includes(x)) : p > genannt ? /ist älter\.$/.test(text) : /ist jünger\.$/.test(text), `${wo}: ${p.toFixed(2)} % gegen ${genannt} % — „${text}“`);
      } else pruefe(/älter als 50\.000 Jahre/.test(text), `${wo}: der Text nennt nicht die Grenze der Methode`);
      if (i % 10 !== 0 && !passend.includes(t)) continue;
      const k = Math.floor(t / T14);
      pruefe(trifft(await B("t"), t, 0) && trifft(await B("p"), p, 1) && trifft(await B("unten"), k * T14, 0) && trifft(await B("oben"), (k + 1) * T14, 0), `${wo}: die Bilanz stimmt nicht`);
      if (F.bp !== null) pruefe(trifft(await B("gemessen"), genannt, 1), `${wo}: gemessen sind ${soll.toFixed(2)} %, genannt ist ${await B("gemessen")}`);
      const D = await lies(page, '#rk-mount g[data-diagramm="radiokarbon"]'), w = welt(D);
      const kurve = pfad(D, w, "anteil"), ymax = F.t0 > 0 ? 10 : 100;
      pruefe(kurve.length > 150 && nahe(kurve[0][0], F.t0, 15) && nahe(kurve[kurve.length - 1][0], F.t1, 15) && kurve.every(([x, y]) => nahe(y, rest(x), ymax * 0.004)), `${wo}: die Kurve halbiert sich nicht alle 5730 a`);
      const hw = pkt(D, w, "halbwertszeit"), erwartet = Array.from({ length: 9 }, (_, j) => j).filter((j) => j * T14 >= F.t0 && j * T14 <= F.t1);
      pruefe(hw.length === erwartet.length && hw.every(([x, y], j) => nahe(x, erwartet[j] * T14, 30) && nahe(y, 100 / 2 ** erwartet[j], ymax * 0.004)), `${wo}: die Punkte der Halbwertszeiten stehen falsch`);
      const [jetzt] = pkt(D, w, "jetzt"), linie = pfad(D, w, "gemessen");
      pruefe(!!jetzt && nahe(jetzt[0], t, 30) && nahe(jetzt[1], p, ymax * 0.004), `${wo}: der Punkt sitzt nicht auf der Kurve`);
      pruefe(F.bp === null ? linie.length === 0 : linie.length === 2 && linie.every(([, y]) => nahe(y, genannt, ymax * 0.004)), `${wo}: die Linie „gemessen“ steht nicht bei ${genannt} %`);
    }
    if (F.bp !== null) pruefe(passend.length >= 1 && passend.length <= 3, `Radiokarbon ${wer}: ${passend.length} Reglerstellungen passen — das Alter muss sich finden lassen, aber nicht überall`);
    if (F.jahre) pruefe(F.jahre.every((j, i) => nahe(j, z(F.text[i]), 60)), `Radiokarbon ${wer}: das kalibrierte Alter ist nicht ${F.text.join(" bis ")}`);
    const wahlText = await page.evaluate((v) => document.querySelector(`#rk-fund option[value="${v}"]`).textContent, wer);
    pruefe(F.bp === null ? /nichts messbar/.test(wahlText) : wahlText.includes(`(${String(genannt).replace(".", ",")} %)`), `Radiokarbon ${wer}: die Auswahl nennt einen anderen Anteil — „${wahlText}“`);
  }
  const bsp = await kasten(page, "sec-radiokarbon");
  pruefe(bsp.includes("34 : 5 = 6,8") && bsp.includes("6,8 : 13,6 = 0,5 = 50 %") && nahe(34 / 5 / 13.6, 0.5, 1e-9), "Radiokarbon: das Beispiel rechnet falsch");
  const alles = await innerText(page, "#sec-radiokarbon");
  pruefe(alles.includes("nur noch etwa 0,2 %") && nahe(rest(50000), 0.236, 0.001) && /fast neun Halbwertszeiten/.test(alles) && nahe(50000 / T14, 8.73, 0.01), "Radiokarbon: der Rest nach 50.000 Jahren stimmt nicht");
  pruefe(alles.includes("aus den gerechneten 4700 Jahren bei Ötzi etwa 5100 bis 5400 Jahre") && nahe(T14 * Math.log2(1 / Math.exp(-4550 / 8033)), 4700, 50), "Radiokarbon: der Hinweis zur Kalibrierung nennt ein anderes Alter");
}

// ════════════════ 11. Strahlung in der Medizin ════════════════

async function medizin(page) {
  const S = [1, 10, 20, 30];
  for (const [nw, sw] of [[1, 0], [1, 3], [3, 0], [3, 2], [5, 1], [5, 3], [7, 2], [9, 0], [9, 3]]) {
    const n = await stelle(page, "mz-n", nw), s = S[await stelle(page, "mz-s", sw)], wo = `Medizin: ${n} Richtungen, ${s} Sitzungen`;
    const B = (r) => rolle(page, "#mz-bilanz", r);
    pruefe(trifft(await B("sitzung"), 60 / s, 2) && trifft(await B("strahl"), 60 / s / n, 2) && trifft(await B("gesund"), 60 / n, 1), `${wo}: die Bilanz stimmt nicht`);
    const bild = await page.evaluate(() => {
      const zahl = (e, a) => Number(e.getAttribute(a)), q = (r) => [...document.querySelectorAll(`#mz-mount [data-rolle="${r}"]`)];
      const linie = (l) => ({ x1: zahl(l, "x1"), y1: zahl(l, "y1"), x2: zahl(l, "x2"), y2: zahl(l, "y2"), b: zahl(l, "stroke-width") });
      const t = document.querySelector('#mz-mount circle[data-rolle="tumor"]'), k = q("koerper")[0];
      return { strahlen: q("strahl").map(linie), richtungen: q("richtung").map(linie), tumor: { x: zahl(t, "cx"), y: zahl(t, "cy"), r: zahl(t, "r") }, koerper: { x: zahl(k, "cx"), y: zahl(k, "cy"), a: zahl(k, "rx"), b: zahl(k, "ry") } };
    });
    const T = bild.tumor, winkel = bild.strahlen.map((l) => (Math.atan2(l.y1 - T.y, l.x1 - T.x) * 180) / Math.PI).map((w) => (w + 360) % 360).sort((a, b) => a - b);
    pruefe(bild.strahlen.length === n && bild.richtungen.length === n && winkel.every((w, i) => nahe((winkel[(i + 1) % n] - w + 360) % 360 || 360, 360 / n, 0.2)), `${wo}: die Strahlen kommen nicht gleichmäßig aus ${n} Richtungen`);
    pruefe(winkel.every((w) => winkel.every((v) => Math.abs(((w - v + 360) % 360) - 180) > 1)), `${wo}: zwei Strahlen liegen sich gegenüber — das gesunde Gewebe bekäme dort die doppelte Dosis`);
    // Jeder Strahl läuft durch die Mitte des Tumors, ist so breit wie er und reicht auf beiden Seiten aus dem Körper heraus.
    pruefe(bild.strahlen.every((l) => {
      const L = Math.hypot(l.x2 - l.x1, l.y2 - l.y1), ab = Math.abs((l.x2 - l.x1) * (l.y1 - T.y) - (l.x1 - T.x) * (l.y2 - l.y1)) / L;
      const aussen = (x, y) => ((x - bild.koerper.x) / bild.koerper.a) ** 2 + ((y - bild.koerper.y) / bild.koerper.b) ** 2 > 1;
      return ab < 0.05 && nahe(l.b, 2 * T.r, 1e-6) && aussen(l.x1, l.y1) && aussen(l.x2, l.y2);
    }), `${wo}: ein Strahl verfehlt den Tumor, ist zu schmal oder endet im Körper`);
    pruefe(bild.richtungen.every((l) => Math.hypot(l.x2 - T.x, l.y2 - T.y) < Math.hypot(l.x1 - T.x, l.y1 - T.y)), `${wo}: ein Pfeil zeigt vom Tumor weg`);
    const saeule = await page.evaluate(() => {
      const g = [...document.querySelectorAll('#mz-mount g[data-diagramm="medizin"] line[data-wert]')].map((l) => [Number(l.dataset.wert), Number(l.getAttribute("y1"))]);
      const m = (g[0][1] - g[g.length - 1][1]) / (g[g.length - 1][0] - g[0][0]);
      return Object.fromEntries([...document.querySelectorAll('#mz-mount g[data-diagramm="medizin"] rect[data-rolle]')].map((r) => [r.dataset.rolle, Number(r.getAttribute("height")) / m]));
    });
    pruefe(nahe(saeule.tumor, 60, 0.1) && nahe(saeule.gesund, 60 / n, 0.1), `${wo}: die Säulen zeigen ${JSON.stringify(saeule)} statt 60 und ${(60 / n).toFixed(1)}`);
    const text = await innerText(page, "#mz-text");
    pruefe(n === 1 ? /genauso viel wie der Tumor selbst: 60 Gy/.test(text) : text.includes(`Alle ${n} Strahlen`) && (s === 1 ? /mehrere Sitzungen/.test(text) : text.includes(`In jeder der ${s} Sitzungen`)), `${wo}: der Text passt nicht — „${text}“`);
  }
  // Die Tabelle nennt dieselben Dosen wie die Dosisleiter in Abschnitt 8.
  const tab = await innerText(page, "#mz-tabelle"), leiterWert = (name) => Number(Object.keys(BEISPIELE).find((h) => BEISPIELE[h] === name));
  pruefe(tab.includes(`${String(leiterWert("Röntgenbild der Lunge")).replace(".", ",")} mSv (Lunge)`) && tab.includes(`${leiterWert("CT des Bauchs")} mSv (CT des Bauchs)`) && /Technetium-99m \(T = 6 h\)/.test(tab) && /60 Gy/.test(tab), "Medizin: die Tabelle nennt andere Dosen als die Dosisleiter");
  const bsp = await kasten(page, "sec-medizin");
  pruefe(bsp.includes("5 % · 0,004 = 0,02 %") && nahe(5 * 0.004, 0.02, 1e-12) && bsp.includes("2 von 10.000 Menschen") && nahe(10000 * 0.05 * 0.004, 2, 1e-9) && bsp.includes("(½)⁴ = 6,25 %") && nahe(100 / 2 ** (24 / 6), 6.25, 1e-9), "Medizin: das Beispiel rechnet falsch");
  // Rechercheauftrag: jedes Thema mit eigener Leitfrage, vier Stichwörtern, Stellen und Zahlen — und ohne Verweis nach außen.
  const themen = await page.evaluate(() => [...document.querySelectorAll("#ra-thema option")].map((o) => o.value)), fragen = new Set();
  for (const t of themen) {
    await waehle(page, "ra-thema", t);
    const k = await page.evaluate(() => { const e = document.getElementById("ra-karte"), r = (x) => e.querySelector(`[data-rolle="${x}"]`)?.textContent || ""; return { frage: r("frage"), stellen: r("stellen"), zahlen: r("zahlen"), worte: [...e.querySelectorAll(".as-stichwort")].map((w) => w.textContent), links: e.querySelectorAll("a").length }; });
    fragen.add(k.frage);
    pruefe(/\?$/.test(k.frage) && k.worte.length === 4 && new Set(k.worte).size === 4 && k.stellen.length > 20 && k.zahlen.length > 20 && k.links === 0, `Medizin: der Rechercheauftrag „${t}“ ist unvollständig — ${JSON.stringify(k)}`);
  }
  pruefe(themen.length === 5 && fragen.size === 5, `Medizin: ${themen.length} Themen mit ${fragen.size} verschiedenen Leitfragen`);
  const schritte = await page.evaluate(() => [...document.querySelectorAll("#sec-medizin .as-schritte > li > strong")].map((s) => s.textContent.replace(":", "")));
  pruefe(["Sammeln", "Quellen prüfen", "Einordnen", "Abwägen", "Urteilen und vorstellen"].every((s, i) => schritte[i] === s), `Medizin: die Schritte des Auftrags sind ${schritte.join(", ")}`);
  pruefe((await innerText(page, "#sec-medizin .as-schritte")).includes("natürlichen Jahresdosis von 2,1 mSv"), "Medizin: der Auftrag nennt nicht die natürliche Jahresdosis");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 11, {
    "quiz-streuversuch": (o) => /fast leer/.test(o) && /winzigen Kern/.test(o),
    "quiz-atomkern": (o) => o === `${ELEMENT[6][1]}-${6 + 8}`,
    "quiz-nachweis": (o) => nahe(z(o.match(/[\d.]+/)[0]), 1320 / 5 - 120 / 5, 1e-9),
    "quiz-strahlungsarten": (o) => o === "α-Strahlung",
    "quiz-nuklidkarte": (o) => /links/.test(o) && /oben/.test(o) && /^Ein Feld/.test(o),
    "quiz-halbwertszeit": (o) => o === String(1000 / 2 ** (24 / 8)),
    "quiz-dosis": (o) => o === `${20 * 1} mSv`,
    "quiz-schaeden": (o) => /keine Schwelle|eine Schwelle gibt es nicht/.test(o) && /Wahrscheinlichkeit/.test(o),
    "quiz-strahlenschutz": (o) => o === "Sie sinkt auf ein Neuntel",
    "quiz-radiokarbon": (o) => { const m = o.match(/^Zwischen ([\d.]+) und ([\d.]+) Jahre$/); return !!m && rest(z(m[1])) > 40 && rest(z(m[2])) < 40; },
    "quiz-medizin": (o) => { const m = o.match(/auch (\d+) Gy statt nur (\d+) Gy/); return !!m && Number(m[1]) === 60 && Number(m[2]) === 60 / 5; },
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 19/200 (n ≈ 19), E2 191/200 (n ≈ 2145), E3 131/200 (n ≈ 218), E4 78/200 (n ≈ 86), M1 131/200 (n ≈ 218), M2 19/200 (n ≈ 19),
// M3 31/200 (n ≈ 31), M4 176/200 (n ≈ 762), S1 12/200 (n ≈ 12), S2 10/200 (n ≈ 10), S3 49/200 (n ≈ 50), S4 51/200 (n ≈ 52),
// K1 148/200 (n ≈ 313), K2 7/200 (n ≈ 7), K3 77/200 (n ≈ 85), K4 116/200 (n ≈ 165).
// Wenige Fälle bei E1, M2, S2 und K2: Es sind echte Nuklide mit ihren echten Zerfällen.
const RUNDEN = 20;
const SCHRANKE = [7, 17, 14, 12, 14, 7, 8, 16, 5, 5, 10, 10, 15, 3, 12, 14];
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
    ["E3 Äquivalenzdosis", (f) => {
      const m = f.match(/Masse (\d+) kg nimmt durch (α|β|γ)-Strahlung die Energie (\d+) mJ auf/);
      if (!m) return null;
      const kg = Number(m[1]), w = m[2] === "α" ? 20 : 1, E = Number(m[3]), D = E / kg;
      return { richtig: r2(w * D), toleranz: TOL, falsch: [[w === 20 ? D : NaN, "Energiedosis D"], [w === 1 ? 20 * D : NaN, "nur für α-Strahlung"], [(w * kg) / E, "Umgekehrt geteilt"], [w * E * kg, "Mit der Masse malgenommen"], [w === 20 ? D / 20 : NaN, "Durch 20 geteilt"]] };
    }],
    ["E4 Dosis je Strahl", (f) => {
      const m = f.match(/insgesamt (\d+) Gy bekommen, verteilt auf (\d+) gleiche Sitzungen\. .* aus (\d+) Richtungen .* bringt ein Strahl in einer Sitzung mit\?/);
      if (!m) return null;
      const D = Number(m[1]), s = Number(m[2]), n = Number(m[3]);
      pruefe(n % 2 === 1 && D / s >= 1.5 && D / s <= 3, `E4: ${D} Gy in ${s} Sitzungen aus ${n} Richtungen ist keine übliche Behandlung oder hat Strahlen, die sich gegenüberliegen`);
      return { richtig: r2(D / (s * n)), toleranz: TOL, falsch: [[D / s, "im Tumor je Sitzung"], [D / n, "in allen Sitzungen zusammen"], [D / (s + n), "addiert"], [(s * n) / D, "Umgekehrt geteilt"]] };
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
    ["M3 Krebsfälle", (f) => {
      const m = f.match(/^([\d.]+) Menschen nehmen je die Äquivalenzdosis (\d+) mSv zusätzlich auf\. Das Risiko, später an Krebs zu sterben, steigt um 5 % je Sievert/);
      if (!m) return null;
      const N = z(m[1]), H = Number(m[2]), f0 = N * 0.05 * (H / 1000);
      pruefe(H < 500, `M3: ${H} mSv liegen über der Schwelle der Frühschäden — dann gilt die Rechnung mit 5 % je Sv nicht allein`);
      return { richtig: f0, toleranz: 0.051, falsch: [[N * 0.05 * H, "erst umrechnen"], [(N * 5 * H) / 1000, "5 % sind 0,05"], [(5 * H) / 1000, "Risiko je Person in Prozent"], [(N * 0.05 * H) / 1e6, "Zweimal umgerechnet"]] };
    }],
    ["M4 Zwischen welchen Altern", (f) => {
      const m = f.match(/misst man noch (\d+) % des Kohlenstoff-14 eines lebenden Körpers \(Halbwertszeit 5730 a\)/);
      if (!m) return null;
      const p = Number(m[1]);
      let k = 0;
      while (100 / 2 ** (k + 1) > p) k++;
      pruefe(p < 0.96 * (100 / 2 ** k) && p > 1.04 * (100 / 2 ** (k + 1)), `M4: ${p} % liegt zu dicht an einer Halbierung`);
      return { felder: [k * T14, (k + 1) * T14], toleranz: 0.51, falschFelder: [[0, (k + 1) * T14, "obere Grenze"], [0, (k + 2) * T14, "Zu alt"], [0, k === 0 ? NaN : (k - 1) * T14, "Eine Halbwertszeit zu wenig"], [1, k * T14, "untere Grenze"], [1, (k + 2) * T14, "Eine Halbwertszeit zu viel"]] };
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
    ["S3 Abstand", (f) => {
      const m = f.match(/in 1 m Abstand die Dosisleistung ([\d.]+) µSv\/h\. In welchem Abstand \(in m\) beträgt sie nur noch (\d+) µSv\/h/);
      if (!m) return null;
      const R1 = z(m[1]), R2 = Number(m[2]), q = R1 / R2, d = Math.sqrt(q);
      pruefe(nahe(d, Math.round(d), 1e-9) && d > 1, `S3: ${R1} : ${R2} ist keine Quadratzahl größer als 1`);
      return { richtig: Math.round(d), toleranz: TOL, falsch: [[q, "Linear gerechnet"], [nahe(d, 2, 1e-9) ? NaN : q / 2, "nicht 2 · d"], [1 / d, "Umgekehrt"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S3: keine Probe — „${frage}“`) };
    }],
    ["S4 Aktivität beim Abfüllen", (f) => {
      const m = f.match(/Technetium-99m \(Halbwertszeit 6 h\) mit der Aktivität ([\d.]+) MBq gespritzt .* wurde (\d+) h vorher abgefüllt/);
      if (!m) return null;
      const A = z(m[1]), k = Number(m[2]) / 6;
      pruefe(Number.isInteger(k) && k >= 1, `S4: ${m[2]} h sind kein ganzes Vielfaches von 6 h`);
      return { richtig: A * 2 ** k, toleranz: 0.51, falsch: [[A / 2 ** k, "In die falsche Richtung"], [k <= 2 ? NaN : 2 * k * A, "Mit 2 · k"], [k === 1 ? NaN : 2 * A, "Nur einmal verdoppelt"], [6 * k * A, "Mit den Stunden"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S4: keine Probe — „${frage}“`) };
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
    ["K3 Aufenthaltsdauer", (f) => {
      const m = f.match(/in 1 m Abstand die Dosisleistung (\d+) µSv\/h\. Caroline arbeitet in (\d) m Abstand (ohne Abschirmung|hinter (\d) Bleiplatten?).* höchstens (\d+) µSv/);
      if (!m) return null;
      const R1 = Number(m[1]), d = Number(m[2]), n = m[4] ? Number(m[4]) : 0, D = Number(m[5]);
      const dl = R1 / (d * d) / 2 ** n, t = (D / dl) * 60;
      return { richtig: r2(t), toleranz: TOL, falsch: [[d === 1 ? NaN : (D / (R1 / d / 2 ** n)) * 60, "im Quadrat"], [n === 0 ? NaN : (D / (R1 / (d * d))) * 60, "Bleiplatten fehlen"], [D / dl, "in Stunden"], [d === 1 ? NaN : (D / (R1 / 2 ** n)) * 60, "in 1 m gerechnet"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K3: keine Probe — „${frage}“`) };
    }],
    ["K4 Alter aus Zerfällen", (f) => {
      const m = f.match(/gewinnt man (\d+) g Kohlenstoff und zählt in (\d+) min ([\d.]+) Zerfälle; .* hat 13,6 Zerfälle je Minute/);
      if (!m) return null;
      const verh = (13.6 * Number(m[1]) * Number(m[2])) / z(m[3]), k = Math.log2(verh);
      pruefe(nahe(k, Math.round(k), 1e-9) && k > 0.5, `K4: ${m[3]} Zerfälle sind kein ganzzahliges Vielfaches einer Halbwertszeit`);
      const n = Math.round(k);
      return { richtig: n * T14, toleranz: 0.51, falsch: [[(n + 1) * T14, "Eine Halbwertszeit zu viel"], [n === 1 ? NaN : 2 ** n * T14, "Wie oft muss man halbieren"], [n === 1 ? NaN : (n - 1) * T14, "Eine Halbwertszeit zu wenig"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `K4: keine Probe — „${frage}“`) };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-streuversuch", "sec-atomkern", "sec-nachweis", "sec-strahlungsarten", "sec-nuklidkarte", "sec-halbwertszeit", "sec-dosis", "sec-schaeden", "sec-strahlenschutz", "sec-radiokarbon", "sec-medizin"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 11, brot: "1. Atome und ihre Strahlung",
    klasse: 9, einheit: "atombau-und-strahlung", einheitKarte: "1. Atombau und ionisierende Strahlung", praefix: "as",
    karten: [["physik/klasse-9/atombau-und-strahlung/index.html", "atome-und-strahlung.html", "1. Atome und ihre Strahlung"]],
    formeln: ["A = Z + N", "Nettozählrate = Zählrate − Nullrate", "Anzahl = Anfangsanzahl · (½)k", "Kern-Hülle-Modell und Streuversuch", "Zerfallsgleichungen und Nuklidkarte", "Halbwertszeit", "Strahlungsarten",
      "D = E : m", "H = wR · D", "Dosis = Dosisleistung · Zeit", "5 % je Sievert", "Energiedosis und Äquivalenzdosis", "Früh- und Spätschäden", "Strahlenschutz", "Radiokarbonmethode", "Strahlung in der Medizin"],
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
      ["E", /Wie viel Energie E ein Körper der Masse m aufnimmt/],
      ["D", /Energiedosis D/],
      ["Gy", /Gray \(Gy\)/],
      ["mJ", /Millijoule \(1 mJ/],
      ["mGy", /Milligray \(1 mGy/],
      ["wR", /Strahlungs-Wichtungsfaktor wR/],
      ["H", /Äquivalenzdosis H/],
      ["Sv", /Sievert \(Sv\)/],
      ["mSv", /Millisievert \(1 mSv/],
      ["µSv", /Mikrosievert \(1 µSv/],
      ["µSv/h", /Dosisleistung ist die Dosis je Stunde, etwa in µSv\/h/],
      ["p", /Der Anteil p sagt, wie viel Prozent/],
    ],
  });
  // Kein Vorgriff auf Thema 2 und auf Klasse 10: keine Kernspaltung, kein Massendefekt, keine Exponentialfunktion, kein
  // Logarithmus auf der Dosisleiter. Und keiner auf der Seite selbst: Dosis und Strahlenschäden kommen erst in Abschnitt 7.
  const text = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelector("#sec-vernetzung").remove(); k.querySelector("#sec-formelsammlung").remove(); return k.innerText; });
  const m = text.match(/Kernspaltung|Kernfusion|Kettenreaktion|Massendefekt|Tschernobyl|Exponentialfunktion|[Ll]ogarithm|\be\^|\blog/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor — auf Thema 2 oder die Mathematik der Klasse 10`);
  const vorher = await page.evaluate((ids) => ids.map((id) => document.getElementById(id).textContent).join(" "), ABSCHNITTE.slice(0, 6));
  const v = vorher.match(/\b[a-zäöü]*[Dd]osis|Sievert|\bGray\b|Krebs|Strahlenkrankheit|[Ss]pätschäden/);
  pruefe(!v, `Gerüst: „${v && v[0]}“ steht schon vor Abschnitt 7`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["streuversuch", streuversuch], ["atomkern", atomkern], ["nachweis", nachweis], ["strahlungsarten", strahlungsarten],
  ["nuklidkarte", nuklidkarte], ["halbwertszeit", halbwertszeit],
  ["dosis", dosis], ["schaeden", schaeden], ["strahlenschutz", strahlenschutz], ["radiokarbon", radiokarbon], ["medizin", medizin], ["quizze", quizze], ["aufgaben", aufgaben],
], ".as-kurve, .as-achse, .as-pfeil, .as-bahn, .as-impuls, .as-strahl, .as-seil, .as-spurlinie, .as-marke-linie, .as-tumor", async (page) => {
  // Im Dunkeln auch die Farben, die erst bei bestimmten Stellungen erscheinen: ein instabiles Ion (Rot, Violett), Pfeile in der
  // Nuklidkarte, abgelenkte Bahnen, die kräftige Kurve mit Blei.
  await setzeRegler(page, "ak-z", 6); await setzeRegler(page, "ak-n", 8); await setzeRegler(page, "ak-e", 5);
  await setzeRegler(page, "nk-schritt", 5);
  await setzeRegler(page, "sv-k", 0);
  await setzeRegler(page, "ss-blei", 2);
});
