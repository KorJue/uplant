// Fachliche Prüfung: Zusammenhänge der Seiten in MSS 11, Kapitel 01 Analysis.
//
// Die Seiten verweisen aufeinander — in der Vernetzung, in „Du brauchst …“ und im Text. Diese Prüfung
// liest die Seiten als Dateien (kein Browser) und verlangt:
//   * „Baut auf“ zeigt nur auf frühere Themen, „Führt weiter zu“ nur auf spätere — und jeder Verweis hat
//     ein Gegenstück: Führt A weiter zu B, nennt B die Seite A; baut B auf A, führt A weiter zu B;
//   * „Du brauchst …“ nennt nur frühere Themen;
//   * ein Verweis, dessen Text „Thema X.Y“ nennt, führt auf die Seite mit dieser Nummer im Menü;
//   * ein Verweis, dessen Text „Abschnitt N“ nennt, führt auf einen Abschnitt mit genau dieser Nummer —
//     auf allen Seiten unter mathematik/ und im Faktencheck (dort mit ${L21}-Platzhaltern). So fiel auf,
//     dass der Faktencheck nach dem Umbau von 2.1 noch auf die alten Nummern zeigte;
//   * Grundkursseiten (x.1 und 1.x) nennen Leistungskursstoff nur mit dem Wort „Leistungskurs“;
//   * jede Seite führt weiter zum Faktencheck, nennt dabei genau ihre beiden Fälle mit Nummer und Titel und
//     genau die komplexen Fälle, deren Kapitel sie ist — gelesen aus den Falldateien selbst.

"use strict";

const fs = require("fs");
const path = require("path");
const { neuerBericht } = require("../lib/pruefen");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "..", "..");
const KAPITEL = path.join(WURZEL, "mathematik/mss11/01-analysis");
const lies = (p) => fs.readFileSync(p, "utf-8");

// Reihenfolge und Nummern aus dem Menü des Kapitels — nicht aus einer Liste hier.
const menue = lies(path.join(KAPITEL, "index.html"));
const SEITEN = [...menue.matchAll(/<a class="menu-card"[^>]*href="([^"/]+)\/index\.html"[^>]*>[\s\S]*?<h2>([\d.]+) /g)].map((m) => ({ ordner: m[1], nr: m[2] }));
pruefe(SEITEN.length === 9, `Menü: ${SEITEN.length} Seiten statt 9`);
const NR = Object.fromEntries(SEITEN.map((s) => [s.ordner, s.nr]));
const RANG = Object.fromEntries(SEITEN.map((s, i) => [s.ordner, i]));
const LK_SEITEN = new Set(["03b-weitere-funktionen-ableiten", "04b-weitere-funktionen-untersuchen", "05b-weitere-funktionen-integrieren"]);
const GK_SEITEN = new Set(["01-folgen-und-reihen", "02-grenzwerte-und-stetigkeit", "03-differentialrechnung", "04-funktionsuntersuchung", "05-integralrechnung"]);
const FAKTENCHECK = "06-anwendungsaufgaben";

// Abschnittsnummern einer Seite: id → Nummer in der Überschrift.
const nummernCache = new Map();
function nummern(datei) {
  if (!nummernCache.has(datei)) {
    const t = lies(datei);
    nummernCache.set(datei, Object.fromEntries([...t.matchAll(/<section class="card[^"]*" id="(sec-[^"]+)">\s*<h2>(\d+)\./g)].map((m) => [m[1], Number(m[2])])));
  }
  return nummernCache.get(datei);
}
// Leistungskursabschnitte einer Seite (Marke „LK“ in der Überschrift).
function lkAbschnitte(datei) {
  return new Set([...lies(datei).matchAll(/<section class="card[^"]*" id="(sec-[^"]+)">\s*<h2>[^<]*(?:<[^>]+>[^<]*<\/[^>]+>[^<]*)*<span class="kurs-marke lk"/g)].map((m) => m[1]));
}

// ---------- Vernetzung ----------
const kanten = [];   // { von, art, nach, text }
for (const { ordner } of SEITEN) {
  const t = lies(path.join(KAPITEL, ordner, "index.html"));
  const v = t.match(/id="sec-vernetzung">([\s\S]*?)<\/section>/);
  pruefe(!!v, `${ordner}: Vernetzung fehlt`);
  if (!v) continue;
  for (const li of v[1].match(/<li>[\s\S]*?<\/li>/g) || []) {
    const art = (li.match(/<strong>([^<:]+):?<\/strong>/) || [])[1];
    for (const m of li.matchAll(/href="\.\.\/([^/"#]+)\//g)) if (NR[m[1]]) kanten.push({ von: ordner, art: art || "?", nach: m[1], text: li });
  }
  // „Du brauchst …“ nur mit früheren Themen.
  const brauchst = t.match(/💡 Du brauchst([\s\S]*?)<\/p>/);
  if (brauchst) for (const m of brauchst[1].matchAll(/href="\.\.\/([^/"#]+)\//g)) {
    if (NR[m[1]]) pruefe(RANG[m[1]] < RANG[ordner], `${NR[ordner]}: „Du brauchst“ nennt das spätere Thema ${NR[m[1]]}`);
  }
}
for (const k of kanten) {
  const wo = `Vernetzung ${NR[k.von]} → ${NR[k.nach]} („${k.art}“)`;
  if (k.art.startsWith("Baut auf")) {
    pruefe(RANG[k.nach] < RANG[k.von], `${wo}: baut auf einem späteren Thema auf`);
    pruefe(kanten.some((g) => g.von === k.nach && g.nach === k.von && g.art.startsWith("Führt weiter")), `${wo}: ${NR[k.nach]} führt nicht weiter zu ${NR[k.von]}`);
  } else if (k.art.startsWith("Führt weiter")) {
    pruefe(RANG[k.nach] > RANG[k.von], `${wo}: führt zurück zu einem früheren Thema`);
    pruefe(kanten.some((g) => g.von === k.nach && g.nach === k.von && !g.art.startsWith("Führt weiter")), `${wo}: ${NR[k.nach]} nennt ${NR[k.von]} in seiner Vernetzung nicht`);
  } else pruefe(k.art.startsWith("Gleiche Struktur"), `${wo}: unbekannte Art`);
  // Grundkursseiten nennen Leistungskursstoff nur mit dem Wort „Leistungskurs“.
  if (GK_SEITEN.has(k.von)) {
    const lkZiel = LK_SEITEN.has(k.nach) || [...k.text.matchAll(new RegExp(`href="\\.\\./${k.nach}/index\\.html#(sec-[a-z0-9-]+)"`, "g"))]
      .some((m) => lkAbschnitte(path.join(KAPITEL, k.nach, "index.html")).has(m[1]));
    if (lkZiel && k.nach !== FAKTENCHECK) pruefe(/Leistungskurs/.test(k.text), `${wo}: verweist auf Leistungskursstoff, ohne es zu sagen`);
  }
}

// ---------- Faktencheck: jede Seite nennt ihre Fälle ----------
const faelle = [];
const FC = path.join(KAPITEL, FAKTENCHECK);
for (const datei of fs.readdirSync(FC).filter((d) => /^faelle-.*\.js$/.test(d))) {
  const t = lies(path.join(FC, datei));
  for (const m of t.matchAll(/nr: "([^"]+)",\s*kapitel: "([^"]+)",\s*kurs: "([^"]+)",[\s\S]*?titel: "([^"]+)"/g)) {
    const rest = t.slice(m.index, m.index + 20000);
    const ko = rest.match(/kompetenzen: \[([^\]]*)\]/);
    const kompetenzen = m[2] === "K" && ko ? [...ko[1].matchAll(/"([\d.]+)"/g)].map((x) => x[1]) : [m[2]];
    faelle.push({ nr: m[1], kapitel: m[2], kurs: m[3], titel: m[4], kompetenzen });
  }
}
pruefe(faelle.length === 20, `Faktencheck: ${faelle.length} Fälle gelesen statt 20`);
for (const { ordner, nr } of SEITEN.filter((s) => s.ordner !== FAKTENCHECK)) {
  const fk = kanten.find((k) => k.von === ordner && k.nach === FAKTENCHECK);
  pruefe(fk && fk.art.startsWith("Führt weiter"), `${nr}: führt nicht weiter zum Faktencheck`);
  if (!fk) continue;
  const text = fk.text.replace(/<[^>]+>/g, "");
  for (const f of faelle.filter((x) => x.kapitel === nr)) {
    pruefe(text.includes(`„${f.titel}“ (Fall ${f.nr}`), `${nr}: der Fall ${f.nr} „${f.titel}“ fehlt in der Vernetzung`);
    if (f.kurs === "lk") pruefe(new RegExp(`Fall ${f.nr}, Leistungskurs`).test(text), `${nr}: der LK-Fall ${f.nr} ist nicht als Leistungskurs gekennzeichnet`);
  }
  for (const m of text.matchAll(/„([^“]+)“ \(Fall ([\d.]+ [ab])/g)) {
    const f = faelle.find((x) => x.nr === m[2]);
    pruefe(f && f.titel === m[1] && f.kapitel === nr, `${nr}: „${m[1]}“ (Fall ${m[2]}) gibt es so nicht oder gehört nicht zu ${nr}`);
  }
  const komplex = faelle.filter((f) => f.kapitel === "K" && f.kompetenzen.includes(nr)).map((f) => f.nr.replace("K ", ""));
  const genannt = [...text.matchAll(/\bK (\d+)/g)].map((m) => m[1]);
  pruefe(JSON.stringify(genannt) === JSON.stringify(komplex), `${nr}: nennt die komplexen Fälle K ${genannt.join(", ")} statt K ${komplex.join(", ")}`);
}

// ---------- Text der Verweise: „Thema X.Y“ und „Abschnitt N“ ----------
const L = {};
for (const datei of fs.readdirSync(FC).filter((d) => d.endsWith(".js"))) {
  for (const m of lies(path.join(FC, datei)).matchAll(/const (L\d+) = "([^"]+)"/g)) L[m[1]] = m[2];
}
function alleDateien(dir, endung) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...alleDateien(p, endung));
    else if (e.name.endsWith(endung)) out.push(p);
  }
  return out;
}
const dateien = [...alleDateien(path.join(WURZEL, "mathematik"), ".html"), ...alleDateien(path.join(WURZEL, "physik"), ".html"),
  ...fs.readdirSync(FC).filter((d) => d.endsWith(".js")).map((d) => path.join(FC, d))];
let thema = 0, abschnitt = 0;
for (const datei of dateien) {
  const t = lies(datei);
  const basis = datei.endsWith(".js") ? path.join(path.dirname(datei), "index.html") : datei;
  for (const m of t.matchAll(/<a href="([^"]+)"[^>]*>([^<]*)<\/a>/g)) {
    const href = m[1].replace(/\$\{(L\d+)\}/g, (_, n) => L[n] || n), linktext = m[2];
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [teil, anker] = href.split("#");
    const ziel = teil ? path.resolve(path.dirname(basis), teil) : basis;
    const wo = `${path.relative(WURZEL, datei)}: „${linktext}“`;
    const tm = linktext.match(/Thema (\d\.\d)/);
    if (tm && ziel.startsWith(KAPITEL + path.sep) && ziel.endsWith("index.html")) {
      thema++;
      const ordner = path.basename(path.dirname(ziel));
      if (NR[ordner]) pruefe(NR[ordner] === tm[1], `${wo} führt auf Thema ${NR[ordner]}`);
    }
    const ab = linktext.match(/Abschnitt (\d+)/);
    if (ab && anker && fs.existsSync(ziel)) {
      abschnitt++;
      const n = nummern(ziel)[anker];
      pruefe(n === Number(ab[1]), `${wo} führt auf Abschnitt ${n}`);
    }
  }
}
pruefe(thema >= 20 && abschnitt >= 20, `nur ${thema} „Thema“- und ${abschnitt} „Abschnitt“-Verweise gefunden — liest die Prüfung die Seiten noch richtig?`);

bericht.abschluss();
