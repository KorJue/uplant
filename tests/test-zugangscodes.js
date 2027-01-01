// Prüfung der Zugangscodes auf der Startseite (index.html, siehe CLAUDE.md, „Zugangscodes“).
//
// Der Code eines Bereichs: die letzten vier Ziffern von (Jahr + Klasse × Fach) × Monat, für ein ganzes Fach
// (Jahr + Fach) × Monat. Fächer: Mathematik 1, Physik 2, NaWi 3, MINT 4. Hier wird das unabhängig von der
// Startseite nachgerechnet:
//
//   * Quelltext: Die Bereiche der Startseite tragen Fach und Klasse; ihre Kennzahlen (Klasse × Fach) sind
//     paarweise verschieden, auch von der Sonderzahl 15 (alle Bereiche) — sonst fielen zwei Bereiche im
//     selben Monat auf denselben Code. Und keine zwei Kennzahlen liegen so weit auseinander, dass die Kürzung
//     auf vier Ziffern sie doch zusammenfallen ließe.
//   * Das Beispiel aus CLAUDE.md: Physik Klasse 8 im November 2026 → (2026 + 8 × 2) × 11 = 22462, Code 2462.
//   * Browser: Jeder Code schaltet genau seine Bereiche frei, nicht mehr. Der Code für Physik Klasse 8 zeigt
//     den Weg Startseite → Physik → Klasse 8 → Einheiten → Themen, der für Physik Klasse 9 ebenso bis zu seinen
//     Themen und nichts von Klasse 8; der Code für Mathematik Klasse 8 zeigt von Physik nichts.

"use strict";

const fs = require("fs");
const path = require("path");
const { neuerBericht } = require("./lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("./lib/seite");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "..");

// Eigene Fachnummern — gegen die Startseite gehalten, nicht von ihr übernommen.
const FACH = { Mathematik: 1, Physik: 2, NaWi: 3, MINT: 4 };
const code = (kennzahl, datum = new Date()) => String(((datum.getFullYear() + kennzahl) * (datum.getMonth() + 1)) % 10000).padStart(4, "0");

(async () => {
  // ---- Quelltext der Startseite ----
  const roh = fs.readFileSync(path.join(WURZEL, "index.html"), "utf8");
  const bereiche = [...roh.matchAll(/\{ key: "([^"]+)", label: "([^"]+)", fach: (\d+)(?:, klasse: (\d+))?(?:, bundle: \[([^\]]*)\])? \}/g)].map((m) => ({
    key: m[1], label: m[2], fach: Number(m[3]), klasse: m[4] ? Number(m[4]) : null,
    bundle: m[5] ? [...m[5].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [m[1]],
  }));
  const alles = Number((roh.match(/var ALLES_NUMMER = (\d+);/) || [])[1]);
  pruefe(bereiche.length >= 12, `Startseite: nur ${bereiche.length} Bereiche mit Fach und Klasse gefunden`);
  pruefe(alles === 15, `Startseite: Sonderzahl für alle Bereiche ist ${alles}, nicht 15`);
  for (const b of bereiche) {
    b.kennzahl = b.klasse ? b.klasse * b.fach : b.fach;
    const fachName = Object.keys(FACH).find((n) => b.label.startsWith(n) || (b.fach === FACH[n] && b.klasse === null && b.label === n));
    if (b.klasse === null && b.fach > 0) pruefe(b.label === Object.keys(FACH).find((n) => FACH[n] === b.fach), `Startseite: „${b.label}“ hat die Fachnummer ${b.fach}`);
    if (b.klasse !== null && fachName) pruefe(FACH[fachName] === b.fach, `Startseite: „${b.label}“ hat die Fachnummer ${b.fach}, ${fachName} ist ${FACH[fachName]}`);
  }
  const kennzahlen = bereiche.map((b) => b.kennzahl).concat([alles]);
  const doppelt = kennzahlen.filter((k, i) => kennzahlen.indexOf(k) !== i);
  pruefe(doppelt.length === 0, `Startseite: die Kennzahl ${doppelt.join(", ")} ist doppelt vergeben — zwei Bereiche hätten jeden Monat denselben Code`);
  const spanne = Math.max(...kennzahlen) - Math.min(...kennzahlen);
  pruefe(spanne * 12 < 10000, `Startseite: Kennzahlen liegen ${spanne} auseinander — die Kürzung auf vier Ziffern könnte zwei Bereiche zusammenfallen lassen`);
  const pk7 = bereiche.find((b) => b.key === "physik-klasse-7");
  pruefe(!!pk7 && pk7.fach === FACH.Physik && pk7.klasse === 7 && pk7.kennzahl === 14, "Startseite: der Bereich Physik Klasse 7 fehlt oder rechnet nicht mit 7 × 2");
  const pk8 = bereiche.find((b) => b.key === "physik-klasse-8");
  pruefe(!!pk8 && pk8.fach === FACH.Physik && pk8.klasse === 8 && pk8.kennzahl === 16, "Startseite: der Bereich Physik Klasse 8 fehlt oder rechnet nicht mit 8 × 2");
  const pk9 = bereiche.find((b) => b.key === "physik-klasse-9");
  pruefe(!!pk9 && pk9.fach === FACH.Physik && pk9.klasse === 9 && pk9.kennzahl === 18, "Startseite: der Bereich Physik Klasse 9 fehlt oder rechnet nicht mit 9 × 2");
  const pk10 = bereiche.find((b) => b.key === "physik-klasse-10");
  pruefe(!!pk10 && pk10.fach === FACH.Physik && pk10.klasse === 10 && pk10.kennzahl === 20, "Startseite: der Bereich Physik Klasse 10 fehlt oder rechnet nicht mit 10 × 2");
  const mk8 = bereiche.find((b) => b.key === "klasse-8");
  pruefe(!!mk8 && mk8.fach === FACH.Mathematik && mk8.klasse === 8, "Startseite: Mathematik Klasse 8 rechnet nicht mit 8 × 1");
  // Das Beispiel aus CLAUDE.md.
  pruefe(code(8 * 2, new Date(2026, 10, 15)) === "2462" && (2026 + 8 * 2) * 11 === 22462, "Beispiel: Physik Klasse 8 im November 2026 ergibt nicht 2462");
  const handbuch = fs.readFileSync(path.join(WURZEL, "CLAUDE.md"), "utf8");
  pruefe(handbuch.includes("(Jahr + Klasse × Fach) × Monat") && handbuch.includes("(2026 + 8 × 2) × 11"), "CLAUDE.md: die Formel für die Zugangscodes fehlt");

  // ---- Browser ----
  const browser = await starteBrowser();
  const page = await neueSeite(browser, {});
  async function gibEin(wert) {
    await oeffne(page, "/index.html");
    await page.evaluate(() => localStorage.removeItem("uplant-access"));
    await oeffne(page, "/index.html");
    await page.fill("#access-code", wert);
    await page.click('#access-form button[type="submit"]');
    return page.evaluate(() => ({ liste: JSON.parse(localStorage.getItem("uplant-access") || "[]"), fehler: !document.getElementById("access-error").hidden }));
  }
  async function sichtbar(seite) {
    await oeffne(page, seite);
    return page.evaluate(() => [...document.querySelectorAll(".menu-card")].filter((k) => !k.hidden).map((k) => k.getAttribute("href")));
  }
  const gleich = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

  // Jeder Code schaltet genau seine Bereiche frei.
  for (const b of bereiche) {
    const r = await gibEin(code(b.kennzahl));
    pruefe(!r.fehler && gleich(r.liste, b.bundle), `${b.label}: Code ${code(b.kennzahl)} schaltet ${r.liste.join(", ") || "nichts"} frei statt ${b.bundle.join(", ")}`);
  }
  const r15 = await gibEin(code(alles));
  pruefe(bereiche.every((b) => r15.liste.includes(b.key)) && r15.liste.includes("lehrkraft"), "Code 15: schaltet nicht alle Bereiche und die Hinweise für Lehrkräfte frei");

  // Physik Klasse 7 (7 × 2): der ganze Weg bis zu den Themen, keine andere Klasse.
  await gibEin(code(7 * FACH.Physik));
  pruefe(gleich(await sichtbar("/index.html"), ["physik/index.html"]), "Physik Klasse 7: auf der Startseite ist nicht genau die Physik-Karte zu sehen");
  pruefe(gleich(await sichtbar("/physik/index.html"), ["klasse-7/index.html"]), "Physik Klasse 7: unter Physik ist nicht genau die Karte „Klasse 7“ zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-7/index.html"), ["akustische-phaenomene/index.html", "optische-phaenomene/index.html"]), "Physik Klasse 7: die Karten „Akustische Phänomene“ und „Optische Phänomene“ sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-7/akustische-phaenomene/index.html"), ["schallentstehung.html", "schallausbreitung.html", "schallwahrnehmung.html"]), "Physik Klasse 7: die drei Themen der Akustik sind nicht alle zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-7/optische-phaenomene/index.html"), ["lichtausbreitung.html", "linsen.html", "farben.html"]), "Physik Klasse 7: die drei Themen der Optik sind nicht alle zu sehen");
  for (const k of [8, 9, 10]) pruefe((await sichtbar(`/physik/klasse-${k}/index.html`)).length === 0, `Physik Klasse 7: Klasse ${k} ist mit freigeschaltet`);
  pruefe((await sichtbar("/mathematik/index.html")).length === 0, "Physik Klasse 7: Mathematik ist mit freigeschaltet");

  // Physik Klasse 8: der ganze Weg bis zu den Themen ist sichtbar, Mathematik nicht.
  await gibEin(code(8 * FACH.Physik));
  pruefe(gleich(await sichtbar("/index.html"), ["physik/index.html"]), "Physik Klasse 8: auf der Startseite ist nicht genau die Physik-Karte zu sehen");
  pruefe(gleich(await sichtbar("/physik/index.html"), ["klasse-8/index.html"]), "Physik Klasse 8: unter Physik ist nicht genau die Karte „Klasse 8“ zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-8/index.html"), ["thermische-ausdehnung/index.html", "dynamische-prozesse/index.html"]), "Physik Klasse 8: die Karten „Thermische Ausdehnung“ und „Dynamische Prozesse“ sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-8/thermische-ausdehnung/index.html"), ["laengenausdehnung.html", "gasgesetze.html", "aggregatzustaende.html"]), "Physik Klasse 8: die drei Themen der Thermischen Ausdehnung sind nicht alle zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-8/dynamische-prozesse/index.html"), ["koerper-in-bewegung.html", "kraefte.html", "kraftwandler.html"]), "Physik Klasse 8: die drei Themen der Dynamischen Prozesse sind nicht alle zu sehen");
  // Eine Karte der Klasse 9 mit dem Bereich „physik“ statt „physik-klasse-9“ wäre hier zu sehen: Jeder Klassen-Code schaltet das Fach mit frei.
  for (const seite of ["/physik/klasse-7/index.html", "/physik/klasse-7/akustische-phaenomene/index.html", "/physik/klasse-7/optische-phaenomene/index.html", "/physik/klasse-9/index.html", "/physik/klasse-9/atombau-und-strahlung/index.html", "/physik/klasse-9/spannung-und-induktion/index.html", "/physik/klasse-9/kosmos-und-forschung/index.html", "/physik/klasse-10/index.html", "/physik/klasse-10/waermetransporte/index.html", "/physik/klasse-10/stromkreis/index.html", "/physik/klasse-10/energiebilanzen/index.html", "/physik/klasse-10/sensoren/index.html", "/physik/klasse-10/praxis-und-forschung/index.html"])
    pruefe((await sichtbar(seite)).length === 0, `Physik Klasse 8: auf ${seite} ist eine Karte einer anderen Klasse mit freigeschaltet`);
  pruefe((await sichtbar("/mathematik/index.html")).length === 0, "Physik Klasse 8: Mathematik ist mit freigeschaltet");

  // Physik Klasse 9 (9 × 2): der ganze Weg bis zu den Themen, Klasse 8 nicht.
  await gibEin(code(9 * FACH.Physik));
  pruefe(gleich(await sichtbar("/index.html"), ["physik/index.html"]), "Physik Klasse 9: auf der Startseite ist nicht genau die Physik-Karte zu sehen");
  pruefe(gleich(await sichtbar("/physik/index.html"), ["klasse-9/index.html"]), "Physik Klasse 9: unter Physik ist nicht genau die Karte „Klasse 9“ zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-9/index.html"), ["atombau-und-strahlung/index.html", "spannung-und-induktion/index.html", "kosmos-und-forschung/index.html"]), "Physik Klasse 9: die drei Einheiten (Atombau, Induktion, Kosmos) sind nicht genau die sichtbaren Karten");
  pruefe(gleich(await sichtbar("/physik/klasse-9/atombau-und-strahlung/index.html"), ["atome-und-strahlung.html", "kernenergie.html"]), "Physik Klasse 9: die zwei Themen von Atombau und ionisierende Strahlung sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-9/spannung-und-induktion/index.html"), ["elektrostatik.html", "induktion.html", "energie.html"]), "Physik Klasse 9: die drei Themen von Spannung und Induktion sind nicht alle zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-9/kosmos-und-forschung/index.html"), ["erde.html", "universum.html"]), "Physik Klasse 9: die zwei Themen von Kosmos und Forschung sind nicht beide zu sehen");
  pruefe((await sichtbar("/physik/klasse-8/index.html")).length === 0 && (await sichtbar("/mathematik/index.html")).length === 0, "Physik Klasse 9: Klasse 8 oder Mathematik ist mit freigeschaltet");

  // Physik Klasse 10 (10 × 2): der ganze Weg bis zu den Themen, Klasse 8 und 9 und Mathematik Klasse 10 nicht.
  await gibEin(code(10 * FACH.Physik));
  pruefe(gleich(await sichtbar("/index.html"), ["physik/index.html"]), "Physik Klasse 10: auf der Startseite ist nicht genau die Physik-Karte zu sehen");
  pruefe(gleich(await sichtbar("/physik/index.html"), ["klasse-10/index.html"]), "Physik Klasse 10: unter Physik ist nicht genau die Karte „Klasse 10“ zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-10/index.html"), ["waermetransporte/index.html", "stromkreis/index.html", "energiebilanzen/index.html", "sensoren/index.html", "praxis-und-forschung/index.html"]), "Physik Klasse 10: die Einheiten (Wärmetransporte, Stromkreis, Energiebilanzen, Sensoren, Praxis und Forschung) sind nicht genau die sichtbaren Karten");
  pruefe(gleich(await sichtbar("/physik/klasse-10/waermetransporte/index.html"), ["energietransport.html", "energieumwandlungen.html"]), "Physik Klasse 10: die zwei Themen der Wärmetransporte sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-10/stromkreis/index.html"), ["groessen.html", "schaltungen.html"]), "Physik Klasse 10: die zwei Themen des Stromkreises sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-10/energiebilanzen/index.html"), ["energieformen.html", "effizienz.html"]), "Physik Klasse 10: die zwei Themen der Energiebilanzen sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-10/sensoren/index.html"), ["sinne.html", "anwendungen.html"]), "Physik Klasse 10: die zwei Themen der Sensoren sind nicht beide zu sehen");
  pruefe(gleich(await sichtbar("/physik/klasse-10/praxis-und-forschung/index.html"), ["grundlagen.html", "experimentieren.html"]), "Physik Klasse 10: die zwei Themen von Praxis und Forschung sind nicht beide zu sehen");
  pruefe((await sichtbar("/physik/klasse-8/index.html")).length === 0 && (await sichtbar("/physik/klasse-9/index.html")).length === 0 && (await sichtbar("/mathematik/index.html")).length === 0, "Physik Klasse 10: eine andere Klasse oder Mathematik ist mit freigeschaltet");

  // Mathematik Klasse 8 (8 × 1) zeigt keine Physik.
  await gibEin(code(8 * FACH.Mathematik));
  pruefe((await sichtbar("/physik/index.html")).length === 0 && (await sichtbar("/physik/klasse-8/thermische-ausdehnung/index.html")).length === 0 && (await sichtbar("/physik/klasse-8/dynamische-prozesse/index.html")).length === 0, "Mathematik Klasse 8: Physik ist mit freigeschaltet");
  pruefe((await sichtbar("/mathematik/index.html")).includes("klasse-8/index.html"), "Mathematik Klasse 8: die Karte „Klasse 8“ unter Mathematik bleibt verborgen");

  // Das ganze Fach Physik schaltet auch Physik Klasse 8 frei.
  await gibEin(code(FACH.Physik));
  pruefe((await sichtbar("/physik/klasse-8/thermische-ausdehnung/index.html")).length === 3 && (await sichtbar("/physik/klasse-8/dynamische-prozesse/index.html")).length === 3, "Physik: der Fach-Code zeigt die Themen der Klasse 8 nicht");
  pruefe((await sichtbar("/physik/klasse-7/akustische-phaenomene/index.html")).length === 3 && (await sichtbar("/physik/klasse-7/optische-phaenomene/index.html")).length === 3, "Physik: der Fach-Code zeigt die Themen der Klasse 7 nicht");
  pruefe((await sichtbar("/physik/klasse-9/atombau-und-strahlung/index.html")).length === 2 && (await sichtbar("/physik/klasse-9/spannung-und-induktion/index.html")).length === 3 && (await sichtbar("/physik/klasse-9/kosmos-und-forschung/index.html")).length === 2, "Physik: der Fach-Code zeigt die Themen der Klasse 9 nicht");
  pruefe((await sichtbar("/physik/klasse-10/waermetransporte/index.html")).length === 2 && (await sichtbar("/physik/klasse-10/stromkreis/index.html")).length === 2 && (await sichtbar("/physik/klasse-10/energiebilanzen/index.html")).length === 2 && (await sichtbar("/physik/klasse-10/sensoren/index.html")).length === 2 && (await sichtbar("/physik/klasse-10/praxis-und-forschung/index.html")).length === 2, "Physik: der Fach-Code zeigt die Themen der Klasse 10 nicht");

  for (const s of page.stoerungen) pruefe(false, s);
  await browser.close();
  bericht.abschluss();
})();
