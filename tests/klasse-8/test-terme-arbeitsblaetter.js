// Fachliche Prüfung der Arbeitsblätter zur Lernkontrolle der fünf Termseiten (mathematik/klasse-8/terme,
// gebaut von tools/arbeitsblatt/tm-arbeitsblaetter.py, siehe tools/arbeitsblatt/README.md).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und dann von außen geprüft —
// mit einem anderen Rechenverfahren als dem des Skripts (tests/lib/polynom.js statt Pythons eval):
//
//   verweise   Die Hinweise für Lehrkräfte jeder Seite bieten Arbeitsblatt und Lösungsblatt an; die Dateien
//              sind PDFs, und mit dem Code für alle Bereiche erscheinen die Verweise auf der Seite.
//   pdf        Jedes PDF: genau eine Seite, DIN A4 hoch; die Kopfzeile ist schmal und klein und nennt Thema und
//              Titel der Seite sowie (auf dem Arbeitsblatt) einen Platz für das Datum. Das PDF ist aktuell: Es
//              enthält genau die Wörter des neu erzeugten Blatts.
//   layout     Im Druckmodus nachgemessen: Nichts wird abgeschnitten, nichts ragt seitlich hinaus, das
//              Arbeitsblatt ist bis zum unteren Rand genutzt, jedes Kästchenfeld ist mindestens 10 mm hoch.
//   abdeckung  Jeder Erarbeitungsabschnitt der Seite hat eine Aufgabe; Aufgabe k gehört zu Abschnitt k;
//              Lösungsblatt und Arbeitsblatt haben dieselben Aufgaben.
//   loesungen  Jede Gleichung des Lösungsblatts stimmt, jedes Fehlerbeispiel ist wirklich falsch und wird im
//              Lösungsblatt verbessert; Tabellenwerte, Gegenbeispiele und „gleichartig“ stimmen.
//   figuren    Hölzchen, Kacheln, Zeilenrechtecke, Flächenmodelle, Rechenbaum und das Streifenbild der zweiten
//              binomischen Formel werden aus dem SVG zurückgelesen und nachgerechnet.
//   diagnose   Jede Auswertungszeile, die einen Achtung-Kasten nennt, nennt einen, den der Abschnitt hat.
//   vorgriff   Kein Blatt benutzt Stoff späterer Termseiten (dieselben Regeln wie die Prüfungen der Seiten).
//
// Teile einzeln: UPLANT_NUR=pdf,figuren …

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");
const { gleichwertig, wert } = require("../lib/polynom");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const TERME = path.join(WURZEL, "mathematik/klasse-8/terme");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["terme-aufstellen", "terme-vereinfachen", "ausmultiplizieren-ausklammern", "klammern-multiplizieren", "binomische-formeln"];
// Kein Vorgriff — dieselben Muster wie in den Prüfungen der Seiten (test-terme-vereinfachen.js, test-ausmultiplizieren-ausklammern.js).
const FAKTOR_VOR_KLAMMER = /(?:^|[^a-zäöüß])[\da-z)]\s*(?:·\s*)?\((?=[^()]*[+−-])/;
const SUMME_MAL_SUMME = /\([^()]*\S\s[+−]\s[^()]*\)\s*(?:·\s*)?\([^()]*\S\s[+−]\s[^()]*\)/;
const VORGRIFF = [
  (t) => (/ausmultipl|ausklammer|zusammenfass|Distributiv|binomisch/i.test(t) ? "Umformen (Thema 2 und später)" : null),
  (t) => (/ausmultipl|ausklammer|Distributiv|binomisch/i.test(t) ? "Thema 3 oder später" : FAKTOR_VOR_KLAMMER.test(t) ? `Faktor vor einer Klammer („${t.match(FAKTOR_VOR_KLAMMER)[0]}“)` : null),
  (t) => (/binomisch/i.test(t) ? "binomische Formeln" : SUMME_MAL_SUMME.test(t) ? `Summe mal Summe („${t.match(SUMME_MAL_SUMME)[0]}“)` : null),
  (t) => (/binomisch|a² ?\+ ?2ab|\(a \+ b\)²/i.test(t) ? "binomische Formeln" : null),
  () => null,
];

const variablen = (...texte) => [...new Set(texte.join(" ").match(/[a-z]/g) || [])];
const gw = (a, b) => gleichwertig(a, b, variablen(a, b));
const zahlAus = (s) => Number(String(s).replace(/−/g, "-").trim());
// Zeichenbestand ohne Leerraum und Trennstrich: pdftotext liest SVG-Beschriftungen ohne Leerzeichen („n=1“) und
// fügt am Zeilenende getrennte Wörter zusammen; die Reihenfolge folgt dem Satzspiegel, nicht dem Quelltext.
// Eine geänderte Zahl oder ein fehlendes Wort ändert den Bestand trotzdem.
const zeichen = (s) => [...s.replace(/[\s\u00a0-]/g, "")].sort().join("");

(async () => {
  // ---- Blätter neu erzeugen ----
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-ab-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/tm-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: tm-arbeitsblaetter.py bricht ab — ${(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "tm-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
  pruefe(liste.length === 2 * SEITEN.length, `Skript: ${liste.length} Blätter statt ${2 * SEITEN.length}`);

  const browser = await starteBrowser();
  const page = await neueSeite(browser, { breite: 794, hoehe: 1123 });

  for (let k = 0; k < SEITEN.length && ok; k++) {
    const seite = SEITEN[k];
    const nr = k + 1;
    const wo = `Blatt ${nr} (${seite})`;
    const seiteHtml = fs.readFileSync(path.join(TERME, `${seite}.html`), "utf8");
    const titel = (seiteHtml.match(/<h1>([^<]+)<\/h1>/) || [])[1];
    const abschnitte = [...seiteHtml.matchAll(/<section class="card" id="(sec-[^"]+)">([\s\S]*?)<\/section>/g)].map((m) => ({ id: m[1], html: m[2] }));
    const erarbeitung = abschnitte.slice(0, abschnitte.findIndex((a) => a.id === "sec-vernetzung"));
    const blaetter = { a: liste.find(([h]) => h === `arbeitsblatt-tm${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-tm${nr}-loesung.html`) };
    pruefe(!!blaetter.a && !!blaetter.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!blaetter.a || !blaetter.l) continue;
    pruefe(blaetter.a[1] === `mathematik/klasse-8/terme/${seite}-arbeitsblatt.pdf` && blaetter.l[1] === `mathematik/klasse-8/terme/${seite}-arbeitsblatt-loesung.pdf`, `${wo}: falsches Ziel ${blaetter.a[1]}`);

    // Beide Blätter im Druckmodus laden und auslesen.
    const lies = async (datei, natuerlich) => {
      await page.emulateMedia({ media: "print" });
      await page.goto("file://" + path.join(aus, datei), { waitUntil: "networkidle" });
      if (natuerlich) await page.addStyleTag({ content: ".feld, .aufgabe.waechst { flex-grow: 0 !important; }" });
      return page.evaluate(() => {
        const blatt = document.querySelector(".blatt");
        const st = getComputedStyle(blatt);
        const r = blatt.getBoundingClientRect();
        const innen = { oben: r.top + parseFloat(st.paddingTop), unten: r.bottom - parseFloat(st.paddingBottom), rechts: r.right - parseFloat(st.paddingRight) };
        const letztes = blatt.lastElementChild.getBoundingClientRect().bottom;
        const kopf = blatt.querySelector(".kopf");
        const aufgaben = [...blatt.querySelectorAll(".aufgabe")].map((a) => ({
          nr: a.dataset.nr, abschnitt: a.dataset.abschnitt.split(" "), text: a.innerText.replace(/\s+/g, " "),
          gl: [...a.querySelectorAll("[data-gl]")].map((e) => e.dataset.gl),
          falsch: [...a.querySelectorAll("[data-falsch]")].map((e) => e.dataset.falsch),
          diag: [...a.querySelectorAll(".diag")].map((e) => e.innerText.replace(/\s+/g, " ")),
        }));
        const rects = (svg) => [...svg.querySelectorAll("rect")].map((x) => ({ x: +x.getAttribute("x"), y: +x.getAttribute("y"), w: +x.getAttribute("width"), h: +x.getAttribute("height"), stroke: x.getAttribute("stroke"), dash: x.hasAttribute("stroke-dasharray") }));
        const figuren = [...blatt.querySelectorAll(".aufgabe")].map((a) => [...a.querySelectorAll("svg")].map((svg) => ({
          haeuser: [...svg.querySelectorAll("g[data-n]")].map((g) => ({ n: +g.dataset.n, hoelzer: [...g.querySelectorAll("g[data-holz] line")].map((l) => Math.hypot(l.x2.baseVal.value - l.x1.baseVal.value, l.y2.baseVal.value - l.y1.baseVal.value)) })),
          kacheln: [...svg.querySelectorAll("g[data-sorte]")].map((g) => ({ sorte: g.dataset.sorte, vz: +g.dataset.vz, zeile: g.dataset.zeile, w: +g.querySelector("rect").getAttribute("width"), h: +g.querySelector("rect").getAttribute("height") })),
          xy: svg.querySelectorAll('[data-kachel="xy"]').length,
          oben: [...svg.querySelectorAll('[data-seite="oben"]')].map((g) => g.dataset.stueck),
          links: [...svg.querySelectorAll('[data-seite="links"]')].map((g) => g.dataset.stueck),
          teile: [...svg.querySelectorAll("[data-teil]")].map((g) => g.dataset.teil),
          trenner: [...svg.querySelectorAll("line[stroke-dasharray]")].map((l) => ({ x1: l.x1.baseVal.value, y1: l.y1.baseVal.value, x2: l.x2.baseVal.value, y2: l.y2.baseVal.value })),
          knoten: [...svg.querySelectorAll("[data-knoten]")].map((g) => ({ name: g.dataset.knoten, wert: +g.dataset.wert })),
          rects: rects(svg),
        })));
        const zellen = [...blatt.querySelectorAll("[data-term]")].map((e) => ({ term: e.dataset.term, x: e.dataset.x, n: e.dataset.n, text: e.innerText.trim() }));
        const gegen = [...blatt.querySelectorAll("[data-paar]")].map((e) => ({ paar: e.dataset.paar, text: e.innerText.replace(/\s+/g, " "), x: (e.querySelector("[data-gegen]") || {}).dataset?.gegen, werte: (e.querySelector("[data-gegen]") || {}).innerText }));
        const gleichartig = [...blatt.querySelectorAll("[data-gleichartig]")].map((e) => ({ urteil: e.dataset.gleichartig, davor: e.previousSibling ? e.parentNode.innerText : "" }));
        const kachelterm = (blatt.querySelector("[data-kachelterm]") || {}).dataset?.kachelterm || null;
        const zuBreit = [...blatt.querySelectorAll("table, figure, .teile, .neben, .f")].filter((e) => e.getBoundingClientRect().right > innen.rechts + 0.5).map((e) => e.textContent.trim().slice(0, 40));
        const felder = [...blatt.querySelectorAll(".feld")].map((f) => f.getBoundingClientRect().height);
        return {
          text: blatt.innerText, innen, letztes, zuBreit, felder,
          blattHoehe: r.height, kopfHoehe: kopf.getBoundingClientRect().height,
          kopfSchrift: parseFloat(getComputedStyle(kopf).fontSize), schrift: parseFloat(getComputedStyle(document.body).fontSize),
          kopfText: kopf.innerText.replace(/\s+/g, " ").trim(), aufgaben, figuren, zellen, gegen, gleichartig, kachelterm,
        };
      });
    };
    const A = await lies(blaetter.a[0], false);
    const L = await lies(blaetter.l[0], false);
    const An = await lies(blaetter.a[0], true);
    const Ln = await lies(blaetter.l[0], true);
    await page.emulateMedia({ media: "screen" });

    // ---------- verweise ----------
    if (teil("verweise")) {
      const frag = fs.readFileSync(path.join(TERME, `${seite}-lehrkraefte.html`), "utf8");
      const diagnose = (frag.split("<h3>Diagnose und Rückmeldung</h3>")[1] || "").split("<h3>")[0];
      for (const [art, datei] of [["Arbeitsblatt", `${seite}-arbeitsblatt.pdf`], ["Lösungsblatt", `${seite}-arbeitsblatt-loesung.pdf`]]) {
        pruefe(new RegExp(`<a href="${datei}" download>`).test(diagnose), `${wo}: „Diagnose und Rückmeldung“ bietet das ${art} (${datei}) nicht zum Herunterladen an`);
        const p = path.join(TERME, datei);
        pruefe(fs.existsSync(p) && fs.readFileSync(p).subarray(0, 5).toString("latin1") === "%PDF-", `${wo}: ${datei} fehlt oder ist kein PDF`);
      }
      // Im Browser, mit dem Code für alle Bereiche: Die Verweise erscheinen und liefern ein PDF.
      await oeffne(page, "/index.html");
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["mathematik", "klasse-8", "lehrkraft"])));
      await oeffne(page, `/mathematik/klasse-8/terme/${seite}.html`);
      await page.waitForFunction(() => document.querySelector("[data-lehrkraft]")?.getAttribute("data-geladen"), null, { timeout: 5000 }).catch(() => {});
      const ziele = await page.evaluate(() => [...document.querySelectorAll("[data-lehrkraft] a[download]")].map((a) => a.href));
      pruefe(ziele.length === 2, `${wo}: auf der Seite erscheinen ${ziele.length} Verweise auf Arbeitsblätter statt 2`);
      for (const z of ziele) {
        const antwort = await page.evaluate(async (u) => { const r = await fetch(u); return { ok: r.ok, typ: r.headers.get("content-type") }; }, z);
        pruefe(antwort.ok && /pdf/.test(antwort.typ || ""), `${wo}: ${z} liefert kein PDF (${antwort.typ})`);
      }
      await page.evaluate(() => localStorage.removeItem("uplant-access"));
      for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    }

    // ---------- pdf ----------
    if (teil("pdf")) {
      for (const [art, [, ziel], blatt] of [["Arbeitsblatt", blaetter.a, A], ["Lösungsblatt", blaetter.l, L]]) {
        const p = path.join(WURZEL, ziel);
        if (!fs.existsSync(p)) { pruefe(false, `${wo}: ${ziel} fehlt`); continue; }
        const info = execFileSync("pdfinfo", [p], { encoding: "utf8" });
        const seiten = Number((info.match(/Pages:\s+(\d+)/) || [])[1]);
        const [b, h] = ((info.match(/Page size:\s+([\d.]+) x ([\d.]+)/) || []).slice(1)).map(Number);
        pruefe(seiten === 1, `${wo}, ${art}: ${seiten} Seiten statt einer`);
        pruefe(Math.abs(b - 595.3) < 1.5 && Math.abs(h - 841.9) < 1.5, `${wo}, ${art}: Seitengröße ${b} × ${h} pt statt DIN A4 hoch`);
        // Aktuell: dieselben Wörter wie das neu erzeugte Blatt.
        const text = execFileSync("pdftotext", [p, "-"], { encoding: "utf8" });
        const zp = zeichen(text), zh = zeichen(blatt.text);
        const zaehle = (z) => [...z].reduce((m, c) => m.set(c, (m.get(c) || 0) + 1), new Map());
        const mp = zaehle(zp), mh = zaehle(zh);
        const unterschied = [...new Set([...mp.keys(), ...mh.keys()])].filter((c) => mp.get(c) !== mh.get(c)).map((c) => `„${c}“ ${mh.get(c) || 0}→${mp.get(c) || 0}`);
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js tm`);
        // Kopfzeile: schmal, klein, Thema und Titel der Seite, Datum.
        const bbox = execFileSync("pdftotext", ["-bbox", p, "-"], { encoding: "utf8" });
        const worte = [...bbox.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g)].map((m) => ({ y0: +m[2], y1: +m[4], w: m[5] }));
        const anker = worte.find((w) => w.w === (art === "Arbeitsblatt" ? "Datum:" : "Lösungen"));
        pruefe(!!anker, `${wo}, ${art}: kein ${art === "Arbeitsblatt" ? "Datumsfeld" : "Hinweis „Lösungen“"} in der Kopfzeile`);
        if (!anker) continue;
        const kopf = worte.filter((w) => Math.abs(w.y0 - anker.y0) < 1);
        // Vergleich: die Überschrift der ersten Aufgabe, die nächste Zeile unter der Kopfzeile.
        const unten = worte.filter((w) => w.y0 > anker.y1 + 1);
        const ersteZeile = unten.filter((w) => w.y0 < Math.min(...unten.map((u) => u.y0)) + 4);
        const median = Math.max(...ersteZeile.map((w) => w.y1 - w.y0));
        const kopfText = kopf.map((w) => w.w).join(" ").replace(/&amp;/g, "&");
        pruefe(kopfText.startsWith(`Terme · Thema ${nr} · ${titel}`), `${wo}, ${art}: Kopfzeile „${kopfText}“ nennt nicht „Terme · Thema ${nr} · ${titel}“`);
        pruefe(anker.y1 <= 34, `${wo}, ${art}: die Kopfzeile reicht bis ${anker.y1.toFixed(1)} pt — nicht schmal`);
        pruefe(kopf.every((w) => w.y1 - w.y0 < 0.85 * median), `${wo}, ${art}: die Kopfzeile ist nicht kleiner gesetzt als der Text`);
      }
    }

    // ---------- layout ----------
    if (teil("layout")) {
      const mm = 96 / 25.4;
      for (const [art, voll, nat] of [["Arbeitsblatt", A, An], ["Lösungsblatt", L, Ln]]) {
        pruefe(Math.abs(voll.blattHoehe - 297 * mm) < 1, `${wo}, ${art}: das Blatt ist ${(voll.blattHoehe / mm).toFixed(1)} mm hoch statt 297 mm`);
        pruefe(nat.letztes <= nat.innen.unten + 0.5, `${wo}, ${art}: der Inhalt ist ${((nat.letztes - nat.innen.unten) / mm).toFixed(1)} mm zu lang — der Druck schnitte ab`);
        pruefe(voll.zuBreit.length === 0, `${wo}, ${art}: ragt seitlich hinaus — ${voll.zuBreit.join(" | ")}`);
        pruefe(voll.kopfHoehe <= 5 * mm, `${wo}, ${art}: die Kopfzeile ist ${(voll.kopfHoehe / mm).toFixed(1)} mm hoch — nicht schmal`);
        pruefe(voll.kopfSchrift <= 0.85 * voll.schrift && voll.kopfSchrift <= 8 * 96 / 72, `${wo}, ${art}: Schrift der Kopfzeile ${voll.kopfSchrift.toFixed(1)} px — nicht klein`);
        pruefe(voll.schrift >= 9 * 96 / 72, `${wo}, ${art}: Grundschrift ${voll.schrift.toFixed(1)} px — kleiner als 9 pt`);
      }
      // Das Arbeitsblatt nutzt die Seite bis zum unteren Rand, und jedes Feld bietet Platz zum Schreiben.
      pruefe(Math.abs(A.letztes - A.innen.unten) < 1.5, `${wo}: unter der letzten Aufgabe bleiben ${((A.innen.unten - A.letztes) / mm).toFixed(1)} mm frei — der Platz der Seite ist nicht genutzt`);
      pruefe(A.felder.length >= 5 && A.felder.every((f) => f >= 10 * mm - 0.5), `${wo}: ein Kästchenfeld ist niedriger als 10 mm (${A.felder.map((f) => (f / mm).toFixed(1)).join(", ")} mm)`);
      pruefe(A.kopfText.includes("Datum:") && !/Name/.test(A.kopfText), `${wo}: Kopfzeile „${A.kopfText}“ — verlangt sind Thema und Datum`);
    }

    // ---------- abdeckung ----------
    if (teil("abdeckung")) {
      const ids = erarbeitung.map((a) => a.id);
      pruefe(ids.length === 4, `${wo}: die Seite hat ${ids.length} Erarbeitungsabschnitte statt 4`);
      const genannt = new Set(A.aufgaben.flatMap((a) => a.abschnitt));
      for (const id of ids) pruefe(genannt.has(id), `${wo}: Abschnitt ${id} hat keine Aufgabe auf dem Arbeitsblatt`);
      for (const id of genannt) pruefe(ids.includes(id), `${wo}: Aufgabe gehört zu „${id}“ — das ist kein Erarbeitungsabschnitt der Seite`);
      ids.forEach((id, i) => pruefe(A.aufgaben[i] && A.aufgaben[i].abschnitt[0] === id && A.aufgaben[i].nr === String(i + 1), `${wo}: Aufgabe ${i + 1} gehört nicht zu Abschnitt ${i + 1} (${id})`));
      pruefe(JSON.stringify(A.aufgaben.map((a) => [a.nr, a.abschnitt])) === JSON.stringify(L.aufgaben.map((a) => [a.nr, a.abschnitt])), `${wo}: Arbeits- und Lösungsblatt haben nicht dieselben Aufgaben`);
      // Vorgabe des Projektinhabers: kein „Ben“ in den Aufgaben (stattdessen z. B. Michael, Thomas, Johannes).
      pruefe(!/\bBen\b/.test(A.text + L.text), `${wo}: nennt den Namen „Ben“`);
      const fehler = A.aufgaben.find((a) => /Finde den Fehler/.test(a.text));
      // Mindestens drei Fehlerbeispiele sind Gleichungen (nachrechenbar); ein viertes darf ein Satz sein („heißt 2x − 5“).
      pruefe(!!fehler && fehler.falsch.length >= 3 && /d\)/.test(fehler.text), `${wo}: keine Aufgabe „Finde den Fehler“ mit vier Fehlerbeispielen`);
    }

    // ---------- loesungen ----------
    if (teil("loesungen")) {
      let n = 0;
      for (const a of L.aufgaben) {
        for (const g of a.gl) {
          const s = g.split(" = ");
          pruefe(s.length >= 2, `${wo}, Lösung ${a.nr}: „${g}“ ist keine Gleichung`);
          for (let i = 1; i < s.length; i++) pruefe(gw(s[0], s[i]), `${wo}, Lösung ${a.nr}: „${s[0]} = ${s[i]}“ stimmt nicht`);
          n++;
        }
      }
      pruefe(n >= 10, `${wo}: nur ${n} Gleichungen auf dem Lösungsblatt`);
      // Fehlerbeispiele: wirklich falsch, und das Lösungsblatt verbessert jedes (es nennt dieselbe linke Seite).
      for (const a of A.aufgaben) {
        const l = L.aufgaben.find((x) => x.nr === a.nr);
        for (const f of a.falsch) {
          const [links, rechts] = f.split(" = ");
          pruefe(!gw(links, rechts), `${wo}, Aufgabe ${a.nr}: das Fehlerbeispiel „${f}“ stimmt in Wahrheit`);
          pruefe(!!l && l.text.includes(links), `${wo}, Aufgabe ${a.nr}: das Lösungsblatt verbessert „${f}“ nicht`);
          const richtig = l ? l.gl.find((g) => g.startsWith(links + " = ")) : null;
          if (richtig) pruefe(!richtig.split(" = ").includes(rechts), `${wo}, Aufgabe ${a.nr}: die Verbesserung von „${f}“ wiederholt den Fehler`);
        }
      }
      // Tabellen: jeder eingetragene Wert.
      for (const z of L.zellen) {
        if (z.x === undefined && z.n === undefined) continue;
        const bel = z.x !== undefined ? { x: Number(z.x) } : { n: Number(z.n) };
        pruefe(Math.abs(wert(z.term, bel) - zahlAus(z.text)) < 1e-9, `${wo}: Tabelle ${z.term} bei ${JSON.stringify(bel)} zeigt ${z.text}, richtig ist ${wert(z.term, bel)}`);
      }
      // Gegenbeispiele und gleichwertige Paare.
      for (const g of L.gegen) {
        const [p, q] = g.paar.split("|");
        if (g.x === undefined) {
          pruefe(/gleichwertig/.test(g.text) && !/nicht gleichwertig/.test(g.text), `${wo}: „${p}“ und „${q}“ ohne Gegenbeispiel, aber nicht als gleichwertig ausgegeben`);
          pruefe(gw(p, q), `${wo}: „${p}“ und „${q}“ als gleichwertig ausgegeben — stimmt nicht`);
        } else {
          const x = Number(g.x), wp = wert(p, { x }), wq = wert(q, { x });
          pruefe(!gw(p, q) && wp !== wq, `${wo}: Gegenbeispiel x = ${x} für „${p}“ und „${q}“ trennt nicht`);
          pruefe(g.werte.replace(/−/g, "-") === `${wp} und ${wq}`, `${wo}: Gegenbeispiel x = ${x} zeigt „${g.werte}“ statt ${wp} und ${wq}`);
        }
      }
      // „gleichartig“: Der Quotient ist an jeder Stelle dieselbe Zahl.
      for (const davor of new Set(L.gleichartig.map((g) => g.davor))) {
        const m = davor.match(/([^\s:]+) und ([^\s:]+):\s*(ja|nein)/g) || [];
        pruefe(m.length === L.gleichartig.length, `${wo}: ${m.length} Urteile „gleichartig“ gelesen statt ${L.gleichartig.length}`);
        for (const s of m) {
          const [, p, q, u] = s.match(/([^\s:]+) und ([^\s:]+):\s*(ja|nein)/);
          const vs = variablen(p, q), f = (t, i) => wert(t, Object.fromEntries(vs.map((v, j) => [v, 1.3 + 0.7 * i + 0.4 * j])));
          const quotienten = [0, 1, 2].map((i) => f(p, i) / f(q, i));
          const ist = quotienten.every((v) => Math.abs(v - quotienten[0]) < 1e-9);
          pruefe(ist === (u === "ja"), `${wo}: „${p} und ${q}: ${u}“ — gleichartig ist ${ist ? "ja" : "nein"}`);
        }
      }
    }

    // ---------- figuren ----------
    if (teil("figuren")) {
      const alle = (blatt) => blatt.figuren.flat();
      // Hölzchen: je Haus gezählt, was der Term der Lösung sagt; alle Hölzchen gleich lang.
      for (const f of alle(A)) {
        for (const h of f.haeuser) {
          const term = (L.zellen.find((z) => z.n !== undefined) || {}).term;
          pruefe(!!term && h.hoelzer.length === wert(term, { n: h.n }), `${wo}: ${h.n} Häuser haben ${h.hoelzer.length} Hölzchen, der Term ${term} sagt ${term && wert(term, { n: h.n })}`);
          const l0 = h.hoelzer[0];
          pruefe(h.hoelzer.every((l) => Math.abs(l - l0) < 0.03 * l0), `${wo}: die Hölzchen bei ${h.n} Häusern sind nicht gleich lang`);
        }
      }
      // Kachelbild: die gezeichneten Kacheln zählen den Term der Lösung.
      const kachelFig = alle(A).find((f) => f.kacheln.length && f.kacheln.every((k) => k.zeile === undefined));
      if (nr === 2) {
        pruefe(!!kachelFig && !!L.kachelterm, `${wo}: Kachelbild oder Term dazu fehlt`);
        if (kachelFig && L.kachelterm) {
          const wertK = (s, x) => ({ "x²": x * x, x, 1: 1 })[s];
          for (const x of [2.6, -1.7, 0.45]) {
            const summe = kachelFig.kacheln.reduce((a, k) => a + k.vz * wertK(k.sorte, x), 0);
            pruefe(Math.abs(summe - wert(L.kachelterm, { x })) < 1e-9, `${wo}: Kachelbild ergibt bei x = ${x} ${summe}, der Term „${L.kachelterm}“ ${wert(L.kachelterm, { x })}`);
          }
          const masse = (s) => kachelFig.kacheln.filter((k) => k.sorte === s);
          const [q, st, e] = [masse("x²")[0], masse("x")[0], masse("1")[0]];
          pruefe(q && st && e && Math.abs(q.w - q.h) < 0.01 && Math.abs(st.h - q.w) < 0.01 && Math.abs(e.w - st.w) < 0.01 && Math.abs(e.w - e.h) < 0.01,
            `${wo}: die Kacheln passen nicht zueinander (x²-Quadrat, x-Streifen und Einer)`);
        }
      }
      // Zeilenrechtecke (Blatt 3): Zeilen · (Streifen · x + Einer) ist der Term der Lösung.
      if (nr === 3) {
        // Arbeitsblatt: das Rechteck zur ersten Gleichung der Lösung; Lösungsblatt: das Rechteck zur zweiten.
        for (const [blatt, soll] of [[A, L.aufgaben[0].gl[0].split(" = ")[0]], [L, L.aufgaben[0].gl[1].split(" = ")[0]]]) {
          const fig = blatt.figuren[0].find((x) => x.kacheln.length);
          if (!fig) { pruefe(false, `${wo}: Rechteck aus Kacheln fehlt`); continue; }
          const zeilen = [...new Set(fig.kacheln.map((k) => k.zeile))];
          const je = zeilen.map((z) => fig.kacheln.filter((k) => k.zeile === z));
          const s = je[0].filter((k) => k.sorte === "x").length, e = je[0].filter((k) => k.sorte === "1").length;
          pruefe(je.every((r) => r.filter((k) => k.sorte === "x").length === s && r.filter((k) => k.sorte === "1").length === e), `${wo}: die Zeilen des Rechtecks sind nicht gleich`);
          pruefe(gw(`${zeilen.length} · (${s}x + ${e})`, soll), `${wo}: das Rechteck zeigt ${zeilen.length} · (${s}x + ${e}), die Lösung rechnet mit ${soll}`);
        }
      }
      // Rechteck 2x · 3y (Lösung, Blatt 2).
      if (nr === 2) {
        const f = alle(L).find((x) => x.xy);
        const g = L.aufgaben[1].gl.find((x) => x.startsWith("2x · 3y"));
        pruefe(!!f && !!g && gw(`${f.xy}xy`, g.split(" = ")[0]), `${wo}: das Rechteck zu 2x · 3y hat ${f && f.xy} Kacheln xy`);
      }
      // Flächenmodelle (Blatt 4 und 5): Seiten, Teile, Verhältnisse.
      if (nr === 4 || nr === 5) {
        const fa = A.figuren[0].find((x) => x.oben.length), fl = L.figuren[0].find((x) => x.oben.length);
        pruefe(!!fa && !!fl, `${wo}: Flächenmodell fehlt`);
        if (fa && fl) {
          const o = `(${fa.oben.join(" + ")})`, l = `(${fa.links.join(" + ")})`;
          const produkt = o === l ? `${o}²` : `${o} · ${l}`;
          pruefe(A.aufgaben[0].text.includes(produkt), `${wo}: die Aufgabe nennt nicht das gezeichnete Produkt ${produkt}`);
          pruefe(fl.teile.length === fa.oben.length * fa.links.length, `${wo}: ${fl.teile.length} beschriftete Teile statt ${fa.oben.length * fa.links.length}`);
          pruefe(gw(fl.teile.join(" + "), `${o} · ${l}`), `${wo}: die Teile ${fl.teile.join(", ")} ergeben nicht ${o} · ${l}`);
          // Gezeichnete Längen: Die Zahlenstücke im Verhältnis ihrer Werte, x deutlich anders als jedes Zahlenstück.
          const rahmen = fa.rects.find((r) => !r.dash);
          const senk = fa.trenner.filter((t) => Math.abs(t.x1 - t.x2) < 0.01).map((t) => t.x1).sort((u, v) => u - v);
          const waag = fa.trenner.filter((t) => Math.abs(t.y1 - t.y2) < 0.01).map((t) => t.y1).sort((u, v) => u - v);
          const laengen = (g) => g.slice(1).map((v, i) => v - g[i]);
          const lo = laengen([rahmen.x, ...senk, rahmen.x + rahmen.w]), ll = laengen([rahmen.y, ...waag, rahmen.y + rahmen.h]);
          const stuecke = [...fa.oben.map((s, i) => [s, lo[i]]), ...fa.links.map((s, i) => [s, ll[i]])];
          const zahlen = stuecke.filter(([s]) => s !== "x"), xe = stuecke.filter(([s]) => s === "x");
          const je = zahlen.map(([s, len]) => len / Number(s));
          pruefe(je.every((v) => Math.abs(v - je[0]) < 0.02 * je[0]), `${wo}: die Zahlenstücke sind nicht im Verhältnis ihrer Werte gezeichnet (${stuecke.map(([s, v]) => `${s}: ${v.toFixed(1)}`).join(", ")})`);
          pruefe(xe.every(([, len]) => Math.abs(len - xe[0][1]) < 0.01) && zahlen.every(([, len]) => Math.abs(len - xe[0][1]) > 0.15 * xe[0][1]),
            `${wo}: x ist so lang gezeichnet wie ein Zahlenstück — das legt eine Zahl für x nahe`);
        }
      }
      // Rechenbaum (Lösung, Blatt 1): die Wurzel trägt den Termwert.
      if (nr === 1) {
        const f = alle(L).find((x) => x.knoten.length);
        const m = A.aufgaben[1].text.match(/Rechenbaum zu (.+?) und rechne ihn für x = (−?\d+)/);
        pruefe(!!f && !!m, `${wo}: Rechenbaum oder Aufgabe dazu fehlt`);
        if (f && m) {
          const wurzel = f.knoten.find((k) => k.name === "·");
          pruefe(!!wurzel && wurzel.wert === wert(m[1], { x: zahlAus(m[2]) }), `${wo}: der Rechenbaum endet bei ${wurzel && wurzel.wert}, ${m[1]} ergibt für x = ${m[2]} ${wert(m[1], { x: zahlAus(m[2]) })}`);
          const x = f.knoten.find((k) => k.name === "x");
          pruefe(!!x && x.wert === zahlAus(m[2]), `${wo}: im Rechenbaum steht x = ${x && x.wert}`);
        }
      }
      // Streifenbild der zweiten binomischen Formel (Blatt 5, Aufgabe 2).
      if (nr === 5) {
        const f = A.figuren[1][0];
        const r = f ? f.rects : [];
        const gross = r[0], innen = r[1], s1 = r[2], s2 = r[3], ecke = r[4];
        pruefe(r.length === 5, `${wo}: Streifenbild mit ${r.length} Rechtecken`);
        if (r.length === 5) {
          const b = ecke.w, a = gross.w;
          const nah = (u, v) => Math.abs(u - v) < 0.01;
          pruefe(nah(gross.w, gross.h) && nah(ecke.w, ecke.h) && nah(innen.w, a - b) && nah(innen.h, a - b), `${wo}: (a − b)² ist nicht das Quadrat mit der Seite a − b`);
          pruefe(nah(s1.w, b) && nah(s1.h, a) && nah(s2.w, a) && nah(s2.h, b), `${wo}: die Streifen sind nicht a lang und b breit`);
          pruefe(nah(ecke.x, s1.x) && nah(ecke.y, s2.y), `${wo}: das Eckquadrat liegt nicht dort, wo sich die Streifen überdecken`);
        }
      }
    }

    // ---------- diagnose ----------
    if (teil("diagnose")) {
      for (const a of L.aufgaben.slice(0, 4)) pruefe(a.diag.length === 1, `${wo}, Lösung ${a.nr}: keine Auswertungszeile`);
      for (const a of L.aufgaben) {
        for (const d of a.diag) {
          for (const m of d.matchAll(/Abschnitt (\d)(?:[^→]*?)?, Achtung-Kasten „([^“]+)“/g)) {
            const ab = erarbeitung[Number(m[1]) - 1];
            const labels = ab ? [...ab.html.matchAll(/class="achtung-box">\s*<span class="box-label">([^<]+)<\/span>/g)].map((x) => x[1]) : [];
            pruefe(labels.some((t) => t.includes(m[2])), `${wo}, Lösung ${a.nr}: „Abschnitt ${m[1]}, Achtung-Kasten „${m[2]}““ — der Abschnitt hat ${labels.length ? labels.join(", ") : "keinen Achtung-Kasten"}`);
          }
          for (const m of d.matchAll(/Abschnitt (\d)/g)) pruefe(Number(m[1]) >= 1 && Number(m[1]) <= erarbeitung.length, `${wo}, Lösung ${a.nr}: verweist auf Abschnitt ${m[1]}`);
        }
      }
    }

    // ---------- vorgriff ----------
    if (teil("vorgriff")) {
      const grund = VORGRIFF[k](A.text + "\n" + L.text);
      pruefe(!grund, `${wo}: greift vor — ${grund}`);
    }
  }

  for (const s of page.stoerungen) pruefe(false, s);
  await browser.close();
  fs.rmSync(aus, { recursive: true, force: true });
  bericht.abschluss();
})();
