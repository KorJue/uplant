// Die zwölf Übungsaufgaben zu „Aggregatzustände“ — drei je Stufe: die Kelvin-Skala aus Abschnitt 2, die
// Energie je Kilogramm aus Abschnitt 3 und das Volumen von Wasser und Eis aus Abschnitt 4 (die Teilchenbewegung und die Energiemulde sind Modelle zum Verstehen,
// nicht zum Rechnen; K1 verbindet Energie und Bindung):
//   einfach   — Celsius und Kelvin (Abschnitt 2); Wasser erwärmen; Volumen von Wasser um 4 °C (Abschnitt 4)
//   mittel    — Eis erwärmen und schmelzen; Wasser erwärmen und verdampfen; die Flasche im Gefrierfach (Abschnitt 4)
//   schwierig — wie viel Eis? (Umkehr, mit Probe); welche Endtemperatur? (Umkehr, mit Probe); wie viel
//               Wasser darf hinein? (Umkehr, mit Probe, Abschnitt 4)
//   komplex   — Dampf kondensiert und schmilzt Eis (ohne die optionale Bindungsenergie, Abschnitt 5); Schmelzdauer auf der
//               Herdplatte; das Steigrohr (Abschnitt 4)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen oder trifft einer die Lösung,
// steht an der Stelle NaN (siehe CLAUDE.md, „Die Kollisionsprüfung“). Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, trifft, ohneKollision, glatt, spaeter } from "./seite.js?v=3";

// Energie je Kilogramm (kJ) und je Kilogramm und Kelvin (kJ/K) — wie in der Tabelle der Seite.
const C_EIS = 2.1, Q_S = 334, C_W = 4.19, Q_V = 2256;
const T0 = 273.15;
const K = (theta) => theta + T0;
const TOL = 0.0051;                          // ein auf zwei Stellen gerundeter Wert
const r2 = (x) => Math.round(x * 100) / 100;
const zwei = (x) => num(r2(x), 2);
const RUNDEN = `<br><span class="progress-note">Runde auf zwei Nachkommastellen.</span>`;
const hinweisAus = (liste, tol = TOL) => (roh, w) => (liste.find(([x]) => Number.isFinite(x) && trifft(w, x, tol + 1e-9)) || [0, ""])[1];
const TABELLE = "Eis erwärmen 2,1 kJ je kg und K, schmelzen 334 kJ je kg, Wasser erwärmen 4,19 kJ je kg und K, verdampfen 2256 kJ je kg";

// ---------- E1: Celsius und Kelvin ----------

const E1 = {
  schwierigkeit: "einfach",
  titel: "Celsius und Kelvin",
  abschnitt: "sec-kelvin",
  generate() {
    const nachKelvin = Math.random() < 0.5;
    if (nachKelvin) {
      // Nicht 0 °C: Dort fiele ϑ − 273,15 mit −273,15 zusammen, und nichts wäre zu rechnen.
      const theta = pick([-196, -78, -40, -18, -5, 15, 20, 37, 60, 100, 180, 250]);
      const T = K(theta);
      const fehler = [[theta - T0, "Falsche Richtung: Kelvin-Werte sind größer als Celsius-Werte. T = ϑ + 273,15 K."], [theta + 273, "Fast — genau gilt T = ϑ + 273,15 K. Mit 273 rechnet man nur überschlagsweise."]];
      return {
        promptHtml: `Rechne ${num(theta)} °C in Kelvin um.`,
        correct: T, tolerance: 0.001,
        hinweis: hinweisAus(fehler, 0.001),
        tipps: ["Der absolute Nullpunkt liegt bei −273,15 °C = 0 K.", "T = ϑ + 273,15 K"],
        musterloesungHtml: `T = ${num(theta)} + 273,15 = <strong>${num(T, 2)} K</strong>`,
      };
    }
    const T = pick([4.15, 77.15, 195.15, 253.15, 288.15, 300, 310.15, 373.15, 400, 500]);
    const theta = T - T0;
    const fehler = [[T + T0, "Falsche Richtung: Celsius-Werte sind kleiner als Kelvin-Werte. ϑ = T − 273,15 °C."], [T - 273, "Fast — genau gilt ϑ = T − 273,15 °C."]];
    return {
      promptHtml: `Rechne ${num(T, 2)} K in Grad Celsius um.`,
      correct: r2(theta), tolerance: 0.001,
      hinweis: hinweisAus(fehler, 0.001),
      tipps: ["0 K ist −273,15 °C; ein Kelvin-Schritt ist so groß wie ein Grad Celsius.", "ϑ = T − 273,15 °C"],
      musterloesungHtml: `ϑ = ${num(T, 2)} − 273,15 = <strong>${num(theta, 2)} °C</strong>`,
    };
  },
};

// ---------- E2: Wasser erwärmen ----------

function e2Fehler({ m, t1, t2 }) {
  return [
    [m * C_W * t2, `ΔT ist der Temperaturunterschied: ${num(t2)} °C − ${num(t1)} °C = ${num(t2 - t1)} K — nicht die Endtemperatur.`],
    // Bei 1 kg ist die Energie für 1 kg die Lösung — dort kein eigener Fehler, sonst fiele 1 kg aus dem Vorrat.
    [m === 1 ? NaN : C_W * (t2 - t1), "Das ist die Energie für 1 kg. Mit der Masse malnehmen."],
    [m * C_W, "Das ist die Energie für 1 K. Die Temperatur steigt aber um ΔT — malnehmen mit ΔT."],
    [m * C_EIS * (t2 - t1), "2,1 kJ je kg und K gelten für Eis. Für Wasser sind es 4,19 kJ je kg und K."],
  ];
}
const E2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]) for (const t1 of [10, 12, 15, 20]) for (const t2 of [40, 50, 60, 80, 100]) {
    if (glatt(m * C_W * (t2 - t1), 2)) l.push({ m, t1, t2 });
  }
  return l;
});
const E2 = {
  schwierigkeit: "einfach",
  titel: "Wasser erwärmen",
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(E2_KANDIDATEN(), (v) => [v.m * C_W * (v.t2 - v.t1), ...e2Fehler(v).map((x) => x[0])], 0.02);
    const { m, t1, t2 } = v, dT = t2 - t1, Q = m * C_W * dT;
    return {
      promptHtml: `${num(m, 1)} kg Wasser werden von ${num(t1)} °C auf ${num(t2)} °C erwärmt. Wie viel Energie (in kJ) ist dafür nötig? Um 1 kg Wasser um 1 K zu erwärmen, braucht man 4,19 kJ.`,
      correct: r2(Q), tolerance: TOL,
      hinweis: hinweisAus(e2Fehler(v)),
      tipps: [`Erst die Temperaturänderung: ${num(t2)} °C − ${num(t1)} °C.`, "Q = m · 4,19 kJ je kg und K · ΔT"],
      musterloesungHtml: `ΔT = ${num(t2)} °C − ${num(t1)} °C = ${num(dT)} K<br>Q = ${num(m, 1)} · 4,19 · ${num(dT)} kJ = <strong>${zwei(Q)} kJ</strong>`,
    };
  },
};

// ---------- M1: Eis erwärmen und schmelzen ----------

function m1Fehler({ m, t1 }) {
  const d = -t1;
  return [
    [m * Q_S, `Das Eis muss erst von ${num(t1)} °C auf 0 °C erwärmt werden, bevor es schmelzen kann.`],
    [m * C_EIS * d, "Damit ist das Eis erst bei 0 °C — geschmolzen ist es noch nicht. Die Energie zum Schmelzen kommt dazu."],
    [m * (C_W * d + Q_S), "Bis 0 °C ist es noch Eis: 2,1 kJ je kg und K, nicht 4,19 wie bei Wasser."],
    [m * (Q_S - C_EIS * d), `Von ${num(t1)} °C auf 0 °C ist eine Erwärmung um ${num(d)} K — die Energie dafür kommt dazu, sie wird nicht abgezogen.`],
  ];
}
const M1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]) for (const t1 of [-25, -20, -18, -15, -12, -10, -8, -5]) {
    if (glatt(m * (C_EIS * -t1 + Q_S), 2)) l.push({ m, t1 });
  }
  return l;
});
const M1 = {
  schwierigkeit: "mittel",
  titel: "Eis aus der Kühltruhe",
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(M1_KANDIDATEN(), (v) => [v.m * (C_EIS * -v.t1 + Q_S), ...m1Fehler(v).map((x) => x[0])], 0.02);
    const { m, t1 } = v, d = -t1, Q1 = m * C_EIS * d, Q2 = m * Q_S;
    return {
      promptHtml: `${num(m, 1)} kg Eis kommen mit ${num(t1)} °C aus der Kühltruhe. Wie viel Energie (in kJ) braucht man, bis das ganze Eis zu Wasser von 0 °C geschmolzen ist? (${TABELLE})`,
      correct: r2(Q1 + Q2), tolerance: TOL,
      hinweis: hinweisAus(m1Fehler(v)),
      tipps: ["Zwei Schritte: Erst das Eis auf 0 °C erwärmen, dann schmelzen.", `Erwärmen um ${num(d)} K: m · 2,1 kJ je kg und K · ${num(d)} K; Schmelzen: m · 334 kJ je kg.`],
      musterloesungHtml: `Eis erwärmen: ${num(m, 1)} · 2,1 · ${num(d)} kJ = ${zwei(Q1)} kJ<br>Schmelzen: ${num(m, 1)} · 334 kJ = ${zwei(Q2)} kJ<br>Zusammen: <strong>${zwei(Q1 + Q2)} kJ</strong>`,
    };
  },
};

// ---------- M2: Wasser zum Kochen bringen und verdampfen ----------

function m2Fehler({ m, t1 }) {
  const d = 100 - t1;
  return [
    [m * Q_V, `Das Wasser muss erst von ${num(t1)} °C auf 100 °C erwärmt werden, bevor es verdampft.`],
    [m * C_W * d, "Damit siedet das Wasser erst — verdampft ist es noch nicht. Die Energie zum Verdampfen kommt dazu."],
    [m * (C_W * d + Q_S), "334 kJ je kg braucht das Schmelzen. Zum Verdampfen sind es 2256 kJ je kg."],
    [m * (C_W * 100 + Q_V), `Das Wasser hat schon ${num(t1)} °C: Es wird nur um ${num(d)} K erwärmt.`],
  ];
}
const M2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.2, 0.25, 0.4, 0.5, 0.75, 1, 1.5, 2]) for (const t1 of [10, 15, 20, 25, 30, 40]) {
    if (glatt(m * (C_W * (100 - t1) + Q_V), 2)) l.push({ m, t1 });
  }
  return l;
});
const M2 = {
  schwierigkeit: "mittel",
  titel: "Der Topf kocht leer",
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(M2_KANDIDATEN(), (v) => [v.m * (C_W * (100 - v.t1) + Q_V), ...m2Fehler(v).map((x) => x[0])], 0.02);
    const { m, t1 } = v, d = 100 - t1, Q1 = m * C_W * d, Q2 = m * Q_V;
    return {
      promptHtml: `In einem Topf stehen ${num(m, 2)} kg Wasser von ${num(t1)} °C auf dem Herd. Wie viel Energie (in kJ) ist nötig, bis das ganze Wasser verdampft ist? (${TABELLE})`,
      correct: r2(Q1 + Q2), tolerance: TOL,
      hinweis: hinweisAus(m2Fehler(v)),
      tipps: ["Zwei Schritte: Erst bis zur Siedetemperatur 100 °C erwärmen, dann verdampfen.", `Erwärmen um ${num(d)} K: m · 4,19 kJ je kg und K · ${num(d)} K; Verdampfen: m · 2256 kJ je kg.`],
      musterloesungHtml: `Erwärmen: ${num(m, 2)} · 4,19 · ${num(d)} kJ = ${zwei(Q1)} kJ<br>Verdampfen: ${num(m, 2)} · 2256 kJ = ${zwei(Q2)} kJ<br>Zusammen: <strong>${zwei(Q1 + Q2)} kJ</strong>`,
    };
  },
};

// ---------- S1: Wie viel Eis? (Umkehraufgabe mit Probe) ----------

function s1Fehler({ Q, t2 }) {
  const je = Q_S + C_W * t2;
  return [
    [Q / Q_S, `334 kJ je kg reichen nur zum Schmelzen. Das Schmelzwasser soll aber noch auf ${num(t2)} °C kommen: Je Kilogramm braucht man 334 kJ + 4,19 · ${num(t2)} kJ.`],
    [Q * je, "Rückwärts wird geteilt: m = Q : (Energie je Kilogramm)."],
    [Q / (C_W * t2), "Das Eis muss erst schmelzen — die 334 kJ je kg kommen dazu."],
  ];
}
const S1_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]) for (const t2 of [10, 20, 25, 30, 40, 50]) {
    const Q = m * (Q_S + C_W * t2);
    if (glatt(Q, 2)) l.push({ m, t2, Q: r2(Q) });
  }
  return l;
});
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Wie viel Eis?",
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(S1_KANDIDATEN(), (v) => [v.m, ...s1Fehler(v).map((x) => x[0])], 0.02);
    const { m, t2, Q } = v, je = Q_S + C_W * t2;
    return {
      promptHtml: `Mit ${num(Q, 2)} kJ wird Eis von 0 °C geschmolzen und das Schmelzwasser auf ${num(t2)} °C erwärmt. Wie viel Kilogramm Eis waren es? (${TABELLE})`,
      correct: m, tolerance: TOL,
      hinweis: hinweisAus(s1Fehler(v)),
      tipps: [`Erst die Energie für 1 kg: schmelzen und dann um ${num(t2)} K erwärmen.`, "m = Q : (Energie je Kilogramm)"],
      musterloesungHtml: `Je Kilogramm: 334 kJ + 4,19 · ${num(t2)} kJ = ${num(je, 2)} kJ<br>m = ${num(Q, 2)} kJ : ${num(je, 2)} kJ je kg = <strong>${num(m, 2)} kg</strong><br>` +
        `<em>Probe:</em> ${num(m, 2)} · (334 + 4,19 · ${num(t2)}) = ${num(m * je, 2)} kJ ✓`,
    };
  },
};

// ---------- S2: Welche Endtemperatur? (Umkehraufgabe mit Probe) ----------

function s2Fehler({ m, t1, Q }) {
  const dT = Q / (m * C_W);
  return [
    [dT, `Das ist die Temperaturänderung. Das Wasser hatte vorher schon ${num(t1)} °C — die Erwärmung kommt dazu.`],
    // Bei 1 kg fallen beide Masse-Fehler auf die Lösung — dort NaN, sonst fiele 1 kg aus dem Vorrat.
    [m === 1 ? NaN : t1 + Q / C_W, "Die Masse fehlt: Die Energie verteilt sich auf alle Kilogramm, ΔT = Q : (m · 4,19)."],
    [m === 1 ? NaN : t1 + (Q * m) / C_W, "Durch die Masse wird geteilt, nicht malgenommen: Mehr Wasser wird weniger warm."],
    [t1 + Q / (m * C_EIS), "2,1 kJ je kg und K gelten für Eis. Für Wasser sind es 4,19 kJ je kg und K."],
  ];
}
const S2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.5, 1, 1.5, 2, 2.5, 3, 4]) for (const t1 of [10, 12, 15, 18, 20]) for (const dT of [20, 25, 30, 40, 45, 50, 60]) {
    const Q = m * C_W * dT;
    if (t1 + dT < 100 && glatt(Q, 2)) l.push({ m, t1, dT, Q: r2(Q) });
  }
  return l;
});
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Wie warm wird das Wasser?",
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(S2_KANDIDATEN(), (v) => [v.t1 + v.dT, ...s2Fehler(v).map((x) => x[0])], 0.02);
    const { m, t1, dT, Q } = v;
    return {
      promptHtml: `${num(m, 1)} kg Wasser von ${num(t1)} °C bekommen ${num(Q, 2)} kJ Energie. Welche Temperatur (in °C) hat das Wasser danach? Um 1 kg Wasser um 1 K zu erwärmen, braucht man 4,19 kJ.`,
      correct: t1 + dT, tolerance: TOL,
      hinweis: hinweisAus(s2Fehler(v)),
      tipps: ["Erst die Temperaturänderung: ΔT = Q : (m · 4,19 kJ je kg und K).", `Dann zur Anfangstemperatur ${num(t1)} °C addieren.`],
      musterloesungHtml: `ΔT = ${num(Q, 2)} kJ : (${num(m, 1)} kg · 4,19 kJ je kg und K) = ${num(dT)} K<br>ϑ = ${num(t1)} °C + ${num(dT)} K = <strong>${num(t1 + dT)} °C</strong><br>` +
        `<em>Probe:</em> ${num(m, 1)} · 4,19 · ${num(dT)} = ${num(m * C_W * dT, 2)} kJ ✓`,
    };
  },
};

// ---------- K1: Dampf schmilzt Eis ----------

function k1Fehler({ mD }) {
  return [
    [(mD * Q_S) / Q_V, "Verhältnis umgedreht: Kondensieren setzt viel mehr Energie frei (2256 kJ je kg), als das Schmelzen braucht (334 kJ je kg) — es schmilzt also MEHR Eis, als Dampf kondensiert."],
    [mD, "Nicht gleich viel: Kondensieren setzt je Kilogramm 2256 kJ frei, Schmelzen braucht nur 334 kJ."],
    [mD * Q_V, "Das ist die frei werdende Energie in kJ. Gefragt ist, wie viel Kilogramm Eis sie schmilzt: durch 334 kJ je kg teilen."],
    [(mD * (Q_V + C_W * 100)) / Q_S, "Der Dampf kondensiert nur zu Wasser von 100 °C — dass es danach abkühlt, verlangt die Aufgabe nicht."],
  ];
}
const K1_KANDIDATEN = spaeter(() => [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5, 2].map((mD) => ({ mD })));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Dampf schmilzt Eis",
  // Gehört zu Abschnitt 3, nicht zur Bindungsenergie (5): Die ist optional, und nichts Pflichtiges darf sie
  // verlangen. Die Begründung in der Musterlösung kommt mit dem Teilchenmodell aus Abschnitt 1 aus.
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(K1_KANDIDATEN(), (v) => [(v.mD * Q_V) / Q_S, ...k1Fehler(v).map((x) => x[0])], 0.02);
    const { mD } = v, Q = mD * Q_V, mE = Q / Q_S;
    return {
      promptHtml: `${num(mD, 2)} kg Wasserdampf von 100 °C kondensieren zu Wasser von 100 °C. Die frei werdende Energie wird vollständig an Eis von 0 °C abgegeben. Wie viel Kilogramm Eis kann sie schmelzen? (${TABELLE})` + RUNDEN,
      correct: r2(mE), tolerance: TOL,
      hinweis: hinweisAus(k1Fehler(v)),
      tipps: ["Beim Kondensieren wird genauso viel Energie frei, wie das Verdampfen gebraucht hat: 2256 kJ je kg.", "Diese Energie durch 334 kJ je kg teilen — so viel Kilogramm Eis schmelzen."],
      musterloesungHtml: `Frei beim Kondensieren: ${num(mD, 2)} · 2256 kJ = ${num(Q, 2)} kJ<br>Geschmolzenes Eis: ${num(Q, 2)} kJ : 334 kJ je kg ≈ <strong>${zwei(mE)} kg</strong><br>` +
        `Warum so viel? Beim Verdampfen werden die Teilchen ganz voneinander getrennt und fliegen danach frei durch den Raum. Beim Schmelzen lösen sie sich nur aus dem Gitter und bleiben dicht beieinander. Deshalb setzt Kondensieren je Kilogramm fast siebenmal so viel Energie frei, wie Schmelzen braucht.`,
    };
  },
};

// ---------- K2: Schmelzen auf der Herdplatte ----------

function k2Fehler({ m, t1, t2, P }) {
  const qE = m * C_EIS * -t1, qS = m * Q_S, qW = m * C_W * t2;
  return [
    [(qS + qW) / P, `Das Eis muss erst von ${num(t1)} °C auf 0 °C erwärmt werden.`],
    [(qE + qW) / P, "Das Schmelzen fehlt — und es braucht den größten Teil der Energie."],
    [(qE + qS) / P, `Das Schmelzwasser soll noch auf ${num(t2)} °C kommen: Die Energie dafür fehlt.`],
    [qE + qS + qW, `Das ist die Energie in kJ. Gefragt ist die Zeit: Die Platte liefert ${num(P)} kJ je Minute, also durch ${num(P)} teilen.`],
    [(qE + qS + qW) * P, "Malgenommen statt geteilt: Die Zeit ist die Energie geteilt durch die Energie je Minute."],
  ];
}
const K2_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.5, 1, 1.5, 2]) for (const t1 of [-20, -15, -10]) for (const t2 of [10, 20, 30, 40]) for (const P of [20, 25, 30, 40, 50, 60]) {
    const t = (m * (C_EIS * -t1 + Q_S + C_W * t2)) / P;
    if (glatt(t, 2)) l.push({ m, t1, t2, P });
  }
  return l;
});
const K2 = {
  schwierigkeit: "komplex",
  titel: "Schmelzen auf der Herdplatte",
  abschnitt: "sec-uebergaenge",
  generate() {
    const v = ohneKollision(K2_KANDIDATEN(), (v) => [(v.m * (C_EIS * -v.t1 + Q_S + C_W * v.t2)) / v.P, ...k2Fehler(v).map((x) => x[0])], 0.02);
    const { m, t1, t2, P } = v, qE = m * C_EIS * -t1, qS = m * Q_S, qW = m * C_W * t2, Q = qE + qS + qW;
    return {
      promptHtml: `In einem Topf liegen ${num(m, 1)} kg Eis von ${num(t1)} °C. Die Herdplatte gibt ${num(P)} kJ je Minute an den Topfinhalt ab. Wie viele Minuten dauert es, bis Wasser von ${num(t2)} °C im Topf ist? (${TABELLE})`,
      correct: r2(Q / P), tolerance: TOL,
      hinweis: hinweisAus(k2Fehler(v)),
      tipps: ["Drei Schritte: Eis auf 0 °C erwärmen, schmelzen, Wasser erwärmen — die Energien addieren.", `Dann die Zeit: Energie : ${num(P)} kJ je Minute.`],
      musterloesungHtml: `Eis erwärmen: ${num(m, 1)} · 2,1 · ${num(-t1)} kJ = ${zwei(qE)} kJ<br>Schmelzen: ${num(m, 1)} · 334 kJ = ${zwei(qS)} kJ<br>Wasser erwärmen: ${num(m, 1)} · 4,19 · ${num(t2)} kJ = ${zwei(qW)} kJ<br>` +
        `Zusammen ${zwei(Q)} kJ; Zeit: ${zwei(Q)} kJ : ${num(P)} kJ je Minute = <strong>${zwei(Q / P)} min</strong>`,
    };
  },
};

// ---------- E3: Wasser um 4 °C ----------

// 1 kg Wasser nimmt 1000 ml und so viele mm³ ein, bei 0 °C bis 12 °C — wie auf der Seite (Abschnitt 4).
const WASSER_MM3 = [157, 98, 57, 33, 25, 33, 57, 96, 149, 216, 297, 392, 500];
const e3Fehler = ({ t1, t2 }) => {
  const a = WASSER_MM3[t1], b = WASSER_MM3[t2];
  return [
    [a - b, b < a ? "Das Vorzeichen fehlt: Das Volumen wird kleiner, also gehört ein Minus vor die Zahl. ΔV = Volumen nachher − Volumen vorher." : "Falsch herum abgezogen: ΔV = Volumen nachher − Volumen vorher. Hier wird das Volumen größer."],
    [a + b, "Gefragt ist der Unterschied der beiden Volumen, nicht ihre Summe."],
    [t2 - t1, "Das ist die Temperaturänderung. Gefragt ist, wie sich das Volumen ändert."],
  ];
};
const E3_KANDIDATEN = spaeter(() => {
  const l = [];
  // Gleiches Volumen (3 °C und 5 °C, 2 °C und 6 °C) bleibt draußen: Dort wäre das falsche Vorzeichen nicht zu erkennen.
  for (let t1 = 0; t1 < 12; t1++) for (let t2 = t1 + 1; t2 <= 12; t2++) if (WASSER_MM3[t1] !== WASSER_MM3[t2]) l.push({ t1, t2 });
  return l;
});
const E3 = {
  schwierigkeit: "einfach",
  titel: "Wasser um 4 °C",
  abschnitt: "sec-grenzen",
  generate() {
    const v = ohneKollision(E3_KANDIDATEN(), (v) => [WASSER_MM3[v.t2] - WASSER_MM3[v.t1], ...e3Fehler(v).map((x) => x[0])]);
    const { t1, t2 } = v, a = WASSER_MM3[t1], b = WASSER_MM3[t2];
    return {
      promptHtml: `1 kg Wasser nimmt bei ${num(t1)} °C ein Volumen von 1000 ml + ${num(a)} mm³ ein und bei ${num(t2)} °C ein Volumen von 1000 ml + ${num(b)} mm³. Um wie viele mm³ ändert sich das Volumen, wenn man das Wasser von ${num(t1)} °C auf ${num(t2)} °C erwärmt? (Wird es kleiner, gib eine negative Zahl ein.)`,
      correct: b - a, tolerance: 0.001,
      hinweis: hinweisAus(e3Fehler(v), 0.001),
      tipps: ["Die 1000 ml sind beide Male gleich — vergleiche nur die mm³ dahinter.", "ΔV = Volumen nachher − Volumen vorher"],
      musterloesungHtml: `ΔV = ${num(b)} mm³ − ${num(a)} mm³ = <strong>${num(b - a)} mm³</strong><br>` +
        (b < a ? "Das Volumen wird kleiner, obwohl das Wasser wärmer wird: die Anomalie des Wassers." : t1 >= 4 ? "Über 4 °C dehnt sich Wasser beim Erwärmen aus wie andere Stoffe." : "Bis 4 °C zieht sich das Wasser zusammen, danach dehnt es sich aus — hier überwiegt das Ausdehnen."),
    };
  },
};

// ---------- M3: Die Flasche im Gefrierfach ----------

const EIS_FAKTOR = 1.09;                    // Eis braucht rund 1,09-mal so viel Platz wie das Wasser, aus dem es entsteht
const m3Fehler = ({ V }) => [
  [V * (EIS_FAKTOR - 1), "Das ist nur, was dazukommt. Gefragt ist das ganze Volumen des Eises."],
  [V / EIS_FAKTOR, "Geteilt statt malgenommen: Eis braucht mehr Platz als das Wasser, nicht weniger."],
  [V * (2 - EIS_FAKTOR), "Beim Gefrieren wird das Volumen größer, nicht kleiner: 9 % kommen dazu."],
  [V, "Die Teilchen bleiben gleich viele, aber im Eis bilden sie ein weites Gitter mit Löchern: Das Volumen wird größer."],
];
const M3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let V = 100; V <= 2000; V += 50) l.push({ V });
  return l;
});
const M3 = {
  schwierigkeit: "mittel",
  titel: "Die Flasche im Gefrierfach",
  abschnitt: "sec-grenzen",
  generate() {
    const v = ohneKollision(M3_KANDIDATEN(), (v) => [v.V * EIS_FAKTOR, ...m3Fehler(v).map((x) => x[0])], 0.02);
    const { V } = v, E = V * EIS_FAKTOR;
    return {
      promptHtml: `Eine Flasche mit ${num(V)} ml Wasser liegt im Gefrierfach. Wasser braucht nach dem Gefrieren 1,09-mal so viel Platz. Welches Volumen (in ml) hat das Eis?`,
      correct: r2(E), tolerance: TOL,
      hinweis: hinweisAus(m3Fehler(v)),
      tipps: ["Braucht Eis mehr oder weniger Platz als Wasser?", "Volumen des Eises = Volumen des Wassers · 1,09"],
      musterloesungHtml: `${num(V)} ml · 1,09 = <strong>${zwei(E)} ml</strong><br>Das Eis braucht ${zwei(E - V)} ml mehr als das Wasser — war die Flasche voll, platzt sie.`,
    };
  },
};

// ---------- S3: Wie viel Wasser darf hinein? (Umkehraufgabe mit Probe) ----------

const s3Fehler = ({ F }) => [
  [F * EIS_FAKTOR, "Malgenommen statt geteilt: Das Wasser muss weniger sein als der Platz in der Dose, damit das Eis hineinpasst."],
  [F - F * (EIS_FAKTOR - 1), "9 % vom Volumen der Dose abzuziehen trifft es nicht genau: Die 9 % kommen auf das Wasser dazu, nicht auf die Dose. Teile durch 1,09."],
  [F, "Dann ist die Dose schon mit Wasser voll — beim Gefrieren wird es mehr."],
  [F - F / EIS_FAKTOR, "So viel muss oben frei bleiben. Gefragt ist, wie viel Wasser hineindarf."],
];
const S3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (let V = 100; V <= 2000; V += 50) { const F = V * EIS_FAKTOR; if (glatt(F, 1)) l.push({ V, F: Math.round(F * 10) / 10 }); }
  return l;
});
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie viel Wasser darf hinein?",
  abschnitt: "sec-grenzen",
  generate() {
    const v = ohneKollision(S3_KANDIDATEN(), (v) => [v.V, ...s3Fehler(v).map((x) => x[0])], 0.02);
    const { V, F } = v;
    return {
      promptHtml: `In eine Dose passen genau ${num(F, 1)} ml. Wasser braucht nach dem Gefrieren 1,09-mal so viel Platz. Wie viel ml Wasser darf man höchstens einfüllen, damit das Eis noch in die Dose passt?`,
      correct: V, tolerance: TOL,
      hinweis: hinweisAus(s3Fehler(v)),
      tipps: ["Das Eis darf höchstens so viel Platz brauchen, wie in der Dose ist.", "Volumen des Wassers · 1,09 = Volumen der Dose — rückwärts wird geteilt."],
      musterloesungHtml: `${num(F, 1)} ml : 1,09 = <strong>${num(V)} ml</strong><br><em>Probe:</em> ${num(V)} ml · 1,09 = ${num(V * EIS_FAKTOR, 1)} ml ✓`,
    };
  },
};

// ---------- K3: Das Steigrohr ----------

const k3Fehler = ({ m, A, t1, t2 }) => {
  const a = WASSER_MM3[t1], b = WASSER_MM3[t2], u = WASSER_MM3[4], h = (m * (b - a)) / A;
  return [
    [-h, "Falsch herum: Steht der Spiegel nachher höher, ist die Zahl positiv, sonst negativ. Rechne Volumen nachher − Volumen vorher."],
    // Der ganze Weg auf dem Rohr: erst hinunter bis 4 °C, dann hinauf.
    [(m * (a - u + b - u)) / A, "Das ist der ganze Weg des Spiegels, erst hinunter bis 4 °C und dann hinauf. Gefragt ist nur, wo er am Ende im Vergleich zum Anfang steht."],
    [m === 1 ? NaN : (b - a) / A, `Das gilt für 1 kg. Im Kolben sind aber ${num(m, 1)} kg Wasser.`],
    [m * (b - a), "Das ist die Änderung des Volumens in mm³. Die Höhe bekommst du, wenn du durch die Querschnittsfläche teilst."],
    [(m * (b - u)) / A, `Der Anfang liegt bei ${num(t1)} °C, nicht bei 4 °C.`],
  ];
};
const K3_KANDIDATEN = spaeter(() => {
  const l = [];
  for (const m of [0.5, 1, 2, 3]) for (const A of [4, 5, 10, 20]) for (const t1 of [0, 1, 2, 3]) for (let t2 = 5; t2 <= 12; t2++) {
    if (WASSER_MM3[t1] !== WASSER_MM3[t2] && glatt((m * (WASSER_MM3[t2] - WASSER_MM3[t1])) / A, 2)) l.push({ m, A, t1, t2 });
  }
  return l;
});
const K3 = {
  schwierigkeit: "komplex",
  titel: "Das Steigrohr",
  abschnitt: "sec-grenzen",
  generate() {
    const v = ohneKollision(K3_KANDIDATEN(), (v) => [(v.m * (WASSER_MM3[v.t2] - WASSER_MM3[v.t1])) / v.A, ...k3Fehler(v).map((x) => x[0])], 0.02);
    const { m, A, t1, t2 } = v, a = WASSER_MM3[t1], b = WASSER_MM3[t2], dV = m * (b - a), h = dV / A;
    return {
      promptHtml: `In einem Kolben mit Steigrohr sind ${num(m, 1)} kg Wasser. Es wird von ${num(t1)} °C auf ${num(t2)} °C erwärmt. Jedes Kilogramm nimmt bei ${num(t1)} °C 1000 ml + ${num(a)} mm³ ein, bei 4 °C 1000 ml + ${num(WASSER_MM3[4])} mm³ und bei ${num(t2)} °C 1000 ml + ${num(b)} mm³. Das Rohr hat eine Querschnittsfläche von ${num(A)} mm². Um wie viele mm steht der Wasserspiegel am Ende höher als am Anfang? (Steht er tiefer, gib eine negative Zahl ein.)`,
      correct: r2(h), tolerance: TOL,
      hinweis: hinweisAus(k3Fehler(v)),
      tipps: ["Nur Anfang und Ende zählen: Um wie viele mm³ ändert sich das Volumen von 1 kg — und von allen?", "Höhe = Volumenänderung in mm³ : Querschnittsfläche in mm²"],
      musterloesungHtml: `Für 1 kg: ${num(b)} mm³ − ${num(a)} mm³ = ${num(b - a)} mm³<br>Für ${num(m, 1)} kg: ${num(m, 1)} · ${b < a ? `(${num(b - a)})` : num(b - a)} mm³ = ${num(dV, 1)} mm³<br>Höhe: ${num(dV, 1)} mm³ : ${num(A)} mm² = <strong>${zwei(h)} mm</strong><br>` +
        `Dazwischen war der Spiegel tiefer: Bei 4 °C braucht das Wasser am wenigsten Platz.`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
