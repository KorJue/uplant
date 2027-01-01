// Physik, Klasse 10, Praxis und Forschung, Thema 1: Theoretische Grundlagen.
//
// Roter Faden ist ein einziger Versuch, das Fadenpendel: messen (1 bis 3), eine Vermutung prüfen (4), auswerten (5 und 6), mit dem
// Computer messen (7), aufschreiben (8). Gerechnet wird mit Reglerwerten und mit den Messwerten, die zu lesen sind.
//
// Messwerte sind feste Listen oder entstehen mit festem Startwert: Dieselbe Einstellung zeigt immer dasselbe Bild. Die Abweichungen sind
// erfunden, die Gesetze dahinter nicht (Pendel mit g = 9,81 N/kg, freier Fall, Boyle-Mariotte).

import { svgEl, svgText, flaeche, zeige, num, zeichen, reglerZahl, setzeText, setzeHtml, wahl, mountQuizze, mountUebungsaufgaben } from "./seite.js?v=1";
import { runde, fest, bruch, diagramm, linienzug, kurvePunkte, punkt, zufall, auswertung } from "./gemeinsam.js?v=1";
import { AUFGABEN } from "./grundlagen-aufgaben.js?v=1";

const F2 = (x) => Number(x).toFixed(2);
const gl = (x, st) => `${zeichen(x, st)} ${num(x, st)}`;

// ================= 1. Messgerät mit Zeiger =================

const MESSART = {
  spannung: { zeichen: "U", einheit: "V", je: 1, geraet: "V", satz: "parallel zum Widerstand" },
  strom: { zeichen: "I", einheit: "mA", je: 2, geraet: "A", satz: "in Reihe mit dem Widerstand" },      // 500 Ω: 2 mA je Volt
};
function renderMessen() {
  const u = reglerZahl("me-u"), A = MESSART[wahl("me-g")], B = Number(wahl("me-b")), wert = runde(u * A.je, 2), strom = A.geraet === "A";
  const teilung = B / 30, zu_gross = wert > B + 1e-9, teile = Math.round(2 * (wert / teilung)) / 2, abgelesen = runde(teile * teilung, 3);
  setzeText("me-u-anzeige", `${num(u, 1)} V`);
  const svg = flaeche(640, 300, `Schaltung und Zeigermessgerät mit dem Messbereich ${B} ${A.einheit}`);
  // links: Stromkreis; das Messgerät sitzt beim Strom im Kreis, bei der Spannung neben dem Widerstand
  const draht = strom ? "M 40 92 L 40 50 L 96 50 M 134 50 L 190 50 L 190 110 M 190 180 L 190 240 L 40 240 L 40 108"
    : "M 40 92 L 40 50 L 150 50 L 150 110 M 150 180 L 150 240 L 40 240 L 40 108 M 150 84 L 212 84 L 212 126 M 212 164 L 212 206 L 150 206";
  svg.appendChild(svgEl("path", { d: draht, class: "pf-draht" }));
  svg.appendChild(svgEl("line", { x1: 24, x2: 56, y1: 92, y2: 92, class: "pf-boden" })); svg.appendChild(svgEl("line", { x1: 32, x2: 48, y1: 108, y2: 108, class: "pf-boden" }));
  svg.appendChild(svgText(62, 104, `${num(u, 1)} V`, { class: "pf-blau-text", "text-anchor": "start" }));
  const rx = strom ? 190 : 150;
  svg.appendChild(svgEl("rect", { x: rx - 14, y: 110, width: 28, height: 70, rx: 4, class: "pf-bauteil" })); svg.appendChild(svgText(rx - 20, 150, "500 Ω", { class: "pf-violett-text", "text-anchor": "end" }));
  const gx = strom ? 115 : 212, gy = strom ? 50 : 145;
  svg.appendChild(svgEl("circle", { cx: gx, cy: gy, r: 19, class: "pf-geraet", "data-rolle": "messgeraet", "data-art": A.geraet })); svg.appendChild(svgText(gx, gy + 5, A.geraet, { class: "pf-text" }));
  svg.appendChild(svgText(20, 276, strom ? "Strommesser: in Reihe" : "Spannungsmesser: parallel", { class: "pf-klein dunkel", "text-anchor": "start" }));
  // rechts: Skala mit 30 Teilstrichen von −50° bis +50°
  const cx = 445, cy = 262, R = 176, ort = (k, r) => { const a = ((-50 + (100 * k) / 30) * Math.PI) / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  svg.appendChild(svgEl("rect", { x: 272, y: 22, width: 346, height: 262, rx: 12, class: "pf-geraet" }));
  svg.appendChild(svgText(cx, 46, `Messbereich ${B} ${A.einheit}`, { class: "pf-titel" }));
  for (let k = 0; k <= 30; k++) {
    const lang = k % 5 === 0, [x1, y1] = ort(k, R), [x2, y2] = ort(k, R - (lang ? 16 : 9));
    svg.appendChild(svgEl("line", { x1: F2(x1), y1: F2(y1), x2: F2(x2), y2: F2(y2), class: lang ? "pf-achse" : "pf-skala", "data-teil": String(k) }));
    if (lang) { const [x, y] = ort(k, R + 13); svg.appendChild(svgText(x, y + 4, num((k * B) / 30, 2), { class: "pf-text", "data-marke": String(k) })); }
  }
  const [zx, zy] = ort(Math.min(wert / teilung, 31.5), R - 4);      // am Anschlag steht der Zeiger kurz hinter dem letzten Strich
  svg.appendChild(svgEl("line", { x1: cx, y1: cy, x2: F2(zx), y2: F2(zy), class: "pf-zeiger", "data-rolle": "zeiger", "data-wert": String(wert) }));
  svg.appendChild(svgEl("circle", { cx, cy, r: 7, class: "pf-punkt grau" }));
  if (zu_gross) svg.appendChild(svgText(cx, 236, "Anschlag!", { class: "pf-rot-text" }));
  zeige("me-mount", svg);
  const passend = [3, 15, 30].find((b) => wert <= b), E = A.einheit, halb = teilung / 2;
  setzeHtml("me-bilanz", `Ein Teilstrich bedeutet ${B} ${E} : 30 = ${num(teilung, 2)} ${E}.<br>${zu_gross ? `<span class="wg">Der Wert liegt über ${B} ${E}: Ablesen lässt sich nichts.</span>`
    : `Abgelesen: ${num(teile, 1)} Teilstriche · ${num(teilung, 2)} ${E} = <span class="wb">${num(abgelesen, 2)} ${E}</span><br>Genau auf einen halben Teilstrich: ${A.zeichen} = (${num(abgelesen, 2)} ± ${num(halb, 2)}) ${E}${teile > 0 ? `; ± ${num(halb, 2)} ${E} sind ${num((100 * halb) / abgelesen, 1)} % des Werts` : ""}`}`);
  setzeText("me-text", zu_gross ? "Der Messbereich ist zu klein, und das Messgerät kann dabei kaputtgehen. Beginne deshalb immer mit dem größten."
    : teile === 0 ? "Ohne Spannung steht der Zeiger auf null. Steht er daneben, stellt man ihn vor der Messung ein."
      : B === passend ? "Guter Messbereich: Der Zeiger schlägt so weit aus, wie es geht. So wiegt der halbe Teilstrich am wenigsten."
        : `Der Zeiger schlägt nur wenig aus. Im Messbereich ${passend} ${E} liest du denselben Wert genauer ab.`);
}

// ================= 2. Vorsätze =================

const VORSATZ = { "-3": ["n", "Nano", "Milliardstel"], "-2": ["µ", "Mikro", "Millionstel"], "-1": ["m", "Milli", "Tausendstel"], 0: ["", "ohne Vorsatz", ""], 1: ["k", "Kilo", "Tausend"], 2: ["M", "Mega", "Million"], 3: ["G", "Giga", "Milliarde"] };
// Ziffern und die Zehnerpotenz der ersten Ziffer: 7 · 10⁻⁵ m
const GROESSE = {
  haar: { name: "Dicke eines Haars", ziffern: "7", e: -5, einheit: "m" },
  strom: { name: "Strom durch einen Heißleiter", ziffern: "25", e: -4, einheit: "A" },
  schall: { name: "Zeit, in der Schall 1 m weit läuft", ziffern: "29", e: -3, einheit: "s" },
  sender: { name: "Frequenz eines Radiosenders", ziffern: "985", e: 7, einheit: "Hz" },
  kraftwerk: { name: "Leistung eines großen Kraftwerks", ziffern: "14", e: 9, einheit: "W" },
};
// Die Ziffer an der Stelle 10^k; Nullen füllen auf bis zum Komma, sonst steht nichts da.
function ziffer(g, k, komma) {
  const i = g.e - k;
  if (i >= 0 && i < g.ziffern.length) return g.ziffern[i];
  return k <= Math.max(g.e, komma) && k >= Math.min(g.e - g.ziffern.length + 1, komma) ? "0" : "";
}
function zahlwort(g, komma) {                               // die Zahl als Zeichenkette, damit keine Nachkommastelle verloren geht
  let ganz = "", rest = "";
  for (let k = 12; k >= -12; k--) { const z = ziffer(g, k, komma); if (k >= komma) ganz += z; else rest += z; }
  return (ganz.length > 4 ? ganz.replace(/\B(?=(\d{3})+$)/g, ".") : ganz) + (rest ? `,${rest}` : "");
}
const hoch = (e) => `10<sup>${e < 0 ? `−${-e}` : e}</sup>`;
function renderVorsatz() {
  const g = GROESSE[wahl("vs-g")], p = reglerZahl("vs-p"), komma = 3 * p, [kurz, name, wort] = VORSATZ[p];
  setzeText("vs-p-anzeige", p === 0 ? "ohne Vorsatz" : `${name} (${kurz})`);
  const svg = flaeche(640, 190, `${g.name} mit verschiedenen Vorsätzen`), b = 30, X = (k) => 35 + (9 - k) * b;
  svg.appendChild(svgText(35, 24, g.name, { class: "pf-titel", "text-anchor": "start" }));
  for (let q = -3; q <= 3; q++) {
    svg.appendChild(svgText(X(3 * q) + b / 2, 52, q === 0 ? g.einheit : VORSATZ[q][0] + g.einheit, { class: q === p ? "pf-gruen-text" : "pf-klein", "data-rolle": "vorsatz", "data-an": q === p ? "1" : "0" }));
    svg.appendChild(svgText(X(3 * q) + b / 2, 126, `${3 * q < 0 ? "−" : ""}${Math.abs(3 * q)}`, { class: "pf-achsentext" }));
  }
  for (let k = 9; k >= -9; k--) {
    const z = ziffer(g, k, komma), echt = g.e - k >= 0 && g.e - k < g.ziffern.length;
    svg.appendChild(svgEl("rect", { x: X(k), y: 62, width: b - 2, height: 44, rx: 4, class: `pf-kasten${echt ? " orange" : ""}${k === komma ? " aktiv" : ""}`, "data-stelle": String(k), "data-ziffer": z }));
    if (z) svg.appendChild(svgText(X(k) + b / 2 - 1, 90, z, { class: echt ? "pf-text" : "pf-klein" }));
  }
  svg.appendChild(svgEl("circle", { cx: X(komma) + b - 1, cy: 101, r: 4.5, class: "pf-punkt rot", "data-rolle": "komma", "data-wert": String(komma) }));
  svg.appendChild(svgText(35, 146, "Stelle (Exponent der Zehnerpotenz)", { class: "pf-achsentext", "text-anchor": "start" }));
  svg.appendChild(svgText(320, 176, `${zahlwort(g, komma)} ${kurz}${g.einheit}`, { class: "pf-gruen-text", "data-rolle": "zahl", style: "font-size:17px" }));
  zeige("vs-mount", svg);
  const wert = (Number(g.ziffern) * 10 ** (g.e - g.ziffern.length + 1)) / 10 ** komma, m = g.ziffern[0] + (g.ziffern.length > 1 ? `,${g.ziffern.slice(1)}` : "");
  setzeHtml("vs-bilanz", `${zahlwort(g, 0)} ${g.einheit} = <span class="wa">${zahlwort(g, komma)} ${kurz}${g.einheit}</span><br>Mit Zehnerpotenz: <span class="wb">${m} · ${hoch(g.e)} ${g.einheit}</span><br>${p === 0 ? "Ohne Vorsatz steht das Komma hinter der Einerstelle." : `${name} heißt ${wort}: 1 ${kurz}${g.einheit} = ${hoch(komma)} ${g.einheit}`}`);
  setzeText("vs-text", wert >= 1000 ? "Viele Stellen vor dem Komma. Ein größerer Vorsatz macht die Zahl handlich."
    : wert < 1 ? "Das Komma steht vor der ersten Ziffer. Ein kleinerer Vorsatz macht die Zahl handlich."
      : "Gut zu lesen: Die Zahl liegt zwischen 1 und 1000. Die Ziffern sind immer am selben Platz geblieben, nur das Komma ist gewandert.");
}

// ================= 3. Messabweichungen =================

const T_WAHR = 2.01;                                        // s, Pendel mit 1,00 m und 10° Auslenkung
const UHR = { gut: 0, spaet: -0.2 };                        // s: Wer zu spät drückt, misst zu kurz
const STREUUNG = (() => { const r = zufall(41); return Array.from({ length: 30 }, () => (r() + r() + r() - 1.5) * 0.24); })();
function messreihe(n, s, art) {
  return STREUUNG.slice(0, n).map((e) => { const gesamt = runde(s * T_WAHR + UHR[art] + e, 2); return { gesamt, T: runde(gesamt / s, 3) }; });
}
function renderAbweichung() {
  const n = reglerZahl("ab-n"), s = Number(wahl("ab-s")), art = wahl("ab-a"), W = messreihe(n, s, art), A = auswertung(W.map((w) => w.T));
  setzeText("ab-n-anzeige", n === 1 ? "1 Messung" : `${n} Messungen`);
  const svg = flaeche(640, 326, "Messwerte der Schwingungsdauer als Punkte"), X = (t) => 50 + (t - 1.5) * 540, unten = 262;
  svg.appendChild(svgEl("line", { x1: 50, x2: 590, y1: unten, y2: unten, class: "pf-achse" }));
  for (let i = 0; i <= 10; i++) { const t = runde(1.5 + i / 10, 1); svg.appendChild(svgEl("line", { x1: F2(X(t)), x2: F2(X(t)), y1: unten, y2: unten + 6, class: "pf-achse", "data-wert-x": String(t) })); svg.appendChild(svgText(X(t), unten + 20, num(t, 1), { class: "pf-achsentext" })); }
  svg.appendChild(svgText(590, unten + 38, "Schwingungsdauer T in s", { class: "pf-achsentext", "text-anchor": "end" }));
  // wirklicher Wert: gestrichelt und rot, denn beim Messen kennt ihn niemand
  svg.appendChild(svgEl("line", { x1: F2(X(T_WAHR)), x2: F2(X(T_WAHR)), y1: 30, y2: unten, class: "pf-schwelle", "data-rolle": "wahr", "data-wert": String(T_WAHR) }));
  const links = A.mittel < T_WAHR;
  svg.appendChild(svgText(X(T_WAHR) + (links ? 6 : -6), 24, "wirklich: 2,01 s", { class: "pf-rot-text", "text-anchor": links ? "start" : "end" }));
  svg.appendChild(svgEl("line", { x1: F2(X(A.mittel)), x2: F2(X(A.mittel)), y1: 44, y2: unten, class: "pf-gerade", "data-rolle": "mittel", "data-wert": String(A.mittel) }));
  svg.appendChild(svgText(X(A.mittel) + (links ? -6 : 6), 40, "Mittelwert", { class: "pf-gruen-text", "text-anchor": links ? "end" : "start" }));
  const stapel = new Map();                                 // Punkte mit fast gleichem Wert stehen übereinander
  W.forEach((w, i) => {
    const q = Math.round(w.T / 0.022), k = stapel.get(q) || 0; stapel.set(q, k + 1);
    svg.appendChild(svgEl("circle", { cx: F2(X(w.T)), cy: unten - 9 - k * 12, r: 5, class: `pf-punkt ${i === n - 1 ? "blau" : "orange"}`, "data-rolle": "messwert", "data-wert": String(w.T), "data-nr": String(i + 1) }));
  });
  zeige("ab-mount", svg);
  const l = W[n - 1], st = s === 1 ? 2 : 3;
  setzeHtml("ab-bilanz", `Messung ${n}: ${s === 1 ? `T = ${fest(l.T, 2)} s` : `zehn Schwingungen in ${fest(l.gesamt, 2)} s, also T = ${fest(l.T, 3)} s`}<br>Mittelwert: <span style="text-decoration:overline">T</span> = ${fest(A.summe, st)} s : ${n} ${zeichen(A.mittel, 3)} <span class="wa">${fest(A.mittel, 3)} s</span><br>Kleinster Wert ${fest(A.kleinster, st)} s, größter ${fest(A.groesster, st)} s; größte Abweichung vom Mittelwert: u ${zeichen(A.u, 3)} ${fest(A.u, 3)} s`);
  setzeText("ab-text", art === "spaet" ? (s === 1 ? "Alle Werte liegen zu weit links, weil zu spät gestartet wurde. Mehr Messungen ändern daran nichts: Der Mittelwert bleibt falsch."
    : "Der Fehler beim Start ist noch da, verteilt sich aber auf zehn Schwingungen: Aus 0,2 s werden 0,02 s.")
    : s === 10 ? "Wer zehn Schwingungen auf einmal stoppt, macht den Fehler beim Drücken nur einmal. Die Streuung ist nur noch ein Zehntel so groß."
      : n < 3 ? "Aus so wenigen Werten siehst du noch nicht, wie stark sie streuen. Miss weiter."
        : "Die Werte streuen nach beiden Seiten. Zu große und zu kleine gleichen sich im Mittelwert zum Teil aus.");
}

// ================= 4. Hypothese prüfen =================

// Gemessen mit zehn Schwingungen je Wert, Messunsicherheit 0,02 s. Jede Reihe ändert nur eine Größe; die anderen bleiben bei 100 g, 1,00 m und 10°.
const REIHEN = {
  masse: { satz: "Eine schwerere Kugel schwingt schneller.", x: [50, 100, 150, 200, 250], T: [2.01, 2, 2.01, 2.02, 2.01], name: "Masse m in g", einheit: "g", xmax: 300, xs: 50, yfein: true },
  laenge: { satz: "Ein längeres Pendel schwingt langsamer.", x: [0.25, 0.5, 1, 1.5, 2], T: [1.01, 1.42, 2.01, 2.46, 2.84], name: "Länge l in m", einheit: "m", xmax: 2.5, xs: 0.5, yfein: false },
  winkel: { satz: "Es ist egal, wie weit man auslenkt.", x: [5, 15, 30, 45, 60], T: [2.01, 2.01, 2.04, 2.09, 2.15], name: "Auslenkung in °", einheit: "°", xmax: 70, xs: 10, yfein: true },
};
const UNSICHER = 0.02;
function renderHypothese() {
  const art = wahl("hy-h"), R = REIHEN[art], n = reglerZahl("hy-n"), x = R.x[n - 1], T = R.T.slice(0, n);
  setzeText("hy-n-anzeige", n === 1 ? "1 Messung" : `${n} Messungen`);
  const m = art === "masse" ? x : 100, l = art === "laenge" ? x : 1, w = art === "winkel" ? x : 10, a = (w * Math.PI) / 180;
  const svg = flaeche(640, 300, "Pendel und Diagramm der Messwerte"), px = 105, ax = 130, ay = 36, r = 4 * Math.cbrt(m / 12.5);
  // links: das Pendel im Maßstab, 1 m ist hier 105 Bildpunkte lang
  svg.appendChild(svgEl("line", { x1: 84, x2: 176, y1: ay, y2: ay, class: "pf-boden" }));
  svg.appendChild(svgEl("line", { x1: ax, x2: ax, y1: ay, y2: F2(ay + l * px), class: "pf-hilfe" }));
  for (const q of [-1, 1]) {
    const kx = ax + q * l * px * Math.sin(a), ky = ay + l * px * Math.cos(a), blass = q < 0;
    svg.appendChild(svgEl("line", { x1: ax, y1: ay, x2: F2(kx), y2: F2(ky), class: blass ? "pf-hilfe" : "pf-seil", ...(blass ? {} : { "data-rolle": "faden" }) }));
    svg.appendChild(svgEl("circle", { cx: F2(kx), cy: F2(ky), r: F2(r), class: `pf-kugel${blass ? " blass" : ""}`, ...(blass ? {} : { "data-rolle": "kugel" }) }));
  }
  svg.appendChild(svgText(130, 278, `${num(m)} g · ${num(l, 2)} m · ${num(w)}°`, { class: "pf-text" }));
  const D = diagramm(svg, { name: "reihe", x0: 320, y0: 40, b: 295, h: 200, xmin: 0, xmax: R.xmax, ymin: R.yfein ? 1.8 : 0, ymax: R.yfein ? 2.3 : 3, xSchritt: R.xs, ySchritt: R.yfein ? 0.1 : 0.5, xName: R.name, yName: R.yfein ? "T in s — die Achse beginnt bei 1,8 s" : "Schwingungsdauer T in s" });
  T.forEach((t, i) => {
    const X = D.X(R.x[i]), o = D.Y(t + UNSICHER), u = D.Y(t - UNSICHER);
    D.g.appendChild(svgEl("line", { x1: F2(X), x2: F2(X), y1: F2(o), y2: F2(u), class: "pf-spanne", "data-rolle": "spanne" }));
    if (R.yfein) for (const y of [o, u]) D.g.appendChild(svgEl("line", { x1: F2(X - 4), x2: F2(X + 4), y1: F2(y), y2: F2(y), class: "pf-spanne" }));
    punkt(D, R.x[i], t, `pf-punkt ${i === n - 1 ? "blau" : "orange"}`, { r: R.yfein ? 3.4 : 4.5, "data-rolle": "messpunkt" });
  });
  zeige("hy-mount", svg);
  const gross = Math.max(...T), klein = Math.min(...T), d = runde(gross - klein, 2), gleich = d <= 2 * UNSICHER + 1e-9;
  setzeHtml("hy-bilanz", `Hypothese: „${R.satz}“<br>${T.map((t, i) => `${num(R.x[i], 2)} ${R.einheit}: ${fest(t, 2)} s`.replace(" °", "°")).join(" · ")}<br>Größter minus kleinster Wert: <span class="wb">${fest(d, 2)} s</span>, jeder Messwert ist auf ± 0,02 s genau.${n > 1 ? ` Der Unterschied ist ${gleich ? "nicht größer als 0,04 s: Er kann Zufall sein" : "größer als 0,04 s: Er ist echt"}.` : ""}`);
  setzeText("hy-text", n < 3 ? "Zu früh für ein Urteil. Miss weiter."
    : art === "masse" ? `Widerlegt: Die Kugel ist schon ${x / 50}-mal so schwer wie am Anfang, und die Schwingungsdauer bleibt im Rahmen der Messunsicherheit gleich.`
      : art === "laenge" ? "Bestätigt, so weit gemessen wurde. Vergleiche 0,25 m und 1 m: viermal so lang, aber nur doppelt so lange Schwingungsdauer."
        : n === 3 ? "Bis 30° ist der Unterschied noch nicht sicher. Lenke weiter aus." : "Widerlegt für große Auslenkungen. Die Regel „egal, wie weit“ gilt nur für kleine, hier bis etwa 30°.");
}

// ================= 5. Ausgleichsgerade =================

const KENNLINIE = [[1, 21], [2, 38], [3, 62], [4, 54], [5, 101], [6, 119]];        // V, mA; der Wert bei 4 V ist ein Ablesefehler
const NACHGEMESSEN = KENNLINIE.map(([u, i]) => (u === 4 ? [4, 79] : [u, i]));
const abstaende = (P, m, b) => P.map(([u, i]) => runde(Math.abs(i - (m * u + b)), 6));
const gesamt = (l) => runde(l.reduce((a, b) => a + b, 0), 6);
function besteSumme(P) { let s = Infinity; for (let m = 10; m <= 30; m++) for (let b = -20; b <= 20; b += 2) s = Math.min(s, gesamt(abstaende(P, m, b))); return s; }
const BESTE = { erste: besteSumme(KENNLINIE), nach: besteSumme(NACHGEMESSEN) };
function renderDiagramm() {
  const m = reglerZahl("dg-m"), b = reglerZahl("dg-b"), reihe = wahl("dg-p"), P = reihe === "nach" ? NACHGEMESSEN : KENNLINIE, A = abstaende(P, m, b), S = gesamt(A), f = (u) => m * u + b;
  setzeText("dg-m-anzeige", `${m} mA je Volt`); setzeText("dg-b-anzeige", `${num(b)} mA`);
  const svg = flaeche(640, 380, "Messpunkte mit Ausgleichsgerade");
  const D = diagramm(svg, { name: "kennlinie", x0: 62, y0: 40, b: 540, h: 290, xmin: 0, xmax: 7, ymin: -20, ymax: 160, xSchritt: 1, ySchritt: 20, xName: "Spannung U in V (eingestellt)", yName: "Stromstärke I in mA (gemessen)" });
  D.g.appendChild(svgEl("line", { x1: F2(D.X(0)), x2: F2(D.X(7)), y1: F2(D.Y(0)), y2: F2(D.Y(0)), class: "pf-achse" }));
  // Steigungsdreieck von 0 V bis 5 V
  linienzug(D, [[0, f(0)], [5, f(0)], [5, f(5)]], { class: "pf-hilfe", "data-rolle": "dreieck" });
  const ende = Math.min(7, (160 - b) / m);                  // die Gerade endet am Rand des Diagramms
  D.g.appendChild(svgEl("line", { x1: F2(D.X(0)), y1: F2(D.Y(b)), x2: F2(D.X(ende)), y2: F2(D.Y(f(ende))), class: "pf-gerade", "data-rolle": "gerade" }));
  P.forEach(([u, i], k) => {
    if (A[k] > 1e-9) D.g.appendChild(svgEl("line", { x1: F2(D.X(u)), x2: F2(D.X(u)), y1: F2(D.Y(i)), y2: F2(D.Y(f(u))), class: "pf-abstand", "data-rolle": "abstand", "data-wert": String(A[k]) }));
    punkt(D, u, i, `pf-punkt ${u === 4 ? "blau" : "orange"}`, { "data-rolle": "messpunkt" });
  });
  svg.appendChild(svgText(D.X(5) + 8, D.Y(b + 2.5 * m) + 4, `${5 * m} mA`, { class: "pf-gruen-text pf-frei", "text-anchor": "start" })); svg.appendChild(svgText(D.X(2.5), D.Y(b) - 5, "5 V", { class: "pf-gruen-text pf-frei" }));
  zeige("dg-mount", svg);
  const ueber = P.filter(([u, i]) => i > f(u) + 1e-9).length, unter = P.filter(([u, i]) => i < f(u) - 1e-9).length;
  setzeHtml("dg-bilanz", `Steigung: ${bruch(`${5 * m} mA`, "5 V")} = <span class="wa">${m} mA/V</span>, bei 0 V liegt die Gerade bei ${num(b)} mA<br>Abstände der Punkte (rot): ${A.map((a) => num(a, 0)).join(" + ")} = <span class="wg">${num(S, 0)} mA</span><br>${ueber} Punkte liegen über der Geraden, ${unter} darunter${6 - ueber - unter ? `, ${6 - ueber - unter} genau darauf` : ""}.${b === 0 ? `<br>Die Gerade geht durch den Ursprung: R = 1 V : ${num(m / 1000, 3)} A ${gl(1000 / m, 1)} Ω` : ""}`);
  const B = BESTE[reihe];
  setzeText("dg-text", S <= B + 4 ? (reihe === "nach" ? "So liegt die Gerade gut: Alle Punkte sind nah daran, und sie geht fast durch den Ursprung. Ohne Spannung fließt ja auch kein Strom."
    : "Fünf Punkte passen gut, der bei 4 V liegt weit daneben. Er ist ein Ausreißer: nicht weglassen, sondern nachmessen.")
    : ueber >= 5 ? "Fast alle Punkte liegen über der Geraden. Schiebe sie höher oder mach sie steiler." : unter >= 5 ? "Fast alle Punkte liegen unter der Geraden. Schiebe sie tiefer oder mach sie flacher."
      : "Die Abstände sind noch groß. Ändere Steigung und Anfangswert, bis die Summe der Abstände möglichst klein ist.");
}

// ================= 6. Proportionalitäten =================

const DATEN = {
  rad: { satz: "Ein Radfahrer fährt gleichmäßig.", x: [2, 4, 6, 8, 10], y: [10.1, 19.8, 30.3, 39.9, 50.2], xn: "t", yn: "s", xe: "s", ye: "m", st: 1, ymax: 60, ys: 10, achse: [[12, 2], [0.6, 0.1], [120, 20]] },
  gas: { satz: "Luft in einer Spritze wird zusammengedrückt.", x: [4, 5, 8, 10, 20], y: [2.51, 1.99, 1.26, 1, 0.5], xn: "V", yn: "p", xe: "ml", ye: "bar", st: 2, ymax: 3, ys: 0.5, achse: [[24, 4], [0.3, 0.05], [480, 80]] },
  fall: { satz: "Ein Stein fällt, gemessen mit Lichtschranken.", x: [0.2, 0.3, 0.4, 0.5, 0.6], y: [0.2, 0.44, 0.78, 1.23, 1.77], xn: "t", yn: "s", xe: "s", ye: "m", st: 2, ymax: 2, ys: 0.5, achse: [[0.7, 0.1], [6, 1], [0.42, 0.06]] },
  pendel: { satz: "Ein Pendel wird verlängert.", x: [0.25, 0.5, 1, 1.5, 2], y: [1.01, 1.42, 2.01, 2.46, 2.84], xn: "l", yn: "T", xe: "m", ye: "s", st: 2, ymax: 3, ys: 0.5, achse: [[2.5, 0.5], [5, 1], [5, 1]] },
};
const RECHT = [(x) => x, (x) => 1 / x, (x) => x * x];        // was nach rechts aufgetragen wird
const FAKTOR = [(x, y) => y / x, (x, y) => y * x, (x, y) => y / (x * x)];
const konstant = (l) => Math.max(...l) / Math.min(...l) <= 1.06;
function renderProportional() {
  const d = wahl("pr-d"), q = Number(wahl("pr-x")), Q = DATEN[d], f = RECHT[q], [xmax, xs] = Q.achse[q], zeilen = FAKTOR.map((g) => Q.x.map((x, i) => g(x, Q.y[i])));
  const svg = flaeche(640, 340, `Messwerte aufgetragen gegen ${["x", "1 : x", "x²"][q]}`);
  const nach = [Q.xn, `1 : ${Q.xn}`, `${Q.xn}²`], einheit = [Q.xe, `1/${Q.xe}`, `${Q.xe}²`];
  const D = diagramm(svg, { name: "werte", x0: 62, y0: 40, b: 540, h: 250, xmin: 0, xmax, ymax: Q.ymax, xSchritt: xs, ySchritt: Q.ys, xName: `${nach[q]} in ${einheit[q]}`, yName: `${Q.yn} in ${Q.ye}` });
  const passt = konstant(zeilen[q]), k = zeilen[q].reduce((a, b) => a + b, 0) / 5;
  if (passt) { const e = Math.min(xmax, Q.ymax / k); D.g.appendChild(svgEl("line", { x1: F2(D.X(0)), y1: F2(D.Y(0)), x2: F2(D.X(e)), y2: F2(D.Y(k * e)), class: "pf-gerade", "data-rolle": "gerade" })); }
  else linienzug(D, Q.x.map((x, i) => [f(x), Q.y[i]]).sort((a, b) => a[0] - b[0]), { class: "pf-kurve blass", "data-rolle": "verbindung" });
  Q.x.forEach((x, i) => punkt(D, f(x), Q.y[i], "pf-punkt orange", { "data-rolle": "messpunkt" }));
  zeige("pr-mount", svg);
  const kopf = [`${Q.yn} : ${Q.xn}`, `${Q.yn} · ${Q.xn}`, `${Q.yn} : ${Q.xn}²`], werte = (l) => l.map((v) => num(v, v < 0.1 ? 3 : 2));
  setzeHtml("pr-bilanz", `<table class="pf-tabelle"><tr><th>${Q.xn} in ${Q.xe}</th>${Q.x.map((x) => `<td>${num(x, 2)}</td>`).join("")}</tr><tr><th>${Q.yn} in ${Q.ye}</th>${Q.y.map((y) => `<td>${fest(y, Q.st)}</td>`).join("")}</tr>${zeilen.map((l, i) => `<tr><th>${kopf[i]}</th>${werte(l).map((v) => `<td${konstant(l) ? ' class="wa"' : ""}>${v}</td>`).join("")}</tr>`).join("")}</table>${zeilen.some(konstant) ? `Fast gleich bleibt nur ${kopf[zeilen.findIndex(konstant)]}.` : "Keine der drei Zeilen bleibt gleich."}`);
  const welche = zeilen.findIndex(konstant);
  setzeText("pr-text", passt ? `Die Punkte liegen auf einer Geraden durch den Ursprung. Also ist ${Q.yn} proportional zu ${nach[q]}.`
    : welche < 0 ? "Hier hilft keine der drei Auftragungen. Umgekehrt klappt es: T² : l ist für alle fünf Längen etwa 4,0 s²/m."
      : `Keine Gerade durch den Ursprung. Sieh in der Tabelle nach, welche Zeile gleich bleibt, und trage danach auf.`);
}

// ================= 7. Messen mit dem Computer =================

const RATEN = [20, 50, 100, 200, 500, 1000, 2000], STOSS = { von: 24, dauer: 10, spitze: 200 };      // je Sekunde; ms, ms, N
const stoss = (t) => (t > STOSS.von && t < STOSS.von + STOSS.dauer ? STOSS.spitze * Math.sin((Math.PI * (t - STOSS.von)) / STOSS.dauer) : 0);
function renderComputer() {
  const rate = RATEN[reglerZahl("co-r")], start = reglerZahl("co-v"), dt = 1000 / rate;
  setzeText("co-r-anzeige", `${num(rate)} je Sekunde`); setzeText("co-v-anzeige", `${start} ms`);
  // Das Messgerät läuft schon, bevor der Ball auftrifft: Verschoben wird nur, wann innerhalb eines Abstands gemessen wird.
  const erster = runde(start % dt, 3), M = []; for (let i = 0; erster + i * dt <= 60 + 1e-9; i++) { const t = runde(erster + i * dt, 3); M.push([t, Math.round(stoss(t))]); }
  const svg = flaeche(640, 320, "Kraft beim Aufprall eines Balls und die Messwerte des Computers");
  const D = diagramm(svg, { name: "stoss", x0: 62, y0: 40, b: 550, h: 220, xmin: 0, xmax: 60, ymax: 250, xSchritt: 10, ySchritt: 50, xName: "Zeit t in ms", yName: "Kraft F in N" });
  linienzug(D, kurvePunkte(stoss, 0, 60, 600), { class: "pf-kurve blass", "data-rolle": "wirklich" });
  linienzug(D, M, { class: "pf-kurve", "data-rolle": "gemessen" });
  M.forEach(([t, F]) => punkt(D, t, F, "pf-punkt orange", { r: rate > 500 ? 2.2 : 4.5, "data-rolle": "messwert" }));
  zeige("co-mount", svg);
  const im = M.filter(([t]) => t > STOSS.von && t < STOSS.von + STOSS.dauer).length, max = Math.max(...M.map((m) => m[1]));
  setzeHtml("co-bilanz", `Abstand zweier Messwerte: 1 s : ${num(rate)} = ${num(dt, 1)} ms<br>Messwerte während des Stoßes (10 ms): <span class="wb">${im}</span><br>Größter Messwert: <span class="wc">${max} N</span>, wirklich sind es 200 N.<br>Datenmenge in 3 s: 3 · ${num(rate)} = ${num(3 * rate)} Messwerte`);
  setzeText("co-text", im === 0 ? "Der ganze Stoß fällt zwischen zwei Messungen. Der Computer hat nichts bemerkt."
    : max < 190 || im < 4 ? "Der Computer hat den Stoß bemerkt, aber die wenigen Werte zeigen seine Form nicht. Verschiebe die Messpunkte: Wie groß die Kraft erscheint, ist Zufall."
      : rate <= 1000 ? "Jetzt ist der Stoß gut zu erkennen, egal wie die Messpunkte liegen." : "Genauer wird es kaum noch, nur die Datenmenge wächst.");
}

// ================= 8. Protokoll =================

export const TEILE = ["Frage und Hypothese", "Material und Aufbau", "Durchführung", "Messwerte", "Auswertung", "Fehlerbetrachtung", "Ergebnis"];
// Keine zwei Teile, die im Protokoll aufeinanderfolgen, stehen hier nebeneinander — sonst verriete die Liste die Reihenfolge.
const SAETZE = [
  ["Mittelwerte: 2,01 s, 2,00 s und 2,02 s. Die Unterschiede sind nicht größer als 0,02 s.", 4, "Er rechnet mit den Messwerten und vergleicht sie."],
  ["Faden 1,00 m, Stoppuhr, Kugeln mit 50 g, 100 g und 200 g", 1, "Er zählt auf, was gebraucht wird."],
  ["Die Masse hat keinen messbaren Einfluss. Die Vermutung ist widerlegt.", 6, "Er beantwortet die Frage vom Anfang."],
  ["Wir vermuten: Eine schwerere Kugel schwingt schneller.", 0, "Er steht vor dem Versuch fest."],
  ["100 g: 20,0 s; 20,1 s; 19,9 s; 20,1 s; 19,9 s", 3, "Er gibt nur wieder, was die Uhr zeigt."],
  ["Beim Stoppen von Hand weichen wir bis zu 0,2 s ab.", 5, "Er sagt, wie genau die Messung ist und woran das liegt."],
  ["Wir lenken 10° aus und stoppen je Kugel fünfmal zehn Schwingungen.", 2, "Er sagt, was getan wird, sodass es jemand nachmachen kann."],
  ["Hängt die Schwingungsdauer von der Masse ab?", 0, "Damit fängt alles an."],
];
function renderProtokoll() {
  const W = SAETZE.map((_, i) => Number(wahl(`pk-${i + 1}`))), svg = flaeche(640, 30 + 7 * 48, "Protokoll mit sieben Teilen");
  svg.appendChild(svgText(16, 20, "Protokoll: das Fadenpendel", { class: "pf-titel", "text-anchor": "start" }));
  TEILE.forEach((t, i) => {
    const y = 30 + i * 48, hier = W.flatMap((w, k) => (w === i + 1 ? [k] : []));
    svg.appendChild(svgEl("rect", { x: 10, y, width: 620, height: 44, class: "pf-feld" })); svg.appendChild(svgText(18, y + 26, t, { class: "pf-text", "text-anchor": "start" }));
    hier.slice(0, 3).forEach((k, j) => svg.appendChild(svgText(160, y + (hier.length === 1 ? 26 : hier.length === 2 ? 18 + j * 16 : 13 + j * 13), `${SAETZE[k][0]}${j === 2 && hier.length > 3 ? " …" : ""}`, { class: SAETZE[k][1] === i ? "pf-gruen-text" : "pf-rot-text", "text-anchor": "start", "data-rolle": "satz", "data-nr": String(k + 1), "data-teil": String(i + 1), style: "font-size:10.5px" })));
  });
  zeige("pk-mount", svg);
  const da = W.filter((w) => w > 0).length, gut = W.filter((w, i) => w === SAETZE[i][1] + 1).length, falsch = W.findIndex((w, i) => w > 0 && w !== SAETZE[i][1] + 1);
  setzeHtml("pk-bilanz", `Zugeordnet: ${da} von 8 Sätzen, davon richtig: <span class="wa">${gut}</span>${da - gut ? `, falsch: <span class="wg">${da - gut}</span>` : ""}`);
  setzeText("pk-text", gut === 8 ? "Alles am richtigen Platz. Wer dieses Protokoll liest, kann den Versuch genau so wiederholen."
    : falsch >= 0 ? `Satz ${falsch + 1} gehört woanders hin. ${SAETZE[falsch][2]}` : da === 0 ? "Wähle zu jedem Satz den Teil des Protokolls, in den er gehört." : "Bis jetzt stimmt alles. Ordne die übrigen Sätze zu.");
}

// ================= Kontrollfragen =================

mountQuizze({
  "quiz-messen": {
    q: "An einem Widerstand liegen etwa 8 V. Welcher Messbereich ist am besten: 3 V, 15 V oder 30 V?",
    options: ["3 V, denn dort ist ein Teilstrich am kleinsten", "30 V, denn dort passt jeder Wert", "15 V: groß genug, und der Zeiger schlägt weit aus", "Das ist gleich, der Wert bleibt ja 8 V."],
    correct: 2,
    explain: "Im Bereich 3 V ginge der Zeiger an den Anschlag. Im Bereich 30 V bedeutet ein halber Teilstrich 0,5 V, im Bereich 15 V nur 0,25 V. Der kleinste Bereich, in den der Wert noch passt, ist am genauesten.",
  },
  "quiz-vorsaetze": {
    q: "Wie schreibt man 0,0000042 A mit einem passenden Vorsatz?",
    options: ["4,2 µA", "4,2 mA", "42 µA", "4,2 nA"],
    correct: 0,
    explain: "0,0000042 A = 4,2 · 10⁻⁶ A, und Mikro heißt 10⁻⁶. Zum Prüfen das Komma um sechs Stellen nach rechts schieben: Aus 0,0000042 wird 4,2.",
  },
  "quiz-abweichung": {
    q: "Ein Maßband ist gedehnt und zeigt alle Längen zu klein an. Was hilft?",
    options: ["oft messen und den Mittelwert bilden", "nur den größten Messwert nehmen", "sorgfältiger ablesen", "mit einem zweiten Maßband vergleichen"],
    correct: 3,
    explain: "Das ist eine systematische Abweichung: Jeder Messwert ist zu klein, also auch der Mittelwert. Man findet sie nur durch den Vergleich mit einem anderen Messgerät oder einem bekannten Wert.",
  },
  "quiz-hypothese": {
    q: "Hundert Messungen passen zu einer Hypothese. Was weiß man dann?",
    options: ["Sie ist bewiesen und gilt für immer.", "Sie hat sich bewährt, eine einzige sichere Gegenmessung könnte sie aber widerlegen.", "Nichts, denn Messungen sind ungenau.", "Sie gilt auch für alle Werte, die nicht gemessen wurden."],
    correct: 1,
    explain: "Beim Pendel passten die kleinen Auslenkungen zur Regel „egal, wie weit“, erst die großen widersprachen ihr. Messungen können eine Hypothese stützen, aber nie für alle Fälle beweisen.",
  },
  "quiz-diagramm": {
    q: "Ein Messpunkt liegt weit neben der Ausgleichsgeraden. Was tust du?",
    options: ["Ich messe ihn noch einmal und schreibe beides ins Protokoll.", "Ich lasse ihn weg, er stört nur.", "Ich verbinde die Punkte einfach im Zickzack.", "Ich lege die Gerade genau durch diesen Punkt."],
    correct: 0,
    explain: "Ein Ausreißer kann ein Ablesefehler sein oder etwas Neues zeigen. Das weiß man erst nach einer zweiten Messung. Messwerte heimlich wegzulassen ist Betrug.",
  },
  "quiz-proportional": {
    q: "Verdoppelt man die Geschwindigkeit, wird der Bremsweg viermal so lang. Was ist konstant?",
    options: ["Bremsweg geteilt durch Geschwindigkeit", "Bremsweg mal Geschwindigkeit", "Bremsweg geteilt durch das Quadrat der Geschwindigkeit", "Bremsweg minus Geschwindigkeit"],
    correct: 2,
    explain: "Doppelt so schnell, viermal so weit: 4 = 2². Der Bremsweg wächst wie das Quadrat der Geschwindigkeit, also bleibt der Bremsweg geteilt durch v² gleich. „Je mehr, desto mehr“ allein heißt noch nicht proportional.",
  },
  "quiz-computer": {
    q: "Ein Topf Wasser kühlt eine Stunde lang ab. Wie oft sollte der Computer die Temperatur messen?",
    options: ["1000-mal je Sekunde, dann ist es am genauesten", "genau zweimal, am Anfang und am Ende", "einmal in der Stunde", "etwa einmal je Minute"],
    correct: 3,
    explain: "In einer Minute ändert sich die Temperatur nur wenig, 60 Werte zeigen die Kurve gut. 1000 Werte je Sekunde gäben 3,6 Millionen Zahlen, ohne dass man mehr erkennt.",
  },
  "quiz-protokoll": {
    q: "Welcher Satz gehört zu den Messwerten, nicht zur Auswertung?",
    options: ["Nach 5 min zeigt das Thermometer 62 °C.", "Der Deckel hält den Tee länger warm.", "Die Abkühlung ist am Anfang am schnellsten.", "Der Tee verliert Energie an die Luft."],
    correct: 0,
    explain: "Ein Messwert ist nur das, was das Gerät anzeigt. Alles andere vergleicht oder erklärt schon. Wer beides trennt, kann seine Erklärung später ändern, ohne die Messwerte anzutasten.",
  },
});

// ================= Verdrahtung =================

const an = (ids, zeichne) => { for (const id of ids) for (const art of ["input", "change"]) document.getElementById(id).addEventListener(art, zeichne); zeichne(); };
an(["me-g", "me-b", "me-u"], renderMessen);
an(["vs-g", "vs-p"], renderVorsatz);
an(["ab-n", "ab-s", "ab-a"], renderAbweichung);
an(["hy-h", "hy-n"], renderHypothese);
an(["dg-m", "dg-b", "dg-p"], renderDiagramm);
an(["pr-d", "pr-x"], renderProportional);
an(["co-r", "co-v"], renderComputer);
an(SAETZE.map((_, i) => `pk-${i + 1}`), renderProtokoll);
mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN);
