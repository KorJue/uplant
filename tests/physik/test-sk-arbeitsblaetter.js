// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Gesetzmäßigkeiten im elektrischen Stromkreis“ (Physik, Klasse 10;
// gebaut von tools/arbeitsblatt/sk-arbeitsblaetter.py nach demselben Bauplan wie die zu Wärmetransporte).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-wt-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff);
// die Figuren sind die dieser Einheit: Knoten mit fünf Strommessern, Energie je Coulomb an sechs Punkten, zwei Kennlinien mit einem
// Schnittpunkt, Leistung über der Spannung (Parabel), Widerstand über der Temperatur für drei Stoffe, zwei Drahtstücke in Reihe (Längen
// und Stufen im Verhältnis der Widerstände), zwei parallele Drahtstücke (Dicken addieren sich) und eine gemischte Schaltung.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-10/stromkreis");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["groessen", "schaltungen"];
const OHNE_AUFGABE = { groessen: [], schaltungen: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Thema 1 kennt weder Reihen- noch Parallelschaltung (nur Knoten- und Maschenregel); auf keinem Blatt der Wirkungsgrad
// (Themenfeld 10) oder Stoff der Oberstufe.
const SPAETER = {
  groessen: /[Rr]eihenschaltung|[Pp]arallel|in Reihe|Ersatzwiderstand|Vorwiderstand|Gesamtwiderstand|Kurzschluss|Überlast|Wirkungsgrad|[Ee]xponential/,
  schaltungen: /Wirkungsgrad|[Ee]xponential|Innenwiderstand|Spannungsteiler|Kirchhoff/,
};
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { groessen: [3, 1], schaltungen: [2, 1] };
// Stoff der optionalen Abschnitte (Supraleiter und Halbleiter; gemischte Schaltungen) gehört nur in die optionalen Aufgaben.
const NUR_OPTIONAL = { groessen: /Supraleiter|Halbleiter|Sprungtemperatur|je 10 °C/, schaltungen: /[Gg]emischt|Ersatzwiderstand/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/\s/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
const KENN = { A: { 4: 160, 8: 320, 12: 480 }, B: { 4: 200, 8: 320, 12: 400 } };          // mA; die Kurven dazu liest „figuren“
const WATT = { Waschmaschine: 2070, Bügeleisen: 1610, Staubsauger: 690, Fernseher: 92 };  // stehen in der Tabelle der Aufgabe
// Parallel ohne Kehrwerte: Welche Spannung treibt zusammen 1 A durch beide? Gesucht durch Halbieren.
const parallel = (r1, r2) => { let u = 0, o = Math.min(r1, r2); for (let i = 0; i < 80; i++) { const m = (u + o) / 2; if (m / r1 + m / r2 < 1) u = m; else o = m; } return u; };
// Gemischte Schaltung: Die Spannung der Gruppe ist die, bei der so viel hinein- wie herausfließt.
const gruppe = (() => { let u = 0, o = 12; for (let i = 0; i < 80; i++) { const m = (u + o) / 2; if ((12 - m) / 4 > m / 10 + m / 15) u = m; else o = m; } return u; })();
const FORMEL = {
  knoten: (g) => ({ zweig: 0.9 - (0.4 + 0.3), zurueck: 0.9 })[g.rolle],
  ladung: (g) => 0.9 * g.t,
  masche: (g) => g.U - (g.U1 + g.U2),
  zwischen: (g) => g.U1 + g.U2,
  ablesen: (g) => KENN[g.bauteil][g.U],
  widerstand_kurve: (g) => (g.U * 1000) / KENN[g.bauteil][g.U],
  draht: (g) => (g.rho * g.l) / g.A,
  draht_strom: (g) => (g.U * g.A) / (g.rho * g.l),
  wand: (g) => g.dT / g.R,
  strom: (g) => g.P / g.U,
  heizdraht: (g) => g.U ** 2 / g.P,
  wasser: (g) => 4.19 * g.m_w * (g.T1 - g.T0),
  dauer: (g) => (4190 * g.m_w * (g.T1 - g.T0)) / g.P,
  leistung_draht: (g) => g.U * (g.U / g.R),
  leitung: (g) => g.R * g.I * g.I,
  leitung_halb: (g) => g.R * (g.I / 2) ** 2,
  koerper: (g) => (1000 * g.U) / g.R,
  hinstrom: (g) => (1000 * g.P) / g.U,
  fehlstrom: (g) => (1000 * g.P) / g.U - g.zurueck,
  viertel: (g) => g.P * (115 / 230) ** 2,
  warm: (g) => g.R * (1 + 0.04 * ((g.T - 20) / 10)),
  reihe: (g) => g.a + g.b,
  reihe_strom: (g) => (1000 * g.U) / (g.R1 + g.R2),
  teilspannung: (g) => (g.U * { eins: g.R1, zwei: g.R2 }[g.welche]) / (g.R1 + g.R2),
  led_u: (g) => g.U - g.L,
  led_r: (g) => (1000 * (g.U - g.L)) / g.mA,
  gesamt: (g) => (1000 * g.U) / g.mA3,
  dritter: (g) => (1000 * g.U) / g.mA3 - g.R1 - g.R2,
  teilstrom: (g) => g.U / g.R,
  parallel_strom: (g) => g.U / g.R1 + g.U / g.R2,
  parallel: (g) => parallel(g.R1, g.R2),
  gleiche_strom: (g) => g.n * g.I,
  gleiche_r: (g) => g.U / g.I / g.n,
  gleiche_rest: (g) => (g.n - 1) * g.I,
  summe: () => Object.values(WATT).reduce((a, b) => a + b / 230, 0),
  auswahl: (g) => g.geraete.split(" ").reduce((a, n) => a + WATT[n] / 230, 0),
  kurz: (g) => g.U / g.R,
  zwei_gleiche: (g) => parallel(g.R, g.R),
  gemischt: (g) => ({ U23: gruppe, I: (12 - gruppe) / 4, I2: gruppe / 10, I3: gruppe / 15, R: 48 / (12 - gruppe), R23: (4 * gruppe) / (12 - gruppe) })[g.rolle],
};

// Auf dem Blatt ausdrücklich gerundet, obwohl der genaue Wert höchstens drei Nachkommastellen hat.
const GERUNDET = new Set([]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  // Abb. 1 auf Blatt 2 hat an der Ortsachse keine Zahlen: Dort zählt nur die Höhe.
  return { X: (px) => (a ? a.wert + ((px - a.px) * (b.wert - a.wert)) / (b.px - a.px) : NaN), Y: (py) => c.wert + ((py - c.px) * (d.wert - c.wert)) / (d.px - c.px) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-sk-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/sk-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: sk-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "sk-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        textXY: Object.fromEntries([...svg.querySelectorAll("text")].map((t) => [t.textContent, [zahl(t.getAttribute("x")), zahl(t.getAttribute("y"))]])),
        draht: Object.fromEntries([...svg.querySelectorAll("rect[data-stueck]")].map((r) => [r.dataset.stueck, ["x", "y", "width", "height"].map((n) => zahl(r.getAttribute(n)))])),
        gestrichelt: [...svg.querySelectorAll("line[stroke-dasharray]")].map((l) => zahl(l.getAttribute("x1"))),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-sk${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-sk${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-10/stromkreis/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-10/stromkreis/${seite}-arbeitsblatt-loesung.pdf` };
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
      await oeffne(page, `/physik/klasse-10/stromkreis/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js sk`);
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
      const kurve = (abb, art) => { const c = abb.kurven.find((x) => x.art === art); return c ? inWelt(abb, c.punkte) : []; };
      const bei = (k, x) => { for (let i = 1; i < k.length; i++) if (k[i - 1][0] <= x + 1e-6 && x <= k[i][0] + 1e-6 && k[i][0] > k[i - 1][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); return NaN; };
      if (seite === "groessen") {
        // Knoten: drei gegebene Werte, zwei Fragezeichen, fünf Strommesser; L1 bis L3 untereinander, jeder Messer in Höhe seines Lämpchens.
        const k = A.abb.knoten, zaehle = (t) => k.texte.filter((x) => x === t).length;
        pruefe(["0,9 A", "0,4 A", "0,3 A"].every((t) => zaehle(t) === 1) && zaehle("? A") === 2 && zaehle("A") === 5, `${wo}: am Knoten stehen ${k.texte.join(", ")}`);
        pruefe(nahe(k.textXY["0,4 A"][1], k.textXY.L1[1], 0.01) && nahe(k.textXY["0,3 A"][1], k.textXY.L2[1], 0.01) && k.textXY["0,9 A"][0] < k.textXY["0,4 A"][0] && k.textXY.L3[1] > k.textXY.L2[1], `${wo}: die Strommesser stehen nicht bei ihren Lämpchen`);
        // Punkte A bis F im Bild der Schaltung und auf der Achse darunter.
        const q = A.abb.kreis.textXY, x = ["A", "B", "L1", "C", "L2", "D", "L3", "E"].map((n) => q[n][0]);
        pruefe(x.every((v, i) => !i || v > x[i - 1]) && q.F[1] > q.D[1] && q.F[0] < q.E[0], `${wo}: die Punkte A bis F liegen nicht in dieser Reihenfolge im Stromkreis`);
        const ho = L.abb.hoehe, hw = welt(ho.achsen);
        pruefe([..."ABCDEF"].every((n, i) => nahe(hw.X(ho.textXY[n][0]), i, 0.01) && nahe(A.abb.hoehe.textXY[n][0], ho.textXY[n][0], 1e-6)), `${wo}: die Buchstaben stehen nicht an ihren Strichen`);
        const h = kurve(ho, "hoehe");
        pruefe(A.abb.hoehe.kurven.length === 0 && h.length === 6 && [12, 12, 10, 4, 0, 0].every((u, i) => nahe(h[i][0], i, 0.01) && nahe(h[i][1], u, 0.03)), `${wo}: die Höhen an A bis F sind ${h.map(([, y]) => y.toFixed(1)).join(", ")}`);
        // Kennlinien: durch die Werte der Lösung, A gerade, B flacher werdend, Schnittpunkt nur bei 8 V.
        const kA = kurve(A.abb.kennlinie, "bauteil-A"), kB = kurve(A.abb.kennlinie, "bauteil-B");
        for (const u of [4, 8, 12]) pruefe(nahe(bei(kA, u), KENN.A[u], 1.5) && nahe(bei(kB, u), KENN.B[u], 1.5), `${wo}: die Kennlinien zeigen bei ${u} V ${bei(kA, u).toFixed(0)} und ${bei(kB, u).toFixed(0)} mA`);
        pruefe(kA.length > 50 && kA.every(([u, i]) => nahe(i, 40 * u, 1.5)) && kB.every(([u, i]) => u < 0.3 || Math.abs(u - 8) < 0.15 || (u < 8) === (i > 40 * u)), `${wo}: A ist keine Ursprungsgerade, oder die Kennlinien schneiden sich nicht genau bei 8 V`);
        pruefe(kB.every((p, i) => i < 2 || p[1] - kB[i - 1][1] <= kB[i - 1][1] - kB[i - 2][1] + 0.3), `${wo}: die Kennlinie B wird nicht immer flacher`);
        pruefe(/Bei 8 V/.test(L.loesungsteile[3]) && /Für A:/.test(L.loesungsteile[3]), `${wo}: die Lösung nennt den Schnittpunkt oder das Ohmsche Bauteil falsch`);
        // Leistung am Draht mit 4 Ω: Messpunkte und Kurve P = U² : 4, auf dem Arbeitsblatt leer.
        const mp = inWelt(L.abb.leistung, L.abb.leistung.messpunkte), kp = kurve(L.abb.leistung, "leistung");
        pruefe(A.abb.leistung.kurven.length === 0 && A.abb.leistung.messpunkte.length === 0 && mp.length === 5 && mp.every(([u, p], i) => nahe(u, 2 * i, 0.02) && nahe(p, i * i, 0.06)) && kp.length > 50 && kp.every(([u, p]) => nahe(p, (u * u) / 4, 0.06)), `${wo}: die Leistungskurve stimmt nicht oder steht schon auf dem Arbeitsblatt`);
        // Drei Stoffe: Metall wird beim Erwärmen gerade größer, Halbleiter kleiner, Supraleiter springt bei −180 °C auf null.
        const T = A.abb.temperatur, m = kurve(T, "stoff-A"), hl = kurve(T, "stoff-B"), sl = kurve(T, "stoff-C");
        pruefe(m.every(([c, r]) => nahe(r, 1 + 0.004 * (c - 20), 0.01)), `${wo}: der Widerstand von Kupfer wächst nicht um 0,4 % je Grad`);
        pruefe(hl.length > 20 && hl.every((p, i) => !i || p[1] < hl[i - 1][1]) && nahe(bei(hl, 20), 1, 0.02), `${wo}: der Widerstand des Halbleiters sinkt nicht`);
        pruefe(sl.filter(([c]) => c < -181).every(([, r]) => nahe(r, 0, 0.01)) && sl.filter(([, r]) => r > 0.05).every(([c, r]) => c > -181 && nahe(r, (c + 273) / 293, 0.01)), `${wo}: der Supraleiter springt nicht bei −180 °C`);
        pruefe(/A Kupfer, B Halbleiter, C Supraleiter/.test(L.loesungsteile[8]), `${wo}: die Lösung ordnet die drei Stoffe anders zu, als Abb. 6 sie zeichnet`);
        pruefe(/\(1\) Schutzisolierung, \(2\) Schutzleiter und Sicherung, \(3\) FI-Schalter, \(4\) Kleinspannung/.test(L.loesungsteile[6].replace(/\s+/g, " ")), `${wo}: die Schutzmaßnahmen sind falsch zugeordnet`);
        pruefe(/Es fehlen 40 mA, mehr als 30 mA: Er schaltet ab/.test(L.loesungsteile[6].replace(/\s+/g, " ")), `${wo}: das Urteil zum FI-Schalter fehlt`);
      }
      if (seite === "schaltungen") {
        // In Reihe: gleich dicke Stücke, Längen 40 : 80, gestrichelte Linien an den vier Enden; die Energie sinkt nur in den Stücken.
        for (const [art, b] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
          const [d1, d2] = ["1", "2"].map((n) => b.abb.stufen.draht[n]);
          pruefe(nahe(d2[2] / d1[2], 2, 1e-3) && nahe(d1[3], d2[3], 1e-6) && d2[0] > d1[0] + d1[2] && b.abb.stufen.texte.includes("40 Ω") && b.abb.stufen.texte.includes("80 Ω"), `${wo}, ${art}: die Drahtstücke in Reihe sind nicht 40 : 80 lang oder nicht gleich dick`);
          pruefe([d1[0], d1[0] + d1[2], d2[0], d2[0] + d2[2]].every((x, i) => nahe(b.abb.stufen.gestrichelt[i], x, 0.01)), `${wo}, ${art}: die Hilfslinien treffen die Enden der Drahtstücke nicht`);
        }
        const st = L.abb.stufen, roh = (st.kurven.find((x) => x.art === "stufen") || { punkte: [] }).punkte, s = kurve(st, "stufen");
        pruefe(A.abb.stufen.kurven.length === 0 && s.length === 6 && [12, 12, 8, 8, 0, 0].every((u, i) => nahe(s[i][1], u, 0.03)) && st.gestrichelt.every((x, i) => nahe(roh[i + 1][0], x, 0.02)), `${wo}: die Stufen sind ${s.map(([, y]) => y.toFixed(1)).join(", ")} oder liegen nicht bei den Drahtstücken`);
        // Parallel: gleich lang, Dicke ~ 1 : R; zusammengeschoben addieren sich die Dicken, ohne Lücke.
        const da = A.abb.dicke.draht, dl = L.abb.dicke.draht;
        pruefe(nahe(da["30"][3] / da["60"][3], 2, 1e-3) && nahe(da["30"][2], da["60"][2], 1e-6) && !da.oben, `${wo}: die parallelen Drahtstücke sind nicht 60 : 30 dick, nicht gleich lang, oder die Lösung steht schon da`);
        pruefe(!!dl.oben && nahe(dl.oben[3], dl["30"][3], 1e-6) && nahe(dl.unten[3], dl["60"][3], 1e-6) && nahe(dl.oben[1] + dl.oben[3], dl.unten[1], 1e-6) && dl.oben[0] === dl.unten[0] && dl.oben[2] === dl["30"][2] && dl.unten[2] === dl["30"][2], `${wo}: das zusammengeschobene Stück passt nicht zu den beiden einzelnen`);
        // Die Dicke in mm (auf dem Gitter 1 mm = 1 Kästchen) mal Widerstand ist für jedes Stück gleich — auch für das Ganze mit 20 Ω.
        pruefe([[da["30"][3], 30], [da["60"][3], 60], [dl.oben[3] + dl.unten[3], parallel(30, 60)]].every(([h, r]) => nahe(h * r, 180, 0.01)) && /Es ist 9 mm hoch, 6 mm und 3 mm zusammen/.test(L.loesungsteile[2]), `${wo}: Dicke mal Widerstand ist nicht überall gleich, oder die Lösung nennt andere Höhen`);
        const ge = A.abb.gemischt.textXY;
        pruefe(!!ge["4 Ω"] && ge["4 Ω"][0] < ge["10 Ω"][0] && ge["10 Ω"][0] === ge["15 Ω"][0] && ge["10 Ω"][1] < ge["15 Ω"][1] && !!ge["12 V"], `${wo}: Abb. 3 zeigt nicht 4 Ω vor der Gruppe aus 10 Ω und 15 Ω an 12 V`);
        // Welche drei Geräte? Alle Dreiergruppen durchrechnen — genau die beiden der Lösung bleiben unter 16 A.
        const n = Object.keys(WATT), passt = n.filter((x) => n.filter((y) => y !== x).reduce((a, y) => a + WATT[y] / 230, 0) <= 16);
        pruefe(passt.sort().join() === "Bügeleisen,Waschmaschine" && n.every((g) => A.aufgaben[2].text.includes(`${g}, ${WATT[g]} W`)), `${wo}: erlaubt wären die Dreiergruppen ohne ${passt.join(" oder ohne ")}`);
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
