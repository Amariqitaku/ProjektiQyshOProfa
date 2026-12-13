(() => {
  const $ = (id) => document.getElementById(id);
  const esc = Store.esc;
  const account = Store.user();

  let newId = null;
  try {
    newId = sessionStorage.getItem("qop_new");
    sessionStorage.removeItem("qop_new");
  } catch {}

  $("scale-bad").innerHTML = `${UI.mark(1.8, "a", "sm")} nën 2.5: e vështirë`;
  $("scale-mid").innerHTML =
    `${UI.mark(3.2, "b", "sm")} 2.5 deri 3.9: e pranueshme`;
  $("scale-good").innerHTML =
    `${UI.mark(4.5, "c", "sm")} 4.0 e lart: e rekomanduar`;

  function ranked() {
    return Store.professors()
      .map((p) => ({ p, s: Store.stats(p.id) }))
      .filter((x) => x.s.count > 0)
      .sort((a, b) => b.s.avg - a.s.avg || b.s.count - a.s.count);
  }

  function renderSpotlight() {
    const top = ranked()[0];
    const box = $("spotlight");
    if (!top) {
      box.innerHTML = `<div class="sheet"><p class="quote">Ende nuk ka vlerësime. Bëhu i pari.</p></div>`;
      return;
    }
    const best = Store.reviewsFor(top.p.id)
      .filter((r) => r.comment)
      .sort((a, b) => b.likes - a.likes)[0];
    box.innerHTML = `
      <div class="sheet">
        <p class="kicker">Më i vlerësuari tani</p>
        <h2><a href="profa.html?id=${esc(top.p.id)}">${esc(top.p.name)}</a></h2>
        <p class="sub" style="margin:0;line-height:32px">${esc(top.p.subject)}, ${esc(top.p.university)}</p>
        <span class="sheet-grade">${UI.mark(top.s.avg, top.p.id, "lg")}</span>
        ${best ? `<p class="quote">${esc(best.comment)}</p><p class="quote-meta">${esc(best.author)}, ${Store.timeAgo(best.createdAt)}</p>` : ""}
        <a class="link sheet-link" href="profa.html?id=${esc(top.p.id)}">Shiko të gjitha vlerësimet</a>
      </div>`;
  }

  function renderFeeds() {
    const all = Store.reviews();
    const latest = [...all].sort((a, b) => b.createdAt - a.createdAt);
    const trending = [...all].sort((a, b) => b.likes - a.likes);

    let forYou = latest;
    const note = $("feed-note");
    if (account && account.university) {
      const mine = (r) =>
        (Store.professor(r.profId) || {}).university === account.university;
      forYou = [...latest.filter(mine), ...latest.filter((r) => !mine(r))];
      note.hidden = false;
      note.textContent = `Fillimisht ato nga ${account.university}, universiteti yt.`;
    }

    const empty = `<p class="empty">Ende nuk ka vlerësime. <a href="vleresimi.html">Vlerëso të parin profesor</a>.</p>`;
    const draw = (list) =>
      list
        .slice(0, 10)
        .map((r) => UI.entry(r, { isNew: r.id === newId }))
        .join("") || empty;
    $("feed-fyp").innerHTML = draw(forYou);
    $("feed-trending").innerHTML = draw(trending);
  }

  function renderProfessors() {
    const rows = ranked()
      .slice(0, 6)
      .map(
        ({ p, s }) => `
        <article class="prof-row">
          <div class="info">
            <h3><a href="profa.html?id=${esc(p.id)}">${esc(p.name)}</a></h3>
            <p class="sub">${esc(p.subject)}, ${esc(p.university)}</p>
          </div>
          ${UI.mark(s.avg, p.id, "sm")}
        </article>`,
      )
      .join("");
    $("profa-list").innerHTML =
      rows || `<p class="empty">Ende asnjë profesor i vlerësuar.</p>`;
  }

  const details = $("shto");
  const form = $("shto-profesor-form");
  const msg = $("add-msg");

  function openAddBox() {
    if (location.hash === "#shto") {
      details.open = true;
      form.elements["name"].focus({ preventScroll: true });
    }
  }
  window.addEventListener("hashchange", openAddBox);
  openAddBox();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f["name"].value.trim();
    const subject = f["lenda"].value.trim();
    const university = f["fakullteti"].value;
    const program = f["drejtimi"].value;
    msg.className = "form-msg error";

    if (name.length < 3)
      return fail(
        "Shkruaj emrin e profesorit (të paktën 3 shkronja).",
        f["name"],
      );
    if (!subject) return fail("Shkruaj lëndën.", f["lenda"]);
    if (!university) return fail("Zgjidh universitetin.", f["fakullteti"]);
    if (!program) return fail("Zgjidh drejtimin.", f["drejtimi"]);

    const res = Store.addProfessor({ name, university, program, subject });
    if (!res.ok) {
      msg.innerHTML = `${esc(res.existing.name)} ekziston tashmë. <a href="profa.html?id=${esc(res.existing.id)}">Shiko profilin</a>.`;
      return;
    }
    form.reset();
    msg.className = "form-msg success";
    msg.innerHTML = `U shtua ${esc(res.prof.name)}. <a href="vleresimi.html?prof=${esc(res.prof.id)}">Vlerëso tani</a>`;
  });

  function fail(text, field) {
    msg.textContent = text;
    field.focus();
  }

  renderSpotlight();
  renderFeeds();
  renderProfessors();
})();
