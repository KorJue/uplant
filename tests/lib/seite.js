// Browser und Seite aufsetzen, Störungen einsammeln, Regler bedienen.
//
// Der Browser ist das vorinstallierte Chromium; ein Herunterladen ist weder
// nötig noch möglich. Die Adresse des Prüfservers steht in UPLANT_PORT.

"use strict";

const { chromium } = require("playwright");
const path = require("path");

const BROWSER_PFAD = process.env.UPLANT_CHROMIUM || "/opt/pw-browsers/chromium";
const PORT = process.env.UPLANT_PORT || "8936";
const HOST = `http://localhost:${PORT}`;
const WURZEL = path.resolve(__dirname, "..", "..");

async function starteBrowser() {
  return chromium.launch({ executablePath: BROWSER_PFAD });
}

// Eine Seite mit Störungsmelder. `stoerungen` sammelt Skriptfehler,
// Konsolenfehler und fehlgeschlagene Anfragen; das eigene Favicon des Browsers
// wird ausgenommen, weil die Seiten bewusst keines mitbringen.
async function neueSeite(browser, { dunkel = false, breite = 1200, hoehe = 900 } = {}) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  const stoerungen = [];
  page.on("pageerror", (e) => stoerungen.push("Skriptfehler: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !m.location().url.endsWith("/favicon.ico")) {
      stoerungen.push("Konsole: " + m.text());
    }
  });
  page.on("requestfailed", (r) => {
    if (!r.url().endsWith("/favicon.ico")) stoerungen.push("Anfrage fehlgeschlagen: " + r.url());
  });
  page.stoerungen = stoerungen;
  if (dunkel) {
    // Der Schalter liegt im localStorage; er wirkt erst beim nächsten Laden.
    await page.goto(HOST + "/index.html", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => localStorage.setItem("uplant-theme", "dark"));
    stoerungen.length = 0;
  }
  return page;
}

async function oeffne(page, pfad) {
  page.stoerungen.length = 0;
  const antwort = await page.goto(HOST + pfad, { waitUntil: "networkidle" });
  // Die Zeichnungen entstehen erst, nachdem das Modul gelaufen ist.
  await page.waitForTimeout(60);
  return antwort;
}

// Alle Regler einer Seite mit ihren Grenzen.
async function reglerListe(page) {
  return page.evaluate(() => [...document.querySelectorAll('input[type="range"]')].map((e) => ({
    id: e.id,
    min: Number(e.min === "" ? 0 : e.min),
    max: Number(e.max === "" ? 100 : e.max),
    step: Number(e.step === "" ? 1 : e.step),
    start: Number(e.value),
  })));
}

async function setzeRegler(page, id, wert) {
  return page.evaluate(([i, w]) => {
    const e = document.getElementById(i);
    e.value = String(w);
    e.dispatchEvent(new Event("input", { bubbles: true }));
    return Number(e.value);
  }, [id, wert]);
}

// Der sichtbare Text des Widgets, in dem ein Regler sitzt — ohne den
// Reglerwert selbst, denn der steht im DOM und nicht im Text.
async function widgetText(page, id) {
  return page.evaluate((i) => {
    const e = document.getElementById(i);
    const w = e.closest(".widget") || e.closest("section") || document.body;
    const svg = [...w.querySelectorAll("svg text")].map((t) => t.textContent).join(" ");
    return (w.innerText + " " + svg).replace(/\s+/g, " ").trim();
  }, id);
}

async function text(page, sel) {
  return (await page.locator(sel).innerText()).replace(/\s+/g, " ").trim();
}

// Optionale Inhalte (Vorgabe des Projektinhabers, gestaltet in assets/site.css): gestrichelt
// umrandet, die Überschrift mit der Marke „optional“ sichtbar, dazu höchstens ein Hinweis zum
// Überspringen — alles Weitere steht eingeklappt in <details class="optional-inhalt">. Inhalte nur für den
// Leistungskurs (MSS 13 ab Thema 7) sind ebenso gebaut, aber violett durchgezogen umrandet (links breiter),
// mit der Kursmarke „LK“ und <details class="leistungskurs-inhalt">. Prüft den Teil `sel` so, wie ihn jemand
// beim Laden sieht, klappt ihn dann mit einem echten Klick auf und prüft, dass jetzt alles zu sehen ist.
// Liefert die Mängel als Liste (leer: alles in Ordnung); der Teil bleibt offen, damit die fachliche Prüfung
// danach an seine Zeichnungen kommt.
const AUFKLAPP_ARTEN = {
  optional: { teil: "optional-teil", marke: ".optional-marke", markenText: "optional", hinweis: "optional-hinweis", inhalt: "optional-inhalt", rand: "dashed", links: 2 },
  leistungskurs: { teil: "leistungskurs-teil", marke: ".kurs-marke.lk", markenText: "LK", hinweis: "leistungskurs-hinweis", inhalt: "leistungskurs-inhalt", rand: "solid", links: 5 },
};
async function pruefeAufklappTeil(page, sel, art) {
  const a = AUFKLAPP_ARTEN[art];
  const fehler = await page.evaluate(([s, a]) => {
    const t = document.querySelector(s);
    if (!t) return [`${s} fehlt`];
    const f = [];
    // checkVisibility(): Ein eingeklappter Inhalt hat in Chromium content-visibility: hidden — seine
    // Kinder werden auf Nachfrage trotzdem vermessen, ein Rechteck allein sagte also „sichtbar“.
    const sichtbar = (e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.width > 0 && r.height > 0; };
    if (!t.classList.contains(a.teil)) f.push(`ohne Klasse ${a.teil}`);
    const cs = getComputedStyle(t);
    const seiten = ["Top", "Right", "Bottom", "Left"];
    if (!seiten.every((k) => cs[`border${k}Style`] === a.rand && parseFloat(cs[`border${k}Width`]) >= (k === "Left" ? a.links : 2))) {
      f.push(`Rand nicht ringsum ${a.rand === "dashed" ? "gestrichelt" : "durchgezogen"} (${seiten.map((k) => cs[`border${k}Style`] + " " + cs[`border${k}Width`]).join(", ")})`);
    }
    const kinder = [...t.children];
    const h = kinder[0];
    if (!h || !/^H[23]$/.test(h.tagName)) f.push("die Überschrift steht nicht als Erstes da");
    else {
      const mk = h.querySelector(a.marke);
      if (!sichtbar(h)) f.push("Überschrift unsichtbar");
      if (!mk || mk.textContent.trim() !== a.markenText || !sichtbar(mk)) f.push(`Marke „${a.markenText}“ fehlt in der Überschrift oder ist unsichtbar`);
    }
    const hinweis = kinder.find((k) => k.matches("p." + a.hinweis));
    if (!hinweis || !sichtbar(hinweis)) f.push("kein sichtbarer Hinweis, dass man den Teil überspringen kann");
    const det = kinder.filter((k) => k.matches("details." + a.inhalt));
    if (det.length !== 1) f.push(`${det.length} Aufklappteile statt einem`);
    const fremd = kinder.slice(1).filter((k) => !k.matches(`details.${a.inhalt}, p.${a.hinweis}`));
    if (fremd.length) f.push("nicht eingeklappt: " + fremd.map((k) => k.tagName.toLowerCase() + (k.id ? "#" + k.id : k.className ? "." + k.className : "")).join(", "));
    const d = det[0];
    if (d) {
      if (d.open) f.push("beim Laden schon aufgeklappt");
      const inhalt = [...d.children].filter((k) => k.tagName !== "SUMMARY");
      if (!inhalt.length) f.push("der Aufklappteil ist leer");
      if (inhalt.some(sichtbar)) f.push("Inhalt trotz Einklappen zu sehen");
      const sm = d.querySelector(":scope > summary");
      if (!sm || !sichtbar(sm) || !/aufklappen/.test(sm.innerText)) f.push(`kein sichtbarer Knopf „… aufklappen“ (${sm ? sm.innerText : "ohne summary"})`);
    }
    return f;
  }, [sel, a]);
  const knopf = page.locator(`${sel} > details.${a.inhalt} > summary`);
  if (await knopf.count() !== 1) return fehler;
  await knopf.scrollIntoViewIfNeeded();
  await knopf.click();
  const offen = await page.evaluate(([s, inh]) => {
    const d = document.querySelector(`${s} > details.${inh}`);
    const inhalt = [...d.children].filter((k) => k.tagName !== "SUMMARY");
    return { open: d.open, sichtbar: inhalt.filter((k) => !k.hidden).every((k) => k.checkVisibility() && k.getBoundingClientRect().height > 0), knopf: d.querySelector(":scope > summary").innerText };
  }, [sel, a.inhalt]);
  if (!offen.open || !offen.sichtbar) fehler.push("nach dem Klick auf den Knopf nicht aufgeklappt");
  if (!/zuklappen/.test(offen.knopf) || /aufklappen/.test(offen.knopf)) fehler.push(`aufgeklappt heißt der Knopf „${offen.knopf}“ statt „… zuklappen“`);
  // Offen lassen, was auch geschieht: War der Teil schon beim Laden offen, hat der Klick ihn eben zugeklappt —
  // gemeldet ist das, und die übrigen Prüfungen sollen trotzdem an seinen Inhalt kommen statt abzustürzen.
  await page.evaluate(([s, inh]) => { document.querySelector(`${s} > details.${inh}`).open = true; }, [sel, a.inhalt]);
  return fehler;
}
const pruefeOptionalerTeil = (page, sel) => pruefeAufklappTeil(page, sel, "optional");
const pruefeLeistungskursTeil = (page, sel) => pruefeAufklappTeil(page, sel, "leistungskurs");

// Klappt alle optionalen und Leistungskurs-Teile auf — für Prüfungen, die an ihren Inhalt müssen (Kontrast,
// Notation). Ebenso die Ergebnisse hinter einer Vermutung (assets/vermutung.js); das gibt dort auch das Experiment frei. Gezählt werden
// nur die optionalen und die Leistungskurs-Teile. Ob der Weg über die Vermutung selbst stimmt, prüft tests/test-vermutungen.js.
async function oeffneOptionale(page) {
  await page.evaluate(() => document.querySelectorAll("details.vermutung-ergebnis").forEach((x) => { x.open = true; }));
  await page.waitForFunction(() => !document.querySelector(".vm-gesperrt, .vm-ohne"));     // „toggle“ kommt erst nach dem Aufklappen
  return page.evaluate(() => {
    const d = [...document.querySelectorAll("details.optional-inhalt, details.leistungskurs-inhalt")];
    d.forEach((x) => { x.open = true; });
    return d.length;
  });
}

module.exports = { starteBrowser, neueSeite, oeffne, reglerListe, setzeRegler, widgetText, text, pruefeOptionalerTeil, pruefeLeistungskursTeil, oeffneOptionale, HOST, WURZEL };
