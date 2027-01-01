// Fachliche Prüfung der Arbeitsblätter mit Lösungen zur Einheit „Praxis und Forschung“ (Physik, Klasse 10; gebaut von
// tools/arbeitsblatt/pf-arbeitsblaetter.py nach demselben Bauplan wie die zu Sensoren im Alltag).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und von außen geprüft — mit eigenen Formeln.
// Die Teile wie bei test-sn-arbeitsblaetter.js (verweise, pdf, layout, aufbau, luecken, werte, figuren, optional, vorgriff).
// Was man auf dem Blatt aus einer Abbildung oder Tabelle abliest (Zeigerstellung, höchste Kraft, Messwerte der Solarzelle, welche
// Versuche sich nur in einer Größe unterscheiden), liest auch die Prüfung dort ab, statt es aus dem Skript zu übernehmen.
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
const EINHEIT = path.join(WURZEL, "physik/klasse-10/praxis-und-forschung");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);

const SEITEN = ["grundlagen", "experimentieren"];
const OHNE_AUFGABE = { grundlagen: [], experimentieren: [] };
// Keine Verweise nach außen: Die Blätter verweisen auf die Abschnitte des Lernpfads.
const GEPRUEFTE_LINKS = new Set([]);
// Kein Vorgriff: Blatt 1 kennt keinen Versuch der zweiten Seite; kein Blatt braucht Stoff der Oberstufe.
const SPAETER = {
  grundlagen: /Auftrieb|Hooke|Federkonst|Solarzelle|Nullmessung|Streulicht|Mischung|Sinus|[Ll]ogarithm|[Ii]ntegral|Ableitung|Wurzel|Standardabweichung/,
  experimentieren: /Sinus|Kosinus|[Ll]ogarithm|[Ii]ntegral|Ableitung|Wurzel|Standardabweichung|Einfallswinkel/,
};
// Seiten je Blatt: Arbeitsblatt, Lösungsblatt.
const UMFANG = { grundlagen: [3, 1], experimentieren: [3, 1] };
// Stoff des optionalen Abschnitts (Handy als Stoppuhr) gehört nur in die optionale Aufgabe; die erste Seite hat keinen.
const NUR_OPTIONAL = { grundlagen: /(?!)/, experimentieren: /Handy|Fallbeschleunigung|Schall/ };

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
const bei = (k, x) => { for (let i = 1; i < k.length; i++) if (k[i - 1][0] <= x + 1e-6 && x <= k[i][0] + 1e-6 && k[i][0] > k[i - 1][0]) return k[i - 1][1] + ((k[i][1] - k[i - 1][1]) * (x - k[i - 1][0])) / (k[i][0] - k[i - 1][0]); return NaN; };
const mittel = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const spanne = (a) => a.slice().sort((x, y) => y - x)[0] - a.slice().sort((x, y) => x - y)[0];
const stoss = () => BILD.stoss.kurven.stoss;
const messwerte = (dt) => Array.from({ length: Math.floor(50 / dt) + 1 }, (_, i) => bei(stoss(), i * dt));
const licht = (b) => Math.round((BILD.licht.punkte.find(([x]) => nahe(x, b, 0.05)) || [0, NaN])[1]);
const kraft = (i) => BILD.kraftmesser.kraefte[i];
const FORMEL = {
  teilstrich: (g) => g.U / (BILD.messgeraet.striche - 1),
  ablesen: (g) => g.U * BILD.messgeraet.anteil,
  halber_strich: (g) => g.U / (2 * (BILD.messgeraet.striche - 1)),
  prozent: (g) => (100 * g.bereich) / (2 * (BILD.messgeraet.striche - 1)) / (3 * BILD.messgeraet.anteil),
  mittelwert: (g) => mittel(g.werte),
  abweichung: (g) => Math.max(...g.werte.map((x) => Math.abs(x - mittel(g.werte)))),
  dauer: (g) => mittel(g.werte.map((x) => x / 10)),
  dauer_u: (g) => FORMEL.abweichung(g) / 10,
  spanne: (g) => spanne(g.werte),
  // Gerade durch den Ursprung mit der kleinsten Summe der Abstände, durch Probieren in Schritten von 0,001 gesucht.
  steigung: (g) => { let best = [Infinity, 0]; for (let m = 0.2; m < 0.4; m += 0.001) { const d = g.punkte.reduce((a, [x, y]) => a + Math.abs(y - m * x), 0); if (d < best[0]) best = [d, m]; } return best[1]; },
  vorhersage: (g) => (g.t * 3) / 10,
  reihe: (g) => mittel(g.x.map((x, i) => ({ prop: g.y[i] / x, anti: g.y[i] * x, quad: g.y[i] / x / x })[g.art_])),
  bremsweg: (g) => g.s1 * (g.v / g.v1) * (g.v / g.v1),
  stoss_max: () => Math.max(...stoss().map((p) => p[1])),
  stoss_messwert: (g) => Math.max(...messwerte(g.dt)),
  anzahl: (g) => g.ms / (1000 / g.rate),
  quotient: (g) => g.F / g.s,
  // Die größte Kraft, bis zu der F : s immer der erste Quotient ist (auf 2 % genau).
  grenze: (g) => { let F = 0; for (let i = 0; i < g.F.length && nahe((g.F[i] / g.s[i]) / (g.F[0] / g.s[0]), 1, 0.02); i++) F = g.F[i]; return F; },
  kraft: (g) => (g.s / g.s1) * g.F1,
  laenge: (g) => (g.F / g.F1) * g.s1,
  auftrieb: () => kraft(0) - kraft(1),
  verdraengt: (g) => (1000 * (kraft(0) - kraft(1))) / g.g,
  ball_auftrieb: (g) => (g.V / 1000) * g.g,
  ball_gewicht: (g) => (g.m / 1000) * g.g,
  null: () => licht(0),
  anzeige: (g) => licht(g.breite),
  ohne: (g) => licht(g.breite) - licht(0),
  je_cm: (g) => (licht(g.breite) - licht(0)) / g.breite,
  // Mischungstemperatur durch Halbieren gesucht: Was das heiße Wasser abgibt, nimmt das kalte auf.
  misch: (g) => ausgleich(g.m1, g.t1, g.m2, g.t2),
  misch_glas: (g) => ausgleich(g.m1, g.t1, g.m2 + g.mehr, g.t2),
  fall: (g) => (g.h / g.t) * (2 / g.t),
  schall: (g) => g.h / (g.v / 1000),
};
function ausgleich(m1, t1, m2, t2) { let lo = t2, hi = t1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (m1 * (t1 - m) > m2 * (m - t2)) lo = m; else hi = m; } return (lo + hi) / 2; }

// Auf dem Blatt ausdrücklich gerundet („≈“, „etwa“), obwohl der genaue Wert höchstens drei Nachkommastellen hat.
const GERUNDET = new Set(["bremsweg", "ball_auftrieb", "steigung", "misch_glas", "ablesen", "prozent", "stoss_max", "stoss_messwert"]);

// ---------- SVG zurücklesen ----------
function welt(achsen) {
  const xs = achsen.x, ys = achsen.y;
  const a = xs[0], b = xs[xs.length - 1], c = ys[0], d = ys[ys.length - 1];
  // Manche Bilder haben nur eine Achse mit Zahlen (Hörbereiche, Rauchmelder); die andere Richtung hat dann keinen Wert.
  const gerade = (u, v) => (p) => (u && v && u !== v ? u.wert + ((p - u.px) * (v.wert - u.wert)) / (v.px - u.px) : NaN);
  return { X: gerade(a, b), Y: gerade(c, d) };
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-pf-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/pf-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8", stdio: "pipe" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: pf-arbeitsblaetter.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "pf-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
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
    const eintrag = { a: liste.find(([h]) => h === `arbeitsblatt-pf${nr}.html`), l: liste.find(([h]) => h === `arbeitsblatt-pf${nr}-loesung.html`) };
    pruefe(!!eintrag.a && !!eintrag.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!eintrag.a || !eintrag.l) continue;
    const ziel = { a: `physik/klasse-10/praxis-und-forschung/${seite}-arbeitsblatt.pdf`, l: `physik/klasse-10/praxis-und-forschung/${seite}-arbeitsblatt-loesung.pdf` };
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
      if (name === "messgeraet") {
        // Drehpunkt: Schnitt des ersten und des letzten Teilstrichs; der Anteil ist der Winkel des Zeigers zwischen beiden.
        const st = abb.marken.filter((m) => m.teil).sort((u, v) => u.teil - v.teil), ze = abb.marken.find((m) => m.zeiger);
        const schnitt = (p, q) => { const a1 = p.y2 - p.y1, b1 = p.x1 - p.x2, c1 = a1 * p.x1 + b1 * p.y1, a2 = q.y2 - q.y1, b2 = q.x1 - q.x2, c2 = a2 * q.x1 + b2 * q.y1, d = a1 * b2 - a2 * b1; return [(c1 * b2 - c2 * b1) / d, (a1 * c2 - a2 * c1) / d]; };
        const M = schnitt(st[0], st[st.length - 1]), winkel = (x, y) => Math.atan2(x - M[0], M[1] - y);
        const w0 = winkel(st[0].x1, st[0].y1), w1 = winkel(st[st.length - 1].x1, st[st.length - 1].y1);
        Object.assign(b, { striche: st.length, M, teile: st.map((m) => (winkel(m.x1, m.y1) - w0) / (w1 - w0)), anteil: (winkel(ze.x2, ze.y2) - w0) / (w1 - w0), zeigerAb: (winkel(ze.x1, ze.y1) - w0) / (w1 - w0),
          zahlen: abb.woerter.filter((t) => /^[\d,]+$/.test(t.text)).map((t) => [zahlAus(t.text), (winkel(t.x, t.y - 1) - w0) / (w1 - w0)]) });
      }
      if (name === "kraftmesser") b.kraefte = abb.woerter.filter((t) => / N$/.test(t.text)).sort((u, v) => u.x - v.x).map((t) => zahlAus(t.text.replace(" N", "")));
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
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["physik", "physik-klasse-10", "lehrkraft"])));
      await oeffne(page, `/physik/klasse-10/praxis-und-forschung/${seite}.html`);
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (Zeichen Blatt→PDF: ${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js pf`);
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
      const wieviele = { grundlagen: [6, 15], experimentieren: [14, 10] }[seite], html = fs.readFileSync(path.join(WURZEL, `physik/klasse-10/praxis-und-forschung/${seite}.html`), "utf-8");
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
      if (seite === "grundlagen") {
        // Messgerät: 31 Striche gleich weit auseinander, jede Zahl an ihrem Strich, der Zeiger durch den Drehpunkt auf Strich 23.
        const mg = BILD.messgeraet;
        pruefe(mg.striche === 31 && mg.teile.every((t, i) => nahe(t, i / 30, 1e-3)), `${wo}: die Skala hat ${mg.striche} Striche statt 31, oder sie sind ungleich verteilt`);
        pruefe(mg.zahlen.length === 7 && mg.zahlen.every(([v, t]) => nahe(v / 3, t, 0.012)), `${wo}: eine Zahl der Skala steht nicht an ihrem Strich (${JSON.stringify(mg.zahlen)})`);
        pruefe(nahe(mg.anteil * 30, 23, 0.05) && nahe(mg.zeigerAb * 30, 23, 0.1), `${wo}: der Zeiger steht bei ${(mg.anteil * 30).toFixed(2)} Teilstrichen statt 23, oder er geht nicht durch den Drehpunkt`);
        pruefe(/U = \(2,3 ± 0,05\) V/.test(glatt(L.loesungsteile[1])), `${wo}: das Ergebnis mit Messunsicherheit fehlt`);
        // Vorsätze: Jede Zeile der Lösung nennt dreimal dieselbe Zahl, mit einer Ziffer vor dem Komma und einem Vorsatz, der 1 bis 999 ergibt.
        const VOR = { n: 1e-9, µ: 1e-6, m: 1e-3, k: 1e3, M: 1e6, G: 1e9 };
        const loes = L.loesungsteile[2].split("\n").map((z) => z.split("\t").map((c) => c.trim())).filter((z) => z.length === 4 && /\d/.test(z[1]));
        const aufg = zeilen(1).filter((z) => /Papier|Armbanduhr|Windrads|Licht|WLAN/.test(z[0]));
        pruefe(loes.length === 5 && aufg.length === 5, `${wo}: ${loes.length} Lösungen zu ${aufg.length} Größen`);
        loes.forEach((z, i) => {
          const einheit = z[1].split(" ")[1], v = zahlAus(z[1].split(" ")[0]), p = z[2].match(/^(\d(?:,\d+)?) · 10(−?\d+) (\S+)$/), q = z[3].match(/^([\d,]+) ([nµmkMG])(\S+)$/);
          pruefe(!!p && !!q && p[3] === einheit && q[3] === einheit, `${wo}: „${z.join(" | ")}“ ist nicht lesbar`);
          if (!p || !q) return;
          const a = zahlAus(p[1]), b = zahlAus(q[1]);
          pruefe(nahe((a * 10 ** zahlAus(p[2])) / v, 1, 1e-9) && a >= 1 && a < 10, `${wo}: ${z[1]} ist nicht ${z[2]}`);
          pruefe(nahe((b * VOR[q[2]]) / v, 1, 1e-9) && b >= 1 && b < 1000, `${wo}: ${z[1]} ist nicht ${z[3]}`);
          pruefe(aufg[i][0] === z[0] && aufg[i].filter((c) => c).length === 2 && (aufg[i].includes(z[1]) || aufg[i].includes(z[3])), `${wo}: zu „${z[0]}“ ist nicht genau ein Wert der Zeile gegeben (${aufg[i].join(" | ")})`);
        });
        // Die Messreihen der Lösung sind die der Tabellen auf dem Arbeitsblatt.
        const ge = reihe(2, "10 T in s"), ma = reihe(3, "T in s");
        for (const art of ["mittelwert", "abweichung", "dauer", "dauer_u"]) for (const w of werteVon(art)) pruefe(gleichViele(w.gegeben.werte, ge, 1e-9), `${wo}: ${art} rechnet mit ${w.gegeben.werte}, in der Tabelle steht ${ge}`);
        pruefe(ma.length === 4 && werteVon("spanne").every((w) => gleichViele(w.gegeben.werte, ma, 1e-9)) && spanne(ma) < 0.04 - 1e-9, `${wo}: die Masse hat doch einen messbaren Einfluss, oder die Tabelle passt nicht`);
        pruefe(/zweit|letzte Satz/.test(L.loesungsteile[4]) && /☐ „Ein doppelt so langer Faden[^☐]*$/.test(A.aufgaben[3].roh.split("d)")[0].trim()), `${wo}: die prüfbare Hypothese steht nicht als letzte da`);
        // Ausgleichsgerade: durch den Ursprung, 0,3 cm je Sekunde, die Punkte beidseits; auf dem Arbeitsblatt steht noch nichts.
        const t = reihe(4, "t in s"), h = reihe(4, "h in cm"), wp = punkte(L.abb.wasser), wg = weltL(L.abb.wasser, "ausgleich");
        pruefe(!A.abb.wasser.messpunkte.length && !A.abb.wasser.kurven.length && wp.length === 5 && wp.every(([x, y], i) => nahe(x, t[i], 0.05) && nahe(y, h[i], 0.03)), `${wo}: die Messpunkte der Wasserhöhe sind falsch eingetragen, oder sie stehen schon auf dem Arbeitsblatt`);
        pruefe(nahe(wg[0][0], 0, 0.02) && nahe(wg[0][1], 0, 0.02) && nahe(wg[1][1] / wg[1][0], 0.3, 1e-3), `${wo}: die Ausgleichsgerade geht nicht mit 0,3 cm/s durch den Ursprung`);
        const ueber = wp.filter(([x, y]) => y > 0.3 * x + 0.02).length, unter = wp.filter(([x, y]) => y < 0.3 * x - 0.02).length;
        pruefe(ueber >= 1 && unter >= 1 && wp.every(([x, y]) => Math.abs(y - 0.3 * x) < 0.5), `${wo}: die Punkte liegen nicht beidseits der Geraden (${ueber} darüber, ${unter} darunter)`);
        pruefe(werteVon("steigung").every((w) => w.gegeben.punkte.every(([x, y], i) => x === t[i] && nahe(y, h[i], 1e-9))), `${wo}: die Steigung ist nicht aus der Tabelle bestimmt`);
        // Zusammenhänge: In jeder Messreihe bleibt genau das Genannte gleich, die anderen beiden nicht.
        const kopf = [["Zeit in s", "Weg in m", "prop"], ["Länge des Hebelarms in cm", "nötige Kraft in N", "anti"], ["Geschwindigkeit in m/s", "Bremsweg in m", "quad"]];
        for (const [kx, ky, art] of kopf) {
          const x = reihe(5, kx), y = reihe(5, ky), w = werteVon("reihe").find((q) => q.gegeben.art_ === art);
          pruefe(!!w && gleichViele(w.gegeben.x, x, 1e-9) && gleichViele(w.gegeben.y, y, 1e-9), `${wo}: Messreihe „${kx}“ — die Lösung rechnet nicht mit der Tabelle`);
          for (const [name, q] of [["prop", y.map((v, i) => v / x[i])], ["anti", y.map((v, i) => v * x[i])], ["quad", y.map((v, i) => v / x[i] ** 2)]])
            pruefe((Math.max(...q) / Math.min(...q) < 1.03) === (name === art), `${wo}: Messreihe „${kx}“ — ${name}: ${q.map((v) => v.toFixed(4)).join(", ")}`);
        }
        // Aufprall: Der Computer trifft den höchsten Punkt nicht; die roten Punkte liegen auf der Kurve, alle 10 ms.
        const k = stoss(), sp = punkte(L.abb.stoss), sg = weltL(L.abb.stoss, "gemessen");
        const oben = k.reduce((a, p) => (p[1] > a[1] ? p : a));
        pruefe(k.length > 150 && k.filter(([x]) => x < 12.4 || x > 37.6).every(([, F]) => nahe(F, 0, 1)) && nahe(oben[0], 25, 0.3), `${wo}: die Kraft ist nicht nur von 12,5 ms bis 37,5 ms da, oder ihr Höchstwert liegt bei ${oben[0].toFixed(1)} ms`);
        pruefe(!A.abb.stoss.messpunkte.length && sp.length === 6 && sp.every(([x, F], i) => nahe(x, 10 * i, 0.05) && nahe(F, bei(k, 10 * i), 2)), `${wo}: die Messpunkte des Aufpralls stimmen nicht`);
        pruefe(sg.length === 6 && sg.every(([x, F], i) => nahe(x, sp[i][0], 0.05) && nahe(F, sp[i][1], 1)), `${wo}: die rote Linie verbindet nicht die Messpunkte`);
        pruefe([2, 3].every((i) => nahe(sp[i][1] / 20, Math.round(sp[i][1] / 20), 0.06)), `${wo}: der Messwert liegt auf keiner Linie des feinen Gitters`);
        // Protokoll: Jeder Satz bekommt seinen Teil; keiner steht an seiner Stelle, keine Nachbarn nebeneinander.
        const teile = [["Frage und Hypothese", /vermuten wir/], ["Material und Aufbau", /Tennisball, Meterstab/], ["Durchführung", /fällt aus 1,00 m/], ["Messwerte", /55 cm; 56 cm/], ["Auswertung", /^Mittelwerte/], ["Fehlerbetrachtung", /auf 1 cm genau/], ["Ergebnis", /Die Vermutung stimmt/]];
        const tab = zeilen(7), saetze = tab.slice(tab.findIndex((z) => z[0] === "Nr.") + 1).filter((z) => /^\d$/.test(z[0])).map((z) => [Number(z[0]), teile.findIndex(([, r]) => r.test(z[1]))]);
        pruefe(saetze.length === 7 && new Set(saetze.map((x) => x[1])).size === 7 && !saetze.some((x) => x[1] < 0), `${wo}: die sieben Sätze des Protokolls fehlen (${JSON.stringify(saetze)})`);
        pruefe(saetze.every(([n, g], i) => n !== g + 1 && (!i || Math.abs(g - saetze[i - 1][1]) !== 1)), `${wo}: die Sätze stehen schon (teilweise) in der Reihenfolge des Protokolls`);
        for (const [n, g] of saetze.filter((x) => x[1] >= 0)) pruefe(glatt(L.loesungsteile[8]).includes(`${teile[g][0]}: Satz ${n}`), `${wo}: Satz ${n} gehört zu „${teile[g][0]}“, das Lösungsblatt sagt etwas anderes`);
        const stein = (A.aufgaben[7].roh.match(/Stein: (.*)/) || [])[1].split(";").map((x) => zahlAus(x.replace(/[^\d]/g, "")));
        pruefe(nahe(mittel(stein), 55, 1e-9) && /Stein 55 cm, Teppich 43 cm/.test(A.aufgaben[7].text) && /12 cm höher/.test(A.aufgaben[7].text), `${wo}: Messwerte, Mittelwert und Ergebnis des Protokolls passen nicht zusammen`);
      }
      if (seite === "experimentieren") {
        // Zucker: Welche Paare unterscheiden sich in genau einer Größe? Aus der Tabelle des Arbeitsblatts gelesen.
        const v = zeilen(0).filter((z) => /^[A-E]$/.test(z[0]));
        const paare = (sp) => v.flatMap((a, i) => v.slice(i + 1).filter((b) => [1, 2, 3].every((k) => (a[k] !== b[k]) === (k === sp))).map((b) => `${a[0]} und ${b[0]}`)).join("; ");
        const l1 = glatt(L.loesungsteile[1]);
        pruefe(v.length === 5 && paare(1) === (l1.match(/a\) (.*?):/) || [])[1], `${wo}: die Temperatur zeigen die Paare ${paare(1)}, die Lösung nennt „${(l1.match(/a\) (.*?):/) || [])[1]}“`);
        pruefe(paare(3) === (l1.match(/b\) (.*?)\./) || [])[1], `${wo}: das Umrühren zeigen die Paare ${paare(3)}`);
        pruefe(paare(2) === (l1.match(/Für die Form vergleicht man (.*?)\./) || [])[1], `${wo}: die Form zeigen die Paare ${paare(2)}`);
        const zeit = Object.fromEntries(v.map((z) => [z[0], zahlAus(z[4].replace(" s", ""))]));
        pruefe(zeit.A / zeit.D === 4 && zeit.C / zeit.E === 4 && zeit.A / zeit.E === 24 && l1.includes(`${zeit.B} s statt ${zeit.A} s`), `${wo}: „viermal so schnell“, „24-mal“ oder die Zeiten passen nicht zur Tabelle`);
        // Feder: Punkte aus der Tabelle, Gerade mit 0,4 N/cm; erst ab 5 N liegen sie darüber.
        const F = reihe(1, "F in N"), s = reihe(1, "s in cm"), fp = punkte(L.abb.feder), fg = weltL(L.abb.feder, "hooke");
        pruefe(!A.abb.feder.messpunkte.length && !A.abb.feder.kurven.length && fp.length === 6 && fp.every(([x, y], i) => nahe(x, F[i], 0.02) && nahe(y, s[i], 0.05)), `${wo}: die Messwerte der Feder sind falsch eingetragen, oder sie stehen schon auf dem Arbeitsblatt`);
        pruefe(nahe(fg[0][1], 0, 0.02) && nahe(fg[1][1] / fg[1][0], 2.5, 0.01) && fp.every(([x, y]) => (y > 2.5 * x + 0.2) === (x > 4.5)), `${wo}: die Gerade der Feder stimmt nicht`);
        pruefe(werteVon("quotient").length === 6 && werteVon("quotient").every((w, i) => w.gegeben.F === F[i] && nahe(w.gegeben.s, s[i], 1e-9)) && werteVon("grenze").every((w) => gleichViele(w.gegeben.F, F, 1e-9) && gleichViele(w.gegeben.s, s, 1e-9)), `${wo}: die Quotienten sind nicht aus der Tabelle gerechnet`);
        pruefe(BILD.kraftmesser.kraefte.length === 2 && /9,81 N\/kg/.test(A.aufgaben[2].text), `${wo}: der Kraftmesser zeigt nicht zwei Werte`);
        pruefe(/c\) Mehr Volumen und Salzwasser\./.test(glatt(L.loesungsteile[3])), `${wo}: was die Auftriebskraft größer macht, steht nicht in der Lösung`);
        // Solarzelle: sechs Punkte auf einer Geraden, die nicht durch den Ursprung geht; ohne Streulicht geht sie hindurch.
        const lp = punkte(A.abb.licht), wl = welt(L.abb.licht.achsen), ohne = L.abb.licht.marken.filter((m) => m.ohne).map((m) => [wl.X(m.cx), wl.Y(m.cy)]).sort((a, b) => a[0] - b[0]), og = weltL(L.abb.licht, "ohne");
        const breite = reihe(3, "Breite in cm").slice().sort((a, b) => a - b);
        pruefe(lp.length === 6 && lp.every(([b, i], k) => nahe(b, breite[k], 0.03) && nahe(i, 9 * breite[k] + 5, 0.4)), `${wo}: die Messwerte der Solarzelle liegen nicht auf ihrer Geraden`);
        pruefe(JSON.stringify(lp) === JSON.stringify(punkte(L.abb.licht)) && !A.abb.licht.marken.some((m) => m.ohne) && !A.abb.licht.kurven.length, `${wo}: Arbeits- und Lösungsblatt zeigen verschiedene Messwerte, oder die Lösung steht schon da`);
        pruefe(ohne.length === 6 && ohne.every(([b, i], k) => nahe(b, lp[k][0], 0.03) && nahe(i, lp[k][1] - lp[0][1], 0.3)) && nahe(og[0][1], 0, 0.1) && nahe(og[1][1] / og[1][0], 9, 0.03), `${wo}: ohne Streulicht liegen die Punkte nicht auf der Geraden durch den Ursprung`);
        // Mischen: Erst mit dem Glas trifft die Rechnung den Messwert auf dem Blatt.
        const gem = zahlAus((A.aufgaben[4].text.match(/Gemessen werden ([\d,]+) °C/) || [])[1]);
        pruefe(nahe(ausgleich(150, 60, 116, 10), gem, 0.05) && ausgleich(150, 60, 100, 10) - gem > 1, `${wo}: der Messwert ${gem} °C passt nicht zum mitgerechneten Glas`);
        // Handy auf halber Höhe: Beide Geräusche kommen gleich spät, also zeigt es die wirkliche Fallzeit, auf Millisekunden.
        pruefe(nahe(Math.sqrt((2 * 1.5) / 9.81), 0.553, 0.0005) && /0,553 s/.test(A.aufgaben[7].text) && /Zu lang/.test(L.loesungsteile[8]), `${wo}: die gestoppte Fallzeit passt nicht`);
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
