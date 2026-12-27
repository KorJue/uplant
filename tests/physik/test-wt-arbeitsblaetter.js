// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Wärmetransporte und ihre Beeinflussung“ (Physik, Klasse 10;
// gebaut von tools/arbeitsblatt/wt-arbeitsblaetter.py nach demselben Bauplan wie die zu Kosmos und Forschung).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-as-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff);
// die Figuren sind die dieser Einheit: Energiestrom über der Wanddicke (P · d gleich groß), Strahlungskurve, Erwärmungsgeraden
// (Steigung ergibt c), Körper als Rechtecke beim Mischen (gleich große Flächen), Abkühlkurven (schrittweise nachgerechnet),
// Prozessor mit zwei Kühlern (Endtemperatur und Anstieg im ersten Augenblick), springender Ball (freier Fall), die acht
// Verteilungen von drei Teilchen, Energieflussbild, Rechtecke aus Temperatur und Entropie, Maschine und Wärmepumpe mit gleichen
// Bändern und umgekehrten Pfeilen, Schleife des Stirlingmotors (Fläche nach Gauß).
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
const EINHEIT = path.join(WURZEL, "physik/klasse-10/waermetransporte");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["energietransport", "energieumwandlungen"];
const OHNE_AUFGABE = { energietransport: [], energieumwandlungen: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Thema 1 kennt weder Entropie noch Wirkungsgrad thermischer Maschinen. Auf keinem Blatt die Exponentialfunktion
// (die Abkühlkurven werden abgelesen), kein Logarithmus und kein Integral für die Arbeit im p-V-Diagramm (Oberstufe).
const SPAETER = {
  energietransport: /Entropie|Wärmepumpe|Kühlschrank|Wirkungsgrad|unumkehrbar|thermische Maschine|[Ee]xponential|Logarithm|Halbwertszeit/,
  energieumwandlungen: /[Ee]xponential|Logarithm|Integral|Hauptsatz|Boltzmann|Carnot/,
};
// Stoff der optionalen Abschnitte (Versuch von Joule; Stirlingmotor) gehört nur in die optionalen Aufgaben.
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { energietransport: [3, 1], energieumwandlungen: [3, 1] };
const NUR_OPTIONAL = { energietransport: /Joule|Mayer|Schaufel|Gewichte/, energieumwandlungen: /Stirling|p-V-Diagramm|Kästchen/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
const C = { Wasser: 4.19, Eisen: 0.45 };
// Gemeinsame Temperatur durch Halbieren: Wo ist die abgegebene Energie so groß wie die aufgenommene?
const mitte = (C1, T1, C2, T2) => { let a = T2, b = T1; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (C1 * (T1 - m) > C2 * (m - T2)) a = m; else b = m; } return (a + b) / 2; };
const sigma = (c) => 5.670374e-8 * (c + 273.15) ** 4;
// Ablesewert an Abb. 3: Das Gitter hat Linien im Abstand von 20 W/m².
const gelesen = (c) => Math.round(sigma(c) / 20) * 20;
const FORMEL = {
  energie_kj: (g) => (g.P * 60 * g.tmin) / 1000,
  energie_kwh: (g) => (g.P * 60 * g.tmin) / 3.6e6,
  wand: (g) => (g.lam * g.dT) / g.d,
  bauteil: (g) => g.U * g.A * g.dT,
  ersparnis: (g) => ((g.U1 - g.U2) * g.A * g.dT * 86400) / 3.6e6,
  strahlung: (g) => (gelesen(30) - gelesen(0)) * g.A,
  decke: (g) => 0.1 * (gelesen(30) - gelesen(0)) * g.A,
  vielfach: (g) => ((g.T2 + 273) / (g.T1 + 273)) ** 4,
  kapazitaet: (g) => ({ A: 2, B: 0.9 })[g.stoff],                       // die Steigungen liest „figuren“ aus Abb. 4
  erwaermen: (g) => C.Wasser * g.masse * (g.T1 - g.T0),
  dauer: (g) => (C.Wasser * g.masse * (g.T1 - g.T0)) / g.P,
  rechtecke: (g) => { const m = mitte(2, 80, 3, 30); return { temperatur: m, heiss: 2 * (80 - m), kalt: 3 * (m - 30) }[g.rolle]; },
  mischen: (g) => mitte(C.Eisen * g.m1, g.T1, C.Wasser * g.m2, g.T2),
  wasser: (g) => mitte(g.m1, g.T1, g.m2, g.T2),
  kanne_kj: (g) => C.Wasser * (90 - (20 + 70 / 2 ** (g.stunden / 2))),
  kanne_w: (g) => (1000 * C.Wasser * (90 - (20 + 70 / 2 ** (g.stunden / 2)))) / (3600 * g.stunden),
  lage: (g) => g.masse * 9.81 * g.n * g.h,
  joule: (g) => (g.masse * 9.81 * g.n * g.h) / 1000 / (C.Wasser * g.wasser),
  lageenergie: (g) => g.masse * 9.81 * g.h,
  bleibt: (g) => (100 * g.h1) / g.h0,
  sprung: (g) => (g.h1 * g.h1) / g.h0,
  // Abzählen statt Potenz: Jedes weitere Teilchen kann links oder rechts sein.
  verteilungen: (g) => { let n = 1; for (let i = 0; i < g.N; i++) n += n; return n; },
  alle_links: (g) => { let p = 100; for (let i = 0; i < g.N; i++) p /= 2; return p; },
  abwaerme: (g) => g.zu - g.W,
  eta: (g) => (100 * g.W) / g.zu,
  zufuhr: (g) => (100 * g.el) / g.eta,
  zufuhr_ab: (g) => (g.el * (100 - g.eta)) / g.eta,
  s_vorher: (g) => (1000 * g.E) / g.T,
  s_nachher: (g) => (1000 * g.E) / g.T,
  s_neu: (g) => (1000 * g.E * (g.Th - g.Tk)) / (g.Th * g.Tk),
  entropie: (g) => g.E / g.T,
  kleinste_abwaerme: (g) => (g.E * g.Tk) / g.Th,
  groesste_arbeit: (g) => (g.E * (g.Th - g.Tk)) / g.Th,
  eta_kelvin: (g) => (100 * (g.Th - g.Tk)) / g.Th,
  eta_celsius: (g) => (100 * (g.th - g.tk)) / (g.th + 273),
  kaestchen: (g) => g.n * 0.25 * 0.5 * 100,                             // 1 bar · l = 100 J
  pumpe_el: (g) => g.Q / g.lz,
  pumpe_um: (g) => (g.Q * (g.lz - 1)) / g.lz,
  pumpe_max: (g) => (g.th + 273) / (g.th - g.tk),
  rest_kalt: (g) => g.heiss - g.arbeit,
  summe_warm: (g) => g.kalt + g.strom,
  leistungszahl: (g) => g.warm / g.strom,
  // Die abgelesenen Unterschiede zur Luft (80 °C und 44 °C) prüft „figuren“ an den Kurven.
  kuehler: (g) => ({ 1: 60, 2: 24 })[g.nr] / g.P,
  hoechstleistung: (g) => ((g.T - g.luft) * 60) / ({ 1: 60, 2: 24 })[g.nr],
};

// Mit „≈“ oder auf übliche Stellen gerundet, obwohl der genaue Wert höchstens drei Nachkommastellen hat.
const GERUNDET = new Set(["erwaermen", "dauer", "kanne_kj", "kaestchen", "lageenergie", "alle_links", "pumpe_max"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  return { X: (px) => a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-wt-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/wt-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: wt-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "wt-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        rollenXY: Object.fromEntries([...svg.querySelectorAll("line[data-rolle]")].map((l) => [l.dataset.rolle, { x: zahl(l.getAttribute("x1")), y: (zahl(l.getAttribute("y1")) + zahl(l.getAttribute("y2"))) / 2 }])),
        kreise: [...svg.querySelectorAll("circle")].map((c) => ({ x: zahl(c.getAttribute("cx")), y: zahl(c.getAttribute("cy")), r: zahl(c.getAttribute("r")) })),
        linien: Object.fromEntries([...svg.querySelectorAll("line[data-rolle]")].map((l) => [l.dataset.rolle, { von: [zahl(l.getAttribute("x1")), zahl(l.getAttribute("y1"))], nach: [zahl(l.getAttribute("x2")), zahl(l.getAttribute("y2"))], wert: l.dataset.wert }])),
        bandbreite: Object.fromEntries([...svg.querySelectorAll("rect[data-band]")].map((b) => [b.dataset.band, zahl(b.getAttribute("width"))])),
        wege: Object.fromEntries([...svg.querySelectorAll("line[data-weg]")].map((l) => [l.dataset.weg, { dx: zahl(l.getAttribute("x2")) - zahl(l.getAttribute("x1")), dy: zahl(l.getAttribute("y2")) - zahl(l.getAttribute("y1")) }])),
        baender: Object.fromEntries([...svg.querySelectorAll("rect[data-band]")].map((b) => [b.dataset.band, zahl(b.getAttribute("height"))])),
        kaesten: [...svg.querySelectorAll("rect")].map((b) => ({ x: zahl(b.getAttribute("x")), b: zahl(b.getAttribute("width")) })),
        teilchen: [...svg.querySelectorAll("circle[data-teilchen]")].map((c) => ({ id: c.dataset.teilchen, x: zahl(c.getAttribute("cx")) })),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-wt${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-wt${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-10/waermetransporte/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-10/waermetransporte/${seite}-arbeitsblatt-loesung.pdf` };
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
      await oeffne(page, `/physik/klasse-10/waermetransporte/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js wt`);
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
          if (typeof v !== "number" || ["m", "c", "q", "a", "b", "stellen"].includes(schl)) continue;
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
      // Rechtecke in Weltkoordinaten: links, rechts, unten, oben.
      const kaesten = (abb) => { const w = welt(abb.achsen); return Object.fromEntries(abb.rechtecke.map((q) => [q.daten.koerper, [w.X(q.x), w.X(q.x + q.b), w.Y(q.y + q.h), w.Y(q.y)]])); };
      const gleichRe = (q, soll, eps) => !!q && q.every((v, i) => nahe(v, soll[i], eps[i]));
      const kurve = (abb, art) => { const c = abb.kurven.find((x) => x.art === art); return c ? inWelt(abb, c.punkte) : []; };
      if (seite === "energietransport") {
        // Die drei Wege: A längs des Metallstiels, B nach oben, C waagerecht vom Feuer weg.
        const l = A.abb.feuer.linien, WEG = { leitung: "Wärmeleitung", konvektion: "Konvektion", strahlung: "Wärmestrahlung" };
        pruefe(["A", "B", "C"].every((n) => !!l[`weg-${n}`] && new RegExp(`${n} ${WEG[l[`weg-${n}`].wert]}`).test(L.loesungsteile[1])), `${wo}: die Lösung nennt zu A, B und C nicht die gezeichneten Wege`);
        const auf = (n) => l[`weg-${n}`], waagerecht = (q) => nahe(q.von[1], q.nach[1], 0.01) && q.nach[0] > q.von[0];
        pruefe(waagerecht(auf("A")) && waagerecht(auf("C")) && nahe(auf("B").von[0], auf("B").nach[0], 0.01) && auf("B").nach[1] < auf("B").von[1] && auf("C").von[1] > auf("A").von[1], `${wo}: die Pfeile der drei Wege zeigen falsch`);
        // Wand: P · d ist für alle Dicken gleich (λ · A · ΔT = 16 W · m).
        const mp = inWelt(L.abb.dicke, L.abb.dicke.messpunkte);
        pruefe(A.abb.dicke.messpunkte.length === 0 && A.abb.dicke.kurven.length === 0 && mp.length === 5 && mp.every(([d, P], i) => nahe(d, (i + 1) / 10, 0.002) && nahe(P * d, 16, 0.25)), `${wo}: die Punkte der Wand fehlen, liegen falsch oder stehen schon auf dem Arbeitsblatt`);
        const kd = kurve(L.abb.dicke, "dicke");
        pruefe(kd.length > 20 && kd.every(([d, P]) => nahe(P * d, 16, 0.3)), `${wo}: die Kurve der Wand hat nicht überall P · d = 16 W · m`);
        for (const [art, b] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
          const ks = kurve(b.abb.strahlung, "strahlung");
          pruefe(ks.length > 30 && ks.every(([c, S]) => nahe(S, sigma(c), 1.5)), `${wo}, ${art}: die Strahlungskurve stimmt nicht`);
        }
        const sp = inWelt(L.abb.strahlung, L.abb.strahlung.messpunkte);
        pruefe(A.abb.strahlung.messpunkte.length === 0 && sp.length === 2 && [0, 30].every((c, i) => nahe(sp[i][0], c, 0.3) && nahe(sp[i][1], sigma(c), 3)), `${wo}: die Ablesepunkte der Strahlung liegen falsch oder stehen schon auf dem Arbeitsblatt`);
        pruefe(L.loesungsteile[3].includes(`Etwa ${gelesen(30)} W ab und ${gelesen(0)} W auf`) && L.loesungsteile[3].includes(`${gelesen(30) - gelesen(0)} W/m²`), `${wo}: die Lösung nennt andere Ablesewerte als ${gelesen(30)} und ${gelesen(0)}`);
        // Erwärmungsgeraden von je 1 kg: Energie durch Temperaturanstieg ist die Wärmekapazität.
        for (const [n, c] of [["A", 2], ["B", 0.9]]) {
          const g = kurve(A.abb.erwaermen, `stoff-${n}`);
          pruefe(g.length === 2 && nahe(g[0][0], 0, 0.1) && nahe(g[0][1], 20, 0.2) && nahe(g[1][0] / (g[1][1] - 20), c, 0.01), `${wo}: die Gerade ${n} gehört nicht zu c = ${c}`);
        }
        pruefe(/2 kJ\/\(kg·K\): Speiseöl/.test(L.loesungsteile[4]) && /0,9 kJ\/\(kg·K\): Aluminium/.test(L.loesungsteile[4]), `${wo}: die Stoffe zu A und B stimmen nicht`);
        // Mischen: Breite c · m, Höhe Temperatur; abgegeben und aufgenommen sind gleich große Flächen.
        const ka = kaesten(A.abb.mischen), kl = kaesten(L.abb.mischen), e = [0.02, 0.02, 0.3, 0.3];
        pruefe(Object.keys(ka).length === 2 && gleichRe(ka.heiss, [0, 2, 0, 80], e) && gleichRe(ka.kalt, [2, 5, 0, 30], e), `${wo}: die beiden Körper sind falsch gezeichnet oder die Lösung steht schon da`);
        pruefe(gleichRe(kl.abgegeben, [0, 2, 50, 80], e) && gleichRe(kl.aufgenommen, [2, 5, 30, 50], e), `${wo}: die ausgetauschte Energie ist falsch gezeichnet`);
        const fl = (q) => (q[1] - q[0]) * (q[3] - q[2]);
        pruefe(nahe(fl(kl.abgegeben), fl(kl.aufgenommen), 0.8) && nahe(fl(kl.abgegeben), 60, 0.8), `${wo}: abgegeben ${fl(kl.abgegeben).toFixed(1)} kJ, aufgenommen ${fl(kl.aufgenommen).toFixed(1)} kJ`);
        // Abkühlen in kleinen Schritten: Der Energiestrom ist proportional zum Unterschied zum Zimmer (20 °C).
        for (const [n, halb] of [["1", 2], ["2", 24]]) {
          const k2 = kurve(A.abb.kannen, `kanne-${n}`), dt = 0.001, q = Math.LN2 / halb;
          let T = 90, x = 0, i = 0, ok2 = k2.length > 100;
          for (const [tx, ty] of k2) { while (x < tx - dt / 2 && i < 2e4) { T -= q * (T - 20) * dt; x += dt; i++; } if (!nahe(ty, T, 0.35)) ok2 = false; }
          pruefe(ok2, `${wo}: Kurve ${n} kühlt nicht so ab, dass sich der Unterschied in ${halb} h halbiert`);
        }
        // Prozessor: am Anfang wächst die Temperatur um P : C je Sekunde, am Ende fließt so viel ab, wie hineinkommt; dazwischen
        // schrumpft der Rest bis zur Endtemperatur in gleichen Zeiten auf denselben Bruchteil.
        for (const [n, ende] of [["1", 80], ["2", 44]]) {
          const g = kurve(A.abb.kuehlen, `kuehler-${n}`), R = (ende - 20) / 60;
          const soll = (min) => ende - (ende - 20) * Math.exp((-60 * min) / (R * 400));
          pruefe(g.length === 61 && g.every(([x, y]) => nahe(y, soll(x), 0.4)) && nahe(g[60][1], ende, 0.8), `${wo}: die Kurve von Kühler ${n} endet bei ${g.length && g[g.length - 1][1].toFixed(1)} °C statt ${ende} °C oder steigt falsch an`);
        }
        pruefe(/Kühler 1: etwa 80 °C/.test(L.loesungsteile[7]) && /Kühler 2: etwa 44 °C/.test(L.loesungsteile[7]), `${wo}: die Lösung liest andere Endtemperaturen ab, als Abb. 7 zeigt`);
        const nach2 = kurve(A.abb.kannen, "kanne-1").find(([x]) => nahe(x, 2, 0.02));
        pruefe(!!nach2 && nahe(nach2[1], 55, 0.3) && /55 °C, also 35 K kälter/.test(L.loesungsteile[6]) && /^\s*a\) Kurve 2\./.test(L.loesungsteile[6]), `${wo}: abgelesen werden nach 2 h ${nach2 && nach2[1].toFixed(1)} °C, oder die Thermoskanne ist falsch zugeordnet`);
      }
      if (seite === "energieumwandlungen") {
        // Der Ball: höchste Punkte 1,5 m, 0,9 m und 0,54 m, dazwischen freier Fall (zweite Differenz = g).
        const k1 = kurve(A.abb.ball, "ball"), k2 = kurve(L.abb.ball, "weiter");
        const spitze = (k) => Math.max(...k.map((q) => q[1]));
        const zweite = k1.filter(([x]) => x > Math.sqrt(3 / 9.81) + 0.01);
        pruefe(k1.length > 50 && nahe(k1[0][0], 0, 0.005) && nahe(k1[0][1], 1.5, 0.006) && nahe(spitze(zweite), 0.9, 0.006), `${wo}: der Ball beginnt nicht bei 1,5 m oder springt nicht 0,9 m hoch`);
        pruefe(A.abb.ball.kurven.length === 1 && k2.length > 20 && nahe(spitze(k2), 0.54, 0.006) && nahe(k2[0][0], k1[k1.length - 1][0], 0.01), `${wo}: der nächste Sprung ist nicht 0,54 m hoch, schließt nicht an oder steht schon auf dem Arbeitsblatt`);
        const fall = (k, oben, t0) => k.every(([x, y]) => nahe(y, Math.max(0, oben - 4.905 * (x - t0) ** 2), 0.02));
        const tA = Math.sqrt(3 / 9.81), tB = tA + Math.sqrt(1.8 / 9.81), tC = tB + Math.sqrt(1.8 / 9.81) + Math.sqrt(1.08 / 9.81);
        pruefe(fall(k1.filter(([x]) => x < tA - 0.005), 1.5, 0) && fall(zweite, 0.9, tB) && fall(k2, 0.54, tC), `${wo}: der Ball fällt nicht mit g = 9,81 N/kg`);
        // Acht Kästen, acht verschiedene Verteilungen: Jedes Teilchen ist links oder rechts von der Mitte seines Kastens.
        const ks = L.abb.kaesten.kaesten;
        const muster = ks.map((q, i) => L.abb.kaesten.teilchen.filter((c) => c.id.startsWith(`${i}-`)).map((c) => (c.x > q.x && c.x < q.x + q.b / 2 ? "l" : c.x > q.x + q.b / 2 && c.x < q.x + q.b ? "r" : "?")).join(""));
        pruefe(A.abb.kaesten.kaesten.length === 8 && A.abb.kaesten.teilchen.length === 0 && ks.length === 8 && new Set(muster).size === 8 && muster.every((q) => /^[lr]{3}$/.test(q)), `${wo}: die Verteilungen sind ${muster.join(", ")}`);
        // Energieflussbild: Bänder im Verhältnis 800 : 240 : 560.
        const b = A.abb.fluss.baender;
        pruefe(nahe(b.W + b.ab, b.zu, 0.02) && nahe(b.W / b.zu, 240 / 800, 0.002) && A.abb.fluss.texte.includes("800 kJ") && A.abb.fluss.texte.includes("Arbeit 240 kJ") && !A.abb.fluss.texte.join(" ").includes("560"), `${wo}: das Energieflussbild stimmt nicht (${JSON.stringify(b)})`);
        // Rechtecke aus T und S: 1200 kJ bei 800 K, kalte Seite 300 K.
        const ts = kaesten(L.abb.ts), e = [0.01, 0.01, 4, 4];
        pruefe(A.abb.ts.rechtecke.length === 0 && gleichRe(ts.abwaerme, [0, 1.5, 0, 300], e) && gleichRe(ts.arbeit, [0, 1.5, 300, 800], e), `${wo}: die Rechtecke aus Temperatur und Entropie sind ${JSON.stringify(ts)}`);
        // Maschine und Wärmepumpe: gleiche Bänder (4 : 3 : 1), auf dem Arbeitsblatt ohne Pfeile und mit je einem Fragezeichen.
        const va = A.abb.vergleich, vl = L.abb.vergleich;
        for (const n of ["maschine", "pumpe"]) {
          const o = va.bandbreite[`${n}-oben`], u = va.bandbreite[`${n}-unten`], s1 = va.baender[`${n}-seite`];
          pruefe(nahe(o / s1, 4, 0.01) && nahe(u / s1, 3, 0.01), `${wo}: die Bänder von „${n}“ stehen im Verhältnis ${(o / s1).toFixed(2)} : ${(u / s1).toFixed(2)} : 1 statt 4 : 3 : 1`);
          const v = n === "maschine" ? 1 : -1, w = vl.wege;
          pruefe(!!w[`${n}-oben`] && w[`${n}-oben`].dy * v > 0 && w[`${n}-unten`].dy * v > 0 && w[`${n}-seite`].dx * v > 0, `${wo}: die Pfeile von „${n}“ zeigen in die falsche Richtung (${JSON.stringify(w)})`);
        }
        pruefe(Object.keys(va.wege).length === 0 && va.texte.filter((t) => t === "? kWh").length === 2 && !vl.texte.some((t) => t.includes("?")), `${wo}: Pfeile oder Zahlen zu Abb. 5 stehen schon auf dem Arbeitsblatt oder fehlen in der Lösung`);
        pruefe(vl.texte.filter((t) => t === "4 kWh").length === 2 && vl.texte.filter((t) => t === "3 kWh").length === 2, `${wo}: die Zahlen in der Lösung von Abb. 5 sind ${vl.texte.join(", ")}`);
        // Die Schleife: Fläche nach Gauß in bar · l, 100 J je bar · l; ein Kästchen ist 0,25 l breit und 0,5 bar hoch.
        const s = kurve(A.abb.schleife, "schleife");
        const F = Math.abs(s.reduce((sum, [x, y], i) => { const [u, v] = s[(i + 1) % s.length]; return sum + x * v - u * y; }, 0)) / 2;
        const genau = Number((L.loesungsteile[8].match(/genau gerechnet (\d+) J/) || [])[1]);
        pruefe(nahe(100 * F, genau, 1) && Math.round(F / 0.125) === 11 && /0,25 l breit, 0,5 bar hoch\) steht für 12,5 J/.test(A.aufgaben[7].text), `${wo}: die Schleife hat ${(100 * F).toFixed(1)} J und ${(F / 0.125).toFixed(1)} Kästchen, die Lösung nennt ${genau} J`);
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
