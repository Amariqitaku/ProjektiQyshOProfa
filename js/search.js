(() => {
  const $ = (id) => document.getElementById(id);
  const esc = Store.esc;
  const ids = ["q", "fakullteti", "drejtimi", "veshtiresia", "min", "sort"];
  const el = Object.fromEntries(ids.map((id) => [id, $(id)]));
  const params = new URLSearchParams(location.search);

  const KEYS = {
    q: "q",
    fakullteti: "uni",
    drejtimi: "prog",
    veshtiresia: "diff",
    min: "min",
    sort: "sort",
  };
  ids.forEach((id) => {
    const v = params.get(KEYS[id]);
    if (v !== null) el[id].value = v;
  });

  let picked = [];

  function matches() {
    const q = Store.norm(el.q.value);
    const min = Number(el.min.value) || 0;
    const list = Store.professors()
      .map((p) => ({ p, s: Store.stats(p.id) }))
      .filter(({ p, s }) => {
        if (
          q &&
          !Store.norm(
            `${p.name} ${p.subject} ${p.program} ${p.university}`,
          ).includes(q)
        )
          return false;
        if (el.fakullteti.value && p.university !== el.fakullteti.value)
          return false;
        if (el.drejtimi.value && p.program !== el.drejtimi.value) return false;
        if (el.veshtiresia.value && s.difficulty !== el.veshtiresia.value)
          return false;
        if (min && !(s.avg >= min)) return false;
        return true;
      });

    const byName = (a, b) => a.p.name.localeCompare(b.p.name, "sq");
    const sorts = {
      best: (a, b) =>
        (b.s.avg ?? -1) - (a.s.avg ?? -1) || b.s.count - a.s.count,
      easy: (a, b) => (a.s.exam ?? 99) - (b.s.exam ?? 99),
      most: (a, b) => b.s.count - a.s.count,
      az: byName,
    };
    return list.sort(sorts[el.sort.value] || sorts.best);
  }

  function row({ p, s }) {
    const on = picked.includes(p.id);
    const full = picked.length >= 2 && !on;
    const facts = [
      `<span>${esc(p.program)}</span>`,
      `<span>Provimi: <strong>${Store.DIFFICULTY_LABEL[s.difficulty].toLowerCase()}</strong></span>`,
      s.againPct !== null
        ? `<span><strong>${s.againPct}%</strong> do ta merrnin prapë</span>`
        : "",
      `<span>${UI.plural(s.count, "vlerësim", "vlerësime")}</span>`,
    ].join("");
    return `
      <article class="result">
        <div class="info">
          <h3><a href="profa.html?id=${esc(p.id)}">${esc(p.name)}</a></h3>
          <p class="sub" style="margin:0">${esc(p.subject)}, ${esc(p.university)}</p>
          <div class="facts">${facts}</div>
        </div>
        <label class="pick"><input type="checkbox" data-pick="${esc(p.id)}" ${on ? "checked" : ""} ${full ? "disabled" : ""} /> Krahaso</label>
        ${UI.mark(s.avg, p.id)}
      </article>`;
  }

  function render() {
    const found = matches();
    $("rezultatet-h").textContent = found.length
      ? UI.plural(found.length, "profesor", "profesorë")
      : "Asnjë rezultat";
    $("results").innerHTML = found.length
      ? found.map(row).join("")
      : `<p class="empty">Nuk u gjet asnjë profesor. Provo filtra të tjerë ose <a href="index.html#shto">shtoje në Ballina</a>.</p>`;
    renderBar();
    syncUrl();
  }

  function renderBar() {
    const bar = $("compare-bar");
    bar.hidden = picked.length === 0;
    if (!picked.length) return;
    const names = picked.map((id) => (Store.professor(id) || {}).name);
    $("compare-text").textContent =
      picked.length === 1
        ? `${names[0]}: zgjidh edhe një profesor`
        : `${names[0]} dhe ${names[1]}`;
    const go = $("compare-go");
    go.hidden = picked.length < 2;
    go.href = `krahaso.html?a=${encodeURIComponent(picked[0])}&b=${encodeURIComponent(picked[1] || "")}`;
  }

  function syncUrl() {
    const next = new URLSearchParams();
    ids.forEach((id) => {
      const v = el[id].value;
      if (v && !(id === "sort" && v === "best")) next.set(KEYS[id], v);
    });
    try {
      history.replaceState(
        null,
        "",
        next.toString() ? `?${next}` : location.pathname,
      );
    } catch {}
  }

  document.addEventListener("change", (e) => {
    const box = e.target.closest("[data-pick]");
    if (!box) return;
    const id = box.dataset.pick;
    picked = box.checked
      ? [...picked, id].slice(0, 2)
      : picked.filter((x) => x !== id);
    render();
  });

  ids.forEach((id) => el[id].addEventListener("input", render));
  render();
})();
