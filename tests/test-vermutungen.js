// Prüft den Weg „erst vermuten, dann messen, dann auswerten“ (assets/vermutung.js) auf jeder Seite, die ihn benutzt.
//
// Die Seiten finden sich selbst (jede mit class="vermutung"). Was dort gemessen und entschieden wird, steht hier noch einmal und
// unabhängig in PLAN: eigene Formeln für jede Protokollzeile, für jede Vermutung das richtige Urteil und der Satz mit den Messwerten.
// Eine Vermutung ohne Eintrag fällt durch.
//
//   * Aufbau: Frage und Vermutungen vor dem Experiment, Protokoll danach, dann das zugeklappte Ergebnis, zuletzt die Kontrollfrage;
//     drei bis vier Vermutungen, darunter mindestens eine, die das Experiment widerlegt, und eine, die es stützt.
//   * Vor der Wahl ist das Experiment gesperrt und nichts verraten: Die Antwort steht weder im Widget noch im Text davor.
//   * „Ohne Vermutung weiter“ und das Aufklappen des Ergebnisses geben alles frei (wer nachschlägt, muss nichts vermuten).
//   * Ausgewertet wird erst mit genug fairen Messungen. Das Urteil hängt nur an den Messwerten — auch bei zufällig gewählten Messungen:
//     Eine falsche Vermutung wird nie zufällig gestützt, eine richtige nie widerlegt.
//   * Widerlegt ist kein Fehler: nicht rot, kein ✗, kein Eintrag in der Selbsteinschätzung, und das Ergebnis bleibt zu, bis man es öffnet.
//   * Dunkelmodus (Kontrast) und Telefon (nichts ragt heraus); die Hinweise für Lehrkräfte nennen die Abschnitte.
//
// UPLANT_NUR=vm-saite,vm-pegel prüft nur diese.

"use strict";

const fs = require("fs");
const path = require("path");
const { neuerBericht } = require("./lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("./lib/seite");
const { pruefeNotation } = require("./lib/notation");
const { pruefeKontrast, leuchtdichte } = require("./lib/kontrast");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "..");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);

const de = (x, st = 0) => (Math.round(x * 10 ** st) / 10 ** st).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false });
const AK = "/physik/klasse-7/akustische-phaenomene/";
const QUELLE = { fluestern: [30, "Flüstern"], gespraech: [60, "Gespräch"], sauger: [70, "Staubsauger"], saege: [110, "Motorsäge"] };
const MASSNAHME = { q: { 0: ["nichts", 0], t: ["Tempo 30", 3], b: ["leiser Belag", 3], tb: ["beides", 6] }, w: { 0: ["nein", 0], w: ["ja", 10] }, f: { k: ["gekippt", 15], z: ["geschlossen", 30] } };

// PLAN[id]: regler — Kennungen mit allen Werten; start — Anfangsstellung; zeilen(e) — was „Messung notieren“ bei der Einstellung e ins Protokoll
// schreibt (e: Kennung → Wert); g — so viele Spalten davon sind eingestellte Größen; verraten — darf vor dem Ergebnis nicht zu lesen sein;
// h — je Vermutung: Wortlaut, vorher (was sie vorhersagt), urteil, messungen (Änderungen gegenüber der vorigen), satz und entweder spalte + n (so viele Messungen, in
// denen nur diese Spalte verschieden ist) oder genug(zeilen).
const PLAN = {
  "vm-versuch": {
    seite: `${AK}schallentstehung.html`, sec: "sec-versuch", g: 2, verraten: /Je kürzer der Überstand|schwingt das kurze|kürzeren Überstand/,
    regler: { "vs-l1": [6, 8, 10, 12, 14, 16, 18, 20], "vs-a1": [5, 10, 20], "vs-l2": [6, 8, 10, 12, 14, 16, 18, 20], "vs-a2": [5, 10, 20] }, start: { "vs-l1": 16, "vs-a1": 10, "vs-l2": 16, "vs-a2": 10 },
    zeilen: (e) => [1, 2].map((i) => [`${e[`vs-l${i}`]} cm`, `${e[`vs-a${i}`]} mm`, de(8000 / e[`vs-l${i}`] ** 2), { 5: "leise", 10: "mittel", 20: "laut" }[e[`vs-a${i}`]]]),
    h: [
      { text: /weiter ich das Lineal herunterdrücke, desto höher/, vorher: /öfter in einer Sekunde, wenn du nur weiter herunterdrückst/, urteil: "widerlegt", spalte: 1, n: 2, messungen: [{ "vs-a2": 20 }], satz: "In Messung 1 und 2 ist nur das Herunterdrücken verschieden (10 mm und 20 mm). Schwingungen in einer Sekunde: 31 und 31." },
      { text: /weiter das Lineal übersteht, desto höher/, vorher: /das längere Stück öfter in einer Sekunde als das kürzere/, urteil: "widerlegt", spalte: 0, n: 2, messungen: [{ "vs-l2": 10 }], satz: "In Messung 2 und 1 ist nur der Überstand verschieden (10 cm und 16 cm). Schwingungen in einer Sekunde: 80 und 31." },
      { text: /kürzer das Lineal übersteht, desto höher/, vorher: /das kürzere Stück öfter in einer Sekunde als das längere/, urteil: "gestuetzt", spalte: 0, n: 2, messungen: [{ "vs-l2": 20 }], satz: "In Messung 1 und 2 ist nur der Überstand verschieden (16 cm und 20 cm). Schwingungen in einer Sekunde: 31 und 20." },
      { text: /weiter ich das Lineal herunterdrücke, desto lauter/, vorher: /ist der Ton lauter, wenn du nur weiter herunterdrückst/, urteil: "gestuetzt", spalte: 1, n: 2, messungen: [{ "vs-a2": 5 }], satz: "In Messung 2 und 1 ist nur das Herunterdrücken verschieden (5 mm und 10 mm). Lautstärke: leise und mittel." },
    ],
    unfair: { h: 2, messungen: [{ "vs-l2": 10, "vs-a2": 20 }], text: "Von Messung 1 zu 2 hast du mehreres geändert: der Überstand und das Herunterdrücken." },
  },
  "vm-saite": {
    seite: `${AK}schallentstehung.html`, sec: "sec-saite", g: 4, verraten: /Oktave|doppelt so oft|nicht höher|Länge mal Frequenz|immer 6000/,
    regler: { "sa-l": [20, 25, 30, 35, 40, 45, 50, 55, 60], "sa-w": [1, 4], "sa-d": [1, 2], "sa-z": [1, 2] }, start: { "sa-l": 60, "sa-w": 1, "sa-d": 1, "sa-z": 1 },
    zeilen: (e) => [[`${e["sa-l"]} cm`, e["sa-w"] === 1 ? "1 Gewichtsstück" : "4 Gewichtsstücken", e["sa-d"] === 1 ? "dünn" : "doppelt so dick", e["sa-z"] === 1 ? "sanft" : "kräftig", `${de(((60 / e["sa-l"]) * 100 * Math.sqrt(e["sa-w"])) / e["sa-d"], 1)} Hz`]],
    h: [
      { text: /kräftiger ich zupfe/, vorher: /Frequenz bei kräftigem Zupfen größer als bei sanftem/, urteil: "widerlegt", spalte: 3, n: 2, messungen: [{}, { "sa-z": 2 }], satz: "In Messung 1 und 2 ist nur das Zupfen verschieden (sanft und kräftig). Frequenz: 100 Hz und 100 Hz." },
      { text: /kürzer der schwingende Teil/, vorher: /steigt die Frequenz jedes Mal, wenn du nur die Saite verkürzt/, urteil: "gestuetzt", spalte: 0, n: 3, messungen: [{}, { "sa-l": 40 }, { "sa-l": 30 }], satz: "In Messung 3, 2 und 1 ist nur die Länge verschieden (30 cm, 40 cm und 60 cm). Frequenz: 200 Hz, 150 Hz und 100 Hz." },
      { text: /dickere Saite klingt höher/, vorher: /hat die dicke Saite die größere Frequenz/, urteil: "widerlegt", spalte: 2, n: 2, messungen: [{}, { "sa-d": 2 }], satz: "In Messung 1 und 2 ist nur die Dicke verschieden (dünn und doppelt so dick). Frequenz: 100 Hz und 50 Hz." },
      { text: /stärker die Saite gespannt/, vorher: /Frequenz mit vier Gewichtsstücken größer als mit einem/, urteil: "gestuetzt", spalte: 1, n: 2, messungen: [{}, { "sa-w": 4 }], satz: "In Messung 1 und 2 ist nur die Spannung verschieden (1 Gewichtsstück und 4 Gewichtsstücken). Frequenz: 100 Hz und 200 Hz." },
    ],
    unfair: { h: 1, messungen: [{}, { "sa-l": 30, "sa-z": 2 }], text: "Von Messung 1 zu 2 hast du mehreres geändert: die Länge und das Zupfen." },
    // Das Diagramm zeigt beim Messen nur, was schon gemessen ist.
    imBild: async (page, zeilen, e) => {
      const n = await page.evaluate(() => document.querySelectorAll("#sa-mount [data-rolle='messwert'], #sa-mount [data-rolle='jetzt']").length);
      const soll = new Set([...zeilen.filter((r) => r[1] === (e["sa-w"] === 1 ? "1 Gewichtsstück" : "4 Gewichtsstücken") && r[2] === (e["sa-d"] === 1 ? "dünn" : "doppelt so dick")).map((r) => r[0]), `${e["sa-l"]} cm`]).size;
      return n === soll ? "" : `im Diagramm stehen ${n} Punkte, gemessen sind ${soll}`;
    },
  },
  "vm-traeger": {
    seite: `${AK}schallausbreitung.html`, sec: "sec-traeger", g: 1, verraten: /Träger|Keine Luft, kein Schall|luftleer|weniger Luft wird|kein Schall/,
    regler: { "tr-l": [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] }, start: { "tr-l": 100 },
    zeilen: (e) => [[`${e["tr-l"]} %`, `${e["tr-l"]} %`]],
    h: [
      { text: /bleibt gleich laut/, vorher: /bei jeder Luftmenge dieselbe Amplitude/, urteil: "widerlegt", spalte: 0, n: 3, messungen: [{}, { "tr-l": 50 }, { "tr-l": 0 }], satz: "In Messung 3 und 2 ist nur die Luftmenge verschieden (0 % und 50 %). Amplitude am Mikrofon: 0 % und 50 %." },
      { text: /desto leiser wird es/, vorher: /Amplitude mit jedem Abpumpen kleiner/, urteil: "gestuetzt", spalte: 0, n: 3, messungen: [{}, { "tr-l": 50 }, { "tr-l": 0 }], satz: "In Messung 3, 2 und 1 ist nur die Luftmenge verschieden (0 %, 50 % und 100 %). Amplitude am Mikrofon: 0 %, 50 % und 100 %." },
      { text: /desto lauter wird es/, vorher: /Amplitude mit jedem Abpumpen größer/, urteil: "widerlegt", spalte: 0, n: 3, messungen: [{ "tr-l": 80 }, { "tr-l": 70 }, { "tr-l": 20 }], satz: "In Messung 3 und 2 ist nur die Luftmenge verschieden (20 % und 70 %). Amplitude am Mikrofon: 20 % und 70 %." },
    ],
  },
  "vm-geschwindigkeit": {
    seite: `${AK}schallausbreitung.html`, sec: "sec-geschwindigkeit", g: 3, verraten: /340 m\/s|immer dasselbe|spielt dabei keine Rolle|340 Meter/,
    regler: { "ge-s": [102, 136, 170, 204, 238, 272, 306, 340], "ge-h": [1, 2], "ge-l": [1, 2], "ge-t": [1, 1.05, 1.1] }, start: { "ge-s": 238, "ge-h": 1, "ge-l": 2, "ge-t": 0.4 },
    zeilen: (e) => [[`${e["ge-s"]} m`, e["ge-h"] === 1 ? "groß, tief" : "klein, hoch", e["ge-l"] === 1 ? "sanft" : "kräftig", `${de(e["ge-s"] / 340, 1)} s`, `${de(e["ge-s"] / (e["ge-s"] / 340))} m in 1 s`]],
    zuFrueh: { einstellung: { "ge-t": 0.65 }, text: "Johannes hat noch nichts gehört." },
    h: [
      { text: /lauter Schlag ist schneller/, vorher: /beim kräftigen Schlag eine kürzere Zeit als beim sanften/, urteil: "widerlegt", spalte: 2, n: 2, messungen: [{ "ge-t": 0.7 }, { "ge-l": 1 }], satz: "In Messung 2 und 1 ist nur der Schlag verschieden (sanft und kräftig). Gestoppte Zeit: 0,7 s und 0,7 s." },
      { text: /Hohe Töne sind schneller/, vorher: /bei der kleinen Klappe eine kürzere Zeit als bei der großen/, urteil: "widerlegt", spalte: 1, n: 2, messungen: [{ "ge-t": 1 }, { "ge-h": 2 }], satz: "In Messung 1 und 2 ist nur die Klappe verschieden (groß, tief und klein, hoch). Gestoppte Zeit: 0,7 s und 0,7 s." },
      { text: /langen Weg wird der Schall immer langsamer/, vorher: /bei größerer Entfernung im Mittel weniger Meter in einer Sekunde/, urteil: "widerlegt", spalte: 0, n: 3, messungen: [{ "ge-t": 1 }, { "ge-s": 102 }, { "ge-s": 340 }], satz: "In Messung 2 und 1 ist nur die Entfernung verschieden (102 m und 238 m). Weg durch Zeit: 340 m in 1 s und 340 m in 1 s." },
      { text: /in jeder Sekunde gleich viele Meter/, vorher: /Weg durch Zeit bei jeder Entfernung dasselbe/, urteil: "gestuetzt", spalte: 0, n: 3, messungen: [{ "ge-t": 1 }, { "ge-s": 102 }, { "ge-s": 340 }], satz: "In Messung 2, 1 und 3 ist nur die Entfernung verschieden (102 m, 238 m und 340 m). Weg durch Zeit: 340 m in 1 s, 340 m in 1 s und 340 m in 1 s." },
    ],
    unfair: { h: 0, messungen: [{ "ge-t": 1 }, { "ge-l": 1, "ge-s": 170, "ge-h": 2 }], text: "Von Messung 1 zu 2 hast du mehreres geändert: die Entfernung, die Klappe und der Schlag." },
  },
  "vm-stoffe": {
    seite: `${AK}schallausbreitung.html`, sec: "sec-stoffe", g: 1, verraten: /m\/s|schneller als|noch schneller/,
    regler: { "st-t": [0.2, 0.5, 0.7, 1, 2, 2.95, 3] }, start: { "st-t": 0 },
    zeilen: (e) => [["Eisen", 5200], ["Wasser", 1500], ["Luft", 340]].filter(([, v]) => v * e["st-t"] >= 1000).map(([n, v]) => [n, `${de(1000 / v, 2)} s`]),
    zuFrueh: { einstellung: { "st-t": 0.15 }, text: "Der Schall ist noch nirgends im Ziel." },
    h: [
      { text: /^In der Luft/, vorher: /hat die Luft die kürzeste Zeit/, urteil: "widerlegt", genug: (r) => r.length === 3, messungen: [{ "st-t": 0.2 }, { "st-t": 1 }, { "st-t": 3 }], satz: "Für 1000 m braucht der Schall durch Eisen 0,19 s, durch Wasser 0,67 s und durch Luft 2,94 s." },
      { text: /^Im Wasser/, vorher: /hat das Wasser die kürzeste Zeit/, urteil: "widerlegt", genug: (r) => r.length === 3, messungen: [{ "st-t": 0.7 }, { "st-t": 2.95 }], satz: "Für 1000 m braucht der Schall durch Eisen 0,19 s, durch Wasser 0,67 s und durch Luft 2,94 s." },
      { text: /^Im Eisen/, vorher: /hat das Eisen die kürzeste Zeit/, urteil: "gestuetzt", genug: (r) => r.length === 3, messungen: [{ "st-t": 3 }], satz: "Für 1000 m braucht der Schall durch Eisen 0,19 s, durch Wasser 0,67 s und durch Luft 2,94 s.", fazit: "Für diese drei Stoffe ist die Frage beantwortet." },
    ],
  },
  "vm-pegel": {
    seite: `${AK}schallwahrnehmung.html`, sec: "sec-pegel", g: 3, verraten: /verdoppelt: [−+]|· 6 dB|· 3 dB|6 dB weniger|3 dB mehr/,
    regler: { "pe-q": Object.keys(QUELLE), "pe-a": [0, 1, 2, 3, 4, 5], "pe-n": [0, 1, 2, 3, 4] }, start: { "pe-q": "gespraech", "pe-a": 0, "pe-n": 0 },
    zeilen: (e) => [[QUELLE[e["pe-q"]][1], `${2 ** e["pe-a"]} m`, String(2 ** e["pe-n"]), `${Math.round(QUELLE[e["pe-q"]][0] - 20 * Math.log10(2 ** e["pe-a"]) + 10 * Math.log10(2 ** e["pe-n"]))} dB`]],
    h: [
      { text: /viele Quellen: doppelt so viele Dezibel/, vorher: /aus 60 dB bei doppelt so vielen Quellen 120 dB/, urteil: "widerlegt", spalte: 2, n: 3, messungen: [{}, { "pe-n": 1 }, { "pe-n": 2 }], satz: "In Messung 1 und 2 ist nur die Zahl der Quellen verschieden (1 und 2). Schallpegel: 60 dB und 63 dB." },
      { text: /viele Quellen: jedes Mal gleich viele Dezibel mehr/, vorher: /steigt die Anzeige bei jeder Verdopplung um denselben Betrag/, urteil: "gestuetzt", spalte: 2, n: 3, messungen: [{}, { "pe-n": 1 }, { "pe-n": 4 }], satz: "In Messung 1, 2 und 3 ist nur die Zahl der Quellen verschieden (1, 2 und 16). Schallpegel: 60 dB, 63 dB und 72 dB." },
      // Flüstern in 8 m und 16 m: 12 dB und 6 dB, zufällig genau die Hälfte. Mit zwei Messungen wäre die falsche Vermutung gestützt.
      { text: /Abstand: halb so viele Dezibel/, vorher: /aus 60 dB beim doppelten Abstand 30 dB/, urteil: "widerlegt", spalte: 1, n: 3, messungen: [{ "pe-q": "fluestern", "pe-a": 3 }, { "pe-a": 4 }, { "pe-a": 5 }], satz: "In Messung 1 und 3 ist nur der Abstand verschieden (8 m und 32 m). Schallpegel: 12 dB und 0 dB." },
      { text: /Abstand: jedes Mal gleich viele Dezibel weniger/, vorher: /sinkt die Anzeige bei jeder Verdopplung um denselben Betrag/, urteil: "gestuetzt", spalte: 1, n: 3, messungen: [{}, { "pe-a": 2 }, { "pe-a": 3 }], satz: "In Messung 1, 2 und 3 ist nur der Abstand verschieden (1 m, 4 m und 8 m). Schallpegel: 60 dB, 48 dB und 42 dB." },
    ],
    unfair: { h: 3, messungen: [{}, { "pe-a": 1, "pe-n": 1 }], text: "Von Messung 1 zu 2 hast du mehreres geändert: der Abstand und die Zahl der Quellen." },
    voll: true,
  },
  "vm-laerm": {
    seite: `${AK}schallwahrnehmung.html`, sec: "sec-laerm", g: 3, verraten: /je 3 dB weniger|10 dB weniger|30 dB weniger|= 27 dB/,
    regler: { "la-q": ["0", "t", "b", "tb"], "la-w": ["0", "w"], "la-f": ["k", "z"] }, start: { "la-q": "0", "la-w": "0", "la-f": "k" },
    zeilen: (e) => { const t = ["q", "w", "f"].map((k) => MASSNAHME[k][e[`la-${k}`]]); return [[...t.map((x) => x[0]), `${70 - t.reduce((s, x) => s + x[1], 0)} dB`]]; },
    h: [
      { text: /^Ja, Tempo 30/, vorher: /höchstens 30 dB, wenn nur Tempo 30 gilt/, urteil: "widerlegt", genug: (r) => r.some((x) => x.slice(0, 3).join() === "Tempo 30,nein,gekippt"), messungen: [{ "la-w": "w" }, { "la-q": "t", "la-w": "0" }], satz: "In Messung 2 wirkt nur Tempo 30. Am Bett sind es 52 dB, erlaubt sind höchstens 30 dB." },
      { text: /^Ja, eine Lärmschutzwand/, vorher: /höchstens 30 dB, wenn nur die Wand dasteht/, urteil: "widerlegt", genug: (r) => r.some((x) => x.slice(0, 3).join() === "nichts,ja,gekippt"), messungen: [{ "la-w": "w", "la-f": "z" }, { "la-f": "k" }], satz: "In Messung 2 wirkt nur die Lärmschutzwand. Am Bett sind es 45 dB, erlaubt sind höchstens 30 dB." },
      { text: /^Ja, es reicht, das Fenster/, vorher: /höchstens 30 dB, wenn nur das Fenster zu ist/, urteil: "widerlegt", genug: (r) => r.some((x) => x.slice(0, 3).join() === "nichts,nein,geschlossen"), messungen: [{ "la-f": "z" }], satz: "In Messung 1 wirkt nur das geschlossene Fenster. Am Bett sind es 40 dB, erlaubt sind höchstens 30 dB." },
      { text: /^Nein, keine Maßnahme/, vorher: /bei jeder einzelnen Maßnahme mehr als 30 dB/, urteil: "gestuetzt", genug: (r) => ["Tempo 30,nein,gekippt", "leiser Belag,nein,gekippt", "nichts,ja,gekippt", "nichts,nein,geschlossen"].every((s) => r.some((x) => x.slice(0, 3).join() === s)), messungen: [{ "la-q": "t" }, { "la-q": "b" }, { "la-q": "0", "la-w": "w" }, { "la-w": "0", "la-f": "z" }],
        satz: "Einzeln bringen es Tempo 30 auf 52 dB, der leise Belag auf 52 dB, die Lärmschutzwand auf 45 dB und das geschlossene Fenster auf 40 dB. Erlaubt sind am Bett höchstens 30 dB.", fazit: "Du hast jede einzelne Maßnahme geprüft." },
    ],
  },
};

// ---------- Seiten finden ----------
function seitenMitVermutung(dir = WURZEL, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || ["node_modules", "tests", "tools"].includes(e.name)) continue;
    const voll = path.join(dir, e.name);
    if (e.isDirectory()) seitenMitVermutung(voll, out);
    else if (e.name.endsWith(".html") && /class="vermutung"/.test(fs.readFileSync(voll, "utf-8"))) out.push("/" + path.relative(WURZEL, voll).split(path.sep).join("/"));
  }
  return out.sort();
}

// ---------- Bedienen und lesen ----------
const stelle = (page, werte) => page.evaluate((w) => { for (const [i, x] of Object.entries(w)) { const e = document.getElementById(i); e.value = String(x); e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); } }, werte);
const stand = (page, id, sec) => page.evaluate(([vm, s]) => {
  const q = (w) => document.querySelector(w), txt = (e) => (e ? e.innerText.replace(/\s+/g, " ").trim() : null), a = document.getElementById(s), u = document.getElementById(`${vm}-protokoll`), w = a.querySelector(".widget"), d = a.querySelector("details.vermutung-ergebnis");
  // Was außerhalb der Vermutung und der Kontrollfrage zu lesen ist; Zugeklapptes zählt nicht.
  const offen = [...a.children].filter((e) => !e.matches(".vermutung, .vermutung-protokoll, .quiz, details")).map((e) => `${e.innerText} ${[...e.querySelectorAll("svg text")].map((t) => t.textContent).join(" ")}`).join(" ").replace(/\s+/g, " ");
  return {
    wahl: [...q(`#${vm}`).querySelectorAll("input")].findIndex((r) => r.checked), marken: [...q(`#${vm}`).querySelectorAll(".vm-wahl")].map((l) => { const m = l.querySelector(".vm-marke"); return m ? ({ "gestuetzt|gestützt": "gestuetzt", "widerlegt|widerlegt": "widerlegt" }[`${m.classList.contains("gestuetzt") ? "gestuetzt" : "widerlegt"}|${m.innerText.trim()}`] || `Marke „${m.innerText}“ in der falschen Farbe`) : null; }),
    vorhersage: txt(q(`#${vm} .vm-vorhersage`)), ohne: !!q(`#${vm} .vm-ohne`), gesperrt: w.inert, blass: Number(getComputedStyle(w).opacity) < 0.6, offen,
    protokoll: !u.hidden, zeilen: [...u.querySelectorAll(".vm-tabelle tr")].slice(1).map((tr) => [...tr.children].map((c) => c.textContent.replace(/\s+/g, " ").trim())), belege: [...u.querySelectorAll(".vm-tabelle tr.beleg td:first-child")].map((c) => Number(c.textContent)),
    meldung: txt(u.querySelector(".vm-meldung")) || "", urteil: !!u.querySelector(".vm-urteil"), befund: (() => { const b = u.querySelector(".vm-befund"); return b && { gestuetzt: b.classList.contains("gestuetzt"), text: txt(b), gemessen: txt(b.querySelector(".vm-gemessen")) }; })(),
    ergebnis: d.open, sichtbar: [...d.querySelectorAll(".wissen-box")].some((e) => e.checkVisibility()), fokus: document.activeElement ? document.activeElement.className : "",
  };
}, [id, sec]);
const klick = async (page, id, was) => { await page.locator(was).first().click(); return stand(page, id, PLAN[id].sec); };
const notiere = (page, id) => klick(page, id, `#${id}-protokoll .vm-notieren`);
const waehle = async (page, id, i) => { await page.locator(`#${id} .vm-wahl input`).nth(i).check(); return stand(page, id, PLAN[id].sec); };
const urteile = (page, id, u) => klick(page, id, `#${id}-protokoll [data-urteil="${u}"]`);

// Sind es genug faire Messungen? Eigene Rechnung: Zeilen gruppieren, in denen alle anderen eingestellten Größen gleich sind.
function genug(p, h, zeilen) {
  if (h.genug) return h.genug(zeilen);
  const zahl = {};
  for (const r of zeilen) { const k = r.slice(0, p.g).filter((_, i) => i !== h.spalte).join("|"); zahl[k] = (zahl[k] || 0) + 1; }
  return Object.values(zahl).some((n) => n >= h.n);
}
// Was nach einer weiteren Messung im Protokoll stehen muss: neue Zeilen dazu, gleiche Einstellungen nicht doppelt.
function dazu(p, zeilen, e) {
  const neu = [...zeilen];
  for (const r of p.zeilen(e)) if (!neu.some((x) => x.slice(0, p.g).join("|") === r.slice(0, p.g).join("|"))) neu.push(r);
  return neu;
}
const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- 1. Aufbau und Anfang ----------
async function anfang(page, id, p) {
  const wo = `${id}, am Anfang`, s = await stand(page, id, p.sec);
  const bau = await page.evaluate(([vm, sec]) => {
    const a = document.getElementById(sec), k = [...a.children], nr = (w) => k.findIndex((e) => e.matches(w));
    return { vorab: k.slice(0, nr("details.vermutung-ergebnis")).filter((e) => e.matches(".wissen-box, .beispiel-box, .achtung-box, .formula-block") || e.querySelector(".wissen-box, .beispiel-box, .achtung-box, .formula-block")).map((e) => e.innerText.slice(0, 60)), folge: [nr(`#${vm}`), nr(".widget"), nr(`#${vm}-protokoll`), nr("details.vermutung-ergebnis"), nr(".quiz")], texte: [...document.querySelectorAll(`#${vm} .vm-text`)].map((e) => e.textContent.trim()), frage: document.querySelector(`#${vm} .vm-frage`).textContent, titel: a.querySelector("h2").textContent.trim(), quiz: !!document.querySelector(`#${vm} [class*="quiz"], #${vm}-protokoll [class*="quiz"]`), merk: !!a.querySelector("details.vermutung-ergebnis .wissen-box"), echt: /Prüfe es wirklich nach/.test(a.querySelector("details.vermutung-ergebnis").textContent) };
  }, [id, p.sec]);
  pruefe(bau.folge.every((n, i) => n >= 0 && (!i || n > bau.folge[i - 1])), `${wo}: Reihenfolge Vermutung, Experiment, Protokoll, Ergebnis, Kontrollfrage stimmt nicht (${bau.folge})`);
  pruefe(!/Vermutung|Hypothese|Versuch|Experiment|Protokoll|[Mm]ess(en|ung)/.test(bau.titel), `${wo}: die Überschrift „${bau.titel}“ nennt die Methode statt der Sache`);
  pruefe(!bau.vorab.length, `${wo}: vor dem Ergebnis steht schon ein Kasten („${bau.vorab[0]}“)`);
  pruefe(bau.texte.length >= 3 && bau.texte.length <= 4 && bau.texte.length === p.h.length && bau.texte.every((t, i) => p.h[i].text.test(t)), `${wo}: die Vermutungen sind nicht die erwarteten (${bau.texte.join(" | ")})`);
  pruefe(/\?$/.test(bau.frage.trim()) && !bau.quiz && bau.merk && bau.echt, `${wo}: Frage ohne Fragezeichen, Klassen der Kontrollfrage, kein Merksatz im Ergebnis oder kein Hinweis auf das echte Experiment`);
  pruefe(s.wahl === -1 && !s.vorhersage && s.gesperrt && s.blass && !s.protokoll && !s.ergebnis && !s.sichtbar && s.ohne, `${wo}: das Experiment ist nicht gesperrt oder das Ergebnis schon offen`);
  pruefe(!p.verraten.test(s.offen), `${wo}: „${(s.offen.match(p.verraten) || [])[0]}“ verrät die Antwort schon vor dem Messen`);
  pruefe(gleich(await page.evaluate((ids) => ids.map((i) => document.getElementById(i).value), Object.keys(p.start)), Object.values(p.start).map(String)), `${wo}: die Anfangsstellung ist eine andere`);
}
async function ohneVermutung(page, id, p) {
  const a = await klick(page, id, `#${id} .vm-ohne`);
  pruefe(a.ergebnis && a.sichtbar && !a.ohne && a.wahl === -1, `${id}: „Ohne Vermutung weiter“ öffnet das Ergebnis nicht`);
  await page.waitForTimeout(30);
  const b = await stand(page, id, p.sec); pruefe(!b.gesperrt && !b.blass && !b.protokoll, `${id}: „Ohne Vermutung weiter“ gibt das Experiment nicht frei`);
  const c = await waehle(page, id, 0); pruefe(c.protokoll && c.vorhersage, `${id}: nach „Ohne Vermutung weiter“ lässt sich keine Vermutung mehr prüfen`);
}
async function nachschlagen(page, id, p) {
  await page.locator(`#${p.sec} details.vermutung-ergebnis > summary`).click(); await page.waitForTimeout(40);
  const s = await stand(page, id, p.sec);
  pruefe(s.ergebnis && s.sichtbar && !s.gesperrt && !s.blass && !s.ohne, `${id}: das Ergebnis selbst aufzuklappen gibt das Experiment nicht frei`);
}

// ---------- 2. Jede Vermutung einmal ganz durch ----------
async function durchlauf(page, id, p, i) {
  const h = p.h[i], wo = `${id}, Vermutung ${i + 1}`;
  let s = await waehle(page, id, i), e = { ...p.start }, zeilen = [];
  pruefe(s.wahl === i && !s.gesperrt && !s.blass && s.protokoll && !s.zeilen.length && !s.urteil && !s.ergebnis && /^Vorhersage: Wenn das stimmt, .{15,}\.$/.test(s.vorhersage) && h.vorher.test(s.vorhersage), `${wo}: nach der Wahl fehlt Vorhersage oder Protokoll, oder das Experiment bleibt gesperrt („${s.vorhersage}“)`);
  if (p.zuFrueh) {
    await stelle(page, p.zuFrueh.einstellung); s = await notiere(page, id); e = { ...e, ...p.zuFrueh.einstellung };
    pruefe(!s.zeilen.length && s.meldung.startsWith(p.zuFrueh.text), `${wo}: vor dem Ende der Messung wird schon etwas notiert („${s.meldung}“)`);
  }
  for (const [k, m] of h.messungen.entries()) {
    e = { ...e, ...m }; await stelle(page, m); zeilen = dazu(p, zeilen, e); s = await notiere(page, id);
    pruefe(gleich(s.zeilen, zeilen.map((r, n) => [String(n + 1), ...r])), `${wo}: im Protokoll steht ${JSON.stringify(s.zeilen)} statt ${JSON.stringify(zeilen)}`);
    pruefe(/vm-notieren/.test(s.fokus), `${wo}: nach dem Notieren verliert der Knopf den Tastaturfokus`);
    const letzte = k === h.messungen.length - 1;
    pruefe(genug(p, h, zeilen) === letzte && s.urteil === letzte && !s.befund, `${wo}: nach Messung ${k + 1} ist die Auswertung ${s.urteil ? "schon" : "nicht"} möglich`);
    if (!letzte) pruefe(h.genug ? s.meldung.length > 20 : new RegExp(`darf nur .+ verschieden sein, alles andere bleibt gleich\\. Du brauchst ${h.n} solche Messungen und hast erst \\d\\.`).test(s.meldung), `${wo}: es steht nicht da, was noch fehlt („${s.meldung}“)`);
    pruefe(!s.ergebnis && !p.verraten.test(s.offen), `${wo}: beim Messen verrät „${(s.offen.match(p.verraten) || ["das offene Ergebnis"])[0]}“ die Antwort`);
    if (p.imBild) { const f = await p.imBild(page, zeilen, e); pruefe(!f, `${wo}: ${f}`); }
  }
  s = await notiere(page, id); pruefe(s.zeilen.length === zeilen.length && /steht schon im Protokoll/.test(s.meldung), `${wo}: dieselbe Messung wird doppelt notiert`);
  // Erst falsch urteilen, dann richtig: Das Ergebnis der Messung bleibt dasselbe.
  for (const u of [h.urteil === "gestuetzt" ? "widerlegt" : "gestuetzt", h.urteil]) {
    s = await urteile(page, id, u); await page.waitForTimeout(20); s = await stand(page, id, p.sec);
    const b = s.befund || { text: "", gemessen: "" }, ja = h.urteil === "gestuetzt";
    pruefe(b.gestuetzt === ja && b.gemessen === `Gemessen: ${h.satz}`, `${wo}: das Urteil ist ${b.gestuetzt ? "gestützt" : "widerlegt"}, „${b.gemessen}“`);
    pruefe(b.text.includes(u === h.urteil ? "Gut ausgewertet." : "Sieh noch einmal genau hin.") && b.text.includes(`Deine Vermutung ist ${ja ? "gestützt" : "widerlegt"}.`) && b.text.includes(ja ? h.fazit || "Bewiesen ist sie damit nicht" : "Das ist kein Fehler, sondern ein Ergebnis"), `${wo}: Rückmeldung auf „${u}“ passt nicht: „${b.text}“`);
    pruefe(b.text.includes(`Vorhergesagt: Wenn die Vermutung stimmt, ${s.vorhersage.replace(/^Vorhersage: Wenn das stimmt, /, "")}`) && !/✗|❌|falsch/i.test(b.text), `${wo}: die Auswertung stellt die Vorhersage nicht daneben: „${b.text}“`);
    pruefe(s.ergebnis === ja && s.sichtbar === ja && s.marken.every((m, k) => m === (k === i ? h.urteil : null)), `${wo}: ${ja ? "das Ergebnis klappt nicht auf" : "das Ergebnis klappt von selbst auf"} oder die Marke fehlt (${s.marken})`);
    const nummern = h.satz.match(/^In Messung ([\d, und]+) (?:ist|wirkt)/); if (nummern) pruefe(gleich(s.belege, nummern[1].match(/\d+/g).map(Number).sort((a, b) => a - b)), `${wo}: hervorgehoben sind die Messungen ${s.belege}`);
  }
  s = await klick(page, id, `#${id}-protokoll .vm-weiter`);
  pruefe(s.wahl === -1 && s.gesperrt === (h.urteil === "widerlegt") && s.marken[i] === h.urteil, `${wo}: „Andere Vermutung prüfen“ führt nicht zurück zur Wahl`);
  s = await waehle(page, id, (i + 1) % p.h.length); pruefe(s.zeilen.length === zeilen.length && !s.befund, `${wo}: bei der nächsten Vermutung fehlt das Protokoll, oder das alte Urteil steht noch da`);
  s = await klick(page, id, `#${id}-protokoll .vm-leeren`); pruefe(!s.zeilen.length && !s.urteil, `${wo}: „Protokoll leeren“ leert nicht`);
}

// ---------- 3. Zufällige Messungen: Das Urteil hängt nur an der Sache ----------
function zufall(start) { let x = start; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }
async function beliebig(page, id, p) {
  const r = zufall(id.length * 7919 + id.charCodeAt(4));
  for (const [i, h] of p.h.entries()) for (let reihe = 0; reihe < 3; reihe++) {
    let s = await waehle(page, id, i), e = { ...p.start }, zeilen = [];
    if (await page.locator(`#${id}-protokoll .vm-leeren:not([disabled])`).count()) await klick(page, id, `#${id}-protokoll .vm-leeren`);
    await stelle(page, e);
    for (let k = 0; k < 7; k++) {
      // Meist nur eine Größe ändern, sonst kämen kaum faire Vergleiche zustande.
      const ids = Object.keys(p.regler), m = {}; for (const x of r() < 0.75 ? [ids[Math.floor(r() * ids.length)]] : ids) m[x] = p.regler[x][Math.floor(r() * p.regler[x].length)];
      if (p.zuFrueh && id === "vm-geschwindigkeit") m["ge-t"] = 1;
      e = { ...e, ...m }; await stelle(page, m); const davor = zeilen; zeilen = dazu(p, zeilen, e); if (zeilen.length > 12) { zeilen = davor; break; }
      s = await notiere(page, id);
      const wo = `${id}, Vermutung ${i + 1}, zufällige Messungen ${JSON.stringify(zeilen.map((z) => z.join("/")))}`;
      pruefe(s.zeilen.length === zeilen.length && s.urteil === genug(p, h, zeilen), `${wo}: Auswerten ist ${s.urteil ? "möglich" : "nicht möglich"}`);
      if (zeilen.length > davor.length) pruefe(!s.befund, `${wo}: nach einer neuen Messung steht noch das alte Urteil da`);
      if (s.urteil) { s = await urteile(page, id, "gestuetzt"); pruefe(s.befund.gestuetzt === (h.urteil === "gestuetzt"), `${wo}: Das Urteil lautet ${s.befund.gestuetzt ? "gestützt" : "widerlegt"}. ${s.befund.gemessen}`); }
    }
  }
}
async function unfairUndVoll(page, id, p) {
  if (p.unfair) {
    await waehle(page, id, p.unfair.h); let s; for (const m of p.unfair.messungen) { await stelle(page, m); s = await notiere(page, id); }
    pruefe(!s.urteil && s.meldung.includes(p.unfair.text), `${id}: der unfaire Vergleich wird nicht erklärt („${s.meldung}“)`);
  }
  if (p.voll) {
    let s; for (const q of Object.keys(QUELLE)) for (let a = 0; a < 6; a++) { await stelle(page, { "pe-q": q, "pe-a": a, "pe-n": 3 }); s = await notiere(page, id); if (/voll/.test(s.meldung)) break; }
    pruefe(s.zeilen.length === 12 && /Das Protokoll ist voll\. Werte es aus oder leere es\./.test(s.meldung), `${id}: ${s.zeilen.length} Zeilen im Protokoll, „${s.meldung}“`);
  }
}

// ---------- 4. Dunkelmodus, Telefon, Hinweise ----------
async function farben(page, id, wo, dunkel) {
  const proben = await page.evaluate((vm) => [...document.querySelectorAll(`#${vm} *, #${vm}-protokoll *`)].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.checkVisibility()).map((e) => { let g = e; while (g && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(g).backgroundColor)) g = g.parentElement; return { text: e.textContent.trim().slice(0, 30), farbe: getComputedStyle(e).color, grund: getComputedStyle(g).backgroundColor, art: e.className, aus: !!e.disabled }; }), id);
  pruefe(proben.length > 12, `${wo}: nur ${proben.length} Textproben`);
  for (const x of proben) if (!x.aus) { const d = Math.abs(leuchtdichte(x.farbe) - leuchtdichte(x.grund)) * 255; pruefe(d > 45, `${wo}: „${x.text}“ hat nur Δ${d.toFixed(0)} Leuchtdichte zum Untergrund`); }
  const nein = proben.filter((x) => /widerlegt/.test(x.art));
  // „widerlegt“ ist orange, nicht rot: Der Grünanteil liegt deutlich über dem Blauanteil.
  for (const x of nein) { const [r, g, b] = x.farbe.match(/\d+/g).map(Number); pruefe(r > g && g - b > 40, `${wo}: „widerlegt“ ist rot (${x.farbe})`); }
  pruefe(nein.length >= 1, `${wo}: keine Marke „widerlegt“ gefunden${dunkel ? " (dunkel)" : ""}`);
}
async function aussehen(browser, id, p, { dunkel, breite }) {
  const page = await neueSeite(browser, { dunkel, breite, hoehe: 900 }), wo = `${id} (${dunkel ? "dunkel" : "hell"}, ${breite} px)`;
  await oeffne(page, p.seite);
  const vorher = await page.evaluate(() => [...document.querySelectorAll("#sec-selbsteinschaetzung .se-beleg")].map((e) => e.textContent));
  for (const i of [p.h.findIndex((h) => h.urteil === "widerlegt"), p.h.findIndex((h) => h.urteil === "gestuetzt")]) {
    await waehle(page, id, i); await stelle(page, p.start); for (const m of p.h[i].messungen) { await stelle(page, m); await notiere(page, id); }
    await urteile(page, id, p.h[i].urteil); await farben(page, id, wo, dunkel);
  }
  if (dunkel) await pruefeKontrast(page, bericht, wo);
  await pruefeNotation(page, bericht, wo);
  const raus = await page.evaluate((s) => { const a = document.getElementById(s).getBoundingClientRect(); return [...document.querySelectorAll(`#${s} .vermutung, #${s} .vermutung-protokoll, #${s} .vm-wahl, #${s} .vm-befund, #${s} .vm-knopf, #${s} .vm-tafel`)].filter((e) => e.getBoundingClientRect().right > a.right + 1).map((e) => e.className); }, p.sec);
  pruefe(!raus.length, `${wo}: ragt seitlich heraus: ${raus.join(", ")}`);
  const nachher = await page.evaluate(() => [...document.querySelectorAll("#sec-selbsteinschaetzung .se-beleg")].map((e) => e.textContent));
  pruefe(vorher.length > 0 && gleich(vorher, nachher), `${wo}: die Selbsteinschätzung wertet eine Vermutung wie eine Kontrollfrage`);
  for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
  await page.close();
}
function hinweise(seite, ids) {
  const html = fs.readFileSync(path.join(WURZEL, seite), "utf-8"), datei = path.join(WURZEL, path.dirname(seite), (html.match(/data-lehrkraft="([^"]+)"/) || [])[1] || "");
  const nr = ids.map((id) => (html.slice(html.lastIndexOf("<h2>", html.indexOf(`id="${id}"`))).match(/<h2>(\d+)\./) || [])[1]);
  const text = fs.readFileSync(datei, "utf-8").replace(/<[^>]+>/g, "").replace(/\s+/g, " "), soll = `Vermutungen in den Abschnitten ${nr.length < 2 ? nr : `${nr.slice(0, -1).join(", ")} und ${nr[nr.length - 1]}`}`;
  pruefe(text.includes(soll), `${seite}: in den Hinweisen für Lehrkräfte fehlt „${soll}“`);
  pruefe(ids.length >= 1 && ids.length <= 3, `${seite}: ${ids.length} Abschnitte mit Vermutung, vorgesehen sind höchstens drei`);
}

(async () => {
  const gefunden = new Map(seitenMitVermutung().map((s) => [s, [...fs.readFileSync(path.join(WURZEL, s), "utf-8").matchAll(/class="vermutung" id="([^"]+)"/g)].map((m) => m[1])]));
  for (const [seite, ids] of gefunden) { hinweise(seite, ids); for (const id of ids) pruefe(PLAN[id] && PLAN[id].seite === seite, `${seite}: die Vermutung „${id}“ hat keinen Eintrag in PLAN und bleibt ungeprüft`); }
  for (const [id, p] of Object.entries(PLAN)) {
    pruefe((gefunden.get(p.seite) || []).includes(id), `${p.seite}: die Vermutung „${id}“ gibt es nicht mehr`);
    for (const u of ["gestuetzt", "widerlegt"]) pruefe(p.h.some((h) => h.urteil === u), `${id}: keine Vermutung, die das Experiment ${u === "gestuetzt" ? "stützt" : "widerlegt"}`);
  }
  const browser = await starteBrowser();
  await Promise.all([0, 1, 2].map(async (faden) => {
    for (const [nr, [id, p]] of Object.entries(PLAN).entries()) {
      if (nr % 3 !== faden || (NUR.length && !NUR.includes(id))) continue;
      const page = await neueSeite(browser), neu = async (fn) => { await oeffne(page, p.seite); try { await fn(); } catch (e) { pruefe(false, `${id}: Abbruch — ${String(e && e.message).split("\n")[0]}`); } for (const s of page.stoerungen) pruefe(false, `${id}: ${s}`); };
      await neu(() => anfang(page, id, p).then(() => ohneVermutung(page, id, p)));
      await neu(() => nachschlagen(page, id, p));
      for (const i of p.h.keys()) await neu(() => durchlauf(page, id, p, i));
      await neu(() => beliebig(page, id, p));
      await neu(() => unfairUndVoll(page, id, p));
      await page.close();
      for (const a of [{ dunkel: false, breite: 1200 }, { dunkel: true, breite: 1200 }, { dunkel: false, breite: 360 }]) await aussehen(browser, id, p, a).catch((e) => pruefe(false, `${id}: Abbruch — ${String(e && e.message).split("\n")[0]}`));
    }
  }));
  await browser.close();
  bericht.abschluss();
})().catch((e) => { console.error(e); process.exit(1); });
