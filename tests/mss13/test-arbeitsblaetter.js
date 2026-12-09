// Fachliche Prüfung der Arbeitsblätter zur Lernkontrolle der acht Themen der Wahrscheinlichkeitsrechnung (MSS 13),
// gebaut von tools/arbeitsblatt/st-arbeitsblaetter.py (siehe tools/arbeitsblatt/README.md).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und dann von außen geprüft — jede Zahl mit
// einem eigenen Rechenweg (tests/lib/stochastik.js, Suchen statt Formeln, Bayes Schritt für Schritt statt Chancen …):
//
//   verweise   Die Hinweise für Lehrkräfte jedes Themas bieten unter „Diagnose und Rückmeldung“ Arbeits- und
//              Lösungsblatt an; die Dateien sind PDFs, und mit dem Code für alle Bereiche erscheinen die Verweise.
//   pdf        Jedes PDF: DIN A4 hoch, so viele Seiten wie das Blatt; es enthält genau die Zeichen des neu erzeugten
//              Blatts (sonst ist es nicht auf dem Stand des Skripts); die Kopfzeile ist schmal.
//   layout     Im Druckmodus gemessen: Nichts wird abgeschnitten oder ragt seitlich hinaus, jede Seite des
//              Arbeitsblatts ist bis zum unteren Rand genutzt, jedes Kästchenfeld ist mindestens 8 mm hoch, die
//              Kopfzeile ist klein und nennt Thema und Titel, auf Seite 1 mit Datum.
//   abdeckung  Jeder Abschnitt der Seite hat seine Aufgabe, und Aufgabe k gehört zu Abschnitt k; die Aufgaben zu den
//              Leistungskursabschnitten (und nur sie) sind violett mit der Marke „LK“ und stehen hinter den
//              Grundkurs-Aufgaben; „Finde den Fehler“ steht am Schluss und fragt nur Grundkurs-Abschnitte ab;
//              Arbeits- und Lösungsblatt haben dieselben Aufgaben.
//   werte      Jede gerechnete Zahl (data-art) stimmt mit der eigenen Rechnung überein, „=“ steht nur vor genauen
//              Werten; jedes Fehlerbeispiel ist wirklich falsch; jede Angabe steht in der Aufgabe (Zwischenergebnisse
//              in ihrer Lösung).
//   figuren    Baumdiagramme (Äste je Knoten 1, Pfade = Produkt, Beschriftung = Wert, Arbeitsblatt = Lösungsblatt),
//              Vierfeldertafeln (Summen, Anzeige, Arbeitsblatt = Lösungsblatt), Histogramme (Säulen ∝ B(n; p; k),
//              markiert = Ablehnungsbereich) und aufgezählte Mengen werden zurückgelesen und nachgerechnet.
//   diagnose   Jede Lösung hat eine Auswertungszeile; sie nennt den richtigen Abschnitt, und der genannte Achtung-Kasten
//              steht dort. Jeder Achtung-Kasten der Seite kommt in einer Auswertung vor.
//   vorgriff   Kein Blatt benutzt Stoff späterer Themen, keine Grundkurs-Aufgabe Stoff der Leistungskursabschnitte;
//              der Buchname steht nirgends.
//
// Teile einzeln: UPLANT_NUR=werte,figuren …; Themen einzeln: UPLANT_THEMEN=5,6

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");
const { Bb, Fb, Pb, phi, Phi, kiGrenzen } = require("../lib/stochastik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const EINHEIT = path.join(WURZEL, "mathematik/mss13/01-wahrscheinlichkeitsrechnung");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);
const THEMEN = (process.env.UPLANT_THEMEN || "1,2,3,4,5,6,7,8").split(",").map(Number);
const ORDNER = {
  1: "01-grundbegriffe-baumdiagramme-vierfeldertafel", 2: "02-bedingte-wahrscheinlichkeit", 3: "03-baumdiagramme-umdrehen",
  4: "04-stochastische-unabhaengigkeit", 5: "05-bernoulli-ketten-binomialverteilung", 6: "06-normalverteilung",
  7: "07-schaetzen-von-wahrscheinlichkeiten", 8: "08-testen-von-hypothesen",
};

// Stoff späterer Themen — kein Blatt darf ihn benutzen (Thema k prüft die Muster aller Themen > k).
const AB_THEMA = {
  2: [/P<sub>/, /bedingt/i],
  3: [/Bayes/, /Sensitivität/, /umgedreht/],
  4: [/stochastisch unabhängig/, /Multiplikationsregel/, /Korrelation/],
  5: [/Bernoulli/, /Binomial/, /Erwartungswert/, /Zufallsgröße/, /σ/],
  6: [/Φ/, /φ/, /Normalverteil/, /Glocke/, /Laplace-Bedingung/, /Stetigkeitskorrektur/],
  7: [/Konfidenz/, /Prognoseintervall/, /σ-Umgebung/],
  8: [/Hypothese/, /Signifikanz/, /Fehler 1\. Art/, /Ablehnungsbereich/],
};
// Stoff der Leistungskursabschnitte — keine Grundkurs-Aufgabe darf ihn benutzen.
const NUR_LK = {
  1: [/Produktregel/, /Geburtstag/, /Zahlenschloss/], 2: [/Simpson/, /gewichtet/], 3: [/Chance/, /Likelihood/, /LQ/],
  4: [/gemeinsam unabhängig/, /paarweise/], 5: [/hypergeometrisch/], 6: [/Dichte/, /stetige Zufallsgröße/i, /Verteilungsfunktion/],
  7: [/quadratische Ungleichung/, /genauen Grenzen/, /befragen, damit/], 8: [/Güte/, /mit der Normalverteilung/],
};

// ---------- eigene Rechnungen ----------
const bruchWert = (v) => (typeof v === "string" && v.includes("/") ? v.split("/").map(Number).reduce((z, n) => z / n) : Number(v));
const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const sig = (n, p) => Math.sqrt(n * p * (1 - p));
// Bayes Schritt für Schritt: nach jedem positiven Test wird die Wahrscheinlichkeit neu gerechnet (statt mit Chancen).
const bayes = (p, se, sp, t) => { let P = p; for (let i = 0; i < t; i++) P = (P * se) / (P * se + (1 - P) * (1 - sp)); return P; };
const simpson = (f, a, b, m = 400) => { const h = (b - a) / m; let s = f(a) + f(b); for (let i = 1; i < m; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const PRAED2 = { w1_gerade: (a) => a % 2 === 0, w2_gerade: (a, b) => b % 2 === 0, summe_ungerade: (a, b) => (a + b) % 2 === 1 };
const ARTEN = {
  quotient: ({ a, b }) => bruchWert(a) / bruchWert(b),
  produkt: ({ faktoren }) => faktoren.reduce((x, f) => x * bruchWert(f), 1),
  summe: ({ summanden }) => summanden.reduce((x, f) => x + bruchWert(f), 0),
  differenz: ({ a, b }) => a - b,
  gegen: ({ p }) => 1 - bruchWert(p),
  potenz: ({ b, e }) => Math.pow(b, e),
  absteigend: ({ n, k }) => binom(n, k) * [...Array(k).keys()].reduce((x, i) => x * (i + 1), 1),
  geburtstag: ({ k }) => [...Array(k).keys()].reduce((x, i) => (x * (365 - i)) / 365, 1),
  geburtstag_gegen: ({ k }) => 1 - [...Array(k).keys()].reduce((x, i) => (x * (365 - i)) / 365, 1),
  gewichtet: ({ gewichte, quoten }) => gewichte.reduce((s, g, i) => s + bruchWert(g) * bruchWert(quoten[i]), 0),
  chance: ({ p }) => bayes(p, 0.5, 0.5, 0) / (1 - p),
  lq: ({ se, sp }) => se / (1 - sp),
  chance_nach: ({ p, se, sp, t }) => { const P = bayes(p, se, sp, t); return P / (1 - P); },
  wkt_aus_chance: ({ p, se, sp, t }) => bayes(p, se, sp, t),
  untere: ({ a, b }) => Math.max(0, a + b - 1),
  obere: ({ a, b }) => Math.min(a, b),
  wuerfelpaar: ({ ereignisse }) => { let z = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (ereignisse.every((e) => PRAED2[e](a, b))) z++; return z / 36; },
  binom_frak: ({ n, z, nn, k }) => Bb(n, z / nn, k),
  erwartung: ({ xs, ps }) => xs.reduce((s, x, i) => s + x * ps[i], 0),
  // Varianz über E(X²) − E(X)² — ein anderer Weg als die Seite (Summe der Abweichungsquadrate).
  varianz: ({ xs, ps }) => xs.reduce((s, x, i) => s + x * x * ps[i], 0) - xs.reduce((s, x, i) => s + x * ps[i], 0) ** 2,
  sigma: (g) => Math.sqrt(ARTEN.varianz(g)),
  nck: ({ n, k }) => binom(n, k),
  B: ({ n, p, k }) => Bb(n, p, k),
  F: ({ n, p, k }) => Fb(n, p, k),
  F_ge: ({ n, p, k }) => Pb(n, p, k, n),
  F_zw: ({ n, p, a, b }) => Pb(n, p, a, b),
  F_gegen: ({ n, p, k }) => Pb(n, p, k + 1, n),
  mu: ({ n, p }) => n * p,
  sigma_bin: ({ n, p }) => sig(n, p),
  varianz_bin: ({ n, p }) => n * p * (1 - p),
  n_mind: ({ p, alpha }) => Math.ceil(Math.log(1 - alpha) / Math.log(1 - p) - 1e-12),
  mind1: ({ p, n }) => 1 - Bb(n, p, 0),
  hyper: ({ N, K, n, k }) => (binom(K, k) * binom(N - K, n - k)) / binom(N, n),
  zwert: ({ x, mu, s }) => (x - mu) / s,
  phi: ({ z }) => phi(z),
  Phi: ({ z }) => Phi(z),
  Phi_gegen: ({ z }) => Phi(-z),
  hoehe_std: ({ n, p, k }) => sig(n, p) * Bb(n, p, k),
  lokal: ({ n, p, k }) => phi((k - n * p) / sig(n, p)) / sig(n, p),
  global_le: ({ n, p, k }) => Phi((k + 0.5 - n * p) / sig(n, p)),
  global_ge: ({ n, p, k }) => Phi((n * p - k + 0.5) / sig(n, p)),
  global_zw: ({ n, p, a, b }) => Phi((b + 0.5 - n * p) / sig(n, p)) - Phi((a - 0.5 - n * p) / sig(n, p)),
  n_platz: ({ p }) => (9 * (1 - p)) / p,
  // Ganzzahlig: p = z/m als Dezimalbruch, n · z · (m − z) > 9 · m².
  n_laplace: ({ p }) => { const st = (String(p).split(".")[1] || "").length, m = 10 ** st, z = Math.round(p * m); let n = 1; while (n * z * (m - z) <= 9 * m * m) n++; return n; },
  normal_le: ({ mu, s, c }) => Phi((c - mu) / s),
  normal_zw: ({ mu, s, a, b }) => Phi((b - mu) / s) - Phi((a - mu) / s),
  grenze: ({ mu, s, z }) => mu + z * s,
  mu_aus: ({ c, z, s }) => c - z * s,
  dichte_c: ({ L }) => 1 / simpson((x) => x, 0, L),
  stetig_P: ({ L, a, b }) => simpson((x) => (2 * x) / (L * L), a, b),
  stetig_E: ({ L }) => simpson((x) => (x * 2 * x) / (L * L), 0, L),
  umg_lo: ({ n, p, c }) => n * p - c * sig(n, p),
  umg_hi: ({ n, p, c }) => n * p + c * sig(n, p),
  innen_lo: ({ n, p, c }) => Math.ceil(n * p - c * sig(n, p) - 1e-9),
  innen_hi: ({ n, p, c }) => Math.floor(n * p + c * sig(n, p) + 1e-9),
  aussen_lo: ({ n, p, c }) => Math.round(n * p - c * sig(n, p)),
  aussen_hi: ({ n, p, c }) => Math.round(n * p + c * sig(n, p)),
  Pb: ({ n, p, a, b }) => Pb(n, p, a, b),
  sigma_h: ({ n, p }) => sig(n, p) / n,
  ph_lo: ({ n, p, c }) => (n * p - c * sig(n, p)) / n,
  ph_hi: ({ n, p, c }) => (n * p + c * sig(n, p)) / n,
  n_sigma_h: ({ p, s }) => (p * (1 - p)) / (s * s),
  ki_halb: ({ h, n, c }) => c * Math.sqrt((h * (1 - h)) / n),
  ki_halb_falsch: ({ h, n, c }) => c * Math.sqrt(h * (1 - h) * n),
  ki_lo: ({ h, n, c }) => h - c * Math.sqrt((h * (1 - h)) / n),
  ki_hi: ({ h, n, c }) => h + c * Math.sqrt((h * (1 - h)) / n),
  ki_genau_lo: ({ h, n, c }) => kiGrenzen(h, n, c).pu,
  ki_genau_hi: ({ h, n, c }) => kiGrenzen(h, n, c).po,
  ki_a: ({ n, c }) => 1 + (c * c) / n,
  ki_b: ({ h, n, c }) => 2 * h + (c * c) / n,
  umfang_roh: ({ c, h, d }) => (c * c * h * (1 - h)) / (d * d),
  // Gesucht statt umgeformt: das kleinste n, bei dem die halbe Breite höchstens d ist.
  umfang: ({ c, h, d }) => { let n = 1; while (c * Math.sqrt((h * (1 - h)) / n) > d + 1e-12) n++; return n; },
  g_rechts: ({ n, p, alpha }) => { let g = 0; while (Pb(n, p, g, n) > alpha) g++; return g; },
  g_links: ({ n, p, alpha }) => { let g = -1; while (g + 1 <= n && Fb(n, p, g + 1) <= alpha) g++; return g; },
  g_normal: ({ n, p, z }) => Math.ceil(n * p + z * sig(n, p) + 0.5),
};

// Aufgezählte Mengen: was gemeint ist, und wie die Prüfung es selbst bildet.
const PRAED = { gerade: (z) => z % 2 === 0, primzahl: (z) => [2, 3, 5, 7].includes(z), teilbar3: (z) => z % 3 === 0, mind6: (z) => z >= 6 };
function erwarteteMenge(art) {
  if (art === "muenze2") return ["W", "Z"].flatMap((a) => ["W", "Z"].map((b) => a + b));
  if (art === "urne3_ohne") return ["r", "b", "g"].flatMap((a) => ["r", "b", "g"].filter((b) => b !== a).map((b) => a + b));
  if (art === "paritaet") return ["g", "u"];
  const m = art.match(/^(\d+)-(\d+):(.+)$/);
  if (!m) return null;
  const preds = m[3].split("&").map((p) => PRAED[p]);
  const r = [];
  for (let z = +m[1]; z <= +m[2]; z++) if (preds.every((p) => p(z))) r.push(String(z));
  return r;
}

// Deutsche Zahl aus dem Text (mit Tausenderpunkt, Komma, echtem Minus).
const zahl = (s) => Number(String(s).replace(/−/g, "-").replace(/\.(?=\d{3}(?!\d))/g, "").replace(",", "."));
const ZAHL = /−?\d{1,3}(?:\.\d{3})+(?:,\d+)?|−?\d+(?:,\d+)?/g;
const zahlenIn = (t) => (t.match(ZAHL) || []).map(zahl);
const flach = (v) => (Array.isArray(v) ? v.flatMap(flach) : [v]);
// Zeichenbestand ohne Leerraum und Trennstrich (wie bei den Termblättern): pdftotext liest SVG-Beschriftungen ohne
// Leerzeichen und setzt am Zeilenende getrennte Wörter zusammen.
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

function seiteLesen(k) {
  const t = fs.readFileSync(path.join(EINHEIT, ORDNER[k], "index.html"), "utf8");
  const titel = (t.match(/<h1>([^<]+)<\/h1>/) || [])[1];
  const abschnitte = [];
  for (const m of t.matchAll(/<section class="card([^"]*)" id="(sec-[^"]+)"([\s\S]*?)<\/section>/g)) {
    const h2 = (m[3].match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "";
    const nr = h2.replace(/<[^>]+>/g, "").match(/^\s*(\d+)\./);
    if (!nr) continue;
    // Überschriften der Achtung-Kästen als Klartext (die Überschrift kann selbst Spans enthalten).
    const achtung = [];
    for (const a of m[3].matchAll(/class="achtung-box"[^>]*>\s*<span class="box-label">/g)) {
      let i = a.index + a[0].length, tiefe = 1;
      const start = i;
      while (tiefe) {
        const auf = m[3].indexOf("<span", i), zu = m[3].indexOf("</span>", i);
        if (auf !== -1 && auf < zu) { tiefe++; i = auf + 5; } else { tiefe--; i = zu + 7; }
      }
      achtung.push(m[3].slice(start, i - 7).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim());
    }
    abschnitte.push({ id: m[2], nr: +nr[1], lk: m[1].includes("leistungskurs-teil"), achtung });
  }
  return { titel, abschnitte };
}

// Alles, was die Prüfung aus einem geladenen Blatt braucht.
function auslesen() {
  const mm = 96 / 25.4;
  const seiten = [...document.querySelectorAll(".blatt")].map((blatt) => {
    const st = getComputedStyle(blatt), r = blatt.getBoundingClientRect();
    const innen = { oben: r.top + parseFloat(st.paddingTop), unten: r.bottom - parseFloat(st.paddingBottom), rechts: r.right - parseFloat(st.paddingRight) };
    const kopf = blatt.querySelector(".kopf");
    return {
      hoehe: r.height / mm, innen, letztes: blatt.lastElementChild.getBoundingClientRect().bottom,
      zuBreit: [...blatt.querySelectorAll("table, figure, .teile, .neben, svg")].filter((e) => e.getBoundingClientRect().right > innen.rechts + 0.5).map((e) => e.textContent.trim().slice(0, 40)),
      felder: [...blatt.querySelectorAll(".feld")].map((f) => f.getBoundingClientRect().height / mm),
      kopfText: kopf ? kopf.innerText.replace(/\s+/g, " ").trim() : "", kopfHoehe: kopf ? kopf.getBoundingClientRect().height / mm : 99,
      kopfSchrift: kopf ? parseFloat(getComputedStyle(kopf).fontSize) : 99,
    };
  });
  const bruchAus = (el) => { const b = [...el.querySelectorAll(".bruch")].pop(); return b ? [+b.querySelector(".z").textContent, +b.querySelector(".n").textContent] : null; };
  const aufgaben = [...document.querySelectorAll(".aufgabe")].map((a) => ({
    nr: +a.dataset.nr, abschnitt: a.dataset.abschnitt.split(" "), lk: a.classList.contains("lk"),
    marke: !!a.querySelector("h2 .lk-marke"), titel: a.querySelector("h2").childNodes[1].textContent.trim(),
    text: a.innerText.replace(/\s+/g, " "),
    werte: [...a.querySelectorAll(".w")].map((w) => ({
      art: w.dataset.art, g: JSON.parse(w.dataset.gegeben), stellen: +(w.dataset.stellen || 4), prozent: w.dataset.prozent === "1",
      zwischen: (w.dataset.zwischen || "").split(" ").filter(Boolean), text: w.innerText.replace(/\s+/g, " ").trim(),
      bruch: w.classList.contains("wb") ? bruchAus(w) : null, falsch: w.classList.contains("fw"),
      rArt: w.dataset.richtigArt, rG: w.dataset.richtigGegeben ? JSON.parse(w.dataset.richtigGegeben) : null,
    })),
    mengen: [...a.querySelectorAll(".menge")].map((m) => ({
      art: m.dataset.art, elemente: m.textContent.replace(/[{}]/g, "").split(",").map((x) => x.trim()).filter(Boolean),
      anzahl: m.nextElementSibling && m.nextElementSibling.classList.contains("anzahl") ? +m.nextElementSibling.textContent : null,
    })),
    baeume: [...a.querySelectorAll("svg[data-baum]")].map((s) => ({
      falsch: s.dataset.falsch === "1",
      aeste: [...s.querySelectorAll("[data-ast]")].map((e) => ({ ast: e.dataset.ast, p: +e.dataset.p, leer: e.dataset.leer === "1", text: e.textContent.trim() })),
      pfade: [...s.querySelectorAll("[data-pfad]")].map((e) => ({ pfad: e.dataset.pfad, p: +e.dataset.p, leer: e.dataset.leer === "1", text: e.textContent.trim() })),
    })),
    histogramme: [...a.querySelectorAll("svg[data-histogramm]")].map((s) => ({
      n: +s.dataset.n, p: +s.dataset.p, skala: +s.dataset.skala, unten: +s.dataset.unten,
      saeulen: [...s.querySelectorAll("rect[data-k]")].map((r) => ({ k: +r.dataset.k, h: +r.getAttribute("height"), y: +r.getAttribute("y"), markiert: r.dataset.markiert === "1" })),
    })),
    tafeln: [...a.querySelectorAll("table.vft")].map((t) => [...t.querySelectorAll("td[data-zelle]")].map((z) => ({
      zelle: z.dataset.zelle, wert: +z.dataset.wert, leer: z.classList.contains("leer"), text: z.innerText.replace(/\s+/g, " ").trim(), bruch: bruchAus(z),
    }))),
    diag: [...a.querySelectorAll(".diag")].map((d) => ({ abschnitt: d.dataset.abschnitt, achtung: d.dataset.achtung || null, text: d.innerText.replace(/\s+/g, " ") })),
    html: a.innerHTML,
  }));
  return { seiten, aufgaben, text: [...document.querySelectorAll(".blatt")].map((b) => b.innerText).join("\n"), schrift: parseFloat(getComputedStyle(document.body).fontSize) };
}

// Ein angezeigter Wert: „≈ 0,1624“, „= 5“, „16,24 %“, „28,24“ — Zahl und Zeichen.
function angezeigt(w) {
  const m = w.text.match(/^([=≈])?\s*(−?[\d.]+(?:,\d+)?)/);
  return m ? { zeichen: m[1] || null, zahl: zahl(m[2]) } : null;
}

(async () => {
  // ---- Blätter neu erzeugen ----
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-st-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/st-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: st-arbeitsblaetter.py bricht ab — ${(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "st-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
  pruefe(liste.length === 16, `Skript: ${liste.length} Blätter statt 16`);

  const browser = await starteBrowser();
  const page = await neueSeite(browser, { breite: 794, hoehe: 1123 });
  const mm = 96 / 25.4;

  for (const k of THEMEN) {
    if (!ok) break;
    const wo = `Thema ${k}`;
    const S = seiteLesen(k);
    const blaetter = { a: liste.find(([h]) => h === `arbeitsblatt-st${k}.html`), l: liste.find(([h]) => h === `arbeitsblatt-st${k}-loesung.html`) };
    pruefe(!!blaetter.a && !!blaetter.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!blaetter.a || !blaetter.l) continue;
    const ziel = `mathematik/mss13/01-wahrscheinlichkeitsrechnung/${ORDNER[k]}`;
    pruefe(blaetter.a[1] === `${ziel}/arbeitsblatt.pdf` && blaetter.l[1] === `${ziel}/arbeitsblatt-loesung.pdf`, `${wo}: falsches Ziel ${blaetter.a[1]}`);

    const lies = async (datei, natuerlich) => {
      await page.emulateMedia({ media: "print" });
      await page.goto("file://" + path.join(aus, datei), { waitUntil: "networkidle" });
      if (natuerlich) await page.addStyleTag({ content: ".feld, .aufgabe.waechst { flex-grow: 0 !important; }" });
      return page.evaluate(auslesen);
    };
    const A = await lies(blaetter.a[0], false), L = await lies(blaetter.l[0], false);
    const An = await lies(blaetter.a[0], true), Ln = await lies(blaetter.l[0], true);
    await page.emulateMedia({ media: "screen" });
    const aufgabeA = (nr) => A.aufgaben.find((x) => x.nr === nr), aufgabeL = (nr) => L.aufgaben.find((x) => x.nr === nr);

    // ---------- abdeckung ----------
    if (teil("abdeckung")) {
      const gk = S.abschnitte.filter((s) => !s.lk), lk = S.abschnitte.filter((s) => s.lk);
      pruefe(S.abschnitte.every((s, i) => s.nr === i + 1) && lk.every((s) => s.nr > gk.length), `${wo}: Abschnitte der Seite nicht fortlaufend, LK nicht am Ende`);
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        const nr = B.aufgaben.map((x) => x.nr);
        pruefe(JSON.stringify(nr) === JSON.stringify(nr.map((_, i) => i + 1)), `${wo}, ${art}: Aufgaben nicht fortlaufend nummeriert (${nr})`);
        for (const s of S.abschnitte) {
          const zu = B.aufgaben.filter((x) => x.abschnitt.length === 1 && x.abschnitt[0] === s.id);
          pruefe(zu.length === 1 && zu[0].nr === s.nr, `${wo}, ${art}: Abschnitt ${s.nr} (${s.id}) hat nicht genau eine Aufgabe ${s.nr}`);
          if (zu.length === 1) {
            pruefe(zu[0].lk === s.lk && zu[0].marke === s.lk, `${wo}, ${art}: Aufgabe ${s.nr} ${s.lk ? "zu einem LK-Abschnitt ohne" : "zu einem GK-Abschnitt mit"} LK-Rahmen oder -Marke`);
          }
        }
        const letzte = B.aufgaben[B.aufgaben.length - 1];
        pruefe(letzte && letzte.titel === "Finde den Fehler" && letzte.nr === S.abschnitte.length + 1, `${wo}, ${art}: „Finde den Fehler“ steht nicht am Schluss`);
        if (letzte) {
          pruefe(letzte.abschnitt.length >= 2 && letzte.abschnitt.every((id) => gk.some((s) => s.id === id)) && !letzte.lk, `${wo}, ${art}: „Finde den Fehler“ fragt nicht nur Grundkurs-Abschnitte ab (${letzte.abschnitt})`);
        }
        pruefe(B.aufgaben.length === S.abschnitte.length + 1, `${wo}, ${art}: ${B.aufgaben.length} Aufgaben statt ${S.abschnitte.length + 1}`);
      }
      for (const a of A.aufgaben) {
        const l = aufgabeL(a.nr);
        pruefe(!!l && l.titel === a.titel && l.abschnitt.join() === a.abschnitt.join(), `${wo}: Aufgabe ${a.nr} ist auf dem Lösungsblatt anders (${l && l.titel})`);
      }
      const fehler = A.aufgaben[A.aufgaben.length - 1];
      pruefe(fehler && (fehler.text.match(/\b[a-d]\)/g) || []).length >= 3, `${wo}: „Finde den Fehler“ hat weniger als drei Fehlerbeispiele`);
    }

    // Zahlen, auf die sich eine Rechnung in Aufgabe nr stützen darf (siehe „werte“).
    const vorratFuer = (nr, tiefe = 0) => {
      const aA = aufgabeA(nr), aL = aufgabeL(nr);
      if (!aA || !aL) return [];
      const v = zahlenIn(aA.text);
      for (const a of [aA, aL]) {
        for (const w of a.werte) if (ARTEN[w.art]) v.push(ARTEN[w.art](w.g));
        for (const b of a.baeume) for (const e of [...b.aeste, ...b.pfade]) {
          v.push(e.p);
          if (!e.leer && e.text.includes("/")) v.push(...e.text.split("=").pop().split("/").map(Number));
        }
        for (const t of a.tafeln) for (const c of t) { v.push(c.wert); if (c.bruch) v.push(...c.bruch); }
        for (const m of a.mengen) v.push(m.elemente.length);
      }
      if (tiefe === 0) for (const m of aA.text.matchAll(/Aufgabe (\d+)/g)) if (+m[1] !== nr) v.push(...vorratFuer(+m[1], 1));
      return v;
    };

    // ---------- werte ----------
    if (teil("werte")) {
      let n = 0;
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        for (const a of B.aufgaben) {
          for (const w of a.werte) {
            n++;
            const was = `${wo}, ${art}, Aufgabe ${a.nr}: ${w.art}(${JSON.stringify(w.g)}) „${w.text}“`;
            if (!ARTEN[w.art]) { pruefe(false, `${was}: unbekannte Rechenart`); continue; }
            const v = ARTEN[w.art](w.g);
            pruefe(Number.isFinite(v), `${was}: nicht berechenbar`);
            if (w.bruch) {
              pruefe(Math.abs(w.bruch[0] / w.bruch[1] - v) < 1e-12, `${was}: Bruch ${w.bruch.join("/")} ist nicht ${v}`);
              pruefe(w.text.startsWith("="), `${was}: ein Bruch ist genau — es gehört „=“ davor`);
            } else {
              const z = angezeigt(w);
              if (!z) { pruefe(false, `${was}: keine Zahl lesbar`); continue; }
              const f = w.prozent ? 100 : 1, x = v * f, eps = 0.5 * 10 ** -w.stellen + 1e-9;
              pruefe(Math.abs(z.zahl - x) <= eps, `${was}: angezeigt ${z.zahl}, gerechnet ${x}`);
              const genau = Math.abs(Math.round(x * 10 ** w.stellen) / 10 ** w.stellen - x) < 1e-9 * Math.max(1, Math.abs(x));
              if (z.zeichen) pruefe((z.zeichen === "=") === genau, `${was}: „${z.zeichen}“ vor einem ${genau ? "genauen" : "gerundeten"} Wert`);
              if (w.falsch) {
                const r = ARTEN[w.rArt](w.rG) * f;
                pruefe(Math.abs(z.zahl - r) > eps, `${was}: das Fehlerbeispiel trifft den richtigen Wert ${r} — es wäre kein Fehler`);
              }
            }
            if (w.falsch && w.bruch) {
              const r = ARTEN[w.rArt](w.rG);
              pruefe(Math.abs(w.bruch[0] / w.bruch[1] - r) > 1e-9, `${was}: das Fehlerbeispiel ist richtig`);
            }
            // Jede Angabe steht in der Aufgabe — oder ist selbst ein geprüftes Zwischenergebnis derselben Aufgabe (ein
            // gerechneter Wert, ein Ast, eine Zelle, die Anzahl einer Menge) oder steht in einer Aufgabe, auf die sie verweist
            // („Aufgabe 3“). Angaben in data-zwischen dürfen außerdem im Text ihrer Lösung stehen.
            const vorrat = vorratFuer(a.nr), lText = zahlenIn((aufgabeL(a.nr) || {}).text || "");
            for (const [schl, wert] of Object.entries(w.g)) {
              for (const x of flach(wert)) {
                if (typeof x === "string" && !x.includes("/") && Number.isNaN(Number(x))) continue;   // Namen (Ereignisse)
                const t = bruchWert(x);
                const kandidaten = typeof x === "string" && x.includes("/") ? [[t], x.split("/").map(Number)] : [[t]];
                // Das Vorzeichen steht oft im Wort („nur 5 % darunter“, „μ − 2σ“) statt an der Zahl.
                const im = (liste, y) => liste.some((z) => [z, -z].some((u) => Math.abs(u - y) < 1e-9 || Math.abs(u / 100 - y) < 1e-9 || Math.abs(u - y / 100) < 1e-9));
                const da = kandidaten.some((ks) => ks.every((y) => im(vorrat, y) || (w.zwischen.includes(schl) && im(lText, y))));
                pruefe(da, `${was}: die Angabe ${schl} = ${x} steht nicht in der Aufgabe${w.zwischen.includes(schl) ? " oder ihrer Lösung" : ""}`);
              }
            }
          }
        }
      }
      pruefe(n >= 15, `${wo}: nur ${n} gerechnete Werte gefunden`);
      // Jedes Fehlerbeispiel des Arbeitsblatts wird auf dem Lösungsblatt richtiggestellt (dort steht der richtige Wert).
      const fA = A.aufgaben[A.aufgaben.length - 1], fL = L.aufgaben[L.aufgaben.length - 1];
      for (const w of (fA ? fA.werte : []).filter((x) => x.falsch)) {
        const r = ARTEN[w.rArt](w.rG);
        const da = (fL ? fL.werte : []).some((x) => !x.falsch && Math.abs(ARTEN[x.art](x.g) - r) < 1e-9);
        pruefe(da, `${wo}: Fehlerbeispiel ${w.art} — der richtige Wert ${r} steht nicht im Lösungsblatt`);
      }
    }

    // ---------- figuren ----------
    if (teil("figuren")) {
      const leseP = (t) => (t.includes("/") ? t.split("/").map(Number).reduce((z, n) => z / n) : zahl(t));
      const stellenVon = (t) => (t.includes(",") ? t.split(",")[1].length : 0);
      for (const a of L.aufgaben) {
        const aA = aufgabeA(a.nr);
        // Baumdiagramme
        for (const [i, b] of a.baeume.entries()) {
          const was = `${wo}, Aufgabe ${a.nr}, Baum ${i + 1}`;
          const knoten = new Map();
          for (const e of b.aeste) {
            const eltern = e.ast.includes("/") ? e.ast.split("/")[0] : "";
            knoten.set(eltern, (knoten.get(eltern) || 0) + e.p);
            if (!e.leer) {
              const t = leseP(e.text);
              const genau = e.text.includes("/") ? 1e-12 : 0.5 * 10 ** -stellenVon(e.text) + 1e-12;
              pruefe(Math.abs(t - e.p) <= genau, `${was}: Ast ${e.ast} beschriftet mit ${e.text}, gezeichnet ${e.p}`);
            }
          }
          pruefe(knoten.size >= 3, `${was}: kein zweistufiger Baum`);
          for (const [eltern, s] of knoten) pruefe(Math.abs(s - 1) < 1e-9, `${was}: am Knoten „${eltern || "Wurzel"}“ ergeben die Äste ${s}`);
          for (const p of b.pfade) {
            const [x, y] = p.pfad.split("/");
            const e1 = b.aeste.find((e) => e.ast === x), e2 = b.aeste.find((e) => e.ast === p.pfad);
            pruefe(!!e1 && !!e2 && Math.abs(e1.p * e2.p - p.p) < 1e-12, `${was}: Pfad ${p.pfad} ist nicht das Produkt seiner Äste`);
            if (!p.leer) {
              const t = p.text.split("=").pop().trim();
              pruefe(Math.abs(leseP(t) - p.p) <= (t.includes("/") ? 1e-12 : 0.5 * 10 ** -stellenVon(t) + 1e-12), `${was}: Pfad ${p.pfad} „${p.text}“ ist nicht ${p.p}`);
            }
          }
        }
        // Bäume des Arbeitsblatts: absichtlich falsche müssen falsch sein, die übrigen stimmen mit dem Lösungsblatt überein.
        const richtigeA = (aA ? aA.baeume : []).filter((b) => !b.falsch);
        for (const b of (aA ? aA.baeume : []).filter((x) => x.falsch)) {
          const knoten = new Map();
          for (const e of b.aeste) { const el = e.ast.includes("/") ? e.ast.split("/")[0] : ""; knoten.set(el, (knoten.get(el) || 0) + e.p); }
          pruefe([...knoten.values()].some((s) => Math.abs(s - 1) > 1e-6), `${wo}, Aufgabe ${a.nr}: der „falsche“ Baum ist gar nicht falsch`);
        }
        for (const [i, b] of richtigeA.entries()) {
          const gegen = a.baeume[i];
          pruefe(!!gegen, `${wo}, Aufgabe ${a.nr}: Baum ${i + 1} des Arbeitsblatts fehlt auf dem Lösungsblatt`);
          if (!gegen) continue;
          for (const e of b.aeste) {
            const l = gegen.aeste.find((x) => x.ast === e.ast);
            pruefe(!!l && Math.abs(l.p - e.p) < 1e-12 && (e.leer || e.text === l.text), `${wo}, Aufgabe ${a.nr}: Ast ${e.ast} auf Arbeits- und Lösungsblatt verschieden`);
          }
        }
        // Vierfeldertafeln
        for (const [i, t] of a.tafeln.entries()) {
          const was = `${wo}, Aufgabe ${a.nr}, Tafel ${i + 1}`;
          const z = Object.fromEntries(t.map((c) => [c.zelle, c]));
          const v = (r, s) => z[`${r},${s}`].wert;
          for (const r of [0, 1, 2]) pruefe(Math.abs(v(r, 0) + v(r, 1) - v(r, 2)) < 1e-9, `${was}: Zeile ${r + 1} ergibt nicht ihre Summe`);
          for (const s of [0, 1, 2]) pruefe(Math.abs(v(0, s) + v(1, s) - v(2, s)) < 1e-9, `${was}: Spalte ${s + 1} ergibt nicht ihre Summe`);
          for (const c of t) {
            const gezeigt = c.bruch ? c.bruch[0] / c.bruch[1] : zahl(c.text);
            const eps = c.bruch ? 1e-12 : 0.5 * 10 ** -stellenVon(c.text) + 1e-12;
            pruefe(Math.abs(gezeigt - c.wert) <= eps, `${was}: Zelle ${c.zelle} zeigt „${c.text}“, gemeint ${c.wert}`);
          }
          const tA = (aA ? aA.tafeln : [])[i];
          if (tA) for (const c of tA) {
            const l = z[c.zelle];
            pruefe(Math.abs(l.wert - c.wert) < 1e-12 && (c.leer || c.text === l.text), `${was}: Zelle ${c.zelle} auf Arbeits- und Lösungsblatt verschieden`);
          }
        }
        // Histogramme: Säulenhöhe ∝ B(n; p; k); markiert ist genau der Ablehnungsbereich aus der Lösung.
        for (const h of [...a.histogramme, ...(aA ? aA.histogramme : [])]) {
          const was = `${wo}, Aufgabe ${a.nr}, Histogramm B(${h.n}; ${h.p})`;
          for (const s of h.saeulen) pruefe(Math.abs(s.h / h.skala - Bb(h.n, h.p, s.k)) < 1e-6 && Math.abs(s.y + s.h - h.unten) < 1e-3, `${was}: Säule ${s.k} nicht so hoch wie B(${h.n}; ${h.p}; ${s.k})`);
          const markiert = h.saeulen.filter((s) => s.markiert).map((s) => s.k);
          if (markiert.length) {
            const g = a.werte.find((w) => w.art === "g_rechts");
            const gS = g ? ARTEN.g_rechts(g.g) : NaN;
            pruefe(markiert.join() === h.saeulen.filter((s) => s.k >= gS).map((s) => s.k).join(), `${was}: markiert ${markiert[0]}…${markiert[markiert.length - 1]}, Ablehnungsbereich ab ${gS}`);
          }
        }
        // Aufgezählte Mengen
        for (const m of a.mengen) {
          const soll = erwarteteMenge(m.art);
          pruefe(!!soll && soll.slice().sort().join() === m.elemente.slice().sort().join() && new Set(m.elemente).size === m.elemente.length,
            `${wo}, Aufgabe ${a.nr}: Menge ${m.art} ist {${m.elemente}} statt {${soll}}`);
          if (m.anzahl !== null) pruefe(m.anzahl === m.elemente.length, `${wo}, Aufgabe ${a.nr}: |Menge| = ${m.anzahl}, aufgezählt sind ${m.elemente.length}`);
        }
      }
    }

    // ---------- diagnose ----------
    if (teil("diagnose")) {
      const genannt = new Set();
      for (const a of L.aufgaben) {
        pruefe(a.diag.length >= 1, `${wo}, Aufgabe ${a.nr}: keine Auswertungszeile`);
        for (const d of a.diag) {
          const s = S.abschnitte.find((x) => x.id === d.abschnitt);
          pruefe(!!s && a.abschnitt.includes(d.abschnitt), `${wo}, Aufgabe ${a.nr}: Auswertung nennt ${d.abschnitt}, der nicht zur Aufgabe gehört`);
          if (!s) continue;
          pruefe(new RegExp(`Abschnitt ${s.nr}\\b`).test(d.text), `${wo}, Aufgabe ${a.nr}: Auswertung „${d.text}“ nennt nicht Abschnitt ${s.nr}`);
          if (d.achtung) {
            pruefe(s.achtung.includes(d.achtung) && /Achtung-Kasten/.test(d.text), `${wo}, Aufgabe ${a.nr}: Achtung-Kasten „${d.achtung}“ steht nicht in Abschnitt ${s.nr}`);
            genannt.add(d.achtung);
          }
        }
      }
      for (const s of S.abschnitte) for (const t of s.achtung) pruefe(genannt.has(t), `${wo}: der Achtung-Kasten „${t}“ (Abschnitt ${s.nr}) kommt in keiner Auswertung vor`);
    }

    // ---------- vorgriff ----------
    if (teil("vorgriff")) {
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        for (const a of B.aufgaben) {
          const t = a.html.replace(/<span class="ab">[\s\S]*?<\/span>/g, "");
          for (const [thema, muster] of Object.entries(AB_THEMA)) {
            if (+thema <= k) continue;
            for (const m of muster) pruefe(!m.test(t), `${wo}, ${art}, Aufgabe ${a.nr}: Stoff aus Thema ${thema} (${m})`);
          }
          if (!a.lk) for (const m of NUR_LK[k]) pruefe(!m.test(t), `${wo}, ${art}, Aufgabe ${a.nr}: Grundkurs-Aufgabe mit Leistungskurs-Stoff (${m})`);
        }
        pruefe(!/Bigalke|Köhler/.test(B.text), `${wo}, ${art}: nennt den Buchnamen`);
      }
    }

    // ---------- layout ----------
    if (teil("layout")) {
      for (const [art, voll, nat] of [["Arbeitsblatt", A, An], ["Lösungsblatt", L, Ln]]) {
        pruefe(art === "Arbeitsblatt" ? voll.seiten.length === 2 : voll.seiten.length >= 1 && voll.seiten.length <= 2, `${wo}, ${art}: ${voll.seiten.length} Seiten`);
        for (const [i, s] of voll.seiten.entries()) {
          const ns = nat.seiten[i], was = `${wo}, ${art}, Seite ${i + 1}`;
          pruefe(Math.abs(s.hoehe - 297) < 0.3, `${was}: ${s.hoehe.toFixed(1)} mm hoch statt 297 mm`);
          pruefe(ns.letztes <= ns.innen.unten + 0.5, `${was}: der Inhalt ist ${((ns.letztes - ns.innen.unten) / mm).toFixed(1)} mm zu lang — der Druck schnitte ab`);
          pruefe(s.zuBreit.length === 0, `${was}: ragt seitlich hinaus — ${s.zuBreit.join(" | ")}`);
          pruefe(s.kopfHoehe <= 5 && s.kopfSchrift <= 0.85 * voll.schrift, `${was}: die Kopfzeile ist nicht schmal und klein (${s.kopfHoehe.toFixed(1)} mm, ${s.kopfSchrift.toFixed(1)} px)`);
          pruefe(s.kopfText.startsWith(`Wahrscheinlichkeitsrechnung · Thema ${k} · ${S.titel}`), `${was}: Kopfzeile „${s.kopfText}“`);
          if (art === "Arbeitsblatt") {
            pruefe(Math.abs(s.letztes - s.innen.unten) < 1.5, `${was}: unter der letzten Aufgabe bleiben ${((s.innen.unten - s.letztes) / mm).toFixed(1)} mm frei`);
            pruefe(s.felder.length >= 2 && s.felder.every((f) => f >= 8 - 0.2), `${was}: ein Kästchenfeld ist niedriger als 8 mm (${s.felder.map((f) => f.toFixed(1)).join(", ")})`);
            pruefe(i > 0 || (s.kopfText.includes("Datum:") && !/Name/.test(s.kopfText)), `${was}: kein Datumsfeld in der Kopfzeile`);
          } else {
            pruefe(s.kopfText.endsWith("Lösungen und Auswertung"), `${was}: Kopfzeile ohne „Lösungen und Auswertung“`);
          }
        }
        pruefe(voll.schrift >= 9 * 96 / 72, `${wo}, ${art}: Grundschrift ${voll.schrift.toFixed(1)} px — kleiner als 9 pt`);
      }
    }

    // ---------- pdf ----------
    if (teil("pdf")) {
      for (const [art, [, zielPdf], B] of [["Arbeitsblatt", blaetter.a, A], ["Lösungsblatt", blaetter.l, L]]) {
        const p = path.join(WURZEL, zielPdf);
        if (!fs.existsSync(p)) { pruefe(false, `${wo}: ${zielPdf} fehlt — bauen: node tools/arbeitsblatt/blatt.js st`); continue; }
        const info = execFileSync("pdfinfo", [p], { encoding: "utf8" });
        const seiten = Number((info.match(/Pages:\s+(\d+)/) || [])[1]);
        const [b, h] = (info.match(/Page size:\s+([\d.]+) x ([\d.]+)/) || []).slice(1).map(Number);
        pruefe(seiten === B.seiten.length, `${wo}, ${art}: ${seiten} PDF-Seiten statt ${B.seiten.length}`);
        pruefe(Math.abs(b - 595.3) < 1.5 && Math.abs(h - 841.9) < 1.5, `${wo}, ${art}: Seitengröße ${b} × ${h} pt statt DIN A4 hoch`);
        const text = execFileSync("pdftotext", [p, "-"], { encoding: "utf8" });
        const zp = zeichen(text), zh = zeichen(B.text);
        const zaehle = (z) => [...z].reduce((m, c) => m.set(c, (m.get(c) || 0) + 1), new Map());
        const mp = zaehle(zp), mh = zaehle(zh);
        const unterschied = [...new Set([...mp.keys(), ...mh.keys()])].filter((c) => mp.get(c) !== mh.get(c)).map((c) => `„${c}“ ${mh.get(c) || 0}→${mp.get(c) || 0}`);
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js st`);
        const bbox = execFileSync("pdftotext", ["-f", "1", "-l", "1", "-bbox", p, "-"], { encoding: "utf8" });
        const worte = [...bbox.matchAll(/<word xMin="[\d.]+" yMin="([\d.]+)" xMax="[\d.]+" yMax="([\d.]+)">([^<]*)<\/word>/g)].map((m) => ({ y0: +m[1], y1: +m[2], w: m[3] }));
        const anker = worte.find((w) => w.w === (art === "Arbeitsblatt" ? "Datum:" : "Lösungen"));
        pruefe(!!anker && anker.y1 <= 34, `${wo}, ${art}: Kopfzeile im PDF nicht gefunden oder nicht schmal`);
      }
    }

    // ---------- verweise ----------
    if (teil("verweise")) {
      const frag = fs.readFileSync(path.join(EINHEIT, ORDNER[k], "lehrkraefte.html"), "utf8");
      const diagnose = (frag.split("<h3>Diagnose und Rückmeldung</h3>")[1] || "").split("<h3>")[0];
      for (const [art, datei] of [["Arbeitsblatt", "arbeitsblatt.pdf"], ["Lösungsblatt", "arbeitsblatt-loesung.pdf"]]) {
        pruefe(new RegExp(`<a href="${datei}" download>`).test(diagnose), `${wo}: „Diagnose und Rückmeldung“ bietet das ${art} (${datei}) nicht an`);
        const p = path.join(EINHEIT, ORDNER[k], datei);
        pruefe(fs.existsSync(p) && fs.readFileSync(p).subarray(0, 5).toString("latin1") === "%PDF-", `${wo}: ${datei} fehlt oder ist kein PDF`);
      }
      await oeffne(page, "/index.html");
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["mathematik", "mss13", "lehrkraft"])));
      await oeffne(page, `/mathematik/mss13/01-wahrscheinlichkeitsrechnung/${ORDNER[k]}/index.html`);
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
  }

  await browser.close();
  fs.rmSync(aus, { recursive: true, force: true });
  bericht.abschluss();
})();
