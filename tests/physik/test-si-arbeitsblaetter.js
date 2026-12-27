// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Spannung und Induktion“ (Physik, Klasse 9;
// gebaut von tools/arbeitsblatt/si-arbeitsblaetter.py nach demselben Bauplan wie die zu Atombau und Strahlung).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-as-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff);
// die Figuren sind die dieser Einheit: gleich viele Plus- wie Minuszeichen nach dem Reiben, W = Q · U als Ursprungsgeraden,
// Stromrichtungen im Kreis, Pole der Spule aus der Stromrichtung (rechte Hand), die Induktionskurve des Modells, die
// Wechselspannung mit 25 Hz, das Energieflussdiagramm (Bänder addieren sich), Solarertrag und Verbrauch je Monat und die
// CO₂-Messwerte.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-9/spannung-und-induktion");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["elektrostatik", "induktion", "energie"];
// Seiten des Arbeitsblatts und des Lösungsblatts: Die Seite „Energie“ hat fünf Abschnitte und braucht drei.
const UMFANG = { elektrostatik: [2, 1], induktion: [2, 1], energie: [3, 1] };
const OHNE_AUFGABE = { elektrostatik: [], induktion: [], energie: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Thema 1 kennt weder Magnetfeld noch Induktion noch Kraftwerk, Thema 2 nichts aus der Energieversorgung.
// Auf keinem Blatt der Sinus (Klasse 10) oder der Widerstand (Themenfeld Stromkreis).
const SPAETER = {
  elektrostatik: /Magnetfeld|Induktion|Transformator|Generator|Wirkungsgrad|Kraftwerk|Kilowattstunde|Sinus|Widerstand|Ohmsch/,
  induktion: /Wirkungsgrad|Kraftwerk|Kilowattstunde|Solaranlage|Pumpspeicher|CO₂|Sinus|Widerstand|Ohmsch/,
  energie: /Sinus|Widerstand|Ohmsch/,
};
// Die Einheit hat keine optionalen Abschnitte: Dieses Muster trifft nie.
const NUR_OPTIONAL = { elektrostatik: /(?!)/, induktion: /(?!)/, energie: /(?!)/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
const G = 9.81;
const FORMEL = {
  ladung_nc: (g) => g.k * 1e10 * 1.6e-19 * 1e9,
  energie_qu: (g) => g.Q * g.U,
  spannung: (g) => g.W / g.Q,
  ladung: (g) => g.I * g.tmin * 60,
  energie_uit: (g) => g.U * g.I * g.tmin * 60,
  produkt: (g) => g.a * g.b,
  induktion: (g) => g.U * (g.N2 / g.N1) * (g.v2 / g.v1),
  dauer: (g) => (g.s * g.v1) / g.v2,
  trafo_u: (g) => (g.U1 * g.N2) / g.N1,
  trafo_i: (g) => (g.I2 * g.N2) / g.N1,
  frequenz: (g) => 1000 / g.T,
  periode: (g) => 1000 / g.f,
  periode_s: (g) => 1 / g.f,
  wechsel: (g) => 2 * g.f,
  nutzbar: (g) => g.eta * g.ein,
  abwaerme: (g) => (1 - g.eta) * g.ein,
  wirkungsgrad: (g) => (100 * g.nutz) / g.ein,
  kwh: (g) => (g.P / 1000) * (g.tmin / 60),
  kwh_kw: (g) => g.P * (g.tmin / 60),
  pv: (g) => 1000 * g.A * (g.p / 100),
  lageenergie: (g) => (g.V * 1000 * G * g.h) / 3.6e6,
  zurueck: (g) => (0.75 * g.V * 1000 * G * g.h) / 3.6e6,
  anstieg: (g) => (g.c2 - g.c1) / (g.j2 - g.j1),
  anstieg_d: (g) => g.d / (g.j2 - g.j1),
  co2: (g) => (g.m * 44) / 12,
  tag_min: (g) => (g.P * g.tmin) / 60000,
  tag_h: (g) => (g.P * g.h) / 1000,
  jahr_min: (g) => (365 * g.P * g.tmin) / 60000,
  jahr_h: (g) => (365 * g.P * g.h) / 1000,
  kosten_min: (g) => (365 * g.P * g.tmin * g.p) / 60000,
  kosten_h: (g) => (365 * g.P * g.h * g.p) / 1000,
  spar_kwh: (g) => (365 * (g.P1 - g.P2) * g.h) / 1000,
  spar_euro: (g) => (365 * (g.P1 - g.P2) * g.h * g.p) / 1000,
  kwh_geld: (g) => g.k / g.p,
  stunden: (g) => (1000 * g.k) / (g.p * g.P),
};

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  return { X: (px) => a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-si-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/si-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: si-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "si-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        metall: Object.fromEntries([...svg.querySelectorAll("polygon[data-metall]")].map((p) => [p.dataset.metall, punkte(p.getAttribute("points"))])),
        pfeile: [...svg.querySelectorAll("g[data-von]")].map((g) => `${g.dataset.von}|${g.dataset.nach}`),
        rollen: Object.fromEntries([...svg.querySelectorAll("line[data-rolle]")].map((l) => [l.dataset.rolle, { x: zahl(l.getAttribute("x1")), wert: zahl(l.dataset.wert) }])),
        marken: [...svg.querySelectorAll("line[data-wert-x]")].map((l) => ({ wert: zahl(l.dataset.wertX), px: zahl(l.getAttribute("x1")) })),
        stuecke: [...svg.querySelectorAll("[data-stueck]")].map((r) => zahl(r.getAttribute("width"))),
        texte: [...svg.querySelectorAll("text")].map((t) => t.textContent),
        kpfeile: [...svg.querySelectorAll("g[data-pfeil]")].map((g) => { const l = g.querySelector("line"); return { rolle: g.dataset.pfeil, von: g.dataset.von.split(",").map(Number), nach: g.dataset.nach.split(",").map(Number), x1: zahl(l.getAttribute("x1")), y1: zahl(l.getAttribute("y1")) }; }),
        flaechen: [...svg.querySelectorAll("polygon[data-flaeche]")].map((p) => punkte(p.getAttribute("points"))),
        nuklide: [...svg.querySelectorAll("[data-nuklid]")].map((r) => ({ d: JSON.parse(r.dataset.nuklid), x: zahl(r.getAttribute("x")) + zahl(r.getAttribute("width")) / 2, y: zahl(r.getAttribute("y")) + zahl(r.getAttribute("height")) / 2 })),
        generationen: [...svg.querySelectorAll("circle[data-gen]")].map((c) => zahl(c.dataset.gen)),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-si${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-si${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-9/spannung-und-induktion/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-9/spannung-und-induktion/${seite}-arbeitsblatt-loesung.pdf` };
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
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["physik", "physik-klasse-9", "lehrkraft"])));
      await oeffne(page, `/physik/klasse-9/spannung-und-induktion/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js si`);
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
      // Aufgabe k gehört zu Abschnitt k (Bauplan); nur „Finde den Fehler“ fasst mehrere zusammen.
      const eigene = A.aufgaben.filter((a) => !/Finde den Fehler/.test(a.text));
      pruefe(eigene.length === erarbeitung.length && eigene.every((a, i) => a.abschnitt.length === 1 && a.abschnitt[0] === erarbeitung[i]),
        `${wo}: die Aufgaben gehören nicht der Reihe nach zu den Abschnitten (${eigene.map((a) => a.abschnitt.join("+")).join(", ")})`);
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
          // Auch mit Tausenderpunkt, wie die Blätter ab fünf Stellen schreiben (800.000, 24.110).
          const formen = [de(v, 3), v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 3, useGrouping: false }).replace("-", "−"), v.toLocaleString("de-DE", { maximumFractionDigits: 6 }), v.toFixed(2).replace(".", ",")]; // zuletzt als Geldbetrag: 4,20 €
          const steht = (t) => new RegExp(`(?<![\\d,])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d]|,\\d)`).test(quelle);
          pruefe(formen.some(steht), `${wo}, Aufgabe ${w.nr}: die Angabe ${schl} = ${v} (${w.art}) steht nicht in der Aufgabe`);
        }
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
      // Die Lage eines Felds der Nuklidkarte in Neutronen- und Ordnungszahl, über die Marken an den Feldmitten.
      const nkLage = (abb, f) => { const w = welt(abb.achsen); return [w.X(f.x), w.Y(f.y)]; };
      if (seite === "elektrostatik") {
        // Was der Ballon bekommt, fehlt dem Pullover: gleich viele Plus- wie Minuszeichen.
        const tz = A.abb.ladung.texte;
        pruefe(tz.filter((t) => t === "+").length === 6 && tz.filter((t) => t === "−").length === 6, `${wo}: nach dem Reiben nicht gleich viele Plus- wie Minuszeichen`);
        // W = Q · U: jede Gerade geht durch den Ursprung mit der Steigung U.
        for (const [art, b, soll] of [["Arbeitsblatt", A, ["gerade-1,5"]], ["Lösungsblatt", L, ["gerade-1,5", "gerade-12"]]]) {
          const k = b.abb.energie.kurven;
          pruefe(JSON.stringify(k.map((x) => x.art)) === JSON.stringify(soll), `${wo}, ${art}: die Geraden sind ${k.map((x) => x.art).join(", ")}`);
          for (const kv of k) {
            const U = Number(kv.art.replace("gerade-", "").replace(",", "."));
            const pts = inWelt(b.abb.energie, kv.punkte);
            pruefe(nahe(pts[0][0], 0, 0.01) && nahe(pts[0][1], 0, 0.1) && pts.every(([q, ww]) => nahe(ww, U * q, 0.15)), `${wo}, ${art}: die Gerade für ${U} V ist nicht W = Q · ${U} V`);
          }
        }
        pruefe(A.abb.kreis.pfeile.length === 0 && JSON.stringify(L.abb.kreis.pfeile.sort()) === JSON.stringify(["minus|plus", "plus|minus"]), `${wo}: die Stromrichtungen im Kreis fehlen oder stehen schon auf dem Arbeitsblatt (${L.abb.kreis.pfeile.join(" ")})`);
      }
      if (seite === "induktion") {
        // Rechte Hand: Strom auf den vorderen Windungen nach unten im Bild (data-wert +1) heißt Nordpol rechts.
        const ra = A.abb.spule.rollen, rl = L.abb.spule.rollen;
        pruefe(ra["strom-0"] && ra["strom-0"].wert === 1 && ra["strom-5"].wert === 1 && !ra.nordpol, `${wo}: die Stromrichtung der Spule fehlt oder der Pol steht schon auf dem Arbeitsblatt`);
        pruefe(!!rl.nordpol && rl.nordpol.x > rl.mitte.x === (rl["strom-0"].wert > 0), `${wo}: auf dem Lösungsblatt steht der Nordpol auf der falschen Seite`);
        const uInd = (N, v, t) => { const u = (v * t - 0.3) / 0.05; return 0.002 * N * v * -u * Math.exp((1 - u * u) / 2); };
        const ki = inWelt(A.abb.induktion, A.abb.induktion.kurven[0].punkte);
        pruefe(ki.length > 300 && ki.every(([t, u]) => nahe(u, uInd(400, 0.5, t), 0.005)), `${wo}: die Induktionskurve folgt nicht dem Modell der Seite`);
        const hoch = ki.reduce((a, b) => (b[1] > a[1] ? b : a)), tief = ki.reduce((a, b) => (b[1] < a[1] ? b : a));
        pruefe(nahe(hoch[1], 0.4, 0.005) && nahe(hoch[0], 0.5, 0.01) && nahe(tief[0] - hoch[0], 0.2, 0.01), `${wo}: Höchstwert ${hoch[1].toFixed(3)} V bei ${hoch[0].toFixed(3)} s statt 0,4 V und 0,2 s bis zum Tiefstwert`);
        const kw = inWelt(A.abb.wechsel, A.abb.wechsel.kurven[0].punkte);
        pruefe(kw.length > 300 && kw.every(([t, u]) => nahe(u, 0.04 * 100 * 25 * Math.sin((2 * Math.PI * 25 * t) / 1000), 0.8)), `${wo}: die Wechselspannung ist nicht 100 V mit 25 Hz (T = 40 ms)`);
      }
      if (seite === "energie") {
        // Steinkohle, 1000 MJ: Abwärme 90, 440, 20 MJ; die Bänder 1000, 910, 470, 450 MJ; 1 mm Höhe = 40 MJ.
        const re = A.abb.fluss.rechtecke, band = re.filter((x) => x.daten.art === "band"), ab = re.filter((x) => x.daten.art === "abwaerme");
        const sollB = [1000, 910, 470, 450], sollA = [90, 440, 20];
        pruefe(band.length === 4 && ab.length === 3 && band.every((x, i) => x.daten.wert === sollB[i] && nahe(x.h, sollB[i] / 40, 0.01)) && ab.every((x, i) => x.daten.wert === sollA[i] && nahe(x.b, sollA[i] / 40, 0.01)),
          `${wo}: das Energieflussdiagramm zeigt nicht 1000 → 910 → 470 → 450 MJ mit 90, 440 und 20 MJ Abwärme`);
        pruefe(ab.every((x, i) => nahe(x.x, band[i + 1].x, 0.01) && nahe(x.y, band[0].y + band[i + 1].h, 0.01)) && nahe(sollA.reduce((s, x) => s + x, 0) + sollB[3], 1000, 1e-9),
          `${wo}: die Abwärme hängt nicht unten am Band oder die Bänder addieren sich nicht zu 1000 MJ`);
        const PV = [2.5, 4.5, 8, 11.5, 13.5, 13.5, 13.5, 12, 9, 6, 3.5, 2.5], VB = [9.5, 8.5, 8.5, 8, 7.5, 7, 7, 7.5, 8, 8.5, 9.5, 10.5];
        const mo = A.abb.monate, wy = welt({ x: [{ wert: 0, px: 0 }, { wert: 1, px: 1 }], y: mo.achsen.y }), hw = (x) => wy.Y(x.y) - wy.Y(x.y + x.h);
        const er = mo.rechtecke.filter((x) => x.daten.art === "ertrag"), vb = mo.rechtecke.filter((x) => x.daten.art === "verbrauch");
        pruefe(er.length === 12 && vb.length === 12 && er.every((x, i) => nahe(hw(x), (4000 * PV[i]) / 100, 1)) && vb.every((x, i) => nahe(hw(x), (3500 * VB[i]) / 100, 1)),
          `${wo}: die Monatsbalken zeigen nicht den Ertrag von 25 m² mit 16 % und den Verbrauch von 3500 kWh`);
        // Haushalt: auf dem Arbeitsblatt leer, auf dem Lösungsblatt die vier Balken aus den Leistungen und Zeiten der Tabelle.
        const HH = [["Herdplatte", 2 * 0.5 * 365], ["Spielkonsole", 0.2 * 3 * 365], ["WLAN-Router", 0.01 * 24 * 365], ["LED-Lampe", 0.008 * 5 * 365]];
        const hh = L.abb.haushalt, wh = welt({ x: [{ wert: 0, px: 0 }, { wert: 1, px: 1 }], y: hh.achsen.y }), hr = hh.rechtecke.filter((x) => x.daten.art === "haushalt");
        pruefe(A.abb.haushalt.rechtecke.length === 0 && hr.length === 4 && hr.every((x, i) => x.daten.name === HH[i][0] && nahe(wh.Y(x.y) - wh.Y(x.y + x.h), HH[i][1], 1)) && HH.every(([n]) => A.abb.haushalt.texte.includes(n)),
          `${wo}: das Balkendiagramm der Geräte ist auf dem Arbeitsblatt nicht leer oder zeigt auf dem Lösungsblatt andere Energien`);
        const CO2 = [[1960, 317], [1970, 326], [1980, 339], [1990, 354], [2000, 370], [2010, 390], [2020, 414]];
        const mp = inWelt(L.abb.co2, L.abb.co2.messpunkte);
        pruefe(A.abb.co2.messpunkte.length === 0 && mp.length === CO2.length && mp.every(([j, c], i) => nahe(j, CO2[i][0], 0.1) && nahe(c, CO2[i][1], 0.3)), `${wo}: die CO₂-Messpunkte fehlen oder liegen falsch`);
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
