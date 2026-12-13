(() => {
  const $ = (id) => document.getElementById(id);
  const esc = Store.esc;
  const A = $("a");
  const B = $("b");
  const out = $("compare-out");

  const options =
    `<option value="">Zgjidh profesorin...</option>` +
    Store.professors()
      .map((p) => `<option value="${esc(p.id)}">${esc(p.name)}, ${esc(p.subject)} (${esc(p.university)})</option>`)
      .join("");
  A.innerHTML = options;
  B.innerHTML = options;

  const params = new URLSearchParams(location.search);
  if (Store.professor(params.get("a"))) A.value = params.get("a");
  if (Store.professor(params.get("b"))) B.value = params.get("b");

  const ROWS = [
    { label: "Nota", get: (s) => s.avg, fmt: (v) => v.toFixed(1), max: 5, better: "high" },
    { label: "Vështirësia e provimit", get: (s) => s.exam, fmt: (v) => v.toFixed(1), max: 5, better: "low" },
    { label: "Kuptueshmëria", get: (s) => s.clarity, fmt: (v) => v.toFixed(1), max: 5, better: "high" },
    { label: "Ngarkesa e punës", get: (s) => s.workload, fmt: (v) => v.toFixed(1), max: 5, better: "low" },
    { label: "Do ta merrnin prapë", get: (s) => s.againPct, fmt: (v) => v + "%", max: 100, better: "high" },
    { label: "Vlerësime", get: (s) => s.count, fmt: (v) => String(v), max: null, better: null },
  ];

  function cell(row, v, win) {
    if (v === null || v === undefined) return `<div><span class="num">–</span><span class="small">pa të dhëna</span></div>`;
    const bar = row.max
      ? `<div class="track" aria-hidden="true"><div class="fill" style="width:${(v / row.max) * 100}%"></div></div>`
      : "";
    const tag = win
      ? `<span class="small">${row.better === "low" ? "më e lehtë" : "më e mirë"}</span>`
      : "";
    return `<div class="${win ? "win" : ""}"><span class="num">${row.fmt(v)}</span>${bar}${tag}</div>`;
  }

  function head(p, s) {
    return `<div class="head">
      <h3><a href="profa.html?id=${esc(p.id)}">${esc(p.name)}</a></h3>
      <p class="small">${esc(p.subject)}, ${esc(p.university)}</p>
      ${UI.mark(s.avg, p.id, "sm")}
    </div>`;
  }

  function render() {
    const pa = Store.professor(A.value);
    const pb = Store.professor(B.value);
    try {
      const next = new URLSearchParams();
      if (pa) next.set("a", pa.id);
      if (pb) next.set("b", pb.id);
      history.replaceState(null, "", next.toString() ? `?${next}` : location.pathname);
    } catch {}

    if (!pa || !pb) {
      out.innerHTML = `<p class="empty">Zgjidh dy profesorë për t'i vënë krah për krah.</p>`;
      return;
    }
    if (pa.id === pb.id) {
      out.innerHTML = `<p class="empty">Zgjodhe të njëjtin profesor dy herë. Zgjidh një tjetër.</p>`;
      return;
    }

    const sa = Store.stats(pa.id);
    const sb = Store.stats(pb.id);
    const rows = ROWS.map((row) => {
      const va = row.get(sa);
      const vb = row.get(sb);
      const differ = va != null && vb != null && va !== vb && row.better;
      const aWins = differ && (row.better === "high" ? va > vb : va < vb);
      const bWins = differ && !aWins;
      return `<div class="lbl">${row.label}</div>${cell(row, va, aWins)}${cell(row, vb, bWins)}`;
    }).join("");

    out.innerHTML = `<div class="compare-table"><div class="head"></div>${head(pa, sa)}${head(pb, sb)}${rows}</div>`;
  }

  A.addEventListener("change", render);
  B.addEventListener("change", render);
  render();
})();