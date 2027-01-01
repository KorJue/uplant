// Prüfung der Personennamen (Vorgabe des Projektinhabers, siehe CLAUDE.md, § 7).
//
// Ausgedachte Personen in Aufgaben, Beispielen, Kontrollfragen, Hinweisen für Lehrkräfte, Formelsammlungen und
// Arbeitsblättern heißen nur Michael, Thomas oder Johannes (männlich) und Simone, Caroline oder Petra (weiblich).
// Die Prüfung sucht nach gängigen anderen Vornamen — eine Liste, kein Namensverzeichnis: Sie fängt, was in
// Schulbüchern üblich ist (Lena, Tim, Mia, Jonas …), und muss erweitert werden, wenn ein neuer Name auftaucht.
//
// Gelesen wird alles, was im Repository liegt und bei Schülerinnen, Schülern oder Lehrkräften ankommt:
//   * jede HTML- und Skriptdatei unter mathematik/ und physik/ (auch die Hinweise für Lehrkräfte),
//   * die Quellen der Formelsammlungen und Arbeitsblätter unter tools/,
//   * jedes PDF unter mathematik/ und physik/ (Text über pdftotext).
// Ausgenommen sind echte Personen (Carl Friedrich Gauß, der Psychologe Karl Duncker, der Physiker Hans Christian Ørsted, die Physikerin
// Marie Curie, die Erfinder Philipp Reis und David Edward Hughes) und Literaturangaben
// („Fritz, A.“ ist ein Nachname mit Initiale).

"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { neuerBericht } = require("./lib/pruefen");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "..");

const ERLAUBT = ["Michael", "Thomas", "Johannes", "Simone", "Caroline", "Petra"];
// Gängige Vornamen. Weggelassen sind Wörter, die auch etwas anderes heißen (Max für Maximum, Juli, Rosa,
// Kai, Leo, Otto …), und Vornamen berühmter Mathematiker, die mit Nachnamen vorkommen (Carl, Karl, Johann).
const VERBOTEN = (
  "Lea Lena Mia Anna Emma Ben Tom Tim Timo Paul Leon Lukas Luca Luka Finn Fynn Jonas Jona Elias Noah Felix Nina Sara Sarah " +
  "Laura Lisa Julia Marie Hannah Hanna Sophie Sofia Sophia Emily Clara Klara Lara Lina Ella Jan Nils Niklas Moritz David Simon " +
  "Erik Eric Kim Alex Mila Jana Ole Malte Emil Anton Theo Jakob Lilly Lilli Leni Frieda Greta Ali Mehmet Elif Yusuf Fatma " +
  "Aylin Selin Mara Maja Maya Amelie Johanna Leonie Luisa Louisa Mira Nele Paula Pia Merle Henry Henri Oskar Oscar Linus " +
  "Mats Matteo Milan Liam Tobias Lars Sven Peter Anja Sabine Martin Stefan Kevin Marco Luis Ronja Romy Zoe Emilia Charlotte " +
  "Mattis Jannik Jannis Robin Samuel Lotta Lotte Fabian Florian Julian Philipp Sebastian Dominik Patrick Christian Andreas " +
  "Markus Nico Niko Valentin Vincent Adrian Aaron Deniz Emre Leyla Murat Omar Yasin Zeynep Daniel Benjamin Jonathan Marlene Helena"
).split(" ");
const AUSNAHMEN = [/Carl Friedrich Gauß/g, /Karl Duncker/g, /Hans Christian Ørsted/g, /Marie Curie/g, /Philipp Reis/g, /David Edward Hughes/g, /\b[A-ZÄÖÜ][a-zäöüß]+, [A-Z]\./g];
// Ein Name als ganzes Wort, auch im Genitiv (Lenas, Jonas’) — nicht als Teil eines Bindestrichworts.
const NAME = new RegExp(`(?<![\\wäöüßÄÖÜ-])(${VERBOTEN.join("|")})(?:s|’)?(?![\\wäöüßÄÖÜ-])`, "g");

function dateien(ordner, test) {
  const aus = [];
  if (!fs.existsSync(ordner)) return aus;
  for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
    const p = path.join(ordner, e.name);
    if (e.isDirectory()) aus.push(...dateien(p, test));
    else if (test(e.name)) aus.push(p);
  }
  return aus;
}

function suche(text, wo) {
  let t = text;
  for (const a of AUSNAHMEN) t = t.replace(a, "");
  const treffer = [...t.matchAll(NAME)].map((m) => `„${t.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\s+/g, " ").trim()}“`);
  pruefe(treffer.length === 0, `${wo}: Vorname ${[...new Set([...t.matchAll(NAME)].map((m) => m[1]))].join(", ")} statt ${ERLAUBT.join(", ")} — ${treffer.slice(0, 3).join(" | ")}`);
}

const rel = (p) => path.relative(WURZEL, p);
const quellen = [
  ...dateien(path.join(WURZEL, "mathematik"), (n) => /\.(html|js)$/.test(n)),
  ...dateien(path.join(WURZEL, "physik"), (n) => /\.(html|js)$/.test(n)),
  ...dateien(path.join(WURZEL, "tools/formelsammlung"), (n) => /-quelle\.html$|\.py$/.test(n)),
  ...dateien(path.join(WURZEL, "tools/arbeitsblatt"), (n) => /\.py$/.test(n)),
  path.join(WURZEL, "index.html"),
];
pruefe(quellen.length > 100, `nur ${quellen.length} Dateien gefunden`);
for (const q of quellen) suche(fs.readFileSync(q, "utf8"), rel(q));

const pdfs = [...dateien(path.join(WURZEL, "mathematik"), (n) => n.endsWith(".pdf")), ...dateien(path.join(WURZEL, "physik"), (n) => n.endsWith(".pdf"))];
pruefe(pdfs.length >= 30, `nur ${pdfs.length} PDFs gefunden`);
for (const p of pdfs) {
  let text = null;
  try { text = execFileSync("pdftotext", [p, "-"], { encoding: "utf8" }); } catch (e) { text = null; }
  pruefe(text !== null, `${rel(p)}: lässt sich nicht lesen (pdftotext)`);
  if (text) suche(text, rel(p));
}
// Die erlaubten Namen sind wirklich in Gebrauch — sonst prüfte die Prüfung ins Leere.
const alles = quellen.map((q) => fs.readFileSync(q, "utf8")).join("\n");
for (const n of ERLAUBT) pruefe(new RegExp(`\\b${n}\\b`).test(alles), `der erlaubte Name ${n} kommt nirgends vor`);

bericht.abschluss();
