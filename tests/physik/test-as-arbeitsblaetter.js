// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Atombau und ionisierende Strahlung“ (Physik, Klasse 9;
// gebaut von tools/arbeitsblatt/as-arbeitsblaetter.py nach demselben Bauplan wie die der Klasse 8).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-dp-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff);
// Blatt 1 mit seinen elf Abschnitten geht über vier Seiten (Lösungen zwei), Blatt 2 über zwei (Lösungen eine).
// Thema 2 hat zwei optionale Abschnitte (Tschernobyl mitten auf der Seite, Fusionsforschung am Ende), deren Aufgaben
// gestrichelt hinter allen Pflichtaufgaben stehen. Die Figuren sind die dieser Einheit: Kerne nach k Halbwertszeiten als Punkte (keine Kurve), Ausschnitt der Nuklidkarte
// mit den ersten drei Zerfällen von Uran-238, Dosisleistung über dem Abstand, Kettenreaktion in Generationen, Anteil des
// Kohlenstoff-14 über dem Alter (zum Ablesen glatt verbunden) und die Strahlen, die sich im Tumor kreuzen.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-9/atombau-und-strahlung");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["atome-und-strahlung", "kernenergie"];
const OHNE_AUFGABE = { "atome-und-strahlung": [], kernenergie: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Thema 1 kennt weder Kernspaltung noch Kernfusion, Kettenreaktion oder Kraftwerk.
// (Dosis, Strahlenschäden und Strahlenschutz gehören zu Thema 1.)
const SPAETER = {
  "atome-und-strahlung": /Kernfusion|Kernspaltung|Kettenreaktion|Massendefekt|Kraftwerk|Endlager|Tschernobyl/,
  kernenergie: null,
};
// Stoff der optionalen Abschnitte (Tschernobyl, Fusionsforschung) gehört nur in die optionalen Aufgaben; Thema 1 hat keine.
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { "atome-und-strahlung": [4, 2], kernenergie: [2, 1] };
const NUR_OPTIONAL = { "atome-und-strahlung": /(?!)/, kernenergie: /Tschernobyl|ITER|NIF|JET|Gewinnfaktor|Q = /u };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
const summe = (l) => l.reduce((a, b) => a + b, 0);
const FORMEL = {
  treffer: (g) => 100 / g.q ** 2,
  neutronen: (g) => g.A - g.Z,
  elektronen: (g) => g.Z,
  zaehlrate: (g) => g.N / g.t,
  netto: (g) => (g.N - g.N0) / g.t,
  differenz: (g) => g.a - g.b,
  alpha_a: (g) => g.A - 4,
  alpha_z: (g) => g.Z - 2,
  beta_a: (g) => g.A,
  beta_z: (g) => g.Z + 1,
  rest: (g) => g.N0 * 0.5 ** g.k,
  zerfallen: (g) => g.N0 * (1 - 0.5 ** g.k),
  abstand: (g) => g.D1 * (1 / g.d) ** 2,
  dosis: (g) => (g.dl * g.t) / 60,
  summe: (g) => summe(g.werte),
  massendefekt: (g) => summe(g.vor) - summe(g.nach),
  prozent: (g) => (100 * (summe(g.vor) - summe(g.nach))) / summe(g.vor),
  energie: (g) => ((g.m / 1000) * ((summe(g.vor) - summe(g.nach)) / summe(g.vor)) * (3e8) ** 2) / 1e9,
  spaltprodukt: (g) => 235 + 1 - g.A1 - g.k,
  generation: (g) => g.w ** g.g,
  gesamt: (g) => Array.from({ length: g.g + 1 }, (_, i) => g.w ** i).reduce((a, b) => a + b, 0),
  zeit: (g) => g.k * g.T,
  energiedosis: (g) => g.E / g.m,
  aequivalenz: (g) => (g.wR * g.E) / g.m,
  risiko: (g) => (5 * g.H) / 1000,          // in Prozent: 5 % je Sievert, H in mSv
  faelle: (g) => g.N * 0.05 * (g.H / 1000),
  quotient: (g) => g.a / g.b,
  vielfach: (g) => g.k * g.T,
  je_gramm: (g) => g.Z / g.m,
  teile: (g) => g.D / g.s,
  teile2: (g) => g.D / (g.s * g.n),
  // Bezogen auf den Urankern: Das auslösende Neutron stammt aus einer Spaltung davor.
  uranprozent: (g) => (100 * (summe(g.vor) - summe(g.nach))) / g.U,
  uranenergie: (g) => ((g.m / 1000) * ((summe(g.vor) - summe(g.nach)) / g.U) * 9e16) / 1e9,
  benzin: (g) => ((g.m / 1000) * ((summe(g.vor) - summe(g.nach)) / g.U) * 9e16) / 4.3e7,
};

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  return { X: (px) => a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-as-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/as-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: as-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "as-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        strahlen: [...svg.querySelectorAll('line[data-rolle="strahl"]')].map((l) => ["x1", "y1", "x2", "y2", "stroke-width"].map((a) => zahl(l.getAttribute(a)))),
        tumor: [...svg.querySelectorAll('circle[data-rolle="tumor"]')].map((c) => ["cx", "cy", "r"].map((a) => zahl(c.getAttribute(a)))),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-as${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-as${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-9/atombau-und-strahlung/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-9/atombau-und-strahlung/${seite}-arbeitsblatt-loesung.pdf` };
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
      await oeffne(page, `/physik/klasse-9/atombau-und-strahlung/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js as`);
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
          const formen = [de(v, 3), v.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 3, useGrouping: false }).replace("-", "−"), v.toLocaleString("de-DE", { maximumFractionDigits: 6 })];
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
      if (seite === "atome-und-strahlung") {
        const abb = L.abb.halbieren, mp = inWelt(abb, abb.messpunkte);
        pruefe(mp.length === 6 && mp.every(([x, y]) => nahe(x, Math.round(x), 0.01) && nahe(y, 800 * 0.5 ** Math.round(x), 2)), `${wo}: die Punkte liegen nicht bei 800 · (½)^k`);
        pruefe(abb.kurven.length === 0, `${wo}: zwischen den Punkten ist eine Kurve gezeichnet — die Exponentialfunktion kommt erst in Klasse 10`);
        pruefe(A.abb.halbieren.messpunkte.length === 0, `${wo}: im Arbeitsblatt sind die Punkte schon eingezeichnet`);
        // Nuklidkarte: Uran-238 und seine drei Töchter, jedes Feld bei seinem N und Z; drei Pfeile, α und zweimal β.
        const reihe = [[146, 92, 238], [144, 90, 234], [143, 91, 234], [142, 92, 234]];
        for (const [art, b, n] of [["Arbeitsblatt", A, 1], ["Lösungsblatt", L, 4]]) {
          const k = b.abb.nuklidkarte;
          pruefe(k.nuklide.length === n && k.nuklide.every((f, i) => JSON.stringify(f.d) === JSON.stringify(reihe[i]) && nahe(nkLage(k, f)[0], f.d[0], 0.02) && nahe(nkLage(k, f)[1], f.d[1], 0.02) && f.d[0] + f.d[1] === f.d[2]),
            `${wo}, ${art}: die Nuklidkarte zeigt nicht ${n === 1 ? "Uran-238" : "Uran-238 und seine drei Töchter"} an ihrem Platz`);
        }
        const schritte = L.abb.nuklidkarte.pfeile;
        pruefe(JSON.stringify(schritte) === JSON.stringify(["146,92|144,90", "144,90|143,91", "143,91|142,92"]), `${wo}: die Pfeile der Nuklidkarte sind ${schritte.join(" ")}`);
        // α: N − 2, Z − 2; β: N − 1, Z + 1.
        pruefe(146 - 2 === 144 && 92 - 2 === 90 && 144 - 1 === 143 && 90 + 1 === 91, `${wo}: die Reihe verletzt die Zerfallsregeln`);
        pruefe(A.abb.nuklidkarte.pfeile.length === 0, `${wo}: im Arbeitsblatt sind die Pfeile schon gezeichnet`);
        const ab = L.abb.abstand, ap = inWelt(ab, ab.messpunkte);
        pruefe(ap.length === 4 && ap.every(([x, y]) => nahe(y * x * x, 36, 0.3)), `${wo}: die Punkte liegen nicht auf 36 µSv/h · (1 m : d)²`);
        pruefe(A.abb.abstand.messpunkte.length === 0, `${wo}: im Arbeitsblatt sind die Punkte schon eingezeichnet`);
        // Radiokarbon: vier Punkte bei ganzen Halbwertszeiten, auf dem Lösungsblatt glatt verbunden; das abgelesene Alter
        // liegt dort, wo die gezeichnete Linie 30 % erreicht.
        const rk = L.abb.radiokarbon, rp = inWelt(rk, rk.messpunkte), rl = inWelt(rk, (rk.kurven[0] || { punkte: [] }).punkte);
        pruefe(rp.length === 4 && rp.every(([x, y], k) => nahe(x, k * 5730, 60) && nahe(y, 100 / 2 ** k, 0.4)), `${wo}: die Punkte der Radiokarbonmethode liegen nicht bei k · 5730 a`);
        pruefe(rl.length > 40 && rl.every(([x, y]) => nahe(y, 100 * Math.pow(2, -x / 5730), 0.5)), `${wo}: die Linie halbiert sich nicht alle 5730 a`);
        const treff = rl.find(([, y]) => y <= 30);
        pruefe(!!treff && nahe(treff[0], 10000, 400) && /abgelesen etwa 10\.000 a/.test(L.loesungsteile[10] || ""), `${wo}: 30 % liest man bei ${treff && treff[0].toFixed(0)} a ab, nicht bei 10.000 a`);
        pruefe(A.abb.radiokarbon.messpunkte.length === 0 && A.abb.radiokarbon.kurven.length === 0, `${wo}: im Arbeitsblatt ist die Kurve der Radiokarbonmethode schon eingezeichnet`);
        // Bestrahlung: ein Strahl auf dem Arbeitsblatt, drei im Winkel von 120° auf dem Lösungsblatt, alle durch die Mitte des Tumors.
        for (const [art, b, n] of [["Arbeitsblatt", A, 1], ["Lösungsblatt", L, 3]]) {
          const { strahlen, tumor: [T] } = b.abb.bestrahlung;
          const winkel = strahlen.map(([x1, y1]) => ((Math.atan2(y1 - T[1], x1 - T[0]) * 180) / Math.PI + 360) % 360).sort((p, q) => p - q);
          pruefe(strahlen.length === n && strahlen.every(([x1, y1, x2, y2, d]) => nahe((x1 + x2) / 2, T[0], 0.02) && nahe((y1 + y2) / 2, T[1], 0.02) && nahe(d, 2 * T[2], 1e-6)) && (n === 1 || winkel.every((v, i) => nahe((winkel[(i + 1) % n] - v + 360) % 360, 360 / n, 0.2))),
            `${wo}, ${art}: nicht ${n} gleichmäßig verteilte Strahlen durch den Tumor`);
        }
      }
      if (seite === "kernenergie") {
        const zaehl = (gen, g) => gen.filter((x) => x === g).length;
        pruefe(zaehl(A.abb.kette.generationen, 0) === 1 && zaehl(A.abb.kette.generationen, 1) === 3 && A.abb.kette.generationen.length === 4, `${wo}: im Arbeitsblatt steht die Kette nicht bis Generation 1 (1 + 3)`);
        pruefe([0, 1, 2].every((g) => zaehl(L.abb.kette.generationen, g) === 3 ** g) && L.abb.kette.generationen.length === 13, `${wo}: im Lösungsblatt steht die Kette nicht bis Generation 2 (1 + 3 + 9)`);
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
