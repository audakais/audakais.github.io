(function () {
  const S = window.SITE;
  const P = window.PROJECTS || [];
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // --- hero ---------------------------------------------------------------
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // headline: words rise in one after another, the emphasised word in bold
  const h = $("headline");
  h.setAttribute("aria-label", S.headline);
  h.innerHTML = S.headline
    .split(" ")
    .map((w, i) => {
      const t = w.replace(/[.,]$/, "") === S.emphasis ? `<b>${esc(w)}</b>` : esc(w);
      return `<span class="w" aria-hidden="true"><span style="--i:${i}">${t}</span></span>`;
    })
    .join(" ");
  $("role").textContent = `${S.city.split(",")[0]} · ${S.role}`;
  $("cta-primary").href = S.links.linkedin;
  $("nav-cta").href = S.links.linkedin;
  $("cta-github").href = S.links.github;
  $("foot-year").textContent = `${S.city} · ${new Date().getFullYear()}`;

  // --- work ---------------------------------------------------------------
  // real out-of-fold confusion matrix of the thesis Random Forest (Fig. 4.30)
  const M = window.MATRIX, W = window.WALK;
  const matrix = () => {
    let c = `<span></span>` + M.labels.map((l) => `<span class="mtx__h">${l}</span>`).join("");
    M.rows.forEach((row, i) => {
      const tot = row.reduce((a, b) => a + b, 0);
      c += `<span class="mtx__r">${M.labels[i]}</span>`;
      row.forEach((v, j) => {
        const k = v / tot;
        const a = i === j ? 0.6 + 0.4 * k : Math.min(0.55, 0.12 + Math.sqrt(k) * 1.6);
        c += `<span class="mtx__c${v ? "" : " z"}" style="--a:${v ? a.toFixed(2) : 0};--d:${i + j}" data-i="${i}" data-j="${j}"></span>`;
      });
    });
    return `<div class="stage"><div class="panel"><div class="mtx">${c}</div><p class="panel__cap">${esc(M.idle)}</p></div></div>`;
  };

  // a real held-out sample walking the decision tree
  const pct = (x) => `${Math.min(x / 12, 1) * 100}%`;
  const walk = (href) => `
    <article class="tile tile--deep" data-reveal data-walk>
      <p class="label">Interactive</p>
      <h3 class="tile__title">Classify a real<br>tumour sample.</h3>
      <div class="walk">
        <div class="walk__top"><span><b>${esc(W.id)}</b> · held out</span><span>${W.path.length} of ${W.splits} splits</span></div>
        <ol>${W.path.map(([g, v, t]) => `
          <li style="--v:${pct(v)};--th:${pct(t)}"><span class="walk__g">${esc(g)}</span><span class="walk__tr" aria-hidden="true"><i style="left:${pct(t)}"></i><em></em></span><span class="walk__d">${v > t ? "right" : "left"}</span></li>`).join("")}
        </ol>
        <div class="walk__leaf"><span>Leaf → <b>${esc(W.leaf)}</b></span>${W.correct ? `<span class="ok">✓ Correct</span>` : ""}</div>
      </div>
      <a class="go" href="${esc(href)}">Try the model <span aria-hidden="true">→</span></a>
    </article>`;

  const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${text} ↗</a>`;
  $("projects").innerHTML = P.map((p) => {
    const local = p.demo && !/^https?:/.test(p.demo);
    const vis = p.visual === "matrix" && M;
    const stats = (p.stats || [])
      .map(([v, k]) => `<div><b class="num">${esc(v)}</b><span>${esc(k)}</span></div>`)
      .join("");
    const links = [
      p.demo && !local && ext(p.demo, "Live"),
      p.paper && ext(p.paper, "Paper"),
      p.github && ext(p.github, "Code"),
    ].filter(Boolean).join("");
    const title = p.page ? `<a href="${esc(p.page)}">${esc(p.title)}</a>` : esc(p.title);
    const main = `
      <article class="tile tile--light${vis ? " tile--split" : " tile--plain"}" data-reveal>
        <div class="tile__txt">
          <p class="label">${p.label ? `${esc(p.label)} · ` : ""}${esc(p.year)}</p>
          <h3 class="tile__title">${title}</h3>
          ${p.description ? `<p class="tile__desc">${esc(p.description)}</p>` : ""}
          ${stats ? `<div class="tile__stats">${stats}</div>` : ""}
          <div class="tile__foot">
            ${p.page ? `<a class="go" href="${esc(p.page)}">Read case study</a>` : ""}
            <span class="tile__ext">${links}</span>
          </div>
        </div>
        ${vis ? matrix() : ""}
      </article>`;
    return local && W ? `<div class="reel">${main}${walk(p.demo)}</div>` : main;
  }).join("");

  // matrix: hover a cell to read it
  document.querySelectorAll(".mtx").forEach((grid) => {
    const cap = grid.nextElementSibling;
    grid.addEventListener("pointerover", (e) => {
      const c = e.target.closest(".mtx__c");
      if (!c) return;
      const i = +c.dataset.i, j = +c.dataset.j, v = M.rows[i][j];
      const tot = M.rows[i].reduce((a, b) => a + b, 0).toLocaleString("en-US");
      cap.innerHTML = i === j
        ? `<b>${v.toLocaleString("en-US")} of ${tot}</b> ${M.labels[i]} correct`
        : `<b>${v}</b> ${M.labels[i]} predicted as ${M.labels[j]}`;
    });
    grid.addEventListener("pointerleave", () => (cap.textContent = M.idle));
  });

  // --- contact ------------------------------------------------------------
  const labels = { linkedin: "LinkedIn", github: "GitHub", email: "Email" };
  $("links").innerHTML = Object.entries(S.links)
    .filter(([, url]) => url)
    .map(([k, url]) => {
      const href = k === "email" ? `mailto:${url}` : url;
      const shown = url.replace(/^https?:\/\/(www\.)?/, "");
      return `<li><a href="${esc(href)}" target="_blank" rel="noopener"><span>${labels[k] || k}</span><span class="muted">${esc(shown)}</span><span aria-hidden="true">↗</span></a></li>`;
    })
    .join("");

  // --- motion -------------------------------------------------------------
  // numbers count up to their real value
  const countUp = (el) => {
    const raw = el.textContent.trim();
    const target = parseFloat(raw.replace(/,/g, ""));
    if (isNaN(target)) return;
    const dec = (raw.split(".")[1] || "").length;
    const fmt = (x) => (raw.includes(",") ? Math.round(x).toLocaleString("en-US") : x.toFixed(dec));
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = fmt(0);
    requestAnimationFrame(step);
  };

  document.documentElement.classList.add("js");
  if (still) {
    document.documentElement.classList.add("ready");
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("in"));
    document.querySelectorAll(".walk li, .walk__leaf").forEach((el) => el.classList.add("on"));
    return;
  }
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("ready")));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll(".tile__stats b").forEach((b) => setTimeout(() => countUp(b), 200));
      if (e.target.hasAttribute("data-walk")) {
        const rows = e.target.querySelectorAll(".walk li");
        rows.forEach((r, i) => setTimeout(() => r.classList.add("on"), 600 + i * 200));
        setTimeout(() => e.target.querySelector(".walk__leaf").classList.add("on"), 800 + rows.length * 200);
      }
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
})();
