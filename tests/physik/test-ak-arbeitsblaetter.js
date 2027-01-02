// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Akustische Phänomene“ (Physik, Klasse 7; gebaut von
// tools/arbeitsblatt/ak-arbeitsblaetter.py nach demselben Bauplan wie die zu Praxis und Forschung).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-pf-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff).
// Was man auf dem Blatt aus einer Abbildung oder Tabelle abliest (Amplitude, Dauer einer Schwingung, Verdichtungen im Teilchenbild,
// Hörbereiche, welche Versuche sich nur in einer Größe unterscheiden), liest auch die Prüfung dort ab.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-7/akustische-phaenomene");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["schallentstehung", "schallausbreitung", "schallwahrnehmung"];
const OHNE_AUFGABE = { schallentstehung: [], schallausbreitung: [], schallwahrnehmung: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Ein Blatt kennt keinen Stoff einer späteren Seite; kein Blatt nennt Sinus, Logarithmus oder Wellenlänge.
const SPAETER = {
  schallentstehung: /Verdichtung|Schallgeschwindigkeit|Echo|[Rr]efle[kx]|[Aa]bsor|Resonanz|Dezibel|\bdB\b|Trommelfell|Ultraschall|Sinus|[Ll]ogarithm|Wellenlänge/,
  schallausbreitung: /Dezibel|\bdB\b|Schallpegel|Trommelfell|Hörschnecke|Ultraschall|Infraschall|Sinus|[Ll]ogarithm|Wellenlänge/,
  schallwahrnehmung: /Sinus|[Ll]ogarithm|Wellenlänge/,
};
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { schallentstehung: [2, 1], schallausbreitung: [2, 1], schallwahrnehmung: [2, 1] };
// Stoff des optionalen Abschnitts (Instrumente, Resonanz, Richtungshören) gehört nur in die optionale Aufgabe.
const NUR_OPTIONAL = { schallentstehung: /Panflöte|Xylofon|Rohr/, schallausbreitung: /Resonanz|[Mm]itschwing|Schaukel/, schallwahrnehmung: /Umweg|Richtung/ };

const zahlAus = (s) => Number(String(s).replace(/−/g, "-").replace(/[\s.]/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
const de = (x, st = 3) => {
  const g = Number(x.toFixed(st));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: false }).replace("-", "−");
};
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

// ---------- eigene Formeln für jede Art von Wert ----------
// Was man auf dem Blatt ablesen soll, liest auch die Prüfung ab: BILD enthält Zeiger, Kurven und Punkte der Abbildungen des
// ARBEITSBLATTS in ihren Einheiten, zurückgerechnet aus dem SVG.
let BILD = {};
// Zeitpunkte, an denen eine Kurve von unten nach oben durch null geht; aus ihnen die Dauer einer Schwingung.
const anstiege = (k) => { const t = []; for (let i = 1; i < k.length; i++) if (k[i - 1][1] < 0 && k[i][1] >= 0) t.push(k[i - 1][0] + ((k[i][0] - k[i - 1][0]) * -k[i - 1][1]) / (k[i][1] - k[i - 1][1])); return t; };
const dauer = (k) => { const t = anstiege(k); return (t[t.length - 1] - t[0]) / (t.length - 1); };
const hoehe = (k) => Math.max(...k.map((p) => p[1]));
const ton = () => BILD.bild.kurven.ton;
// Nach wie vielen Millisekunden liegt ein Schwingungsbild wieder auf sich selbst? Die erste Verschiebung, bei der das passt.
const bei = (k, x) => { let i = 1; while (i < k.length - 1 && k[i][0] < x) i++; return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); };
const abweichung = (k, v) => { let m = 0; for (let x = 0; x + v <= 16; x += 0.1) m = Math.max(m, Math.abs(bei(k, x + v) - bei(k, x))); return m / hoehe(k); };
const wiederholung = (k) => { for (let v = 0.5; v <= 12; v += 0.05) if (abweichung(k, v) < 0.12) { let best = v; for (let u = v; u < v + 0.3; u += 0.01) if (abweichung(k, u) < abweichung(k, best)) best = u; return best; } return NaN; };
const halbiert = (n) => { let h = 40; for (let i = 0; i < n; i++) h /= 2; return h; };                // Stunden je Woche nach n Schritten zu 3 dB
const erlaubt = (db) => halbiert((db - 75) / 3);
const verdopplungen = (x) => { let n = 0; while (x > 1) { x /= 2; n++; } return n; };
const V = { Luft: 340, Wasser: 1500 };
const FORMEL = {
  dauer: (g) => g.ms / g.n,
  je_sekunde: (g) => g.n * (1000 / g.ms),
  amplitude: () => hoehe(ton()),
  spanne: () => hoehe(ton()) + hoehe(ton().map(([x, y]) => [x, -y])),
  frequenz: (g) => g.n / g.s,
  dauer_bild: () => dauer(ton()),
  frequenz_bild: () => 1000 / dauer(ton()),
  produkt: (g) => g.l0 * g.f0,
  saite: (g) => g.f0 / (g.l / g.l0),
  laenge: (g) => g.l0 / (g.f / g.f0),
  rohr: (g) => g.l0 / (g.f / g.f0),
  wiederholung: () => wiederholung(BILD.arten.D),
  klang: () => 1000 / wiederholung(BILD.arten.D),
  berg: (g) => BILD.teilchen.berge[Number(g.nr) - 1],
  vorruecken: (g) => (BILD.teilchen.berge[0] - BILD.teilchen.berge[1]) / g.takt,
  gewitter: (g) => g.t * g.v,
  zeit: (g) => g.s / g.v,
  pause: (g) => g.s / 340 - g.s / 5200,
  echo: (g) => V[g.stoff] * (g.t / 2),
  rest: (g) => { let x = 100; for (let i = 0; i < g.n; i++) x -= (x * g.schluckt) / 100; return x; },
  fehler_weg: (g) => g.v * g.t,
  fehler_echo: (g) => 340 * (g.t / 2),
  schaukel: (g) => g.s / g.n,
  khz: (g) => g.f / 1000,
  pegel: (g) => g.L - 6 * verdopplungen(g.d),
  pegel_n: (g) => g.L + 3 * verdopplungen(g.z === "zwei" ? 2 : g.z),
  pegel_beides: (g) => g.L - 6 * verdopplungen(g.d) + 3 * (/^Zwei/.test(g.z) ? 1 : NaN),
  woche: (g) => (g.min * 7) / 60,
  erlaubt: (g) => erlaubt(g.db),
  minuten: (g) => (erlaubt(g.db) * 60) / 7,
  laerm: (g) => g.ab.reduce((a, b) => a - b, g.L),
  richtung: (g) => g.cm / g.je,
};

// Auf dem Blatt ausdrücklich gerundet („≈“, „etwa“), obwohl der genaue Wert höchstens drei Nachkommastellen hat.
const GERUNDET = new Set(["amplitude", "spanne", "dauer_bild", "frequenz_bild", "wiederholung", "klang", "berg", "vorruecken", "rest"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  // Manche Bilder haben nur eine Achse mit Zahlen (Hörbereiche, Rauchmelder); die andere Richtung hat dann keinen Wert.
  const gerade = (u, v) => (p) => (u && v && u !== v ? u.wert + ((p - u.px) * (v.wert - u.wert)) / (v.px - u.px) : NaN);
  return { X: gerade(a, b), Y: gerade(c, d) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-ak-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/ak-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: ak-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "ak-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
          ...Object.fromEntries(["x", "y", "width", "height", "cx", "cy", "x1", "y1", "x2", "y2"].filter((n) => e.hasAttribute(n)).map((n) => [n, zahl(e.getAttribute(n))])) })),
        kreise: [...svg.querySelectorAll("circle")].map((c) => [zahl(c.getAttribute("cx")), zahl(c.getAttribute("cy")), zahl(c.getAttribute("r"))]),
        rahmen: [...svg.querySelectorAll("rect[data-bild]")].map((c) => ({ bild: c.dataset.bild, x: zahl(c.getAttribute("x")), b: zahl(c.getAttribute("width")), m: zahl(c.getAttribute("y")) + zahl(c.getAttribute("height")) / 2 })),
        // Teile des Ohrs und ihre Nummern: in Bildpunkten der Anzeige, denn die Teile stehen in einer verkleinerten Gruppe.
        ohr: [...svg.querySelectorAll("[data-ohrteil]")].map((e) => { const b = e.getBoundingClientRect(); return { nr: e.dataset.ohrteil, x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }; }),
        stationen: [...svg.querySelectorAll("[data-station]")].map((e) => { const b = e.getBoundingClientRect(); return { nr: e.dataset.station, x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2 }; }),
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
        merkmale: [...document.querySelectorAll("[data-paare], [data-teil], [data-reihe], [data-art-von], [data-hoeren], [data-zuviel], [data-wo], span[data-station]")].map((e) => ({ ...e.dataset, text: e.textContent.trim() })),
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-ak${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-ak${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-7/akustische-phaenomene/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-7/akustische-phaenomene/${seite}-arbeitsblatt-loesung.pdf` };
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
      const w = welt(abb.achsen);
      const b = { kurven: Object.fromEntries(abb.kurven.map((c) => [c.art, c.punkte.map(([x, y]) => [w.X(x), w.Y(y)])])), punkte: abb.messpunkte.map(([x, y]) => [w.X(x), w.Y(y)]) };
      // Vier Schwingungsbilder ohne Achse: 16 ms auf die Breite des Kastens, Höhe über der Mittellinie in mm.
      if (name === "arten") for (const r of abb.rahmen) {
        const c = abb.kurven.find((k) => k.punkte[0][0] >= r.x - 0.1 && k.punkte[0][0] <= r.x + r.b);
        b[r.bild] = c.punkte.map(([x, y]) => [(16 * (x - r.x)) / r.b, r.m - y]);
      }
      // Verdichtungen: Mitten der engsten Lücken zwischen Nachbarn einer Reihe, zu Gruppen zusammengefasst und gemittelt.
      if (name === "teilchen") {
        const reihen = new Map();
        for (const [x, y] of abb.kreise) reihen.set(y, [...(reihen.get(y) || []), w.X(x)]);
        const luecken = [...reihen.values()].flatMap((z) => { const s = z.slice().sort((p, q) => p - q); return s.slice(1).map((x, i) => [(x + s[i]) / 2, x - s[i]]); }).sort((p, q) => p[0] - q[0]);
        const eng = luecken.filter(([, l]) => l < 2.55), gruppen = [];
        for (const [x] of eng) { const g = gruppen[gruppen.length - 1]; if (g && x - g[g.length - 1] < 8) g.push(x); else gruppen.push([x]); }
        b.berge = gruppen.map((g) => (g[0] + g[g.length - 1]) / 2).reverse();
        b.luecken = luecken;
        b.reihen = reihen.size;
      }
      return [name, b];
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
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["physik", "physik-klasse-7", "lehrkraft"])));
      await oeffne(page, `/physik/klasse-7/akustische-phaenomene/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js ak`);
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
      const wieviele = { schallentstehung: [5, 5], schallausbreitung: [5, 5], schallwahrnehmung: [4, 4] }[seite], html = fs.readFileSync(path.join(WURZEL, `physik/klasse-7/akustische-phaenomene/${seite}.html`), "utf-8");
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
      const weltL = (abb, art) => inWelt(abb, (abb.kurven.find((x) => x.art === art) || { punkte: [] }).punkte);
      // An jeder beschrifteten Linie steht wirklich ihr Wert: waagerechte Linien neben sich, senkrechte unter sich.
      for (const B of [A, L]) for (const [name, abb] of Object.entries(B.abb)) for (const r of ["x", "y"]) for (const l of abb.achsen[r])
        pruefe(abb.woerter.some((t) => nahe(t[r], l.px, r === "x" ? 0.05 : 1) && /^−?[\d.]+(,\d+)?$/.test(t.text) && nahe(zahlAus(t.text), l.wert, 1e-9)), `${wo}, Abbildung ${name}: neben der ${r}-Linie ${l.wert} steht nicht ihr Wert`);
      const zeilen = (i) => A.aufgaben[i].roh.split("\n").map((z) => z.trim().split(/\t/).map((c) => c.replace(/\s+/g, " ").trim()));
      const reihe = (i, kopf, n = 0) => (zeilen(i).filter((z) => z[0] === kopf)[n] || []).slice(1).map(zahlAus);
      const gleichViele = (a, b, eps) => a.length === b.length && a.every((x, i) => nahe(x, b[i], eps));
      const werteVon = (art) => L.werte.filter((w) => w.art === art);
      const merkmal = (name) => L.merkmale.filter((m) => name in m);
      const tabelle = (i, erste) => zeilen(i).filter((z) => erste.test(z[0]));
      if (seite === "schallentstehung") {
        // Schwingungsbild: 250 Hz; die Lösung hat doppelt so hohe Berge an denselben Stellen, auf dem Arbeitsblatt steht sie nicht.
        const laut = weltL(L.abb.bild, "lauter"), k = ton();
        pruefe(nahe(hoehe(k), 0.3, 0.003) && nahe(dauer(k), 4, 0.01) && !A.abb.bild.kurven.some((c) => c.art === "lauter"), `${wo}: das Schwingungsbild zeigt ${hoehe(k).toFixed(3)} mm und ${dauer(k).toFixed(3)} ms, oder die Lösung steht schon da`);
        pruefe(laut.length === k.length && laut.every(([x, y], i) => nahe(x, k[i][0], 0.02) && nahe(y, 2 * k[i][1], 0.006)), `${wo}: der lautere Ton hat nicht überall die doppelte Auslenkung`);
        pruefe(/lauter/.test(L.loesungsteile[3]) && /Tonhöhe ist dieselbe/.test(L.loesungsteile[3]), `${wo}: Aufgabe 3 nennt nicht, was gleich bleibt`);
        // Versuche: Welche Paare unterscheiden sich nur im Überstand? Aus der Tabelle des Arbeitsblatts gelesen.
        const v = tabelle(1, /^[A-D]$/);
        const paare = (sp) => v.flatMap((a, i) => v.slice(i + 1).filter((b) => [1, 2].every((n) => (a[n] !== b[n]) === (n === sp))).map((b) => `${a[0]} und ${b[0]}`)).join("; ");
        pruefe(v.length === 4 && paare(1) === (merkmal("paare")[0] || {}).text, `${wo}: nur im Überstand verschieden sind ${paare(1)}, die Lösung nennt ${(merkmal("paare")[0] || {}).text}`);
        for (const z of v) pruefe(nahe(8000 / zahlAus(z[1].replace(" cm", "")) ** 2, zahlAus(z[3]), 1e-9), `${wo}: Messung ${z[0]} passt nicht zu den anderen (${z.join(" | ")})`);
        const ad = [v[0], v[3]];
        pruefe(ad[0][1] !== ad[1][1] && ad[0][2] !== ad[1][2], `${wo}: A und D unterscheiden sich nicht in beiden Größen`);
        // Protokoll: Jeder Satz bekommt seinen Teil, keine zwei aufeinanderfolgenden Teile stehen nebeneinander.
        const teile = [["Frage und Vermutung", /\? Ich vermute: ja\.$/], ["Material und Skizze", /Gummiband, Schuhkarton/], ["Durchführung", /^Ich spanne/], ["Beobachtung und Messwerte", /^Nach dem Spannen war/], ["Auswertung", /^Die Vermutung ist gestützt: Je stärker/]];
        const saetze = tabelle(1, /^[1-5]$/).filter((z) => z.length > 1).map((z) => [z[0], teile.findIndex(([, re]) => re.test(z[1]))]);
        pruefe(saetze.length === 5 && new Set(saetze.map((x) => x[1])).size === 5 && !saetze.some((x) => x[1] < 0), `${wo}: die fünf Sätze des Protokolls fehlen (${JSON.stringify(saetze)})`);
        pruefe(saetze.every(([n, g], i) => Number(n) !== g + 1 && (!i || Math.abs(g - saetze[i - 1][1]) !== 1)), `${wo}: die Sätze stehen schon (teilweise) in der Reihenfolge des Protokolls`);
        for (const [n, g] of saetze.filter((x) => x[1] >= 0)) pruefe((merkmal("teil").find((m) => m.teil === teile[g][0]) || {}).text === n, `${wo}: Satz ${n} gehört zu „${teile[g][0]}“, das Lösungsblatt sagt etwas anderes`);
        // Zwei Vermutungen an der Tabelle prüfen: länger → höher (A, B) und weiter heruntergedrückt → höher (A, C).
        const sagt = (a, b, sp) => (Math.sign(zahlAus(b[3]) - zahlAus(a[3])) === Math.sign(zahlAus(b[sp]) - zahlAus(a[sp])) ? "gestützt" : "widerlegt"), zwei = glatt(L.loesungsteile[2]), auf = glatt(A.text);
        pruefe(/Michael vermutet: „Je weiter das Lineal übersteht, desto höher klingt es\.“/.test(auf) && zwei.includes(`Michaels Vermutung ist ${sagt(v[0], v[1], 1)}.`), `${wo}: A und B sagen „${sagt(v[0], v[1], 1)}“, die Lösung etwas anderes`);
        pruefe(/Petra vermutet: „Je weiter man es herunterdrückt, desto höher klingt es\.“ Was sagen A und C dazu\?/.test(auf) && v[0][1] === v[2][1] && v[0][2] !== v[2][2] && zwei.includes(`beide Male sind es ${v[0][3]} Schwingungen in 1 s: ${sagt(v[0], v[2], 2)}.`), `${wo}: A und C sagen „${sagt(v[0], v[2], 2)}“, die Lösung etwas anderes`);
        // Töne: nach der Frequenz geordnet, die aus der Tabelle folgt.
        const toene = tabelle(3, /Saite$|Mücke|Hummel|Trillerpfeife/).map((z) => [z[0], zahlAus(z[1]) / zahlAus(z[2].replace(" s", ""))]).sort((a, b) => a[1] - b[1]);
        pruefe(toene.length === 4 && toene.map((x) => x[0]).join(", ") === (merkmal("reihe")[0] || {}).text, `${wo}: vom tiefsten zum höchsten ist ${toene.map((x) => x.join(" ")).join(", ")}`);
        pruefe(/stärker spannen: höher; dickere Saite: tiefer; fester zupfen: weder noch, nur lauter/.test(glatt(L.loesungsteile[5])), `${wo}: wovon die Tonhöhe der Saite abhängt, steht nicht in der Lösung`);
        pruefe(reihe(4, "Länge in cm").length === 5 && reihe(4, "Länge in cm").slice(1).every((l, i) => (werteVon("saite")[i] || { gegeben: {} }).gegeben.l === l), `${wo}: die Frequenzen gehören nicht zu den Saitenlängen der Tabelle`);
        // Schallarten: B wiederholt sich als reiner Ton, D wiederholt sich mit mehreren Bergen, A nie, C ist ein Stoß, der abklingt.
        const R = Object.fromEntries(Object.entries(BILD.arten).filter(([b]) => /^[A-D]$/.test(b))), berge = (c) => { let n = 0; for (let i = 1; i < c.length - 1; i++) if (c[i][1] > c[i - 1][1] && c[i][1] >= c[i + 1][1]) n++; return n; };
        const erkannt = {};
        for (const [b, c] of Object.entries(R)) {
          const w = wiederholung(c);
          erkannt[b] = c.filter(([x]) => x < 2.9).every(([, y]) => Math.abs(y) < 0.05) ? "Knall" : !(w < 12) ? "Geräusch" : berge(c) > (1.5 * 16) / w ? "Klang" : "Ton";
        }
        pruefe(Object.keys(erkannt).length === 4 && new Set(Object.values(erkannt)).size === 4, `${wo}: die vier Bilder sind nicht vier verschiedene Arten (${JSON.stringify(erkannt)})`);
        for (const [b, art] of Object.entries(erkannt)) pruefe((merkmal("artVon").find((m) => m.artVon === b) || {}).text === art, `${wo}: Bild ${b} zeigt ${art}, die Lösung sagt etwas anderes`);
        const knall = R[Object.keys(erkannt).find((b) => erkannt[b] === "Knall")] || [[0, 1]];
        pruefe(Math.max(...knall.filter(([x]) => x > 12).map(([, y]) => Math.abs(y))) < 0.05 * hoehe(knall), `${wo}: der Knall klingt nicht ab`);
        for (const [b, c] of Object.entries(R)) pruefe(nahe(c[0][0], 0, 0.02) && nahe(c[c.length - 1][0], 16, 0.02) && c.every(([, y]) => Math.abs(y) <= 10), `${wo}: Bild ${b} füllt seinen Kasten von 0 ms bis 16 ms nicht oder ragt hinaus`);
      }
      if (seite === "schallausbreitung") {
        const lag = L.loesungsteile[1].split("\n").map((z) => z.split("\t").map((c) => c.trim())).filter((z) => z.length === 3 && z[0] !== "Sender");
        pruefe(JSON.stringify(lag.map((z) => z[1])) === JSON.stringify(["Luft", "Wasser", "Heizungsrohr"]) && /Petras Ohr/.test(lag[0][2]) && /Wal/.test(lag[1][0]) && /Thomas’ Ohr/.test(lag[2][2]), `${wo}: Sender, Träger und Empfänger stimmen nicht (${JSON.stringify(lag)})`);
        // Teilchenbild: sechs Reihen, zwei Verdichtungen 68 cm auseinander, dazwischen sind die Lücken am größten.
        const T = BILD.teilchen;
        pruefe(T.reihen === 6 && T.berge.length >= 2 && nahe(T.berge[0] - T.berge[1], 68, 1.2), `${wo}: im Teilchenbild liegen die Verdichtungen bei ${T.berge.map((x) => x.toFixed(1)).join(", ")} cm`);
        const mitte = (T.berge[0] + T.berge[1]) / 2, l = (x) => T.luecken.filter(([p]) => Math.abs(p - x) < 5).map((p) => p[1]), mw = (a) => a.reduce((p, q) => p + q, 0) / a.length;
        pruefe(mw(l(mitte)) > 1.8 * mw(l(T.berge[1])) && T.luecken.every(([, x]) => x > 1.3), `${wo}: zwischen den Verdichtungen sind die Teilchen nicht deutlich weiter auseinander, oder sie berühren sich`);
        // Weg des Schalls: auf dem Arbeitsblatt leer, in der Lösung die Gerade durch den Ursprung mit 340 m je Sekunde.
        const g = weltL(L.abb.weg, "luft"), ab = weltL(L.abb.weg, "ablesen");
        pruefe(!A.abb.weg.kurven.length && g.length === 2 && nahe(g[0][0], 0, 0.02) && nahe(g[0][1], 0, 5) && nahe(g[1][1] / g[1][0], 340, 1.5) && nahe(g[1][1], 2000, 5), `${wo}: die Gerade im Weg-Zeit-Diagramm stimmt nicht, oder sie steht schon auf dem Arbeitsblatt`);
        pruefe(ab.length === 3 && nahe(ab[0][1], 1000, 5) && nahe(ab[1][0], 1000 / 340, 0.02) && nahe(ab[1][1], 1000, 5) && nahe(ab[2][0], ab[1][0], 0.02) && nahe(ab[2][1], 0, 5), `${wo}: die Ableselinien für 1000 m stimmen nicht`);
        pruefe(reihe(2, "Zeit in s").every((t, i) => (werteVon("gewitter")[i] || { gegeben: {} }).gegeben.t === t), `${wo}: die Entfernungen gehören nicht zu den Zeiten der Tabelle`);
        // Vermutung „laut kommt früher an“: gleiche Zeit für beide, und sie passt zu Weg und Schallgeschwindigkeit.
        const sl = glatt(A.text).match(/Caroline vermutet: „Einen lauten Schlag hört man früher als einen leisen\.“ In (\d+) m Entfernung stoppt sie beim lauten und beim leisen Schlag ([\d,]+) s\./);
        pruefe(!!sl && nahe(zahlAus(sl[1]) / 340, zahlAus(sl[2]), 1e-9) && /c\) Widerlegt: Nur die Lautstärke ist verschieden, die Zeit ist gleich\./.test(glatt(L.loesungsteile[3])), `${wo}: die Vermutung zur Lautstärke passt nicht zu Messwert oder Lösung`);
        const st = tabelle(3, /unter Wasser|in der Luft|in einer Eisenschiene/).map((z) => zahlAus(z[2].replace(" m/s", "")));
        pruefe(JSON.stringify(st) === "[1500,340,5200]", `${wo}: die Schallgeschwindigkeiten ${st.join(", ")} sind nicht die der Seite`);
        pruefe(/näher als 17 m/.test(L.loesungsteile[5]) && nahe(340 * 0.1 / 2, 17, 1e-9), `${wo}: ab wann man ein Echo hört, steht nicht in der Lösung`);
        pruefe(reihe(5, "nach so vielen Reflexionen").join() === "0,1,2,3", `${wo}: die Tabelle der Reflexionen fehlt`);
      }
      if (seite === "schallwahrnehmung") {
        // Vermutung „doppelter Abstand, halber Schallpegel“, geprüft an der Tabelle mit dem Rasenmäher.
        const eins = zahlAus((tabelle(2, /^ein Rasenmäher/)[0] || [])[1].replace(" dB", "")), vm = glatt(L.loesungsteile[3]).match(/c\) Widerlegt: Die Hälfte von (\d+) dB wären (\d+) dB, in 2 m Abstand sind es aber (\d+) dB\. Bei jeder Verdopplung sind es (\d+) dB weniger/);
        pruefe(!!vm && zahlAus(vm[1]) === eins && zahlAus(vm[2]) === eins / 2 && zahlAus(vm[3]) === Math.round(eins - 20 * Math.log10(2)) && zahlAus(vm[4]) === Math.round(20 * Math.log10(2)) && /Johannes vermutet: „Doppelter Abstand, halber Schallpegel\.“/.test(glatt(A.text)), `${wo}: die Vermutung zum Schallpegel passt nicht zu Tabelle oder Lösung (${vm && vm[0]}, Tabelle ${eins})`);
        // Ohr: Jede Nummer steht ihrem Teil am nächsten, und das Lösungsblatt nennt die Stationen in der Reihenfolge des Schalls.
        const o = A.abb.ohr, ab = (s, t) => Math.hypot(Math.max(t.x0 - s.x, 0, s.x - t.x1), Math.max(t.y0 - s.y, 0, s.y - t.y1));
        pruefe(o.ohr.length === 6 && o.stationen.length === 6, `${wo}: im Ohr fehlen Teile oder Nummern`);
        for (const s of o.stationen) { const n = o.ohr.slice().sort((p, q) => ab(s, p) - ab(s, q))[0]; pruefe(n && n.nr === s.nr, `${wo}: Nummer ${s.nr} steht näher an Teil ${n && n.nr}`); }
        const namen = ["Ohrmuschel", "Gehörgang", "Trommelfell", "Gehörknöchelchen", "Hörschnecke", "Hörnerv"];
        namen.forEach((n, i) => pruefe((merkmal("station").find((m) => m.station === String(i + 1)) || {}).text === n, `${wo}: Station ${i + 1} heißt nicht ${n}`));
        pruefe(/Hohe Töne gleich am Eingang/.test(L.loesungsteile[1]), `${wo}: wo hohe Töne empfangen werden, stimmt nicht`);
        // Hörbereiche: Balken aus den dicken Strichen (zehnfache Frequenz, gleicher Abstand) zurückgerechnet.
        const le = A.abb.leiter, dek = le.marken.filter((m) => m.dekade).sort((a, b) => a.x1 - b.x1);
        const schritt = (dek[dek.length - 1].x1 - dek[0].x1) / (dek.length - 1);
        pruefe(dek.length === 5 && dek.every((d, i) => Number(d.dekade) === 10 ** (i + 1) && nahe(d.x1, dek[0].x1 + i * schritt, 0.02) && le.woerter.some((t) => nahe(t.x, d.x1, 0.02) && t.text === ["10 Hz", "100 Hz", "1 kHz", "10 kHz", "100 kHz"][i])), `${wo}: die Leiter der Frequenzen ist falsch beschriftet`);
        const hz = (x) => 10 ** (1 + (x - dek[0].x1) / schritt);
        const SOLL = { Mensch: [20, 20000], Hund: [67, 45000], Katze: [45, 65000], Fledermaus: [2000, 110000], Delfin: [150, 150000] };
        const tiere = le.marken.filter((m) => m.tier).map((m) => ({ n: m.tier, von: hz(m.x), bis: hz(m.x + m.width), y: m.y }));
        pruefe(tiere.length === 5, `${wo}: ${tiere.length} Hörbereiche statt 5`);
        for (const t of tiere) pruefe(nahe(t.von / SOLL[t.n][0], 1, 0.01) && nahe(t.bis / SOLL[t.n][1], 1, 0.01) && le.woerter.some((w) => w.text === t.n && w.y > t.y && w.y < t.y + 4.5), `${wo}: ${t.n} ist von ${t.von.toFixed(0)} Hz bis ${t.bis.toFixed(0)} Hz gezeichnet`);
        const z2 = zeilen(1), fragen = z2.slice(z2.findIndex((z) => z[0] === "Ton")).filter((z) => /^[\d.]+ Hz$/.test(z[0])).map((z) => zahlAus(z[0].replace(" Hz", "")));
        pruefe(fragen.length === 4 && merkmal("hoeren").length === 4, `${wo}: ${fragen.length} Töne in Aufgabe 2`);
        fragen.forEach((x, i) => {
          const wer = tiere.filter((t) => t.von <= x && x <= t.bis).map((t) => t.n).join(", "), m = merkmal("hoeren")[i] || {};
          pruefe(Number(m.hoeren) === x && m.text === wer, `${wo}: ${x} Hz hören ${wer}, die Lösung nennt ${m.text}`);
          for (const t of tiere) pruefe(Math.abs(Math.log10(x / t.von)) * schritt > 1 && Math.abs(Math.log10(x / t.bis)) * schritt > 1, `${wo}: ${x} Hz liegt zu nah am Rand des Balkens von ${t.n}, um es abzulesen`);
        });
        pruefe(tiere.every((t) => t.n !== "Katze" || (t.bis > 30000)) && /zwischen 20 kHz und 65 kHz/.test(L.loesungsteile[2]), `${wo}: der Apparat gegen Katzen`);
        // Musik: zu viel ist es, wenn die Zeit der Woche über der erlaubten liegt.
        for (const z of tabelle(3, /^(Michael|Simone|Thomas)$/)) {
          const db = zahlAus(z[1].replace(" dB", "")), h = (7 * zahlAus(z[2].replace(" min", ""))) / 60, m = merkmal("zuviel").find((q) => q.zuviel === z[0]) || {};
          pruefe(m.text === (h > erlaubt(db) ? "ja" : "nein"), `${wo}: ${z[0]} hört ${h} h bei ${db} dB, erlaubt sind ${erlaubt(db)} h — die Lösung sagt „${m.text}“`);
        }
        pruefe(erlaubt(81) > 7 && erlaubt(90) < 7, `${wo}: der Rat an Simone stimmt nicht`);
        // Lärmschutz: wo jede Maßnahme wirkt; mit der vorgeschlagenen Auswahl höchstens 30 dB, ohne Wand und mit gekipptem Fenster mehr.
        const WO = { Ohrstöpsel: "Empfänger", "Tempo 30": "Quelle", Lärmschutzwand: "Weg", "Fenster schließen": "Weg", "leiser Straßenbelag": "Quelle", "Fenster kippen": "Weg" };
        const mass = Object.fromEntries(tabelle(4, /./).filter((z) => z[0] in WO).map((z) => [z[0], zahlAus((z[1].match(/^(\d+) dB/) || [])[1])]));
        pruefe(Object.keys(mass).length === 6, `${wo}: ${Object.keys(mass).length} Maßnahmen statt 6`);
        for (const [n, ort] of Object.entries(WO)) pruefe((merkmal("wo").find((m) => m.wo === n) || {}).text === ort, `${wo}: „${n}“ wirkt an: ${ort}`);
        const auswahl = [["Tempo 30", "Lärmschutzwand", "Fenster schließen"], ["Tempo 30", "leiser Straßenbelag", "Fenster schließen"], ["Tempo 30", "leiser Straßenbelag", "Lärmschutzwand", "Fenster kippen"]].map((a) => a.map((n) => mass[n]));
        pruefe(JSON.stringify(werteVon("laerm").map((w) => w.gegeben.ab)) === JSON.stringify(auswahl), `${wo}: die Lösung rechnet nicht mit den Werten der Tabelle`);
        pruefe(auswahl.map((a) => 72 - a.reduce((p, q) => p + q, 0) <= 30).join() === "true,false,false" && /72 dB/.test(A.aufgaben[4].text) && /höchstens 30 dB/.test(A.aufgaben[4].text), `${wo}: welche Auswahl genügt, stimmt nicht`);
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
