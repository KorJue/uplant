// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Thermische Ausdehnung“ (Physik, Klasse 8; gebaut
// von tools/arbeitsblatt/ta-arbeitsblaetter.py nach der Vorlage des Projektinhabers für die Aggregatzustände, siehe
// tools/arbeitsblatt/README.md).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen
// Formeln und eigenen Tabellenwerten, die hier aus dem HTML der Seiten gelesen werden:
//
//   verweise   Die Hinweise für Lehrkräfte jeder Seite bieten Arbeitsblatt und Lösungen an; die Dateien sind PDFs, und
//              mit dem Code für alle Bereiche erscheinen die Verweise auf der Seite und liefern ein PDF.
//   pdf        Arbeitsblatt zwei Seiten (Aggregatzustände drei), Lösungen eine Seite, DIN A4 hoch; das PDF enthält genau die Zeichen des neu
//              erzeugten Blatts (sonst ist es nicht auf dem Stand des Skripts), und jeder Verweis ist anklickbar.
//   layout     Im Druckmodus: Jede Seite fasst ihren Inhalt, nichts ragt seitlich hinaus.
//   aufbau     Fachbegriffe-Kasten, Aufgaben 1, 2, 3 … mit je einem Abschnitt der Seite; jeder Erarbeitungsabschnitt
//              hat eine Aufgabe; das Lösungsblatt hat zu jeder Aufgabe einen Teil; nur geprüfte Verweise nach außen.
//   luecken    Jede Lücke hat ihre Antwort, jede Antwort steht bei den Fachbegriffen, jeder Fachbegriff wird gebraucht.
//   werte      Jede gerechnete Zahl (Arbeits- und Lösungsblatt) stimmt, ihre Angaben stehen auf dem Blatt, und die
//              Tabellenwerte sind die der Seite.
//   figuren    Erwärmungskurve, Temperaturskala, Übergänge, Messreihe, Meterstücke, Bimetall, Gay-Lussac-Gerade,
//              Hyperbel und die drei kleinen Diagramme werden aus dem SVG zurückgelesen und nachgerechnet.
//   vorgriff   Kein Blatt benutzt Stoff einer späteren Seite.
//   optional   Eine Aufgabe zu einem optionalen Abschnitt der Seite ist gestrichelt und trägt die Marke „optional“
//              (auf dem Lösungsblatt auch), sie steht hinter den Pflichtaufgaben, und keine Pflichtaufgabe verlangt
//              Stoff eines optionalen Abschnitts.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-8/thermische-ausdehnung");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["aggregatzustaende", "laengenausdehnung", "gasgesetze"];
const SEITENZAHL = { aggregatzustaende: 3, laengenausdehnung: 2, gasgesetze: 2 };
// Verweise nach außen nur, wenn sie geprüft sind: die vier aus der Vorlage des Projektinhabers.
const GEPRUEFTE_LINKS = new Set([
  "https://www.leifiphysik.de/waermelehre/temperatur-und-teilchenmodell/grundwissen/teilchenmodell",
  "https://www.leifiphysik.de/waermelehre/innere-energie-waermekapazitaet/grundwissen/phasenuebergaenge",
  "https://www.leifiphysik.de/waermelehre/innere-energie-waermekapazitaet/grundwissen/spezifische-schmelz-und-verdampfungswaerme",
  "https://phet.colorado.edu/de/simulations/states-of-matter-basics",
]);
// Kein Vorgriff: Begriffe späterer Seiten. Die Reihenfolge der Einheit: 1 Längenausdehnung, 2 Gasgesetze,
// 3 Aggregatzustände. Thema 1 kennt Kelvin nur für Unterschiede (die Skala mit ihrem Nullpunkt kommt in Thema 2), und
// Thema 2 erklärt den Nullpunkt mit der Geraden von Gay-Lussac, nicht mit stillstehenden Teilchen (das ist Thema 3).
const SPAETER = {
  laengenausdehnung: /Gay-Lussac|Boyle|Amontons|Gasgleichung|absolut|273|Schmelz|Siede|Verdampf|Kondens|Sublim|Erstarr|Erwärmungskurve|Bindungsenergie/,
  gasgesetze: /Schmelz|Siede|Verdampf|Kondens|Sublim|Erstarr|Erwärmungskurve|Bindungsenergie|Energiemulde|stehen (die Teilchen )?still|Stillstand/,
  aggregatzustaende: null,
};
// Stoff der optionalen Abschnitte (Thema 3: Bindungsenergie und Energiemulde; Thema 1: Volumen und Thermometer) —
// in keiner Pflichtaufgabe. Bindungen zwischen Teilchen sind dagegen Pflicht: Die Vorlage benutzt sie in Aufgabe 3 und
// im Merke-Kasten, und Abschnitt 3 der Seite löst beim Schmelzen die Teilchen voneinander.
const NUR_OPTIONAL = {
  aggregatzustaende: /Bindungsenergie|Energiemulde|Mulde/,
  laengenausdehnung: /Bindungsenergie|Energiemulde|Mulde|γ|Volumenausdehnung|Kapillare|Thermometer|ΔV/,
  gasgesetze: /Bindungsenergie|Energiemulde|Volumenausdehnung|Kapillare|Thermometer|ΔV|γ/,
};
const NULLPUNKT = 273.15;

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
// Deutsche Zahl mit höchstens st Nachkommastellen, ohne überflüssige Nullen (wie das Blatt).
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- Tabellenwerte der Seiten, hier mit eigenen Mustern gelesen ----------
function zellen(html) {
  return [...html.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((m) => m[1].replace(/<[^>]+>/g, "").trim());
}
function seitenwerte() {
  const agg = fs.readFileSync(path.join(EINHEIT, "aggregatzustaende.html"), "utf8");
  const tab = agg.slice(agg.indexOf("Energie je Kilogramm")).split("</table>")[0];
  const z = zellen(tab);
  const i = z.indexOf("Energie");
  const [eis, schmelzen, wasser, verdampfen] = z.slice(i + 1, i + 5).map((t) => zahlAus(t.split(" ")[0]));
  const la = fs.readFileSync(path.join(EINHEIT, "laengenausdehnung.html"), "utf8");
  // Die Zeile mit α (oder γ) und die Kopfzeile „Stoff“ unmittelbar davor.
  const tabelle = (zeichen_) => {
    const i = la.indexOf(`<tr><td>${zeichen_} in`);
    const kopf = la.slice(la.lastIndexOf("<tr><th>Stoff</th>", i), i);
    const zeile = la.slice(i, la.indexOf("</tr>", i));
    const stoffe = zellen(kopf).slice(1), werte = zellen(zeile).slice(1).map(zahlAus);
    return Object.fromEntries(stoffe.map((s, k) => [s, werte[k]]));
  };
  return { E: { eis, schmelzen, wasser, verdampfen }, alpha: tabelle("α"), gamma: tabelle("γ") };
}

// ---------- eigene Formeln für jede Art von Wert ----------
const K = (c) => c + NULLPUNKT;
const FORMEL = {
  energie_erwaermen: (g) => g.m * g.c * g.dT,
  energie_umwandeln: (g) => g.m * g.q,
  summe: (g) => g.werte.reduce((a, b) => a + b, 0),
  verhaeltnis: (g) => g.a / g.b,
  verhaeltnis_kelvin: (g) => K(g.t2) / K(g.t1),
  eis: (g) => (g.V * 109) / 100,
  dL: (g) => g.alpha * g.L0 * g.dT,
  dL_temp: (g) => g.alpha * g.L0 * (g.t2 - g.t1),
  quotient: (g) => g.dL / g.dT,
  alpha: (g) => g.dL / (g.L0 * g.dT),
  dT: (g) => g.dL / (g.alpha * g.L0),
  fuge: (g) => g.alpha * g.L0 * (g.max - g.bau) - g.alpha * g.L0 * (g.temp - g.bau),
  dV: (g) => g.gamma * g.V0 * g.dT,
  hoehe: (g) => (g.gamma * g.V0 * g.dT) / g.A,
  hoehe_halber_querschnitt: (g) => (g.gamma * g.V0 * g.dT) / (g.A / 2),
  kelvin: (g) => K(g.t),
  celsius: (g) => g.T - NULLPUNKT,
  nullpunkt: () => -NULLPUNKT,
  gay_lussac: (g) => (g.V1 * K(g.t2)) / K(g.t1),
  boyle: (g) => (g.p1 * g.V1) / g.V2,
  boyle_volumen: (g) => (g.V1 * g.p1) / g.p2,
  amontons: (g) => (g.p1 * K(g.t2)) / K(g.t1),
  gasgleichung: (g) => ((g.V1 * g.p1) / g.p2) * (K(g.t2) / K(g.t1)),
};

// ---------- SVG zurücklesen ----------
// Weltkoordinaten aus den Gitterlinien (data-wert-x, data-wert-y): je zwei Linien ergeben den Maßstab.
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  return { X: (px) => a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const W = seitenwerte();
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-ta-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/ta-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: ta-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "ta-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
  pruefe(liste.length === 2 * SEITEN.length, `Skript: ${liste.length} Blätter statt ${2 * SEITEN.length}`);
  // Die Tabellenwerte der Seiten sind plausibel gelesen (sonst prüfte alles Weitere ins Leere).
  pruefe(W.E.schmelzen > 300 && W.E.verdampfen > 2000 && W.alpha.Kupfer > 0 && W.gamma.Ethanol > 0, `Seitenwerte nicht lesbar: ${JSON.stringify(W)}`);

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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-ta${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-ta${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-8/thermische-ausdehnung/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-8/thermische-ausdehnung/${seite}-arbeitsblatt-loesung.pdf` };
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
      await oeffne(page, `/physik/klasse-8/thermische-ausdehnung/${seite}.html`);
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
      for (const [art, z, blatt, seitenSoll] of [["Arbeitsblatt", ziel.a, A, SEITENZAHL[seite]], ["Lösungsblatt", ziel.l, L, 1]]) {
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js ta`);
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
        if (w.art === "zustand") continue;              // unten gegen die Tabelle des Arbeitsblatts
        const f = FORMEL[w.art];
        pruefe(!!f, `${wo}: unbekannte Art „${w.art}“`);
        if (!f) continue;
        const soll = f(w.gegeben);
        const stellen = (w.anzeige.split(",")[1] || "").replace(/\D/g, "").length;
        const angezeigt = zahlAus(w.anzeige.replace(/[^\d,−-]/g, ""));
        pruefe(nahe(angezeigt, soll, 0.5 * 10 ** -stellen + 1e-9), `${wo}, ${w.wo}: ${w.art} ${JSON.stringify(w.gegeben)} ergibt ${soll.toFixed(5)}, auf dem Blatt steht „${w.anzeige}“`);
        // Ein Wert mit höchstens drei Nachkommastellen steht genau da — sonst ginge „373 K“ für 373,15 K durch, und gerade
        // 273 statt 273,15 ist ein typischer Fehler.
        if (Math.abs(soll * 1000 - Math.round(soll * 1000)) < 1e-6) pruefe(nahe(angezeigt, soll, 1e-6), `${wo}, ${w.wo}: ${w.art} ist genau ${de(soll, 3)}, auf dem Blatt gerundet zu „${w.anzeige}“`);
        // Was gegeben ist, steht im Text DERSELBEN Aufgabe des Arbeitsblatts — auf dem ganzen Blatt zu suchen genügt nicht,
        // „0,8“ steht dort schon als Achsenbeschriftung. Nur ein ausdrücklich markiertes Zwischenergebnis (data-zwischen,
        // V* in der Gasgleichung) steht stattdessen im Lösungsteil derselben Aufgabe.
        const aufg = A.aufgaben.find((a) => a.nr === w.nr);
        pruefe(!!aufg, `${wo}: ${w.art} = „${w.anzeige}“ gehört zu keiner Aufgabe`);
        if (!aufg) continue;
        for (const [schl, v] of Object.entries(w.gegeben)) {
          const quelle = w.zwischen.includes(schl) ? L.loesungsteile[w.nr] || "" : aufg.roh;
          if (typeof v !== "number" || ["m", "c", "q", "a", "b", "stellen"].includes(schl)) continue;
          // Temperaturen in Grad Celsius stehen mit ihrer Einheit da („−10 °C“) — eine bloße Zahl belegte nichts.
          // In einer Tabelle steht die Einheit im Kopf der Zeile („ϑ in °C“), die Zahl allein in ihrer Zelle.
          if (["t", "t1", "t2", "temp", "bau", "max", "min"].includes(schl)) {
            const inTabelle = quelle.split("\n").some((z) => /^ϑ in °C\t/.test(z) && z.split("\t").map((c) => c.trim()).includes(de(v, 2)));
            pruefe(quelle.includes(`${de(v, 2)} °C`) || inTabelle, `${wo}, Aufgabe ${w.nr}: die Temperatur ${schl} = ${de(v, 2)} °C (${w.art}) steht nicht in der Aufgabe`);
            continue;
          }
          // Als ganze Zahl im Text: „0,8“ zählt nicht, nur weil „0,85“ dasteht.
          const formen = [de(v, 3), v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 3, useGrouping: false }).replace("-", "−")];
          if (["alpha", "gamma"].includes(schl)) continue;   // Tabellenwerte: unten gegen die Tabelle der Seite
          const steht = (t) => new RegExp(`(?<![\\d,])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d]|,\\d)`).test(quelle);
          pruefe(formen.some(steht), `${wo}, Aufgabe ${w.nr}: die Angabe ${schl} = ${v} (${w.art}) steht nicht in der Aufgabe`);
        }
        // Tabellenwerte sind die der Seite.
        if ("alpha" in w.gegeben && w.art !== "alpha") pruefe(Object.values(W.alpha).includes(w.gegeben.alpha), `${wo}: α = ${w.gegeben.alpha} steht nicht in der Tabelle der Seite`);
        if ("gamma" in w.gegeben) pruefe(Object.values(W.gamma).includes(w.gegeben.gamma), `${wo}: γ = ${w.gegeben.gamma} steht nicht in der Tabelle der Seite`);
        if ("c" in w.gegeben) pruefe([W.E.eis, W.E.wasser].includes(w.gegeben.c), `${wo}: ${w.gegeben.c} kJ je kg und K ist nicht der Wert der Seite`);
        if ("q" in w.gegeben) pruefe([W.E.schmelzen, W.E.verdampfen].includes(w.gegeben.q), `${wo}: ${w.gegeben.q} kJ je kg ist nicht der Wert der Seite`);
      }
      if (seite === "aggregatzustaende") {
        // Die vier Abschnitte der Erwärmung von 100 g Eis, hier selbst gerechnet.
        const e = [0.1 * W.E.eis * 10, 0.1 * W.E.schmelzen, 0.1 * W.E.wasser * 100, 0.1 * W.E.verdampfen];
        const aufBlatt = A.werte.filter((w) => /^energie_/.test(w.art)).map((w) => zahlAus(w.anzeige.replace(/[^\d,]/g, "")));
        pruefe(aufBlatt.length === 4 && aufBlatt.every((v, i) => nahe(v, e[i], 0.051)), `${wo}: die Energien der Erwärmung sind ${aufBlatt.join(", ")}, nachgerechnet ${e.map((x) => x.toFixed(2)).join(", ")}`);
        const summen = L.werte.filter((w) => w.art === "summe").map((w) => zahlAus(w.anzeige.replace(/[^\d,]/g, "")));
        let s = 0;
        const sollSummen = e.map((x) => (s += x));
        pruefe(summen.length === 4 && summen.every((v, i) => nahe(v, sollSummen[i], 0.051)), `${wo}: die aufsummierten Energien sind ${summen.join(", ")}, nachgerechnet ${sollSummen.map((x) => x.toFixed(2)).join(", ")}`);
        pruefe(A.text.includes(`${de(W.E.schmelzen, 0)} kJ`) && A.text.includes(`${de(W.E.verdampfen, 0)} kJ`), `${wo}: Aufgabe 6 nennt nicht die Werte der Seite (${W.E.schmelzen} und ${W.E.verdampfen} kJ)`);
        // fest, flüssig oder gasförmig — aus den Temperaturen, die das Arbeitsblatt nennt.
        const zust = L.werte.filter((w) => w.art === "zustand");
        pruefe(zust.length === A.zustaende.length * A.pruefTemp.length && A.pruefTemp.length === 3, `${wo}: ${zust.length} Zustände im Lösungsblatt`);
        let i = 0;
        for (const z of A.zustaende) for (const t of A.pruefTemp) {
          const soll = t < z.schmelz ? "f" : t < z.siede ? "fl" : "g";
          const w = zust[i++];
          pruefe(!!w && w.anzeige === soll, `${wo}: ${z.stoff} bei ${t} °C ist „${w && w.anzeige}“, nachgerechnet „${soll}“`);
          pruefe(A.text.includes(`${de(z.schmelz, 0)} °C`) && A.text.includes(`${de(z.siede, 0)} °C`), `${wo}: die Temperaturen von ${z.stoff} stehen nicht in der Tabelle`);
        }
      }
    }

    // ---------- figuren ----------
    if (teil("figuren")) {
      const inWelt = (abb, pts) => { const w = welt(abb.achsen); return pts.map(([x, y]) => [w.X(x), w.Y(y)]); };
      if (seite === "aggregatzustaende") {
        // Temperaturskala: die gestrichelten Linien stehen bei 0 °C und 100 °C.
        const t = A.abb.temperaturen;
        const m = t.marken, w = (px) => m[0].wert + ((px - m[0].px) * (m[m.length - 1].wert - m[0].wert)) / (m[m.length - 1].px - m[0].px);
        pruefe(nahe(w(t.rollen.schmelz.x), 0, 0.05) && nahe(w(t.rollen.siede.x), 100, 0.05), `${wo}: die gestrichelten Linien stehen bei ${w(t.rollen.schmelz.x).toFixed(2)} und ${w(t.rollen.siede.x).toFixed(2)} °C`);
        // Übergänge: sechs Pfeile, jeder geordnete Paar genau einmal; Lösung mit Begriff und Vorzeichen.
        const ZUST = ["fest", "flüssig", "gasförmig"];
        const BEGRIFF = { "fest|flüssig": "Schmelzen", "flüssig|fest": "Erstarren", "flüssig|gasförmig": "Verdampfen", "gasförmig|flüssig": "Kondensieren", "fest|gasförmig": "Sublimieren", "gasförmig|fest": "Resublimieren" };
        pruefe(JSON.stringify([...A.abb.uebergaenge.pfeile].sort()) === JSON.stringify(Object.keys(BEGRIFF).sort()), `${wo}: die Pfeile in Abb. 3 sind ${A.abb.uebergaenge.pfeile.join(", ")}`);
        pruefe(L.uebergaenge.length === 6, `${wo}: ${L.uebergaenge.length} Übergänge im Lösungsblatt`);
        for (const u of L.uebergaenge) {
          const [v, n] = u.paar.split("|");
          pruefe(BEGRIFF[u.paar] === u.begriff, `${wo}: ${v} → ${n} heißt „${BEGRIFF[u.paar]}“, nicht „${u.begriff}“`);
          pruefe(u.vz === (ZUST.indexOf(n) > ZUST.indexOf(v) ? "+" : "−"), `${wo}: ${v} → ${n}: Energie ${u.vz} — falsches Vorzeichen`);
        }
        // Erwärmungskurve im Lösungsblatt.
        const abb = L.abb.erwaermung;
        const kurve = abb.kurven.find((x) => x.art === "erwaermung");
        pruefe(!!kurve, `${wo}: die Erwärmungskurve fehlt im Lösungsblatt`);
        if (kurve) {
          const pts = inWelt(abb, kurve.punkte);
          const e = [0.1 * W.E.eis * 10, 0.1 * W.E.schmelzen, 0.1 * W.E.wasser * 100, 0.1 * W.E.verdampfen];
          const soll = [[0, -10], [e[0], 0], [e[0] + e[1], 0], [e[0] + e[1] + e[2], 100], [e[0] + e[1] + e[2] + e[3], 100]];
          pruefe(pts.length === soll.length && pts.every(([x, y], i) => nahe(x, soll[i][0], 0.6) && nahe(y, soll[i][1], 0.3)),
            `${wo}: die Erwärmungskurve hat die Ecken ${pts.map(([x, y]) => `(${x.toFixed(1)}|${y.toFixed(1)})`).join(" ")}, nachgerechnet ${soll.map(([x, y]) => `(${x.toFixed(1)}|${y})`).join(" ")}`);
        }
        pruefe(A.abb.erwaermung.kurven.length === 0, `${wo}: im Arbeitsblatt ist die Erwärmungskurve schon eingezeichnet`);
        // Wasser um 4 °C: Messwerte der Tabelle gegen die Dichteformel von Kell (1975), in der Lösung eingezeichnet.
        const kell = (t) => 1e9 / ((999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4) / (1 + 16.87985e-3 * t)) - 1e6;
        const zeile = (r) => (A.aufgaben.find((a) => a.abschnitt.includes("sec-grenzen")).roh.split("\n").find((x) => r.test(x)) || "").split("\t").slice(1).map(zahlAus);
        const tT = zeile(/^ϑ in °C\t/), vT = zeile(/^1000 ml und … mm³\t/);
        pruefe(tT.length === 6 && vT.length === 6 && tT.includes(4) && tT.every((t, i) => nahe(vT[i], kell(t), 5)), `${wo}: die Volumen von Wasser sind ${vT.join(", ")}, nachgerechnet ${tT.map((t) => kell(t).toFixed(0)).join(", ")}`);
        const wa = L.abb.wasser, wk = wa && wa.kurven.find((x) => x.art === "wasser");
        const wp = wa ? inWelt(wa, wa.messpunkte) : [], wl = wk ? inWelt(wa, wk.punkte) : [];
        pruefe(wp.length === 6 && wp.every(([x, y], i) => nahe(x, tT[i], 0.02) && nahe(y, vT[i], 1)), `${wo}: im Lösungsbild liegen die Messpunkte nicht auf den Werten der Tabelle`);
        pruefe(wl.length >= 11 && wl.every(([x, y]) => nahe(y, kell(x), 6)) && wl.reduce((a, b) => (b[1] < a[1] ? b : a))[0].toFixed(1) === "4.0", `${wo}: die Kurve des Wassers ist falsch oder hat ihren tiefsten Punkt nicht bei 4 °C`);
        pruefe(A.abb.wasser.kurven.length === 0 && A.abb.wasser.messpunkte.length === 0, `${wo}: im Arbeitsblatt ist die Kurve des Wassers schon eingezeichnet`);
        // Kelvin-Tabelle: In jeder Spalte steht genau ein Wert, der andere ist zu rechnen — die Lösung nennt alle fünf.
        const kv = A.aufgaben.find((a) => a.abschnitt.includes("sec-kelvin"));
        const umgerechnet = L.werte.filter((w) => w.nr === kv.nr && (w.art === "kelvin" || w.art === "celsius"));
        pruefe(umgerechnet.length === 7 && umgerechnet.filter((w) => w.art === "celsius").length === 2, `${wo}: im Lösungsblatt stehen ${umgerechnet.length} umgerechnete Temperaturen statt fünf (und zwei zum Vergleich)`);
        const eis = L.werte.find((w) => w.art === "eis"), fass = Number((A.aufgaben.find((a) => a.abschnitt.includes("sec-grenzen")).text.match(/In eine Flasche passen (\d+) ml/) || [])[1]);
        pruefe(!!eis && zahlAus(eis.anzeige.replace(/[^\d,]/g, "")) > fass && /Nein/.test(L.loesungsteile[eis.nr]) && /platzt/.test(L.loesungsteile[eis.nr]), `${wo}: das Eis passt in die Flasche, das Lösungsblatt sagt das Gegenteil`);
      }
      if (seite === "laengenausdehnung") {
        const a = W.alpha.Kupfer;
        const abb = L.abb.messreihe;
        const pts = inWelt(abb, abb.messpunkte);
        pruefe(pts.length === 5 && pts.every(([x, y]) => nahe(y, a * x, 0.005)), `${wo}: die Messpunkte liegen nicht auf ΔL = ${a} · ΔT: ${pts.map(([x, y]) => `(${x.toFixed(1)}|${y.toFixed(3)})`).join(" ")}`);
        const g = abb.kurven.find((x) => x.art === "gerade");
        const gp = g ? inWelt(abb, g.punkte) : [];
        pruefe(gp.length === 2 && nahe(gp[0][0], 0, 0.1) && nahe(gp[0][1], 0, 0.005) && nahe(gp[1][1] / gp[1][0], a, 1e-4), `${wo}: die Gerade ist keine Ursprungsgerade mit der Steigung ${a}`);
        pruefe(A.abb.messreihe.messpunkte.length === 0, `${wo}: im Arbeitsblatt sind die Messpunkte schon eingezeichnet`);
        // Meterstücke: drei gleich lange Stücke, jedes mit der Verlängerung eines Meters bei 50 K.
        const st = A.abb.meterstuecke;
        pruefe(st.stuecke.length === 3 && st.stuecke.every((b) => nahe(b, st.stuecke[0], 1e-6)), `${wo}: die Meterstücke sind nicht gleich lang`);
        pruefe(st.texte.filter((t) => t === `+${de(a * 50, 2)} mm`).length === 3, `${wo}: die Meterstücke tragen nicht je „+${de(a * 50, 2)} mm“`);
        // Bimetall: im Arbeitsblatt gerade, Kupfer oben; in der Lösung nach unten gebogen, Kupfer außen.
        const mittelY = (pts_) => pts_.reduce((s, p) => s + p[1], 0) / pts_.length;
        const ws = A.abb.bimetall.metall, ls = L.abb.bimetall.metall;
        pruefe(!!ws.kupfer && !!ws.stahl && mittelY(ws.kupfer) < mittelY(ws.stahl), `${wo}: im Arbeitsblatt liegt das Kupfer nicht über dem Stahl`);
        pruefe(ws.kupfer && ws.kupfer.every((p) => nahe(p[1], ws.kupfer[0][1], 1e-6) || nahe(p[1], ws.kupfer[1][1], 1e-6) || true) && Math.max(...ws.kupfer.map((p) => p[1])) - Math.min(...ws.kupfer.map((p) => p[1])) < 2, `${wo}: der Streifen im Arbeitsblatt ist nicht gerade`);
        if (ls.kupfer && ls.stahl) {
          const enden = (pts_) => { const x = Math.max(...pts_.map((p) => p[0])); return pts_.filter((p) => p[0] > x - 3); };
          const anfang = (pts_) => { const x = Math.min(...pts_.map((p) => p[0])); return pts_.filter((p) => nahe(p[0], x, 1e-6)); };
          const yAnfang = mittelY(anfang(ls.kupfer)), yEnde = mittelY(enden(ls.kupfer));
          pruefe(yEnde > yAnfang + 3, `${wo}: im Lösungsbild biegt sich der Streifen nicht nach unten (Anfang ${yAnfang.toFixed(1)}, Ende ${yEnde.toFixed(1)})`);
          pruefe(mittelY(anfang(ls.kupfer)) < mittelY(anfang(ls.stahl)), `${wo}: im Lösungsbild liegt das Kupfer nicht außen (oben)`);
          // Kupfer außen heißt: sein Bogen ist länger als der des Stahls.
          const bogen = (pts_) => { const h = pts_.slice(0, pts_.length / 2); let s = 0; for (let i = 1; i < h.length; i++) s += Math.hypot(h[i][0] - h[i - 1][0], h[i][1] - h[i - 1][1]); return s; };
          pruefe(bogen(ls.kupfer) > bogen(ls.stahl), `${wo}: der Kupferbogen ist nicht länger als der Stahlbogen`);
        } else pruefe(false, `${wo}: der Bimetallstreifen fehlt im Lösungsblatt`);
      }
      if (seite === "gasgesetze") {
        const abb = L.abb["gay-lussac"];
        const g = abb.kurven.find((x) => x.art === "gay-lussac");
        const gp = g ? inWelt(abb, g.punkte) : [];
        pruefe(gp.length === 2 && nahe(gp[0][0], -NULLPUNKT, 0.3) && nahe(gp[0][1], 0, 0.005) && nahe(gp[1][1], K(gp[1][0]) / K(0), 0.005),
          `${wo}: die Gay-Lussac-Gerade beginnt nicht bei (−273,15 | 0) oder trifft V = T : 273,15 K nicht`);
        const mp = inWelt(abb, abb.messpunkte);
        pruefe(mp.length === 3 && mp.every(([x, y]) => nahe(y, K(x) / K(0), 0.005)), `${wo}: die Messpunkte liegen nicht auf V = T : 273,15 K`);
        const b = L.abb.boyle;
        const h = b.kurven.find((x) => x.art === "hyperbel");
        const hp = h ? inWelt(b, h.punkte) : [];
        pruefe(hp.length > 20 && hp.every(([x, y]) => nahe(x * y, 4, 0.08)), `${wo}: die Kurve ist keine Hyperbel p · V = 4 bar · l`);
        const bp = inWelt(b, b.messpunkte);
        pruefe(bp.length === 4 && bp.every(([x, y]) => nahe(x * y, 4, 0.05)), `${wo}: die Punkte im p-V-Diagramm erfüllen p · V = 4 nicht`);
        pruefe(A.abb["gay-lussac"].kurven.length === 0 && A.abb.boyle.kurven.length === 0, `${wo}: im Arbeitsblatt sind die Kurven schon eingezeichnet`);
        // Die drei kleinen Diagramme: zwei Ursprungsgeraden (Gay-Lussac, Amontons) und eine Hyperbel (Boyle-Mariotte).
        const drei = A.abb["drei-gesetze"].kurven;
        const art = Object.fromEntries(drei.map((x) => [x.klein, x]));
        const istGerade = (x) => { const [p0, p1] = [x.punkte[0], x.punkte[x.punkte.length - 1]]; return p0 && p1 && p1[1] < p0[1]; };
        pruefe(drei.length === 3 && art["p fest: Gay-Lussac"]?.art === "ursprungsgerade" && art["V fest: Amontons"]?.art === "ursprungsgerade" && art["T fest: Boyle-Mariotte"]?.art === "hyperbel",
          `${wo}: die drei Diagramme im Merke-Kasten sind ${drei.map((x) => `${x.klein}: ${x.art}`).join(", ")}`);
        for (const x of drei.filter((y) => y.art === "ursprungsgerade")) pruefe(istGerade(x), `${wo}: ${x.klein} steigt nicht`);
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
