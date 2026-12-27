// Prüft die Physikeinheiten gegen den Lehrplan Rheinland-Pfalz (Vorgabe des Projektinhabers: für die Arbeit verwenden).
//
// Grundlage ist physik/lehrplan-7-10.md, der Auszug aus dem Lehrplan mit dem Abgleich je Themenfeld. Geprüft wird, was sich ohne
// Urteil entscheiden lässt:
//   * Der Auszug ist vollständig: zwölf Themenfelder mit Seitenangabe, Kompetenzen, Teilkonzepten und Fachbegriffen; die gebauten
//     haben einen Abgleich.
//   * Jede Einheit unter physik/klasse-* gehört zu genau einem Themenfeld — eine neue Einheit ohne Abgleich fällt auf. Ihre Klasse
//     ist die aus dem Index in physik/themenfelder-7-10.md.
//   * Verbindliche Fachbegriffe stehen auf den Pflichtteilen der Seiten. Fehlt einer, muss er unter „Begriffe offen“ stehen; steht
//     er dort, obwohl er inzwischen da ist, ist der Abgleich veraltet.
//   * Der Lehrplan-Punkt in den Hinweisen für Lehrkräfte nennt Themenfeld, Titel und Seiten wie der Auszug.

"use strict";

const fs = require("fs");
const path = require("path");
const { neuerBericht } = require("../lib/pruefen");

const bericht = neuerBericht();
const { pruefe } = bericht;
const WURZEL = path.resolve(__dirname, "../..");
const auszug = fs.readFileSync(path.join(WURZEL, "physik/lehrplan-7-10.md"), "utf-8");
const verzeichnis = fs.readFileSync(path.join(WURZEL, "physik/themenfelder-7-10.md"), "utf-8");

// Begriffe, die auf einer Seite gebeugt oder zusammengesetzt vorkommen. Alle übrigen werden wörtlich gesucht, mit Endung.
const FORMEN = {
  "Aggregatzustand": /Aggregatzust[aä]nd/, "thermische Ausdehnung": /thermische[nr]? Ausdehnung/, "ionisierende Strahlung": /ionisierende[nr]? Strahlung/,
  "elektrische Ladung": /elektrische[nr]? Ladung/, "elektrischer Strom": /elektrische[nr]? Strom/, "magnetisches Feld": /magnetische[ns]? Feld|Magnetfeld/,
  "thermischer Strom": /thermische[nr]? Str[oö]m/, "thermisches Gleichgewicht": /thermische[ns]? Gleichgewicht/,
};
const form = (b) => FORMEN[b] || new RegExp(`(?<![\\p{L}-])${b}(?:e|en|n|s|es)?(?!\\p{L})`, "u");

// Text der Pflichtteile einer Seite: ohne Skripte, Kommentare und optionale Abschnitte, Ziele und Sätze. Die Vernetzung zählt
// nicht mit — dort steht oft, was andere Seiten erklären.
function pflichttext(html) {
  const ohne = html.replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>/g, "").replace(/<section class="card optional-teil"[\s\S]*?<\/section>/g, "")
    .replace(/<section[^>]*id="sec-(?:vernetzung|formelsammlung|uebungen|selbsteinschaetzung)"[\s\S]*?<\/section>/g, "")
    .replace(/<li[^>]*>(?:(?!<\/li>)[\s\S])*optional-marke(?:(?!<\/li>)[\s\S])*<\/li>/g, "");
  return ohne.slice(ohne.indexOf("<main")).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
}

const zeile = (teil, name) => (teil.match(new RegExp(`\\* \\*\\*${name}:\\*\\* (.+)`)) || [])[1];
const felder = auszug.split(/^## (?=TF \d+ — )/m).slice(1).map((teil) => {
  const [, nr, titel] = teil.match(/^TF (\d+) — (.+)/);
  const [, untertitel, seiten, ort] = teil.match(/\n\*(.+?)\* · S\. (\d+\/\d+) · Auf uplant: (.+)/) || [];
  const liste = (s) => (s && !/^keine/.test(s) ? s.split(" · ").map((b) => b.trim()) : []);
  return { nr: +nr, titel, untertitel, seiten, ordner: ((ort || "").match(/`physik\/(.+?)\/`/) || [])[1], teil,
    begriffe: liste(zeile(teil, "Fachbegriffe \\(verbindlich\\)")), offen: liste(zeile(teil, "Begriffe offen")) };
});

pruefe(felder.map((f) => f.nr).join() === "1,2,3,4,5,6,7,8,9,10,11,12", `Auszug: Themenfelder ${felder.map((f) => f.nr).join()} statt 1 bis 12`);
// Die Doppelseiten folgen im Lehrplan lückenlos aufeinander, TF 1 auf S. 100/101.
for (const f of felder) {
  const wo = `Auszug, TF ${f.nr}`;
  pruefe(f.seiten === `${98 + 2 * f.nr}/${99 + 2 * f.nr}`, `${wo}: S. ${f.seiten} statt der Doppelseite ${98 + 2 * f.nr}/${99 + 2 * f.nr}`);
  for (const z of ["Intention", "Kompetenzen", "Teilkonzepte", "Fachbegriffe \\(verbindlich\\)", "Vertiefung"]) pruefe(new RegExp(`\\* \\*\\*${z}:\\*\\*`).test(f.teil), `${wo}: Zeile „${z.replace(/\\/g, "")}“ fehlt`);
  pruefe(f.begriffe.length > 0 || [7, 12].includes(f.nr), `${wo}: keine Fachbegriffe gelesen`);
  pruefe(/\*\*Abgleich\*\*/.test(f.teil) === Boolean(f.ordner), `${wo}: Abgleich und gebaute Einheit passen nicht zusammen`);
  // Dieselbe Einheit im Index der Themenfelder (dort steht auch die Klasse)
  const index = (verzeichnis.match(new RegExp(`^\\| TF ${f.nr} \\|.*$`, "m")) || [""])[0];
  pruefe(f.ordner ? index.includes(`\`physik/${f.ordner}/\``) : /\| — \|$/.test(index), `${wo}: Ort der Einheit stimmt nicht mit physik/themenfelder-7-10.md überein`);
  // Die Klasse legt der Projektinhaber fest: Index, Kapitelüberschrift und Ordner müssen dieselbe nennen.
  const klasse = (index.match(/\| (\d+) \| [^|]+ \|$/) || [])[1];
  pruefe(Boolean(klasse), `${wo}: der Index in physik/themenfelder-7-10.md nennt keine Klasse`);
  pruefe(new RegExp(`^## ${f.nr}\\. .+ — TF ${f.nr}, Klasse ${klasse}$`, "m").test(verzeichnis), `${wo}: Die Kapitelüberschrift in physik/themenfelder-7-10.md nennt nicht Klasse ${klasse} wie der Index`);
  pruefe(!f.ordner || f.ordner.startsWith(`klasse-${klasse}/`), `${wo}: Die Einheit liegt unter physik/${f.ordner}/, der Index nennt Klasse ${klasse}`);
}

// Jede Einheit gehört zu genau einem Themenfeld.
const einheiten = fs.readdirSync(path.join(WURZEL, "physik")).filter((k) => /^klasse-\d+$/.test(k))
  .flatMap((k) => fs.readdirSync(path.join(WURZEL, "physik", k), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => `${k}/${e.name}`));
pruefe(einheiten.length >= 6, `nur ${einheiten.length} Physikeinheiten gefunden`);
for (const e of einheiten) pruefe(felder.filter((f) => f.ordner === e).length === 1, `physik/${e}/: steht nicht bei genau einem Themenfeld in physik/lehrplan-7-10.md — Abgleich mit dem Lehrplan fehlt`);

for (const f of felder.filter((x) => x.ordner)) {
  const ordner = path.join(WURZEL, "physik", f.ordner);
  pruefe(fs.existsSync(ordner), `TF ${f.nr}: Ordner physik/${f.ordner}/ fehlt`);
  if (!fs.existsSync(ordner)) continue;
  const hinweise = fs.readdirSync(ordner).filter((d) => d.endsWith("-lehrkraefte.html"));
  pruefe(hinweise.length >= 2, `physik/${f.ordner}/: nur ${hinweise.length} Hinweise für Lehrkräfte`);
  const texte = hinweise.map((h) => pflichttext(fs.readFileSync(path.join(ordner, h.replace("-lehrkraefte", "")), "utf-8")));

  for (const b of f.begriffe) {
    const da = texte.some((t) => form(b).test(t));
    pruefe(da || f.offen.includes(b), `TF ${f.nr}: Der verbindliche Fachbegriff „${b}“ steht auf keiner Seite der Einheit (Pflichtteile) und nicht unter „Begriffe offen“`);
    pruefe(!(da && f.offen.includes(b)), `TF ${f.nr}: „${b}“ steht unter „Begriffe offen“, kommt auf den Seiten aber vor — Abgleich nachziehen`);
  }
  for (const b of f.offen) pruefe(f.begriffe.includes(b), `TF ${f.nr}: „${b}“ unter „Begriffe offen“ ist kein verbindlicher Fachbegriff`);

  for (const h of hinweise) {
    const wo = `physik/${f.ordner}/${h}`;
    const punkt = (fs.readFileSync(path.join(ordner, h), "utf-8").match(/<li><strong>Lehrplan Rheinland-Pfalz:<\/strong>([\s\S]*?)<\/li>/) || [])[1] || "";
    pruefe(punkt.includes(`Themenfeld ${f.nr} (TF ${f.nr}) „${f.titel} — ${f.untertitel}“, S. ${f.seiten}.`), `${wo}: Der Lehrplan-Punkt nennt nicht „Themenfeld ${f.nr} (TF ${f.nr}) „${f.titel} — ${f.untertitel}“, S. ${f.seiten}.“`);
    // Themenfelder und Seiten, auf die ein Punkt sonst noch verweist, gibt es.
    for (const m of punkt.matchAll(/Themenfeld (\d+) „([^“]+)“ \(S\. (\d+\/\d+)\)/g)) {
      const g = felder.find((x) => x.nr === +m[1]);
      pruefe(g && g.titel === m[2] && g.seiten === m[3], `${wo}: „${m[0]}“ stimmt nicht mit dem Auszug überein`);
    }
    pruefe(/erbindlich|schreibt hier keinen Stoff vor|nicht hier, sondern/.test(punkt), `${wo}: Der Lehrplan-Punkt sagt nicht, was verbindlich ist`);
  }
}

bericht.abschluss();
