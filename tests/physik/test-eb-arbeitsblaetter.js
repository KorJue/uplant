// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Energiebilanzen und Wirkungsgrade“ (Physik, Klasse 10;
// gebaut von tools/arbeitsblatt/eb-arbeitsblaetter.py nach demselben Bauplan wie die zu Gesetzmäßigkeiten im elektrischen Stromkreis).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-eb-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff);
// die Figuren sind die dieser Einheit: Bewegungsenergie über der Geschwindigkeit, drei Stellen auf einer Halfpipe mit ihren Energiekonten,
// Dreiecksfläche unter der Federgeraden, Energieflussdiagramm mit einem Kästchen je kWh, Leistung als Steigung, gemessene Wirkungsgrade
// am Flaschenzug, Kurven zweier Motoren und die Säulen einer Kette.
//
// Teile einzeln: UPLANT_NUR=werte,figuren …

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const EINHEIT = path.join(WURZEL, "physik/klasse-10/energiebilanzen");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["energieformen", "effizienz"];
const OHNE_AUFGABE = { energieformen: [], effizienz: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Thema 1 kennt weder Leistung noch Wirkungsgrad (nur „welcher Anteil kommt an?“); kein Blatt braucht Stoff der Oberstufe.
const SPAETER = {
  energieformen: /Wirkungsgrad|Leistung|Flaschenzug|η|Hochspannung|Watt\b|[Ee]xponential|[Ii]ntegral/,
  effizienz: /[Ee]xponential|[Ii]ntegral|Ableitung|Kosinus|Sinus|Gegenspannung/,
};
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { energieformen: [2, 1], effizienz: [2, 1] };
// Stoff der optionalen Abschnitte (Stabhochsprung; Energie von der Sonne) gehört nur in die optionalen Aufgaben.
const NUR_OPTIONAL = { energieformen: /Stabhoch|Schwerpunkt|Springer/, effizienz: /Biodiesel|Biomethan|Solarstrom|Hektar|\bha\b/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
const G = 9.81;
const HOEHE = { A: 4, B: 0, C: 2 };                                    // m; „figuren“ liest sie aus Abb. 2 zurück
const STRECKE = { A: [10, 3], B: [30, 3], C: [20, 1] };                // s, kJ; „figuren“ liest sie aus Abb. 1 zurück
const STUFEN = { Solarmodul: 20, Akku: 80, LED: 40 };                  // %; stehen in der Aufgabe
// Wirkungsgrad der Motoren in Abb. 3 als Produkt zweier Anteile: Strom, der hebt, und Spannung, die nicht in der Wicklung abfällt.
const MOTOR = { A: { U: 6, R: 2, I0: 0.1 }, B: { U: 24, R: 1, I0: 0.5 } };
const etaMotor = (n, F) => { const { U, R, I0 } = MOTOR[n], I = I0 + F / 10; return 100 * (1 - I0 / I) * (1 - (R * I) / U); };
// Schnittpunkt durch Halbieren: Bei kleiner Last ist A besser, bei großer B.
const schnitt = (() => { let u = 4, o = 25; for (let i = 0; i < 60; i++) { const m = (u + o) / 2; if (etaMotor("A", m) > etaMotor("B", m)) u = m; else o = m; } return u; })();
// Aus einer Energie die Geschwindigkeit: durch Halbieren gesucht statt mit der Wurzel gerechnet.
const tempo = (E, m) => { let u = 0, o = 1000; for (let i = 0; i < 80; i++) { const v = (u + o) / 2; if ((m * v * v) / 2 < E) u = v; else o = v; } return u; };
const FORMEL = {
  bewegung: (g) => (g.m * g.v * g.v) / 2000,
  hoehe: (g) => g.E / g.m / G,
  lage_stelle: (g) => g.m * G * HOEHE[g.stelle],
  bewegung_konto: (g) => g.m * G * (HOEHE.A - HOEHE[g.stelle]) - g.innen,
  tempo_konto: (g) => tempo(g.m * G * HOEHE.A - g.innen, g.m),
  umkehr: (g) => HOEHE.A - g.innen / (g.m * G),
  federkonstante: () => 10 / 0.2,
  spann: (g) => ((g.D * g.s) / 100 / 2) * (g.s / 100),
  abschuss: (g) => tempo((g.D * g.s * g.s) / 20000, g.g / 1000),
  speicher: (g) => g.E / g.e,
  elefant: (g) => (g.e * 3600000) / (g.m * G),
  rad: () => 4 + 2,
  anteil: () => 100 - (100 * (21 + 3)) / 30,
  laden: (g) => (100 * (4 + 2)) / g.prozent,
  dreieck: (g) => (g.F * g.s) / 2,
  sprung: (g) => ((g.v / G) * g.v) / 2,
  sprung_hoehe: (g) => ((g.v / G) * g.v) / 2 + g.start,
  steigung: (g) => (1000 * STRECKE[g.linie][1]) / STRECKE[g.linie][0],
  treppe: (g) => (g.m * G * g.h) / g.t,
  fahren: (g) => (g.F * g.kmh * 1000) / 3600,
  seilweg: (g) => g.n * g.h,
  seilarbeit: (g) => g.F * g.n * g.h,
  eta_zug: (g) => (100 * g.last) / g.n / g.F,
  genutzt: (g) => g.last * g.h,
  ideal: (g) => g.last / g.n,
  elektrisch: (g) => g.U * g.I * g.t,
  last_motor: (g) => g.m * G * g.h,
  eta_motor: (g) => (100 * g.m * G * g.h) / (g.U * g.I * g.t),
  kurve: (g) => etaMotor(g.motor, g.F),
  schnitt: () => schnitt,
  kette: (g) => Object.entries(STUFEN).reduce((a, [n, e]) => (a * (e + (n === g.stufe ? 10 : 0))) / 100, 100),
  leitungsstrom: (g) => (g.P * 1e6) / (g.U * 1e3),
  verlust: (g) => g.R * (g.P / g.U) ** 2,
  verlust_anteil: (g) => (100 * g.R * g.P) / g.U ** 2,
  energie_kj: (g) => (g.P * g.min * 60) / 1000,
  energie_kj_h: (g) => g.P * g.h * 3.6,
  wh: (g) => g.P * g.h,
  flaeche: (g) => (g.km * 10000) / g.ha,
};

// Auf dem Blatt ausdrücklich gerundet („≈“), obwohl der genaue Wert höchstens drei Nachkommastellen hat.
const GERUNDET = new Set(["treppe", "last_motor", "eta_motor"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  // Säulenbilder haben an der waagerechten Achse keine Zahlen: Dort zählt nur die Höhe.
  return { X: (px) => (a ? a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px) : NaN), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-eb-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/eb-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: eb-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "eb-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
  pruefe(liste.length === 2 * SEITEN.length, `Skript: ${liste.length} Blätter statt ${2 * SEITEN.length}`);

  const browser = await starteBrowser();
  const page = await neueSeite(browser, { breite: 794, hoehe: 1123 });

  const lies = async (datei, natuerlich) => {
    await page.emulateMedia({ media: "print" });
    await page.goto("file://" + path.join(aus, datei), { waitUntil: "networkidle" });
    if (natuerlich) await page.addStyleTag({ content: ".nachschlagen { margin-top: 0 !important; }" });
    return page.evaluate(() => {
      const zahl = (v) => Number(v);
      const seiten = [...document.querySelectorAll(".blatt")].map((blatt) => {
        const st = getComputedStyle(blatt);
        const r = blatt.getBoundingClientRect();
        const innen = { unten: r.bottom - parseFloat(st.paddingBottom), rechts: r.right - parseFloat(st.paddingRight) };
        const letztes = [...blatt.children].reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
        const zuBreit = [...blatt.querySelectorAll("table, figure, .neben, svg")].filter((e) => e.getBoundingClientRect().right > innen.rechts + 0.5).map((e) => (e.textContent || e.tagName).trim().slice(0, 40));
        return { innen, letztes, zuBreit, hoehe: r.height };
      });
      const achsen = (svg) => ({
        x: [...svg.querySelectorAll("line[data-wert-x]")].map((l) => ({ wert: zahl(l.dataset.wertX), px: zahl(l.getAttribute("x1")) })),
        y: [...svg.querySelectorAll("line[data-wert-y]")].map((l) => ({ wert: zahl(l.dataset.wertY), px: zahl(l.getAttribute("y1")) })),
      });
      const punkte = (s) => s.trim().split(/\s+/).map((p) => p.split(",").map(Number));
      const abb = Object.fromEntries([...document.querySelectorAll("svg[data-abb]")].map((svg) => [svg.dataset.abb, {
        achsen: achsen(svg),
        kurven: [...svg.querySelectorAll("polyline[data-kurve]")].map((p) => ({ art: p.dataset.kurve, klein: p.dataset.klein || null, punkte: punkte(p.getAttribute("points")) })),
        messpunkte: [...svg.querySelectorAll("circle[data-messpunkt]")].map((c) => [zahl(c.getAttribute("cx")), zahl(c.getAttribute("cy"))]),
        texte: [...svg.querySelectorAll("text")].map((t) => t.textContent),
        textXY: Object.fromEntries([...svg.querySelectorAll("text")].map((t) => [t.textContent, [zahl(t.getAttribute("x")), zahl(t.getAttribute("y"))]])),
        woerter: [...svg.querySelectorAll("text")].map((t) => ({ text: t.textContent, x: zahl(t.getAttribute("x")), y: zahl(t.getAttribute("y")) })),
        flaechen: [...svg.querySelectorAll("polygon[data-flaeche]")].map((p) => punkte(p.getAttribute("points"))),
        baender: Object.fromEntries([...svg.querySelectorAll("polygon[data-band]")].map((p) => [p.dataset.band, punkte(p.getAttribute("points"))])),
        rechtecke: [...svg.querySelectorAll("rect[data-band], rect[data-konto], rect[data-saeule]")].map((r) => ({ ...r.dataset, x: zahl(r.getAttribute("x")), y: zahl(r.getAttribute("y")), b: zahl(r.getAttribute("width")), h: zahl(r.getAttribute("height")) })),
        // Abstand der Punkte A, B, C von der gezeichneten Bahn: die Linie in kleinen Schritten abgelaufen.
        stellen: Object.fromEntries([...svg.querySelectorAll("circle[data-stelle]")].map((c) => {
          const x = zahl(c.getAttribute("cx")), y = zahl(c.getAttribute("cy")), bahn = svg.querySelector("path"), lang = bahn.getTotalLength();
          let ab = Infinity;
          for (let i = 0; i <= 1000; i++) { const p = bahn.getPointAtLength((lang * i) / 1000); ab = Math.min(ab, Math.hypot(p.x - x, p.y - y)); }
          return [c.dataset.stelle, { x, y, ab }];
        })),
        raster: [...svg.querySelectorAll("line")].filter((l) => l.getAttribute("y1") === l.getAttribute("y2")).map((l) => zahl(l.getAttribute("y1"))),
      }]));
      return {
        text: document.body.innerText,
        seiten,
        begriffe: JSON.parse((document.querySelector("[data-begriffe]") || { dataset: { begriffe: "[]" } }).dataset.begriffe),
        aufgaben: [...document.querySelectorAll(".aufgabe")].map((a) => {
          const marke = a.querySelector(":scope > h2 .optional-marke"), cs = getComputedStyle(a);
          return { nr: a.dataset.nr, abschnitt: a.dataset.abschnitt.split(" "), text: a.innerText.replace(/\s+/g, " "), roh: a.innerText,
            optional: a.classList.contains("optional"), marke: marke ? marke.textContent.trim() : "",
            gestrichelt: ["Top", "Right", "Bottom", "Left"].every((k) => cs[`border${k}Style`] === "dashed") };
        }),
        // Auf dem Lösungsblatt: der Text jedes Teils „Aufgabe k“ (bis zur nächsten Überschrift).
        loesungsteile: (() => {
          const teile = {};
          let nr = null;
          for (const e of document.querySelectorAll(".loesung > *")) {
            const m = e.tagName === "H2" && e.textContent.match(/^Aufgabe (\d+)/);
            if (m) { nr = m[1]; teile[nr] = ""; continue; }
            if (nr) teile[nr] += "\n" + e.innerText;
          }
          return teile;
        })(),
        luecken: [...document.querySelectorAll(".lueckentext")].map((l) => ({ n: zahl(l.dataset.luecken), gesehen: l.querySelectorAll(".luecke").length })),
        antworten: [...document.querySelectorAll(".antworten")].map((a) => JSON.parse(a.dataset.antworten)),
        werte: [...document.querySelectorAll(".w")].map((e) => {
          // Zu welcher Aufgabe gehört der Wert? Im Arbeitsblatt die umgebende Aufgabe, im Lösungsblatt die letzte Überschrift davor.
          let nr = e.closest(".aufgabe")?.dataset.nr || null;
          if (!nr) {
            const vorher = [...document.querySelectorAll(".loesung > h2")].filter((h) => h.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING);
            nr = vorher.length ? (vorher[vorher.length - 1].textContent.match(/\d+/) || [])[0] : null;
          }
          return { art: e.dataset.art, gegeben: JSON.parse(e.dataset.gegeben), zwischen: (e.dataset.zwischen || "").split(" ").filter(Boolean), wert: e.dataset.wert, anzeige: e.textContent.trim(), nr };
        }),
        links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
        // Ohne die Marke „optional“: Die steht für sich in optionalMarken.
        ueberschriften: [...document.querySelectorAll(".loesung h2")].map((h) => { const k = h.cloneNode(true); k.querySelectorAll(".optional-marke").forEach((m) => m.remove()); return k.textContent.trim(); }),
        optionalMarken: [...document.querySelectorAll(".loesung h2")].map((h) => (h.querySelector(".optional-marke") || { textContent: "" }).textContent.trim()),
        abb,
      };
    });
  };

  for (let k = 0; k < SEITEN.length && ok; k++) {
    const seite = SEITEN[k];
    const nr = k + 1;
    const wo = `Blatt ${nr} (${seite})`;
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-eb${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-eb${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-10/energiebilanzen/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-10/energiebilanzen/${seite}-arbeitsblatt-loesung.pdf` };
    pruefe(eintrag.a[1] === ziel.a && eintrag.l[1] === ziel.l, `${wo}: falsches Ziel ${eintrag.a[1]} / ${eintrag.l[1]}`);
    const seiteHtml = fs.readFileSync(path.join(EINHEIT, `${seite}.html`), "utf8");
    const abschnitte = [...seiteHtml.matchAll(/<section class="card[^"]*" id="(sec-[^"]+)">/g)].map((m) => m[1]);
    const optionale = [...seiteHtml.matchAll(/<section class="card optional-teil" id="(sec-[^"]+)">/g)].map((m) => m[1]);
    const erarbeitung = abschnitte.slice(0, abschnitte.indexOf("sec-vernetzung"));

    const A = await lies(eintrag.a[0], false);
    const L = await lies(eintrag.l[0], false);
    const An = await lies(eintrag.a[0], true);
    const Ln = await lies(eintrag.l[0], true);
    await page.emulateMedia({ media: "screen" });

    // ---------- verweise ----------
    if (teil("verweise")) {
      const frag = fs.readFileSync(path.join(EINHEIT, `${seite}-lehrkraefte.html`), "utf8");
      const diagnose = (frag.split("<h3>Diagnose und Rückmeldung</h3>")[1] || "").split("<h3>")[0];
      for (const [art, datei] of [["Arbeitsblatt", `${seite}-arbeitsblatt.pdf`], ["Lösungsblatt", `${seite}-arbeitsblatt-loesung.pdf`]]) {
        pruefe(new RegExp(`<a href="${datei}" download>`).test(diagnose), `${wo}: „Diagnose und Rückmeldung“ bietet das ${art} (${datei}) nicht zum Herunterladen an`);
        const p = path.join(EINHEIT, datei);
        pruefe(fs.existsSync(p) && fs.readFileSync(p).subarray(0, 5).toString("latin1") === "%PDF-", `${wo}: ${datei} fehlt oder ist kein PDF`);
      }
      await oeffne(page, "/index.html");
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["physik", "physik-klasse-10", "lehrkraft"])));
      await oeffne(page, `/physik/klasse-10/energiebilanzen/${seite}.html`);
      await page.waitForFunction(() => document.querySelector("[data-lehrkraft]")?.getAttribute("data-geladen"), null, { timeout: 5000 }).catch(() => {});
      const ziele = await page.evaluate(() => [...document.querySelectorAll("[data-lehrkraft] a[download]")].map((a) => a.href));
      pruefe(ziele.length === 2, `${wo}: auf der Seite erscheinen ${ziele.length} Verweise auf Arbeitsblätter statt 2`);
      for (const z of ziele) {
        const antwort = await page.evaluate(async (u) => { const r = await fetch(u); return { ok: r.ok, typ: r.headers.get("content-type") }; }, z);
        pruefe(antwort.ok && /pdf/.test(antwort.typ || ""), `${wo}: ${z} liefert kein PDF (${antwort.typ})`);
      }
      await page.evaluate(() => localStorage.removeItem("uplant-access"));
      for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
      page.stoerungen.length = 0;
    }

    // ---------- pdf ----------
    if (teil("pdf")) {
      for (const [art, z, blatt, seitenSoll] of [["Arbeitsblatt", ziel.a, A, UMFANG[seite][0]], ["Lösungsblatt", ziel.l, L, UMFANG[seite][1]]]) {
        const p = path.join(WURZEL, z);
        if (!fs.existsSync(p)) { pruefe(false, `${wo}: ${z} fehlt`); continue; }
        const info = execFileSync("pdfinfo", [p], { encoding: "utf8" });
        const seiten = Number((info.match(/Pages:\s+(\d+)/) || [])[1]);
        const [b, h] = (info.match(/Page size:\s+([\d.]+) x ([\d.]+)/) || []).slice(1).map(Number);
        pruefe(seiten === seitenSoll && blatt.seiten.length === seitenSoll, `${wo}, ${art}: ${seiten} Seiten im PDF, ${blatt.seiten.length} im Blatt — verlangt ${seitenSoll}`);
        pruefe(Math.abs(b - 595.3) < 1.5 && Math.abs(h - 841.9) < 1.5, `${wo}, ${art}: Seitengröße ${b} × ${h} pt statt DIN A4 hoch`);
        const text = execFileSync("pdftotext", [p, "-"], { encoding: "utf8" });
        const zp = zeichen(text), zh = zeichen(blatt.text);
        const zaehle = (s) => [...s].reduce((m, c) => m.set(c, (m.get(c) || 0) + 1), new Map());
        const mp = zaehle(zp), mh = zaehle(zh);
        const unterschied = [...new Set([...mp.keys(), ...mh.keys()])].filter((c) => mp.get(c) !== mh.get(c)).map((c) => `„${c}“ ${mh.get(c) || 0}→${mp.get(c) || 0}`);
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js eb`);
        // Jeder Verweis des Blatts ist im PDF anklickbar.
        const uris = new Set([...fs.readFileSync(p).toString("latin1").matchAll(/\/URI\s*\(([^)]*)\)/g)].map((m) => m[1]));
        for (const l of blatt.links.filter((x) => /^https?:/.test(x))) pruefe(uris.has(l), `${wo}, ${art}: der Verweis ${l} ist im PDF nicht anklickbar`);
      }
    }

    // ---------- layout ----------
    if (teil("layout")) {
      for (const [art, nat, voll] of [["Arbeitsblatt", An, A], ["Lösungsblatt", Ln, L]]) {
        nat.seiten.forEach((s, i) => {
          pruefe(s.letztes <= s.innen.unten + 0.5, `${wo}, ${art}, Seite ${i + 1}: der Inhalt ist ${((s.letztes - s.innen.unten) / 3.7795).toFixed(1)} mm zu lang — der Druck schnitte ab`);
          pruefe(Math.abs(s.hoehe - 1122.5) < 2, `${wo}, ${art}, Seite ${i + 1}: ${s.hoehe.toFixed(1)} px hoch statt einer A4-Seite`);
        });
        voll.seiten.forEach((s, i) => pruefe(s.zuBreit.length === 0, `${wo}, ${art}, Seite ${i + 1}: ragt seitlich hinaus — ${s.zuBreit.join(" | ")}`));
      }
    }

    // ---------- aufbau ----------
    if (teil("aufbau")) {
      pruefe(A.begriffe.length >= 10, `${wo}: nur ${A.begriffe.length} Fachbegriffe im Kasten`);
      pruefe(A.aufgaben.every((a, i) => Number(a.nr) === i + 1), `${wo}: die Aufgaben sind nicht 1, 2, 3 … nummeriert`);
      for (const a of A.aufgaben) for (const ab of a.abschnitt) pruefe(abschnitte.includes(ab), `${wo}, Aufgabe ${a.nr}: die Seite hat keinen Abschnitt ${ab}`);
      const abgedeckt = new Set(A.aufgaben.flatMap((a) => a.abschnitt));
      for (const ab of erarbeitung) {
        if (OHNE_AUFGABE[seite].includes(ab)) continue;
        pruefe(abgedeckt.has(ab), `${wo}: zum Abschnitt ${ab} gibt es keine Aufgabe`);
      }
      // Aufgabe k gehört zu keinem früheren Abschnitt als Aufgabe k − 1 (die Reihenfolge der Seite).
      const lage = (a) => Math.max(...a.abschnitt.map((x) => erarbeitung.indexOf(x)));
      for (let i = 1; i < A.aufgaben.length; i++) {
        pruefe(lage(A.aufgaben[i]) >= Math.min(...A.aufgaben[i - 1].abschnitt.map((x) => erarbeitung.indexOf(x))),
          `${wo}: Aufgabe ${i + 1} steht vor dem Abschnitt von Aufgabe ${i}`);
      }
      // Aufgabe k gehört zu Abschnitt k (Bauplan); nur „Finde den Fehler“ fasst mehrere zusammen. Optionale Aufgaben stehen
      // hinter allen Pflichtaufgaben — liegt ein optionaler Abschnitt mitten auf der Seite (Tschernobyl), folgen die
      // Pflichtaufgaben den Pflichtabschnitten und danach die optionalen Aufgaben den optionalen Abschnitten.
      const eigene = A.aufgaben.filter((a) => !/Finde den Fehler/.test(a.text));
      const folge = [...erarbeitung.filter((ab) => !optionale.includes(ab)), ...erarbeitung.filter((ab) => optionale.includes(ab))];
      pruefe(eigene.length === erarbeitung.length && eigene.every((a, i) => a.abschnitt.length === 1 && a.abschnitt[0] === folge[i]),
        `${wo}: die Aufgaben gehören nicht der Reihe nach zu den Abschnitten (${eigene.map((a) => a.abschnitt.join("+")).join(", ")})`);
      const soll = A.aufgaben.map((a) => `Aufgabe ${a.nr}`);
      pruefe(JSON.stringify(L.ueberschriften) === JSON.stringify(soll), `${wo}: Lösungsblatt hat ${L.ueberschriften.join(", ")} statt ${soll.join(", ")}`);
      pruefe(/^Lösungen – /.test(L.text.trim()), `${wo}: das Lösungsblatt ist nicht als „Lösungen“ überschrieben`);
      for (const l of [...A.links, ...L.links].filter((x) => /^https?:/.test(x))) pruefe(GEPRUEFTE_LINKS.has(l), `${wo}: ungeprüfter Verweis nach außen ${l}`);
      pruefe(/Nachschlagen/.test(A.text), `${wo}: der Kasten zum Nachschlagen fehlt`);
      // Jeder Achtung-Kasten eines Pflichtabschnitts kommt in „Finde den Fehler“ vor, mit dem Abschnitt zum Wiederholen.
      const finde = A.aufgaben.find((a) => /Finde den Fehler/.test(a.text)), loest = finde ? L.loesungsteile[finde.nr] || "" : "";
      erarbeitung.forEach((ab, i) => {
        const teilHtml = (seiteHtml.split(`id="${ab}">`)[1] || "").split("</section>")[0];
        if (!optionale.includes(ab) && /class="achtung-box"/.test(teilHtml)) pruefe(loest.includes(`(Abschnitt ${i + 1})`), `${wo}: „Finde den Fehler“ verweist nicht auf Abschnitt ${i + 1} mit seinem Achtung-Kasten`);
      });
    }

    // ---------- luecken ----------
    if (teil("luecken")) {
      pruefe(A.luecken.length === L.antworten.length, `${wo}: ${A.luecken.length} Lückentexte, aber ${L.antworten.length} Antwortlisten`);
      A.luecken.forEach((l, i) => {
        const antw = L.antworten[i] || [];
        pruefe(l.n === l.gesehen && l.n === antw.length, `${wo}, Lückentext ${i + 1}: ${l.gesehen} Lücken, ${antw.length} Antworten`);
        for (const w of antw) pruefe(A.begriffe.includes(w), `${wo}, Lückentext ${i + 1}: „${w}“ steht nicht bei den Fachbegriffen`);
      });
      for (const b of A.begriffe) pruefe(L.text.includes(b), `${wo}: der Fachbegriff „${b}“ wird in keiner Lösung gebraucht`);
    }

    // ---------- werte ----------
    if (teil("werte")) {
      const alle = [...A.werte.map((w) => ({ ...w, wo: "Arbeitsblatt" })), ...L.werte.map((w) => ({ ...w, wo: "Lösungsblatt" }))];
      pruefe(alle.length >= 8, `${wo}: nur ${alle.length} gerechnete Werte`);
      for (const w of alle) {
        const f = FORMEL[w.art];
        pruefe(!!f, `${wo}: unbekannte Art „${w.art}“`);
        if (!f) continue;
        const soll = f(w.gegeben);
        const stellen = (w.anzeige.split(",")[1] || "").replace(/\D/g, "").length;
        const angezeigt = zahlAus(w.anzeige.replace(/[^\d,−-]/g, ""));
        pruefe(nahe(angezeigt, soll, 0.5 * 10 ** -stellen + 1e-9), `${wo}, ${w.wo}: ${w.art} ${JSON.stringify(w.gegeben)} ergibt ${soll.toFixed(5)}, auf dem Blatt steht „${w.anzeige}“`);
        // Ein Wert mit höchstens drei Nachkommastellen steht genau da — eine gerundete Anzeige verdeckte sonst einen Fehler.
        // Ausgenommen sind Werte, die das Blatt ausdrücklich gerundet angibt („≈“): Taglängen auf Zehntelstunden, Lichtjahre in Billionen km.
        if (!GERUNDET.has(w.art) && Math.abs(soll * 1000 - Math.round(soll * 1000)) < 1e-6) pruefe(nahe(angezeigt, soll, 1e-6), `${wo}, ${w.wo}: ${w.art} ist genau ${de(soll, 3)}, auf dem Blatt gerundet zu „${w.anzeige}“`);
        // Was gegeben ist, steht im Text DERSELBEN Aufgabe des Arbeitsblatts — auf dem ganzen Blatt zu suchen genügt nicht,
        // eine Zahl steht dort leicht schon als Achsenbeschriftung. Nur ein ausdrücklich markiertes Zwischenergebnis
        // (data-zwischen) steht stattdessen im Lösungsteil derselben Aufgabe.
        const aufg = A.aufgaben.find((a) => a.nr === w.nr);
        pruefe(!!aufg, `${wo}: ${w.art} = „${w.anzeige}“ gehört zu keiner Aufgabe`);
        if (!aufg) continue;
        for (const [schl, v] of Object.entries(w.gegeben)) {
          const quelle = w.zwischen.includes(schl) ? L.loesungsteile[w.nr] || "" : aufg.roh;
          if (typeof v !== "number" || schl === "stellen") continue;
          // Als ganze Zahl im Text: „0,8“ zählt nicht, nur weil „0,85“ dasteht.
          // Auch mit Tausenderpunkt, wie die Blätter ab fünf Stellen schreiben (800.000, 24.110).
          const formen = [de(v, 3), v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 3, useGrouping: false }).replace("-", "−"), v.toLocaleString("de-DE", { maximumFractionDigits: 6 })];
          const steht = (t) => new RegExp(`(?<![\\d,])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d]|,\\d)`).test(quelle);
          pruefe(formen.some(steht), `${wo}, Aufgabe ${w.nr}: die Angabe ${schl} = ${v} (${w.art}) steht nicht in der Aufgabe`);
        }
      }
    }

    // ---------- figuren ----------
    if (teil("figuren")) {
      const inWelt = (abb, pts) => { const w = welt(abb.achsen); return pts.map(([x, y]) => [w.X(x), w.Y(y)]); };
      const kurve = (abb, art) => { const c = abb.kurven.find((x) => x.art === art); return c ? inWelt(abb, c.punkte) : []; };
      const bei = (k, x) => { for (let i = 1; i < k.length; i++) if (k[i - 1][0] <= x + 1e-6 && x <= k[i][0] + 1e-6 && k[i][0] > k[i - 1][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); return NaN; };
      const flaeche = (p) => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
      // An jeder beschrifteten Linie steht wirklich ihr Wert: waagerechte Linien neben sich, senkrechte unter sich.
      for (const B of [A, L]) for (const [name, abb] of Object.entries(B.abb)) for (const r of ["x", "y"]) for (const l of abb.achsen[r])
        pruefe(abb.woerter.some((t) => nahe(t[r], l.px, r === "x" ? 0.05 : 1) && /^−?[\d.]+(,\d+)?( m)?$/.test(t.text) && nahe(zahlAus(t.text.replace(/ m$/, "")), l.wert, 1e-9)), `${wo}, Abbildung ${name}: neben der ${r}-Linie ${l.wert} steht nicht ihr Wert`);
      if (seite === "energieformen") {
        // Bewegungsenergie: vier Punkte und die Kurve ½ · 80 kg · v², auf dem Arbeitsblatt leer.
        const mp = inWelt(L.abb.bewegung, L.abb.bewegung.messpunkte), kb = kurve(L.abb.bewegung, "bewegung");
        pruefe(!A.abb.bewegung.kurven.length && !A.abb.bewegung.messpunkte.length, `${wo}: die Bewegungsenergie steht schon auf dem Arbeitsblatt`);
        pruefe(mp.length === 4 && [0, 5, 10, 15].every((v, i) => nahe(mp[i][0], v, 0.02) && nahe(mp[i][1], 0.04 * v * v, 0.02)) && kb.length > 100 && kb.every(([v, E]) => nahe(E, 0.04 * v * v, 0.02)), `${wo}: die Kurve der Bewegungsenergie stimmt nicht`);
        // Halfpipe: A links oben in 4 m, B im Tal, C rechts in 2 m Höhe, alle auf der Bahn; die Skala daneben ist gleichmäßig.
        const r = A.abb.rampe, sk = r.achsen.y, hoch = (y) => sk[0].wert + ((y - sk[0].px) * (sk[4].wert - sk[0].wert)) / (sk[4].px - sk[0].px);
        pruefe(sk.length === 5 && sk.every((l, i) => l.wert === i && nahe(hoch(l.px), i, 0.01)), `${wo}: die Höhenskala der Halfpipe ist nicht gleichmäßig`);
        for (const [n, h] of Object.entries(HOEHE)) pruefe(!!r.stellen[n] && nahe(hoch(r.stellen[n].y), h, 0.01) && r.stellen[n].ab < 0.1, `${wo}: ${n} liegt in ${r.stellen[n] && hoch(r.stellen[n].y).toFixed(2)} m statt ${h} m Höhe oder nicht auf der Bahn`);
        pruefe(r.stellen.A.x < r.stellen.B.x && r.stellen.B.x < r.stellen.C.x, `${wo}: A, B, C liegen nicht der Reihe nach auf der Bahn`);
        // Energiekonten: je Stelle lückenlos gestapelt, überall gleich hoch (60 kg · g · 4 m).
        const kt = L.abb.konten, kw = welt(kt.achsen), innen = { A: 0, B: 200, C: 300 }, start = 60 * G * 4;
        pruefe(!A.abb.konten.rechtecke.length, `${wo}: die Energiekonten stehen schon auf dem Arbeitsblatt`);
        for (const n of "ABC") {
          const teile = kt.rechtecke.filter((x) => x.stelle === n).sort((a, b) => b.y - a.y), E = (x) => 1000 * (kw.Y(x.y) - kw.Y(x.y + x.h));
          const soll = { lage: 60 * G * HOEHE[n], bewegung: start - 60 * G * HOEHE[n] - innen[n], innen: innen[n] };
          for (const [konto, e] of Object.entries(soll)) { const x = teile.find((y) => y.konto === konto); pruefe(e < 1e-6 ? !x : !!x && nahe(E(x), e, 2), `${wo}: bei ${n} hat das Konto ${konto} ${x ? E(x).toFixed(0) : 0} J statt ${e.toFixed(0)} J`); }
          pruefe(nahe(kw.Y(teile[0].y + teile[0].h), 0, 0.002) && teile.every((x, i) => !i || nahe(x.y + x.h, teile[i - 1].y, 0.02)) && nahe(1000 * kw.Y(teile[teile.length - 1].y), start, 3), `${wo}: die Säule bei ${n} hat Lücken oder endet nicht bei ${start.toFixed(0)} J`);
        }
        // Feder: Ursprungsgerade mit 50 N/m; die gefärbte Fläche bis 12 cm ist die Energie.
        const fe = kurve(A.abb.feder, "feder"), fl = L.abb.feder.flaechen.map((p) => inWelt(L.abb.feder, p));
        pruefe(nahe(fe[0][1], 0, 0.01) && nahe(fe[fe.length - 1][0], 20, 0.02) && nahe(fe[fe.length - 1][1], 10, 0.02), `${wo}: die Gerade der Feder hat nicht 50 N/m`);
        pruefe(!A.abb.feder.flaechen.length && fl.length === 1 && nahe(flaeche(fl[0]) / 100, FORMEL.spann({ D: 50, s: 12 }), 0.002), `${wo}: die gefärbte Fläche ist ${fl.length ? (flaeche(fl[0]) / 100).toFixed(3) : "—"} J`);
        // Energieflussdiagramm: Kästchen mit 1 mm; Breite der Bänder in Kästchen = kWh, alle Verluste zusammen so breit wie der Tank.
        const fa = A.abb.fluss, fb = L.abb.fluss.baender, tank = fa.rechtecke.find((x) => x.band === "tank");
        const ys = [...new Set(fa.raster)].sort((a, b) => a - b);
        pruefe(ys.length > 40 && ys.every((y, i) => !i || nahe(y - ys[i - 1], 1, 1e-6)) && fa.texte.includes("1 Kästchen = 1 kWh"), `${wo}: das Raster hat nicht überall 1 mm Abstand`);
        pruefe(!!tank && tank.h === 30 && !Object.keys(fa.baender).length, `${wo}: das Band im Tank ist nicht 30 Kästchen breit, oder die Lösung steht schon da`);
        const breit = (p, k, wert) => { const auf = p.filter((q) => nahe(q[k], wert, 1e-6)).map((q) => q[1 - k]); return Math.max(...auf) - Math.min(...auf); };
        const links = Math.min(...fb.nutz.map((q) => q[0])), rechts = Math.max(...fb.nutz.map((q) => q[0]));
        const b = { ein: breit(fb.nutz, 0, links), rad: breit(fb.nutz, 0, rechts), abgas: breit(fb.abgas, 1, Math.max(...fb.abgas.map((q) => q[1]))), getriebe: breit(fb.getriebe, 1, Math.max(...fb.getriebe.map((q) => q[1]))), luft: breit(fb.luft, 0, Math.max(...fb.luft.map((q) => q[0]))), reifen: breit(fb.reifen, 0, Math.max(...fb.reifen.map((q) => q[0]))) };
        pruefe(JSON.stringify(b) === JSON.stringify({ ein: 30, rad: 6, abgas: 21, getriebe: 3, luft: 4, reifen: 2 }), `${wo}: die Bänder sind ${JSON.stringify(b)} Kästchen breit`);
        pruefe(["Luft 4", "Reifen 2", "Räder 6", "Getriebe 3", "Abgas, Kühler 21"].every((t) => L.abb.fluss.texte.includes(t)), `${wo}: die Bänder sind falsch beschriftet: ${L.abb.fluss.texte.join(", ")}`);
        // Wie man misst: vier Vorgänge, vier Formeln in derselben Reihenfolge wie in der Tabelle.
        const t4 = L.loesungsteile[4].replace(/\s+/g, " ");
        pruefe(/Kran: Masse und Höhe, m · g · h\. Wasserkocher: Spannung, Stromstärke und Zeit, U · I · t\. Sprinter: Masse und Geschwindigkeit, ½ · m · v²\. Bogen: Federkonstante und Spannweg, ½ · D · s²/.test(t4), `${wo}: die Messgrößen oder Formeln sind falsch zugeordnet`);
        // Der Tank: 5 kg Wasserstoff sind 165 kWh, mit gut 1 kWh/kg also mehr als 100 kg.
        pruefe(5 * 33 === 165 && 165 / 1.3 > 100 && /mehr als 100 kg/.test(L.loesungsteile[6]), `${wo}: das Urteil zum Wasserstofftank fehlt`);
      }
      if (seite === "effizienz") {
        const li = A.abb.leistung;
        for (const [n, [t, E]] of Object.entries(STRECKE)) {
          const k = kurve(li, "leistung-" + n);
          pruefe(k.length === 2 && nahe(k[0][0], 0, 0.01) && nahe(k[0][1], 0, 0.01) && nahe(k[1][0], t, 0.02) && nahe(k[1][1], E, 0.01), `${wo}: die Linie ${n} endet nicht bei ${t} s und ${E} kJ`);
          const p = li.kurven.find((x) => x.art === "leistung-" + n).punkte[1];
          pruefe(Math.hypot(li.textXY[n][0] - p[0], li.textXY[n][1] - p[1]) < 3, `${wo}: der Name ${n} steht nicht an seiner Linie`);
        }
        const mp = inWelt(L.abb.eta, L.abb.eta.messpunkte);
        pruefe(!A.abb.eta.messpunkte.length && mp.length === 3 && [[2, 330], [4, 190], [6, 140]].every(([n, F], i) => nahe(mp[i][0], n, 0.01) && nahe(mp[i][1], FORMEL.eta_zug({ last: 600, n, F }), 0.2)), `${wo}: die gemessenen Wirkungsgrade sind falsch eingetragen`);
        // Zwei Motoren: Kurven nachgerechnet, ein einziger Schnittpunkt, A nur für kleine, B für große Lasten.
        const mA = kurve(A.abb.motoren, "motor-A"), mB = kurve(A.abb.motoren, "motor-B");
        pruefe(mA.length > 100 && mB.length > 150 && mA.every(([F, e]) => nahe(e, etaMotor("A", F), 0.3)) && mB.every(([F, e]) => nahe(e, etaMotor("B", F), 0.3)), `${wo}: die Kurven der Motoren stimmen nicht`);
        const wechsel = mA.filter(([F], i) => i > 1 && (etaMotor("A", F) - etaMotor("B", F)) * (etaMotor("A", mA[i - 1][0]) - etaMotor("B", mA[i - 1][0])) < 0).map(([F]) => F);
        pruefe(wechsel.length === 1 && nahe(wechsel[0], 9, 0.5) && Math.max(...mA.map(([F]) => F)) < 30 && nahe(mA[mA.length - 1][1], 0, 0.5), `${wo}: die Kurven schneiden sich bei ${wechsel.map((x) => x.toFixed(1)).join(", ")} N, oder A hebt 30 N`);
        pruefe(/Für 4 N Motor A .*Für 30 N Motor B/.test(L.loesungsteile[3].replace(/\s+/g, " ")) && etaMotor("A", 4) > etaMotor("B", 4) + 10, `${wo}: die Wahl der Motoren stimmt nicht`);
        // Kette: 100 J, 20 J, 16 J, 6,4 J; auf dem Arbeitsblatt nur die erste Säule.
        const ks = L.abb.kette, kw = welt(ks.achsen), h = ks.rechtecke.map((x) => kw.Y(x.y) - kw.Y(x.y + x.h));
        pruefe(A.abb.kette.rechtecke.length === 1 && h.length === 4 && [100, 20, 16, 6.4].every((e, i) => nahe(h[i], e, 0.15) && nahe(kw.Y(ks.rechtecke[i].y + ks.rechtecke[i].h), 0, 0.05)), `${wo}: die Säulen der Kette sind ${h.map((x) => x.toFixed(1)).join(", ")} J hoch, oder die Lösung steht schon da`);
        pruefe(["Sonnenlicht", ...Object.keys(STUFEN)].every((n, i) => ks.texte.includes(n) && Math.abs(ks.textXY[n][0] - ks.rechtecke[i].x - ks.rechtecke[i].b / 2) < 0.1) && Object.entries(STUFEN).every(([n, e]) => A.aufgaben[3].text.includes(`${n} ${e} %`)), `${wo}: die Stufen der Kette sind falsch beschriftet`);
        // Welche Verbesserung lohnt sich am meisten? Die der schwächsten Stufe — alle drei durchgerechnet.
        const beste = Object.keys(STUFEN).sort((a, b) => FORMEL.kette({ stufe: b }) - FORMEL.kette({ stufe: a }))[0];
        pruefe(L.loesungsteile[4].includes(`Am meisten bringt das ${beste}`) && nahe(FORMEL.kette({ stufe: beste }) / FORMEL.kette({}), 1.5, 1e-9), `${wo}: am meisten bringt ${beste}, die Lösung sagt etwas anderes`);
        pruefe(/Er sinkt auf ein Viertel/.test(L.loesungsteile[5]) && nahe(FORMEL.verlust({ P: 50, U: 100, R: 8 }) / FORMEL.verlust({ P: 50, U: 200, R: 8 }), 4, 1e-9), `${wo}: der Verlust bei doppelter Spannung ist falsch beschrieben`);
        pruefe(FORMEL.wh({ P: 10, h: 24 }) > FORMEL.wh({ P: 60, h: 3 }) && /Sie braucht mehr als vorher/.test(L.loesungsteile[6].replace(/\s+/g, " ")), `${wo}: das Urteil zur neuen Lampe stimmt nicht`);
      }
    }
    // ---------- optional ----------
    if (teil("optional")) {
      for (const [i, a] of A.aufgaben.entries()) {
        const soll = a.abschnitt.some((ab) => optionale.includes(ab));
        pruefe(a.optional === soll && (a.marke === "optional") === soll && a.gestrichelt === soll,
          `${wo}, Aufgabe ${a.nr}: ${soll ? "fragt einen optionalen Abschnitt ab, ist aber nicht" : "ist Pflicht, aber"} gestrichelt und mit „optional“ markiert (Klasse ${a.optional}, Marke „${a.marke}“, gestrichelt ${a.gestrichelt})`);
        pruefe((L.optionalMarken[i] === "optional") === soll, `${wo}: auf dem Lösungsblatt trägt Aufgabe ${a.nr} ${soll ? "nicht die" : "die"} Marke „optional“`);
        if (!soll) {
          const m = a.text.match(NUR_OPTIONAL[seite]);
          pruefe(!m, `${wo}, Aufgabe ${a.nr}: die Pflichtaufgabe verlangt „${m && m[0]}“ aus einem optionalen Abschnitt`);
        }
      }
      const ersteOptionale = A.aufgaben.findIndex((a) => a.optional);
      pruefe(ersteOptionale < 0 || A.aufgaben.slice(ersteOptionale).every((a) => a.optional), `${wo}: nach einer optionalen Aufgabe kommt wieder eine Pflichtaufgabe`);
    }

    // ---------- vorgriff ----------
    if (teil("vorgriff") && SPAETER[seite]) {
      for (const [art, b] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        const m = b.text.match(SPAETER[seite]);
        pruefe(!m, `${wo}, ${art}: „${m && m[0]}“ gehört zu einer späteren Seite`);
      }
    }
  }

  await browser.close();
  bericht.abschluss();
})();
