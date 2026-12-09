// Selbstlernpfad "Baumdiagramme umdrehen" (MSS 13). Rein clientseitiges Vanilla-JS, ohne
// Build-Schritt oder externe Bibliotheken — wie der Rest der Seite. Aufbau: kleine DOM/SVG-Helfer
// (identisch zu denen in den anderen Lernpfaden dieses Kapitels), dann je ein Abschnitt
// (Bayes-Rechner, Tafel→Baum-Umkehr, allgemeine Formeln, Stolperstelle), zuletzt die Übungsaufgaben.

"use strict";

import { mountUebungsaufgaben } from "../../../aufgaben.js?v=8";
import { AUFGABEN, parseZahl } from "./aufgaben-umdrehen.js?v=3";

// ---------- Helfer ----------

const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === "class") e.className = attrs[k];
    else if (k === "html") e.innerHTML = attrs[k];
    else e.setAttribute(k, attrs[k]);
  }
  (Array.isArray(children) ? children : [children]).forEach((c) => {
    if (c == null) return;
    e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return e;
}
// Ein Zahlformat je Stellenzahl, einmal angelegt: toLocaleString() baut bei jedem Aufruf ein neues
// Intl.NumberFormat, und das kostet rund 40-mal so viel wie das Formatieren selbst — bei jeder
// Reglerbewegung dutzendfach.
const ZAHLFORMATE = new Map();
function zahlformat(stellen) {
  let f = ZAHLFORMATE.get(stellen);
  if (!f) ZAHLFORMATE.set(stellen, (f = new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen })));
  return f;
}
function pct(x) {
  return zahlformat(1).format(x * 100) + " %";
}
function num(x, digits = 3) {
  return zahlformat(digits).format(x);
}
// Toleranter Zahlen-Parser: erlaubt "0,25", "1/4" und "25%" als Antwort.
function parseFlexibleNumber(raw) {
  if (raw == null) return NaN;
  let s = String(raw).trim().replace(",", ".");
  let asPercent = false;
  if (s.endsWith("%")) {
    asPercent = true;
    s = s.slice(0, -1).trim();
  }
  let val;
  if (s.includes("/")) {
    const [a, b] = s.split("/").map((p) => parseFloat(p.trim()));
    val = a / b;
  } else {
    val = parseFloat(s);
  }
  if (asPercent) val /= 100;
  return val;
}
function circled(n) {
  return String.fromCodePoint(0x2460 + (n - 1));
}

// ---------- Quiz-Komponente ----------

function mountQuiz(container, { q, options, correct, explain }) {
  container.innerHTML = "";
  container.appendChild(el("p", { class: "quiz-q" }, "❓ " + q));
  const optWrap = el("div", { class: "quiz-options" });
  const feedback = el("div", { class: "quiz-feedback" });
  options.forEach((optText, i) => {
    const btn = el("button", { type: "button", class: "quiz-opt" }, optText);
    btn.addEventListener("click", () => {
      [...optWrap.children].forEach((b) => b.classList.remove("correct", "wrong"));
      if (i === correct) {
        btn.classList.add("correct");
        feedback.className = "quiz-feedback ok";
        feedback.textContent = "✓ Richtig! " + (explain || "");
      } else {
        btn.classList.add("wrong");
        [...optWrap.children][correct].classList.add("correct");
        feedback.className = "quiz-feedback err";
        feedback.textContent = "✗ Nicht ganz. " + (explain || "");
      }
    });
    optWrap.appendChild(btn);
  });
  container.appendChild(optWrap);
  container.appendChild(feedback);
}

// ---------- Baustein: einfache Text-Antwort-Aufgabe ----------

function mountExercise(container, { title, prompt, placeholder, check, explain }) {
  const box = el("div", { class: "exercise" });
  box.appendChild(el("h3", {}, title));
  box.appendChild(el("p", { html: prompt }));
  const input = el("input", { type: "text", placeholder: placeholder || "Antwort", "aria-label": "Antwort zu: " + title });
  const btn = el("button", { type: "button", class: "btn btn-primary" }, "Prüfen");
  const feedback = el("div", { class: "exercise-feedback" });
  const row = el("div", { class: "exercise-input-row" }, [input, btn]);
  btn.addEventListener("click", () => {
    const ok = check(parseFlexibleNumber(input.value), input.value);
    feedback.className = "exercise-feedback " + (ok ? "ok" : "err");
    feedback.textContent = (ok ? "✓ Richtig! " : "✗ Noch nicht. ") + (explain || "");
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") btn.click();
  });
  box.appendChild(row);
  box.appendChild(feedback);
  container.appendChild(box);
  return box;
}

// ---------- Baumdiagramm-Renderer (interaktiv, mit Klick-Highlight) ----------
function renderTree(mountEl, stage1, stage2Fn, opts = {}) {
  mountEl.innerHTML = "";
  const W = 560,
    marginY = 26;
  const leaves = [];
  const nodes1 = [];
  let y = marginY;
  const perLeaf = [];
  stage1.forEach((b1, i) => {
    const kids = stage2Fn(i, b1);
    perLeaf.push(kids.length);
  });
  const totalLeaves = perLeaf.reduce((a, b) => a + b, 0);
  const H = Math.max(160, totalLeaves * 46 + marginY * 2);
  const leafGap = (H - marginY * 2) / totalLeaves;

  stage1.forEach((b1, i) => {
    const kids = stage2Fn(i, b1);
    const yStart = y;
    kids.forEach((b2) => {
      const cy = y + leafGap / 2;
      leaves.push({ i, b1, b2, cy, path: b1.p * b2.p });
      y += leafGap;
    });
    nodes1.push({ i, b1, cy: (yStart + y) / 2 });
  });
  const rootY = H / 2;
  const rootX = 30,
    x1 = W * 0.36,
    x2 = W * 0.68,
    xEnd = W - 20;

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "tree-svg" });

  nodes1.forEach((n1) => {
    const path = svgEl("path", { d: `M ${rootX} ${rootY} L ${x1} ${n1.cy}`, class: "tree-edge", "data-edge1": n1.i });
    svg.appendChild(path);
    const mx = (rootX + x1) / 2,
      my = (rootY + n1.cy) / 2 - 6;
    svg.appendChild(svgEl("text", { x: mx, y: my, class: "tree-edge-label", "text-anchor": "middle" })).textContent = n1.b1.label + " (" + num(n1.b1.p, 3) + ")";
  });

  leaves.forEach((lf, idx) => {
    const n1 = nodes1[lf.i];
    const path = svgEl("path", { d: `M ${x1} ${n1.cy} L ${x2} ${lf.cy}`, class: "tree-edge", "data-edge2": idx });
    svg.appendChild(path);
    const mx = (x1 + x2) / 2,
      my = (n1.cy + lf.cy) / 2 - 6;
    const lbl = svgEl("text", { x: mx, y: my, class: "tree-edge-label", "text-anchor": "middle" });
    lbl.textContent = lf.b2.label + " (" + num(lf.b2.p, 3) + ")";
    svg.appendChild(lbl);

    svg.appendChild(svgEl("line", { x1: x2, y1: lf.cy, x2: xEnd, y2: lf.cy, class: "tree-edge" }));
    const leafLabel = svgEl("text", { x: x2 + 6, y: lf.cy - 14, class: "tree-leaf-label" });
    leafLabel.textContent = n1.b1.label + " – " + lf.b2.label;
    svg.appendChild(leafLabel);
    const probLabel = svgEl("text", { x: x2 + 6, y: lf.cy + 14, class: "tree-leaf-prob", "data-leaf": idx });
    probLabel.textContent = "P = " + num(lf.path, 4);
    svg.appendChild(probLabel);
    const hit = svgEl("rect", { x: x1, y: lf.cy - leafGap / 2, width: xEnd - x1, height: leafGap, class: "tree-leaf-hit", "data-leaf-hit": idx });
    svg.appendChild(hit);
  });

  const rootDot = svgEl("g", { class: "tree-node" });
  rootDot.appendChild(svgEl("circle", { cx: rootX, cy: rootY, r: 5 }));
  svg.appendChild(rootDot);
  nodes1.forEach((n1) => {
    const g = svgEl("g", { class: "tree-node" });
    g.appendChild(svgEl("circle", { cx: x1, cy: n1.cy, r: 5 }));
    svg.appendChild(g);
  });

  mountEl.appendChild(svg);

  function highlight(leafIdx) {
    svg.querySelectorAll(".tree-highlight").forEach((n) => n.classList.remove("tree-highlight"));
    if (leafIdx == null) return;
    const lf = leaves[leafIdx];
    svg.querySelector(`[data-edge1="${lf.i}"]`)?.classList.add("tree-highlight");
    svg.querySelector(`[data-edge2="${leafIdx}"]`)?.classList.add("tree-highlight");
    svg.querySelector(`[data-leaf="${leafIdx}"]`)?.classList.add("tree-highlight");
  }
  leaves.forEach((lf, idx) => {
    const hit = svg.querySelector(`[data-leaf-hit="${idx}"]`);
    hit.addEventListener("click", () => {
      highlight(idx);
      if (opts.onLeafClick) opts.onLeafClick(idx, lf);
    });
    hit.style.cursor = "pointer";
  });

  return { svg, leaves, highlight };
}

// ---------- Baustein: Baumdiagramm mit nummerierten Lücken ----------
function buildTreeFill(box, { stage1, stage2Fn, blankSpecs }) {
  const W = 560,
    H = 230,
    marginY = 24;
  const leafGap = (H - 2 * marginY) / 4;
  const leaves = [];
  const nodes1 = [];
  let y = marginY;
  stage1.forEach((b1, i) => {
    const kids = stage2Fn(i, b1);
    const yStart = y;
    kids.forEach((b2) => {
      const cy = y + leafGap / 2;
      leaves.push({ i, b1, b2, cy, path: b1.p * b2.p });
      y += leafGap;
    });
    nodes1.push({ i, b1, cy: (yStart + y) / 2 });
  });
  const rootY = H / 2,
    rootX = 30,
    x1 = W * 0.36,
    x2 = W * 0.68,
    xEnd = W - 20;

  let counter = 0;
  const s1BlankMap = {},
    s2BlankMap = {},
    leafBlankMap = {};
  blankSpecs.forEach((spec) => {
    counter++;
    spec.num = counter;
    if (spec.kind === "s1") s1BlankMap[spec.i] = spec;
    else if (spec.kind === "s2") s2BlankMap[spec.leafIdx] = spec;
    else leafBlankMap[spec.leafIdx] = spec;
  });

  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "tree-svg" });
  nodes1.forEach((n1) => {
    svg.appendChild(svgEl("path", { d: `M ${rootX} ${rootY} L ${x1} ${n1.cy}`, class: "tree-edge" }));
    const mx = (rootX + x1) / 2,
      my = (rootY + n1.cy) / 2 - 6;
    const spec = s1BlankMap[n1.i];
    const t = svgEl("text", { x: mx, y: my, "text-anchor": "middle", class: "tree-edge-label" + (spec ? " tree-blank" : "") });
    if (spec) t.setAttribute("data-blank", spec.num);
    t.textContent = spec ? circled(spec.num) + " ?" : n1.b1.label + " (" + num(n1.b1.p, 3) + ")";
    svg.appendChild(t);
  });
  leaves.forEach((lf, idx) => {
    const n1 = nodes1[lf.i];
    svg.appendChild(svgEl("path", { d: `M ${x1} ${n1.cy} L ${x2} ${lf.cy}`, class: "tree-edge" }));
    const mx = (x1 + x2) / 2,
      my = (n1.cy + lf.cy) / 2 - 6;
    const spec2 = s2BlankMap[idx];
    const t2 = svgEl("text", { x: mx, y: my, "text-anchor": "middle", class: "tree-edge-label" + (spec2 ? " tree-blank" : "") });
    if (spec2) t2.setAttribute("data-blank", spec2.num);
    t2.textContent = spec2 ? circled(spec2.num) + " ?" : lf.b2.label + " (" + num(lf.b2.p, 3) + ")";
    svg.appendChild(t2);

    svg.appendChild(svgEl("line", { x1: x2, y1: lf.cy, x2: xEnd, y2: lf.cy, class: "tree-edge" }));
    const leafLabel = svgEl("text", { x: x2 + 6, y: lf.cy - 14, class: "tree-leaf-label" });
    leafLabel.textContent = lf.b1.label + " – " + lf.b2.label;
    svg.appendChild(leafLabel);

    const specL = leafBlankMap[idx];
    const probLabel = svgEl("text", { x: x2 + 6, y: lf.cy + 14, class: "tree-leaf-prob" + (specL ? " tree-blank" : "") });
    if (specL) probLabel.setAttribute("data-blank", specL.num);
    probLabel.textContent = specL ? "P = " + circled(specL.num) + " ?" : "P = " + num(lf.path, 4);
    svg.appendChild(probLabel);
  });
  const rootDot = el("g", { class: "tree-node" });
  rootDot.appendChild(svgEl("circle", { cx: rootX, cy: rootY, r: 5 }));
  svg.appendChild(rootDot);
  nodes1.forEach((n1) => {
    const g = el("g", { class: "tree-node" });
    g.appendChild(svgEl("circle", { cx: x1, cy: n1.cy, r: 5 }));
    svg.appendChild(g);
  });
  box.appendChild(svg);

  const list = el("ol", { class: "exercise-blank-list" });
  blankSpecs.forEach((spec) => {
    const inp = el("input", { type: "text", placeholder: "Dezimalzahl oder %", "aria-label": spec.labelText });
    spec.input = inp;
    list.appendChild(el("li", {}, [circled(spec.num) + " " + spec.labelText + ": ", inp]));
  });
  box.appendChild(list);

  return { svg };
}
function checkTreeBlanks(svg, blankSpecs) {
  let allOk = true;
  blankSpecs.forEach((spec) => {
    const val = parseFlexibleNumber(spec.input.value);
    const ok = Math.abs(val - spec.correct) < 0.01;
    if (!ok) allOk = false;
    spec.input.classList.toggle("eingabe-ok", ok);
    spec.input.classList.toggle("eingabe-fehler", !ok);
    const svgText = svg.querySelector(`[data-blank="${spec.num}"]`);
    if (svgText) {
      svgText.textContent = spec.render(spec.correct);
      svgText.classList.remove("tree-blank");
      svgText.classList.add(ok ? "tree-blank-correct" : "tree-blank-wrong");
    }
  });
  return allOk;
}
function mountTreeFillExercise(container, { title, prompt, stage1, stage2Fn, blankSpecs, explain }) {
  const box = el("div", { class: "exercise" });
  if (title) box.appendChild(el("h3", {}, title));
  if (prompt) box.appendChild(el("p", { html: prompt }));
  const { svg } = buildTreeFill(box, { stage1, stage2Fn, blankSpecs });

  const btn = el("button", { type: "button", class: "btn btn-primary" }, "Prüfen");
  const feedback = el("div", { class: "exercise-feedback" });
  box.appendChild(el("div", { class: "btn-row" }, btn));
  box.appendChild(feedback);
  btn.addEventListener("click", () => {
    const allOk = checkTreeBlanks(svg, blankSpecs);
    feedback.className = "exercise-feedback " + (allOk ? "ok" : "err");
    feedback.textContent = (allOk ? "✓ Alles richtig! " : "✗ Noch nicht alles richtig — die korrekten Werte stehen jetzt im Baum. ") + (explain || "");
  });

  container.appendChild(box);
}

// ---------- Baustein: Vierfeldertafel mit Lücken ----------
function buildVftFill(box, { rowLabel, colLabel, rowKeys, colKeys, given, blanks, formatFn }) {
  const cellRefs = {};
  // name: Zeile und Spalte der Zelle. Eine Tabellenzelle hat keine sichtbare Beschriftung, ein
  // Screenreader wüsste sonst nicht, welches Feld er gerade vorliest.
  function cellNode(key, name) {
    if (key in given) return document.createTextNode(formatFn(given[key]));
    if (key in blanks) {
      const inp = el("input", {
        type: "text",
        placeholder: "?",
        class: "eingabe",
        style: "width:4.5rem;padding:0.3rem 0.4rem",
        "aria-label": name,
      });
      cellRefs[key] = inp;
      return inp;
    }
    return document.createTextNode("");
  }

  const table = el("table", { class: "vft-table" });
  table.appendChild(el("tr", {}, [el("th", {}), ...colKeys.map((ck) => el("th", {}, (colLabel ? colLabel + ": " : "") + ck.label)), el("th", { class: "vft-gesamt" }, "gesamt")]));
  rowKeys.forEach((rk) => {
    const cells = colKeys.map((ck) => el("td", { class: "vft-cell" }, cellNode(rk.key + "_" + ck.key, (rowLabel ? rowLabel + ": " : "") + rk.label + ", " + (colLabel ? colLabel + ": " : "") + ck.label)));
    table.appendChild(el("tr", {}, [el("th", {}, (rowLabel ? rowLabel + ": " : "") + rk.label), ...cells, el("td", { class: "vft-gesamt" }, cellNode("row_" + rk.key, (rowLabel ? rowLabel + ": " : "") + rk.label + ", gesamt"))]));
  });
  table.appendChild(
    el("tr", {}, [el("th", { class: "vft-gesamt" }, "gesamt"), ...colKeys.map((ck) => el("td", { class: "vft-gesamt" }, cellNode("col_" + ck.key, (colLabel ? colLabel + ": " : "") + ck.label + ", gesamt"))), el("td", { class: "vft-gesamt" }, cellNode("grand", "Gesamtsumme"))])
  );
  box.appendChild(table);
  return { cellRefs };
}
function checkVftBlanks(cellRefs, blanks) {
  let allOk = true;
  Object.keys(blanks).forEach((key) => {
    const inp = cellRefs[key];
    const val = parseFlexibleNumber(inp.value);
    const ok = Math.abs(val - blanks[key]) < 0.01;
    if (!ok) allOk = false;
    inp.classList.toggle("eingabe-ok", ok);
    inp.classList.toggle("eingabe-fehler", !ok);
  });
  return allOk;
}
function mountVftFillExercise(container, { title, prompt, rowLabel, colLabel, rowKeys, colKeys, given, blanks, formatFn, explain }) {
  const box = el("div", { class: "exercise" });
  box.appendChild(el("h3", {}, title));
  box.appendChild(el("p", { html: prompt }));
  const { cellRefs } = buildVftFill(box, { rowLabel, colLabel, rowKeys, colKeys, given, blanks, formatFn });

  const btn = el("button", { type: "button", class: "btn btn-primary" }, "Prüfen");
  const feedback = el("div", { class: "exercise-feedback" });
  box.appendChild(el("div", { class: "btn-row" }, btn));
  box.appendChild(feedback);
  btn.addEventListener("click", () => {
    const allOk = checkVftBlanks(cellRefs, blanks);
    feedback.className = "exercise-feedback " + (allOk ? "ok" : "err");
    feedback.textContent = (allOk ? "✓ Alles richtig! " : "✗ Noch nicht alle Felder richtig. ") + (explain || "");
  });

  container.appendChild(box);
}

// ---------- Baustein: Baumdiagramm aus einer fertigen Vierfeldertafel rekonstruieren ----------
function mountTreeFromVftExercise(container, { title, prompt, vft, stage1, stage2Fn, blankSpecs, explain }) {
  const box = el("div", { class: "exercise" });
  if (title) box.appendChild(el("h3", {}, title));
  if (prompt) box.appendChild(el("p", { html: prompt }));
  if (vft) {
    box.appendChild(el("p", {}, el("strong", {}, "Gegebene Vierfeldertafel")));
    buildVftFill(box, { ...vft, blanks: {} });
    box.appendChild(el("p", {}, el("strong", {}, "Umgedrehtes Baumdiagramm ausfüllen")));
  }
  const { svg } = buildTreeFill(box, { stage1, stage2Fn, blankSpecs });

  const btn = el("button", { type: "button", class: "btn btn-primary" }, "Prüfen");
  const feedback = el("div", { class: "exercise-feedback" });
  box.appendChild(el("div", { class: "btn-row" }, btn));
  box.appendChild(feedback);
  btn.addEventListener("click", () => {
    const allOk = checkTreeBlanks(svg, blankSpecs);
    feedback.className = "exercise-feedback " + (allOk ? "ok" : "err");
    feedback.textContent = (allOk ? "✓ Alles richtig! " : "✗ Noch nicht alles richtig — die korrekten Werte stehen jetzt im Baum. ") + (explain || "");
  });

  container.appendChild(box);
}

// ---------- Statische Vierfeldertafel (nur Anzeige, kein Ausfüllen) ----------
function renderStaticVft(mountEl, { rowLabel, colLabel, rowKeys, colKeys, values, formatFn }) {
  mountEl.innerHTML = "";
  const table = el("table", { class: "vft-table" });
  const colSums = {};
  colKeys.forEach((ck) => (colSums[ck.key] = 0));
  let grand = 0;
  table.appendChild(el("tr", {}, [el("th", {}), ...colKeys.map((ck) => el("th", {}, (colLabel ? colLabel + ": " : "") + ck.label)), el("th", { class: "vft-gesamt" }, "gesamt")]));
  rowKeys.forEach((rk) => {
    let rowSum = 0;
    const cells = colKeys.map((ck) => {
      const v = values[rk.key + "_" + ck.key] || 0;
      rowSum += v;
      colSums[ck.key] += v;
      return el("td", { class: "vft-cell" }, formatFn(v));
    });
    grand += rowSum;
    table.appendChild(el("tr", {}, [el("th", {}, (rowLabel ? rowLabel + ": " : "") + rk.label), ...cells, el("td", { class: "vft-gesamt" }, formatFn(rowSum))]));
  });
  table.appendChild(
    el("tr", {}, [el("th", { class: "vft-gesamt" }, "gesamt"), ...colKeys.map((ck) => el("td", { class: "vft-gesamt" }, formatFn(colSums[ck.key]))), el("td", { class: "vft-gesamt" }, formatFn(grand))])
  );
  mountEl.appendChild(table);
}

// ================= 1. Bayes-Rechner (Corona-Schnelltest) =================

function initBayesRechner() {
  const inputP = document.getElementById("input-praevalenz");
  const inputSens = document.getElementById("input-sensitivitaet");
  const inputSpez = document.getElementById("input-spezifitaet");
  const treeMount = document.getElementById("bayes-tree-mount");
  const vftMount = document.getElementById("bayes-vft-mount");
  const resultBox = document.getElementById("bayes-result");

  function refresh() {
    const pI = Number(inputP.value) / 100;
    const sens = Number(inputSens.value) / 100;
    const spez = Number(inputSpez.value) / 100;
    if (!(pI > 0 && pI < 1) || !(sens >= 0 && sens <= 1) || !(spez >= 0 && spez <= 1)) {
      resultBox.innerHTML = "Bitte gültige Prozentwerte eingeben (Prävalenz zwischen 0 und 100, ausschließlich).";
      return;
    }
    const pNI = 1 - pI;
    const stage1 = [
      { key: "i", label: "infiziert", p: pI },
      { key: "ni", label: "nicht infiziert", p: pNI },
    ];
    function stage2Fn(idx, b1) {
      if (b1.key === "i") {
        return [
          { key: "n", label: "negativ", p: 1 - sens },
          { key: "pos", label: "positiv", p: sens },
        ];
      }
      return [
        { key: "n", label: "negativ", p: spez },
        { key: "pos", label: "positiv", p: 1 - spez },
      ];
    }
    renderTree(treeMount, stage1, stage2Fn);

    const iNeg = pI * (1 - sens),
      iPos = pI * sens,
      niNeg = pNI * spez,
      niPos = pNI * (1 - spez);
    renderStaticVft(vftMount, {
      rowLabel: "",
      colLabel: "",
      rowKeys: [
        { key: "i", label: "infiziert" },
        { key: "ni", label: "nicht infiziert" },
      ],
      colKeys: [
        { key: "neg", label: "negativ" },
        { key: "pos", label: "positiv" },
      ],
      values: { i_neg: iNeg, i_pos: iPos, ni_neg: niNeg, ni_pos: niPos },
      formatFn: (v) => pct(v),
    });

    const posGesamt = iPos + niPos,
      negGesamt = iNeg + niNeg;
    const pPosInfiziert = posGesamt > 0 ? iPos / posGesamt : 0;
    const pNegNichtInfiziert = negGesamt > 0 ? niNeg / negGesamt : 0;
    resultBox.innerHTML =
      `<strong>Umgekehrte Richtung (das, was eine getestete Person eigentlich wissen will):</strong><br>` +
      `P<sub>positiv</sub>(infiziert) = ${num(iPos, 4)} / ${num(posGesamt, 4)} = <strong>${pct(pPosInfiziert)}</strong><br>` +
      `P<sub>negativ</sub>(nicht infiziert) = ${num(niNeg, 4)} / ${num(negGesamt, 4)} = <strong>${pct(pNegNichtInfiziert)}</strong><br>` +
      `<span class="progress-note">` +
      (pPosInfiziert < sens
        ? `Ein positiv Getesteter ist hier nur zu ${pct(pPosInfiziert)} wirklich infiziert — weniger, als die Sensitivität von ${pct(sens)} vermuten lässt. Der Grund sind die ${pct(pNI)} Nicht-Infizierten: ${pct(1 - spez)} von ihnen erhalten trotzdem ein positives Ergebnis.`
        : `Hier ist ein positives Ergebnis sogar verlässlicher als die Sensitivität von ${pct(sens)}: Es gibt so viele Infizierte, dass die falschen Alarme kaum ins Gewicht fallen. Verkleinere die Prävalenz und beobachte, wie der Wert fällt.`) +
      `</span>`;
  }

  [inputP, inputSens, inputSpez].forEach((inp) => inp.addEventListener("input", refresh));
  refresh();
}

// ================= 2. Von der Tafel zum umgedrehten Baum (WHO-Testbeispiel) =================

function initTafelUmkehr() {
  // Ursprünglicher Baum: zuerst Testergebnis (N/N̄), dann Infektion (I/Ī) — absolute Häufigkeiten.
  const stage1 = [
    { key: "n", label: "N (negativ)", p: 9875 / 10000 },
    { key: "npos", label: "N̄ (positiv)", p: 125 / 10000 },
  ];
  function stage2Fn(i, b1) {
    if (b1.key === "n") {
      return [
        { key: "i", label: "I", p: 15 / 9875 },
        { key: "ni", label: "Ī", p: 9860 / 9875 },
      ];
    }
    return [
      { key: "i", label: "I", p: 35 / 125 },
      { key: "ni", label: "Ī", p: 90 / 125 },
    ];
  }
  renderTree(document.getElementById("beispiel2-original-mount"), stage1, stage2Fn);

  const vft = {
    rowLabel: "",
    colLabel: "",
    rowKeys: [
      { key: "i", label: "I" },
      { key: "ni", label: "Ī" },
    ],
    colKeys: [
      { key: "n", label: "N" },
      { key: "npos", label: "N̄" },
    ],
    given: { i_n: 15, i_npos: 35, ni_n: 9860, ni_npos: 90, row_i: 50, row_ni: 9950, col_n: 9875, col_npos: 125, grand: 10000 },
    blanks: {},
    formatFn: (v) => String(v),
  };
  buildVftFill(document.getElementById("beispiel2-vft-mount"), { ...vft, blanks: {} });

  // Interaktive Übung: das umgedrehte Baumdiagramm (zuerst Infektion, dann Testergebnis) ausfüllen.
  mountTreeFromVftExercise(document.getElementById("beispiel2-exercise-mount"), {
    vft,
    stage1: [
      { key: "i", label: "I", p: 50 / 10000 },
      { key: "ni", label: "Ī", p: 9950 / 10000 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "i") return [
        { key: "n", label: "N", p: 15 / 50 },
        { key: "npos", label: "N̄", p: 35 / 50 },
      ];
      return [
        { key: "n", label: "N", p: 9860 / 9950 },
        { key: "npos", label: "N̄", p: 90 / 9950 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.005, labelText: "1. Ast: „I“", render: (v) => "I (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.995, labelText: "1. Ast: „Ī“", render: (v) => "Ī (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: 15 / 50, labelText: "2. Ast nach „I“: „N“", render: (v) => "N (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 35 / 50, labelText: "2. Ast nach „I“: „N̄“", render: (v) => "N̄ (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 9860 / 9950, labelText: "2. Ast nach „Ī“: „N“", render: (v) => "N (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 90 / 9950, labelText: "2. Ast nach „Ī“: „N̄“", render: (v) => "N̄ (" + num(v, 3) + ")" },
    ],
    explain:
      "Erste Stufe = Randsumme ÷ Gesamtzahl: I = 50/10000 = 0,005, Ī = 9950/10000 = 0,995. Zweite Stufe = Zellenwert ÷ neue Zeilensumme: " +
      "P_I(N) = 15/50 = 0,3, P_I(N̄) = 35/50 = 0,7, P_Ī(N) = 9860/9950 ≈ 0,991, P_Ī(N̄) = 90/9950 ≈ 0,009. " +
      "P_I(N̄) = 0,7 < 0,8 — die WHO-Forderung an die Sensitivität wird von diesem Test nicht erfüllt.",
  });
}

// ================= 4. Stolperstelle (Handyfabrik) =================

function initStolperstelle() {
  // Ursprünglich: Fabrik zuerst (A 30 %, B 70 %), dann Zustand (defekt/ok).
  // Thomas (falsch): vertauscht nur Reihenfolge/Beschriftung, lässt die Werte unverändert — dadurch
  // ergeben die Äste an jedem Knoten nicht mehr 100 % (0,05 + 0,02 = 0,07 bzw. 0,3 + 0,7 = 1,0
  // sieht witzigerweise richtig aus, aber die 0,05/0,02-Äste sind eindeutig falsch: sie stammen
  // unverändert aus der zweiten Stufe des Originalbaums und wurden nie neu berechnet).
  const wrongStage1 = [
    { key: "defekt", label: "defekt", p: 0.05 },
    { key: "ok", label: "ok", p: 0.02 },
  ];
  function wrongStage2Fn(i, b1) {
    return [
      { key: "a", label: "Fabrik A", p: 0.3 },
      { key: "b", label: "Fabrik B", p: 0.7 },
    ];
  }
  renderTree(document.getElementById("tree-tim-wrong-mount"), wrongStage1, wrongStage2Fn);

  // Richtig: erst multiplizieren (A∩defekt=0,015, A∩ok=0,285, B∩defekt=0,014, B∩ok=0,686),
  // dann Vierfeldertafel bilden, dann neu dividieren.
  const correctStage1 = [
    { key: "defekt", label: "defekt", p: 0.029 },
    { key: "ok", label: "ok", p: 0.971 },
  ];
  function correctStage2Fn(i, b1) {
    if (b1.key === "defekt") {
      return [
        { key: "a", label: "Fabrik A", p: 0.015 / 0.029 },
        { key: "b", label: "Fabrik B", p: 0.014 / 0.029 },
      ];
    }
    return [
      { key: "a", label: "Fabrik A", p: 0.285 / 0.971 },
      { key: "b", label: "Fabrik B", p: 0.686 / 0.971 },
    ];
  }
  renderTree(document.getElementById("tree-tim-correct-mount"), correctStage1, correctStage2Fn);
}

// ================= 5. Übungsaufgaben =================

function initExercises() {
  const mount = document.getElementById("ausfuell-mount");

  // Aufgabe 1 (leicht) — einfache Umkehrung über einen Satz "erst multiplizieren, Gesamt bilden,
  // dann in neuer Richtung dividieren", als einzelner Zahlenwert.
  mountExercise(mount, {
    title: "Aufgabe 1 — Erste Umkehrung",
    prompt:
      "Von 200 Meerschweinchen werden 60&nbsp;% am Boden (B) gehalten, die übrigen 40&nbsp;% erhöht (B̄). Wenn jemand den Raum betritt, verstecken sich " +
      "90&nbsp;% der am Boden gehaltenen Tiere (P<sub>B</sub>(V) = 0,9), aber nur 30&nbsp;% der erhöht gehaltenen (P<sub>B̄</sub>(V) = 0,3). Berechne " +
      "P<sub>V</sub>(B) — die Wahrscheinlichkeit, dass ein sich verstecken des Tier am Boden gehalten wird.",
    placeholder: "Dezimalzahl oder %",
    check: (v) => Math.abs(v - 0.8182) < 0.01,
    explain: "P(B∩V) = 0,6·0,9 = 0,54. P(B̄∩V) = 0,4·0,3 = 0,12. P(V) = 0,66. P_V(B) = 0,54/0,66 ≈ 0,818 (81,8 %).",
  });

  // Aufgabe 2 (mittel) — Vierfeldertafel aus zwei bedingten Wahrscheinlichkeiten füllen (der
  // Zwischenschritt, den man für jede Umkehrung zuerst braucht).
  mountVftFillExercise(mount, {
    title: "Aufgabe 2 — Erst die Vierfeldertafel",
    prompt:
      "Eine Bäckerei beliefert zwei Filialen: Filiale A bekommt 45&nbsp;% der Brötchen, Filiale B 55&nbsp;%. In Filiale A sind 4&nbsp;% der gelieferten " +
      "Brötchen altbacken, in Filiale B 1&nbsp;%. Vervollständige die Vierfeldertafel mit relativen Häufigkeiten — das ist der erste Schritt vor jeder Umkehrung.",
    rowLabel: "",
    colLabel: "",
    rowKeys: [
      { key: "a", label: "Filiale A" },
      { key: "b", label: "Filiale B" },
    ],
    colKeys: [
      { key: "alt", label: "altbacken" },
      { key: "frisch", label: "frisch" },
    ],
    given: { row_a: 0.45, row_b: 0.55, grand: 1 },
    blanks: { a_alt: 0.018, a_frisch: 0.432, b_alt: 0.0055, b_frisch: 0.5445, col_alt: 0.0235, col_frisch: 0.9765 },
    formatFn: (v) => pct(v),
    explain:
      "A ∩ altbacken = 0,45·0,04 = 0,018. A ∩ frisch = 0,45·0,96 = 0,432. B ∩ altbacken = 0,55·0,01 = 0,0055. B ∩ frisch = 0,55·0,99 = 0,5445. " +
      "Spaltensummen: altbacken gesamt = 0,018+0,0055 = 0,0235, frisch gesamt = 0,432+0,5445 = 0,9765.",
  });

  // Aufgabe 3 (mittel-schwer) — vollständige Umkehrung aus einer gegebenen Vierfeldertafel mit
  // absoluten Häufigkeiten.
  const schirmVft = {
    rowLabel: "",
    colLabel: "",
    rowKeys: [
      { key: "regen", label: "Regen" },
      { key: "kein", label: "kein Regen" },
    ],
    colKeys: [
      { key: "schirm", label: "Schirm" },
      { key: "keinschirm", label: "kein Schirm" },
    ],
    given: { regen_schirm: 72, regen_keinschirm: 18, kein_schirm: 84, kein_keinschirm: 126, row_regen: 90, row_kein: 210, col_schirm: 156, col_keinschirm: 144, grand: 300 },
    blanks: {},
    formatFn: (v) => String(v),
  };
  mountTreeFromVftExercise(mount, {
    title: "Aufgabe 3 — Vierfeldertafel → umgedrehter Baum",
    prompt:
      "An 300 Tagen wurde erfasst, ob es geregnet hat und ob ein Schirm mitgenommen wurde (absolute Häufigkeiten, komplette Tafel unten). Rekonstruiere " +
      "das umgedrehte Baumdiagramm — zuerst Schirm/kein Schirm, dann Regen/kein Regen (also: Wie wahrscheinlich war Regen, wenn man weiß, ob ein Schirm dabei war?).",
    vft: schirmVft,
    stage1: [
      { key: "schirm", label: "Schirm", p: 156 / 300 },
      { key: "keinschirm", label: "kein Schirm", p: 144 / 300 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "schirm") return [
        { key: "regen", label: "Regen", p: 72 / 156 },
        { key: "kein", label: "kein Regen", p: 84 / 156 },
      ];
      return [
        { key: "regen", label: "Regen", p: 18 / 144 },
        { key: "kein", label: "kein Regen", p: 126 / 144 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.52, labelText: "1. Ast: „Schirm“", render: (v) => "Schirm (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.48, labelText: "1. Ast: „kein Schirm“", render: (v) => "kein Schirm (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: 72 / 156, labelText: "2. Ast nach „Schirm“: „Regen“", render: (v) => "Regen (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 84 / 156, labelText: "2. Ast nach „Schirm“: „kein Regen“", render: (v) => "kein Regen (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 18 / 144, labelText: "2. Ast nach „kein Schirm“: „Regen“", render: (v) => "Regen (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 126 / 144, labelText: "2. Ast nach „kein Schirm“: „kein Regen“", render: (v) => "kein Regen (" + num(v, 3) + ")" },
    ],
    explain:
      "Erste Stufe = Spaltensumme ÷ Gesamt: Schirm 156/300 = 0,52, kein Schirm 144/300 = 0,48. Zweite Stufe = Zellenwert ÷ neue Zeilensumme: " +
      "nach Schirm 72/156 ≈ 0,462 Regen, 84/156 ≈ 0,538 kein Regen; nach kein Schirm 18/144 = 0,125 Regen, 126/144 = 0,875 kein Regen.",
  });

  // Aufgabe 4 (schwer) — Umkehrung mit relativen Häufigkeiten, unrunde Brüche.
  mountTreeFillExercise(mount, {
    title: "Aufgabe 4 — Umkehrung mit relativen Häufigkeiten",
    prompt:
      "Maschine A produziert 65&nbsp;% der Teile einer Fabrik, Maschine B 35&nbsp;%. Die Ausschussquote von Maschine A beträgt 3&nbsp;%, die von Maschine B " +
      "7&nbsp;%. Vervollständige das <strong>umgedrehte</strong> Baumdiagramm — zuerst Ausschuss/kein Ausschuss, dann Maschine A/B.",
    stage1: [
      { key: "aus", label: "Ausschuss", p: 0.044 },
      { key: "ok", label: "kein Ausschuss", p: 0.956 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "aus") return [
        { key: "a", label: "Maschine A", p: 0.0195 / 0.044 },
        { key: "b", label: "Maschine B", p: 0.0245 / 0.044 },
      ];
      return [
        { key: "a", label: "Maschine A", p: 0.6305 / 0.956 },
        { key: "b", label: "Maschine B", p: 0.3255 / 0.956 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.044, labelText: "1. Ast: „Ausschuss“", render: (v) => "Ausschuss (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.956, labelText: "1. Ast: „kein Ausschuss“", render: (v) => "kein Ausschuss (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: 0.0195 / 0.044, labelText: "2. Ast nach „Ausschuss“: „Maschine A“", render: (v) => "Maschine A (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 0.0245 / 0.044, labelText: "2. Ast nach „Ausschuss“: „Maschine B“", render: (v) => "Maschine B (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 0.6305 / 0.956, labelText: "2. Ast nach „kein Ausschuss“: „Maschine A“", render: (v) => "Maschine A (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 0.3255 / 0.956, labelText: "2. Ast nach „kein Ausschuss“: „Maschine B“", render: (v) => "Maschine B (" + num(v, 3) + ")" },
    ],
    explain:
      "Erst multiplizieren: A∩Ausschuss = 0,65·0,03 = 0,0195, B∩Ausschuss = 0,35·0,07 = 0,0245, Ausschuss gesamt = 0,044. Dann dividieren: " +
      "P_Ausschuss(A) = 0,0195/0,044 ≈ 0,443, P_Ausschuss(B) = 0,0245/0,044 ≈ 0,557. Für „kein Ausschuss“ entsprechend mit 0,956 als Nenner.",
  });

  // Aufgabe 5 (am schwersten) — Kapitelabschluss: knüpft an die Stolperstelle oben an, jetzt mit
  // neuen Fabriken/Zahlen und der vollständigen, richtigen Umkehrung.
  mountTreeFillExercise(mount, {
    title: "Aufgabe 5 — Genau wie bei Thomas: nur richtig",
    prompt:
      "Wie in der Stolperstelle oben, aber mit zwei anderen Fabriken: Fabrik C produziert 55&nbsp;% der Handys, Fabrik D 45&nbsp;%. Ausschussquote " +
      "Fabrik C: 3&nbsp;%, Fabrik D: 6&nbsp;%. Vervollständige das <strong>vollständig richtig</strong> umgedrehte Baumdiagramm — zuerst " +
      "defekt/ok, dann Fabrik C/D. (Erst multiplizieren, Gesamtsummen bilden, dann durch die neue Zeilensumme teilen — nicht wie bei Thomas einfach die Werte übernehmen!)",
    stage1: [
      { key: "def", label: "defekt", p: 0.0435 },
      { key: "ok", label: "ok", p: 0.9565 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "def") return [
        { key: "c", label: "Fabrik C", p: 0.0165 / 0.0435 },
        { key: "d", label: "Fabrik D", p: 0.027 / 0.0435 },
      ];
      return [
        { key: "c", label: "Fabrik C", p: 0.5335 / 0.9565 },
        { key: "d", label: "Fabrik D", p: 0.423 / 0.9565 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.0435, labelText: "1. Ast: „defekt“", render: (v) => "defekt (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.9565, labelText: "1. Ast: „ok“", render: (v) => "ok (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: 0.0165 / 0.0435, labelText: "2. Ast nach „defekt“: „Fabrik C“", render: (v) => "Fabrik C (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 0.027 / 0.0435, labelText: "2. Ast nach „defekt“: „Fabrik D“", render: (v) => "Fabrik D (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 0.5335 / 0.9565, labelText: "2. Ast nach „ok“: „Fabrik C“", render: (v) => "Fabrik C (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 0.423 / 0.9565, labelText: "2. Ast nach „ok“: „Fabrik D“", render: (v) => "Fabrik D (" + num(v, 3) + ")" },
    ],
    explain:
      "C∩defekt = 0,55·0,03 = 0,0165, D∩defekt = 0,45·0,06 = 0,027, defekt gesamt = 0,0435. C∩ok = 0,55·0,97 = 0,5335, D∩ok = 0,45·0,94 = 0,423, ok gesamt = 0,9565. " +
      "P_defekt(C) = 0,0165/0,0435 ≈ 0,379, P_defekt(D) = 0,027/0,0435 ≈ 0,621, P_ok(C) = 0,5335/0,9565 ≈ 0,558, P_ok(D) = 0,423/0,9565 ≈ 0,442.",
  });
}

// ================= 1b. Warum so klein? Das Flächenmodell =================
//
// Dieselben drei Zahlen wie im Rechner oben — jetzt als Flächen. Die Spalten sind „infiziert“ und
// „nicht infiziert“, unten in jeder Spalte liegt der Teil mit positivem Test. Die positiven
// Ergebnisse sind also ZWEI Rechtecke: ein hohes, schmales (richtig positiv) und ein flaches,
// breites (falsch positiv). Umdrehen heißt: nur noch diese beiden ansehen und fragen, welcher
// Anteil davon das linke ist. Bei kleiner Prävalenz ist das flache, breite Rechteck groß — so
// entsteht der überraschend kleine Wert.
//
// Das Modell liest die Eingabefelder des Rechners; es rechnet mit ihren Zahlen, nicht mit
// Bildschirmkoordinaten.
//
// Die Lupe darunter: Bei 10 % Prävalenz ist das Rechteck „falsch positiv“ keine 3 Bildpunkte
// hoch und im Quadrat kaum zu sehen. Der Balken zeigt nur noch die positiven Ergebnisse — die
// neue „Welt“ nach dem Umdrehen — auf volle Breite gezogen; seine Teile verhalten sich wie die
// Flächen der beiden umrandeten Rechtecke.

const BM_SEITE = 300, BM_RAND = 44;

function renderBayesModell() {
  const p = Number(document.getElementById("input-praevalenz").value) / 100;
  const sens = Number(document.getElementById("input-sensitivitaet").value) / 100;
  const spez = Number(document.getElementById("input-spezifitaet").value) / 100;
  const mount = document.getElementById("bm-mount");
  if (!(p > 0 && p < 1) || !(sens >= 0 && sens <= 1) || !(spez >= 0 && spez <= 1)) {
    mount.innerHTML = "";
    document.getElementById("bm-bilanz").textContent = "Bitte gültige Prozentwerte eingeben.";
    return;
  }
  const W = BM_SEITE + 2 * BM_RAND + 60, H = BM_SEITE + 2 * BM_RAND + 92;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fm-svg", role: "img", "aria-label": "Flächenmodell zum Umdrehen" });
  const x0 = BM_RAND, y0 = BM_RAND, s = BM_SEITE;
  const wI = s * p;
  const hTP = s * sens, hFP = s * (1 - spez);
  const teile = [
    { k: "tp", x: x0, y: y0 + s - hTP, w: wI, h: hTP, klasse: "fm-a-b", pos: true },
    { k: "fn", x: x0, y: y0, w: wI, h: s - hTP, klasse: "fm-a-nb", pos: false },
    { k: "fp", x: x0 + wI, y: y0 + s - hFP, w: s - wI, h: hFP, klasse: "fm-na-b", pos: true },
    { k: "tn", x: x0 + wI, y: y0, w: s - wI, h: s - hFP, klasse: "fm-na-nb", pos: false },
  ];
  for (const t of teile) {
    if (t.w < 1e-9 || t.h < 1e-9) continue;
    svg.appendChild(svgEl("rect", { x: t.x.toFixed(2), y: t.y.toFixed(2), width: t.w.toFixed(2), height: t.h.toFixed(2), class: t.klasse, "data-teil": t.k, opacity: t.pos ? "1" : "0.3" }));
    if (t.pos) svg.appendChild(svgEl("rect", { x: (t.x + 1).toFixed(2), y: (t.y + 1).toFixed(2), width: Math.max(0, t.w - 2).toFixed(2), height: Math.max(0, t.h - 2).toFixed(2), class: "fm-aktiv", "data-positiv": t.k }));
  }
  svg.appendChild(svgEl("line", { x1: (x0 + wI).toFixed(2), y1: y0, x2: (x0 + wI).toFixed(2), y2: y0 + s, class: "fm-trenn" }));
  svg.appendChild(svgEl("rect", { x: x0, y: y0, width: s, height: s, class: "fm-rahmen", "data-rolle": "quadrat" }));
  const t = (xx, yy, inhalt, k = "fm-text-klein", anker = "middle") => {
    const e = svgEl("text", { x: xx.toFixed(1), y: yy.toFixed(1), class: k, "text-anchor": anker });
    e.textContent = inhalt;
    svg.appendChild(e);
  };
  t(x0 + Math.max(wI, 60) / 2, y0 + s + 18, "infiziert");
  t(x0 + wI + (s - wI) / 2, y0 + s + 18, "nicht infiziert");
  t(x0 + s + 8, y0 + s - Math.max(hFP, 14) / 2 + 4, "positiv", "fm-text-klein", "start");
  t(x0 + s / 2, y0 - 14, "umrandet: alle positiven Ergebnisse", "fm-text-klein");
  const tp = p * sens, fp = (1 - p) * (1 - spez);
  const yL = y0 + s + 52, hL = 30;
  t(x0 + s / 2, yL - 10, "Lupe: nur die positiven Ergebnisse, auf volle Breite gezogen");
  if (tp + fp > 0) {
    const wTP = (s * tp) / (tp + fp);
    if (wTP > 1e-9) svg.appendChild(svgEl("rect", { x: x0, y: yL, width: wTP.toFixed(2), height: hL, class: "fm-a-b", "data-lupe": "tp" }));
    if (s - wTP > 1e-9) svg.appendChild(svgEl("rect", { x: (x0 + wTP).toFixed(2), y: yL, width: (s - wTP).toFixed(2), height: hL, class: "fm-na-b", "data-lupe": "fp" }));
    svg.appendChild(svgEl("rect", { x: x0, y: yL, width: s, height: hL, class: "fm-rahmen" }));
    t(x0, yL + hL + 14, `richtig positiv ${num((100 * tp) / (tp + fp), 1)} %`, "fm-text-klein", "start");
    t(x0 + s, yL + hL + 14, `falsch positiv ${num((100 * fp) / (tp + fp), 1)} %`, "fm-text-klein", "end");
  }
  mount.innerHTML = "";
  mount.appendChild(svg);

  const n = (v) => num(v, 4);
  document.getElementById("bm-bilanz").innerHTML =
    `Richtig positiv: ${n(p)} · ${n(sens)} = <span class="wa">${n(tp)}</span> &nbsp;·&nbsp; falsch positiv: ${n(1 - p)} · ${n(1 - spez)} = <span class="wb">${n(fp)}</span><br>` +
    `P<sub>positiv</sub>(infiziert) = <span class="bruch"><span class="z">${n(tp)}</span><span class="n">${n(tp)} + ${n(fp)}</span></span> = <strong>${n(tp + fp > 0 ? tp / (tp + fp) : 0)}</strong> — der Anteil des linken Rechtecks an allen umrandeten.`;
  document.getElementById("bm-text").textContent = fp > tp
    ? "Das flache, breite Rechteck (falsch positiv) ist größer als das schmale (richtig positiv): Die meisten positiven Ergebnisse sind falscher Alarm. Das liegt nicht am Test, sondern daran, wie wenige infiziert sind."
    : "Das schmale Rechteck (richtig positiv) überwiegt: Ein positives Ergebnis ist meistens berechtigt. Verkleinere die Prävalenz und beobachte, wie das flache Rechteck aufholt.";
}

// ================= Quizze =================
//
// Die richtige Antwort steht bewusst an wechselnder Stelle.
// ================= 5. Chancen-Form (nur Leistungskurs) =================
//
// Je eine Säule für die Wahrscheinlichkeit, infiziert zu sein: vor dem Test und nach 1 … 4 positiven Tests.
// Gerechnet wird mit den Reglerwerten in Prozent: Chance O₀ = p : (1 − p), LQ = s : (1 − sp),
// O_t = O₀ · LQ^t, P_t = O_t : (1 + O_t). Die Spezifität endet bei 99 %: Bei 100 % gäbe es keine falsch
// positiven Tests, LQ wäre unendlich.

const CH_ZAHLEN = new Map();
function chZahl(x, stellen = 4) {
  let f = CH_ZAHLEN.get(stellen);
  if (!f) CH_ZAHLEN.set(stellen, (f = new Intl.NumberFormat("de-DE", { maximumFractionDigits: stellen, useGrouping: "min2" })));
  const g = Math.round(x * Math.pow(10, stellen)) / Math.pow(10, stellen);
  return f.format(g === 0 ? 0 : g);
}
function chGleich(x, stellen = 4) {
  const f = Math.pow(10, stellen);
  return Math.abs(Math.round(x * f) - x * f) < 1e-9 ? "=" : "≈";
}
// Eine Wahrscheinlichkeit, die auf vier Stellen 1 ergäbe, heißt „> 0,9999“: „mit der Wahrscheinlichkeit 1
// infiziert“ wäre gelogen.
function chP(x) {
  return x >= 0.99995 ? { z: ">", w: "0,9999" } : { z: chGleich(x), w: chZahl(x) };
}
const CH_SAEULE = 58, CH_LUECKE = 46, CH_H = 200, CH_L = 44, CH_O = 30, CH_U = 40;

function renderChancen() {
  const p = Number(document.getElementById("ch-p").value) / 100;
  const s = Number(document.getElementById("ch-s").value) / 100;
  const sp = Number(document.getElementById("ch-sp").value) / 100;
  const t = Number(document.getElementById("ch-t").value);
  document.getElementById("ch-p-anzeige").textContent = Math.round(p * 100) + " %";
  document.getElementById("ch-s-anzeige").textContent = Math.round(s * 100) + " %";
  document.getElementById("ch-sp-anzeige").textContent = Math.round(sp * 100) + " %";
  document.getElementById("ch-t-anzeige").textContent = String(t);
  const o0 = p / (1 - p), lq = s / (1 - sp);
  const chance = (j) => o0 * Math.pow(lq, j);
  const wkt = (j) => chance(j) / (1 + chance(j));

  const W = CH_L + 5 * CH_SAEULE + 4 * CH_LUECKE + 16, H = CH_O + CH_H + CH_U;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fm-svg", role: "img", "aria-label": "Wahrscheinlichkeit, infiziert zu sein, vor und nach positiven Tests" });
  const Y = (v) => CH_O + (1 - v) * CH_H;
  const txt = (x, y, inhalt, klasse, anker = "middle") => {
    const e = svgEl("text", { x: x.toFixed(1), y: y.toFixed(1), class: klasse, "text-anchor": anker });
    e.textContent = inhalt;
    svg.appendChild(e);
    return e;
  };
  for (const v of [0, 0.5, 1]) {
    svg.appendChild(svgEl("line", { x1: CH_L, y1: Y(v).toFixed(2), x2: W - 8, y2: Y(v).toFixed(2), class: v === 0.5 ? "ch-halb" : "ch-gitter", "data-wert": v }));
    txt(CH_L - 6, Y(v) + 4, chZahl(v), "fm-text-klein", "end");
  }
  for (let j = 0; j <= 4; j++) {
    const x = CH_L + 10 + j * (CH_SAEULE + CH_LUECKE);
    const da = j <= t, pj = wkt(j);
    if (da) {
      svg.appendChild(svgEl("rect", { x: x.toFixed(1), y: Y(pj).toFixed(2), width: CH_SAEULE, height: (CH_H * pj).toFixed(2), class: "ch-saeule", "data-schritt": j }));
      txt(x + CH_SAEULE / 2, Math.min(Y(pj) - 6, Y(0) - 6), (chP(pj).z === ">" ? "> " : "") + chP(pj).w, "fm-text-klein ch-wert");
    } else {
      svg.appendChild(svgEl("rect", { x: x.toFixed(1), y: Y(1).toFixed(2), width: CH_SAEULE, height: CH_H, class: "ch-leer", "data-leer": j }));
    }
    txt(x + CH_SAEULE / 2, Y(0) + 17, j === 0 ? "vorher" : `${j} Test${j > 1 ? "s" : ""}`, "fm-text-klein");
    // Zwischen zwei Säulen der Faktor, mit dem die Chance wächst — erst, wenn der Schritt getan ist.
    if (j < 4 && j < t) txt(x + CH_SAEULE + CH_LUECKE / 2, Y(0) - 8, "· LQ", "fm-text-klein ch-faktor");
  }
  svg.appendChild(svgEl("line", { x1: CH_L, y1: Y(0), x2: W - 8, y2: Y(0), class: "ch-achse" }));
  const mount = document.getElementById("ch-mount");
  mount.innerHTML = "";
  mount.appendChild(svg);

  const ot = chance(t), pt = wkt(t);
  let bilanz = `Chance vorher: O<sub>0</sub> = ${chZahl(p, 2)} : ${chZahl(1 - p, 2)} ${chGleich(o0)} <span data-rolle="o0">${chZahl(o0)}</span>, &nbsp; LQ = ${chZahl(s, 2)} : ${chZahl(1 - sp, 2)} ${chGleich(lq)} <span data-rolle="lq">${chZahl(lq)}</span>`;
  if (t >= 1) bilanz += `<br>Nach ${t} positiven Test${t > 1 ? "s" : ""}: O<sub>${t}</sub> = O<sub>0</sub> · LQ${t > 1 ? `<sup>${t}</sup>` : ""} ${chGleich(ot)} <span data-rolle="ot">${chZahl(ot)}</span>`;
  bilanz += `<br>P(infiziert) = O<sub>${t}</sub> : (1 + O<sub>${t}</sub>) ${chP(pt).z} <span class="wa" data-rolle="pt">${chP(pt).w}</span>`;
  if (t === 1) {
    const bayes = (p * s) / (p * s + (1 - p) * (1 - sp));
    bilanz += `<br>Probe mit der Regel von Bayes: (${chZahl(p, 2)} · ${chZahl(s, 2)}) : (${chZahl(p, 2)} · ${chZahl(s, 2)} + ${chZahl(1 - p, 2)} · ${chZahl(1 - sp, 2)}) ${chGleich(bayes)} <span data-rolle="bayes">${chZahl(bayes)}</span>`;
  }
  document.getElementById("ch-bilanz").innerHTML = bilanz;

  let text;
  if (t === 0) text = `Vor dem Test ist die Wahrscheinlichkeit, infiziert zu sein, die Prävalenz ${Math.round(p * 100)} %. Zieh am Regler „positive Tests“.`;
  else {
    text = `Jeder positive Test multipliziert die Chance mit LQ ${chGleich(lq)} ${chZahl(lq)}. Nach ${t} positiven Test${t > 1 ? "s" : ""} ist man mit der Wahrscheinlichkeit ${chP(pt).z === ">" ? "über 0,9999" : chZahl(pt)} infiziert — `;
    text += pt > 0.5 ? "jetzt ist eine Infektion wahrscheinlicher als ein falscher Alarm." : "ein falscher Alarm ist immer noch mindestens so wahrscheinlich wie eine Infektion.";
  }
  document.getElementById("ch-text").textContent = text;
}

const QUIZZE = {
  "quiz-bayes-rechner": {
    q: "Warum ist P_positiv(infiziert) bei niedriger Prävalenz oft viel kleiner als die Sensitivität des Tests?",
    options: [
      "Weil der Test bei niedriger Prävalenz ungenauer misst.",
      "Weil P_positiv(infiziert) und die Sensitivität immer gleich groß sein müssen.",
      "Weil es viel mehr Nicht-Infizierte gibt und schon eine kleine Falsch-positiv-Rate bei ihnen viele falsche Alarme erzeugt.",
      "Weil die Prävalenz die Rechnung gar nicht beeinflusst.",
    ],
    correct: 2,
    explain: "Der Test misst immer gleich gut. Aber bei 1 % Prävalenz stehen 99 Nicht-Infizierte gegen einen Infizierten: 1 % von 99 sind 0,99 falsche Alarme, 96 % von 1 nur 0,96 echte — nur knapp die Hälfte der positiven Ergebnisse ist berechtigt. Im Flächenmodell ist das flache, breite Rechteck der Grund.",
  },
  "quiz-tafel-umkehr": {
    q: "Welchen Rechenschritt macht man, um aus der Vierfeldertafel die erste Stufe des umgedrehten Baums zu bekommen?",
    options: [
      "Die Äste der zweiten Stufe des Originalbaums unverändert übernehmen.",
      "Jeden Zellenwert durch die Gesamtzahl teilen.",
      "Die Randsummen des Merkmals, das im Originalbaum die erste Stufe war, durch die Gesamtzahl teilen.",
      "Die Randsummen des Merkmals, das im Originalbaum die zweite Stufe war, durch die Gesamtzahl teilen.",
    ],
    correct: 3,
    explain: "Der umgedrehte Baum verzweigt zuerst nach dem, was vorher die zweite Stufe war. Ob dessen Summen in den Zeilen oder Spalten stehen, hängt nur davon ab, wie die Tafel angelegt ist: In Abschnitt 2 sind es die Zeilen (50 : 10 000 = 0,005 infiziert), in Abschnitt 3 die Spalten c und d. Die Zellenwerte durch die Gesamtzahl sind dagegen Pfadwahrscheinlichkeiten, keine Äste.",
  },
  "quiz-formeln": {
    q: "Welcher Term berechnet c_A im umgedrehten Baumdiagramm (Abschnitt 3)?",
    options: ["a · a₁ : c", "a₁ : a", "c : (a · a₁)", "a · a₁ : d"],
    correct: 0,
    explain: "c_A = P₁(A) = P(A ∩ 1) : P(1) = a · a₁ : c — der Zellenwert geteilt durch die Spaltensumme c. Mit d im Nenner bekäme man den Ast nach der anderen Spalte; a₁ : a vermischt zwei Stufen des alten Baums.",
  },
  "quiz-stolperstelle": {
    q: "Was hat Thomas falsch gemacht?",
    options: [
      "Er hat die Prozentwerte falsch gerundet.",
      "Er hat beim Umdrehen nur die Reihenfolge der Stufen vertauscht, aber die Wahrscheinlichkeiten unverändert übernommen, statt sie neu zu berechnen.",
      "Er hat die falschen Fabriken verwendet.",
      "Ein Baumdiagramm mit Fabriken kann man grundsätzlich nicht umdrehen.",
    ],
    correct: 1,
    explain: "Beim Umdrehen ändern sich fast immer alle Werte: erst multiplizieren (Tafel), dann in der neuen Richtung teilen. Thomas’ Baum verrät sich schon an der Probe — an der Wurzel ergeben seine Äste 5 % + 2 % = 7 % statt 100 %. Richtig ist P(defekt) = 0,3 · 0,05 + 0,7 · 0,02 = 0,029.",
  },
};

QUIZZE["quiz-chancen"] = {
  q: "Ein Test hat den Likelihood-Quotienten LQ = 20. Vor dem Test ist die Chance, krank zu sein, 1 : 50. Wie groß ist die Chance nach einem positiven Test?",
  options: ["1 : 1000", "20 : 50 = 2 : 5", "21 : 50", "20 : 1"],
  correct: 1,
  explain: "Chance nachher = Chance vorher · LQ = 1/50 · 20 = 20/50 = 2 : 5. Als Wahrscheinlichkeit: P = 2 : (2 + 5) = 2/7 ≈ 0,29 — der positive Test hat die Chance verzwanzigfacht, aber krank zu sein ist noch nicht wahrscheinlicher als gesund.",
};

function initQuizzes() {
  for (const [id, def] of Object.entries(QUIZZE)) mountQuiz(document.getElementById(id), def);
}


// ================= Start =================

document.addEventListener("DOMContentLoaded", () => {
  initBayesRechner();
  initTafelUmkehr();
  initStolperstelle();
  initExercises();
  initQuizzes();
  ["input-praevalenz", "input-sensitivitaet", "input-spezifitaet"].forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener("input", renderBayesModell);
    e.addEventListener("change", renderBayesModell);
  });
  renderBayesModell();   // nicht vergessen — sonst bleibt das Modell leer
  ["ch-p", "ch-s", "ch-sp", "ch-t"].forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener("input", renderChancen);
    e.addEventListener("change", renderChancen);
  });
  renderChancen();
    mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN, { parse: parseZahl });
});
