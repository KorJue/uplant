// Fachliche Prüfung: MSS 13, Wahrscheinlichkeitsrechnung, Thema 3 „Baumdiagramme umdrehen“.
//
// Geprüft wird, was die Seite zeigt, gegen eine unabhängige Rechnung:
//   * der Rechner: für viele Eingaben nennt er P_positiv(infiziert) und P_negativ(nicht infiziert)
//     richtig, und sein Kommentar passt zu den eingestellten Zahlen (kein fester Text);
//   * das Flächenmodell: Flächen aus dem SVG gemessen, genau die positiven Rechtecke umrandet,
//     und die Bilanz nennt denselben Quotienten;
//   * die Formel-Probe im Ausblick auf Bayes stimmt mit dem Rechner überein;
//   * Thomas’ Baum: die Äste an der Wurzel ergeben nicht 1, die des richtigen Baums an jedem Knoten 1;
//   * Chancen-Form (nur Leistungskurs): die Säulen nach 0 … 4 positiven Tests, mit der Regel von Bayes Schritt
//     für Schritt nachgerechnet (nicht über Chancen), ihre Beschriftung, Bilanz, Probe und Text — nahe 1 nie „1“;
//   * Grund- und Leistungskurs: genau Abschnitt 5 eingeklappt und markiert, kein Vorgriff, eine LK-Aufgabe je Stufe;
//   * die Formelsammlung: LK-Kasten markiert, PDF auf dem Stand der Quelle;
//   * die Aufgaben von beiden Seiten.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne, text, oeffneOptionale } = require("../lib/seite");
const { pruefeKurse, pruefeFormelsammlung } = require("../lib/stochastik");
const { pruefeNotation } = require("../lib/notation");
const { pruefeKontrast } = require("../lib/kontrast");
const { pruefeAufgabe, zahl } = require("../lib/aufgaben");
const fs = require("fs");
const path = require("path");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/mathematik/mss13/01-wahrscheinlichkeitsrechnung/03-baumdiagramme-umdrehen/index.html";
const WURZEL = path.resolve(__dirname, "..", "..");
const nahe = (a, b, tol = 5e-4) => Number.isFinite(a) && Math.abs(a - b) <= tol;
// Teile einzeln: UPLANT_NUR=geruest,rechner,flaeche,formeln,stolper,kurse,chancen,quiz,aufgaben,dunkel
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const will = (t) => NUR.length === 0 || NUR.includes(t);

async function geruest(page) {
  const folge = await page.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
  const soll = ["sec-bayes-rechner", "sec-tafel-umkehr", "sec-formeln", "sec-stolperstelle", "sec-chancen",
    "sec-vernetzung", "sec-formelsammlung", "sec-uebungen", "sec-selbsteinschaetzung"];
  pruefe(JSON.stringify(folge) === JSON.stringify(soll), `Gerüst: Abschnitte ${folge.join(", ")} statt ${soll.join(", ")}`);
  pruefeFormelsammlung(pruefe, {
    ordner: path.dirname(SEITE), praefix: "w3",
    formeln: ["Chance nachher = Chance vorher · LQ", "LQ = 0,96 : 0,01 = 96", "96² : 99 ≈ 93,09"],
    lkKaesten: ["Tests hintereinander"],
    pdfText: ["TESTS HINTEREINANDER", "LQ = 0,96 : 0,01 = 96"],
  });
  const notation = await page.evaluate(() => (document.querySelector(".notation-box") || {}).innerText || "");
  pruefe(/Bigalke\/Köhler/.test(notation) && /P\(infiziert \| positiv\)/.test(notation), "Gerüst: der Kasten mit den Schreibweisen fehlt");
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => !h.startsWith("#") && !h.startsWith("http")));
  for (const href of new Set(links)) {
    const ziel = new URL(href.split("#")[0], "http://localhost" + SEITE).pathname;
    const antwort = await page.request.get("http://localhost:" + (process.env.UPLANT_PORT || "8936") + ziel);
    pruefe(antwort.ok(), `Gerüst: der Verweis „${href}“ führt ins Leere (${antwort.status()})`);
  }
}

async function setzeEingaben(page, p, s, sp) {
  await page.evaluate(([p, s, sp]) => {
    for (const [id, v] of [["input-praevalenz", p], ["input-sensitivitaet", s], ["input-spezifitaet", sp]]) {
      const e = document.getElementById(id);
      e.value = String(v);
      e.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }, [p, s, sp]);
}

const FAELLE = [[10, 96, 99], [1, 96, 99], [0.5, 99, 98], [30, 80, 90], [50, 90, 70], [2, 100, 95], [80, 95, 60]];

async function rechner(page) {
  for (const [p, s, sp] of FAELLE) {
    await setzeEingaben(page, p, s, sp);
    const wo = `Rechner (${p} %/${s} %/${sp} %)`;
    const pI = p / 100, sens = s / 100, spez = sp / 100;
    const tp = pI * sens, fp = (1 - pI) * (1 - spez), tn = (1 - pI) * spez, fn = pI * (1 - sens);
    const ppv = tp / (tp + fp), npv = tn / (tn + fn);
    const t = await text(page, "#bayes-result");
    const pos = t.match(/Ppositiv\(infiziert\) = [\d,]+ \/ [\d,]+ = ([\d,]+) %/);
    const neg = t.match(/Pnegativ\(nicht infiziert\) = [\d,]+ \/ [\d,]+ = ([\d,]+) %/);
    pruefe(!!pos && nahe(zahl(pos[1]) / 100, ppv, 6e-4), `${wo}: P_positiv(infiziert) = ${pos && pos[1]} % statt ${(ppv * 100).toFixed(2)} %`);
    pruefe(!!neg && nahe(zahl(neg[1]) / 100, npv, 6e-4), `${wo}: P_negativ(nicht infiziert) = ${neg && neg[1]} % statt ${(npv * 100).toFixed(2)} %`);
    // Der Kommentar darf nichts behaupten, was bei diesen Zahlen nicht stimmt.
    const kleiner = /nur zu [\d,]+ % wirklich infiziert/.test(t);
    pruefe(kleiner === ppv < sens, `${wo}: der Kommentar behauptet „${kleiner ? "kleiner" : "nicht kleiner"} als die Sensitivität“ — „${t}“`);
  }
  await setzeEingaben(page, 10, 96, 99);
}

async function flaechenmodell(page) {
  for (const [p, s, sp] of FAELLE) {
    await setzeEingaben(page, p, s, sp);
    const wo = `Flächenmodell (${p} %/${s} %/${sp} %)`;
    const d = await page.evaluate(() => {
      const svg = document.querySelector("#bm-mount svg");
      const q = svg.querySelector('[data-rolle="quadrat"]');
      const F = +q.getAttribute("width") * +q.getAttribute("height");
      return {
        teile: Object.fromEntries([...svg.querySelectorAll("rect[data-teil]")].map((r) => [r.dataset.teil, (+r.getAttribute("width") * +r.getAttribute("height")) / F])),
        positiv: [...svg.querySelectorAll("[data-positiv]")].map((r) => r.dataset.positiv).sort(),
        lupe: Object.fromEntries([...svg.querySelectorAll("[data-lupe]")].map((r) => [r.dataset.lupe, +r.getAttribute("width")])),
      };
    });
    const pI = p / 100, sens = s / 100, spez = sp / 100;
    const soll = { tp: pI * sens, fn: pI * (1 - sens), fp: (1 - pI) * (1 - spez), tn: (1 - pI) * spez };
    for (const [k, v] of Object.entries(soll)) pruefe(Math.abs((d.teile[k] || 0) - v) < 2e-3, `${wo}: Fläche ${k} = ${(d.teile[k] || 0).toFixed(4)} statt ${v.toFixed(4)}`);
    const erwartet = ["fp", "tp"].filter((k) => soll[k] > 1e-9);
    pruefe(JSON.stringify(d.positiv) === JSON.stringify(erwartet), `${wo}: umrandet sind ${d.positiv.join(", ")} statt ${erwartet.join(", ")}`);
    // Die Lupe teilt ihre Breite im Verhältnis der beiden positiven Flächen.
    const lupe = (d.lupe.tp || 0) / ((d.lupe.tp || 0) + (d.lupe.fp || 0));
    pruefe(nahe(lupe, soll.tp / (soll.tp + soll.fp), 2e-3), `${wo}: die Lupe zeigt ${lupe.toFixed(4)} richtig positiv statt ${(soll.tp / (soll.tp + soll.fp)).toFixed(4)}`);
    const bilanz = await text(page, "#bm-bilanz");
    const m = bilanz.match(/= ([\d,]+) — der Anteil/);
    pruefe(!!m && nahe(zahl(m[1]), soll.tp / (soll.tp + soll.fp), 6e-5), `${wo}: die Bilanz nennt ${m && m[1]} — „${bilanz}“`);
    const erklaerung = await text(page, "#bm-text");
    pruefe(/falscher Alarm/.test(erklaerung) === soll.fp > soll.tp, `${wo}: die Erklärung passt nicht zu den Flächen — „${erklaerung}“`);
  }
  await setzeEingaben(page, 10, 96, 99);
}

async function formeln(page) {
  // Die Probe im Ausblick nennt den Wert der Standardeinstellung.
  const t = await text(page, "#sec-formeln .wissen-box");
  const m = t.match(/= ([\d,]+) \/ ([\d,]+) ≈ ([\d,]+)/);
  pruefe(!!m && nahe(zahl(m[1]), 0.096, 1e-9) && nahe(zahl(m[2]), 0.105, 1e-9) && nahe(zahl(m[3]), 0.096 / 0.105, 6e-4),
    `Formeln: die Probe mit den Standardwerten stimmt nicht — „${t}“`);
}

async function stolperstelle(page) {
  const werte = async (id) => page.evaluate((i) =>
    [...document.querySelectorAll(`#${i} .tree-edge-label`)].map((t) => parseFloat(t.textContent.match(/\(([\d,]+)\)/)[1].replace(",", "."))), id);
  const falsch = await werte("tree-tim-wrong-mount"), richtig = await werte("tree-tim-correct-mount");
  pruefe(Math.abs(falsch[0] + falsch[1] - 1) > 0.05, `Stolperstelle: Thomas’ Wurzel ergibt ${falsch[0] + falsch[1]} — der Fehler wäre nicht sichtbar`);
  const knoten = [richtig[0] + richtig[1], richtig[2] + richtig[3], richtig[4] + richtig[5]];
  pruefe(knoten.every((s) => Math.abs(s - 1) < 2e-3), `Stolperstelle: der richtige Baum ergibt an den Knoten ${knoten.join(" / ")}`);
  // Unabhängig: P(defekt) = 0,3 · 0,05 + 0,7 · 0,02 = 0,029; P_defekt(A) = 0,015 : 0,029.
  pruefe(nahe(richtig[0], 0.029, 6e-4) && nahe(richtig[2], 0.015 / 0.029, 6e-4), `Stolperstelle: der richtige Baum nennt ${richtig.join(" / ")}`);
}

// ---------- 5. Chancen-Form (nur Leistungskurs) ----------
const de4 = (x) => String(Math.round(x * 1e4) / 1e4).replace(".", ",");
const pText = (x) => (x >= 0.99995 ? "> 0,9999" : de4(x));
// Vier Nachkommastellen, Tausenderpunkt erst ab fünf Stellen vor dem Komma (wie die Seite).
function deGross(x) {
  const [ganz, rest] = String(Math.round(x * 1e4) / 1e4).split(".");
  return (ganz.length >= 5 ? ganz.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : ganz) + (rest ? "," + rest : "");
}
async function chancen(page) {
  const stell = (p, s, sp, t) => page.evaluate(([p, s, sp, t]) => {
    for (const [id, v] of [["ch-p", p], ["ch-s", s], ["ch-sp", sp], ["ch-t", t]]) { const e = document.getElementById(id); e.value = String(v); e.dispatchEvent(new Event("input")); }
  }, [p, s, sp, t]);
  const faelle = [];
  for (const p of [1, 2, 5, 10, 25, 50]) for (const s of [50, 80, 96, 100]) for (const sp of [50, 90, 95, 99]) faelle.push([p, s, sp, [1, 4]]);
  faelle.push([1, 96, 99, [0, 1, 2, 3, 4]], [10, 96, 99, [0, 1, 2, 3, 4]], [30, 99, 95, [0, 1, 2, 3, 4]]);
  for (const [p, s, sp, ts] of faelle) for (const t of ts) {
    await stell(p, s, sp, t);
    const wo = `Chancen (${p} %/${s} %/${sp} %, ${t} Tests)`;
    // Unabhängig: die Regel von Bayes Test für Test angewandt, ohne Chancen.
    const P = [p / 100];
    for (let j = 1; j <= 4; j++) { const a = P[j - 1] * (s / 100), b = (1 - P[j - 1]) * (1 - sp / 100); P.push(a / (a + b)); }
    const d = await page.evaluate(() => {
      const svg = document.querySelector("#ch-mount svg");
      const gy = Object.fromEntries([...svg.querySelectorAll("[data-wert]")].map((l) => [l.dataset.wert, +l.getAttribute("y1")]));
      return {
        gy,
        saeulen: [...svg.querySelectorAll("rect[data-schritt]")].map((r) => ({ j: +r.dataset.schritt, y: +r.getAttribute("y"), h: +r.getAttribute("height"), x: +r.getAttribute("x"), b: +r.getAttribute("width") })),
        leer: [...svg.querySelectorAll("rect[data-leer]")].map((r) => +r.dataset.leer),
        werte: [...svg.querySelectorAll("text.ch-wert")].map((t) => ({ x: +t.getAttribute("x"), text: t.textContent })),
        faktoren: svg.querySelectorAll("text.ch-faktor").length,
        rolle: Object.fromEntries([...document.querySelectorAll("#ch-bilanz [data-rolle]")].map((e) => [e.dataset.rolle, e.textContent])),
        bilanz: document.getElementById("ch-bilanz").innerText.replace(/\s+/g, " "),
        text: document.getElementById("ch-text").textContent,
      };
    });
    const y0 = d.gy["0"], y1 = d.gy["1"];
    pruefe(d.saeulen.length === t + 1 && JSON.stringify(d.leer) === JSON.stringify([...Array(4 - t)].map((_, i) => t + 1 + i)), `${wo}: ${d.saeulen.length} Säulen, leer ${d.leer.join(",")}`);
    for (const sa of d.saeulen) {
      const wert = (y0 - sa.y) / (y0 - y1);
      pruefe(Math.abs(wert - P[sa.j]) < 0.002 && Math.abs(sa.y + sa.h - y0) < 0.02, `${wo}: Säule ${sa.j} ist ${wert.toFixed(4)} hoch statt ${P[sa.j].toFixed(4)}`);
      const lab = d.werte.find((w) => Math.abs(w.x - (sa.x + sa.b / 2)) < 0.5);
      pruefe(!!lab && lab.text === pText(P[sa.j]), `${wo}: Säule ${sa.j} trägt „${lab && lab.text}“ statt „${pText(P[sa.j])}“`);
    }
    pruefe(d.faktoren === t, `${wo}: ${d.faktoren} Faktoren „· LQ“ statt ${t}`);
    const o0 = p / (100 - p), lq = s / 100 / (1 - sp / 100);
    pruefe(d.rolle.o0 === de4(o0) && d.rolle.lq === de4(lq), `${wo}: O₀ = ${d.rolle.o0}, LQ = ${d.rolle.lq} statt ${de4(o0)}, ${de4(lq)}`);
    if (t >= 1) {
      // Die Chance exakt als Bruch ganzer Zahlen: p · s^t : ((100 − p) · (100 − sp)^t) — P / (1 − P) in
      // Gleitkomma verlöre bei P nahe 1 fast alle Stellen.
      const z = BigInt(p) * BigInt(s) ** BigInt(t), n = BigInt(100 - p) * BigInt(100 - sp) ** BigInt(t);
      const zehntausendstel = (z * 20000n + n) / (2n * n);
      const soll = deGross(Number(zehntausendstel) / 1e4);
      pruefe(d.rolle.ot === soll, `${wo}: O_t = ${d.rolle.ot} statt ${soll}`);
    }
    pruefe(d.rolle.pt === (P[t] >= 0.99995 ? "0,9999" : de4(P[t])) && d.bilanz.includes(`${P[t] >= 0.99995 ? ">" : Math.abs(Math.round(P[t] * 1e4) - P[t] * 1e4) < 1e-9 ? "=" : "≈"} ${P[t] >= 0.99995 ? "0,9999" : de4(P[t])}`),
      `${wo}: P = „${d.rolle.pt}“ statt ${pText(P[t])} — „${d.bilanz}“`);
    if (t === 1) pruefe(d.rolle.bayes === de4(P[1]), `${wo}: die Probe nennt ${d.rolle.bayes} statt ${de4(P[1])}`);
    else pruefe(d.rolle.bayes === undefined, `${wo}: die Probe steht bei ${t} Tests da`);
    if (t >= 1) {
      pruefe(/wahrscheinlicher als ein falscher Alarm/.test(d.text) === P[t] > 0.5, `${wo}: der Text urteilt falsch über 50 % — „${d.text}“`);
      pruefe(d.text.includes(P[t] >= 0.99995 ? "über 0,9999" : de4(P[t])) && !/Wahrscheinlichkeit 1 /.test(d.text), `${wo}: der Text nennt eine andere Wahrscheinlichkeit — „${d.text}“`);
    }
  }
  const bsp = await text(page, "#sec-chancen .beispiel-box");
  const o1 = 96 / 99, o2 = 9216 / 99;
  pruefe(bsp.includes(`96 : 99 ≈ ${de4(o1)}`) && bsp.includes(`≈ ${de4(o1 / (1 + o1))}`) && bsp.includes(`9216 : 99 ≈ ${String(Math.round(o2 * 100) / 100).replace(".", ",")}`) && bsp.includes(de4(o2 / (1 + o2))) && 96 * 96 === 9216,
    `Chancen: das Beispiel rechnet falsch — „${bsp}“`);
  await stell(1, 96, 99, 0);
}

async function quizze(page) {
  const ids = await page.evaluate(() => [...document.querySelectorAll(".quiz")].map((q) => q.id));
  pruefe(ids.length === 5, `Kontrollfragen: ${ids.length} statt 5`);
  const stellen = [];
  for (const id of ids) {
    const anzahl = await page.locator(`#${id} .quiz-opt`).count();
    pruefe(anzahl === 4, `Quiz ${id}: ${anzahl} Antworten statt 4`);
    let richtige = 0;
    for (let i = 0; i < anzahl; i++) {
      await page.locator(`#${id} .quiz-opt`).nth(i).click();
      const r = await page.evaluate((q) => { const f = document.querySelector(`#${q} .quiz-feedback`); return { ok: f.classList.contains("ok"), text: f.textContent }; }, id);
      if (r.ok) { richtige++; stellen.push(i); }
      pruefe(r.text.length > 90, `Quiz ${id}: die Erklärung ist nur ${r.text.length} Zeichen lang`);
    }
    pruefe(richtige === 1, `Quiz ${id}: ${richtige} richtige Antworten`);
  }
  pruefe(new Set(stellen).size >= 4, `Kontrollfragen: die richtige Antwort steht nur an ${new Set(stellen).size} Stellen`);
  await page.evaluate(() => localStorage.clear());
  await page.locator("#se-liste .se-zeile").nth(3).locator("button").nth(2).click();
  const aus = await page.evaluate(() => document.getElementById("se-auswertung").innerHTML);
  pruefe(/href="#sec-stolperstelle"/.test(aus), `Selbsteinschätzung: kein Verweis zurück zur Stolperstelle — „${aus}“`);
  await page.evaluate(() => localStorage.clear());
}

const T = 0.0006;
// Gemessen mit UPLANT_ZUEGE=25 tests/werkzeug-streuung.js (200 Würfe je Aufgabe, 10⁻⁴-Quantil für 0,8 · n).
// Zweimal gemessen (vor und nach den LK-Aufgaben), jeweils die kleinere Schranke.
const SCHRANKE = {1: 22, 2: 15, 3: 21, 4: 15, 5: 8, 6: 15, 7: 15, 8: 16, 9: 16, 10: 16, 11: 12, 12: 13, 13: 13, 14: 18, 15: 14, 16: 13, 17: 12, 18: 10, 19: 13, 20: 14};
const INDEX = { "₁": 0, "₂": 1, "₃": 2 };

async function aufgaben(page) {
  const r = 25;
  const A = (nr, name, deute) => pruefeAufgabe(page, bericht, { nr, name, runden: r, mindestensVerschieden: SCHRANKE[nr] ?? 5, deute });
  const ppvVon = (p, s, sp) => (p * s) / (p * s + (1 - p) * (1 - sp));
  await A(1, "A1 neue erste Stufe", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+), PA\(B\) = ([\d,]+), PĀ\(B\) = ([\d,]+)/);
    if (!m) return null;
    const [a, x, y] = m.slice(1).map(zahl);
    return { richtig: a * x + (1 - a) * y, toleranz: T, falsch: [[x + y, "verschiedenen Gruppen"], [a * x, "nur die Zelle"], [(x + y) / 2, "Mittelwert"]] };
  });
  await A(2, "A2 Zuverlässigkeit", (f) => {
    const m = f.match(/Von ([\d.]+) getesteten Personen erhielten (\d+) ein positives Ergebnis\. Davon waren (\d+) tatsächlich/);
    if (!m) return null;
    const N = Number(m[1].replace(/\./g, "")), pos = Number(m[2]), tp = Number(m[3]);
    return { richtig: tp / pos, toleranz: T, falsch: [[tp / N, "allen Getesteten"], [(pos - tp) / pos, "Falsch-Positiven"], [pos / N, "überhaupt"]] };
  });
  await A(3, "A3 Zelle absolut", (f) => {
    const m = f.match(/([\d,]+) % einer Gruppe von ([\d.]+) Personen .* erkennt ([\d,]+) % der/);
    if (!m) return null;
    const a = zahl(m[1]) / 100, N = Number(m[2].replace(/\./g, "")), x = zahl(m[3]) / 100;
    return { richtig: N * a * x, toleranz: 0.5, falsch: [[N * a, "Das sind alle"], [N * x, "bezieht sich auf"], [N * a * (1 - x), "übersieht"]] };
  });
  await A(4, "A4 Ast aus der Tafel", (f) => {
    const m = f.match(/P\(A ∩ B\) = ([\d,]+) und P\(Ā ∩ B\) = ([\d,]+)/);
    if (!m) return null;
    const [ab, aqb] = m.slice(1).map(zahl);
    return { richtig: ab / (ab + aqb), toleranz: T, falsch: [[ab, "Spaltensumme teilen"], [aqb / (ab + aqb), "von B nach Ā"], [ab + aqb, "ersten Stufe"]] };
  });
  await A(6, "A6 der ganze Weg", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+), PA\(B\) = ([\d,]+) und PĀ\(B\) = ([\d,]+)\. Berechne/);
    if (!m) return null;
    const [a, x, y] = m.slice(1).map(zahl);
    const b = a * x + (1 - a) * y;
    return { richtig: (a * x) / b, toleranz: T, falsch: [[x, "Thomas’ Fehler"], [a * x, "Noch durch die Spaltensumme"], [a, "ohne Information"], [(a * x) / (x + y), "Pfade, nicht Äste"]] };
  });
  await A(7, "A7 positive Tests", (f) => {
    const m = f.match(/([\d.]+) Personen werden getestet; (\d+) % davon sind infiziert\. Der Test erkennt (\d+) % der Infizierten \(Sensitivität\) und (\d+) %/);
    if (!m) return null;
    const N = Number(m[1].replace(/\./g, "")), [p, s, sp] = m.slice(2).map((z) => Number(z) / 100);
    const tp = N * p * s, fp = N * (1 - p) * (1 - sp);
    return { richtig: tp + fp, toleranz: 0.5, falsch: [[tp, "nur die richtig Positiven"], [fp, "nur die Falsch-Positiven"], [N * s, "gilt nur für die Infizierten"]] };
  });
  await A(8, "A8 positiver Vorhersagewert", (f) => {
    const m = f.match(/bei (\d+) % der Bevölkerung auf\. Ein Test erkennt (\d+) % der Kranken und (\d+) %/);
    if (!m) return null;
    const [p, s, sp] = m.slice(1).map((z) => Number(z) / 100);
    return { richtig: ppvVon(p, s, sp), toleranz: T, falsch: [[s, "Sensitivität"], [p * s, "Zelle"], [sp, "Spezifität betrifft"]] };
  });
  await A(9, "A9 beide Äste am Knoten B", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+), PA\(B\) = ([\d,]+) und PĀ\(B\) = ([\d,]+)\. Bestimme/);
    if (!m) return null;
    const [a, x, y] = m.slice(1).map(zahl);
    const ab = a * x, aqb = (1 - a) * y, b = ab + aqb;
    return { felder: [ab / b, aqb / b], toleranz: T, falschFelder: [[0, x, "nicht umgedreht"], [0, ab, "noch durch P(B)"], [1, 1 - x, "alten Baum"], [1, aqb, "Zelle P(Ā ∩ B)"]] };
  });
  await A(11, "A11 negativer Vorhersagewert", (f) => {
    const m = f.match(/(\d+) % der Getesteten sind infiziert\. Der Test erkennt (\d+) % der Infizierten und (\d+) %/);
    if (!m) return null;
    const [p, s, sp] = m.slice(1).map((z) => Number(z) / 100);
    const tn = (1 - p) * sp, fn = p * (1 - s);
    return { richtig: tn / (tn + fn), toleranz: T, falsch: [[sp, "Spezifität"], [tn, "Zelle"], [fn / (tn + fn), "trotz negativem"]] };
  });
  await A(12, "A12 aus welcher Fabrik", (f) => {
    const m = f.match(/lässt ([\d,]+) % seiner Geräte in Fabrik A .* In A sind ([\d,]+) % der Geräte defekt, in B ([\d,]+) %/);
    if (!m) return null;
    const [a, x, y] = m.slice(1).map((z) => zahl(z) / 100);
    const ab = a * x;
    return { richtig: ab / (ab + (1 - a) * y), toleranz: T, falsch: [[a, "allen"], [x, "Richtung vertauscht"], [ab, "Zelle"]] };
  });
  await A(13, "A13 Thomas’ Fehler in Zahlen", (f) => {
    const m = f.match(/Fabrik A fertigt ([\d,]+) % .* defekt sind ([\d,]+) % aus A und ([\d,]+) % aus B/);
    if (!m) return null;
    const [a, x, y] = m.slice(1).map((z) => zahl(z) / 100);
    const bA = (a * x) / (a * x + (1 - a) * y);
    return { richtig: bA - x, toleranz: T, falsch: [[bA, "richtige Wert selbst"], [x - bA, "Vorzeichen"]] };
  });
  await A(14, "A14 rückwärts", (f) => {
    const m = f.match(/P\(B\) = ([\d,]+), PB\(A\) = ([\d,]+)\. Außerdem ist P\(A\) = ([\d,]+)/);
    if (!m) return null;
    const [b, z, a] = m.slice(1).map(zahl);
    return { richtig: (b * z) / a, toleranz: T, falsch: [[z, "Umgedreht ändert"], [b * z, "Zelle"]] };
  });
  await A(16, "A16 Prävalenz ändert alles", (f) => {
    const m = f.match(/erkennt (\d+) % der Infizierten und (\d+) % der Nicht-Infizierten richtig\. .*Bevölkerung \((\d+) % infiziert\) und in einer Klinik \((\d+) % infiziert\)/);
    if (!m) return null;
    const [s, sp, p1, p2] = m.slice(1).map((z) => Number(z) / 100);
    const d = ppvVon(p2, s, sp) - ppvVon(p1, s, sp);
    return { richtig: d, toleranz: T, falsch: [[-d, "Vorzeichen"], [p2 - p1, "Prävalenzen"]] };
  });
  await A(17, "A17 zwei Tests", (f) => {
    const m = f.match(/(\d+) % einer Gruppe sind infiziert\. Ein Test erkennt (\d+) % der Infizierten und (\d+) %/);
    if (!m) return null;
    const [p, s, sp] = m.slice(1).map((z) => Number(z) / 100);
    // Unabhängig über die Pfade „infiziert → pos → pos“ und „nicht infiziert → pos → pos“ gerechnet.
    const soll = (p * s * s) / (p * s * s + (1 - p) * (1 - sp) * (1 - sp));
    return { richtig: soll, toleranz: T, falsch: [[ppvVon(p, s, sp), "ersten"], [s * s, "Richtung ist vertauscht"]] };
  });
  await A(18, "A18 nötige Falschpositiv-Rate", (f) => {
    const m = f.match(/Prävalenz von (\d+) %\. Ein Test erkennt (\d+) % der Kranken\. Ein positives Ergebnis soll zu (\d+) % zutreffen/);
    if (!m) return null;
    const [p, s, q] = m.slice(1).map((z) => Number(z) / 100);
    const fr = (p * s * (1 - q)) / (q * (1 - p));
    // Probe: mit dieser Rate trifft ein positives Ergebnis genau zu q zu.
    if (!nahe(ppvVon(p, s, 1 - fr), q, 1e-9)) return null;
    return { richtig: fr, toleranz: T, falsch: [[1 - fr, "Spezifität"]] };
  });
  await A(19, "A19 drei Fabriken", (f) => {
    const m = f.match(/liefern F₁: ([\d,]+) %, F₂: ([\d,]+) %, F₃: ([\d,]+) % der Teile\. Der Ausschuss beträgt F₁: ([\d,]+) %, F₂: ([\d,]+) %, F₃: ([\d,]+) %.*aus F([₁₂₃])\?/);
    if (!m) return null;
    const w = m.slice(1, 7).map((z) => zahl(z) / 100);
    const a = w.slice(0, 3), d = w.slice(3), i = INDEX[m[7]];
    const zell = a.map((x, j) => x * d[j]);
    const pd = zell[0] + zell[1] + zell[2];
    return { richtig: zell[i] / pd, toleranz: T, falsch: [[a[i], "allen Teilen"], [d[i], "Richtung vertauscht"], [zell[i], "Pfad"]] };
  });
  // ── Leistungskurs: Chancen-Form ──
  await A(5, "A5 Chance", (f) => {
    const m = f.match(/defekt ist, beträgt ([\d,]+) %\. Wie groß ist die Chance/);
    if (!m) return null;
    const p = zahl(m[1]) / 100;
    return { richtig: p / (1 - p), toleranz: T, falsch: [[1 - p, "Gegenwahrscheinlichkeit"], [(1 - p) / p, "Kehrwert"], [p / (1 + p), "Umgekehrt gerechnet"]] };
  });
  const bayesPos = (p, s, sp) => (p * s) / (p * s + (1 - p) * (1 - sp));
  await A(10, "A10 Chance nach dem Test", (f) => {
    const m = f.match(/Prävalenz (\d+) %\. Ein Test hat die Sensitivität (\d+) % und die Spezifität (\d+) %\. Wie groß ist nach einem positiven Test die Chance/);
    if (!m) return null;
    const [p, s, sp] = m.slice(1).map((z) => Number(z) / 100);
    const P1 = bayesPos(p, s, sp);
    return { richtig: P1 / (1 - P1), toleranz: T, falsch: [[(p / (1 - p)) * s, "Mit der Sensitivität allein"], [s / (1 - sp), "Das ist nur LQ"], [P1, "schon die Wahrscheinlichkeit"]] };
  });
  await A(15, "A15 krank trotz negativ", (f) => {
    const m = f.match(/Prävalenz (\d+) %\. Ein Test hat die Sensitivität (\d+) % und die Spezifität (\d+) %\. Bei einer Person fällt er negativ aus/);
    if (!m) return null;
    const [p, s, sp] = m.slice(1).map((z) => Number(z) / 100);
    const P = (p * (1 - s)) / (p * (1 - s) + (1 - p) * sp);
    return { richtig: P, toleranz: T, falsch: [[P / (1 - P), "Das ist die Chance"], [p, "Das ist die Prävalenz"], [p * (1 - s), "nur der Pfad"]] };
  });
  await A(20, "A20 wie viele Tests", (f) => {
    const m = f.match(/Prävalenz ([\d,]+) %\. Ein Test hat die Sensitivität (\d+) % und die Spezifität (\d+) %; wiederholte Tests .* über (\d+) % liegt/);
    if (!m) return null;
    const p = zahl(m[1]) / 100, [s, sp, q] = m.slice(2).map((z) => Number(z) / 100);
    const wieviele = (start) => { let P = start, t = 0; while (P <= q) { P = bayesPos(P, s, sp); t++; } return t; };
    return { richtig: wieviele(p), toleranz: 0.5, falsch: [[wieviele(p) - 1, "Einer zu wenig"], [wieviele(0.5), "Die Chance vorher fehlt"]] };
  });
  const n = await page.locator("#ausfuell-mount > *").count();
  pruefe(n >= 1, `Ausfüllaufgaben: nur ${n} gefunden`);
}

(async () => {
  const browser = await starteBrowser();
  for (const dunkel of [false, true]) {
    const wo = dunkel ? "dunkel" : "hell";
    const page = await neueSeite(browser, { dunkel });
    await oeffne(page, SEITE);
    if (!dunkel) {
      if (will("geruest")) await geruest(page);
      if (will("rechner")) await rechner(page);
      if (will("flaeche")) await flaechenmodell(page);
      if (will("formeln")) await formeln(page);
      if (will("stolper")) await stolperstelle(page);
      if (will("kurse")) await pruefeKurse(page, pruefe, { lk: ["sec-chancen"], gk: ["sec-bayes-rechner", "sec-tafel-umkehr", "sec-formeln", "sec-stolperstelle"] });
      await oeffneOptionale(page);
      if (will("chancen")) await chancen(page);
      if (will("quiz")) await quizze(page);
      if (will("aufgaben")) await aufgaben(page);
    } else if (will("dunkel")) {
      await oeffneOptionale(page);
      // Zwei positive Tests: Erst dann stehen die Faktoren „· LQ“ zwischen den Säulen und werden mitgemessen.
      await page.evaluate(() => { const e = document.getElementById("ch-t"); e.value = "2"; e.dispatchEvent(new Event("input")); });
      await pruefeKontrast(page, bericht, "dunkel");
    }
    await pruefeNotation(page, bericht, wo);
    for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    await page.close();
  }
  await browser.close();
  bericht.abschluss();
})();
