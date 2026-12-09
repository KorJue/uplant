// Fachliche Prüfung: MSS 13, Wahrscheinlichkeitsrechnung, Thema 4 „Stochastische Unabhängigkeit“.
//
// Geprüft wird, was die Seite zeigt, gegen eine unabhängige Rechnung:
//   * die Urne: mit Zurücklegen sind die Äste nach R gleich, ohne verschieden — und das Urteil passt;
//   * die beiden Tafeln: für jede Zelle nennt die Erklärung die Namen der angeklickten Zeile und
//     Spalte, die richtigen Wahrscheinlichkeiten und das richtige Urteil;
//   * das Flächenmodell: Flächen aus dem SVG gemessen, die Schnitte liegen genau dann gleich hoch,
//     wenn P_A(B) = P_Ā(B), und die Bilanz nennt d = P(A ∩ B) − P(A) · P(B);
//   * Thomas’ Stolperstelle: die genannten Grenzen 8 % und 47 % stimmen;
//   * drei Ereignisse (nur Leistungskurs): für alle 60 Auswahlen die Marken A, B, C in den 36 Feldern, die
//     grün gezählten Felder jedes Prüfschritts, jede Anzahl und jeder Bruch der Bilanz, das Urteil — alles
//     gegen eigene Ereignisse, die aus dem Text der Auswahl gelesen werden;
//   * Grund- und Leistungskurs: genau Abschnitt 5 eingeklappt und markiert, kein Vorgriff, eine LK-Aufgabe je Stufe;
//   * die Aufgaben von beiden Seiten.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne, setzeRegler, text, oeffneOptionale } = require("../lib/seite");
const { pruefeKurse, pruefeFormelsammlung } = require("../lib/stochastik");
const { pruefeNotation } = require("../lib/notation");
const { pruefeKontrast } = require("../lib/kontrast");
const { pruefeAufgabe, zahl } = require("../lib/aufgaben");
const fs = require("fs");
const path = require("path");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/mathematik/mss13/01-wahrscheinlichkeitsrechnung/04-stochastische-unabhaengigkeit/index.html";
const WURZEL = path.resolve(__dirname, "..", "..");
const nahe = (a, b, tol = 5e-4) => Number.isFinite(a) && Math.abs(a - b) <= tol;
// Teile einzeln: UPLANT_NUR=geruest,urne,tafel,flaeche,stolper,kurse,drei,quiz,aufgaben,dunkel
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const will = (t) => NUR.length === 0 || NUR.includes(t);

async function geruest(page) {
  const folge = await page.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
  const soll = ["sec-urne-unabhaengig", "sec-multiplikationsregel", "sec-korrelation-kausalitaet", "sec-stolperstelle", "sec-drei-ereignisse",
    "sec-vernetzung", "sec-formelsammlung", "sec-uebungen", "sec-selbsteinschaetzung"];
  pruefe(JSON.stringify(folge) === JSON.stringify(soll), `Gerüst: Abschnitte ${folge.join(", ")} statt ${soll.join(", ")}`);
  pruefeFormelsammlung(pruefe, {
    ordner: path.dirname(SEITE), praefix: "w4",
    formeln: ["P(A ∩ B ∩ C) = P(A) · P(B) · P(C)", "P(A ∩ B ∩ C) = 1/4 ≠ 1/8", "P(A ∩ B̄ ∩ C) = P(A) · P(B̄) · P(C)"],
    lkKaesten: ["Drei Ereignisse"],
    pdfText: ["DREI EREIGNISSE", "Gemeinsam unabhängig: alle vier Gleichungen"],
  });
  const notation = await page.evaluate(() => (document.querySelector(".notation-box") || {}).innerText || "");
  pruefe(/Bigalke\/Köhler/.test(notation) && /P\(B \| A\) = P\(B\)/.test(notation), "Gerüst: der Kasten mit den Schreibweisen fehlt");
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => !h.startsWith("#") && !h.startsWith("http")));
  for (const href of new Set(links)) {
    const ziel = new URL(href.split("#")[0], "http://localhost" + SEITE).pathname;
    const antwort = await page.request.get("http://localhost:" + (process.env.UPLANT_PORT || "8936") + ziel);
    pruefe(antwort.ok(), `Gerüst: der Verweis „${href}“ führt ins Leere (${antwort.status()})`);
  }
}

async function urne(page) {
  for (const modus of ["mit Zurücklegen", "ohne Zurücklegen"]) {
    await page.locator("#urn-mode-toggle button", { hasText: modus }).click();
    const t = await text(page, "#urn-vergleich");
    const m = t.match(/Pgrün\(R\) = ([\d,]+) Prot\(R\) = ([\d,]+) P\(R\) = ([\d,]+)/);
    // 3 grüne, 4 rote Kugeln; R: rot beim zweiten Zug.
    const soll = modus.startsWith("mit") ? [4 / 7, 4 / 7] : [4 / 6, 3 / 6];
    pruefe(!!m && nahe(zahl(m[1]), soll[0], 6e-4) && nahe(zahl(m[2]), soll[1], 6e-4) && nahe(zahl(m[3]), 4 / 7, 6e-4),
      `Urne ${modus}: „${t}“ statt ${soll.map((x) => x.toFixed(3)).join(" / ")}, P(R) = 0,571`);
    pruefe(/unabhängig/.test(t) === modus.startsWith("mit") && /abhängig/.test(t), `Urne ${modus}: falsches Urteil — „${t}“`);
  }
}

async function tafel(page, mount, erklaerung, zeilen, spalten, werte) {
  const N = werte.flat().reduce((s, x) => s + x, 0);
  const zellen = await page.locator(`#${mount} .vft-cell`).all();
  pruefe(zellen.length === 4, `Tafel ${mount}: ${zellen.length} Zellen`);
  for (let i = 0; i < zellen.length; i++) {
    await zellen[i].click();
    const t = await text(page, `#${erklaerung}`);
    const r = Math.floor(i / 2), c = i % 2;
    const pA = (werte[r][0] + werte[r][1]) / N, pB = (werte[0][c] + werte[1][c]) / N, pAB = werte[r][c] / N;
    const wo = `Tafel ${mount}, Zelle ${zeilen[r]} / ${spalten[c]}`;
    pruefe(t.includes(`P(${zeilen[r]}) =`) && t.includes(`P(${spalten[c]}) =`), `${wo}: die Erklärung nennt andere Ereignisse — „${t}“`);
    const z = [...t.matchAll(/= ([\d,]+)(?= |$)/g)].map((x) => zahl(x[1]));
    const inhalt = t.match(/≈ ([\d,]+) P\(.*∩.*\) = \d+\/\d+ ≈ ([\d,]+)/);
    pruefe(!!inhalt && nahe(zahl(inhalt[1]), pA * pB, 6e-4) && nahe(zahl(inhalt[2]), pAB, 6e-4),
      `${wo}: P(A) · P(B) bzw. P(A ∩ B) falsch — „${t}“ (soll ${(pA * pB).toFixed(3)} / ${pAB.toFixed(3)}; gelesen ${z.join(", ")})`);
    pruefe(/abhängig \(korreliert\)/.test(t) === Math.abs(pAB - pA * pB) >= 0.005, `${wo}: falsches Urteil — „${t}“`);
  }
}

async function flaechenmodell(page) {
  for (const [a, x, y] of [[40, 60, 30], [40, 60, 60], [10, 95, 5], [90, 5, 95], [50, 35, 35], [30, 20, 70], [70, 80, 80]]) {
    await setzeRegler(page, "um-a", a);
    await setzeRegler(page, "um-x", x);
    await setzeRegler(page, "um-y", y);
    const wo = `Flächenmodell (P(A) = ${a} %, P_A(B) = ${x} %, P_Ā(B) = ${y} %)`;
    const d = await page.evaluate(() => {
      const svg = document.querySelector("#um-mount svg");
      const q = svg.querySelector('[data-rolle="quadrat"]');
      const F = +q.getAttribute("width") * +q.getAttribute("height");
      const schnitt = Object.fromEntries([...svg.querySelectorAll("[data-schnitt]")].map((l) => [l.dataset.schnitt, +l.getAttribute("y1")]));
      return {
        teile: Object.fromEntries([...svg.querySelectorAll("rect[data-teil]")].map((r) => [r.dataset.teil, (+r.getAttribute("width") * +r.getAttribute("height")) / F])),
        schnitt,
      };
    });
    const pA = a / 100, px = x / 100, py = y / 100;
    const soll = { AB: pA * px, ABq: pA * (1 - px), AqB: (1 - pA) * py, AqBq: (1 - pA) * (1 - py) };
    for (const [k, v] of Object.entries(soll)) pruefe(Math.abs((d.teile[k] || 0) - v) < 2e-3, `${wo}: Fläche ${k} = ${(d.teile[k] || 0).toFixed(4)} statt ${v.toFixed(4)}`);
    const gleichHoch = Math.abs(d.schnitt.A - d.schnitt.Aq) < 0.05;
    pruefe(gleichHoch === (x === y), `${wo}: die Schnitte liegen ${gleichHoch ? "gleich" : "verschieden"} hoch`);
    const pB = soll.AB + soll.AqB, dd = soll.AB - pA * pB;
    const bilanz = await text(page, "#um-bilanz");
    const m = bilanz.match(/d = P\(A ∩ B\) − P\(A\) · P\(B\) = (−?[\d,]+)/);
    pruefe(!!m && nahe(zahl(m[1]), dd, 6e-5), `${wo}: die Bilanz nennt d = ${m && m[1]} statt ${dd.toFixed(4)} — „${bilanz}“`);
    const erkl = await text(page, "#um-text");
    pruefe(/sind unabhängig/.test(erkl) === (x === y), `${wo}: die Erklärung passt nicht — „${erkl}“`);
  }
}

async function stolperstelle(page) {
  const t = await text(page, "#sec-stolperstelle");
  // Männer 47 %, kurze Haare 61 %: mindestens 47 + 61 − 100 = 8 %, höchstens min(47, 61) = 47 %,
  // bei Unabhängigkeit 0,47 · 0,61 = 0,2867.
  pruefe(/zwischen 8 % und 47 %/.test(t), `Stolperstelle: die Grenzen für Männer mit kurzen Haaren fehlen oder sind falsch`);
  pruefe(/0,47 · 0,61 ≈ 0,29/.test(t) && nahe(0.47 * 0.61, 0.29, 0.005), "Stolperstelle: Thomas’ Rechnung ist falsch wiedergegeben");
}

// ---------- 5. Drei Ereignisse (nur Leistungskurs) ----------
// Die Ereignisse werden aus dem Text der Auswahl gelesen und hier unabhängig gebildet — nicht aus den
// Kennungen der Seite.
function ereignisAusText(t) {
  let m;
  if ((m = t.match(/^(\d)\. Würfel gerade$/))) { const w = Number(m[1]); return (i, j) => [i, j][w - 1] % 2 === 0; }
  if ((m = t.match(/^(\d)\. Würfel höchstens (\d)$/))) { const w = Number(m[1]), g = Number(m[2]); return (i, j) => [i, j][w - 1] <= g; }
  if ((m = t.match(/^(\d)\. Würfel zeigt (\d)$/))) { const w = Number(m[1]), g = Number(m[2]); return (i, j) => [i, j][w - 1] === g; }
  if ((m = t.match(/^(\d)\. Würfel zeigt (\d), (\d) oder (\d)$/))) { const w = Number(m[1]), z = m.slice(2).map(Number); return (i, j) => z.includes([i, j][w - 1]); }
  if (t === "Augensumme gerade") return (i, j) => (i + j) % 2 === 0;
  if ((m = t.match(/^Augensumme (\d+)$/))) { const g = Number(m[1]); return (i, j) => i + j === g; }
  if (t === "Pasch") return (i, j) => i === j;
  return null;
}
const ggT = (a, b) => (b === 0 ? a : ggT(b, a % b));
const gekuerzt = (z, n) => (z === 0 ? [0, 1] : [z / ggT(z, n), n / ggT(z, n)]);

async function dreiEreignisse(page) {
  const optionen = await page.evaluate(() => ["a", "b", "c"].map((k) => [...document.querySelectorAll(`#de-${k} option`)].map((o) => [o.value, o.textContent])));
  pruefe(optionen[0].length === 3 && optionen[1].length === 4 && optionen[2].length === 5, `Drei Ereignisse: ${optionen.map((o) => o.length).join("/")} Auswahlen statt 3/4/5`);
  const SCHRITTE = [["A", "B"], ["A", "C"], ["B", "C"], ["A", "B", "C"]];
  let faelle = 0;
  const arten = new Set();
  for (const [va, ta] of optionen[0]) for (const [vb, tb] of optionen[1]) for (const [vc, tc] of optionen[2]) {
    const E = { A: ereignisAusText(ta), B: ereignisAusText(tb), C: ereignisAusText(tc) };
    if (!E.A || !E.B || !E.C) { pruefe(false, `Drei Ereignisse: „${ta}“, „${tb}“ oder „${tc}“ nicht lesbar`); continue; }
    const zaehl = (ks) => { let z = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (ks.every((k) => E[k](i, j))) z++; return z; };
    const n = { A: zaehl(["A"]), B: zaehl(["B"]), C: zaehl(["C"]) };
    const gilt = SCHRITTE.map((ks) => zaehl(ks) * Math.pow(36, ks.length - 1) === ks.reduce((p, k) => p * n[k], 1));
    const paarweise = gilt[0] && gilt[1] && gilt[2];
    const art = paarweise && gilt[3] ? "gemeinsam" : paarweise ? "paarweise" : gilt[3] ? "nur viertes" : "abhängig";
    arten.add(art);
    // Alle Schritte nur für eine Auswahl je Art, sonst Schritt 4 — so bleibt der Lauf kurz.
    const schritte = faelle < 3 || ["w1k3|w1m|s9", "w1g|w2g|w1k4"].includes(`${va}|${vb}|${vc}`) ? [1, 2, 3, 4] : [4];
    faelle++;
    for (const schritt of schritte) {
      await page.evaluate(([a, b, c, st]) => {
        for (const [id, v] of [["de-a", a], ["de-b", b], ["de-c", c]]) { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("change")); }
        const r = document.getElementById("de-schritt"); r.value = String(st); r.dispatchEvent(new Event("input"));
      }, [va, vb, vc, schritt]);
      const wo = `Drei Ereignisse (A „${ta}“, B „${tb}“, C „${tc}“, Schritt ${schritt})`;
      const d = await page.evaluate(() => ({
        felder: [...document.querySelectorAll("#de-mount g.de-feld")].map((g) => ({
          i: +g.dataset.w1, j: +g.dataset.w2, marken: [...g.querySelectorAll("[data-marke]")].map((t) => t.textContent).join(""),
          gruen: g.querySelector("rect").classList.contains("de-treffer"),
        })),
        zeilen: [...document.querySelectorAll("#de-bilanz .de-zeile")].map((z) => ({
          schritt: z.dataset.schritt, urteil: z.dataset.urteil || "", zeichen: (z.querySelector(".de-urteil") || {}).textContent || "",
          brueche: [...z.querySelectorAll(".bruch")].map((b) => [+b.querySelector(".z").textContent, +b.querySelector(".n").textContent]),
          text: z.textContent,
        })),
        erkl: document.getElementById("de-text").textContent,
      }));
      pruefe(d.felder.length === 36, `${wo}: ${d.felder.length} Felder statt 36`);
      const aktuell = SCHRITTE[schritt - 1];
      for (const f of d.felder) {
        const soll = ["A", "B", "C"].filter((k) => E[k](f.i, f.j)).join("");
        if (f.marken !== soll) { pruefe(false, `${wo}: Feld (${f.i}, ${f.j}) trägt „${f.marken}“ statt „${soll}“`); break; }
        const gruen = aktuell.every((k) => E[k](f.i, f.j));
        if (f.gruen !== gruen) { pruefe(false, `${wo}: Feld (${f.i}, ${f.j}) ist ${f.gruen ? "" : "nicht "}grün markiert`); break; }
      }
      // Zeile 0: P(A), P(B), P(C) je als Anzahl/36 und gekürzt (gekürzte ganze Zahlen ohne Bruch gibt es hier nicht).
      const z0 = d.zeilen.find((z) => z.schritt === "0");
      const soll0 = ["A", "B", "C"].flatMap((k) => [[n[k], 36], gekuerzt(n[k], 36)]);
      pruefe(!!z0 && JSON.stringify(z0.brueche) === JSON.stringify(soll0), `${wo}: P(A), P(B), P(C) als ${z0 && JSON.stringify(z0.brueche)} statt ${JSON.stringify(soll0)}`);
      for (let s = 1; s <= 4; s++) {
        const z = d.zeilen.find((x) => x.schritt === String(s));
        if (s > schritt) { pruefe(!z, `${wo}: Zeile ${s} steht schon da`); continue; }
        if (!z) { pruefe(false, `${wo}: Zeile ${s} fehlt`); continue; }
        const ks = SCHRITTE[s - 1], m = zaehl(ks);
        const prodZ = ks.reduce((p, k) => p * n[k], 1), prodN = Math.pow(36, ks.length);
        // Schnitt als m/36, gekürzt (fehlt bei 0), dann je Faktor gekürzt, dann das gekürzte Produkt.
        const soll = [[m, 36], ...(m ? [gekuerzt(m, 36)] : []), ...ks.map((k) => gekuerzt(n[k], 36)), gekuerzt(prodZ, prodN)]
          .filter(([zz, nn]) => nn !== 1);
        pruefe(JSON.stringify(z.brueche) === JSON.stringify(soll), `${wo}: Zeile ${s} zeigt ${JSON.stringify(z.brueche)} statt ${JSON.stringify(soll)}`);
        pruefe(z.zeichen === (gilt[s - 1] ? "=" : "≠") && z.text.includes(gilt[s - 1] ? "✓" : "✗"), `${wo}: Zeile ${s} urteilt „${z.zeichen}“ statt „${gilt[s - 1] ? "=" : "≠"}“`);
      }
      const u = d.zeilen.find((z) => z.urteil);
      const sollU = { gemeinsam: "gemeinsam unabhängig", paarweise: "paarweise, aber nicht gemeinsam unabhängig" }[art] || "nicht unabhängig";
      if (schritt === 4) pruefe(!!u && u.urteil.startsWith(sollU), `${wo}: Urteil „${u && u.urteil}“ statt „${sollU}“`);
      else pruefe(!u, `${wo}: das Urteil steht schon vor dem letzten Schritt da`);
      const mz = zaehl(aktuell);
      pruefe(d.erkl.includes(`die ${mz} Ergebnisse in ${aktuell.join(" ∩ ")}`), `${wo}: die Erklärung nennt nicht die ${mz} Ergebnisse — „${d.erkl}“`);
      if (schritt === 4) {
        const passt = { gemeinsam: /Alle vier Gleichungen gelten/, paarweise: /Paarweise Unabhängigkeit reicht also nicht/, "nur viertes": /vierte Gleichung allein/, abhängig: /Schon ein Paar ist abhängig/ }[art];
        pruefe(passt.test(d.erkl), `${wo}: die Erklärung passt nicht zur Art „${art}“ — „${d.erkl}“`);
      } else {
        pruefe(/diese Gleichung gilt/.test(d.erkl) === gilt[schritt - 1], `${wo}: die Erklärung urteilt falsch über Schritt ${schritt} — „${d.erkl}“`);
      }
    }
  }
  // Alle vier Arten müssen sich einstellen lassen — sonst zeigt der Abschnitt nicht, was er behauptet.
  for (const art of ["gemeinsam", "paarweise", "nur viertes", "abhängig"]) pruefe(arten.has(art), `Drei Ereignisse: keine Auswahl zeigt den Fall „${art}“`);
  // Das Münzbeispiel: P(KK) = 1/4 für A ∩ B, A ∩ C, B ∩ C und A ∩ B ∩ C, das Produkt aus dreien 1/8.
  const bsp = await text(page, "#sec-drei-ereignisse .beispiel-box");
  pruefe(/P\(A ∩ B ∩ C\) = P\(KK\) = 1\/4, aber P\(A\) · P\(B\) · P\(C\) = 1\/8/.test(bsp), `Drei Ereignisse: das Münzbeispiel fehlt oder ist falsch — „${bsp}“`);
  await page.evaluate(() => { for (const [id, v] of [["de-a", "w1g"], ["de-b", "w2g"], ["de-c", "sg"]]) { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("change")); } const r = document.getElementById("de-schritt"); r.value = "1"; r.dispatchEvent(new Event("input")); });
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
  await page.locator("#se-liste .se-zeile").nth(1).locator("button").nth(2).click();
  const aus = await page.evaluate(() => document.getElementById("se-auswertung").innerHTML);
  pruefe(/href="#sec-multiplikationsregel"/.test(aus), `Selbsteinschätzung: kein Verweis zurück zur Multiplikationsregel — „${aus}“`);
  await page.evaluate(() => localStorage.clear());
}

const T = 0.0006, T5 = 0.00006;
// Gemessen mit UPLANT_ZUEGE=25 tests/werkzeug-streuung.js (200 Würfe je Aufgabe, 10⁻⁴-Quantil für 0,8 · n);
// bei zwei Messungen (vor und nach den LK-Aufgaben) jeweils die kleinere.
const SCHRANKE = {1: 19, 2: 19, 3: 19, 4: 19, 5: 18, 6: 21, 7: 18, 8: 19, 9: 15, 10: 15, 11: 17, 12: 22, 13: 16, 14: 13, 15: 20, 16: 12, 17: 13, 18: 18, 19: 20, 20: 15};

async function aufgaben(page) {
  const r = 25;
  const A = (nr, name, deute) => pruefeAufgabe(page, bericht, { nr, name, runden: r, mindestensVerschieden: SCHRANKE[nr] ?? 5, deute });
  const jaNein = (unabh) => ({ richtig: unabh ? "ja" : "nein", falsch: [[unabh ? "nein" : "ja", "Vergleiche"], ["vielleicht", "„ja“ oder „nein“"]] });
  await A(1, "A1 Multiplikationsregel", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+) und P\(B\) = ([\d,]+)\. Berechne P\(A ∩ B\)/);
    if (!m) return null;
    const [a, b] = m.slice(1).map(zahl);
    return { richtig: a * b, toleranz: T, falsch: [[a + b, "nicht addiert"], [a + b - a * b, "A oder B"], [(1 - a) * (1 - b), "keines"]] };
  });
  await A(2, "A2 ja oder nein", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+), P\(B\) = ([\d,]+) und P\(A ∩ B\) = ([\d,]+)/);
    if (!m) return null;
    const [a, b, ab] = m.slice(1).map(zahl);
    return jaNein(Math.abs(a * b - ab) < 1e-9);
  });
  await A(3, "A3 P_A(B)", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+), P\(B\) = ([\d,]+)\. Wie groß ist PA\(B\)/);
    if (!m) return null;
    const [a, b] = m.slice(1).map(zahl);
    return { richtig: b, toleranz: T, falsch: [[a * b, "ändert bei Unabhängigkeit nichts"], [a, "Das ist P(A)"], [b / a, "= P(B)"]] };
  });
  await A(4, "A4 Gegenereignis", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+) und P\(B\) = ([\d,]+)\. Berechne P\(Ā ∩ B\)/);
    if (!m) return null;
    const [a, b] = m.slice(1).map(zahl);
    return { richtig: (1 - a) * b, toleranz: T, falsch: [[a * b, "nicht A"], [(1 - a) * (1 - b), "nicht B̄"]] };
  });
  await A(6, "A6 Umfrage", (f) => {
    const m = f.match(/\(A ∩ B: (\d+), A: (\d+), B: (\d+), alle: (\d+)\)/);
    if (!m) return null;
    const [ab, a, b, N] = m.slice(1).map(Number);
    // Ganzzahlig verglichen: |A ∩ B| · N = |A| · |B|.
    return jaNein(ab * N === a * b);
  });
  await A(7, "A7 Zelle für Unabhängigkeit", (f) => {
    const m = f.match(/Von (\d+) Personen gehören (\d+) zur Gruppe A und (\d+) zur Gruppe B/);
    if (!m) return null;
    const [N, a, b] = m.slice(1).map(Number);
    const ab = (a * b) / N;
    return { richtig: ab, toleranz: 0.5, falsch: [[a * b, "gilt für Wahrscheinlichkeiten"], [b - ab, "aber nicht in A"]] };
  });
  await A(8, "A8 mindestens einer", (f) => {
    const m = f.match(/Wahrscheinlichkeit ([\d,]+) an, der zweite mit ([\d,]+)\./);
    if (!m) return null;
    const [a, b] = m.slice(1).map(zahl);
    return { richtig: 1 - (1 - a) * (1 - b), toleranz: T, falsch: [[a + b, "doppelt gezählt"], [a * b, "beide schlagen an"], [1 - a * b, "nicht „nicht beide“"]] };
  });
  await A(9, "A9 mit und ohne Zurücklegen", (f) => {
    const m = f.match(/liegen (\d+) grüne und (\d+) rote Kugeln/);
    if (!m) return null;
    const g = Number(m[1]), n = g + Number(m[2]);
    return {
      felder: [g / n, (g - 1) / (n - 1)], toleranz: T,
      falschFelder: [[0, (g - 1) / (n - 1), "wieder vollständig"], [1, g / n, "fehlt eine grüne Kugel"], [1, (g / n) * ((g - 1) / (n - 1)), "Pfad P(G ∩ H)"]],
    };
  });
  await A(11, "A11 P(B) zurück", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+) und P\(A ∩ B\) = ([\d,]+)\. Berechne P\(B\)/);
    if (!m) return null;
    const [a, ab] = m.slice(1).map(zahl);
    return { richtig: ab / a, toleranz: T, falsch: [[ab * a, "nicht multipliziert"], [a - ab, "P(A ∩ B̄)"], [ab, "selbst"]] };
  });
  await A(12, "A12 Thomas’ Frage", (f) => {
    const m = f.match(/waren ([\d,]+) % der Befragten weiblich, ([\d,]+) % hatten lange Haare, und ([\d,]+) % waren weiblich/);
    if (!m) return null;
    const [w, l, wl] = m.slice(1).map((z) => zahl(z) / 100);
    return { richtig: 1 - w - l + wl, toleranz: T, falsch: [[(1 - w) * (1 - l), "Thomas’ Fehler"], [1 - w - l, "doppelt abgezogen"], [1 - wl, "nicht weiblich-langhaarig"]] };
  });
  await A(13, "A13 Schal und Erkältung", (f) => {
    const m = f.match(/100 Personen: (\d+) tragen einen Schal \(S\), (\d+) sind erkältet \(E\), (\d+) tragen/);
    if (!m) return null;
    const [s, e, se] = m.slice(1).map(Number);
    return jaNein(se * 100 === s * e);
  });
  await A(14, "A14 drei Ereignisse", (f) => {
    const m = f.match(/Wahrscheinlichkeiten ([\d,]+), ([\d,]+) und ([\d,]+)\./);
    if (!m) return null;
    const [a, b, c] = m.slice(1).map(zahl);
    return { richtig: (1 - a) * (1 - b) * (1 - c), toleranz: T5, falsch: [[a * b * c, "alle drei bestanden"], [1 - a * b * c, "nicht alle drei"], [3 - a - b - c, "multipliziert"]] };
  });
  await A(16, "A16 Reihenschaltung", (f) => {
    const m = f.match(/Wahrscheinlichkeiten ([\d,]+), ([\d,]+) und ([\d,]+)\. Sie läuft/);
    if (!m) return null;
    const [a, b, c] = m.slice(1).map(zahl);
    return { richtig: a * b * c, toleranz: T5, falsch: [[1 - (1 - a) * (1 - b) * (1 - c), "Parallelschaltung"], [Math.min(a, b, c), "schwächste"], [(a + b + c) / 3, "Mittelwert"]] };
  });
  await A(17, "A17 Parallelschaltung", (f) => {
    const m = f.match(/Wahrscheinlichkeit ([\d,]+), ([\d,]+) bzw\. ([\d,]+)\./);
    if (!m) return null;
    const [a, b, c] = m.slice(1).map(zahl);
    const aus = (1 - a) * (1 - b) * (1 - c);
    return { richtig: 1 - aus, toleranz: T5, falsch: [[a * b * c, "Reihenschaltung"], [Math.max(a, b, c), "beste Pumpe"], [aus, "alle ausfallen"]] };
  });
  await A(18, "A18 unabhängige Tafel", (f) => {
    const m = f.match(/Von (\d+) Personen gehören (\d+) zu A und (\d+) zu B/);
    if (!m) return null;
    const [N, a, b] = m.slice(1).map(Number);
    const ab = (a * b) / N, qq = ((N - a) * (N - b)) / N;
    return { felder: [ab, qq], toleranz: 0.5, falschFelder: [[0, a * b, "durch N teilen"], [1, N - a - b, "doppelt abgezogen"]] };
  });
  await A(19, "A19 wie stark abhängig", (f) => {
    const m = f.match(/P\(A\) = ([\d,]+), PA\(B\) = ([\d,]+) und PĀ\(B\) = ([\d,]+)/);
    if (!m) return null;
    const [a, x, y] = m.slice(1).map(zahl);
    // Unabhängig über die Formel d = P(A) · P(Ā) · (P_A(B) − P_Ā(B)) gerechnet.
    const d = a * (1 - a) * (x - y);
    return { richtig: d, toleranz: T, falsch: [[-d, "Vorzeichen"], [a * x - a * y, "beide Pfade"], [x - y, "gefragt ist aber d"]] };
  });
  // ---------- Leistungskurs: drei Ereignisse ----------
  await A(5, "A5 Gegenereignis bei drei Ereignissen", (f) => {
    const m = f.match(/gemeinsam stochastisch unabhängig mit P\(A\) = ([\d,]+), P\(B\) = ([\d,]+) und P\(C\) = ([\d,]+)\. Berechne P\(A ∩ B̄ ∩ C\)/);
    if (!m) return null;
    const [a, b, c] = m.slice(1).map(zahl);
    return { richtig: a * (1 - b) * c, toleranz: T, falsch: [[a * b * c, "Gefragt ist B̄"], [a * (1 - b) * (1 - c), "C soll eintreten"], [(1 - a) * b * (1 - c), "Eintreten und Nichteintreten vertauscht"]] };
  });
  await A(10, "A10 drei Ereignisse an zwei Würfeln", (f) => {
    const m = f.match(/A: (.+?), B: (.+?), C: (.+?)\. Berechne P\(A ∩ B ∩ C\) durch Abzählen/);
    if (!m) return null;
    // Eigene Lesart der Ereignisse — unabhängig von den Listen der Seite.
    const lies = (t) => {
      let x;
      if ((x = t.match(/^der (\d)\. Würfel zeigt eine gerade Zahl$/))) { const w = +x[1]; return (i, j) => [i, j][w - 1] % 2 === 0; }
      if ((x = t.match(/^der (\d)\. Würfel zeigt höchstens (\d)$/))) { const w = +x[1], g = +x[2]; return (i, j) => [i, j][w - 1] <= g; }
      if ((x = t.match(/^der (\d)\. Würfel zeigt mindestens (\d)$/))) { const w = +x[1], g = +x[2]; return (i, j) => [i, j][w - 1] >= g; }
      if ((x = t.match(/^der (\d)\. Würfel zeigt eine (\d)$/))) { const w = +x[1], g = +x[2]; return (i, j) => [i, j][w - 1] === g; }
      if (t === "die Augensumme ist gerade") return (i, j) => (i + j) % 2 === 0;
      if ((x = t.match(/^die Augensumme ist (\d+)$/))) { const g = +x[1]; return (i, j) => i + j === g; }
      if ((x = t.match(/^die Augensumme ist höchstens (\d+)$/))) { const g = +x[1]; return (i, j) => i + j <= g; }
      if ((x = t.match(/^die Augensumme ist mindestens (\d+)$/))) { const g = +x[1]; return (i, j) => i + j >= g; }
      if (t === "es fällt ein Pasch") return (i, j) => i === j;
      return null;
    };
    const E = m.slice(1).map(lies);
    if (E.some((e) => !e)) { pruefe(false, `A10: Ereignis nicht lesbar — „${f}“`); return null; }
    const z = (...es) => { let k = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (es.every((e) => e(i, j))) k++; return k; };
    const prod = (z(E[0]) * z(E[1]) * z(E[2])) / 46656;
    return { richtig: z(...E) / 36, toleranz: T, falsch: [[prod, "gilt nur bei gemeinsamer Unabhängigkeit"], [z(E[0], E[1]) / 36, "Das ist P(A ∩ B)"]] };
  });
  await A(15, "A15 nur paarweise unabhängig", (f) => {
    const m = f.match(/paarweise stochastisch unabhängig mit P\(A\) = ([\d,]+), P\(B\) = ([\d,]+), P\(C\) = ([\d,]+)\. Außerdem ist P\(A ∩ B ∩ C\) = ([\d,]+)\./);
    if (!m) return null;
    const [a, b, c, t] = m.slice(1).map(zahl);
    // Gibt es solche Ereignisse? Alle acht Felder der Achtfeldertafel müssen ≥ 0 sein; und t ≠ a · b · c, sonst
    // wären sie gemeinsam unabhängig und die Aufgabe hätte keinen Sinn.
    const felder = [t, a * b - t, a * c - t, b * c - t, a - a * b - a * c + t, b - a * b - b * c + t, c - a * c - b * c + t, 1 - a - b - c + a * b + a * c + b * c - t];
    pruefe(felder.every((x) => x >= -1e-12) && Math.abs(t - a * b * c) > 1e-9, `A15: die Angaben ${a}/${b}/${c}/${t} passen zu keinen paarweise unabhängigen Ereignissen`);
    return { richtig: a * b - t, toleranz: T, falsch: [[a * b * (1 - c), "setzt gemeinsame Unabhängigkeit voraus"], [a * b, "Das ist ganz P(A ∩ B)"], [t, "Das ist P(A ∩ B ∩ C)"]] };
  });
  await A(20, "A20 zwei von drei", (f) => {
    const m = f.match(/Wahrscheinlichkeiten ([\d,]+), ([\d,]+) und ([\d,]+) fehlerfrei, und zwar gemeinsam unabhängig/);
    if (!m) return null;
    const p = m.slice(1).map(zahl);
    // Über alle acht Ausgänge summiert, statt über die Formel der Seite.
    let soll = 0;
    for (let maske = 0; maske < 8; maske++) {
      const an = [0, 1, 2].map((i) => (maske >> i) & 1);
      if (an.reduce((x, y) => x + y, 0) >= 2) soll += an.reduce((w, b, i) => w * (b ? p[i] : 1 - p[i]), 1);
    }
    return { richtig: soll, toleranz: T5, falsch: [[p[0] * p[1] * p[2], "Das ist „alle drei“"], [p[0] * p[1] + p[0] * p[2] + p[1] * p[2], "dreimal gezählt"], [1 - (1 - p[0]) * (1 - p[1]) * (1 - p[2]), "Das ist „mindestens einer“"]] };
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
      if (will("urne")) await urne(page);
      if (will("tafel")) {
        await tafel(page, "mult-vft-mount", "mult-explain", ["arbeitet mehr als 40h/Woche", "arbeitet bis zu 40h/Woche"], ["schläft ruhig", "schläft unruhig"], [[213, 132], [126, 50]]);
        await tafel(page, "korrelation-vft-mount", "korrelation-explain", ["trägt Schal", "kein Schal"], ["erkältet", "nicht erkältet"], [[35, 15], [5, 45]]);
      }
      if (will("flaeche")) await flaechenmodell(page);
      if (will("stolper")) await stolperstelle(page);
      if (will("kurse")) await pruefeKurse(page, pruefe, { lk: ["sec-drei-ereignisse"], gk: ["sec-urne-unabhaengig", "sec-multiplikationsregel", "sec-korrelation-kausalitaet", "sec-stolperstelle"] });
      await oeffneOptionale(page);
      if (will("drei")) await dreiEreignisse(page);
      if (will("quiz")) await quizze(page);
      if (will("aufgaben")) await aufgaben(page);
    } else if (will("dunkel")) {
      await oeffneOptionale(page);
      await pruefeKontrast(page, bericht, "dunkel");
    }
    await pruefeNotation(page, bericht, wo);
    for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    await page.close();
  }
  await browser.close();
  bericht.abschluss();
})();
