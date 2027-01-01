// Die zwölf Übungsaufgaben zu „Wie breitet Licht sich aus?“ — drei je Stufe:
//   einfach   — Lichtquellen erkennen (1); Winkel am Spiegel (6); 100 Teile Licht (5)
//   mittel    — Lichtfleck hinter einer Blende (2); Laufzeit eines Funkspruchs (4); Brechungswinkel aus dem Diagramm (8)
//   schwierig — Höhe eines Schattens (3); näher an den Spiegel (7); zwei Spiegel im rechten Winkel (6)
//   komplex   — Laser zum Mond (4); Taucherlampe: Licht aus dem Wasser in die Luft (8, 9); Lichtleiter (9)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER gefilterten Listen.

import { flaeche, num, pick, glatt, spaeter } from "./seite.js?v=1";
import { runde, diagramm, linienzug, C, BRECHUNG, GRENZWINKEL, hinweisAus, sauber, feld } from "./gemeinsam.js?v=1";

// ---------- E1: Wer leuchtet selbst? ----------

const QUELLE = ["die Sonne", "eine Kerzenflamme", "ein Blitz", "ein eingeschalteter Bildschirm", "ein Glühwürmchen", "glühende Kohle", "eine Straßenlaterne in der Nacht", "ein fernes Feuerwerk"];
const KEINE = ["der Vollmond", "ein Spiegel", "ein Reflektor am Fahrrad", "das Auge einer Katze", "frischer Schnee", "eine weiße Wand", "ein Diamant", "der Planet Venus"];
const zahl = (ziffern) => Number([...ziffern].sort().join(""));
function e1Fehler(ja, nein) {
  return [[zahl(nein), "Diese Dinge werfen nur Licht zurück, das auf sie fällt. Gefragt sind die, die selbst leuchten."], [1234, "Nicht alle leuchten selbst. Was sähest du in einem ganz dunklen Raum noch?"],
    ...ja.map((x) => [ja.length > 1 ? zahl(ja.filter((y) => y !== x)) : NaN, "Da fehlt noch eine Lichtquelle. Was leuchtet auch dann, wenn sonst alles dunkel ist?"]),
    ...nein.map((x) => [nein.length > 1 ? zahl([...ja, x]) : NaN, "Eine Nummer zu viel: Was nur glänzt, braucht fremdes Licht."])];
}
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wer leuchtet selbst?",
  abschnitt: "sec-sehen",
  generate() {
    const wieNein = pick([1, 2, 3]), ja = [1, 2, 3, 4], nein = [], a = [...QUELLE], b = [...KEINE], t = {};
    for (let i = 0; i < wieNein; i++) nein.push(ja.splice(Math.floor(Math.random() * ja.length), 1)[0]);
    for (const i of ja) t[i] = a.splice(Math.floor(Math.random() * a.length), 1)[0];
    for (const i of nein) t[i] = b.splice(Math.floor(Math.random() * b.length), 1)[0];
    return {
      promptHtml: `Was davon ist eine Lichtquelle, leuchtet also selbst?<ul class="op-liste">${[1, 2, 3, 4].map((i) => `<li>(${i}) ${t[i]}</li>`).join("")}</ul>Schreibe die Nummern der Größe nach ohne Abstand, für 1 und 2 also 12.`,
      correct: zahl(ja), tolerance: 0.1, hinweis: hinweisAus(e1Fehler(ja, nein), 0.1),
      tipps: ["Stelle dir vor, alles andere Licht ist aus. Was sieht man trotzdem?", "Mond, Spiegel und Reflektoren geben nur Licht weiter, das auf sie fällt."],
      musterloesungHtml: `Selbst leuchten ${ja.map((i) => `(${i})`).join(", ")}. Die Antwort ist <strong>${zahl(ja)}</strong>.<br>Nur beleuchtet: ${nein.map((i) => `(${i}) ${t[i]}`).join(", ")}`,
    };
  },
};

// ---------- E2: Winkel am Spiegel ----------

const e2 = ({ art, w }) => (art === "zwischen"
  ? [2 * w, [[w, "So groß ist jeder der beiden Winkel zum Lot. Gefragt ist der ganze Winkel zwischen den Strahlen."], [90 - w, "Das ist der Winkel zwischen Strahl und Spiegel. Gefragt ist der Winkel zwischen den beiden Strahlen."], [180 - 2 * w, "Das sind die beiden Winkel am Spiegel zusammen. Zwischen den Strahlen liegt das Lot in der Mitte."]]]
  : [90 - w, [[w, "Das ist der Winkel zum Spiegel. Der Reflexionswinkel wird vom Lot aus gemessen."], [180 - w, "Lot und Spiegel stehen im rechten Winkel aufeinander: Ergänze auf 90°."], [2 * (90 - w), "Das ist der Winkel zwischen den beiden Strahlen. Der Reflexionswinkel ist die Hälfte davon."]]]);
const E2_KANDIDATEN = spaeter(() => sauber(["zwischen", "spiegel"].flatMap((art) => Array.from({ length: 25 }, (_, i) => ({ art, w: 12 + 2 * i + (art === "spiegel" ? 3 : 0) }))), (k) => [[...e2(k), 1]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Winkel am Spiegel",
  abschnitt: "sec-reflexion",
  generate() {
    const k = pick(E2_KANDIDATEN()), { art, w } = k, [soll, fehler] = e2(k);
    return {
      promptHtml: art === "zwischen" ? `Ein Lichtstrahl trifft mit einem Einfallswinkel von ${w}° auf einen Spiegel. Wie groß ist der Winkel zwischen dem einfallenden und dem reflektierten Strahl?` : `Ein Lichtstrahl trifft auf einen Spiegel. Zwischen Strahl und Spiegel misst du einen Winkel von ${w}°. Wie groß ist der Reflexionswinkel?`,
      correct: soll, tolerance: 0.4, hinweis: hinweisAus(fehler, 0.4),
      tipps: ["Zeichne das Lot ein: Es steht senkrecht auf dem Spiegel.", "Einfallswinkel und Reflexionswinkel liegen links und rechts vom Lot und sind gleich groß."],
      musterloesungHtml: art === "zwischen" ? `Der Reflexionswinkel ist ebenfalls ${w}°. Zusammen: ${w}° + ${w}° = <strong>${soll}°</strong>` : `Einfallswinkel: 90° − ${w}° = ${soll}°<br>Der Reflexionswinkel ist genauso groß: <strong>${soll}°</strong>`,
    };
  },
};

// ---------- E3: 100 Teile Licht ----------

const DINGE = [["Eine getönte Autoscheibe", [[6, 70], [7, 72], [8, 35], [6, 20], [9, 65]]], ["Eine Sonnenbrille", [[5, 15], [6, 12], [4, 18], [8, 25], [5, 30]]], ["Ein dünner Vorhang", [[45, 30], [50, 25], [55, 32], [35, 42], [60, 18]]], ["Ein grünes Blatt", [[12, 6], [10, 8], [14, 7], [11, 4], [15, 9]]], ["Ein Blatt Papier", [[75, 18], [78, 12], [72, 16], [80, 14], [70, 24]]]];
const e3 = ({ r, d }) => [100 - r - d, [[r + d, "Das sind reflektierter und durchgelassener Teil zusammen. Was fehlt bis 100?"], [100 - r, "Ziehe auch den durchgelassenen Teil ab."], [100 - d, "Ziehe auch den reflektierten Teil ab."]]];
const E3_KANDIDATEN = spaeter(() => sauber(DINGE.flatMap(([was, paare]) => paare.map(([r, d]) => ({ was, r, d }))), (k) => [[...e3(k), 1]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "100 Teile Licht",
  abschnitt: "sec-grenzflaechen",
  generate() {
    const k = pick(E3_KANDIDATEN()), { was, r, d } = k, [soll, fehler] = e3(k);
    return {
      promptHtml: `${was} wird von der Sonne beschienen. Von 100 Teilen Licht werden ${r} reflektiert und ${d} durchgelassen. Wie viele Teile werden absorbiert?`,
      correct: soll, tolerance: 0.1, hinweis: hinweisAus(fehler, 0.1),
      tipps: ["Licht geht nicht verloren: Reflektiert, durchgelassen und absorbiert ergeben zusammen 100 Teile."],
      musterloesungHtml: `100 − ${r} − ${d} = <strong>${soll}</strong> Teile. Sie erwärmen den Gegenstand.`,
    };
  },
};

// ---------- M1: Lichtfleck ----------

const m1 = ({ p, b, s }) => [(b * s) / p, [[b, "So breit ist der Lichtfleck nur direkt hinter der Blende. Danach laufen die Randstrahlen weiter auseinander."], [(b * (s - p)) / p, "Du hast vom Schirm zur Blende gemessen. Gezählt wird der Abstand von der Lampe."], [(b * p) / s, "Andersherum: Weiter weg wird der Lichtfleck breiter, nicht schmaler."], [b + s - p, "Die Breite wächst nicht um den Weg, sondern auf das Vielfache."]]];
const M1_KANDIDATEN = spaeter(() => sauber([10, 15, 20, 25].flatMap((p) => [2, 3, 4, 5, 6, 8].flatMap((b) => [2, 2.5, 3, 4, 5, 6, 8].filter((m) => glatt(m * p)).map((m) => ({ p, b, s: m * p })))), (k) => [[...m1(k), 0.3]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Der Lichtfleck auf dem Schirm",
  abschnitt: "sec-strahlen",
  generate() {
    const k = pick(M1_KANDIDATEN()), { p, b, s } = k, [soll, fehler] = m1(k);
    return {
      promptHtml: `Eine kleine Lampe steht ${p} cm vor einer Blende mit einem ${b} cm breiten Spalt. Dahinter steht ein Schirm, ${num(s)} cm von der Lampe entfernt. Wie breit ist der Lichtfleck auf dem Schirm?`,
      correct: soll, tolerance: 0.05, hinweis: hinweisAus(fehler, 0.05),
      tipps: ["Wievielmal so weit ist der Schirm von der Lampe entfernt wie die Blende?", "Doppelt so weit weg heißt: doppelt so breit."],
      musterloesungHtml: `Der Schirm ist ${num(s)} : ${p} = ${num(s / p)}-mal so weit von der Lampe entfernt wie die Blende.<br>Lichtfleck: ${num(s / p)} · ${b} cm = <strong>${num(soll)} cm</strong>`,
    };
  },
};

// ---------- M2: Funkspruch ----------

const SONDEN = ["Eine Raumsonde auf dem Weg zum Mars", "Ein Forschungssatellit, der um die Sonne kreist,", "Eine Raumsonde auf dem Weg zur Venus", "Eine Raumsonde bei einem Asteroiden"];
const m2 = (x) => [(x * 1e6) / C, [[(x * 1e6) / C / 60, "Das sind Minuten. Gefragt sind Sekunden."], [C / (x * 1e6), "Andersherum: Wie oft passen 300.000 km in die Strecke?"], [x / 3, "Achte auf die Nullen: 1 Million sind 1.000.000."], [(2 * x * 1e6) / C, "Der Funkspruch läuft nur einmal, von der Sonde zur Erde."]]];
const M2_KANDIDATEN = spaeter(() => Array.from({ length: 40 }, (_, i) => 6 + 3 * i).filter((x) => sauber([x], (k) => [[...m2(k), 0.5]]).length));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Nachricht aus dem All",
  abschnitt: "sec-lichtgeschwindigkeit",
  generate() {
    const x = pick(M2_KANDIDATEN()), [soll, fehler] = m2(x);
    return {
      promptHtml: `${pick(SONDEN)} ist ${x} Millionen km von der Erde entfernt. Ihr Funkspruch ist genauso schnell wie Licht: 300.000 km in jeder Sekunde. Nach wie vielen Sekunden kommt er auf der Erde an?`,
      correct: soll, tolerance: 0.5, hinweis: hinweisAus(fehler, 0.5),
      tipps: ["Schreibe die Strecke ganz aus: 1 Million = 1.000.000.", "Zeit = Weg : Geschwindigkeit. Kürze zuerst die Nullen."],
      musterloesungHtml: `${num(x * 1e6)} : 300.000 = ${x * 10} : 3 = <strong>${num(soll)} s</strong>${soll >= 120 ? `<br>Das sind ${Math.floor(soll / 60)} min${soll % 60 ? ` ${soll % 60} s` : ""}.` : ""}`,
    };
  },
};

// ---------- M3: Brechungswinkel ablesen ----------

const kurve = (zahlwert, a) => (Math.asin(Math.sin((a * Math.PI) / 180) / zahlwert) * 180) / Math.PI;
const STOFFE = { wasser: { name: "Wasser", n: 1.333, farbe: "" }, glas: { name: "Glas", n: 1.5, farbe: "zwei" } };
function kurvenbild() {
  const svg = flaeche(540, 320, "Brechungswinkel in Wasser und Glas"), d = diagramm(svg, { name: "ablesen", x0: 52, y0: 30, b: 460, h: 236, xmin: 0, xmax: 90, ymin: 0, ymax: 50, xSchritt: 10, ySchritt: 5, xName: "Einfallswinkel α in Grad", yName: "Brechungswinkel β in Grad" });
  for (let x = 10; x <= 90; x += 10) linienzug(d, [[x, 0], [x, 50]], { class: "op-gitter" });
  for (const [id, { n, farbe }] of Object.entries(STOFFE)) linienzug(d, Array.from({ length: 81 }, (_, i) => [i, kurve(n, i)]), { class: `op-kurve ${farbe}`.trim(), "data-rolle": id });
  const t = (x, y, s, kl) => { const e = document.createElementNS("http://www.w3.org/2000/svg", "text"); e.setAttribute("x", d.X(x).toFixed(1)); e.setAttribute("y", d.Y(y).toFixed(1)); e.setAttribute("class", kl); e.textContent = s; d.g.appendChild(e); };
  t(60, 43.5, "Wasser", "op-blau-text op-frei"); t(66, 32, "Glas", "op-orange-text op-frei");
  return svg.outerHTML;
}
const m3 = ({ st, a }) => { const ander = st === "wasser" ? "glas" : "wasser"; return [BRECHUNG[st][a / 10], [[BRECHUNG[ander][a / 10], `Das ist der Wert für ${STOFFE[ander].name}. Nimm die Kurve für ${STOFFE[st].name}.`], [a, "So groß ist der Einfallswinkel. Das Licht ändert an der Grenzfläche seine Richtung."], [a - BRECHUNG[st][a / 10], "Das ist die Änderung der Richtung. Gefragt ist der Winkel zum Lot im Stoff."], [90 - BRECHUNG[st][a / 10], "Das ist der Winkel zur Oberfläche. Gefragt ist der Winkel zum Lot."]]]; };
const M3_KANDIDATEN = spaeter(() => sauber(["wasser", "glas"].flatMap((st) => [20, 30, 40, 50, 60, 70, 80].map((a) => ({ st, a }))), (k) => [[...m3(k), 2]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Aus dem Diagramm ablesen",
  abschnitt: "sec-brechung",
  generate() {
    const k = pick(M3_KANDIDATEN()), { st, a } = k, [soll, fehler] = m3(k), name = STOFFE[st].name;
    return {
      promptHtml: `Licht trifft aus der Luft auf ${name}. Der Einfallswinkel ist ${a}°. Lies den Brechungswinkel aus dem Diagramm ab, auf 1° genau.<div class="th-wrap">${kurvenbild()}</div>`,
      correct: soll, tolerance: 1.01, hinweis: hinweisAus(fehler, 1.01),
      tipps: [`Gehe auf der unteren Achse zu ${a}° und von dort senkrecht nach oben bis zur Kurve für ${name}.`, "Gehe dann waagerecht nach links und lies den Wert ab. Zwischen zwei Gitterlinien liegen 5°."],
      musterloesungHtml: `Bei ${a}° liegt die Kurve für ${name} bei etwa <strong>${num(soll, 1)}°</strong>.`,
    };
  },
};

// ---------- S1: Schatten ----------

const FIGUREN = [["Eine Stabpuppe", "hinter ihr"], ["Eine Papierfigur", "hinter ihr"], ["Eine Spielfigur", "hinter ihr"]];
const s1 = ({ h, g, w }) => [(h * (g + w)) / g, [[(h * w) / g, "Zähle den Abstand der Wand von der Lampe aus, nicht von der Figur aus."], [h, "So hoch ist die Figur selbst. Die Randstrahlen laufen hinter ihr weiter auseinander."], [(h * g) / (g + w), "Der Schatten ist größer als die Figur, nicht kleiner."], [h + w, "Die Höhe wächst nicht um den Abstand, sondern auf das Vielfache."]]];
const S1_KANDIDATEN = spaeter(() => sauber([12, 15, 18, 20, 24, 25].flatMap((h) => [20, 30, 40, 50, 60].flatMap((g) => [40, 60, 80, 90, 100, 120, 150].map((w) => ({ h, g, w })))).filter(({ h, g, w }) => glatt((g + w) / g, 1) && (h * (g + w)) / g <= 200 && g !== w), (k) => [[...s1(k), 1]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Schattentheater",
  abschnitt: "sec-schatten",
  generate() {
    const k = pick(S1_KANDIDATEN()), { h, g, w } = k, [soll, fehler] = s1(k), [fig, dort] = pick(FIGUREN), m = (g + w) / g;
    return {
      promptHtml: `${fig} ist ${h} cm hoch und steht ${g} cm vor einer kleinen Lampe. Die Wand ist ${w} cm ${dort}. Wie hoch ist der Schatten an der Wand?`,
      correct: soll, tolerance: 0.1, hinweis: hinweisAus(fehler, 0.1),
      tipps: ["Wie weit ist die Wand von der Lampe entfernt?", "Teile diesen Abstand durch den Abstand der Figur: So vielmal so hoch ist der Schatten."],
      musterloesungHtml: `Lampe bis Wand: ${g} cm + ${w} cm = ${g + w} cm<br>Das ist ${g + w} : ${g} = ${num(m)}-mal so weit wie bis zur Figur.<br>Schatten: ${num(m)} · ${h} cm = <strong>${num(soll)} cm</strong>`,
    };
  },
};

// ---------- S2: Näher an den Spiegel ----------

const s2A = ({ a }) => [2 * a, [[a, "So weit ist es bis zum Spiegel. Das Bild liegt noch einmal so weit dahinter."], [a / 2, "Das Bild liegt nicht vor dem Spiegel, sondern dahinter: verdoppeln, nicht halbieren."]]];
const s2B = ({ a, x }) => [2 * (a - x), [[2 * a - x, "Auch das Spiegelbild kommt näher, und zwar genauso weit."], [a - x, "So weit ist es bis zum Spiegel. Das Bild liegt noch einmal so weit dahinter."], [2 * a, "So weit war es vorher. Die Person ist näher herangegangen."], [2 * (a + x), "Die Person geht auf den Spiegel zu. Der Abstand wird kleiner."]]];
const S2_KANDIDATEN = spaeter(() => sauber([1.5, 1.8, 2, 2.2, 2.4, 2.5, 2.8, 3, 3.2, 3.5].flatMap((a) => [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1.1, 1.2].map((x) => ({ a, x }))), (k) => [[...s2A(k), 0.05], [...s2B(k), 0.05]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Näher an den Spiegel",
  abschnitt: "sec-spiegelbild",
  generate() {
    const k = pick(S2_KANDIDATEN()), { a, x } = k, wer = pick(["Simone", "Thomas", "Caroline", "Johannes"]);
    return {
      promptHtml: `${wer} steht ${num(a)} m vor einem großen Spiegel und geht dann ${num(x)} m auf ihn zu. Wie weit ist das Spiegelbild vorher und nachher von ${wer} entfernt?`,
      felder: [feld("vorher", "m", s2A(k), 0.01), feld("nachher", "m", s2B(k), 0.01)],
      tipps: ["Das Bild liegt so weit hinter dem Spiegel, wie die Person davorsteht.", "Rechne zuerst aus, wie weit es nachher bis zum Spiegel ist."],
      musterloesungHtml: `Vorher: 2 · ${num(a)} m = <strong>${num(2 * a)} m</strong><br>Nachher sind es bis zum Spiegel ${num(a)} m − ${num(x)} m = ${num(a - x)} m, bis zum Bild also 2 · ${num(a - x)} m = <strong>${num(2 * (a - x))} m</strong><br>Der Abstand ist um ${num(2 * x)} m kleiner geworden, doppelt so viel wie der Weg.`,
    };
  },
};

// ---------- S3: Zwei Spiegel ----------

const s3A = (w) => [90 - w, [[w, "Das ist der Winkel zum Spiegel. Gemessen wird vom Lot aus."], [180 - 2 * w, "Das ist der ganze Winkel zwischen den beiden Strahlen. Der Reflexionswinkel ist die Hälfte."]]];
const s3B = (w) => [w, [[90 - w, "So groß ist der Winkel am ersten Spiegel. Das Lot des zweiten steht im rechten Winkel zum Lot des ersten."], [90 + w, "Mehr als 90° kann ein Einfallswinkel nicht sein. Die Winkel in dem rechtwinkligen Dreieck an der Ecke helfen."], [2 * w, "Zeichne das Dreieck aus dem Strahl und den beiden Spiegeln: Es hat an der Ecke einen rechten Winkel."]]];
const S3_KANDIDATEN = spaeter(() => sauber(Array.from({ length: 33 }, (_, i) => 12 + 2 * i), (w) => [[...s3A(w), 1], [...s3B(w), 1]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Der Reflektor am Fahrrad",
  abschnitt: "sec-reflexion",
  generate() {
    const w = pick(S3_KANDIDATEN());
    return {
      promptHtml: `In einem Reflektor stoßen zwei kleine Spiegel im rechten Winkel aneinander. Ein Lichtstrahl trifft auf den ersten Spiegel. Zwischen Strahl und Spiegel sind es ${w}°. Danach läuft er zum zweiten Spiegel. Wie groß ist der Reflexionswinkel am ersten und der Einfallswinkel am zweiten Spiegel?`,
      felder: [feld("Reflexionswinkel am ersten", "°", s3A(w), 0.4), feld("Einfallswinkel am zweiten", "°", s3B(w), 0.4)],
      tipps: ["Mache eine Skizze: zwei Striche im rechten Winkel, dazu die beiden Lote.", "Strahl und Spiegel bilden an der Ecke ein rechtwinkliges Dreieck. Die Winkel eines Dreiecks ergeben zusammen 180°."],
      musterloesungHtml: `Erster Spiegel: 90° − ${w}° = <strong>${90 - w}°</strong><br>Im Dreieck an der Ecke ist der Winkel am zweiten Spiegel 180° − 90° − ${w}° = ${90 - w}°. Der Einfallswinkel dort ist 90° − ${90 - w}° = <strong>${w}°</strong><br>Beide Winkel ergeben zusammen 90°, deshalb läuft das Licht parallel zurück.`,
    };
  },
};

// ---------- K1: Laser zum Mond ----------

const k1A = (t) => [t / 2, [[t, "Das ist die Zeit für hin und zurück."], [2 * t, "Halbieren, nicht verdoppeln: Die gemessene Zeit enthält schon beide Wege."]]];
const k1B = (t) => [(C * t) / 2, [[C * t, "Das ist der Weg hin und zurück. Bis zum Mond ist es die Hälfte."], [2 * C * t, "Halbieren, nicht verdoppeln."], [C / (t / 2), "Weg = Geschwindigkeit · Zeit. Du hast geteilt."]]];
// Der Mond ist zwischen 357 000 und 406 000 km entfernt: nur solche Zeiten.
const K1_KANDIDATEN = spaeter(() => sauber(Array.from({ length: 16 }, (_, i) => runde(2.4 + 0.02 * i, 2)), (t) => [[...k1A(t), 0.02], [...k1B(t), 2000]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Mit dem Laser zum Mond",
  abschnitt: "sec-lichtgeschwindigkeit",
  generate() {
    const t = pick(K1_KANDIDATEN()), d = (C * t) / 2;
    return {
      promptHtml: `Auf dem Mond stehen seit der Apollo-Zeit Reflektoren. Ein Observatorium schickt einen Laserblitz dorthin. Er wird zurückgeworfen und kommt ${num(t, 2)} s nach dem Abschuss wieder an. Wie lange war das Licht bis zum Mond unterwegs, und wie weit ist er an diesem Tag entfernt? Rechne mit 300.000 km in jeder Sekunde.`,
      felder: [feld("Zeit bis zum Mond", "s", k1A(t), 0.004), feld("Entfernung", "km", k1B(t), 500)],
      tipps: ["Der Blitz ist hin und zurück gelaufen, genau wie ein Echo.", "Weg = Geschwindigkeit · Zeit"],
      musterloesungHtml: `Hin: ${num(t, 2)} s : 2 = <strong>${num(t / 2, 2)} s</strong><br>Entfernung: 300.000 km/s · ${num(t / 2, 2)} s = <strong>${num(d)} km</strong><br>Der Mond kreist nicht genau auf einem Kreis. Seine Entfernung schwankt zwischen etwa 357.000 km und 406.000 km.`,
    };
  },
};

// ---------- K2: Taucherlampe ----------

const LICHTER = { wasser: ["Ein Taucher leuchtet nachts mit seiner Lampe schräg nach oben zur Wasseroberfläche.", "Im Schwimmbecken leuchtet eine Lampe schräg nach oben zur Wasseroberfläche.", "Aus einem Aquarium leuchtet eine Lampe schräg nach oben zur Wasseroberfläche."], glas: ["Ein Lichtstrahl läuft in einem dicken Glasblock schräg auf die Oberseite zu.", "In einem Briefbeschwerer aus Glas läuft ein Lichtstrahl schräg auf die Oberseite zu."] };
const k2A = ({ st, i }) => { const b = BRECHUNG[st][i], ander = st === "wasser" ? "glas" : "wasser"; return [10 * i, [[b, "So groß ist der Winkel im Stoff. Beim Austritt in die Luft knickt das Licht vom Lot weg."], [90 - 10 * i, "Das ist der Winkel zur Oberfläche. Gefragt ist zuerst der Winkel zum Lot."], [runde(kurve(STOFFE[st].n, b), 1), `Du hast gerechnet, als käme das Licht aus der Luft. Suche ${num(b, 1)}° in der Zeile für ${STOFFE[st].name}.`], [BRECHUNG[ander].includes(b) ? 10 * BRECHUNG[ander].indexOf(b) : NaN, `Du hast in der Zeile für ${STOFFE[ander].name} gesucht.`]]]; };
const k2B = ({ st, i }) => [90 - 10 * i, [[10 * i, "Das ist der Winkel zum Lot. Lot und Oberfläche stehen im rechten Winkel aufeinander."], [90 - BRECHUNG[st][i], "Gefragt ist der Winkel in der Luft, nach dem Knick."], [180 - 10 * i, "Ergänze auf 90°, nicht auf 180°."]]];
const K2_KANDIDATEN = spaeter(() => sauber(["wasser", "glas"].flatMap((st) => [1, 2, 3, 4, 5, 6, 7, 8].flatMap((i) => LICHTER[st].map((satz) => ({ st, i, satz })))), (k) => [[...k2A(k), 0.8], [...k2B(k), 0.8]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Aus dem Wasser in die Luft",
  abschnitt: ["sec-brechung", "sec-totalreflexion"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { st, i, satz } = k, b = BRECHUNG[st][i], name = STOFFE[st].name;
    const zeile = (titel, werte) => `<tr><td>${titel}</td>${werte.map((x) => `<td>${num(x, 1)}°</td>`).join("")}</tr>`, kopf = [1, 2, 3, 4, 5, 6, 7, 8];
    return {
      promptHtml: `${satz} Im ${name} ist der Winkel zum Lot ${num(b, 1)}°. Unter welchem Winkel zum Lot läuft das Licht in der Luft weiter, und wie groß ist dort der Winkel zwischen Strahl und Oberfläche? Die Messreihe stammt von Licht, das aus der Luft kommt. Der Lichtweg lässt sich umkehren.<table class="op-tabelle">${zeile("in der Luft", kopf.map((j) => 10 * j))}${zeile("im Wasser", kopf.map((j) => BRECHUNG.wasser[j]))}${zeile("im Glas", kopf.map((j) => BRECHUNG.glas[j]))}</table>`,
      felder: [feld("Winkel zum Lot in der Luft", "°", k2A(k), 0.4), feld("Winkel zur Oberfläche", "°", k2B(k), 0.4)],
      tipps: [`Suche ${num(b, 1)}° in der Zeile „im ${name}“ und lies darüber den Winkel in der Luft ab.`, "Lot und Oberfläche bilden einen rechten Winkel."],
      musterloesungHtml: `In der Zeile „im ${name}“ steht ${num(b, 1)}° unter <strong>${10 * i}°</strong>. Das Licht knickt vom Lot weg.<br>Winkel zur Oberfläche: 90° − ${10 * i}° = <strong>${90 - 10 * i}°</strong><br>Der Grenzwinkel von ${name} ist ${GRENZWINKEL[st]}°. Darunter kommt das Licht noch hinaus, ab ${GRENZWINKEL[st]}° nicht mehr.`,
    };
  },
};

// ---------- K3: Lichtleiter ----------

const k3A = ({ w }) => [90 - w, [[w, "Das ist der Winkel zur Wand. Gemessen wird vom Lot aus."], [180 - w, "Lot und Wand stehen im rechten Winkel aufeinander: Ergänze auf 90°."]]];
const k3N = ({ L, s }) => [(L * 1000) / s, [[L / s, "Rechne zuerst Meter in Millimeter um: 1 m = 1000 mm."], [(L * 100) / s, "1 m sind 1000 mm, nicht 100."], [L * 1000 * s, "Teile die Länge durch den Abstand der Reflexionen."]]];
const K3_KANDIDATEN = spaeter(() => sauber([12, 15, 18, 20, 22, 25, 28, 32].flatMap((w) => [1, 2, 3, 5, 10].flatMap((L) => [0.2, 0.25, 0.4, 0.5].map((s) => ({ w, L, s })))), (k) => [[...k3A(k), 1], [...k3N(k), 1]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Im Zickzack durch die Glasfaser",
  abschnitt: "sec-totalreflexion",
  generate() {
    const k = pick(K3_KANDIDATEN()), { w, L, s } = k, n = (L * 1000) / s;
    return {
      promptHtml: `In einer geraden Glasfaser läuft Licht im Zickzack. Zwischen Strahl und Wand misst man ${w}°. Von einer Reflexion zur nächsten kommt es ${num(s, 2)} mm weiter. Wie groß ist der Winkel zum Lot? Der Grenzwinkel von Glas ist 42°. Wie viele Reflexionen sind es auf ${L} m Faser ungefähr?`,
      felder: [feld("Winkel zum Lot", "°", k3A(k), 0.4), feld("Anzahl der Reflexionen", "Reflexionen", k3N(k), 2)],
      tipps: ["Das Lot steht senkrecht auf der Wand der Faser.", "Rechne die Länge der Faser in Millimeter um. Wie oft passt der Abstand hinein?"],
      musterloesungHtml: `Winkel zum Lot: 90° − ${w}° = <strong>${90 - w}°</strong>. Das ist mehr als 42°: Alles Licht bleibt in der Faser.<br>${L} m = ${num(L * 1000)} mm, ${num(L * 1000)} : ${num(s, 2)} = <strong>${num(n)}</strong> Reflexionen`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
