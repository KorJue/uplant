// Fachliche Prüfung: Physik, Klasse 10, Praxis und Forschung, Thema 1 „Theoretische Grundlagen“.
//
// Nachgerechnet wird mit eigenen Verfahren, die Zeichnungen werden aus dem SVG zurückgelesen:
//
//   1. MESSEN: Der Drehpunkt des Zeigers ist der Schnittpunkt zweier Teilstriche, sein Ausschlag ein gemessener Winkel. Aus den
//      gezeichneten Leitungen entsteht ein Netz: Der Strommesser liegt darin in Reihe, der Spannungsmesser parallel.
//   2. VORSÄTZE: Die Zahl wird aus den Ziffernkästen Stelle für Stelle zusammengesetzt und mit dem angezeigten Text verglichen.
//   3. ABWEICHUNG: Mittelwert und Unsicherheit aus den gezeichneten Punkten; über 30 Messungen passt die Streuung zu den Aussagen.
//   4. HYPOTHESE: Schwingungsdauern aus dem arithmetisch-geometrischen Mittel (gilt auch für große Auslenkungen), Pendel im Maßstab.
//   5. DIAGRAMM: eigene Suche nach der Geraden mit der kleinsten Summe der Abstände.
//   6. ZUSAMMENHÄNGE: Messwerte gegen die Gesetze, Ursprungsgerade genau dann, wenn der Quotient gleich bleibt.
//   7. COMPUTER: Jeder Messwert liegt auf der wirklichen Kurve, der Abstand folgt aus der Messrate.
//   8. PROTOKOLL: Jeder Satz wird am Inhalt erkannt.
//   Dazu die Beispiele, die Kontrollfragen, alle Aufgaben mit ihren Fehlern, das Gerüst und der Dunkelmodus.

"use strict";

const { neuerBericht } = require("../lib/pruefen");
const { setzeRegler } = require("../lib/seite");
const { pruefeAufgabe } = require("../lib/aufgaben");
const { nahe, z, lies, rollen, welt, pfad, pkt, kasten, waehle, pruefeQuizze, pruefeGeruest, fuehreAus } = require("../lib/physik");

const bericht = neuerBericht();
const { pruefe } = bericht;
const SEITE = "/physik/klasse-10/praxis-und-forschung/grundlagen.html";

async function stelle(page, id, wert) {
  const v = await setzeRegler(page, id, wert);
  pruefe(nahe(v, wert, 1e-9), `Regler ${id}: lässt sich nicht auf ${wert} stellen (steht auf ${v})`);
  return v;
}
const textVon = (page, sel) => page.evaluate((s) => document.querySelector(s).innerText.replace(/\s+/g, " "), sel);
const bildText = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(`${s} text`)].map((t) => t.textContent).join(" | "), sel);
function zahlen(t, re, wo) { const m = t.match(re); pruefe(!!m, `${wo}: „${t.slice(0, 260)}“ passt nicht zu ${re}`); return m ? m.slice(1).map((s) => (s === undefined ? NaN : z(s))) : []; }
const enthaelt = (t, s, wo) => pruefe(t.includes(s), `${wo}: „${s}“ fehlt in „${t.slice(0, 260)}“`);
const de = (x, st = 2) => (Number(x.toFixed(st)) + 0).toLocaleString("de-DE", { maximumFractionDigits: st, useGrouping: Math.abs(x) >= 1e4 }).replace("-", "−");
const fest = (x, st) => (Math.round(x * 10 ** st + 1e-7) / 10 ** st).toFixed(st).replace(".", ",").replace("-", "−");
const mittel = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const halbiere = (f, lo, hi) => { const s = Math.sign(f(hi)); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) hi = m; else lo = m; } return (lo + hi) / 2; };
// Zwei Zahlen derselben Anzeige: gerundet auf die Stellen, die dastehen.
const passt = (s, soll) => { const st = (String(s).split(",")[1] || "").length; return nahe(z(s), soll, 0.5 * 10 ** -st + 1e-9 * Math.max(1, Math.abs(soll))); };

// Schwingungsdauer eines Fadenpendels für jede Auslenkung: 2π · √(l : g), geteilt durch das arithmetisch-geometrische Mittel aus 1 und cos(φ : 2).
function pendel(l, grad) {
  let a = 1, b = Math.cos((grad * Math.PI) / 360);
  for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return (2 * Math.PI * Math.sqrt(l / 9.81)) / a;
}

// ════════════════ 1. Messgerät ════════════════

// Welche Punkte hängen leitend zusammen? Strecken aus dem Pfad; ein Punkt auf einer Strecke gehört dazu (Abzweigung).
function netz(z) {
  const str = [];
  let p = null;
  for (const m of z.matchAll(/([ML]) (-?[\d.]+) (-?[\d.]+)/g)) { const q = [Number(m[2]), Number(m[3])]; if (m[1] === "L") str.push([p, q]); p = q; }
  const auf = (q, [a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (L * L), u = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + u * (b[0] - a[0]) - q[0], a[1] + u * (b[1] - a[1]) - q[1]) < 0.6; };
  const nr = str.map((_, i) => i), such = (i) => (nr[i] === i ? i : such(nr[i]));
  str.forEach((s, i) => str.forEach((t, j) => { if (i < j && (auf(s[0], t) || auf(s[1], t) || auf(t[0], s) || auf(t[1], s))) nr[such(j)] = such(i); }));
  return (q) => { const i = str.findIndex((s) => auf(q, s)); return i < 0 ? -1 : such(i); };
}
async function messen(page) {
  for (const g of ["spannung", "strom"]) for (const B of [30, 15, 3]) {
    await waehle(page, "me-g", g); await waehle(page, "me-b", B);
    for (const u of [0, 0.7, 1.4, 1.6, 2.9, 3, 3.1, 5.3, 7, 7.5, 7.6, 11.2, 12]) {
      await stelle(page, "me-u", u);
      const wo = `Messgerät ${g}, Bereich ${B}, ${u} V`, E = g === "strom" ? "mA" : "V", wert = g === "strom" ? (1000 * u) / 500 : u, r = await rollen(page, "#me-mount");
      const s = await page.evaluate(() => ({ teil: [...document.querySelectorAll("#me-mount line[data-teil]")].map((e) => ["x1", "y1", "x2", "y2"].map((a) => Number(e.getAttribute(a)))), marke: [...document.querySelectorAll("#me-mount text[data-marke]")].map((e) => [Number(e.dataset.marke), e.textContent, Number(e.getAttribute("x")), Number(e.getAttribute("y"))]), draht: document.querySelector("#me-mount path.pf-draht").getAttribute("d"), teilRect: (() => { const e = document.querySelector("#me-mount rect.pf-bauteil"); return ["x", "y", "width", "height"].map((a) => Number(e.getAttribute(a))); })() }));
      pruefe(s.teil.length === 31, `${wo}: ${s.teil.length - 1} Teilstriche statt 30`);
      const gerade = ([a, b, c, d]) => [d - b, a - c, (d - b) * a + (a - c) * b], [a1, b1, c1] = gerade(s.teil[0]), [a2, b2, c2] = gerade(s.teil[30]), D = a1 * b2 - a2 * b1, M = [(c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D];
      const wi = (x, y) => Math.atan2(x - M[0], M[1] - y), w0 = wi(s.teil[0][0], s.teil[0][1]), w1 = wi(s.teil[30][0], s.teil[30][1]), anteil = (x, y) => (30 * (wi(x, y) - w0)) / (w1 - w0);
      pruefe(s.teil.every((t, k) => nahe(anteil(t[0], t[1]), k, 0.02)), `${wo}: die Teilstriche liegen nicht gleich weit auseinander`);
      pruefe(s.marke.length === 7 && s.marke.every(([k, t, x, y]) => nahe(anteil(x, y - 4), k, 0.2) && passt(t, (k * B) / 30)), `${wo}: eine Zahl der Skala passt nicht zu ihrem Strich (${s.marke.map((m) => m[1]).join(" ")})`);
      const ze = r.zeiger[0], stand = anteil(ze.x2, ze.y2), soll = (30 * wert) / B, zuGross = soll > 30 + 1e-9;
      pruefe(nahe(ze.x1, M[0], 0.5) && nahe(ze.y1, M[1], 0.5) && nahe(stand, Math.min(soll, 31.5), 0.03), `${wo}: der Zeiger steht auf ${stand.toFixed(2)} statt ${Math.min(soll, 31.5).toFixed(2)} Teilstrichen`);
      // Schaltung: Quelle (40 | 92) und (40 | 108), Widerstand, Messgerät
      const n = netz(s.draht), [rx, ry, rb, rh] = s.teilRect, R = [n([rx + rb / 2, ry]), n([rx + rb / 2, ry + rh])], Q = [n([40, 92]), n([40, 108])], me = r.messgeraet[0];
      const an = [[me.cx - me.r, me.cy], [me.cx + me.r, me.cy], [me.cx, me.cy - me.r], [me.cx, me.cy + me.r]].map(n).filter((x) => x >= 0);
      pruefe(!R.includes(-1) && !Q.includes(-1) && an.length === 2, `${wo}: ein Bauteil hängt nicht an den Leitungen (${R}, ${Q}, ${an})`);
      if (g === "strom") pruefe(Q[0] !== R[0] && an.includes(Q[0]) && an.includes(R[0]) && R[1] === Q[1], `${wo}: der Strommesser liegt nicht in Reihe`);
      else pruefe(R[0] === Q[0] && R[1] === Q[1] && R[0] !== R[1] && an.includes(R[0]) && an.includes(R[1]), `${wo}: der Spannungsmesser liegt nicht parallel zum Widerstand`);
      const bt = await bildText(page, "#me-mount"); enthaelt(bt, g === "strom" ? "Strommesser: in Reihe" : "Spannungsmesser: parallel", wo); enthaelt(bt, `Messbereich ${B} ${E}`, wo); pruefe(new RegExp(`(^| \\| )${g === "strom" ? "A" : "V"} \\|`).test(bt), `${wo}: das Zeichen im Messgerät fehlt`);
      const b = await textVon(page, "#me-bilanz"), t = await textVon(page, "#me-text");
      enthaelt(b, `Ein Teilstrich bedeutet ${B} ${E} : 30 = ${de(B / 30)} ${E}.`, wo);
      pruefe(/Anschlag!/.test(bt) === zuGross && /Ablesen lässt sich nichts/.test(b) === zuGross && /Der Messbereich ist zu klein/.test(t) === zuGross, `${wo}: der Anschlag ist falsch gemeldet`);
      if (!zuGross) {
        const [te, tw, ab] = zahlen(b, /Abgelesen: ([\d,]+) Teilstriche · ([\d,]+) \S+ = ([\d,]+) /, wo), [a2_, h] = zahlen(b, /= \(([\d,]+) ± ([\d,]+)\) /, wo);
        pruefe(nahe(2 * te, Math.round(2 * te), 1e-9) && nahe(te, soll, 0.2501) && nahe(te * tw, ab, 1e-9) && a2_ === ab && nahe(h, B / 60, 1e-9), `${wo}: abgelesen sind ${te} Teilstriche, ${ab} ± ${h}`);
        pruefe(Math.abs(ab - wert) <= h + 1e-9, `${wo}: der wahre Wert ${wert} liegt nicht in ${ab} ± ${h}`);
        if (te > 0) { const p = b.match(/sind ([\d,]+) % des Werts/); pruefe(!!p && passt(p[1], (100 * h) / ab), `${wo}: ${p && p[1]} % statt ${((100 * h) / ab).toFixed(2)} %`); }
        const best = [3, 15, 30].filter((q) => q >= wert - 1e-9)[0];
        pruefe(te === 0 ? /steht der Zeiger auf null/.test(t) : B === best ? /^Guter Messbereich/.test(t) : t.includes(`Im Messbereich ${best} ${E} liest du denselben Wert genauer ab`), `${wo}: „${t}“ — am besten ist der Bereich ${best}`);
      }
    }
  }
}

// ════════════════ 2. Vorsätze ════════════════

const GROESSEN = { haar: [7e-5, "m", [3e-5, 1e-4]], strom: [5 / 20000, "A", [1e-4, 1e-3]], schall: [0.0029, "s", [1 / 345, 1 / 340 + 1e-4]], sender: [98.5e6, "Hz", [87.5e6, 108e6]], kraftwerk: [1.4e9, "W", [1e9, 2e9]] };
const VORSATZ = { "-3": ["n", "Nano", "Milliardstel"], "-2": ["µ", "Mikro", "Millionstel"], "-1": ["m", "Milli", "Tausendstel"], 0: ["", "", ""], 1: ["k", "Kilo", "Tausend"], 2: ["M", "Mega", "Million"], 3: ["G", "Giga", "Milliarde"] };
async function vorsaetze(page) {
  for (const [g, [wert, E, [u, o]]] of Object.entries(GROESSEN)) for (let p = -3; p <= 3; p++) {
    await waehle(page, "vs-g", g); await stelle(page, "vs-p", p);
    const wo = `Vorsätze ${g}, 10^${3 * p}`, r = await rollen(page, "#vs-mount"), [kurz, name, wort] = VORSATZ[p], rel = (x) => nahe(x / wert, 1, 1e-9);
    pruefe(wert >= u && wert <= o, `${wo}: ${wert} ${E} ist keine sinnvolle Größe`);
    const k = await page.evaluate(() => [...document.querySelectorAll("#vs-mount rect[data-stelle]")].map((e) => [Number(e.dataset.stelle), e.dataset.ziffer, Number(e.getAttribute("x")), Number(e.getAttribute("width"))]));
    pruefe(k.length === 19 && k.every((q, i) => q[0] === 9 - i && (!i || q[2] > k[i - 1][2])), `${wo}: die Kästen stehen nicht von 10⁹ bis 10⁻⁹`);
    pruefe(rel(k.reduce((a, [s, zi]) => a + Number(zi || 0) * 10 ** s, 0)), `${wo}: die Ziffern ergeben ${k.reduce((a, [s, zi]) => a + Number(zi || 0) * 10 ** s, 0)} statt ${wert}`);
    const ko = r.komma[0], links = k.find((q) => q[0] === 3 * p), rechts = k.find((q) => q[0] === 3 * p - 1);
    pruefe(ko["data-wert"] === 3 * p && ko.cx >= links[2] + links[3] - 0.01 && (!rechts || ko.cx <= rechts[2] + 0.01), `${wo}: das Komma steht nicht hinter der Stelle ${3 * p}`);
    pruefe(links[1] !== "", `${wo}: vor dem Komma steht keine Ziffer`);
    const t = r.zahl[0].text, m = t.match(/^([\d.,]+) (\S+)$/);
    pruefe(!!m && m[2] === kurz + E && rel(z(m[1].replace(/\./g, "")) * 1000 ** p), `${wo}: angezeigt „${t}“`);
    pruefe(r.vorsatz.filter((v) => v["data-an"] === 1).map((v) => v.text).join() === kurz + E && r.vorsatz.length === 7, `${wo}: hervorgehoben ist nicht ${kurz}${E}`);
    const b = await textVon(page, "#vs-bilanz"), q = b.match(/^([\d.,]+) \S+ = ([\d.,]+) (\S+) Mit Zehnerpotenz: ([\d,]+) · 10(−?\d+) (\S+) (.*)$/);
    pruefe(!!q, `${wo}: Bilanz „${b}“`);
    if (q) {
      const zz = (x) => Number(x.replace(/\./g, "").replace(",", "."));
      pruefe(rel(zz(q[1])) && rel(zz(q[2]) * 1000 ** p) && q[3] === kurz + E && q[6] === E && rel(zz(q[4]) * 10 ** z(q[5])) && zz(q[4]) >= 1 && zz(q[4]) < 10, `${wo}: die Bilanz rechnet falsch um („${b}“)`);
      if (p) enthaelt(q[7], `${name} heißt ${wort}: 1 ${kurz}${E} = 10${p < 0 ? "−" : ""}${Math.abs(3 * p)} ${E}`, wo);
    }
    const v = wert / 1000 ** p, tx = await textVon(page, "#vs-text");
    pruefe(v >= 1000 ? /größerer Vorsatz/.test(tx) : v < 1 ? /kleinerer Vorsatz/.test(tx) : /^Gut zu lesen/.test(tx), `${wo}: ${v} — „${tx}“`);
  }
}

// ════════════════ 3. Messabweichungen ════════════════

async function abweichung(page) {
  pruefe(nahe(pendel(1, 10), 2.01, 0.005), `Abweichung: ein Pendel von 1 m braucht ${pendel(1, 10).toFixed(4)} s`);
  const alle = {};
  for (const art of ["gut", "spaet"]) for (const s of [1, 10]) {
    await waehle(page, "ab-a", art); await waehle(page, "ab-s", s);
    for (const n of [1, 2, 3, 5, 12, 30]) {
      await stelle(page, "ab-n", n);
      const wo = `Abweichung ${art}, ${s} Schwingungen, n = ${n}`, l = await lies(page, "#ab-mount"), r = await rollen(page, "#ab-mount");
      const a = l.marken[0], e = l.marken[l.marken.length - 1], X = (px) => a.wert + ((px - a.x) * (e.wert - a.wert)) / (e.x - a.x);
      const W = r.messwert.map((m) => m["data-wert"]);
      pruefe(W.length === n && r.messwert.every((m) => nahe(X(m.cx), m["data-wert"], 2e-4)), `${wo}: ${W.length} Punkte, oder sie stehen nicht an ihrem Wert`);
      pruefe(new Set(r.messwert.map((m) => `${m.cx.toFixed(1)}|${m.cy}`)).size === new Set(W.map((w, i) => `${w}|${r.messwert[i].cy}`)).size && r.messwert.every((m) => m.cy > 44 && m.cx > 40 && m.cx < 600), `${wo}: ein Punkt liegt außerhalb des Bilds`);
      alle[art + s] = alle[art + s] || []; pruefe(alle[art + s].every((w, i) => i >= n || w === W[i]), `${wo}: frühere Messwerte ändern sich, wenn neue dazukommen`); alle[art + s] = W;
      const M = mittel(W), U = Math.max(...W.map((w) => Math.abs(w - M)));
      pruefe(nahe(X(r.mittel[0].x1), M, 3e-4) && nahe(X(r.wahr[0].x1), 2.01, 3e-4), `${wo}: Mittelwert oder wirklicher Wert stehen falsch`);
      const b = await textVon(page, "#ab-bilanz"), st = s === 1 ? 2 : 3;
      if (s === 1) enthaelt(b, `Messung ${n}: T = ${fest(W[n - 1], 2)} s`, wo); else { const [g, T] = zahlen(b, /zehn Schwingungen in ([\d,]+) s, also T = ([\d,]+) s/, wo); pruefe(nahe(g / 10, T, 1e-9) && nahe(T, W[n - 1], 1e-9), `${wo}: ${g} s : 10 ist nicht ${T} s`); }
      enthaelt(b, `= ${fest(W.reduce((x, y) => x + y, 0), st)} s : ${n} ${nahe(M, Number(M.toFixed(3)), 1e-9) ? "=" : "≈"} ${fest(M, 3)} s`, wo);
      enthaelt(b, `Kleinster Wert ${fest(Math.min(...W), st)} s, größter ${fest(Math.max(...W), st)} s`, wo); enthaelt(b, `u ${nahe(U, Number(U.toFixed(3)), 1e-9) ? "=" : "≈"} ${fest(U, 3)} s`, wo);
      const t = await textVon(page, "#ab-text");
      pruefe(art === "spaet" ? (s === 1 ? /Alle Werte liegen zu weit links.*Mittelwert bleibt falsch/ : /Aus 0,2 s werden 0,02 s/).test(t) : s === 10 ? /nur noch ein Zehntel so groß/.test(t) : n < 3 ? /noch nicht/.test(t) : /streuen nach beiden Seiten/.test(t), `${wo}: „${t}“`);
      if (art === "spaet" && s === 1) pruefe(W.every((w) => w < 2.01 + 0.07) && (n < 3 || M < 1.95), `${wo}: nicht alle Werte liegen zu weit links (${W.join(" ")})`);
      if (art === "gut" && n >= 3) pruefe(Math.min(...W) < 2.01 && Math.max(...W) > 2.01, `${wo}: die Werte streuen nur nach einer Seite (${W.join(" ")})`);
    }
  }
  const sp = (a) => Math.max(...a) - Math.min(...a);
  pruefe(nahe(mittel(alle.gut1), 2.01, 0.05) && sp(alle.gut1) > 0.3, `Abweichung: 30 Messungen haben den Mittelwert ${mittel(alle.gut1).toFixed(3)} s und die Spanne ${sp(alle.gut1).toFixed(2)} s`);
  pruefe(nahe(sp(alle.gut10) / sp(alle.gut1), 0.1, 0.01) && nahe(mittel(alle.gut10), 2.01, 0.005), `Abweichung: zehn Schwingungen streuen ${(sp(alle.gut10) / sp(alle.gut1)).toFixed(3)}-mal so stark`);
  pruefe(nahe(mittel(alle.gut1) - mittel(alle.spaet1), 0.2, 1e-3) && nahe(mittel(alle.gut10) - mittel(alle.spaet10), 0.02, 1e-3), "Abweichung: der zu späte Start verkürzt nicht um 0,2 s und 0,02 s");
}

// ════════════════ 4. Hypothese ════════════════

const REIHE = { masse: { x: [50, 100, 150, 200, 250], T: () => pendel(1, 10), E: "g" }, laenge: { x: [0.25, 0.5, 1, 1.5, 2], T: (x) => pendel(x, 10), E: "m" }, winkel: { x: [5, 15, 30, 45, 60], T: (x) => pendel(1, x), E: "°" } };
async function hypothese(page) {
  for (const [art, R] of Object.entries(REIHE)) for (let n = 1; n <= 5; n++) {
    await waehle(page, "hy-h", art); await stelle(page, "hy-n", n);
    const wo = `Hypothese ${art}, n = ${n}`, s = await lies(page, "#hy-mount"), w = welt(s), r = await rollen(page, "#hy-mount"), P = pkt(s, w, "messpunkt"), x = R.x[n - 1];
    pruefe(P.length === n && P.every(([a, b], i) => nahe(a, R.x[i], w.sx * 0 + 0.02 / w.sx) && nahe(b, R.T(R.x[i]), 0.0201)), `${wo}: ${P.map((p) => p.map((v) => v.toFixed(3)).join("/")).join(" ")} passt nicht zum Pendel`);
    const T = P.map((p) => Number(p[1].toFixed(2)));
    pruefe(r.spanne.length === n && r.spanne.every((l, i) => nahe(w.Y(Math.min(l.y1, l.y2)) - T[i], 0.02, 1e-3) && nahe(T[i] - w.Y(Math.max(l.y1, l.y2)), 0.02, 1e-3) && nahe(l.x1, r.messpunkt[i].cx, 0.02)), `${wo}: ein Strich zeigt nicht ± 0,02 s`);
    // Pendel im Maßstab: 105 Bildpunkte je Meter; die Kugel hat das Volumen ihrer Masse
    const f = r.faden[0], ku = r.kugel[0], m = art === "masse" ? x : 100, l = art === "laenge" ? x : 1, g = art === "winkel" ? x : 10, lang = Math.hypot(f.x2 - f.x1, f.y2 - f.y1);
    pruefe(nahe(lang, 105 * l, 0.05) && nahe((Math.atan2(f.x2 - f.x1, f.y2 - f.y1) * 180) / Math.PI, g, 0.05) && nahe(ku.cx, f.x2, 0.01) && nahe(ku.cy, f.y2, 0.01), `${wo}: das Pendel ist ${(lang / 105).toFixed(2)} m lang gezeichnet`);
    pruefe(nahe(ku.r ** 3 / (8 * m), 64 / 100, 0.01), `${wo}: die Kugel hat nicht das Volumen von ${m} g`);
    pruefe(ku.cy + ku.r < 262 && ku.cx + ku.r < 300, `${wo}: die Kugel ragt in die Schrift oder ins Diagramm`);
    enthaelt(await bildText(page, "#hy-mount"), `${de(m)} g · ${de(l)} m · ${de(g)}°`, wo);
    const b = await textVon(page, "#hy-bilanz"), t = await textVon(page, "#hy-text"), d = Math.max(...T) - Math.min(...T);
    P.forEach((_, i) => enthaelt(b, `${de(R.x[i])}${R.E === "°" ? "" : " "}${R.E}: ${fest(T[i], 2)} s`, wo));
    enthaelt(b, `Größter minus kleinster Wert: ${fest(d, 2)} s`, wo);
    if (n > 1) enthaelt(b, d <= 0.04 + 1e-9 ? "nicht größer als 0,04 s: Er kann Zufall sein" : "größer als 0,04 s: Er ist echt", wo);
    if (n < 3) pruefe(/^Zu früh/.test(t), `${wo}: „${t}“`);
    else if (art === "masse") { pruefe(d <= 0.04 + 1e-9 && t.startsWith(`Widerlegt: Die Kugel ist schon ${x / 50}-mal so schwer`), `${wo}: „${t}“`); }
    else if (art === "laenge") pruefe(/^Bestätigt/.test(t) && T.every((v, i) => !i || v - T[i - 1] > 0.04) && nahe(T[2] / T[0], 2, 0.02) && R.x[2] / R.x[0] === 4, `${wo}: „${t}“`);
    else pruefe(n === 3 ? d <= 0.04 + 1e-9 && /noch nicht sicher/.test(t) : d > 0.04 && /^Widerlegt für große Auslenkungen/.test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ 5. Ausgleichsgerade ════════════════

const KENN = { erste: [21, 38, 62, 54, 101, 119], nach: [21, 38, 62, 79, 101, 119] };
async function diagramm(page) {
  for (const art of ["erste", "nach"]) {
    await waehle(page, "dg-p", art);
    const P = KENN[art].map((i, k) => [k + 1, i]), summe = (m, b) => P.reduce((a, [u, i]) => a + Math.abs(i - m * u - b), 0);
    let best = [Infinity]; for (let m = 10; m <= 30; m++) for (let b = -20; b <= 20; b += 2) if (summe(m, b) < best[0]) best = [summe(m, b), m, b];
    pruefe(nahe(best[1], 20, 1) && Math.abs(best[2]) <= 4 && summe(20, 0) <= best[0] + 4, `Diagramm ${art}: am besten passt ${best[1]} mA/V mit ${best[2]} mA`);
    for (const [m, b] of [[10, -20], [10, 0], [14, 10], [20, 0], [19, 2], [20, 2], [21, -2], [30, 20], [24, -14], [25, 0], [30, -20], [11, 20], [best[1], best[2]]]) {
      await stelle(page, "dg-m", m); await stelle(page, "dg-b", b);
      const wo = `Diagramm ${art}, ${m} mA/V, ${b} mA`, s = await lies(page, "#dg-mount"), w = welt(s), r = await rollen(page, "#dg-mount"), Q = pkt(s, w, "messpunkt"), g = r.gerade[0];
      pruefe(Q.length === 6 && Q.every(([u, i], k) => nahe(u, P[k][0], 0.01) && nahe(i, P[k][1], 0.1)), `${wo}: die Messpunkte liegen falsch`);
      const a = [w.X(g.x1), w.Y(g.y1)], e = [w.X(g.x2), w.Y(g.y2)];
      pruefe(nahe(a[0], 0, 0.01) && nahe(a[1], b, 0.1) && nahe((e[1] - a[1]) / (e[0] - a[0]), m, 0.05) && e[1] <= 160.1, `${wo}: die Gerade beginnt bei ${a[1].toFixed(1)} mA mit ${((e[1] - a[1]) / (e[0] - a[0])).toFixed(2)} mA/V`);
      const dr = pfad(s, w, "dreieck"); pruefe(dr.length === 3 && nahe(dr[0][0], 0, 0.01) && nahe(dr[1][0], 5, 0.01) && nahe(dr[1][1], b, 0.1) && nahe(dr[2][1], b + 5 * m, 0.1), `${wo}: das Steigungsdreieck stimmt nicht`);
      const ab = P.map(([u, i]) => Math.abs(i - m * u - b)), da = ab.filter((x) => x > 1e-9);
      pruefe((r.abstand || []).length === da.length && (r.abstand || []).every((l, k) => nahe(Math.abs(w.Y(l.y1) - w.Y(l.y2)), da[k], 0.15) && l.x1 === l.x2), `${wo}: die roten Abstände sind nicht so lang wie ${da.join(", ")}`);
      const bi = await textVon(page, "#dg-bilanz"), t = await textVon(page, "#dg-text"), S = summe(m, b), ue = P.filter(([u, i]) => i > m * u + b).length, un = P.filter(([u, i]) => i < m * u + b).length;
      enthaelt(bi, `${ab.map((x) => de(x, 0)).join(" + ")} = ${de(S, 0)} mA`, wo); enthaelt(bi, `= ${m} mA/V, bei 0 V liegt die Gerade bei ${de(b)} mA`, wo); pruefe(new RegExp(`Steigung: ${5 * m} mA ?5 V ?=`).test(bi), `${wo}: der Bruch der Steigung fehlt in „${bi.slice(0, 80)}“`);
      enthaelt(bi, `${ue} Punkte liegen über der Geraden, ${un} darunter${6 - ue - un ? `, ${6 - ue - un} genau darauf` : ""}.`, wo);
      pruefe(/durch den Ursprung: R = /.test(bi) === (b === 0), `${wo}: der Widerstand steht nur bei einer Ursprungsgeraden`); if (b === 0) { const q = bi.match(/R = 1 V : ([\d,]+) A [=≈] ([\d,]+) Ω/); pruefe(!!q && nahe(z(q[1]) * 1000, m, 1e-9) && passt(q[2], 1000 / m), `${wo}: R = ${q && q[2]} Ω`); }
      const gut = S <= best[0] + 4; pruefe(gut ? (art === "nach" ? /^So liegt die Gerade gut/ : /^Fünf Punkte passen gut/).test(t) : ue >= 5 ? /Schiebe sie höher/.test(t) : un >= 5 ? /Schiebe sie tiefer/.test(t) : /Die Abstände sind noch groß/.test(t), `${wo}: Summe ${S}, kleinste ${best[0]} — „${t}“`);
    }
  }
  // Der Ausreißer: ohne ihn liegen alle Punkte höchstens 3 mA neben 20 mA/V, er selbst 26 mA.
  pruefe(KENN.erste.every((i, k) => (Math.abs(i - 20 * (k + 1)) <= 2) === (k !== 3)) && KENN.nach.every((i, k) => Math.abs(i - 20 * (k + 1)) <= 2), "Diagramm: bei 4 V liegt kein eindeutiger Ausreißer");
}

// ════════════════ 6. Zusammenhänge ════════════════

const DATEN = {
  rad: { x: [2, 4, 6, 8, 10], gesetz: (t) => 5 * t, tol: 0.35, gleich: 0, xn: "t", yn: "s", xe: "s", ye: "m" },
  gas: { x: [4, 5, 8, 10, 20], gesetz: (V) => 10 / V, tol: 0.02, gleich: 1, xn: "V", yn: "p", xe: "ml", ye: "bar" },
  fall: { x: [0.2, 0.3, 0.4, 0.5, 0.6], gesetz: (t) => (9.81 * t * t) / 2, tol: 0.011, gleich: 2, xn: "t", yn: "s", xe: "s", ye: "m" },
  pendel: { x: [0.25, 0.5, 1, 1.5, 2], gesetz: (l) => pendel(l, 10), tol: 0.011, gleich: -1, xn: "l", yn: "T", xe: "m", ye: "s" },
};
async function proportional(page) {
  for (const [d, D] of Object.entries(DATEN)) for (const q of [0, 1, 2]) {
    await waehle(page, "pr-d", d); await waehle(page, "pr-x", q);
    const wo = `Zusammenhang ${d}, Auftragung ${q}`, s = await lies(page, "#pr-mount"), w = welt(s), P = pkt(s, w, "messpunkt"), rechts = D.x.map((x) => [x, 1 / x, x * x][q]);
    const t = await page.evaluate(() => [...document.querySelectorAll("#pr-bilanz table tr")].map((tr) => ({ kopf: tr.children[0].innerText.trim(), w: [...tr.children].slice(1).map((c) => c.innerText.trim()), an: [...tr.children].slice(1).every((c) => c.classList.contains("wa")) })));
    const y = t[1].w.map(z);
    pruefe(t.length === 5 && t[0].w.map(z).every((x, i) => x === D.x[i]) && y.every((v, i) => nahe(v, D.gesetz(D.x[i]), D.tol)), `${wo}: die Messwerte ${t[1].w.join(" ")} passen nicht zum Gesetz`);
    pruefe(P.length === 5 && P.every(([a, b], i) => nahe(a, rechts[i], 0.02 / w.sx + 1e-9) && nahe(b, y[i], 0.02 / w.sy + 1e-9)), `${wo}: die Punkte liegen nicht bei ${rechts.map((x) => x.toFixed(3))}`);
    const Z = [D.x.map((x, i) => y[i] / x), D.x.map((x, i) => y[i] * x), D.x.map((x, i) => y[i] / x / x)], streu = Z.map((l) => (Math.max(...l) - Math.min(...l)) / mittel(l)), gleich = streu.map((v) => v < 0.06);
    pruefe(gleich.every((g, i) => g === (i === D.gleich)) && streu.every((v, i) => i === D.gleich || v > 0.3), `${wo}: gleich bleibt ${gleich} (Streuung ${streu.map((v) => v.toFixed(3))})`);
    Z.forEach((l, i) => { const zeile = t[2 + i]; pruefe(zeile.kopf.replace(/\s/g, "") === [`${D.yn}:${D.xn}`, `${D.yn}·${D.xn}`, `${D.yn}:${D.xn}²`][i] && zeile.w.every((v, k) => passt(v, l[k])) && zeile.an === gleich[i], `${wo}: die Zeile „${zeile.kopf}“ stimmt nicht (${zeile.w.join(" ")})`); });
    const g = s.linien.find((l) => l.rolle === "gerade"), v = pfad(s, w, "verbindung"), ok = q === D.gleich;
    pruefe(!!g === ok && !!v.length === !ok, `${wo}: eine Ursprungsgerade ist ${g ? "" : "nicht "}gezeichnet`);
    if (g) pruefe(nahe(w.X(g.x1), 0, 1e-3 / w.sx) && nahe(w.Y(g.y1), 0, 0.02 / w.sy) && nahe(w.Y(g.y2) / w.X(g.x2) / mittel(Z[q]), 1, 2e-3), `${wo}: die Gerade hat nicht die Steigung ${mittel(Z[q]).toFixed(3)}`);
    else pruefe(v.every((p, i) => !i || p[0] > v[i - 1][0]), `${wo}: die Verbindung läuft zurück`);
    const tx = await textVon(page, "#pr-text"), nach = [D.xn, `1 : ${D.xn}`, `${D.xn}²`][q];
    pruefe(ok ? tx.includes(`${D.yn} proportional zu ${nach}.`) : d === "pendel" ? /keine der drei Auftragungen/.test(tx) && D.x.every((l, i) => nahe(y[i] ** 2 / l, 4, 0.1)) : /^Keine Gerade durch den Ursprung/.test(tx), `${wo}: „${tx}“`);
    enthaelt(await textVon(page, "#pr-bilanz"), D.gleich < 0 ? "Keine der drei Zeilen bleibt gleich." : `Fast gleich bleibt nur ${[`${D.yn} : ${D.xn}`, `${D.yn} · ${D.xn}`, `${D.yn} : ${D.xn}²`][D.gleich]}.`, wo);
  }
}

// ════════════════ 7. Computer ════════════════

async function computer(page) {
  const kraft = (t) => (t <= 24 || t >= 34 ? 0 : 200 * Math.cos(((t - 29) * Math.PI) / 10)), sicht = {};
  for (const [i, rate] of [20, 50, 100, 200, 500, 1000, 2000].entries()) for (const v of [0, 1, 4, 7, 9, 13, 19]) {
    await stelle(page, "co-r", i); await stelle(page, "co-v", v);
    const wo = `Computer ${rate}/s, ${v} ms`, s = await lies(page, "#co-mount"), w = welt(s), M = pkt(s, w, "messwert"), W = pfad(s, w, "wirklich"), G = pfad(s, w, "gemessen"), dt = 1000 / rate;
    enthaelt(await textVon(page, "#co-r-anzeige"), `${de(rate)} je Sekunde`, wo);
    pruefe(W.length > 400 && W.every(([t, F]) => nahe(F, kraft(t), 0.6)), `${wo}: die wirkliche Kraft ist keine Halbwelle mit 200 N von 24 ms bis 34 ms`);
    pruefe(M[0][0] >= -0.01 && M[0][0] < dt + 0.01 && M.every(([t, F], k) => nahe(t, M[0][0] + k * dt, 0.03) && nahe(F, kraft(t), 2)) && M[M.length - 1][0] > 60 - dt - 0.05, `${wo}: die Messwerte liegen nicht alle ${dt} ms auf der Kurve`);
    pruefe(G.length === M.length && G.every(([t, F], k) => nahe(t, M[k][0], 0.03) && nahe(F, M[k][1], 0.1)), `${wo}: die Linie verbindet nicht die Messwerte`);
    const im = M.filter(([t]) => t > 24.02 && t < 33.98).length, max = Math.round(Math.max(...M.map((m) => m[1]))), b = await textVon(page, "#co-bilanz"), t = await textVon(page, "#co-text");
    for (const x of [`1 s : ${de(rate)} = ${de(dt, 1)} ms`, `Messwerte während des Stoßes (10 ms): ${im}`, `Größter Messwert: ${max} N`, `3 · ${de(rate)} = ${de(3 * rate)} Messwerte`]) enthaelt(b, x, wo);
    pruefe(im === 0 ? max === 0 && /nichts bemerkt/.test(t) : rate < 500 ? /hat den Stoß bemerkt|gut zu erkennen/.test(t) : rate <= 1000 ? /gut zu erkennen/.test(t) : /nur die Datenmenge wächst/.test(t), `${wo}: „${t}“`);
    (sicht[rate] = sicht[rate] || []).push(max);
  }
  pruefe(Math.max(...sicht[20]) === 0 && [50, 100].every((r) => Math.min(...sicht[r]) === 0 && Math.max(...sicht[r]) === 200) && sicht[1000].every((x) => x >= 195), `Computer: wie groß die Kraft erscheint, hängt nicht so vom Zufall ab, wie es dasteht (${JSON.stringify(sicht)})`);
}

// ════════════════ 8. Protokoll ════════════════

const TEILE = [["Frage und Hypothese", /\?$|^Wir vermuten/], ["Material und Aufbau", /^Faden 1,00 m, Stoppuhr/], ["Durchführung", /^Wir lenken/], ["Messwerte", /^100 g: 20,0 s;/], ["Auswertung", /^Mittelwerte:/], ["Fehlerbetrachtung", /weichen wir bis zu/], ["Ergebnis", /ist widerlegt\.$/]];
async function protokoll(page) {
  const S = await page.evaluate(() => [...document.querySelectorAll(".pf-saetze li")].map((l) => ({ t: l.querySelector("span").textContent.replace(/[„“]/g, "").trim(), o: [...l.querySelectorAll("option")].map((x) => x.textContent) })));
  const ziel = S.map((s) => TEILE.findIndex(([, r]) => r.test(s.t)));
  pruefe(S.length === 8 && !ziel.includes(-1) && new Set(ziel).size === 7 && S.every((s) => JSON.stringify(s.o) === JSON.stringify(["wähle …", ...TEILE.map((t) => t[0])])), `Protokoll: die acht Sätze oder die Teile stimmen nicht (${ziel})`);
  pruefe(ziel.every((g, i) => !i || Math.abs(g - ziel[i - 1]) !== 1), `Protokoll: zwei aufeinanderfolgende Teile stehen nebeneinander (${ziel})`);
  const w100 = (S.find((x) => /^100 g: 20,0/.test(x.t)).t.match(/[\d,]+ s/g) || []).map((x) => z(x.replace(" s", "")) / 10), mw = (S[0].t.match(/: ([\d,]+) s, ([\d,]+) s und ([\d,]+) s/) || []).slice(1).map(z);
  pruefe(w100.length === 5 && nahe(mittel(w100), mw[1], 1e-9) && Math.max(...mw) - Math.min(...mw) <= 0.02 + 1e-9, `Protokoll: zu 100 g gehört der Mittelwert ${mittel(w100).toFixed(3)} s, in der Auswertung steht ${mw.join(", ")}`);
  const setze = async (w) => { for (let i = 0; i < 8; i++) await waehle(page, `pk-${i + 1}`, w[i]); };
  const schritte = [Array(8).fill(0), ziel.map((g, i) => (i < 4 ? g + 1 : 0)), ziel.map((g) => g + 1), ziel.map((g, i) => (i === 2 ? 1 : g + 1)), ziel.map((g) => ((g + 1) % 7) + 1)];
  for (const [k, W] of schritte.entries()) {
    await setze(W);
    const wo = `Protokoll, Stand ${k + 1}`, r = await rollen(page, "#pk-mount"), sz = r.satz || [], da = W.filter((x) => x).length, gut = W.filter((x, i) => x === ziel[i] + 1).length;
    pruefe(sz.length === da && sz.every((s) => s["data-teil"] === W[s["data-nr"] - 1] && s.text.startsWith(S[s["data-nr"] - 1].t) && /gruen/.test(s.klasse) === (ziel[s["data-nr"] - 1] + 1 === s["data-teil"])), `${wo}: ein Satz steht im falschen Teil oder in der falschen Farbe`);
    const reihen = await page.evaluate(() => [...document.querySelectorAll("#pk-mount rect.pf-feld")].map((e) => [Number(e.getAttribute("y")), Number(e.getAttribute("height"))]));
    pruefe(sz.every((s) => s.y > reihen[s["data-teil"] - 1][0] && s.y < reihen[s["data-teil"] - 1][0] + reihen[s["data-teil"] - 1][1]), `${wo}: ein Satz steht nicht in der Zeile seines Teils`);
    pruefe(await page.evaluate(() => [...document.querySelectorAll('#pk-mount [data-rolle="satz"]')].every((t) => { const b = t.getBBox(); return b.x + b.width < 628; })), `${wo}: ein Satz ragt aus dem Protokoll`);
    const b = await textVon(page, "#pk-bilanz"), t = await textVon(page, "#pk-text");
    enthaelt(b, `Zugeordnet: ${da} von 8 Sätzen, davon richtig: ${gut}${da > gut ? `, falsch: ${da - gut}` : ""}`, wo);
    const falsch = W.findIndex((x, i) => x && x !== ziel[i] + 1);
    pruefe(da === 0 ? /^Wähle/.test(t) : gut === 8 ? /^Alles am richtigen Platz/.test(t) : falsch >= 0 ? t.startsWith(`Satz ${falsch + 1} gehört woanders hin.`) : /^Bis jetzt stimmt alles/.test(t), `${wo}: „${t}“`);
  }
}

// ════════════════ Beispiele und Kontrollfragen ════════════════

async function beispiele(page) {
  let k = await kasten(page, "sec-messen"); for (const x of [`30 V : 30 = ${de(1)} V`, `(7 ± ${de(0.5)}) V`, `0,5 : 7 ≈ ${de(0.5 / 7, 3)}, also rund ${de(50 / 7, 0)} %`, `(7 ± ${de(15 / 60)}) V`, `0,25 : 7 ≈ ${de(0.25 / 7, 3)}, also rund ${de(25 / 7, 0)} %`]) enthaelt(k, x, "Beispiel Messbereich");
  k = await kasten(page, "sec-vorsaetze"); for (const x of ["Also 7 · 10−5 m", `das sind ${de(7e-5 * 1e6)} µm`]) enthaelt(k, x, "Beispiel Haar");
  k = await kasten(page, "sec-vorsaetze", "wissen-box"); pruefe(/10−9 10−6 10−3 103 106 109/.test(k), `Beispiel Haar: die Tabelle der Vorsätze lautet „${k}“`);
  k = await kasten(page, "sec-abweichung"); for (const x of [`20,3 s : 10 = ${de(20.3 / 10)} s`, `0,2 s : 10 = ${de(0.02)} s`, "T = (2,03 ± 0,02) s"]) enthaelt(k, x, "Beispiel zehn Schwingungen");
  k = await kasten(page, "sec-hypothese"); for (const x of ["0,25 m braucht 1,01 s", `1 m braucht ${de(pendel(1, 10))} s`, `2 · 2,01 s = ${de(4.02)} s`]) enthaelt(k, x, "Beispiel Treppenhaus"); pruefe(nahe(pendel(0.25, 10), 1.01, 0.02) && nahe(pendel(4, 10), 4.02, 0.005), `Beispiel Treppenhaus: 4 m ergeben ${pendel(4, 10)} s`);
  k = await kasten(page, "sec-diagramm"); for (const x of [`100 mA : 5 V = ${de(100 / 5)} mA/V`, `20 mA = ${de(0.02)} A`, `1 V : 0,02 A = ${de(1 / 0.02)} Ω`, `9 · 20 mA = ${de(180)} mA`]) enthaelt(k, x, "Beispiel Widerstand");
  k = await kasten(page, "sec-proportional"); for (const x of [`0,78 : 0,20 = ${de(0.78 / 0.2)}-mal so weit`, `0,20 : 0,04 = ${fest(0.2 / 0.04, 1)}`, `0,78 : 0,16 ≈ ${de(0.78 / 0.16, 1)}`, `etwa ${de(9.81 / 2, 1)} m tief`]) enthaelt(k, x, "Beispiel Stein");
  k = await kasten(page, "sec-computer"); for (const x of [`20 : 0,01 s = ${de(20 / 0.01)} Messwerte je Sekunde`, `100 · 0,01 = ${de(1)} Messwert`]) enthaelt(k, x, "Beispiel Stoß");
}
async function quizze(page) {
  await pruefeQuizze(page, pruefe, 8, {
    "quiz-messen": (o) => { const best = [3, 15, 30].find((b) => b >= 8); return o.startsWith(`${best} V: groß genug`); },
    "quiz-vorsaetze": (o) => { const m = o.match(/^([\d,]+) (.)A$/); return !!m && nahe((z(m[1]) * { n: 1e-9, µ: 1e-6, m: 1e-3 }[m[2]]) / 0.0000042, 1, 1e-9); },
    "quiz-abweichung": (o) => /zweiten Maßband vergleichen/.test(o),
    "quiz-hypothese": (o) => /^Sie hat sich bewährt, eine einzige sichere Gegenmessung/.test(o),
    "quiz-diagramm": (o) => /noch einmal und schreibe beides ins Protokoll/.test(o),
    "quiz-proportional": (o) => { const v = [1, 2], s = [1, 4], f = { "Bremsweg geteilt durch Geschwindigkeit": (i) => s[i] / v[i], "Bremsweg mal Geschwindigkeit": (i) => s[i] * v[i], "Bremsweg geteilt durch das Quadrat der Geschwindigkeit": (i) => s[i] / v[i] ** 2, "Bremsweg minus Geschwindigkeit": (i) => s[i] - v[i] }[o]; return !!f && f(0) === f(1); },
    "quiz-computer": (o) => /^etwa einmal je Minute/.test(o),
    "quiz-protokoll": (o) => /zeigt das Thermometer 62 °C/.test(o),
  });
}

// ════════════════ Aufgaben ════════════════

const RUNDEN = 20;
// Gemessen mit UPLANT_ZUEGE=20 und werkzeug-streuung.js: geschätzte Zahl verschiedener Aufgaben 236, 455, 535, 75, 79, 61, 36, 154, 86, 262, 47, 218.
const SCHRANKE = [15, 16, 16, 12, 12, 11, 9, 14, 12, 15, 10, 14];
// Die Figur der Aufgabe „Die Steigung ablesen“: Steigung der Geraden und das erste Kreuz zweier Gitterlinien, das genau auf ihr liegt.
const liesFigur = (page, box) => page.evaluate((b) => {
  const s = document.querySelector(`${b} .aufgabe-prompt svg`); if (!s) return null;
  const n = (e, a) => Number(e.getAttribute(a)), y = [...s.querySelectorAll("line[data-wert]")].map((l) => [Number(l.dataset.wert), n(l, "y1")]), x = [...s.querySelectorAll("line[data-wert-x]")].map((l) => [Number(l.dataset.wertX), n(l, "x1")]), g = s.querySelector('[data-rolle="gerade"]');
  return { x, y, g: ["x1", "y1", "x2", "y2"].map((a) => n(g, a)), p: [...s.querySelectorAll('[data-rolle="messpunkt"]')].map((c) => [n(c, "cx"), n(c, "cy")]), titel: [...s.querySelectorAll("text")].map((t) => t.textContent).join(" | ") };
}, box);
const ART = [(x, y) => y / x, (x, y) => y * x, (x, y) => y / x / x];
// Zwei Teile, damit sie beim Entwickeln gleichzeitig laufen können: Aufgaben 1–6 und 7–12.
async function aufgaben(page, von, bis) {
  const auf = [
    ["E1 Zeiger", (f) => {
      const m = f.match(/hat 30 Teilstriche\. Eingestellt ist der Messbereich (\d+) (V|mA), und der Zeiger steht auf dem (\d+)\. Teilstrich\. Wie groß ist die (\S+) in (V|mA)/); if (!m) return null;
      const B = z(m[1]), k = z(m[3]), w = halbiere((x) => (x / B) * 30 - k, 0, B); pruefe(m[2] === m[5] && (m[4] === "Spannung") === (m[2] === "V"), `E1: Größe und Einheit passen nicht („${f}“)`);
      return { richtig: w, toleranz: 1e-6, falsch: [[k, "Nummer des Teilstrichs"], [k / 30, "Anteil am Messbereich"], [B - w, "falschen Seite gezählt"]] };
    }],
    ["E2 Protokoll ordnen", (f) => {
      // Der Teil jedes Satzes wird am Inhalt erkannt.
      const s = [...f.matchAll(/\((\d)\) (.+?)(?= \(\d\)| Ordne)/g)].map((m) => [Number(m[1]), m[2]]); if (s.length !== 5) return null;
      const art = (x) => (/\?$/.test(x) ? 0 : /^(Stativ|Zwei gleiche|Konstantandraht|Tennisball)/.test(x) ? 1 : /^Wir /.test(x) ? 2 : /: .*;|^Nach 10 min:/.test(x) ? 3 : 4);
      const o = [0, 1, 2, 3, 4].map((a) => s.filter(([, x]) => art(x) === a)); if (o.some((x) => x.length !== 1)) return null;
      const [a, b, c, d, e] = o.map((x) => x[0][0]), q = (...x) => Number(x.join("")), r = q(a, b, c, d, e); pruefe(r !== 12345 && r !== 54321, "E2: die Sätze stehen schon in der Reihenfolge des Protokolls");
      return { richtig: r, toleranz: 0.01, falsch: [[q(e, d, c, b, a), "Reihenfolge rückwärts"], [q(a, b, c, e, d), "Erst kommen die Messwerte"], [q(b, a, c, d, e), "Die Frage steht vor dem Material"], [q(a, c, b, d, e), "legt zuerst das Material bereit"]] };
    }],
    ["E3 Vorhersagen", (f) => {
      const prop = / ist proportional /.test(f), anti = / antiproportional /.test(f), m = f.match(/Bei ([\d,]+) V fließen ([\d,]+) mA\. .+ bei ([\d,]+) V/) || f.match(/([\d,]+) cm³ wiegen ([\d,]+) g\. .+ wiegen ([\d,]+) cm³/) || f.match(/Bei ([\d,]+) ml beträgt er ([\d,]+) bar\. .+ bei ([\d,]+) ml/) || f.match(/Mit ([\d,]+) km\/h dauert die Fahrt ([\d,]+) min\. .+ mit ([\d,]+) km\/h/); if (!m || prop === anti) return null;
      const [a, y, b] = m.slice(1).map(z), P = y * (b / a), A = y * (a / b), r = prop ? P : A;
      if (/Metallstücks/.test(f)) pruefe([2.7, 7.9, 8.9].some((q) => nahe(y / a, q, 0.03)), `E3: ${y} g auf ${a} cm³ — diese Dichte hat keines der drei Metalle`);
      return { richtig: r, toleranz: 1e-6, falsch: [[prop ? A : P, prop ? "Der Quotient bleibt gleich" : "Das Produkt bleibt gleich"], ...(y + b - a > 0 ? [[y + b - a, "Nicht denselben Betrag"]] : [])] };
    }],
    ["M1 Mittelwert", (f) => {
      const t = f.match(/: ((?:[\d,]+ (?:s|cm|V)(?:; )?){5})\./); if (!t) return null;
      const w = t[1].split(";").map((x) => z(x.replace(/[^\d,]/g, ""))), M = mittel(w), ab = w.map((x) => Math.abs(x - M)), u = Math.max(...ab);
      return { felder: [M, u], toleranz: 1e-6, falschFelder: [[0, 5 * M, "Das ist die Summe"], [0, (5 * M) / 4, "fünf Messwerte, nicht vier"], [1, Math.max(...w) - Math.min(...w), "größter minus kleinster"], [1, mittel(ab), "mittlere Abweichung"]] };
    }],
    ["M2 Vorsatz", (f) => {
      const m = f.match(/ (0,0*[1-9]\d*) (?:m|A|s|V)(?: groß)?\. Schreibe die Zahl als ([\d,]+) · 10n: Wie groß ist der Exponent n\? Wie viele (µ|m|n)(?:m|A|s|V) sind es/); if (!m) return null;
      const w = z(m[1]), a = z(m[2]), e = Math.round(Math.log10(w / a)), v = w / { µ: 1e-6, m: 1e-3, n: 1e-9 }[m[3]]; pruefe(nahe((a * 10 ** e) / w, 1, 1e-9) && a >= 1 && a < 10, `M2: ${m[1]} ist nicht ${m[2]} · 10^${e}`);
      const ein = (x) => Number(x.toPrecision(6));
      return { felder: [e, ein(v)], toleranz: 1e-6, falschFelder: [[0, -e, "Der Exponent ist negativ"], [0, e + 1, "Zähle die Stellen"], [1, ein(v / 1000), "Um drei Stellen verrutscht"], [1, ein(v * 1000), "Um drei Stellen verrutscht"], ...(nahe(v, a, 1e-9) ? [] : [[1, a, "nur die Ziffern"]])] };
    }],
    ["M3 Steigung", (f, r) => {
      const m = f.match(/Welche Masse in Gramm hätten (\d+) cm³/); if (!m || !r) return null;
      const ach = (l, p) => { const a = l[0], b = l[l.length - 1]; return a[0] + ((p - a[1]) * (b[0] - a[0])) / (b[1] - a[1]); }, X = (p) => ach(r.x, p), Y = (p) => ach(r.y, p), v = z(m[1]);
      const roh = Y(r.g[3]) / X(r.g[2]), kreuz = r.x.flatMap(([V]) => r.y.map(([M]) => [V, M])).filter(([V, M]) => V > 0 && M > 0 && V <= X(r.g[2]) * 1.001 && nahe(M / V / roh, 1, 0.004));
      pruefe(nahe(X(r.g[0]), 0, 1e-6) && nahe(Y(r.g[1]), 0, 1e-6) && kreuz.length >= 1, `M3: die Gerade trifft kein Kreuz der Gitterlinien (Steigung ${roh.toFixed(4)})`); if (!kreuz.length) return null;
      const rho = kreuz[0][1] / kreuz[0][0], hoch = Math.max(...r.y.map((q) => q[0]));
      pruefe(r.p.length === 5 && r.p.every(([x, y]) => Math.abs(Y(y) - rho * X(x)) < 0.08 * hoch) && r.p.some(([x, y]) => Y(y) > rho * X(x)) && r.p.some(([x, y]) => Y(y) < rho * X(x)), "M3: die Messpunkte liegen nicht beidseits der Geraden");
      const stoff = { Glas: 2.5, Spiritus: 0.8, Salzwasser: 1.2, Eichenholz: 0.75, Ziegel: 1.8, Beton: 2.4, Zucker: 1.6, Kork: 0.2, Styropor: 0.02, Glycerin: 1.25 }, name = (r.titel.match(/Masse m in g: (\S+)/) || [])[1];
      pruefe(nahe(stoff[name], rho, 1e-6), `M3: ${name} hat nicht die Dichte ${rho}`);
      return { felder: [rho, rho * v], toleranz: 1e-6, falschFelder: [[0, 1 / rho, "Umgekehrt"], [1, v / rho, "Malnehmen"]] };
    }, liesFigur],
    ["S1 Messbereich", (f) => {
      const m = f.match(/Eine Spannung von ([\d,]+) V wird zweimal gemessen: im Messbereich (\d+) V und im Messbereich (\d+) V/); if (!m) return null;
      const [U, a, b] = m.slice(1).map(z), p = (B) => (100 / U) * (B / 30 / 2), e = Math.round;
      return { felder: [e(10 * p(a)) / 10, e(10 * p(b)) / 10], toleranz: 0.051, falschFelder: [[0, 2 * p(a), "ganzer Teilstrich"], [0, 100 / 60, "Teile durch den Messwert"], [0, a / 60, "Genauigkeit in Volt"], [1, 2 * p(b), "ganzer Teilstrich"], [1, 100 / 60, "Teile durch den Messwert"], [1, b / 60, "Genauigkeit in Volt"]] };
    }],
    ["S2 Quadrat", (f) => {
      const m = f.match(/Mit ([\d,]+) km\/h ist er ([\d,]+) m lang.+ auf ([\d,]+) steigt/) || f.match(/In ([\d,]+) s sind es ([\d,]+) m.+ auf ([\d,]+) steigt/) || f.match(/Bei ([\d,]+) V sind es ([\d,]+) W.+ auf ([\d,]+) steigt/); if (!m || !/proportional zum Quadrat/.test(f)) return null;
      const [a, y, b] = m.slice(1).map(z), q = b / a, n = (b * b) / (a * a);
      if (/Bremsweg/.test(f)) pruefe(nahe(y / (a / 10) ** 2, 0.75, 0.251), `S2: ${y} m Bremsweg bei ${a} km/h gibt es nicht`);
      if (/Stein/.test(f)) pruefe(nahe(y / a / a, 4.905, 0.1), `S2: in ${a} s fällt der Stein nicht ${y} m`);
      return { felder: [n, n * y], toleranz: 1e-6, falschFelder: [[0, q, "mit sich selbst mal"], ...(nahe(2 * q, n, 1e-9) ? [] : [[0, 2 * q, "nicht verdoppeln"], [1, 2 * q * y, "nicht verdoppeln"]]), [1, q * y, "gilt für proportionale Größen"]] };
    }],
    ["S3 Messrate", (f) => {
      const m = f.match(/ nur (\d+) ms lang\. Ein Sensor misst ([\d.]+)-mal je Sekunde\. .+ damit es (\d+) Messwerte sind/); if (!m) return null;
      const [d, r, n] = m.slice(1).map(z), jeMs = r / 1000, w = halbiere((x) => (x / 1000) * d - n, 0, 1e6);
      return { felder: [jeMs * d, w], toleranz: 1e-4, falschFelder: [[0, d * r, "erst in Sekunden um"], [0, r / d, "Malnehmen"], [1, n / d, "je Millisekunde"], [1, d * n, "Teilen"]] };
    }],
    ["K1 viele Schwingungen", (f) => {
      const m = f.match(/^(\d+) Schwingungen eines Pendels dauern zusammen ([\d,]+) s\. .+ bis zu ([\d,]+) s daneben.+ auf ([\d,]+) ms genau bekannt/); if (!m) return null;
      const [n, t, u, g] = m.slice(1).map(z), N = halbiere((x) => g - (1000 * u) / x, 1, 1e4), ms = (1000 * u) / n;
      return { felder: [t / n, ms, N], toleranz: 1e-4, falschFelder: [[0, t, "alle Schwingungen zusammen"], [0, n / t, "Umgekehrt"], [1, 1000 * u, "verteilt sich auf alle"], [1, u / n, "Das sind Sekunden"], [2, N / 10, "Um den Faktor zehn"], [2, u * g, "Teilen"]] };
    }],
    ["K2 Pendelgesetz", (f) => {
      const m = f.match(/Ein Pendel von ([\d,]+) m Länge hat die Schwingungsdauer ([\d,]+) s\. .+ das (\d)-mal so lange für eine Schwingung braucht\? .+ nur ein (Viertel|Neuntel) so lang/); if (!m) return null;
      const l = z(m[1]), T = z(m[2]), q = z(m[3]), teil = m[4] === "Viertel" ? 4 : 9, r = Math.sqrt(teil); pruefe(nahe(T, pendel(l, 3), 0.0051), `K2: ein Pendel von ${l} m braucht ${pendel(l, 3).toFixed(3)} s, in der Aufgabe stehen ${T} s`);
      // nachgerechnet über die Pendelformel: gesuchte Länge durch Halbieren
      const L = halbiere((x) => pendel(x, 3) - q * pendel(l, 3), 0, 50), T2 = T * (pendel(l / teil, 3) / pendel(l, 3));
      return { felder: [Number(L.toFixed(6)), Math.round(100 * T2) / 100], toleranz: 0.0051, falschFelder: [[0, q * l, "Das reicht nicht"], [0, l / (q * q), "kürzeres Pendel schwingt schneller"], [1, T / teil, "Die Länge ist durch"], [1, T * r, "kürzeres Pendel schwingt schneller"]] };
    }],
    ["K3 Tabelle", (f) => {
      const w = [...f.matchAll(/x = (\d+): y = ([\d,]+)/g)].map((m) => m.slice(1).map(z)), m = f.match(/gehört zu x = (\d+)/); if (w.length !== 3 || !m) return null;
      const art = ART.findIndex((g) => w.every(([x, y]) => nahe(g(x, y) / g(...w[0]), 1, 1e-3))), c = ART.map((g) => g(...w[0])), x = z(m[1]), [a, y] = w[2], v = [y * (x / a), y * (a / x), y * (x / a) ** 2]; if (art < 0) return null;
      pruefe(ART.filter((g) => w.every(([p, q]) => nahe(g(p, q) / g(...w[0]), 1, 1e-2))).length === 1, "K3: mehr als eine Zeile bleibt gleich");
      return { felder: [c[art], v[art]], toleranz: 1e-4, falschFelder: [0, 1, 2].filter((i) => i !== art).flatMap((i) => [[0, c[i], "nur in der ersten Spalte"], [1, v[i], ["bei proportionalen Größen", "bei antiproportionalen Größen", "mit dem Quadrat von x wächst"][i]]]) };
    }],
  ];
  for (let i = von; i < bis; i++) {
    const [name, deute, liesRoh] = auf[i];
    await pruefeAufgabe(page, bericht, { nr: i + 1, name, runden: RUNDEN, mindestensVerschieden: SCHRANKE[i], deute, liesRoh, loesung: true });
  }
}

// ════════════════ Gerüst ════════════════

async function geruest(page) {
  await pruefeGeruest(page, pruefe, {
    seite: SEITE, abschnitte: ["sec-messen", "sec-vorsaetze", "sec-abweichung", "sec-hypothese", "sec-diagramm", "sec-proportional", "sec-computer", "sec-protokoll"], ziele: 8, brot: "1. Theoretische Grundlagen",
    klasse: 10, einheit: "praxis-und-forschung", einheitKarte: "5. Praxis und Forschung", praefix: "pf",
    karten: [["physik/klasse-10/praxis-und-forschung/index.html", "grundlagen.html", "1. Theoretische Grundlagen"]],
    optional: [], optionalKaesten: ["Fallbeschleunigung mit dem Handy"],
    nurOptional: /Fallbeschleunigung|Supraleiter|Stabhoch|Dehnungsmessstreifen/,
    formeln: ["Messbereich und Ablesen", "Vorsätze", "Zufällige und systematische Abweichungen", "Von der Hypothese zum Naturgesetz", "Ausgleichsgerade", "Zusammenhänge erkennen", "Passende Messrate", "Das Protokoll"],
    groessen: [["Ω", /an einem Widerstand von 500 Ω/], ["U", /die Spannung U in Volt \(V\)/], ["mA", /die Stromstärke I in Milliampere \(mA; 1000 mA = 1 A\)/], ["Hz", /s Sekunde, Hz Hertz, W Watt\)/], ["T", /heißt Schwingungsdauer T/], ["u", /die Messunsicherheit u ist die größte Abweichung/], ["mA/V", /um wie viel Milliampere die Stromstärke je Volt wächst \(mA\/V\)/], ["ms", /nur 10 ms, das sind 0,01 s/], ["N", /die Kraft F in Newton \(N\)/], ["Messrate", /Die Messrate sagt, wie viele Messwerte/]],
  });
  const t = await page.evaluate(() => { const k = document.querySelector("main").cloneNode(true); k.querySelectorAll("section[data-lehrkraft], #sec-vernetzung, #sec-formelsammlung").forEach((x) => x.remove()); return k.textContent; });
  const m = t.match(/Sinus|[Kk]osinus|[Ll]ogarithm|[Ii]ntegral|[Ee]xponential|Standardabweichung|Parabel|Wurzel aus|Auftrieb|Hooke|Solarzelle/);
  pruefe(!m, `Gerüst: „${m && m[0]}“ greift vor`);
}

fuehreAus(bericht, SEITE, [
  ["geruest", geruest], ["messen", messen], ["vorsaetze", vorsaetze], ["abweichung", abweichung], ["hypothese", hypothese], ["diagramm", diagramm], ["proportional", proportional], ["computer", computer], ["protokoll", protokoll], ["beispiele", beispiele], ["quizze", quizze], ["aufgaben-a", (page) => aufgaben(page, 0, 6)], ["aufgaben-b", (page) => aufgaben(page, 6, 12)],
], ".pf-kurve, .pf-achse, .pf-hilfe, .pf-schwelle, .pf-draht, .pf-boden, .pf-bauteil, .pf-zeiger, .pf-skala, .pf-gerade, .pf-abstand, .pf-spanne, .pf-seil", async (page) => {
  await setzeRegler(page, "hy-n", 5); await setzeRegler(page, "co-r", 3);
});
