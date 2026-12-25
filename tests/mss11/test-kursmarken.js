// Fachliche Prüfung: Kursmarken (Grund- und Leistungskurs) in MSS 11, Kapitel 01 Analysis.
//
// Welche Abschnitte nur zum Leistungskurs gehören, sagt die Überschrift des Abschnitts. Alles andere muss dazu passen —
// vorher stand Thema 2.2 im Menü unter „LK“, obwohl neun seiner fünfzehn Abschnitte zu beiden Kursen gehören, und
// jede Seite sagte es anders. Diese Prüfung liest die Seiten als Dateien (kein Browser) und verlangt:
//   * jede Überschrift eines Erarbeitungsabschnitts trägt genau eine Marke, „GK + LK“ oder „LK“;
//   * LK-Abschnitte sind violett und eingeklappt (leistungskurs-teil), die übrigen nicht;
//   * Menükarte und Seitentitel tragen dieselben Marken: „GK + LK“, dazu „LK“, wenn die Seite LK-Abschnitte hat;
//   * Menükarte, Seitentitel, Brotkrumen und Titelzeile nennen denselben Titel;
//   * der Kurshinweis steht direkt hinter den Zielen und zählt genau die Abschnitte jedes Kurses auf;
//   * Ziele und Ich-kann-Sätze tragen die Marke am Ende, LK-Ziele stehen hinter den übrigen; nirgends „(LK)“ davor;
//   * Aufgaben: keine Kennzeichnung im Titel, kurs: "lk" nur, wo kein LK-Abschnitt es schon sagt, und auf jeder Stufe
//     bleibt eine Aufgabe für den Grundkurs;
//   * kein Text nennt ein Thema mit Abschnitten für beide Kurse schlicht „Leistungskurs“;
//   * die Formelsammlung trägt die Marken im Kopf, und genau die Kästen nur für den Leistungskurs sind violett.

"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "..", "..");
const KAPITEL = path.join(WURZEL, "mathematik/mss11/01-analysis");
const lies = (p) => fs.readFileSync(p, "utf-8");
const ohneTags = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const GK = "GK + LK", LK = "LK";
const marken = (html) => [...html.matchAll(/<span class="kurs-marke (gk|lk)" title="([^"]*)">([^<]*)<\/span>/g)].map((m) => {
  pruefe((m[1] === "gk" && m[2] === "Grund- und Leistungskurs" && m[3] === GK) || (m[1] === "lk" && m[2] === "nur Leistungskurs" && m[3] === LK), `Marke „${m[3]}“ mit Klasse ${m[1]} und Titel „${m[2]}“`);
  return m[3];
});
const ohneMarken = (html) => ohneTags(html.replace(/<span class="kurs-marke [^>]*>[^<]*<\/span>/g, ""));
const FORMELN = { "01-folgen-und-reihen": "f1", "02-grenzwerte-und-stetigkeit": "f2", "03-differentialrechnung": "f3", "03b-weitere-funktionen-ableiten": "f22", "04-funktionsuntersuchung": "f4",
  "04b-weitere-funktionen-untersuchen": "f32", "05-integralrechnung": "f5", "05b-weitere-funktionen-integrieren": "f52" };
// Welche Abschnitte nur zum Leistungskurs gehören — eigene Liste nach dem rheinland-pfälzischen Lehrplan (Kettenregel, sin und
// cos, Quotientenregel, die Funktion ln, uneigentliche Integrale, Rotationskörper und was auf ihnen aufbaut).
const NUR_LK = { "03b-weitere-funktionen-ableiten": [5, 6, 7, 8, 10, 14], "04b-weitere-funktionen-untersuchen": [7, 8, 9, 10], "05b-weitere-funktionen-integrieren": [5, 6, 7, 8, 9] };
// Ein Ziel darf mehrere LK-Abschnitte zusammenfassen (Ketten- und Quotientenregel), deshalb die Zahl eigens: Fehlte die Marke am
// ersten LK-Ziel, stünden die übrigen immer noch geschlossen am Ende.
const LK_ZIELE = { "03b-weitere-funktionen-ableiten": 5, "04b-weitere-funktionen-untersuchen": 2, "05b-weitere-funktionen-integrieren": 2 };

// „1 bis 4, 9, 11 bis 13 und 15“ → [1, 2, 3, 4, 9, 11, 12, 13, 15]
function aufzaehlung(s) {
  const out = [];
  for (const t of s.split(/, | und /)) {
    const m = t.trim().match(/^(\d+)(?: bis (\d+))?$/);
    if (!m) return null;
    for (let n = Number(m[1]); n <= Number(m[2] || m[1]); n++) out.push(n);
  }
  return out;
}

const menue = lies(path.join(KAPITEL, "index.html"));
const karten = [...menue.matchAll(/<a class="menu-card"[^>]*href="([^"/]+)\/index\.html"[^>]*>[\s\S]*?<h2>([\s\S]*?)<\/h2>/g)].map((m) => ({ ordner: m[1], h2: m[2] }));
pruefe(karten.length === 9, `Menü: ${karten.length} Karten statt 9`);
const legende = (menue.match(/<p class="kurs-hinweis">([\s\S]*?)<\/p>/) || ["", ""])[1];
pruefe(/mit beiden Marken/.test(legende) && marken(legende).join() === `${GK},${LK}`, "Menü: die Legende erklärt nicht beide Marken und ihre Verbindung");

const gemischt = [];   // Themen mit LK-Abschnitten — für den Text der übrigen Seiten
for (const { ordner, h2 } of karten) {
  const s = lies(path.join(KAPITEL, ordner, "index.html"));
  const nr = ohneMarken(h2).match(/^([\d.]+) (.+)$/);
  pruefe(!!nr, `Menü: Karte „${ohneMarken(h2)}“ ohne Nummer`);
  const wo = nr ? nr[1] : ordner, titel = nr ? nr[2] : "";
  const h1 = (s.match(/<h1>([\s\S]*?)<\/h1>/) || ["", ""])[1];
  const brot = ohneTags((s.match(/<nav class="breadcrumb">([\s\S]*?)<\/nav>/) || ["", ""])[1]).split("/").pop().trim();
  const zeile = (s.match(/<title>([^<]*)<\/title>/) || ["", ""])[1];
  pruefe(ohneMarken(h1) === titel && brot === titel && zeile === titel, `${wo}: Menü „${titel}“, Seitentitel „${ohneMarken(h1)}“, Brotkrumen „${brot}“, Titelzeile „${zeile}“ — nicht derselbe Titel`);

  // ---- Faktencheck: Die Fälle tragen die Marken, nicht die Abschnitte ----
  if (ordner === "06-anwendungsaufgaben") {
    const kurse = fs.readdirSync(path.join(KAPITEL, ordner)).filter((d) => /^faelle-.*\.js$/.test(d)).flatMap((d) => [...lies(path.join(KAPITEL, ordner, d)).matchAll(/^\s+kurs: "(gk|lk)",/gm)].map((m) => m[1]));
    pruefe(kurse.length === 20 && kurse.includes("lk"), `${wo}: ${kurse.length} Fälle mit Kurs statt 20`);
    pruefe(marken(h2).join() === `${GK},${LK}` && marken(h1).join() === `${GK},${LK}`, `${wo}: Fälle für beide Kurse und für den Leistungskurs, aber die Marken sind ${marken(h2).join(", ")} (Menü) und ${marken(h1).join(", ")} (Seite)`);
    continue;
  }

  // ---- Abschnitte ----
  const abschnitte = [];
  for (const m of s.matchAll(/<section class="card([^"]*)" id="(sec-[^"]+)">\s*<h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/section>/g)) {
    const n = ohneTags(m[3]).match(/^(\d+)\. /);
    if (!n) continue;
    const mk = marken(m[3]), lk = mk[0] === LK;
    pruefe(mk.length === 1 && (m[3].match(/kurs-marke/g) || []).length === 1, `${wo}, Abschnitt ${n[1]}: ${mk.length} Marken statt einer`);
    pruefe(m[1].includes("leistungskurs-teil") === lk && /<details class="leistungskurs-inhalt">/.test(m[4]) === lk && /<p class="leistungskurs-hinweis">/.test(m[4]) === lk,
      `${wo}, Abschnitt ${n[1]}: Marke „${mk[0]}“, aber ${lk ? "nicht" : ""} als Leistungskurs-Teil gebaut`);
    abschnitte.push({ nr: Number(n[1]), id: m[2], lk });
  }
  const lkNr = abschnitte.filter((a) => a.lk).map((a) => a.nr), gkNr = abschnitte.filter((a) => !a.lk).map((a) => a.nr), lkIds = abschnitte.filter((a) => a.lk).map((a) => a.id);
  pruefe(abschnitte.length >= 7 && gkNr.length >= 5, `${wo}: nur ${abschnitte.length} Abschnitte gelesen`);
  pruefe(lkNr.join() === (NUR_LK[ordner] || []).join(), `${wo}: LK-Abschnitte ${lkNr.join(", ") || "keine"} statt ${(NUR_LK[ordner] || []).join(", ") || "keine"}`);
  const soll = lkNr.length ? `${GK},${LK}` : GK;
  if (lkNr.length) gemischt.push(wo);
  pruefe(marken(h2).join() === soll, `${wo}: Menükarte mit „${marken(h2).join(", ")}“ statt „${soll}“`);
  pruefe(marken(h1).join() === soll, `${wo}: Seitentitel mit „${marken(h1).join(", ")}“ statt „${soll}“`);

  // ---- Kurshinweis ----
  const hw = [...s.matchAll(/<p class="kurs-hinweis">([\s\S]*?)<\/p>/g)];
  pruefe(hw.length === 1 && /<\/ul>\s*<p class="kurs-hinweis">/.test(s) && s.indexOf('<p class="kurs-hinweis">') < s.indexOf("</section>"), `${wo}: der Kurshinweis steht nicht genau einmal direkt hinter den Zielen`);
  const ht = hw.length ? ohneTags(hw[0][1]) : "";
  if (!lkNr.length) pruefe(ht.startsWith(`${GK} Alle Abschnitte gehören zu beiden Kursen.`), `${wo}: Kurshinweis „${ht.slice(0, 80)}…“`);
  else {
    const g = ht.match(/^GK \+ LK Die Abschnitte (.+?) gehören zu beiden Kursen\. Die Abschnitte (.+?) tragen die Marke LK:/);
    pruefe(!!g && (aufzaehlung(g[1]) || []).join() === gkNr.join() && (aufzaehlung(g[2]) || []).join() === lkNr.join(), `${wo}: der Kurshinweis nennt nicht ${gkNr.join(", ")} für beide Kurse und ${lkNr.join(", ")} für den Leistungskurs — „${ht.slice(0, 160)}…“`);
  }

  // ---- Ziele und Ich-kann-Sätze ----
  const liste = (re) => [...(s.match(re) || ["", ""])[1].matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({ attr: m[1], html: m[2].trim(), lk: marken(m[2]).length === 1, text: ohneMarken(m[2]) }));
  const ziele = liste(/<ul class="lern-intro-list">([\s\S]*?)<\/ul>/), saetze = liste(/<ul class="se-liste"[^>]*>([\s\S]*?)<\/ul>/);
  const erstes = ziele.findIndex((z) => z.lk);
  pruefe((erstes >= 0) === lkNr.length > 0 && (erstes < 0 || ziele.slice(erstes).every((z) => z.lk)) && ziele.some((z) => !z.lk) && ziele.filter((z) => z.lk).length === (LK_ZIELE[ordner] || 0), `${wo}: die LK-Ziele fehlen oder stehen nicht geschlossen hinter den übrigen`);
  for (const z of [...ziele, ...saetze]) {
    pruefe(!/^\(LK\)|\((nur )?Leistungskurs\)|\(LK\)\.?$/.test(z.text), `${wo}: „${z.text}“ kennzeichnet den Kurs im Text statt mit der Marke`);
    if (z.lk) pruefe(/<\/span>$/.test(z.html), `${wo}: „${z.text}“ trägt die Marke nicht am Ende`);
  }
  pruefe(saetze.length === abschnitte.length, `${wo}: ${saetze.length} Ich-kann-Sätze zu ${abschnitte.length} Abschnitten`);
  for (const z of saetze) { const id = (z.attr.match(/data-abschnitt="([^"]+)"/) || [])[1]; pruefe(z.lk === lkIds.includes(id), `${wo}: der Satz zu ${id} ${z.lk ? "trägt" : "trägt nicht"} die Marke LK`); }

  // ---- Übungsaufgaben ----
  const datei = fs.readdirSync(path.join(KAPITEL, ordner)).find((d) => /^aufgaben-.*\.js$/.test(d));
  const quelle = datei ? lies(path.join(KAPITEL, ordner, datei)) : lies(path.join(KAPITEL, ordner, "lernpfad.js"));
  const aufgaben = [...quelle.matchAll(/schwierigkeit: "(\w+)",\s*titel: "([^"]*)",\s*abschnitt: (\[[^\]]*\]|"[^"]*")(, kurs: "(\w+)")?/g)].map((m) => ({ stufe: m[1], titel: m[2], ids: [...m[3].matchAll(/"([^"]+)"/g)].map((x) => x[1]), kurs: m[5] || null }));
  pruefe(aufgaben.length >= 16, `${wo}: nur ${aufgaben.length} Aufgaben gelesen`);
  for (const a of aufgaben) {
    pruefe(!/LK|Leistungskurs/.test(a.titel), `${wo}: die Aufgabe „${a.titel}“ nennt den Kurs im Titel — die Marke setzt mathematik/aufgaben.js`);
    a.lk = a.ids.some((id) => lkIds.includes(id));
    pruefe(a.kurs === null || (a.kurs === "lk" && !a.lk && lkNr.length > 0), `${wo}: „${a.titel}“ trägt kurs: "${a.kurs}", obwohl ihr Abschnitt es schon sagt oder die Seite keinen LK-Stoff hat`);
  }
  for (const st of ["einfach", "mittel", "schwierig", "komplex"]) {
    const d = aufgaben.filter((a) => a.stufe === st), gk = d.filter((a) => !a.lk && !a.kurs).length;
    pruefe(gk >= 1 && (lkNr.length ? gk < d.length : gk === d.length), `${wo}, Stufe ${st}: ${gk} von ${d.length} Aufgaben für beide Kurse`);
  }

  // ---- Formelsammlung ----
  const f = lies(path.join(WURZEL, `tools/formelsammlung/formelsammlung-${FORMELN[ordner]}-quelle.html`));
  const kopf = ohneTags((f.match(/<h1>([\s\S]*?)<\/h1>/) || ["", ""])[1]);
  pruefe(kopf.startsWith(titel) && kopf.includes(`Thema ${wo} · GK + LK`) && /violette Kästen nur im Leistungskurs/.test(kopf) === lkNr.length > 0, `${wo}: Kopf der Formelsammlung „${kopf}“`);
  const kaesten = [...f.matchAll(/<div class="box([^"]*)"[^>]*>\s*<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => ({ lk: / lk\b/.test(m[1]), marke: /class="marke lk"/.test(m[2]), text: ohneTags(m[2]) }));
  for (const k of kaesten) pruefe(k.lk === k.marke, `${wo}: Kasten „${k.text}“ der Formelsammlung ist ${k.lk ? "violett ohne Marke" : "mit „LK“ markiert, aber nicht violett"}`);
  pruefe(kaesten.some((k) => k.lk) === lkNr.length > 0, `${wo}: ${kaesten.filter((k) => k.lk).length} violette Kästen in der Formelsammlung`);
  const pdf = execFileSync("pdftotext", ["-layout", path.join(KAPITEL, ordner, "formelsammlung.pdf"), "-"], { encoding: "utf8" }).replace(/\s+/g, "");
  pruefe(pdf.includes(`Thema${wo}·GK+LK`), `${wo}: formelsammlung.pdf ist nicht auf dem Stand der Quelle (Kopf ohne „GK + LK“)`);
}
pruefe(gemischt.join() === "2.2,3.2,4.2", `Themen mit LK-Abschnitten: ${gemischt.join(", ")}`);

// ---- Kein Text nennt ein gemischtes Thema schlicht „Leistungskurs“ ----
for (const { ordner } of karten) for (const d of fs.readdirSync(path.join(KAPITEL, ordner)).filter((x) => /\.(html|js)$/.test(x))) {
  const t = ohneTags(lies(path.join(KAPITEL, ordner, d)));
  for (const nr of gemischt) {
    const m = t.match(new RegExp(`.{0,40}(Thema ${nr.replace(".", "\\.")}(, | — | \\()Leistungskurs[).;]|Im Leistungskurs geht es in Thema ${nr.replace(".", "\\.")}).{0,40}`));
    // „Kettenregel (Leistungskurs, Thema 2.2)“ ist richtig: Dort ist der Stoff gemeint, nicht das Thema.
    pruefe(!m, `${ordner}/${d}: „${m && m[0]}“ — Thema ${nr} hat Abschnitte für beide Kurse`);
  }
}

bericht.abschluss();
