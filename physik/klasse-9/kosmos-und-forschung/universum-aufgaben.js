// Die zwölf Übungsaufgaben zu „Ein Blick ins Universum“ — drei je Stufe:
//   einfach   — Durchmesser eines Planeten im Modell (1); Entfernung eines Sterns in km (3); was eine Hypothese vorhersagt (6)
//   mittel    — gesammeltes Licht zweier Fernrohre (4); Hauptzeit eines Sterns (5); Schlagzeile einordnen: Mondabstände (4, 7)
//   schwierig — Bahngeschwindigkeit aus Radius und Umlaufzeit (2); Flugzeit einer Sonde zu einem Stern, mit Probe (3);
//               ein Reisevergleich für den Vortrag, mit Probe (7)
//   komplex   — ein Modell des Sonnensystems auf dem Schulweg: Maßstab, Abstand, Durchmesser (1);
//               eine Meldung prüfen: Wirkt der Planet so groß wie der Mond? (4); zwei Hypothesen, eine Messung entscheidet (6)
// Zu den optionalen Abschnitten (Urknall, Weltbilder) gibt es keine Aufgabe.
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, zeichen, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=2";
import { bruch, zehner, runde, PLANETEN, D_SONNE, D_MOND, C_KMS, JAHR } from "./gemeinsam.js?v=2";

const hinweisAus = (liste, tol) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const werteVon = (soll, fehler) => [soll, ...fehler.map((f) => f[0])];
function verschieden(werte, eps) {
  const w = werte.filter(Number.isFinite);
  return w.every((a, i) => w.every((b, j) => i === j || Math.abs(a - b) > eps));
}

// ---------- E1: Durchmesser im Modell ----------

function e1Fehler({ d, km }) {
  const mm = d / km;
  return [
    [mm / 10, "Das sind Zentimeter. Gefragt sind Millimeter — und für 1 mm ist die Zahl der Kilometer ja schon angegeben."],
    [km / d, "Umgekehrt geteilt: Wie oft passen die Kilometer von 1 mm in den Durchmesser?"],
    [mm / 2, "Das ist der Radius. Gefragt ist der Durchmesser."],
  ];
}
const E1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const p of PLANETEN) for (const km of [500, 800, 1000, 1200, 1500, 2000, 2500, 4000, 5000]) { const mm = p.d / km; if (mm >= 1.5 && mm <= 150) l.push({ name: p.name, d: p.d, km }); }
  return l;
});
const E1 = {
  schwierigkeit: "einfach",
  titel: "Wie groß wird der Planet im Modell?",
  abschnitt: "sec-sonnensystem",
  generate() {
    const k = ohneKollision(E1_KANDIDATEN(), (k) => werteVon(k.d / k.km, e1Fehler(k)), 0.11);
    const { name, d, km } = k, mm = d / km;
    return {
      promptHtml: `In einem Modell des Sonnensystems steht 1 mm für ${num(km)} km. Der Planet ${name} hat ${num(d)} km Durchmesser. Wie groß (in mm) ist seine Kugel im Modell? Runde auf eine Nachkommastelle.`,
      correct: mm, tolerance: 0.0501,
      hinweis: hinweisAus(e1Fehler(k), 0.0501),
      tipps: [`Jeder Millimeter steht für ${num(km)} km.`, `Wie oft passen ${num(km)} km in ${num(d)} km?`],
      musterloesungHtml: `${bruch(num(d) + " km", num(km) + " km je mm")} ≈ <strong>${num(mm, 1)} mm</strong>`,
    };
  },
};

// ---------- E2: Entfernung in Billionen km ----------

function e2Fehler({ lj }) {
  return [
    [lj / 9.47, "Geteilt statt malgenommen: Jedes Lichtjahr sind 9,47 Billionen km."],
    [lj * 9.47e12, "Das sind Kilometer. Gefragt sind Billionen km."],
    [lj * 300000, "300.000 km legt Licht in einer Sekunde zurück, nicht in einem Jahr."],
  ];
}
const STERNE_NAH = [["Proxima Centauri", 4.2], ["Barnards Stern", 6], ["Sirius", 8.6], ["Prokyon", 11.5], ["Tau Ceti", 11.9], ["Atair", 16.7], ["Wega", 25], ["Fomalhaut", 25.1], ["Pollux", 34], ["Arktur", 36.7], ["Kapella", 42.9], ["Kastor", 51], ["Aldebaran", 65], ["Regulus", 79]];
const E2_KANDIDATEN = spaeter(() => STERNE_NAH.map(([stern, lj]) => ({ stern, lj })));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Lichtjahre in Kilometern",
  abschnitt: "sec-lichtjahr",
  generate() {
    const k = ohneKollision(E2_KANDIDATEN(), (k) => werteVon(k.lj * 9.47, e2Fehler(k)), 1.1);
    const { stern, lj } = k, b = lj * 9.47;
    return {
      promptHtml: `Der Stern ${stern} ist ${num(lj, 1)} Lichtjahre entfernt. Ein Lichtjahr sind 9,47 Billionen km. Wie weit (in Billionen km) ist der Stern entfernt? Runde auf ganze Billionen.`,
      correct: b, tolerance: 0.5001,
      hinweis: hinweisAus(e2Fehler(k), 0.5001),
      tipps: ["1 Lj sind 9,47 Billionen km.", `Also ${num(lj, 1)}-mal so viel.`],
      musterloesungHtml: `${num(lj, 1)} · 9,47 Billionen km ≈ ${num(b, 1)} Billionen km, gerundet <strong>${num(b, 0)} Billionen km</strong> (${zehner(b * 1e12, 1)} km)`,
    };
  },
};

// ---------- M1: Gesammeltes Licht ----------

function m1Fehler({ a, b }) {
  const f = a / b;
  return [
    [f, "Das ist das Verhältnis der Durchmesser. Das Licht wächst mit der Fläche: noch einmal damit malnehmen."],
    [2 * f, "Quadrieren heißt mit sich selbst malnehmen, nicht verdoppeln."],
    [f ** 3, "Eine Öffnung ist eine Fläche: zweimal der Faktor, nicht dreimal."],
    [(b / a) ** 2, "Umgekehrt: Teile den großen Durchmesser durch den kleinen."],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const b of [5, 6, 7, 8, 10, 12, 15, 20, 25, 30]) for (const f of [1.5, 2, 2.5, 3, 4, 5, 6, 8]) if (glatt(b * f, 0) && b * f <= 150) l.push({ a: b * f, b });
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Welches Fernrohr sammelt mehr Licht?",
  abschnitt: "sec-teleskope",
  generate() {
    const k = ohneKollision(M1_KANDIDATEN(), (k) => werteVon((k.a / k.b) ** 2, m1Fehler(k)), 0.03);
    const { a, b } = k, f = a / b;
    return {
      promptHtml: `Ein Fernrohr hat eine Öffnung von ${a} cm Durchmesser, ein anderes eine von ${b} cm. Wievielmal so viel Licht sammelt das größere?`,
      correct: f * f, tolerance: 0.0101,
      hinweis: hinweisAus(m1Fehler(k), 0.0101),
      tipps: ["Gesammelt wird mit der Fläche der Öffnung.", `Der Durchmesser ist ${a} : ${b}-mal so groß. Und die Fläche?`],
      musterloesungHtml: `${bruch(a + " cm", b + " cm")} = ${num(f, 1)}; Fläche: ${num(f, 1)} · ${num(f, 1)} = <strong>${num(f * f, 2)}</strong>-mal so viel Licht`,
    };
  },
};

// ---------- M2: Hauptzeit eines Sterns ----------

function m2Fehler({ m, l }) {
  const t = (10000 * m) / l;
  return [
    [(10000 * l) / m, "Umgekehrt: Hohe Leuchtkraft heißt schneller Verbrauch — die Leuchtkraft steht im Nenner."],
    [10000 / l, `Der Vorrat fehlt: Der Stern hat ${num(m, 1)}-mal so viel Brennstoff wie die Sonne.`],
    [10000 * m, "Der Verbrauch fehlt: Teile noch durch die Leuchtkraft."],
    [t / 1000, "Das sind Milliarden Jahre. 1 Milliarde Jahre = 1000 Millionen Jahre."],
  ];
}
// Masse und Leuchtkraft wirklicher Sterngrößen; Dauer in Millionen Jahren.
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [m, ls] of [[1.5, [5, 6]], [2, [16, 20, 25]], [2.5, [40, 50]], [3, [60, 75, 80, 100]], [4, [200, 250]], [5, [400, 500, 625]], [6, [800, 1000, 1200]], [8, [2000, 2500, 3200]], [10, [4000, 5000]], [12, [8000, 10000]], [15, [15000, 20000]], [20, [40000, 50000]]])
    for (const L of ls) if (glatt((10000 * m) / L, 1)) l.push({ m, l: L });
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Wie lange lebt der Stern?",
  abschnitt: "sec-sterne",
  generate() {
    const k = ohneKollision(M2_KANDIDATEN(), (k) => werteVon((10000 * k.m) / k.l, m2Fehler(k)), 0.11);
    const { m, l } = k, t = (10000 * m) / l;
    return {
      promptHtml: `Ein Stern hat ${num(m, 1)} Sonnenmassen und strahlt ${num(l)}-mal so viel Energie ab wie die Sonne. Wie lange dauert seine Hauptzeit (in Millionen Jahren)? Bei der Sonne sind es 10 Milliarden Jahre.`,
      correct: t, tolerance: 0.0501,
      hinweis: hinweisAus(m2Fehler(k), 0.0501),
      tipps: ["Hauptzeit = 10 Milliarden Jahre · Masse : Leuchtkraft", "10 Milliarden Jahre = 10.000 Millionen Jahre"],
      musterloesungHtml: `10.000 Millionen Jahre · ${bruch(num(m, 1), num(l))} = <strong>${num(t, 1)} Millionen Jahre</strong>`,
    };
  },
};

// ---------- S1: Bahngeschwindigkeit ----------

// Monde und Planeten mit Bahnradius (in Tausend km) und Umlaufzeit (in Tagen), gerundet nach den Datenblättern der NASA.
const BAHNEN = [["Der Mond läuft um die Erde", 384.4, 27.3], ["Der Mond Io läuft um den Jupiter", 422, 1.77], ["Der Mond Europa läuft um den Jupiter", 671, 3.55], ["Der Mond Ganymed läuft um den Jupiter", 1070, 7.15], ["Der Mond Kallisto läuft um den Jupiter", 1883, 16.7],
  ["Der Mond Titan läuft um den Saturn", 1222, 15.9], ["Der Mond Rhea läuft um den Saturn", 527, 4.52], ["Der Mond Triton läuft um den Neptun", 355, 5.88], ["Der Mond Titania läuft um den Uranus", 436, 8.71], ["Der Mond Oberon läuft um den Uranus", 584, 13.5], ["Der Mond Dione läuft um den Saturn", 377, 2.74],
  ["Merkur läuft um die Sonne", 57900, 88], ["Venus läuft um die Sonne", 108200, 224.7], ["Mars läuft um die Sonne", 228000, 687], ["Jupiter läuft um die Sonne", 778500, 4331]];
const vBahn = ({ r, T }) => (2 * Math.PI * r * 1000) / (T * 86400);
function s1Fehler({ r, T }) {
  const v = vBahn({ r, T });
  return [
    [v / 2, "Der Umfang ist 2 · π · r. Die 2 fehlt."],
    [v / (2 * Math.PI), "Der Weg ist der ganze Umfang der Bahn, 2 · π · r — nicht der Radius."],
    [v * 24, "Die Tage müssen in Sekunden umgerechnet werden: 1 Tag = 24 · 3600 s = 86.400 s."],
    [v * 3600, "Das sind km je Stunde. Gefragt sind km je Sekunde."],
  ];
}
const S1_KANDIDATEN = spaeter(() => BAHNEN.map(([satz, r, T]) => ({ satz, r, T })));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Geschwindigkeit auf der Umlaufbahn",
  abschnitt: "sec-gravitation",
  generate() {
    const k = ohneKollision(S1_KANDIDATEN(), (k) => werteVon(vBahn(k), s1Fehler(k)), 0.11);
    const { satz, r, T } = k, v = vBahn(k), U = 2 * Math.PI * r * 1000, R = r >= 10000 ? `${num(r / 1000, 1)} Millionen km` : `${num(r * 1000)} km`;
    return {
      promptHtml: `${satz}: Seine Bahn ist fast ein Kreis mit dem Radius ${R}, ein Umlauf dauert ${num(T, 2)} Tage. Wie schnell (in km/s) ist er? Runde auf eine Nachkommastelle.`.replace("Venus läuft um die Sonne: Seine", "Venus läuft um die Sonne: Ihre").replace(/^(Venus.*)ist er\?/, "$1ist sie?"),
      correct: v, tolerance: 0.0501,
      hinweis: hinweisAus(s1Fehler(k), 0.0501),
      tipps: ["Der Weg bei einem Umlauf ist der Umfang der Bahn: 2 · π · r.", `${num(T, 2)} Tage = ${num(T, 2)} · 86.400 s = ${num(T * 86400, 0)} s`],
      musterloesungHtml: `Weg: 2 · π · ${R} ≈ ${zehner(U, 3)} km<br>Zeit: ${num(T, 2)} · 86.400 s = ${num(T * 86400, 0)} s<br>v = ${bruch(zehner(U, 3) + " km", num(T * 86400, 0) + " s")} ≈ <strong>${num(v, 1)} km/s</strong>`,
    };
  },
};

// ---------- S2: Flugzeit einer Sonde ----------

const jahreFlug = ({ lj, v }) => (lj * C_KMS) / v;
function s2Fehler({ lj, v }) {
  const t = jahreFlug({ lj, v });
  return [
    [lj, "So lange braucht das Licht. Die Sonde ist viel langsamer."],
    [C_KMS / v, `Das ist, wievielmal so schnell das Licht ist. Die ${num(lj, 1)} Jahre des Lichts fehlen noch.`],
    [(lj * v) / C_KMS, "Umgekehrt: Die Sonde ist langsamer als Licht, also dauert es länger."],
    [t / JAHR, "Lichtjahre ergeben hier schon Jahre — nicht noch einmal durch die Tage teilen."],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [stern, lj] of STERNE_NAH) for (const v of [10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 100]) if (glatt(jahreFlug({ lj, v }), 0)) l.push({ stern, lj, v });
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Mit der Raumsonde zu einem Stern",
  abschnitt: "sec-lichtjahr",
  generate() {
    const k = ohneKollision(S2_KANDIDATEN(), (k) => werteVon(jahreFlug(k), s2Fehler(k)), 1.1);
    const { stern, lj, v } = k, t = jahreFlug(k), f = C_KMS / v;
    return {
      promptHtml: `Eine Raumsonde fliegt mit ${v} km/s. Wie viele Jahre bräuchte sie bis zum Stern ${stern}, der ${num(lj, 1)} Lichtjahre entfernt ist? Licht legt 300.000 km in der Sekunde zurück.`,
      correct: t, tolerance: 0.51,
      hinweis: hinweisAus(s2Fehler(k), 0.51),
      tipps: [`Das Licht braucht ${num(lj, 1)} Jahre.`, `Wievielmal so schnell wie die Sonde ist das Licht? 300.000 : ${v}`],
      musterloesungHtml: `Das Licht ist ${bruch("300.000 km/s", v + " km/s")} = ${num(f)}-mal so schnell.<br>Flugzeit: ${num(lj, 1)} Jahre · ${num(f)} = <strong>${num(t)} Jahre</strong><br>Probe: ${num(t)} Jahre · ${bruch(v, "300.000")} = ${num(lj, 1)} Jahre ✓`,
    };
  },
};

// ---------- K1: Planetenweg ----------

function k1Werte({ weg, p }) {
  const eins = 4515e6 / weg;                 // km je m
  return { eins, m: (p.r * 1e6) / eins, sonne: (D_SONNE / eins) * 100 };
}
function k1Fehler({ weg, p }) {
  const { eins, m, sonne } = k1Werte({ weg, p }), M = eins / 1e6;
  return {
    M: [[weg / 4515, "Umgekehrt: Gefragt sind Millionen km je Meter, also Entfernung : Länge des Wegs."], [eins, "Das sind Kilometer. Gefragt sind Millionen km."], [4515 * weg, "Malgenommen statt geteilt."]],
    A: [[p.r * M, "Malgenommen statt geteilt: Wie oft passt der Maßstab in den Abstand?"], [weg - m, "Das ist der Abstand von Neptun. Gefragt ist der von der Sonne."], [M / p.r, "Umgekehrt geteilt."]],
    S: [[sonne / 100, "Das sind Meter. Gefragt sind Zentimeter."], [sonne / 2, "Das ist der Radius. Gefragt ist der Durchmesser."], [sonne * 10, "Das sind Millimeter. Gefragt sind Zentimeter."]],
  };
}
const K1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const weg of [451.5, 500, 600, 750, 903, 1000, 1200, 1500, 1806, 2000, 2500, 3000]) for (const p of PLANETEN.filter((q) => q.name !== "Neptun")) {
    const k = { weg, p }, w = k1Werte(k), F = k1Fehler(k);
    if (verschieden([w.eins / 1e6, ...F.M.map((x) => x[0])], 0.03) && verschieden([w.m, ...F.A.map((x) => x[0])], 1.1) && verschieden([w.sonne, ...F.S.map((x) => x[0])], 0.21)) l.push(k);
  }
  return l;
});
const K1 = {
  schwierigkeit: "komplex",
  titel: "Ein Planetenweg für die Schule",
  abschnitt: "sec-sonnensystem",
  generate() {
    const k = pick(K1_KANDIDATEN()), { weg, p } = k, { eins, m, sonne } = k1Werte(k), F = k1Fehler(k), M = eins / 1e6;
    return {
      promptHtml: `Eine Klasse legt einen Planetenweg an. Die Sonne steht am Anfang, Neptun am Ende, ${num(weg, 1)} m weiter. Neptun ist 4515 Millionen km von der Sonne entfernt, ${p.name} ${num(p.r, 1)} Millionen km. Die Sonne hat 1.392.700 km Durchmesser. Für wie viele Millionen km steht 1 m? Wie weit (in m) ist ${p.name} im Modell von der Sonne entfernt, und welchen Durchmesser (in cm) hat die Sonne?`,
      felder: [
        { name: "1 m steht für … Millionen km", soll: M, toleranz: 0.0101, platzhalter: "Mio. km", hinweis: hinweisAus(F.M, 0.0101) },
        { name: `Abstand ${p.name}–Sonne in m`, soll: m, toleranz: 0.51, platzhalter: "m", hinweis: hinweisAus(F.A, 0.51) },
        { name: "Durchmesser der Sonne in cm", soll: sonne, toleranz: 0.101, platzhalter: "cm", hinweis: hinweisAus(F.S, 0.101) },
      ],
      tipps: [`4515 Millionen km verteilen sich auf ${num(weg, 1)} m.`, "Teile jede Länge durch die Kilometer, für die 1 m steht.", "Für den Durchmesser der Sonne: erst in m, dann mal 100 in cm."],
      musterloesungHtml: `Maßstab: ${bruch("4515 Millionen km", num(weg, 1) + " m")} ≈ <strong>${num(M, 2)} Millionen km</strong> je Meter<br>${p.name}: ${bruch(num(p.r, 1) + " Millionen km", num(M, 2) + " Millionen km je m")} ≈ <strong>${num(m, 1)} m</strong><br>` +
        `Sonne: 1.392.700 km = ${num(D_SONNE / 1e6, 4)} Millionen km; ${bruch(num(D_SONNE / 1e6, 4), num(M, 2))} m ≈ ${num(sonne / 100, 3)} m ≈ <strong>${num(sonne, 1)} cm</strong>`,
    };
  },
};

// ---------- K2: Eine Meldung prüfen ----------

const NAH = [["Mars", 6792, [55.8, 60, 75, 90, 120]], ["Venus", 12104, [40, 45, 60, 80, 100]], ["Jupiter", 142984, [590, 600, 650, 700, 750]], ["Saturn", 120536, [1200, 1250, 1300, 1400, 1500]]];
const W_MOND = (D_MOND / 384400) * 1000;       // Durchmesser : Abstand in Promille — bei Vielfachen kommt es nur auf den Quotienten an
function k2Werte({ d, a }) { return { fach: W_MOND / ((d / (a * 1e6)) * 1000), nah: runde((d * 384400) / D_MOND / 1000, 0) }; }
function k2Fehler({ d, a }) {
  const { fach, nah } = k2Werte({ d, a });
  return {
    V: [[1 / fach, "Umgekehrt: Gefragt ist, wievielmal so groß der Mond wirkt."], [d / D_MOND, "Das vergleicht nur die Durchmesser. Es kommt auf Durchmesser : Abstand an."], [(a * 1e6) / 384400, "Das vergleicht nur die Abstände. Es kommt auf Durchmesser : Abstand an."]],
    N: [[384.4, "In diesem Abstand steht der Mond. Der Planet ist größer und dürfte weiter weg sein."], [(384.4 * D_MOND) / d, "Umgekehrt: Der größere Körper muss weiter weg sein, um gleich groß zu wirken."], [nah * 1000, "Das sind Kilometer. Gefragt sind Tausend km."]],
  };
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [name, d, as] of NAH) for (const a of as) {
    const k = { name, d, a }, w = k2Werte(k), F = k2Fehler(k);
    if (verschieden([w.fach, ...F.V.map((x) => x[0])], 2.1) && verschieden([w.nah, ...F.N.map((x) => x[0])], 4.5)) l.push(k);
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Stimmt die Meldung?",
  abschnitt: "sec-teleskope",
  generate() {
    const k = pick(K2_KANDIDATEN()), { name, d, a } = k, { fach, nah } = k2Werte(k), F = k2Fehler(k);
    return {
      promptHtml: `${pick(["Thomas", "Johannes", "Michael"])} liest im Netz: „Heute Nacht ist der Planet ${name} so groß wie der Vollmond!“ ${name} hat ${num(d)} km Durchmesser und ist ${num(a, 1)} Millionen km entfernt, der Mond hat 3474 km Durchmesser und ist 384.400 km entfernt. Wievielmal so groß wie ${name} wirkt der Mond? Wie weit (in Tausend km) dürfte ${name} nur entfernt sein, damit die Meldung stimmt?`,
      felder: [
        { name: `Der Mond wirkt so vielmal so groß wie ${name}`, soll: fach, toleranz: 1, platzhalter: "-mal", hinweis: hinweisAus(F.V, 1) },
        { name: "nötige Entfernung in Tausend km", soll: (d * 384.4) / D_MOND, toleranz: Math.max(2, 0.002 * nah), platzhalter: "Tausend km", hinweis: hinweisAus(F.N, 2) },
      ],
      tipps: ["Wie groß etwas wirkt, sagt das Verhältnis Durchmesser : Abstand. Rechne es für beide aus und teile.", `Für die nötige Entfernung: ${name} ist ${num(d)} : 3474-mal so groß wie der Mond — und müsste genauso vielmal so weit weg sein.`],
      musterloesungHtml: `Mond: ${bruch("3474 km", "384.400 km")} ≈ ${zehner(D_MOND / 384400, 2)}; ${name}: ${bruch(num(d) + " km", num(a * 1e6) + " km")} ≈ ${zehner(d / (a * 1e6), 2)}<br>Der Mond wirkt ${num(fach, 0)}-mal so groß: <strong>${num(fach, 1)}</strong>. Die Meldung ist falsch.<br>` +
        `Nötige Entfernung: 384,4 Tausend km · ${bruch(num(d), "3474")} ≈ <strong>${num((d * 384.4) / D_MOND, 0)} Tausend km</strong> — statt ${num(a * 1000)} Tausend km`,
    };
  },
};

// ---------- E3: Vorhersage einer Hypothese ----------

// Fallzeit t = √(2 · h : g) und Schwingungsdauer T = 2 · π · √(l : g) wachsen mit der Wurzel: Die Hypothese „proportional“ ist
// falsch, und die Musterlösung sagt, was man wirklich misst. Gerechnet mit g = 9,81 N/kg.
const VERSUCHE = [
  { art: "fall", satz: (n, x0, y0, x) => `${n} lässt eine Stahlkugel fallen. Für ${x0} m braucht sie ${y0} s. Die Hypothese: Die Fallzeit ist proportional zur Höhe. Welche Fallzeit (in s) sagt sie für ${x} m voraus?`,
    je: "so hoch", was: "Fallzeit", wirklich: (x) => Math.sqrt((2 * x) / 9.81), start: [0.5, 1, 1.5, 2], groesse: "die Höhe" },
  { art: "pendel", satz: (n, x0, y0, x) => `${n} misst an einem ${x0} m langen Pendel ${y0} s für eine Schwingung. Die Hypothese: Die Schwingungsdauer ist proportional zur Länge. Welche Dauer (in s) sagt sie für ${x} m Länge voraus?`,
    je: "so lang", was: "Schwingungsdauer", wirklich: (x) => 2 * Math.PI * Math.sqrt(x / 9.81), start: [0.2, 0.25, 0.4, 0.5], groesse: "die Länge" },
];
function e3Fehler({ x0, y0, f, x, wirklich }) {
  return [
    [y0 / f, `Geteilt statt malgenommen: Proportional heißt, ${f}-mal so viel ergibt auch ${f}-mal so viel.`],
    [Math.abs(x0 - 1) < 1e-9 ? NaN : y0 * x, `Mit der neuen Größe selbst malgenommen. Rechne zuerst aus, wievielmal so groß sie ist wie im ersten Versuch.`],
    [y0 + (x - x0), "Addiert: Proportional heißt, dass beide Größen mit demselben Faktor wachsen."],
    [wirklich, "Das misst man wirklich. Gefragt ist aber, was die Hypothese vorhersagt — auch wenn sie falsch ist."],
  ];
}
const E3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const V of VERSUCHE) for (const x0 of V.start) for (const f of [2, 3, 4, 5, 6]) {
    const x = runde(x0 * f, 2), y0 = runde(V.wirklich(x0), 2);
    if (x <= 8) l.push({ V, x0, f, x, y0, wirklich: runde(V.wirklich(x), 2) });
  }
  return l;
});
const E3 = {
  schwierigkeit: "einfach",
  titel: "Was sagt die Hypothese voraus?",
  abschnitt: "sec-erkenntnis",
  generate() {
    const k = ohneKollision(E3_KANDIDATEN(), (k) => werteVon(k.y0 * k.f, e3Fehler(k)), 0.011);
    const { V, x0, f, x, y0, wirklich } = k, soll = y0 * f;
    return {
      promptHtml: V.satz(pick(["Simone", "Caroline", "Johannes", "Michael"]), num(x0), num(y0, 2), num(x)),
      correct: soll, tolerance: 0.0051,
      hinweis: hinweisAus(e3Fehler(k), 0.0051),
      tipps: [`Wievielmal ${V.je} ist der zweite Versuch?`, "Proportional heißt: Beide Größen wachsen mit demselben Faktor."],
      musterloesungHtml: `${num(x)} m : ${num(x0)} m = ${f}, also ${f}-mal ${V.je}. Vorhersage: ${f} · ${num(y0, 2)} s = <strong>${num(soll, 2)} s</strong><br>Gemessen werden etwa ${num(wirklich, 2)} s — die Vorhersage trifft nicht ein, die Hypothese ist widerlegt.`,
    };
  },
};

// ---------- M3: Haarscharf vorbei? ----------

function m3Fehler({ d }) {
  return [
    [0.3844 / d, "Umgekehrt geteilt: Wie oft passt der Abstand des Mondes in den Abstand des Asteroiden?"],
    [(d * 1e6) / 3474, "Durch den Durchmesser des Mondes geteilt. Gemeint ist sein Abstand von der Erde."],
    [d / 384400, "Die Millionen fehlen: Wandle zuerst beide Entfernungen in Kilometer um."],
  ];
}
const M3_KANDIDATEN = spaeter(() => [0.9, 1.2, 1.5, 1.7, 2.1, 2.4, 2.8, 3.2, 3.6, 4.1, 4.6, 5.3, 5.9, 6.4, 7.2].map((d) => ({ d })));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Haarscharf vorbei?",
  abschnitt: ["sec-teleskope", "sec-vorstellen"],
  generate() {
    const k = ohneKollision(M3_KANDIDATEN(), (k) => werteVon((k.d * 1e6) / 384400, m3Fehler(k)), 0.11);
    const { d } = k, x = (d * 1e6) / 384400;
    return {
      promptHtml: `Eine Schlagzeile: „Riesiger Asteroid rast haarscharf an der Erde vorbei!“ Im Text steht: Der Abstand beträgt ${num(d, 1)} Millionen km. ${pick(["Petra", "Thomas", "Caroline"])} sucht für einen Vortrag einen ehrlichen Vergleich. Wievielmal so weit wie der Mond (384.400 km) ist der Asteroid entfernt? Runde auf eine Nachkommastelle.`,
      correct: x, tolerance: 0.0501,
      hinweis: hinweisAus(m3Fehler(k), 0.0501),
      tipps: [`${num(d, 1)} Millionen km sind ${num(d * 1e6)} km.`, "Teile durch den Abstand des Mondes."],
      musterloesungHtml: `${bruch(num(d * 1e6) + " km", "384.400 km")} ≈ <strong>${num(x, 1)}</strong><br>Der Asteroid ist etwa ${num(x, 1)}-mal so weit weg wie der Mond. Für die Astronomie ist das nah, „haarscharf“ ist es nicht.`,
    };
  },
};

// ---------- S3: Ein Vergleich für den Vortrag ----------

const REISE = [["im Auto mit", 100], ["im Schnellzug mit", 250], ["im Flugzeug mit", 900]];
const REISEZIEL = [["zum Mond", 384400, "Tage"], ["zum Mars, wenn er der Erde am nächsten ist,", 55.8e6, "Jahre"], ["zur Venus, wenn sie der Erde am nächsten ist,", 38.3e6, "Jahre"], ["zur Sonne", 149.6e6, "Jahre"]];
function s3Fehler({ s, v, einheit }) {
  const h = s / v, tage = einheit === "Tage";
  return [
    [h, "Das sind Stunden. Ein Tag hat 24 Stunden, ein Jahr 365,25 Tage."],
    [tage ? h / 24 / JAHR : h / 24, tage ? "Das sind Jahre. Gefragt sind Tage." : "Das sind Tage. Gefragt sind Jahre."],
    [tage ? h / 60 : h / JAHR, tage ? "Ein Tag hat 24 Stunden, nicht 60." : "Durch 365,25 geteilt, aber die Stunden noch nicht in Tage umgewandelt."],
  ];
}
const S3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const [wie, v] of REISE) for (const [ziel, s, einheit] of REISEZIEL) l.push({ wie, v, ziel, s, einheit });
  return l;
});
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Ein Vergleich für die Großeltern",
  abschnitt: "sec-vorstellen",
  generate() {
    const wert = (k) => k.s / k.v / 24 / (k.einheit === "Tage" ? 1 : JAHR);
    const k = ohneKollision(S3_KANDIDATEN(), (k) => werteVon(wert(k), s3Fehler(k)), 0.11);
    const { wie, v, ziel, s, einheit } = k, x = wert(k), h = s / v, tage = einheit === "Tage";
    const strecke = s < 1e6 ? `${num(s)} km` : `${num(s / 1e6, 1)} Millionen km`;
    return {
      promptHtml: `${pick(["Simone", "Johannes", "Michael"])} bereitet einen Vortrag für die Großeltern vor und sucht einen Vergleich, den sie sich vorstellen können: Wie viele ${einheit} würde eine Reise ${wie} ${v} km/h ohne Pause ${ziel} dauern? Die Strecke ist ${strecke} lang, ein Jahr hat 365,25 Tage. Runde auf eine Nachkommastelle.`,
      correct: x, tolerance: 0.0501,
      hinweis: hinweisAus(s3Fehler(k), 0.0501),
      tipps: ["Zeit = Weg : Geschwindigkeit. Das ergibt zuerst Stunden.", tage ? "Teile die Stunden durch 24." : "Teile die Stunden durch 24 und die Tage durch 365,25."],
      musterloesungHtml: `${num(s)} km : ${v} km/h ${zeichen(h, 0)} ${num(h, 0)} h<br>${num(h, 0)} h : 24 ≈ ${num(h / 24, tage ? 1 : 0)} d${tage ? "" : ` und ${num(h / 24, 0)} : 365,25 ≈ ${num(x, 1)} a`}, also <strong>${num(x, 1)} ${einheit}</strong><br>Probe: ${num(x, 1)} ${tage ? "" : "· 365,25 "}· 24 h · ${v} km/h ≈ ${num(((runde(x, 1) * (tage ? 1 : JAHR) * 24 * v) / 1e6), 1)} Millionen km`,
    };
  },
};

// ---------- K3: Zwei Hypothesen, eine Messung entscheidet ----------

// Was wirklich proportional und was quadratisch wächst: Fernrohröffnung und Licht, Zeit und Weg beim Rollen aus der Ruhe;
// Zeit und Weg bei gleichbleibender Geschwindigkeit, Kraft und Verlängerung einer Feder.
const STREIT = [
  { hoch: 2, x: "Zeit", ex: "s", y: "Weg", ey: "cm", satz: "Eine Kugel rollt aus der Ruhe eine Rinne hinunter", y1: [5, 10, 15, 20, 25, 30] },
  { hoch: 2, x: "Öffnung", ex: "cm", y: "gemessenes Licht", ey: "Einheiten", satz: "Ein Sensor misst das Licht eines Sterns hinter Fernrohren verschiedener Öffnung", y1: [4, 6, 8, 12, 14, 18] },
  { hoch: 1, x: "Zeit", ex: "s", y: "Weg", ey: "cm", satz: "Eine Spielzeuglok fährt gleichmäßig über eine Schiene", y1: [12, 18, 24, 35, 40, 45] },
  { hoch: 1, x: "Kraft", ex: "N", y: "Verlängerung", ey: "mm", satz: "An eine Schraubenfeder werden Gewichte gehängt", y1: [8, 11, 14, 22, 26, 32] },
];
function k3Fehler({ hoch, y1, f }) {
  const andere = y1 * f ** (3 - hoch), y2 = y1 * 2 ** hoch;
  return [
    [andere, hoch === 2 ? "Das sagt die Hypothese „proportional“ voraus. Bei doppelter Größe hätte sich dann auch der Messwert nur verdoppeln dürfen." : "Das sagt die Hypothese „quadratisch“ voraus. Bei doppelter Größe hätte sich dann der Messwert vervierfachen müssen."],
    [y2 + (f - 2) * (y2 - y1), "Um gleiche Schritte weitergezählt. Das passt nur, wenn der Messwert gleichmäßig wächst — prüfe das an den ersten beiden Messungen."],
    [y2 * f ** hoch, "Vom zweiten Messwert aus gerechnet, aber mit dem Faktor zum ersten. Beziehe beides auf dieselbe Messung."],
  ].map(([w, h], i) => [hoch === 1 && i === 1 ? NaN : w, h]);
}
const K3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const S of STREIT) for (const y1 of S.y1) for (const x1 of [1, 2, 5]) for (const f of [3, 4, 5]) if (!(S.x === "Zeit" && x1 === 5)) l.push({ S, hoch: S.hoch, y1, x1, f });
  return l;
});
const K3 = {
  schwierigkeit: "komplex",
  titel: "Zwei Hypothesen, eine Messung",
  abschnitt: "sec-erkenntnis",
  generate() {
    const k = ohneKollision(K3_KANDIDATEN(), (k) => werteVon(k.y1 * k.f ** k.hoch, k3Fehler(k)), 0.51);
    const { S, hoch, y1, x1, f } = k, y2 = y1 * 2 ** hoch, soll = y1 * f ** hoch, [a, b] = pick([["Thomas", "Petra"], ["Michael", "Caroline"], ["Johannes", "Simone"]]);
    return {
      promptHtml: `${S.satz}. ${a} vermutet: Der Messwert (${S.y}) wächst proportional zur Größe „${S.x}“. ${b} vermutet: Er wächst mit ihrem Quadrat. Gemessen wird: ${x1} ${S.ex} → ${y1} ${S.ey}, ${2 * x1} ${S.ex} → ${y2} ${S.ey}. Welchen Messwert (in ${S.ey}) sagt die Hypothese, die zu beiden Messungen passt, für ${f * x1} ${S.ex} voraus?`,
      correct: soll, tolerance: 0.051,
      hinweis: hinweisAus(k3Fehler(k), 0.051),
      tipps: [`Von ${x1} ${S.ex} auf ${2 * x1} ${S.ex} verdoppelt sich die Größe. Wievielmal so groß wird der Messwert?`, `${f * x1} ${S.ex} ist ${f}-mal so viel wie ${x1} ${S.ex}. Rechne vom ersten Messwert aus.`],
      musterloesungHtml: `${2 * x1} : ${x1} = 2 und ${y2} : ${y1} = ${2 ** hoch}${hoch === 2 ? " = 2 · 2" : ""}. Doppelte Größe, ${hoch === 2 ? "vierfacher" : "doppelter"} Messwert: Es passt die Hypothese von ${hoch === 2 ? b + " (Quadrat)" : a + " (proportional)"}, die andere ist widerlegt.<br>Vorhersage für ${f * x1} ${S.ex}, also ${f}-mal so viel: ${y1} ${S.ey} · ${hoch === 2 ? `${f} · ${f}` : f} = <strong>${num(soll)} ${S.ey}</strong><br>Ob sie stimmt, zeigt erst die nächste Messung.`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
