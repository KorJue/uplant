// Die zwölf Übungsaufgaben zu „Theoretische Grundlagen“ — drei je Stufe:
//   einfach   — Zeigermessgerät ablesen (1); Protokoll ordnen (8); proportional oder antiproportional vorhersagen (6)
//   mittel    — Mittelwert und Messunsicherheit (3); Vorsätze und Zehnerpotenzen (2); Steigung der Ausgleichsgeraden (5)
//   schwierig — Genauigkeit in zwei Messbereichen (1); quadratischer Zusammenhang (6); Messwerte im Stoß (7)
//   komplex   — viele Schwingungen stoppen (3); Pendel vorhersagen (4); den Zusammenhang in einer Tabelle finden (6)
//
// Jeder vorgesehene Fehler hat einen eigenen Wert; fallen zwei zusammen, steht NaN. Gewürfelt wird aus VORHER
// gefilterten Listen — nie durch Verwerfen.

import { num, pick, glatt, spaeter } from "./seite.js?v=1";
import { runde, fest, bruch, hinweisAus, sauber, feld, fett, reihen } from "./gemeinsam.js?v=1";

// ---------- E1: Zeigermessgerät ablesen ----------

const e1Fehler = ({ B, k }) => [
  [k, "Das ist die Nummer des Teilstrichs. Wie viel bedeutet ein Teilstrich in diesem Messbereich?"],
  [k / 30, "Das ist der Anteil am Messbereich. Nimm ihn noch mit dem Messbereich mal."],
  [B - (k * B) / 30, "Von der falschen Seite gezählt: Die Skala beginnt links bei null."],
];
const E1_KANDIDATEN = spaeter(() => sauber([["Spannungsmesser", "Spannung", "V"], ["Strommesser", "Stromstärke", "mA"]].flatMap(([geraet, groesse, e]) => [3, 15, 60, 150, 300].flatMap((B) => Array.from({ length: 25 }, (_, i) => ({ geraet, groesse, e, B, k: i + 4 })))), (k) => [[(k.k * k.B) / 30, e1Fehler(k), 0.05]]));
const E1 = {
  schwierigkeit: "einfach",
  titel: "Den Zeiger ablesen",
  abschnitt: "sec-messen",
  generate() {
    const k = pick(E1_KANDIDATEN()), { geraet, groesse, e, B, k: t } = k, w = (t * B) / 30;
    return {
      promptHtml: `Die Skala eines ${geraet}s hat 30 Teilstriche. Eingestellt ist der Messbereich ${B} ${e}, und der Zeiger steht auf dem ${t}. Teilstrich. Wie groß ist die ${groesse} in ${e}?`,
      correct: w, tolerance: 0.001, hinweis: hinweisAus(e1Fehler(k), 0.001),
      tipps: [`30 Teilstriche bedeuten ${B} ${e}. Wie viel bedeutet einer?`, `${B} ${e} : 30 = ${num(B / 30)} ${e}`],
      musterloesungHtml: `Ein Teilstrich: ${B} ${e} : 30 = ${num(B / 30)} ${e}<br>${t} · ${num(B / 30)} ${e} = <strong>${num(w)} ${e}</strong>`,
    };
  },
};

// ---------- E2: Protokoll ordnen ----------

const PROTOKOLLE = [
  ["an einer Feder", ["Dehnt sich die Feder bei doppelter Kraft doppelt so weit?", "Stativ, Feder, Lineal, sechs Gewichtsstücke zu je 100 g", "Wir hängen nacheinander ein Gewichtsstück mehr an und lesen die Länge ab.", "1 N: 2,0 cm; 2 N: 4,1 cm; 3 N: 6,0 cm", "Kraft geteilt durch Verlängerung ist immer etwa 0,5 N/cm."]],
  ["mit zwei Teebechern", ["Hält ein Deckel den Tee länger warm?", "Zwei gleiche Becher, ein Deckel, zwei Thermometer, heißes Wasser", "Wir füllen in beide Becher 200 ml und messen alle zwei Minuten.", "Nach 10 min: ohne Deckel 58 °C, mit Deckel 67 °C", "Ohne Deckel ist die Temperatur um 9 °C stärker gesunken."]],
  ["mit Drähten", ["Hängt der Widerstand eines Drahts von seiner Länge ab?", "Konstantandraht, Netzgerät, Strommesser, Spannungsmesser, Lineal", "Wir greifen 20 cm, 40 cm und 60 cm Draht ab und messen Strom und Spannung.", "20 cm: 0,50 V und 0,51 A; 40 cm: 0,50 V und 0,25 A", "Bei doppelter Länge ist der Widerstand doppelt so groß."]],
  ["mit einem Ball", ["Springt ein Ball immer auf denselben Anteil der Fallhöhe zurück?", "Tennisball, Maßstab, Handy mit Zeitlupe", "Wir lassen den Ball aus 50 cm, 100 cm und 150 cm fallen und filmen ihn.", "50 cm: 28 cm; 100 cm: 55 cm; 150 cm: 82 cm", "Rücksprunghöhe geteilt durch Fallhöhe ist jedes Mal etwa 0,55."]],
];
const TEILNAMEN = ["Frage", "Material", "Durchführung", "Messwerte", "Auswertung"], alsZahl = (r) => Number(r.join(""));
// `folge[i]` ist die Nummer, unter der Teil i in der Aufgabe steht. Geordnete und umgekehrte Listen sind zu leicht.
const e2Fehler = ({ folge: [a, b, c, d, e] }) => [
  [alsZahl([e, d, c, b, a]), "Das ist die Reihenfolge rückwärts. Ein Protokoll beginnt mit der Frage."],
  [alsZahl([a, b, c, e, d]), "Erst kommen die Messwerte, dann das, was man aus ihnen berechnet."],
  [alsZahl([b, a, c, d, e]), "Die Frage steht vor dem Material: Erst dann weiß man, was man braucht."],
  [alsZahl([a, c, b, d, e]), "Wer den Versuch nachmachen will, legt zuerst das Material bereit."],
];
const E2_KANDIDATEN = spaeter(() => PROTOKOLLE.flatMap(([wo, saetze]) => reihen([1, 2, 3, 4, 5]).filter((r) => !["12345", "54321"].includes(r.join(""))).map((folge) => ({ wo, saetze, folge }))));
const E2 = {
  schwierigkeit: "einfach",
  titel: "Das Protokoll ordnen",
  abschnitt: "sec-protokoll",
  generate() {
    const k = pick(E2_KANDIDATEN()), { wo, saetze, folge } = k, liste = [1, 2, 3, 4, 5].map((nr) => saetze[folge.indexOf(nr)]);
    return {
      promptHtml: `Die fünf Sätze gehören zu einem Versuch ${wo}. Sie stehen durcheinander.<br>${liste.map((s, i) => `(${i + 1}) ${s}`).join("<br>")}<br>Ordne sie so, wie sie im Protokoll stehen, von der Frage bis zur Auswertung. Schreibe die fünf Nummern ohne Abstand hintereinander, für die Folge 5, 4, 3, 2, 1 also 54321.`,
      correct: alsZahl(folge), tolerance: 0.1, hinweis: hinweisAus(e2Fehler(k), 0.1),
      tipps: ["Womit beginnt jeder Versuch?", "Frage → Material → Durchführung → Messwerte → Auswertung"],
      musterloesungHtml: `${saetze.map((s, i) => `${TEILNAMEN[i]}: (${folge[i]}) ${s}`).join("<br>")}<br>Reihenfolge: <strong>${folge.join("")}</strong>`,
    };
  },
};

// ---------- E3: Vorhersagen mit konstantem Quotienten oder Produkt ----------

// Masse zu Volumen nur mit Dichten, die es gibt: Aluminium 2,7, Eisen 7,9 und Kupfer 8,9 g/cm³.
const LAGEN = [
  { prop: true, text: (a, y, b) => `Die Stromstärke in einem Draht ist proportional zur Spannung. Bei ${a} V fließen ${y} mA. Wie viel Milliampere fließen bei ${b} V?`, e: "mA", x: [2, 3, 4, 5, 6, 8, 10, 12], y: [30, 40, 60, 90, 120] },
  { prop: true, text: (a, y, b) => `Die Masse eines Metallstücks ist proportional zum Volumen. ${a} cm³ wiegen ${y} g. Wie viel Gramm wiegen ${b} cm³?`, e: "g", x: [2, 4, 5, 10, 20, 30, 50], y: (a) => [2.7, 7.9, 8.9].map((rho) => runde(rho * a, 1)) },
  { prop: false, text: (a, y, b) => `Bei gleicher Temperatur ist der Druck der Luft in einer Spritze antiproportional zum Volumen. Bei ${a} ml beträgt er ${y} bar. Wie viel Bar sind es bei ${b} ml?`, e: "bar", x: [10, 20, 25, 30, 40, 50, 60], y: [1, 1.2, 1.5, 2] },
  { prop: false, text: (a, y, b) => `Für dieselbe Strecke ist die Fahrzeit antiproportional zur Geschwindigkeit. Mit ${a} km/h dauert die Fahrt ${y} min. Wie viele Minuten sind es mit ${b} km/h?`, e: "min", x: [10, 15, 20, 30, 40, 60], y: [12, 24, 30, 36] },
];
const e3Soll = ({ l, a, y, b }) => (LAGEN[l].prop ? (y * b) / a : (y * a) / b);
const e3Fehler = ({ l, a, y, b }) => [
  [LAGEN[l].prop ? (y * a) / b : (y * b) / a, LAGEN[l].prop ? "Bei proportionalen Größen wächst beides zusammen: Der Quotient bleibt gleich, nicht das Produkt." : "Bei antiproportionalen Größen wird die eine kleiner, wenn die andere wächst: Das Produkt bleibt gleich, nicht der Quotient."],
  [y + (b - a) > 0 ? y + (b - a) : NaN, "Nicht denselben Betrag dazuzählen: Es geht um das Vielfache."],
];
const E3_KANDIDATEN = spaeter(() => sauber(LAGEN.flatMap((L, l) => L.x.flatMap((a) => L.x.filter((b) => b !== a).flatMap((b) => (typeof L.y === "function" ? L.y(a) : L.y).map((y) => ({ l, a, y, b })))).filter((k) => glatt(e3Soll(k), 1))), (k) => [[e3Soll(k), e3Fehler(k), 0.3]]));
const E3 = {
  schwierigkeit: "einfach",
  titel: "Vorhersagen",
  abschnitt: "sec-proportional",
  generate() {
    const k = pick(E3_KANDIDATEN()), { l, a, y, b } = k, L = LAGEN[l], s = e3Soll(k);
    return {
      promptHtml: L.text(a, num(y), b),
      correct: s, tolerance: 0.01, hinweis: hinweisAus(e3Fehler(k), 0.01),
      tipps: [L.prop ? "Proportional: Der Quotient bleibt gleich." : "Antiproportional: Das Produkt bleibt gleich.", L.prop ? `${b} ist ${num(b / a, 3)}-mal so viel wie ${a}.` : `Das Produkt ist ${num(y)} · ${a} = ${num(y * a)}.`],
      musterloesungHtml: L.prop ? `${num(y)} ${L.e} · ${bruch(String(b), String(a))} = <strong>${num(s)} ${L.e}</strong>` : `${num(y)} ${L.e} · ${a} = ${num(y * a)}; ${num(y * a)} : ${b} = <strong>${num(s)} ${L.e}</strong>`,
    };
  },
};

// ---------- M1: Mittelwert und Messunsicherheit ----------

// Abweichungen vom Mittelwert in Hundertsteln; ihre Summe ist null, der Mittelwert also glatt.
const MUSTER = [[-3, 1, 4, -2, 0], [-5, 2, 3, 1, -1], [-4, -1, 6, 2, -3], [5, -2, -6, 0, 3], [7, -4, -1, -3, 1], [-7, 3, 2, 4, -2]];
const m1M = ({ mitte }) => [mitte, [
  [5 * mitte, "Das ist die Summe. Teile noch durch die Anzahl der Messwerte."],
  [(5 * mitte) / 4, "Es sind fünf Messwerte, nicht vier."],
]];
const m1U = ({ muster }) => {
  const d = muster.map((x) => Math.abs(x) / 100), u = Math.max(...d);
  return [u, [[(Math.max(...muster) - Math.min(...muster)) / 100, "Das ist größter minus kleinster Wert. Gefragt ist die größte Abweichung vom Mittelwert."], [runde(d.reduce((a, b) => a + b, 0) / 5, 4), "Das ist die mittlere Abweichung. Gefragt ist die größte."]]];
};
const ZEITEN = [["Simone stoppt fünfmal, wie lange eine Kugel die Rampe hinunterrollt", "s", [1.6, 1.84, 2.15, 2.4, 3.2]], ["Thomas misst fünfmal den Durchmesser einer Kugel", "cm", [1.52, 2.4, 3.05, 4.1]], ["Petra misst fünfmal die Spannung einer Batterie", "V", [1.48, 4.35, 8.9]]];
const M1_KANDIDATEN = spaeter(() => sauber(ZEITEN.flatMap(([wer, e, mitten]) => mitten.flatMap((mitte) => MUSTER.map((muster) => ({ wer, e, mitte, muster })))), (k) => [[...m1M(k), 0.05], [...m1U(k), 0.008]]));
const M1 = {
  schwierigkeit: "mittel",
  titel: "Mittelwert und Messunsicherheit",
  abschnitt: "sec-abweichung",
  generate() {
    const k = pick(M1_KANDIDATEN()), { wer, e, mitte, muster } = k, w = muster.map((x) => runde(mitte + x / 100, 2)), u = Math.max(...muster.map(Math.abs)) / 100;
    const weit = w.reduce((a, b) => (Math.abs(b - mitte) > Math.abs(a - mitte) + 1e-9 ? b : a));
    return {
      promptHtml: `${wer}: ${w.map((x) => `${fest(x, 2)} ${e}`).join("; ")}. Wie groß ist der Mittelwert, und wie groß ist die Messunsicherheit u, also die größte Abweichung eines Werts vom Mittelwert?`,
      felder: [feld("Mittelwert", e, m1M(k), 0.0051), feld("Messunsicherheit u", e, m1U(k), 0.0021)],
      tipps: ["Alle Werte zusammenzählen und durch ihre Anzahl teilen.", "Welcher Wert liegt am weitesten vom Mittelwert weg?"],
      musterloesungHtml: `Summe: ${w.map((x) => fest(x, 2)).join(" + ")} = ${fest(5 * mitte, 2)} ${e}<br>Mittelwert: ${fest(5 * mitte, 2)} ${e} : 5 = <strong>${fest(mitte, 2)} ${e}</strong><br>Am weitesten weg liegt ${fest(weit, 2)} ${e}: u = <strong>${fest(u, 2)} ${e}</strong><br>Ergebnis: (${fest(mitte, 2)} ± ${fest(u, 2)}) ${e}`,
    };
  },
};

// ---------- M2: Vorsätze ----------

const KLEIN = [["Ein Sandkorn ist", "m", "µm", 6], ["Durch eine Leuchtdiode an einer Uhr fließen", "A", "µA", 6], ["Ein Lichtsignal dauert", "s", "ms", 3], ["Die Wellenlänge einer Strahlung beträgt", "m", "nm", 9], ["Ein Sensor liefert eine Spannung von", "V", "mV", 3]];
const KLEIN_ENDE = { m: " groß", A: "", s: "", V: "" };
function komma(mant, e) {                                    // 4,5 · 10⁻⁶ als 0,0000045, ohne Rundungsfehler
  const z = String(mant).replace(".", ""); return `0,${"0".repeat(-e - 1)}${z}`;
}
const m2Exp = ({ e }) => [e, [
  [-e, "Die Zahl ist kleiner als 1: Der Exponent ist negativ."],
  [e + 1, "Zähle die Stellen bis hinter die erste Ziffer, die keine Null ist."],
]];
const m2Wert = ({ mant, e, st }) => [runde(mant * 10 ** (e + st), 6), [
  [runde(mant * 10 ** (e + st - 3), 9), "Um drei Stellen verrutscht: Prüfe, welche Zehnerpotenz zum Vorsatz gehört."],
  [runde(mant * 10 ** (e + st + 3), 6), "Um drei Stellen verrutscht: Prüfe, welche Zehnerpotenz zum Vorsatz gehört."],
  [mant, "Das sind nur die Ziffern. Verschiebe noch das Komma."],
]];
const M2_KANDIDATEN = spaeter(() => sauber(KLEIN.flatMap(([was, e0, e1, st], i) => [1.5, 2.4, 3.2, 4.5, 5.6, 6.5, 7.2, 8.4].flatMap((mant) => [1, 2].map((d) => ({ i, was, e0, e1, st, mant, e: d - st })))), (k) => [[...m2Exp(k), 0.5], [...m2Wert(k), 0.05]]));
const hoch = (e) => `10<sup>−${-e}</sup>`;
const M2 = {
  schwierigkeit: "mittel",
  titel: "Zehnerpotenz und Vorsatz",
  abschnitt: "sec-vorsaetze",
  generate() {
    const k = pick(M2_KANDIDATEN()), { was, e0, e1, st, mant, e } = k, w = runde(mant * 10 ** (e + st), 6);
    return {
      promptHtml: `${was} ${komma(mant, e)} ${e0}${KLEIN_ENDE[e0]}. Schreibe die Zahl als ${num(mant)} · 10<sup>n</sup>: Wie groß ist der Exponent n? Wie viele ${e1} sind es?`,
      felder: [feld("Exponent n", "ganze Zahl", m2Exp(k), 0.1), feld(`Wert in ${e1}`, e1, m2Wert(k), 0.001)],
      tipps: ["Um wie viele Stellen muss das Komma nach rechts, bis es hinter der ersten Ziffer steht?", `1 ${e1} = ${hoch(-st)} ${e0}`],
      musterloesungHtml: `${komma(mant, e)} ${e0} = ${num(mant)} · ${hoch(e)} ${e0}, also n = <strong>${num(e)}</strong><br>1 ${e1} = ${hoch(-st)} ${e0}: ${num(mant)} · ${hoch(e)} ${e0} = ${num(mant)} · 10<sup>${e + st}</sup> ${e1} = <strong>${num(w)} ${e1}</strong>`,
    };
  },
};

// ---------- M3: Steigung der Ausgleichsgeraden (Figur) ----------

// Die Gerade geht durch den Ursprung und durch einen Gitterpunkt; die Messpunkte liegen knapp daneben.
// [Stoff, Dichte in g/cm³, Volumen am ersten Kreuz der Gitterlinien auf der Geraden, größtes Volumen, größte Masse, Gitterabstand der Masse]
const ALLE = [["Glas", 2.5, 8, 20, 80, 20], ["Spiritus", 0.8, 5, 25, 20, 2], ["Salzwasser", 1.2, 10, 25, 32, 4], ["Eichenholz", 0.75, 8, 20, 16, 2], ["Ziegel", 1.8, 10, 25, 48, 6], ["Beton", 2.4, 10, 25, 64, 8], ["Zucker", 1.6, 5, 25, 40, 4], ["Kork", 0.2, 10, 50, 10, 1], ["Styropor", 0.02, 200, 500, 12, 4], ["Glycerin", 1.25, 4, 20, 30, 5]]
  .map(([stoff, rho, vg, vmax, mmax, ms]) => ({ stoff, rho, vg, vmax, mmax, ms }));
const ABW = [0.05, -0.04, 0.03, -0.05, 0.02];                // Abweichung der Messpunkte in Teilen der Höhe des Diagramms
function figur({ stoff, rho, vg, vmax, mmax, ms }) {
  const X = (v) => 46 + (v / vmax) * 250, Y = (m) => 176 - (m / mmax) * 150, t = [], ende = Math.min(vmax, mmax / rho), txt = (x, y, s, a = "middle") => t.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="pf-achsentext">${s}</text>`);
  for (let i = 0; i * ms <= mmax + 1e-9; i++) { const y = Y(i * ms); t.push(`<line x1="46" x2="296" y1="${y.toFixed(2)}" y2="${y.toFixed(2)}" class="pf-gitter" data-wert="${runde(i * ms, 4)}"/>`); txt(40, y + 4, num(i * ms, 2), "end"); }
  for (let i = 0; i <= 5; i++) { const v = (vmax / 5) * i; t.push(`<line x1="${X(v).toFixed(2)}" x2="${X(v).toFixed(2)}" y1="26" y2="176" class="pf-gitter" data-wert-x="${v}"/>`); txt(X(v), 192, num(v)); }
  t.push(`<line x1="46" x2="296" y1="176" y2="176" class="pf-achse"/><line x1="46" x2="46" y1="26" y2="176" class="pf-achse"/>`);
  txt(296, 210, "Volumen V in cm³", "end"); txt(50, 16, `Masse m in g: ${stoff}`, "start");
  t.push(`<line x1="46" y1="176" x2="${X(ende).toFixed(2)}" y2="${Y(rho * ende).toFixed(2)}" class="pf-gerade" data-rolle="gerade"/>`);
  ABW.forEach((a, i) => { const v = (ende * (i + 0.7)) / 5; t.push(`<circle cx="${X(v).toFixed(2)}" cy="${Y(Math.max(0.01 * mmax, rho * v + a * mmax)).toFixed(2)}" r="4.5" class="pf-punkt orange" data-rolle="messpunkt"/>`); });
  return `<svg viewBox="0 0 320 218" width="320" height="218" class="th-flaeche" role="img" aria-label="Messpunkte mit Ausgleichsgerade durch den Ursprung">${t.join("")}</svg>`;
}
const m3D = ({ rho }) => [rho, [[1 / rho, "Umgekehrt: Steigung ist Masse geteilt durch Volumen, also Hochwert geteilt durch Rechtswert."]]];
const m3M = ({ rho, v }) => [rho * v, [[v / rho, "Malnehmen: So viel Gramm je Kubikzentimeter, mal die Zahl der Kubikzentimeter."]]];
const M3_KANDIDATEN = spaeter(() => sauber(ALLE.flatMap((s) => [30, 40, 60, 80, 120, 150, 250].filter((v) => v > s.vmax).map((v) => ({ ...s, v }))), (k) => [[...m3D(k), 0.1], [...m3M(k), 0.5]]));
const M3 = {
  schwierigkeit: "mittel",
  titel: "Die Steigung ablesen",
  abschnitt: "sec-diagramm",
  generate() {
    const k = pick(M3_KANDIDATEN()), { stoff, rho, vg, v } = k;
    return {
      promptHtml: `Johannes hat fünf Stücke aus demselben Stoff gewogen und eine Ausgleichsgerade durch den Ursprung gezogen.<br>${figur(k)}<br>Lies einen Punkt der Geraden ab, der genau auf einem Kreuz der Gitterlinien liegt. Wie groß ist die Steigung, also die Dichte in g/cm³? Welche Masse in Gramm hätten ${v} cm³?`,
      felder: [feld("Dichte", "g/cm³", m3D(k), 0.02 * rho + 0.0005), feld(`Masse von ${v} cm³`, "g", m3M(k), 0.02 * rho * v)],
      tipps: ["Nimm die Gerade, nicht einen der Messpunkte.", "Steigung = Masse : Volumen, beides am selben Punkt der Geraden"],
      musterloesungHtml: `Die Gerade geht zum Beispiel durch ${vg} cm³ und ${num(rho * vg)} g.<br>Dichte: ${num(rho * vg)} g : ${vg} cm³ = <strong>${num(rho)} g/cm³</strong><br>Masse: ${num(rho)} g/cm³ · ${v} cm³ = <strong>${num(rho * v)} g</strong>`,
    };
  },
};

// ---------- S1: Genauigkeit in zwei Messbereichen ----------

const s1P = (B) => ({ U }) => [(100 * B) / 60 / U, [
  [(100 * B) / 30 / U, "Das ist ein ganzer Teilstrich. Ablesen kann man auf einen halben genau."],
  [100 / 60, "Teile durch den Messwert, nicht durch den Messbereich."],
  [B / 60, "Das ist die Genauigkeit in Volt. Gefragt ist, wie viel Prozent des Messwerts das sind."],
]];
const S1_KANDIDATEN = spaeter(() => sauber([[3, 15], [15, 30], [30, 60], [60, 150]].flatMap(([b1, b2]) => [0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8, 0.9].map((q) => ({ b1, b2, U: runde(q * b1, 2) }))), (k) => [[...s1P(k.b1)(k), 0.1], [...s1P(k.b2)(k), 0.1]]));
const S1 = {
  schwierigkeit: "schwierig",
  titel: "Welcher Messbereich ist genauer?",
  abschnitt: "sec-messen",
  generate() {
    const k = pick(S1_KANDIDATEN()), { b1, b2, U } = k, z = (B) => `Messbereich ${B} V: ± ${num(B / 60, 3)} V; ${num(B / 60, 3)} V : ${num(U)} V = ${num(B / 60 / U, 4)} ${fett((100 * B) / 60 / U, 1)} %</strong>`;
    return {
      promptHtml: `Eine Spannung von ${num(U)} V wird zweimal gemessen: im Messbereich ${b1} V und im Messbereich ${b2} V. Die Skala hat 30 Teilstriche, und man kann auf einen halben Teilstrich genau ablesen. Wie viel Prozent des Messwerts macht das jeweils aus? Runde auf eine Stelle nach dem Komma.`,
      felder: [feld(`im Messbereich ${b1} V`, "%", s1P(b1)(k), 0.051), feld(`im Messbereich ${b2} V`, "%", s1P(b2)(k), 0.051)],
      tipps: ["Wie viel Volt sind ein halber Teilstrich? Messbereich geteilt durch 60.", `Diese Genauigkeit durch ${num(U)} V teilen und mal 100 nehmen.`],
      musterloesungHtml: `${z(b1)}<br>${z(b2)}<br>Der kleinere Messbereich ist ${num(b2 / b1)}-mal so genau.`,
    };
  },
};

// ---------- S2: Quadratischer Zusammenhang ----------

// Bremswege zwischen Gefahrbremsung, (v : 10)² : 2, und Faustregel, (v : 10)²; der Stein mit 5 m je s² gerundet.
const QUAD = [
  { text: (a, y, b) => `Der Bremsweg eines Autos ist proportional zum Quadrat der Geschwindigkeit. Mit ${a} km/h ist er ${y} m lang.`, frage: (b) => `Wie lang ist er in Metern mit ${b} km/h?`, groesse: "Geschwindigkeit", e: "m", x: [20, 30, 40, 50], y: (a) => [0.5, 0.75, 1].map((c) => runde(c * (a / 10) ** 2, 2)) },
  { text: (a, y, b) => `Ein fallender Stein legt einen Weg zurück, der proportional zum Quadrat der Zeit ist. In ${a} s sind es ${y} m.`, frage: (b) => `Wie viele Meter sind es in ${b} s?`, groesse: "Zeit", e: "m", x: [0.2, 0.4, 0.5, 0.6], y: (a) => [runde(5 * a * a, 2)] },
  { text: (a, y, b) => `Die Leistung eines Heizdrahts ist proportional zum Quadrat der Spannung. Bei ${a} V sind es ${y} W.`, frage: (b) => `Wie viel Watt sind es bei ${b} V?`, groesse: "Spannung", e: "W", x: [2, 4, 5, 6, 10], y: () => [3, 5, 8, 12] },
];
const s2K = ({ q }) => [q * q, [[q, "So oft steckt der alte Wert im neuen. Weil es um das Quadrat geht, nimm diese Zahl noch mit sich selbst mal."], [2 * q === q * q ? NaN : 2 * q, "Quadrat heißt: mit sich selbst malnehmen, nicht verdoppeln."]]];
const s2Y = ({ q, y }) => [q * q * y, [[q * y, "Das gilt für proportionale Größen. Hier wächst es mit dem Quadrat."], [2 * q === q * q ? NaN : 2 * q * y, "Quadrat heißt: mit sich selbst malnehmen, nicht verdoppeln."]]];
const S2_KANDIDATEN = spaeter(() => sauber(QUAD.flatMap((Q, l) => Q.x.flatMap((a) => Q.y(a).flatMap((y) => [2, 3, 1.5, 2.5, 4].map((q) => ({ l, a, y, q, b: runde(a * q, 3) }))))).filter((k) => glatt(k.q * k.q * k.y, 2) && !(k.l === 0 && k.b > 130)), (k) => [[...s2K(k), 0.2], [...s2Y(k), 0.1]]));
const S2 = {
  schwierigkeit: "schwierig",
  titel: "Doppelt so schnell, viermal so weit",
  abschnitt: "sec-proportional",
  generate() {
    const k = pick(S2_KANDIDATEN()), { l, a, y, q, b } = k, Q = QUAD[l];
    return {
      promptHtml: `${Q.text(num(a), num(y))} Wievielmal so groß wird der Wert, wenn die ${Q.groesse} von ${num(a)} auf ${num(b)} steigt? ${Q.frage(num(b))}`,
      felder: [feld("Vielfaches", "-mal", s2K(k), 0.011), feld("neuer Wert", Q.e, s2Y(k), 0.011)],
      tipps: [`${num(b)} : ${num(a)} = ${num(q)}`, "Diese Zahl mit sich selbst malnehmen."],
      musterloesungHtml: `${num(b)} : ${num(a)} = ${num(q)}; ${num(q)}² = <strong>${num(q * q)}</strong>-mal so viel<br>${num(q * q)} · ${num(y)} ${Q.e} = <strong>${num(q * q * y)} ${Q.e}</strong>`,
    };
  },
};

// ---------- S3: Messwerte während eines Vorgangs ----------

const VORGANG = [["Ein Tischtennisball berührt den Schläger", 1, 2], ["Ein Fußball berührt den Fuß", 8, 10, 12], ["Ein Hammer trifft den Nagel", 2, 4], ["Ein Blitzlicht leuchtet", 2, 5]];
const s3N = ({ d, r }) => [(d * r) / 1000, [[d * r, "Die Dauer steht in Millisekunden. Rechne sie erst in Sekunden um."], [r / d, "Malnehmen: So viele Messwerte je Sekunde, mal die Dauer in Sekunden."]]];
const s3R = ({ d, z }) => [(1000 * z) / d, [[z / d, "Das sind Messwerte je Millisekunde. Gefragt ist die Zahl je Sekunde."], [d * z, "Teilen: So viele Messwerte verteilen sich auf die Dauer des Vorgangs."]]];
const S3_KANDIDATEN = spaeter(() => sauber(VORGANG.flatMap(([was, ...D]) => D.flatMap((d) => [500, 1000, 2000, 2500, 4000].flatMap((r) => [20, 40, 50].map((z) => ({ was, d, r, z }))))).filter((k) => glatt((k.d * k.r) / 1000) && glatt((1000 * k.z) / k.d) && (k.d * k.r) / 1000 < k.z), (k) => [[...s3N(k), 0.5], [...s3R(k), 5]]));
const S3 = {
  schwierigkeit: "schwierig",
  titel: "Wie oft muss der Computer messen?",
  abschnitt: "sec-computer",
  generate() {
    const k = pick(S3_KANDIDATEN()), { was, d, r, z } = k;
    return {
      promptHtml: `${was} nur ${d} ms lang. Ein Sensor misst ${num(r)}-mal je Sekunde. Wie viele Messwerte fallen in diese Zeit? Wie oft je Sekunde müsste er messen, damit es ${z} Messwerte sind?`,
      felder: [feld("Messwerte in dieser Zeit", "Messwerte", s3N(k), 0.1), feld("nötige Messungen je Sekunde", "Messungen", s3R(k), 1)],
      tipps: [`${d} ms = ${num(d / 1000)} s`, `${z} Messwerte in ${num(d / 1000)} s: Wie viele wären es in einer ganzen Sekunde?`],
      musterloesungHtml: `${num(r)} · ${num(d / 1000)} s = <strong>${num((d * r) / 1000)}</strong> Messwerte<br>${z} : ${num(d / 1000)} s = <strong>${num((1000 * z) / d)}</strong> Messungen je Sekunde`,
    };
  },
};

// ---------- K1: viele Schwingungen auf einmal ----------

const k1T = ({ n, t }) => [t / n, [[t, "Das ist die Zeit für alle Schwingungen zusammen."], [n / t, "Umgekehrt: Zeit geteilt durch die Zahl der Schwingungen."]]];
const k1U = ({ n, u }) => [(1000 * u) / n, [[1000 * u, "Der Fehler beim Stoppen verteilt sich auf alle Schwingungen."], [u / n, "Das sind Sekunden. Gefragt sind Millisekunden."]]];
const k1N = ({ u, ziel }) => [(1000 * u) / ziel, [[(1000 * u) / ziel / 10, "Um den Faktor zehn verrechnet. Mach die Probe: Abweichung beim Stoppen geteilt durch deine Zahl."], [u * ziel, "Teilen: Wievielmal passt die verlangte Genauigkeit in die Abweichung beim Stoppen?"]]];
const K1_KANDIDATEN = spaeter(() => sauber([5, 10, 20].flatMap((n) => [1.2, 1.35, 1.42, 1.64, 1.8, 2.1, 2.46].flatMap((T) => [0.1, 0.2, 0.3].flatMap((u) => [2, 2.5, 4, 5].map((ziel) => ({ n, t: runde(n * T, 2), u, ziel }))))).filter((k) => glatt((1000 * k.u) / k.ziel) && (1000 * k.u) / k.ziel > k.n), (k) => [[...k1T(k), 0.05], [...k1U(k), 0.5], [...k1N(k), 0.5]]));
const K1 = {
  schwierigkeit: "komplex",
  titel: "Viele Schwingungen auf einmal",
  abschnitt: "sec-abweichung",
  generate() {
    const k = pick(K1_KANDIDATEN()), { n, t, u, ziel } = k;
    return {
      promptHtml: `${n} Schwingungen eines Pendels dauern zusammen ${num(t)} s. Beim Stoppen von Hand liegt man insgesamt bis zu ${num(u)} s daneben. Wie lange dauert eine Schwingung? Auf wie viele Millisekunden genau kennt man ihre Dauer? Wie viele Schwingungen muss man auf einmal stoppen, damit sie auf ${num(ziel)} ms genau bekannt ist?`,
      felder: [feld("Dauer einer Schwingung", "s", k1T(k), 0.0051), feld("Genauigkeit", "ms", k1U(k), 0.1), feld("nötige Schwingungen", "Schwingungen", k1N(k), 0.1)],
      tipps: ["Die Zeit und die Abweichung verteilen sich beide auf alle Schwingungen.", `${num(u)} s = ${num(1000 * u)} ms`],
      musterloesungHtml: `T = ${num(t)} s : ${n} = <strong>${num(t / n)} s</strong><br>Genauigkeit: ${num(1000 * u)} ms : ${n} = <strong>${num((1000 * u) / n)} ms</strong><br>Nötig: ${num(1000 * u)} ms : ${num(ziel)} ms = <strong>${num((1000 * u) / ziel)}</strong> Schwingungen<br>Probe: ${num(1000 * u)} ms : ${num((1000 * u) / ziel)} = ${num(ziel)} ms ✓`,
    };
  },
};

// ---------- K2: aus dem Gesetz vorhersagen ----------

const k2L = ({ l, q }) => [q * q * l, [[q * l, `Das reicht nicht: Für ${q}-mal so lange Schwingungen muss das Pendel ${q} · ${q}-mal so lang sein.`], [l / (q * q), "Ein kürzeres Pendel schwingt schneller, nicht langsamer."]]];
const k2T = ({ T, r }) => [T / r, [[T / (r * r), `Die Länge ist durch ${r * r} geteilt. Die Schwingungsdauer wird dann nur durch ${r} geteilt.`], [T * r, "Ein kürzeres Pendel schwingt schneller: Die Schwingungsdauer wird kleiner."]]];
const K2_KANDIDATEN = spaeter(() => sauber([0.2, 0.25, 0.3, 0.36, 0.4, 0.45, 0.5, 0.6].flatMap((l) => [2, 3, 4].flatMap((q) => [2, 3].map((r) => ({ l, q, r, T: runde(2.006 * Math.sqrt(l), 2) })))).filter((k) => k.q * k.q * k.l <= 8), (k) => [[...k2L(k), 0.05], [...k2T(k), 0.02]]));
const K2 = {
  schwierigkeit: "komplex",
  titel: "Aus dem Gesetz vorhersagen",
  abschnitt: ["sec-hypothese", "sec-proportional"],
  generate() {
    const k = pick(K2_KANDIDATEN()), { l, q, r, T } = k, l2 = l / (r * r);
    return {
      promptHtml: `Für kleine Auslenkungen gilt: Ein viermal so langes Pendel schwingt doppelt so lange, ein neunmal so langes dreimal so lange. Ein Pendel von ${num(l)} m Länge hat die Schwingungsdauer ${fest(T, 2)} s. Wie lang muss ein Pendel in Metern sein, das ${q}-mal so lange für eine Schwingung braucht? Welche Schwingungsdauer hat ein Pendel, das nur ein ${r === 2 ? "Viertel" : "Neuntel"} so lang ist wie das erste? Runde die Zeit auf zwei Stellen nach dem Komma.`,
      felder: [feld("Länge", "m", k2L(k), 0.0051), feld("Schwingungsdauer", "s", k2T(k), 0.0051)],
      tipps: ["Zweimal so lange: 2 · 2-mal so lang. Und dreimal so lange?", `Ein ${r === 2 ? "Viertel" : "Neuntel"} der Länge: Welche Zahl mal sich selbst ergibt ${r * r}?`],
      musterloesungHtml: `${q}-mal so lange Schwingung braucht ${q} · ${q} = ${q * q}-mal die Länge: ${q * q} · ${num(l)} m = <strong>${num(q * q * l)} m</strong><br>Ein ${r === 2 ? "Viertel" : "Neuntel"} der Länge (${num(l2, 3)} m): ${fest(T, 2)} s : ${r} ${fett(T / r, 2)} s</strong>`,
    };
  },
};

// ---------- K3: Welcher Zusammenhang steckt in der Tabelle? ----------

const ARTEN = [
  { name: "y : x", f: (c, x) => c * x, satz: "proportional", c: [1.5, 2.4, 2.5, 3.5, 4.5, 6] },
  { name: "y · x", f: (c, x) => c / x, satz: "antiproportional", c: [24, 36, 48, 60, 72, 120] },
  { name: "y : x²", f: (c, x) => c * x * x, satz: "proportional zum Quadrat von x", c: [0.5, 1.5, 2, 2.5, 3, 4.5] },
];
const k3C = ({ art, c, X }) => {
  const a = X[0], y = ARTEN[art].f(c, a), w = [y / a, y * a, y / (a * a)], text = "Diese Zahl ergibt sich nur in der ersten Spalte. Prüfe, ob sie auch in den anderen Spalten herauskommt.";
  return [c, w.flatMap((v, i) => (i === art ? [] : [[v, text]]))];
};
const k3Y = ({ art, c, X, z }) => {
  const a = X[2], y = ARTEN[art].f(c, a), m = [(y * z) / a, (y * a) / z, (y * z * z) / (a * a)], text = ["So rechnet man bei proportionalen Größen. Hier ist ein anderer Wert konstant.", "So rechnet man bei antiproportionalen Größen. Hier ist ein anderer Wert konstant.", "So rechnet man, wenn y mit dem Quadrat von x wächst. Hier ist ein anderer Wert konstant."];
  return [ARTEN[art].f(c, z), m.flatMap((v, i) => (i === art ? [] : [[v, text[i]]]))];
};
const K3_KANDIDATEN = spaeter(() => sauber(ARTEN.flatMap((A, art) => A.c.flatMap((c) => [[2, 3, 4], [2, 4, 6], [2, 4, 5], [3, 4, 6]].flatMap((X) => [8, 10, 12].map((z) => ({ art, c, X, z }))))).filter((k) => [...k.X, k.z].every((x) => glatt(ARTEN[k.art].f(k.c, x), 2))), (k) => [[...k3C(k), 0.1], [...k3Y(k), 0.1]]));
const K3 = {
  schwierigkeit: "komplex",
  titel: "Welcher Zusammenhang ist das?",
  abschnitt: "sec-proportional",
  generate() {
    const k = pick(K3_KANDIDATEN()), { art, c, X, z } = k, A = ARTEN[art], y = X.map((x) => A.f(c, x));
    return {
      promptHtml: `Zu drei Werten von x wurde y gemessen: ${X.map((x, i) => `x = ${x}: y = ${num(y[i], 2)}`).join("; ")}. Prüfe, ob y : x, y · x oder y : x² immer gleich ist. Wie groß ist dieser gleiche Wert? Welches y gehört zu x = ${z}?`,
      felder: [feld("gleich bleibender Wert", "", k3C(k), 0.011), feld(`y bei x = ${z}`, "", k3Y(k), 0.011)],
      tipps: ["Rechne alle drei für jede Spalte aus. Nur eine Zeile bleibt gleich.", art === 1 ? "Wenn x wächst, wird y kleiner." : "Wenn x doppelt so groß wird: Wird y doppelt oder viermal so groß?"],
      musterloesungHtml: `${A.name}: ${X.map((x, i) => (art === 0 ? `${num(y[i], 2)} : ${x}` : art === 1 ? `${num(y[i], 2)} · ${x}` : `${num(y[i], 2)} : ${x * x}`)).join(" = ")} = <strong>${num(c)}</strong>, also ist y ${A.satz === "proportional" ? "proportional zu x" : A.satz === "antiproportional" ? "antiproportional zu x" : A.satz}.<br>x = ${z}: y = ${art === 0 ? `${num(c)} · ${z}` : art === 1 ? `${num(c)} : ${z}` : `${num(c)} · ${z}²`} = <strong>${num(A.f(c, z), 2)}</strong>`,
    };
  },
};

export const AUFGABEN = [E1, E2, E3, M1, M2, M3, S1, S2, S3, K1, K2, K3];
