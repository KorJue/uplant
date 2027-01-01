// Die acht Übungsaufgaben zu „Farben des Lichts“ — zwei je Stufe:
//   einfach   — welche Anteile ein Gegenstand reflektiert oder absorbiert (2); welche Leuchtpunkte an sind (4)
//   mittel    — Breite des Spektrums auf einem entfernten Schirm (1); zwei Filter hintereinander (3)
//   schwierig — Gegenstand unter Scheinwerfern (2); Signale der Zapfen bei gemischtem Licht (5)
//   komplex   — Leuchtpunkte eines Displays (4); rotes Licht unter Wasser (3)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER gefilterten Listen.

import { num, pick, glatt, spaeter } from "./seite.js?v=1";
import { runde, hinweisAus, sauber, feld, KANAL } from "./gemeinsam.js?v=1";

const zahl = (ziffern) => Number([...ziffern].sort().join(""));
const LISTE = '<ul class="op-liste"><li>(1) rotes Licht</li><li>(2) grünes Licht</li><li>(3) blaues Licht</li></ul>', NUMMERN = "Schreibe die Nummern der Größe nach ohne Abstand, für 1 und 2 also 12.";
const KURZ = { 1: "Rot", 2: "Grün", 3: "Blau" }, namen = (d) => d.map((i) => KURZ[i]).join(" und ");

// ---------- E1: Was wird absorbiert? ----------

const DINGE = [["Ein gelber Regenmantel", "gelb", [1, 2]], ["Eine reife Zitrone", "gelb", [1, 2]], ["Ein rotes Feuerwehrauto", "rot", [1]], ["Eine reife Erdbeere", "rot", [1]], ["Ein grüner Frosch", "grün", [2]], ["Eine Wiese", "grün", [2]], ["Ein blauer Ball", "blau", [3]], ["Eine Kornblume", "blau", [3]], ["Ein cyanfarbenes Handtuch", "cyan", [2, 3]], ["Ein magentafarbener Ordner", "magenta", [1, 3]]];
const rest = (d) => [1, 2, 3].filter((i) => !d.includes(i));
function e1({ d, art }) {
  const ja = art === "reflektiert" ? d : rest(d), nein = rest(ja), soll = zahl(ja);
  return [soll, [[zahl(nein), art === "reflektiert" ? "Diese Anteile behält der Gegenstand für sich. Gefragt ist, was er zurückwirft." : "Diese Anteile wirft der Gegenstand zurück, deshalb siehst du sie. Gefragt ist, was er absorbiert."],
    [123, "Nicht alle drei: Ein farbiger Gegenstand wirft nur einen Teil zurück und absorbiert den Rest."],
    ...(ja.length > 1 ? ja.map((i) => [i, "Da fehlt noch ein Anteil. Aus welchen zwei Farben besteht das Licht, um das es geht?"]) : nein.map((i) => [zahl([...ja, i]), "Ein Anteil zu viel."]))]];
}
const E1_KANDIDATEN = spaeter(() => sauber(DINGE.flatMap(([was, farbe, d]) => ["reflektiert", "absorbiert"].map((art) => ({ was, farbe, d, art }))), (k) => [[...e1(k), 0.5]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Was bleibt im Gegenstand?",
  abschnitt: "sec-koerperfarben",
  generate() {
    const k = pick(E1_KANDIDATEN()), { was, farbe, d, art } = k, [soll, fehler] = e1(k);
    return {
      promptHtml: `${was} liegt im weißen Licht und sieht ${farbe} aus. Welche Anteile des Lichts werden dabei vor allem ${art}?${LISTE}${NUMMERN}`.replace("Ein grüner Frosch liegt", "Ein grüner Frosch sitzt").replace("Ein rotes Feuerwehrauto liegt", "Ein rotes Feuerwehrauto steht"),
      correct: soll, tolerance: 0.1, hinweis: hinweisAus(fehler, 0.1),
      tipps: ["Was du siehst, ist das reflektierte Licht.", "Gelb sieht aus wie Rot und Grün zusammen, Cyan wie Grün und Blau, Magenta wie Rot und Blau."],
      musterloesungHtml: `Reflektiert wird ${namen(d)}, sonst sähe man nicht ${farbe}. Absorbiert wird der Rest: ${namen(rest(d))}.<br>Gefragt ist, was ${art} wird: <strong>${soll}</strong>`,
    };
  },
};

// ---------- E2: Leuchtpunkte ----------

const BILD = [["ein gelber Stern", [1, 2]], ["eine gelbe Sonnenblume", [1, 2]], ["ein weißes Blatt Papier", [1, 2, 3]], ["eine weiße Wolke", [1, 2, 3]], ["ein magentafarbener Pfeil", [1, 3]], ["ein cyanfarbener Knopf", [2, 3]], ["ein rotes Herz", [1]], ["ein grüner Haken", [2]], ["ein blauer Kreis", [3]]];
const GERAET = ["Auf dem Handy", "Auf einem Computerbildschirm", "Auf dem Fernseher", "Auf einer großen Anzeigetafel"];
function e2({ d }) {
  const nein = rest(d);
  return [zahl(d), [[nein.length ? zahl(nein) : NaN, "Diese Leuchtpunkte bleiben gerade dunkel. Gefragt sind die leuchtenden."], [d.length < 3 ? 123 : NaN, "Leuchten alle drei gleich hell, sieht man Weiß."],
    ...(d.length > 1 ? d.map((i) => [i, "Ein Licht allein sieht so aus wie seine eigene Farbe. Hier mischen sich mehrere."]) : nein.map((i) => [zahl([...d, i]), "Zwei Lichter zusammen geben eine Mischfarbe. Hier genügt eines."]))]];
}
const E2_KANDIDATEN = spaeter(() => sauber(BILD.flatMap(([was, d]) => GERAET.map((ort) => ({ was, d, ort }))), (k) => [[...e2(k), 0.5]]));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Welche Leuchtpunkte sind an?",
  abschnitt: "sec-mischung",
  generate() {
    const k = pick(E2_KANDIDATEN()), { was, d, ort } = k, [soll, fehler] = e2(k);
    return {
      promptHtml: `${ort} ist ${was} zu sehen. Welche Leuchtpunkte sind dort eingeschaltet?${LISTE.replace(/es Licht/g, "e Leuchtpunkte")}${NUMMERN}`,
      correct: soll, tolerance: 0.1, hinweis: hinweisAus(fehler, 0.1),
      tipps: ["Ein Bildpunkt hat nur rote, grüne und blaue Leuchtpunkte.", "Rot und Grün geben Gelb, Rot und Blau geben Magenta, Grün und Blau geben Cyan, alle drei geben Weiß."],
      musterloesungHtml: `${d.length > 1 ? `${namen(d).replace("Rot und Grün und Blau", "Rot, Grün und Blau")} zusammen ergeben diese Farbe.` : "Ein einzelnes Licht genügt."} Die Antwort ist <strong>${soll}</strong>.`,
    };
  },
};

// ---------- M1: Breite des Spektrums ----------

const m1 = ({ a, w, b }) => [(w * b) / a, [[w + (b - a) / 100, "Der Fächer wird nicht um eine feste Breite größer. Im doppelten Abstand ist er doppelt so breit."], [(w * a) / b, "Weiter weg wird der Fächer breiter, nicht schmaler."], [w, "So breit ist das Band im ersten Abstand. Die Strahlen laufen weiter auseinander."], [(w * b) / 100, "Teile erst durch den ersten Abstand: Wie breit ist das Band in 1 m?"]]];
const M1_KANDIDATEN = spaeter(() => sauber([40, 50, 80, 120, 150, 200].flatMap((a) => [1, 1.2, 1.5, 2, 2.4, 3, 3.5, 4].flatMap((w) => [100, 160, 200, 240, 250, 300, 400, 450, 500, 600].map((b) => ({ a, w, b })))).filter(({ a, w, b }) => b >= 1.5 * a && glatt((w * b) / a, 1) && w / a >= 0.019 && w / a <= 0.031), (k) => [[...m1(k), 0.3]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Ein Spektrum für die ganze Klasse",
  abschnitt: "sec-spektrum",
  generate() {
    const k = pick(M1_KANDIDATEN()), { a, w, b } = k, [soll, fehler] = m1(k);
    return {
      promptHtml: `Hinter einem Prisma laufen die Farben auseinander. Auf einem Schirm in ${num(a)} cm Abstand ist das Spektrum ${num(w)} cm breit. Petra rückt den Schirm auf ${num(b)} cm Abstand. Wie breit ist das Spektrum jetzt?`,
      correct: soll, tolerance: 0.05, hinweis: hinweisAus(fehler, 0.05),
      tipps: ["Licht läuft geradeaus: Der Fächer wird gleichmäßig breiter, je weiter man weggeht.", `Wievielmal so weit ist der neue Abstand? ${num(b)} : ${num(a)}`],
      musterloesungHtml: `Der Abstand ist ${num(b)} : ${num(a)} = ${num(b / a)}-mal so groß, also auch die Breite.<br>${num(b / a)} · ${num(w)} cm = <strong>${num(soll)} cm</strong>`,
    };
  },
};

// ---------- M2: Zwei Filter hintereinander ----------

const m2 = ({ p, q }) => [(p * q) / 100, [[p + q - 100, "Nicht die Verluste abziehen: Der zweite Filter bekommt nur noch, was der erste durchgelassen hat."], [(p + q) / 2, "Nicht den Mittelwert nehmen. Zwei Filter lassen weniger durch als jeder allein."], [100 - (p * q) / 100, "So viele Teile werden absorbiert. Gefragt ist, was durchkommt."], [p, "Der zweite Filter fehlt noch."]]];
const M2_KANDIDATEN = spaeter(() => sauber([90, 80, 75, 70, 60, 50, 40].flatMap((p) => [90, 80, 70, 60, 50, 40, 30, 20].map((q) => ({ p, q }))).filter(({ p, q }) => p !== q && glatt((p * q) / 100, 1)), (k) => [[...m2(k), 1]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Zwei Folien hintereinander",
  abschnitt: "sec-filter",
  generate() {
    const k = pick(M2_KANDIDATEN()), { p, q } = k, [soll, fehler] = m2(k), [farbe, adj] = pick([["rote", "rotem"], ["grüne", "grünem"], ["blaue", "blauem"]]);
    return {
      promptHtml: `Im Schultheater hängen zwei Farbfolien hintereinander vor einem Scheinwerfer. Die erste lässt ${p} % des ${farbe}n Lichts durch, die zweite ${q} %. Vom Scheinwerfer kommen 100 Teile ${farbe}s Licht. Wie viele Teile kommen durch beide Folien?`,
      correct: soll, tolerance: 0.05, hinweis: hinweisAus(fehler, 0.05),
      tipps: [`Wie viele Teile kommen durch die erste Folie? Von 100 Teilen ${adj} Licht sind ${p} % genau ${p} Teile.`, `Die zweite Folie lässt ${q} % davon durch, nicht ${q} % vom Anfang.`],
      musterloesungHtml: `Hinter der ersten Folie: ${p} Teile<br>Davon ${q} %: ${num(q / 100)} · ${p} = <strong>${num(soll)} Teile</strong>`,
    };
  },
};

// ---------- S1: Theaterlicht ----------

// Ein Kostüm reflektiert von je 100 Teilen Rot, Grün und Blau die Anteile r; der Scheinwerfer schickt l Teile.
const KOSTUEM = [["Ein gelber Mantel", [90, 80, 10]], ["Ein roter Umhang", [80, 10, 5]], ["Ein grünes Kleid", [20, 70, 10]], ["Ein blauer Hut", [10, 20, 80]], ["Ein weißes Hemd", [90, 90, 90]], ["Eine orange Weste", [90, 40, 5]], ["Eine violette Bluse", [60, 10, 70]]];
const SPOT = [[200, 100, 0], [100, 200, 0], [0, 100, 200], [50, 0, 200], [200, 0, 50], [0, 200, 100], [200, 50, 0]];
const s1 = (r, l) => [(r * l) / 100, [[r, l === 100 ? NaN : `Das wäre richtig, wenn 100 Teile ankämen. Es kommen aber ${l} Teile an.`], [l - (r * l) / 100, "So viel wird absorbiert. Gefragt ist, was zurückkommt."], [l, "So viel kommt an. Davon wird nur ein Teil reflektiert."]].filter(([, t]) => typeof t === "string" && l !== 0).concat(l === 0 ? [[r, "Was im Licht nicht enthalten ist, kann auch nicht zurückkommen."], [100, "Was im Licht nicht enthalten ist, kann auch nicht zurückkommen."]] : [])];
const S1_KANDIDATEN = spaeter(() => sauber(KOSTUEM.flatMap(([was, r]) => SPOT.map((l) => ({ was, r, l }))), ({ r, l }) => r.map((x, i) => [...s1(x, l[i]), 1])));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Kostüm im Scheinwerfer",
  abschnitt: "sec-koerperfarben",
  generate() {
    const { was, r, l } = pick(S1_KANDIDATEN());
    return {
      promptHtml: `${was} reflektiert von je 100 Teilen Licht: Rot ${r[0]}, Grün ${r[1]}, Blau ${r[2]}. Ein farbiger Scheinwerfer schickt Rot ${l[0]} Teile, Grün ${l[1]} Teile und Blau ${l[2]} Teile. Wie viele Teile werden von jeder Farbe reflektiert?`,
      felder: KANAL.map((n, i) => feld(n, "Teile", s1(r[i], l[i]), 0.3)),
      tipps: ["Rechne für jede Farbe einzeln.", "Zu 200 Teilen gehört doppelt so viel wie zu 100 Teilen, zu 50 Teilen halb so viel. Aus 0 wird 0."],
      musterloesungHtml: KANAL.map((n, i) => `${n}: ${num(r[i] / 100)} · ${l[i]} = <strong>${num((r[i] * l[i]) / 100)}</strong>`).join("<br>") + "<br>Wovon im Scheinwerfer nichts enthalten ist, davon kommt auch nichts zurück.",
    };
  },
};

// ---------- S2: Signale der Zapfen ----------

const S2_ROT = [5, 1], S2_GRUEN = [5, 7];
const s2R = ({ a, b }) => [5 * a + 5 * b, [[5 * a, "Auch das grüne Licht reizt die Rotzapfen."], [5 * b, "Auch das rote Licht reizt die Rotzapfen."], [a + b, "Jeder Teil löst ein Signal von 5 aus, nicht von 1."]]];
const s2G = ({ a, b }) => [a + 7 * b, [[7 * b, "Auch das rote Licht reizt die Grünzapfen ein wenig."], [7 * a + b, "Hier sind rotes und grünes Licht vertauscht."], [a + b, "Ein Teil grünes Licht löst im Grünzapfen 7 aus, nicht 1."]]];
const S2_KANDIDATEN = spaeter(() => sauber([1, 2, 3, 4, 5, 6, 8].flatMap((a) => [1, 2, 3, 4, 5, 6, 8].map((b) => ({ a, b }))), (k) => [[...s2R(k), 0.5], [...s2G(k), 0.5]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Was melden die Zapfen?",
  abschnitt: "sec-zapfen",
  generate() {
    const k = pick(S2_KANDIDATEN()), { a, b } = k, R = s2R(k)[0], Gr = s2G(k)[0];
    return {
      promptHtml: `In unserem Modell löst 1 Teil rotes Licht in den Rotzapfen das Signal ${S2_ROT[0]} und in den Grünzapfen das Signal ${S2_ROT[1]} aus. 1 Teil grünes Licht löst in den Rotzapfen ${S2_GRUEN[0]} und in den Grünzapfen ${S2_GRUEN[1]} aus. Ein Bildschirm schickt ${a} ${a === 1 ? "Teil" : "Teile"} rotes und ${b} ${b === 1 ? "Teil" : "Teile"} grünes Licht ins Auge. Wie groß sind die beiden Signale?`,
      felder: [{ ...feld("Rotzapfen", "", s2R(k), 0.1), platzhalter: "Zahl" }, { ...feld("Grünzapfen", "", s2G(k), 0.1), platzhalter: "Zahl" }],
      tipps: ["Jede Zapfenart bekommt Licht von beiden Farben. Rechne beide Beiträge aus und zähle sie zusammen."],
      musterloesungHtml: `Rotzapfen: ${a} · 5 + ${b} · 5 = ${5 * a} + ${5 * b} = <strong>${R}</strong><br>Grünzapfen: ${a} · 1 + ${b} · 7 = ${a} + ${7 * b} = <strong>${Gr}</strong>`,
    };
  },
};

// ---------- K1: Leuchtpunkte zählen ----------

const DISPLAY = [["Ein Handydisplay", 2400, 1080], ["Ein Tablet", 2000, 1200], ["Ein Fernseher", 3840, 2160], ["Ein Computerbildschirm", 1920, 1080], ["Ein großer Monitor", 2560, 1440], ["Eine Smartwatch", 400, 400], ["Ein Laptop", 2560, 1600], ["Ein Navigationsgerät", 800, 480]];
const FLAECHE = [["gelb", 2, "Rot und Grün"], ["cyan", 2, "Grün und Blau"], ["magenta", 2, "Rot und Blau"], ["rot", 1, "nur Rot"], ["grün", 1, "nur Grün"], ["blau", 1, "nur Blau"]];
const k1A = ({ b, h }) => [runde((3 * b * h) / 1e6, 2), [[runde((b * h) / 1e6, 2), "Das sind die Bildpunkte. Jeder Bildpunkt hat drei Leuchtpunkte."], [runde((3 * (b + h)) / 1e6, 2), "Breite und Höhe werden malgenommen, nicht zusammengezählt."], [3 * b * h, "Gefragt sind Millionen: Teile durch 1.000.000."]]];
const k1B = ({ b, h, z }) => [runde((z * b * h) / 1e6, 2), [[runde((3 * b * h) / 1e6, 2), "Nicht alle Leuchtpunkte sind an. Welche Farben braucht es für dieses Bild?"], [runde(((3 - z) * b * h) / 1e6, 2), "So viele bleiben dunkel. Gefragt sind die leuchtenden."]]];
const K1_KANDIDATEN = spaeter(() => sauber(DISPLAY.flatMap(([was, b, h]) => FLAECHE.map(([farbe, z, womit]) => ({ was, b, h, farbe, z, womit }))), (k) => [[...k1A(k), 0.1], [...k1B(k), 0.1]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Millionen Leuchtpunkte",
  abschnitt: "sec-mischung",
  generate() {
    const k = pick(K1_KANDIDATEN()), { was, b, h, farbe, z, womit } = k, A = k1A(k)[0], B = k1B(k)[0];
    return {
      promptHtml: `${was} hat ${num(b)} mal ${num(h)} Bildpunkte. Jeder Bildpunkt besteht aus einem roten, einem grünen und einem blauen Leuchtpunkt. Wie viele Millionen Leuchtpunkte sind es insgesamt, und wie viele Millionen leuchten, wenn das ganze Display ${farbe} ist? Runde auf zwei Stellen nach dem Komma.`,
      felder: [feld("insgesamt", "Millionen", k1A(k), 0.011), feld("leuchten", "Millionen", k1B(k), 0.011)],
      tipps: ["Bildpunkte = Breite mal Höhe. Jeder Bildpunkt zählt dreifach.", "Für die zweite Frage: Welche der drei Farben braucht man, und wie viele sind das?"],
      musterloesungHtml: `Bildpunkte: ${num(b)} · ${num(h)} = ${num(b * h)}<br>Leuchtpunkte: 3 · ${num(b * h)} = ${num(3 * b * h)}, also rund <strong>${num(A, 2)} Millionen</strong><br>Für ${farbe} leuchtet ${womit}, das ${z === 1 ? "ist ein Leuchtpunkt" : "sind zwei Leuchtpunkte"} je Bildpunkt: ${z} · ${num(b * h)} = ${num(z * b * h)}, also rund <strong>${num(B, 2)} Millionen</strong>`,
    };
  },
};

// ---------- K2: Rot unter Wasser ----------

// In klarem Wasser bleibt von rotem Licht auf je 2 m etwa die Hälfte (0,34 je Meter bei 650 nm).
const k2A = ({ N, n }) => [N / 2 ** n, [[N / (2 * n), `Nicht durch ${2 * n} teilen: Alle 2 m bleibt von dem, was noch da ist, die Hälfte.`], [n > 1 ? N / 2 : NaN, "Das gilt nach 2 m. Es geht noch weiter hinunter."], [N / 2 ** (2 * n), "Die Hälfte bleibt auf je 2 m, nicht auf je 1 m."], [N - N / 2 ** n, "So viel wurde absorbiert. Gefragt ist, was ankommt."]]];
const k2B = ({ m }) => [2 * m, [[m, "So oft muss halbiert werden. Jedes Mal sind es 2 m."], [2 ** m, "Zähle die Halbierungen: Jede kostet 2 m Tiefe."], [2 * (m - 1), "Eine Halbierung fehlt noch."]]];
const K2_KANDIDATEN = spaeter(() => sauber([800, 1600, 3200, 6400, 4800, 9600].flatMap((N) => [2, 3, 4, 5].flatMap((n) => [3, 4, 5, 6].filter((m) => m !== n).map((m) => ({ N, n, m })))).filter(({ N, n, m }) => glatt(N / 2 ** n) && glatt(N / 2 ** m)), (k) => [[...k2A(k), 3], [...k2B(k), 0.5]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Warum es unter Wasser blau ist",
  abschnitt: "sec-filter",
  generate() {
    const k = pick(K2_KANDIDATEN()), { N, n, m } = k, A = k2A(k)[0], B = k2B(k)[0], reihe = (j) => Array.from({ length: j + 1 }, (_, i) => num(N / 2 ** i)).join(" → ");
    return {
      promptHtml: `Klares Wasser wirkt wie ein Farbfilter: Von rotem Licht bleibt auf je 2 m Tiefe nur die Hälfte übrig, blaues geht fast ungehindert durch. Auf die Oberfläche fallen ${num(N)} Teile rotes Licht. Wie viele Teile kommen in ${2 * n} m Tiefe an? In welcher Tiefe sind nur noch ${num(N / 2 ** m)} Teile übrig?`,
      felder: [feld(`in ${2 * n} m Tiefe`, "Teile", k2A(k), 1), feld("gesuchte Tiefe", "m", k2B(k), 0.1)],
      tipps: ["Halbiere für je 2 m einmal. Lege eine Tabelle mit Tiefe und Teilen an.", "Zähle bei der zweiten Frage, wie oft du halbieren musst."],
      musterloesungHtml: `${2 * n} m sind ${n}-mal 2 m: ${reihe(n)}. Es kommen <strong>${num(A)} Teile</strong> an.<br>${reihe(m)}: ${m}-mal halbiert, ${m} · 2 m = <strong>${B} m</strong><br>Rote Fische sehen in dieser Tiefe grau aus. Erst im Licht einer Taucherlampe werden sie wieder rot.`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
