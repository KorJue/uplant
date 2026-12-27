// Prüfung der Wortspeicher und Auswahllisten auf den Arbeitsblättern (Vorgabe des Projektinhabers, siehe CLAUDE.md, § 4).
//
// Die Fachbegriffe zum Einsetzen dürfen nicht in der Reihenfolge der Lücken stehen — sonst schreibt man sie nur ab. Je Blatt
// mit Lückentexten wird verlangt:
//   * In keinem Lückentext stehen die Lösungen im Kasten in der Reihenfolge der Lücken.
//   * Lösungen zweier aufeinanderfolgender Lücken stehen im Kasten nicht nebeneinander, auch nicht vertauscht.
//   * Der Kasten beginnt nicht mit der ersten und endet nicht mit der letzten Lösung.
//   * Von allen Paaren zweier Lösungen stehen 40 bis 60 % in der Reihenfolge des Blatts: Auch rückwärts gelesen hilft der
//     Kasten nicht.
//   * Begriffe, mit denen eine Abbildung beschriftet wird (Übergänge zwischen den Aggregatzuständen), stehen ebenso gemischt.
//   * Das PDF zeigt genau diese Reihenfolge. Die Prüfungen der Einheiten vergleichen PDF und Skript nur Zeichen für Zeichen
//     ohne Reihenfolge — ein altes PDF mit der verräterischen Folge fiele dort nicht auf.
//
// Für eine Liste zum Auswählen im Aufgabentext (Schritte einer Umformung: „ordnen, zusammenfassen …“) gilt dasselbe, gemessen an der
// Reihenfolge, in der das Lösungsblatt die Einträge nennt. Der Baustein auswahl() mischt sie. Steht eine Aufzählung ohne ihn im
// Aufgabentext und nennt die Lösung derselben Aufgabe ihre Einträge in derselben Reihenfolge, schlägt die Prüfung an; Aufzählungen,
// die nichts verraten (der Arbeitsauftrag selbst), stehen mit Begründung in KEINE_AUSWAHL.
//
// Neue Blätter findet die Prüfung selbst: Sie erzeugt jedes tools/arbeitsblatt/*-arbeitsblaetter.py neu und sieht in jedem
// Arbeitsblatt-PDF nach, ob dort ein Wortspeicher steht, den sie noch nicht kennt.

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");
const { promisify } = require("util");
const { chromium } = require("playwright");
const { neuerBericht } = require("./lib/pruefen");

const lauf = promisify(execFile);
const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "..");
const SKRIPTE = path.join(WURZEL, "tools", "arbeitsblatt");
const KASTEN = /Fachbegriffe zum Einsetzen|Wortspeicher|Wörter zum Einsetzen|Begriffe zum Einsetzen/;

// Aufzählungen im Aufgabentext, die in der Lösung in derselben Reihenfolge stehen und trotzdem nichts verraten:
// { "a, b, c": "warum das keine Auswahl ist" }. Bisher gibt es keine.
const KEINE_AUSWAHL = {};

function pdfs(ordner) {
  return fs.readdirSync(ordner, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(ordner, e.name);
    return e.isDirectory() ? pdfs(p) : /arbeitsblatt.*\.pdf$/.test(e.name) ? [p] : [];
  });
}

// Was an der Reihenfolge verrät, wohin ein Wort gehört. kasten: die Wörter, wie sie zu sehen sind; folgen: die Lösungen je Lückentext.
function verrat(kasten, folgen) {
  const maengel = [];
  const platz = new Map(kasten.map((b, i) => [b, i]));
  folgen.forEach((f, i) => {
    let steigt = f.length > 1;
    for (let k = 1; k < f.length; k++) if (platz.get(f[k]) < platz.get(f[k - 1])) steigt = false;
    if (steigt) maengel.push(`Lückentext ${i + 1}: Die Lösungen stehen im Kasten in der Reihenfolge der Lücken (${f.join(", ")})`);
  });
  const alle = [...new Set(folgen.flat())];
  for (let k = 1; k < alle.length; k++) {
    if (Math.abs(platz.get(alle[k]) - platz.get(alle[k - 1])) === 1) maengel.push(`„${alle[k - 1]}“ und „${alle[k]}“ füllen aufeinanderfolgende Lücken und stehen im Kasten nebeneinander`);
  }
  if (kasten[0] === alle[0]) maengel.push(`der Kasten beginnt mit der ersten Lösung „${alle[0]}“`);
  if (kasten[kasten.length - 1] === alle[alle.length - 1]) maengel.push(`der Kasten endet mit der letzten Lösung „${alle[alle.length - 1]}“`);
  let richtig = 0, paare = 0;
  for (let i = 0; i < alle.length; i++) for (let j = i + 1; j < alle.length; j++) { paare++; if (platz.get(alle[i]) < platz.get(alle[j])) richtig++; }
  const anteil = richtig / paare;
  if (anteil < 0.4 || anteil > 0.6) maengel.push(`${Math.round(100 * anteil)} % der Wortpaare stehen in der Reihenfolge des Blatts statt etwa der Hälfte`);
  return maengel;
}

// Stelle eines Eintrags in einem Text, nur als ganzes Wort; −1, wenn er fehlt.
function stelleVon(text, eintrag) {
  return text.search(new RegExp(`(?<![\\p{L}\\d])${eintrag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "iu"));
}

// Aufzählungen mit mindestens drei Einträgen aus Wörtern („a, b, c“, „a · b · c“, „a, b und c“), nicht aus Zahlen oder Termen.
function aufzaehlungen(text) {
  const aus = [];
  for (const stueck of text.split(/[.:;?!()„“]| [–—] /)) {
    const teile = stueck.split(/, | · | und | oder /).map((t) => t.trim());
    let kette = [];
    for (const t of [...teile, ""]) {
      if (/^[\p{L}][\p{L} -]{2,40}$/u.test(t) && t.split(" ").length <= 4) kette.push(t);
      else { if (kette.length >= 3) aus.push(kette); kette = []; }
    }
  }
  return aus;
}

(async () => {
  // Die Regel selbst: Dieselbe Reihenfolge, rückwärts und nur nach hinten gerückt müssen auffallen, eine gemischte nicht.
  const muster = [["a", "b", "c"], ["d", "e"], ["f", "g", "h"]];
  pruefe(verrat([..."abcdefgh"], muster).length > 0, "Selbsttest: die Reihenfolge der Lücken fällt nicht auf");
  pruefe(verrat([..."hgfedcba"], muster).length > 0, "Selbsttest: die umgekehrte Reihenfolge fällt nicht auf");
  pruefe(verrat([..."efghabcd"], muster).length > 0, "Selbsttest: verschobene Lösungen fallen nicht auf");
  pruefe(verrat([..."ecgahfdb"], muster).length === 0, "Selbsttest: eine gemischte Reihenfolge wird abgelehnt");

  pruefe(JSON.stringify(aufzaehlungen("Schreibe, was du tust (Produkt vereinfachen, Klammer auflösen, ordnen, zusammenfassen).")) ===
    '[["Produkt vereinfachen","Klammer auflösen","ordnen","zusammenfassen"]]', "Selbsttest: die Aufzählung in Klammern wird nicht erkannt");

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-wortspeicher-"));
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const gesehen = new Set();
  let listenGesehen = 0;
  try {
    const skripte = fs.readdirSync(SKRIPTE).filter((d) => /^\w+-arbeitsblaetter\.py$/.test(d));
    pruefe(skripte.length >= 9, `nur ${skripte.length} Skripte für Arbeitsblätter gefunden`);
    await Promise.all(skripte.map((s) => lauf("python3", [path.join(SKRIPTE, s), "--aus", tmp], { cwd: SKRIPTE })
      .catch((e) => pruefe(false, `${s} bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`))));

    const listen = fs.readdirSync(tmp).filter((d) => /-blaetter\.txt$/.test(d)).flatMap((d) => fs.readFileSync(path.join(tmp, d), "utf8").trim().split("\n").map((z) => z.split("|")));
    const page = await browser.newPage();
    await page.route(/^https?:/, (r) => r.abort());
    const lies = async (datei) => {
      await page.goto("file://" + path.join(tmp, datei), { waitUntil: "domcontentloaded" });
      return page.evaluate(() => ({
        kasten: [...document.querySelectorAll(".begriffe .begriff")].map((b) => b.textContent.trim()),
        luecken: [...document.querySelectorAll(".lueckentext")].map((l) => l.querySelectorAll(".luecke").length),
        lose: [...document.querySelectorAll(".luecke")].filter((l) => !l.closest(".lueckentext")).length,
        antworten: [...document.querySelectorAll(".antworten")].map((a) => a.textContent.replace(/\s+/g, " ").trim()),
        pfeile: [...document.querySelectorAll("[data-uebergang][data-begriff]")].map((p) => p.dataset.begriff),
        // Je Aufgabe der Text und die mit auswahl() gesetzten Listen; das Lösungsblatt der Physik trennt nur mit Überschriften.
        aufgaben: (() => {
          const aus = {};
          const nimm = (nr, e) => {
            const k = e.cloneNode(true);
            k.querySelectorAll("svg, table").forEach((x) => x.remove());
            const listen = [...k.querySelectorAll(".auswahl")].map((a) => a.textContent.split(",").map((t) => t.trim()));
            k.querySelectorAll(".auswahl").forEach((a) => a.replaceWith(" ; "));
            k.querySelectorAll(".luecke, h2").forEach((l) => l.replaceWith(" ; "));
            aus[nr] = aus[nr] || { text: "", listen: [] };
            aus[nr].text += " ; " + k.textContent.replace(/\s+/g, " ");
            aus[nr].listen.push(...listen);
          };
          const abschnitte = [...document.querySelectorAll("[data-nr]")];
          if (abschnitte.length) abschnitte.forEach((a) => nimm(a.dataset.nr, a));
          else {
            let nr = null;
            for (const e of document.querySelectorAll(".loesung > *")) {
              const m = e.tagName === "H2" && e.textContent.match(/^Aufgabe (\d+)/);
              if (m) nr = m[1];
              else if (nr) nimm(nr, e);
            }
          }
          return aus;
        })(),
      }));
    };

    for (const [datei, ziel] of listen.filter(([d]) => !/-loesung\.html$/.test(d))) {
      const wo = ziel.split("/").slice(-2).join("/");
      const A = await lies(datei), L = await lies(datei.replace(".html", "-loesung.html"));
      for (const [nr, a] of Object.entries(A.aufgaben)) {
        const loesung = (L.aufgaben[nr] || { text: "" }).text;
        pruefe(loesung.length > 0, `${wo}, Aufgabe ${nr}: auf dem Lösungsblatt nicht gefunden`);
        for (const liste of a.listen) {
          listenGesehen++;
          const folge = [...liste].sort((x, y) => stelleVon(loesung, x) - stelleVon(loesung, y));
          for (const e of liste) pruefe(stelleVon(loesung, e) >= 0, `${wo}, Aufgabe ${nr}: „${e}“ steht zur Auswahl, kommt in der Lösung aber nicht vor`);
          const maengel = verrat(liste, [folge]);
          pruefe(maengel.length === 0, `${wo}, Aufgabe ${nr}: Liste zum Auswählen (${liste.join(", ")}): ${maengel.join("; ")}`);
          const { stdout } = await lauf("pdftotext", [path.join(WURZEL, ziel), "-"]);
          pruefe(stdout.replace(/\s+/g, " ").includes(liste.join(", ")), `${wo}, Aufgabe ${nr}: das PDF zeigt die Liste zum Auswählen nicht in dieser Reihenfolge (${liste.join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js`);
        }
        for (const liste of aufzaehlungen(a.text)) {
          const plaetze = liste.map((e) => stelleVon(loesung, e));
          if (plaetze.some((x, i) => x < 0 || (i && x <= plaetze[i - 1])) || KEINE_AUSWAHL[liste.join(", ")]) continue;
          pruefe(false, `${wo}, Aufgabe ${nr}: „${liste.join(", ")}“ steht in der Reihenfolge der Lösung — mit auswahl() mischen oder in KEINE_AUSWAHL begründen`);
        }
      }
      if (!A.luecken.length && !A.kasten.length && !A.lose) continue;
      gesehen.add(ziel);
      pruefe(A.lose === 0, `${wo}: ${A.lose} Lücken stehen außerhalb eines Lückentexts`);
      pruefe(new Set(A.kasten).size === A.kasten.length && A.kasten.length >= 10, `${wo}: der Kasten hat ${A.kasten.length} Begriffe oder nennt einen doppelt`);
      // Die Lösungen in der Reihenfolge der Lücken, so wie sie auf dem Lösungsblatt zu lesen sind — längere Begriffe zuerst, damit
      // „Induktion“ nicht in „Induktionsspannung“ gefunden wird.
      const suche = new RegExp([...A.kasten].sort((a, b) => b.length - a.length).map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
      const folgen = L.antworten.map((t) => t.match(suche) || []);
      pruefe(folgen.length === A.luecken.length, `${wo}: ${A.luecken.length} Lückentexte, aber ${folgen.length} Lösungen`);
      folgen.forEach((f, i) => pruefe(f.length === A.luecken[i], `${wo}, Lückentext ${i + 1}: ${A.luecken[i]} Lücken, auf dem Lösungsblatt gefunden: ${f.join(", ")}`));
      // Eine Abbildung, die mit den Begriffen beschriftet wird, ist ein Lückentext aus Pfeilen.
      const pfeile = [...new Set([...A.pfeile, ...L.pfeile])].filter((b) => A.kasten.includes(b));
      if (pfeile.length > 1) folgen.push(pfeile);
      const maengel = verrat(A.kasten, folgen);
      pruefe(maengel.length === 0, `${wo}: ${maengel.join("; ")}`);

      // Dieselbe Reihenfolge im PDF, das heruntergeladen wird.
      const { stdout } = await lauf("pdftotext", ["-raw", "-l", "1", path.join(WURZEL, ziel), "-"]);
      const text = stdout.replace(/\s+/g, " ");
      let stelle = text.search(KASTEN);
      pruefe(stelle >= 0, `${wo}: im PDF fehlt der Kasten mit den Fachbegriffen`);
      const ende = text.indexOf(" 1 ", stelle);
      const imPdf = text.slice(stelle, ende).replace(KASTEN, "").replace(/^[: ]+/, "").trim();
      pruefe(imPdf === A.kasten.join(" "), `${wo}: im PDF stehen die Fachbegriffe anders als im Skript — „${imPdf.slice(0, 90)}…“ statt „${A.kasten.join(" ").slice(0, 90)}…“ — neu bauen: node tools/arbeitsblatt/blatt.js`);
    }

    // Kein Arbeitsblatt mit Wortspeicher an der Prüfung vorbei.
    const dateien = ["mathematik", "physik"].flatMap((o) => pdfs(path.join(WURZEL, o)));
    await Promise.all(dateien.map(async (p) => {
      const { stdout } = await lauf("pdftotext", [p, "-"]);
      const ziel = path.relative(WURZEL, p);
      if (KASTEN.test(stdout)) pruefe(gesehen.has(ziel), `${ziel}: das PDF hat einen Wortspeicher, den kein Skript mit Lückentexten erzeugt`);
    }));
    pruefe(listenGesehen >= 1, "keine Liste zum Auswählen geprüft — auf dem Blatt „Terme vereinfachen“ steht eine");
    pruefe(gesehen.size >= 15, `nur ${gesehen.size} Arbeitsblätter mit Wortspeicher geprüft`);
  } finally {
    await browser.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  bericht.abschluss();
})();
