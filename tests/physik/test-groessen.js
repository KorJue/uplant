// Fachliche Prüfung: Physik, Klasse 10, Gesetzmäßigkeiten im elektrischen Stromkreis, Thema 1 „Größen des elektrischen Stromkreises“.
//
// Nachgerechnet wird mit eigenen Verfahren und eigenen Tabellenwerten, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. STROMSTÄRKE: Die Punkte rücken zwischen zwei Zeitpunkten so weit vor, wie die Stromstärke in ihrem Zweig verlangt; überall
//      liegen sie gleich dicht, keiner geht verloren. Der Strommesser zeigt, was an seiner Stelle vorbeikommt.
//   2. SPANNUNG: Höhen an A bis F, Anzeige = Unterschied der beiden Messspitzen, mit Vorzeichen.
//   3. WIDERSTAND: Kennlinien, Tabelle, Vergleichsgerade; nur bei den Drähten ist R in jeder Spalte gleich.
//   4. DRAHT UND WAND: R, I und P mit eigenen Stoffwerten; Durchmesser ~ Wurzel aus A, beide Balken gleich lang.
//   5. LEISTUNG: Fläche des Rechtecks, ein Viertel bei halber Spannung, Temperatur des Wassers.
//   6. SICHERHEIT: Körperstrom auf der Zehnerleiter, Zonen lückenlos, Schutzleiter und FI-Schalter.
//   7. TEMPERATUR (optional): Kupfer gegen die Formel von Bloch und Grüneisen, Heißleiter, Supraleiter mit Sprung.
//   Dazu die Beispiele, die Tabelle, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, welt, pfad, pkt, rollen, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/stromkreis/groessen.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
const enthaelt = (t, x, wo) => pruefe(t.includes(x), `${wo}: „${x}“ fehlt — „${t.slice(0, 300)}“`);
const de = (x, st = 2) => { const r = Math.round(x * 10 ** st) / 10 ** st; return (Object.is(r, -0) ? 0 : r).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: "min2" }).replace("-", "−"); };
const NETZ = 230;
// Spezifischer Widerstand in Ω·mm²/m bei 20 °C, wie in Tabellen für die Schule.
const RHO = { Silber: 0.016, Kupfer: 0.017, Aluminium: 0.028, Wolfram: 0.055, Eisen: 0.1, Konstantan: 0.5 };

// ════════════════ 1. Stromstärke ════════════════

// Bogenlänge auf dem Weg, gemessen in der Richtung, in der die Elektronen laufen. Die Ecken stehen hier noch einmal: So misst die Prüfung
// auch, ob die Punkte überhaupt auf den gezeichneten Drähten liegen.
const WEGE = {
  haupt: [[440, 150], [560, 150], [560, 290], [80, 290], [80, 150], [200, 150]],
  eins: [[200, 150], [200, 70], [440, 70], [440, 150]],
  zwei: [[200, 150], [200, 230], [440, 230], [440, 150]],
};
function bogen(ecken, [x, y]) {
  let s = 0;
  for (let i = 1; i < ecken.length; i++) {
    const [a, b] = ecken[i - 1], [c, d] = ecken[i], L = Math.hypot(c - a, d - b), t = ((x - a) * (c - a) + (y - b) * (d - b)) / L;
    if (t > -0.02 && t < L + 0.02 && Math.abs((x - a) * (d - b) - (y - b) * (c - a)) / L < 0.03) return s + t;
    s += L;
  }
  return NaN;
}
async function strom(page) {
  const elektronen = async () => {
    const l = await page.evaluate(() => [...document.querySelectorAll('#is-mount [data-rolle="elektron"]')].map((c) => [c.dataset.weg, Number(c.getAttribute("cx")), Number(c.getAttribute("cy"))]));
    return Object.fromEntries(Object.keys(WEGE).map((w) => [w, l.filter((q) => q[0] === w).map((q) => bogen(WEGE[w], q.slice(1))).sort((a, b) => a - b)]));
  };
  const dichte = 100 / 3;
  for (const [a, b, t] of [[3, 1, 0], [3, 1, 1.15], [1, 1, 2], [4, 1, 3.4], [2, 3, 0.65], [4, 4, 4.9], [1, 4, 2.75], [2, 1, 4]]) {
    await stelle(page, "is-a", a); await stelle(page, "is-b", b); await stelle(page, "is-t", t);
    const wo = `Strom ${a / 10} A und ${b / 10} A, t = ${t} s`, vor = await elektronen();
    pruefe([...vor.haupt, ...vor.eins, ...vor.zwei].every(Number.isFinite), `${wo}: ein Punkt liegt nicht auf dem Draht`);
    pruefe(vor.haupt.length === 30, `${wo}: im Hauptdraht sind ${vor.haupt.length} statt 30 Punkte`);
    for (const w of ["eins", "zwei"]) pruefe(Math.abs(vor[w].length - 12) <= 1, `${wo}: im Zweig ${w} liegen ${vor[w].length} Punkte — nicht so dicht wie im Hauptdraht`);
    pruefe(vor.haupt.every((s, i) => !i || nahe(s - vor.haupt[i - 1], dichte, 0.03)), `${wo}: im Hauptdraht liegen die Punkte nicht gleich dicht`);
    // 0,05 s später ist jeder Punkt um v · 0,05 s weiter, v = I : (0,1 C) · Abstand; kein Punkt verschwindet, keiner entsteht.
    await stelle(page, "is-t", Math.round((t + 0.05) * 100) / 100);
    const nach = await elektronen(), I = { haupt: a + b, eins: a, zwei: b };
    for (const w of Object.keys(WEGE)) {
      const L = w === "haupt" ? 1000 : 400, ds = I[w] * dichte * 0.05;
      pruefe(vor[w].filter((s) => s + ds < L - 0.05).every((s) => nach[w].some((q) => nahe(q, s + ds, 0.04))), `${wo}: im Weg „${w}“ rücken die Punkte nicht um ${ds.toFixed(2)} Bildpunkte vor`);
    }
    // Am rechten Knoten laufen beide Zweige wieder zusammen: Was in den Zweigen am Ende ankommt, erscheint im Hauptdraht.
    const raus = ["eins", "zwei"].reduce((n, w) => n + vor[w].filter((s) => s + I[w] * dichte * 0.05 > 400 + 0.05).length, 0);
    const neu = nach.haupt.filter((s) => s < (a + b) * dichte * 0.05 - 0.05).length;
    pruefe(Math.abs(raus - neu) <= 1, `${wo}: am rechten Knoten kommen ${raus} Punkte an, ${neu} laufen weiter`);
  }
  const ORT = [["vor dem Knoten", "haupt"], ["vor Lämpchen 1", "eins"], ["hinter Lämpchen 1", "eins"], ["vor Lämpchen 2", "zwei"], ["hinter dem Knoten", "haupt"]];
  for (const [a, b, t] of [[3, 1, 5], [2, 4, 2.5], [1, 1, 0], [4, 3, 1.35]]) {
    await stelle(page, "is-a", a); await stelle(page, "is-b", b); await stelle(page, "is-t", t);
    for (let m = 1; m <= 5; m++) {
      await stelle(page, "is-m", m);
      const [name, w] = ORT[m - 1], wo = `Strommesser ${name}, ${a / 10} A und ${b / 10} A`, I = { haupt: a + b, eins: a, zwei: b }[w] / 10;
      const s = await rollen(page, "#is-mount"), g = await page.evaluate(() => { const e = document.querySelector('#is-mount [data-rolle="strommesser"]'), r = e.getBBox(); return { wert: Number(e.dataset.wert), x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const sB = bogen(WEGE[w], [g.x, g.y]);
      pruefe(nahe(g.wert, I, 1e-9) && Number.isFinite(sB), `${wo}: das Messgerät zeigt ${g.wert} A statt ${I} A oder sitzt nicht im Draht`);
      if (w !== "haupt") pruefe(name.startsWith("vor") ? sB < 200 : sB > 200, `${wo}: der Strommesser sitzt auf der falschen Seite des Lämpchens`);
      enthaelt(await bildText(page, "#is-mount"), `${de(I)} A`, wo);
      const bi = await textVon(page, "#is-bilanz");
      enthaelt(bi, `(${name}): ${de(I)} A`, wo); enthaelt(bi, `I = I1 + I2: ${de((a + b) / 10)} A = ${de(a / 10)} A + ${de(b / 10)} A`, wo);
      const zahl = (bi.match(/sind am linken Knoten (\d+) Punkte angekommen: (\d+) gingen nach oben, (\d+) nach unten/) || []).slice(1).map(Number), an = Math.floor(t * (a + b) + 1e-9);
      pruefe(zahl[0] === an && zahl[1] + zahl[2] === an && Math.abs(zahl[1] - (an * a) / (a + b)) < 1 && (t % 1 !== 0 || zahl[1] === a * t), `${wo}: gezählt sind ${zahl.join(", ")} Punkte, erwartet ${an} im Verhältnis ${a} : ${b}`);
      pruefe(nahe(s["lampe-1"][0]["data-wert"], a / 10, 1e-9) && nahe(s["lampe-2"][0]["data-wert"], b / 10, 1e-9), `${wo}: die Lämpchen leuchten nicht nach ihrer Stromstärke`);
      enthaelt(await textVon(page, "#is-text"), ["In jeder Sekunde kommen hier", "In diesem Zweig sind es", "genauso groß wie davor", "In diesem Zweig sind es", "kommt vollständig zurück"][m - 1], wo);
    }
  }
}

// ════════════════ 2. Spannung ════════════════

async function spannung(page) {
  const faelle = [];
  for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) faelle.push([4, p, q]);
  faelle.push([1, 1, 4], [6, 0, 5], [6, 2, 1], [3, 3, 4], [5, 5, 1], [2, 1, 2]);
  for (const [n, p, q] of faelle) {
    await stelle(page, "us-n", n); await stelle(page, "us-p", p); await stelle(page, "us-q", q);
    // Eigene Rechnung: Die Batterie hebt auf n · 1,5 V, das erste Lämpchen nimmt ein Drittel davon, das zweite den Rest.
    const U0 = n * 1.5, V = [U0, U0, (2 * U0) / 3, (2 * U0) / 3, 0, 0], U = V[p] - V[q], N = "ABCDEF";
    const wo = `Spannung ${n} Zellen, rot ${N[p]}, schwarz ${N[q]}`, roh = await lies(page, "#us-mount"), s = await rollen(page, "#us-mount");
    // Die ersten sechs Striche sind das Gitter (0 bis 10 V); der Pfeil des Unterschieds trägt auch einen Wert.
    const y = (px) => { const g = roh.gitter.slice(0, 6), a = g[0], b = g[g.length - 1]; return a.wert + ((px - a.y) * (b.wert - a.wert)) / (b.y - a.y); };
    const h = s.hoehe[0].z, linie = []; for (let i = 0; i + 1 < h.length; i += 2) linie.push([h[i], y(h[i + 1])]);
    const bei = (x) => { for (let i = 1; i < linie.length; i++) if (linie[i][0] > linie[i - 1][0] && linie[i - 1][0] <= x && x <= linie[i][0]) return linie[i - 1][1] + ((linie[i][1] - linie[i - 1][1]) * (x - linie[i - 1][0])) / (linie[i][0] - linie[i - 1][0]); return NaN; };
    const rot = s.rot[0], sw = s.schwarz[0];
    pruefe(nahe(y(rot.cy), V[p], 0.02) && nahe(y(sw.cy), V[q], 0.02) && nahe(bei(rot.cx), V[p], 0.02) && nahe(bei(sw.cx), V[q], 0.02), `${wo}: die Messspitzen liegen bei ${y(rot.cy).toFixed(2)} und ${y(sw.cy).toFixed(2)} V statt ${V[p]} und ${V[q]} V oder neben der Linie`);
    pruefe(nahe(s.spannungsmesser[0]["data-wert"], U, 1e-9), `${wo}: der Spannungsmesser zeigt ${s.spannungsmesser[0]["data-wert"]} V statt ${U}`);
    if (Math.abs(U) > 1e-9) { const pf = s.unterschied[0]; pruefe(nahe(y(pf.y2) - y(pf.y1), U, 0.03), `${wo}: der Pfeil ist ${(y(pf.y2) - y(pf.y1)).toFixed(2)} V lang`); }
    else pruefe(!s.unterschied, `${wo}: ein Pfeil, obwohl es keinen Unterschied gibt`);
    const bi = await textVon(page, "#us-bilanz"), t = await textVon(page, "#us-text");
    enthaelt(bi, `Anzeige: ${de(V[p])} V − ${de(V[q])} V = ${de(U)} V`, wo); enthaelt(bi, `${de(U0)} V = ${de(U0 / 3)} V + ${de((2 * U0) / 3)} V`, wo);
    enthaelt(await bildText(page, "#us-mount"), `${de(U)} V`, wo);
    const grp = (i) => [0, 0, 1, 1, 2, 2][i], [k, g] = [Math.min(grp(p), grp(q)), Math.max(grp(p), grp(q))];
    enthaelt(t, p === q ? "am selben Punkt" : k === g ? "liegt nur Draht" : k === 0 && g === 1 ? "Spannung an Lämpchen 1" : k === 1 ? "Spannung an Lämpchen 2" : "die ganze Spannung der Batterie", wo);
    pruefe((U < 0) === /Das Minuszeichen sagt/.test(t), `${wo}: der Satz zum Minuszeichen passt nicht`);
    if (Math.abs(U) > 1e-9) enthaelt(t, `gibt dazwischen ${de(Math.abs(U))} J ab`, wo);
  }
}

// ════════════════ 3. Widerstand ════════════════

const lampeMA = (U) => Math.round(420 * Math.exp(0.54 * Math.log(U / 12)));      // Messwerte in ganzen mA
async function widerstand(page) {
  for (const [b, I] of [["d20", (U) => 50 * U], ["d40", (U) => 25 * U], ["gl", lampeMA]]) for (const U of [1, 2, 5, 8, 12]) {
    await waehle(page, "rw-b", b); await stelle(page, "rw-u", U);
    const wo = `Kennlinie ${b} bis ${U} V`, roh = await lies(page, "#rw-mount"), w = welt(roh), mp = pkt(roh, w, "messpunkt"), k = pfad(roh, w, "kennlinie");
    pruefe(mp.length === U && mp.every(([u, i], j) => nahe(u, j + 1, 0.01) && nahe(i, I(j + 1), 0.8)), `${wo}: die Messpunkte liegen falsch`);
    pruefe(nahe(k[0][0], 0, 0.01) && nahe(k[0][1], 0, 0.5) && nahe(k[k.length - 1][0], U, 0.01) && nahe(k[k.length - 1][1], I(U), 1.5) && k.every(([u, i]) => (b === "gl" ? nahe(i, 420 * (u / 12) ** 0.54, 3) : nahe(i, I(u), 0.8))), `${wo}: die Kennlinie stimmt nicht`);
    const v = pfad(roh, w, "vergleich");
    if (b === "d40") pruefe(v.length === 2 && nahe(v[1][1] / v[1][0], 50, 0.1), `${wo}: die Vergleichsgerade ist nicht die von Draht 1`);
    if (b === "gl" && U > 1) pruefe(v.length === 2 && nahe(v[1][1] / v[1][0], I(1), 0.5), `${wo}: die Vergleichsgerade geht nicht durch den ersten Messwert`);
    const tab = await page.evaluate(() => [...document.querySelectorAll("#rw-bilanz tr")].map((r) => [...r.cells].slice(1).map((c) => c.textContent)));
    const R = tab[2].map(z);
    pruefe(tab[0].length === U && tab[1].every((x, j) => z(x) === I(j + 1)) && R.every((x, j) => nahe(x, (1000 * (j + 1)) / I(j + 1), 0.0501)), `${wo}: die Tabelle zeigt ${tab[1].join(", ")} mA und ${tab[2].join(", ")} Ω`);
    pruefe(b === "gl" ? R.every((x, j) => !j || x > R[j - 1]) : new Set(R).size === 1, `${wo}: der Widerstand ${b === "gl" ? "wächst nicht" : "bleibt nicht gleich"}`);
    enthaelt(await textVon(page, "#rw-bilanz"), `${de((1000 * U) / I(U), 1)} Ω`, wo);
    enthaelt(await textVon(page, "#rw-text"), U === 1 ? "Ein Messwert allein" : b === "gl" ? "Das Ohmsche Gesetz gilt hier nicht" : b === "d20" ? "das Ohmsche Gesetz gilt" : "Auch hier gilt das Ohmsche Gesetz", wo);
  }
}

// ════════════════ 4. Draht und Wand ════════════════

async function leiter(page) {
  const punkte = [];
  for (const [stoff, l, A] of [["Konstantan", 5, 0.5], ["Kupfer", 1, 1], ["Kupfer", 10, 0.1], ["Eisen", 4, 0.8], ["Eisen", 7, 0.3], ["Konstantan", 10, 0.1], ["Konstantan", 1, 1], ["Kupfer", 2, 0.6]]) {
    await waehle(page, "rl-s", stoff); await stelle(page, "rl-l", l); await stelle(page, "rl-a", A);
    const wo = `Draht ${stoff}, ${l} m, ${A} mm²`, s = await rollen(page, "#rl-mount"), R = (RHO[stoff] * l) / A, I = 0.1 / R;
    // Wand: λ = 0,8 W/(m·K), 5 cm je Meter Draht, 1 m² je 0,1 mm², 20 K.
    const RW = (0.05 * l) / (0.8 * 10 * A), P = 20 / RW;
    const [dr, wa, bi, bp] = [s.draht[0], s.wand[0], s["strom-I"][0], s["strom-P"][0]];
    punkte.push([l, A, dr.width, dr.height, wa.width, wa.height]);
    pruefe(nahe(bi["data-wert"], I, 1e-6 * I) && nahe(bp["data-wert"], P, 1e-6 * P), `${wo}: ${bi["data-wert"]} A und ${bp["data-wert"]} W statt ${I} und ${P}`);
    // Beide Balken sind gleich lang, im Verhältnis zum größten Wert (kürzester, dickster Draht aus demselben Stoff).
    pruefe(nahe(bi.width, bp.width, 0.01) && nahe(bi.width / 230, I / (0.1 / RHO[stoff]), 1e-3) && nahe(bp.width / 230, P / 3200, 1e-3), `${wo}: die Balken sind ${bi.width} und ${bp.width} lang`);
    const b = await textVon(page, "#rl-bilanz"), bild = await bildText(page, "#rl-mount");
    const iText = I < 1 ? `${de(1000 * I, I < 0.01 ? 2 : 1)} mA` : `${de(I)} A`;
    enthaelt(b, `${de(R, 3)} Ω`, wo); enthaelt(b, iText, wo); enthaelt(b, `${de(P, 1)} W`, wo); enthaelt(bild, iText, wo); enthaelt(bild, `${de(P, 1)} W`, wo);
    enthaelt(bild, `${5 * l} cm Ziegel, ${de(10 * A)} m²`, wo); enthaelt(bild, `${de((100 * A) / l, 1)} % des vollen Balkens`, wo);
    const t = await textVon(page, "#rl-text"), fach = RHO.Konstantan / RHO.Kupfer;
    enthaelt(t, stoff === "Kupfer" ? `den ${de(fach, 0)}-fachen Widerstand` : stoff === "Eisen" ? "etwa sechsmal so stark wie Kupfer" : "Heizdrähte", wo);
  }
  pruefe(nahe(RHO.Eisen / RHO.Kupfer, 6, 0.3), "Eisen hemmt nicht sechsmal so stark wie Kupfer");
  // Maßstab: Länge und Durchmesser² des Drahts, Dicke und Fläche der Wand wachsen im selben Verhältnis.
  const [l0, A0, b0, h0, wb0, wh0] = punkte[0];
  for (const [l, A, b, h, wb, wh] of punkte) pruefe(nahe(b / b0, l / l0, 1e-3) && nahe((h / h0) ** 2, A / A0, 2e-3) && nahe(wb / wb0, l / l0, 1e-3) && nahe(wh / wh0, A / A0, 1e-3), `Draht und Wand: die Zeichnung für ${l} m und ${A} mm² ist nicht maßstäblich`);
}

// ════════════════ 5. Leistung ════════════════

async function leistung(page) {
  for (const [U, R, tm] of [[6, 3, 5], [12, 2, 10], [2, 8, 10], [12, 8, 0], [9, 5, 2.5], [2, 2, 0.5], [11, 7, 7.5], [5, 4, 3]]) {
    await stelle(page, "pl-u", U); await stelle(page, "pl-r", R); await stelle(page, "pl-t", tm);
    const wo = `Leistung ${U} V, ${R} Ω, ${tm} min`, roh = await lies(page, "#pl-mount"), w = welt(roh), s = await rollen(page, "#pl-mount"), P = (U * U) / R;
    const fl = (r) => { const q = s[r][0]; return [w.X(q.x), w.X(q.x + q.width), w.Y(q.y + q.height), w.Y(q.y)]; };
    const g = fl("leistung"), h = fl("halb"), inhalt = (q) => (q[1] - q[0]) * (q[3] - q[2]);
    pruefe(nahe(g[0], 0, 0.01) && nahe(g[1], U, 0.02) && nahe(g[2], 0, 0.01) && nahe(g[3], U / R, 0.01) && nahe(inhalt(g), P, 0.02 * P), `${wo}: das Rechteck hat ${inhalt(g).toFixed(2)} W statt ${P.toFixed(2)}`);
    pruefe(nahe(h[1], U / 2, 0.02) && nahe(h[3], U / R / 2, 0.01) && nahe(inhalt(h), P / 4, 0.02 * P), `${wo}: das kleine Rechteck ist kein Viertel`);
    const ge = pfad(roh, w, "gerade");
    pruefe(ge.length === 2 && nahe(ge[1][1] / ge[1][0], 1 / R, 0.002), `${wo}: die Gerade gehört nicht zu ${R} Ω`);
    // Wasser: 0,2 kg brauchen je Kelvin 838 J.
    const T = 20 + (P * 60 * tm) / 838, th = s.thermometer[0];
    pruefe(nahe(th.height / 2, T, 0.02) && nahe(th["data-wert"], T, 1e-3), `${wo}: das Thermometer zeigt ${(th.height / 2).toFixed(1)} °C statt ${T.toFixed(1)}`);
    const b = await textVon(page, "#pl-bilanz"), t = await textVon(page, "#pl-text");
    enthaelt(b, `${de(U / R)} A`, wo); enthaelt(b, `${de(P, 1)} W`, wo); enthaelt(b, `${de(P * 60 * tm, 0)} J`, wo); enthaelt(b, `${de(T - 20, 1)} K, also ${de(T, 1)} °C`, wo);
    enthaelt(t, tm === 0 ? "Noch ist keine Energie geflossen" : `ein Viertel der Leistung, ${de(P / 4, 1)} W`, wo);
    enthaelt(await bildText(page, "#pl-mount"), `${de(P, 1)} W`, wo);
  }
  const ticks = await page.evaluate(() => [...document.querySelectorAll("#pl-mount .sk-achsentext")].map((t) => [t.textContent, Number(t.getAttribute("y"))]).slice(-6));
  pruefe(ticks.every(([t, y]) => nahe(270 - 2 * Number(t) + 4, y, 0.01)), "Leistung: die Skala des Thermometers passt nicht zu seinem Balken");
}

// ════════════════ 6. Sicherheit ════════════════

async function sicherheit(page) {
  const OHM = { 230: { trocken: 2000, nass: 1000 }, 24: { trocken: 6000, nass: 3000 } };
  for (const U of ["230", "24"]) for (const haut of ["trocken", "nass"]) for (const schutz of ["ohne", "leiter", "fi"]) {
    if (U === "230") { await waehle(page, "kb-u", U); await waehle(page, "kb-h", haut); await waehle(page, "kb-s", schutz); }
    else { await waehle(page, "kb-u", "230"); await waehle(page, "kb-s", schutz); await waehle(page, "kb-h", haut); await waehle(page, "kb-u", "24"); }
    const wo = `Sicherheit ${U} V, ${haut}, ${schutz}`, s = await rollen(page, "#kb-mount");
    const sperre = await page.evaluate(() => { const e = document.getElementById("kb-s"); return [e.disabled, e.value]; });
    pruefe(sperre[0] === (U === "24") && sperre[1] === (U === "24" ? "ohne" : schutz), `${wo}: die Auswahl der Schutzmaßnahme steht auf „${sperre[1]}“, gesperrt ${sperre[0]}`);
    const art = sperre[1], voll = (1000 * Number(U)) / OHM[U][haut], I = art === "leiter" ? 0 : voll;
    // Zehnerleiter: gleiche Abstände je Zehnerpotenz, daran den Wert ablesen.
    const sp = s.sprosse.map((q) => [q["data-wert"], q.y1]).sort((a, b) => a[0] - b[0]);
    pruefe(sp.length === 5 && sp.every(([v], i) => nahe(v, 10 ** (i - 1), 1e-9)) && sp.every(([, y], i) => !i || nahe(sp[i - 1][1] - y, 75, 0.02)), `${wo}: die Sprossen stehen nicht bei Zehnerpotenzen in gleichen Abständen`);
    const mA = (y) => 0.1 * 10 ** ((sp[0][1] - y) / 75);
    if (I > 0) pruefe(nahe(mA(s.wert[0].cy) / I, 1, 0.005) && nahe(s.koerperstrom[0]["data-wert"], I, 1e-9), `${wo}: auf der Leiter stehen ${mA(s.wert[0].cy).toFixed(1)} mA statt ${I}`);
    else pruefe(!s.wert && !s.koerperstrom && nahe(s.fehlerstrom[0]["data-wert"], 460, 1e-9), `${wo}: mit Schutzleiter fließt noch ein Strom durch den Körper, oder der Fehlerstrom fehlt`);
    const zo = s.zone.map((q) => [mA(q.y + q.height), mA(q.y), (q.klasse.match(/gruen|gelb|orange|rot/) || [])[0]]).sort((a, b) => a[0] - b[0]);
    const SOLL = [[0.1, 0.5, "gruen"], [0.5, 10, "gelb"], [10, 50, "orange"], [50, 1000, "rot"]];
    pruefe(zo.length === 4 && zo.every(([u, o, f], i) => nahe(u / SOLL[i][0], 1, 0.005) && nahe(o / SOLL[i][1], 1, 0.005) && f === SOLL[i][2]), `${wo}: die Zonen reichen ${zo.map((q) => `${q[0].toFixed(1)}–${q[1].toFixed(1)}`).join(", ")}`);
    const b = await textVon(page, "#kb-bilanz"), t = await textVon(page, "#kb-text");
    if (art === "leiter") { enthaelt(b, "= 460 A. Die Sicherung schaltet sofort ab", wo); enthaelt(b, "Strom durch den Körper: 0 mA", wo); enthaelt(t, "über den Schutzleiter zur Erde", wo); }
    else { enthaelt(b, `= ${de(voll / 1000, 3)} A = ${de(voll)} mA`, wo); if (art === "fi") enthaelt(b, `hin ${de(10000 + voll)} mA, zurück 10.000 mA. Es fehlen ${de(voll)} mA, mehr als 30 mA`, wo); }
    if (art === "ohne") pruefe((voll > 50) === /Lebensgefahr/.test(t), `${wo}: ${voll} mA, der Text sagt „${t.slice(0, 80)}“`);
    if (art === "ohne" && U === "24") pruefe(voll < 10 && /kann loslassen|man loslassen kann/.test(t), `${wo}: bei ${voll} mA kann man ${voll < 10 ? "" : "nicht mehr "}loslassen`);
  }
}

// ════════════════ 7. Temperatur (optional) ════════════════

// Bloch und Grüneisen: Widerstand eines reinen Metalls aus den Gitterschwingungen, Debye-Temperatur von Kupfer rund 330 K.
function bloch(K) {
  const TH = 330, n = 400, o = TH / K; let S = 0;
  for (let i = 1; i <= n; i++) { const x = (o * (i - 0.5)) / n; S += (x ** 5 / ((Math.exp(x) - 1) * (1 - Math.exp(-x)))) * (o / n); }
  return (K / TH) ** 5 * S;
}
async function temperatur(page) {
  const stand = async () => { const roh = await lies(page, "#tp-mount"), w = welt(roh), p = pkt(roh, w, "stellung")[0]; return { roh, w, p }; };
  await waehle(page, "tp-s", "kupfer");
  for (const T of [-270, -230, -200, -150, -50, 20, 60, 100]) {
    await stelle(page, "tp-t", T);
    const { roh, w, p } = await stand(), soll = 0.0012 + bloch(T + 273) / bloch(293), wo = `Kupfer bei ${T} °C`;
    pruefe(nahe(p[0], T, 1) && nahe(p[1], soll, 0.02 + 0.02 * soll), `${wo}: ${p[1].toFixed(3)} statt ${soll.toFixed(3)}`);
    const k = pfad(roh, w, "verlauf-0");
    pruefe(k.length > 100 && k.every((q, i) => !i || q[1] >= k[i - 1][1] - 0.003), `${wo}: die Kurve steigt nicht`);
    enthaelt(await textVon(page, "#tp-text"), T < -200 ? "winzig, aber nicht null" : "desto heftiger schwingen seine Atome", wo);
  }
  pruefe(nahe((bloch(303) - bloch(293)) / bloch(293), 0.04, 0.003), "Kupfer: der Widerstand steigt nicht um etwa 4 % je 10 °C");
  await waehle(page, "tp-s", "heiss");
  for (const T of [-20, 0, 20, 25, 60, 100]) {
    await stelle(page, "tp-t", T);
    const { p } = await stand(), soll = Math.exp(3950 / (T + 273) - 3950 / 293);
    pruefe(nahe(p[1], soll, 0.06), `Heißleiter bei ${T} °C: ${p[1].toFixed(2)} statt ${soll.toFixed(2)}`);
    const bi = await textVon(page, "#tp-bilanz"), st = soll >= 0.1 ? 2 : 3;
    enthaelt(bi, `${de(soll, st)}-mal`, `Heißleiter bei ${T} °C`);
  }
  // Unter −20 °C verließe die Kurve das Bild: Der Regler geht zurück, statt mit einem anderen Wert zu rechnen.
  const v = await setzeRegler(page, "tp-t", -100);
  pruefe(v === -20 && /^Bei −20 °C/.test(await textVon(page, "#tp-bilanz")), `Heißleiter: der Regler steht auf ${v} statt −20`);
  await waehle(page, "tp-s", "supra");
  for (const T of [-270, -185, -180, -100, 20, 100]) {
    await stelle(page, "tp-t", T);
    const { roh, w, p } = await stand(), soll = T <= -185 ? 0 : (T + 273) / 293, wo = `Supraleiter bei ${T} °C`;
    pruefe(nahe(p[1], soll, 0.01), `${wo}: ${p[1].toFixed(3)} statt ${soll.toFixed(3)}`);
    const a = pfad(roh, w, "verlauf-0"), b = pfad(roh, w, "verlauf-1");
    pruefe(a.every(([, y]) => nahe(y, 0, 0.005)) && nahe(a[a.length - 1][0], -181, 1) && nahe(b[0][0], -181, 1) && nahe(b[0][1], 0, 0.005) && nahe(b[1][1], 92 / 293, 0.01) && nahe(b[1][0], b[0][0], 0.01), `${wo}: der Sprung liegt nicht bei −181 °C`);
    const bi = await textVon(page, "#tp-bilanz"), t = await textVon(page, "#tp-text");
    enthaelt(bi, soll === 0 ? "ist der Widerstand null." : `${de(soll)}-mal so groß`, wo); enthaelt(t, soll === 0 ? "Unterhalb der Sprungtemperatur ist der Widerstand null" : "Oberhalb von etwa −181 °C", wo);
  }
}

// ════════════════ Tabelle und Beispiele ════════════════

async function beispiele(page) {
  const hat = async (sec, art, liste, n = 0) => { const t = await kasten(page, sec, art, n); for (const x of liste) pruefe(t.includes(x), `Beispiel in ${sec} (${art}): „${x}“ fehlt — „${t.slice(0, 320)}“`); };
  const tab = await page.evaluate(() => [...document.querySelector("#tab-rho").rows].map((r) => [...r.cells].slice(1).map((c) => c.textContent.trim())));
  pruefe(tab[0].join() === Object.keys(RHO).join() && tab[1].every((x, i) => z(x) === RHO[tab[0][i]]), `Tabelle der Stoffe: ${tab.map((r) => r.join(" ")).join(" / ")}`);
  await hat("sec-stromstaerke", "beispiel-box", [`6,2 A − 0,4 A − 0,1 A = ${de(6.2 - 0.5)} A`, `= ${de(6.2 * 60)} C`]);
  await hat("sec-spannung", "beispiel-box", [`12 V − 5 V = ${12 - 5} V`, "7 J ab und im Lüfter 5 J"]);
  await hat("sec-widerstand", "beispiel-box", [`${lampeMA(1)} mA = 0,11 A`, `≈ ${de(1 / 0.11, 1)} Ω`, `${lampeMA(12)} mA = 0,42 A`, `≈ ${de(12 / 0.42, 1)} Ω, dreimal so viel`]);
  pruefe(nahe(12 / 0.42 / (1 / 0.11), 3, 0.2), "Beispiel Glühlampe: der Widerstand ist nicht dreimal so groß");
  const Rk = (RHO.Kupfer * 50) / 1.5;
  await hat("sec-leiter", "beispiel-box", [`≈ ${de(Rk)} Ω`, `≈ 0,57 Ω · 10 A = ${de(0.57 * 10)} V`]);
  await hat("sec-leistung", "beispiel-box", [`= ${2300 / 230} A`, `= ${230 / 10} Ω`, `= ${de(2300 * 180)} J = 414 kJ`, `≈ ${de(414 / (4.19 * 1.2), 0)} K`, `von ${100 - 82} °C auf 100 °C`]);
  await hat("sec-leistung", "achtung-box", [`etwa ${1000 / 4} W`]);
  await hat("sec-sicherheit", "beispiel-box", [`= ${690 / 230} A = 3000 mA`, `Es fehlen ${3000 - 2955} mA`]);
  await hat("sec-temperatur", "beispiel-box", [`= ${3 * 4} % mehr`, `= ${de(1.12 * 2)} Ω`]);
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 7, {
    "quiz-stromstaerke": (o) => { const m = o.match(/^Dort fließen ([\d,]+) A/); return !!m && nahe(z(m[1]), 0.8 - 0.3, 1e-9); },
    "quiz-spannung": (o) => nahe(z(o.replace(" V", "")), 9 - 3.5, 1e-9),
    "quiz-widerstand": (o) => { const m = o.match(/von (\d+) Ω auf (\d+) Ω/); return !!m && Number(m[1]) === 2 / 0.1 && Number(m[2]) === 6 / 0.2; },
    "quiz-leiter": (o) => /bleibt gleich/.test(o) && 2 / 2 === 1,
    "quiz-leistung": (o) => { const m = o.match(/^(\d+) W$/); return !!m && Number(m[1]) === 12 * 12 / (6 * 6 / 9); },
    "quiz-sicherheit": (o) => /viel weniger als 16 A fließen/.test(o),
    "quiz-temperatur": (o) => /Heißleiter/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 574, 299, 74, 517, 180, 55, 292, 267, 346, 132, 115, 174.
const SCHRANKE = [16, 15, 12, 16, 14, 11, 15, 15, 15, 13, 13, 14];
async function aufgaben(page) {
  const c = 4.19;
  const auf = [
    ["E1 Knotenregel", (f) => {
      const m = f.match(/misst man ([\d,]+) A\. Durch .+? fließen (\d+) mA, durch .+? (\d+) mA/);
      if (!m) return null;
      const I = z(m[1]), a = Number(m[2]), b = Number(m[3]), x = (1000 * I - a - b) / 1000;
      return { richtig: x, toleranz: 0.0051, falsch: [[I - a / 1000, "zweite Verbraucher"], [I - b / 1000, "erste Verbraucher"], [I + (a + b) / 1000, "Abziehen"], [I - (a + b) / 100, "1000 mA, nicht 100"], [(a + b) / 1000, "die beiden anderen"]] };
    }],
    ["E2 Widerstand", (f) => {
      const m = f.match(/liegt an ([\d,]+) V\. Der Strommesser zeigt ([\d.,]+) mA/);
      if (!m) return null;
      const U = z(m[1]), I = z(m[2]) / 1000;
      return { richtig: U / I, toleranz: 0.051, falsch: [[U / I / 1000, "in Ampere"], [I / U, "Umgekehrt"], [U * I, "ist die Leistung"]] };
    }],
    ["E3 Typenschild", (f) => {
      const m = f.match(/230 V, ([\d.]+) W/);
      if (!m) return null;
      const P = z(m[1]);
      return { richtig: P / NETZ, toleranz: 0.021, falsch: [[NETZ / P, "Umgekehrt"], [NETZ * P, "Teilen"], [NETZ / (P / NETZ), "der Widerstand"]] };
    }],
    ["M1 Maschenregel", (f) => {
      const m = f.match(/Netzteil mit (\d+) V\. Am ersten misst man ([\d,]+) V, am zweiten ([\d,]+) V\. .* Ladung von (\d+) C/);
      if (!m) return null;
      const [U, a, b, Q] = m.slice(1).map(z), x = U - a - b;
      return { felder: [x, x * Q], toleranz: 1e-6, falschFelder: [[0, U - a, "Auch am zweiten"], [0, U - b, "Auch am ersten"], [0, a + b, "ersten beiden"], [0, U + a + b, "Abziehen"], [1, x, "einziges Coulomb"], [1, U * Q, "auf dem ganzen Umlauf"], [1, x / Q, "Malnehmen"]] };
    }],
    ["M2 Heizdraht", (f) => {
      const m = f.match(/ist ([\d,]+) m lang und hat einen Querschnitt von ([\d,]+) mm²\. Er wird an (\d+) V/);
      if (!m) return null;
      const [l, A, U] = m.slice(1).map(z), R = (RHO.Konstantan * l) / A;
      return { felder: [R, U / R], toleranz: 1e-6, falschFelder: [[0, (0.5 * A) / l, "vertauscht"], [0, 0.5 * l * A, "Durch den Querschnitt"], [0, l / A, "spezifische Widerstand"], [1, R / U, "Umgekehrt"], [1, U * R, "Teilen"], [1, (U * U) / R, "ist die Leistung"]] };
    }],
    ["M3 Körperstrom", (f) => {
      const m = f.match(/steht unter (\d+) V\. .* Widerstand ([\d.]+) Ω\./);
      if (!m) return null;
      const U = z(m[1]), R = z(m[2]);
      return { felder: [(1000 * U) / R, R / 100], toleranz: 1e-6, falschFelder: [[0, U / R, "in Ampere"], [0, R / U, "Umgekehrt"], [0, (100 * U) / R, "1000 mA, nicht 100"], [1, 10 * R, "Rechne mit Ampere"], [1, R / 10, "nicht 0,1 A"]] };
    }],
    ["S1 Glühlampe", (f) => {
      const m = f.match(/bei ([\d,]+) V ([\d.,]+) mA und bei (\d+) V ([\d.,]+) mA/);
      if (!m) return null;
      const [u, i, U, I] = m.slice(1).map(z), r = (1000 * u) / i, R = (1000 * U) / I, x = (i * U) / u;
      pruefe(R > 1.4 * r, "S1: der Widerstand der Glühlampe steigt kaum");
      return { felder: [r, R, x], toleranz: 1e-6, falschFelder: [[0, r / 1000, "in Ampere"], [0, 1 / r, "Umgekehrt"], [1, R / 1000, "in Ampere"], [1, r, "nur, wenn das Ohmsche Gesetz"], [1, (1000 * (U - u)) / (I - i), "mit den ganzen Werten"], [2, I, "Das ist der Messwert"], [2, i, "mehr Strom fließen"], [2, i + U - u, "gleicher Faktor"]] };
    }],
    ["S2 Drahtlänge", (f) => {
      const m = f.match(/\(ρ = ([\d,]+) Ω·mm²\/m\) mit ([\d,]+) mm² Querschnitt\. .* misst man ([\d,]+) Ω/);
      if (!m) return null;
      const [rho, A, R] = m.slice(1).map(z), l = (R * A) / rho;
      pruefe(Object.values(RHO).includes(rho), `S2: ρ = ${rho} steht nicht in der Tabelle`);
      return { richtig: l, toleranz: 0.26, falsch: [[(R * rho) / A, "nicht umgekehrt"], [R / rho, "Der Querschnitt fehlt"], [R * A, "spezifische Widerstand fehlt"], [R / (rho * A), "Mit dem Querschnitt malnehmen"]] };
    }],
    ["S3 Wasser", (f) => {
      const m = f.match(/liegt an (\d+) V, und es fließen ([\d,]+) A\. Er soll ([\d,]+) kg Wasser um (\d+) K/);
      if (!m) return null;
      const [U, I, kg, dT] = m.slice(1).map(z), P = U * I, E = c * kg * dT, t = (1000 * E) / P / 60;
      return { felder: [P, E, t], toleranz: 1e-6, falschFelder: [[0, U / I, "der Widerstand"], [0, U + I, "Malnehmen"], [1, kg * dT, "Wärmekapazität"], [1, c * dT, "Die Masse fehlt"], [2, 60 * t, "Sekunden"], [2, t / 1000, "Kilojoule und Watt"], [2, P / E, "Umgekehrt"]] };
    }],
    ["K1 Reise", (f) => {
      const m = f.match(/nimmt hier ([\d.]+) W auf\. .* nur (\d+) V/);
      if (!m) return null;
      const P = z(m[1]), V = z(m[2]), R = NETZ / (P / NETZ), p = V * (V / R);
      return { felder: [R, p, P / p], toleranz: 1e-6, falschFelder: [[0, NETZ / P, "Erst die Stromstärke"], [0, P / NETZ, "die Stromstärke in Ampere"], [1, (P * V) / NETZ, "Auch die Stromstärke"], [1, V / R, "Das ist die Stromstärke"], [1, P, "weniger Strom"], [2, NETZ / V, "stärker als die Spannung"], [2, p / P, "Umgekehrt"]] };
    }],
    ["K2 FI", (f) => {
      const m = f.match(/\(230 V, ([\d.]+) W\) hat einen Defekt.* beträgt ([\d.]+) Ω/);
      if (!m) return null;
      const P = z(m[1]), R = z(m[2]), I = P / NETZ, x = NETZ / R;
      pruefe(1000 * x > 30, "K2: der Fehlerstrom löst den FI-Schalter nicht aus");
      return { felder: [1000 * x, I + x, 16 - I - x], toleranz: 1e-6, falschFelder: [[0, x, "in Ampere"], [0, R / NETZ, "Umgekehrt"], [0, 100 * x, "1000 mA, nicht 100"], [1, I, "durch das Gerät"], [1, I - x, "Der Fehlerstrom kommt dazu"], [1, I + 1000 * x, "zuerst in Ampere"], [2, I + x - 16, "Umgekehrt abziehen"], [2, 16 - 1000 * x, "zuerst in Ampere"]] };
    }],
    ["K3 Kabeltrommel", (f) => {
      const m = f.match(/An einer (\d+) m langen Kabeltrommel hängt .+? \(230 V, ([\d.]+) W\)\. .* haben ([\d,]+) mm² Querschnitt/);
      if (!m) return null;
      const [L, P, A] = m.slice(1).map(z), R = (0.017 * L * 2) / A, I = P / NETZ;
      return { felder: [R, R * I, R * I * I], toleranz: 1e-6, falschFelder: [[0, R / 2, "zwei Adern"], [0, (0.017 * A) / (2 * L), "vertauscht"], [1, R, "Das ist der Widerstand"], [1, NETZ - R * I, "bleibt für das Gerät"], [1, (R * I) / 2, "zwei Adern"], [2, R * I, "Das ist die Spannung"], [2, P, "Leistung des Geräts"], [2, (R * I * I) / 2, "zwei Adern"], [2, P - R * I * I, "beim Gerät ankommt"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, loesung: true });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-stromstaerke", "sec-spannung", "sec-widerstand", "sec-leiter", "sec-leistung", "sec-sicherheit", "sec-temperatur"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 7, brot: "1. Größen des elektrischen Stromkreises",
    klasse: 10, einheit: "stromkreis", einheitKarte: "2. Gesetzmäßigkeiten im elektrischen Stromkreis", praefix: "sk",
    karten: [["physik/klasse-10/stromkreis/index.html", "groessen.html", "1. Größen des elektrischen Stromkreises"]],
    optional: ["sec-temperatur"], optionalKaesten: ["Zu Thema 1: Supraleiter und Halbleiter"],
    nurOptional: /Supraleiter|Halbleiter|Heißleiter|Sprungtemperatur|gemischte/,
    formeln: ["Knotenregel", "Maschenregel", "Ohmsches Gesetz", "R = ρ ·", "P = U · I", "FI-Schalter"],
    groessen: [["I", /Die Stromstärke I sagt/], ["Q", /wie viel Ladung Q in jeder Sekunde/], ["t", /I = Q : t mit der Zeit t/], ["C", /in Coulomb \(C\)/], ["U", /Die Spannung U sagt/], ["V", /das Volt \(V\)/],
      ["J/C", /1 V = 1 J\/C/], ["mA", /in Milliampere \(1 mA = 0,001 A\)/], ["R", /Der Quotient R = U : I heißt Widerstand/], ["Ω", /das Ohm \(Ω, griechisch Omega\)/], ["ρ", /spezifische Widerstand ρ/], ["l", /mit der Länge l =/],
      ["P", /einen Energiestrom P an, gemessen in Watt/], ["W", /in Watt \(1 W = 1 J\/s\)/], ["λ", /Wärmeleitfähigkeit λ/], ["ΔT", /der Temperaturunterschied ΔT/], ["E", /kommt die Energie E = P · t zusammen/], ["c", /E = c · m · ΔT mit der Masse m und der spezifischen Wärmekapazität c/]],
  });
  // Kein Vorgriff: Reihen- und Parallelschaltung kommen in Thema 2, der Wirkungsgrad im nächsten Themenfeld.
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/[Rr]eihenschaltung|[Pp]arallel|in Reihe|Ersatzwiderstand|Gesamtwiderstand|Vorwiderstand|Kurzschluss|Wirkungsgrad|[Ee]xponential|[Ll]ogarithm/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["strom", strom], ["spannung", spannung], ["widerstand", widerstand], ["leiter", leiter], ["leistung", leistung], ["sicherheit", sicherheit],
  ["temperatur", temperatur], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben", aufgaben],
], ".sk-kurve, .sk-achse, .sk-hilfe, .sk-boden, .sk-rahmen, .sk-flaeche, .sk-leitung, .sk-mensch, .sk-pol", async (page) => {
  await waehle(page, "rw-b", "gl"); await setzeRegler(page, "rw-u", 12); await waehle(page, "kb-s", "leiter"); await waehle(page, "rl-s", "Kupfer");
});
