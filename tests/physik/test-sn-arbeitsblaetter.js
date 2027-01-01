// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Sensoren im Alltag“ (Physik, Klasse 10; gebaut von
// tools/arbeitsblatt/sn-arbeitsblaetter.py nach demselben Bauplan wie die zu Energiebilanzen und Wirkungsgraden).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-eb-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff).
// Was man auf dem Blatt aus einer Abbildung abliest (Kennlinie, Schaltzeiten, Stufennummern, Signale der Bahnen, Wetterkurven,
// Fehlalarme), liest auch die Prüfung aus dem gezeichneten SVG ab, statt es aus dem Skript zu übernehmen.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-10/sensoren");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["sinne", "anwendungen"];
const OHNE_AUFGABE = { sinne: [], anwendungen: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Blatt 1 kennt keinen Sensor der zweiten Seite; kein Blatt braucht Stoff der Oberstufe.
const SPAETER = {
  sinne: /Induktion|Touchscreen|Kamera|Pixel|Rauchmelder|Lagesensor|Mikrofon|Echo|Membran|Sinus|[Ll]ogarithm|[Ii]ntegral|Transistor/,
  anwendungen: /Sinus|Kosinus|[Ll]ogarithm|[Ii]ntegral|Ableitung|Transistor|Kapazität|Doppler/,
};
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { sinne: [2, 1], anwendungen: [3, 2] };
// Stoff des optionalen Abschnitts (Waage) gehört nur in die optionale Aufgabe; die zweite Seite hat keinen optionalen Abschnitt.
const NUR_OPTIONAL = { sinne: /Dehnung|Messstreifen|Waage/, anwendungen: /(?!)/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/[\s.]/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
// Was man auf dem Blatt ablesen soll, liest auch die Prüfung ab: BILD enthält die Kurven, Säulen und Punkte der Abbildungen des
// ARBEITSBLATTS in ihren Einheiten, zurückgerechnet aus dem SVG.
let BILD = {};
const kurve = (abb, art) => BILD[abb].kurven[art];
const bei = (k, x) => { for (let i = 1; i < k.length; i++) if (k[i - 1][0] <= x + 1e-6 && x <= k[i][0] + 1e-6 && k[i][0] > k[i - 1][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); return NaN; };
// Widerstand des Heißleiters über die Zehnerpotenz statt über e: R = 10 kΩ · 10^(B · lg e · (1 : T − 1 : T0)).
const heiss = (c) => 10 * 10 ** (3950 * Math.LOG10E * (1 / (c + 273.15) - 1 / 298.15));
const teiler = (rs, rf, u) => (u / (1 + rs / rf));
// Zweipunktschaltung entlang der gezeichneten Kurve, in Schritten von einer Hundertstelminute.
const schalte = (ein, aus) => {
  const k = kurve("abend", "abend"), zeiten = [];
  let an = false;
  for (let i = 0; i <= 6000; i++) { const u = bei(k, i / 100), neu = an ? u >= aus - 2e-3 : u >= ein - 2e-3; if (neu !== an) zeiten.push(i / 100); an = neu; }
  return zeiten;
};
// Nulldurchgänge nach oben und Umkehrpunkte der gezeichneten Schwingung.
const aufwaerts = () => { const k = kurve("membran", "membran"), t = []; for (let i = 1; i < k.length; i++) if (k[i - 1][1] < 0 && k[i][1] >= -1e-3) t.push(k[i][0]); return t; };
const umkehr = () => { const k = kurve("membran", "membran"), t = []; for (let i = 1; i < k.length - 1; i++) if ((k[i][1] - k[i - 1][1]) * (k[i + 1][1] - k[i][1]) <= 0) t.push(k[i][0]); return t.filter((x, i) => !i || x - t[i - 1] > 0.5); };
const saeule = (ort) => BILD.bahnen.saeulen[ort] || 0;
const ereignisse = (art) => BILD.alarm.ereignisse[art];
const FORMEL = {
  dauer: (g) => 1000 / g.f,
  kennlinie: (g) => bei(kurve("kennlinie", "kennlinie"), zahlAus(g.bei.split(" ")[0])),
  kennlinie_rueck: (g) => ablesen(zahlAus(g.bei.split(" ")[0])),
  widerstand: (g) => g.U / g.I,
  messung: (g) => ablesen(g.U / g.I),
  reihe: (g) => g.RS + g.RF,
  teiler: (g) => teiler(g.RS, g.RF, g.U0),
  spanne: (g) => teiler(g.R2, g.RF, 5) - teiler(g.R1, g.RF, 5),
  differenz: (g) => g.a - g.b,
  einschalten: () => schalte(3.2, 2.8)[0],
  schaltungen: () => schalte(3.2, 3.2).length,
  foto: (g) => g.U0 - (g.U0 * g.fest) / (g.R + g.fest),
  stufen: (g) => parseInt("1".repeat(g.n), 2) + 1,
  stufenbreite: (g) => g.U / (parseInt("1".repeat(g.n), 2) + 1),
  stufe: (g) => stufeBei(g.t),
  bytes: (g) => ((g.r * g.n) / 8) * g.t,
  streifen: (g) => g.R * g.k * g.k,
  streifen_prozent: (g) => 100 * (g.k * g.k - 1),
  periode: () => { const t = aufwaerts(); return Number((t[1] - t[0]).toFixed(2)); },
  ton: () => 1000 / FORMEL.periode(),
  umkehr: (g) => Number(umkehr()[Number(g.nr)].toFixed(2)),
  membran_v: (g) => g.s / g.t,
  bahn: (g) => saeule(g.ort),
  ort_signal: (g) => Number(g.ort) * saeule(g.ort),
  finger: () => { const o = Object.entries(BILD.bahnen.saeulen); return o.reduce((a, [x, s]) => a + x * s, 0) / o.reduce((a, [, s]) => a + s, 0); },
  handschuh: () => Math.max(...Object.values(BILD.bahnen.saeulen)) / 5,
  elektronen: (g) => g.r * g.t,
  pixelzahl: (g) => Math.min(255, Math.floor((255 * g.r * g.t) / 10000)),
  megabyte: (g) => (g.b * g.h * g.n) / 1e6,
  bremskraft: (g) => g.m * g.a,
  bremsweg: (g) => (g.m * g.a) / g.D,
  temperatur: (g) => bei(kurve("temperatur", "temperatur"), Number(g.uhr)),
  druck: (g) => bei(kurve("druck", "druck"), Number(g.uhr)),
  regen: (g) => g.n / 10,
  dach: (g) => (g.n / 10) * g.A,
  hoehe: (g) => g.k * Math.round(FORMEL.druck({ uhr: "0" }) - FORMEL.druck({ uhr: "16" })),
  echo: (g) => (g.v * (g.t / 1000)) / 2,
  laufzeit: (g) => (2 * g.s * 1000) / g.v,
  tiefe: (g) => (g.v / 2) * g.t,
  fehlalarme: (g) => ereignisse("harmlos").filter((s) => s >= g.s).length,
  uebersehen: (g) => ereignisse("Brand").filter((s) => s < g.s).length,
  kompromiss: () => ereignisse("harmlos").filter((s) => s >= 40).length,
};
// Kennlinie rückwärts ablesen: das Stück der fallenden Kurve, in dem der Widerstand liegt.
function ablesen(r) { const k = kurve("kennlinie", "kennlinie"); for (let i = 1; i < k.length; i++) if (k[i - 1][1] >= r && r >= k[i][1]) return k[i - 1][0] + ((k[i - 1][1] - r) * (k[i][0] - k[i - 1][0])) / (k[i - 1][1] - k[i][1]); return NaN; }
// Nummer der Stufe: wie viele Stufengrenzen (0,5 V; 1 V; …) liegen unter der Kurve?
function stufeBei(t) { const u = bei(kurve("wandler", "signal"), t); return [1, 2, 3, 4, 5, 6, 7].filter((z) => z * 0.5 <= u).length; }

// Auf dem Blatt ausdrücklich gerundet („≈“, „etwa“), obwohl der genaue Wert höchstens drei Nachkommastellen hat.
const GERUNDET = new Set(["kennlinie", "kennlinie_rueck", "messung", "temperatur", "druck", "bahn", "ort_signal", "streifen", "einschalten"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  // Manche Bilder haben nur eine Achse mit Zahlen (Hörbereiche, Rauchmelder); die andere Richtung hat dann keinen Wert.
  const gerade = (u, v) => (p) => (u && v && u !== v ? u.wert + ((p - u.px) * (v.wert - u.wert)) / (v.px - u.px) : NaN);
  return { X: gerade(a, b), Y: gerade(c, d) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-sn-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/sn-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: sn-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "sn-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
        marken: [...svg.querySelectorAll("rect, circle, line, polygon")].filter((e) => Object.keys(e.dataset).length).map((e) => ({ ...e.dataset, was: e.tagName, fuell: e.getAttribute("fill"),
          ...Object.fromEntries(["x", "y", "width", "height", "cx", "cy", "x1", "y1"].filter((n) => e.hasAttribute(n)).map((n) => [n, zahl(e.getAttribute(n))])) })),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-sn${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-sn${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-10/sensoren/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-10/sensoren/${seite}-arbeitsblatt-loesung.pdf` };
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
    BILD = Object.fromEntries(Object.entries(A.abb).map(([name, abb]) => {
      // Die Uhrzeiten stehen nur unter der unteren der beiden Wetterkurven; die obere liegt genau darüber.
      const w = welt(name === "temperatur" ? { x: A.abb.druck.achsen.x, y: abb.achsen.y } : abb.achsen);
      return [name, {
        kurven: Object.fromEntries(abb.kurven.map((c) => [c.art, c.punkte.map(([x, y]) => [w.X(x), w.Y(y)])])),
        saeulen: Object.fromEntries(abb.marken.filter((m) => m.bahn).map((m) => [Math.round(w.X(m.x + m.width / 2)), Math.round(w.Y(m.y) - w.Y(m.y + m.height))])),
        ereignisse: Object.fromEntries(["harmlos", "Brand"].map((art) => [art, abb.marken.filter((m) => m.ereignis === art).map((m) => Number(w.X(m.cx).toFixed(1)))])),
      }];
    }));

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
      await oeffne(page, `/physik/klasse-10/sensoren/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js sn`);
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
      const punkte = (abb) => inWelt(abb, abb.messpunkte).sort((u, v) => u[0] - v[0]);
      const glatt = (s) => s.replace(/\s+/g, " ");
      const weltL = (abb, art) => inWelt(abb, (abb.kurven.find((x) => x.art === art) || { punkte: [] }).punkte);
      // An jeder beschrifteten Linie steht wirklich ihr Wert: waagerechte Linien neben sich, senkrechte unter sich.
      for (const B of [A, L]) for (const [name, abb] of Object.entries(B.abb)) for (const r of ["x", "y"]) for (const l of abb.achsen[r])
        pruefe(abb.woerter.some((t) => nahe(t[r], l.px, r === "x" ? 0.05 : 1) && /^−?[\d.]+(,\d+)?$/.test(t.text) && nahe(zahlAus(t.text), l.wert, 1e-9)), `${wo}, Abbildung ${name}: neben der ${r}-Linie ${l.wert} steht nicht ihr Wert`);
      if (seite === "sinne") {
        // Hörbereiche: Zehnerleiter, jeder Strich gleich weit vom vorigen; die Balken beginnen und enden bei ihrer Frequenz.
        const lx = A.abb.hoeren.achsen.x, schritt = (lx[lx.length - 1].px - lx[0].px) / (lx.length - 1);
        pruefe(lx.length === 7 && lx.every((l, i) => l.wert === 10 ** i && nahe(l.px, lx[0].px + i * schritt, 0.01)), `${wo}: die Zehnerleiter der Frequenzen ist nicht gleichmäßig`);
        const freq = (px) => 10 ** ((px - lx[0].px) / schritt);
        const hoert = { Mensch: [20, 20000], Hund: [67, 45000], Fledermaus: [2000, 110000], Maus: [1000, 90000] };
        for (const [blatt, B, n] of [["Arbeitsblatt", A, 3], ["Lösungsblatt", L, 4]]) {
          const balken = B.abb.hoeren.marken.filter((m) => m.hoerer);
          pruefe(balken.length === n, `${wo}, ${blatt}: ${balken.length} Hörbereiche statt ${n}`);
          for (const m of balken) {
            const [u, o] = hoert[m.hoerer];
            pruefe(nahe(freq(m.x) / u, 1, 0.01) && nahe(freq(m.x + m.width) / o, 1, 0.01), `${wo}, ${blatt}: der Balken ${m.hoerer} reicht von ${freq(m.x).toFixed(0)} bis ${freq(m.x + m.width).toFixed(0)} Hz`);
            const t = B.abb.hoeren.woerter.find((x) => x.text === m.hoerer);
            pruefe(!!t && t.y > m.y && t.y < m.y + m.height, `${wo}, ${blatt}: der Name ${m.hoerer} steht nicht an seinem Balken`);
          }
        }
        const b1 = (glatt(L.loesungsteile[1]).match(/b\) (.*?);/) || [])[1] || "";
        for (const [n, [u, o]] of Object.entries(hoert)) pruefe(new RegExp(`\\b${n}\\b`).test(b1) === (u <= 25000 && 25000 <= o), `${wo}: wer 25.000 Hz hört, stimmt bei ${n} nicht („${b1}“)`);
        // Signalkette: Jeder Satz bekommt sein Glied; auf dem Blatt steht keiner an seiner Stelle, und keine Nachbarn stehen nebeneinander.
        const kette = [["Umwelt", /Hand kommt unter den Hahn/], ["Sensor", /macht aus dem Licht eine Spannung/], ["Übertragung", /Kabel führt/], ["Verarbeitung", /vergleicht die Spannung/], ["Ausgabe", /Ventil öffnet sich/]];
        const saetze = A.aufgaben[1].roh.split("\n").map((z) => z.match(/^(\d)\s+(.*)$/)).filter(Boolean).map((m) => [Number(m[1]), kette.findIndex(([, r]) => r.test(m[2]))]);
        pruefe(saetze.length === 5 && new Set(saetze.map((x) => x[1])).size === 5 && !saetze.some((x) => x[1] < 0), `${wo}: die fünf Sätze der Signalkette fehlen (${JSON.stringify(saetze)})`);
        pruefe(saetze.every(([n, g], i) => n !== g + 1 && (!i || Math.abs(g - saetze[i - 1][1]) !== 1)), `${wo}: die Sätze stehen schon (teilweise) in der Reihenfolge der Kette`);
        for (const [n, g] of saetze) pruefe(glatt(L.loesungsteile[2]).includes(`${kette[g][0]}: Satz ${n}`), `${wo}: Satz ${n} gehört zu „${kette[g][0]}“, das Lösungsblatt sagt etwas anderes`);
        // Kennlinie: nachgerechnet, überall fallend; die Tabellenwerte der nächsten Aufgabe liegen darauf.
        const kl = BILD.kennlinie.kurven.kennlinie;
        pruefe(kl.length > 100 && kl.every(([t, r], i) => nahe(r, heiss(t), 0.03) && (!i || r < kl[i - 1][1])), `${wo}: die Kennlinie des Heißleiters stimmt nicht`);
        for (const [t, r] of [[0, 33.6], [20, 12.5], [40, 5.3]]) pruefe(nahe(heiss(t), r, 0.05) && A.aufgaben[3].text.includes(de(r)), `${wo}: bei ${t} °C hat der Heißleiter ${heiss(t).toFixed(2)} kΩ, auf dem Blatt steht ${de(r)}`);
        const tp = punkte(L.abb.teiler), tk = weltL(L.abb.teiler, "signal");
        pruefe(!A.abb.teiler.messpunkte.length && !A.abb.teiler.kurven.length && tp.length === 3 && [[0, 33.6], [20, 12.5], [40, 5.3]].every(([t, r], i) => nahe(tp[i][0], t, 0.05) && nahe(tp[i][1], teiler(r, 5, 5), 0.01)), `${wo}: das Ausgangssignal ist falsch eingetragen, oder es steht schon auf dem Arbeitsblatt`);
        pruefe(tk.length > 30 && tk.every(([t, u]) => nahe(u, teiler(heiss(t), 5, 5), 0.01)), `${wo}: die Kurve des Ausgangssignals stimmt nicht`);
        pruefe(nahe(teiler(12.5, 50, 5), 4, 0.005) && nahe(teiler(5.3, 50, 5), 4.52, 0.005), `${wo}: mit 50 kΩ sind es ${teiler(12.5, 50, 5).toFixed(3)} V und ${teiler(5.3, 50, 5).toFixed(3)} V`);
        // Abend: zwei Schwellen auf ihrer Höhe; grün genau dann, wenn die Lampe leuchtet; mit einer Schwelle an, aus, an, aus, an.
        const ab = L.abb.abend, wa = welt(ab.achsen), sw = ab.marken.filter((m) => m.schwelle), gr = ab.marken.filter((m) => m.an);
        pruefe(!A.abb.abend.marken.some((m) => m.schwelle || m.an) && JSON.stringify(sw.map((m) => Number(wa.Y(m.y1).toFixed(2)))) === "[3.2,2.8]", `${wo}: die Schwellen liegen nicht bei 3,2 V und 2,8 V, oder sie stehen schon auf dem Arbeitsblatt`);
        for (const [u, n] of [[3.2, "ein"], [2.8, "aus"]]) { const t = ab.woerter.find((x) => x.text === n); pruefe(!!t && wa.Y(t.y) > u && wa.Y(t.y) < u + 0.25, `${wo}: „${n}“ steht nicht an der Schwelle ${u}`); }
        const zwei = schalte(3.2, 2.8);
        pruefe(zwei.length === 1 && gr.length === 1 && nahe(wa.X(gr[0].x), zwei[0], 0.1) && nahe(wa.X(gr[0].x + gr[0].width), 60, 0.1), `${wo}: grün ist nicht genau die Zeit, in der die Lampe leuchtet (${zwei.join(", ")})`);
        pruefe(/5-mal: an, aus, an, aus, an/.test(glatt(L.loesungsteile[5])) && schalte(3.2, 3.2).length === 5, `${wo}: mit einer Schwelle schaltet die Lampe ${schalte(3.2, 3.2).length}-mal`);
        // Wandler: Nummern 0 bis 7 in der Mitte ihrer Stufe, jeder Messwert deutlich innerhalb einer Stufe, Bits = Nummer im Zweiersystem.
        const wd = A.abb.wandler, ww = welt(wd.achsen), ws = BILD.wandler.kurven.signal;
        for (let z = 0; z < 8; z++) pruefe(wd.woerter.some((t) => t.text === String(z) && t.x > wd.achsen.x[10].px && nahe(ww.Y(t.y - 0.9), (z + 0.5) * 0.5, 0.02)), `${wo}: die Nummer ${z} steht nicht in der Mitte ihrer Stufe`);
        pruefe(ws.length > 150 && ws.every(([, u]) => u > 0 && u < 4), `${wo}: das Signal verlässt den Messbereich`);
        const bits = [...L.loesungsteile[6].matchAll(/\b([01]{3})\b/g)].map((m) => m[1]);
        for (const [i, t] of [1, 3, 5, 7, 9].entries()) {
          const u = bei(ws, t), n = stufeBei(t);
          pruefe(Math.abs(u - Math.round(u / 0.5) * 0.5) >= 0.15, `${wo}: bei ${t} ms liegt das Signal (${u.toFixed(2)} V) zu nah an einer Stufengrenze, um es abzulesen`);
          pruefe(parseInt(bits[i], 2) === n, `${wo}: bei ${t} ms gehören zur Nummer ${n} nicht die Bits ${bits[i]}`);
        }
        pruefe(!wd.messpunkte.length && punkte(L.abb.wandler).every(([t, u], i) => nahe(t, 2 * i + 1, 0.02) && nahe(u, bei(ws, t), 0.02)) && L.abb.wandler.messpunkte.length === 5, `${wo}: die fünf Messwerte liegen nicht auf dem Signal`);
      }
      if (seite === "anwendungen") {
        // Mikrofon: 200 Hz, 2 µm; die Spannung im Lösungsblatt ist die aus der gezeichneten Auslenkung bestimmte Steigung (µm je ms = mm/s = mV).
        const me = BILD.membran.kurven.membran, sp = weltL(L.abb.spannung, "spannung");
        pruefe(me.length > 150 && me.every(([t, x]) => nahe(x, 2 * Math.sin(2 * Math.PI * 0.2 * t), 0.02)), `${wo}: die Auslenkung der Membran ist keine Schwingung mit 200 Hz und 2 µm`);
        pruefe(!A.abb.spannung.kurven.length && sp.length > 150 && sp.slice(1, -1).every(([t, u]) => nahe(u, (bei(me, t + 0.05) - bei(me, t - 0.05)) / 0.1, 0.05)), `${wo}: die Spannung folgt nicht der Geschwindigkeit der Membran, oder sie steht schon auf dem Arbeitsblatt`);
        pruefe(nahe(bei(me, 5.1) - bei(me, 4.9), 0.5, 0.01), `${wo}: in 0,2 ms bewegt sich die Membran um ${(bei(me, 5.1) - bei(me, 4.9)).toFixed(3)} µm statt 0,5 µm`);
        // Fünf Erfindungen: was sich im Takt des Schalls ändert.
        const wege = { 1861: "Strom an oder aus", 1876: "Magnetfeld in einer Spule", 1878: "Widerstand von Kohlestücken", 1916: "Abstand geladener Platten", heute: "Abstand geladener Platten" };
        for (const [j, x] of Object.entries(wege)) pruefe(glatt(L.loesungsteile[2]).includes(`${j}: ${x}`), `${wo}: ${j} gehört zu „${x}“`);
        // Drei Signale: A in Stufen (heute), B nur an und aus (1861), C ein verkleinertes Abbild des Schalls (1916).
        const si = Object.fromEntries(A.abb.signale.kurven.map((c) => [c.art, c.punkte])), stufen = (p) => new Set(p.map((q) => q[1].toFixed(2))).size;
        const bild = (p, feld) => { const f = A.abb.signale.marken.find((m) => m.feld === feld); return p.map(([x, y]) => [x - f.x, f.y + f.height / 2 - y]); };
        const schall = bild(si.Schall, "Schall"), C = bild(si.C, "C"), B = bild(si.B, "B"), An2 = bild(si.A, "A");
        pruefe(C.length === schall.length && C.every(([x, y], i) => nahe(x, schall[i][0], 0.02) && nahe(y, 0.9 * schall[i][1], 0.02)), `${wo}: Signal C ist kein Abbild des Schalls`);
        pruefe(stufen(si.B) === 2 && B.every(([x, y]) => nahe(bei(schall, x), 0, 0.4) || (y > 1) === (bei(schall, x) > 0)), `${wo}: Signal B ist nicht genau dann an, wenn der Schall nach oben ausschlägt`);
        pruefe(stufen(si.A) >= 6 && stufen(si.A) <= 14 && An2.filter((_, i) => i % 2 === 0).every(([x, y]) => nahe(y, 0.9 * bei(schall, x), 0.9)), `${wo}: Signal A hat ${stufen(si.A)} Stufen oder folgt dem Schall nicht`);
        pruefe(/1861: Signal B, 1916: Signal C, heute: Signal A/.test(glatt(L.loesungsteile[2])), `${wo}: die Signale sind falsch zugeordnet`);
        // Touchscreen: vier Bahnen, ihre Signale genau auf dem Gitter abzulesen.
        pruefe(JSON.stringify(Object.keys(BILD.bahnen.saeulen)) === '["25","30","35","40"]' && Object.values(BILD.bahnen.saeulen).every((s) => s % 10 === 0), `${wo}: die Säulen stehen nicht auf ihren Bahnen oder lassen sich nicht ablesen (${JSON.stringify(BILD.bahnen.saeulen)})`);
        // Bild aus Zahlen: Unter 100 dunkel ergibt einen Pfeil nach oben, auf dem Arbeitsblatt ist noch nichts ausgemalt.
        const soll = ["..#..", ".###.", "#.#.#", "..#..", "..#.."];
        for (const [blatt, Bl, gemalt] of [["Arbeitsblatt", A, false], ["Lösungsblatt", L, true]]) {
          const px = Bl.abb.pixel.marken.filter((m) => m.pixel), weiss = px.filter((m) => m.fuell === "#ffffff").length;
          pruefe(px.length === 25 && weiss === 25 - (gemalt ? soll.join("").split("#").length - 1 : 0), `${wo}, ${blatt}: ${px.length} Pixel, davon ${weiss} weiß`);
          for (const m of px) {
            const i = Math.round((m.x - px[0].x) / m.width), j = Math.round((m.y - px[0].y) / m.height), t = Bl.abb.pixel.woerter.find((w) => w.x > m.x && w.x < m.x + m.width && w.y > m.y && w.y < m.y + m.height);
            const n = t ? Number(t.text) : NaN;
            pruefe((n < 100) === (soll[j][i] === "#") && n >= 0 && n <= 255 && Math.abs(n - 100) > 15 && (!gemalt || (m.fuell !== "#ffffff") === (n < 100)), `${wo}, ${blatt}: das Pixel ${i}, ${j} mit der Zahl ${n} passt nicht zum Pfeil`);
          }
        }
        pruefe(/Einen Pfeil nach oben/.test(glatt(L.loesungsteile[4])), `${wo}: die Lösung nennt den Pfeil nicht`);
        // Lagesensor: Die Masse hängt dorthin, wo am Gerät unten ist; im freien Fall bleibt sie in der Mitte.
        const lage = Object.fromEntries("ABC".split("").map((n) => { const m = A.abb.lagen.marken.find((x) => x.masse === n), r = A.abb.lagen.marken.find((x) => x.ruhe === n); return [n, [m.cx - r.cx, m.cy - r.cy]]; }));
        const wohin = ([x, y]) => (Math.hypot(x, y) < 0.01 ? "fällt" : nahe(x, 0, 0.01) && y > 1 ? "hochkant" : nahe(y, 0, 0.01) && Math.abs(x) > 1 ? "quer" : "?");
        for (const n of "ABC") pruefe(glatt(L.loesungsteile[5]).includes(`${wohin(lage[n])}: ${n}`), `${wo}: das Gerät ${n} ist „${wohin(lage[n])}“, die Lösung sagt etwas anderes`);
        // Wetter: der steilste Zwei-Stunden-Sturz liegt zwischen 16 und 18 Uhr; bis 16 Uhr fällt der Druck, danach steigt er.
        const te = BILD.temperatur.kurven.temperatur, dr = BILD.druck.kurven.druck;
        pruefe(te.length === 25 && dr.length === 25 && te.every(([t, x], i) => nahe(t, i, 0.02) && nahe(x, Math.round(x), 0.05)) && dr.every(([, p]) => nahe(p, Math.round(p), 0.05)), `${wo}: die Wetterkurven haben nicht je einen ganzen Wert je Stunde`);
        const sturz = [...Array(23).keys()].map((i) => te[i][1] - te[i + 2][1]), groesster = sturz.indexOf(Math.max(...sturz));
        pruefe(groesster === 16 && sturz.filter((x) => x >= 7).every((x) => x <= sturz[16]) && Math.max(...sturz.slice(18)) <= 4, `${wo}: der steilste Sturz beginnt um ${groesster} Uhr`);
        pruefe(dr.every(([, p], i) => !i || (i <= 16 ? p <= dr[i - 1][1] + 0.05 : p >= dr[i - 1][1] - 0.05)), `${wo}: der Druck fällt nicht bis 16 Uhr und steigt danach`);
        // Echo: Ursprungsgerade mit v : 2 und vier Punkte darauf.
        const eg = weltL(L.abb.echo, "echo"), ep = punkte(L.abb.echo);
        pruefe(!A.abb.echo.messpunkte.length && !A.abb.echo.kurven.length && eg.length === 2 && nahe(eg[0][1], 0, 0.005) && nahe(eg[1][1] / eg[1][0], 0.1715, 0.0005) && ep.length === 4 && ep.every(([t, s], i) => nahe(t, 2 * i + 2, 0.02) && nahe(s, FORMEL.echo({ t, v: 343 }), 0.01)), `${wo}: Abstand und Laufzeit sind falsch eingetragen, oder sie stehen schon auf dem Arbeitsblatt`);
        // Rauchmelder: 20 harmlose Ereignisse, 10 Brände, keines genau auf einer Schwelle; drei Schwellen im Lösungsblatt.
        const hm = ereignisse("harmlos"), br = ereignisse("Brand"), al = L.abb.alarm, wl = welt(al.achsen), sl = al.marken.filter((m) => m.schwelle).map((m) => Math.round(wl.X(m.x1)));
        pruefe(hm.length === 20 && br.length === 10 && ![...hm, ...br].some((s) => [30, 40, 50, 70].some((x) => Math.abs(s - x) < 0.9)), `${wo}: ${hm.length} harmlose Ereignisse und ${br.length} Brände, oder eines liegt auf einer Schwelle`);
        pruefe(JSON.stringify(sl) === "[30,50,70]" && !A.abb.alarm.marken.some((m) => m.schwelle), `${wo}: die Schwellen liegen bei ${sl.join(", ")}`);
        const hy = A.abb.alarm.marken.filter((m) => m.ereignis);
        for (const n of ["harmlos", "Brand"]) { const t = A.abb.alarm.woerter.find((x) => x.text === n); pruefe(!!t && hy.filter((m) => m.ereignis === n).every((m) => nahe(m.cy, t.y - 0.9, 0.1)), `${wo}: „${n}“ steht nicht an seiner Reihe`); }
        pruefe(hm.filter((s) => s >= 30).length === 10 && !br.some((s) => s < 40) && /jedes zweite harmlose Ereignis/.test(glatt(L.loesungsteile[8])), `${wo}: das Urteil zu den Schwellen 30 und 40 stimmt nicht`);
        // Steckbrief: die fünf Fragen der Seite, dazu die nach der Täuschung.
        const fragen = JSON.parse((fs.readFileSync(path.join(EINHEIT, "anwendungen.js"), "utf8").match(/const FRAGEN = (\[.*?\]);/) || [])[1] || "[]");
        pruefe(fragen.length === 5 && fragen.every((q) => A.aufgaben[8].text.includes(q)) && /Was kann den Sensor täuschen\?/.test(A.aufgaben[8].text), `${wo}: der Steckbrief hat nicht die fünf Fragen der Seite`);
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
