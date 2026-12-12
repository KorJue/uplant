// Selbstlernpfad „Differentialrechnung“ (MSS 11, Analysis, Thema 2.1 — Grund- und Leistungskurs).
// Vanilla-JS, kein Build. Sinus und Kosinus, Ketten- und Quotientenregel, e-Funktion und Logarithmus
// gehören nach dem rheinland-pfälzischen Lehrplan zum Leistungsfach und stehen in Thema 2.2.
//
// Didaktische Reihenfolge — jede Stufe benutzt nur, was davor steht:
//    1. Mittlere Änderungsrate          (Steigung einer Geraden, Steigungsdreieck: Mittelstufe)
//    2. Lokale Änderungsrate            (Sekante PQ mit x → x₀: Grenzwert aus Thema 1.2; Wert nur vermutet)
//    3. Ableitung an einer Stelle       (Differentialquotient lim (f(x) − f(x₀))/(x − x₀), lokale Linearität)
//
// Schreibweise wie in Elemente der Mathematik: zuerst die x₀-Methode, weil sie das Steigungsdreieck
// zwischen P und Q sichtbar hält; die h-Methode (x = x₀ + h) steht jeweils in einem Reiter daneben.
//    4. Im Sachzusammenhang             (Änderung, mittlere und momentane Rate mit Einheit; f′(x₀)
//                                         quadratischer Modelle mit der x₀-Methode aus 3, ohne Regeln)
//    5. Grafisches Differenzieren        (Tangentensteigung aus 3 an jeder Stelle → Funktion f′)
//    6. Ableitungsfunktion, Potenzregel (erst f′(3), dann f′(x₀), dann f′; Faktor x − x₀ abspalten)
//    7. Faktor- und Summenregel         (Grenzwertsätze aus Thema 1.1/1.2; braucht 6 für g′)
//    8. Produktregel                    (dieselbe Flächenidee wie 6: zwei Streifen und eine Ecke)
//    9. Regeln kombinieren, Fehler      (Umschreiben mit Potenzgesetzen, Regeln aus 6–8; Probe mit dem
//                                         Differenzenquotienten aus 2)
//   10. Tangente, Normale, Winkel       (f′ aus 3–9; tan⁻¹ aus der Trigonometrie; m · m_n = −1 wird
//                                         hier erst durch Drehen gezeigt; vorgegebener Winkel, x-Achse)
//   11. Differenzierbarkeit             (einseitige Grenzwerte aus Thema 1.2, Knick aus 3)
//   12. Ganzrationale Funktionen        (Verhalten für x → ±∞ mit Grenzwerten aus Thema 1.2; Symmetrie)
//   13. Verschieben, strecken, spiegeln (Scheitelpunktform aus der Mittelstufe; Bezug zu 7 und 12)
//   14. Nullstellen, Vielfachheit       (Faktorisieren, pq-Formel; Ableitungskasten braucht 8)
//   15. Polynomdivision, Koeffizienten- (Linearfaktor aus 14 abspalten; Rest = f(t))
//       vergleich
//   16. f und f′: Monotonie, Extrema    (braucht 5–7 für f′ und 14 für die Nullstellen von f′)
//   17. Stolperstelle Tangente          (Tangente aus 10, doppelte Nullstelle aus 14)
//
// Gerechnet wird mit Reglerwerten, nie mit Bildschirmkoordinaten. Die Prüfung liest die
// Zeichnungen aus dem SVG zurück (Maßstab aus den Gitterlinien mit data-wert) und rechnet nach.
//
// Farbcodierung: Graph f blau, Sekante orange, Tangente und f′ grün, Steigungsdreieck und
// Normale violett, Warnung (Knick, keine Ableitung) rot, Hilfslinien grau.

import { mountUebungsaufgaben } from "../../../aufgaben.js?v=3";
import { AUFGABEN, parseZahl } from "./aufgaben-differentialrechnung.js?v=6";

// ---------- Helfer ----------

const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function svgText(x, y, text, attrs = {}) {
  const t = svgEl("text", Object.assign({ x: Number(x).toFixed(2), y: Number(y).toFixed(2), "text-anchor": "middle" }, attrs));
  t.textContent = text;
  return t;
}
function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === "class") e.className = attrs[k];
    else if (k === "html") e.innerHTML = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  (Array.isArray(children) ? children : [children]).forEach((c) => {
    if (c == null) return;
    e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return e;
}
const ZAHLFORMATE = new Map();
function zahlformat(stellen) {
  let f = ZAHLFORMATE.get(stellen);
  if (!f) ZAHLFORMATE.set(stellen, (f = new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen })));
  return f;
}
// Deutsche Schreibweise, echtes Minuszeichen; gerundet VOR der Ausgabe, damit kein „−0“ entsteht.
function num(x, stellen = 4) {
  const f = Math.pow(10, stellen);
  const g = Math.round(x * f) / f;
  return zahlformat(stellen).format(g === 0 ? 0 : g).replace("-", "−");
}
function numK(x, stellen = 4) {
  return Math.round(x * Math.pow(10, stellen)) < 0 ? `(${num(x, stellen)})` : num(x, stellen);
}
// „=“ oder „≈“: Entscheidend ist, ob die Anzeige mit dieser Stellenzahl den Wert genau trifft.
function zeichen(x, stellen = 4) {
  const f = Math.pow(10, stellen);
  return Math.abs(x * f - Math.round(x * f)) < 1e-7 ? "=" : "≈";
}
// „rund “ vor einer Zahl, die die Anzeige nicht genau trifft — für Sätze wie „höchstens rund 0,04“.
function rund(x, stellen = 4) {
  return zeichen(x, stellen) === "≈" ? "rund " : "";
}
// Winkel immer mit zwei Nachkommastellen: 49,40° statt 49,4°.
function numFest(x, stellen = 2) {
  const f = Math.pow(10, stellen);
  const g = Math.round(x * f) / f;
  return new Intl.NumberFormat("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen }).format(g === 0 ? 0 : g).replace("-", "−");
}
// Ein Summand mit Rechenzeichen davor — das Vorzeichen steckt nur hier.
function plusMinus(x, stellen = 4) {
  return (x < 0 ? "− " : "+ ") + num(Math.abs(x), stellen);
}
function bruch(z, n) {
  return `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
}
// Eine Gerade m · x + b als Text, ohne „1x“, „+ −“ und „+ 0“.
function geradeText(m, b, v = "x", stellen = 4) {
  const mt = Math.abs(m) === 1 ? (m < 0 ? "−" : "") + v : `${num(m, stellen)}${v}`;
  if (Math.abs(m) < 1e-12) return num(b, stellen);
  if (Math.abs(b) < 1e-12) return mt;
  return `${mt} ${plusMinus(b, stellen)}`;
}
// Der Linearfaktor (x − r) mit richtigem Vorzeichen; für r = 0 steht nur x da.
function linearfaktor(r) {
  if (Math.abs(r) < 1e-12) return "x";
  return `(x ${plusMinus(-r)})`;
}
const HOCH = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const hoch = (n) => String(n).split("").map((c) => HOCH[c] || c).join("");
const VIELFACH = ["", "einfach", "doppelt", "dreifach", "vierfach", "fünffach", "sechsfach", "siebenfach"];
function regler(id) {
  return Number(document.getElementById(id).value);
}
function wahl(id) {
  return document.getElementById(id).value;
}
// Die Stellenzahl kommt aus dem step-Attribut: Bei step = 0,25 sind es zwei Stellen.
function reglerRaster(id) {
  const e = document.getElementById(id);
  const stellen = (String(e.step).split(".")[1] || "").length;
  return Number(Number(e.value).toFixed(stellen));
}
// Regler lügen nicht: Ein begrenzter Wert wird in den Regler zurückgeschrieben.
function begrenzt(id, wert, min, max) {
  const w = Math.min(max, Math.max(min, wert));
  if (w !== wert) document.getElementById(id).value = String(w);
  return w;
}
// Bereich eines Reglers, der von der gewählten Funktion abhängt — samt Startwert.
function setzeBereich(id, min, max, start) {
  const e = document.getElementById(id);
  e.min = String(min);
  e.max = String(max);
  e.value = String(start);
}
// Reiter (x₀-Methode / h-Methode): Die Wahl steht am Reiter-Element als data-aktiv.
function reiterWahl(name) {
  const r = document.querySelector(`.reiter[data-reiter="${name}"]`);
  return (r && r.dataset.aktiv) || "x";
}
function verdrahteReiter(beiWechsel) {
  document.querySelectorAll(".reiter").forEach((r) => {
    r.dataset.aktiv = "x";
    r.querySelectorAll(".reiter-leiste button").forEach((b) => {
      b.addEventListener("click", () => {
        r.dataset.aktiv = b.dataset.wahl;
        r.querySelectorAll(".reiter-leiste button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
        r.querySelectorAll(".reiter-feld").forEach((f) => { f.hidden = f.dataset.feld !== b.dataset.wahl; });
        beiWechsel(r.dataset.reiter);
      });
    });
  });
}
function setzeAnzeige(id, text) {
  document.getElementById(id).textContent = text;
}
function zeige(mountId, ...knoten) {
  const m = document.getElementById(mountId);
  m.innerHTML = "";
  knoten.forEach((k) => m.appendChild(k));
}
function setzeHtml(id, html) {
  document.getElementById(id).innerHTML = html;
}
function setzeText(id, text) {
  document.getElementById(id).textContent = text;
}
function flaeche(breite, hoehe) {
  return svgEl("svg", { viewBox: `0 0 ${breite} ${hoehe}`, width: breite, height: hoehe, class: "geo-svg", preserveAspectRatio: "xMidYMid meet" });
}
function schritt(spanne, ziel = 6) {
  const roh = spanne / ziel;
  const p = Math.pow(10, Math.floor(Math.log10(roh)));
  const m = roh / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
// Stellen für eine Achsenbeschriftung: so viele, wie der Gitterabstand braucht — beim
// Funktionenmikroskop liegen die Linien 0,0005 auseinander.
function stellenFuer(d) {
  return d >= 1 ? 0 : Math.max(0, Math.ceil(-Math.log10(d) - 1e-9));
}
// Für einen unverzerrten Ausschnitt: y-Bereich passend zur Breite, damit Steigungen und rechte
// Winkel im Bild stimmen.
function gleichY(xmin, xmax, ymitte, breite, hoehe) {
  const halb = ((xmax - xmin) * (hoehe - 46)) / (breite - 60) / 2;
  return [ymitte - halb, ymitte + halb];
}

// Koordinatensystem mit reellem x. Die Gitterlinien tragen ihren Wert als data-wert; die
// Zeichenfläche hat einen Clip-Rahmen, damit Äste, die nach oben weglaufen, sauber abgeschnitten
// werden statt über die Beschriftung zu laufen.
let clipZaehler = 0;
function koordinatenXY({ breite = 560, hoehe = 320, xmin, xmax, ymin, ymax, xName = "x", yName = "y", zahlen = true, panel = null }) {
  const links = 46, rechts = 14, oben = 18, unten = 28;
  const X = (x) => links + ((x - xmin) / (xmax - xmin)) * (breite - links - rechts);
  const Y = (y) => hoehe - unten - ((y - ymin) / (ymax - ymin)) * (hoehe - oben - unten);
  const svg = flaeche(breite, hoehe);
  if (panel) svg.setAttribute("data-panel", panel);
  const id = `clip-${++clipZaehler}`;
  const defs = svgEl("defs");
  const cp = svgEl("clipPath", { id });
  cp.appendChild(svgEl("rect", { x: links, y: oben, width: breite - links - rechts, height: hoehe - oben - unten }));
  defs.appendChild(cp);
  svg.appendChild(defs);
  // So viele Gitterlinien, wie Platz für ihre Zahlen ist — ein schmales Bild bekommt weniger.
  const dx = schritt(xmax - xmin, Math.max(4, Math.min(8, Math.round((breite - links - rechts) / 62))));
  const dy = schritt(ymax - ymin, Math.max(3, Math.min(6, Math.round((hoehe - oben - unten) / 48))));
  const stx = stellenFuer(dx), sty = stellenFuer(dy);
  for (let i = Math.ceil(xmin / dx - 1e-9); i * dx <= xmax + 1e-9 * dx; i++) {
    const w = Number((i * dx).toFixed(stx + 2));
    svg.appendChild(svgEl("line", { x1: X(w).toFixed(2), x2: X(w).toFixed(2), y1: oben, y2: hoehe - unten, class: "fr-gitter", "data-achse": "x", "data-wert": String(w), "stroke-opacity": "0.55" }));
    if (zahlen) svg.appendChild(svgText(X(w), hoehe - unten + 14, num(w, stx), { class: "fr-text" }));
  }
  for (let i = Math.ceil(ymin / dy - 1e-9); i * dy <= ymax + 1e-9 * dy; i++) {
    const w = Number((i * dy).toFixed(sty + 2));
    svg.appendChild(svgEl("line", { x1: links, x2: breite - rechts, y1: Y(w).toFixed(2), y2: Y(w).toFixed(2), class: "fr-gitter", "data-achse": "y", "data-wert": String(w) }));
    if (zahlen) svg.appendChild(svgText(links - 6, Y(w) + 4, num(w, sty), { class: "fr-text", "text-anchor": "end" }));
  }
  const xa = ymin <= 0 && ymax >= 0 ? 0 : ymin;
  const ya = xmin <= 0 && xmax >= 0 ? 0 : xmin;
  svg.appendChild(svgEl("line", { x1: links, x2: breite - rechts, y1: Y(xa).toFixed(2), y2: Y(xa).toFixed(2), class: "fr-achse" }));
  svg.appendChild(svgEl("line", { x1: X(ya).toFixed(2), x2: X(ya).toFixed(2), y1: oben - 4, y2: hoehe - unten, class: "fr-achse" }));
  if (xName) svg.appendChild(svgText(breite - rechts, hoehe - 4, xName, { class: "fr-text", "text-anchor": "end" }));
  if (yName) svg.appendChild(svgText(X(ya) + 6, oben - 5, yName, { class: "fr-text", "text-anchor": "start" }));
  const ebene = svgEl("g", { "clip-path": `url(#${id})` });
  svg.appendChild(ebene);
  return { svg, ebene, X, Y, links, rechts, oben, unten, breite, hoehe, xmin, xmax, ymin, ymax };
}

// Ein Funktionsgraph als Pfad. Wo f nicht definiert ist (NaN) oder weit aus dem Bild läuft, wird
// der Pfad unterbrochen. klasseVon(x, y) erlaubt, Teile anders zu färben (steigend / fallend); jeder
// Teil bekommt seine Klasse als data-teil, damit die Prüfung ihn auslesen kann.
function graph(K, f, x1, x2, { schritte = 400, klasseVon = () => "", rolle = "graph", basis = "fr-linie" } = {}) {
  const reichweite = (K.ymax - K.ymin) * 3;
  let pfad = "", klasse = null;
  const zeichne = () => {
    if (pfad) K.ebene.appendChild(svgEl("path", { d: pfad, class: basis + " " + (klasse || ""), "data-rolle": rolle, "data-teil": klasse || "graph" }));
    pfad = "";
  };
  let vorher = null;
  for (let i = 0; i <= schritte; i++) {
    const x = x1 + ((x2 - x1) * i) / schritte;
    const y = f(x);
    const gueltig = Number.isFinite(y) && y > K.ymin - reichweite && y < K.ymax + reichweite;
    if (!gueltig) { zeichne(); vorher = null; continue; }
    const k = klasseVon(x, y);
    if (vorher && k !== klasse) {
      // Klassenwechsel: am alten Punkt beginnen, damit keine Lücke entsteht.
      zeichne();
      pfad = `M ${K.X(vorher[0]).toFixed(2)} ${K.Y(vorher[1]).toFixed(2)}`;
    }
    klasse = k;
    pfad += `${pfad ? " L" : "M"} ${K.X(x).toFixed(2)} ${K.Y(y).toFixed(2)}`;
    vorher = [x, y];
  }
  zeichne();
}
// Punkte liegen in der beschnittenen Ebene: Ein Punkt außerhalb des Wertebereichs wird nicht über
// die Achsenbeschriftung gemalt.
function punkt(K, x, y, klasse, attrs = {}) {
  K.ebene.appendChild(svgEl("circle", Object.assign({ cx: K.X(x).toFixed(2), cy: K.Y(y).toFixed(2), r: 5, class: klasse }, attrs)));
}
function strecke(K, x1, y1, x2, y2, klasse, attrs = {}) {
  K.ebene.appendChild(svgEl("line", Object.assign({ x1: K.X(x1).toFixed(2), y1: K.Y(y1).toFixed(2), x2: K.X(x2).toFixed(2), y2: K.Y(y2).toFixed(2), class: klasse }, attrs)));
}
// Eine Gerade durch (x0 | y0) mit Steigung m, über die ganze Breite — die Ebene schneidet ab.
function gerade(K, m, x0, y0, klasse, attrs = {}) {
  strecke(K, K.xmin, y0 + m * (K.xmin - x0), K.xmax, y0 + m * (K.xmax - x0), klasse,
    Object.assign({ "data-steigung": String(m), "data-x0": String(x0), "data-y0": String(y0) }, attrs));
}
function vieleck(K, punkte, klasse, attrs = {}) {
  K.ebene.appendChild(svgEl("polygon", Object.assign({ points: punkte.map(([x, y]) => `${K.X(x).toFixed(2)},${K.Y(y).toFixed(2)}`).join(" "), class: klasse }, attrs)));
}
function rechteck(K, x1, y1, x2, y2, klasse, attrs = {}) {
  K.ebene.appendChild(svgEl("rect", Object.assign({
    x: K.X(Math.min(x1, x2)).toFixed(2), y: K.Y(Math.max(y1, y2)).toFixed(2),
    width: Math.abs(K.X(x2) - K.X(x1)).toFixed(2), height: Math.abs(K.Y(y2) - K.Y(y1)).toFixed(2), class: klasse,
  }, attrs)));
}
// Beschriftung in Datenkoordinaten mit Versatz in Bildpunkten. Sie wird in die Zeichenfläche
// zurückgeschoben, statt am Rand abgeschnitten zu werden (mass() richtet mittig aus — ein Text am
// linken Rand ragte sonst halb aus dem Bild).
function beschrift(K, x, y, text, klasse, { dx = 0, dy = 0, anker = "middle" } = {}) {
  const breite = text.length * 7;
  let px = K.X(x) + dx, py = K.Y(y) + dy;
  const lo = anker === "start" ? 4 : anker === "end" ? 4 + breite : 4 + breite / 2;
  const hi = anker === "start" ? K.breite - 4 - breite : anker === "end" ? K.breite - 4 : K.breite - 4 - breite / 2;
  px = Math.min(hi, Math.max(lo, px));
  py = Math.min(K.hoehe - K.unten - 4, Math.max(K.oben + 12, py));
  K.svg.appendChild(svgText(px, py, text, { class: klasse, "text-anchor": anker }));
}
function panelTitel(K, text) {
  K.svg.appendChild(svgText(K.links + 6, K.oben + 14, text, { class: "panel-titel", "text-anchor": "start" }));
}

// Die Funktionen, die auf mehreren Bühnen auftreten — samt Ableitung, damit Tangente und f′ aus
// derselben Quelle kommen.
const FN = {
  para: { f: (x) => x * x, d: (x) => 2 * x },
  kubik: { f: (x) => 0.5 * x ** 3 - 1.5 * x, d: (x) => 1.5 * x * x - 1.5 },
  quartik: { f: (x) => 0.5 * x ** 4 - x * x + 0.5, d: (x) => 2 * x ** 3 - 2 * x },
  sinus: { f: Math.sin, d: Math.cos },
  wurzel: { f: Math.sqrt, d: (x) => 0.5 / Math.sqrt(x) },
  fall: { f: (t) => 5 * t * t, d: (t) => 10 * t },
  sattel: { f: (x) => 0.25 * x ** 4 - x ** 3, d: (x) => x ** 3 - 3 * x * x },
};

// ================= 1. Mittlere Änderungsrate =================

const MR = {
  fall: { fn: FN.fall, lo: 0, hi: 4, ymin: 0, ymax: 85, v: "t", w: "s", xName: "t in s", yName: "s in m", start: [1, 3], extrema: [] },
  para: { fn: FN.para, lo: -2, hi: 3, ymin: -1, ymax: 9.5, v: "x", w: "f", xName: "x", yName: "y", start: [1, 2], extrema: [0] },
  kubik: { fn: FN.kubik, lo: -2.5, hi: 2.5, ymin: -4.5, ymax: 4.5, v: "x", w: "f", xName: "x", yName: "y", start: [-2, 2], extrema: [-1, 1] },
};
function mrBereich() {
  const d = MR[wahl("mr-art")];
  setzeBereich("mr-a", d.lo, d.hi - 0.5, d.start[0]);
  setzeBereich("mr-b", d.lo + 0.5, d.hi, d.start[1]);
}
function renderMittlere() {
  const art = wahl("mr-art");
  const d = MR[art];
  const fall = art === "fall";
  const a = reglerRaster("mr-a");
  // b liegt immer rechts von a — sonst wäre [a; b] kein Intervall.
  const b = begrenzt("mr-b", reglerRaster("mr-b"), a + 0.5, d.hi);
  const fa = d.fn.f(a), fb = d.fn.f(b), m = (fb - fa) / (b - a);
  setzeAnzeige("mr-a-anzeige", num(a) + (fall ? " s" : ""));
  setzeAnzeige("mr-b-anzeige", num(b) + (fall ? " s" : ""));
  const K = koordinatenXY({ xmin: d.lo, xmax: d.hi, ymin: d.ymin, ymax: d.ymax, xName: d.xName, yName: d.yName });
  graph(K, d.fn.f, d.lo, d.hi);
  gerade(K, m, a, fa, "dr-sekante", { "data-rolle": "sekante" });
  vieleck(K, [[a, fa], [b, fa], [b, fb]], "dr-dreieck-flaeche", { "data-rolle": "dreieck" });
  strecke(K, a, fa, b, fa, "dr-dreieck dx", { "data-rolle": "dx", "data-wert": String(b - a) });
  strecke(K, b, fa, b, fb, "dr-dreieck", { "data-rolle": "dy", "data-wert": String(fb - fa) });
  punkt(K, a, fa, "fr-punkt dr-punkt-q", { "data-rolle": "punkt-a" });
  punkt(K, b, fb, "fr-punkt dr-punkt-q", { "data-rolle": "punkt-b" });
  beschrift(K, a, fa, "A", "dr-text-o", { dx: -10, dy: -8 });
  beschrift(K, b, fb, "B", "dr-text-o", { dx: -10, dy: -8 });
  const einheitX = fall ? " s" : "", einheitY = fall ? " m" : "";
  // Δx unter die waagerechte Kathete, Δy neben die senkrechte — auf der Seite, auf der Platz ist.
  beschrift(K, (a + b) / 2, fa, `Δ${d.v} = ${num(b - a)}${einheitX}`, "dr-text-k", { dy: fb >= fa ? 16 : -8 });
  const rechtsFrei = K.X(b) + 120 < K.breite;
  beschrift(K, b, (fa + fb) / 2, `Δ${d.w === "s" ? "s" : "y"} = ${num(fb - fa)}${einheitY}`, "dr-text-v", { dx: rechtsFrei ? 8 : -8, dy: 4, anker: rechtsFrei ? "start" : "end" });
  zeige("mr-mount", K.svg);

  const z = zeichen(m);
  if (fall) {
    setzeHtml("mr-bilanz",
      `Durchschnittsgeschwindigkeit = ${bruch("s(b) − s(a)", "b − a")} = ${bruch(`${num(fb)} m − ${num(fa)} m`, `${num(b)} s − ${num(a)} s`)} = ${bruch(`${num(fb - fa)} m`, `${num(b - a)} s`)} ${z} <span class="wo">${num(m)} m/s</span>`);
    setzeText("mr-text", `Zwischen ${num(a)} s und ${num(b)} s fällt der Stein im Mittel ${num(m)} Meter pro Sekunde. Schiebe das Intervall nach rechts: Bei gleicher Länge wächst die Durchschnittsgeschwindigkeit — der Stein wird immer schneller. Wie schnell er in einem bestimmten Augenblick ist, sagt der Mittelwert nicht.`);
    return;
  }
  setzeHtml("mr-bilanz",
    `mittlere Änderungsrate = ${bruch(`f(${num(b)}) − f(${num(a)})`, `${num(b)} − ${numK(a)}`)} = ${bruch(`${num(fb)} − ${numK(fa)}`, num(b - a))} ${z} <span class="wo">${num(m)}</span> — die Steigung der Sekante durch A und B.`);
  const gemischt = d.extrema.some((e) => a < e && e < b);
  const richtung = Math.abs(m) < 1e-12 ? "Im Mittel ändert sich f in diesem Intervall gar nicht: f(a) = f(b)." :
    m > 0 ? `Im Mittel wächst f pro Einheit um ${num(m)}.` : `Im Mittel nimmt f pro Einheit um ${num(-m)} ab.`;
  setzeText("mr-text", richtung + (gemischt ? " Achtung: Zwischen a und b steigt f und fällt f auch — die mittlere Änderungsrate verwischt das. Sie vergleicht nur Anfang und Ende." : " Zwischen a und b läuft f nur in eine Richtung."));
}

// ================= 2. Lokale Änderungsrate =================

const LR = {
  para: { fn: FN.para, xs: [-2, 2], start: 1, bild: [-3, 3.5, -1, 10] },
  kubik: { fn: FN.kubik, xs: [-2, 2], start: 1, bild: [-3.2, 3.2, -6, 6] },
  wurzel: { fn: FN.wurzel, xs: [1, 3], start: 1, bild: [0, 4.5, -0.3, 2.5] },
};
const H_LR = [-1, -0.5, -0.1, -0.01, -0.001, 0.001, 0.01, 0.1, 0.5, 1];
function lrBereich() {
  const d = LR[wahl("lr-art")];
  setzeBereich("lr-x", d.xs[0], d.xs[1], d.start);
}
const dq = (f, x0, h) => (f(x0 + h) - f(x0)) / h;
function renderLokal() {
  const d = LR[wahl("lr-art")];
  const x0 = reglerRaster("lr-x");
  const h = H_LR[regler("lr-h")];
  // Derselbe Regler, zwei Schreibweisen: in der x₀-Methode heißt der zweite Punkt Q(x | f(x)),
  // in der h-Methode Q(x₀ + h | f(x₀ + h)). Gerechnet wird in beiden Fällen mit h = x − x₀.
  const mitX = reiterWahl("lr") === "x";
  const x = x0 + h;
  setzeText("lr-h-name", mitX ? "x" : "h");
  setzeAnzeige("lr-x-anzeige", num(x0));
  setzeAnzeige("lr-h-anzeige", mitX ? num(x, 3) : num(h, 3));
  const f = d.fn.f, f0 = f(x0), fq = f(x), q = dq(f, x0, h), m = d.fn.d(x0);
  const [xmin, xmax, ymin, ymax] = d.bild;
  const K = koordinatenXY({ xmin, xmax, ymin, ymax });
  graph(K, f, Math.max(xmin, 0), xmax, { schritte: 500 });
  gerade(K, m, x0, f0, "dr-tangente grenze", { "data-rolle": "tangente" });
  gerade(K, q, x0, f0, "dr-sekante", { "data-rolle": "sekante" });
  // Das Steigungsdreieck der Sekante: Grundseite x − x₀, Höhe f(x) − f(x₀).
  strecke(K, x0, f0, x, f0, "dr-dreieck dx", { "data-rolle": "dx", "data-wert": String(h) });
  strecke(K, x, f0, x, fq, "dr-dreieck", { "data-rolle": "dy", "data-wert": String(fq - f0) });
  punkt(K, x0, f0, "fr-punkt", { "data-rolle": "p" });
  punkt(K, x, fq, "fr-punkt dr-punkt-q", { "data-rolle": "q" });
  beschrift(K, x0, f0, "P", "dr-text-b dr-halo", { dx: -12, dy: -8 });
  // Q liegt bei kleinem Abstand fast auf P — dann bekäme die Beschriftung keinen eigenen Platz.
  // Q steht außen am Dreieck, vom Dreieck weg — so kommt es dem Namen der senkrechten Kathete,
  // der auf derselben Seite auf halber Höhe steht, nicht in die Quere.
  if (Math.abs(h) >= 0.1) beschrift(K, x, fq, "Q", "dr-text-o dr-halo", { dx: h > 0 ? 10 : -10, dy: fq >= f0 ? -8 : 16 });
  // Die Katheten tragen ihre Namen — die Zahlen dazu stehen in der Bilanz darunter. Beschriftet
  // wird nur auf der Außenseite des Dreiecks (innen läuft die Sekante hindurch) und nur, wenn die
  // Kathete lang genug ist: an einer kurzen säße der Name über P oder Q. Passt die Außenseite
  // nicht mehr ins Bild, entfällt der Name lieber, als dass er auf die Sekante rutscht.
  const nameDx = mitX ? "x − x₀" : "h", nameDy = mitX ? "f(x) − f(x₀)" : "f(x₀ + h) − f(x₀)";
  if (Math.abs(K.X(x) - K.X(x0)) >= 70) {
    beschrift(K, (x0 + x) / 2, f0, nameDx, "dr-text-k dr-halo", { dy: fq >= f0 ? 16 : -8 });
  }
  const breiteDy = nameDy.length * 7 + 8;
  const aussenPasst = h > 0 ? K.X(x) + breiteDy < K.breite - 4 : K.X(x) - breiteDy > 4;
  if (Math.abs(K.Y(fq) - K.Y(f0)) >= 40 && aussenPasst) {
    beschrift(K, x, (f0 + fq) / 2, nameDy, "dr-text-v dr-halo", { dx: h > 0 ? 8 : -8, dy: 4, anker: h > 0 ? "start" : "end" });
  }
  zeige("lr-mount", K.svg);

  const kopf = H_LR.map((w) => `<th>${mitX ? num(x0 + w, 3) : num(w, 3)}</th>`).join("");
  const werte = H_LR.map((w) => {
    const v = dq(f, x0, w);
    return `<td data-h="${w}" class="${w === h ? "aktiv" : ""}">${num(v, 6)}</td>`;
  }).join("");
  setzeHtml("lr-tabelle", `<table class="fr-tabelle"><tr><th>${mitX ? "x" : "h"}</th>${kopf}</tr><tr><th>Differenzenquotient</th>${werte}</tr></table>`);
  const genauQ = zeichen(fq, 6) === "=" && zeichen(f0, 6) === "=";
  const formel = mitX
    ? `${bruch(`f(${num(x, 3)}) − f(${num(x0)})`, `${num(x, 3)} − ${numK(x0)}`)}`
    : `${bruch(`f(${num(x0)} ${plusMinus(h, 3)}) − f(${num(x0)})`, num(h, 3))}`;
  setzeHtml("lr-bilanz",
    `${formel} ${genauQ ? "=" : "≈"} ${bruch(`${num(fq, 6)} − ${numK(f0, 6)}`, num(h, 3))} ${zeichen(q, 6)} <span class="wo">${num(q, 6)}</span> — Steigung der Sekante PQ.<br>` +
    `Grenzlage (gestrichelt): Steigung ${zeichen(m)} <span class="wa">${num(m)}</span>; Abstand der Sekantensteigung davon: ${num(Math.abs(q - m), 6)}.`);
  const naeher = mitX ? `Schiebe x näher an x₀ = ${num(x0)}.` : "Verkleinere h.";
  const links = mitX ? `Probiere auch x &lt; x₀: Dann liegt Q links von P.` : `Probiere auch negative h: Dann liegt Q links von P.`;
  setzeText("lr-text", Math.abs(h) >= 0.5
    ? `Q liegt noch weit von P entfernt; die Sekante ist deutlich steiler oder flacher als die gestrichelte Grenzlage. ${naeher}`
    : Math.abs(h) >= 0.1
      ? `Die Sekante dreht sich auf die gestrichelte Gerade zu. ${links.replace("&lt;", "<")}`
      : `Q ist von P kaum noch zu trennen, die Sekante kaum noch von der gestrichelten Geraden. Von links und von rechts nähern sich die Differenzenquotienten derselben Zahl ${num(m)} — das ist die lokale Änderungsrate an der Stelle ${num(x0)}.`);
}

// ================= 3. Die Ableitung: Funktionenmikroskop =================

const FM = {
  para: { fn: FN.para, knick: () => false },
  kubik: { fn: FN.kubik, knick: () => false },
  betrag: {
    fn: { f: (x) => Math.abs(x * x - 1), d: (x) => (x * x > 1 ? 2 * x : -2 * x) },
    // An ±1 hat |x² − 1| einen Knick: links fällt der Graph mit Steigung −2, rechts steigt er mit 2.
    knick: (x) => Math.abs(Math.abs(x) - 1) < 1e-12,
  },
};
const ZOOM = [1, 2, 5, 10, 100, 1000];
function renderMikroskop() {
  const d = FM[wahl("fm-art")];
  const x0 = reglerRaster("fm-x");
  const zoom = ZOOM[regler("fm-z")];
  setzeAnzeige("fm-x-anzeige", num(x0));
  setzeAnzeige("fm-z-anzeige", `${num(zoom)}-fach`);
  const f = d.fn.f, f0 = f(x0);
  // Unverzerrt: Ein Zentimeter nach rechts ist so lang wie einer nach oben, sonst sähe man die
  // Steigung falsch.
  const w = 2 / zoom;
  const [ymin, ymax] = gleichY(x0 - w, x0 + w, f0, 560, 340);
  const K = koordinatenXY({ breite: 560, hoehe: 340, xmin: x0 - w, xmax: x0 + w, ymin, ymax });
  graph(K, f, x0 - w, x0 + w, { schritte: 800 });
  const knick = d.knick(x0);
  let abw = 0;
  if (knick) {
    strecke(K, x0 - w, f0 + 2 * w, x0, f0, "dr-tangente halb", { "data-rolle": "halb-links", "data-steigung": "-2" });
    strecke(K, x0, f0, x0 + w, f0 + 2 * w, "dr-tangente halb", { "data-rolle": "halb-rechts", "data-steigung": "2" });
  } else {
    const m = d.fn.d(x0);
    gerade(K, m, x0, f0, "dr-tangente grenze", { "data-rolle": "tangente" });
    for (let i = 0; i <= 2000; i++) {
      const x = x0 - w + (2 * w * i) / 2000;
      abw = Math.max(abw, Math.abs(f(x) - (f0 + m * (x - x0))));
    }
  }
  punkt(K, x0, f0, "fr-punkt", { "data-rolle": "p", r: 4 });
  zeige("fm-mount", K.svg);
  const fenster = `Fenster: x von ${num(x0 - w, 4)} bis ${num(x0 + w, 4)}, Breite ${num(2 * w, 4)}.`;
  if (knick) {
    setzeHtml("fm-bilanz", `${fenster} Links von P fällt der Graph mit der Steigung <span class="wg">−2</span>, rechts steigt er mit <span class="wg">2</span> — bei jeder Vergrößerung dieselben Zahlen.`);
    setzeText("fm-text", `Unter dem Mikroskop bleibt der Knick ein Knick: Zwei verschieden steile Halbgeraden treffen sich in P. Es gibt keine Gerade, der sich der Graph anschmiegt — an der Stelle ${num(x0)} hat f keine Ableitung.`);
    return;
  }
  const m = d.fn.d(x0);
  const prozent = (100 * abw) / (ymax - ymin);
  const st = abw >= 0.01 ? 4 : Math.min(10, stellenFuer(abw) + 2);
  setzeHtml("fm-bilanz",
    `${fenster} Graph und Tangente (Steigung f′(${num(x0)}) = <span class="wa">${num(m)}</span>) liegen im Fenster höchstens ${rund(abw, st)}${num(abw, st)} auseinander — das sind ${rund(prozent, 2)}${num(prozent, 2)} % der Fensterhöhe.`);
  setzeText("fm-text", zoom >= 100
    ? `Bei ${num(zoom)}-facher Vergrößerung ist der Graph von der Tangente mit der Steigung ${num(m)} nicht mehr zu unterscheiden. Im Kleinen ist f eine Gerade — das meint „lokal linear“.`
    : zoom >= 5
      ? `Der Graph wird gerader; der Abstand zur Tangente schrumpft schneller als das Fenster. Vergrößere weiter.`
      : `Noch ist der Graph deutlich gekrümmt. Vergrößere den Ausschnitt um P.`);
}

// ================= 4. Im Sachzusammenhang =================

// Drei Situationen mit quadratischem Modell f(x) = p · x² + q · x + r. Der Differenzenquotient ist
// dann p · (x + x₀) + q und die Ableitung 2p · x₀ + q — dieselbe x₀-Methode wie in Abschnitt 3,
// ohne die Ableitungsregeln, die erst danach kommen. Gerechnet wird mit den Reglerwerten.
const SZ = {
  becken: { p: -0.5, q: 20, r: 0, lo: 0, hi: 20, schritt: 1, start: [2, 6, 10], ymin: 0, ymax: 220,
    v: "t", w: "V", xName: "t in min", yName: "V in l", ex: "min", ey: "l", rate: "l/min" },
  temperatur: { p: -0.5, q: 4, r: 12, lo: 0, hi: 10, schritt: 0.5, start: [1, 3, 6], ymin: 0, ymax: 22,
    v: "t", w: "ϑ", xName: "t in h", yName: "ϑ in °C", ex: "h", ey: "°C", rate: "°C/h" },
  kosten: { p: 0.02, q: 2, r: 100, lo: 0, hi: 100, schritt: 5, start: [20, 60, 40], ymin: 0, ymax: 520,
    v: "x", w: "K", xName: "x in Stück", yName: "K in €", ex: "Stück", ey: "€", rate: "€/Stück" },
};
function szBereich() {
  const d = SZ[wahl("sz-art")];
  for (const [id, min, max, start] of [["sz-a", d.lo, d.hi - d.schritt, d.start[0]], ["sz-b", d.lo + d.schritt, d.hi, d.start[1]], ["sz-x", d.lo, d.hi, d.start[2]]]) {
    document.getElementById(id).step = String(d.schritt);
    setzeBereich(id, min, max, start);
  }
}
// Die drei Ausdrücke als Sätze — mit „zu“ und „ab“ je nach Vorzeichen.
function szSaetze(art, a, b, x0, dl, m, r) {
  const um = (x) => num(Math.abs(x));
  if (art === "becken") {
    return [
      `Von Minute ${num(a)} bis Minute ${num(b)} kommen ${num(dl)} Liter dazu.`,
      `In dieser Zeit fließen im Mittel ${num(m)} Liter pro Minute zu.`,
      Math.abs(r) < 1e-12 ? `Nach ${num(x0)} Minuten fließt nichts mehr zu: Die momentane Änderungsrate ist 0 Liter pro Minute.`
        : `Nach ${num(x0)} Minuten fließen in diesem Augenblick ${num(r)} Liter pro Minute zu.`,
    ];
  }
  if (art === "temperatur") {
    const richtung = (x) => (x > 1e-12 ? "steigt" : "sinkt");
    return [
      Math.abs(dl) < 1e-12 ? `Bei t = ${num(b)} h ist es genauso warm wie bei t = ${num(a)} h: Die Änderung ist 0 °C — obwohl die Temperatur zwischendurch erst gestiegen und dann gesunken ist.`
        : `Von t = ${num(a)} h bis t = ${num(b)} h ${richtung(dl)} die Temperatur um ${um(dl)} °C.`,
      Math.abs(m) < 1e-12 ? "Im Mittel ändert sie sich in dieser Zeit nicht: 0 °C pro Stunde."
        : `Sie ${richtung(m)} in dieser Zeit im Mittel um ${um(m)} °C pro Stunde.`,
      Math.abs(r) < 1e-12 ? `Zum Zeitpunkt t₀ = ${num(x0)} h ändert sich die Temperatur in diesem Augenblick nicht — sie steigt nicht mehr und sinkt noch nicht.`
        : `Zum Zeitpunkt t₀ = ${num(x0)} h ${richtung(r)} die Temperatur in diesem Augenblick um ${um(r)} °C pro Stunde.`,
    ];
  }
  return [
    `Steigt die Produktion von ${num(a)} auf ${num(b)} Stück, steigen die Kosten um ${num(dl)} €.`,
    `Jedes zusätzliche Stück kostet dabei im Mittel ${num(m)} €.`,
    `Bei ${num(x0)} Stück steigen die Kosten in diesem Augenblick um ${num(r)} € pro Stück — so viel kostet ungefähr das nächste Stück.`,
  ];
}
function renderSachzusammenhang() {
  const art = wahl("sz-art");
  const d = SZ[art];
  const f = (x) => d.p * x * x + d.q * x + d.r;
  const a = reglerRaster("sz-a");
  // b liegt immer rechts von a — sonst wäre [a; b] kein Intervall.
  const b = begrenzt("sz-b", reglerRaster("sz-b"), a + d.schritt, d.hi);
  const x0 = reglerRaster("sz-x");
  const fa = f(a), fb = f(b), dl = fb - fa, m = dl / (b - a), r = 2 * d.p * x0 + d.q, fx = f(x0);
  setzeText("sz-x-name", `${d.v}₀`);
  setzeAnzeige("sz-a-anzeige", `${num(a)} ${d.ex}`);
  setzeAnzeige("sz-b-anzeige", `${num(b)} ${d.ex}`);
  setzeAnzeige("sz-x-anzeige", `${num(x0)} ${d.ex}`);
  const K = koordinatenXY({ xmin: d.lo, xmax: d.hi, ymin: d.ymin, ymax: d.ymax, xName: d.xName, yName: d.yName });
  graph(K, f, d.lo, d.hi);
  gerade(K, m, a, fa, "dr-sekante", { "data-rolle": "sekante" });
  strecke(K, a, fa, b, fa, "dr-dreieck dx", { "data-rolle": "dx" });
  strecke(K, b, fa, b, fb, "dr-dreieck", { "data-rolle": "dy" });
  gerade(K, r, x0, fx, "dr-tangente", { "data-rolle": "tangente" });
  punkt(K, a, fa, "fr-punkt dr-punkt-q", { "data-rolle": "punkt-a" });
  punkt(K, b, fb, "fr-punkt dr-punkt-q", { "data-rolle": "punkt-b" });
  punkt(K, x0, fx, "fr-punkt dr-punkt-t", { "data-rolle": "punkt-x0" });
  beschrift(K, a, fa, "A", "dr-text-o", { dx: -10, dy: -8 });
  beschrift(K, b, fb, "B", "dr-text-o", { dx: -10, dy: -8 });
  beschrift(K, x0, fx, "P", "dr-text-g", { dx: 10, dy: 16 });
  // Die Änderung neben die senkrechte Kathete — auf der Seite, auf der Platz ist.
  const rechtsFrei = K.X(b) + 110 < K.breite;
  beschrift(K, b, (fa + fb) / 2, `${num(dl)} ${d.ey}`, "dr-text-v", { dx: rechtsFrei ? 8 : -8, dy: 4, anker: rechtsFrei ? "start" : "end" });
  zeige("sz-mount", K.svg);
  const w = d.w, v = d.v;
  const dq = `${num(d.p)} · (${v} + ${v}₀) ${plusMinus(d.q)}`;
  setzeHtml("sz-bilanz",
    `<span class="wb">Änderung:</span> ${w}(${num(b)}) − ${w}(${num(a)}) = ${num(fb)} − ${numK(fa)} = <strong data-rolle="aenderung">${num(dl)}</strong> ${d.ey}<br>` +
    `<span class="wo">Mittlere Änderungsrate:</span> ${bruch(`${num(dl)} ${d.ey}`, `${num(b - a)} ${d.ex}`)} ${zeichen(m)} <strong data-rolle="mittel">${num(m)}</strong> ${d.rate}<br>` +
    `<span class="wa">Momentane Änderungsrate:</span> ${bruch(`${w}(${v}) − ${w}(${v}₀)`, `${v} − ${v}₀`)} = ${dq} → ${geradeText(2 * d.p, d.q, v + "₀")} für ${v} → ${v}₀; &nbsp; ${w}′(${num(x0)}) = <strong data-rolle="momentan">${num(r)}</strong> ${d.rate}<br>` +
    `Bestand zum Vergleich: ${w}(${num(x0)}) = <span data-rolle="bestand">${num(fx)}</span> ${d.ey} — eine Menge, keine Rate.`);
  const s = szSaetze(art, a, b, x0, dl, m, r);
  setzeHtml("sz-text", s.map((t, i) => `<span data-rolle="satz-${i + 1}">${t}</span>`).join(" "));
}

// ================= 5. Grafisches Differenzieren =================

const GD = {
  para: { fn: FN.para, xs: [-2.5, 2.5], oben: [-1, 7], unten: [-5.5, 5.5], start: -2 },
  kubik: { fn: FN.kubik, xs: [-2.5, 2.5], oben: [-4.5, 4.5], unten: [-2.5, 8.5], start: -2.2 },
  quartik: { fn: FN.quartik, xs: [-1.6, 1.6], oben: [-0.6, 2], unten: [-5.5, 5.5], start: -1.5 },
  sinus: { fn: FN.sinus, xs: [-3.1, 3.1], oben: [-1.6, 1.6], unten: [-1.6, 1.6], start: -3 },
};
function gdBereich() {
  const d = GD[wahl("gd-art")];
  setzeBereich("gd-x", d.xs[0], d.xs[1], d.start);
}
function renderGrafisch() {
  const art = wahl("gd-art");
  const d = GD[art];
  const x0 = reglerRaster("gd-x");
  const ganz = document.getElementById("gd-ganz").checked;
  setzeAnzeige("gd-x-anzeige", num(x0, 1));
  const f0 = d.fn.f(x0), m = d.fn.d(x0);
  // Rechts bleibt Platz für das Steigungsdreieck der Breite 1.
  const xmin = d.xs[0] - 0.4, xmax = d.xs[1] + 1.2;
  const K1 = koordinatenXY({ breite: 560, hoehe: 250, xmin, xmax, ymin: d.oben[0], ymax: d.oben[1], panel: "f" });
  panelTitel(K1, "Graph von f");
  graph(K1, d.fn.f, xmin, xmax, { schritte: 500 });
  gerade(K1, m, x0, f0, "dr-tangente", { "data-rolle": "tangente" });
  vieleck(K1, [[x0, f0], [x0 + 1, f0], [x0 + 1, f0 + m]], "dr-dreieck-flaeche", { "data-rolle": "dreieck" });
  strecke(K1, x0, f0, x0 + 1, f0, "dr-dreieck dx", { "data-rolle": "dx", "data-wert": "1" });
  strecke(K1, x0 + 1, f0, x0 + 1, f0 + m, "dr-dreieck", { "data-rolle": "dy", "data-wert": String(m) });
  punkt(K1, x0, f0, "fr-punkt", { "data-rolle": "p" });
  beschrift(K1, x0 + 0.5, f0, "1", "dr-text-k", { dy: m >= 0 ? 15 : -7 });
  beschrift(K1, x0 + 1, f0 + m / 2, `${num(m, 2)}`, "dr-text-v", { dx: 7, dy: 4, anker: "start" });

  const K2 = koordinatenXY({ breite: 560, hoehe: 210, xmin, xmax, ymin: d.unten[0], ymax: d.unten[1], yName: "y", panel: "a" });
  panelTitel(K2, "Graph von f′ (Tangentensteigungen)");
  if (ganz) graph(K2, d.fn.d, d.xs[0], d.xs[1], { schritte: 400, basis: "dr-ableitung loesung", rolle: "loesung" });
  if (x0 - d.xs[0] > 1e-9) graph(K2, d.fn.d, d.xs[0], x0, { schritte: Math.max(2, Math.round((x0 - d.xs[0]) * 80)), basis: "dr-ableitung", rolle: "spur" });
  strecke(K2, x0, 0, x0, m, "dr-balken", { "data-rolle": "balken", "data-wert": String(m) });
  punkt(K2, x0, m, "fr-punkt dr-punkt-t", { "data-rolle": "punkt-ableitung" });
  zeige("gd-mount", K1.svg, K2.svg);

  const z = zeichen(m, 2);
  const wie = Math.abs(m) < 0.005 ? "bleibt die Tangente auf gleicher Höhe" : m > 0 ? `steigt die Tangente um ${rund(m, 2)}${num(m, 2)}` : `fällt die Tangente um ${rund(m, 2)}${num(-m, 2)}`;
  setzeHtml("gd-bilanz",
    `x₀ = ${num(x0, 1)}: Auf eine Einheit nach rechts ${wie} — also f′(${num(x0, 1)}) ${z} <span class="wa">${num(m, 2)}</span>. Unten entsteht der Punkt (${num(x0, 1)} | ${num(m, 2)}).`);
  const lage = Math.abs(m) < 0.005 ? "Hier ist die Tangente waagerecht: f′ hat eine Nullstelle." :
    m > 0 ? "f steigt hier, also liegt der Punkt von f′ oberhalb der x-Achse." : "f fällt hier, also liegt der Punkt von f′ unterhalb der x-Achse.";
  setzeText("gd-text", lage + (art === "sinus" ? " Fällt dir auf, wem der untere Graph gleicht? Im Leistungskurs klärt das Thema 2.2." : " Fahre weiter: Die grüne Spur unten ist der Graph der Ableitungsfunktion."));
}

// ================= 6. Das wachsende Quadrat =================

function renderQuadrat() {
  const x = reglerRaster("pq-x");
  const h = reglerRaster("pq-h");
  setzeAnzeige("pq-x-anzeige", num(x));
  setzeAnzeige("pq-h-anzeige", `${num(h, 2)} (x = ${num(x + h, 2)})`);
  // 420 × 406 Bildpunkte bei 0 … 4,2 in beiden Richtungen: unverzerrt, damit Flächen Flächen bleiben.
  const K = koordinatenXY({ breite: 420, hoehe: 406, xmin: 0, xmax: 4.2, ymin: 0, ymax: 4.2, xName: "", yName: "", zahlen: false });
  rechteck(K, 0, 0, x, x, "dr-quadrat", { "data-rolle": "quadrat" });
  rechteck(K, x, 0, x + h, x, "dr-streifen", { "data-rolle": "streifen-rechts" });
  rechteck(K, 0, x, x, x + h, "dr-streifen oben", { "data-rolle": "streifen-oben" });
  rechteck(K, x, x, x + h, x + h, "dr-ecke", { "data-rolle": "ecke" });
  beschrift(K, x / 2, x / 2, "x₀²", "dr-text-b", { dy: 5 });
  beschrift(K, x / 2, 0, `x₀ = ${num(x)}`, "dr-text-b", { dy: -8 });
  beschrift(K, x + h, x / 2, "x₀ · Δx", "dr-text-o", { dx: 6, dy: 4, anker: "start" });
  beschrift(K, x / 2, x + h, "x₀ · Δx", "dr-text-v", { dy: -7 });
  beschrift(K, x + h, x + h, "Δx²", "dr-text-r", { dx: 6, dy: -6, anker: "start" });
  zeige("pq-mount", K.svg);
  const zuwachs = 2 * x * h + h * h;
  setzeHtml("pq-bilanz",
    `Zuwachs: x² − x₀² = 2 · x₀ · Δx + Δx² = 2 · ${num(x)} · ${num(h, 2)} + ${num(h, 2)}² = ${num(2 * x * h)} + ${num(h * h)} = ${num(zuwachs)}<br>` +
    `Geteilt durch Δx = x − x₀: ${bruch("x² − x₀²", "x − x₀")} = 2x₀ + Δx = x + x₀ = ${num(2 * x)} + ${num(h, 2)} = <span class="wo">${num(2 * x + h)}</span>. Für x → x₀ bleibt <span class="wa">2x₀ = ${num(2 * x)}</span>.`);
  const anteil = (100 * h * h) / zuwachs;
  setzeText("pq-text", `Das Eckquadrat Δx² macht ${zeichen(anteil, 1)} ${num(anteil, 1)} % des Zuwachses aus. Halbiert man Δx, werden die Streifen halb so breit, das Eckquadrat aber nur noch ein Viertel so groß — nach dem Teilen durch Δx bleiben die beiden Streifen x₀ · Δx übrig, also 2x₀.`);
}

// ================= 7. Faktorregel und Summenregel =================

function renderRegeln() {
  const art = wahl("rg-art");
  const x0 = reglerRaster("rg-x");
  setzeAnzeige("rg-x-anzeige", num(x0));
  document.getElementById("rg-k-label").hidden = art !== "faktor";
  if (art === "faktor") {
    const k = reglerRaster("rg-k");
    setzeAnzeige("rg-k-anzeige", num(k));
    const g = (x) => 0.5 * x * x, gd = x0, g0 = g(x0), fd = k * gd, f0 = k * g0;
    // Rechts Platz für das Steigungsdreieck der Breite 1 bei x₀ = 2.
    const K = koordinatenXY({ xmin: -2.5, xmax: 3.3, ymin: -7, ymax: 10 });
    graph(K, g, -2.5, 3.3, { basis: "fr-linie duenn2", rolle: "g" });
    graph(K, (x) => k * g(x), -2.5, 3.3, { rolle: "f" });
    gerade(K, gd, x0, g0, "dr-tangente grenze", { "data-rolle": "tangente-g" });
    gerade(K, fd, x0, f0, "dr-tangente", { "data-rolle": "tangente-f" });
    strecke(K, x0, g0, x0 + 1, g0, "dr-dreieck dx duenn", { "data-rolle": "dx-g" });
    strecke(K, x0 + 1, g0, x0 + 1, g0 + gd, "dr-dreieck duenn", { "data-rolle": "dy-g", "data-wert": String(gd) });
    strecke(K, x0, f0, x0 + 1, f0, "dr-dreieck dx", { "data-rolle": "dx-f" });
    strecke(K, x0 + 1, f0, x0 + 1, f0 + fd, "dr-dreieck", { "data-rolle": "dy-f", "data-wert": String(fd) });
    punkt(K, x0, g0, "fr-punkt", { "data-rolle": "p-g", r: 4 });
    punkt(K, x0, f0, "fr-punkt", { "data-rolle": "p-f" });
    // Beide Beschriftungen rechts neben ihre Kathete; liegen die Mitten der Katheten keine
    // 18 Bildpunkte auseinander, rückt die von f nach oben — sonst stünden sie übereinander.
    const yg = K.Y(g0 + gd / 2), yf0 = K.Y(f0 + fd / 2);
    const yf = Math.abs(yf0 - yg) < 18 ? yg - 18 : yf0;
    const rechtsFrei = K.X(x0 + 1) + 100 < K.breite;
    const lx = K.X(x0 + 1) + (rechtsFrei ? 7 : -7), anker = rechtsFrei ? "start" : "end";
    K.svg.appendChild(svgText(lx, yg + 4, `g′(x₀) = ${num(gd)}`, { class: "dr-text-v", "text-anchor": anker }));
    K.svg.appendChild(svgText(lx, yf + 4, `f′(x₀) = ${num(fd)}`, { class: "dr-text-g", "text-anchor": anker }));
    zeige("rg-mount", K.svg);
    setzeHtml("rg-bilanz",
      `g(x) = 0,5x², g′(x) = x, also g′(${num(x0)}) = ${num(gd)}. f(x) = ${numK(k)} · g(x): Jeder Funktionswert wird mit ${numK(k)} multipliziert, das Steigungsdreieck der Breite 1 wird ${numK(k)}-mal so hoch.<br>` +
      `f′(${num(x0)}) = k · g′(${num(x0)}) = ${numK(k)} · ${numK(gd)} = <span class="wa">${num(fd)}</span>`);
    setzeText("rg-text", k < 0
      ? "Ein negativer Faktor spiegelt den Graphen an der x-Achse: Aus Steigen wird Fallen, die Steigung wechselt ihr Vorzeichen — und wird trotzdem nur mit k multipliziert."
      : k === 0 ? "Mit k = 0 wird f zur Nullfunktion: waagerecht, Steigung 0 = 0 · g′(x₀)." : "Der Faktor streckt den Graphen in y-Richtung. Die Breite des Steigungsdreiecks bleibt 1, seine Höhe wächst mit — genau das sagt die Faktorregel.");
    return;
  }
  const g = (x) => 0.5 * x * x, h = (x) => 0.2 * x ** 3, f = (x) => g(x) + h(x);
  const gd = x0, hd = 0.6 * x0 * x0, fd = gd + hd, f0 = f(x0);
  const K = koordinatenXY({ xmin: -2.5, xmax: 3.3, ymin: -4, ymax: 8 });
  graph(K, g, -2.5, 3.3, { basis: "fr-linie duenn2", rolle: "g" });
  graph(K, h, -2.5, 3.3, { basis: "fr-linie kopie", rolle: "h" });
  graph(K, f, -2.5, 3.3, { rolle: "f" });
  gerade(K, fd, x0, f0, "dr-tangente", { "data-rolle": "tangente-f" });
  // Die beiden Steigungen werden übereinandergestapelt: erst g′, darauf h′ — zusammen f′.
  strecke(K, x0, f0, x0 + 1, f0, "dr-dreieck dx", { "data-rolle": "dx-f" });
  strecke(K, x0 + 1, f0, x0 + 1, f0 + gd, "dr-dreieck", { "data-rolle": "dy-g", "data-wert": String(gd) });
  strecke(K, x0 + 1, f0 + gd, x0 + 1, f0 + gd + hd, "dr-dreieck h", { "data-rolle": "dy-h", "data-wert": String(hd) });
  punkt(K, x0, f0, "fr-punkt", { "data-rolle": "p-f" });
  beschrift(K, x0 + 1, f0 + gd / 2, `g′ = ${num(gd)}`, "dr-text-v", { dx: 7, dy: 4, anker: "start" });
  beschrift(K, x0 + 1, f0 + gd + hd / 2, `h′ = ${num(hd)}`, "dr-text-o", { dx: -7, dy: 4, anker: "end" });
  zeige("rg-mount", K.svg);
  setzeHtml("rg-bilanz",
    `g(x) = 0,5x² ⟹ g′(${num(x0)}) = ${num(gd)}; &nbsp; h(x) = 0,2x³ ⟹ h′(x) = 0,6x², h′(${num(x0)}) = ${num(hd)}<br>` +
    `f′(${num(x0)}) = g′(${num(x0)}) + h′(${num(x0)}) = ${num(gd)} + ${numK(hd)} = <span class="wa">${num(fd)}</span> — die beiden Katheten liegen übereinander und reichen genau bis zur Tangente von f.`);
  setzeText("rg-text", "Gestrichelt: g (blau) und h (orange). Weil f an jeder Stelle die Summe der beiden ist, wächst f auf eine Einheit nach rechts um das, was g wächst, plus das, was h wächst.");
}

// ================= 8. Produktregel =================

function renderProdukt() {
  const x = reglerRaster("pk-x");
  const h = reglerRaster("pk-h");
  setzeAnzeige("pk-x-anzeige", num(x, 2));
  setzeAnzeige("pk-h-anzeige", num(h, 2));
  const v = (t) => 0.25 * t * t + 1;
  const u0 = x, v0 = v(x), du = h, dv = v(x + h) - v(x);
  // 420 × 406 Bildpunkte bei 0 … 2,8 in beiden Richtungen: unverzerrt.
  const K = koordinatenXY({ breite: 420, hoehe: 406, xmin: 0, xmax: 2.8, ymin: 0, ymax: 2.8, xName: "", yName: "", zahlen: false });
  rechteck(K, 0, 0, u0, v0, "dr-quadrat", { "data-rolle": "rechteck" });
  rechteck(K, u0, 0, u0 + du, v0, "dr-streifen", { "data-rolle": "streifen-rechts" });
  rechteck(K, 0, v0, u0, v0 + dv, "dr-streifen oben", { "data-rolle": "streifen-oben" });
  rechteck(K, u0, v0, u0 + du, v0 + dv, "dr-ecke", { "data-rolle": "ecke" });
  beschrift(K, u0 / 2, v0 / 2, "u · v", "dr-text-b", { dy: 5 });
  beschrift(K, u0 / 2, 0, `u = ${num(u0, 2)}`, "dr-text-b", { dy: -8 });
  beschrift(K, 0, v0, `v = ${num(v0, 4)}`, "dr-text-b", { dx: 6, dy: 16, anker: "start" });
  beschrift(K, u0 + du, v0 / 2, "v · Δu", "dr-text-o", { dx: 6, dy: 4, anker: "start" });
  beschrift(K, u0 / 2, v0 + dv, "u · Δv", "dr-text-v", { dy: -7 });
  beschrift(K, u0 + du, v0 + dv, "Δu · Δv", "dr-text-r", { dx: 6, dy: -6, anker: "start" });
  zeige("pk-mount", K.svg);
  const zuwachs = v0 * du + u0 * dv + du * dv;
  const grenz = 1 * v0 + u0 * 0.5 * x;
  setzeHtml("pk-bilanz",
    `u(x) = x, v(x) = 0,25x² + 1. Δu = h = ${num(du, 2)}, Δv = v(${num(x + h, 2)}) − v(${num(x, 2)}) = ${num(dv, 6)}<br>` +
    `Δ(u · v) = v · Δu + u · Δv + Δu · Δv = ${num(v0 * du, 6)} + ${num(u0 * dv, 6)} + ${num(du * dv, 6)} = ${num(zuwachs, 6)}; geteilt durch h: <span class="wo">${num(zuwachs / h, 4)}</span><br>` +
    `Für h → 0: u′ · v + u · v′ = 1 · ${num(v0, 4)} + ${num(u0, 2)} · ${num(0.5 * x, 4)} = <span class="wa">${num(grenz, 4)}</span>`);
  setzeText("pk-text", `Die rote Ecke Δu · Δv macht ${zeichen((100 * du * dv) / zuwachs, 1)} ${num((100 * du * dv) / zuwachs, 1)} % des Zuwachses aus. Nach dem Teilen durch h ist sie Δu : h · Δv = 1 · Δv — und Δv geht mit h gegen 0. Übrig bleiben die beiden Streifen: v · u′ und u · v′.`);
}

// ================= 9. Regeln kombinieren — Fehler finden =================

// Sechs Lösungen, jede Zeile eine Gleichung „f(x) = …“ (umgeschrieben) oder „f′(x) = …“ (abgeleitet).
// fehler ist die Nummer der ersten falschen Zeile (−1: alles richtig); die Zeilen danach rechnen mit
// dem Fehler konsequent weiter. f ist die Funktion, behauptet die Ableitung, die die letzte Zeile
// nennt — damit rechnet die Probe. Die Prüfung liest die Zeilen als Text und rechnet selbst nach.
const SUP = (s) => `<sup>${s}</sup>`;
const FK = {
  michael: {
    name: "Michael", aufgabe: `f(x) = ${bruch("4", "x³")}`, f: (x) => 4 / x ** 3, behauptet: (x) => 12 * x * x,
    zeilen: [["f", "f(x) = 4 · x³"], ["ab", "f′(x) = 12x²"]],
    fehler: 0,
    erklaerung: `In Zeile 1: ${bruch("1", "x³")} ist x⁻³, nicht x³ — ein x im Nenner bekommt beim Umschreiben einen negativen Exponenten. Zeile 2 rechnet mit dem Fehler weiter.`,
    richtig: ["f(x) = 4 · x⁻³", `f′(x) = 4 · (−3) · x⁻⁴ = −12x⁻⁴ = ${bruch("−12", "x⁴")}`],
  },
  simone: {
    name: "Simone", aufgabe: "f(x) = 6√x", f: (x) => 6 * Math.sqrt(x), behauptet: (x) => 3 * Math.sqrt(x),
    zeilen: [["f", `f(x) = 6 · x${SUP("½")}`], ["ab", `f′(x) = 6 · ½ · x${SUP("½")} = 3√x`]],
    fehler: 1,
    erklaerung: `In Zeile 2: Der Exponent muss um 1 kleiner werden, von ½ auf −½. Mit x${SUP("½")} stünde wieder √x da — nur mit einem anderen Faktor.`,
    richtig: [`f′(x) = 6 · ½ · x${SUP("−½")} = 3x${SUP("−½")} = ${bruch("3", "√x")}`],
  },
  thomas: {
    name: "Thomas", aufgabe: "f(x) = (2x + 1) · (x² − 3)", f: (x) => (2 * x + 1) * (x * x - 3), behauptet: (x) => 4 * x,
    zeilen: [["ab", "f′(x) = 2 · 2x = 4x"]],
    fehler: 0,
    erklaerung: "In Zeile 1: Thomas hat beide Faktoren abgeleitet und die Ableitungen multipliziert. Die Produktregel aus Abschnitt 8 sagt (u · v)′ = u′ · v + u · v′ — mit u = 2x + 1 und v = x² − 3:",
    richtig: ["f′(x) = 2 · (x² − 3) + (2x + 1) · 2x = 6x² + 2x − 6"],
  },
  caroline: {
    name: "Caroline", aufgabe: "f(x) = 5x⁴ − 3x² + 7x − 2", f: (x) => 5 * x ** 4 - 3 * x * x + 7 * x - 2, behauptet: (x) => 20 * x ** 3 - 6 * x + 5,
    zeilen: [["ab", "f′(x) = 20x³ − 6x + 7 − 2 = 20x³ − 6x + 5"]],
    fehler: 0,
    erklaerung: "In Zeile 1: Der konstante Summand −2 fällt beim Ableiten weg — er verschiebt den Graphen nur nach unten und ändert keine Steigung (Abschnitt 7).",
    richtig: ["f′(x) = 20x³ − 6x + 7"],
  },
  johannes: {
    name: "Johannes", aufgabe: "f(x) = x² · √x", f: (x) => x * x * Math.sqrt(x), behauptet: (x) => 2.5 * x * Math.sqrt(x),
    zeilen: [["f", `f(x) = x² · x${SUP("½")} = x${SUP("5/2")}`], ["ab", `f′(x) = ${bruch("5", "2")} · x${SUP("3/2")} = 2,5x√x`]],
    fehler: -1,
    erklaerung: `Alles richtig: x² · x${SUP("½")} = x${SUP("5/2")} nach dem Potenzgesetz, dann die Potenzregel mit dem Exponenten ${bruch("5", "2")}. Zur Probe mit der Produktregel: 2x · √x + x² · ${bruch("1", "2√x")} = 2x√x + 0,5x√x = 2,5x√x.`,
    richtig: [],
  },
  petra: {
    name: "Petra", aufgabe: `f(x) = ${bruch("x³ − 2x", "x")}`, f: (x) => (x ** 3 - 2 * x) / x, behauptet: (x) => 3 * x * x - 2,
    zeilen: [["ab", `f′(x) = ${bruch("3x² − 2", "1")} = 3x² − 2`]],
    fehler: 0,
    erklaerung: "In Zeile 1: Petra hat Zähler und Nenner einzeln abgeleitet — so leitet man einen Bruch nicht ab. Erst kürzen, dann ableiten (für x ≠ 0):",
    richtig: ["f(x) = x² − 2", "f′(x) = 2x"],
  },
};
const FK_X0 = 2, FK_H = 0.001;
let fkAntwort = null;   // null: noch nicht geantwortet; sonst die gewählte Zeile (−1: „Alles richtig“)
function renderKombinieren() {
  const d = FK[wahl("fk-wahl")];
  const m = document.getElementById("fk-loesung");
  m.innerHTML = "";
  m.appendChild(el("p", { class: "fk-aufgabe", html: `${d.name} soll <span class="fk-term" data-art="aufgabe">${d.aufgabe}</span> ableiten:` }));
  d.zeilen.forEach(([art, html], i) => {
    let klasse = "fk-zeile";
    if (fkAntwort !== null) {
      if (i === d.fehler) klasse += " fehler";
      else if (i === fkAntwort) klasse += " daneben";
    }
    const b = el("button", { type: "button", class: klasse, "data-nr": String(i), "data-art": art,
      html: `<span class="fk-nr">(${i + 1})</span> <span class="fk-term">${html}</span>` });
    b.addEventListener("click", () => { fkAntwort = i; renderKombinieren(); });
    m.appendChild(b);
  });
  const ok = el("button", { type: "button", class: "btn fk-alles" + (fkAntwort === -1 ? (d.fehler === -1 ? " richtig" : " daneben") : ""), "data-nr": "-1", html: "✓ Alles richtig" });
  ok.addEventListener("click", () => { fkAntwort = -1; renderKombinieren(); });
  m.appendChild(ok);
  if (fkAntwort === null) {
    setzeHtml("fk-bilanz", "Klicke auf die erste falsche Zeile — oder auf „Alles richtig“.");
    setzeText("fk-text", "Tipp: Prüfe zuerst das Umschreiben, dann jede Regel für sich.");
    return;
  }
  // Probe mit dem Differenzenquotienten aus Abschnitt 2 — sie zeigt, ob das Ergebnis stimmt, aber nicht, wo der Fehler sitzt.
  const behauptet = d.behauptet(FK_X0), dq = (d.f(FK_X0 + FK_H) - d.f(FK_X0)) / FK_H;
  // Der einseitige Differenzenquotient mit 0,001 weicht hier höchstens um 0,1 % ab; ein vergessener
  // Summand wie bei Caroline (153 statt 155) liegt schon bei 1,3 % — 5 % hätten ihn durchgelassen.
  const passt = Math.abs(behauptet - dq) < 0.005 * (1 + Math.abs(dq));
  setzeHtml("fk-bilanz",
    `Probe an der Stelle ${FK_X0}: Die Lösung liefert f′(${FK_X0}) ${zeichen(behauptet)} <strong data-rolle="behauptet">${num(behauptet)}</strong>; ` +
    `der Differenzenquotient ${bruch(`f(${num(FK_X0 + FK_H, 3)}) − f(${FK_X0})`, num(FK_H, 3))} ${zeichen(dq)} <strong data-rolle="dq">${num(dq)}</strong> — ` +
    (passt ? `<span class="wa">passt</span>.` : `<span class="wg">passt nicht</span>.`) +
    (d.richtig.length ? `<br>Richtig gerechnet: ${d.richtig.map((r) => `<span class="fk-term" data-rolle="richtig">${r}</span>`).join("; ")}` : ""));
  const getroffen = fkAntwort === d.fehler;
  let text;
  if (getroffen) text = `✓ Richtig erkannt. ${d.erklaerung}`;
  else if (fkAntwort === -1) text = "✗ Nicht ganz: In dieser Lösung steckt ein Fehler — die Probe zeigt es. Suche die erste Zeile, die nicht stimmt.";
  else if (d.fehler === -1) text = `✗ Zeile ${fkAntwort + 1} ist richtig — und die übrigen auch. ${d.erklaerung}`;
  else if (fkAntwort > d.fehler) text = `✗ Zeile ${fkAntwort + 1} rechnet nur mit einem früheren Fehler weiter. Der eigentliche Fehler steht weiter oben.`;
  else text = `✗ Zeile ${fkAntwort + 1} stimmt. Der Fehler steckt weiter unten.`;
  document.getElementById("fk-text").innerHTML = text;
  document.getElementById("fk-text").dataset.ergebnis = getroffen ? "ok" : "falsch";
}

// ================= 10. Tangente, Normale, Winkel =================

const GRAD = 180 / Math.PI;
// −1/m als Bruch, wenn m ganzzahlig ist — sonst als Dezimalzahl.
function kehrText(m) {
  const k = -1 / m;
  if (Number.isInteger(m) && Math.abs(m) > 1) return (k < 0 ? "−" : "") + bruch("1", String(Math.abs(m)));
  return num(k);
}
function kehrPlain(m) {
  const k = -1 / m;
  if (Number.isInteger(m) && Math.abs(m) > 1) return `${k < 0 ? "−" : ""}1/${Math.abs(m)}`;
  return num(k);
}
function bogenPfad(K, x0, y0, r, von, bis) {
  let d = "";
  for (let i = 0; i <= 40; i++) {
    const t = (von + ((bis - von) * i) / 40) / GRAD;
    d += `${i ? " L" : "M"} ${(K.X(x0) + r * Math.cos(t)).toFixed(2)} ${(K.Y(y0) - r * Math.sin(t)).toFixed(2)}`;
  }
  return d;
}
function renderTangente() {
  const art = wahl("tn-art");
  const normale = art === "normale";
  document.getElementById("tn-x-label").hidden = !normale;
  document.getElementById("tn-d-label").hidden = !normale;
  document.getElementById("tn-m-label").hidden = art !== "winkel";
  document.getElementById("tn-w-label").hidden = art !== "vorgabe";
  document.getElementById("tn-c-label").hidden = art !== "xachse";
  if (art === "vorgabe") return renderWinkelVorgabe();
  if (art === "xachse") return renderWinkelXAchse();
  // 560 × 520 Bildpunkte, x von −3,5 bis 3,5: unverzerrt, damit der rechte Winkel ein rechter ist.
  const [ymin, ymax] = gleichY(-3.5, 3.5, 1.818, 560, 520);
  const K = koordinatenXY({ breite: 560, hoehe: 520, xmin: -3.5, xmax: 3.5, ymin, ymax });
  graph(K, FN.para.f, -3.5, 3.5, { schritte: 500 });
  if (normale) {
    const x0 = reglerRaster("tn-x");
    const d = reglerRaster("tn-d");
    setzeAnzeige("tn-x-anzeige", num(x0));
    setzeAnzeige("tn-d-anzeige", `${num(d * 90, 1)}°`);
    const y0 = x0 * x0, m = 2 * x0;
    gerade(K, m, x0, y0, "dr-tangente", { "data-rolle": "tangente" });
    if (m !== 0) gerade(K, -1 / m, x0, y0, "dr-normale", { "data-rolle": "normale" });
    else strecke(K, x0, K.ymin, x0, K.ymax, "dr-normale", { "data-rolle": "normale", "data-senkrecht": "1" });
    vieleck(K, [[x0, y0], [x0 + 1, y0], [x0 + 1, y0 + m]], "dr-dreieck-flaeche", { "data-rolle": "dreieck" });
    // Starre Drehung um P: Jede Ecke wird um denselben Winkel gedreht, die Seitenlängen bleiben.
    const th = (d * Math.PI) / 2, c = Math.cos(th), s = Math.sin(th);
    const dreh = ([ex, ey]) => [x0 + ex * c - ey * s, y0 + ex * s + ey * c];
    vieleck(K, [[x0, y0], dreh([1, 0]), dreh([1, m])], "dr-dreieck-flaeche gedreht", { "data-rolle": "dreieck-gedreht", "data-winkel": String(d * 90) });
    punkt(K, x0, y0, "fr-punkt", { "data-rolle": "p" });
    beschrift(K, x0 + 0.5, y0, "1", "dr-text-k", { dy: m >= 0 ? 15 : -7 });
    beschrift(K, x0 + 1, y0 + m / 2, `m = ${num(m)}`, "dr-text-v", { dx: 7, dy: 4, anker: "start" });
    beschrift(K, x0, y0, "P", "dr-text-b", { dx: -12, dy: -8 });
    zeige("tn-mount", K.svg);
    const b = y0 - m * x0;
    if (m === 0) {
      setzeHtml("tn-bilanz", `f′(0) = 0: Die Tangente ist waagerecht, t(x) = 0. Die Normale steht senkrecht darauf: <span class="wr">x = 0</span> — eine senkrechte Gerade, keine Funktion.`);
    } else {
      const bn = y0 + x0 / m;
      // Bei m = ±1 ist die Normalensteigung ∓1 — dann ohne „1x“.
      const nText = Math.abs(m) === 1 ? geradeText(-1 / m, bn) : `${kehrText(m)}x ${plusMinus(bn)}`;
      setzeHtml("tn-bilanz",
        `f′(${num(x0)}) = 2 · ${numK(x0)} = ${num(m)}; &nbsp; Tangente: t(x) = ${num(m)} · (x ${plusMinus(-x0)}) + ${num(y0)} = <span class="wa">${geradeText(m, b)}</span><br>` +
        `Normale: Steigung −1 : ${numK(m)} = ${kehrText(m)}; &nbsp; n(x) = <span class="wr">${nText}</span>. Probe: ${num(m)} · (${kehrText(m)}) = −1`);
    }
    setzeText("tn-text", d === 0
      ? "Dreh das violette Steigungsdreieck mit dem Regler „Drehung“ um P."
      : d < 1
        ? `Das Dreieck ist um ${num(d * 90, 1)}° gedreht; seine Seiten bleiben 1 und ${num(Math.abs(m))} lang.`
        : `Nach 90° zeigt die Kathete der Länge 1 nach oben und die Kathete der Länge ${num(Math.abs(m))} nach ${m >= 0 ? "links" : "rechts"}: Die Hypotenuse liegt auf der Normalen. Ihre Steigung ist 1 : ${numK(-m)} = ${kehrPlain(m)} = −1/m.`);
    return;
  }
  const mg = reglerRaster("tn-m");
  setzeAnzeige("tn-m-anzeige", num(mg, 2));
  const al = Math.atan(2) * GRAD, be = Math.atan(mg) * GRAD, diff = Math.abs(al - be);
  const ga = diff <= 90 ? diff : 180 - diff;
  gerade(K, 2, 1, 1, "dr-tangente", { "data-rolle": "tangente" });
  gerade(K, mg, 1, 1, "dr-gerade-g", { "data-rolle": "gerade-g" });
  strecke(K, -3.5, 1, 3.5, 1, "dr-verbinder", { "data-rolle": "waagerechte" });
  punkt(K, 1, 1, "fr-punkt", { "data-rolle": "p" });
  // Der Schnittwinkel liegt zwischen den beiden Richtungen, die höchstens 90° auseinander sind.
  const beG = diff <= 90 ? be : be < al ? be + 180 : be - 180;
  K.svg.appendChild(svgEl("path", { d: bogenPfad(K, 1, 1, 36, 0, al), class: "dr-winkel", "data-rolle": "winkel-alpha", "data-grad": String(al) }));
  K.svg.appendChild(svgEl("path", { d: bogenPfad(K, 1, 1, 54, 0, be), class: "dr-winkel b", "data-rolle": "winkel-beta", "data-grad": String(be) }));
  K.svg.appendChild(svgEl("path", { d: bogenPfad(K, 1, 1, 22, Math.min(al, beG), Math.max(al, beG)), class: "dr-winkel g", "data-rolle": "winkel-gamma", "data-grad": String(ga) }));
  const lab = (r, w, t, k) => K.svg.appendChild(svgText(K.X(1) + r * Math.cos(w / GRAD), K.Y(1) - r * Math.sin(w / GRAD) + 4, t, { class: k }));
  lab(46, al / 2, "α", "dr-text-v");
  if (Math.abs(be) > 6) lab(66, be / 2, "β", "dr-text-o");
  if (ga > 8) lab(30, (al + beG) / 2, "γ", "dr-text-g");
  beschrift(K, 1, 1, "P", "dr-text-b", { dx: 14, dy: 16 });
  zeige("tn-mount", K.svg);
  setzeHtml("tn-bilanz",
    `f′(1) = 2: α = tan⁻¹(2) ≈ <span class="wr">${numFest(al)}°</span>; &nbsp; g′(1) = ${num(mg, 2)}: β = tan⁻¹(${num(mg, 2)}) ${zeichen(be, 2)} <span class="wo">${numFest(be)}°</span><br>` +
    `|α − β| ${zeichen(diff, 2)} ${numFest(diff)}° ${diff <= 90 ? "≤ 90°, also γ = |α − β|" : "&gt; 90°, also γ = 180° − |α − β|"} ${zeichen(ga, 2)} <span class="wa">${numFest(ga)}°</span>`);
  setzeText("tn-text", Math.abs(mg - 2) < 1e-9
    ? "g hat in P dieselbe Steigung wie f: g ist die Tangente, der Schnittwinkel ist 0° — die Graphen berühren sich."
    : Math.abs(mg + 0.5) < 1e-9
      ? "g hat die Steigung −1/2 = −1/f′(1): g ist die Normale, der Schnittwinkel ist 90°."
      : "Der Schnittwinkel zweier Graphen ist der Winkel zwischen ihren Tangenten im gemeinsamen Punkt — hier zwischen der grünen Tangente an f und der Geraden g selbst.");
}

// Vorgegebener Steigungswinkel α an f(x) = x²: f′(x) = 2x = tan α, also x = tan α : 2 — genau eine
// Stelle, weil 2x jeden Wert genau einmal annimmt.
function renderWinkelVorgabe() {
  const w = reglerRaster("tn-w");
  setzeAnzeige("tn-w-anzeige", `${num(w)}°`);
  const m = Math.tan(w / GRAD), x0 = m / 2, y0 = x0 * x0;
  const [ymin, ymax] = gleichY(-3.5, 3.5, 1.818, 560, 520);
  const K = koordinatenXY({ breite: 560, hoehe: 520, xmin: -3.5, xmax: 3.5, ymin, ymax });
  graph(K, FN.para.f, -3.5, 3.5, { schritte: 500 });
  gerade(K, m, x0, y0, "dr-tangente", { "data-rolle": "tangente" });
  strecke(K, -3.5, y0, 3.5, y0, "dr-verbinder", { "data-rolle": "waagerechte" });
  punkt(K, x0, y0, "fr-punkt", { "data-rolle": "p" });
  K.svg.appendChild(svgEl("path", { d: bogenPfad(K, x0, y0, 40, Math.min(0, w), Math.max(0, w)), class: "dr-winkel", "data-rolle": "winkel-alpha", "data-grad": String(w) }));
  if (Math.abs(w) >= 10) K.svg.appendChild(svgText(K.X(x0) + 52 * Math.cos(w / 2 / GRAD), K.Y(y0) - 52 * Math.sin(w / 2 / GRAD) + 4, "α", { class: "dr-text-v" }));
  beschrift(K, x0, y0, "P", "dr-text-b", { dx: -12, dy: w >= 0 ? -8 : 18 });
  zeige("tn-mount", K.svg);
  setzeHtml("tn-bilanz",
    `Gesucht ist die Stelle mit f′(x) = tan(${num(w)}°) ${zeichen(m)} <span class="wr">${num(m)}</span>.<br>` +
    `f′(x) = 2x, also 2x ${zeichen(m)} ${num(m)} ⟹ x ${zeichen(x0)} <span class="wa">${num(x0)}</span>; &nbsp; P(${num(x0)} | ${num(y0)}).`);
  setzeText("tn-text", w === 0
    ? "Steigungswinkel 0°: Die Tangente ist waagerecht — das ist beim Scheitel (0 | 0) der Fall."
    : `Weil 2x jeden Wert genau einmal annimmt, gibt es genau eine solche Stelle. Bei anderen Funktionen kann f′(x) = tan α keine, eine oder mehrere Lösungen haben.${Math.abs(w) >= 60 ? " Je näher α an 90° rückt, desto weiter außen liegt P — eine senkrechte Tangente hat die Parabel nirgends." : ""}`);
}

// f(x) = x² − c schneidet die x-Achse bei ±√c, dort ist f′ = ±2√c. Die x-Achse hat den Steigungswinkel
// 0°, also ist der Schnittwinkel der Betrag des Steigungswinkels der Tangente.
function renderWinkelXAchse() {
  const c = reglerRaster("tn-c");
  setzeAnzeige("tn-c-anzeige", num(c));
  const xn = Math.sqrt(c), m = 2 * xn, al = Math.atan(m) * GRAD;
  const [ymin, ymax] = gleichY(-3.5, 3.5, 0.2, 560, 520);
  const K = koordinatenXY({ breite: 560, hoehe: 520, xmin: -3.5, xmax: 3.5, ymin, ymax });
  graph(K, (x) => x * x - c, -3.5, 3.5, { schritte: 500 });
  gerade(K, m, xn, 0, "dr-tangente", { "data-rolle": "tangente" });
  gerade(K, -m, -xn, 0, "dr-tangente grenze", { "data-rolle": "tangente-links" });
  punkt(K, xn, 0, "dr-schneidet", { "data-rolle": "nullstelle", r: 6 });
  punkt(K, -xn, 0, "dr-schneidet", { "data-rolle": "nullstelle", r: 6 });
  K.svg.appendChild(svgEl("path", { d: bogenPfad(K, xn, 0, 40, 0, al), class: "dr-winkel", "data-rolle": "winkel-alpha", "data-grad": String(al) }));
  K.svg.appendChild(svgText(K.X(xn) + 54 * Math.cos(al / 2 / GRAD), K.Y(0) - 54 * Math.sin(al / 2 / GRAD) + 4, "α", { class: "dr-text-v" }));
  zeige("tn-mount", K.svg);
  const wurzel = Number.isInteger(xn) ? `√${num(c)} = ±${num(xn)}` : `√${num(c)} ${zeichen(xn)} ±${num(xn)}`;
  setzeHtml("tn-bilanz",
    `Nullstellen: x² − ${num(c)} = 0 ⟹ x = ±${wurzel}.<br>` +
    `f′(x) = 2x, f′(${num(xn)}) ${zeichen(m)} <span class="wr">${num(m)}</span>; &nbsp; Schnittwinkel mit der x-Achse: α = tan⁻¹(${num(m)}) ${zeichen(al, 2)} <span class="wa">${numFest(al)}°</span>.<br>` +
    `Bei −${num(xn)} ist f′ ${zeichen(m)} −${num(m)}, der Steigungswinkel ${zeichen(al, 2)} −${numFest(al)}° — der Schnittwinkel ist wegen der Symmetrie derselbe.`);
  setzeText("tn-text", c <= 0.25
    ? "Je kleiner c, desto flacher schneidet die Parabel die x-Achse. Bei c = 0 berührt sie die Achse nur noch: Schnittwinkel 0°."
    : "Der Schnittwinkel mit der x-Achse ist der Winkel zwischen der Tangente in der Nullstelle und der x-Achse selbst.");
}

// ================= 11. Differenzierbarkeit =================

const DF = {
  naht: { x0: 2, bild: [-0.5, 4.5, -0.5, 8] },
  betrag: { x0: 0, bild: [-2, 2, -0.6, 2.4], f: Math.abs },
  wurzel3: { x0: 0, bild: [-2, 2, -1.6, 1.6], f: Math.cbrt },
};
const H_DF = [1, 0.5, 0.1, 0.01, 0.001];
function renderDifferenzierbar() {
  const art = wahl("df-art");
  const d = DF[art];
  document.getElementById("df-m-label").hidden = art !== "naht";
  const m = reglerRaster("df-m");
  const h = H_DF[regler("df-h")];
  setzeAnzeige("df-m-anzeige", num(m));
  setzeAnzeige("df-h-anzeige", num(h, 3));
  // Die Gerade setzt immer im Punkt (2 | 3) an: f bleibt stetig, nur der Knick hängt an m.
  const f = art === "naht" ? (x) => (x < 2 ? x * x - 2 * x + 3 : 3 + m * (x - 2)) : d.f;
  const x0 = d.x0, f0 = f(x0);
  const links = (w) => (f(x0) - f(x0 - w)) / w, rechts = (w) => (f(x0 + w) - f(x0)) / w;
  const [xmin, xmax, ymin, ymax] = d.bild;
  const K = koordinatenXY({ xmin, xmax, ymin, ymax });
  if (art === "naht") {
    graph(K, (x) => x * x - 2 * x + 3, xmin, 2, { rolle: "teil-links" });
    graph(K, (x) => 3 + m * (x - 2), 2, xmax, { rolle: "teil-rechts" });
  } else graph(K, f, xmin, xmax, { schritte: 800 });
  gerade(K, links(h), x0, f0, "dr-sekante", { "data-rolle": "sekante-links" });
  gerade(K, rechts(h), x0, f0, "dr-sekante rechts", { "data-rolle": "sekante-rechts" });
  punkt(K, x0 - h, f(x0 - h), "fr-punkt dr-punkt-q", { "data-rolle": "q-links" });
  punkt(K, x0 + h, f(x0 + h), "fr-punkt dr-punkt-v", { "data-rolle": "q-rechts" });
  punkt(K, x0, f0, "fr-punkt", { "data-rolle": "p" });
  zeige("df-mount", K.svg);
  const kopf = H_DF.map((w) => `<th>${num(w, 3)}</th>`).join("");
  const zeile = (fn, seite) => H_DF.map((w) => `<td data-seite="${seite}" data-h="${w}" class="${w === h ? "aktiv" : ""}">${num(fn(w), 4)}</td>`).join("");
  setzeHtml("df-tabelle", `<table class="fr-tabelle"><tr><th>|x − x₀|</th>${kopf}</tr><tr><th>von links</th>${zeile(links, "links")}</tr><tr><th>von rechts</th>${zeile(rechts, "rechts")}</tr></table>`);
  const L = links(h), R = rechts(h);
  // x₀-Methode: links ist x = x₀ − |x − x₀|, rechts x = x₀ + |x − x₀|.
  const xl = x0 - h, xr = x0 + h;
  const kopfzeile = `Von links, x = ${num(xl, 3)}: ${bruch(`f(${num(xl, 3)}) − f(${num(x0)})`, `${num(xl, 3)} − ${numK(x0)}`)} ${zeichen(L)} <span class="wo">${num(L)}</span>; &nbsp; von rechts, x = ${num(xr, 3)}: ${bruch(`f(${num(xr, 3)}) − f(${num(x0)})`, `${num(xr, 3)} − ${numK(x0)}`)} ${zeichen(R)} <span class="wr">${num(R)}</span><br>`;
  if (art === "naht") {
    const glatt = Math.abs(m - 2) < 1e-12;
    setzeHtml("df-bilanz", kopfzeile + `Links ist der Quotient gleich x → 2, rechts ist er ${num(m)} für jedes x. ` +
      (glatt ? `<span class="wa">Beide Grenzwerte sind 2: f ist an der Stelle 2 differenzierbar, f′(2) = 2.</span>` : `<span class="wg">Grenzwerte 2 und ${num(m)} verschieden: Knick — f ist an der Stelle 2 stetig, aber nicht differenzierbar.</span>`));
    setzeText("df-text", glatt
      ? "Mit m = 2 setzt die Gerade ohne Knick an die Parabel an — sie ist sogar die Tangente der Parabel im Punkt (2 | 3)."
      : "Die Gerade setzt im richtigen Punkt an (f ist stetig), aber mit einer anderen Steigung als die Parabel dort hat. Stell m so ein, dass der Knick verschwindet.");
    return;
  }
  if (art === "betrag") {
    setzeHtml("df-bilanz", kopfzeile + `<span class="wg">Links immer −1, rechts immer 1: verschiedene Grenzwerte — |x| ist an der Stelle 0 nicht differenzierbar.</span>`);
    setzeText("df-text", "Egal wie nah x an 0 heranrückt: Die linke Sekante fällt mit −1, die rechte steigt mit 1. Der Graph hat einen Knick. Stetig ist |x| bei 0 trotzdem.");
    return;
  }
  setzeHtml("df-bilanz", kopfzeile + `Beide Differenzenquotienten sind ${bruch("∛x", "x")} = |x|<sup>−2/3</sup> und <span class="wg">wachsen über jede Grenze — kein endlicher Grenzwert, also nicht differenzierbar.</span>`);
  setzeText("df-text", "Die Sekanten werden immer steiler und nähern sich der senkrechten Geraden x = 0. Eine senkrechte Tangente hat keine Steigung — ∛x ist bei 0 stetig, aber nicht differenzierbar.");
}

// ================= 12. Ganzrationale Funktionen =================

const GR = {
  f: { f: (x) => 0.5 * x ** 4 - x * x + 0.5, leit: (x) => 0.5 * x ** 4, leitText: "0,5x⁴", name: "f",
    exponenten: "4, 2, 0 — nur gerade", achse: true, punkt: false, grenzen: "f(x) → ∞ für x → ∞ und für x → −∞",
    minus: "f(−x) = 0,5(−x)⁴ − (−x)² + 0,5 = 0,5x⁴ − x² + 0,5 = f(x)" },
  g: { f: (x) => -0.5 * x ** 5 + 1.5 * x ** 3 + 2 * x, leit: (x) => -0.5 * x ** 5, leitText: "−0,5x⁵", name: "g",
    exponenten: "5, 3, 1 — nur ungerade", achse: false, punkt: true, grenzen: "g(x) → −∞ für x → ∞ und g(x) → ∞ für x → −∞",
    minus: "g(−x) = −0,5(−x)⁵ + 1,5(−x)³ + 2(−x) = 0,5x⁵ − 1,5x³ − 2x = −g(x)" },
  h: { f: (x) => 0.5 * x ** 3 - x * x + 1, leit: (x) => 0.5 * x ** 3, leitText: "0,5x³", name: "h",
    exponenten: "3, 2, 0 — gemischt", achse: false, punkt: false, grenzen: "h(x) → ∞ für x → ∞ und h(x) → −∞ für x → −∞",
    minus: "h(−x) = 0,5(−x)³ − (−x)² + 1 = −0,5x³ − x² + 1 — weder h(x) noch −h(x)" },
};
const GR_FENSTER = [2, 3, 5, 10, 20, 50];
function renderGanzrational() {
  const modus = wahl("gr-modus");
  const d = GR[wahl("gr-f")];
  document.getElementById("gr-z-label").hidden = modus !== "aussen";
  document.getElementById("gr-t-label").hidden = modus === "aussen";
  if (modus === "aussen") {
    const X = GR_FENSTER[regler("gr-z")];
    setzeAnzeige("gr-z-anzeige", `−${num(X)} … ${num(X)}`);
    let lo = 0, hi = 0;
    for (let i = 0; i <= 400; i++) {
      const x = -X + (2 * X * i) / 400;
      lo = Math.min(lo, d.f(x), d.leit(x));
      hi = Math.max(hi, d.f(x), d.leit(x));
    }
    const K = koordinatenXY({ xmin: -X, xmax: X, ymin: lo - 0.08 * (hi - lo), ymax: hi + 0.08 * (hi - lo) });
    graph(K, d.leit, -X, X, { schritte: 600, basis: "fr-linie kopie", rolle: "leit" });
    graph(K, d.f, -X, X, { schritte: 600, rolle: "f" });
    zeige("gr-mount", K.svg);
    const qr = d.f(X) / d.leit(X), ql = d.f(-X) / d.leit(-X);
    setzeHtml("gr-bilanz",
      `Verhältnis ${bruch(`${d.name}(x)`, d.leitText)} am Fensterrand: bei x = ${num(X)}: ${rund(qr)}<span class="wo">${num(qr)}</span>; bei x = −${num(X)}: ${rund(ql)}<span class="wo">${num(ql)}</span><br>` +
        `Für x → ±∞ strebt das Verhältnis gegen 1: ${d.grenzen}.`);
    setzeText("gr-text", X <= 3
      ? `Im kleinen Fenster sieht man noch die Einzelheiten von ${d.name} — Buckel und Nullstellen. Zoome heraus.`
      : `Im Fenster ±${num(X)} sind ${d.name} und ${d.leitText} kaum noch zu unterscheiden: Weit draußen bestimmt der Summand mit der höchsten Potenz den Verlauf, die übrigen fallen nicht mehr ins Gewicht.`);
    return;
  }
  const t = reglerRaster("gr-t");
  setzeAnzeige("gr-t-anzeige", modus === "achse" ? `${num(t * 100)} %` : `${num(t * 180)}°`);
  // Unverzerrt: Eine Drehung um den Ursprung muss im Bild eine Drehung bleiben.
  const [ymin, ymax] = gleichY(-5, 5, 0, 560, 500);
  const K = koordinatenXY({ breite: 560, hoehe: 500, xmin: -5, xmax: 5, ymin, ymax });
  graph(K, d.f, -5, 5, { schritte: 600, rolle: "original" });
  const abb = modus === "achse"
    // Umklappen wie eine Buchseite um die y-Achse: Im Bild schrumpft x über 0 auf −x.
    ? ([x, y]) => [(1 - 2 * t) * x, y]
    : ([x, y]) => [x * Math.cos(Math.PI * t) - y * Math.sin(Math.PI * t), x * Math.sin(Math.PI * t) + y * Math.cos(Math.PI * t)];
  let pfad = "";
  for (let i = 0; i <= 600; i++) {
    const x = -5 + (10 * i) / 600, y = d.f(x);
    if (Math.abs(y) > 60) { continue; }
    const [u, v] = abb([x, y]);
    pfad += `${pfad ? " L" : "M"} ${K.X(u).toFixed(2)} ${K.Y(v).toFixed(2)}`;
  }
  K.ebene.appendChild(svgEl("path", { d: pfad, class: "fr-linie kopie", "data-rolle": "kopie", "data-t": String(t) }));
  if (modus === "punkt") punkt(K, 0, 0, "fr-punkt dr-punkt-x", { "data-rolle": "ursprung", r: 4 });
  zeige("gr-mount", K.svg);
  const sym = modus === "achse" ? d.achse : d.punkt;
  const art = modus === "achse" ? "achsensymmetrisch zur y-Achse" : "punktsymmetrisch zum Ursprung";
  setzeHtml("gr-bilanz", `${d.minus}. Exponenten: ${d.exponenten}. ` +
    (sym ? `<span class="wa">${d.name} ist ${art}.</span>` : `<span class="wg">${d.name} ist nicht ${art}.</span>`));
  setzeText("gr-text", t < 1
    ? (modus === "achse" ? "Die orange Kopie wird wie eine Buchseite um die y-Achse umgeklappt. Schieb den Regler bis zum Ende." : "Die orange Kopie dreht sich um den Ursprung. Schieb den Regler bis 180°.")
    : sym ? "Die Kopie liegt genau auf dem Original — der Graph geht bei dieser Bewegung in sich selbst über." : "Die Kopie liegt neben dem Original: Diese Symmetrie hat der Graph nicht.");
}

// ================= 13. Verschieben, strecken, spiegeln =================

// a und b laufen über Listen: 0 ist kein zulässiger Faktor, und ein Regler, der über die 0 liefe,
// stünde einmal auf einem Wert, mit dem nicht gerechnet werden darf.
const VS_A = [-2, -1, -0.5, 0.5, 1, 2, 3];
const VS_B = [-2, -1, -0.5, 0.5, 1, 2];
const VS = {
  quadrat: { f: (x) => x * x, name: "S", p: [0, 0], term: (e) => (e === "x" ? "x²" : `(${e})²`) },
  kubik: { f: (x) => x ** 3, name: "P", p: [1, 1], term: (e) => (e === "x" ? "x³" : `(${e})³`) },
  wurzel: { f: (x) => (x >= 0 ? Math.sqrt(x) : NaN), name: "R", p: [0, 0], term: (e) => (e === "x" ? "√x" : `√(${e})`) },
};
// Der Term nach Schritt s (0 bis 4): erst b, dann a, dann c, dann d — wie im Wissenskasten.
function vsTerm(d, a, b, c, dd, s) {
  let innen = "x";
  if (s >= 1) innen = b === 1 ? "x" : b === -1 ? "−x" : `${num(b)}x`;
  if (s >= 3 && c !== 0) {
    const xc = `x ${plusMinus(-c)}`;
    innen = b === 1 ? xc : b === -1 ? `−(${xc})` : `${num(b)}(${xc})`;
  }
  let t = d.term(innen);
  if (s >= 2) t = a === 1 ? t : a === -1 ? `−${t}` : `${num(a)} · ${t}`;
  if (s >= 4 && dd !== 0) t += ` ${plusMinus(dd)}`;
  return t;
}
function vsFunktion(d, a, b, c, dd, s) {
  const B_ = s >= 1 ? b : 1, A_ = s >= 2 ? a : 1, C_ = s >= 3 ? c : 0, D_ = s >= 4 ? dd : 0;
  return (x) => A_ * d.f(B_ * (x - C_)) + D_;
}
// Wohin der markierte Punkt (u | v) nach Schritt s gewandert ist: (u/b + c | a · v + d).
function vsPunkt(d, a, b, c, dd, s) {
  const [u, v] = d.p;
  return [s >= 1 ? u / b + (s >= 3 ? c : 0) : u, (s >= 2 ? a * v : v) + (s >= 4 ? dd : 0)];
}
function renderVerschieben() {
  const d = VS[wahl("vs-f")];
  const a = VS_A[regler("vs-a")], b = VS_B[regler("vs-b")], c = reglerRaster("vs-c"), dd = reglerRaster("vs-d"), s = regler("vs-s");
  setzeAnzeige("vs-a-anzeige", num(a));
  setzeAnzeige("vs-b-anzeige", num(b));
  setzeAnzeige("vs-c-anzeige", num(c));
  setzeAnzeige("vs-d-anzeige", num(dd));
  setzeAnzeige("vs-s-anzeige", `${s} von 4`);
  const K = koordinatenXY({ breite: 560, hoehe: 460, xmin: -6, xmax: 6, ymin: -7, ymax: 7 });
  graph(K, d.f, -6, 6, { schritte: 800, basis: "fr-linie duenn", rolle: "original" });
  graph(K, vsFunktion(d, a, b, c, dd, s), -6, 6, { schritte: 800, rolle: "stufe" });
  // Der Weg des markierten Punkts über alle bisherigen Schritte.
  const stationen = [0, 1, 2, 3, 4].filter((k) => k <= s).map((k) => vsPunkt(d, a, b, c, dd, k));
  K.ebene.appendChild(svgEl("path", { d: stationen.map(([x, y], i) => `${i ? "L" : "M"} ${K.X(x).toFixed(2)} ${K.Y(y).toFixed(2)}`).join(" "), class: "vs-weg", "data-rolle": "weg" }));
  punkt(K, d.p[0], d.p[1], "fr-punkt duenn", { "data-rolle": "punkt-start", r: 4 });
  const [px, py] = stationen[stationen.length - 1];
  punkt(K, px, py, "fr-punkt dr-punkt-v", { "data-rolle": "punkt-bild" });
  beschrift(K, px, py, s ? `${d.name}′` : d.name, "dr-text-v", { dx: 12, dy: -8 });
  zeige("vs-mount", K.svg);
  const term = vsTerm(d, a, b, c, dd, s);
  setzeHtml("vs-term", s === 4 ? `g(x) = <span data-rolle="term">${term}</span>` : `nach Schritt ${s}: y = <span data-rolle="term">${term}</span>`);
  const fmt = ([x, y]) => `(${num(x)} | ${num(y)})`;
  const zeilen = [`Start: ${d.name}${fmt(d.p)}`];
  const beschreibung = [
    b === 1 ? "b = 1, keine Streckung in x-Richtung" : b === -1 ? "Spiegelung an der y-Achse"
      : `Streckung in x-Richtung mit dem Faktor 1 : ${num(Math.abs(b))} = ${num(1 / Math.abs(b))}${b < 0 ? " und Spiegelung an der y-Achse" : ""}`,
    a === 1 ? "a = 1, keine Streckung in y-Richtung" : a === -1 ? "Spiegelung an der x-Achse"
      : `Streckung in y-Richtung mit dem Faktor ${num(Math.abs(a))}${Math.abs(a) < 1 ? " (eine Stauchung)" : ""}${a < 0 ? " und Spiegelung an der x-Achse" : ""}`,
    c === 0 ? "c = 0, keine Verschiebung in x-Richtung" : `Verschiebung um ${num(Math.abs(c))} nach ${c > 0 ? "rechts" : "links"}`,
    dd === 0 ? "d = 0, keine Verschiebung in y-Richtung" : `Verschiebung um ${num(Math.abs(dd))} nach ${dd > 0 ? "oben" : "unten"}`,
  ];
  for (let k = 1; k <= s; k++) zeilen.push(`<span data-rolle="schritt-${k}">${k}. ${beschreibung[k - 1]}: ${fmt(vsPunkt(d, a, b, c, dd, k))}</span>`);
  setzeHtml("vs-bilanz", `a = ${num(a)}, b = ${num(b)}, c = ${num(c)}, d = ${num(dd)}: g(x) = ${vsTerm(d, a, b, c, dd, 4)}<br>` + zeilen.join("<br>"));
  const hinweis = [
    "Ausgangsgraph. Schieb den Regler „Schritt“, um die vier Abbildungen nacheinander auszuführen.",
    b === 1 ? "Schritt 1 ändert hier nichts, weil b = 1 ist." : `Jeder Punkt behält seine Höhe; sein Abstand zur y-Achse wird mit ${num(Math.abs(1 / b))} multipliziert${b < 0 ? ", und er springt auf die andere Seite der y-Achse" : ""}. In der Klammer steht b · x — der Faktor 1 : b wirkt umgekehrt.`,
    a === 1 ? "Schritt 2 ändert hier nichts, weil a = 1 ist." : `Jeder Punkt behält seine x-Koordinate; seine y-Koordinate wird mit ${num(a)} multipliziert${a < 0 ? " — Punkte über der x-Achse landen darunter und umgekehrt" : ""}.`,
    c === 0 ? "Schritt 3 ändert hier nichts, weil c = 0 ist." : `Der ganze Graph rückt um ${num(Math.abs(c))} nach ${c > 0 ? "rechts" : "links"}. In der Klammer steht x ${plusMinus(-c)} — das Vorzeichen ist umgekehrt.`,
    dd === 0 ? "Schritt 4 ändert hier nichts, weil d = 0 ist." : `Der ganze Graph rückt um ${num(Math.abs(dd))} nach ${dd > 0 ? "oben" : "unten"}. Steigungen ändern sich dabei nicht.`,
  ];
  setzeText("vs-text", hinweis[s]);
}

// ================= 14. Nullstellen und Vielfachheit =================

function renderNullstellen() {
  const r1 = reglerRaster("ns-r1"), r2 = reglerRaster("ns-r2");
  const k1 = Number(wahl("ns-k1")), k2 = Number(wahl("ns-k2"));
  const q = document.getElementById("ns-q").checked;
  setzeAnzeige("ns-r1-anzeige", num(r1));
  setzeAnzeige("ns-r2-anzeige", num(r2));
  const f = (x) => 0.25 * (x - r1) ** k1 * (x - r2) ** k2 * (q ? x * x + 1 : 1);
  const exp = (k) => (k > 1 ? hoch(k) : "");
  setzeHtml("ns-term", `f(x) = 0,25 · ${linearfaktor(r1)}${exp(k1)} · ${linearfaktor(r2)}${exp(k2)}${q ? " · (x² + 1)" : ""}`);
  const K = koordinatenXY({ xmin: -4, xmax: 4, ymin: -4, ymax: 4 });
  graph(K, f, -4, 4, { schritte: 800 });
  const nullstellen = r1 === r2 ? [{ r: r1, k: k1 + k2 }] : [{ r: r1, k: k1 }, { r: r2, k: k2 }].sort((a, b) => a.r - b.r);
  nullstellen.forEach((n, i) => {
    punkt(K, n.r, 0, n.k % 2 ? "dr-schneidet" : "dr-beruehrt", { "data-rolle": "nullstelle", "data-wert": String(n.r), "data-vielfachheit": String(n.k), r: 6 });
    // Liegen zwei Nullstellen nah beieinander, steht die zweite Beschriftung über der Achse.
    const oben = i === 1 && Math.abs(nullstellen[1].r - nullstellen[0].r) < 1.5;
    beschrift(K, n.r, 0, VIELFACH[n.k], "dr-text-g", { dy: oben ? -12 : 22 });
  });
  zeige("ns-mount", K.svg);
  const grad = k1 + k2 + (q ? 2 : 0), summe = k1 + k2;
  const liste = nullstellen.map((n) => `x = ${num(n.r)} (${VIELFACH[n.k]}: ${n.k % 2 ? "Vorzeichenwechsel, der Graph schneidet" : "kein Vorzeichenwechsel, der Graph berührt"})`).join("; ");
  setzeHtml("ns-bilanz",
    `Grad: ${k1} + ${k2}${q ? " + 2" : ""} = <span class="wc">${grad}</span>. Nullstellen: ${liste}.<br>` +
    `Summe der Vielfachheiten: ${summe} ${summe === grad ? "= Grad" : `&lt; Grad ${grad} — der Faktor x² + 1 hat keine Nullstelle`}.`);
  setzeText("ns-text", r1 === r2
    ? `Beide Nullstellen fallen bei ${num(r1)} zusammen: (x ${plusMinus(-r1)})${hoch(k1)} · (x ${plusMinus(-r1)})${hoch(k2)} = (x ${plusMinus(-r1)})${hoch(k1 + k2)}. Die Vielfachheiten addieren sich zu ${k1 + k2}.`
    : "An einer Nullstelle mit ungerader Vielfachheit wechselt das Vorzeichen, an einer mit gerader nicht. Je höher die Vielfachheit, desto flacher schmiegt sich der Graph an die x-Achse.");
}

// ================= 15. Polynomdivision und Koeffizientenvergleich =================

// Drei normierte kubische Funktionen mit ganzen Koeffizienten [a₃, a₂, a₁, a₀]: drei einfache
// Nullstellen, eine doppelte (und x² fehlt), nur eine reelle Nullstelle.
const PD = {
  f1: { k: [1, -2, -5, 6] },
  f2: { k: [1, 0, -3, -2] },
  f3: { k: [1, 1, 0, -2] },
};
// Die Teiler des Absolutglieds, positiv und negativ: die einzigen Kandidaten für ganzzahlige Nullstellen.
function pdTeiler(a0) {
  const out = [];
  for (let n = 1; n <= Math.abs(a0); n++) if (Math.abs(a0) % n === 0) out.push(n, -n);
  return out;
}
function pdBereich() {
  const d = PD[wahl("pd-f")];
  setzeBereich("pd-t", 0, pdTeiler(d.k[3]).length - 1, 0);
  document.getElementById("pd-s").value = "0";
}
const pdWert = (k, x) => ((k[0] * x + k[1]) * x + k[2]) * x + k[3];
// Ein Summand c · xᵖ mit Vorzeichen; erst = true heißt: am Zeilenanfang, ohne „+“. Nullen bleiben
// stehen (0x²), damit jede Potenz ihre Spalte behält.
function pdSummand(c, p, erst) {
  const x = p === 0 ? "" : p === 1 ? "x" : `x${hoch(p)}`;
  const betrag = Math.abs(c) === 1 && p > 0 ? "" : num(Math.abs(c));
  if (erst) return `${c < 0 ? "−" : ""}${betrag}${x}`;
  return `${c < 0 ? "−" : "+"} ${betrag}${x}`;
}
function pdPoly(koef, hoechste) {
  // Ohne Nullen — für den Quotienten und die Ergebniszeilen.
  let s = "";
  koef.forEach((c, i) => {
    if (c === 0) return;
    s += s ? " " + pdSummand(c, hoechste - i, false) : pdSummand(c, hoechste - i, true);
  });
  return s || "0";
}
// Polynomdivision (x³-Polynom) : (x − t), Schritt für Schritt. Jede Zeile kennt ihre Koeffizienten
// und die Potenz ihres ersten Summanden.
function pdDivision(k, t) {
  const q = [], zeilen = [];
  let rest = [k[0], k[1]];        // die beiden obersten Summanden, mit denen der erste Schritt arbeitet
  for (let i = 0; i < 3; i++) {
    const p = 3 - i;              // Potenz des ersten Summanden von rest
    const qi = rest[0];
    q.push(qi);
    const ab = [qi, -t * qi];
    const neu = rest[1] - ab[1];
    zeilen.push({ art: "abzug", schritt: i + 1, p, koef: ab });
    if (i < 2) {
      rest = [neu, k[i + 2]];
      zeilen.push({ art: "rest", schritt: i + 1, p: p - 1, koef: rest.slice() });
    } else zeilen.push({ art: "rest", schritt: i + 1, p: 0, koef: [neu] });
  }
  return { q, r: zeilen[zeilen.length - 1].koef[0], zeilen };
}
function pdSchema(k, t, s) {
  const { q, zeilen } = pdDivision(k, t);
  const zelle = (p, inhalt, klasse = "") => `<td data-p="${p}"${klasse ? ` class="${klasse}"` : ""}>${inhalt}</td>`;
  const leer = (von, bis) => { let h = ""; for (let p = von; p >= bis; p--) h += zelle(p, ""); return h; };
  const quot = s >= 1 ? pdPoly(q.slice(0, Math.min(s, 3)), 2) + (s < 3 ? " …" : "") : "…";
  let html = `<table class="pd-schema"><tr data-art="kopf"><td class="pd-vor">(</td>`;
  for (let p = 3; p >= 0; p--) html += zelle(p, pdSummand(k[3 - p], p, p === 3));
  html += `<td class="pd-nach">) : (x ${plusMinus(-t)}) = <span data-rolle="quotient">${quot}</span></td></tr>`;
  for (const z of zeilen) {
    if (z.schritt > s) break;
    const abzug = z.art === "abzug";
    html += `<tr data-art="${z.art}" data-schritt="${z.schritt}"${abzug ? ' class="pd-abzug"' : ""}><td class="pd-vor"></td>`;
    html += leer(3, z.p + 1);
    // Die Klammer gehört direkt an den ersten und letzten Summanden der abgezogenen Zeile.
    const n = z.koef.length;
    z.koef.forEach((c, i) => {
      const s_ = pdSummand(c, z.p - i, i === 0);
      html += zelle(z.p - i, abzug ? `${i === 0 ? '<span class="pd-klammer">−(</span>' : ""}${s_}${i === n - 1 ? '<span class="pd-klammer">)</span>' : ""}` : s_, abzug ? "voll" : "");
    });
    html += leer(z.p - n, 0);
    html += `<td class="pd-nach">${!abzug && z.p === 0 ? " ← Rest" : ""}</td></tr>`;
  }
  return html + "</table>";
}
function pdVergleich(k, t, s) {
  // (x − t)(ax² + bx + c) = ax³ + (b − t·a)x² + (c − t·b)x − t·c
  const a = k[0], b = k[1] + t * a, c = k[2] + t * b, letzter = -t * c;
  // „b − 2a“, „b − a“, „b + 3a“: der Faktor t ohne „1a“ und ohne „+ −“.
  const mal = (z, v) => `${z === 1 ? "" : num(z)}${v}`;
  const tt = (koef, v) => (t > 0 ? `${koef} − ${mal(t, v)}` : `${koef} + ${mal(-t, v)}`);
  const zeilen = [`<span data-rolle="ansatz">Ansatz: ${pdPoly(k, 3)} = (x ${plusMinus(-t)}) · (ax² + bx + c)</span>`];
  if (s >= 1) zeilen.push(`<span data-rolle="ausmultipliziert">Ausmultipliziert: ax³ + (${tt("b", "a")})x² + (${tt("c", "b")})x ${t > 0 ? "− " + mal(t, "c") : "+ " + mal(-t, "c")}</span>`);
  if (s >= 2) zeilen.push(`<span data-rolle="vergleich-a" data-wert="${a}">x³: a = ${num(a)}</span>; &nbsp; <span data-rolle="vergleich-b" data-wert="${b}">x²: ${tt("b", "a")} = ${num(k[1])} ⟹ b = ${num(b)}</span>`);
  if (s >= 3) zeilen.push(`<span data-rolle="vergleich-c" data-wert="${c}">x: ${tt("c", "b")} = ${num(k[2])} ⟹ c = ${num(c)}</span>`);
  if (s >= 4) {
    zeilen.push(letzter === k[3]
      ? `<span data-rolle="probe" data-wert="${letzter}">Absolutglied: ${t > 0 ? "−" + num(t) : num(-t)} · ${numK(c)} = ${num(letzter)} ✓ — der Ansatz geht auf.</span>`
      : `<span data-rolle="probe" data-wert="${letzter}">Absolutglied: ${t > 0 ? "−" + num(t) : num(-t)} · ${numK(c)} = ${num(letzter)} ≠ ${num(k[3])} — Widerspruch: Der Ansatz geht nicht auf, ${num(t)} ist keine Nullstelle.</span>`);
  }
  return `<div class="pd-vergleich">${zeilen.join("<br>")}</div>`;
}
// pq-Formel für x² + px + q — mit genauen Werten, denn alle Fälle hier haben eine glatte Diskriminante.
function pdPQ(p, q) {
  const D = (p / 2) ** 2 - q;
  if (D < -1e-12) return { text: `x = ${num(-p / 2)} ± √(${num((p / 2) ** 2)} ${plusMinus(-q)}) — unter der Wurzel steht ${num(D)} &lt; 0: keine Lösung`, loes: [] };
  const w = Math.sqrt(D);
  // D = 0: eine doppelte Lösung — sie zählt zweimal, damit die Vielfachheit stimmt.
  if (D < 1e-12) return { text: `x = ${num(-p / 2)} ± √0 = ${num(-p / 2)}`, loes: [-p / 2, -p / 2] };
  return { text: `x = ${num(-p / 2)} ± √(${num((p / 2) ** 2)} ${plusMinus(-q)}) = ${num(-p / 2)} ± ${num(w)}`, loes: [-p / 2 - w, -p / 2 + w] };
}
function renderPolynomdivision() {
  const d = PD[wahl("pd-f")], k = d.k;
  const teiler = pdTeiler(k[3]);
  const t = teiler[regler("pd-t")], s = regler("pd-s"), weg = wahl("pd-weg");
  setzeAnzeige("pd-t-anzeige", num(t));
  setzeAnzeige("pd-s-anzeige", `${s} von 4`);
  const ft = pdWert(k, t);
  const { q, r } = pdDivision(k, t);
  setzeHtml("pd-rechnung", weg === "division" ? pdSchema(k, t, s) : pdVergleich(k, t, s));
  const K = koordinatenXY({ xmin: -4, xmax: 4, ymin: -12, ymax: 12 });
  graph(K, (x) => pdWert(k, x), -4, 4, { schritte: 600 });
  strecke(K, t, 0, t, ft, "dr-verbinder", { "data-rolle": "senkrechte-t" });
  punkt(K, t, ft, ft === 0 ? "dr-schneidet" : "dr-schnitt", { "data-rolle": "punkt-t", r: 6 });
  beschrift(K, t, ft, `f(${num(t)}) = ${num(ft)}`, ft === 0 ? "dr-text-g" : "dr-text-r", { dx: 10, dy: ft >= 0 ? -12 : 20, anker: "start" });
  const fertig = s >= 4 && r === 0;
  let nullstellen = [];
  if (fertig) {
    graph(K, (x) => (q[0] * x + q[1]) * x + q[2], -4, 4, { schritte: 400, basis: "fr-linie kopie", rolle: "quotient" });
    nullstellen = [t, ...pdPQ(q[1], q[2]).loes];
    for (const xn of new Set(nullstellen)) punkt(K, xn, 0, "dr-beruehrt", { "data-rolle": "nullstelle", "data-wert": String(xn), r: 6 });
  }
  zeige("pd-mount", K.svg);
  const einsetzen = `${numK(t)}³ ${plusMinus(k[1])} · ${numK(t)}² ${plusMinus(k[2])} · ${numK(t)} ${plusMinus(k[3])}`;
  let bilanz = `f(${num(t)}) = ${einsetzen} = <strong data-rolle="ft">${num(ft)}</strong>` +
    (ft === 0 ? ` — <span class="wa">${num(t)} ist eine Nullstelle</span>, die Division geht auf.` : ` — <span class="wg">keine Nullstelle</span>: Die Division lässt den Rest ${num(ft)}.`);
  if (s >= 4) {
    bilanz += `<br>f(x) = (x ${plusMinus(-t)}) · (<span data-rolle="q">${pdPoly(q, 2)}</span>)${r === 0 ? "" : ` ${plusMinus(r)}`}`;
    if (r === 0) {
      const pq = pdPQ(q[1], q[2]);
      const alle = [...nullstellen].sort((u, v) => u - v);
      const zaehl = (x) => alle.filter((y) => Math.abs(y - x) < 1e-9).length;
      const liste = [...new Set(alle)].map((x) => `${num(x)}${zaehl(x) > 1 ? " (doppelt)" : ""}`).join("; ");
      bilanz += `<br>${pdPoly(q, 2)} = 0: ${pq.text}.<br>Nullstellen von f: <strong data-rolle="nullstellen">${liste}</strong>`;
    }
  }
  setzeHtml("pd-bilanz", bilanz);
  const texte = weg === "division" ? [
    "Kopfzeile: f(x) wird durch den Linearfaktor (x − t) geteilt. Schieb den Regler „Schritt“.",
    "Schritt 1: Der höchste Summand x³ geteilt durch x gibt x². Zurückmultipliziert mit (x − t) wird das abgezogen; der nächste Summand kommt herunter.",
    "Schritt 2: Wieder den ersten Summanden des Rests durch x teilen, zurückmultiplizieren, abziehen.",
    "Schritt 3: Nach dem letzten Abziehen bleibt der Rest — er ist genau f(t).",
    r === 0 ? "Fertig: Der Rest ist 0, also ist f(x) = (x − t) · q(x). Die Nullstellen von q (orange) sind die übrigen Nullstellen von f." : "Fertig: Der Rest ist nicht 0 — t ist keine Nullstelle. Nimm einen anderen Teiler.",
  ] : [
    "Ansatz: Geht die Division auf, ist f(x) = (x − t) · (ax² + bx + c). Schieb den Regler „Schritt“.",
    "Schritt 1: Den Ansatz ausmultiplizieren und nach Potenzen ordnen.",
    "Schritt 2: Zwei Polynome sind nur gleich, wenn ihre Koeffizienten übereinstimmen — von oben: erst x³, dann x².",
    "Schritt 3: Der Koeffizient von x liefert c.",
    r === 0 ? "Fertig: Auch das Absolutglied passt — dieselben Zahlen wie bei der Polynomdivision." : "Fertig: Das Absolutglied passt nicht. Dieser Widerspruch zeigt: t ist keine Nullstelle.",
  ];
  setzeText("pd-text", texte[s]);
}

// ================= 16. f und f′: Monotonie und Extrempunkte =================

const MO = {
  quartik: { fn: FN.quartik, xs: [-1.8, 1.8], oben: [-0.5, 2.8], unten: [-8.5, 8.5], start: -1.5,
    dText: "f′(x) = 2x³ − 2x = 2x(x − 1)(x + 1)", nullstellen: [-1, 0, 1],
    monoton: "f fällt für x &lt; −1 und für 0 &lt; x &lt; 1; f steigt für −1 &lt; x &lt; 0 und für x &gt; 1.",
    punkte: [[-1, "T₁"], [0, "H"], [1, "T₂"]], extrema: "Tiefpunkte T₁(−1 | 0) und T₂(1 | 0), Hochpunkt H(0 | 0,5)." },
  kubik: { fn: FN.kubik, xs: [-2.4, 2.4], oben: [-3.6, 3.6], unten: [-2, 7.5], start: -2,
    dText: "f′(x) = 1,5x² − 1,5 = 1,5(x − 1)(x + 1)", nullstellen: [-1, 1],
    monoton: "f steigt für x &lt; −1 und für x &gt; 1; f fällt für −1 &lt; x &lt; 1.",
    punkte: [[-1, "H"], [1, "T"]], extrema: "Hochpunkt H(−1 | 1), Tiefpunkt T(1 | −1) — beide nur lokal." },
  sattel: { fn: FN.sattel, xs: [-1, 3.8], oben: [-7.5, 2], unten: [-5, 12], start: -0.8,
    dText: "f′(x) = x³ − 3x² = x²(x − 3)", nullstellen: [0, 3],
    monoton: "f fällt für x &lt; 3 — auch über die Stelle 0 hinweg; f steigt für x &gt; 3.",
    punkte: [[0, "S"], [3, "T"]], extrema: "Sattelpunkt S(0 | 0): f′(0) = 0, aber kein Vorzeichenwechsel. Tiefpunkt T(3 | −6,75), zugleich globales Minimum." },
};
function moBereich() {
  const d = MO[wahl("mo-art")];
  setzeBereich("mo-x", d.xs[0], d.xs[1], d.start);
}
function renderMonotonie() {
  const d = MO[wahl("mo-art")];
  const x0 = reglerRaster("mo-x");
  setzeAnzeige("mo-x-anzeige", num(x0, 1));
  const f = d.fn.f, fd = d.fn.d, m = fd(x0);
  const xmin = d.xs[0] - 0.1, xmax = d.xs[1] + 0.1;
  const art = (x) => (fd(x) > 1e-12 ? "steigt" : fd(x) < -1e-12 ? "faellt" : "steigt");
  const K1 = koordinatenXY({ breite: 560, hoehe: 250, xmin, xmax, ymin: d.oben[0], ymax: d.oben[1], panel: "f" });
  panelTitel(K1, "Graph von f");
  graph(K1, f, xmin, xmax, { schritte: 600, klasseVon: (x) => art(x) });
  gerade(K1, m, x0, f(x0), "dr-tangente grenze", { "data-rolle": "tangente" });
  for (const [xe, name] of d.punkte) {
    punkt(K1, xe, f(xe), "fr-punkt", { "data-rolle": "extrem", "data-typ": name, r: 4 });
    beschrift(K1, xe, f(xe), name, "dr-text-k", { dy: name.startsWith("H") ? -10 : 20 });
  }
  punkt(K1, x0, f(x0), "fr-punkt dr-punkt-t", { "data-rolle": "p" });
  // In der Nähe eines Hoch- oder Tiefpunkts: Extremstelle auf der x-Achse, Extremwert auf der y-Achse.
  const naechste = d.punkte.reduce((a, b) => (Math.abs(b[0] - x0) < Math.abs(a[0] - x0) ? b : a));
  const amExtrem = Math.abs(naechste[0] - x0) < 0.35 && naechste[1] !== "S";
  if (amExtrem) {
    const xe = naechste[0], fe = f(xe);
    strecke(K1, xe, fe, xe, 0, "dr-verbinder", { "data-rolle": "extremstelle", "data-wert": String(xe) });
    strecke(K1, xe, fe, 0, fe, "dr-verbinder", { "data-rolle": "extremwert", "data-wert": String(fe) });
    punkt(K1, xe, 0, "dr-punkt-v", { "data-rolle": "marke-stelle", r: 3.5 });
    punkt(K1, 0, fe, "dr-punkt-v", { "data-rolle": "marke-wert", r: 3.5 });
    // Rechts neben der Stelle und über dem Wert: Die Namen H, T stehen mittig unter bzw. über dem Punkt.
    beschrift(K1, xe, 0, "Extremstelle", "dr-text-v", { dx: 8, dy: fe >= 0 ? 15 : -7, anker: "start" });
    beschrift(K1, 0, fe, "Extremwert", "dr-text-v", { dx: xe <= 0 ? 8 : -8, dy: -6, anker: xe <= 0 ? "start" : "end" });
  }
  const K2 = koordinatenXY({ breite: 560, hoehe: 210, xmin, xmax, ymin: d.unten[0], ymax: d.unten[1], panel: "a" });
  panelTitel(K2, "Graph von f′");
  graph(K2, fd, xmin, xmax, { schritte: 600, klasseVon: (x, y) => (y > 0 ? "positiv" : "negativ"), rolle: "ableitung" });
  for (const xn of d.nullstellen) punkt(K2, xn, 0, "dr-schneidet", { "data-rolle": "nullstelle-ableitung", "data-wert": String(xn), r: 4 });
  punkt(K2, x0, m, "fr-punkt dr-punkt-t", { "data-rolle": "punkt-ableitung" });
  zeige("mo-mount", K1.svg, K2.svg);
  const lage = Math.abs(m) < 1e-9 ? "= 0: waagerechte Tangente" : m > 0 ? "&gt; 0: f steigt hier" : "&lt; 0: f fällt hier";
  setzeHtml("mo-bilanz",
    `${d.dText}; Nullstellen von f′: ${d.nullstellen.map((v) => num(v)).join("; ")}<br>${d.monoton}<br>${d.extrema}<br>` +
    `x₀ = ${num(x0, 1)}: f′(x₀) ${zeichen(m)} <span class="${m > 0 ? "wa" : m < 0 ? "wo" : "wc"}">${num(m)}</span> ${lage}.`);
  const begriffe = amExtrem
    ? ` Extremstelle ${num(naechste[0])}, Extremwert f(${num(naechste[0])}) = ${num(f(naechste[0]))} — ein lokales ${naechste[1].startsWith("H") ? "Maximum" : "Minimum"} —, Extrempunkt ${naechste[1]}(${num(naechste[0])} | ${num(f(naechste[0]))}).`
    : "";
  setzeText("mo-text", Math.abs(naechste[0] - x0) < 0.35
    ? (naechste[1] === "S"
      ? "An der Stelle 0 berührt der Graph von f′ die x-Achse nur: f′ ist links und rechts negativ. f fällt weiter — die Tangente ist kurz waagerecht, aber es gibt keinen Extrempunkt."
      : `In der Nähe von ${naechste[1]}: Dort hat f′ eine Nullstelle und wechselt das Vorzeichen ${naechste[1].startsWith("H") ? "von + nach −: erst steigt f, dann fällt es" : "von − nach +: erst fällt f, dann steigt es"}.${begriffe}`)
    : "Grün: f steigt, f′ ist positiv. Orange: f fällt, f′ ist negativ. Fahre zu einer Nullstelle von f′.");
}

// ================= 17. Stolperstelle: Tangente schneidet =================

function renderStolperstelle() {
  const x0 = reglerRaster("sp-x");
  setzeAnzeige("sp-x-anzeige", num(x0, 2));
  const f = FN.kubik.f, m = FN.kubik.d(x0), y0 = f(x0), b = y0 - m * x0;
  const K = koordinatenXY({ xmin: -3.5, xmax: 3.5, ymin: -5, ymax: 5 });
  graph(K, f, -3.5, 3.5, { schritte: 600 });
  gerade(K, m, x0, y0, "dr-tangente", { "data-rolle": "tangente" });
  punkt(K, x0, y0, "dr-beruehrt", { "data-rolle": "beruehrpunkt", r: 6 });
  if (x0 !== 0) punkt(K, -2 * x0, f(-2 * x0), "dr-schnitt", { "data-rolle": "schnittpunkt", r: 6 });
  beschrift(K, x0, y0, "P", "dr-text-g", { dx: -12, dy: -10 });
  zeige("sp-mount", K.svg);
  if (x0 === 0) {
    setzeHtml("sp-bilanz", `t(x) = −1,5x. f(x) − t(x) = 0,5x³: <span class="wg">dreifache Nullstelle 0</span> — die Tangente durchsetzt den Graphen in P selbst.`);
    setzeText("sp-text", "Hier ist P der einzige gemeinsame Punkt — und trotzdem „berührt“ die Tangente nicht im Sinne von Michael: Sie geht durch den Graphen hindurch. Links liegt der Graph über ihr, rechts darunter. Einen solchen Punkt nennt man Wendepunkt (Thema 3.1).");
    return;
  }
  setzeHtml("sp-bilanz",
    // Bei x₀ in Vierteln hat b = −x₀³ bis zu sechs Nachkommastellen — so viele werden gezeigt,
    // damit „=“ stimmt.
    `t(x) = ${geradeText(m, b, "x", 6)}. f(x) − t(x) = 0,5 · (x ${plusMinus(-x0)})² · (x ${plusMinus(2 * x0)})<br>` +
    `Nullstellen: x₀ = ${num(x0)} <span class="wa">doppelt — Berührpunkt</span>; −2x₀ = ${num(-2 * x0)} <span class="wg">einfach — Schnittpunkt (${num(-2 * x0)} | ${num(f(-2 * x0))})</span>.`);
  setzeText("sp-text", `Die Tangente schmiegt sich bei P an den Graphen an und schneidet ihn bei x = ${num(-2 * x0)} ein zweites Mal. Caroline hat recht: „Nur ein gemeinsamer Punkt“ gilt beim Kreis, nicht bei Funktionsgraphen.`);
}

// ================= Kontrollfragen =================

function mountQuiz(container, { q, options, correct, explain }) {
  container.innerHTML = "";
  container.appendChild(el("p", { class: "quiz-q", html: "❓ " + q }));
  const optWrap = el("div", { class: "quiz-options" });
  const feedback = el("div", { class: "quiz-feedback", "aria-live": "polite" });
  options.forEach((optText, i) => {
    const btn = el("button", { type: "button", class: "quiz-opt", html: optText });
    btn.addEventListener("click", () => {
      [...optWrap.children].forEach((x) => x.classList.remove("correct", "wrong"));
      if (i === correct) {
        btn.classList.add("correct");
        feedback.className = "quiz-feedback ok";
        feedback.innerHTML = "✓ Richtig! " + explain;
      } else {
        btn.classList.add("wrong");
        [...optWrap.children][correct].classList.add("correct");
        feedback.className = "quiz-feedback err";
        feedback.innerHTML = "✗ Nicht ganz. " + explain;
      }
    });
    optWrap.appendChild(btn);
  });
  container.appendChild(optWrap);
  container.appendChild(feedback);
}

// Die richtige Antwort steht bewusst an wechselnder Stelle.
const QUIZZE = {
  "quiz-mittlere": {
    q: "Für den fallenden Stein gilt s(t) = 5t² (t in s, s in m). Wie groß ist die Durchschnittsgeschwindigkeit zwischen t = 2 s und t = 4 s?",
    options: ["60 m/s", "30 m/s", "20 m/s", "40 m/s"],
    correct: 1,
    explain: "(80 m − 20 m) : (4 s − 2 s) = 30 m/s. 60 m ist der zurückgelegte Weg, keine Geschwindigkeit. 20 m/s und 40 m/s sind die Momentangeschwindigkeiten bei 2 s und 4 s — der Durchschnitt liegt dazwischen.",
  },
  "quiz-lokal": {
    q: "Für f(x) = x³, x₀ = 1 und x = 1,1 hat der Differenzenquotient den Wert 3,31. Was ist die beste Deutung?",
    options: [
      "Die lokale Änderungsrate an der Stelle 1 ist 3,31.",
      "Die Tangente hat die Steigung 3,31, weil x schon nah bei 1 liegt.",
      "Man darf x = 1 einsetzen und erhält 3.",
      "3,31 ist die Steigung der Sekante durch P(1 | 1) und Q(1,1 | 1,331); für x → 1 nähern sich die Werte 3.",
    ],
    correct: 3,
    explain: "Ein Differenzenquotient mit x ≠ x₀ ist immer eine Sekantensteigung, so nah x auch an x₀ liegt. Die lokale Änderungsrate ist der Grenzwert: (x³ − 1) : (x − 1) = x² + x + 1 → 3 für x → 1. „x = 1 einsetzen“ ergäbe 0 : 0 — erst den Faktor x − 1 kürzen, dann den Grenzwert bilden.",
  },
  "quiz-ableitung": {
    q: "Was zeigt das Funktionenmikroskop an einer Stelle, an der f differenzierbar ist?",
    options: [
      "Bei starker Vergrößerung ist der Graph um P kaum von einer Geraden mit der Steigung f′(x₀) zu unterscheiden.",
      "Bei Vergrößerung wird jeder Graph waagerecht.",
      "Bei Vergrößerung schneidet die Tangente den Graphen nicht mehr.",
      "Bei Vergrößerung sieht man immer einen Knick, weil der Graph aus Strecken gezeichnet ist.",
    ],
    correct: 0,
    explain: "Das ist die lokale Linearität: Im Kleinen verhält sich eine differenzierbare Funktion wie ihre Tangente — mit deren Steigung f′(x₀), die nicht 0 sein muss. Ein echter Knick wie bei |x² − 1| an der Stelle 1 bleibt dagegen bei jeder Vergrößerung ein Knick; dort gibt es keine Ableitung.",
  },
  "quiz-sachzusammenhang": {
    q: "ϑ(t) ist die Temperatur in °C nach t Stunden. Es gilt ϑ′(3) = −2. Was bedeutet das?",
    options: [
      "Nach 3 Stunden beträgt die Temperatur −2 °C.",
      "Nach 3 Stunden sinkt die Temperatur in diesem Augenblick um 2 °C pro Stunde.",
      "In den ersten 3 Stunden ist die Temperatur um 2 °C gesunken.",
      "Ab der dritten Stunde sinkt die Temperatur jede Stunde um genau 2 °C.",
    ],
    correct: 1,
    explain: "ϑ′(3) ist eine momentane Änderungsrate mit der Einheit °C pro Stunde — sie gilt in diesem Augenblick. Die Temperatur selbst wäre ϑ(3), die Änderung in den ersten 3 Stunden ϑ(3) − ϑ(0). „Jede Stunde genau 2 °C“ tut so, als bliebe die Rate gleich; das gilt nur bei einer Geraden.",
  },
  "quiz-grafisch": {
    q: "Der Graph von f hat bei x = 2 einen Tiefpunkt und steigt rechts davon immer steiler an. Was gilt für den Graphen von f′?",
    options: [
      "f′ hat bei x = 2 einen Tiefpunkt.",
      "f′ ist bei x = 2 negativ und fällt rechts davon.",
      "f′ hat bei x = 2 eine Nullstelle und ist rechts davon positiv und wachsend.",
      "f′ ist überall positiv, weil f rechts von 2 steigt.",
    ],
    correct: 2,
    explain: "Am Tiefpunkt ist die Tangente waagerecht, also f′(2) = 0. Rechts davon steigt f, also ist f′ positiv, und weil f immer steiler wird, wächst f′. Ein Tiefpunkt von f ist kein Tiefpunkt von f′ — f′ beschreibt die Steigung, nicht die Höhe.",
  },
  "quiz-potenz": {
    q: `Welche Ableitung hat f(x) = ${bruch("1", "x³")}?`,
    options: [`f′(x) = ${bruch("3", "x²")}`, `f′(x) = −${bruch("3", "x²")}`, `f′(x) = ${bruch("1", "3x²")}`, `f′(x) = −${bruch("3", "x⁴")}`],
    correct: 3,
    explain: "1/x³ = x⁻³, nach der Potenzregel (x⁻³)′ = −3 · x⁻⁴ = −3/x⁴. Der Exponent wird um 1 kleiner: von −3 auf −4, nicht auf −2. Den Kehrwert der Ableitung von x³ zu nehmen, also 1/(3x²), ist kein Ableiten.",
  },
  "quiz-regeln": {
    q: "Welche Ableitung hat f(x) = 4x³ − 2x + 7?",
    options: ["f′(x) = 12x² − 2x", "f′(x) = 12x² − 2", "f′(x) = 12x² − 2 + 7", "f′(x) = 4 · 3x² − 2x + 7"],
    correct: 1,
    explain: "Summand für Summand: (4x³)′ = 4 · 3x² = 12x² nach der Faktorregel, (−2x)′ = −2 und (7)′ = 0. Der Faktor 4 bleibt stehen, der konstante Summand 7 verschwindet — er verschiebt den Graphen nur, er neigt ihn nicht.",
  },
  "quiz-produkt": {
    q: "Welche Ableitung hat f(x) = (2x + 1)(x² − 3)?",
    options: ["f′(x) = 2 · 2x = 4x", "f′(x) = 2(x² − 3) + (2x + 1) · 2x = 6x² + 2x − 6", "f′(x) = 2(x² − 3) · 2x", "f′(x) = (2x + 1) · 2x"],
    correct: 1,
    explain: "Produktregel: u = 2x + 1, v = x² − 3, u′ = 2, v′ = 2x, also u′ · v + u · v′ = 2(x² − 3) + (2x + 1) · 2x = 6x² + 2x − 6. Probe durch Ausmultiplizieren: f(x) = 2x³ + x² − 6x − 3, abgeleitet 6x² + 2x − 6 ✓. 4x wäre u′ · v′ — faktorweise abgeleitet; die letzte Antwort enthält nur einen der beiden Streifen.",
  },
  "quiz-kombinieren": {
    q: "Welche Ableitung von f(x) = <span class=\"bruch\"><span class=\"z\">6</span><span class=\"n\">√x</span></span> ist richtig?",
    options: ["f′(x) = <span class=\"bruch\"><span class=\"z\">3</span><span class=\"n\">√x</span></span>", "f′(x) = −<span class=\"bruch\"><span class=\"z\">3</span><span class=\"n\">√x</span></span>", "f′(x) = −<span class=\"bruch\"><span class=\"z\">3</span><span class=\"n\">x√x</span></span>", "f′(x) = 3√x"],
    correct: 2,
    explain: "Erst umschreiben: f(x) = 6x<sup>−½</sup>. Exponent nach vorn, Exponent um 1 kleiner: f′(x) = 6 · (−½) · x<sup>−3/2</sup> = −3x<sup>−3/2</sup> = −3/(x√x). Bei −3/√x wurde der Exponent nicht verringert; 3/√x ist die Ableitung von 6√x, und 3√x vergisst beides.",
  },
  "quiz-tangente": {
    q: "f(x) = x², x₀ = −1. Welche Gleichung hat die Normale im Punkt P(−1 | 1)?",
    options: ["n(x) = 2x + 3", "n(x) = 0,5x + 1,5", "n(x) = −0,5x + 0,5", "n(x) = −2x − 1"],
    correct: 1,
    explain: "f′(−1) = −2, die Normale hat die Steigung −1 : (−2) = 0,5 und geht durch P: n(x) = 0,5(x + 1) + 1 = 0,5x + 1,5. Probe: (−2) · 0,5 = −1. −2x − 1 ist die Tangente selbst; 2x + 3 nimmt nur das Negative statt des negativen Kehrwerts.",
  },
  "quiz-differenzierbar": {
    q: "Welche Aussage ist richtig?",
    options: [
      "Jede stetige Funktion ist differenzierbar.",
      "|x| ist an der Stelle 0 nicht stetig.",
      "Eine Funktion mit Knick ist an der Knickstelle nicht definiert.",
      "Jede an einer Stelle differenzierbare Funktion ist dort auch stetig.",
    ],
    correct: 3,
    explain: "Differenzierbarkeit ist die stärkere Eigenschaft: Aus ihr folgt Stetigkeit, denn f(x) − f(x₀) = Differenzenquotient · (x − x₀) → f′(x₀) · 0 = 0. Umgekehrt nicht: |x| ist bei 0 definiert (|0| = 0) und stetig, hat dort aber einen Knick und keine Ableitung.",
  },
  "quiz-ganzrational": {
    q: "Welche Funktion ist punktsymmetrisch zum Ursprung?",
    options: ["f(x) = x³ + x²", "f(x) = x⁴ − 3x", "f(x) = 2x⁵ − x³ + 4x", "f(x) = x³ − 1"],
    correct: 2,
    explain: "Nur ungerade Exponenten: 5, 3 und 1. Bei x³ − 1 steht das Absolutglied −1 = −1 · x⁰ mit dem geraden Exponenten 0 — der Graph ist um 1 nach unten verschoben und nur noch zum Punkt (0 | −1) symmetrisch.",
  },
  "quiz-verschieben": {
    q: "Wie entsteht der Graph von g(x) = (x + 2)² − 3 aus der Normalparabel?",
    options: ["um 2 nach rechts und um 3 nach unten", "um 2 nach links und um 3 nach unten", "um 2 nach links und um 3 nach oben", "mit dem Faktor 2 gestreckt und um 3 nach unten"],
    correct: 1,
    explain: "x + 2 = x − (−2): c = −2, also um 2 nach links — der Scheitel liegt dort, wo die Klammer 0 wird, bei x = −2. Das − 3 außen verschiebt um 3 nach unten. Der Scheitel wandert von (0 | 0) nach (−2 | −3).",
  },
  "quiz-nullstellen": {
    q: "f(x) = x²(x − 3)³. Was gilt?",
    options: [
      "Bei 0 berührt der Graph die x-Achse, bei 3 schneidet er sie.",
      "Bei 0 schneidet der Graph die x-Achse, bei 3 berührt er sie.",
      "f hat fünf verschiedene Nullstellen.",
      "f hat den Grad 6.",
    ],
    correct: 0,
    explain: "0 ist eine doppelte Nullstelle — gerade Vielfachheit, kein Vorzeichenwechsel, der Graph berührt. 3 ist eine dreifache Nullstelle — ungerade, Vorzeichenwechsel, der Graph schneidet (dort sogar mit waagerechter Tangente). Der Grad ist 2 + 3 = 5, es gibt aber nur zwei verschiedene Nullstellen.",
  },
  "quiz-polynomdivision": {
    q: "f(x) = x³ − 7x + 6 hat die Nullstelle 1. Was ergibt (x³ − 7x + 6) : (x − 1)?",
    options: ["x² − x − 6", "x² − 6", "x² + x − 6", "x² + x + 6"],
    correct: 2,
    explain: "x³ : x = x², zurück x³ − x², abgezogen (mit 0x²!) bleibt x² − 7x; x² : x = x, zurück x² − x, bleibt −6x + 6; −6x : x = −6, Rest 0. Probe: (x − 1)(x² + x − 6) = x³ − 7x + 6. Die übrigen Nullstellen sind 2 und −3.",
  },
  "quiz-monotonie": {
    q: "Die Ableitung einer Funktion f ist f′(x) = (x + 1)²(x − 2). Wo hat der Graph von f einen Extrempunkt?",
    options: [
      "Hochpunkt bei −1, Tiefpunkt bei 2",
      "Tiefpunkte bei −1 und bei 2",
      "Nirgends, weil f′ zwei Nullstellen hat",
      "Nur einen Tiefpunkt bei 2; bei −1 liegt ein Sattelpunkt",
    ],
    correct: 3,
    explain: "(x + 1)² ist auf beiden Seiten von −1 positiv und x − 2 dort negativ: f′ wechselt bei −1 das Vorzeichen nicht — Sattelpunkt. Bei 2 wechselt f′ von − nach +: Tiefpunkt. Eine Nullstelle von f′ ist nur ein Kandidat für einen Extrempunkt.",
  },
  "quiz-stolperstelle": {
    q: "Die Tangente an f(x) = 0,5x³ − 1,5x im Punkt mit x₀ = 1 trifft den Graphen noch ein zweites Mal. Wo?",
    options: ["bei x = 1", "bei x = −2", "bei x = −1", "nirgends — eine Tangente hat nur einen Punkt mit dem Graphen gemeinsam"],
    correct: 1,
    explain: "Die Tangente ist t(x) = −1, und f(x) − t(x) = 0,5(x − 1)²(x + 2): doppelte Nullstelle 1 (Berührpunkt) und einfache Nullstelle −2. Allgemein trifft die Tangente bei x₀ diesen Graphen noch einmal bei −2x₀. „Nur ein gemeinsamer Punkt“ gilt beim Kreis, nicht bei Funktionsgraphen.",
  },
};


// ================= Start =================

// Wählt man eine andere Funktion, bekommt der x₀-Regler den Bereich dieser Funktion — vor dem
// Zeichnen, sonst stünde der Regler kurz auf einer Stelle, an der f gar nicht definiert ist.
// Bei einer anderen Lösung im Fehler-Widget beginnt die Suche von vorn.
const BEREICHE = { "mr-art": mrBereich, "lr-art": lrBereich, "sz-art": szBereich, "gd-art": gdBereich, "fk-wahl": () => { fkAntwort = null; }, "pd-f": pdBereich, "mo-art": moBereich };
const REGLER = [
  [["mr-art", "mr-a", "mr-b"], renderMittlere],
  [["lr-art", "lr-x", "lr-h"], renderLokal],
  [["fm-art", "fm-x", "fm-z"], renderMikroskop],
  [["sz-art", "sz-a", "sz-b", "sz-x"], renderSachzusammenhang],
  [["gd-art", "gd-x", "gd-ganz"], renderGrafisch],
  [["pq-x", "pq-h"], renderQuadrat],
  [["rg-art", "rg-x", "rg-k"], renderRegeln],
  [["pk-x", "pk-h"], renderProdukt],
  [["fk-wahl"], renderKombinieren],
  [["tn-art", "tn-x", "tn-d", "tn-m", "tn-w", "tn-c"], renderTangente],
  [["df-art", "df-m", "df-h"], renderDifferenzierbar],
  [["gr-modus", "gr-f", "gr-z", "gr-t"], renderGanzrational],
  [["vs-f", "vs-b", "vs-a", "vs-c", "vs-d", "vs-s"], renderVerschieben],
  [["ns-r1", "ns-k1", "ns-r2", "ns-k2", "ns-q"], renderNullstellen],
  [["pd-f", "pd-weg", "pd-t", "pd-s"], renderPolynomdivision],
  [["mo-art", "mo-x"], renderMonotonie],
  [["sp-x"], renderStolperstelle],
];
for (const bereich of Object.values(BEREICHE)) bereich();
// Der Reiter im Sekanten-Widget schaltet die Schreibweise um; die übrigen Reiter zeigen nur Text.
verdrahteReiter((name) => { if (name === "lr") renderLokal(); });
for (const [ids, render] of REGLER) {
  ids.forEach((id) => {
    const e = document.getElementById(id);
    const handler = BEREICHE[id] ? () => { BEREICHE[id](); render(); } : render;
    if (e.tagName === "SELECT" || e.type === "checkbox") {
      e.addEventListener("change", handler);
    } else e.addEventListener("input", handler);
  });
  render();   // nicht vergessen — sonst bleibt die Zeichnung leer, bis jemand einen Regler anfasst
}
for (const [id, def] of Object.entries(QUIZZE)) mountQuiz(document.getElementById(id), def);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN, { parse: parseZahl });
