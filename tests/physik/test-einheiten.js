// Prüft auf allen Physikseiten: Die Einheit, die ein Antwortfeld als Platzhalter zeigt, darf man auch mit eintippen.
//
// Der Platzhalter verschwindet beim Tippen; wer „0,49 Ω·mm²/m“ statt „0,49“ schreibt, hat nichts falsch gemacht. Liest parseZahl()
// aus seite.js der Einheit das nicht, gilt eine richtige Antwort als falsch — ohne Hinweis, woran es liegt. So war es bei Ω·mm²/m,
// kg/kWh, „Tausend km“ und einigen mehr, und keine der fachlichen Prüfungen hat es gemerkt: Sie tippen nur Zahlen.
//
// Die Seiten werden aus dem Dateisystem gefunden (jede HTML-Datei unter physik/ mit Übungsaufgaben).

"use strict";

const fs = require("fs");
const path = require("path");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
// Platzhalter, die keine Einheit sind: die Namen der Größen, die in das Feld gehören.
const KEINE_EINHEIT = ["Antwort", "?", "", "ganze Zahl", "Zahl", "zwei Ziffern"];
const GROESSEN = {
  "atome-und-strahlung": ["A", "Z", "N", "α", "β"],
  energie: ["W_nutz", "W_ein"],
  induktion: ["f", "T", "U_max", "U₂", "I₂"],
};
const WUERFE = 15;                                           // je Stufe; manche Aufgaben wechseln die Einheit

function seiten(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const voll = path.join(dir, e.name);
    if (e.isDirectory()) seiten(voll, out);
    else if (e.name.endsWith(".html") && fs.readFileSync(voll, "utf-8").includes('id="exercises-mount"')) out.push("/" + path.relative(WURZEL, voll));
  }
  return out.sort();
}

(async () => {
  const alle = seiten(path.join(WURZEL, "physik")), browser = await starteBrowser(), page = await neueSeite(browser);
  pruefe(alle.length >= 23, `nur ${alle.length} Physikseiten mit Übungsaufgaben gefunden`);
  let felder = 0;
  for (const p of alle) {
    await oeffne(page, p);
    const gelesen = await page.evaluate(async (wuerfe) => {
      const { parseZahl } = await import(new URL("seite.js", location.href)), M = new Map();
      const knoepfe = (muster) => [...document.querySelectorAll("#exercises-mount button")].filter((k) => muster.test(k.textContent.trim()));
      for (let i = 0; i < wuerfe; i++) for (const reiter of knoepfe(/^(einfach|mittel|schwierig|komplex)/i)) {
        reiter.click(); document.querySelectorAll("#exercises-mount .btn-wuerfeln").forEach((k) => k.click());
        for (const feld of document.querySelectorAll("#exercises-mount input[type=text]")) {
          const e = feld.placeholder; M.set(e, [`2,5 ${e}`, `2,5${e}`, `−1250 ${e}`].map((s) => parseZahl(s)));
        }
      }
      return { felder: [...M], neu: document.querySelectorAll("#exercises-mount .btn-wuerfeln").length };
    }, WUERFE);
    const name = path.basename(p, ".html");
    pruefe(gelesen.neu > 0, `${p}: kein Knopf zum Würfeln gefunden`);
    pruefe(gelesen.felder.length > 0, `${p}: keine Antwortfelder gefunden`);
    for (const [einheit, [a, b, c]] of gelesen.felder) {
      if (KEINE_EINHEIT.includes(einheit) || (GROESSEN[name] || []).includes(einheit)) continue;
      felder++;
      pruefe(a === 2.5 && b === 2.5 && c === -1250, `${p}: Das Feld zeigt „${einheit}“, aber „2,5 ${einheit}“ wird als ${a} gelesen, „−1250 ${einheit}“ als ${c}`);
    }
  }
  pruefe(felder >= 90, `nur ${felder} Einheiten geprüft`);
  for (const s of page.stoerungen) pruefe(false, s);
  await browser.close();
  bericht.abschluss();
})();
