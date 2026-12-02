// Misst die Arbeitsblätter und schreibt sie als PDF (DIN A4 hoch, eine oder mehrere Seiten je Blatt).
//
//     node blatt.js <praefix> [--nur-messen]
//
// Liest <praefix>-blaetter.txt (HTML-Datei | Ziel-PDF ab Projektwurzel), das das Skript des Präfixes
// schreibt. Für jedes Blatt:
//   * Natürliche Höhe: Alle Kästchenfelder auf ihre Mindesthöhe gesetzt, muss der Inhalt in die Seite
//     passen — sonst schnitte der Druck die letzte Aufgabe ab (das Blatt ist genau eine Seite hoch und
//     schneidet ab, statt umzubrechen). Der Anteil an der Seite steht in der Ausgabe: Auf einem
//     Arbeitsblatt füllen die Felder den Rest, auf einem Lösungsblatt bleibt er frei.
//   * Nichts ragt seitlich hinaus (Tabellen, Figuren, lange Formeln).
// Erst wenn alle Blätter passen, werden die PDFs geschrieben.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const praefix = process.argv[2];
const nurMessen = process.argv.includes("--nur-messen");
if (!praefix) {
  console.error("Aufruf: node blatt.js <praefix> [--nur-messen]");
  process.exit(1);
}
const WURZEL = path.resolve(__dirname, "..", "..");
const liste = fs.readFileSync(path.join(__dirname, `${praefix}-blaetter.txt`), "utf8").trim().split("\n").map((z) => z.split("|"));

// Ein Blatt kann mehrere Seiten haben (je ein .blatt, z. B. die Arbeitsblätter der Physik über zwei Seiten). Gemessen
// wird jede Seite für sich; zurück kommt die vollste, und was auf irgendeiner Seite seitlich hinausragt.
async function miss(p) {
  return p.evaluate(() => {
    const seiten = [...document.querySelectorAll(".blatt")].map((blatt) => {
      const st = getComputedStyle(blatt);
      const innenOben = blatt.getBoundingClientRect().top + parseFloat(st.paddingTop);
      const innenUnten = blatt.getBoundingClientRect().bottom - parseFloat(st.paddingBottom);
      const innenRechts = blatt.getBoundingClientRect().right - parseFloat(st.paddingRight);
      const kinder = [...blatt.children];
      const unten = (el) => el.getBoundingClientRect().bottom + parseFloat(getComputedStyle(el).marginBottom);
      const zuBreit = [...blatt.querySelectorAll("table, figure, .teile, .neben, .f")]
        .filter((e) => e.getBoundingClientRect().right > innenRechts + 0.5)
        .map((e) => (e.textContent || e.tagName).trim().slice(0, 50));
      return { verfuegbar: innenUnten - innenOben, belegt: unten(kinder[kinder.length - 1]) - innenOben, zuBreit };
    });
    const voll = seiten.reduce((a, b) => (b.belegt - b.verfuegbar > a.belegt - a.verfuegbar ? b : a));
    return { ...voll, seiten: seiten.length, zuBreit: seiten.flatMap((s) => s.zuBreit) };
  });
}

(async () => {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  await p.emulateMedia({ media: "print" });
  let fehler = 0;
  const fertig = [];
  for (const [datei, ziel] of liste) {
    await p.goto("file://" + path.join(__dirname, datei), { waitUntil: "networkidle" });
    // Natürliche Höhe: ohne die Zugabe der Kästchenfelder.
    await p.addStyleTag({ content: ".feld, .aufgabe.waechst { flex-grow: 0 !important; }" });
    const nat = await miss(p);
    await p.reload({ waitUntil: "networkidle" });
    const voll = await miss(p);
    const anteil = nat.belegt / nat.verfuegbar;
    const ok = nat.belegt <= nat.verfuegbar + 0.5 && voll.belegt <= voll.verfuegbar + 0.5 && voll.zuBreit.length === 0;
    if (!ok) fehler++;
    console.log(`${ok ? "  " : "✗ "}${datei}${nat.seiten > 1 ? ` (${nat.seiten} Seiten, die vollste)` : ""}: Inhalt ${nat.belegt.toFixed(1)} von ${nat.verfuegbar.toFixed(1)} px (${(100 * anteil).toFixed(1)} %)` +
      (voll.zuBreit.length ? ` — ragt seitlich hinaus: ${voll.zuBreit.join(" | ")}` : ""));
    fertig.push([datei, ziel]);
  }
  if (fehler) {
    console.error(`${fehler} Blatt/Blätter passen nicht — keine PDFs geschrieben`);
    await b.close();
    process.exit(1);
  }
  if (!nurMessen) {
    for (const [datei, ziel] of fertig) {
      await p.goto("file://" + path.join(__dirname, datei), { waitUntil: "networkidle" });
      await p.pdf({ path: path.join(WURZEL, ziel), preferCSSPageSize: true, printBackground: true });
      console.log("PDF geschrieben:", ziel);
    }
  }
  await b.close();
})();
