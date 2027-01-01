// Die acht Übungsaufgaben zu „Bildentstehung durch Linsen“ — zwei je Stufe:
//   einfach   — Bildhöhe in der Lochkamera (1); Vergrößerung oder Brennweite einer Lupe (6)
//   mittel    — Bildweite und Bildgröße aus einem Strahlengang ablesen (3); Bild auf der Netzhaut (4)
//   schwierig — Lichtfleck vor und hinter dem Brennpunkt (2); Stärke von Brillengläsern in Dioptrien (5)
//   komplex   — Turm mit der Lochkamera vermessen (1); Beamer: Bildgröße und Abstand der Wand (3)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER gefilterten Listen.

import { svgEl, svgText, flaeche, num, pick, glatt, spaeter } from "./seite.js?v=1";
import { runde, strahl, linse, hinweisAus, sauber, feld } from "./gemeinsam.js?v=1";

// ---------- E1: Lochkamera ----------

const MOTIVE = [["Ein Baum", "ist", [4, 5, 6, 8, 9, 10]], ["Ein Haus", "ist", [6, 8, 9, 10, 12]], ["Eine Laterne", "ist", [4, 5, 6]], ["Ein Kirchturm", "ist", [24, 30, 36, 40]]];
const e1 = ({ G, g, b }) => [(G * b) / g, [[(G * g) / b, "Andersherum: Die Mattscheibe ist viel näher am Loch als das Motiv. Das Bild wird klein."], [G, "So viele Meter ist das Motiv hoch. Das Bild auf der Mattscheibe ist viel kleiner."], [(100 * G * b) / g, "Hier ist ein Umrechnen zu viel: Meter durch Meter kürzen sich, übrig bleiben die Zentimeter der Kamera."], [b, "So tief ist die Kamera. Das Bild hängt auch von Höhe und Abstand des Motivs ab."]]];
const E1_KANDIDATEN = spaeter(() => sauber(MOTIVE.flatMap(([was, ist, hoehen]) => hoehen.flatMap((G) => [10, 12, 15, 20, 24, 30, 40, 50, 60].flatMap((g) => [10, 15, 20, 25, 30].map((b) => ({ was, ist, G, g, b }))))).filter(({ G, g, b }) => g >= G && glatt((G * b) / g, 1) && (G * b) / g >= 1), (k) => [[...e1(k), 0.4]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wie groß wird das Bild?",
  abschnitt: "sec-lochkamera",
  generate() {
    const k = pick(E1_KANDIDATEN()), { was, ist, G, g, b } = k, [soll, fehler] = e1(k);
    return {
      promptHtml: `${was} ${ist} ${G} m hoch und steht ${g} m vor einer Lochkamera. Die Kamera ist ${b} cm tief, so weit ist es vom Loch bis zur Mattscheibe. Wie viele Zentimeter hoch ist das Bild?`,
      correct: soll, tolerance: 0.05, hinweis: hinweisAus(fehler, 0.05),
      tipps: ["Der Strahl durch das Loch läuft geradeaus. Bildhöhe und Höhe stehen im selben Verhältnis wie die Abstände vom Loch.", `Je 1 m Abstand gehören zu ${num(G / g, 3)} m Höhe. Wie viel gehört dann zu ${b} cm?`],
      musterloesungHtml: `Bildhöhe = Kameratiefe · Höhe : Abstand<br>${b} cm · ${G} : ${g} = <strong>${num(soll, 1)} cm</strong>`,
    };
  },
};

// ---------- E2: Lupe ----------

const e2 = ({ art, f }) => (art === "V" ? [25 / f, [[f / 25, "Andersherum: 25 cm durch die Brennweite."], [25 * f, "Teilen, nicht malnehmen: Je kürzer die Brennweite, desto stärker die Lupe."], [25 - f, "Teilen, nicht abziehen: Wie oft passt die Brennweite in 25 cm?"]]] : [25 / f, [[f / 25, "Andersherum: 25 cm durch die Vergrößerung."], [25 * f, "Eine starke Lupe hat eine kurze Brennweite: teilen, nicht malnehmen."], [25 - f, "Teilen, nicht abziehen."]]]);
const LUPEN = { V: [["Petra liest mit einer Lupe", ""], ["Michael sieht sich Briefmarken mit einer Lupe an", ""], ["Im Biologieunterricht gibt es eine Lupe", ""]], f: [["Auf einer Lupe steht", ""], ["Ein Uhrmacher trägt eine Lupe mit der Aufschrift", ""]] };
const E2_KANDIDATEN = spaeter(() => sauber([...[1, 1.25, 2, 2.5, 4, 5, 6.25, 10, 12.5].map((f) => ({ art: "V", f })), ...[2, 2.5, 4, 5, 8, 10, 20].map((f) => ({ art: "f", f }))], (k) => [[...e2(k), 0.1]]).flatMap((k) => LUPEN[k.art].map(([satz]) => ({ ...k, satz }))));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wie stark ist die Lupe?",
  abschnitt: "sec-lupe",
  generate() {
    const k = pick(E2_KANDIDATEN()), { art, f, satz } = k, [soll, fehler] = e2(k);
    return {
      promptHtml: art === "V" ? `${satz}. Ihre Brennweite ist ${num(f)} cm. Wievielfach vergrößert sie gegenüber dem bloßen Auge in 25 cm Entfernung?` : `${satz} „${num(f)}×“, sie vergrößert also ${num(f)}-fach gegenüber dem bloßen Auge in 25 cm Entfernung. Wie viele Zentimeter beträgt ihre Brennweite?`,
      correct: soll, tolerance: 0.01, hinweis: hinweisAus(fehler, 0.01),
      tipps: ["Vergrößerung = 25 cm : Brennweite"],
      musterloesungHtml: art === "V" ? `25 cm : ${num(f)} cm = <strong>${num(soll)}</strong>, also ${num(soll)}-fach` : `25 cm : ${num(f)} = <strong>${num(soll)} cm</strong><br>Probe: 25 cm : ${num(soll)} cm = ${num(f)}`,
    };
  },
};

// ---------- M1: Strahlengang lesen ----------

// f, g und b in cm, alle auf dem Gitter: 1 Kästchen = 1 cm.
const GAENGE = [[4, 12, 6], [4, 6, 12], [6, 12, 12], [6, 15, 10], [6, 10, 15], [6, 18, 9], [6, 9, 18], [3, 12, 4], [5, 10, 10], [4, 8, 8], [4, 20, 5], [5, 20, 20 / 3]].filter(([, , b]) => glatt(b));
function gangbild({ f, g, b, G }) {
  const px = 15, x = 20 * px + 10, my = 92, B = (G * b) / g, svg = flaeche(600, 210, "Strahlengang an einer Sammellinse");
  for (let c = -20; c <= 19; c++) svg.appendChild(svgEl("line", { x1: x + c * px, x2: x + c * px, y1: my - 5 * px, y2: my + 7 * px, class: "op-gitter" }));
  for (let c = -7; c <= 5; c++) svg.appendChild(svgEl("line", { x1: x - 20 * px, x2: x + 19 * px, y1: my - c * px, y2: my - c * px, class: "op-gitter" }));
  svg.appendChild(svgEl("line", { x1: x - 20 * px, x2: x + 19 * px, y1: my, y2: my, class: "op-achse" }));
  linse(svg, x, my, 80, 6);
  const S = [x - g * px, my - G * px], T = [x + b * px, my + B * px];
  strahl(svg, [S, [x, my - G * px], T], "", { "data-rolle": "parallel" }); strahl(svg, [S, [x, my], T], "blau", { "data-rolle": "mittelpunkt" });
  svg.appendChild(svgEl("line", { x1: S[0], x2: S[0], y1: my, y2: S[1], class: "op-pfeil blau", "data-rolle": "gegenstand" }));
  svg.appendChild(svgEl("circle", { cx: x + f * px, cy: my, r: 4, class: "op-punkt rot", "data-rolle": "brennpunkt" }));
  svg.appendChild(svgText(S[0], S[1] - 8, "Gegenstand", { class: "op-blau-text op-frei" })); svg.appendChild(svgText(x + f * px, my + 16, "F", { class: "op-rot-text op-frei" }));
  return svg.outerHTML;
}
const m1b = ({ g, b, f }) => [b, [[g === b ? NaN : g, "Das ist der Abstand des Gegenstands von der Linse. Gefragt ist der Abstand des Bildes."], [f, "Das ist der Abstand des Brennpunkts F. Das Bild liegt dort, wo sich die beiden Strahlen treffen."], [g + b, "Gemessen wird von der Linse aus, nicht vom Gegenstand."]]];
const m1B = ({ g, b, G }) => [(G * b) / g, [[g === b ? NaN : G, "So groß ist der Gegenstand. Zähle die Kästchen von der Achse bis zum Treffpunkt der Strahlen."], [G + (G * b) / g, "Zähle nur von der Achse bis zum Bildpunkt, nicht vom Gegenstand aus."]]];
const M1_KANDIDATEN = spaeter(() => sauber(GAENGE.flatMap(([f, g, b]) => [2, 3, 4].map((G) => ({ f, g, b, G }))).filter(({ g, b, G }) => glatt((2 * G * b) / g) && (G * b) / g <= 6 && (G * b) / g >= 1), (k) => [[...m1b(k), 0.6], [...m1B(k), 0.6]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Einen Strahlengang lesen",
  abschnitt: "sec-bilder",
  generate() {
    const k = pick(M1_KANDIDATEN()), { b, G, g } = k, B = (G * b) / g;
    return {
      promptHtml: `Von der Spitze des Gegenstands sind zwei Strahlen gezeichnet. Ein Kästchen ist 1 cm breit und hoch. Lies ab: Wie weit ist das Bild von der Linse entfernt (Bildweite), und wie groß ist es?<div class="th-wrap">${gangbild(k)}</div>`,
      felder: [feld("Bildweite", "cm", m1b(k), 0.3), feld("Bildgröße", "cm", m1B(k), 0.3)],
      tipps: ["Das Bild der Spitze liegt dort, wo sich die beiden Strahlen hinter der Linse treffen.", "Bildweite: Kästchen von der Linse bis dorthin. Bildgröße: Kästchen von der Achse bis dorthin."],
      musterloesungHtml: `Die Strahlen treffen sich ${num(b)} Kästchen hinter der Linse und ${num(B)} Kästchen unter der Achse.<br>Bildweite <strong>${num(b)} cm</strong>, Bildgröße <strong>${num(B)} cm</strong><br>Probe: Bildweite : Gegenstandsweite = ${num(b)} : ${g} und Bildgröße : Gegenstandsgröße = ${num(B)} : ${G} sind gleich.`,
    };
  },
};

// ---------- M2: Bild auf der Netzhaut ----------

const DINGE = [["Ein Hund", 0.6, [3, 5.1, 6, 10.2, 12]], ["Ein Kind", 1.2, [4, 5.1, 6.8, 8, 10.2, 12, 15, 20]], ["Ein Erwachsener", 1.8, [5.1, 6, 9, 10.2, 12, 15, 18, 20, 30]], ["Ein Bus", 3, [10, 12, 15, 17, 20, 25, 30, 34, 50]], ["Ein Baum", 8, [20, 25, 32, 34, 40, 50, 68, 80]], ["Ein Haus", 10, [20, 25, 34, 40, 50, 68, 85, 100]]];
const m2 = ({ G, d }) => [(17 * G) / d, [[(17 * d) / G, "Andersherum: Je weiter weg, desto kleiner das Bild."], [(1.7 * G) / d, "17 mm sind schon Millimeter. Rechne sie nicht in Zentimeter um."], [(17000 * G) / d, "Meter durch Meter kürzt sich. Übrig bleiben die Millimeter des Auges."], [17, "So weit ist es von der Linse zur Netzhaut. Das Bild hängt auch von Größe und Entfernung ab."]]];
const M2_KANDIDATEN = spaeter(() => sauber(DINGE.flatMap(([was, G, weiten]) => weiten.map((d) => ({ was, G, d }))).filter(({ G, d }) => glatt((17 * G) / d, 2)), (k) => [[...m2(k), 0.05]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Das Bild im Auge",
  abschnitt: "sec-auge",
  generate() {
    const k = pick(M2_KANDIDATEN()), { was, G, d } = k, [soll, fehler] = m2(k);
    return {
      promptHtml: `${was} ist ${num(G)} m hoch und ${num(d)} m von dir entfernt. Im Augenmodell sind es von der Linse bis zur Netzhaut 17 mm. Wie viele Millimeter hoch ist das Bild auf deiner Netzhaut?`,
      correct: soll, tolerance: 0.006, hinweis: hinweisAus(fehler, 0.006),
      tipps: ["Der Strahl durch die Mitte der Augenlinse läuft geradeaus, wie in der Lochkamera.", `Die Höhe ist ${num(G)} : ${num(d)} vom Abstand. Dasselbe Verhältnis gilt im Auge.`],
      musterloesungHtml: `17 mm · ${num(G)} : ${num(d)} = <strong>${num(soll, 2)} mm</strong>`,
    };
  },
};

// ---------- S1: Lichtfleck ----------

const s1A = ({ D, f, a }) => [(D * (f - a)) / f, [[(D * a) / f, "Zähle den Abstand vom Brennpunkt aus, nicht von der Linse aus."], [D, "So breit ist das Bündel an der Linse. Danach läuft es zusammen."]]];
const s1B = ({ D, f, c }) => [(D * (c - f)) / f, [[(D * c) / f, "Zähle den Abstand vom Brennpunkt aus, nicht von der Linse aus."], [D, "So breit ist das Bündel wieder in der doppelten Brennweite."], [0, "Ein Punkt ist es nur genau im Brennpunkt. Dahinter laufen die Strahlen wieder auseinander."]]];
const S1_KANDIDATEN = spaeter(() => sauber([10, 12, 15, 20, 25].flatMap((f) => [3, 4, 5, 6].flatMap((D) => [0.2, 0.4, 0.5, 0.6, 0.8].flatMap((p) => [1.2, 1.4, 1.5, 1.6, 1.8, 2.5, 3].map((q) => ({ f, D, a: f * p, c: f * q }))))).filter(({ f, D, a, c }) => glatt(a) && glatt(c) && glatt((D * (f - a)) / f, 1) && glatt((D * (c - f)) / f, 1)), (k) => [[...s1A(k), 0.2], [...s1B(k), 0.2]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Vor und hinter dem Brennpunkt",
  abschnitt: "sec-sammellinse",
  generate() {
    const k = pick(S1_KANDIDATEN()), { f, D, a, c } = k, A = s1A(k)[0], B = s1B(k)[0];
    return {
      promptHtml: `Ein ${D} cm breites Bündel aus parallelem Licht trifft auf eine Sammellinse mit der Brennweite ${f} cm. Wie breit ist der Lichtfleck ${num(a)} cm hinter der Linse, und wie breit ist er ${num(c)} cm hinter der Linse?`,
      felder: [feld(`nach ${num(a)} cm`, "cm", s1A(k), 0.05), feld(`nach ${num(c)} cm`, "cm", s1B(k), 0.05)],
      tipps: ["Im Brennpunkt ist das Bündel 0 cm breit. Wie weit ist der Schirm vom Brennpunkt entfernt?", `Auf ${f} cm Weg ändert sich die Breite um ${D} cm. Wie viel ist das auf 1 cm?`],
      musterloesungHtml: `Auf ${f} cm Weg ändert sich die Breite um ${D} cm.<br>${num(a)} cm hinter der Linse fehlen bis zum Brennpunkt ${f} cm − ${num(a)} cm = ${num(f - a)} cm: ${num(f - a)} : ${f} · ${D} cm = <strong>${num(A, 1)} cm</strong><br>${num(c)} cm hinter der Linse ist man ${num(c)} cm − ${f} cm = ${num(c - f)} cm über den Brennpunkt hinaus: ${num(c - f)} : ${f} · ${D} cm = <strong>${num(B, 1)} cm</strong>`,
    };
  },
};

// ---------- S2: Dioptrien ----------

const s2A = ({ f }) => [100 / f, [[1 / f, "Rechne die Brennweite zuerst in Meter um: 100 cm = 1 m."], [f / 100, "Das ist die Brennweite in Metern. Teile nun 1 durch diese Zahl."], [10 / f, "1 m sind 100 cm, nicht 10 cm."]]];
const s2B = ({ D }) => [100 / D, [[1 / D, "Das ist die Brennweite in Metern. Gefragt sind Zentimeter."], [100 * D, "Je mehr Dioptrien, desto kürzer die Brennweite: teilen, nicht malnehmen."], [10 / D, "1 m sind 100 cm, nicht 10 cm."]]];
const S2_KANDIDATEN = spaeter(() => sauber([20, 25, 40, 50, 80, 100, 200, 125, 16, 62.5].flatMap((f) => [0.5, 1, 1.25, 2, 2.5, 4, 5, 8].filter((D) => Math.abs(100 / D - f) > 1).map((D) => ({ f, D }))), (k) => [[...s2A(k), 0.1], [...s2B(k), 1]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Dioptrien auf dem Brillenpass",
  abschnitt: "sec-brille",
  generate() {
    const k = pick(S2_KANDIDATEN()), { f, D } = k, [x, y] = pick([["Simone", "Thomas"], ["Caroline", "Michael"], ["Petra", "Johannes"]]);
    return {
      promptHtml: `Die Stärke eines Brillenglases in Dioptrien (dpt) ist 1 geteilt durch die Brennweite in Metern. Zerstreuungslinsen bekommen ein Minuszeichen. ${x} ist weitsichtig und trägt Sammellinsen mit ${num(f)} cm Brennweite. ${y} ist kurzsichtig, im Brillenpass stehen −${num(D)} dpt. Welche Stärke haben die Gläser von ${x}? Wie viele Zentimeter beträgt die Brennweite der Gläser von ${y} (ohne Vorzeichen)?`,
      felder: [feld(`Stärke bei ${x}`, "dpt", s2A(k), 0.02), feld(`Brennweite bei ${y}`, "cm", s2B(k), 0.2)],
      tipps: ["Rechne Zentimeter in Meter um: 50 cm = 0,5 m.", "Beim zweiten Glas geht es rückwärts: Brennweite in Metern = 1 : Stärke."],
      musterloesungHtml: `${x}: ${num(f)} cm = ${num(f / 100)} m, 1 : ${num(f / 100)} = <strong>${num(100 / f)} dpt</strong><br>${y}: 1 : ${num(D)} = ${num(1 / D)}, also ${num(1 / D)} m = <strong>${num(100 / D)} cm</strong>`,
    };
  },
};

// ---------- K1: Turm vermessen ----------

const k1G = ({ B, b, g }) => [(B * g) / b, [[(B * b) / g, "Andersherum: Der Turm ist viel höher als sein Bild."], [(B * g) / b / 100, "Der Abstand steht in Metern da. Das Ergebnis ist dann schon in Metern."], [(g * b) / B, "Bildhöhe und Kameratiefe sind vertauscht."]]];
const k1W = ({ B, g, B2 }) => [(g * B) / B2, [[(g * B2) / B, "Das Bild soll kleiner werden. Dafür muss man weiter weg, nicht näher heran."], [(g * B) / B2 - g, "So weit muss man noch zurückgehen. Gefragt ist der ganze Abstand vom Turm."], [g + (B - B2), "Halbe Bildhöhe heißt doppelter Abstand: Es geht um das Verhältnis, nicht um den Unterschied."]]];
const K1_KANDIDATEN = spaeter(() => sauber([4, 5, 6, 8, 9].flatMap((B) => [10, 15, 20, 25].flatMap((b) => [30, 40, 50, 60, 75, 80, 90, 100, 120].flatMap((g) => [2, 3, 4, 5, 6].filter((B2) => B2 < B).map((B2) => ({ B, b, g, B2 }))))).filter(({ B, b, g, B2 }) => glatt((B * g) / b) && glatt((g * B) / B2) && (B * g) / b >= 15 && (B * g) / b <= 60), (k) => [[...k1G(k), 1], [...k1W(k), 2]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Einen Turm vermessen",
  abschnitt: "sec-lochkamera",
  generate() {
    const k = pick(K1_KANDIDATEN()), { B, b, g, B2 } = k, G = k1G(k)[0], W = k1W(k)[0];
    return {
      promptHtml: `Die Klasse fotografiert einen Turm mit einer ${b} cm tiefen Lochkamera aus ${g} m Entfernung. Auf dem Foto ist er ${B} cm hoch. Wie hoch ist der Turm wirklich? Wie weit muss die Kamera vom Turm entfernt sein, damit er auf dem Foto nur ${B2} cm hoch ist?`,
      felder: [feld("Höhe des Turms", "m", k1G(k), 0.2), feld("neuer Abstand", "m", k1W(k), 0.5)],
      tipps: ["Bildhöhe : Kameratiefe ist dasselbe wie Turmhöhe : Abstand.", "Doppelter Abstand, halbe Bildhöhe. Wievielmal so klein soll das Bild werden?"],
      musterloesungHtml: `Turmhöhe: ${B} : ${b} · ${g} m = <strong>${num(G)} m</strong><br>Neuer Abstand: Das Bild soll ${B} : ${B2} ${Number.isInteger(B / B2) ? "=" : glatt(B / B2, 2) ? "=" : "≈"} ${num(B / B2, 2)}-mal so klein sein, also muss der Abstand so vielmal so groß sein: ${g} m · ${B} : ${B2} = <strong>${num(W)} m</strong><br>Probe: ${num(G)} : ${num(W)} · ${b} cm = ${B2} cm`,
    };
  },
};

// ---------- K2: Beamer ----------

// Der Chip ist G cm hoch und g cm von der Linse entfernt, die Wand b Meter.
const k2B = ({ G, g, b }) => [(G * 100 * b) / g, [[(G * b) / g, "Rechne zuerst Meter in Zentimeter um: 1 m = 100 cm."], [(G * g) / (100 * b), "Andersherum: Das Bild an der Wand ist viel größer als das auf dem Chip."], [(G * 100 * (b + g / 100)) / g, "Gemessen wird von der Linse aus, auf beiden Seiten."]]];
const k2W = ({ G, g, H }) => [(H * g) / G / 100, [[(H * g) / G, "Das sind Zentimeter. Gefragt sind Meter."], [(H * G) / g / 100, "Gegenstandsgröße und Gegenstandsweite sind vertauscht."], [H / 100, "So hoch soll das Bild werden. Gefragt ist der Abstand der Wand von der Linse."]]];
const K2_KANDIDATEN = spaeter(() => sauber([1.5, 2, 2.5, 3].flatMap((G) => [4, 5, 6, 8, 10].flatMap((g) => [2, 2.5, 3, 4, 5].flatMap((b) => [90, 120, 150, 180, 200].map((H) => ({ G, g, b, H }))))).filter(({ G, g, b, H }) => glatt((100 * b) / g, 1) && glatt(H / G, 1) && glatt((G * 100 * b) / g) && glatt((H * g) / G / 100, 1) && (H * g) / G / 100 <= 8 && Math.abs((G * 100 * b) / g - H) > 5), (k) => [[...k2B(k), 2], [...k2W(k), 0.1]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Der Beamer im Klassenzimmer",
  abschnitt: "sec-bilder",
  generate() {
    const k = pick(K2_KANDIDATEN()), { G, g, b, H } = k, B = k2B(k)[0], W = k2W(k)[0];
    return {
      promptHtml: `In einem Beamer leuchtet ein ${num(G)} cm hohes Bildchen auf einem Chip, ${g} cm vor der Linse. Die Wand ist ${num(b)} m hinter der Linse. Wie hoch ist das Bild an der Wand? Wie weit muss die Wand von der Linse entfernt sein, wenn das Bild ${H} cm hoch werden soll? Der Abstand des Chips von der Linse bleibt dabei praktisch gleich.`,
      felder: [feld("Höhe an der Wand", "cm", k2B(k), 0.6), feld("Abstand der Wand", "m", k2W(k), 0.02)],
      tipps: ["Wie bei der Lochkamera gilt: Bildgröße : Gegenstandsgröße = Bildweite : Gegenstandsweite.", "Rechne mit Zentimetern auf beiden Seiten und erst am Ende in Meter um."],
      musterloesungHtml: `${num(b)} m = ${num(100 * b)} cm. Die Wand ist ${num(100 * b)} : ${g} = ${num((100 * b) / g)}-mal so weit von der Linse entfernt wie der Chip.<br>Höhe: ${num((100 * b) / g)} · ${num(G)} cm = <strong>${num(B)} cm</strong><br>Für ${H} cm muss das Bild ${H} : ${num(G)} = ${num(runde(H / G, 4))}-mal so groß sein: ${num(runde(H / G, 4))} · ${g} cm = ${num(100 * W)} cm = <strong>${num(W)} m</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
