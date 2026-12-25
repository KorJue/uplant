// Fachliche Prüfung: Physik, Klasse 9, Kosmos und Forschung, Thema 1 „Die Erde – ein Planet im Sonnensystem“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. TAG UND JAHR: Ort der Erde aus der Kepler-Gleichung (schrittweise gelöst, die Seite nimmt eine Näherungsformel), Abstand,
//      Lichtlaufzeit und Weg; die Bahn ist eine Ellipse mit der Sonne im Brennpunkt; Mainz dreht sich gegen den Uhrzeigersinn.
//   2. JAHRESZEITEN: Anteil des Breitenkreises im Licht durch Abzählen von 7200 Punkten auf der Kugel; Achse, Breitenkreis und
//      Tagbogen im Bild; die Achse zeigt an allen zwölf Stellen in dieselbe Richtung.
//   3. EINSTRAHLUNG: Winkel und Querbreite des Lichtbündels aus dem Bild, beleuchteter Boden und Leistung.
//   4. MONDPHASEN: Ort des Mondes, helle Fläche der Scheibe über die Gaußsche Trapezformel, helle Seite, Name der Phase.
//   5. FINSTERNISSE: Schattenkegel aus Randstrahlen, die Urteile (total, ringförmig, partiell …) aus den Sehwinkeln, beide Scheiben.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, trifft, rollen, umrissFlaeche, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-9/kosmos-und-forschung/erde.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const rad = (g) => (g * Math.PI) / 180, gradM = (r) => (r * 180) / Math.PI;
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const deZ = (x, st) => x.toLocaleString("de-DE", { minimumFractionDigits: st, maximumFractionDigits: st });

// Eigene Tabellenwerte.
const AE = 149.6, JAHR = 365.25, EXZ = 0.0167, C = 300000;                 // Mio. km, d, —, km/s
const DS = 1392700, DE = 12742, DM = 3474;                                // Durchmesser in km

// ════════════════ 1. Tag und Jahr ════════════════

// Kepler-Gleichung M = E − e · sin E, durch Einsetzen gelöst; sonnennächster Punkt am 3. Januar.
function erde(n) {
  const M = (2 * Math.PI * (n - 2)) / JAHR;
  let E = M;
  for (let i = 0; i < 30; i++) E = M + EXZ * Math.sin(E);
  const x = Math.cos(E) - EXZ, y = Math.sqrt(1 - EXZ * EXZ) * Math.sin(E);
  return { x: AE * x, y: AE * y, r: AE * Math.hypot(x, y) };
}
async function umlauf(page) {
  const P = 115 / AE;                                                      // Bildpunkte je Million km
  for (const n of [0, 2, 79, 171, 184, 265, 354, 364]) {
    await stelle(page, "um-n", n);
    const wo = `Umlauf, Tag ${n}`, s = await rollen(page, "#um-mount"), so = s.sonne[0], e = s.erde[0], soll = erde(n);
    const datum = new Date(Date.UTC(2027, 0, 1 + n)).toLocaleDateString("de-DE", { day: "numeric", month: "long", timeZone: "UTC" });
    pruefe((await textVon(page, "#um-n-anzeige")) === datum, `${wo}: am Regler steht nicht ${datum}`);
    pruefe(nahe((e.cx - so.cx) / P, soll.x, 0.15) && nahe((so.cy - e.cy) / P, soll.y, 0.15), `${wo}: die Erde steht bei ${((e.cx - so.cx) / P).toFixed(2)} | ${((so.cy - e.cy) / P).toFixed(2)} statt ${soll.x.toFixed(2)} | ${soll.y.toFixed(2)} Mio. km`);
    const r = await rolle(page, "#um-bilanz", "r");
    pruefe(trifft(r, soll.r, 1), `${wo}: Abstand ${r} statt ${soll.r.toFixed(2)} Mio. km`);
    const licht = await rolle(page, "#um-bilanz", "licht"), t = (z(r) * 1e6) / C, bilanz = await textVon(page, "#um-bilanz");
    pruefe(trifft(licht, t, 0) && bilanz.includes(`gut ${Math.floor(t / 60)} Minuten`), `${wo}: Lichtlaufzeit ${licht} s statt ${t.toFixed(1)} s`);
    const weg = await rolle(page, "#um-bilanz", "weg");
    pruefe(trifft(weg, (29.8 * 86400 * n) / 1e6, 1), `${wo}: Weg ${weg} statt ${((29.8 * 86400 * n) / 1e6).toFixed(1)} Mio. km`);
    // Der gezeichnete Weg beginnt am 1. Januar und endet bei der Erde, gegen den Uhrzeigersinn.
    if (n > 0) {
      const u = s.weg[0].umriss, a = u[0], b = u[u.length - 1], s0 = erde(0);
      pruefe(nahe(b[0], e.cx, 0.1) && nahe(b[1], e.cy, 0.1) && nahe(a[0], so.cx + s0.x * P, 0.2) && nahe(a[1], so.cy - s0.y * P, 0.2), `${wo}: der Weg führt nicht vom 1. Januar bis zur Erde`);
      if (n > 20) pruefe(u[10][1] < a[1] + 2 && u[40][1] < a[1], `${wo}: die Erde läuft nicht gegen den Uhrzeigersinn`);
    } else pruefe(!s.weg, `${wo}: am 1. Januar ist schon ein Weg gezeichnet`);
    pruefe(nahe(s.abstand[0].x2, e.cx, 0.02) && nahe(s.abstand[0].x1, so.cx, 0.02), `${wo}: die Abstandslinie verbindet nicht Sonne und Erde`);
  }
  // Die ganze Bahn: r · (1 + e · cos ν) = a · (1 − e²), also eine Ellipse mit der Sonne im Brennpunkt.
  const s = await rollen(page, "#um-mount"), so = s.sonne[0];
  pruefe(s.bahn[0].umriss.every(([x, y]) => { const r = Math.hypot(x - so.cx, y - so.cy); return nahe(r + EXZ * (x - so.cx), 115 * (1 - EXZ ** 2), 0.12); }), "Umlauf: die Bahn ist keine Ellipse mit der Sonne im Brennpunkt");
  pruefe(nahe((2 * Math.PI * AE * 1e6) / (JAHR * 86400), 29.8, 0.05), "Umlauf: 29,8 km/s passt nicht zu Umfang und Jahr");
  for (const h of [0, 6, 9, 12, 15, 18, 21, 24]) {
    await stelle(page, "um-h", h);
    const m = (await rollen(page, "#um-mount")).mainz[0], dx = m.cx - 478, dy = 168 - m.cy, t = await textVon(page, "#um-text");
    // Mittag: zur Sonne (links). Sechs Stunden später eine Vierteldrehung weiter gegen den Uhrzeigersinn: unten.
    const w = rad(180 + (360 * (h - 12)) / 24);
    pruefe(nahe(dx, 0.64 * 78 * Math.cos(w), 0.05) && nahe(dy, 0.64 * 78 * Math.sin(w), 0.05), `Drehung ${h} Uhr: Mainz steht bei ${dx.toFixed(1)} | ${dy.toFixed(1)}`);
    pruefe(dx < -0.1 ? /Tagseite/.test(t) : dx > 0.1 ? /Nachtseite/.test(t) : /Grenze zwischen Tag und Nacht/.test(t), `Drehung ${h} Uhr: der Text passt nicht zur Seite — „${t.slice(0, 80)}“`);
    if (h === 6 || h === 18) pruefe(t.includes(h === 6 ? "geht auf." : "geht unter."), `Drehung ${h} Uhr: Auf- und Untergang vertauscht`);
  }
}

// ════════════════ 2. Jahreszeiten ════════════════

const TAGE = ["20. Januar", "19. Februar", "21. März", "20. April", "21. Mai", "21. Juni", "23. Juli", "23. August", "23. September", "23. Oktober", "22. November", "21. Dezember"];
// Sonnendeklination aus Vektoren: Erdachse (sin 23,4° | 0 | cos 23,4°), Richtung zur Sonne auf dem Kreis; k Monate nach dem 21. Juni.
const deklination = (i) => gradM(Math.asin(Math.sin(rad(23.4)) * Math.cos(rad(30 * (i - 5)))));
function anteilHell(phi, d, n = 7200) {
  let hell = 0;
  for (let i = 0; i < n; i++) { const h = (2 * Math.PI * (i + 0.5)) / n; if (Math.cos(rad(phi)) * Math.cos(rad(d)) * Math.cos(h) + Math.sin(rad(phi)) * Math.sin(rad(d)) > 0) hell++; }
  return hell / n;
}
async function jahreszeiten(page) {
  for (const [i, phi] of [[5, 50], [11, 50], [2, 50], [8, -30], [5, 80], [11, 80], [5, -80], [0, 60], [4, 70], [6, 0], [9, 20], [3, -50], [7, 40], [1, 70], [10, -70]]) {
    await stelle(page, "jz-m", i); await stelle(page, "jz-b", phi);
    const d = Math.round(deklination(i) * 10) / 10, a = anteilHell(phi, d), wo = `Jahreszeiten ${TAGE[i]}, ${phi}°`;
    const s = await rollen(page, "#jz-mount"), b = async (r) => rolle(page, "#jz-bilanz", r);
    pruefe((await textVon(page, "#jz-m-anzeige")) === TAGE[i], `${wo}: am Regler steht ein anderer Tag`);
    pruefe(trifft(await b("delta"), d, 1), `${wo}: δ = ${await b("delta")}° statt ${d}°`);
    const p = z(await b("anteil"));
    pruefe(nahe(p, 100 * a, 0.06 + 100 / 7200), `${wo}: ${p} % im Licht statt ${(100 * a).toFixed(2)} %`);
    pruefe(trifft(await b("tag"), (24 * p) / 100, 1) && trifft(await b("nacht"), 24 - (24 * p) / 100, 1), `${wo}: Tag ${await b("tag")} h und Nacht ${await b("nacht")} h passen nicht zu ${p} %`);
    // Links: Alle zwölf Achsen sind parallel; die Erde steht dort, wo der Nordpol um δ zur Sonne geneigt ist.
    pruefe([...s.achse, ...s["achse-jetzt"]].length === 12 && [...s.achse, ...s["achse-jetzt"]].every((l) => nahe(l.x1, l.x2, 0.01) && l.y1 > l.y2), `${wo}: die Erdachse zeigt nicht überall in dieselbe Richtung`);
    const ej = s["erde-jetzt"][0];
    pruefe(nahe((ej.cy - 156) / Math.hypot(ej.cx - 109, ej.cy - 156), Math.sin(rad(deklination(i))) / Math.sin(rad(23.4)), 0.005), `${wo}: die Erde steht auf der Bahn an der falschen Stelle`);
    // Von der Seite, Sonne links: Achse um δ zur Sonne gekippt, der Breitenkreis senkrecht dazu im Abstand R · sin φ.
    const K = s.erdkugel[0], ax = s["achse-seite"][0], ux = (ax.x2 - ax.x1) / Math.hypot(ax.x2 - ax.x1, ax.y2 - ax.y1), uy = (ax.y1 - ax.y2) / Math.hypot(ax.x2 - ax.x1, ax.y2 - ax.y1);
    pruefe(nahe(gradM(Math.asin(-ux)), d, 0.05) && uy > 0, `${wo}: die Achse ist um ${gradM(Math.asin(-ux)).toFixed(1)}° gekippt statt um ${d}°`);
    const hell = (s["hell-seite"] || [])[0], dunkel = (s["dunkel-seite"] || [])[0];
    pruefe(!!hell === a > 0 && !!dunkel === a < 1, `${wo}: heller oder dunkler Teil des Breitenkreises fehlt`);
    let lang = 0;
    for (const l of [hell, dunkel].filter(Boolean)) {
      lang += Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
      for (const [x, y] of [[l.x1, l.y1], [l.x2, l.y2]]) pruefe(nahe((x - K.cx) * ux + (K.cy - y) * uy, K.r * Math.sin(rad(phi)), 0.03), `${wo}: der Breitenkreis liegt nicht bei ${phi}°`);
    }
    pruefe(nahe(lang, 2 * K.r * Math.cos(rad(phi)), 0.05), `${wo}: der Breitenkreis ist ${lang.toFixed(1)} statt ${(2 * K.r * Math.cos(rad(phi))).toFixed(1)} Bildpunkte lang`);
    if (hell && dunkel) pruefe(nahe(hell.x2, K.cx, 0.3) && nahe(dunkel.x1, K.cx, 0.3) && hell.x1 < K.cx, `${wo}: die Schattengrenze liegt nicht in der Mitte der Kugel (${hell.x2})`);
    // Breitenkreis von oben: Der gelbe Bogen ist so lang wie der Anteil, mitten auf der Seite der Sonne.
    const tb = (s.tagbogen || [])[0], nb = (s.nachtbogen || [])[0];
    const teil = (x) => (!x ? 0 : x.art === "circle" ? 1 : x.laenge / (2 * Math.PI * 48));
    pruefe(nahe(teil(tb), p / 100, 0.002) && nahe(teil(nb), 1 - p / 100, 0.002), `${wo}: der Tagbogen nimmt ${(100 * teil(tb)).toFixed(1)} % ein statt ${p} %`);
    if (tb && tb.art === "path") { const m = tb.umriss[120]; pruefe(nahe(m[0], 525 - 48, 0.1) && nahe(m[1], 160, 0.6), `${wo}: die Mitte des Tagbogens zeigt nicht zur Sonne`); }
    const t = await textVon(page, "#jz-text");
    const soll = d === 0 ? /überall auf der Erde sind Tag und Nacht gleich lang/i : a === 1 ? /Mitternachtssonne/ : a === 0 ? /Polarnacht/ : phi === 0 ? /das ganze Jahr über gleich lang/ : a > 0.5 ? /Tag länger als die Nacht: Sommerhalbjahr/ : /Nacht länger als der Tag: Winterhalbjahr/;
    pruefe(soll.test(t), `${wo}: der Text passt nicht — „${t}“`);
    if (d !== 0 && a > 0 && a < 1 && phi !== 0) pruefe(t.includes(`${d > 0 ? "Nord" : "Süd"}halbkugel ist zur Sonne geneigt`), `${wo}: der Text nennt die falsche Halbkugel`);
  }
}

// ════════════════ 3. Einstrahlung ════════════════

async function einstrahlung(page) {
  for (const [i, phi] of [[5, 50], [11, 50], [2, 50], [5, 20], [5, 0], [11, 60], [0, 40], [6, 30], [8, 0], [3, 10]]) {
    await stelle(page, "es-m", i); await stelle(page, "es-b", phi);
    const d = Math.round(deklination(i) * 10) / 10, wo = `Einstrahlung ${TAGE[i]}, ${phi}°`;
    // Mittagshöhe aus Vektoren: Winkel zwischen Zenit (Breite φ) und Sonne (Breite δ) auf demselben Meridian.
    const h = 90 - gradM(Math.acos(Math.min(1, Math.cos(rad(phi)) * Math.cos(rad(d)) + Math.sin(rad(phi)) * Math.sin(rad(d)))));
    const s = await rollen(page, "#es-mount"), q = s.buendel[0].z, fl = s.fleck[0], br = s.breite[0];
    pruefe(trifft(await rolle(page, "#es-bilanz", "hoehe"), h, 1), `${wo}: Mittagshöhe ${await rolle(page, "#es-bilanz", "hoehe")}° statt ${h.toFixed(1)}°`);
    const [xl, yb, xr, , x2, y2] = q, ux = x2 - xr, uy = yb - y2, w = Math.atan2(uy, -ux);
    pruefe(nahe(gradM(w), h, 0.1), `${wo}: das Bündel fällt unter ${gradM(w).toFixed(1)}° ein statt unter ${h.toFixed(1)}°`);
    pruefe(nahe((xr - xl) * Math.sin(w), 55, 0.1), `${wo}: das Bündel ist quer ${((xr - xl) * Math.sin(w)).toFixed(1)} statt 55 Bildpunkte (1 m) breit`);
    pruefe(nahe(fl.x1, xl, 0.02) && nahe(fl.x2, xr, 0.02), `${wo}: der beleuchtete Boden passt nicht zum Bündel`);
    // Die eingezeichnete Breite steht senkrecht auf dem Licht und ist 1 m lang.
    pruefe(nahe(Math.hypot(br.x2 - br.x1, br.y2 - br.y1), 55, 0.1) && nahe((br.x2 - br.x1) * ux - (br.y2 - br.y1) * uy, 0, 60), `${wo}: das Maß „1 m“ ist nicht 1 m lang oder steht nicht quer zum Licht`);
    const L = Number(((xr - xl) / 55).toFixed(2)), schrift = await page.evaluate(() => [...document.querySelectorAll("#es-mount text")].map((t) => t.textContent).join(" | "));
    const gemessen = z((schrift.match(/gemessen: ([\d,]+) m/) || [])[1]);
    pruefe(nahe(gemessen, L, 0.0051), `${wo}: im Bild steht ${gemessen} m, der Fleck ist ${L} m lang`);
    pruefe(trifft(await rolle(page, "#es-bilanz", "leistung"), 1000 / gemessen, 0), `${wo}: ${await rolle(page, "#es-bilanz", "leistung")} W je m² statt ${(1000 / gemessen).toFixed(1)}`);
    const t = await textVon(page, "#es-text");
    pruefe(h >= 60 ? /steht hoch/.test(t) : h >= 30 ? /steht mittelhoch/.test(t) : /steht tief/.test(t), `${wo}: der Text passt nicht zu ${h.toFixed(1)}° — „${t}“`);
    pruefe(/im Norden/.test(await textVon(page, "#es-bilanz")) === phi < d, `${wo}: die Bilanz sagt nicht richtig, ob die Sonne im Norden steht`);
  }
}

// ════════════════ 4. Mondphasen ════════════════

async function mondphasen(page) {
  for (const [t, name, seite] of [[0, "Neumond", null], [3, "zunehmende Sichel", "rechts"], [7.5, "zunehmender Halbmond (erstes Viertel)", "rechts"], [11, "zunehmender Mond", "rechts"], [15, "Vollmond", null],
    [18, "abnehmender Mond", "links"], [22, "abnehmender Halbmond (letztes Viertel)", "links"], [26, "abnehmende Sichel", "links"], [29.5, "Neumond", null]]) {
    await stelle(page, "mp-t", t);
    const wo = `Mondphasen, Tag ${t}`, s = await rollen(page, "#mp-mount", 2000), a = (360 * t) / 29.5, m = s.mond[0], bl = s.blick[0], sch = s.scheibe[0];
    // Neumond links (bei der Sonne), dann gegen den Uhrzeigersinn um die Erde.
    const w = (gradM(Math.atan2(bl.y1 - m.cy, m.cx - bl.x1)) - 180 + 720) % 360;
    pruefe(nahe(Math.min(Math.abs(w - (a % 360)), 360 - Math.abs(w - (a % 360))), 0, 0.05), `${wo}: der Mond steht bei ${w.toFixed(1)}° statt ${(a % 360).toFixed(1)}°`);
    pruefe(nahe(bl.x2, m.cx, 0.02) && nahe(bl.y2, m.cy, 0.02) && nahe(Math.hypot(m.cx - bl.x1, m.cy - bl.y1), 96, 0.05), `${wo}: die Blicklinie endet nicht beim Mond`);
    // Heller Anteil: Projektion der beleuchteten Halbkugel, über Streifen der Scheibe aufsummiert.
    const c = Math.cos(rad(a)), soll = 0.5 - c / 2, f = s.phase ? umrissFlaeche(s.phase[0].umriss) : { flaeche: 0 }, ist = f.flaeche / (Math.PI * sch.r ** 2);
    pruefe(nahe(ist, soll, 0.004), `${wo}: hell sind ${(100 * ist).toFixed(1)} % der Scheibe statt ${(100 * soll).toFixed(1)} %`);
    if (seite) pruefe(seite === "rechts" ? f.x > sch.cx + 1 : f.x < sch.cx - 1, `${wo}: die helle Seite ist nicht ${seite}`);
    pruefe(trifft(await rolle(page, "#mp-bilanz", "winkel"), a, 0) && trifft(await rolle(page, "#mp-bilanz", "hell"), 100 * soll, 0), `${wo}: Bilanz ${await rolle(page, "#mp-bilanz", "winkel")}° und ${await rolle(page, "#mp-bilanz", "hell")} %`);
    const ph = s.name.map((x) => x.text).join(" ");
    pruefe(ph === name, `${wo}: die Phase heißt „${ph}“ statt „${name}“`);
    // Die Schrift bleibt im rechten Rahmen.
    pruefe(await page.evaluate(() => [...document.querySelectorAll('#mp-mount [data-rolle="name"]')].every((e) => { const b = e.getBBox(); return b.x > 353 && b.x + b.width < 591; })), `${wo}: der Name der Phase ragt aus dem Rahmen`);
    const txt = await textVon(page, "#mp-text");
    pruefe(/Neumond/.test(name) ? /^Neumond/.test(txt) : name === "Vollmond" ? /^Vollmond/.test(txt) : seite === "rechts" ? /nimmt zu.*rechte Seite.*Abendhimmel/.test(txt) : /nimmt ab.*linke Seite.*Morgenhimmel/.test(txt), `${wo}: der Text passt nicht — „${txt}“`);
    // Im Bild von oben ist immer die linke, zur Sonne gewandte Hälfte des Mondes hell.
    const halb = await page.evaluate(([x, y]) => { const p = [...document.querySelectorAll("#mp-mount path.kf-mond-hell:not([data-rolle])")].map((e) => e.getBBox()); return p.map((b) => [b.x + b.width - x, b.width, b.y + b.height / 2 - y]); }, [m.cx, m.cy]);
    pruefe(halb.length === 1 && nahe(halb[0][0], 0, 0.05) && nahe(halb[0][1], 12, 0.05) && nahe(halb[0][2], 0, 0.05), `${wo}: von oben ist nicht die linke Hälfte des Mondes hell`);
  }
}

// ════════════════ 5. Finsternisse ════════════════

// Radius eines Schattens in s Tausend km hinter einem Körper (Durchmesser d, a Tausend km von der Sonne): Schnitt des Randstrahls,
// der die Sonne auf derselben (Kern-) oder auf der anderen Seite (Halbschatten) streift.
const schattenradius = (d, a, s, kern) => { const y1 = (kern ? 1 : -1) * DS / 2, y2 = d / 2; return y2 + ((y2 - y1) * s) / a; };
async function finsternisse(page) {
  const PX = 1 / 1.7, PY = 1 / 230;                                        // Bildpunkte je Tausend km waagerecht, je km senkrecht
  for (const [art, e, y] of [["sonne", 357, 0], ["sonne", 363, 5], ["sonne", 378, 6], ["sonne", 381, 0], ["sonne", 390, 3], ["sonne", 405, 6], ["sonne", 372, 8], ["sonne", 405, 9], ["sonne", 363, 11], ["sonne", 384, 35],
    ["mond", 357, 0], ["mond", 384, 2], ["mond", 384, 4], ["mond", 405, 5], ["mond", 384, 8], ["mond", 357, 9], ["mond", 384, 12], ["mond", 405, 35]]) {
    await waehle(page, "fi-art", art); await stelle(page, "fi-e", e); await stelle(page, "fi-y", y);
    const wo = `Finsternis ${art}, ${e} Tsd. km, ${y} Tsd. km über der Ebene`, s = await rollen(page, "#fi-mount"), km = y * 1000, son = art === "sonne";
    const E = s.erde[0], M = s.mond[0], a = son ? AE * 1000 - e : AE * 1000, d = son ? DM : DE, K = son ? M : E;
    pruefe(nahe(Math.abs(E.cx - M.cx) / PX, e, 0.5) && nahe((E.cy - M.cy) / PY, km, 5) && (son ? M.cx < E.cx : M.cx > E.cx), `${wo}: der Mond steht nicht an seiner Stelle`);
    pruefe(nahe(E.ry / PY, DE / 2, 3) && nahe(M.ry / PY, DM / 2, 3), `${wo}: Erde oder Mond sind senkrecht nicht maßstäblich`);
    const spitze = (d * a) / (DS - d), ks = s.kernschatten[0].z, hs = s.halbschatten[0].z;
    pruefe(nahe(schattenradius(d, a, spitze, true), 0, 0.01), `${wo}: eigene Rechnung uneins`);
    pruefe(nahe(ks[0], K.cx, 0.02) && nahe(ks[2], K.cx + spitze * PX, 0.05) && nahe(ks[3], K.cy, 0.02) && nahe(Math.abs(ks[5] - ks[1]), d * PY, 0.03), `${wo}: der Kernschatten endet bei ${((ks[2] - K.cx) / PX).toFixed(0)} statt ${spitze.toFixed(0)} Tausend km`);
    const ende = (hs[2] - K.cx) / PX;
    pruefe(nahe((hs[5] - hs[3]) / 2 / PY, schattenradius(d, a, ende, false), 5), `${wo}: der Halbschatten ist am Bildrand ${((hs[5] - hs[3]) / 2 / PY).toFixed(0)} statt ${schattenradius(d, a, ende, false).toFixed(0)} km weit`);
    let urteil;
    if (son) {
      // Der Beobachter steht auf der Erdkugel in Höhe y (höchstens am Rand) — verglichen werden die Sehwinkel von Mond und Sonne.
      const RE = DE / 2, x = e - Math.sqrt(Math.max(0, RE * RE - km * km)) / 1000, wm = DM / x, ws = DS / (a + x);
      urteil = km <= RE ? (wm >= ws ? "total" : "ringförmig") : km - RE <= schattenradius(DM, a, e, false) ? "partiell" : "keine Finsternis";
      pruefe(trifft(await rolle(page, "#fi-bilanz", "laenge"), spitze, 1), `${wo}: Kernschatten ${await rolle(page, "#fi-bilanz", "laenge")} statt ${spitze.toFixed(1)} Tausend km`);
      const fleck = await rolle(page, "#fi-bilanz", "fleck");
      pruefe(urteil === "total" ? trifft(fleck, 2 * schattenradius(DM, a, x, true), 0) : fleck === null, `${wo}: Schattenfleck ${fleck} km`);
      const so = s.sonnenscheibe[0], ms = (s.mondscheibe || [])[0];
      pruefe(!!ms === (urteil !== "keine Finsternis") && (!ms || nahe(ms.r / so.r, wm / ws, 0.001)), `${wo}: die Scheiben von Mond und Sonne stehen nicht im Verhältnis ${(wm / ws).toFixed(3)}`);
      if (ms) {
        const ab = Math.hypot(ms.cx - so.cx, ms.cy - so.cy);
        const bild = ab + so.r <= ms.r + 0.02 ? "total" : ab + ms.r <= so.r + 0.02 ? "ringförmig" : ab < so.r + ms.r + 0.1 ? "partiell" : "daneben";
        pruefe(bild === urteil, `${wo}: das Bild zeigt eine Finsternis „${bild}“, sie ist „${urteil}“`);
      }
    } else {
      const rk = schattenradius(DE, a, e, true), rh = schattenradius(DE, a, e, false);
      urteil = km + DM / 2 <= rk ? "total" : km - DM / 2 <= rk ? "partiell" : km - DM / 2 <= rh ? "Halbschatten" : "keine Finsternis";
      pruefe(trifft(await rolle(page, "#fi-bilanz", "kern"), 2 * rk, 0) && trifft(await rolle(page, "#fi-bilanz", "fach"), (2 * rk) / DM, 1), `${wo}: Kernschatten beim Mond ${await rolle(page, "#fi-bilanz", "kern")} statt ${(2 * rk).toFixed(0)} km`);
      const ms = s.mondscheibe[0], sch = s.schattenscheibe[0], hb = s.halbscheibe[0];
      pruefe(nahe(ms.r * 80, DM / 2, 1) && nahe(sch.r * 80, rk, 1) && nahe(hb.r * 80, rh, 1) && nahe((sch.cy - ms.cy) * 80, km, 1), `${wo}: Mond und Erdschatten sind rechts nicht maßstäblich`);
    }
    const u = await rolle(page, "#fi-bilanz", "urteil");
    pruefe(u === urteil, `${wo}: die Seite sagt „${u}“, nachgerechnet „${urteil}“`);
    const schrift = { total: son ? "totale Sonnenfinsternis" : "totale Mondfinsternis", "ringförmig": "ringförmige Sonnenfinsternis", partiell: `partielle ${son ? "Sonnen" : "Mond"}finsternis`, Halbschatten: "nur im Halbschatten", "keine Finsternis": "keine Finsternis" }[urteil];
    pruefe(s.urteil[0].text === schrift, `${wo}: unter dem Bild steht „${s.urteil[0].text}“ statt „${schrift}“`);
  }
}

// ════════════════ Beispiele ════════════════

async function beispiele(page) {
  const hat = async (sec, art, liste) => { const t = await kasten(page, sec, art); for (const x of liste) pruefe(t.includes(x), `Beispiel in ${sec} (${art}): „${x}“ fehlt — „${t.slice(0, 160)}“`); };
  const vb = (2 * Math.PI * 940) / (2 * Math.PI) * 1e6 / (365.25 * 86400);
  await hat("sec-umlauf", "beispiel-box", [`≈ ${deZ(Math.round((2 * Math.PI * AE) / 10) * 10, 0)} Millionen km`, `≈ ${deZ(Math.round((JAHR * 86400) / 1e4) * 1e4, 0)} s`, `≈ ${deZ(vb, 1)} km/s`]);
  const p = 100 * anteilHell(50, 23.4, 1e6), q = 100 * anteilHell(50, -23.4, 1e6);   // hier zählt die erste Nachkommastelle
  await hat("sec-jahreszeiten", "beispiel-box", [`${deZ(p, 1)} % des 50. Breitenkreises`, `≈ ${deZ(0.24 * p, 1)} h`, `= ${deZ(24 - 0.24 * p, 1)} h`, `${deZ(q, 1)} % im Licht`, `≈ ${deZ(0.24 * q, 1)} h Tag`]);
  await hat("sec-jahreszeiten", "achtung-box", [`${deZ(erde(2).r, 1)} Millionen km am kleinsten`, `${deZ(erde(184).r, 1)} Millionen km am größten`]);
  const b1 = 1 / Math.sin(rad(63.4)), b2 = 1 / Math.sin(rad(16.6)), l1 = 1000 / Number(b1.toFixed(2)), l2 = 1000 / Number(b2.toFixed(2));
  await hat("sec-einstrahlung", "beispiel-box", ["(50° − 23,4°) = 63,4°", `${deZ(b1, 2)} m² (gemessen)`, `≈ ${deZ(l1, 0)} W je m²`, "(50° + 23,4°) = 16,6°", `${deZ(b2, 2)} m² (gemessen)`, `≈ ${deZ(l2, 0)} W je m²`]);
  pruefe(l1 / l2 > 3 && l1 / l2 < 3.3 && p / q > 2 && p / q < 2.2, "Beispiel Einstrahlung: „gut dreimal“ und „gut doppelt“ stimmen nicht");
  await hat("sec-mondphasen", "beispiel-box", [`29,5 : 4 = ${deZ(29.5 / 4, 3)}`, `= ${deZ(29.5 / 4 + 29.5, 3)}`]);
  await hat("sec-finsternisse", "beispiel-box", [`≈ ${deZ(DS / DM, 0)}-mal`, `≈ ${deZ((AE * 1e6) / 384400, 0)}-mal`]);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 5, {
    "quiz-umlauf": (o) => /mit der Erde aus dem Sonnenlicht herausdreht/.test(o),
    // Am 21. Juni liegt vom südlichen Breitenkreis (Sydney, 34° Süd) der kleinste Anteil des Jahres im Licht.
    "quiz-jahreszeiten": (o) => (o === "Dort ist der kürzeste Tag des Jahres") && [...Array(12).keys()].every((i) => anteilHell(-34, deklination(i)) >= anteilHell(-34, deklination(5))),
    "quiz-einstrahlung": (o) => /flacher auf .* Tage sind kürzer/.test(o),
    "quiz-mondphasen": (o) => /beleuchtete Hälfte des Mondes von der Seite/.test(o),
    "quiz-finsternisse": (o) => /Mondbahn gegen die Erdbahn geneigt/.test(o) && 384400 * Math.sin(rad(5)) > 5 * (DE / 2),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 28/200 (n ≈ 28), E2 25/200 (n ≈ 25), M1 82/200 (n ≈ 93), M2 36/200 (n ≈ 36), S1 173/200 (n ≈ 669), S2 54/200 (n ≈ 55),
// K1 30/200 (n ≈ 30), K2 112/200 (n ≈ 154).
const RUNDEN = 20;
const SCHRANKE = [8, 8, 12, 9, 16, 11, 8, 13];

async function aufgaben(page) {
  const auf = [
    ["E1 Funkspruch", (f) => {
      const m = f.match(/ist (\d+) Millionen km von der Erde entfernt/);
      if (!m) return null;
      const t = (Number(m[1]) * 1e6) / C;
      return { richtig: Number(t.toFixed(6)), toleranz: 0.011, falsch: [[2 * t, "hin und zurück"], [t / 60, "Minuten"], [Number(m[1]) * 1e6 * C, "Malgenommen statt geteilt"], [t / 1000, "Millionen nicht verlieren"]] };
    }],
    ["E2 Taglänge", (f) => {
      const m = f.match(/liegen ([\d,]+) % eines Breitenkreises/);
      if (!m) return null;
      const p = z(m[1]), t = 0.24 * p;
      return { richtig: t, toleranz: 0.0501, falsch: [[24 - t, "Länge der Nacht"], [t / 2, "24 Stunden, nicht für 12"], [24 * p, "Dezimalzahl"]] };
    }],
    ["M1 Mittagshöhe", (f) => {
      const m = f.match(/liegt bei φ = ([\d,]+)° Nord\. Am (.+?) steht die Sonne mittags senkrecht über dem Breitenkreis δ = (−?[\d,]+)°/);
      if (!m) return null;
      const phi = z(m[1]), d = z(m[3]);
      // δ in der Aufgabe passt zum Tag (Tabelle der zwölf Tage).
      const i = TAGE.indexOf(m[2]);
      pruefe(i >= 0 && nahe(d, deklination(i), 0.051), `M1: am ${m[2]} ist δ nicht ${d}°`);
      const falsch = [[phi - d, "90° minus dieser Abstand"]];
      if (d !== 0) falsch.unshift([90 - phi, "nur am 21. März und 23. September"], [90 - phi - d, "Vorzeichen"]);
      return { richtig: 90 - phi + d, toleranz: 0.0501, falsch };
    }],
    ["M2 Mondphase", (f) => {
      const m = f.match(/Heute ist (.+?)\. In wie vielen Tagen ist zum (nächsten|übernächsten|dritten) Mal (?:von heute an )?(.+?)\?/);
      if (!m) return null;
      const PH = ["Neumond", "zunehmender Halbmond", "Vollmond", "abnehmender Halbmond"], k = (PH.indexOf(m[3]) - PH.indexOf(m[1]) + 4) % 4, voll = ["nächsten", "übernächsten", "dritten"].indexOf(m[2]);
      const falsch = [[27.3 * (k / 4 + voll), "27,3 Tage dauert ein Umlauf"]];
      if (k !== 2) falsch.push([29.5 * ((4 - k) / 4 + voll), "Falsche Reihenfolge"]);
      if (voll) falsch.push([(29.5 * k) / 4, "erst das nächste Mal"]);
      return { richtig: 29.5 * (k / 4 + voll), toleranz: 0.13, falsch };
    }],
    ["S1 geografische Breite", (f) => {
      const m = f.match(/misst am (.+?) die Mittagshöhe der Sonne: ([\d,]+)°.* δ = (−?[\d,]+)°/);
      if (!m) return null;
      const h = z(m[2]), d = z(m[3]), i = TAGE.indexOf(m[1]);
      pruefe(i >= 0 && nahe(d, deklination(i), 0.051), `S1: am ${m[1]} ist δ nicht ${d}°`);
      const falsch = [[h, "Mittagshöhe selbst"]];
      if (d !== 0) falsch.unshift([90 - h, "δ fehlt noch"], [90 - h - d, "Vorzeichen"]);
      return { richtig: 90 - h + d, toleranz: 0.0501, falsch, pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Entfernung", (f) => {
      const m = f.match(/braucht (\d+) Minuten bis zur Erde/);
      if (!m) return null;
      const t = Number(m[1]), e = (C * t * 60) / 1e6;
      return { felder: [e, e / AE], toleranz: 0.01, falschFelder: [[0, (C * t) / 1e6, "in Sekunden umgerechnet"], [0, e * 1e6, "Das sind Kilometer"], [0, e / 2, "nicht halbieren"], [1, AE / e, "Umgekehrt"], [1, e * AE, "Malgenommen statt geteilt"], [1, e, "in Millionen km"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S2: keine Probe — „${frage}“`) };
    }],
    ["K1 Sommer und Winter", (f) => {
      const m = f.match(/liegt bei (\d+)° Nord\. Am 21\. Dezember liegen ([\d,]+) % .* trifft mittags auf ([\d,]+) m² Boden, am 21\. Juni nur auf ([\d,]+) m²/);
      if (!m) return null;
      const phi = Number(m[1]), p = z(m[2]), ad = z(m[3]), aj = z(m[4]);
      pruefe(nahe(p, 100 * anteilHell(phi, -23.4), 0.06 + 100 / 7200) && nahe(ad, 1 / Math.sin(rad(90 - phi - 23.4)), 0.0051) && nahe(aj, 1 / Math.sin(rad(90 - phi + 23.4)), 0.0051), `K1: die Angaben für ${phi}° stimmen nicht — „${f}“`);
      const t = 0.24 * p, W = 1000 / ad, F = ad / aj;
      return { felder: [t, W, F], toleranz: 0.02, falschFelder: [[0, 24 - t, "Länge der Nacht"], [0, t / 2, "nicht für 12"], [0, 24 * p, "Dezimalzahl"], [1, 1000 * ad, "Malgenommen statt geteilt"], [1, 1000 / aj, "21. Juni"], [1, 1000, "nur quer zum Licht"],
        [2, aj / ad, "Umgekehrt"], [2, 1000 / aj - W, "Unterschied in W"], [2, ad - aj, "Unterschied der Flächen"]] };
    }],
    ["K2 Kernschatten", (f) => {
      const m = f.match(/ist der Mond ([\d,]+) Millionen km von der Sonne und (\d+) Tausend km von der Erdoberfläche/);
      if (!m) return null;
      const a = z(m[1]) * 1000, x = Number(m[2]), L = (DM * a) / (DS - DM), F = 2 * schattenradius(DM, a, x, true);
      return { felder: [L, F], toleranz: 0.3, falschFelder: [[0, (DM * a) / DS, "Unterschied der Durchmesser"], [0, ((DS - DM) * a) / DM / 1e6, "auf dem Kopf"], [0, L * 1000, "Das sind Kilometer"],
        [1, (DM * x) / L, "Spitze des Schattens"], [1, DM, "Durchmesser des Mondes"], [1, L - x, "über die Erdoberfläche hinaus"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-umlauf", "sec-jahreszeiten", "sec-einstrahlung", "sec-mondphasen", "sec-finsternisse"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 5, brot: "1. Die Erde – ein Planet im Sonnensystem",
    klasse: 9, einheit: "kosmos-und-forschung", einheitKarte: "3. Kosmos und Forschung", praefix: "kf",
    karten: [["physik/klasse-9/kosmos-und-forschung/index.html", "erde.html", "1. Die Erde – ein Planet im Sonnensystem"]],
    formeln: ["Tag, Jahr und Lichtlaufzeit", "Mittagshöhe = 90° − (φ − δ)", "Mondphasen", "Finsternisse", "Länge des Kernschattens"],
    groessen: [["h", /24 Stunden \(h\)/], ["AE", /Astronomische Einheit \(AE\)/], ["s", /Sekunde \(s\)/], ["km/s", /Lichtgeschwindigkeit, 300\.000 km\/s/], ["φ", /geografische Breite φ \(Phi\)/], ["δ", /nennen wir δ \(Delta\)/], ["W", /1000 Watt \(W\)/], ["Mittagshöhe", /sagt die Mittagshöhe: der Winkel/],
      ["Kernschatten", /Im Kernschatten ist die Sonne ganz verdeckt/]],
  });
  // Kein Vorgriff: Winkelfunktionen kommen in Klasse 10, Gravitation und Lichtjahr im nächsten Thema (außer unter „Führt weiter zu“).
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|Kosinus|\bsin\b|\bcos\b|Gravitation|Lichtjahr/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["umlauf", umlauf], ["jahreszeiten", jahreszeiten], ["einstrahlung", einstrahlung], ["mondphasen", mondphasen], ["finsternisse", finsternisse],
  ["beispiele", beispiele], ["quizze", quizze], ["aufgaben", aufgaben],
], ".kf-h-linie, .kf-h-achse, .kf-h-spur, .kf-h-tagbogen, .kf-boden, .kf-fleck, .kf-hilfe", async (page) => {
  await setzeRegler(page, "um-n", 200);
});
