// Liest Zahlengleichungen aus einem Fließtext und rechnet sie nach: „3,2 N − 1,9 N = 1,3 N“, „1,3 N : 9,81 N/kg ≈ 0,133 kg = 133 g“.
//
// Die Prüfungen der Arbeitsblätter rechnen die markierten Ergebnisse (data-wert) nach. Was davor steht, ist dagegen abgeschriebener
// Text — ändert jemand einen Messwert, bleibt „3,2 N − 1,9 N“ stehen und passt nicht mehr zum Ergebnis daneben. Genau das fängt
// diese Datei ab. Jede Einheit wird mit ihrem Faktor zur Grundeinheit mitgerechnet, deshalb stimmt auch 0,133 kg = 133 g.
//
// Ein Stück Text zählt nur als Gleichung, wenn links und rechts von = oder ≈ nichts als Zahlen, Einheiten, Klammern und
// Rechenzeichen stehen. Formeln mit Buchstaben (F = D · s) werden übergangen; gerechnet wird ab der ersten Zahl.

"use strict";

const VOR = { n: 1e-9, µ: 1e-6, m: 1e-3, c: 1e-2, d: 1e-1, "": 1, k: 1e3, M: 1e6, G: 1e9 };
const FAKTOR = { "%": 0.01, "°C": 1, K: 1, "°": 1, min: 60, h: 3600, l: 1e-3, ml: 1e-6, t: 1e3, bar: 1e5, Wh: 3600, kWh: 3.6e6, MWh: 3.6e9, "€": 1, ct: 0.01, a: 1, d: 1 };
for (const e of ["m", "s", "A", "V", "N", "W", "J", "Hz", "Ω", "C", "Pa"]) for (const [v, f] of Object.entries(VOR)) if (!(v + e in FAKTOR)) FAKTOR[v + e] = f;
Object.assign(FAKTOR, { kg: 1, g: 1e-3, mg: 1e-6, "hPa": 100 });
for (const [v, f] of [["m", 1e-3], ["c", 1e-2], ["d", 1e-1], ["", 1], ["k", 1e3]]) { FAKTOR[`${v}m²`] = f ** 2; FAKTOR[`${v}m³`] = f ** 3; }
FAKTOR["s²"] = 1;
const NAMEN = Object.keys(FAKTOR).sort((a, b) => b.length - a.length).map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
const EINHEIT = new RegExp(`^(${NAMEN})(?:/\\(?(${NAMEN})(?:\\s?·\\s?(${NAMEN}))?\\)?)?(?![\\p{L}\\d²³/])`, "u");
const ZAHL = /^(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d+)?/;

function zerlege(text) {                                     // Text → Stücke aus Zahlen, Einheiten, Klammern, Rechenzeichen
  const laeufe = [[]];
  for (let i = 0; i < text.length;) {
    const rest = text.slice(i), lauf = laeufe[laeufe.length - 1], davor = text[i - 1] || " ";
    if (/^\s/.test(rest)) { i++; continue; }
    let m;
    if ((m = rest.match(ZAHL)) && !/[\p{L}\d,]/u.test(davor) && !/^[\p{L}]/u.test(rest.slice(m[0].length).replace(EINHEIT, ""))) {
      const s = m[0], wert = parseFloat(s.replace(/\./g, "").replace(",", ".")), st = (s.split(",")[1] || "").length;
      if (lauf.length && ["zahl", "einheit"].includes(lauf[lauf.length - 1].art)) laeufe.push([]);
      laeufe[laeufe.length - 1].push({ art: "zahl", wert, stelle: 10 ** -st, text: s }); i += s.length; continue;
    }
    if ((m = rest.match(EINHEIT)) && lauf.length && (lauf[lauf.length - 1].art === "zahl" || lauf[lauf.length - 1].z === ")")) {
      const f = FAKTOR[m[1]] / (m[2] ? FAKTOR[m[2]] * (m[3] ? FAKTOR[m[3]] : 1) : 1);
      lauf.push({ art: "einheit", wert: f, text: m[0] }); i += m[0].length; continue;
    }
    if (rest[0] === ":" && !/\s/.test(davor)) { laeufe.push([]); i++; continue; }      // „Ein Teilstrich: 3 V : 30“ — der erste Doppelpunkt ist Satzzeichen
    if (/^[()·:+−=≈²]/.test(rest)) { lauf.push({ art: "zeichen", z: rest[0], text: rest[0] }); i++; continue; }
    laeufe.push([]); i++;
  }
  return laeufe;
}
function rechne(st) {                                        // ein Ausdruck ohne = und ≈; null, wenn er keiner ist
  let i = 0;
  const z = (x) => st[i] && st[i].z === x && ++i;
  function wert() {
    let w;
    if (z("(")) { w = summe(); if (w === null || !z(")")) return null; } else if (st[i] && st[i].art === "zahl") w = st[i++].wert; else return null;
    if (st[i] && st[i].art === "einheit") w *= st[i++].wert;
    if (z("²")) w *= w;
    return w;
  }
  function produkt() { let w = wert(); while (w !== null) { if (z("·")) { const b = wert(); w = b === null ? null : w * b; } else if (z(":")) { const b = wert(); w = b === null ? null : w / b; } else break; } return w; }
  function summe() { let w = produkt(); while (w !== null) { if (z("+")) { const b = produkt(); w = b === null ? null : w + b; } else if (z("−")) { const b = produkt(); w = b === null ? null : w - b; } else break; } return w; }
  const w = summe(); return i === st.length ? w : null;
}

// Liefert { gezaehlt, falsch: [„…“] }. Rechts von ≈ zählt die angezeigte Stellenzahl, bei = muss es genau stimmen.
function pruefeGleichungen(text) {
  let gezaehlt = 0; const falsch = [];
  for (const lauf of zerlege(text.replace(/\u00a0|\u202f/g, " "))) {
    const seiten = [[]], arten = [];
    for (const t of lauf) if (t.z === "=" || t.z === "≈") { arten.push(t.z); seiten.push([]); } else seiten[seiten.length - 1].push(t);
    const als = (s) => s.map((t) => t.text).join(" ");
    for (let k = 0; k < arten.length; k++) {
      // Die schließende Klammer der Teilaufgabe fällt weg: „b) 3 V : 30 =“. Beginnt es mit einem Rechenzeichen, stand davor etwas,
      // das hier niemand liest (½, √, π, ein Buchstabe) — dann ist es keine reine Zahlengleichung.
      let L = seiten[k]; while (L.length && L[0].z === ")") L = L.slice(1);
      const R = seiten[k + 1], a = rechne(L), b = rechne(R);
      if (a === null || b === null || (L.length < 3 && R.length < 3 && L.every((t) => t.art !== "einheit"))) continue;
      gezaehlt++;
      const zahl = R.find((t) => t.art === "zahl"), faktor = R.filter((t) => t.art === "einheit").reduce((p, t) => p * t.wert, 1), nurZahl = R.filter((t) => t.art === "zahl").length === 1;
      const spiel = arten[k] === "≈" ? (nurZahl ? 0.5001 * zahl.stelle * faktor : 0.01 * Math.abs(b)) : 1e-9 * Math.max(1e-12, Math.abs(b));
      if (Math.abs(a - b) > spiel) falsch.push(`${als(L)} ${arten[k]} ${als(R)}`);
    }
  }
  return { gezaehlt, falsch };
}

module.exports = { pruefeGleichungen };
