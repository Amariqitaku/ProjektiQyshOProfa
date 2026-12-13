(() => {
  const root = document.getElementById("prof-root");
  const esc = Store.esc;
  const id = new URLSearchParams(location.search).get("id");
  const p = Store.professor(id);

  let newId = null;
  try {
    newId = sessionStorage.getItem("qop_new");
    sessionStorage.removeItem("qop_new");
  } catch {}

  if (!p) {
    root.innerHTML = `
      <section>
        <h1>Profesori nuk u gjet</h1>
        <p class="empty">Ky link nuk i përket asnjë profesori. <a href="search.html">Kërko profesorin</a> ose <a href="index.html#shto">shtoje në Ballina</a>.</p>
      </section>`;
    return;
  }

  document.title = `${p.name} | Qysh o Profa?`;
  const s = Store.stats(p.id);
  const pct = (v) => `${Math.max(0, Math.min(100, (v / 5) * 100))}%`;

  const meter = (label, v) => `
    <div class="bar-row">
      <span>${label}</span>
      <div class="track" aria-hidden="true"><div class="fill" style="width:${pct(v)}"></div></div>
      <span class="val">${v.toFixed(1)}</span>
    </div>`;

  const top = `
    <section class="prof-top-wrap">
      <p><a class="link" href="search.html">Kthehu te kërkimi</a></p>
      <div class="prof-top">
        <div class="titles">
          <h1>${esc(p.name)}</h1>
          <p class="meta">${esc(p.subject)}</p>
          <p class="meta">${esc(p.program)}, ${esc(p.university)}</p>
          <div class="btn-row" style="margin-top:8px">
            <a class="btn" href="vleresimi.html?prof=${esc(p.id)}">${Store.myReviewFor(p.id) ? "Ndrysho vlerësimin tim" : "Vlerëso"}</a>
            <a class="btn btn-ghost" href="krahaso.html?a=${esc(p.id)}">Krahaso</a>
            <button type="button" class="btn btn-ghost" id="share">Ndaj linkun</button>
          </div>
        </div>
        ${UI.mark(s.avg, p.id, "lg")}
      </div>
    </section>`;

  let body;
  if (!s.count) {
    body = `
      <section>
        <p class="empty">Ende nuk ka vlerësime për ${esc(p.name)}. <a href="vleresimi.html?prof=${esc(p.id)}">Bëhu i pari që e vlerëson</a>.</p>
      </section>`;
  } else {
    const rows = [5, 4, 3, 2, 1]
      .map((n) => {
        const c = s.dist[n - 1];
        return `
        <div class="bar-row stars-row">
          <span>${n}</span>
          <div class="track" aria-hidden="true"><div class="fill" style="width:${(c / s.count) * 100}%"></div></div>
          <span class="val">${c}</span>
        </div>`;
      })
      .join("");

    body = `
      <section class="summary" aria-label="Përmbledhja">
        <div>
          <h2>Si u shpërndanë notat</h2>
          <div class="bars">${rows}</div>
        </div>
        <div>
          <h2>Si e përshkruajnë</h2>
          <div class="bars">
            ${meter("Vështirësia e provimit", s.exam)}
            ${meter("Kuptueshmëria", s.clarity)}
            ${meter("Ngarkesa e punës", s.workload)}
          </div>
          ${
            s.againPct !== null
              ? `<p class="again"><span>${s.againPct}%</span> do ta merrnin prapë (nga ${s.againCount})</p>`
              : ""
          }
        </div>
      </section>
      ${
        s.tags.length
          ? `<section>
               <h2>Çfarë thonë më shpesh</h2>
               <ul class="top-tags">
                 ${s.tags
                   .slice(0, 6)
                   .map((t) => `<li>${esc(t.tag)}<span>${t.count}</span></li>`)
                   .join("")}
               </ul>
             </section>`
          : ""
      }
      <section aria-labelledby="rev-h">
        <div class="section-head">
          <h2 id="rev-h">${UI.plural(s.count, "vlerësim", "vlerësime")}</h2>
          <div class="sort" role="group" aria-label="Renditja">
            <button type="button" data-sort="new" aria-pressed="true">Më të rejat</button>
            <button type="button" data-sort="helpful" aria-pressed="false">Më të dobishmet</button>
          </div>
        </div>
        <div class="feed" id="reviews"></div>
      </section>`;
  }

  root.innerHTML = `<div style="display:flex;flex-direction:column;gap:48px">${top}${body}</div>`;

  const list = document.getElementById("reviews");
  function drawReviews(mode) {
    if (!list) return;
    const rs = [...Store.reviewsFor(p.id)].sort((a, b) =>
      mode === "helpful" ? b.likes - a.likes : b.createdAt - a.createdAt,
    );
    list.innerHTML = rs
      .map((r) =>
        UI.entry(r, { showProf: false, isNew: r.id === newId, owner: r.mine }),
      )
      .join("");
  }
  drawReviews("new");

  root.addEventListener("click", (e) => {
    const sortBtn = e.target.closest("[data-sort]");
    if (sortBtn) {
      root
        .querySelectorAll("[data-sort]")
        .forEach((b) => b.setAttribute("aria-pressed", b === sortBtn));
      drawReviews(sortBtn.dataset.sort);
      return;
    }
    const del = e.target.closest("[data-delete]");
    if (del) {
      if (!del.dataset.armed) {
        del.dataset.armed = "1";
        del.textContent = "Konfirmo fshirjen";
        setTimeout(() => {
          delete del.dataset.armed;
          del.textContent = "Fshij";
        }, 4000);
        return;
      }
      Store.deleteReview(del.dataset.delete);
      location.reload();
    }
  });

  const share = document.getElementById("share");
  share.addEventListener("click", async () => {
    const data = { title: `${p.name} në Qysh o Profa?`, url: location.href };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(location.href);
      UI.toast("Linku u kopjua");
    } catch (err) {
      if (err && err.name === "AbortError") return;
      UI.toast("Kopjoje linkun nga shiriti i adresës");
    }
  });

  if (newId) {
    const fresh = document.getElementById("r-" + newId);
    if (fresh) {
      fresh.scrollIntoView({ block: "center" });
      UI.toast("Vlerësimi u postua");
    }
  }
})();
