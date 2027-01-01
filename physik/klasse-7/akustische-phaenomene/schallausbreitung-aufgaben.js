// Die acht Übungsaufgaben zu „Wie breitet sich Schall aus?“ — zwei je Stufe:
//   einfach   — Gewitter: Zeit → Entfernung (3); welche Stoffe tragen Schall? (1)
//   mittel    — Echo: Zeit → Entfernung (5); Zeit durch Wasser oder Eisen (4)
//   schwierig — Messreihe mit der Startklappe: Mittelwert und Geschwindigkeit (3); Schlag aufs Gleis, zweimal gehört (3, 4)
//   komplex   — zwischen zwei Felswänden (5); Nachhall: Rest nach mehreren Reflexionen (6)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, glatt, spaeter } from "./seite.js?v=1";
import { runde, V, hinweisAus, sauber, feld, fett } from "./gemeinsam.js?v=1";

// ---------- E1: Gewitter ----------

const e1Fehler = (t) => [
  [t / 3, "Das ist die Entfernung in Kilometern nach der Faustregel. Gefragt sind Meter, gerechnet mit 340 m/s."],
  [340 / t, "Du hast geteilt. Der Schall läuft in jeder Sekunde 340 m, in mehreren Sekunden also ein Vielfaches davon."],
  [170 * t, "Halbieren muss man nur beim Echo. Der Donner läuft nur einmal, vom Blitz zu dir."],
  [340, "So weit kommt der Schall in einer einzigen Sekunde."],
];
const BEOBACHTER = ["Simone sieht einen Blitz. Der Donner kommt", "Thomas sieht, wie in der Ferne eine Feuerwerksrakete platzt. Den Knall hört er", "Petra sieht jemanden auf der anderen Talseite Holz hacken. Jeden Schlag hört sie", "Johannes sieht von Weitem einen Böllerschuss. Der Knall kommt"];
const E1_KANDIDATEN = spaeter(() => sauber([2, 2.5, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10, 11, 12], (t) => [[340 * t, e1Fehler(t), 5]]).flatMap((t) => BEOBACHTER.map((was, i) => ({ t, was, i }))).filter(({ t, i }) => (i === 2 ? t <= 4.5 : true)));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Erst sehen, dann hören",
  abschnitt: "sec-geschwindigkeit",
  generate() {
    const { t, was } = pick(E1_KANDIDATEN()), s = 340 * t;
    return {
      promptHtml: `${was} ${num(t)} s später. Wie viele Meter ist das entfernt? Rechne mit einer Schallgeschwindigkeit von 340 m/s.`,
      correct: s, tolerance: 1, hinweis: hinweisAus(e1Fehler(t), 1),
      tipps: ["In jeder Sekunde läuft der Schall 340 m weit.", `Wie weit kommt er in ${num(t)} s?`],
      musterloesungHtml: `${num(t)} s · 340 m/s = <strong>${num(s)} m</strong>`,
    };
  },
};

// ---------- E2: Welche Orte tragen Schall? ----------

const TRAEGT = ["im Wasser eines Schwimmbads", "in einer Eisenschiene", "in der Luft eines Klassenzimmers", "in einer Betonwand", "im Helium eines Luftballons", "in einer Holztür", "in einer straffen Schnur"];
const TRAEGT_NICHT = ["im luftleeren Raum zwischen Erde und Mond", "in einer Glasglocke ohne Luft", "im luftleeren Raum zwischen den zwei Wänden einer Thermoskanne"];
const zahl = (ziffern) => Number([...ziffern].sort().join(""));
function e2Fehler(ja, nein) {
  const alle = [...ja, ...nein];
  return [[zahl(nein), "Das sind die Orte, an denen man nichts hört. Gefragt sind die anderen."], [zahl(alle), "Nicht überall: Schall braucht einen Stoff, dessen Teilchen ihn weitergeben."],
    ...ja.map((x) => [zahl(ja.filter((y) => y !== x)), "Da fehlt noch ein Ort. Auch feste Stoffe, Flüssigkeiten und andere Gase tragen Schall."]),
    ...nein.map((x) => [zahl([...ja, x]), "Ein Ort zu viel: Wo es keinen Stoff gibt, gibt es keinen Schall."])];
}
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wo gibt es Schall?",
  abschnitt: "sec-traeger",
  generate() {
    // Vier Orte, ein oder zwei davon ohne Träger; die Plätze werden gezogen, nicht verworfen.
    const wieNein = pick([1, 2]), orte = [1, 2, 3, 4], nein = [], a = [...TRAEGT], b = [...TRAEGT_NICHT], t = {};
    for (let i = 0; i < wieNein; i++) nein.push(orte.splice(Math.floor(Math.random() * orte.length), 1)[0]);
    for (const i of orte) t[i] = a.splice(Math.floor(Math.random() * a.length), 1)[0];
    for (const i of nein) t[i] = b.splice(Math.floor(Math.random() * b.length), 1)[0];
    const f = e2Fehler(orte, nein);
    return {
      promptHtml: `An welchen Orten kann sich Schall ausbreiten?<ol>${[1, 2, 3, 4].map((i) => `<li>(${i}) ${t[i]}</li>`).join("")}</ol>Schreibe die Nummern der Größe nach ohne Abstand, für 1 und 2 also 12.`.replace("<ol>", '<ul class="ak-liste">').replace("</ol>", "</ul>"),
      correct: zahl(orte), tolerance: 0.1, hinweis: hinweisAus(f, 0.1),
      tipps: ["Schall braucht einen Träger: einen Stoff, dessen Teilchen sich gegenseitig anstoßen.", "Luftleer heißt: kein Stoff."],
      musterloesungHtml: `Einen Stoff gibt es bei ${orte.map((i) => `(${i})`).join(", ")}. Die Antwort ist <strong>${zahl(orte)}</strong>.<br>Ohne Stoff, also still: ${nein.map((i) => `(${i}) ${t[i]}`).join(", ")}`,
    };
  },
};

// ---------- M1: Echo ----------

const ECHOS = [
  { v: 340, zeiten: [0.4, 0.5, 0.6, 0.8, 1.2, 1.4, 1.5, 1.8, 2, 2.4, 2.5, 3], satz: (t) => `Michael ruft gegen eine Felswand und hört das Echo nach ${num(t)} s. Wie weit ist die Wand entfernt? Die Schallgeschwindigkeit in Luft ist 340 m/s.` },
  { v: 1500, zeiten: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2, 1.4, 1.6, 2.4, 3], satz: (t) => `Das Echolot eines Schiffs empfängt das Echo vom Meeresboden nach ${num(t)} s. Wie tief ist das Meer? Die Schallgeschwindigkeit in Wasser ist 1500 m/s.` },
];
const m1Fehler = ({ v, t }) => [
  [v * t, "Das ist der Weg hin und zurück. Bis zum Hindernis ist es nur die Hälfte."],
  [2 * v * t, "Du hast verdoppelt. Der Schall ist schon hin und zurück gelaufen, also musst du halbieren."],
  [v / t / 2, "Erst den Weg berechnen: Geschwindigkeit mal Zeit, dann halbieren."],
  [(v === 340 ? 1500 : 340) * t / 2, v === 340 ? "Du hast mit Wasser gerechnet. Michael ruft in der Luft." : "Du hast mit Luft gerechnet. Das Echolot arbeitet im Wasser."],
];
const M1_KANDIDATEN = spaeter(() => sauber(ECHOS.flatMap(({ v, zeiten, satz }) => zeiten.map((t) => ({ v, t, satz }))), (k) => [[(k.v * k.t) / 2, m1Fehler(k), 2]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Mit dem Echo messen",
  abschnitt: "sec-echo",
  generate() {
    const k = pick(M1_KANDIDATEN()), { v, t, satz } = k, d = (v * t) / 2;
    return {
      promptHtml: satz(t), correct: d, tolerance: 0.5, hinweis: hinweisAus(m1Fehler(k), 0.5),
      tipps: ["Wie weit ist der Schall insgesamt gelaufen?", "Er ist hin und zurück gelaufen. Bis zum Hindernis ist es die Hälfte."],
      musterloesungHtml: `Gesamter Weg: ${v} m/s · ${num(t)} s = ${num(v * t)} m<br>Entfernung: ${num(v * t)} m : 2 = <strong>${num(d)} m</strong>`,
    };
  },
};

// ---------- M2: Zeit durch Wasser oder Eisen ----------

const WEGE = [
  { v: 1500, stoff: "Wasser", s: [300, 450, 600, 900, 1200, 1800, 2250, 3600, 4500], satz: (s) => `Ein Wal ruft. Wie viele Sekunden braucht der Schall im Wasser für ${num(s)} m?` },
  { v: 5200, stoff: "Eisen", s: [260, 520, 780, 1040, 1300, 1560, 1820, 2080, 2600], satz: (s) => `Ein Hammer trifft eine lange Schiene aus Eisen. Wie viele Sekunden braucht der Schall im Eisen für ${num(s)} m?` },
];
const m2Fehler = ({ v, s }) => [
  [v / s, "Andersherum: Wie oft passen die Meter einer Sekunde in den ganzen Weg?"],
  [s / 340, "So lange bräuchte der Schall in der Luft. Nimm die Schallgeschwindigkeit des genannten Stoffs."],
  [s / (v === 1500 ? 5200 : 1500), v === 1500 ? "Du hast mit Eisen gerechnet. Der Wal ruft im Wasser." : "Du hast mit Wasser gerechnet. Der Schall läuft im Eisen."],
  [(2 * s) / v, "Verdoppeln muss man nur beim Echo. Hier läuft der Schall einmal."],
];
const M2_KANDIDATEN = spaeter(() => sauber(WEGE.flatMap(({ v, stoff, s, satz }) => s.map((x) => ({ v, stoff, s: x, satz }))), (k) => [[k.s / k.v, m2Fehler(k), 0.01]]));
const M2 = {
  schwierigkeit: "mittel",
  titel: "Durch Wasser und Eisen",
  abschnitt: "sec-stoffe",
  generate() {
    const k = pick(M2_KANDIDATEN()), { v, s, satz, stoff } = k, t = s / v;
    return {
      promptHtml: `${satz(s)} Schallgeschwindigkeiten: Luft 340 m/s, Wasser 1500 m/s, Eisen 5200 m/s.`, correct: t, tolerance: 0.004, hinweis: hinweisAus(m2Fehler(k), 0.004),
      tipps: [`Im ${stoff} läuft der Schall in jeder Sekunde ${num(v)} m.`, "Teile den Weg durch die Geschwindigkeit."],
      musterloesungHtml: `${num(s)} m : ${v} m/s = <strong>${num(t)} s</strong><br>Probe: ${num(t)} s · ${v} m/s = ${num(s)} m`,
    };
  },
};

// ---------- S1: Messreihe mit der Startklappe ----------

const s1M = ({ zeiten: [a, b, c] }) => [(a + b + c) / 3, [
  [a + b + c, "Das ist die Summe. Teile noch durch die Anzahl der Messungen."],
  [(a + b + c) / 2, "Es sind drei Messungen, also durch 3 teilen."],
]];
const s1V = ({ s, zeiten: [a, b, c] }) => [s / ((a + b + c) / 3), [
  [s * ((a + b + c) / 3), "Geschwindigkeit heißt Weg durch Zeit, nicht mal Zeit."],
  [s / (a + b + c), "Du hast durch die Summe der drei Zeiten geteilt. Nimm den Mittelwert."],
  [(a + b + c) / 3 / s, "Andersherum: Teile den Weg durch die Zeit."],
]];
const S1_KANDIDATEN = spaeter(() => sauber([[100, [0.3]], [150, [0.44, 0.45]], [200, [0.58, 0.6]], [250, [0.72, 0.75]], [300, [0.88, 0.9]], [350, [1.02, 1.05]], [400, [1.16, 1.2]]].flatMap(([s, mittel]) => mittel.flatMap((m) => [[-3, 5], [4, -6], [6, 2], [-5, -2], [7, -3], [-4, 3], [2, -7], [5, -1]].map(([x, y]) => ({ s, zeiten: [m + x / 100, m + y / 100, m - (x + y) / 100].map((z) => runde(z, 2)) })))), (k) => [[...s1M(k), 0.01], [...s1V(k), 1]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Die Messreihe vom Sportplatz",
  abschnitt: "sec-geschwindigkeit",
  generate() {
    const k = pick(S1_KANDIDATEN()), { s, zeiten } = k, m = s1M(k)[0], v = s1V(k)[0];
    return {
      promptHtml: `Caroline schlägt ${s} m entfernt dreimal eine Startklappe zusammen. Jedes Mal stoppt ihre Klasse die Zeit vom Sehen bis zum Hören: ${zeiten.map((z) => `${num(z, 2)} s`).join(", ")}. Wie groß ist der Mittelwert der drei Zeiten, und welche Schallgeschwindigkeit ergibt sich daraus? Runde die Geschwindigkeit auf ganze Meter pro Sekunde (m/s).`,
      felder: [feld("Mittelwert", "s", s1M(k), 0.003), feld("Schallgeschwindigkeit", "m/s", s1V(k), 1)],
      tipps: ["Mittelwert: alle drei Zeiten zusammenzählen und durch 3 teilen.", "Schallgeschwindigkeit = Weg : Zeit"],
      musterloesungHtml: `Mittelwert: (${zeiten.map((z) => num(z, 2)).join(" + ")}) : 3 = ${num(runde(zeiten.reduce((a, b) => a + b), 2))} : 3 = <strong>${num(m, 2)} s</strong><br>Schallgeschwindigkeit: ${s} m : ${num(m, 2)} s ${fett(v, 0)} m/s</strong><br>Die Abweichung von 340 m/s kommt vom Stoppen: Auf ein paar Hundertstelsekunden genau kann niemand drücken.`,
    };
  },
};

// ---------- S2: Zweimal gehört ----------

const s2A = ({ s, v }) => [s / v, [[v / s, "Andersherum: Teile den Weg durch die Geschwindigkeit."], [s / 340, "So lange braucht der Schall durch die Luft."]]];
// Der Abstand wird aus den gerundeten Zeiten gerechnet, die in der Musterlösung stehen.
const s2D = ({ s, v }) => [runde(s / 340, 2) - runde(s / v, 2), [
  [s / 340, "Das ist die Zeit durch die Luft. Ziehe davon die Zeit durch den anderen Stoff ab."],
  [s / 340 + s / v, "Gefragt ist der Abstand zwischen den beiden Schlägen, also der Unterschied der Zeiten."],
  [s / (v - 340), "Du hast die Geschwindigkeiten voneinander abgezogen. Rechne jede Zeit einzeln aus und ziehe dann ab."],
]];
const LAGEN = [
  { v: 5200, stoff: "Eisen", wege: [520, 650, 780, 910, 1040, 1300, 1560, 1820, 2080], satz: (s) => `Ein Arbeiter schlägt mit dem Hammer auf ein langes Rohr aus Eisen. ${num(s)} m weiter hört Michael den Schlag zweimal: erst durch das Eisen, dann durch die Luft.` },
  { v: 1500, stoff: "Wasser", wege: [300, 450, 600, 750, 900, 1050, 1200, 1500, 1800, 2100], satz: (s) => `Auf einem See schlägt jemand eine Glocke an, die halb ins Wasser taucht. ${num(s)} m weiter hört Michael im Boot den Schlag zweimal: erst mit einem Mikrofon im Wasser, dann durch die Luft.` },
];
const S2_KANDIDATEN = spaeter(() => sauber(LAGEN.flatMap(({ v, stoff, wege, satz }) => wege.map((s) => ({ v, stoff, s, satz }))), (k) => [[...s2A(k), 0.02], [...s2D(k), 0.05]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Zweimal derselbe Schlag",
  abschnitt: ["sec-geschwindigkeit", "sec-stoffe"],
  generate() {
    const k = pick(S2_KANDIDATEN()), { s, v, stoff, satz } = k, a = s / v, luft = s / 340, d = s2D(k)[0];
    return {
      promptHtml: `${satz(s)} Die Schallgeschwindigkeit ist in Luft 340 m/s und in ${stoff} ${v} m/s. Wie lange braucht der Schall durch ${stoff === "Eisen" ? "das Eisen" : "das Wasser"}, und wie viele Sekunden liegen zwischen den beiden Schlägen? Runde auf Hundertstel.`,
      felder: [feld(`Zeit durch ${stoff}`, "s", s2A(k), 0.006), feld("Abstand der Schläge", "s", s2D(k), 0.012)],
      tipps: ["Rechne für jeden Stoff einzeln: Zeit = Weg : Geschwindigkeit", "Der Abstand der Schläge ist der Unterschied der beiden Zeiten."],
      musterloesungHtml: `Durch ${stoff}: ${num(s)} m : ${v} m/s ${fett(a, 2)} s</strong><br>Durch Luft: ${num(s)} m : 340 m/s ≈ ${num(luft, 2)} s<br>Abstand: ${num(luft, 2)} s − ${num(a, 2)} s = <strong>${num(d, 2)} s</strong>`,
    };
  },
};

// ---------- K1: Zwischen zwei Felswänden ----------

const k1N = ({ t1 }) => [170 * t1, [[340 * t1, "Das ist der Weg hin und zurück. Bis zur Wand ist es die Hälfte."]]];
const k1B = ({ t1, t2 }) => [170 * (t1 + t2), [
  [340 * (t1 + t2), "Das sind beide Wege hin und zurück. Jeder zählt nur halb."],
  [170 * t2, "Das ist nur die Entfernung zur zweiten Wand. Die Schlucht reicht von einer Wand zur anderen."],
  [170 * (t2 - t1), "Die Wände stehen auf verschiedenen Seiten. Die Entfernungen werden zusammengezählt."],
  [170 * t1, "Das ist nur die Entfernung zur näheren Wand."],
]];
const K1_KANDIDATEN = spaeter(() => sauber([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].flatMap((t1) => [0.3, 0.4, 0.5, 0.7, 0.9, 1.1].map((d) => ({ t1, t2: runde(t1 + d, 1) }))), (k) => [[...k1N(k), 2], [...k1B(k), 2]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Zwischen zwei Felswänden",
  abschnitt: "sec-echo",
  generate() {
    const k = pick(K1_KANDIDATEN()), { t1, t2 } = k, a = 170 * t1, b = 170 * t2;
    return {
      promptHtml: `Petra steht in einer Schlucht zwischen zwei Felswänden, eine vor ihr und eine hinter ihr. Sie klatscht einmal und hört zwei Echos: nach ${num(t1)} s und nach ${num(t2)} s. Wie weit ist die nähere Wand entfernt, und wie breit ist die Schlucht? Rechne mit 340 m/s.`,
      felder: [feld("nähere Wand", "m", k1N(k), 0.5), feld("Breite der Schlucht", "m", k1B(k), 0.5)],
      tipps: ["Zu jeder Wand gehört ein Echo. Rechne beide Entfernungen einzeln aus.", "Petra steht zwischen den Wänden. Was musst du mit den beiden Entfernungen tun?"],
      musterloesungHtml: `Nähere Wand: 340 · ${num(t1)} : 2 = <strong>${num(a)} m</strong><br>Andere Wand: 340 · ${num(t2)} : 2 = ${num(b)} m<br>Breite: ${num(a)} m + ${num(b)} m = <strong>${num(a + b)} m</strong>`,
    };
  },
};

// ---------- K2: Der Hall in der Turnhalle ----------

const RAEUME = [["In einer Turnhalle", "Betonwände"], ["In einem leeren Kellerraum", "Steinwände"], ["In einem Klassenzimmer mit Akustikplatten", "Wände und Decken"], ["In einem Treppenhaus", "Putzwände"]];
const unterHalb = (q) => { let r = 100, n = 0; while (r >= 50) { r *= q / 100; n++; } return n; };
const k2R = ({ q, n }) => [100 * (q / 100) ** n, [
  [100 - n * (100 - q), "Es werden nicht jedes Mal gleich viele Teile verschluckt, sondern derselbe Anteil von dem, was noch da ist."],
  [100 - 100 * (q / 100) ** n, "So viele Teile sind verschluckt worden. Gefragt ist, was noch da ist."],
  [100 * ((100 - q) / 100) ** n, `Du hast mit dem verschluckten Anteil gerechnet. Übrig bleiben jedes Mal ${q} von 100.`],
  [n > 2 ? NaN : q, "Das ist der Rest nach der ersten Reflexion."],
]];
const k2N = ({ q }) => { const n = unterHalb(q); return [n, [[n - 1, "Da ist noch mindestens die Hälfte übrig. Rechne eine Reflexion weiter."], [Math.ceil(50 / (100 - q)) === n || Math.ceil(50 / (100 - q)) === n - 1 ? NaN : Math.ceil(50 / (100 - q)), "Rechne Schritt für Schritt: Jedes Mal bleibt derselbe Anteil vom Rest."]]]; };
const K2_KANDIDATEN = spaeter(() => sauber([60, 65, 70, 75, 80, 85, 88, 90].flatMap((q) => [2, 3].flatMap((n) => RAEUME.map((ort) => ({ q, n, ort })))), (k) => [[...k2R(k), 0.4]]).filter((k) => unterHalb(k.q) !== k.n || k.q === 65));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie lange hallt es?",
  abschnitt: "sec-absorption",
  generate() {
    const k = pick(K2_KANDIDATEN()), { q, n, ort: [ort, wand] } = k, N = unterHalb(q), rest = k2R(k)[0], kette = [100];
    for (let i = 0; i < Math.max(n, N); i++) kette.push((kette[i] * q) / 100);
    return {
      promptHtml: `${ort} werden bei jeder Reflexion ${100 - q} von 100 Teilen des Schalls verschluckt (${wand}). Am Anfang sind es 100 Teile. Wie viele Teile sind nach ${n} Reflexionen noch da? Nach wie vielen Reflexionen ist zum ersten Mal weniger als die Hälfte übrig?`,
      felder: [feld(`nach ${n} Reflexionen`, "Teile", k2R(k), 0.15), feld("weniger als die Hälfte nach", "Reflexionen", k2N(k), 0.1)],
      tipps: [`Wenn ${100 - q} von 100 verschluckt werden, bleiben ${q} von 100 übrig: Nimm mit ${num(q / 100, 2)} mal.`, "Schreibe den Rest nach jeder Reflexion auf, bis er kleiner als 50 ist."],
      musterloesungHtml: `Übrig bleiben jedes Mal ${q} von 100, also mal ${num(q / 100, 2)}.<br>${kette.slice(1).map((r, i) => `nach ${i + 1}: ${i + 1 === n ? "<strong>" : ""}${num(r, 1)}${i + 1 === n ? " Teile</strong>" : ""}`).join(", ")}<br>Zum ersten Mal unter 50 Teilen: nach <strong>${N}</strong> Reflexionen`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
