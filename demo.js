(function () {
  const D = window.DEMO;
  const $ = (id) => document.getElementById(id);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NAMES = {
    BRCA: "Breast", KIRC: "Kidney clear cell", LUAD: "Lung adeno", LUSC: "Lung squamous",
    OV: "Ovarian", PRAD: "Prostate", STAD: "Stomach", THCA: "Thyroid",
  };
  const types = Object.keys(NAMES);
  const SCALE = 15; // log2(TPM+1) axis, covers every value in the data
  const byType = {};
  D.samples.forEach((s) => (byType[s.true] = byType[s.true] || []).push(s));
  const seen = {};
  let timers = [];

  $("acc").textContent = D.meta.acc.toFixed(3);

  $("pick").innerHTML =
    types.map((t) => `<button type="button" data-t="${t}"><b>${t}</b><span>${NAMES[t]}</span></button>`).join("") +
    `<button type="button" data-t="*" class="pick--rand"><b>Random</b><span>any type</span></button>`;

  const pct = (v) => `${Math.min(v / SCALE, 1) * 100}%`;
  // ENSG00000213058 has no official symbol (Ensembl: processed pseudogene of RPS14)
  const ALIAS = { ENSG00000213058: "RPS14 pseudogene" };
  const gene = (g) => (ALIAS[g] ? `<span title="${g} · no official gene symbol">${ALIAS[g]}</span>` : g);

  function pickSample(t) {
    if (t === "*") t = types[Math.floor(Math.random() * types.length)];
    const pool = byType[t];
    seen[t] = ((seen[t] ?? Math.floor(Math.random() * pool.length)) + 1) % pool.length;
    return pool[seen[t]];
  }

  function show(s) {
    timers.forEach(clearTimeout);
    timers = [];
    document.querySelectorAll("#pick button").forEach((b) => b.classList.toggle("on", b.dataset.t === s.true));
    $("sample-id").textContent = s.id;
    $("sample-meta").textContent = `held out in fold ${s.fold} · ${s.path.length} splits`;

    $("path").innerHTML = s.path
      .map(([g, v, th, right], i) => `
        <li class="path__row" style="--k:${i}">
          <span class="path__n">${String(i + 1).padStart(2, "0")}</span>
          <span class="path__gene">${gene(g)}</span>
          <span class="path__track" aria-hidden="true">
            <span class="path__th" style="left:${pct(th)}"></span>
            <span class="path__dot${right ? " is-r" : ""}" style="left:${pct(v)}"></span>
          </span>
          <span class="path__rule">${v.toFixed(2)} ${right ? "&gt;" : "≤"} ${th.toFixed(2)}</span>
          <span class="path__dir">${right ? "right" : "left"}</span>
        </li>`)
      .join("");

    const ok = s.true === s.pred;
    const leaf = Object.entries(s.leaf).sort((a, b) => b[1] - a[1]);
    const v = $("verdict");
    v.className = "verdict";
    v.innerHTML = `
      <p class="verdict__k">Prediction</p>
      <p class="verdict__pred">${s.pred}<span>${NAMES[s.pred]}</span></p>
      <p class="verdict__truth ${ok ? "is-ok" : "is-err"}">
        ${ok ? "Correct" : "Wrong"} · true type <b>${s.true}</b>
      </p>
      <p class="verdict__k">Leaf composition</p>
      <ul class="leaf">
        ${leaf.map(([c, p]) => `<li><span>${c}</span><span class="leaf__bar"><i style="width:${p * 100}%"></i></span><span>${Math.round(p * 100)}%</span></li>`).join("")}
      </ul>
      ${ok ? "" : `<p class="verdict__note">${[s.true, s.pred].sort().join() === "LUAD,LUSC" ? "LUAD and LUSC are both non-small-cell lung cancers and share much of their expression profile; they are the tree's most frequent confusion (95 of 4,318 tumours)." : `Out-of-fold errors like this one are what keep the tree at ${D.meta.acc.toFixed(3)} accuracy.`}</p>`}`;

    const rows = document.querySelectorAll(".path__row");
    if (still) {
      rows.forEach((r) => r.classList.add("in"));
      v.classList.add("in");
      return;
    }
    const step = Math.max(70, Math.min(140, 1500 / rows.length));
    rows.forEach((r, i) => timers.push(setTimeout(() => r.classList.add("in"), 80 + i * step)));
    timers.push(setTimeout(() => v.classList.add("in"), 200 + rows.length * step));
  }

  $("pick").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) show(pickSample(b.dataset.t));
  });
  show(pickSample("BRCA"));
})();
