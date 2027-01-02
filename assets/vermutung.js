// Erst vermuten, dann messen, dann auswerten — der Weg über eine Hypothese (Vorgabe des Projektinhabers, zuerst auf den
// Physikseiten). Aus einem Abschnitt „Erklärung, Experiment, Merksatz“ wird damit:
//
//   1. VERMUTEN:  Eine Frage und drei bis vier Vermutungen, die eine Messung widerlegen kann. Typische Fehlvorstellungen stehen
//                 dabei. Solange nichts gewählt ist, ist das Experiment zu sehen, aber nicht zu bedienen.
//   2. MESSEN:    Zur Vermutung gehört eine Vorhersage. Einstellungen kommen mit einem Knopf als Zeile ins Protokoll. Ausgewertet
//                 wird erst, wenn es genug faire Vergleiche gibt: nur die Größe der Vermutung ist verschieden, alles andere gleich.
//   3. AUSWERTEN: „Gestützt“ oder „widerlegt“ entscheidet zuerst die Schülerin, dann stellt die Seite Vorhersage und Messwerte
//                 nebeneinander. Das Urteil kommt IMMER aus den notierten Messwerten, nie aus einer Liste der richtigen Vermutungen.
//
// Der Merksatz steht im Aufklappteil <details class="vermutung-ergebnis"> darunter: Er geht auf, sobald eine Vermutung gestützt ist.
// Wer nur nachschlagen will, klappt ihn selbst auf oder wählt „Ohne Vermutung weiter“; beides gibt auch das Experiment frei.
//
// Eine widerlegte Vermutung ist kein Fehler. Deshalb gibt es hier weder ✗ noch Rot, und die Knöpfe heißen nicht .quiz-opt: Die
// Selbsteinschätzung zählt Kontrollfragen und Aufgaben mit, Vermutungen nicht.
//
// Aufbau im HTML (die Reihenfolge ist fest):
//   <div class="vermutung" id="vm-saite"></div>
//   <div class="widget"> … das Experiment … </div>
//   <div class="vermutung-protokoll" id="vm-saite-protokoll"></div>
//   <details class="vermutung-ergebnis">
//     <summary><span class="auf">Ergebnis ansehen</span><span class="zu">Ergebnis zuklappen</span></summary> … Merksatz, Beispiel, Achtung …
//   </details>
//
// mountVermutung(id, o) mit
//   frage        die Frage an das Experiment
//   groessen     was man einstellt:  { l: { name: "die Länge", spalte: "Länge", zeige: (m) => `${m.l} cm` }, … } — der Zahlenwert m.l ordnet
//   werte        was man misst:      { f: { name: "Frequenz", spalte: "Frequenz", zeige: (m) => `${m.f} Hz` }, … }
//   messen()     die eingestellte Messung { l, z, f, … }, eine Liste davon oder { fehlt: "warum es noch nichts zu notieren gibt" }
//   vermutungen  [{ text, vorhersage, groesse, misst, noetig, stimmt(a, b) }]: `noetig` Messungen, in denen nur `groesse` verschieden
//                ist (ohne Angabe 2); stimmt(a, b) sagt, ob das Paar zur Vermutung passt, a hat den kleineren Wert der Größe.
//                Statt stimmt geht reihe(r): r sind alle Messungen einer fairen Reihe (für „jedes Mal gleich viel“, das sieht man keinem Paar an).
//                Statt groesse bis stimmt auch pruefe(messungen) → { fehlt } oder { gestuetzt, belege: [Nummern ab 0], satz, fazit }; `fazit`
//                ersetzt „Bewiesen ist sie damit nicht …“, wo der Versuch wirklich alle Fälle geprüft hat.
//   beiAenderung wird nach jeder Änderung gerufen — die Zeichnung zeigt zum Beispiel nur, was schon gemessen ist, bis frei() gilt
// Rückgabe: { frei(), messungen() }. frei() ist wahr, sobald das Ergebnis einmal offen war.

const PLATZ = 12;                    // mehr Zeilen liest niemand mehr; vorher leert man das Protokoll

export const liste = (w) => (w.length < 2 ? w.join("") : `${w.slice(0, -1).join(", ")} und ${w[w.length - 1]}`);

// Alle fairen Reihen zu einer Größe: Nummern der Messungen, in denen alle anderen Größen gleich sind, nach der Größe geordnet.
export function faireReihen(messungen, groesse, groessen) {
  const gruppen = new Map();
  messungen.forEach((m, i) => {
    const rest = Object.keys(groessen).filter((g) => g !== groesse).map((g) => m[g]).join("|");
    if (!gruppen.has(rest)) gruppen.set(rest, []);
    gruppen.get(rest).push(i);
  });
  return [...gruppen.values()].map((r) => r.sort((i, j) => messungen[i][groesse] - messungen[j][groesse]));
}

function neu(tag, attrs, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "html") e.innerHTML = v;
    else if (v !== false && v !== null) e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kinder) if (k !== null && k !== undefined) e.append(k);
  return e;
}
const schritt = (nr, text) => neu("p", { class: "vm-schritt" }, neu("span", { class: "vm-nr" }, String(nr)), ` ${text}`);

export function mountVermutung(id, o) {
  const kopf = document.getElementById(id), unten = document.getElementById(`${id}-protokoll`), abschnitt = kopf.closest("section");
  const widget = abschnitt.querySelector(".widget"), ergebnis = abschnitt.querySelector("details.vermutung-ergebnis");
  const spalten = [...Object.values(o.groessen), ...Object.values(o.werte)];
  const schluessel = (m) => Object.keys(o.groessen).map((g) => m[g]).join("|");
  const urteile = o.vermutungen.map(() => null);             // je Vermutung: null, "gestuetzt" oder "widerlegt"
  let wahl = null, messungen = [], befund = null, geurteilt = null, meldung = "", frei = false;

  // ---- Auswerten: fair vergleichen und mit der Vermutung zusammenhalten ----
  function pruefe(v) {
    if (v.pruefe) return v.pruefe(messungen);
    const noetig = v.noetig || 2, g = o.groessen[v.groesse], w = o.werte[v.misst];
    const reihen = faireReihen(messungen, v.groesse, o.groessen), lang = reihen.reduce((a, r) => (r.length > a.length ? r : a), []);
    if (lang.length < noetig) {
      const kern = `Für deine Vermutung darf nur ${g.name} verschieden sein, alles andere bleibt gleich. Du brauchst ${noetig} solche Messungen${lang.length ? ` und hast erst ${lang.length}` : ""}.`;
      const [a, b] = messungen.slice(-2), n = messungen.length;
      const anders = b ? Object.keys(o.groessen).filter((k) => a[k] !== b[k]) : [];
      return { fehlt: kern + (anders.length > 1 ? ` Von Messung ${n - 1} zu ${n} hast du mehreres geändert: ${liste(anders.map((k) => o.groessen[k].name))}.` : "") };
    }
    if (v.reihe) {
      const gegen = reihen.find((r) => r.length >= noetig && !v.reihe(r.map((i) => messungen[i]))), r = gegen || lang;
      return { gestuetzt: !gegen, belege: r, satz: beleg(r, g, w) };
    }
    // Ein einziges Paar, das nicht passt, widerlegt die Vermutung; sonst stützt sie die längste Reihe.
    for (const r of reihen) for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++)
      if (!v.stimmt(messungen[r[i]], messungen[r[j]])) return { gestuetzt: false, belege: [r[i], r[j]], satz: beleg([r[i], r[j]], g, w) };
    return { gestuetzt: true, belege: lang, satz: beleg(lang, g, w) };
  }
  const beleg = (r, g, w) => `In Messung ${liste(r.map((i) => i + 1))} ist nur ${g.name} verschieden (${liste(r.map((i) => g.zeige(messungen[i])))}). ${w.name}: ${liste(r.map((i) => w.zeige(messungen[i])))}.`;

  // ---- Zeichnen ----
  function zeichneKopf() {
    kopf.replaceChildren(schritt(1, "Erst vermuten"), neu("p", { class: "vm-frage", id: `${id}-frage` }, o.frage));
    const wahlen = neu("div", { class: "vm-wahlen", role: "radiogroup", "aria-labelledby": `${id}-frage` });
    o.vermutungen.forEach((v, i) => {
      const r = neu("input", { type: "radio", name: id, value: i, checked: i === wahl });
      r.addEventListener("change", () => waehle(i));
      wahlen.append(neu("label", { class: `vm-wahl${i === wahl ? " an" : ""}` }, r, neu("span", { class: "vm-text" }, v.text),
        urteile[i] ? neu("span", { class: `vm-marke ${urteile[i]}` }, urteile[i] === "gestuetzt" ? "gestützt" : "widerlegt") : null));
    });
    kopf.append(wahlen);
    if (wahl !== null) kopf.append(neu("p", { class: "vm-vorhersage" }, neu("strong", {}, "Vorhersage: "), `Wenn das stimmt, ${o.vermutungen[wahl].vorhersage}`));
    else {
      const ohne = neu("button", { type: "button", class: "btn vm-ohne" }, "Ohne Vermutung weiter");
      ohne.addEventListener("click", () => { ergebnis.open = true; gibFrei(); });
      kopf.append(neu("p", { class: "vm-hinweis" }, "Wähle, was du für richtig hältst, und prüfe es im Experiment. Auch eine widerlegte Vermutung bringt dich weiter."), frei ? null : ohne);
    }
    widget.inert = wahl === null && !frei;
    widget.classList.toggle("vm-gesperrt", wahl === null && !frei);
  }

  function zeichneUnten() {
    unten.hidden = wahl === null;
    unten.replaceChildren();
    if (wahl === null) return;
    const notieren = neu("button", { type: "button", class: "btn btn-primary vm-notieren" }, "✏️ Messung notieren"), leeren = neu("button", { type: "button", class: "btn vm-leeren", disabled: !messungen.length }, "Protokoll leeren");
    notieren.addEventListener("click", notiere);
    leeren.addEventListener("click", () => { messungen = []; geurteilt = null; meldung = ""; zeichne(); });
    unten.append(schritt(2, "Messen und notieren"), neu("p", { class: "vm-auftrag" }, o.auftrag || "Stelle das Experiment oben ein und schreibe jede Messung ins Protokoll."), neu("div", { class: "btn-row" }, notieren, leeren));
    befund = messungen.length ? pruefe(o.vermutungen[wahl]) : null;
    if (messungen.length) {
      const belege = geurteilt !== null && befund && !befund.fehlt ? befund.belege : [];
      const tab = neu("table", { class: "vm-tabelle" }, neu("tr", {}, neu("th", {}, "Nr."), ...spalten.map((s) => neu("th", {}, s.spalte))));
      messungen.forEach((m, i) => tab.append(neu("tr", { class: belege.includes(i) ? "beleg" : null }, neu("td", {}, String(i + 1)), ...spalten.map((s) => neu("td", {}, s.zeige(m))))));
      unten.append(neu("div", { class: "vm-tafel" }, tab));
    }
    const sagt = [meldung, befund && befund.fehlt].filter(Boolean).join(" ");
    unten.append(neu("p", { class: "vm-meldung", "aria-live": "polite" }, sagt));
    if (befund && !befund.fehlt) zeichneUrteil();
  }

  function zeichneUrteil() {
    const v = o.vermutungen[wahl], kasten = neu("div", { class: "vm-urteil" }, schritt(3, "Auswerten"));
    kasten.append(neu("p", {}, "Genug gemessen. Vergleiche die Messwerte mit der Vorhersage: Was ist mit deiner Vermutung?"));
    const knopf = (wert, text) => { const k = neu("button", { type: "button", class: `btn vm-knopf${geurteilt === wert ? " an" : ""}`, "data-urteil": wert ? "gestuetzt" : "widerlegt", "aria-pressed": String(geurteilt === wert) }, text); k.addEventListener("click", () => beurteile(wert)); return k; };
    kasten.append(neu("div", { class: "btn-row" }, knopf(true, "Die Messwerte stützen sie"), knopf(false, "Die Messwerte widerlegen sie")));
    if (geurteilt !== null) {
      const ja = befund.gestuetzt, recht = geurteilt === ja;
      const f = neu("div", { class: `vm-befund ${ja ? "gestuetzt" : "widerlegt"}`, "aria-live": "polite" });
      f.append(neu("p", { class: "vm-vorher" }, neu("strong", {}, "Vorhergesagt: "), `Wenn die Vermutung stimmt, ${v.vorhersage}`), neu("p", { class: "vm-gemessen" }, neu("strong", {}, "Gemessen: "), befund.satz));
      f.append(neu("p", { class: "vm-fazit" }, `${recht ? "Gut ausgewertet." : "Sieh noch einmal genau hin."} ${ja ? "Beides passt zusammen: Deine Vermutung ist" : "Das passt nicht zusammen: Deine Vermutung ist"} `, neu("strong", {}, ja ? "gestützt" : "widerlegt"),
        ja ? `. ${befund.fazit || "Bewiesen ist sie damit nicht: Eine einzige Messung, die nicht passt, würde sie widerlegen."}` : ". Das ist kein Fehler, sondern ein Ergebnis: Jetzt weißt du, dass es so nicht ist."));
      const weiter = neu("button", { type: "button", class: "btn vm-weiter" }, "Andere Vermutung prüfen");
      weiter.addEventListener("click", () => { waehle(null); kopf.scrollIntoView({ block: "start", behavior: "smooth" }); });
      f.append(neu("p", { class: "vm-schluss" }, weiter, ja ? " Das Ergebnis steht jetzt offen darunter." : " Dein Protokoll bleibt stehen. Oder sieh dir unten das Ergebnis an."));
      kasten.append(f);
    }
    unten.append(kasten);
  }

  // ---- Handeln ----
  function waehle(i) { wahl = i; geurteilt = null; meldung = ""; zeichne(); }
  function notiere() {
    const was = o.messen();
    meldung = "";
    if (was.fehlt) meldung = was.fehlt;
    else {
      const da = new Set(messungen.map(schluessel)), frisch = [];
      for (const m of [].concat(was)) if (!da.has(schluessel(m))) { da.add(schluessel(m)); frisch.push(m); }
      if (!frisch.length) meldung = "Diese Messung steht schon im Protokoll. Stelle etwas anderes ein.";
      else if (messungen.length + frisch.length > PLATZ) meldung = "Das Protokoll ist voll. Werte es aus oder leere es.";
      else { messungen = messungen.concat(frisch); geurteilt = null; }
    }
    zeichne();
  }
  function beurteile(wert) {
    geurteilt = wert;
    urteile[wahl] = befund.gestuetzt ? "gestuetzt" : "widerlegt";
    if (befund.gestuetzt) { ergebnis.open = true; frei = true; }
    zeichne();
  }
  function gibFrei() { if (!frei) { frei = true; zeichne(); } }
  // Kopf und Protokoll entstehen bei jeder Änderung neu; wer mit der Tastatur arbeitet, soll dabei seinen Platz nicht verlieren.
  function zeichne() {
    const e = document.activeElement, war = e && (kopf.contains(e) || unten.contains(e)) ? (e.type === "radio" ? `input[value="${e.value}"]` : e.dataset.urteil ? `[data-urteil="${e.dataset.urteil}"]` : `.${[...e.classList].pop()}`) : null;
    zeichneKopf();
    zeichneUnten();
    const ziel = war && (kopf.querySelector(war) || unten.querySelector(war));
    if (ziel) ziel.focus({ preventScroll: true });
    if (o.beiAenderung) o.beiAenderung();
  }

  ergebnis.addEventListener("toggle", () => { if (ergebnis.open) gibFrei(); });
  zeichne();
  return { frei: () => frei, messungen: () => messungen.slice() };
}
