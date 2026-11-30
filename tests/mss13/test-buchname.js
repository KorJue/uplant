// Prüfung: Die MSS-13-Seiten nennen Bigalke/Köhler nicht im Text (siehe CLAUDE.md, Pflichtenheft).
//
// Vorgabe des Projektinhabers: Die Darstellung und Schreibweise folgt dem Buch, aber die Seite schreibt nicht
// „Bigalke/Köhler legen … hin“ — weder im Fließtext noch in einer Musterlösung noch in der Formelsammlung.
// Erlaubt ist das Buch nur an zwei Stellen:
//   * im Kasten mit den Schreibweisen (notation-box), wo es neben „Fundamente“ und „auch üblich“ steht
//     (Entscheidung des Projektinhabers);
//   * in den Hinweisen für Lehrkräfte unter „Literatur“ (eigene Dateien *lehrkraefte.html).
// Code-Kommentare sieht niemand und zählen nicht.
//
// Die Prüfung findet ihre Seiten selbst:
//   * jede HTML-Seite unter mathematik/mss13/ im Browser, Text ohne den Schreibweisen-Kasten;
//   * jede Skriptdatei dort ohne Kommentare — so fallen auch Musterlösungen und Hinweise auf, die gerade
//     nicht gewürfelt sind;
//   * jede Formelsammlung, deren Ziel tools/formelsammlung/README.md unter mathematik/mss13/ nennt: Quelle und
//     fertiges PDF (Text über pdftotext).

"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const MSS13 = path.join(WURZEL, "mathematik/mss13");
const BUCH = /Bigalke|Köhler/;

function dateien(ordner, endung) {
  const aus = [];
  for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
    const p = path.join(ordner, e.name);
    if (e.isDirectory()) aus.push(...dateien(p, endung));
    else if (e.name.endsWith(endung)) aus.push(p);
  }
  return aus.sort();
}
const rel = (p) => path.relative(WURZEL, p);

// Kommentare entfernen: Blockkommentare, ganze Kommentarzeilen und Kommentare hinter Code („ // …“ mit
// Leerzeichen davor und danach — so bleibt „https://“ in einer Zeichenkette stehen).
function ohneKommentare(quelle) {
  return quelle.replace(/\/\*[\s\S]*?\*\//g, "").split("\n")
    .filter((z) => !/^\s*\/\//.test(z))
    .map((z) => z.replace(/\s\/\/\s.*$/, ""))
    .join("\n");
}

(async () => {
  // ---- Skripte ----
  const skripte = dateien(MSS13, ".js");
  pruefe(skripte.length >= 10, `Skripte: nur ${skripte.length} unter mathematik/mss13 gefunden`);
  for (const s of skripte) {
    const zeilen = ohneKommentare(fs.readFileSync(s, "utf8")).split("\n").filter((z) => BUCH.test(z));
    pruefe(zeilen.length === 0, `${rel(s)}: nennt das Buch außerhalb eines Kommentars — ${zeilen.map((z) => z.trim().slice(0, 90)).join(" | ")}`);
  }

  // ---- Formelsammlungen ----
  const readme = fs.readFileSync(path.join(WURZEL, "tools/formelsammlung/README.md"), "utf8");
  const sammlungen = [...readme.matchAll(/^\| `([a-z0-9]+)` \|[^\n]*\| `(mathematik\/mss13\/[^`]+\.pdf)` \|$/gm)].map((m) => ({ praefix: m[1], ziel: m[2] }));
  pruefe(sammlungen.length >= 6, `Formelsammlungen: nur ${sammlungen.length} MSS-13-Einträge in tools/formelsammlung/README.md`);
  for (const { praefix, ziel } of sammlungen) {
    const quelle = path.join(WURZEL, `tools/formelsammlung/formelsammlung-${praefix}-quelle.html`);
    pruefe(fs.existsSync(quelle), `Formelsammlung ${praefix}: die Quelle fehlt`);
    if (fs.existsSync(quelle)) pruefe(!BUCH.test(fs.readFileSync(quelle, "utf8")), `Formelsammlung ${praefix}: die Quelle nennt das Buch`);
    let text = "";
    try { text = execFileSync("pdftotext", [path.join(WURZEL, ziel), "-"], { encoding: "utf8" }); } catch (e) { text = null; }
    pruefe(text !== null && text.length > 200, `Formelsammlung ${praefix}: ${ziel} lässt sich nicht lesen (pdftotext)`);
    if (text) pruefe(!BUCH.test(text), `Formelsammlung ${praefix}: das PDF nennt das Buch — Quelle geändert, PDF nicht neu gebaut?`);
  }

  // ---- Seiten im Browser ----
  const seiten = dateien(MSS13, ".html").filter((p) => !/lehrkraefte\.html$/.test(p));
  pruefe(seiten.length >= 8, `Seiten: nur ${seiten.length} unter mathematik/mss13 gefunden`);
  const browser = await starteBrowser();
  const page = await neueSeite(browser, {});
  let kaesten = 0;
  for (const s of seiten) {
    await oeffne(page, "/" + rel(s));
    const r = await page.evaluate(() => {
      const b = document.body.cloneNode(true);
      const k = b.querySelectorAll(".notation-box");
      k.forEach((x) => x.remove());
      return { text: b.textContent, kaesten: k.length };
    });
    kaesten += r.kaesten;
    const treffer = (r.text.match(/[^.!?\n]{0,60}(Bigalke|Köhler)[^.!?\n]{0,40}/g) || []).map((t) => t.trim());
    pruefe(treffer.length === 0, `${rel(s)}: nennt das Buch außerhalb des Kastens mit den Schreibweisen — „${treffer.join("“, „")}“`);
  }
  // Die Ausnahme ist wirklich in Gebrauch — sonst prüfte die Prüfung nur Seiten ohne Kasten.
  pruefe(kaesten >= 6, `Seiten: nur ${kaesten} Kästen mit Schreibweisen gefunden`);

  for (const s of page.stoerungen) pruefe(false, s);
  await browser.close();
  bericht.abschluss();
})();
