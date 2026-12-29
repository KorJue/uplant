// Bausteine für die Prüfung der gestaffelten Übungsaufgaben.
//
// Jede fachliche Prüfung liest den gewürfelten Aufgabentext, rechnet die
// Antwort unabhängig nach und trägt sie ein. Zusätzlich wird — soweit die
// Aufgabe Fehlerhinweise anbietet — jeder vorgesehene Fehlerwert eingetragen
// und geprüft, dass genau sein Hinweis erscheint.

"use strict";

const STUFEN = ["einfach", "mittel", "schwierig", "komplex"];

// Deutsche Zahl aus einem Anzeigetext lesen: Tausenderpunkte weg, Komma zu
// Punkt, echtes Minuszeichen zu Bindestrich.
function zahl(text) {
  const m = String(text).replace(/−/g, "-").replace(/\.(?=\d{3}\b)/g, "").match(/-?\d+(?:,\d+)?/);
  return m ? parseFloat(m[0].replace(",", ".")) : NaN;
}

// Alle Zahlen einer Zeile in der Reihenfolge ihres Auftretens.
function zahlen(text) {
  const roh = String(text).replace(/−/g, "-").replace(/\.(?=\d{3}\b)/g, "");
  return (roh.match(/-?\d+(?:,\d+)?/g) || []).map((s) => parseFloat(s.replace(",", ".")));
}

// Zahlen werden in deutscher Schreibweise eingegeben; Zeichenketten — etwa
// ein Bruch „3/4“ — gehen unverändert durch. Gerundet wird auf sechs Stellen:
// Ein Mensch tippt „108“, nicht „108,00000000000003“, und die Seite muss mit
// dieser Eingabe zurechtkommen.
function deutsch(x) {
  if (typeof x !== "number") return String(x);
  return String(Number(x.toFixed(6))).replace(".", ",");
}

// Die Aufgaben stehen in Reitern — je Stufe einer. Wie viele Aufgaben in einem Reiter liegen, wird
// aus der Seite GELESEN und nicht angenommen: Der Übungsblock wächst von vier auf acht Aufgaben,
// und beide Größen müssen sich prüfen lassen, solange nicht alle Seiten umgestellt sind.
async function aufgabenProReiter(page) {
  await page.locator("#exercises-mount .schwierigkeit-tabs button").first().click();
  return page.locator("#exercises-mount .schwierigkeit-tab-panel .aufgabe-box").count();
}

async function oeffneAufgabe(page, nr, proReiter) {
  const k = proReiter || (await aufgabenProReiter(page));
  await page.locator("#exercises-mount .schwierigkeit-tabs button").nth(Math.floor((nr - 1) / k)).click();
  return `#exercises-mount .schwierigkeit-tab-panel .aufgabe-box:nth-of-type(${((nr - 1) % k) + 1})`;
}

async function wuerfle(page, box) {
  await page.locator(`${box} .btn-wuerfeln`).click();
  return (await page.locator(`${box} .aufgabe-prompt`).innerText()).replace(/\s+/g, " ").trim();
}

async function antworte(page, box, wert) {
  await page.locator(`${box} input`).fill(deutsch(wert));
  await page.locator(`${box} .btn-primary`).click();
  return (await page.locator(`${box} .aufgabe-feedback`).innerText()).replace(/\s+/g, " ").trim();
}

// Aufgaben zum Ausfüllen: Jedes Feld bekommt seinen Wert, dann wird geprüft.
async function antworteFelder(page, box, werte) {
  const felder = await page.locator(`${box} .aufgabe-feld input`).all();
  for (let i = 0; i < felder.length; i++) await felder[i].fill(deutsch(werte[i]));
  await page.locator(`${box} .btn-primary`).click();
  return (await page.locator(`${box} .aufgabe-feedback`).innerText()).replace(/\s+/g, " ").trim();
}

// Das erste Ergebnis, das unter den fett gesetzten Stellen der Musterlösung fehlt; null, wenn alle der Reihe nach dastehen.
function fehlendesErgebnis(fett, ergebnisse) {
  let i = 0;
  for (const soll of ergebnisse) {
    if (typeof soll !== "number") continue;
    const zeigt = (text) => (String(text).replace(/−/g, "-").replace(/\.(?=\d{3}\b)/g, "").match(/-?\d+(?:,\d+)?/g) || []).some((t) => {
      const stellen = (t.split(",")[1] || "").length;
      return Math.abs(parseFloat(t.replace(",", ".")) - soll) <= 0.5 * 10 ** -stellen + 1e-9 * Math.max(1, Math.abs(soll));
    });
    while (i < fett.length && !zeigt(fett[i])) i++;
    if (i === fett.length) return deutsch(soll);
    i++;
  }
  return null;
}

// Treibt eine Aufgabe über viele Runden.
//
//   deute(frage, roh) → null (unlesbar) oder
//     { richtig, toleranz?, falsch?: [[wert, musterImHinweis], …], pruefe?(frage, rueckmeldung) }
//
// `roh` stammt aus dem optionalen `liesRoh(page, box)`. Es wird gebraucht, wo
// die Aufgabe Brüche als übereinandergesetzte Elemente zeigt: Im reinen Text
// stünde dann nur „3 4“, und Zähler und Nenner wären nicht zu unterscheiden.
//
// `loesung: true` liest auch die Musterlösung: Die fett gesetzten Ergebnisse müssen der Reihe nach die
// nachgerechneten Antworten zeigen, gerundet auf die Stellen, die dort stehen. Ohne diese Option fiele
// eine Musterlösung mit falschem Rechenweg nicht auf, solange die Seite die richtige Antwort anerkennt.
//
// `mindestensVerschieden` ist die Streuungsschranke; sie gehört im Aufrufer
// ausgerechnet und kommentiert (E − 3σ), nicht geraten.
async function pruefeAufgabe(page, bericht, { nr, name, runden = 40, mindestensVerschieden, deute, liesRoh, loesung = false }) {
  const proReiter = await aufgabenProReiter(page);
  const box = await oeffneAufgabe(page, nr, proReiter);
  const soll = STUFEN[Math.floor((nr - 1) / proReiter)];
  const stufe = (await page.locator(`${box} .schwierigkeit-badge`).innerText()).trim().toLowerCase();
  bericht.pruefe(stufe === soll, `${name}: Stufe „${stufe}“ statt „${soll}“`);
  // Gleich nach dem Öffnen des Reiters, vor jedem Würfeln: Eine Aufgabe mit mehreren Feldern zeigt
  // kein zusätzliches einzelnes Antwortfeld. (Die Werkbank ließ es beim ersten Aufbau stehen, weil
  // die Aufgabe da noch nicht im Dokument hing — nach dem ersten Würfeln war es weg.)
  const felderAnfang = await page.locator(`${box} .aufgabe-feld input`).count();
  const einzelnAnfang = await page.locator(`${box} .exercise-input-row input`).count();
  bericht.pruefe(felderAnfang ? einzelnAnfang === 0 : einzelnAnfang === 1,
    `${name}: beim ersten Anzeigen ${felderAnfang} Felder und ${einzelnAnfang} einzelne Antwortfelder`);

  const gesehen = new Set();
  for (let i = 0; i < runden; i++) {
    const frage = await wuerfle(page, box);
    gesehen.add(frage);
    const roh = liesRoh ? await liesRoh(page, box) : null;
    const d = deute(frage, roh);
    if (!d) { bericht.pruefe(false, `${name}: Aufgabe nicht lesbar — „${frage}“`); continue; }

    // Eine Aufgabe zum Ausfüllen hat mehrere Felder; sie werden alle gefüllt und zusammen geprüft.
    const rueck = d.felder
      ? await antworteFelder(page, box, d.felder)
      : await antworte(page, box, d.richtig);
    bericht.pruefe(rueck.includes("✓ Richtig"),
      `${name}: die nachgerechnete Antwort ${d.felder ? d.felder.join(" | ") : d.richtig} wird nicht anerkannt — „${frage}“`);
    bericht.pruefe(rueck.includes("Musterlösung"), `${name}: keine Musterlösung — „${frage}“`);
    if (loesung) {
      const fett = await page.evaluate((s) => [...document.querySelectorAll(`${s} .musterloesung strong`)].map((e) => e.textContent), box);
      const fehlt = fehlendesErgebnis(fett, d.felder || [d.richtig]);
      bericht.pruefe(fehlt === null, `${name}: in der Musterlösung steht das Ergebnis ${fehlt} nicht (fett: ${fett.join(" | ")}) — „${frage}“`);
    }
    if (d.pruefe) d.pruefe(frage, rueck);

    // Bei mehreren Feldern wird jedes einzeln verdorben: Sonst bliebe unbemerkt, wenn die Seite
    // nur eines davon wirklich prüft.
    //
    // Wie bei den Einzelantworten gilt: Fallen zwei Fehlerwerte DESSELBEN Feldes auf dieselbe
    // Zahl — etwa wenn die Mitte der Urliste zufällig das arithmetische Mittel trifft —, nennt
    // die Seite den zuerst geprüften Hinweis. Dann wird nur noch die Zurückweisung verlangt.
    const gleichFeld = (a, b) => (typeof a === "number" && typeof b === "number"
      ? Math.abs(a - b) < (d.toleranz ?? 0.5) : String(a) === String(b));
    const geprueftJeFeld = new Map();
    for (const [idx, wert, muster] of d.falschFelder || []) {
      if (wert === null || wert === undefined || (typeof wert === "number" && !Number.isFinite(wert))) continue;
      // Fällt der Fehlerwert mit der Lösung zusammen, taugt er nicht als Probe — bei Brüchen ist
      // das eine Frage der Zeichenkette, nicht des Abstands.
      if (gleichFeld(wert, d.felder[idx])) continue;
      const bisher = geprueftJeFeld.get(idx) || [];
      const verdeckt = bisher.some((f) => gleichFeld(f, wert));
      bisher.push(wert);
      geprueftJeFeld.set(idx, bisher);
      const werte = d.felder.slice();
      werte[idx] = wert;
      const r = await antworteFelder(page, box, werte);
      bericht.pruefe(r.includes("Noch nicht richtig"),
        `${name}: im Feld ${idx + 1} wird ${wert} anerkannt — „${frage}“`);
      if (muster && !verdeckt) {
        bericht.pruefe(r.includes(muster),
          `${name}: im Feld ${idx + 1} fehlt bei ${wert} der Hinweis „${muster}“ — „${frage}“`);
      }
    }

    // Die Fehlerwerte stehen in der Reihenfolge, in der die Seite ihre Hinweise
    // prüft. Fallen zwei Fehler auf dieselbe Zahl — bei α = β sind „nur α
    // abgezogen“ und „nur β abgezogen“ dieselbe Antwort —, nennt die Seite den
    // zuerst geprüften. Dann wird nur noch die Zurückweisung verlangt, nicht
    // mehr der bestimmte Hinweis.
    const schonGeprueft = [];
    for (const [falsch, muster] of d.falsch || []) {
      if (falsch === null || falsch === undefined) continue;
      if (typeof falsch === "number" && !Number.isFinite(falsch)) continue;
      const eps = d.toleranz ?? 0.5;
      const gleich = (a, b) => (typeof a === "number" && typeof b === "number"
        ? Math.abs(a - b) < eps : String(a) === String(b));
      // Fällt ein Fehlerwert mit der Lösung zusammen, taugt er nicht als Probe.
      if (gleich(falsch, d.richtig)) continue;
      const verdeckt = schonGeprueft.some((f) => gleich(f, falsch));
      schonGeprueft.push(falsch);
      const r = await antworte(page, box, falsch);
      bericht.pruefe(r.includes("Noch nicht richtig"),
        `${name}: die falsche Antwort ${falsch} wird anerkannt — „${frage}“`);
      if (muster && !verdeckt) {
        bericht.pruefe(r.includes(muster),
          `${name}: bei der Eingabe ${falsch} fehlt der Hinweis „${muster}“ — „${frage}“`);
      }
    }
  }
  bericht.pruefe(gesehen.size >= mindestensVerschieden,
    `${name}: nur ${gesehen.size} verschiedene Aufgaben in ${runden} Zügen (erwartet ≥ ${mindestensVerschieden})`);
}

// Erwartete Zahl verschiedener Aufgaben bei n gleich wahrscheinlichen
// Kandidaten und k Zügen, samt Streuung — damit die Schranke ausgerechnet und
// nicht geraten wird.
function streuung(n, k) {
  const a = Math.pow(1 - 1 / n, k);
  const b = Math.pow(1 - 2 / n, k);
  const E = n * (1 - a);
  const varianz = Math.max(0, n * a + n * (n - 1) * b - n * n * a * a);
  return { E, sigma: Math.sqrt(varianz), schranke: Math.floor(E - 3 * Math.sqrt(varianz)) };
}

module.exports = { oeffneAufgabe, aufgabenProReiter, wuerfle, antworte, antworteFelder, pruefeAufgabe, zahl, zahlen, deutsch, streuung, STUFEN };
