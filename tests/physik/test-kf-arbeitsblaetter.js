// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Kosmos und Forschung“ (Physik, Klasse 9;
// gebaut von tools/arbeitsblatt/kf-arbeitsblaetter.py nach demselben Bauplan wie die zu Atombau und Strahlung).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-as-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff);
// die Figuren sind die dieser Einheit: Taglänge über dem Jahr, dasselbe Lichtbündel im Juni und im Dezember, die vier
// Mondphasen (helle Seite aus dem Pfad gelesen), Kern- und Halbschatten als Tangentenvierecke, drei Schüsse von Newtons
// Kanone, Geschwindigkeit der Planeten über dem Abstand (r · v² gleich groß). Die Angaben der Tabellen (Anteil im Licht)
// rechnet die Prüfung mit der Kugel nach.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-9/kosmos-und-forschung");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["erde", "universum"];
const OHNE_AUFGABE = { erde: [], universum: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Thema 1 kennt weder Gravitation noch Lichtjahr, Fernrohr oder das Leben der Sterne. Auf keinem Blatt Sinus
// und Kosinus (Klasse 10) oder das Gravitationsgesetz als Formel (Oberstufe).
const SPAETER = {
  erde: /Gravitation|Lichtjahr|Fernrohr|Teleskop|Supernova|Urknall|Galaxie|Sinus|Kosinus|\bsin\b|\bcos\b/,
  universum: /Sinus|Kosinus|\bsin\b|\bcos\b|Gravitationskonstante|Zentripetal|Kepler/,
};
// Stoff der optionalen Abschnitte (Urknall, Weltbilder) gehört nur in die optionalen Aufgaben; Thema 1 hat keine.
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { erde: [2, 1], universum: [3, 2] };
const NUR_OPTIONAL = { erde: /(?!)/, universum: /Urknall|22 km\/s|Weltbild|Kopernikus|Ptolem|rückwärts/u };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
const FORMEL = {
  laufzeit: (g) => (g.e * 1e6) / 300000,
  laufzeit_min: (g) => (g.e * 1e6) / 300000 / 60,
  weg_licht: (g) => (300000 * g.tmin * 60) / 1e6,
  taglaenge: (g) => (24 * g.p) / 100,
  mittag: (g) => 90 - g.phi + g.d,
  mittag_c: (g) => 90 - g.m + g.q,
  leistung: (g) => 1000 / g.A,
  verhaeltnis: (g) => g.A1 / g.A2,
  phase: (g) => (g.T * g.m) / 4,
  // Ähnliche Dreiecke von der Spitze des Kernschattens aus: L : D = (L + a) : S.
  kernschatten: (g) => { let L = 0; for (let i = 0; i < 60; i++) L = (3474 * (L + g.a * 1000)) / 1392700; return L; },
  masstab: (g) => 1392700 / g.cm,
  modell_mm: (g) => (10 * g.cm * g.D) / 1392700,
  modell_m: (g) => (g.cm * g.r * 1e6) / 1392700 / 100,
  bahn: (g) => (2 * Math.PI * g.r) / (g.T * 24 * 3600),
  lj_km: (g) => (g.lj * 300000 * 365.25 * 24 * 3600) / 1e12,
  faktor: (g) => 300000 / g.v,
  flugzeit: (g) => (g.lj * 300000) / g.v,
  licht: (g) => (g.D1 / g.D2) ** 2,
  wirkt: (g) => (3474 / 384400) / (g.d / (g.mio * 1e6)),
  hauptzeit: (g) => (10 * g.M) / g.L,
  hauptzeit_mio: (g) => (10000 * g.M) / g.L,
  hubble: (g) => 22 * g.mio,
  proportional: (g) => g.y * g.f,
  quadrat: (g) => g.y * g.f ** 2,
  flug_a: (g) => (g.mio * 1e6) / (g.v * 8766),
  hubble_d: (g) => g.v / 22,
};

const GERUNDET = new Set(["taglaenge", "lj_km"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  return { X: (px) => a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-kf-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/kf-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: kf-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "kf-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        // Die vier Mondscheiben (r = 4,6 mm) von links nach rechts: Wo liegt die helle Fläche?
        hell: [...svg.querySelectorAll('circle[r="4.6"]')].sort((a, b) => zahl(a.getAttribute("cx")) - zahl(b.getAttribute("cx"))).map((c) => {
          const cx = zahl(c.getAttribute("cx")), cy = zahl(c.getAttribute("cy"));
          if (/^#f{3,6}$/i.test(c.getAttribute("fill"))) return "leer";
          const p = c.nextElementSibling, b = p && p.tagName === "path" ? p.getBBox() : null;
          if (!b || b.width < 0.05) return "dunkel";
          if (Math.abs(b.y - (cy - 4.6)) > 0.05 || Math.abs(b.height - 9.2) > 0.05) return "?";
          const li = cx - b.x > 0.05, re = b.x + b.width - cx > 0.05;
          return li && re ? (Math.abs(b.width - 9.2) < 0.05 ? "voll" : "?") : re ? "rechts" : "links";
        }),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-kf${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-kf${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-9/kosmos-und-forschung/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-9/kosmos-und-forschung/${seite}-arbeitsblatt-loesung.pdf` };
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
      await oeffne(page, `/physik/klasse-9/kosmos-und-forschung/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js kf`);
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
      const rad = (g) => (g * Math.PI) / 180;
      if (seite === "erde") {
        // Der Anteil des 50. Breitenkreises im Licht, durch Abzählen von Punkten auf der Kugel (nicht mit der Formel des Skripts).
        const anteil = (d) => {
          let hell = 0; const n = 200000;
          for (let i = 0; i < n; i++) { const h = (2 * Math.PI * (i + 0.5)) / n; if (Math.cos(rad(50)) * Math.cos(rad(d)) * Math.cos(h) + Math.sin(rad(50)) * Math.sin(rad(d)) > 0) hell++; }
          return (100 * hell) / n;
        };
        const DELTA = [-20.1, 0, 20.1, 23.4, 20.1, 0, -20.1, -23.4], MONAT = [1.65, 3.68, 5.68, 6.7, 7.74, 9.77, 11.73, 12.68];
        const zeile = (A.aufgaben[1].text.match(/Anteil im Licht ((?:[\d,]+ % ?)+)/) || [])[1] || "";
        const p = zeile.split("%").map((x) => x.trim()).filter(Boolean).map(zahlAus);
        pruefe(p.length === 8 && p.every((x, i) => nahe(x, anteil(DELTA[i]), 0.06)), `${wo}: Anteile im Licht ${p.join(" | ")} statt ${DELTA.map((d) => anteil(d).toFixed(1)).join(" | ")}`);
        const mp = inWelt(L.abb.taglaenge, L.abb.taglaenge.messpunkte);
        pruefe(A.abb.taglaenge.messpunkte.length === 0 && mp.length === 8 && mp.every(([x, y], i) => nahe(x, MONAT[i], 0.03) && nahe(y, 0.24 * anteil(DELTA[i]), 0.1)), `${wo}: die Punkte der Taglänge fehlen, liegen falsch oder stehen schon auf dem Arbeitsblatt`);
        // Dasselbe Lichtbündel: 1 m² Querschnitt, auf dem Boden 1 m : sin h breit; 1 m sind 8 mm.
        const fl = A.abb.boden.flaechen;
        pruefe(fl.length === 2, `${wo}: ${fl.length} Lichtbündel statt 2`);
        const hoehen = [90 - (54 + 23.4), 90 - (54 - 23.4)];
        fl.forEach((v, i) => {
          const [a, b, , e] = v, breit = b[0] - a[0], hh = Math.atan2(a[1] - e[1], a[0] - e[0]);
          pruefe(nahe((hh * 180) / Math.PI, hoehen[i], 0.05) && nahe(breit * Math.sin(hh), 8, 0.02), `${wo}: Bündel ${i + 1} fällt unter ${((hh * 180) / Math.PI).toFixed(1)}° ein und ist ${(breit * Math.sin(hh)).toFixed(2)} mm breit statt ${hoehen[i].toFixed(1)}° und 8 mm`);
          const steht = [4.58, 1.16][i];
          pruefe(nahe(breit / 8, steht, 0.006) && A.aufgaben[2].text.includes(`${de(steht, 2)} m²`), `${wo}: Bündel ${i + 1} beleuchtet ${(breit / 8).toFixed(3)} m², im Text stehen ${steht} m²`);
        });
        // Mondphasen: Neumond links bei der Sonne, dann gegen den Uhrzeigersinn; die helle Seite von uns aus gesehen.
        const st = "ABCD".split("").map((n) => A.abb.mond.rollenXY[`stellung-${n}`]), mx = st.reduce((s, q) => s + q.x, 0) / 4, my = st.reduce((s, q) => s + q.y, 0) / 4;
        const wink = st.map((q) => Math.round((Math.atan2(-(q.y - my), q.x - mx) * 180) / Math.PI + 360) % 360);
        pruefe(JSON.stringify(wink) === JSON.stringify([180, 270, 0, 90]), `${wo}: die Stellungen A bis D liegen bei ${wink.join("°, ")}°`);
        const hell = L.abb.mond.hell;
        // Von der Erde nach unten (B) geschaut liegt das Sonnenlicht (links im Bild) rechts: B ist rechts hell, D links.
        pruefe(JSON.stringify(hell) === JSON.stringify(["dunkel", "rechts", "voll", "links"]) && A.abb.mond.hell.every((h) => h === "leer"), `${wo}: die Scheiben zeigen ${hell.join(", ")} (auf dem Arbeitsblatt ${A.abb.mond.hell.join(", ")})`);
        // Kern- und Halbschatten: Die Randstrahlen berühren Sonne und Mond (Abstand vom Mittelpunkt = Radius).
        const sch = L.abb.schatten, [S, M] = [sch.kreise[0], sch.kreise[1]];
        const abstand = ([x0, y0], [x1, y1], k) => Math.abs((y1 - y0) * k.x - (x1 - x0) * k.y + x1 * y0 - y1 * x0) / Math.hypot(x1 - x0, y1 - y0);
        pruefe(A.abb.schatten.flaechen.length === 0 && sch.flaechen.length === 2, `${wo}: die Schatten fehlen im Lösungsblatt oder stehen schon auf dem Arbeitsblatt`);
        if (sch.flaechen.length === 2) for (const [art, v] of [["Halbschatten", sch.flaechen[0]], ["Kernschatten", sch.flaechen[1]]]) {
          for (const [p1, p2] of [[v[0], v[1]], [v[3], v[2]]]) pruefe(nahe(abstand(p1, p2, M), M.r, 0.03) && nahe(abstand(p1, p2, S), S.r, 0.06), `${wo}: der Rand des ${art}s berührt Sonne und Mond nicht (${abstand(p1, p2, S).toFixed(2)} statt ${S.r}, ${abstand(p1, p2, M).toFixed(2)} statt ${M.r})`);
          const weite = (q) => Math.abs(q[2][1] - q[1][1]) - Math.abs(q[3][1] - q[0][1]);
          pruefe(art === "Kernschatten" ? weite(v) < 0 : weite(v) > 0, `${wo}: der ${art} wird zur Erde hin ${art === "Kernschatten" ? "nicht schmaler" : "nicht breiter"}`);
        }
        // Total bei 360, ringförmig bei 395 Tausend km: die Länge des Kernschattens liegt dazwischen.
        const lang = FORMEL.kernschatten({ a: 149.2 });
        pruefe(lang > 360 && lang < 395 && /360 Tausend km: total/.test(L.loesungsteile[5]) && /395 Tausend km: ringförmig/.test(L.loesungsteile[5]), `${wo}: der Kernschatten ist ${lang.toFixed(0)} Tausend km lang, die Lösung nennt es anders`);
      }
      if (seite === "universum") {
        const k = Object.fromEntries(A.abb.bahn.kurven.map((x) => [x.art, x.punkte])), E = A.abb.bahn.kreise[0];
        const rr = (q) => Math.hypot(q[0] - E.x, q[1] - E.y);
        const s1 = k["schuss-1"], s2 = k["schuss-2"], s3 = k["schuss-3"];
        pruefe(!!s1 && !!s2 && !!s3 && nahe(rr(s1[s1.length - 1]), E.r, 0.06) && s1.slice(0, -1).every((q) => rr(q) > E.r - 0.02), `${wo}: Schuss 1 endet nicht auf der Erde`);
        pruefe(s2.every((q) => nahe(rr(q), rr(s2[0]), 0.05)) && Math.hypot(s2[0][0] - s2[s2.length - 1][0], s2[0][1] - s2[s2.length - 1][1]) < 0.6, `${wo}: Schuss 2 ist kein geschlossener Kreis`);
        pruefe(s3.every((q, i) => i === 0 || rr(q) > rr(s3[i - 1]) - 0.02) && rr(s3[s3.length - 1]) > 2 * E.r, `${wo}: Schuss 3 entkommt nicht`);
        // Die Planeten: r · v² ist für alle gleich (Kreisbahnen um dieselbe Sonne), Werte wie in der Tabelle des Arbeitsblatts.
        const PL = [["Merkur", 57.9, 47.4], ["Venus", 108.2, 35.0], ["Erde", 149.6, 29.8], ["Mars", 228.0, 24.1], ["Jupiter", 778.5, 13.1]];
        const t2 = A.aufgaben[1].text;
        pruefe(PL.every(([, r, v]) => nahe((r * v * v) / (149.6 * 29.8 ** 2), 1, 0.025) && t2.includes(de(r, 1)) && t2.includes(de(v, 1))), `${wo}: die Tabelle der Planeten stimmt nicht`);
        const mp = inWelt(L.abb.tempo, L.abb.tempo.messpunkte), ku = L.abb.tempo.kurven[0];
        pruefe(A.abb.tempo.messpunkte.length === 0 && A.abb.tempo.kurven.length === 0 && mp.length === 5 && mp.every(([r, v], i) => nahe(r, PL[i][1], 2) && nahe(v, PL[i][2], 0.2)), `${wo}: die Planeten fehlen im Diagramm, liegen falsch oder stehen schon auf dem Arbeitsblatt`);
        pruefe(!!ku && inWelt(L.abb.tempo, ku.punkte).every(([r, v]) => nahe(v, 29.8 * Math.sqrt(149.6 / r), 0.25)), `${wo}: die Kurve der Geschwindigkeit stimmt nicht`);
        pruefe(nahe(29.8 * Math.sqrt(149.6 / 414), 18, 0.5) && /Etwa 18 km\/s/.test(L.loesungsteile[2]) && nahe(welt(L.abb.tempo.achsen).X(L.abb.tempo.rollen.ceres.x), 414, 2), `${wo}: Ceres ist nicht bei 414 Millionen km und 18 km/s abgelesen`);
        // Aufgabe 6: Welcher Schritt ein Satz ist, folgt aus seinem Sinn — nicht aus der Reihenfolge im Skript.
        const SCHRITT = [[/schneller als berechnet/, "Beobachtung"], [/^Ein unbekannter Planet/, "Hypothese"], [/^Man müsste/, "Vorhersage"], [/sucht man/, "Prüfung"], [/^Niemand findet/, "Ergebnis"]];
        const saetze = A.aufgaben[5].roh.split("\n").map((t) => t.trim()).filter((t) => SCHRITT.some(([re]) => re.test(t))), folge6 = saetze.map((t) => SCHRITT.find(([re]) => re.test(t))[1]);
        pruefe(folge6.length === 5 && L.loesungsteile[6].includes(`b) ${folge6.join(", ")}.`), `${wo}, Aufgabe 6: zu den Sätzen gehören ${folge6.join(", ")}, die Lösung nennt es anders`);
        // Abb. 3: die vier Messungen, auf dem Lösungsblatt beide Vorhersagen. Die Messungen passen zum Quadrat, nicht zur Proportionalität.
        const hy = A.abb.hypothesen, hl = L.abb.hypothesen, m6 = inWelt(hy, hy.messpunkte), M6 = [[1, 10], [2, 41], [3, 89], [4, 161]];
        pruefe(hy.kurven.length === 0 && m6.length === 4 && m6.every(([x, y], i) => nahe(x, M6[i][0], 0.02) && nahe(y, M6[i][1], 0.6)) && M6.every(([x, y]) => new RegExp(`(?<!\\d)${y}(?!\\d)`).test(A.aufgaben[5].text)), `${wo}: die Messpunkte in Abb. 3 liegen nicht bei den Werten der Tabelle, oder die Kurven stehen schon da`);
        pruefe(m6.every(([x, y]) => nahe(y / (10 * x * x), 1, 0.07)) && m6.slice(1).every(([x, y]) => y > 1.5 * 10 * x), `${wo}: die Messungen entscheiden nicht zwischen den Hypothesen`);
        const k6 = Object.fromEntries(hl.kurven.map((x) => [x.art, inWelt(hl, x.punkte)]));
        pruefe(k6.proportional && k6.quadrat && k6.proportional.every(([x, y]) => nahe(y, 10 * x, 0.6)) && k6.quadrat.every(([x, y]) => nahe(y, 10 * x * x, 0.9)) && k6.quadrat.length > 40, `${wo}: die Vorhersagen im Lösungsbild stimmen nicht`);
        pruefe(/Thomas’ Hypothese ist widerlegt/.test(L.loesungsteile[6]) && /19\. Geburtstag/.test(L.loesungsteile[7]) && Math.round(149.6e6 / 900 / 8766) === 19, `${wo}: das Ergebnis von Aufgabe 6 oder der Vergleich in Aufgabe 7 stimmt nicht`);
        // Was am Ende bleibt: unter 8 Sonnenmassen ein Weißer Zwerg, bis etwa 25 ein Neutronenstern.
        const ende = [...L.loesungsteile[5].matchAll(/^([ABC])\t[^\t]*\t(.+)$/gm)].map((m) => m[2].trim());
        pruefe(JSON.stringify(ende) === JSON.stringify([0.5, 2, 10].map((m) => (m < 8 ? "Weißer Zwerg" : m < 25 ? "Neutronenstern" : "Schwarzes Loch"))), `${wo}: am Ende bleibt ${ende.join(", ")}`);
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
