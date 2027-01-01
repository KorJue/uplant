// Physik, Klasse 7, Optische Phänomene an Grenzflächen, Thema 1: Wie breitet Licht sich aus?
//
// Vom Sehen (1) über das Strahlenmodell (2), den Schatten (3) und die Lichtgeschwindigkeit (4) zu dem, was an einer Grenzfläche geschieht
// (5): Licht wird reflektiert (6, 7), gebrochen (8) oder ganz zurückgehalten (9).
//
// Zwei Grundsätze: Winkel werden gemessen und aus einer Tabelle oder Kurve abgelesen — Winkelfunktionen kommen erst in Klasse 10, die
// Seite nennt deshalb nirgends ein Brechungsgesetz. Und Lichtfleck und Schatten wachsen gleichmäßig mit der Entfernung („in jedem
// Abschnitt kommt gleich viel dazu“), ohne dass der Strahlensatz (Klasse 9) genannt wird.

import { svgEl, svgText, flaeche, zeige, num, reglerZahl, begrenzt, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, diagramm, linienzug, punkt, strahl, winkel, von, lampe, auge, C, BRECHUNG, GRENZWINKEL } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./lichtausbreitung-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const text = (svg, x, y, t, klasse, anker = "middle", mehr = {}) => svg.appendChild(svgText(x, y, t, { class: klasse, "text-anchor": anker, ...mehr }));
const strich = (svg, x1, y1, x2, y2, klasse, attrs = {}) => svg.appendChild(svgEl("line", { x1: F2(x1), y1: F2(y1), x2: F2(x2), y2: F2(y2), class: klasse, ...attrs }));
const rechteck = (svg, x, y, b, h, klasse, attrs = {}) => svg.appendChild(svgEl("rect", { x: F2(x), y: F2(y), width: F2(b), height: F2(h), class: klasse, ...attrs }));

// ================= 1. Wie wir sehen =================

const SE = { lampe: [80, 50], buch: [330, 206], auge: [560, 110], oben: 100, unten: 160 };
// Ein Strahl von P nach Q endet an der Pappe (senkrecht bei x = k, von oben bis unten), wenn er sie trifft.
function bisPappe([x1, y1], [x2, y2], k) {
  const a = (k - x1) / (x2 - x1), y = y1 + a * (y2 - y1);
  return a > 0 && a < 1 && y >= SE.oben && y <= SE.unten ? [[k, y], true] : [[x2, y2], false];
}
function renderSehen() {
  const an = wahl("se-l") === "an", s = reglerZahl("se-k"), k = 120 + 35 * s, svg = flaeche(640, 260, "Lampe, Buch und Auge, dazwischen eine Pappe");
  setzeText("se-k-anzeige", s <= 5 ? "zwischen Lampe und Buch" : "zwischen Buch und Auge");
  strich(svg, 30, 222, 610, 222, "op-boden");
  const [e1, zu1] = bisPappe(SE.lampe, SE.buch, k), hell = an && !zu1, [e2, zu2] = bisPappe(SE.buch, SE.auge, k), sieht = hell && !zu2;
  if (an) for (const z of [[150, 218], [60, 170], [240, 30], [200, 120]]) strahl(svg, [SE.lampe, bisPappe(SE.lampe, z, k)[0]], "schwach");
  if (an) strahl(svg, [SE.lampe, e1], "stark", { "data-rolle": "zum-buch", "data-an": hell ? "1" : "0" });
  if (hell) {
    for (const z of [[420, 60], [330, 60], [250, 90], [500, 50], [590, 190]]) strahl(svg, [SE.buch, bisPappe(SE.buch, z, k)[0]], "schwach");
    strahl(svg, [SE.buch, e2], "stark", { "data-rolle": "zum-auge", "data-an": sieht ? "1" : "0" });
  }
  rechteck(svg, SE.buch[0] - 28, SE.buch[1], 56, 16, `op-kasten ${hell ? "blau" : ""}`, { rx: 2, "data-rolle": "buch" });
  text(svg, SE.buch[0], 242, hell ? "Buch, beleuchtet" : "Buch, im Dunkeln", hell ? "op-blau-text" : "op-klein");
  lampe(svg, ...SE.lampe, 12, an);
  text(svg, SE.lampe[0], 22, an ? "Lampe (Lichtquelle)" : "Lampe, ausgeschaltet", an ? "op-orange-text" : "op-klein");
  auge(svg, 578, 104, 200);
  text(svg, 578, 78, "Auge", "op-text");
  rechteck(svg, k - 3, SE.oben, 6, SE.unten - SE.oben, "op-kasten rot", { "data-rolle": "pappe" });
  text(svg, k, SE.unten + 16, "Pappe", "op-rot-text op-frei");
  zeige("se-mount", svg);
  setzeHtml("se-bilanz", `Licht fällt auf das Buch: <span class="${hell ? "wa" : "wg"}">${hell ? "ja" : "nein"}</span><br>Licht vom Buch gelangt ins Auge: <span class="${sieht ? "wa" : "wg"}">${sieht ? "ja" : "nein"}</span>`);
  setzeText("se-text", !an ? "Ohne Lichtquelle ist nichts zu sehen, auch wenn das Auge offen ist. Das Auge sendet selbst kein Licht aus."
    : !hell ? "Die Pappe hält das Licht der Lampe ab. Das Buch bekommt kein Licht und kann auch keines weitergeben."
      : !sieht ? "Das Buch ist beleuchtet. Aber die Pappe steht vor deinem Auge: Sein Licht kommt nicht bei dir an."
        : "Du siehst das Buch: Licht der Lampe trifft das Buch, das Buch wirft es in alle Richtungen zurück, und ein Teil davon gelangt in dein Auge.");
}

// ================= 2. Das Strahlenmodell =================

function renderStrahlen() {
  const b = reglerZahl("st-b"), s = reglerZahl("st-s"), fleck = (b * s) / 10, px = 8.5, x0 = 46, my = 128;
  setzeText("st-b-anzeige", `${num(b, 1)} cm`); setzeText("st-s-anzeige", `${s} cm`);
  const svg = flaeche(640, 300, "Lichtbündel hinter einer Blende"), X = (cm) => x0 + cm * px;
  svg.appendChild(svgEl("path", { d: `M ${F2(x0)} ${my} L ${F2(X(s))} ${F2(my - (fleck / 2) * px)} L ${F2(X(s))} ${F2(my + (fleck / 2) * px)} Z`, class: "op-buendel" }));
  for (const v of [-1, 1]) strahl(svg, [[x0, my], [X(10), my + v * (b / 2) * px], [X(s), my + v * (fleck / 2) * px]], "", { "data-rolle": "rand" });
  rechteck(svg, X(10) - 3, 20, 6, my - 20 - (b / 2) * px, "op-kasten", { "data-rolle": "blende" });
  rechteck(svg, X(10) - 3, my + (b / 2) * px, 6, 236 - my - (b / 2) * px, "op-kasten", { "data-rolle": "blende" });
  strich(svg, X(s), 16, X(s), 240, "op-boden");
  rechteck(svg, X(s) + 1, my - (fleck / 2) * px, 9, fleck * px, "op-hell", { "data-rolle": "fleck", stroke: "#b3650a" });
  lampe(svg, x0, my, 9);
  text(svg, 30, my - 26, "Lampe", "op-orange-text", "start"); text(svg, X(10) + 8, 28, "Blende", "op-text", "start"); text(svg, X(s), 11, "Schirm", "op-text");
  text(svg, X(s) + 16, my + 4, `${num(fleck, 2)} cm`, "op-orange-text", "start");
  for (let cm = 0; cm <= 60; cm += 10) { strich(svg, X(cm), 250, X(cm), 256, "op-achse", { "data-wert-x": String(cm) }); text(svg, X(cm), 270, String(cm), "op-achsentext"); }
  strich(svg, X(0), 250, X(60), 250, "op-achse");
  text(svg, X(60), 289, "Abstand von der Lampe in cm", "op-achsentext", "end");
  zeige("st-mount", svg);
  setzeHtml("st-bilanz", `In der Blende sind die Randstrahlen <span class="wc">${num(b, 1)} cm</span> auseinander.<br>Der Schirm ist ${s} : 10 = ${num(s / 10, 1)}-mal so weit von der Lampe entfernt wie die Blende.<br>Lichtfleck: ${num(s / 10, 1)} · ${num(b, 1)} cm = <span class="wb">${num(fleck, 2)} cm</span> breit`);
  setzeText("st-text", s === 10 ? "Der Schirm steht direkt an der Blende: Der Lichtfleck ist genau so breit wie ihre Öffnung." : `Auf je 10 cm Weg rücken die Randstrahlen ${num(b, 1)} cm weiter auseinander. So wächst der Lichtfleck gleichmäßig.`);
}

// ================= 3. Schatten =================

const SC = { h: 8, D: 120, g: [30, 40, 60, 80, 100], px: 4, x0: 62, my: 168 };
function renderSchatten() {
  const g = SC.g[reglerZahl("sc-g")], a = reglerZahl("sc-a"), m = SC.D / g, { px, x0, my, h } = SC;
  setzeText("sc-g-anzeige", `${g} cm`); setzeText("sc-a-anzeige", a ? `${a} cm` : "0 cm (eine Lampe)");
  const svg = flaeche(640, 356, "Lampen, Gegenstand und Schatten auf einem Schirm"), X = (cm) => x0 + cm * px, Y = (cm) => my - cm * px;
  const lampen = a ? [a / 2, -a / 2] : [0];
  // Schattengrenzen auf dem Schirm: Randstrahl von der Lampe über die Kante des Gegenstands, verlängert bis zum Schirm.
  const grenzen = lampen.map((y) => [-h / 2, h / 2].map((k) => y + (k - y) * m));
  const voll = h * m, versatz = (m - 1) * a, kern = Math.max(0, voll - versatz), halb = Math.min(voll, versatz);
  lampen.forEach((y, i) => {
    // Bis zum Gegenstand läuft Licht, dahinter beginnt der Schattenraum dieser Lampe.
    svg.appendChild(svgEl("path", { d: `M ${X(0)} ${F2(Y(y))} L ${X(g)} ${F2(Y(-h / 2))} L ${X(g)} ${F2(Y(h / 2))} Z`, class: "op-buendel" }));
    svg.appendChild(svgEl("path", { d: `M ${X(g)} ${F2(Y(-h / 2))} L ${X(SC.D)} ${F2(Y(grenzen[i][0]))} L ${X(SC.D)} ${F2(Y(grenzen[i][1]))} L ${X(g)} ${F2(Y(h / 2))} Z`, class: "op-schattenraum" }));
    for (const k of [0, 1]) strahl(svg, [[X(0), Y(y)], [X(g), Y(k ? h / 2 : -h / 2)], [X(SC.D), Y(grenzen[i][k])]], i ? "blau" : "", { "data-rolle": "rand", "data-wert": String(runde(y, 2)) });
  });
  rechteck(svg, X(g) - 4, Y(h / 2), 8, h * px, "op-kasten violett", { "data-rolle": "gegenstand" });
  text(svg, X(g), Y(h / 2) - 10, "8 cm hoch", "op-violett-text op-frei");
  // Der Schirm von der Seite, daneben von vorn.
  rechteck(svg, X(SC.D), 24, 30, 288, "op-hell");
  const unten = grenzen.map((z) => z[0]), oben = grenzen.map((z) => z[1]);
  grenzen.forEach(([u, o]) => rechteck(svg, X(SC.D), Y(o), 30, (o - u) * px, "op-halb", { "data-rolle": "schatten" }));
  if (kern > 1e-9) rechteck(svg, X(SC.D), Y(Math.min(...oben)), 30, kern * px, "op-kern", { "data-rolle": "kern" });
  strich(svg, X(SC.D), 20, X(SC.D), 316, "op-boden");
  text(svg, X(SC.D) + 15, 14, "Schirm", "op-text");
  lampen.forEach((y) => lampe(svg, X(0), Y(y), 7, true, { "data-rolle": "lampe" }));
  for (let cm = 0; cm <= 120; cm += 20) { strich(svg, X(cm), 322, X(cm), 328, "op-achse", { "data-wert-x": String(cm) }); text(svg, X(cm), 341, String(cm), "op-achsentext"); }
  strich(svg, X(0), 322, X(120), 322, "op-achse");
  text(svg, 20, 354, "Abstand von den Lampen in cm", "op-achsentext", "start");
  zeige("sc-mount", svg);
  const faktor = num(m, 2);
  setzeHtml("sc-bilanz", `Der Schirm ist ${SC.D} : ${g} = ${faktor}-mal so weit weg wie der Gegenstand.<br>Schatten hinter einer Lampe: ${faktor} · 8 cm = <span class="wc">${num(voll, 2)} cm</span> hoch${a ? `<br>Die Schatten der beiden Lampen sind um <span class="wb">${num(versatz, 2)} cm</span> gegeneinander verschoben (gemessen).<br>${kern > 1e-9 ? `Kernschatten: ${num(voll, 2)} cm − ${num(versatz, 2)} cm = <span class="wa">${num(kern, 2)} cm</span>, darüber und darunter je <span class="wb">${num(halb, 2)} cm</span> Halbschatten` : `Kein Kernschatten: Die beiden Schatten liegen getrennt${versatz - voll > 1e-9 ? `, dazwischen sind ${num(versatz - voll, 2)} cm voll beleuchtet` : ", sie berühren sich gerade"}.`}` : ""}`);
  setzeText("sc-text", !a ? "Eine einzige kleine Lampe macht einen scharf begrenzten, überall gleich dunklen Schatten." : kern > 1e-9 ? "In den Kernschatten gelangt Licht von keiner der beiden Lampen. In den Halbschatten scheint noch eine von ihnen." : "Jede Stelle des Schirms bekommt Licht von mindestens einer Lampe. Ganz dunkel ist es nirgends.");
}

// ================= 4. Lichtgeschwindigkeit =================

// `je` ist die Zeit je Reglerstufe in Sekunden; 20 Stufen reichen jeweils über das Ziel hinaus.
const LG = {
  erde: { weg: 40000, je: 0.01, st: 2, name: "einmal um die Erde" },
  mond: { weg: 384000, je: 0.1, st: 1, name: "von der Erde zum Mond", a: "Erde", b: "Mond" },
  sonne: { weg: 150000000, je: 30, st: 0, name: "von der Sonne zur Erde", a: "Sonne", b: "Erde" },
};
function renderLichtgeschwindigkeit() {
  const id = wahl("lg-w"), L = LG[id], t = runde(reglerZahl("lg-t") * L.je, 2), weg = C * t, da = weg >= L.weg - 1e-6, ort = Math.min(weg, L.weg) / L.weg;
  setzeText("lg-t-anzeige", `${num(t, 2)} s`);
  const svg = flaeche(640, 250, `Ein Lichtblitz läuft ${L.name}`);
  if (id === "erde") {
    const cx = 320, cy = 122, r = 84, g = 360 * ort;
    svg.appendChild(svgEl("circle", { cx, cy, r: 70, class: "op-stoff wasser" })); text(svg, cx, cy + 5, "Erde", "op-blau-text");
    svg.appendChild(svgEl("circle", { cx, cy, r, class: "op-hilfe" }));
    const P = Array.from({ length: 61 }, (_, i) => von([cx, cy], 90 - (g * i) / 60, r));
    if (g > 0) svg.appendChild(svgEl("path", { d: P.map(([x, y], i) => `${i ? "L" : "M"} ${F2(x)} ${F2(y)}`).join(" "), class: "op-strahl stark", "data-rolle": "weg", "data-wert": String(Math.round(Math.min(weg, L.weg))) }));
    svg.appendChild(svgEl("circle", { cx: F2(P[60][0]), cy: F2(P[60][1]), r: 7, class: "op-punkt orange", "data-rolle": "front" }));
    strich(svg, cx, cy - r - 12, cx, cy - r + 12, "op-achse"); text(svg, cx, cy - r - 18, "Start und Ziel", "op-klein");
    text(svg, cx, 240, "Das Licht müsste dafür mit Spiegeln oder in einer Glasfaser um die Erde geleitet werden.", "op-klein");
  } else {
    const x0 = 90, px = 460, y = 110;
    strich(svg, x0, y, x0 + px, y, "op-hilfe", { "data-rolle": "strecke" });
    svg.appendChild(svgEl("circle", { cx: x0, cy: y, r: id === "sonne" ? 34 : 24, class: id === "sonne" ? "op-lampe" : "op-stoff wasser" }));
    svg.appendChild(svgEl("circle", { cx: x0 + px, cy: y, r: id === "sonne" ? 10 : 12, class: id === "sonne" ? "op-stoff wasser" : "op-kasten" }));
    if (ort > 0) strahl(svg, [[x0, y], [x0 + px * ort, y]], "stark", { "data-rolle": "weg", "data-wert": String(Math.round(Math.min(weg, L.weg))) });
    svg.appendChild(svgEl("circle", { cx: F2(x0 + px * ort), cy: y, r: 7, class: "op-punkt orange", "data-rolle": "front" }));
    text(svg, x0, y + 58, L.a, "op-text"); text(svg, x0 + px, y + 58, L.b, "op-text");
    text(svg, x0 + px / 2, y - 24, id === "sonne" ? "150 Millionen km" : "384.000 km", "op-text");
    text(svg, x0 + px / 2, 226, id === "sonne" ? "Die Strecke ist maßstäblich, Sonne und Erde sind viel zu groß gezeichnet." : "Die Strecke ist maßstäblich, Erde und Mond sind zu groß gezeichnet.", "op-klein");
  }
  zeige("lg-mount", svg);
  const km = (x) => (x >= 1e6 ? `${num(x / 1e6, 2)} Millionen km` : `${num(x, 0)} km`);
  setzeHtml("lg-bilanz", `Zurückgelegter Weg: ${num(t, 2)} s · 300.000 km/s = <span class="wb">${km(weg)}</span><br>Strecke ${L.name}: <span class="wc">${km(L.weg)}</span>, dafür braucht das Licht ${id === "sonne" ? "150.000.000 : 300.000 = 500 s, also 8 min 20 s" : `${num(L.weg, 0)} : 300.000 ${id === "erde" ? "≈ 0,13 s" : "= 1,28 s"}`}.`);
  setzeText("lg-text", t === 0 ? "Der Blitz startet." : da ? (id === "sonne" ? "Das Licht ist da. Wir sehen die Sonne also so, wie sie vor gut acht Minuten war." : id === "mond" ? "Der Blitz ist auf dem Mond. Ein Funkgespräch mit Menschen auf dem Mond hätte deshalb kleine Pausen." : "Der Blitz ist schon wieder am Start. In einer ganzen Sekunde käme er siebeneinhalbmal um die Erde.") : "Das Licht ist noch unterwegs. Auch Licht braucht Zeit, nur viel weniger als alles andere.");
}

// ================= 5. Licht trifft auf Gegenstände =================

// Von 100 Teilen Licht: reflektiert, absorbiert, durchgelassen. Typische, gerundete Werte; `glatt`: gerichtet statt gestreut.
const GF = {
  spiegel: { name: "Spiegel", r: 90, a: 10, d: 0, glatt: true },
  wand: { name: "weiße Wand", r: 85, a: 15, d: 0 },
  karton: { name: "schwarzer Karton", r: 5, a: 95, d: 0 },
  glas: { name: "Fensterscheibe", r: 8, a: 2, d: 90, glatt: true },
  milch: { name: "Milchglas", r: 40, a: 10, d: 50 },
};
// Modellrechnung: In jeder Minute erwärmt das absorbierte Licht den Gegenstand um bis zu 5 °C (bei 100 Teilen), und er gibt ein Fünftel
// dessen ab, was er wärmer als die Luft (20 °C) ist.
function temperatur(a, minuten) {
  let t = 20;
  for (let i = 0; i < minuten; i++) t += (5 * a) / 100 - (t - 20) / 5;
  return runde(t, 1);
}
function renderGrenzflaeche() {
  const M = GF[wahl("gf-m")], n = reglerZahl("gf-t"), T = temperatur(M.a, n), svg = flaeche(640, 300, `Licht trifft auf: ${M.name}`), P = [200, 150];
  setzeText("gf-t-anzeige", `${n} min`);
  const dick = (teile) => Math.max(0.8, teile / 9);
  rechteck(svg, 200, 30, 22, 236, M.d ? "op-glas" : M.name === "schwarzer Karton" ? "op-kern" : "op-kasten", { "data-rolle": "flaeche" });
  strahl(svg, [[60, 70], P], "stark", { style: `stroke-width:${F2(dick(100))}`, "data-rolle": "hin", "data-wert": "100" }, 2.4);
  // Gestreutes Licht läuft in viele Richtungen; die Dicken der Strahlen geben zusammen den Anteil.
  const faecher = (teile, winkelListe, rolle, start) => winkelListe.forEach((w) => strahl(svg, [start, von(start, w, 108)], "", { style: `stroke-width:${F2(Math.max(0.6, dick(teile) / winkelListe.length))}`, "data-rolle": rolle, "data-wert": String(teile) }));
  if (M.glatt) strahl(svg, [P, [60, 230]], "", { style: `stroke-width:${F2(dick(M.r))}`, "data-rolle": "zurueck", "data-wert": String(M.r) }, M.r > 40 ? 2.2 : 1);
  else faecher(M.r, [110, 130, 152, 180, 208, 230, 250], "zurueck", P);
  if (M.d && M.glatt) strahl(svg, [[222, 162.6], [340, 230]], "", { style: `stroke-width:${F2(dick(M.d))}`, "data-rolle": "durch", "data-wert": String(M.d) }, 2.2);
  else if (M.d) faecher(M.d, [70, 48, 24, 0, -24, -48, -70], "durch", [222, 156]);
  text(svg, 211, 284, M.name, "op-text");
  text(svg, 60, 54, "100 Teile Licht", "op-orange-text");
  // Aufteilung als Balken
  const x0 = 392, teile = [["reflektiert", M.r, "orange"], ["absorbiert", M.a, "rot"], ["durchgelassen", M.d, "blau"]];
  teile.forEach(([name, w, farbe], i) => {
    const y = 46 + i * 46;
    text(svg, x0, y - 5, name, `op-${farbe}-text`, "start");
    rechteck(svg, x0, y, 150, 16, "op-gitterkasten"); rechteck(svg, x0, y, 1.5 * w, 16, `op-balken ${farbe}`, { "data-rolle": "anteil", "data-wert": String(w) });
    text(svg, x0 + 158, y + 13, `${w} von 100`, "op-klein dunkel", "start");
  });
  // Thermometer 15 °C bis 45 °C
  const ty = (c) => 274 - (c - 15) * 3, tx = 404;
  rechteck(svg, tx - 6, ty(45), 12, 90, "op-gitterkasten", { rx: 6 }); rechteck(svg, tx - 3, ty(T), 6, 274 - ty(T), "op-balken rot", { "data-rolle": "temperatur", "data-wert": String(T) });
  for (const c of [20, 30, 40]) { strich(svg, tx + 6, ty(c), tx + 12, ty(c), "op-achse", { "data-wert": String(c) }); text(svg, tx + 16, ty(c) + 4, `${c} °C`, "op-achsentext", "start"); }
  text(svg, 470, 232, `nach ${n} min Sonne:`, "op-klein dunkel", "start"); text(svg, 470, 250, `${num(T, 1)} °C`, "op-rot-text", "start");
  zeige("gf-mount", svg);
  setzeHtml("gf-bilanz", `${M.r} + ${M.a} + ${M.d} = 100: reflektiert <span class="wb">${M.r}</span>, absorbiert <span class="wg">${M.a}</span>, durchgelassen <span class="wc">${M.d}</span><br>Temperatur nach ${n} min in der Sonne: <span class="wg">${num(T, 1)} °C</span> (Luft 20 °C, Modellrechnung)`);
  setzeText("gf-text", { spiegel: "Ein Spiegel ist sehr glatt. Er schickt fast alles Licht in eine Richtung weiter: Deshalb siehst du darin Bilder.", wand: "Die Wand ist rau. Sie wirft das Licht in alle Richtungen zurück, sie streut es. Deshalb siehst du sie von überall im Zimmer.", karton: "Schwarzes absorbiert fast alles Licht. Die Energie steckt danach im Karton: Er wird deutlich wärmer.", glas: "Fensterglas lässt das meiste Licht durch. Einen kleinen Teil reflektiert es: Abends siehst du dich darin.", milch: "Milchglas lässt Licht durch, streut es aber. Es wird hell dahinter, doch man erkennt nichts." }[wahl("gf-m")]);
}

// ================= 6. Reflexionsgesetz und Reflektor =================

function renderReflexion() {
  const ecke = wahl("rf-m") === "zwei", a = ecke ? begrenzt("rf-a", reglerZahl("rf-a"), 10, 80) : reglerZahl("rf-a"), svg = flaeche(640, 300, "Ein Lichtstrahl trifft auf einen Spiegel");
  setzeText("rf-a-anzeige", `${a}°`);
  const schraffe = (x, y, dx, dy, n, ux, uy) => { for (let i = 0; i <= n; i++) strich(svg, x + i * dx, y + i * dy, x + i * dx + ux, y + i * dy + uy, "op-schraffur"); };
  if (!ecke) {
    const P = [320, 250];
    schraffe(150, 253, 20, 0, 17, -8, 12); strich(svg, 140, 250, 500, 250, "op-spiegel", { "data-rolle": "spiegel" });
    strich(svg, 320, 250, 320, 40, "op-lot", { "data-rolle": "lot" }); text(svg, 320, 30, "Lot", "op-klein");
    strahl(svg, [von(P, 90 + a, 200), P], "stark", { "data-rolle": "ein" }); strahl(svg, [P, von(P, 90 - a, 200)], "stark gruen", { "data-rolle": "aus" });
    winkel(svg, P, 62, 90, 90 + a, "", a >= 15 ? `${a}°` : ""); winkel(svg, P, 74, 90 - a, 90, "gruen", a >= 15 ? `${a}°` : "");
  } else {
    const E = [470, 262], r = 140, rad = (a * Math.PI) / 180, P = [E[0] - r * Math.sin(rad), E[1]], Q = [E[0], E[1] - r * Math.cos(rad)];
    schraffe(262, 265, 20, 0, 10, -8, 12); schraffe(473, 70, 0, 20, 10, 12, -8);
    strich(svg, 250, 262, 470, 262, "op-spiegel", { "data-rolle": "spiegel" }); strich(svg, 470, 262, 470, 50, "op-spiegel", { "data-rolle": "spiegel" });
    strich(svg, P[0], P[1], P[0], P[1] - 100, "op-lot", { "data-rolle": "lot" }); strich(svg, Q[0], Q[1], Q[0] - 100, Q[1], "op-lot", { "data-rolle": "lot" });
    strahl(svg, [von(P, 90 + a, 190), P], "stark", { "data-rolle": "ein" }); strahl(svg, [P, Q], "stark", { "data-rolle": "zwischen" }); strahl(svg, [Q, von(Q, 90 + a, Math.min(190, (Q[1] - 16) / Math.cos(rad)))], "stark gruen", { "data-rolle": "aus" });
    winkel(svg, P, 40, 90, 90 + a, "", a >= 20 ? `${a}°` : ""); winkel(svg, P, 48, 90 - a, 90, "", a >= 20 ? `${a}°` : "");
    winkel(svg, Q, 40, 180, 270 - a, "violett", a <= 70 ? `${90 - a}°` : ""); winkel(svg, Q, 48, 90 + a, 180, "violett", a <= 70 ? `${90 - a}°` : "");
  }
  zeige("rf-mount", svg);
  setzeHtml("rf-bilanz", ecke ? `Erster Spiegel: Einfallswinkel <span class="wc">${a}°</span>, Reflexionswinkel <span class="wc">${a}°</span><br>Zweiter Spiegel: Einfallswinkel 90° − ${a}° = <span class="wr">${90 - a}°</span>, Reflexionswinkel <span class="wr">${90 - a}°</span>` : `Einfallswinkel <span class="wc">${a}°</span>, Reflexionswinkel <span class="wa">${a}°</span><br>Zwischen Strahl und Spiegel: 90° − ${a}° = ${90 - a}°`);
  setzeText("rf-text", ecke ? "Der grüne Strahl läuft parallel zum ankommenden zurück, egal wie schräg das Licht einfällt. So leuchtet ein Reflektor am Fahrrad immer dorthin zurück, wo der Scheinwerfer ist." : a === 0 ? "Das Licht trifft senkrecht auf und läuft auf demselben Weg zurück." : "Beide Winkel werden vom Lot aus gemessen und sind immer gleich groß.");
}

// ================= 7. Spiegelbild =================

const SB = { px: 88, xs: 330, y0: 60, auge: 2 };                 // das Auge steht 2 m vor dem Spiegel
function renderSpiegelbild() {
  const g = reglerZahl("sb-g"), v = reglerZahl("sb-v"), { px, xs, y0 } = SB, svg = flaeche(640, 300, "Eine Kerze vor einem Spiegel, von oben gesehen");
  setzeText("sb-g-anzeige", `${num(g, 2)} m`); setzeText("sb-v-anzeige", `${num(v, 2)} m`);
  const K = [xs - g * px, y0], B = [xs + g * px, y0], A = [xs - SB.auge * px, y0 + v * px];
  rechteck(svg, xs, 16, 310, 254, "op-feld");
  strich(svg, xs, 20, xs, 266, "op-spiegel", { "data-rolle": "spiegel" });
  text(svg, xs + 8, 284, "Spiegel", "op-blau-text"); text(svg, 626, 260, "hinter dem Spiegel", "op-klein", "end");
  // Zwei Strahlen zu den Rändern der Pupille: Rückwärts verlängert treffen sie sich im Bildpunkt.
  for (const d of [-9, 9]) {
    const Z = [A[0], A[1] + d], y = y0 + ((Z[1] - y0) * (g * px)) / ((g + SB.auge) * px), S = [xs, y];
    strahl(svg, [K, S, Z], "", { "data-rolle": "strahl" }); strahl(svg, [S, B], "gedacht", { "data-rolle": "verlaengert" });
  }
  strich(svg, K[0], y0, B[0], y0, "op-hilfe");
  svg.appendChild(svgEl("circle", { cx: F2(K[0]), cy: y0, r: 8, class: "op-lampe", "data-rolle": "kerze" })); svg.appendChild(svgEl("circle", { cx: F2(B[0]), cy: y0, r: 8, class: "op-lampe", "fill-opacity": 0.35, "stroke-dasharray": "3 2", "data-rolle": "bild" }));
  text(svg, K[0], y0 - 18, "Kerze", "op-orange-text"); text(svg, B[0], y0 - 18, "Spiegelbild", "op-orange-text");
  text(svg, xs - (g * px) / 2, y0 - 8, `${num(g, 2)} m`, "op-blau-text op-frei"); text(svg, xs + (g * px) / 2, y0 - 8, `${num(g, 2)} m`, "op-gruen-text op-frei");
  auge(svg, A[0] - 17, A[1], 20); text(svg, A[0] - 40, A[1] + 5, "Auge", "op-text", "end");
  zeige("sb-mount", svg);
  setzeHtml("sb-bilanz", `Kerze vor dem Spiegel: <span class="wc">${num(g, 2)} m</span>, Spiegelbild dahinter: <span class="wa">${num(g, 2)} m</span><br>Von der Kerze bis zu ihrem Bild: ${num(g, 2)} m + ${num(g, 2)} m = <strong>${num(2 * g, 2)} m</strong>`);
  setzeText("sb-text", "Dein Auge weiß nichts vom Knick am Spiegel. Es nimmt an, dass das Licht gerade gekommen ist, und sieht die Kerze dort, wo sich die gestrichelten Linien treffen. Verschiebe das Auge: Das Bild bleibt, wo es ist.");
}

// ================= 8. Brechung =================

const STOFF = { wasser: "Wasser", glas: "Glas" };
// Zwischen zwei Messpunkten wird auf der Kurve abgelesen, auf halbe Grad.
const ZAHL = { wasser: 1.333, glas: 1.5 };
const kurve = (stoff, a) => (Math.asin(Math.sin((a * Math.PI) / 180) / ZAHL[stoff]) * 180) / Math.PI;
const brechung = (stoff, a) => (a % 10 === 0 ? BRECHUNG[stoff][a / 10] : runde(kurve(stoff, a) * 2, 0) / 2);
function renderBrechung() {
  const st = wahl("br-s"), a = reglerZahl("br-a"), b = brechung(st, a), svg = flaeche(640, 320, `Ein Lichtstrahl trifft aus der Luft auf ${STOFF[st]}`), P = [160, 150];
  setzeText("br-a-anzeige", `${a}°`);
  rechteck(svg, 14, 150, 292, 150, st === "wasser" ? "op-wasser" : "op-glas"); strich(svg, 14, 150, 306, 150, "op-boden");
  text(svg, 24, 140, "Luft", "op-klein dunkel", "start"); text(svg, 24, 290, STOFF[st], "op-blau-text", "start");
  strich(svg, 160, 20, 160, 292, "op-lot", { "data-rolle": "lot" }); text(svg, 166, 30, "Lot", "op-klein", "start");
  if (a) strahl(svg, [P, von(P, 90 - a, 128)], "schwach", { "data-rolle": "reflektiert" });
  strahl(svg, [von(P, 90 + a, 134), P], "stark", { "data-rolle": "ein" }); strahl(svg, [P, von(P, 270 + b, 136)], "stark violett", { "data-rolle": "gebrochen" });
  winkel(svg, P, 52, 90, 90 + a, "", a >= 15 ? `α = ${a}°` : ""); winkel(svg, P, 52, 270, 270 + b, "violett", b >= 12 ? `β = ${num(b, 1)}°` : "");
  const d = diagramm(svg, { name: "brechung", x0: 372, y0: 34, b: 236, h: 236, xmin: 0, xmax: 90, xSchritt: 10, ymin: 0, ymax: 50, ySchritt: 10, xName: "Einfallswinkel α in Grad", yName: "Brechungswinkel β in Grad" });
  linienzug(d, Array.from({ length: 81 }, (_, i) => [i, kurve(st, i)]), { class: "op-kurve violett", "data-rolle": "kurve" });
  BRECHUNG[st].forEach((y, i) => punkt(d, 10 * i, y, "op-punkt mess", { r: 4, "data-rolle": "mess" }));
  d.g.appendChild(svgEl("path", { d: `M ${F2(d.X(a))} ${F2(d.Y(0))} L ${F2(d.X(a))} ${F2(d.Y(b))} L ${F2(d.X(0))} ${F2(d.Y(b))}`, class: "op-hilfe" }));
  punkt(d, a, b, "op-punkt orange", { r: 6, "data-rolle": "jetzt" });
  zeige("br-mount", svg);
  setzeHtml("br-bilanz", `Einfallswinkel α = <span class="wc">${a}°</span>, Brechungswinkel β = <span class="wr">${num(b, 1)}°</span> (${a % 10 === 0 ? "gemessen" : "aus der Kurve abgelesen"})<br>Das Licht ändert seine Richtung um ${a}° − ${num(b, 1)}° = ${num(a - b, 1)}°.`);
  setzeText("br-text", a === 0 ? "Senkrecht auftreffendes Licht läuft geradeaus weiter." : `In ${STOFF[st]} läuft das Licht steiler weiter, näher am Lot. Ein schwacher Teil wird an der Oberfläche reflektiert.`);
}

// ================= 9. Totalreflexion =================

function renderTotalreflexion() {
  const m = wahl("to-m"), stoff = m === "wasser" ? "wasser" : "glas", G = GRENZWINKEL[stoff], a = reglerZahl("to-a"), total = a >= G, svg = flaeche(640, 300, "Licht trifft von innen auf die Grenzfläche zur Luft");
  setzeText("to-a-anzeige", `${a}°`);
  const aus = total ? null : runde((Math.asin(ZAHL[stoff] * Math.sin((a * Math.PI) / 180)) * 180) / Math.PI, 0);
  let n = 0;
  if (m === "faser") {
    const o = 104, u = 176, h = u - o, schritt = h * Math.tan((a * Math.PI) / 180), x1 = 600;
    rechteck(svg, 40, o, 560, h, "op-glas", { "data-rolle": "faser" });
    strich(svg, 40, o, 600, o, "op-boden"); strich(svg, 40, u, 600, u, "op-boden");
    let x = 40, y = u - 8, hoch = true; const pts = [[x, y]], treffer = [];
    // Der Strahl wandert im Zickzack; an der Wand misst man jedes Mal denselben Winkel zum Lot.
    while (x < x1 - 1e-6 && n < 400) {
      const ziel = hoch ? o : u, dx = Math.abs(ziel - y) * Math.tan((a * Math.PI) / 180);
      if (x + dx > x1) { const anteil = (x1 - x) / dx; pts.push([x1, y + anteil * (ziel - y)]); x = x1; break; }
      x += dx; y = ziel; pts.push([x, y]); treffer.push([x, y]); if (!total) break; n++; hoch = !hoch;
      if (schritt < 1e-6) break;
    }
    strahl(svg, pts, "", { "data-rolle": "zickzack" });
    if (!total) { const T = treffer[0]; strahl(svg, [T, von(T, 90 - aus, 80)], "stark violett", { "data-rolle": "gebrochen" }); text(svg, T[0] + 100, 50, "Licht geht verloren", "op-rot-text", "start"); }
    const T = treffer[0]; if (T) { strich(svg, T[0], T[1] - 30, T[0], T[1] + 60, "op-lot"); winkel(svg, T, 34, 270 - a, 270, "", ""); text(svg, T[0], 204, `${a}°`, "op-blau-text"); }
    text(svg, 320, 250, "Glasfaser, stark vergrößert", "op-klein"); text(svg, 320, 92, "Luft", "op-klein");
  } else {
    const P = [300, 140];
    rechteck(svg, 30, 140, 540, 146, stoff === "wasser" ? "op-wasser" : "op-glas"); strich(svg, 30, 140, 570, 140, "op-boden");
    text(svg, 42, 130, "Luft", "op-klein dunkel", "start"); text(svg, 42, 276, STOFF[stoff], "op-blau-text", "start");
    strich(svg, 300, 14, 300, 280, "op-lot", { "data-rolle": "lot" });
    strahl(svg, [von(P, 270 - a, 138), P], "stark", { "data-rolle": "ein" });
    if (a) strahl(svg, [P, von(P, 270 + a, 138)], total ? "stark" : "schwach", { "data-rolle": "reflektiert" });
    if (!total) strahl(svg, [P, von(P, 90 - aus, 126)], "stark violett", { "data-rolle": "gebrochen" });
    winkel(svg, P, 50, 270 - a, 270, "", a >= 15 ? `${a}°` : ""); if (!total) winkel(svg, P, 50, 90 - aus, 90, "violett", aus >= 15 ? `${aus}°` : "");
  }
  zeige("to-mount", svg);
  setzeHtml("to-bilanz", `Winkel zum Lot im ${stoff === "wasser" ? "Wasser" : "Glas"}: <span class="wc">${a}°</span>, Grenzwinkel von ${STOFF[stoff]}: ${G}°<br>${total ? `${a}° ist ${a === G ? "genau der" : "mehr als der"} Grenzwinkel: <span class="wa">alles Licht wird reflektiert</span>${m === "faser" ? `, hier ${n}-mal` : ""}` : `Das Licht tritt aus und läuft in der Luft unter <span class="wr">${aus}°</span> zum Lot weiter.`}`);
  setzeText("to-text", total ? (m === "faser" ? "Das Licht kann nicht hinaus. Es läuft im Zickzack durch die ganze Glasfaser, auch um Kurven." : "Totalreflexion: Die Grenzfläche wirkt wie ein perfekter Spiegel.") : a === 0 ? "Senkrecht auftreffendes Licht läuft geradeaus weiter." : "Beim Austritt in die Luft knickt das Licht vom Lot weg. Je größer der Winkel innen, desto flacher läuft es außen.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-sehen": {
    q: "In einem völlig dunklen Raum sitzt eine Katze. Was sieht sie?",
    options: ["Alles, denn Katzenaugen leuchten.", "Nichts, denn es kommt kein Licht in ihre Augen.", "Nur helle Gegenstände.", "Alles, wenn sie sich an das Dunkel gewöhnt hat."],
    correct: 1,
    explain: "Auch Katzen brauchen Licht, nur viel weniger als wir. Ihre Augen leuchten nicht selbst, sie werfen nur Licht zurück, das hineinfällt. In völliger Dunkelheit sieht niemand etwas.",
  },
  "quiz-strahlen": {
    q: "Im staubigen Dachboden sieht man das Sonnenlicht durch ein Loch im Dach als helle Bahn. Was sieht man da eigentlich?",
    options: ["die Lichtstrahlen selbst", "Luftteilchen, die leuchten", "eine Spiegelung des Lochs", "Staubkörner, die Licht in unser Auge werfen"],
    correct: 3,
    explain: "Licht, das an uns vorbeiläuft, sehen wir nicht. Erst der Staub lenkt einen Teil davon in unser Auge. Die Bahn zeigt uns trotzdem, wo das Licht läuft: geradeaus.",
  },
  "quiz-schatten": {
    q: "Zwei Lampen beleuchten eine Figur. Michael hält seine Hand in den Halbschatten und schaut von dort zu den Lampen. Was sieht er?",
    options: ["Er sieht beide Lampen.", "Er sieht keine Lampe.", "Er sieht genau eine Lampe, die andere ist verdeckt.", "Er sieht beide Lampen nur halb so hell."],
    correct: 2,
    explain: "Halbschatten heißt: Nur eine der Lampen ist verdeckt, die andere scheint noch hin. Im Kernschatten wären beide verdeckt.",
  },
  "quiz-lichtgeschwindigkeit": {
    q: "Auf dem Mond blinkt eine Lampe. Was stimmt?",
    options: ["Wir sehen das Blinken gut eine Sekunde später.", "Wir sehen es im selben Augenblick.", "Wir sehen es nie, weil zwischen Erde und Mond keine Luft ist.", "Wir sehen es gut acht Minuten später."],
    correct: 0,
    explain: "384.000 km : 300.000 km/s = 1,28 s. Luft braucht das Licht dafür nicht. Acht Minuten dauert es von der Sonne.",
  },
  "quiz-grenzflaechen": {
    q: "Zwei gleiche Autos stehen in der Sonne, eines weiß, eines schwarz. Warum wird das schwarze Blech heißer?",
    options: ["Schwarz zieht die Sonne an.", "Schwarzes Blech ist dicker.", "Weißes Blech lässt das Licht durch.", "Schwarzer Lack absorbiert mehr Licht."],
    correct: 3,
    explain: "Beide bekommen gleich viel Licht. Der weiße Lack wirft das meiste zurück, der schwarze absorbiert es, und die Energie erwärmt das Blech.",
  },
  "quiz-reflexion": {
    q: "Ein Lichtstrahl schließt mit dem Spiegel einen Winkel von 20° ein. Wie groß ist der Reflexionswinkel?",
    options: ["20°", "70°", "40°", "160°"],
    correct: 1,
    explain: "Gemessen wird vom Lot aus: Der Einfallswinkel ist 90° − 20° = 70°. Der Reflexionswinkel ist genauso groß.",
  },
  "quiz-spiegelbild": {
    q: "Du stehst 2 m vor einem großen Spiegel und fotografierst dich darin. Auf welche Entfernung muss die Kamera scharf stellen?",
    options: ["auf 2 m", "auf 1 m", "auf 4 m", "auf 0 m, das Bild ist auf dem Glas"],
    correct: 2,
    explain: "Das Spiegelbild liegt so weit hinter dem Spiegel, wie du davorstehst: 2 m + 2 m = 4 m. So weit ist das Licht auch wirklich gelaufen.",
  },
  "quiz-brechung": {
    q: "Petra schaut schräg von oben auf einen Fisch im Teich. Wo sieht sie ihn?",
    options: ["höher, als er wirklich ist", "tiefer, als er wirklich ist", "genau dort, wo er ist", "zweimal nebeneinander"],
    correct: 0,
    explain: "Das Licht vom Fisch knickt beim Austritt vom Lot weg. Das Auge nimmt an, es sei gerade gekommen, und verlängert es nach hinten. Dort erscheint der Fisch: höher und näher.",
  },
  "quiz-totalreflexion": {
    q: "Wann kann an einer Grenzfläche Totalreflexion auftreten?",
    options: ["wenn Licht aus der Luft steil auf Wasser trifft", "wenn Licht aus der Luft flach auf Glas trifft", "wenn Licht senkrecht aus Glas in Luft tritt", "wenn Licht im Glas flach auf die Grenze zur Luft trifft"],
    correct: 3,
    explain: "Nur beim Übergang aus Wasser oder Glas in die Luft knickt das Licht vom Lot weg. Ist der Winkel innen größer als der Grenzwinkel, kommt es gar nicht mehr hinaus.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["se-l", "se-k"], renderSehen);
an(["st-b", "st-s"], renderStrahlen);
an(["sc-g", "sc-a"], renderSchatten);
an(["lg-w", "lg-t"], renderLichtgeschwindigkeit);
an(["gf-m", "gf-t"], renderGrenzflaeche);
an(["rf-m", "rf-a"], renderReflexion);
an(["sb-g", "sb-v"], renderSpiegelbild);
an(["br-s", "br-a"], renderBrechung);
an(["to-m", "to-a"], renderTotalreflexion);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
