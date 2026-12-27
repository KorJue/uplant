// Fachliche Prüfung: Physik, Klasse 9, Spannung und Induktion, Thema 3 „Bereitstellung und Nutzung von Energie“.
//
// Nachgerechnet wird mit eigenen Formeln und eigenen Tabellenwerten, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. KRAFTWERK: das Energieflussdiagramm mit festem Maßstab — jedes Band so hoch wie seine Energie, an jeder Stufe
//      Band davor = Band danach + Abwärme, kein Stück doppelt; W_nutz = η · W_ein, Leistung, Summe = W_ein.
//   2. SOLARANLAGE: Jahresertrag 1000 kWh/(m² · a) · A · η, die zwölf Monatsbalken aus den Anteilen, der Verbrauch,
//      Überschuss und die Monate mit zu wenig Ertrag.
//   3. SPEICHER: W = m · g · h in MWh, 75 % zurück, Haushalte für einen Tag; Balken und Höhenmaß aus dem SVG.
//   4. HAUSHALT: acht Geräte mit eigenen Leistungen und Zeiten, W = P · t am Tag und im Jahr, Kosten, die Summe, die Balken im
//      festen Maßstab und der Trägerwechsel; ein neues Gerät beginnt bei seiner typischen Zeit, und der Regler steht dort.
//   5. CO₂: Messpunkte, Steigungsdreieck und mittlerer Anstieg; von Jahrzehnt zu Jahrzehnt schneller, die letzten drei Jahre
//      etwas langsamer — wie die Seite sagt.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, r2, trifft, lies, welt, weltY, pkt, pfad, rolle, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;

// Ein Regler muss jede Stellung erreichen, an der die Prüfung rechnet — auch die Anschläge. Rechnete sie stillschweigend
// mit dem Wert weiter, auf dem er hängen bleibt, fiele eine verkürzte Reglerspanne nie auf.
async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const SEITE = "/physik/klasse-9/spannung-und-induktion/energie.html";
const G = 9.81;

// Eigene Tabellenwerte: Wirkungsgrad und Abwärme an Kessel/Reaktor, Kühlturm, Generator (typische, gerundete Anteile).
const KW = { braunkohle: [0.4, [0.1, 0.48, 0.02]], steinkohle: [0.45, [0.09, 0.44, 0.02]], gud: [0.6, [0.06, 0.32, 0.02]], kern: [0.33, [0.02, 0.63, 0.02]] };
const PV = [2.5, 4.5, 8, 11.5, 13.5, 13.5, 13.5, 12, 9, 6, 3.5, 2.5];
const VB = [9.5, 8.5, 8.5, 8, 7.5, 7, 7, 7.5, 8, 8.5, 9.5, 10.5];
// NOAA, Mauna Loa, Jahresmittel (316,91; 325,68; 338,76; 354,45; 369,71; 389,90; 414,24; 421,08 ppm), auf ganze ppm gerundet.
const CO2 = [[1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414], [2023, 421]];

// ════════════════ 1. Kraftwerk ════════════════

async function kraftwerk(page) {
  for (const art of Object.keys(KW)) for (const ew of [500, 1250, 2500, 3000]) {
    await waehle(page, "kw-art", art);
    const ein = await stelle(page, "kw-ein", ew), [eta, verl] = KW[art], wo = `Kraftwerk ${art}, ${ein} MJ`;
    pruefe(nahe(eta + verl.reduce((a, b) => a + b, 0), 1, 1e-12), `${wo}: die eigenen Anteile ergeben nicht 1`);
    const s = await lies(page, "#kw-mount");
    const band = [0, 1, 2, 3].map((i) => s.rects.find((r) => r.rolle === `band-${i}`)), los = [0, 1, 2].map((i) => s.rects.find((r) => r.rolle === `verlust-${i}`));
    pruefe(band.every(Boolean) && los.every(Boolean), `${wo}: Bänder fehlen`);
    if (!band.every(Boolean) || !los.every(Boolean)) continue;
    // Fester Maßstab: 3000 MJ sind 160 Bildpunkte.
    const k = 160 / 3000;
    let rest = ein;
    for (let i = 0; i < 4; i++) {
      pruefe(nahe(band[i].h, rest * k, 0.002) && nahe(band[i].y, band[0].y, 1e-6), `${wo}: Band ${i} ist ${band[i].h.toFixed(2)} statt ${(rest * k).toFixed(2)} Bildpunkte hoch`);
      if (i < 3) {
        const w = verl[i] * ein;
        // Die Abwärme hängt unten am Band, so breit wie ihre Energie, und das nächste Band beginnt an derselben Stelle.
        pruefe(nahe(los[i].b, w * k, 0.002) && nahe(los[i].x, band[i + 1].x, 1e-6) && nahe(los[i].y, band[0].y + (rest - w) * k, 0.002) && nahe(band[i].x + band[i].b, band[i + 1].x, 0.002),
          `${wo}: die Abwärme an Stufe ${i + 1} (${w} MJ) hängt nicht richtig am Band`);
        const t = s.texte.find((x) => x.rolle === `verlust-text-${i}`);
        pruefe(!!t && trifft(t.text.replace(/ MJ$/, ""), w, 0), `${wo}: die Abwärme an Stufe ${i + 1} ist mit „${t && t.text}“ beschriftet`);
        rest -= w;
      }
    }
    pruefe(nahe(rest, eta * ein, 1e-9), `${wo}: übrig bleiben nicht η · W_ein`);
    const B = (r) => rolle(page, "#kw-bilanz", r);
    pruefe(trifft(await B("wnutz"), eta * ein, 0) && trifft(await B("p"), eta * ein, 0) && trifft(await B("wab"), (1 - eta) * ein, 0) && trifft(await B("summe"), ein, 0), `${wo}: die Bilanz stimmt nicht`);
  }
  const bsp = await kasten(page, "sec-kraftwerk");
  pruefe(bsp.includes("0,40 · 2500 MJ = 1000 MJ") && bsp.includes("1000 MW") && bsp.includes("1500 MJ") && nahe(0.4 * 2500, 1000, 1e-9), "Kraftwerk: das Beispiel rechnet falsch");
}

// ════════════════ 2. Solaranlage ════════════════

async function solar(page) {
  pruefe(nahe(PV.reduce((a, b) => a + b, 0), 100, 1e-9) && nahe(VB.reduce((a, b) => a + b, 0), 100, 1e-9), "Solar: die eigenen Monatsanteile ergeben nicht 100 %");
  for (const eta of ["0.12", "0.16", "0.2"]) for (const aw of [10, 20, 30, 45, 60]) {
    await waehle(page, "pv-eta", eta);
    const A = await stelle(page, "pv-a", aw), et = Number(eta), W = 1000 * A * et, wo = `Solar ${A} m², ${et * 100} %`;
    const D = await lies(page, '#pv-mount g[data-diagramm="monate"]'), w = weltY(D);
    const hoehe = (r) => w.Y(r.y) - w.Y(r.y + r.h);
    let knapp = 0;
    for (let m = 1; m <= 12; m++) {
      const e = (W * PV[m - 1]) / 100, v = (3500 * VB[m - 1]) / 100;
      knapp += e < v;
      const re = D.rects.filter((r) => r.rolle === "ertrag")[m - 1], rv = D.rects.filter((r) => r.rolle === "verbrauch")[m - 1];
      pruefe(!!re && !!rv && nahe(hoehe(re), e, 2) && nahe(hoehe(rv), v, 2) && re.x < rv.x, `${wo}: im Monat ${m} zeigen die Balken nicht ${e} kWh Ertrag und ${v} kWh Verbrauch`);
    }
    const B = (r) => rolle(page, "#pv-bilanz", r);
    pruefe(trifft(await B("w"), W, 0) && trifft(await B("diff"), Math.abs(W - 3500), 0) && trifft(await B("knapp"), knapp, 0), `${wo}: die Bilanz nennt ${await B("w")} kWh, ${await B("diff")} kWh und ${await B("knapp")} knappe Monate statt ${W}, ${Math.abs(W - 3500)} und ${knapp}`);
    const bil = await page.evaluate(() => document.getElementById("pv-bilanz").innerText);
    pruefe(bil.includes(W >= 3500 ? "Überschuss" : "Fehlbetrag"), `${wo}: Überschuss und Fehlbetrag verwechselt`);
    // Der Text sagt, was die Balken zeigen: Plusenergiehaus nur mit Überschuss, „im Sommer zu viel“ nur, wenn es solche
    // Monate gibt, „Trotzdem“ nur nach einem Überschuss.
    const txt = await page.evaluate(() => document.getElementById("pv-text").innerText);
    pruefe((W >= 3500) === /Plusenergiehaus/.test(txt) && (knapp < 12 || !/zu viel/.test(txt)) && (W >= 3500 || !/Trotzdem/.test(txt)) && (knapp > 0 || /Sogar im Dezember/.test(txt)) && (knapp === 0 || txt.includes(String(knapp === 12 ? "In keinem Monat" : W >= 3500 ? knapp : 12 - knapp))),
      `${wo}: der Text passt nicht zu den Balken (${knapp} knappe Monate, ${W} kWh) — „${txt}“`);
  }
  const bsp = await kasten(page, "sec-regenerativ");
  pruefe(bsp.includes("1000 kWh/m² · 30 m² · 0,16 = 4800 kWh") && bsp.includes("120 kWh") && bsp.includes("367,5 kWh") && nahe(4800 * 0.025, 120, 1e-9) && nahe(3500 * 0.105, 367.5, 1e-9), "Solar: das Beispiel rechnet falsch");
}

// ════════════════ 3. Speicher ════════════════

async function speicher(page) {
  for (const [vw, hw] of [[12, 300], [1, 100], [6, 450], [12, 600], [3, 250], [9, 150]]) {
    const V = await stelle(page, "ps-v", vw), h = await stelle(page, "ps-h", hw), wo = `Speicher ${V} Mio. m³, ${h} m`;
    const W = V * 1e6 * 1000 * G * h, mwh = W / 3.6e6 / 1000, zur = 0.75 * mwh, hh = (zur * 1000) / (3500 / 365);
    const B = (r) => rolle(page, "#ps-bilanz", r);
    pruefe(trifft(await B("mwh"), mwh, 1) && trifft(await B("zurueck"), zur, 1) && nahe(z(await B("haushalte")), hh, 500.01), `${wo}: die Bilanz stimmt nicht (${mwh} MWh, ${zur} MWh, etwa ${Math.round(hh)} Haushalte)`);
    const D = await lies(page, '#ps-mount g[data-diagramm="energie"]'), w = weltY(D);
    // Die Balken stehen auf der Achse; ihr Fuß liegt bis auf das Runden der Bildpunkte (y auf 0,01, Höhe auf 0,001) bei 0.
    const g = D.rects.find((r) => r.rolle === "gespeichert"), r = D.rects.find((x) => x.rolle === "zurueck");
    pruefe(!!g && !!r && nahe(w.Y(g.y), mwh, 40) && nahe(w.Y(r.y), zur, 40) && nahe(w.Y(g.y + g.h), 0, 1), `${wo}: die Balken zeigen nicht ${mwh} und ${zur} MWh`);
    const s = await lies(page, "#ps-mount");
    const hl = s.linien.find((x) => x.rolle === "h"), wasser = s.rects.find((x) => x.rolle === "wasser-oben");
    // 600 m sind 200 Bildpunkte; das obere Becken ist bei 12 Mio. m³ voll (28 Bildpunkte Wasser).
    pruefe(!!hl && nahe(Math.abs(hl.y2 - hl.y1), (h * 200) / 600, 0.02), `${wo}: das Höhenmaß ist nicht ${h} m lang`);
    pruefe(!!wasser && nahe(wasser.h, (28 * V) / 12, 0.002), `${wo}: das obere Becken zeigt nicht ${V} von 12 Mio. m³`);
  }
  const bsp = await kasten(page, "sec-speicher");
  pruefe(bsp.includes("9.810.000 kWh = 9810 MWh") && bsp.includes("≈ 7358 MWh") && bsp.includes("767.000 Haushalte") && nahe(1.2e10 * G * 300 / 3.6e6, 9.81e6, 1e-3) && nahe(0.75 * 9810, 7357.5, 1e-9) && nahe(7357500 / (3500 / 365), 767000, 500), "Speicher: das Beispiel rechnet falsch");
}

// ════════════════ 4. Haushalt ════════════════

// Eigene Tabelle: Leistung in W, die sieben Zeiten in min, die typische Zeit, ein Wort aus dem Träger hinter dem Gerät.
const HH = {
  herd: ["Herdplatte", 2000, [0, 6, 12, 18, 30, 45, 60], 30, /Topf/], kocher: ["Wasserkocher", 2000, [0, 6, 12, 18, 24, 30, 36], 6, /Wasser/],
  foehn: ["Föhn", 1500, [0, 6, 12, 18, 24, 30, 36], 6, /Luft/], konsole: ["Spielkonsole", 200, [0, 60, 120, 180, 240, 300, 360], 120, /Luft/],
  tv: ["Fernseher", 100, [0, 60, 120, 180, 240, 300, 360], 180, /Licht/], router: ["WLAN-Router", 10, [0, 240, 480, 720, 960, 1200, 1440], 1440, /Funk/],
  gluehlampe: ["Glühlampe", 60, [0, 60, 120, 180, 240, 300, 360], 300, /Infrarot/], led: ["LED-Lampe", 8, [0, 60, 120, 180, 240, 300, 360], 300, /Licht/],
};
const proJahr = (P, min) => ((P / 1000) * min * 365) / 60;
const cent = (x) => Math.round(x * 100 + 1e-6) / 100;

async function haushalt(page) {
  const wahlliste = await page.evaluate(() => [...document.querySelectorAll("#hh-geraet option")].map((o) => [o.value, o.textContent]));
  pruefe(wahlliste.length === 8 && wahlliste.every(([v, t]) => HH[v] && t === `${HH[v][0]} (${HH[v][1]} W)`), `Haushalt: die Auswahl nennt andere Geräte oder Leistungen — ${JSON.stringify(wahlliste)}`);
  for (const [id, [name, P, zeiten, typ, traeger]] of Object.entries(HH)) {
    await waehle(page, "hh-geraet", id);
    pruefe(Number(await page.evaluate(() => document.getElementById("hh-t").value)) === zeiten.indexOf(typ), `Haushalt ${name}: der Regler steht nach der Wahl nicht auf der typischen Zeit`);
    for (const [k, pr] of [[zeiten.indexOf(typ), 0.35], [0, 0.25], [6, 0.45], [2, 0.4], [3, 0.3]]) {
      await stelle(page, "hh-t", k);
      const preis = await stelle(page, "hh-preis", pr), min = zeiten[k], wo = `Haushalt ${name}, ${min} min, ${preis} €`;
      const tag = (P / 1000) * (min / 60), W = proJahr(P, min), wTyp = proJahr(P, typ);
      const alle = Object.entries(HH).map(([i, g]) => [i, i === id ? W : proJahr(g[1], g[3])]), summe = alle.reduce((a, b) => a + b[1], 0);
      const B = (r) => rolle(page, "#hh-bilanz", r);
      pruefe(trifft(await B("tag"), tag, 3) && trifft(await B("jahr"), W, 2) && nahe(z(await B("kosten")), cent(W * preis), 1e-9), `${wo}: die Bilanz nennt ${await B("tag")} und ${await B("jahr")} kWh und ${await B("kosten")} € statt ${tag}, ${W} und ${cent(W * preis)}`);
      pruefe(trifft(await B("summe"), summe, 2) && nahe(z(await B("summe-kosten")), cent(summe * preis), 1e-9), `${wo}: die Summe aller Geräte stimmt nicht (${summe} kWh)`);
      const s = await lies(page, "#hh-mount"), m = [...s.marken].sort((a, b) => a.wert - b.wert), px = (m[m.length - 1].x - m[0].x) / (m[m.length - 1].wert - m[0].wert);
      const d = await page.evaluate(() => {
        const q = (r) => [...document.querySelectorAll(`#hh-mount [data-rolle="${r}"]`)];
        const R = (e) => ({ id: e.dataset.geraet, x: +e.getAttribute("x"), b: +e.getAttribute("width"), aktiv: e.classList.contains("aktiv") });
        return { balken: q("energie").map(R), last: q("last").map((e) => [e.dataset.geraet, e.textContent]), text: q("energie-text").map((e) => [e.dataset.geraet, e.textContent]), typisch: q("typisch").map(R), traeger: q("traeger").map((e) => e.textContent)[0],
          strom: q("strom-text").map((e) => e.textContent)[0] || "", pfeile: q("hinein").length + q("hinaus").length, legende: q("legende").length, geraet: document.querySelector('#hh-mount [data-rolle="geraet"]').nextSibling.textContent };
      });
      pruefe(d.balken.length === 8 && alle.every(([i, w]) => { const b = d.balken.find((x) => x.id === i); return b && nahe(b.x, m[0].x, 1e-6) && nahe(b.b / px, w, 0.01) && b.aktiv === (i === id); }), `${wo}: die Balken zeigen nicht die Energie im Jahr`);
      pruefe(alle.every(([i, w]) => { const t = d.text.find((x) => x[0] === i); return t && trifft(t[1].replace(/ kWh$/, ""), w, 1); }), `${wo}: die Zahlen an den Balken stimmen nicht`);
      pruefe(Object.entries(HH).every(([i, g]) => { const t = d.last.find((x) => x[0] === i), mm = i === id ? min : g[3]; return t && t[1] === `${g[1]} W · ${mm === 0 ? "aus" : mm < 60 ? `${mm} min` : `${mm / 60} h`}`; }), `${wo}: Leistung oder Zeit neben den Namen stimmt nicht — ${JSON.stringify(d.last)}`);
      pruefe(min === typ ? d.typisch.length === 0 && d.legende === 0 : d.typisch.length === 1 && d.legende === 1 && nahe(d.typisch[0].b / px, wTyp, 0.01), `${wo}: die gestrichelte Marke steht nicht bei der typischen Zeit`);
      // Leistung als Energiestrom: P in J je Sekunde; ausgeschaltet strömt nichts.
      pruefe(d.geraet === name && traeger.test(d.traeger) && (min === 0 ? d.pfeile === 0 && d.strom === "" : d.pfeile === 2 && d.strom === `${P} J in jeder Sekunde`), `${wo}: das Bild des Trägerwechsels stimmt nicht („${d.strom}“, „${d.traeger}“)`);
      const txt = await page.evaluate(() => document.getElementById("hh-text").innerText), mehr = alle.filter(([i, w]) => i !== id && w > W + 1e-9).length;
      const wort = ["Kein", "Ein", "Zwei", "Drei", "Vier", "Fünf", "Sechs", "Sieben"][mehr];
      pruefe(min === 0 ? /bleibt aus/.test(txt) : txt.includes(`${wort} ander`), `${wo}: der Text zählt die Geräte mit mehr Energie falsch (${mehr}) — „${txt}“`);
      const u = W - wTyp;
      pruefe(nahe(u, 0, 1e-9) ? /typische Zeit/.test(txt) && !/Gegenüber/.test(txt) : trifft((txt.match(/sind das ([\d.,]+) kWh/) || [])[1], Math.abs(u), 1) && nahe(z((txt.match(/und ([\d.,]+) € im Jahr/) || [])[1]), cent(Math.abs(u) * preis), 1e-9) && txt.includes(u > 0 ? "mehr." : "weniger."), `${wo}: der Text vergleicht falsch mit der typischen Zeit — „${txt}“`);
    }
  }
  const bsp = await kasten(page, "sec-haushalt");
  pruefe(bsp.includes("0,052 kW · 5 h · 365 = 94,9 kWh") && bsp.includes("94,9 · 0,35 € ≈ 33,22 €") && nahe(0.052 * 5 * 365, 94.9, 1e-9) && nahe(94.9 * 0.35, 33.22, 0.0051), "Haushalt: das Beispiel rechnet falsch");
  const acht = await kasten(page, "sec-haushalt", "achtung-box");
  pruefe(acht.includes("1,5 kW · 0,1 h = 0,15 kWh") && acht.includes("0,01 kW · 24 h = 0,24 kWh") && nahe(1.5 * 0.1, 0.15, 1e-9) && nahe(0.01 * 24, 0.24, 1e-9), "Haushalt: der Achtung-Kasten rechnet falsch");
}

// ════════════════ 5. CO₂ ════════════════

async function klima(page) {
  const anstieg = CO2.slice(1).map(([j, c], i) => (c - CO2[i][1]) / (j - CO2[i][0]));
  pruefe(anstieg.slice(0, 6).every((x, i) => i === 0 || x > anstieg[i - 1]) && anstieg[6] < anstieg[5], "CO₂: die Messreihe zeigt nicht, was die Seite sagt (schneller je Jahrzehnt, zuletzt etwas langsamer)");
  for (let k = 0; k <= 6; k++) {
    const kk = await stelle(page, "co-k", k), [j1, c1] = CO2[kk], [j2, c2] = CO2[kk + 1], wo = `CO₂ ${j1} bis ${j2}`;
    const B = (r) => rolle(page, "#co-bilanz", r);
    pruefe(trifft(await B("anstieg"), anstieg[kk], 2), `${wo}: mittlerer Anstieg ${await B("anstieg")} statt ${anstieg[kk].toFixed(2)} ppm je Jahr`);
    const D = await lies(page, '#co-mount g[data-diagramm="co2"]'), w = welt(D);
    const p = pkt(D, w, "messpunkt");
    pruefe(p.length === CO2.length && p.every(([x, y], i) => nahe(x, CO2[i][0], 0.05) && nahe(y, CO2[i][1], 0.1)), `${wo}: die Messpunkte liegen nicht bei den Jahresmitteln`);
    const sek = pfad(D, w, "sekante");
    pruefe(sek.length === 2 && nahe(sek[0][0], j1, 0.05) && nahe(sek[0][1], c1, 0.1) && nahe(sek[1][0], j2, 0.05) && nahe(sek[1][1], c2, 0.1), `${wo}: die Strecke verbindet nicht die beiden Messpunkte`);
    const dr = pfad(D, w, "dreieck");
    pruefe(dr.length === 3 && nahe(dr[1][0], j2, 0.05) && nahe(dr[1][1], c1, 0.1), `${wo}: das Steigungsdreieck stimmt nicht`);
    const text = await page.evaluate(() => document.getElementById("co-text").innerText);
    if (kk > 0) pruefe(kk < 6 ? /schneller geworden/.test(text) : /etwas weniger/.test(text), `${wo}: der Text sagt etwas anderes, als die Zahlen zeigen — „${text}“`);
  }
  const bsp = await kasten(page, "sec-klima");
  pruefe(bsp.includes("44 : 12 kg ≈ 3,67 kg") && 12 + 2 * 16 === 44 && nahe(44 / 12, 3.67, 0.005), "CO₂: das Beispiel rechnet falsch");
  const acht = await kasten(page, "sec-klima", "achtung-box");
  pruefe(acht.includes("9 ppm") && acht.includes("24 ppm") && 326 - 317 === 9 && 414 - 390 === 24, "CO₂: der Achtung-Kasten rechnet falsch");
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  await pruefeQuizze(page, pruefe, 5, {
    "quiz-kraftwerk": (o) => z(o.replace(/ %$/, "")) === (100 * 600) / 1000,
    "quiz-regenerativ": (o) => nahe(z(o.replace(/ kWh$/, "")), 2 * (6 / 60), 1e-9),
    "quiz-speicher": (o) => o === "Sie verdoppelt sich",
    // Energie am Tag aus Leistung und Zeit in der Antwort — richtig ist die größte der vier.
    "quiz-haushalt": (o) => {
      const e = (t) => { const m = t.match(/mit (\d+) W, (\d+) (min|h)$/); return m ? Number(m[1]) * Number(m[2]) * (m[3] === "h" ? 60 : 1) : NaN; };
      return ["Ein Föhn mit 1500 W, 6 min", "Ein Fernseher mit 100 W, 2 h", "Ein WLAN-Router mit 10 W, 24 h", "Ein Toaster mit 900 W, 6 min"].every((t) => t === o || e(t) < e(o));
    },
    "quiz-klima": (o) => nahe(z(o.replace(/ ppm$/, "")), (370 - 339) / 20, 1e-9),
  });
}

// ════════════════ Übungsaufgaben ════════════════

// Gemessen mit werkzeug-streuung.js (UPLANT_ZUEGE=20): verschieden in 200 Würfen und geschätzte Größe des Vorrats —
// E1 44/200 (n ≈ 44), E2 75/200 (n ≈ 82), E3 26/200 (n ≈ 26), M1 110/200 (n ≈ 148), M2 68/200 (n ≈ 73), M3 66/200 (n ≈ 70),
// S1 30/200 (n ≈ 30), S2 36/200 (n ≈ 36), S3 139/200 (n ≈ 256), K1 41/200 (n ≈ 41), K2 7/200 (n ≈ 7), K3 138/200 (n ≈ 251). K2 hat wenige Fälle, weil nur realistische 0,9 bis 1,3 kg CO₂ je kWh zugelassen sind.
const RUNDEN = 20;
const SCHRANKE = [10, 12, 8, 13, 11, 11, 8, 9, 15, 10, 3, 15];
const TOL = 0.0051;

async function aufgaben(page) {
  const auf = [
    ["E1 nutzbare Energie", (f) => {
      const m = f.match(/mit dem Wirkungsgrad (\d+) % werden in jeder Sekunde (\d+) MJ/);
      if (!m) return null;
      const p = Number(m[1]), w = Number(m[2]);
      return { richtig: r2((w * p) / 100), toleranz: TOL, falsch: [[w * (1 - p / 100), "Abwärme"], [w / (p / 100), "Geteilt statt malgenommen"], [w * p, "Prozentsatz als Dezimalzahl"]] };
    }],
    ["E2 Kilowattstunden", (f) => {
      const m = f.match(/mit (\d+) W ist (\d+) Minuten eingeschaltet/);
      if (!m) return null;
      const P = Number(m[1]), t = Number(m[2]);
      return { richtig: (P * t) / 60000, toleranz: 0.00051, falsch: [[(P * t) / 1000, "in Stunden umgerechnet"], [(P * t) / 60, "Wattstunden"], [P * t, "Leistung in kW"]] };
    }],
    ["E3 Energie im Jahr", (f) => {
      const m = f.match(/mit (\d+) W läuft jeden Tag (\d+) Stunden\. Wie viel Energie/);
      if (!m) return null;
      const P = Number(m[1]), t = Number(m[2]);
      return { richtig: (P / 1000) * t * 365, toleranz: TOL, falsch: [[(P * t) / 1000, "Energie an einem Tag"], [P * t * 365, "Wattstunden"], [(P * 365) / 1000, "Zeit fehlt"]] };
    }],
    ["M1 Wirkungsgrad", (f) => {
      const m = f.match(/bekommt ([\d,]+) kJ .+ und gibt ([\d,]+) kJ .+ ab/);
      if (!m) return null;
      const ein = z(m[1]), nutz = z(m[2]);
      return { richtig: r2((100 * nutz) / ein), toleranz: TOL, falsch: [[(100 * ein) / nutz, "Umgekehrt"], [(100 * (ein - nutz)) / ein, "Anteil der Abwärme"], [nutz / ein, "Dezimalzahl"]] };
    }],
    ["M2 Solarertrag", (f) => {
      const m = f.match(/hat (\d+) m² Fläche und den Wirkungsgrad (\d+) %/);
      if (!m) return null;
      const a = Number(m[1]), p = Number(m[2]);
      return { richtig: (1000 * a * p) / 100, toleranz: TOL, falsch: [[1000 * a, "Wirkungsgrad fehlt"], [1000 * a * p, "Prozentsatz"], [10 * p, "Fläche fehlt"]] };
    }],
    ["M3 Stromkosten", (f) => {
      const m = f.match(/mit (\d+) W läuft jeden Tag (\d+) Stunden\. 1 kWh kostet ([\d,]+) €/);
      if (!m) return null;
      const P = Number(m[1]), t = Number(m[2]), p = z(m[3]), w = (P / 1000) * t * 365;
      return { richtig: r2(w * p), toleranz: TOL, falsch: [[(w * p) / 365, "Kosten für einen Tag"], [w, "Energie in kWh"], [w * p * 1000, "in kW einsetzen"], [w / p, "Geteilt statt malgenommen"]] };
    }],
    ["S1 Fläche", (f) => {
      const m = f.match(/braucht im Jahr (\d+) kWh\. .* Wirkungsgrad (\d+) %/);
      if (!m) return null;
      const w = Number(m[1]), p = Number(m[2]);
      return { richtig: r2(w / (10 * p)), toleranz: TOL, falsch: [[w / 1000, "Wirkungsgrad fehlt"], [(w * p) / 100 / 1000, "malgenommen statt durch η geteilt"], [w / (1000 * p), "Prozentsatz"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S1: keine Probe — „${frage}“`) };
    }],
    ["S2 Pumpspeicher", (f) => {
      const m = f.match(/pumpt ([\d.]+) m³ Wasser (\d+) m hoch/);
      if (!m) return null;
      const v = z(m[1]), h = Number(m[2]), W = (v * 1000 * G * h) / 3.6e6;
      return { felder: [W, 0.75 * W], toleranz: TOL, falschFelder: [[0, W / 1000, "Masse fehlt"], [0, W * 3.6e6, "Energie in J"], [0, W / G, "Ortsfaktor fehlt"], [1, W / 0.75, "geteilt statt malgenommen"], [1, W * 0.25, "verloren geht"], [1, W, "25 % verloren"]] };
    }],
    ["S3 Zeit aus Kosten", (f) => {
      const m = f.match(/\((\d+) W\) sollen im Monat höchstens ([\d,]+) € Stromkosten entstehen\. 1 kWh kostet ([\d,]+) €/);
      if (!m) return null;
      const P = Number(m[1]), k = z(m[2]), p = z(m[3]), w = k / p;
      return { richtig: r2(w / (P / 1000)), toleranz: TOL, falsch: [[w, "Energie in kWh"], [w / P, "in kW einsetzen"], [(w * P) / 1000, "Mit der Leistung malgenommen"], [(k * p) / (P / 1000), "Mit dem Preis malgenommen"]],
        pruefe: (frage, rueck) => pruefe(/Probe:/.test(rueck), `S3: keine Probe — „${frage}“`) };
    }],
    ["K1 Kraftwerk für eine Stadt", (f) => {
      const m = f.match(/Wirkungsgrad (\d+) % liefert die elektrische Leistung (\d+) MW und läuft im Jahr (\d+) Stunden/);
      if (!m) return null;
      const eta = Number(m[1]) / 100, P = Number(m[2]), std = Number(m[3]);
      return { felder: [P / eta, (P * 1000 * std) / 3500], toleranz: 0.01, falschFelder: [[0, P * eta, "Malgenommen statt geteilt"], [0, P, "elektrische Energie je Sekunde"], [0, P / eta - P, "Abwärme"],
        [1, (P * std) / 3500, "MW in kW"], [1, (P * 1000 * 8760) / 3500, "nicht das ganze Jahr"], [1, ((P / eta) * 1000 * std) / 3500, "mit der elektrischen Energie"]] };
    }],
    ["K2 CO₂ je kWh", (f) => {
      const m = f.match(/verbrennt in einer Stunde (\d+) t Braunkohle, die zu 30 % aus Kohlenstoff besteht, und liefert dabei die elektrische Leistung (\d+) MW/);
      if (!m) return null;
      const mk = Number(m[1]), P = Number(m[2]), mc = 0.3 * mk, co2 = (mc * 44) / 12;
      return { felder: [co2, co2 / P], toleranz: TOL, falschFelder: [[0, mc, "erst der Kohlenstoff"], [0, (mk * 44) / 12, "Nur 30 %"], [0, (mc * 12) / 44, "Umgekehrt"],
        [1, co2 / (P * 1000), "In kg umrechnen"], [1, (co2 * 1000) / P, "kg je MWh"], [1, mc / P, "Kohlenstoffs statt"]] };
    }],
    ["K3 Heizungspumpe", (f) => {
      const m = f.match(/hat (\d+) W, eine neue schafft dasselbe mit (\d+) W\. Die Pumpe läuft im Jahr (\d+) Stunden, 1 kWh kostet ([\d,]+) €\. Die neue Pumpe kostet mit Einbau (\d+) €/);
      if (!m) return null;
      const alt = Number(m[1]), neu = Number(m[2]), h = Number(m[3]), p = z(m[4]), preis = Number(m[5]), w = ((alt - neu) / 1000) * h, e = w * p;
      return { felder: [r2(e), r2(preis / e)], toleranz: TOL, falschFelder: [[0, (alt / 1000) * h * p, "Kosten der alten Pumpe"], [0, w, "gesparten Kilowattstunden"], [0, e * 1000, "in kW einsetzen"],
        [1, e / preis, "Umgekehrt"], [1, preis / ((alt / 1000) * h * p), "nicht durch die Kosten der alten"], [1, preis / w, "Ersparnis in €"]] };
    }],
  ];
  for (let i = 0; i < auf.length; i++) {
    const [name, deute] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute });
  }
}

// ════════════════ Gerüst ════════════════

const ABSCHNITTE = ["sec-kraftwerk", "sec-regenerativ", "sec-speicher", "sec-haushalt", "sec-klima"];
async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ABSCHNITTE, ziele: 5, brot: "3. Bereitstellung und Nutzung von Energie",
    klasse: 9, einheit: "spannung-und-induktion", einheitKarte: "2. Spannung und Induktion", praefix: "si",
    karten: [["physik/klasse-9/spannung-und-induktion/index.html", "energie.html", "3. Bereitstellung und Nutzung von Energie"]],
    formeln: ["Wnutz = η · Wein", "W = m · g · h", "1 kWh = 1000 · 3600 = 3.600.000 J", "Kraftwerk und Wirkungsgrad", "Solaranlage und Kilowattstunde", "Speicher", "Energie im Haushalt", "ΔE = P · Δt", "Der Einfluss des Menschen"],
    groessen: [
      ["η", /Wirkungsgrad η/], ["Wein", /eingesetzten Energie Wein/], ["Wnutz", /nutzbare Energie Wnutz/], ["P", /Leistung P/], ["MW", /1 MW \(Megawatt\)/],
      ["MJ", /1 MJ \(Megajoule\)/], ["kWh", /Kilowattstunden: 1 kWh/], ["kW", /1 kW = 1000 W/], ["a", /im Jahr \(a\)/], ["A", /Fläche A/],
      ["MWh", /1 MWh \(Megawattstunde\)/], ["g", /Gespeichert ist die Energie, die beim Heben/], ["€", /nach richtet sich die Stromrechnung/], ["ppm", /in ppm angegeben/], ["CO₂", /Kohlenstoffdioxid \(CO₂\)/],
    ],
  });
  // Kein Vorgriff auf den Stromkreis (TF 9) — außer unter „Führt weiter zu“.
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung").forEach((x) => x.remove()); return k.textContent; });
  pruefe(!/Widerstand|Ohm|I²|Reihenschaltung/.test(t), "Gerüst: die Seite rechnet mit dem Widerstand, bevor der Stromkreis dran ist");
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["kraftwerk", kraftwerk], ["solar", solar], ["speicher", speicher], ["haushalt", haushalt], ["klima", klima],
  ["quizze", quizze], ["aufgaben", aufgaben],
], ".si-kurve, .si-achse, .si-hilfe, .si-sekante, .si-seil", async (page) => {
  await setzeRegler(page, "co-k", 3);
});
