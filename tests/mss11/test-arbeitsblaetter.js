// Fachliche Prüfung der Arbeitsblätter zur Lernkontrolle der acht Lernpfade der Analysis (MSS 11, Kapitel 01),
// gebaut von tools/arbeitsblatt/an-arbeitsblaetter.py (siehe tools/arbeitsblatt/README.md).
//
// Die Blätter werden für die Prüfung neu erzeugt (in einen eigenen Ordner) und dann von außen geprüft. Das Skript gibt
// jeder Funktion ihren Term in Python-Schreibweise mit und rechnet Ableitungen mit der angegebenen Ableitung, Integrale
// mit der angegebenen Stammfunktion. Die Prüfung benutzt davon nichts: Sie leitet numerisch ab, integriert mit der
// adaptiven Simpsonregel, sucht Nullstellen mit der Regula falsi und liest jede angezeigte Funktion mit dem eigenen
// Termleser (tests/lib/terme.js):
//   verweise   Die Hinweise für Lehrkräfte jedes Themas bieten unter „Diagnose und Rückmeldung“ Arbeits- und
//              Lösungsblatt an; die Dateien sind PDFs, und mit dem Code für alle Bereiche erscheinen die Verweise.
//   pdf        Jedes PDF: DIN A4 hoch, so viele Seiten wie das Blatt, genau die Zeichen des neu erzeugten Blatts.
//   layout     Im Druckmodus gemessen: Nichts wird abgeschnitten oder ragt hinaus, jede Seite des Arbeitsblatts ist bis
//              unten genutzt, jedes Kästchenfeld ist mindestens 8 mm hoch, die Kopfzeile ist klein und nennt Thema und Titel.
//   abdeckung  Jeder Abschnitt der Seite gehört zu genau einer Aufgabe; die Aufgaben folgen der Seite, eine Aufgabe fasst
//              höchstens drei benachbarte Abschnitte zusammen; Aufgaben zu Leistungskursabschnitten (und nur sie) sind
//              violett mit der Marke „LK“; „Finde den Fehler“ steht am Schluss und fragt nur Grundkurs-Abschnitte ab.
//   terme      Jede angezeigte Funktion (.fn) ist der Term, mit dem gerechnet wird — auch jede Zwischenform einer
//              Kette „… = … = …“. Jede Gleichung (.gl) stimmt (gleich, Ableitung, Stammfunktion, Tangente, Normale),
//              jedes Fehlerbeispiel nicht, und das Lösungsblatt stellt es mit derselben linken Seite richtig.
//   werte      Jede gerechnete Zahl stimmt mit der eigenen Rechnung überein, „=“ steht nur vor genauen Werten; jede
//              Zahlenangabe steht in der Aufgabe, jeder Term ist eine angezeigte Funktion (oder als Zwischenergebnis
//              ausgewiesen); jeder falsche Wert ist wirklich falsch und wird auf dem Lösungsblatt richtiggestellt.
//   figuren    Jeder Graph wird aus dem SVG zurückgelesen und mit seinem Term verglichen; Punkte und Folgenglieder liegen,
//              wo ihre Koordinaten sagen, und auf einem Graphen bzw. ihrer Folge; Geraden haben Steigung und Punkt.
//   diagnose   Jede Lösung hat eine Auswertungszeile mit dem richtigen Abschnitt; jeder Achtung-Kasten der Seite kommt vor.
//   vorgriff   Kein Blatt benutzt Stoff späterer Themen, keine Grundkurs-Aufgabe Leistungskurs-Stoff.
//
// Teile einzeln: UPLANT_NUR=werte,figuren …; Themen einzeln: UPLANT_THEMEN=2.1,3.2

"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("../lib/pruefen");
const { starteBrowser, neueSeite, oeffne } = require("../lib/seite");
const { alsFunktion } = require("../lib/terme");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const EINHEIT = path.join(WURZEL, "mathematik/mss11/01-analysis");
const NUR = (process.env.UPLANT_NUR || "").split(",").map((t) => t.trim()).filter(Boolean);
const teil = (n) => !NUR.length || NUR.includes(n);
const REIHE = ["1.1", "1.2", "2.1", "2.2", "3.1", "3.2", "4.1", "4.2"];
const THEMEN = (process.env.UPLANT_THEMEN || REIHE.join(",")).split(",").map((t) => t.trim());
const ORDNER = {
  "1.1": "01-folgen-und-reihen", "1.2": "02-grenzwerte-und-stetigkeit", "2.1": "03-differentialrechnung",
  "2.2": "03b-weitere-funktionen-ableiten", "3.1": "04-funktionsuntersuchung", "3.2": "04b-weitere-funktionen-untersuchen",
  "4.1": "05-integralrechnung", "4.2": "05b-weitere-funktionen-integrieren",
};
// Seiten mit drei statt zwei Seiten Arbeitsblatt (17 und 15 Abschnitte).
const DREI_SEITEN = ["2.1", "2.2"];

// Stoff späterer Themen — kein Blatt darf ihn benutzen (Thema k prüft die Muster aller späteren Themen).
const AB_THEMA = {
  "1.2": [/stetig/i, /Polstelle/, /Zwischenwertsatz/, /Definitionslücke/],
  "2.1": [/Ableitung/, /′/, /Tangente/, /Sekante/],
  "2.2": [/e<sup>/, /\bln\b/, /\bsin\b/, /\bcos\b/, /Kettenregel/],
  "3.1": [/Wendepunkt/, /Wendestelle/, /Krümmung/, /Linkskurve/, /Newton/, /Ortskurve/],
  "3.2": [/Glockenkurve/, /gedämpft/],
  "4.1": [/∫/, /Integral/, /Stammfunktion/],
  "4.2": [/uneigentlich/i, /Rotationskörper/],
};
// Leistungskurs-Stoff — keine Grundkurs-Aufgabe darf ihn benutzen. Die x.1-Seiten sind reine Grundkurs-Seiten:
// Dort ist auch die e-Funktion tabu (test-integralrechnung.js wacht für die Seite 4.1 ebenso darüber).
const NUR_LK = {
  "1.1": [], "1.2": [], "2.1": [], "3.1": [/e<sup>/, /\bln\b/, /\bsin\b/, /\bcos\b/],
  "4.1": [/e<sup>/, /\bln\b/, /\bsin\b/, /\bcos\b/],
  "2.2": [/\bsin\b/, /\bcos\b/, /Kettenregel/, /Quotientenregel/, /ln\(x/],
  "3.2": [/\bsin\b/, /\bcos\b/, /ln\(x/, /Glocke/, /σ/],
  "4.2": [/\bsin\b/, /\bcos\b/, /uneigentlich/i, /Rotation/, /ln\(x\)/, /ln\|x\|/],
};

// ---------- Terme ----------
// Der Term der Rechnung (Python-Schreibweise) wird mit demselben Leser gelesen wie die Anzeige — nur übersetzt:
// ** → ^, log → ln, pi → Zahl, die Variable n bzw. t → x.
const PI = "(3.141592653589793)";
const ersetzeVariable = (s, v) => (v && v !== "x" ? s.replace(new RegExp(`(?<![a-z])${v}(?![a-z])`, "g"), "x") : s);
const termAus = (py) => alsFunktion(ersetzeVariable(py, "n").replace(/\*\*/g, "^").replace(/\blog\(/g, "ln(").replace(/\bpi\b/g, PI));
const XS = [0.37, 0.81, 1.23, 1.94, 2.71, 3.4, 4.6, 5.3, -0.6, -1.7];
const AS = [0.8, 1.9];
const nahe = (u, v, tol) => Number.isFinite(u) && Number.isFinite(v) && Math.abs(u - v) <= tol * Math.max(1, Math.abs(u), Math.abs(v));
// Zwei Funktionen stimmen überein: an allen Prüfstellen, an denen beide definiert sind (mindestens drei).
function gleicheFunktion(f, g, stellen = XS, tol = 1e-9) {
  let n = 0;
  for (const x of stellen) for (const a of AS) {
    const u = f(x, a), v = g(x, a);
    if (!Number.isFinite(u) || !Number.isFinite(v)) continue;
    n++;
    if (!nahe(u, v, tol)) return false;
  }
  return n >= 3;
}

// Numerik: eigene Wege, keine angegebene Ableitung oder Stammfunktion.
const H = 1e-4;
const D = (f) => (x, a = 1) => (f(x - 2 * H, a) - 8 * f(x - H, a) + 8 * f(x + H, a) - f(x + 2 * H, a)) / (12 * H);
// Zweite Ableitung: Sieben-Punkte-Formel mit h = 0,01 (Fehler von der Ordnung h⁶). Mit kleinem h überwöge der
// Rundungsfehler — die Prüfung „= nur vor genauen Werten“ verlangt f″ auf etwa 10⁻⁹ genau.
const D2 = (f) => (x) => {
  const h = 1e-2, w = [2, -27, 270, -490, 270, -27, 2];
  return w.reduce((s, c, i) => s + c * f(x + (i - 3) * h), 0) / (180 * h * h);
};
// Regula falsi (Illinois) statt Halbieren.
function wurzel(g, lo, hi) {
  let a = lo, b = hi, fa = g(a), fb = g(b), seite = 0;
  if (fa === 0) return a;
  if (fb === 0) return b;
  if (fa * fb > 0) return NaN;
  for (let i = 0; i < 300; i++) {
    const c = (a * fb - b * fa) / (fb - fa), fc = g(c);
    if (fc === 0 || Math.abs(b - a) < 1e-14) return c;
    if (fc * fb > 0) { b = c; fb = fc; if (seite === -1) fa /= 2; seite = -1; } else { a = c; fa = fc; if (seite === 1) fb /= 2; seite = 1; }
  }
  return (a + b) / 2;
}
// Adaptive Simpsonregel.
function integral(f, a, b, eps = 1e-11) {
  const s = (u, v) => ((v - u) / 6) * (f(u) + 4 * f((u + v) / 2) + f(v));
  const rek = (u, v, ganz, e, tiefe) => {
    const m = (u + v) / 2, l = s(u, m), r = s(m, v);
    if (tiefe > 40 || Math.abs(l + r - ganz) <= 15 * e) return l + r + (l + r - ganz) / 15;
    return rek(u, m, l, e / 2, tiefe + 1) + rek(m, v, r, e / 2, tiefe + 1);
  };
  return rek(a, b, s(a, b), eps, 0);
}

const ARTEN = {
  wert: ({ term, x }) => termAus(term)(x),
  glied: ({ term, n }) => termAus(term)(n),
  abl: ({ term, x }) => D(termAus(term))(x),
  abl2: ({ term, x }) => D2(termAus(term))(x),
  dq: ({ term, a, b }) => { const f = termAus(term); return (f(b) - f(a)) / (b - a); },
  diff: ({ term, a, b }) => { const f = termAus(term); return f(b) - f(a); },
  mittel2: ({ term, a, b }) => { const f = termAus(term); return (f(a) + f(b)) / 2; },
  winkel: ({ term, x }) => (Math.atan(D(termAus(term))(x)) * 180) / Math.PI,
  tangente_b: ({ term, x }) => { const f = termAus(term); return f(x) - D(f)(x) * x; },
  normale_m: ({ term, x }) => -1 / D(termAus(term))(x),
  normale_b: ({ term, x }) => { const f = termAus(term); return f(x) + x / D(f)(x); },
  nullstelle: ({ term, lo, hi }) => wurzel(termAus(term), lo, hi),
  stelle_mit_steigung: ({ term, m, lo, hi }) => { const d = D(termAus(term)); return wurzel((x) => d(x) - m, lo, hi); },
  extremstelle: ({ term, lo, hi }) => wurzel(D(termAus(term)), lo, hi),
  extremwert: ({ term, lo, hi }) => { const f = termAus(term); return f(wurzel(D(f), lo, hi)); },
  wendestelle: ({ term, lo, hi }) => wurzel(D2(termAus(term)), lo, hi),
  wendewert: ({ term, lo, hi }) => { const f = termAus(term); return f(wurzel(D2(f), lo, hi)); },
  integral: ({ term, a, b }) => { const f = termAus(term); return a <= b ? integral((x) => f(x), a, b) : -integral((x) => f(x), b, a); },
  flaeche: ({ term, a, b }) => { const f = termAus(term); return integral((x) => Math.abs(f(x)), a, b); },
  mittelwert: ({ term, a, b }) => { const f = termAus(term); return integral((x) => f(x), a, b) / (b - a); },
  // Der Grenzwert wird nicht hergeleitet, sondern geprüft: nahe an x₀ (von beiden Seiten) bzw. weit draußen.
  grenzwert: ({ term, x0, soll }) => {
    const f = termAus(term);
    const proben = x0 === "inf" ? [1e4, 1e5, 1e6].map((x) => f(x)) : x0 === "-inf" ? [-1e4, -1e5, -1e6].map((x) => f(x)) : [1e-5, -1e-5, 1e-6, -1e-6].map((h) => f(x0 + h));
    return proben.every((v) => Math.abs(v - soll) < 2e-3 * Math.max(1, Math.abs(soll))) ? soll : NaN;
  },
  rekursiv: ({ start, schritt, n }) => { const g = termAus(schritt); let v = start; for (let i = 1; i < n; i++) v = g(v); return v; },
  summe: ({ term, von, bis }) => { const f = termAus(term); let s = 0; for (let k = von; k <= bis; k++) s += f(k); return s; },
  // Unendliche Reihe: Partialsummen, bis sich nichts mehr ändert — statt a₁ : (1 − q).
  reihe: ({ a1, q }) => { if (Math.abs(q) >= 1) return NaN; let s = 0, g = a1; for (let i = 0; i < 5000 && Math.abs(g) > 1e-18; i++) { s += g; g *= q; } return s; },
  ab_n: ({ term, g, eps }) => { const f = termAus(term); let n = 1; while (!(Math.abs(f(n) - g) < eps * (1 - 1e-9)) && n < 1e7) n++; return n; },
  // Newton mit numerischer Ableitung.
  newton: ({ term, x0, schritte }) => { const f = termAus(term), d = D(f); let x = x0; for (let i = 0; i < schritte; i++) x -= f(x) / d(x); return x; },
  rechnung: ({ ausdruck }) => termAus(ausdruck)(0),
};
// Gleichungen: dieselben Arten wie im Skript, auf eigenem Weg.
const GL = {
  gleich: (l, r, st) => gleicheFunktion(l, r, st),
  abl: (l, r, st) => gleicheFunktion(D(l), r, st, 1e-6),
  stamm: (l, r, st) => gleicheFunktion(l, D(r), st, 1e-6),
  tangente: (l, r, st) => { const x0 = st[0], m = r(x0 + 1) - r(x0); return nahe(r(x0), l(x0), 1e-9) && nahe(m, D(l)(x0), 1e-6) && nahe(r(x0 + 2) - r(x0 + 1), m, 1e-9); },
  normale: (l, r, st) => { const x0 = st[0], m = r(x0 + 1) - r(x0); return nahe(r(x0), l(x0), 1e-9) && nahe(m * D(l)(x0), -1, 1e-6) && nahe(r(x0 + 2) - r(x0 + 1), m, 1e-9); },
};
// Angaben, die keine Zahlenangaben der Aufgabe sind: Suchintervalle, der behauptete Grenzwert, Schrittzahlen.
const KEINE_ANGABE = ["lo", "hi", "soll", "schritte", "x0", "abl", "abl2", "stamm", "formel", "ausdruck", "schritt"];

// Deutsche Zahl aus dem Text (mit Tausenderpunkt, Komma, echtem Minus).
const zahl = (s) => Number(String(s).replace(/−/g, "-").replace(/\.(?=\d{3}(?!\d))/g, "").replace(",", "."));
const ZAHL = /−?\d{1,3}(?:\.\d{3})+(?:,\d+)?|−?\d+(?:,\d+)?/g;
const zahlenIn = (t) => (t.match(ZAHL) || []).map(zahl);
const zeichen = (s) => [...s.replace(/[\s -]/g, "")].sort().join("");

function seiteLesen(k) {
  const t = fs.readFileSync(path.join(EINHEIT, ORDNER[k], "index.html"), "utf8");
  const titel = ((t.match(/<h1>([^<]+)(?:<span class="kurs-marke [^>]*>[^<]*<\/span>\s*)*<\/h1>/) || [])[1] || "").trim();
  const abschnitte = [];
  for (const m of t.matchAll(/<section class="card([^"]*)" id="(sec-[^"]+)"([\s\S]*?)<\/section>/g)) {
    const h2 = (m[3].match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "";
    const nr = h2.replace(/<[^>]+>/g, "").match(/^\s*(\d+)\./);
    if (!nr) continue;
    const achtung = [];
    for (const a of m[3].matchAll(/class="achtung-box"[^>]*>\s*<span class="box-label">/g)) {
      let i = a.index + a[0].length, tiefe = 1;
      const start = i;
      while (tiefe) {
        const auf = m[3].indexOf("<span", i), zu = m[3].indexOf("</span>", i);
        if (auf !== -1 && auf < zu) { tiefe++; i = auf + 5; } else { tiefe--; i = zu + 7; }
      }
      achtung.push(m[3].slice(start, i - 7).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim());
    }
    abschnitte.push({ id: m[2], nr: +nr[1], lk: /kurs-marke lk/.test(h2), achtung });
  }
  return { titel: titel.replace(/&amp;/g, "&"), abschnitte };
}

// Alles, was die Prüfung aus einem geladenen Blatt braucht.
function auslesen() {
  const mm = 96 / 25.4;
  // Formeltext: Hochzahlen (sup) als ^(…), Brüche als ((Zähler)/(Nenner)) — wie ALS_TEXT in tests/lib/terme.js.
  const formel = (el) => {
    const c = el.cloneNode(true);
    c.querySelectorAll("sup").forEach((h) => h.replaceWith(`^(${h.textContent})`));
    c.querySelectorAll(".bruch").forEach((b) => b.replaceWith(`((${b.querySelector(".z").textContent})/(${b.querySelector(".n").textContent}))`));
    return c.textContent;
  };
  const seiten = [...document.querySelectorAll(".blatt")].map((blatt) => {
    const st = getComputedStyle(blatt), r = blatt.getBoundingClientRect();
    const innen = { oben: r.top + parseFloat(st.paddingTop), unten: r.bottom - parseFloat(st.paddingBottom), rechts: r.right - parseFloat(st.paddingRight) };
    const kopf = blatt.querySelector(".kopf");
    return {
      hoehe: r.height / mm, innen, letztes: blatt.lastElementChild.getBoundingClientRect().bottom,
      zuBreit: [...blatt.querySelectorAll("table, figure, .teile, .neben, svg, .fehler")].filter((e) => e.getBoundingClientRect().right > innen.rechts + 0.5).map((e) => e.textContent.trim().slice(0, 40)),
      felder: [...blatt.querySelectorAll(".feld")].map((f) => f.getBoundingClientRect().height / mm),
      // Wie weit endet ein Kästchenfeld über dem Ende seiner Aufgabe? Den freien Platz soll das Feld aufnehmen, nicht ein
      // Leerraum in der Aufgabe (dann sähe die Seite gefüllt aus, und unter dem Feld bliebe ein weißer Streifen).
      feldLuecke: Math.max(0, ...[...blatt.querySelectorAll(".aufgabe.waechst")].map((a) => {
        const f = a.querySelector(".feld");
        return f ? (a.getBoundingClientRect().bottom - parseFloat(getComputedStyle(a).paddingBottom) - f.getBoundingClientRect().bottom) / mm : 0;
      })),
      kopfText: kopf ? kopf.innerText.replace(/\s+/g, " ").trim() : "", kopfHoehe: kopf ? kopf.getBoundingClientRect().height / mm : 99,
      kopfSchrift: kopf ? parseFloat(getComputedStyle(kopf).fontSize) : 99,
    };
  });
  // Ein Koordinatensystem: Achsen aus den Gitterlinien (Bildpunkt ↔ Wert), dann Graphen, Punkte und Geraden in Werten.
  const figur = (svg) => {
    const gx = [...svg.querySelectorAll('line[data-achse="x"]')].map((l) => [+l.getAttribute("x1"), +l.dataset.wert]);
    const gy = [...svg.querySelectorAll('line[data-achse="y"]')].map((l) => [+l.getAttribute("y1"), +l.dataset.wert]);
    const lin = (paare) => { const [[p0, w0], [p1, w1]] = [paare[0], paare[paare.length - 1]]; return (p) => w0 + ((p - p0) * (w1 - w0)) / (p1 - p0); };
    const X = lin(gx), Y = lin(gy);
    return {
      graphen: [...svg.querySelectorAll("path[data-term]")].map((p) => ({
        term: p.dataset.term, rolle: p.dataset.rolle,
        punkte: p.getAttribute("d").replace(/[ML]/g, " ").trim().split(/\s+/).map(Number).reduce((acc, v, i, arr) => (i % 2 ? acc : [...acc, [X(v), Y(arr[i + 1])]]), []),
      })),
      punkte: [...svg.querySelectorAll("circle[data-x]")].map((c) => ({
        x: +c.dataset.x, y: +c.dataset.y, gx: X(+c.getAttribute("cx")), gy: Y(+c.getAttribute("cy")), rolle: c.dataset.rolle, term: c.dataset.term || null,
      })),
      geraden: [...svg.querySelectorAll("line[data-m]")].map((l) => ({
        m: +l.dataset.m, x0: +l.dataset.x0, y0: +l.dataset.y0, rolle: l.dataset.rolle,
        p1: [X(+l.getAttribute("x1")), Y(+l.getAttribute("y1"))], p2: [X(+l.getAttribute("x2")), Y(+l.getAttribute("y2"))],
      })),
      skala: { dx: Math.abs(gx[gx.length - 1][1] - gx[0][1]), dy: Math.abs(gy[gy.length - 1][1] - gy[0][1]) },
    };
  };
  const aufgaben = [...document.querySelectorAll(".aufgabe")].map((a) => ({
    nr: +a.dataset.nr, abschnitt: a.dataset.abschnitt.split(" "), lk: a.classList.contains("lk"),
    marke: !!a.querySelector("h2 .lk-marke"), titel: a.querySelector("h2 .titel").textContent.trim(),
    ab: a.querySelector("h2 .ab").textContent.replace(/\s+/g, " ").trim(),
    text: a.innerText.replace(/\s+/g, " "),
    // Für die Zahlenangaben: Grenzen eines Integrals (∫ mit sub und sup) dürfen nicht zu „01“ verschmelzen.
    // Ebenso Tabellenzellen (textContent setzt sie ohne Zwischenraum aneinander).
    zahlText: (() => {
      const c = a.cloneNode(true);
      c.querySelectorAll("sub, sup").forEach((s) => s.replaceWith(` ${s.textContent} `));
      c.querySelectorAll("td, th").forEach((z) => { z.prepend(" "); z.append(" "); });
      return c.textContent.replace(/\s+/g, " ");
    })(),
    fehlerBeispiele: a.querySelectorAll(".fehler").length,
    fns: [...a.querySelectorAll(".fn")].map((f) => ({ term: f.dataset.term, variable: f.dataset.var || "x", anzeige: formel(f), text: f.textContent })),
    gls: [...a.querySelectorAll(".gl")].map((g) => ({
      art: g.dataset.art, links: g.dataset.links, rechts: g.dataset.rechts, stellen: JSON.parse(g.dataset.stellen), falsch: g.classList.contains("falsch"),
      text: g.innerText.replace(/\s+/g, " "),
    })),
    werte: [...a.querySelectorAll(".w")].map((w) => ({
      art: w.dataset.art, g: JSON.parse(w.dataset.gegeben), stellen: +(w.dataset.stellen || 4),
      zwischen: (w.dataset.zwischen || "").split(" ").filter(Boolean), text: w.innerText.replace(/\s+/g, " ").trim(), falsch: w.classList.contains("fw"),
      rArt: w.dataset.richtigArt, rG: w.dataset.richtigGegeben ? JSON.parse(w.dataset.richtigGegeben) : null,
    })),
    figuren: [...a.querySelectorAll("svg[data-xmin]")].map(figur),
    diag: [...a.querySelectorAll(".diag")].map((d) => ({ abschnitt: d.dataset.abschnitt, achtung: d.dataset.achtung || null, text: d.innerText.replace(/\s+/g, " ") })),
    html: a.innerHTML,
  }));
  return { seiten, aufgaben, text: [...document.querySelectorAll(".blatt")].map((b) => b.innerText).join("\n"), schrift: parseFloat(getComputedStyle(document.body).fontSize) };
}

// Ein angezeigter Wert: „≈ 0,1624“, „= 5“, „±2,8284“, „12“ — Zahl und Zeichen.
function angezeigt(w) {
  const m = w.text.match(/^([=≈])?\s*(±)?(−?[\d.]+(?:,\d+)?)/);
  return m ? { zeichen: m[1] || null, pm: !!m[2], zahl: zahl(m[3]) } : null;
}

(async () => {
  const aus = fs.mkdtempSync(path.join(os.tmpdir(), "uplant-an-"));
  let ok = true;
  try {
    execFileSync("python3", [path.join(WURZEL, "tools/arbeitsblatt/an-arbeitsblaetter.py"), "--aus", aus], { encoding: "utf8" });
  } catch (e) {
    ok = false;
    pruefe(false, `Skript: an-arbeitsblaetter.py bricht ab — ${(e.stderr || e.message).trim().split("\n").pop()}`);
  }
  const liste = ok ? fs.readFileSync(path.join(aus, "an-blaetter.txt"), "utf8").trim().split("\n").map((z) => z.split("|")) : [];
  pruefe(liste.length === 16, `Skript: ${liste.length} Blätter statt 16`);

  const browser = await starteBrowser();
  const page = await neueSeite(browser, { breite: 794, hoehe: 1123 });
  const mm = 96 / 25.4;

  for (const k of THEMEN) {
    if (!ok) break;
    const wo = `Thema ${k}`;
    const S = seiteLesen(k);
    const kk = k.replace(".", "");
    const blaetter = { a: liste.find(([h]) => h === `arbeitsblatt-an${kk}.html`), l: liste.find(([h]) => h === `arbeitsblatt-an${kk}-loesung.html`) };
    pruefe(!!blaetter.a && !!blaetter.l, `${wo}: Arbeits- oder Lösungsblatt fehlt in der Liste`);
    if (!blaetter.a || !blaetter.l) continue;
    const ziel = `mathematik/mss11/01-analysis/${ORDNER[k]}`;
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
    // Alle Funktionen, die eine Aufgabe zeigt (Arbeits- und Lösungsblatt, Formeln und Graphen).
    const funktionenIn = (nr) => [aufgabeA(nr), aufgabeL(nr)].filter(Boolean).flatMap((a) => [
      ...a.fns.map((f) => f.term), ...a.figuren.flatMap((fg) => fg.graphen.map((g) => g.term)),
    ]);

    // ---------- abdeckung ----------
    if (teil("abdeckung")) {
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        const nr = B.aufgaben.map((x) => x.nr);
        pruefe(JSON.stringify(nr) === JSON.stringify(nr.map((_, i) => i + 1)), `${wo}, ${art}: Aufgaben nicht fortlaufend nummeriert (${nr})`);
        const inhalt = B.aufgaben.slice(0, -1);
        const reihe = inhalt.flatMap((x) => x.abschnitt);
        pruefe(JSON.stringify(reihe) === JSON.stringify(S.abschnitte.map((s) => s.id)), `${wo}, ${art}: Die Aufgaben decken die Abschnitte nicht genau einmal in der Reihenfolge der Seite ab (${reihe.join(", ")})`);
        for (const x of inhalt) {
          const sx = x.abschnitt.map((id) => S.abschnitte.find((s) => s.id === id)).filter(Boolean);
          pruefe(sx.length === x.abschnitt.length && sx.length >= 1 && sx.length <= 3, `${wo}, ${art}, Aufgabe ${x.nr}: ${x.abschnitt.length} Abschnitte (höchstens drei)`);
          pruefe(sx.every((s, i) => i === 0 || s.nr === sx[i - 1].nr + 1), `${wo}, ${art}, Aufgabe ${x.nr}: Abschnitte nicht benachbart`);
          const lk = sx.some((s) => s.lk);
          pruefe(sx.every((s) => s.lk === lk), `${wo}, ${art}, Aufgabe ${x.nr}: mischt Grund- und Leistungskurs-Abschnitte`);
          pruefe(x.lk === lk && x.marke === lk, `${wo}, ${art}, Aufgabe ${x.nr}: ${lk ? "LK-Aufgabe ohne" : "GK-Aufgabe mit"} violettem Rahmen oder Marke`);
          // Die Überschrift nennt die Abschnitte der Seite.
          const ab = (x.ab.match(/^Abschnitte? ([\d, ]+)$/) || [])[1] || "";
          pruefe(ab.split(",").map((t) => +t.trim()).join() === sx.map((s) => s.nr).join(), `${wo}, ${art}, Aufgabe ${x.nr}: nennt „${x.ab}“ statt Abschnitt ${sx.map((s) => s.nr)}`);
        }
        const letzte = B.aufgaben[B.aufgaben.length - 1];
        pruefe(letzte && letzte.titel === "Finde den Fehler", `${wo}, ${art}: „Finde den Fehler“ steht nicht am Schluss`);
        if (letzte) {
          pruefe(letzte.abschnitt.length >= 2 && letzte.abschnitt.every((id) => S.abschnitte.some((s) => s.id === id && !s.lk)) && !letzte.lk,
            `${wo}, ${art}: „Finde den Fehler“ fragt nicht nur Grundkurs-Abschnitte ab (${letzte.abschnitt})`);
          pruefe(letzte.fehlerBeispiele >= 3, `${wo}, ${art}: „Finde den Fehler“ hat ${letzte.fehlerBeispiele} Fehlerbeispiele statt mindestens drei`);
        }
      }
      for (const a of A.aufgaben) {
        const l = aufgabeL(a.nr);
        pruefe(!!l && l.titel === a.titel && l.abschnitt.join() === a.abschnitt.join(), `${wo}: Aufgabe ${a.nr} ist auf dem Lösungsblatt anders (${l && l.titel})`);
      }
      pruefe(A.aufgaben.length === L.aufgaben.length, `${wo}: Arbeitsblatt ${A.aufgaben.length}, Lösungsblatt ${L.aufgaben.length} Aufgaben`);
    }

    // ---------- terme ----------
    if (teil("terme")) {
      let n = 0;
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        for (const a of B.aufgaben) {
          for (const f of a.fns) {
            n++;
            const was = `${wo}, ${art}, Aufgabe ${a.nr}: Funktion „${f.text}“`;
            let soll;
            try { soll = termAus(f.term); } catch (e) { pruefe(false, `${was}: Term ${f.term} nicht lesbar (${e.message})`); continue; }
            // Jede Form einer Kette „A = B = C“ ist dieselbe Funktion.
            for (const teilText of f.anzeige.split("=")) {
              let ist;
              try { ist = alsFunktion(ersetzeVariable(teilText, f.variable).replace(/π/g, PI)); } catch (e) { pruefe(false, `${was}: Anzeige „${teilText}“ nicht lesbar (${e.message})`); continue; }
              pruefe(gleicheFunktion(ist, soll), `${was}: „${teilText.trim()}“ ist nicht ${f.term}`);
            }
          }
          for (const g of a.gls) {
            const was = `${wo}, ${art}, Aufgabe ${a.nr}: ${g.falsch ? "Fehlerbeispiel" : "Gleichung"} „${g.text}“`;
            let l, r;
            try { l = termAus(g.links); r = termAus(g.rechts); } catch (e) { pruefe(false, `${was}: nicht lesbar (${e.message})`); continue; }
            const wahr = GL[g.art] ? GL[g.art](l, r, g.stellen) : null;
            pruefe(wahr === !g.falsch, `${was}: ${g.art} ${g.falsch ? "stimmt — es wäre kein Fehler" : "stimmt nicht"} (${g.links} / ${g.rechts})`);
            // Die linke Seite ist eine Funktion der Aufgabe.
            const da = funktionenIn(a.nr).some((t) => { try { return gleicheFunktion(termAus(t), l); } catch (e) { return false; } });
            pruefe(da, `${was}: die linke Seite ${g.links} steht nicht in der Aufgabe`);
          }
        }
      }
      pruefe(n >= 10, `${wo}: nur ${n} angezeigte Funktionen gefunden`);
      // Jedes Fehlerbeispiel des Arbeitsblatts stellt das Lösungsblatt mit derselben linken Seite richtig.
      for (const a of A.aufgaben) for (const g of a.gls.filter((x) => x.falsch)) {
        const l = termAus(g.links);
        const richtig = (aufgabeL(a.nr) || { gls: [] }).gls.some((x) => !x.falsch && x.art === g.art && gleicheFunktion(termAus(x.links), l));
        pruefe(richtig, `${wo}, Aufgabe ${a.nr}: das Fehlerbeispiel „${g.text}“ wird auf dem Lösungsblatt nicht richtiggestellt`);
      }
    }

    // ---------- werte ----------
    if (teil("werte")) {
      let n = 0;
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        for (const a of B.aufgaben) {
          const vorrat = [aufgabeA(a.nr), aufgabeL(a.nr)].filter(Boolean).flatMap((x) => zahlenIn(x.zahlText));
          for (const w of a.werte) {
            n++;
            const was = `${wo}, ${art}, Aufgabe ${a.nr}: ${w.art}(${JSON.stringify(w.g)}) „${w.text}“`;
            if (!ARTEN[w.art]) { pruefe(false, `${was}: unbekannte Rechenart`); continue; }
            let v;
            try { v = ARTEN[w.art](w.g); } catch (e) { pruefe(false, `${was}: nicht berechenbar (${e.message})`); continue; }
            pruefe(Number.isFinite(v), `${was}: nicht berechenbar`);
            const z = angezeigt(w);
            if (!z) { pruefe(false, `${was}: keine Zahl lesbar`); continue; }
            const eps = 0.5 * 10 ** -w.stellen + 1e-9;
            pruefe(Math.abs((z.pm ? Math.abs(z.zahl) : z.zahl) - (z.pm ? Math.abs(v) : v)) <= eps, `${was}: angezeigt ${z.zahl}, gerechnet ${v}`);
            // „=“ nur, wenn die Anzeige den Wert genau trifft (bis auf ein Zehntausendstel der letzten Stelle).
            const einheit = 10 ** -w.stellen, genau = Math.abs(Math.round(v / einheit) * einheit - v) < 1e-4 * einheit;
            if (z.zeichen) pruefe((z.zeichen === "=") === genau, `${was}: „${z.zeichen}“ vor einem ${genau ? "genauen" : "gerundeten"} Wert`);
            if (w.falsch) {
              const r = ARTEN[w.rArt](w.rG);
              pruefe(Math.abs(z.zahl - r) > eps, `${was}: der falsche Wert trifft den richtigen ${r} — es wäre kein Fehler`);
              const richtig = (aufgabeL(a.nr) || { werte: [] }).werte.some((x) => !x.falsch && ARTEN[x.art] && Math.abs(ARTEN[x.art](x.g) - r) < 1e-6 * Math.max(1, Math.abs(r)));
              pruefe(richtig, `${was}: der richtige Wert ${r} steht nicht auf dem Lösungsblatt`);
            }
            // Angaben: Zahlen stehen in der Aufgabe (Arbeits- oder Lösungsblatt), Terme sind angezeigte Funktionen.
            // Ein falscher Wert entsteht aus einem falschen Rechenweg — dessen Term steht nirgends.
            for (const [schl, wert] of Object.entries(w.falsch ? {} : w.g)) {
              if (KEINE_ANGABE.includes(schl) || w.zwischen.includes(schl)) continue;
              if (schl === "term") {
                const f = termAus(wert);
                const da = funktionenIn(a.nr).some((t) => { try { return gleicheFunktion(termAus(t), f); } catch (e) { return false; } });
                pruefe(da, `${was}: der Term ${wert} ist keine Funktion der Aufgabe (sonst als Zwischenergebnis ausweisen)`);
                continue;
              }
              if (typeof wert !== "number") continue;
              // Nur „glatte“ Angaben stehen als Zahl da; π/6 oder e stehen als Zeichen.
              if (Math.abs(Math.round(wert * 1e4) - wert * 1e4) > 1e-6) continue;
              const im = vorrat.some((u) => [u, -u].some((y) => Math.abs(y - wert) < 1e-9));
              pruefe(im, `${was}: die Angabe ${schl} = ${wert} steht nicht in der Aufgabe`);
            }
          }
        }
      }
      pruefe(n >= 12, `${wo}: nur ${n} gerechnete Werte gefunden`);
    }

    // ---------- figuren ----------
    if (teil("figuren")) {
      let n = 0, graphenZahl = 0;
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        for (const a of B.aufgaben) for (const [i, fg] of a.figuren.entries()) {
          graphenZahl += fg.graphen.length + fg.punkte.filter((p) => p.rolle === "glied").length;
          const was = `${wo}, ${art}, Aufgabe ${a.nr}, Figur ${i + 1}`;
          const tolY = 0.01 * fg.skala.dy, tolX = 0.01 * fg.skala.dx;
          for (const g of fg.graphen) {
            n++;
            const f = termAus(g.term);
            const schlecht = g.punkte.filter(([x, y]) => !(Math.abs(f(x) - y) <= tolY));
            pruefe(g.punkte.length >= 2 && schlecht.length === 0, `${was}: Graph ${g.term} weicht ab bei (${schlecht.slice(0, 2).map((p) => p.map((u) => u.toFixed(3)).join(" | ")).join("), (")})`);
          }
          const graphen = fg.graphen.map((g) => termAus(g.term));
          for (const p of fg.punkte) {
            n++;
            pruefe(Math.abs(p.gx - p.x) <= tolX && Math.abs(p.gy - p.y) <= tolY, `${was}: Punkt (${p.x} | ${p.y}) liegt bei (${p.gx.toFixed(3)} | ${p.gy.toFixed(3)})`);
            if (p.rolle === "glied") {
              pruefe(Math.abs(termAus(p.term)(p.x) - p.y) < 1e-9, `${was}: Folgenglied ${p.x} hat nicht den Wert ${p.y}`);
            } else {
              const aufGraph = graphen.some((f) => Math.abs(f(p.x) - p.y) < 1e-6) || fg.geraden.some((l) => Math.abs(l.y0 + l.m * (p.x - l.x0) - p.y) < 1e-6);
              pruefe(aufGraph, `${was}: Punkt (${p.x} | ${p.y}) liegt auf keinem Graphen der Figur`);
            }
          }
          for (const l of fg.geraden) {
            n++;
            const ok2 = [l.p1, l.p2].every(([x, y]) => Math.abs(l.y0 + l.m * (x - l.x0) - y) <= tolY);
            pruefe(ok2, `${was}: Gerade ${l.rolle} hat nicht die Steigung ${l.m} durch (${l.x0} | ${l.y0})`);
            // Eine Tangente oder Normale gehört zu einem Graphen der Figur.
            if (/tangente|normale/.test(l.rolle)) {
              const passt = graphen.some((f) => Math.abs(f(l.x0) - l.y0) < 1e-6 && (/normale/.test(l.rolle) ? nahe(l.m * D(f)(l.x0), -1, 1e-6) : nahe(l.m, D(f)(l.x0), 1e-6)));
              pruefe(passt, `${was}: ${l.rolle} bei x = ${l.x0} berührt keinen Graphen der Figur`);
            }
          }
        }
      }
      // Jedes Blatt zeigt mindestens einen Graphen oder eine Folge (Anschaulichkeit, wie auf der Seite).
      pruefe(graphenZahl >= 1, `${wo}: kein Graph auf Arbeits- oder Lösungsblatt`);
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
            genannt.add(`${s.id}|${d.achtung}`);
          }
        }
        for (const id of a.abschnitt) pruefe(a.diag.some((d) => d.abschnitt === id), `${wo}, Aufgabe ${a.nr}: keine Auswertungszeile für ${id}`);
      }
      for (const s of S.abschnitte) for (const t of s.achtung) pruefe(genannt.has(`${s.id}|${t}`), `${wo}: der Achtung-Kasten „${t}“ (Abschnitt ${s.nr}) kommt in keiner Auswertung vor`);
    }

    // ---------- vorgriff ----------
    if (teil("vorgriff")) {
      const spaeter = REIHE.slice(REIHE.indexOf(k) + 1);
      for (const [art, B] of [["Arbeitsblatt", A], ["Lösungsblatt", L]]) {
        for (const a of B.aufgaben) {
          const t = a.html.replace(/<span class="ab">[\s\S]*?<\/span>/g, "").replace(/data-[a-z-]+="[^"]*"/g, "");
          for (const th of spaeter) for (const m of AB_THEMA[th] || []) pruefe(!m.test(t), `${wo}, ${art}, Aufgabe ${a.nr}: Stoff aus Thema ${th} (${m})`);
          if (!a.lk) for (const m of NUR_LK[k]) pruefe(!m.test(t), `${wo}, ${art}, Aufgabe ${a.nr}: Grundkurs-Aufgabe mit Leistungskurs-Stoff (${m})`);
        }
      }
    }

    // ---------- layout ----------
    if (teil("layout")) {
      const soll = DREI_SEITEN.includes(k) ? 3 : 2;
      for (const [art, voll, nat] of [["Arbeitsblatt", A, An], ["Lösungsblatt", L, Ln]]) {
        pruefe(art === "Arbeitsblatt" ? voll.seiten.length === soll : voll.seiten.length >= 1 && voll.seiten.length <= soll, `${wo}, ${art}: ${voll.seiten.length} Seiten`);
        for (const [i, s] of voll.seiten.entries()) {
          const ns = nat.seiten[i], was = `${wo}, ${art}, Seite ${i + 1}`;
          pruefe(Math.abs(s.hoehe - 297) < 0.3, `${was}: ${s.hoehe.toFixed(1)} mm hoch statt 297 mm`);
          pruefe(ns.letztes <= ns.innen.unten + 0.5, `${was}: der Inhalt ist ${((ns.letztes - ns.innen.unten) / mm).toFixed(1)} mm zu lang — der Druck schnitte ab`);
          pruefe(s.zuBreit.length === 0, `${was}: ragt seitlich hinaus — ${s.zuBreit.join(" | ")}`);
          pruefe(s.kopfHoehe <= 5 && s.kopfSchrift <= 0.85 * voll.schrift, `${was}: die Kopfzeile ist nicht schmal und klein (${s.kopfHoehe.toFixed(1)} mm, ${s.kopfSchrift.toFixed(1)} px)`);
          pruefe(s.kopfText.startsWith(`Analysis · Thema ${k} · ${S.titel}`), `${was}: Kopfzeile „${s.kopfText}“`);
          if (art === "Arbeitsblatt") {
            pruefe(Math.abs(s.letztes - s.innen.unten) < 1.5, `${was}: unter der letzten Aufgabe bleiben ${((s.innen.unten - s.letztes) / mm).toFixed(1)} mm frei`);
            pruefe(s.felder.length >= 2 && s.felder.every((f) => f >= 8 - 0.2), `${was}: ein Kästchenfeld ist niedriger als 8 mm (${s.felder.map((f) => f.toFixed(1)).join(", ")})`);
            pruefe(s.feldLuecke < 1, `${was}: unter einem Kästchenfeld bleiben ${s.feldLuecke.toFixed(1)} mm leer — der Platz gehört ins Feld`);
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
        if (!fs.existsSync(p)) { pruefe(false, `${wo}: ${zielPdf} fehlt — bauen: node tools/arbeitsblatt/blatt.js an`); continue; }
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
        pruefe(zp === zh, `${wo}, ${art}: das PDF ist nicht auf dem Stand des Skripts (${unterschied.slice(0, 6).join(", ")}) — neu bauen: node tools/arbeitsblatt/blatt.js an`);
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
      await page.evaluate(() => localStorage.setItem("uplant-access", JSON.stringify(["mathematik", "mss11", "lehrkraft"])));
      await oeffne(page, `/mathematik/mss11/01-analysis/${ORDNER[k]}/index.html`);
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
