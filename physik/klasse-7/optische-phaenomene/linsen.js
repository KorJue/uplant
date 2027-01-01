// Physik, Klasse 7, Optische Phänomene an Grenzflächen, Thema 2: Bildentstehung durch Linsen.
//
// Die Lochkamera (1) zeigt, wie ein Bild überhaupt entsteht: Zu jedem Punkt gehört ein Strahl durch das Loch. Die Sammellinse (2) lenkt
// viele Strahlen in einen Punkt; aus drei besonderen Strahlen wird das Bild gezeichnet (3). Dann das Auge (4), die Brille (5) und die
// Lupe (6); das Fernrohr (7) ist optional.
//
// Die Linsengleichung nennt die Seite nicht: Bildweiten sind aus der Zeichnung abgelesen, auf 0,1 cm. Gerechnet wird nur mit dem
// Verhältnis der Abstände, das vom Strahl durch die Mitte kommt und schon an der Lochkamera gilt.

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, strahl, linse } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./linsen-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;
const text = (svg, x, y, t, klasse, anker = "middle", mehr = {}) => svg.appendChild(svgText(x, y, t, { class: klasse, "text-anchor": anker, ...mehr }));
const strich = (svg, x1, y1, x2, y2, klasse, attrs = {}) => svg.appendChild(svgEl("line", { x1: F2(x1), y1: F2(y1), x2: F2(x2), y2: F2(y2), class: klasse, ...attrs }));
const rechteck = (svg, x, y, b, h, klasse, attrs = {}) => svg.appendChild(svgEl("rect", { x: F2(x), y: F2(y), width: F2(b), height: F2(h), class: klasse, ...attrs }));
// Eine Kerze als Gegenstand: Fuß bei (x | y), Höhe h in Bildpunkten; negative Höhe: Sie steht auf dem Kopf.
function kerze(ziel, x, y, h, attrs = {}) {
  const v = Math.sign(h), a = Math.abs(h), g = svgEl("g", { "data-hoehe": F2(h), ...attrs }), b = Math.max(2.5, a * 0.09);
  g.appendChild(svgEl("rect", { x: F2(x - b), y: F2(Math.min(y, y - v * a * 0.68)), width: F2(2 * b), height: F2(a * 0.68), class: "op-kasten blau" }));
  g.appendChild(svgEl("path", { d: `M ${F2(x)} ${F2(y - v * a)} Q ${F2(x + 1.7 * b)} ${F2(y - v * a * 0.78)} ${F2(x)} ${F2(y - v * a * 0.7)} Q ${F2(x - 1.7 * b)} ${F2(y - v * a * 0.78)} ${F2(x)} ${F2(y - v * a)} Z`, class: "op-lampe" }));
  ziel.appendChild(g);
}

// ================= 1. Lochkamera =================

const LK = { G: 10, px: 5.6, x0: 30, my: 128 }, LUPE = 1.7;      // Kerze 10 cm hoch; 5,6 px je cm, die Ansicht der Mattscheibe 1,7-mal so groß
function renderLochkamera() {
  const g = reglerZahl("lk-g"), b = reglerZahl("lk-b"), d = reglerZahl("lk-d"), { G, px, x0, my } = LK, B = (G * b) / g, fleck = (d * (g + b)) / g;
  setzeText("lk-g-anzeige", `${g} cm`); setzeText("lk-b-anzeige", `${b} cm`); setzeText("lk-d-anzeige", `${num(d, 1)} mm`);
  const svg = flaeche(640, 270, "Lochkamera: Kerze, Loch und Mattscheibe"), loch = x0 + g * px, schirm = loch + b * px;
  const oben = my - (G / 2) * px, unten = my + (G / 2) * px, bo = my - (B / 2) * px, bu = my + (B / 2) * px;
  strahl(svg, [[x0, oben], [loch, my], [schirm, bu]], "", { "data-rolle": "spitze" }); strahl(svg, [[x0, unten], [loch, my], [schirm, bo]], "blau", { "data-rolle": "fuss" });
  kerze(svg, x0, unten, G * px, { "data-rolle": "kerze" });
  // Der Kasten: vorn das Loch, hinten die Mattscheibe
  strich(svg, loch, 38, loch, my - 2, "op-boden"); strich(svg, loch, my + 2, loch, 218, "op-boden"); strich(svg, loch, 38, schirm, 38, "op-boden"); strich(svg, loch, 218, schirm, 218, "op-boden");
  strich(svg, schirm, 38, schirm, 218, "op-schwelle", { "data-rolle": "schirm" });
  strich(svg, schirm + 3, bo, schirm + 3, bu, "op-mitte", { "data-rolle": "bild" });
  text(svg, loch, 30, "Loch", "op-text"); text(svg, schirm, 236, "Mattscheibe", "op-rot-text");
  for (const [a, e, t, k] of [[x0, loch, `${g} cm`, "op-blau-text"], [loch, schirm, `${b} cm`, "op-rot-text"]]) { strich(svg, a, 250, e, 250, "op-achse"); strich(svg, a, 246, a, 254, "op-achse"); strich(svg, e, 246, e, 254, "op-achse"); text(svg, (a + e) / 2, 265, t, k); }
  // Was man auf der Mattscheibe sieht: jeder Punkt der Kerze wird zu einem Fleck, das Bild verschwimmt.
  const fx = 594, filter = svgEl("filter", { id: "lk-unscharf", x: "-60%", y: "-60%", width: "220%", height: "220%" });
  filter.appendChild(svgEl("feGaussianBlur", { stdDeviation: F2((fleck / 10) * px * LUPE * 0.5), "data-rolle": "unschaerfe" })); svg.appendChild(filter);
  rechteck(svg, 556, 50, 76, 156, "op-dunkelraum"); text(svg, 632, 42, "Bild, vergrößert", "op-klein", "end");
  kerze(svg, fx, my - (B / 2) * px * LUPE, -B * px * LUPE, { filter: "url(#lk-unscharf)", "data-rolle": "ansicht", opacity: F2(Math.min(1, 0.45 + 0.18 * d)) });
  zeige("lk-mount", svg);
  setzeHtml("lk-bilanz", `Die Mattscheibe ist ${b} : ${g} ${gl(b / g, 2)}-mal so weit vom Loch entfernt wie die Kerze.<br>Bild: ${b} : ${g} · 10 cm ${zeichen(B, 1)} <span class="wa">${num(B, 1)} cm</span> hoch, auf dem Kopf<br>Jeder Punkt der Kerze wird zu einem Fleck von <span class="wb">${num(fleck, 1)} mm</span> (gemessen).`);
  setzeText("lk-text", d <= 0.5 ? "Ein winziges Loch gibt ein scharfes, aber sehr dunkles Bild." : d >= 3 ? "Durch das große Loch kommt viel Licht, aber die Flecken überlappen sich: Das Bild ist hell und verschwommen." : "Oben und unten sind vertauscht: Das Licht der Flamme läuft schräg nach unten durch das Loch, das Licht vom Fuß der Kerze schräg nach oben.");
}

// ================= 2. Sammellinse =================

const SL = { f: [12, 10, 8, 6, 5, 4], D: 5, px: 30, x: 110, my: 112 };
function renderSammellinse() {
  // Der Schirm ist gut 6 cm hoch: Weiter hinten als die 2,2-fache Brennweite passt der Lichtfleck nicht mehr darauf.
  const f = SL.f[reglerZahl("sl-f")], s = begrenzt("sl-s", reglerZahl("sl-s"), 1, Math.min(16, Math.floor(2.2 * f))), { D, px, x, my } = SL, fleck = (D * Math.abs(f - s)) / f, svg = flaeche(640, 260, "Paralleles Licht trifft auf eine Sammellinse");
  setzeText("sl-f-anzeige", f >= 10 ? "flach" : f >= 6 ? "mittel" : "stark"); setzeText("sl-s-anzeige", `${s} cm`);
  strich(svg, 10, my, 630, my, "op-lot");
  linse(svg, x, my, (D / 2) * px + 12, 46 / f + 2.5, { "data-rolle": "linse" });
  for (const h of [1, 0.5, 0, -0.5, -1]) { const y = (h * D) / 2; strahl(svg, [[12, my - y * px], [x, my - y * px], [x + s * px, my - y * (1 - s / f) * px]], "", { "data-rolle": "strahl" }); }
  strich(svg, x + s * px, 18, x + s * px, 206, "op-boden", { "data-rolle": "schirm" }); text(svg, x + s * px, 12, "Schirm", "op-text");
  if (fleck > 0) rechteck(svg, x + s * px + 1, my - (fleck / 2) * px, 7, fleck * px, "op-lampe", { "data-rolle": "fleck" });
  svg.appendChild(svgEl("circle", { cx: F2(x + f * px), cy: my, r: 5, class: "op-punkt rot", "data-rolle": "brennpunkt" }));
  text(svg, x + f * px, my + 24, "F", "op-rot-text op-frei");
  strich(svg, x, 232, x + 17 * px, 232, "op-achse"); for (let c = 0; c <= 16; c += 2) { strich(svg, x + c * px, 228, x + c * px, 236, "op-achse", { "data-wert-x": String(c) }); text(svg, x + c * px, 250, String(c), "op-achsentext"); }
  text(svg, 632, 222, "Abstand von der Linse in cm", "op-achsentext", "end"); text(svg, x, 16, "Linse", "op-violett-text");
  zeige("sl-mount", svg);
  setzeHtml("sl-bilanz", `Brennweite der Linse: <span class="wg">f = ${f} cm</span><br>Der Schirm steht ${s} cm hinter der Linse. Der Lichtfleck ist ${zeichen(fleck, 1) === "=" ? "" : "etwa "}<span class="wb">${num(fleck, 1)} cm</span> breit.`);
  setzeText("sl-text", s === f ? "Der Schirm steht genau im Brennpunkt: Das ganze Licht trifft sich in einem einzigen hellen Punkt." : s < f ? "Der Schirm steht vor dem Brennpunkt. Die Strahlen laufen noch aufeinander zu." : "Hinter dem Brennpunkt laufen die Strahlen wieder auseinander. Oben und unten sind jetzt vertauscht.");
}

// ================= 3. Bilder konstruieren =================

const BK = { f: 5, G: 3, px: 11, x: 352, my: 104 };
const SCHRITT = ["nur der Gegenstand", "Parallelstrahl", "dazu der Mittelpunktstrahl", "dazu der Brennpunktstrahl", "fertiges Bild"];
function renderBilder() {
  const g = reglerZahl("bk-g"), n = reglerZahl("bk-n"), { f, G, px, x, my } = BK, genau = (f * g) / (g - f), b = runde(genau, 1), B = (G * genau) / g, rest = 626;
  setzeText("bk-g-anzeige", `${g} cm`); setzeText("bk-n-anzeige", SCHRITT[n]);
  const svg = flaeche(640, 240, "Bildkonstruktion an einer Sammellinse"), X = (c) => x + c * px, Y = (c) => my - c * px;
  strich(svg, 8, my, 632, my, "op-achse"); linse(svg, x, my, 92, 7, { "data-rolle": "linse" }); strich(svg, x, my - 92, x, my + 92, "op-lot");
  for (const s of [-1, 1]) { svg.appendChild(svgEl("circle", { cx: X(s * f), cy: my, r: 4.5, class: "op-punkt rot", "data-rolle": "brennpunkt" })); text(svg, X(s * f) + s * 8, s < 0 ? my + 17 : my - 9, "F", "op-rot-text op-frei", s < 0 ? "end" : "start"); }
  const S = [X(-g), Y(G)], T = [X(genau), Y(-B)];
  // Jeder Strahl läuft durch den Bildpunkt und darüber hinaus weiter, solange noch kein Schirm im Weg steht.
  const weiter = (P) => { const ende = T[1] > P[1] ? Math.min(rest, P[0] + ((200 - P[1]) * (T[0] - P[0])) / (T[1] - P[1])) : rest, k = (ende - P[0]) / (T[0] - P[0]); return n === 4 ? T : [ende, P[1] + k * (T[1] - P[1])]; };
  if (n >= 1) strahl(svg, [S, [x, Y(G)], weiter([x, Y(G)])], "", { "data-rolle": "parallel" });
  if (n >= 2) strahl(svg, [S, [x, my], weiter([x, my])], "blau", { "data-rolle": "mittelpunkt" });
  if (n >= 3) strahl(svg, [S, [x, T[1]], weiter([x, T[1]])], "violett", { "data-rolle": "brennpunkt-strahl" });
  kerze(svg, X(-g), my, G * px, { "data-rolle": "gegenstand" });
  if (n === 4) { kerze(svg, T[0], my, -B * px, { "data-rolle": "bild" }); text(svg, T[0], Y(-B) + 16, "Bild", "op-gruen-text op-frei"); }
  text(svg, X(-g), Y(G) - 10, "Gegenstand", "op-blau-text op-frei", g > 27 ? "start" : "middle");
  strich(svg, X(-30), 214, X(25), 214, "op-achse"); for (let c = -30; c <= 25; c += 5) { strich(svg, X(c), 210, X(c), 218, "op-achse", { "data-wert-x": String(c) }); text(svg, X(c), 232, String(Math.abs(c)), "op-achsentext"); }
  zeige("bk-mount", svg);
  const gross = g > 2 * f ? "kleiner als" : g === 2 * f ? "genauso groß wie" : "größer als";
  setzeHtml("bk-bilanz", n < 4 ? `Gegenstandsweite g = <span class="wc">${g} cm</span>, Brennweite f = <span class="wg">5 cm</span>, Gegenstandsgröße G = 3 cm<br>${n < 2 ? "Für den Bildpunkt brauchst du mindestens zwei Strahlen." : "Wo sich die Strahlen treffen, entsteht das Bild der Kerzenspitze."}` : `Abgelesen: Bildweite b = <span class="wa">${num(b, 1)} cm</span> (bei g = <span class="wc">${g} cm</span>)<br>Bildgröße B = b : g · G = ${num(b, 1)} : ${g} · 3 cm ${zeichen((b / g) * G, 1)} <span class="wa">${num((b / g) * G, 1)} cm</span><br>Das Bild ist ${gross} der Gegenstand.`);
  setzeText("bk-text", ["Die Flammenspitze sendet Licht in alle Richtungen. Von drei Strahlen weißt du genau, wie sie hinter der Linse weiterlaufen.", "Der Parallelstrahl kommt parallel zur Achse an und läuft hinter der Linse durch den Brennpunkt F.", "Der Mittelpunktstrahl geht durch die Mitte der Linse geradeaus weiter.", "Der Brennpunktstrahl geht vor der Linse durch den Brennpunkt und läuft dahinter parallel zur Achse.", g > 2 * f ? "Der Gegenstand ist weiter weg als die doppelte Brennweite: ein verkleinertes Bild auf dem Kopf, wie in der Kamera." : g === 2 * f ? "Genau in der doppelten Brennweite sind Gegenstand und Bild gleich groß." : "Der Gegenstand steht zwischen einfacher und doppelter Brennweite: ein vergrößertes Bild, wie beim Beamer."][n]);
}

// ================= 4. Auge und 5. Brille =================

// Augenmodell in Millimetern: Linse (mit Hornhaut) 17 mm vor der Netzhaut, Pupille 4 mm, 10 px je mm.
const AU = { L: 17, pupille: 4, px: 10, x: 330, my: 130, g: [100, 150, 250, 500, 1000, 5000] };
// Ein Auge, dessen Netzhaut `L` mm hinter der Linse liegt.
function augapfel(svg, L, dicke) {
  const { px, x, my } = AU, r = ((L + 3) * px) / 2, cx = x - 3 * px + r;
  svg.appendChild(svgEl("ellipse", { cx: F2(cx), cy: my, rx: F2(r), ry: 98, class: "op-auge", "data-rolle": "augapfel" }));
  const P = (w) => [cx + r * Math.cos(w), my + 98 * Math.sin(w)], a = P(-0.62), e = P(0.62);
  svg.appendChild(svgEl("path", { d: `M ${F2(a[0])} ${F2(a[1])} A ${F2(r)} 98 0 0 1 ${F2(e[0])} ${F2(e[1])}`, class: "op-netzhaut", "data-rolle": "netzhaut" }));
  // Iris: lässt nur die Pupille (4 mm) frei
  for (const v of [-1, 1]) strich(svg, x - 9, my + v * 21, x - 9, my + v * 62, "op-iris");
  linse(svg, x, my, 40, dicke, { "data-rolle": "linse" });
}
// Der Fleck auf der Netzhaut ist im Bild kaum zu sehen; links unten steht er zehnmal so groß wie im Auge daneben.
function netzhautfleck(svg, fleck) {
  rechteck(svg, 20, 168, 76, 76, "op-dunkelraum"); svg.appendChild(svgEl("circle", { cx: 58, cy: 206, r: F2(Math.max(1.5, fleck * 50)), class: "op-lampe", "data-rolle": "netzhautfleck" }));
  text(svg, 104, 202, "Fleck auf der Netzhaut,", "op-klein dunkel", "start"); text(svg, 104, 218, "zehnmal so groß wie rechts", "op-klein dunkel", "start");
}
function renderAuge() {
  const i = reglerZahl("au-g"), g = AU.g[i], passt = wahl("au-l") === "an", { L, pupille, px, x, my } = AU, f = passt ? (L * g) / (g + L) : L;
  setzeText("au-g-anzeige", g >= 1000 ? `${num(g / 1000)} m` : `${num(g / 10)} cm`);
  const genau = (f * g) / (g - f), fleck = (pupille * Math.abs(genau - L)) / genau, svg = flaeche(640, 270, "Schnitt durch ein Auge, das etwas ansieht");
  augapfel(svg, L, 5 + 5.2 * (17 - f));
  for (const h of [1, 0, -1]) { const y = (h * pupille) / 2, x0 = 20, v = 1 - (x - x0) / px / g; strahl(svg, [[x0, my - y * v * px], [x, my - y * px], [x + L * px, my - y * (1 - L / genau) * px]], "", { "data-rolle": "strahl" }); }
  text(svg, 20, my - 44, "Licht von einem Punkt", "op-orange-text", "start"); text(svg, 20, my - 28, `in ${g >= 1000 ? `${num(g / 1000)} m` : `${num(g / 10)} cm`} Entfernung`, "op-orange-text", "start");
  text(svg, x, my + 88, "Augenlinse", "op-violett-text op-frei"); text(svg, x + L * px + 10, my - 66, "Netzhaut", "op-rot-text", "start"); text(svg, x - 42, my - 58, "Pupille", "op-klein dunkel", "end"); strich(svg, x - 40, my - 60, x - 10, my - 18, "op-hilfe");
  strich(svg, x + L * px + 2, my + 30, x + L * px + 60, my + 52, "op-pfeil orange", { style: "stroke-width:7" }); text(svg, x + L * px + 64, my + 72, "Sehnerv", "op-orange-text");
  text(svg, 320, 262, "Augenmodell. Der Punkt, den das Auge ansieht, liegt links außerhalb des Bildes.", "op-klein");
  netzhautfleck(svg, fleck);
  zeige("au-mount", svg);
  const scharf = runde(fleck, 2) < 0.01;
  setzeHtml("au-bilanz", `Brennweite der Augenlinse: <span class="wr">${num(f, 1)} mm</span>, bis zur Netzhaut sind es 17 mm.<br>Auf der Netzhaut: ${scharf ? '<span class="wa">ein Punkt, das Bild ist scharf</span>' : fleck < 0.02 ? `<span class="wa">ein winziger Fleck von ${num(fleck, 2)} mm, praktisch scharf</span>` : `<span class="wg">ein Fleck von ${num(fleck, 2)} mm, das Bild ist unscharf</span>`}`);
  setzeText("au-text", passt ? (g <= 250 ? "Zum Nahsehen zieht sich ein Muskel zusammen. Die Linse wird dicker, ihre Brennweite kürzer." : "In der Ferne ist die Linse flach und entspannt. Das Auge ruht.") : g >= 1000 ? "Die entspannte Linse reicht für die Ferne fast aus." : "Die Linse bleibt flach. Das Licht aus der Nähe trifft sich erst hinter der Netzhaut.");
}

const FE = { normal: { L: 17, name: "normalsichtig" }, kurz: { L: 18.5, name: "kurzsichtig" }, weit: { L: 15.5, name: "weitsichtig" } };
const BRILLE = { keine: null, zer: -197.7, sam: 187.7 };         // Brennweite in mm; so gewählt, dass jede genau ein Auge ausgleicht
function renderBrille() {
  const A = FE[wahl("fe-a")], brille = wahl("fe-b"), fb = BRILLE[brille], { px, x, my } = AU, f = 17, abstand = 12, svg = flaeche(640, 270, "Ein Auge mit und ohne Brille");
  // Höhe 2 mm an der Augenlinse; davor mit oder ohne Brille, dahinter durch die entspannte Linse.
  const spur = (h1) => { const h0 = fb ? h1 / (1 - abstand / fb) : h1, m0 = fb ? -h0 / fb : 0, m1 = m0 - h1 / f; return { h0, m1, netz: h1 + A.L * m1 }; };
  const t = spur(2), fleck = runde(Math.abs(2 * t.netz), 2), treffpunkt = -2 / t.m1, ende = Math.max(A.L, 0);
  augapfel(svg, A.L, 5);
  const xb = x - abstand * px;
  if (fb) { linse(svg, xb, my, 62, fb > 0 ? 7 : -4, { "data-rolle": "brille" }); text(svg, xb, my - 74, fb > 0 ? "Sammellinse" : "Zerstreuungslinse", "op-violett-text"); }
  for (const h of [2, 0, -2]) { const s = spur(h); strahl(svg, [[16, my - s.h0 * px], ...(fb ? [[xb, my - s.h0 * px]] : []), [x, my - h * px], [x + ende * px, my - (h + ende * s.m1) * px]], "", { "data-rolle": "strahl" }); }
  if (treffpunkt > A.L + 0.05) for (const h of [2, -2]) { const s = spur(h); strahl(svg, [[x + A.L * px, my - s.netz * px], [x + treffpunkt * px, my]], "gedacht"); }
  svg.appendChild(svgEl("circle", { cx: F2(x + treffpunkt * px), cy: my, r: 5, class: "op-punkt rot", "data-rolle": "treffpunkt" }));
  text(svg, 16, my - 40, "Licht aus der Ferne", "op-orange-text", "start"); text(svg, x + A.L * px + 12, my - 66, "Netzhaut", "op-rot-text", "start");
  text(svg, 320, 262, `Auge ${A.name}: ${num(A.L, 1)} mm von der Linse bis zur Netzhaut (Modell)`, "op-klein");
  netzhautfleck(svg, fleck);
  zeige("fe-mount", svg);
  const wo = Math.abs(treffpunkt - A.L) < 0.05 ? "genau auf der Netzhaut" : treffpunkt < A.L ? "vor der Netzhaut" : "hinter der Netzhaut";
  setzeHtml("fe-bilanz", `Die Strahlen treffen sich <span class="${wo.startsWith("genau") ? "wa" : "wg"}">${wo}</span>: ${num(treffpunkt, 1)} mm hinter der Linse, bis zur Netzhaut sind es ${num(A.L, 1)} mm.<br>Aus einem fernen Punkt wird ${fleck < 0.02 ? '<span class="wa">ein Punkt: scharf</span>' : `<span class="wg">ein Fleck von ${num(fleck, 2)} mm: unscharf</span>`}.`);
  const id = wahl("fe-a"), gut = wo.startsWith("genau");
  setzeText("fe-text", gut ? (id === "normal" ? "Ein normalsichtiges Auge braucht keine Brille." : id === "kurz" ? "Die Zerstreuungslinse zieht die Strahlen etwas auseinander. Sie treffen sich nun weiter hinten, genau auf der Netzhaut." : "Die Sammellinse hilft der Augenlinse. Die Strahlen treffen sich nun weiter vorn, genau auf der Netzhaut.") : brille === "keine" ? (id === "kurz" ? "Der Augapfel ist zu lang. Ferne Dinge verschwimmen, nahe sieht das Auge scharf." : "Der Augapfel ist zu kurz. Schon für die Ferne müsste sich die Augenlinse anstrengen, für die Nähe reicht ihre Kraft nicht.") : "Diese Brille passt nicht zu diesem Auge.");
}

// ================= 6. Lupe =================

const LU = { f: [12.5, 10, 5, 2.5], G: 5, px: 16, x: 486 };       // Käfer 5 mm lang, 16 px je cm
function renderLupe() {
  const f = LU.f[reglerZahl("lu-f")], { G, px, x } = LU, ohne = (17 * G) / 250, mit = (17 * G) / (10 * f), svg = flaeche(640, 270, "Ein Käfer mit bloßem Auge und mit der Lupe");
  setzeText("lu-f-anzeige", `${num(f, 1)} cm`);
  const zeile = (y, cm, titel, lupe, bild) => {
    const k = 2.2;                                               // der Käfer ist größer gezeichnet als die Abstände
    strich(svg, x - cm * px, y, x, y, "op-hilfe");
    strahl(svg, [[x - cm * px, y - 9 * k], [x, y]], "", { "data-rolle": "oben", "data-wert": String(cm) }); strahl(svg, [[x - cm * px, y + 9 * k], [x, y]], "", { "data-rolle": "unten" });
    svg.appendChild(svgEl("ellipse", { cx: F2(x - cm * px), cy: y, rx: 6, ry: 9 * k, class: "op-kasten gruen", "data-rolle": "kaefer" }));
    if (lupe) linse(svg, x - 14, y, 44, 6, { "data-rolle": "lupe" });
    svg.appendChild(svgEl("circle", { cx: x + 20, cy: y, r: 22, class: "op-auge" }));
    strich(svg, x - cm * px, y + 42, x, y + 42, "op-achse"); text(svg, x - (cm * px) / 2, y + 58, `${num(cm, 1)} cm`, "op-blau-text op-frei");
    text(svg, 10, y - 44, titel, "op-text", "start");
    // Das Bild auf der Netzhaut, zwanzigfach vergrößert
    rechteck(svg, 590, y - 62, 12, 124, "op-gitterkasten"); rechteck(svg, 590, y - bild * 18, 12, bild * 36, "op-balken gruen", { "data-rolle": "netzhautbild", "data-wert": String(runde(bild, 2)) });
  };
  zeile(64, 25, "ohne Lupe", false, ohne); zeile(192, f, "mit Lupe", true, mit);
  text(svg, 596, 267, "Netzhautbild", "op-klein");
  zeige("lu-mount", svg);
  setzeHtml("lu-bilanz", `Ohne Lupe, aus 25 cm: Bild auf der Netzhaut <span class="wc">${num(ohne, 2)} mm</span><br>Mit Lupe, aus ${num(f, 1)} cm: Bild auf der Netzhaut <span class="wa">${num(mit, 2)} mm</span><br>Vergrößerung: 25 cm : ${num(f, 1)} cm = <span class="wr">${num(25 / f, 1)}-fach</span>`);
  setzeText("lu-text", `Mit dieser Lupe kommst du auf ${num(f, 1)} cm heran und siehst trotzdem scharf. ${f <= 2.5 ? "So starke Lupen sind klein und stark gewölbt; man hält sie dicht vor das Auge." : "Je kürzer die Brennweite, desto näher kannst du heran."}`);
}

// ================= 7. Fernrohr (optional) =================

const FR = { o: [300, 600, 900, 1200], e: [40, 30, 20, 10] };
function renderFernrohr() {
  const fo = FR.o[reglerZahl("fr-o")], fe = FR.e[reglerZahl("fr-e")], V = fo / fe, svg = flaeche(640, 230, "Strahlengang in einem Fernrohr");
  setzeText("fr-o-anzeige", `${num(fo)} mm`); setzeText("fr-e-anzeige", `${fe} mm`);
  const px = 0.42, x0 = 50, my = 104, xe = x0 + (fo + fe) * px, xf = x0 + fo * px, H = 60;
  strich(svg, 10, my, 630, my, "op-lot"); linse(svg, x0, my, 76, 5, { "data-rolle": "objektiv" }); linse(svg, xe, my, 24, 4, { "data-rolle": "okular" });
  for (const v of [-1, 1]) strahl(svg, [[10, my + v * H], [x0, my + v * H], [xe, my - (v * H * fe) / fo], [Math.min(xe + 60, 632), my - (v * H * fe) / fo]], "", { "data-rolle": "strahl" });
  svg.appendChild(svgEl("circle", { cx: F2(xf), cy: my, r: 5, class: "op-punkt rot", "data-rolle": "brennpunkt" }));
  text(svg, x0, my + 96, "Objektiv", "op-violett-text"); text(svg, xe, my - 34, "Okular", "op-violett-text"); strich(svg, xf, my + 8, xf, my + 48, "op-hilfe"); text(svg, xf, my + 62, "gemeinsamer Brennpunkt", "op-rot-text op-frei");
  strich(svg, x0, 212, xe, 212, "op-achse"); text(svg, (x0 + xe) / 2, 228, `${num(fo)} mm + ${fe} mm = ${num(fo + fe)} mm`, "op-klein dunkel");
  zeige("fr-mount", svg);
  setzeHtml("fr-bilanz", `Länge des Fernrohrs: ${num(fo)} mm + ${fe} mm = ${num(fo + fe)} mm<br>Vergrößerung: ${num(fo)} mm : ${fe} mm = <span class="wr">${num(V, 1)}-fach</span>`);
  setzeText("fr-text", "Das Objektiv macht ein kleines Bild des fernen Gegenstands. Das Okular ist eine Lupe, mit der du dieses Bild ansiehst.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-lochkamera": {
    q: "Du gehst mit einer Lochkamera doppelt so weit vom Haus weg. Was geschieht mit dem Bild?",
    options: ["Es wird doppelt so groß.", "Es bleibt gleich groß, wird aber unscharf.", "Es wird halb so groß.", "Es dreht sich um."],
    correct: 2,
    explain: "Die Mattscheibe ist jetzt, verglichen mit dem Haus, nur noch halb so weit vom Loch entfernt. Also ist auch das Bild nur noch halb so hoch. Auf dem Kopf stand es schon vorher.",
  },
  "quiz-sammellinse": {
    q: "Mit einer Lupe lässt sich in der Sonne Papier anzünden. In welchem Abstand hält man das Papier?",
    options: ["im Abstand der Brennweite", "direkt an der Linse", "so weit weg wie möglich", "im Abstand der doppelten Brennweite"],
    correct: 0,
    explain: "Das Licht der Sonne kommt praktisch parallel an und trifft sich im Brennpunkt. Dort steckt die ganze Energie in einem winzigen Fleck. Probiere das nie ohne Aufsicht.",
  },
  "quiz-bilder": {
    q: "Von einem Strahl weißt du nur, dass er durch die Mitte einer Sammellinse geht. Wie läuft er weiter?",
    options: ["durch den Brennpunkt", "geradeaus", "parallel zur Achse", "zurück zum Gegenstand"],
    correct: 1,
    explain: "In der Mitte liegen beide Glasflächen parallel zueinander. Der Mittelpunktstrahl geht deshalb geradeaus weiter, genau wie durch das Loch einer Lochkamera.",
  },
  "quiz-auge": {
    q: "Du schaust vom Buch hoch zur Tafel. Was tut dein Auge?",
    options: ["Es schiebt die Netzhaut nach vorn.", "Es macht die Pupille zu.", "Es macht die Linse dicker.", "Es macht die Linse flacher."],
    correct: 3,
    explain: "Licht aus der Ferne muss weniger stark gebrochen werden. Die Linse wird flacher, ihre Brennweite länger. Der Abstand zur Netzhaut bleibt immer derselbe.",
  },
  "quiz-brille": {
    q: "Johannes sieht die Tafel verschwommen, sein Buch aber scharf. Was hilft ihm?",
    options: ["eine Zerstreuungslinse", "eine Sammellinse", "eine Lupe", "ein größeres Buch"],
    correct: 0,
    explain: "Johannes ist kurzsichtig: Das Licht aus der Ferne trifft sich schon vor der Netzhaut. Eine Zerstreuungslinse zieht es etwas auseinander, und der Treffpunkt rückt nach hinten.",
  },
  "quiz-lupe": {
    q: "Welche Linse eignet sich am besten als starke Lupe?",
    options: ["eine flache Sammellinse mit 50 cm Brennweite", "eine Zerstreuungslinse", "eine stark gewölbte Sammellinse mit 5 cm Brennweite", "eine Glasscheibe ohne Wölbung"],
    correct: 2,
    explain: "Mit 5 cm Brennweite kannst du auf 5 cm herangehen: Das ergibt 25 : 5 = 5-fache Vergrößerung. Mit 50 cm Brennweite gewinnst du nichts: So nah kommst du auch mit bloßem Auge heran.",
  },
  "quiz-fernrohr": {
    q: "Ein Fernrohr soll stärker vergrößern. Was hilft?",
    options: ["ein Okular mit längerer Brennweite", "ein Objektiv mit kürzerer Brennweite", "ein dickeres Rohr", "ein Okular mit kürzerer Brennweite"],
    correct: 3,
    explain: "Die Vergrößerung ist Brennweite des Objektivs durch Brennweite des Okulars. Ein Okular mit kürzerer Brennweite ist die stärkere Lupe.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["lk-g", "lk-b", "lk-d"], renderLochkamera);
an(["sl-f", "sl-s"], renderSammellinse);
an(["bk-g", "bk-n"], renderBilder);
an(["au-g", "au-l"], renderAuge);
an(["fe-a", "fe-b"], renderBrille);
an(["lu-f"], renderLupe);
an(["fr-o", "fr-e"], renderFernrohr);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
