// Die acht Übungsaufgaben zu „Körper in Bewegung“ — zwei je Stufe:
//   einfach   — Geschwindigkeit aus Weg und Zeit (1); Mittelwert einer Messreihe (2)
//   mittel    — Weg aus km/h und Minuten (1); Durchschnittsgeschwindigkeit zweier Teilstrecken (3)
//   schwierig — Beschleunigung aus km/h (5); Flugzeit mit Gegen- oder Rückenwind (4)
//   komplex   — Anfahrweg als Dreiecksfläche (5); größte mit der Messung verträgliche Geschwindigkeit (2)
// Der optionale Abschnitt 6 (Videoanalyse) bekommt keine Pflichtaufgabe.
//
// Ergebnisse auf zwei Nachkommastellen; eine Eingabe gilt als getroffen, wenn sie so nah liegt wie ein gerundeter
// Wert. Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht an der Stelle NaN (siehe
// CLAUDE.md, „Die Kollisionsprüfung“). Gewürfelt wird aus VORHER gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=1";

const TOL = 0.0051;                          // ein auf zwei Stellen gerundeter Wert
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const bruch = (z, n) => `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
const RUNDEN = `<br><span class="progress-note">Runde auf zwei Nachkommastellen.</span>`;
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
// Messwerte mit ihrer Zehntelstelle: „8,0 s“, nicht „8 s“ — gemessen wurde auf Zehntelsekunden.
const eins = (x) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x);

// ---------- E1: Geschwindigkeit aus Weg und Zeit ----------

function e1Fehler({ s, t }) {
  return [
    [t / s, "Kehrwert: Die Geschwindigkeit ist Weg durch Zeit, v = s : t — nicht t : s."],
    [s * t, "Weg und Zeit malgenommen: v = s : t."],
    [(s / t) * 3.6, "Das ist schon in km/h umgerechnet — gefragt ist die Geschwindigkeit in m/s."],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const s of [200, 300, 400, 500, 600, 800, 1000, 1200]) for (const t of [50, 60, 75, 80, 100, 120, 125, 150, 160, 200, 240, 250, 300]) {
    const v = s / t;
    if (v >= 2 && v <= 6.5 && glatt(v, 2)) l.push({ s, t });
  }
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wie schnell joggt Caroline?",
  abschnitt: "sec-gleichfoermig",
  generate() {
    const v = ohneKollision(E1_KANDIDATEN(), (k) => werteVon(k.s / k.t, e1Fehler(k)), 0.02);
    const { s, t } = v;
    return {
      promptHtml: `Caroline joggt gleichförmig und legt ${num(s)} m in ${num(t)} s zurück. Wie groß ist ihre Geschwindigkeit (in m/s)?`,
      correct: r2(s / t), tolerance: TOL,
      hinweis: hinweisAus(e1Fehler(v)),
      tipps: ["Geschwindigkeit ist Weg durch Zeit.", `v = ${bruch("s", "t")}`],
      musterloesungHtml: `v = ${bruch("s", "t")} = ${bruch(num(s) + " m", num(t) + " s")} = <strong>${zwei(s / t)} m/s</strong>`,
    };
  },
};

// ---------- E2: Mittelwert einer Messreihe ----------

// Abweichungen in Zehntelsekunden; jedes Muster hat seine eigene Summe, also seinen eigenen Mittelwert.
const MUSTER = [[-2, 1, 0, 3, -1], [1, -1, 2, 0, -3], [0, 2, -2, 1, -1], [3, -1, 0, -2, 1], [-1, 0, 2, 1, -3], [2, 0, -1, -2, 2], [-3, 1, 1, 0, 2], [1, 3, -2, 0, -1]];
function e2Fehler({ werte }) {
  const summe = werte.reduce((a, b) => a + b, 0), m = summe / 5;
  const mitte = (Math.min(...werte) + Math.max(...werte)) / 2;
  return [
    [summe, "Das ist die Summe. Der Mittelwert ist die Summe geteilt durch die Anzahl der Messungen."],
    [summe / 4, "Durch 4 geteilt — es sind aber fünf Messungen."],
    [Math.max(...werte), "Das ist der größte Messwert, nicht der Mittelwert."],
    [Math.abs(mitte - m) < 0.02 ? NaN : mitte, "Das ist die Mitte zwischen kleinstem und größtem Wert. Der Mittelwert nimmt alle fünf Messungen: Summe durch 5."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  // b in Zehntelsekunden: Grundwert 1,2 s bis 3,0 s.
  for (let b = 12; b <= 30; b++) for (const mu of MUSTER) l.push({ werte: mu.map((d) => (b + d) / 10) });
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Der Mittelwert der Stoppuhren",
  abschnitt: "sec-messfehler",
  generate() {
    const v = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.werte.reduce((a, b) => a + b, 0) / 5, e2Fehler(k)), 0.02);
    const { werte } = v, summe = werte.reduce((a, b) => a + b, 0), m = summe / 5;
    return {
      promptHtml: `Fünf Stoppuhren messen die Zeit, die eine Kugel für eine Rollbahn braucht: ${werte.map((w) => eins(w) + " s").join("; ")}. Wie groß ist der Mittelwert der Messungen (in s)?`,
      correct: r2(m), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(v)),
      tipps: ["Alle Messwerte addieren …", "… und durch ihre Anzahl teilen."],
      musterloesungHtml: `t̄ = ${bruch(werte.map((w) => eins(w)).join(" + ") + " s", "5")} = ${bruch(num(summe, 1) + " s", "5")} = <strong>${zwei(m)} s</strong>`,
    };
  },
};

// ---------- M1: Weg aus km/h und Minuten ----------

function m1Fehler({ v, t }) {
  return [
    [v * t, "Die Minuten müssen in Stunden umgerechnet werden: t = … min : 60."],
    [(v * t) / 100, "Eine Stunde hat 60 Minuten, nicht 100."],
    [v / (t / 60), "Geteilt statt malgenommen: Der Weg ist s = v · t."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const v of [30, 36, 40, 45, 48, 54, 60, 72, 80, 90, 100, 108, 120]) for (const t of [5, 10, 12, 15, 18, 20, 25, 30, 40, 45, 50]) {
    if (glatt((v * t) / 60, 2)) l.push({ v, t, was: pick(["Ein Bus", "Ein Lastwagen", "Ein Zug", "Ein Auto"]) });
  }
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Wie weit in einigen Minuten?",
  abschnitt: "sec-gleichfoermig",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon((k.v * k.t) / 60, m1Fehler(k)), 0.02);
    const { v, t, was } = k, s = (v * t) / 60;
    return {
      promptHtml: `${was} fährt gleichförmig mit ${num(v)} km/h. Wie weit kommt er in ${num(t)} min (in km)?`,
      correct: r2(s), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(k)),
      tipps: ["Die Geschwindigkeit ist in km je Stunde angegeben — rechne die Zeit in Stunden um.", `t = ${num(t)} min = ${bruch(num(t), "60")} h; dann s = v · t.`],
      musterloesungHtml: `t = ${num(t)} min = ${bruch(num(t), "60")} h<br>s = v · t = ${num(v)} ${bruch("km", "h")} · ${bruch(num(t), "60")} h = <strong>${zwei(s)} km</strong>`,
    };
  },
};

// ---------- M2: Durchschnittsgeschwindigkeit zweier Teilstrecken ----------

function m2Fehler({ s1, t1, s2, t2 }) {
  const v1 = s1 / (t1 / 60), v2 = s2 / (t2 / 60), soll = (s1 + s2) / ((t1 + t2) / 60);
  return [
    [Math.abs((v1 + v2) / 2 - soll) < 0.02 ? NaN : (v1 + v2) / 2, "Das ist der Mittelwert der beiden Geschwindigkeiten. Die Durchschnittsgeschwindigkeit ist der ganze Weg durch die ganze Zeit."],
    [(s1 + s2) / (t1 + t2), "Das sind Kilometer je Minute. Gefragt ist km/h: Die Zeit in Stunden einsetzen."],
    [(s1 + s2) / ((t1 + t2) / 100), "Eine Stunde hat 60 Minuten, nicht 100."],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const s1 of [3, 4, 5, 6, 8, 9, 10, 12]) for (const t1 of [9, 10, 12, 15, 18, 20, 24, 30, 36, 40]) for (const s2 of [3, 4, 5, 6, 8, 9, 10, 12]) for (const t2 of [9, 10, 12, 15, 18, 20, 24, 30, 36, 40]) {
    const v1 = (s1 * 60) / t1, v2 = (s2 * 60) / t2, v = ((s1 + s2) * 60) / (t1 + t2);
    if (v1 >= 10 && v1 <= 36 && v2 >= 10 && v2 <= 36 && Math.abs(v1 - v2) >= 4 && glatt(v, 2)) l.push({ s1, t1, s2, t2 });
  }
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Zwei Teilstrecken mit dem Rad",
  abschnitt: "sec-momentan",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon(((k.s1 + k.s2) * 60) / (k.t1 + k.t2), m2Fehler(k)), 0.02);
    const { s1, t1, s2, t2 } = k, s = s1 + s2, t = t1 + t2, v = (s * 60) / t;
    return {
      promptHtml: `Thomas fährt mit dem Rad zuerst ${num(s1)} km in ${num(t1)} min, danach ${num(s2)} km in ${num(t2)} min. Wie groß ist seine Durchschnittsgeschwindigkeit auf der ganzen Strecke (in km/h)?` + RUNDEN,
      correct: r2(v), tolerance: TOL,
      hinweis: hinweisAus(m2Fehler(k)),
      tipps: ["Durchschnittsgeschwindigkeit = ganzer Weg : ganze Zeit.", `Weg ${num(s)} km, Zeit ${num(t)} min = ${bruch(num(t), "60")} h.`],
      musterloesungHtml: `Δs = ${num(s1)} km + ${num(s2)} km = ${num(s)} km, Δt = ${num(t1)} min + ${num(t2)} min = ${num(t)} min = ${bruch(num(t), "60")} h<br>` +
        `v = ${bruch("Δs", "Δt")} = ${num(s)} km : ${bruch(num(t), "60")} h = <strong>${zwei(v)} km/h</strong>`,
    };
  },
};

// ---------- S1: Beschleunigung aus km/h ----------

function s1Fehler({ v, t }) {
  return [
    [v / t, "Die Geschwindigkeit steht in km/h. Erst in m/s umrechnen (durch 3,6), dann a = Δv : Δt."],
    [(v * 3.6) / t, "Beim Umrechnen von km/h nach m/s wird durch 3,6 geteilt, nicht malgenommen."],
    [(v / 3.6) * t, "Malgenommen statt geteilt: a = Δv : Δt."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [was, vs, ts] of [["Ein Auto", [54, 72, 90, 108], [6, 8, 10, 12, 15]], ["Ein Motorroller", [36, 45, 54], [4, 5, 6, 8]], ["Ein ICE", [108, 144, 180], [40, 50, 60, 80, 100]]]) {
    for (const v of vs) for (const t of ts) if (glatt(v / 3.6 / t, 2)) l.push({ was, v, t });
  }
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Beschleunigung aus dem Stand",
  abschnitt: "sec-beschleunigung",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon(k.v / 3.6 / k.t, s1Fehler(k)), 0.02);
    const { was, v, t } = k, vms = v / 3.6, a = vms / t;
    return {
      promptHtml: `${was} beschleunigt gleichmäßig aus dem Stand und ist nach ${num(t)} s ${num(v)} km/h schnell. Wie groß ist seine Beschleunigung (in m/s²)?`,
      correct: r2(a), tolerance: TOL,
      hinweis: hinweisAus(s1Fehler(k)),
      tipps: ["Rechne die Geschwindigkeit zuerst in m/s um.", `${num(v)} km/h = ${num(v)} : 3,6 m/s = ${num(vms, 2)} m/s; dann a = ${bruch("Δv", "Δt")}.`],
      musterloesungHtml: `Δv = ${num(v)} km/h = ${num(v)} : 3,6 ${bruch("m", "s")} = ${num(vms, 2)} ${bruch("m", "s")}<br>a = ${bruch("Δv", "Δt")} = ${bruch(num(vms, 2) + " m/s", num(t) + " s")} = <strong>${zwei(a)} m/s²</strong>`,
    };
  },
};

// ---------- S2: Flugzeit mit Gegen- oder Rückenwind ----------

function s2Fehler({ vL, vW, d, gegen }) {
  return [
    [d / vL, "Der Wind fehlt: Gegenüber dem Boden ist das Flugzeug langsamer (Gegenwind) oder schneller (Rückenwind)."],
    [gegen ? d / (vL + vW) : d / (vL - vW), gegen ? "Gegenwind bremst: Die Pfeile zeigen in entgegengesetzte Richtungen, v = v<sub>Luft</sub> − v<sub>Wind</sub>." : "Rückenwind schiebt: Die Pfeile zeigen in dieselbe Richtung, v = v<sub>Luft</sub> + v<sub>Wind</sub>."],
    [gegen ? d * (vL - vW) : d * (vL + vW), "Weg mal Geschwindigkeit ist keine Zeit: t = s : v."],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const vL of [200, 240, 250, 300, 320, 400, 450, 500, 600, 800]) for (const vW of [20, 25, 40, 50, 60, 80, 100]) for (const d of [300, 400, 480, 500, 600, 720, 800, 900, 1000, 1200]) for (const gegen of [true, false]) {
    const v = gegen ? vL - vW : vL + vW;
    if (vW <= vL / 4 && glatt(d / v, 2) && d / v >= 0.5 && d / v <= 4) l.push({ vL, vW, d, gegen });
  }
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Mit dem Wind und gegen ihn",
  abschnitt: "sec-vektoren",
  generate() {
    const k = ohneKollision(S2_KANDIDATEN(), (k) => werteVon(k.d / (k.gegen ? k.vL - k.vW : k.vL + k.vW), s2Fehler(k)), 0.01);
    const { vL, vW, d, gegen } = k, v = gegen ? vL - vW : vL + vW, t = d / v;
    return {
      promptHtml: `Ein Flugzeug fliegt gegenüber der Luft mit ${num(vL)} km/h. Es hat ${gegen ? "Gegenwind" : "Rückenwind"} von ${num(vW)} km/h. Wie lange braucht es für eine Strecke von ${num(d)} km (in h)?`,
      correct: r2(t), tolerance: TOL,
      hinweis: hinweisAus(s2Fehler(k)),
      tipps: [`${gegen ? "Gegenwind: Die Pfeile zeigen in entgegengesetzte Richtungen." : "Rückenwind: Die Pfeile zeigen in dieselbe Richtung."}`, `Geschwindigkeit über dem Boden: v = ${num(vL)} km/h ${gegen ? "−" : "+"} ${num(vW)} km/h; dann t = s : v.`],
      musterloesungHtml: `v = ${num(vL)} km/h ${gegen ? "−" : "+"} ${num(vW)} km/h = ${num(v)} km/h<br>t = ${bruch("s", "v")} = ${bruch(num(d) + " km", num(v) + " km/h")} = <strong>${zwei(t)} h</strong>`,
    };
  },
};

// ---------- K1: Anfahrweg als Dreiecksfläche ----------

function k1Fehler({ v, t }) {
  const vms = v / 3.6;
  return [
    [vms * t, "Das ist das Rechteck v · t — so weit käme die Bahn, wenn sie die ganze Zeit schon so schnell wäre. Der Weg ist die Dreiecksfläche: ½ · v · t."],
    [0.5 * v * t, "Die Geschwindigkeit steht in km/h. Erst in m/s umrechnen, dann ist der Weg in Metern."],
    [0.5 * vms * t * t, "½ · v · t² vermischt zwei Formeln: entweder s = ½ · v · t oder s = ½ · a · t²."],
  ];
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const v of [36, 54, 72, 90, 108]) for (const t of [10, 12, 15, 18, 20, 24, 25, 30, 36, 40]) {
    if (glatt((v / 3.6) * t / 2, 2) && v / 3.6 / t <= 2) l.push({ v, t });
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Wie weit beim Anfahren?",
  abschnitt: "sec-beschleunigung",
  generate() {
    const k = ohneKollision(K1_KANDIDATEN(), (k) => werteVon((k.v / 3.6) * k.t / 2, k1Fehler(k)), 0.02);
    const { v, t } = k, vms = v / 3.6, s = (vms * t) / 2;
    return {
      promptHtml: `Eine S-Bahn fährt gleichmäßig beschleunigt an und hat nach ${num(t)} s die Geschwindigkeit ${num(v)} km/h erreicht. Wie weit ist sie in dieser Zeit gefahren (in m)?`,
      correct: r2(s), tolerance: TOL,
      hinweis: hinweisAus(k1Fehler(k)),
      tipps: ["Zeichne das Zeit-Geschwindigkeit-Diagramm: eine Gerade vom Ursprung bis zum Punkt (t | v).", "Der Weg ist der Flächeninhalt des Dreiecks darunter — mit v in m/s.", `v = ${num(v)} : 3,6 m/s = ${num(vms, 2)} m/s`],
      musterloesungHtml: `v = ${num(v)} km/h = ${num(vms, 2)} m/s<br>s = ½ · v · t = ½ · ${num(vms, 2)} ${bruch("m", "s")} · ${num(t)} s = <strong>${zwei(s)} m</strong>` +
        `<br><em>Probe:</em> a = ${num(vms, 2)} m/s : ${num(t)} s; ½ · a · t² = ½ · ${bruch(num(vms, 2), num(t))} · ${num(t)}² m = ${zwei(0.5 * (vms / t) * t * t)} m ✓`,
    };
  },
};

// ---------- K2: Größte mit der Messung verträgliche Geschwindigkeit ----------

function k2Fehler({ s, werte }) {
  const m = werte.reduce((a, b) => a + b, 0) / 5, u = Math.max(...werte.map((w) => Math.abs(w - m)));
  const soll = s / (m - u), tmin = Math.min(...werte);
  return [
    [s / m, "Das ist die Geschwindigkeit zum Mittelwert. Höchstens ist sie, wenn die wahre Zeit am kleinsten ist: t̄ − u."],
    [s / (m + u), "t̄ + u ist die größte Zeit — sie gibt die kleinste Geschwindigkeit. Gefragt ist die größte: s : (t̄ − u)."],
    [Math.abs(s / tmin - soll) < 0.02 ? NaN : s / tmin, "Das ist die Geschwindigkeit zum kleinsten Messwert. Die Unsicherheit u ist die größte Abweichung vom Mittelwert — sie kann nach unten weiter reichen."],
  ];
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const s of [25, 30, 40, 50, 60]) for (let b = 40; b <= 120; b += 5) for (const mu of MUSTER) {
    const werte = mu.map((d) => Math.round(b + d) / 10);
    if (s / (b / 10) >= 3 && s / (b / 10) <= 9) l.push({ s, werte });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Wie schnell höchstens?",
  abschnitt: "sec-messfehler",
  generate() {
    const k = ohneKollision(K2_KANDIDATEN(), (k) => {
      const m = k.werte.reduce((a, b) => a + b, 0) / 5, u = Math.max(...k.werte.map((w) => Math.abs(w - m)));
      return werteVon(k.s / (m - u), k2Fehler(k));
    }, 0.02);
    const { s, werte } = k, summe = werte.reduce((a, b) => a + b, 0), m = summe / 5;
    const u = Math.max(...werte.map((w) => Math.abs(w - m))), v = s / (m - u);
    return {
      promptHtml: `Für eine Strecke von ${num(s)} m messen fünf Stoppuhren die Zeiten ${werte.map((w) => eins(w) + " s").join("; ")}. Bilde den Mittelwert t̄ und die Messunsicherheit u. Mit welcher Geschwindigkeit (in m/s) ist höchstens zu rechnen, wenn die wahre Zeit zwischen t̄ − u und t̄ + u liegt?` + RUNDEN,
      correct: r2(v), tolerance: TOL,
      hinweis: hinweisAus(k2Fehler(k)),
      tipps: ["Mittelwert: Summe durch 5. Messunsicherheit: größte Abweichung eines Messwerts vom Mittelwert.", "Die Geschwindigkeit ist am größten, wenn die Zeit am kleinsten ist: t̄ − u.", `t̄ = ${num(m, 2)} s`],
      musterloesungHtml: `t̄ = ${bruch(num(summe, 1) + " s", "5")} = ${num(m, 2)} s; größte Abweichung u = ${num(u, 2)} s, also t = (${num(m, 2)} ± ${num(u, 2)}) s<br>` +
        `kleinste Zeit t̄ − u = ${num(m - u, 2)} s, größte Geschwindigkeit v = ${bruch(num(s) + " m", num(m - u, 2) + " s")} ≈ <strong>${zwei(v)} m/s</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, M1, M2, S1, S2, K1, K2];
