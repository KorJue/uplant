// Fachliche Prüfung: MSS 11, Analysis, Thema 4.1 „Integralrechnung“ (Grund- und Leistungskurs).
//
// Geprüft wird, was die Seite zeigt, gegen eine unabhängige Rechnung. Integrale bestimmt die Prüfung
// NICHT mit den Stammfunktionen der Seite, sondern numerisch (Simpson-Regel, Nullstellen über
// Vorzeichenwechsel und Bisektion). Eine falsch aufgeleitete Formel auf der Seite fiele so auf.
//
//   * Gerüst: Abschnittsfolge und Nummern, Verweise und Sprungmarken, Menükarte, Formelsammlung,
//     Verweise von Thema 2.1 und 3.1 auf diese Seite, kein Vorgriff auf die Stammfunktion vor dem
//     Hauptsatz und kein Stoff des Leistungskurses (sin, cos, e-Funktion, ln, Verkettung) — der steht
//     in Thema 4.2;
//   * jede Zeichnung wird aus dem SVG zurückgelesen (Maßstab aus den Gitterlinien mit data-wert):
//     Flächenstücke werden mit der Gaußschen Trapezformel nachgemessen und müssen das richtige
//     Vorzeichen tragen, Streifen und Rechtecke werden einzeln nachgerechnet;
//   * die Bilanzen werden gegen die unabhängige Rechnung gelesen;
//   * Kontrollfragen, Selbsteinschätzung und alle vierundzwanzig Aufgaben — jede von beiden Seiten.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne, setzeRegler, text } = require("../lib/seite");
const { pruefeNotation } = require("../lib/notation");
const { pruefeKontrast } = require("../lib/kontrast");
const { pruefeAufgabe, zahl, zahlen } = require("../lib/aufgaben");
const { liesTermAufgabe, termDeuter, pruefeTermleser } = require("../lib/terme");
const fs = require("fs");
const path = require("path");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/mathematik/mss11/01-analysis/05-integralrechnung/index.html";
const WURZEL = path.resolve(__dirname, "..", "..");
const nahe = (a, b, tol = 1e-6) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol;

// ---------- Numerik ----------
const abl = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
// Simpson-Regel; für Polynome bis Grad 3 exakt, sonst sehr genau.
function integral(f, a, b, n = 2000) {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
// Einfache Nullstellen von g auf [lo, hi] (Vorzeichenwechsel, dann Bisektion).
function vzw(g, lo, hi, n = 3000) {
  const h = (hi - lo) / n, aus = [];
  for (let i = 0; i < n; i++) {
    let a = lo + i * h, b = lo + (i + 1) * h;
    const ga = g(a), gb = g(b);
    if (ga === 0) { if (!aus.some((z) => Math.abs(z - a) < 1e-6)) aus.push(a); continue; }
    if (Math.sign(ga) * Math.sign(gb) < 0) {
      for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (Math.sign(g(m)) === Math.sign(g(a))) a = m; else b = m; }
      aus.push((a + b) / 2);
    }
  }
  return aus;
}
// Flächeninhalt zwischen f und der x-Achse: an den Nullstellen teilen, Beträge addieren.
function flaecheBetrag(f, a, b) {
  const g = [a, ...vzw(f, a, b).filter((z) => z > a + 1e-9 && z < b - 1e-9), b];
  let A = 0;
  for (let i = 0; i + 1 < g.length; i++) A += Math.abs(integral(f, g[i], g[i + 1]));
  return A;
}
// Lösung von G(x) = ziel für steigendes G auf [lo, hi].
function loese(G, ziel, lo, hi) {
  for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (G(m) < ziel) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

async function waehle(page, id, wert) {
  await page.selectOption("#" + id, wert);
}
async function spanWert(page, sel) {
  return zahl(await page.evaluate((s) => (document.querySelector(s) || {}).textContent || "", sel));
}
async function spanText(page, sel) {
  return page.evaluate((s) => (document.querySelector(s) || {}).innerText || "", sel);
}
// Eine Zeile einer Bilanz (getrennt durch <br>) als Klartext. innerText taugt dafür nicht: Die
// übereinandergesetzten Integralgrenzen erzeugen eigene Zeilenumbrüche.
async function bilanzZeile(page, sel, i) {
  return page.evaluate(([s, k]) => {
    const t = document.createElement("div");
    t.innerHTML = (document.querySelector(s).innerHTML.split(/<br\s*\/?>/)[k] || "");
    return t.textContent;
  }, [sel, i]);
}
// Die letzte Zahl eines Elements (etwa „16π/3 ≈ 16,7552“ → 16,7552).
async function letzteZahl(page, sel) {
  const z = zahlen(await spanText(page, sel));
  return z.length ? z[z.length - 1] : NaN;
}

// Liest eine Zeichnung und rechnet alle Koordinaten über die Gitterlinien in (x | y) um — der
// Maßstab kommt aus zwei beschrifteten Linien, nicht aus dem Code der Seite.
async function lies(page, sel) {
  return page.evaluate((s) => {
    const svg = document.querySelector(s);
    if (!svg) return null;
    const linien = (achse) => [...svg.querySelectorAll(`line[data-achse="${achse}"]`)].map((l) => ({ w: Number(l.dataset.wert), p: achse === "y" ? Number(l.getAttribute("y1")) : Number(l.getAttribute("x1")) }));
    const skala = (L) => { const a = L[0], b = L[L.length - 1]; const st = (b.p - a.p) / (b.w - a.w); return { wert: (p) => a.w + (p - a.p) / st, pro: Math.abs(st) }; };
    const SX = skala(linien("x")), SY = skala(linien("y"));
    const X = SX.wert, Y = SY.wert;
    const n = (e, a) => Number(e.getAttribute(a));
    const paare = (d) => (d.match(/-?[\d.]+ -?[\d.]+/g) || []).map((t) => t.split(" ").map(Number));
    return {
      proX: SX.pro, proY: SY.pro,
      pfade: [...svg.querySelectorAll("path[data-rolle]")].map((p) => ({ rolle: p.dataset.rolle, klasse: p.getAttribute("class") || "", punkte: paare(p.getAttribute("d")).map(([a, b]) => [X(a), Y(b)]) })),
      vielecke: [...svg.querySelectorAll("polygon[data-rolle]")].map((p) => ({ rolle: p.dataset.rolle, vz: p.dataset.vorzeichen, klasse: p.getAttribute("class") || "",
        punkte: p.getAttribute("points").trim().split(/\s+/).map((t) => t.split(",").map(Number)).map(([a, b]) => [X(a), Y(b)]) })),
      kreise: [...svg.querySelectorAll("circle")].map((c) => ({ x: X(n(c, "cx")), y: Y(n(c, "cy")), klasse: c.getAttribute("class") || "", daten: { ...c.dataset } })),
      linien: [...svg.querySelectorAll("line[data-rolle]")].map((l) => ({ rolle: l.dataset.rolle, x1: X(n(l, "x1")), y1: Y(n(l, "y1")), x2: X(n(l, "x2")), y2: Y(n(l, "y2")) })),
      rechtecke: [...svg.querySelectorAll("rect[data-rolle]")].map((r) => ({ rolle: r.dataset.rolle, k: r.dataset.k, x1: X(n(r, "x")), x2: X(n(r, "x") + n(r, "width")), y1: Y(n(r, "y") + n(r, "height")), y2: Y(n(r, "y")) })),
    };
  }, sel);
}
const linie = (d, rolle) => d.linien.find((l) => l.rolle === rolle);
const kreise = (d, rolle) => d.kreise.filter((k) => k.daten.rolle === rolle);
const kreis = (d, rolle) => kreise(d, rolle)[0];
const steigung = (l) => (l.y2 - l.y1) / (l.x2 - l.x1);
const aufGerade = (l, x) => l.y1 + steigung(l) * (x - l.x1);
const vielecke = (d, rolle) => d.vielecke.filter((v) => v.rolle === rolle);
// Gaußsche Trapezformel — vorzeichenloser Inhalt eines Vielecks.
function gauss(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; s += x1 * y2 - x2 * y1; }
  return Math.abs(s) / 2;
}
// Orientierte Summe der Flächenstücke: Inhalt mal Vorzeichen.
const orientiert = (stuecke) => stuecke.reduce((s, v) => s + (v.vz === "-" ? -1 : 1) * gauss(v.punkte), 0);
// Toleranz für gemessene Flächen: Koordinaten sind auf 0,01 Bildpunkte gerundet, die Ränder sind
// Sehnenzüge — beides zusammen bleibt weit unter einem Promille.
const tolFlaeche = (A, d) => 2e-3 * (1 + Math.abs(A)) + 0.5 / (d.proX * d.proY) * 100;
// Alle Punkte der Pfade mit dieser Rolle müssen auf f liegen (Toleranz: 1,5 Bildpunkte).
// Die Koordinaten sind auf 0,01 Bildpunkte gerundet; wo der Graph steil ist (1/x² nahe 0), wird
// daraus in y ein merklicher Fehler — die Toleranz wächst deshalb mit der Steigung.
// Am Rand des Definitionsbereichs (√x bei 0) gibt es keine zentrale Differenz — dort die einseitige.
const steil = (f, x) => { const s = abl(f, x); return Number.isFinite(s) ? Math.abs(s) : Math.abs((f(x + 1e-4) - f(x)) / 1e-4); };
const tolY = (d, f, x) => 1.5 / d.proY + steil(f, x) * (0.02 / d.proX) + 1e-6;
function pfadAuf(d, rolle, f, wo) {
  const p = d.pfade.filter((q) => q.rolle === rolle);
  pruefe(p.length > 0, `${wo}: kein Pfad „${rolle}“`);
  let schlecht = 0, beispiel = "";
  for (const q of p) for (const [x, y] of q.punkte) if (!nahe(y, f(x), tolY(d, f, x))) { schlecht++; beispiel = `(${x.toFixed(3)} | ${y.toFixed(3)}) statt ${f(x).toFixed(3)}`; }
  pruefe(schlecht === 0, `${wo}: ${schlecht} Punkte von „${rolle}“ liegen nicht auf dem Graphen, z. B. ${beispiel}`);
}
// Jedes Flächenstück liegt zwischen f und g, und sein Vorzeichen ist das von f − g im Inneren.
function stueckeZwischen(d, rolle, f, g, wo) {
  let schlecht = 0, beispiel = "";
  for (const v of vielecke(d, rolle)) {
    for (const [x, y] of v.punkte) {
      if (!nahe(y, f(x), tolY(d, f, x)) && !nahe(y, g(x), tolY(d, g, x))) { schlecht++; beispiel = `(${x.toFixed(3)} | ${y.toFixed(3)})`; }
      const diff = f(x) - g(x);
      if (Math.abs(diff) > 0.05 && (diff > 0) !== (v.vz === "+")) { schlecht++; beispiel = `Vorzeichen „${v.vz}“ bei x = ${x.toFixed(3)}, f − g = ${diff.toFixed(3)}`; }
    }
  }
  pruefe(schlecht === 0, `${wo}: Flächenstücke „${rolle}“ falsch, z. B. ${beispiel}`);
}

// Polynom aus dem Klartext: „−2x³ − x² − 2x − 5“ → {3: −2, 2: −1, 1: −2, 0: −5}.
const HOCH = { "²": 2, "³": 3, "⁴": 4, "⁵": 5 };
function liesPoly(s, v = "x") {
  const t = String(s).replace(/−/g, "-").replace(/\s+/g, "");
  const re = new RegExp(`([+-]?)(\\d+(?:,\\d+)?)?(${v}([²³⁴⁵]?))?`, "g");
  const k = {};
  let m;
  while ((m = re.exec(t))) {
    if (m[0] === "") { re.lastIndex++; if (re.lastIndex > t.length) break; continue; }
    if (!m[2] && !m[3]) continue;
    const c = (m[1] === "-" ? -1 : 1) * (m[2] ? parseFloat(m[2].replace(",", ".")) : 1);
    const e = m[3] ? (m[4] ? HOCH[m[4]] : 1) : 0;
    k[e] = (k[e] || 0) + c;
  }
  return k;
}
const polyFn = (k) => (x) => Object.entries(k).reduce((s, [e, c]) => s + c * x ** Number(e), 0);
const polyAbl = (k) => Object.fromEntries(Object.entries(k).filter(([e]) => Number(e) > 0).map(([e, c]) => [Number(e) - 1, c * Number(e)]));
const grad = (k) => Math.max(...Object.keys(k).map(Number).filter((e) => Math.abs(k[e]) > 1e-12));

// ---------- Gerüst ----------
const ABSCHNITTE = ["sec-rekonstruktion", "sec-summen", "sec-integral", "sec-integralfunktion", "sec-hauptsatz", "sec-stammfunktion",
  "sec-flaeche", "sec-zwischen", "sec-mittelwert", "sec-stolperstelle"];
async function geruest(page) {
  const folge = await page.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
  const soll = [...ABSCHNITTE, "sec-vernetzung", "sec-formelsammlung", "sec-uebungen", "sec-selbsteinschaetzung"];
  pruefe(JSON.stringify(folge) === JSON.stringify(soll), `Gerüst: Abschnitte ${folge.join(", ")} statt ${soll.join(", ")}`);
  const titel = await page.evaluate((ids) => ids.map((id) => document.querySelector(`#${id} h2`).textContent), ABSCHNITTE);
  titel.forEach((t, i) => pruefe(t.startsWith(`${i + 1}. `), `Gerüst: Überschrift „${t}“ trägt nicht die Nummer ${i + 1}`));
  pruefe(fs.existsSync(path.join(WURZEL, path.dirname(SEITE), "formelsammlung.pdf")), "Formelsammlung: formelsammlung.pdf fehlt");
  pruefe(/Elemente der Mathematik/.test(await text(page, "main")) && /Fundamente der Mathematik/.test(await text(page, "main")), "Gerüst: Die beiden Lehrwerke werden nicht genannt");
  const links = await page.evaluate(() =>
    [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => !h.startsWith("http")));
  for (const href of new Set(links)) {
    if (href.startsWith("#")) {
      pruefe(await page.evaluate((id) => !!document.getElementById(id), href.slice(1)), `Gerüst: Sprungmarke „${href}“ fehlt auf der Seite`);
      continue;
    }
    const ziel = new URL(href.split("#")[0], "http://localhost" + SEITE).pathname;
    const antwort = await page.request.get("http://localhost:" + (process.env.UPLANT_PORT || "8936") + ziel);
    pruefe(antwort.ok(), `Gerüst: der Verweis „${href}“ führt ins Leere (${antwort.status()})`);
    const anker = href.split("#")[1];
    if (anker) pruefe((await antwort.text()).includes(`id="${anker}"`), `Gerüst: Sprungmarke „${anker}“ fehlt in ${ziel}`);
  }
  const menue = fs.readFileSync(path.join(WURZEL, "mathematik/mss11/01-analysis/index.html"), "utf-8");
  pruefe(/data-section="mss11" href="05-integralrechnung\/index.html" hidden/.test(menue), "Menü: Karte für die Integralrechnung fehlt oder ist nicht mit data-section/hidden versehen");
  pruefe(/<h2>4\.1 Integralrechnung <span class="kurs-marke gk" title="Grund- und Leistungskurs">GK \+ LK<\/span>/.test(menue), "Menü: Die Karte trägt nicht die Nummer 4.1 und die Marke „GK + LK“");
  // Grundkurs: Die Seite kommt ohne Stoff des Leistungskurses aus — weder in den Abschnitten noch in
  // den Aufgaben. Kurs-Hinweis und Vernetzung dürfen ihn nennen, denn sie verweisen auf Thema 4.2.
  const abschnitte = await page.evaluate((ids) => ids.map((id) => document.getElementById(id).innerHTML).join(" "), ABSCHNITTE);
  const lk = abschnitte.match(/\b(?:sin|cos|ln)\s*\(|e<sup>|\bπ\b|Verkettung/);
  pruefe(!lk, `Grundkurs: Die Abschnitte enthalten Stoff des Leistungskurses („${lk && lk[0]}“)`);
  pruefe(await page.evaluate(() => !!document.querySelector('.kurs-hinweis .kurs-marke.gk') && !!document.querySelector('.kurs-hinweis a[href="../05b-weitere-funktionen-integrieren/index.html"]')),
    "Grundkurs: Der Kurs-Hinweis mit Verweis auf Thema 4.2 fehlt");
  const quelle = fs.readFileSync(path.join(WURZEL, path.dirname(SEITE), "aufgaben-integralrechnung.js"), "utf-8");
  const imp = quelle.match(/^import \{([^}]+)\} from "\.\.\/\.\.\/\.\.\/terme\.js/m);
  pruefe(imp && !/\b(?:trig|kette|prod|trigPotenz|efunktion|lnGlied)\b/.test(imp[1]), "Grundkurs: Die Aufgaben benutzen Glieder des Leistungskurses");
  pruefe(!/\(LK\)/.test(quelle), "Grundkurs: Eine Aufgabe ist als Leistungskurs markiert");
  for (const t of ["03-differentialrechnung", "04-funktionsuntersuchung"]) {
    const h = fs.readFileSync(path.join(WURZEL, `mathematik/mss11/01-analysis/${t}/index.html`), "utf-8");
    pruefe(h.includes("../05-integralrechnung/index.html"), `Vernetzung: ${t} verweist nicht auf die Integralrechnung`);
  }
  // Kein Vorgriff: Die Stammfunktion kommt mit dem Hauptsatz in Abschnitt 5. Vorher darf weder
  // der Text noch eine Bilanz mit F rechnen — an mehreren Reglerstellungen, denn die Bilanzen ändern sich.
  for (const art of ["kubik", "para"]) {
    await waehle(page, "in-art", art);
    for (const [a, b] of [[-1, 2], [2, -1], [0, 0]]) {
      await setzeRegler(page, "in-a", a);
      await setzeRegler(page, "in-b", b);
      const vorher = await page.evaluate((ids) => ids.map((id) => document.getElementById(id).innerText).join(" "), ABSCHNITTE.slice(0, 4));
      pruefe(!/Stammfunktion|\bF\(|\bF′|Hauptsatz/.test(vorher), `Gerüst: Abschnitte 1–4 greifen auf die Stammfunktion vor (${art}, a = ${a}, b = ${b})`);
    }
  }
  const haupt = await page.evaluate(() => document.querySelector("main").innerText);
  pruefe(!/\bln\s*\(|\blog\b|\blg\b/.test(haupt), "Gerüst: Die Seite rechnet mit einem Logarithmus, der erst später kommt");
}

// ---------- 1. Rekonstruktion ----------
async function rekonstruktion(page) {
  const MODELL = {
    becken: { r: (t) => (t < 2 ? 3 : t < 4 ? -1 : 2), B0: 5, ts: [0, 0.5, 1.75, 2, 2.25, 3, 4, 4.5, 6] },
    auto: { r: (t) => 2 * t, B0: 0, ts: [0, 1, 2.5, 4, 6] },
  };
  for (const [art, m] of Object.entries(MODELL)) {
    await waehle(page, "re-art", art);
    for (const tw of m.ts) {
      const t = await setzeRegler(page, "re-t", tw);
      const wo = `Rekonstruktion ${art}, t = ${t}`;
      // Bestand aus der Rate — stückweise integriert, damit die Sprünge der Rate nicht verwischen.
      const B = (s) => m.B0 + (art === "becken" ? [[0, 2], [2, 4], [4, 6]].reduce((acc, [u, o]) => acc + (s > u ? m.r(u) * (Math.min(o, s) - u) : 0), 0) : integral(m.r, 0, s));
      const D1 = await lies(page, '#re-mount svg[data-panel="rate"]');
      const D2 = await lies(page, '#re-mount svg[data-panel="bestand"]');
      const st = vielecke(D1, "flaeche");
      pruefe(nahe(orientiert(st), B(t) - m.B0, tolFlaeche(B(t), D1)), `${wo}: orientierte Fläche unter der Rate ${orientiert(st).toFixed(4)} statt ${B(t) - m.B0}`);
      if (art === "auto") stueckeZwischen(D1, "flaeche", m.r, () => 0, wo);
      else {
        // Die Rate springt; jedes Rechteck gehört zu genau einer Stufe und hat deren Höhe und Vorzeichen.
        const falsch = st.filter((v) => {
          const xs = v.punkte.map(([x]) => x), u = Math.min(...xs), o = Math.max(...xs), h = m.r((u + o) / 2);
          return !v.punkte.every(([, y]) => nahe(y, 0, 0.02) || nahe(y, h, 0.02)) || (h > 0) !== (v.vz === "+") || ![0, 2, 4].some((g) => nahe(u, g, 0.01)) || !nahe(o, Math.min(u + 2, t), 0.01);
        });
        pruefe(falsch.length === 0, `${wo}: ${falsch.length} Rechtecke passen nicht zu ihrer Stufe der Rate`);
      }
      pruefe(st.every((v) => v.punkte.every(([x]) => x <= t + 0.01)), `${wo}: Flächenstücke reichen über t hinaus`);
      const z = linie(D1, "zeit");
      pruefe(z && nahe(z.x1, t, 0.01) && nahe(z.x2, t, 0.01), `${wo}: Zeitmarke nicht bei t`);
      pfadAuf(D2, "bestand-ganz", B, `${wo}, Bestandskurve`);
      const p = kreis(D2, "p");
      pruefe(p && nahe(p.x, t, 0.01) && nahe(p.y, B(t), 0.03), `${wo}: Punkt auf der Bestandskurve falsch`);
      pruefe(nahe(await spanWert(page, "#re-bilanz .wa"), B(t), 1e-4), `${wo}: Bilanz ${await spanWert(page, "#re-bilanz .wa")} statt ${B(t)}`);
      // Zu jedem Vorgang gehört seine eigene Beschreibung und ein Text, der zur Reglerstellung passt.
      const vorgang = await spanText(page, "#re-vorgang"), erkl = await spanText(page, "#re-text");
      pruefe(vorgang.startsWith(art === "becken" ? "Becken:" : "Auto:"), `${wo}: Beschreibung passt nicht zum Vorgang — „${vorgang}“`);
      if (art === "auto" && t > 0) pruefe(zahlen(erkl).some((z) => nahe(z, t * t, 1e-9)) && /Dreieck/.test(erkl), `${wo}: Der Text nennt den Weg s(t) = ${t * t} nicht — „${erkl}“`);
    }
  }
}

// ---------- 2. Unter- und Obersummen ----------
async function summen(page) {
  for (const bw of [0.5, 1, 2, 3]) {
    const b = await setzeRegler(page, "su-b", bw);
    for (const nw of [1, 2, 4, 7, 20, 50]) {
      const n = await setzeRegler(page, "su-n", nw);
      const wo = `Summen b = ${b}, n = ${n}`;
      const f = (x) => x * x, dx = b / n;
      const D = await lies(page, "#su-mount svg");
      const ober = D.rechtecke.filter((r) => r.rolle === "ober"), unter = D.rechtecke.filter((r) => r.rolle === "unter");
      pruefe(ober.length === n && unter.length === n, `${wo}: ${ober.length}/${unter.length} Rechtecke statt ${n}`);
      let U = 0, O = 0, schlecht = 0;
      for (let k = 0; k < n; k++) {
        const u = k * dx, o = (k + 1) * dx;
        // Kleinster und größter Wert im Streifen — numerisch gesucht, nicht als „links/rechts“ angenommen.
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i <= 50; i++) { const y = f(u + (dx * i) / 50); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        U += lo * dx; O += hi * dx;
        const ro = ober.find((r) => r.k === String(k)), ru = unter.find((r) => r.k === String(k));
        const tolY = 1.5 / D.proY;
        if (!ro || !nahe(ro.x1, u, 0.01) || !nahe(ro.x2, o, 0.01) || !nahe(ro.y2, hi, tolY) || !nahe(ro.y1, 0, tolY)) schlecht++;
        if (!ru || !nahe(ru.x1, u, 0.01) || !nahe(ru.x2, o, 0.01) || !nahe(ru.y2, lo, tolY) || !nahe(ru.y1, 0, tolY)) schlecht++;
      }
      pruefe(schlecht === 0, `${wo}: ${schlecht} Rechtecke haben nicht die Höhe des kleinsten bzw. größten Funktionswerts`);
      pruefe(nahe(await spanWert(page, "#su-bilanz .wa"), U, 1e-4), `${wo}: Untersumme ${await spanWert(page, "#su-bilanz .wa")} statt ${U}`);
      pruefe(nahe(await spanWert(page, "#su-bilanz .wo"), O, 1e-4), `${wo}: Obersumme ${await spanWert(page, "#su-bilanz .wo")} statt ${O}`);
      pfadAuf(D, "graph", f, wo);
    }
  }
}

// ---------- 3. Bestimmtes Integral ----------
const IN = { kubik: (x) => 0.5 * x ** 3 - 1.5 * x, para: (x) => x * x - 1 };
async function bestimmtesIntegral(page) {
  const paare = [[-1, 2], [0, 3], [-3, 3], [-2, 0], [2, -1], [1, 1], [0, 1.75], [-3, -2]];
  for (const [art, f] of Object.entries(IN)) {
    await waehle(page, "in-art", art);
    for (const [aw, bw] of paare) {
      const a = await setzeRegler(page, "in-a", aw), b = await setzeRegler(page, "in-b", bw);
      const wo = `Integral ${art}, a = ${a}, b = ${b}`;
      const I = integral(f, a, b);
      const D = await lies(page, "#in-mount svg");
      const st = vielecke(D, "flaeche");
      // Die Stücke liegen über [min; max]; orientiert nach links→rechts gemessen.
      const J = integral(f, Math.min(a, b), Math.max(a, b));
      pruefe(nahe(orientiert(st), J, tolFlaeche(J, D)), `${wo}: orientierte Fläche ${orientiert(st).toFixed(4)} statt ${J.toFixed(4)}`);
      stueckeZwischen(D, "flaeche", f, () => 0, wo);
      pruefe(nahe(await spanWert(page, "#in-bilanz .wc"), I, 1e-4), `${wo}: Bilanz ${await spanWert(page, "#in-bilanz .wc")} statt ${I}`);
      pruefe(nahe(linie(D, "grenze-a").x1, a, 0.01) && nahe(linie(D, "grenze-b").x1, b, 0.01), `${wo}: Grenzen falsch gezeichnet`);
      pfadAuf(D, "graph", f, wo);
    }
  }
  await waehle(page, "in-art", "kubik");
  await setzeRegler(page, "in-a", -1);
  await setzeRegler(page, "in-b", 2);
}

// ---------- 4. Integralfunktion ----------
async function integralfunktion(page) {
  const f = (t) => 1.5 * t * t - 1.5;
  for (const aw of [-2, -1, 0, 0.5, 1]) {
    const a = await setzeRegler(page, "if-a", aw);
    for (const xw of [-2, -1, -0.25, 0, 1, 1.5, 2]) {
      const x = await setzeRegler(page, "if-x", xw);
      const wo = `Integralfunktion a = ${a}, x = ${x}`;
      const I = (s) => integral(f, a, s, 200);
      const D1 = await lies(page, '#if-mount svg[data-panel="f"]');
      const D2 = await lies(page, '#if-mount svg[data-panel="I"]');
      pfadAuf(D1, "graph", f, `${wo}, f`);
      pfadAuf(D2, "integralfunktion", I, `${wo}, Iₐ`);
      const st = vielecke(D1, "flaeche");
      stueckeZwischen(D1, "flaeche", f, () => 0, wo);
      const gemessen = orientiert(st) * (x >= a ? 1 : -1);
      pruefe(nahe(gemessen, I(x), tolFlaeche(I(x), D1)), `${wo}: Fläche ${gemessen.toFixed(4)} statt Iₐ(x) = ${I(x).toFixed(4)}`);
      const t = linie(D2, "tangente");
      pruefe(t && nahe(steigung(t), f(x), 1e-3) && nahe(aufGerade(t, x), I(x), 0.02), `${wo}: Tangente an Iₐ hat nicht die Steigung f(x) = ${f(x)}`);
      pruefe(nahe(steigung(t), abl(I, x), 1e-3), `${wo}: Tangentensteigung ist nicht die gemessene Steigung von Iₐ`);
      const p = kreis(D2, "p-I"), n = kreis(D2, "nullstelle-a");
      pruefe(p && nahe(p.x, x, 0.01) && nahe(p.y, I(x), 0.02), `${wo}: Punkt auf Iₐ falsch`);
      pruefe(n && nahe(n.x, a, 0.01) && nahe(n.y, 0, 0.02), `${wo}: Iₐ(a) = 0 nicht markiert`);
      pruefe(nahe(await spanWert(page, "#if-bilanz .wa"), I(x), 1e-4), `${wo}: Bilanz Iₐ(x) falsch`);
      pruefe(nahe(await spanWert(page, "#if-bilanz .wr"), f(x), 1e-4), `${wo}: Bilanz Steigung falsch`);
    }
  }
}

// ---------- 5. Hauptsatz ----------
async function hauptsatz(page) {
  const f = (x) => 0.5 * x * x + 1;
  for (const xw of [0, 0.5, 1, 2, 2.5]) {
    const x = await setzeRegler(page, "hs-x", xw);
    for (let k = 0; k <= 5; k++) {
      await setzeRegler(page, "hs-h", k);
      const h = zahl(await spanText(page, "#hs-h-anzeige"));
      const wo = `Hauptsatz x = ${x}, h = ${h}`;
      const D = await lies(page, "#hs-mount svg");
      const streifen = integral(f, x, x + h);
      const st = vielecke(D, "streifen");
      pruefe(nahe(orientiert(st), streifen, tolFlaeche(streifen, D)), `${wo}: Streifen ${orientiert(st).toFixed(5)} statt ${streifen.toFixed(5)}`);
      const bis = vielecke(D, "flaeche-bis-x");
      pruefe(nahe(orientiert(bis), integral(f, 0, x), tolFlaeche(integral(f, 0, x), D)), `${wo}: Fläche bis x falsch`);
      const ru = D.rechtecke.find((r) => r.rolle === "rechteck-unten"), ro = D.rechtecke.find((r) => r.rolle === "rechteck-oben");
      const tolY = 1.5 / D.proY;
      pruefe(ru && nahe(ru.x1, x, 0.01) && nahe(ru.x2, x + h, 0.01) && nahe(ru.y2, f(x), tolY), `${wo}: unteres Rechteck hat nicht die Höhe f(x)`);
      pruefe(ro && nahe(ro.x1, x, 0.01) && nahe(ro.x2, x + h, 0.01) && nahe(ro.y2, f(x + h), tolY), `${wo}: oberes Rechteck hat nicht die Höhe f(x + h)`);
      const q = streifen / h;
      pruefe(f(x) <= q + 1e-12 && q <= f(x + h) + 1e-12, `${wo}: Der Quotient liegt nicht zwischen f(x) und f(x + h)`);
      pruefe(nahe(await spanWert(page, "#hs-bilanz .wc"), f(x), 1e-6), `${wo}: Bilanz f(x) falsch`);
      pruefe(nahe(await spanWert(page, "#hs-bilanz .wr"), q, 2e-6), `${wo}: Bilanz Differenzenquotient ${await spanWert(page, "#hs-bilanz .wr")} statt ${q}`);
    }
  }
}

// ---------- 6. Stammfunktionen ----------
async function stammfunktion(page) {
  // Der Abschnitt beginnt mit der linearen Funktion: Sie ist beim Laden gewählt, steht als erste
  // Zeile der Regeltabelle und als erstes Beispiel — erst danach kommen Parabel und Potenzregel.
  const anfang = await page.evaluate(() => {
    const sec = document.getElementById("sec-stammfunktion");
    const tab = sec.querySelector(".wissen-box table");
    return {
      gewaehlt: document.getElementById("sf-art").value,
      erste: document.querySelector("#sf-art option").value,
      zeile: tab ? tab.querySelectorAll("tr")[1].innerText.replace(/\s+/g, " ") : "",
      beispiel: sec.querySelector(".beispiel-box").innerText.replace(/\s+/g, " "),
      einstieg: sec.querySelector("p").innerText,
    };
  });
  pruefe(anfang.gewaehlt === "linear" && anfang.erste === "linear", `Stammfunktion: beim Laden ist „${anfang.gewaehlt}“ gewählt, nicht die lineare Funktion`);
  pruefe(/^m · x \+ n/.test(anfang.zeile), `Stammfunktion: die Regeltabelle beginnt nicht mit der linearen Funktion — „${anfang.zeile}“`);
  pruefe(/^beispiele\s*∫.*\(2x \+ 1\) dx = \[x² \+ x\]/i.test(anfang.beispiel), `Stammfunktion: das erste Beispiel ist nicht linear — „${anfang.beispiel.slice(0, 80)}“`);
  pruefe(/lineare/.test(anfang.einstieg) && /F\(x\) = x² \+ x/.test(anfang.einstieg), "Stammfunktion: der Einstieg beginnt nicht mit der linearen Funktion");
  // ∫₀² (2x + 1) dx = 6, unabhängig nachgerechnet über die Trapezsumme.
  let trapez = 0;
  for (let i = 0; i < 2000; i++) { const x0 = (2 * i) / 2000, x1 = (2 * (i + 1)) / 2000; trapez += ((2 * x0 + 1) + (2 * x1 + 1)) / 2 * (x1 - x0); }
  pruefe(Math.abs(trapez - 6) < 1e-9 && /= \(4 \+ 2\) − 0 = 6\./.test(anfang.beispiel), "Stammfunktion: das lineare Beispiel rechnet nicht 6");

  // f je Beispiel und der Wert der gezeichneten Stammfunktion bei 0 für C = 0.
  const ARTEN = {
    para: { f: (x) => x * x - 1, F0: 0 },
    linear: { f: (x) => 2 * x + 1, F0: 0 },
    kubik: { f: (x) => x ** 3 - 3 * x, F0: 0 },
  };
  for (const [art, { f, F0 }] of Object.entries(ARTEN)) {
    await waehle(page, "sf-art", art);
    for (const cw of [-2, -0.5, 0, 1.5]) {
      const C = await setzeRegler(page, "sf-c", cw);
      for (const xw of [-2, -0.5, 0, 1.5, 2]) {
        const x0 = await setzeRegler(page, "sf-x", xw);
        const wo = `Stammfunktion ${art}, C = ${C}, x₀ = ${x0}`;
        const D1 = await lies(page, '#sf-mount svg[data-panel="F"]');
        const D2 = await lies(page, '#sf-mount svg[data-panel="f"]');
        // Die gezeichnete Stammfunktion: Ihre Steigung (aus den Bildpunkten) muss f sein.
        const F = D1.pfade.filter((p) => p.rolle === "stamm").flatMap((p) => p.punkte);
        let schlecht = 0;
        for (let i = 0; i + 1 < F.length; i++) {
          const [x1, y1] = F[i], [x2, y2] = F[i + 1];
          if (x2 - x1 < 1e-6) continue;
          // Rundung der Bildpunkte auf 0,01: Bei steilem Bildmaßstab streut die Sekantensteigung etwas mehr.
          if (!nahe((y2 - y1) / (x2 - x1), f((x1 + x2) / 2), 0.05 + 0.02 / (D1.proY * (x2 - x1)))) schlecht++;
        }
        pruefe(F.length > 100 && schlecht === 0, `${wo}: Die gezeichnete Stammfunktion hat an ${schlecht} Stellen nicht die Steigung f`);
        const beiNull = F.reduce((b, p) => (Math.abs(p[0]) < Math.abs(b[0]) ? p : b), [Infinity, 0]);
        pruefe(nahe(beiNull[1], F0 + C, 0.02), `${wo}: F(0) = ${beiNull[1].toFixed(3)} statt ${F0 + C}`);
        pruefe(nahe(zahlen(await bilanzZeile(page, "#sf-bilanz", 1)).slice(-1)[0], F0 + C, 1e-4), `${wo}: Die Bilanz nennt F(0) falsch`);
        // Die Schar: jede Kurve ist die gezeichnete Stammfunktion, um eine Konstante verschoben.
        const Ff = (x) => integral(f, 0, x, 200) + F0 + C;
        pfadAuf(D1, "stamm", Ff, wo);
        const schar = D1.pfade.filter((p) => p.rolle === "schar");
        pruefe(schar.length >= 4, `${wo}: nur ${schar.length} weitere Stammfunktionen`);
        for (const sc of schar) {
          const d = sc.punkte.map(([x, y]) => y - Ff(x));
          pruefe(Math.max(...d) - Math.min(...d) < 3 / D1.proY, `${wo}: Eine Scharkurve ist keine Verschiebung in y-Richtung`);
        }
        const t = linie(D1, "tangente");
        pruefe(t && nahe(steigung(t), f(x0), 1e-3) && nahe(aufGerade(t, x0), Ff(x0), 0.02), `${wo}: Tangente falsch`);
        for (const ts of D1.linien.filter((l) => l.rolle === "tangente-schar")) pruefe(nahe(steigung(ts), f(x0), 0.01), `${wo}: Tangentenstück der Schar nicht parallel`);
        pfadAuf(D2, "graph", f, `${wo}, f`);
        pruefe(nahe(await spanWert(page, "#sf-bilanz .wr"), f(x0), 1e-4), `${wo}: Bilanz F′(x₀) falsch`);
      }
    }
  }
  await waehle(page, "sf-art", "para");
}

// ---------- 7. Fläche mit der x-Achse ----------
async function flaeche(page) {
  const f = (x) => 0.25 * x ** 3 - x;
  for (const aw of [-3, -2, -1, 0, 1, 2.5]) {
    const a = await setzeRegler(page, "fl-a", aw);
    for (const bw of [-2.5, -1, 0, 2, 3]) {
      const b = await setzeRegler(page, "fl-b", bw);
      const wo = `Fläche a = ${a}, b = ${b}`;
      // Regler lügen nicht: b liegt rechts von a, und die Anzeige ist der Reglerwert.
      pruefe(b >= a + 0.5 - 1e-9, `${wo}: b liegt nicht rechts von a`);
      pruefe(nahe(zahl(await spanText(page, "#fl-b-anzeige")), b, 1e-9), `${wo}: Anzeige von b weicht vom Regler ab`);
      const D = await lies(page, "#fl-mount svg");
      const st = vielecke(D, "flaeche");
      const I = integral(f, a, b), A = flaecheBetrag(f, a, b);
      stueckeZwischen(D, "flaeche", f, () => 0, wo);
      pruefe(nahe(orientiert(st), I, tolFlaeche(I, D)), `${wo}: orientierte Fläche falsch`);
      pruefe(nahe(st.reduce((s, v) => s + gauss(v.punkte), 0), A, tolFlaeche(A, D)), `${wo}: gezeichneter Flächeninhalt falsch`);
      const innen = vzw(f, a, b).filter((z) => z > a + 1e-9 && z < b - 1e-9);
      const tp = kreise(D, "teilstelle").map((k) => k.x).sort((p, q) => p - q);
      pruefe(tp.length === innen.length && tp.every((x, i) => nahe(x, innen[i], 0.01)), `${wo}: Teilstellen ${tp.map((x) => x.toFixed(2))} statt ${innen.map((x) => x.toFixed(2))}`);
      pruefe(nahe(await spanWert(page, "#fl-bilanz .wa"), A, 1e-4), `${wo}: Flächeninhalt ${await spanWert(page, "#fl-bilanz .wa")} statt ${A}`);
    }
  }
}

// ---------- 8. Fläche zwischen zwei Graphen ----------
async function zwischen(page) {
  const FN = { parabel: (x) => 4 - x * x, kubik: (x) => x ** 3 - 3 * x };
  for (const [art, f] of Object.entries(FN)) {
    await waehle(page, "zg-art", art);
    for (let mw = -3; mw <= 3; mw += 0.5) {
      const m = await setzeRegler(page, "zg-m", mw);
      const wo = `Zwischen ${art}, m = ${m}`;
      const g = (x) => m * x, d = (x) => f(x) - g(x);
      const s = vzw(d, -10, 10).sort((p, q) => p - q);
      pruefe(s.length === (art === "parabel" ? 2 : m === -3 ? 1 : 3), `${wo}: ${s.length} Schnittstellen`);
      let A = 0;
      for (let i = 0; i + 1 < s.length; i++) A += Math.abs(integral(d, s[i], s[i + 1]));
      const D = await lies(page, "#zg-mount svg");
      const gs = kreise(D, "schnitt").map((k) => k.x).sort((p, q) => p - q);
      pruefe(gs.length === s.length && gs.every((x, i) => nahe(x, s[i], 0.01)), `${wo}: Schnittpunkte ${gs.map((x) => x.toFixed(3))} statt ${s.map((x) => x.toFixed(3))}`);
      const st = vielecke(D, "flaeche");
      stueckeZwischen(D, "flaeche", f, g, wo);
      pruefe(nahe(st.reduce((sm, v) => sm + gauss(v.punkte), 0), A, tolFlaeche(A, D)), `${wo}: gezeichnete Fläche falsch (soll ${A.toFixed(4)})`);
      const gl = linie(D, "graph-g");
      pruefe(gl && nahe(steigung(gl), m, 1e-3) && nahe(aufGerade(gl, 0), 0, 0.02), `${wo}: Gerade falsch`);
      pfadAuf(D, "graph-f", f, wo);
      pruefe(nahe(await letzteZahl(page, "#zg-bilanz .wa"), A, 1e-3), `${wo}: Flächeninhalt in der Bilanz falsch`);
      // Der Rechenweg: fünf Schritte, und die genannten Schnittstellen stimmen.
      const weg = [];
      for (let i = 0; i < 5; i++) weg.push(await bilanzZeile(page, "#zg-bilanz", i));
      pruefe(weg.every((z, i) => z.startsWith("①②③④⑤"[i])), `${wo}: Der Rechenweg hat nicht die fünf Schritte`);
      pruefe(/Gleichsetzen/.test(weg[0]) && /Nullform/.test(weg[1]) && /(pq-Formel|ausklammern|x³ = 0)/.test(weg[2]), `${wo}: Schritte falsch benannt`);
      const genannt = zahlen(weg[2].split("⟹").slice(-1)[0]);
      pruefe(s.every((x) => genannt.some((z) => nahe(z, x, 1e-4))) || s.length === 1, `${wo}: Schritt ③ nennt die Schnittstellen ${s.map((x) => x.toFixed(4))} nicht — „${weg[2]}“`);
    }
  }
  await waehle(page, "zg-art", "parabel");
}

// ---------- 9. Mittelwert ----------
async function mittelwert(page) {
  const T = (t) => -0.5 * t * t + 3 * t + 10;
  for (let bw = 1; bw <= 6; bw += 0.5) {
    const b = await setzeRegler(page, "mw-b", bw);
    const wo = `Mittelwert b = ${b}`;
    const m = integral(T, 0, b) / b;
    const D = await lies(page, "#mw-mount svg");
    const r = D.rechtecke.find((q) => q.rolle === "mittel");
    pruefe(r && nahe(r.x1, 0, 0.01) && nahe(r.x2, b, 0.01) && nahe(r.y2, m, 1.5 / D.proY), `${wo}: Rechteck hat nicht die Höhe des Mittelwerts`);
    // Rechteck und Fläche unter dem Graphen sind gleich groß — das ist die Aussage des Bildes.
    const st = vielecke(D, "flaeche");
    pruefe(r && nahe(orientiert(st), (r.x2 - r.x1) * (r.y2 - r.y1), tolFlaeche(m * b, D) * 2), `${wo}: Rechteck und Fläche sind nicht gleich groß`);
    // Bis knapp über b suchen: Bei b = 4,5 liegt eine der Stellen genau auf dem Rand.
    const stellen = vzw((t) => T(t) - m, 0, b + 1e-6).filter((t) => t <= b + 1e-6).sort((p, q) => p - q);
    const gez = kreise(D, "mittelstelle").map((k) => k.x).sort((p, q) => p - q);
    pruefe(gez.length === stellen.length && gez.every((x, i) => nahe(x, stellen[i], 0.01)), `${wo}: Stellen mit T = m falsch markiert`);
    pruefe(nahe(await spanWert(page, "#mw-bilanz .wr"), m, 1e-4), `${wo}: Mittelwert ${await spanWert(page, "#mw-bilanz .wr")} statt ${m}`);
  }
}

// ---------- 10. Stolperstelle ----------
async function stolperstelle(page) {
  const f = (x) => 1 / (x * x);
  for (let k = 0; k <= 5; k++) {
    await setzeRegler(page, "st-k", k);
    const e = zahl(await spanText(page, "#st-k-anzeige"));
    const wo = `Stolperstelle ε = ${e}`;
    const A = 2 * integral((u) => f(Math.exp(u)) * Math.exp(u), Math.log(e), 0, 4000);
    pruefe(nahe(await spanWert(page, "#st-bilanz .wo"), A, 1e-3), `${wo}: Fläche ${await spanWert(page, "#st-bilanz .wo")} statt ${A}`);
    const D = await lies(page, "#st-mount svg");
    const st = vielecke(D, "flaeche");
    pruefe(st.length === 2 && st.every((v) => v.vz === "+"), `${wo}: zwei positive Flächenstücke erwartet`);
    stueckeZwischen(D, "flaeche", f, () => 0, wo);
    pruefe(st.every((v) => v.punkte.every(([x]) => Math.abs(x) >= e - 0.005 && Math.abs(x) <= 1.005)), `${wo}: Flächenstücke reichen in den Streifen um 0`);
    pruefe(nahe(linie(D, "pol").x1, 0, 0.01), `${wo}: Polstelle nicht bei 0`);
  }
}

// ---------- Kontrollfragen und Selbsteinschätzung ----------
async function quizze(page) {
  const ids = await page.evaluate(() => [...document.querySelectorAll(".quiz")].map((q) => q.id));
  const abschnitte = await page.evaluate(() => [...document.querySelectorAll(".quiz")].map((q) => q.closest("section").id));
  pruefe(JSON.stringify(abschnitte) === JSON.stringify(ABSCHNITTE), "Kontrollfragen: Nicht jeder Erarbeitungsabschnitt hat seine eigene");
  const stellen = [];
  for (const id of ids) {
    const anzahl = await page.locator(`#${id} .quiz-opt`).count();
    pruefe(anzahl === 4, `Quiz ${id}: ${anzahl} Antworten statt 4`);
    let richtige = 0;
    for (let i = 0; i < anzahl; i++) {
      await page.locator(`#${id} .quiz-opt`).nth(i).click();
      const r = await page.evaluate((q) => { const f = document.querySelector(`#${q} .quiz-feedback`); return { ok: f.classList.contains("ok"), text: f.textContent }; }, id);
      if (r.ok) { richtige++; stellen.push(i); }
      pruefe(r.text.length > 90, `Quiz ${id}: die Erklärung ist nur ${r.text.length} Zeichen lang`);
    }
    pruefe(richtige === 1, `Quiz ${id}: ${richtige} richtige Antworten`);
  }
  pruefe(new Set(stellen).size >= 4, `Kontrollfragen: die richtige Antwort steht nur an ${new Set(stellen).size} Stellen`);
  const haeufigste = Math.max(...[0, 1, 2, 3].map((i) => stellen.filter((s) => s === i).length));
  pruefe(haeufigste <= Math.ceil(stellen.length / 2), "Kontrollfragen: die richtige Antwort steht zu oft an derselben Stelle");
  // Jede Zeile der Selbsteinschätzung führt bei „unsicher“ zu ihrem Abschnitt zurück.
  const zeilen = await page.locator("#se-liste .se-zeile").count();
  pruefe(zeilen === ABSCHNITTE.length, `Selbsteinschätzung: ${zeilen} Zeilen statt ${ABSCHNITTE.length}`);
  for (const i of [0, 3, 6, 9]) {
    await page.evaluate(() => localStorage.clear());
    await page.locator("#se-liste .se-zeile").nth(i).locator("button").nth(2).click();
    const aus = await page.evaluate(() => document.getElementById("se-auswertung").innerHTML);
    pruefe(aus.includes(`href="#${ABSCHNITTE[i]}"`), `Selbsteinschätzung: Zeile ${i + 1} verweist nicht auf ${ABSCHNITTE[i]} — „${aus}“`);
  }
  await page.evaluate(() => localStorage.clear());
}

// ---------- Übungsaufgaben ----------
const T = 0.0001;
// Mit Tausenderpunkt: „∫ … dx = 1.944“ kommt bei großen Werten wirklich vor.
const Z = "(−?\\d+(?:\\.\\d{3})*(?:,\\d+)?)";
// Schranken gemessen mit werkzeug-streuung.js (25 Züge, 10⁻⁴-Quantil von 0,8 · n):
//   UPLANT_ZUEGE=25 node tests/werkzeug-streuung.js /mathematik/mss11/01-analysis/05-integralrechnung/index.html
// Termaufgaben: weniger Runden, denn jede Runde prüft sechs bis acht Eingaben. Ihre Schranken
// (6, 12, 18, 24) sind deshalb für 12 Züge gemessen: UPLANT_ZUEGE=12 node tests/werkzeug-streuung.js …
const RT = 12;
const SCHRANKE = {1: 14, 2: 22, 3: 21, 4: 17, 5: 20, 6: 10, 7: 13, 8: 22, 9: 22, 10: 15, 11: 16, 12: 9, 13: 22, 14: 12, 15: 16, 16: 22, 17: 15, 18: 9, 19: 15, 20: 16, 21: 8, 22: 14, 23: 15, 24: 9};

async function aufgaben(page) {
  const r = 25;
  const A = (nr, name, deute) => pruefeAufgabe(page, bericht, { nr, name, runden: r, mindestensVerschieden: SCHRANKE[nr] ?? 5, deute });
  const schnitt = (f, g) => vzw((x) => f(x) - g(x), -20, 20).sort((p, q) => p - q);
  const zweiGraphen = (q) => {
    const m = q.match(/f\(x\) = (.+?) und g\(x\) = (.+?)\. Berechne den Inhalt der Fläche, die die beiden Graphen einschließen\./);
    if (!m) return null;
    const kf = liesPoly(m[1]), kg = liesPoly(m[2]);
    const f = polyFn(kf), g = polyFn(kg), d = (x) => f(x) - g(x);
    const s = vzw(d, -10, 10);
    if (s.length !== 2) { pruefe(false, `zwei Graphen: ${s.length} Schnittstellen in „${q}“`); return null; }
    const D = integral(d, s[0], s[1]);
    return { f, g, s, D, A: Math.abs(D), k: (kf[2] || 0) - (kg[2] || 0) };
  };
  // Drei Schnittstellen: Teilflächen einzeln betragen.
  const dreiGraphen = (q) => {
    const m = q.match(/f\(x\) = (.+?) und g\(x\) = (.+?)\. Die Graphen schneiden sich in drei Punkten/);
    if (!m) return null;
    const f = polyFn(liesPoly(m[1])), g = polyFn(liesPoly(m[2])), d = (x) => f(x) - g(x);
    const s = schnitt(f, g);
    if (s.length !== 3) { pruefe(false, `drei Graphen: ${s.length} Schnittstellen — „${q}“`); return null; }
    const I1 = integral(d, s[0], s[1]), I2 = integral(d, s[1], s[2]);
    return { richtig: Math.abs(I1) + Math.abs(I2), toleranz: T, falsch: [[Math.abs(I1 + I2), "auf einmal integriert"], [Math.abs(I1), "nur die Teilfläche über"], [nahe(Math.abs(I1), Math.abs(I2), 1e-9) ? NaN : Math.abs(I2), "nur die Teilfläche über"]] };
  };
  await A(1, "A1 Potenzregel", (q) => {
    const m = q.match(/Berechne ∫ (\S+) (\S+) (.+?) dx\./);
    if (!m) return null;
    const b = zahl(m[1]), a = zahl(m[2]), k = liesPoly(m[3]), n = grad(k), c = k[n];
    const I = integral(polyFn(k), a, b);
    return { richtig: I, toleranz: T, falsch: [[c * b ** (n + 1), "fehlt das Teilen"], [c * n * b ** (n - 1), "Ableitung an der Stelle b"], [n === 1 ? NaN : (c * b ** (n + 1)) / n, "neuen"]] };
  });
  await A(2, "A2 Polynomintegral", (q) => {
    const m = q.match(/Berechne ∫ (\S+) (\S+) \((.+?)\) dx\./);
    if (!m) return null;
    const b = zahl(m[1]), a = zahl(m[2]), f = polyFn(liesPoly(m[3]));
    const I = integral(f, a, b), Fb = integral(f, 0, b);
    return { richtig: I, toleranz: T, falsch: [[Math.abs(I) < 1e-9 ? NaN : -I, "Vorzeichen vertauscht"], [a === 0 ? NaN : Fb, "Das ist nur F"], [f(b) - f(a), "Eingesetzt wurde in f"]] };
  });
  await A(3, "A3 Zu- und Abfluss", (q) => {
    const m = q.match(new RegExp(`zu Beginn ${Z} Liter Wasser\\. ${Z} Minuten lang fließen ${Z} Liter pro Minute zu, danach ${Z} Minuten lang ${Z} Liter pro Minute ab\\.`));
    if (!m) return null;
    const [B0, t1, r1, t2, r2] = m.slice(1).map(zahl);
    return { richtig: B0 + r1 * t1 - r2 * t2, toleranz: T, falsch: [[B0 + r1 * t1 + r2 * t2, "Der Abfluss wurde addiert"], [r1 * t1 - r2 * t2, "nur die Änderung"], [B0 + r1 * t1, "Der Abfluss fehlt"]] };
  });
  await A(4, "A4 Mittelwert", (q) => {
    const m = q.match(new RegExp(`f\\(x\\) = (.+?)\\. Berechne den Mittelwert m der Funktionswerte von f auf dem Intervall \\[0; ${Z}\\]\\.`));
    if (!m) return null;
    const f = polyFn(liesPoly(m[1])), b = zahl(m[2]);
    const I = integral(f, 0, b);
    return { richtig: I / b, toleranz: T, falsch: [[b === 1 ? NaN : I, "Das ist das Integral"], [(f(0) + f(b)) / 2, "Mittel der beiden Randwerte"], [f(b / 2), "Intervallmitte"]] };
  });
  await A(5, "A5 Schnittstellen von Parabel und Gerade", (q) => {
    const m = q.match(/f\(x\) = (.+?) und g\(x\) = (.+?)\. Bestimme die Schnittstellen x₁ < x₂ der beiden Graphen\./);
    if (!m) return null;
    const f = polyFn(liesPoly(m[1])), g = polyFn(liesPoly(m[2]));
    const s = schnitt(f, g), nf = vzw(f, -20, 20).sort((p, r) => p - r);
    if (s.length !== 2) { pruefe(false, `A5: ${s.length} Schnittstellen — „${q}“`); return null; }
    pruefe(s.every((x) => nahe(f(x), g(x), 1e-9)), "A6: Probe f(x) = g(x) schlägt fehl");
    return { felder: s, toleranz: T, falschFelder: [[0, -s[1], "Vorzeichen in der pq-Formel"], [1, -s[0], "Vorzeichen in der pq-Formel"],
      [0, nf.length === 2 ? nf[0] : NaN, "Nullstelle von f allein"], [1, nf.length === 2 ? nf[1] : NaN, "Nullstelle von f allein"]] };
  });
  await A(7, "A7 Fläche mit Vorzeichenwechsel", (q) => {
    const m = q.match(new RegExp(`f\\(x\\) = (.+?)\\. Berechne den Inhalt der Fläche zwischen dem Graphen von f und der x-Achse über dem Intervall \\[0; ${Z}\\]\\.`));
    if (!m) return null;
    const f = polyFn(liesPoly(m[1])), b = zahl(m[2]);
    const s = vzw(f, 0.01, b - 1e-9);
    pruefe(s.length === 1, `A7: ${s.length} Nullstellen im Inneren — erwartet genau eine`);
    if (s.length !== 1) return null;
    const I = integral(f, 0, b), I2 = integral(f, s[0], b);
    return { richtig: flaecheBetrag(f, 0, b), toleranz: T, falsch: [[I, "Das ist das Integral über"], [I >= 0 ? NaN : -I, "Der Betrag des Gesamtintegrals"], [Math.abs(I2), "nur die Teilfläche"]] };
  });
  await A(8, "A8 Parabel und Gerade", (q) => {
    const w = zweiGraphen(q);
    if (!w) return null;
    return { richtig: w.A, toleranz: T, falsch: [[nahe(w.D, w.A, 1e-9) ? NaN : w.D, "Das Integral von f − g ist negativ"], [integral(w.f, w.s[0], w.s[1]), "nur das Integral über f"], [integral(w.g, w.s[0], w.s[1]), "nur das Integral über g"]] };
  });
  await A(9, "A9 Stammfunktion durch einen Punkt", (q) => {
    const m = q.match(new RegExp(`f\\(x\\) = (.+?)\\. Bestimme die Stammfunktion F\\(x\\) = … \\+ C von f, deren Graph durch P\\(${Z} \\| ${Z}\\) geht\\. Gib C und F\\(${Z}\\) an\\.`));
    if (!m) return null;
    const f = polyFn(liesPoly(m[1])), [x0, y0, x1] = [m[2], m[3], m[4]].map(zahl);
    const G = (x) => integral(f, 0, x);
    const C = y0 - G(x0), g0 = G(x0);
    return { felder: [C, G(x1) + C], toleranz: T, falschFelder: [
      [0, Math.abs(g0) < 1e-9 ? NaN : y0 + g0, "Vorzeichen"], [0, Math.abs(g0) < 1e-9 ? NaN : y0, "C ist nicht einfach"], [0, y0 - f(x0), "Eingesetzt wurde in f"],
      [1, Math.abs(C) < 1e-9 ? NaN : G(x1), "Die Konstante C fehlt"]] };
  });
  await A(10, "A10 Obere Grenze", (q) => {
    const m = q.match(new RegExp(`dass ∫ b 0 (.+?) dx = ${Z} gilt\\.`));
    if (!m) return null;
    const kp = liesPoly(m[1]), n = grad(kp), c = kp[n], Aw = zahl(m[2]);
    const b = loese((s) => integral(polyFn(kp), 0, s, 200), Aw, 0, 50);
    return { richtig: b, toleranz: T, falsch: [[(Aw / c) ** (1 / (n + 1)), "Die Stammfunktion hat den Faktor"], [b ** (n + 1), "Zum Schluss fehlt noch"], [n === 1 ? NaN : b ** ((n + 1) / n), "Gezogen wurde die"]] };
  });
  await A(11, "A11 Drei Schnittstellen", dreiGraphen);
  await A(13, "A13 Zwei Parabeln", (q) => {
    const w = zweiGraphen(q);
    if (!w) return null;
    const d = w.s[1] - w.s[0];
    return { richtig: w.A, toleranz: T, falsch: [[nahe(w.D, w.A, 1e-9) ? NaN : w.D, "Das Integral von f − g ist negativ"], [integral(w.f, w.s[0], w.s[1]), "Integral über f allein"], [Math.abs(Math.abs(w.k) - 1) < 1e-9 ? NaN : d ** 3 / 6, "der Vorfaktor"]] };
  });
  await A(14, "A14 Parameter aus der Fläche", (q) => {
    const m = q.match(new RegExp(`fk\\(x\\) = (?:${Z} · \\()?k² − x²\\)?\\. .*Inhalt ${Z} ein\\.`));
    if (!m) return null;
    const c = m[1] ? zahl(m[1]) : 1, Aw = zahl(m[2]);
    const k = loese((s) => integral((x) => c * (s * s - x * x), -s, s, 200), Aw, 0, 50);
    return { richtig: k, toleranz: T, falsch: [[k * Math.cbrt(2), "nur von 0 bis k"], [k ** 3, "Das ist k³"], [Math.sqrt(k ** 3), "Quadratwurzel"]] };
  });
  await A(15, "A15 Größter Bestand", (q) => {
    const m = q.match(new RegExp(`r\\(t\\) = ${Z} − ${Z}t .*Zu Beginn sind ${Z} m³ im Speicher\\.`));
    if (!m) return null;
    const [r0, mm, B0] = m.slice(1).map(zahl);
    const rate = (t) => r0 - mm * t;
    const ts = vzw(rate, 0, 100)[0];
    const B = B0 + integral(rate, 0, ts);
    return { felder: [ts, B], toleranz: T, falschFelder: [[0, (2 * r0) / mm, "wieder so groß wie zu Beginn"], [1, B - B0, "nur die zugeflossene Menge"], [1, B0 + r0 * ts, "Gerechnet wurde mit r₀"]] };
  });
  await A(16, "A16 Schnittstellen und Fläche zweier Parabeln", (q) => {
    const m = q.match(/f\(x\) = (.+?) und g\(x\) = (.+?)\. Bestimme die Schnittstellen x₁ < x₂ und den Inhalt A/);
    if (!m) return null;
    const kf = liesPoly(m[1]), kg = liesPoly(m[2]), f = polyFn(kf), g = polyFn(kg);
    const s = schnitt(f, g);
    if (s.length !== 2) { pruefe(false, `A16: ${s.length} Schnittstellen — „${q}“`); return null; }
    const D = integral((x) => f(x) - g(x), s[0], s[1]), Af = Math.abs(D), k = (kf[2] || 0) - (kg[2] || 0);
    return { felder: [s[0], s[1], Af], toleranz: T, falschFelder: [[0, -s[1], "Vorzeichen in der pq-Formel"], [1, -s[0], "Vorzeichen in der pq-Formel"],
      [2, nahe(D, Af, 1e-9) ? NaN : D, "Das Integral von f − g ist negativ"], [2, Af / Math.abs(k), "Das Teilen durch"]] };
  });
  await A(17, "A17 Fläche zwischen Parabel und Tangente", (q) => {
    const m = q.match(new RegExp(`Gegeben ist f\\(x\\) = (.+?)\\. Die Tangente an den Graphen von f im Punkt P\\(${Z} \\| ${Z}\\), der Graph von f und die y-Achse`));
    if (!m) return null;
    const kf = liesPoly(m[1]), f = polyFn(kf), x0 = zahl(m[2]);
    pruefe(nahe(f(x0), zahl(m[3]), 1e-9), `A17: P liegt nicht auf dem Graphen — „${q}“`);
    const mt = polyFn(polyAbl(kf))(x0), t = (x) => f(x0) + mt * (x - x0);
    const lo = Math.min(0, x0), hi = Math.max(0, x0);
    const Af = Math.abs(integral((x) => f(x) - t(x), lo, hi));
    return { felder: [mt, Af], toleranz: T, falschFelder: [[0, mt / 2, "der Faktor 2 fehlt"],
      [1, 3 * Af, "Der Faktor 1/3 aus der Stammfunktion fehlt"], [1, Math.abs(integral(f, lo, hi)), "Das ist die Fläche unter dem Graphen von f"]] };
  });
  await A(19, "A19 Tangente an eine kubische Funktion", (q) => {
    const m = q.match(new RegExp(`f\\(x\\) = (.+?)\\. Die Tangente t an den Graphen im Punkt P\\(${Z} \\| ${Z}\\)`));
    if (!m) return null;
    const kf = liesPoly(m[1]), f = polyFn(kf), x0 = zahl(m[2]);
    pruefe(nahe(f(x0), zahl(m[3]), 1e-9), `A19: P liegt nicht auf dem Graphen — „${q}“`);
    const mt = polyFn(polyAbl(kf))(x0), t = (x) => f(x0) + mt * (x - x0), d = (x) => f(x) - t(x);
    // x₀ ist doppelte Nullstelle von f − t (kein Vorzeichenwechsel); die einfache ist Q.
    const xs = vzw(d, -20, 20).filter((z) => Math.abs(z - x0) > 1e-3);
    if (xs.length !== 1) { pruefe(false, `A19: ${xs.length} zweite Schnittstellen — „${q}“`); return null; }
    const xq = xs[0], lo = Math.min(xq, x0), hi = Math.max(xq, x0);
    const D = integral(d, lo, hi), Af = Math.abs(D), a = kf[3];
    return { felder: [xq, Af], toleranz: T, falschFelder: [[0, -xq, "Vorzeichen"], [0, x0, "Berührpunkt P selbst"],
      [1, nahe(D, Af, 1e-9) ? NaN : D, "Das Integral von f − t ist hier negativ"], [1, integral(f, lo, hi), "Integral über f allein"], [1, Math.abs(Math.abs(a) - 1) < 1e-9 ? NaN : Af / Math.abs(a), "Der Faktor"]] };
  });
  await A(20, "A20 Maximum einer Integralfunktion", (q) => {
    const m = q.match(/f\(t\) = (.+?)\. Die Integralfunktion/);
    if (!m) return null;
    const f = polyFn(liesPoly(m[1], "t"));
    const s = vzw(f, -20, 20);
    if (s.length !== 2) { pruefe(false, `A20: ${s.length} Nullstellen von f — „${q}“`); return null; }
    const I = (x) => integral(f, 0, x);
    // Maximum von I: f wechselt von + nach −.
    const xm = s.find((z) => f(z - 0.01) > 0 && f(z + 0.01) < 0), xn = s.find((z) => z !== xm);
    return { felder: [xm, I(xm)], toleranz: T, falschFelder: [[0, xn, "lokales Minimum"], [0, (s[0] + s[1]) / 2, "Extremstelle von f"],
      [1, I(xn), "lokales Minimum"], [1, Math.abs(I(xm)) < 1e-9 ? NaN : -I(xm), "Vorzeichen"]] };
  });
  await A(21, "A21 Ursprungsgerade halbiert eine Fläche", (q) => {
    const m = q.match(/f\(x\) = (.+?) schließt mit der x-Achse/);
    if (!m) return null;
    const kf = liesPoly(m[1]), f = polyFn(kf), k = -kf[2];
    const c = vzw(f, 1e-6, 100)[0];
    const ganz = integral(f, 0, c);
    // Abgeschnittene Fläche zwischen f und y = m · x, numerisch — fällt mit wachsendem m.
    const ab = (mm) => { const s = vzw((x) => f(x) - mm * x, 1e-6, c + 1)[0] ?? 0; return integral((x) => f(x) - mm * x, 0, s, 400); };
    const mstern = loese((mm) => -ab(mm), -ganz / 2, 0, k * c);
    return { richtig: mstern, toleranz: T, falsch: [[(k * c) / 2, "Die halbe Steigung"], [k * c * (1 - Math.SQRT1_2), "Quadratwurzel"], [c * Math.cbrt(0.5), "Das ist die Schnittstelle"]] };
  });
  await A(22, "A22 Bilanz null", (q) => {
    const m = q.match(new RegExp(`Rate r\\(t\\) = (.+?) \\(t in Stunden.*Zu Beginn sind ${Z} m³ im Becken\\.`));
    if (!m) return null;
    const rate = polyFn(liesPoly(m[1], "t")), B0 = zahl(m[2]);
    const G = (x) => integral(rate, 0, x, 400);
    // Erst Abfluss, dann Zufluss: Der Bestand ist am kleinsten, wo die Rate von − nach + wechselt, und
    // danach wächst G wieder — dort liegt T mit G(T) = 0.
    const s = vzw(rate, 1e-6, 100)[0];
    const Tz = loese(G, 0, s, 20 * s);
    return { felder: [Tz, B0 + G(s)], toleranz: T, falschFelder: [[0, s, "Dort ist die Rate null"], [0, (2 * s) / 3, "Bruch verkehrt"],
      [1, B0 - G(s), "Vorzeichen: Bis t = s fließt Wasser ab"], [1, G(s), "Das ist nur die Änderung"]] };
  });
  await A(23, "A23 Kubische Funktion und Parabel", dreiGraphen);
  // Je Stufe eine Termaufgabe mit beliebig vielen Funktionen. Die Angabe wird mit einem eigenen
  // Termleser gelesen und numerisch abgeleitet (tests/lib/terme.js) — die exakten Ableitungen der Seite
  // werden dafür nicht benutzt.
  for (const [nr, stufe] of [[6, "ganzrational"], [12, "Potenzen und Wurzeln"], [18, "Produkte ausmultiplizieren"], [24, "Klammern auflösen"]]) {
    const name = `A${nr} Stammfunktion: ${stufe}`;
    await pruefeAufgabe(page, bericht, { nr, name, runden: RT, mindestensVerschieden: SCHRANKE[nr] ?? 5,
      liesRoh: liesTermAufgabe, deute: termDeuter(bericht, name, "stamm") });
  }
}

(async () => {
  const browser = await starteBrowser();
  for (const dunkel of [false, true]) {
    const wo = dunkel ? "dunkel" : "hell";
    const page = await neueSeite(browser, { dunkel });
    await oeffne(page, SEITE);
    if (!dunkel) {
      await geruest(page);
      await rekonstruktion(page);
      await summen(page);
      await bestimmtesIntegral(page);
      await integralfunktion(page);
      await hauptsatz(page);
      await stammfunktion(page);
      await flaeche(page);
      await zwischen(page);
      await mittelwert(page);
      await stolperstelle(page);
      await quizze(page);
      await pruefeTermleser(page, bericht);
      await aufgaben(page);
    } else {
      await pruefeKontrast(page, bericht, "dunkel");
    }
    await pruefeNotation(page, bericht, wo);
    for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    await page.close();
  }
  await browser.close();
  bericht.abschluss();
})();
