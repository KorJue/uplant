// Selbstlernpfad "Grundbegriffe, Baumdiagramme und Vierfeldertafel" (MSS 13). Alles läuft rein
// clientseitig in vanilla JS, ohne Build-Schritt oder externe Bibliotheken — wie der Rest der
// Seite. Aufbau: kleine DOM/SVG-Helfer, dann je ein Abschnitt (Glücksrad, Würfel, zwei
// Baumdiagramme, Vierfeldertafel, Übungsaufgaben), jeweils mit eigenem State.

"use strict";

import { mountUebungsaufgaben } from "../../../aufgaben.js?v=8";
import { AUFGABEN, parseZahl } from "./aufgaben-grundbegriffe.js?v=3";

// ---------- Helfer ----------

const SVG_NS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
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
function weightedIndex(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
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

// ---------- Übungsaufgaben-Komponente ----------

// ================= 1./2./3. Glücksrad =================

const WHEEL_OUTCOMES = [
  { key: "blau", label: "blau", color: "#2563eb", p: 0.25 },
  { key: "gruen", label: "grün", color: "#1a9e7a", p: 0.125 },
  { key: "gelb", label: "gelb", color: "#e0b91e", p: 0.125 },
  { key: "rot", label: "rot", color: "#d64545", p: 0.5 },
];

function buildSpinner(mountEl) {
  const R = 90,
    CX = 100,
    CY = 100;
  const svg = svgEl("svg", { viewBox: "0 0 200 220", class: "spinner-svg" });
  const wheel = svgEl("g", { class: "spinner-wheel" });
  let angle = -90; // Start oben
  WHEEL_OUTCOMES.forEach((o) => {
    const sweep = o.p * 360;
    const a0 = (angle * Math.PI) / 180;
    const a1 = ((angle + sweep) * Math.PI) / 180;
    const x0 = CX + R * Math.cos(a0),
      y0 = CY + R * Math.sin(a0);
    const x1 = CX + R * Math.cos(a1),
      y1 = CY + R * Math.sin(a1);
    const large = sweep > 180 ? 1 : 0;
    const path = svgEl("path", {
      d: `M ${CX} ${CY} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`,
      fill: o.color,
      stroke: "var(--card-bg)",
      "stroke-width": "2",
    });
    wheel.appendChild(path);
    angle += sweep;
  });
  svg.appendChild(wheel);
  svg.appendChild(svgEl("circle", { cx: CX, cy: CY, r: R, fill: "none", stroke: "var(--muted)", "stroke-width": "1.5" }));
  svg.appendChild(svgEl("path", { d: `M ${CX - 8} ${CY - R - 12} L ${CX + 8} ${CY - R - 12} L ${CX} ${CY - R + 4} Z`, class: "spinner-pointer" }));

  const resultText = el("div", { class: "spinner-result" }, "");
  const wrap = el("div", { class: "spinner-wrap" }, svg);
  mountEl.appendChild(wrap);
  mountEl.appendChild(resultText);

  const counts = {};
  WHEEL_OUTCOMES.forEach((o) => (counts[o.key] = 0));
  let total = 0;
  let currentRotation = 0;
  const listeners = [];

  function notify() {
    listeners.forEach((cb) => cb());
  }

  function landingAngleFor(index) {
    // Zielsektor-Mitte in Grad (0-360, im "Rad-Koordinatensystem" ohne bisherige Drehung).
    let a = -90;
    for (let i = 0; i < index; i++) a += WHEEL_OUTCOMES[i].p * 360;
    a += WHEEL_OUTCOMES[index].p * 180;
    return a;
  }

  function spinOnce(animate) {
    const idx = weightedIndex(WHEEL_OUTCOMES.map((o) => o.p));
    const outcome = WHEEL_OUTCOMES[idx];
    counts[outcome.key]++;
    total++;
    if (animate) {
      const sectorMid = landingAngleFor(idx);
      // Der Zeiger zeigt nach oben (-90°/270°); das Rad muss so gedreht werden, dass die
      // Sektormitte dort landet — plus mehrere volle Umdrehungen für den Schwung.
      const targetWithinTurn = (-90 - sectorMid + 3600) % 360;
      const extraTurns = 4 + Math.floor(Math.random() * 2);
      currentRotation = currentRotation - (currentRotation % 360) + extraTurns * 360 + targetWithinTurn;
      wheel.style.transform = `rotate(${currentRotation}deg)`;
    }
    resultText.textContent = "Ergebnis: " + outcome.label;
    notify();
    return outcome;
  }

  return {
    el: mountEl,
    spin(times, animateLast) {
      let last;
      for (let i = 0; i < times; i++) last = spinOnce(animateLast && i === times - 1);
      return last;
    },
    getCounts: () => ({ counts: { ...counts }, total }),
    reset() {
      WHEEL_OUTCOMES.forEach((o) => (counts[o.key] = 0));
      total = 0;
      resultText.textContent = "";
      notify();
    },
    onChange(cb) {
      listeners.push(cb);
    },
  };
}

function renderStatTable(tableEl, counts, total) {
  tableEl.innerHTML = "";
  const head = el("tr", {}, [el("th", {}, "Ergebnis"), el("th", {}, "H (absolut)"), el("th", {}, "h (relativ)"), el("th", {}, "P (theoretisch)")]);
  tableEl.appendChild(head);
  WHEEL_OUTCOMES.forEach((o) => {
    const h = counts[o.key] || 0;
    const rel = total > 0 ? h / total : 0;
    const swatch = el("span", { class: "stat-swatch", style: `background:${o.color}` });
    tableEl.appendChild(
      el("tr", {}, [el("td", {}, [swatch, o.label]), el("td", {}, String(h)), el("td", {}, total > 0 ? pct(rel) : "–"), el("td", {}, pct(o.p))])
    );
  });
  tableEl.appendChild(el("tr", {}, [el("td", {}, el("strong", {}, "gesamt")), el("td", {}, el("strong", {}, String(total))), el("td", {}), el("td", {})]));
}

function renderBarChart(chartEl, counts, total) {
  chartEl.innerHTML = "";
  WHEEL_OUTCOMES.forEach((o) => {
    const h = counts[o.key] || 0;
    const rel = total > 0 ? h / total : 0;
    const track = el("div", { class: "bar-track" }, [
      el("div", { class: "bar-fill", style: `width:${(rel * 100).toFixed(1)}%;background:${o.color}` }),
      el("div", { class: "bar-target", style: `left:${(o.p * 100).toFixed(1)}%` }),
    ]);
    chartEl.appendChild(el("div", { class: "bar-row" }, [el("span", { class: "bar-label" }, o.label), track, el("span", { class: "bar-value" }, total > 0 ? pct(rel) : "–")]));
  });
}

function initGluecksrad() {
  const mount = document.getElementById("spinner-mount");
  const spinner = buildSpinner(mount);

  document.getElementById("ergebnismenge-out").innerHTML =
    "Ergebnismenge: Ω = {" + WHEEL_OUTCOMES.map((o) => o.label).join(", ") + "}";

  document.getElementById("spin-once-btn").addEventListener("click", () => spinner.spin(1, true));

  document.querySelectorAll("[data-spin-many]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.spinMany);
      spinner.spin(n, true);
    });
  });
  document.getElementById("reset-stats-btn").addEventListener("click", () => spinner.reset());

  const statTable = document.getElementById("stat-table");
  const barChart = document.getElementById("bar-chart");
  function refreshStats() {
    const { counts, total } = spinner.getCounts();
    renderStatTable(statTable, counts, total);
    renderBarChart(barChart, counts, total);
  }
  spinner.onChange(refreshStats);
  refreshStats();

  // Ereignis/Gegenereignis-Baustein (Abschnitt 3), nutzt dieselben WHEEL_OUTCOMES-Wahrscheinlichkeiten.
  const picker = document.getElementById("event-picker");
  const resultBox = document.getElementById("event-result");
  const selected = new Set();
  WHEEL_OUTCOMES.forEach((o) => {
    const cb = el("input", { type: "checkbox" });
    cb.addEventListener("change", () => {
      if (cb.checked) selected.add(o.key);
      else selected.delete(o.key);
      refreshEvent();
    });
    const swatch = el("span", { class: "stat-swatch", style: `background:${o.color}` });
    picker.appendChild(el("label", {}, [cb, swatch, o.label]));
  });
  function refreshEvent() {
    if (selected.size === 0) {
      resultBox.innerHTML = "Wähle mindestens eine Farbe aus, um ein Ereignis E zu bilden.";
      return;
    }
    const chosen = WHEEL_OUTCOMES.filter((o) => selected.has(o.key));
    const pE = chosen.reduce((s, o) => s + o.p, 0);
    const terms = chosen.map((o) => num(o.p, 3)).join(" + ");
    resultBox.innerHTML =
      `E = {${chosen.map((o) => o.label).join(", ")}}<br>` +
      `P(E) = ${terms} = <strong>${num(pE, 3)} (${pct(pE)})</strong><br>` +
      `P(Ē) = 1 − ${num(pE, 3)} = <strong>${num(1 - pE, 3)} (${pct(1 - pE)})</strong>`;
  }
  refreshEvent();

  return spinner;
}

// ================= 4. Laplace-Würfel =================

function initLaplace() {
  const N = 8;
  const face = document.getElementById("die-face");
  const picker = document.getElementById("face-picker");
  const result = document.getElementById("laplace-result");
  const tally = document.getElementById("laplace-tally");
  const barMount = document.getElementById("laplace-bar");
  const selected = new Set();
  // Alle gewürfelten Augenzahlen in Reihenfolge — nicht nur ein Zähler pro Zahl, damit sich die
  // relative Häufigkeit von E korrekt neu berechnen lässt, auch wenn E nachträglich geändert wird.
  const history = [];

  for (let f = 1; f <= N; f++) {
    const btn = el("button", { type: "button", class: "face-btn" }, String(f));
    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
      if (selected.has(f)) selected.delete(f);
      else selected.add(f);
      refresh();
    });
    picker.appendChild(btn);
  }

  function refresh() {
    barMount.innerHTML = "";
    if (selected.size === 0) {
      result.innerHTML = "Wähle mindestens eine Augenzahl für E aus.";
      tally.textContent = "Noch keine Würfe.";
      return;
    }
    const list = [...selected].sort((a, b) => a - b);
    const pE = list.length / N;
    result.innerHTML = `E = {${list.join(", ")}}<br>P(E) = ${list.length}/${N} = <strong>${num(pE, 3)} (${pct(pE)})</strong>`;

    const total = history.length;
    const inE = history.filter((f) => selected.has(f)).length;
    const relE = total > 0 ? inE / total : 0;
    barMount.appendChild(
      el("div", { class: "bar-row" }, [
        el("span", { class: "bar-label" }, "h(E)"),
        el("div", { class: "bar-track" }, [
          el("div", { class: "bar-fill", style: `width:${(relE * 100).toFixed(1)}%;background:#2563eb` }),
          el("div", { class: "bar-target", style: `left:${(pE * 100).toFixed(1)}%` }),
        ]),
        el("span", { class: "bar-value" }, total > 0 ? pct(relE) : "–"),
      ])
    );
    tally.textContent =
      total > 0
        ? `Bisher ${total} Würfe, davon ${inE} in E → relative Häufigkeit h(E) = ${pct(relE)}. Der Strich im Balken markiert die berechnete Wahrscheinlichkeit P(E) = ${pct(pE)} — je mehr Würfe, desto näher rückt der Balken heran.`
        : "Noch keine Würfe. Nutze die Buttons oben, um zu würfeln.";
  }
  refresh();

  function rollOnce() {
    const outcome = 1 + Math.floor(Math.random() * N);
    history.push(outcome);
    face.textContent = String(outcome);
    face.style.color = selected.has(outcome) ? "#157347" : "";
    return outcome;
  }

  document.querySelectorAll("[data-roll-many]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = Number(btn.dataset.rollMany);
      for (let i = 0; i < n; i++) rollOnce();
      refresh();
    });
  });
  document.getElementById("reset-die-btn").addEventListener("click", () => {
    history.length = 0;
    face.textContent = "?";
    face.style.color = "";
    refresh();
  });
}

// ================= 5./6. Baumdiagramm-Renderer =================

// stage1: [{label,p}], stage2Fn(i, branch1) -> [{label,p}]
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
    kids.forEach((b2, j) => {
      const cy = y + leafGap / 2;
      leaves.push({ i, j, b1, b2, cy, path: b1.p * b2.p });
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

  // Kanten Wurzel -> Stufe 1
  nodes1.forEach((n1) => {
    const path = svgEl("path", {
      d: `M ${rootX} ${rootY} L ${x1} ${n1.cy}`,
      class: "tree-edge",
      "data-edge1": n1.i,
    });
    svg.appendChild(path);
    const mx = (rootX + x1) / 2,
      my = (rootY + n1.cy) / 2 - 6;
    svg.appendChild(svgEl("text", { x: mx, y: my, class: "tree-edge-label", "text-anchor": "middle" }, "")).textContent = n1.b1.label + " (" + num(n1.b1.p, 3) + ")";
  });

  // Kanten Stufe1 -> Blätter (Stufe 2)
  leaves.forEach((lf, idx) => {
    const n1 = nodes1[lf.i];
    const path = svgEl("path", {
      d: `M ${x1} ${n1.cy} L ${x2} ${lf.cy}`,
      class: "tree-edge",
      "data-edge2": idx,
    });
    svg.appendChild(path);
    const mx = (x1 + x2) / 2,
      my = (n1.cy + lf.cy) / 2 - 6;
    const lbl = svgEl("text", { x: mx, y: my, class: "tree-edge-label", "text-anchor": "middle" });
    lbl.textContent = lf.b2.label + " (" + num(lf.b2.p, 3) + ")";
    svg.appendChild(lbl);

    const leafLine = svgEl("line", { x1: x2, y1: lf.cy, x2: xEnd, y2: lf.cy, class: "tree-edge" });
    svg.appendChild(leafLine);
    const leafLabel = svgEl("text", { x: x2 + 6, y: lf.cy - 14, class: "tree-leaf-label" });
    leafLabel.textContent = n1.b1.label + " – " + lf.b2.label;
    svg.appendChild(leafLabel);
    const probLabel = svgEl("text", { x: x2 + 6, y: lf.cy + 14, class: "tree-leaf-prob", "data-leaf": idx });
    probLabel.textContent = "P = " + num(lf.path, 4);
    svg.appendChild(probLabel);
    const hit = svgEl("rect", { x: x1, y: lf.cy - leafGap / 2, width: xEnd - x1, height: leafGap, class: "tree-leaf-hit", "data-leaf-hit": idx });
    svg.appendChild(hit);
  });

  // Knoten
  const rootCircle = svgEl("g", { class: "tree-node" }, undefined);
  rootCircle.appendChild(svgEl("circle", { cx: rootX, cy: rootY, r: 5 }));
  svg.appendChild(rootCircle);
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

// ================= 5. Baumdiagramm unabhängig (Münze x Glücksrad) =================

function initBaum1() {
  const stage1 = [
    { key: "kopf", label: "Kopf", p: 0.5 },
    { key: "zahl", label: "Zahl", p: 0.5 },
  ];
  const stage2 = [
    { key: "rot", label: "rot", p: 0.3 },
    { key: "blau", label: "blau", p: 0.7 },
  ];
  const mount = document.getElementById("tree1-mount");
  const tree = renderTree(mount, stage1, () => stage2);

  const eventMount = document.getElementById("tree1-event");
  const checks = tree.leaves.map((lf, idx) => {
    const cb = el("input", { type: "checkbox" });
    cb.addEventListener("change", refresh);
    const label = el("label", { style: "display:flex;align-items:center;gap:0.4rem;margin:0.2rem 0" }, [
      cb,
      `${lf.b1.label} – ${lf.b2.label} (P = ${num(lf.path, 3)})`,
    ]);
    eventMount.appendChild(label);
    return { cb, lf };
  });
  const out = el("div", { class: "event-result" }, "");
  eventMount.appendChild(out);
  function refresh() {
    const chosen = checks.filter((c) => c.cb.checked);
    tree.svg.querySelectorAll(".tree-highlight").forEach((n) => n.classList.remove("tree-highlight"));
    checks.forEach((c) => {
      if (c.cb.checked) {
        const idx = tree.leaves.indexOf(c.lf);
        tree.svg.querySelectorAll(`[data-leaf="${idx}"], [data-edge2="${idx}"]`).forEach((n) => n.classList.add("tree-highlight"));
        tree.svg.querySelector(`[data-edge1="${c.lf.i}"]`)?.classList.add("tree-highlight");
      }
    });
    if (chosen.length === 0) {
      out.textContent = "Wähle mindestens ein Blatt (einen Pfad) aus.";
      return;
    }
    const sum = chosen.reduce((s, c) => s + c.lf.path, 0);
    out.innerHTML = "P(Ereignis) = " + chosen.map((c) => num(c.lf.path, 3)).join(" + ") + " = <strong>" + num(sum, 3) + "</strong>";
  }
  refresh();
}

// ================= 6. Baumdiagramm abhängig + Vierfeldertafel =================

function initBaum2() {
  const urn0 = { rot: 4, blau: 6 };
  let mode = "ohne"; // "mit" | "ohne"

  function stage1() {
    const total = urn0.rot + urn0.blau;
    return [
      { key: "rot", label: "rot", p: urn0.rot / total },
      { key: "blau", label: "blau", p: urn0.blau / total },
    ];
  }
  function stage2Fn(i, b1) {
    const total = urn0.rot + urn0.blau;
    if (mode === "mit") {
      return [
        { key: "rot", label: "rot", p: urn0.rot / total },
        { key: "blau", label: "blau", p: urn0.blau / total },
      ];
    }
    const remaining = { ...urn0 };
    remaining[b1.key] -= 1;
    const total2 = total - 1;
    return [
      { key: "rot", label: "rot", p: remaining.rot / total2 },
      { key: "blau", label: "blau", p: remaining.blau / total2 },
    ];
  }

  const toggleWrap = document.getElementById("urn-mode-toggle");
  const btnMit = el("button", { type: "button", class: "btn" }, "mit Zurücklegen (unabhängig)");
  const btnOhne = el("button", { type: "button", class: "btn active" }, "ohne Zurücklegen (abhängig)");
  toggleWrap.appendChild(btnMit);
  toggleWrap.appendChild(btnOhne);

  const treeMount = document.getElementById("tree2-mount");
  let tree = null;
  let simCounts = { rot_rot: 0, rot_blau: 0, blau_rot: 0, blau_blau: 0 };

  function cellKey(c1, c2) {
    return c1 + "_" + c2;
  }
  function currentProbs() {
    const s1 = stage1();
    const probs = {};
    s1.forEach((b1, i) => {
      const s2 = stage2Fn(i, b1);
      s2.forEach((b2) => {
        probs[cellKey(b1.key, b2.key)] = b1.p * b2.p;
      });
    });
    return probs;
  }

  const relMount = document.getElementById("vft-relative");
  const absMount = document.getElementById("vft-absolute");
  const empMount = document.getElementById("vft-empirisch");
  const nInput = document.getElementById("vft-n");
  const explainBox = document.getElementById("vft-explain-box");
  const guideMount = document.getElementById("vft-guide-table");
  const guideExplain = document.getElementById("vft-guide-explain");
  const guideNextBtn = document.getElementById("vft-guide-next");
  const guideResetBtn = document.getElementById("vft-guide-reset");
  const labelOf = { rot: "rot", blau: "blau" };

  // filledSet == null bedeutet "alle Zellen anzeigen" (die drei normalen Tafeln); wird ein Set
  // übergeben (die Schritt-für-Schritt-Tafel), bleiben noch nicht enthaltene Zellen ein "?" und
  // zählen auch nicht in die Rand-/Gesamtsummen mit ein — die Tafel wächst sichtbar mit.
  function renderVft(mountEl, values, formatFn, highlightKey, filledSet) {
    mountEl.innerHTML = "";
    const s1 = stage1();
    const keys = s1.map((b) => b.key);
    const table = el("table", { class: "vft-table" });
    const headRow = el("tr", {}, [el("th", {}), ...keys.map((k) => el("th", {}, "2.: " + labelOf[k])), el("th", { class: "vft-gesamt" }, "gesamt")]);
    table.appendChild(headRow);
    let colSums = {};
    keys.forEach((k) => (colSums[k] = 0));
    let grand = 0;
    keys.forEach((rk) => {
      let rowSum = 0;
      const cells = keys.map((ck) => {
        const key = cellKey(rk, ck);
        const isFilled = !filledSet || filledSet.has(key);
        const v = values[key] || 0;
        if (isFilled) {
          rowSum += v;
          colSums[ck] += v;
        }
        const td = el("td", { class: "vft-cell", "data-key": key }, isFilled ? formatFn(v) : "?");
        if (highlightKey && key === highlightKey) td.classList.add("vft-highlight");
        td.addEventListener("click", () => {
          const idxLeaf = tree.leaves.findIndex((lf) => lf.b1.key === rk && lf.b2.key === ck);
          if (idxLeaf >= 0) tree.highlight(idxLeaf);
          highlightVftCell(key);
          explainBox.innerHTML = cellExplainHTML(rk, ck);
        });
        return td;
      });
      grand += rowSum;
      table.appendChild(el("tr", {}, [el("th", {}, "1.: " + labelOf[rk]), ...cells, el("td", { class: "vft-gesamt" }, formatFn(rowSum))]));
    });
    table.appendChild(el("tr", {}, [el("th", { class: "vft-gesamt" }, "gesamt"), ...keys.map((k) => el("td", { class: "vft-gesamt" }, formatFn(colSums[k]))), el("td", { class: "vft-gesamt" }, formatFn(grand))]));
    mountEl.appendChild(table);
  }

  // Erklärt eine Zelle in beide Richtungen: Baum -> Tafel (Pfadmultiplikation) und, umgekehrt,
  // Tafel -> Baum (Division als Umkehrrechnung liefert den zweiten Ast zurück). Bewusst ohne den
  // Begriff/die Notation der bedingten Wahrscheinlichkeit, da der Lernpfad diese noch nicht
  // eingeführt hat — die Division wird stattdessen als reine Umkehrung der Multiplikation erklärt.
  function cellExplainHTML(rk, ck) {
    const probs = currentProbs();
    const s1 = stage1();
    const idx1 = s1.findIndex((b) => b.key === rk);
    const b1 = s1[idx1];
    const s2 = stage2Fn(idx1, b1);
    const b2 = s2.find((b) => b.key === ck);
    const key = cellKey(rk, ck);
    const cellP = probs[key];
    return (
      `<p><strong>Baum → Tafel</strong> (Pfadmultiplikationsregel):<br>` +
      `Die beiden Äste des Pfades werden multipliziert: ${num(b1.p, 3)} (erster Ast „1. ${labelOf[rk]}“) · ${num(b2.p, 3)} (zweiter Ast „2. ${labelOf[ck]}“, direkt danach) = <strong>${num(cellP, 4)}</strong> (${pct(cellP)})<br>` +
      `→ das ist genau der Wert in der Zelle „1. ${labelOf[rk]}, 2. ${labelOf[ck]}“.</p>` +
      `<p><strong>Tafel → Baum</strong> (Division als Umkehrung der Multiplikation):<br>` +
      `Vorwärts gilt: erster Ast · zweiter Ast = Zellenwert. Division macht genau das rückgängig, so wie 3 · 4 = 12 sich durch 12 ÷ 3 = 4 umkehren lässt: teilt man den Zellenwert durch den bereits bekannten ersten Ast (die Zeilensumme), bleibt nur noch der gesuchte zweite Ast übrig.<br>` +
      `${num(cellP, 4)} ÷ ${num(b1.p, 3)} = <strong>${num(b2.p, 3)}</strong><br>` +
      `→ genau die Wahrscheinlichkeit des Astes „2. ${labelOf[ck]}“ nach „1. ${labelOf[rk]}“ im Baumdiagramm.</p>`
    );
  }

  let guideIndex = 0;
  let guideFilled = new Set();
  let guideLastKey = null;

  function renderGuide() {
    const values = currentProbs();
    renderVft(guideMount, values, (v) => pct(v), guideLastKey, guideFilled);
    if (guideIndex >= tree.leaves.length) {
      const s1 = stage1();
      guideExplain.innerHTML =
        "✅ Alle vier Pfade eingetragen! Die Randsummen (gesamt) entsprechen genau den Wahrscheinlichkeiten der ersten Stufe im Baum: P(1. rot) = " +
        num(s1[0].p, 3) +
        ", P(1. blau) = " +
        num(s1[1].p, 3) +
        ".";
      guideNextBtn.disabled = true;
    } else {
      guideExplain.textContent = `Klicke „Nächstes Blatt eintragen“, um Pfad ${guideIndex + 1} von ${tree.leaves.length} einzutragen.`;
      guideNextBtn.disabled = false;
    }
  }
  function resetGuide() {
    guideIndex = 0;
    guideFilled = new Set();
    guideLastKey = null;
    tree.highlight(null);
    renderGuide();
  }
  guideNextBtn.addEventListener("click", () => {
    if (guideIndex >= tree.leaves.length) return;
    const lf = tree.leaves[guideIndex];
    const key = cellKey(lf.b1.key, lf.b2.key);
    guideFilled.add(key);
    guideLastKey = key;
    tree.highlight(guideIndex);
    highlightVftCell(key);
    explainBox.innerHTML = cellExplainHTML(lf.b1.key, lf.b2.key);
    guideIndex++;
    renderGuide();
  });
  guideResetBtn.addEventListener("click", resetGuide);

  function refreshAll() {
    tree = renderTree(treeMount, stage1(), stage2Fn, {
      onLeafClick(idx, lf) {
        highlightVftCell(cellKey(lf.b1.key, lf.b2.key));
        explainBox.innerHTML = cellExplainHTML(lf.b1.key, lf.b2.key);
      },
    });
    const probs = currentProbs();
    renderVft(relMount, probs, (v) => pct(v));
    const n = Number(nInput.value) || 1000;
    const absValues = {};
    Object.keys(probs).forEach((k) => (absValues[k] = Math.round(probs[k] * n)));
    renderVft(absMount, absValues, (v) => String(v));
    renderVft(empMount, simCounts, (v) => String(v));
    resetGuide();
  }
  function highlightVftCell(key) {
    [relMount, absMount, empMount].forEach((m) => {
      m.querySelectorAll(".vft-highlight").forEach((n) => n.classList.remove("vft-highlight"));
      const cell = m.querySelector(`[data-key="${key}"]`);
      if (cell) cell.classList.add("vft-highlight");
    });
  }

  btnMit.addEventListener("click", () => {
    mode = "mit";
    btnMit.classList.add("active");
    btnOhne.classList.remove("active");
    refreshAll();
  });
  btnOhne.addEventListener("click", () => {
    mode = "ohne";
    btnOhne.classList.add("active");
    btnMit.classList.remove("active");
    refreshAll();
  });
  nInput.addEventListener("input", refreshAll);

  document.getElementById("vft-simulate-btn").addEventListener("click", () => {
    for (let i = 0; i < 1000; i++) {
      const s1 = stage1();
      const idx1 = weightedIndex(s1.map((b) => b.p));
      const b1 = s1[idx1];
      const s2 = stage2Fn(idx1, b1);
      const idx2 = weightedIndex(s2.map((b) => b.p));
      const b2 = s2[idx2];
      simCounts[cellKey(b1.key, b2.key)]++;
    }
    refreshAll();
  });

  refreshAll();
}

// ================= 7. Übungsaufgaben =================
// Alle Aufgaben werden direkt hier auf der Seite gelöst — nicht auf einem separaten Blatt — und
// sind nach aufsteigendem Schwierigkeitsgrad sortiert. Wie im Rest des Lernpfads gilt dabei:
// kein Begriff/keine Notation der bedingten Wahrscheinlichkeit, Platzhalter verraten nie die
// Lösung, und Division wird bei Bedarf als Umkehrung der Multiplikation erklärt.

function circled(n) {
  return String.fromCodePoint(0x2460 + (n - 1));
}

// ---------- Baustein: Ereignis per Häkchen auswählen ----------
// mode "exact": die Auswahl muss exakt correctKeys entsprechen (z. B. "wähle alle geraden Zahlen").
// mode "target": jede Auswahl mit passender Wahrscheinlichkeit zählt (offene, kombinatorische
// Aufgabe, z. B. "wähle irgendeine Menge mit P(E) = 0,4").
function mountSelectExercise(container, { title, prompt, outcomes, mode, correctKeys, targetP, secondaryChecks, explain }) {
  const box = el("div", { class: "exercise" });
  box.appendChild(el("h3", {}, title));
  box.appendChild(el("p", { html: prompt }));

  const picker = el("div", { class: "event-picker" });
  const checks = outcomes.map((o) => {
    const cb = el("input", { type: "checkbox" });
    const swatch = o.color ? el("span", { class: "stat-swatch", style: `background:${o.color}` }) : null;
    const label = el("label", {}, [cb, swatch, o.label].filter(Boolean));
    picker.appendChild(label);
    return { cb, label, o };
  });
  box.appendChild(picker);

  const liveInfo = el("p", { class: "progress-note" }, "");
  box.appendChild(liveInfo);
  function refreshLive() {
    const chosen = checks.filter((c) => c.cb.checked).map((c) => c.o);
    if (chosen.length === 0) {
      liveInfo.textContent = "Noch keine Auswahl.";
      return;
    }
    const p = chosen.reduce((s, o) => s + o.p, 0);
    liveInfo.textContent = "Aktuelle Auswahl: {" + chosen.map((o) => o.label).join(", ") + "} → P = " + num(p, 3) + " (" + pct(p) + ")";
  }
  checks.forEach((c) => c.cb.addEventListener("change", refreshLive));
  refreshLive();

  const secondary = secondaryChecks || [];
  if (secondary.length) {
    const list = el("ol", { class: "exercise-blank-list" });
    secondary.forEach((sc) => {
      const inp = el("input", { type: "text", placeholder: "Dezimalzahl oder %", "aria-label": sc.labelText });
      sc.input = inp;
      list.appendChild(el("li", {}, [sc.labelText + ": ", inp]));
    });
    box.appendChild(list);
  }

  const btn = el("button", { type: "button", class: "btn btn-primary" }, "Prüfen");
  const feedback = el("div", { class: "exercise-feedback" });
  box.appendChild(el("div", { class: "btn-row" }, btn));
  box.appendChild(feedback);

  btn.addEventListener("click", () => {
    const chosenKeys = new Set(checks.filter((c) => c.cb.checked).map((c) => c.o.key));
    let selectionOk;
    if (mode === "exact") {
      selectionOk = chosenKeys.size === correctKeys.length && correctKeys.every((k) => chosenKeys.has(k));
      checks.forEach((c) => {
        c.label.classList.remove("select-correct", "select-wrong");
        const shouldBeChecked = correctKeys.includes(c.o.key);
        c.label.classList.add(shouldBeChecked === c.cb.checked ? "select-correct" : "select-wrong");
      });
    } else {
      const p = outcomes.filter((o) => chosenKeys.has(o.key)).reduce((s, o) => s + o.p, 0);
      selectionOk = chosenKeys.size > 0 && Math.abs(p - targetP) < 0.01;
      checks.forEach((c) => {
        c.label.classList.remove("select-correct", "select-wrong");
        if (c.cb.checked) c.label.classList.add(selectionOk ? "select-correct" : "select-wrong");
      });
    }
    let secondaryOk = true;
    secondary.forEach((sc) => {
      const val = parseFlexibleNumber(sc.input.value);
      const ok = Math.abs(val - sc.correct) < 0.01;
      if (!ok) secondaryOk = false;
      sc.input.classList.toggle("eingabe-ok", ok);
      sc.input.classList.toggle("eingabe-fehler", !ok);
    });
    const allOk = selectionOk && secondaryOk;
    // Getrennte Rückmeldung zu Auswahl und Zahlenfeldern, damit z. B. "Zahlen richtig, Auswahl
    // falsch" nicht wie eine pauschale Ablehnung der (eigentlich richtigen) Zahlen aussieht.
    let msg;
    if (allOk) {
      msg = "✓ Richtig! " + (explain || "");
    } else if (secondary.length === 0) {
      msg = "✗ Die Auswahl ist noch nicht richtig. " + (explain || "");
    } else if (!selectionOk && !secondaryOk) {
      msg = "✗ Weder die Auswahl noch die eingetragenen Zahlen sind schon richtig. " + (explain || "");
    } else if (!selectionOk) {
      msg = "✗ Die Zahlen stimmen schon — aber die Auswahl der angekreuzten Felder ist noch nicht richtig. " + (explain || "");
    } else {
      msg = "✗ Die Auswahl stimmt schon — aber die eingetragenen Zahlen sind noch nicht richtig. " + (explain || "");
    }
    feedback.className = "exercise-feedback " + (allOk ? "ok" : "err");
    feedback.textContent = msg;
  });

  container.appendChild(box);
}

// ---------- Baustein: Baumdiagramm mit nummerierten Lücken ----------
// Manche Astbeschriftungen bzw. Pfadwahrscheinlichkeiten werden durch "① ?" ersetzt, dahinter
// füllt man in einer Liste die passenden Eingabefelder aus. buildTreeFill baut Baum + Liste,
// checkTreeBlanks prüft sie und trägt bei richtiger wie falscher Antwort den korrekten Wert
// direkt in den Baum ein (grün/rot) — die beiden sind getrennt, damit die Kombi-Aufgabe unten
// Baum und Vierfeldertafel unter einem gemeinsamen "Prüfen"-Knopf zusammenfassen kann.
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
  box.appendChild(el("h3", {}, title));
  box.appendChild(el("p", { html: prompt }));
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
  table.appendChild(el("tr", {}, [el("th", {}), ...colKeys.map((ck) => el("th", {}, colLabel + ": " + ck.label)), el("th", { class: "vft-gesamt" }, "gesamt")]));
  rowKeys.forEach((rk) => {
    const cells = colKeys.map((ck) => el("td", { class: "vft-cell" }, cellNode(rk.key + "_" + ck.key, (rowLabel ? rowLabel + ": " : "") + rk.label + ", " + (colLabel ? colLabel + ": " : "") + ck.label)));
    table.appendChild(el("tr", {}, [el("th", {}, rowLabel + ": " + rk.label), ...cells, el("td", { class: "vft-gesamt" }, cellNode("row_" + rk.key, (rowLabel ? rowLabel + ": " : "") + rk.label + ", gesamt"))]));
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

// ---------- Baustein: Kombi-Aufgabe (Baumdiagramm UND Vierfeldertafel in einem, ein Prüfen-Knopf) ----------
function mountComboExercise(container, { title, prompt, stage1, stage2Fn, blankSpecs, vft, explain }) {
  const box = el("div", { class: "exercise" });
  box.appendChild(el("h3", {}, title));
  box.appendChild(el("p", { html: prompt }));
  box.appendChild(el("p", {}, el("strong", {}, "1. Baumdiagramm")));
  const { svg } = buildTreeFill(box, { stage1, stage2Fn, blankSpecs });
  box.appendChild(el("p", {}, el("strong", {}, "2. Vierfeldertafel")));
  const { cellRefs } = buildVftFill(box, vft);

  const btn = el("button", { type: "button", class: "btn btn-primary" }, "Prüfen");
  const feedback = el("div", { class: "exercise-feedback" });
  box.appendChild(el("div", { class: "btn-row" }, btn));
  box.appendChild(feedback);
  btn.addEventListener("click", () => {
    const treeOk = checkTreeBlanks(svg, blankSpecs);
    const vftOk = checkVftBlanks(cellRefs, vft.blanks);
    const allOk = treeOk && vftOk;
    feedback.className = "exercise-feedback " + (allOk ? "ok" : "err");
    feedback.textContent = (allOk ? "✓ Alles richtig! " : "✗ Noch nicht alles richtig — die korrekten Werte stehen jetzt im Baum bzw. in der Tafel. ") + (explain || "");
  });

  container.appendChild(box);
}

// ---------- Baustein: Baumdiagramm aus einer fertigen Vierfeldertafel rekonstruieren ----------
// Die Umkehr-Richtung: Die Vierfeldertafel steht komplett und unveränderlich da (keine Lücken —
// buildVftFill mit blanks:{} zeigt nur Text, keine Eingabefelder), das Baumdiagramm daneben hat
// Lücken. Die Äste ergeben sich durch Division: Randsumme ÷ Gesamt für die erste Stufe, Zellenwert
// ÷ Zeilensumme für die zweite — also genau die "Division als Umkehrung der Multiplikation" aus
// Abschnitt 6, jetzt als eigenständige Übung statt nur als Beispiel.
function mountTreeFromVftExercise(container, { title, prompt, vft, stage1, stage2Fn, blankSpecs, explain }) {
  const box = el("div", { class: "exercise" });
  box.appendChild(el("h3", {}, title));
  box.appendChild(el("p", { html: prompt }));
  box.appendChild(el("p", {}, el("strong", {}, "Gegebene Vierfeldertafel")));
  buildVftFill(box, { ...vft, blanks: {} });
  box.appendChild(el("p", {}, el("strong", {}, "Baumdiagramm ausfüllen")));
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

function initExercises() {
  const mount = document.getElementById("ausfuell-mount");

  // Aufgabe 1 (leicht) — Ereignis direkt erkennen, exakte Auswahl.
  mountSelectExercise(mount, {
    title: "Aufgabe 1 — Ereignis erkennen",
    prompt: "Ein normaler 6-seitiger Würfel wird einmal geworfen. Wähle alle Augenzahlen aus, die zum Ereignis E = „gerade Zahl“ gehören.",
    outcomes: [1, 2, 3, 4, 5, 6].map((n) => ({ key: String(n), label: String(n), p: 1 / 6 })),
    mode: "exact",
    correctKeys: ["2", "4", "6"],
    explain: "E = {2, 4, 6} — das sind genau die geraden Augenzahlen von 1 bis 6.",
  });

  // Aufgabe 2 (leicht-mittel) — Gegenereignis erkennen und Summenregel anwenden.
  mountSelectExercise(mount, {
    title: "Aufgabe 2 — Gegenereignis und Summenregel",
    prompt:
      "Ein Glücksrad hat die Farben orange (P = 0,1), lila (P = 0,2), türkis (P = 0,3) und braun (P = 0,4). Das Ereignis E ist „türkis oder braun“. " +
      "Wähle die Farben des Gegenereignisses Ē aus und trage anschließend P(E) und P(Ē) ein.",
    outcomes: [
      { key: "orange", label: "orange", p: 0.1, color: "#e08a1e" },
      { key: "lila", label: "lila", p: 0.2, color: "#8a5cf6" },
      { key: "tuerkis", label: "türkis", p: 0.3, color: "#1a9e7a" },
      { key: "braun", label: "braun", p: 0.4, color: "#8b5a2b" },
    ],
    mode: "exact",
    correctKeys: ["orange", "lila"],
    secondaryChecks: [
      { labelText: "P(E)", correct: 0.7 },
      { labelText: "P(Ē)", correct: 0.3 },
    ],
    explain: "Ē = {orange, lila} — alles außer türkis und braun. P(E) = 0,3 + 0,4 = 0,7. P(Ē) = 0,1 + 0,2 = 0,3 = 1 − 0,7.",
  });

  // Aufgabe 3 (mittel) — offene, kombinatorische Laplace-Aufgabe: jede passende Auswahl zählt.
  mountSelectExercise(mount, {
    title: "Aufgabe 3 — Laplace-Experiment rückwärts",
    prompt:
      "Ein Laplace-Würfel hat die Augenzahlen 1 bis 10 (alle gleich wahrscheinlich). Wähle <strong>irgendeine</strong> Menge von Augenzahlen, " +
      "deren Ereignis die Wahrscheinlichkeit P(E) = 0,4 hat.",
    outcomes: Array.from({ length: 10 }, (_, i) => ({ key: String(i + 1), label: String(i + 1), p: 0.1 })),
    mode: "target",
    targetP: 0.4,
    explain: "Jede Auswahl mit genau 4 von 10 Zahlen ergibt P(E) = 4/10 = 0,4 — zum Beispiel {1, 2, 3, 4}, aber jede andere 4er-Auswahl ist genauso richtig.",
  });

  // Aufgabe 4 (mittel) — Baumdiagramm ausfüllen, unabhängige Stufen.
  mountTreeFillExercise(mount, {
    title: "Aufgabe 4 — Baumdiagramm ausfüllen: unabhängige Stufen",
    prompt:
      "Ein Reisebüro hat ermittelt: 60&nbsp;% der Kundinnen und Kunden buchen einen Flug (der Rest bucht keinen). Unabhängig davon wählen 30&nbsp;% " +
      "zusätzlich eine Reiserücktrittsversicherung (der Rest nicht). Vervollständige das Baumdiagramm: Trage die fehlende Astwahrscheinlichkeit und " +
      "alle vier Pfadwahrscheinlichkeiten in die nummerierten Felder ein.",
    stage1: [
      { key: "flug", label: "Flug", p: 0.6 },
      { key: "keinflug", label: "kein Flug", p: 0.4 },
    ],
    stage2Fn: () => [
      { key: "vers", label: "Versicherung", p: 0.3 },
      { key: "keinvers", label: "keine Versicherung", p: 0.7 },
    ],
    blankSpecs: [
      { kind: "s1", i: 1, correct: 0.4, labelText: "2. Ast der ersten Stufe: „kein Flug“", render: (v) => "kein Flug (" + num(v, 3) + ")" },
      { kind: "leaf", leafIdx: 0, correct: 0.18, labelText: "Pfad „Flug, Versicherung“", render: (v) => "P = " + num(v, 4) },
      { kind: "leaf", leafIdx: 1, correct: 0.42, labelText: "Pfad „Flug, keine Versicherung“", render: (v) => "P = " + num(v, 4) },
      { kind: "leaf", leafIdx: 2, correct: 0.12, labelText: "Pfad „kein Flug, Versicherung“", render: (v) => "P = " + num(v, 4) },
      { kind: "leaf", leafIdx: 3, correct: 0.28, labelText: "Pfad „kein Flug, keine Versicherung“", render: (v) => "P = " + num(v, 4) },
    ],
    explain: "kein Flug: 1 − 0,6 = 0,4. Pfade (Pfadmultiplikationsregel): 0,6·0,3 = 0,18, 0,6·0,7 = 0,42, 0,4·0,3 = 0,12, 0,4·0,7 = 0,28.",
  });

  // Aufgabe 5 (mittel-schwer) — Baumdiagramm ausfüllen, abhängige Stufen.
  mountTreeFillExercise(mount, {
    title: "Aufgabe 5 — Baumdiagramm ausfüllen: abhängige Stufen",
    prompt:
      "In einer Box liegen 5 blaue und 3 gelbe Bauklötze. Zwei Klötze werden nacheinander <strong>ohne Zurücklegen</strong> herausgenommen. Die erste " +
      "Stufe ist schon eingetragen — vervollständige die vier Äste der zweiten Stufe. Sie hängt vom Ergebnis der ersten Ziehung ab.",
    stage1: [
      { key: "blau", label: "blau", p: 5 / 8 },
      { key: "gelb", label: "gelb", p: 3 / 8 },
    ],
    stage2Fn: (i, b1) => {
      const urn = { blau: 5, gelb: 3 };
      urn[b1.key] -= 1;
      return [
        { key: "blau", label: "blau", p: urn.blau / 7 },
        { key: "gelb", label: "gelb", p: urn.gelb / 7 },
      ];
    },
    blankSpecs: [
      { kind: "s2", leafIdx: 0, correct: 4 / 7, labelText: "2. Ast nach „blau“: „blau“", render: (v) => "blau (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 3 / 7, labelText: "2. Ast nach „blau“: „gelb“", render: (v) => "gelb (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 5 / 7, labelText: "2. Ast nach „gelb“: „blau“", render: (v) => "blau (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 2 / 7, labelText: "2. Ast nach „gelb“: „gelb“", render: (v) => "gelb (" + num(v, 3) + ")" },
    ],
    explain:
      "Nach „blau“ liegen noch 4 blaue und 3 gelbe (7 insgesamt) in der Box: blau = 4/7 ≈ 0,571, gelb = 3/7 ≈ 0,429. Nach „gelb“ liegen noch 5 blaue und 2 gelbe (7 insgesamt): blau = 5/7 ≈ 0,714, gelb = 2/7 ≈ 0,286.",
  });

  // Aufgabe 6 (schwer) — Vierfeldertafel ausfüllen, absolute Häufigkeiten (Rand- und Innenwerte).
  mountVftFillExercise(mount, {
    title: "Aufgabe 6 — Vierfeldertafel ausfüllen: absolute Häufigkeiten",
    prompt:
      "Bei einer Befragung von 120 Personen gaben 70 an, Hunde zu mögen (die übrigen mögen keine Hunde). Von den Hundefreunden mögen 45 auch Katzen. " +
      "Insgesamt mögen 80 der befragten Personen Katzen. Vervollständige die Vierfeldertafel.",
    rowLabel: "Hunde",
    colLabel: "Katzen",
    rowKeys: [
      { key: "ja", label: "ja" },
      { key: "nein", label: "nein" },
    ],
    colKeys: [
      { key: "ja", label: "ja" },
      { key: "nein", label: "nein" },
    ],
    given: { ja_ja: 45, row_ja: 70, col_ja: 80, grand: 120 },
    blanks: { ja_nein: 25, nein_ja: 35, nein_nein: 15, row_nein: 50, col_nein: 40 },
    formatFn: (v) => String(v),
    explain: "Hunde nein = 120−70 = 50. Hunde ja & Katzen nein = 70−45 = 25. Katzen nein gesamt = 120−80 = 40. Hunde nein & Katzen ja = 80−45 = 35. Hunde nein & Katzen nein = 50−35 = 15.",
  });

  // Aufgabe 7 (schwer) — Vierfeldertafel ausfüllen, relative Häufigkeiten aus Prozentangaben im Text.
  mountVftFillExercise(mount, {
    title: "Aufgabe 7 — Vierfeldertafel ausfüllen: relative Häufigkeiten",
    prompt:
      "An einer Schule spielen 55&nbsp;% der Jugendlichen ein Smartphone-Spiel, die übrigen 45&nbsp;% nicht. Von den Spielenden nutzen 40&nbsp;% " +
      "zusätzlich eine Lernapp, von den Nicht-Spielenden 70&nbsp;%. Die Randwerte für „Spiel“ stehen schon in der Tafel — berechne daraus die vier " +
      "inneren Felder und die beiden Randwerte für „Lernapp“.",
    rowLabel: "Spiel",
    colLabel: "Lernapp",
    rowKeys: [
      { key: "ja", label: "ja" },
      { key: "nein", label: "nein" },
    ],
    colKeys: [
      { key: "ja", label: "ja" },
      { key: "nein", label: "nein" },
    ],
    given: { row_ja: 0.55, row_nein: 0.45, grand: 1 },
    blanks: { ja_ja: 0.22, ja_nein: 0.33, nein_ja: 0.315, nein_nein: 0.135, col_ja: 0.535, col_nein: 0.465 },
    formatFn: (v) => pct(v),
    explain:
      "Innere Felder über die Pfadmultiplikationsregel: 0,55·0,40 = 0,22; 0,55·0,60 = 0,33; 0,45·0,70 = 0,315; 0,45·0,30 = 0,135. Die Randwerte für Lernapp sind die Spaltensummen: 0,22+0,315 = 0,535 bzw. 0,33+0,135 = 0,465.",
  });

  // Aufgabe 8 (am schwersten) — Kombi: erst das Baumdiagramm, dann die zugehörige Vierfeldertafel
  // für dasselbe Szenario, beide in einer Aufgabe mit einem gemeinsamen "Prüfen".
  mountComboExercise(mount, {
    title: "Aufgabe 8 — Kombi: Baumdiagramm und Vierfeldertafel zusammen",
    prompt:
      "In einem Beutel liegen 6 grüne und 4 gelbe Chips. Zwei Chips werden nacheinander <strong>ohne Zurücklegen</strong> gezogen. Vervollständige " +
      "zuerst die zweite Stufe des Baumdiagramms und trage anschließend die passenden relativen Häufigkeiten (in %) in die Vierfeldertafel ein.",
    stage1: [
      { key: "gruen", label: "grün", p: 0.6 },
      { key: "gelb", label: "gelb", p: 0.4 },
    ],
    stage2Fn: (i, b1) => {
      const beutel = { gruen: 6, gelb: 4 };
      beutel[b1.key] -= 1;
      return [
        { key: "gruen", label: "grün", p: beutel.gruen / 9 },
        { key: "gelb", label: "gelb", p: beutel.gelb / 9 },
      ];
    },
    blankSpecs: [
      { kind: "s2", leafIdx: 0, correct: 5 / 9, labelText: "2. Ast nach „grün“: „grün“", render: (v) => "grün (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 4 / 9, labelText: "2. Ast nach „grün“: „gelb“", render: (v) => "gelb (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 6 / 9, labelText: "2. Ast nach „gelb“: „grün“", render: (v) => "grün (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 3 / 9, labelText: "2. Ast nach „gelb“: „gelb“", render: (v) => "gelb (" + num(v, 3) + ")" },
    ],
    vft: {
      rowLabel: "1. Chip",
      colLabel: "2. Chip",
      rowKeys: [
        { key: "gruen", label: "grün" },
        { key: "gelb", label: "gelb" },
      ],
      colKeys: [
        { key: "gruen", label: "grün" },
        { key: "gelb", label: "gelb" },
      ],
      given: { row_gruen: 0.6, row_gelb: 0.4, grand: 1 },
      blanks: { gruen_gruen: 1 / 3, gruen_gelb: 4 / 15, gelb_gruen: 4 / 15, gelb_gelb: 2 / 15, col_gruen: 0.6, col_gelb: 0.4 },
      formatFn: (v) => pct(v),
    },
    explain:
      "Baum: nach „grün“ bleiben 5 grüne von 9 (5/9 ≈ 0,556), nach „gelb“ bleiben 6 grüne von 9 (6/9 ≈ 0,667) usw. Tafel (Pfadmultiplikationsregel): 0,6·5/9 ≈ 33,3 %, 0,6·4/9 ≈ 26,7 %, 0,4·6/9 ≈ 26,7 %, 0,4·3/9 ≈ 13,3 %. " +
      "Die Randwerte für den 2. Chip sind zufällig genau wieder 60 % / 40 % — bei diesem Modell ist die Verteilung des zweiten Zugs genauso wie die des ersten.",
  });

  // Aufgabe 9 (schwer) — Umkehrung: aus einer fertigen Vierfeldertafel nur die erste Stufe
  // des Baumdiagramms rekonstruieren (Randsumme ÷ Gesamt).
  const busSchirmVft = {
    rowLabel: "Bus",
    colLabel: "Schirm",
    rowKeys: [
      { key: "ja", label: "ja" },
      { key: "nein", label: "nein" },
    ],
    colKeys: [
      { key: "ja", label: "ja" },
      { key: "nein", label: "nein" },
    ],
    given: { ja_ja: 80, ja_nein: 40, nein_ja: 10, nein_nein: 70, row_ja: 120, row_nein: 80, col_ja: 90, col_nein: 110, grand: 200 },
    blanks: {},
    formatFn: (v) => String(v),
  };
  mountTreeFromVftExercise(mount, {
    title: "Aufgabe 9 — Vierfeldertafel → Baumdiagramm: erste Stufe",
    prompt:
      "Bei einer Befragung von 200 Personen wurde erfasst, ob sie mit dem Bus fahren und ob sie einen Regenschirm dabeihaben. Die vollständige " +
      "Vierfeldertafel steht unten. Rekonstruiere daraus die <strong>erste Stufe</strong> des Baumdiagramms (Randsumme ÷ Gesamtzahl).",
    vft: busSchirmVft,
    stage1: [
      { key: "ja", label: "Bus", p: 120 / 200 },
      { key: "nein", label: "kein Bus", p: 80 / 200 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "ja") return [
        { key: "ja", label: "Schirm", p: 80 / 120 },
        { key: "nein", label: "kein Schirm", p: 40 / 120 },
      ];
      return [
        { key: "ja", label: "Schirm", p: 10 / 80 },
        { key: "nein", label: "kein Schirm", p: 70 / 80 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.6, labelText: "1. Ast: „Bus“", render: (v) => "Bus (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.4, labelText: "1. Ast: „kein Bus“", render: (v) => "kein Bus (" + num(v, 3) + ")" },
    ],
    explain: "Erste Stufe = Randsumme ÷ Gesamtzahl: Bus = 120/200 = 0,6, kein Bus = 80/200 = 0,4 — die zweite Stufe (schon eingetragen) hängt hier vom Bus-Ergebnis ab.",
  });

  // Aufgabe 10 (schwer) — dieselbe Tafel, jetzt das ganze Baumdiagramm (auch die zweite Stufe,
  // die hier je nach Zeile unterschiedlich ist: Zellenwert ÷ Zeilensumme).
  mountTreeFromVftExercise(mount, {
    title: "Aufgabe 10 — Vierfeldertafel → Baumdiagramm: ganzer Baum",
    prompt:
      "Dieselbe Tafel wie in Aufgabe 9. Diesmal das <strong>ganze</strong> Baumdiagramm rekonstruieren: erste Stufe wie eben, zweite Stufe über " +
      "Zellenwert ÷ Zeilensumme. Achtung: Die zweite Stufe hängt hier vom Ergebnis der ersten ab (abhängige Stufen) — die Äste sind in beiden Zeilen unterschiedlich.",
    vft: busSchirmVft,
    stage1: [
      { key: "ja", label: "Bus", p: 120 / 200 },
      { key: "nein", label: "kein Bus", p: 80 / 200 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "ja") return [
        { key: "ja", label: "Schirm", p: 80 / 120 },
        { key: "nein", label: "kein Schirm", p: 40 / 120 },
      ];
      return [
        { key: "ja", label: "Schirm", p: 10 / 80 },
        { key: "nein", label: "kein Schirm", p: 70 / 80 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.6, labelText: "1. Ast: „Bus“", render: (v) => "Bus (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.4, labelText: "1. Ast: „kein Bus“", render: (v) => "kein Bus (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: 80 / 120, labelText: "2. Ast nach „Bus“: „Schirm“", render: (v) => "Schirm (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 40 / 120, labelText: "2. Ast nach „Bus“: „kein Schirm“", render: (v) => "kein Schirm (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 10 / 80, labelText: "2. Ast nach „kein Bus“: „Schirm“", render: (v) => "Schirm (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 70 / 80, labelText: "2. Ast nach „kein Bus“: „kein Schirm“", render: (v) => "kein Schirm (" + num(v, 3) + ")" },
    ],
    explain:
      "Erste Stufe wie in Aufgabe 9. Zweite Stufe (Division als Umkehrung der Multiplikation, Zellenwert ÷ Zeilensumme): nach „Bus“ (120 Personen) 80/120 ≈ 0,667 Schirm, 40/120 ≈ 0,333 kein Schirm. " +
      "Nach „kein Bus“ (80 Personen) 10/80 = 0,125 Schirm, 70/80 = 0,875 kein Schirm — deutlich andere Anteile, die Stufen sind also abhängig.",
  });

  // Aufgabe 11 (schwer) — Umkehrung mit relativen Häufigkeiten (%) statt absoluten Zahlen.
  const kaffeeTeeVft = {
    rowLabel: "Getränk",
    colLabel: "Süßes",
    rowKeys: [
      { key: "kaffee", label: "Kaffee" },
      { key: "tee", label: "Tee" },
    ],
    colKeys: [
      { key: "schoko", label: "Schokolade" },
      { key: "frucht", label: "Frucht" },
    ],
    given: { kaffee_schoko: 0.26, kaffee_frucht: 0.39, tee_schoko: 0.21, tee_frucht: 0.14, row_kaffee: 0.65, row_tee: 0.35, col_schoko: 0.47, col_frucht: 0.53, grand: 1 },
    blanks: {},
    formatFn: (v) => pct(v),
  };
  mountTreeFromVftExercise(mount, {
    title: "Aufgabe 11 — Vierfeldertafel → Baumdiagramm: relative Häufigkeiten",
    prompt:
      "Eine Umfrage zu Lieblingsgetränk und Lieblingssüßigkeit ist komplett als Vierfeldertafel mit relativen Häufigkeiten (%) gegeben. " +
      "Rekonstruiere das komplette Baumdiagramm (erste Stufe: Getränk, zweite Stufe: Süßes).",
    vft: kaffeeTeeVft,
    stage1: [
      { key: "kaffee", label: "Kaffee", p: 0.65 },
      { key: "tee", label: "Tee", p: 0.35 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "kaffee") return [
        { key: "schoko", label: "Schokolade", p: 0.26 / 0.65 },
        { key: "frucht", label: "Frucht", p: 0.39 / 0.65 },
      ];
      return [
        { key: "schoko", label: "Schokolade", p: 0.21 / 0.35 },
        { key: "frucht", label: "Frucht", p: 0.14 / 0.35 },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 0.65, labelText: "1. Ast: „Kaffee“", render: (v) => "Kaffee (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 0.35, labelText: "1. Ast: „Tee“", render: (v) => "Tee (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: 0.26 / 0.65, labelText: "2. Ast nach „Kaffee“: „Schokolade“", render: (v) => "Schokolade (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: 0.39 / 0.65, labelText: "2. Ast nach „Kaffee“: „Frucht“", render: (v) => "Frucht (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: 0.21 / 0.35, labelText: "2. Ast nach „Tee“: „Schokolade“", render: (v) => "Schokolade (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: 0.14 / 0.35, labelText: "2. Ast nach „Tee“: „Frucht“", render: (v) => "Frucht (" + num(v, 3) + ")" },
    ],
    explain:
      "Erste Stufe direkt aus den Randwerten: Kaffee = 65 %, Tee = 35 %. Zweite Stufe über Zellenwert ÷ Zeilensumme: nach Kaffee 0,26/0,65 = 0,4 Schokolade, 0,39/0,65 = 0,6 Frucht; nach Tee 0,21/0,35 = 0,6 Schokolade, 0,14/0,35 = 0,4 Frucht.",
  });

  // Aufgabe 12 (am schwersten) — Umkehrung mit unrunden Brüchen (Urne ohne Zurücklegen).
  const kugelnVft = {
    rowLabel: "1. Kugel",
    colLabel: "2. Kugel",
    rowKeys: [
      { key: "rot", label: "rot" },
      { key: "gruen", label: "grün" },
    ],
    colKeys: [
      { key: "rot", label: "rot" },
      { key: "gruen", label: "grün" },
    ],
    given: { rot_rot: 5 / 12, rot_gruen: 1 / 4, gruen_rot: 1 / 4, gruen_gruen: 1 / 12, row_rot: 2 / 3, row_gruen: 1 / 3, col_rot: 2 / 3, col_gruen: 1 / 3, grand: 1 },
    blanks: {},
    formatFn: (v) => pct(v),
  };
  mountTreeFromVftExercise(mount, {
    title: "Aufgabe 12 — Vierfeldertafel → Baumdiagramm: unrunde Brüche",
    prompt:
      "Eine Urne enthält 6 rote und 3 grüne Kugeln. Zwei Kugeln werden nacheinander <strong>ohne Zurücklegen</strong> gezogen. Die vollständige " +
      "Vierfeldertafel mit relativen Häufigkeiten ist gegeben. Rekonstruiere das komplette Baumdiagramm — die Brüche gehen diesmal nicht so glatt auf.",
    vft: kugelnVft,
    stage1: [
      { key: "rot", label: "rot", p: 2 / 3 },
      { key: "gruen", label: "grün", p: 1 / 3 },
    ],
    stage2Fn: (i, b1) => {
      if (b1.key === "rot") return [
        { key: "rot", label: "rot", p: (5 / 12) / (2 / 3) },
        { key: "gruen", label: "grün", p: (1 / 4) / (2 / 3) },
      ];
      return [
        { key: "rot", label: "rot", p: (1 / 4) / (1 / 3) },
        { key: "gruen", label: "grün", p: (1 / 12) / (1 / 3) },
      ];
    },
    blankSpecs: [
      { kind: "s1", i: 0, correct: 2 / 3, labelText: "1. Ast: „rot“", render: (v) => "rot (" + num(v, 3) + ")" },
      { kind: "s1", i: 1, correct: 1 / 3, labelText: "1. Ast: „grün“", render: (v) => "grün (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 0, correct: (5 / 12) / (2 / 3), labelText: "2. Ast nach „rot“: „rot“", render: (v) => "rot (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 1, correct: (1 / 4) / (2 / 3), labelText: "2. Ast nach „rot“: „grün“", render: (v) => "grün (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 2, correct: (1 / 4) / (1 / 3), labelText: "2. Ast nach „grün“: „rot“", render: (v) => "rot (" + num(v, 3) + ")" },
      { kind: "s2", leafIdx: 3, correct: (1 / 12) / (1 / 3), labelText: "2. Ast nach „grün“: „grün“", render: (v) => "grün (" + num(v, 3) + ")" },
    ],
    explain:
      "Erste Stufe: rot = 2/3 ≈ 0,667, grün = 1/3 ≈ 0,333. Zweite Stufe (Zellenwert ÷ Zeilensumme): nach rot (5/12)÷(2/3) = 5/8 = 0,625 rot, (1/4)÷(2/3) = 3/8 = 0,375 grün; " +
      "nach grün (1/4)÷(1/3) = 3/4 = 0,75 rot, (1/12)÷(1/3) = 1/4 = 0,25 grün.",
  });
}

// ================= 5b. Warum multiplizieren? Das Flächenmodell =================
//
// Die Pfadmultiplikationsregel wird hier nicht behauptet, sondern gezeigt: Das Einheitsquadrat
// steht für „alle Ziehungen“. Die erste Stufe teilt es senkrecht in Spalten, so breit wie ihre
// Wahrscheinlichkeiten; die zweite Stufe teilt jede Spalte waagerecht, so hoch wie die
// Wahrscheinlichkeit am zweiten Ast. Ein Pfad ist dann ein Rechteck, und seine Fläche ist
// Breite · Höhe — „ein Anteil von einem Anteil“. Die vier Rechtecke füllen das Quadrat, also
// ergeben die vier Pfade zusammen 1.
//
// Mit Zurücklegen liegen die waagerechten Schnitte in beiden Spalten auf derselben Höhe, ohne
// Zurücklegen nicht — das ist der sichtbare Unterschied zwischen unabhängigen und abhängigen
// Stufen, auf den Thema 4 zurückkommt.
//
// Gerechnet wird mit ganzen Kugelzahlen als Brüchen, nie mit Bildschirmkoordinaten.

// „=“ nur, wenn die Anzeige mit dieser Stellenzahl den Wert genau trifft (6/25 = 0,24), sonst „≈“.
function zeichen(x, stellen) {
  const f = Math.pow(10, stellen);
  return Math.abs(Math.round(x * f) - x * f) < 1e-9 ? "=" : "≈";
}

const FM_SEITE = 320, FM_RAND = 46;
const ggT = (a, b) => (b ? ggT(b, a % b) : Math.abs(a));
function bruchHtml(z, n) {
  if (n === 1) return String(z);
  return `<span class="bruch"><span class="z">${z}</span><span class="n">${n}</span></span>`;
}
function kuerze(z, n) {
  const g = ggT(z, n) || 1;
  return [z / g, n / g];
}

function renderFlaechenmodell() {
  const r = Number(document.getElementById("fm-r").value);
  const b = Number(document.getElementById("fm-b").value);
  const ohne = document.getElementById("fm-ohne").checked;
  const pfad = document.getElementById("fm-pfad").value;
  document.getElementById("fm-r-anzeige").textContent = String(r);
  document.getElementById("fm-b-anzeige").textContent = String(b);
  const n = r + b;
  // Erste Stufe: Breiten. Zweite Stufe: Höhen je Spalte — als [Zähler, Nenner].
  const breite = { r: [r, n], b: [b, n] };
  const hoehe = ohne
    ? { rr: [r - 1, n - 1], rb: [b, n - 1], br: [r, n - 1], bb: [b - 1, n - 1] }
    : { rr: [r, n], rb: [b, n], br: [r, n], bb: [b, n] };
  const wert = ([z, m]) => z / m;

  const W = FM_SEITE + 2 * FM_RAND + 40, H = FM_SEITE + 2 * FM_RAND;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fm-svg", role: "img", "aria-label": "Flächenmodell" });
  const x0 = FM_RAND, y0 = FM_RAND, s = FM_SEITE;
  const wR = s * wert(breite.r);
  // Unten die zweite Stufe „rot“, oben „blau“ — y wächst in SVG nach unten.
  const spalten = [
    { k: "r", x: x0, w: wR, unten: "rr", oben: "rb" },
    { k: "b", x: x0 + wR, w: s - wR, unten: "br", oben: "bb" },
  ];
  // Die Spalte trägt die Farbe der ersten Kugel, die Deckkraft die der zweiten (kräftig = rot) —
  // rote Kugeln grün zu zeichnen, hätte jede Schülerin zuerst verwirrt.
  const klasse = { rr: "fm-rot-voll", rb: "fm-rot-hell", br: "fm-blau-voll", bb: "fm-blau-hell" };
  for (const sp of spalten) {
    const hU = s * wert(hoehe[sp.unten]);
    for (const [key, y, h] of [[sp.unten, y0 + s - hU, hU], [sp.oben, y0, s - hU]]) {
      if (h < 1e-9 || sp.w < 1e-9) continue;
      svg.appendChild(svgEl("rect", {
        x: sp.x.toFixed(2), y: y.toFixed(2), width: sp.w.toFixed(2), height: h.toFixed(2),
        class: klasse[key], "data-pfad": key,
      }));
      if (key === pfad) {
        svg.appendChild(svgEl("rect", { x: (sp.x + 1.5).toFixed(2), y: (y + 1.5).toFixed(2), width: Math.max(0, sp.w - 3).toFixed(2), height: Math.max(0, h - 3).toFixed(2), class: "fm-aktiv" }));
      }
    }
    // Der waagerechte Schnitt dieser Spalte.
    svg.appendChild(svgEl("line", { x1: sp.x, y1: (y0 + s - hU).toFixed(2), x2: sp.x + sp.w, y2: (y0 + s - hU).toFixed(2), class: "fm-trenn-h", "data-schnitt": sp.k }));
  }
  svg.appendChild(svgEl("line", { x1: (x0 + wR).toFixed(2), y1: y0, x2: (x0 + wR).toFixed(2), y2: y0 + s, class: "fm-trenn" }));
  svg.appendChild(svgEl("rect", { x: x0, y: y0, width: s, height: s, class: "fm-rahmen", "data-rolle": "quadrat" }));
  const t = (x, y, inhalt, k = "fm-text", anker = "middle") => {
    const e = svgEl("text", { x: x.toFixed(1), y: y.toFixed(1), class: k, "text-anchor": anker });
    e.textContent = inhalt;
    svg.appendChild(e);
  };
  // Beschriftung der Spalten unter dem Quadrat, der Zeilen rechts daneben.
  t(x0 + wR / 2, y0 + s + 18, `1. rot  ${r}/${n}`);
  t(x0 + wR + (s - wR) / 2, y0 + s + 18, `1. blau  ${b}/${n}`);
  t(x0 + s / 2, y0 - 14, ohne ? "ohne Zurücklegen" : "mit Zurücklegen", "fm-text-klein");
  const hU2 = s * wert(hoehe.br);
  t(x0 + s + 8, y0 + s - hU2 / 2 + 4, `2. rot`, "fm-text-klein", "start");
  t(x0 + s + 8, y0 + (s - hU2) / 2 + 4, `2. blau`, "fm-text-klein", "start");
  const mount = document.getElementById("fm-mount");
  mount.innerHTML = "";
  mount.appendChild(svg);

  const name = { rr: "rot → rot", rb: "rot → blau", br: "blau → rot", bb: "blau → blau" };
  const [bz, bn] = breite[pfad[0]];
  const [hz, hn] = hoehe[pfad];
  const [pz, pn] = kuerze(bz * hz, bn * hn);
  const flaechen = ["rr", "rb", "br", "bb"].map((k) => wert(breite[k[0]]) * wert(hoehe[k]));
  document.getElementById("fm-bilanz").innerHTML =
    `Pfad <strong>${name[pfad]}</strong>: Breite ${bruchHtml(bz, bn)} · Höhe ${bruchHtml(hz, hn)} = ` +
    `<span class="wa">${bruchHtml(bz * hz, bn * hn)}${pz !== bz * hz ? " = " + bruchHtml(pz, pn) : ""} ${zeichen(pz / pn, 4)} ${num(pz / pn, 4)}</span><br>` +
    `Alle vier Rechtecke zusammen: ${flaechen.map((f) => num(f, 4)).join(" + ")} = <strong>${num(flaechen.reduce((a, c) => a + c, 0), 4)}</strong> — sie füllen das ganze Quadrat.`;
  document.getElementById("fm-text").textContent = ohne
    ? `Ohne Zurücklegen liegen die waagerechten Schnitte in den beiden Spalten auf verschiedener Höhe: Nach einer roten Kugel ist Rot seltener geworden (${r - 1} von ${n - 1}), nach einer blauen häufiger (${r} von ${n - 1}). Die zweite Stufe hängt von der ersten ab.`
    : `Mit Zurücklegen liegen die waagerechten Schnitte in beiden Spalten auf derselben Höhe: Die zweite Ziehung „weiß nichts“ von der ersten. So sieht Unabhängigkeit im Flächenmodell aus.`;
}

// ================= Quizze =================
//
// Die richtige Antwort steht bewusst nicht immer an derselben Stelle — sonst ließe sich die Seite
// durchklicken, ohne eine Frage zu lesen.
// ================= 7. Abzählen (nur Leistungskurs) =================
//
// Die Produktregel als Plätze, die Stufe für Stufe belegt werden: Auf jedem Platz steht die Anzahl der
// Möglichkeiten dieser Stufe — n mit Zurücklegen, n − i + 1 ohne. Gerechnet wird ganzzahlig mit den
// Reglerwerten. Ohne Zurücklegen kann man höchstens n-mal ziehen; der Regler k wird darauf begrenzt und der
// Regler „Stufe“ auf k, beide schreiben den Wert zurück (ein Regler zeigt nie etwas anderes als die Rechnung).

function begrenzt(id, wert, min, max) {
  const v = Math.min(max, Math.max(min, wert));
  const e = document.getElementById(id);
  if (Number(e.value) !== v) e.value = String(v);
  return v;
}
function vier(x) {
  const g = Math.round(x * 1e4) / 1e4;
  return zahlformat(4).format(g === 0 ? 0 : g);
}
const ganzZahl = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0, useGrouping: "min2" });

const AZ_PLATZ = 62, AZ_LUECKE = 30;

function renderAbzaehlen() {
  const n = Number(document.getElementById("az-n").value);
  const ohne = document.getElementById("az-modus").value === "ohne";
  const k = begrenzt("az-k", Number(document.getElementById("az-k").value), 1, ohne ? Math.min(5, n) : 5);
  const stufeEl = document.getElementById("az-stufe");
  stufeEl.max = String(k);
  const stufe = begrenzt("az-stufe", Number(stufeEl.value), 0, k);
  document.getElementById("az-n-anzeige").textContent = String(n);
  document.getElementById("az-k-anzeige").textContent = String(k);
  document.getElementById("az-stufe-anzeige").textContent = `${stufe} von ${k}`;
  const anzahl = (i) => (ohne ? n - i + 1 : n);   // Möglichkeiten auf Stufe i (1 … k)

  const W = Math.max(k * AZ_PLATZ + (k - 1) * AZ_LUECKE + 40, 260), H = 128;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fm-svg", role: "img", "aria-label": "Plätze der Ziehungen mit der Anzahl der Möglichkeiten" });
  const t = (x, y, inhalt, klasse, anker = "middle") => {
    const e = svgEl("text", { x: x.toFixed(1), y: y.toFixed(1), class: klasse, "text-anchor": anker });
    e.textContent = inhalt;
    svg.appendChild(e);
    return e;
  };
  const x0 = (W - (k * AZ_PLATZ + (k - 1) * AZ_LUECKE)) / 2, y0 = 30;
  for (let i = 1; i <= k; i++) {
    const x = x0 + (i - 1) * (AZ_PLATZ + AZ_LUECKE);
    const belegt = i <= stufe;
    svg.appendChild(svgEl("rect", { x: x.toFixed(1), y: y0, width: AZ_PLATZ, height: AZ_PLATZ, rx: 8, class: belegt ? "az-platz az-belegt" : "az-platz", "data-platz": i, "data-anzahl": belegt ? anzahl(i) : "" }));
    t(x + AZ_PLATZ / 2, y0 - 9, `${i}. Zug`, "fm-text-klein");
    t(x + AZ_PLATZ / 2, y0 + AZ_PLATZ / 2 + 10, belegt ? String(anzahl(i)) : "?", belegt ? "az-zahl" : "az-zahl az-leer");
    if (belegt && ohne && i > 1) t(x + AZ_PLATZ / 2, y0 + AZ_PLATZ + 18, `${n} − ${i - 1}`, "fm-text-klein");
    if (i < k) t(x + AZ_PLATZ + AZ_LUECKE / 2, y0 + AZ_PLATZ / 2 + 8, "·", "az-mal");
  }
  const mount = document.getElementById("az-mount");
  mount.innerHTML = "";
  mount.appendChild(svg);

  const faktoren = [];
  for (let i = 1; i <= stufe; i++) faktoren.push(anzahl(i));
  const produkt = faktoren.reduce((p, f) => p * f, 1);
  let bilanz;
  if (stufe === 0) {
    bilanz = "Noch kein Platz belegt.";
  } else {
    const kurz = stufe === k ? (ohne ? (k === n ? ` = ${n}!` : "") : (k > 1 ? ` = ${n}<sup>${k}</sup>` : "")) : "";
    bilanz = `Nach ${stufe} ${stufe === 1 ? "Stufe" : "Stufen"}: <span data-rolle="produkt">${faktoren.join(" · ")}${kurz} = <strong>${ganzZahl.format(produkt)}</strong></span> Pfade`;
    if (stufe === k) {
      const p = 1 / produkt;
      bilanz += `<br>|Ω| = ${ganzZahl.format(produkt)} gleich wahrscheinliche Folgen — eine bestimmte Folge hat die Wahrscheinlichkeit ${bruchHtml(1, ganzZahl.format(produkt))} ${zeichen(p, 4)} <span data-rolle="einzeln">${vier(p)}</span>`;
    }
  }
  document.getElementById("az-bilanz").innerHTML = bilanz;

  let text;
  if (stufe === 0) text = `Zieh den Regler „Stufe“: Für jeden Zug wird ein Platz belegt, und darauf steht, wie viele Kugeln für diesen Zug in Frage kommen.`;
  else if (stufe === 1) text = `Für den 1. Zug kommen alle ${n} Kugeln in Frage: Der Baum beginnt mit ${n} Ästen.`;
  else if (ohne) text = `Für den ${stufe}. Zug fehlen die ${stufe - 1} schon gezogenen Kugeln — es bleiben ${anzahl(stufe)}. An jedem der ${ganzZahl.format(produkt / anzahl(stufe))} bisherigen Pfade hängen ${anzahl(stufe)} neue Äste, also ${ganzZahl.format(produkt)} Pfade.`;
  else text = `Die Kugel wurde zurückgelegt: Für den ${stufe}. Zug kommen wieder alle ${n} Kugeln in Frage. An jedem der ${ganzZahl.format(produkt / n)} bisherigen Pfade hängen ${n} neue Äste, also ${ganzZahl.format(produkt)} Pfade.`;
  if (stufe === k && stufe > 0) text += ohne && k === n ? ` Alle ${n} Kugeln sind gezogen: Das sind alle Reihenfolgen, ${n}! = ${ganzZahl.format(produkt)}.` : " Alle Plätze sind belegt.";
  document.getElementById("az-text").textContent = text;
}

// Das Geburtstagsproblem: P(alle verschieden) = Π (365 − i) : 365 für i = 0 … k − 1, Faktor für Faktor
// multipliziert — 365^k selbst wäre schon bei k = 60 nicht mehr genau darstellbar.
function gbAlleVerschieden(k) {
  let p = 1;
  for (let i = 0; i < k; i++) p *= (365 - i) / 365;
  return p;
}
const GB_B = 520, GB_H = 250, GB_L = 46, GB_O = 14, GB_U = 34, GB_R = 16;

function renderGeburtstag() {
  const k = Number(document.getElementById("gb-k").value);
  document.getElementById("gb-k-anzeige").textContent = String(k);
  const W = GB_L + GB_B + GB_R, H = GB_O + GB_H + GB_U;
  const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: "fm-svg", role: "img", "aria-label": "Wahrscheinlichkeit für mindestens zwei gleiche Geburtstage in Abhängigkeit von der Zahl der Personen" });
  const X = (kk) => GB_L + (kk / 60) * GB_B, Y = (p) => GB_O + (1 - p) * GB_H;
  const t = (x, y, inhalt, klasse, anker = "middle", extra = {}) => {
    const e = svgEl("text", Object.assign({ x: x.toFixed(1), y: y.toFixed(1), class: klasse, "text-anchor": anker }, extra));
    e.textContent = inhalt;
    svg.appendChild(e);
    return e;
  };
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    svg.appendChild(svgEl("line", { x1: GB_L, y1: Y(p).toFixed(2), x2: GB_L + GB_B, y2: Y(p).toFixed(2), class: p === 0.5 ? "gb-halb" : "gb-gitter", "data-wert": p }));
    t(GB_L - 6, Y(p) + 4, vier(p), "fm-text-klein", "end");
  }
  for (let kk = 0; kk <= 60; kk += 10) {
    svg.appendChild(svgEl("line", { x1: X(kk).toFixed(2), y1: Y(0), x2: X(kk).toFixed(2), y2: Y(0) + 5, class: "gb-achse", "data-wert-x": kk }));
    t(X(kk), Y(0) + 18, String(kk), "fm-text-klein");
  }
  t(GB_L + GB_B, Y(0) + 31, "Personen k", "fm-text-klein", "end");
  svg.appendChild(svgEl("line", { x1: GB_L, y1: Y(0), x2: GB_L + GB_B, y2: Y(0), class: "gb-achse" }));
  svg.appendChild(svgEl("line", { x1: GB_L, y1: Y(0), x2: GB_L, y2: Y(1), class: "gb-achse" }));
  const kurve = (f) => Array.from({ length: 60 }, (_, i) => `${X(i + 1).toFixed(2)},${Y(f(i + 1)).toFixed(2)}`).join(" ");
  svg.appendChild(svgEl("polyline", { points: kurve((kk) => gbAlleVerschieden(kk)), class: "gb-verschieden", "data-rolle": "verschieden" }));
  svg.appendChild(svgEl("polyline", { points: kurve((kk) => 1 - gbAlleVerschieden(kk)), class: "gb-gleich", "data-rolle": "gleich" }));
  const pv = gbAlleVerschieden(k), pg = 1 - pv;
  svg.appendChild(svgEl("line", { x1: X(k).toFixed(2), y1: Y(0), x2: X(k).toFixed(2), y2: Y(1), class: "gb-jetzt", "data-rolle": "k" }));
  svg.appendChild(svgEl("circle", { cx: X(k).toFixed(2), cy: Y(pg).toFixed(2), r: 5, class: "gb-punkt-gleich", "data-rolle": "punkt-gleich" }));
  svg.appendChild(svgEl("circle", { cx: X(k).toFixed(2), cy: Y(pv).toFixed(2), r: 5, class: "gb-punkt-verschieden", "data-rolle": "punkt-verschieden" }));
  // Beschriftungen rechts, nicht am Punkt: Der wandert über beide Kurven hinweg. Ab k = 43 liegt die blaue Kurve
  // über 0,92 und die orange unter 0,08 — bei 0,86 und 0,15 steht die Schrift also frei zwischen den Kurven.
  t(X(60) - 4, Y(0.86), "mindestens zwei gleich", "gb-text-gleich", "end");
  t(X(60) - 4, Y(0.15), "alle verschieden", "gb-text-verschieden", "end");
  const mount = document.getElementById("gb-mount");
  mount.innerHTML = "";
  mount.appendChild(svg);

  const faktor = (i) => bruchHtml(365 - i, 365);
  const faktoren = k <= 4 ? Array.from({ length: k }, (_, i) => faktor(i)).join(" · ")
    : `${faktor(0)} · ${faktor(1)} · ${faktor(2)} · … · ${faktor(k - 1)}`;
  document.getElementById("gb-bilanz").innerHTML =
    `P(alle verschieden) = ${faktoren} ${zeichen(pv, 4)} <span class="wb" data-rolle="pv">${vier(pv)}</span><br>` +
    `P(mindestens zwei gleich) = 1 − ${vier(pv)} ${zeichen(pg, 4)} <span class="wc" data-rolle="pg">${vier(pg)}</span>`;
  const paare = (k * (k - 1)) / 2;
  document.getElementById("gb-text").textContent =
    `Bei ${k} Personen gibt es ${paare} Paare, und jedes Paar kann den gemeinsamen Geburtstag liefern. ` +
    (pg > 0.5 ? `Ein gemeinsamer Geburtstag ist wahrscheinlicher als keiner — das gilt ab 23 Personen.`
      : `Noch ist kein gemeinsamer Geburtstag wahrscheinlicher — die Grenze von 50 % wird erst bei 23 Personen überschritten.`);
}

const QUIZZE = {
  "quiz-ergebnis": {
    q: "Was beschreibt die Ergebnismenge Ω eines Zufallsexperiments?",
    options: [
      "Nur das wahrscheinlichste Ergebnis",
      "Die Anzahl der Durchführungen",
      "Nur die Ergebnisse, die tatsächlich eingetreten sind",
      "Die Menge aller möglichen Ergebnisse",
    ],
    correct: 3,
    explain: "Ω enthält alle denkbaren Ergebnisse, egal ob sie im aktuellen Versuch eintreten. Beim Glücksrad sind das vier Farben — auch eine Farbe, die in zehn Drehungen nie kam, gehört dazu.",
  },
  "quiz-haeufigkeit": {
    q: "Du drehst das Glücksrad 1000-mal. Die relative Häufigkeit von „rot“ liegt nun sehr nahe bei 0,5. Was besagt das Gesetz der großen Zahlen dazu?",
    options: [
      "Die relative Häufigkeit pendelt sich mit wachsendem n um einen festen Wert ein — die Wahrscheinlichkeit",
      "Bei noch mehr Drehungen wird „rot“ immer seltener",
      "Nach 1000 Drehungen ändert sich die relative Häufigkeit nicht mehr",
      "Absolute und relative Häufigkeit sind für große n gleich",
    ],
    correct: 0,
    explain: "Der Wert, dem sich h annähert, ist die Wahrscheinlichkeit. „Pendelt sich ein“ heißt aber nicht „bleibt stehen“: Auch nach 1000 Drehungen schwankt h noch ein wenig — nur immer weniger.",
  },
  "quiz-ereignis": {
    q: "Beim Glücksrad ist E = „blau oder grün“. Was ist das Gegenereignis Ē?",
    options: ["„blau“", "„weder blau noch grün noch gelb noch rot“", "„gelb oder rot“", "Es gibt kein Gegenereignis"],
    correct: 2,
    explain: "Ē enthält genau die Ergebnisse, die nicht zu E gehören — hier gelb und rot. Zusammen bilden E und Ē ganz Ω, deshalb gilt P(E) + P(Ē) = 1.",
  },
  "quiz-laplace": {
    q: "Woran erkennst du, dass ein Zufallsexperiment ein Laplace-Experiment ist?",
    options: [
      "Es hat genau zwei Ergebnisse",
      "Alle Ergebnisse sind gleich wahrscheinlich",
      "Es wird mit einem Würfel durchgeführt",
      "Die Wahrscheinlichkeiten ändern sich mit jeder Durchführung",
    ],
    correct: 1,
    explain: "Nur wenn jedes Ergebnis dieselbe Chance hat, darf man P(E) = |E| : |Ω| rechnen. Ein gezinkter Würfel ist kein Laplace-Experiment, ein faires Glücksrad mit gleich großen Feldern schon.",
  },
  "quiz-baum1": {
    q: "Münze und Glücksrad werden hintereinander durchgeführt und beeinflussen sich nicht. Wie berechnest du die Wahrscheinlichkeit eines Pfades?",
    options: [
      "Die Wahrscheinlichkeiten entlang des Pfades addieren",
      "Nur die Wahrscheinlichkeit der letzten Stufe verwenden",
      "Die größere der beiden Wahrscheinlichkeiten nehmen",
      "Die Wahrscheinlichkeiten entlang des Pfades multiplizieren",
    ],
    correct: 3,
    explain: "Pfadmultiplikationsregel. Sie gilt für jeden Pfad — auch bei abhängigen Stufen; dort steht am zweiten Ast eben die veränderte Wahrscheinlichkeit. Addiert wird erst, wenn ein Ereignis aus mehreren Pfaden besteht.",
  },
  "quiz-flaechenmodell": {
    q: "Im Flächenmodell ist die Spalte „1. rot“ 0,4 breit, und in ihr ist das Rechteck „2. blau“ 0,6 hoch. Was bedeutet seine Fläche 0,24?",
    options: [
      "Die Wahrscheinlichkeit, beim zweiten Zug Blau zu ziehen",
      "Die Wahrscheinlichkeit des Pfades rot → blau",
      "Den Anteil der blauen Kugeln in der Urne",
      "Die Summe der beiden Astwahrscheinlichkeiten",
    ],
    correct: 1,
    explain: "Das Rechteck ist ein Pfad: 0,4 · 0,6 = 0,24, „60 % von 40 %“. Die Wahrscheinlichkeit für Blau beim zweiten Zug wäre dagegen die Summe ZWEIER Rechtecke — rot → blau und blau → blau.",
  },
  "quiz-baum2": {
    q: "Warum ändert sich beim Ziehen ohne Zurücklegen die Wahrscheinlichkeit der zweiten Stufe?",
    options: [
      "Weil die erste Kugel fehlt und sich damit die Zusammensetzung der Urne ändert",
      "Weil sich Zufallsexperimente grundsätzlich mit der Zeit ändern",
      "Weil das Baumdiagramm das so vorschreibt",
      "Sie ändert sich gar nicht, nur die Reihenfolge der Äste",
    ],
    correct: 0,
    explain: "Eine Kugel weniger heißt: neue Gesamtzahl und neue Anteile. Deshalb hängt die zweite Stufe vom Ergebnis der ersten ab. Im Flächenmodell sieht man es daran, dass die waagerechten Schnitte in den beiden Spalten verschieden hoch liegen.",
  },
  "quiz-abzaehlen": {
    q: "Wie viele vierstellige PINs aus den Ziffern 0 bis 9 haben vier verschiedene Ziffern?",
    options: ["10⁴ = 10.000", "4! = 24", "10 · 9 · 8 · 7 = 5040", "10 + 9 + 8 + 7 = 34"],
    correct: 2,
    explain: "Für die erste Ziffer gibt es 10 Möglichkeiten, für die zweite nur noch 9, weil sie anders sein soll, dann 8 und 7 — ohne Zurücklegen. Nach der Produktregel wird multipliziert: 5040. 10.000 zählt auch PINs mit gleichen Ziffern, 4! nur die Reihenfolgen von vier schon gewählten Ziffern.",
  },
  "quiz-vft": {
    q: "In der Vierfeldertafel steht in der Zelle „1. rot, 2. blau“ der Wert 240 bei insgesamt 1000 Ziehungen. Wie groß ist die zugehörige relative Häufigkeit?",
    options: ["2,4 %", "240 %", "0,024 %", "24 %"],
    correct: 3,
    explain: "240 : 1000 = 0,24 = 24 %. Die Zelle entspricht einem Blatt des Baums: Bei 4 roten und 6 blauen Kugeln mit Zurücklegen wäre der Pfad rot → blau 0,4 · 0,6 = 0,24 — die Simulation schwankt um diesen Wert.",
  },
};

function initQuizzes() {
  for (const [id, def] of Object.entries(QUIZZE)) mountQuiz(document.getElementById(id), def);
}


// ================= Start =================

document.addEventListener("DOMContentLoaded", () => {
  initGluecksrad();
  initLaplace();
  initBaum1();
  initBaum2();
  initExercises();
  initQuizzes();
  ["fm-r", "fm-b", "fm-ohne", "fm-pfad"].forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener("input", renderFlaechenmodell);
    e.addEventListener("change", renderFlaechenmodell);
  });
  renderFlaechenmodell();   // nicht vergessen — sonst bleibt das Modell leer, bis jemand zieht
  ["az-n", "az-k", "az-modus", "az-stufe"].forEach((id) => {
    const e = document.getElementById(id);
    e.addEventListener("input", renderAbzaehlen);
    e.addEventListener("change", renderAbzaehlen);
  });
  renderAbzaehlen();
  const gb = document.getElementById("gb-k");
  gb.addEventListener("input", renderGeburtstag);
  gb.addEventListener("change", renderGeburtstag);
  renderGeburtstag();
    mountUebungsaufgaben(document.getElementById("exercises-mount"), AUFGABEN, { parse: parseZahl });
});
