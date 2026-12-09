// Fachliche Prüfung: MSS 13, Wahrscheinlichkeitsrechnung, Thema 6 „Normalverteilung“.
//
// Jede Zahl und jede Zeichnung der Seite wird UNABHÄNGIG nachgerechnet:
//
//   * Die Binomialverteilung über eine Lanczos-Näherung der Gammafunktion (die Seite summiert
//     Logarithmen), Φ über die Simpsonregel an φ (die Seite benutzt eine Reihe), Φ rückwärts durch
//     Halbieren mit diesem Φ.
//   * Zeichnungen werden aus dem SVG zurückgelesen: Der Maßstab kommt aus zwei Gitterlinien
//     (data-wert, y) und zwei Achsenmarken (data-wert-x, x). Jede Säule muss dort stehen, so breit
//     und so hoch sein, wie es der Schritt des Standardisierens verlangt — an vielen Reglerstellungen,
//     auch mitten in jeder Bewegung. Kurven werden Punkt für Punkt mit φ, Φ und der Dichte
//     verglichen, Flächen über die Gaußsche Trapezformel ausgemessen.
//   * Die Bilanzen müssen die nachgerechneten Zahlen nennen; Regler, die begrenzt werden, müssen
//     den begrenzten Wert auch zeigen.
//   * Die Anwendung in Abschnitt 6 wird für jede Aufgabe Schritt für Schritt durchfahren: Säulen, Ausgangslage,
//     Einfärbung, Glocke, Fläche und Grenzen aus dem SVG, jede Zahl der Bilanz mit eigenen Tabellenwerten.
//   * Die Schwellen der Laplace-Bedingung (Abschnitt 4) werden ganzzahlig nachgerechnet — ohne Rundungsfehler
//     genau an der Grenze, wo μ − 3σ = 0 oder σ = 3 ist.
//   * Jede der sechzehn Aufgaben wird über viele Runden gewürfelt, nachgerechnet und mit jedem
//     vorgesehenen Fehlerwert geprüft.
//
// Teile einzeln: UPLANT_NUR=geruest,standardisieren,…

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne, setzeRegler, text, oeffneOptionale } = require("../lib/seite");
const { pruefeKurse, pruefeFormelsammlung } = require("../lib/stochastik");
const { pruefeNotation } = require("../lib/notation");
const { pruefeKontrast, pruefeStrichKontrast } = require("../lib/kontrast");
const { pruefeAufgabe } = require("../lib/aufgaben");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const bericht = neuerBericht();
const { pruefe } = bericht;
const ORDNER = "/mathematik/mss13/01-wahrscheinlichkeitsrechnung/06-normalverteilung/";
const SEITE = ORDNER + "index.html";
const WURZEL = path.resolve(__dirname, "..", "..");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const will = (t) => NUR.length === 0 || NUR.includes(t);

// Deutsche Zahl, so wie die Seite sie schreibt; Zahl aus deutschem Text.
const de = (x, stellen = 4) => {
  const g = Number(x.toFixed(stellen));
  return (g === 0 ? 0 : g).toLocaleString("de-DE", { maximumFractionDigits: stellen }).replace("-", "−");
};
const zahl = (s) => Number(String(s).replace(/−/g, "-").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;

// ---------- eigene Mathematik (unabhängig von der Seite) ----------

// ln Γ nach Lanczos (g = 7, neun Koeffizienten) — ln(n!) = lnΓ(n + 1).
const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lnGamma(x) {
  x -= 1;
  let a = LANCZOS[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LANCZOS[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function Bb(n, p, k) {
  if (k < 0 || k > n) return 0;
  return Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
function Fb(n, p, k) {
  let s = 0;
  for (let i = 0; i <= Math.min(k, n); i++) s += Bb(n, p, i);
  return k < 0 ? 0 : s;
}
const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
// Φ über die Simpsonregel von −10 bis z, 2000 Teilintervalle: Fehler unter 1e-12.
function Phi(z) {
  if (z === -Infinity || z < -10) return 0;
  if (z === Infinity || z > 10) return 1;
  const a = -10, N = 2000, h = (z - a) / N;
  let s = phi(a) + phi(z);
  for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * phi(a + i * h);
  return (s * h) / 3;
}
function PhiInv(g) {
  let a = -8, b = 8;
  for (let i = 0; i < 55; i++) { const m = (a + b) / 2; if (Phi(m) < g) a = m; else b = m; }
  return (a + b) / 2;
}

// ---------- Zeichnung aus dem SVG ----------

async function liesSvg(page, mount) {
  return page.evaluate((m) => {
    const svg = document.querySelector(`#${m} svg`);
    if (!svg) return null;
    const zahlen = (d) => (d.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    return {
      gitter: [...svg.querySelectorAll(".bk-gitterlinie")].map((l) => ({ wert: Number(l.dataset.wert), y: Number(l.getAttribute("y1")) })),
      marken: [...svg.querySelectorAll(".nv-xmarke")].map((l) => ({ wert: Number(l.dataset.wertX), x: Number(l.getAttribute("x1")) })),
      rects: [...svg.querySelectorAll("rect")].map((r) => ({ klasse: r.getAttribute("class") || "", k: r.dataset.k, geist: r.dataset.geist, rolle: r.dataset.rolle,
        x: Number(r.getAttribute("x")), y: Number(r.getAttribute("y")), b: Number(r.getAttribute("width")), h: Number(r.getAttribute("height")) })),
      pfade: [...svg.querySelectorAll("path")].map((p) => ({ klasse: p.getAttribute("class") || "", rolle: p.dataset.rolle, z: zahlen(p.getAttribute("d")) })),
      punkte: [...svg.querySelectorAll("circle")].map((c) => ({ klasse: c.getAttribute("class") || "", rolle: c.dataset.rolle, x: Number(c.getAttribute("cx")), y: Number(c.getAttribute("cy")) })),
      linien: [...svg.querySelectorAll("line")].map((l) => ({ klasse: l.getAttribute("class") || "", rolle: l.dataset.rolle, x: Number(l.getAttribute("x1")), mu: l.dataset.mu })),
    };
  }, mount);
}
// Maßstab: x aus den Achsenmarken, y aus den Gitterlinien — beide aus je zwei Werten zurückgerechnet.
function welt(s) {
  const m = s.marken, g = s.gitter;
  const a = m[0], b = m[m.length - 1], c = g[0], d = g[g.length - 1];
  const sx = (b.x - a.x) / (b.wert - a.wert), sy = (c.y - d.y) / (d.wert - c.wert);
  return { sx, sy, X: (px) => a.wert + (px - a.x) / sx, Y: (py) => c.wert + (c.y - py) / sy };
}
// Säulen in Weltkoordinaten: links, rechts, Höhe.
function saeulen(s, w, filter) {
  return s.rects.filter(filter).map((r) => ({ ...r, x0: w.X(r.x), x1: w.X(r.x + r.b), hoehe: (r.h) / w.sy, oben: w.Y(r.y) }));
}
function pfadPunkte(p, w) {
  const out = [];
  for (let i = 0; i + 1 < p.z.length; i += 2) out.push([w.X(p.z[i]), w.Y(p.z[i + 1])]);
  return out;
}
function flaecheVieleck(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; s += x1 * y2 - x2 * y1; }
  return Math.abs(s) / 2;
}
async function rolle(page, sel, r) {
  return page.evaluate(([s, x]) => { const e = document.querySelector(`${s} [data-rolle="${x}"]`); return e ? e.textContent : null; }, [sel, r]);
}
async function waehle(page, id, wert) {
  await page.evaluate(([i, w]) => {
    const e = document.getElementById(i);
    if (e.type === "checkbox") e.checked = w; else e.value = String(w);
    e.dispatchEvent(new Event(e.tagName === "SELECT" || e.type === "checkbox" ? "change" : "input"));
  }, [id, wert]);
}
// Eine Bilanzzahl muss den nachgerechneten Wert auf ihre Stellen treffen.
function trifft(textWert, soll, stellen = 4) {
  return textWert !== null && nahe(zahl(textWert), soll, 0.5 * Math.pow(10, -stellen) + 1e-9);
}

// ════════════════ 1. Histogramme großer Ketten ════════════════

async function wachsen(page) {
  for (const p of [0.1, 0.5, 0.8]) for (const n of [10, 35, 60, 100]) {
    await setzeRegler(page, "wa-p", p);
    const nn = await setzeRegler(page, "wa-n", n);
    const wo = `Wachsen n = ${nn}, p = ${p}`;
    const s = await liesSvg(page, "wa-mount"), w = welt(s);
    const sl = saeulen(s, w, (r) => r.k !== undefined);
    pruefe(sl.length === nn + 1, `${wo}: ${sl.length} Säulen statt ${nn + 1}`);
    let falsch = 0, kmax = 0;
    for (let k = 0; k <= nn; k++) if (Bb(nn, p, k) > Bb(nn, p, kmax)) kmax = k;
    for (const r of sl) {
      const k = Number(r.k);
      if (!nahe(r.x0, k - 0.5, 0.01) || !nahe(r.x1, k + 0.5, 0.01) || !nahe(r.hoehe, Bb(nn, p, k), 2e-4)) falsch++;
    }
    pruefe(falsch === 0, `${wo}: ${falsch} Säulen stehen falsch oder haben die falsche Höhe`);
    const aktiv = sl.filter((r) => /aktiv/.test(r.klasse)).map((r) => Number(r.k));
    pruefe(aktiv.length === 1 && aktiv[0] === kmax, `${wo}: grün ist ${aktiv.join(",")}, die höchste Säule ist ${kmax}`);
    const mu = nn * p, sigma = Math.sqrt(nn * p * (1 - p));
    const muL = s.linien.find((l) => /bk-mu/.test(l.klasse));
    pruefe(!!muL && nahe(w.X(muL.x), mu, 0.01), `${wo}: die μ-Linie steht nicht bei ${mu}`);
    const band = s.rects.find((r) => r.rolle === "sigma-band");
    pruefe(!!band && nahe(w.X(band.x), mu - sigma, 0.01) && nahe(w.X(band.x + band.b), mu + sigma, 0.01), `${wo}: das σ-Band reicht nicht von μ − σ bis μ + σ`);
    pruefe(trifft(await rolle(page, "#wa-bilanz", "mu"), mu) && trifft(await rolle(page, "#wa-bilanz", "sigma"), sigma)
      && trifft(await rolle(page, "#wa-bilanz", "hmax"), Bb(nn, p, kmax)) && zahl(await rolle(page, "#wa-bilanz", "kmax")) === kmax
      && trifft(await rolle(page, "#wa-bilanz", "produkt"), sigma * Bb(nn, p, kmax), 3), `${wo}: die Bilanz stimmt nicht`);
    // Die Behauptung des Wissen-Kastens: σ · höchste Säule ≈ 0,4.
    if (sigma > 3) pruefe(nahe(sigma * Bb(nn, p, kmax), 0.4, 0.02), `${wo}: σ · höchste Säule = ${sigma * Bb(nn, p, kmax)} ist nicht etwa 0,4`);
  }
}

// ════════════════ 2. Standardisieren ════════════════

async function standardisieren(page) {
  // Regler lügen nicht: Bei p = 0,1 ist σ ≥ 1 erst ab n = 15 (auf dem Raster von 5).
  await setzeRegler(page, "st-p", 0.1);
  await waehle(page, "st-n", 10);
  pruefe(await page.evaluate(() => Number(document.getElementById("st-n").value)) === 15, "Standardisieren: bei p = 0,1 lässt sich n = 10 einstellen (σ < 1, „Stauchen“ wäre ein Strecken)");
  for (const [n, p, kWunsch] of [[40, 0.5, 23], [100, 0.5, 40], [60, 0.2, 0], [100, 0.9, 100], [15, 0.1, 3]]) {
    await setzeRegler(page, "st-p", p);
    const nn = await setzeRegler(page, "st-n", n);
    const mu = nn * p, s = Math.sqrt(nn * p * (1 - p));
    await waehle(page, "st-k", kWunsch);
    const k = await page.evaluate(() => Number(document.getElementById("st-k").value));
    const kMin = Math.max(0, Math.ceil(mu - 3 * s)), kMax = Math.min(nn, Math.floor(mu + 3 * s));
    pruefe(k === Math.min(kMax, Math.max(kMin, kWunsch)), `Standardisieren n = ${nn}, p = ${p}: die beobachtete Säule steht auf ${k}, erlaubt ist ${kMin} bis ${kMax}`);
    let summeB = 0;
    for (let i = 0; i <= nn; i++) summeB += Bb(nn, p, i);
    for (const tp of [0, 30, 100, 150, 200, 250, 300, 360, 400]) {
      const T = (await setzeRegler(page, "st-t", tp)) / 100;
      const wo = `Standardisieren n = ${nn}, p = ${p}, k = ${k}, Fortschritt ${Math.round(T * 100)}`;
      const t1 = Math.min(1, T), t2 = Math.min(1, Math.max(0, T - 1)), t3 = Math.min(1, Math.max(0, T - 3));
      const shift = t1 * mu, fx = 1 + t2 * (1 / s - 1), fy = 1 + t3 * (s - 1);
      const s2 = await liesSvg(page, "st-mount"), w = welt(s2);
      const sl = saeulen(s2, w, (r) => r.k !== undefined && /bk-saeule/.test(r.klasse));
      let falsch = 0, flaeche = 0;
      for (const r of sl) {
        const i = Number(r.k), m = (i - shift) * fx;
        flaeche += (r.x1 - r.x0) * r.hoehe;
        if (!nahe(r.x0, m - fx / 2, 2e-3) || !nahe(r.x1, m + fx / 2, 2e-3) || !nahe(r.hoehe, Bb(nn, p, i) * fy, 2e-4)) falsch++;
      }
      pruefe(sl.length > 0 && falsch === 0, `${wo}: ${falsch} von ${sl.length} Säulen sind nicht an ihrem Ort, nicht so breit oder nicht so hoch, wie der Schritt verlangt`);
      // Alle Säulen, die im Bild liegen müssten, sind da.
      const fehlen = [];
      for (let i = 0; i <= nn; i++) {
        const m = (i - shift) * fx;
        const imBild = m - fx / 2 >= w.X(s2.marken[0].x) - 1 && m + fx / 2 <= w.X(s2.marken[s2.marken.length - 1].x) + 1;
        if (Math.abs(i - mu) <= 4 * s && imBild && !sl.some((r) => Number(r.k) === i)) fehlen.push(i);
      }
      pruefe(fehlen.length === 0, `${wo}: die Säulen ${fehlen.slice(0, 5).join(", ")} fehlen`);
      // Gemessene Gesamtfläche = Breite · Höhe · Summe der Wahrscheinlichkeiten (bis auf die weggelassenen Ränder).
      pruefe(nahe(flaeche, fx * fy * summeB, 2e-3), `${wo}: die Säulen haben zusammen die Fläche ${flaeche.toFixed(4)}, erwartet ${(fx * fy).toFixed(4)}`);
      // Der Geist zeigt die Lage zu Beginn des laufenden Schritts.
      const phase = T <= 1 ? 1 : T <= 2 ? 2 : T <= 3 ? "lupe" : 3;
      const tPhase = T <= 1 ? T : T <= 2 ? T - 1 : T <= 3 ? T - 2 : T - 3;
      const geister = saeulen(s2, w, (r) => r.geist !== undefined);
      if (phase === "lupe" || tPhase === 0) pruefe(geister.length === 0, `${wo}: hier darf keine Ausgangslage eingezeichnet sein`);
      else {
        const soll = phase === 1 ? (i) => [i - 0.5, i + 0.5, Bb(nn, p, i)] : phase === 2 ? (i) => [i - mu - 0.5, i - mu + 0.5, Bb(nn, p, i)] : (i) => [(i - mu - 0.5) / s, (i - mu + 0.5) / s, Bb(nn, p, i)];
        const schief = geister.filter((g) => { const [a, b, h] = soll(Number(g.geist)); return !nahe(g.x0, a, 2e-3) || !nahe(g.x1, b, 2e-3) || !nahe(g.hoehe, h, 2e-4); });
        pruefe(geister.length > 0 && schief.length === 0, `${wo}: die gestrichelte Ausgangslage stimmt nicht (${schief.length} von ${geister.length})`);
      }
      const muL = s2.linien.find((l) => /bk-mu/.test(l.klasse));
      pruefe(!!muL && nahe(w.X(muL.x), (mu - shift) * fx, 2e-3), `${wo}: die μ-Linie steht nicht bei ${((mu - shift) * fx).toFixed(3)}`);
      const band = s2.rects.find((r) => r.rolle === "sigma-band");
      pruefe(!!band && nahe(w.X(band.x + band.b) - w.X(band.x), 2 * s * fx, 3e-3), `${wo}: das σ-Band ist nicht 2σ · ${fx.toFixed(3)} breit`);
      const B = Bb(nn, p, k);
      pruefe(trifft(await rolle(page, "#st-bilanz", "mitte"), (k - shift) * fx) && trifft(await rolle(page, "#st-bilanz", "breite"), fx)
        && trifft(await rolle(page, "#st-bilanz", "hoehe"), B * fy) && trifft(await rolle(page, "#st-bilanz", "flaeche"), fx * B * fy)
        && trifft(await rolle(page, "#st-bilanz", "gesamt"), fx * fy * summeB) && trifft(await rolle(page, "#st-bilanz", "mu-ort"), (mu - shift) * fx)
        && trifft(await rolle(page, "#st-bilanz", "band-breite"), 2 * s * fx), `${wo}: die Bilanz stimmt nicht`);
      // Die Schrittleiste zeigt, wo man ist.
      const leiste = await page.evaluate(() => [...document.querySelectorAll("#st-schritte li")].map((li) => li.className));
      const aktivIdx = leiste.indexOf("aktiv"), sollIdx = { 1: 0, 2: 1, lupe: 2, 3: 3 }[phase];
      pruefe(T >= 4 ? leiste.every((c) => c === "fertig") : aktivIdx === sollIdx && leiste.slice(0, sollIdx).every((c) => c === "fertig"), `${wo}: die Schrittleiste zeigt ${leiste.join("/")}`);
    }
  }
}

// ════════════════ 3. Glockenkurve ════════════════

function pruefeKurve(pts, f, wo, was, eps = 2e-3) {
  const schief = pts.filter(([x, y]) => !nahe(y, f(x), eps));
  pruefe(pts.length > 50 && schief.length === 0, `${wo}: ${schief.length} von ${pts.length} Punkten der Kurve liegen nicht auf ${was}`);
}

async function glocke(page) {
  for (const [n, p] of [[20, 0.3], [50, 0.5], [300, 0.1], [500, 0.5], [10, 0.9]]) {
    await setzeRegler(page, "gl-n", n);
    await setzeRegler(page, "gl-p", p);
    const wo = `Glockenkurve n = ${n}, p = ${p}`;
    const mu = n * p, s = Math.sqrt(n * p * (1 - p));
    const s2 = await liesSvg(page, "gl-mount"), w = welt(s2);
    const sl = saeulen(s2, w, (r) => r.k !== undefined);
    const schief = sl.filter((r) => { const k = Number(r.k), z = (k - mu) / s; return !nahe(r.x0, z - 0.5 / s, 2e-3) || !nahe(r.x1, z + 0.5 / s, 2e-3) || !nahe(r.hoehe, s * Bb(n, p, k), 3e-4); });
    pruefe(sl.length > 0 && schief.length === 0, `${wo}: ${schief.length} standardisierte Säulen stimmen nicht`);
    const kurve = s2.pfade.find((x) => x.rolle === "phi");
    pruefeKurve(pfadPunkte(kurve, w), phi, wo, "φ");
    const wende = s2.punkte.filter((x) => x.rolle === "wende").map((x) => [w.X(x.x), w.Y(x.y)]).sort((a, b) => a[0] - b[0]);
    pruefe(wende.length === 2 && nahe(wende[0][0], -1, 0.01) && nahe(wende[1][0], 1, 0.01) && wende.every(([, y]) => nahe(y, phi(1), 1e-3)), `${wo}: die Wendepunkte liegen nicht bei (±1 | φ(1))`);
    let abw = 0;
    for (let k = 0; k <= n; k++) abw = Math.max(abw, Math.abs(s * Bb(n, p, k) - phi((k - mu) / s)));
    pruefe(trifft(await rolle(page, "#gl-bilanz", "abw"), abw) && trifft(await rolle(page, "#gl-bilanz", "phi0"), phi(0))
      && trifft(await rolle(page, "#gl-bilanz", "flaeche-phi"), Phi(4) - Phi(-4)) && trifft(await rolle(page, "#gl-bilanz", "sigma"), s), `${wo}: die Bilanz stimmt nicht`);
    const glText = await page.evaluate(() => document.getElementById("sec-glockenkurve").innerText);
    pruefe(!/Laplace-Bedingung/.test(glText), `${wo}: Abschnitt 3 nennt die Laplace-Bedingung, die erst Abschnitt 4 begründet`);
  }
}

// ════════════════ 4. Laplace-Bedingung ════════════════

// Größte Abweichung einer standardisierten Säule von φ und höchste standardisierte Säule — mit der eigenen
// Binomialverteilung, einmal je Kette gerechnet (die Kurve rechts braucht alle 491 n je p).
const ABW = new Map();
function abweichung(n, p) {
  const schluessel = `${n}|${p}`;
  if (ABW.has(schluessel)) return ABW.get(schluessel);
  const mu = n * p, s = Math.sqrt(n * p * (1 - p));
  let d = 0, kd = 0, hmax = 0;
  for (let k = 0; k <= n; k++) {
    const h = s * Bb(n, p, k), a = Math.abs(h - phi((k - mu) / s));
    if (a > d) { d = a; kd = k; }
    hmax = Math.max(hmax, h);
  }
  const erg = { d, kd, hmax };
  ABW.set(schluessel, erg);
  return erg;
}
// Die Grenzen ganzzahlig, für p = i/20 — so entscheidet kein Rundungsfehler genau an der Grenze:
//   μ − 3σ ≥ 0  ⇔  n · p ≥ 9 · (1 − p)  ⇔  n · i ≥ 9 · (20 − i)
//   μ + 3σ ≤ n  ⇔  n · (1 − p) ≥ 9 · p  ⇔  n · (20 − i) ≥ 9 · i
//   σ > 3       ⇔  n · p · (1 − p) > 9  ⇔  n · i · (20 − i) > 3600
const platzLinks = (n, i) => n * i >= 9 * (20 - i);
const platzRechts = (n, i) => n * (20 - i) >= 9 * i;
const sigmaUeber3 = (n, i) => n * i * (20 - i) > 3600;
const abLinks = (i) => Math.ceil((9 * (20 - i)) / i);
const abRechts = (i) => Math.ceil((9 * i) / (20 - i));
const abSigma = (i) => Math.floor(3600 / (i * (20 - i))) + 1;
async function laplaceTeil(page) {
  // Der Regler für n geht in Einerschritten (Vorgabe des Projektinhabers: sonst springt die Marke k = 0 zu schnell
  // durch den Streifen), und die Kurve rechts hat einen Punkt für jedes einstellbare n.
  const LA_N = Array.from({ length: 491 }, (_, i) => 10 + i);
  // Die Reglergrenzen: genau die Ketten, über die der Text „für alle Ketten der Regler“ spricht.
  const grenzen = await page.evaluate(() => ["la-n", "la-p"].map((id) => { const e = document.getElementById(id); return [Number(e.min), Number(e.max), Number(e.step)]; }));
  pruefe(JSON.stringify(grenzen) === "[[10,500,1],[0.05,0.95,0.05]]", `Laplace: die Regler reichen anders als die nachgerechneten Ketten — ${JSON.stringify(grenzen)}`);
  // Die Behauptungen des Abschnitts, für alle Reglerwerte nachgerechnet:
  //   σ > 3 ⇒ μ − 3σ ≥ 0 und μ + 3σ ≤ n;  Platz ⇔ σ ≥ 3 · max(p; 1 − p);  σ > 3 ⇒ Abweichung < 0,03;
  //   und die Tabelle „Ab welchem n“: σ > 3 verlangt in jeder Zeile mehr als der Platz.
  let platzFehler = 0, aequiFehler = 0, schwelleFehler = 0, dMax = 0, hMax = 0;
  for (let i = 1; i <= 19; i++) {
    const p = i / 20;
    for (const n of LA_N) {
      const s = Math.sqrt(n * p * (1 - p));
      const platz = platzLinks(n, i) && platzRechts(n, i);
      if (sigmaUeber3(n, i) && !platz) platzFehler++;
      if (Math.abs(s - 3 * Math.max(p, 1 - p)) > 1e-9 && platz !== s > 3 * Math.max(p, 1 - p)) aequiFehler++;
      const { d, hmax } = abweichung(n, p);
      dMax = Math.max(dMax, d);
      hMax = Math.max(hMax, hmax);
      if (sigmaUeber3(n, i) && d >= 0.03) schwelleFehler++;
    }
    pruefe(abSigma(i) > Math.max(abLinks(i), abRechts(i)), `Laplace: bei p = ${p} verlangt σ > 3 nicht mehr als der Platz`);
  }
  pruefe(platzFehler === 0, `Laplace: bei ${platzFehler} Ketten mit σ > 3 passt μ ± 3σ nicht zwischen 0 und n`);
  pruefe(aequiFehler === 0, `Laplace: bei ${aequiFehler} Ketten stimmt „Platz ⇔ σ ≥ 3 · max(p; 1 − p)“ nicht`);
  pruefe(schwelleFehler === 0, `Laplace: bei ${schwelleFehler} Ketten mit σ > 3 ist die Abweichung nicht unter 0,03`);
  pruefe(0.03 / phi(0) < 0.08, "Laplace: 0,03 ist nicht unter 8 % von φ(0)");
  pruefe(hMax < 0.5, `Laplace: der linke Rahmen ist zu klein (Säulen bis ${hMax.toFixed(4)})`);

  // Je p: die Schwellen in der Bilanz, ganzzahlig nachgerechnet.
  for (let i = 1; i <= 19; i++) {
    await setzeRegler(page, "la-p", i / 20);
    const platz = Number(await rolle(page, "#la-bilanz", "n-platz")), sig = Number(await rolle(page, "#la-bilanz", "n-sigma"));
    pruefe(platz === Math.max(abLinks(i), abRechts(i)) && sig === abSigma(i), `Laplace p = ${i / 20}: die Bilanz nennt Platz ab n = ${platz} und σ > 3 ab n = ${sig}, nachgerechnet ${Math.max(abLinks(i), abRechts(i))} und ${abSigma(i)}`);
  }

  // Grenzfälle: Bei (81; 0,1), (36; 0,2), (21; 0,3), (171; 0,05) ist μ − 3σ genau 0, bei (81; 0,9) μ + 3σ genau n; ein
  // n weniger fehlt Platz. Bei (100; 0,1) und (36; 0,5) ist σ genau 3 — die Laplace-Bedingung σ > 3 gerade nicht erfüllt.
  for (const [n, p] of [[50, 0.1], [10, 0.05], [500, 0.05], [20, 0.5], [200, 0.1], [10, 0.95], [500, 0.5], [100, 0.1], [101, 0.1], [60, 0.85], [80, 0.1], [80, 0.9],
    [81, 0.1], [81, 0.9], [36, 0.2], [35, 0.2], [21, 0.3], [171, 0.05], [170, 0.05], [36, 0.5], [37, 0.5]]) {
    await setzeRegler(page, "la-n", n);
    await setzeRegler(page, "la-p", p);
    const wo = `Laplace n = ${n}, p = ${p}`;
    const mu = n * p, s = Math.sqrt(n * p * (1 - p)), i20 = Math.round(p * 20);
    const z0 = -mu / s, zn = (n - mu) / s, links = mu - 3 * s, rechts = mu + 3 * s;
    const okL = platzLinks(n, i20), okR = platzRechts(n, i20), ueber3 = sigmaUeber3(n, i20);
    // Links: das standardisierte Histogramm, φ, der Bereich −3 … 3 und die Enden.
    const sv = await liesSvg(page, "la-mount"), w = welt(sv);
    const sl = saeulen(sv, w, (r) => r.k !== undefined);
    const schief = sl.filter((r) => { const k = Number(r.k), z = (k - mu) / s; return !nahe(r.x0, z - 0.5 / s, 2e-3) || !nahe(r.x1, z + 0.5 / s, 2e-3) || !nahe(r.hoehe, s * Bb(n, p, k), 3e-4); });
    pruefe(sl.length > 0 && schief.length === 0, `${wo}: ${schief.length} standardisierte Säulen stimmen nicht`);
    const imRahmen = [];
    for (let k = 0; k <= n; k++) { const z = (k - mu) / s; if (z - 0.5 / s >= -4.5 - 1e-9 && z + 0.5 / s <= 4.5 + 1e-9) imRahmen.push(k); }
    pruefe(sl.length === imRahmen.length, `${wo}: ${sl.length} Säulen gezeichnet, ${imRahmen.length} liegen im Rahmen`);
    pruefeKurve(pfadPunkte(sv.pfade.find((x) => x.rolle === "phi"), w), phi, wo, "φ");
    const band = saeulen(sv, w, (r) => r.rolle === "band");
    pruefe(band.length === 1 && nahe(band[0].x0, -3, 2e-3) && nahe(band[0].x1, 3, 2e-3), `${wo}: der Bereich −3 … 3 ist falsch eingezeichnet`);
    const enden = await page.evaluate(() => [...document.querySelectorAll('#la-mount [data-rolle="ende"]')].map((l) => ({ k: Number(l.dataset.k), x: Number(l.getAttribute("x1")), klasse: l.getAttribute("class") })));
    const aussen = await page.evaluate(() => [...document.querySelectorAll('#la-mount [data-rolle="ende-aussen"]')].map((t) => ({ k: Number(t.dataset.k), text: t.textContent, klasse: t.getAttribute("class") })));
    for (const [k, z, ok] of [[0, z0, okL], [n, zn, okR]]) {
      const im = Math.abs(z) <= 4.5;
      const l = enden.find((e) => e.k === k), a = aussen.find((e) => e.k === k);
      if (im) pruefe(!!l && nahe(w.X(l.x), z, 2e-3) && l.klasse.includes(ok ? "ok" : "eng"), `${wo}: die Marke k = ${k} steht nicht bei z = ${z.toFixed(3)} oder ist falsch gefärbt`);
      else pruefe(!!a && a.text.includes(de(z, 2)) && a.klasse.includes(ok ? "ok" : "eng"), `${wo}: der Hinweis auf k = ${k} außerhalb (z ≈ ${de(z, 2)}) fehlt oder stimmt nicht — „${a && a.text}“`);
    }
    // Rechts: größte Abweichung für jedes n des Reglers, über σ aufgetragen.
    const q = await liesSvg(page, "la-abw"), wq = welt(q);
    // Der Rahmen rechts fasst die ganze Kurve: Die oberste Gitterlinie liegt über der größten Abweichung (bei n = 10
    // bis 19 und p = 0,05 oder 0,95 sind es 0,122).
    pruefe(Math.max(...q.gitter.map((g) => g.wert)) >= dMax, `${wo}: die Abweichung reicht bis ${dMax.toFixed(4)}, der Rahmen nur bis ${Math.max(...q.gitter.map((g) => g.wert))}`);
    const pts = pfadPunkte(q.pfade.find((x) => x.rolle === "abw-kurve"), wq);
    const falsch = pts.filter(([x, y], i) => { const m = LA_N[i]; return !nahe(x, Math.sqrt(m * p * (1 - p)), 0.01) || !nahe(y, abweichung(m, p).d, 3e-4); });
    pruefe(pts.length === LA_N.length && falsch.length === 0, `${wo}: ${falsch.length} von ${pts.length} Punkten der Abweichungskurve stimmen nicht`);
    const jetzt = q.punkte.find((x) => x.rolle === "jetzt"), dJ = abweichung(n, p);
    pruefe(!!jetzt && nahe(wq.X(jetzt.x), s, 0.01) && nahe(wq.Y(jetzt.y), dJ.d, 3e-4), `${wo}: der Punkt für das eingestellte n steht falsch`);
    const s3 = q.linien.find((x) => x.rolle === "sigma-3");
    pruefe(!!s3 && nahe(wq.X(s3.x), 3, 0.01), `${wo}: die Linie σ = 3 steht falsch`);
    const schwelle = await page.evaluate(() => { const l = document.querySelector('#la-abw [data-rolle="schwelle"]'); return l && Number(l.getAttribute("y1")); });
    pruefe(schwelle !== null && nahe(wq.Y(schwelle), 0.03, 3e-4), `${wo}: die Linie 0,03 steht falsch`);
    // Bilanz und Text.
    const B_ = (r) => rolle(page, "#la-bilanz", r);
    const soll = { mu, sigma: s, z0, zn, links, rechts, noetig: 3 * Math.max(p, 1 - p), breite: 1 / s, abw: dJ.d };
    for (const [r, v] of Object.entries(soll)) pruefe(trifft(await B_(r), v), `${wo}: in der Bilanz ist ${r} = ${await B_(r)}, nachgerechnet ${v.toFixed(5)}`);
    pruefe(Number(await B_("kabw")) === dJ.kd, `${wo}: die größte Abweichung liegt bei k = ${dJ.kd}, nicht bei ${await B_("kabw")}`);
    const bil = await page.evaluate(() => document.getElementById("la-bilanz").innerText);
    pruefe((okL ? /≥ 0 ✓/ : /< 0 ✗/).test(bil) && (okR ? new RegExp(`≤ ${n} ✓`) : new RegExp(`> ${n} ✗`)).test(bil), `${wo}: der Platz ist in der Bilanz falsch beurteilt`);
    pruefe(ueber3 ? /σ > 3 ✓/.test(bil) : /nicht erfüllt/.test(bil), `${wo}: die Laplace-Bedingung ist falsch beurteilt (σ = ${s.toFixed(3)})`);
    const t = await text(page, "#la-text");
    const fall = !okL || !okR ? /^Zu wenig Platz (links|rechts)/ : !ueber3 ? /^Platz ist genug/ : /^σ ≈ .* > 3: Beide Enden/;
    pruefe(fall.test(t), `${wo}: der Text beschreibt den falschen Fall — „${t.slice(0, 80)}“`);
    const nPlatz = Math.max(abLinks(i20), abRechts(i20));
    if (!okL || !okR) pruefe(t.includes(!okL ? "links" : "rechts") && t.includes(de(!okL ? z0 : zn, 2)) && t.includes(`also n ≥ ${nPlatz}.`), `${wo}: der Text nennt die falsche Seite, Stelle oder Schwelle (n ≥ ${nPlatz})`);
    if (okL && okR && !ueber3) {
      pruefe(/trotzdem schon klein/.test(t) === (dJ.d < 0.03), `${wo}: der Text beurteilt die Abweichung ${dJ.d.toFixed(4)} falsch`);
      pruefe(t.includes(`erst ab n = ${abSigma(i20)};`), `${wo}: der Text nennt nicht, ab welchem n σ > 3 ist (${abSigma(i20)})`);
    }
  }

  // Erkunden: die Zahlen der fünf Schritte bei p = 0,1, und die Tabelle „Ab welchem n passt die Glocke?“.
  const ek = (await text(page, "#la-erkunden"));
  const s50 = Math.sqrt(50 * 0.1 * 0.9), s81 = Math.sqrt(81 * 0.1 * 0.9), s101 = Math.sqrt(101 * 0.1 * 0.9);
  pruefe(ek.includes(`n = 50 ist μ = ${de(5)} und σ = √${de(50 * 0.1 * 0.9)} ≈ ${de(s50, 2)}`) && ek.includes(`≈ ${de(-5 / s50, 2)} — mitten im Streifen`) && Math.abs(-5 / s50) < 3,
    "Laplace, Erkunden: Schritt 1 (n = 50) rechnet falsch");
  pruefe(nahe(s81, 2.7, 1e-12) && ek.includes(`n = 81 ist μ = ${de(8.1)} und σ = √${de(81 * 0.1 * 0.9)} = ${de(2.7)}`) && ek.includes("μ − 3σ = 8,1 − 8,1 = 0") && platzLinks(81, 2) && !platzLinks(80, 2) && abLinks(2) === 81,
    "Laplace, Erkunden: Schritt 3 (n = 81, genau Platz) rechnet falsch");
  pruefe(ek.includes(`(81 − 8,1) : 2,7 = ${de((81 - 8.1) / 2.7, 2)}`), "Laplace, Erkunden: Schritt 4 (k = n) rechnet falsch");
  pruefe(ek.includes(`erst ab n = ${abSigma(2)} erfüllt (σ = √${de(101 * 0.1 * 0.9)} ≈ ${de(s101, 3)})`) && ek.includes(`Zwischen n = ${abLinks(2)} und n = ${abSigma(2) - 1}`),
    "Laplace, Erkunden: Schritt 5 (σ > 3 ab n = 101) rechnet falsch");
  // Schritt 2: z = (0 − μ) : σ = −√(n · p : (1 − p)) — an allen n nachgerechnet, und es fällt mit n.
  let zFehler = 0;
  for (const n of LA_N) if (!nahe(-(n * 0.1) / Math.sqrt(n * 0.1 * 0.9), -Math.sqrt((n * 0.1) / 0.9), 1e-9) || (n > 10 && -Math.sqrt((n * 0.1) / 0.9) >= -Math.sqrt(((n - 1) * 0.1) / 0.9))) zFehler++;
  pruefe(zFehler === 0 && ek.includes("z = (0 − μ) : σ = −√(n · p : (1 − p))"), "Laplace, Erkunden: Schritt 2 (z = −√(n · p : (1 − p))) stimmt nicht");
  const zeilen = await page.evaluate(() => [...document.querySelectorAll("#la-tabelle tr")].slice(1).map((tr) => [...tr.cells].map((c) => c.textContent.trim())));
  pruefe(zeilen.length >= 4, `Laplace: die Tabelle hat ${zeilen.length} Zeilen`);
  for (const [pt, l, r, sg] of zeilen) {
    const i = Math.round(zahl(pt) * 20);
    pruefe(nahe(zahl(pt) * 20, i, 1e-9) && l === `n = ${abLinks(i)}` && r === `n = ${abRechts(i)}` && sg === `n = ${abSigma(i)}`,
      `Laplace, Tabelle p = ${pt}: ${l} / ${r} / ${sg}, nachgerechnet n = ${abLinks(i)} / n = ${abRechts(i)} / n = ${abSigma(i)}`);
  }
  // Die Zahlen im Text des Abschnitts.
  const tl = await page.evaluate(() => document.getElementById("sec-laplace").innerText);
  pruefe(tl.includes(`φ(3) ≈ ${de(phi(3))}`) && tl.includes(`φ(0) ≈ ${de(phi(0))}`) && phi(3) / phi(0) > 0.01 && phi(3) / phi(0) < 0.0125, "Laplace: φ(3), φ(0) oder „gut 1 %“ stimmen nicht");
  // Die Schwelle im Text ist dieselbe, die oben für alle Reglerwerte nachgerechnet wurde.
  pruefe(tl.includes("bleibt sie bei σ > 3 unter 0,03, also unter 8 % der Glockenhöhe φ(0)"), "Laplace: die Aussage über die Schwelle 0,03 fehlt oder ist verändert");
  const s05 = Math.sqrt(100 * 0.05 * 0.95);
  pruefe(tl.includes(`σ = √${de(100 * 0.05 * 0.95)} ≈ ${de(s05, 2)}`) && tl.includes(`μ − 3σ ≈ 5 − ${de(3 * s05, 2)} = ${de(5 - Number((3 * s05).toFixed(2)), 2)}`) && tl.includes("n = 100 und p = 0,5 ist σ = " + de(Math.sqrt(25))), "Laplace: das Achtung-Beispiel rechnet falsch");
}

// ════════════════ 5a. Lokale Näherung ════════════════

async function lokal(page) {
  for (const [n, p, kWunsch] of [[100, 0.5, 55], [500, 0.1, 40], [30, 0.3, 2], [200, 0.7, 200], [100, 0.5, 500]]) {
    await setzeRegler(page, "lo-n", n);
    await setzeRegler(page, "lo-p", p);
    await waehle(page, "lo-k", kWunsch);
    const k = await page.evaluate(() => Number(document.getElementById("lo-k").value));
    pruefe(k === Math.min(n, kWunsch), `Lokal n = ${n}: k steht auf ${k}, möglich ist höchstens ${n}`);
    const wo = `Lokal n = ${n}, p = ${p}, k = ${k}`;
    const mu = n * p, s = Math.sqrt(n * p * (1 - p)), z = (k - mu) / s, nae = phi(z) / s;
    const s2 = await liesSvg(page, "lo-mount"), w = welt(s2);
    const sl = saeulen(s2, w, (r) => r.k !== undefined);
    const schief = sl.filter((r) => { const i = Number(r.k); return !nahe(r.x0, i - 0.5, 0.01) || !nahe(r.x1, i + 0.5, 0.01) || !nahe(r.hoehe, Bb(n, p, i), 2e-4); });
    pruefe(sl.length > 0 && schief.length === 0, `${wo}: ${schief.length} Säulen stimmen nicht`);
    const gruen = sl.filter((r) => /aktiv/.test(r.klasse)).map((r) => Number(r.k));
    pruefe(gruen.length === 1 && gruen[0] === k, `${wo}: grün ist ${gruen.join(",")} statt ${k}`);
    pruefeKurve(pfadPunkte(s2.pfade.find((x) => x.rolle === "kurve"), w), (x) => phi((x - mu) / s) / s, wo, "(1/σ) · φ((x − μ)/σ)", 3e-4);
    const pk = s2.punkte.find((x) => x.rolle === "naeherung");
    pruefe(!!pk && nahe(w.X(pk.x), k, 0.01) && nahe(w.Y(pk.y), nae, 2e-4), `${wo}: der grüne Punkt liegt nicht bei (k | φ(z) : σ)`);
    pruefe(trifft(await rolle(page, "#lo-bilanz", "z"), z) && trifft(await rolle(page, "#lo-bilanz", "phi"), phi(z))
      && trifft(await rolle(page, "#lo-bilanz", "naeherung"), nae) && trifft(await rolle(page, "#lo-bilanz", "genau"), Bb(n, p, k))
      && trifft(await rolle(page, "#lo-bilanz", "abw"), Math.abs(nae - Bb(n, p, k))), `${wo}: die Bilanz stimmt nicht`);
    // Die Beschriftung von φ nennt dasselbe z wie die Rechnung (vier Stellen).
    const bil = await page.evaluate(() => document.getElementById("lo-bilanz").innerText);
    pruefe(bil.includes(`φ(${de(z)})`), `${wo}: φ ist mit einem anderen z beschriftet, als gerechnet wird`);
  }
}

// ════════════════ 5b. Globale Näherung ════════════════

async function global(page) {
  for (const [n, p, art, a, b, korr] of [[100, 0.5, "le", 45, 55, true], [100, 0.5, "zw", 45, 55, true], [100, 0.5, "zw", 45, 55, false],
    [400, 0.2, "ge", 85, 0, true], [200, 0.3, "zw", 70, 50, true], [500, 0.5, "le", 0, 260, false], [30, 0.5, "ge", 18, 0, true]]) {
    await setzeRegler(page, "gb-n", n);
    await setzeRegler(page, "gb-p", p);
    await waehle(page, "gb-art", art);
    await waehle(page, "gb-korrektur", korr);
    await waehle(page, "gb-a", a);
    await waehle(page, "gb-b", b);
    const [aa, bb] = await page.evaluate(() => [Number(document.getElementById("gb-a").value), Number(document.getElementById("gb-b").value)]);
    if (art === "zw") pruefe(bb >= aa, `Global: bei „von a bis b“ steht b = ${bb} unter a = ${aa}`);
    const wo = `Global n = ${n}, p = ${p}, ${art}, a = ${aa}, b = ${bb}, ${korr ? "mit" : "ohne"} Korrektur`;
    const mu = n * p, s = Math.sqrt(n * p * (1 - p)), h = korr ? 0.5 : 0;
    const lo = art === "le" ? 0 : aa, hi = art === "ge" ? n : bb;
    const za = art === "le" ? -Infinity : (aa - h - mu) / s, zb = art === "ge" ? Infinity : (bb + h - mu) / s;
    const nae = Phi(zb) - Phi(za);
    let genau = 0;
    for (let i = lo; i <= hi; i++) genau += Bb(n, p, i);
    const s2 = await liesSvg(page, "gb-mount"), w = welt(s2);
    const sl = saeulen(s2, w, (r) => r.k !== undefined);
    const schief = sl.filter((r) => { const i = Number(r.k), z = (i - mu) / s; return !nahe(r.x0, z - 0.5 / s, 2e-3) || !nahe(r.x1, z + 0.5 / s, 2e-3) || !nahe(r.hoehe, s * Bb(n, p, i), 3e-4); });
    pruefe(sl.length > 0 && schief.length === 0, `${wo}: ${schief.length} standardisierte Säulen stimmen nicht`);
    const falschGruen = sl.filter((r) => /aktiv/.test(r.klasse) !== (Number(r.k) >= lo && Number(r.k) <= hi));
    pruefe(falschGruen.length === 0, `${wo}: ${falschGruen.length} Säulen sind falsch eingefärbt`);
    // Die grüne Fläche: im Bild von max(za, −4,5) bis min(zb, 4,5).
    const fl = s2.pfade.find((x) => x.rolle === "flaeche");
    const xa = Math.max(za, -4.5), xb = Math.min(zb, 4.5);
    pruefe(!!fl && (korr ? !/ohne/.test(fl.klasse) : /ohne/.test(fl.klasse)), `${wo}: die Fläche ist nicht als ${korr ? "mit" : "ohne"} Korrektur gekennzeichnet`);
    if (fl) {
      const pts = pfadPunkte(fl, w);
      const xs = pts.map((q) => q[0]);
      pruefe(nahe(Math.min(...xs), xa, 3e-3) && nahe(Math.max(...xs), xb, 3e-3), `${wo}: die Fläche reicht von ${Math.min(...xs).toFixed(3)} bis ${Math.max(...xs).toFixed(3)} statt von ${xa.toFixed(3)} bis ${xb.toFixed(3)}`);
      pruefe(nahe(flaecheVieleck(pts), Phi(xb) - Phi(xa), 2e-3), `${wo}: die grüne Fläche misst ${flaecheVieleck(pts).toFixed(4)}, Φ ergibt ${(Phi(xb) - Phi(xa)).toFixed(4)}`);
    }
    for (const [r, z] of [["grenze-a", za], ["grenze-b", zb]]) {
      const l = s2.linien.find((x) => x.rolle === r);
      if (Number.isFinite(z) && Math.abs(z) <= 4.5) pruefe(!!l && nahe(w.X(l.x), z, 3e-3), `${wo}: die Grenze ${r} steht nicht bei z = ${z.toFixed(3)}`);
      else pruefe(!l, `${wo}: eine Grenze ${r} ist eingezeichnet, obwohl es keine gibt`);
    }
    // Rechts: Φ als Kurve, die Punkte auf ihr.
    const q = await liesSvg(page, "gb-phi"), wq = welt(q);
    pruefeKurve(pfadPunkte(q.pfade.find((x) => x.rolle === "Phi"), wq), Phi, wo, "Φ", 3e-3);
    for (const [r, z] of [["Phi-b", zb], ["Phi-a", za]]) {
      const pt = q.punkte.find((x) => x.rolle === r);
      if (Number.isFinite(z) && Math.abs(z) <= 4) pruefe(!!pt && nahe(wq.X(pt.x), z, 0.01) && nahe(wq.Y(pt.y), Phi(z), 3e-3), `${wo}: der Punkt ${r} liegt nicht bei (z | Φ(z))`);
    }
    pruefe(trifft(await rolle(page, "#gb-bilanz", "naeherung"), nae) && trifft(await rolle(page, "#gb-bilanz", "genau"), genau)
      && trifft(await rolle(page, "#gb-bilanz", "andere"), Phi(art === "ge" ? Infinity : (bb + (korr ? 0 : 0.5) - mu) / s) - Phi(art === "le" ? -Infinity : (aa - (korr ? 0 : 0.5) - mu) / s)),
      `${wo}: die Bilanz stimmt nicht`);
    if (Number.isFinite(zb)) pruefe(trifft(await rolle(page, "#gb-bilanz", "zb"), zb), `${wo}: z_b ist falsch`);
    if (Number.isFinite(za)) pruefe(trifft(await rolle(page, "#gb-bilanz", "za"), za), `${wo}: z_a ist falsch`);
    // Die Behauptung der Seite: Mit Korrektur ist die Näherung besser — bei σ > 3 und einem Ereignis mit Rand.
    if (korr && s > 3) pruefe(Math.abs(nae - genau) < 0.005, `${wo}: die Näherung weicht um ${Math.abs(nae - genau).toFixed(4)} ab`);
  }
}

// ════════════════ 6. Anwendung Schritt für Schritt ════════════════

// Die drei Aufgaben, unabhängig von der Seite notiert; der Aufgabentext muss genau diese Zahlen nennen.
const ANW = {
  shop: { n: 625, p: 0.2, lo: 120, hi: 140, art: "zw", text: [/20 % der Besucher/, /625 Besucher/, /zwischen 120 und 140/], ereignis: "P(120 ≤ X ≤ 140)" },
  wuerfel: { n: 180, p: 1 / 6, lo: 0, hi: 35, art: "le", text: [/180-mal/, /höchstens 35 Sechsen/], ereignis: "P(X ≤ 35)" },
  umfrage: { n: 400, p: 0.5, lo: 215, hi: 400, art: "ge", text: [/Hälfte/, /400 zufällig/, /mindestens 215/], ereignis: "P(X ≥ 215)" },
};
// Φ wie aus der Tabelle: vier Stellen, und für z < 0 über Φ(−z) = 1 − Φ(z) aus dem Tabellenwert von −z.
const tab4 = (z) => Math.round(Phi(z) * 1e4) / 1e4;
const tabelle4 = (z) => (z < 0 ? Math.round((1 - tab4(-z)) * 1e4) / 1e4 : tab4(z));
const AN_LEISTE = ["Aufgabe", "μ, σ", "Verschieben", "Stauchen", "Lupe", "Strecken", "Weg 1", "Weg 2", "Vergleich"];

async function anwendung(page) {
  const leiste = await page.evaluate(() => [...document.querySelectorAll("#an-schritte li")].map((li) => li.textContent.trim()));
  pruefe(leiste.length === 9 && AN_LEISTE.every((w, j) => leiste[j] && leiste[j].startsWith(w)), `Anwendung: die Schrittleiste lautet ${leiste.join(" / ")}`);
  const grenzen = await page.evaluate(() => { const e = document.getElementById("an-t"); return [Number(e.min), Number(e.max), Number(e.step)]; });
  pruefe(JSON.stringify(grenzen) === "[0,900,5]", `Anwendung: der Regler „Schritt“ reicht ${JSON.stringify(grenzen)}`);
  for (const [name, A] of Object.entries(ANW)) {
    await waehle(page, "an-aufgabe", name);
    const { n, p, lo, hi, art } = A;
    const mu = n * p, s = Math.sqrt(n * p * (1 - p));
    const aufg = await text(page, "#an-aufgabentext");
    pruefe(A.text.every((re) => re.test(aufg)), `Anwendung ${name}: der Aufgabentext nennt andere Zahlen — „${aufg}“`);
    const ereignis = [];
    for (let k = lo; k <= hi; k++) ereignis.push(k);
    let genau = 0;
    for (const k of ereignis) genau += Bb(n, p, k);
    const za = art === "le" ? -Infinity : (lo - 0.5 - mu) / s, zb = art === "ge" ? Infinity : (hi + 0.5 - mu) / s;
    // Die Zahlen sind so gewählt, dass Tabelle und Rechner übereinstimmen: z mit höchstens zwei Stellen.
    for (const z of [za, zb]) if (Number.isFinite(z)) pruefe(nahe(z * 100, Math.round(z * 100), 1e-9), `Anwendung ${name}: z = ${z} hat mehr als zwei Nachkommastellen`);
    pruefe(s > 3, `Anwendung ${name}: σ = ${s} — die Laplace-Bedingung ist nicht erfüllt`);
    const phiA = Number.isFinite(za) ? tabelle4(za) : 0, phiB = Number.isFinite(zb) ? tabelle4(zb) : 1;
    const nae = Math.round((phiB - phiA) * 1e4) / 1e4;
    pruefe(nahe(nae, Phi(zb) - Phi(za), 1e-4) && Math.abs(nae - genau) < 0.005, `Anwendung ${name}: Näherung ${nae}, genau ${genau.toFixed(5)} — zu weit auseinander`);
    const kVon = Math.max(0, Math.floor(mu - 6 * s)), kBis = Math.min(n, Math.ceil(mu + 6 * s));
    for (const v of [0, 50, 100, 150, 200, 230, 250, 290, 300, 330, 350, 380, 400, 420, 450, 480, 500, 530, 550, 590, 600, 615, 650, 695, 700, 740, 750, 795, 800, 850, 900]) {
      const T = (await setzeRegler(page, "an-t", v)) / 100;
      const i = T >= 9 ? 8 : Math.floor(T + 1e-9), t = T >= 9 ? 1 : T - i;
      const wo = `Anwendung ${name}, Schritt ${i + 1} (${Math.round(t * 100)} %)`;
      const shift = i > 2 ? mu : i === 2 ? t * mu : 0;
      const fx = i > 3 ? 1 / s : i === 3 ? 1 + t * (1 / s - 1) : 1;
      const fy = i > 5 ? s : i === 5 ? 1 + t * (s - 1) : 1;
      const sv = await liesSvg(page, "an-mount"), w = welt(sv);
      const xLinks = w.X(sv.marken[0].x), xRechts = w.X(sv.marken[sv.marken.length - 1].x);
      // Die Achsenmarken stehen auf 0,01 Bildpunkte gerundet. Im weiten Ausschnitt der ersten Schritte (über 200
      // Einheiten) sind das bis zu 0,002 Einheiten — die Lage wird deshalb auf 0,04 Bildpunkte genau verlangt.
      const tx = Math.max(2e-3, 0.04 / w.sx);
      // Die Säulen: an ihrem Ort, so breit und so hoch, wie der Schritt verlangt; richtig eingefärbt.
      const sl = saeulen(sv, w, (r) => r.k !== undefined && /bk-saeule/.test(r.klasse));
      const anzahl = i === 6 ? Math.round(t * ereignis.length) : 0;
      let falsch = 0, farbe = 0, flaecheEreignis = 0, beispiel = "";
      for (const r of sl) {
        const k = Number(r.k), m = (k - shift) * fx;
        if (!nahe(r.x0, m - fx / 2, tx) || !nahe(r.x1, m + fx / 2, tx) || !nahe(r.hoehe, Bb(n, p, k) * fy, 3e-4)) {
          if (!falsch++) beispiel = ` — etwa k = ${k}: ${r.x0.toFixed(3)} … ${r.x1.toFixed(3)}, Höhe ${r.hoehe.toFixed(5)}; verlangt ${(m - fx / 2).toFixed(3)} … ${(m + fx / 2).toFixed(3)}, Höhe ${(Bb(n, p, k) * fy).toFixed(5)}`;
        }
        const drin = k >= lo && k <= hi;
        if (drin) flaecheEreignis += (r.x1 - r.x0) * r.hoehe;
        const sollSumm = i === 6 && drin && k - lo < anzahl;
        if (/aktiv/.test(r.klasse) !== drin || /summiert/.test(r.klasse) !== sollSumm || /blass/.test(r.klasse) !== (i >= 7)) farbe++;
      }
      pruefe(sl.length > 0 && falsch === 0, `${wo}: ${falsch} von ${sl.length} Säulen sind nicht an ihrem Ort, nicht so breit oder nicht so hoch, wie der Schritt verlangt${beispiel}`);
      pruefe(farbe === 0, `${wo}: ${farbe} Säulen sind falsch eingefärbt (grün = Ereignis${i === 6 ? `, kräftig = die ersten ${anzahl} addierten` : ""}${i >= 7 ? ", blass ab Weg 2" : ""})`);
      const fehlen = [];
      for (let k = kVon; k <= kBis; k++) {
        const m = (k - shift) * fx;
        if (Math.abs(k - mu) <= 4 * s && m - fx / 2 >= xLinks && m + fx / 2 <= xRechts && !sl.some((r) => Number(r.k) === k)) fehlen.push(k);
      }
      pruefe(fehlen.length === 0, `${wo}: die Säulen ${fehlen.slice(0, 5).join(", ")} fehlen`);
      const sollFlaeche = fx * fy * genau;
      pruefe(nahe(flaecheEreignis, sollFlaeche, 2e-3), `${wo}: die grünen Säulen haben zusammen die Fläche ${flaecheEreignis.toFixed(4)}, erwartet ${sollFlaeche.toFixed(4)}`);
      // Die Ausgangslage des laufenden Schritts, gestrichelt — nur in den drei Bewegungen.
      const geister = saeulen(sv, w, (r) => r.geist !== undefined);
      const geist = t > 0 && i === 2 ? (k) => [k - 0.5, k + 0.5] : t > 0 && i === 3 ? (k) => [k - mu - 0.5, k - mu + 0.5] : t > 0 && i === 5 ? (k) => [(k - mu - 0.5) / s, (k - mu + 0.5) / s] : null;
      if (!geist) pruefe(geister.length === 0, `${wo}: hier darf keine Ausgangslage eingezeichnet sein`);
      else {
        const schief = geister.filter((g) => { const [a, b] = geist(Number(g.geist)); return !nahe(g.x0, a, tx) || !nahe(g.x1, b, tx) || !nahe(g.hoehe, Bb(n, p, Number(g.geist)), 3e-4); });
        pruefe(geister.length > 0 && schief.length === 0, `${wo}: die gestrichelte Ausgangslage stimmt nicht (${schief.length} von ${geister.length})`);
      }
      // Nach der Lupe ist der Ausschnitt −4,5 … 4,5 (Achsenmarken −4 bis 4).
      if (i >= 5) pruefe(nahe(xLinks, -4, 1e-6) && nahe(xRechts, 4, 1e-6), `${wo}: der Ausschnitt reicht von ${xLinks} bis ${xRechts}`);
      // Glocke ab Schritt 6, μ-Linie bis Schritt 4, Grenzen ab Weg 1, Fläche ab Weg 2.
      const glocke = sv.pfade.find((x) => x.rolle === "phi");
      pruefe(!!glocke === (i >= 5), `${wo}: die Glocke ist ${glocke ? "" : "nicht "}eingezeichnet`);
      if (glocke) pruefeKurve(pfadPunkte(glocke, w), phi, wo, "φ");
      const muL = sv.linien.find((l) => /bk-mu/.test(l.klasse));
      pruefe(i < 4 ? !!muL && nahe(w.X(muL.x), (mu - shift) * fx, tx) : !muL, `${wo}: die μ-Linie ${i < 4 ? `steht nicht bei ${((mu - shift) * fx).toFixed(3)}` : "ist noch da"}`);
      for (const [r, z] of [["grenze-a", za], ["grenze-b", zb]]) {
        const l = sv.linien.find((x) => x.rolle === r);
        if (i >= 6 && Number.isFinite(z)) pruefe(!!l && nahe(w.X(l.x), z, 3e-3), `${wo}: die Grenze ${r} steht nicht bei z = ${z}`);
        else pruefe(!l, `${wo}: die Grenze ${r} ist eingezeichnet, obwohl es sie ${i < 6 ? "hier noch" : ""} nicht gibt`);
      }
      const von = Math.max(za, -4.5), bis = Math.min(zb, 4.5), zt = i === 7 ? von + t * (bis - von) : bis;
      const fl = sv.pfade.find((x) => x.rolle === "flaeche");
      // Am Anfang von Weg 2 hat die Fläche noch die Breite 0 — dann gibt es nichts zu zeichnen.
      pruefe(!!fl === (i >= 7 && zt - von > 1e-9), `${wo}: die Fläche unter der Glocke ist ${fl ? "" : "nicht "}eingezeichnet`);
      if (fl) {
        const pts = pfadPunkte(fl, w), xs = pts.map((q) => q[0]);
        pruefe(/glocke/.test(fl.klasse), `${wo}: die Fläche unter der Glocke ist nicht als solche gekennzeichnet (blau)`);
        pruefe(nahe(Math.min(...xs), von, 3e-3) && nahe(Math.max(...xs), zt, 3e-3), `${wo}: die Fläche reicht von ${Math.min(...xs).toFixed(3)} bis ${Math.max(...xs).toFixed(3)} statt von ${von.toFixed(3)} bis ${zt.toFixed(3)}`);
        if (zt - von > 0.01) pruefe(nahe(flaecheVieleck(pts), Phi(zt) - Phi(von), 2e-3), `${wo}: die Fläche misst ${flaecheVieleck(pts).toFixed(4)}, Φ ergibt ${(Phi(zt) - Phi(von)).toFixed(4)}`);
      }
      // Die Bilanz.
      const B_ = (r) => rolle(page, "#an-bilanz", r);
      const bil = await text(page, "#an-bilanz");
      pruefe(bil.includes(`Gesucht: ${A.ereignis}`), `${wo}: die Bilanz nennt nicht ${A.ereignis}`);
      if (i >= 1) pruefe(trifft(await B_("mu"), mu) && trifft(await B_("sigma"), s) && /σ > 3 ✓/.test(bil), `${wo}: μ, σ oder die Laplace-Bedingung stimmen nicht`);
      else pruefe(await B_("mu") === null, `${wo}: μ steht schon im ersten Schritt da`);
      if (i >= 2 && i <= 5) {
        if (art !== "le") pruefe(trifft(await B_("rand-a"), (lo - 0.5 - shift) * fx), `${wo}: der linke Rand ist ${await B_("rand-a")}, nachgerechnet ${((lo - 0.5 - shift) * fx).toFixed(4)}`);
        if (art !== "ge") pruefe(trifft(await B_("rand-b"), (hi + 0.5 - shift) * fx), `${wo}: der rechte Rand ist ${await B_("rand-b")}, nachgerechnet ${((hi + 0.5 - shift) * fx).toFixed(4)}`);
        pruefe(trifft(await B_("breite"), fx) && trifft(await B_("ereignis-flaeche"), sollFlaeche), `${wo}: Breite oder Fläche der grünen Säulen stimmen nicht`);
      }
      if (i >= 6) {
        if (i === 6 && anzahl < ereignis.length) {
          let teil = 0;
          for (let j = 0; j < anzahl; j++) teil += Bb(n, p, ereignis[j]);
          pruefe(anzahl === 0 ? /noch keine Säule addiert/.test(bil) : trifft(await B_("teilsumme"), teil) && bil.includes(`(${anzahl} von ${ereignis.length} Säulen)`), `${wo}: die Teilsumme nach ${anzahl} Säulen stimmt nicht`);
        } else pruefe(trifft(await B_("summe"), genau) && bil.includes(`alle ${ereignis.length} Säulen`), `${wo}: die Summe aller ${ereignis.length} Säulen ist ${await B_("summe")}, nachgerechnet ${genau.toFixed(5)}`);
      }
      if (i >= 7) {
        if (Number.isFinite(za)) pruefe(trifft(await B_("za"), za), `${wo}: z_a ist falsch`);
        if (Number.isFinite(zb)) pruefe(trifft(await B_("zb"), zb), `${wo}: z_b ist falsch`);
        if (i === 7 && t < 1) pruefe(trifft(await B_("teilflaeche"), Phi(zt) - Phi(za)), `${wo}: die Teilfläche bis z = ${zt.toFixed(2)} stimmt nicht`);
        else {
          if (Number.isFinite(zb)) pruefe(trifft(await B_("phi-b"), phiB), `${wo}: Φ(z_b) ist ${await B_("phi-b")}, der Tabellenwert ${phiB}`);
          if (art === "zw") pruefe(trifft(await B_("phi-a"), phiA), `${wo}: Φ(z_a) ist ${await B_("phi-a")}, aus der Tabelle ${phiA}`);
          if (art === "ge") pruefe(trifft(await B_("phi-a"), tab4(za)), `${wo}: Φ(z_a) ist ${await B_("phi-a")}, der Tabellenwert ${tab4(za)}`);
          // Ein negatives z steht nicht in der Tabelle: Der Weg über 1 − Φ(−z) gehört in die Bilanz.
          if (Number.isFinite(za) && za < 0) pruefe(trifft(await B_("phi-tab"), tab4(-za)) && bil.includes(`Φ(${de(za)}) = 1 − Φ(${de(-za)}) ≈ 1 − ${de(tab4(-za))} = ${de(phiA)}`), `${wo}: der Schritt Φ(${de(za)}) = 1 − Φ(${de(-za)}) fehlt oder rechnet falsch`);
          pruefe(trifft(await B_("naeherung"), nae), `${wo}: die Näherung ist ${await B_("naeherung")}, nachgerechnet ${nae}`);
        }
      }
      if (i === 8) {
        const d = Math.abs(genau - nae);
        pruefe(d < 0.00005 ? await B_("abw") === "unter 0,0001" : trifft(await B_("abw"), d), `${wo}: der Unterschied ist ${await B_("abw")}, nachgerechnet ${d.toFixed(5)}`);
        const antwort = await text(page, "#an-text");
        pruefe(antwort.includes(`genau ${de(genau)}`) && antwort.includes(`Glocke ${de(nae)}`) && antwort.includes(`etwa ${de(Math.round(nae * 1000) / 10, 1)} %`), `${wo}: die Antwort nennt andere Zahlen — „${antwort}“`);
      }
      // Schrittleiste und Anzeige.
      const klassen = await page.evaluate(() => [...document.querySelectorAll("#an-schritte li")].map((li) => li.className));
      pruefe(T >= 9 ? klassen.every((c) => c === "fertig") : klassen.every((c, j) => c === (j < i ? "fertig" : j === i ? "aktiv" : "")), `${wo}: die Schrittleiste zeigt ${klassen.join("/")}`);
      pruefe((await text(page, "#an-t-anzeige")).startsWith(`Schritt ${i + 1} von 9`), `${wo}: die Anzeige nennt einen anderen Schritt`);
      const was = await text(page, "#an-text");
      if (i === 2) pruefe(was.includes(`um μ = ${de(mu)} nach links`), `${wo}: der Text nennt nicht die Verschiebung um μ`);
      if (i === 3 || i === 5) pruefe(was.includes(`σ = ${de(s)}`), `${wo}: der Text nennt σ nicht`);
    }
  }
}

// ════════════════ 7. Normalverteilung ════════════════

async function normal(page) {
  for (const [mu, s, art, a, b, regeln] of [[172, 8, "zw", 165, 180, false], [172, 4, "zw", 165, 180, true], [150, 12, "ge", 160, 0, true],
    [190, 6.5, "le", 0, 200, false], [160, 5, "zw", 170, 150, false]]) {
    await setzeRegler(page, "nv-mu", mu);
    await setzeRegler(page, "nv-sigma", s);
    await waehle(page, "nv-art", art);
    await waehle(page, "nv-regeln", regeln);
    await waehle(page, "nv-a", a);
    await waehle(page, "nv-b", b);
    const [aa, bb] = await page.evaluate(() => [Number(document.getElementById("nv-a").value), Number(document.getElementById("nv-b").value)]);
    if (art === "zw") pruefe(bb >= aa, `Normal: bei a ≤ X ≤ b steht b = ${bb} unter a = ${aa}`);
    const wo = `Normal μ = ${mu}, σ = ${s}, ${art}, a = ${aa}, b = ${bb}`;
    const f = (x) => phi((x - mu) / s) / s;
    const za = art === "le" ? -Infinity : (aa - mu) / s, zb = art === "ge" ? Infinity : (bb - mu) / s;
    const P = Phi(zb) - Phi(za);
    const s2 = await liesSvg(page, "nv-mount"), w = welt(s2);
    pruefeKurve(pfadPunkte(s2.pfade.find((x) => x.rolle === "dichte"), w), f, wo, "der Dichte", 2e-4);
    const fl = s2.pfade.find((x) => x.rolle === "flaeche");
    const xa = art === "le" ? 100 : aa, xb = art === "ge" ? 240 : bb;
    if (xb > xa) {
      const pts = pfadPunkte(fl, w);
      pruefe(nahe(flaecheVieleck(pts), Phi((xb - mu) / s) - Phi((xa - mu) / s), 1e-3), `${wo}: die grüne Fläche misst ${flaecheVieleck(pts).toFixed(4)} statt ${P.toFixed(4)}`);
    }
    const wende = s2.punkte.filter((x) => x.rolle === "wende").map((x) => w.X(x.x)).sort((u, v) => u - v);
    pruefe(wende.length === 2 && nahe(wende[0], mu - s, 0.05) && nahe(wende[1], mu + s, 0.05), `${wo}: die Wendepunkte liegen nicht bei μ ± σ`);
    pruefe(trifft(await rolle(page, "#nv-bilanz", "P"), P), `${wo}: P ist falsch`);
    if (Number.isFinite(za)) pruefe(trifft(await rolle(page, "#nv-bilanz", "za"), za), `${wo}: z_a ist falsch`);
    if (Number.isFinite(zb)) pruefe(trifft(await rolle(page, "#nv-bilanz", "zb"), zb), `${wo}: z_b ist falsch`);
    const baender = s2.rects.filter((r) => /^band\d$/.test(r.rolle || ""));
    if (regeln) {
      for (const m of [1, 2, 3]) {
        const r = baender.find((x) => x.rolle === `band${m}`);
        pruefe(!!r && nahe(w.X(r.x), Math.max(100, mu - m * s), 0.05) && nahe(w.X(r.x + r.b), Math.min(240, mu + m * s), 0.05), `${wo}: die ${m}σ-Umgebung ist falsch eingezeichnet`);
        pruefe(trifft(await rolle(page, "#nv-bilanz", `regel${m}`), Phi(m) - Phi(-m)), `${wo}: die σ-Regel für ${m}σ ist falsch`);
      }
    } else pruefe(baender.length === 0, `${wo}: σ-Umgebungen sind eingezeichnet, obwohl sie abgeschaltet sind`);
  }
}

// ════════════════ 8. Rückwärts ════════════════

async function umkehr(page) {
  // γ auf beiden Seiten von 0,5: Bei γ = 0,5 sind γ und 1 − γ gleich, und eine Verwechslung fiele nicht auf.
  pruefe(await page.evaluate(() => Number(document.getElementById("uk-gamma").min)) <= 0.05, "Rückwärts: γ = 0,05 (das Einstiegsbeispiel) lässt sich nicht einstellen");
  for (const [mu, s, art, g] of [[500, 5, "links", 0.05], [500, 5, "links", 0.95], [480, 10, "rechts", 0.1], [480, 10, "rechts", 0.9], [520, 2, "symm", 0.95], [500, 7.5, "symm", 0.2], [490, 3, "rechts", 0.5]]) {
    await setzeRegler(page, "uk-mu", mu);
    await setzeRegler(page, "uk-sigma", s);
    await waehle(page, "uk-art", art);
    const gg = await setzeRegler(page, "uk-gamma", g);
    const wo = `Rückwärts μ = ${mu}, σ = ${s}, ${art}, γ = ${gg}`;
    const f = (x) => phi((x - mu) / s) / s;
    const s2 = await liesSvg(page, "uk-mount"), w = welt(s2);
    pruefeKurve(pfadPunkte(s2.pfade.find((x) => x.rolle === "dichte"), w), f, wo, "der Dichte", 5e-4);
    const fl = pfadPunkte(s2.pfade.find((x) => x.rolle === "flaeche"), w);
    if (art === "symm") {
      const z = PhiInv((1 + gg) / 2), d = z * s;
      const li = s2.linien.find((x) => x.rolle === "c-links"), re = s2.linien.find((x) => x.rolle === "c-rechts");
      pruefe(!!li && !!re && nahe(w.X(li.x), mu - d, 0.02) && nahe(w.X(re.x), mu + d, 0.02), `${wo}: die Grenzen liegen nicht bei μ ± ${d.toFixed(3)}`);
      pruefe(trifft(await rolle(page, "#uk-bilanz", "z"), z, 3) && trifft(await rolle(page, "#uk-bilanz", "d"), d, 2), `${wo}: z oder d sind falsch`);
      pruefe(nahe(flaecheVieleck(fl), gg, 1.5e-3), `${wo}: die grüne Fläche misst ${flaecheVieleck(fl).toFixed(4)} statt ${gg}`);
    } else {
      const z = PhiInv(art === "links" ? gg : 1 - gg), c = mu + z * s;
      const l = s2.linien.find((x) => x.rolle === "c");
      pruefe(!!l && nahe(w.X(l.x), c, 0.02), `${wo}: die Grenze c liegt nicht bei ${c.toFixed(3)}`);
      pruefe(trifft(await rolle(page, "#uk-bilanz", "z"), z, 3) && trifft(await rolle(page, "#uk-bilanz", "c"), c, 2), `${wo}: z oder c sind falsch`);
      pruefe(nahe(flaecheVieleck(fl), gg, 1.5e-3), `${wo}: die grüne Fläche misst ${flaecheVieleck(fl).toFixed(4)} statt ${gg}`);
    }
  }
}

// ════════════════ Kontrollfragen ════════════════

async function quizze(page) {
  const ids = await page.evaluate(() => [...document.querySelectorAll(".quiz[id]")].map((q) => q.id));
  pruefe(ids.length === 10, `Kontrollfragen: ${ids.length} statt 10`);
  const ohne = await page.evaluate(() => [...document.querySelectorAll("main section.card[id]")].filter((s) => s.querySelector(".widget") && !s.querySelector(".quiz")).map((s) => s.id));
  pruefe(ohne.length === 0, `Kontrollfragen: Abschnitte ohne Kontrollfrage — ${ohne.join(", ")}`);
  // Was richtig ist, wird hier nachgerechnet — nicht aus der Seite übernommen.
  const RICHTIG = {
    "quiz-wachsen": (o) => /verdoppelt/.test(o),
    "quiz-standardisieren": (o) => o === "z = " + de((60 - 50) / 5),
    "quiz-glockenkurve": (o) => nahe(zahl(o.replace(/[^\d,]/g, "")), phi(1), 5e-5),
    // n = 400, p = 0,02: σ = 2,8, μ − 3σ < 0 — links fehlt Platz, k = 0 steht bei −μ/σ.
    "quiz-laplace": (o) => Math.sqrt(400 * 0.02 * 0.98) <= 3 && 8 - 3 * 2.8 < 0 && o.startsWith("Links") && o.includes(de(-8 / Math.sqrt(400 * 0.02 * 0.98), 2)),
    "quiz-lokal": (o) => nahe(zahl(o), phi(1) / 10, 5e-5),
    "quiz-global": (o) => o === `Φ(${de((55.5 - 50) / 5)})`,
    // μ = 125, σ = 10, P(120 ≤ X ≤ 140): Ränder 119,5 und 140,5.
    "quiz-anwendung": (o) => o === `z = ${de((119.5 - 125) / 10, 2)} bis z = ${de((140.5 - 125) / 10, 2)}`,
    "quiz-normalverteilung": (o) => nahe(zahl(o.replace(/[^\d,]/g, "")) / 100, Phi(1) - Phi(-1), 6e-4),
    "quiz-umkehr": (o) => nahe(zahl(o.replace(/[^\d,]/g, "")), 500 + PhiInv(0.05) * 5, 0.06),
    // f(3) = 0,2 ist eine Höhe: Wahrscheinlichkeit nur als Fläche über einem Streifen, ein Punkt hat 0.
    "quiz-stetig": (o) => /P\(3 ≤ X ≤ 3 \+ h\) ≈ 0,2 · h/.test(o) && /P\(X = 3\) selbst ist 0/.test(o),
  };
  const stellen = [];
  for (const id of ids) {
    const opts = await page.evaluate((q) => [...document.querySelectorAll(`#${q} .quiz-opt`)].map((b) => b.textContent.trim()), id);
    pruefe(opts.length === 4 && new Set(opts).size === 4, `Kontrollfrage ${id}: keine vier verschiedenen Antworten`);
    let richtige = 0;
    for (let i = 0; i < opts.length; i++) {
      await page.locator(`#${id} .quiz-opt`).nth(i).click();
      const fb = await text(page, `#${id} .quiz-feedback`);
      const ok = fb.startsWith("✓");
      if (ok) { richtige++; stellen.push(i); }
      pruefe(ok === RICHTIG[id](opts[i]), `Kontrollfrage ${id}: „${opts[i]}“ gilt als ${ok ? "richtig" : "falsch"}, nachgerechnet ist es umgekehrt`);
      pruefe(fb.length > 80, `Kontrollfrage ${id}: die Erklärung ist zu knapp — „${fb}“`);
    }
    pruefe(richtige === 1, `Kontrollfrage ${id}: ${richtige} richtige Antworten`);
  }
  pruefe(new Set(stellen).size >= 3, `Kontrollfragen: die richtige Antwort steht fast immer an derselben Stelle (${stellen.join(", ")})`);
}

async function selbsteinschaetzung(page) {
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^uplant-(selbsteinschaetzung|lernstand):/.test(k)) localStorage.removeItem(k); });
  await page.reload({ waitUntil: "networkidle" });
  const zeilen = await page.locator("#se-liste .se-zeile").count();
  pruefe(zeilen === 9, `Selbsteinschätzung: ${zeilen} Punkte statt 9 (einer je Abschnitt)`);
  // Die Punkte stehen in der Reihenfolge der Abschnitte; der fünfte führt zu den Näherungsformeln, der sechste zur Anwendung.
  const abschnitte = await page.evaluate(() => [...document.querySelectorAll("#se-liste .se-zeile, .se-liste li")].map((z) => z.dataset.abschnitt).filter(Boolean));
  pruefe(JSON.stringify(abschnitte) === JSON.stringify(["sec-wachsen", "sec-standardisieren", "sec-glockenkurve", "sec-laplace", "sec-global", "sec-anwendung", "sec-normalverteilung", "sec-umkehr", "sec-stetig"]),
    `Selbsteinschätzung: die Punkte gehören zu ${abschnitte.join(", ")}`);
  for (const [nr, soll] of [[4, "#sec-global"], [5, "#sec-anwendung"]]) {
    await page.locator("#se-liste .se-zeile").nth(nr).locator("button").nth(2).click();
    const ziel = await page.evaluate(() => { const a = document.querySelector("#se-auswertung a"); return a && a.getAttribute("href"); });
    pruefe(ziel === soll, `Selbsteinschätzung: der Verweis des ${nr + 1}. Punkts führt nach ${ziel} statt ${soll}`);
    await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (/^uplant-(selbsteinschaetzung|lernstand):/.test(k)) localStorage.removeItem(k); });
    await page.reload({ waitUntil: "networkidle" });
  }
}

// ════════════════ 9. Stetige Zufallsgrößen (nur Leistungskurs) ════════════════

// Die Dichte wird aus ihrer Formel in der Bilanz gelesen und hier selbst integriert (Simpson), nicht über die
// Stammfunktionen der Seite.
function dichteAusText(t) {
  if (/f\(x\) = 1 : 10 auf/.test(t)) return () => 0.1;
  if (/f\(x\) = x : 50 auf/.test(t)) return (x) => x / 50;
  if (/f\(x\) = 3x\(10 − x\) : 500 auf/.test(t)) return (x) => (3 * x * (10 - x)) / 500;
  return null;
}
function simpson(g, a, b, n = 400) {
  if (b <= a) return 0;
  const h = (b - a) / n;
  let s = g(a) + g(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h);
  return (s * h) / 3;
}
// Punkte aus einem Pfad „M x y L x y …“.
const dPunkte = (d) => [...d.matchAll(/[ML]\s*(-?[\d.]+)\s+(-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);

async function stetig(page) {
  for (const art of ["gleich", "dreieck", "parabel"]) for (const x of [0, 0.1, 1.5, 3, 5, 6.4, 9.6, 10]) {
    await page.evaluate(([a, xx]) => {
      const s = document.getElementById("sz-art"); s.value = a; s.dispatchEvent(new Event("change"));
      const r = document.getElementById("sz-x"); r.value = String(xx); r.dispatchEvent(new Event("input"));
    }, [art, x]);
    const wo = `Stetig (${art}, x = ${de(x, 1)})`;
    const d = await page.evaluate(() => {
      const lies = (sel) => {
        const svg = document.querySelector(sel);
        const gy = [...svg.querySelectorAll("[data-wert]")].map((l) => [+l.dataset.wert, +l.getAttribute("y1")]);
        const gx = [...svg.querySelectorAll("[data-wert-x]")].map((l) => [+l.dataset.wertX, +l.getAttribute("x1")]);
        const rolle = (r) => svg.querySelector(`[data-rolle="${r}"]`);
        return { gy, gx, html: svg.outerHTML, pfade: Object.fromEntries([...svg.querySelectorAll("path[data-rolle]")].map((p) => [p.dataset.rolle, p.getAttribute("d")])),
          kreise: Object.fromEntries([...svg.querySelectorAll("circle[data-rolle]")].map((c) => [c.dataset.rolle, [+c.getAttribute("cx"), +c.getAttribute("cy")]])),
          linien: Object.fromEntries([...svg.querySelectorAll("line[data-rolle]")].map((l) => [l.dataset.rolle, [+l.getAttribute("x1"), +l.getAttribute("y1"), +l.getAttribute("x2"), +l.getAttribute("y2")]])),
          mu: (rolle("x") || null) };
      };
      const f = lies("#sz-mount-f svg"), F = lies("#sz-mount-F svg");
      const mu = document.querySelector("#sz-mount-f svg .bk-mu");
      return { f, F, muX: mu ? +mu.getAttribute("x1") : NaN,
        bilanz: document.getElementById("sz-bilanz").innerText.replace(/\s+/g, " "),
        rolle: Object.fromEntries([...document.querySelectorAll("#sz-bilanz [data-rolle]")].map((e) => [e.dataset.rolle, e.textContent])),
        text: document.getElementById("sz-text").textContent };
    });
    const f = dichteAusText(d.bilanz);
    if (!f) { pruefe(false, `${wo}: die Dichte in der Bilanz ist nicht lesbar — „${d.bilanz}“`); continue; }
    pruefe(nahe(simpson(f, 0, 10), 1, 1e-9), `${wo}: die Dichte hat die Gesamtfläche ${simpson(f, 0, 10)}`);
    const Fx = simpson(f, 0, x), mu = simpson((t) => t * f(t), 0, 10);
    // Maßstab je Bild aus zwei Gitterlinien und zwei Achsmarken.
    const skala = (b) => {
      const [[w0, y0], [w1, y1]] = [b.gy[0], b.gy[b.gy.length - 1]], [[u0, x0], [u1, x1]] = [b.gx[0], b.gx[b.gx.length - 1]];
      return { wy: (y) => w0 + ((y - y0) / (y1 - y0)) * (w1 - w0), wx: (xx) => u0 + ((xx - x0) / (x1 - x0)) * (u1 - u0) };
    };
    const so = skala(d.f), su = skala(d.F);
    // Oben: die Kurve ist f, die Fläche von 0 bis x hat den Inhalt F(x) (Gaußsche Trapezformel in Weltkoordinaten).
    const kurve = dPunkte(d.f.pfade.dichte).map(([px, py]) => [so.wx(px), so.wy(py)]);
    pruefe(kurve.every(([u, v]) => nahe(v, f(u), 1e-3)), `${wo}: die Dichtekurve weicht von f ab`);
    if (x > 0) {
      const ecken = dPunkte(d.f.pfade.flaeche).map(([px, py]) => [so.wx(px), so.wy(py)]);
      let A = 0;
      for (let i = 0; i < ecken.length; i++) { const [a1, b1] = ecken[i], [a2, b2] = ecken[(i + 1) % ecken.length]; A += a1 * b2 - a2 * b1; }
      pruefe(nahe(Math.abs(A) / 2, Fx, 2e-3), `${wo}: die grüne Fläche hat den Inhalt ${(Math.abs(A) / 2).toFixed(4)} statt ${Fx.toFixed(4)}`);
    } else pruefe(!d.f.pfade.flaeche, `${wo}: bei x = 0 ist eine Fläche gezeichnet`);
    pruefe(nahe(so.wx(d.muX), mu, 0.01), `${wo}: μ steht bei ${so.wx(d.muX).toFixed(3)} statt ${mu.toFixed(3)}`);
    // Unten: Punkt (x, F(x)), die Kurve ist F, die Tangente hat die Steigung f(x).
    const P = d.F.kreise.Fx;
    pruefe(nahe(su.wx(P[0]), x, 0.01) && nahe(su.wy(P[1]), Fx, 2e-3), `${wo}: der Punkt unten liegt bei (${su.wx(P[0]).toFixed(3)}; ${su.wy(P[1]).toFixed(4)}) statt (${x}; ${Fx.toFixed(4)})`);
    const ganz = dPunkte(d.F.pfade["F-ganz"]).map(([px, py]) => [su.wx(px), su.wy(py)]);
    pruefe(ganz.every(([u, v]) => nahe(v, simpson(f, 0, u, 40), 2e-3)), `${wo}: die Verteilungsfunktion weicht vom Integral ab`);
    const [tx1, ty1, tx2, ty2] = d.F.linien.tangente;
    const steigung = (su.wy(ty2) - su.wy(ty1)) / (su.wx(tx2) - su.wx(tx1));
    const durch = su.wy(ty1) + steigung * (x - su.wx(tx1));
    pruefe(nahe(steigung, f(x), 2e-3) && nahe(durch, Fx, 2e-3), `${wo}: die Tangente hat die Steigung ${steigung.toFixed(4)} statt f(x) = ${f(x).toFixed(4)}`);
    pruefe(d.rolle.F === de(Fx) && d.rolle.f === de(f(x)) && d.rolle.mu === de(mu), `${wo}: Bilanz ${JSON.stringify(d.rolle)} statt ${de(Fx)}/${de(f(x))}/${de(mu)}`);
    pruefe(d.text.includes(`liegt die Fläche ${de(Fx)}`), `${wo}: der Text nennt eine andere Fläche — „${d.text}“`);
  }
  const bsp = await text(page, "#sec-stetig .beispiel-box");
  const g = (t) => t / 50;
  pruefe(bsp.includes(`P(X ≤ 3) = ${de(simpson(g, 0, 3))}`) && bsp.includes(`P(5 ≤ X ≤ 8) = ${de(simpson(g, 0, 8))} − ${de(simpson(g, 0, 5))} = ${de(simpson(g, 5, 8))}`) && bsp.includes(`≈ ${de(simpson((t) => t * g(t), 0, 10))}`),
    `Stetig: das Beispiel rechnet falsch — „${bsp}“`);
  await page.evaluate(() => { const s = document.getElementById("sz-art"); s.value = "gleich"; s.dispatchEvent(new Event("change")); const r = document.getElementById("sz-x"); r.value = "3"; r.dispatchEvent(new Event("input")); });
}

// ════════════════ Übungsaufgaben ════════════════

function ketteAus(f) {
  let m = f.match(/Würfel wird (\d+)-mal/);
  if (m) return { n: +m[1], p: 1 / 6 };
  m = f.match(/Münze wird (\d+)-mal/);
  if (m) return { n: +m[1], p: 0.5 };
  m = f.match(/binomialverteilt mit n = (\d+) und p = (\d+,\d+)/);
  if (m) return { n: +m[1], p: zahl(m[2]) };
  return null;
}
function kenn({ n, p }) {
  return { mu: n * p, s: Math.sqrt(n * p * (1 - p)) };
}
function groesseAus(f) {
  const m = f.match(/normalverteilt mit μ = ([\d.]+) (cm|g) und σ = (\d+) \2/);
  return m ? { mu: zahl(m[1]), s: +m[3], e: m[2] } : null;
}
const tolGrenze = (s) => 0.006 * s + 0.05;

async function aufgaben(page) {
  // Die Schranken sind mit werkzeug-streuung.js gemessen (30 Züge, 10⁻⁴-Quantil für 0,8 · n), nicht geschätzt:
  //   UPLANT_ZUEGE=30 node tests/werkzeug-streuung.js /mathematik/mss13/01-wahrscheinlichkeitsrechnung/06-normalverteilung/index.html
  // verschieden von 200: 147, 11, 48, 111, 119, 122, 179, 114, 128, 194, 198, 153, 20, 47, 36, 18
  // (n ≈ 306, 11, 49, 151, 174, 184, 880, 159, 205, 3250, 9884, 354, 20, 48, 36, 18). Schmal sind E2 (elf
  // Trefferwahrscheinlichkeiten), K1 (eine Kette mit σ = 10) und K4 (sechs Ketten, drei γ) — gewollt:
  // Nur bei σ = 5 oder 10 hat der z-Wert zwei Stellen und trifft die Tabelle.
  const R = 30;
  // Zweimal gemessen (vor und nach den LK-Aufgaben), jeweils die kleinere Schranke.
  const SCHRANKE = [23, 6, 14, 20, 21, 21, 24, 20, 21, 27, 27, 23, 9, 14, 12, 8];

  await pruefeAufgabe(page, bericht, {
    nr: 1, name: "E1 standardisieren", runden: R, mindestensVerschieden: SCHRANKE[0],
    deute: (f) => {
      const k0 = ketteAus(f), m = f.match(/Standardisiere den Wert k = (\d+)/);
      if (!k0 || !m) return null;
      const { mu, s } = kenn(k0), k = +m[1], z = (k - mu) / s;
      return { richtig: z, toleranz: 0.006, falsch: [[k - mu, "nur k − μ"], [(k - mu) / (s * s), "durch σ²"], [-z, "Vorzeichen"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 2, name: "E2 Laplace-Bedingung", runden: R, mindestensVerschieden: SCHRANKE[1],
    deute: (f) => {
      const m = f.match(/Trefferwahrscheinlichkeit p = (\d,\d+)/);
      if (!m) return null;
      const p = zahl(m[1]);
      let n = 1;
      while (Math.sqrt(n * p * (1 - p)) <= 3 + 1e-12) n++;
      let n3 = 1;
      while (n3 * p * (1 - p) <= 3 + 1e-12) n3++;
      let nmu = 1;
      while (nmu * p <= 3 + 1e-12) nmu++;
      pruefe(Math.sqrt((n - 1) * p * (1 - p)) <= 3, `E2: schon n = ${n - 1} erfüllt σ > 3 — „${f}“`);
      return { richtig: n, toleranz: 0.4, falsch: [[n3, "σ² = n · p · (1 − p) größer als 3"], [nmu, "μ = n · p größer als 3"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 3, name: "E3 φ-Wert", runden: R, mindestensVerschieden: SCHRANKE[2],
    deute: (f) => {
      const m = f.match(/Berechne φ\((−?\d+(,\d+)?)\)/);
      if (!m) return null;
      const z = zahl(m[1]);
      return { richtig: phi(z), toleranz: 0.0006, falsch: [[Math.exp(-z * z / 2), "Vorfaktor"], [Math.exp(-z * z) / Math.sqrt(2 * Math.PI), "−z² : 2"], [Phi(z), "die Fläche links von z"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 4, name: "E4 Φ und Symmetrie", runden: R, mindestensVerschieden: SCHRANKE[3],
    deute: (f) => {
      const m = f.match(/Φ\((\d+(?:,\d+)?)\) = (0,\d{4}) ab\. Berechne (P\(.*\))\./);
      if (!m) return null;
      const z = zahl(m[1]), F = zahl(m[2]), frage = m[3];
      pruefe(nahe(F, Phi(z), 5.1e-5), `E4: der Tabellenwert Φ(${m[1]}) = ${m[2]} stimmt nicht — „${f}“`);
      const zt = de(z, 2), nzt = "−" + zt;
      if (frage === `P(Z ≤ ${nzt})`) return { richtig: 1 - F, toleranz: 0.0006, falsch: [[F, "positiven"], [F - 0.5, "zwischen 0 und z"]] };
      if (frage === `P(Z ≥ ${zt})`) return { richtig: 1 - F, toleranz: 0.0006, falsch: [[F, "rechts"], [F - 0.5, "zwischen 0 und z"]] };
      if (frage === `P(${nzt} ≤ Z ≤ ${zt})`) return { richtig: 2 * F - 1, toleranz: 0.0006, falsch: [[F, "abgezogen werden muss"], [F - 0.5, "die Hälfte"], [1 - F, "rechts von z"]] };
      if (frage === `P(Z ≥ ${nzt})`) return { richtig: F, toleranz: 0.0006, falsch: [[1 - F, "links von −z"], [2 * F - 1, "zwischen −z und z"]] };
      pruefe(false, `E4: unbekannte Frage „${frage}“`);
      return null;
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 6, name: "M1 lokale Näherung", runden: R, mindestensVerschieden: SCHRANKE[4],
    deute: (f) => {
      const k0 = ketteAus(f), m = f.match(/Berechne P\(X = (\d+)\) näherungsweise/);
      if (!k0 || !m) return null;
      const { mu, s } = kenn(k0), k = +m[1], z = (k - mu) / s, nae = phi(z) / s, genau = Bb(k0.n, k0.p, k);
      return { richtig: nae, toleranz: 0.0006, falsch: [[phi(z), "standardisierten"], [phi(z) / (s * s), "durch σ²"], [Math.abs(genau - nae) > 0.0012 ? genau : NaN, "genaue Wert"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 7, name: "M2 höchstens k global", runden: R, mindestensVerschieden: SCHRANKE[5],
    deute: (f) => {
      const k0 = ketteAus(f), m = f.match(/Berechne P\(X ≤ (\d+)\) näherungsweise/);
      if (!k0 || !m) return null;
      const { mu, s } = kenn(k0), k = +m[1], w = Phi((k + 0.5 - mu) / s);
      pruefe(Math.abs(s - Math.round(s)) < 1e-9 && [5, 10].includes(Math.round(s)), `M2: σ = ${s} — der z-Wert hat dann mehr als zwei Stellen`);
      return { richtig: w, toleranz: 0.0006, falsch: [[Phi((k - mu) / s), "Ohne Stetigkeitskorrektur"], [Phi((k - 0.5 - mu) / s), "nach rechts"], [1 - w, "Fläche rechts"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 8, name: "M3 normalverteilt höchstens", runden: R, mindestensVerschieden: SCHRANKE[6],
    deute: (f) => {
      const g = groesseAus(f), m = f.match(/höchstens ([\d.]+) (cm|g)\?/);
      if (!g || !m) return null;
      const b = zahl(m[1]), z = (b - g.mu) / g.s;
      return { richtig: Phi(z), toleranz: 0.0006, falsch: [[Phi((b + 0.5 - g.mu) / g.s), "keine Säulen"], [Phi((b - g.mu) / (g.s * g.s)), "durch σ²"], [1 - Phi(z), "Fläche links von b"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 9, name: "M4 σ-Regeln", runden: R, mindestensVerschieden: SCHRANKE[7],
    deute: (f) => {
      const g = groesseAus(f);
      if (!g) return null;
      let m = f.match(/zwischen ([\d.]+) (?:cm|g) und ([\d.]+) (?:cm|g)\?/);
      if (m) {
        const k = (zahl(m[2]) - g.mu) / g.s;
        pruefe(Number.isInteger(k) && g.mu - zahl(m[1]) === zahl(m[2]) - g.mu, `M4: keine σ-Umgebung — „${f}“`);
        return { richtig: Phi(k) - Phi(-k), toleranz: 0.0006, falsch: [[Phi(k), "Links von der unteren Grenze"], [(Phi(k) - Phi(-k)) / 2, "nur eine Hälfte"]] };
      }
      m = f.match(/(größer|kleiner) als ([\d.]+) (?:cm|g)\?/);
      if (!m) return null;
      const k = Math.abs(zahl(m[2]) - g.mu) / g.s;
      return { richtig: 1 - Phi(k), toleranz: 0.0006, falsch: [[2 * (1 - Phi(k)), "beide Ränder"], [Phi(k), "anderen Seite"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 11, name: "S1 mindestens a global", runden: R, mindestensVerschieden: SCHRANKE[8],
    deute: (f) => {
      const k0 = ketteAus(f), m = f.match(/Berechne P\(X ≥ (\d+)\) näherungsweise/);
      if (!k0 || !m) return null;
      const { mu, s } = kenn(k0), a = +m[1], w = 1 - Phi((a - 0.5 - mu) / s);
      return { richtig: w, toleranz: 0.0006, falsch: [[1 - Phi((a + 0.5 - mu) / s), "falsche Richtung"], [Phi((a - 0.5 - mu) / s), "Gegenereignis"], [1 - Phi((a - mu) / s), "Ohne Stetigkeitskorrektur"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 12, name: "S2 zwischen global", runden: R, mindestensVerschieden: SCHRANKE[9],
    deute: (f) => {
      const k0 = ketteAus(f), m = f.match(/Berechne P\((\d+) ≤ X ≤ (\d+)\) näherungsweise/);
      if (!k0 || !m) return null;
      const { mu, s } = kenn(k0), a = +m[1], b = +m[2];
      const w = Phi((b + 0.5 - mu) / s) - Phi((a - 0.5 - mu) / s);
      return { richtig: w, toleranz: 0.0006, falsch: [[Phi((b - mu) / s) - Phi((a - mu) / s), "Ohne Stetigkeitskorrektur"], [Phi((b - 0.5 - mu) / s) - Phi((a + 0.5 - mu) / s), "nach innen"], [Phi((b + 0.5 - mu) / s), "abgezogen werden"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 13, name: "S3 normalverteilt zwischen", runden: R, mindestensVerschieden: SCHRANKE[10],
    deute: (f) => {
      const g = groesseAus(f), m = f.match(/zwischen ([\d.]+) (?:cm|g) und ([\d.]+) (?:cm|g)\?/);
      if (!g || !m) return null;
      const a = zahl(m[1]), b = zahl(m[2]), P = Phi((b - g.mu) / g.s) - Phi((a - g.mu) / g.s);
      return { richtig: P, toleranz: 0.0006, falsch: [[Phi((b + 0.5 - g.mu) / g.s) - Phi((a - 0.5 - g.mu) / g.s), "keine Stetigkeitskorrektur"], [Phi((b - g.mu) / (g.s * g.s)) - Phi((a - g.mu) / (g.s * g.s)), "durch σ²"], [Phi((b - g.mu) / g.s), "noch abgezogen"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 14, name: "S4 Grenze gesucht", runden: R, mindestensVerschieden: SCHRANKE[11],
    deute: (f) => {
      const g = groesseAus(f), m = f.match(/Welchen Wert c (unterschreiten|überschreiten) (?:nur )?(\d+(?:,\d+)?) % der Werte/);
      if (!g || !m) return null;
      const anteil = zahl(m[2]) / 100, gamma = m[1] === "unterschreiten" ? anteil : 1 - anteil;
      const z = PhiInv(gamma), c = g.mu + z * g.s, z2 = PhiInv(gamma < 0.5 ? gamma / 2 : (1 + gamma) / 2);
      return { richtig: c, toleranz: tolGrenze(g.s), falsch: [[g.mu - z * g.s, "falschen Seite"], [g.mu + z2 * g.s, "beide Seiten"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 16, name: "K1 Überbuchung", runden: R, mindestensVerschieden: SCHRANKE[12],
    deute: (f) => {
      const m = f.match(/hat (\d+) Plätze\. .* Wahrscheinlichkeit (\d,\d+) .* verkauft (\d+) Tickets/);
      if (!m) return null;
      const plaetze = +m[1], p = zahl(m[2]), n = +m[3], { mu, s } = kenn({ n, p });
      const w = 1 - Phi((plaetze + 0.5 - mu) / s);
      return { richtig: w, toleranz: 0.0006, falsch: [[1 - Phi((plaetze - mu) / s), "Ohne Stetigkeitskorrektur"], [1 - Phi((plaetze - 0.5 - mu) / s), "reichen die Plätze noch"], [Phi((plaetze + 0.5 - mu) / s), "Gegenereignis"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 17, name: "K2 σ gesucht", runden: R, mindestensVerschieden: SCHRANKE[13],
    deute: (f) => {
      const m = f.match(/Sollgewicht μ = ([\d.]+) g; .* Höchstens (\d+) % der Packungen dürfen weniger als ([\d.]+) g/);
      if (!m) return null;
      const mu = zahl(m[1]), alpha = +m[2] / 100, grenze = zahl(m[3]), d = mu - grenze;
      const z = PhiInv(1 - alpha), s = d / z;
      pruefe(nahe(Phi(-d / s), alpha, 1e-9), `K2: die Probe geht nicht auf — „${f}“`);
      return { richtig: s, toleranz: 0.004 * s + 0.006, falsch: [[d / PhiInv(1 - alpha / 2), "beide Seiten"], [d * z, "nicht malgenommen"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 18, name: "K3 μ gesucht", runden: R, mindestensVerschieden: SCHRANKE[14],
    deute: (f) => {
      const m = f.match(/Auf Packungen steht „([\d.]+) g“\. .* σ = (\d+) g ab; .* Höchstens (\d+) % der Packungen/);
      if (!m) return null;
      const grenze = zahl(m[1]), s = +m[2], alpha = +m[3] / 100, z = PhiInv(1 - alpha);
      return { richtig: grenze + z * s, toleranz: tolGrenze(s), falsch: [[grenze - z * s, "über"], [grenze + PhiInv(1 - alpha / 2) * s, "beide Seiten"]] };
    },
  });
  await pruefeAufgabe(page, bericht, {
    nr: 19, name: "K4 Bereich um μ", runden: R, mindestensVerschieden: SCHRANKE[15],
    deute: (f) => {
      const k0 = ketteAus(f), m = f.match(/mit der Wahrscheinlichkeit (\d+) %/);
      if (!k0 || !m) return null;
      const { mu, s } = kenn(k0), gamma = +m[1] / 100, z = PhiInv((1 + gamma) / 2), z1 = PhiInv(gamma);
      return {
        felder: [mu - z * s, mu + z * s], toleranz: tolGrenze(s),
        falschFelder: [[0, mu - z1 * s, "jeder"], [1, mu + z1 * s, "jeder"], [0, mu - z * s * s, "σ²"], [1, mu + z * s * s, "σ²"]],
      };
    },
  });

  // ── Leistungskurs: stetige Zufallsgrößen ──
  const SLK = { 5: 26, 10: 5, 15: 12, 20: 6 };   // gemessen mit UPLANT_ZUEGE=30 (10⁻⁴-Quantil für 0,8 · n)
  const LK = (nr, name, deute) => pruefeAufgabe(page, bericht, { nr, name, runden: R, mindestensVerschieden: SLK[nr], deute });
  await LK(5, "LE Wartezeit gleichverteilt", (f) => {
    const m = f.match(/Ein Bus fährt alle (\d+) Minuten\..* zwischen (\d+) und (\d+) Minuten/);
    if (!m) return null;
    const [L, c, d] = m.slice(1).map(Number);
    return { richtig: simpson(() => 1 / L, c, d), toleranz: 0.0006, falsch: [[d - c, "nur die Breite"], [d / L, `Das ist P(X ≤ ${d})`]] };
  });
  await LK(10, "LM Konstante der Dichte", (f) => {
    const m = f.match(/f\(x\) = c · x für 0 ≤ x ≤ (\d+)/);
    if (!m) return null;
    const L = Number(m[1]);
    // c so, dass die Fläche 1 ist — mit Simpson für c = 1 gerechnet.
    return { richtig: 1 / simpson((x) => x, 0, L), toleranz: 0.0006, falsch: [[1 / (L * L), "Der Faktor 1/2 fehlt"], [2 / L, "zum Quadrat"]] };
  });
  await LK(15, "LS P(X ≤ x) als Fläche", (f) => {
    const m = f.match(/f\(x\) = 6x\((\d+) − x\) (\d+) für 0 ≤ x ≤ \1, sonst 0\. Berechne P\(X ≤ ([\d,]+)\)/);
    if (!m) return null;
    const L = Number(m[1]), L3 = Number(m[2]), x0 = zahl(m[3]);
    pruefe(L3 === L ** 3, `LS: im Nenner steht ${L3} statt ${L}³`);
    const g = (x) => (6 * x * (L - x)) / L3;
    return { richtig: simpson(g, 0, x0), toleranz: 0.0006, falsch: [[g(x0), "Wert der Dichte"], [x0 / L, "Gleichverteilung"], [1 - simpson(g, 0, x0), `P(X ≥`]] };
  });
  await LK(20, "LK Erwartungswert", (f) => {
    let m = f.match(/f\(x\) = 2x (\d+)² für 0 ≤ x ≤ \1/), g, L;
    if (m) { L = Number(m[1]); g = (x) => (2 * x) / (L * L); }
    else if ((m = f.match(/f\(x\) = 3x² (\d+)³ für 0 ≤ x ≤ \1/))) { L = Number(m[1]); g = (x) => (3 * x * x) / L ** 3; }
    else return null;
    const mu = simpson((x) => x * g(x), 0, L);
    const anders = /2x/.test(m[0]) ? (3 * L) / 4 : (2 * L) / 3;
    return { richtig: mu, toleranz: 0.006, falsch: [[L / 2, "Mitte des Intervalls"], [1, "Gesamtfläche"], [anders, "anderen Dichte"]] };
  });
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  const folge = await page.evaluate(() => [...document.querySelectorAll("main section[id]")].map((s) => s.id));
  const soll = ["sec-wachsen", "sec-standardisieren", "sec-glockenkurve", "sec-laplace", "sec-global", "sec-anwendung", "sec-normalverteilung", "sec-umkehr", "sec-stetig",
    "sec-vernetzung", "sec-formelsammlung", "sec-uebungen", "sec-selbsteinschaetzung"];
  pruefe(JSON.stringify(folge) === JSON.stringify(soll), `Gerüst: die Abschnitte stehen in der Reihenfolge ${folge.join(", ")}`);
  // Nummern der Überschriften 1 bis 8, in der Reihenfolge der Seite.
  const nummern = await page.evaluate(() => [...document.querySelectorAll("main section[id] > h2")].map((h) => (h.textContent.match(/^(\d+)\./) || [])[1]).filter(Boolean).map(Number));
  pruefe(JSON.stringify(nummern) === "[1,2,3,4,5,6,7,8,9]", `Gerüst: die Abschnitte sind ${nummern.join(", ")} nummeriert`);
  const haupt = await page.evaluate(() => document.querySelector("main").innerText);
  for (const s of ["B(n; p; k)", "F(n; p; k)", "Bn;p(k)", "Fundamente", "Laplace-Bedingung", "Stetigkeitskorrektur", "de Moivre"]) pruefe(haupt.includes(s), `Gerüst: „${s}“ fehlt`);
  // Vorgabe des Projektinhabers: Die Seite nennt Bigalke/Köhler nicht im Text. Ausgenommen ist der Kasten mit den
  // Schreibweisen (notation-box): Dort darf das Buch neben „Fundamente“ stehen (siehe CLAUDE.md, Pflichtenheft).
  const fliesstext = await page.evaluate(() => {
    const m = document.querySelector("main").cloneNode(true);
    m.querySelectorAll(".notation-box").forEach((k) => k.remove());
    return m.textContent;
  });
  pruefe(!/Bigalke|Köhler/.test(fliesstext), "Gerüst: die Seite nennt Bigalke/Köhler im Text außerhalb des Kastens mit den Schreibweisen");
  // Das Beispiel in Abschnitt 2 und 5 rechnet richtig: B(100; 0,5; 55), σ · B, φ(1) : 5.
  const b2 = await page.evaluate(() => document.querySelector("#sec-standardisieren .beispiel-box").innerText);
  const B55 = Bb(100, 0.5, 55);
  // Jede Aussage einzeln: Eine Zahl, die irgendwo im Kasten vorkommt, belegt nichts.
  const aussage = (re) => (b2.match(re) || [])[1];
  const H = 5 * B55;
  pruefe(aussage(/B\(100; 0,5; 55\) ≈ (\d,\d+)\./) === de(B55), "Gerüst: Beispiel Abschnitt 2 — B(100; 0,5; 55) falsch");
  pruefe(aussage(/Fläche jetzt 0,2 · (\d,\d+)/) === de(B55) && aussage(/Fläche jetzt 0,2 · \d,\d+ ≈ (\d,\d+)/) === de(0.2 * B55), "Gerüst: Beispiel Abschnitt 2 — Fläche nach Schritt 2 falsch");
  pruefe(aussage(/5 · B\(100; 0,5; 55\) ≈ (\d,\d+)/) === de(H), "Gerüst: Beispiel Abschnitt 2 — Höhe nach Schritt 3 falsch");
  pruefe(aussage(/Fläche wieder 0,2 · (\d,\d+)/) === de(H) && aussage(/Fläche wieder 0,2 · \d,\d+ ≈ (\d,\d+)/) === de(0.2 * zahl(de(H))), "Gerüst: Beispiel Abschnitt 2 — Fläche nach Schritt 3 falsch");
  pruefe(aussage(/Also: z = (\d+), Höhe/) === "1" && aussage(/Höhe ≈ (\d,\d+)/) === de(H), "Gerüst: Beispiel Abschnitt 2 — Ergebnis falsch");
  // Abschnitt 5 hat zwei Teile (Vorgabe des Projektinhabers: die lokale Formel steht nicht allein): erst eine Säule,
  // dann viele Säulen — jeder mit seiner Darstellung und seiner Kontrollfrage.
  const teile = await page.evaluate(() => {
    const kinder = [...document.getElementById("sec-global").children];
    const iL = kinder.findIndex((e) => e.id === "teil-lokal"), iG = kinder.findIndex((e) => e.id === "teil-global");
    const ids = (von, bis) => kinder.slice(von, bis).flatMap((e) => [e, ...e.querySelectorAll("[id]")]).map((e) => e.id).filter(Boolean);
    const b = kinder.slice(iL + 1, iG).find((e) => e.classList.contains("beispiel-box"));
    return { iL, iG, tagL: iL >= 0 && kinder[iL].tagName, tagG: iG >= 0 && kinder[iG].tagName, lokal: ids(iL + 1, iG), global: ids(iG + 1, kinder.length), b4: b ? b.innerText : "" };
  });
  pruefe(teile.iL > 0 && teile.iG > teile.iL && teile.tagL === "H3" && teile.tagG === "H3", "Gerüst: Abschnitt 5 hat nicht erst den Teil „Eine Säule“ und dann „Viele Säulen“ (h3)");
  pruefe(["lo-mount", "lo-bilanz", "quiz-lokal"].every((x) => teile.lokal.includes(x)) && !teile.lokal.includes("gb-mount"), `Gerüst: der Teil „Eine Säule“ enthält ${teile.lokal.join(", ")}`);
  pruefe(["gb-mount", "gb-bilanz", "quiz-global"].every((x) => teile.global.includes(x)) && !teile.global.includes("lo-mount"), `Gerüst: der Teil „Viele Säulen“ enthält ${teile.global.join(", ")}`);
  const b4 = teile.b4;
  pruefe(b4.includes(de(phi(1))) && b4.includes(de(Math.round(phi(1) * 1e4) / 1e4 / 5)) && b4.includes(de(B55)), "Gerüst: das Beispiel der lokalen Näherung in Abschnitt 5 rechnet falsch");
  // Abschnitt 6: das durchgerechnete Beispiel und der Achtung-Kasten, mit eigenen Tabellenwerten.
  const tb = (z) => Math.round(Phi(z) * 1e4) / 1e4;
  let shop = 0;
  for (let k = 120; k <= 140; k++) shop += Bb(625, 0.2, k);
  const phiM055 = Math.round((1 - tb(0.55)) * 1e4) / 1e4, naeShop = Math.round((tb(1.55) - phiM055) * 1e4) / 1e4;
  const b6 = await text(page, "#an-beispiel");
  for (const [was, teil] of [["μ und σ", `μ = 125, σ = √${de(625 * 0.2 * 0.8)} = 10 > 3 ✓`], ["Ränder", "120 − 0,5 = 119,5 und 140 + 0,5 = 140,5"],
    ["z_a", `(119,5 − 125) : 10 = ${de((119.5 - 125) / 10, 2)}`], ["z_b", `(140,5 − 125) : 10 = ${de((140.5 - 125) / 10, 2)}`],
    ["Weg 1", `B(625; 0,2; 140) ≈ ${de(shop)} — genau, aber ${140 - 120 + 1} Summanden`],
    ["Φ(−0,55)", `Φ(−0,55) = 1 − Φ(0,55) ≈ 1 − ${de(tb(0.55))} = ${de(phiM055)}`],
    ["Weg 2", `Φ(1,55) − Φ(−0,55) ≈ ${de(tb(1.55))} − ${de(phiM055)} = ${de(naeShop)} — um ${de(Math.abs(naeShop - shop))} neben`]]) {
    pruefe(b6.includes(teil), `Gerüst: das Beispiel in Abschnitt 6 rechnet ${was} falsch — erwartet „${teil}“`);
  }
  const a6 = await page.evaluate(() => document.querySelector("#sec-anwendung .achtung-box").innerText);
  const ohneKorr = Math.round((tb(1.5) - tb(-0.5)) * 1e4) / 1e4;
  pruefe(a6.includes(`Φ(1,5) − Φ(−0,5) ≈ ${de(tb(1.5))} − ${de(tb(-0.5))} = ${de(ohneKorr)}`) && a6.includes("um 0,02 zu klein") && nahe(shop - ohneKorr, 0.02, 0.005),
    "Gerüst: der Achtung-Kasten in Abschnitt 6 rechnet falsch");
  // Die σ-Regeln und Φ-Werte im Text.
  const t6 = await page.evaluate(() => document.getElementById("sec-normalverteilung").innerText);
  for (const m of [1, 2, 3]) pruefe(t6.includes(de((Phi(m) - Phi(-m)) * 100, 1) + " %"), `Gerüst: die σ-Regel für ${m}σ ist falsch angegeben`);
  const t7 = await page.evaluate(() => document.getElementById("sec-umkehr").innerText);
  for (const [z, g] of [[1.28, 0.9], [1.64, 0.95], [1.96, 0.975], [2.33, 0.99]]) pruefe(t7.includes(`Φ(${de(z, 2)}) ≈ ${de(g, 3)}`) && nahe(Phi(z), g, 0.005), `Gerüst: Φ(${z}) ≈ ${g} stimmt nicht oder fehlt`);
  for (const [z, g] of [[1.64, 0.9], [1.96, 0.95], [2.58, 0.99]]) pruefe(nahe(Phi(z) - Phi(-z), g, 0.0015), `Gerüst: μ ± ${z}σ enthält nicht ${g}`);
  const rahmen = await page.evaluate(() => ({
    brot: document.querySelector("nav.breadcrumb").innerText.trim().endsWith("6 Normalverteilung"),
    haftung: !!document.querySelector('footer a[href$="haftungsausschluss.html"]'),
  }));
  pruefe(rahmen.brot && rahmen.haftung, "Gerüst: Brotkrumen oder Haftungsausschluss fehlen");
  const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => !h.startsWith("http")));
  for (const href of new Set(links)) {
    if (href.startsWith("#")) { pruefe(await page.evaluate((id) => !!document.getElementById(id), href.slice(1)), `Gerüst: die Sprungmarke „${href}“ führt ins Leere`); continue; }
    const ziel = new URL(href, "http://localhost" + SEITE);
    const antwort = await page.request.get("http://localhost:" + (process.env.UPLANT_PORT || "8936") + ziel.pathname);
    pruefe(antwort.ok(), `Gerüst: der Verweis „${href}“ führt ins Leere (${antwort.status()})`);
    if (ziel.hash) pruefe((await antwort.text()).includes(`id="${ziel.hash.slice(1)}"`), `Gerüst: die Sprungmarke in „${href}“ gibt es nicht`);
  }
  const menue = fs.readFileSync(path.join(WURZEL, "mathematik/mss13/01-wahrscheinlichkeitsrechnung/index.html"), "utf8");
  const karte = menue.match(/<a class="menu-card"[^>]*href="06-normalverteilung\/index\.html"[^>]*>([\s\S]*?)<\/a>/);
  pruefe(!!karte && /\bhidden\b/.test(karte[0]) && /data-section="mss13"/.test(karte[0]) && /<h2>6 Normalverteilung<\/h2>/.test(karte[1]), "Gerüst: die Menükarte fehlt oder ist unvollständig");
  // Formelsammlung: Verweis, zwei Seiten im Querformat, die Formeln in der Quelle.
  const verweis = await page.evaluate(() => { const a = document.querySelector("#sec-formelsammlung a[download]"); return a && a.getAttribute("href"); });
  pruefe(verweis === "formelsammlung.pdf", `Formelsammlung: der Verweis zeigt auf „${verweis}“`);
  const pdf = path.join(WURZEL, ORDNER, "formelsammlung.pdf");
  pruefe(fs.existsSync(pdf), "Formelsammlung: formelsammlung.pdf fehlt");
  if (fs.existsSync(pdf)) {
    const roh = fs.readFileSync(pdf).toString("latin1");
    pruefe((roh.match(/\/Type\s*\/Page(?!s)/g) || []).length === 2, "Formelsammlung: nicht genau zwei Seiten");
    const box = roh.match(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/);
    pruefe(!!box && Number(box[1]) > Number(box[2]), "Formelsammlung: nicht im Querformat");
  }
  const quelle = fs.readFileSync(path.join(WURZEL, "tools/formelsammlung/formelsammlung-nv-quelle.html"), "utf8").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/\s+/g, " ");
  for (const f of ["Φ((k + 0,5 − μ) : σ)", "1 − Φ((k − 0,5 − μ) : σ)", "Φ((b + 0,5 − μ) : σ) − Φ((a − 0,5 − μ) : σ)", "Φ(−z) = 1 − Φ(z)", "σ > 3", "c = μ + z · σ", "Keine Stetigkeitskorrektur",
    "μ − 3σ ≥ 0 ⇔ σ ≥ 3 · (1 − p)", "μ + 3σ ≤ n ⇔ σ ≥ 3 · p", "φ(3) ≈ " + de(phi(3))]) {
    pruefe(quelle.includes(f), `Formelsammlung: „${f}“ fehlt in der Quelle des PDFs`);
  }
  pruefe(!/Bigalke|Köhler/.test(quelle), "Formelsammlung: die Quelle nennt Bigalke/Köhler");
  pruefeFormelsammlung(pruefe, {
    ordner: ORDNER, praefix: "nv", formeln: ["F′ = f", "P(a ≤ X ≤ b) = F(b) − F(a)", "P(X ≤ 3) = 0,09", "≈ 6,6667"],
    lkKaesten: ["Stetige Zufallsgrößen"], pdfText: ["Verteilungsfunktion = Integralfunktion", "P(X ≤ 3) = 0,09"],
  });
  formelsammlungStandardisieren(pdf);
}

// Die Figur „Standardisieren in drei Schritten“ der Formelsammlung, aus dem SVG zurückgelesen. Vorgabe des
// Projektinhabers: Man muss sehen, dass Schritt 3 die Säulen streckt — also haben alle drei Bilder dieselbe
// Höhenskala, Schritt 1 und 2 lassen die höchste Säule bei B(40; 0,5; 20), Schritt 3 macht sie σ-mal so hoch.
function formelsammlungStandardisieren(pdf) {
  const ordner = path.join(WURZEL, "tools/formelsammlung");
  try { execFileSync("python3", ["nv-svgs.py"], { cwd: ordner, stdio: "pipe" }); } catch (e) { pruefe(false, `Formelsammlung: nv-svgs.py bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`); return; }
  const fig = fs.readFileSync(path.join(ordner, "nv-figuren.txt"), "utf8").split("\n")[0];
  const attr = (tag, a) => Number((tag.match(new RegExp(`\\s${a}="([^"]+)"`)) || [])[1]);
  const n = 40, p = 0.5, s = Math.sqrt(n * p * (1 - p));
  let bmax = 0;
  for (let k = 0; k <= n; k++) bmax = Math.max(bmax, Bb(n, p, k));
  const soll = [bmax, bmax, s * bmax];
  const skalen = [];
  for (let i = 0; i < 3; i++) {
    const x0 = 18 + 196 * i, x1 = x0 + 170, im = (x) => x >= x0 - 0.5 && x <= x1 + 0.5;
    // Gitterlinien mit ihrer Beschriftung: Daraus kommt der Maßstab der Höhe, je Bild für sich.
    const gitter = [...fig.matchAll(/<line [^>]*stroke="#d5dae0"[^>]*\/><text [^>]*>([\d,]+)<\/text>/g)]
      .map((m) => ({ x: attr(m[0], "x1"), y: attr(m[0], "y1"), wert: zahl(m[1]) })).filter((g) => im(g.x));
    pruefe(gitter.length >= 2, `Formelsammlung, Standardisieren Bild ${i + 1}: keine beschriftete Höhenskala`);
    if (gitter.length < 2) return;
    const a = gitter[0], b = gitter[gitter.length - 1], sy = (a.y - b.y) / (b.wert - a.wert), y0 = a.y + a.wert * sy;
    skalen.push({ sy, y0 });
    const rects = [...fig.matchAll(/<rect [^>]*\/>/g)].map((m) => m[0]).filter((r) => im(attr(r, "x")) && attr(r, "height") >= 0);
    const hoehe = (r) => attr(r, "height") / sy;
    const saeulen = rects.filter((r) => !/stroke-dasharray/.test(r) && !/fill="none"/.test(r));
    const geister = rects.filter((r) => /stroke-dasharray/.test(r));
    const hmax = Math.max(...saeulen.map(hoehe)), gmax = Math.max(...geister.map(hoehe));
    pruefe(nahe(hmax, soll[i], 2e-3), `Formelsammlung, Standardisieren Bild ${i + 1}: die höchste Säule ist ${hmax.toFixed(4)} hoch, verlangt ${soll[i].toFixed(4)}`);
    pruefe(nahe(gmax, bmax, 2e-3), `Formelsammlung, Standardisieren Bild ${i + 1}: die gestrichelte Ausgangslage ist ${gmax.toFixed(4)} hoch, verlangt ${bmax.toFixed(4)}`);
    pruefe(saeulen.every((r) => nahe(attr(r, "y") + attr(r, "height"), y0, 0.02)), `Formelsammlung, Standardisieren Bild ${i + 1}: Säulen stehen nicht auf der Achse`);
    pruefe(fig.includes(`höchste Säule ${de(soll[i], 3)}`), `Formelsammlung, Standardisieren Bild ${i + 1}: „höchste Säule ${de(soll[i], 3)}“ fehlt`);
  }
  pruefe(skalen.length === 3 && skalen.every((k) => nahe(k.sy, skalen[0].sy, 0.01) && nahe(k.y0, skalen[0].y0, 0.02)),
    `Formelsammlung, Standardisieren: die drei Bilder haben verschiedene Höhenskalen (${skalen.map((k) => k.sy.toFixed(2)).join(" / ")} Bildpunkte je Einheit)`);
  pruefe(fig.includes(`· σ ≈ ${de(s, 2)}`), `Formelsammlung, Standardisieren: der Pfeil „· σ ≈ ${de(s, 2)}“ fehlt`);
  // Das PDF ist auf diesem Stand: Es nennt dieselben Höhen und die gemeinsame Skala.
  let text = "";
  try { text = execFileSync("pdftotext", [pdf, "-"], { encoding: "utf8" }).replace(/\s+/g, " "); } catch (e) { text = ""; }
  pruefe(text.includes(`höchste Säule ${de(s * bmax, 3)}`) && (text.match(new RegExp(`höchste Säule ${de(bmax, 3)}`, "g")) || []).length === 2 && text.includes("Gleiche Höhenskala in allen drei Bildern"),
    "Formelsammlung: das PDF ist nicht auf dem Stand von nv-svgs.py (höchste Säulen, gemeinsame Höhenskala)");
}

// ════════════════ Ablauf ════════════════

async function teil(name, fn, page) {
  if (!will(name)) return;
  try { await fn(page); } catch (e) { pruefe(false, `${name}: Abbruch — ${String(e && e.message).split("\n")[0]}`); }
}

(async () => {
  const browser = await starteBrowser();
  for (const dunkel of [false, true]) {
    const wo = dunkel ? "dunkel" : "hell";
    const page = await neueSeite(browser, { dunkel });
    await oeffne(page, SEITE);
    if (!dunkel) {
      await teil("geruest", geruest, page);
      await teil("wachsen", wachsen, page);
      await teil("standardisieren", standardisieren, page);
      await teil("glocke", glocke, page);
      await teil("laplace", laplaceTeil, page);
      await teil("lokal", lokal, page);
      await teil("global", global, page);
      await teil("anwendung", anwendung, page);
      await teil("normal", normal, page);
      await teil("umkehr", umkehr, page);
      await teil("kurse", (p) => pruefeKurse(p, pruefe, { lk: ["sec-stetig"], gk: ["sec-wachsen", "sec-standardisieren", "sec-glockenkurve", "sec-laplace", "sec-global", "sec-anwendung", "sec-normalverteilung", "sec-umkehr"] }), page);
      await oeffneOptionale(page);
      await teil("stetig", stetig, page);
      await teil("quizze", quizze, page);
      await teil("selbsteinschaetzung", selbsteinschaetzung, page);
      await teil("aufgaben", aufgaben, page);
    } else if (will("dunkel")) {
      await oeffneOptionale(page);
      await waehle(page, "nv-regeln", true);
      await pruefeKontrast(page, bericht, "dunkel");
      await pruefeStrichKontrast(page, bericht, "dunkel, Kurven und Grenzen", ".bk-kurve, .nv-grenze, .nv-c, .bk-mu, .nv-nullachse, .sz-tangente");
    }
    await pruefeNotation(page, bericht, wo);
    for (const s of page.stoerungen) pruefe(false, `${wo}: ${s}`);
    await page.close();
  }
  await browser.close();
  bericht.abschluss();
})();
