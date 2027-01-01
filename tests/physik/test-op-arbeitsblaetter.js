// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Optische Phänomene an Grenzflächen“ (Physik, Klasse 7; gebaut von
// tools/arbeitsblatt/op-arbeitsblaetter.py nach demselben Bauplan wie die zu den Akustischen Phänomenen).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-ak-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff).
// Jede Abbildung wird aus dem SVG zurückgerechnet: Strahlen laufen gerade, Schatten und Bilder liegen dort, wo die Prüfung sie aus
// Lampe, Gegenstand, Loch, Linse oder Spiegel selbst bestimmt, und auf dem Arbeitsblatt steht die Lösung noch nicht.
//
// Teile einzeln: UPLANT_NUR=werte,figuren …

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");
const { pruefeGleichungen } = require("../lib/gleichungen");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const EINHEIT = path.join(WURZEL, "physik/klasse-7/optische-phaenomene");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["lichtausbreitung", "linsen", "farben"];
const OHNE_AUFGABE = { lichtausbreitung: [], linsen: [], farben: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Ein Blatt kennt keinen Stoff einer späteren Seite; kein Blatt nennt Brechzahl, Sinus, Wellenlänge oder eine Linsengleichung.
const SPAETER = {
  lichtausbreitung: /Linse|Brennpunkt|Brennweite|Lupe|Netzhaut|Spektrum|Prisma|[Ff]ilter|Zapfen|Farbmischung|Brechzahl|Brechungsgesetz|Wellenlänge|Sinus/,
  linsen: /Spektrum|Prisma|[Ff]ilter|Zapfen|Farbmischung|Brechzahl|Linsengleichung|Wellenlänge|Sinus/,
  farben: /Brechzahl|Wellenlänge|Sinus/,
};
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { lichtausbreitung: [3, 2], linsen: [2, 1], farben: [2, 1] };
// Stoff des optionalen Abschnitts gehört nur in die optionale Aufgabe; das erste Blatt hat keinen.
const NUR_OPTIONAL = { lichtausbreitung: /optional/, linsen: /Fernrohr|Mikroskop|Okular|Objektiv/, farben: /Luftschicht|Himmel|Abendsonne/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/[\s.]/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
// Was man auf dem Blatt ablesen soll, liest auch die Prüfung ab: BILD enthält, was aus den Abbildungen und Tabellen des
// ARBEITSBLATTS folgt (Einfallswinkel, Bildpunkte, Messreihe), zurückgerechnet aus dem SVG.
let BILD = {};
const GRAD = Math.PI / 180;
const C = 3e5;                                                        // km/s
const diamant = (a) => Math.asin(Math.sin(a * GRAD) / 2.417) / GRAD;    // Brechungswinkel im Diamanten
// Zwischen zwei Messwerten der Tabelle geradlinig ablesen.
const ablesen = (p, x, von, nach) => { for (let i = 1; i < p.length; i++) if (p[i - 1][von] <= x && x <= p[i][von]) return p[i - 1][nach] + ((p[i][nach] - p[i - 1][nach]) * (x - p[i - 1][von])) / (p[i][von] - p[i - 1][von]); return NaN; };
// Gerade durch P und Q an der Stelle x; Schnittpunkt zweier Geraden.
const beiX = ([x1, y1], [x2, y2], x) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
const schnitt = (a, b, c, d) => { const m = (b[1] - a[1]) / (b[0] - a[0]), n = (d[1] - c[1]) / (d[0] - c[0]), x = (c[1] - a[1] + m * a[0] - n * c[0]) / (m - n); return [x, a[1] + m * (x - a[0])]; };
const einfall = { einfall: (g) => g, spiegel: (g) => 90 - g, zwischen: (g) => g / 2 };
const FORMEL = {
  vielfach: (g) => g.D / g.g,
  verhaeltnis: (g) => g.a / g.b,
  fleck: (g) => 2 * g.D * ((g.o / 2) / g.d),                             // beide Randstrahlen steigen je cm um (o : 2) : d
  schirm: (g) => (g.breit / 2) / ((g.o / 2) / g.d),
  schatten: (g) => (g.h / g.g) * g.D,
  laufzeit: (g) => g.s / C,
  hin_her: (g) => (2 * g.s) / C,
  rest: (g) => ["r", "a", "g"].reduce((x, k) => x - (g[k] || 0), 100),
  einfall_bild: () => BILD.einfall,
  winkel_einfall: (g) => einfall[g.von](g.g),
  winkel_spiegel: (g) => 90 - einfall[g.von](g.g),
  winkel_zwischen: (g) => 2 * einfall[g.von](g.g),
  spiegelweg: (g) => 2 * g.a,
  spiegelweg_neu: (g) => 2 * (g.a - g.naeher),
  beta_diamant: (g) => ablesen(BILD.messreihe, g.alpha, 0, 1),
  alpha_diamant: (g) => ablesen(BILD.messreihe, g.beta, 1, 0),
  zum_lot: (g) => 90 - g.wand,
  reflexionen: (g) => (g.m * 1000) / g.mm,
  lochbild: () => BILD.lochbild,
  lochhoehe: (g) => (g.G / g.g) * g.b,
  je_cm: (g) => g.d / g.f,
  buendel: (g) => Math.abs(1 - g.a / g.f) * g.d,
  bildweite: () => BILD.bildweite,
  bildgroesse: () => BILD.bildgroesse,
  beamer_mal: (g) => (100 * g.m) / g.g,
  beamer: (g) => (100 * g.m * g.G) / g.g,
  dioptrien: (g) => 100 / g.cm,
  brennweite: (g) => 100 / g.dpt,
  lupe: (g) => 25 / g.f,
  lupe_f: (g) => 25 / g.v,
  fernrohr: (g) => g.ob / g.ok,
  objektiv: (g) => g.gesamt / g.ok,
  spektrum_mal: (g) => (100 * g.m) / g.d,
  spektrum: (g) => (g.b / g.d) * 100 * g.m,
  absorbiert: (g) => g.je - g.r,
  folien: (g) => 100 * (g.p / 100) * (g.q / 100),
  folien_weg: (g) => 100 - 100 * (g.p / 100) * (g.q / 100),
  signal: (g) => g.x + g.y,
  himmel: (g) => (g.n === "drei" ? g.von * (g.je / 100) ** 3 : NaN),
};

// Aus einer Abbildung abgelesen: Dort steht der Wert nur auf die Genauigkeit der Zeichnung genau.
const GERUNDET = new Set(["einfall_bild", "lochbild", "bildweite", "bildgroesse"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  // Manche Bilder haben nur eine Achse mit Zahlen (Hörbereiche, Rauchmelder); die andere Richtung hat dann keinen Wert.
  const gerade = (u, v) => (p) => (u && v && u !== v ? u.wert + ((p - u.px) * (v.wert - u.wert)) / (v.px - u.px) : NaN);
  return { X: gerade(a, b), Y: gerade(c, d) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-op-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/op-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: op-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "op-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        achsen: achsen(svg), kasten: zahl(svg.dataset.kasten),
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
        marken: [...svg.querySelectorAll("rect, circle, line, polygon, path, text")].filter((e) => Object.keys(e.dataset).length).map((e) => ({ ...e.dataset, was: e.tagName, fuell: e.getAttribute("fill"), inhalt: e.textContent,
          box: (({ x, y, width, height }) => ({ x0: x, x1: x + width, y0: y, y1: y + height }))(e.getBBox()),
          ...Object.fromEntries(["x", "y", "width", "height", "cx", "cy", "x1", "y1", "x2", "y2"].filter((n) => e.hasAttribute(n)).map((n) => [n, zahl(e.getAttribute(n))])) })),
        kreise: [...svg.querySelectorAll("circle")].map((c) => [zahl(c.getAttribute("cx")), zahl(c.getAttribute("cy")), zahl(c.getAttribute("r"))]),
        rahmen: [...svg.querySelectorAll("rect[data-bild]")].map((c) => ({ bild: c.dataset.bild, x: zahl(c.getAttribute("x")), b: zahl(c.getAttribute("width")), m: zahl(c.getAttribute("y")) + zahl(c.getAttribute("height")) / 2 })),
        // Teile des Ohrs und ihre Nummern: in Bildpunkten der Anzeige, denn die Teile stehen in einer verkleinerten Gruppe.
        ohr: [...svg.querySelectorAll("[data-ohrteil]")].map((e) => { const b = e.getBoundingClientRect(); return { nr: e.dataset.ohrteil, x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }; }),
        stationen: [...svg.querySelectorAll("[data-station]")].map((e) => { const b = e.getBoundingClientRect(); return { nr: e.dataset.station, x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 }; }),
        linien: [...svg.querySelectorAll("line")].map((l) => ({ breit: zahl(l.getAttribute("stroke-width")), ...Object.fromEntries(["x1", "y1", "x2", "y2"].map((n) => [n, zahl(l.getAttribute(n))])) })),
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
        merkmale: [...document.querySelectorAll(".loesung span")].filter((e) => Object.keys(e.dataset).length && !e.classList.contains("w")).map((e) => ({ ...e.dataset, text: e.textContent.trim() })),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-op${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-op${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-7/optische-phaenomene/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-7/optische-phaenomene/${seite}-arbeitsblatt-loesung.pdf` };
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
    // Aus den Abbildungen des Arbeitsblatts selbst bestimmt, in Kästchen, Grad oder Messwerten.
    BILD = {};
    const marke = (b, name) => b.marken.filter((m) => name in m);
    const kurve = (b, art) => (b.kurven.find((c) => c.art === art) || { punkte: [] }).punkte;
    if (A.abb.spiegel) { const [p, q] = kurve(A.abb.spiegel, "ein"); BILD.einfall = Math.atan2(q[0] - p[0], q[1] - p[1]) / GRAD; }
    if (A.abb.diamant) {
      const z = A.aufgaben[7].roh.split("\n").map((t) => t.trim().split(/\t/).map((c) => c.trim())), r = (kopf) => (z.find((t) => t.length > 3 && t[0].startsWith(kopf)) || []).slice(1).map(zahlAus);
      const b = r("Brechungswinkel");
      BILD.messreihe = r("Einfallswinkel").map((a, i) => [a, b[i]]);
    }
    if (A.abb.loch) {
      const b = A.abb.loch, g = marke(b, "gegenstand")[0], sch = marke(b, "schirm")[0], wand = b.linien.filter((l) => l.x1 === l.x2 && l.breit === 0.6 && l.x1 !== sch.x1);
      const loch = [wand[0].x1, (Math.max(...wand.map((l) => Math.min(l.y1, l.y2))) + Math.min(...wand.map((l) => Math.max(l.y1, l.y2)))) / 2];
      BILD.loch = { g, sch, loch, enden: [g.y1, g.y2].map((y) => beiX([g.x1, y], loch, sch.x1)) };
      BILD.lochbild = Math.abs(BILD.loch.enden[0] - BILD.loch.enden[1]) / b.kasten;
    }
    if (A.abb.linse) {
      const b = A.abb.linse, achse = marke(b, "achse")[0].y1, box = marke(b, "linse")[0].box, xl = (box.x0 + box.x1) / 2, g = marke(b, "gegenstand")[0], F = marke(b, "brennpunkt").sort((p, q) => p.cx - q.cx);
      const spitze = [g.x1, g.y2 - 2.4], bild = schnitt([xl, spitze[1]], [F[1].cx, achse], spitze, [xl, achse]);
      Object.assign(BILD, { linse: { achse, xl, spitze, F, bild }, bildweite: (bild[0] - xl) / b.kasten, bildgroesse: (bild[1] - achse) / b.kasten });
    }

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
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["physik", "physik-klasse-7", "lehrkraft"])));
      await oeffne(page, `/physik/klasse-7/optische-phaenomene/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js op`);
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
      // Auch der abgeschriebene Teil jeder Rechnung muss stimmen („3,2 N − 1,9 N = 1,3 N“), auf der Lösung wie auf der Seite selbst.
      const wieviele = { lichtausbreitung: [8, 6], linsen: [8, 6], farben: [7, 5] }[seite], html = fs.readFileSync(path.join(WURZEL, `physik/klasse-7/optische-phaenomene/${seite}.html`), "utf-8");
      const seitentext = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ¦ ").replace(/<sup>/g, "^").replace(/<br>|<\/?(?:p|li|td|th|div|tr|h\d)[^>]*>/g, " ¦ ").replace(/<[^>]+>/g, "");
      [[Object.values(L.loesungsteile).join(" ¦ "), "Lösungsblatt"], [seitentext, "Seite"]].forEach(([t, name], i) => {
        const g = pruefeGleichungen(t.replace(/\s+/g, " "));
        pruefe(g.gezaehlt >= wieviele[i], `${wo}, ${name}: nur ${g.gezaehlt} Zahlengleichungen gefunden`);
        for (const f of g.falsch) pruefe(false, `${wo}, ${name}: „${f}“ stimmt nicht`);
      });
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
      const punkte = (abb) => inWelt(abb, abb.messpunkte).sort((u, v) => u[0] - v[0]);
      const glatt = (s) => s.replace(/\s+/g, " ");
      const weltL = (abb, art) => inWelt(abb, kurve(abb, art));
      // An jeder beschrifteten Linie steht wirklich ihr Wert: waagerechte Linien neben sich, senkrechte unter sich.
      for (const B of [A, L]) for (const [name, abb] of Object.entries(B.abb)) for (const r of ["x", "y"]) for (const l of abb.achsen[r])
        pruefe(abb.woerter.some((t) => nahe(t[r], l.px, r === "x" ? 0.05 : 1) && /^−?[\d.]+(,\d+)?$/.test(t.text) && nahe(zahlAus(t.text), l.wert, 1e-9)), `${wo}, Abbildung ${name}: neben der ${r}-Linie ${l.wert} steht nicht ihr Wert`);
      const zeilen = (i) => A.aufgaben[i].roh.split("\n").map((z) => z.trim().split(/\t/).map((c) => c.replace(/\s+/g, " ").trim()));
      const reihe = (i, kopf, n = 0) => (zeilen(i).filter((z) => z[0] === kopf)[n] || []).slice(1).map(zahlAus);
      const werteVon = (art) => L.werte.filter((w) => w.art === art);
      const merkmal = (name) => L.merkmale.filter((m) => name in m);
      const tabelle = (i, erste) => zeilen(i).filter((z) => erste.test(z[0]));
      // Die Gitterweite stimmt mit der Angabe überein, und im Arbeitsblatt steht kein Strahl der Lösung.
      for (const B of [A, L]) for (const [name, abb] of Object.entries(B.abb)) if (abb.kasten) {
        const x = marke(abb, "gitter").filter((l) => l.gitter === "x").map((l) => l.x1).sort((p, q) => p - q);
        pruefe(x.length > 5 && x.slice(1).every((v, i) => nahe(v - x[i], abb.kasten, 0.01)), `${wo}, Abbildung ${name}: die Kästchen sind nicht überall ${abb.kasten} mm breit`);
      }
      const nurDort = (name, erlaubt = []) => pruefe(A.abb[name].kurven.every((c) => erlaubt.includes(c.art)) && L.abb[name].kurven.length > A.abb[name].kurven.length, `${wo}, Abbildung ${name}: die Lösung steht schon auf dem Arbeitsblatt (${A.abb[name].kurven.map((c) => c.art)}), oder sie fehlt im Lösungsblatt`);
      const text = (name, wert) => (merkmal(name).find((m) => m[name] === String(wert)) || {}).text;
      const abstand = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

      if (seite === "lichtausbreitung") {
        // Sehen: von der Lampe zum Buch, vom Buch ins Auge.
        const orte = L.abb.sehen.textXY, naechster = (p) => Object.keys(orte).sort((a, b) => abstand(p, orte[a]) - abstand(p, orte[b]))[0];
        const pf = marke(L.abb.sehen, "weg").map((l) => [naechster([l.x1, l.y1]), naechster([l.x2, l.y2])].join("-"));
        pruefe(pf.join() === "Lampe-Buch,Buch-Auge" && !marke(A.abb.sehen, "weg").length, `${wo}: der Weg des Lichts ist ${pf.join()}`);
        for (const [n, q] of [["Sonne", 1], ["Mond", 0], ["Handy-Display", 1], ["Fahrrad-Reflektor", 0], ["Glühwürmchen", 1], ["Schulheft", 0]]) pruefe(text("quelle", n) === (q ? "ja" : "nein") && A.aufgaben[0].text.includes(n), `${wo}: ${n} leuchtet ${q ? "" : "nicht "}selbst`);
        // Lichtfleck: Maße der Zeichnung wie im Text, Randstrahlen gehen genau an den Kanten der Blende vorbei.
        for (const B of [A, L]) {
          const b = B.abb.fleck, cm = 3 / b.kasten, [lx, ly] = b.kreise[0], bl = marke(b, "blende"), sch = marke(b, "schirm")[0];
          const kanten = [bl.find((l) => l.blende === "oben").y2, bl.find((l) => l.blende === "unten").y1];
          pruefe(nahe((kanten[1] - kanten[0]) * cm, 3, 0.02) && nahe((bl[0].x1 - lx) * cm, 12, 0.02) && nahe((sch.x1 - lx) * cm, 48, 0.02) && nahe((kanten[0] + kanten[1]) / 2, ly, 0.02), `${wo}: Blende oder Schirm sind nicht dort gezeichnet, wo der Text sie nennt`);
          if (B === A) continue;
          ["oben", "unten"].forEach((n, i) => { const k = kurve(b, n); pruefe(k.length === 2 && abstand(k[0], [lx, ly]) < 0.02 && nahe(beiX(k[0], k[1], bl[0].x1), kanten[i], 0.03) && nahe(k[1][0], sch.x1, 0.02), `${wo}: der Randstrahl ${n} streift die Blende nicht`); });
          const f = marke(b, "fleck")[0];
          pruefe(nahe(Math.abs(f.y1 - f.y2) * cm, 12, 0.03) && nahe(f.y1, kurve(b, "oben")[1][1], 0.02), `${wo}: der gezeichnete Lichtfleck ist ${(Math.abs(f.y1 - f.y2) * cm).toFixed(2)} cm breit`);
        }
        nurDort("fleck");
        pruefe(reihe(2, "Lampe – Figur in cm").join() === werteVon("schatten").map((w) => w.gegeben.g).join(), `${wo}: die Schatten gehören nicht zu den Abständen der Tabelle`);
        // Zwei Lampen: Für jede Stelle wird zur Lampe zurückverfolgt, ob der Gegenstand im Weg steht.
        {
          const b = A.abb.schatten, lampen = b.kreise.filter((k) => nahe(k[2], 1.5, 0.01)).sort((p, q) => p[1] - q[1]), g = marke(b, "gegenstand")[0], gx = g.x + g.width / 2, sch = marke(b, "schirm")[0];
          const stellen = b.kreise.filter((k) => nahe(k[0], sch.x1, 0.01) && nahe(k[2], 0.8, 0.01)).sort((p, q) => p[1] - q[1]);
          pruefe(lampen.length === 2 && stellen.length === 3, `${wo}: in Abb. 3 fehlen Lampen oder Stellen`);
          stellen.forEach((s, i) => {
            const nr = marke(b, "stelle").slice().sort((p, q) => Math.abs(p.y - s[1]) - Math.abs(q.y - s[1]))[0].inhalt;
            const frei = lampen.map((l) => { const y = beiX(l, s, gx); return y < g.y - 0.3 || y > g.y + g.height + 0.3; }), soll = frei[0] && frei[1] ? "beide" : frei[0] ? "von der oberen" : frei[1] ? "von der unteren" : "von keiner";
            pruefe(Number(nr) === i + 1 && text("licht", nr) === soll, `${wo}: an Stelle ${nr} kommt Licht ${soll}, die Lösung sagt „${text("licht", nr)}“`);
          });
          const k = L.abb.schatten.kurven;
          pruefe(k.length === 4 && ["oben+", "oben-", "unten+", "unten-"].every((n) => { const c = kurve(L.abb.schatten, n), l = lampen[n.startsWith("oben") ? 0 : 1]; return abstand(c[0], l) < 0.02 && nahe(beiX(c[0], c[1], gx), n.endsWith("+") ? g.y : g.y + g.height, 0.05) && nahe(c[1][0], sch.x1, 0.02); }), `${wo}: die Strahlen der zwei Lampen streifen den Gegenstand nicht`);
          nurDort("schatten");
        }
        // Spiegel: Teilung vom Lot aus, der einfallende Strahl trifft genau den Nullpunkt, der reflektierte liegt spiegelbildlich.
        {
          const b = A.abb.spiegel, [p, q] = kurve(b, "ein"), r = kurve(L.abb.spiegel, "aus"), w = (x, y) => Math.atan2(x - q[0], q[1] - y) / GRAD;
          for (const t of marke(b, "teilung")) pruefe(nahe(w(t.x1, t.y1), Number(t.teilung), 0.1), `${wo}: der Strich ${t.teilung}° des Winkelmessers sitzt bei ${w(t.x1, t.y1).toFixed(2)}°`);
          for (const t of b.woerter.filter((x) => /°$/.test(x.text))) pruefe(nahe(Math.abs(w(t.x, t.y - 0.9)), zahlAus(t.text.replace("°", "")), 1), `${wo}: die Zahl ${t.text} steht am Winkelmesser falsch`);
          pruefe(abstand(r[0], q) < 0.02 && nahe(r[1][0] - q[0], q[0] - p[0], 0.02) && nahe(r[1][1], p[1], 0.02), `${wo}: der reflektierte Strahl liegt nicht spiegelbildlich zum Lot`);
          nurDort("spiegel", ["ein"]);
        }
        // Spiegelbild: gleich weit hinter dem Spiegel; der Lichtweg trifft den Spiegel dort, wo Einfalls- und Reflexionswinkel gleich sind.
        {
          const ort = (b) => Object.fromEntries(marke(b, "ort").map((c) => [c.ort, [c.cx, c.cy]])), a = ort(A.abb.spiegelbild), l = ort(L.abb.spiegelbild), sx = marke(A.abb.spiegelbild, "spiegel")[0].x1;
          const weg = kurve(L.abb.spiegelbild, "weg"), lang = kurve(L.abb.spiegelbild, "verlaengert"), m = (p, q) => Math.abs((q[1] - p[1]) / (q[0] - p[0]));
          pruefe(!a.bild && l.bild && nahe(l.bild[0] - sx, sx - l.kerze[0], 0.02) && nahe(l.bild[1], l.kerze[1], 0.02), `${wo}: das Spiegelbild liegt nicht gleich weit hinter dem Spiegel`);
          pruefe(weg.length === 3 && abstand(weg[0], a.kerze) < 0.02 && nahe(weg[1][0], sx, 0.02) && abstand(weg[2], a.auge) < 0.02 && nahe(m(weg[0], weg[1]), m(weg[1], weg[2]), 0.003) && abstand(lang[1], l.bild) < 0.02 && nahe(beiX(weg[2], weg[1], l.bild[0]), l.bild[1], 0.05), `${wo}: der Weg des Lichts zum Spiegel passt nicht zum Reflexionsgesetz`);
          pruefe(nahe(((sx - a.kerze[0]) / A.abb.spiegelbild.kasten) * 0.5, 2, 0.01) && /2 m hinter dem Spiegel/.test(L.loesungsteile[7]), `${wo}: die Entfernung des Spiegelbilds in Metern stimmt nicht`);
          nurDort("spiegelbild");
        }
        // Diamant: Messreihe innerhalb von 0,3° der eigenen Rechnung; auf dem Blatt leer, in der Lösung Punkte und Kurve.
        pruefe(BILD.messreihe.length === 9 && BILD.messreihe.every(([a, b]) => nahe(diamant(a), b, 0.3)), `${wo}: die Messreihe am Diamanten passt nicht (${BILD.messreihe.join(" | ")})`);
        pruefe(!A.abb.diamant.messpunkte.length && !A.abb.diamant.kurven.length, `${wo}: im Koordinatensystem steht schon etwas`);
        punkte(L.abb.diamant).forEach(([x, y], i) => pruefe(nahe(x, BILD.messreihe[i][0], 0.1) && nahe(y, BILD.messreihe[i][1], 0.05), `${wo}: der Messpunkt ${i + 1} liegt bei (${x.toFixed(1)} | ${y.toFixed(2)})`));
        pruefe(L.abb.diamant.messpunkte.length === 9 && weltL(L.abb.diamant, "diamant").length > 20 && weltL(L.abb.diamant, "diamant").every(([x, y]) => nahe(y, diamant(x), 0.05)), `${wo}: die Kurve zur Brechung stimmt nicht`);
        pruefe(/nur 12°/.test(L.loesungsteile[8]) && ablesen(BILD.messreihe, 30, 0, 1) === 12 && nahe(Math.asin(0.5 / 1.5) / GRAD, 19.5, 0.1), `${wo}: der Vergleich von Glas und Diamant stimmt nicht`);
        // Totalreflexion: eigene Grenzwinkel; der Weg in der Faser wechselt zwischen den Wänden, immer unter 30°.
        const zahl = { Wasser: 1.333, Glas: 1.5 };
        for (const m of merkmal("hinaus")) { const [st, a] = m.hinaus.split(" "); pruefe(m.text === (Math.sin(a * GRAD) * zahl[st] < 1 ? "ja" : "nein") && Math.abs(Math.asin(1 / zahl[st]) / GRAD - a) > 1.5 && A.aufgaben[8].text.includes(`${st}, ${a}°`), `${wo}: Licht im Stoff ${st} unter ${a}°: die Lösung sagt „${m.text}“`); }
        pruefe(merkmal("hinaus").length === 4, `${wo}: ${merkmal("hinaus").length} Fälle zur Totalreflexion`);
        {
          const k = kurve(L.abb.faser, "faser"), f = marke(L.abb.faser, "faser")[0], a = kurve(A.abb.faser, "faser");
          pruefe(a.length === 2 && k.length > 6 && k.slice(1).every((p, i) => nahe(Math.atan(Math.abs((p[1] - k[i][1]) / (p[0] - k[i][0]))) / GRAD, 30, 0.1)) && k.slice(1, -1).every((p, i) => nahe(p[1], i % 2 ? f.y + f.height : f.y, 0.02)) && nahe(k[k.length - 1][0], f.x + f.width, 0.02) && abstand(a[1], k[1]) < 0.02, `${wo}: der Weg des Lichts in der Faser stimmt nicht`);
        }
        // 100 Teile: warm wird, was am meisten absorbiert.
        const teileL = L.loesungsteile[5].split("\n").map((z) => z.split("\t").map((c) => c.trim())).filter((z) => z.length === 4 && /^\d+$/.test(z[1])).map((z) => [z[0], ...z.slice(1).map(Number)]);
        pruefe(teileL.length === 3 && teileL.every((z) => z[1] + z[2] + z[3] === 100) && merkmal("warm")[0].text === teileL.slice().sort((p, q) => q[2] - p[2])[0][0], `${wo}: die 100 Teile oder der wärmste Gegenstand stimmen nicht (${teileL.join(" | ")})`);
        pruefe(/120 : 40 = 3/.test(L.loesungsteile[10]) && /47,5°/.test(L.loesungsteile[10]) && /500 s/.test(L.loesungsteile[10]) && nahe(Math.asin(Math.sin(80 * GRAD) / 1.333) / GRAD, 47.5, 0.3), `${wo}: eine Zahl in „Finde den Fehler“ stimmt nicht`);
      }

      if (seite === "linsen") {
        // Lochkamera: Jeder Strahl läuft gerade durch das Loch; das Bild steht dort auf dem Kopf.
        const { g, sch, loch, enden } = BILD.loch, kl = L.abb.loch;
        ["spitze", "fuss"].forEach((n, i) => { const k = kurve(kl, n), y = i ? Math.max(g.y1, g.y2) : Math.min(g.y1, g.y2); pruefe(k.length === 2 && nahe(k[0][1], y, 0.02) && nahe(beiX(k[0], k[1], loch[0]), loch[1], 0.02) && nahe(k[1][0], sch.x1, 0.02), `${wo}: der Strahl von ${n} geht nicht durch das Loch`); });
        const bi = marke(kl, "bild")[0];
        pruefe(nahe(Math.min(bi.y1, bi.y2), Math.min(...enden), 0.02) && nahe(Math.max(bi.y1, bi.y2), Math.max(...enden), 0.02), `${wo}: das Bild der Lochkamera ist falsch gezeichnet`);
        nurDort("loch");
        pruefe([["hell", "heller"], ["scharf", "unschärfer"], ["gross", "größer"], ["weit", "dunkler"]].every(([n, t]) => text("loch", n) === t), `${wo}: wie sich das Bild der Lochkamera verändert, stimmt nicht`);
        // Bündel: 1 Kästchen = 2 cm; durch F, und an jeder Stelle der Tabelle so breit wie in der Lösung.
        {
          const b = L.abb.buendel, cm = 2 / b.kasten, F = marke(b, "brennpunkt")[0], ein = [-1, 0, 1].map((v) => kurve(b, `ein${v}`)), aus = [-1, 0, 1].map((v) => kurve(b, `aus${v}`)), xl = ein[0][1][0];
          pruefe(nahe((F.cx - xl) * cm, 12, 0.02) && nahe(Math.abs(ein[0][0][1] - ein[2][0][1]) * cm, 6, 0.02) && ein.every((k) => nahe(k[0][1], k[1][1], 0.01)) && aus.every((k) => abstand(k[1], [F.cx, F.cy]) < 0.02 && nahe(beiX(k[0], k[1], k[2][0]), k[2][1], 0.03)), `${wo}: das Bündel läuft nicht durch den Brennpunkt`);
          const breite = (a) => { const x = xl + a / cm, y = (k) => (x <= k[1][0] ? beiX(k[0], k[1], x) : beiX(k[1], k[2], x)); return Math.abs(y(aus[0]) - y(aus[2])) * cm; };
          const w = werteVon("buendel"), ab = reihe(1, "Abstand Linse – Schirm in cm");
          pruefe(ab.length === 4 && ab.every((a, i) => w[i].gegeben.a === a && nahe(zahlAus(w[i].anzeige), breite(a), 0.05)), `${wo}: die Breiten der Tabelle passen nicht zur Zeichnung (${ab.map(breite)})`);
          nurDort("buendel", ["ein-1", "ein0", "ein1"]);
        }
        // Konstruktion: Maße wie im Kopf der Aufgabe (g = 12, f = 4, G = 4 Kästchen), drei Strahlen in einem Punkt.
        {
          const { achse, xl, spitze, F, bild } = BILD.linse, k = A.abb.linse.kasten, b = L.abb.linse;
          pruefe(nahe((xl - spitze[0]) / k, 12, 0.02) && nahe((achse - spitze[1]) / k, 4, 0.5) && F.length === 2 && F.every((p, i) => nahe((p.cx - xl) / k, i ? 4 : -4, 0.02) && nahe(p.cy, achse, 0.02)), `${wo}: Gegenstand oder Brennpunkte stehen nicht auf dem Gitter`);
          const st = Object.fromEntries(["parallel", "mitte", "brennpunkt"].map((n) => [n, kurve(b, n)]));
          pruefe(Object.values(st).every((c) => c.length === 3 && nahe(c[0][0], spitze[0], 0.02) && nahe(c[1][0], xl, 0.02) && abstand(c[2], Object.values(st)[0][2]) < 0.02), `${wo}: die drei Strahlen treffen sich nicht in einem Punkt`);
          const top = st.parallel[0][1];
          pruefe(nahe((achse - top) / k, 4, 0.01) && nahe(st.parallel[1][1], top, 0.01) && nahe(beiX(st.parallel[1], st.parallel[2], F[1].cx), achse, 0.03) && nahe(st.mitte[1][1], achse, 0.01) && nahe(beiX(st.mitte[0], st.mitte[1], st.mitte[2][0]), st.mitte[2][1], 0.03) && nahe(beiX(st.brennpunkt[0], st.brennpunkt[1], F[0].cx), achse, 0.03) && nahe(st.brennpunkt[1][1], st.brennpunkt[2][1], 0.01), `${wo}: ein besonderer Strahl ist falsch gezeichnet`);
          pruefe(nahe(st.parallel[2][0], bild[0], 0.1) && nahe(marke(b, "bild")[0].x1, bild[0], 0.1), `${wo}: das Bild liegt nicht am Schnittpunkt der Strahlen`);
          nurDort("linse");
        }
        // Auge: Jeder Zeiger endet in seinem Teil; die Teile von links nach rechts sind Hornhaut, Augenlinse, Netzhaut, Sehnerv.
        {
          const b = A.abb.auge, teile = marke(b, "augenteil").sort((p, q) => (p.box.x0 + p.box.x1) - (q.box.x0 + q.box.x1)), zeiger = marke(b, "zeiger");
          ["Hornhaut", "Augenlinse", "Netzhaut", "Sehnerv"].forEach((n, i) => {
            const z = zeiger.find((m) => m.zeiger === teile[i].augenteil), { x0, x1, y0, y1 } = teile[i].box;
            pruefe(text("teil", teile[i].augenteil) === n && A.aufgaben[3].text.includes(n), `${wo}: Teil ${teile[i].augenteil} des Auges ist ${n}`);
            pruefe(z && z.x1 > x0 - 0.6 && z.x1 < x1 + 0.6 && z.y1 > y0 - 0.6 && z.y1 < y1 + 0.6, `${wo}: der Zeiger ${teile[i].augenteil} endet nicht am Teil ${n}`);
            const num = marke(b, "nummer").find((m) => m.nummer === teile[i].augenteil);
            pruefe(num && num.inhalt === teile[i].augenteil && abstand([num.x, num.y - 1], [z.x2, z.y2]) < 0.1, `${wo}: an Zeiger ${teile[i].augenteil} steht eine andere Nummer`);
          });
        }
        pruefe(text("auge", "buch") === "dick, kurz" && text("auge", "berge") === "flach, lang" && merkmal("fehler")[0].text === "kurzsichtig" && merkmal("treff")[0].text === "vor", `${wo}: Akkommodation oder Sehfehler stimmen nicht`);
        pruefe(/1 : 4 = 0,25, also 25 cm/.test(glatt(L.loesungsteile[5])) && /10 cm/.test(L.loesungsteile[6]), `${wo}: Brennweite zu −4 dpt oder der Nahpunkt fehlt`);
      }

      if (seite === "farben") {
        const NAMEN = ["Rot", "Orange", "Gelb", "Grün", "Blau", "Violett"];
        // Prisma: sechs Strahlen vom selben Punkt, die unteren stärker abgelenkt; die Namen stehen nur in der Lösung am Ende ihres Strahls.
        for (const B of [A, L]) {
          const b = B.abb.prisma, s = [1, 2, 3, 4, 5, 6].map((i) => kurve(b, `s${i}`)), weiss = kurve(b, "weiss");
          pruefe(s.every((k) => k.length === 3 && abstand(k[0], weiss[1]) < 0.02 && abstand(k[1], s[0][1]) < 0.02) && s.slice(1).every((k, i) => k[2][1] > s[i][2][1] + 3), `${wo}: der Fächer hinter dem Prisma stimmt nicht`);
          const namen = marke(b, "farbe");
          pruefe(B === A ? !namen.length && !b.texte.some((t) => NAMEN.includes(t)) : namen.length === 6 && namen.every((t, i) => t.inhalt === NAMEN[i] && nahe(t.y - 1, s[i][2][1], 0.1)), `${wo}: die Farbnamen am Prisma stehen falsch oder schon auf dem Arbeitsblatt`);
        }
        NAMEN.forEach((n, i) => pruefe(text("farbreihe", i + 1) === n, `${wo}: an Stelle ${i + 1} des Spektrums steht nicht ${n}`));
        // Farben von Gegenständen: was übrig bleibt, aus den Zahlen des Arbeitsblatts.
        const wort = { "": "schwarz", 0: "rot", 1: "grün", 2: "blau", "01": "gelb", "02": "magenta", 12: "cyan", "012": "weiß" };
        const sieht = (t) => { const m = Math.max(...t); return m <= 2 ? "fast schwarz" : wort[[0, 1, 2].filter((i) => t[i] >= 0.6 * m).join("")]; };
        const dinge = tabelle(1, /^(Zitrone|Gurke|Kreide)$/).map((z) => [z[0], ...z.slice(1, 4).map(Number)]);
        pruefe(dinge.length === 3, `${wo}: ${dinge.length} Gegenstände statt 3`);
        for (const [n, r, g, b] of dinge) for (const [l, t] of [["weiss", [r, g, b]], ["rot", [r, 0, 0]], ["gruen", [0, g, 0]]]) pruefe(text("ding", `${n} ${l}`) === sieht(t), `${wo}: ${n} sieht im Licht „${l}“ ${sieht(t)} aus, die Lösung sagt „${text("ding", `${n} ${l}`)}“`);
        pruefe(merkmal("kuehl")[0].text === dinge.slice().sort((p, q) => q[1] + q[2] + q[3] - (p[1] + p[2] + p[3]))[0][0], `${wo}: am wenigsten warm wird, was am meisten reflektiert`);
        // Filter: Gelb, Magenta und Cyan nehmen je eine Farbe weg, Rot, Grün und Blau je zwei.
        const DURCH = { Gelb: [0, 1], Magenta: [0, 2], Cyan: [1, 2], Rot: [0], Grün: [1], Blau: [2] }, gross = (t) => t[0].toUpperCase() + t.slice(1);
        pruefe(merkmal("filter").length === 3, `${wo}: ${merkmal("filter").length} Filterpaare`);
        for (const m of merkmal("filter")) { const [a, b] = m.filter.split(" "), r = DURCH[a].filter((i) => DURCH[b].includes(i)).join(""); pruefe(m.text === (r ? gross(wort[r]) : "kein Licht") && A.aufgaben[2].text.includes(`${a} und ${b}`), `${wo}: durch ${a} und ${b} kommt ${r ? wort[r] : "kein Licht"}, die Lösung sagt „${m.text}“`); }
        // Scheinwerfer: In welchen Kreisen liegt die Nummer?
        const kr = marke(A.abb.kreise, "scheinwerfer").sort((p, q) => NAMEN.indexOf(p.scheinwerfer) - NAMEN.indexOf(q.scheinwerfer)), nummern = marke(A.abb.kreise, "flaeche");
        pruefe(kr.map((c) => c.scheinwerfer).join() === "Rot,Grün,Blau" && nummern.length === 4, `${wo}: die Scheinwerfer oder Nummern in Abb. 2 fehlen`);
        for (const n of nummern) {
          const ab = kr.map((c) => c.box && (c.box.x1 - c.box.x0) / 2 - Math.hypot(n.x - c.cx, n.y - 1 - c.cy)), drin = [0, 1, 2].filter((i) => ab[i] > 0).join("");
          pruefe(n.inhalt === n.flaeche && ab.every((x) => Math.abs(x) > 1.5) && drin.length > 1 && text("mischung", n.flaeche) === gross(wort[drin]), `${wo}: an Stelle ${n.flaeche} mischt sich ${wort[drin]}, die Lösung sagt „${text("mischung", n.flaeche)}“`);
        }
        for (const c of kr) pruefe(A.abb.kreise.woerter.some((t) => t.text === c.scheinwerfer && kr.every((d) => (Math.hypot(t.x - d.cx, t.y - 1 - d.cy) < 15) === (d === c))), `${wo}: „${c.scheinwerfer}“ steht nicht in seinem eigenen Kreis`);
        // Leuchtpunkte: fünf Spalten ein/aus.
        const p = tabelle(3, /^(Rot|Grün|Blau)$/).filter((z) => z.length > 3).map((z) => z.slice(1));
        pruefe(p.length === 3 && p[0].length === 5 && merkmal("pixel").length === 5, `${wo}: die Tabelle der Leuchtpunkte fehlt`);
        for (let i = 0; i < 5; i++) { const w = gross(wort[[0, 1, 2].filter((k) => p[k][i] === "ein").join("")]); pruefe(text("pixel", i + 1) === w, `${wo}: Bildpunkt ${i + 1} ist ${w}, die Lösung sagt „${text("pixel", i + 1)}“`); }
        // Zapfen: Rot + Grün gibt dieselben Signale wie reines Gelb; ohne Grünzapfen sind genau zwei Lichter gleich.
        const zl = tabelle(4, /^(rotes Licht|grünes Licht|blaues Licht|reines Gelb)$/).map((z) => [z[0], ...z.slice(1).map(Number)]), S = Object.fromEntries(zl.map(([n, ...w]) => [n, w]));
        const sum = (a, b) => S[a].map((x, i) => x + S[b][i]);
        pruefe(zl.length === 4 && sum("rotes Licht", "grünes Licht").join() === S["reines Gelb"].join(), `${wo}: rotes und grünes Licht zusammen ergeben nicht die Signale von reinem Gelb`);
        pruefe(werteVon("signal").map((w) => zahlAus(w.anzeige)).join() === [...sum("rotes Licht", "grünes Licht"), ...sum("grünes Licht", "blaues Licht")].join(), `${wo}: die Summen der Signale stimmen nicht`);
        const gleichE = zl.flatMap((a, i) => zl.slice(i + 1).filter((b) => a[1] === b[1] && a[3] === b[3]).map((b) => `${a[0]} und ${b[0]}`));
        pruefe(gleichE.length === 1 && merkmal("blind")[0].text === gleichE[0], `${wo}: ohne Grünzapfen sind gleich: ${gleichE.join("; ")}`);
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
