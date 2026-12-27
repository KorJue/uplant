// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Dynamische Prozesse“ (Physik, Klasse 8; gebaut von
// tools/arbeitsblatt/dp-arbeitsblaetter.py nach demselben Bauplan wie die der Thermischen Ausdehnung).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln
// und den Ortsfaktoren, die hier mit eigenem Muster aus der Seite „Wie Kräfte wirken“ gelesen werden. Die Teile wie bei
// test-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, optional, vorgriff); die Figuren sind die
// dieser Einheit: Zeit-Weg- und Zeit-Geschwindigkeit-Diagramm mit Dreiecksfläche, Pfeile im Kästchenfeld, Federgerade,
// Kraft-Weg-Rechtecke.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-8/dynamische-prozesse");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["koerper-in-bewegung", "kraefte", "kraftwandler"];
const OHNE_AUFGABE = { "koerper-in-bewegung": [], kraefte: [], kraftwandler: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Begriffe späterer Seiten. Thema 1 kennt keine Kräfte, Thema 2 keine Kraftwandler und keine Arbeit.
const SPAETER = {
  "koerper-in-bewegung": /Kraft|Newton|Reibung|Gewicht|Masse|Hebel|Flaschenzug|Joule|Arbeit/,
  kraefte: /Hebel|Flaschenzug|Joule|schiefe Ebene|goldene Regel|Hubarbeit|Arbeit/,
  kraftwandler: null,
};
// Stoff der optionalen Abschnitte (Thema 1: Videoanalyse; Thema 3: Anhalteweg) — in keiner Pflichtaufgabe.
const NUR_OPTIONAL = {
  "koerper-in-bewegung": /Videoanalyse|Bildabstand|Einzelbild|alle 0,1 s/,
  kraefte: /Videoanalyse|Anhalteweg|Bremsweg/,
  kraftwandler: /Anhalteweg|Bremsweg|Reaktionsweg|Reaktionszeit|Bremszeit/,
};
const NULLPUNKT = 273.15;

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- Ortsfaktoren der Seite, mit eigenem Muster gelesen ----------
function seitenwerte() {
  const k = fs.readFileSync(path.join(EINHEIT, "kraefte.html"), "utf8");
  const box = k.slice(k.indexOf("Gewichtskraft und Masse</span>"));
  const erde = box.match(/g<sub>Erde<\/sub> = ([\d,]+)/), mond = box.match(/g<sub>Mond<\/sub> = ([\d,]+)/);
  return { g: { Erde: erde ? zahlAus(erde[1]) : NaN, Mond: mond ? zahlAus(mond[1]) : NaN } };
}

// ---------- eigene Formeln für jede Art von Wert ----------
const mittel = (w) => w.reduce((a, b) => a + b, 0) / w.length;
const FORMEL = {
  v: (g) => g.s / g.t,
  kmh: (g) => g.v * 3.6,
  ms: (g) => g.kmh / 3.6,
  mittelwert: (g) => mittel(g.werte),
  abweichung: (g) => Math.max(...g.werte.map((x) => Math.abs(x - mittel(g.werte)))),
  durchschnitt: (g) => (g.s1 + g.s2) / ((g.t1 + g.t2) / 60),
  summe: (g) => g.werte.reduce((a, b) => a + b, 0),
  differenz: (g) => g.a - g.b,
  quer: (g) => Math.hypot(g.a, g.b),
  beschleunigung: (g) => g.dv / g.dt,
  v_at: (g) => g.a * g.t,
  dreieck: (g) => 0.5 * g.v * g.t,
  v_bild: (g) => g.ds / 100 / 0.1,
  federkonstante: (g) => g.F / g.s,
  verlaengerung: (g) => g.F / g.D,
  a_kraft: (g) => g.F / g.m,
  kraft: (g) => g.m * g.a,
  haftreibung: (g) => (g.F <= g.haft ? g.F : NaN),
  gewicht: (g) => g.m * g.g,
  rampe: (g) => (g.FG * g.h) / g.l,
  produkt: (g) => g.a * g.b,
  hubarbeit: (g) => g.m * g.g * g.h,
  arm: (g) => (g.F2 * g.a2) / g.F1,
  hebel: (g) => (g.F2 * g.a2) / g.a1,
  flaschenzug: (g) => g.FG / g.n,
  seilweg: (g) => g.n * g.h,
  weg: (g) => g.v * g.t,
  bremszeit: (g) => g.v / g.a,
  gegenwagen: (g) => (g.m1 * g.a1) / g.m2,
  // Gewichtskraft in 400 km Höhe: Die Feldstärke muss auch zu Newtons Gesetz passen, nicht nur zum Produkt.
  gewicht_hoehe: (g) => (nahe(g.gh, 9.81 * (6371 / 6771) ** 2, 0.0051) ? g.m * g.gh : NaN),
  energie: (g) => g.F * g.s,
  bewegungsenergie: (g) => g.F * g.s - g.FR * g.s,
  rutschweg: (g) => (g.F * g.s) / g.FR - g.s,
};

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  return { X: (px) => a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const W = seitenwerte();
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-dp-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/dp-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: dp-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "dp-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
  pruefe(liste.length === 2 * SEITEN.length, `Skript: ${liste.length} Blätter statt ${2 * SEITEN.length}`);
  // Die Tabellenwerte der Seiten sind plausibel gelesen (sonst prüfte alles Weitere ins Leere).
  pruefe(nahe(W.g.Erde, 9.81, 1e-9) && nahe(W.g.Mond, 1.62, 1e-9), `Ortsfaktoren der Seite nicht lesbar oder nicht 9,81 und 1,62: ${JSON.stringify(W)}`);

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
        metall: Object.fromEntries([...svg.querySelectorAll("polygon[data-metall]")].map((p) => [p.dataset.metall, punkte(p.getAttribute("points"))])),
        pfeile: [...svg.querySelectorAll("g[data-von]")].map((g) => `${g.dataset.von}|${g.dataset.nach}`),
        rollen: Object.fromEntries([...svg.querySelectorAll("line[data-rolle]")].map((l) => [l.dataset.rolle, { x: zahl(l.getAttribute("x1")), wert: zahl(l.dataset.wert) }])),
        marken: [...svg.querySelectorAll("line[data-wert-x]")].map((l) => ({ wert: zahl(l.dataset.wertX), px: zahl(l.getAttribute("x1")) })),
        stuecke: [...svg.querySelectorAll("[data-stueck]")].map((r) => zahl(r.getAttribute("width"))),
        texte: [...svg.querySelectorAll("text")].map((t) => t.textContent),
        kpfeile: [...svg.querySelectorAll("g[data-pfeil]")].map((g) => { const l = g.querySelector("line"); return { rolle: g.dataset.pfeil, von: g.dataset.von.split(",").map(Number), nach: g.dataset.nach.split(",").map(Number), x1: zahl(l.getAttribute("x1")), y1: zahl(l.getAttribute("y1")) }; }),
        flaechen: [...svg.querySelectorAll("polygon[data-flaeche]")].map((p) => punkte(p.getAttribute("points"))),
        rechtecke: [...svg.querySelectorAll("rect[data-rechteck]")].map((r) => ({ daten: JSON.parse(r.dataset.rechteck), x: zahl(r.getAttribute("x")), y: zahl(r.getAttribute("y")), b: zahl(r.getAttribute("width")), h: zahl(r.getAttribute("height")) })),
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
        uebergaenge: [...document.querySelectorAll("[data-uebergang]")].map((e) => ({ paar: e.dataset.uebergang, begriff: e.dataset.begriff, vz: e.dataset.vz })),
        zustaende: [...document.querySelectorAll("tr[data-stoff]")].map((tr) => ({ stoff: tr.dataset.stoff, schmelz: zahl(tr.dataset.schmelz), siede: zahl(tr.dataset.siede) })),
        pruefTemp: [...document.querySelectorAll('[data-tabelle="zustaende"] th')].map((th) => th.textContent).filter((t) => /^bei /.test(t)).map((t) => Number(t.replace(/[^\d−-]/g, "").replace("−", "-"))),
        abb,
      };
    });
  };

  for (let k = 0; k < SEITEN.length && ok; k++) {
    const seite = SEITEN[k];
    const nr = k + 1;
    const wo = `Blatt ${nr} (${seite})`;
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-dp${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-dp${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-8/dynamische-prozesse/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-8/dynamische-prozesse/${seite}-arbeitsblatt-loesung.pdf` };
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
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["physik", "physik-klasse-8", "lehrkraft"])));
      await oeffne(page, `/physik/klasse-8/dynamische-prozesse/${seite}.html`);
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
      for (const [art, z, blatt, seitenSoll] of [["Arbeitsblatt", ziel.a, A, 2], ["Lösungsblatt", ziel.l, L, 1]]) {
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js dp`);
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
      const soll = A.aufgaben.map((a) => `Aufgabe ${a.nr}`);
      pruefe(JSON.stringify(L.ueberschriften) === JSON.stringify(soll), `${wo}: Lösungsblatt hat ${L.ueberschriften.join(", ")} statt ${soll.join(", ")}`);
      pruefe(/^Lösungen – /.test(L.text.trim()), `${wo}: das Lösungsblatt ist nicht als „Lösungen“ überschrieben`);
      for (const l of [...A.links, ...L.links].filter((x) => /^https?:/.test(x))) pruefe(GEPRUEFTE_LINKS.has(l), `${wo}: ungeprüfter Verweis nach außen ${l}`);
      pruefe(/Nachschlagen/.test(A.text), `${wo}: der Kasten zum Nachschlagen fehlt`);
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
        if (Math.abs(soll * 1000 - Math.round(soll * 1000)) < 1e-6) pruefe(nahe(angezeigt, soll, 1e-6), `${wo}, ${w.wo}: ${w.art} ist genau ${de(soll, 3)}, auf dem Blatt gerundet zu „${w.anzeige}“`);
        // Was gegeben ist, steht im Text DERSELBEN Aufgabe des Arbeitsblatts — auf dem ganzen Blatt zu suchen genügt nicht,
        // eine Zahl steht dort leicht schon als Achsenbeschriftung. Nur ein ausdrücklich markiertes Zwischenergebnis
        // (data-zwischen) steht stattdessen im Lösungsteil derselben Aufgabe.
        const aufg = A.aufgaben.find((a) => a.nr === w.nr);
        pruefe(!!aufg, `${wo}: ${w.art} = „${w.anzeige}“ gehört zu keiner Aufgabe`);
        if (!aufg) continue;
        for (const [schl, v] of Object.entries(w.gegeben)) {
          const quelle = w.zwischen.includes(schl) ? L.loesungsteile[w.nr] || "" : aufg.roh;
          if (typeof v !== "number" || ["m", "c", "q", "a", "b", "stellen"].includes(schl)) continue;
          // Als ganze Zahl im Text: „0,8“ zählt nicht, nur weil „0,85“ dasteht.
          const formen = [de(v, 3), v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 3, useGrouping: false }).replace("-", "−")];
          if (["g"].includes(schl)) continue;   // Ortsfaktoren: unten gegen die Seite
          const steht = (t) => new RegExp(`(?<![\\d,])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d]|,\\d)`).test(quelle);
          pruefe(formen.some(steht), `${wo}, Aufgabe ${w.nr}: die Angabe ${schl} = ${v} (${w.art}) steht nicht in der Aufgabe`);
        }
        // Ortsfaktoren sind die der Seite.
        if ("g" in w.gegeben) pruefe(Object.values(W.g).includes(w.gegeben.g), `${wo}: g = ${w.gegeben.g} N/kg ist nicht der Wert der Seite`);
      }
    }

    // ---------- figuren ----------
    if (teil("figuren")) {
      const inWelt = (abb, pts) => { const w = welt(abb.achsen); return pts.map(([x, y]) => [w.X(x), w.Y(y)]); };
      const flaecheVon = (pts) => Math.abs(pts.reduce((s, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return s + x * v - u * y; }, 0)) / 2;
      // Pfeile im Kästchenfeld: Anfang und Ende auf den Gitterlinien, der Ergebnispfeil ist die Summe der beiden anderen.
      const kaestchen = (abb, wo2, sollLaenge) => {
        const w = welt(abb.achsen);
        const p = Object.fromEntries(abb.kpfeile.map((k) => [k.rolle, k]));
        const rollen = Object.keys(p);
        pruefe(rollen.length === 3, `${wo2}: ${rollen.length} Pfeile statt 3`);
        for (const k of abb.kpfeile) pruefe(nahe(w.X(k.x1), k.von[0], 0.02) && nahe(w.Y(k.y1), k.von[1], 0.02), `${wo2}: der Pfeil ${k.rolle} beginnt nicht bei (${k.von})`);
        const [a, b, e] = rollen.map((r) => p[r]);
        const d = (k) => [k.nach[0] - k.von[0], k.nach[1] - k.von[1]];
        const s = [d(a)[0] + d(b)[0], d(a)[1] + d(b)[1]];
        pruefe(nahe(d(e)[0], s[0], 1e-9) && nahe(d(e)[1], s[1], 1e-9) && nahe(Math.hypot(...d(e)), sollLaenge, 0.05), `${wo2}: der Ergebnispfeil ist nicht die Summe der beiden Pfeile oder nicht ${sollLaenge} Kästchen lang`);
      };
      if (seite === "koerper-in-bewegung") {
        const abb = L.abb["zeit-weg"], mp = inWelt(abb, abb.messpunkte);
        pruefe(mp.length === 5 && mp.every(([x, y]) => nahe(y, 4.5 * x, 0.05)), `${wo}: die Messpunkte liegen nicht auf s = 4,5 m/s · t`);
        const g = abb.kurven.find((x) => x.art === "gerade"), gp = g ? inWelt(abb, g.punkte) : [];
        pruefe(gp.length === 2 && nahe(gp[0][1], 0, 0.05) && nahe(gp[1][1] / gp[1][0], 4.5, 0.01), `${wo}: die Gerade ist keine Ursprungsgerade mit der Steigung 4,5 m/s`);
        pruefe(A.abb["zeit-weg"].messpunkte.length === 0, `${wo}: im Arbeitsblatt sind die Messpunkte schon eingezeichnet`);
        for (const [art, b] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
          const vt = b.abb["zeit-geschwindigkeit"], k = vt.kurven.find((x) => x.art === "gegeben"), kp = k ? inWelt(vt, k.punkte) : [];
          pruefe(kp.length === 3 && nahe(kp[1][0], 6, 0.02) && nahe(kp[1][1], 12, 0.05) && nahe(kp[2][1], 12, 0.05), `${wo}, ${art}: das Zeit-Geschwindigkeit-Diagramm zeigt nicht 0 → 12 m/s in 6 s`);
        }
        const fl = L.abb["zeit-geschwindigkeit"].flaechen;
        pruefe(fl.length === 1 && nahe(flaecheVon(inWelt(L.abb["zeit-geschwindigkeit"], fl[0])), 36, 0.2), `${wo}: die schraffierte Fläche ist nicht 36 m (½ · 12 m/s · 6 s)`);
        pruefe(A.abb["zeit-geschwindigkeit"].flaechen.length === 0, `${wo}: im Arbeitsblatt ist die Fläche schon schraffiert`);
        kaestchen(L.abb.vektoren, `${wo}, Abb. 2`, Math.hypot(4, 1.5));
        pruefe(A.abb.vektoren.kpfeile.length === 0, `${wo}: im Arbeitsblatt sind die Pfeile schon gezeichnet`);
      }
      if (seite === "kraefte") {
        const abb = L.abb.hooke, mp = inWelt(abb, abb.messpunkte);
        pruefe(mp.length === 4 && mp.every(([x, y]) => nahe(y, 0.25 * x, 0.01)), `${wo}: die Messpunkte liegen nicht auf F = 0,25 N/cm · s`);
        const g = abb.kurven.find((x) => x.art === "gerade"), gp = g ? inWelt(abb, g.punkte) : [];
        pruefe(gp.length === 2 && nahe(gp[0][1], 0, 0.01) && nahe(gp[1][1] / gp[1][0], 0.25, 0.002), `${wo}: die Federgerade ist nicht F = 0,25 N/cm · s`);
        pruefe(A.abb.hooke.messpunkte.length === 0, `${wo}: im Arbeitsblatt sind die Messpunkte schon eingezeichnet`);
        kaestchen(L.abb.parallelogramm, `${wo}, Abb. 2`, 5);
        pruefe(A.abb.parallelogramm.kpfeile.length === 0, `${wo}: im Arbeitsblatt sind die Pfeile schon gezeichnet`);
      }
      if (seite === "kraftwandler") {
        const abb = L.abb["kraft-weg"], w = welt(abb.achsen);
        const r = abb.rechtecke.map((e) => ({ l: w.X(e.x + e.b) - w.X(e.x), F: w.Y(e.y) - w.Y(e.y + e.h), daten: e.daten }));
        pruefe(r.length === 2 && r.every((e) => nahe(e.l, e.daten[0], 0.01) && nahe(e.F, e.daten[1], 1) && nahe(e.l * e.F, 800 * 1, 8)), `${wo}: die Rechtecke sind nicht gleich groß wie F_G · h = 800 N · m`);
        pruefe(A.abb["kraft-weg"].rechtecke.length === 0, `${wo}: im Arbeitsblatt sind die Rechtecke schon gezeichnet`);
        const html = fs.readFileSync(path.join(aus, eintrag.a[0]), "utf8");
        const flz = html.slice(html.indexOf('data-abb="flaschenzug"'), html.indexOf("</svg>", html.indexOf('data-abb="flaschenzug"')));
        const n = (flz.match(/data-rolle="tragend"/g) || []).length;
        pruefe(n === 4 && L.text.includes("4 tragende Seilstücke"), `${wo}: der Flaschenzug in Abb. 3 hat ${n} tragende Seilstücke, die Lösung nennt nicht 4`);
        // Abb. 2: ① über der Last, ② über der Kraft, ③ unter dem Drehpunkt — die Lösung nennt sie in dieser Reihenfolge.
        const heb = A.abb.hebel;
        pruefe(!!heb && ["①", "②", "③"].every((m) => heb.texte.includes(m)) && !heb.texte.includes("Lastarm") && /① Lastarm, ② Kraftarm, ③ Drehpunkt/.test(L.text), `${wo}: der Hebel in Abb. 2 ist nicht mit ①②③ zum Benennen gezeichnet, oder die Lösung benennt sie nicht`);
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
