// Die acht Übungsaufgaben zu „Wie entsteht Schall?“ — zwei je Stufe:
//   einfach   — Frequenz aus Anzahl und Zeit (4); Amplitude im Schwingungsbild ablesen (3)
//   mittel    — Frequenz aus dem Schwingungsbild (4); eine Saite verkürzen (5)
//   schwierig — Flügelschlag: Dauer einer Schwingung und Anzahl in einer Minute (4); den Steg für einen Ton finden (5)
//   komplex   — der faire Vergleich in einer Tabelle (2, 5); zwei Töne vergleichen (3, 4)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { flaeche, num, pick, glatt, spaeter } from "./seite.js?v=1";
import { runde, diagramm, linienzug, kurvePunkte, hinweisAus, sauber, feld, fett } from "./gemeinsam.js?v=1";

// Ein Schwingungsbild als Figur: `kurven` sind [Anzahl der Schwingungen im Fenster, Amplitude, Klasse].
function schwingungsbild({ fenster, xSchritt, ymax, ySchritt, yStellen = 2, kurven, name }) {
  const svg = flaeche(520, 250, "Schwingungsbild"), d = diagramm(svg, { name, x0: 56, y0: 30, b: 440, h: 170, xmin: 0, xmax: fenster, ymin: -ymax, ymax, xSchritt, ySchritt, yStellen, xName: "Zeit in ms", yName: "Auslenkung in mm" });
  for (const [n, a, klasse, attr] of kurven) linienzug(d, kurvePunkte((t) => a * Math.sin((2 * Math.PI * n * t) / fenster), 0, fenster, 500), { class: klasse, "data-rolle": klasse.includes("zwei") ? "bild2" : "bild", ...attr });
  return svg.outerHTML;
}

// ---------- E1: Frequenz berechnen ----------

const KOERPER = [["Eine Stimmgabel", [256, 440, 512]], ["Die Saite einer Gitarre", [110, 147, 196, 247, 330]], ["Die Membran eines Lautsprechers", [60, 80, 120, 250]], ["Die Zinke eines Kamms", [90, 150, 180]]];
const e1Fehler = ({ f, t }) => [
  [f * t, `Das ist die Anzahl in ${t} s. Gefragt ist, wie viele Schwingungen es in einer Sekunde sind.`],
  [f * t * t, "Du hast malgenommen. In einer Sekunde sind es weniger Schwingungen, also teile."],
  [(f * t) / 60, "Durch 60 teilt man nur bei Minuten. Hier ist die Zeit schon in Sekunden angegeben."],
];
const E1_KANDIDATEN = spaeter(() => sauber(KOERPER.flatMap(([was, fs]) => fs.flatMap((f) => [2, 3, 4, 5, 10].map((t) => ({ was, f, t })))), (k) => [[k.f, e1Fehler(k), 0.5]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Die Frequenz berechnen",
  abschnitt: "sec-frequenz",
  generate() {
    const k = pick(E1_KANDIDATEN()), { was, f, t } = k;
    return {
      promptHtml: `${was} schwingt in ${t} s genau ${num(f * t)}-mal. Wie groß ist die Frequenz in Hertz (Hz)?`,
      correct: f, tolerance: 0.01, hinweis: hinweisAus(e1Fehler(k), 0.01),
      tipps: ["Die Frequenz ist die Anzahl der Schwingungen in einer Sekunde.", `Verteile ${num(f * t)} Schwingungen auf ${t} Sekunden.`],
      musterloesungHtml: `${num(f * t)} : ${t} = ${num(f)}, also f = <strong>${num(f)} Hz</strong>`,
    };
  },
};

// ---------- E2: Amplitude ablesen (Figur) ----------

// `k` ist die Nummer der Gitterlinie, auf der die Berge liegen; fünf Linien bis zum Rand.
const e2Fehler = ({ schritt, k, n, fenster }) => [
  [2 * k * schritt, "Das ist der Abstand vom höchsten zum tiefsten Punkt. Die Amplitude zählt von der Ruhelage aus."],
  [schritt === 1 ? NaN : k, "Das ist die Nummer der Gitterlinie. Lies an der Achse ab, für wie viele Millimeter sie steht."],
  [fenster / n, "Das ist eine Zeit: die Dauer einer Schwingung. Die Amplitude liest man an der Achse nach oben ab."],
];
const E2_KANDIDATEN = spaeter(() => sauber([0.1, 0.2, 0.5, 1, 2].flatMap((schritt) => [2, 3, 4].flatMap((k) => [2, 3, 4, 5].flatMap((n) => [10, 20, 40].map((fenster) => ({ schritt, k, n, fenster }))))), (q) => [[q.k * q.schritt, e2Fehler(q), 0.05]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Die Amplitude ablesen",
  abschnitt: "sec-amplitude",
  generate() {
    const q = pick(E2_KANDIDATEN()), { schritt, k, n, fenster } = q, a = runde(k * schritt, 2);
    return {
      promptHtml: `${schwingungsbild({ name: "e2", fenster, xSchritt: fenster / 10, ymax: runde(5 * schritt, 2), ySchritt: schritt, kurven: [[n, a, "ak-kurve"]] })}<br>Das Bild zeigt die Schwingung einer Stimmgabel. Wie groß ist die Amplitude in Millimetern?`,
      correct: a, tolerance: 0.02 * a, hinweis: hinweisAus(e2Fehler(q), 0.02 * a),
      tipps: ["Die Amplitude ist die größte Auslenkung aus der Ruhelage.", "Die Ruhelage ist die Linie bei 0. Auf welcher Höhe liegen die Berge?"],
      musterloesungHtml: `Die Berge liegen bei ${num(a)} mm, die Täler bei ${num(-a)} mm. Von der Ruhelage aus sind das <strong>${num(a)} mm</strong>.`,
    };
  },
};

// ---------- M1: Frequenz aus dem Schwingungsbild (Figur) ----------

const m1F = ({ n, fenster }) => (1000 * n) / fenster;
const m1Fehler = ({ n, fenster }) => [
  [n, `Das ist die Anzahl in ${fenster} ms. Wie viele sind es in 1000 ms?`],
  [fenster / n, "Das ist die Dauer einer einzigen Schwingung in Millisekunden."],
  [n * fenster, "Anzahl mal Zeit hilft nicht. Wie oft passt das gezeigte Zeitstück in 1000 ms?"],
  [n / fenster, "So viele sind es in einer Millisekunde. Eine Sekunde hat 1000 ms."],
];
const M1_KANDIDATEN = spaeter(() => sauber([[10, 1], [20, 2], [25, 5], [40, 4], [50, 5], [100, 10]].flatMap(([fenster, xSchritt]) => [2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, fenster, xSchritt }))), (k) => [[m1F(k), m1Fehler(k), 0.5]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Die Frequenz aus dem Schwingungsbild",
  abschnitt: "sec-frequenz",
  generate() {
    const k = pick(M1_KANDIDATEN()), { n, fenster, xSchritt } = k, f = m1F(k), mal = 1000 / fenster;
    return {
      promptHtml: `${schwingungsbild({ name: "m1", fenster, xSchritt, ymax: 1, ySchritt: 0.5, kurven: [[n, 0.8, "ak-kurve"]] })}<br>Das Schwingungsbild zeigt ${fenster} ms. Wie groß ist die Frequenz in Hertz (Hz)?`,
      correct: f, tolerance: 0.01, hinweis: hinweisAus(m1Fehler(k), 0.01),
      tipps: ["Zähle die ganzen Schwingungen: von einem Berg bis zum nächsten ist es eine.", `1 s = 1000 ms. Wie oft passen ${fenster} ms hinein?`],
      musterloesungHtml: `Gezählt: ${n} Schwingungen in ${fenster} ms.<br>1000 ms : ${fenster} ms = ${num(mal)}, also ${num(mal)} · ${n} = ${num(f)} Schwingungen in einer Sekunde.<br>f = <strong>${num(f)} Hz</strong>`,
    };
  },
};

// ---------- M2: Saite verkürzen ----------

const m2F = ({ l1, f1, l2 }) => (l1 * f1) / l2;
const m2Fehler = ({ l1, f1, l2 }) => [
  [(f1 * l2) / l1, "So wird der Ton der kürzeren Saite tiefer. Länge und Frequenz sind antiproportional, nicht proportional."],
  [f1 + Math.abs(l1 - l2), "Nicht denselben Betrag dazuzählen. Überlege, wie viel mal so lang die Saite ist."],
  [l1 * f1, "Das ist das Produkt aus Länge und Frequenz. Teile es noch durch die neue Länge."],
];
const M2_KANDIDATEN = spaeter(() => sauber([60, 64, 65, 72, 80, 90].flatMap((l1) => [20, 24, 26, 30, 32, 36, 40, 45, 48, 52].filter((l2) => l2 < l1).flatMap((l2) => [80, 100, 110, 120, 150, 180, 196, 220].map((f1) => ({ l1, f1, l2 })))).filter((k) => glatt(m2F(k), 0)), (k) => [[m2F(k), m2Fehler(k), 1]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Die Saite verkürzen",
  abschnitt: "sec-saite",
  generate() {
    const k = pick(M2_KANDIDATEN()), { l1, f1, l2 } = k, f = m2F(k);
    return {
      promptHtml: `Eine ${l1} cm lange Saite schwingt mit ${f1} Hz. Mit dem Finger verkürzt du den schwingenden Teil auf ${l2} cm. Mit welcher Frequenz in Hertz schwingt er?`,
      correct: f, tolerance: 0.5, hinweis: hinweisAus(m2Fehler(k), 0.5),
      tipps: ["Kürzere Saite, höherer Ton: Die Frequenz muss größer werden.", "Länge mal Frequenz bleibt gleich."],
      musterloesungHtml: `Länge mal Frequenz: ${l1} · ${f1} = ${num(l1 * f1)}<br>${num(l1 * f1)} : ${l2} = ${num(f)}, also f = <strong>${num(f)} Hz</strong>`,
    };
  },
};

// ---------- S1: Flügelschlag ----------

// Flügelschläge in einer Sekunde, typische Werte: Libelle 20 bis 40, Kolibri um 50, Hummel um 200, Biene um 250, Stechmücke 400 bis 600.
const FLIEGER = [["Eine Libelle", [20, 25, 40]], ["Ein Kolibri", [40, 50, 80]], ["Eine Hummel", [125, 200]], ["Eine Biene", [200, 250]], ["Eine Stechmücke", [400, 500, 625]]];
const s1T = ({ f, t }) => [1000 / f, [
  [f, "Das ist die Frequenz. Wie lange dauert ein einziger Flügelschlag?"],
  [1 / f, "Das sind Sekunden. Gefragt sind Millisekunden."],
  [(1000 * t) / f, `Du hast mit ${t} s gerechnet. Bestimme zuerst die Frequenz und teile dann 1000 ms.`],
]];
const s1N = ({ f, t }) => [60 * f, [
  [f, "Das sind die Flügelschläge in einer Sekunde. Eine Minute hat 60 Sekunden."],
  [60 * f * t, `Du hast die Anzahl in ${t} s mit 60 malgenommen. Rechne erst auf eine Sekunde um.`],
]];
const S1_KANDIDATEN = spaeter(() => sauber(FLIEGER.flatMap(([was, fs]) => fs.flatMap((f) => [2, 3, 4, 5].map((t) => ({ was, f, t })))), (k) => [[...s1T(k), 0.05], [...s1N(k), 1]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Der Flügelschlag",
  abschnitt: "sec-frequenz",
  generate() {
    const k = pick(S1_KANDIDATEN()), { was, f, t } = k, T = 1000 / f;
    return {
      promptHtml: `Das Summen und Brummen fliegender Tiere kommt vom Flügelschlag. ${was} schlägt in ${t} s genau ${num(f * t)}-mal mit den Flügeln. Wie viele Millisekunden dauert ein Flügelschlag, und wie viele sind es in einer Minute?`,
      felder: [feld("Dauer eines Flügelschlags", "ms", s1T(k), 0.005), feld("Anzahl in einer Minute", "Stück", s1N(k), 0.5)],
      tipps: ["Berechne zuerst die Frequenz: Wie viele Flügelschläge sind es in einer Sekunde?", "1 s = 1000 ms, 1 min = 60 s"],
      musterloesungHtml: `Frequenz: ${num(f * t)} : ${t} = ${f} Hz<br>Ein Flügelschlag: 1000 ms : ${f} = <strong>${num(T)} ms</strong><br>In einer Minute: 60 · ${f} = <strong>${num(60 * f)}</strong>`,
    };
  },
};

// ---------- S2: Den Steg setzen ----------

const s2L = ({ l0, f0, f }) => [(l0 * f0) / f, [
  [(l0 * f) / f0, "So lang ist die Saite gar nicht. Für einen höheren Ton muss sie kürzer werden."],
  [l0 - (f - f0) / 10 > 0 ? l0 - (f - f0) / 10 : NaN, "Die Länge nimmt nicht gleichmäßig mit der Frequenz ab. Rechne mit dem Produkt aus Länge und Frequenz."],
]];
const s2D = ({ l0, f0, f }) => [l0 - (l0 * f0) / f, [
  [(l0 * f0) / f, "Das ist der Teil, der schwingen soll. Um wie viel Zentimeter muss der Steg vom Ende weg?"],
]];
const S2_KANDIDATEN = spaeter(() => sauber([60, 72, 80, 90].flatMap((l0) => [80, 100, 120, 150, 200].flatMap((f0) => [1.2, 1.25, 1.5, 1.6, 1.8, 2.25, 2.4, 2.5, 3].map((q) => ({ l0, f0, f: runde(q * f0, 1) })))).filter((k) => glatt(k.f, 0) && glatt(s2L(k)[0], 0)), (k) => [[...s2L(k), 0.5], [...s2D(k), 0.5]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wohin kommt der Steg?",
  abschnitt: "sec-saite",
  generate() {
    const k = pick(S2_KANDIDATEN()), { l0, f0, f } = k, l = (l0 * f0) / f;
    return {
      promptHtml: `Die Saite eines Monochords ist ${l0} cm lang und schwingt mit ${f0} Hz. Thomas möchte einen Ton mit ${f} Hz. Wie lang muss der schwingende Teil sein, und um wie viel Zentimeter schiebt er den Steg vom Ende der Saite weg?`,
      felder: [feld("schwingender Teil", "cm", s2L(k), 0.05), feld("Steg verschoben um", "cm", s2D(k), 0.05)],
      tipps: ["Länge mal Frequenz ist für diese Saite immer gleich.", `Produkt: ${l0} · ${f0} = ${num(l0 * f0)}. Womit musst du ${f} malnehmen, um darauf zu kommen?`],
      musterloesungHtml: `Länge mal Frequenz: ${l0} · ${f0} = ${num(l0 * f0)}<br>Schwingender Teil: ${num(l0 * f0)} : ${f} = <strong>${num(l)} cm</strong><br>Der Steg wandert um ${l0} cm − ${num(l)} cm = <strong>${num(l0 - l)} cm</strong><br>Probe: ${num(l)} · ${f} = ${num(l * f)}`,
    };
  },
};

// ---------- K1: Der faire Vergleich ----------

// Drei Größen mit je zwei Werten: acht mögliche Messungen, die Ecken eines Würfels. Fünf davon stehen in der Tabelle, und genau ein Paar
// unterscheidet sich nur in der gefragten Größe. `bits` einer Ecke: 1 = Länge, 2 = Dicke, 4 = Spannung.
const K1_STUFEN = [[60, 30], [60, 20], [80, 40], [90, 30]];
const K1_NAMEN = { 1: "Länge", 2: "Dicke", 4: "Spannung" };
const k1Frequenz = (e, [l1, l2]) => ((6000 / (e & 1 ? l2 : l1)) * (e & 4 ? 2 : 1)) / (e & 2 ? 2 : 1);
const einsen = (x) => [1, 2, 4].filter((b) => x & b);
const K1_KANDIDATEN = spaeter(() => {
  const liste = [];
  for (const gefragt of [1, 2, 4]) for (const stufen of K1_STUFEN) for (let paar = 0; paar < 4; paar++) for (let m = 0; m < 8; m++) {
    const ecken = [0, 1, 2, 3, 4, 5, 6, 7].filter((e) => !(e & gefragt)), gew = ecken[paar], rest = ecken.filter((e) => e !== gew);   // vier Paare in Richtung der gefragten Größe
    const auswahl = [gew, gew | gefragt, ...rest.map((e, i) => (m & (1 << i) ? e | gefragt : e))];
    for (const ordnung of [[2, 0, 3, 1, 4], [0, 3, 2, 4, 1], [3, 2, 1, 4, 0], [4, 1, 0, 2, 3]]) liste.push({ gefragt, stufen, ecken: ordnung.map((i) => auswahl[i]) });
  }
  return liste;
});
const k1Paar = ({ gefragt, ecken }) => { for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if ((ecken[i] ^ ecken[j]) === gefragt) return [i, j]; };
function k1Nummern(k) {
  const [a, b] = k1Paar(k), fehler = [[10 * (b + 1) + a + 1, "Die beiden Messungen stimmen. Schreibe die kleinere Nummer zuerst."]];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    if (i === a && j === b) continue;
    const u = einsen(k.ecken[i] ^ k.ecken[j]).map((x) => K1_NAMEN[x]);
    fehler.push([10 * (i + 1) + j + 1, u.length === 1 ? `Diese beiden unterscheiden sich nur in einer Größe, aber in der falschen: ${u[0]}.` : `Kein fairer Vergleich: Diese beiden unterscheiden sich in mehreren Größen (${u.join(" und ")}).`]);
  }
  return [10 * (a + 1) + b + 1, fehler];
}
function k1Faktor(k) {
  const [a, b] = k1Paar(k), f = [a, b].map((i) => k1Frequenz(k.ecken[i], k.stufen)), gross = Math.max(...f), klein = Math.min(...f);
  return [gross / klein, [[gross - klein, "Das ist der Unterschied. Gefragt ist, wie viel mal so groß: Teile."], [klein / gross, "Andersherum: Teile die größere Frequenz durch die kleinere."]]];
}
const K1 = {
  schwierigkeit: "komplex",
  titel: "Welche zwei Messungen?",
  abschnitt: ["sec-versuch", "sec-saite"],
  generate() {
    const k = pick(K1_KANDIDATEN()), { gefragt, stufen, ecken } = k, [a, b] = k1Paar(k), f = [a, b].map((i) => k1Frequenz(ecken[i], stufen)), gross = Math.max(...f), klein = Math.min(...f);
    const zeile = (e, i) => `<tr><th>${i + 1}</th><td>${stufen[e & 1 ? 1 : 0]} cm</td><td>${e & 2 ? "0,6 mm" : "0,3 mm"}</td><td>${e & 4 ? 4 : 1}</td><td>${num(k1Frequenz(e, stufen), 1)} Hz</td></tr>`;
    return {
      promptHtml: `Johannes hat an Saiten fünf Messungen gemacht.<table class="ak-tabelle"><tr><th>Nummer</th><th>Länge</th><th>Dicke</th><th>Gewichtsstücke</th><th>Frequenz</th></tr>${ecken.map(zeile).join("")}</table>Er will wissen, wie die Frequenz von der ${{ 1: "Länge", 2: "Dicke", 4: "Spannung (Anzahl der Gewichtsstücke)" }[gefragt]} abhängt. Nur zwei seiner Messungen sind dafür ein fairer Vergleich. Welche? Schreibe beide Nummern ohne Abstand, die kleinere zuerst, für 1 und 2 also 12. Wie viel mal so groß ist dabei die höhere Frequenz wie die niedrigere?`,
      felder: [feld("Nummern", "zwei Ziffern", k1Nummern(k), 0.1), feld("so viel mal so groß", "-mal", k1Faktor(k), 0.01)],
      tipps: ["In einem fairen Vergleich ändert sich nur eine Größe.", `Suche zwei Zeilen, in denen alles außer der ${K1_NAMEN[gefragt]} gleich ist.`],
      musterloesungHtml: `Nur die Messungen ${a + 1} und ${b + 1} unterscheiden sich allein in der ${K1_NAMEN[gefragt]}: <strong>${10 * (a + 1) + b + 1}</strong><br>${num(gross, 1)} Hz : ${num(klein, 1)} Hz = <strong>${num(gross / klein)}</strong>`,
    };
  },
};

// ---------- K2: Zwei Töne vergleichen (Figur) ----------

const k2F = (n, fenster, farbe) => [(1000 * n) / fenster, [
  [n, `Das ist die Anzahl im Bild. Wie viele sind es in 1000 ms?`],
  [fenster / n, `Das ist die Dauer einer Schwingung der ${farbe} Linie in Millisekunden.`],
]];
const k2A = ({ a1, a2 }) => [Math.max(a1, a2) / Math.min(a1, a2), [
  [Math.abs(a1 - a2), "Das ist der Unterschied der Amplituden. Gefragt ist, wie viel mal so groß: Teile."],
  [Math.min(a1, a2) / Math.max(a1, a2), "Andersherum: Teile die größere Amplitude durch die kleinere."],
]];
const K2_KANDIDATEN = spaeter(() => sauber([[10, 1], [20, 2], [40, 4], [50, 5]].flatMap(([fenster, xSchritt]) => [2, 3, 4, 5, 6].flatMap((n1) => [2, 3, 4, 5, 6].filter((n2) => n2 !== n1).flatMap((n2) => [[1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [4, 5]].flatMap(([x, y]) => [[x, y], [y, x]]).map(([a1, a2]) => ({ fenster, xSchritt, n1, n2, a1, a2 }))))), (k) => [[...k2F(k.n1, k.fenster, "blauen"), 1], [...k2F(k.n2, k.fenster, "orangen"), 1], [...k2A(k), 0.05]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Zwei Töne vergleichen",
  abschnitt: ["sec-amplitude", "sec-frequenz"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { fenster, xSchritt, n1, n2, a1, a2 } = k, f1 = (1000 * n1) / fenster, f2 = (1000 * n2) / fenster, hoch = f1 > f2 ? "blaue" : "orange", laut = a1 > a2 ? "blaue" : "orange";
    return {
      promptHtml: `${schwingungsbild({ name: "k2", fenster, xSchritt, ymax: 5, ySchritt: 1, kurven: [[n1, a1, "ak-kurve"], [n2, a2, "ak-kurve zwei", { "stroke-dasharray": "7 4" }]] })}<br>Zwei Töne in einem Bild: blau durchgezogen und orange gestrichelt, zusammen ${fenster} ms lang aufgenommen. Wie groß sind die beiden Frequenzen, und wie viel mal so groß ist die Amplitude des lauteren Tons wie die des leiseren?`,
      felder: [feld("Frequenz blau", "Hz", k2F(n1, fenster, "blauen"), 0.01), feld("Frequenz orange", "Hz", k2F(n2, fenster, "orangen"), 0.01), feld("Amplitude, so viel mal so groß", "-mal", k2A(k), 0.005)],
      tipps: ["Zähle für jede Linie einzeln die ganzen Schwingungen.", `1000 ms : ${fenster} ms = ${num(1000 / fenster)}. So oft passt das Bild in eine Sekunde.`],
      musterloesungHtml: `Blau: ${n1} Schwingungen, ${num(1000 / fenster)} · ${n1} = <strong>${num(f1)} Hz</strong><br>Orange: ${n2} Schwingungen, ${num(1000 / fenster)} · ${n2} = <strong>${num(f2)} Hz</strong><br>Amplituden: ${Math.max(a1, a2)} mm : ${Math.min(a1, a2)} mm ${fett(Math.max(a1, a2) / Math.min(a1, a2), 2)}</strong><br>Der ${hoch} Ton ist höher, der ${laut} lauter${hoch === laut ? "" : ": Hoch und laut sind zweierlei"}.`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
