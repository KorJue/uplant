// Gemeinsame Bausteine der Prüfungen für die beurteilende Statistik (MSS 13, Themen 7 und 8): eigene
// Mathematik, die Zeichnung aus dem SVG, Bilanzzahlen, Kontrollfragen und die Teile des Gerüsts, die beide
// Seiten gleich haben — Leistungskurs-Teile, Verweise, Menükarte, Formelsammlung.
//
// Die Mathematik ist absichtlich anders gebaut als auf den Seiten: Binomialverteilung über eine
// Lanczos-Näherung der Gammafunktion (die Seiten summieren Logarithmen der Fakultäten), Φ über die
// Simpsonregel an φ (die Seiten benutzen eine Reihe), die genauen Grenzen eines Konfidenzintervalls durch
// Halbieren an (h − p)² − c² : n · p · (1 − p) (die Seiten benutzen die pq-Formel).

"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { pruefeLeistungskursTeil, text } = require("./seite");

const WURZEL = path.resolve(__dirname, "..", "..");

// ---------- Zahlen ----------

// Deutsche Zahl, so wie die Seiten sie schreiben: Tausenderpunkt erst ab fünf Stellen („1068“, „10.000“).
function de(x, stellen = 4) {
  const g = Number(x.toFixed(stellen));
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen, useGrouping: "min2" }).format(g === 0 ? 0 : g).replace("-", "−");
}
function deFest(x, stellen = 4) {
  return new Intl.NumberFormat("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen, useGrouping: "min2" }).format(Number(x.toFixed(stellen))).replace("-", "−");
}
const zahl = (s) => Number(String(s).replace(/−/g, "-").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
const nahe = (a, b, eps) => Math.abs(a - b) <= eps;
// Eine Bilanzzahl muss den nachgerechneten Wert auf ihre Stellen treffen.
function trifft(textWert, soll, stellen = 4) {
  return textWert !== null && textWert !== undefined && nahe(zahl(textWert), soll, 0.5 * Math.pow(10, -stellen) + 1e-9);
}

// ---------- eigene Mathematik ----------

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
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lnGamma(n + 1) - lnGamma(k + 1) - lnGamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}
function Fb(n, p, k) {
  if (k < 0) return 0;
  let s = 0;
  for (let i = 0; i <= Math.min(k, n); i++) s += Bb(n, p, i);
  return s;
}
// P(a ≤ X ≤ b)
function Pb(n, p, a, b) {
  let s = 0;
  for (let i = Math.max(0, a); i <= Math.min(n, b); i++) s += Bb(n, p, i);
  return s;
}
const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
// Φ über die Simpsonregel von −10 bis z, 2000 Teilintervalle: Fehler unter 1e-12.
function Phi(z) {
  if (z < -10) return 0;
  if (z > 10) return 1;
  const a = -10, N = 2000, h = (z - a) / N;
  let s = phi(a) + phi(z);
  for (let i = 1; i < N; i++) s += (i % 2 ? 4 : 2) * phi(a + i * h);
  return (s * h) / 3;
}
// Genaue Grenzen des Konfidenzintervalls: Nullstellen von g(p) = (h − p)² − q · p · (1 − p), q = c² : n, durch
// Halbieren links und rechts von h (dort ist g ≤ 0).
function kiGrenzen(h, n, c) {
  const q = (c * c) / n, g = (p) => (h - p) * (h - p) - q * p * (1 - p);
  const halbiere = (a, b) => {   // g(a) > 0 ≥ g(b) oder umgekehrt
    for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((g(m) > 0) === (g(a) > 0)) a = m; else b = m; }
    return (a + b) / 2;
  };
  const pu = h <= 0 ? 0 : halbiere(0, h), po = h >= 1 ? 1 : halbiere(1, h);
  return { pu: g(0) > 0 ? pu : 0, po: g(1) > 0 ? po : 1 };
}
function kiNaeherung(h, n, c) {
  const r = c * Math.sqrt((h * (1 - h)) / n);
  return { r, pu: h - r, po: h + r };
}
// Ganze Grenzen einer Umgebung nach innen — die Prüfung rundet mit einer anderen Sicherung als die Seite: über
// den nächsten ganzen Wert, wenn die Grenze weniger als 1e-9 davon entfernt ist.
function innen(lo, hi, n) {
  const r = (x) => (Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x);
  return { a: Math.max(0, Math.ceil(r(lo))), b: Math.min(n, Math.floor(r(hi))) };
}

// ---------- Zeichnung aus dem SVG ----------

async function liesSvg(page, sel) {
  return page.evaluate((s) => {
    const svg = document.querySelector(`${s} svg`);
    if (!svg) return null;
    const zahlen = (d) => (d.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    const daten = (e) => Object.assign({}, e.dataset);
    return {
      gitter: [...svg.querySelectorAll(".bk-gitterlinie")].map((l) => ({ wert: Number(l.dataset.wert), y: Number(l.getAttribute("y1")) })),
      marken: [...svg.querySelectorAll(".nv-xmarke")].map((l) => ({ wert: Number(l.dataset.wertX), x: Number(l.getAttribute("x1")) })),
      rects: [...svg.querySelectorAll("rect")].filter((r) => !r.closest("clipPath")).map((r) => ({ klasse: r.getAttribute("class") || "", d: daten(r),
        x: Number(r.getAttribute("x")), y: Number(r.getAttribute("y")), b: Number(r.getAttribute("width")), h: Number(r.getAttribute("height")) })),
      pfade: [...svg.querySelectorAll("path")].map((p) => ({ klasse: p.getAttribute("class") || "", d: daten(p), z: zahlen(p.getAttribute("d")) })),
      punkte: [...svg.querySelectorAll("circle")].map((c) => ({ klasse: c.getAttribute("class") || "", d: daten(c), x: Number(c.getAttribute("cx")), y: Number(c.getAttribute("cy")) })),
      linien: [...svg.querySelectorAll("line")].filter((l) => !l.classList.contains("bk-gitterlinie") && !l.classList.contains("nv-xmarke") && !l.classList.contains("bk-achse"))
        .map((l) => ({ klasse: l.getAttribute("class") || "", d: daten(l), x1: Number(l.getAttribute("x1")), y1: Number(l.getAttribute("y1")), x2: Number(l.getAttribute("x2")), y2: Number(l.getAttribute("y2")) })),
      texte: [...svg.querySelectorAll("text")].map((t) => t.textContent),
    };
  }, sel);
}
// Maßstab: x aus den Achsenmarken, y aus den Gitterlinien — beide aus je zwei Werten zurückgerechnet.
function welt(s) {
  const m = s.marken, g = s.gitter;
  const a = m[0], b = m[m.length - 1], c = g[0], d = g[g.length - 1];
  const sx = (b.x - a.x) / (b.wert - a.wert), sy = (c.y - d.y) / (d.wert - c.wert);
  return { sx, sy, X: (px) => a.wert + (px - a.x) / sx, Y: (py) => c.wert + (c.y - py) / sy, xmin: a.wert, xmax: b.wert, ymin: c.wert, ymax: d.wert };
}
function pfadPunkte(p, w) {
  const out = [];
  for (let i = 0; i + 1 < p.z.length; i += 2) out.push([w.X(p.z[i]), w.Y(p.z[i + 1])]);
  return out;
}
async function rolle(page, sel, r) {
  return page.evaluate(([s, x]) => { const e = document.querySelector(`${s} [data-rolle="${x}"]`); return e ? e.textContent : null; }, [sel, r]);
}
async function waehle(page, id, wert) {
  return page.evaluate(([i, w]) => {
    const e = document.getElementById(i);
    if (e.type === "checkbox") e.checked = w; else e.value = String(w);
    e.dispatchEvent(new Event(e.tagName === "SELECT" || e.type === "checkbox" ? "change" : "input"));
    return e.type === "checkbox" ? e.checked : e.value;
  }, [id, wert]);
}

// ---------- Kontrollfragen ----------

// RICHTIG: id → Funktion, die zu einem Antworttext nachgerechnet sagt, ob er stimmt.
async function pruefeQuizze(page, pruefe, RICHTIG) {
  const ids = await page.evaluate(() => [...document.querySelectorAll(".quiz[id]")].map((q) => q.id));
  pruefe(ids.length === Object.keys(RICHTIG).length && ids.every((i) => i in RICHTIG), `Kontrollfragen: ${ids.join(", ")} statt ${Object.keys(RICHTIG).join(", ")}`);
  const ohne = await page.evaluate(() => [...document.querySelectorAll("main section.card[id]")].filter((s) => s.querySelector(".widget") && !s.querySelector(".quiz")).map((s) => s.id));
  pruefe(ohne.length === 0, `Kontrollfragen: Abschnitte ohne Kontrollfrage — ${ohne.join(", ")}`);
  const stellen = [];
  for (const id of ids) {
    if (!RICHTIG[id]) continue;
    const opts = await page.evaluate((q) => [...document.querySelectorAll(`#${q} .quiz-opt`)].map((b) => b.textContent.trim()), id);
    pruefe(opts.length === 4 && new Set(opts).size === 4, `Kontrollfrage ${id}: keine vier verschiedenen Antworten`);
    let richtige = 0;
    for (let i = 0; i < opts.length; i++) {
      const knopf = page.locator(`#${id} .quiz-opt`).nth(i);
      await knopf.scrollIntoViewIfNeeded();
      await knopf.click();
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

// ---------- Gerüst: was beide Seiten gleich haben ----------

// Leistungskurs-Teile (Vorgabe des Projektinhabers): Genau die Abschnitte `lk` sind eingeklappte
// Leistungskurs-Abschnitte; Ziele und Ich-kann-Sätze tragen die Marke genau dort; kein Grundkurs-Abschnitt
// verweist auf einen LK-Abschnitt; Übungsaufgaben zu LK-Abschnitten tragen die Marke, alle anderen nicht.
async function pruefeKurse(page, pruefe, { lk, gk }) {
  for (const id of lk) {
    const mf = await pruefeLeistungskursTeil(page, `#${id}`);
    pruefe(mf.length === 0, `Leistungskurs: #${id} — ${mf.join("; ")}`);
  }
  const info = await page.evaluate(([lkIds, gkIds]) => {
    const alleLk = [...document.querySelectorAll("main .leistungskurs-teil")].map((e) => e.id || e.closest("section").id);
    const ziele = [...document.querySelectorAll(".lern-intro-list li")].map((li) => !!li.querySelector(".kurs-marke.lk"));
    const saetze = [...document.querySelectorAll(".se-liste li")].map((li) => ({ id: li.dataset.abschnitt, lk: !!li.querySelector(".kurs-marke.lk") }));
    // Grundkurs-Abschnitte: kein Verweis auf einen LK-Abschnitt, kein „Abschnitt N“ eines LK-Abschnitts.
    const lkNummern = lkIds.map((id) => (document.querySelector(`#${id} > h2`).textContent.match(/^(\d+)\./) || [])[1]);
    const vorgriffe = [];
    for (const id of gkIds) {
      const s = document.getElementById(id);
      for (const a of s.querySelectorAll("a[href]")) if (lkIds.some((l) => a.getAttribute("href").endsWith("#" + l))) vorgriffe.push(`${id} → ${a.getAttribute("href")}`);
      for (const n of lkNummern) if (new RegExp(`Abschnitt(?:e|en)?\\s+(?:\\d+\\s*(?:,|und|bis)\\s*)*${n}\\b`).test(s.textContent)) vorgriffe.push(`${id} nennt Abschnitt ${n}`);
    }
    const hinweis = document.querySelector(".kurs-hinweis");
    return { alleLk, ziele, saetze, vorgriffe, hinweis: hinweis ? hinweis.textContent : "" };
  }, [lk, gk]);
  pruefe(JSON.stringify(info.alleLk) === JSON.stringify(lk), `Leistungskurs: Teile ${info.alleLk.join(", ")} statt ${lk.join(", ")}`);
  // Die Marke steht an den letzten Zielen, eines je LK-Abschnitt. Vorne können mehr oder weniger Ziele
  // stehen als Grundkurs-Abschnitte (Thema 1 hat sieben für sechs Abschnitte, Thema 5 sieben für neun).
  const zieleSoll = [...Array(Math.max(info.ziele.length - lk.length, 0)).fill(false), ...lk.map(() => true)];
  pruefe(JSON.stringify(info.ziele) === JSON.stringify(zieleSoll), `Leistungskurs: die Marke in „Worum geht es hier?“ steht an den Zielen ${info.ziele.map((z, i) => (z ? i + 1 : "")).filter(Boolean).join(", ")}`);
  for (const s of info.saetze) pruefe(s.lk === lk.includes(s.id), `Leistungskurs: der Ich-kann-Satz zu ${s.id} ${s.lk ? "trägt" : "trägt nicht"} die Marke LK`);
  pruefe(info.vorgriffe.length === 0, `Leistungskurs: Grundkurs-Abschnitte greifen auf LK-Abschnitte zu — ${info.vorgriffe.join("; ")}`);
  pruefe(/Leistungskurs/.test(info.hinweis) && /Grundkurs/.test(info.hinweis), "Leistungskurs: der Kurshinweis am Anfang fehlt");
  // Übungsaufgaben: Marke genau bei den Aufgaben zu LK-Abschnitten — in jedem Reiter.
  const reiter = await page.locator("#exercises-mount .schwierigkeit-tabs button").count();
  let lkAufgaben = 0;
  for (let i = 0; i < reiter; i++) {
    await page.locator("#exercises-mount .schwierigkeit-tabs button").nth(i).click();
    const boxen = await page.evaluate((lkIds) => [...document.querySelectorAll("#exercises-mount .schwierigkeit-tab-panel .aufgabe-box")].map((b) => ({
      titel: b.querySelector("h3").firstChild.textContent,
      marke: !!b.querySelector("h3 .kurs-marke.lk"), klasse: b.classList.contains("leistungskurs-aufgabe"),
      zuLk: [...b.querySelectorAll(".aufgabe-thema a")].some((a) => lkIds.includes(a.getAttribute("href").slice(1))),
      rand: getComputedStyle(b).borderLeftWidth,
    })), lk);
    for (const b of boxen) {
      pruefe(b.marke === b.zuLk && b.klasse === b.zuLk, `Leistungskurs: die Aufgabe „${b.titel}“ ${b.zuLk ? "übt einen LK-Abschnitt, trägt aber keine Marke" : "trägt die LK-Marke, übt aber keinen LK-Abschnitt"}`);
      if (b.zuLk) { lkAufgaben++; pruefe(parseFloat(b.rand) >= 5, `Leistungskurs: die Aufgabe „${b.titel}“ ist nicht violett umrandet (${b.rand})`); }
    }
    pruefe(boxen.filter((b) => b.zuLk).length === 1, `Leistungskurs: im Reiter ${i + 1} ${boxen.filter((b) => b.zuLk).length} LK-Aufgaben statt einer`);
  }
  pruefe(lkAufgaben === reiter, `Leistungskurs: ${lkAufgaben} LK-Aufgaben bei ${reiter} Reitern`);
  await page.locator("#exercises-mount .schwierigkeit-tabs button").first().click();
}

// Verweise und Sprungmarken lösen auf; Brotkrumen, Haftungsausschluss, Menükarte.
async function pruefeRahmen(page, pruefe, { seite, brot, ordner, karte }) {
  const rahmen = await page.evaluate((b) => ({
    brot: document.querySelector("nav.breadcrumb").innerText.trim().endsWith(b),
    haftung: !!document.querySelector('footer a[href$="haftungsausschluss.html"]'),
  }), brot);
  pruefe(rahmen.brot && rahmen.haftung, "Gerüst: Brotkrumen oder Haftungsausschluss fehlen");
  const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => !h.startsWith("http")));
  for (const href of new Set(links)) {
    if (href.startsWith("#")) { pruefe(await page.evaluate((id) => !!document.getElementById(id), href.slice(1)), `Gerüst: die Sprungmarke „${href}“ führt ins Leere`); continue; }
    const ziel = new URL(href, "http://localhost" + seite);
    const antwort = await page.request.get("http://localhost:" + (process.env.UPLANT_PORT || "8936") + ziel.pathname);
    pruefe(antwort.ok(), `Gerüst: der Verweis „${href}“ führt ins Leere (${antwort.status()})`);
    if (ziel.hash) pruefe((await antwort.text()).includes(`id="${ziel.hash.slice(1)}"`), `Gerüst: die Sprungmarke in „${href}“ gibt es nicht`);
  }
  const menue = fs.readFileSync(path.join(WURZEL, "mathematik/mss13/01-wahrscheinlichkeitsrechnung/index.html"), "utf8");
  const m = menue.match(new RegExp(`<a class="menu-card"[^>]*href="${ordner}/index\\.html"[^>]*>([\\s\\S]*?)</a>`));
  pruefe(!!m && /\bhidden\b/.test(m[0]) && /data-section="mss13"/.test(m[0]) && m[1].includes(`<h2>${karte}</h2>`), "Gerüst: die Menükarte fehlt oder ist unvollständig");
  // Vorgabe des Projektinhabers: Die Seite nennt Bigalke/Köhler nicht im Text, außer im Kasten mit den Schreibweisen.
  const fliesstext = await page.evaluate(() => {
    const k = document.querySelector("main").cloneNode(true);
    k.querySelectorAll(".notation-box").forEach((x) => x.remove());
    return k.textContent;
  });
  pruefe(!/Bigalke|Köhler/.test(fliesstext), "Gerüst: die Seite nennt Bigalke/Köhler im Text außerhalb des Kastens mit den Schreibweisen");
}

// Formelsammlung: Verweis, zwei Seiten im Querformat, die Formeln in der Quelle, Leistungskurs-Kästen markiert, PDF
// auf dem Stand der Figuren.
function pruefeFormelsammlung(pruefe, { ordner, praefix, formeln, lkKaesten, pdfText }) {
  const pdf = path.join(WURZEL, ordner, "formelsammlung.pdf");
  pruefe(fs.existsSync(pdf), "Formelsammlung: formelsammlung.pdf fehlt");
  if (!fs.existsSync(pdf)) return;
  const roh = fs.readFileSync(pdf).toString("latin1");
  pruefe((roh.match(/\/Type\s*\/Page(?!s)/g) || []).length === 2, "Formelsammlung: nicht genau zwei Seiten");
  const box = roh.match(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/);
  pruefe(!!box && Number(box[1]) > Number(box[2]), "Formelsammlung: nicht im Querformat");
  const quellRoh = fs.readFileSync(path.join(WURZEL, `tools/formelsammlung/formelsammlung-${praefix}-quelle.html`), "utf8");
  const quelle = quellRoh.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/\s+/g, " ");
  for (const f of formeln) pruefe(quelle.includes(f), `Formelsammlung: „${f}“ fehlt in der Quelle des PDFs`);
  pruefe(!/Bigalke|Köhler/.test(quelle), "Formelsammlung: die Quelle nennt Bigalke/Köhler");
  // Leistungskurs-Kästen: die Klasse lk und die Marke „LK“ in der Überschrift.
  const kaesten = [...quellRoh.matchAll(/<div class="box[^"]*\blk\b[^"]*">\s*<h2>([\s\S]*?)<\/h2>/g)].map((m) => m[1]);
  for (const k of lkKaesten) pruefe(kaesten.some((h) => h.includes(k) && /class="lk-marke">LK</.test(h)), `Formelsammlung: der Leistungskurs-Kasten „${k}“ ist nicht markiert`);
  pruefe(kaesten.length === lkKaesten.length, `Formelsammlung: ${kaesten.length} Leistungskurs-Kästen statt ${lkKaesten.length}`);
  let txt = "";
  try { txt = execFileSync("pdftotext", [pdf, "-"], { encoding: "utf8" }).replace(/\s+/g, " "); } catch (e) { txt = ""; }
  for (const t of pdfText) pruefe(txt.includes(t), `Formelsammlung: das PDF ist nicht auf dem Stand der Quelle — „${t}“ fehlt`);
  pruefe((txt.match(/\bLK\b/g) || []).length >= lkKaesten.length, "Formelsammlung: im PDF fehlen die Marken „LK“");
}

// Läuft ein Figurenskript der Formelsammlung durch (es bricht ab, wenn eine seiner eigenen Prüfungen scheitert)?
function figurenSkript(pruefe, skript) {
  try {
    execFileSync("python3", [skript], { cwd: path.join(WURZEL, "tools/formelsammlung"), stdio: "pipe" });
    return true;
  } catch (e) {
    pruefe(false, `Formelsammlung: ${skript} bricht ab — ${String(e.stderr || e.message).trim().split("\n").pop()}`);
    return false;
  }
}

module.exports = {
  WURZEL, de, deFest, zahl, nahe, trifft, Bb, Fb, Pb, phi, Phi, kiGrenzen, kiNaeherung, innen,
  liesSvg, welt, pfadPunkte, rolle, waehle, pruefeQuizze, pruefeKurse, pruefeRahmen, pruefeFormelsammlung, figurenSkript,
};
