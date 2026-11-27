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

  // decision tree strip: cards rise in, numbers count up to their real value
  document.documentElement.classList.add("js");
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("ready")));
  if (!still) document.querySelectorAll(".dt dd").forEach((el, i) => {
    const raw = el.textContent.trim();
    if (!/^[\d.,]+$/.test(raw)) return;
    const target = parseFloat(raw.replace(/,/g, "")), dec = (raw.split(".")[1] || "").length;
    const fmt = (x) => (raw.includes(",") ? Math.round(x).toLocaleString("en-US") : x.toFixed(dec));
    el.textContent = fmt(0);
    setTimeout(() => {
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min((t - t0) / 1300, 1);
        el.textContent = fmt(target * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 250 + i * 80);
  });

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

  const C = window.COHORTS || {};
  let shown = null;
  function cohort(t) {
    const c = C[t];
    if (!c || shown === t) return;
    shown = t;
    const box = $("cohort");
    const f2 = (x) => x.toFixed(3);
    const stats = [
      [`${Math.round((c.tree[0] / c.tree[1]) * 100)}%`, `recognised by this tree<br>(${c.tree[0]} of ${c.tree[1]})`],
      [f2(c.rf), "F1 · Random Forest,<br>all 8 types"],
      c.bin ? [f2(c.bin[0]), `F1 · tumour vs. normal<br>(AUC ${f2(c.bin[1])})`] : ["—", "tumour vs. normal<br>no normal tissue"],
      c.cidx ? [f2(c.cidx), "C-index · survival<br>ranking (DeepHit)"] : ["—", "survival model<br>not run (&lt; 50 deaths)"],
    ];
    if (t === "OV") stats[3][1] = "survival model<br>not run for OV";
    box.innerHTML = `
      <header class="cohort__head rv" style="--k:0">
        <h2><span>${t}</span>${c.name}</h2>
        <p class="muted">Findings from the thesis for this cohort</p>
      </header>
      <dl class="cohort__stats">${stats.map(([v, k], i) => `<div class="rv" style="--k:${i + 1}"><dt>${k}</dt><dd data-v="${v}">${v}</dd></div>`).join("")}</dl>
      ${c.pop ? `
      <div class="who rv" style="--k:5">
        <h3>Who the patients are <span>${c.pop.n.toLocaleString("en-US")} tumour samples · TCGA</span></h3>
        <div class="who__row">
          <div class="who__age"><b data-v="${c.pop.age[0].toFixed(0)}">${c.pop.age[0].toFixed(0)}</b><span>median age<br>SD ${c.pop.age[1]} years</span></div>
          <div class="who__bars">
            <div class="who__bar"><span class="who__lab">Sex</span>
              <span class="bar">${[["Women", c.pop.female], ["Men", +(100 - c.pop.female).toFixed(1)]].filter(([, v]) => v > 0).map(([l, v], i) => `<i class="s${i}" style="--w:${v}%" title="${l} ${v}%"></i>`).join("")}</span>
              <span class="who__key">${c.pop.female > 0 ? `<em class="s0"></em>Women ${c.pop.female}%` : ""} ${c.pop.female < 100 ? `<em class="s1"></em>Men ${(100 - c.pop.female).toFixed(1)}%` : ""}</span></div>
            <div class="who__bar"><span class="who__lab">Race</span>
              <span class="bar">${c.pop.race.filter(([, v]) => v > 0).map(([l, v], i) => `<i class="r${i}" style="--w:${v}%" title="${l} ${v}%"></i>`).join("")}</span>
              <span class="who__key">${c.pop.race.map(([l, v], i) => `<em class="r${i}"></em>${l} ${v}%`).join(" ")}</span></div>
          </div>
        </div>
        <p>${c.who}</p>
        <p class="who__note">TCGA is a convenience sample: these figures describe who was enrolled in each study, not who gets the disease.</p>
      </div>` : ""}
      <div class="cohort__grid">
        <div class="rv" style="--k:6"><h3>What you see</h3><p>${c.see}</p></div>
        <div class="rv" style="--k:7"><h3>Why</h3><p>${c.why}</p></div>
        <div class="rv" style="--k:8"><h3>What it means</h3><p>${c.means}</p></div>
        <div class="rv" style="--k:9"><h3>Limits</h3><p>${c.limits}</p></div>
      </div>`;
    box.classList.remove("in");
    played = false;
  }

  // reveal the findings once the walk has finished and the panel is on screen
  let played = false, walkDone = false, visible = false;
  const countUp = (el) => {
    const raw = el.dataset.v, target = parseFloat(raw);
    if (isNaN(target)) return;
    const pctSign = raw.endsWith("%"), dec = pctSign ? 0 : (raw.split(".")[1] || "").length;
    const t0 = performance.now(), dur = 1100;
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1), x = target * (1 - Math.pow(1 - k, 4));
      el.textContent = x.toFixed(dec) + (pctSign ? "%" : "");
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = (0).toFixed(dec) + (pctSign ? "%" : "");
    requestAnimationFrame(step);
  };
  function play() {
    if (played || !walkDone || !visible) return;
    played = true;
    const box = $("cohort");
    box.classList.add("in");
    if (!still) box.querySelectorAll("[data-v]").forEach((el, i) => setTimeout(() => countUp(el), 150 + i * 90));
  }
  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    play();
  }, { threshold: 0.2 }).observe($("cohort"));

  function show(s) {
    cohort(s.true);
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
    const nLeaf = leaf.reduce((a, [, n]) => a + n, 0);
    const pure = leaf.length === 1;
    const lung = [s.true, s.pred].sort().join() === "LUAD,LUSC";
    let note;
    if (pure) {
      note = `All ${nLeaf} training tumours that followed this exact path were ${leaf[0][0]}. That is why the tree predicts ${s.pred}, but it is not a measure of certainty: the tree keeps splitting until its leaves are pure or reach the minimum of 5 tumours, so most leaves are pure.`;
      if (!ok) note += ` This ${s.true} tumour still ended up there: a pure leaf can be confidently wrong on a new patient.`;
    } else {
      note = `A mixed leaf: with at least 5 tumours per leaf, the tree could not separate these types any further on this path.`;
      if (leaf[0][0] !== s.pred) {
        const nPred = s.leaf[s.pred] || 0;
        note += ` The prediction is ${s.pred} even though ${leaf[0][0]} has ${leaf[0][1] === nPred ? "as many" : "more"} tumours here, because the tree was trained with balanced class weights: each tumour counts in inverse proportion to the size of its type, so rarer types weigh more.`;
      }
    }
    if (!ok && lung) note += " LUAD and LUSC, the two non-small-cell lung cancers, are the tree's most frequent confusion.";
    const v = $("verdict");
    v.className = "verdict";
    v.innerHTML = `
      <p class="verdict__k">Prediction</p>
      <p class="verdict__pred">${s.pred}<span>${NAMES[s.pred]}</span></p>
      <p class="verdict__truth ${ok ? "is-ok" : "is-err"}">
        ${ok ? "Correct" : "Wrong"} · true type <b>${s.true}</b>
      </p>
      <p class="verdict__k">Training tumours in this leaf · ${nLeaf}</p>
      <ul class="leaf">
        ${leaf.map(([c, n]) => `<li><span>${c}</span><span class="leaf__bar"><i style="width:${(n / nLeaf) * 100}%"></i></span><span>${n}</span></li>`).join("")}
      </ul>
      <p class="verdict__note">${note}</p>`;

    const rows = document.querySelectorAll(".path__row");
    walkDone = false;
    if (still) {
      rows.forEach((r) => r.classList.add("in"));
      v.classList.add("in");
      walkDone = true;
      play();
      return;
    }
    const step = Math.max(70, Math.min(140, 1500 / rows.length));
    rows.forEach((r, i) => timers.push(setTimeout(() => r.classList.add("in"), 80 + i * step)));
    timers.push(setTimeout(() => v.classList.add("in"), 200 + rows.length * step));
    timers.push(setTimeout(() => { walkDone = true; play(); }, 450 + rows.length * step));
  }

  $("pick").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) show(pickSample(b.dataset.t));
  });
  show(pickSample("BRCA"));
})();
